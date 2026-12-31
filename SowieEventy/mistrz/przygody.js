// Event „Krytyczne Hu-hu” — cztery przygody przy stole (teksty). Wszystko opowiada Koza Kamerdyner jako Mistrz Gry, w czasie
// teraźniejszym i na „Ty”, więc teksty pasują do każdego gracza. Scena ma trzy pomysły (cecha z S.O.W.A., tekst przycisku,
// wynik udany i nieudany); nieudany rzut też prowadzi dalej. `glos` — ktoś przy stole po scenie; Niekciej zawsze mówi
// tylko „Nie kce mi się”, a `dopisek` to, co zapisuje Mistrz Gry. `konce` — zakończenie według liczby udanych scen (0–3), `gosc` —
// kto siedzi obok Niekcieja. Tytuły przygód są w event.js.
// Nawiązania do znanych gier fabularnych są w pomysłach i żartach; nazwy i teksty są własne.

const pomysl = (cecha, tekst, udany, nieudany) => Object.freeze({ cecha, tekst, udany, nieudany });
const bohater = (id, imie, opis, s, o, w, a, dodatek = {}) =>
  Object.freeze({ id, imie, opis, cechy: Object.freeze({ s, o, w, a }), ...dodatek });
const NIEKCIEJ = "Nie kce mi się.";

