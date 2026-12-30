// Sowia Farma — stałe gry (Analiza 8): identyfikator, kalendarz i pory roku, miejsca uprawy, jakość plonów, limity
// szkodników, plecak i skrzynia, flagi funkcji (walka i mrozy wyłączone) i komunikaty powodów, dla których czynność
// się nie udała. Identyfikatory (pory roku, miejsca, powody) są na zawsze (zapis gry) — nowe tylko dopisujemy.

export const GAME_ID = "farma";
export const SAVE_VERSION = 1;

// Kalendarz (rozdz. 5.5): 4 pory roku po 28 dni, rok = 112 dni gry. Dzień 1 = 1. dzień wiosny. Uwaga użytkownika
// z 2026-12-02: „Pora roku mają 2x dłużej.” (wcześniej po 14 dni, rok = 56 dni).
export const SEASONS = Object.freeze(["wiosna", "lato", "jesien", "zima"]);
export const SEASON_NAMES = Object.freeze({ wiosna: "Wiosna", lato: "Lato", jesien: "Jesień", zima: "Zima" });
export const SEASON_DAYS = 28;
export const YEAR_DAYS = SEASON_DAYS * SEASONS.length;

/** Pora roku dnia `day` (1, 2, …). */
export function seasonOf(day) {
  const index = Math.floor((Math.max(1, Math.floor(day)) - 1) / SEASON_DAYS) % SEASONS.length;
  return SEASONS[index];
}

/** Dzień pory roku (1–28) i rok (1, 2, …) dnia `day`. */
export function calendarOf(day) {
  const value = Math.max(1, Math.floor(day)) - 1;
  return {
    season: seasonOf(day),
    seasonDay: (value % SEASON_DAYS) + 1,
    year: Math.floor(value / YEAR_DAYS) + 1,
  };
}

// Festyn raz na porę roku (rozdz. 5.5, 9.3): w dzień festynu zawsze ładna pogoda. Sam festyn — etap F8.
export const FESTIVAL_DAY = 10;
export const FESTIVALS = Object.freeze({
  wiosna: "Święto Kwiatów",
  lato: "Festyn Humbaka",
  jesien: "Festyn Dyni",
  zima: "Zimowy Jarmark",
});

// Miejsca uprawy (rozdz. 8.2). `grid` — siatka kafelków (pole, ogród, szklarnia), `slots` — nazwane miejsca
// (dom: parapety, półki, donice; palmiarnia; akwarium-staw). `accepts` — jakie rośliny (pole `place` w katalogu)
// można tu posadzić. `seasonal` — pory roku obowiązują (rośliny poza swoją porą „zasypiają”), `rain` — deszcz
// podlewa, `pests` — szkodniki, które tu przychodzą, `hoe` — trzeba przekopać trawę motyką, `waterDays` — na ile
// nocy starcza jedno podlanie (doniczki w domu co 2–3 dni), `alwaysWet` — zawsze mokro (staw), `grow: "up"` — siatka
// rośnie w górę od ścieżki (dolny rząd stoi w miejscu, nowe rzędy dochodzą u góry — pole i ogród na mapie farmy).
export const AREAS = Object.freeze({
  pole: {
    name: "Pole",
    kind: "grid",
    accepts: Object.freeze(["pole"]),
    seasonal: true,
    rain: true,
    sprinklers: true,
    pests: Object.freeze(["pigeon", "boar"]),
    hoe: true,
    waterDays: 1,
    grow: "up",
  },
  ogrod: {
    name: "Ogród kwiatowy",
    kind: "grid",
    accepts: Object.freeze(["ogrod"]),
    seasonal: true,
    rain: true,
    sprinklers: true,
    pests: Object.freeze(["pigeon"]),
    hoe: true,
    waterDays: 1,
    grow: "up",
  },
  szklarnia: {
    name: "Szklarnia",
    kind: "grid",
    accepts: Object.freeze(["pole", "ogrod", "szklarnia"]),
    seasonal: false,
    rain: false,
    sprinklers: true,
    pests: Object.freeze([]),
    hoe: false,
    waterDays: 1,
  },
  palmiarnia: {
    name: "Palmiarnia",
    kind: "slots",
    accepts: Object.freeze(["palma"]),
    seasonal: false,
    rain: false,
    sprinklers: false,
    pests: Object.freeze([]),
    hoe: false,
    waterDays: 1,
  },
  staw: {
    name: "Akwarium-staw",
    kind: "slots",
    accepts: Object.freeze(["staw"]),
    seasonal: false,
    rain: false,
    sprinklers: false,
    pests: Object.freeze([]),
    hoe: false,
    waterDays: 1,
    alwaysWet: true,
  },
  dom: {
    name: "Dom",
    kind: "slots",
    accepts: Object.freeze(["dom"]),
    seasonal: false,
    rain: false,
    sprinklers: false,
    pests: Object.freeze([]),
    hoe: false,
    waterDays: 3,
  },
  // Etap 4 (Z1, Analiza 11): Zagroda z roślinami-zwierzątkami — ogrodzona siatka w prawym dolnym rogu farmy (2 rzędy
  // miejsc: 2 × 2 → 4 × 2 → 6 × 2). Pod gołym niebem (deszcz podlewa), bez motyki, zraszaczy, strachów i szkodników.
  // `pen` — zasady Zagrody (PEN niżej): pogłaskanie zamiast nawozu, korytko od poziomu 2, zimą sen bez ciepłej wiaty.
  zagroda: {
    name: "Zagroda",
    kind: "grid",
    accepts: Object.freeze(["zagroda"]),
    seasonal: false,
    rain: true,
    sprinklers: false,
    pests: Object.freeze([]),
    hoe: false,
    waterDays: 1,
    pen: true,
  },
});
export const AREA_IDS = Object.freeze(Object.keys(AREAS));

