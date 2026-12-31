// Sowia Dziupla — rysunki pokoju jako SVG (etap D2: ozdoby domyślne w stylu zatwierdzonej makiety z Analizy 7;
// pełny zestaw ozdób — etap D5, najpierw na obrazku do akceptacji właściciela). Kontur #3b2f4a, zaokrąglenia, paleta
// tokenów Sowiego Świata. Każdy rysunek to tekst SVG (bez zewnętrznych plików — bez dodatkowych pobrań przy starcie).
const K = "#3b2f4a";

// Ikonka Wypluffki: puchata kulka w kolorze kakao z mlekiem, z błyskiem i złotą gwiazdką „premium” (Analiza 7b, rozdz. 4).
export const WYPLUFFKA_SVG = `<svg class="dz-wypluffka" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <g fill="#c9a27e" stroke="${K}" stroke-width="1.6"><circle cx="7" cy="12" r="3"/><circle cx="25" cy="12" r="3"/>
  <circle cx="16" cy="6.5" r="3"/><circle cx="6" cy="21" r="3"/><circle cx="26" cy="21" r="3"/></g>
  <circle cx="16" cy="17" r="11" fill="#c9a27e" stroke="${K}" stroke-width="2"/>
  <ellipse cx="12" cy="13" rx="3" ry="2" fill="#fff" opacity=".85"/>
  <path d="M23 6.5l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z" fill="#f4c542" stroke="${K}" stroke-width=".8"/>
</svg>`;

// Ozdoby, które mają już rysunek w pokoju (etap D4, 2026-11-29): ozdoby domyślne wszystkich miejsc (okno — Łąka,
// lampa, ramka i tablica z pinezkami w CSS, szafa, poduszka, dywan, Monstera), Sowi storczyk jako duża roślina
// (rysunek z Sowich Ogrodów) i złote doniczki (kolor w plants.js). Pozostałe są w Dekoratorze z naklejką „Wkrótce”
// do etapu D5 (grafiki — najpierw obrazek do akceptacji). Lista tylko rośnie.
export const DRAWN_DECOR = Object.freeze([
  "wyglad:jasne-drewno",
  "okno:laka",
  "sufit:zarowka",
  "sufit:duszki",
  "ramka:drewniana",
  "tablica:korek",
  "pinezki:kolorowe",
  "doniczki:gliniane",
  "dziupla:doniczki-zlote",
  "szafa:drewniana",
  "miejsce:poduszka",
  "miejsce:kapec",
  "dywan:rozowy",
  "roslina:monstera",
  "roslina:sowi-storczyk",
  "zabawka:zlota-k20",
]);

/** Czy ozdoba ma już rysunek (da się ją postawić i zobaczyć). */
export const isDrawn = (id) => DRAWN_DECOR.includes(id);

// Okno: widok za oknem w okrągłej ramie (Łąka — ozdoba domyślna; inne widoki w D5).
const WINDOWS = {
  "okno:laka": `<circle cx="50" cy="50" r="44" fill="#bfe9ff"/>
    <ellipse cx="34" cy="34" rx="14" ry="6" fill="#fff"/><ellipse cx="66" cy="28" rx="10" ry="5" fill="#fff"/>
    <path d="M6 66 Q30 54 52 62 T94 60 L94 94 L6 94 Z" fill="#8fdcaa"/>
    <g fill="#ff9fb2"><circle cx="30" cy="74" r="3"/><circle cx="64" cy="78" r="3"/><circle cx="46" cy="84" r="2.5"/></g>`,
};

