// Sowia Farma — ulepszenia i rozbudowy (Analiza 8, rozdz. 13): narzędzia i urządzenia w Warsztacie Pójdźki, pole,
// ogród, szklarnia i dom w Stolarni Puchacza, plecak, pasek i skrzynia w Przytulnym Gniazdku. Każde ulepszenie ma
// poziomy 1…max; poziom 0 to stan początkowy. Zamówione ulepszenie jest gotowe NASTĘPNEGO RANKA (do tego czasu
// Sówka używa starego narzędzia). Koszt: Dziupaki + plony (rudy z kopalni — tylko urządzenia pralni, etap 4, PR5) —
// `items` to klucze przedmiotów, a `plon:<roślina>` przyjmuje plon dowolnej jakości. Liczby do strojenia symulatorem
// (rozdz. 14).
//
// Poziomy w zapisie: `state.levels[id]` (0 — brak). Identyfikatory są na zawsze.
import { DRYERS, WASHERS } from "./laundry.js";

// `anyCategory` — „N dowolnych plonów” danej kategorii (warzywo, kwiat, owoc, egzotyczna): zamiast konkretnej rośliny,
// żeby pora roku nigdy nie blokowała ulepszenia (wniosek z symulatora — np. ziemniaki rosną tylko wiosną).
const cost = (money, items = {}, anyCategory = {}) =>
  Object.freeze({ money, items: Object.freeze(items), anyCategory: Object.freeze(anyCategory) });

// Rozmiary pola, ogrodu i szklarni [szerokość, wysokość] według poziomu (rozdz. 13.3–13.4).
// Od 2026-12-02 (uwaga użytkownika: „więcej rozwinąć wielkości pola i stanowisk szklarni”) pole ma 3 kolejne poziomy:
// 10 × 10 (100 grządek), 12 × 10 (120) i 14 × 10 (140), a szklarnia — 8 × 8 (64) i 10 × 8 (80 miejsc).
// Od 2026-12-13 (Analiza 12, etap R1 — gracz doszedł do końca rozbudowy) pole ma jeszcze 16 × 10 (160) i 18 × 10 (180)
// — każdy z tych poziomów Puchacz Bartek zbuduje dopiero po zadaniu (EXPANSION_QUESTS niżej).
export const POLE_SIZES = Object.freeze([
  [4, 4],
  [6, 4],
  [6, 6],
  [8, 6],
  [8, 8],
  [10, 8],
  [10, 10],
  [12, 10],
  [14, 10],
  [16, 10],
  [18, 10],
]);
export const OGROD_SIZES = Object.freeze([
  [2, 4],
  [4, 4],
  [4, 6],
]);
// Szklarnia: poziom 0 — ruina (0 miejsc), 1 — po naprawie (8), dalej 16 → 24 → 36 → 48 → 64 → 80; od 2026-12-13
// (Analiza 12, etap R2) jeszcze 10 × 10 (100) i 12 × 10 (120) — za zadaniem Bartka (EXPANSION_QUESTS niżej).
export const SZKLARNIA_SIZES = Object.freeze([
  [0, 0],
  [4, 2],
  [4, 4],
  [6, 4],
  [6, 6],
  [8, 6],
  [8, 8],
  [10, 8],
  [10, 10],
  [12, 10],
]);

// Zagroda (etap 4, Z1 — Analiza 11, rozdz. 4.1): poziom 0 — brak, 1 — płotek (2 × 2), 2 — korytko (4 × 2), 3 — ciepła
// wiata (6 × 2). Dwa rzędy miejsc na roślinki-zwierzątka; nowe miejsca dochodzą z prawej.
export const ZAGRODA_SIZES = Object.freeze([
  [0, 0],
  [2, 2],
  [4, 2],
  [6, 2],
]);
export const ZAGRODA_NAMES = Object.freeze([
  "Zagroda",
  "Zagroda z płotkiem (4 miejsca)",
  "Korytko w Zagrodzie (8 miejsc)",
  "Ciepła wiata w Zagrodzie (12 miejsc)",
]);