// Widoczne etapy wzrostu (rozdz. 8.1): 0 — nasionko, 1–3 — rośnie, 4 — gotowa do zbioru.
export const STAGES = 5;

// Jakość plonów (rozdz. 8.5): ★ zwykła, ★★ srebrna (+25%), ★★★ złota (+50%). Szansa bez nawozu tylko przy podlewaniu
// każdego dnia bez przerwy; nawozy jakości dodają swoje (Wypluffkowy dokładnie jak Złoty — Analiza 7b, decyzja 9).
export const QUALITY = Object.freeze({
  names: Object.freeze(["", "zwykła", "srebrna", "złota"]),
  multiplier: Object.freeze([1, 1, 1.25, 1.5]),
  perfect: Object.freeze({ silver: 0.15, gold: 0.03 }),
  bees: Object.freeze({ silver: 0.05, gold: 0.02 }),
});

// Zagroda (etap 4, Z1 — Analiza 11, rozdz. 4.2): korytko z poziomu `trough` podlewa roślinki co rano, ciepła wiata
// z poziomu `winter` — rosną także zimą (wcześniej zimą śpią: nie rosną, ale nie więdną). Jakość składnika (bez nawozu
// i trzmieli): `base` — podlewana każdego dnia od ostatniego zbioru, `pet` — dodatek, gdy pogłaskana każdego dnia
// (pomiędzy — proporcjonalnie do pogłaskanych dni): 10% / 2% bez głaskania, 30% / 10% z głaskaniem codziennie.
export const PEN = Object.freeze({
  trough: 2,
  winter: 3,
  base: Object.freeze({ silver: 0.1, gold: 0.02 }),
  pet: Object.freeze({ silver: 0.2, gold: 0.08 }),
});

// Pogoda podlewa pole i ogród (deszcz, burza, a zimą śnieg — rozdz. 9.1).
export const WATERING_WEATHER = Object.freeze(["deszcz", "burza", "snieg"]);

// Szkodniki (rozdz. 10.4): najwyżej 3 gołębie dziennie, najwyżej 2 grządki szkody na noc (gołębie i dziki osobno);
// gołębie dopiero od 3. dnia (samouczek), pierwsze dziki ok. 8.–12. dnia; dzik cofa roślinę o 1 etap.
export const PESTS = Object.freeze({
  pigeonsPerDay: 3,
  pigeonDamage: 2,
  boarDamage: 2,
  pigeonsFromDay: 3,
  firstBoarsIn: 9,
  featherChance: 0.3,
  truffleChance: 0.25,
});

// Plecak i skrzynia (rozdz. 12): stos do 99 sztuk; plecak 12 → 18 → 24 → 36 → 48 → 64 → 80 miejsc, skrzynia 36 → 72 →
// 120 → 200 → 300 (od 2026-12-30, prośba gracza K35: wcześniej plecak kończył się na 36, a skrzynia na 72);
// „prawie pełny” przy 2 wolnych miejscach; pasek: 6 miejsc na przedmioty, 8 po „Szerokim pasku”.
export const STACK = 99;
export const BAG_SIZES = Object.freeze([12, 18, 24, 36, 48, 64, 80]);
export const CHEST_SIZES = Object.freeze([36, 72, 120, 200, 300]);
export const BAG_WARN_FREE = 2;

