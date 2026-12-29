// Sowia Farma — przyjaciele z Sowiogrodu (etap 3, Analiza 9, rozdz. 10): kto, gdzie stoi, urodziny, co lubi, podpowiedzi
// w dymkach i nagrody za progi przyjaźni. Katalog tylko rośnie; identyfikatory osób i nagród się nie zmieniają, bo są
// w zapisie (`state.friends`). Od P5 `FRIENDS` zawiera też wędrownych gości (data/visitors.js, `visitor: true`):
// `FRIEND_IDS` — 12 mieszkańców (urodziny, spadek, prośby, odwiedziny na farmie), `VISITOR_IDS` — 5 gości,
// `PEOPLE_IDS` — wszyscy (nagrody, listki, podsumowanie).
//
// Przyjaźń: 0–10 kwiatków, kwiatek rośnie płatek po płatku (PETALS_PER_FLOWER). Płatki (decyzja 1, rozdz. 10.2):
// rozmowa +1 (raz dziennie), prezent ulubiony +3 / lubiany +2 / zwykły +1 / nielubiany 0 (raz dziennie), jakość ★★ albo
// ★★★ +1 (poza nielubianym), urodziny — prezent ×2, zamówienie z tablicy od tej osoby +1, festyn — gospodarz +3.
// Kwiatki nigdy nie maleją.
//
// Listy rzeczy (`loved`, `liked`, `disliked`) to „wybieracze”:
// - klucz przedmiotu bez jakości: "plon:salata", "sadzonka:koziLisc", "ruda:miedz", "trufla";
// - cały rodzaj łupów: "ruda:*", "krysztal:*", "grzyb:*", "zamek:*", "ziele:*";
// - kategoria plonu: "kategoria:warzywo" | "kategoria:owoc" | "kategoria:kwiat" | "kategoria:egzotyczna";
// - miejsce uprawy plonu: "miejsce:ogrod" (kwiaty cięte), "miejsce:dom" (kwiaty roślin domowych).
// Klucze rzeczy, których jeszcze nie ma w grze (np. dania z kuchni z etapu 4), wolno wpisać — po prostu nigdy nie
// pasują (furtka, rozdz. 10.8).
//
// NIESPODZIANKA (tylko w dokumentacji technicznej, nigdy w README ani w tekstach dla gracza): Klementyna i Bogna
// uwielbiają Koziego kalafiora i kozie odmiany z etapu M3 (Analiza 14) — `secret` ma pierwszeństwo przed resztą listy
// i ma własne dymki (`secretLines` — osobny dla każdej kozie rośliny, `secretLine` — zapasowy).

import { VISITORS, VISITOR_GENITIVE, VISITOR_IDS, VISITOR_REWARD_TEXT, VISITOR_UNIQUE_REWARDS } from "./visitors.js";

export { VISITORS, VISITOR_IDS };

