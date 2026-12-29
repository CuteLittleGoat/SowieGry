// Sowi Pupil — pokoik (Analiza 17, rozdz. 5.2, 7 i 10): trzy wnętrza (stodółka Kózki, dziupla Sówki, łazienka nad morzem
// Humbaczka), okno z niebem według zegara, lampka, meble z Kramiku, zabawki, łóżka rosnące razem ze zwierzątkiem
// i bałagan. Układ pokoiku to 400 × 440 jednostek: ściana do 300, niżej podłoga. Same rysunki i położenia — bez
// zdarzeń. Używają: main.js (scena), ui/kramik.js (przymierzanie), ui/album.js, Atlas.
import { INK, blob, inkOval, line, oval, shape } from "./zwierzak/rysunek.js";
import { FURNITURE, TOYS, furnitureById, toyById } from "./rzeczy.js";

export const ROOM = Object.freeze({ width: 400, height: 440, floor: 300, stand: 398 });
const W = 3.4;
const s = (d, fill, width = W) => shape(d, fill, width);
const e = (x, y, rx, ry, fill, width = W) => inkOval(x, y, rx, ry, fill, width);
const l = (d, color = INK, width = 3) => line(d, width, color);

// ---------- Niebo za oknem ----------

/** Pora dnia według zegara telefonu — tylko dla nastroju, niczego nie zabrania. */
export function skyAt(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 8) return "swit";
  if (hour >= 8 && hour < 18) return "dzien";
  if (hour >= 18 && hour < 21) return "wieczor";
  return "noc";
}
// Deszcz pada mniej więcej co czwarty dzień, przez cały dzień (bez losowania przy każdym wejściu).
export const rainOn = (date = new Date()) => (date.getDate() * 7 + date.getMonth() * 3) % 4 === 0;

const SKIES = {
  swit: ["#ffd9c7", "#ffeede", "#ffc9a8"],
  dzien: ["#bfe9ff", "#e9f8ff", "#ffe08a"],
  wieczor: ["#f7b7c5", "#ffdca8", "#ff9d6b"],
  noc: ["#3d3a6b", "#5b568f", "#ffe9a8"],
};
const STARS = [
  [152, 60],
  [178, 50],
  [166, 92],
  [214, 58],
  [246, 78],
  [230, 104],
];
const cloud = (x, y, k, fill) =>
  blob(
    `M${x - 24 * k} ${y + 8 * k} C${x - 34 * k} ${y - 4 * k} ${x - 18 * k} ${y - 14 * k} ${x - 9 * k} ${y - 7 * k} C${x - 2 * k} ${y - 20 * k} ${x + 17 * k} ${y - 14 * k} ${x + 16 * k} ${y - 4 * k} C${x + 32 * k} ${y - 6 * k} ${x + 30 * k} ${y + 8 * k} ${x + 20 * k} ${y + 8 * k} Z`,
    fill,
  );
// Widok zależy od domu: za stodółką łąka, przy dziupli korony drzew, u Humbaczka morze.
const VIEWS = {
  koza: (night) =>
    blob("M130 152 Q170 128 210 150 T272 142 V172 H130 Z", night ? "#33566b" : "#8fd27a") +
    blob("M130 164 Q180 146 272 162 V172 H130 Z", night ? "#2b4a5c" : "#6fbf5a"),
  sowa: (night) =>
    [150, 188, 228, 262]
      .map((x, index) =>
        blob(
          `M${x - 24} 172 C${x - 32} 146 ${x - 12} ${128 + (index % 2) * 8} ${x} ${126 + (index % 2) * 8} C${x + 14} ${128 + (index % 2) * 8} ${x + 32} 146 ${x + 24} 172 Z`,
          night ? ["#2b4a5c", "#33566b"][index % 2] : ["#57b36e", "#7ccb7e"][index % 2],
        ),
      )
      .join(""),
  humbak: (night) =>
    blob("M130 132 H272 V172 H130 Z", night ? "#2f5f8a" : "#5cc8e8") +
    `<path d="M134 142 q8 -5 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 M142 156 q8 -5 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>`,
};

