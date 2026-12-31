// Event „Krytyczne Hu-hu” — teksty przygody. Zew Kapciulhu: mgła, kapelusze i ktoś ogromny, kto zgubił kapeć.
// Rzut: k100 z dwiema kostkami dziesiątek. Zasady kostek są w ../zasady.js, budowa sceny w budowa.js.
import { bohater, glos, niekciej, odpowiedz, pomysl, przygoda, rozmowa, zart } from "./budowa.js";

export const KAPCIULHU = przygoda({
  gosc: "babcia",
  zasada: "Dwie kostki dziesiątek i jedna jedności. Liczy się mniejszy wynik i ma zmieścić się w progu.",
  wstep:
    "Miasteczko Mokry Kołek, mgła i rok, w którym modne są kapelusze. Na dnie jeziora śpi Coś Ogromnego. Zgubiło kapeć. Marznie mu stopa, więc się wierci i zalewa piwnice.",
  powitanie: {
    kto: "Babcia Uszatka",
    tekst: "Ja tu tylko z robótką, kochani. Robię skarpetę. Na razie ma cztery metry.",
    odpowiedzi: [
      zart("Dla kogo taka duża?", "Dla kogoś, kto marznie, kochanie. Proszę potrzymać kłębek."),
      zart("Nie boi się Babcia?", "Mam siedemnaścioro wnucząt. Mnie już nic nie zaskoczy."),
      zart("Ładna mgła", "Gęsta. Rano kroiłam ją do herbaty."),
    ],
  },
  krytyk: "Pięć albo mniej! Przedwieczni notują i kiwają mackami.",
  bohaterowie: [
    bohater(
      "detektyw",
      "Detektyw z Lupą",
      "Znajdzie wszystko oprócz własnych kluczy.",
      [2, 4, 3, 3],
      ["To oczywiste!", "Patrzy przez lupę i mówi: „To oczywiste”. Nikt nie wie co, ale kłopot się przyznaje."],
    ),
    bohater(
      "bibliotekarz",
      "Nocny Bibliotekarz",
      "Szepcze tak groźnie, że książki wracają same.",
      [1, 3, 5, 3],
      ["Ciii!", "Jedno „ciii!” i milknie wszystko: mgła, jezioro i kłopot. Kłopot oddaje nawet książkę."],
    ),
    bohater(
      "reporterka",
      "Reporterka Kuriera Mglistego",
      "Najpierw robi zdjęcie, potem pyta, co to było.",
      [2, 5, 3, 2],
      ["Błysk!", "Pstryk, błysk! Kłopot poprawia fryzurę i prosi o odbitkę. Dacie, jak Was przepuści."],
    ),
    bohater(
      "marynarz",
      "Marynarz Lądowy",
      "Ma chorobę morską. Dlatego pływa po parku.",
      [5, 3, 2, 2],
      ["Węzeł babciny", "Wiąże kłopot na kokardkę. Kłopot ogląda się w lustrze i mówi, że mu ładnie."],
    ),
    bohater(
      "profesor",
      "Profesor od Zawijasów",
      "Czyta pismo sprzed potopu. Swojego nie umie.",
      [1, 4, 2, 5],
      ["Wykład z zawijasów", "Zaczyna wykład. Po trzech slajdach kłopot śpi z głową na ławce i mruczy przypisy."],
    ),
    bohater(
      "medium",
      "Medium na Pół Etatu",
      "Rozmawia z duchami od ósmej do dwunastej.",
      [3, 2, 4, 3],
      ["Telefon zza zasłony", "Dzwoni prababcia kłopotu. Ma z nim do pogadania. Wy możecie już iść."],
    ),
  ],
  sceny: [
    {
      id: "ksiega",
      tytul: "Księga, Która Mlaska",
      tekst:
        "W antykwariacie leży stara księga. Mlaska, ma zakładkę w kształcie macki i wie, gdzie jest kapeć. Nie lubi, gdy się ją czyta bez pytania.",
      pomysly: [
        pomysl(
          "s",
          "Otwórz ją na siłę",
          "Trzask! Rozdział siódmy: „Kapcie i okolice”. Księga burczy, ale zaznacza Wam stronę.",
          "Księga otwiera się i kicha kurzem. Na Twoim skrzydle odbija się mapa. Lustrzana, ale mapa.",
        ),
        pomysl(
          "o",
          "Przeczytaj zaklęcie na głos",
          "„Ia! Ia! Kapeć w dom!” Ściana mruga i pokazuje strzałkę. Bardzo grzeczne zaklęcie.",
          "To był przepis na zupę rybną. Coś w kącie mówi „mniam” i pokazuje Wam drogę do portu.",
        ),
        pomysl(
          "w",
          "Poczytaj jej bajkę",
          "Odwrotnie, ale działa. Księga wzdycha i sama przewraca kartki do dobrego rozdziału.",
          "Zasypia na „dawno, dawno temu”. Mówi przez sen. Same adresy, w tym ten właściwy.",
        ),
        pomysl(
          "a",
          "Podaj jej herbatnika",
          "Chrup. Okruszki układają się w napis: „W JEZIORZE”. Prosi o drugiego. Wypada „OD ŁOTRA”.",
          "Zjada herbatnika, pudełko i Twój ołówek. Potem ołówkiem rysuje Wam plan. Uczciwie.",
        ),
      ],
      rozmowa: rozmowa(
        "Księga",
        "Mlask. Kto mnie rusza zimnymi piórami?",
        odpowiedz("w", "Przepraszam, ogrzeję", "Mlaaask. Od czterystu lat nikt nie chuchnął. Miło."),
        odpowiedz("a", "Herbatnika?", "Mlask? Z masłem? Rozdział siódmy już się robi."),
        odpowiedz("o", "Gadaj, gdzie kapeć!", "Ho, ho! Z charakterem. Podpowiem: jest mokry."),
      ),
      glos: glos("Babcia Uszatka", "Ja takie książki zawijam w ściereczkę. Od razu grzeczniejsze."),
    },
    {
      id: "latarnia",
      tytul: "Latarnia na Opak",
      zajawka: "Zamiast świecić, ciemni. W środku ktoś chrapie.",
      tekst:
        "Latarnia w porcie zamiast świecić, robi ciemność. Latarnik przykręcił żarówkę odwrotnie, a schody idą tylko w dół. Nawet do góry.",
      pomysly: [
        pomysl(
          "s",
          "Obróć całą latarnię",
          "Chrup! Teraz ciemność świeci w piwnicę, a piwnica w morze. Statki klaszczą syrenami.",
          "Obracasz się Ty. Świat staje na głowie, więc schody wreszcie idą w górę. Też sposób.",
        ),
        pomysl(
          "o",
          "Wejdź po schodach tyłem",
          "Skoro prowadzą w dół, idziesz pod prąd. Na górze latarnik bije brawo. Też tyłem.",
          "Schodzisz tak długo, aż wychodzisz oknem na dach. Nikt nie pyta. Latarnia też nie.",
        ),
        pomysl(
          "w",
          "Uspokój ciemność",
          "Mówisz jej, że każda ciemność się czasem boi. Ciemność chlipie i zwija się w kłębek jak kot.",
          "Ciemność prosi, żeby zostawić jej lampkę. Zostawiasz. Teraz widać wszystko. Ups, w porządku.",
        ),
        pomysl(
          "a",
          "Zjedz z latarnikiem śledzia",
          "Przy trzecim śledziu latarnik przypomina sobie, gdzie widział kapeć. Dryfował na wschód. Miał żagiel.",
          "Śledź mruga i mówi „wschód”. Nikt go nie pytał, ale to dobra wskazówka.",
        ),
      ],
      rozmowa: rozmowa(
        "Latarnik",
        "Kto tam świeci? Tu się nie świeci, to latarnia!",
        odpowiedz("w", "Dobry wieczór, Kapitanie", "Kapitanie! Słyszysz, Mewo? Mam awans!"),
        odpowiedz(
          "o",
          "Za ciemno tu nawet na strach",
          "Ha! Mówiłem to żonie. Żona siedzi teraz w kuchni, bo tam jest lampka.",
        ),
        odpowiedz("s", "Podać Panu drabinę?", "Tylko ostrożnie. Ta drabina też idzie w dół."),
      ),
      glos: glos("Sowa Duszkołap", "To nie duch. Duchy wkręcają żarówki dobrze."),
    },
    {
      id: "orkiestra",
      tytul: "Kapela Rybie Oko",
      zajawka: "W porcie grają. Na płetwach i bez nut.",
      tekst:
        "W tawernie Pod Mokrym gra Kapela Rybie Oko. Mają łuski, fraki i smutek, bo nikt nie tańczy. A oni wiedzą, gdzie śpi Coś.",
      pomysly: [
        pomysl(
          "s",
          "Zatańcz z kontrabasem",
          "Kontrabas prowadzi. Na koniec pada Ci w objęcia, a sala wyje z zachwytu. To syreny.",
          "Kontrabas depcze Ci po palcach. Ryby biją brawo płetwami, więc mokro jest wszędzie. Dobry znak.",
        ),
        pomysl(
          "o",
          "Wskocz na scenę i śpiewaj",
          "Śpiewasz „bul, bul, bul”. To ich hymn! Kapela odprowadza Was z trąbką aż do pomostu.",
          "Zapominasz słów, a ryby słów nie znają. Nikt nic nie zauważył. Bis!",
        ),
        pomysl(
          "w",
          "Poproś ośmiornicę do tańca",
          "Osiem kroków naraz. Kłania się i zapisuje Ci adres na serwetce. Swój i Czegoś.",
          "Gubisz się przy szóstym ramieniu. Ona się śmieje i prowadzi Was do wyjścia od strony jeziora.",
        ),
        pomysl(
          "a",
          "Zamów im wodę z cytryną",
          "Kapela rozpływa się ze szczęścia. Dosłownie. Kałuża pokazuje strzałką na jezioro.",
          "To była cytryna z wodą. Ryby się krzywią i grają szybciej. Pierwszy raz ktoś tańczy: Wy.",
        ),
      ],
      rozmowa: rozmowa(
        "Dyrygent Karp",
        "Raz, dwa, trzy… Wy na przesłuchanie czy na zupę?",
        odpowiedz("w", "Na koncert, Maestro", "Publiczność! Chłopaki, prostujemy płetwy! PUBLICZNOŚĆ!"),
        odpowiedz("o", "Gram na tamburynie", "Poprzedni tamburyn odpłynął. Miejsce wolne. Proszę nie zjeść."),
        odpowiedz("a", "A jaka zupa?", "Pomidorowa. Rybnej tu nie podajemy, to by było niezręczne."),
      ),
      glos: niekciej("jedyny słuchacz, który nie wyszedł przed końcem. Kapela wzruszona."),
    },
    {
      id: "kolko",
      tytul: "Kółko w Kapturach",
      zajawka: "Zakapturzeni szepczą. I liczą oczka.",
      tekst:
        "W piwnicy ratusza siedzą zakapturzone postacie i mruczą. Złowrogi krąg? Nie. Kółko szydełkowe. Pomylili wzory i przywołali mgłę.",
      pomysly: [
        pomysl(
          "s",
          "Rozplącz wielki supeł",
          "Ciągniesz raz a dobrze. Supeł puszcza, mgła też. Wszyscy dostają po szaliku.",
          "Teraz supeł jest większy i siedzisz w środku. Krąg uznaje Cię za poncho. Najładniejsze w tym roku.",
        ),
        pomysl(
          "o",
          "Załóż kaptur i dołącz",
          "„Oczko prawe, oczko lewe, oczko, które na Was patrzy.” Znasz to! Wskazują Wam tajne przejście.",
          "Kaptur jest na kubek. Śmieją się tak, że gubią oczka i puszczają Was bez pytania.",
        ),
        pomysl(
          "w",
          "Pochwal wzór w macki",
          "Rumienią się pod kapturami. Mistrzyni daje Wam klucz i podkładkę pod gorące.",
          "To miały być kwiatki. Zapada cisza. Potem wszyscy przyznają, że macki są jednak ładniejsze.",
        ),
        pomysl(
          "a",
          "Przynieś im drożdżówki",
          "Krąg się rozpada na małe kółka z kawą. Nikt nie pilnuje mgły, więc idzie do domu.",
          "Lukier skleja włóczkę. Powstaje lina, po której schodzicie prosto nad jezioro.",
        ),
      ],
      rozmowa: rozmowa(
        "Mistrzyni Kółka",
        "Kto zakłóca Krąg w trakcie rzędu siedemdziesiątego?",
        odpowiedz("w", "Śliczny ścieg", "Ryżowy! Nikt nie rozpoznaje ryżowego! Siadaj, siadaj."),
        odpowiedz("o", "To kółko czy zło?", "Kółko. Zło jest w czwartki, wynajmują od nas salę."),
        odpowiedz("s", "Potrzymam kłębek", "Dwa. I łokcie wyżej. O, idealny wieszak."),
      ),
      glos: glos("Babcia Uszatka", "Ta w fioletowym to Krysia. Zawsze gubi oczko i przywołuje byle co."),
    },
    {
      id: "spizarnia",
      tytul: "Spiżarnia bez Kątów",
      zajawka: "W środku większa niż dom. Kompot na suficie.",
      tekst:
        "Za małymi drzwiczkami jest spiżarnia większa niż całe miasteczko. Półki idą w bok, kompot stoi na suficie, a mapa jest w słoiku.",
      pomysly: [
        pomysl(
          "s",
          "Przytrzymaj podłogę",
          "Podłoga daje za wygraną i zostaje podłogą. Słoik z mapą spada Ci prosto w skrzydła.",
          "Podłoga zostaje sufitem, a Ty spadasz do góry. Akurat obok kompotu z mapą. Pyszny.",
        ),
        pomysl(
          "o",
          "Idź tam, gdzie się nie da",
          "Skręcasz w lewo trzy razy i jesteś w środę. W środę mapa leży na wierzchu.",
          "Spotykasz siebie. Drugie Ty zna drogę i jest bardzo miłe. Rozstajecie się w przyjaźni.",
        ),
        pomysl(
          "w",
          "Zapytaj ogórki o drogę",
          "Ogórki są z domu Euklidesa. Stoją prosto i pokazują prosto. Mapa jest przy koperku.",
          "Ogórki się krzywią. Ale jak się krzywią, to wszystkie w jedną stronę. Tam!",
        ),
        pomysl(
          "a",
          "Pij kompot, aż zobaczysz dno",
          "Na dnie słoika jest mapa, a na dnie mapy jeszcze jeden kompot. Rozumiesz już wszystko.",
          "Dno słoika okazuje się drzwiami. Wypadacie nad jeziorem. Trochę się lepicie.",
        ),
      ],
      rozmowa: rozmowa(
        "Ciocia Halinka",
        "Wycierać nogi! Obie strony! I sufit też!",
        odpowiedz("w", "Pachnie jak u babci", "Bo to po babci! Po wszystkich babciach naraz."),
        odpowiedz("a", "Można kompotu?", "Można. Tylko proszę nie patrzeć w głąb. Kompot patrzy też."),
        odpowiedz("s", "Poprawię tę półkę", "Która? Ta z wczoraj czy ta z jutra? Najlepiej obie."),
      ),
      glos: glos("Sowiedźmin", "Hu. Mój plecak też tak działa. Dlatego nigdy nie mam ołówka."),
    },
    {
      id: "przedwieczny",
      tytul: "Kapciulhu",
      tekst:
        "Z jeziora wystaje Kapciulhu: góra macek w szlafmycy. Śpi. Jedna stopa jest w kapciu, druga goła i zimna. Kapeć macie. Teraz po cichu.",
      pomysly: [
        pomysl(
          "s",
          "Naciągnij kapeć na stopę",
          "Hop, siup, i jest! Wszystkie macki rozluźniają się naraz. Jezioro wzdycha i robi się ciepłe.",
          "Kapeć wchodzi do połowy. Kapciulhu przez sen podciąga resztę sam. Zdolny Przedwieczny.",
        ),
        pomysl(
          "o",
          "Zanuć mu zaklęcie na dobranoc",
          "„Kapciulhu fśpij, fśpij”. Chrapnięcie burzy fryzury aż po ratusz, ale piwnice są suche.",
          "Otwiera jedno oko. Wielkie jak rynek. „Jeszcze pięć eonów”, mówi i odwraca się na bok.",
        ),
        pomysl(
          "w",
          "Połaskocz go piórkiem",
          "Palce się prostują, kapeć wskakuje. Chichot słychać w trzech wymiarach.",
          "Chichocze, aż robi się fala. Fala zakłada mu kapeć, a Was odnosi na brzeg. Dziękujemy, falo.",
        ),
        pomysl(
          "a",
          "Podaj kakao w wannie",
          "Siorb! Pół jeziora kakao i pianka na mackach. Stopa sama szuka kapcia.",
          "Kakao wypija mgła. Mgła gęstnieje, słodnieje i otula stopę jak kocyk. Też dobrze.",
        ),
      ],
      rozmowa: rozmowa(
        "Kapciulhu",
        "Fhtaaa… ziew… fśśś… stópka… zimna…",
        odpowiedz("w", "Już grzejemy", "Fśśś… dobre… malutkie… sówki…"),
        odpowiedz("s", "Podnieś nóżkę", "Fhta… hop… (Woda w całym jeziorze opada o metr.)"),
        odpowiedz("a", "Kakao za chwilę", "Fhta? Z… pianką…? Fśśś…"),
      ),
      glos: glos("Babcia Uszatka", "No i proszę. Każde dziecko śpi, jak ma ciepłe nóżki. Nawet takie z mackami."),
    },
  ],
  konce: [
    "Kapeć pływa po jeziorze jak łódka, a stopę grzeje mu skarpeta Babci Uszatki. Cztery metry w sam raz.",
    "Kapeć jest na mackach zamiast na stopie. Kapciulhu wygląda na zadowolonego. Kto by mu zwracał uwagę.",
    "Kapeć siedzi, piwnice prawie suche. Resztę wypiłam. Miała posmak wieczności i ogórków.",
    "Oba kapcie na miejscu! Jezioro gładkie jak lustro, a Mokry Kołek śpi. Na dnie ktoś mruczy przez sen: „dziękufhtagn”.",
  ],
});
