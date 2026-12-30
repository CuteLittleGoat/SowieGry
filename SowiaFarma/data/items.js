// Sowia Farma — przedmioty (Analiza 8, rozdz. 8.7, 10, 12, 13): narzędzia i ich poziomy, urządzenia (zraszacze,
// strachy-sowy), nawozy, rzeczy specjalne (gołębie piórka, trufle) i meble Przytulnego Gniazdka. Klucze przedmiotów
// w plecaku: `nasiona:<roślina>`, `sadzonka:<roślina>`, `plon:<roślina>[:<jakość 2–3>]`, `nawoz:<nawóz>`,
// `zraszacz:<1–4>`, `strach:<1–5>`, `piorko`, `trufla`, od etapu 4 — `danie:<przepis>[:<jakość 2–3>]` i `kuchnia:<id>`
// (data/recipes.js), od Analizy 14 (M1) — `okrycie:kapturek` (Słomiany kapturek, data/frost.js). Identyfikatory są
// na zawsze (zapis gry).
import { QUALITY } from "../config.js";
import { COVER } from "./frost.js";
import { FOSSILS } from "./mine.js";
import { plantById } from "./plants.js";
import { STAPLES, recipeById } from "./recipes.js";

// Poziomy narzędzi (rozdz. 13.1): zwykłe → miedziane → srebrne → złote → tęczowe. Kolor paska poziomu na ikonie.
export const LEVEL_COLORS = Object.freeze(["#c9c3d3", "#d9824b", "#c9d3e0", "#f4c542", "rainbow"]);

export const TOOLS = Object.freeze({
  konewka: {
    names: Object.freeze(["Konewka", "Miedziana konewka", "Srebrna konewka", "Złota konewka", "Tęczowa konewka"]),
    action: "water",
  },
  motyka: {
    names: Object.freeze(["Motyka", "Miedziana motyka", "Srebrna motyka", "Złota motyka", "Tęczowa motyka"]),
    action: "hoe",
  },
  sierp: {
    names: Object.freeze(["Sierp", "Miedziany sierp", "Srebrny sierp", "Złoty sierp", "Tęczowy sierp"]),
    action: "harvest",
  },
  worek: {
    names: Object.freeze([
      "Worek nasion",
      "Miedziany worek nasion",
      "Srebrny worek nasion",
      "Złoty worek nasion",
      "Tęczowy worek nasion",
    ]),
    action: "sow",
  },
  huhu: {
    names: Object.freeze(["Hu-hu!", "Głośne hu-hu", "Gromkie hu-hu", "Wielkie hu-hu", "Tęczowe hu-hu"]),
    action: "shoo",
  },
});
export const TOOL_IDS = Object.freeze(Object.keys(TOOLS));

// Obszar narzędzia (szerokość × wysokość w kafelkach, środek — wskazany kafelek): 1, 3 × 1, 3 × 3, 5 × 3, 5 × 5.
export const TOOL_AREA = Object.freeze([
  Object.freeze([1, 1]),
  Object.freeze([3, 1]),
  Object.freeze([3, 3]),
  Object.freeze([5, 3]),
  Object.freeze([5, 5]),
]);

// Pojemność konewki (Tęczowa — bez dna), zasięg „Hu-hu!” w kafelkach (0 — tylko wskazany zwierzak, Infinity —
// cała farma) i szansa złotego / tęczowego sierpa na podwójny plon.
export const CAN_CAPACITY = Object.freeze([10, 20, 35, 50, Infinity]);
export const HUHU_RANGE = Object.freeze([0, 2, 3, 4, Infinity]);
export const SICKLE_DOUBLE = Object.freeze([0, 0, 0, 0.05, 0.1]);

/** Kafelki obszaru narzędzia na poziomie `level` wokół (x, y): najpierw środek, potem reszta wierszami. */
export function toolArea(level, x, y) {
  const [width, height] = TOOL_AREA[Math.max(0, Math.min(TOOL_AREA.length - 1, level))];
  const cells = [[x, y]];
  for (let dy = -Math.floor(height / 2); dy <= Math.floor(height / 2); dy += 1) {
    for (let dx = -Math.floor(width / 2); dx <= Math.floor(width / 2); dx += 1) {
      if (dx || dy) cells.push([x + dx, y + dy]);
    }
  }
  return cells;
}

// Narzędzia za Wypluffki (decyzja właściciela z 2026-11-29: „przedmioty za mikropłatności do gry z Farmą (np. motyka,
// konewka) miały ograniczoną liczbę użyć (w ten sposób zachęcimy gracza do korzystania ze sklepu)”). Działają jak
// narzędzie wyższego poziomu (`level` — obszar z TOOL_AREA; konewki bez dna), ale tylko przez `uses` użyć: jedno użycie
// = jedno stuknięcie albo jeden krok przeciągnięcia, w którym narzędzie coś zrobiło (obojętnie na ilu kafelkach).
// Po ostatnim użyciu narzędzie się zużywa i Sówka wraca do własnego narzędzia z Warsztatu (poziomy za Dziupaki zostają —
// nic nie ginie); kolejny zakup w Sowim Butiku dokłada użycia. Identyfikatory = rzeczy `farma:<id>` z katalogu
// Wypluffków (shared/meta/wypluffki.js); sprzedaż w Butiku — etap W8, po włączeniu Farmy do SowieGry (F9).
export const PREMIUM_TOOLS = Object.freeze({
  "konewka-czajniczek": { tool: "konewka", name: "Konewka-czajniczek", level: 2, bottomless: true, uses: 50 },
  "konewka-humbak": { tool: "konewka", name: "Konewka-humbak", level: 4, bottomless: true, uses: 50 },
  "motyka-zlota": { tool: "motyka", name: "Złota motyka-łopatka", level: 3, uses: 50 },
  "sierp-ksiezyc": { tool: "sierp", name: "Sierp-księżyc", level: 3, uses: 50 },
});
// Przy tylu użyciach gra raz mówi „Zostało … użyć” (bez okienek — „Parodia, ale bez natręctwa”, Analiza 7b).
export const PREMIUM_WARN = 5;

