// Event „Krytyczne Hu-hu” — siedem przygód przy stole: spis tekstów (przygody/*.js), własne pomysły i kwestie bohaterów
// (kwestie/*.js) i wspólne liczenie. Cztery pierwsze
// prowadzą do Złotej k20 i Kalendarza, trzy ostatnie to dodatek, który można rozegrać przed zakończeniem albo po nim.
// Tytuły przygód są w event.js, zasady kostek w zasady.js, a kolejność rozgrywki w stol.js.
import { KWESTIE_KAPCIULHU } from "./kwestie/kapciulhu.js";
import { KWESTIE_LOCHY } from "./kwestie/lochy.js";
import { KWESTIE_MLOTEK } from "./kwestie/mlotek.js";
import { KWESTIE_MLOTEK40 } from "./kwestie/mlotek40.js";
import { KWESTIE_NEUROSOWA } from "./kwestie/neurosowa.js";
import { KWESTIE_SOWAMPIR } from "./kwestie/sowampir.js";
import { KWESTIE_WYPAD } from "./kwestie/wypad.js";
import { KAPCIULHU } from "./przygody/kapciulhu.js";
import { LOCHY } from "./przygody/lochy.js";
import { MLOTEK } from "./przygody/mlotek.js";
import { MLOTEK40 } from "./przygody/mlotek40.js";
import { NEUROSOWA } from "./przygody/neurosowa.js";
import { SOWAMPIR } from "./przygody/sowampir.js";
import { WYPAD } from "./przygody/wypad.js";
import { LIZNIECIA } from "./zasady.js";

export const PRZYGODY = Object.freeze({
  neurosowa: NEUROSOWA,
  wypad: WYPAD,
  mlotek: MLOTEK,
  mlotek40: MLOTEK40,
  lochy: LOCHY,
  kapciulhu: KAPCIULHU,
  sowampir: SOWAMPIR,
});

/** Własne pomysły i odpowiedzi bohaterów: przygoda → scena → bohater; `gafa` sceny to skutek nieudanej odpowiedzi. */
export const KWESTIE = Object.freeze({
  neurosowa: KWESTIE_NEUROSOWA,
  wypad: KWESTIE_WYPAD,
  mlotek: KWESTIE_MLOTEK,
  mlotek40: KWESTIE_MLOTEK40,
  lochy: KWESTIE_LOCHY,
  kapciulhu: KWESTIE_KAPCIULHU,
  sowampir: KWESTIE_SOWAMPIR,
});

/** Cztery pomysły bohatera na scenę: wspólne, ale ten na jego cechę zastępuje jego własny (`wlasny`). */
export function pomyslyBohatera(gra, scena, bohater) {
  const { pomysl } = KWESTIE[gra][scena.id][bohater];
  return scena.pomysly.map((entry) => (entry.cecha === pomysl.cecha ? { ...pomysl, wlasny: true } : entry));
}

/** Cztery odpowiedzi bohatera w rozmowie: najpierw jego własna (`wlasny`, zawsze udana), potem trzy wspólne. */
export const odpowiedziBohatera = (gra, scena, bohater) => [
  { ...KWESTIE[gra][scena.id][bohater].odpowiedz, wlasny: true },
  ...scena.rozmowa.odpowiedzi,
];

/** Ile scen środkowych (z czterech) gracz przechodzi w jednej przygodzie. */
export const ROZDROZA = 2;
/** Ile scen ma jedna rozgrywka: pierwsza, dwie z rozdroży i ostatnia. */
export const SCEN_W_SESJI = ROZDROZA + 2;

/** Gwiazdki za udane sceny: 0–3 (tyle samo zakończeń); komplet tylko za wszystkie cztery sceny. */
export const gwiazdki = (udane) => (udane >= SCEN_W_SESJI ? 3 : Math.min(2, udane));

/** Liczba punktów doświadczenia na karcie po przygodzie (tylko dla zabawy, nigdzie się nie sumują). */
export const punkty = (udane, krytyki = 0) => 100 + udane * 100 + krytyki * 50;

/** Sceny, które gracz znał przed rozbudową eventu: tyle miała przygoda rozegrana wcześniej (bez zapisu `poznane`). */
export const scenySprzedRozbudowy = ({ sceny }) => [sceny[0].id, sceny[1].id, sceny.at(-1).id];

/**
 * Dwie drogi na rozdrożu: ze scen środkowych bez tych z tej rozgrywki (`byly`); najpierw te, których gracz jeszcze nie zna
 * (`poznane`), a między równymi decyduje `los`.
 */
export function drogi({ sceny }, byly, poznane, los = Math.random) {
  return sceny
    .slice(1, -1)
    .filter(({ id }) => !byly.includes(id))
    .map((scena) => ({ scena, kolej: Number(poznane.includes(scena.id)) + los() * 0.9 }))
    .sort((a, b) => a.kolej - b.kolej)
    .slice(0, 2)
    .map(({ scena }) => scena);
}

/**
 * Zapis zaczętej przygody z profilu: { bohater, sceny, wyniki, krytyki, liz, talent, teraz, rozmowa } — `sceny` i `wyniki` (1 albo 0)
 * to sceny już rozegrane po kolei, `teraz` — scena, przy której gracz wstał od stołu ("" — rozdroże albo zakończenie),
 * `liz` — ile liźnięć zostało, `talent` — czy talent jest już zużyty, `rozmowa` — cecha podniesiona rozmową w tej scenie, "-" po
 * nieudanej rozmowie albo "". Uszkodzony albo niemożliwy zapis daje null.
 */
export function wczytajGre({ bohaterowie, sceny }, gra) {
  if (!gra || typeof gra !== "object") return null;
  const { bohater, sceny: byly, wyniki, teraz = "" } = gra;
  const znane = sceny.map(({ id }) => id);
  const wSrodku = (id) => znane.indexOf(id) > 0 && znane.indexOf(id) < znane.length - 1;
  if (!bohaterowie.some(({ id }) => id === bohater)) return null;
  if (!Array.isArray(byly) || !Array.isArray(wyniki) || byly.length !== wyniki.length) return null;
  if (byly.length > SCEN_W_SESJI || new Set(byly).size !== byly.length) return null;
  const droga = [...byly, ...(teraz ? [teraz] : [])];
  if (byly.includes(teraz) || droga.length > SCEN_W_SESJI) return null;
  const naMiejscu = droga.every((id, index) =>
    index === 0 ? id === znane[0] : index === SCEN_W_SESJI - 1 ? id === znane.at(-1) : wSrodku(id),
  );
  if (!naMiejscu) return null;
  const liczba = (wartosc, najwyzej) => Math.min(najwyzej, Math.max(0, Math.floor(Number(wartosc)) || 0));
  return {
    bohater,
    sceny: [...byly],
    wyniki: wyniki.map((wynik) => Number(Boolean(wynik))),
    krytyki: liczba(gra.krytyki, SCEN_W_SESJI),
    liz: liczba(gra.liz, LIZNIECIA),
    talent: Boolean(gra.talent),
    teraz,
    rozmowa: teraz && ["s", "o", "w", "a", "-"].includes(gra.rozmowa) ? gra.rozmowa : "",
  };
}
