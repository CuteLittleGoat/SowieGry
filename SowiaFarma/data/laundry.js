// Sowia Farma — katalog Pralni pod Bąbelkiem (etap 4, PR1 — Analiza 10, rozdz. 5): rzeczy do prania z kolorem prania,
// klienci i ich szafy, życzenia, urządzenia i ich czasy (sekundy gry), lada, gwiazdki i zapłata. Same dane — logika
// w sim/laundry.js. Identyfikatory rzeczy, klientów, etapów kosza i poziomów są w zapisie (`state.pralnia`,
// `state.levels`), więc się nie zmieniają; katalog tylko rośnie.

// Kolory prania — trzy koszyki sortowania (minigra, rozdz. 7.3).
export const WASH_COLORS = Object.freeze({
  biale: Object.freeze({ name: "Białe" }),
  kolorowe: Object.freeze({ name: "Kolorowe" }),
  delikatne: Object.freeze({ name: "Delikatne" }),
});
export const WASH_COLOR_IDS = Object.freeze(Object.keys(WASH_COLORS));

// 14 rzeczy do prania (rozdz. 5.3). `wash` — do którego koszyka trafia przy sortowaniu.
export const CLOTHES = Object.freeze({
  koszula: Object.freeze({ name: "Koszula", wash: "biale" }),
  podkoszulek: Object.freeze({ name: "Podkoszulek", wash: "biale" }),
  recznik: Object.freeze({ name: "Ręcznik", wash: "biale" }),
  obrus: Object.freeze({ name: "Obrus", wash: "biale" }),
  poszewka: Object.freeze({ name: "Poszewka", wash: "biale" }),
  skarpetki: Object.freeze({ name: "Skarpetki", wash: "kolorowe" }),
  obrusKwiaty: Object.freeze({ name: "Obrus w kwiaty", wash: "kolorowe" }),
  fartuch: Object.freeze({ name: "Fartuch", wash: "kolorowe" }),
  czapka: Object.freeze({ name: "Czapka", wash: "kolorowe" }),
  kombinezon: Object.freeze({ name: "Kombinezon", wash: "kolorowe" }),
  sweterek: Object.freeze({ name: "Sweterek", wash: "delikatne" }),
  szalik: Object.freeze({ name: "Szalik", wash: "delikatne" }),
  chusta: Object.freeze({ name: "Chusta", wash: "delikatne" }),
  sukienka: Object.freeze({ name: "Sukienka", wash: "delikatne" }),
});
export const CLOTHES_IDS = Object.freeze(Object.keys(CLOTHES));

// Klienci (rozdz. 5.3): 12 mieszkańców i 5 wędrownych gości (ci tylko w dniu wizyty w Sowiogrodzie). `wardrobe` — z tej
// listy losuje się rzeczy kosza (powtórzenie = częściej), `names` — nazwy „ich” rzeczy w arkuszu kosza (kolor prania
// zostaje z CLOTHES).
const client = (wardrobe, names = {}) =>
  Object.freeze({ wardrobe: Object.freeze(wardrobe), names: Object.freeze(names) });
const GOAT_WARDROBE = ["skarpetki", "skarpetki", "skarpetki", "chusta", "chusta", "czapka", "szalik"];
export const CLIENTS = Object.freeze({
  klementyna: client(["fartuch", "fartuch", "obrus", "koszula", "sukienka", "chusta"], {
    fartuch: "Fartuszek ze sklepiku",
  }),
  henio: client(["czapka", "recznik", "recznik", "podkoszulek", "skarpetki"], {
    czapka: "Czapka marynarska",
    recznik: "Ręcznik kąpielowy",
  }),
  pola: client(["kombinezon", "kombinezon", "koszula", "skarpetki", "czapka"], { kombinezon: "Kombinezon roboczy" }),
  bartek: client(["sweterek", "sweterek", "fartuch", "koszula", "podkoszulek", "skarpetki"], {
    sweterek: "Flanelowy sweterek",
    fartuch: "Fartuch stolarski",
  }),
  flora: client(["obrusKwiaty", "obrusKwiaty", "sukienka", "chusta", "szalik"], { obrusKwiaty: "Obrus w kwiaty" }),
  ola: client(["poszewka", "poszewka", "sweterek", "szalik", "sukienka", "recznik"], {
    poszewka: "Poszewka z gwiazdkami",
  }),
  bogna: client(["fartuch", "fartuch", "kombinezon", "koszula", "skarpetki", "recznik"], {
    fartuch: "Fartuch kowalski",
  }),
  sprezynka: client(GOAT_WARDROBE),
  tarcza: client(GOAT_WARDROBE),
  magnes: client(GOAT_WARDROBE),
  turbo: client(GOAT_WARDROBE),
  podwajaczka: client(GOAT_WARDROBE),
  wieslaw: client(["kombinezon", "kombinezon", "koszula", "skarpetki", "czapka"], { kombinezon: "Kurtka Kreta" }),
  bazyli: client(["czapka", "czapka", "koszula", "skarpetki", "recznik"], { czapka: "Kapelusz pszczelarza" }),
  aurora: client(["szalik", "szalik", "sweterek", "chusta", "skarpetki"], { szalik: "Szal podróżny" }),
  fryderyk: client(["sweterek", "sweterek", "koszula", "szalik", "skarpetki"], { sweterek: "Frak koncertowy" }),
  gabrysia: client(["chusta", "chusta", "sukienka", "szalik", "skarpetki"], { chusta: "Błyszcząca peleryna" }),
});
export const CLIENT_IDS = Object.freeze(Object.keys(CLIENTS));