export const PETALS_PER_FLOWER = 5;
export const MAX_FLOWERS = 10;
export const MAX_PETALS = PETALS_PER_FLOWER * MAX_FLOWERS;
// Progi nagród (kwiatki). Każdy próg to też listek do Sowiego Drzewka (rozdz. 10.6).
export const THRESHOLDS = Object.freeze([2, 4, 6, 8, 10]);
export const PETALS = Object.freeze({
  talk: 1,
  loved: 3,
  liked: 2,
  neutral: 1,
  disliked: 0,
  quality: 1,
  order: 1,
  festival: 3,
});
export const BIRTHDAY_MULTIPLIER = 2;
// Spadek przyjaźni (etap P4c, Analiza 9, rozdz. 10.2a): przez `calm` dni po prezencie nic nie maleje, potem
// −`petals` płatek każdego ranka (do 0 i do prezentu); po `warn` dniach bez prezentu — „tęskni za prezentem”.
export const DECAY = Object.freeze({ calm: 7, petals: 1, warn: 5 });
// Odwiedziny na farmie (etap P4b, nagroda za 8 kwiatków, Analiza 9 rozdz. 10.4): każdy ma stały „dzień tygodnia”
// (dzień gry % 7 — gra nie nazywa dni tygodnia), najwyżej dwie osoby jednego dnia. Rano gość stoi przy ścieżce farmy
// (można porozmawiać i dać prezent) i pomaga (`help` z nagrody za 8). Henio nie wychodzi z wody — przysyła mewę.
// Dzień 3 jest wolny: festyn (10. dzień pory roku po 28 dni) wypada zawsze w ten „dzień tygodnia”, a w festyn nikt nie
// przychodzi (wszyscy są w Sowiogrodzie) — tak nikt nie traci odwiedzin.
export const VISIT_WEEKDAY = Object.freeze({
  klementyna: 1,
  henio: 2,
  pola: 4,
  bartek: 5,
  flora: 6,
  ola: 0,
  bogna: 2,
  sprezynka: 0,
  tarcza: 1,
  magnes: 2,
  turbo: 4,
  podwajaczka: 5,
});
// Pomoc gości: `seeds` — nasiona od Klementyny, `tea` — herbatki od Bogny (Skrzynia górnicza), `grass` — kafelki trawy
// na polu, które kózka wyskubie na grządki, `fence` — o ile dni później przyjdą dziki po naprawie płotu przez Bartka
// (gdy dziś ich nie ma), `gull` — o ile procent więcej płaci Henio w porcie w dzień mewy.
export const VISIT = Object.freeze({ seeds: 5, tea: 2, grass: 4, fence: 2, gull: 10 });
// Wyjątkowe nagrody za 10 kwiatków (etap P4b-2, Analiza 9 rozdz. 10.4): te z `UNIQUE_READY` przychodzą listem rano,
// pozostałe czekają „z zaległością” w `rewardsDue`, aż zostaną dopisane do gry (nic nie ginie). Pomoc (kózka-pomocnica,
// wózek) działa, póki przyjaciel ma 10 kwiatków (spadek — P4c); rzeczy (Kowadełko) zostają na zawsze.
export const UNIQUE_READY = Object.freeze([
  "kozka-pomocnica",
  "wozek",
  "kowadelko",
  // P4b-2b — ozdoby:
  "zlota-konewka",
  "hamak-chmurka",
  "dzwoneczek-sprezynka",
  "dzwoneczek-tarcza",
  "dzwoneczek-magnes",
  "dzwoneczek-turbo",
  "dzwoneczek-podwajaczka",
  // P4b-2c — rośliny:
  "rejs",
  "krysztalowy-kwiat",
  // P5c-2 — ozdoby wędrownych gości:
  "wieslaw-wozek",
  "bazyli-ul",
  "aurora-balon",
  "fryderyk-pozytywka",
  "gabrysia-gniazdo",
]);
// Kózka-pomocnica (nagroda Klementyny): co rano zbiera dojrzałe plony z najwyżej `beds` grządek pola do skrzyni w domu.
export const HELPER_GOAT = Object.freeze({ beds: 6 });
// Rzeczy z wyjątkowych nagród — do Skrzyni górniczej (Kowadełko: amulet +1 do obrażeń, data/mine.js).
export const UNIQUE_ITEMS = Object.freeze({ kowadelko: Object.freeze({ "amulet:kowadelko": 1 }) });
// Rośliny z wyjątkowych nagród (P4b-2c) — do plecaka (pełny — do skrzyni w domu): 3 nasiona Kokosowej palemki
// z rejsu Henia (palmiarnia) i sadzonka Kryształowego kwiatu od Flory (doniczka w domu). Tylko w tych listach.
export const UNIQUE_PLANTS = Object.freeze({
  rejs: Object.freeze({ "nasiona:kokosowaPalemka": 3 }),
  "krysztalowy-kwiat": Object.freeze({ "sadzonka:krysztalowyKwiat": 1 }),
});
// Ozdoby z wyjątkowych nagród (P4b-2b) — klucze DECOR (data/items.js). Z listem trafiają do posiadanych ozdób;
// złota konewka od razu stoi przy studni (gdy miejsce jest puste), Hamak-chmurkę wybiera się przy spaniu.
export const UNIQUE_DECOR = Object.freeze({
  "zlota-konewka": "konewka:zlota",
  "hamak-chmurka": "spanie:hamak-chmurka",
  // P5c-2 — wędrowni goście (stoją od razu, gdy miejsce puste):
  "wieslaw-wozek": "wozek-kreta:krysztaly",
  "bazyli-ul": "ul:zloty",
  "aurora-balon": "balon:aurora",
  "fryderyk-pozytywka": "pozytywka:sowka",
  "gabrysia-gniazdo": "gniazdo:sroki",
});
// Dzwoneczki kózek (P4b-2b): kolor jak dodatek kózki (Sowi Butik — sprężynka, tarcza, magnes, turbo, podwajaczka).
// Wiszą girlandą pod okapem domu na farmie, w kolejności kózek z katalogu (GOAT_IDS); zostają na zawsze.
export const GOAT_BELLS = Object.freeze({
  "dzwoneczek-sprezynka": "#f4c542",
  "dzwoneczek-tarcza": "#4d9de0",
  "dzwoneczek-magnes": "#9b6ddb",
  "dzwoneczek-turbo": "#ff9d4d",
  "dzwoneczek-podwajaczka": "#3fae6a",
});
// Rodzaje rzeczy, które można dać w prezencie (pierwsza część klucza). Nie: nasiona, nawozy, zraszacze, strachy,
// narzędzia, składniki ze sklepu (mąka, cukier). Od P5b-1 — "miod", od etapu 4 (KU1) — "danie" (dania z kuchni,
// z jakością jak plony).
export const GIFT_KINDS = Object.freeze([
  "plon",
  "sadzonka",
  "ruda",
  "krysztal",
  "grzyb",
  "pylek",
  "las",
  "ziele",
  "zamek",
  "trufla",
  "piorko",
  // P5b-1: miód z kramu Borsuka Bazylego.
  "miod",
  // Etap 4 (KU1): dania z kuchni.
  "danie",
  // Etap 4 (Z3): kłębek wełny z Wełnianki-owieczki (składniki z Zagrody to plony — rodzaj "plon").
  "welna",
]);
// Dla wszystkich (gdy rzeczy nie ma na liście osoby): trufla, miód (P5b-1) i każde danie z kuchni (etap 4, KU1) —
// lubiane, gołębie piórko — nielubiane. Ulubione danie każdej osoby jest na jej liście `loved`.
export const UNIVERSAL = Object.freeze({
  liked: Object.freeze(["trufla", "miod", "danie:*"]),
  disliked: Object.freeze(["piorko"]),
});

