// Sowia Akademia (Analiza 2, rozdz. 4.2; Analiza 3, E9b) — jeden system postępu dla wszystkich gier: zadania dnia
// (3, z różnych gier) i zadanie tygodnia → XP i piórka, trwałe osiągnięcia, poziom gracza. Metryki pochodzą wprost
// ze zdarzeń SowieProgress (`academyCalls`), a stan jest w profilu (`profil.academy`) przez SowieCloud.
// Zastępuje klasyczny shared/sowie-academy.js (wersja 2 zapisu — dane przechodzą bez strat) i „most” z okresu
// przejściowego E4–E8. W przeglądarce instaluje `window.SowieAcademy` (Galeria i zakładka „Sowa” czytają migawkę).
import { EVENTS } from "./progress-events.js";
import { ACHIEVEMENT_ICONS } from "./achievement-icons.js";

export const VERSION = 3;

// Zadania dnia: game — gra (różne gry w jednym dniu) albo "any" (zdarzenia z dowolnej gry zręcznościowej);
// type "max" — najlepszy wynik dnia, "delta" — przyrost metryki od początku dnia; nagroda — zadanie do gry, którą
// zdobywa się w evencie: do tej chwili nie jest losowane (tak samo osiągnięcia z polem nagroda nie są pokazywane);
// po — metryka, która musi już być większa od zera (zadania z Sowim Pupilem dopiero po przygarnięciu zwierzątka).
export const TASK_POOL = Object.freeze([
  {
    id: "runner-distance",
    game: "runner",
    metric: "runnerDistance",
    type: "max",
    target: 500,
    label: "Przebiegnij 500 m w Sowiej Ucieczce",
  },
  {
    id: "runner-score",
    game: "runner",
    metric: "runnerScore",
    type: "max",
    target: 1200,
    label: "Zdobądź 1200 pkt w Sowiej Ucieczce",
  },
  {
    id: "jumper-height",
    game: "jumper",
    metric: "jumperHeight",
    type: "max",
    target: 120,
    label: "Wznieś się na 120 m w Sowie w Chmurach",
  },
  {
    id: "jumper-streak",
    game: "jumper",
    metric: "jumperStreak",
    type: "max",
    target: 5,
    label: "Wyląduj idealnie 5 razy z rzędu w Sowie w Chmurach",
  },
  {
    id: "sowa3-score",
    game: "sowa3",
    metric: "sowa3Score",
    type: "max",
    target: 900,
    label: "Zdobądź 900 pkt w Sowich Torach",
  },
  {
    id: "sowa3-combo",
    game: "sowa3",
    metric: "sowa3Combo",
    type: "max",
    target: 6,
    label: "Osiągnij combo 6 w Sowich Torach",
  },
  {
    id: "ogrody-clicks",
    game: "ogrody",
    metric: "ogrodyClicks",
    type: "delta",
    target: 30,
    label: "Zbierz liście ręcznie 30 razy w Sowich Ogrodach",
  },
  {
    id: "ogrody-buys",
    game: "ogrody",
    metric: "ogrodyBuys",
    type: "delta",
    target: 8,
    label: "Kup 8 roślin lub ulepszeń w Sowich Ogrodach",
  },
  {
    id: "ogrody-watering",
    game: "ogrody",
    metric: "ogrodyWatering",
    type: "delta",
    target: 3,
    label: "Podlej ogród 3 razy",
  },
  {
    id: "szklarnia-rooms",
    game: "szklarnia",
    metric: "szklarniaRooms",
    type: "max",
    target: 4,
    label: "Odnów 4 pomieszczenia w Łącz i Hoduj",
  },
  {
    id: "szklarnia-goats",
    game: "szklarnia",
    metric: "szklarniaGoats",
    type: "delta",
    target: 2,
    label: "Użyj 2 kózek w Łącz i Hoduj",
  },
  {
    id: "szklarnia-hybrid",
    game: "szklarnia",
    metric: "szklarniaHybrids",
    type: "max",
    target: 1,
    label: "Wyhoduj hybrydę w Łącz i Hoduj",
  },
  // Sowie Trójki (od M5): wygrane poziomy, combo w jednym poziomie, wyklute pisklęta.
  {
    id: "trojki-wins",
    game: "trojki",
    metric: "trojkiWins",
    type: "delta",
    target: 2,
    label: "Wygraj 2 poziomy w Sowich Trójkach",
  },
  {
    id: "trojki-combo",
    game: "trojki",
    metric: "trojkiCombo",
    type: "max",
    target: 4,
    label: "Zrób combo ×4 w Sowich Trójkach",
  },
  {
    id: "trojki-owlet",
    game: "trojki",
    metric: "trojkiOwlets",
    type: "delta",
    target: 1,
    label: "Sprowadź jajko do gniazda w Sowich Trójkach",
  },
  // Sowia Farma (F9, Analiza 8 rozdz. 15.2): zebrane plony, przepędzone szkodniki i zamówienia z tablicy — przyrosty.
  {
    id: "farma-harvest",
    game: "farma",
    metric: "farmaHarvest",
    type: "delta",
    target: 15,
    label: "Zbierz 15 plonów w Sowiej Farmie",
  },
  {
    id: "farma-shoo",
    game: "farma",
    metric: "farmaShooed",
    type: "delta",
    target: 3,
    label: "Przepędź 3 gołębie albo dziki w Sowiej Farmie",
  },
  {
    id: "farma-order",
    game: "farma",
    metric: "farmaOrders",
    type: "delta",
    target: 1,
    label: "Zrealizuj zamówienie z tablicy w Sowiej Farmie",
  },
  // Kopalnia Sowiej Farmy (etap K9, Analiza 9 rozdz. 12): najgłębszy poziom dzisiejszej wyprawy (dowolne miejsce
  // wyprawy) i przepędzone ćmy oraz szkodniki — przyrost.
  {
    id: "farma-depth",
    game: "farma",
    metric: "farmaRunDepth",
    type: "max",
    target: 10,
    label: "Zejdź na 10. poziom wyprawy w Sowiej Farmie",
  },
  {
    id: "farma-moths",
    game: "farma",
    metric: "farmaMoths",
    type: "delta",
    target: 15,
    label: "Przepędź 15 ciem albo szkodników na wyprawach w Sowiej Farmie",
  },
  // Przyjaźnie Sowiej Farmy (etap 3, P6, Analiza 9 rozdz. 10.9): prezenty — przyrost od rana (każdej osobie raz
  // dziennie, więc 2 prezenty = 2 osoby).
  {
    id: "farma-gifts",
    game: "farma",
    metric: "farmaGifts",
    type: "delta",
    target: 2,
    label: "Daj prezent dwóm przyjaciołom w Sowiej Farmie",
  },
  // Kuchnia Sowiej Farmy (etap 4, KU5, Analiza 10 rozdz. 4.8): ugotowane dania — przyrost od rana.
  {
    id: "farma-cook",
    game: "farma",
    metric: "farmaCooked",
    type: "delta",
    target: 3,
    label: "Ugotuj 3 dania w Sowiej Farmie",
  },
  // Pralnia Sowiej Farmy (etap 4, PR7, Analiza 10 rozdz. 5.9): wydane kosze z praniem — przyrost od rana.
  {
    id: "farma-wash",
    game: "farma",
    metric: "farmaWashed",
    type: "delta",
    target: 2,
    label: "Wypierz 2 kosze w Sowiej Farmie",
  },
  // Zagroda Sowiej Farmy (etap 4, Z4, Analiza 11 rozdz. 11): pogłaskane roślinki-zwierzątka — przyrost od rana.
  {
    id: "farma-pet",
    game: "farma",
    metric: "farmaPetted",
    type: "delta",
    target: 3,
    label: "Pogłaszcz 3 roślinki w Zagrodzie Sowiej Farmy",
  },
  // Las za farmą Sowiej Farmy (L6, Analiza 13 rozdz. 10): zebrane rzeczy z runa — przyrost od rana (stan farmy).
  {
    id: "farma-forage",
    game: "farma",
    metric: "farmaForaged",
    type: "delta",
    target: 8,
    label: "Zbierz 8 rzeczy w Lesie za farmą",
  },
  // Sowi Pupil (Analiza 17): zabawy i zadbany dzień — przyrosty od rana (stan gry).
  {
    id: "pupil-play",
    game: "pupil",
    po: "pupilPets",
    metric: "pupilPlays",
    type: "delta",
    target: 2,
    label: "Pobaw się 2 razy ze swoim Pupilem",
  },
  {
    id: "pupil-care",
    game: "pupil",
    po: "pupilPets",
    metric: "pupilCared",
    type: "delta",
    target: 1,
    label: "Zadbaj o Brzuszek, Humor i Czystość swojego Pupila",
  },
  // Sowie Fiolki (nagroda za event Sowa Alchemik): ułożone plansze — przyrost, kolory planszy — najwięcej dziś.
  {
    id: "fiolki-boards",
    game: "fiolki",
    nagroda: "gra:fiolki",
    metric: "fiolkiSolved",
    type: "delta",
    target: 2,
    label: "Ułóż 2 plansze w Sowich Fiolkach",
  },
  {
    id: "fiolki-colors",
    game: "fiolki",
    nagroda: "gra:fiolki",
    metric: "fiolkiColors",
    type: "max",
    target: 6,
    label: "Ułóż w Sowich Fiolkach planszę z co najmniej 6 kolorami",
  },
  {
    id: "any-leaves",
    game: "any",
    metric: "leaves",
    type: "delta",
    target: 150,
    label: "Zbierz 150 liści w grach zręcznościowych",
  },
  { id: "any-goats", game: "any", metric: "goatsCaught", type: "delta", target: 3, label: "Złap 3 skaczące kózki" },
  { id: "any-near", game: "any", metric: "nearMisses", type: "delta", target: 5, label: "Zrób 5 uników „O włos!”" },
  {
    id: "any-whale",
    game: "any",
    metric: "whaleRides",
    type: "delta",
    target: 1,
    label: "Wybierz się na przygodę z humbakiem",
  },
]);