// SVG okna Dziupli: okrągły widok za szybą (ozdoba „okno:*”, nieznana — łąka) przycięty do koła.
export function windowSvg(id) {
  const view = WINDOWS[id] || WINDOWS["okno:laka"];
  return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <defs><clipPath id="dzWindowClip"><circle cx="50" cy="50" r="44"/></clipPath></defs>
    <g clip-path="url(#dzWindowClip)">${view}</g>
    <circle cx="50" cy="50" r="44" fill="none" stroke="#a8743f" stroke-width="8"/>
    <circle cx="50" cy="50" r="48" fill="none" stroke="${K}" stroke-width="3"/>
    <path d="M50 8 V92 M8 50 H92" stroke="#a8743f" stroke-width="5"/>
    <path d="M50 8 V92 M8 50 H92" stroke="${K}" stroke-width="1.5" opacity=".35"/>
  </svg>`;
}

// Duszek w lampce: środek (x, y), kolor światła.
const DUSZEK = (x, y, kolor, mina) => `<g transform="translate(${x} ${y})">
    <circle r="7.4" fill="${kolor}" opacity=".45"/>
    <path d="M-4.6 5 V-0.4 C-4.6 -3.6 -2.6 -5.4 0 -5.4 C2.6 -5.4 4.6 -3.6 4.6 -0.4 V5 Q3.2 6.4 2.2 5 Q1.1 3.8 0 5 Q-1.1 3.8 -2.2 5 Q-3.2 6.4 -4.6 5 Z" fill="${kolor}" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
    ${mina ? `<path d="M-2.9 -0.6 Q-1.9 -1.8 -0.9 -0.6 M0.9 -0.6 Q1.9 -1.8 2.9 -0.6" fill="none" stroke="${K}" stroke-width=".9" stroke-linecap="round"/>` : `<circle cx="-1.8" cy="-0.8" r=".95" fill="${K}"/><circle cx="1.8" cy="-0.8" r=".95" fill="${K}"/>`}
    <path d="M-1 1.4 Q0 2.4 1 1.4" fill="none" stroke="${K}" stroke-width=".8" stroke-linecap="round"/></g>`;

// Lampy na suficie: Żarówka (domyślna) i Lampka z duszkami (nagroda za event „Pogotowie Duszkowe”).
const CEILINGS = {
  "sufit:zarowka": `<path d="M20 0 V30" stroke="${K}" stroke-width="2"/>
    <path d="M10 34 Q20 22 30 34 Z" fill="#a8743f" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="20" cy="42" r="8" fill="#fff3b0" stroke="${K}" stroke-width="2.5"/>
    <path d="M16 40 Q20 36 24 40" fill="none" stroke="#f4c542" stroke-width="2"/>`,
  // Słoik na sznurku, a w nim duszki, które wybrały tę pracę same.
  "sufit:duszki": `<path d="M20 0 V13" stroke="${K}" stroke-width="2"/><circle cx="20" cy="37" r="22" fill="#fff3b0" opacity=".4"/>
    <path d="M8 20 H32 Q37 24 37 30 V46 Q37 55 28 55 H12 Q3 55 3 46 V30 Q3 24 8 20 Z" fill="#eaf8ff" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>
    ${DUSZEK(12.4, 31.6, "#fff0a8", false)}${DUSZEK(27.4, 30.6, "#bff0d8", true)}${DUSZEK(13, 46, "#ffd3e2", true)}${DUSZEK(27, 46, "#cfe4ff", false)}
    <path d="M7.4 27 V39" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="6.6" y="12" width="26.8" height="8.4" rx="3.2" fill="#ffc933" stroke="${K}" stroke-width="2.4"/><path d="M20 20.4 l-5.6 5 M20 20.4 l5.6 5" stroke="#e8465a" stroke-width="2.6" stroke-linecap="round"/><circle cx="20" cy="20.8" r="2.4" fill="#e8465a" stroke="${K}" stroke-width="1.2"/>`,
};

// SVG lampy (`id` — ozdoba „sufit:*”; bez rysunku — żarówka).
export function ceilingSvg(id) {
  return `<svg viewBox="0 0 40 60" aria-hidden="true" focusable="false">${CEILINGS[id] || CEILINGS["sufit:zarowka"]}</svg>`;
}

// Szafa (Drewniana — domyślna): dwudrzwiowa, z serduszkami zamiast klamek.
export function wardrobeSvg() {
  return `<svg viewBox="0 0 60 110" aria-hidden="true" focusable="false">
    <rect x="3" y="6" width="54" height="100" rx="8" fill="#c98a4f" stroke="${K}" stroke-width="3"/>
    <rect x="9" y="12" width="20" height="82" rx="5" fill="#dba06a" stroke="${K}" stroke-width="2.5"/>
    <rect x="31" y="12" width="20" height="82" rx="5" fill="#dba06a" stroke="${K}" stroke-width="2.5"/>
    <path d="M24 52 c-3 -4 -8 0 -4 4 l4 4 4 -4 c4 -4 -1 -8 -4 -4 Z" fill="#ff9fb2" stroke="${K}" stroke-width="1.4"/>
    <path d="M36 52 c-3 -4 -8 0 -4 4 l4 4 4 -4 c4 -4 -1 -8 -4 -4 Z" fill="#ff9fb2" stroke="${K}" stroke-width="1.4"/>
    <rect x="6" y="2" width="48" height="8" rx="4" fill="#a8743f" stroke="${K}" stroke-width="2.5"/>
  </svg>`;
}

// Wypluffkomat — automat z kulkami pełen Wypluffków (Analiza 7b, rozdz. 6): wejście do Sowiego Butiku.
export function vendingSvg() {
  const balls = [
    [18, 22],
    [28, 18],
    [38, 23],
    [22, 32],
    [33, 31],
    [27, 40],
    [38, 38],
    [17, 40],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#c9a27e" stroke="${K}" stroke-width="1.5"/>`)
    .join("");
  return `<svg viewBox="0 0 56 96" aria-hidden="true" focusable="false">
    <rect x="14" y="54" width="28" height="34" rx="6" fill="#e8465a" stroke="${K}" stroke-width="3"/>
    <rect x="22" y="70" width="12" height="10" rx="3" fill="#fff6e3" stroke="${K}" stroke-width="2"/>
    <circle cx="28" cy="62" r="3.5" fill="#f4c542" stroke="${K}" stroke-width="1.5"/>
    <circle cx="28" cy="31" r="22" fill="#e8f7ff" stroke="${K}" stroke-width="3"/>
    ${balls}
    <ellipse cx="20" cy="20" rx="5" ry="3" fill="#fff" opacity=".8"/>
    <rect x="20" y="6" width="16" height="6" rx="3" fill="#e8465a" stroke="${K}" stroke-width="2"/>
    <rect x="10" y="86" width="36" height="6" rx="3" fill="#a8743f" stroke="${K}" stroke-width="2"/>
  </svg>`;
}