// Prośby przyjaciół (nagroda za 6 kwiatków, rozdz. 10.4; etap P4a): najwyżej jedna wyróżniona karteczka na tablicy
// ogłoszeń; nowa najwcześniej `every` dni po poprzedniej, wisi `days` dni. Prosi o 1–3 sztuki rzeczy z listy ulubionych
// albo lubianych osoby, którą da się teraz zdobyć (plon tej pory roku albo ze szklarni, ruda albo kryształ ze stref
// kopalni, do których Sówka już doszła). Nagroda: `multiplier` × wartość (co najmniej `minReward`, pełne piątki),
// serduszka Rangi i płatki przyjaźni.
export const REQUEST = Object.freeze({
  every: 7,
  days: 7,
  min: 1,
  max: 3,
  multiplier: 2.5,
  minReward: 30,
  hearts: 1,
  petals: 3,
});
// Wartość rud i kryształów do nagrody za prośbę (rud nie kupuje nikt, kryształy Flora kupuje tanio).
export const REQUEST_VALUE = Object.freeze({
  "ruda:miedz": 20,
  "ruda:srebro": 35,
  "ruda:zloto": 60,
  "ruda:teczowa": 120,
  "krysztal:rozowy": 15,
  "krysztal:blekitny": 20,
  "krysztal:kozi": 35,
  "krysztal:ksiezycowy": 55,
});
// Imiona w dopełniaczu („List od Klementyny”, „Prezent dla Poli”); Magnes i Turbo się nie odmieniają. Od P5 — także
// goście (data/visitors.js).
export const FRIEND_GENITIVE = Object.freeze({
  ...VISITOR_GENITIVE,
  klementyna: "Klementyny",
  henio: "Henia",
  pola: "Poli",
  bartek: "Bartka",
  flora: "Flory",
  ola: "Oli",
  bogna: "Bogny",
  sprezynka: "Sprężynki",
  tarcza: "Tarczy",
  magnes: "Magnes",
  turbo: "Turbo",
  podwajaczka: "Podwajaczki",
});

// NIESPODZIANKA (Analiza 14, etap M3 — tylko w dokumentacji technicznej): Klementyna i Bogna uwielbiają Koziego
// kalafiora i sześć kozich odmian, a każda kozia roślina ma własny dymek (`secretLines`, klucz plonu bez jakości).
const GOAT_SECRET_LINES = Object.freeze({
  "plon:koziKalafior": "Ojej, ta kalafiorowa kózka wygląda zupełnie jak moja kuzynka!",
  "plon:koziaRzodkiewka": "Ojej, rzodkiewkowa kózka z różkami z natki — zupełnie jak mój młodszy braciszek!",
  "plon:koziTulipan": "Ojej, kózka w tulipanie! Wygląda jak moja ciocia w odświętnym kapeluszu!",
  "plon:koziaTruskawka": "Ojej, truskawkowa kózka w białe kropeczki — zupełnie jak moja siostrzyczka!",
  "plon:koziSlonecznik": "Ojej, słonecznikowa kózka z płatkową grzywką — jak mój dziadek latem!",
  "plon:koziaDynia": "Ojej, dyniowa kózka z wąsatą bródką — wygląda zupełnie jak mój wujek!",
  "plon:koziaKapusta": "Ojej, kózka w kapuścianej chustce — zupełnie jak moja babcia!",
});
const GOAT_SECRET = Object.freeze(Object.keys(GOAT_SECRET_LINES));