// Kosz (rozdz. 5.3): 4–8 rzeczy, termin za 1–3 dni, życzenia z szansą. Zapach — jeden kwiat z ogrodu (1 plon dowolnej
// jakości do pralki); cerowanie — dopiero z maszyną do szycia, 1 kłębek wełny (Zagroda) albo szpulka nici (Gniazdko).
export const BASKET = Object.freeze({ items: Object.freeze([4, 8]), due: Object.freeze([1, 3]) });
export const WISHES = Object.freeze({ iron: 0.4, scent: 0.25, mend: 0.2 });
export const SCENTS = Object.freeze(["lawenda", "roza", "wrzos", "hiacynt"]);
export const MEND_ITEMS = Object.freeze(["nici", "welna"]);
// Szpulka nici w Przytulnym Gniazdku (PR5): od odnowienia pralni, za 20 Dziupaków (nazwa — SPECIALS w data/items.js).
export const THREAD = Object.freeze({ key: "nici", price: 20 });

// Kosze rano (rozdz. 5.2): 2 na start, +1 przy Randze 3, +1 przy Randze 5, +1 z Szyldem z bąbelkiem — najwyżej 5;
// tylko na wolne miejsca lady (wszystkie kosze w pralni zajmują ladę).
export const MORNING_BASKETS = Object.freeze({ base: 2, ranks: Object.freeze([3, 5]), sign: 1, max: 5 });

// Etapy kosza: na ladzie (przed praniem), w pralce, mokry (w pralce po praniu albo na ladzie), suszy się, suchy,
// gotowy do wydania (suchy, a wszystkie życzenia, które da się spełnić, spełnione).
export const BASKET_STAGES = Object.freeze(["lada", "pranie", "mokre", "suszenie", "suche", "gotowe"]);

