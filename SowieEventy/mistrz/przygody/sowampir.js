// Event „Krytyczne Hu-hu” — teksty przygody. Sowampir: Przebieranki: nocne miasto eleganckich sowampirów, które piją barszcz i bardzo się ukrywają.
// Rzut: garść k10. Zasady kostek są w ../zasady.js, budowa sceny w budowa.js.
import { bohater, glos, niekciej, odpowiedz, pomysl, przygoda, rozmowa, zart } from "./budowa.js";

export const SOWAMPIR = przygoda({
  gosc: "piorkolog",
  zasada:
    "Szóstka i więcej to sukces, a potrzebne są cztery. Czerwone kostki są głodne: przy jedynce burczy w brzuchu.",
  wstep:
    "Nocą miasto należy do sowampirów. Piją barszcz, śpią w łóżkach z wiekiem i nikt nie może się o nich dowiedzieć. To Wielkie Przebieranki. Dziś bal, a Książę Miasta zgubił maskę!",
  powitanie: {
    kto: "dr Pawcio, Piórkolog",
    tekst: "Bladość? To nie choroba, to styl. Przepisuję pelerynę i dużo falban.",
    odpowiedzi: [
      zart("Czy to po mnie widać?", "Skądże. Tylko peleryna, kły i to „muahaha”. Nikt nie zgadnie."),
      zart("Co z czosnkiem?", "Tylko do pizzy. I potem dwa dni nie szeptać nikomu do ucha."),
      zart("A słońce?", "Pióra płowieją, a potem trzeba farbować. Straszna sprawa."),
    ],
  },
  krytyk: "Dwie dziesiątki! Peleryna powiewa sama, choć okna zamknięte.",
  bohaterowie: [
    bohater(
      "hrabina",
      "Hrabina Falbana",
      "Klub Falban. Trzysta lat, czterysta falban.",
      [2, 2, 5, 3],
      ["Wejście z powiewem", "Wchodzi, peleryna szumi, świece gasną z wrażenia. Kłopot podaje jej krzesło."],
    ),
    bohater(
      "poeta",
      "Poeta z Poddasza",
      "Klub Westchnień. Rymuje „noc” i „koc”.",
      [1, 4, 4, 3],
      ["Wiersz o zmierzchu", "Czyta zwrotkę o smutnym nietoperzu. Kłopot chlipie w rękaw i prosi o tomik."],
    ),
    bohater(
      "motocyklistka",
      "Motocyklistka Mgła",
      "Klub Skórek. Jeździ tylko tam, gdzie nie wolno.",
      [4, 5, 2, 1],
      ["Kółko na tylnym kole", "Wrrrum! Robi kółko wokół kłopotu. Kłopotowi kręci się w głowie i siada."],
    ),
    bohater(
      "opiekun",
      "Opiekun Nietoperzy",
      "Klub Futerek. Ma trzydzieści w rękawie.",
      [3, 3, 2, 4],
      ["Trzydzieści z rękawa", "Fru! Trzydzieści nietoperzy przytula kłopot naraz. Kłopot robi się miękki."],
    ),
    bohater(
      "bankier",
      "Bankier o Północy",
      "Klub Krawatów. Zegarek ma na każdej nóżce.",
      [2, 3, 5, 2],
      ["Umowa drobnym drukiem", "Kłopot podpisuje, zanim doczyta. Od teraz mieszka na innej ulicy."],
    ),
    bohater(
      "kaptur",
      "Nieśmiały spod Kaptura",
      "Klub Kapturów. Myśli, że straszy. Jest uroczy.",
      [4, 2, 2, 4],
      ["Zniknięcie", "Naciąga kaptur i znika. Razem z nim znika kłopot. Wraca tylko kaptur, z ciastkiem."],
    ),
  ],
  sceny: [
    {
      id: "bramka",
      tytul: "Klub Pod Czosnkiem",
      tekst:
        "Trop maski prowadzi do klubu. Na bramce stoi Ochroniarz. Pyta każdego: „Czy jesteś sowampirem?”. Dobra odpowiedź to „Jakim znowu sowampirem?”.",
      pomysly: [
        pomysl(
          "s",
          "Podaj mu skrzydło na siłę",
          "Ściskacie sobie skrzydła. Jego robi się zielone. „VIP”, piszczy i odsuwa sznur.",
          "Zgniata Ci mankiet i bardzo przeprasza. W ramach przeprosin wpuszcza tylnym wejściem. Z ciastkiem.",
        ),
        pomysl(
          "o",
          "Wejdź, jakby klub był Twój",
          "Rzucasz mu płaszcz i mówisz „jak zwykle”. Biegnie po „jak zwykle”. Droga wolna.",
          "Klub naprawdę jest jego. Śmieje się i daje Ci zniżkę na szatnię. Szatnia łączy się z salą.",
        ),
        pomysl(
          "w",
          "Zatrzepocz rzęsami",
          "Ochroniarz się czerwieni pod maską i zapomina, o co pytał. Pyta o rozmiar kapelusza.",
          "Rzęsa wpada Ci do oka. Prowadzi Cię do lustra. W lustrze nikogo nie ma. „Aaa, rozumiem!”, mruga.",
        ),
        pomysl(
          "a",
          "Zamów barszcz. Ciemny, z uszkami",
          "To było hasło! Uszka z pieczarkami to nawet hasło dla zarządu.",
          "Barszcz cieknie Ci po brodzie. „Taki strój?”, pyta. „Taki strój”. Wchodzicie z oklaskami.",
        ),
      ],
      rozmowa: rozmowa(
        "Ochroniarz",
        "Impreza zamknięta. Tylko dla zupełnie zwykłych sów.",
        odpowiedz("w", "Ładna peleryna", "To fartuch! Zwykły, czarny, jedwabny fartuch do ziemi…"),
        odpowiedz("o", "Jesteśmy tak zwykli, że aż nudni", "Nuda potwierdzona. Proszę ziewnąć do pieczątki."),
        odpowiedz("a", "Pachnie barszczem", "To… perfumy. „Burak o Północy”. Nikomu ani słowa."),
      ),
      glos: glos("Sowiedźmin", "Hu. Na takich mam srebrny miecz. Ale oni mają bufet, więc dziś odpuszczę."),
    },
    {
      id: "lustra",
      tytul: "Sala Luster",
      zajawka: "Sto luster i ani jednego odbicia.",
      tekst:
        "W garderobie stoi sto luster. Sowampiry się w nich nie odbijają, więc nikt nie wie, że ma sałatkę na dziobie. Panuje rozpacz.",
      pomysly: [
        pomysl(
          "s",
          "Ustaw lustra w labirynt",
          "Wszyscy gubią się i odnajdują na nowo. Przy okazji ktoś znajduje wstążkę od maski.",
          "Lustra jadą jak domino. Ostatnie otwiera ukryte drzwi. Siedem lat szczęścia, licząc od tyłu.",
        ),
        pomysl(
          "o",
          "Udawaj czyjeś odbicie",
          "Hrabia podnosi skrzydło, Ty też. „Ależ ja jestem przystojny!”, woła i oddaje Wam wstążkę.",
          "Kichasz, a on nie. „To odbicie jest zepsute!”, krzyczy i idzie do kierownika. Droga wolna.",
        ),
        pomysl(
          "w",
          "Zostań lustrem dla wszystkich",
          "„Prawy wąs wyżej. Pięknie”. Ustawia się kolejka i każdy coś wie o masce.",
          "Mówisz szczerze o jednym kapeluszu. Obraza trwa minutę. Potem wszyscy wyrzucają swoje i dziękują.",
        ),
        pomysl(
          "a",
          "Zjedz sałatkę z ich dziobów",
          "Elegancko, widelczykiem. Sala lśni, wdzięczność bez granic i jeszcze rzodkiewka na drogę.",
          "Sałatka była ozdobą. Modną. Od teraz modne jest jej nie mieć, a to Twoja zasługa.",
        ),
      ],
      rozmowa: rozmowa(
        "Baron Bez Odbicia",
        "Proszę powiedzieć szczerze. Jak ja wyglądam? Od 1743 roku nie wiem.",
        odpowiedz("w", "Dostojnie i świeżo", "Świeżo! W moim wieku! Zapiszę to na wieku. Na tym od łóżka."),
        odpowiedz("o", "Kapelusz jest tyłem", "Od 1743 roku?! …Nikt mi nie powiedział. Dziękuję."),
        odpowiedz("a", "Jak kremówka z malinką", "Z malinką? Ach, to nos. Ale dziękuję, kremówki są eleganckie."),
      ),
      glos: glos("Sowa Cyberpunk", "U nas lustra same mówią, że dobrze wyglądasz. Za dopłatą."),
    },
    {
      id: "lowca",
      tytul: "Łowca Sowampirów",
      zajawka: "Ma czosnek, latarkę i zero drzemek.",
      tekst:
        "W zaułku czyha Łowca Sowampirów. Naszyjnik z czosnku, osinowy ołówek i krótki wzrok. Szuka od dwudziestu lat i jeszcze nikogo nie znalazł.",
      pomysly: [
        pomysl(
          "s",
          "Ponieś mu ciężką torbę",
          "Torba waży tyle co szafa, bo to szafa. Łowca prostuje plecy i mówi: „Sowampir by nie pomógł”.",
          "Torba się otwiera i wypada sto ząbków czosnku. Zbieracie razem do rana. Prawie.",
        ),
        pomysl(
          "o",
          "Przyznaj się do wszystkiego",
          "„Jestem sowampirem”. „Tak, a ja Świętą Sową!”, śmieje się. Nikt mu tak nie poprawił humoru.",
          "Świeci Ci latarką w oczy i widzi zmęczenie. Każe iść spać. Lekarz by lepiej nie doradził.",
        ),
        pomysl(
          "w",
          "Zapytaj, kiedy miał urlop",
          "Łowca siada na krawężniku. Nigdy. Piszecie razem podanie i idzie nad morze.",
          "Zaczyna opowiadać o pracy. O czwartej rano zasypia Ci na ramieniu. Przykrywasz go peleryną.",
        ),
        pomysl(
          "a",
          "Zrób z czosnku grzanki",
          "Pachnie tak, że Łowca zdejmuje cały naszyjnik. Bez czosnku jest zwykłą głodną sową.",
          "Kichasz po trzeciej. „Uczulenie na czosnek? Biedactwo!” i daje Ci swój szalik.",
        ),
      ],
      rozmowa: rozmowa(
        "Łowca",
        "Stać! Czy ktoś z Was śpi w dzień, a nocą chodzi w pelerynie?",
        odpowiedz("w", "A Pan nie śpi wcale", "…Kawa. Od dwudziestu lat kawa. Ktoś to w końcu zauważył."),
        odpowiedz("o", "My tylko z pralni", "Peleryny z pralni! To tłumaczy ostatnie dziesięć lat."),
        odpowiedz("a", "Kupimy ten czosnek", "Naprawdę? Trzy główki za dwa. Wreszcie interes się kręci!"),
      ),
      glos: glos("Sowa Czarodziej", "Kupił ode mnie wykrywacz sowampirów. To był czajnik. Też świszczy."),
    },
    {
      id: "dentysta",
      tytul: "Nocny Dentysta",
      zajawka: "Kolejka z kłami. Każdy trochę się boi.",
      tekst:
        "Nocny Dentysta poleruje kły przed balem. Maska była tu wczoraj! Ale sekretarka mówi, że bez wizyty nic nie powie. Fotel czeka.",
      pomysly: [
        pomysl(
          "s",
          "Odkręć zacięty fotel",
          "Fotel jedzie w górę aż pod sufit. Tam leży karteczka: „Maska poszła na bal”.",
          "Fotel kręci się jak karuzela. Dentysta kupuje bilet. Sekretarka z radości mówi wszystko.",
        ),
        pomysl(
          "o",
          "Siadaj pierwszy na fotel",
          "Cała poczekalnia wzdycha z podziwu. Kontrola trwa minutę, a naklejka „Dzielny kieł” jest Twoja.",
          "Krzyczysz, zanim dentysta wejdzie. Poczekalnia krzyczy z Tobą. Wszystkim od razu lżej.",
        ),
        pomysl(
          "w",
          "Potrzymaj kogoś za skrzydło",
          "Stary hrabia ściska Ci pióra i szepcze, kto wczoraj wynosił maskę. Potem dostaje naklejkę.",
          "Trzymasz za skrzydło wieszak. Wieszak jest dzielny, a hrabia się śmieje i już się nie boi.",
        ),
        pomysl(
          "a",
          "Zjedz miskę ciągutek",
          "Teraz przyda się dentysta. Wchodzicie bez kolejki, a on lubi gadać przy pracy.",
          "Ciągutka skleja Ci dziób. Odpowiadasz „mhm” na każde pytanie i dostajesz wszystkie odpowiedzi.",
        ),
      ],
      rozmowa: rozmowa(
        "Dentysta",
        "Szeroko otworzyć. Ile barszczu dziennie? Prawdę proszę.",
        odpowiedz("a", "Jeden garnek", "Garnek. Ładnie. Pan hrabia mówił „kropelkę” i miał uszko za kłem."),
        odpowiedz("w", "Ma Pan spokojne skrzydła", "Trzysta lat praktyki. Na początku trzęsły się nawet ściany."),
        odpowiedz("o", "Zęby myję po każdym balu", "Pierwszy pacjent od stu lat! Naklejka od razu, proszę."),
      ),
      glos: niekciej("dostał naklejkę „Dzielny kieł”. Zębów nie ma, ale naklejka pasuje."),
    },
    {
      id: "barszczbank",
      tytul: "Bank Barszczu",
      zajawka: "Czerwone zapasy miasta. Pachnie majerankiem.",
      tekst:
        "Bank Barszczu pilnuje czerwonych zapasów miasta. Ktoś zastawił tu maskę Księcia za dwie wazy. Oddadzą ją za podpis, uśmiech albo wpłatę.",
      pomysly: [
        pomysl(
          "s",
          "Otwórz sejf z pokrywką",
          "To wielki garnek. Podnosisz pokrywkę jednym skrzydłem, a w środku bulgocze kwit na maskę.",
          "Pokrywka robi BRZDĘK na całą dzielnicę. Kasjer wychodzi, mówi „ciii” i załatwia Was szybciej.",
        ),
        pomysl(
          "o",
          "Zażądaj wszystkiego",
          "„Wszystkiego dobrego!”, dodajesz. Kasjer się rozkleja i podpisuje, gdzie trzeba.",
          "„Wszystkiego? Proszę”. Dostajecie wszystkie formularze. W ostatnim jest zakładka: kwit.",
        ),
        pomysl(
          "w",
          "Uśmiechnij się. Z kłami",
          "Uśmiech na pół okienka! Kasjerka przyjmuje go jako wpłatę i wydaje resztę: dołeczek.",
          "Do kła przyczepił się burak. Kasjerka się śmieje, a śmiech kasjerki otwiera każdy zamek.",
        ),
        pomysl(
          "a",
          "Sprawdź jakość zapasów",
          "Siorb. „Za mało majeranku”. Zarząd się rumieni i daje Ci posadę, kwit i chochlę.",
          "Zostaje pół zapasów. Kasjer liczy, liczy i mówi, że teraz przynajmniej zmieści się raport.",
        ),
      ],
      rozmowa: rozmowa(
        "Kasjerka",
        "Wpłata, wypłata czy uszka na procent?",
        odpowiedz("a", "Ile procent?", "Dziesięć uszek od setki. Z grzybami jedenaście."),
        odpowiedz("w", "Świetny kolor lakieru", "„Burak Klasyczny”! Nikt nigdy nie zauważa. Dziękuję!"),
        odpowiedz("o", "To napad. Na zupę", "Napady do okienka drugiego. Tylko łyżkę trzeba mieć swoją."),
      ),
      glos: glos("dr Pawcio, Piórkolog", "Barszcz trzy razy dziennie. Zapobiega bladości i nudzie."),
    },
    {
      id: "ksiaze",
      tytul: "Bal u Księcia",
      tekst:
        "Północ, świece, walc. Książę Miasta chowa się za zasłoną. Bez maski każdy zobaczy jego sekret: Książę jest kogutem. O świcie będzie piał!",
      pomysly: [
        pomysl(
          "s",
          "Podnieś zasłonę razem z nim",
          "Niesiesz go przez salę jak sztandar. Goście myślą, że to taki pokaz. Owacja na stojąco.",
          "Karnisz spada, Książę też, prosto w tort. Z tortem na głowie wygląda lepiej niż w masce.",
        ),
        pomysl(
          "o",
          "Zapiej razem z nim",
          "„Kukuryku!” Najpierw Ty, potem hrabina, potem cała sala. Nowy zwyczaj! Nikt nic nie podejrzewa.",
          "Wychodzi Ci „kuku-hu”. Książę poprawia Cię głośno i pięknie. Cisza… i wielkie brawa.",
        ),
        pomysl(
          "w",
          "Zatańcz z Księciem walca",
          "Raz, dwa, trzy, maska wskakuje w obrocie. Sala wzdycha. Książę szepcze: „Dziękuję, ko-ko”.",
          "Depczecie sobie po łapkach i śmiejecie się na głos. Z takim śmiechem maska jest niepotrzebna.",
        ),
        pomysl(
          "a",
          "Zagadaj go przy bufecie",
          "Przy trzecich uszkach zdejmuje kaptur sam. Goście patrzą, kiwają głowami i podają chrzan.",
          "Zjadacie cały bufet. Goście szukają uszek, nie sekretów. Książę zakłada maskę w spokoju.",
        ),
      ],
      rozmowa: rozmowa(
        "Książę Miasta",
        "Ko… khm. To znaczy: któż śmie zaglądać za zasłonę?",
        odpowiedz("w", "Ma Pan piękny grzebień", "To… korona. Czerwona, miękka korona. Ale dziękuję."),
        odpowiedz("o", "Wszyscy i tak wiedzą", "WSZYSCY?! …I nikt nic nie mówił? Jacy oni mili."),
        odpowiedz("a", "Ziarenko?", "Nie, dzię… no, jedno. Ko. Dwa. Tylko proszę nie patrzeć."),
      ),
      glos: glos("dr Pawcio, Piórkolog", "Diagnoza: zdrowy kogut. Zalecenie: piać i się nie wstydzić."),
    },
  ],
  konce: [
    "Maski nie ma, więc cały bal zakłada na głowy serwetki. Książę mówi, że to najlepsze Przebieranki od trzystu lat.",
    "Maska pasuje, tylko do góry nogami. Nikt nie śmie nic powiedzieć. Od jutra wszyscy tak noszą.",
    "Bal trwa, barszcz się leje. Trochę wylało się na mnie. Zniknęło. Proszę nie pytać, ja też jestem elegancka.",
    "O świcie Książę pieje, a całe miasto z nim. Wielkie Przebieranki uratowane: nikt nic nie widział i wszyscy świetnie się bawili!",
  ],
});
