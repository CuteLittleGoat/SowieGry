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

// Okno: widok za oknem w okrągłej ramie (Łąka — ozdoba domyślna; inne widoki w D5).
const WINDOWS = {
  "okno:laka": `<circle cx="50" cy="50" r="44" fill="#bfe9ff"/>
    <ellipse cx="34" cy="34" rx="14" ry="6" fill="#fff"/><ellipse cx="66" cy="28" rx="10" ry="5" fill="#fff"/>
    <path d="M6 66 Q30 54 52 62 T94 60 L94 94 L6 94 Z" fill="#8fdcaa"/>
    <g fill="#ff9fb2"><circle cx="30" cy="74" r="3"/><circle cx="64" cy="78" r="3"/><circle cx="46" cy="84" r="2.5"/></g>`,
};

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

// Sufit: lampa (Żarówka — domyślna).
export function ceilingSvg() {
  return `<svg viewBox="0 0 40 60" aria-hidden="true" focusable="false">
    <path d="M20 0 V30" stroke="${K}" stroke-width="2"/>
    <path d="M10 34 Q20 22 30 34 Z" fill="#a8743f" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="20" cy="42" r="8" fill="#fff3b0" stroke="${K}" stroke-width="2.5"/>
    <path d="M16 40 Q20 36 24 40" fill="none" stroke="#f4c542" stroke-width="2"/>
  </svg>`;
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
export function cushionSvg() {
  return `<svg viewBox="0 0 100 30" aria-hidden="true" focusable="false">
    <ellipse cx="50" cy="17" rx="46" ry="11" fill="#7cc4ee" stroke="${K}" stroke-width="3"/>
    <ellipse cx="50" cy="13" rx="34" ry="5" fill="#a8dbf7"/>
  </svg>`;
}

export function rugSvg() {
  return `<svg viewBox="0 0 200 40" aria-hidden="true" focusable="false">
    <ellipse cx="100" cy="20" rx="96" ry="16" fill="#f4a7b9" stroke="${K}" stroke-width="3"/>
    <ellipse cx="100" cy="20" rx="80" ry="10" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="8 6"/>
  </svg>`;
}

// Ikony dolnego paska, których nie ma w shared/ui/icons.js (Dekoruj — pędzelek, Więcej — trzy kropki).
export const NAV_ICONS = Object.freeze({
  brush: `<svg class="sowie-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.5 3.5l6 6-8 8-6-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6.5 11.5c-2 0-3.5 1.5-3.5 3.5 0 2-1 3-2 3.5 2.5 1 7 .5 8.5-2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  more: `<svg class="sowie-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="5" cy="12" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="19" cy="12" r="2.2" fill="currentColor"/></svg>`,
});
