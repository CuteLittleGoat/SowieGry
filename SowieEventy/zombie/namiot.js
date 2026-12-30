// Event „Noc Żywych Warzyw” — okno w namiocie „Anty-Bul” na Farmie: przyjęcie dyżuru, rozmowy, nocna obrona pola (pole.js),
// badania (badania.js) i droga do Sowich Fiolek po lek. Zadania są jedno po drugim, więc okno zawsze pokazuje to, co jest
// teraz do zrobienia. Otwiera je `pokazOkno` (silnik/zbiory.js) po stuknięciu namiotu.
import { bankSliny, mikroskop, ziewniecie } from "./badania.js";
import { pokazPole } from "./pole.js";

const BADANIA = Object.freeze({ mikroskop, slina: bankSliny, ziewniecie });
// Rozmowa o tańczącej marchewce raz na otwarcie strony (dopóki trzecia noc nie jest obroniona).
let probaByla = false;

/**
 * Okno namiotu (`okno` w sceny.js): `show` — okno Farmy, `tropy` — `createTropy()` gry, `play(nazwa, opcje)` — dźwięki gry,
 * `przejdz(id)` — do Dziupli („dziupla”) albo innej gry. → uchwyt okna albo null.
 */
export function oknoNamiotu({ show, tropy, play = () => {}, przejdz = () => {}, fabula, grafiki }) {
  const slowa = fabula.namiot;
  const content = document.createElement("div");
  content.className = "se-zbiory se-portal";
  let okno = null;
  const zamknij = () => okno?.close();
  const sprawa = () => tropy.portal()?.sprawa || null;

  const przyciskHtml = ({ tekst, akcja, glowny = false }) =>
    `<button type="button" class="se-przycisk${glowny ? " is-glowny" : ""}" data-event-akcja="${akcja}">${tekst}</button>`;
  function dodajPrzyciski(pasek, przyciski) {
    pasek.innerHTML = przyciski.map(przyciskHtml).join("");
    pasek.hidden = !przyciski.length;
    przyciski.forEach(({ klik }, numer) => pasek.children[numer].addEventListener("click", klik));
    pasek.querySelector(".is-glowny")?.focus({ preventScroll: true });
  }
  const naGore = () => {
    content.closest(".sowie-ui-sheet")?.scrollTo?.(0, 0);
    content.parentElement?.scrollTo?.(0, 0);
  };

  // Nowa treść okna: { html, przyciski: [{ tekst, akcja, glowny, klik }] }; fokus na głównym przycisku.
  function pokaz(widok, { html, przyciski = [] }) {
    content.dataset.portal = widok;
    content.innerHTML = `${html}<div class="se-przyciski"></div>`;
    dodajPrzyciski(content.lastElementChild, przyciski);
    naGore();
  }

  const kwestia = ({ scena, kto, tekst }) =>
    `<div class="se-scena">${grafiki.scena(scena)}</div><p class="se-kwestia" role="status"><strong>${kto}</strong><span>${tekst}</span></p>`;

  // Osiem zadań jednym rzędem: zrobione mają rysunek, następne — znak zapytania.
  function dyzur() {
    const { event } = tropy.portal();
    const { znalezione } = sprawa();
    return `<p class="se-portal-tytul">${slowa.zrobione}: <strong>${znalezione.length} z ${event.wskazowki.length}</strong></p>
      <ul class="se-slady se-dyzur">${event.wskazowki
        .map((entry) => {
          const jest = znalezione.includes(entry);
          return `<li class="${jest ? "is-zbadany" : ""}" data-zadanie="${entry.id}">${jest ? grafiki.DOWODY[entry.id] : "?"}<span class="se-ukryte">${entry.tytul}</span></li>`;
        })
        .join("")}</ul>`;
  }

  // Rozmowa krok po kroku; po ostatniej kwestii przyciski `koniec`, a z `lista` także rząd zadań.
  function rozmowa(kwestie, koniec, { lista = false, numer = 0 } = {}) {
    const ostatnia = numer === kwestie.length - 1;
    pokaz("rozmowa", {
      html: `${kwestia(kwestie[numer])}${ostatnia && lista ? dyzur() : ""}`,
      przyciski: ostatnia
        ? koniec
        : [
            {
              tekst: slowa.dalej,
              akcja: "dalej",
              glowny: true,
              klik: () => rozmowa(kwestie, koniec, { lista, numer: numer + 1 }),
            },
          ],
    });
  }

  function zlecenie() {
    const { edycja } = tropy.portal();
    rozmowa(edycja > 1 ? [fabula.powrot, ...fabula.zlecenie.slice(1)] : fabula.zlecenie, [
      {
        tekst: fabula.przyjmij,
        akcja: "przyjmij",
        glowny: true,
        klik() {
          tropy.przyjmij();
          play("hu-hu", { volume: 0.6, pitch: 0.8 });
          widok();
        },
      },
      { tekst: fabula.pozniej, akcja: "pozniej", klik: zamknij },
    ]);
  }

  // Zadanie zrobione: rozmowa po nim, a potem następne.
  const po = (id) =>
    rozmowa(slowa.zadania[id].po, [{ tekst: slowa.dalej, akcja: "nastepne", glowny: true, klik: widok }]);

  function obrona(id) {
    content.dataset.portal = "obrona";
    pokazPole(content, { fabula, grafiki, id, play, wygrana: () => tropy.zrobione(id) });
    content.addEventListener("se-pole-dalej", () => po(id), { once: true });
    naGore();
    content.querySelector(".se-pole").focus({ preventScroll: true });
  }

  function badanie(id) {
    content.dataset.portal = "badanie";
    BADANIA[id](content, {
      fabula,
      grafiki,
      play,
      gotowe(pasek) {
        tropy.zrobione(id);
        dodajPrzyciski(pasek, [{ tekst: slowa.dalej, akcja: "gotowe", glowny: true, klik: () => po(id) }]);
      },
    });
    naGore();
  }

  // Co teraz robią lekarze — zależnie od postępu.
  function widok() {
    const stan = sprawa();
    if (!stan) {
      zamknij();
      return;
    }
    if (!stan.start) {
      zlecenie();
      return;
    }
    if (stan.komplet) {
      pokaz("komplet", {
        html: `${kwestia(slowa.komplet)}${dyzur()}`,
        przyciski: [
          { tekst: slowa.dziupla, akcja: "dziupla", glowny: true, klik: () => przejdz("dziupla") },
          { tekst: slowa.zamknij, akcja: "zamknij", klik: zamknij },
        ],
      });
      return;
    }
    const { id, typ } = stan.dostepne[0];
    const teksty = slowa.zadania[id];
    if (teksty.proba && !probaByla) {
      probaByla = true;
      rozmowa(teksty.proba, [{ tekst: slowa.dalej, akcja: "nastepne", glowny: true, klik: widok }]);
      return;
    }
    if (typ === "warta" && !tropy.pora(id)) {
      pokaz("dzien", {
        html: `${kwestia(teksty.noc)}${dyzur()}`,
        przyciski: [{ tekst: slowa.spij, akcja: "spij", glowny: true, klik: zamknij }],
      });
      return;
    }
    const start = {
      warta: { tekst: slowa.naPole, akcja: "obrona", klik: () => obrona(id) },
      badanie: { tekst: slowa.doPracy, akcja: "badanie", klik: () => badanie(id) },
      eliksir: { tekst: slowa.fiolki, akcja: "fiolki", klik: () => przejdz("fiolki") },
    }[typ];
    rozmowa(
      teksty.przed,
      [
        { ...start, glowny: true },
        { tekst: slowa.zamknij, akcja: "zamknij", klik: zamknij },
      ],
      {
        lista: true,
      },
    );
  }

  const portal = tropy.portal();
  if (!portal) return null;
  okno = show({ title: portal.event.nazwa, content, className: `se-${portal.event.id}` });
  widok();
  return okno;
}