// Nasiona roślin premium za Wypluffki (prośba właściciela z 2026-11-30: „Dodaj też do sklepu jako nasiona rośliny
// premium "Kalafior"”; w sklepie tylko ta jedna pozycja — Kozi kalafior wyrasta z niej sam, data/plants.js, SURPRISES):
// jeden zakup w Sowim Butiku = `count` nasion do plecaka (pełny — do skrzyni); można kupować wiele razy. Identyfikatory = rzeczy `farma:<id>` z katalogu Wypluffków; sprzedaż — etap W8, po włączeniu Farmy (F9).
export const PREMIUM_SEEDS = Object.freeze({
  "nasiona-kalafior": Object.freeze({ plant: "kalafior", name: "Nasiona Kalafiora", count: 10 }),
});

// Etap W8 (Analiza 8, rozdz. 15.3; Analiza 7b, rozdz. 12.5): zapasy Sowiego Banku, które Farma odbiera przy wejściu —
// klucz zapasu (= id rzeczy w katalogu Wypluffków) → co daje jedna sztuka zapasu: jedno użycie narzędzia (`tool`)
// albo jeden przedmiot do plecaka (`item`; pełny plecak — do skrzyni). Paczka w Butiku: narzędzie 50 użyć, nasiona
// i nawóz po 10 sztuk.
export const PREMIUM_STOCKS = Object.freeze({
  "farma:konewka-czajniczek": Object.freeze({ tool: "konewka-czajniczek" }),
  "farma:konewka-humbak": Object.freeze({ tool: "konewka-humbak" }),
  "farma:motyka-zlota": Object.freeze({ tool: "motyka-zlota" }),
  "farma:sierp-ksiezyc": Object.freeze({ tool: "sierp-ksiezyc" }),
  "farma:nasiona-kalafior": Object.freeze({ item: "nasiona:kalafior" }),
  "farma:nawoz-wypluffkowy": Object.freeze({ item: "nawoz:wypluffkowy" }),
  // Kopalnia (Analiza 9, rozdz. 6.5 i 7.3 — etap K8 i klasy premium): `mine` — rzecz kopalni (SowiaFarma/data/mine.js):
  // jedna sztuka zapasu = jedna mikstura do Skrzyni górniczej, jedno uderzenie Packą / rzut Kapciem, jedna wyprawa
  // z bronią na wyprawy albo jedna wyprawa klasą premium (`klasa:<id>`). Paczki w Butiku: mikstury ×3, Packa i Kapeć
  // ×10, bronie ×5, klasa ×1.
  "farma:mikstura-serduszek": Object.freeze({ mine: "mikstura:serduszek" }),
  "farma:mikstura-wielka": Object.freeze({ mine: "mikstura:wielka" }),
  "farma:packa": Object.freeze({ mine: "bron:packa" }),
  "farma:kapec": Object.freeze({ mine: "bron:kapec" }),
  "farma:miecz-swietlika": Object.freeze({ mine: "bron:miecz-swietlika" }),
  "farma:rozdzka-kometa": Object.freeze({ mine: "bron:rozdzka-kometa" }),
  "farma:bicz-kometa": Object.freeze({ mine: "bron:bicz-kometa" }),
  "farma:klasa-astronautka": Object.freeze({ mine: "klasa:astronautka" }),
  "farma:klasa-piratka": Object.freeze({ mine: "klasa:piratka" }),
  "farma:klasa-ogrodniczka": Object.freeze({ mine: "klasa:ogrodniczka" }),
});

// Zraszacze (rozdz. 13.2): podlewają rano kafelki wokół siebie (nie podlewają doniczek w domu).
export const SPRINKLERS = Object.freeze({
  1: { name: "Zraszacz", pattern: "plus", radius: 1, price: 250 },
  2: { name: "Srebrny zraszacz", pattern: "square", radius: 1, price: 1200 },
  3: { name: "Złoty zraszacz", pattern: "square", radius: 2, price: 4000 },
  4: { name: "Fontanna-humbak", pattern: "square", radius: 3, price: 12000 },
});

/** Kafelki podlewane przez zraszacz poziomu `level` stojący w (x, y) — bez jego własnego kafelka. */
export function sprinklerCells(level, x, y) {
  const info = SPRINKLERS[level];
  if (!info) return [];
  if (info.pattern === "plus") {
    return [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ];
  }
  const cells = [];
  for (let dy = -info.radius; dy <= info.radius; dy += 1) {
    for (let dx = -info.radius; dx <= info.radius; dx += 1) if (dx || dy) cells.push([x + dx, y + dy]);
  }
  return cells;
}

// Strachy (rozdz. 10.2): gołębie omijają kafelki w promieniu — słomiany tylko czasem (połowa), reszta zawsze.
export const SCARECROWS = Object.freeze({
  1: { name: "Słomiany strach", radius: 2, avoid: 0.5, price: 80 },
  2: { name: "Strach-sowa", radius: 3, avoid: 1, price: 350 },
  3: { name: "Strach-sowa z obracaną głową", radius: 4, avoid: 1, price: 1500 },
  4: { name: "Wielki Puchacz-strażnik", radius: 6, avoid: 1, price: 5000 },
  // Nagroda Sowiego Eventu „Sowiedźmin i Potwór z Grządek” (Analiza 21): jeden, na zawsze, nie do kupienia ani wyrzucenia.
  5: { name: "Leszy", radius: 5, avoid: 1, price: null, nagroda: "strach:leszy" },
});

/** List, z którym przychodzi strach z nagrody (`rewardLetter` w ui/sheets.js). */
export const REWARD_LETTERS = Object.freeze({
  "strach:5": Object.freeze({
    title: "List od Leszego",
    text: "Dzień dobry, to ja. Koza Kamerdyner ma swoją grządkę, a ja chcę pilnować Twojej. Postaw mnie na polu albo w ogrodzie, a pomacham każdemu gołębiowi do pięciu kratek dookoła. Jem mało, głównie deszcz.",
    sign: "— Leszy",
    button: "Witaj, Leszy!",
  }),
});

