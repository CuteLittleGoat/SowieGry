// Event „Sowiedźmin i Potwór z Grządek” — dane (Analiza 21): część 1 — zaginiony ekwipunek na Farmie i trzy eliksiry
// w Sowich Fiolkach, część 2 — sześć śladów i skreślanie potworów w Księdze, na końcu zasadzka. Tu zmienia się trudność
// eventu. Fabuła jest w fabula.js, rysunki w rzeczy.js i grafiki.js, okna na Farmie w portal.js.
//
// Rodzaje zadań: `skrzynka` — rzecz leży w świecie Farmy od `cel` przespanych nocy; `eliksir` — stała plansza w Sowich
// Fiolkach (plansze: SowieFiolki/zlecenie.js); `slad` — leży jak skrzynka, ale liczy się dopiero po skreśleniu właściwego
// potwora w Księdze; `zasadzka` — okno na Farmie. `po` — zadania, które trzeba zrobić wcześniej: noce części 2 liczą się
// od końca części 1. `miejsce` i `kafelek`: SowiaFarma/world/event-crates.js.

// Amulet z głową sowy (siatka 40 × 40) — znaczek eventu na karcie i na kartach gier w Dziupli.
export const AMULET_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">
  <path d="M9 2 Q11 9 17 10 M31 2 Q29 9 23 10" fill="none" stroke="#3b2f4a" stroke-width="4.4" stroke-linecap="round"/><path d="M9 2 Q11 9 17 10 M31 2 Q29 9 23 10" fill="none" stroke="#ffd23f" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M8 18 L6 6.6 L15 11 H25 L34 6.6 L32 18 C36 28 29 37 20 37 C11 37 4 28 8 18 Z" fill="#dfe6f5" stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="14.4" cy="20" r="5" fill="#ffd23f" stroke="#3b2f4a" stroke-width="2.2"/><circle cx="25.6" cy="20" r="5" fill="#ffd23f" stroke="#3b2f4a" stroke-width="2.2"/>
  <circle cx="14.4" cy="20.6" r="2.2" fill="#3b2f4a"/><circle cx="25.6" cy="20.6" r="2.2" fill="#3b2f4a"/><path d="M17.2 26 H22.8 L20 30.6 Z" fill="#f59e3b" stroke="#3b2f4a" stroke-width="1.8" stroke-linejoin="round"/>
