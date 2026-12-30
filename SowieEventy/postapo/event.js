// Event „Ostatnia czysta skarpetka” (Sowa Postapo) — dane: sześć skrzynek z zapasami i wielkie pranie w Sowiej Farmie
// (Analiza 20). Tu zmienia się trudność eventu. Fabuła jest w fabula.js, rysunki w grafiki.js, wanna w wanna.js, finał
// w final.js.
//
// Rodzaj `skrzynka`: leży w świecie Farmy (`miejsce`: farma, miasto albo las; `kafelek` — numer miejsca z listy
// SowiaFarma/world/event-crates.js) od `cel` przespanych nocy i czeka, aż gracz ją podniesie. W każdej jest kostka mydła.
// Zadanie `pranie`: gracz sam pierze ubrania w wannie, jedno mydło na jedno ubranie; `mydlo` — licznik Farmy, który daje
// mydło poza skrzynkami (wydane kosze w Pralni pod Bąbelkiem).

// Drewniana skrzynka z zapasami (siatka 40 × 40) — leży na Farmie i jest znaczkiem na kartach w Dziupli.
export const SKRZYNKA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">
  <path d="M9 16 Q8 6 14 6 Q19 6 18 15 Z" fill="#9be08a" stroke="#3b2f4a" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M10 11.4 Q14 9.4 18 11.4" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
  <rect x="21" y="7" width="11" height="10" rx="2" fill="#ffb3d6" stroke="#3b2f4a" stroke-width="2.4"/>
  <circle cx="33.6" cy="6.6" r="2.4" fill="#e8f7ff" stroke="#3b2f4a" stroke-width="1.6"/>
  <rect x="4" y="15" width="32" height="21" rx="2.6" fill="#d9a066" stroke="#3b2f4a" stroke-width="3"/>
  <path d="M5 22 H35 M5 29 H35" stroke="#a5713f" stroke-width="2"/>
  <path d="M10.6 16 V35 M29.4 16 V35" stroke="#a5713f" stroke-width="3.4"/>
  <path d="M20 31.6 C13.6 27.4 14.4 21.6 17.6 21.8 Q19.4 21.8 20 23.8 Q20.6 21.8 22.4 21.8 C25.6 21.6 26.4 27.4 20 31.6 Z" fill="#e0574a" stroke="#3b2f4a" stroke-width="1.8" stroke-linejoin="round"/>
</svg>`;

// Wanna na kółkach z pianą i rurą wydechową — stoi na ulicy Sowiogrodu, dopóki trwa event.
export const WANNA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <path d="M52 34 V13 Q52 8 57 8" fill="none" stroke="#3b2f4a" stroke-width="7" stroke-linecap="round"/><path d="M52 34 V13 Q52 8 57 8" fill="none" stroke="#a9b6cc" stroke-width="3" stroke-linecap="round"/>
  <circle cx="60" cy="4.6" r="2.4" fill="#ffffff" stroke="#3b2f4a" stroke-width="1.6"/>
  <g fill="#ffffff" stroke="#3b2f4a" stroke-width="2.6"><circle cx="16" cy="24" r="7"/><circle cx="41" cy="23" r="7"/><circle cx="28.6" cy="19.6" r="8.6"/></g>
  <path d="M10 26 H48 V31 H10 Z" fill="#ffffff"/>
  <circle cx="26" cy="17.6" r="2" fill="#dff1ff"/><circle cx="40" cy="22" r="1.6" fill="#dff1ff"/>
  <path d="M6 29 H54 L50 48 Q49 52 44 52 H17 Q12 52 11 48 Z" fill="#f4efe4" stroke="#3b2f4a" stroke-width="3.6" stroke-linejoin="round"/>
  <rect x="3" y="26.4" width="55" height="6.4" rx="3.2" fill="#ffffff" stroke="#3b2f4a" stroke-width="3"/>
  <path d="M15 38 L22 46 M22 38 L15 46" stroke="#e0574a" stroke-width="3" stroke-linecap="round"/>
  <path d="M30 40 H44 M32 45 H42" stroke="#d3c8b2" stroke-width="2.6" stroke-linecap="round"/>
  <g stroke="#3b2f4a" stroke-width="3"><circle cx="18" cy="55" r="6.6" fill="#6d6676"/><circle cx="43" cy="55" r="6.6" fill="#6d6676"/></g>
  <circle cx="18" cy="55" r="2" fill="#ffe066"/><circle cx="43" cy="55" r="2" fill="#ffe066"/>
</svg>`;

