// Event „Krytyczne Hu-hu” — teksty przygody. Młotek Fantasy: miasto Miednicheim, szczuroludzie, których nie ma, i serowy księżyc.
// Rzut: k100 pod próg, cyfry można zamienić. Zasady kostek są w ../zasady.js, budowa sceny w budowa.js.
import { bohater, glos, niekciej, odpowiedz, pomysl, przygoda, rozmowa, zart } from "./budowa.js";

export const MLOTEK = przygoda({
  gosc: "czarodziej",
  zasada:
    "Różowa k10 to dziesiątki, niebieska to jedności. Ma wypaść próg albo mniej. Raz na rzut możesz zamienić kostki miejscami. Dublet to Furia Miednicy.",
  wstep:
    "Stare Cesarstwo, miasto Miednicheim. Świat jest ponury, mokry i niebezpiecznie przytulny. Ktoś chce zjeść zielony księżyc. Podobno jest z sera. Sprawdzałam: jest.",
  powitanie: {
    kto: "Sowa Czarodziej",
    tekst: "Kózka zjadła rozdział o magii? To będę czarować na wyczucie. Proszę odsunąć zasłony.",
    odpowiedzi: [
      zart("Co złego może się stać?", "Ostatnio dywan zmienił się w kurę. Do dziś znosi frędzle."),
      zart("Umiesz coś bezpiecznego?", "Umiem bardzo dobrze nie czarować. Ale to nudne."),
      zart("Idziemy pod stół", "Rozsądnie. Siedzi tam poprzednie zaklęcie. Jest miłe."),
    ],
  },
  krytyk: "Dublet! Furia Miednicy! Wszyscy uderzają łyżkami w garnki.",
  losowani: true,
  bohaterowie: [
    bohater(
      "szczurolap",
      "Szczurołap z pieskiem",
      "Piesek jest mały, ale zawzięty.",
      [2, 4, 3, 3],
      ["Piesek, bierz!", "Piesek szczeka raz. Kłopot robi się malutki i przeprasza pieska."],
    ),
    bohater(
      "pogromca",
      "Pogromca Trolli na emeryturze",
      "Trolle przysyłają mu kartki na święta.",
      [5, 4, 1, 2],
      ["Opowieść o kolanie", "Zaczyna opowiadać o swoim kolanie. Po kwadransie wszyscy zgadzają się na wszystko."],
    ),
    bohater(
      "rzepa",
      "Sprzedawczyni Rzepy",
      "Ma rzepę na każdą okazję. Na tę też.",
      [2, 1, 4, 5],
      [
        "Rzepa na czarną godzinę",
        "Sięga na samo dno koszyka. Ta rzepa czekała na czarną godzinę. Godzina właśnie minęła.",
      ],
    ),
    bohater(
      "bosy",
      "Bosy Kucharz",
      "Mały, bosy i zawsze ma przy sobie rondel.",
      [2, 2, 3, 5],
      ["Drugie śniadanie", "Rozkłada obrus. Kłopot siada, je i po kompocie nie pamięta, o co mu chodziło."],
    ),
    bohater(
      "uczennica",
      "Uczennica Magii Ognia",
      "Najlepiej umie zaklęcie „przepraszam”.",
      [1, 5, 4, 2],
      ["Zaklęcie „przepraszam”", "Pstryk, błysk, dym. Kłopotu nie ma, brwi też nie. „Przepraszam!”"],
    ),
    bohater(
      "rycerz",
      "Rycerz na Koziołku",
      "Koziołek pochodzi z lepszej rodziny niż on.",
      [4, 4, 3, 1],
      ["Szarża na koziołku", "Koziołek rusza, rycerz krzyczy. Nikt nie wie, kto kieruje, ale przejazd jest wolny."],
    ),
  ],
  sceny: [
    {
      id: "karczma",
      tytul: "Karczma Pod Zezowatym Gryfem",
      tekst:
        "Karczmarz wie, kto zamówił u kowala łyżkę wielką jak łódka. Najpierw jednak każe zjeść gulasz. Gulasz patrzy.",
      pomysly: [
        pomysl(
          "s",
          "Siłuj się z karczmarzem na skrzydła",
          "Wygrywasz i od razu przepraszasz. Karczmarz pokazuje klapę w podłodze.",
          "Przegrywasz tak, że robi się dziura w podłodze. Pod nią są kanały. Idealnie.",
        ),
        pomysl(
          "o",
          "Powiedz, że gulasz jest zimny",
          "W karczmie zapada cisza. Karczmarz próbuje, blednie i z wrażenia mówi wszystko.",
          "Gulasz się obraża i wychodzi. Karczmarz goni go z chochlą i zostawia otwarte zejście do kanałów.",
        ),
        pomysl(
          "w",
          "Zaśpiewaj o rzepie",
          "Płacze cała karczma, łącznie z rzepą. Karczmarz szepcze: szukajcie w kanałach.",
          "Fałszujesz tak, że karczmarz zdradza tajemnicę, byle była cisza.",
        ),
        pomysl(
          "a",
          "Zjedz gulasz",
          "Gulasz mówi „smacznego” i nie stawia oporu. Karczmarz jest pod wrażeniem i mówi wszystko.",
          "Wygrywa gulasz. Karczmarz z litości pokazuje zejście do kanałów.",
        ),
      ],
      rozmowa: rozmowa(
        "Karczmarz",
        "Gulasz czy gulasz? Mamy też gulasz.",
        odpowiedz("a", "Gulasz i dokładkę", "Słyszał pan, panie Gulaszu? Ktoś prosi o dokładkę!"),
        odpowiedz("o", "Dlaczego on na mnie patrzy?", "Bo ładnie wyglądasz. Zwykle patrzy w okno."),
        odpowiedz("w", "Piękny gryf na szyldzie", "To portret teściowej. Ale przekażę, ucieszy się."),
      ),
      glos: glos("Sowiedźmin", "Hu. Gulasz, który patrzy, to osobne zlecenie."),
    },
    {
      id: "kanaly",
      tytul: "Kanały",
      zajawka: "Nikogo tam nie ma. Nikt prosi o ciszę.",
      tekst: "Na ścianie wisi tabliczka: TU NIE MA SZCZUROLUDZI. Farba jest świeża, a obok suszą się małe skarpetki.",
      pomysly: [
        pomysl(
          "s",
          "Przesuń ścianę",
          "Za ścianą trwają czyjeś urodziny. Udajecie, że nic nie widać. Dostajecie po kawałku tortu.",
          "To ściana przesuwa Ciebie. Akurat tam, gdzie trzeba.",
        ),
        pomysl(
          "o",
          "Zapytaj, czy na pewno ich nie ma",
          "„Na pewno!”, odpowiada dwanaście głosów i pokazuje Wam drogę. Nie istnieją bardzo uprzejmie.",
          "„Nikogo nie ma, przerwa”, mówi ciemność. Czekacie. Ciemność częstuje herbatą.",
        ),
        pomysl(
          "w",
          "Zostaw ser i karteczkę",
          "Ser znika. Na karteczce ktoś dopisał: „dziękujemy, nie istniejemy, w lewo”.",
          "Ser znika, karteczka też. Po chwili wraca z poprawioną ortografią i strzałką.",
        ),
        pomysl(
          "a",
          "Podziel się serem z ciemnością",
          "Ciemność mlaska dwunastoma pyszczkami i podświetla Wam przejście.",
          "Zjadasz ser ze strachu. Ciemność wzdycha z zawodu dwanaście razy, ale rysuje Wam strzałkę.",
        ),
      ],
      rozmowa: rozmowa(
        "Nikt",
        "Halo? Nikogo tu nie ma. Kto pyta?",
        odpowiedz("w", "Też nikt. Miło nam", "O, dalsza rodzina! Proszę wejść, tylko nogi wytrzeć."),
        odpowiedz("o", "To czyj to ogon?", "Jaki ogon? To sznurek. Od firanki. Proszę nie ciągnąć."),
        odpowiedz("a", "Szkoda, mamy ser", "Nikt się bardzo ucieszył. Nikt prosi o żółty."),
      ),
      glos: niekciej("siada w kanale i woda zawraca, bo jej też się odechciało."),
    },
    {
      id: "most",
      tytul: "Most z Trollem",
      zajawka: "Most jest. Troll też. Oba skrzypią.",
      tekst: "Pod mostem mieszka Troll. Myto pobiera w zagadkach, ale zapomniał odpowiedzi i bardzo się wstydzi.",
      pomysly: [
        pomysl(
          "s",
          "Podeprzyj skrzypiący most",
          "Most cichnie pierwszy raz od pradziadka. Troll wręcza Ci klucz do mostu. Drzwi nie ma, ale klucz ładny.",
          "Most siada na Tobie. Troll zdejmuje go jedną łapą i sam Was przenosi, po kolei.",
        ),
        pomysl(
          "o",
          "Zadaj zagadkę Trollowi",
          "„Co ma cztery nogi i beczy?” „JA, JAK SIĘ WZRUSZĘ!” Nie, ale przepuszcza Was ze śmiechem.",
          "Troll zgaduje od razu. Trzy zagadki naprzód. Z dumy zapomina o mycie.",
        ),
        pomysl(
          "w",
          "Podpowiedz mu szeptem",
          "Troll powtarza głośno: „Księżyc!”. Most klaszcze klepkami. Macie darmowe przejście do końca świata.",
          "Podpowiadasz „rzepa”. To nigdy nie jest rzepa. Troll i tak się cieszy, bo lubi rzepę.",
        ),
        pomysl(
          "a",
          "Zaproś go na podwieczorek",
          "Troll przynosi stolik i filiżanki. Miał je od lat, tylko nikt nie przychodził.",
          "Zjada podwieczorek, koszyk i barierkę. Za barierkę przeprasza. Przejście zrobiło się szersze.",
        ),
      ],
      rozmowa: rozmowa(
        "Troll",
        "STAĆ! Zagadka! Co to jest: małe, czerwone i… i… zaraz.",
        odpowiedz("w", "Nie spiesz się", "Dziękuję. Zwykle krzyczą, a wtedy zapominam jeszcze bardziej."),
        odpowiedz("a", "Barszcz?", "BARSZCZ? …Może i barszcz. Zapiszę sobie barszcz."),
        odpowiedz("s", "Pomóc trzymać most?", "Trzymam go, żeby nie uciekł. We dwoje będzie raźniej."),
      ),
      glos: glos("Sowiedźmin", "Hu. Trolla spod mostu się nie przegania. Trolla zaprasza się na święta."),
    },
    {
      id: "targ",
      tytul: "Proces Kury",
      zajawka: "Targ, śledzie i sprawa o czary.",
      tekst:
        "Na targu sądzą kurę o czary, bo zniosła jajko w kształcie gwiazdki. Sędzia czeka, aż ktoś powie coś mądrego.",
      pomysly: [
        pomysl(
          "s",
          "Postaw kurę na wadze z rzepą",
          "Waży tyle co rzepa, więc jest warzywem. Warzyw się nie sądzi. Sprawa umorzona.",
          "Waga pęka, a sędzia wpada do śledzi. Zza śledzi ogłasza przerwę. Kura wychodzi z Wami.",
        ),
        pomysl(
          "o",
          "Przyznaj się za kurę",
          "„To moje jajko!” Sąd żąda dowodu. Kura podkłada Ci drugie. Uniewinnienie i owacja.",
          "Dostajesz karę: pogłaskać kurę przy świadkach. Surowo, ale sprawiedliwie.",
        ),
        pomysl(
          "w",
          "Wygłoś mowę o drobiu",
          "Przy „kto z nas nie gdakał?” szlocha cały rynek. Kura dostaje medal i rentę w ziarnie.",
          "Mylisz kurę z kaczką. Kaczka też jest na sali. Wstaje, kłania się i proces się rozłazi.",
        ),
        pomysl(
          "a",
          "Zjedz dowód",
          "Jajecznica z gwiazdki smakuje jak zwykła. Nie ma dowodu, nie ma czarów.",
          "Jajko pęka, zanim otworzysz dziób. Gwiazdkowe pisklę mówi „pip” i sąd się rozpływa.",
        ),
      ],
      rozmowa: rozmowa(
        "Sędzia",
        "Czy oskarżona kura ma coś na swoją obronę?",
        odpowiedz("w", "Ko-ko. Tłumaczę: niewinna", "Płynnie po kurzemu! Proszę zapisać: ko-ko."),
        odpowiedz("o", "A czy sąd umie znieść jajko?", "Sąd… próbował. W młodości. Proszę tego nie zapisywać."),
        odpowiedz("s", "Potrzymam jej skrzydełko", "Wsparcie moralne dopuszczone. Proszę trzymać delikatnie."),
      ),
      glos: glos("Sowa Czarodziej", "To ja zaczarowałam to jajko. Celowałam w śledzia. Cicho sza."),
    },
    {
      id: "mlyn",
      tytul: "Młyn Chochlików",
      zajawka: "Wiatru nie ma, a młyn miele. Ktoś chichocze.",
      tekst:
        "W młynie chochliki robią z mąki śnieg. W środku lata. Bez czapki nikogo nie wpuszczą, a droga biegnie przez środek.",
      pomysly: [
        pomysl(
          "s",
          "Zatrzymaj skrzydła młyna",
          "Trzymasz jedno, reszta czeka grzecznie. Chochliki wypadają z rozpędu prosto w siano.",
          "Skrzydło bierze Cię na karuzelę. Po piątym kółku wysiadasz po właściwej stronie rzeki.",
        ),
        pomysl(
          "o",
          "Wskocz w mąkę",
          "PUF! Wychodzisz na biało i mówisz „Buuu”. Chochliki oddają klucz i proszą o drugie „Buuu”.",
          "PUF! Kichacie tak, że młyn ma wolne do piątku. Młynarz dziękuje i pokazuje skrót.",
        ),
        pomysl(
          "w",
          "Ulep z nimi bałwana",
          "Bałwan z mąki ma nos z rzepy i tytuł burmistrza. Chochliki odprowadzają Was orszakiem.",
          "Bałwan wychodzi podobny do Siwego Proroka. Chochliki pokazują, dokąd poszedł prawdziwy.",
        ),
        pomysl(
          "a",
          "Upiecz z tego placki",
          "Placki znikają w locie. Najedzone chochliki śpią, a młyn mruczy jak kot.",
          "Placki są twarde jak bruk. Chochliki brukują nimi drogę. Prosto do wieży.",
        ),
      ],
      rozmowa: rozmowa(
        "Chochlik",
        "Hi hi! Bez czapki nie ma śniegu, bez śniegu nie ma wejścia!",
        odpowiedz("w", "A pożyczysz czapkę?", "Moja jest z naparstka. Proszę. Do twarzy Ci w naparstku!"),
        odpowiedz("o", "Przecież to ja jestem Zima", "Ooo. Myśleliśmy, że Zima jest wyższa."),
        odpowiedz("a", "Czy to cukier puder?", "Poliż! No poliż! …Mąka. Hi hi hi!"),
      ),
      glos: niekciej("zasypał go śnieg z mąki. Nie odśnieża się. Wygląda na szczęśliwą wydmę."),
    },
    {
      id: "prorok",
      tytul: "Siwy Prorok",
      tekst:
        "Na wieży stoi Siwy Prorok z łyżką większą od siebie. „Zjem księżyc i będzie po księżycu!” Zawiązał już serwetkę.",
      pomysly: [
        pomysl(
          "s",
          "Zakręć całą wieżą",
          "Napierasz na mur i wieża się obraca. Prorok celuje łyżką w zupełnie inną stronę świata.",
          "Wieża stoi, tylko dzwon robi bim-bam. Prorok zatyka uszy i schodzi pogadać.",
        ),
        pomysl(
          "o",
          "Zabierz mu łyżkę",
          "Szast! Prorok zostaje z widelcem. Księżyca nie da się jeść widelcem, sprawdzałam.",
          "Ciągniecie łyżkę, każdy w swoją stronę. Robi się z niej huśtawka. Huśtacie się do świtu.",
        ),
        pomysl(
          "w",
          "Powiedz, że księżyc jest spleśniały",
          "„Zielony, bo spleśniał?” Prorok odkłada łyżkę i myje ręce. Dwa razy.",
          "„Pleśniowy! Mój ulubiony!” Na szczęście księżyc właśnie zachodzi, bo skończył zmianę.",
        ),
        pomysl(
          "a",
          "Zaproponuj mu chleb do sera",
          "Ser bez chleba? Prorok czerwieni się po same uszy i schodzi z Wami na kolację.",
          "Chleba nie macie. Prorok rozumie, że od początku był to zły plan, i prosi o koc.",
        ),
      ],
      rozmowa: rozmowa(
        "Siwy Prorok",
        "Drżyjcie! Dziś serowy koniec świata! Macie może sól?",
        odpowiedz("a", "A krakersy są?", "Czterdzieści lat proroctw i nikt nie wspomniał o krakersach…"),
        odpowiedz("w", "Elegancka serwetka", "Haftowana! Babcia mówiła: na koniec świata ubierz się ładnie."),
        odpowiedz("o", "A co będzie świecić w nocy?", "W nocy? …O tym nie pomyślałem. Co będzie świecić w nocy?!"),
      ),
      glos: glos(
        "Sowa Czarodziej",
        "Rzuciłam zaklęcie na wyczucie. Teraz łyżka mówi po francusku. Przepraszam wszystkich.",
      ),
    },
  ],
  konce: [
    "Nie wyszło nic, ale Prorok śmieje się tak bardzo, że upuszcza łyżkę do kanału. Kanał dziękuje, że jej nie ma.",
    "Prorok ugryzł kawałek i boli go brzuch. Obiecuje, że od jutra dieta. Bez księżyców.",
    "Na księżycu został jeden ślad po łyżce. Mieszkańcy mówią, że wygląda jak uśmiech.",
    "Miednicheim stawia Wam pomnik. Z sera. Rano stoi już sam cokół. Proszę tak na mnie nie patrzeć.",
  ],
});