/** Strach z nagrody eventu: { key: "strach:5", nagroda: "strach:leszy" } — identyfikator w `profil.eventy.nagrody`. */
export const REWARD_SCARECROWS = Object.freeze(
  Object.entries(SCARECROWS)
    .filter(([, info]) => info.nagroda)
    .map(([level, { nagroda }]) => Object.freeze({ key: `strach:${level}`, nagroda })),
);

/** Rzecz z nagrody eventu — nie da się jej wyrzucić. */
export const isKeepsake = (key) => REWARD_SCARECROWS.some((entry) => entry.key === key);

// Nawozy (rozdz. 8.7) — na grządce jeden naraz. `boost` — tyle nocy rośnie o dzień szybciej (−1 / −2 dni), `retain`
// — tyle nocy grządka zostaje mokra po podlaniu, `silver` / `gold` — dodatkowa szansa na ★★ / ★★★.
export const FERTILIZERS = Object.freeze({
  kompost: { name: "Kompost", boost: 1, price: null },
  ziemia: { name: "Ziemia, która trzyma wodę", retain: 2, price: 30 },
  jakosc: { name: "Nawóz jakości", silver: 0.25, gold: 0.05, price: 40 },
  zloty: { name: "Złoty nawóz", silver: 0.35, gold: 0.15, price: 90, rank: 2 },
  // Za Wypluffki w Sowim Butiku (Analiza 7b, decyzja 9) — dokładnie jak Złoty nawóz, nie mocniej; nie do kupienia
  // za Dziupaki.
  wypluffkowy: { name: "Wypluffkowy nawóz jakości", silver: 0.35, gold: 0.15, price: null, wypluffki: true },
  teczowy: { name: "Tęczowy nawóz", boost: 2, price: null },
});

// Rzeczy specjalne (rozdz. 10): zostają po przepędzeniu szkodników; płaci się nimi za „Hu-hu!” w Warsztacie.
export const SPECIALS = Object.freeze({
  piorko: { name: "Gołębie piórko", sell: 5 },
  trufla: { name: "Trufla", sell: 250 },
  // Etap 3 (P5b-1): miód z kramu Borsuka Bazylego (prezent — lubią go wszyscy; w etapie 4 — składnik w kuchni).
  miod: { name: "Słoik miodu", sell: 40 },
  // Etap 4 (Z1, Analiza 11): kłębek wełny — czasem z Wełnianki-owieczki przy zbiorze (prezent; w Pralni — do cerowania).
  welna: { name: "Kłębek wełny", sell: 35 },
  // Etap 4 (PR5): szpulka nici z Przytulnego Gniazdka (20 Dziupaków) — do cerowania maszyną do szycia w Pralni.
  nici: { name: "Szpulka nici", sell: 5 },
});

// Łupy z kopalni (Analiza 9, rozdz. 7.4; etap K1): rudy (do Kuźni — nie na sprzedaż), kryształy (Kuźnia albo
// sprzedaż u Flory w Kwiaciarni), grzyby (u Flory) i złoty pyłek (rzadki składnik do Kuźni). Klucze:
// `ruda:<id>`, `krysztal:<id>`, `grzyb:<id>`, `pylek:zloty`; skamieniałości nie trafiają do plecaka (gablota).
// `sell` — cena w miejscu `place` (Kwiaciarnia; zamkowe skarby z lochów — targ), null — nie na sprzedaż.
export const MINE_ITEMS = Object.freeze({
  "ruda:miedz": { name: "Ruda miedzi", sell: null },
  "ruda:srebro": { name: "Ruda srebra", sell: null },
  "ruda:zloto": { name: "Ruda złota", sell: null },
  "ruda:teczowa": { name: "Tęczowa ruda", sell: null },
  "krysztal:rozowy": { name: "Różowy kryształ", sell: 5, place: "kwiaciarnia" },
  "krysztal:blekitny": { name: "Błękitny kryształ", sell: 7, place: "kwiaciarnia" },
  "krysztal:kozi": { name: "Kozi kryształ", sell: 11, place: "kwiaciarnia" },
  "krysztal:ksiezycowy": { name: "Księżycowy kryształ", sell: 18, place: "kwiaciarnia" },
  "grzyb:kurka-lampka": { name: "Kurka-lampka", sell: 5, place: "kwiaciarnia" },
  "grzyb:boczniak-swietlik": { name: "Boczniak-świetlik", sell: 7, place: "kwiaciarnia" },
  "grzyb:podgrzybek": { name: "Podgrzybek", sell: 4, place: "kwiaciarnia" },
  "pylek:zloty": { name: "Złoty pyłek", sell: null },
  // Ciemny Las (K5b): Flora robi z nich wianki i bukiety.
  "las:szyszka": { name: "Szyszka", sell: 3, place: "kwiaciarnia" },
  "las:zoladz": { name: "Żołądź", sell: 3, place: "kwiaciarnia" },
  "las:piorko": { name: "Piórko", sell: 8, place: "kwiaciarnia" },
  "grzyb:prawdziwek": { name: "Prawdziwek", sell: 9, place: "kwiaciarnia" },
  "grzyb:maslak": { name: "Maślak", sell: 5, place: "kwiaciarnia" },
  "grzyb:kurka": { name: "Kurka", sell: 6, place: "kwiaciarnia" },
  "grzyb:opienka": { name: "Opieńki", sell: 4, place: "kwiaciarnia" },
  // Górska Grota (K5b): górskie zioła — Flora suszy je do bukietów.
  "ziele:szarotka": { name: "Szarotka", sell: 9, place: "kwiaciarnia" },
  "ziele:arnika": { name: "Arnika", sell: 6, place: "kwiaciarnia" },
  "ziele:macierzanka": { name: "Macierzanka", sell: 7, place: "kwiaciarnia" },
  // Lochy pod starym zamkiem (K5b): zamkowe skarby — kupują je na targu (nie w Kwiaciarni).
  "zamek:moneta": { name: "Dawna moneta", sell: 12, place: "targ" },
  "zamek:kielich": { name: "Srebrny kielich", sell: 30, place: "targ" },
  "zamek:herb": { name: "Tarcza z herbem", sell: 40, place: "targ" },
  // Las za farmą (Analiza 13, etap L2): runo leśne z polan za bramą — Flora robi z niego wianki, konfitury i herbatki
  // (ceny jak dzisiejsze runo, 3–9 Dziupaków; do strojenia symulatorem w etapie L6).
  "las:czosnek": { name: "Czosnek niedźwiedzi", sell: 4, place: "kwiaciarnia" },
  "grzyb:smardz": { name: "Smardz", sell: 8, place: "kwiaciarnia" },
  "las:poziomki": { name: "Poziomki", sell: 5, place: "kwiaciarnia" },
  "las:jagody": { name: "Jagody", sell: 4, place: "kwiaciarnia" },
  "las:maliny": { name: "Maliny leśne", sell: 5, place: "kwiaciarnia" },
  "las:orzechy": { name: "Orzechy laskowe", sell: 4, place: "kwiaciarnia" },
  "las:jezyny": { name: "Jeżyny", sell: 4, place: "kwiaciarnia" },
  "las:roza": { name: "Owoce dzikiej róży", sell: 4, place: "kwiaciarnia" },
  "las:jemiola": { name: "Gałązka jemioły", sell: 7, place: "kwiaciarnia" },
});
export const MINE_KINDS = Object.freeze(["ruda", "krysztal", "grzyb", "pylek", "las", "ziele", "zamek"]);

