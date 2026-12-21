// Sowia Farma — Las za farmą (Analiza 13, punkt 6.4 w STAN_PRAC; etap L1 — katalog bez importów). Spokojne miejsce
// tuż za bramą w płocie, bez walki: cztery polany (od dołu do góry), runo leśne według pory roku, chochliki Pracu Pracu
// (psotniki ze świata pracy — przegania je huknięcie, jak gołębie), stos zaległych maili na ścieżce do następnej
// polany, Dziczy zakątek z korytkiem na żołędzie, gałąź na latarenkę z ćmami i zabłąkana kózka raz na porę roku.
// Identyfikatory polan, rzeczy, chochlików i ciem są na zawsze (zapis `state.las`) — nowe tylko dopisujemy na końcu.

// List Wujka Romana otwiera Las 3. dnia gry (decyzja z 2026-12-20, Analiza 13, pytanie 2); gracze, którzy są dalej,
// dostają go pierwszego ranka po aktualizacji.
export const FOREST_LETTER_DAY = 3;

// Polany od bramy w górę. `slots` — miejsca z runem na mapie Lasu, `fill` — ile z nich zapełnia się rano (od–do),
// `bias` — rodzaje runa, których jest tu więcej (waga × 2), `guards` — ilu chochlików pilnuje stosu maili na ścieżce
// do tej polany (od–do), `bushes` — krzaki, w których może się schować zabłąkana kózka.
export const GLADES = Object.freeze([
  Object.freeze({
    id: "brama",
    name: "Polana przy bramie",
    slots: 3,
    fill: Object.freeze([2, 3]),
    bias: Object.freeze([]),
    guards: null,
    bushes: 2,
  }),
  Object.freeze({
    id: "zagajnik",
    name: "Grzybowy zagajnik",
    slots: 5,
    fill: Object.freeze([2, 3]),
    bias: Object.freeze(["grzyb"]),
    guards: Object.freeze([3, 3]),
    bushes: 3,
  }),
  Object.freeze({
    id: "zakatek",
    name: "Dziczy zakątek",
    slots: 2,
    fill: Object.freeze([1, 2]),
    bias: Object.freeze(["orzech"]),
    guards: Object.freeze([3, 4]),
    bushes: 2,
  }),
  Object.freeze({
    id: "polanka",
    name: "Ćmia polanka",
    slots: 3,
    fill: Object.freeze([1, 2]),
    bias: Object.freeze(["jagoda", "ziele"]),
    guards: Object.freeze([4, 5]),
    bushes: 3,
  }),
]);
export const GLADE_IDS = Object.freeze(GLADES.map((glade) => glade.id));
export const gladeById = (id) => GLADES.find((glade) => glade.id === id) || null;

// Rzeczy z runa: klucz przedmiotu (data/items.js — MINE_ITEMS: sprzedaje się je u Flory w Kwiaciarni) → rodzaj.
// Rodzaj decyduje, gdzie jest ich więcej (`bias` polany), który chochlik je zasłania i co daje deszcz (grzyby).
export const FORAGE_KINDS = Object.freeze({
  "las:szyszka": "orzech",
  "las:zoladz": "orzech",
  "las:piorko": "piorko",
  "grzyb:prawdziwek": "grzyb",
  "grzyb:maslak": "grzyb",
  "grzyb:kurka": "grzyb",
  "grzyb:podgrzybek": "grzyb",
  "grzyb:opienka": "grzyb",
  // Nowe rzeczy Lasu za farmą (etap L1).
  "las:czosnek": "ziele",
  "grzyb:smardz": "grzyb",
  "las:poziomki": "jagoda",
  "las:jagody": "jagoda",
  "las:maliny": "jagoda",
  "las:orzechy": "orzech",
  "las:jezyny": "jagoda",
  "las:roza": "jagoda",
  "las:jemiola": "ziele",
});

