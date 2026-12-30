// Sowia Farma — ikony ekwipunku (Analiza 8, rozdz. 12 i 13.1; etap F6): narzędzia na pasku (konewka, motyka, sierp
// w kolorze poziomu: zwykłe, miedziane, srebrne, złote, tęczowe), narzędzia za Wypluffki (konewka-czajniczek,
// konewka-humbak, złota motyka-łopatka, sierp-księżyc), plecak, torebki nasion, worki nawozów, urządzenia (te same
// rysunki co na mapie — render/ground.js), gołębie piórko i trufla. Ten sam styl naklejek co rośliny (render/art/kit.js).
//
// Każda funkcja rysuje w KWADRACIE JEDNOSTKOWYM: (0, 0) — lewy górny róg, (1, 1) — prawy dolny; kontekst jest wcześniej
// przesunięty i przeskalowany (render/items.js robi to przy rysowaniu do małych płócien z pamięci).
import { LEVEL_COLORS, PREMIUM_TOOLS } from "../../data/items.js";
import { drawDevice } from "../ground.js";
import {
  INK,
  LINE,
  TAU,
  ell,
  fillStroke,
  leaf,
  poly,
  roundRect,
  shade,
  shadow,
  shine,
  stalk,
  star,
  stroke,
} from "./kit.js";
import { ORE_COLORS, RAINBOW as ORE_RAINBOW, crystalCluster, glowMushroom } from "./mine.js";
import { paintForestLoot } from "./forest.js";
import { paintStrawCoverIcon } from "./frost.js";
import { paintGrottoLoot } from "./grotto.js";
import { paintDungeonLoot } from "./dungeon.js";
import { paintWoodsLoot } from "./woods.js";
import { paintProduce } from "./plants.js";
import { paintDish, paintKitchenGear, paintStaple } from "./dishes.js";
import { paintLaundryGear, paintSpool } from "./laundry.js";
import { paintWool } from "./zagroda.js";

const WOOD = "#c98d5e";
const RAINBOW = Object.freeze(["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"]);
// Kolor gwiazdki jakości plonu (★★ — srebrna, ★★★ — złota).
export const QUALITY_COLORS = Object.freeze({ 2: "#c9d3e0", 3: "#f4c542" });

/** Kolor metalu narzędzia na poziomie `level` (0–4); tęczowy — gradient w poprzek ikony. */
export function metalFill(context, level) {
  const color = LEVEL_COLORS[Math.max(0, Math.min(LEVEL_COLORS.length - 1, level || 0))];
  if (color !== "rainbow") return color;
  const gradient = context.createLinearGradient(0.1, 0.1, 0.9, 0.9);
  RAINBOW.forEach((stop, index) => gradient.addColorStop(index / (RAINBOW.length - 1), stop));
  return gradient;
}

/** Kropla wody: (x, y) — środek okrągłej części, `r` — promień. */
export function waterDrop(context, x, y, r, fill = "#5cc8e8", lw = LINE * 0.8) {
  context.beginPath();
  context.moveTo(x, y - r * 1.7);
  context.lineTo(x + r * 0.87, y - r * 0.5);
  context.arc(x, y, r, -Math.PI / 6, Math.PI + Math.PI / 6, false);
  context.closePath();
  fillStroke(context, fill, lw);
}

/** Łuk-uchwyt (kontur, potem kolor) — rączka konewki, czajniczka, plecaka. */
function handleArc(context, x, y, r, from, to, color, width = 0.05) {
  context.lineCap = "round";
  for (const [style, lineWidth] of [
    [INK, width + LINE * 2],
    [color, width],
  ]) {
    context.beginPath();
    context.arc(x, y, r, from, to);
    context.strokeStyle = style;
    context.lineWidth = lineWidth;
    context.stroke();
  }
}

/** Błysk „premium” w lewym górnym rogu (narzędzia za Wypluffki). */
function sparkle(context, x = 0.15, y = 0.17, r = 0.08) {
  star(context, x, y, r, 4, 0.38, "#fff6e3", LINE * 0.7);
  star(context, x + 0.11, y + 0.1, r * 0.5, 4, 0.38, "#ffd43b", LINE * 0.5);
}

// ---------- Narzędzia ----------

