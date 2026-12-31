// Event „Krytyczne Hu-hu” — teksty przygody. Lochy i Smoczki: podziemia, skarby i mały smok bez smoczka.
// Rzut: dwie k20, liczy się lepsza, a bard dorzuca k6. Zasady kostek są w ../zasady.js, budowa sceny w budowa.js.
import { bohater, glos, niekciej, odpowiedz, pomysl, przygoda, rozmowa, zart } from "./budowa.js";

export const LOCHY = przygoda({
  gosc: "alchemik",
  zasada: "Dwie k20, liczy się lepsza. Razem z premią ma być co najmniej 24. Jak zabraknie, bard raz dorzuci k6.",
  wstep:
    "Pod miasteczkiem Dolna Wieczerza jest loch. Mały smok zgubił w nim smoczek i płacze ogniem. Od tygodnia nikt nie śpi, a dachy się przypalają.",
  powitanie: {
    kto: "Sowa Alchemik",
    tekst: "Mam miksturę leczenia. I drugą, od której się odbija. Podpisy się zmyły.",
    odpowiedzi: [
      zart("Która jest która?", "Ta po lewej. Albo ta druga lewa. Najlepiej wypić pół i pół."),
      zart("Kto gra barda?", "Niekciej. Ma ukulele i jedną piosenkę. Zgadnij jaką."),
      zart("Weźmy dziesięć metrów liny", "Święta zasada. Nikt nigdy jej nie użył, ale bez liny się nie wchodzi."),
    ],
  },
  krytyk: "Naturalna dwudziestka! Wstańcie wszyscy. Tak każe tradycja.",
  bohaterowie: [
    bohater(
      "barbarzynca",
      "Barbarzyńca w Szlafroku",
      "Wpada w szał, gdy ktoś głośno chrupie.",
      [5, 3, 1, 3],
      ["Szał przed śniadaniem", "Szlafrok powiewa, kapcie lecą. Po chwili kłopot sam przynosi śniadanie i przeprasza."],
    ),
    bohater(
      "druidka",
      "Druidka od Doniczek",
      "Rozmawia z roślinami. Paproć jej przerywa.",
      [2, 2, 4, 4],
      ["Paproć bojowa", "Stawia doniczkę na środku. Paproć robi groźną minę. Tego się nikt nie spodziewa po paproci."],
    ),
    bohater(
      "lotrzyk",
      "Łotrzyk w Miękkich Kapciach",
      "Skrada się tak cicho, że sam się gubi.",
      [2, 5, 3, 2],
      ["Obejście bokiem", "Szur, szur. Łotrzyk obchodzi kłopot, wraca po drużynę i jeszcze poprawia dywan."],
    ),
    bohater(
      "paladynka",
      "Paladynka w Garnku",
      "Lśni z daleka. Z bliska pachnie rosołem.",
      [4, 4, 2, 2],
      ["Blask garnka", "Odbija światło pochodni prosto w kłopot. Kłopot mruga, a Wy już jesteście po drugiej stronie."],
    ),
    bohater(
      "czarodziej",
      "Czarodziej Pierwszego Poziomu",
      "Zna jedno zaklęcie i trzy wymówki.",
      [1, 4, 3, 4],
      [
        "To jedno zaklęcie",
        "Celuje, mruczy, pstryk! Zaklęcie trafia. Sam nie wierzy, więc wszyscy klaszczą podwójnie.",
      ],
    ),
    bohater(
      "krasnolud",
      "Krasnolud z Warkoczem",
      "W brodzie ma kanapkę. I mapę kanapki.",
      [4, 1, 3, 4],
      ["Znajomy kamień", "Puka w ścianę. Ściana to jego kuzyn. Kuzyn otwiera przejście i pyta, co u mamy."],
    ),
  ],
  sceny: [
    {
      id: "kolatka",
      tytul: "Obrażona Kołatka",
      tekst:
        "Na drzwiach lochu wisi gadająca kołatka. Hasło brzmi „proszę”, ale od lat wszyscy tylko nią walą. Obraziła się.",
      pomysly: [
        pomysl(
          "s",
          "Wyjmij drzwi z zawiasów",
          "Stawiasz je obok. „Nareszcie jakiś spacer!”, woła kołatka i trzyma Wam kciuki.",
          "Drzwi wychodzą razem z Tobą na plecach. Do lochu wchodzicie tyłem, z kołatką na przodzie.",
        ),
        pomysl(
          "o",
          "Zapukaj w samą kołatkę",
          "Puk, puk. „Kto tam?”, pyta z zachwytem. Pierwszy raz to ona może zapytać!",
          "Kołatka kicha i drzwi odskakują. Mówi, że to się nie liczy. Liczy się.",
        ),
        pomysl(
          "w",
          "Zapytaj, jak jej minął dzień",
          "Opowiada od poniedziałku. Przy środzie otwiera drzwi, żeby lepiej Was słyszeć.",
          "Dzień był okropny, bo ktoś ciągle pyta o dzień. Ale z wrażenia zapomina się zamknąć.",
        ),
        pomysl(
          "a",
          "Nasmaruj jej kółko masłem",
          "Mmm, z solą! Kołatka nie skrzypi, drzwi nie skrzypią. Wchodzicie jak po maśle.",
          "Masło się zsuwa, Ty też. Wjeżdżacie do lochu na brzuchu. Szybko i pachnąco.",
        ),
      ],
      rozmowa: rozmowa(
        "Kołatka",
        "Nikogo nie ma. I nie, nie jestem klamką!",
        odpowiedz("w", "Piękne z Ciebie kółko", "Naprawdę? Polerowali mnie w zeszłym stuleciu. Widać?"),
        odpowiedz("o", "A kto odpowiada?", "Nikt! To znaczy… nikt ważny. Sprytnie. Lubię Was."),
        odpowiedz("s", "Przykręcić Ci śrubkę?", "Tę z lewej. Luzuje się przy bohaterach. Och, od razu lepiej."),
      ),
      glos: niekciej("wchodzi do lochu na leżąco. Ukulele wjechało przed nim."),
    },
    {
      id: "sowomis",
      tytul: "Sowomiś",
      zajawka: "Pół sowa, pół miś. Cały chce się przytulić.",
      tekst:
        "W korytarzu stoi Sowomiś. Pół sowa, pół miś. Nie wie, która połowa jest do przytulania, więc próbuje obiema naraz.",
      pomysly: [
        pomysl(
          "s",
          "Przytul go mocniej",
          "Chrup! To kręgosłupy, oba. Sowomiś mruczy, huka i odprowadza Was za skrzydło.",
          "Trwacie w uścisku kwadrans. Gdy puszcza, stoicie już po drugiej stronie korytarza.",
        ),
        pomysl(
          "o",
          "Rycz i hukaj jednocześnie",
          "„Huuuaaar!” Sowomiś płacze ze szczęścia. Ktoś wreszcie mówi w jego języku.",
          "Wychodzi „Huuu… ups”. Sowomiś uczy Cię od początku. Po lekcji macie wolne przejście.",
        ),
        pomysl(
          "w",
          "Uczesz mu grzywkę",
          "Pod grzywką są oczy! Sowomiś widzi Was pierwszy raz i od razu lubi.",
          "Grzebień zostaje w futrze. Sowomiś chodzi z nim dumny jak z medalem i przepuszcza Was.",
        ),
        pomysl(
          "a",
          "Daj mu miodu z ziarnem",
          "Połowa misia je miód, połowa sowy ziarno. Pierwszy raz nie kłócą się o kolację.",
          "Klei się wszystko: miód, miś i Ty. Odklejacie się dopiero za zakrętem. O to chodziło.",
        ),
      ],
      rozmowa: rozmowa(
        "Sowomiś",
        "Hu… grrr? (Czy ja Wam przeszkadzam?)",
        odpowiedz("w", "Stoisz bardzo ładnie", "Hu-grrr! (Ćwiczę od wczoraj.)"),
        odpowiedz("s", "Podaj łapę", "Grr-hu. (Skrzydło czy łapę? Dam oba.)"),
        odpowiedz("a", "Miodu?", "HU! GRR! (Obie połowy mówią: tak!)"),
      ),
      glos: glos("Sowiedźmin", "Hu. Na sowomisia nie ma eliksiru. Jest tylko szczotka."),
    },
    {
      id: "mimik",
      tytul: "Skrzynia z Zębami",
      zajawka: "Skarb! Tylko dlaczego oblizuje wargi?",
      tekst:
        "Na środku sali stoi skrzynia. Ma zęby, język i karteczkę: „Zwykła skrzynia”. To mimik. Udaje, ale bardzo się stara.",
      pomysly: [
        pomysl(
          "s",
          "Usiądź na wieku",
          "Mimik mówi „uff” przez nos i przyznaje, że od lat chciał być ławką. Jest świetną ławką.",
          "Mimik niesie Cię przez całą salę. „Skrzynie tak robią”, zapewnia. Wysiadacie przy drzwiach.",
        ),
        pomysl(
          "o",
          "Włóż do środka głowę",
          "Ciepło, sucho, pachnie miętą. Mimik mówi „a”, a Ty chwalisz zęby. Daje Ci klucz spod języka.",
          "Mimik zamyka się ostrożnie, żeby nie zgnieść dzioba. Zapasowe wyjście jest na dnie. Zjeżdżacie.",
        ),
        pomysl(
          "w",
          "Udawaj, że się nabierasz",
          "„Ojej, zwykła skrzynia!” Mimik promienieje. Tak się cieszy, że sam odsuwa się z drogi.",
          "„Ojej, zwykły stół!” Pomyłka. Mimik zmienia się w stół, potem w krzesło. Przy szafie śpi.",
        ),
        pomysl(
          "a",
          "Wrzuć mu kanapkę",
          "Mniam! Mimik oddaje resztę: trzy monety, sznurek i czyjś but. Uczciwa skrzynia.",
          "Mimik woli Twoją torbę. Wymieniacie się: on ma torbę, Wy macie skrót przez spiżarnię.",
        ),
      ],
      rozmowa: rozmowa(
        "Mimik",
        "Jestem skrzynią. Skrzynie nie mówią. Proszę podejść bliżej.",
        odpowiedz("w", "Skrzynio, masz ładny zamek", "Dziękuję! To znaczy… skrzyp. Skrzyp."),
        odpowiedz("o", "Jaki dziś dzień, skrzynio?", "Czwar… nie! Skrzynie nie znają dni. Prawie mnie macie."),
        odpowiedz("a", "Co jadają skrzynie?", "Kurz. I przypadkiem trochę pierogów, jak każda skrzynia."),
      ),
      glos: glos("Sowa Alchemik", "Też mam taką w pracowni. Trzymam w niej skarpetki. Oddaje po jednej."),
    },
    {
      id: "wielkooki",
      tytul: "Pan Wielkooki",
      zajawka: "Jedenaście oczu i żadnych okularów.",
      tekst:
        "Nad schodami unosi się kula z jedenastoma oczami. Pan Wielkooki straszy każdego, ale z bliska nic nie widzi. Szuka okularów.",
      pomysly: [
        pomysl(
          "s",
          "Podnieś go do światła",
          "Trzymasz go pod lampą jak balon. „Jakie Wy jesteście ładne!”, woła. Schody wolne.",
          "Pan Wielkooki turla się po schodach. Na dole znajduje swoje okulary. Wszystkie jedenaście.",
        ),
        pomysl(
          "o",
          "Patrz mu prosto w oczy",
          "Po kolei. We wszystkie jedenaście. Mruga pierwszy i gratuluje. Trenował od wieków.",
          "Przy siódmym oku robi Ci się zez. Pan Wielkooki współczuje i podaje krople.",
        ),
        pomysl(
          "w",
          "Zrób mu badanie wzroku",
          "„Pierwsza litera?” „Smok!” Dobierasz szkła z dna słoików. Wygląda bardzo mądrze.",
          "Czyta tablicę od tyłu i wychodzi z tego zaklęcie. Schody zamieniają się w zjeżdżalnię.",
        ),
        pomysl(
          "a",
          "Zrób mu sok z marchewki",
          "Jedenaście łyków i świat jest ostry. Rozpoznaje Was i macha rzęsami. Wieje, ale miło.",
          "Sok wylewa się na schody. Zjeżdżacie po nim aż na sam dół. Marchewka pomaga na wszystko.",
        ),
      ],
      rozmowa: rozmowa(
        "Pan Wielkooki",
        "Kto idzie? Widzę dwadzieścia dwie sowy!",
        odpowiedz("w", "Śliczne rzęsy", "Wszystkie własne! Czesanie zajmuje mi pół dnia."),
        odpowiedz("o", "Zgadza się, cały oddział", "Ojej. A ja w kapciach! Proszę dać mi chwilę."),
        odpowiedz("a", "Marchewki?", "Sowa mi to mówiła. Albo wieszak. Nie widziałem dokładnie."),
      ),
      glos: glos("Sowa Czarodziej", "Napisałam mu receptę. Oddał, bo nie mógł przeczytać."),
    },
    {
      id: "galareta",
      tytul: "Galaretowy Sześcian",
      zajawka: "Coś różowego sprząta korytarz. Razem z gośćmi.",
      tekst:
        "Korytarzem sunie wielki truskawkowy sześcian z galaretki. Sprząta loch. W środku widać miecz, czapkę i zdziwioną łyżkę.",
      pomysly: [
        pomysl(
          "s",
          "Przepchnij się na wylot",
          "Plum! Wychodzisz po drugiej stronie z mieczem, łyżką i lśniącymi piórami.",
          "Utykasz w połowie. Sześcian wiezie Cię przez cały korytarz i wysadza przy schodach. Miła obsługa.",
        ),
        pomysl(
          "o",
          "Odbij się od niego",
          "Boing! Nad sześcianem, nad żyrandolem i prosto przed drzwi. Sędziowie dają dziesięć.",
          "Boing, boing, plum. Lądujesz w tej samej czapce, którą ktoś zgubił przed laty. Pasuje!",
        ),
        pomysl(
          "w",
          "Pochwal porządek",
          "Sześcian drży ze wzruszenia. Od stu lat nikt nie zauważył podłogi. Robi Wam przejście w środku.",
          "Sześcian z dumy sprząta jeszcze raz, od początku. Macie kwadrans i bardzo śliską drogę.",
        ),
        pomysl(
          "a",
          "Zjedz go łyżką",
          "Zostaje kwadrat na podłodze i mały sześcianik. Sześcianik macha. Odrośnie do niedzieli.",
          "Przy trzecim kilogramie robi Ci się różowo. Ale tunel wyjedzony jest akurat na drużynę.",
        ),
      ],
      rozmowa: rozmowa(
        "Sześcian",
        "Bul. Bul-bul? (Proszę wytrzeć nogi.)",
        odpowiedz("w", "Lśni tu jak w pałacu", "Buuul! (Fugi szorowałem osobiście.)"),
        odpowiedz("s", "Odsunę Ci szafkę", "Bul! (Tam jest kurz z zeszłego wieku. Dziękuję!)"),
        odpowiedz("a", "Jaki to smak?", "Bul. (Truskawka. A w środę agrest.)"),
      ),
      glos: niekciej("sześcian zjadł jego koc. Koc wrócił czysty. Obaj są zadowoleni."),
    },
    {
      id: "smoczek",
      tytul: "Smok bez Smoczka",
      tekst:
        "Na górze monet siedzi smok wielkości kota i ryczy na całe miasto. Smoczek leży pod górą. Wystaje tylko kółeczko.",
      pomysly: [
        pomysl(
          "s",
          "Odkop smoczek spod monet",
          "Rękawy w górę, monety w bok. Cmok! Cisza. Słychać, jak całe miasto zasypia.",
          "Góra się obsuwa, a smok zjeżdża z niej jak na sankach. „JESZCZE!” O smoczku zapomina.",
        ),
        pomysl(
          "o",
          "Zarycz razem z nim",
          "Ryczycie w duecie. Smok słucha, chichocze i łapie czkawkę. Zamiast ognia lecą bąbelki.",
          "Smok bije Ci brawo i pokazuje, jak się ryczy z brzucha. Płacz mija przy trzeciej lekcji.",
        ),
        pomysl(
          "w",
          "Zaśpiewaj mu kołysankę",
          "Zasypia w pół refrenu, z ogonkiem w pyszczku. Kto by pomyślał, że ogonek wystarczy.",
          "Mylisz słowa: „a-a-a, smoki dwa”. Smok prosi, żeby poznać tego drugiego. Już nie płacze.",
        ),
        pomysl(
          "a",
          "Upiecz pianki na jego ogniu",
          "Płacz, pianka. Płacz, pianka. Przy piątej smok płacze już tylko, żeby się upiekło.",
          "Pianka zwęglona, smok zdziwiony. Potem próbuje i mówi swoje pierwsze słowo: „jeście”.",
        ),
      ],
      rozmowa: rozmowa(
        "Mały smok",
        "BUUUU! Fmocek! Gdzie fmocek?!",
        odpowiedz("w", "Kto tu ma śliczne łuski?", "Ja? …Ja mam. Ale fmocka nie mam. BUUU!"),
        odpowiedz("o", "Smoki nie płaczą", "Płacą! Mama płaciła na filmie o rycezu!"),
        odpowiedz("a", "A ciasteczko?", "Ciaftecko? Chlip. Z ftelkami? …To ciaftecko i fmocek."),
      ),
      glos: glos("Sowa Alchemik", "Zbiorę trochę dymu do słoika. Pachnie jak karmel i bunt."),
    },
  ],
  konce: [
    "Smoczka nie ma, ale smok śpi z Waszą rękawiczką w pyszczku. Miasto też śpi. Rękawiczki proszę nie szukać.",
    "Smok śpi z jednym okiem otwartym. To i tak więcej snu, niż miała Dolna Wieczerza przez cały tydzień.",
    "Smoczek trochę się przypalił, ale smok mówi, że teraz smakuje lepiej. Ja też próbowałam. Potwierdzam.",
    "Cmok, cmok i cisza. Dolna Wieczerza robi święto. Smok jest gościem honorowym i zapala wszystkie świeczki na torcie!",
  ],
});