export const POSTAPO = Object.freeze({
  id: "postapo",
  nazwa: "Ostatnia czysta skarpetka",
  gosc: "Sowa Postapo",
  gotowy: false,
  // Strój i postać na wyprawy Farmy (SowiaFarma/data/mine.js, `CLASSES.postapo`) zostają na zawsze.
  nagrody: Object.freeze(["skorka:postapo", "klasa:postapo"]),
  piorkaZaPowtorke: 15,
  znajdzka: Object.freeze({
    nazwa: "Mamy to!",
    nowa: "Wiatr przyniósł nowe skrzynki z zapasami. Rozejrzyj się!",
    svg: SKRZYNKA_SVG,
  }),
  // Rzecz stojąca w świecie gry (Sowiogród): wanna z oknem prania.
  przedmiot: Object.freeze({ nazwa: "Wanna na kółkach", svg: WANNA_SVG }),
  panel: Object.freeze({
    rozwiazal: "Gracz sparował skarpetki",
    czego: "zadań",
    nieprzyjal: "Gracz jeszcze nie przyjął zlecenia.",
    zdobyte: "Strój i postać już zdobyte.",
    wylaczenie: "Znalezione zapasy i czyste ubrania zostaną zapisane",
    powtorka: "Gracz zacznie szukać skrzynek od zera. Zdobyty strój i postać zostają. Na pewno?",
  }),
  wskazowki: Object.freeze([
    Object.freeze({
      id: "groszek",
      gra: "farma",
      typ: "skrzynka",
      licznik: "noce",
      cel: 0,
      miejsce: "farma",
      kafelek: 0,
      tytul: "Puszka groszku",
      tresc: "Termin ważności: zawsze. Obok leżało mydło.",
      podpowiedz: "Spadła na farmę, w trawę pod domem.",
    }),
    Object.freeze({
      id: "papier",
      gra: "farma",
      typ: "skrzynka",
      licznik: "noce",
      cel: 0,
      miejsce: "miasto",
      kafelek: 0,
      tytul: "Rolka papieru",
      tresc: "Najcenniejsza rzecz na pustkowiu. Pod spodem mydło.",
      podpowiedz: "Spadła w Sowiogrodzie, obok wanny.",
    }),
    Object.freeze({
      id: "kalosz",
      gra: "farma",
      typ: "skrzynka",
      licznik: "noce",
      cel: 1,
      miejsce: "las",
      kafelek: 0,
      tytul: "Jeden kalosz",
      tresc: "Lewy. Prawy to legenda. W środku było mydło.",
      podpowiedz: "Po pierwszej nocy spadnie w Lesie. Gdy Las jest zamknięty, to na farmie.",
    }),
    Object.freeze({
      id: "ogorki",
      gra: "farma",
      typ: "skrzynka",
      licznik: "noce",
      cel: 1,
      miejsce: "farma",
      kafelek: 1,
      tytul: "Słoik ogórków",
      tresc: "Nikt go jeszcze nie odkręcił. Mydło było pod słoikiem.",
      podpowiedz: "Po pierwszej nocy spadnie na farmę.",
    }),
    Object.freeze({
      id: "radio",
      gra: "farma",
      typ: "skrzynka",
      licznik: "noce",
      cel: 2,
      miejsce: "miasto",
      kafelek: 1,
      tytul: "Radio na korbkę",
      tresc: "Gra jedną piosenkę. O praniu. Mydło w zestawie.",
      podpowiedz: "Po dwóch nocach spadnie w Sowiogrodzie, dalej za kwiaciarnią.",
    }),
    Object.freeze({
      id: "mapa",
      gra: "farma",
      typ: "skrzynka",
      licznik: "noce",
      cel: 2,
      miejsce: "las",
      kafelek: 1,
      tytul: "Mapa skarbów",
      tresc: "Krzyżyk oznacza pralnię. W rogu przykleiło się mydło.",
      podpowiedz: "Po dwóch nocach spadnie w Lesie. Gdy Las jest zamknięty, to na farmie.",
    }),
    Object.freeze({
      id: "pranie",
      gra: "farma",
      typ: "zbior",
      pranie: true,
      mydlo: "kosze",
      cel: 6,
      tytul: "Wielkie pranie",
      tresc: "Sześć czystych rzeczy. Jedna podejrzanie długa.",
      podpowiedz: "Wanna stoi na ulicy w Sowiogrodzie. Jedno mydło pierze jedno ubranie.",
    }),
  ]),
});