/** Czy przedmiot to łup z kopalni. */
export const isMineItem = (key) => MINE_KINDS.includes(String(key).split(":")[0]);

// Meble i ozdoby domu (rozdz. 13.6, Przytulne Gniazdko). `spanie` — miejsce do spania (czysto ozdobne, każde z inną
// animacją zasypiania), `cozy` — punkty Przytulności domu.
//
// Skąd ozdoba (etap F13; uwaga właściciela z 2026-12-03: „Zrób tak, żeby był balans w ozdobach. Część jako nagrody za
// walkę, część za Dziupaki a część za Wypluffki. Wędrowni NPC (którzy mają być dodani później) też mogą sprzedawać
// unikatowe przedmioty kosmetyczne.”) — pole `source` (domyślnie "dziupaki" — kupno w Gniazdku za `price`):
// - "walka" — nagroda z wypraw (`price: null`); `reward` mówi za co: { from: "boss" } — kolejne zwycięstwa nad bossem,
//   { from: "zagadka" } — kolejne skrzynie-zagadki, { from: "kozka" } — uratowana kózka, { from: "rekord", depth } —
//   rekord głębokości. Kolejność nagród jednego rodzaju = kolejność w tym katalogu (DECOR_REWARDS);
// - "wypluffki" — z Sowiego Butiku (`price: null`, `butik` — identyfikator rzeczy w shared/meta/wypluffki.js);
//   Farma dopisuje ją przy wejściu, gdy rzecz jest w dzienniku zakupów portfela (`kupione`);
// - "wedrowiec" — od wędrownych kupców (etap 3, P5b-2; Analiza 9, rozdz. 10.7): kupuje się ją na kramie gościa na Placu
//   wędrowców (`price: null` — nie w Gniazdku; `visitor` — czyj kram, `kram` — cena w Dziupakach, `hint` — podpowiedź
//   w Gniazdku); Sroka Gabrysia ma co wizytę także 2 ozdoby innych gości (sim/kram.js);
// - "przyjazn" — wyjątkowa nagroda za 10 kwiatków przyjaźni (etap 3, P4b-2b; `price: null`, `friend` — kto daje,
//   `hint` — podpowiedź w Gniazdku); trafia do posiadanych z listem od przyjaciela;
// - "las" — nagroda z Lasu za farmą (Analiza 13, etap L5; `price: null`, `hint`): Lampka z ćmami za cały Album ciem
//   (sim/forest.js — rano po ostatniej nowej ćmie trafia do posiadanych i staje w chatce, gdy miejsce na lampę puste).
// Ozdoby za Wypluffki i z wypraw mają tyle Przytulności, co podobne za Dziupaki (bez przewagi za Wypluffki).
export const DECOR = Object.freeze({
  "spanie:lozko": { slot: "spanie", name: "Łóżko", price: 0, cozy: 1 },
  "spanie:galaz": { slot: "spanie", name: "Gałąź do spania", price: 300, cozy: 3 },
  "spanie:hamak": { slot: "spanie", name: "Hamak", price: 900, cozy: 4 },
  "spanie:gniazdo": { slot: "spanie", name: "Gniazdo z mchu", price: 1500, cozy: 5 },
  "spanie:chmurka": { slot: "spanie", name: "Poduszka-chmurka", price: 3000, cozy: 6 },
  "tapeta:kwiatki": { slot: "tapeta", name: "Tapeta w kwiatki", price: 250, cozy: 2 },
  "tapeta:paski": { slot: "tapeta", name: "Tapeta w paski", price: 250, cozy: 2 },
  "tapeta:gwiazdki": { slot: "tapeta", name: "Tapeta w gwiazdki", price: 400, cozy: 3 },
  "dywan:marchewki": { slot: "dywan", name: "Dywan w marchewki", price: 300, cozy: 2 },
  "dywan:okragly": { slot: "dywan", name: "Okrągły dywan", price: 300, cozy: 2 },
  "lampa:dynia": { slot: "lampa", name: "Lampa-dynia", price: 500, cozy: 3 },
  // Etap 3 (P4b-2b): nagroda od Uszatki Oli za 10 kwiatków — Przytulność między hamakiem a poduszką-chmurką.
  "spanie:hamak-chmurka": {
    slot: "spanie",
    name: "Hamak-chmurka",
    price: null,
    cozy: 5,
    source: "przyjazn",
    friend: "ola",
    hint: "10 kwiatków przyjaźni z Uszatką Olą",
  },
  // F13 — dom: nagrody z wypraw i rzeczy z Sowiego Butiku.
  "spanie:galaz-zlota": {
    slot: "spanie",
    name: "Gałąź ze złotymi liśćmi",
    price: null,
    cozy: 3,
    source: "wypluffki",
    butik: "farma:galaz-zlota",
  },
  "tapeta:krysztalki": {
    slot: "tapeta",
    name: "Tapeta w kryształki",
    price: null,
    cozy: 3,
    source: "walka",
    reward: { from: "zagadka" },
  },
  "tapeta:galaktyka": {
    slot: "tapeta",
    name: "Tapeta-galaktyka",
    price: null,
    cozy: 3,
    source: "wypluffki",
    butik: "farma:tapeta-galaktyka",
  },
  "dywan:ksiezycowy": {
    slot: "dywan",
    name: "Księżycowy dywan z ćmą",
    price: null,
    cozy: 3,
    source: "walka",
    reward: { from: "boss" },
  },
  "dywan:teczowy": {
    slot: "dywan",
    name: "Tęczowy dywan",
    price: null,
    cozy: 2,
    source: "wypluffki",
    butik: "farma:dywan-teczowy",
  },
  "lampa:krysztal": {
    slot: "lampa",
    name: "Kryształowa lampa",
    price: null,
    cozy: 4,
    source: "walka",
    reward: { from: "zagadka" },
  },
  // Las za farmą (Analiza 13, etap L5): nagroda za cały Album ciem — Przytulność jak Lampa-dynia za Dziupaki.
  "lampa:cmy": {
    slot: "lampa",
    name: "Lampka z ćmami",
    price: null,
    cozy: 3,
    source: "las",
    hint: "zbierz wszystkie 12 ciem w Albumie ciem (latarenka na Ćmiej polance w Lesie)",
  },
  // Farma (rozdz. 13.6; etap F8): kolor dachu domu, ścieżki, latarenki przy ścieżce, wiatraczki na płocie i budka dla
  // ptaków na drzewie (ironicznie — nie dla gołębi). `place: "farma"` — widać je na farmie, nie w domu; Przytulności
  // domu nie dodają.
  "dach:niebieski": { slot: "dach", name: "Niebieski dach domu", price: 400, cozy: 0, place: "farma" },
  "dach:zielony": { slot: "dach", name: "Zielony dach domu", price: 400, cozy: 0, place: "farma" },
  "dach:fioletowy": { slot: "dach", name: "Fioletowy dach domu", price: 400, cozy: 0, place: "farma" },
  "sciezka:kamyki": { slot: "sciezka", name: "Ścieżka z kamyków", price: 600, cozy: 0, place: "farma" },
  "sciezka:deski": { slot: "sciezka", name: "Ścieżka z desek", price: 600, cozy: 0, place: "farma" },
  "latarenki:sowy": { slot: "latarenki", name: "Latarenki przy ścieżce", price: 500, cozy: 0, place: "farma" },
  "wiatraczki:kolorowe": { slot: "wiatraczki", name: "Wiatraczki na płocie", price: 350, cozy: 0, place: "farma" },
  "budka:ptaki": { slot: "budka", name: "Budka dla ptaków (nie dla gołębi!)", price: 300, cozy: 0, place: "farma" },
  // F13 — farma: nagrody z wypraw i rzeczy z Sowiego Butiku.
  "dach:grzybek": {
    slot: "dach",
    name: "Dach-grzybek",
    price: null,
    cozy: 0,
    place: "farma",
    source: "wypluffki",
    butik: "farma:dom-grzybek",
  },
  "latarenki:cmy": {
    slot: "latarenki",
    name: "Latarenki-ćmy przy ścieżce",
    price: null,
    cozy: 0,
    place: "farma",
    source: "walka",
    reward: { from: "boss" },
  },
  "plot:krysztalowy": {
    slot: "plot",
    name: "Kryształowy płotek",
    price: null,
    cozy: 0,
    place: "farma",
    source: "walka",
    reward: { from: "rekord", depth: 10 },
  },
  "plot:teczowy": {
    slot: "plot",
    name: "Tęczowy płotek",
    price: null,
    cozy: 0,
    place: "farma",
    source: "wypluffki",
    butik: "farma:plot-teczowy",
  },
  "plac:wagonik": {
    slot: "plac",
    name: "Wagonik z kryształami",
    price: null,
    cozy: 0,
    place: "farma",
    source: "walka",
    reward: { from: "kozka" },
  },
  // Etap F12 (uwaga właściciela z 2026-12-03: „Dodaj więcej elementów customizacyjnych na farmie, szklarni i w mieście.”).
  // Farma:
  "plot:bialy": { slot: "plot", name: "Biały płotek", price: 450, cozy: 0, place: "farma" },
  "plot:niebieski": { slot: "plot", name: "Niebieski płotek", price: 450, cozy: 0, place: "farma" },
  "plot:rozowy": { slot: "plot", name: "Różowy płotek", price: 450, cozy: 0, place: "farma" },
  "skrzynka:czerwona": { slot: "skrzynka", name: "Czerwona skrzynka na listy", price: 250, cozy: 0, place: "farma" },
  "skrzynka:sowa": {
    slot: "skrzynka",
    name: "Skrzynka na listy — sówka",
    price: null,
    cozy: 0,
    place: "farma",
    source: "wypluffki",
    butik: "farma:skrzynka-sowka",
  },
  "lawka:drewniana": { slot: "lawka", name: "Ławka przy domu", price: 500, cozy: 0, place: "farma" },
  "karmnik:sikorki": { slot: "karmnik", name: "Karmnik dla sikorek", price: 350, cozy: 0, place: "farma" },
  "plac:fontanna": {
    slot: "plac",
    name: "Fontanna z sówką",
    price: null,
    cozy: 0,
    place: "farma",
    source: "wypluffki",
    butik: "farma:fontanna-sowka",
  },
  "plac:posag": {
    slot: "plac",
    name: "Posąg sowy",
    price: null,
    cozy: 0,
    place: "farma",
    source: "walka",
    reward: { from: "boss" },
  },
  "hustawka:drzewo": { slot: "hustawka", name: "Huśtawka na drzewie", price: 700, cozy: 0, place: "farma" },
  "girlanda:swiatla": {
    slot: "girlanda",
    name: "Girlanda świateł na płocie",
    price: null,
    cozy: 0,
    place: "farma",
    source: "wypluffki",
    butik: "farma:girlanda-swiatla",
  },
  "rabatka:kwiaty": { slot: "rabatka", name: "Rabatka kwiatów przy drodze", price: 400, cozy: 0, place: "farma" },
  "wycieraczka:sowa": { slot: "wycieraczka", name: "Wycieraczka z sówką", price: 150, cozy: 0, place: "farma" },
  "choragiewki:farma": { slot: "choragiewki", name: "Chorągiewki nad ścieżką", price: 500, cozy: 0, place: "farma" },
  // Etap 3 (P4b-2b): nagroda od Pójdźki Poli za 10 kwiatków — ozdoba przy studni (jak inne ozdoby farmy — bez
  // Przytulności domu).
  "konewka:zlota": {
    slot: "konewka",
    name: "Złota konewka z kwiatkiem",
    price: null,
    cozy: 0,
    place: "farma",
    source: "przyjazn",
    friend: "pola",
    hint: "10 kwiatków przyjaźni z Pójdźką Polą",
  },
  // Szklarnia (rama — na farmie, reszta — w środku):
  "rama:mietowa": { slot: "rama", name: "Miętowa rama szklarni", price: 600, cozy: 0, place: "szklarnia" },
  "rama:rozowa": { slot: "rama", name: "Różowa rama szklarni", price: 600, cozy: 0, place: "szklarnia" },
  "rama:zlota": {
    slot: "rama",
    name: "Złota rama szklarni",
    price: null,
    cozy: 0,
    place: "szklarnia",
    source: "walka",
    reward: { from: "zagadka" },
  },
  "lampki:szklarnia": { slot: "lampki", name: "Lampki pod dachem szklarni", price: 500, cozy: 0, place: "szklarnia" },
  "podloga:deski": { slot: "podloga", name: "Drewniana podłoga w szklarni", price: 700, cozy: 0, place: "szklarnia" },
  "podloga:kafelki": { slot: "podloga", name: "Kafelki w kratkę w szklarni", price: 700, cozy: 0, place: "szklarnia" },
  "tabliczka:szklarnia": {
    slot: "tabliczka",
    name: "Tabliczka „Szklarnia Sówki”",
    price: 200,
    cozy: 0,
    place: "szklarnia",
  },
  "zegar:szklarnia": { slot: "zegar", name: "Zegar w szklarni", price: 400, cozy: 0, place: "szklarnia" },
  // Sowiogród — ozdoby, którymi Sówka „dziękuje” miastu (widać je na ulicy):
  "donice:rozowe": {
    slot: "donice",
    name: "Różowe kwiaty w donicach Sowiogrodu",
    price: 500,
    cozy: 0,
    place: "miasto",
  },
  "donice:niebieskie": {
    slot: "donice",
    name: "Niebieskie kwiaty w donicach Sowiogrodu",
    price: 500,
    cozy: 0,
    place: "miasto",
  },
  "donice:zolte": { slot: "donice", name: "Żółte kwiaty w donicach Sowiogrodu", price: 500, cozy: 0, place: "miasto" },
  "choragiewki-miasto:kolorowe": {
    slot: "choragiewki-miasto",
    name: "Chorągiewki nad ulicą Sowiogrodu",
    price: 900,
    cozy: 0,
    place: "miasto",
  },
  "lawka-port:sowka": { slot: "lawka-port", name: "Ławka Sówki w porcie", price: 700, cozy: 0, place: "miasto" },
  "latarnie:kwiaty": { slot: "latarnie", name: "Latarnie z koszami kwiatów", price: 1200, cozy: 0, place: "miasto" },
  // F13 — Sowiogród: nagroda z wypraw.
  "donice:krysztaly": {
    slot: "donice",
    name: "Kryształy w donicach Sowiogrodu",
    price: null,
    cozy: 0,
    place: "miasto",
    source: "walka",
    reward: { from: "rekord", depth: 20 },
  },

  // Etap 3 (P5b-2): ozdoby wędrownych kupców — kupuje się je na kramach gości na Placu wędrowców (sim/kram.js), po
  // dwie u każdego gościa (u Aurory trzy); Przytulność jak podobne za Dziupaki (słoiki i globus — nowe miejsca w chatce).
  "lawka:krysztalowa": {
    slot: "lawka",
    name: "Kryształowa ławka",
    price: null,
    cozy: 0,
    place: "farma",
    source: "wedrowiec",
    visitor: "wieslaw",
    kram: 900,
    hint: "na kramie Kreta Wiesława, czasem też u Sroki Gabrysi (Plac wędrowców)",
  },
  "lampa:gornicza": {
    slot: "lampa",
    name: "Stara latarnia górnicza",
    price: null,
    cozy: 3,
    source: "wedrowiec",
    visitor: "wieslaw",
    kram: 700,
    hint: "na kramie Kreta Wiesława, czasem też u Sroki Gabrysi (Plac wędrowców)",
  },
  "rabatka:lawenda": {
    slot: "rabatka",
    name: "Rabatka lawendy z pszczołami",
    price: null,
    cozy: 0,
    place: "farma",
    source: "wedrowiec",
    visitor: "bazyli",
    kram: 600,
    hint: "na kramie Borsuka Bazylego, czasem też u Sroki Gabrysi (Plac wędrowców)",
  },
  "sloiki:miod": {
    slot: "sloiki",
    name: "Słoiki miodu na parapecie",
    price: null,
    cozy: 2,
    source: "wedrowiec",
    visitor: "bazyli",
    kram: 400,
    hint: "na kramie Borsuka Bazylego, czasem też u Sroki Gabrysi (Plac wędrowców)",
  },
  "tapeta:mapa": {
    slot: "tapeta",
    name: "Tapeta z mapą świata",
    price: null,
    cozy: 3,
    source: "wedrowiec",
    visitor: "aurora",
    kram: 600,
    hint: "na kramie Sowy-podróżniczki Aurory, czasem też u Sroki Gabrysi (Plac wędrowców)",
  },
  "globus:swiat": {
    slot: "globus",
    name: "Globus na skrzyni",
    price: null,
    cozy: 2,
    source: "wedrowiec",
    visitor: "aurora",
    kram: 700,
    hint: "na kramie Sowy-podróżniczki Aurory, czasem też u Sroki Gabrysi (Plac wędrowców)",
  },
  "lawka-port:parasol": {
    slot: "lawka-port",
    name: "Ławka z parasolem z dalekiego portu",
    price: null,
    cozy: 0,
    place: "miasto",
    source: "wedrowiec",
    visitor: "aurora",
    kram: 1000,
    hint: "na kramie Sowy-podróżniczki Aurory, czasem też u Sroki Gabrysi (Plac wędrowców)",
  },
  "wiatrowskaz:skrzypce": {
    slot: "wiatrowskaz",
    name: "Wiatrowskaz-skrzypce na dachu",
    price: null,
    cozy: 0,
    place: "farma",
    source: "wedrowiec",
    visitor: "fryderyk",
    kram: 600,
    hint: "na kramie Świerszcza Fryderyka, czasem też u Sroki Gabrysi (Plac wędrowców)",
  },
  "choragiewki:nutki": {
    slot: "choragiewki",
    name: "Chorągiewki z nutkami nad ścieżką",
    price: null,
    cozy: 0,
    place: "farma",
    source: "wedrowiec",
    visitor: "fryderyk",
    kram: 700,
    hint: "na kramie Świerszcza Fryderyka, czasem też u Sroki Gabrysi (Plac wędrowców)",
  },
  "latarenki:lampiony": {
    slot: "latarenki",
    name: "Papierowe lampiony przy ścieżce",
    price: null,
    cozy: 0,
    place: "farma",
    source: "wedrowiec",
    visitor: "gabrysia",
    kram: 700,
    hint: "na kramie Sroki Gabrysi (Plac wędrowców)",
  },
  "dywan:orientalny": {
    slot: "dywan",
    name: "Dywan w orientalne wzory",
    price: null,
    cozy: 2,
    source: "wedrowiec",
    visitor: "gabrysia",
    kram: 600,
    hint: "na kramie Sroki Gabrysi (Plac wędrowców)",
  },
  // Etap 3 (P5c-2): wyjątkowe ozdoby od wędrownych gości za 10 kwiatków przyjaźni — tylko z listu, w nowych miejscach.
  "wozek-kreta:krysztaly": {
    slot: "wozek-kreta",
    name: "Wózek Kreta z kryształami",
    price: null,
    cozy: 0,
    place: "farma",
    source: "przyjazn",
    friend: "wieslaw",
    hint: "10 kwiatków przyjaźni z Kretem Wiesławem",
  },
  "ul:zloty": {
    slot: "ul",
    name: "Złoty ul-domek z pszczołami",
    price: null,
    cozy: 0,
    place: "farma",
    source: "przyjazn",
    friend: "bazyli",
    hint: "10 kwiatków przyjaźni z Borsukiem Bazylim",
  },
  "balon:aurora": {
    slot: "balon",
    name: "Balon podróżniczki nad farmą",
    price: null,
    cozy: 0,
    place: "farma",
    source: "przyjazn",
    friend: "aurora",
    hint: "10 kwiatków przyjaźni z Sową-podróżniczką Aurorą",
  },
  "pozytywka:sowka": {
    slot: "pozytywka",
    name: "Pozytywka z tańczącą sówką",
    price: null,
    cozy: 3,
    source: "przyjazn",
    friend: "fryderyk",
    hint: "10 kwiatków przyjaźni ze Świerszczem Fryderykiem",
  },
  "gniazdo:sroki": {
    slot: "gniazdo",
    name: "Błyszczące gniazdo sroki",
    price: null,
    cozy: 0,
    place: "farma",
    source: "przyjazn",
    friend: "gabrysia",
    hint: "10 kwiatków przyjaźni ze Sroką Gabrysią",
  },
});

