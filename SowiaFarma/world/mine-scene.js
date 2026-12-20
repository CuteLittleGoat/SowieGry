// Sowia Farma — sceny kopalni dla świata na płótnie (Analiza 9, rozdz. 3.2–3.3 i 8; etap K3): Przedsionek (poziom 0
// — komnata z ogniskiem, Skrzynią górniczą, drabiną w dół i drabiną na powierzchnię) i poziom wyprawy z generatora
// (sim/mine.js → `currentLevel`). Sceny mają te same pola co farma i wnętrza (`w`, `h`, `entry`, puste `areas`,
// `slots`, `buildings`, `objects`, `trees`), a do tego `mine: true`, `tiles` (0 — ściana, 1 — podłoga) i `version`
// (zmienia się po rozbiciu kamienia, otwarciu skrzynki… — klucz tła z pamięci). `mineSpotAt` mówi, co jest na
// kafelku — `world/tilemap.js` pyta go dla scen kopalni (lądowanie, droga przeciągnięcia, klawiatura).
import { PLACES, PLACE_IDS } from "../data/mine.js";
import { mineOf, currentLevel, placeOpen } from "../sim/mine.js";

// Przedsionek: 9 × 11 kafelków, podłoga w rzędach 1–9 i kolumnach 1–7. Sówka wchodzi po drabinie z góry (od farmy)
// i staje nad nią; drabina w dół — na środku u góry; drogowskaz miejsc wypraw (K5b) — po lewej, pod Skrzynią górniczą.
export const LOBBY = Object.freeze({
  w: 9,
  h: 11,
  entry: Object.freeze({ x: 4, y: 8 }),
  up: Object.freeze({ x: 4, y: 9 }),
  ladder: Object.freeze({ x: 4, y: 2 }),
  stash: Object.freeze({ x: 2, y: 4 }),
  fire: Object.freeze({ x: 6, y: 4 }),
  board: Object.freeze({ x: 6, y: 7 }),
  sign: Object.freeze({ x: 2, y: 7 }),
});

const EMPTY = Object.freeze({});
const NONE = Object.freeze([]);

// Wspólne pola sceny kopalni: nazwa (Przedsionek, miejsce wyprawy albo Kopalnia), rozmiar, kafelki, wejście; bez
// grządek, budynków i obiektów farmy.
function base(kind, id, w, h, tiles, entry, place = "kopalnia") {
  return {
    id,
    kind,
    mine: true,
    name:
      kind === "przedsionek" ? "Przedsionek" : place !== "kopalnia" && PLACES[place] ? PLACES[place].name : "Kopalnia",
    w,
    h,
    tiles,
    entry,
    areas: EMPTY,
    slots: NONE,
    buildings: NONE,
    objects: NONE,
    trees: NONE,
  };
}

/** Scena Przedsionka (poziom 0); `state` — do drogowskazu (które miejsca wypraw są otwarte). */
export function lobbyScene(state = null) {
  const open = state ? PLACE_IDS.filter((id) => placeOpen(mineOf(state), id)) : ["kopalnia"];
  const tiles = new Array(LOBBY.w * LOBBY.h).fill(0);
  for (let y = 1; y <= LOBBY.h - 2; y += 1) for (let x = 1; x <= LOBBY.w - 2; x += 1) tiles[y * LOBBY.w + x] = 1;
  return {
    ...base("przedsionek", "przedsionek", LOBBY.w, LOBBY.h, tiles, LOBBY.entry),
    zone: { id: "kamienna", label: "Przedsionek", index: 0 },
    start: LOBBY.up,
    ladder: { ...LOBBY.ladder, hidden: false, open: true },
    stash: LOBBY.stash,
    fire: LOBBY.fire,
    board: LOBBY.board,
    sign: LOBBY.sign,
    open,
    rocks: NONE,
    foes: NONE,
    chests: NONE,
    pickups: NONE,
    webs: NONE,
    event: null,
    version: `przedsionek:${open.join(",")}`,
  };
}