// Miejsca na rośliny w domu według poziomu domu (rozdz. 13.5): chatka — parapet 3; duży pokój — 4. miejsce na parapecie,
// półka 4 i telewizor; kuchnia — parapet kuchenny 3; strych — 6 (okno w dachu: rośliny rosną czasem szybciej);
// oranżeria — 8 dużych donic.
export const DOM_SLOTS = Object.freeze([
  Object.freeze(["parapet-1", "parapet-2", "parapet-3"]),
  Object.freeze(["parapet-4", "polka-1", "polka-2", "polka-3", "polka-4"]),
  Object.freeze(["kuchnia-1", "kuchnia-2", "kuchnia-3"]),
  Object.freeze(["strych-1", "strych-2", "strych-3", "strych-4", "strych-5", "strych-6"]),
  Object.freeze(["donica-1", "donica-2", "donica-3", "donica-4", "donica-5", "donica-6", "donica-7", "donica-8"]),
]);
export const DOM_NAMES = Object.freeze(["Chatka", "Duży pokój", "Kuchnia", "Strych-sypialnia", "Oranżeria"]);
// Na strychu (okno w dachu) roślina rośnie czasem o dzień szybciej — szansa na noc.
export const SUNNY_BONUS = 0.5;
export const PALM_SLOTS = Object.freeze(["palma-1", "palma-2", "palma-3", "palma-4", "palma-5", "palma-6"]);
export const POND_SLOTS = Object.freeze(["staw-1", "staw-2", "staw-3", "staw-4"]);

// Płot (rozdz. 10.3): odstęp między wizytami dzików (dni) według poziomu; kamienny murek — nigdy (null).
export const FENCE_VISITS = Object.freeze([[4, 7], [8, 12], [15, 20], null]);
export const FENCE_NAMES = Object.freeze(["Stary płotek", "Płot z patyków", "Płot z wikliny", "Kamienny murek"]);

// Plecak i skrzynia według poziomu (config.js: BAG_SIZES, CHEST_SIZES) — tyle nazw, ile rozmiarów (od 2026-12-30
// plecak ma 6 ulepszeń, a skrzynia 4; prośba gracza K35).

