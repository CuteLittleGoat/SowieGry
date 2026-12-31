// Event „Krytyczne Hu-hu” — teksty przygody. Młotek 40 000: bardzo mroczny kosmos, w którym wszyscy mają za duże naramienniki.
// Rzut: garść k6 dwa razy. Zasady kostek są w ../zasady.js, budowa sceny w budowa.js.
import { bohater, glos, niekciej, odpowiedz, pomysl, przygoda, rozmowa, zart } from "./budowa.js";

export const MLOTEK40 = przygoda({
  gosc: "duszkolap",
  zasada:
    "Rzucasz garścią k6. Zostają czwórki, piątki i szóstki, a reszta wraca do wiadra. Potem rzucasz tym, co zostało. Dwie dobre na końcu wystarczą.",
  wstep:
    "W ponurej ciemności dalekiej przyszłości jest tylko kolejka. Na jej końcu, na Złotym Fotelu, od dziesięciu tysięcy lat drzemie Imperator. Zsunął mu się kocyk.",
  powitanie: {
    kto: "Sowa Duszkołap",
    tekst: "Duch w maszynie? Wreszcie coś z mojej branży!",
    odpowiedzi: [
      zart("Masz odkurzacz?", "Zawsze. Babcia mówi, że bez odkurzacza się nie wychodzi."),
      zart("A jeśli to nie duch?", "To też odkurzę. W tym kosmosie jest strasznie nakurzone."),
      zart("Nie za ciemno tu?", "Mam latarkę, kapcie i babcię na szybkim wybieraniu."),
    ],
  },
  krytyk: "Tyle szóstek naraz! Wiadro bije brawo pokrywką.",
  bohaterowie: [
    bohater(
      "sowiarz",
      "Kosmiczny Sowiarz",
      "Ma dwa serca i jeden naramiennik. Nie mieści się w drzwiach.",
      [5, 4, 1, 2],
      ["Wejście przez ścianę", "Drzwi były za wąskie. Ściana też, ale ściana ustąpiła. Kłopot stał akurat za nią."],
    ),
    bohater(
      "kaplan",
      "Kapłan Drukarki",
      "Zna modlitwę na zacięty papier.",
      [1, 3, 5, 3],
      [
        "Modlitwa serwisowa",
        "Wyłącz, policz do dziesięciu, włącz. Kłopot uruchamia się od nowa i wita Was po imieniu.",
      ],
    ),
    bohater(
      "zielony",
      "Zielony z bandy ŁAAAP!",
      "Pomalował kostki na czerwono, bo czerwone jest szybsze.",
      [3, 3, 1, 4],
      ["ŁAAAP!", "Krzyczy „ŁAAAP!” i wierzy, że się uda. Skoro wierzy, to się udaje. Nauka tego nie lubi."],
      { czerwone: true },
    ),
    bohater(
      "komisarz",
      "Komisarz Kapelusz",
      "Im większy kapelusz, tym większy porządek.",
      [2, 5, 4, 1],
      ["Przemowa w kapeluszu", "Trzy zdania o honorze i sznurówkach. Kłopot staje na baczność i odmaszerowuje."],
    ),
    bohater(
      "kucharka",
      "Kucharka Pułkowa",
      "Jej grochówkę słychać w trzech sektorach.",
      [3, 2, 2, 5],
      ["Grochówka specjalna", "Wystarczy uchylić pokrywkę. Kłopot odsuwa się o całą orbitę."],
    ),
    bohater(
      "nawigatorka",
      "Nawigatorka",
      "Ma trzecie oko. Nosi na nim monokl.",
      [1, 4, 4, 3],
      ["Skrót przez kosmos", "Otwiera trzecie oko i skręca w lewo. Wychodzicie za kłopotem, pięć minut przed czasem."],
    ),
  ],
  sceny: [
    {
      id: "duch",
      tytul: "Duch Maszyny",
      tekst:
        "Wejścia do Pałacu pilnuje czytnik kart. Mieszka w nim Duch Maszyny. Obraził się, bo nikt mu nie mówi „dzień dobry”.",
      pomysly: [
        pomysl(
          "s",
          "Puknij czytnik świętym młotkiem",
          "Puk. Dokładnie tam, gdzie trzeba. „O, dziękuję, swędziało”, mówi Duch Maszyny.",
          "Czytnik puka Ciebie. Drzwi uznają, że jesteście rodziną.",
        ),
        pomysl(
          "o",
          "Krzyknij „buu!” przed nim",
          "Duch Maszyny podskakuje razem z drzwiami. Zanim opadły, jesteście w środku.",
          "„Buu”, odpowiada Duch. „Buu”, mówisz Ty. Po godzinie macie całą piosenkę i otwarte drzwi.",
        ),
        pomysl(
          "w",
          "Odśpiewaj litanię „Dzień dobry”",
          "Czytnik rumieni się i otwiera wszystkie drzwi. Także te w sąsiednim sektorze.",
          "Mylisz się w jedenastej zwrotce. Duch chichocze i podpowiada słowa.",
        ),
        pomysl(
          "a",
          "Daj mu powąchać herbatę",
          "Duch Maszyny wzdycha, a w windzie zaczyna grać muzyka.",
          "Herbata jest w środku czytnika. Iskry, dym i salut. Drzwi otwierają się jak na paradę.",
        ),
      ],
      rozmowa: rozmowa(
        "Duch Maszyny",
        "Zero, jeden, zero… to znaczy: no nareszcie ktoś przyszedł!",
        odpowiedz("w", "Dzień dobry, Duchu", "DZIEŃ DOBRY! Zapisuję. Pierwszy raz od czterech tysięcy lat."),
        odpowiedz("o", "Nie mamy karty", "Nikt nie ma. Karty zjadł poprzedni czytnik. Szczerze? Podziwiam."),
        odpowiedz("s", "Obluzował Ci się panel", "Wiem. Łaskocze. Gdyby ktoś miał chwilę i śrubokręt…"),
      ),
      glos: glos("Sowa Duszkołap", "Duchy z drukarek są najgorsze. Ciągle im brakuje niebieskiego."),
    },
    {
      id: "inkwizytor",
      tytul: "Inkwizytor z pieczątką",
      zajawka: "Tup, tup, stempel. Tup, tup, stempel.",
      tekst: "Korytarzem idzie Inkwizytor i stempluje: HEREZJA! Ścianę. HEREZJA! Paprotkę. HEREZJA! Własny but.",
      pomysly: [
        pomysl(
          "s",
          "Podnieś go i przestaw za róg",
          "Stawiasz go przodem do nowego korytarza. Tyle świeżych ścian! Zapomina o Was od razu.",
          "Jest lżejszy od swojej pieczątki. Pieczątka zostaje, on idzie szukać dźwigu.",
        ),
        pomysl(
          "o",
          "Zapytaj, kto sprawdza pieczątkę",
          "Inkwizytor długo patrzy na pieczątkę. Potem stempluje ją lusterkiem i odchodzi zamyślony.",
          "Dostajesz HEREZJĘ na czoło. Śliczne litery. Mijacie straż jako ważne dokumenty.",
        ),
        pomysl(
          "w",
          "Pochwal kapelusz",
          "„Naprawdę? Bo mama mówi, że za duży”. Inkwizytor przepuszcza Was i długo macha.",
          "Kapelusz spada mu na oczy ze wzruszenia. Mijacie go na paluszkach.",
        ),
        pomysl(
          "a",
          "Zjedz formularz",
          "Nie ma formularza, nie ma herezji. Inkwizytor zapisuje sobie ten sposób.",
          "Formularz był w trzech egzemplarzach. Przy drugim Inkwizytor podaje Ci serwetkę.",
        ),
      ],
      rozmowa: rozmowa(
        "Inkwizytor",
        "Dokumenty! Dowód niewinności w trzech kopiach!",
        odpowiedz("w", "Śliczna pieczątka", "Prawda? Mam też z pieskiem, ale na pieska trzeba zasłużyć."),
        odpowiedz("o", "A Pan ma swój dowód?", "Ja? Oczywiście, że… gdzieś miałem. Proszę nikomu nie mówić."),
        odpowiedz("a", "Kopie były pyszne", "Wszystkie trzy?! …Bez popijania? Szacunek."),
      ),
      glos: niekciej("dostał pieczątkę HEREZJA i nie protestuje. Święty spokój, poziom dziesiąty."),
    },
    {
      id: "okienko",
      tytul: "Okienko Numer 7",
      zajawka: "Urząd. Najciemniejsze miejsce w galaktyce.",
      tekst:
        "Dalej wpuszczają tylko z formularzem K-40. Wydaje go okienko numer 7. Przerwa zaczęła się tysiąc lat temu.",
      pomysly: [
        pomysl(
          "s",
          "Podnieś roletę",
          "Skrzyp! Za roletą siedzi urzędnik. Czekał, aż ktoś otworzy, bo zacięło się od środka.",
          "Roleta zjeżdża, podłoga też. To winda towarowa. Wysiadacie akurat tam, gdzie trzeba.",
        ),
        pomysl(
          "o",
          "Wejdź jak do siebie",
          "Siadasz za biurkiem i wydajesz sobie formularz. Z pieczątką. Nikt nie protestuje.",
          "Ustawia się do Ciebie kolejka. Załatwiasz trzy sprawy i dostajesz medal petenta.",
        ),
        pomysl(
          "w",
          "Zostaw kwiatek i czekoladki",
          "Okienko otwiera się samo. „No trzeba było tak od razu, kochani”.",
          "Czekoladki znikają, okienko milczy. Za to kwiatek dostaje awans i podpisuje Wam papiery.",
        ),
        pomysl(
          "a",
          "Zjedz śniadanie w kolejce",
          "Zapach kanapki z jajkiem budzi cały urząd. Załatwiają Was od ręki, żeby pachniało gdzie indziej.",
          "Dzielisz się z kolejką. Kolejka je, Wy przechodzicie. Numerek smakował gorzej niż kanapka.",
        ),
      ],
      rozmowa: rozmowa(
        "Urzędnik",
        "Numerki wydaje okienko numer 8. Ósemki nie ma.",
        odpowiedz("w", "Pewnie ma Pan ciężki wiek", "Trzeci z rzędu. Dziękuję, że ktoś zauważył."),
        odpowiedz("o", "Poproszę numerek 40 000", "O, to akurat teraz wchodzi czterdziesty tysiąc. Zapraszam!"),
        odpowiedz("a", "A bufet czynny?", "Bufet! Pan Zdzisio trzyma mi zupę od stu lat!"),
      ),
      glos: glos("Sowa Duszkołap", "Najbardziej straszy w urzędach. I to wcale nie są duchy."),
    },
    {
      id: "rakieta",
      tytul: "Rakieta Bandy ŁAAAP!",
      zajawka: "Rakieta ze złomu. Bardzo czerwona.",
      tekst:
        "Drogę zastawia rakieta bandy ŁAAAP! Zieloni szykują się na wojnę, ale nie mogą ustalić, kto krzyczy pierwszy.",
      pomysly: [
        pomysl(
          "s",
          "Pchnij rakietę na rozruch",
          "Rakieta kaszle, kicha i startuje. Bez bandy. Banda biegnie za nią z zachwytem.",
          "Rakieta ani drgnie, ale odpada z niej kawałek. Zieloni wręczają Ci go jako order.",
        ),
        pomysl(
          "o",
          "Krzyknij „ŁAAAP!” przed nimi",
          "Cisza. Potem ryk radości. Od teraz dowodzisz bandą. Do kolacji.",
          "Wychodzi Ci „łup”. Zieloni naradzają się i uznają, że „łup” jest nawet lepsze.",
        ),
        pomysl(
          "w",
          "Zaproponuj losowanie",
          "Wypada na najmniejszego. Krzyczy cieniutko, wszyscy się wzruszają i wojna przełożona.",
          "Każdy wyciąga czerwoną zapałkę. Czerwone są szybsze, więc po chwili nikogo nie ma.",
        ),
        pomysl(
          "a",
          "Postaw im zupę grzybową",
          "Zieloni płaczą: „Jak u mamy!”. Zamiast wojny robią sobie zdjęcie rodzinne.",
          "Zieloni patrzą na grzyby. Grzyby na zielonych. „KUZYN!” Zaczyna się zjazd rodzinny.",
        ),
      ],
      rozmowa: rozmowa(
        "Szef bandy",
        "KTO TU IDZIE?! Nie, czekaj, źle stoję. KTO TU IDZIE?!",
        odpowiedz("o", "MYYY!", "DOBRZE KRZYCZYCIE! Boguś, patrz, jak się krzyczy!"),
        odpowiedz("s", "Kto tu jest największy?", "JA! Nie, Boguś. Nie, ja. Zmierzymy się. Potrzymaj hełm."),
        odpowiedz("w", "Ładny czerwony", "SAM MALOWAŁEM! Palcami! Dlatego taki szybki!"),
      ),
      glos: glos("Sowiedźmin", "Hu. Widzę trzech dowódców i jednego żołnierza. Klasyczny błąd."),
    },
    {
      id: "roj",
      tytul: "Rój Łasuchów",
      zajawka: "Coś chrupie. Dużo czegoś.",
      tekst:
        "Przez ładownię idzie Rój Łasuchów. Zjadły już skrzynie, etykiety i gwoździe. Teraz patrzą na Wasze guziki.",
      pomysly: [
        pomysl(
          "s",
          "Zbuduj zaporę ze skrzyń",
          "Zapora stoi. Łasuchy oglądają ją z podziwem i zostawiają sobie na deser.",
          "Zjadają ją w trakcie budowy. Za to ustawiają się w rządek i czekają na następną.",
        ),
        pomysl(
          "o",
          "Idź środkiem roju",
          "Idziesz prosto, rój się rozstępuje. Jeden odprowadza Cię i merda czułkiem.",
          "Wychodzisz bez ani jednego guzika. Łasuchy niosą za Tobą płaszcz, jak dworzanie.",
        ),
        pomysl(
          "w",
          "Naucz je mówić „proszę”",
          "„P-p-prosimy”. Rój się kłania, dostaje po okruszku i grzecznie schodzi z drogi.",
          "Nauczyły się słowa „jeszcze”. Powtarzają je chórem, ale przynajmniej stoją w miejscu.",
        ),
        pomysl(
          "a",
          "Zjedz szybciej niż one",
          "Ostatni suchar jest Twój. Rój bije brawo setką nóżek i ogłasza Cię Wielkim Łasuchem.",
          "Przegrywasz o jeden suchar. Rój Cię pociesza i odnosi na nóżkach aż do drzwi.",
        ),
      ],
      rozmowa: rozmowa(
        "Mały Łasuch",
        "Chrup? (Czy to się je?)",
        odpowiedz("w", "Nie, to się głaszcze", "Chruuup. (O. To też jest dobre. Jeszcze.)"),
        odpowiedz("a", "Spróbuj okruszka", "CHRUP! (Od dziś idę za Tobą wszędzie.)"),
        odpowiedz("s", "Ugryź sobie naramiennik", "Chrup. Auć. (Twarde. Szanuję.)"),
      ),
      glos: niekciej("rój spróbował go ugryźć i też się położył. Lenistwo jest zaraźliwe, setka sztuk."),
    },
    {
      id: "fotel",
      tytul: "Złoty Fotel",
      tekst: "Złoty Fotel. Imperator chrapie, a gwiazdy mrugają do taktu. Na podłodze leży kocyk. W kaczuszki.",
      pomysly: [
        pomysl(
          "s",
          "Podnieś kocyk (waży trzy tony)",
          "Kocyk ląduje miękko jak śnieg. Imperator mruczy i pierwszy raz od wieków zmienia bok.",
          "Kocyk przykrywa Ciebie. Zasypiasz na pięć minut. Imperator przez sen poprawia Wam poduszkę.",
        ),
        pomysl(
          "o",
          "Podejdź na paluszkach",
          "Nie brzęknął ani jeden naramiennik. Kocyk leży idealnie. Galaktyka wypuszcza powietrze.",
          "Potykasz się o kabel z napisem NIE POTYKAĆ SIĘ. Gaśnie pół galaktyki. Za to jak się teraz śpi!",
        ),
        pomysl(
          "w",
          "Zaśpiewaj kołysankę",
          "Przy drugiej zwrotce śpią wszyscy: straż, gwiazdy i wrogowie. Na godzinę kończy się wojna.",
          "Mylisz słowa i wychodzi z tego hymn. Imperator salutuje przez sen, a kocyk wsuwa się sam.",
        ),
        pomysl(
          "a",
          "Podsuń mu ciepły rogalik",
          "Imperator uśmiecha się przez sen i sam naciąga kocyk. Rogalik zostaje na straży.",
          "Zjadasz rogalik po drodze. Okruszki spadają na kocyk. Kocyk strzepuje się i wskakuje sam.",
        ),
      ],
      rozmowa: rozmowa(
        "Imperator",
        "Chrrr… jeszcze pięć tysięcy lat… chrrr…",
        odpowiedz("w", "Śpij, śpij", "Chrrr… jaka miła galaktyka… chrrr…"),
        odpowiedz("a", "Śniadanie za wiek", "Chrrr… z dżemem… chrrr…"),
        odpowiedz("o", "Kto zostawił światło?", "Chrrr… to nie ja… to Horacy… chrrr…"),
      ),
      glos: glos("Sowiedźmin", "Hu. Srebro na potwory, stal na ludzi, kocyk na imperatorów."),
    },
  ],
  konce: [
    "Kocyk gdzieś zginął, więc przykrywacie Imperatora Niekciejem. Grzeje najlepiej w całej galaktyce.",
    "Przykryte są same stopy. Stopy przekazują, że to ich najlepszy dzień od dziesięciu tysięcy lat.",
    "Kocyk leży kaczuszkami do dołu. Kaczuszki nie protestują.",
    "Imperator śpi jak dziecko. Ogłaszają Was świętymi od kocyka. Święto wypada w każdy czwartek.",
  ],
});
