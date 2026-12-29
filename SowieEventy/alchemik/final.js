// Event „Eliksir Dobrego Hu-hu” — finał (Analiza 16, rozdz. 4.4): Alchemik kicha, esencje się mieszają, a gracz sortuje
// dwie stałe plansze. Pierwsza uczy zasad (ręka pokazuje dwa ruchy), druga ma pięć zebranych esencji. Zasady, stojak,
// samouczek i podpowiedzi są z gry Sowie Fiolki. Kto wyjdzie w trakcie, zaczyna finał od nowa — składniki zostają.
import { isComplete, isSolved, legalMoves, pour } from "../../SowieFiolki/board.js";
import { colorById, plural } from "../../SowieFiolki/config.js";
import { createRack } from "../../SowieFiolki/render.js";
import { createHints, stepsBack } from "../../SowieFiolki/solver.js";
import { createTutorial } from "../../SowieFiolki/tutorial.js";
import { ALCHEMIK } from "./event.js";

const POJEMNOSC = 4;
// Od dna do góry; litery A–E to esencje w kolejności z event.js.
export const PLANSZE = Object.freeze({
  proba: Object.freeze(["ABCA", "BCAB", "CABC", "", ""]),
  eliksir: Object.freeze(["EDBC", "CBAD", "BECA", "DADE", "CBEA", "", ""]),
});
export const PALETA = Object.freeze(
  Object.fromEntries(ALCHEMIK.wskazowki.map((entry, index) => ["ABCDE"[index], colorById(entry.kolor)])),
);

const spokojnie = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) ||
  document.documentElement.classList.contains("sowie-reduced-effects");

/**
 * Plansza w arkuszu: `nazwa` (proba, eliksir), `koniec()` — po ułożeniu. Zwraca funkcję sprzątającą.
 * `korzen` — element z `[data-fiolki-stojak]`, `[data-fiolki-zdanie]` i przyciskami `cofnij`, `pomoz`.
 */
function graj(korzen, nazwa, { sound, koniec }) {
  const start = PLANSZE[nazwa];
  const plansze = [start.slice()];
  const ruchy = [];
  const hints = createHints(POJEMNOSC);
  const kolory = new Set(start.join("")).size;
  const zdanie = korzen.querySelector("[data-fiolki-zdanie]");
  const cofnijButton = korzen.querySelector('[data-event-akcja="cofnij"]');
  const pomozButton = korzen.querySelector('[data-event-akcja="pomoz"]');
  const zegary = [];
  let wybrana = -1;
  let gotowe = false;
  let samouczek = nazwa !== "proba";
  // Ile ruchów cofnie przycisk „Cofnij” (więcej niż 1 — gdy stąd nie da się już ułożyć).
  let ile = 1;

  const teraz = () => plansze[plansze.length - 1];
  const mow = (tekst) => {
    zdanie.textContent = tekst;
  };
  const postep = () => {
    const ulozone = teraz().filter((tube) => isComplete(tube, POJEMNOSC)).length;
    mow(ruchy.length ? `Gotowe kolory: ${ulozone} z ${kolory}` : korzen.dataset.zadanie);
  };
  function przyciski(cofa = 1) {
    ile = cofa;
    cofnijButton.textContent = cofa > 1 ? `Cofnij ${cofa}` : "Cofnij";
    cofnijButton.disabled = gotowe || !ruchy.length;
    pomozButton.disabled = gotowe;
  }
  function wybierz(index) {
    wybrana = index;
    rack.select(index);
  }

  const rack = createRack({
    root: korzen.querySelector("[data-fiolki-stojak]"),
    onTap: stuknij,
    onPour: () => sound("przelanie"),
    reducedMotion: spokojnie,
  });
  const tutorial = createTutorial({
    isDone: () => samouczek,
    setDone: () => {
      samouczek = true;
    },
    next: () => hints.next(teraz()).move || null,
    showHand: (index) => rack.hand(index),
    say: mow,
  });

  function stuknij(index) {
    if (gotowe) return;
    const tubes = teraz();
    if (wybrana < 0) {
      if (!tubes[index] || isComplete(tubes[index], POJEMNOSC)) {
        mow(tubes[index] ? "Ten kolor jest już gotowy." : "Ta fiolka jest pusta. Najpierw podnieś taką z kolorem.");
        rack.shake(index);
        return;
      }
      wybierz(index);
      sound("klik");
      tutorial.picked(index);
      return;
    }
    if (wybrana === index) {
      wybierz(-1);
      tutorial.dropped();
      return;
    }
    const skad = wybrana;
    const nowa = pour(tubes, skad, index, POJEMNOSC);
    if (!nowa) {
      rack.shake(index);
      mow(
        tubes[index].length >= POJEMNOSC
          ? "Ta fiolka jest pełna."
          : "Przelejesz tylko na ten sam kolor albo do pustej fiolki.",
      );
      return;
    }
    wybrana = -1;
    rack.hint(null);
    ruchy.push([skad, index]);
    plansze.push(nowa);
    rack.pour(nowa, skad, index);
    if (isComplete(nowa[index], POJEMNOSC)) zegary.push(setTimeout(() => sound("korek"), spokojnie() ? 0 : 430));
    gotowe = isSolved(nowa, POJEMNOSC);
    przyciski();
    const uczy = tutorial.poured();
    if (gotowe) {
      tutorial.stop();
      mow("Wszystko na swoim miejscu!");
      zegary.push(setTimeout(koniec, spokojnie() ? 300 : 1100));
      return;
    }
    if (!uczy) postep();
    if (!legalMoves(nowa, POJEMNOSC).some(([from]) => !isComplete(nowa[from], POJEMNOSC)))
      mow("Nie ma już ruchu. Stuknij „Cofnij”.");
  }

  cofnijButton.addEventListener("click", () => {
    const kroki = Math.min(ile, ruchy.length);
    if (gotowe || !kroki) return;
    ruchy.length -= kroki;
    plansze.length -= kroki;
    wybrana = -1;
    tutorial.stop();
    rack.show(teraz());
    sound("klik");
    przyciski();
    postep();
  });

  pomozButton.addEventListener("click", () => {
    if (gotowe) return;
    tutorial.stop();
    wybierz(-1);
    const { move, cut } = hints.next(teraz());
    if (move) {
      rack.hint({ from: move[0], to: move[1] });
      sound("klik");
      mow(`Przelej z fiolki ${move[0] + 1} do fiolki ${move[1] + 1}.`);
      return;
    }
    rack.hint(null);
    const cofa = (cut ? null : stepsBack(start, ruchy, POJEMNOSC)) || ruchy.length;
    przyciski(cofa);
    mow(`Stąd się nie uda. Cofnij ${cofa} ${plural(cofa, "ruch", "ruchy", "ruchów")}.`);
  });

  rack.setBoard(start, { capacity: POJEMNOSC, palette: PALETA });
  postep();
  przyciski();
  tutorial.start();
  return () => {
    for (const zegar of zegary) clearTimeout(zegar);
    rack.destroy();
  };
}