// Źródła ozdób (F13) — podpis w Przytulnym Gniazdku.
export const DECOR_SOURCES = Object.freeze({
  dziupaki: Object.freeze({ label: "Za Dziupaki" }),
  walka: Object.freeze({ label: "Nagroda z wypraw" }),
  wypluffki: Object.freeze({ label: "Z Sowiego Butiku (Wypluffki)" }),
  wedrowiec: Object.freeze({ label: "Od wędrownych kupców" }),
  przyjazn: Object.freeze({ label: "Nagroda za przyjaźń" }),
  // Las za farmą (etap L5): Lampka z ćmami za cały Album ciem.
  las: Object.freeze({ label: "Nagroda z Lasu za farmą" }),
});

/** Skąd jest ozdoba `key`: "dziupaki" (domyślnie), "walka", "wypluffki", "wedrowiec", "przyjazn" albo "las". */
export const decorSource = (key) => DECOR[key]?.source || "dziupaki";

// Nagrody z wypraw (F13): rodzaj nagrody → ozdoby w kolejności zdobywania (pierwsza — ta, którą widać od razu na
// farmie). Każda ozdoba „walka” jest tu dokładnie raz (test farma-ozdoby).
export const DECOR_REWARDS = Object.freeze({
  boss: Object.freeze(["latarenki:cmy", "dywan:ksiezycowy", "plac:posag"]),
  zagadka: Object.freeze(["lampa:krysztal", "tapeta:krysztalki", "rama:zlota"]),
  kozka: Object.freeze(["plac:wagonik"]),
  rekord: Object.freeze(["plot:krysztalowy", "donice:krysztaly"]),
});

