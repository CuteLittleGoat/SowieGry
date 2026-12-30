// Sowia Farma — rzeczy Sowich Eventów leżące w świecie gry: skrzynki z zapasami („Ostatnia czysta skarpetka”, Analiza 20) oraz
// ekwipunek i ślady („Sowiedźmin i Potwór z Grządek”, Analiza 21). Na którym kafelku farmy, ulicy Sowiogrodu albo Lasu
// leżą. Listę daje `createTropy().skrzynki()` (SowieEventy/silnik/gra.js); bez eventu jest pusta. Rzecz leży na ziemi jak
// runo: Sówka ląduje na jej kafelku i ją podnosi. Czyste funkcje (testy jednostkowe).

const tiles = (list) => Object.freeze(list.map(([x, y]) => Object.freeze([x, y])));

/**
 * Kafelki rzeczy (`kafelek` — numer na liście) w scenach. Zawsze wolne: nie ma tam grządek (także po wszystkich
 * ulepszeniach), rzeczy, drzew, postaci, dzikich nasion, runa ani chochlików. `zastepcze` — na farmie, dla rzeczy z Lasu,
 * gdy Las jest zamknięty. Skrzynki Post-apo: 0–1; ekwipunek i ślady Sowiedźmina: dalsze (i 0 w Sowiogrodzie i Lesie).
 */
export const CRATE_TILES = Object.freeze({
  farma: tiles([
    [4, 22],
    [9, 23],
    [7, 22],
    [3, 23],
    [24, 11],
    [24, 5],
    [6, 23],
  ]),
  miasto: tiles([
    [7, 7],
    [25, 7],
    [30, 5],
    [30, 7],
  ]),
  las: tiles([
    [4, 23],
    [9, 19],
  ]),
  zastepcze: tiles([
    [14, 20],
    [13, 22],
  ]),
});

/**
 * Rzeczy, które leżą na dachu: { scena: { kafelek: [x, y] } } — kafelek dachu. Sówka wlatuje po nie i ląduje potem na
 * kafelku z `CRATE_TILES` (przed budynkiem); stamtąd zdejmie je też Spacja.
 */
export const CRATE_ROOFS = Object.freeze({ miasto: Object.freeze({ 2: Object.freeze([30, 1]) }) });

/** Trop raciczek na farmie, między ogrodem a polem: odciski po kolei aż pod płot (`kafelek: "trop"`). */
export const TRAIL_TILES = tiles([
  [5, 12],
  [5, 10],
  [5, 8],
  [5, 6],
  [5, 4],
]);

/** Gdzie rzecz naprawdę leży: `farma`, `miasto` albo `las` (przy zamkniętym Lesie — `farma`). */
export const cratePlace = ({ miejsce }, { forest = true } = {}) => (miejsce === "las" && !forest ? "farma" : miejsce);

/**
 * Rzeczy na scenie: [{ id, x, y, slad?, dach?, trop? }]. `forest` — czy Las jest już otwarty; `krok` — który odcisk tropu
 * jest następny (`trop` ma numer odcisku).
 */
export function cratesOn(scene, crates, { forest = true, krok = 0 } = {}) {
  const found = [];
  for (const crate of crates) {
    const { id, miejsce, kafelek, slad = false } = crate;
    const place = cratePlace(crate, { forest });
    if (scene.kind !== place) continue;
    const trail = kafelek === "trop";
    const step = Math.min(krok, TRAIL_TILES.length - 1);
    const tile = trail ? TRAIL_TILES[step] : CRATE_TILES[place === miejsce ? place : "zastepcze"]?.[kafelek];
    if (!tile) continue;
    const roof = place === miejsce ? CRATE_ROOFS[place]?.[kafelek] : null;
    found.push({
      id,
      x: tile[0],
      y: tile[1],
      ...(slad ? { slad: true } : {}),
      ...(roof ? { dach: roof } : {}),
      ...(trail ? { trop: step } : {}),
    });
  }
  return found;
}

/** Rzecz na kafelku (x, y) albo null. */
export const crateAt = (scene, crates, x, y, options) =>
  cratesOn(scene, crates, options).find((crate) => crate.x === x && crate.y === y) || null;

/** Rzecz na dachu, gdy (x, y) to jej kafelek dachu albo sąsiedni; inaczej null. */
export const roofCrateAt = (scene, crates, x, y, options) =>
  cratesOn(scene, crates, options).find(
    ({ dach }) => dach && Math.abs(dach[0] - x) <= 1 && Math.abs(dach[1] - y) <= 1,
  ) || null;
