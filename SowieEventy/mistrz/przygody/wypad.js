// Event „Krytyczne Hu-hu” — teksty przygody. Wypad 2½: świat po wojnie, schron, kapsle i pralka.
// Rzut: szansa w procentach na Sów-Boyu, dwa punkty akcji. Zasady kostek są w ../zasady.js, budowa sceny w budowa.js.
import { bohater, glos, niekciej, odpowiedz, pomysl, przygoda, rozmowa, zart } from "./budowa.js";

export const WYPAD = przygoda({
  gosc: "postapo",
  zasada:
    "Sów-Boy liczy szansę w procentach. Masz dwa punkty akcji, czyli dwie próby. System C.E.L.U.J.: Celuj, Ewentualnie Licz, że Uda się Jakoś.",
  wstep:
    "Pranie. Pranie nigdy się nie zmienia. Schron 113½ ma tysiąc mieszkańców i jedną pralkę. Zepsuł się jej czip. Ktoś musi wyjść po nowy. Pierwszy raz od dwustu lat.",
  powitanie: {
    kto: "Sowa Postapo",
    tekst: "To nie jest przygoda. To mój wtorek.",
    odpowiedzi: [
      zart("A co robisz w środy?", "Suszę. Proszę nie wchodzić między sznurki."),
      zart("Daj jakąś radę", "Zawsze miej drugą parę skarpet. Trzeciej nie. To już luksus."),
      zart("Czegoś się boisz?", "Tylko pralni samoobsługowych. Tam giną całe rodziny skarpet."),
    ],
  },
  krytyk: "Trafienie krytyczne! Muzyczka, kapsle, zwolnione tempo.",
  pudlo: ["Pudło.", "Pudło. Klasyka."],
  bohaterowie: [
    bohater(
      "schronowiec",
      "Mieszkaniec Schronu",
      "Pierwszy raz widzi niebo. Szuka wyłącznika.",
      [3, 4, 3, 2],
      ["Poradnik, strona 12", "Na stronie 12 jest dokładnie ten kłopot. Z obrazkiem. Wystarczy zrobić odwrotnie."],
    ),
    bohater(
      "handlarka",
      "Handlarka Kapslami",
      "Sprzeda Ci Twój własny but. Lewy z rabatem.",
      [1, 2, 5, 4],
      ["Promocja dnia", "Sprzedaje kłopot komuś innemu. Z paragonem. Zwrotów nie przyjmuje."],
    ),
    bohater(
      "osilek",
      "Zielony Osiłek",
      "Wielki i czuły. Podlewa kaktusy łzami.",
      [5, 3, 2, 2],
      ["Wielkie westchnienie", "Wzdycha tak smutno, że wszystkim robi się głupio. Przepraszają i schodzą z drogi."],
    ),
    bohater(
      "grajek",
      "Grajek z Grzechotką",
      "Zna jedną piosenkę. Ma osiem zwrotek o kurzu.",
      [2, 3, 5, 2],
      ["Zwrotka ósma", "Nikt nigdy nie dotrwał do ósmej zwrotki. Kłopot też woli ustąpić."],
    ),
    bohater(
      "blaszek",
      "Robot Blaszek",
      "Trzy ścierki, zero litości dla kurzu.",
      [4, 1, 3, 4],
      ["Generalne porządki", "Blaszek odkurza kłopot. Worek trochę się rusza, ale nic nie mówi."],
    ),
    bohater(
      "pilotka",
      "Pilotka Balonu",
      "Leci tam, gdzie wiatr. Wiatr też nie wie gdzie.",
      [2, 5, 2, 3],
      ["Lądowanie awaryjne", "Balon siada na samym środku kłopotu. Z kłopotu uchodzi powietrze: psss."],
    ),
  ],
  sceny: [
    {
      id: "nadzorca",
      tytul: "Drzwi Schronu 113½",
      tekst:
        "Drzwi pilnuje Nadzorca. „Nie wychodźcie! A jak już wychodzicie, to wypad!” Przy nodze warczy mu karaluch. Świeci w ciemności.",
      pomysly: [
        pomysl(
          "s",
          "Odsuń drzwi razem z Nadzorcą",
          "Drzwi odjeżdżają, a Nadzorca z nimi. Pierwszy raz widzi słońce. Prosi o krem.",
          "Drzwi odjeżdżają w drugą stronę. Tam też jest wyjście. Od zawsze. Nadzorca siada.",
        ),
        pomysl(
          "o",
          "Naciśnij czerwony guzik",
          "Wszyscy krzyczą „NIE!”. Drzwi się otwierają. To był guzik od drzwi. Nikt nigdy nie sprawdził.",
          "To był guzik od syreny. Zbiega się cały Schron i sam Was wypycha, żeby spać dalej.",
        ),
        pomysl(
          "w",
          "Pokaż przepustkę narysowaną kredką",
          "Nadzorca ogląda rysunek. „Ładny domek”. Wiesza go nad biurkiem i otwiera drzwi.",
          "Na rysunku drzwi mają klamkę, a te nie mają. Nadzorca idzie szukać klamki. Droga wolna.",
        ),
        pomysl(
          "a",
          "Daj karaluchowi kanapkę",
          "Karaluch merda czułkami i świeci Wam na drogę. Od teraz ma na imię Latarka.",
          "Karaluch zjada kanapkę, plecak i mapę. Idziecie za nim, bo teraz tylko on zna drogę.",
        ),
      ],
      rozmowa: rozmowa(
        "Nadzorca",
        "Na zewnątrz jest pustka, kurz i poniedziałek!",
        odpowiedz("o", "Biorę poniedziałek na siebie", "Cały?! Bohaterstwo. Proszę podpisać tu i tu."),
        odpowiedz("w", "A czystej koszuli nie szkoda?", "Mam jeszcze jedną. Od stu lat tę samą „jeszcze jedną”."),
        odpowiedz("a", "Przynieść coś ze sklepu?", "Nic. …Dwie bułki. I gazetę sprzed wojny."),
      ),
      glos: glos("Sowa Postapo", "Raz spróbowałam wyjść z domu bez skarpetek. Od tego się zaczęła apokalipsa."),
    },
    {
      id: "megatonka",
      tytul: "Miasteczko Megatonka",
      zajawka: "Lawenda, piana i dwie opinie o wszystkim.",
      tekst:
        "Megatonka stoi wokół ogromnej kuli do kąpieli. Nie wybuchła, ale pachnie lawendą. Czip do pralki liże dwugłowa koza. Zgadzam się z obiema głowami.",
      pomysly: [
        pomysl(
          "s",
          "Podnieś kozę razem z czipem",
          "Koza pierwszy raz widzi świat z góry. Obie głowy mówią „meee” z zachwytu i czip spada.",
          "To koza podnosi Ciebie. Głowy długo ustalają, gdzie Cię postawić. Stawiają obok czipa.",
        ),
        pomysl(
          "o",
          "Zabierz czip, gdy mrugną",
          "Mrugają na zmianę, ale kiedyś muszą kichnąć. Masz czip. Mokry.",
          "Głowy są dwie, a oczu cztery. Nic z tego. Koza oddaje czip sama, bo skończył się smak.",
        ),
        pomysl(
          "w",
          "Zapytaj, która głowa jest mądrzejsza",
          "Obie wskazują tę drugą. Wzruszenie, uścisk, a czip leży na ziemi.",
          "Kłócą się tak pięknie, że siadasz posłuchać. Po godzinie czip wypada im sam.",
        ),
        pomysl(
          "a",
          "Zamień czip na czipsa",
          "Jeden czip za jednego czipsa. Uczciwie. Obie głowy chrupią na zmianę.",
          "Zjadasz czipsy po drodze. Koza rozumie. Też by nie doniosła.",
        ),
      ],
      rozmowa: rozmowa(
        "Dwugłowa koza",
        "Dzień dobry. Dobry wieczór. Ja mówiłam pierwsza! Nie, bo ja!",
        odpowiedz("w", "Obie macie rację", "Słyszysz? Mam rację! Ja też mam! Jaka miła sowa."),
        odpowiedz("o", "Która rządzi nogami?", "Ja przednimi. Ja tylnymi. Dlatego wracamy, zanim wyjdziemy."),
        odpowiedz("a", "Co dziś na obiad?", "Trawa. Trawa z deserem. Deser to trawa."),
      ),
      glos: niekciej("skrada się tak wolno, że wygląda jak kamień. Koza mu wierzy."),
    },
    {
      id: "supersam",
      tytul: "Supersam",
      zajawka: "Kolejka stoi od dwustu lat. Rusza się?",
      tekst:
        "W supersamie stoi kolejka. Od dwustu lat. Klienci trochę zzielenieli, ale nikt nie odpuści. Mapa jest za kasą.",
      pomysly: [
        pomysl(
          "s",
          "Przesuń całą kolejkę o krok",
          "Pierwszy krok od dwustu lat! Ktoś płacze, ktoś klaszcze. Kasjerka otwiera drugą kasę.",
          "Kolejka przesuwa Cię na koniec. Poznajesz miłych ludzi, a kasa jest akurat z tamtej strony.",
        ),
        pomysl(
          "o",
          "Zapytaj, kto ostatni",
          "„Ja!”, krzyczą wszyscy. Skoro wszyscy są ostatni, to Ty wchodzisz bez kolejki. Logika boli, ale działa.",
          "„Ty”. No tak. Ale za odwagę dostajesz numerek 2.",
        ),
        pomysl(
          "w",
          "Powiedz „ja tylko zapytać”",
          "Święte słowa. Kolejka się rozstępuje. Tego nikt nigdy nie sprawdza.",
          "Nikt się na to nie nabiera od dwustu lat. Za to wszyscy się śmieją i robi się luźniej.",
        ),
        pomysl(
          "a",
          "Otwórz stuletni groszek",
          "Pachnie jak wczoraj. Kolejka zjada po łyżce i podaje Cię górą aż do kasy.",
          "Groszek ucieka z puszki. Cała kolejka rusza go łapać. Kasa stoi pusta.",
        ),
      ],
      rozmowa: rozmowa(
        "Zielonkawy klient",
        "Pan tu… Pani tu… Kto tu w ogóle stoi?",
        odpowiedz("w", "Stoimy razem", "Razem! Dwieście lat czekałem, żeby ktoś to powiedział."),
        odpowiedz("o", "My tu od wojny", "O, to przede mną. Proszę, proszę, niech się rozgoszczą."),
        odpowiedz("a", "A co rzucili?", "Podobno cukier. W zeszłym wieku podobno papier."),
      ),
      glos: glos("Sowa Postapo", "W tej kolejce poznałam najlepszą przyjaciółkę. Do dziś nie doszła do kasy."),
    },
    {
      id: "kino",
      tytul: "Kino Pod Gwiazdami",
      zajawka: "Grają romans. Publiczność bzyczy.",
      tekst:
        "W kinie pod gołym niebem siedzą wielkie świecące muchy. Oglądają romans i nikogo nie wypuszczą przed napisami.",
      pomysly: [
        pomysl(
          "s",
          "Podkręć projektor korbą",
          "Film przyspiesza. Ślub, wnuki, napisy! Muchy ocierają oczy. Wszystkie osiemset.",
          "Film leci od tyłu i kończy się pierwszym spotkaniem. Muchy mówią, że tak lepiej.",
        ),
        pomysl(
          "o",
          "Zagraj brakującą scenę",
          "Wchodzisz przed ekran i mówisz: „Kocham Cię, Zofio”. Muchy wstają. Owacja brzęcząca.",
          "Zapominasz tekstu. Podpowiada cała widownia. Znają go na pamięć od lat.",
        ),
        pomysl(
          "w",
          "Rozdaj chusteczki",
          "Muchy płaczą i dziękują. Jedna podwozi Was na grzbiecie. Klimatyzacja w cenie.",
          "Chusteczek jest pięć, a much sto. Robi się zamieszanie i nikt nie pilnuje wyjścia.",
        ),
        pomysl(
          "a",
          "Zrób popcorn na reflektorze",
          "Pach, pach, pach! Muchy siadają przy popcornie, a Wy wychodzicie z pełnym kubełkiem.",
          "Popcorn zasypuje pół kina. Wypływacie na nim jak na fali. Słonej.",
        ),
      ],
      rozmowa: rozmowa(
        "Mucha biletowa",
        "Bzzzilety do kontroli, proszę.",
        odpowiedz("w", "Wiatr je porwał", "Wiatr też nie miał biletu. Siedzi w trzecim rzędzie. Proszę usiąść obok."),
        odpowiedz("o", "Gramy w tym filmie", "Naprawdę? Bzzz! Proszę podpisać mi się na skrzydełku."),
        odpowiedz("a", "Mamy dwa cukierki", "To są dwa bilety ulgowe. Smacznego seansu."),
      ),
      glos: niekciej("ogląda film z zamkniętymi oczami. Muzyka chyba się podoba."),
    },
    {
      id: "stacja",
      tytul: "Stacja Bąbel",
      zajawka: "Idzie zielona burza. Ktoś tam szczeka.",
      tekst:
        "Nad pustynią idzie zielona burza. Na starej stacji mieszka piesek Gogiel. Ma piwnicę, gogle i bardzo mało zaufania.",
      pomysly: [
        pomysl(
          "s",
          "Przytrzymaj dach stacji",
          "Dach zostaje, burza odlatuje obrażona. Gogiel daje Ci zapasowe gogle.",
          "Dach odlatuje i spada obok, do góry nogami. Teraz to basen. Gogiel jest zachwycony.",
        ),
        pomysl(
          "o",
          "Wyjdź burzy naprzeciw",
          "Krzyczysz „A kysz!”. Burza skręca na sąsiednią pustynię. Gogiel salutuje uchem.",
          "Wracasz po minucie i świecisz na zielono. Za to widać drogę. Praktyczne.",
        ),
        pomysl(
          "w",
          "Zapytaj: kto jest grzeczny?",
          "Merdanie rozwiewa pół burzy. Drugie pół przeczekujecie na jednym posłaniu.",
          "Gogiel nie wie kto. Myśli nad tym tak długo, że burza mija.",
        ),
        pomysl(
          "a",
          "Podziel się parówką",
          "Klapa piwnicy otwiera się, zanim skończysz zdanie. Zaufanie ma smak parówki.",
          "Gogiel zjada parówkę, torbę i prognozę pogody. Od razu robi się ładniej.",
        ),
      ],
      rozmowa: rozmowa(
        "Piesek Gogiel",
        "Hau. (Kto idzie? Hasło? Jest parówka?)",
        odpowiedz("w", "Hasło: drapanko", "Hau! (Zgadza się. Proszę za lewym uchem.)"),
        odpowiedz("s", "Mam patyk", "HAU! (To najlepszy patyk od dwustu lat!)"),
        odpowiedz("a", "Hasło: parówka", "Hau? Hau! (To nie hasło, ale podoba mi się ten sposób myślenia.)"),
      ),
      glos: glos("Sowiedźmin", "Hu. Pies w okularach widzi więcej niż ja przed obiadem."),
    },
    {
      id: "pazur",
      tytul: "Pazur Zagłady",
      tekst: "Do Schronu wraca się przez jar. Mieszka tam Pazur Zagłady: ogromny, rogaty i smutny. Złamał paznokieć.",
      pomysly: [
        pomysl(
          "s",
          "Wyrównaj pazur pilnikiem do krat",
          "Trzy ruchy i gotowe. Zostawia napiwek: sześć kapsli i grzechotkę.",
          "Pilnik kończy się pierwszy. Pazur pożycza Ci swój. Większy. I jeszcze radzi, jak trzymać.",
        ),
        pomysl(
          "o",
          "Przytul go",
          "To jego pierwsze przytulenie od dwustu lat. Mruczy tak, że osypuje się jar.",
          "Brakuje Ci skrzydeł na całość. Przytulasz jedną łapę. Łapa jest zachwycona.",
        ),
        pomysl(
          "w",
          "Zrób mu manicure",
          "Wybiera róż z brokatem. Ogląda pazury pod słońce i odprowadza Was pod same drzwi.",
          "Lakier schnie do wieczora. Siedzicie razem i dmuchacie. Tak rodzą się przyjaźnie.",
        ),
        pomysl(
          "a",
          "Podziel się budyniem",
          "Pazur je łyżeczką. Trzyma ją dwoma pazurami, bardzo elegancko. Nic już nie boli.",
          "Budyń ląduje mu na rogach. Wygląda jak bałwan i pierwszy raz się śmieje.",
        ),
      ],
      rozmowa: rozmowa(
        "Pazur Zagłady",
        "GRRR… to znaczy: cześć. Nie patrzcie na moją łapę.",
        odpowiedz("w", "Ładnie Ci w tych rogach", "Mama mówiła, że krzywe. Dziękuję. Zaraz się rozkleję."),
        odpowiedz("s", "Pokaż, czy się rusza", "Rusza. Auć. Masz silne i ciepłe skrzydła. Możesz tak trzymać."),
        odpowiedz("o", "Wcale się nie boimy", "Nikt tego nigdy nie powiedział. Zwykle mówią „AAA”."),
      ),
      glos: glos("Sowiedźmin", "Hu. To nie potwór. To klient."),
    },
  ],
  konce: [
    "Czip okazał się czipsem. Pralka go zjadła i pierze ze szczęścia. Nauka nie umie tego wyjaśnić.",
    "Pralka rusza, gdy się ją pochwali i poda hasło. Mieszkańcy ustalili dyżury.",
    "Pralka działa, tylko gra przy tym kolędy. Nikt nie narzeka. Jest sierpień.",
    "Pralka rusza! Tysiąc mieszkańców bije brawo przez cały program „bawełna”.",
  ],
});