// Wspólne dla pięciu kózek z tablicy zamówień.
const GOAT_LIKED = Object.freeze(["kategoria:warzywo", "sadzonka:koziLisc"]);
// Nagrody kózki za progi 2 / 4 / 6 / 8 / 10 kwiatków (za 10 — wyjątkowa ozdoba `bell`).
const GOAT_REWARDS = (bell) =>
  Object.freeze({
    2: Object.freeze({ kind: "list", items: Object.freeze({ "nawoz:jakosc": 2 }) }),
    4: Object.freeze({ kind: "list", items: Object.freeze({ "nawoz:teczowy": 1 }) }),
    6: Object.freeze({ kind: "prosby" }),
    8: Object.freeze({ kind: "odwiedziny", help: "trawa" }),
    10: Object.freeze({ kind: "wyjatkowa", unique: bell }),
  });

/**
 * Katalog mieszkańców (od P5 `FRIENDS` = mieszkańcy i goście). Pola: `name` (pełne, do księgi), `short` (w dymkach i listach), `species` (rysunek: "koza",
 * "humbak", gatunek sowy z Sowiego Butiku albo "kozka" — kózka z atlasu `kozka-<id>`), `shop` (sklep, przed którym
 * stoi; kózki — null, stoją na ulicy), `place` (do księgi), `birthday` ({ season, day } — nigdy w dzień festynu),
 * `loved` / `liked` / `disliked` (wybieracze), `secret` (niespodzianka; dymki `secretLines` / `secretLine`), `hints` (podpowiedzi w dymkach, jedna dziennie),
 * `lines` (reakcje na prezent), `rewards` (progi 2 / 4 / 6 / 8 / 10 → co dają; identyfikator nagrody to "<id>:<próg>").
 */
