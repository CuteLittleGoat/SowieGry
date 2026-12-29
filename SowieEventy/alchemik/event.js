// Event „Eliksir Dobrego Hu-hu” (Sowa Alchemik) — dane: 5 esencji zbieranych w Sowiej Farmie i nagrody (Analiza 16,
// rozdz. 4). Tu zmienia się trudność eventu (`cel`). Fabuła jest w fabula.js, rysunki w grafiki.js, finał w final.js.
//
// Wszystkie zadania są rodzaju `zbior`: liczą się same od przyjęcia zlecenia, a plony zostają u gracza. Pole `licznik`
// mówi, który licznik Farmy liczy zadanie: `plony` (warzywa i owoce), `kwiaty`, `las` (skarby z Lasu za farmą), `noce`
// (przespane noce), `sprzedaz` (sprzedane rzeczy). `kolor` — kolor porcji w Sowich Fiolkach (SowieFiolki/config.js).

// Fiolka z kolorową esencją (siatka 40 × 40) — znaczek na karcie zlecenia i na karcie Farmy.
export const FIOLKA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40">
  <g transform="rotate(14 20 20)">
    <path d="M12 7 V27 A8 8 0 0 0 28 27 V7 Z" fill="#eef8ff" stroke="#3b2f4a" stroke-width="7" stroke-linejoin="round"/>
    <path d="M12 7 V27 A8 8 0 0 0 28 27 V7 Z" fill="#eef8ff" stroke="#ffc933" stroke-width="3" stroke-linejoin="round"/>
    <path d="M13.6 15 H26.4 V21 H13.6 Z" fill="#ff9fc4"/>
    <path d="M13.6 21 H26.4 V27 A6.4 6.4 0 0 1 13.6 27 Z" fill="#2fa84f"/>
    <path d="M17 11 V25" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
    <rect x="13.4" y="2" width="13.2" height="7" rx="2" fill="#c9a47e" stroke="#3b2f4a" stroke-width="2.6"/>
  </g>
</svg>`;

// Miedziany kociołek z tęczowym eliksirem — stoi w Sowiogrodzie, stuknięcie pokazuje, czego jeszcze brakuje.
export const KOCIOLEK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <path d="M17 52 L13 60 M47 52 L51 60 M32 56 V62" fill="none" stroke="#3b2f4a" stroke-width="6" stroke-linecap="round"/>
  <path d="M8 26 C5 46 16 57 32 57 C48 57 59 46 56 26 Z" fill="#d07a45" stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round"/>
  <path d="M14 33 Q14.6 44 21.6 49" fill="none" stroke="#f3b98a" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="32" cy="25" rx="27" ry="8.4" fill="#b1602f" stroke="#3b2f4a" stroke-width="4"/>
  <ellipse cx="32" cy="24.6" rx="21" ry="5.2" fill="#8a4fd0"/>
  <path d="M13 23 Q21 29.4 31 26 T51 24.6 Q45 30 32 29.8 Q18 29.6 13 23 Z" fill="#ff9fc4"/>
  <g stroke="#3b2f4a" stroke-width="2.6"><circle cx="24" cy="15" r="5.4" fill="#ffd23f"/><circle cx="38" cy="10" r="4" fill="#8fe8cf"/><circle cx="43" cy="19" r="3" fill="#ff9fc4"/></g>
  <circle cx="22.4" cy="13.4" r="1.5" fill="#ffffff"/>
  <path d="M32 37.6 l2 4 4.4 .6 -3.2 3.1 .8 4.4 -4 -2.1 -4 2.1 .8 -4.4 -3.2 -3.1 4.4 -.6 Z" fill="#ffd23f" stroke="#3b2f4a" stroke-width="2" stroke-linejoin="round"/>
</svg>`;

export const ALCHEMIK = Object.freeze({
  id: "alchemik",
  nazwa: "Eliksir Dobrego Hu-hu",
  gosc: "Sowa Alchemik",
  gotowy: true,
  // Nowa gra i strój: zostają na zawsze, także po wyłączeniu i powtórzeniu eventu.
  nagrody: Object.freeze(["gra:fiolki", "skorka:alchemik"]),
  piorkaZaPowtorke: 15,
  znajdzka: Object.freeze({ nazwa: "Esencja gotowa!", polowa: "Połowa fiolki!", svg: FIOLKA_SVG }),
  // Rzecz stojąca w świecie gry (Sowiogród), dopóki trwa zbieranie.
  przedmiot: Object.freeze({ nazwa: "Kociołek Sowy Alchemik", svg: KOCIOLEK_SVG }),
  panel: Object.freeze({
    rozwiazal: "Gracz uwarzył eliksir",
    czego: "składników",
    nieprzyjal: "Gracz jeszcze nie przyjął zlecenia.",
    zdobyte: "Gra i strój już zdobyte.",
    wylaczenie: "Zebrane składniki zostaną zapisane",
    powtorka: "Gracz zacznie zbierać składniki od zera. Zdobyta gra i strój zostają. Na pewno?",
  }),
  wskazowki: Object.freeze([
    Object.freeze({
      id: "zielona",
      gra: "farma",
      typ: "zbior",
      licznik: "plony",
      cel: 12,
      kolor: "zielony",
      tytul: "Chrupiąca zieleń",
      tresc: "Pachnie grządką i trochę kapustą.",
      podpowiedz: "Zbieraj warzywa i owoce.",
    }),
    Object.freeze({
      id: "rozowa",
      gra: "farma",
      typ: "zbior",
      licznik: "kwiaty",
      cel: 5,
      kolor: "rozowy",
      tytul: "Kwiatowy rumieniec",
      tresc: "Fiolka się zarumieniła. Nie patrz tak na nią.",
      podpowiedz: "Zbieraj kwiaty z ogrodu albo z donic.",
    }),
    Object.freeze({
      id: "bursztynowa",
      gra: "farma",
      typ: "zbior",
      licznik: "las",
      cel: 8,
      kolor: "pomaranczowy",
      tytul: "Leśny bursztyn",
      tresc: "W środku pływa szyszka. Udajemy, że tak miało być.",
      podpowiedz: "Znajdź skarby w Lesie za farmą.",
    }),
    Object.freeze({
      id: "granatowa",
      gra: "farma",
      typ: "zbior",
      licznik: "noce",
      cel: 3,
      kolor: "granatowy",
      tytul: "Księżycowy pył",
      tresc: "Zebrany z poduszki. Chrapanie też się liczy.",
      podpowiedz: "Prześpij kilka nocy.",
    }),
    Object.freeze({
      id: "zlota",
      gra: "farma",
      typ: "zbior",
      licznik: "sprzedaz",
      cel: 15,
      kolor: "cytrynowy",
      tytul: "Brzęk Dziupaków",
      tresc: "Potrząśnij fiolką. Słyszysz? Brzdęk!",
      podpowiedz: "Sprzedaj plony i inne rzeczy.",
    }),
  ]),
});
