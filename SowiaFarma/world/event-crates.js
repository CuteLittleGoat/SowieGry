// Sowia Farma — skrzynki z zapasami Sowiego Eventu „Ostatnia czysta skarpetka” (Analiza 20): na którym kafelku farmy, ulicy
// Sowiogrodu albo Lasu leżą. Listę daje `createTropy().skrzynki()` (SowieEventy/silnik/gra.js); bez eventu jest pusta.
// Skrzynka leży na ziemi jak runo: Sówka ląduje na jej kafelku i ją podnosi. Czyste funkcje (testy jednostkowe).

const tiles = (list) => Object.freeze(list.map(([x, y]) => Object.freeze([x, y])));

/**
 * Kafelki skrzynek (`kafelek` 0–1) w scenach. Zawsze wolne: nie ma tam grządek (także po wszystkich ulepszeniach), rzeczy,
 * drzew, postaci, dzikich nasion, runa ani chochlików. `zastepcze` — na farmie, dla skrzynek z Lasu, gdy Las jest zamknięty.
 */
export const CRATE_TILES = Object.freeze({
  farma: tiles([
    [4, 22],
    [9, 23],
  ]),
  miasto: tiles([
    [7, 7],
    [25, 7],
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

/** Gdzie skrzynka naprawdę leży: `farma`, `miasto` albo `las` (przy zamkniętym Lesie — `farma`). */
export const cratePlace = ({ miejsce }, { forest = true } = {}) => (miejsce === "las" && !forest ? "farma" : miejsce);

/** Skrzynki na scenie: [{ id, x, y }]; `forest` — czy Las jest już otwarty. */
export function cratesOn(scene, crates, { forest = true } = {}) {
  const found = [];
  for (const crate of crates) {
    const { id, miejsce, kafelek } = crate;
    const place = cratePlace(crate, { forest });
    if (scene.kind !== place) continue;
    const tile = CRATE_TILES[place === miejsce ? place : "zastepcze"]?.[kafelek];
    if (tile) found.push({ id, x: tile[0], y: tile[1] });
  }
  return found;
}

/** Skrzynka na kafelku (x, y) albo null. */
export const crateAt = (scene, crates, x, y, options) =>
  cratesOn(scene, crates, options).find((crate) => crate.x === x && crate.y === y) || null;
