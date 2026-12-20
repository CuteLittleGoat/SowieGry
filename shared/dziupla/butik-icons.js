// Rysowane ikonki Sowiego Butiku (uwaga właściciela z 2026-12-06: „Popraw wszystkie ikony w butiku, żeby to nie były
// zwykłe emoji tylko ikony SVG w stylu Sowiego Świata”). Każda ikonka to tekst SVG 40 × 40 (bez plików — bez pobrań):
// kontur #3b2f4a, zaokrąglone łączenia, paleta Sowiego Świata (te same kolory co stroje w assets/svg/garderoba/
// i rysunki Farmy), biały błysk. Klasa `dz-icon-svg` (1,2 em — wielkość emoji kafelka; shared/dziupla/dziupla.css,
// shared/menu/menu.css). Ikonka nie ma własnego opisu — obok zawsze stoi nazwa rzeczy (`aria-hidden`).
import { OWL_PALETTE } from "../world/species.js";

const K = "#3b2f4a";

/** Paleta ikonek (tokeny Sowiego Świata). */
export const ICON_COLORS = Object.freeze({
  gold: "#f4c542",
  goldD: "#d99a1e",
  pink: "#ff6f91",
  pinkL: "#ffc2d1",
  rose: "#ff9fb2",
  red: "#e8465a",
  orange: "#ff9d4d",
  blue: "#4d9de0",
  sky: "#bfe9ff",
  ice: "#dff5fb",
  navy: "#2b2f5a",
  whale: "#3e5f8a",
  whaleL: "#c9d9ea",
  green: "#3fae6a",
  greenL: "#8fdcaa",
  violet: "#9b6ddb",
  violetD: "#5b3f8f",
  wood: "#c98a4f",
  woodD: "#a8743f",
  cream: "#fff6e3",
  straw: "#f2d48a",
  silver: "#d5dde6",
  silverD: "#8a97a6",
  cocoa: "#c9a27e",
  ink: "#2d2a3a",
  white: "#ffffff",
});
const C = ICON_COLORS;

// Zaokrąglenie do 0,01 (krótszy tekst SVG).
const r1 = (value) => Math.round(value * 100) / 100;
// Atrybuty konturu w kolorze Sowiego Świata.
const line = (width = 2) => `stroke="${K}" stroke-width="${width}"`;

/** Opakowanie: `<svg class="dz-icon-svg" viewBox="0 0 40 40">` z zaokrąglonymi łączeniami; `inline` — ikonka w tekście
 * (klasa `is-inline`: wysokość wiersza, np. piórko przy cenie, kłódka na przycisku). */
export const iconSvg = (body, { inline = false } = {}) =>
  `<svg class="dz-icon-svg${inline ? " is-inline" : ""}" viewBox="0 0 40 40" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;

// --- Klocki rysunków ---------------------------------------------------------------------------------------------

/** Biały błysk (elipsa, przechylona). */
const shine = (x, y, rx = 2.6, ry = 1.3, angle = -25) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${x} ${y})" fill="#fff" opacity=".8"/>`;

/** Gwiazdka pięcioramienna (środek, promień zewnętrzny; wewnętrzny 0,45). */
function starPath(cx, cy, r, inner = 0.45) {
  const points = [];
  for (let index = 0; index < 10; index += 1) {
    const radius = index % 2 ? r * inner : r;
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    points.push(`${r1(cx + radius * Math.cos(angle))} ${r1(cy + radius * Math.sin(angle))}`);
  }
  return `M${points.join(" L")} Z`;
}
// Gwiazdka z konturem (domyślnie złota).
const star = (cx, cy, r, fill = C.gold, width = 1.3) =>
  `<path d="${starPath(cx, cy, r)}" fill="${fill}" ${line(width)}/>`;

/** Błysk czteroramienny (jak ✨). */
const sparkle = (cx, cy, r, fill = C.gold, width = 1.1) =>
  `<path d="M${cx} ${cy - r} Q${cx} ${cy} ${cx + r} ${cy} Q${cx} ${cy} ${cx} ${cy + r} Q${cx} ${cy} ${cx - r} ${cy} Q${cx} ${cy} ${cx} ${cy - r} Z" fill="${fill}" ${line(width)}/>`;

/** Serduszko o środku (cx, cy) i wielkości s (szerokość ok. 2,6 s). */
const heart = (cx, cy, s, fill = C.pink, width = 1.6) =>
  `<path d="M${cx} ${r1(cy + s * 0.95)} C${r1(cx - s * 1.5)} ${r1(cy - s * 0.05)} ${r1(cx - s * 0.85)} ${r1(cy - s * 1.25)} ${cx} ${r1(cy - s * 0.4)} C${r1(cx + s * 0.85)} ${r1(cy - s * 1.25)} ${r1(cx + s * 1.5)} ${r1(cy - s * 0.05)} ${cx} ${r1(cy + s * 0.95)} Z" fill="${fill}" ${line(width)}/>`;

/** Nutka (główka w (x, y), laseczka w górę, chorągiewka). */
const note = (x, y, fill = C.violet, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M2.2 0 V-11 Q6 -9 7.6 -5.6 Q5.4 -7.4 2.2 -7.6" fill="none" ${line(1.8)}/>
    <ellipse cx="0" cy="0.4" rx="3" ry="2.3" transform="rotate(-20 0 0.4)" fill="${fill}" ${line(1.6)}/></g>`;

/** Chmurka (środek dołu w (cx, cy), skala s). */
const cloud = (cx, cy, s = 1) =>
  `<path transform="translate(${cx} ${cy}) scale(${s})" d="M-7 0 Q-10 0 -9.4 -3 Q-8.6 -6 -5 -5.2 Q-4 -9.4 0.4 -8.6 Q4.6 -8 4.6 -4.4 Q8.8 -5 9.2 -1.4 Q9.4 0 7 0 Z" fill="#fff" ${line(1.6 / s)}/>`;

/** Kafelek z Sowich Trójek (zaokrąglony kwadrat z błyskiem). */
const tile = (x, y, size, fill, angle = 0) =>
  `<g transform="rotate(${angle} ${x + size / 2} ${y + size / 2})"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${r1(size * 0.28)}" fill="${fill}" ${line(1.5)}/>
    <ellipse cx="${r1(x + size * 0.33)}" cy="${r1(y + size * 0.3)}" rx="${r1(size * 0.16)}" ry="${r1(size * 0.09)}" fill="#fff" opacity=".8"/></g>`;

/** Kwiatek: płatki wokół środka. */
function flower(cx, cy, r, fill, center = C.gold, petals = 5) {
  const parts = [];
  for (let index = 0; index < petals; index += 1) {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / petals;
    parts.push(
      `<circle cx="${r1(cx + r * 0.62 * Math.cos(angle))}" cy="${r1(cy + r * 0.62 * Math.sin(angle))}" r="${r1(r * 0.5)}" fill="${fill}" ${line(1.1)}/>`,
    );
  }
  return `${parts.join("")}<circle cx="${cx}" cy="${cy}" r="${r1(r * 0.36)}" fill="${center}" ${line(1)}/>`;
}

/** Puchata kulka Wypluffki (jak `WYPLUFFKA_SVG`): pięć kłębków wokół kulki o promieniu r. */
function fluffBall(cx, cy, r, fill = C.cocoa) {
  const bumps = [-90, -30, 30, 150, 210]
    .map((degrees) => {
      const angle = (degrees * Math.PI) / 180;
      return `<circle cx="${r1(cx + r * 0.95 * Math.cos(angle))}" cy="${r1(cy + r * 0.95 * Math.sin(angle))}" r="${r1(r * 0.32)}"/>`;
    })
    .join("");
  return `<g fill="${fill}" ${line(1.2)}>${bumps}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${line(1.6)}/>
    <ellipse cx="${r1(cx - r * 0.35)}" cy="${r1(cy - r * 0.35)}" rx="${r1(r * 0.3)}" ry="${r1(r * 0.18)}" fill="#fff" opacity=".85"/>`;
}

/** Piórko (stosina z dołu po lewej do góry po prawej, chorągiewka z prążkami). */
const feather = (fill, stripe) =>
  `<path d="M9 33 Q7 21 16 13 Q24 6 35 4 Q34 13 28 20 Q24 25 19 26 L21 28 Q15 32 9 33 Z" fill="${fill}" ${line(2)}/>
    <path d="M15 17 Q19 19 21 23 M20 12 Q24 15 25 19 M26 8 Q29 10 30 14" fill="none" stroke="${stripe}" stroke-width="2"/>
    <path d="M5 37 Q14 24 33 6" fill="none" ${line(1.8)}/>${shine(20, 10.5, 3, 1.2, -35)}`;

/** Głowa sowy (rysunek jak `owlSwatch`, kwadrat `size` o środku (cx, cy)). */
export function owlHead(cx, cy, size, colors = OWL_PALETTE) {
  const scale = size / 44;
  return `<g transform="translate(${r1(cx - size / 2)} ${r1(cy - size / 2)}) scale(${r1(scale * 1000) / 1000})">
    <path d="M9 15 L6 4 Q12 6 16 11 Z M35 15 L38 4 Q32 6 28 11 Z" fill="${colors.dark}" stroke="${K}" stroke-width="2.4"/>
    <circle cx="22" cy="24" r="17" fill="${colors.body}" stroke="${K}" stroke-width="2.8"/>
    <ellipse cx="22" cy="35" rx="9" ry="5.5" fill="${colors.belly}"/>
    <path d="M22 17 C17 12 9 13 9 21 C9 28 17 30 22 26 C27 30 35 28 35 21 C35 13 27 12 22 17 Z" fill="${colors.face}"/>
    <circle cx="16" cy="21" r="3.6" fill="#fff" stroke="${K}" stroke-width="1.6"/><circle cx="28" cy="21" r="3.6" fill="#fff" stroke="${K}" stroke-width="1.6"/>
    <circle cx="16.6" cy="21.4" r="1.7" fill="${K}"/><circle cx="28.6" cy="21.4" r="1.7" fill="${K}"/>
    <path d="M20 26 L24 26 L22 30 Z" fill="${colors.beak}" stroke="${K}" stroke-width="1.3"/>
    <circle cx="12.5" cy="27" r="2.2" fill="#ff9fb2" opacity=".7"/><circle cx="31.5" cy="27" r="2.2" fill="#ff9fb2" opacity=".7"/></g>`;
}

/** Głowa kózki (z przodu, w kwadracie 40 × 40): rogi, uszy, pyszczek, bródka. */
function goatHead({ fill = "#fffaf2", horn = "#d9c7a0", ear = "#f3e3c8", inner = C.pinkL, muzzle = C.pinkL } = {}) {
  return `<g ${line(2)}>
    <path d="M14.5 11 Q10 3.5 15 1.6 Q14.6 6 17.6 9.6 Z" fill="${horn}"/><path d="M25.5 11 Q30 3.5 25 1.6 Q25.4 6 22.4 9.6 Z" fill="${horn}"/>
    <ellipse cx="8.6" cy="16" rx="5.6" ry="2.8" transform="rotate(18 8.6 16)" fill="${ear}"/>
    <ellipse cx="31.4" cy="16" rx="5.6" ry="2.8" transform="rotate(-18 31.4 16)" fill="${ear}"/>
    <path d="M18.4 32 L20 38 L21.6 32 Z" fill="${fill}"/>
    <path d="M12 13.5 Q12 8.6 20 8.6 Q28 8.6 28 13.5 L27.2 26 Q26.4 33.4 20 33.4 Q13.6 33.4 12.8 26 Z" fill="${fill}"/>
    <ellipse cx="20" cy="28.2" rx="5" ry="3.6" fill="${muzzle}" stroke-width="1.5"/></g>
    <ellipse cx="8.4" cy="16" rx="3" ry="1.1" transform="rotate(18 8.4 16)" fill="${inner}"/>
    <ellipse cx="31.6" cy="16" rx="3" ry="1.1" transform="rotate(-18 31.6 16)" fill="${inner}"/>
    <circle cx="16.2" cy="18.6" r="1.8" fill="${K}"/><circle cx="23.8" cy="18.6" r="1.8" fill="${K}"/>
    <circle cx="15.7" cy="18" r=".6" fill="#fff"/><circle cx="23.3" cy="18" r=".6" fill="#fff"/>
    <circle cx="18.4" cy="28" r=".8" fill="${K}"/><circle cx="21.6" cy="28" r=".8" fill="${K}"/>${shine(15.5, 12, 2.2, 1)}`;
}

/** Humbak z boku (jak poziom VIP „Humbak”, patrzy w lewo); skala względem rysunku 44 × 26. */
function whale(x, y, scale = 0.86, { body = C.whale, belly = C.whaleL } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M2.6 13 Q3.6 5.8 16 5.4 Q30 5 36 11 L42.4 6.4 Q42.8 12 40.2 14 Q42.8 16 42.4 21.4 L36 16.6 Q31 21 18 21 Q4.6 20.6 2.6 13 Z" fill="${body}" stroke="${K}" stroke-width="2.2"/>
    <path d="M5 15.4 Q11 19.6 22 19.8 M7 14.6 Q13 17.6 22 17.8" fill="none" stroke="${belly}" stroke-width="1.3"/>
    <path d="M17 16.8 Q16 23.4 9 24.6 Q12.2 21.2 13 16.8 Z" fill="${belly}" stroke="${K}" stroke-width="1.8"/>
    <circle cx="9.6" cy="12.6" r="1.6" fill="#fff"/><circle cx="9.9" cy="12.8" r=".9" fill="${K}"/>
    <ellipse cx="16" cy="8.4" rx="3.6" ry="1.2" fill="#fff" opacity=".55"/></g>`;
}

