// Event „Krytyczne Hu-hu” (Koza Kamerdyner jako Mistrz Gry) — dane. Cztery przygody, każda z podręcznikiem i kostkami do
// znalezienia w grach, a potem sesją przy stole w Dziupli (`sesja`: stol.js, zasady kostek: zasady.js, teksty: przygody.js).
// Kolejność przygód wybiera gracz. Po czterech sesjach otwiera się złota k20, a po niej finał z Kalendarzem (final.js).
// Trzy następne przygody to dodatek (`dodatek: true`): nie liczą się do kompletu, można je rozegrać przed zakończeniem albo
// po nim, a za wszystkie trzy jest osobna nagroda (`nagrodyDodatku`). Zadania dodatku stoją na końcu listy, więc w każdej grze
// najpierw czeka rzecz potrzebna do zakończenia.
// Tu zmienia się trudność szukania; progi biegów i liczników są takie jak w poprzednich eventach. Rysunki rzeczy: rzeczy.js.
import { obrazekRzeczy } from "./rzeczy.js";

// Znaczek eventu (siatka 40 × 40): kostka k20 z sowimi oczami — na karcie w Dziupli i na kartach gier.
export const KOSTKA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">
  <path d="M7 14 L8 3 L17 8 Z M33 14 L32 3 L23 8 Z" fill="#7a5bd0" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M20 4 L35 12.5 V29 L20 37.5 L5 29 V12.5 Z" fill="#a78bf0" stroke="#3b2f4a" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M20 4 L9 27 H31 Z" fill="#cbb8fa" stroke="#3b2f4a" stroke-width="2" stroke-linejoin="round"/><path d="M5 12.5 L9 27 L5 29 M35 12.5 L31 27 L35 29 M9 27 L20 37.5 L31 27" fill="none" stroke="#3b2f4a" stroke-width="1.8" stroke-linejoin="round"/>
  <circle cx="14.4" cy="18.6" r="5" fill="#ffffff" stroke="#3b2f4a" stroke-width="2.2"/><circle cx="25.6" cy="18.6" r="5" fill="#ffffff" stroke="#3b2f4a" stroke-width="2.2"/>
  <circle cx="15.2" cy="19" r="2.3" fill="#3b2f4a"/><circle cx="24.8" cy="19" r="2.3" fill="#3b2f4a"/><path d="M17.6 24 H22.4 L20 28.4 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="1.6" stroke-linejoin="round"/>
