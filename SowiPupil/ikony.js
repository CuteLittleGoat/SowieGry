// Sowi Pupil — ikony (Analiza 17, rozdz. 10): cztery potrzeby z poziomem wypełnienia, przyciski opieki, ikony na
// ścianie, Guzik, serduszka i drobiny. Wszystko rysowane, bez emoji. Używają: main.js i moduły ui/, Atlas.
import { INK, blob, inkOval, line, oval, shape } from "./zwierzak/rysunek.js";

const W = 3.4;
const s = (d, fill) => shape(d, fill, W);
const e = (x, y, rx, ry, fill) => inkOval(x, y, rx, ry, fill, W);
const icon = (body, extra = "") =>
  `<svg class="pupil-ikona" viewBox="0 0 64 64" aria-hidden="true"${extra}>${body}</svg>`;

// Kształty potrzeb: kontur, w którym rośnie i opada kolor.
const NEED_SHAPES = {
  brzuszek: {
    d: "M8 30 H56 C56 47 46 57 32 57 C18 57 8 47 8 30 Z M20 22 C16 16 24 14 20 8 M32 22 C28 16 36 14 32 8 M44 22 C40 16 48 14 44 8",
    kolor: "#ff9d4d",
    od: 30,
    do: 57,
  },
  humor: {
    d: "M32 57 C10 42 4 28 10 17 C16 8 28 9 32 19 C36 9 48 8 54 17 C60 28 54 42 32 57 Z",
    kolor: "#ff6f91",
    od: 11,
    do: 57,
  },
  czystosc: {
    d: "M32 7 C42 22 52 30 52 41 C52 51 43 58 32 58 C21 58 12 51 12 41 C12 30 22 22 32 7 Z",
    kolor: "#5cc8e8",
    od: 7,
    do: 58,
  },
  energia: {
    d: "M41 8 C24 8 12 20 13 35 C14 49 26 58 39 57 C47 56 53 52 56 46 C42 49 32 41 31 30 C30 20 34 12 41 8 Z",
    kolor: "#9b6ddb",
    od: 8,
    do: 57,
  },
};

let maskCounter = 0;

/** Obrazek potrzeby wypełniony od dołu do `value` (0–100). Poziom widać też bez koloru: po linii i liczbie kresek. */
export function needIcon(id, value) {
  const { d, kolor, od, do: bottom } = NEED_SHAPES[id];
  const top = bottom - ((bottom - od) * Math.max(0, Math.min(100, value))) / 100;
  const mask = `pupil-m${(maskCounter += 1)}`;
  return icon(
    `<clipPath id="${mask}"><path d="${d}"/></clipPath><path d="${d}" fill="#ffffff"/><g clip-path="url(#${mask})"><rect x="0" y="${top.toFixed(1)}" width="64" height="64" fill="${kolor}"/><rect x="0" y="${top.toFixed(1)}" width="64" height="2.4" fill="#ffffff" opacity=".6"/></g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="round"/>`,
  );
}