export const DAILY_REWARD = Object.freeze({ xp: 50, feathers: 5 });
export const WEEKLY = Object.freeze({ target: 3, xp: 140, feathers: 15, label: "Zagraj w 3 różne gry w tym tygodniu" });

// Osiągnięcia (trwałe): goals — lista [źródło, próg] jak w Galerii (źródło: metryka, "level" albo "feathers").
// Ikonka (`icon`) każdego osiągnięcia to rysunek SVG z shared/meta/achievement-icons.js (od zadania 6.12, 2026-12-21 —
// także 22 dawne osiągnięcia, które miały emoji).
export const ACHIEVEMENTS = Object.freeze([
  {
    id: "pierwsze-kroki",
    icon: ACHIEVEMENT_ICONS["pierwsze-kroki"],
    label: "Pierwsze kroki",
    // Od M5 (2026-11-23) także Sowie Trójki, od F9 (2026-12-01) Sowia Farma, od 2026-12-29 Sowi Pupil — zdobyte
    // osiągnięcie zostaje (academy.achievements), nikt go nie traci.
    text: "Zagraj w każdą z ośmiu gier.",
    goals: [
      ["runnerVisits", 1],
      ["jumperVisits", 1],
      ["sowa3Visits", 1],
      ["ogrodyVisits", 1],
      ["szklarniaVisits", 1],
      ["trojkiVisits", 1],
      ["farmaVisits", 1],
      ["pupilVisits", 1],
    ],
    xp: 100,
    feathers: 10,
  },
  {
    id: "zbieraczka",
    icon: ACHIEVEMENT_ICONS.zbieraczka,
    label: "Zbieraczka liści",
    text: "Zbierz 1000 liści w grach zręcznościowych.",
    goals: [["leaves", 1000]],
    xp: 80,
    feathers: 8,
  },
  {
    id: "kozia-przyjaciolka",
    icon: ACHIEVEMENT_ICONS["kozia-przyjaciolka"],
    label: "Kozia przyjaciółka",
    text: "Złap 25 skaczących kózek.",
    goals: [["goatsCaught", 25]],
    xp: 80,
    feathers: 8,
  },
  {
    id: "mistrzyni-unikow",
    icon: ACHIEVEMENT_ICONS["mistrzyni-unikow"],
    label: "Mistrzyni uników",
    text: "Zrób 50 uników „O włos!”.",
    goals: [["nearMisses", 50]],
    xp: 80,
    feathers: 8,
  },
  {
    id: "przyjaciolka-humbaka",
    icon: ACHIEVEMENT_ICONS["przyjaciolka-humbaka"],
    label: "Przyjaciółka humbaka",
    text: "Przeżyj 10 przygód z humbakiem.",
    goals: [["whaleRides", 10]],
    xp: 80,
    feathers: 8,
  },
  {
    id: "maratonka",
    icon: ACHIEVEMENT_ICONS.maratonka,
    label: "Maratonka",
    text: "Przebiegnij 3000 m w Sowiej Ucieczce.",
    goals: [["runnerDistance", 3000]],
    xp: 100,
    feathers: 10,
  },
  {
    id: "mistrzyni-torow",
    icon: ACHIEVEMENT_ICONS["mistrzyni-torow"],
    label: "Mistrzyni Torów",
    text: "Ukończ kampanię Sowich Torów.",
    goals: [["sowa3Finishes", 1]],
    xp: 100,
    feathers: 10,
  },
  {
    id: "podniebna",
    icon: ACHIEVEMENT_ICONS.podniebna,
    label: "Podniebna",
    text: "Wznieś się na 1000 m w Sowie w Chmurach.",
    goals: [["jumperHeight", 1000]],
    xp: 100,
    feathers: 10,
  },
  {
    id: "ogrodniczka",
    icon: ACHIEVEMENT_ICONS.ogrodniczka,
    label: "Wielka ogrodniczka",
    text: "Wykonaj Wielkie Przesadzanie w Sowich Ogrodach.",
    goals: [["ogrodyPrestiges", 1]],
    xp: 100,
    feathers: 10,
  },
  {
    id: "architektka",
    icon: ACHIEVEMENT_ICONS.architektka,
    label: "Architektka szklarni",
    text: "Odnów wszystkie 10 pomieszczeń w Łącz i Hoduj.",
    goals: [["szklarniaRooms", 10]],
    xp: 120,
    feathers: 12,
  },
  {
    id: "hodowczyni",
    icon: ACHIEVEMENT_ICONS.hodowczyni,
    label: "Hodowczyni hybryd",
    text: "Wyhoduj 5 hybryd w Łącz i Hoduj.",
    goals: [["szklarniaHybrids", 5]],
    xp: 80,
    feathers: 8,
  },
  {
    id: "wytrwala",
    icon: ACHIEVEMENT_ICONS.wytrwala,
    label: "Wytrwała sówka",
    text: "Rozegraj 50 biegów i lotów.",
    goals: [["runs", 50]],
    xp: 80,
    feathers: 8,
  },
  {
    id: "trojkowa-sowka",
    icon: ACHIEVEMENT_ICONS["trojkowa-sowka"],
    label: "Trójkowa sówka",
    text: "Zdobądź 3 gwiazdki na 15 poziomach Sowich Trójek.",
    goals: [["trojkiThree", 15]],
    xp: 100,
    feathers: 10,
  },
  {
    id: "sowie-gniazdo",
    icon: ACHIEVEMENT_ICONS["sowie-gniazdo"],
    label: "Sowie gniazdo",
    text: "Wykluj 10 piskląt w Sowich Trójkach.",
    goals: [["trojkiOwlets", 10]],
    xp: 80,
    feathers: 8,
  },
  // Sowia Farma (F9): gatunki roślin, przepędzone szkodniki (gołębie i dziki), Ranga w Sowiogrodzie.
  {
    id: "zielona-lapka",
    icon: ACHIEVEMENT_ICONS["zielona-lapka"],
    label: "Zielona łapka",
    text: "Wyhoduj 25 gatunków roślin w Sowiej Farmie.",
    goals: [["farmaSpecies", 25]],
    xp: 100,
    feathers: 10,
  },
  {
    id: "sowi-straznik",
    icon: ACHIEVEMENT_ICONS["sowi-straznik"],
    label: "Sowi strażnik",
    text: "Przepędź 50 gołębi i dzików w Sowiej Farmie.",
    goals: [["farmaShooed", 50]],
    xp: 80,
    feathers: 8,
  },
  {
    id: "przyjaciolka-sowiogrodu",
    icon: ACHIEVEMENT_ICONS["przyjaciolka-sowiogrodu"],
    label: "Przyjaciółka Sowiogrodu",
    text: "Zdobądź 5. Rangę w Sowiogrodzie (Sowia Farma).",
    goals: [["farmaRank", 5]],
    xp: 120,
    feathers: 12,
  },
  // Kopalnia Sowiej Farmy (K9): rekord kopalni, bossowie wypraw, obronione kózki i skamieniałości w gablocie (8 —
  // wszystkie z SowiaFarma/data/mine.js, FOSSIL_IDS; test farma-akademia pilnuje tej liczby).
  {
    id: "gorniczka",
    icon: ACHIEVEMENT_ICONS.gorniczka,
    label: "Górniczka",
    text: "Zejdź na 25. poziom kopalni w Sowiej Farmie.",
    goals: [["farmaMineDepth", 25]],
    xp: 120,
    feathers: 12,
  },
  {
    id: "pogromczyni-ciem",
    icon: ACHIEVEMENT_ICONS["pogromczyni-ciem"],
    label: "Pogromczyni Ciem",
    text: "Pokonaj 5 bossów na wyprawach w Sowiej Farmie (Ćma Księżycowa, królowe i olbrzymy).",
    goals: [["farmaBosses", 5]],
    xp: 120,
    feathers: 12,
  },
  {
    id: "pasterka-kozek",
    icon: ACHIEVEMENT_ICONS["pasterka-kozek"],
    label: "Pasterka kózek",
    text: "Obroń 5 kózek przed pająkami w kopalni Sowiej Farmy.",
    goals: [["farmaGoatsSaved", 5]],
    xp: 100,
    feathers: 10,
  },
  {
    id: "kolekcjonerka",
    icon: ACHIEVEMENT_ICONS.kolekcjonerka,
    label: "Kolekcjonerka",
    text: "Znajdź wszystkie 8 skamieniałości do gabloty w Sowiej Farmie.",
    goals: [["farmaFossils", 8]],
    xp: 120,
    feathers: 12,
  },
  // Przyjaźnie Sowiej Farmy (etap 3, P6): 3 przyjaciół z 10 kwiatkami i wszyscy mieszkańcy Sowiogrodu (12 — bez
  // wędrownych gości; SowiaFarma/data/friends.js, FRIEND_IDS — test farma-akademia pilnuje tej liczby) z co najmniej
  // 6 kwiatkami. Ikonki rysowane (SVG — shared/meta/achievement-icons.js), bez emoji.
  {
    id: "dusza-towarzystwa",
    icon: ACHIEVEMENT_ICONS["dusza-towarzystwa"],
    label: "Dusza towarzystwa",
    text: "Zaprzyjaźnij się na 10 kwiatków z 3 osobami w Sowiej Farmie.",
    goals: [["farmaFriends", 3]],
    xp: 120,
    feathers: 12,
  },
  {
    id: "przyjaciolka-miasteczka",
    icon: ACHIEVEMENT_ICONS["przyjaciolka-miasteczka"],
    label: "Przyjaciółka całego miasteczka",
    text: "Zbierz co najmniej 6 kwiatków przyjaźni u każdego z 12 mieszkańców Sowiogrodu (Sowia Farma).",
    goals: [["farmaTown", 12]],
    xp: 150,
    feathers: 15,
  },
  // Sowie Drzewko (etap 3, P8): pąki za 20 listków w drzewku naraz (najwięcej kiedykolwiek — przesadzenie nie zabiera).
  {
    id: "rozlozyste-drzewko",
    icon: ACHIEVEMENT_ICONS["rozlozyste-drzewko"],
    label: "Rozłożyste drzewko",
    text: "Rozwiń pąki za 20 listków w Sowim Drzewku (Sowia Farma).",
    goals: [["farmaTree", 20]],
    xp: 120,
    feathers: 12,
  },
  // Zielnik (Sowia Farma, etap R7 — Analiza 12): różne gatunki wyhodowanych roślin (`farmaSpecies`, ta sama metryka co
  // „Zielona łapka”) — 30, 60 i 90 z 96 w katalogu. Ikonki rysowane (otwarta księga, 1–3 gwiazdki).
  {
    id: "zielnik-30",
    icon: ACHIEVEMENT_ICONS["zielnik-30"],
    label: "Zielnik",
    text: "Wyhoduj 30 różnych gatunków roślin w Sowiej Farmie.",
    goals: [["farmaSpecies", 30]],
    xp: 100,
    feathers: 10,
  },
  {
    id: "zielnik-60",
    icon: ACHIEVEMENT_ICONS["zielnik-60"],
    label: "Pełny zielnik",
    text: "Wyhoduj 60 różnych gatunków roślin w Sowiej Farmie.",
    goals: [["farmaSpecies", 60]],
    xp: 150,
    feathers: 15,
  },
  {
    id: "zielnik-90",
    icon: ACHIEVEMENT_ICONS["zielnik-90"],
    label: "Wielki zielnik",
    text: "Wyhoduj 90 różnych gatunków roślin w Sowiej Farmie — także tych niezwykłych.",
    goals: [["farmaSpecies", 90]],
    xp: 200,
    feathers: 20,
  },
  // Kuchnia Sowiej Farmy (etap 4, KU5): różne ugotowane dania (`farmaDishes`) — 10 i 25 z 28 przepisów (od Z3 — z 41). Ikonki rysowane
  // (miedziany garnek z zupą, czapka kucharska z gwiazdką).
  {
    id: "kucharka",
    icon: ACHIEVEMENT_ICONS.kucharka,
    label: "Kucharka",
    text: "Ugotuj 10 różnych dań w Kuchni Sowiej Farmy.",
    goals: [["farmaDishes", 10]],
    xp: 100,
    feathers: 10,
  },
  {
    id: "szefowa-kuchni",
    icon: ACHIEVEMENT_ICONS["szefowa-kuchni"],
    label: "Szefowa kuchni",
    text: "Ugotuj 25 różnych dań w Kuchni Sowiej Farmy.",
    goals: [["farmaDishes", 25]],
    xp: 150,
    feathers: 15,
  },
  // Zagroda Sowiej Farmy (etap 4, Z4): składnik od każdej z 5 roślinek-zwierzątek (`farmaPenSpecies` — Mlecz-krówka,
  // Kurkowy krzaczek, Boczkowiec, Wełnianka-owieczka, Kaczeńczyk) i 100 zebranych jajek (kurze i kacze, `farmaEggs`).
  // Ikonki rysowane (płotek z serduszkiem i pięcioma kwiatkami, koszyk pełen jajek).
  {
    id: "zagroda-w-komplecie",
    icon: ACHIEVEMENT_ICONS["zagroda-w-komplecie"],
    label: "Zagroda w komplecie",
    text: "Zbierz składnik od każdej z 5 roślinek-zwierzątek w Zagrodzie Sowiej Farmy.",
    goals: [["farmaPenSpecies", 5]],
    xp: 120,
    feathers: 12,
  },
  {
    id: "sto-jajek",
    icon: ACHIEVEMENT_ICONS["sto-jajek"],
    label: "Sto jajek",
    text: "Zbierz 100 jajek w Zagrodzie Sowiej Farmy (kurze i kacze).",
    goals: [["farmaEggs", 100]],
    xp: 120,
    feathers: 12,
  },
  // Pralnia pod Bąbelkiem Sowiej Farmy (etap 4, PR7): wydane kosze (`farmaBaskets`) i kosze na trzy gwiazdki
  // (`farmaGoldBaskets`) — stan farmy. Ikonki rysowane (miętowa pralka z bąbelkami, kosz prania z trzema gwiazdkami).
  {
    id: "pralnia-pod-babelkiem",
    icon: ACHIEVEMENT_ICONS["pralnia-pod-babelkiem"],
    label: "Pralnia pod Bąbelkiem",
    text: "Wydaj 50 koszy z praniem w Pralni pod Bąbelkiem Sowiej Farmy.",
    goals: [["farmaBaskets", 50]],
    xp: 120,
    feathers: 12,
  },
  {
    id: "babelkowa-mistrzyni",
    icon: ACHIEVEMENT_ICONS["babelkowa-mistrzyni"],
    label: "Bąbelkowa mistrzyni",
    text: "Wydaj 25 koszy na trzy gwiazdki w Pralni pod Bąbelkiem Sowiej Farmy.",
    goals: [["farmaGoldBaskets", 25]],
    xp: 150,
    feathers: 15,
  },
  // Las za farmą Sowiej Farmy (L6): zebrane runo (`farmaForaged`), przegonione chochliki Pracu Pracu (`farmaImps`)
  // i ćmy w Albumie ciem (`farmaAlbum`, 12 — SowiaFarma/data/forest.js, MOTH_IDS; test farma-las-akademia pilnuje tej
  // liczby) — stan farmy. Ikonki rysowane (koszyk z runem, śpiący chochlik pod choinką, album z ćmą).
  {
    id: "lesna-zbieraczka",
    icon: ACHIEVEMENT_ICONS["lesna-zbieraczka"],
    label: "Leśna zbieraczka",
    text: "Zbierz 300 rzeczy z runa w Lesie za farmą Sowiej Farmy.",
    goals: [["farmaForaged", 300]],
    xp: 120,
    feathers: 12,
  },
  {
    id: "cisza-w-lesie",
    icon: ACHIEVEMENT_ICONS["cisza-w-lesie"],
    label: "Cisza w Lesie",
    text: "Przegoń 100 chochlików Pracu Pracu z Lasu za farmą Sowiej Farmy.",
    goals: [["farmaImps", 100]],
    xp: 120,
    feathers: 12,
  },
  {
    id: "album-ciem",
    icon: ACHIEVEMENT_ICONS["album-ciem"],
    label: "Album ciem",
    text: "Zbierz w Albumie ciem wszystkie 12 ciem z Lasu za farmą Sowiej Farmy.",
    goals: [["farmaAlbum", 12]],
    xp: 150,
    feathers: 15,
  },
  // Sowi Pupil (Analiza 17): żadne nie wymaga grania dzień po dniu. Ikonki rysowane (koszyk, miarka, miseczka, plaster,
  // kotylion, trzy główki).
  {
    id: "nowy-domownik",
    icon: ACHIEVEMENT_ICONS["nowy-domownik"],
    label: "Nowy domownik",
    text: "Przygarnij zwierzątko w Sowim Pupilu.",
    goals: [["pupilPets", 1]],
    xp: 60,
    feathers: 6,
  },
  {
    id: "ale-zmiana",
    icon: ACHIEVEMENT_ICONS["ale-zmiana"],
    label: "Ale zmiana!",
    text: "Zobacz pierwszy Wielki dzień w Sowim Pupilu — z Maluszka robi się Brzdąc.",
    goals: [["pupilStage", 2]],
    xp: 80,
    feathers: 8,
  },
  {
    id: "smakowanie-swiata",
    icon: ACHIEVEMENT_ICONS["smakowanie-swiata"],
    label: "Smakowanie świata",
    text: "Poznaj wszystkie smaki jednego gatunku w Sowim Pupilu.",
    goals: [["pupilTastes", 1]],
    xp: 100,
    feathers: 10,
  },
  {
    id: "dzielny-pacjent",
    icon: ACHIEVEMENT_ICONS["dzielny-pacjent"],
    label: "Dzielny pacjent",
    text: "Wylecz drobną dolegliwość w Apteczce Sowiego Pupila.",
    goals: [["pupilStickers", 1]],
    xp: 80,
    feathers: 8,
  },
  {
    id: "duma-opiekuna",
    icon: ACHIEVEMENT_ICONS["duma-opiekuna"],
    label: "Duma opiekuna",
    text: "Wychowaj w Sowim Pupilu dorosłe zwierzątko.",
    goals: [["pupilStage", 4]],
    xp: 150,
    feathers: 15,
  },
  {
    id: "cala-gromadka",
    icon: ACHIEVEMENT_ICONS["cala-gromadka"],
    label: "Cała gromadka",
    text: "Przygarnij Kózkę, Sówkę i Humbaczka w Sowim Pupilu.",
    goals: [["pupilSpecies", 3]],
    xp: 150,
    feathers: 15,
  },
  // Sowie Fiolki — widać je dopiero po zdobyciu gry: pierwsza plansza, 25 plansz, poziom Wielkie Dzieło (5. z LEVELS)
  // i 5 różnych ułożonych własnych mieszanek. Ikonki rysowane (fiolka, stojak, złota kolba, zlewka).
  {
    id: "pierwsza-fiolka",
    icon: ACHIEVEMENT_ICONS["pierwsza-fiolka"],
    nagroda: "gra:fiolki",
    label: "Pierwsza fiolka",
    text: "Ułóż pierwszą planszę w Sowich Fiolkach.",
    goals: [["fiolkiSolved", 1]],
    xp: 60,
    feathers: 6,
  },
  {
    id: "pelny-stojak",
    icon: ACHIEVEMENT_ICONS["pelny-stojak"],
    nagroda: "gra:fiolki",
    label: "Pełny stojak",
    text: "Ułóż 25 plansz w Sowich Fiolkach.",
    goals: [["fiolkiSolved", 25]],
    xp: 100,
    feathers: 10,
  },
  {
    id: "wielkie-dzielo",
    icon: ACHIEVEMENT_ICONS["wielkie-dzielo"],
    nagroda: "gra:fiolki",
    label: "Wielkie Dzieło",
    text: "Ułóż planszę na poziomie Wielkie Dzieło w Sowich Fiolkach.",
    goals: [["fiolkiLevel", 5]],
    xp: 150,
    feathers: 15,
  },
  {
    id: "wlasna-receptura",
    icon: ACHIEVEMENT_ICONS["wlasna-receptura"],
    nagroda: "gra:fiolki",
    label: "Własna receptura",
    text: "Ułóż 5 różnych własnych mieszanek w Sowich Fiolkach.",
    goals: [["fiolkiMixes", 5]],
    xp: 120,
    feathers: 12,
  },
  {
    id: "prymuska",
    icon: ACHIEVEMENT_ICONS.prymuska,
    label: "Prymuska Akademii",
    text: "Osiągnij 10. poziom Akademii.",
    goals: [["level", 10]],
    xp: 150,
    feathers: 15,
  },
]);

