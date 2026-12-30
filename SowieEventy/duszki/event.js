// Event „Pogotowie Duszkowe” (Sowa Duszkołap) — dane: osiem duszków w ośmiu grach (Fiolek nie ma, bo nie każdy je już
// zdobył). Każdy duszek to dwa zadania: `krok` — wytropić go w grze (rodzaje i progi jak przy listach Sowy Czarodziej)
// i `lowy` — złapać na strychu Dziupli (lowy.js, strych.js). Liczą się złapane, więc postęp to „3 z 8”. Tu zmienia się
// trudność eventu. Rozmowy są w fabula.js, rysunki w duchy.js i grafiki.js, finał z Buurmistrzem w final.js.
import { obrazekDuszka } from "./duchy.js";

// Znaczek eventu (siatka 40 × 40): duszek w słoiku z kokardką — na karcie w Dziupli i na kartach gier.
export const SLOIK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">
  <path d="M9 13 H31 Q35 16 35 21 V31 Q35 37 29 37 H11 Q5 37 5 31 V21 Q5 16 9 13 Z" fill="#d9f2ff" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
  <path d="M12.4 32 V24 C12.4 18.6 15.6 15.8 20 15.8 C24.4 15.8 27.6 18.6 27.6 24 V32 Q25.6 34.6 23.4 32.4 Q21.6 30.4 20 32.6 Q18.4 30.4 16.6 32.4 Q14.4 34.6 12.4 32 Z" fill="#ffffff" stroke="#3b2f4a" stroke-width="2.2" stroke-linejoin="round"/>
  <circle cx="17" cy="23.4" r="1.9" fill="#3b2f4a"/><circle cx="23" cy="23.4" r="1.9" fill="#3b2f4a"/><ellipse cx="14.8" cy="26.6" rx="1.6" ry="1" fill="#ff9fb2"/><ellipse cx="25.2" cy="26.6" rx="1.6" ry="1" fill="#ff9fb2"/>
  <rect x="7.4" y="5" width="25.2" height="8" rx="3" fill="#ffc933" stroke="#3b2f4a" stroke-width="3"/><path d="M9 19 V28" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;

// Duszek: krok w grze i łowy na strychu. `trop` — zadanie w grze, `opis` — imię i żart, gdy już siedzi w słoiku.
const duszek = (id, { trop, tytul, tresc, podpowiedz, ucieka }) => [
  Object.freeze({
    id,
    typ: trop.typ,
    krok: true,
    svg: obrazekDuszka(id),
    tytul,
    tresc: `${ucieka} Złap go na strychu Dziupli!`,
    podpowiedz,
    ...trop,
  }),
  Object.freeze({ id: `lowy-${id}`, typ: "lowy", gra: "", po: Object.freeze([id]), duszek: id, tytul, tresc }),
];

