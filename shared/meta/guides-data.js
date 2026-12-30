// Instrukcje gier — jedno źródło dla menu („Jak grać”) i menu pauzy (Analiza 2, rozdz. 4.1 i 4.3).
// Etap E2d: struktura i karta „Poznaj Sowi Świat”. Od E3 treść gier (z dawnego shared/game-guides.js), od E4–E8
// przewodniki przebudowanych gier pod identyfikatorami gier z rejestru.
//
// Struktura przewodnika:
//   { id, title, summary, cards: [karta, …] }
// Karta (jedna „strona” przewijana w bok):
//   {
//     id:      "unikalny-w-przewodniku",
//     title:   "Krótki tytuł",
//     text:    "1–2 zdania po polsku (min. 16 px na ekranie)",
//     sprite?: nazwa grafiki z shared/world/catalog.js (np. "sowa-bieg-1"),
//     gesture?: "tap" | "hold" | "swipe-up" | "swipe-down" | "swipe-left" | "swipe-right" | "drag",
//     tip?:    "dodatkowa wskazówka",
//   }

export const GESTURES = Object.freeze({
  tap: "Stuknij",
  hold: "Przytrzymaj",
  "swipe-up": "Przesuń w górę",
  "swipe-down": "Przesuń w dół",
  "swipe-left": "Przesuń w lewo",
  "swipe-right": "Przesuń w prawo",
  drag: "Przeciągnij",
});

