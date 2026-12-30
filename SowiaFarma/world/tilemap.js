// Sowia Farma — mapa kafelków sceny (Analiza 8, rozdz. 16.1): co leży na kafelku świata (grządka pola albo ogrodu
// z zapisu, budynek, drzwi, obiekt, drzewo, las, płot), położenie grządek i szkodników na mapie, kolizje i drogi Sówki.
// Te same funkcje obsługują farmę (data/maps.js) i wnętrza domu i szklarni (data/scenes.js — ściany, doniczki, meble).
// Sówka LATA: po stuknięciu leci prosto (nad dachem też), ale **ląduje tylko na wolnym kafelku** (grządka albo trawa
// i ścieżka; we wnętrzu — podłoga i stoły szklarni) — na ścianie domu czy szklarni, na studni, drzewie, w lesie i na płocie nie (prośba właściciela
// z 2026-11-30); wtedy ląduje na najbliższym wolnym kafelku (`nearestLandable`). Przy przeciąganiu palcem leci od
// kafelka do kafelka i **okrąża przeszkody** (`dragRoute`: prosto, jeśli droga wolna, inaczej najkrótsza droga dookoła
// ze skrótami). Kroki klawiaturą mają te same kolizje. Czyste funkcje (testy jednostkowe).
import { buildingAt, isTree, objectAt } from "../data/maps.js";
import { coords, indexAt, tilesOf } from "../sim/areas.js";
import { personAt, visitorAt } from "../sim/friends.js";
import { ownedRewards } from "../sim/lodger.js";
import { visitorOn } from "../sim/visitors.js";
import { impAt, woodsSpotAt } from "./forest-scene.js";
import { mineSpotAt, mineWalkable } from "./mine-scene.js";

/** Górny rząd siatki `areaId` na mapie (dolny rząd stoi w miejscu — siatka rośnie w górę). */
export function areaTop(scene, state, areaId) {
  const origin = scene.areas[areaId];
  return origin.bottom - (state.areas[areaId]?.h || 0) + 1;
}

/** Kafelek świata grządki `index` miejsca `areaId` (siatka na scenie albo miejsce nazwane — doniczka we wnętrzu). */
export function areaTileWorld(scene, state, areaId, index) {
  const origin = scene.areas[areaId];
  const area = state.areas[areaId];
  if (origin && area?.w) {
    const { x, y } = coords(area, index);
    return { x: origin.x + x, y: areaTop(scene, state, areaId) + y };
  }
  const id = tilesOf(area)[index]?.id;
  const slot = id && (scene.slots || []).find((item) => item.areaId === areaId && item.id === id);
  return slot ? { x: slot.x, y: slot.y } : null;
}

/**
 * Co jest na kafelku świata (x, y): { kind: "area", areaId, index, slot? } | { kind: "door", building } |
 * { kind: "building", building } | { kind: "object", object } | { kind: "npc", id, person } (przyjaciel na ulicy
 * albo gość na farmie) |
 * { kind: "wall" } (ściana wnętrza) | { kind: "tree" } |
 * { kind: "forest" } | { kind: "fence" } | { kind: "gate" } | { kind: "ground" } | null (poza mapą). `slot` — miejsce
 * nazwane wnętrza (doniczka na parapecie, donica, staw): roślina jak na grządce, ale Sówka staje przed nim. Las za
 * farmą (Analiza 13, etap L2) dokłada { kind: "closed", glade } (polana za mgiełką) i { kind: "pile", glade } (stos
 * zaległych maili na ścieżce) — world/forest-scene.js.
 */
