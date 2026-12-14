// Sowia Farma — wnętrza domu i szklarni jako sceny na tym samym silniku co farma (Analiza 8, rozdz. 7, 8.6, 13.4–13.5;
// etap F4). Scena wnętrza ma te same pola co FARM z data/maps.js (w, h, areas, objects…), więc Sówka chodzi, lata,
// ląduje i omija przeszkody tymi samymi funkcjami (world/tilemap.js). Widok „3/4” jak na farmie: u góry tylna ściana
// (okna, parapety, półki — oglądane z przodu), niżej podłoga (z góry), na dole przednia ściana z drzwiami wyjściowymi.
//
// - `walls` — rzędy tylnej ściany (0 … walls − 1) i przednia ściana (ostatni rząd) — nie da się na nich stanąć;
// - `slots` — miejsca na rośliny z zapisu (`state.areas[areaId].slots[*].id`): doniczka na parapecie / półce, donica
//   na podłodze, beczka w palmiarni, liść w stawie; na miejscu się nie staje — Sówka podlatuje przed nie;
// - `areas` — siatki z zapisu (stoły w szklarni): {x, bottom} jak pole na farmie (siatka rośnie w górę od `bottom`);
// - `objects` — meble i drzwi: {id, kind, name, x, y, w, h}; kind: sleep (miejsce do spania), chest (skrzynia),
//   tv (telewizor), exit (drzwi na farmę), stove, table, armchair (ozdoby — na razie tylko krótki dymek), calendar
//   (kalendarz na ścianie chatki — uwaga użytkownika z 2026-12-02: „W Sowim Domu ma być kalendarz w którym będzie
//   widoczne jaki jest dzień i kiedy będzie zmiana pory roku.”), showcase (gablota na skamieniałości z kopalni — etap K6;
//   `requires: "gablota"` — stoi w chatce dopiero po ulepszeniu w Stolarni), tree (Sowie Drzewko w doniczce — etap 3,
//   P8: stuknięcie otwiera arkusz drzewka), oven (piekarnik w Kuchni — etap 4, KU3; `requires: "piekarnik"`; stuknięcie
//   kuchenki, stołu albo piekarnika otwiera arkusz „Kuchnia”);
// - `entry` — kafelek, na którym Sówka staje po wejściu; `door` — drzwi budynku na farmie (powrót staje przed nimi);
// - `rooms` — pokoje domu (x, nazwa, rodzaj) do rysowania ścian (render/interior.js).
// Sceny zależą od poziomów (rozbudowa domu, rozmiar szklarni, palmiarnia, staw) — `sceneFor` buduje je z pamięcią.
import { AREAS } from "../config.js";
import { DOM_NAMES, DOM_SLOTS, SZKLARNIA_SIZES } from "./upgrades.js";

// Pokój domu ma 8 kafelków szerokości (ekran telefonu w pionie pokazuje 7,5) i 9 rzędów: 3 rzędy tylnej ściany, 5 rzędów
// podłogi i przednia ściana z drzwiami.
export const ROOM_W = 8;
export const HOUSE_H = 9;
export const HOUSE_WALLS = 3;
const ROOM_KINDS = Object.freeze(["chatka", "pokoj", "kuchnia", "strych", "oranzeria"]);

// Położenie miejsc na rośliny (kafelek ściany albo podłogi) — według identyfikatorów z DOM_SLOTS (data/upgrades.js).
// Parapet (rząd 2): doniczka stoi dnem na desce parapetu; półka (rząd 1): na desce półki; donice oranżerii — na podłodze.
export const HOUSE_SLOT_TILES = Object.freeze({
  "parapet-1": [2, 2],
  "parapet-2": [3, 2],
  "parapet-3": [4, 2],
  "parapet-4": [5, 2],
  "polka-1": [9, 1],
  "polka-2": [10, 1],
  "polka-3": [11, 1],
  "polka-4": [12, 1],
  "kuchnia-1": [17, 2],
  "kuchnia-2": [18, 2],
  "kuchnia-3": [19, 2],
  "strych-1": [25, 2],
  "strych-2": [26, 2],
  "strych-3": [27, 2],
  "strych-4": [28, 2],
  "strych-5": [29, 2],
  "strych-6": [30, 2],
  "donica-1": [33, 4],
  "donica-2": [34, 4],
  "donica-3": [36, 4],
  "donica-4": [37, 4],
  "donica-5": [33, 6],
  "donica-6": [34, 6],
  "donica-7": [36, 6],
  "donica-8": [37, 6],
});

