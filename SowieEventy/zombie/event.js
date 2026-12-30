// Event „Noc Żywych Warzyw” (Sowa Zombie) — dane. Wszystko dzieje się przy namiocie przychodni „Anty-Bul” na Farmie, jedno
// zadanie po drugim (`po`): `warta` — nocna obrona pola (okno pole.js, zasady obrona.js), `badanie` — praca z lekarzami
// (badania.js), `eliksir` — lek w Sowich Fiolkach (plansza: SowieFiolki/zlecenie.js). `cel` przy warcie to liczba nocy
// przespanych od poprzedniego zadania. Tu zmienia się kolejność i tempo eventu; siła zombiaków jest w obrona.js. Fabuła:
// fabula.js, rysunki: warzywa.js i grafiki.js.

// Znaczek eventu (siatka 40 × 40): zaspana marchewka z plastrem — na karcie w Dziupli i na kartach gier.
export const MARCHEWKA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">
  <path d="M19 12 C12 10 8 5 10 2 C15 2 19 6 20 11 C20 5 23 1 27 1 C30 4 27 9 21 12 Z" fill="#7fae6a" stroke="#3b2f4a" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M20 10 C28 10 33 14 32 20 C31 28 25 36 20 38 C15 36 9 28 8 20 C7 14 12 10 20 10 Z" fill="#c9b36a" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M10 27 L15 26 M30 28 L26 27" stroke="#9c8748" stroke-width="2" stroke-linecap="round"/>
  <circle cx="15" cy="19.6" r="4" fill="#ffffff" stroke="#3b2f4a" stroke-width="2"/><circle cx="25" cy="19.6" r="4" fill="#ffffff" stroke="#3b2f4a" stroke-width="2"/>
  <path d="M10.6 19 A4.4 4.4 0 0 1 19.4 19 Z M20.6 19 A4.4 4.4 0 0 1 29.4 19 Z" fill="#a7955a" stroke="#3b2f4a" stroke-width="1.8" stroke-linejoin="round"/>
  <circle cx="15" cy="21" r="1.4" fill="#3b2f4a"/><circle cx="25" cy="21" r="1.4" fill="#3b2f4a"/><ellipse cx="20" cy="28" rx="2.8" ry="3.2" fill="#6d3b54" stroke="#3b2f4a" stroke-width="1.8"/>
  <g transform="rotate(-24 28 12)"><rect x="22.6" y="9.6" width="10.8" height="5" rx="2.4" fill="#ffd9b8" stroke="#3b2f4a" stroke-width="1.8"/><path d="M26.6 9.8 V14.4 M29.6 9.8 V14.4" stroke="#d99f78" stroke-width="1.2"/></g>