export function spotAt(scene, state, x, y) {
  // Kopalnia (Analiza 9, etap K3): własna mapa kafelków (ściany, kamienie, drabiny, skrzynki…).
  if (scene.mine) return mineSpotAt(scene, x, y);
  if (x < 0 || y < 0 || x >= scene.w || y >= scene.h) return null;
  if (scene.kind === "las") {
    const woods = woodsSpotAt(scene, state, x, y);
    if (woods) return woods;
  }
  for (const [areaId, origin] of Object.entries(scene.areas)) {
    const index = indexAt(state.areas[areaId], x - origin.x, y - areaTop(scene, state, areaId));
    if (index >= 0) return { kind: "area", areaId, index };
  }
  for (const slot of scene.slots || []) {
    if (slot.x !== x || slot.y !== y) continue;
    const index = tilesOf(state.areas[slot.areaId]).findIndex((tile) => tile.id === slot.id);
    if (index >= 0) return { kind: "area", areaId: slot.areaId, index, slot };
  }
  const building = buildingAt(scene, x, y);
  if (building) {
    const [dx, dy] = building.door;
    return { kind: dx === x && dy === y ? "door" : "building", building };
  }
  const object = objectAt(scene, x, y, state.levels, ownedRewards(state));
  // Wóz gościa na Placu wędrowców (P5a) stoi tylko wtedy, gdy gość jest w mieście.
  if (object && !(object.visitor && !visitorOn(state))) return { kind: "object", object };
  // Ulica Sowiogrodu (etap 3, P2): przyjaciel na bruku (sklepikarz obok drzwi albo kózka dnia) — kafelek zajęty,
  // stuknięcie otwiera rozmowę (Sówka staje obok).
  if (scene.kind === "miasto") {
    const person = personAt(state, x, y);
    if (person) return { kind: "npc", id: person.id, person };
  }
  // Farma (etap 3, P4b): gość z odwiedzinami stoi na ścieżce — tak samo zajęty kafelek i rozmowa.
  if (scene.kind === "farma") {
    const visitor = visitorAt(state, x, y);
    if (visitor) return { kind: "npc", id: visitor.id, person: visitor };
  }
  // Wnętrza: tylna ściana (rzędy 0 … walls − 1) i przednia ściana (ostatni rząd).
  if (scene.walls !== undefined && (y < scene.walls || y === scene.h - 1)) return { kind: "wall" };
  // Pralnia (2026-12-15): ściana z drzwiami tarasowymi między sklepem a podwórkiem — kafelki pod ścianą.
  if ((scene.blocked || []).some(([bx, by]) => bx === x && by === y)) return { kind: "wall" };
  for (const pool of scene.water || [])
    if (x >= pool.x && x < pool.x + pool.w && y >= pool.y && y < pool.y + pool.h) return { kind: "wall" };
  if (
    scene.pond &&
    x >= scene.pond.x &&
    x < scene.pond.x + scene.pond.w &&
    y >= scene.pond.y &&
    y < scene.pond.y + scene.pond.h
  )
    return { kind: "wall" };
  if (isTree(scene, x, y)) return { kind: "tree" };
  if (y < (scene.forestRows || 0)) return { kind: "forest" };
  if (scene.fenceY !== undefined && y === scene.fenceY) return { kind: x === scene.gateX ? "gate" : "fence" };
  return { kind: "ground" };
}

/**
 * Czy Sówka może tu stanąć albo wylądować (krok klawiaturą, koniec lotu, kafelek drogi przeciągnięcia): grządki i trawa
 * (ze ścieżkami) — tak; budynki (także drzwi — przed nimi się staje), obiekty, drzewa, las, płot i brama — nie.
 */
export function walkable(scene, state, x, y) {
  const spot = spotAt(scene, state, x, y);
  if (scene.mine) return mineWalkable(spot);
  return Boolean(spot) && ((spot.kind === "area" && !spot.slot) || spot.kind === "ground");
}

const STEPS4 = Object.freeze([
  [0, 1],
  [1, 0],
  [-1, 0],
  [0, -1],
]);
const STEPS8 = Object.freeze([...STEPS4, [1, 1], [-1, 1], [1, -1], [-1, -1]]);
// Klucz kafelka w zbiorach i mapach szukania (odwiedzone kafelki, droga wstecz).
const tileKey = (x, y) => `${x},${y}`;

