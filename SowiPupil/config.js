// Sowi Pupil — stałe gry (Analiza 17): potrzeby, zasada 72 godzin, etapy dorastania, gatunki z karmą, zabawami,
// sztuczkami i dolegliwościami, charaktery i nagrody. Czyste dane i proste funkcje, bez strony — używają ich
// potrzeby.js, dorastanie.js, opieka.js, state.js i testy. Identyfikatory trafiają do zapisu gracza: nie zmieniać ich,
// tylko dopisywać nowe.

export const GAME_ID = "pupil";
export const SAVE_VERSION = 1;

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

// ---------- Potrzeby (rozdz. 3.2) ----------

// Wartości 0–100. Spadek: `dno + (wartość − dno) × e^(−godziny / tempo)` — najpierw szybciej, potem coraz wolniej
// i nigdy poniżej `dno`. Wynik nie zależy od tego, na ile kawałków podzieli się przerwę.
export const NEEDS = Object.freeze({
  brzuszek: Object.freeze({ nazwa: "Brzuszek", dno: 30, tempo: 16 }),
  humor: Object.freeze({ nazwa: "Humor", dno: 30, tempo: 20 }),
  czystosc: Object.freeze({ nazwa: "Czystość", dno: 35, tempo: 30 }),
});
export const NEED_IDS = Object.freeze(Object.keys(NEEDS));

// Energia maleje tylko przy zabawie, a rośnie we śnie i przy zamkniętej grze (`sen` — tyle trwa sen od dna do pełna).
// Od `zmeczenie` w dół zwierzątko ziewa: wszystko dalej działa, tylko zabawy dają połowę Guzików.
export const ENERGY = Object.freeze({ nazwa: "Energia", dno: 20, sen: 15 * MINUTE, zmeczenie: 35 });

// Potrzeby nowego domownika (od razu jest co robić) i po powrocie od Babci Uszatki.
export const START_NEEDS = Object.freeze({ brzuszek: 60, humor: 60, czystosc: 80, energia: 100 });
export const GRANNY_NEEDS = Object.freeze({ brzuszek: 80, humor: 80, czystosc: 80, energia: 100 });

// Tyle bez logowania zwierzątko czeka w domu. Potem jedzie do Babci Uszatki — bez żadnych strat (rozdz. 4).
export const MAX_AWAY = 72 * HOUR;

// Opieka: ile dodaje każda czynność.
export const CARE = Object.freeze({
  karma: 35,
  smakolyk: Object.freeze({ brzuszek: 25, humor: 10 }),
  ulubiony: 10, // dodatkowy Humor za ulubiony smak
  pelny: 95, // od tylu Brzuszka zwierzątko odsuwa miseczkę
  glaskanie: Object.freeze({ humor: 5, limit: 85 }),
  zabawa: Object.freeze({ humor: 25, energia: 20 }),
  sprzatanie: 5,
  zadbany: 70, // wszystkie trzy potrzeby co najmniej tyle = zadbany dzień
  czkawka: 3, // tyle smakołyków z rzędu kończy się (śmieszną) czkawką
});

// Bałagan: jedna sztuka na 7 godzin, najwyżej trzy — także po miesiącu.
export const MESS = Object.freeze({ co: 7 * HOUR, max: 3 });

// Guziki — pieniądze tylko tej gry (rozdz. 7).
export const BUTTONS = Object.freeze({ zabawa: 10, zabawaZmeczone: 5, zadbanyDzien: 10 });

// ---------- Dorastanie (rozdz. 5) ----------

// `od` — ile dni dorastania. Zapis trzyma numer etapu (indeks tej listy).
export const STAGES = Object.freeze([
  Object.freeze({ id: "maluszek", nazwa: "Maluszek", od: 0 }),
  Object.freeze({ id: "brzdac", nazwa: "Brzdąc", od: 1 }),
  Object.freeze({ id: "podlotek", nazwa: "Podlotek", od: 6 }),
  Object.freeze({ id: "dorosly", nazwa: "Dorosły", od: 20 }),
]);
export const ADULT = STAGES.length - 1;
// Zadbany dzień dodaje tyle dni dorastania.
export const CARED_DAY_BONUS = 0.5;