// Urządzenia (rozdz. 5.4, 5.6). Poziomy w `state.levels` (0 — stan początkowy); od PR3/PR5 kupowane w Stolarni,
// Warsztacie i Kuźni. Czasy w sekundach gry.
export const WASHERS = Object.freeze([
  Object.freeze({ name: "Balia z tarką", seconds: 20 }),
  Object.freeze({ name: "Pralka", seconds: 12 }),
  Object.freeze({ name: "Szybka pralka", seconds: 8 }),
  Object.freeze({ name: "Bąbelkowa pralka", seconds: 6 }),
  // Tęczowa pralka: kolory nigdy nie farbują — błąd sortowania nie odbiera gwiazdki.
  Object.freeze({ name: "Tęczowa pralka", seconds: 4, rainbow: true }),
]);
// Druga i Trzecia pralka (`levels.pralki` 0–2) — tyle koszy pierze się naraz.
export const EXTRA_WASHERS = 2;
// Sznurek na podwórku: 3 miejsca (po przedłużeniu w Stolarni 4 i 5 — LINE_LENGTHS, `levels.sznurek`), czas zależy od
// pogody dnia. W deszcz, burzę i śnieg pranie na sznurku nie schnie wcale — ani w dzień, ani w nocy (uwaga właściciela
// z 2026-12-15); wisi mokre do pierwszego dnia bez opadów albo do przełożenia do suszarki.
export const LINE_SPOTS = 3;
export const LINE_LENGTHS = Object.freeze([3, 4, 5]);
// Drugi sznurek (uwaga właściciela z 2026-12-15): rzecz z Sowiego Butiku za Wypluffki (shared/meta/wypluffki.js) —
// rozwieszony pod pierwszym, z tyloma miejscami co pierwszy. Farma odbiera go z dziennika `kupione` („na zawsze”).
export const SECOND_LINE = "farma:drugi-sznurek";
export const LINE_SECONDS = Object.freeze({
  slonce: 10,
  upal: 10,
  wiatr: 10,
  pochmurno: 16,
  tecza: 16,
  mgla: 25,
  deszcz: null,
  burza: null,
  snieg: null,
});
// Suszarki (`levels.suszarka`): 0 — brak, 1 — Suszarka bębnowa, 2 — Szafa suszarnicza (2 kosze naraz). Pogoda bez
// znaczenia.
export const DRYERS = Object.freeze([
  null,
  Object.freeze({ name: "Suszarka bębnowa", seconds: 8, spots: 1 }),
  Object.freeze({ name: "Szafa suszarnicza", seconds: 5, spots: 2 }),
]);
// Porwana skarpetka (rozdz. 5.2 i 5.4; etap PR4): w wietrzny dzień, gdy pranie ze skarpetkami przeschnie do połowy,
// wiatr może porwać jedną (raz na miejsce na sznurku, szansa z ziarnem farmy; naraz najwyżej jedna skarpetka). Leży na
// podwórku pralni (`spots` — wolne kafelki trawy, także przy dwóch najdłuższych sznurkach), aż Sówka ją stuknie; w nocy
// wraca sama. Kosz bez skarpetki czeka z wydaniem.
export const SOCK = Object.freeze({
  chance: 0.5,
  after: 0.5,
  spots: Object.freeze(
    [
      [21, 6],
      [19, 7],
      [16, 7],
      [21, 4],
      [18, 5],
      [18, 3],
    ].map((spot) => Object.freeze(spot)),
  ),
});
// Prasowanie (`levels.zelazko`): przejścia żelazkiem na zagniecenie w minigrze (PR4); magiel — bez minigry.
export const IRONS = Object.freeze([
  Object.freeze({ name: "Żelazko z duszą", swipes: 2 }),
  Object.freeze({ name: "Żelazko parowe", swipes: 1 }),
  Object.freeze({ name: "Magiel", swipes: 0 }),
]);
// Lada (`levels.lada`): ile koszy czeka naraz.
export const COUNTER_SPOTS = Object.freeze([4, 6, 8]);
// Sowy-roboty (PR6, rozdz. 5.7): blaszane sówki od Poli z Warsztatu (`levels.trybik`, `zebatka`, `srubka` — 0 albo 1;
// koszty w data/upgrades.js). `name` z odmianą (`she` — rodzaj żeński: „nakręcona”, „się zacięła”), `color` — blacha,
// `task` — co robi sama, gdy jest nakręcona (od nakręcenia do wieczora). Miejsca w pralni — data/scenes.js.
export const ROBOTS = Object.freeze({
  trybik: Object.freeze({
    name: "Trybik",
    accusative: "Trybika",
    she: false,
    color: "#a8e6cf",
    task: "przenosi uprane pranie z pralki do suszarki albo na sznurek",
  }),
  zebatka: Object.freeze({
    name: "Zębatka",
    accusative: "Zębatkę",
    she: true,
    color: "#ffb3c7",
    task: "prasuje pranie za Sówkę",
  }),
  srubka: Object.freeze({
    name: "Śrubka",
    accusative: "Śrubkę",
    she: true,
    color: "#c9b6f2",
    task: "sortuje kosze bez błędu i wkłada je do wolnych pralek",
  }),
});
export const ROBOT_IDS = Object.freeze(Object.keys(ROBOTS));
// Zacięcie: raz dziennie, przy pierwszej pracy po nakręceniu, robot może się zaciąć (szansa z ziarnem farmy, dnia
// i robota) — stoi z iskierką nad głową, aż Sówka go stuknie.
export const ROBOT_JAM = 0.25;
// Najwyższe poziomy urządzeń pralni w `state.levels` (normalizacja zapisu; od PR3/PR5 także w data/upgrades.js).
export const LAUNDRY_LEVELS = Object.freeze({
  pralnia: 1,
  pralka: WASHERS.length - 1,
  pralki: EXTRA_WASHERS,
  suszarka: DRYERS.length - 1,
  zelazko: IRONS.length - 1,
  maszyna: 1,
  lada: COUNTER_SPOTS.length - 1,
  szyld: 1,
  sznurek: LINE_LENGTHS.length - 1,
  trybik: 1,
  zebatka: 1,
  srubka: 1,
});

// Zapłata (rozdz. 5.5): (25 + 10 × rzeczy) × (1 + 0,05 × Ranga) × gwiazdki × (1 + 0,25 × spełnione życzenia), pełne
// piątki; napiwek +20% za ★★★ na czas, po terminie × 0,8; Wielkie pranie (PR7) × 2.
export const PAY = Object.freeze({
  base: 25,
  perItem: 10,
  perRank: 0.05,
  stars: Object.freeze([0, 1, 1.25, 1.5]),
  perWish: 0.25,
  tip: 1.2,
  late: 0.8,
  big: 2,
  round: 5,
});
// Wielkie pranie (PR7, rozdz. 5.3): dzień po festynie gospodarz festynu (FESTIVAL_TASKS w data/npcs.js) przynosi kosz
// obrusów — 8 sztuk (obrusy i obrusy w kwiaty, z ziarnem dnia), termin za 2 dni, zawsze z prasowaniem; zapłata × PAY.big.
export const BIG_WASH = Object.freeze({
  items: 8,
  due: 2,
  clothes: Object.freeze(["obrus", "obrusKwiaty"]),
  hosts: Object.freeze({ wiosna: "flora", lato: "henio", jesien: "klementyna", zima: "bartek" }),
});
// Przyjaźń (przez `befriend`): kosz na czas +1 płatek, ★★★ na czas +2. Ranga: pierwszy kosz ★★★ na czas każdego dnia —
// +1 serduszko.
export const LAUNDRY_PETALS = Object.freeze({ onTime: 1, gold: 2 });
export const LAUNDRY_HEARTS = 1;
// Kiedy przychodzi list od Wujka Romana o pralni (PR3): Ranga Miasteczka 2 i co najmniej 40. dzień.
export const LAUNDRY_LETTER = Object.freeze({ rank: 2, day: 40 });
