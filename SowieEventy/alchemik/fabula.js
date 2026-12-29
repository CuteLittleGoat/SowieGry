// Event „Eliksir Dobrego Hu-hu” — fabuła (Analiza 16, rozdz. 3): zlecenie, finał i napisy w Dziupli. Używają jej Sowia
// Dziupla i okno kociołka na Farmie (silnik/zbiory.js). `scena` to nazwa rysunku z grafiki.js, `kto` — kto mówi.

const ALCHEMIK = "Sowa Alchemik";

export const FABULA = Object.freeze({
  slowa: Object.freeze({
    arkusz: "receptury",
    nowa: "Nowy przepis!",
    czeka: "czeka przy oknie",
    postepKarty: "Składniki",
    komplet: Object.freeze(["Mamy wszystkie składniki!", "Czas uwarzyć eliksir"]),
    rozwiazane: "Eliksir gotowy",
    znaczek: "Tu zbierasz składniki",
    postep: "Składniki",
    graj: "Graj w Sowią Farmę",
    zamknij: "Dziękuję!",
    finalJeszczeRaz: "Zakończenie jeszcze raz",
  }),

  dymek: "Hu-hu! Coś kolorowego dymi za oknem…",
  dymekPrzyjeta: "Hu-hu! Pomożemy uwarzyć eliksir!",

  zlecenie: Object.freeze([
    { scena: "kichniecie", kto: ALCHEMIK, tekst: "A-psik! … Och. Dzień dobry." },
    {
      scena: "sciana",
      kto: ALCHEMIK,
      tekst: "Warzyłam Eliksir Dobrego Hu-hu. Kichnęłam. Teraz mam pięć pustych fiolek i jedną bardzo kolorową ścianę.",
    },
    {
      scena: "kozka",
      kto: ALCHEMIK,
      tekst: "Poprosiłam kózkę o nowe fiolki. Przyniosła FIOŁKI. A potem je zjadła.",
    },
    {
      scena: "farma",
      kto: ALCHEMIK,
      tekst:
        "Na Farmie rośnie wszystko, czego mi trzeba. Zbieraj jak zwykle, a ja z każdej rzeczy złapię jedną kropelkę koloru.",
    },
  ]),
  powrot: Object.freeze({ scena: "kichniecie", kto: ALCHEMIK, tekst: "Pamiętasz mnie? Kichnęłam." }),
  przyjmij: "Pomogę!",
  pozniej: "Może później",
  poPrzyjeciu: "Zbieraj na Farmie jak zwykle. Wszystko, co zbierzesz, zostaje u Ciebie.",

  // Finał — sortowanie fiolek (final.js).
  fiolki: Object.freeze({
    wstep: "Pięć esencji! Teraz trzeba tylko uważać, żeby nikt nie… nie… a-PSIK!",
    zacznij: "Posortuj kolory",
    proba: "Próba z trzema kolorami",
    eliksir: "Eliksir Dobrego Hu-hu",
    poProbie: "Pięknie! Teraz prawdziwy eliksir.",
    dalej: "Do dzieła!",
    zadanie: "Zbierz każdy kolor w osobnej fiolce.",
    cofnij: "Cofnij",
    pomoz: "Pomóż mi",
  }),

  final: Object.freeze([
    { scena: "gotowe", kto: ALCHEMIK, tekst: "Każdy kolor na swoim miejscu. Masz do tego skrzydło." },
    {
      scena: "prezent",
      kto: ALCHEMIK,
      tekst: "Weź ten stojak, mnie i tak zaraz znowu zakręci w dziobie.",
    },
  ]),

  // Okno kociołka w Sowiogrodzie.
  kociolek: Object.freeze({
    tytul: "Kociołek Sowy Alchemik",
    wstep: "Bul, bul. Jeszcze brakuje kilku kropelek.",
    komplet: "Wszystkie esencje gotowe! Sowa Alchemik czeka w Dziupli.",
    zamknij: "Zamknij",
  }),

  nagroda: "Dostajesz nową grę: Sowie Fiolki! I strój Sowy Alchemik. Zostają z Tobą na zawsze!",
  nagrodaPowtorka: "Stojak i gogle już masz.",
  zagraj: "Zagraj teraz",
  zaloz: "Załóż strój",
  zalozony: "Sówka nosi strój Sowy Alchemik.",
});
