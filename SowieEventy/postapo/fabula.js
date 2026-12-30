// Event „Ostatnia czysta skarpetka” — fabuła (Analiza 20): zlecenie, finał ze skarpetkami i napisy w Dziupli, a także okno
// wanny na Farmie (wanna.js). `scena` to nazwa rysunku z grafiki.js, `kto` — kto mówi.

const SOWA = "Sowa Postapo";

export const FABULA = Object.freeze({
  slowa: Object.freeze({
    arkusz: "zapasy",
    nowa: "Koniec świata!",
    czeka: "czeka przy oknie",
    postepKarty: "Zadania",
    komplet: Object.freeze(["Wszystko czyste!", "Zostały skarpetki bez pary"]),
    rozwiazane: "Pranie zrobione",
    znaczek: "Tu są skrzynki z zapasami i wanna",
    postep: "Zadania",
    skrzynka: "Skrzynka z zapasami",
    graj: "Graj w Sowią Farmę",
    zamknij: "Ruszam dalej!",
    finalJeszczeRaz: "Zakończenie jeszcze raz",
  }),

  dymek: "Hu-hu! Za oknem jest strasznie dużo kurzu…",
  dymekPrzyjeta: "Hu-hu! Mydło to teraz złoto!",

  zlecenie: Object.freeze([
    { scena: "pustkowie", kto: SOWA, tekst: "Hu-hu. Przetrwaliśmy. Nie wiem dokładnie co, ale przetrwaliśmy." },
    {
      scena: "pralka",
      kto: SOWA,
      tekst: "Ktoś nastawił wielką pralkę na wirowanie MAX i zawirował cały świat. Najbardziej skarpetki.",
    },
    {
      scena: "wichura",
      kto: SOWA,
      tekst: "Wiatr porwał mi zapasy. Sześć skrzynek leci na Twoją farmę. W każdej jest mydło, a mydło to teraz złoto.",
    },
    {
      scena: "wanna",
      kto: SOWA,
      tekst: "Moja wanna stoi w Sowiogrodzie. Znajdź mydło i wypierz, co się da. Ja popilnuję. Z zamkniętymi oczami.",
    },
  ]),
  powrot: Object.freeze({
    scena: "pralka",
    kto: SOWA,
    tekst: "Ktoś znowu kręcił pokrętłem. Nie powiem kto. To byłam ja.",
  }),
  przyjmij: "Ruszam po mydło!",
  pozniej: "Później, mam czyste",
  poPrzyjeciu: "Skrzynki świecą na farmie, w Sowiogrodzie i w Lesie. Nowe spadają po nocy.",

  // Okno wanny na Farmie (wanna.js).
  wanna: Object.freeze({
    tytul: "Wanna na kółkach",
    mydlo: "Mydło",
    zagadka: "Co to jest? Jeszcze nie wiadomo. Potrzyj plamy palcem.",
    dalej: "Błoto schodzi. Trzyj dalej!",
    szoruj: "Szoruj",
    nastepne: "Następne ubranie",
    brak: "Nie ma mydła. Kostka leży w każdej skrzynce z zapasami.",
    brakPralnia: "Pralnia pod Bąbelkiem też daje kostkę za każdy wydany kosz.",
    zostaly: Object.freeze(["Skrzynki, które już spadły:", "Wszystkie skrzynki znalezione. Reszta spadnie po nocy."]),
    miejsca: Object.freeze({ farma: "na farmie", miasto: "w Sowiogrodzie", las: "w Lesie" }),
    komplet: "Wszystko czyste! Sowa Postapo czeka w Dziupli.",
    zamknij: "Zamknij",
    ubrania: Object.freeze({
      koszula: Object.freeze({ nazwa: "Biała koszula", po: "Od pięciu lat uchodziła za brązową." }),
      szalik: Object.freeze({ nazwa: "Bardzo długi szalik", po: "Ma cztery sowy długości." }),
      kalesony: Object.freeze({
        nazwa: "Kalesony w serduszka",
        po: "Należą do bardzo groźnego łowcy złomu. Prosił, żeby nie mówić którego.",
      }),
      kombinezon: Object.freeze({ nazwa: "Kombinezon ochronny", po: "Chroni przed wszystkim oprócz barszczu." }),
      peleryna: Object.freeze({ nazwa: "Peleryna bohatera", po: "Bohater czeka w szlafroku." }),
      rekaw: Object.freeze({
        nazwa: "Ostatnia czysta skarpetka",
        po: "Długa. Skórzana. Z guzikiem. Lepiej nie pytać.",
      }),
    }),
  }),

  // Finał — skarpetki do pary (final.js).
  skarpetki: Object.freeze({
    wstep: "Wszystko czyste! Zostały skarpetki. To jedyna rzecz, której się boję.",
    zacznij: "Paruj skarpetki",
    patrz: "Stuknij dwie takie same.",
    jedna: "Teraz znajdź drugą taką samą.",
    zle: "Prawie. Ale jednak nie.",
    skorzana: "Ta jest jakaś dziwna. Skórzana.",
    pary: Object.freeze([
      "Pierwsza para od końca świata!",
      "Druga para! Cywilizacja wraca.",
      "Trzecia para! Można już zaprosić gości.",
      "Czwarta para! Tylko spokojnie.",
      "Piąta para! Tego nie dokonał nikt.",
    ]),
    ostatnia: "Ta nie ma pary. Jest długa, skórzana i ma guzik…",
    odkryj: "To nie skarpetka!",
    nazwy: Object.freeze({
      paski: "skarpetka w paski",
      kropki: "skarpetka w kropki",
      gwiazdki: "skarpetka w gwiazdki",
      kratka: "skarpetka w kratkę",
      serduszka: "skarpetka w serduszka",
      rekaw: "długa skarpetka z guzikiem",
    }),
  }),

  final: Object.freeze([
    {
      scena: "rekaw",
      kto: SOWA,
      tekst: "To rękaw mojej kurtki! Szukam go od końca świata. Myślałam, że zjadła go pralka.",
    },
    {
      scena: "noga",
      kto: SOWA,
      tekst: "Przymierzyłam. Najlepiej leży na nodze. Kurtka zostaje bez rękawa, bo tak wyglądam groźniej.",
    },
    {
      scena: "prezent",
      kto: SOWA,
      tekst: "Dla Ciebie mam drugą kurtkę i strzelbę na skarpetki. Strzelamy tylko czystymi. Mamy zasady.",
    },
  ]),

  // Napisy silnika w oknie rzeczy eventu; samo okno rysuje wanna.js.
  kociolek: Object.freeze({
    tytul: "Wanna na kółkach",
    wstep: "Jedno mydło pierze jedno ubranie.",
    komplet: "Wszystko czyste! Sowa Postapo czeka w Dziupli.",
    zamknij: "Zamknij",
  }),

  nagroda:
    "Dostajesz strój Sowy Postapo i nową postać do walki! Sowa z Pustkowia czeka przed wyprawą na Sowiej Farmie. Zostają na zawsze.",
  nagrodaPowtorka: "Kurtkę i strzelbę na skarpetki już masz.",
  zaloz: "Załóż strój",
  naWyprawe: "Zobacz postać na Farmie",
  zalozony: "Sówka nosi strój Sowy Postapo.",
});