/**
 * Najbliższy wolny kafelek przy (x, y) — sam (x, y), jeśli wolny. Szukamy pierścieniami (kolejne kroki w 4 kierunkach,
 * także przez przeszkody), a spośród równie bliskich wybieramy najbliższy Sówce (`from` — nie musi obiegać budynku),
 * potem niższy (przed budynkiem), potem z lewej. Null — na mapie nie ma wolnego kafelka.
 */
export function nearestLandable(scene, state, x, y, from = null) {
  if (walkable(scene, state, x, y)) return { x, y };
  const seen = new Set([tileKey(x, y)]);
  let ring = [{ x, y }];
  while (ring.length) {
    const next = [];
    const found = [];
    for (const tile of ring) {
      for (const [dx, dy] of STEPS4) {
        const nx = tile.x + dx;
        const ny = tile.y + dy;
        if (nx < 0 || ny < 0 || nx >= scene.w || ny >= scene.h || seen.has(tileKey(nx, ny))) continue;
        seen.add(tileKey(nx, ny));
        next.push({ x: nx, y: ny });
        if (walkable(scene, state, nx, ny)) found.push({ x: nx, y: ny });
      }
    }
    if (found.length) {
      const far = (tile) => (from ? Math.hypot(tile.x - from.x, tile.y - from.y) : 0);
      found.sort((a, b) => far(a) - far(b) || b.y - a.y || a.x - b.x);
      return found[0];
    }
    ring = next;
  }
  return null;
}

/** Kafelek, na którym Sówka staje, żeby użyć spotu (drzwi, obiekt): pod nim, a jeśli zajęty — obok, a jeśli wszędzie
 * zajęto — najbliższy wolny. */
export function standTile(scene, state, x, y) {
  for (const [dx, dy] of STEPS4) {
    if (walkable(scene, state, x + dx, y + dy)) return { x: x + dx, y: y + dy };
  }
  return nearestLandable(scene, state, x, y) || { x, y };
}

/**
 * Czy lot po prostej od środka kafelka `a` do środka `b` nie zahacza o przeszkodę: punkty co 0,1 kafelka, a każdy
 * sprawdzany z zapasem ± 0,05 (lot nie „ociera się” o róg ściany). Kafelek startowy się nie liczy (Sówka już tam jest).
 */
export function lineClear(scene, state, a, b) {
  const ax = a.x + 0.5;
  const ay = a.y + 0.5;
  const dx = b.x + 0.5 - ax;
  const dy = b.y + 0.5 - ay;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.1));
  const margin = 0.05;
  for (let step = 1; step <= steps; step += 1) {
    const px = ax + (dx * step) / steps;
    const py = ay + (dy * step) / steps;
    for (const ox of [-margin, margin]) {
      for (const oy of [-margin, margin]) {
        const tx = Math.floor(px + ox);
        const ty = Math.floor(py + oy);
        if (tx === a.x && ty === a.y) continue;
        if (!walkable(scene, state, tx, ty)) return false;
      }
    }
  }
  return true;
}

/**
 * Najkrótsza droga po wolnych kafelkach od `from` do `to` (BFS w 8 kierunkach; po skosie tylko, gdy oba sąsiednie
 * kafelki są wolne — bez ścinania rogów ścian). Kafelek startowy może być zajęty. Wynik: kafelki od pierwszego kroku do
 * `to` włącznie; [] — już na miejscu; null — `to` zajęty albo nieosiągalny.
 */
export function findPath(scene, state, from, to) {
  if (from.x === to.x && from.y === to.y) return [];
  if (!walkable(scene, state, to.x, to.y)) return null;
  const parents = new Map([[tileKey(from.x, from.y), null]]);
  let ring = [from];
  while (ring.length) {
    const next = [];
    for (const tile of ring) {
      for (const [dx, dy] of STEPS8) {
        const nx = tile.x + dx;
        const ny = tile.y + dy;
        const key = tileKey(nx, ny);
        if (parents.has(key) || !walkable(scene, state, nx, ny)) continue;
        if (dx && dy && !(walkable(scene, state, tile.x + dx, tile.y) && walkable(scene, state, tile.x, tile.y + dy)))
          continue;
        parents.set(key, tile);
        if (nx === to.x && ny === to.y) {
          const path = [{ x: nx, y: ny }];
          for (
            let back = tile;
            back && parents.get(tileKey(back.x, back.y));
            back = parents.get(tileKey(back.x, back.y))
          )
            path.unshift({ x: back.x, y: back.y });
          return path;
        }
        next.push({ x: nx, y: ny });
      }
    }
    ring = next;
  }
  return null;
}