export const ICONS = Object.freeze({
  // Duże przyciski.
  karmienie: icon(
    `${s("M8 32 H56 C56 48 46 57 32 57 C18 57 8 48 8 32 Z", "#ff9fb2")}${s("M14 32 C14 20 24 14 32 15 C40 14 50 20 50 32 Z", "#f4d35e")}${line("M22 30 L18 20 M32 30 V14 M42 30 L46 20", 2.6, "#d99a1e")}${line("M17 41 Q19 48 25 51", 3, "#ffffff")}`,
  ),
  zabawa: icon(
    `${e(32, 32, 24, 24, "#5cc8e8")}${blob("M32 8 C22 16 22 48 32 56 C42 48 42 16 32 8 Z", "#ffffff")}${blob("M9 26 C22 34 42 34 55 26 L56 36 C42 44 22 44 8 36 Z", "#ff6f91")}<circle cx="32" cy="32" r="24" fill="none" stroke="${INK}" stroke-width="${W}"/>${line("M18 18 Q22 13 28 12", 3, "#ffffff")}`,
  ),
  mycie: icon(
    `${s("M10 34 H54 C54 48 46 54 32 54 C18 54 10 48 10 34 Z", "#dff5fb")}${line("M18 55 L16 60 M46 55 L48 60", 4)}${e(20, 28, 8, 8, "#ffffff")}${e(33, 23, 10, 10, "#ffffff")}${e(46, 29, 7, 7, "#ffffff")}${e(47, 12, 4.6, 4.6, "#bfe9ff")}${e(24, 10, 3.6, 3.6, "#bfe9ff")}`,
  ),
  sen: icon(
    `${blob("M12 44 L52 44 L60 60 H4 Z", "#ffe9a8", 'opacity=".9"')}${s("M20 14 H44 L54 42 H10 Z", "#9b6ddb")}${line("M32 14 V6", 4)}${s("M24 42 C24 50 40 50 40 42 Z", "#f4c542")}${line("M24 20 L18 36", 3, "#ffffff")}${blob("M36 22 L38 27 L43 27.5 L39 31 L40.5 36 L36 33 L31.5 36 L33 31 L29 27.5 L34 27 Z", "#f4c542")}`,
  ),
  obudz: icon(
    `${e(32, 34, 15, 15, "#f4c542")}${line("M32 6 V13 M32 55 V61 M4 34 H11 M53 34 H60 M12 14 L17 19 M52 14 L47 19 M12 54 L17 49 M52 54 L47 49", 4)}${line("M25 33 Q27 30 29 33 M35 33 Q37 30 39 33 M27 39 Q32 44 37 39", 2.8)}`,
  ),
  sztuczki: icon(
    `${s("M32 5 L39 22 L57 23 L43 35 L48 53 L32 43 L16 53 L21 35 L7 23 L25 22 Z", "#f4c542")}${oval(26, 29, 2.4, 2.8, INK)}${oval(38, 29, 2.4, 2.8, INK)}${line("M27 35 Q32 40 37 35", 2.8)}`,
  ),
  // Ikony na ścianie.
  kramik: icon(
    `${s("M12 28 H52 V57 H12 Z", "#fff6e3")}${s("M8 12 H56 L60 28 C58 35 50 35 48 29 C46 35 38 35 32 29 C26 35 18 35 16 29 C14 35 6 35 4 28 Z", "#ff9fb2")}${blob("M20 13.5 H30 L28 30 C24 34 18 33 16.5 28.5 Z M42 13.5 H54 L58 28 C55 33 50 32 47.6 28.5 Z", "#ffffff", 'opacity=".75"')}${s("M24 40 H40 V57 H24 Z", "#c98a4b")}`,
  ),
  album: icon(
    `${s("M8 12 H52 C55 12 56 14 56 16 V54 H12 C9 54 8 52 8 50 Z", "#9b6ddb")}${s("M18 19 H49 V46 H18 Z", "#ffffff")}${blob("M20 44 L29 32 L35 39 L41 30 L47 44 Z", "#8fdcaa")}${oval(27, 26, 3.4, 3.4, "#f4c542")}${line("M13 14 V52", 2.6)}`,
  ),
  apteczka: icon(
    `${s("M22 18 V11 C22 8 24 7 26 7 H38 C40 7 42 8 42 11 V18", "none")}${s("M7 18 H57 V54 C57 56 56 57 54 57 H10 C8 57 7 56 7 54 Z", "#ffffff")}${s("M28 26 H36 V33 H43 V41 H36 V48 H28 V41 H21 V33 H28 Z", "#ff6f91")}`,
  ),
  zwierzatka: icon(
    `${s("M8 36 H56 L51 57 H13 Z", "#c98a4b")}${line("M13 43 H52 M14 50 H50 M22 37 L24 56 M32 37 V56 M42 37 L40 56", 2.4, "#8a5a3b")}${s("M20 24 C10 18 6 24 8 34 C14 34 18 32 20 28 Z M44 24 C54 18 58 24 56 34 C50 34 46 32 44 28 Z", "#ffb3c4")}${s("M18 36 C16 20 24 13 32 13 C40 13 48 20 46 36 Z", "#fffaf2")}${oval(26, 28, 2.6, 3, INK)}${oval(38, 28, 2.6, 3, INK)}${line("M29 33 Q32 35.5 35 33", 2.4)}`,
  ),
  // Guzik — pieniądz tylko tej gry.
  guzik: icon(
    `${e(32, 32, 24, 24, "#ff9d4d")}<circle cx="32" cy="32" r="16.5" fill="none" stroke="#d9742a" stroke-width="3"/>${[
      [26, 26],
      [38, 26],
      [26, 38],
      [38, 38],
    ]
      .map(([x, y]) => oval(x, y, 3.2, 3.2, INK))
      .join("")}${line("M15 24 Q19 14 28 12", 3, "#ffe0bd")}`,
  ),
  klodka: icon(
    `${s("M20 30 V21 C20 12 25 8 32 8 C39 8 44 12 44 21 V30", "none")}${s("M12 30 H52 V56 H12 Z", "#f4c542")}${e(32, 41, 4, 4, INK)}${line("M32 42 V49", 4)}`,
  ),
  ptaszek: icon(line("M12 34 L26 48 L52 16", 8, "#2fa84f")),
  serce: icon(s("M32 55 C10 40 6 28 11 18 C16 9 28 10 32 20 C36 10 48 9 53 18 C58 28 54 40 32 55 Z", "#ff6f91")),
  nuta: icon(`${s("M24 46 V14 L48 8 V40", "none")}${e(18, 47, 8, 6.4, "#9b6ddb")}${e(42, 41, 8, 6.4, "#9b6ddb")}`),
});