// Konewka w kolorze poziomu (0–4).
function wateringCan(context, level) {
  const body = level ? metalFill(context, level) : "#4d9de0";
  const flat = typeof body === "string";
  shadow(context, 0.44, 0.88, 0.3, 0.05);
  handleArc(context, 0.4, 0.42, 0.17, Math.PI * 1.05, Math.PI * 1.95, flat ? shade(body, -0.1) : body);
  poly(
    context,
    [
      [0.6, 0.62],
      [0.84, 0.3],
      [0.9, 0.35],
      [0.66, 0.76],
    ],
    body,
  );
  ell(context, 0.88, 0.3, 0.06, 0.085, flat ? shade(body, 0.15) : body, LINE, -0.65);
  roundRect(context, 0.14, 0.4, 0.52, 0.46, 0.1, body);
  if (flat) roundRect(context, 0.14, 0.52, 0.52, 0.07, 0, shade(body, -0.15), 0);
  shine(context, 0.24, 0.66, 0.03, 0.12, 0, 0.7);
  waterDrop(context, 0.93, 0.52, 0.035);
}

// Motyka w kolorze poziomu.
function hoe(context, level) {
  stalk(
    context,
    [
      [0.22, 0.9],
      [0.66, 0.22],
    ],
    WOOD,
    0.07,
  );
  const head = metalFill(context, level);
  poly(
    context,
    [
      [0.54, 0.1],
      [0.9, 0.12],
      [0.84, 0.36],
      [0.58, 0.3],
    ],
    head,
  );
  ell(context, 0.64, 0.22, 0.06, 0.05, typeof head === "string" ? shade(head, -0.15) : head, LINE * 0.8);
  shine(context, 0.76, 0.18, 0.08, 0.02, 0, 0.6);
}

/**
 * Kilof (etap K6 — ulepszenia w Kuźni Kozy Bogny): drewniany trzonek po skosie i zakrzywione ostrze w kolorze metalu
 * poziomu (`metalFill`: stary kilof Wujka Romana — szary z plamkami rdzy, miedziany, srebrny, złoty, tęczowy),
 * obejma na styku z trzonkiem i odblask.
 */
function pickaxe(context, level) {
  stalk(
    context,
    [
      [0.26, 0.9],
      [0.6, 0.28],
    ],
    WOOD,
    0.07,
  );
  const head = metalFill(context, level);
  context.beginPath();
  context.moveTo(0.12, 0.52);
  context.quadraticCurveTo(0.48, 0.02, 0.94, 0.36);
  context.quadraticCurveTo(0.56, 0.22, 0.12, 0.52);
  context.closePath();
  fillStroke(context, head);
  ell(context, 0.58, 0.26, 0.07, 0.06, typeof head === "string" ? shade(head, -0.15) : head, LINE * 0.8);
  shine(context, 0.42, 0.19, 0.1, 0.02, -0.3, 0.6);
  if (!level)
    for (const [x, y] of [
      [0.28, 0.36],
      [0.78, 0.26],
    ])
      ell(context, x, y, 0.035, 0.022, "#b5713e", 0);
}

// Sierp w kolorze poziomu.
function sickle(context, level, blade = metalFill(context, level)) {
  stalk(
    context,
    [
      [0.24, 0.62],
      [0.36, 0.92],
    ],
    WOOD,
    0.09,
  );
  context.beginPath();
  context.arc(0.52, 0.46, 0.32, Math.PI * 0.86, Math.PI * 2.08, false);
  context.arc(0.56, 0.52, 0.22, Math.PI * 2.02, Math.PI * 0.96, true);
  context.closePath();
  fillStroke(context, blade);
  shine(context, 0.4, 0.22, 0.09, 0.025, -0.4, 0.6);
}

// Konewka-czajniczek (narzędzie za Wypluffki).
function teapot(context) {
  shadow(context, 0.46, 0.88, 0.3, 0.05);
  handleArc(context, 0.2, 0.6, 0.12, Math.PI * 0.55, Math.PI * 1.45, "#ff8fb1");
  poly(
    context,
    [
      [0.64, 0.6],
      [0.88, 0.36],
      [0.92, 0.4],
      [0.7, 0.74],
    ],
    "#ffb3c7",
  );
  ell(context, 0.46, 0.62, 0.28, 0.24, "#ffb3c7");
  for (const [x, y] of [
    [0.36, 0.56],
    [0.52, 0.7],
    [0.58, 0.52],
    [0.4, 0.74],
  ])
    ell(context, x, y, 0.03, 0.03, "#ffffff", 0);
  ell(context, 0.46, 0.38, 0.16, 0.06, "#ff8fb1");
  ell(context, 0.46, 0.31, 0.045, 0.045, "#f4c542");
  shine(context, 0.32, 0.6, 0.03, 0.08, 0.3, 0.7);
  waterDrop(context, 0.93, 0.54, 0.035);
}