function windowSvg(species, sky, rain) {
  const [top, bottom, light] = SKIES[sky];
  const night = sky === "noc";
  const round = species === "sowa";
  const clip = round ? '<circle cx="200" cy="104" r="62"/>' : '<rect x="140" y="44" width="120" height="120" rx="8"/>';
  const rim = round
    ? `<circle cx="200" cy="104" r="64" fill="none" stroke="${INK}" stroke-width="15"/><circle cx="200" cy="104" r="64" fill="none" stroke="#c98a4b" stroke-width="8.6"/>${l("M200 42 V166 M138 104 H262", INK, 7)}${l("M200 44 V164 M140 104 H260", "#c98a4b", 2.6)}`
    : `<rect x="140" y="44" width="120" height="120" rx="8" fill="none" stroke="${INK}" stroke-width="15"/><rect x="140" y="44" width="120" height="120" rx="8" fill="none" stroke="#fffaf2" stroke-width="8.6"/>${l("M200 46 V162 M142 104 H258", INK, 7)}${l("M200 46 V162 M142 104 H258", "#fffaf2", 2.6)}${s("M126 166 H274 V178 H126 Z", "#fffaf2")}`;
  const gradient = `pupil-niebo-${species}-${sky}`;
  const orb = night
    ? `${oval(236, 74, 13, 13, light)}${oval(230, 70, 11, 11, top)}${STARS.map(([x, y]) => oval(x, y, 1.8, 1.8, "#ffffff")).join("")}`
    : rain
      ? cloud(176, 74, 1, "#ffffff") + cloud(232, 88, 0.8, "#f4f4fa")
      : `${oval(sky === "dzien" ? 236 : 170, sky === "dzien" ? 72 : 118, 14, 14, light)}${cloud(176, 80, 0.8, "#ffffff")}`;
  const drops = rain
    ? `<g data-deszcz><path d="${[148, 166, 184, 214, 232, 250].map((x, index) => `M${x} ${54 + ((index * 23) % 40)} l-5 16 M${x + 6} ${108 + ((index * 17) % 36)} l-5 16`).join(" ")}" fill="none" stroke="#8fd3ee" stroke-width="2.6" stroke-linecap="round" opacity=".85"/></g>`
    : "";
  return `<g data-okno><defs><linearGradient id="${gradient}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient><clipPath id="${gradient}-k">${clip}</clipPath></defs><g clip-path="url(#${gradient}-k)"><rect x="130" y="34" width="142" height="142" fill="url(#${gradient})"/>${orb}${VIEWS[species](night)}${drops}</g>${rim}</g>`;
}

// ---------- Ściany i podłogi ----------

// Kolory ciągną się poza rysunek (tło strony pokoiku), żeby wysoki i szeroki ekran też miał ścianę i podłogę.
export const WALLS = Object.freeze({
  koza: Object.freeze({ sciana: "#f7dcae", podloga: "#d9a86c", listwa: "#c98a4b" }),
  sowa: Object.freeze({ sciana: "#e3c3a0", podloga: "#b98d5f", listwa: "#8a5a3b" }),
  humbak: Object.freeze({ sciana: "#cdeef6", podloga: "#e6f6fb", listwa: "#8fd3ee" }),
});

// Wzory też ciągną się na boki i w górę (szeroki albo wysoki ekran): proste linie co `step`.
const rows = (from, to, step) => {
  let d = "";
  for (let y = from; y <= to; y += step) d += `M-500 ${y} H900 `;
  return d;
};
const columns = (from, to, step, top, bottom) => {
  let d = "";
  for (let x = from; x <= to; x += step) d += `M${x} ${top} V${bottom} `;
  return d;
};
// Spoiny desek: w co drugim rzędzie przesunięte o pół deski.
const joints = (top, count, height, width, offset = 0) => {
  let d = "";
  for (let row = 0; row < count; row += 1)
    d += columns(-480 + offset + ((row % 2) * width) / 2, 900, width, top + row * height, top + (row + 1) * height);
  return d;
};
const INTERIORS = {
  // Deski na ścianie, słoma na podłodze.
  koza: () =>
    `${l(rows(-350, 280, 70) + joints(-350, 9, 70, 170), "#ecc98f", 3)}${blob("M-500 280 H900 V300 H-500 Z", "#f7dcae")}${l(`${rows(338, 422, 42)}${joints(302, 1, 36, 190, 60)}${joints(338, 2, 42, 190, 130)}`, "#c4925a", 3)}${l("M24 356 l14 -5 M58 408 l13 4 M344 350 l14 5 M372 408 l-12 4 M150 350 l12 3", "#f4d35e", 3.4)}`,
  // Słoje drzewa.
  sowa: () =>
    `${l("M60 -300 C36 -190 48 -60 30 20 C10 100 14 190 36 280 M20 -260 C10 -140 16 -60 4 40 C-8 120 -6 200 6 270 M340 -300 C364 -190 352 -60 370 20 C390 100 386 190 364 280 M380 -260 C390 -140 384 -60 396 40 C408 120 406 200 394 270 M66 210 C62 234 64 262 70 286 M334 210 C338 234 336 262 330 286 M120 210 C118 240 120 262 124 284 M282 210 C284 240 282 262 278 284 M-90 -120 C-110 20 -112 160 -88 280 M-190 -160 C-206 0 -204 150 -186 284 M490 -120 C510 20 512 160 488 280 M590 -160 C606 0 604 150 586 284", "#cfa77c", 4)}${l("M-500 324 Q200 356 900 324 M-500 366 Q200 398 900 366 M-500 408 Q200 440 900 408", "#a37a4f", 3)}`,
  // Kafelki z bąbelkami.
  humbak: () =>
    `${l(rows(-360, 240, 60) + columns(-460, 860, 60, -400, 300), "#b4e2ef", 3)}${[
      [50, 210],
      [110, 30],
      [290, 210],
      [350, 30],
    ]
      .map(
        ([x, y]) =>
          `${oval(x, y, 9, 9, "#ffffff", 'opacity=".6"')}${oval(x + 14, y + 10, 4.6, 4.6, "#ffffff", 'opacity=".6"')}`,
      )
      .join(
        "",
      )}${l(`${rows(344, 392, 48)}M60 302 L20 440 M150 302 L128 440 M250 302 L272 440 M340 302 L380 440 M-30 302 L-88 440 M-120 302 L-196 440 M430 302 L488 440 M520 302 L596 440`, "#bfe3ee", 3)}`,
};