/** Kapelusz-trójgraniasty pirata (czarny, złota lamówka, czaszka) w kwadracie 40 × 40. */
const pirateHat = `<g ${line(2)}>
    <path d="M9.5 21 Q11 7 20 7 Q29 7 30.5 21 Z" fill="${C.ink}"/>
    <path d="M2 20 Q11 17 20 23 Q29 17 38 20 Q35 30 20 30.5 Q5 30 2 20 Z" fill="${C.ink}"/></g>
    <path d="M4.4 21.4 Q11 19.4 20 24.6 Q29 19.4 35.6 21.4" fill="none" stroke="${C.gold}" stroke-width="1.6"/>
    <path d="M15.6 18.6 L24.4 11.4 M15.6 11.4 L24.4 18.6" stroke="#fff" stroke-width="1.8"/>
    <circle cx="20" cy="14" r="3.6" fill="#fff" ${line(1.2)}/><circle cx="18.7" cy="13.6" r=".9" fill="${K}"/><circle cx="21.3" cy="13.6" r=".9" fill="${K}"/>`;

/** Okrągłe okno Dziupli z widokiem (widok rysowany w kole o środku 20,20 i promieniu 13). */
const roundWindow = (view) =>
  `<circle cx="20" cy="20" r="14" fill="${C.sky}"/>${view}
    <path d="M20 6 V34 M6 20 H34" stroke="${C.woodD}" stroke-width="2.6"/>
    <circle cx="20" cy="20" r="15.6" fill="none" stroke="${C.woodD}" stroke-width="4"/>
    <circle cx="20" cy="20" r="17.8" fill="none" ${line(1.8)}/><circle cx="20" cy="20" r="13.6" fill="none" ${line(1.4)}/>`;

/** Dziupla w pniu (wygląd całej dziupli): pień, otwór, motyw. */
const hollow = (trunk, hole, extra = "") =>
  `<path d="M5 38 Q9 30 9 18 Q9 5 20 4.5 Q31 5 31 18 Q31 30 35 38 Z" fill="${trunk}" ${line(2)}/>
    <ellipse cx="20" cy="19" rx="7" ry="9" fill="${hole}" ${line(2)}/>${extra}
    <path d="M12 30 Q13 33 12 36 M28 29 Q27 33 28 36" fill="none" ${line(1.2)} opacity=".5"/>`;

/** Szafa (dwudrzwiowa) w kolorze `body`, z dodatkami `extra`. */
const wardrobe = (body, door, extra = "") =>
  `<rect x="7" y="4" width="26" height="33" rx="4" fill="${body}" ${line(2)}/>
    <rect x="10" y="7" width="9.4" height="27" rx="2.4" fill="${door}" ${line(1.5)}/>
    <rect x="20.6" y="7" width="9.4" height="27" rx="2.4" fill="${door}" ${line(1.5)}/>${extra}`;

/** Rama obrazka (`outer` — kolor ramy, `inner` — obrazek w środku). */
const frame = (outer, inner) =>
  `<rect x="4.5" y="4.5" width="31" height="31" rx="4" fill="${outer}" ${line(2)}/>
    <rect x="10" y="10" width="20" height="20" rx="2" fill="${C.sky}" ${line(1.6)}/>${inner}`;

/** Półka z doniczkami: `count` doniczek, ostatnia z gwiazdką (nowe miejsce). */
function shelf(count) {
  const step = 30 / count;
  const pots = [];
  for (let index = 0; index < count; index += 1) {
    const x = r1(5 + step * index + step / 2);
    const last = index === count - 1;
    pots.push(
      `<path d="M${r1(x - 1.6)} 18 Q${x} 12 ${r1(x + 1.6)} 18" fill="none" stroke="${C.green}" stroke-width="1.8"/>`,
      `<path d="M${r1(x - 2.6)} 18 H${r1(x + 2.6)} L${r1(x + 2)} 24 H${r1(x - 2)} Z" fill="${last ? C.gold : C.orange}" ${line(1.3)}/>`,
    );
  }
  return `<rect x="2" y="24" width="36" height="5" rx="2" fill="${C.wood}" ${line(2)}/>
    <path d="M8 29 L8 34 L12 29 M32 29 L32 34 L28 29" fill="${C.woodD}" ${line(1.6)}/>${pots.join("")}${sparkle(33, 8, 4.4)}`;
}

/** Dywan w perspektywie (owal) z wzorem `pattern`. */
const rug = (fill, pattern = "") =>
  `<path d="M2 24 H0.6 M2 21 H0.6 M2 27 H0.6 M38 24 H39.4 M38 21 H39.4 M38 27 H39.4" ${line(1.3)}/>
    <ellipse cx="20" cy="24" rx="18" ry="11" fill="${fill}" ${line(2)}/>${pattern}`;

/** Czajniczek (korpus, pokrywka, ucho, dzióbek) — `spout` to dodatek na końcu dzióbka. */
const teapot = (fill, dots, spout = "") =>
  `<path d="M30 17 Q38.5 20 31 31" fill="none" stroke="${K}" stroke-width="5.4"/><path d="M30 17 Q38.5 20 31 31" fill="none" stroke="${fill}" stroke-width="2.8"/>
    <path d="M10 24 L3.6 15.6 L6.4 13.6 L13 20" fill="${fill}" ${line(2)}/>${spout}
    <ellipse cx="19.6" cy="25" rx="12.4" ry="10" fill="${fill}" ${line(2)}/>
    <path d="M12.6 17.4 Q19.6 9.6 26.6 17.4 Z" fill="${fill}" ${line(2)}/><circle cx="19.6" cy="11.4" r="2.2" fill="${C.gold}" ${line(1.4)}/>
    <g fill="${dots}"><circle cx="15" cy="25" r="1.6"/><circle cx="21.5" cy="29.5" r="1.6"/><circle cx="24.5" cy="22" r="1.6"/><circle cx="14.4" cy="31" r="1.1"/></g>${shine(13.6, 20.6, 2.6, 1.2)}`;

// --- Ikonki rzeczy ------------------------------------------------------------------------------------------------

