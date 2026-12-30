// Event „Listy z Wysokiej Dziupli” (Sowa Czarodziej) — dane: 8 listów, po jednym w każdej grze poza Sowimi Fiolkami, progi
// i nagroda (Analiza 18). Tu zmienia się trudność eventu. Rozmowy i treść listów są w fabula.js, duże rysunki
// w grafiki.js, finał w final.js, a adresaci — w adresaci.js.
//
// Rodzaje zadań (opis w silnik/stan.js i noir/event.js): `bieg` — adresat czeka na trasie, `licznik` — po `cel`
// powtórzeniach pojawia się w grze i trzeba mu oddać list, `zbior` — list doręcza się sam po `cel` czynnościach.
// Pola tekstowe: `tytul` — adresat, `tresc` — co odpowiedział, `podpowiedz` — gdzie go szukać. `svg` — co widać w grze;
// bez niego koperta (`znajdzka.svg`).
import { ADRESACI, SKRZYNKA, obrazekGry } from "./adresaci.js";

// Koperta z lakową pieczęcią w złotej obwódce (siatka 40 × 40) — znaczek na kartach gier, zamówieniach i u kózki.
export const KOPERTA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">
  <g transform="rotate(-8 20 20)" stroke-linejoin="round">
    <rect x="4.4" y="8.4" width="31.2" height="23.2" rx="3" fill="#fff6e3" stroke="#3b2f4a" stroke-width="6.4"/>
    <rect x="4.4" y="8.4" width="31.2" height="23.2" rx="3" fill="#fff6e3" stroke="#ffc933" stroke-width="2.8"/>
    <path d="M6.4 29.8 L16 20.6 M33.6 29.8 L24 20.6" fill="none" stroke="#d9b98a" stroke-width="2" stroke-linecap="round"/>
    <path d="M6 10.4 L20 22.4 L34 10.4" fill="none" stroke="#3b2f4a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M20 15.8 C23 14.6 26 17 25.4 19.8 C26.6 22.4 24 25.6 21.2 24.9 C18.6 26.4 14.8 24.2 15.2 21.2 C13.6 18.6 16.8 15 20 15.8 Z" fill="#a3324e" stroke="#3b2f4a" stroke-width="2"/>
    <path d="m20.2 17.6 .9 1.8 2 .3 -1.5 1.4 .4 2 -1.8 -1 -1.8 1 .4 -2 -1.5 -1.4 2 -.3 Z" fill="#ffc933"/>
  </g>
</svg>`;

export const CZARODZIEJ = Object.freeze({
  id: "czarodziej",
  nazwa: "Listy z Wysokiej Dziupli",
  gosc: "Sowa Czarodziej",
  gotowy: true,
  nagrody: Object.freeze(["skorka:czarodziej"]),
  piorkaZaPowtorke: 15,
  znajdzka: Object.freeze({
    nazwa: "List doręczony!",
    czeka: "Ktoś tu czeka na list!",
    polowa: "Ktoś już idzie po list!",
    svg: KOPERTA_SVG,
  }),
  panel: Object.freeze({
    rozwiazal: "Gracz doręczył wszystkie listy",
    czego: "doręczonych listów",
    nieprzyjal: "Gracz jeszcze nie wziął torby z listami.",
    zdobyte: "Strój już zdobyty.",
    wylaczenie: "Doręczone listy zostaną zapisane",
    powtorka: "Gracz zacznie roznosić listy od zera. Zdobyty strój zostaje. Na pewno?",
  }),
  wskazowki: Object.freeze([
    Object.freeze({
      id: "dymek",
      gra: "runner",
      typ: "bieg",
      od: 1200,
      co: 300,
      ulga: Object.freeze({ o: 200, min: 600, odWyniku: 400 }),
      svg: obrazekGry(ADRESACI.dymek),
      tytul: "Pan Dymek",
      tresc: "„Pracu pr… Ojej. Do mnie nikt nigdy nie napisał.”",
      podpowiedz: "Lata nad Miastem i krzyczy. Trzeba tam dobiec.",
      przypomnienie: "Poczta: Pan Dymek czeka w Mieście",
    }),
    Object.freeze({
      id: "dzik",
      gra: "sowa3",
      typ: "bieg",
      od: 1500,
      co: 250,
      ulga: Object.freeze({ o: 250, min: 750, odWyniku: 500 }),
      svg: obrazekGry(ADRESACI.dzik),
      tytul: "Dzik z festiwalu",
      tresc: "„Chrum. List był pyszny. Poproszę drugi.”",
      podpowiedz: "Zwiedza festiwal roślin. Mówi, że tylko patrzy. To druga plansza.",
      przypomnienie: "Poczta: dzik czeka na festiwalu roślin",
    }),
    Object.freeze({
      id: "chmurka",
      gra: "jumper",
      typ: "bieg",
      od: 300,
      co: 60,
      ulga: Object.freeze({ o: 50, min: 150, odWyniku: 80 }),
      svg: obrazekGry(ADRESACI.chmurka),
      tytul: "Chmurka Kapka",
      tresc: "„Jak pięknie napisane! Wzruszyłam się. Ojej, zaraz będzie padać.”",
      podpowiedz: "Mieszka wysoko, ponad 300 m. Nie ma windy.",
      przypomnienie: "Poczta: Chmurka Kapka czeka wysoko",
    }),
    Object.freeze({
      id: "kozka",
      gra: "ogrody",
      typ: "licznik",
      cel: 1,
      tytul: "Złota Kózka",
      tresc: "„Meee! To moje kuzynki. Na kredę też uważajcie.”",
      podpowiedz: "Złap jedną złotą kózkę. Następna zatrzyma się po list.",
    }),
    Object.freeze({
      id: "sasiadki",
      gra: "szklarnia",
      typ: "licznik",
      cel: 2,
      tytul: "Sąsiadki zza ściany",
      tresc: "„My? Podsłuchujemy? Nigdy! A druga zwrotka była najlepsza.”",
      podpowiedz: "Oddaj dwa zamówienia. Przy trzecim któraś odbierze list.",
    }),
    Object.freeze({
      id: "myszka",
      gra: "trojki",
      typ: "licznik",
      cel: 2,
      svg: obrazekGry(ADRESACI.myszka),
      tytul: "Myszka spod kafelka",
      tresc: "„Co trzy kafelki to remont. Śpię tam, gdzie wyląduję.”",
      podpowiedz: "Po dwóch wygranych planszach wyjrzy spod kafelka. Zbij go.",
    }),
    Object.freeze({
      id: "roman",
      gra: "farma",
      typ: "licznik",
      licznik: "noce",
      cel: 2,
      svg: obrazekGry(SKRZYNKA),
      wGrze: "Skrzynka na listy Wujka Romana",
      tytul: "Wujek Roman",
      tresc: "„Zawsze ja piszę, a tu ktoś odpisał! Ściskam płetwą. Smoka też.”",
      podpowiedz: "Za dwie noce jego skrzynka na listy stanie na ulicy w Sowiogrodzie.",
    }),
    Object.freeze({
      id: "babcia",
      gra: "pupil",
      typ: "zbior",
      licznik: "opieka",
      cel: 4,
      tytul: "Babcia Uszatka",
      tresc: "„Zbroje? To zrobię im jeszcze czapki. Takie z pomponem.”",
      podpowiedz: "Zagląda do zadbanych pupili. Nakarm swojego, umyj i pobaw się z nim.",
    }),
  ]),
});