const defaultLamp = (on) =>
  `${l("M322 -400 V38", INK, 3)}${s("M300 66 C300 48 310 38 322 38 C334 38 344 48 344 66 Z", "#ff9fb2")}${oval(322, 68, 9, 5, on ? "#ffe9a8" : "#c9c3d3")}${s("M298 62 H346 V68 H298 Z", "#ff9fb2", 2.8)}`;

/**
 * Tło pokoiku: ściana, podłoga, okno i meble z `items` (miejsce → id rzeczy). Rysowane raz; zmienia się tylko po
 * przemeblowaniu, zmianie pory dnia i lampki.
 */
export function roomSvg({ species, items = {}, sky = "dzien", rain = false, lamp = true }) {
  const { podloga, listwa } = WALLS[species];
  const at = (slot) => {
    const thing = furnitureById(items[slot]);
    return thing ? `<g data-mebel="${thing.id}">${thing.svg}</g>` : "";
  };
  return `<svg class="pupil-tlo" viewBox="0 0 ${ROOM.width} ${ROOM.height}" aria-hidden="true"><rect x="-500" y="${ROOM.floor}" width="1400" height="150" fill="${podloga}"/>${INTERIORS[species]()}<rect x="-500" y="${ROOM.floor - 10}" width="1400" height="10" fill="${listwa}"/>${windowSvg(species, sky, rain)}${at("okno")}${at("obraz")}${at("polka")}${items.lampa ? at("lampa") : defaultLamp(lamp)}${at("girlanda")}${at("dywan")}${at("kat1")}${at("kat2")}</svg>`;
}

// ---------- Miejsce do spania ----------

// Rośnie razem ze zwierzątkiem: tył za nim, przód przed nim. Humbaczek śpi w swojej wodzie.
const wicker = (x, y, width, height, fill, dark) =>
  `${s(`M${x - width} ${y - height} C${x - width - 4} ${y - 6} ${x - width + 16} ${y} ${x - width + 28} ${y} H${x + width - 28} C${x + width - 16} ${y} ${x + width + 4} ${y - 6} ${x + width} ${y - height} C${x + width * 0.5} ${y - height + 13} ${x - width * 0.5} ${y - height + 13} ${x - width} ${y - height} Z`, fill)}${l(`M${x - width + 8} ${y - height * 0.45} Q${x} ${y - height * 0.45 + 12} ${x + width - 8} ${y - height * 0.45} M${x - width * 0.5} ${y - height + 10} V${y - 3} M${x} ${y - height + 13} V${y - 2} M${x + width * 0.5} ${y - height + 10} V${y - 3}`, dark)}`;
