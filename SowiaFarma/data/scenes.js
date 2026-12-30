// Sowia Farma — wnętrza domu, szklarni i pralni jako sceny na tym samym silniku co farma (Analiza 8, rozdz. 7, 8.6,
// 13.4–13.5; etap F4). Scena wnętrza ma te same pola co FARM z data/maps.js (w, h, areas, objects…), więc Sówka chodzi, lata,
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
//   kuchenki, stołu albo piekarnika otwiera arkusz „Kuchnia”), lodger (Koza Kamerdyner obok drzewka — `reward`: tylko
//   z nagrodą eventu, stuknięcie otwiera rozmowę); w Pralni pod Bąbelkiem (etap 4, PR3): counter (lada
//   z koszami), washer (balia albo pralka), dryer (suszarka — `requires: "suszarka"`), ironing (deska do prasowania),
//   sewing (maszyna do szycia — `requires: "maszyna"`), line (sznurek na podwórku) — każdy otwiera arkusz „Pralnia”;
//   w Przychodni „Anty-Bul” (2026-12-23): reception (rejestracja — Karta Pacjenta), doctor (lekarz `doctor` na swoim
//   stanowisku — rozmowa), waiting (ławka w poczekalni — dymek);
// - `entry` — kafelek, na którym Sówka staje po wejściu; `door` — drzwi budynku na farmie (powrót staje przed nimi),
//   a w pralni — drzwi na ulicy Sowiogrodu (`exitTo: "miasto"` — wyjście prowadzi na ulicę, nie na farmę);
// - `rooms` — pokoje domu (x, nazwa, rodzaj) do rysowania ścian (render/interior.js).
// Sceny zależą od poziomów (rozbudowa domu, rozmiar szklarni, palmiarnia, staw) — `sceneFor` buduje je z pamięcią.
import { COUNTER_SPOTS, EXTRA_WASHERS, LINE_LENGTHS, ROBOTS } from "./laundry.js";
import { DOCTORS, DOCTOR_IDS } from "./clinic.js";
import { LODGER } from "./lodger.js";
import { CLINIC, LAUNDRY } from "./town.js";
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
    // Koza Kamerdyner obok drzewka — tylko z nagrodą eventu „Noc Żywych Warzyw” (sim/lodger.js, `ownedRewards`).
    { id: LODGER.id, kind: "lodger", name: LODGER.name, x: 6, y: 6, reward: LODGER.reward },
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

// Pralnia pod Bąbelkiem (etap 4, PR3 — Analiza 10, rozdz. 7.2): 22 × 9 kafelków, przewijana w bok. Z lewej sklep
// (kolumny 0 … LAUNDRY_YARD − 1): 3 rzędy tylnej ściany z kafelkami, podłoga, przednia ściana z drzwiami na ulicę;
// lada z koszami (lewa część pod tylną ścianą), balia albo pralki pod tylną ścianą, suszarka (PR5), deska do
// prasowania i maszyna do szycia (PR5) na środku, sowy-roboty (PR6). Z prawej podwórko (od kolumny LAUNDRY_YARD):
// płotek i niebo z pogodą dnia zamiast ściany, trawa, sznurek na pranie z 3–5 miejscami (Dłuższy sznurek ze Stolarni)
// i Drugi sznurek pod nim (Sowi Butik). Między sklepem a podwórkiem — ściana z drzwiami tarasowymi (uwaga właściciela
// z 2026-12-15): przejście przez rzędy PATIO_ROWS, w pierwszym i ostatnim rzędzie podłogi ściana (kafelki
// `blocked` po stronie podwórka — Sówka nie przelatuje przez ścianę).
export const LAUNDRY_W = 22;
export const LAUNDRY_YARD = 14;
export const LAUNDRY_WALLS = 3;
// Lada: 4 kafelki (kolumny 0–3) pod tylną ścianą; miejsca na kosze — 4 na ladzie, kolejne (większa lada, PR5) na
// półce nad nią. Pralki pod tylną ścianą co 2 kafelki od kolumny 6 (balia / pralka 1, druga, trzecia).
export const COUNTER = Object.freeze({ x: 0, y: LAUNDRY_WALLS, w: 4 });
// Miejsca sów-robotów (PR6): [robot, x, y].
export const ROBOT_SPOTS = Object.freeze(
  [
    ["srubka", 4, LAUNDRY_WALLS],
    ["trybik", 13, LAUNDRY_WALLS],
    ["zebatka", 9, 6],
  ].map((spot) => Object.freeze(spot)),
);
export const WASHER_X = Object.freeze([6, 8, 10]);
// Sznurki zaczynają się kafelek za tarasem przy drzwiach (kolumna LAUNDRY_YARD — taras).
export const LINE_X = LAUNDRY_YARD + 2;
// Rzędy sznurków na podwórku: pierwszy i (z Sowiego Butiku) drugi.
export const LINE_ROWS = Object.freeze([4, 6]);
// Drzwi tarasowe w ścianie sklepu i podwórka: rzędy przejścia (od, do — bez „do”).
export const PATIO_ROWS = Object.freeze([LAUNDRY_WALLS + 1, LAUNDRY_WALLS + 4]);

