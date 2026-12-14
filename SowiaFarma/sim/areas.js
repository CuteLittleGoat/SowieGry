// Sowia Farma — miejsca uprawy w zapisie (Analiza 8, rozdz. 7, 8.2, 13.3–13.5). Siatki (pole, ogród, szklarnia) mają
// `w`, `h` i `tiles` (indeks = y × w + x); miejsca nazwane (dom, palmiarnia, staw) mają `slots` z `id`. Każde miejsce
// na roślinę („kafelek”) ma te same pola:
//   t — rodzaj: trawa, kamien, pien, grzadka (przekopana), stol (stół w szklarni), slot (doniczka / miejsce nazwane);
//   plant, age — roślina i jej wiek w dniach wzrostu; harvests — ile razy zebrana (rośliny wielokrotne);
//   wet — ile nocy jeszcze mokro (podlanie: 1, „ziemia, która trzyma wodę”: 2, doniczka w domu: 3–4);
//   fert, boost — nawóz i ile nocy jeszcze rośnie szybciej; dry — ile nocy wzrostu bez wody (jakość plonu);
//   sown — dzień siewu (gołębie lubią świeże nasiona); obj — urządzenie na kafelku (zraszacz:N, strach:N);
//   pet, petDays, careDays — roślinki-zwierzątka (etap 4, Z1): dzień ostatniego pogłaskania, ile nocy wzrostu od
//   ostatniego zbioru roślinka była pogłaskana i ile było wszystkich takich nocy (jakość składnika — sim/actions.js).
import { createRng } from "../../shared/engine/rng.js";
import { AREAS, PEN, seasonOf } from "../config.js";
import {
  DOM_SLOTS,
  OGROD_SIZES,
  PALM_SLOTS,
  POLE_SIZES,
  POND_SLOTS,
  SZKLARNIA_SIZES,
  ZAGRODA_SIZES,
} from "../data/upgrades.js";

// Siatki według poziomu (etap 4, Z1 — także Zagroda: miejsca na roślinki-zwierzątka, kafelki „stol” jak w szklarni).
export const GRID_SIZES = Object.freeze({
  pole: POLE_SIZES,
  ogrod: OGROD_SIZES,
  szklarnia: SZKLARNIA_SIZES,
  zagroda: ZAGRODA_SIZES,
});

/** Pusty kafelek siatki: trawa na polu i w ogrodzie, stół w szklarni (i miejsce na roślinkę w Zagrodzie). */
export const emptyTile = (areaId, kind) => ({ t: kind || (AREAS[areaId]?.hoe ? "trawa" : "stol") });
export const emptySlot = (id) => ({ id, t: "slot" });

/** Kafelek pusty do siewu (przekopany / stół / doniczka, bez rośliny i urządzenia). */
export const isPlantable = (tile) =>
  Boolean(tile) && ["grzadka", "stol", "slot"].includes(tile.t) && !tile.plant && !tile.obj;

/**
 * Siatka o rozmiarze `w × h`, z zachowaniem kafelków starej siatki (te same współrzędne x, y; w siatce rosnącej w górę
 * — te same x i odległość od dolnego rzędu). Nowy kawałek pola
 * dostaje kilka kamieni i pieńków do usunięcia motyką (rozdz. 13.3) — z ziarnem, więc zawsze w tych samych miejscach.
 */
export function resizeGrid(areaId, old, w, h, seed = "", level = 0) {
  const rng = createRng(`farma:${seed}:${areaId}:${level}:kamienie`);
  // Siatka rosnąca w górę: stare rzędy przesuwają się w dół siatki o tyle, ile przybyło (na mapie stoją w miejscu).
  const shift = old && AREAS[areaId]?.grow === "up" ? h - old.h : 0;
  const tiles = [];
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const oy = y - shift;
      const inside = old && x < old.w && oy >= 0 && oy < old.h;
      if (inside) tiles.push(old.tiles[oy * old.w + x]);
      else {
        const roll = AREAS[areaId].hoe ? rng.next() : 1;
        tiles.push(emptyTile(areaId, roll < 0.1 ? "kamien" : roll < 0.16 ? "pien" : undefined));
      }
    }
  }
  return { ...(old || {}), w, h, tiles };
}