// Konewka-humbak (narzędzie za Wypluffki).
function whaleCan(context) {
  shadow(context, 0.48, 0.88, 0.32, 0.05);
  // Fontanna z grzbietu.
  for (const side of [-1, 1])
    stroke(
      context,
      [
        [0.5, 0.36],
        [0.5 + side * 0.1, 0.12],
        [0.5 + side * 0.2, 0.22],
      ],
      "#5cc8e8",
      0.045,
    );
  poly(
    context,
    [
      [0.2, 0.6],
      [0.04, 0.44],
      [0.08, 0.7],
    ],
    "#4d9de0",
  );
  ell(context, 0.5, 0.62, 0.34, 0.24, "#4d9de0");
  ell(context, 0.54, 0.74, 0.24, 0.1, "#dff5fb", 0);
  for (const x of [0.42, 0.52, 0.62])
    stroke(
      context,
      [
        [x, 0.7],
        [x + 0.02, 0.8],
      ],
      "#9fcfe8",
      0.02,
    );
  ell(context, 0.7, 0.58, 0.045, 0.045, "#ffffff", LINE * 0.6);
  ell(context, 0.7, 0.59, 0.025, 0.028, INK, 0);
  shine(context, 0.4, 0.48, 0.08, 0.03, -0.3, 0.6);
}

// Złota motyka-łopatka (narzędzie za Wypluffki).
function trowel(context) {
  stalk(
    context,
    [
      [0.24, 0.9],
      [0.5, 0.5],
    ],
    "#e8465a",
    0.09,
  );
  context.beginPath();
  context.moveTo(0.5, 0.52);
  context.quadraticCurveTo(0.36, 0.3, 0.6, 0.12);
  context.quadraticCurveTo(0.9, 0.08, 0.86, 0.36);
  context.quadraticCurveTo(0.74, 0.56, 0.5, 0.52);
  context.closePath();
  fillStroke(context, "#f4c542");
  stroke(
    context,
    [
      [0.56, 0.44],
      [0.76, 0.22],
    ],
    "#ffe58a",
    0.03,
  );
  ell(context, 0.5, 0.52, 0.05, 0.05, "#d9a520", LINE * 0.8);
}

// Sierp-księżyc (narzędzie za Wypluffki).
function moonSickle(context) {
  sickle(context, 0, "#ffe58a");
  // Śpiąca buzia księżyca.
  context.beginPath();
  context.arc(0.32, 0.34, 0.035, 0.2, Math.PI - 0.2);
  context.lineWidth = 0.022;
  context.strokeStyle = INK;
  context.stroke();
  ell(context, 0.3, 0.42, 0.035, 0.022, "rgba(255, 143, 177, 0.7)", 0);
  star(context, 0.86, 0.78, 0.06, 5, 0.45, "#ffd43b", LINE * 0.6);
}

/**
 * Ikona narzędzia z paska: `tool` (konewka / motyka / sierp; kilof — arkusz Kuźni, etap K6), poziom 0–4, `premiumId` — narzędzie za Wypluffki
 * (PREMIUM_TOOLS) — wtedy jego własny rysunek z błyskiem.
 */
export function paintToolIcon(context, tool, level = 0, premiumId = null) {
  if (premiumId && PREMIUM_TOOLS[premiumId]) {
    if (premiumId === "konewka-czajniczek") teapot(context);
    else if (premiumId === "konewka-humbak") whaleCan(context);
    else if (premiumId === "motyka-zlota") trowel(context);
    else moonSickle(context);
    sparkle(context);
    return true;
  }
  if (tool === "konewka") wateringCan(context, level);
  else if (tool === "motyka") hoe(context, level);
  else if (tool === "sierp") sickle(context, level);
  else if (tool === "kilof") pickaxe(context, level);
  else return false;
  return true;
}