/** Scena bieżącego poziomu wyprawy (null — bez wyprawy albo na poziomie 0). */
export function levelScene(state) {
  const level = currentLevel(state);
  if (!level) return null;
  const run = mineOf(state).run;
  const done = (list) => list.map((item) => (item.done ? 1 : 0)).join("");
  const version = [
    level.key,
    done(level.rocks),
    done(level.foes),
    done(level.chests),
    done(level.pickups),
    level.ladder.open ? 1 : 0,
    run.event?.done ? 1 : 0,
  ].join("|");
  return {
    ...level,
    ...base("kopalnia", `kopalnia:${level.key}`, level.w, level.h, level.tiles, level.start, level.place),
    version,
  };
}

// Kafelek sceny (poza sceną — ściana) i porównanie punktu z kafelkiem.
const at = (scene, x, y) => (x < 0 || y < 0 || x >= scene.w || y >= scene.h ? 0 : scene.tiles[y * scene.w + x]);
const same = (point, x, y) => Boolean(point) && point.x === x && point.y === y;

/**
 * Co jest na kafelku sceny kopalni: { kind: "wall" } | { kind: "ladderUp" } (drabina na powierzchnię — można na niej
 * stanąć) | { kind: "ladderDown" } (otwarta drabina w dół) | { kind: "rock", index } | { kind: "mineChest", index,
 * done } | { kind: "pickup", index } | { kind: "stash" } | { kind: "fire" } | { kind: "board" } | { kind: "sign" } |
 * { kind: "goat" } |
 * { kind: "eventSpot", event } | { kind: "ground" } | null (poza mapą).
 */
export function mineSpotAt(scene, x, y) {
  if (x < 0 || y < 0 || x >= scene.w || y >= scene.h) return null;
  if (!at(scene, x, y)) return { kind: "wall" };
  if (same(scene.start, x, y)) return { kind: "ladderUp" };
  if (scene.kind === "przedsionek") {
    if (same(scene.ladder, x, y)) return { kind: "ladderDown" };
    if (same(scene.stash, x, y)) return { kind: "stash" };
    if (same(scene.fire, x, y)) return { kind: "fire" };
    if (same(scene.board, x, y)) return { kind: "board" };
    if (same(scene.sign, x, y)) return { kind: "sign" };
    return { kind: "ground" };
  }
  const rock = scene.rocks.findIndex((item) => !item.done && same(item, x, y));
  if (rock >= 0) return { kind: "rock", index: rock };
  if (scene.ladder.open && same(scene.ladder, x, y)) return { kind: "ladderDown" };
  const chest = scene.chests.findIndex((item) => same(item, x, y));
  if (chest >= 0) return { kind: "mineChest", index: chest, done: Boolean(scene.chests[chest].done) };
  const pickup = scene.pickups.findIndex((item) => !item.done && same(item, x, y));
  if (pickup >= 0) return { kind: "pickup", index: pickup };
  const event = scene.event;
  if (event && !event.done && same(event.goat, x, y)) return { kind: "goat" };
  if (event && same(event.spot, x, y)) return { kind: "eventSpot", event: event.kind };
  return { kind: "ground" };
}

/** Na czym Sówka może stanąć w kopalni: podłoga, grzyb (podnosi go) i drabina na powierzchnię. */
export const mineWalkable = (spot) =>
  Boolean(spot) && (spot.kind === "ground" || spot.kind === "pickup" || spot.kind === "ladderUp");

/**
 * Przeciwnik (nieprzepędzony) na kafelku (x, y), a z `near` — także na sąsiednim (palec jest gruby — rozdz. 4.2;
 * najbliższy). → indeks albo −1.
 */
export function foeAt(scene, x, y, { near = false } = {}) {
  if (!scene.mine || !scene.foes) return -1;
  let best = -1;
  let bestDistance = Infinity;
  scene.foes.forEach((foe, index) => {
    if (foe.done) return;
    const distance = Math.max(Math.abs(foe.x - x), Math.abs(foe.y - y));
    if (distance > (near ? 1 : 0) || distance >= bestDistance) return;
    best = index;
    bestDistance = distance;
  });
  return best;
}

/** Boss na scenie (arena) — kafelki pod nim (3 × 3 wokół `event.boss` przesunięte o 2 w dół, jak na rysunku). */
export function bossAt(scene, x, y) {
  const boss = scene.event?.kind === "boss" && !scene.event.done ? scene.event.boss : null;
  return Boolean(boss) && Math.abs(x - boss.x) <= 1 && y >= boss.y && y <= boss.y + 3;
}