const BEDS = {
  koza: [
    ["", wicker(200, 412, 92, 34, "#e0b173", "#b98d5f")],
    [
      s("M104 408 C98 360 140 338 200 338 C260 338 302 360 296 408 Z", "#f4d35e"),
      `${s("M96 412 C102 386 132 392 150 394 C176 384 226 384 250 394 C268 392 298 386 304 412 Z", "#f7dd7d")}${l("M116 406 L128 394 M160 404 L172 392 M214 392 L226 404 M262 394 L276 406", "#d99a1e")}`,
    ],
    [
      s("M92 406 C86 356 130 344 200 344 C270 344 314 356 308 406 Z", "#ff9fb2"),
      `${s("M88 414 C80 384 118 388 200 392 C282 388 320 384 312 414 Z", "#ffc2cf")}${l("M124 402 l8 4 l8 -4 M196 404 l8 4 l8 -4 M262 402 l8 4 l8 -4", "#ffffff")}`,
    ],
    [
      `${s("M88 410 V250 L200 176 L312 250 V410 Z", "#c98a4b")}${s("M112 410 V274 C112 236 288 236 288 274 V410 Z", "#6b4630")}${s("M70 256 L200 164 L330 256 L318 272 L200 188 L82 272 Z", "#e8465a")}`,
      s("M84 414 V396 H316 V414 Z", "#a8703a"),
    ],
  ],
  sowa: [
    ["", `${wicker(200, 412, 84, 36, "#c9a8f0", "#9b6ddb")}${l("M282 404 C304 408 306 390 322 398", "#ff9fb2", 5)}`],
    [
      s("M108 404 C104 372 150 362 200 362 C250 362 296 372 292 404 Z", "#8a5a3b"),
      `${s("M98 412 C96 382 140 394 200 396 C260 394 304 382 302 412 Z", "#a8744a")}${l("M112 402 L150 410 M140 396 L176 410 M206 398 L240 410 M250 394 L290 408 M184 398 L160 411 M270 396 L238 411", "#6b4630", 3.4)}`,
    ],
    [
      "",
      `${s("M52 398 C120 384 260 408 352 390 L356 406 C262 424 122 402 54 414 Z", "#8a5a3b")}${s("M330 392 C346 372 366 374 372 384 C362 396 346 400 330 392 Z", "#57b36e")}${l("M96 402 q8 -4 16 0 M200 406 q8 -4 16 0", "#6b4630")}`,
    ],
    [
      `${s("M96 410 V238 L200 176 L304 238 V410 Z", "#e0b173")}${s("M200 252 C244 252 262 300 262 340 V410 H138 V340 C138 300 156 252 200 252 Z", "#5b3d2a")}${s("M78 246 L200 164 L322 246 L310 262 L200 190 L90 262 Z", "#3fae6a")}`,
      s("M88 414 V398 H312 V414 Z", "#c98a4b"),
    ],
  ],
};

/** Łóżko etapu: `{ tyl, przod }` — dwa rysunki w układzie pokoiku (u Humbaczka puste). */
export function bedSvg(species, stage) {
  const [back, front] = BEDS[species]?.[stage] || ["", ""];
  const wrap = (body) =>
    body ? `<svg viewBox="0 0 ${ROOM.width} ${ROOM.height}" aria-hidden="true">${body}</svg>` : "";
  return { tyl: wrap(back), przod: wrap(front) };
}

// ---------- Bałagan i zabawki ----------

const MESS_SVG = {
  bobki: `${e(20, 40, 9, 7.4, "#8a5a3b", 3)}${e(40, 42, 9, 7.4, "#8a5a3b", 3)}${e(31, 30, 9, 7.4, "#a06c47", 3)}${oval(28, 27.6, 2.6, 1.8, "#d2a680")}`,
  piorka: `<g transform="rotate(-24 26 34)">${s("M12 40 C18 22 34 18 44 22 C42 36 28 46 12 40 Z", "#f3e3c8", 3)}${l("M8 43 Q24 34 40 24", "#b07a52", 2.6)}</g>${oval(46, 44, 3, 2.4, "#e0a866")}${oval(38, 49, 2.4, 2, "#c98a4b")}${oval(14, 50, 2.4, 2, "#e0a866")}`,
  kaluze: `${s("M6 42 C4 34 18 32 24 34 C34 28 56 32 56 42 C54 50 10 52 6 42 Z", "#8fd8ee", 3)}${l("M18 40 Q26 37 34 39", "#ffffff", 3)}${s("M46 20 C50 26 52 28 52 31 C52 35 40 35 40 31 C40 28 42 26 46 20 Z", "#8fd8ee", 2.8)}`,
};
export const messSvg = (id) => `<svg viewBox="0 0 60 56" aria-hidden="true">${MESS_SVG[id]}</svg>`;
export const MESS_SPOTS = Object.freeze([
  Object.freeze([104, 414]),
  Object.freeze([300, 420]),
  Object.freeze([222, 430]),
]);

// Zabawki stoją z boków, zawsze w tym samym miejscu (kolejność z rzeczy.js): wspólne po lewej, własne po prawej.
const TOY_SPOTS = { "": [[42, 366], [42, 430], [92, 346]], own: [[358, 366], [358, 430], [308, 346]] }; // prettier-ignore
export function toySpot(id) {
  const toy = toyById(id);
  const list = TOYS.filter(({ gatunek }) => gatunek === toy.gatunek);
  return TOY_SPOTS[toy.gatunek ? "own" : ""][list.indexOf(toy)];
}

/** Meble gatunku z zapisu: tylko kupione i pasujące do miejsca (uszkodzony wpis → puste miejsce). */
export function roomItems(state, species) {
  const saved = state.pokoik?.[species] || {};
  return Object.fromEntries(
    FURNITURE.filter(
      (thing) =>
        saved[thing.miejsce] === thing.id &&
        state.kupione.includes(thing.id) &&
        (!thing.gatunek || thing.gatunek === species),
    ).map((thing) => [thing.miejsce, thing.id]),
  );
}