/** Plecak (przycisk na pasku): pomarańczowy, z klapą, sprzączką i kieszonką. `warn` — "prawie" / "pelny". */
export function paintBagIcon(context, warn = "ok") {
  shadow(context, 0.5, 0.9, 0.3, 0.05);
  handleArc(context, 0.5, 0.26, 0.1, Math.PI, TAU, "#e07a2c", 0.04);
  roundRect(context, 0.18, 0.24, 0.64, 0.64, 0.16, "#ff9d4d");
  roundRect(context, 0.18, 0.24, 0.64, 0.28, 0.14, "#f08a3a");
  roundRect(context, 0.44, 0.44, 0.12, 0.1, 0.03, "#f4c542", LINE * 0.8);
  roundRect(context, 0.3, 0.6, 0.4, 0.2, 0.06, "#f4c542");
  shine(context, 0.28, 0.36, 0.03, 0.06, 0, 0.6);
  if (warn === "pelny") {
    // Wystające plony — plecak „pęka w szwach”.
    ell(context, 0.32, 0.22, 0.08, 0.07, "#e8465a", LINE * 0.8);
    ell(context, 0.68, 0.2, 0.07, 0.08, "#ff9d4d", LINE * 0.8);
    leaf(context, 0.5, 0.24, 0.14, 0.05, 0.1, "#7cc96a", { vein: false, lw: LINE * 0.8 });
  }
}

// ---------- Przedmioty ----------

/** Torebka nasion: papierowa koperta z ząbkowaną klapką w kolorze rośliny; okienko na rysunek plonu (0,5; 0,58). */
export function paintSeedPacket(context, color = "#7cc96a") {
  shadow(context, 0.5, 0.92, 0.3, 0.04);
  roundRect(context, 0.18, 0.12, 0.64, 0.8, 0.06, "#fff6e3");
  poly(
    context,
    [
      [0.18, 0.12],
      [0.82, 0.12],
      [0.82, 0.28],
      [0.74, 0.24],
      [0.66, 0.28],
      [0.58, 0.24],
      [0.5, 0.28],
      [0.42, 0.24],
      [0.34, 0.28],
      [0.26, 0.24],
      [0.18, 0.28],
    ],
    color,
    LINE * 0.9,
  );
  roundRect(context, 0.18, 0.8, 0.64, 0.12, 0.05, shade(color, 0.45), 0);
  for (const x of [0.32, 0.44, 0.56, 0.68]) ell(context, x, 0.86, 0.025, 0.018, "#b07a52", 0);
}

/** Gwiazdka jakości plonu (★★ / ★★★) w prawym górnym rogu. */
export function paintQualityBadge(context, quality) {
  const color = QUALITY_COLORS[quality];
  if (!color) return;
  star(context, 0.82, 0.18, 0.15, 5, 0.46, color, LINE * 0.8);
  if (quality === 3) star(context, 0.68, 0.1, 0.07, 5, 0.46, color, LINE * 0.6);
}

const SACKS = Object.freeze({
  kompost: { body: "#a0683f", label: "#f0d9b5" },
  ziemia: { body: "#b07a52", label: "#dff5fb" },
  jakosc: { body: "#e8dcc4", label: "#ffffff" },
  zloty: { body: "#f4c542", label: "#fff6e3" },
  wypluffkowy: { body: "#b48ce0", label: "#fff6e3" },
  teczowy: { body: "#fff6e3", label: "#ffffff" },
});

/** Worek nawozu z etykietą: kompost — listek, ziemia — kropla, jakości — gwiazdka, tęczowy — paski tęczy. */
export function paintFertilizer(context, id) {
  const look = SACKS[id] || SACKS.kompost;
  shadow(context, 0.5, 0.92, 0.3, 0.05);
  context.beginPath();
  context.moveTo(0.36, 0.3);
  context.quadraticCurveTo(0.14, 0.5, 0.18, 0.78);
  context.quadraticCurveTo(0.2, 0.92, 0.5, 0.92);
  context.quadraticCurveTo(0.8, 0.92, 0.82, 0.78);
  context.quadraticCurveTo(0.86, 0.5, 0.64, 0.3);
  context.closePath();
  fillStroke(context, look.body);
  if (id === "teczowy") {
    context.save();
    context.clip();
    RAINBOW.forEach((color, index) => {
      context.fillStyle = color;
      context.fillRect(0.1, 0.42 + index * 0.1, 0.8, 0.05);
    });
    context.restore();
  }
  poly(
    context,
    [
      [0.36, 0.3],
      [0.28, 0.14],
      [0.41, 0.22],
      [0.5, 0.1],
      [0.59, 0.22],
      [0.72, 0.14],
      [0.64, 0.3],
    ],
    shade(look.body, -0.08),
    LINE * 0.9,
  );
  roundRect(context, 0.33, 0.27, 0.34, 0.06, 0.03, "#e8465a", LINE * 0.8);
  ell(context, 0.5, 0.62, 0.17, 0.15, look.label);
  if (id === "kompost") leaf(context, 0.46, 0.72, 0.2, 0.08, 0.6, "#7cc96a", { lw: LINE * 0.8 });
  else if (id === "ziemia") waterDrop(context, 0.5, 0.66, 0.065, "#4d9de0");
  else if (id === "jakosc") star(context, 0.5, 0.62, 0.11, 5, 0.46, "#c9d3e0", LINE * 0.8);
  else if (id === "zloty") star(context, 0.5, 0.62, 0.11, 5, 0.46, "#f4c542", LINE * 0.8);
  else if (id === "wypluffkowy") star(context, 0.5, 0.62, 0.11, 5, 0.46, "#ff8fb1", LINE * 0.8);
  else star(context, 0.5, 0.62, 0.11, 5, 0.46, "#ffd43b", LINE * 0.8);
  shine(context, 0.28, 0.62, 0.03, 0.1, 0.2, 0.5);
}

