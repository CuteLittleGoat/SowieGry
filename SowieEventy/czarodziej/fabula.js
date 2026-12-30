// Event „Listy z Wysokiej Dziupli” — fabuła (Analiza 18): zlecenie, treść listów, zaklęcia, zakończenie i napisy
// w Dziupli. Używa jej tylko Sowia Dziupla; gry mają krótkie odpowiedzi adresatów z event.js. `scena` to nazwa rysunku
// z grafiki.js, `kto` — kto mówi.

const CZARODZIEJ = "Sowa Czarodziej";

export const FABULA = Object.freeze({
  slowa: Object.freeze({
    arkusz: "poczta",
    nowa: "Magiczna poczta!",
    czeka: "czeka przy oknie",
    postepKarty: "Listy",
    komplet: Object.freeze(["Wszystkie listy doręczone!", "Na dnie torby coś jest"]),
    rozwiazane: "Listy doręczone",
    znaczek: "Tu ktoś czeka na list",
    postep: "Doręczone listy",
    zamknij: "Dziękuję!",
    finalJeszczeRaz: "Zakończenie jeszcze raz",
    czytaj: "Czytaj",
    wroc: "Wróć do torby",
  }),

  dymek: "Hu-hu! Na parapecie stoi wielka torba. I ktoś za nią…",
  dymekPrzyjeta: "Hu-hu! Poczta leci!",

  zlecenie: Object.freeze([
    { scena: "torba", kto: CZARODZIEJ, tekst: "Hu-hu! Poczta! Uff. Przyszłam pieszo. To długa historia." },
    {
      scena: "miotla",
      kto: CZARODZIEJ,
      tekst: "Rzuciłam na miotłę zaklęcie, żeby szybciej latała. Działa! Poleciała tak szybko, że beze mnie.",
    },
    {
      scena: "zamek",
      kto: CZARODZIEJ,
      tekst: "A ja mam osiem listów ze Szkoły Magii Wysoka Dziupla. Pieszo skończę je roznosić na emeryturze.",
    },
    {
      scena: "listy",
      kto: CZARODZIEJ,
      tekst: "Ty znasz tu wszystkich i masz dwa zdrowe skrzydła. W każdej grze ktoś czeka na list. Pomożesz?",
    },
  ]),
  powrot: Object.freeze({
    scena: "torba",
    kto: CZARODZIEJ,
    tekst: "To znowu ja. Naprawiłam miotłę! Lata jeszcze szybciej. Znowu beze mnie.",
  }),
  przyjmij: "Rozniosę listy!",
  pozniej: "Może później",
  poPrzyjeciu: "Szukaj w grach postaci i kopert w złotym blasku. Doręczony list możesz przeczytać.",

  // Listy do przeczytania po doręczeniu: `do` i `od` — nagłówek i podpis; odpowiedź adresata jest w event.js (`tresc`).
  listy: Object.freeze({
    dymek: Object.freeze({
      do: "Szanowny Panie Dymku!",
      tekst:
        "Krzyczy Pan „pracu pracu” tak głośno, że słychać Pana w naszej najwyższej wieży. Prosimy o przerwę na herbatę. Herbata jest w kopercie.",
      od: "Klasa pierwsza",
    }),
    dzik: Object.freeze({
      do: "Szanowny Dziku!",
      tekst:
        "Regulamin biblioteki zabrania zjadać książki. Nawet jeśli są o truflach. Prosimy o zwrot tej, która została.",
      od: "Biblioteka zamkowa",
    }),
    chmurka: Object.freeze({
      do: "Droga Chmurko!",
      tekst: "We wtorek mamy zawody na miotłach. Prosimy nie padać. A jeśli musisz, to chociaż na drużynę gości.",
      od: "Kółko latania na miotłach",
    }),
    kozka: Object.freeze({
      do: "Złota Kózko!",
      tekst:
        "Na lekcji mieliśmy zamienić kamienie w złoto. Wyszły nam trzy złote kozy. Czy to Twoja rodzina? Zjadły już tablicę.",
      od: "Klasa trzecia",
    }),
    sasiadki: Object.freeze({
      do: "Drogie Sąsiadki!",
      tekst: "Wiem, że słuchacie przez ścianę, jak śpiewam w wannie. Dziękuję. To moja jedyna publiczność.",
      od: "Duch z drugiego piętra",
    }),
    myszka: Object.freeze({
      do: "Droga Myszko!",
      tekst:
        "W naszym zamku schody same wychodzą na spacer. Podobno u Ciebie chodzi podłoga. Jak Ty trafiasz do łóżka? My szukamy od środy.",
      od: "Klasa druga, nadal na schodach",
    }),
    roman: Object.freeze({
      do: "Szanowny Panie Romanie!",
      tekst: "Pańskie listy zawsze przychodzą mokre. Suszymy je na smoku. Bardzo to polubił. Prosimy pisać częściej.",
      od: "Poczta zamkowa i smok",
    }),
    babcia: Object.freeze({
      do: "Kochana Babciu!",
      tekst:
        "Dziękujemy za trzysta par skarpet. Nas jest tylko czterdzieści, więc ubraliśmy też zbroje na korytarzu. Już nie szczękają z zimna.",
      od: "Cały zamek",
    }),
  }),

  // Finał: dziewiąty list i trzy zaklęcia (final.js, plansze według `id`).
  zaklecia: Object.freeze({
    wstep:
      "Torba pusta! A nie, czekaj… Na dnie leży jeszcze jeden list. Bez adresu! To na pewno niewidzialny atrament.",
    zacznij: "Weź różdżkę",
    zadanie: "Połącz gwiazdki po kolei: przesuń palcem albo stukaj.",
    pomoz: "Pomóż mi",
    dalej: "Następne zaklęcie",
    lista: Object.freeze([
      Object.freeze({ id: "swiec", nazwa: "Świeć-hu!", po: "Koperta się świeci! Teraz widać, gdzie był adres." }),
      Object.freeze({ id: "pokaz", nazwa: "Pokaż-hu!", po: "Są litery! „Do: Sówki”. Ojej, to list do nas!" }),
      Object.freeze({ id: "otworz", nazwa: "Otwórz-hu!", po: "Pieczęć pękła!" }),
    ]),
  }),

  final: Object.freeze([
    {
      scena: "zaproszenie",
      kto: "List z zamku",
      tekst: "„Droga Sówko! Kto umie doręczyć list chmurze, ten umie czarować. Przyjmujemy Cię do naszej szkoły!”",
    },
    {
      scena: "powrotMiotly",
      kto: CZARODZIEJ,
      tekst: "O, jest i moja miotła! Była nad morzem. Przywiozła mi pocztówkę i nic nie żałuje.",
    },
    {
      scena: "prezent",
      kto: CZARODZIEJ,
      tekst: "A to Twój szkolny strój: szata, okulary i szalik. Czapka czasem mruczy. To normalne.",
    },
  ]),

  nagroda: "Dostajesz strój Sowy Czarodziej. Zostaje z Tobą na zawsze!",
  nagrodaPowtorka: "Szalik już masz. W zamku zimą się przydaje.",
  zaloz: "Załóż strój",
  zalozony: "Sówka nosi strój Sowy Czarodziej.",
});
