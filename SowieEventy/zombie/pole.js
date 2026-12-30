// Event „Noc Żywych Warzyw” — nocna obrona pola: widok i sterowanie (zasady: obrona.js). Gracz stuka w pole, a tam leci
// poduszka (ostatniej nocy lek z konewki); Spacja albo Enter rzuca w najbliższego zombiaka. Trzeciej nocy na skraju pola
// śpi Niekciej: stuknięty ziewa, a fala ziewania idzie przez pole. Nie ma punktów ani czasu do wygrania, a „Pomóż mi”
// woła do pomocy dr. Klekota.
import { POLE, ZIEWNIECIE, createObrona } from "./obrona.js";

/** Dźwięki zdarzeń z obrona.js (nazwy z assets/audio): [nazwa, głośność, wysokość]. */
export const DZWIEKI = Object.freeze({
  rzut: ["swist", 0.35, 1.3],
  puch: ["puf", 0.3, 1.2],
  trafiony: ["puf", 0.55, 0.9],
  odbita: ["skok", 0.6, 0.7],
  spi: ["puf", 0.6, 0.7],
  zdrowy: ["lisc-zloty", 0.5, 1.1],
  zajeta: ["szelest", 0.7, 0.8],
  wolna: ["szelest", 0.6, 1.2],
  ziew: ["ziewniecie", 0.8, 0.8],
  koniec: ["krysztal", 0.8, 1],
  chrapanie: ["kolysanka", 0.6, 1],
});

const spokojnie = () =>
  Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) ||
  document.documentElement.classList.contains("sowie-reduced-effects");
const procent = (ile, zCzego) => `${((ile / zCzego) * 100).toFixed(2)}%`;
// Ile razy szerszy od promienia jest rysunek (warzywo wypełnia siatkę 64 × 64 z łapkami na boki).
const SZEROKOSC = 2.9;

/**
 * Pole w elemencie `miejsce`: `id` — noc z obrona.js, `play(nazwa, opcje)` — dźwięk, `wygrana()` — pole obronione. Zatrzymuje
 * się samo, gdy okno się zamknie. → { obrona() } do testów.
 */