// Miejsce Sówki (Poduszka — domyślna) i dywan (Różowy — domyślny).
export function cushionSvg(id = "") {
  if (id === "miejsce:kapec")
    return `<svg viewBox="0 0 100 30" aria-hidden="true" focusable="false"><g stroke="${K}" stroke-linejoin="round" stroke-linecap="round">
      <path d="M4 20 Q1 7 13 4 Q34 -1 58 4 Q88 8 96 17 Q98 22 94 24 Q50 32 8 25 Q4 24 4 20 Z" fill="#8f6fae" stroke-width="3"/><ellipse cx="33" cy="9" rx="25" ry="5" fill="#4a3560" stroke-width="2.2"/><path d="M4 20 Q50 29 96 17 Q99 23 94 25 Q50 32 8 26 Q4 25 4 20 Z" fill="#f0a84a" stroke-width="2.4"/>
      <g fill="#fff6e8" stroke-width="1.8"><circle cx="65" cy="9" r="4.2"/><circle cx="72.6" cy="10" r="4"/><circle cx="69" cy="5" r="3.6"/></g><g fill="#ffffff" stroke-width="1.6"><circle cx="78" cy="15" r="3.4"/><circle cx="88" cy="16" r="3"/></g></g><circle cx="78.6" cy="15.4" r="1.5" fill="${K}"/><circle cx="87.6" cy="16.4" r="1.4" fill="${K}"/>
    </svg>`;
  return `<svg viewBox="0 0 100 30" aria-hidden="true" focusable="false">
    <ellipse cx="50" cy="17" rx="46" ry="11" fill="#7cc4ee" stroke="${K}" stroke-width="3"/>
    <ellipse cx="50" cy="13" rx="34" ry="5" fill="#a8dbf7"/>
  </svg>`;
}