/** Siatka miejsca `areaId` na poziomie `level`. */
export function gridFor(areaId, level, old = null, seed = "") {
  const sizes = GRID_SIZES[areaId];
  const [w, h] = sizes[Math.max(0, Math.min(sizes.length - 1, level))];
  return resizeGrid(areaId, old, w, h, seed, level);
}

/** Lista identyfikatorów miejsc w domu na poziomie domu `level` (narasta: chatka + kolejne etapy). */
export const domSlotIds = (level) => DOM_SLOTS.slice(0, Math.max(0, level) + 1).flat();

/** Miejsca nazwane z zachowaniem starych (po identyfikatorze); nowe — puste. */
export function slotsFor(ids, old = []) {
  const byId = new Map((old || []).map((slot) => [slot.id, slot]));
  return ids.map((id) => byId.get(id) || emptySlot(id));
}

/** Uzupełnia miejsca uprawy do poziomów z `state.levels` (po wczytaniu i po rozbudowie). */
export function syncAreas(state) {
  const levels = state.levels;
  const areas = state.areas;
  for (const id of Object.keys(GRID_SIZES)) {
    const sizes = GRID_SIZES[id];
    const [w, h] = sizes[Math.min(sizes.length - 1, levels[id] || 0)];
    const current = areas[id];
    if (!current || current.w !== w || current.h !== h || current.tiles?.length !== w * h) {
      areas[id] = resizeGrid(
        id,
        current?.tiles?.length === current?.w * current?.h ? current : null,
        w,
        h,
        state.seed,
        levels[id] || 0,
      );
    }
  }
  areas.dom = { ...(areas.dom || {}), slots: slotsFor(domSlotIds(levels.dom || 0), areas.dom?.slots) };
  areas.palmiarnia = {
    ...(areas.palmiarnia || {}),
    slots: slotsFor(levels.palmiarnia ? PALM_SLOTS : [], areas.palmiarnia?.slots),
  };
  areas.staw = { ...(areas.staw || {}), slots: slotsFor(levels.akwarium ? POND_SLOTS : [], areas.staw?.slots) };
  return state;
}

/**
 * Czy roślinki w miejscu `areaId` śpią (etap 4, Z1): w Zagrodzie zimą, dopóki nie stoi ciepła wiata (poziom
 * `PEN.winter`) — nie rosną i nie dają nowego plonu, ale nie więdną.
 */
export const penAsleep = (state, areaId) =>
  Boolean(AREAS[areaId]?.pen) && seasonOf(state.day) === "zima" && (state.levels?.zagroda || 0) < PEN.winter;

/** Kafelki miejsca (siatka albo miejsca nazwane). */
export const tilesOf = (area) => area?.tiles || area?.slots || [];

/** Kafelek `index` miejsca `areaId` albo null. */
export const tileAt = (state, areaId, index) => tilesOf(state.areas[areaId])[index] || null;

/** Współrzędne kafelka siatki. */
export function coords(area, index) {
  return { x: index % area.w, y: Math.floor(index / area.w) };
}

/** Indeks kafelka (x, y) siatki albo −1 poza siatką. */
export function indexAt(area, x, y) {
  if (!area?.w || x < 0 || y < 0 || x >= area.w || y >= area.h) return -1;
  return y * area.w + x;
}

/** Wszystkie miejsca z kafelkami: [{ areaId, index, tile }]. */
export function allTiles(state) {
  const result = [];
  for (const [areaId, area] of Object.entries(state.areas)) {
    tilesOf(area).forEach((tile, index) => result.push({ areaId, index, tile }));
  }
  return result;
}

/** Indeks miejsca nazwanego o identyfikatorze `slotId`. */
export const slotIndex = (state, areaId, slotId) =>
  (state.areas[areaId]?.slots || []).findIndex((slot) => slot.id === slotId);