export const GUIDES = Object.freeze({
  swiat: {
    id: "swiat",
    title: "Poznaj Sowi Świat",
    summary: "Te same postacie grają we wszystkich grach — raz poznane, rozpoznasz je wszędzie.",
    cards: [
      {
        id: "sowka",
        title: "Sówka",
        text: "To Ty! Biegasz, skaczesz, szybujesz i zbierasz liście. Dodatki z garderoby nosisz w każdej grze.",
        sprite: "sowa-radosc",
      },
      {
        id: "liscie",
        title: "Liście monstery",
        text: "Zielony liść to 10 punktów, złoty — 50, a tęczowy uruchamia Gorączkę Monster: przez 8 s liście liczą się podwójnie.",
        sprite: "lisc-teczowy",
        tip: "Liście układają się w łuki i linie — pokazują, jak ominąć przeszkodę.",
      },
      {
        id: "pracu",
        title: "Pracu Pracu",
        text: "Dymki, telefony i maile ruszają się i zaskakują. Zawsze zapowiada je „!” przy krawędzi ekranu i dzwonek.",
        sprite: "pracu-dymek",
      },
      {
        id: "amic",
        title: "Amic",
        text: "Dystrybutory, cysterny i znaki cen stoją w miejscu i są ciężkie. Przeskocz je albo prześlizgnij się pod nimi.",
        sprite: "amic-dystrybutor",
      },
      {
        id: "kozki",
        title: "Skaczące kózki",
        text: "Złap kózkę, a pomoże Ci: sprężynka, tarcza, magnes, turbo albo podwójne liście. Kózka nigdy nie szkodzi.",
        sprite: "kozka-tarcza-skok",
      },
      {
        id: "humbak",
        title: "Humbak",
        text: "Napełnij Plusk-o-metr liśćmi, a humbak zabierze Cię na spokojny poziom bonusowy bez przeszkód.",
        sprite: "humbak",
      },
      {
        id: "zycia",
        title: "Serduszka-doniczki",
        text: "To Twoje życia. Po trafieniu jedno więdnie — ale gra zawsze daje chwilę na złapanie oddechu.",
        sprite: "zycie",
      },
    ],
  },
  // Sowia Ucieczka (E4) — zastąpiła SowaRunner; ten sam identyfikator gry „runner”.
  runner: {
    id: "runner",
    title: "Sowia Ucieczka",
    summary:
      "Sówka ucieka przed Chmurą Pracu przez coraz bardziej zwariowane okolice. Skacz, szybuj i ślizgaj się, zbieraj liście monstery i nie daj się dogonić.",
    cards: [
      {
        id: "cel",
        title: "Cel gry",
        text: "Biegnij jak najdalej. Każde trafienie przybliża Chmurę Pracu — gdy dogoni sowę, bieg się kończy.",
        sprite: "sowa-bieg-2",
        tip: "400 m bez trafienia oddala chmurę o krok.",
      },
      {
        id: "skok",
        title: "Skok",
        text: "Stuknij w dowolnym miejscu ekranu. Drugie stuknięcie w powietrzu to podwójny skok.",
        gesture: "tap",
        sprite: "sowa-skok",
        tip: "Łuk liści nad przeszkodą pokazuje, jak ją przeskoczyć.",
      },
      {
        id: "szybowanie",
        title: "Szybowanie",
        text: "Przytrzymaj palec w powietrzu — sowa rozkłada skrzydła i opada powoli.",
        gesture: "hold",
        sprite: "sowa-szybuje",
        tip: "Długą cysternę Amic pokonasz podwójnym skokiem albo szybowaniem.",
      },
      {
        id: "slizg",
        title: "Ślizg",
        text: "Przesuń palcem w dół: na ziemi ślizg, w powietrzu szybkie opadanie, na platformie zeskok.",
        gesture: "swipe-down",
        sprite: "pracu-dymek",
        tip: "Pod dymkiem Pracu Pracu i znakiem z cenami Amic przejdziesz ślizgiem.",
      },
      {
        id: "przeszkody",
        title: "Pracu i Amic",
        text: "Pracu Pracu rusza się i zaskakuje (dymki, telefony, maile, karteczki). Amic stoi i jest ciężki (dystrybutory, cysterny, znaki, wózki).",
        sprite: "amic-dystrybutor",
        tip: "Znak „!” przy prawej krawędzi zapowiada coś, co jedzie szybciej niż reszta.",
      },
      {
        id: "bonusy",
        title: "Kózki i humbak",
        text: "Złap skaczącą kózkę: Sprężynka, Tarcza, Magnes, Turbo albo Podwajaczka. 150 liści albo 3 bąbelki napełniają Plusk-o-metr — wtedy 20 s rejsu na humbaku bez przeszkód, a potem humbak chwilę odpoczywa (Plusk-o-metr jest wtedy przygaszony, z literkami „z”).",
        sprite: "kozka-magnes-skok",
        tip: "Każde 3 zadania biegu podnoszą Sowi mnożnik, który mnoży punkty za dystans.",
      },
    ],
  },
  // Sowie Tory (SowieTory/, Analiza 3 E5) — od podmiany (E5f) gra „sowa3”.
  sowa3: {
    id: "sowa3",
    title: "Sowie Tory",
    summary:
      "Sowa biegnie w głąb ekranu po trzech torach przez sklep Biedronka, festiwal roślin, blokowisko PRL i stację Amic. Na mecie każdej planszy wskakuje do basenu i zmienia się w humbaka.",
    cards: [
      {
        id: "cel",
        title: "Cel gry",
        text: "Przebiegnij cztery plansze kampanii. Omijaj Pracu Pracu i Amic, zbieraj liście monstery i dbaj o serduszka.",
        sprite: "sowa-bieg-2",
        tip: "Każda plansza trwa ok. 75 s, a następna jest trochę szybsza.",
      },
      {
        id: "tory",
        title: "Zmiana toru",
        text: "Przesuń palcem w lewo lub w prawo (albo stuknij bok ekranu). Pełną przeszkodę — telefon, dystrybutor, wózek — omijasz tylko zmianą toru.",
        gesture: "swipe-left",
        sprite: "amic-dystrybutor",
        tip: "Cysterna Amic jest długa — zajmuje tor dłużej.",
      },
      {
        id: "skok",
        title: "Skok",
        text: "Przesuń palcem w górę (albo stuknij środek ekranu), żeby przeskoczyć niską przeszkodę: teczkę, budzik, barierkę, kanister.",
        gesture: "swipe-up",
        sprite: "pracu-teczka",
        tip: "Łuk liści nad przeszkodą pokazuje, że trzeba skoczyć.",
      },
      {
        id: "slizg",
        title: "Ślizg",
        text: "Przesuń palcem w dół, żeby prześlizgnąć się pod wysoką przeszkodą — dymkiem Pracu Pracu albo znakiem z cenami.",
        gesture: "swipe-down",
        sprite: "pracu-dymek",
        tip: "W powietrzu przesunięcie w dół szybko sprowadza sowę na ziemię i od razu zaczyna ślizg.",
      },
      {
        id: "dziki",
        title: "Dziki na blokowisku",
        text: "Na blokowisku PRL dzik szarżuje torem sowy. Gdy przy dolnej krawędzi toru miga strzałka, zmień tor.",
        sprite: "amic-barierka",
        tip: "Obok zawsze jest wolny tor. Udany unik: +30 pkt.",
      },
      {
        id: "kozki",
        title: "Kózki i Gorączka",
        text: "Wbiegnij w skaczącą kózkę: Sprężynka, Tarcza, Magnes, Podwajaczka albo Kózia jazda (8 s na kozie, która przeskakuje wszystko). Tęczowy liść uruchamia Gorączkę Monster.",
        sprite: "kozka-turbo-skok",
        tip: "Serduszko-doniczka nad torem daje dodatkowe życie.",
      },
      {
        id: "humbak",
        title: "Basen i Humbacze Tory",
        text: "Na mecie sowa wskakuje do basenu i zmienia się w humbaka. Przez 20 s płyniesz trzema torami i łapiesz liście w kółkach — w górę wyskok.",
        sprite: "humbak",
        tip: "Po rejsie: gwiazdki za ukończenie, 60% liści i planszę bez trafienia.",
      },
      {
        id: "nieskonczony",
        title: "Tryb Nieskończony",
        text: "Po ukończeniu kampanii odblokujesz tryb Nieskończony: cztery plansze w pętli, coraz szybciej, z osobnym rekordem.",
        sprite: "lisc-teczowy",
      },
    ],
  },
  // Sowa w Chmurach (SowaWChmurach/, Analiza 3 E6) — od podmiany (E6f) gra „jumper”.
  jumper: {
    id: "jumper",
    title: "Sowa w Chmurach",
    summary:
      "Sowa wspina się coraz wyżej — sama odbija się od gałązek, a Ty prowadzisz ją w bok. Od ogródka przez blok, chmury, zorzę i kosmos aż po krainy z mitologii świata i Sowie Zaświaty.",
    cards: [
      {
        id: "cel",
        title: "Cel gry",
        text: "Leć jak najwyżej: 1 pkt za każdy metr. Liście monstery i idealne lądowania podbijają combo (do ×5).",
        sprite: "sowa-skok",
        tip: "Strefy: Ogródek, Blok (150 m), Chmury (400 m), Zorza (800 m), Kosmos (1500 m), a od 1900 m co 400 m nowa kraina — aż do Sowich Zaświatów (5100 m).",
      },
      {
        id: "sterowanie",
        title: "Sterowanie",
        text: "Przeciągnij palcem w lewo lub w prawo w dowolnym miejscu ekranu — sowa przesuwa się o tyle, o ile palec. Za krawędzią ekranu wychodzi z drugiej strony.",
        gesture: "swipe-right",
        sprite: "sowa-szybuje",
        tip: "Trzymaj kciuk nisko — nie zasłoni sowy. Możesz też włączyć przechylanie telefonu na ekranie tytułowym.",
      },
      {
        id: "platformy",
        title: "Platformy",
        text: "Gałązka — zwykła; liść Monstery — sprężysty (+10); chmurka znika po odbiciu; huśtawka się kołysze; balkon co 150 m; krucha gałązka łamie się pod sową.",
        sprite: "lisc-zielony",
        tip: "Od każdej pewnej platformy zawsze da się dolecieć do następnej.",
      },
      {
        id: "pracu-amic",
        title: "Pracu Pracu i Amic",
        text: "Pracu Pracu (dymki, maile, telefon) zdepcz z góry: +50 pkt i wybicie. Amic (sterowiec, kanistry, tablica cen) omijaj — trafienie zabiera serduszko.",
        sprite: "pracu-dymek",
        tip: "Pomarańczowy znacznik u góry ekranu: za sekundę spadnie kanister.",
      },
      {
        id: "kozki",
        title: "Kózki i Gorączka",
        text: "Złap skaczącą kózkę: Sprężynka (wystrzał na 40 m), Rakietka, Tarcza, Magnes albo Podwajaczka. Tęczowy liść uruchamia Gorączkę Monster.",
        sprite: "kozka-turbo-skok",
        tip: "Serduszko-doniczka daje dodatkowe życie.",
      },
      {
        id: "ocean",
        title: "Niebiański Ocean",
        text: "Co ok. 300 m na gałązce leży humbak z fontanną. Wleć w fontannę: 20 s skakania po humbakach w chmurach — bez upadku, z rzędami liści.",
        sprite: "humbak",
        tip: "Po oceanie sowa wraca nad gejzer z mocnym wybiciem.",
      },
      {
        id: "ratunek",
        title: "Upadek",
        text: "Gdy sowa spadnie, kózka łapie ją i odnosi na ostatnią pewną platformę — kosztuje to jedno serduszko.",
        sprite: "kozka-sprezynka-skok",
        tip: "Chill: 4 serduszka i bliższe gałązki; Chaos: dalsze gałązki i więcej przeszkód.",
      },
    ],
  },
  // Sowie Ogrody — nowa odsłona (SowieOgrody/, Analiza 3 E7) — od podmiany (E7e) gra „ogrody”.
  ogrody: {
    id: "ogrody",
    title: "Sowie Ogrody",
    summary:
      "Sowa ogrodniczka sadzi rośliny od parapetu aż po Ogród post-apo. Stukaj w ogród, kupuj rośliny i wykonuj cele rozdziałów — ogród rośnie także wtedy, gdy Cię nie ma.",
    cards: [
      {
        id: "cel",
        title: "Cel gry",
        text: "Przejdź 33 rozdziały: od Parapetu przez Szklarnię i Księżycowy ogród, krainy fantazji (Smocza dolina, Drzewo świata) aż po dalekie krainy — Podwodny ogród, Dolinę dinozaurów, Kosmiczny ogród, Sowi gaj i Ogród post-apo. Cele bieżącego rozdziału są pod licznikiem liści.",
        sprite: "sowa-stoi",
        tip: "Każdy rozdział otwiera nowe rośliny (każda wygląda inaczej) i ulepszenia. Tło ukończonego rozdziału wybierzesz w Kolekcji.",
      },
      {
        id: "liscie",
        title: "Liście",
        text: "Stukaj w ogród, żeby zbierać liście monstery, i kupuj za nie rośliny — każda zbiera liście co sekundę.",
        gesture: "tap",
        sprite: "lisc-zielony",
      },
      {
        id: "rosliny",
        title: "Rośliny i kamienie milowe",
        text: "Przy 10, 25, 50 i 100 sztukach roślina zmienia wygląd, a przy 25 i 100 zbiera dwa razy więcej. Przycisk „max” kupuje tyle, ile Cię stać.",
        sprite: "lisc-zloty",
        tip: "Wszystkie rośliny stoją w jednej linii — przesuń ją palcem w bok albo strzałkami po bokach ogrodu.",
      },
      {
        id: "konewka",
        title: "Konewka i Plusk-o-metr",
        text: "Konewka sowy podwaja zbiory na chwilę. Podlewanie i złote kózki napełniają Plusk-o-metr — pełny otwiera Zatokę Humbaka.",
        sprite: "plusk",
      },
      {
        id: "pracu-amic",
        title: "Pracu Pracu i Amic",
        text: "Dzwoniący telefon spowalnia ogród o 30% — odrzuć go. Ciężarówka Amic zastawia roślinę — stuknij ją trzy razy, żeby odjechała.",
        sprite: "pracu-telefon",
        tip: "Ulepszenia Tryb samolotowy i Kozi kurier zrobią to za Ciebie.",
      },
      {
        id: "kozka-zatoka",
        title: "Złota kózka i Zatoka Humbaka",
        text: "Złap złotą kózkę, zanim ucieknie — da premię. W Zatoce Humbaka łap liście z fontanny; łapanie pod rząd daje więcej.",
        sprite: "kozka-sprezynka",
      },
      {
        id: "przesadzanie",
        title: "Wielkie Przesadzanie",
        text: "Po Szklarni możesz zacząć ogród od nowa za nasiona na stałe ulepszenia w sześciu gałęziach drzewka (także Magia i Przyjaciele). Gdy Cię nie ma, ogród rośnie dalej (do 4 godzin).",
        sprite: "sowa-mruga",
      },
    ],
  },
  // Łącz i Hoduj (LaczIHoduj/, Analiza 3 E8) — od podmiany (E8e) gra „szklarnia”.
  szklarnia: {
    id: "szklarnia",
    title: "Łącz i Hoduj",
    summary:
      "Spokojna gra logiczna na półkach szklarni: łącz takie same rośliny w coraz większe, oddawaj je sowim sąsiadkom i odnawiaj pomieszczenia.",
    cards: [
      {
        id: "laczenie",
        title: "Łączenie",
        text: "Przeciągnij roślinę na taką samą — połączą się w roślinę następnego poziomu. Roślina unosi się nad palcem, a zielone pole pokazuje, że się połączą.",
        gesture: "swipe-right",
        sprite: "lisc-zielony",
      },
      {
        id: "doniczka",
        title: "Sowia doniczka i kompost",
        text: "Doniczka daje nasionka (ładunek wraca co kilka sekund), a kompost zwalnia miejsce na półkach.",
        gesture: "tap",
        sprite: "lisc-zloty",
      },
      {
        id: "hybrydy",
        title: "Łańcuchy i hybrydy",
        text: "Rośliny mają po 7 poziomów: 5. złoty, 6. diamentowy, 7. tęczowy. Dwie różne złote rośliny dają hybrydę, a dwie takie same złote — diamentową.",
        tip: "Z czasem w doniczce pojawiają się Storczyk, Słonecznik, Truskawka, Lotos i Baobab.",
        sprite: "lisc-teczowy",
      },
      {
        id: "zamowienia",
        title: "Zamówienia i pomieszczenia",
        text: "Trzy sąsiadki proszą o rośliny. Za zamówienia dostajesz liście i gwiazdki: za gwiazdki odnawiasz 16 pomieszczeń (każde daje ułatwienie), a liście wydajesz w Kramie ogrodnika.",
        sprite: "sowa-radosc",
      },
      {
        id: "pracu-amic",
        title: "Pracu Pracu i Amic",
        text: "Telefon Pracu przykleja karteczki na rośliny — połącz rośliny obok albo stuknij karteczkę 3 razy. Skrzynię Amic otwierają 2 połączenia obok, a kanister usuwa tylko Kózka Taran.",
        sprite: "pracu-telefon",
      },
      {
        id: "kozki",
        title: "Kózki-pomocnice",
        text: "Skoczek łączy pary, Zjadaczka zjada karteczki, Dżoker pasuje do każdej rośliny, Sprężynka podnosi rośliny wokół, a Taran rozbija przeszkody.",
        sprite: "kozka-sprezynka",
      },
      {
        id: "humbak",
        title: "Basen Humbaka",
        text: "Co 5 zamówień humbak zaprasza do 45-sekundowej rundy: szybkie połączenia mnożą punkty, a złota roślina robi plusk. Pobij swój rekord!",
        sprite: "humbak",
        tip: "Gwiazdki i kózki z basenu trafiają do szklarni.",
      },
    ],
  },
  // Sowie Trójki (SowieTrojki/, Analiza 5) — od M5 w menu; grafiki ze wspólnego atlasu (menu i gra).
  trojki: {
    id: "trojki",
    title: "Sowie Trójki",
    summary:
      "Zamieniaj sąsiednie kafelki, żeby ułożyć trzy takie same w rzędzie albo w kolumnie. Sówka kibicuje Ci z gałęzi!",
    cards: [
      {
        id: "cel",
        title: "Cel gry",
        text: "Każdy poziom ma cel (np. „Zbierz 20 truskawek”) i liczbę ruchów — widać je u góry. Zrób cel, zanim skończą się ruchy, a odblokujesz następny poziom na mapie.",
        sprite: "lisc-zielony",
      },
      {
        id: "ruch",
        title: "Ruch",
        text: "Przesuń kafelek palcem na sąsiednie pole albo stuknij dwa sąsiednie kafelki po kolei.",
        gesture: "swipe-right",
        sprite: "lisc-zloty",
        tip: "Ruch bez trójki wraca na miejsce i nie zabiera ruchu.",
      },
      {
        id: "moce",
        title: "Moce",
        text: "4 w linii — Pióro (cały rząd), kwadrat — Pisklę (leci do celu), L albo T — Bąbel (wszystko dookoła), 5 w linii — Tęczowy liść (wszystkie takie same). Stuknij moc albo ją przesuń; dwie moce razem robią coś wielkiego!",
        gesture: "tap",
        sprite: "lisc-teczowy",
      },
      {
        id: "przeszkody",
        title: "Pracu Pracu i Amic",
        text: "Karteczki Pracu zerwiesz trójkami obok, skrzynie Amic rozbijesz tak samo. Kanister Amic rozbijesz tylko mocą, a telefon Pracu dokleja karteczki, gdy go nie trafiasz. Dymek Pracu zasłania kafelek — trójka obok go rozwiewa.",
        sprite: "pracu-telefon",
      },
      {
        id: "jajka",
        title: "Jajka i gniazda",
        text: "Sprowadź jajko na dół do gniazda — wykluje się pisklę i poleci do Sówki.",
        sprite: "sowa-stoi",
      },
      {
        id: "sowka",
        title: "Sówka i Sowia pomoc",
        text: "Im większe combo, tym bardziej Sówka się cieszy. Gdy pasek „Radość Sówki” jest pełny, stuknij Sówkę — zrzuci 3 Pióra, a ruch nie przepadnie.",
        gesture: "tap",
        sprite: "sowa-radosc",
      },
      {
        id: "gwiazdki",
        title: "Gwiazdki i Humbaczy Finał",
        text: "Za wygraną jest gwiazdka, za dużo punktów — dwie albo trzy. Pozostałe ruchy humbak zamienia w Pióra. Bez żyć i czekania — przegrany poziom grasz od razu jeszcze raz.",
        sprite: "humbak",
      },
      {
        id: "bez-konca",
        title: "Bez końca",
        text: "Po poziomie 15 na górze mapy otwiera się tryb bez końca: losowe etapy jeden po drugim, ruchy przechodzą dalej, a za każdy etap dostajesz nowe. Bez gwiazdek — liczy się rekord punktów.",
        sprite: "lisc-teczowy",
        tip: "Gdy skończą się ruchy, możesz wziąć ruchy z zapasu za Wypluffki (tylko w tym trybie) albo zakończyć wędrówkę.",
      },
    ],
  },
  // Sowi Pupil (SowiPupil/, Analiza 17). Obrazki z rysunków gry: scripts/make-pupil-svg.mjs.
  pupil: {
    id: "pupil",
    title: "Sowi Pupil",
    summary:
      "Przygarnij zwierzątko i patrz, jak rośnie. Tu nie da się przegrać: gdy długo Cię nie ma, Pupil jedzie do Babci Uszatki i wraca zadowolony.",
    cards: [
      {
        id: "cel",
        title: "Cel gry",
        text: "Przed drzwiami czekają trzy koszyki: Kózka, Sówka i Humbaczek. Wybierz, kto zamieszka u Ciebie, jaki ma kolor i imię, a potem opiekuj się nim, aż dorośnie.",
        sprite: "pupil-koza",
        gesture: "tap",
        tip: "Pozostali też kiedyś przyjdą. Nowy koszyk staje przed domem, gdy Twój Pupil podrośnie.",
      },
      {
        id: "potrzeby",
        title: "Cztery ikonki u góry",
        text: "Brzuszek, Humor, Czystość i Energia mówią, jak się ma Twój Pupil. Zadbaj raz dziennie o trzy pierwsze, a dzień będzie zadbany: dostaniesz Guziki, a Pupil szybciej urośnie.",
        sprite: "pupil-sowa",
        tip: "Drobna dolegliwość? Otwórz Apteczkę i zrób po kolei to, co jest na recepcie. Od czekania nic się nie pogarsza.",
      },
      {
        id: "karmienie",
        title: "Karmienie",
        text: "Dotknij „Nakarm” i wybierz coś do miseczki. Zwykła karma jest zawsze za darmo, smakołyki kosztują kilka Guzików. Każde zwierzątko ma ulubiony smak — trzeba go odkryć.",
        gesture: "tap",
        sprite: "pupil-karma",
      },
      {
        id: "czulosc",
        title: "Głaskanie, mycie i sen",
        text: "Głaszcz palcem prosto po zwierzątku — jedno miejsce lubi najbardziej. Kózkę czeszesz szczotką, Sówkę suszysz po kąpieli, a Humbaczka szorujesz gąbką z pianką. „Lampka” gasi światło: we śnie Energia wraca najszybciej.",
        gesture: "drag",
        sprite: "pupil-humbak",
        tip: "W nocnym pokoiku przesuń palcem po gwiazdkach. Zagrają kołysankę.",
      },
      {
        id: "zabawy",
        title: "Zabawy i Guziki",
        text: "Każdy gatunek ma trzy własne zabawy, a następne otwierają się, gdy rośnie. Guziki dostajesz za każdą, także gdy coś się nie uda. Zmęczony Pupil zbiera po połowie, więc czasem lepiej dać mu pospać.",
        sprite: "pupil-sowa",
      },
      {
        id: "dorastanie",
        title: "Dorastanie",
        text: "Maluszek, Brzdąc, Podlotek, Dorosły. Gdy przyjdzie Wielki dzień, zobaczysz przemianę. Charakter dorosłego zależy od tego, co najczęściej razem robicie. Nikt się tu nie starzeje i nie znika.",
        sprite: "pupil-dorastanie",
      },
      {
        id: "kramik",
        title: "Kramik",
        text: "Za Guziki kupisz zabawki, ubranka, rzeczy do pokoiku i smakołyki. Ubranka i meble najpierw przymierzysz za darmo.",
        sprite: "pupil-kramik",
        gesture: "tap",
      },
      {
        id: "przerwa",
        title: "Gdy Cię nie ma",
        text: "Do 72 godzin Pupil czeka w domu, trochę głodny i stęskniony. Później jedzie do Babci Uszatki: wraca najedzony i czysty, a czasem przywozi pocztówkę do Albumu. Nic nie przepada.",
        sprite: "pupil-koza",
      },
    ],
  },
  // Sowie Fiolki (SowieFiolki/, Analiza 16) — nagroda za event Sowa Alchemik; w zakładce „Jak grać” dopiero po zdobyciu.
  fiolki: {
    id: "fiolki",
    title: "Sowie Fiolki",
    summary:
      "Przelewaj kolorowe esencje, aż w każdej fiolce zostanie jeden kolor. Bez czasu, bez punktów i bez przegranej — każda plansza da się ułożyć.",
    cards: [
      {
        id: "cel",
        title: "Cel gry",
        text: "Zbierz każdy kolor w osobnej fiolce. Pełna fiolka w jednym kolorze dostaje korek. Gdy wszystkie kolory są gotowe, plansza jest ułożona.",
        sprite: "fiolki-gotowa",
      },
      {
        id: "przelewanie",
        title: "Przelewanie",
        text: "Stuknij fiolkę, żeby ją podnieść, i stuknij drugą, żeby przelać. Przelać można do pustej fiolki albo na ten sam kolor, jeśli jest miejsce. Przelewa się od razu cała górna warstwa jednego koloru.",
        gesture: "tap",
        sprite: "fiolki-przelewanie",
        tip: "Stuknij podniesioną fiolkę jeszcze raz, żeby ją odłożyć.",
      },
      {
        id: "pomoc",
        title: "Cofnij i Podpowiedź",
        text: "Cofać możesz bez końca, ruch po ruchu. Podpowiedź pokazuje strzałkami, skąd i dokąd przelać, a w ślepym zaułku mówi, ile ruchów cofnąć. „Od początku” ustawia tę samą planszę na nowo.",
        sprite: "sowa-stoi",
        tip: "Inną planszę wylosujesz w menu pauzy.",
      },
      {
        id: "poziomy",
        title: "Pięć poziomów",
        text: "Od Kropelki (3 kolory) do Wielkiego Dzieła (10 kolorów). Wszystkie są otwarte od początku, a plansze losują się od nowa.",
        sprite: "fiolki-mieszanka",
      },
      {
        id: "wlasna",
        title: "Własna mieszanka",
        text: "Ustaw liczbę kolorów (3–12), pustych fiolek (1–3) i porcji w fiolce (3–5). Im więcej pustych fiolek, tym łatwiej — pod podglądem widać trudność.",
        sprite: "fiolki-mieszanka",
      },
      {
        id: "wzorki",
        title: "Wzorki na kolorach",
        text: "Każdy kolor ma swój rysunek, więc podobnych kolorów nie da się pomylić. Wzorki wyłączysz w menu pauzy, w Ustawieniach.",
        sprite: "sowa-radosc",
      },
    ],
  },
  // Sowia Farma (SowiaFarma/, Analiza 8) — od F9 w menu (wcześniej SowiaFarma/guide.js w podglądzie; 8 kart): Cel gry,
  // sterowanie (stuknięcie i przeciąganie), Dzień, sen i pogoda, Dom i szklarnia, Plecak i skrzynia, Gołębie i dziki,
  // Sowiogród i ulepszenia; od K9 (Analiza 9 rozdz. 12) — 9. karta „Kopalnia i wyprawy”; od P6 (etap 3, przyjaźnie) —
  // 10. karta „Przyjaciele i prezenty”; od R7 (Analiza 12) — 11. karta „Większa farma i rośliny niezwykłe”; od KU5
  // (etap 4, Analiza 10) — 12. karta „Kuchnia i Koszyk na drogę”; od Z4 (etap 4, Analiza 11) — 13. karta „Zagroda”;
  // od PR7 (etap 4, Analiza 10) — 14. karta „Pralnia pod Bąbelkiem”; od L6 (Analiza 13) — 15. karta
  // „Las za farmą”; od 2026-12-23 — 16. karta „Przychodnia „Anty-Bul”” (błędy w nazwach są celowe).
  farma: {
    id: "farma",
    title: "Sowia Farma",
    summary:
      "Farma Wujka Romana (humbaka, który płynie dookoła świata) jest teraz Twoja! Siej, podlewaj i zbieraj, sprzedawaj plony w Sowiogrodzie i rozbudowuj farmę. Nie ma zegara ani zmęczenia — dzień kończysz, kiedy chcesz.",
    cards: [
      {
        id: "cel",
        title: "Cel gry",
        text: "Przekop trawę, posiej nasiona, podlej je i połóż się spać. Rośliny rosną nocą. Plony sprzedasz w porcie, a za Dziupaki kupisz nasiona, lepsze narzędzia i większe pole. Na początku Wujek Roman daje zadania krok po kroku — za każde jest mała nagroda.",
        sprite: "sowa-stoi",
      },
      {
        id: "stukniecie",
        title: "Stuknij i zrób",
        text: "Stuknij kafelek — Sówka podleci i sama wybierze narzędzie: trawa → motyka, pusta grządka → nasiona z paska, sucha → konewka, dojrzała → sierp.",
        sprite: "sowa-szybuje",
        gesture: "tap",
      },
      {
        id: "przeciaganie",
        title: "Przeciągnij po grządkach",
        text: "Przeciągnij palcem po kilku grządkach — Sówka poleci za palcem i zrobi to samo na każdej (posieje, podleje albo zbierze). Przytrzymaj kafelek, żeby zobaczyć, co na nim jest (i wykopać roślinę). Motyka wybrana na pasku też wykopuje roślinę po stuknięciu.",
        sprite: "sowa-szybuje",
        gesture: "drag",
        tip: "Na komputerze: WASD — chodzenie, Spacja — czynność, 1–6 — pasek, I — plecak, M — mapa.",
      },
      {
        id: "sen",
        title: "Dzień, sen i pogoda",
        text: "Nie ma zegara ani zmęczenia. Gdy skończysz, wejdź do domu (drzwi), stuknij łóżko i wybierz „Śpij”. Niepodlana roślina nie usycha — po prostu tej nocy nie urośnie. Deszcz podlewa pole i ogród (szklarni i domu nie — tam jest dach), a telewizor w większym domu pokazuje prognozę na jutro.",
        sprite: "sowa-mruga",
      },
      {
        id: "dom",
        title: "Dom i szklarnia",
        text: "Drzwi prowadzą do środka. W domu: doniczki na parapecie (podlewasz co 2–3 dni), skrzynia, miejsce do spania, a po rozbudowie telewizor z prognozą. W szklarni stoły działają jak grządki — przez cały rok. Drzwi na dole — z powrotem na farmę.",
        sprite: "sowa-stoi",
        gesture: "tap",
      },
      {
        id: "plecak",
        title: "Plecak i skrzynia",
        text: "Plecak ma na start 12 miejsc (większy plecak i skrzynię kupisz w Przytulnym Gniazdku), a rzeczy są w grupach. Gdy jest pełny, Sówka nie zbiera nowych plonów — sprzedaj je na targu albo odłóż do skrzyni w domu („Odłóż wszystkie plony”). Niepotrzebną rzecz ze skrzyni wyrzucisz przyciskiem „Fruuu” (gra najpierw zapyta). Skrzynka sprzedaży na podwórku otwiera okno — plony trafiają do niej dopiero po stuknięciu „Do skrzynki” albo „Sprzedaj wszystkie plony”. Zraszacz i strach weź z plecaka i stuknij grządkę: niebieskie pola już podlewa zraszacz, fioletowych pilnuje strach.",
        sprite: "sowa-stoi",
        gesture: "tap",
      },
      {
        id: "szkodniki",
        title: "Gołębie i dziki",
        text: "Gołębie lubią świeże nasiona, a dziki — warzywa korzeniowe. Stuknij je — Sówka zrobi „Hu-hu!” i uciekną. Strach-sowa i lepszy płot chronią farmę. W Trybie Przytulnym szkodników nie ma.",
        sprite: "sowa-skok",
        gesture: "tap",
      },
      {
        id: "miasteczko",
        title: "Sowiogród i ulepszenia",
        text: "Drogowskaz na dole farmy (albo „Mapa”) prowadzi na ulicę Sowiogrodu: stuknij sklep — Kozi Sklepik, Warsztat Pójdźki, Stolarnia Puchacza — albo tablicę z zamówieniami, a na końcu ulicy targ u humbaka Henia. Ulepszenia są gotowe następnego ranka. Raz na porę roku, 10. dnia, jest festyn — stragan w porcie zamienia się w stoisko festynu z nagrodą.",
        sprite: "humbak",
      },
      {
        id: "kopalnia",
        title: "Kopalnia i wyprawy",
        text: "Po pierwszej porze roku (albo z Rangą 2) Wujek Roman otwiera starą kopalnię — wejście jest za bramą do Lasu w płocie u góry farmy. W Przedsionku stuknij Skrzynię górniczą: wybierz klasę i rzeczy na wyprawę, a drogowskazem — miejsce (kopalnia, Ciemny Las, Górska Grota, Lochy). Stuknij ćmę albo szkodnika — Sówka go przepędzi (nikt nie ginie). Ćma, która świeci i ma wykrzyknik, zaraz uderzy — odleć w bok. Stuknij kamień kilka razy, żeby wykopać rudę i kryształy, a drabiną zejdź niżej. Jedna wyprawa dziennie.",
        sprite: "kozka-tarcza-skok",
        gesture: "tap",
        tip: "Drabina na farmę w Przedsionku albo ↑ w nagłówku kończy wyprawę — łupy zostają w plecaku.",
      },
      {
        id: "przyjaciele",
        title: "Przyjaciele i prezenty",
        text: "Stuknij mieszkańca na ulicy Sowiogrodu — pierwsza rozmowa danego dnia daje płatek przyjaźni (5 płatków to kwiatek, u każdego można zebrać 10 kwiatków). Raz dziennie każdemu możesz dać prezent z plecaka: ulubiona rzecz daje najwięcej płatków, a w urodziny prezent liczy się podwójnie. Przy 2, 4, 6, 8 i 10 kwiatkach przyjaciel przysyła rano list z nagrodą i listkiem do Sowiego Drzewka w chatce — za listki rozwijasz pąki, które pomagają w kopalni i na farmie. Na Placu wędrowców za Kuźnią czasem stoją wędrowni goście — z nimi też można się zaprzyjaźnić.",
        sprite: "sowa-radosc",
        gesture: "tap",
        tip: "Mapa → „Przyjaciele”: księga z kwiatkami, urodzinami i tym, co kto lubi. Tydzień bez prezentu — i płatków zaczyna ubywać; prezent zatrzyma spadek.",
      },
      {
        id: "rozbudowa",
        title: "Większa farma i rośliny niezwykłe",
        text: "Stuknij tabliczkę „Powiększ” między ogrodem a polem (w szklarni — przy drzwiach): zobaczysz, ile kosztuje większe pole, ogród albo szklarnia, i zamówisz rozbudowę u Bartka. Dwa największe pola i dwie największe szklarnie Bartek zbuduje po zadaniu — przynieś mu szyszki, rudy albo kryształy i stuknij „Oddaj”. Od Rangi 3 w Kozim Sklepiku są też nasiona roślin niezwykłych: gotowe do zbioru świecą wieczorem i w deszcz, migoczą albo wypuszczają nasionka-sówki.",
        sprite: "sowa-radosc",
        gesture: "tap",
        tip: "Sowa-podróżniczka Aurora zawsze ma na kramie jedną torebkę nasion niezwykłych — także tych, których sklep jeszcze nie ma.",
      },
      {
        id: "kuchnia",
        title: "Kuchnia i Koszyk na drogę",
        text: "Z drugą rozbudową domu w Stolarni dostajesz Kuchnię, a Wujek Roman przysyła Zeszyt z przepisami. Stuknij kuchenkę: wybierz przepis i „Gotuj” — składniki Sówka bierze z plecaka, a czego brakuje, ze skrzyni. Z lepszych plonów wychodzi lepsze danie. Nowe przepisy kupisz w sklepach Sowiogrodu i na kramach gości, mąkę i cukier — w Kozim Sklepiku. Dania sprzedasz Heniowi, dasz w prezencie albo zabierzesz na wyprawę: w Przedsionku kopalni wybierz danie w „Koszyku na drogę” — Sówka zje je przy zejściu i będzie trochę silniejsza do końca wyprawy.",
        sprite: "sowa-radosc",
        gesture: "tap",
        tip: "Od Rangi 3 na tablicy ogłoszeń bywa zamówienie na danie, a przyjaciele czasem proszą o swoje ulubione.",
      },
      {
        id: "zagroda",
        title: "Zagroda",
        text: "Gdy w domu jest Kuchnia, Puchacz Bartek zbuduje Ci w Stolarni Zagrodę w prawym dolnym rogu farmy. Sadzonki roślinek-zwierzątek kupisz u Klementyny: Mlecz-krówka daje mleko, Kurkowy krzaczek — jajka, Boczkowiec — boczek, a Wełnianka-owieczka — serek owczy i czasem kłębek wełny. Sadzi się je raz, a składnik wraca co kilka dni. Stuknij roślinkę: sucha — podlejesz, gotowa — zbierzesz, a podlaną pogłaszczesz. Głaskane częściej dają lepsze składniki. Korytko (drugi poziom) samo je podlewa, a ciepła wiata (trzeci) pozwala im rosnąć zimą. Z mleka, jajek, boczku i serka ugotujesz dania z dwoma bonusami na wyprawę, a nadmiar sprzedasz Heniowi.",
        sprite: "sowa-radosc",
        gesture: "tap",
        tip: "Kózki z tablicy ogłoszeń przy 4 kwiatkach przyjaźni przysyłają swoje rodzinne przepisy — gdy stoi Zagroda.",
      },
      {
        id: "pralnia",
        title: "Pralnia pod Bąbelkiem",
        text: "Od Rangi 2 Wujek Roman napisze list o starej pralni w Sowiogrodzie — Puchacz Bartek odnowi ją w Stolarni. Rano mieszkańcy i goście zostawiają na ladzie kosze z praniem. Przy każdym koszu jest przycisk „Dalej”: posortuj rzeczy do trzech koszyków (białe, kolorowe, delikatne), włóż do balii albo pralki, powieś na sznurku (w deszcz i śnieg pranie na sznurku nie schnie — przełóż je do suszarki albo poczekaj na pogodę) albo w suszarce, wyprasuj, gdy klient prosi, i wydaj. Gotowe kosze zawiezie też Bartek na wózku dostawczym. Za sortowanie bez błędu i spełnione życzenia są gwiazdki i więcej Dziupaków. Pralki, suszarki, lady, dłuższy sznurek i sowy-roboty do pomocy kupisz w Warsztacie i Stolarni, a żelazka w Kuźni.",
        sprite: "sowa-radosc",
        gesture: "tap",
        tip: "Dzień po festynie gospodarz przynosi Wielkie pranie — 8 obrusów za podwójną zapłatę.",
      },
      {
        id: "las",
        title: "Las za farmą",
        text: "Trzeciego dnia Wujek Roman napisze list o Lesie — od tej chwili brama w płocie prowadzi między drzewa, a wejście do kopalni stoi na pierwszej polanie. W Lesie zalęgły się chochliki Pracu Pracu: stuknij chochlika, a Sówka przegoni go gromkim „Hu-hu! Jestem na urlopie!”. Przegoń strażników przy stosie zaległych maili i stuknij stos 3 razy — mgiełka zniknie, a polana będzie Twoja na zawsze. Co rano na odzyskanych polanach leży runo (każda pora roku ma inne) — stuknij je albo przeciągnij palcem po ściółce. Żołędzie w korytku zatrzymają dziki na noc, a latarenka na gałęzi Ćmiej polanki zwabi ćmy do Albumu ciem. Z runa ugotujesz leśne przysmaki z listów Wujka.",
        sprite: "pracu-telefon",
        gesture: "tap",
        tip: "W Trybie Przytulnym w Lesie nie ma chochlików — polany otwierają się same, jedna co rano.",
      },
      {
        id: "przychodnia",
        title: "Przychodnia „Anty-Bul”",
        text: "Od 10. dnia i Rangi 1 Wujek Roman napisze list o przychodni w Sowiogrodzie — stoi zaraz za Pralnią. Przyjmują w niej: Bulolog ogólny, Dzupolog od dziobów, Piórkolog od piór, Szponobul od nóg i pazurów, Oczolog od oczu oraz Niekciej, o którym nikt nic nie wie. Co kilka dni ktoś z miasteczka ma bul: zajrzyj do jego lekarza, oddaj składniki na lekarstwo (warzywa, kwiaty albo runo z Lasu) i zanieś je choremu. Czasem potrzebna jest druga opinia Niekcieja. Za wyleczonego pacjenta dostaniesz Dziupaki, 5 płatków przyjaźni i pieczątkę do Karty Pacjenta. Raz dziennie lekarz zrobi Sówce zabieg — za Dziupaki albo za pieczątkę.",
        sprite: "sowa-radosc",
        gesture: "tap",
        tip: "Zabieg działa do końca dnia, więc najlepiej wziąć go rano: okład i piłowanie pazurków przed wyprawą, polerowanie dzioba przed targiem.",
      },
    ],
  },
});

