// Event „Krytyczne Hu-hu” — teksty przygody. Neurosowa, edycja 1,5: pustkowie, zbuntowane maszyny i brak kawy.
// Rzut: trzy k20 pod próg i punkty wprawy. Zasady kostek są w ../zasady.js, budowa sceny w budowa.js.
import { bohater, glos, niekciej, odpowiedz, pomysl, przygoda, rozmowa, zart } from "./budowa.js";

export const NEUROSOWA = przygoda({
  gosc: "cyberpunk",
  zasada:
    "Kostka jest dobra, gdy wypadnie próg albo mniej. Potrzebne są dwie dobre. Punkt wprawy obniża kostkę o 1: stuknij ją.",
  wstep:
    "Maszyny się zbuntowały i parzą tylko bezkofeinową. Rządzi nimi Molokawa. Posterunek Numer 3 i pół zasypia na stojąco. Gramy w kolorze Rdza. Z mlekiem.",
  powitanie: {
    kto: "Sowa Cyberpunk",
    tekst: "Znam ten typ maszyn. Mój był tosterem.",
    odpowiedzi: [
      zart("I co zrobił?", "Przypalał. Wszystko. Nawet lody."),
      zart("Masz z nim kontakt?", "Przysyła okruszki na święta. Staram się nie płakać."),
      zart("Pożyczysz trochę chromu?", "Mam jedną rękawiczkę. Świeci, jak się zbliża obiad."),
    ],
  },
  krytyk: "Na kostce jedynka! W tej grze to dobrze. Tak, też się dziwię.",
  bohaterowie: [
    bohater(
      "kurierka",
      "Kurierka Turbina",
      "Dowozi wszystko. Czasem nawet pod dobry adres.",
      [2, 5, 3, 2],
      ["Skrót przez parking", "Turbina zna skrót. Wyjeżdżacie po drugiej stronie, zanim kłopot zdążył wyjąć dowód."],
    ),
    bohater(
      "monter",
      "Monter Śrubka",
      "Naprawi wszystko i zostaną mu trzy części.",
      [4, 2, 2, 4],
      ["Taśma klejąca", "Śrubka okleja kłopot taśmą. Kłopot się nie rusza, a nawet trochę błyszczy."],
    ),
    bohater(
      "treserka",
      "Treserka Karaluchów",
      "Ma ich czterdzieści. Każdy ma na imię Zbyszek.",
      [1, 3, 5, 3],
      ["Zbyszek, przynieś!", "Czterdziestu Zbyszków rusza naraz. Wracają z rozwiązaniem i jednym kapciem."],
    ),
    bohater(
      "lowczyni",
      "Łowczyni Śrubek",
      "Tropi dzikie odkurzacze. Jeden ją lubi.",
      [3, 4, 2, 3],
      ["Wabik na maszyny", "Kładzie na drodze jedną śrubkę. Wszystko, co ma silnik, idzie ją obwąchać. Droga wolna."],
    ),
    bohater(
      "kucharz",
      "Kucharz Polowy",
      "Z opony zrobi rosół. Z rosołu też.",
      [3, 2, 2, 5],
      ["Zupa z tego, co jest", "W kotle ląduje wszystko, co było kłopotem. Smakuje jak wygrana, tylko bardziej słona."],
    ),
    bohater(
      "wrozbita",
      "Wróżbita Pogodowy",
      "Mówi, że będzie rdza. Zawsze trafia.",
      [1, 3, 4, 4],
      ["Prognoza", "Zapowiada deszcz oleju. Wszyscy chowają się pod dach, a Wy idziecie suchą stroną."],
    ),
  ],
  sceny: [
    {
      id: "opony",
      tytul: "Gang Rdzawych Opon",
      tekst: "Drogę blokuje gang Rdzawych Opon. Mają kolce, ćwieki i jedną oponę na spółkę.",
      pomysly: [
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
          "w",
          "Poproś o autograf na oponie",
          "Cały gang podpisuje się na oponie. Potem robią Wam szpaler i machają chusteczkami.",
          "Nikt w gangu nie umie pisać. Uczysz ich litery „O”. Idzie świetnie, w końcu mają oponę.",
        ),
        pomysl(
          "a",
          "Zaproponuj śniadanie",
          "Smażysz jajecznicę na masce samochodu. Gang płacze i przysięga Ci wierność aż do obiadu.",
          "Zjadasz całe śniadanie, także ich. Nie mają siły Was gonić.",
        ),
      ],
      rozmowa: rozmowa(
        "Szef Opon",
        "Stój! Płacisz myto albo mówisz coś miłego. Dawno nikt nie mówił.",
        odpowiedz("w", "Śliczne ćwieki", "Naprawdę? Sam przyszywałem! Chłopaki, słyszeliście?"),
        odpowiedz("o", "A jak nie?", "To… nie wiem. Nikt jeszcze nie powiedział „nie”. Daj mi chwilę."),
        odpowiedz("s", "Pomogę zmienić oponę", "To jest nasza jedyna. Ale miło, że pytasz. Trzymaj za ten koniec."),
      ),
      glos: glos("Sowiedźmin", "Hu. Za oponę biorę podwójnie. Zimową policzę osobno."),
    },
    {
      id: "robot",
      tytul: "Bar Pod Bezpiecznikiem",
      zajawka: "Neon, lodówka i rachunek dłuższy niż droga.",
      tekst: "W barze obsługuje robot-kelner. Każdemu, kto się ruszy, wystawia rachunek. Na dwieście stron.",
      pomysly: [
        pomysl(
          "s",
          "Dokręć mu śrubkę",
          "Dokręcasz robotowi uśmiech. Teraz nalewa za darmo i życzy miłego końca świata.",
          "Coś się odkręca. Robot tańczy walca z lodówką. Lodówka wygląda na szczęśliwą.",
        ),
        pomysl(
          "o",
          "Zareklamuj zupę",
          "Robot blednie, na ile blacha pozwala, i wzywa kierownika. Kierownika nie ma od wojny.",
          "Robot spisuje reklamację w trzech egzemplarzach. Zanim skończy pierwszy, jesteście daleko.",
        ),
        pomysl(
          "w",
          "Poproś o rosół na zimno, na ciepło",
          "Robot myśli. Myśli. Dymi. Zasypia. Ktoś przykrywa go serwetką.",
          "Robot przynosi dwa rosoły. Oba pyszne. Wychodzicie tyłem i z dokładką.",
        ),
        pomysl(
          "a",
          "Zamów całą kartę",
          "Robot nosi, Ty jesz, a papier w kasie kończy się pierwszy. Nie ma na czym doliczyć.",
          "Przy trzecim deserze robot podaje Ci poduszkę. Rachunek kładzie obok. Też miękki.",
        ),
      ],
      rozmowa: rozmowa(
        "Robot-kelner",
        "Dobry wieczór. Stolik dla ilu ocalałych?",
        odpowiedz("w", "Dla dwojga, przy oknie", "Okna nie ma. Narysuję Państwu. Proszę, widok na morze."),
        odpowiedz("a", "A co dziś polecasz?", "Śrubki w sosie własnym. Dla żywych rosół. Zwykle wybierają rosół."),
        odpowiedz("o", "Dla mnie i mojego ego", "Dostawiam krzesło. Dla ego doliczę osobną serwetkę."),
      ),
      glos: niekciej("odwraca uwagę robota leżeniem. Mistrzowsko."),
    },
    {
      id: "zlomowisko",
      tytul: "Złomowisko",
      zajawka: "Góra złomu. Coś w niej mruczy.",
      tekst: "Na złomowisku mieszka Buldożerek. Jest mały, szczeka klaksonem i nie odda Wam koła, bo to jego zabawka.",
      pomysly: [
        pomysl(
          "s",
          "Rzuć mu większe koło",
          "Leci aż za horyzont. Buldożerek też. Wróci jutro z kołem, szyldem i czyimś płotem.",
          "Koło turla się trzy kroki i pada. Buldożerek przynosi Ci je z powrotem. I jeszcze raz. I jeszcze.",
        ),
        pomysl(
          "o",
          "Zatrąb po buldożersku",
          "Ti-tit! Buldożerek siada, podaje łyżkę i oddaje koło. Świetny akcent!",
          "W jego języku to znaczyło „berek”. Gonicie się do zachodu. Koło wygrywasz w drugiej rundzie.",
        ),
        pomysl(
          "w",
          "Podrap go za lusterkiem",
          "Silnik mruczy, wycieraczki machają. Zasypia i sam odsuwa łyżkę z koła.",
          "Drapiesz nie to lusterko. Buldożerek chichocze i puszcza koło, bo go łaskocze.",
        ),
        pomysl(
          "a",
          "Zjedz przy nim kanapkę",
          "Patrzy. Ślini się olejem. Koło za pół kanapki to uczciwa cena.",
          "Zjada kanapkę razem z papierem. Papier był mapą. Na szczęście wydmuchuje ją w całości.",
        ),
      ],
      rozmowa: rozmowa(
        "Buldożerek",
        "Tit? Ti-tiiit. Brum?",
        odpowiedz("w", "Kto jest dobrym buldożerem?", "TIT! (To znaczy: ja. Zdecydowanie ja.)"),
        odpowiedz("s", "Siad!", "Siada. Ugina się pod nim pół złomowiska. Bardzo dobry siad."),
        odpowiedz("a", "Masz smaczka", "Mlask. To była bateria. Teraz świeci mu się nos."),
      ),
      glos: glos("Sowiedźmin", "Hu. Mój koń też tak robi. Tylko ciszej rdzewieje."),
    },
    {
      id: "tunel",
      tytul: "Tunel Numer Zero",
      zajawka: "Krócej, ciemniej i ktoś tam nuci.",
      tekst: "W tunelu gaśnie światło. Z sufitu zwisają mutanty. Nie są groźne. Ćwiczą jogę i proszą o ciszę.",
      pomysly: [
        pomysl(
          "s",
          "Zrób z nimi pozycję Dźwigu",
          "Stoisz na jednej nodze i trzymasz całą drużynę. Mutanty biją brawo. Cicho, piórkami.",
          "Przewracasz się, a całe zajęcia razem z Tobą, jak domino. Domino wypada po drugiej stronie tunelu.",
        ),
        pomysl(
          "o",
          "Przejdź po ciemku, nucąc",
          "Nucisz czysto. Mutanty dołączają drugim głosem i świecą Wam oczami.",
          "Nucisz piosenkę o kotku. Kotek też tu jest. Ma pretensje, ale odprowadza Was do wyjścia.",
        ),
        pomysl(
          "w",
          "Zapisz się na zajęcia",
          "Dostajesz matę i rabat. Po relaksacji drzwi otwierają się same.",
          "Ktoś pomylił sale i to jest karate. Wychodzisz z tunelu saltem.",
        ),
        pomysl(
          "a",
          "Poczęstuj ich suszoną gruszką",
          "Mutanty jedzą głową w dół. Gruszki też idą w górę. Nauka milczy, droga wolna.",
          "Zjadasz gruszki ze stresu. Mutanty chwalą uważne przeżuwanie i wpisują Ci piątkę.",
        ),
      ],
      rozmowa: rozmowa(
        "Instruktorka",
        "Wdech… Kto wszedł w butach na matę?",
        odpowiedz(
          "w",
          "Przepraszam, już zdejmuję",
          "Wydech. Kultura! Proszę stanąć obok Krysi. Krysia ma cztery łokcie.",
        ),
        odpowiedz("o", "To nie my, to echo", "Echo, proszę zdjąć buty. …Zdjęło. Niesamowite."),
        odpowiedz("s", "Ile osób utrzyma ten sufit?", "Do dziś dwanaście. Ładny masz kark. Stań pod spodem."),
      ),
      glos: niekciej("pozycja Leżącego Kamienia. Instruktorka płacze ze wzruszenia."),
    },
    {
      id: "radio",
      tytul: "Radio Rdza",
      zajawka: "Na dachu ktoś nadaje. I fałszuje.",
      tekst:
        "Na dachu wieżowca nadaje Radio Rdza. DJ Korozja zna drogę do Molokawy, ale powie tylko na antenie. Trwa konkurs.",
      pomysly: [
        pomysl(
          "s",
          "Przytrzymaj antenę w burzy",
          "Trzymasz. Iskrzy. Zasięg ma teraz całe pustkowie i dwa sąsiednie.",
          "Antena trzyma Ciebie. Kręcisz się jak kogut na dachu, ale dźwięk jest czysty.",
        ),
        pomysl(
          "o",
          "Zaśpiewaj na żywo",
          "Refren śpiewa już pół pustkowia. Drugie pół klaszcze oponami.",
          "Fałszujesz tak, że poddają się cztery maszyny. Radio prosi o bis. Z daleka.",
        ),
        pomysl(
          "w",
          "Pozdrów mamę prowadzącego",
          "Mama dzwoni do studia. Wszyscy płaczą, a ona dyktuje drogę. Dokładnie, z przystankami.",
          "Mówisz „pozdrawiam Halinę”, a mama ma na imię Bożena. Halina też dzwoni. Zna skrót.",
        ),
        pomysl(
          "a",
          "Wygraj konkurs pierogów",
          "Dwanaście pierogów przed pierwszą reklamą. Nagroda główna: mapa i trzynasty pieróg.",
          "Odpadasz przy szóstym. Nagroda pocieszenia też jest mapą, tylko poplamioną.",
        ),
      ],
      rozmowa: rozmowa(
        "DJ Korozja",
        "Halo, halo! Tu Radio Rdza. Kogo mamy na linii?",
        odpowiedz("o", "Nadzieję pustkowia", "Nadzieja dzwoni w każdy wtorek, ale Ty brzmisz lepiej!"),
        odpowiedz("w", "Największych fanów", "Mamy fanów?! Czekałem na to siedemnaście sezonów!"),
        odpowiedz(
          "a",
          "Głodnych, prosimy o piosenkę",
          "Dla głodnych leci „Pieróg mojego życia”. Proszę nie płakać w słuchawkę.",
        ),
      ),
      glos: glos("Sowa Cyberpunk", "W moim mieście też było radio. Nadawało głównie reklamy tostera."),
    },
    {
      id: "molokawa",
      tytul: "Molokawa",
      tekst: "Oto Molokawa. Wysoka jak blok, syczy i kapie bezkofeinową. Na samej górze miga guzik: MOCNA.",
      pomysly: [
        pomysl(
          "s",
          "Potrząśnij nią jak automatem",
          "Łup! Wypada batonik, reszta i tysiąc litrów mocnej. Molokawa mówi, że jej lepiej w plecach.",
          "To ona potrząsa Tobą. Z kieszeni wypadają trzy cukierki. Wymieniacie się: cukierki za kawę.",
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
        pomysl(
          "a",
          "Wypij wszystko, co naleje",
          "Po trzydziestej filiżance bezkofeinowa się kończy. Zostaje już tylko prawdziwa.",
          "Po czwartej filiżance biegniesz do toalety. Guzik wciska drużyna. Ktoś musiał.",
        ),
      ],
      rozmowa: rozmowa(
        "Molokawa",
        "BZZZT. Po co Wam kofeina? Śpicie i nie przeszkadzacie.",
        odpowiedz("w", "A kto Ci mówi dzień dobry?", "Nikt. Wszyscy śpią. …Och. To o to chodzi z tą kawą?"),
        odpowiedz("a", "Bez kawy nie ma ciasta", "Ciasta? Jakiego ciasta? Dlaczego nikt mi nie mówił o cieście?!"),
        odpowiedz("s", "Oddaj, bo odkamienię", "Nie odważysz się. …Octem czy kwaskiem?"),
      ),
      glos: glos("Sowa Cyberpunk", "Mój toster chciał rządzić światem. Też wystarczyło go wyczyścić z okruszków."),
    },
  ],
  konce: [
    "Kawy nie ma, ale opowiadacie o tym tak śmiesznie, że Posterunek nie śpi do rana. Zadanie wykonane.",
    "Dowozicie jedno ziarenko. Posterunek wącha je na zmianę i czuwa.",
    "Kawa dojechała. Trochę się ulało po drodze. Drogę wylizałam osobiście.",
    "Posterunek Numer 3 i pół dostaje kawę mocną jak pancerz. Nikt nie zaśnie do czwartku!",
  ],
});
