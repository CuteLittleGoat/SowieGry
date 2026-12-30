// Sowia Farma — portal Sowiego Eventu „Sowiedźmin i Potwór z Grządek” (Analiza 21): miejsce na mapie, pierwsza scena, w której
// portal czka i wypluwa Sowiedźmina, siła amuletu i oblizane grządki. Czyste funkcje (testy jednostkowe); rysowanie
// i stuknięcia są w ui/event-portal.js.
import { tilesOf } from "../sim/areas.js";

/** Od którego dnia farmy widać portal, zanim gracz przyjmie zlecenie (pierwszego dnia Sówka uczy się przekopywać). */
export const PORTAL_FROM_DAY = 2;

/** Kafelki portalu i Sowiedźmina (stuknięcie otwiera okno), miejsce lądowania Sówki i środki rysunków. */
export const PORTAL = Object.freeze({
  tiles: Object.freeze([
    [4, 21],
    [4, 22],
    [5, 21],
    [5, 22],
  ]),
  stand: Object.freeze([6, 22]),
  wir: Object.freeze({ x: 4.45, y: 21.75, w: 1.5, h: 2.1 }),
  gosc: Object.freeze({ x: 5.55, y: 22.05, w: 1.5 }),
});

export const onPortal = (scene, x, y) =>
  scene.kind === "farma" && PORTAL.tiles.some(([px, py]) => px === x && py === y);

/** Leszy pod płotem, na końcu tropu. */
export const LESZY_SPOT = Object.freeze({ x: 5.5, y: 3.05, w: 1.7 });
/** Skrzynka z sałatą obok pierwszego śladu. */
export const BAIT_SPOT = Object.freeze({ x: 2.7, y: 22.85, w: 1 });

// Pierwsza scena (sekundy): portal rośnie, trzy razy czka i wypluwa garnek, but i Sowiedźmina.
const RZUT = Object.freeze({
  garnek: Object.freeze({ od: 1.3, trwa: 0.8, x: 5.6, y: 21.45, obroty: 1, w: 1 }),
  but: Object.freeze({ od: 2.2, trwa: 0.8, x: 3.05, y: 22.7, obroty: -1.5, w: 0.8 }),
  gosc: Object.freeze({ od: 3.1, trwa: 1, x: PORTAL.gosc.x, y: PORTAL.gosc.y, obroty: 2, w: 1.4 }),
});
export const INTRO_TIME = 5;
/** Chwile czknięć (dźwięk i podskok portalu). */
export const HICCUPS = Object.freeze(Object.values(RZUT).map(({ od }) => od));

/** Podskok portalu przy czknięciu w chwili `t`: 0–1. */
export function hiccup(t) {
  for (const od of HICCUPS) {
    const lokalnie = (t - od + 0.25) / 0.5;
    if (lokalnie > 0 && lokalnie < 1) return Math.sin(lokalnie * Math.PI);
  }
  return 0;
}

/**
 * Klatka pierwszej sceny w chwili `t` (s): { portal (0–1, wielkość), rzeczy: [{ id, x, y, w, obrot }], koniec }. Po
 * lądowaniu Sowiedźmin ma garnek na głowie, więc osobny garnek znika.
 */
export function introAt(t) {
  const wzrost = Math.min(1, Math.max(0, t / 0.9));
  const ladowanie = RZUT.gosc.od + RZUT.gosc.trwa;
  const rzeczy = [];
  for (const [id, rzut] of Object.entries(RZUT)) {
    if (t < rzut.od || (id !== "but" && t >= ladowanie)) continue;
    const lot = Math.min(1, (t - rzut.od) / rzut.trwa);
    const { x, y } = PORTAL.wir;
    rzeczy.push({
      id,
      x: x + (rzut.x - x) * lot,
      y: y + (rzut.y - y) * lot - Math.sin(lot * Math.PI) * 1.5,
      w: rzut.w * (0.35 + 0.65 * Math.min(1, lot * 2)),
      obrot: (1 - lot) * rzut.obroty * Math.PI * 2,
    });
  }
  return { portal: wzrost * (2 - wzrost), rzeczy, stoi: t >= ladowanie, koniec: t >= INTRO_TIME };
}

/** Odległość śladu od Sówki → jak mocno drży amulet: 0 (na tej scenie nic nie ma), 1 (daleko), 2, 3 (tuż obok). */
export function amuletPower(owl, clues) {
  let best = Infinity;
  for (const { x, y } of clues) best = Math.min(best, Math.hypot(x - owl.tx, y - owl.ty));
  if (best === Infinity) return 0;
  return best <= 2.5 ? 3 : best <= 7 ? 2 : 1;
}

/** Najbliższy ślad i strony świata, w które trzeba lecieć: { clue, strony: ["gora", "prawo"] } albo null. */
export function nearestClue(owl, clues) {
  const [clue] = [...clues].sort(
    (a, b) => Math.hypot(a.x - owl.tx, a.y - owl.ty) - Math.hypot(b.x - owl.tx, b.y - owl.ty),
  );
  if (!clue) return null;
  const dx = clue.x - owl.tx;
  const dy = clue.y - owl.ty;
  const strony = [];
  if (Math.hypot(dx, dy) > 2.5) {
    if (Math.abs(dy) >= 2) strony.push(dy < 0 ? "gora" : "dol");
    if (Math.abs(dx) >= 2) strony.push(dx < 0 ? "lewo" : "prawo");
  }
  return { clue, strony };
}

/**
 * Grządki pola oblizane tej nocy: najwyżej trzy obsiane, niepodlane, co dzień inne. Tylko wygląd — nic nie psuje i nie
 * trafia do zapisu. → numery grządek pola.
 */
export function lickedTiles(state) {
  const planted = [];
  tilesOf(state.areas.pole).forEach((tile, index) => {
    if (tile.plant && !(tile.wet > 0)) planted.push(index);
  });
  const order = (index) => ((index + 1) * 7919 + state.day * 104729) % 1009;
  return planted.sort((a, b) => order(a) - order(b)).slice(0, 3);
}