/** Miejsce kosza `index` na ladzie: środek dna kosza [x, y] (0–3 — na ladzie, 4–7 — na półce nad ladą). */
export function counterSpot(index) {
  const shelf = index >= 4;
  return [COUNTER.x + (index % 4) + 0.5, shelf ? LAUNDRY_WALLS - 0.95 : COUNTER.y + 0.42];
}

/**
 * Pralnia dla poziomów `levels` (liczba pralek, suszarka, maszyna do szycia, lada, długość sznurka); `lines` — ile
 * sznurków wisi na podwórku (2 — z Drugim sznurkiem z Sowiego Butiku).
 */
export function laundryScene(levels = {}, { lines = 1 } = {}) {
  const washers = 1 + Math.max(0, Math.min(EXTRA_WASHERS, levels.pralki || 0));
  const lineLevel = Math.max(0, Math.min(LINE_LENGTHS.length - 1, levels.sznurek || 0));
  const lineW = LINE_LENGTHS[lineLevel];
  const lineCount = lines === 2 ? 2 : 1;
  const objects = [
    { id: "wyjscie", kind: "exit", name: "Drzwi na ulicę", x: 2, y: HOUSE_H - 1 },
    { id: "lada", kind: "counter", name: "Lada", x: COUNTER.x, y: COUNTER.y, w: COUNTER.w },
    ...WASHER_X.slice(0, washers).map((x, index) => ({
      id: `pralka-${index + 1}`,
      kind: "washer",
      name: index ? `Pralka ${index + 1}` : "Pralka",
      index,
      x,
      y: LAUNDRY_WALLS,
    })),
    { id: "suszarka", kind: "dryer", name: "Suszarka", x: 12, y: LAUNDRY_WALLS, requires: "suszarka" },
    { id: "deska", kind: "ironing", name: "Deska do prasowania", x: 7, y: 6, w: 2 },
    { id: "maszyna", kind: "sewing", name: "Maszyna do szycia", x: 11, y: 6, requires: "maszyna" },
    ...LINE_ROWS.slice(0, lineCount).map((y, line) => ({
      id: line ? "sznurek-2" : "sznurek",
      kind: "line",
      name: line ? "Drugi sznurek" : "Sznurek na pranie",
      line,
      x: LINE_X,
      y,
      w: lineW,
    })),
    // Sowy-roboty (PR6): Śrubka przy ladzie, Trybik przy suszarce, Zębatka przy desce do prasowania — każdy dopiero,
    // gdy Sówka go kupi (`requires`; scena się nie zmienia, robot zajmuje kafelek dopiero wtedy).
    ...ROBOT_SPOTS.map(([robot, x, y]) => ({
      id: `robot-${robot}`,
      kind: "robot",
      robot,
      name: ROBOTS[robot].name,
      x,
      y,
      requires: robot,
    })),
  ];
  const lineKey = lineLevel || lineCount > 1 ? `-${lineW}x${lineCount}` : "";
  return Object.freeze({
    id: `pralnia-${washers}-${levels.suszarka || 0}-${levels.maszyna ? 1 : 0}-${levels.lada || 0}${lineKey}`,
    kind: "pralnia",
    name: "Pralnia pod Bąbelkiem",
    w: LAUNDRY_W,
    h: HOUSE_H,
    walls: LAUNDRY_WALLS,
    yard: LAUNDRY_YARD,
    patio: PATIO_ROWS,
    blocked: Object.freeze([LAUNDRY_WALLS, PATIO_ROWS[1]].map((y) => Object.freeze([LAUNDRY_YARD, y]))),
    lineW,
    lines: lineCount,
    spots: COUNTER_SPOTS[Math.max(0, Math.min(COUNTER_SPOTS.length - 1, levels.lada || 0))],
    rooms: Object.freeze([]),
    areas: Object.freeze({}),
    slots: Object.freeze([]),
    objects: Object.freeze(objects.map((object) => Object.freeze({ w: 1, h: 1, ...object }))),
    buildings: Object.freeze([]),
    trees: Object.freeze([]),
    entry: Object.freeze({ x: 2, y: HOUSE_H - 2 }),
    // Drzwi pralni na ulicy Sowiogrodu (data/town.js) — wyjście staje przed nimi, na ulicy.
    door: Object.freeze([LAUNDRY.x + 2, 4]),
    exitTo: "miasto",
  });
}

