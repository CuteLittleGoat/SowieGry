// Event „Sowiedźmin i Potwór z Grządek” — fabuła (Analiza 21): zlecenie, rozmowy przy portalu, Księga Potworów, zasadzka,
// finał i napisy w Dziupli. `scena` to nazwa rysunku z grafiki.js, `kto` — kto mówi.

const SOWIEDZMIN = "Sowiedźmin";
const KAMERDYNER = "Koza Kamerdyner";
const LESZY = "Leszy";

export const FABULA = Object.freeze({
  slowa: Object.freeze({
    arkusz: "sowiedzmin",
    nowa: "Za oknem jest portal!",
    czeka: "siedzi na parapecie",
    postepKarty: "Zadania",
    komplet: Object.freeze(["Potwór złapany!", "Czas na wyrok"]),
    rozwiazane: "Sprawa zamknięta",
    znaczek: "Tu czeka zadanie od Sowiedźmina",
    postep: "Zadania",
    skrzynka: "Coś z ekwipunku",
    slad: "Ślad potwora",
    zasadzka: "Nocna zasadzka",
    graj: "Graj w Sowią Farmę",
    zamknij: "Hu!",
    finalJeszczeRaz: "Zakończenie jeszcze raz",
  }),

  dymek: "Hu-hu! Za oknem wisi portal. I czka!",
  dymekPrzyjeta: "Hu-hu! Szukamy mieczy, księgi i konika!",

  zlecenie: Object.freeze([
    { scena: "portal", kto: SOWIEDZMIN, tekst: "Hu. (To znaczy: dzień dobry. Nie cierpię portali.)" },
    {
      scena: "garnek",
      kto: SOWIEDZMIN,
      tekst: "Jestem Sowiedźmin ze Szkoły Sowy i tropię potwory. Garnek na głowie to nie hełm. Po prostu utknął.",
    },
    {
      scena: "zguby",
      kto: SOWIEDZMIN,
      tekst: "Portal rozrzucił mi ekwipunek: dwa miecze, Księgę Potworów i konika na biegunach. Eliksiry wylał.",
    },
    {
      scena: "garnek",
      kto: SOWIEDZMIN,
      tekst: "Pomóż mi to pozbierać. Czuję tu potwora. Albo zupę z garnka. Trudno powiedzieć.",
    },
  ]),
  powrot: Object.freeze({
    scena: "portal",
    kto: SOWIEDZMIN,
    tekst: "Hu. (To znaczy: znowu ja. Portal też nie jest z tego zadowolony.)",
  }),
  przyjmij: "Pomagam!",
  pozniej: "Później",
  poPrzyjeciu: "Portal stoi na farmie. Rzeczy leżą na farmie, w Sowiogrodzie i w Lesie. Nowe wypadają po nocy.",

  rozdzialy: Object.freeze([
    Object.freeze({
      tytul: "Zaginiony ekwipunek",
      zadania: Object.freeze(["stalowy", "ksiega", "srebrny", "konik", "wzrok", "krok", "czujka"]),
      czeka: "",
    }),
    Object.freeze({
      tytul: "Potwór z Grządek",
      zadania: Object.freeze(["raciczka", "lisc", "swiadek", "serwetka", "trop", "sloik", "zasadzka"]),
      czeka: "Najpierw ekwipunek. Bez mieczy Sowiedźmin nie tropi nawet kapci.",
    }),
  ]),

  // Okno przy portalu na Farmie (portal.js).
  portal: Object.freeze({
    tytul: "Portal",
    dalej: "Dalej",
    zamknij: "Zamknij",
    szukaj: "Szukam dalej",
    ksiega: "Księga Potworów",
    fiolki: "Do Sowich Fiolek",
    dziupla: "Do Sowiej Dziupli",
    czatujemy: "Czatujemy!",
    // Mruczenie Sowiedźmina zależnie od tego, ile rzeczy z części 1 już ma.
    mruczy: Object.freeze([
      "Hu. (To znaczy: pod garnkiem niewiele widać.)",
      "Hu. (To znaczy: dziękuję, od razu widzę więcej.)",
      "Hu! (To znaczy: dobrze idzie.)",
      "Hu… (To znaczy: gdzie mój konik?)",
      "Hu-hu. (To znaczy: dwa razy hu.)",
      "Hu. (To znaczy: pachnie eliksirem. Albo rosołem.)",
      "Hu! (To znaczy: jeszcze jedno i ruszamy.)",
    ]),
    brakuje: "Czego jeszcze brakuje:",
    poNocy: "Reszta wypadnie z portalu po nocy.",
    druga: Object.freeze([
      {
        scena: "grzadki",
        kto: SOWIEDZMIN,
        tekst: "Mam wszystko, nawet konika. Hu. A teraz spójrz na grządki. Są oblizane.",
      },
      {
        scena: "grzadki",
        kto: SOWIEDZMIN,
        tekst: "Nic nie zjedzone, nic nie złamane. Tylko błyszczą i mają listki uczesane na bok. To robota potwora.",
      },
      {
        scena: "amulet",
        kto: SOWIEDZMIN,
        tekst:
          "Pożyczam Ci amulet. Drży, gdy ślad jest blisko, a stuknięty pokazuje ślady na złoto. Sprawdzimy je w Księdze.",
      },
    ]),
    sledztwo: "Znajdź ślady. Amulet w rogu ekranu drży, gdy któryś jest blisko.",
    slady: "Zbadane ślady",
    rano: "Potwór wraca co noc. Prześpij się, a rano amulet pokaże pierwsze ślady.",
    noc: "Na dziś to wszystkie ślady. Potwór wróci w nocy.",
    lezy: "Teraz coś leży:",
    miejsca: Object.freeze({ farma: "na farmie", miasto: "w Sowiogrodzie" }),
    zasadzka: Object.freeze({
      scena: "amulet",
      kto: SOWIEDZMIN,
      tekst: "Wszystkie potwory skreślone, a sałata dalej mokra. Pijemy „Czujną Drzemkę” i czatujemy na polu.",
    }),
    komplet: Object.freeze({
      scena: "przylapana",
      kto: SOWIEDZMIN,
      tekst: "Mamy potwora. Hu. Wyrok wydasz Ty, w Sowiej Dziupli.",
    }),
  }),

  // Napisy na Farmie poza oknami (SowiaFarma/ui/event-portal.js).
  farma: Object.freeze({
    czka: "Hik! Na farmie otworzył się portal. Szukaj go poniżej domu.",
    wypadl: "Sowiedźmin wypadł z portalu. Stuknij go!",
    amulet: "Amulet z głową sowy",
    dach: "Konik na biegunach. Na dachu. Oczywiście.",
    odcisk: Object.freeze([
      "Odcisk raciczki. Dalej jest następny!",
      "Drugi odcisk. Ktoś tu szedł na palcach.",
      "Trzeci. Tu się zatrzymał i coś polizał.",
      "Czwarty. Ktoś siedzi pod płotem i macha…",
    ]),
    cisza: "Amulet milczy. Potwór wróci w nocy.",
    blisko: "Ślad jest tuż obok!",
    // Stuknięty amulet: kierunek do najbliższego śladu („Ślad świeci wyżej i w prawo.”).
    daleko: "Ślad świeci",
    strony: Object.freeze({ gora: "wyżej", dol: "niżej", lewo: "w lewo", prawo: "w prawo" }),
    gdzieIndziej: Object.freeze({
      farma: "Amulet milczy. Ślad jest na farmie.",
      miasto: "Amulet milczy. Ślad jest w Sowiogrodzie.",
    }),
  }),

  // Księga Potworów (ksiega.js). Raciczki ma każdy oprócz Utopca, a reszta opisów pasuje tylko do jednego śladu.
  ksiega: Object.freeze({
    tytul: "Księga Potworów",
    nogi: "Nogi",
    skreslony: "skreślony",
    skreslij: "Skreśl",
    wroc: "Zamknij Księgę",
    dalej: "Zapisane!",
    pusta: Object.freeze({
      nazwa: "Potwór, którego nie ma w Księdze",
      opis: "Pusta strona. Raciczki, nienaganne maniery, słodycze i sałata. Hu.",
    }),
    potwory: Object.freeze([
      Object.freeze({
        id: "utopiec",
        nazwa: "Utopiec",
        nogi: "płetwy w kaloszach",
        opis: "Mieszka w beczce z deszczówką. Bardzo mokry, bardzo uprzejmy.",
        protest: "Bul! Ja tylko pływam w konewce!",
      }),
      Object.freeze({
        id: "kikimora",
        nazwa: "Kikimora",
        nogi: "dużo, każda z raciczką",
        opis: "Trochę krab, trochę pająk. Robi na drutach. Od mięty kicha tak, że spada jej chustka.",
        protest: "Protestuję! Wszystkimi szczypcami!",
      }),
      Object.freeze({
        id: "poludnica",
        nazwa: "Południca",
        nogi: "chodaczki z raciczkami, taka moda",
        opis: "Wychodzi tylko w samo południe. W nocy śpi i nic jej nie obudzi.",
        protest: "Jeszcze nie południe, a już mnie podejrzewają!",
      }),
      Object.freeze({
        id: "bies",
        nazwa: "Bies",
        nogi: "raciczki, wypolerowane",
        opis: "Groźny z daleka, miękki z bliska. Pysk zawsze wyciera w ogon.",
        protest: "Biesy nie płaczą. To pyłek!",
      }),
      Object.freeze({
        id: "leszy",
        nazwa: "Leszy",
        nogi: "jelenie raciczki pod korzonkami",
        opis: "Chodzące drzewo z głową jelenia. Pilnuje lasu, a jak trzeba, to i pola.",
        protest: "Machałem do Was całą noc! Potwory nie machają.",
      }),
      Object.freeze({
        id: "strzyga",
        nazwa: "Strzyga",
        nogi: "raciczki po babci",
        opis: "Dwa rzędy zębów i dwie szczoteczki. Słodyczy nie tknie nigdy.",
        protest: "Szszsz! Właśnie nitkuję!",
      }),
    ]),
    // Ślad → co widać, pytanie i kto odpada.
    slady: Object.freeze({
      raciczka: Object.freeze({
        opis: "Odcisk raciczki przy skrzynce z sałatą.",
        pytanie: "Kto na pewno nie zostawia raciczek?",
        potwor: "utopiec",
        po: "W kaloszach raciczki nie odciśnie. Utopiec skreślony!",
      }),
      lisc: Object.freeze({
        opis: "Mokry liść. Ktoś go oblizał. Pachnie miętą.",
        pytanie: "Kto nie podszedłby do mięty?",
        potwor: "kikimora",
        po: "Kichałaby do rana. Kikimora skreślona!",
      }),
      swiadek: Object.freeze({
        opis: "Koza Bogna: „W nocy ktoś mlaskał i przepraszał. Raciczki? Każdy ma raciczki. Ja też. Nie patrz tak.”",
        pytanie: "Kogo w nocy na pewno nie było na polu?",
        potwor: "poludnica",
        po: "W nocy śpi jak kłoda. Południca skreślona!",
      }),
      serwetka: Object.freeze({
        opis: "Serwetka złożona w łabędzia. Czysta, wyprasowana, lekko zielona.",
        pytanie: "Kto nie używa serwetek?",
        potwor: "bies",
        po: "Ma ogon, po co mu serwetka. Bies skreślony!",
      }),
      trop: Object.freeze({
        opis: "Trop kończy się pod płotem. Siedzi tam ktoś z porożem, pilnuje pola i macha.",
        pytanie: "Kto pilnuje pola, zamiast je lizać?",
        potwor: "leszy",
        po: "Liczył wszystkie sałaty. Zgadza się co do listka. Leszy skreślony!",
      }),
      sloik: Object.freeze({
        opis: "Pusty słoik po cukierkach, podpisany „K.K.”. Sowiedźmin: „Krwiożerczy Kolos. Hu.”",
        pytanie: "Kto nie tknie słodyczy?",
        potwor: "strzyga",
        po: "Dba o oba rzędy zębów. Strzyga skreślona!",
      }),
    }),
  }),

  // Zasadzka z latarką (zasadzka.js).
  zasadzka: Object.freeze({
    tytul: "Nocna zasadzka",
    pole: "Ciemne pole. W mroku świecą oczy.",
    wstep: "Ciemno. Przesuwaj światło latarki palcem. Ktoś tu mlaska…",
    poswiec: "Poświeć dalej",
    postacie: Object.freeze({
      jez: "To jeż. Ma jabłko i alibi.",
      dzik: "Dzik w szlafmycy. Lunatykuje. Nie budzimy.",
      leszy: "Leszy. Macha. Pilnuje sałaty od wieczora.",
      koza: "Koza Kamerdyner! Z sałatą! I z językiem na sałacie!",
    }),
    mlask: "Mlask. Została jeszcze jedna para oczu…",
    koniec: "Do Sowiej Dziupli",
    zamknij: "Zamknij",
  }),

  // Finał w Dziupli (final.js): wyrok.
  wyrok: Object.freeze({
    kto: KAMERDYNER,
    tekst: "Obiecałam nie lizać cukierków. O sałacie nie było mowy.",
    pytanie: "Co robimy z Kozą Kamerdynerem?",
    wybor: Object.freeze([
      { id: "wieza", nazwa: "Do wieży!", odpowiedz: "W wieży nie ma sałaty. Zostałaby tylko firanka. Meee." },
      { id: "zakaz", nazwa: "Zakaz sałaty!", odpowiedz: "A marchewka? A natka? Pytam dla kolegi." },
      { id: "grzadka", nazwa: "Własna grządka!", dobry: true },
    ]),
  }),

  final: Object.freeze([
    { scena: "film", kto: LESZY, tekst: "Przepraszam, a czemu ta koza nie ma kolorów?" },
    { scena: "film", kto: KAMERDYNER, tekst: "Jestem z innego filmu." },
    { scena: "tort", kto: SOWIEDZMIN, tekst: "Wyciągam srebrny miecz. … Komu tortu marchewkowego?" },
    {
      scena: "leszy",
      kto: LESZY,
      tekst: "Straszyłem tu co noc. Wszyscy mi machali. Może nadaję się do czegoś innego?",
    },
    {
      scena: "telegram",
      kto: "Telegram od Sowy Noir",
      tekst: "Zawsze winny jest kamerdyner. Nawet za drugim razem. STOP.",
    },
    {
      scena: "grzadka",
      kto: KAMERDYNER,
      tekst: "Własna grządka! Z tabliczką! Od dziś liżę tylko swoją sałatę. Słowo kamerdynera.",
    },
    {
      scena: "nagroda",
      kto: SOWIEDZMIN,
      tekst: "Leszy zostaje u Ciebie jako strach na wróble. A Ty masz mój zapasowy kubraczek. Hu.",
    },
  ]),

  nagroda:
    "Dostajesz strój Sowiedźmina i stracha na wróble „Leszy”! Leszy czeka na Sowiej Farmie. Oba zostają na zawsze.",
  nagrodaPowtorka: "Kubraczek i Leszego już masz. Leszy pozdrawia.",
  zaloz: "Załóż strój",
  naWyprawe: "Odwiedź Leszego na Farmie",
  zalozony: "Sówka nosi strój Sowiedźmina.",
});
