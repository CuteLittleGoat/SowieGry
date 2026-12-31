// Event „Krytyczne Hu-hu” — fabuła i napisy w Dziupli: zaproszenie, strony podręczników, słowa stołu (stol.js), Kalendarz
// (final.js) i zakończenie. Same przygody są w przygody.js, krótkie teksty dla gier w event.js, a wróżby Złotej k20
// w shared/dziupla/rzut-dnia.js. `scena` to nazwa rysunku z grafiki.js. Mistrzem Gry jest Koza Kamerdyner: elegancka, uprzejma i liże wszystko, co leży na stole.

const KOZA = "Koza Kamerdyner";
const KALENDARZ = "Kalendarz";
// Niekciej mówi zawsze to samo.
const NIEKCIEJ = "Nie kce mi się.";

export const FABULA = Object.freeze({
  slowa: Object.freeze({
    arkusz: "przygody",
    nowa: "Podano przygodę!",
    czeka: "czeka z tacą przy oknie",
    postepKarty: "Kampania",
    komplet: Object.freeze(["Wszystkie przygody rozegrane!", "Zostało to, czego boi się każda drużyna"]),
    rozwiazane: "Mamy termin",
    znaczek: "Tu turla się coś do gry",
    postep: "Kampania",
    zamknij: "Do następnej sesji!",
    finalJeszczeRaz: "Zakończenie jeszcze raz",
    czytaj: "Czytaj",
    wroc: "Odłóż na półkę",
    sesja: "Zagraj!",
    sesjaJeszczeRaz: "Jeszcze raz",
    czekaSesja: "Wszystko leży na stole. Drużyna już podjada paluszki.",
  }),

  dymek: "Hu-hu! Ktoś stoi za oknem z tacą. Na tacy są kostki!",
  dymekPrzyjeta: "Hu-hu! Gramy! Kto ma ołówek?",

  zlecenie: Object.freeze([
    {
      scena: "drzwi",
      kto: KOZA,
      tekst: "Dobry wieczór. Stoisz przed drzwiami. Są dębowe. Za nimi czeka ktoś elegancki z tacą. To ja. Co robisz?",
    },
    {
      scena: "stol",
      kto: KOZA,
      tekst:
        "Dziś jestem Mistrzem Gry. Sowiedźmin już naostrzył oba ołówki, srebrny i stalowy. Niekciej przyszedł i się położył.",
    },
    {
      scena: "okno",
      kto: KOZA,
      tekst:
        "Umyłam wszystkie kostki. Językiem, bo tak najdokładniej. Położyłam je na parapecie, żeby wyschły, i otworzyłam okno.",
    },
    {
      scena: "przeciag",
      kto: KOZA,
      tekst:
        "Wtedy przyszedł przeciąg. Porwał kostki i cztery podręczniki prosto do Twoich gier. Trochę się kleją, więc daleko nie uciekną. Pomożesz?",
    },
  ]),
  powrot: Object.freeze({
    scena: "drzwi",
    kto: KOZA,
    tekst: "Dobry wieczór. Znowu umyłam kostki. Tak, znowu przy otwartym oknie. Lubię tradycję.",
  }),
  przyjmij: "Rzucam na inicjatywę!",
  pozniej: "Może później",
  poPrzyjeciu: "Znajdź podręcznik i kostki do jednej gry, a siadamy do stołu. Kolejność dowolna.",

  rozdzialy: Object.freeze([
    { tytul: "Neurosowa, edycja 1,5", zadania: ["ksiega-neurosowa", "kostki-k20", "sesja-neurosowa"], czeka: "" },
    { tytul: "Wypad 2½", zadania: ["ksiega-wypad", "cola", "sesja-wypad"], czeka: "" },
    { tytul: "Młotek Fantasy", zadania: ["ksiega-mlotek", "kostki-k10", "sesja-mlotek"], czeka: "" },
    { tytul: "Młotek 40 000", zadania: ["ksiega-40", "wiadro-k6", "sesja-mlotek40"], czeka: "" },
    {
      tytul: "Złota k20",
      zadania: ["zlota-k20"],
      czeka: "Jednej kostki brakuje na tacy. Tej najważniejszej. Poszukamy jej po czterech przygodach.",
    },
  ]),

  // Strony podręczników („Czytaj” przy znalezionej książce).
  listy: Object.freeze({
    "ksiega-neurosowa": Object.freeze({
      do: "Neurosowa, strona 7: Kim jesteś?",
      tekst:
        "Wybierz, co robisz od wojny i czego Ci od niej brakuje. Zwykle jest to kawa. Potem wybierz kolor gry. Chrom błyszczy, Rdza chrupie, a Rtęci proszę nie pić.",
      od: "Dopisek na marginesie: sprawdzone, chrupie. K. Kamerdyner",
    }),
    "ksiega-wypad": Object.freeze({
      do: "Wypad 2½, strona 1: Poradnik Przetrwania",
      tekst:
        "Krok pierwszy: nie wychodź. Krok drugi: skoro już wychodzisz, weź sweter. Krok trzeci: płacimy kapslami. Butelka to nie portfel, choć też brzęczy.",
      od: "Dopisek: kapsle mają smak mięty. Polecam niebieskie. K. Kamerdyner",
    }),
    "ksiega-mlotek": Object.freeze({
      do: "Młotek Fantasy, strona 23: Tabela profesji",
      tekst:
        "Rzuć k10. Od 1 do 3: szczurołap. Od 4 do 6: ktoś, kto zna szczurołapa. Od 7 do 9: rzepa. Dziesięć: rzuć jeszcze raz, szczurołap wyszedł po ser.",
      od: "Strony o magii zjadła kózka. Ja tylko oblizałam okładkę. K. Kamerdyner",
    }),
    "ksiega-40": Object.freeze({
      do: "Młotek 40 000, tom 40: Najważniejsza zasada",
      tekst:
        "Zasady są proste i mieszczą się w czterdziestu tomach. W razie sporu rację ma osoba, która dłużej malowała figurki. Błogosławiony, kto ma wolny czwartek.",
      od: "Dopisek: figurek nie lizać. Za późno. K. Kamerdyner",
    }),
  }),

  // Stół w Dziupli (stol.js).
  stol: Object.freeze({
    mistrz: KOZA,
    siadamy: "Siadamy!",
    wybierz: "Kim grasz?",
    losuj: "Rzuć k10 na profesję",
    losujJeszcze: "Jeszcze raz, nikt nie patrzył",
    wylosowano: "Tabela profesji mówi:",
    gram: "Gram!",
    scena: "Scena",
    coRobisz: "Co robisz?",
    rzuc: "Rzuć!",
    rzucZnowu: "Rzuć tym, co zostało",
    rzucPalcem: "Pstryknij kostki palcem albo stuknij „Rzuć!”.",
    rzucEkran: "Stuknij „Rzuć!”, a Sów-Boy policzy resztę.",
    prog: "Próg",
    szansa: "Szansa",
    dobre: "Dobre kostki",
    wprawa: "Punkty wprawy",
    wprawaOpis: "Stuknij złą kostkę, żeby ją obniżyć o 1.",
    zamien: "Zamień kostki",
    wartoZamienic: "Psst. Zamień kostki miejscami.",
    akcje: "Punkty akcji",
    drugaProba: "Został jeden punkt akcji. Co robisz teraz?",
    inaczej: "Spróbuję inaczej (1 punkt akcji)",
    poliz: "Poproszę o liźnięcie",
    trudno: "Niech będzie, co będzie",
    dalej: "Dalej",
    udane: "Udało się!",
    nieudane: "Oj.",
    // Po liźnięciu: komentarz Kozy Kamerdyner (po kolei).
    liz: Object.freeze([
      "Liz! Smakuje jak szóstka.",
      "Liz! Proszę bardzo. Teraz turla się z charakterem.",
      "Liz! Truskawkowa. Nie spodziewałam się.",
      "Liz! Przepraszam, zamyśliłam się. Ale chyba pomogło.",
    ]),
    lizEkran: "Liz! Ekran czysty jak nigdy. Liczę procenty od nowa.",
    lizWiadro: "Hurtem? Z przyjemnością. Liz, liz, liz, liz!",
    suchy: "Język mam już suchy jak wiór. Proszę herbaty i grać dalej.",
    punkty: "Punkty doświadczenia",
    udaneSceny: "Udane sceny",
    wroc: "Wróć do kampanii",
    jeszczeRaz: "Zagraj jeszcze raz",
  }),

  // Finał: największy potwór gier fabularnych (final.js).
  kalendarz: Object.freeze({
    wstep: "Cztery przygody rozegrane, złota kostka na tacy. Zostało już tylko… O nie. Światło gaśnie. To ON.",
    wejdz: "Kto to?",
    rozmowa: Object.freeze([
      {
        scena: "kalendarz",
        kto: KALENDARZ,
        tekst:
          "Jestem KALENDARZ! Pokonałem więcej drużyn niż wszystkie smoki razem. Kiedy następna sesja, co? No kiedy?",
      },
      {
        scena: "kalendarz",
        kto: KALENDARZ,
        tekst: "W poniedziałek nie może Sowiedźmin. We wtorek Sowa Postapo. A „zobaczymy” to nie jest dzień tygodnia!",
      },
      {
        scena: "kalendarz",
        kto: KOZA,
        tekst: "Trzeba namówić całą drużynę na jeden termin. Do tego służy złota k20. Proszę argument i rzut.",
      },
    ]),
    zacznij: "Do boju!",
    wybierz: "Czym przekonasz?",
    slucha: "słucha…",
    rzuc: "Rzuć złotą k20!",
    trzeba: "Wystarczy",
    premia: "Drużyna się waha: +5 do następnego rzutu.",
    dalej: "Kto następny?",
    ostatni: "A teraz TY!",
    // Kto siada do stołu: wymówka i trzy argumenty (`prog` — tyle trzeba wyrzucić na złotej k20).
    druzyna: Object.freeze([
      {
        id: "sowiedzmin",
        kto: "Sowiedźmin",
        wymowka: "Hu. W poniedziałki mam utopca, w środy bazyliszka.",
        argumenty: Object.freeze([
          { tekst: "Zabierz bazyliszka ze sobą", prog: 6, tak: "Hu. Zawsze chciał grać bardem. Przyjdziemy." },
          { tekst: "Zagrasz sobą", prog: 8, tak: "Sobą? Hu. Wreszcie ktoś, kogo rozumiem." },
          { tekst: "Zapłacimy", prog: 5, tak: "Trzeba było od tego zacząć." },
        ]),
        nie: "Hu.",
      },
      {
        id: "postapo",
        kto: "Sowa Postapo",
        wymowka: "We wtorek piorę. W środę suszę. W czwartek bronię prania.",
        argumenty: Object.freeze([
          { tekst: "U nas jest pralka", prog: 4, tak: "Z wirowaniem? Będę godzinę wcześniej." },
          { tekst: "Weź pranie, złożymy razem", prog: 7, tak: "Składacie skarpetki w pary? Wzruszyłam się." },
          { tekst: "Będzie ciepła zupa", prog: 9, tak: "Ciepła. I zupa. Pamiętam takie rzeczy." },
        ]),
        nie: "A jak ktoś mi zajmie sznurek?",
      },
      {
        id: "duszkolap",
        kto: "Sowa Duszkołap",
        wymowka: "W nocy dyżur, w dzień śpię, a wieczorem szukam kapci.",
        argumenty: Object.freeze([
          { tekst: "Kapcie są u nas", prog: 5, tak: "Tu są?! Szukałam ich od marca!" },
          { tekst: "Zgłaszam ducha pod stołem", prog: 7, tak: "Przyjmuję zgłoszenie. Przyjadę z kostkami." },
          { tekst: "Babcia pozwoliła", prog: 6, tak: "Babcia? Na piśmie? No to jestem." },
        ]),
        nie: "Muszę zapytać babcię.",
      },
      {
        id: "niekciej",
        kto: "Niekciej",
        wymowka: NIEKCIEJ,
        argumenty: Object.freeze([
          { tekst: "Przecież już tu leżysz", prog: 2, tak: NIEKCIEJ },
          { tekst: "Nie musisz nic robić", prog: 3, tak: NIEKCIEJ },
          { tekst: "Obok będzie koc", prog: 2, tak: NIEKCIEJ },
        ]),
        nie: NIEKCIEJ,
        dopisek: "Zapisuję: przyjdzie. A właściwie zostanie.",
      },
    ]),
    // Kalendarz maleje z każdą osobą przy stole.
    zdania: Object.freeze([
      "Ha! Nikt nie ma czasu. Nikt nigdy nie ma czasu!",
      "Jedna osoba? To jeszcze nie sesja, to rozmowa.",
      "Dwie… No dobrze, ale trzecia na pewno zachoruje.",
      "Trzy?! Zaraz kartki mi powypadają!",
      "Cała drużyna? Niemożliwe. Dobrze. To kiedy? Wszystko zajęte! Zostało tylko… dziś?",
    ]),
    dzis: "Dziś!",
    dzisRzut: "Złota k20 na DZIŚ. Trzeba wyrzucić 20.",
    jedynka: "Jeden. Krytyczna wpadka. Ha, ha, ha!",
    liz: "Pani pozwoli… to znaczy: kostka pozwoli.",
    lizPrzycisk: "Poproszę o liźnięcie",
    dwadziescia: "Liz! Oj, to nie była jedynka. To był okruszek. Pod spodem jest DWADZIEŚCIA!",
    koniec: "Mamy termin!",
  }),

  final: Object.freeze([
    {
      scena: "maly",
      kto: KALENDARZ,
      tekst: "Dziś? Ale na dziś nikt się nigdy nie umawia… Jest puste i takie ładne. Czy ja też mogę zagrać?",
    },
    {
      scena: "wszyscy",
      kto: KOZA,
      tekst:
        "Gracze obecni, herbata gorąca, kostki czyste. Służę od lat i nie widziałam piękniejszego widoku. Tylko trochę kapie mi z oka. Zliżę.",
    },
    {
      scena: "prezent",
      kto: KOZA,
      tekst:
        "Ten płaszcz jest dla Ciebie. Kto umie zebrać całą drużynę jednego dnia, ten jest prawdziwym Mistrzem Gry. A złota kostka przyda się w Dziupli. Raz dziennie powie, co Cię czeka.",
    },
  ]),

  nagroda: "Dostajesz strój Sowy Mistrza Gry i Złotą k20 do Dziupli. Zostają z Tobą na zawsze!",
  nagrodaPowtorka: "Płaszcz już masz, a Kalendarz znowu ma wolne.",
  zaloz: "Załóż płaszcz",
  zalozony: "Sówka nosi strój Sowy Mistrza Gry.",
  postaw: "Postaw Złotą k20",
});
