// Sowia Farma — listy i pocztówki Wujka Romana (humbaka — decyzja z 2026-12-01; Analiza 8, rozdz. 4 i 13.7): samouczek
// w listach (pierwsze dni) i pocztówki z podróży dookoła świata z prezentem (rzadkie nasiono). List przychodzi rano
// dnia `day` (karta „Poranek”), każdy tylko raz (`state.tutorial.letters`). `gift` — przedmioty do plecaka (gdy plecak
// pełny — do skrzyni w domu, nic nie ginie). `when(state)` (opcjonalnie) — list przychodzi dopiero rano, gdy warunek
// jest spełniony (Analiza 12, R1: list od Puchacza Bartka, gdy pole doszło do 14 × 10).
// Zadania samouczka z podpowiedziami na ekranie (etap F8) są w sim/tutorial.js.
// `notebook: true` (etap 4, KU2) — list z Zeszytem z przepisami: sim/day.js dopisuje Sówce przepisy na start
// (`grantNotebook` z sim/kitchen.js). `forest: true` (Analiza 13, L2) — list otwiera Las za farmą. `recipe` (L6) —
// w kopercie przepis (sim/day.js, `learnRecipe`): leśne przysmaki po odzyskaniu polan Lasu. `frost: true` (Analiza 14,
// M1) — list z ostrzeżeniem przed mrozem (sim/frost.js, `warnFrost`); w Trybie Przytulnym nie przychodzi.
// `clinic: true` (2026-12-23) — list otwiera Przychodnię „Anty-Bul” (sim/clinic.js, `openClinic`).
import { RANK_HEARTS, calendarOf } from "../config.js";
import { CLINIC_LETTER } from "./clinic.js";
import { COVER, FROST, FROST_LETTER } from "./frost.js";
import { LAUNDRY_LETTER } from "./laundry.js";
import { KITCHEN_DOM_LEVEL } from "./recipes.js";

/** Ranga Miasteczka z serduszek (jak `rankOf` w sim/economy.js — dane nie sięgają do symulacji). */
const townRank = (state) =>
  RANK_HEARTS.reduce((rank, need, index) => ((state.town?.hearts || 0) >= need ? index : rank), 0);

/**
 * List Wujka z leśnym przepisem (L6, Analiza 13 rozdz. 3.7): rano, gdy w domu jest Kuchnia, a polana `glade` Lasu
 * za farmą jest odzyskana (jak `gladeOpen` w sim/forest.js; także „z zaległością” — polana odzyskana wcześniej).
 * Identyfikator `list-las-<glade>` — ten sam co `from.letter` przepisu w data/recipes.js.
 */
const forestRecipeLetter = (glade, recipe, title, text) =>
  Object.freeze({
    id: `list-las-${glade}`,
    day: 3,
    when: (state) =>
      (state.levels?.dom || 0) >= KITCHEN_DOM_LEVEL &&
      Boolean(state.las?.open) &&
      (state.las.glades || []).includes(glade),
    recipe,
    title,
    text,
    gift: Object.freeze({}),
  });