const ITEMS = {
  // Stroje za piórka (SowiePlatform.COSMETICS; kolory jak nakładki w assets/svg/garderoba/).
  "outfit:none": owlHead(20, 21, 38),
  "outfit:bow": `<g ${line(2)}>
    <path d="M18.6 21.4 L13 34 L17.4 31.6 L19.6 35.4 L21.2 22 Z" fill="${C.pink}"/><path d="M21.4 21.4 L27 34 L22.6 31.6 L20.4 35.4 L18.8 22 Z" fill="${C.pink}"/>
    <path d="M20 20 C13 9 3.6 10 3.6 18 C3.6 27 13 27 20 20 Z" fill="${C.pink}"/><path d="M20 20 C27 9 36.4 10 36.4 18 C36.4 27 27 27 20 20 Z" fill="${C.pink}"/>
    <circle cx="20" cy="20" r="4.4" fill="${C.gold}"/></g>
    <path d="M8 16 Q10 13 13.6 14 M26.4 14 Q30 13 32 16" fill="none" stroke="#fff" stroke-width="1.8"/>`,
  "outfit:glasses": `<path d="M18 18.6 Q20 16.4 22 18.6 M4.4 17 L1.6 14.6 M35.6 17 L38.4 14.6" fill="none" ${line(2.2)}/>
    <rect x="3.6" y="13.4" width="14.4" height="12" rx="5.4" fill="${C.sky}" stroke="${K}" stroke-width="2.6"/>
    <rect x="22" y="13.4" width="14.4" height="12" rx="5.4" fill="${C.sky}" stroke="${K}" stroke-width="2.6"/>
    <path d="M7 22 L12 16 M10.6 23.4 L14.4 19 M25.4 22 L30.4 16 M29 23.4 L32.8 19" stroke="#fff" stroke-width="1.6"/>`,
  "outfit:flowerCrown": `<ellipse cx="20" cy="21" rx="16" ry="7.4" fill="none" stroke="${K}" stroke-width="4.6"/>
    <ellipse cx="20" cy="21" rx="16" ry="7.4" fill="none" stroke="${C.green}" stroke-width="2.4"/>
    <ellipse cx="9.6" cy="27.6" rx="2.6" ry="1.4" transform="rotate(30 9.6 27.6)" fill="${C.greenL}" ${line(1.1)}/>
    <ellipse cx="30.4" cy="27.6" rx="2.6" ry="1.4" transform="rotate(-30 30.4 27.6)" fill="${C.greenL}" ${line(1.1)}/>
    ${flower(13, 14.6, 4, C.rose)}${flower(27, 14.6, 4, "#fff", C.orange)}
    ${flower(5.4, 23.6, 4.6, "#fff", C.pink)}${flower(13.4, 27.4, 4.8, C.pink)}${flower(20, 28.6, 5, C.orange, C.gold)}${flower(26.6, 27.4, 4.8, "#fff", C.gold)}${flower(34.6, 23.6, 4.6, C.rose)}`,
  "outfit:gardenerHat": `<ellipse cx="20" cy="27" rx="18" ry="7" fill="${C.gold}" ${line(2)}/>
    <path d="M9.6 26 Q9.6 10.4 20 10.4 Q30.4 10.4 30.4 26 Q20 29.4 9.6 26 Z" fill="${C.gold}" ${line(2)}/>
    <path d="M9.9 20.6 Q20 24 30.1 20.6 L30.3 25.4 Q20 28.6 9.7 25.4 Z" fill="${C.green}" ${line(1.6)}/>
    <path d="M6 29.4 Q20 33 34 29.4 M14 14 Q16 21 14 25" fill="none" stroke="${C.goldD}" stroke-width="1.2"/>
    ${flower(26.4, 22.6, 4.2, C.pink)}${shine(15, 14, 2.6, 1.2)}`,
  "outfit:cap": `<path d="M26.6 22.4 Q36 21 39 26.4 Q31 28.8 25.6 26.6 Z" fill="${C.pink}" ${line(2)}/>
    <path d="M5 26 Q5 10 19 10 Q31 10 31 25 Q18 28.4 5 26 Z" fill="${C.blue}" ${line(2)}/>
    <path d="M19 10.6 Q14 16 13.4 26.6 M19 10.6 Q23.6 16 23.4 26.4" fill="none" ${line(1.3)}/>
    <circle cx="19" cy="10" r="2" fill="${C.pink}" ${line(1.4)}/>${shine(11.6, 15.6, 3, 1.3, -40)}`,
  "outfit:scarf": `<path d="M21.6 21 L19.4 35.6 L27.4 36 L28.4 20.4 Z" fill="${C.pink}" ${line(2)}/>
    <path d="M5 12.6 Q20 21 35 12.6 L35.4 19.4 Q20 28 4.6 19.4 Z" fill="${C.pink}" ${line(2)}/>
    <path d="M10 16.6 L10 22.6 M16 19 L16 25 M24 19 L24 25 M30 16.6 L30 22.6 M21 27 L27.8 27.6 M20.6 31 L27.6 31.4" stroke="#fff" stroke-width="1.8"/>
    <path d="M20.4 36 V38.6 M23.4 36.2 V38.8 M26.4 36.2 V38.8" ${line(1.4)}/>`,
  "outfit:backpack": `<path d="M15.4 9.4 Q15.4 3.6 20 3.6 Q24.6 3.6 24.6 9.4" fill="none" ${line(2.4)}/>
    <rect x="8.6" y="8.6" width="22.8" height="27.6" rx="7" fill="${C.rose}" ${line(2)}/>
    <path d="M9 18 Q20 23.6 31 18 L31 14 Q20 19.4 9 14 Z" fill="${C.violet}" ${line(1.6)}/>
    <rect x="13" y="23" width="14" height="10" rx="3" fill="${C.violet}" ${line(1.6)}/>
    <rect x="18.2" y="18.4" width="3.6" height="4.6" rx="1" fill="${C.gold}" ${line(1.2)}/>${shine(13.2, 12.6, 2.6, 1.2)}`,
  "outfit:bubbleTrail": `<g fill="${C.ice}" ${line(1.8)}><circle cx="14" cy="24" r="10"/><circle cx="29.6" cy="12" r="6.4"/><circle cx="31" cy="29.6" r="4.4"/><circle cx="7.4" cy="8" r="3.2"/></g>
    <path d="M8.6 20 Q9.6 16.6 13 15.6 M26.4 9.4 Q27.4 7.8 29 7.6" fill="none" stroke="#fff" stroke-width="2"/>
    <circle cx="19" cy="29" r="1.6" fill="#fff" opacity=".9"/>`,
  "outfit:crown": `<path d="M7 31 L5 12 L13.4 19.6 L20 6 L26.6 19.6 L35 12 L33 31 Z" fill="${C.gold}" ${line(2.2)}/>
    <rect x="7" y="25.6" width="26" height="6" rx="1.4" fill="${C.goldD}" ${line(1.8)}/>
    <circle cx="20" cy="14.4" r="2.8" fill="${C.pink}" ${line(1.4)}/><circle cx="5" cy="11.4" r="2" fill="${C.gold}" ${line(1.4)}/><circle cx="35" cy="11.4" r="2" fill="${C.gold}" ${line(1.4)}/>
    <circle cx="13" cy="28.6" r="1.8" fill="${C.blue}" ${line(1.1)}/><circle cx="27" cy="28.6" r="1.8" fill="${C.green}" ${line(1.1)}/>
    <path d="M10 22 L9 16.6" stroke="#fff" stroke-width="1.8"/>`,
  "outfit:bowTie": `<g ${line(2)}><path d="M20 20 L4.6 11.4 Q1.8 20 4.6 28.6 Z" fill="${C.violet}"/><path d="M20 20 L35.4 11.4 Q38.2 20 35.4 28.6 Z" fill="${C.violet}"/>
    <rect x="15.6" y="15.4" width="8.8" height="9.2" rx="3" fill="${C.gold}"/></g>
    <path d="M7.6 16 L8 22 M32.4 16 L32 22" stroke="#fff" stroke-width="1.6" opacity=".8"/>`,
  "outfit:headphones": `<path d="M7.4 24 Q7.4 6 20 6 Q32.6 6 32.6 24" fill="none" stroke="${K}" stroke-width="6"/>
    <path d="M7.4 24 Q7.4 6 20 6 Q32.6 6 32.6 24" fill="none" stroke="${C.pink}" stroke-width="3"/>
    <rect x="3" y="19.6" width="9.4" height="15" rx="4.4" fill="${C.pink}" ${line(2)}/><rect x="27.6" y="19.6" width="9.4" height="15" rx="4.4" fill="${C.pink}" ${line(2)}/>
    <rect x="11" y="22" width="3.4" height="10" rx="1.6" fill="${C.violet}" ${line(1.4)}/><rect x="25.6" y="22" width="3.4" height="10" rx="1.6" fill="${C.violet}" ${line(1.4)}/>
    <path d="M5.6 23 V28" stroke="#fff" stroke-width="1.6"/>`,
  "outfit:beanie": `<path d="M7 28 Q7 9.6 20 9.6 Q33 9.6 33 28 Z" fill="#fffaf2" ${line(2)}/>
    <path d="M9.4 19 Q20 15 30.6 19" fill="none" stroke="${C.green}" stroke-width="2.6"/>
    <rect x="5" y="25.4" width="30" height="8.6" rx="3.6" fill="${C.green}" ${line(2)}/>
    <path d="M10 26.6 V32.8 M15 26.6 V32.8 M20 26.6 V32.8 M25 26.6 V32.8 M30 26.6 V32.8" stroke="#2f8a52" stroke-width="1.4"/>
    <circle cx="20" cy="8" r="5.2" fill="#fffaf2" ${line(2)}/>${shine(17.8, 6.4, 1.8, 1)}${shine(12.4, 16, 2.4, 1.1)}`,
  // Dłuższe kózki (piórka).
  kozki: goatHead(),

  // Kostiumy.
  "stroj:pizama": `<path d="M6.4 30 C8.6 17 17.6 7.6 29 8.6 C33.6 9 35.6 13.6 33.4 18.4 C31.4 14 27 13.6 25 16.6 C23 20.6 25.6 26.6 31 30 Z" fill="${C.sky}" ${line(2)}/>
    <path d="M12 21 Q17 15 23 12 M10 26.6 Q14 23 18 21" fill="none" stroke="${C.blue}" stroke-width="2.2"/>
    <circle cx="33" cy="20.6" r="3.6" fill="#fff" ${line(1.8)}/>
    <rect x="4" y="27.4" width="29" height="7.6" rx="3.6" fill="#fff" ${line(2)}/>
    <path d="M3.4 5.4 H8 L3.4 10.6 H8 M11 2 H13.8 L11 5.2 H13.8" fill="none" stroke="${C.violet}" stroke-width="1.8"/>`,
  "stroj:pirat": `<g transform="translate(0 4)">${pirateHat}</g>`,
  "stroj:koza": `${owlHead(20, 23, 34, { ...OWL_PALETTE, dark: "#f3e3c8", body: "#fffaf2" })}
    <g ${line(1.8)}><path d="M12 10 Q7.4 2.6 12.6 1.4 Q12.4 5.4 15.6 8.8 Z" fill="#d9c7a0"/><path d="M28 10 Q32.6 2.6 27.4 1.4 Q27.6 5.4 24.4 8.8 Z" fill="#d9c7a0"/>
    <ellipse cx="4.8" cy="18" rx="4.4" ry="2.2" transform="rotate(24 4.8 18)" fill="#f3e3c8"/><ellipse cx="35.2" cy="18" rx="4.4" ry="2.2" transform="rotate(-24 35.2 18)" fill="#f3e3c8"/></g>`,
  "stroj:rycerz": `<path d="M20 6.4 Q23 -0.4 34 2 Q29 4.4 27 9.6 Q24 7 20 6.4 Z" fill="${C.red}" ${line(1.8)}/>
    <path d="M8 35 L8 19 Q8 6.4 20 6.4 Q32 6.4 32 19 L32 35 Z" fill="${C.silver}" ${line(2)}/>
    <rect x="10.6" y="16.4" width="18.8" height="9.6" rx="2.4" fill="${C.silverD}" ${line(1.6)}/>
    <path d="M13 19.6 H27 M13 23 H27" stroke="${K}" stroke-width="2"/><path d="M20 7 V16" ${line(1.4)}/>
    <g fill="${C.silverD}"><circle cx="12" cy="30.6" r="1.2"/><circle cx="28" cy="30.6" r="1.2"/></g>${shine(13.4, 11.6, 2.8, 1.2, -40)}`,
  "stroj:astronautka": `<rect x="9" y="31" width="22" height="6" rx="3" fill="${C.silver}" ${line(1.8)}/>
    <circle cx="20" cy="19" r="15" fill="#fff" ${line(2)}/>
    <path d="M8.6 19 Q8.6 10.6 20 10.6 Q31.4 10.6 31.4 19 Q31.4 27.6 20 27.6 Q8.6 27.6 8.6 19 Z" fill="${C.navy}" ${line(1.8)}/>
    <path d="M12.6 15.6 Q15 12.6 19 12.6" fill="none" stroke="#fff" stroke-width="2"/>
    <circle cx="25" cy="22" r=".9" fill="#fff"/><circle cx="28" cy="17" r=".7" fill="#fff"/>${sparkle(17, 21.6, 2.2, C.gold, 0.8)}
    <circle cx="34" cy="10" r="2.2" fill="${C.pink}" ${line(1.3)}/>`,
  "stroj:czarodziejka": `<path d="M8.4 31 L18.6 3.6 Q20.6 1.6 21.8 4 L31.6 31 Z" fill="${C.violet}" ${line(2)}/>
    <ellipse cx="20" cy="31.4" rx="17.4" ry="5" fill="${C.violetD}" ${line(2)}/>
    <path d="M10.4 26.6 Q20 29.8 29.6 26.6 L30.8 29.8 Q20 33.2 9.2 29.8 Z" fill="${C.gold}" ${line(1.5)}/>
    ${star(19.4, 15.6, 4)}${sparkle(24.6, 21.4, 2.4, "#fff", 0.9)}${sparkle(15.4, 23, 1.8, C.gold, 0.8)}`,
  "stroj:humbak": whale(1, 7.6, 0.86),
  "stroj:disco": `<path d="M20 1 V7.4" ${line(1.6)}/>
    <circle cx="20" cy="22" r="14" fill="${C.silver}" ${line(2)}/>
    <path d="M7.9 15 H32.1 M6 22 H34 M7.9 29 H32.1" fill="none" stroke="${C.silverD}" stroke-width="1.2"/>
    <ellipse cx="20" cy="22" rx="7" ry="14" fill="none" stroke="${C.silverD}" stroke-width="1.2"/><path d="M20 8 V36" stroke="${C.silverD}" stroke-width="1.2"/>
    <g ${line(0.8)}><rect x="20.6" y="15.6" width="5.6" height="5.6" fill="${C.pink}"/><rect x="13.6" y="22.6" width="5.6" height="5.6" fill="${C.blue}"/><rect x="21" y="29.4" width="4.6" height="4" fill="${C.gold}"/></g>
    <circle cx="20" cy="22" r="14" fill="none" ${line(2)}/>${shine(13, 14, 3, 1.4)}${sparkle(34.6, 7, 3.4)}${sparkle(5, 9, 2.4, C.pink)}`,
  "stroj:nowicjusz": `<path d="M10 19 L10 27.6 Q20 32.6 30 27.6 L30 19" fill="${C.navy}" ${line(2)}/>
    <path d="M20 6.6 L38 14.6 L20 22.6 L2 14.6 Z" fill="${C.navy}" ${line(2)}/>
    <path d="M20 14.6 L32.6 18.4 V27" fill="none" stroke="${C.gold}" stroke-width="1.8"/>
    <path d="M30.6 26.4 H34.6 L35.4 32 H29.8 Z" fill="${C.gold}" ${line(1.3)}/><circle cx="20" cy="14.6" r="2" fill="${C.gold}" ${line(1.2)}/>
    <path d="M9 13.6 L18 9.6" stroke="#fff" stroke-width="1.6" opacity=".7"/>`,

  // Ślady.
  "slad:brokat": `${sparkle(14, 18, 10)}${sparkle(30, 9, 5.4, C.pink)}${sparkle(29, 29, 6.4, C.sky)}
    <g fill="${C.gold}" ${line(1)}><circle cx="6" cy="33" r="1.8"/><circle cx="20" cy="34" r="1.4"/><circle cx="36.4" cy="19.6" r="1.4"/></g>`,
  "slad:serduszka": `${heart(15, 18, 8.4)}${heart(29.6, 28.4, 5.6, C.rose)}${heart(31.4, 9.4, 3.6, C.red, 1.3)}
    <path d="M8.4 14 Q9.4 11 12.4 11" fill="none" stroke="#fff" stroke-width="1.8"/>`,
  "slad:nutki": `<path d="M12.6 12.6 L28 7.4 L28 11.4 L12.6 16.6 Z" fill="${C.violet}" ${line(1.6)}/>
    <path d="M12.6 13 V29.6 M28 8 V25" ${line(2)}/>
    <ellipse cx="9.6" cy="30.4" rx="3.8" ry="2.9" transform="rotate(-20 9.6 30.4)" fill="${C.violet}" ${line(1.8)}/>
    <ellipse cx="25" cy="25.8" rx="3.8" ry="2.9" transform="rotate(-20 25 25.8)" fill="${C.violet}" ${line(1.8)}/>
    ${note(32.6, 36.2, C.blue, 0.8)}${sparkle(6, 7, 2.6, C.gold, 0.9)}`,
  "slad:konfetti": `<g ${line(1.4)}><rect x="5" y="8" width="7" height="3.6" rx="1" transform="rotate(-30 8.5 9.8)" fill="${C.pink}"/>
    <rect x="25" y="21" width="7" height="3.6" rx="1" transform="rotate(35 28.5 22.8)" fill="${C.gold}"/>
    <rect x="9" y="27" width="6.4" height="3.4" rx="1" transform="rotate(15 12.2 28.7)" fill="${C.blue}"/>
    <path d="M17 6 L22 4 L20.6 9.4 Z" fill="${C.violet}"/><path d="M31 33 L36 31.4 L34.4 36.4 Z" fill="${C.green}"/>
    <circle cx="31" cy="9" r="2.6" fill="${C.sky}"/><circle cx="20" cy="20" r="2.2" fill="${C.pink}"/><circle cx="5.6" cy="21" r="1.8" fill="${C.gold}"/></g>
    <path d="M22 31 Q24 27 22 24 Q20 21 23 18 M10 16 Q14 14.6 13.4 18" fill="none" stroke="${C.green}" stroke-width="2"/>`,
  "slad:zlote-piorka": feather(C.gold, C.goldD),
  "slad:tecza": `<path d="M10.2 30 A9.8 9.8 0 0 1 29.8 30" fill="none" stroke="${K}" stroke-width="13.8"/>
    <path d="M6 30 A14 14 0 0 1 34 30" fill="none" stroke="${C.red}" stroke-width="3"/>
    <path d="M9 30 A11 11 0 0 1 31 30" fill="none" stroke="${C.gold}" stroke-width="3"/>
    <path d="M12 30 A8 8 0 0 1 28 30" fill="none" stroke="${C.green}" stroke-width="3"/>
    <path d="M15 30 A5 5 0 0 1 25 30" fill="none" stroke="${C.blue}" stroke-width="3"/>
    <path d="M16.6 30 A3.4 3.4 0 0 1 23.4 30 Z" fill="${C.sky}"/>${cloud(7.4, 34, 1)}${cloud(32.6, 34, 1)}`,

  // Głosy.
  "glos:echo": `${owlHead(13, 21, 24)}
    <path d="M25.4 14 Q29 21 25.4 28" fill="none" stroke="${C.blue}" stroke-width="2.8"/>
    <path d="M30 10.4 Q35.6 21 30 31.6" fill="none" stroke="${C.blue}" stroke-width="2.6" opacity=".6"/>
    <path d="M34.4 7 Q41.6 21 34.4 35" fill="none" stroke="${C.blue}" stroke-width="2.4" opacity=".3"/>`,
  "glos:bas": `<rect x="8" y="3.4" width="24" height="33.2" rx="4.4" fill="${C.wood}" ${line(2)}/>
    <circle cx="20" cy="12.4" r="5.4" fill="${C.navy}" ${line(1.8)}/><circle cx="20" cy="12.4" r="2" fill="${C.silverD}"/>
    <circle cx="20" cy="26.4" r="7.6" fill="${C.navy}" ${line(1.8)}/><circle cx="20" cy="26.4" r="3.2" fill="${C.silverD}"/>
    <path d="M3 20 Q0.8 26 3 32 M37 20 Q39.2 26 37 32" fill="none" stroke="${C.violet}" stroke-width="2"/>${shine(12, 7.4, 2.4, 1)}`,
  "glos:opera": `<g transform="rotate(32 20 20)"><rect x="16.8" y="17.6" width="6.4" height="19" rx="3.2" fill="${C.red}" ${line(2)}/>
    <rect x="15.6" y="15.6" width="8.8" height="4.4" rx="1.6" fill="${C.gold}" ${line(1.6)}/>
    <circle cx="20" cy="9.4" r="7.6" fill="${C.silver}" ${line(2)}/>
    <path d="M14 8 H26 M13.4 11 H26.6 M17 3.4 V15.4 M20 1.8 V17 M23 3.4 V15.4" stroke="${C.silverD}" stroke-width="1"/>
    <circle cx="20" cy="9.4" r="7.6" fill="none" ${line(2)}/></g>${note(31, 32, C.violet, 0.9)}${sparkle(7, 30, 2.6, C.gold, 0.9)}`,
  "glos:8bit": (() => {
    const rows = ["10000001", "11111111", "13311331", "13411431", "11155111", "12222221", "12222221", "01111110"];
    const colors = { 1: OWL_PALETTE.body, 2: OWL_PALETTE.belly, 3: "#ffffff", 4: K, 5: OWL_PALETTE.beak };
    const cells = [];
    rows.forEach((row, y) =>
      [...row].forEach((cell, x) => {
        if (cell !== "0")
          cells.push(
            `<rect x="${r1(2.4 + x * 4.4)}" y="${r1(2.4 + y * 4.4)}" width="4.5" height="4.5" fill="${colors[cell]}"/>`,
          );
      }),
    );
    return `<rect x="1.4" y="1.4" width="37.2" height="37.2" rx="3" fill="${C.violetD}" ${line(1.8)}/>${cells.join("")}`;
  })(),
  "glos:mee-hu": `<g transform="translate(1 4) scale(.86)">${goatHead()}</g>${note(31, 14.6, C.violet, 0.95)}${note(34.6, 30, C.pink, 0.7)}`,

  // Tańce.
  "taniec:radosc": `${owlHead(18, 24, 30)}
    <path d="M13.6 12.6 L19 1.4 L24.2 12.4 Q19 14.6 13.6 12.6 Z" fill="${C.pink}" ${line(1.8)}/>
    <path d="M15.6 8.6 Q19 9.6 22.4 8.4" fill="none" stroke="${C.gold}" stroke-width="1.6"/><circle cx="19" cy="1.6" r="1.8" fill="${C.gold}" ${line(1.2)}/>
    <g ${line(1.1)}><rect x="32" y="8" width="5" height="2.6" rx=".8" transform="rotate(30 34.5 9.3)" fill="${C.gold}"/><circle cx="35" cy="20" r="1.8" fill="${C.blue}"/><path d="M4 8 L7.6 6.6 L6.6 10.4 Z" fill="${C.violet}"/></g>`,
  "taniec:salto": `<path d="M8.6 26 A12.4 12.4 0 1 1 22 32.2" fill="none" stroke="${K}" stroke-width="5.4"/>
    <path d="M8.6 26 A12.4 12.4 0 1 1 22 32.2" fill="none" stroke="${C.gold}" stroke-width="2.8"/>
    <path d="M22.4 27.2 L16 33 L23.6 37 Z" fill="${C.gold}" ${line(1.8)}/>${owlHead(20, 20, 16)}`,
  "taniec:klebek": `<g fill="${OWL_PALETTE.face}" ${line(1.8)}><circle cx="9" cy="13" r="4"/><circle cx="20" cy="7.6" r="4"/><circle cx="31" cy="13" r="4"/><circle cx="8" cy="26" r="4"/><circle cx="32" cy="26" r="4"/><circle cx="14" cy="34" r="3.6"/><circle cx="26" cy="34" r="3.6"/></g>
    <circle cx="20" cy="21" r="13" fill="${OWL_PALETTE.face}" ${line(2)}/>
    <path d="M20 21 m-6 0 a6 6 0 1 0 6 -6 a3.6 3.6 0 1 0 3.2 3.6" fill="none" stroke="${OWL_PALETTE.body}" stroke-width="2"/>${shine(14, 13.4, 3, 1.4)}`,
  "taniec:moonwalk": `<path d="M24.6 3.4 A15.6 15.6 0 1 0 37.6 25.6 A12.6 12.6 0 1 1 24.6 3.4 Z" fill="${C.gold}" ${line(2)}/>
    <ellipse cx="15" cy="31" rx="12.6" ry="3.4" fill="${C.ink}" ${line(1.8)}/>
    <path d="M7.4 30.6 Q7 20.4 15 19.6 Q23 20.4 22.6 30.6 Q15 32.4 7.4 30.6 Z" fill="${C.ink}" ${line(1.8)}/>
    <path d="M7.6 27.4 Q15 29.4 22.4 27.4" fill="none" stroke="#fff" stroke-width="1.8"/>
    <path d="M12 21.6 Q15 23.4 18 21.6" fill="none" stroke="#6a6680" stroke-width="1.2"/>
    <path d="M30 34.4 H38 M32 30.6 H38.4" stroke="${C.violet}" stroke-width="1.8"/>`,

  // Ozdoby premium Dziupli (jedna ikonka na rzecz; szkic — rysunki w pokoju w etapie D5).
  "dziupla:wyglad-disco": hollow(
    C.violet,
    C.navy,
    `<g fill="${C.pink}"><circle cx="17" cy="15" r="1.6"/><circle cx="23" cy="20" r="1.6"/></g><circle cx="18" cy="23" r="1.6" fill="${C.sky}"/><circle cx="22.6" cy="13" r="1.2" fill="${C.gold}"/>${sparkle(33, 7, 3.6, C.pink)}${sparkle(7, 30, 2.6)}`,
  ),
  "dziupla:wyglad-kosmos": hollow(
    C.navy,
    "#1b1c3a",
    `<circle cx="20" cy="19" r="3.4" fill="${C.orange}" ${line(1.2)}/><ellipse cx="20" cy="19" rx="5.6" ry="1.6" transform="rotate(-20 20 19)" fill="none" stroke="${C.gold}" stroke-width="1.2"/>
      <g fill="#fff"><circle cx="12" cy="10" r=".9"/><circle cx="27.4" cy="28" r=".9"/><circle cx="11.6" cy="31" r=".8"/></g>${star(29, 9.4, 2.8, C.gold, 1)}`,
  ),
  "dziupla:wyglad-zlota": hollow(
    C.gold,
    C.goldD,
    `${shine(13, 10, 3, 1.4)}${sparkle(33, 6.6, 4)}${sparkle(6.4, 26, 2.6, "#fff")}`,
  ),
  "dziupla:okno-gory": roundWindow(
    `<path d="M6.6 24 L12.6 14.6 L16.6 19.4 L22.6 10.4 L33.4 24 A13.6 13.6 0 0 1 6.6 24 Z" fill="${C.cocoa}" stroke="${K}" stroke-width="1.4"/>
      <path d="M20.2 13.4 L22.6 10.4 L25 13.4 L23.4 14.4 L22 13.2 Z M11 17 L12.6 14.6 L14.2 16.6 Z" fill="#fff"/>
      <ellipse cx="11" cy="9.6" rx="3" ry="1.4" fill="#fff"/>`,
  ),
  "dziupla:okno-wodospad": roundWindow(
    `<path d="M6.6 14 L15 14 L15 34 A14 14 0 0 1 6.6 14 Z M33.4 14 L25 14 L25 34 A14 14 0 0 0 33.4 14 Z" fill="${C.green}"/>
      <rect x="15" y="12" width="2.6" height="20" fill="${C.red}"/><rect x="17.5" y="12" width="2.6" height="20" fill="${C.gold}"/><rect x="20" y="12" width="2.6" height="20" fill="${C.greenL}"/><rect x="22.5" y="12" width="2.5" height="20" fill="${C.blue}"/>
      <ellipse cx="20" cy="31" rx="9" ry="2.6" fill="#fff" opacity=".9"/>`,
  ),
  "dziupla:sufit-neon": `<path d="M9 10.6 L7 2 M31 10.6 L33 2" ${line(1.4)}/>
    <rect x="2.6" y="10" width="34.8" height="20" rx="5" fill="#2b2350" ${line(2)}/>
    <g fill="none" stroke-width="5" stroke="${C.pink}" opacity=".35"><path d="M8 15 V25 M8 20 H14 M14 15 V25 M18 15 V21.6 Q18 25 21 25 Q24 25 24 21.6 V15"/></g>
    <g fill="none" stroke-width="2.4" stroke="#ffd6e1"><path d="M8 15 V25 M8 20 H14 M14 15 V25 M18 15 V21.6 Q18 25 21 25 Q24 25 24 21.6 V15"/></g>
    ${heart(31, 20.6, 3.2, C.pink, 1.2)}`,
  "dziupla:sufit-disco": `<path d="M20 0.6 V7.4" ${line(1.6)}/>
    <circle cx="20" cy="22" r="14" fill="${C.silver}" ${line(2)}/>
    <path d="M7.9 15 H32.1 M6 22 H34 M7.9 29 H32.1" fill="none" stroke="${C.silverD}" stroke-width="1.2"/>
    <ellipse cx="20" cy="22" rx="7" ry="14" fill="none" stroke="${C.silverD}" stroke-width="1.2"/><path d="M20 8 V36" stroke="${C.silverD}" stroke-width="1.2"/>
    <g ${line(0.8)}><rect x="13.6" y="15.6" width="5.6" height="5.6" fill="${C.violet}"/><rect x="20.6" y="22.6" width="5.6" height="5.6" fill="${C.pink}"/></g>
    <circle cx="20" cy="22" r="14" fill="none" ${line(2)}/>${shine(13, 14, 3, 1.4)}
    <path d="M3 30 L8 27 M37 30 L32 27 M4 36 L9 32" stroke="${C.pink}" stroke-width="1.8" opacity=".8"/>`,
  "dziupla:sufit-zyrandol": `<path d="M20 1 V10" ${line(1.6)}/>
    <path d="M20 16 Q10 22.6 5.4 15.6 M20 16 Q30 22.6 34.6 15.6 M20 16 V23" fill="none" stroke="${K}" stroke-width="4"/>
    <path d="M20 16 Q10 22.6 5.4 15.6 M20 16 Q30 22.6 34.6 15.6 M20 16 V23" fill="none" stroke="${C.gold}" stroke-width="2"/>
    <ellipse cx="20" cy="13" rx="5" ry="4" fill="${C.gold}" ${line(1.8)}/>
    <g fill="#fff3b0" ${line(1.3)}><circle cx="5.4" cy="13" r="2.6"/><circle cx="34.6" cy="13" r="2.6"/></g>
    <g fill="${C.sky}" ${line(1.2)}><path d="M10.6 21.4 L12.4 24.4 L10.6 29 L8.8 24.4 Z"/><path d="M29.4 21.4 L31.2 24.4 L29.4 29 L27.6 24.4 Z"/><path d="M20 23 L22 26.6 L20 32 L18 26.6 Z"/></g>${shine(17.6, 11.6, 1.8, 0.9)}`,
  "dziupla:ramka-neon": `<rect x="5" y="5" width="30" height="30" rx="5" fill="none" stroke="#36d6f5" stroke-width="6.4" opacity=".35"/>
    <rect x="5" y="5" width="30" height="30" rx="5" fill="#2b2350" ${line(2)}/>
    <rect x="8.4" y="8.4" width="23.2" height="23.2" rx="3" fill="none" stroke="#7fe9ff" stroke-width="2.4"/>
    ${heart(20, 20.6, 5, C.pink, 1.4)}`,
  "dziupla:ramka-barok": `${frame(
    C.gold,
    `<path d="M10.8 29.2 Q15 22 20 25 Q25 21 29.2 26 L29.2 29.2 Z" fill="${C.green}"/><circle cx="25" cy="15" r="2.6" fill="#fff3b0"/>`,
  )}
    <g fill="${C.goldD}" ${line(1.3)}><circle cx="5.4" cy="5.4" r="3"/><circle cx="34.6" cy="5.4" r="3"/><circle cx="5.4" cy="34.6" r="3"/><circle cx="34.6" cy="34.6" r="3"/>
    <path d="M16 4.5 Q20 0.4 24 4.5 Z M16 35.5 Q20 39.6 24 35.5 Z M4.5 16 Q0.4 20 4.5 24 Z M35.5 16 Q39.6 20 35.5 24 Z"/></g>`,
  "dziupla:polka-4": shelf(4),
  "dziupla:polka-5": shelf(5),
  "dziupla:doniczki-zlote": `<path d="M20 19 Q12 12 8 15 Q12 21 20 19 Z M20 19 Q28 9 33 12 Q29 20 20 19 Z M20 19 Q19 9 22 4 Q25 11 20 19 Z" fill="${C.green}" ${line(1.6)}/>
    <path d="M8 19 H32 L29 36 H11 Z" fill="${C.gold}" ${line(2)}/><rect x="6.4" y="17.6" width="27.2" height="5.4" rx="1.6" fill="${C.goldD}" ${line(1.8)}/>
    ${shine(13, 27, 1.4, 3.4, 0)}${sparkle(33.4, 28, 3.4, "#fff")}`,
  "dziupla:pinezki-zlote": `<rect x="3" y="5" width="34" height="30" rx="3" fill="#d9a066" ${line(2)}/>
    <rect x="16" y="12.6" width="14" height="15" rx="1" transform="rotate(6 23 20)" fill="#fffaf2" ${line(1.4)}/>
    <g fill="${C.gold}" ${line(1.6)}><circle cx="12" cy="13" r="4.4"/><circle cx="25" cy="13.4" r="3.4"/><circle cx="12.6" cy="27.6" r="3.4"/></g>
    <g fill="#fff" opacity=".85"><circle cx="10.6" cy="11.6" r="1.3"/><circle cx="24" cy="12.4" r="1"/><circle cx="11.6" cy="26.6" r="1"/></g>`,
  "dziupla:tablica-neon": `<rect x="3" y="5" width="34" height="30" rx="4" fill="none" stroke="${C.pink}" stroke-width="6.4" opacity=".35"/>
    <rect x="3" y="5" width="34" height="30" rx="4" fill="#d9a066" ${line(2)}/>
    <rect x="5" y="7" width="30" height="26" rx="2.6" fill="none" stroke="#ffd6e1" stroke-width="2.4"/>
    <rect x="9" y="11" width="10" height="8" rx="1" fill="#fffaf2" ${line(1.2)}/><rect x="21" y="18" width="10" height="9" rx="1" fill="${C.sky}" ${line(1.2)}/>
    <circle cx="14" cy="11" r="1.6" fill="${C.pink}" ${line(1)}/><circle cx="26" cy="18" r="1.6" fill="${C.gold}" ${line(1)}/>`,
  "dziupla:szafa-sejf": `<rect x="7" y="4" width="26" height="33" rx="4" fill="${C.silver}" ${line(2)}/>
    <rect x="10" y="7" width="20" height="27" rx="2.4" fill="#e9eef3" ${line(1.5)}/>
    <circle cx="20" cy="18" r="6" fill="${C.silverD}" ${line(1.8)}/><circle cx="20" cy="18" r="2.2" fill="${C.silver}" ${line(1.2)}/>
    <path d="M20 11.6 V13 M26.4 18 H25 M20 24.4 V23 M13.6 18 H15" ${line(1.2)}/>
    <rect x="16" y="27" width="8" height="2.8" rx="1.4" fill="${C.gold}" ${line(1.2)}/>
    <g fill="${C.silverD}"><circle cx="12.4" cy="9.4" r=".9"/><circle cx="27.6" cy="9.4" r=".9"/><circle cx="12.4" cy="31.6" r=".9"/><circle cx="27.6" cy="31.6" r=".9"/></g>`,
  "dziupla:szafa-gwiazdy": wardrobe(
    C.navy,
    "#3a4078",
    `${star(14.6, 14, 2.6, C.gold, 1)}${star(25.4, 24, 2.6, C.gold, 1)}<g fill="#fff"><circle cx="13.6" cy="25" r=".8"/><circle cx="26.6" cy="12" r=".8"/></g>
      ${heart(17.6, 20.6, 1.4, C.pink, 1)}${heart(22.4, 20.6, 1.4, C.pink, 1)}`,
  ),
  "dziupla:fotel-gamingowy": `<path d="M8 36.6 L14 31.6 M32 36.6 L26 31.6 M20 29 V36.6" ${line(2)}/><g fill="${C.ink}"><circle cx="8" cy="36.6" r="1.8"/><circle cx="32" cy="36.6" r="1.8"/><circle cx="20" cy="37" r="1.8"/></g>
    <path d="M11.4 5.6 Q20 1.6 28.6 5.6 L27.6 25 L12.4 25 Z" fill="${C.ink}" ${line(2)}/>
    <path d="M15 6 L15.6 24 M25 6 L24.4 24" stroke="${C.pink}" stroke-width="2.6"/>
    <rect x="7.6" y="22.6" width="24.8" height="7" rx="3.2" fill="${C.ink}" ${line(2)}/>
    <path d="M7.6 23 V16.6 H10.6 M32.4 23 V16.6 H29.4" fill="none" ${line(2)}/>${shine(19.6, 8, 2.4, 1)}`,
  "dziupla:tron": `<path d="M9.6 24 L9.6 8.6 Q9.6 3.6 14.6 5.4 L20 1.4 L25.4 5.4 Q30.4 3.6 30.4 8.6 L30.4 24 Z" fill="${C.gold}" ${line(2)}/>
    <rect x="13.4" y="8.6" width="13.2" height="14" rx="3" fill="${C.red}" ${line(1.6)}/>
    <path d="M10.6 36.6 V30 M29.4 36.6 V30" stroke="${K}" stroke-width="4"/><path d="M10.6 36.6 V30 M29.4 36.6 V30" stroke="${C.goldD}" stroke-width="2"/>
    <rect x="5.6" y="22.6" width="28.8" height="8.4" rx="3" fill="${C.gold}" ${line(2)}/>
    <ellipse cx="20" cy="23.6" rx="11" ry="2.4" fill="${C.red}" ${line(1.4)}/>
    <circle cx="20" cy="5" r="1.6" fill="${C.blue}" ${line(1)}/>${shine(12.4, 11, 1.2, 2.6, 0)}`,
  "dziupla:dywan-wypluffki": rug(
    C.cream,
    `<g fill="${C.cocoa}" ${line(1.2)}><circle cx="11" cy="21" r="2.6"/><circle cx="20" cy="17" r="2.6"/><circle cx="29" cy="21" r="2.6"/><circle cx="15" cy="28" r="2.6"/><circle cx="25" cy="28" r="2.6"/></g>
      <ellipse cx="20" cy="24" rx="14.6" ry="8" fill="none" stroke="${C.cocoa}" stroke-width="1.2" stroke-dasharray="3 2.4"/>`,
  ),
  "dziupla:dywan-vip": `<path d="M1.6 25 H29 V36 H1.6 Z" fill="${C.red}" ${line(2)}/>
    <path d="M1.6 27.6 H28 M1.6 33.4 H28" stroke="${C.gold}" stroke-width="1.6"/>
    <circle cx="29" cy="27.4" r="8.6" fill="${C.red}" ${line(2)}/>
    <path d="M29 27.4 m-3.4 0 a3.4 3.4 0 1 0 3.4 -3.4 a5.8 5.8 0 1 0 5.8 5.8" fill="none" stroke="#b8323f" stroke-width="1.8"/>
    <path d="M9 22 V10 M9 10 Q16 15 22 10" fill="none" stroke="${C.violet}" stroke-width="2"/>
    <g ${line(1.6)}><rect x="7.4" y="9.6" width="3.2" height="13.4" rx="1.4" fill="${C.gold}"/><rect x="20.4" y="9.6" width="3.2" height="13.4" rx="1.4" fill="${C.gold}"/></g>
    <g fill="${C.gold}" ${line(1.3)}><circle cx="9" cy="8.6" r="2.2"/><circle cx="22" cy="8.6" r="2.2"/></g>${sparkle(34, 8, 4)}`,
  "dziupla:pluszowa-wypluffka": `<g fill="${C.cocoa}" ${line(1.8)}><circle cx="6.4" cy="13" r="4"/><circle cx="33.6" cy="13" r="4"/><circle cx="20" cy="5.6" r="4"/><circle cx="5.4" cy="26" r="4"/><circle cx="34.6" cy="26" r="4"/></g>
    <circle cx="20" cy="21.6" r="14.4" fill="${C.cocoa}" ${line(2)}/>
    <circle cx="15" cy="20" r="2" fill="${K}"/><circle cx="25" cy="20" r="2" fill="${K}"/><circle cx="14.4" cy="19.3" r=".7" fill="#fff"/><circle cx="24.4" cy="19.3" r=".7" fill="#fff"/>
    <path d="M17.4 25 Q20 27.4 22.6 25" fill="none" ${line(1.6)}/>
    <g fill="${C.pink}" opacity=".6"><ellipse cx="11.4" cy="25" rx="2.4" ry="1.4"/><ellipse cx="28.6" cy="25" rx="2.4" ry="1.4"/></g>
    <path d="M20 7.4 V10.6" stroke="#8a6a4f" stroke-width="1.2" stroke-dasharray="1.4 1.2"/>${star(30.4, 10, 3.4, C.gold, 1)}${shine(13, 13.6, 3, 1.4)}`,
  "dziupla:zlota-koza": `${goatHead({ fill: C.gold, horn: C.goldD, ear: C.gold, inner: C.goldD, muzzle: "#f8dd84" })}${sparkle(34.6, 6, 3.4, "#fff")}`,
  "dziupla:humbak-vip": `${whale(1, 11, 0.86, { body: "#6f9bd1", belly: "#e3eef8" })}
    <path d="M10.4 13.6 L9.4 6.4 L13 9.4 L15.4 5 L17.8 9.4 L21.4 6.4 L20.4 13.6 Z" fill="${C.gold}" ${line(1.5)}/>
    <circle cx="15.4" cy="10.6" r="1" fill="${C.pink}"/>`,

  // Sowie Trójki.
  "trojki:hustawka": `<path d="M2 6.4 Q20 1.6 38 7" fill="none" stroke="${K}" stroke-width="5"/><path d="M2 6.4 Q20 1.6 38 7" fill="none" stroke="${C.wood}" stroke-width="3"/>
    <path d="M30 6 Q34 1 37.4 2.6 Q35 7 30 6 Z M6 5.6 Q3 1 0.6 2.6 Q2.4 6.4 6 5.6 Z" fill="${C.green}" ${line(1.3)}/>
    <path d="M11 5.2 V27 M29 6.2 V27" ${line(1.6)}/>
    <rect x="6.6" y="26.6" width="26.8" height="5" rx="2" fill="${C.pink}" ${line(2)}/>
    ${heart(20, 18, 3.4, C.rose, 1.2)}`,
  "trojki:zlota-galaz": `<path d="M3 34 Q14 26 20 16 Q26 7 37 4" fill="none" stroke="${K}" stroke-width="5"/><path d="M3 34 Q14 26 20 16 Q26 7 37 4" fill="none" stroke="${C.goldD}" stroke-width="3"/>
    <g fill="${C.gold}" ${line(1.5)}><path d="M12 27.6 Q6 22 9.6 17 Q14.4 21 12 27.6 Z"/><path d="M16 22 Q22.6 25 25.6 20 Q20.6 16.6 16 22 Z"/><path d="M21 14 Q16 8 19 3.6 Q24 8 21 14 Z"/><path d="M27 9 Q33 12 36 8.4 Q31.6 4.4 27 9 Z"/></g>
    ${sparkle(30, 26, 4.4)}${sparkle(7, 8, 2.8, "#fff")}`,
  "trojki:ramka-disco": `<rect x="3.6" y="3.6" width="32.8" height="32.8" rx="6" fill="${C.violet}" ${line(2)}/>
    ${tile(7.6, 7.6, 7.6, C.pink)}${tile(16.2, 7.6, 7.6, C.gold)}${tile(24.8, 7.6, 7.6, C.blue)}
    ${tile(7.6, 16.2, 7.6, C.green)}${tile(16.2, 16.2, 7.6, C.pink)}${tile(24.8, 16.2, 7.6, C.gold)}
    ${tile(7.6, 24.8, 7.6, C.blue)}${tile(16.2, 24.8, 7.6, C.green)}${tile(24.8, 24.8, 7.6, C.pink)}
    ${sparkle(35, 4.6, 3.6, "#fff")}${sparkle(5, 35, 2.8, C.gold)}`,
  "trojki:ruchy-5": `${tile(13, 6, 7, C.pink, -14)}${tile(20.4, 4, 7, C.gold, 10)}
    <path d="M11.6 16.6 Q6 34.6 20 35.6 Q34 34.6 28.4 16.6 Z" fill="${C.rose}" ${line(2)}/>
    <path d="M11 16.4 Q20 20.6 29 16.4" fill="none" ${line(2)}/><path d="M20 18.6 L16 24 M20 18.6 L24.4 23.6" fill="none" stroke="${C.violet}" stroke-width="1.8"/>
    ${shine(15.4, 25, 2.4, 1.2, -60)}`,
  "trojki:ruchy-15": `${tile(6, 8, 7, C.blue, -18)}${tile(12.6, 3.6, 7, C.pink, -6)}${tile(19.4, 2.6, 7, C.gold, 8)}${tile(26, 5.4, 7, C.green, 20)}
    <path d="M6.6 14 Q1.4 37 20 37.6 Q38.6 37 33.4 14 Z" fill="${C.straw}" ${line(2)}/>
    <path d="M6 13.6 Q20 19 34 13.6" fill="none" ${line(2)}/>
    <path d="M13 22 Q20 25 27 22" fill="none" stroke="${C.woodD}" stroke-width="2.4"/>${star(20, 29.6, 3.6, C.pink, 1.2)}`,

  // Sowia Farma (narzędzia, ozdoby, nasiona — kolory jak w grze).
  "farma:konewka-czajniczek": teapot(
    C.rose,
    "#fff",
    `<ellipse cx="3.6" cy="13.2" rx="3.2" ry="2" transform="rotate(-40 3.6 13.2)" fill="${C.gold}" ${line(1.6)}/>
      <g fill="${C.blue}"><circle cx="1.6" cy="18.6" r="1"/><circle cx="4.6" cy="20.6" r="1"/></g>`,
  ),
  "farma:konewka-humbak": `${whale(1, 12, 0.86)}
    <path d="M30.6 18.6 L36 8.6 L38.6 10" fill="none" stroke="${K}" stroke-width="4.6"/><path d="M30.6 18.6 L36 8.6 L38.6 10" fill="none" stroke="${C.whale}" stroke-width="2.4"/>
    <g fill="${C.sky}" ${line(1)}><circle cx="34" cy="4.4" r="1.4"/><circle cx="38" cy="3.4" r="1.2"/><circle cx="30.6" cy="5" r="1"/></g>
    <path d="M16 11.6 Q16 7.4 20.6 7.4 Q25 7.4 25 11.6" fill="none" stroke="${K}" stroke-width="4.4"/><path d="M16 11.6 Q16 7.4 20.6 7.4 Q25 7.4 25 11.6" fill="none" stroke="${C.whaleL}" stroke-width="2.2"/>`,
  "farma:motyka-zlota": `<g transform="rotate(38 20 20)"><rect x="17.4" y="0.6" width="5.2" height="16" rx="2.6" fill="${C.wood}" ${line(2)}/>
    <rect x="16.6" y="15" width="6.8" height="4.4" rx="1.4" fill="${C.silver}" ${line(1.6)}/>
    <path d="M20 18.6 Q30.6 22 27 32 L20 39 L13 32 Q9.4 22 20 18.6 Z" fill="${C.gold}" ${line(2)}/>
    <path d="M20 21 V33" stroke="${C.goldD}" stroke-width="1.6"/>${shine(15.8, 25, 1.2, 3, 0)}</g>`,
  "farma:sierp-ksiezyc": `<path d="M12 4.6 A15 15 0 1 1 8.6 29 A11.6 11.6 0 1 0 12 4.6 Z" fill="${C.gold}" ${line(2)}/>
    <path d="M27.4 14.6 Q29.6 16.6 31.6 14.6" fill="none" ${line(1.6)}/><circle cx="31.6" cy="20.6" r="1.6" fill="${C.pink}" opacity=".7"/>
    <path d="M9.6 28 L3 37" stroke="${K}" stroke-width="6"/><path d="M9.6 28 L3 37" stroke="${C.wood}" stroke-width="3.6"/>
    ${sparkle(35, 34, 3.2, "#fff")}${shine(19, 8.4, 2.6, 1.1, -10)}`,
  "farma:nasiona-kalafior": `<rect x="8.6" y="4" width="22.8" height="32" rx="2.4" fill="${C.cream}" ${line(2)}/>
    <path d="M8.6 9 L11 6.6 L13.4 9 L15.8 6.6 L18.2 9 L20.6 6.6 L23 9 L25.4 6.6 L27.8 9 L31.4 7" fill="none" ${line(1.4)}/>
    <path d="M20 25 Q11 26 11.4 19.6 Q15 22 20 22 Q25 22 28.6 19.6 Q29 26 20 25 Z" fill="${C.green}" ${line(1.5)}/>
    <g fill="#fffaf2" ${line(1.3)}><circle cx="16" cy="18" r="3.2"/><circle cx="24" cy="18" r="3.2"/><circle cx="20" cy="15.4" r="3.4"/><circle cx="20" cy="20" r="3"/></g>
    <g fill="${C.woodD}"><ellipse cx="15" cy="31" rx="1.2" ry=".8"/><ellipse cx="20" cy="32" rx="1.2" ry=".8"/><ellipse cx="25" cy="31" rx="1.2" ry=".8"/></g>`,
  "farma:nawoz-wypluffkowy": `<path d="M9 13 Q6.4 36.6 20 36.6 Q33.6 36.6 31 13 Z" fill="#e9d6b0" ${line(2)}/>
    <path d="M10.6 13.4 Q14 6.6 20 9.6 Q26 6.6 29.4 13.4 Q20 16.6 10.6 13.4 Z" fill="#e9d6b0" ${line(1.8)}/>
    <path d="M11.6 14.6 Q20 18 28.4 14.6" fill="none" stroke="${C.green}" stroke-width="2.2"/>
    ${fluffBall(20, 26, 5.4)}${star(24.4, 21.6, 2.4, C.gold, 0.9)}
    ${sparkle(34, 6, 3.4)}${sparkle(5, 24, 2.4, "#fff")}`,
  "farma:strach-pirat": `<path d="M20 22 V38.6 M5 26.6 H35" stroke="${K}" stroke-width="5"/><path d="M20 22 V38.6 M5 26.6 H35" stroke="${C.wood}" stroke-width="3"/>
    <path d="M5 26.6 L1.6 24 M5 26.6 L1.6 29.6 M35 26.6 L38.4 24 M35 26.6 L38.4 29.6" stroke="${C.straw}" stroke-width="1.6"/>
    ${owlHead(20, 18.6, 21)}
    <g transform="translate(9.4 1.4) scale(.53)">${pirateHat}</g>
    <path d="M12.6 17 L27.6 15.4" ${line(1.4)}/><circle cx="16.6" cy="17.6" r="2.2" fill="${C.ink}"/>`,
  "farma:strach-robot": `<path d="M20 24 V38.6 M6 29 H34" stroke="${K}" stroke-width="5"/><path d="M20 24 V38.6 M6 29 H34" stroke="${C.silverD}" stroke-width="3"/>
    <path d="M20 7.4 V3.4" ${line(1.6)}/><circle cx="20" cy="2.8" r="2" fill="${C.red}" ${line(1.2)}/>
    <rect x="9" y="7" width="22" height="18" rx="4" fill="${C.silver}" ${line(2)}/>
    <g fill="#7fe9ff" ${line(1.4)}><circle cx="15" cy="14.6" r="3"/><circle cx="25" cy="14.6" r="3"/></g>
    <path d="M14.6 20.6 H25.4" stroke="${K}" stroke-width="2"/><path d="M16.6 19.6 V21.6 M20 19.6 V21.6 M23.4 19.6 V21.6" ${line(1)}/>
    <g fill="${C.pink}" opacity=".7"><circle cx="11.6" cy="19.4" r="1.4"/><circle cx="28.4" cy="19.4" r="1.4"/></g>`,
  "farma:galaz-zlota": `<path d="M2 26 Q20 18 38 24" fill="none" stroke="${K}" stroke-width="5"/><path d="M2 26 Q20 18 38 24" fill="none" stroke="${C.wood}" stroke-width="3"/>
    <g fill="${C.gold}" ${line(1.4)}><path d="M9 24 Q5 30 9 35 Q12.6 29.6 9 24 Z"/><path d="M17 21.4 Q15 13.6 20 11 Q22 17 17 21.4 Z"/><path d="M25 21 Q29 27 26 33 Q22 27 25 21 Z"/><path d="M32 22.6 Q36 16 39 15.6 Q38.6 21 32 22.6 Z"/></g>
    <path d="M4 5 H8.6 L4 10 H8.6 M11 1.6 H14 L11 5 H14" fill="none" stroke="${C.violet}" stroke-width="1.8"/>${sparkle(30, 7, 3)}`,
  "farma:kozka-maskotka": `<g transform="translate(1 2) scale(.92)">${goatHead({ fill: C.cream })}</g>
    <g ${line(1.6)}><path d="M31 8.6 Q28 2.6 33 2.4 Q36 3 34 8.4 Z" fill="${C.pink}"/><path d="M34 8.4 Q40 6 39.4 10.6 Q38.6 13.6 33.6 10.6 Z" fill="${C.pink}"/></g>
    <circle cx="33.6" cy="9" r="1.8" fill="${C.gold}" ${line(1.1)}/>
    <path d="M20 33.6 V36.4" stroke="${C.woodD}" stroke-width="1.2" stroke-dasharray="1.2 1"/>`,
  "farma:dom-grzybek": `<rect x="9" y="19.6" width="22" height="17" rx="2" fill="${C.cream}" ${line(2)}/>
    <path d="M16.6 36.6 V29 Q20 25 23.4 29 V36.6 Z" fill="${C.wood}" ${line(1.6)}/><circle cx="22" cy="31.6" r=".9" fill="${K}"/>
    <path d="M2.6 22 Q3.4 4.6 20 4 Q36.6 4.6 37.4 22 Q20 25.6 2.6 22 Z" fill="${C.red}" ${line(2)}/>
    <g fill="#fff"><circle cx="12" cy="11.6" r="2.4"/><circle cx="22" cy="8.6" r="2"/><circle cx="29.6" cy="14" r="2.4"/><circle cx="18" cy="16.6" r="1.6"/></g>
    <circle cx="26.4" cy="27.4" r="2.6" fill="${C.sky}" ${line(1.4)}/>`,
  "farma:fontanna-sowka": `<path d="M16.6 14 Q9 13 7.4 27 M23.4 14 Q31 13 32.6 27" fill="none" stroke="${C.blue}" stroke-width="2" opacity=".85"/>
    <rect x="16.4" y="15.6" width="7.2" height="12" rx="1.6" fill="${C.silver}" ${line(1.8)}/>
    ${owlHead(20, 10.6, 14, { dark: C.silverD, body: C.silver, face: "#eef2f6", belly: "#eef2f6", beak: C.silverD })}
    <path d="M3 28 Q4.6 37.4 20 37.4 Q35.4 37.4 37 28 Z" fill="${C.silver}" ${line(2)}/>
    <ellipse cx="20" cy="28" rx="17" ry="4.6" fill="${C.sky}" ${line(2)}/>
    <g fill="${C.sky}" ${line(1)}><circle cx="9" cy="25" r="1.2"/><circle cx="31" cy="25" r="1.2"/></g>`,
  "farma:skrzynka-sowka": `<rect x="17.6" y="24" width="4.8" height="14.4" rx="1" fill="${C.wood}" ${line(1.8)}/>
    ${owlHead(20, 16, 30)}
    <rect x="13" y="24.4" width="14" height="4" rx="2" fill="${C.ink}" ${line(1.4)}/>
    <path d="M15 24.6 L18.6 20.4 L26 20.8 L25 24.6 Z" fill="#fff" ${line(1.2)}/>${heart(21.6, 22.6, 1.2, C.pink, 0.8)}`,
  // Drugi sznurek do pralni (2026-12-15): dwa sznurki między słupkami, na każdym pranie, złota „2” na tabliczce.
  "farma:drugi-sznurek": `<g fill="${C.wood}" ${line(1.8)}><rect x="3" y="7" width="3.6" height="30" rx="1.4"/><rect x="33.4" y="7" width="3.6" height="30" rx="1.4"/></g>
    <path d="M6.6 11 Q20 15.6 33.4 11 M6.6 23 Q20 27.6 33.4 23" fill="none" ${line(2.6)}/><path d="M6.6 11 Q20 15.6 33.4 11 M6.6 23 Q20 27.6 33.4 23" fill="none" stroke="#fff" stroke-width="1.2"/>
    <path d="M10 12.6 L13 12 L16.4 13.2 L17.6 16 L15.6 16.6 L15.6 21 L10.6 21 L10.6 16.4 L8.6 15.6 Z" fill="${C.pinkL}" ${line(1.4)}/>
    <path d="M21.4 13.8 H27 V18.4 Q27 20.4 25 20.4 H23.4 Q21.4 20.4 21.4 18.4 Z" fill="${C.sky}" ${line(1.4)}/>
    <path d="M11.6 25 H17.4 V31.6 H11.6 Z" fill="${C.cream}" ${line(1.4)}/><path d="M11.6 27.6 H17.4" stroke="${C.rose}" stroke-width="1.2"/>
    <path d="M22 25.8 L27.6 25.6 L27.2 29.4 L29.4 32 L26.6 33 L24.6 30.6 L22.4 30.6 Z" fill="${C.greenL}" ${line(1.4)}/>
    <g fill="${C.woodD}"><circle cx="12.4" cy="12.6" r="1"/><circle cx="24.2" cy="14" r="1"/><circle cx="14.4" cy="25.4" r="1"/><circle cx="24.8" cy="26" r="1"/></g>
    <circle cx="32" cy="34.2" r="4.6" fill="${C.gold}" ${line(1.6)}/><path d="M30.2 32.6 Q30.6 30.8 32.2 30.8 Q34 30.9 33.8 32.6 Q33.6 33.8 30.4 36.6 H34.2" fill="none" ${line(1.4)}/>
    ${shine(10.2, 8.6, 1.4, 0.7, -20)}`,
  "farma:plot-teczowy": `<rect x="1.6" y="15" width="36.8" height="4.4" rx="1.6" fill="${C.wood}" ${line(1.8)}/>
    <rect x="1.6" y="26.4" width="36.8" height="4.4" rx="1.6" fill="${C.wood}" ${line(1.8)}/>
    ${[C.red, C.orange, C.gold, C.green, C.blue, C.violet]
      .map((fill, index) => {
        const x = 2.2 + index * 6.1;
        return `<path d="M${r1(x)} 36 V11 L${r1(x + 2.6)} 6.6 L${r1(x + 5.2)} 11 V36 Z" fill="${fill}" ${line(1.6)}/>`;
      })
      .join("")}`,
  "farma:girlanda-swiatla": `<path d="M1.6 8 Q20 22 38.4 8" fill="none" ${line(1.6)}/>
    ${[
      [5.6, 10.5, C.pink],
      [12.8, 13.9, C.gold],
      [20, 15, C.blue],
      [27.2, 13.9, C.green],
      [34.4, 10.5, C.violet],
    ]
      .map(
        ([x, y, fill]) =>
          `<circle cx="${x}" cy="${r1(y + 6)}" r="5" fill="${fill}" opacity=".3"/><rect x="${r1(x - 1.6)}" y="${r1(y - 0.4)}" width="3.2" height="2.8" rx=".6" fill="${C.silverD}" ${line(1)}/><ellipse cx="${x}" cy="${r1(y + 5.4)}" rx="2.6" ry="3.6" fill="${fill}" ${line(1.4)}/><ellipse cx="${r1(x - 0.8)}" cy="${r1(y + 4.4)}" rx=".7" ry="1.2" fill="#fff" opacity=".8"/>`,
      )
      .join("")}`,
  "farma:tapeta-galaktyka": `<rect x="6" y="7" width="24" height="29" fill="${C.navy}" ${line(2)}/>
    <path d="M6 36 Q18 32.6 30 36" fill="none" ${line(1.6)}/>
    <circle cx="14" cy="19" r="3.4" fill="${C.pink}" ${line(1.2)}/><ellipse cx="14" cy="19" rx="5.6" ry="1.6" transform="rotate(-20 14 19)" fill="none" stroke="${C.gold}" stroke-width="1.2"/>
    ${star(23.4, 27, 2.6, C.gold, 1)}<g fill="#fff"><circle cx="24" cy="13" r=".9"/><circle cx="10.6" cy="30" r=".9"/><circle cx="19" cy="31.6" r=".7"/></g>
    <rect x="3" y="2.6" width="34" height="7" rx="3.4" fill="${C.violetD}" ${line(2)}/><ellipse cx="34.4" cy="6.1" rx="1.8" ry="3.2" fill="${C.violet}" ${line(1.4)}/>`,
  "farma:dywan-teczowy": rug(
    C.red,
    `<ellipse cx="20" cy="24" rx="14" ry="8.4" fill="${C.gold}"/><ellipse cx="20" cy="24" rx="10" ry="6" fill="${C.green}"/><ellipse cx="20" cy="24" rx="6" ry="3.6" fill="${C.blue}"/><ellipse cx="20" cy="24" rx="2.6" ry="1.6" fill="${C.violet}"/>
      <ellipse cx="20" cy="24" rx="18" ry="11" fill="none" ${line(2)}/>`,
  ),

  // Sowia Farma · Kopalnia.
  "farma:mikstura-serduszek": `<rect x="16" y="5" width="8" height="8" fill="#e8f7ff" ${line(1.8)}/>
    <rect x="14.6" y="1.6" width="10.8" height="5" rx="1.6" fill="${C.wood}" ${line(1.8)}/>
    <circle cx="20" cy="24" r="12.4" fill="#e8f7ff" ${line(2)}/>
    <path d="M8 21.4 Q14 19 20 21.4 Q26 23.8 32 21.4 A12 12 0 1 1 8 21.4 Z" fill="${C.pink}"/>
    <circle cx="20" cy="24" r="12.4" fill="none" ${line(2)}/>${heart(20, 27.6, 4.2, "#fff", 1.3)}${shine(13.4, 15.6, 2.8, 1.3, -40)}`,
  "farma:mikstura-wielka": `<path d="M15 9 H25 V14 L33.4 31 Q35 37 29.6 37 H10.4 Q5 37 6.6 31 L15 14 Z" fill="#e8f7ff" ${line(2)}/>
    <path d="M11.2 23 H28.8 L33.4 31 Q35 37 29.6 37 H10.4 Q5 37 6.6 31 Z" fill="${C.red}"/>
    <path d="M15 9 H25 V14 L33.4 31 Q35 37 29.6 37 H10.4 Q5 37 6.6 31 L15 14 Z" fill="none" ${line(2)}/>
    <rect x="13.6" y="4.6" width="12.8" height="5.4" rx="1.6" fill="${C.gold}" ${line(1.8)}/>
    ${heart(20, 29.6, 4.6, "#fff", 1.3)}${star(31, 6, 3.6, C.gold, 1.1)}${shine(17.2, 17, 1.1, 3, 25)}`,
  "farma:packa": `<g transform="translate(-1.8 -1.2) scale(.95)"><g transform="rotate(-28 20 20)" stroke="${K}">
    <rect x="17.5" y="21" width="5" height="18" rx="2.3" fill="${C.red}" stroke-width="2"/>
    <path d="M18.5 25 H21.5 M18.5 28.5 H21.5" stroke="#fff" stroke-width="1" opacity=".7"/>
    <rect x="9" y="2" width="22" height="20" rx="4.5" fill="${C.gold}" stroke-width="2.4"/>
    <path d="M14.5 4 V20 M20 4 V20 M25.5 4 V20 M11 7 H29 M11 12 H29 M11 17 H29" fill="none" stroke-width="1.2" opacity=".55"/>
    <ellipse cx="14" cy="5.6" rx="3" ry="1.5" fill="#fff" stroke="none" opacity=".7"/></g></g>`,
  "farma:kapec": `<path d="M2.6 30 Q2 36.6 10 36.6 H33 Q38.6 36.6 37.6 31.4 Q36.6 28 30.6 28 H11 Q3.4 27.4 2.6 30 Z" fill="${C.violet}" ${line(2)}/>
    <path d="M17 29.6 Q18 16.6 29.4 16.4 Q37.6 17 37 29.6 Z" fill="${C.pink}" ${line(2)}/>
    <path d="M17.4 28.6 Q16 26 18.6 24.6 Q17.6 22 20.6 21 Q20.4 18 23.6 18 Q25 15.4 28 16.4" fill="none" stroke="#fff" stroke-width="2.4"/>
    <g fill="#fff" ${line(1.4)}><circle cx="29" cy="15" r="3"/><circle cx="32.4" cy="13.4" r="2.6"/><circle cx="31.6" cy="17" r="2.4"/></g>${shine(31, 21.6, 2.4, 1.1)}`,
  "farma:miecz-swietlika": `<g transform="rotate(45 20 20)"><path d="M20 -1 L24.6 5 L24.6 24 L15.4 24 L15.4 5 Z" fill="#fff27a" opacity=".4"/>
    <path d="M20 1 L23 6 L23 23.6 L17 23.6 L17 6 Z" fill="#f9f6c8" ${line(2)}/><path d="M20 4 V22" stroke="#e5dc6a" stroke-width="1.4"/>
    <rect x="11" y="23.4" width="18" height="4.4" rx="2" fill="${C.gold}" ${line(1.8)}/>
    <rect x="17.4" y="27.6" width="5.2" height="8.4" rx="2" fill="${C.wood}" ${line(1.8)}/><circle cx="20" cy="38" r="2.6" fill="${C.gold}" ${line(1.6)}/></g>
    <circle cx="30.6" cy="27.4" r="5" fill="#d8f56a" opacity=".45"/>
    <ellipse cx="29" cy="24.6" rx="2.2" ry="1.3" transform="rotate(-30 29 24.6)" fill="#fff" ${line(1)}/>
    <circle cx="30.6" cy="27.4" r="2.4" fill="#d8f56a" ${line(1.3)}/>`,
  "farma:rozdzka-kometa": `<path d="M5 36 L21 19" stroke="${K}" stroke-width="5.4"/><path d="M5 36 L21 19" stroke="${C.violet}" stroke-width="3"/>
    <path d="M29.6 9.4 Q34 4.4 39 3 M31.4 13.6 Q35.6 11 39.6 11 M26.4 7 Q28.6 3 32.6 0.8" fill="none" stroke="${C.sky}" stroke-width="2.4" opacity=".9"/>
    ${star(25, 14.6, 8)}${shine(23, 12, 1.6, 0.9)}${sparkle(9, 13, 2.6, C.pink, 0.9)}`,
  "farma:bicz-kometa": `<path d="M8.6 33 Q2.6 17 15.6 11.6 Q28.6 6.6 29 18.6 Q29 26.6 21.6 26" fill="none" stroke="${K}" stroke-width="4.4"/>
    <path d="M8.6 33 Q2.6 17 15.6 11.6 Q28.6 6.6 29 18.6 Q29 26.6 21.6 26" fill="none" stroke="${C.wood}" stroke-width="2.2"/>
    <rect x="5" y="31" width="6" height="8.6" rx="2.4" transform="rotate(-20 8 35.3)" fill="${C.violetD}" ${line(1.8)}/>
    <path d="M24 30 Q27 34.6 32 36.6 M26.6 28 Q31 30.6 36 30.4" fill="none" stroke="${C.sky}" stroke-width="2" opacity=".9"/>
    ${star(20.4, 26.4, 4.6)}`,
  "farma:klasa-astronautka": `<rect x="9" y="32" width="22" height="5.4" rx="2.6" fill="${C.silver}" ${line(1.8)}/>
    ${owlHead(20, 20.6, 25)}
    <circle cx="20" cy="19" r="16" fill="${C.sky}" opacity=".3"/><circle cx="20" cy="19" r="16" fill="none" ${line(2)}/>
    <path d="M8.6 14 Q11 7.6 17 5.6" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="35" cy="9" r="2" fill="${C.pink}" ${line(1.2)}/>`,
  "farma:klasa-piratka": `${owlHead(20, 25, 29)}<g transform="translate(5.6 -3.6) scale(.72)">${pirateHat}</g>
    <path d="M10.6 22.6 L30 20" ${line(1.4)}/><circle cx="15.4" cy="23.4" r="2.8" fill="${C.ink}"/>`,
  "farma:klasa-ogrodniczka": `${owlHead(20, 21, 34)}
    <path d="M30.6 18 Q36 16 39 19 Q35.4 20 36.6 24 Q33 21 30.6 22 Z" fill="${C.green}" ${line(1.5)}/>
    <path d="M4.6 17.6 Q20 14 32 17.6 L32 23.6 Q20 20.6 4.6 23.6 Z" fill="${C.green}" ${line(1.6)}/>
    <g fill="#fff" ${line(1.2)}><ellipse cx="14.4" cy="20.4" rx="2.6" ry="1.7"/><ellipse cx="25.4" cy="20.4" rx="2.6" ry="1.7"/></g>
    <circle cx="14.8" cy="20.6" r="1" fill="${K}"/><circle cx="25.8" cy="20.6" r="1" fill="${K}"/>
    <path d="M17 5.6 Q20 0.6 23.6 3.6 Q21.4 7.6 17 5.6 Z" fill="${C.greenL}" ${line(1.2)}/>`,
  "farma:lampa-humbak": `<path d="M20 1.6 V6.4" ${line(1.6)}/><path d="M16.4 6.4 Q20 2.6 23.6 6.4" fill="none" ${line(1.6)}/>
    <circle cx="20" cy="21" r="16" fill="#fff3b0" opacity=".45"/>
    ${whale(1.4, 9.6, 0.86, { body: "#6f9bd1", belly: "#e3eef8" })}
    <circle cx="21.6" cy="18.2" r="4" fill="#fff3b0" ${line(1.4)}/><path d="M21.6 15.6 V20.8 M19 18.2 H24.2" stroke="${C.gold}" stroke-width="1.2"/>`,
  "farma:helm-czajniczek": `<path d="M31.6 18 Q38.6 20 33.6 29" fill="none" stroke="${K}" stroke-width="5"/><path d="M31.6 18 Q38.6 20 33.6 29" fill="none" stroke="#fff" stroke-width="2.6"/>
    <path d="M8.4 25 L2.4 18 L5 16.4 L11 22" fill="#fff" ${line(2)}/>
    <path d="M6 30 Q6 11.6 20 11.6 Q34 11.6 34 30 Z" fill="#fff" ${line(2)}/>
    <path d="M10 22 Q20 17.6 30 22" fill="none" stroke="${C.blue}" stroke-width="2"/>
    <g fill="${C.blue}"><circle cx="13" cy="26.6" r="1.4"/><circle cx="20" cy="25.4" r="1.4"/><circle cx="27" cy="26.6" r="1.4"/></g>
    <rect x="3.6" y="28.6" width="32.8" height="4.4" rx="2.2" fill="${C.blue}" ${line(1.8)}/>
    <circle cx="20" cy="9.6" r="2.4" fill="${C.gold}" ${line(1.4)}/>
    <path d="M9 33 Q9 38 13 38.4 M31 33 Q31 38 27 38.4" fill="none" stroke="${C.woodD}" stroke-width="1.6"/>${shine(13.4, 16.6, 2.6, 1.2, -35)}`,
  "farma:kapelusz-humbak": `<path d="M25.6 21 Q24 9 31 3.4 Q36.4 9.6 29 21 Z" fill="${C.whale}" ${line(1.6)}/>
    <path d="M27.6 20 Q29 12 31 5" fill="none" stroke="${C.whaleL}" stroke-width="1.2"/>
    <ellipse cx="20" cy="27" rx="18.4" ry="5.6" fill="${C.woodD}" ${line(2)}/>
    <path d="M9 26.6 Q8.6 13.6 14 12.4 Q20 15.6 26 12.4 Q31.4 13.6 31 26.6 Q20 29.4 9 26.6 Z" fill="${C.wood}" ${line(2)}/>
    <path d="M9.2 21.6 Q20 24.6 30.8 21.6 L30.9 25.6 Q20 28.6 9.1 25.6 Z" fill="${C.ink}" ${line(1.4)}/>${shine(13.6, 16.6, 2.2, 1.1, -45)}`,
  "farma:kapelusz-galaktyka": `<path d="M8.4 31 L18.6 3.6 Q20.6 1.6 21.8 4 L31.6 31 Z" fill="${C.navy}" ${line(2)}/>
    <ellipse cx="20" cy="31.4" rx="17.4" ry="5" fill="#1b1c3a" ${line(2)}/>
    <circle cx="18.4" cy="20.6" r="3" fill="${C.pink}" ${line(1.1)}/><ellipse cx="18.4" cy="20.6" rx="5" ry="1.4" transform="rotate(-18 18.4 20.6)" fill="none" stroke="${C.gold}" stroke-width="1.1"/>
    ${star(20.6, 11.4, 2.8, C.gold, 1)}<g fill="#fff"><circle cx="24.6" cy="26" r=".9"/><circle cx="14" cy="27" r=".8"/><circle cx="25.6" cy="17" r=".7"/></g>
    <path d="M9.6 33.4 Q20 36.4 30.4 33.4" fill="none" stroke="${C.violet}" stroke-width="1.4"/>`,
  "farma:wagonik-rakieta": `<path d="M6.4 16 Q-1 18.6 0.6 22.6 Q-1 26.6 6.4 29 Z" fill="${C.orange}" ${line(1.6)}/><path d="M6.4 19 Q2.6 20.6 3.4 22.6 Q2.6 24.6 6.4 26 Z" fill="${C.gold}"/>
    <path d="M9 14 L5 9 L13 13.4 Z M9 30 L5 34.4 L12 30 Z" fill="${C.red}" ${line(1.6)}/>
    <path d="M6 13 H34 Q39.4 13 38.6 18.6 L36 31 H8 Z" fill="${C.silver}" ${line(2)}/>
    <path d="M6 13 H34 Q39.4 13 38.6 18.6 L38 21 H6 Z" fill="${C.red}" ${line(1.8)}/>
    <circle cx="28.6" cy="25.6" r="3" fill="${C.sky}" ${line(1.6)}/>
    <g fill="${C.ink}" ${line(1.6)}><circle cx="14" cy="33" r="3.6"/><circle cx="29" cy="33" r="3.6"/></g>
    <g fill="${C.silverD}"><circle cx="14" cy="33" r="1.2"/><circle cx="29" cy="33" r="1.2"/></g>${shine(14, 15.6, 3, 1, 0)}`,
};