export function pokazPole(miejsce, { fabula, grafiki, id, play = () => {}, wygrana, proba = 0 }) {
  const slowa = fabula.pole;
  const obrona = createObrona(id, { proba });
  const { stan } = obrona;
  const cicho = spokojnie();
  miejsce.innerHTML = `<section class="se-obrona" data-obrona="${id}">
      <p class="se-kwestia" role="status"><span data-obrona-zdanie>${slowa.start[id]}</span></p>
      <div class="se-pole" tabindex="0" role="application" aria-label="${stan.lek ? slowa.opisLek : slowa.opis}">
        <svg class="se-pole-tlo" viewBox="0 0 ${POLE.w} ${POLE.h}" aria-hidden="true" focusable="false">${grafiki.pole()}</svg>
        ${POLE.grzadki.map((x, numer) => `<div class="se-grzadka" data-grzadka="${numer}" style="left:${procent(x, POLE.w)};top:${procent(POLE.grzadkaY + 6, POLE.h)}">${grafiki.SADZONKA}</div>`).join("")}
        <div data-obrona-postacie></div>
        <svg class="se-pole-tlo se-fala" viewBox="0 0 ${POLE.w} ${POLE.h}" aria-hidden="true"><path d=""/></svg>
        <div class="se-sowka-rzuca" aria-hidden="true">${stan.lek ? grafiki.konewka() : ""}${grafiki.SOWKA_RZUCA}</div>
        ${stan.niekciej ? `<button type="button" class="se-niekciej" data-event-akcja="niekciej" aria-label="${slowa.ziewnij}">${grafiki.niekciej(0)}</button>` : ""}
        <p class="se-pole-licznik"><span>${stan.lek ? slowa.wyleczone : slowa.uspione}</span> <strong data-obrona-ile>0</strong> / ${stan.wszystkich}</p>
      </div>
      <div class="se-przyciski"><button type="button" class="se-przycisk" data-event-akcja="pomoz">${slowa.pomoz}</button></div></section>`;
  const pole = miejsce.querySelector(".se-pole");
  const warstwa = miejsce.querySelector("[data-obrona-postacie]");
  const zdanie = miejsce.querySelector("[data-obrona-zdanie]");
  const ile = miejsce.querySelector("[data-obrona-ile]");
  const fala = miejsce.querySelector(".se-fala path");
  const sowka = miejsce.querySelector(".se-sowka-rzuca");
  const niekciej = miejsce.querySelector(".se-niekciej");
  const pasek = miejsce.querySelector(".se-przyciski");
  const pomoc = pasek.querySelector("button");
  const grzadki = [...miejsce.querySelectorAll(".se-grzadka")];
  const zajete = grzadki.map(() => "");
  const postacie = new Map();
  const rzuty = new Map();
  let skala = 1;
  let ostatni = 0;
  let zapas = null;
  let ziewa = false;

  const zmierz = () => {
    skala = pole.clientWidth / POLE.w || 1;
  };
  const obserwator = new ResizeObserver(zmierz);
  obserwator.observe(pole);
  zmierz();

  const mow = (tekst) => {
    if (tekst) zdanie.textContent = tekst;
  };
  const dzwiek = (rodzaj) => {
    const [nazwa, volume, pitch] = DZWIEKI[rodzaj] || [];
    if (nazwa) play(nazwa, { volume, pitch });
  };
  function wezel(klasa, html, szerokosc) {
    const node = document.createElement("div");
    node.className = klasa;
    node.style.width = procent(szerokosc, POLE.w);
    node.innerHTML = html;
    warstwa.append(node);
    return node;
  }
  const przesun = (node, x, y, dodatek = "") => {
    node.style.transform = `translate3d(${(x * skala).toFixed(1)}px, ${(y * skala).toFixed(1)}px, 0) translate(-50%, -50%)${dodatek}`;
  };

  // Obłoczek puchu (albo plama leku) tam, gdzie spadł rzut.
  function puch(x, y) {
    const node = wezel(`se-puch${stan.lek ? " is-lek" : ""}`, "<i></i><i></i><i></i><i></i><i></i>", 60);
    przesun(node, x, y);
    setTimeout(() => node.remove(), cicho ? 250 : 520);
  }

  function malujPostacie() {
    const teraz = new Set(stan.zombiaki);
    for (const [zombiak, wpis] of postacie)
      if (!teraz.has(zombiak)) {
        wpis.node.remove();
        postacie.delete(zombiak);
      }
    for (const zombiak of stan.zombiaki) {
      const { rodzaj, stoi, hp } = zombiak;
      const obraz = stoi === "spi" ? "spi" : stoi === "zdrowy" ? "zdrowe" : "zombie";
      const pizamy = rodzaj === "cebula" && !stoi ? hp : 0;
      const klucz = `${obraz}${pizamy}`;
      let wpis = postacie.get(zombiak);
      if (!wpis) {
        wpis = { node: wezel("se-zombiak", "", zombiak.r * SZEROKOSC), klucz: "" };
        wpis.node.dataset.zombiak = rodzaj;
        postacie.set(zombiak, wpis);
      }
      if (wpis.klucz !== klucz) {
        wpis.klucz = klucz;
        wpis.node.dataset.stan = obraz;
        wpis.node.innerHTML = `<svg viewBox="-10 -12 84 84" aria-hidden="true" focusable="false">${grafiki.naPolu(rodzaj, obraz, pizamy)}</svg>`;
      }
      wpis.node.classList.toggle("is-ziewa", zombiak.ziewa > 0);
      wpis.node.classList.toggle("is-trafiony", zombiak.drga > 0);
      wpis.node.style.zIndex = String(10 + Math.round(zombiak.y));
      const kolysanie = cicho || stoi ? 0 : Math.sin(zombiak.faza * 3.4) * 7;
      const podskok = stoi === "zdrowy" ? Math.abs(Math.sin(zombiak.odkad * 7)) * 12 : 0;
      przesun(wpis.node, zombiak.x, zombiak.y - podskok - zombiak.r * 0.4, ` rotate(${kolysanie.toFixed(1)}deg)`);
    }
  }

  function malujRzuty() {
    const teraz = new Set(stan.lecace);
    for (const [rzut, node] of rzuty)
      if (!teraz.has(rzut)) {
        node.remove();
        rzuty.delete(rzut);
        puch(rzut.x, rzut.y);
      }
    for (const rzut of stan.lecace) {
      if (!rzuty.has(rzut))
        rzuty.set(rzut, wezel("se-rzut", stan.lek ? grafiki.KROPLE_SVG : grafiki.PODUSZKA_SVG, stan.lek ? 40 : 38));
      const node = rzuty.get(rzut);
      const skad = rzut.skad === "pomocnik" ? { x: -14, y: 250 } : POLE.sowka;
      const lot = Math.min(1, rzut.lot);
      przesun(
        node,
        skad.x + (rzut.x - skad.x) * lot,
        skad.y + (rzut.y - skad.y) * lot - Math.sin(lot * Math.PI) * 26,
        ` rotate(${cicho || stan.lek ? 0 : Math.round(lot * 300)}deg)`,
      );
    }
  }

  function malujReszte() {
    ile.textContent = String(stan.uspione);
    stan.grzadki.forEach((spioch, numer) => {
      const kto = spioch ? spioch.rodzaj : "";
      if (zajete[numer] === kto) return;
      zajete[numer] = kto;
      grzadki[numer].classList.toggle("is-zajeta", Boolean(kto));
      grzadki[numer].innerHTML = kto ? grafiki.spioch(kto) : grafiki.SADZONKA;
    });
    if (!stan.niekciej) return;
    const { fala: y, odpoczywa } = stan.niekciej;
    fala.setAttribute(
      "d",
      y === null ? "" : `M-10 ${y + 26} Q160 ${y - 34} 330 ${y + 26} L330 ${y + 48} Q160 ${y - 8} -10 ${y + 48} Z`,
    );
    niekciej.classList.toggle("is-gotowy", odpoczywa <= 0 && !stan.wynik);
    // Szeroko otwarty dziób przez pierwszą sekundę ziewnięcia.
    const teraz = odpoczywa > ZIEWNIECIE.odpoczynek - 1.2;
    if (teraz !== ziewa) {
      ziewa = teraz;
      niekciej.innerHTML = grafiki.niekciej(teraz ? 1 : 0);
    }
  }

  function ziewnij() {
    if (!obrona.ziewnij()) return;
    mow(slowa.ziew);
    dzwiek("ziew");
  }

  function rzuc(x, y) {
    if (obrona.rzuc(x, y)) {
      dzwiek("rzut");
      sowka.classList.remove("is-rzuca");
      void sowka.offsetWidth;
      sowka.classList.add("is-rzuca");
      zapas = null;
    } else zapas = { x, y };
  }

  // Zdarzenia z zasad: dźwięk i zdanie nad polem.
  function zdarzenie(nazwa) {
    const [rodzaj, kto] = nazwa.split(":");
    dzwiek(rodzaj);
    if (rodzaj === "ziew") mow(slowa.ziew);
    else if (rodzaj === "zajeta" || rodzaj === "wolna" || rodzaj === "odbita") mow(slowa[rodzaj]);
    else if (rodzaj === "trafiony" && kto === "cebula") mow(slowa.cebula);
    else if (rodzaj === "spi" && kto === "dynia") mow(slowa.dynia);
    else if (rodzaj === "zdrowy" && kto === "sowa") mow(slowa.sowa);
    if (rodzaj !== "koniec" && rodzaj !== "chrapanie") return;
    pole.classList.add(rodzaj === "koniec" ? "is-swit" : "is-chrapie");
    mow(rodzaj === "koniec" ? slowa.koniec[id] : slowa.chrapanie);
    pomoc.textContent = rodzaj === "koniec" ? slowa.dalej : slowa.odNowa;
    pomoc.dataset.eventAkcja = rodzaj === "koniec" ? "dalej" : "od-nowa";
    pomoc.disabled = false;
    pomoc.classList.add("is-glowny");
    // Zapis od razu, żeby zamknięcie okna niczego nie cofnęło.
    if (rodzaj === "koniec") wygrana();
  }

  function klatka(teraz) {
    if (!pole.isConnected) {
      obserwator.disconnect();
      return;
    }
    // Po powrocie do karty nie nadrabiamy czasu.
    const dt = Math.min(0.05, Math.max(0, (teraz - (ostatni || teraz)) / 1000));
    ostatni = teraz;
    if (zapas && !stan.wynik) rzuc(zapas.x, zapas.y);
    for (const nazwa of obrona.krok(dt)) zdarzenie(nazwa);
    malujRzuty();
    malujPostacie();
    malujReszte();
    if (stan.wynik) obserwator.disconnect();
    else requestAnimationFrame(klatka);
  }

  pole.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (event.target.closest(".se-niekciej")) {
      ziewnij();
      return;
    }
    pole.focus({ preventScroll: true });
    const box = pole.getBoundingClientRect();
    rzuc((event.clientX - box.left) / skala, (event.clientY - box.top) / skala);
  });
  pole.addEventListener("keydown", (event) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    event.stopPropagation();
    if (event.target === niekciej) {
      ziewnij();
      return;
    }
    const cel = obrona.najblizszy();
    if (cel) rzuc(cel.x, cel.y);
  });
  // Bez przewijania okna i „rozpędzonego przewijania”, które połyka następne stuknięcie.
  pole.addEventListener("touchstart", (event) => event.preventDefault(), { passive: false });
  let prosby = 0;
  pomoc.addEventListener("click", () => {
    if (stan.wynik === "koniec") {
      miejsce.dispatchEvent(new CustomEvent("se-pole-dalej"));
      return;
    }
    if (stan.wynik) {
      pokazPole(miejsce, { fabula, grafiki, id, play, wygrana, proba: proba + 1 });
      miejsce.querySelector(".se-pole").focus({ preventScroll: true });
      return;
    }
    prosby += 1;
    obrona.pomoz();
    mow(prosby > 1 ? slowa.pomocBardziej : slowa.pomoc);
    pomoc.textContent = slowa.pomozBardziej;
    pomoc.disabled = prosby > 1;
    pole.focus({ preventScroll: true });
  });
  malujReszte();
  requestAnimationFrame(klatka);
  return { obrona: () => obrona };
}