// Na czym stoi roślina w miejscu: parapet / półka (deska na wysokości linii ziemi rośliny) albo podłoga (donica).
export const slotSurface = (slotId) =>
  slotId.startsWith("polka") || slotId.startsWith("strych")
    ? "polka"
    : slotId.startsWith("donica")
      ? "podloga"
      : "parapet";

/** Dom na poziomie `level` (0 — Chatka … 4 — Oranżeria): pokoje obok siebie, z lewej na prawo. */
export function houseScene(level = 0) {
  const rooms = ROOM_KINDS.slice(0, Math.max(1, Math.min(ROOM_KINDS.length, level + 1))).map((kind, index) =>
    Object.freeze({ kind, name: DOM_NAMES[index], x: index * ROOM_W }),
  );
  const w = rooms.length * ROOM_W;
  const ids = DOM_SLOTS.slice(0, rooms.length).flat();
  const slots = ids.map((id) => {
    const [x, y] = HOUSE_SLOT_TILES[id];
    return Object.freeze({ areaId: "dom", id, x, y, surface: slotSurface(id) });
  });
  const objects = [
    { id: "spanie", kind: "sleep", name: "Miejsce do spania", x: 0, y: 3, w: 2, h: 2 },
    { id: "skrzynia", kind: "chest", name: "Skrzynia", x: 7, y: 3 },
    // Kalendarz wisi na tylnej ścianie chatki, z lewej strony okna (nad miejscem do spania): 2 rzędy ściany.
    { id: "kalendarz", kind: "calendar", name: "Kalendarz", x: 0, y: 0, h: 2 },
    { id: "wyjscie", kind: "exit", name: "Drzwi na farmę", x: 3, y: HOUSE_H - 1 },
    // Gablota na skamieniałości (etap K6): niska witryna pod oknem, obok skrzyni — po ulepszeniu „gablota” w Stolarni.
    { id: "gablota", kind: "showcase", name: "Gablota", x: 5, y: 3, w: 2, requires: "gablota" },
    // Sowie Drzewko (etap 3, P8): drzewko w doniczce w prawym kącie chatki — 2 kafelki wysokości (korona nad
    // doniczką), kafelek nad nim zostaje wolny, żeby Sówka dochodziła do skrzyni także przy gablocie.
    { id: "drzewko", kind: "tree", name: "Sowie Drzewko", x: 7, y: 5, h: 2 },
  ];
  if (rooms.length > 1) {
    objects.push({ id: "telewizor", kind: "tv", name: "Telewizor", x: 13, y: 3, w: 2 });
    objects.push({ id: "fotel", kind: "armchair", name: "Fotel", x: 9, y: 5, w: 2 });
  }
  if (rooms.length > 2) {
    objects.push({ id: "kuchenka", kind: "stove", name: "Kuchenka", x: 22, y: 3 });
    // Etap 4 (KU3): piekarnik z Warsztatu Pójdźki — obok kuchenki, po prawej (dopiero po zamówieniu).
    objects.push({ id: "piekarnik", kind: "oven", name: "Piekarnik", x: 23, y: 3, requires: "piekarnik" });
    objects.push({ id: "stol", kind: "table", name: "Stół", x: 18, y: 5, w: 2 });
  }
  return Object.freeze({
    id: `dom-${rooms.length}`,
    kind: "dom",
    name: "Dom",
    w,
    h: HOUSE_H,
    walls: HOUSE_WALLS,
    rooms: Object.freeze(rooms),
    areas: Object.freeze({}),
    slots: Object.freeze(slots),
    objects: Object.freeze(objects.map((object) => Object.freeze({ w: 1, h: 1, ...object }))),
    buildings: Object.freeze([]),
    trees: Object.freeze([]),
    entry: Object.freeze({ x: 3, y: HOUSE_H - 2 }),
    door: Object.freeze([3, 19]),
  });
}

