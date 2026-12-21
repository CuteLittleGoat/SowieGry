// Rysowane ikonki Sowiego Świata dla gier, menu i Dziupli (zadanie 6.12, 2026-12-21 — „ikonki SVG zamiast emoji”):
// każda to tekst SVG 40 × 40 bez plików (bez pobrań) — kontur #3b2f4a, zaokrąglone łączenia, pastelowe kolory
// (te same tokeny co ikonki Sowiego Butiku, shared/dziupla/butik-icons.js) i biały błysk. Klasa `sowie-world-icon`
// (rozmiar w shared/ui/ui.css: 1,25 em, w tekście `is-inline` — 1,1 em). Ikonka nie ma własnego opisu: obok zawsze stoi
// napis albo opis ma przycisk (`aria-hidden`).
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

const ICONS = {
  // Muzyka włączona: głośnik i dwie błękitne fale dźwięku.
  glosnik: `${speaker}${rod("M28.6 14.6 Q31.8 20 28.6 25.4", C.sky)}${rod("M32.6 10.2 Q38.4 20 32.6 29.8", C.blue, 2.4)}`,
  // Muzyka wyłączona: głośnik i różowy krzyżyk.
  "glosnik-cichy": `${speaker}${rod("M28.6 15.4 L36.4 24.6 M36.4 15.4 L28.6 24.6", C.pink)}`,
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