/** Gołębie piórko: szaroliliowa lotka z dutką. */
export function paintFeather(context) {
  shadow(context, 0.5, 0.9, 0.24, 0.04);
  leaf(context, 0.3, 0.84, 0.74, 0.2, 0.55, "#b9b3d6", { vein: false });
  stroke(
    context,
    [
      [0.26, 0.9],
      [0.5, 0.56],
      [0.84, 0.26],
    ],
    "#f5f2fb",
    0.025,
  );
  for (const t of [0.35, 0.5, 0.65])
    stroke(
      context,
      [
        [0.26 + t * 0.58, 0.9 - t * 0.64],
        [0.32 + t * 0.58, 0.86 - t * 0.5],
      ],
      "#9a93bd",
      0.018,
    );
}

/** Trufla: ciemna, guzowata bulwa z jaśniejszymi plamkami i listkiem. */
export function paintTruffle(context) {
  shadow(context, 0.5, 0.88, 0.3, 0.05);
  ell(context, 0.5, 0.6, 0.3, 0.26, "#5a3d2b");
  for (const [x, y, r] of [
    [0.34, 0.46, 0.08],
    [0.62, 0.42, 0.09],
    [0.72, 0.62, 0.07],
  ])
    ell(context, x, y, r, r * 0.9, "#5a3d2b", LINE * 0.8);
  for (const [x, y] of [
    [0.42, 0.62],
    [0.56, 0.7],
    [0.6, 0.52],
    [0.38, 0.74],
  ])
    ell(context, x, y, 0.025, 0.02, "#8a6a52", 0);
  leaf(context, 0.62, 0.38, 0.22, 0.07, 0.7, "#7cc96a", { lw: LINE * 0.8 });
  shine(context, 0.38, 0.52, 0.05, 0.03, -0.4, 0.35);
}

/**
 * Słoik miodu z kramu Borsuka Bazylego (etap P5b-1): szklany słoik z bursztynowym miodem, biała pokrywka w czerwoną
 * kratkę przewiązana sznurkiem, etykietka z pszczółką i kropla miodu na brzegu.
 */
export function paintHoney(context) {
  shadow(context, 0.5, 0.9, 0.28, 0.05);
  roundRect(context, 0.27, 0.34, 0.46, 0.54, 0.12, "#f4a52a");
  roundRect(context, 0.31, 0.4, 0.13, 0.4, 0.06, "#ffc95c", 0);
  // Pokrywka w kratkę i sznurek.
  roundRect(context, 0.23, 0.22, 0.54, 0.16, 0.06, "#ffffff");
  context.strokeStyle = "#e8465a";
  context.lineWidth = 0.025;
  context.beginPath();
  for (const x of [0.33, 0.43, 0.53, 0.63]) {
    context.moveTo(x, 0.235);
    context.lineTo(x, 0.365);
  }
  context.moveTo(0.24, 0.3);
  context.lineTo(0.76, 0.3);
  context.stroke();
  roundRect(context, 0.25, 0.36, 0.5, 0.04, 0.02, "#c98d5e", LINE * 0.6);
  // Etykietka z pszczółką.
  roundRect(context, 0.36, 0.54, 0.28, 0.2, 0.05, "#fff6e3", LINE * 0.7);
  ell(context, 0.5, 0.64, 0.06, 0.045, "#f4c542", LINE * 0.6);
  ell(context, 0.5, 0.64, 0.014, 0.045, INK, 0);
  for (const side of [-1, 1]) ell(context, 0.5 + side * 0.035, 0.6, 0.03, 0.02, "#ffffff", LINE * 0.4);
  // Kropla miodu.
  ell(context, 0.72, 0.44, 0.035, 0.05, "#f4a52a", LINE * 0.6);
  shine(context, 0.35, 0.46, 0.03, 0.07, 0, 0.75);
}