// Szklarnia: tylna szklana ściana (2 rzędy), stoły (siatka `szklarnia` z zapisu) od kolumny 1, przejście, przednia
// ściana z drzwiami. Palmiarnia (6 donic w 2 rzędach) i akwarium-staw (4 miejsca) — w części z prawej.
export const GREENHOUSE_WALLS = 2;

/** Szklarnia dla poziomów `levels` (rozmiar stołów, palmiarnia, akwarium). */
export function greenhouseScene(levels = {}) {
  const [gw, gh] = SZKLARNIA_SIZES[Math.max(0, Math.min(SZKLARNIA_SIZES.length - 1, levels.szklarnia || 0))];
  const extra = Boolean(levels.palmiarnia || levels.akwarium);
  const right = gw + 2;
  const w = Math.max(8, extra ? right + 4 : gw + 3);
  const h = Math.max(8, gh + GREENHOUSE_WALLS + 2, levels.akwarium ? 10 : 0);
  const slots = [];
  if (levels.palmiarnia) {
    ["palma-1", "palma-2", "palma-3", "palma-4", "palma-5", "palma-6"].forEach((id, at) =>
      slots.push(
        Object.freeze({
          areaId: "palmiarnia",
          id,
          x: right + (at % 3),
          y: GREENHOUSE_WALLS + 1 + Math.floor(at / 3) * 2,
          surface: "donica",
        }),
      ),
    );
  }
  if (levels.akwarium) {
    ["staw-1", "staw-2", "staw-3", "staw-4"].forEach((id, at) =>
      slots.push(
        Object.freeze({ areaId: "staw", id, x: right + (at % 2), y: h - 4 + Math.floor(at / 2), surface: "staw" }),
      ),
    );
  }
  const exitX = Math.floor(w / 2) - 1;
  return Object.freeze({
    id: `szklarnia-${gw}x${gh}-${levels.palmiarnia ? 1 : 0}${levels.akwarium ? 1 : 0}`,
    kind: "szklarnia",
    name: "Szklarnia",
    w,
    h,
    walls: GREENHOUSE_WALLS,
    rooms: Object.freeze([]),
    // Stoły: lewa kolumna 1, dolny rząd tuż nad przejściem (siatka rośnie w górę jak pole).
    areas: Object.freeze(gw ? { szklarnia: Object.freeze({ x: 1, bottom: GREENHOUSE_WALLS + gh - 1 }) } : {}),
    slots: Object.freeze(slots),
    pond: levels.akwarium ? Object.freeze({ x: right, y: h - 4, w: 2, h: 2 }) : null,
    // Tabliczka „Powiększ” (Analiza 12, R2) — na przedniej ścianie, dwa kafelki w prawo od drzwi (po naprawie szklarni):
    // okno „Powiększ” tylko ze szklarnią (`only`).
    objects: Object.freeze([
      Object.freeze({ id: "wyjscie", kind: "exit", name: "Drzwi na farmę", x: exitX, y: h - 1, w: 1, h: 1 }),
      ...(gw
        ? [
            Object.freeze({
              id: "powieksz",
              kind: "expandSign",
              name: "Powiększ",
              x: exitX + 2,
              y: h - 1,
              w: 1,
              h: 1,
              only: "szklarnia",
            }),
          ]
        : []),
    ]),
    buildings: Object.freeze([]),
    trees: Object.freeze([]),
    entry: Object.freeze({ x: exitX, y: h - 2 }),
    door: Object.freeze([13, 19]),
  });
}

const cache = new Map();

/** Scena wnętrza `kind` ("dom" | "szklarnia") dla stanu gry (z pamięcią według poziomów). */
export function sceneFor(kind, state) {
  const levels = state?.levels || {};
  const key =
    kind === "dom"
      ? `dom|${levels.dom || 0}`
      : `szklarnia|${levels.szklarnia || 0}|${levels.palmiarnia ? 1 : 0}|${levels.akwarium ? 1 : 0}`;
  let scene = cache.get(key);
  if (!scene) {
    scene = kind === "dom" ? houseScene(levels.dom || 0) : greenhouseScene(levels);
    cache.set(key, scene);
  }
  return scene;
}

// Miejsca nazwane w zapisie pochodzą z AREAS (config.js) — sprawdzenie spójności dla testów.
export const SLOT_AREAS = Object.freeze(["dom", "palmiarnia", "staw"].filter((id) => AREAS[id]));