// SVG różowego owalnego dywanu z białym przeszyciem.
export function rugSvg() {
  return `<svg viewBox="0 0 200 40" aria-hidden="true" focusable="false">
    <ellipse cx="100" cy="20" rx="96" ry="16" fill="#f4a7b9" stroke="${K}" stroke-width="3"/>
    <ellipse cx="100" cy="20" rx="80" ry="10" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 6"/>
  </svg>`;
}

/**
 * Zabawka na podłodze: Złota k20 na poduszeczce (nagroda za event „Krytyczne Hu-hu”); `wynik` — co dziś na niej wypadło
 * (0 — jeszcze nic, wtedy kostka błyszczy). Inne zabawki nie mają jeszcze rysunku.
 */
export function toySvg(id, wynik = 0) {
  if (id !== "zabawka:zlota-k20") return "";
  return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path d="M7 50 Q5 60 14 60 H50 Q59 60 57 50 Q46 55 32 55 Q18 55 7 50 Z" fill="#a3324e" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><circle cx="7.4" cy="51" r="2.6" fill="#ffc933" stroke="${K}" stroke-width="1.8"/><circle cx="56.6" cy="51" r="2.6" fill="#ffc933" stroke="${K}" stroke-width="1.8"/>
    <g class="dz-k20" stroke="${K}" stroke-linejoin="round" stroke-linecap="round"><path d="M32 5 L54 17.5 V42.5 L32 55 L10 42.5 V17.5 Z" fill="#f0b429" stroke-width="3.6"/><path d="M32 15 L45.6 38 H18.4 Z" fill="#ffe08a" stroke-width="2.4"/>
      <path d="M32 5 V15 M54 17.5 L32 15 L10 17.5 M54 17.5 L45.6 38 L54 42.5 M10 17.5 L18.4 38 L10 42.5 M45.6 38 L32 55 L18.4 38" fill="none" stroke-width="1.9"/>
      <text x="32" y="35.4" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${wynik ? 13 : 14}" fill="${K}" stroke="none">${wynik || "?"}</text></g>
    ${wynik ? "" : `<g class="dz-k20-blysk" fill="#ffffff" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"><path d="M55 4 l1.8 4.4 4.4 1.8 -4.4 1.8 -1.8 4.4 -1.8 -4.4 -4.4 -1.8 4.4 -1.8 Z"/><path d="M8 7 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 Z"/></g>`}
  </svg>`;
}

// Ikony dolnego paska, których nie ma w shared/ui/icons.js (Dekoruj — pędzelek, Więcej — trzy kropki).
export const NAV_ICONS = Object.freeze({
  brush: `<svg class="sowie-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 3.5l6 6-8 8-6-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6.5 11.5c-2 0-3.5 1.5-3.5 3.5 0 2-1 3-2 3.5 2.5 1 7 .5 8.5-2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  more: `<svg class="sowie-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="5" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="19" cy="12" r="2.2" fill="currentColor"/></svg>`,
});

// Poziomy VIP „Sowi Klub” (Analiza 7b, rozdz. 9) — małe rysunki 44 × 26 w stylu gry (kontur #3b2f4a), zamiast emoji:
// emoji „🐠” to ryba tropikalna, a śledź jest smukły i srebrny (uwaga właściciela z 2026-11-29). Wszystkie ryby i ssaki
// patrzą w lewo.
const vipSvg = (id, label, body) =>
  `<svg class="dz-vip-icon" data-vip-icon="${id}" viewBox="0 0 44 26" role="img" aria-label="${label}" focusable="false">${body}</svg>`;
export const VIP_ICONS = Object.freeze({
  // Płotka: mała, krępa, srebrzysta z zielonkawym grzbietem, czerwone płetwy i czerwone oko.
  plotka: vipSvg(
    "plotka",
    "Płotka",
    `<g stroke="${K}" stroke-width="1.6" stroke-linejoin="round" fill="#e8553f">
      <path d="M30 13 L39.5 6.5 L37.5 13 L39.5 19.5 Z"/><path d="M13.5 7.4 L18.5 1.4 L24.5 6.6"/><path d="M13.5 18.4 L16 24.4 L21.5 19"/></g>
    <ellipse cx="17.5" cy="13" rx="13.5" ry="7.8" fill="#d9e2d6" stroke="${K}" stroke-width="2"/>
    <path d="M5.2 11.4 Q11 5.8 17.5 5.6 Q25 5.8 30 11 Q18 8.4 5.2 11.4 Z" fill="#6f8f6a"/>
    <circle cx="9.6" cy="12" r="2.6" fill="#e8553f"/><circle cx="9.6" cy="12" r="1.2" fill="${K}"/>`,
  ),
  // Śledź: smukły i długi, granatowy grzbiet, srebrny bok i brzuch, wcięty ogon, bez kolorowych płetw.
  sledz: vipSvg(
    "sledz",
    "Śledź",
    `<g stroke="${K}" stroke-width="1.6" stroke-linejoin="round" fill="#8fa3b8">
      <path d="M33 13 L42.5 5.5 L39.5 13 L42.5 20.5 Z"/><path d="M18 7.6 L21.5 4 L25 7.8"/></g>
    <path d="M2.5 13.6 Q8.5 7 21 7.2 Q30.5 7.6 35 13 Q30.5 18.6 21 18.9 Q8.5 19.2 2.5 13.6 Z" fill="#e3eaf1" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M4.4 12.3 Q10 8.1 21 8.3 Q29.5 8.6 33.6 12.4 Q22 10.4 4.4 12.3 Z" fill="#35577f"/>
    <path d="M9 15.4 Q20 16.6 31 14" fill="none" stroke="#a9bccd" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M10.2 9.4 Q11.4 13.4 10.2 17.4" fill="none" stroke="${K}" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="6.6" cy="12.8" r="1.5" fill="${K}"/><circle cx="6.2" cy="12.3" r=".5" fill="#fff"/>`,
  ),
  // Delfin: szaroniebieski, z dziobem, płetwą grzbietową i jasnym brzuchem.
  delfin: vipSvg(
    "delfin",
    "Delfin",
    `<g stroke="${K}" stroke-width="1.6" stroke-linejoin="round" fill="#5f8fb5">
      <path d="M20 8.6 Q22.5 2.6 27 2.6 Q25 5.2 25.6 8.6"/><path d="M19.5 17.8 Q18.6 22.4 15 23.6 Q16.6 20.4 16.6 17.8"/></g>
    <path d="M1.8 15 L7.8 14 Q12 8 22 8 Q32.5 8 37.6 13.6 L42.2 9 L41.4 15.4 L43 21.2 L37.4 17.6 Q31 21 21 20.6 Q12 20.2 8.4 16.6 Z" fill="#7fa8c9" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M8.8 16.6 Q13.5 19.6 22 19.6 Q30 19.4 35.4 17.4 Q29 16.2 21.5 16.8 Q14 17.4 8.8 16.6 Z" fill="#dcebf5"/>
    <circle cx="12.4" cy="12.6" r="1.4" fill="${K}"/><circle cx="12" cy="12.1" r=".45" fill="#fff"/>`,
  ),
  // Humbak: granatowy wieloryb z długą jasną płetwą i bruzdami na brzuchu.
  humbak: vipSvg(
    "humbak",
    "Humbak",
    `<path d="M2.6 13 Q3.6 5.8 16 5.4 Q30 5 36 11 L42.4 6.4 Q42.8 12 40.2 14 Q42.8 16 42.4 21.4 L36 16.6 Q31 21 18 21 Q4.6 20.6 2.6 13 Z" fill="#3e5f8a" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M5 15.4 Q11 19.6 22 19.8 M7 14.6 Q13 17.6 22 17.8" fill="none" stroke="#c9d9ea" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M17 16.8 Q16 23.4 9 24.6 Q12.2 21.2 13 16.8 Z" fill="#c9d9ea" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>
    <g fill="#2c4568"><circle cx="7" cy="9.6" r=".9"/><circle cx="10" cy="7.8" r=".9"/><circle cx="13.4" cy="6.9" r=".9"/></g>
    <circle cx="9.6" cy="12.6" r="1.4" fill="#fff"/><circle cx="9.9" cy="12.8" r=".8" fill="${K}"/>`,
  ),
});

/** Rysunek poziomu VIP (`plotka`, `sledz`, `delfin`, `humbak`) albo pusty tekst. */
export const vipIcon = (id) => VIP_ICONS[id] || "";