/** Podpowiedź w Gniazdku, jak zdobyć ozdobę z wypraw („Nagroda: pokonaj Ćmę Księżycową”). */
export function rewardHint(key) {
  if (["przyjazn", "wedrowiec", "las"].includes(DECOR[key]?.source)) return DECOR[key].hint || "";
  const reward = DECOR[key]?.reward;
  if (!reward) return "";
  if (reward.from === "boss") return "pokonaj Ćmę Księżycową";
  if (reward.from === "zagadka") return "otwórz skrzynię-zagadkę";
  if (reward.from === "kozka") return "uratuj kózkę przed pająkami";
  if (reward.from === "rekord") return `zejdź na ${reward.depth}. poziom wypraw`;
  return "";
}

// Ozdoby z Sowiego Butiku: identyfikator rzeczy w Butiku → klucz ozdoby.
export const DECOR_BUTIK = Object.freeze(
  Object.fromEntries(
    Object.entries(DECOR)
      .filter(([, info]) => info.butik)
      .map(([key, info]) => [info.butik, key]),
  ),
);
export const DECOR_SLOTS = Object.freeze([
  "spanie",
  "tapeta",
  "dywan",
  "lampa",
  "dach",
  "sciezka",
  "latarenki",
  "wiatraczki",
  "budka",
  // F12:
  "plot",
  "skrzynka",
  "lawka",
  "karmnik",
  "plac",
  "hustawka",
  "girlanda",
  "rabatka",
  "wycieraczka",
  "choragiewki",
  // P4b-2b — złota konewka od Poli (przy studni):
  "konewka",
  // P5b-2 — ozdoby wędrownych kupców w nowych miejscach: wiatrowskaz na dachu domu (farma), słoiki miodu na parapecie
  // i globus na skrzyni (chatka):
  "wiatrowskaz",
  "sloiki",
  "globus",
  // P5c-2 — wyjątkowe ozdoby gości za 10 kwiatków: wózek Kreta (farma, przy drzewach na dole), złoty ul (przy płocie),
  // balon (nad lasem), pozytywka (prawy koniec parapetu chatki), gniazdo sroki (na drzewie przy szklarni):
  "wozek-kreta",
  "ul",
  "balon",
  "pozytywka",
  "gniazdo",
  "rama",
  "lampki",
  "podloga",
  "tabliczka",
  "zegar",
  "donice",
  "choragiewki-miasto",
  "lawka-port",
  "latarnie",
]);