/** Finał dla silnik/dziupla.js (opis nazw: silnik/podejrzani.js). */
export const FIOLKI = Object.freeze({
  wybor: ({ fabula: { fiolki }, grafiki, event }) =>
    `<section class="se-fiolki-wstep"><div class="se-scena">${grafiki.scena("kichniecie")}</div>
      <p class="se-kwestia"><strong>${event.gosc}</strong><span>${fiolki.wstep}</span></p></section>`,

  // Przycisk pod kwestią Alchemika, a po nim dwie plansze i ostatnia rozmowa (`zakoncz`).
  podlacz(body, { fabula: { fiolki } }, { sound, pokaz, zakoncz, poWidoku }) {
    function plansza(nazwa, koniec) {
      pokaz("fiolki", {
        html: `<section class="se-fiolki" data-fiolki-plansza="${nazwa}" data-zadanie="${fiolki.zadanie}"><h3>${fiolki[nazwa]}</h3>
          <div class="se-fiolki-stol"><div data-fiolki-stojak></div></div>
          <p class="se-fiolki-zdanie" data-fiolki-zdanie role="status"></p></section>`,
        przyciski: [
          { tekst: fiolki.cofnij, akcja: "cofnij" },
          { tekst: fiolki.pomoz, akcja: "pomoz" },
        ],
      });
      const korzen = body.querySelector(".se-fiolki");
      // Przyciski silnika są obok sekcji, więc przenosimy je do niej razem z ich paskiem.
      korzen.append(body.querySelector(".se-przyciski"));
      poWidoku(graj(korzen, nazwa, { sound, koniec }));
    }
    const eliksir = () => plansza("eliksir", zakoncz);
    // Po próbie: pochwała i przycisk do prawdziwego eliksiru.
    const poProbie = () => {
      sound("rekord");
      body.querySelector("[data-fiolki-zdanie]").textContent = fiolki.poProbie;
      const pasek = body.querySelector(".se-przyciski");
      const dalej = document.createElement("button");
      dalej.type = "button";
      dalej.className = "se-przycisk is-glowny is-szeroki";
      dalej.dataset.eventAkcja = "dalej";
      dalej.textContent = fiolki.dalej;
      dalej.addEventListener("click", eliksir);
      pasek.replaceChildren(dalej);
      dalej.focus({ preventScroll: true });
    };
    const zacznij = document.createElement("button");
    zacznij.type = "button";
    zacznij.className = "se-przycisk is-glowny";
    zacznij.dataset.eventAkcja = "sortuj";
    zacznij.textContent = fiolki.zacznij;
    zacznij.addEventListener("click", () => {
      sound("hu-hu");
      plansza("proba", poProbie);
    });
    body.querySelector(".se-fiolki-wstep").after(zacznij);
    zacznij.focus({ preventScroll: true });
  },
});