/**
 * Trasa przeciągnięcia od `from` (ostatni kafelek w kolejce Sówki) do `to` (kafelek pod palcem): [to], gdy po prostej nie
 * ma przeszkody; inaczej droga dookoła z `findPath` skrócona „po sznurku” — z każdego punktu Sówka leci do najdalszego
 * punktu drogi widocznego po prostej (`lineClear`), więc omija róg domu jednym-dwoma lotami zamiast kafelek po kafelku.
 * Ostatni punkt to zawsze `to`. [] — `to` zajęty albo nieosiągalny (Sówka czeka, aż palec zjedzie na wolny kafelek).
 */
export function dragRoute(scene, state, from, to) {
  if (!walkable(scene, state, to.x, to.y)) return [];
  if (from.x === to.x && from.y === to.y) return [];
  if (!walkable(scene, state, from.x, from.y)) {
    // Sówka stoi na zajętym kafelku (np. zapis sprzed blokady) — najpierw na najbliższy wolny, potem dalej.
    const exit = nearestLandable(scene, state, from.x, from.y, to);
    if (!exit) return [];
    return [exit, ...dragRoute(scene, state, exit, to)];
  }
  if (lineClear(scene, state, from, to)) return [{ x: to.x, y: to.y }];
  const path = findPath(scene, state, from, to);
  if (!path) return [];
  const points = [from, ...path];
  const route = [];
  for (let at = 0; at < points.length - 1;) {
    let far = points.length - 1;
    while (far > at + 1 && !lineClear(scene, state, points[at], points[far])) far -= 1;
    route.push({ x: points[far].x, y: points[far].y });
    at = far;
  }
  return route;
}

/** Kafelek świata, na którym siedzi gołąb (jego grządka). */
export const pigeonTile = (scene, state, pigeon) => areaTileWorld(scene, state, pigeon.areaId, pigeon.index);

/** Kafelki drzemiącej rodzinki dzików: mama i 2–3 warchlaki w rządku pod płotem. */
export function boarTiles(scene, state) {
  if (!state.pests.boars || !scene.boarsAt) return [];
  const { x, y } = scene.boarsAt;
  return Array.from({ length: 1 + state.pests.boars.count }, (_, at) => ({ x: x + at, y, piglet: at > 0 }));
}

/** Szkodnik na kafelku świata: { kind: "pigeon", pigeon } | { kind: "boar" } | { kind: "imp", imp } | null. */
export function pestAt(scene, state, x, y) {
  // W kopalni nie ma gołębi ani dzików (ćmy — world/mine-scene.js, `foeAt`).
  if (scene.mine) return null;
  // Las za farmą (Analiza 13, etap L3): tylko chochliki Pracu Pracu (gołębie i dziki zostają na farmie).
  if (scene.kind === "las") {
    const imp = impAt(scene, state, x, y);
    return imp ? { kind: "imp", imp } : null;
  }
  for (const pigeon of state.pests.pigeons) {
    const tile = pigeonTile(scene, state, pigeon);
    if (tile && tile.x === x && tile.y === y) return { kind: "pigeon", pigeon };
  }
  if (boarTiles(scene, state).some((tile) => tile.x === x && tile.y === y)) return { kind: "boar" };
  return null;
}

/** Kafelek dzikich nasion `at` (wiatr) na mapie (we wnętrzach — null). */
export const forageTile = (scene, at) => {
  if (!scene.forageAt?.length) return null;
  const [x, y] = scene.forageAt[at % scene.forageAt.length];
  return { x, y };
};
