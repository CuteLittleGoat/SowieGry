// Sowi Pupil — obrazki dziewięciu zabaw na karty w szufladzie „W co się bawimy?” i do Atlasu (pudełko 72 × 72).
import { INK, blob, inkOval, line, oval, shape } from "../zwierzak/rysunek.js";

const W = 3;
const s = (d, fill) => shape(d, fill, W);
const e = (x, y, rx, ry, fill) => inkOval(x, y, rx, ry, fill, W);
const star = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${shape("M0 -20 L5.8 -6.6 L20 -5.4 L9.4 4 L12.6 18.6 L0 10.8 L-12.6 18.6 L-9.4 4 L-20 -5.4 L-5.8 -6.6 Z", "#f4c542", W / size)}</g>`;
const PICTURES = {
  siano: `${s("M4 60 C6 34 20 22 36 22 C52 22 66 34 68 60 Z", "#f4d35e")}${line("M14 52 L24 40 M22 56 L36 42 M40 56 L48 38 M52 54 L58 44 M30 32 L42 30", 3, "#d99a1e")}${e(38, 24, 10, 10, "#ff9fb2")}${oval(35, 24, 1.8, 1.8, INK)}${oval(41, 24, 1.8, 1.8, INK)}`,
  skalki: `${s("M2 56 H34 L30 68 H8 Z", "#c9c3d3")}${s("M38 38 H70 L66 50 H44 Z", "#c9c3d3")}${s("M4 20 H34 L30 32 H10 Z", "#c9c3d3")}${line("M2 56 H34 M38 38 H70 M4 20 H34", 5, "#6fbf5a")}${line("M26 48 Q44 48 50 34 M44 28 Q36 24 30 14", 3)}${line("M44 38 L50 32 L55 39 M24 15 L31 12 L34 19", 3)}`,
  szalik: `${line("M6 30 Q36 50 66 30", 17)}${line("M6 30 Q36 50 66 30", 11.4, "#e8465a")}<path d="M6 30 Q36 50 66 30" fill="none" stroke="#ffffff" stroke-width="11.4" stroke-dasharray="6 12"/>${line("M10 56 H26 M16 50 L10 56 L16 62 M62 56 H46 M56 50 L62 56 L56 62", 3.4)}`,
  akuku: `${blob("M8 34 C14 14 58 14 64 34 C58 52 14 52 8 34 Z", "#24466b")}${e(26, 32, 9, 9, "#ffffff")}${e(46, 32, 9, 9, "#ffffff")}${oval(27, 32, 4, 4.6, INK)}${oval(47, 32, 4, 4.6, INK)}${s("M4 68 C2 48 20 38 36 42 C52 38 70 48 68 68 Z", "#57b36e")}${line("M36 44 V66 M36 54 L22 48 M36 54 L50 48", 2.6, "#2e8b57")}`,
  echo: `<rect x="5" y="5" width="28" height="28" rx="9" fill="#ff9fb2" stroke="${INK}" stroke-width="${W}"/><rect x="39" y="5" width="28" height="28" rx="9" fill="#ffe08a" stroke="${INK}" stroke-width="${W}"/><rect x="5" y="39" width="28" height="28" rx="9" fill="#8fd8ee" stroke="${INK}" stroke-width="${W}"/><rect x="39" y="39" width="28" height="28" rx="9" fill="#8fdcaa" stroke="${INK}" stroke-width="${W}"/>${line("M30 48 V26 L48 22 V44", 4)}${e(25, 48, 6, 5, "#9b6ddb")}${e(43, 44, 6, 5, "#9b6ddb")}`,
  lot: `${[0, 40, 80, 120, 160, 200, 240, 280, 320].map((angle) => e(46 + Math.cos((angle * Math.PI) / 180) * 14, 36 + Math.sin((angle * Math.PI) / 180) * 24, 8, 8, "#ffffff")).join("")}${s("M6 40 C10 30 24 26 32 34 C40 30 52 30 58 38 C48 44 40 42 32 42 C24 52 10 52 6 40 Z", "#b07a52")}${oval(16, 38, 2.4, 2.8, INK)}`,
  banki: `${e(26, 40, 21, 21, "#dff5fb")}${line("M12 36 Q14 25 24 23", 4, "#ffffff")}${e(54, 22, 13, 13, "#ffe3ee")}${e(54, 56, 9, 9, "#e4ddf6")}${star(26, 41, 0.52)}`,
  pilka: `${line("M36 68 V40 M33 68 Q30 44 16 50 M39 68 Q42 44 56 50", 6, "#8fd8ee")}${e(36, 24, 19, 19, "#ffffff")}${blob("M36 5 C20 16 20 32 36 43 C52 32 52 16 36 5 Z", "#ff6f91")}<circle cx="36" cy="24" r="19" fill="none" stroke="${INK}" stroke-width="${W}"/>`,
  piesn: `${line("M4 44 C14 14 26 14 36 38 C46 62 58 60 68 26", 9, "#8fd8ee")}${[
    [4, 44],
    [18, 22],
    [36, 38],
    [52, 54],
    [68, 26],
  ]
    .map(([x, y], index) => e(Math.min(65, Math.max(7, x)), y, 6, 6, index < 3 ? "#ffe08a" : "#ffffff"))
    .join("")}`,
};
/** Obrazek zabawy o podanym identyfikatorze (config.js, `zabawy`). */
export const gamePicture = (id) => `<svg viewBox="0 0 72 72" aria-hidden="true">${PICTURES[id]}</svg>`;