// Runo według pory roku: klucz → waga losowania (Analiza 13, rozdz. 3.2). Grzyby świecące i rzadkie łupy zostają
// tylko na wyprawach (Ciemny Las nie traci sensu).
export const FORAGE = Object.freeze({
  wiosna: Object.freeze({ "las:czosnek": 3, "grzyb:smardz": 2, "las:szyszka": 2, "las:piorko": 1 }),
  lato: Object.freeze({ "las:poziomki": 3, "las:jagody": 3, "las:maliny": 2, "grzyb:kurka": 2, "las:piorko": 1 }),
  jesien: Object.freeze({
    "grzyb:prawdziwek": 1,
    "grzyb:maslak": 2,
    "grzyb:podgrzybek": 2,
    "grzyb:opienka": 2,
    "las:orzechy": 3,
    "las:jezyny": 2,
    "las:zoladz": 3,
  }),
  zima: Object.freeze({ "las:roza": 3, "las:jemiola": 1, "las:szyszka": 3, "las:piorko": 1 }),
});

// Pogoda poranka i runo: po deszczu i w burzę — o `rain` grzybów więcej (w Grzybowym zagajniku, gdy są tam wolne
// miejsca i gdy ta pora roku ma grzyby), w śnieg — o `snow` szyszkę więcej (na pierwszej polanie, gdy jest miejsce).
export const FORAGE_WEATHER = Object.freeze({ rain: 2, snow: 1 });

// Chochliki Pracu Pracu (Analiza 13, rozdz. 3.3). `blocks` — na jakim runie siadają (rodzaj z FORAGE_KINDS albo "*"
// — na każdym; null — nie zasłaniają runa: dzwonią z krzaka albo siedzą na ścieżce), `says` — dymek, `flees` — co
// mówią, uciekając po huknięciu.
export const IMPS = Object.freeze({
  mail: Object.freeze({
    name: "Chochlik-Mail",
    look: "koperta z łapkami",
    blocks: "grzyb",
    says: "Re: Re: Fwd: pilne!!!",
    flees: "Odpiszę jutro…",
  }),
  telefon: Object.freeze({
    name: "Chochlik-Telefon",
    look: "słuchawka na sprężynce",
    blocks: null,
    says: "Masz chwilkę?",
    flees: "Oddzwonię…",
  }),
  dymek: Object.freeze({
    name: "Chochlik-Dymek",
    look: "dymek z kropkami",
    blocks: null,
    says: "Szybkie pytanie…",
    flees: "To nie było szybkie…",
  }),
  kalendarz: Object.freeze({
    name: "Chochlik-Kalendarz",
    look: "kartka z kalendarza z łapkami",
    blocks: "*",
    says: "Spotkanie o 7:00!",
    flees: "Przełożę na jutro…",
  }),
  tabelka: Object.freeze({
    name: "Chochlik-Tabelka",
    look: "kratkowana kartka",
    blocks: "jagoda",
    says: "Uzupełnij do jutra",
    flees: "Zapisz zmiany…",
  }),
});
export const IMP_IDS = Object.freeze(Object.keys(IMPS));
// Co mówi Sówka, gdy hucha na chochlika.
export const HOOT_LINE = "Hu-hu! Jestem na urlopie!";

// Chochliki i stos maili. `wander` — ile chochlików rano psoci na odzyskanych polanach, póki ścieżki są zastawione
// (od–do); `after` — potem: z szansą `chance` od 1 do `max` (nie każdego dnia); `perches` — miejsca dla chochlików,
// które nie zasłaniają runa (krzaki, pnie), na każdej polanie; `hits` — huknięcia w stos maili (gdy nie pilnuje go już
// żaden chochlik), które otwierają polanę na zawsze; `gap` — po ilu dniach od otwarcia polany na ścieżce do następnej
// pojawia się nowy stos (najwyżej jedna polana dziennie — cały Las odzyskany po ok. tygodniu).
export const FOREST_IMPS = Object.freeze({
  wander: Object.freeze([1, 2]),
  after: Object.freeze({ chance: 0.6, max: 3 }),
  perches: 3,
  hits: 3,
  gap: 2,
});

// Dziczy zakątek (rozdz. 3.4): korytko na `acorns` żołędzi raz dziennie. Następnego ranka z szansą `chance` w zakątku
// leży trufla — najpóźniej przy co `pity`. karmieniu (licznik pecha jak przy bossach) — a tej nocy dziki nie przyjdą
// na farmę (odliczanie do ich wizyty stoi w miejscu o jeden dzień).
export const BOAR_FEED = Object.freeze({ acorns: 3, key: "las:zoladz", chance: 1 / 3, pity: 4, truffle: "trufla" });