// Gdzie widać ozdobę (grupy w Przytulnym Gniazdku, komunikat po zakupie): dom, farma, szklarnia, Sowiogród.
export const DECOR_PLACES = Object.freeze({
  dom: "W domu",
  farma: "Na farmie",
  szklarnia: "W szklarni",
  miasto: "W Sowiogrodzie",
});

const QUALITY_STARS = ["", "", " ★★", " ★★★"];

/** Opis przedmiotu z klucza: { key, kind, id, quality, name, plant? }. */
export function itemInfo(key) {
  const [kind, id, level] = String(key).split(":");
  if (kind === "nasiona" || kind === "sadzonka" || kind === "plon") {
    const entry = plantById(id);
    if (!entry) return { key, kind, id, quality: 1, name: key };
    const quality = kind === "plon" ? Math.max(1, Math.min(3, Number(level) || 1)) : 1;
    let name = entry.name;
    // Roślinki-zwierzątka (etap 4, Z1): klucz `nasiona:<id>` (siew jak nasion), ale w grze to sadzonka; plon — składnik
    // pod własną nazwą („Mleko”, „Jajko”…).
    if (kind === "nasiona") name = `${entry.category === "zagroda" ? "Sadzonka" : "Nasiona"}: ${entry.name}`;
    else if (kind === "sadzonka") name = `Sadzonka: ${entry.name}`;
    else if (entry.place === "dom") name = `Kwiat: ${entry.name}`;
    else if (entry.category === "zagroda") name = entry.product;
    return { key, kind, id, quality, name: `${name}${QUALITY_STARS[quality]}`, plant: entry };
  }
  // Kuchnia (etap 4, KU1): dania z jakością jak plony (`danie:<przepis>[:2|:3]`) i składniki ze sklepu (`kuchnia:<id>`).
  if (kind === "danie") {
    const entry = recipeById(id);
    if (!entry) return { key, kind, id, quality: 1, name: key };
    const quality = Math.max(1, Math.min(3, Number(level) || 1));
    return { key, kind, id, quality, name: `${entry.name}${QUALITY_STARS[quality]}`, recipe: entry };
  }
  if (kind === "kuchnia") return { key, kind, id, quality: 1, name: STAPLES[key]?.name || key, staple: true };
  if (kind === "nawoz") return { key, kind, id, quality: 1, name: FERTILIZERS[id]?.name || key };
  // Mrozy (Analiza 14, M1): Słomiany kapturek — okrycie rośliny na zimę.
  if (kind === "okrycie") return { key, kind, id, quality: 1, name: key === COVER.key ? COVER.name : key };
  if (kind === "zraszacz") return { key, kind, id, quality: 1, level: Number(id), name: SPRINKLERS[id]?.name || key };
  if (kind === "strach") return { key, kind, id, quality: 1, level: Number(id), name: SCARECROWS[id]?.name || key };
  if (SPECIALS[kind]) return { key, kind, id: kind, quality: 1, name: SPECIALS[kind].name };
  if (MINE_ITEMS[key]) return { key, kind, id, quality: 1, name: MINE_ITEMS[key].name, mine: true };
  if (kind === "skamienialosc") return { key, kind, id, quality: 1, name: FOSSILS[id]?.name || key };
  return { key, kind, id, quality: 1, name: key };
}