// Kolejność przewodników w zakładce „Jak grać” (najpierw „Poznaj Sowi Świat”, potem gry jak w rejestrze).
export const GUIDE_ORDER = Object.freeze([
  "swiat",
  "runner",
  "jumper",
  "sowa3",
  "ogrody",
  "szklarnia",
  "trojki",
  "farma",
  "pupil",
  "fiolki",
]);

// Sprawdza przewodnik (błędy jako lista napisów — pusta, gdy wszystko w porządku).
export function validateGuide(guide, { sprites = null } = {}) {
  const errors = [];
  if (!guide || typeof guide !== "object") return ["brak przewodnika"];
  for (const key of ["id", "title", "summary"])
    if (typeof guide[key] !== "string" || !guide[key].trim()) errors.push(`brak pola ${key}`);
  if (!Array.isArray(guide.cards) || guide.cards.length === 0) errors.push("brak kart");
  const ids = new Set();
  for (const card of guide.cards || []) {
    if (!card.id || ids.has(card.id)) errors.push(`karta bez unikalnego id: ${card.id}`);
    ids.add(card.id);
    if (!card.title || !card.text) errors.push(`karta ${card.id}: brak tytułu lub tekstu`);
    if (card.gesture && !GESTURES[card.gesture]) errors.push(`karta ${card.id}: nieznany gest ${card.gesture}`);
    if (card.sprite && sprites && !sprites[card.sprite]) errors.push(`karta ${card.id}: brak grafiki ${card.sprite}`);
  }
  return errors;
}

// Przewodnik gry po identyfikatorze (null, gdy brak).
export function guideFor(id) {
  return GUIDES[id] || null;
}
