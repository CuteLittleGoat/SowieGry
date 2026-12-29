// Sowi Pupil — rysunki karmy (Analiza 17, rozdz. 3.3): 18 smaków w miseczkach i na talerzykach, każdy w pudełku 72 × 72.
// Identyfikatory jak w config.js (`SPECIES[…].karma`). Używają: main.js, ui/karmienie.js, ui/album.js, Atlas.
import { INK, blob, inkOval, line, oval, shape } from "./zwierzak/rysunek.js";

const W = 3.2;
const s = (d, fill) => shape(d, fill, W);
const e = (x, y, rx, ry, fill) => inkOval(x, y, rx, ry, fill, W);
const l = (d, color = INK, width = 2.6) => line(d, width, color);

// Miseczka: zawartość `inside` wystaje ponad brzeg.
const bowl = (color, inside) =>
  `${inside}${s("M10 40 H62 C62 56 52 63 36 63 C20 63 10 56 10 40 Z", color)}${l("M18 48 Q20 54 26 57", "#ffffff", 3)}`;
const plate = (color, on) => `${e(36, 57, 28, 7, color)}${oval(36, 55.5, 19, 3.6, "#ffffff", 'opacity=".6"')}${on}`;
const cup = (color, inside) =>
  `${inside}${s("M17 28 H53 L49 62 C48 65 24 65 23 62 Z", color)}${l("M24 36 L26 54", "#ffffff", 3)}`;