// Charaktery dorosłych (rozdz. 5.5). `licznik` — która opieka go daje, `zwykle` — ile razy dziennie robi to przeciętny
// gracz (dzięki temu rzadkie mycie może wygrać z częstym głaskaniem).
export const CHARACTERS = Object.freeze([
  Object.freeze({ id: "przytulak", nazwa: "Przytulak", licznik: "glaskanie", zwykle: 10 }),
  Object.freeze({ id: "lobuziak", nazwa: "Łobuziak", licznik: "zabawa", zwykle: 2 }),
  Object.freeze({ id: "smakosz", nazwa: "Smakosz", licznik: "smaki", zwykle: 1.2 }),
  Object.freeze({ id: "elegancik", nazwa: "Elegancik", licznik: "elegancja", zwykle: 1.5 }),
]);

// ---------- Zdrowie i sztuczki (rozdz. 3.6 i 3.7) ----------

// Dolegliwość: od etapu Brzdąc, nie przed `pierwszy` dniem gry, najwyżej raz na `przerwa` dni gry, z szansą `szansa`.
export const HEALTH = Object.freeze({ etap: 1, pierwszy: 3, przerwa: 5, szansa: 0.35 });
// Sztuczka jest umiana po tylu próbach w różne dni.
export const TRICK_TRIES = 3;

const COLD = Object.freeze({
  id: "przeziebienie",
  nazwa: "Przeziębienie",
  kroki: Object.freeze(["termometr", "kocyk", "herbatka"]),
});

const food = (id, nazwa, reakcja, cena = 0) => Object.freeze({ id, nazwa, reakcja, cena });
const ailment = (id, nazwa, ...kroki) => Object.freeze({ id, nazwa, kroki: Object.freeze(kroki) });
// Zabawy i sztuczki: `etap` — od którego etapu są dostępne.
const fromStage = (id, nazwa, etap, opis = "") => Object.freeze({ id, nazwa, etap, opis });
const named = (id, nazwa) => Object.freeze({ id, nazwa });

// ---------- Gatunki ----------