export const PRZYGODY = Object.freeze({
  neurosowa: Object.freeze({
    gosc: "cyberpunk",
    zasada:
      "Kostka jest dobra, gdy wypadnie próg albo mniej. Potrzebne są dwie dobre. Punkt wprawy obniża kostkę o 1: stuknij ją.",
    wstep:
      "Maszyny się zbuntowały i parzą tylko bezkofeinową. Rządzi nimi Molokawa. Posterunek Numer 3 i pół zasypia na stojąco. Gramy w kolorze Rdza. Z mlekiem.",
    powitanie: Object.freeze({ kto: "Sowa Cyberpunk", tekst: "Znam ten typ maszyn. Mój był tosterem." }),
    krytyk: "Na kostce jedynka! W tej grze to dobrze. Tak, też się dziwię.",
    bohaterowie: Object.freeze([
      bohater("kurierka", "Kurierka Turbina", "Dowozi wszystko. Czasem nawet pod dobry adres.", 2, 5, 3, 2),
      bohater("monter", "Monter Śrubka", "Naprawi wszystko i zostaną mu trzy części.", 4, 2, 2, 4),
      bohater("treserka", "Treserka Karaluchów", "Ma ich czterdzieści. Każdy ma na imię Zbyszek.", 1, 3, 5, 3),
    ]),
    sceny: Object.freeze([
      Object.freeze({
        id: "opony",
        tytul: "Gang Rdzawych Opon",
        tekst: "Drogę blokuje gang Rdzawych Opon. Mają kolce, ćwieki i jedną oponę na spółkę.",
        pomysly: Object.freeze([
          pomysl(
            "s",
            "Przestaw gang na pobocze",
            "Przenosisz ich razem z oponą. Machają. Na poboczu jest cień, więc są nawet wdzięczni.",
            "Opona ani drgnie. Gang z litości pomaga ją podnieść i tak przejeżdżacie wszyscy.",
          ),
          pomysl(
            "o",
            "Zatrąb i jedź prosto na nich",
            "Trąbisz tak, że opadają im kołpaki. Droga wolna.",
            "Trąbka robi „pii”. Gang śmieje się tak bardzo, że sam zjeżdża do rowu.",
          ),
          pomysl(
            "a",
            "Zaproponuj śniadanie",
            "Smażysz jajecznicę na masce samochodu. Gang płacze i przysięga Ci wierność aż do obiadu.",
            "Zjadasz całe śniadanie, także ich. Nie mają siły Was gonić.",
          ),
        ]),
        glos: Object.freeze({ kto: "Sowiedźmin", tekst: "Hu. Za oponę biorę podwójnie. Zimową policzę osobno." }),
      }),
      Object.freeze({
        id: "robot",
        tytul: "Bar Pod Bezpiecznikiem",
        tekst: "W barze obsługuje robot-kelner. Każdemu, kto się ruszy, wystawia rachunek. Na dwieście stron.",
        pomysly: Object.freeze([
          pomysl(
            "w",
            "Poproś o rosół na zimno, na ciepło",
            "Robot myśli. Myśli. Dymi. Zasypia. Ktoś przykrywa go serwetką.",
            "Robot przynosi dwa rosoły. Oba pyszne. Wychodzicie tyłem i z dokładką.",
          ),
          pomysl(
            "o",
            "Zareklamuj zupę",
            "Robot blednie, na ile blacha pozwala, i wzywa kierownika. Kierownika nie ma od wojny.",
            "Robot spisuje reklamację w trzech egzemplarzach. Zanim skończy pierwszy, jesteście daleko.",
          ),
          pomysl(
            "s",
            "Dokręć mu śrubkę",
            "Dokręcasz robotowi uśmiech. Teraz nalewa za darmo i życzy miłego końca świata.",
            "Coś się odkręca. Robot tańczy walca z lodówką. Lodówka wygląda na szczęśliwą.",
          ),
        ]),
        glos: Object.freeze({
          kto: "Niekciej",
          tekst: NIEKCIEJ,
          dopisek: "Zapisuję: odwraca uwagę robota leżeniem. Mistrzowsko.",
        }),
      }),
      Object.freeze({
        id: "molokawa",
        tytul: "Molokawa",
        tekst: "Oto Molokawa. Wysoka jak blok, syczy i kapie bezkofeinową. Na samej górze miga guzik: MOCNA.",
        pomysly: Object.freeze([
          pomysl(
            "a",
            "Wypij wszystko, co naleje",
            "Po trzydziestej filiżance bezkofeinowa się kończy. Zostaje już tylko prawdziwa.",
            "Po czwartej filiżance biegniesz do toalety. Guzik wciska drużyna. Ktoś musiał.",
          ),
          pomysl(
            "o",
            "Wdrap się i wciśnij MOCNA",
            "Klik. Cisza. A potem zapach, od którego budzi się całe pustkowie.",
            "Wciskasz ODKAMIENIANIE. Molokawa wzdycha z ulgą. Nikt o tym nie pomyślał od wojny.",
          ),
          pomysl(
            "w",
            "Poproś. Ładnie",
            "Nikt nigdy jej nie poprosił. Molokawa zaparza mocną i rysuje na piance serduszko.",
            "Molokawa wzrusza się i zalewa wszystkich mlekiem. Ciepłym. Chętnie to posprzątam językiem.",
          ),
        ]),
        glos: Object.freeze({
          kto: "Sowa Cyberpunk",
          tekst: "Mój toster chciał rządzić światem. Też wystarczyło go wyczyścić z okruszków.",
        }),
      }),
    ]),
    konce: Object.freeze([
      "Kawy nie ma, ale opowiadacie o tym tak śmiesznie, że Posterunek nie śpi do rana. Zadanie wykonane.",
      "Dowozicie jedno ziarenko. Posterunek wącha je na zmianę i czuwa.",
      "Kawa dojechała. Trochę się ulało po drodze. Drogę wylizałam osobiście.",
      "Posterunek Numer 3 i pół dostaje kawę mocną jak pancerz. Nikt nie zaśnie do czwartku!",
    ]),
  }),

  wypad: Object.freeze({
    gosc: "postapo",
    zasada:
      "Sów-Boy liczy szansę w procentach. Masz dwa punkty akcji, czyli dwie próby. System C.E.L.U.J.: Celuj, Ewentualnie Licz, że Uda się Jakoś.",
    wstep:
      "Pranie. Pranie nigdy się nie zmienia. Schron 113½ ma tysiąc mieszkańców i jedną pralkę. Zepsuł się jej czip. Ktoś musi wyjść po nowy. Pierwszy raz od dwustu lat.",
    powitanie: Object.freeze({ kto: "Sowa Postapo", tekst: "To nie jest przygoda. To mój wtorek." }),
    krytyk: "Trafienie krytyczne! Muzyczka, kapsle, zwolnione tempo.",
    pudlo: Object.freeze(["Pudło.", "Pudło. Klasyka."]),
    bohaterowie: Object.freeze([
      bohater("schronowiec", "Mieszkaniec Schronu", "Pierwszy raz widzi niebo. Szuka wyłącznika.", 3, 4, 3, 2),
      bohater("handlarka", "Handlarka Kapslami", "Sprzeda Ci Twój własny but. Lewy z rabatem.", 1, 2, 5, 4),
      bohater("osilek", "Zielony Osiłek", "Wielki i czuły. Podlewa kaktusy łzami.", 5, 3, 2, 2),
    ]),
    sceny: Object.freeze([
      Object.freeze({
        id: "nadzorca",
        tytul: "Drzwi Schronu 113½",
        tekst:
          "Drzwi pilnuje Nadzorca. „Nie wychodźcie! A jak już wychodzicie, to wypad!” Przy nodze warczy mu karaluch. Świeci w ciemności.",
        pomysly: Object.freeze([
          pomysl(
            "s",
            "Odsuń drzwi razem z Nadzorcą",
            "Drzwi odjeżdżają, a Nadzorca z nimi. Pierwszy raz widzi słońce. Prosi o krem.",
            "Drzwi odjeżdżają w drugą stronę. Tam też jest wyjście. Od zawsze. Nadzorca siada.",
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
        ]),
        glos: Object.freeze({
          kto: "Sowa Postapo",
          tekst: "Raz spróbowałam wyjść z domu bez skarpetek. Od tego się zaczęła apokalipsa.",
        }),
      }),
      Object.freeze({
        id: "megatonka",
        tytul: "Miasteczko Megatonka",
        tekst:
          "Megatonka stoi wokół ogromnej kuli do kąpieli. Nie wybuchła, ale pachnie lawendą. Czip do pralki liże dwugłowa koza. Zgadzam się z obiema głowami.",
        pomysly: Object.freeze([
          pomysl(
            "o",
            "Zabierz czip, gdy mrugną",
            "Mrugają na zmianę, ale kiedyś muszą kichnąć. Masz czip. Mokry.",
            "Głowy są dwie, a oczu cztery. Nic z tego. Koza oddaje czip sama, bo skończył się smak.",
          ),
          pomysl(
            "a",
            "Zamień czip na czipsa",
            "Jeden czip za jednego czipsa. Uczciwie. Obie głowy chrupią na zmianę.",
            "Zjadasz czipsy po drodze. Koza rozumie. Też by nie doniosła.",
          ),
          pomysl(
            "w",
            "Zapytaj, która głowa jest mądrzejsza",
            "Obie wskazują tę drugą. Wzruszenie, uścisk, a czip leży na ziemi.",
            "Kłócą się tak pięknie, że siadasz posłuchać. Po godzinie czip wypada im sam.",
          ),
        ]),
        glos: Object.freeze({
          kto: "Niekciej",
          tekst: NIEKCIEJ,
          dopisek: "Zapisuję: skrada się tak wolno, że wygląda jak kamień. Koza mu wierzy.",
        }),
      }),
      Object.freeze({
        id: "pazur",
        tytul: "Pazur Zagłady",
        tekst: "Do Schronu wraca się przez jar. Mieszka tam Pazur Zagłady: ogromny, rogaty i smutny. Złamał paznokieć.",
        pomysly: Object.freeze([
          pomysl(
            "w",
            "Zrób mu manicure",
            "Wybiera róż z brokatem. Ogląda pazury pod słońce i odprowadza Was pod same drzwi.",
            "Lakier schnie do wieczora. Siedzicie razem i dmuchacie. Tak rodzą się przyjaźnie.",
          ),
          pomysl(
            "o",
            "Przytul go",
            "To jego pierwsze przytulenie od dwustu lat. Mruczy tak, że osypuje się jar.",
            "Brakuje Ci skrzydeł na całość. Przytulasz jedną łapę. Łapa jest zachwycona.",
          ),
          pomysl(
            "s",
            "Wyrównaj pazur pilnikiem do krat",
            "Trzy ruchy i gotowe. Zostawia napiwek: sześć kapsli i grzechotkę.",
            "Pilnik kończy się pierwszy. Pazur pożycza Ci swój. Większy. I jeszcze radzi, jak trzymać.",
          ),
        ]),
        glos: Object.freeze({ kto: "Sowiedźmin", tekst: "Hu. To nie potwór. To klient." }),
      }),
    ]),
    konce: Object.freeze([
      "Czip okazał się czipsem. Pralka go zjadła i pierze ze szczęścia. Nauka nie umie tego wyjaśnić.",
      "Pralka rusza, gdy się ją pochwali i poda hasło. Mieszkańcy ustalili dyżury.",
      "Pralka działa, tylko gra przy tym kolędy. Nikt nie narzeka. Jest sierpień.",
      "Pralka rusza! Tysiąc mieszkańców bije brawo przez cały program „bawełna”.",
    ]),
  }),

  mlotek: Object.freeze({
    gosc: "czarodziej",
    zasada:
      "Różowa k10 to dziesiątki, niebieska to jedności. Ma wypaść próg albo mniej. Raz na rzut możesz zamienić kostki miejscami. Dublet to Furia Miednicy.",
    wstep:
      "Stare Cesarstwo, miasto Miednicheim. Świat jest ponury, mokry i niebezpiecznie przytulny. Ktoś chce zjeść zielony księżyc. Podobno jest z sera. Sprawdzałam: jest.",
    powitanie: Object.freeze({
      kto: "Sowa Czarodziej",
      tekst: "Kózka zjadła rozdział o magii? To będę czarować na wyczucie. Proszę odsunąć zasłony.",
    }),
    krytyk: "Dublet! Furia Miednicy! Wszyscy uderzają łyżkami w garnki.",
    losowani: true,
    bohaterowie: Object.freeze([
      bohater("szczurolap", "Szczurołap z pieskiem", "Piesek jest mały, ale zawzięty.", 2, 4, 3, 3),
      bohater("pogromca", "Pogromca Trolli na emeryturze", "Trolle przysyłają mu kartki na święta.", 5, 4, 1, 2),
      bohater("rzepa", "Sprzedawczyni Rzepy", "Ma rzepę na każdą okazję. Na tę też.", 2, 1, 4, 5),
    ]),
    sceny: Object.freeze([
      Object.freeze({
        id: "karczma",
        tytul: "Karczma Pod Zezowatym Gryfem",
        tekst:
          "Karczmarz wie, kto zamówił u kowala łyżkę wielką jak łódka. Najpierw jednak każe zjeść gulasz. Gulasz patrzy.",
        pomysly: Object.freeze([
          pomysl(
            "a",
            "Zjedz gulasz",
            "Gulasz mówi „smacznego” i nie stawia oporu. Karczmarz jest pod wrażeniem i mówi wszystko.",
            "Wygrywa gulasz. Karczmarz z litości pokazuje zejście do kanałów.",
          ),
          pomysl(
            "w",
            "Zaśpiewaj o rzepie",
            "Płacze cała karczma, łącznie z rzepą. Karczmarz szepcze: szukajcie w kanałach.",
            "Fałszujesz tak, że karczmarz zdradza tajemnicę, byle była cisza.",
          ),
          pomysl(
            "s",
            "Siłuj się z karczmarzem na skrzydła",
            "Wygrywasz i od razu przepraszasz. Karczmarz pokazuje klapę w podłodze.",
            "Przegrywasz tak, że robi się dziura w podłodze. Pod nią są kanały. Idealnie.",
          ),
        ]),
        glos: Object.freeze({ kto: "Sowiedźmin", tekst: "Hu. Gulasz, który patrzy, to osobne zlecenie." }),
      }),
      Object.freeze({
        id: "kanaly",
        tytul: "Kanały",
        tekst: "Na ścianie wisi tabliczka: TU NIE MA SZCZUROLUDZI. Farba jest świeża, a obok suszą się małe skarpetki.",
        pomysly: Object.freeze([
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
            "s",
            "Przesuń ścianę",
            "Za ścianą trwają czyjeś urodziny. Udajecie, że nic nie widać. Dostajecie po kawałku tortu.",
            "To ściana przesuwa Ciebie. Akurat tam, gdzie trzeba.",
          ),
        ]),
        glos: Object.freeze({
          kto: "Niekciej",
          tekst: NIEKCIEJ,
          dopisek: "Zapisuję: siada w kanale i woda zawraca, bo jej też się odechciało.",
        }),
      }),
      Object.freeze({
        id: "prorok",
        tytul: "Siwy Prorok",
        tekst:
          "Na wieży stoi Siwy Prorok z łyżką większą od siebie. „Zjem księżyc i będzie po księżycu!” Zawiązał już serwetkę.",
        pomysly: Object.freeze([
          pomysl(
            "a",
            "Zaproponuj mu chleb do sera",
            "Ser bez chleba? Prorok czerwieni się po same uszy i schodzi z Wami na kolację.",
            "Chleba nie macie. Prorok rozumie, że od początku był to zły plan, i prosi o koc.",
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
        ]),
        glos: Object.freeze({
          kto: "Sowa Czarodziej",
          tekst: "Rzuciłam zaklęcie na wyczucie. Teraz łyżka mówi po francusku. Przepraszam wszystkich.",
        }),
      }),
    ]),
    konce: Object.freeze([
      "Nie wyszło nic, ale Prorok śmieje się tak bardzo, że upuszcza łyżkę do kanału. Kanał dziękuje, że jej nie ma.",
      "Prorok ugryzł kawałek i boli go brzuch. Obiecuje, że od jutra dieta. Bez księżyców.",
      "Na księżycu został jeden ślad po łyżce. Mieszkańcy mówią, że wygląda jak uśmiech.",
      "Miednicheim stawia Wam pomnik. Z sera. Rano stoi już sam cokół. Proszę tak na mnie nie patrzeć.",
    ]),
  }),

  mlotek40: Object.freeze({
    gosc: "duszkolap",
    zasada:
      "Rzucasz garścią k6. Zostają czwórki, piątki i szóstki, a reszta wraca do wiadra. Potem rzucasz tym, co zostało. Dwie dobre na końcu wystarczą.",
    wstep:
      "W ponurej ciemności dalekiej przyszłości jest tylko kolejka. Na jej końcu, na Złotym Fotelu, od dziesięciu tysięcy lat drzemie Imperator. Zsunął mu się kocyk.",
    powitanie: Object.freeze({ kto: "Sowa Duszkołap", tekst: "Duch w maszynie? Wreszcie coś z mojej branży!" }),
    krytyk: "Tyle szóstek naraz! Wiadro bije brawo pokrywką.",
    bohaterowie: Object.freeze([
      bohater(
        "sowiarz",
        "Kosmiczny Sowiarz",
        "Ma dwa serca i jeden naramiennik. Nie mieści się w drzwiach.",
        5,
        4,
        1,
        2,
      ),
      bohater("kaplan", "Kapłan Drukarki", "Zna modlitwę na zacięty papier.", 1, 3, 5, 3),
      bohater(
        "zielony",
        "Zielony z bandy ŁAAAP!",
        "Pomalował kostki na czerwono, bo czerwone jest szybsze.",
        3,
        3,
        1,
        4,
        {
          czerwone: true,
        },
      ),
    ]),
    sceny: Object.freeze([
      Object.freeze({
        id: "duch",
        tytul: "Duch Maszyny",
        tekst:
          "Wejścia do Pałacu pilnuje czytnik kart. Mieszka w nim Duch Maszyny. Obraził się, bo nikt mu nie mówi „dzień dobry”.",
        pomysly: Object.freeze([
          pomysl(
            "w",
            "Odśpiewaj litanię „Dzień dobry”",
            "Czytnik rumieni się i otwiera wszystkie drzwi. Także te w sąsiednim sektorze.",
            "Mylisz się w jedenastej zwrotce. Duch chichocze i podpowiada słowa.",
          ),
          pomysl(
            "s",
            "Puknij czytnik świętym młotkiem",
            "Puk. Dokładnie tam, gdzie trzeba. „O, dziękuję, swędziało”, mówi Duch Maszyny.",
            "Czytnik puka Ciebie. Drzwi uznają, że jesteście rodziną.",
          ),
          pomysl(
            "a",
            "Daj mu powąchać herbatę",
            "Duch Maszyny wzdycha, a w windzie zaczyna grać muzyka.",
            "Herbata jest w środku czytnika. Iskry, dym i salut. Drzwi otwierają się jak na paradę.",
          ),
        ]),
        glos: Object.freeze({
          kto: "Sowa Duszkołap",
          tekst: "Duchy z drukarek są najgorsze. Ciągle im brakuje niebieskiego.",
        }),
      }),
      Object.freeze({
        id: "inkwizytor",
        tytul: "Inkwizytor z pieczątką",
        tekst: "Korytarzem idzie Inkwizytor i stempluje: HEREZJA! Ścianę. HEREZJA! Paprotkę. HEREZJA! Własny but.",
        pomysly: Object.freeze([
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
        ]),
        glos: Object.freeze({
          kto: "Niekciej",
          tekst: NIEKCIEJ,
          dopisek: "Zapisuję: dostał pieczątkę HEREZJA i nie protestuje. Święty spokój, poziom dziesiąty.",
        }),
      }),
      Object.freeze({
        id: "fotel",
        tytul: "Złoty Fotel",
        tekst: "Złoty Fotel. Imperator chrapie, a gwiazdy mrugają do taktu. Na podłodze leży kocyk. W kaczuszki.",
        pomysly: Object.freeze([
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
        ]),
        glos: Object.freeze({
          kto: "Sowiedźmin",
          tekst: "Hu. Srebro na potwory, stal na ludzi, kocyk na imperatorów.",
        }),
      }),
    ]),
    konce: Object.freeze([
      "Kocyk gdzieś zginął, więc przykrywacie Imperatora Niekciejem. Grzeje najlepiej w całej galaktyce.",
      "Przykryte są same stopy. Stopy przekazują, że to ich najlepszy dzień od dziesięciu tysięcy lat.",
      "Kocyk leży kaczuszkami do dołu. Kaczuszki nie protestują.",
      "Imperator śpi jak dziecko. Ogłaszają Was świętymi od kocyka. Święto wypada w każdy czwartek.",
    ]),
  }),
});

/** Liczba punktów doświadczenia na karcie po przygodzie (tylko dla zabawy, nigdzie się nie sumują). */
export const punkty = (udane, krytyki = 0) => 100 + udane * 100 + krytyki * 50;
