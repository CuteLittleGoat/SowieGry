// Sowia Farma — rysowane ikonki Sowiego Drzewka (etap 3, P8; Analiza 9, rozdz. 10.6): tekst SVG 40 × 40 w stylu
// Sowiego Świata (jak ui/friend-icons.js — `iconSvg`): kontur #3b2f4a, pastelowe kolory, biały błysk, bez emoji.
// Listek (waluta drzewka), drzewko w doniczce (przycisk w Przedsionku, nagłówek arkusza), ikonki gałęzi (zakładki
// arkusza) i pąk w trzech stanach: rozwinięty (kwiatek w kolorze gałęzi), gotowy do rozwinięcia (zielony pąk z iskierką)
// i zamknięty (blady pąk z kłódką).
import { BRANCH_COLORS } from "../render/art/tree.js";
import { K, iconSvg } from "./friend-icons.js";

// Biały połysk-elipsa.
const shine = (x, y, rx = 2.4, ry = 1.2, angle = -30) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})" fill="#fff" opacity=".85"/>`;

/** Listek przyjaźni: zielony liść z nerwem i ogonkiem. */
export const leafIcon = (options = {}) =>
  iconSvg(
    `<path d="M9 31 Q8 15 20 9 Q29 5 33 7 Q35 17 28 25 Q20 33 9 31 Z" fill="#7cc96a" stroke="${K}" stroke-width="2.2"/>
    <path d="M10.5 29.5 Q18 21 28 12" fill="none" stroke="#3fae6a" stroke-width="1.8"/>
    <path d="M9 31 L5.5 35" stroke="${K}" stroke-width="2.4"/>
    ${shine(15, 17, 3, 1.4, -50)}`,
    options,
  );

/** Sowie Drzewko w doniczce: korona z kwiatkami nad pniem, terakotowa doniczka. */
export const treeIcon = (options = {}) =>
  iconSvg(
    `<path d="M18 31 L18.6 20 H21.4 L22 31 Z" fill="#a8724a" stroke="${K}" stroke-width="1.8"/>
    <circle cx="12.5" cy="15" r="6" fill="#5cb85f" stroke="${K}" stroke-width="1.8"/>
    <circle cx="27.5" cy="15" r="6" fill="#5cb85f" stroke="${K}" stroke-width="1.8"/>
    <circle cx="20" cy="12.5" r="9" fill="#7cc96a" stroke="${K}" stroke-width="2"/>
    ${shine(15.5, 8.5, 2.6, 1.3)}
    <circle cx="16" cy="14.5" r="1.9" fill="#ff9fb2" stroke="${K}" stroke-width="1"/>
    <circle cx="24" cy="11" r="1.9" fill="#f4c542" stroke="${K}" stroke-width="1"/>
    <circle cx="23" cy="17.5" r="1.9" fill="#8fd3ff" stroke="${K}" stroke-width="1"/>
    <path d="M11 27 H29 L27 37 H13 Z" fill="#e08a5a" stroke="${K}" stroke-width="2"/>
    <rect x="9.5" y="25" width="21" height="4.5" rx="1.6" fill="#f0a77c" stroke="${K}" stroke-width="2"/>`,
    options,
  );