const RESIDENTS = Object.freeze({
  klementyna: Object.freeze({
    name: "Koza Klementyna",
    short: "Klementyna",
    species: "koza",
    shop: "kozy",
    place: "Kozi Sklepik",
    birthday: Object.freeze({ season: "lato", day: 7 }),
    // Z3: serek owczy z Wełnianki-owieczki.
    loved: Object.freeze([
      "sadzonka:koziLisc",
      "plon:salata",
      "plon:jarmuz",
      "plon:kozirozek",
      "danie:zupaDyniowa",
      "plon:owieczka",
    ]),
    liked: Object.freeze(["kategoria:warzywo", "plon:truskawka"]),
    disliked: Object.freeze(["sadzonka:kaktus", "plon:chili"]),
    secret: GOAT_SECRET,
    secretLine: GOAT_SECRET_LINES["plon:koziKalafior"],
    secretLines: GOAT_SECRET_LINES,
    hints: Object.freeze([
      "Coś zielonego, chrupiącego, prosto z grządki — to jest dopiero przysmak!",
      "Mam w sklepiku jedną pustą doniczkę… Kozi liść wyglądałby w niej przepięknie.",
      "Zimą najbardziej tęsknię za jarmużem. Kędzierzawy jak moja grzywka!",
    ]),
    lines: Object.freeze({
      loved: "Mee! To moje ulubione! Skąd wiedziałaś?",
      liked: "Pyszności! Dziękuję, Sówko!",
      neutral: "Dziękuję! Postawię to na ladzie.",
      disliked: "Ojej… kłuje. Ale dziękuję za pamięć!",
    }),
    rewards: Object.freeze({
      2: Object.freeze({ kind: "list", items: Object.freeze({ "nawoz:jakosc": 3 }) }),
      4: Object.freeze({ kind: "znizka", shop: "kozy", percent: 10 }),
      6: Object.freeze({ kind: "prosby" }),
      8: Object.freeze({ kind: "odwiedziny", help: "nasiona" }),
      10: Object.freeze({ kind: "wyjatkowa", unique: "kozka-pomocnica" }),
    }),
  }),
  henio: Object.freeze({
    name: "Humbak Henio",
    short: "Henio",
    species: "humbak",
    shop: "targ",
    place: "Targ w porcie",
    birthday: Object.freeze({ season: "lato", day: 21 }),
    loved: Object.freeze([
      "plon:arbuz",
      "plon:ogorek",
      "krysztal:blekitny",
      "plon:humbakowiec",
      "plon:melon",
      "plon:humbaczaTykwa",
      "plon:liliaHumbaczka",
      "danie:salatkaOwocowa",
      // Z3: kacze jajo z Kaczeńczyka.
      "plon:kaczuszka",
    ]),
    liked: Object.freeze([
      "plon:truskawka",
      "plon:zurawina",
      "plon:ananas",
      "plon:pitaja",
      "plon:cytryna",
      "plon:bananowiec",
      "kategoria:owoc",
      "kategoria:egzotyczna",
      "zamek:*",
    ]),
    disliked: Object.freeze(["plon:chili"]),
    hints: Object.freeze([
      "Marzy mi się coś zielonego, chrupiącego, co rośnie latem…",
      "Kryształ w kolorze morza… plusk, ależ by błyszczał pod wodą!",
      "Podobno na grządkach rośnie tykwa z płetwą jak moja… plusk, muszę ją zobaczyć!",
    ]),
    lines: Object.freeze({
      loved: "PLUSK! Najlepszy prezent od lat!",
      liked: "Mniam! Mewy będą zazdrosne.",
      neutral: "Dziękuję! Schowam to w porcie.",
      disliked: "Pali! Fiu, fiu — aż para z fontanny!",
    }),
    rewards: Object.freeze({
      2: Object.freeze({ kind: "list", items: Object.freeze({ "nawoz:zloty": 2 }) }),
      4: Object.freeze({ kind: "znizka", shop: "targ", percent: 5, sells: true }),
      6: Object.freeze({ kind: "prosby" }),
      8: Object.freeze({ kind: "odwiedziny", help: "mewa" }),
      10: Object.freeze({ kind: "wyjatkowa", unique: "rejs" }),
    }),
  }),
  pola: Object.freeze({
    name: "Pójdźka Pola",
    short: "Pola",
    species: "pojdzka",
    shop: "warsztat",
    place: "Warsztat Pójdźki",
    birthday: Object.freeze({ season: "wiosna", day: 15 }),
    loved: Object.freeze([
      "ruda:miedz",
      "ruda:srebro",
      "plon:slonecznik",
      "plon:kawa",
      "plon:lampionowiec",
      "danie:chlebKukurydziany",
      // Las za farmą (L6): maliny leśne z runa.
      "las:maliny",
    ]),
    liked: Object.freeze(["ruda:*", "plon:kukurydza", "plon:groszek", "las:szyszka"]),
    disliked: Object.freeze(["grzyb:*"]),
    hints: Object.freeze([
      "Z kawałka miedzi zrobiłabym najpiękniejszy zraszacz w Sowiogrodzie!",
      "Bez filiżanki kawy żaden śrubokręt mnie nie słucha.",
      "Słoneczniki zawsze patrzą w stronę słońca — jak ja w stronę warsztatu.",
    ]),
    lines: Object.freeze({
      loved: "Stuk-puk! Właśnie tego mi brakowało!",
      liked: "Przyda się! Dziękuję!",
      neutral: "Dziękuję! Położę to przy imadle.",
      disliked: "Grzyby? Brr… rosną mi w kątach warsztatu.",
    }),
    rewards: Object.freeze({
      2: Object.freeze({ kind: "list", items: Object.freeze({ "zraszacz:1": 1 }) }),
      4: Object.freeze({ kind: "znizka", shop: "warsztat", percent: 10 }),
      6: Object.freeze({ kind: "prosby" }),
      8: Object.freeze({ kind: "odwiedziny", help: "golebie" }),
      10: Object.freeze({ kind: "wyjatkowa", unique: "zlota-konewka" }),
    }),
  }),
  bartek: Object.freeze({
    name: "Puchacz Bartek",
    short: "Bartek",
    species: "puchacz",
    shop: "stolarnia",
    place: "Stolarnia Puchacza",
    birthday: Object.freeze({ season: "zima", day: 4 }),
    loved: Object.freeze([
      "plon:dynia",
      "plon:kukurydza",
      "sadzonka:bonsai",
      "sadzonka:grubosz",
      "danie:plackiZiemniaczane",
      // Z3: jajka z Kurkowego krzaczka.
      "plon:kurka",
      // Las za farmą (L6): orzechy laskowe z runa.
      "las:orzechy",
    ]),
    liked: Object.freeze([
      "plon:ziemniak",
      "plon:burak",
      "plon:marchew",
      "plon:kapusta",
      "plon:pasternak",
      "plon:seler",
      "plon:ksiezycowaDynia",
      "las:szyszka",
      "las:zoladz",
    ]),
    disliked: Object.freeze(["miejsce:ogrod"]),
    hints: Object.freeze([
      "Jesienią w stolarni pachnie dynią i trocinami — najlepszy zapach na świecie.",
      "Małe drzewko w doniczce… jak to ktoś przyciął tak równo? Podziwiam!",
      "Na Zimowy Jarmark gotuję zupę — ziemniaki, buraki, kapusta… mniam.",
    ]),
    lines: Object.freeze({
      loved: "Hu-hu! To mi się podoba! Dziękuję z całego serca!",
      liked: "Dobre, sycące! Dziękuję.",
      neutral: "Dziękuję! Postawię na warsztacie.",
      disliked: "Kwiaty? Kichnę od nich na całą stolarnię… a-psik!",
    }),
    rewards: Object.freeze({
      2: Object.freeze({ kind: "list", items: Object.freeze({ "nawoz:ziemia": 5 }) }),
      4: Object.freeze({ kind: "znizka", shop: "stolarnia", percent: 10 }),
      6: Object.freeze({ kind: "prosby" }),
      8: Object.freeze({ kind: "odwiedziny", help: "plot" }),
      10: Object.freeze({ kind: "wyjatkowa", unique: "wozek" }),
    }),
  }),
  flora: Object.freeze({
    name: "Płomykówka Flora",
    short: "Flora",
    species: "plomykowka",
    shop: "kwiaciarnia",
    place: "Kwiaciarnia Płomykówki",
    birthday: Object.freeze({ season: "wiosna", day: 22 }),
    loved: Object.freeze([
      "plon:tulipan",
      "plon:lawenda",
      "plon:roza",
      "plon:storczyk",
      "plon:sowiStorczyk",
      "plon:szronowaRoza",
      "plon:swietlikowyDzwonek",
      "danie:herbatkaLawendowa",
      // Las za farmą (L6): gałązka jemioły z runa (zimą).
      "las:jemiola",
    ]),
    liked: Object.freeze(["kategoria:kwiat", "miejsce:dom", "ziele:*"]),
    disliked: Object.freeze(["ruda:*"]),
    hints: Object.freeze([
      "Lawenda pachnie jak letni wieczór… mogłabym ją wąchać godzinami.",
      "Storczyk w domu to mały cud. Widziałaś kiedyś Sowi storczyk?",
      "Wiosną czekam na tulipany i róże, a zimą — na różę oszronioną jak szyba w Kwiaciarni.",
    ]),
    lines: Object.freeze({
      loved: "Och! Piękniejszego bukietu nie widziałam!",
      liked: "Jak ładnie pachnie! Dziękuję.",
      neutral: "Dziękuję! Znajdę temu miejsce w kwiaciarni.",
      disliked: "Kamień? Trochę ciężki do wazonu…",
    }),
    rewards: Object.freeze({
      2: Object.freeze({ kind: "list", items: Object.freeze({ "sadzonka:pilea": 1 }) }),
      4: Object.freeze({ kind: "znizka", shop: "kwiaciarnia", percent: 10 }),
      6: Object.freeze({ kind: "prosby" }),
      8: Object.freeze({ kind: "odwiedziny", help: "ogrod" }),
      10: Object.freeze({ kind: "wyjatkowa", unique: "krysztalowy-kwiat" }),
    }),
  }),
  ola: Object.freeze({
    name: "Uszatka Ola",
    short: "Ola",
    species: "uszatka",
    shop: "gniazdko",
    place: "Przytulne Gniazdko",
    birthday: Object.freeze({ season: "jesien", day: 13 }),
    loved: Object.freeze([
      "plon:wrzos",
      "sadzonka:monstera",
      "grzyb:kurka-lampka",
      "krysztal:rozowy",
      "plon:kakao",
      "plon:sowieOczka",
      "danie:ciasteczkaWaniliowe",
      // Z3: mleko z Mlecz-krówki.
      "plon:krowka",
      // Las za farmą (L6): leśna herbatka na przytulny wieczór.
      "danie:herbatkaZDzikiejRozy",
    ]),
    // Z3: kłębek wełny — do robótek w Gniazdku.
    liked: Object.freeze(["plon:wanilia", "plon:fiolek", "miejsce:ogrod", "las:piorko", "welna"]),
    disliked: Object.freeze(["plon:czosnek"]),
    hints: Object.freeze([
      "Coś, co świeci w ciemności, byłoby idealną lampką do Gniazdka…",
      "Jesienią wrzosy są fioletowe jak mój ulubiony kocyk.",
      "Kubek gorącego kakao i ciepły koc — tak wygląda przytulność!",
    ]),
    lines: Object.freeze({
      loved: "Kuzynko! To jest przecudne! Postawię na honorowym miejscu.",
      liked: "Jak przytulnie! Dziękuję.",
      neutral: "Dziękuję! Znajdę na to miejsce w Gniazdku.",
      disliked: "Czosnek… cały sklep będzie pachniał jak zupa!",
    }),
    rewards: Object.freeze({
      2: Object.freeze({ kind: "list", items: Object.freeze({ "nawoz:teczowy": 2 }) }),
      4: Object.freeze({ kind: "znizka", shop: "gniazdko", percent: 10 }),
      6: Object.freeze({ kind: "prosby" }),
      8: Object.freeze({ kind: "odwiedziny", help: "doniczki" }),
      10: Object.freeze({ kind: "wyjatkowa", unique: "hamak-chmurka" }),
    }),
  }),
  bogna: Object.freeze({
    name: "Koza Bogna",
    short: "Bogna",
    species: "koza",
    shop: "kuznia",
    place: "Kuźnia Kozy Bogny",
    birthday: Object.freeze({ season: "zima", day: 18 }),
    loved: Object.freeze([
      "ruda:zloto",
      "krysztal:kozi",
      "plon:pomidor",
      "plon:ksiezycowaDynia",
      "danie:gulaszGornika",
      // Z3: boczek z Boczkowca.
      "plon:swinka",
    ]),
    liked: Object.freeze(["ruda:*", "krysztal:*", "plon:papryka", "plon:chili", "sadzonka:aloes"]),
    disliked: Object.freeze(["plon:salata"]),
    secret: GOAT_SECRET,
    secretLine: GOAT_SECRET_LINES["plon:koziKalafior"],
    secretLines: GOAT_SECRET_LINES,
    hints: Object.freeze([
      "Złoto w palenisku świeci jak słońce. Ech, gdybym miała choć kawałek…",
      "Kryształ z kozią mordką? Podobno jest taki gdzieś w kopalni!",
      "Kowalska zupa pomidorowa rozgrzewa lepiej niż ogień.",
    ]),
    lines: Object.freeze({
      loved: "BRZDĘK! Wspaniałe! Wykuję Ci coś w podzięce!",
      liked: "Dobre! Przyda się w kuźni.",
      neutral: "Dziękuję! Odłożę na kowadło.",
      disliked: "Sałata? To dla kóz z miasta… ja jestem kowalką!",
    }),
    rewards: Object.freeze({
      2: Object.freeze({ kind: "list", items: Object.freeze({ "mikstura:herbatka": 2 }), chest: "gornicza" }),
      4: Object.freeze({ kind: "znizka", shop: "kuznia", percent: 10 }),
      6: Object.freeze({ kind: "prosby" }),
      8: Object.freeze({ kind: "odwiedziny", help: "herbatka" }),
      10: Object.freeze({ kind: "wyjatkowa", unique: "kowadelko" }),
    }),
  }),
  sprezynka: Object.freeze({
    name: "Kózka Sprężynka",
    short: "Sprężynka",
    species: "kozka",
    shop: null,
    place: "Ulica Sowiogrodu",
    birthday: Object.freeze({ season: "wiosna", day: 5 }),
    loved: Object.freeze(["plon:truskawka", "plon:rzodkiewka", "danie:skocznePlacuszki"]),
    liked: GOAT_LIKED,
    disliked: Object.freeze(["plon:dynia"]),
    hints: Object.freeze([
      "Coś czerwonego i słodkiego dodaje mi sprężyny w raciczkach!",
      "Rzodkiewki są tak małe, że da się je jeść w podskokach.",
    ]),
    lines: Object.freeze({
      loved: "Hop-hop! Moje ulubione! Skaczę z radości!",
      liked: "Mniam! Dziękuję!",
      neutral: "Dziękuję! Hop!",
      disliked: "Dynia? Za ciężka do skakania!",
    }),
    rewards: GOAT_REWARDS("dzwoneczek-sprezynka"),
  }),
  tarcza: Object.freeze({
    name: "Kózka Tarcza",
    short: "Tarcza",
    species: "kozka",
    shop: null,
    place: "Ulica Sowiogrodu",
    birthday: Object.freeze({ season: "jesien", day: 3 }),
    loved: Object.freeze(["plon:marchew", "plon:kapusta", "plon:teczowaMarchew", "danie:tarczowaTarta"]),
    liked: GOAT_LIKED,
    disliked: Object.freeze(["plon:chili"]),
    hints: Object.freeze([
      "Pomarańczowe i chrupiące — na to zawsze mam ochotę!",
      "Liść kapusty jest okrągły jak moja tarcza.",
      "Marchewka we wszystkich kolorach tęczy? Taką bym schrupała w mig!",
    ]),
    lines: Object.freeze({
      loved: "Hurra! Moje ulubione! Dziękuję!",
      liked: "Mniam! Dzięki, Sówko!",
      neutral: "Dziękuję! Schowam za tarczą.",
      disliked: "Pali! Nawet tarcza nie pomoże!",
    }),
    rewards: GOAT_REWARDS("dzwoneczek-tarcza"),
  }),
  magnes: Object.freeze({
    name: "Kózka Magnes",
    short: "Magnes",
    species: "kozka",
    shop: null,
    place: "Ulica Sowiogrodu",
    birthday: Object.freeze({ season: "zima", day: 25 }),
    loved: Object.freeze(["plon:burak", "plon:zurawina", "danie:magnesoweMuffinki"]),
    liked: GOAT_LIKED,
    disliked: Object.freeze(["plon:czosnek"]),
    hints: Object.freeze(["Czerwone przyciągam! Buraki, żurawiny…", "Jesienią wszystko jest takie czerwone i pyszne."]),
    lines: Object.freeze({
      loved: "Czerwone przyciągam! Dziękuję!",
      liked: "Mniam! Przyciąga!",
      neutral: "Dziękuję! Przylgnęło!",
      disliked: "Czosnek? Odpycha mnie jak magnes!",
    }),
    rewards: GOAT_REWARDS("dzwoneczek-magnes"),
  }),
  turbo: Object.freeze({
    name: "Kózka Turbo",
    short: "Turbo",
    species: "kozka",
    shop: null,
    place: "Ulica Sowiogrodu",
    birthday: Object.freeze({ season: "lato", day: 14 }),
    loved: Object.freeze(["plon:groszek", "plon:ogorek", "plon:gwiezdnaFasola", "danie:turboKoktajl"]),
    liked: GOAT_LIKED,
    disliked: Object.freeze(["plon:ziemniak"]),
    hints: Object.freeze([
      "Najlepsze są przekąski, które chrupią w biegu!",
      "Zielone kuleczki w strączku — szybkie jak ja!",
    ]),
    lines: Object.freeze({
      loved: "Turbo-pyszne! Zjem w biegu!",
      liked: "Mniam! Dzięki!",
      neutral: "Dziękuję! Biegnę dalej!",
      disliked: "Ziemniak? Za ciężki na wyścig!",
    }),
    rewards: GOAT_REWARDS("dzwoneczek-turbo"),
  }),
  podwajaczka: Object.freeze({
    name: "Kózka Podwajaczka",
    short: "Podwajaczka",
    species: "kozka",
    shop: null,
    place: "Ulica Sowiogrodu",
    birthday: Object.freeze({ season: "jesien", day: 24 }),
    loved: Object.freeze(["plon:brokul", "plon:kukurydza", "danie:podwojnyOmlet"]),
    liked: GOAT_LIKED,
    disliked: Object.freeze(["plon:papryka"]),
    hints: Object.freeze([
      "Dwie kolby — jedna dla mnie, jedna dla siostry!",
      "Brokuł wygląda jak małe drzewko. Dwa drzewka!",
    ]),
    lines: Object.freeze({
      loved: "Podwójnie dziękuję! I za siostrę też!",
      liked: "Mniam! Podzielę się z siostrą.",
      neutral: "Dziękuję! Dwa razy!",
      disliked: "Papryka? Siostra też nie lubi…",
    }),
    rewards: GOAT_REWARDS("dzwoneczek-podwajaczka"),
  }),
});
// Wszyscy przyjaciele: mieszkańcy i wędrowni goście (P5).
export const FRIENDS = Object.freeze({ ...RESIDENTS, ...VISITORS });
// Mieszkańcy Sowiogrodu (12) — urodziny, spadek przyjaźni, prośby i odwiedziny na farmie dotyczą tylko ich.
export const FRIEND_IDS = Object.freeze(Object.keys(RESIDENTS));
// Wszyscy (mieszkańcy, potem goście) — nagrody za progi, listki do drzewka, podsumowanie do profilu.
export const PEOPLE_IDS = Object.freeze([...FRIEND_IDS, ...VISITOR_IDS]);
// Kózki z tablicy zamówień (codziennie dwie na ulicy, solenizantka zawsze).
export const GOAT_IDS = Object.freeze(FRIEND_IDS.filter((id) => FRIENDS[id].species === "kozka"));
export const GOATS_ON_STREET = 2;
// Reakcja na urodziny (dymek przed reakcją na prezent).
export const BIRTHDAY_LINE = "Pamiętałaś o moich urodzinach!";
// Opisy nagród do księgi „Przyjaciele” (rozdz. 10.4); wyjątkowe — UNIQUE_REWARDS.
export const REWARD_TEXT = Object.freeze({
  list: "List z podziękowaniem i prezentem",
  znizka: "Zniżka 10% w sklepie",
  prosby: "Prośby przyjaciół na tablicy ogłoszeń",
  odwiedziny: "Odwiedziny na farmie raz w tygodniu",
  ...VISITOR_REWARD_TEXT,
});
export const UNIQUE_REWARDS = Object.freeze({
  "kozka-pomocnica": "Kózka-pomocnica na farmie",
  rejs: "Rejs po zatoce i Kokosowa palemka",
  "zlota-konewka": "Złota konewka z kwiatkiem",
  wozek: "Wózek dostawczy Bartka",
  "krysztalowy-kwiat": "Kryształowy kwiat w doniczce",
  "hamak-chmurka": "Hamak-chmurka",
  kowadelko: "Amulet „Kowadełko”",
  "dzwoneczek-sprezynka": "Dzwoneczek Sprężynki",
  "dzwoneczek-tarcza": "Dzwoneczek Tarczy",
  "dzwoneczek-magnes": "Dzwoneczek Magnes",
  "dzwoneczek-turbo": "Dzwoneczek Turbo",
  "dzwoneczek-podwajaczka": "Dzwoneczek Podwajaczki",
  ...VISITOR_UNIQUE_REWARDS,
});