// Ozdoby Dziupli bez osobnego rysunku (gdyby katalog urósł): ikonka miejsca.
const SLOT_FALLBACK = Object.freeze({
  wyglad: "dziupla:wyglad-zlota",
  okno: "dziupla:okno-gory",
  sufit: "dziupla:sufit-zyrandol",
  ramka: "dziupla:ramka-barok",
  polka: "dziupla:polka-4",
  doniczki: "dziupla:doniczki-zlote",
  pinezki: "dziupla:pinezki-zlote",
  tablica: "dziupla:tablica-neon",
  szafa: "dziupla:szafa-gwiazdy",
  miejsce: "dziupla:tron",
  dywan: "dziupla:dywan-wypluffki",
  zabawka: "dziupla:pluszowa-wypluffka",
});

// --- Ikonki interfejsu Butiku -------------------------------------------------------------------------------------

const UI = {
  // Piórko Sowiej Akademii (waluta) — w kolorach Sówki.
  piorko: feather(OWL_PALETTE.face, OWL_PALETTE.body),
  klodka: `<path d="M13 18 V12.4 Q13 5 20 5 Q27 5 27 12.4 V18" fill="none" stroke="${K}" stroke-width="5.6"/>
    <path d="M13 18 V12.4 Q13 5 20 5 Q27 5 27 12.4 V18" fill="none" stroke="${C.silver}" stroke-width="2.8"/>
    <rect x="7.6" y="16.6" width="24.8" height="20" rx="4.4" fill="${C.gold}" ${line(2)}/>
    <circle cx="20" cy="24.6" r="2.6" fill="${K}"/><path d="M20 25 V31" stroke="${K}" stroke-width="2.4"/>${shine(12.6, 20.6, 2.4, 1.1)}`,
  ogloszenie: `<path d="M14 26.6 L16.4 34.6 H21.4 L18.6 27.4" fill="${C.silver}" ${line(1.8)}/>
    <rect x="3.4" y="15" width="6" height="11" rx="2.4" fill="${C.violet}" ${line(1.8)}/>
    <path d="M9 15.6 L28 6.6 V33.4 L9 25.4 Z" fill="${C.pink}" ${line(2)}/>
    <ellipse cx="28" cy="20" rx="3.6" ry="13.4" fill="${C.rose}" ${line(2)}/>
    <path d="M33.6 11 L37.6 8 M34.6 20 H39 M33.6 29 L37.6 32" stroke="${C.gold}" stroke-width="2.2"/>${shine(15, 15.6, 2.6, 1.1)}`,
  klepsydra: `<rect x="7.6" y="2.6" width="24.8" height="4.6" rx="2" fill="${C.wood}" ${line(1.8)}/>
    <rect x="7.6" y="32.8" width="24.8" height="4.6" rx="2" fill="${C.wood}" ${line(1.8)}/>
    <path d="M11 7.2 Q11 15 20 20 Q11 25 11 32.8 H29 Q29 25 20 20 Q29 15 29 7.2 Z" fill="#e8f7ff" ${line(1.8)}/>
    <path d="M13.4 11 H26.6 Q25.6 15 20 18.6 Q14.4 15 13.4 11 Z M12.6 32.6 Q20 25.4 27.4 32.6 Z" fill="${C.gold}"/>
    <path d="M20 20 V31" stroke="${C.gold}" stroke-width="1.4"/>`,
  jajko: `<path d="M20 2.6 Q31.6 2.6 33.4 21 Q34.4 37 20 37 Q5.6 37 6.6 21 Q8.4 2.6 20 2.6 Z" fill="${C.cream}" ${line(2)}/>
    <path d="M7 19.4 L11 16 L15 19.4 L19.4 16 L23.6 19.4 L28 16 L33 19.4" fill="none" stroke="${C.violet}" stroke-width="2"/>
    <g fill="${C.pink}" ${line(1.1)}><circle cx="14" cy="11" r="2.2"/><circle cx="25" cy="28" r="2.6"/></g>
    <g fill="${C.sky}" ${line(1.1)}><circle cx="24.6" cy="9.4" r="1.6"/><circle cx="12.6" cy="27.6" r="1.8"/></g>
    ${star(20, 27.6, 2.6, C.gold, 1)}${shine(12.6, 7.6, 2.4, 1.1, -45)}${sparkle(35, 4.6, 3.2)}`,
  reklama: `<path d="M20 11 L13 3 M20 11 L27 3" ${line(1.6)}/><g fill="${C.pink}" ${line(1.2)}><circle cx="13" cy="3" r="1.8"/><circle cx="27" cy="3" r="1.8"/></g>
    <rect x="3.6" y="10.6" width="32.8" height="23.4" rx="4.4" fill="${C.wood}" ${line(2)}/>
    <rect x="7.4" y="14.4" width="19.4" height="15.8" rx="3" fill="${C.sky}" ${line(1.8)}/>
    <path d="M14.6 18.4 L21.6 22.3 L14.6 26.2 Z" fill="${C.pink}" ${line(1.4)}/>
    <g fill="${C.gold}" ${line(1.2)}><circle cx="31.4" cy="17.6" r="2"/><circle cx="31.4" cy="24.4" r="2"/></g>
    <path d="M9.6 34 L8 38 M30.4 34 L32 38" ${line(2)}/>`,
  prezent: `<rect x="5.6" y="17" width="28.8" height="19.4" rx="2.4" fill="${C.pink}" ${line(2)}/>
    <rect x="3.6" y="11.4" width="32.8" height="7" rx="2" fill="${C.rose}" ${line(2)}/>
    <rect x="17.4" y="11.4" width="5.2" height="25" fill="${C.gold}" ${line(1.6)}/>
    <path d="M20 11.4 Q12 2 9.4 7 Q8.6 11 20 11.4 Q28 2 30.6 7 Q31.4 11 20 11.4 Z" fill="${C.gold}" ${line(1.6)}/>`,
  sowa: owlHead(20, 21, 38),
  // Aparat (dowód wpłaty: „Zrób zrzut ekranu…”) i humbak (naklejka pakietu „DLA WIELORYBÓW”).
  aparat: `<rect x="3" y="11" width="34" height="23" rx="4.6" fill="${C.violet}" ${line(2)}/>
    <path d="M13 11 L15.6 6 H24.4 L27 11 Z" fill="${C.violetD}" ${line(1.8)}/>
    <circle cx="20" cy="22.4" r="7.4" fill="${C.silver}" ${line(2)}/><circle cx="20" cy="22.4" r="4" fill="${C.navy}" ${line(1.4)}/>
    <circle cx="18.6" cy="21" r="1.2" fill="#fff"/><rect x="29" y="14" width="5" height="3" rx="1" fill="${C.gold}" ${line(1.1)}/>
    ${shine(8.4, 15, 2.2, 1)}`,
  wieloryb: whale(1, 8, 0.86),
  // Błysk „Premium” (Dekorator Dziupli, zamiast emoji ✨).
  blysk: `${sparkle(17, 21, 14)}${sparkle(32, 8, 5.4, C.pink)}${sparkle(32.6, 31, 4.2, C.sky)}${shine(13.4, 15.6, 2.2, 1, -45)}`,
};