</svg>`;

const rzecz = (id, dane) => Object.freeze({ id, svg: obrazekRzeczy(id), ...dane });
// Sesja przy stole w Dziupli: `przygoda` — wpis w przygody.js, `po` — co musi leżeć na stole.
const sesja = (przygoda, po, dane) =>
  Object.freeze({ id: `sesja-${przygoda}`, typ: "sesja", gra: "", przygoda, po: Object.freeze(po), ...dane });

// Rzecz i sesja z dodatku.
const zDodatku = (zadanie) => Object.freeze({ ...zadanie, dodatek: true });

const SESJE = Object.freeze(["sesja-neurosowa", "sesja-wypad", "sesja-mlotek", "sesja-mlotek40"]);

export const MISTRZ = Object.freeze({
  id: "mistrz",
  nazwa: "Krytyczne Hu-hu",
  gosc: "Koza Kamerdyner",
  gotowy: true,
  // Strój i złota kostka do Dziupli (shared/dziupla/items.js, raz dziennie „rzut dnia”) zostają na zawsze.
  nagrody: Object.freeze(["skorka:mistrz", "ozdoba:zabawka:zlota-k20"]),
  // Za trzy przygody z dodatku: „Miejsce Sówki” w Dziupli, też na zawsze.
  nagrodyDodatku: Object.freeze(["ozdoba:miejsce:kapec"]),
  piorkaZaPowtorke: 15,
  // Tytuł karty z colą w Sowich Fiolkach i dokąd iść z gotową.
  karta: "Przepis z podręcznika",
  poEliksirze: Object.freeze({ tekst: "Do Dziupli", adres: "../index.html#przygody" }),
  // Event mieszka w Dziupli; na Farmie nie stawia niczego poza włazem.
  portal: "dziupla",
  swiat: () => import("./swiat.js"),
  znajdzka: Object.freeze({
    nazwa: "Krytyczny sukces!",
    czeka: "Coś się tu turla!",
    polowa: "Coś błyszczy pod ogonem!",
    svg: KOSTKA_SVG,
  }),
  etapy: Object.freeze(
    [
      ["ksiega-neurosowa", "kostki-k20"],
      ["ksiega-wypad", "cola"],
      ["ksiega-mlotek", "kostki-k10"],
      ["ksiega-40", "wiadro-k6"],
      ["ksiega-lochy", "kostki-smoczki"],
      ["ksiega-kapciulhu", "kapec"],
      ["ksiega-sowampir", "barszcz"],
    ].map((po) => Object.freeze({ po: Object.freeze(po), tekst: "Komplet! Siadamy do stołu w Dziupli." })),
  ),
  panel: Object.freeze({
    rozwiazal: "Gracz ustalił termin następnej sesji",
    czego: "punktów kampanii",
    nieprzyjal: "Gracz jeszcze nie rzucił na inicjatywę.",
    zdobyte: "Strój i Złota k20 już zdobyte.",
    wylaczenie: "Znalezione rzeczy i rozegrane przygody zostaną zapisane",
    powtorka: "Gracz zacznie szukać kostek i podręczników od zera. Zdobyty strój i Złota k20 zostają. Na pewno?",
  }),
  wskazowki: Object.freeze([
    rzecz("ksiega-neurosowa", {
      gra: "runner",
      typ: "bieg",
      od: 1200,
      co: 300,
      ulga: Object.freeze({ o: 200, min: 600, odWyniku: 400 }),
      przypomnienie: "Krytyczne Hu-hu: po Mieście lata podręcznik",
      tytul: "Podręcznik „Neurosowa”",
      tresc: "Okładka z rdzy, spis treści z kawy. Edycja 1,5, bo resztę zjadły maszyny.",
      podpowiedz: "Szeleści za Miastem, ponad kilometr od startu. Pachnie rdzą.",
    }),
    rzecz("kostki-k20", {
      gra: "sowa3",
      typ: "bieg",
      od: 1500,
      co: 250,
      ulga: Object.freeze({ o: 250, min: 750, odWyniku: 500 }),
      przypomnienie: "Krytyczne Hu-hu: coś się turla po torach",
      tytul: "Trzy kostki k20",
      tresc: "Na każdej wypadło 13. Sprawdzone dwadzieścia razy.",
      podpowiedz: "Turlają się po torach. Dwadzieścia ścianek to prawie koło.",
    }),
    sesja("neurosowa", ["ksiega-neurosowa", "kostki-k20"], {
      tytul: "Molokawa nie śpi",
      tresc: "Posterunek Numer 3 i pół dostał prawdziwą kawę. Nikt nie spał trzy dni.",
      podpowiedz: "Potrzebny podręcznik „Neurosowa” i trzy k20.",
    }),
    rzecz("ksiega-wypad", {
      gra: "farma",
      typ: "licznik",
      licznik: "noce",
      cel: 2,
      wGrze: "Właz do schronu",
      svg: obrazekRzeczy("wlaz"),
      tytul: "Podręcznik „Wypad 2½”",
      tresc: "Leżał pod włazem. Trochę świeci, więc można czytać pod kołdrą.",
      podpowiedz: "Za dwie noce na ulicy w Sowiogrodzie pojawi się właz. Nikt go nie zamawiał.",
    }),
    rzecz("cola", {
      gra: "fiolki",
      typ: "eliksir",
      po: Object.freeze(["ksiega-wypad"]),
      okrzyk: "Psss! Cola gotowa!",
      tytul: "Hu-hu Cola Kwantowa",
      tresc: "Kapsel zostaje. W tej grze to pieniądze.",
      podpowiedz: "Przepis był na ostatniej stronie. Ułóż go w Sowich Fiolkach.",
      najpierw: "Przepis jest w podręczniku. Najpierw znajdź właz w Sowiogrodzie.",
    }),
    sesja("wypad", ["ksiega-wypad", "cola"], {
      tytul: "Pranie nigdy się nie zmienia",
      tresc: "Pralka Schronu 113½ znowu pierze. Jedna skarpetka i tak zginęła.",
      podpowiedz: "Potrzebny podręcznik „Wypad 2½” i butelka coli. Na sucho nikt nie gra.",
    }),
    rzecz("ksiega-mlotek", {
      gra: "ogrody",
      typ: "licznik",
      cel: 1,
      tytul: "Podręcznik „Młotek Fantasy”",
      tresc: "Rozdział o magii zjadła kózka. Od rana lewituje.",
      podpowiedz: "Złap jedną złotą kózkę. Przy następnej sprawdź, co żuje.",
    }),
    rzecz("kostki-k10", {
      gra: "szklarnia",
      typ: "licznik",
      cel: 2,
      tytul: "Dwie kostki k10",
      tresc: "Ktoś je posiał. Wyrosły, ale tylko do dziesięciu.",
      podpowiedz: "Oddaj dwa zamówienia. Przy trzecim coś wykiełkuje.",
    }),
    sesja("mlotek", ["ksiega-mlotek", "kostki-k10"], {
      tytul: "Cień nad Miednicheimem",
      tresc: "Zielony księżyc wisi, gdzie wisiał. Szczuroludzie nadal nie istnieją i bardzo dziękują.",
      podpowiedz: "Potrzebny podręcznik „Młotek Fantasy” i dwie k10.",
    }),
    rzecz("ksiega-40", {
      gra: "jumper",
      typ: "bieg",
      od: 300,
      co: 60,
      ulga: Object.freeze({ o: 50, min: 150, odWyniku: 80 }),
      przypomnienie: "Krytyczne Hu-hu: wysoko lata coś mrocznego",
      tytul: "Podręcznik „Młotek 40 000”",
      tresc: "To tom czterdziesty. Trzydzieści dziewięć poprzednich to spis treści.",
      podpowiedz: "Unosi się ponad 300 m nad ziemią. Jest tak mroczny, że chmury zapalają przy nim lampkę.",
    }),
    rzecz("wiadro-k6", {
      gra: "trojki",
      typ: "licznik",
      cel: 2,
      tytul: "Wiadro k6",
      tresc: "Sto kostek. Wszystkie się kleją, bo Koza Kamerdyner miała wolny wieczór.",
      podpowiedz: "Po dwóch wygranych planszach zagrzechocze pod kafelkiem. Zbij go.",
    }),
    sesja("mlotek40", ["ksiega-40", "wiadro-k6"], {
      tytul: "Kocyk dla Imperatora",
      tresc: "Imperator śpi pod kocykiem. Całą galaktykę słychać, jak chrapie, czyli jest pokój.",
      podpowiedz: "Potrzebny podręcznik „Młotek 40 000” i wiadro k6. Tak, całe.",
    }),
    rzecz("zlota-k20", {
      gra: "pupil",
      typ: "zbior",
      licznik: "opieka",
      cel: 4,
      po: SESJE,
      tytul: "Złota k20",
      tresc: "Sowi Pupil ją wysiadywał. Myślał, że to jajko. Oddał, bo nie chciała piszczeć.",
      podpowiedz: "Sowi Pupil na czymś siedzi i nie chce wstać. Nakarm go, umyj i pobaw się z nim.",
    }),

    // ---------- Dodatek: trzy przygody ----------
    zDodatku(
      rzecz("ksiega-lochy", {
        gra: "sowa3",
        typ: "bieg",
        od: 1500,
        co: 250,
        ulga: Object.freeze({ o: 250, min: 750, odWyniku: 500 }),
        przypomnienie: "Krytyczne Hu-hu: po torach jedzie podręcznik",
        tytul: "Podręcznik „Lochy i Smoczki”",
        tresc: "Trzysta stron. Dwieście to lista mieczy, a sto to lista smoczków.",
        podpowiedz: "Jedzie po torach na małym smoku. Smok nie ma biletu.",
      }),
    ),
    zDodatku(
      rzecz("kostki-smoczki", {
        gra: "pupil",
        typ: "zbior",
        licznik: "opieka",
        cel: 3,
        tytul: "Dwie k20 ze smoczkiem",
        tresc: "Sowi Pupil ciamkał je na zmianę. Jedna gra, druga usypia.",
        podpowiedz: "Sowi Pupil coś ciamka i nie chce pokazać co. Zajmij się nim trochę.",
      }),
    ),
    zDodatku(
      sesja("lochy", ["ksiega-lochy", "kostki-smoczki"], {
        tytul: "Smok bez smoczka",
        tresc: "Dolna Wieczerza śpi. Smok też, tylko czasem mu się odbije na pomarańczowo.",
        podpowiedz: "Potrzebny podręcznik „Lochy i Smoczki” i dwie k20 ze smoczkiem.",
      }),
    ),
    zDodatku(
      rzecz("ksiega-kapciulhu", {
        gra: "runner",
        typ: "bieg",
        od: 1200,
        co: 300,
        ulga: Object.freeze({ o: 200, min: 600, odWyniku: 400 }),
        przypomnienie: "Krytyczne Hu-hu: po Mieście lata coś, co mlaska",
        tytul: "Podręcznik „Zew Kapciulhu”",
        tresc: "Kto ją otworzy, usłyszy szept: „Zamknij, bo przeciąg”.",
        podpowiedz: "Lata za Miastem, ponad kilometr od startu. Mlaska i zostawia mokre ślady.",
      }),
    ),
    zDodatku(
      rzecz("kapec", {
        gra: "farma",
        typ: "licznik",
        licznik: "noce",
        cel: 2,
        wGrze: "Ogromny mokry kapeć",
        svg: obrazekRzeczy("kapec"),
        tytul: "Ogromny mokry kapeć",
        tresc: "Rozmiar cztery tysiące. W środku mieszka karp. Zgodził się na przeprowadzkę.",
        podpowiedz: "Za dwie noce na ulicy w Sowiogrodzie ktoś zgubi kapeć. Trudno go nie zauważyć.",
      }),
    ),
    zDodatku(
      sesja("kapciulhu", ["ksiega-kapciulhu", "kapec"], {
        tytul: "Drugi kapeć",
        tresc: "Kapciulhu ma ciepło w obie stopy. Śpi przez następne pięć eonów.",
        podpowiedz: "Potrzebny podręcznik „Zew Kapciulhu” i ten kapeć. Tak, trzeba go przynieść.",
      }),
    ),
    zDodatku(
      rzecz("ksiega-sowampir", {
        gra: "jumper",
        typ: "bieg",
        od: 300,
        co: 60,
        ulga: Object.freeze({ o: 50, min: 150, odWyniku: 80 }),
        przypomnienie: "Krytyczne Hu-hu: wysoko fruwa coś w pelerynie",
        tytul: "Podręcznik „Sowampir”",
        tresc: "Pełny tytuł: „Sowampir: Przebieranki”. Okładka z aksamitu. W lustrze jej nie widać.",
        podpowiedz: "Fruwa ponad 300 m nad ziemią. Macha okładką i udaje, że to nie ona.",
      }),
    ),
    zDodatku(
      rzecz("barszcz", {
        gra: "fiolki",
        typ: "eliksir",
        po: Object.freeze(["ksiega-sowampir"]),
        okrzyk: "Siorb! Barszcz gotowy!",
        tytul: "Barszcz o Północy",
        tresc: "Czerwony, gorący, z uszkiem. Sowampiry pytają, z którego jest rocznika.",
        podpowiedz: "Przepis był pod okładką. Ułóż go w Sowich Fiolkach.",
        najpierw: "Przepis jest w podręczniku. Najpierw złap go w chmurach.",
      }),
    ),
    zDodatku(
      sesja("sowampir", ["ksiega-sowampir", "barszcz"], {
        tytul: "Bal Wielkich Przebieranek",
        tresc: "Nikt nic nie wie o sowampirach. A już na pewno nie to, że Książę pieje.",
        podpowiedz: "Potrzebny podręcznik „Sowampir” i barszcz. Bez barszczu goście bledną.",
      }),
    ),
  ]),
});