// Ikonki gałęzi (zakładki arkusza): korzenie, pień, konary klas, korona, Gałązka Farmy.
const BRANCH_ART = Object.freeze({
  // Korzenie: kępka trawy nad ziemią i trzy korzonki w ziemi.
  korzenie: `<rect x="5" y="15" width="30" height="20" rx="5" fill="#c99a6b" stroke="${K}" stroke-width="2"/>
    <path d="M20 15 V25 Q20 29 15 32 M20 22 Q24 25 27 31 M20 18 Q15 20 11 23" fill="none" stroke="#f3e2c7" stroke-width="2.6"/>
    <path d="M13 15 Q14 8 17 6 M20 15 V5 M27 15 Q26 8 23 6" fill="none" stroke="#3fae6a" stroke-width="2.6"/>
    ${shine(10, 19, 2.4, 1.1, -20)}`,
  // Pień: kawałek pnia z słojami i listkiem.
  pien: `<path d="M10 34 V13 Q20 9 30 13 V34 Z" fill="#a8724a" stroke="${K}" stroke-width="2"/>
    <ellipse cx="20" cy="13" rx="10" ry="3.6" fill="#e5b98a" stroke="${K}" stroke-width="2"/>
    <ellipse cx="20" cy="13" rx="5" ry="1.7" fill="none" stroke="#c48d5c" stroke-width="1.4"/>
    <path d="M15 20 V30 M24 19 V27" stroke="#8a5a3b" stroke-width="1.6"/>
    <path d="M30 20 Q37 16 37 22 Q33 25 30 22 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.6"/>
    ${shine(13, 24, 1.1, 3, 0)}`,
  // Konary klas: rozwidlona gałąź z trzema listkami w kolorach klas.
  konary: `<path d="M8 34 Q14 26 20 22 Q26 17 31 9 M20 22 Q15 16 9 13" fill="none" stroke="${K}" stroke-width="5"/>
    <path d="M8 34 Q14 26 20 22 Q26 17 31 9 M20 22 Q15 16 9 13" fill="none" stroke="#a8724a" stroke-width="2.6"/>
    <circle cx="31" cy="8.5" r="4" fill="${BRANCH_COLORS.czarodziejka}" stroke="${K}" stroke-width="1.6"/>
    <circle cx="8.5" cy="12.5" r="4" fill="${BRANCH_COLORS.wojowniczka}" stroke="${K}" stroke-width="1.6"/>
    <circle cx="27" cy="24" r="4" fill="${BRANCH_COLORS.poszukiwaczka}" stroke="${K}" stroke-width="1.6"/>
    <path d="M22 21 L27 24" stroke="#a8724a" stroke-width="2"/>
    ${shine(29.8, 7.2, 1.2, 0.7)}`,
  // Korona: okrągła korona drzewa ze złotą gwiazdką-skarbem.
  korona: `<circle cx="13" cy="20" r="7" fill="#5cb85f" stroke="${K}" stroke-width="2"/>
    <circle cx="27" cy="20" r="7" fill="#5cb85f" stroke="${K}" stroke-width="2"/>
    <circle cx="20" cy="17" r="10" fill="#7cc96a" stroke="${K}" stroke-width="2"/>
    <path d="M20 9.5 L22.2 14.2 L27.2 14.7 L23.4 18 L24.6 23 L20 20.4 L15.4 23 L16.6 18 L12.8 14.7 L17.8 14.2 Z" fill="#f4c542" stroke="${K}" stroke-width="1.6"/>
    <path d="M18 27 L18.6 35 H21.4 L22 27" fill="#a8724a" stroke="${K}" stroke-width="1.8"/>
    ${shine(14, 12, 2.4, 1.2)}`,
  // Gałązka Farmy: konewka z kiełkiem.
  farma: `<path d="M8 17 H26 V33 Q26 35 24 35 H10 Q8 35 8 33 Z" fill="#8fd3ff" stroke="${K}" stroke-width="2"/>
    <path d="M26 21 L35 14 L36.5 16.5 L28 26" fill="#8fd3ff" stroke="${K}" stroke-width="2"/>
    <path d="M12 17 Q17 9 22 17" fill="none" stroke="${K}" stroke-width="2"/>
    <path d="M17 17 V11 M17 12 Q13 9 12 6 Q16 6.5 17 11 M17 12 Q21 8 23 8 Q22 11.5 17 12" fill="#7cc96a" stroke="${K}" stroke-width="1.5"/>
    ${shine(12, 22, 1.4, 3, 0)}`,
});

/** Ikonka gałęzi (`korzenie`, `pien`, `konary`, `korona`, `farma`). */
export const branchIcon = (branch, options = {}) => iconSvg(BRANCH_ART[branch] || BRANCH_ART.konary, options);
export const BRANCH_ICON_IDS = Object.freeze(Object.keys(BRANCH_ART));

/** Kwiatek rozwiniętego pąka w kolorze gałęzi `branch` (5 płatków, żółty środek). */
function blossom(color) {
  const petals = [0, 1, 2, 3, 4]
    .map((index) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5;
      const x = (20 + Math.cos(angle) * 8.5).toFixed(2);
      const y = (19 + Math.sin(angle) * 8.5).toFixed(2);
      return `<circle cx="${x}" cy="${y}" r="6.4"/>`;
    })
    .join("");
  return `<path d="M20 27 V37" stroke="#3fae6a" stroke-width="2.6"/>
    <g fill="${color}" stroke="${K}" stroke-width="1.8">${petals}</g>
    <circle cx="20" cy="19" r="4.6" fill="#ffe27a" stroke="${K}" stroke-width="1.6"/>
    ${shine(17.4, 16.5, 1.6, 0.9)}`;
}

/**
 * Pąk w arkuszu drzewka: `stan` — "open" (rozwinięty: kwiatek w kolorze gałęzi `branch`), "ready" (można rozwinąć:
 * zielony pąk z iskierką), "locked" (jeszcze nie: blady pąk z przerywanym konturem i kłódką).
 */
export function budIcon(stan, branch = "korzenie", options = {}) {
  if (stan === "open") return iconSvg(blossom(BRANCH_COLORS[branch] || "#ff9fb2"), options);
  const ready = stan === "ready";
  const fill = ready ? "#7cc96a" : "#dfe6dc";
  const body = `<path d="M20 30 V38" stroke="${ready ? "#3fae6a" : "#b8c2b4"}" stroke-width="2.6"/>
    <path d="M20 8 Q30 17 26 26 Q23 31 20 31 Q17 31 14 26 Q10 17 20 8 Z" fill="${fill}" stroke="${K}" stroke-width="2" ${ready ? "" : 'stroke-dasharray="3 2.4"'}/>
    <path d="M20 12 Q17 20 20 30" fill="none" stroke="${ready ? "#3fae6a" : "#c4cdc0"}" stroke-width="1.6"/>
    ${shine(16.5, 17, 1.4, 2.8, 15)}`;
  const extra = ready
    ? `<path d="M31 5 L32.4 9 L36.4 10.4 L32.4 11.8 L31 15.8 L29.6 11.8 L25.6 10.4 L29.6 9 Z" fill="#f4c542" stroke="${K}" stroke-width="1.3"/>`
    : `<rect x="25" y="25" width="11" height="9" rx="2" fill="#d8cfe6" stroke="${K}" stroke-width="1.6"/>
      <path d="M27.5 25 V22.5 Q30.5 18.5 33.5 22.5 V25" fill="none" stroke="${K}" stroke-width="1.6"/>`;
  return iconSvg(body + extra, options);
}
