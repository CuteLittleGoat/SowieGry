// Event „Kto liże cukierki?” — fabuła (Analiza 15, rozdz. 3): zlecenie, podejrzani, finał i napisy w Dziupli.
// Używa jej tylko Sowia Dziupla; gry mają treści wskazówek z event.js.
// `scena` to nazwa rysunku z grafiki.js, `kto` — kto mówi.

const NOIR = "Sowa Noir";
const KAMERDYNER = "Koza Kamerdyner";

export const FABULA = Object.freeze({
  // Napisy Dziupli: karta na tablicy, znaczek na karcie gry, arkusz (Teczka sprawy) i przyciski.
  slowa: Object.freeze({
    arkusz: "sledztwo",
    nowa: "Nowa sprawa!",
    czeka: "czeka przy oknie",
    postepKarty: "Śledztwo",
    komplet: Object.freeze(["Mamy wszystkie wskazówki!", "Wskaż winnego"]),
    rozwiazane: "Sprawa rozwiązana",
    znaczek: "Tu czeka wskazówka",
    postep: "Wskazówki",
    zamknij: "Zamknij sprawę",
    finalJeszczeRaz: "Finał jeszcze raz",
  }),

  // Napis Sówki, gdy gość siada w oknie z nową sprawą.
  dymek: "Hu-hu! Ktoś siedzi na naszym parapecie…",
  dymekPrzyjeta: "Hu-hu! Bierzemy tę sprawę!",

  zlecenie: Object.freeze([
    { scena: "zlecenie", kto: NOIR, tekst: "Padał deszcz. W tym mieście zawsze pada, gdy ktoś liże cukierki." },
    {
      scena: "zlecenie",
      kto: NOIR,
      tekst: "Cukiernica w Dziupli była pełna. Rano też była pełna. Ale wszystkie cukierki… były mokre.",
    },
    {
      scena: "zlecenie",
      kto: NOIR,
      tekst: "Ktoś je liże i odkłada z powrotem. Potrzebuję kogoś, kto zna te okolice. Kogoś takiego jak Ty.",
    },
  ]),
  // Od drugiej edycji pierwsza kwestia jest inna.
  powrot: Object.freeze({
    scena: "zlecenie",
    kto: NOIR,
    tekst: "Myślałam, że to koniec. A jednak. Cukierki znowu są mokre.",
  }),
  przyjmij: "Przyjmuję sprawę",
  pozniej: "Może później",
  poPrzyjeciu: "W każdej grze ukryła się jedna wskazówka. Szukaj złotej lupy!",

  pytanie: "Mamy wszystkie wskazówki. Kto liże cukierki?",
  podejrzani: Object.freeze([
    { id: "dzik", nazwa: "Dzik", odpowiedz: "Chrum! Ja bym je zjadł w całości. Z papierkami." },
    { id: "kamerdyner", nazwa: "Koza Kamerdyner", winny: true },
    { id: "dymek", nazwa: "Pan Dymek", odpowiedz: "Pracu pracu! Nie mam nawet języka!" },
  ]),

  final: Object.freeze([
    {
      scena: "przylapana",
      kto: KAMERDYNER,
      tekst: "Meee… Były takie słodkie. Lizałam tylko po jednym razie. Każdy. Codziennie.",
    },
    {
      scena: "werdykt",
      kto: NOIR,
      tekst: "Zawsze winny jest kamerdyner. Nawet gdy ma rogi. Sprawa zamknięta.",
    },
    {
      scena: "zgoda",
      kto: KAMERDYNER,
      tekst: "Przepraszam wszystkich! Od dziś liżę tylko te z własnego słoika. Jest podpisany.",
    },
  ]),

  nagroda: "Dostajesz strój Sowy Noir. Zostaje z Tobą na zawsze!",
  nagrodaPowtorka: "Ten kapelusz już masz. Pasuje Ci.",
  zaloz: "Załóż teraz",
  zalozony: "Sówka nosi strój Sowy Noir.",
});