// Przytulność domu (rozdz. 8.6): etapy roślin domowych + ozdoby; progi dają drobne nagrody (etap F8).
export const COZY_THRESHOLDS = Object.freeze([10, 25, 45, 70]);

// Ranga Miasteczka (rozdz. 11.2): serduszka za zamówienia z tablicy → ranga 0–5 (nowe sklepy i nasiona).
export const RANK_HEARTS = Object.freeze([0, 3, 8, 15, 25, 40]);
export const ORDERS_ON_BOARD = Object.freeze([2, 3, 3, 3, 4, 4]);

// Ceny (rozdz. 14): hit dnia w porcie +50%, codzienne wahanie ±10%, tęcza +20% w porcie, kwiaciarnia płaci za kwiaty
// i sadzonki +20%, nagroda za zamówienie — 1,6 × wartość.
export const PRICES = Object.freeze({
  hit: 1.5,
  swing: 0.1,
  rainbow: 1.2,
  florist: 1.2,
  order: 1.6,
});

// Bez pułapki (rozdz. 14): mniej niż tyle Dziupaków, nic nie rośnie i nie ma czego sprzedać → 5 nasion od Klementyny.
export const NO_TRAP = Object.freeze({ money: 10, seeds: 5 });

// Start (rozdz. 8.4): 50 Dziupaków i prezent wujka — 15 nasion rzodkiewki; na parapecie Monstera wujka.
export const START = Object.freeze({ money: 50, gift: Object.freeze({ "nasiona:rzodkiewka": 15 }), plant: "monstera" });

// Flagi funkcji (rozdz. 5.5 i 10.5): walka wyłączona (furtka na przyszłość); mrozy włączone od Analizy 14 (M1,
// 2026-12-21) — i tak działają dopiero po liście Wujka z ostrzeżeniem (sim/frost.js, `frostArmed`).
export const FEATURES = Object.freeze({ combat: false, frost: true });