export const UPGRADES = Object.freeze({
  // ---------- Warsztat Pójdźki (narzędzia, ochrona, automatyzacja) ----------
  konewka: {
    shop: "warsztat",
    kind: "tool",
    levels: Object.freeze([
      cost(400, {}, { warzywo: 10 }),
      cost(2000, {}, { warzywo: 25 }),
      cost(6000, {}, { egzotyczna: 10 }),
      cost(15000, {}, { egzotyczna: 25 }),
    ]),
  },
  motyka: {
    shop: "warsztat",
    kind: "tool",
    levels: Object.freeze([
      cost(400, {}, { warzywo: 10 }),
      cost(1800, {}, { warzywo: 20 }),
      cost(5500, {}, { kwiat: 15 }),
      cost(14000, {}, { egzotyczna: 20 }),
    ]),
  },
  sierp: {
    shop: "warsztat",
    kind: "tool",
    levels: Object.freeze([
      cost(450, {}, { kwiat: 8 }),
      cost(1900, {}, { warzywo: 20 }),
      cost(5800, {}, { egzotyczna: 10 }),
      cost(14500, {}, { egzotyczna: 25 }),
    ]),
  },
  worek: {
    shop: "warsztat",
    kind: "tool",
    levels: Object.freeze([
      cost(400, {}, { kwiat: 8 }),
      cost(1700, {}, { kwiat: 15 }),
      cost(5000, {}, { warzywo: 30 }),
      cost(13000, {}, { egzotyczna: 20 }),
    ]),
  },
  huhu: {
    shop: "warsztat",
    kind: "tool",
    levels: Object.freeze([
      cost(300, { piorko: 3 }),
      cost(1200, { piorko: 8 }),
      cost(3000, { piorko: 15, trufla: 1 }),
      cost(8000, { piorko: 25, trufla: 3 }),
    ]),
  },
  plot: {
    shop: "warsztat",
    kind: "level",
    names: FENCE_NAMES,
    levels: Object.freeze([cost(600), cost(2500, {}, { warzywo: 15 }), cost(8000, { trufla: 2 })]),
  },
  skrzynka: { shop: "warsztat", kind: "flag", name: "Skrzynka sprzedaży", levels: Object.freeze([cost(800)]) },
  kompostownik: { shop: "warsztat", kind: "flag", name: "Kompostownik", levels: Object.freeze([cost(600)]) },
  beczka: { shop: "warsztat", kind: "flag", name: "Beczka na deszczówkę", levels: Object.freeze([cost(300)]) },
  kroplowka: {
    shop: "warsztat",
    kind: "flag",
    name: "Kroplówka w szklarni",
    requires: Object.freeze({ szklarnia: 1 }),
    levels: Object.freeze([cost(3000)]),
  },
  // Etap 4 (KU3, Analiza 10, rozdz. 5.4): piekarnik do Kuchni (dom poziom 2) — wypieki (klep, zapiekanki, ciasta,
  // ciasteczka); staje w Kuchni obok kuchenki, gotowy rano jak inne zamówienia.
  piekarnik: {
    shop: "warsztat",
    kind: "flag",
    name: "Piekarnik do Kuchni",
    requires: Object.freeze({ dom: 2 }),
    levels: Object.freeze([cost(3000, {}, { warzywo: 10 })]),
  },
  // Pralnia pod Bąbelkiem (etap 4, PR5 — Analiza 10, rozdz. 5.6): urządzenia w Warsztacie Pójdźki, dopiero po
  // odnowieniu pralni. Poziomy `pralka` (balia → Pralka → Szybka → Bąbelkowa → Tęczowa; czasy i tęczowe pranie
  // w data/laundry.js — WASHERS), `pralki` (druga i trzecia pralka — dopiero, gdy zamiast balii stoi pralka),
  // `suszarka` (Suszarka bębnowa, Szafa suszarnicza — DRYERS) i `maszyna` (cerowanie; od Rangi 3). Rudy z kopalni
  // płaci się z plecaka, jak plony.
  pralka: {
    shop: "warsztat",
    kind: "level",
    names: Object.freeze(WASHERS.map((washer) => washer.name)),
    requires: Object.freeze({ pralnia: 1 }),
    levels: Object.freeze([
      cost(3000),
      cost(8000),
      cost(18000, { "ruda:srebro": 10 }),
      cost(35000, { "ruda:zloto": 10 }),
    ]),
  },
  pralki: {
    shop: "warsztat",
    kind: "level",
    names: Object.freeze(["Jedna pralka", "Druga pralka", "Trzecia pralka"]),
    requires: Object.freeze({ pralnia: 1, pralka: 1 }),
    levels: Object.freeze([cost(5000), cost(12000)]),
  },
  suszarka: {
    shop: "warsztat",
    kind: "level",
    names: Object.freeze(["Bez suszarki", ...DRYERS.slice(1).map((dryer) => dryer.name)]),
    requires: Object.freeze({ pralnia: 1 }),
    levels: Object.freeze([cost(4000), cost(14000)]),
  },
  maszyna: {
    shop: "warsztat",
    kind: "flag",
    name: "Maszyna do szycia",
    rank: 3,
    requires: Object.freeze({ pralnia: 1 }),
    levels: Object.freeze([cost(6000)]),
  },
  // Sowy-roboty do pralni (PR6, Analiza 10, rozdz. 5.7): buduje je Pola z części z kopalni (ruda z plecaka); rano
  // śpią — Sówka nakręca je stuknięciem i pracują do wieczora (ROBOTS w data/laundry.js, sim/laundry.js).
  trybik: {
    shop: "warsztat",
    kind: "flag",
    name: "Sowa-robot Trybik",
    requires: Object.freeze({ pralnia: 1 }),
    levels: Object.freeze([cost(8000, { "ruda:miedz": 10 })]),
  },
  zebatka: {
    shop: "warsztat",
    kind: "flag",
    name: "Sowa-robot Zębatka",
    requires: Object.freeze({ pralnia: 1 }),
    levels: Object.freeze([cost(12000, { "ruda:srebro": 10 })]),
  },
  srubka: {
    shop: "warsztat",
    kind: "flag",
    name: "Sowa-robot Śrubka",
    requires: Object.freeze({ pralnia: 1 }),
    levels: Object.freeze([cost(18000, { "ruda:zloto": 10 })]),
  },

  // ---------- Stolarnia Puchacza (rozbudowy) ----------
  pole: {
    shop: "stolarnia",
    kind: "expansion",
    sizes: POLE_SIZES,
    levels: Object.freeze([
      cost(800),
      cost(2000, {}, { warzywo: 10 }),
      cost(4500, {}, { warzywo: 20 }),
      cost(9000, {}, { warzywo: 30 }),
      cost(16000, {}, { warzywo: 40 }),
      cost(26000, {}, { warzywo: 50 }),
      cost(40000, {}, { warzywo: 65 }),
      cost(60000, {}, { warzywo: 80 }),
      // Etap R1: za zadaniem Bartka (EXPANSION_QUESTS — "pole:9", "pole:10").
      cost(85000, {}, { warzywo: 100 }),
      cost(120000, {}, { warzywo: 120 }),
    ]),
  },
  ogrod: {
    shop: "stolarnia",
    kind: "expansion",
    sizes: OGROD_SIZES,
    levels: Object.freeze([cost(1000, {}, { kwiat: 8 }), cost(3000, {}, { kwiat: 15 })]),
  },
  szklarnia: {
    shop: "stolarnia",
    kind: "expansion",
    sizes: SZKLARNIA_SIZES,
    // Naprawa: zamówienie od Puchacza — 15 dowolnych warzyw + Dziupaki (rozdz. 13.4).
    levels: Object.freeze([
      cost(300, {}, { warzywo: 15 }),
      cost(2500),
      cost(6000, {}, { egzotyczna: 5 }),
      cost(12000, {}, { egzotyczna: 15 }),
      cost(25000, {}, { egzotyczna: 25 }),
      cost(40000, {}, { egzotyczna: 35 }),
      cost(60000, {}, { egzotyczna: 50 }),
      // Etap R2: za zadaniem Bartka (EXPANSION_QUESTS — "szklarnia:8", "szklarnia:9").
      cost(85000, {}, { egzotyczna: 60 }),
      cost(120000, {}, { egzotyczna: 80 }),
    ]),
  },
  palmiarnia: {
    shop: "stolarnia",
    kind: "flag",
    name: "Palmiarnia",
    requires: Object.freeze({ szklarnia: 3 }),
    levels: Object.freeze([cost(15000)]),
  },
  akwarium: {
    shop: "stolarnia",
    kind: "flag",
    name: "Akwarium-staw",
    requires: Object.freeze({ szklarnia: 2 }),
    levels: Object.freeze([cost(8000)]),
  },
  trzmiele: {
    shop: "stolarnia",
    kind: "flag",
    name: "Ul z trzmielami",
    requires: Object.freeze({ szklarnia: 1 }),
    levels: Object.freeze([cost(5000)]),
  },
  dom: {
    shop: "stolarnia",
    kind: "expansion",
    names: DOM_NAMES,
    // Duży pokój ma telewizor z prognozą na jutro (rozdz. 9.2) — ok. 10.–15. dnia (rozdz. 13.7).
    levels: Object.freeze([
      cost(1200),
      cost(4000, {}, { warzywo: 10 }),
      cost(9000, {}, { kwiat: 15 }),
      cost(18000, {}, { egzotyczna: 10 }),
    ]),
  },
  antena: {
    shop: "stolarnia",
    kind: "flag",
    name: "Antena (prognoza na 3 dni)",
    requires: Object.freeze({ dom: 1 }),
    levels: Object.freeze([cost(2500)]),
  },
  podstawki: {
    shop: "stolarnia",
    kind: "flag",
    name: "Podstawki z wodą",
    requires: Object.freeze({ dom: 1 }),
    levels: Object.freeze([cost(1200)]),
  },
  // Zagroda z roślinami-zwierzątkami (etap 4, Z1 — Analiza 11, rozdz. 4.1): trzy poziomy, warunek — pokój Kuchnia
  // w domu (dom poziom 2). W ofercie Stolarni od etapu Z2 (w Z1 było `hidden` — ulepszenie z `hidden` sklep pomija).
  zagroda: {
    shop: "stolarnia",
    kind: "level",
    names: ZAGRODA_NAMES,
    requires: Object.freeze({ dom: 2 }),
    levels: Object.freeze([
      cost(5000, {}, { warzywo: 20 }),
      cost(14000, {}, { kwiat: 20 }),
      cost(30000, {}, { egzotyczna: 20 }),
    ]),
  },
  // Pralnia pod Bąbelkiem (etap 4, PR3 — Analiza 10, rozdz. 5.1): odnowienie w Stolarni Bartka — 4 000 Dziupaków
  // i 20 dowolnych kwiatów („żeby pachniało”), gotowe następnego ranka. `letter` — w ofercie dopiero po liście Wujka
  // Romana o pralni (data/letters.js, „list-pralnia”: Ranga Miasteczka 2 i co najmniej 40. dzień).
  pralnia: {
    shop: "stolarnia",
    kind: "flag",
    name: "Odnowienie Pralni pod Bąbelkiem",
    letter: "list-pralnia",
    levels: Object.freeze([cost(4000, {}, { kwiat: 20 })]),
  },
  // Etap 4 (PR5): lada na kosze (4 → 6 → 8 miejsc — COUNTER_SPOTS; kosze 5–8 stoją na półce nad ladą) i szyld
  // z bąbelkiem nad drzwiami pralni na ulicy (+1 kosz rano — MORNING_BASKETS.sign).
  lada: {
    shop: "stolarnia",
    kind: "level",
    names: Object.freeze(["Lada (4 kosze)", "Większa lada (6 koszy)", "Lada z półkami (8 koszy)"]),
    requires: Object.freeze({ pralnia: 1 }),
    levels: Object.freeze([cost(3000), cost(9000)]),
  },
  szyld: {
    shop: "stolarnia",
    kind: "flag",
    name: "Szyld z bąbelkiem (+1 kosz dziennie)",
    requires: Object.freeze({ pralnia: 1 }),
    levels: Object.freeze([cost(7000, {}, { kwiat: 15 })]),
  },
  // Dłuższy sznurek na podwórku pralni (uwaga właściciela z 2026-12-15): 3 → 4 → 5 miejsc (LINE_LENGTHS w
  // data/laundry.js); Bartek przesuwa słupek dalej w podwórko. Drugi sznurek — za Wypluffki w Sowim Butiku.
  sznurek: {
    shop: "stolarnia",
    kind: "level",
    names: Object.freeze(["Sznurek (3 kosze)", "Dłuższy sznurek (4 kosze)", "Najdłuższy sznurek (5 koszy)"]),
    requires: Object.freeze({ pralnia: 1 }),
    levels: Object.freeze([cost(2500), cost(6000)]),
  },
  // Gablota na skamieniałości z kopalni (Analiza 9, rozdz. 7.4; etap K6): staje w chatce obok skrzyni, stuknięcie —
  // arkusz „Gablota”. `mine` — w ofercie Stolarni dopiero, gdy kopalnia jest otwarta.
  gablota: {
    shop: "stolarnia",
    kind: "flag",
    name: "Gablota na skamieniałości",
    mine: true,
    levels: Object.freeze([cost(1500, {}, { warzywo: 10 })]),
  },

  // ---------- Przytulne Gniazdko Uszatki (plecak, pasek, skrzynia; od Rangi 1) ----------
  plecak: {
    shop: "gniazdko",
    kind: "level",
    names: Object.freeze([
      "Plecak (12)",
      "Plecak (18)",
      "Plecak (24)",
      "Plecak (36)",
      "Duży plecak (48)",
      "Wielki plecak (64)",
      "Plecak bez dna (80)",
    ]),
    levels: Object.freeze([cost(1000), cost(3000), cost(8000), cost(12000), cost(18000), cost(26000)]),
  },
  pasek: { shop: "gniazdko", kind: "flag", name: "Szeroki pasek (8 miejsc)", levels: Object.freeze([cost(1500)]) },
  skrzynia: {
    shop: "gniazdko",
    kind: "level",
    names: Object.freeze([
      "Skrzynia (36)",
      "Większa skrzynia (72)",
      "Duża skrzynia (120)",
      "Wielka skrzynia (200)",
      "Skrzynia bez dna (300)",
    ]),
    levels: Object.freeze([cost(2500), cost(6000), cost(12000), cost(20000)]),
  },
});
export const UPGRADE_IDS = Object.freeze(Object.keys(UPGRADES));