/** Urządzenie z plecaka (zraszacz / strach) — ten sam rysunek co na mapie, zmniejszony do kwadratu ikony. */
export function paintDeviceIcon(context, key) {
  context.save();
  if (key === "strach:5") {
    // Leszy z porożem jest wyższy niż inne strachy.
    context.translate(0.16, 0.29);
    context.scale(0.68, 0.68);
  } else if (String(key).startsWith("strach")) {
    context.translate(0.14, 0.18);
    context.scale(0.72, 0.72);
  } else {
    context.translate(0.06, 0.14);
    context.scale(0.88, 0.88);
  }
  // Czas 1 — strachy z oczami mają je otwarte (mrugają przy czasie bliskim 0).
  drawDevice(context, 0, 0, key, 1);
  context.restore();
}

/**
 * Ikona przedmiotu z rysunkiem „czystym” (bez obrazka rośliny z pamięci): plon rośliny z rysunkiem F3 (z gwiazdką
 * jakości), torebka nasion z rysunkiem plonu, nawóz, urządzenie, piórko, trufla. → false, gdy przedmiot potrzebuje
 * obrazka rośliny (render/items.js dorysuje go z painter-a roślin).
 */
/**
 * Łupy z kopalni (Analiza 9, rozdz. 7.4; etap K2): rudy — kupka błyszczących grudek w kolorze rudy (tęczowa —
 * gradient), kryształy — kępa kryształów, grzyby — świecący grzybek, złoty pyłek — woreczek z iskierkami,
 * skamieniałość — kamień z odciskiem (bursztynowe — kropla bursztynu); łupy Ciemnego Lasu (K5b) — `paintForestLoot`,
 * górskie zioła z Górskiej Groty — `paintGrottoLoot`, zamkowe skarby z Lochów — `paintDungeonLoot`, runo Lasu za farmą
 * (Analiza 13) — `paintWoodsLoot`.
 */
