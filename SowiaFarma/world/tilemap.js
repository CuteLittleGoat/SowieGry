// Sowia Farma — mapa kafelków sceny (Analiza 8, rozdz. 16.1): co leży na kafelku świata (grządka pola albo ogrodu
// z zapisu, budynek, drzwi, obiekt, drzewo, las, płot), położenie grządek i szkodników na mapie oraz kolizje dla
// chodzenia klawiaturą. Sówka LATA, więc stuknięcie nie potrzebuje szukania drogi — kolizje dotyczą tylko kroków
// klawiaturą (WASD / strzałki). Czyste funkcje (testy jednostkowe).
import { buildingAt, isTree, objectAt } from "../data/maps.js";
import { coords, indexAt } from "../sim/areas.js";

/** Górny rząd siatki `areaId` na mapie (dolny rząd stoi w miejscu — siatka rośnie w górę). */
export function areaTop(scene, state, areaId) {
  const origin = scene.areas[areaId];
  return origin.bottom - (state.areas[areaId]?.h || 0) + 1;
}

/** Kafelek świata grządki `index` miejsca `areaId`. */
export function areaTileWorld(scene, state, areaId, index) {
  const origin = scene.areas[areaId];
  const area = state.areas[areaId];
  if (!origin || !area?.w) return null;
  const { x, y } = coords(area, index);
  return { x: origin.x + x, y: areaTop(scene, state, areaId) + y };
}

/**
 * Co jest na kafelku świata (x, y): { kind: "area", areaId, index } | { kind: "door", building } |
 * { kind: "building", building } | { kind: "object", object } | { kind: "tree" } | { kind: "forest" } |
 * { kind: "fence" } | { kind: "gate" } | { kind: "ground" } | null (poza mapą).
 */
export function spotAt(scene, state, x, y) {
  if (x < 0 || y < 0 || x >= scene.w || y >= scene.h) return null;
  for (const [areaId, origin] of Object.entries(scene.areas)) {
    const index = indexAt(state.areas[areaId], x - origin.x, y - areaTop(scene, state, areaId));
    if (index >= 0) return { kind: "area", areaId, index };
  }
  const building = buildingAt(scene, x, y);
  if (building) {
    const [dx, dy] = building.door;
    return { kind: dx === x && dy === y ? "door" : "building", building };
  }
  const object = objectAt(scene, x, y, state.levels);
  if (object) return { kind: "object", object };
  if (isTree(scene, x, y)) return { kind: "tree" };
  if (y < scene.forestRows) return { kind: "forest" };
  if (y === scene.fenceY) return { kind: x === scene.gateX ? "gate" : "fence" };
  return { kind: "ground" };
}

/** Czy na kafelek można wejść krokiem (klawiatura): grządki i trawa tak, budynki, obiekty, drzewa, las, płot — nie. */
export function walkable(scene, state, x, y) {
  const spot = spotAt(scene, state, x, y);
  return Boolean(spot) && (spot.kind === "area" || spot.kind === "ground");
}

/** Kafelek, na którym Sówka staje, żeby użyć spotu (drzwi, obiekt): pod nim, a jeśli zajęty — obok. */
export function standTile(scene, state, x, y) {
  for (const [dx, dy] of [
    [0, 1],
    [1, 0],
    [-1, 0],
    [0, -1],
  ]) {
    if (walkable(scene, state, x + dx, y + dy)) return { x: x + dx, y: y + dy };
  }
  return { x, y };
}

/** Kafelek świata, na którym siedzi gołąb (jego grządka). */
export const pigeonTile = (scene, state, pigeon) => areaTileWorld(scene, state, pigeon.areaId, pigeon.index);

/** Kafelki drzemiącej rodzinki dzików: mama i 2–3 warchlaki w rządku pod płotem. */
export function boarTiles(scene, state) {
  if (!state.pests.boars) return [];
  const { x, y } = scene.boarsAt;
  return Array.from({ length: 1 + state.pests.boars.count }, (_, at) => ({ x: x + at, y, piglet: at > 0 }));
}

/** Szkodnik na kafelku świata: { kind: "pigeon", pigeon } | { kind: "boar" } | null. */
export function pestAt(scene, state, x, y) {
  for (const pigeon of state.pests.pigeons) {
    const tile = pigeonTile(scene, state, pigeon);
    if (tile && tile.x === x && tile.y === y) return { kind: "pigeon", pigeon };
  }
  if (boarTiles(scene, state).some((tile) => tile.x === x && tile.y === y)) return { kind: "boar" };
  return null;
}

/** Kafelek dzikich nasion `at` (wiatr) na mapie. */
export const forageTile = (scene, at) => {
  const [x, y] = scene.forageAt[at % scene.forageAt.length];
  return { x, y };
};