/** Mnożnik ceny jakości plonu. */
export const qualityMultiplier = (quality) => QUALITY.multiplier[Math.max(1, Math.min(3, quality || 1))];

/** Czy przedmiot to plon (do „Sprzedaj wszystkie plony”, „Odłóż wszystkie plony”) — bez sadzonek. */
export const isCrop = (key) => String(key).startsWith("plon:");

/**
 * Czy przedmiot to składnik z Zagrody (etap 4, Z1): plon roślinki-zwierzątka (`plon:krowka`, `plon:kurka:2`…).
 * „Sprzedaj wszystkie plony” go pomija (zostaje na gotowanie).
 */
export const isAnimalGoods = (key) => {
  const info = itemInfo(key);
  return info.kind === "plon" && info.plant?.category === "zagroda";
};

// Rodzaje przedmiotów z jakością w kluczu (`<rodzaj>:<id>:<jakość 2–3>`): plony i dania z kuchni (etap 4, KU1).
export const QUALITY_KINDS = Object.freeze(["plon", "danie"]);

/** Czy klucz przedmiotu może mieć jakość („plon:…”, „danie:…”). */
export const hasQuality = (key) => QUALITY_KINDS.includes(String(key).split(":")[0]);

/** Czy przedmiot to danie z kuchni. */
export const isDish = (key) => String(key).startsWith("danie:");