// ---------- Przychodnia „Anty-Bul” (2026-12-23) ----------

// Rejestracja przy drzwiach (3 kafelki), dalej sześć stanowisk lekarzy pod tylną ścianą (po 2 kafelki), a na środku
// podłogi dwie ławki poczekalni. Kolejność stanowisk = kolejność lekarzy w data/clinic.js.
export const CLINIC_STATION_X = 4;
export const CLINIC_W = CLINIC_STATION_X + DOCTOR_IDS.length * 2;

const clinicScene = Object.freeze({
  id: "przychodnia",
  kind: "przychodnia",
  name: "Przychodnia „Anty-Bul”",
  w: CLINIC_W,
  h: HOUSE_H,
  walls: HOUSE_WALLS,
  rooms: Object.freeze([]),
  areas: Object.freeze({}),
  slots: Object.freeze([]),
  objects: Object.freeze(
    [
      { id: "wyjscie", kind: "exit", name: "Drzwi na ulicę", x: 2, y: HOUSE_H - 1 },
      { id: "rejestracja", kind: "reception", name: "Rejestracja", x: 0, y: HOUSE_WALLS, w: 3 },
      ...DOCTOR_IDS.map((id, at) => ({
        id: `lekarz-${id}`,
        kind: "doctor",
        doctor: id,
        name: DOCTORS[id].title,
        x: CLINIC_STATION_X + at * 2,
        y: HOUSE_WALLS,
        w: 2,
        h: 2,
      })),
      { id: "lawka-1", kind: "waiting", name: "Poczekalnia", x: 5, y: 6, w: 3 },
      { id: "lawka-2", kind: "waiting", name: "Poczekalnia", x: 11, y: 6, w: 3 },
    ].map((object) => Object.freeze({ w: 1, h: 1, ...object })),
  ),
  buildings: Object.freeze([]),
  trees: Object.freeze([]),
  entry: Object.freeze({ x: 2, y: HOUSE_H - 2 }),
  // Drzwi przychodni na ulicy Sowiogrodu — wyjście staje przed nimi, na ulicy.
  door: Object.freeze([CLINIC.x + 2, 4]),
  exitTo: "miasto",
});

const cache = new Map();

/** Scena wnętrza `kind` ("dom" | "szklarnia" | "pralnia" | "przychodnia") dla stanu gry (z pamięcią według poziomów). */
export function sceneFor(kind, state) {
  if (kind === "przychodnia") return clinicScene;
  const levels = state?.levels || {};
  const key =
    kind === "dom"
      ? `dom|${levels.dom || 0}`
      : kind === "pralnia"
        ? `pralnia|${levels.pralki || 0}|${levels.suszarka || 0}|${levels.maszyna || 0}|${levels.lada || 0}|${levels.sznurek || 0}|${state?.pralnia?.secondLine === true ? 2 : 1}`
        : `szklarnia|${levels.szklarnia || 0}|${levels.palmiarnia ? 1 : 0}|${levels.akwarium ? 1 : 0}`;
  let scene = cache.get(key);
  if (!scene) {
    scene =
      kind === "dom"
        ? houseScene(levels.dom || 0)
        : kind === "pralnia"
          ? laundryScene(levels, { lines: state?.pralnia?.secondLine === true ? 2 : 1 })
          : greenhouseScene(levels);
    cache.set(key, scene);
  }
  return scene;
}