</svg>`;

const zadanie = (typ, id, po, dane) =>
  Object.freeze({
    id,
    gra: "farma",
    typ,
    ...(po ? { po: Object.freeze([po]) } : {}),
    ...(typ === "warta" ? { licznik: "noce", cel: po ? 1 : 0, okrzyk: "Pole obronione!" } : {}),
    ...(typ === "badanie" ? { okrzyk: "Lekarze klaszczą!" } : {}),
    ...dane,
  });

export const ZOMBIE = Object.freeze({
  id: "zombie",
  nazwa: "Noc Żywych Warzyw",
  gosc: "Sowa Zombie",
  gotowy: true,
  // Koza Kamerdyner zostaje na zawsze w domu na Farmie i pomaga (SowiaFarma/sim/lodger.js); strój też zostaje.
  nagrody: Object.freeze(["lokator:kamerdyner", "skorka:zombie"]),
  piorkaZaPowtorke: 15,
  // Tytuł karty z lekiem w Sowich Fiolkach.
  karta: "Recepta z „Anty-Bulu”",
  // Namiot na Farmie: stoi od włączenia eventu do finału, można w nim przyjąć dyżur (SowiaFarma/ui/event-namiot.js).
  portal: "namiot",
  // Rysunki i napisy namiotu w świecie Farmy — wczytywane dopiero, gdy trwa event.
  swiat: () => import("./swiat.js"),
  znajdzka: Object.freeze({
    nazwa: "Mamy to!",
    nowaWarta: "Zapadła noc. Na polu ktoś ziewa… Zajrzyj do namiotu!",
    svg: MARCHEWKA_SVG,
  }),
  etapy: Object.freeze([
    Object.freeze({ po: Object.freeze(["lek"]), tekst: "Zanieś go lekarzom do namiotu na Farmie." }),
  ]),
  panel: Object.freeze({
    rozwiazal: "Gracz wyleczył wszystkie warzywa",
    czego: "zadań",
    nieprzyjal: "Gracz jeszcze nie przyjął dyżuru.",
    zdobyte: "Strój i lokator (Koza Kamerdyner) już zdobyte.",
    wylaczenie: "Obronione noce i wyniki badań zostaną zapisane",
    powtorka: "Gracz zacznie bronić pola od pierwszej nocy. Zdobyty strój i Koza Kamerdyner w domu zostają. Na pewno?",
  }),
  wskazowki: Object.freeze([
    zadanie("warta", "noc-1", "", {
      tytul: "Pierwsza noc",
      tresc: "Osiem zombiaków śpi na noszach. Jeden chrapie w tonacji c-moll.",
      podpowiedz: "Zombiaki szukają wolnej grządki. Uśpij je poduszkami.",
    }),
    zadanie("badanie", "mikroskop", "noc-1", {
      tytul: "Pod mikroskopem",
      tresc: "Zarazek nosi muszkę. Czarno-białą. Skądś to znamy.",
      podpowiedz: "Wypatrz winnego zarazka w kropli rosy. Dr Gałka trzyma lampkę.",
    }),
    zadanie("warta", "noc-2", "mikroskop", {
      tytul: "Druga noc",
      tresc: "Cebule zdjęły po trzy piżamy. Wszyscy płakali, nikt nie wie czemu.",
      podpowiedz: "Prześpij noc na Farmie i wróć do namiotu.",
    }),
    zadanie("badanie", "slina", "noc-2", {
      tytul: "Bank śliny",
      tresc: "Słoik śliny Kozy Kamerdyner. Pełny. Z pianką.",
      podpowiedz: "Kozie Kamerdyner musi pocieknąć ślinka. Tylko od czego?",
    }),
    zadanie("eliksir", "lek", "slina", {
      gra: "fiolki",
      okrzyk: "Lek zmieszany!",
      tytul: "Lek na zombie, wersja 1",
      tresc: "Zielony, bulgocze i trochę beczy.",
      podpowiedz: "Ułóż recepturę w Sowich Fiolkach.",
      najpierw: "Najpierw potrzebna jest ślina. Słoik czeka w namiocie na Farmie.",
      dalej: "Zanieś go lekarzom do namiotu na Farmie.",
    }),
    zadanie("warta", "noc-3", "lek", {
      tytul: "Trzecia noc",
      tresc: "Wielka Dynia usnęła. Pomógł jej ktoś, komu się nie chciało.",
      podpowiedz: "Prześpij noc na Farmie. Podobno idzie coś dużego.",
    }),
    zadanie("badanie", "ziewniecie", "noc-3", {
      tytul: "Brakujący składnik",
      tresc: "Trzy ziewnięcia Niekcieja w słoiku. Nie otwierać za kierownicą.",
      podpowiedz: "Złap w słoik prawdziwe ziewnięcie Niekcieja.",
    }),
    zadanie("warta", "leczenie", "ziewniecie", {
      okrzyk: "Wszyscy zdrowi!",
      tytul: "Wielkie leczenie",
      tresc: "Warzywa zdrowe i wyspane. Sowa Zombie też, ale piżamę zostawia.",
      podpowiedz: "Prześpij noc na Farmie i weź konewkę z lekiem.",
    }),
  ]),
});
