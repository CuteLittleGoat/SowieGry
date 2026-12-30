// Event „Noc Żywych Warzyw” — fabuła: dyżur w namiocie „Anty-Bul”, rozmowy przed każdym zadaniem i po nim, zdania
// w badaniach, umowa z Kozą Kamerdyner i napisy na Farmie. `scena` to nazwa rysunku z grafiki.js, `kto` — kto mówi.
// Zombiaki nie gryzą i nikogo nie straszą: są tylko niewyspane. Nazwy „Anty-Bul”, „bul” i imiona lekarzy mają celowe
// błędy (SowiaFarma/data/clinic.js), a Niekciej zawsze mówi tylko jedno zdanie.

const ZOMBIE = "Sowa Zombie";
const BULISLAW = "dr Bulisław";
const STUKPUK = "dr Stukpuk";
const PAWCIO = "dr Pawcio";
const KLEKOT = "dr Klekot";
const GALKA = "dr Gałka";
const NIEKCIEJ = "Niekciej";
const KOZA = "Koza Kamerdyner";
const NIE = "Nie kce mi się.";

const kwestia = (scena, kto, tekst) => Object.freeze({ scena, kto, tekst });

export const FABULA = Object.freeze({
  slowa: Object.freeze({
    arkusz: "zombie",
    nowa: "Ktoś ziewa za oknem!",
    czeka: "czeka przy oknie",
    postepKarty: "Dyżur",
    komplet: Object.freeze(["Wszystkie warzywa zdrowe!", "Koza Kamerdyner czeka z walizką"]),
    rozwiazane: "Pole wyspane",
    znaczek: "Tu czekają lekarze z „Anty-Bulu”",
    postep: "Zrobione",
    zamknij: "Dobranoc!",
    finalJeszczeRaz: "Zakończenie jeszcze raz",
    graj: "Do namiotu na Farmie",
    potem: "Po poprzednim zadaniu.",
  }),

  dymek: "Hu-hu! Za oknem ktoś stoi w piżamie i ma liść na głowie…",

  zlecenie: Object.freeze([
    kwestia("wizyta", ZOMBIE, "Muuus… Jabłkowy. Dzień dobry! Proszę się nie bać, ja tylko niewyspana. Od trzech nocy."),
    kwestia(
      "dyzur",
      BULISLAW,
      "Zaraza zombie! Objawy: ziewanie, chodzenie po nocy i bul wszystkiego. A pacjentka zjadła tylko jedną rzodkiewkę z pola.",
    ),
    kwestia(
      "sledztwo",
      "Sowiedźmin",
      "Wiem, jaka to była rzodkiewka. Oblizana. Wszystko, co polizał Potwór z Grządek, wstało o północy i poszło na spacer.",
    ),
    kwestia(
      "winna",
      KOZA,
      "Lizałam tylko po razie. No dobrze, po dwa. Skąd miałam wiedzieć, że one potem nie mogą zasnąć?",
    ),
    kwestia(
      "lozka",
      BULISLAW,
      "Nie gryzą, tylko szukają wolnej grządki, żeby się wyspać. Twojej! Obronimy pole poduszkami, a potem znajdziemy lek. Pomożesz?",
    ),
  ]),
  powrot: kwestia("wizyta", ZOMBIE, "Muuus… To znowu ja. Ktoś znowu coś polizał. Nie patrzę na nikogo w muszce."),
  przyjmij: "Biorę dyżur!",
  pozniej: "Może później",
  poPrzyjeciu: "Lekarze rozłożyli namiot na Farmie, przy drodze do Sowiogrodu. Tam zaczyna się dyżur.",

  // Części eventu na liście w Dziupli (identyfikatory zadań z event.js).
  rozdzialy: Object.freeze([
    { tytul: "Pierwszy dyżur", zadania: ["noc-1", "mikroskop"], czeka: "" },
    {
      tytul: "Klucz do leku",
      zadania: ["noc-2", "slina", "lek"],
      czeka: "Lekarze jeszcze szukają winnego zarazka.",
    },
    { tytul: "Czegoś brakuje", zadania: ["noc-3", "ziewniecie"], czeka: "Najpierw trzeba zmieszać lek." },
    {
      tytul: "Wielkie leczenie",
      zadania: ["leczenie"],
      czeka: "Konewka czeka na składnik, którego nikt jeszcze nie zna.",
    },
  ]),

  // Okno w namiocie na Farmie (namiot.js).
  namiot: Object.freeze({
    dalej: "Dalej",
    zrobione: "Dyżur",
    naPole: "Na pole!",
    doPracy: "Do pracy!",
    fiolki: "Do Sowich Fiolek",
    dziupla: "Do Dziupli",
    zamknij: "Wracam na Farmę",
    spij: "Idę spać",
    // Przed zadaniem: `noc` — gdy trzeba jeszcze przespać noc, `przed` — rozmowa tuż przed zadaniem, `po` — po nim.
    zadania: Object.freeze({
      "noc-1": Object.freeze({
        przed: [
          kwestia(
            "noc",
            BULISLAW,
            "Idą! Stukaj w zombiaka, a poleci tam poduszka. Trafiony od razu zasypia, a my niesiemy nosze.",
          ),
        ],
        po: [
          kwestia(
            "nosze",
            BULISLAW,
            "Pole całe! Osiem noszy, osiem szlafmyc. Śpią jak susły. Susły też tu są, ale zdrowe.",
          ),
          kwestia("mikroskop", GALKA, "A ja mam próbkę zarazy, w kropli rosy. Zapraszam do mikroskopu!"),
        ],
      }),
      mikroskop: Object.freeze({
        przed: [
          kwestia(
            "mikroskop",
            GALKA,
            "W tej kropli mieszka mnóstwo zarazków. Większość jest bardzo miła. Szukamy tego, który nie daje nikomu spać.",
          ),
        ],
        po: [
          kwestia("podobny", KOZA, "To nie ja! To znaczy: to ja, tylko mniejsza."),
          kwestia(
            "podobny",
            BULISLAW,
            "Zaraza wzięła się z Pani śliny. Czyli lek też z niej będzie! Potrzebny jest cały słoik.",
          ),
          kwestia("winna", KOZA, "Cały słoik?! Na zawołanie nie umiem. Jestem kamerdynerem, nie fontanną."),
        ],
      }),
      "noc-2": Object.freeze({
        noc: kwestia(
          "dzien",
          KLEKOT,
          "Kle-kle! Te, co łażą w dzień, to amatorzy. Zawodowcy wstają w nocy. Prześpij się, a ja napuszę poduszki.",
        ),
        przed: [
          kwestia(
            "noc",
            KLEKOT,
            "Dziś idą cebule! Każda ma na sobie trzy piżamy, więc potrzebuje trzech poduszek. I nie wdychać!",
          ),
        ],
        po: [
          kwestia("nosze", STUKPUK, "Pole całe, tylko wszyscy płaczemy. To od cebuli. Albo ze wzruszenia."),
          kwestia("slina", STUKPUK, "Pora na ślinę. Kozie Kamerdyner musi pocieknąć ślinka. Tylko od czego?"),
        ],
      }),
      slina: Object.freeze({
        przed: [
          kwestia(
            "slina",
            STUKPUK,
            "Proszę usiąść wygodnie i otworzyć dziób. To znaczy pyszczek. Będziemy pokazywać różne rzeczy i patrzeć, co kapie.",
          ),
        ],
        po: [
          kwestia("sloik", KOZA, "Proszę nikomu nie mówić. Zwłaszcza że mlaskałam."),
          kwestia("sloik", BULISLAW, "Mamy klucz do leku! Resztę miesza się w Sowich Fiolkach. Recepta już tam wisi."),
        ],
      }),
      lek: Object.freeze({
        przed: [
          kwestia(
            "recepta",
            BULISLAW,
            "Recepta jest prosta: ślina, mięta, kołysanka i jeszcze raz ślina. Zmieszaj ją w Sowich Fiolkach i wracaj!",
          ),
        ],
      }),
      "noc-3": Object.freeze({
        // Zaraz po zmieszaniu leku: próba na jednej marchewce.
        proba: [
          kwestia(
            "proba",
            PAWCIO,
            "Podaliśmy lek jednej marchewce. Jest zdrowa! Tylko nie może przestać tańczyć. Od godziny.",
          ),
          kwestia("proba", GALKA, "Czegoś brakuje. Czegoś, co usypia. Doktorze Niekciej, ma Pan jakiś pomysł?"),
          kwestia("niekciej", NIEKCIEJ, NIE),
        ],
        noc: kwestia(
          "dzien",
          KLEKOT,
          "Marchewka dalej tańczy, a ziemia trochę drży. W nocy przyjdzie coś dużego. Wyśpij się!",
        ),
        przed: [
          kwestia(
            "dynia",
            BULISLAW,
            "Wielka Dynia! Poduszki się od niej odbijają. A Niekciej śpi na samym skraju pola, bo nie kciało mu się wracać.",
          ),
          kwestia("niekciej", NIEKCIEJ, NIE),
        ],
        po: [
          kwestia("odkrycie", GALKA, "Widzieliście? On ziewnął i usnęła cała dynia! To jest brakujący składnik!"),
          kwestia("niekciej", NIEKCIEJ, NIE),
        ],
      }),
      ziewniecie: Object.freeze({
        przed: [
          kwestia(
            "odkrycie",
            KLEKOT,
            "Ziewnięcie łapie się dokładnie w środku. Za wcześnie jest samo „nie”, a za późno — sam koc. Trzymaj słoik!",
          ),
        ],
        po: [
          kwestia(
            "lekgotowy",
            BULISLAW,
            "Trzy ziewnięcia, prosto od doktora! Lek jest gotowy. Należy mu się za to medal.",
          ),
          kwestia("niekciej", NIEKCIEJ, NIE),
        ],
      }),
      leczenie: Object.freeze({
        noc: kwestia("lekgotowy", BULISLAW, "Lek musi przez noc nabrać mocy. Ty też. Dobranoc!"),
        przed: [
          kwestia("konewka", BULISLAW, "Dziś bez poduszek! W konewce jest lek. Podlej każdego, kto wyjdzie z mroku."),
          kwestia("konewka", ZOMBIE, "A ja ustawię się na końcu kolejki. Zombie, ale kulturalna."),
        ],
        po: [
          kwestia("zdrowa", ZOMBIE, "Ojej. Jestem brązowa! I wyspana! Muuus… Nie, spokojnie. Po prostu lubię mus."),
          kwestia(
            "walizka",
            BULISLAW,
            "Wszyscy zdrowi! Została jedna sprawa: Koza Kamerdyner i jej walizka. Czekają na Ciebie w Dziupli.",
          ),
        ],
      }),
    }),
    komplet: kwestia(
      "walizka",
      KOZA,
      "Walizka spakowana. Mam tylko jedno pytanie: czy ma Pani w domu coś do polerowania?",
    ),
  }),

  // Nocna obrona pola (pole.js).
  pole: Object.freeze({
    opis: "Pole w nocy. Stuknij zombiaka, żeby rzucić poduszką. Spacja rzuca w najbliższego.",
    opisLek: "Pole w nocy. Stuknij zombiaka, żeby podlać go lekiem. Spacja podlewa najbliższego.",
    pomoz: "Pomóż mi",
    pomozBardziej: "Pomóż mi bardziej",
    pomoc: "Kle-kle! Dr Klekot też rzuca. Celuje dziobem.",
    pomocBardziej: "Dr Pawcio śpiewa kołysankę. Zombiaki zwalniają.",
    ziewnij: "Szturchnij Niekcieja",
    uspione: "Uśpione",
    wyleczone: "Wyleczone",
    start: Object.freeze({
      "noc-1": "Stukaj w zombiaki, zanim położą się na Twoich grządkach!",
      "noc-2": "Cebula śpi dopiero po trzeciej poduszce.",
      "noc-3": "Wielka Dynia nie boi się poduszek. Stuknij Niekcieja, żeby ziewnął!",
      leczenie: "Stukaj, a konewka podleje lekiem. Wielka Dynia pije za trzech.",
    }),
    // Zdania po zdarzeniach z obrona.js.
    odbita: "Boing! Od Wielkiej Dyni poduszka się odbija. Niekciej!",
    ziew: "Uaaa… Kto to widzi, ten sam ziewa.",
    zajeta: "Ktoś się położył! Dwie poduszki i zwolni grządkę.",
    wolna: "Grządka wolna. Pościel zmieniona.",
    cebula: "Jedna piżama mniej. Nie płacz!",
    dynia: "Chrrr… Wielka Dynia śpi. Nosze pękły.",
    sowa: "Sowa Zombie wyzdrowiała!",
    chrapanie: "Wszystkie grządki chrapią! Nic się nie stało, tylko nie ma gdzie siać. Druga próba będzie lżejsza.",
    odNowa: "Jeszcze raz",
    koniec: Object.freeze({
      "noc-1": "Cicho… Tylko chrapanie. Pole obronione!",
      "noc-2": "Cicho… Tylko ktoś siąka nosem. Pole obronione!",
      "noc-3": "Cicho… Nawet dynia. Pole obronione!",
      leczenie: "Wszyscy zdrowi i wyspani!",
    }),
    dalej: "Do namiotu",
  }),

  // Mikroskop: trzy krople, w każdej jeden zarazek w muszce (badania.js).
  mikroskop: Object.freeze({
    pytanie: "Który zarazek tu nie pasuje?",
    kropla: "Kropla",
    pomoz: "Pomóż mi",
    pomoc: "Mrugnij jednym okiem. Teraz świeci, prawda?",
    zarazki: Object.freeze({
      jogurt: "To bakteria z jogurtu. Kłania się.",
      drozdze: "Drożdże. Rosną, bo im ciepło.",
      kichawka: "Ten tylko kicha. Na zdrowie!",
      glon: "To glon. Przyszedł popływać.",
      katar: "Katar. Nieszkodliwy, ale się klei.",
    }),
    nazwa: "zarazek w muszce",
    dobrze: Object.freeze([
      "Jest! Czarno-biały i w muszce. O, uciekł do następnej kropli!",
      "Znowu on! Ukłonił się i uciekł. Bardzo dobrze wychowany zarazek.",
      "Mam go! A teraz popatrz, do kogo jest podobny…",
    ]),
  }),

  // Bank śliny: od czego cieknie ślinka Kozie Kamerdyner (badania.js).
  slina: Object.freeze({
    pytanie: "Co jej pokazać?",
    sloik: "Słoik na ślinę",
    dalej: "Następna próba",
    proby: Object.freeze([
      Object.freeze([
        { id: "cukierek", nazwa: "Cukierek", odpowiedz: "Cukierków już nie liżę. Obiecałam w innej sprawie." },
        { id: "salata", nazwa: "Sałata", dobry: true, odpowiedz: "Sałata… z kropelką rosy… chrupiąca… Ojej. Kapie." },
        { id: "szczotka", nazwa: "Szczotka do butów", odpowiedz: "Szczotka? Lizałam. Raz. Nie polecam." },
      ]),
      Object.freeze([
        { id: "dzwonek", nazwa: "Dzwonek", odpowiedz: "Dzwonek działa na psy. Ja biegnę otworzyć drzwi." },
        { id: "rachunek", nazwa: "Rachunek za prąd", odpowiedz: "Od rachunków robi mi się sucho w pyszczku." },
        {
          id: "znaczek",
          nazwa: "Znaczek pocztowy",
          dobry: true,
          odpowiedz: "Znaczek? Z klejem od spodu? Proszę go zabrać… Albo nie. Proszę zostawić.",
        },
      ]),
      Object.freeze([
        {
          id: "kalafior",
          nazwa: "Kalafior na srebrnej tacy",
          dobry: true,
          odpowiedz: "Cały kalafior… na srebrnej tacy… wypolerowanej! Już, już mam pełny słoik!",
        },
        { id: "skarpetka", nazwa: "Mokra skarpetka", odpowiedz: "Skarpetka? Jestem po szkole dla kamerdynerów!" },
        { id: "krawat", nazwa: "Krawat", odpowiedz: "Krawaty się prasuje, a nie liże. Mam zasady." },
      ]),
    ]),
  }),

  // Ziewnięcie do słoika (badania.js).
  ziewniecie: Object.freeze({
    zadanie: "Zamknij słoik, gdy kreska będzie w złotym polu.",
    lap: "Zamknij słoik!",
    pomoz: "Pomóż mi",
    pomoc: "Cii… Ziewa wolniej, a słoik ma większą dziurkę.",
    niekciej: "Nie kce mi się",
    zlapane: "Złapane ziewnięcia",
    zaWczesnie: "Za wcześnie. W słoiku jest samo „nie”.",
    zaPozno: "Za późno. W słoiku jest róg koca.",
    dobrze: Object.freeze([
      "Jest! Słoik zaparował i ziewnął.",
      "Drugie! Dr Gałka też usiadła. Tylko na chwilkę.",
      "Trzecie! Cały namiot ziewa. Uaaa…",
    ]),
  }),

  // Finał w Dziupli: umowa z Kozą Kamerdyner (final.js). Każdy wybór jest dobry.
  umowa: Object.freeze({
    wstep:
      "Koza Kamerdyner nie ma gdzie mieszkać, a umie wypolerować wszystko. Weźmiesz ją do domu na Farmę? Spiszmy umowę!",
    tytul: "Umowa o pracę",
    punkty: Object.freeze([
      Object.freeze({
        id: "pokoj",
        tytul: "Pokój",
        wybor: [
          { id: "drzewko", nazwa: "Materac pod drzewkiem", odpowiedz: "Drzewka nie poliżę. Chyba że poprosi." },
          { id: "skrzynia", nazwa: "Kąt przy skrzyni", odpowiedz: "Będę jej mówić dobranoc. Skrzynie to lubią." },
        ],
      }),
      Object.freeze({
        id: "wyplata",
        tytul: "Wypłata",
        wybor: [
          { id: "salata", nazwa: "Sałata w niedziele", odpowiedz: "Z kropelką rosy? Jestem wzruszona." },
          { id: "znaczki", nazwa: "Dwa znaczki tygodniowo", odpowiedz: "Aż dwa? To za dużo! Proszę nic nie zmieniać." },
        ],
      }),
      Object.freeze({
        id: "zakaz",
        tytul: "Zakaz lizania",
        wybor: [
          { id: "rosnie", nazwa: "Tego, co rośnie", odpowiedz: "A tego, co leży? Pytam tylko z ciekawości." },
          { id: "wszystko", nazwa: "Wszystkiego oprócz znaczków", odpowiedz: "Bardzo ludzka umowa. Nawet kozia." },
        ],
      }),
    ]),
    podpisz: "Podpisujemy!",
    brakuje: "Wybierz coś w każdym punkcie.",
    pieczec: "Liz! Znaczek przyklejony, umowa ważna.",
  }),

  final: Object.freeze([
    kwestia("podpis", KOZA, "Znaczek na umowie też ja polizałam. Służbowo. Od dziś liżę tylko znaczki!"),
    kwestia(
      "medal",
      BULISLAW,
      "A medal za lek na zarazę dostaje… doktor Niekciej! Proszę wstać. Doktorze? Proszę wstać…",
    ),
    kwestia("niekciej", NIEKCIEJ, NIE),
    kwestia(
      "dom",
      KOZA,
      "Gdzie postawić walizkę? Obok drzewka? Cudownie! O siódmej podlewam, o ósmej poleruję, a o dziewiątej nie liżę.",
    ),
  ]),

  nagroda:
    "Dostajesz strój Sowy Zombie, a Koza Kamerdyner zamieszkała w Twoim domu na Farmie i będzie rano pomagać. Zostają na zawsze!",
  nagrodaPowtorka: "Strój już masz, a Koza Kamerdyner dalej mieszka na Farmie.",
  zaloz: "Załóż strój",
  zalozony: "Sówka nosi strój Sowy Zombie.",
  naWyprawe: "Do domu na Farmie",

  // Napisy na mapie Farmy (swiat.js).
  farma: Object.freeze({
    przyszli: "Przy drodze stoi biały namiot. Ktoś w środku ziewa.",
    zombie: Object.freeze(["Muuus…", "Kooołderka…", "Nie śpięęę…", "Jaśśśiek…", "Gdzie łóóóżko…"]),
    zdrowe: Object.freeze(["Wyspana!", "Hej-ho!", "Dzień dobry!", "Ale spałam!", "Hop!"]),
    blad: "Zamek w namiocie się zaciął. Spróbuj jeszcze raz.",
  }),
});