export const SPECIES = Object.freeze({
  koza: Object.freeze({
    id: "koza",
    nazwa: "Kózka",
    opis: "Lubi skakać, tulić się i sprawdzać, co jest jadalne. Według niej — wszystko.",
    imiona: Object.freeze(["Beza", "Rumianka", "Mećka", "Figa", "Chrupka", "Hopka"]),
    umaszczenia: Object.freeze([
      named("smietanka", "Śmietankowa"),
      named("karmel", "Karmelowa"),
      named("kakao", "Kakaowa"),
    ]),
    karma: Object.freeze([
      food("sianko", "Sianko", "Chrupie jak wafelek. Trochę zostało na nosku."),
      food("marchewka", "Marchewka", "Najpierw zniknęła natka. Potem marchewka. Potem etykietka."),
      food("listek", "Listek monstery", "Listek z dziurkami. Teraz to same dziurki."),
      food("ciasteczko", "Ciasteczko owsiane", "Okruszki też były. Już ich nie ma.", 3),
      food("mlecze", "Bukiet mleczy", "To był bukiet. Bardzo smaczny bukiet.", 4),
      food("karton", "Karton po mleku", "Zjedzony razem z miską. Poprosimy o drugą miskę.", 5),
    ]),
    miejsca: Object.freeze([
      named("rogi", "między rogami"),
      named("brodka", "pod bródką"),
      named("grzbiet", "po grzbiecie"),
    ]),
    mycie: "szczotka",
    balagan: Object.freeze({ id: "bobki", nazwa: "Bobki" }),
    dolegliwosci: Object.freeze([
      COLD,
      ailment("raciczka", "Zadarta raciczka", "umyj", "plasterek", "calus"),
      ailment("karton", "Brzuszek pełen kartonu", "rumianek", "masowanie"),
    ]),
    zabawy: Object.freeze([
      fromStage("siano", "Skarby w sianie", 0, "Rozgarniaj siano palcem i znajdź pięć skarbów."),
      fromStage("skalki", "Hop po skałkach", 1, "Stukaj lewą albo prawą skałkę i wskakuj coraz wyżej."),
      fromStage("szalik", "Przeciąganie szalika", 2, "Ciągnij w rytmie. Kózka i tak wygra."),
    ]),
    sztuczki: Object.freeze([
      fromStage("raciczka", "Daj raciczkę", 1),
      fromStage("piruet", "Piruet", 2),
      fromStage("taniec", "Taniec na dwóch nogach", 3),
    ]),
  }),
  sowa: Object.freeze({
    id: "sowa",
    nazwa: "Sówka",
    opis: "Puch, dwoje wielkich oczu i bardzo poważne spojrzenie.",
    imiona: Object.freeze(["Puszek", "Huhcia", "Kulka", "Drzemka", "Pióreczko", "Mufinka"]),
    umaszczenia: Object.freeze([
      named("orzech", "Orzechowa"),
      named("popiolek", "Popielata"),
      named("sniezka", "Śnieżna"),
    ]),
    karma: Object.freeze([
      food("kasza", "Kasza z jagodami", "Dziób cały fioletowy. Skrzydła też. Jak to się stało?"),
      food("zelkowa-myszka", "Żelkowa myszka", "Ogonek wciągnięty jak makaron. Siorb!"),
      food("zupka", "Zupka żołędziowa", "Hu-hu, gorące! Hu-hu, pyszne!"),
      food("nalesnik", "Naleśnik z borówką", "Założony na głowę jak berecik. Dopiero potem zjedzony.", 3),
      food("swierszcz", "Ciasteczko-świerszcz", "Chrup. Cisza. Bardzo uważne spojrzenie na talerzyk.", 4),
      food("kakao", "Kakao z pianką", "Wąsy z pianki. Wyglądają bardzo dostojnie.", 5),
    ]),
    miejsca: Object.freeze([
      named("czubek", "po czubku głowy"),
      named("dziob", "pod dziobem"),
      named("brzuszek", "po brzuszku"),
    ]),
    mycie: "suszarka",
    balagan: Object.freeze({ id: "piorka", nazwa: "Piórka i okruszki" }),
    dolegliwosci: Object.freeze([
      COLD,
      ailment("piorka", "Poplątane piórka", "rozplacz", "rozplacz", "rozplacz"),
      ailment("czkawka", "Czkawka „hu-hup!”", "woda", "dziob"),
    ]),
    zabawy: Object.freeze([
      fromStage("akuku", "A kuku!", 0, "Zgadnij, za którym listkiem mrugają oczy."),
      fromStage("echo", "Hu-hu echo", 1, "Powtórz melodię. Z każdą rundą jest o nutkę dłuższa."),
      fromStage("lot", "Pierwszy lot", 2, "Przytrzymaj palec i przeleć przez kółka z chmurek."),
    ]),
    sztuczki: Object.freeze([
      fromStage("uklon", "Ukłon", 1),
      fromStage("obrot", "Obrót głową", 2),
      fromStage("salto", "Salto", 3),
    ]),
  }),
  humbak: Object.freeze({
    id: "humbak",
    nazwa: "Humbaczek",
    opis: "Śpiewa w kąpieli. Mieszka w kąpieli. Śpiewa cały czas.",
    imiona: Object.freeze(["Pluskacz", "Bąbel", "Falek", "Muszelka", "Kropel", "Plumek"]),
    umaszczenia: Object.freeze([
      named("granat", "Granatowy"),
      named("turkus", "Turkusowy"),
      named("lawenda", "Lawendowy"),
    ]),
    karma: Object.freeze([
      food("plankton", "Zupka planktonowa", "Jeden łyk i cała miska pusta. Miska była duża."),
      food("chrupki", "Chrupki krewetkowe", "Chrup, plusk, chrup, plusk. Podłoga też dostała."),
      food("wodorosty", "Wodorostowe nitki", "Jedna nitka została na nosku. Wygląda jak wąs."),
      food("rybka", "Piernikowa rybka", "Najpierw buziak dla rybki. Potem chrup.", 3),
      food("kryl", "Kryl w kubeczku", "Kubeczek wypity, wylizany i założony na nosek.", 4),
      food("arbuz", "Plaster arbuza", "Pestki wyleciały fontanną. Trzy trafiły w lampę.", 5),
    ]),
    miejsca: Object.freeze([
      named("nosek", "po nosku"),
      named("grzbiet", "po grzbiecie"),
      named("brzuszek", "po brzuszku"),
    ]),
    mycie: "gabka",
    balagan: Object.freeze({ id: "kaluze", nazwa: "Kałuże" }),
    dolegliwosci: Object.freeze([
      COLD,
      ailment("nosek", "Zatkany nosek", "inhalacja", "apsik"),
      ailment("oczko", "Piasek w oczku", "kropelka", "kropelka"),
    ]),
    zabawy: Object.freeze([
      fromStage("banki", "Bańki", 0, "Przebijaj bańki. W niektórych są prezenty."),
      fromStage("pilka", "Piłka na fontannie", 1, "Przesuwaj palcem i utrzymaj piłkę na wodzie."),
      fromStage("piesn", "Pieśń humbaka", 2, "Prowadź palec po fali, a Humbaczek zaśpiewa."),
    ]),
    sztuczki: Object.freeze([
      fromStage("pletwa", "Machnij płetwą", 1),
      fromStage("serce", "Bańka-serce", 2),
      fromStage("obrecz", "Skok przez obręcz", 3),
    ]),
  }),
});
export const SPECIES_IDS = Object.freeze(Object.keys(SPECIES));