// Rozbudowa za zadaniem (Analiza 12, etap R1; uwaga właściciela z 2026-12-13: „dalsza rozbudowa wymaga questa”).
// Klucz "<ulepszenie>:<poziom>": zanim Sówka zamówi ten poziom (Stolarnia albo tabliczka „Powiększ” przy polu), musi
// przynieść zleceniodawcy rzeczy z `needs` — oddaje je po trochu (z plecaka i ze skrzyni w domu), postęp zostaje
// w zapisie (`state.quests.expansion[klucz]` — sim/expansion.js). Dziupaki i plony z `levels` płaci się dopiero przy
// zamówieniu, jak zawsze. `giver` — id przyjaciela z data/friends.js (podpis i portret w oknie).
const quest = (upgrade, level, giver, title, text, needs) =>
  Object.freeze({ upgrade, level, giver, title, text, needs: Object.freeze(needs) });

export const EXPANSION_QUESTS = Object.freeze({
  "pole:9": quest(
    "pole",
    9,
    "bartek",
    "Nowy płot dalej",
    "Pole sięga płotu, ale postawię nowy dalej! Na deski i paliki przynieś mi szyszki i żołędzie z Ciemnego Lasu, a na gwoździe — rudę miedzi z kopalni.",
    { "las:szyszka": 30, "las:zoladz": 20, "ruda:miedz": 15 },
  ),
  "pole:10": quest(
    "pole",
    10,
    "bartek",
    "Pole aż po horyzont",
    "Ostatni kawałek łąki! Mocny płot potrzebuje srebrnych okuć i dużo szyszek na deski, a Kozie kryształy wprawię w nową bramkę — będzie się pięknie świecić.",
    { "las:szyszka": 40, "ruda:srebro": 15, "krysztal:kozi": 5 },
  ),
  // Etap R2 (2026-12-13): szklarnia 10 × 10 i 12 × 10.
  "szklarnia:8": quest(
    "szklarnia",
    8,
    "bartek",
    "Dwa rzędy stołów więcej",
    "Szklarnię przedłużę o dwa rzędy stołów! Pola wytopi srebrne ramy na nowe szyby — przynieś rudę srebra — a w szkło wtopimy Błękitne kryształy, żeby rośliny miały więcej światła.",
    { "krysztal:blekitny": 20, "ruda:srebro": 10 },
  ),
  "szklarnia:9": quest(
    "szklarnia",
    9,
    "bartek",
    "Księżycowa szklarnia",
    "Największa szklarnia w Sowiogrodzie! Na złote zawiasy do nowych drzwi potrzebuję rudy złota, a Księżycowe kryształy wprawię w dach — nocą będą świecić jak lampki.",
    { "krysztal:ksiezycowy": 15, "ruda:zloto": 10 },
  ),
});

/** Zadanie przed poziomem `level` ulepszenia `id` albo null. */
export const questFor = (id, level) => EXPANSION_QUESTS[`${id}:${level}`] || null;

/** Najwyższy poziom ulepszenia. */
export const maxLevel = (id) => UPGRADES[id]?.levels.length ?? 0;

/** Koszt poziomu `level` (1…max) albo null. */
export const costOf = (id, level) => UPGRADES[id]?.levels[level - 1] ?? null;