// Powody, dla których czynność się nie udała — krótkie dymki po polsku (rozdz. 6.4: 1–2 zdania).
export const REASONS = Object.freeze({
  "brak-miejsca": "Tu nic nie urośnie.",
  zajete: "Tu już coś rośnie.",
  "nie-przekopane": "Najpierw przekop ziemię motyką.",
  "nie-tu": "Ta roślina nie rośnie w tym miejscu.",
  "nie-ta-pora": "To nie jej pora roku — posiej ją w szklarni.",
  "brak-nasion": "Nie masz tych nasion.",
  "pusta-konewka": "Konewka pusta! Napełnij ją przy studni.",
  "nic-do-podlania": "Tu nie ma czego podlać.",
  "juz-mokre": "Ziemia jest już mokra.",
  "nie-gotowa": "Jeszcze nie dojrzała.",
  "nic-do-zbioru": "Tu nie ma czego zebrać.",
  pelny: "Plecak pełny! Sprzedaj plony albo odłóż je do skrzyni.",
  "nic-do-przekopania": "Tu nie trzeba kopać.",
  "jest-nawoz": "Na grządce jest już nawóz.",
  "za-pozno-na-nawoz": "Nawóz daje się przed siewem albo zaraz po nim.",
  "brak-przedmiotu": "Nie masz tego przy sobie.",
  "za-malo-dziupakow": "Za mało Dziupaków.",
  "brak-plonow": "Brakuje plonów do zapłaty.",
  "brak-dania": "Brakuje dania w plecaku — ugotuj je w Kuchni w domu.",
  // Zagroda (etap 4, Z1).
  "juz-poglaskana": "Już dziś pogłaskana — jutro znowu!",
  "nie-do-glaskania": "Głaskanie lubią roślinki-zwierzątka z Zagrody.",
  "bez-nawozu": "W Zagrodzie nawóz nie jest potrzebny — roślinki wolą pogłaskanie.",
  // Mrozy (Analiza 14, M1): Słomiany kapturek.
  "kapturek-gdzie": "Kapturek zakłada się na roślinę na polu albo w ogrodzie.",
  "kapturek-zbedny": "Ta roślina przetrwa zimę bez kapturka.",
  "jest-kapturek": "Ta roślina ma już kapturek.",
  "juz-jest": "To już masz.",
  "w-drodze": "To już się robi — będzie gotowe rano.",
  zablokowane: "Jeszcze niedostępne.",
  "nie-ma-szkodnika": "Tu nikogo nie ma.",
  "skrzynia-pelna": "Skrzynia pełna.",
  nagroda: "To prezent na zawsze. Nie da się go wyrzucić.",
  "brak-skrzynki": "Najpierw postaw skrzynkę sprzedaży (Warsztat).",
  "nie-na-sprzedaz": "Tego tu nie kupią.",
  "nieznane-zamowienie": "Nie ma takiego zamówienia.",
  // Prośby przyjaciół (etap 3, P4a).
  "brak-rzeczy": "Jeszcze masz za mało — zbierz resztę i wróć do tablicy.",
  "brak-prosby": "Tej prośby już nie ma na tablicy.",
  "nie-dzis": "Dziś nie ma festynu — jest raz na porę roku, 10. dnia.",
  // Kopalnia (Analiza 9, etap K1).
  "kopalnia-zamknieta": "Kopalnia jest jeszcze zamknięta — Wujek Roman napisze, kiedy można.",
  "w-wyprawie": "Najpierw wróć na powierzchnię.",
  "juz-dzis": "Lampy w kopalni ładują się do rana — następna wyprawa jutro.",
  "nie-klasa": "Najpierw wybierz klasę.",
  "zly-slot": "To tu nie pasuje.",
  "inna-klasa": "Ta klasa tego nie użyje.",
  "brak-wyprawy": "Nie ma wyprawy w toku.",
  "nic-tu-nie-ma": "Tu nic nie ma.",
  "za-twardy": "Za twardy kamień — ulepsz kilof w Kuźni.",
  "zla-kolejnosc": "Nie ta kolejność — spójrz jeszcze raz na rysunek na ścianie.",
  "pelne-serduszka": "Serduszka są pełne.",
  wyprzedane: "Kret Wiesław nie ma już tego na wózku.",
  "miejsce-zamkniete": "Tam jeszcze nie można — najpierw rekord głębokości w kopalni (na drogowskazie).",
  // Klasy premium i Abordaż (rozdz. 6.5).
  "klasa-w-butiku": "Ta klasa jest w Sowim Butiku — wyprawy z nią kupisz za Wypluffki.",
  "bez-skrzynek": "Abordaż: na tym poziomie nie ma już skrzynek.",
  // Kuźnia Kozy Bogny (etap K6).
  "kuznia-zamknieta": "Kuźnia otworzy się razem z kopalnią.",
  "brak-rudy": "Za mało rudy albo kryształów — wykopiesz je w kopalni.",
  // Bronie na wyprawę za Dziupaki (punkt 6.13).
  "bronie-zamkniete": "Bronie na wyprawę Bogna pokaże, gdy wykujesz u niej pierwszą broń.",
  "uzycia-pelne": "Tej broni masz już pełny zapas użyć — najpierw część zużyj w kopalni.",
  // Las za farmą (Analiza 13, etap L1).
  chochlik: "Chochlik przykleił tu kartkę — najpierw go przegoń (stuknij chochlika).",
  "stos-pilnowany": "Stosu maili pilnują chochliki — najpierw je przegoń.",
  "brak-stosu": "Tu nie ma stosu maili.",
  "polana-zamknieta": "Ścieżkę na tę polanę zastawia stos zaległych maili.",
  "juz-nakarmione": "Dziki są już dziś najedzone. Chrrr…",
  "brak-zoledzi": "Potrzebujesz 3 żołędzi — jesienią leżą w runie, a cały rok są w Ciemnym Lesie.",
  "juz-wisi": "Latarenka już wisi — ćmy przylecą w nocy.",
  "brak-kozki": "Tu tylko szyszki i liście.",
  // Rozbudowa za zadaniem (Analiza 12, etap R1).
  zadanie: "Najpierw zadanie od Puchacza Bartka — zajrzyj na tabliczkę „Powiększ” (przy polu albo w szklarni).",
  "juz-oddane": "Tego Bartek ma już dość.",
  "bez-zadania": "Do tego zadania to się nie przyda.",
});