export function paintMineLoot(context, info) {
  // Łupy Ciemnego Lasu (K5b): grzyby leśne, szyszka, żołądź, piórko sójki — render/art/forest.js.
  if (paintForestLoot(context, info.key)) return true;
  // Górskie zioła z Górskiej Groty (K5b): szarotka, arnika, macierzanka — render/art/grotto.js.
  if (paintGrottoLoot(context, info.key)) return true;
  // Zamkowe skarby z Lochów (K5b): dawna moneta, srebrny kielich, tarcza z herbem — render/art/dungeon.js.
  if (paintDungeonLoot(context, info.key)) return true;
  // Runo Lasu za farmą (Analiza 13, L2): czosnek niedźwiedzi, smardz, poziomki, jagody… — render/art/woods.js.
  if (paintWoodsLoot(context, info.key)) return true;
  const [kind, id] = String(info.key).split(":");
  if (kind === "ruda") {
    const color = ORE_COLORS[id] || "#c9c3d3";
    const fill =
      color === "rainbow"
        ? (() => {
            const gradient = context.createLinearGradient(0.15, 0.3, 0.85, 0.85);
            ORE_RAINBOW.forEach((stop, index) => gradient.addColorStop(index / (ORE_RAINBOW.length - 1), stop));
            return gradient;
          })()
        : color;
    shadow(context, 0.5, 0.84, 0.36, 0.06);
    for (const [x, y, r] of [
      [0.34, 0.68, 0.17],
      [0.64, 0.7, 0.16],
      [0.5, 0.48, 0.18],
    ]) {
      poly(
        context,
        [
          [x - r, y + r * 0.5],
          [x - r * 0.7, y - r * 0.6],
          [x + r * 0.3, y - r],
          [x + r, y - r * 0.1],
          [x + r * 0.6, y + r * 0.7],
        ],
        fill,
        LINE * 0.9,
      );
      ell(context, x - r * 0.3, y - r * 0.45, r * 0.25, r * 0.14, "rgba(255,255,255,0.85)", 0);
    }
    return true;
  }
  if (kind === "krysztal") {
    shadow(context, 0.5, 0.86, 0.3, 0.05);
    crystalCluster(context, 0.5, 0.86, 0.72, id);
    return true;
  }
  if (kind === "grzyb") {
    const caps = { "kurka-lampka": "#ffb347", "boczniak-swietlik": "#bfe6ff", podgrzybek: "#a8743f" };
    glowMushroom(context, 0.5, 0.88, 0.7, caps[id] || "#ffb86b");
    return true;
  }
  if (kind === "pylek") {
    roundRect(context, 0.26, 0.38, 0.48, 0.48, 0.18, "#f4c542");
    poly(
      context,
      [
        [0.3, 0.4],
        [0.5, 0.28],
        [0.7, 0.4],
      ],
      "#e8b030",
      LINE * 0.8,
    );
    stroke(
      context,
      [
        [0.32, 0.42],
        [0.68, 0.42],
      ],
      "#a8743f",
      0.04,
    );
    for (const [x, y, r] of [
      [0.2, 0.25, 0.07],
      [0.8, 0.3, 0.06],
      [0.82, 0.7, 0.05],
    ])
      star(context, x, y, r, 4, 0.4, "#fff6c4", LINE * 0.5);
    return true;
  }
  if (kind === "skamienialosc") {
    if (/bursztyn/.test(id)) {
      ell(context, 0.5, 0.56, 0.32, 0.3, "#f4b942");
      ell(context, 0.5, 0.58, 0.14, 0.1, "rgba(95,61,38,0.6)", 0);
      shine(context, 0.38, 0.42, 0.08, 0.05);
    } else {
      ell(context, 0.5, 0.56, 0.36, 0.3, "#c4b59f");
      context.beginPath();
      for (let index = 0; index < 40; index += 1) {
        const angle = index * 0.35;
        const r = 0.02 + index * 0.006;
        context.lineTo(0.5 + Math.cos(angle) * r, 0.56 + Math.sin(angle) * r * 0.85);
      }
      context.lineWidth = LINE * 0.8;
      context.strokeStyle = INK;
      context.stroke();
    }
    return true;
  }
  return false;
}

// Ikona rzeczy z `itemInfo` (łup z kopalni, plon z odznaką jakości, nasiona, nawóz, urządzenie, danie…); brak rysunku —
// false.
export function paintItemIcon(context, info) {
  if (info.mine || info.kind === "skamienialosc") return paintMineLoot(context, info);
  if (info.kind === "plon") {
    if (!paintProduce(context, info.id, 0.5, 0.54, 0.95)) return false;
    paintQualityBadge(context, info.quality);
    return true;
  }
  if (info.kind === "nasiona") {
    // Roślinka-zwierzątko (etap 4, Z1): sadzonka — młoda roślinka z painter-a roślin (render/items.js), bez torebki.
    if (info.plant?.category === "zagroda") return false;
    paintSeedPacket(context, info.plant?.look?.color);
    return paintProduce(context, info.id, 0.5, 0.56, 0.5);
  }
  if (info.kind === "danie") {
    if (!paintDish(context, info.id)) return false;
    paintQualityBadge(context, info.quality);
    return true;
  }
  if (info.kind === "kuchnia") return paintStaple(context, info.id);
  // Urządzenia: kuchnia (etap 4, KU3) i pralnia (PR5) — ikony ulepszeń w sklepach i w Kuźni.
  if (info.kind === "sprzet") return paintKitchenGear(context, info.id) || paintLaundryGear(context, info.id);
  if (info.kind === "nawoz") paintFertilizer(context, info.id);
  else if (info.kind === "zraszacz" || info.kind === "strach") paintDeviceIcon(context, info.key);
  else if (info.kind === "piorko") paintFeather(context);
  else if (info.kind === "trufla") paintTruffle(context);
  else if (info.kind === "miod") paintHoney(context);
  else if (info.kind === "welna") paintWool(context);
  else if (info.kind === "nici") paintSpool(context);
  // Mrozy (Analiza 14, M1): Słomiany kapturek.
  else if (info.kind === "okrycie") paintStrawCoverIcon(context);
  else return false;
  return true;
}
