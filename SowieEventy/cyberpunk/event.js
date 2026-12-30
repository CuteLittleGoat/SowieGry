// Event „Bunt Tostera 3000” (Sowa Cyberpunk) — dane: pięć zadań w Neonowie, czyli walka na wyprawach w Sowiej Farmie
// (Analiza 19). Tu zmienia się trudność eventu (`cel`). Fabuła jest w fabula.js, rysunki w grafiki.js, finał w final.js.
//
// Wszystkie zadania są rodzaju `zbior`: liczą się same od przyjęcia zlecenia. Pole `licznik` mówi, który licznik Farmy
// liczy zadanie: `reklamy`, `ciasteczka`, `odkurzacze`, `drony`, `toster` (przegonieni mieszkańcy Neonowa).
// `przedmiot.miejsce` otwiera miejsce wypraw Farmy (SowiaFarma/data/mine.js `PLACES`), dopóki trwa event.

// Neonowy znaczek z grzanką (siatka 40 × 40) — na karcie zlecenia i na karcie Farmy.
export const GRZANKA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">
  <circle cx="20" cy="20" r="17" fill="#3d3868" stroke="#3b2f4a" stroke-width="3"/>
  <circle cx="20" cy="20" r="13.6" fill="none" stroke="#ff7cc4" stroke-width="2.2"/>
  <path d="M12.6 29 V20.4 C8.4 17.4 10.8 10.6 20 10.8 C29.2 10.6 31.6 17.4 27.4 20.4 V29 Z" fill="#b9793c" stroke="#3b2f4a" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M15 26.8 V19.4 C12.4 17 14.4 13.2 20 13.2 C25.6 13.2 27.6 17 25 19.4 V26.8 Z" fill="#f0c27b"/>
  <circle cx="17.6" cy="20" r="1.6" fill="#3b2f4a"/><circle cx="22.4" cy="20" r="1.6" fill="#3b2f4a"/>
  <path d="M18 23.4 Q20 25 22 23.4" fill="none" stroke="#3b2f4a" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;

// Winda do Neonowa — stoi na ulicy Sowiogrodu, dopóki trwa event.
export const WINDA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect x="10" y="15" width="44" height="45" rx="5" fill="#5d5690" stroke="#3b2f4a" stroke-width="4"/>
  <rect x="17" y="23" width="30" height="34" rx="2" fill="#2f2a52" stroke="#3b2f4a" stroke-width="3"/>
  <path d="M19 25 H31 V55 H19 Z" fill="#8fe9e0"/><path d="M33 25 H45 V55 H33 Z" fill="#8fe9e0"/>
  <path d="M21.5 28 V46 M35.5 28 V46" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
  <path d="M32 24 V56" stroke="#3b2f4a" stroke-width="2.6"/>
  <rect x="14" y="3" width="36" height="15" rx="6" fill="#28213f" stroke="#3b2f4a" stroke-width="3.4"/>
  <path d="M32 6.4 V13 M28.4 10 L32 13.8 L35.6 10" fill="none" stroke="#ff7cc4" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="21.4" cy="10.4" r="2.2" fill="#ffe066"/><circle cx="42.6" cy="10.4" r="2.2" fill="#6ff2e4"/>
  <circle cx="50.4" cy="38" r="2" fill="#ffe066" stroke="#3b2f4a" stroke-width="1.4"/>
</svg>`;

export const CYBERPUNK = Object.freeze({
  id: "cyberpunk",
  nazwa: "Bunt Tostera 3000",
  gosc: "Sowa Cyberpunk",
  gotowy: false,
  // Strój zostaje na zawsze, także po wyłączeniu i powtórzeniu eventu.
  nagrody: Object.freeze(["skorka:cyberpunk"]),
  piorkaZaPowtorke: 15,
  znajdzka: Object.freeze({ nazwa: "Zadanie gotowe!", polowa: "Półmetek!", svg: GRZANKA_SVG }),
  // Rzecz stojąca w świecie gry (Sowiogród): winda, którą Sówka zjeżdża na wyprawę do Neonowa.
  przedmiot: Object.freeze({ nazwa: "Winda do Neonowa", svg: WINDA_SVG, miejsce: "neonowo" }),
  panel: Object.freeze({
    rozwiazal: "Gracz odwołał Prezesa Tostera",
    czego: "zadań",
    nieprzyjal: "Gracz jeszcze nie przyjął zlecenia.",
    zdobyte: "Strój już zdobyty.",
    wylaczenie: "Zrobione zadania zostaną zapisane",
    powtorka: "Gracz zacznie zadania w Neonowie od zera. Zdobyty strój zostaje. Na pewno?",
  }),
  wskazowki: Object.freeze([
    Object.freeze({
      id: "reklamy",
      gra: "farma",
      typ: "zbior",
      licznik: "reklamy",
      cel: 12,
      tytul: "Pomiń reklamę",
      tresc: "Cisza. Nikt niczego nie poleca. Pięknie.",
      podpowiedz: "Przegoń latające reklamy.",
    }),
    Object.freeze({
      id: "ciasteczka",
      gra: "farma",
      typ: "zbior",
      licznik: "ciasteczka",
      cel: 8,
      tytul: "Odrzuć wszystkie",
      tresc: "Ciasteczka odrzucone. Serduszko trochę boli.",
      podpowiedz: "Przegoń natrętne ciasteczka.",
    }),
    Object.freeze({
      id: "odkurzacze",
      gra: "farma",
      typ: "zbior",
      licznik: "odkurzacze",
      cel: 6,
      tytul: "Oddaj skarpetkę!",
      tresc: "Oddały sześć skarpetek. Każda inna.",
      podpowiedz: "Przegoń zbuntowane odkurzacze.",
    }),
    Object.freeze({
      id: "drony",
      gra: "farma",
      typ: "zbior",
      licznik: "drony",
      cel: 5,
      tytul: "Zwrot do nadawcy",
      tresc: "W paczkach były baterie. Baterii nie dołączono.",
      podpowiedz: "Przegoń drony z paczkami.",
    }),
    Object.freeze({
      id: "toster",
      gra: "farma",
      typ: "zbior",
      licznik: "toster",
      cel: 1,
      tytul: "Rozmowa z prezesem",
      tresc: "Prezes Toster poprosił o wtyczkę i przerwę.",
      podpowiedz: "Pokonaj Prezesa Tostera na poziomie 5.",
    }),
  ]),
});