</svg>`;

const EKWIPUNEK = Object.freeze(["stalowy", "ksiega", "srebrny", "konik", "wzrok", "krok", "czujka"]);
const SLADY = Object.freeze(["raciczka", "lisc", "swiadek", "serwetka", "trop", "sloik"]);

const rzecz = (dane) => Object.freeze({ gra: "farma", typ: "skrzynka", licznik: "noce", ...dane });
const eliksir = (dane) => Object.freeze({ gra: "fiolki", typ: "eliksir", okrzyk: "Eliksir gotowy!", ...dane });
const slad = (dane) =>
  Object.freeze({ gra: "farma", typ: "slad", licznik: "noce", okrzyk: "Ślad zbadany!", po: EKWIPUNEK, ...dane });

export const SOWIEDZMIN = Object.freeze({
  id: "sowiedzmin",
  nazwa: "Sowiedźmin i Potwór z Grządek",
  gosc: "Sowiedźmin",
  gotowy: false,
  // Strach na wróble „Leszy” (SowiaFarma/data/items.js, `strach:5`) i strój zostają na zawsze.
  nagrody: Object.freeze(["strach:leszy", "skorka:sowiedzmin"]),
  piorkaZaPowtorke: 15,
  // Tytuł karty z eliksirami w Sowich Fiolkach.
  karta: "Zlecenie Sowiedźmina",
  // Portal na Farmie: stoi od włączenia eventu do finału, można w nim przyjąć zlecenie.
  portal: true,
  // Rysunki i napisy portalu w świecie Farmy — wczytywane dopiero, gdy trwa event.
  swiat: () => import("./swiat.js"),
  znajdzka: Object.freeze({
    nazwa: "Znalezione!",
    nowa: "Hik! Portal wypluł coś jeszcze. Rozejrzyj się!",
    nowySlad: "Amulet drży: w nocy przybył nowy ślad!",
    svg: AMULET_SVG,
  }),
  // Napis po skończeniu części.
  etapy: Object.freeze([
    Object.freeze({ po: EKWIPUNEK, tekst: "Ekwipunek w komplecie! Sowiedźmin czeka na farmie, przy portalu." }),
    Object.freeze({ po: SLADY, tekst: "Wszystkie potwory skreślone! Sowiedźmin czeka przy portalu." }),
  ]),
  panel: Object.freeze({
    rozwiazal: "Gracz rozwiązał sprawę potwora",
    czego: "zadań",
    nieprzyjal: "Gracz jeszcze nie przyjął zlecenia.",
    zdobyte: "Strój i strach „Leszy” już zdobyte.",
    wylaczenie: "Znaleziony ekwipunek, eliksiry i ślady zostaną zapisane",
    powtorka: "Gracz zacznie szukać ekwipunku od zera. Zdobyty strój i strach „Leszy” zostają. Na pewno?",
  }),
  wskazowki: Object.freeze([
    // ---------- Część 1: zaginiony ekwipunek ----------
    rzecz({
      id: "stalowy",
      cel: 0,
      miejsce: "farma",
      kafelek: 2,
      tytul: "Miecz stalowy",
      tresc: "Na zbójów. Zbójów brak, więc kroi chleb.",
      podpowiedz: "Coś długiego wbiło się w trawę na farmie, niedaleko portalu.",
    }),
    rzecz({
      id: "ksiega",
      cel: 0,
      miejsce: "miasto",
      kafelek: 0,
      tytul: "Księga Potworów",
      tresc: "Połowa stron to przepisy na zupę.",
      podpowiedz: "Coś ciężkiego spadło na ulicę w Sowiogrodzie.",
    }),
    rzecz({
      id: "srebrny",
      cel: 1,
      miejsce: "las",
      kafelek: 0,
      tytul: "Miecz srebrny",
      tresc: "Na potwory. I na tort.",
      podpowiedz: "Po pierwszej nocy coś błyśnie w Lesie. Gdy Las jest zamknięty, to na farmie.",
    }),
    rzecz({
      id: "konik",
      cel: 2,
      miejsce: "miasto",
      kafelek: 2,
      tytul: "Konik na biegunach",
      tresc: "Zawsze stoi na dachu. Nikt nie wie, jak tam wchodzi.",
      podpowiedz: "Po dwóch nocach coś zarży w Sowiogrodzie. Z góry.",
    }),
    eliksir({
      id: "wzrok",
      po: Object.freeze(["ksiega"]),
      tytul: "Eliksir „Sowi Wzrok”",
      tresc: "Ślady potworów świecą po nim na złoto. Skarpetki też.",
      podpowiedz: "Przepis był w Księdze Potworów, zaraz za rosołem. Uwarz go w Sowich Fiolkach.",
      najpierw: "Najpierw przepis. Pewnie jest w Księdze Potworów.",
    }),
    eliksir({
      id: "krok",
      po: Object.freeze(["srebrny"]),
      tytul: "Eliksir „Miękki Krok”",
      tresc: "Idzie się po nim ciszej niż kot w skarpetkach.",
      podpowiedz: "Przepis był owinięty wokół srebrnego miecza. Uwarz go w Sowich Fiolkach.",
      najpierw: "Najpierw przepis. Został przy srebrnym mieczu.",
    }),
    eliksir({
      id: "czujka",
      po: Object.freeze(["konik"]),
      tytul: "Eliksir „Czujna Drzemka”",
      tresc: "Można spać i pilnować jednocześnie.",
      podpowiedz: "Przepis był w siodle konika. Uwarz go w Sowich Fiolkach.",
      najpierw: "Najpierw przepis. Konik wozi go w siodle.",
    }),
    // ---------- Część 2: śledztwo ----------
    slad({
      id: "raciczka",
      cel: 1,
      miejsce: "farma",
      kafelek: 3,
      tytul: "Odcisk raciczki",
      tresc: "Utopiec skreślony: w kaloszach raciczki nie odciśnie.",
      podpowiedz: "Po pierwszej nocy, przy skrzynce z sałatą obok portalu.",
    }),
    slad({
      id: "lisc",
      cel: 1,
      miejsce: "farma",
      kafelek: 4,
      tytul: "Mokry liść",
      tresc: "Pachnie miętą. Kikimora skreślona: od mięty kicha.",
      podpowiedz: "Po pierwszej nocy, na skraju farmy po prawej stronie pola.",
    }),
    slad({
      id: "swiadek",
      cel: 2,
      miejsce: "miasto",
      kafelek: 3,
      tytul: "Zeznanie Kozy Bogny",
      tresc: "„W nocy ktoś mlaskał i przepraszał”. Południca skreślona: w nocy śpi.",
      podpowiedz: "Po dwóch nocach ktoś w Sowiogrodzie będzie chciał coś powiedzieć.",
    }),
    slad({
      id: "serwetka",
      cel: 2,
      miejsce: "farma",
      kafelek: 5,
      tytul: "Serwetka złożona w łabędzia",
      tresc: "Bies skreślony: pysk wyciera w ogon.",
      podpowiedz: "Po dwóch nocach, pod płotem.",
    }),
    slad({
      id: "trop",
      cel: 3,
      miejsce: "farma",
      kafelek: "trop",
      tytul: "Trop raciczek",
      tresc: "Prowadzi pod płot, a tam siedzi Leszy i pilnuje pola. Leszy skreślony.",
      podpowiedz: "Po trzech nocach: pięć odcisków między ogrodem a polem. Każdy pokazuje następny.",
    }),
    slad({
      id: "sloik",
      cel: 3,
      miejsce: "farma",
      kafelek: 6,
      tytul: "Słoik podpisany „K.K.”",
      tresc: "Pusty, był po cukierkach. Strzyga skreślona: nie je słodyczy.",
      podpowiedz: "Po trzech nocach, przy portalu.",
    }),
    // ---------- Część 3: zasadzka ----------
    Object.freeze({
      id: "zasadzka",
      gra: "farma",
      typ: "zasadzka",
      po: SLADY,
      okrzyk: "Mamy go!",
      tytul: "Nocna zasadzka",
      tresc: "W świetle latarki stała Koza Kamerdyner. Z sałatą.",
      podpowiedz: "Gdy wszystkie potwory będą skreślone, czatujemy przy portalu.",
    }),
  ]),
});