// Ćmia latarenka (rozdz. 3.5): rano po nocy z latarenką przylatuje od `min` do `max` ciem; za każdy nowy rodzaj
// w albumie — `reward` Dziupaków; za cały album — ozdoba domu `decor` (Lampka z ćmami, data/items.js — etap L5).
export const LANTERN = Object.freeze({ min: 1, max: 3, reward: 20, decor: "lampa:cmy" });

// Album ciem — 12 spokojnych ciem z Lasu (wymyślonych, z żartem). `weight` — jak często przylatuje, `seasons` — tylko
// w te pory roku, `weather` — tylko przy tej pogodzie poranka (noc z latarenką), `festival` — tylko w noc po festynie.
export const MOTHS = Object.freeze({
  pizamowa: Object.freeze({
    name: "Ćma Piżamowa",
    joke: "W paski. Najchętniej spałaby do południa.",
    weight: 4,
  }),
  poduszkowa: Object.freeze({
    name: "Ćma Poduszkowa",
    joke: "Mięciutka. Ląduje tylko na czymś puchatym.",
    weight: 4,
  }),
  kocykowa: Object.freeze({
    name: "Ćma Kocykowa",
    joke: "Przylatuje, gdy jest zimno, i otula latarenkę.",
    weight: 3,
    seasons: Object.freeze(["jesien", "zima"]),
  }),
  herbaciana: Object.freeze({
    name: "Ćma Herbaciana",
    joke: "Pachnie lipą. Do latarenki przylatuje z filiżanką.",
    weight: 3,
    seasons: Object.freeze(["lato"]),
  }),
  lawendowa: Object.freeze({
    name: "Ćma Lawendowa",
    joke: "Fioletowa i pachnąca. Po niej śpi się jak w chmurce.",
    weight: 3,
    seasons: Object.freeze(["wiosna", "lato"]),
  }),
  kropeczka: Object.freeze({
    name: "Ćma Kropeczka",
    joke: "Ma tyle kropek, że sama się w nich gubi.",
    weight: 3,
    seasons: Object.freeze(["wiosna"]),
  }),
  sniezynka: Object.freeze({
    name: "Ćma Śnieżynka",
    joke: "Biała jak płatek śniegu. Nie topnieje przy latarence.",
    weight: 3,
    seasons: Object.freeze(["zima"]),
  }),
  mgielka: Object.freeze({
    name: "Ćma Mgiełka",
    joke: "Przylatuje tylko w mgłę — i od razu w niej znika.",
    weight: 4,
    weather: Object.freeze(["mgla"]),
  }),
  brokatowa: Object.freeze({
    name: "Ćma Brokatowa",
    joke: "Po deszczu błyszczy jak tęcza. Zostawia brokat na wszystkim.",
    weight: 3,
    weather: Object.freeze(["deszcz", "burza", "tecza"]),
  }),
  festynowa: Object.freeze({
    name: "Ćma Festynowa",
    joke: "W konfetti. Wciąż nuci piosenki z festynu.",
    weight: 6,
    festival: true,
  }),
  kawowa: Object.freeze({
    name: "Ćma Kawowa",
    joke: "Przylatuje tylko do tych, którzy wstają za wcześnie.",
    weight: 1,
  }),
  ksiezycowa: Object.freeze({
    name: "Ćma Księżycowa Mała",
    joke: "Daleka kuzynka bossa z kopalni — ale grzeczna.",
    weight: 1,
  }),
});
export const MOTH_IDS = Object.freeze(Object.keys(MOTHS));

// Zabłąkana kózka (rozdz. 3.6): raz na porę roku (nie w festyn), jednego ranka między `from` a `to` dniem pory roku
// (losowanego z ziarnem zapisu) jedna z kózek gubi się w Lesie. Znaleziona — `petals` płatków przyjaźni z kózką
// i z Klementyną i `gift` rzeczy z runa tej pory roku (kózka „poszła na grzyby”). Nieznaleziona — wraca sama wieczorem.
export const LOST_GOAT = Object.freeze({
  goats: Object.freeze(["sprezynka", "tarcza", "magnes", "turbo", "podwajaczka"]),
  from: 4,
  to: 25,
  petals: 2,
  gift: 3,
});