export const LETTERS = Object.freeze([
  {
    id: "list-1",
    day: 1,
    title: "Kochana Sówko!",
    text: "Farma jest Twoja. Grządki trochę zarosły, szklarnia ma dziurę w dachu, a gołębie i dziki myślą, że to ich stołówka. Przekop ziemię motyką, posiej rzodkiewki i podlej je. Ściskam płetwą — Wujek Roman",
    gift: Object.freeze({}),
  },
  {
    id: "list-2",
    day: 2,
    title: "Rośliny rosną nocą",
    text: "Podlana roślina rośnie przez noc. Niepodlana nie usycha — po prostu czeka. Gdy pada deszcz, pole i ogród podlewają się same. Kiedy skończysz, połóż się spać.",
    gift: Object.freeze({}),
  },
  {
    id: "list-3",
    day: 3,
    title: "Gołębie!",
    text: "Gołębie lubią świeżo zasiane nasiona. Stuknij gołębia — Sówka zrobi „Hu-hu!” i gołąb odleci. Pójdźka Pola w Warsztacie ma strach-sowę: gołębie boją się sów!",
    gift: Object.freeze({ "strach:1": 1 }),
  },
  // Las za farmą (Analiza 13, etap L2): list otwiera Las (`forest: true` — sim/day.js, `openForest`). Gracze dalej niż
  // 3. dzień dostają go następnego ranka po aktualizacji.
  {
    id: "list-las",
    day: 3,
    forest: true,
    title: "Las za bramą",
    text: "Kochana Sówko! Za bramą jest nie tylko moja stara kopalnia, ale i cały Las. Zalęgły się w nim chochliki Pracu Pracu — dzwonią, piszą i pytają „masz chwilkę?”. Ja jestem humbakiem, między drzewami się nie mieszczę, ale Ty masz skrzydła i gromkie hu-hu. Przegoń je, a Las Ci się odwdzięczy: grzyby, jagody, orzechy… Brama w płocie prowadzi teraz do Lasu, a wejście do kopalni stoi na pierwszej polanie. Ściskam płetwą — Wujek Roman",
    gift: Object.freeze({}),
  },
  // Las za farmą (L6): leśne przepisy po odzyskaniu polan (w Trybie Przytulnym polany otwierają się same — listy też
  // przychodzą). Stoją przy liście o Lesie; najnowszy list samouczka (o Pralni) zostaje na końcu.
  forestRecipeLetter(
    "zagajnik",
    "jagodzianki",
    "Jagodzianki z zagajnika",
    "Kochana Sówko! Słyszałem, że Grzybowy zagajnik znów jest Twój — chochliki uciekały, aż się kurzyło. Latem w Lesie rosną jagody, a z jagód pieką się jagodzianki: 3 garście jagód, mąka i cukier, do piekarnika. Moja babcia piekła je pod wodą — wychodziły trochę mokre. Przepis wpisałem Ci do Książki kucharskiej. Ściskam płetwą — Wujek Roman",
  ),
  forestRecipeLetter(
    "zakatek",
    "pestoZCzosnku",
    "Pesto, które odstrasza chochliki",
    "Kochana Sówko! Dziki z Dziczego zakątka zdradziły mi przez sen (chrumkając) swój przepis: pesto z czosnku niedźwiedziego. Wiosną zbierz 3 pęczki czosnku i dodaj garść orzechów laskowych. Pachnie tak mocno, że żaden chochlik nie zapyta „masz chwilkę?”. Przepis jest już w Książce kucharskiej. Ściskam płetwą — Wujek Roman",
  ),
  forestRecipeLetter(
    "polanka",
    "herbatkaZDzikiejRozy",
    "Herbatka na urlop",
    "Kochana Sówko! Cały Las jest Twój — nawet Ćmia polanka! Zimą na krzakach dzikiej róży czerwienią się owoce: 3 garście i słoik miodu (humbaki słodzą hojnie) dają herbatkę, po której odpoczywa się jak na prawdziwym urlopie (bez telefonu i bez maili). Przepis dopisałem Ci do Książki kucharskiej. Ściskam płetwą — Wujek Roman",
  ),
  {
    id: "list-4",
    day: 5,
    title: "Miasteczko",
    text: "W Sowiogrodzie Henio kupi Twoje plony, a Klementyna sprzeda nasiona. Na tablicy ogłoszeń mieszkańcy zostawiają zamówienia — za nie są serduszka Rangi Miasteczka.",
    gift: Object.freeze({ "nasiona:marchew": 5 }),
  },
  {
    id: "list-5",
    day: 7,
    title: "Szklarnia",
    text: "Puchacz Bartek naprawi szklarnię za 15 warzyw i trochę Dziupaków. W szklarni nie pada i nie ma pór roku — rośnie tam wszystko, co masz.",
    gift: Object.freeze({}),
  },
  {
    id: "list-6",
    day: 9,
    title: "Dziki z warchlakami",
    text: "Czasem nocą przychodzi rodzinka dzików. Rano drzemią na skraju pola — przepędź je, zanim zaryją grządki. Lepszy płot to rzadsze wizyty.",
    gift: Object.freeze({}),
  },
  {
    id: "pocztowka-lato",
    day: 29,
    title: "Pocztówka z ciepłych mórz",
    text: "Pozdrowienia z ciepłych mórz! Co wieczór śpiewam z innymi humbakami. Przesyłam nasiona Sowiego słonecznika — jego kwiat patrzy za Tobą!",
    gift: Object.freeze({ "nasiona:sowiSlonecznik": 3 }),
  },
  {
    id: "pocztowka-jesien",
    day: 57,
    title: "Pocztówka z wysp",
    text: "Pływam wśród wysp — tu jest ciepło, a u Ciebie pewnie liście już żółkną. W paczce trochę Tęczowego nawozu — rośliny urosną szybciej.",
    gift: Object.freeze({ "nawoz:teczowy": 3 }),
  },
  {
    id: "pocztowka-zima",
    day: 85,
    title: "Pocztówka z lodowców",
    text: "Pingwiny pozdrawiają, a ja chlapię między krami! Zimą pole odpoczywa, ale szklarnia i dom działają. Śpij ciepło, Sówko.",
    gift: Object.freeze({ "nasiona:jarmuz": 5 }),
  },
  // Analiza 12, R1: pole 14 × 10 (poziom 8) — Bartek zaprasza do zadania przy tabliczce „Powiększ”.
  {
    id: "list-bartek-pole",
    day: 1,
    when: (state) => (state.levels?.pole || 0) >= 8,
    title: "Pole sięga płotu — ale znam sposób!",
    text: "Huhu, Sówko! Twoje pole doszło do samego płotu. Mogę postawić nowy płot dalej, ale potrzebuję materiałów — szyszek i żołędzi z Ciemnego Lasu i rudy miedzi z kopalni. Lista wisi na tabliczce „Powiększ” przy polu. — Puchacz Bartek",
    gift: Object.freeze({}),
  },
  // Analiza 12, R2: szklarnia 10 × 8 (poziom 7) — Bartek zaprasza do zadania przy tabliczce w szklarni.
  {
    id: "list-bartek-szklarnia",
    day: 1,
    when: (state) => (state.levels?.szklarnia || 0) >= 7,
    title: "Szklarnia pełna? Mam pomysł!",
    text: "Huhu, Sówko! Twoja szklarnia jest już cała zastawiona stołami. Mogę ją przedłużyć — z Polą zrobimy nowe ramy i szyby, ale potrzebujemy Błękitnych kryształów i rudy srebra z kopalni. Lista wisi na tabliczce „Powiększ” w szklarni, przy drzwiach. — Puchacz Bartek",
    gift: Object.freeze({}),
  },
  // Etap 4 (KU2, Analiza 10, rozdz. 4.1): Zeszyt z przepisami — rano po zbudowaniu Kuchni (gracze, którzy już ją mają,
  // dostają go pierwszego ranka po aktualizacji).
  {
    id: "list-zeszyt",
    day: 1,
    when: (state) => (state.levels?.dom || 0) >= KITCHEN_DOM_LEVEL,
    notebook: true,
    title: "Zeszyt z przepisami",
    text: "Kochana Sówko! Słyszałem, że w domu stoi już kuchnia. Przesyłam mój stary zeszyt z przepisami: zupa jarzynowa i sałatka wiosenna wychodzą nawet humbakowi. Gotuje się przy kuchence — składniki bierzesz z plecaka, a czego brak, ze skrzyni. Więcej przepisów sprzedają mieszkańcy Sowiogrodu, a dania zabierzesz na wyprawę albo sprzedasz Heniowi. Smacznego! — Wujek Roman",
    gift: Object.freeze({}),
  },
  // Przychodnia „Anty-Bul” (2026-12-23): rano, gdy Sówka ma Rangę Miasteczka 1 i co najmniej 10. dzień (kto to już ma —
  // pierwszego ranka po aktualizacji). Do listu budynek na ulicy jest zabity deskami. Błąd w nazwie jest celowy.
  {
    id: CLINIC_LETTER.id,
    day: CLINIC_LETTER.day,
    when: (state) => townRank(state) >= CLINIC_LETTER.rank,
    clinic: true,
    title: "Otwierają przychodnię!",
    text: "Kochana Sówko! W Sowiogrodzie, zaraz za Pralnią, otwiera się przychodnia „Anty-Bul”. Szyld malował Bartek, a Bartek pisze tak, jak słyszy. Przyjmuje tam sześciu lekarzy — od brzuszka, dzioba, piór, pazurów i oczu, a szósty… no właśnie, nikt nie wie. Mieszkańców ciągle coś buli, więc lekarze proszą Cię o pomoc: przynieś im składniki, a lekarstwo zanieś choremu. Raz dziennie możesz też wziąć zabieg dla siebie. Mnie buli tylko tęsknota — Wujek Roman",
    gift: Object.freeze({}),
  },
  // Mrozy (Analiza 14, M1): list „Idą mrozy” rano 24. dnia jesieni (albo później tej jesieni — gracze, którzy mają ten
  // dzień za sobą, dostają go pierwszego jesiennego ranka po aktualizacji). Od niego liczy się, od której zimy działa
  // mróz (sim/frost.js, `frostArmed`). W kopercie Słomiane kapturki. Najnowszy list samouczka (o Pralni) zostaje na
  // końcu.
  {
    ...FROST_LETTER,
    day: 1,
    when: (state) => {
      const calendar = calendarOf(state.day);
      return calendar.season === "jesien" && calendar.seasonDay >= FROST.letterDay;
    },
    frost: true,
    gift: Object.freeze({ [COVER.key]: COVER.gift }),
  },
  // Etap 4 (PR3, Analiza 10, rozdz. 5.1): Pralnia pod Bąbelkiem — rano, gdy Sówka ma Rangę Miasteczka 2 i co najmniej
  // 40. dzień (gracze, którzy to już mają — pierwszego ranka po aktualizacji). Od tego listu odnowienie pralni jest
  // w ofercie Stolarni (`letter` w data/upgrades.js).
  {
    id: "list-pralnia",
    day: LAUNDRY_LETTER.day,
    when: (state) => townRank(state) >= LAUNDRY_LETTER.rank,
    title: "Pralnia dla Ciebie!",
    text: "Kochana Sówko! Kupiłem dla Ciebie starą pralnię w Sowiogrodzie — tę z zabitymi oknami, między Kuźnią a Placem wędrowców. Puchacz Bartek ją odnowi: w Stolarni weźmie 4000 Dziupaków i 20 kwiatów (żeby pachniało!). Mieszkańcy będą przynosić kosze z praniem — upierzesz je w balii, wysuszysz na sznurku na podwórku i wydasz za Dziupaki. Bąbelkowo pozdrawiam — Wujek Roman",
    gift: Object.freeze({}),
  },
]);

// List po identyfikatorze (nieznany — null).
export const letterById = (id) => LETTERS.find((letter) => letter.id === id) || null;