/** Ikonka rzeczy Butiku: `id` z katalogu (np. `farma:packa`), `outfit:<strój>`, `kozki`; ozdoba Dziupli bez własnej —
 * ikonka swojego miejsca (`slot`); nieznana rzecz — prezent. Zawsze SVG (tekst). */
export function shopIcon(id, slot = null) {
  const body = ITEMS[id] ?? (slot && SLOT_FALLBACK[slot] ? ITEMS[SLOT_FALLBACK[slot]] : UI.prezent);
  return iconSvg(body);
}

/** Ikonka interfejsu Butiku: `piorko`, `klodka`, `ogloszenie`, `klepsydra`, `jajko`, `reklama`, `prezent`, `sowa`,
 * `aparat`, `wieloryb`, `blysk`;
 * `options.inline` — w tekście (`is-inline`). */
export const uiIcon = (name, options = {}) => iconSvg(UI[name] ?? UI.prezent, options);

/** Czy rzecz ma własny rysunek (nie zastępczy). */
export const hasShopIcon = (id) => Object.prototype.hasOwnProperty.call(ITEMS, id);

/** Identyfikatory wszystkich rysunków (do testów i podglądu). */
export const SHOP_ICON_IDS = Object.freeze(Object.keys(ITEMS));
export const UI_ICON_IDS = Object.freeze(Object.keys(UI));