export const DUSZKI = Object.freeze({
  id: "duszki",
  nazwa: "Pogotowie Duszkowe",
  gosc: "Sowa Duszkołap",
  gotowy: true,
  // Strój i lampka z duszkami do Dziupli (shared/dziupla/items.js) zostają na zawsze.
  nagrody: Object.freeze(["skorka:duszkolap", "ozdoba:sufit:duszki"]),
  piorkaZaPowtorke: 15,
  znajdzka: Object.freeze({
    nazwa: "Duszek!",
    czeka: "Ktoś tu buczy!",
    polowa: "Coś tu buczy coraz bliżej!",
    svg: SLOIK_SVG,
  }),
  panel: Object.freeze({
    rozwiazal: "Gracz złapał wszystkie duszki",
    czego: "duszków w słoiku",
    nieprzyjal: "Gracz jeszcze nie odebrał zgłoszenia.",
    zdobyte: "Strój i lampka z duszkami już zdobyte.",
    wylaczenie: "Wytropione i złapane duszki zostaną zapisane",
    powtorka: "Gracz zacznie szukać duszków od zera. Zdobyty strój i lampka zostają. Na pewno?",
  }),
  wskazowki: Object.freeze(
    [
      duszek("budzik", {
        trop: {
          gra: "runner",
          typ: "bieg",
          od: 1200,
          co: 300,
          ulga: Object.freeze({ o: 200, min: 600, odWyniku: 400 }),
          przypomnienie: "Pogotowie Duszkowe: coś dzwoni w Mieście",
        },
        tytul: "Buudzik",
        tresc: "Dzwoni o piątej rano. W niedzielę. Dla zasady.",
        podpowiedz: "Budzi całe Miasto. Trzeba tam dobiec i go wypłoszyć.",
        ucieka: "Zadzwonił i zwiał.",
      }),
      duszek("busola", {
        trop: {
          gra: "sowa3",
          typ: "bieg",
          od: 1500,
          co: 250,
          ulga: Object.freeze({ o: 250, min: 750, odWyniku: 500 }),
          przypomnienie: "Pogotowie Duszkowe: ktoś zabłądził na torach",
        },
        tytul: "Buusola",
        tresc: "Zna drogę wszędzie. Zawsze złą.",
        podpowiedz: "Prowadzi wycieczki po torach. Żadna jeszcze nie wróciła.",
        ucieka: "Miała lecieć w lewo, więc uciekła w prawo.",
      }),
      duszek("burza", {
        trop: {
          gra: "jumper",
          typ: "bieg",
          od: 300,
          co: 60,
          ulga: Object.freeze({ o: 50, min: 150, odWyniku: 80 }),
          przypomnienie: "Pogotowie Duszkowe: coś grzmi wysoko",
        },
        tytul: "Buurza",
        tresc: "Mała i groźna. Boi się grzmotów. Swoich.",
        podpowiedz: "Udaje chmurę, ponad 300 m nad ziemią. Prawdziwe chmury się nie wtrącają.",
        ucieka: "Zagrzmiała i sama się przestraszyła.",
      }),
      duszek("burak", {
        trop: { gra: "ogrody", typ: "licznik", cel: 1 },
        tytul: "Buurak",
        tresc: "Udaje buraka tak dobrze, że dostał nawóz.",
        podpowiedz: "Złap jedną złotą kózkę. Przy następnej ktoś wyjrzy spod ziemi.",
        ucieka: "Kózka chciała go zjeść, więc się wydało.",
      }),
      duszek("bukiet", {
        trop: { gra: "szklarnia", typ: "licznik", cel: 2 },
        tytul: "Buukiet",
        tresc: "Ma uczulenie na kwiatki. Na swoje.",
        podpowiedz: "Oddaj dwa zamówienia. Przy trzecim ktoś kichnie.",
        ucieka: "Kichnął tak, że aż go zdmuchnęło.",
      }),
      duszek("buleczki", {
        trop: { gra: "trojki", typ: "licznik", cel: 2 },
        tytul: "Buułeczki",
        tresc: "Kajzerka, Grahamka i Bagietka. Zawsze razem, zawsze świeże.",
        podpowiedz: "Po dwóch wygranych planszach zapachnie bułkami spod kafelka. Zbij go.",
        ucieka: "Poturlały się, wszystkie trzy.",
      }),
      duszek("buty", {
        trop: { gra: "farma", typ: "licznik", licznik: "noce", cel: 2, wGrze: "Kalosze, które chodzą same" },
        tytul: "Buuty",
        tresc: "Chodzą same. W środku ktoś chichocze.",
        podpowiedz: "Za dwie noce staną na ulicy w Sowiogrodzie. Same przyszły.",
        ucieka: "Kalosze zrobiły w tył zwrot.",
      }),
      duszek("buziak", {
        trop: { gra: "pupil", typ: "zbior", licznik: "opieka", cel: 4 },
        tytul: "Buuziak",
        tresc: "Daje buziaka każdemu. Lampie też dał.",
        podpowiedz: "Zagląda do zadbanych pupili. Nakarm swojego, umyj i pobaw się z nim.",
        ucieka: "Wycałował całego pupila i pofrunął dalej.",
      }),
    ].flat(),
  ),
});