// Gry zręcznościowe (liczniki całego biegu); inne źródła zdarzeń, np. Laboratorium, nie zmieniają Akademii.
export const ARCADE_GAMES = Object.freeze(["runner", "jumper", "sowa3"]);

// Liczba albo null (wartości spoza liczb nie trafiają do metryk).
const number = (value) => (Number.isFinite(Number(value)) ? Number(value) : null);

/** Dzień (UTC) zadań: „2026-10-05”. */
export function dayKey(ms = Date.now()) {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Tydzień (poniedziałek UTC): „2026-10-05”. */
export function weekKey(ms = Date.now()) {
  const date = new Date(ms);
  const copy = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = copy.getUTCDay() || 7;
  copy.setUTCDate(copy.getUTCDate() - day + 1);
  return copy.toISOString().slice(0, 10);
}

// Skrót FNV-1a tekstu (ziarno losowania zadań dnia z daty — ten sam wybór na każdym urządzeniu).
function hash(value) {
  let result = 2166136261;
  for (const character of String(value)) {
    result ^= character.charCodeAt(0);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

/** Poziom z XP: 100 XP na 2. poziom, każdy kolejny o 35 XP więcej. → { level, current, needed } */
export function levelInfo(xp = 0) {
  let level = 1;
  let remaining = Math.max(0, Number(xp) || 0);
  let needed = 100;
  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 100 + (level - 1) * 35;
  }
  return { level, current: remaining, needed };
}

// Pusty stan Akademii (bieżąca wersja zapisu, zero XP i piórek).
export function defaultAcademy(now = Date.now()) {
  return {
    version: VERSION,
    xp: 0,
    feathers: 0,
    metrics: {},
    daily: null,
    weekly: null,
    awards: {},
    achievements: {},
    updatedAt: now,
  };
}

/** Stan z profilu (wersja 2 dawnej Akademii albo 3) → kopia robocza w wersji 3. */
export function normalizeAcademy(raw, now = Date.now()) {
  if (!raw || typeof raw !== "object") return defaultAcademy(now);
  return JSON.parse(
    JSON.stringify({
      ...defaultAcademy(now),
      ...raw,
      version: VERSION,
      xp: Math.max(0, Number(raw.xp) || 0),
      feathers: Math.max(0, Number(raw.feathers) || 0),
      metrics: { ...(raw.metrics || {}) },
      awards: { ...(raw.awards || {}) },
      achievements: { ...(raw.achievements || {}) },
    }),
  );
}

// Brak informacji o nagrodach = gracz jeszcze ich nie ma.
const noPrizes = () => false;

/**
 * Zadania dnia: 3 z puli, deterministycznie z daty, z różnych gier (grupa "any" liczy się jak jedna gra). Zadania do gry,
 * którą zdobywa się w evencie, są w puli dopiero, gdy `hasPrize(nagroda)` — inaczej gracz dostałby zadanie nie do zrobienia.
 * Tak samo zadania z polem `po`: dopiero, gdy ta metryka jest większa od zera.
 */
export function createDaily(state, now = Date.now(), hasPrize = noPrizes) {
  const day = dayKey(now);
  const pool = TASK_POOL.filter(
    (task) => (!task.nagroda || hasPrize(task.nagroda)) && (!task.po || Number(state.metrics?.[task.po]) > 0),
  );
  const selected = [];
  const games = new Set();
  let cursor = hash(day);
  while (selected.length < 3 && pool.length) {
    cursor = Math.imul(cursor ^ (cursor >>> 15), 2246822519) >>> 0;
    const candidate = pool.splice(cursor % pool.length, 1)[0];
    if (games.has(candidate.game) && pool.some((entry) => !games.has(entry.game))) continue;
    games.add(candidate.game);
    selected.push({
      ...candidate,
      key: `${day}:${candidate.id}`,
      baseline: candidate.type === "delta" ? Number(state.metrics[candidate.metric] || 0) : 0,
      complete: false,
      rewarded: false,
    });
  }
  return { day, metrics: {}, missions: selected };
}

// Zadanie tygodnia: zagraj w WEEKLY.target różnych gier w tym tygodniu.
export function createWeekly(now = Date.now()) {
  return { week: weekKey(now), games: [], target: WEEKLY.target, complete: false, rewarded: false };
}

/** Wartość źródła celu (osiągnięcia, zdjęcia Galerii): poziom, piórka, liczba osiągnięć albo metryka. */
export function goalValue(state, source) {
  if (source === "level") return levelInfo(state.xp).level;
  if (source === "feathers") return Number(state.feathers || 0);
  if (source === "achievements") return Object.keys(state.achievements || {}).length;
  return Number(state.metrics?.[source] || 0);
}

/** Postęp osiągnięcia: { share 0–1, goals: [{ source, target, value, done }], done }. */
export function achievementProgress(achievement, state) {
  const goals = achievement.goals.map(([source, target]) => {
    const value = goalValue(state, source);
    return { source, target, value: Math.min(value, target), done: value >= target };
  });
  const share = goals.reduce((sum, goal) => sum + goal.value / goal.target, 0) / goals.length;
  return { share, goals, done: goals.every((goal) => goal.done) };
}

/**
 * Zdarzenie SowieProgress → lista wywołań record(gra, metryka, wartość, tryb) (czysta funkcja). Koniec biegu:
 * metryki gry (wynik, dystans / wysokość, combo, seria, ukończenie) i liczniki z całego biegu (`detail.run`: liście,
 * kózki, uniki, humbak, gorączka) do zadań „z dowolnej gry” i osiągnięć; gry idle — postęp; wizyta — licznik wizyt.
 */
export function academyCalls(type, detail = {}) {
  const calls = [];
  // Dopisuje wywołanie record, gdy wartość jest liczbą.
  const push = (gameId, metric, value, mode = "max") => {
    const numeric = number(value);
    if (numeric !== null) calls.push([gameId, metric, numeric, mode]);
  };
  const game = detail.gameId;
  if (type === EVENTS.RUN_ENDED) {
    if (game === "runner") {
      push(game, "runnerScore", detail.score);
      push(game, "runnerDistance", detail.distance);
      push(game, "runnerLeafChain", detail.bestChain);
    } else if (game === "jumper") {
      push(game, "jumperScore", detail.score);
      push(game, "jumperHeight", detail.height);
      push(game, "jumperStreak", detail.bestStreak);
    } else if (game === "sowa3") {
      push(game, "sowa3Score", detail.score);
      push(game, "sowa3Combo", detail.bestCombo);
      if (detail.finished) push(game, "sowa3Finishes", 1, "add");
    }
    if (ARCADE_GAMES.includes(game) && detail.run) {
      const run = detail.run;
      push(game, "runs", 1, "add");
      if (run.leaves > 0) push(game, "leaves", run.leaves, "add");
      if (run.goats > 0) push(game, "goatsCaught", run.goats, "add");
      if (run.nearMisses > 0) push(game, "nearMisses", run.nearMisses, "add");
      if (run.whales > 0) push(game, "whaleRides", run.whales, "add");
      if (run.fevers > 0) push(game, "fevers", run.fevers, "add");
    }
  } else if (type === EVENTS.IDLE) {
    if (game === "ogrody") {
      push(game, "ogrodyLeaves", detail.lifetimeLeaves);
      push(game, "ogrodyClicks", detail.clicks, "set");
      push(game, "ogrodyBuys", detail.buys, "set");
      push(game, "ogrodyWatering", detail.watering, "set");
      push(game, "ogrodyPrestiges", detail.prestiges, "set");
      push(game, "ogrodyPlants", detail.plants);
      // Ukończone rozdziały Sowich Ogrodów (P7, zdjęcia Galerii z nowych rozdziałów).
      push(game, "ogrodyChapters", detail.chapters);
    } else if (game === "szklarnia") {
      push(game, "szklarniaRooms", detail.rooms);
      push(game, "szklarniaPlants", detail.plants);
      push(game, "szklarniaGoats", detail.goats, "set");
      push(game, "szklarniaHybrids", detail.hybrids);
      // Najwyższy wyhodowany poziom rośliny w Łącz i Hoduj (P7: 6 — diamentowa, 7 — tęczowa).
      push(game, "szklarniaBest", detail.best);
    } else if (game === "trojki") {
      // Sowie Trójki (M5): najwyższy wygrany poziom, gwiazdki, poziomy na 3 gwiazdki, wygrane i pisklęta (rosną),
      // combo — najlepsze w ostatnim poziomie (zadanie dnia „max” liczy combo z dzisiejszych poziomów).
      push(game, "trojkiLevels", detail.levels);
      push(game, "trojkiStars", detail.stars);
      push(game, "trojkiThree", detail.three);
      push(game, "trojkiWins", detail.wins);
      push(game, "trojkiOwlets", detail.owlets);
      if (Number(detail.combo) > 0) push(game, "trojkiCombo", detail.combo);
    } else if (game === "farma") {
      // Sowia Farma (F9): dzień, gatunki i Ranga — stan farmy (najwyższy); zebrane i sprzedane plony, przepędzone
      // szkodniki i zamówienia — przyrosty od poprzedniego zgłoszenia (`detail.gains`, tryb "add"), więc liczniki
      // rosną przez całą grę, także po „Zacznij od nowa” i na dwóch telefonach.
      push(game, "farmaDays", detail.days);
      push(game, "farmaSpecies", detail.species);
      push(game, "farmaRank", detail.rank);
      const gains = detail.gains || {};
      if (Number(gains.harvested) > 0) push(game, "farmaHarvest", gains.harvested, "add");
      if (Number(gains.sold) > 0) push(game, "farmaSold", gains.sold, "add");
      if (Number(gains.shooed) > 0) push(game, "farmaShooed", gains.shooed, "add");
      if (Number(gains.orders) > 0) push(game, "farmaOrders", gains.orders, "add");
      // Kuchnia (etap 4, KU5): ugotowane dania — przyrost (zadanie dnia), różne dania — stan farmy (osiągnięcia).
      if (Number(gains.cooked) > 0) push(game, "farmaCooked", gains.cooked, "add");
      push(game, "farmaDishes", detail.dishes);
      // Zagroda (etap 4, Z4): pogłaskania — przyrost (zadanie dnia); roślinki ze zbiorem i jajka — stan farmy.
      if (Number(gains.petted) > 0) push(game, "farmaPetted", gains.petted, "add");
      push(game, "farmaPenSpecies", detail.penSpecies);
      push(game, "farmaEggs", detail.eggs);
      // Pralnia (etap 4, PR7): wydane kosze — przyrost (zadanie dnia), wszystkie kosze i kosze na ★★★ — stan farmy.
      if (Number(gains.washed) > 0) push(game, "farmaWashed", gains.washed, "add");
      push(game, "farmaBaskets", detail.baskets);
      push(game, "farmaGoldBaskets", detail.goldBaskets);
      // Kopalnia (K9): stan farmy (najwyższy — wyprawy sprzed K9 też się liczą): rekord kopalni, wyprawy, bossowie
      // wypraw, obronione kózki, przepędzone ćmy i szkodniki, skamieniałości; najgłębszy poziom trwającej wyprawy
      // (dowolne miejsce) — do zadania dnia „max”.
      push(game, "farmaMineDepth", detail.mineBest);
      push(game, "farmaMineRuns", detail.mineRuns);
      push(game, "farmaBosses", detail.bosses);
      push(game, "farmaGoatsSaved", detail.goatsSaved);
      push(game, "farmaMoths", detail.moths);
      push(game, "farmaFossils", detail.fossils);
      if (Number(detail.runDepth) > 0) push(game, "farmaRunDepth", detail.runDepth);
      // Przyjaźnie (etap 3, P6): stan farmy (najwyższy — przyjaźnie i prezenty sprzed P6 też się liczą): przyjaciele
      // z 10 kwiatkami, mieszkańcy Sowiogrodu z co najmniej 6 kwiatkami, płatki, podarowane prezenty (zadanie dnia
      // „delta” liczy przyrost od rana) i dzwoneczki kózek (zawieszka w Dziupli).
      push(game, "farmaFriends", detail.friends);
      push(game, "farmaTown", detail.town);
      push(game, "farmaPetals", detail.petals);
      push(game, "farmaGifts", detail.gifts);
      push(game, "farmaBells", detail.bells);
      // Sowie Drzewko (P8): listki w drzewku (wydane na pąki; najwyższy stan — przesadzenie go nie zmniejsza).
      push(game, "farmaTree", detail.tree);
      // Las za farmą (L6): stan farmy (najwyższy — runo i chochliki sprzed L6 też się liczą): zebrane runo (zadanie
      // dnia „delta” liczy przyrost od rana), przegonione chochliki i ćmy w Albumie ciem.
      push(game, "farmaForaged", detail.foraged);
      push(game, "farmaImps", detail.imps);
      push(game, "farmaAlbum", detail.album);
    } else if (game === "pupil") {
      // Sowi Pupil: stan gry (najwyższy) — domownicy, gatunki, najstarszy etap (1–4), gatunki ze wszystkimi smakami,
      // naklejki „Dzielny pacjent”, zabawy i zadbane dni (zadania dnia „delta” liczą przyrost od rana).
      push(game, "pupilPets", detail.pets);
      push(game, "pupilSpecies", detail.species);
      push(game, "pupilStage", detail.stage);
      push(game, "pupilTastes", detail.tastes);
      push(game, "pupilStickers", detail.stickers);
      push(game, "pupilPlays", detail.plays);
      push(game, "pupilCared", detail.cared);
    } else if (game === "fiolki") {
      // Sowie Fiolki: ułożone plansze, najwyższy ułożony poziom (1–5) i różne własne mieszanki — stan gry; liczba kolorów
      // — tylko z właśnie ułożonej planszy (zadanie dnia „max” liczy plansze z dziś).
      push(game, "fiolkiSolved", detail.solved);
      push(game, "fiolkiLevel", detail.level);
      push(game, "fiolkiMixes", detail.mixes);
      if (Number(detail.colors) > 0) push(game, "fiolkiColors", detail.colors);
    }
  } else if (type === EVENTS.VISIT && game) {
    push(game, `${game}Visits`, 1, "add");
  }
  return calls;
}

/** Zadania z migawki (ekran wyników, zakładka „Sowa”): 3 zadania dnia z postępem i zadanie tygodnia. */
export function taskProgress(snapshot) {
  if (!snapshot?.daily) return [];
  const metrics = snapshot.metrics || {};
  const daily = (snapshot.daily.missions || []).map((mission) => {
    const progress =
      mission.type === "max"
        ? Number(snapshot.daily.metrics?.[mission.metric] || 0)
        : Number(metrics[mission.metric] || 0) - Number(mission.baseline || 0);
    return {
      id: mission.id,
      label: mission.label,
      progress: Math.max(0, Math.min(mission.target, progress)),
      target: mission.target,
      done: Boolean(mission.complete) || progress >= mission.target,
    };
  });
  const weekly = snapshot.weekly
    ? [
        {
          id: "weekly",
          label: WEEKLY.label,
          progress: Math.min(snapshot.weekly.target, snapshot.weekly.games?.length || 0),
          target: snapshot.weekly.target,
          done: Boolean(snapshot.weekly.complete),
        },
      ]
    : [];
  return [...daily, ...weekly];
}

/**
 * Akademia na danych w pamięci: createAcademyState({ state, now, notify }) → { record, award, evaluate, snapshot,
 * state() }. Czysta logika (bez chmury) — `notify(tytuł, opis, nagroda)` dla komunikatów, `hasPrize(nagroda)` — czy
 * gracz ma nagrodę eventu. Zwracane `changed` mówi, czy trzeba zapisać stan.
 */
export function createAcademyState({
  state = defaultAcademy(),
  now = () => Date.now(),
  notify = () => {},
  hasPrize = noPrizes,
} = {}) {
  let academy = normalizeAcademy(state, now());

  // Nowy dzień albo tydzień — nowe zadania (zwraca, czy coś się zmieniło).
  function ensurePeriods() {
    let changed = false;
    if (!academy.daily || academy.daily.day !== dayKey(now())) {
      academy.daily = createDaily(academy, now(), hasPrize);
      changed = true;
    } else if (!academy.daily.metrics || typeof academy.daily.metrics !== "object") {
      academy.daily.metrics = {};
      changed = true;
    }
    if (!academy.weekly || academy.weekly.week !== weekKey(now())) {
      academy.weekly = createWeekly(now());
      changed = true;
    }
    return changed;
  }

  // Postęp zadania dnia: „max” — najlepsza wartość dziś; „delta” — przyrost metryki od początku dnia.
  function missionProgress(mission) {
    if (mission.type === "max") return Math.max(0, Number(academy.daily?.metrics?.[mission.metric] || 0));
    return Math.max(0, Number(academy.metrics[mission.metric] || 0) - Number(mission.baseline || 0));
  }

  // Nagroda XP i piórek raz na identyfikator (z komunikatem); false, gdy już przyznana.
  function grant(id, xp, feathers, title, detail = "Cel ukończony!") {
    if (academy.awards[id]) return false;
    academy.awards[id] = now();
    academy.xp += Math.max(0, Number(xp) || 0);
    academy.feathers += Math.max(0, Number(feathers) || 0);
    notify(title, detail, `+${xp} XP · +${feathers} piórek`);
    return true;
  }

  // Sprawdza zadania dnia, zadanie tygodnia i osiągnięcia; przyznaje nagrody. Zwraca, czy stan się zmienił.
  function evaluate() {
    let changed = ensurePeriods();
    for (const mission of academy.daily.missions) {
      const complete = missionProgress(mission) >= mission.target;
      if (complete !== mission.complete) {
        mission.complete = complete;
        changed = true;
      }
      if (complete && !mission.rewarded) {
        mission.rewarded = true;
        changed =
          grant(`daily:${mission.key}`, DAILY_REWARD.xp, DAILY_REWARD.feathers, "Zadanie dnia", mission.label) ||
          changed;
      }
    }
    const weeklyComplete = academy.weekly.games.length >= academy.weekly.target;
    if (weeklyComplete !== academy.weekly.complete) {
      academy.weekly.complete = weeklyComplete;
      changed = true;
    }
    if (weeklyComplete && !academy.weekly.rewarded) {
      academy.weekly.rewarded = true;
      changed =
        grant(`weekly:${academy.weekly.week}`, WEEKLY.xp, WEEKLY.feathers, "Zadanie tygodnia", WEEKLY.label) || changed;
    }
    // Osiągnięcia (po kolei, bo nagroda XP może od razu spełnić osiągnięcie za poziom).
    for (let pass = 0; pass < 2; pass += 1) {
      for (const achievement of ACHIEVEMENTS) {
        if (academy.achievements[achievement.id]) continue;
        if (!achievementProgress(achievement, academy).done) continue;
        academy.achievements[achievement.id] = now();
        grant(
          `achievement:${achievement.id}`,
          achievement.xp,
          achievement.feathers,
          `Osiągnięcie: ${achievement.label}`,
          achievement.text,
        );
        changed = true;
      }
    }
    return changed;
  }

  // Zmienia metrykę: add — dodaje, set — ustawia, max — zostawia większą.
  function apply(target, metric, value, mode) {
    const previous = Number(target[metric] || 0);
    const next = mode === "add" ? previous + value : mode === "set" ? value : Math.max(previous, value);
    if (next === previous) return false;
    target[metric] = next;
    return true;
  }

  return {
    // Zapisuje metrykę (całość i dziś), dopisuje grę do zadania tygodnia i ocenia nagrody.
    record(gameId, metric, value = 1, mode = "max") {
      let changed = ensurePeriods();
      const numeric = Number(value) || 0;
      changed = apply(academy.metrics, metric, numeric, mode) || changed;
      changed = apply(academy.daily.metrics, metric, numeric, mode) || changed;
      if (gameId && !academy.weekly.games.includes(gameId)) {
        academy.weekly.games.push(gameId);
        changed = true;
      }
      return evaluate() || changed;
    },
    // Nagroda spoza zadań (np. za ukończenie samouczka), raz na identyfikator.
    award(id, xp = 25, feathers = 3, title = "Nagroda dodatkowa", detail = undefined) {
      const changed = ensurePeriods();
      return grant(id, xp, feathers, title, detail) || changed;
    },
    // Wydanie piórek (Sowi Butik): false, gdy za mało.
    spend(feathers) {
      const cost = Math.max(0, Math.floor(Number(feathers) || 0));
      if (academy.feathers < cost) return false;
      academy.feathers -= cost;
      return true;
    },
    evaluate,
    state: () => academy,
    // Podmienia stan (np. po wczytaniu profilu z chmury).
    replace(next) {
      academy = normalizeAcademy(next, now());
    },
    // Kopia stanu z poziomem, XP w poziomie i XP do następnego poziomu.
    snapshot() {
      ensurePeriods();
      const info = levelInfo(academy.xp);
      return JSON.parse(
        JSON.stringify({ ...academy, level: info.level, levelXp: info.current, nextLevelXp: info.needed }),
      );
    },
  };
}

/**
 * Akademia strony: stan z profilu po `SowieCloud.ready`, zapis `updateProfile` (nagrody dzienne starsze niż 30 dni
 * przycinane — `helpers.trimAwards`), zdarzenie okna `sowie:academy-changed` i słuchacze `onChange`.
 */
export function createAcademy({ getCloud = () => globalThis.SowieCloud, now = () => Date.now(), notify } = {}) {
  const listeners = new Set();
  const toast =
    notify ||
    ((title, detail, reward) => globalThis.SowieNotifications?.toast?.({ title, detail, reward, kind: "mission" }));
  // Nagrody eventów z profilu (jedna funkcja dla całej strony — shared/sowie-platform.js).
  const hasPrize = (prize) => Boolean(globalThis.SowiePlatform?.hasPrize?.(getCloud()?.profile?.(), prize));
  const core = createAcademyState({ now, notify: (...args) => toast(...args), hasPrize });
  let loaded = false;

  // Powiadamia słuchaczy onChange i stronę (zdarzenie `sowie:academy-changed`).
  function publish() {
    const data = core.snapshot();
    for (const listener of listeners) listener(data);
    globalThis.dispatchEvent?.(new CustomEvent("sowie:academy-changed", { detail: data }));
  }

  // Zapisuje Akademię w profilu (stare nagrody dzienne przycięte) i powiadamia.
  function save() {
    const cloud = getCloud();
    if (!loaded || !cloud?.updateProfile) return;
    const state = core.state();
    state.version = VERSION;
    state.updatedAt = now();
    if (cloud.helpers?.trimAwards) state.awards = cloud.helpers.trimAwards(state.awards, dayKey(now()));
    const stored = JSON.parse(JSON.stringify(state));
    cloud.updateProfile((profile) => {
      profile.academy = stored;
    });
    publish();
  }

  // Wczytuje stan z profilu chmury (także po ponownym wczytaniu profilu) i od razu ocenia nagrody.
  function load() {
    core.replace(getCloud()?.profile?.()?.academy);
    loaded = true;
    if (core.evaluate()) save();
    else publish();
  }

  // Wykonuje `fn` teraz albo po wczytaniu profilu.
  const whenLoaded = (fn) => {
    if (loaded) return fn();
    getCloud()?.ready?.then(() => fn());
    return undefined;
  };

  const api = {
    // Metryka gry (po wczytaniu profilu); zwraca bieżącą migawkę.
    record(gameId, metric, value = 1, mode = "max") {
      whenLoaded(() => {
        if (core.record(gameId, metric, value, mode)) save();
      });
      return core.snapshot();
    },
    // Nagroda dodatkowa (po wczytaniu profilu); zwraca, czy już przyznana.
    award(id, xp, feathers, title, detail) {
      whenLoaded(() => {
        if (core.award(id, xp, feathers, title, detail)) save();
      });
      return Boolean(core.state().awards[id]);
    },
    // Wydaje piórka w Sowim Butiku (tylko po wczytaniu profilu, z zapisem); false, gdy za mało.
    spend(feathers) {
      if (!loaded || !core.spend(feathers)) return false;
      save();
      return true;
    },
    snapshot: () => core.snapshot(),
    // Osiągnięcia z datą zdobycia i postępem (zakładka „Sowa”); do gry z eventu — dopiero po jej zdobyciu.
    achievements: () => {
      const state = core.state();
      return ACHIEVEMENTS.filter(({ id, nagroda }) => !nagroda || state.achievements[id] || hasPrize(nagroda)).map(
        (achievement) => ({
          ...achievement,
          unlockedAt: state.achievements[achievement.id] || null,
          progress: achievementProgress(achievement, state),
        }),
      );
    },
    isLoaded: () => loaded,
    // Słuchacz zmian Akademii; zwraca funkcję odpinającą.
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    load,
  };

  const cloud = getCloud();
  cloud?.ready?.then(load);
  cloud?.onProfileReload?.(load);
  return api;
}

// Jedna Akademia na stronę — tylko menu (`data-sowie-menu`) i gry (`data-sowie-game`) z SowieCloud; Laboratorium,
// wersja demo (E10) i testy jednostkowe jej nie tworzą.
export const academy =
  typeof window !== "undefined" &&
  window.SowieCloud &&
  !window.SowieCloud.demo &&
  window.document?.querySelector?.("[data-sowie-menu], [data-sowie-game]")
    ? (window.SowieAcademy ||= Object.freeze(createAcademy()))
    : null;