// Pocztówki od Babci Uszatki (rozdz. 4.2): nowa najwyżej raz na tydzień.
export const POSTCARDS = Object.freeze([
  Object.freeze({ id: "nalesniki", tekst: "Jestem u Babci. Jem naleśniki. Babcia mówi, że za mało." }),
  Object.freeze({ id: "sweterek", tekst: "Babcia zrobiła mi sweterek. Ma cztery rękawy. Nie pytaj." }),
  Object.freeze({ id: "karty", tekst: "Gramy w karty. Babcia oszukuje. Udaję, że nie widzę." }),
  Object.freeze({ id: "ogrodek", tekst: "Pomagam w ogródku. Rzodkiewki już nie potrzebują pomocy. Były pyszne." }),
  Object.freeze({ id: "drzemka", tekst: "Dziś drzemka przed drzemką. Pozdrawiam z fotela." }),
  Object.freeze({ id: "konfitury", tekst: "Słoik konfitur sam się otworzył. Naprawdę. Sam." }),
  Object.freeze({
    id: "teatrzyk",
    tekst: "Był teatrzyk w stodole. Przypadła mi rola drzewa. Wielkie brawa dla drzewa!",
  }),
  Object.freeze({ id: "gwiazdy", tekst: "Liczymy z Babcią gwiazdy. Babcia zasnęła przy siedmiu. Cicho sza!" }),
]);
export const POSTCARD_EVERY = 7 * DAY;

// ---------- Drobne funkcje ----------

export const speciesOf = (id) => SPECIES[id] || null;
export const foodOf = (species, id) => SPECIES[species]?.karma.find((item) => item.id === id) || null;
export const gameOf = (species, id) => SPECIES[species]?.zabawy.find((item) => item.id === id) || null;
export const trickOf = (species, id) => SPECIES[species]?.sztuczki.find((item) => item.id === id) || null;
export const ailmentOf = (species, id) => SPECIES[species]?.dolegliwosci.find((item) => item.id === id) || null;
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Dzień według zegara telefonu („2026-12-29”).
export function dayKey(time) {
  const date = new Date(time);
  const two = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}