const DRAWINGS = {
  sianko: bowl(
    "#ff9fb2",
    `${s("M12 42 C10 26 22 14 36 15 C50 14 62 26 60 42 Z", "#f4d35e")}${l("M22 40 L16 22 M30 40 L30 12 M38 40 L46 13 M46 40 L56 22 M34 40 L22 18", "#d99a1e")}`,
  ),
  marchewka: `${s("M30 26 C36 20 48 22 50 30 C50 40 24 62 15 64 C12 58 22 34 30 26 Z", "#ff9d4d")}${s("M42 24 C40 12 46 8 50 8 C50 14 50 18 47 23 C52 14 60 14 63 17 C60 22 54 26 48 27 Z", "#3fae6a")}${l("M30 36 L36 40 M24 46 L30 49", "#d9742a")}`,
  listek: `${s("M36 64 C14 58 8 36 16 18 C24 10 44 6 58 16 C66 34 58 56 36 64 Z", "#3fae6a")}${l("M36 62 C38 44 38 30 36 14", "#2e8b57", 3)}${s("M14 36 L25 38 L15 44 Z M60 32 L48 36 L60 42 Z", "#fff6e3")}${e(27, 25, 3.4, 4.4, "#fff6e3")}${e(46, 25, 3.4, 4.4, "#fff6e3")}`,
  ciasteczko: `${e(36, 38, 25, 23, "#e0a866")}${oval(28, 30, 9, 6, "#f0c48c")}${[
    [26, 44],
    [44, 32],
    [46, 48],
    [34, 34],
    [36, 52],
  ]
    .map(([x, y]) => oval(x, y, 3.4, 2.8, "#8a5a3b"))
    .join("")}`,
  mlecze: `${s("M30 40 L42 40 L46 64 L26 64 Z", "#8fdcaa")}${l("M32 44 L24 26 M36 44 L36 20 M40 44 L49 26", "#2e8b57", 3.4)}${[
    [22, 22],
    [36, 15],
    [51, 22],
  ]
    .map(([x, y]) => `${e(x, y, 10, 9.5, "#f4c542")}${oval(x, y, 4, 3.6, "#ff9d4d")}`)
    .join("")}${l("M26 50 Q36 55 46 50", "#ff6f91", 4)}`,
  karton: `${s("M18 28 L30 12 H52 L56 28 V64 H18 Z", "#dff5fb")}${s("M18 28 H56 V64 H18 Z", "#ffffff")}${s("M24 40 H50 V54 H24 Z", "#5cc8e8")}${l("M30 12 L38 28 L56 28 M29 47 Q33 42 37 47 T45 47", "#3b2f4a", 2.6)}`,
  kasza: bowl(
    "#9b6ddb",
    `${s("M12 42 C12 30 24 24 36 25 C48 24 60 30 60 42 Z", "#f7e3bd")}${e(28, 31, 5.4, 5, "#5b4bb5")}${e(42, 29, 5.4, 5, "#7a55c7")}${e(36, 36, 5, 4.6, "#5b4bb5")}${e(51, 36, 4.6, 4.2, "#7a55c7")}`,
  ),
  "zelkowa-myszka": `${l("M52 48 C66 46 66 30 56 30", "#e8465a", 4)}${s("M10 50 C10 34 24 26 36 28 C50 30 56 42 54 54 C52 60 14 60 10 50 Z", "#ff8fa8")}${e(24, 30, 7, 7, "#ffb3c4")}${oval(17, 45, 2.6, 3, INK)}${oval(9.5, 50, 3, 2.6, "#e8465a")}${blob("M34 34 Q46 36 48 46 Q42 38 33 38 Z", "#ffffff", 'opacity=".7"')}`,
  zupka: bowl(
    "#8fdcaa",
    `${e(36, 40, 25, 8, "#c98a4b")}${e(28, 38, 6, 5, "#e0a866")}${s("M21 36 C22 30 34 30 35 36 Z", "#8a5a3b")}${e(45, 39, 5, 4.4, "#e0a866")}${l("M26 24 Q22 18 26 12 M38 24 Q34 17 38 10 M50 24 Q46 18 50 12", "#c9c3d3", 3)}`,
  ),
  nalesnik: plate(
    "#bfe9ff",
    `${s("M12 52 C10 30 28 18 58 26 C64 38 58 52 46 54 Z", "#f6d08a")}${l("M20 48 C24 36 36 28 52 30", "#d99a1e", 3)}${e(30, 26, 5, 5, "#4d5fc0")}${e(41, 21, 5, 5, "#5b4bb5")}${e(50, 27, 4.6, 4.6, "#4d5fc0")}`,
  ),
  swierszcz: plate(
    "#ffd3dc",
    `${s("M14 46 C14 32 28 28 42 30 C54 32 60 40 56 50 C44 56 22 56 14 46 Z", "#c99a5b")}${l("M34 32 L44 16 L52 34 M20 36 L14 24 M24 34 L22 20", "#8a5a3b", 3.4)}${oval(22, 42, 2.6, 3, INK)}${l("M34 48 L48 46 M34 42 L46 40", "#8a5a3b")}`,
  ),
  kakao: cup(
    "#ff9fb2",
    `${s("M54 36 C66 34 66 52 51 50", "none")}${s("M15 30 C12 20 22 16 27 19 C30 10 44 10 46 18 C54 14 60 24 55 30 Z", "#ffffff")}${blob("M22 24 Q28 20 32 25 M38 22 Q44 18 48 24", "none", 'stroke="#8a5a3b" stroke-width="3" stroke-linecap="round"')}`,
  ),
  plankton: bowl(
    "#5cc8e8",
    `${e(36, 40, 25, 8, "#8fdcaa")}${[
      [24, 38],
      [34, 42],
      [45, 38],
      [52, 41],
    ]
      .map(([x, y]) => `${oval(x, y, 2.8, 2.2, "#2e8b57")}${oval(x + 0.8, y - 0.8, 0.9, 0.8, "#ffffff")}`)
      .join("")}`,
  ),
  chrupki: bowl(
    "#4d9de0",
    `${[
      [22, 34, 12],
      [38, 28, -18],
      [50, 36, 24],
      [32, 40, 6],
    ]
      .map(
        ([x, y, turn]) =>
          `<g transform="translate(${x} ${y}) rotate(${turn})">${s("M-10 3 C-10 -8 6 -10 9 -1 C10 4 4 6 2 2 C0 -2 -5 0 -5 5 Z", "#ff9d7a")}${l("M-5 -3 L-3 1 M0 -6 L0 -2", "#e8465a", 2)}</g>`,
      )
      .join("")}`,
  ),
  wodorosty: bowl(
    "#f4c542",
    `${l("M18 42 C10 30 26 24 18 12 M28 42 C20 28 36 22 28 8 M40 42 C32 30 48 22 40 10 M52 42 C46 32 60 26 52 14", INK, 8.4)}${l("M18 42 C10 30 26 24 18 12 M28 42 C20 28 36 22 28 8 M40 42 C32 30 48 22 40 10 M52 42 C46 32 60 26 52 14", "#3fae6a", 4.4)}`,
  ),
  rybka: `${s("M8 36 C16 18 40 16 50 32 L64 22 C62 34 62 40 64 50 L50 42 C40 58 16 54 8 36 Z", "#c98a4b")}${oval(20, 32, 2.8, 3.2, INK)}${blob("M28 24 Q34 36 28 48", "none", 'stroke="#ffffff" stroke-width="3" stroke-linecap="round"')}${l("M36 32 Q40 36 36 40 M43 33 Q47 37 43 41", "#ffffff")}${oval(22, 41, 3.4, 2.2, "#ff9fb2")}`,
  kryl: cup(
    "#8fdcaa",
    `${[
      [26, 26, -14],
      [36, 20, 8],
      [46, 26, 20],
    ]
      .map(
        ([x, y, turn]) =>
          `<g transform="translate(${x} ${y}) rotate(${turn})">${s("M-6 8 C-10 -4 0 -12 6 -8 C2 -4 0 0 2 8 Z", "#ff8fa8")}${oval(1, -5, 1.6, 1.8, INK)}</g>`,
      )
      .join("")}${l("M55 12 L48 28", "#e8465a", 4)}`,
  ),
  arbuz: `${s("M8 28 C14 52 32 64 40 64 C52 60 64 42 64 24 Z", "#3fae6a")}${blob("M14 29 C20 47 32 57 39 57 C48 53 57 40 58 26 Z", "#ff6f7f")}${l("M14 29 C20 47 32 57 39 57 C48 53 57 40 58 26", "#dff5fb", 2.6)}${[
    [26, 35],
    [36, 33],
    [47, 33],
    [32, 44],
    [42, 43],
  ]
    .map(([x, y]) => oval(x, y, 1.8, 2.6, INK))
    .join("")}`,
};

export const FOOD_IDS = Object.freeze(Object.keys(DRAWINGS));

/** Rysunek karmy; `size` — bok w px (bez niego rozmiar ustala CSS). */
export const foodSvg = (id, size = 0) =>
  `<svg class="pupil-karma" viewBox="0 0 72 72" ${size ? `width="${size}" height="${size}"` : ""} aria-hidden="true">${DRAWINGS[id] || ""}</svg>`;