// Tekst dla gracza do kodu powodu odmowy akcji (nieznany — „Nie da się.”).
export const reasonText = (code) => REASONS[code] || "Nie da się.";

/** Polska liczba mnoga: 1 → forms[0], 2–4 (bez 12–14) → forms[1], inaczej forms[2]. */
export function plural(count, forms) {
  const n = Math.abs(Math.floor(Number(count) || 0));
  if (n === 1) return forms[0];
  const tens = n % 100;
  const units = n % 10;
  if (units >= 2 && units <= 4 && (tens < 12 || tens > 14)) return forms[1];
  return forms[2];
}

export const DZIUPAKI_FORMS = Object.freeze(["Dziupak", "Dziupaki", "Dziupaków"]);

/** „1 240 Dziupaków” — liczba z odstępami tysięcy i poprawną formą. */
export function dziupaki(amount) {
  const value = Math.floor(Number(amount) || 0);
  return `${new Intl.NumberFormat("pl-PL").format(value)} ${plural(value, DZIUPAKI_FORMS)}`;
}

/** Użycia broni za Dziupaki (punkt 6.13): „1 użycie”, „3 użycia”, „40 użyć”. */
export const usesText = (count) => `${count} ${plural(count, ["użycie", "użycia", "użyć"])}`;

// Muzyka według miejsca (etap F8, Analiza 8 rozdz. 16.5): dzień na farmie, cichy dom (i szklarnia), wesoły Sowiogród.
export const SCENE_MUSIC = Object.freeze({
  farma: "farma",
  dom: "farma-dom",
  szklarnia: "farma-dom",
  miasto: "farma-miasteczko",
  // Etap 4 (PR3): Pralnia pod Bąbelkiem — wesoły motyw z „bąbelkowymi” dźwiękami (scripts/make-audio.mjs).
  pralnia: "farma-pralnia",
  // Przychodnia „Anty-Bul” (2026-12-23) — cicho jak w domu.
  przychodnia: "farma-dom",
});
// Muzyka kopalni (etap K7, Analiza 9 rozdz. 9): Przedsionek przy ognisku, zwiedzanie poziomu, walka (szkodniki gonią
// Sówkę albo trwa obrona kózki — `fightMood` w sim/combat.js) i boss na arenie. Ta sama w kopalni, Ciemnym Lesie,
// Górskiej Grocie i Lochach. Przejście między nastrojami — przenikanie `MINE_MUSIC_FADE` s; z walki do zwiedzania
// dopiero po `MINE_MUSIC_CALM` s spokoju (bez skakania muzyki, gdy szkodnik na chwilę zgubi Sówkę).
export const MINE_MUSIC = Object.freeze({
  przedsionek: "farma-przedsionek",
  spokoj: "farma-kopalnia",
  walka: "farma-walka",
  boss: "farma-boss",
});
export const MINE_MUSIC_CALM = 3;
export const MINE_MUSIC_FADE = 1.2;
// Odgłosy kopalni (K7) — wczytywane przy pierwszym wejściu do kopalni (nie przy starcie gry: farma ładuje się szybciej).
export const MINE_SOUNDS = Object.freeze([
  "kilof",
  "kamien",
  "krysztal",
  "drewno",
  "machniecie",
  "gwiazdka",
  "puf",
  "szelest",
  "tupot",
  "au",
  "lyk",
  "swist",
  "boss-faza",
  "umiejetnosc",
  "drabina",
  "skrzynka",
  "boss-wygrana",
  "omdlenie",
  "powierzchnia",
  "koza-meee",
]);
export const GAME_SOUNDS = Object.freeze([
  "klik",
  "hu-hu",
  "zakup",
  "dzwonek",
  "lisc",
  "lisc-zloty",
  "humbak-plusk",
  "polaczenie",
  "rekord",
  "przekop",
  "siew",
  "zbior",
  "gruchanie",
  "chrumkanie",
  "ziewniecie",
  "kolysanka",
  "deszcz",
  // Zagroda (etap 4, Z2): pogłaskanie i głosy roślinek-zwierzątek przy zbiorze.
  "glaskanie",
  "muu",
  "koko",
  "bee",
  "kwa",
  // Pralnia pod Bąbelkiem (etap 4, PR7): bąbelki prania, szum bębna suszarki, „psss” żelazka, tykanie sowy-robota,
  // „fiu” porwanej skarpetki.
  "babelki",
  "beben",
  "psss",
  "tykanie",
  "fiu",
]);
