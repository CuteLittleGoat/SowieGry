// Sowie Fiolki — eliksiry na zlecenie Sowiego Eventu: karta w Pracowni nad poziomami i stałe plansze.
// Zlecenie nie zmienia zwykłej gry: zaczęta plansza gracza („Graj dalej”), liczniki i Rekordy zostają bez zmian, a ruchy
// na planszy zlecenia mają w zapisie własne pole `zlecenie`: { id, ruchy }.
import { isSolved, isValidStart, replay } from "./board.js";
import { plural } from "./config.js";

const plansza = (start) =>
  Object.freeze({
    start: Object.freeze(start),
    options: Object.freeze({
      kolory: start.filter(Boolean).length,
      puste: start.filter((tube) => !tube).length,
      pojemnosc: 4,
    }),
  });

/** Plansze po identyfikatorze zadania eventu (rodzaj `eliksir`): od najłatwiejszej, każda do ułożenia (test). */
export const ZLECENIA = Object.freeze({
  wzrok: plansza(["AADC", "BBDC", "ADDC", "BABC", "", ""]),
  krok: plansza(["ECBA", "AEAC", "DDBE", "DADE", "BBCC", "", ""]),
  czujka: plansza(["ACDE", "FEFC", "EEDC", "BFBD", "BBAD", "AAFC", "", ""]),
  // „Noc Żywych Warzyw”: lek na zarazę.
  lek: plansza(["DBAC", "DCBE", "EBEC", "CDAD", "BAAE", "", ""]),
  // „Krytyczne Hu-hu”: cola z podręcznika do gry „Wypad 2½”.
  cola: plansza(["DDBE", "EBAA", "CBBC", "ACDA", "EECD", "", ""]),
  // „Krytyczne Hu-hu”, dodatek: barszcz z podręcznika do gry „Sowampir: Przebieranki”.
  barszcz: plansza(["ABED", "DABA", "EEBD", "CACC", "BCDE", "", ""]),
});

/** Ruchy zrobione wcześniej na planszy `id` (pole `zlecenie` zapisu) albo [] — inne zlecenie, uszkodzone, już ułożone. */
export function ruchyZlecenia(zapis, id) {
  const { start, options } = ZLECENIA[id];
  const ruchy = zapis?.id === id && Array.isArray(zapis.ruchy) ? zapis.ruchy : [];
  if (!isValidStart([...start], options)) return [];
  if (!ruchy.every((ruch) => Array.isArray(ruch) && ruch.length === 2 && ruch.every(Number.isInteger))) return [];
  const teraz = replay([...start], ruchy, options.pojemnosc);
  return teraz && !isSolved(teraz, options.pojemnosc) ? ruchy.map((ruch) => [...ruch]) : [];
}

// Puste miejsce na rysunek, który się jeszcze wczytuje: karta od razu ma swój układ.
const MIEJSCE = `<svg viewBox="0 0 64 64" aria-hidden="true"></svg>`;

const opis = ({ options: { kolory, puste } }) =>
  `${kolory} ${plural(kolory, "kolor", "kolory", "kolorów")}, ${kolory + puste} ${plural(kolory + puste, "fiolka", "fiolki", "fiolek")}`;

/**
 * Karta zlecenia: `zadania` z `createTropy().zadania("eliksir")`, `rysunki` — rysunki eliksirów eventu (SVG po
 * identyfikatorze), `zapis` — pole `zlecenie` zapisu. Zamknięty eliksir mówi, skąd wziąć przepis.
 */
export function zlecenieHtml({ tytul, znaczek, zadania, rysunki, zapis }) {
  const wiersz = (zadanie) => {
    const { id, gotowe, otwarte, tytul: nazwa, najpierw } = zadanie;
    const trwa = otwarte && !gotowe && ruchyZlecenia(zapis, id).length > 0;
    const tekst = gotowe ? "Gotowy i zakorkowany." : otwarte ? (trwa ? "Zaczęty. Wróć do mieszania." : "") : najpierw;
    const tresc = `${rysunki[id] || MIEJSCE}<span><strong>${nazwa}</strong>${tekst ? `<small>${tekst}</small>` : ""}${otwarte && !gotowe ? `<small>${opis(ZLECENIA[id])}</small>` : ""}</span>`;
    return otwarte && !gotowe
      ? `<li><button type="button" class="fiolki-poziom" data-eliksir="${id}">${tresc}<span></span></button></li>`
      : `<li><div class="fiolki-poziom ${gotowe ? "is-gotowy" : "is-zamkniety"}" data-eliksir-stan="${id}">${tresc}<span></span></div></li>`;
  };
  return `<h2>${znaczek}<span>${tytul}</span></h2><ul class="fiolki-poziomy">${zadania
    .filter(({ id }) => ZLECENIA[id])
    .map(wiersz)
    .join("")}</ul>`;
}
