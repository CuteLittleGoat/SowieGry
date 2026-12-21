// Rysowane ikonki Sowiego Świata dla gier, menu i Dziupli (zadanie 6.12, 2026-12-21 — „ikonki SVG zamiast emoji”):
// każda to tekst SVG 40 × 40 bez plików (bez pobrań) — kontur #3b2f4a, zaokrąglone łączenia, pastelowe kolory
// (te same tokeny co ikonki Sowiego Butiku, shared/dziupla/butik-icons.js) i biały błysk. Klasa `sowie-world-icon`
// (rozmiar w shared/ui/ui.css: 1,25 em, w tekście `is-inline` — 1,1 em). Ikonka nie ma własnego opisu: obok zawsze stoi
// napis albo opis ma przycisk (`aria-hidden`). Sówka i oczko mają kopie w shared/password-gate.js (klasyczny skrypt
// ekranu hasła nie importuje modułów) — zgodność pilnuje tests/unit/ikonki-swiata.test.mjs.
import { OWL_PALETTE as OWL } from "../world/species.js";

const K = "#3b2f4a";

const C = Object.freeze({
  gold: "#f4c542",
  pink: "#ff6f91",
  pinkL: "#ffc2d1",
  blue: "#4d9de0",
  sky: "#bfe9ff",
  violet: "#9b6ddb",
  lavender: "#c9a7f0",
});

/** Biały błysk (przechylona elipsa). */
const shine = (x, y, rx = 2.4, ry = 1.2, angle = -25) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})" fill="#fff" opacity=".85"/>`;

/** Linia z konturem: gruba ciemna pod spodem i węższa kolorowa na wierzchu (fale dźwięku, krzyżyk). */
const rod = (d, color, width = 2.6) =>
  `<path d="${d}" fill="none" stroke="${K}" stroke-width="${width + 2.4}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;

// Głośnik (przycisk muzyki w menu dema): lawendowa skrzynka i fioletowy lejek z błyskiem.
const speaker = `<rect x="4.6" y="14.6" width="9" height="10.8" rx="2.4" fill="${C.lavender}" stroke="${K}" stroke-width="2"/>
  <path d="M13.4 15 L22 8.2 Q24.4 6.8 24.4 9.6 V30.4 Q24.4 33.2 22 31.8 L13.4 25 Z" fill="${C.violet}" stroke="${K}" stroke-width="2"/>
  ${shine(18.4, 13.6, 2.4, 1.1, -40)}`;

// Główka Sówki (z przodu): ta sama co Sówka-maskotka w Sowim Butiku (owlHead w shared/dziupla/butik-icons.js, siatka
// 44 × 44 zmniejszona do 40 × 40) i biały błysk na czubku głowy.
const owl = `<g transform="scale(.909)">
  <path d="M9 15 L6 4 Q12 6 16 11 Z M35 15 L38 4 Q32 6 28 11 Z" fill="${OWL.dark}" stroke="${K}" stroke-width="2.4"/>
  <circle cx="22" cy="24" r="17" fill="${OWL.body}" stroke="${K}" stroke-width="2.8"/>
  <ellipse cx="22" cy="35" rx="9" ry="5.5" fill="${OWL.belly}"/>
  <path d="M22 17 C17 12 9 13 9 21 C9 28 17 30 22 26 C27 30 35 28 35 21 C35 13 27 12 22 17 Z" fill="${OWL.face}"/>
  <circle cx="16" cy="21" r="3.6" fill="#fff" stroke="${K}" stroke-width="1.6"/>
  <circle cx="28" cy="21" r="3.6" fill="#fff" stroke="${K}" stroke-width="1.6"/>
  <circle cx="16.6" cy="21.4" r="1.7" fill="${K}"/><circle cx="28.6" cy="21.4" r="1.7" fill="${K}"/>
  <path d="M20 26 L24 26 L22 30 Z" fill="${OWL.beak}" stroke="${K}" stroke-width="1.3"/>
  <circle cx="12.5" cy="27" r="2.2" fill="#ff9fb2" opacity=".7"/><circle cx="31.5" cy="27" r="2.2" fill="#ff9fb2" opacity=".7"/>
  </g>${shine(14.2, 9.6, 2.6, 1.2, -30)}`;

// Rzęsy oczka: trzy krótkie kreski (u góry przy otwartym oku, u dołu przy zamkniętym).
const lashes = (d) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="2.2"/>`;

const ICONS = {
  // Muzyka włączona: głośnik i dwie błękitne fale dźwięku.
  glosnik: `${speaker}${rod("M28.6 14.6 Q31.8 20 28.6 25.4", C.sky)}${rod("M32.6 10.2 Q38.4 20 32.6 29.8", C.blue, 2.4)}`,
  // Muzyka wyłączona: głośnik i różowy krzyżyk.
  "glosnik-cichy": `${speaker}${rod("M28.6 15.4 L36.4 24.6 M36.4 15.4 L28.6 24.6", C.pink)}`,
  // Sówka (ekran „Hasło sowy”, sówka „Wczytuję postęp…”, okno „Nowszy postęp”).
  sowka: owl,
  // Oczko otwarte (przycisk „Pokaż hasło”): białe oko z niebieską tęczówką, źrenicą, błyskiem i rzęsami.
  oko: `${lashes("M12.4 12 L10.6 8.2 M20 10 V5.8 M27.6 12 L29.4 8.2")}
  <path d="M3.4 21 Q20 6 36.6 21 Q20 34 3.4 21 Z" fill="#fff" stroke="${K}" stroke-width="2.2"/>
  <circle cx="20" cy="20.6" r="7" fill="${C.blue}" stroke="${K}" stroke-width="2"/>
  <circle cx="20" cy="20.6" r="3.2" fill="${K}"/>${shine(17.4, 17.8, 1.9, 1.3, -30)}`,
  // Oczko zamknięte (przycisk „Ukryj hasło”, gdy hasło widać): lawendowa kopułka powieki z błyskiem i rzęsami w dół.
  "oko-zamkniete": `${lashes("M11.7 24 L9.6 28.2 M20 25 V29.8 M28.3 24 L30.4 28.2")}
  <path d="M3.4 21 Q20 3.6 36.6 21 Q20 29 3.4 21 Z" fill="${C.lavender}" stroke="${K}" stroke-width="2.2"/>
  ${shine(13.6, 14.2, 3, 1.3, -32)}`,
};

/** Ikonka Sowiego Świata `name` (tekst SVG); `inline` — w wierszu tekstu (klasa `is-inline`). Nieznana nazwa — pusty
 * tekst. */
export function worldIcon(name, { inline = false } = {}) {
  const body = ICONS[name];
  if (!body) return "";
  return `<svg class="sowie-world-icon${inline ? " is-inline" : ""}" viewBox="0 0 40 40" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
}

/** Nazwy wszystkich ikonek (testy, Atlas grafik). */
export const WORLD_ICON_IDS = Object.freeze(Object.keys(ICONS));