// Drobiny lecące w pokoiku (pudełko 32 × 32).
const bit = (body) => `<svg viewBox="0 0 32 32" aria-hidden="true">${body}</svg>`;
export const BITS = Object.freeze({
  serce: bit(shape("M16 27 C5 20 3 14 5.5 9 C8 5 14 5 16 10 C18 5 24 5 26.5 9 C29 14 27 20 16 27 Z", "#ff6f91", 2)),
  gwiazdka: bit(
    shape("M16 3 L19.6 11.6 L29 12.4 L22 18.4 L24 27.6 L16 22.8 L8 27.6 L10 18.4 L3 12.4 L12.4 11.6 Z", "#f4c542", 2),
  ),
  banka: bit(`${inkOval(16, 16, 11, 11, "#dff5fb", 2)}${line("M10 13 Q12 9 16 8", 2.4, "#ffffff")}`),
  piana: bit(`${inkOval(12, 18, 8, 8, "#ffffff", 1.8)}${inkOval(21, 14, 7, 7, "#ffffff", 1.8)}`),
  klaczek: bit(`${oval(16, 16, 8, 7, "#ffffff")}${line("M9 16 Q12 9 17 10 Q24 11 23 17 Q21 23 15 22", 2, "#c9b79a")}`),
  puch: bit(shape("M16 4 C24 10 24 20 16 28 C8 20 8 10 16 4 Z", "#f3e3c8", 2) + line("M16 9 V26", 1.6, "#b07a52")),
  okruszek: bit(`${oval(16, 16, 5, 4, "#e0a866")}${oval(14.6, 14.8, 1.6, 1.2, "#f7dcae")}`),
  nutka: bit(
    `${line("M13 23 V8 L24 5 V19", 2.6)}${inkOval(10, 23, 4.4, 3.6, "#9b6ddb", 2)}${inkOval(21, 19, 4.4, 3.6, "#9b6ddb", 2)}`,
  ),
  kropla: bit(shape("M16 4 C21 12 25 16 25 21 C25 26 21 28 16 28 C11 28 7 26 7 21 C7 16 11 12 16 4 Z", "#5cc8e8", 2)),
  zet: bit(line("M9 9 H23 L10 23 H24", 4, "#7d7590")),
  konfetti: bit(
    '<rect x="10" y="8" width="11" height="15" rx="3" fill="#8fdcaa" stroke="#3b2f4a" stroke-width="1.6"/>',
  ),
});
