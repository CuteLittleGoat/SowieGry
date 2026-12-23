// Sowia Farma — rysunki wnętrz domu, szklarni i (od etapu 4, PR3) Pralni pod Bąbelkiem (Analiza 8, rozdz. 7, 8.6,
// 9.2, 13.4–13.6; etap F4, styl grafik F3: zaokrąglone pastelowe kształty z ciemnym konturem #3b2f4a i połyskiem —
// render/art/kit.js). Sceny: data/scenes.js.
// `drawInterior` rysuje wszystko, co stoi w miejscu (ściany z tapetą, okna z widokiem na dzisiejszą pogodę, parapety,
// półki, podłogi, meble, drzwi, staw) — raz do płótna z pamięci (render/world.js, „podłoże z pamięci”); `drawSlot`
// rysuje w klatce to, co zmienia się z zapisem (pusta doniczka, kropelka „podlana”, donica palmiarni, liść w stawie).
// Jednostki świata: 1 = kafelek.
import { SEASON_DAYS, calendarOf } from "../config.js";
import { itemInfo } from "../data/items.js";
import { FOSSIL_IDS } from "../data/mine.js";
import { ROOM_W } from "../data/scenes.js";
import {
  INK,
  LINE,
  TAU,
  beak,
  ell,
  eye,
  fillStroke,
  hash,
  leaf,
  poly,
  roundRect,
  roundRectPath,
  shade,
  shadow,
  shine,
  star,
  stroke,
} from "./art/kit.js";
import { cloud } from "./art/plants.js";
import { GROUND_LINE, paintPot } from "./crops.js";
import { COLORS, drawObject, drop } from "./ground.js";
import {
  cloudHammock,
  crystalLamp,
  floorPattern,
  globe,
  honeyJars,
  lightString,
  minerLamp,
  musicBox,
  rugPattern,
  wallClock,
  wallpaperPattern,
} from "./art/decor.js";
import { paintMineLoot } from "./art/items.js";
import { mothLamp } from "./art/moths.js";
import { sowieDrzewko } from "./art/tree.js";
import { paintKitchenGear } from "./art/dishes.js";
import {
  LAUNDRY_COLORS,
  bubble,
  drawIroningBoard,
  drawLinePosts,
  drawMangle,
  drawPatioWall,
  drawSewingMachine,
} from "./art/laundry.js";
import {
  CLINIC_COLORS,
  drawClinicSign,
  drawDiploma,
  drawReception,
  drawStation,
  drawWaitingBench,
} from "./art/clinic.js";
import { treeView } from "../sim/tree.js";

// Linia, na której stoją doniczki (parapet, półka, podstawka) — w kafelku miejsca, tak jak linia ziemi rośliny
// w render/crops.js (`draw`: 0,8 wysokości kafelka). Dzięki temu doniczka stoi dnem dokładnie na desce (uwaga D1a).
export const SILL_TOP = GROUND_LINE;

export const WALLPAPERS = Object.freeze({
  brak: "#f6e7c8",
  "tapeta:kwiatki": "#fbe3ea",
  "tapeta:paski": "#e4f0da",
  "tapeta:gwiazdki": "#e2e6f7",
  // F13: z wypraw (skrzynia-zagadka) i z Sowiego Butiku.
  "tapeta:krysztalki": "#e8f4fb",
  "tapeta:galaktyka": "#2e3366",
  // P5b-2: od Sowy-podróżniczki Aurory — morze na mapie świata.
  "tapeta:mapa": "#cfe9f7",
});
const WOOD = "#d9a86c";
const WOOD_DARK = "#b07a47";
const SKY = Object.freeze({
  slonce: "#bfe8fb",
  upal: "#ffe3a3",
  tecza: "#c7ecfb",
  pochmurno: "#d5dde6",
  wiatr: "#cfe6f2",
  mgla: "#e6e6ea",
  deszcz: "#a9b8c8",
  burza: "#8f9bb0",
  snieg: "#e8eef5",
});

// ---------- Widok za oknem i ikony pogody ----------

/** Widok za szybą: niebo w kolorze dzisiejszej pogody, wzgórza, krople albo płatki śniegu (bez ruchu — z pamięci). */
function outsideView(context, x, y, w, h, weather) {
  context.save();
  context.beginPath();
  context.rect(x, y, w, h);
  context.clip();
  context.fillStyle = SKY[weather] || SKY.slonce;
  context.fillRect(x, y, w, h);
  if (weather === "slonce" || weather === "upal" || weather === "tecza")
    ell(
      context,
      x + w * 0.78,
      y + h * 0.28,
      h * 0.14,
      h * 0.14,
      weather === "upal" ? "#ffb547" : "#ffe27a",
      LINE * 0.7,
    );
  if (weather === "tecza") {
    ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7"].forEach((color, at) => {
      context.beginPath();
      context.arc(x + w * 0.45, y + h * 0.95, h * (0.7 - at * 0.08), Math.PI, TAU);
      context.lineWidth = h * 0.07;
      context.strokeStyle = color;
      context.stroke();
    });
  }
  if (["pochmurno", "deszcz", "burza", "snieg", "wiatr"].includes(weather))
    cloud(
      context,
      [
        [x + w * 0.3, y + h * 0.3, h * 0.14],
        [x + w * 0.42, y + h * 0.24, h * 0.17],
        [x + w * 0.55, y + h * 0.3, h * 0.13],
      ],
      "#ffffff",
      LINE * 0.6,
    );
  // Wzgórza i las w oddali.
  context.fillStyle = "#8fd27a";
  context.beginPath();
  context.ellipse(x + w * 0.25, y + h * 1.05, w * 0.5, h * 0.35, 0, 0, TAU);
  context.ellipse(x + w * 0.85, y + h * 1.1, w * 0.45, h * 0.4, 0, 0, TAU);
  context.fill();
  if (weather === "deszcz" || weather === "burza") {
    context.strokeStyle = "rgba(255, 255, 255, 0.8)";
    context.lineWidth = 0.025;
    context.beginPath();
    for (let index = 0; index < 14; index += 1) {
      const px = x + hash(index, 3, 51) * w;
      const py = y + hash(index, 4, 52) * h;
      context.moveTo(px, py);
      context.lineTo(px - 0.05, py + 0.18);
    }
    context.stroke();
  }
  if (weather === "snieg") {
    context.fillStyle = "#ffffff";
    for (let index = 0; index < 16; index += 1) {
      context.beginPath();
      context.arc(x + hash(index, 5, 53) * w, y + hash(index, 6, 54) * h, 0.035, 0, TAU);
      context.fill();
    }
  }
  if (weather === "mgla") {
    context.fillStyle = "rgba(255, 255, 255, 0.55)";
    context.fillRect(x, y, w, h);
  }
  context.restore();
}

/** Mała ikona pogody (ekran telewizora): słońce, chmura, deszcz, burza, śnieg, mgła, wiatr, upał, tęcza. */
export function weatherIcon(context, weather, x, y, r) {
  const sunny = weather === "slonce" || weather === "upal" || weather === "tecza";
  if (sunny) {
    const color = weather === "upal" ? "#ff9d4d" : "#f4c542";
    for (let index = 0; index < 8; index += 1) {
      const a = (index / 8) * TAU;
      stroke(
        context,
        [
          [x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75],
          [x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05],
        ],
        color,
        r * 0.16,
      );
    }
    ell(context, x, y, r * 0.55, r * 0.55, color, LINE * 0.6);
    if (weather === "tecza")
      ["#ff6b6b", "#69db7c", "#4dabf7"].forEach((color, at) => {
        context.beginPath();
        context.arc(x - r * 0.3, y + r * 0.9, r * (0.9 - at * 0.2), Math.PI, TAU);
        context.lineWidth = r * 0.15;
        context.strokeStyle = color;
        context.stroke();
      });
    return;
  }
  if (weather === "mgla") {
    for (let row = 0; row < 3; row += 1)
      stroke(
        context,
        [
          [x - r, y - r * 0.4 + row * r * 0.45],
          [x + r, y - r * 0.4 + row * r * 0.45],
        ],
        "#ffffff",
        r * 0.18,
      );
    return;
  }
  if (weather === "wiatr") {
    for (let row = 0; row < 2; row += 1) {
      context.beginPath();
      context.moveTo(x - r, y - r * 0.2 + row * r * 0.6);
      context.quadraticCurveTo(x + r * 0.4, y - r * 0.6 + row * r * 0.6, x + r * 0.7, y - r * 0.1 + row * r * 0.6);
      context.lineWidth = r * 0.17;
      context.strokeStyle = "#ffffff";
      context.lineCap = "round";
      context.stroke();
    }
    return;
  }
  cloud(
    context,
    [
      [x - r * 0.45, y + r * 0.05, r * 0.42],
      [x + r * 0.1, y - r * 0.2, r * 0.55],
      [x + r * 0.6, y + r * 0.1, r * 0.38],
    ],
    "#ffffff",
    LINE * 0.6,
  );
  if (weather === "deszcz" || weather === "burza")
    for (const dx of [-0.4, 0.1, 0.55])
      stroke(
        context,
        [
          [x + dx * r, y + r * 0.6],
          [x + dx * r - r * 0.12, y + r * 1.0],
        ],
        "#5cc8e8",
        r * 0.15,
      );
  if (weather === "burza")
    poly(
      context,
      [
        [x + r * 0.1, y + r * 0.35],
        [x - r * 0.15, y + r * 0.85],
        [x + r * 0.08, y + r * 0.8],
        [x - r * 0.05, y + r * 1.2],
        [x + r * 0.35, y + r * 0.65],
        [x + r * 0.12, y + r * 0.7],
      ],
      "#f4c542",
      LINE * 0.5,
    );
  if (weather === "snieg")
    for (const dx of [-0.4, 0.15, 0.6]) ell(context, x + dx * r, y + r * 0.85, r * 0.1, r * 0.1, "#ffffff", LINE * 0.4);
}

// ---------- Ściany, okna, parapety, podłogi ----------

// Tapeta tylnej ściany z Gniazdka (kolor i wzór).
function wallpaper(context, x, w, h, decor) {
  const base = WALLPAPERS[decor] || WALLPAPERS.brak;
  context.fillStyle = base;
  context.fillRect(x, 0, w, h);
  if (wallpaperPattern(context, decor, x, w, h)) {
    // Tapety F13 (render/art/decor.js).
  } else if (decor === "tapeta:paski") {
    context.fillStyle = shade(base, -0.06);
    for (let sx = x; sx < x + w; sx += 0.5) context.fillRect(sx, 0, 0.22, h);
  } else if (decor === "tapeta:kwiatki" || decor === "tapeta:gwiazdki") {
    for (let row = 0; row < h * 2; row += 1)
      for (let column = 0; column < w * 2; column += 1) {
        const px = x + column * 0.5 + (row % 2 ? 0.25 : 0) + 0.12;
        const py = row * 0.5 + 0.2;
        if (decor === "tapeta:kwiatki") {
          context.fillStyle = "#ff9fb2";
          for (let petal = 0; petal < 4; petal += 1) {
            const a = (petal / 4) * TAU;
            context.beginPath();
            context.arc(px + Math.cos(a) * 0.04, py + Math.sin(a) * 0.04, 0.03, 0, TAU);
            context.fill();
          }
        } else {
          context.fillStyle = "#f4c542";
          context.beginPath();
          for (let index = 0; index < 10; index += 1) {
            const a = -Math.PI / 2 + (index * Math.PI) / 5;
            const r = index % 2 ? 0.025 : 0.06;
            context.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
          }
          context.closePath();
          context.fill();
        }
      }
  } else {
    // Bez tapety: delikatne deski boazerii.
    context.strokeStyle = shade(base, -0.05);
    context.lineWidth = 0.02;
    context.beginPath();
    for (let sx = x + 0.5; sx < x + w; sx += 0.5) {
      context.moveTo(sx, 0);
      context.lineTo(sx, h);
    }
    context.stroke();
  }
}

// Podłoga z desek.
function woodFloor(context, x, y, w, h) {
  context.fillStyle = WOOD;
  context.fillRect(x, y, w, h);
  context.strokeStyle = shade(WOOD, -0.12);
  context.lineWidth = 0.025;
  context.beginPath();
  for (let row = 0; row < h * 2; row += 1) {
    const py = y + row * 0.5;
    context.moveTo(x, py);
    context.lineTo(x + w, py);
    const offset = row % 2 ? 0.7 : 0.2;
    for (let px = x + offset; px < x + w; px += 1.4) {
      context.moveTo(px, py);
      context.lineTo(px, py + 0.5);
    }
  }
  context.stroke();
}

// Podłoga z płytek w kratkę (dwa kolory).
function tileFloor(context, x, y, w, h, light, dark) {
  for (let row = 0; row < h * 2; row += 1)
    for (let column = 0; column < w * 2; column += 1) {
      context.fillStyle = (row + column) % 2 ? light : dark;
      context.fillRect(x + column * 0.5, y + row * 0.5, 0.5, 0.5);
    }
}

// Kamienna posadzka.
function stoneFloor(context, x, y, w, h, color = "#e9e2d5") {
  context.fillStyle = color;
  context.fillRect(x, y, w, h);
  context.strokeStyle = shade(color, -0.1);
  context.lineWidth = 0.03;
  context.beginPath();
  for (let row = 0; row <= h; row += 1) {
    context.moveTo(x, y + row);
    context.lineTo(x + w, y + row);
  }
  for (let row = 0; row < h; row += 1)
    for (let column = 0; column <= w; column += 1) {
      const px = x + column + (row % 2 ? 0.5 : 0);
      if (px > x + w) continue;
      context.moveTo(px, y + row);
      context.lineTo(px, y + row + 1);
    }
  context.stroke();
}

/** Okno z zasłonkami i widokiem na dzisiejszą pogodę; dolna krawędź szyby tuż nad deską parapetu. */
function windowFrame(context, x, y, w, h, weather, { curtains = true, panes = 2 } = {}) {
  roundRect(context, x - 0.08, y - 0.08, w + 0.16, h + 0.16, 0.1, WOOD, LINE);
  outsideView(context, x, y, w, h, weather);
  context.strokeStyle = "#ffffff";
  context.lineWidth = 0.07;
  context.beginPath();
  for (let pane = 1; pane < panes; pane += 1) {
    context.moveTo(x + (w * pane) / panes, y);
    context.lineTo(x + (w * pane) / panes, y + h);
  }
  context.moveTo(x, y + h * 0.45);
  context.lineTo(x + w, y + h * 0.45);
  context.stroke();
  shine(context, x + w * 0.18, y + h * 0.25, w * 0.05, h * 0.18, 0.4, 0.5);
  roundRect(context, x, y, w, h, 0.06, null, LINE);
  if (curtains)
    for (const side of [-1, 1]) {
      const cx = side < 0 ? x - 0.05 : x + w + 0.05;
      context.beginPath();
      context.moveTo(cx - 0.18, y - 0.12);
      context.lineTo(cx + 0.18, y - 0.12);
      context.quadraticCurveTo(cx + side * -0.05, y + h * 0.5, cx + side * 0.12, y + h);
      context.lineTo(cx - side * 0.2, y + h);
      context.quadraticCurveTo(cx - side * 0.25, y + h * 0.5, cx - 0.18, y - 0.12);
      context.closePath();
      fillStroke(context, "#ff9fb2", LINE * 0.8);
    }
}

/** Deska parapetu albo półki: górna krawędź na `top` (tam stają doniczki). */
function board(context, x0, x1, top, color = WOOD) {
  roundRect(context, x0, top, x1 - x0, 0.14, 0.05, color, LINE);
  context.fillStyle = shade(color, 0.25);
  context.fillRect(x0 + 0.05, top + 0.02, x1 - x0 - 0.1, 0.03);
  // Wsporniki pod deską.
  for (const bx of [x0 + 0.25, x1 - 0.25])
    roundRect(context, bx - 0.05, top + 0.12, 0.1, 0.18, 0.03, shade(color, -0.15), LINE * 0.7);
}

// Drewniany słupek.
function pillar(context, x, top, bottom) {
  roundRect(context, x - 0.09, top, 0.18, bottom - top, 0.04, WOOD_DARK, LINE);
}

// ---------- Meble (obiekty sceny) ----------

// Miejsce do spania z Gniazdka (gałąź, gniazdo, hamak…).
function sleepSpot(context, object, decor) {
  const { x, y } = object;
  const w = object.w || 2;
  const h = object.h || 2;
  shadow(context, x + w / 2, y + h - 0.1, w * 0.45, 0.12);
  if (decor === "spanie:galaz" || decor === "spanie:galaz-zlota") {
    // Gałąź ze złotymi liśćmi (F13, Sowi Butik) — ten sam kształt, złote liście i iskierki.
    const gold = decor === "spanie:galaz-zlota";
    // Gałąź na dwóch rozwidlonych podpórkach, z liśćmi — Sówka śpi jak prawdziwa sowa.
    for (const px of [x + 0.35, x + w - 0.35])
      stroke(
        context,
        [
          [px, y + h - 0.12],
          [px, y + 0.9],
          [px + 0.12, y + 0.7],
        ],
        COLORS.trunk,
        0.12,
      );
    context.beginPath();
    context.moveTo(x + 0.05, y + 0.95);
    context.quadraticCurveTo(x + w / 2, y + 0.75, x + w - 0.05, y + 0.92);
    context.lineWidth = 0.2;
    context.strokeStyle = INK;
    context.lineCap = "round";
    context.stroke();
    context.lineWidth = 0.13;
    context.strokeStyle = COLORS.trunk;
    context.stroke();
    for (const [lx, angle] of [
      [0.3, -0.6],
      [0.75, 0.5],
      [1.2, -0.4],
      [1.65, 0.6],
    ])
      leaf(context, x + lx, y + 0.86, 0.32, 0.12, angle, gold ? "#f4c542" : "#5cb85f");
    if (gold)
      for (const [sx, sy] of [
        [0.5, 0.62],
        [1.45, 0.66],
        [1.0, 1.08],
      ])
        star(context, x + sx, y + sy, 0.05, 4, 0.4, "#fff3a8", 0);
    return;
  }
  if (decor === "spanie:hamak") {
    for (const px of [x + 0.12, x + w - 0.12])
      roundRect(context, px - 0.06, y + 0.3, 0.12, h - 0.45, 0.04, COLORS.trunk);
    context.beginPath();
    context.moveTo(x + 0.15, y + 0.55);
    context.quadraticCurveTo(x + w / 2, y + 1.65, x + w - 0.15, y + 0.55);
    context.quadraticCurveTo(x + w / 2, y + 1.2, x + 0.15, y + 0.55);
    context.closePath();
    fillStroke(context, "#ffd84d");
    stroke(
      context,
      [
        [x + 0.45, y + 0.9],
        [x + w - 0.45, y + 0.9],
      ],
      "#ff9d4d",
      0.05,
    );
    return;
  }
  if (decor === "spanie:hamak-chmurka") {
    // Etap 3 (P4b-2b): nagroda od Uszatki Oli za 10 kwiatków przyjaźni.
    cloudHammock(context, x, y, w, h);
    return;
  }
  if (decor === "spanie:gniazdo") {
    ell(context, x + w / 2, y + h * 0.62, w * 0.46, h * 0.3, "#8a5a3b");
    ell(context, x + w / 2, y + h * 0.56, w * 0.36, h * 0.2, "#7cc96a");
    for (let index = 0; index < 10; index += 1) {
      const a = (index / 10) * TAU;
      stroke(
        context,
        [
          [x + w / 2 + Math.cos(a) * w * 0.4, y + h * 0.62 + Math.sin(a) * h * 0.26],
          [x + w / 2 + Math.cos(a + 0.4) * w * 0.47, y + h * 0.62 + Math.sin(a + 0.4) * h * 0.3],
        ],
        "#b07a52",
        0.035,
      );
    }
    ell(context, x + w / 2, y + h * 0.5, 0.32, 0.2, "#fff6e3", LINE * 0.8);
    return;
  }
  if (decor === "spanie:chmurka") {
    cloud(
      context,
      [
        [x + 0.5, y + 1.0, 0.36],
        [x + 1.0, y + 0.85, 0.45],
        [x + 1.5, y + 1.0, 0.36],
        [x + 1.0, y + 1.2, 0.4],
      ],
      "#ffffff",
    );
    shine(context, x + 0.75, y + 0.78, 0.15, 0.07, -0.3, 0.8);
    eye(context, x + 0.82, y + 1.0, 0.05, true);
    eye(context, x + 1.18, y + 1.0, 0.05, true);
    return;
  }
  // Łóżko: rama z wezgłowiem, materac, poduszka i kołdra w kratkę.
  roundRect(context, x + 0.05, y + 0.1, w - 0.1, 0.55, 0.14, WOOD_DARK);
  roundRect(context, x + 0.1, y + 0.45, w - 0.2, h - 0.6, 0.12, "#fff6e3");
  roundRect(context, x + 0.35, y + 0.5, w - 0.7, 0.38, 0.14, "#ffffff", LINE * 0.8);
  roundRect(context, x + 0.1, y + 0.95, w - 0.2, h - 1.1, 0.12, "#8fc7ef");
  context.strokeStyle = "#6fb0de";
  context.lineWidth = 0.04;
  context.beginPath();
  for (let column = 1; column < 4; column += 1) {
    context.moveTo(x + 0.1 + ((w - 0.2) * column) / 4, y + 1.0);
    context.lineTo(x + 0.1 + ((w - 0.2) * column) / 4, y + h - 0.2);
  }
  context.moveTo(x + 0.15, y + 1.4);
  context.lineTo(x + w - 0.15, y + 1.4);
  context.stroke();
  roundRect(context, x + 0.1, y + 0.95, w - 0.2, h - 1.1, 0.12, null, LINE);
}

// Skrzynia.
function chest(context, x, y) {
  shadow(context, x + 0.5, y + 0.9, 0.4, 0.08);
  roundRect(context, x + 0.1, y + 0.4, 0.8, 0.5, 0.06, WOOD);
  roundRect(context, x + 0.06, y + 0.18, 0.88, 0.28, 0.12, WOOD_DARK);
  for (const bx of [0.25, 0.75]) roundRect(context, x + bx - 0.04, y + 0.18, 0.08, 0.72, 0.02, "#a29bb0", LINE * 0.6);
  roundRect(context, x + 0.43, y + 0.38, 0.14, 0.14, 0.03, COLORS.gold, LINE * 0.7);
}

// Telewizor „Prognoza z Zatoki”: humbak i ikona jutrzejszej pogody na ekranie.
function tv(context, object, state) {
  const { x, y } = object;
  const w = object.w || 2;
  shadow(context, x + w / 2, y + 0.92, w * 0.42, 0.08);
  // Szafka i telewizor „z wypukłym ekranem”.
  roundRect(context, x + 0.15, y + 0.45, w - 0.3, 0.45, 0.08, WOOD);
  for (const kx of [x + w * 0.35, x + w * 0.65]) ell(context, kx, y + 0.68, 0.04, 0.04, COLORS.gold, LINE * 0.5);
  stroke(
    context,
    [
      [x + w / 2 - 0.25, y - 0.62],
      [x + w / 2 - 0.45, y - 0.95],
    ],
    INK,
    0.04,
  );
  stroke(
    context,
    [
      [x + w / 2 + 0.25, y - 0.62],
      [x + w / 2 + 0.45, y - 0.95],
    ],
    INK,
    0.04,
  );
  roundRect(context, x + 0.2, y - 0.65, w - 0.4, 1.1, 0.16, "#8a5a3b");
  roundRect(context, x + 0.32, y - 0.53, w - 0.64, 0.86, 0.12, "#8fd0ef", LINE * 0.8);
  // „Prognoza z Zatoki”: humbak i ikona jutrzejszej pogody.
  const tomorrow = state.weather?.upcoming?.[0] || state.weather?.today || "slonce";
  weatherIcon(context, tomorrow, x + w - 0.68, y - 0.25, 0.16);
  ell(context, x + 0.75, y + 0.02, 0.28, 0.13, "#4d9de0", LINE * 0.7);
  ell(context, x + 0.78, y + 0.06, 0.18, 0.06, "#dff5fb", 0);
  poly(
    context,
    [
      [x + 0.48, y - 0.02],
      [x + 0.36, y - 0.12],
      [x + 0.38, y + 0.08],
    ],
    "#4d9de0",
    LINE * 0.6,
  );
  ell(context, x + 0.92, y - 0.02, 0.022, 0.022, INK, 0);
  shine(context, x + 0.45, y - 0.4, 0.08, 0.04, -0.4, 0.6);
}

// Fotel.
function armchair(context, object) {
  const { x, y } = object;
  const w = object.w || 2;
  shadow(context, x + w / 2, y + 0.92, w * 0.45, 0.08);
  roundRect(context, x + 0.12, y - 0.1, w - 0.24, 0.65, 0.2, "#7cc96a");
  roundRect(context, x + 0.1, y + 0.4, w - 0.2, 0.45, 0.14, "#8fd27a");
  for (const ax of [x + 0.05, x + w - 0.35]) roundRect(context, ax, y + 0.2, 0.3, 0.6, 0.14, "#6fb85a");
  roundRect(context, x + w / 2 - 0.25, y + 0.15, 0.5, 0.35, 0.12, "#ff9fb2", LINE * 0.8);
}

// Kuchenka.
function stove(context, x, y) {
  shadow(context, x + 0.5, y + 0.92, 0.42, 0.08);
  roundRect(context, x + 0.08, y + 0.1, 0.84, 0.8, 0.08, "#fff6e3");
  roundRect(context, x + 0.2, y + 0.4, 0.6, 0.4, 0.06, "#c9c3d3", LINE * 0.8);
  for (const kx of [0.3, 0.5, 0.7]) ell(context, x + kx, y + 0.22, 0.04, 0.04, "#e8465a", LINE * 0.5);
  // Garnek z parą.
  roundRect(context, x + 0.28, y - 0.25, 0.44, 0.34, 0.08, "#4d9de0");
  for (const dx of [-0.08, 0.1])
    stroke(
      context,
      [
        [x + 0.5 + dx, y - 0.3],
        [x + 0.45 + dx, y - 0.45],
        [x + 0.52 + dx, y - 0.6],
      ],
      "rgba(255, 255, 255, 0.9)",
      0.04,
    );
}

/** Piekarnik w Kuchni (etap 4, KU3) — rysunek ikony `sprzet:piekarnik` na kafelku, trochę wyższy niż kuchenka. */
function kitchenOven(context, x, y) {
  context.save();
  context.translate(x - 0.05, y - 0.2);
  context.scale(1.1, 1.1);
  paintKitchenGear(context, "piekarnik");
  context.restore();
}

/** Miedziane garnki (KU3) na drążku na ścianie: (x, y) — lewy górny róg, 2,2 kafelka szerokości. */
function copperPotsOnWall(context, x, y) {
  context.save();
  context.translate(x, y);
  context.scale(2.2, 1.8);
  paintKitchenGear(context, "garnki");
  context.restore();
}

// Stół kuchenny.
function kitchenTable(context, object) {
  const { x, y } = object;
  const w = object.w || 2;
  shadow(context, x + w / 2, y + 0.9, w * 0.45, 0.1);
  for (const sx of [x - 0.15, x + w - 0.15]) ell(context, sx + 0.15, y + 0.55, 0.18, 0.12, WOOD_DARK);
  ell(context, x + w / 2, y + 0.45, w * 0.42, 0.35, "#fff6e3");
  ell(context, x + w / 2, y + 0.42, w * 0.34, 0.26, "#ffd6e0", LINE * 0.6);
  roundRect(context, x + w / 2 - 0.1, y + 0.05, 0.2, 0.3, 0.06, "#4d9de0", LINE * 0.7);
  ell(context, x + w / 2 - 0.05, y, 0.08, 0.08, "#f4c542", LINE * 0.5);
  ell(context, x + w / 2 + 0.08, y + 0.02, 0.07, 0.07, "#ff6f91", LINE * 0.5);
}

// Drzwi wyjściowe z wycieraczką.
function exitDoor(context, x, y) {
  // Wycieraczka przed drzwiami i drzwi w przedniej ścianie (uchylone — widać trawę).
  roundRect(context, x + 0.12, y - 0.3, 0.76, 0.24, 0.06, "#e57a5c", LINE * 0.8);
  roundRect(context, x + 0.1, y + 0.05, 0.8, 0.9, 0.12, "#a6dc86");
  roundRect(context, x + 0.1, y + 0.05, 0.35, 0.9, 0.08, WOOD_DARK);
  ell(context, x + 0.36, y + 0.5, 0.04, 0.04, COLORS.gold, LINE * 0.5);
  poly(
    context,
    [
      [x + 0.62, y + 0.3],
      [x + 0.78, y + 0.3],
      [x + 0.78, y + 0.55],
      [x + 0.86, y + 0.55],
      [x + 0.7, y + 0.75],
      [x + 0.54, y + 0.55],
      [x + 0.62, y + 0.55],
    ],
    "#ffffff",
    LINE * 0.6,
  );
}

// Lampa-dynia.
function pumpkinLamp(context, x, y) {
  shadow(context, x, y + 0.02, 0.16, 0.05);
  stroke(
    context,
    [
      [x, y],
      [x, y - 0.45],
    ],
    INK,
    0.04,
  );
  ell(context, x, y - 0.55, 0.2, 0.15, "#ffb547");
  ell(context, x - 0.08, y - 0.55, 0.035, 0.05, "#fff3a8", 0);
  ell(context, x + 0.08, y - 0.55, 0.035, 0.05, "#fff3a8", 0);
  context.fillStyle = "rgba(255, 227, 122, 0.18)";
  context.beginPath();
  context.arc(x, y - 0.55, 0.5, 0, TAU);
  context.fill();
}

// Dywan z Gniazdka (wzory F13 albo dawne kształty).
function rug(context, decor, x, y, w, h) {
  if (rugPattern(context, decor, x, y, w, h)) return;
  if (decor === "dywan:okragly") {
    ell(context, x + w / 2, y + h / 2, w / 2, h / 2, "#ffc2d1");
    ell(context, x + w / 2, y + h / 2, w * 0.34, h * 0.32, "#ff9fb2", LINE * 0.6);
    ell(context, x + w / 2, y + h / 2, w * 0.16, h * 0.15, "#fff6e3", LINE * 0.6);
    return;
  }
  if (decor === "dywan:marchewki") {
    roundRect(context, x, y, w, h, 0.15, "#ffd8a8");
    for (let column = 0; column < 4; column += 1) {
      const cx = x + 0.45 + column * ((w - 0.9) / 3);
      poly(
        context,
        [
          [cx - 0.1, y + h / 2 - 0.12],
          [cx + 0.1, y + h / 2 - 0.12],
          [cx, y + h / 2 + 0.22],
        ],
        "#ff9d4d",
        LINE * 0.5,
      );
      leaf(context, cx, y + h / 2 - 0.12, 0.14, 0.05, 0, "#5cb85f", { vein: false, lw: LINE * 0.5 });
    }
  }
}

// Kolor górnego paska kalendarza według pory roku.
export const CALENDAR_COLORS = Object.freeze({
  wiosna: "#7cc96a",
  lato: "#f4c542",
  jesien: "#ff9d4d",
  zima: "#8fc3ea",
});

/**
 * Kalendarz na ścianie chatki (uwaga z 2026-12-02): kartka z paskiem w kolorze pory roku, dwa kółka zawieszki, duży
 * numer dnia pory roku i „z 28” pod spodem, a na dole kreska postępu pory roku. (x, y) — lewy górny róg obiektu
 * (kafelek); rysunek 1,3 × 1,6 kafelka.
 */
export function wallCalendar(context, x, y, day = 1) {
  const { season, seasonDay } = calendarOf(day);
  const left = x + 0.12;
  const top = y + 0.32;
  const w = 1.3;
  const h = 1.55;
  shadow(context, left + w / 2, top + h + 0.02, w * 0.4, 0.05);
  roundRect(context, left, top, w, h, 0.08, "#fffaf2");
  roundRect(context, left, top, w, 0.36, 0.08, CALENDAR_COLORS[season] || CALENDAR_COLORS.wiosna);
  for (const rx of [left + 0.32, left + w - 0.32]) {
    ell(context, rx, top + 0.02, 0.07, 0.07, "#c9c3d3", LINE * 0.6);
    stroke(
      context,
      [
        [rx, top - 0.1],
        [rx, top + 0.06],
      ],
      INK,
      0.035,
    );
  }
  context.fillStyle = INK;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `700 0.62px Fredoka, system-ui, sans-serif`;
  context.fillText(String(seasonDay), left + w / 2, top + 0.84);
  context.font = `700 0.22px Fredoka, system-ui, sans-serif`;
  context.fillText(`z ${SEASON_DAYS}`, left + w / 2, top + 1.2);
  // Postęp pory roku.
  roundRect(context, left + 0.16, top + h - 0.22, w - 0.32, 0.08, 0.04, "#e6dccc", 0);
  roundRect(context, left + 0.16, top + h - 0.22, (w - 0.32) * (seasonDay / SEASON_DAYS), 0.08, 0.04, INK, 0);
}

/**
 * Gablota na skamieniałości (etap K6; ulepszenie w Stolarni): niska witryna z jasnego drewna na czterech nóżkach,
 * w środku granatowy aksamit z ośmioma dołkami (dwa rzędy po 4 — kolejność FOSSIL_IDS): znaleziona skamieniałość leży
 * w swoim dołku (ikona z `paintMineLoot`), brakująca — pusty dołek. Na wierzchu szklana pokrywa z odblaskami,
 * na przodzie mosiężna tabliczka. (x, y) — lewy górny kafelek obiektu (2 × 1 kafelka podłogi przy tylnej ścianie);
 * witryna nie zasłania parapetu (górna krawędź 0,1 pod rzędem podłogi wyżej niż deska parapetu).
 */
export function fossilShowcase(context, x, y, fossils = []) {
  const left = x + 0.1;
  const top = y - 0.1;
  const w = 1.8;
  shadow(context, x + 1, y + 0.95, 0.85, 0.07);
  for (const lx of [left + 0.12, left + w - 0.22])
    roundRect(context, lx, y + 0.6, 0.1, 0.34, 0.03, WOOD_DARK, LINE * 0.7);
  roundRect(context, left, top, w, 0.78, 0.07, "#e3b27a");
  roundRect(context, left + 0.08, top + 0.08, w - 0.16, 0.56, 0.04, "#3b3f7a", LINE * 0.7);
  const owned = new Set(fossils);
  FOSSIL_IDS.forEach((id, index) => {
    const cx = left + 0.08 + ((index % 4) + 0.5) * ((w - 0.16) / 4);
    const cy = top + 0.08 + (Math.floor(index / 4) + 0.5) * 0.28;
    if (!owned.has(id)) {
      ell(context, cx, cy + 0.02, 0.1, 0.06, "#2c2f60", 0);
      return;
    }
    context.save();
    context.translate(cx - 0.15, cy - 0.17);
    context.scale(0.3, 0.3);
    paintMineLoot(context, itemInfo(`skamienialosc:${id}`));
    context.restore();
  });
  // Szklana pokrywa i odblaski.
  roundRect(context, left + 0.08, top + 0.08, w - 0.16, 0.56, 0.04, "rgba(205, 238, 250, 0.28)", 0);
  for (const sx of [left + 0.35, left + 1.1])
    stroke(
      context,
      [
        [sx, top + 0.6],
        [sx + 0.22, top + 0.12],
      ],
      "rgba(255, 255, 255, 0.7)",
      0.035,
    );
  roundRect(context, left + w / 2 - 0.3, top + 0.67, 0.6, 0.08, 0.03, COLORS.gold, LINE * 0.5);
}

// Obrazek z sówką na ścianie.
function owlPicture(context, x, y) {
  roundRect(context, x, y, 1.6, 1.2, 0.08, WOOD_DARK);
  roundRect(context, x + 0.12, y + 0.12, 1.36, 0.96, 0.05, "#dff5fb", LINE * 0.7);
  ell(context, x + 0.8, y + 0.68, 0.3, 0.32, "#b07a52", LINE * 0.7);
  ell(context, x + 0.8, y + 0.75, 0.18, 0.2, "#f3dfc0", 0);
  eye(context, x + 0.7, y + 0.6, 0.07);
  eye(context, x + 0.9, y + 0.6, 0.07);
  beak(context, x + 0.8, y + 0.68, 0.035);
}

/**
 * Portret Wujka Romana (decyzja 2026-12-01: wujek Sówki jest humbakiem) — w ramce nad parapetem w chatce: humbak
 * w słomkowym kapeluszu farmera, z wąsami i uśmiechem, na tle morza. (x, y) — lewy górny róg ramki 1,25 × 1,05.
 */
export function unclePortrait(context, x, y) {
  roundRect(context, x, y, 1.25, 1.05, 0.08, WOOD_DARK);
  roundRect(context, x + 0.1, y + 0.1, 1.05, 0.85, 0.05, "#cdeefa", LINE * 0.7);
  context.save();
  roundRectPath(context, x + 0.1, y + 0.1, 1.05, 0.85, 0.05);
  context.clip();
  context.fillStyle = "#7cc8e8";
  context.fillRect(x + 0.1, y + 0.72, 1.05, 0.23);
  // Humbak: tułów z jasnym, prążkowanym brzuchem, płetwa.
  ell(context, x + 0.64, y + 0.68, 0.42, 0.24, "#5b7fc9", LINE * 0.7);
  ell(context, x + 0.7, y + 0.78, 0.3, 0.1, "#dff5fb", 0);
  for (const dx of [0.55, 0.68, 0.81])
    stroke(
      context,
      [
        [x + dx, y + 0.74],
        [x + dx + 0.02, y + 0.84],
      ],
      "#9fb7d6",
      0.015,
    );
  context.restore();
  // Oko, uśmiech, rumieniec i wąsy.
  eye(context, x + 0.86, y + 0.6, 0.045);
  context.beginPath();
  context.arc(x + 0.95, y + 0.68, 0.06, 0.3, Math.PI - 0.5);
  context.lineWidth = LINE * 0.6;
  context.strokeStyle = INK;
  context.stroke();
  ell(context, x + 0.78, y + 0.7, 0.04, 0.025, "#ff9fb2", 0);
  for (const side of [-1, 1])
    stroke(
      context,
      [
        [x + 1.0, y + 0.66],
        [x + 1.0 + side * 0.05, y + 0.69],
        [x + 1.0 + side * 0.09, y + 0.66],
      ],
      INK,
      0.025,
    );
  // Słomkowy kapelusz farmera z czerwoną wstążką.
  ell(context, x + 0.66, y + 0.46, 0.3, 0.06, "#e8c86a", LINE * 0.7);
  roundRect(context, x + 0.5, y + 0.28, 0.32, 0.18, 0.08, "#e8c86a", LINE * 0.7);
  roundRect(context, x + 0.5, y + 0.38, 0.32, 0.05, 0.02, "#e8465a", 0);
  // Mała fontanna z grzbietu.
  for (const side of [-1, 1])
    stroke(
      context,
      [
        [x + 0.4, y + 0.48],
        [x + 0.4 + side * 0.06, y + 0.3],
        [x + 0.4 + side * 0.11, y + 0.36],
      ],
      "#ffffff",
      0.025,
    );
}

// ---------- Sceny ----------

// Wnętrze domu: tylna ściana z tapetą, podłoga, wyposażenie pokojów, ozdoby z Gniazdka i od kupców, meble po
// ulepszeniach.
function drawHouse(context, scene, state) {
  const decor = state.decor || {};
  const weather = state.weather?.today || "slonce";
  const walls = scene.walls;
  const floorTop = walls;
  const floorBottom = scene.h - 1;
  for (const room of scene.rooms) {
    const x = room.x;
    // Tylna ściana.
    if (room.kind === "oranzeria") {
      outsideView(context, x, 0, ROOM_W, walls, weather);
      context.strokeStyle = "#ffffff";
      context.lineWidth = 0.08;
      context.beginPath();
      for (let column = 1; column < ROOM_W; column += 1) {
        context.moveTo(x + column, 0);
        context.lineTo(x + column, walls);
      }
      context.moveTo(x, walls * 0.5);
      context.lineTo(x + ROOM_W, walls * 0.5);
      context.stroke();
    } else if (room.kind === "kuchnia") {
      tileFloor(context, x, 0, ROOM_W, walls, "#e6f4f1", "#d4ece7");
    } else wallpaper(context, x, ROOM_W, walls, decor.tapeta || "brak");
    // Podłoga i listwa przypodłogowa.
    if (room.kind === "kuchnia") tileFloor(context, x, floorTop, ROOM_W, floorBottom - floorTop, "#f6e7c8", "#e8d2a8");
    else if (room.kind === "oranzeria") stoneFloor(context, x, floorTop, ROOM_W, floorBottom - floorTop);
    else woodFloor(context, x, floorTop, ROOM_W, floorBottom - floorTop);
    context.fillStyle = WOOD_DARK;
    context.fillRect(x, floorTop - 0.08, ROOM_W, 0.12);
    // Wyposażenie ściany według pokoju.
    if (room.kind === "chatka") {
      windowFrame(context, x + 1.6, 0.35, 4.8, SILL_TOP + 2 - 0.45, weather);
      board(context, x + 1.4, x + 6.6, 2 + SILL_TOP);
      // Portret Wujka Romana (humbaka) obok okna.
      unclePortrait(context, x + 6.62, 0.45);
    } else if (room.kind === "pokoj") {
      board(context, x + 0.7, x + 5.3, 1 + SILL_TOP);
      owlPicture(context, x + 5.6, 0.35);
    } else if (room.kind === "kuchnia") {
      windowFrame(context, x + 0.6, 0.35, 3.8, SILL_TOP + 2 - 0.45, weather, { panes: 3 });
      board(context, x + 0.4, x + 4.6, 2 + SILL_TOP);
      // Półeczka ze słoikami.
      board(context, x + 5.2, x + 7.6, 1.1);
      ["#ff9d4d", "#e8465a", "#7cc96a"].forEach((color, at) =>
        roundRect(context, x + 5.45 + at * 0.7, 0.72, 0.36, 0.38, 0.08, color, LINE * 0.7),
      );
    } else if (room.kind === "strych") {
      // Skos dachu i okno w dachu nad półką.
      poly(
        context,
        [
          [x, 0],
          [x + 1.3, 0],
          [x, walls - 0.4],
        ],
        "#c4935a",
        LINE,
      );
      poly(
        context,
        [
          [x + ROOM_W, 0],
          [x + ROOM_W - 1.3, 0],
          [x + ROOM_W, walls - 0.4],
        ],
        "#c4935a",
        LINE,
      );
      windowFrame(context, x + 2.2, 0.2, 3.6, 1.4, weather, { curtains: false, panes: 3 });
      board(context, x + 0.6, x + 7.4, 2 + SILL_TOP);
    }
    if (room.x > 0) pillar(context, room.x, 0, floorTop + 0.05);
  }
  // Belka sufitu i przednia ściana z boazerią.
  context.fillStyle = WOOD_DARK;
  context.fillRect(0, 0, scene.w, 0.1);
  context.fillStyle = "#c79a6a";
  context.fillRect(0, floorBottom, scene.w, 1);
  context.fillStyle = shade("#c79a6a", 0.2);
  context.fillRect(0, floorBottom, scene.w, 0.1);
  // Ozdoby z Przytulnego Gniazdka: dywan i lampa.
  if (decor.dywan) rug(context, decor.dywan, 2.3, 5.2, 3.4, 1.5);
  if (decor.lampa === "lampa:dynia") pumpkinLamp(context, 2.6, 4.05);
  else if (decor.lampa === "lampa:krysztal") crystalLamp(context, 2.6, 4.05);
  // Las za farmą (L5): Lampka z ćmami za cały Album ciem (rysunek z render/art/moths.js, zmniejszony do wysokości
  // innych lamp).
  else if (decor.lampa === "lampa:cmy") {
    context.save();
    context.translate(2.6, 4.05);
    context.scale(0.72, 0.72);
    mothLamp(context, 0, 0);
    context.restore();
  }
  // Etap 3 (P5b-2): ozdoby wędrownych kupców — latarnia górnicza (Wiesław) i słoiki miodu na lewym końcu parapetu
  // chatki, przed doniczkami (Bazyli).
  else if (decor.lampa === "lampa:gornicza") minerLamp(context, 2.5, 4.05);
  if (decor.sloiki === "sloiki:miod") honeyJars(context, 1.45, 2 + SILL_TOP);
  // P5c-2: pozytywka z tańczącą sówką od Świerszcza Fryderyka — prawy koniec parapetu chatki (za doniczkami).
  if (decor.pozytywka === "pozytywka:sowka") musicBox(context, 6.2, 2 + SILL_TOP);
  for (const object of scene.objects) {
    // Meble po ulepszeniu (gablota — etap K6) stoją dopiero, gdy ulepszenie jest gotowe.
    if (object.requires && !state.levels?.[object.requires]) continue;
    if (object.kind === "sleep") sleepSpot(context, object, decor.spanie || "spanie:lozko");
    else if (object.kind === "chest") chest(context, object.x, object.y);
    else if (object.kind === "tv") tv(context, object, state);
    else if (object.kind === "armchair") armchair(context, object);
    else if (object.kind === "stove") stove(context, object.x, object.y);
    else if (object.kind === "oven") kitchenOven(context, object.x, object.y);
    else if (object.kind === "table") kitchenTable(context, object);
    else if (object.kind === "calendar") wallCalendar(context, object.x, object.y, state.day || 1);
    else if (object.kind === "showcase") fossilShowcase(context, object.x, object.y, state.fossils || []);
    else if (object.kind === "exit") exitDoor(context, object.x, object.y);
    else if (object.kind === "tree") {
      // Sowie Drzewko (P8): wielkość z wszystkich listków, kwiatki z rozwiniętych pąków, złoty listek — pąk czeka.
      const view = treeView(state);
      sowieDrzewko(context, object.x, object.y, { leaves: view.total, buds: view.buds, ready: view.ready });
    }
  }
  // Etap 4 (KU3): miedziane garnki z Kuźni wiszą na ścianie nad kuchenką.
  const stoveSpot = scene.objects.find((object) => object.kind === "stove");
  if (stoveSpot && state.levels?.garnki) copperPotsOnWall(context, stoveSpot.x - 0.6, 1.5);
  // P5b-2: globus od Aurory stoi na wieku skrzyni.
  const chestSpot = scene.objects.find((object) => object.kind === "chest");
  if (decor.globus === "globus:swiat" && chestSpot) globe(context, chestSpot.x + 0.5, chestSpot.y + 0.2);
}

// Wnętrze szklarni: szklana ściana z widokiem na pogodę, pnącza, ozdoby z Gniazdka, podłoga, tabliczka „Powiększ”.
function drawGreenhouse(context, scene, state) {
  const weather = state.weather?.today || "slonce";
  const walls = scene.walls;
  // Szklana tylna ściana z widokiem na zewnątrz, szprosy co kafelek.
  outsideView(context, 0, 0, scene.w, walls, weather);
  context.fillStyle = "rgba(223, 245, 251, 0.35)";
  context.fillRect(0, 0, scene.w, walls);
  context.strokeStyle = "#ffffff";
  context.lineWidth = 0.08;
  context.beginPath();
  for (let column = 0; column <= scene.w; column += 1) {
    context.moveTo(column, 0);
    context.lineTo(column, walls);
  }
  context.moveTo(0, walls * 0.5);
  context.lineTo(scene.w, walls * 0.5);
  context.stroke();
  for (let column = 0; column < scene.w; column += 3)
    stroke(
      context,
      [
        [column + 0.3, walls * 0.85],
        [column + 0.7, walls * 0.2],
      ],
      "rgba(255, 255, 255, 0.7)",
      0.06,
    );
  // Pnącza pod dachem.
  for (let column = 1; column < scene.w; column += 2)
    leaf(context, column + 0.2, 0.1, 0.35, 0.12, 2.6 + hash(column, 1, 61) * 0.6, "#5cb85f", { vein: false });
  // Z Gniazdka (F12): lampki pod dachem i zegar na szybie.
  if (state.decor?.lampki)
    for (let column = 0; column < scene.w - 1; column += 2)
      lightString(context, column + 0.1, column + 1.9, 0.45, 0.12);
  if (state.decor?.zegar) wallClock(context, scene.w - 1.1, walls * 0.42, 0.34);
  // Podłoga z płytek (z Gniazdka — deski albo kafelki w kratkę, F12), pod stołami żwir, w palmiarni terakota.
  if (!floorPattern(context, state.decor?.podloga, 0, walls, scene.w, scene.h - 1 - walls))
    stoneFloor(context, 0, walls, scene.w, scene.h - 1 - walls, "#ece6da");
  const table = scene.areas.szklarnia;
  if (table) {
    const rows = state.areas.szklarnia?.h || 0;
    const columns = state.areas.szklarnia?.w || 0;
    context.fillStyle = "#d9cdb8";
    context.fillRect(table.x - 0.15, table.bottom - rows + 1 - 0.1, columns + 0.3, rows + 0.2);
  }
  const palms = scene.slots.filter((slot) => slot.areaId === "palmiarnia");
  if (palms.length) {
    const left = Math.min(...palms.map((slot) => slot.x)) - 0.2;
    const top = Math.min(...palms.map((slot) => slot.y)) - 0.2;
    context.fillStyle = "#e8b48f";
    context.fillRect(left, top, 3.4, 3.4);
  }
  if (scene.pond) {
    const { x, y, w, h } = scene.pond;
    roundRect(context, x - 0.15, y - 0.15, w + 0.3, h + 0.3, 0.45, COLORS.stone);
    roundRect(context, x, y, w, h, 0.35, "#5cc8e8", LINE * 0.8);
    for (let index = 0; index < 3; index += 1)
      shine(context, x + 0.4 + index * 0.5, y + 0.4 + (index % 2) * 0.8, 0.15, 0.04, 0, 0.6);
  }
  // Boczne ramy i przednia szklana ściana z drzwiami.
  context.fillStyle = "#ffffff";
  context.fillRect(0, walls, 0.08, scene.h - walls);
  context.fillRect(scene.w - 0.08, walls, 0.08, scene.h - walls);
  context.fillStyle = "rgba(191, 233, 247, 0.85)";
  context.fillRect(0, scene.h - 1, scene.w, 1);
  context.strokeStyle = "#ffffff";
  context.lineWidth = 0.07;
  context.beginPath();
  for (let column = 0; column <= scene.w; column += 1) {
    context.moveTo(column, scene.h - 1);
    context.lineTo(column, scene.h);
  }
  context.stroke();
  for (const object of scene.objects) if (object.kind === "exit") exitDoor(context, object.x, object.y);
  // Analiza 12, R2: tabliczka „Powiększ” przy drzwiach — ten sam rysunek co przy polu (render/ground.js).
  for (const object of scene.objects) if (object.kind === "expandSign") drawObject(context, object);
}

/**
 * Pralnia pod Bąbelkiem od środka (etap 4, PR3 — Analiza 10, rozdz. 7.2): miętowa ściana z kafelkami, dwa okrągłe
 * okna z dzisiejszą pogodą, szyld z bańkami, rura z kranikami nad pralkami, podłoga w biało-miętową kratkę, lada
 * z frontem z desek (półka nad nią przy większej ladzie), deska do prasowania i drzwi na ulicę; z prawej podwórko —
 * niebo z pogodą, płotek, trawa z kwiatkami, słupki ze sznurkiem. Balia, pralki, kosze i pranie na sznurku zmieniają
 * się w czasie — rysuje je render/laundry.js w każdej klatce.
 */
function drawLaundryRoom(context, scene, state) {
  const weather = state.weather?.today || "slonce";
  const { walls, yard } = scene;
  const floorH = scene.h - 1 - walls;
  // Tylna ściana sklepu: mięta w kafelki.
  context.fillStyle = LAUNDRY_COLORS.wall;
  context.fillRect(0, 0, yard, walls);
  context.strokeStyle = shade(LAUNDRY_COLORS.wall, -0.08);
  context.lineWidth = 0.025;
  context.beginPath();
  for (let row = 0; row <= walls * 2; row += 1) {
    context.moveTo(0, row * 0.5);
    context.lineTo(yard, row * 0.5);
  }
  for (let row = 0; row < walls * 2; row += 1)
    for (let column = row % 2 ? 0.25 : 0; column <= yard; column += 0.5) {
      context.moveTo(column, row * 0.5);
      context.lineTo(column, row * 0.5 + 0.5);
    }
  context.stroke();
  // Okrągłe okna z pogodą (jak bęben pralki) i szyld z nazwą.
  for (const wx of [4.5, 12.6]) {
    ell(context, wx, 1.25, 0.62, 0.62, LAUNDRY_COLORS.ring, LINE);
    context.save();
    context.beginPath();
    context.arc(wx, 1.25, 0.48, 0, TAU);
    context.clip();
    outsideView(context, wx - 0.5, 0.75, 1, 1, weather);
    context.restore();
    ell(context, wx, 1.25, 0.48, 0.48, null, LINE * 0.8);
    shine(context, wx - 0.18, 1.05, 0.12, 0.05, -0.6, 0.7);
  }
  roundRect(context, 6.2, 0.3, 4.6, 0.62, 0.16, "#fff6e3", LINE);
  context.fillStyle = INK;
  context.font = "700 0.3px Fredoka, system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("Pralnia pod Bąbelkiem", 8.5, 0.62);
  for (const [bx, by, r] of [
    [6.25, 0.32, 0.14],
    [10.75, 0.36, 0.12],
    [10.95, 0.16, 0.07],
  ])
    bubble(context, bx, by, r);
  // Rura z kranikami nad pralkami.
  roundRect(context, 5.4, 1.95, 6.2, 0.14, 0.06, "#b7cbd9", LINE * 0.8);
  for (const tx of [6.5, 8.5, 10.5]) {
    roundRect(context, tx - 0.05, 2.05, 0.1, 0.22, 0.03, "#9fb7c9", LINE * 0.7);
    ell(context, tx, 2.02, 0.09, 0.05, "#ff9fb2", LINE * 0.6);
  }
  // Półka nad ladą (PR5): Większa lada — krótka półka na kosze 5–6, Lada z półkami — cała półka na kosze 5–8.
  if (scene.spots > 4) board(context, 0.1, scene.spots > 6 ? 3.9 : 1.95, walls - 0.95);
  // Cokół pod ścianą i podłoga w kratkę.
  tileFloor(context, 0, walls, yard, floorH, "#ffffff", "#dff5ec");
  context.fillStyle = shade(LAUNDRY_COLORS.wall, -0.15);
  context.fillRect(0, walls - 0.08, yard, 0.08);
  // Podwórko: niebo z pogodą, płotek, trawa z kwiatkami.
  outsideView(context, yard, 0, scene.w - yard, walls, weather);
  for (let px = yard + 0.2; px < scene.w; px += 0.55)
    roundRect(context, px, walls - 1.1, 0.34, 1.12, 0.12, "#f2e3c6", LINE * 0.8);
  roundRect(context, yard, walls - 0.85, scene.w - yard, 0.12, 0.04, "#e2cfa7", LINE * 0.7);
  context.fillStyle = "#a6dc86";
  context.fillRect(yard, walls, scene.w - yard, scene.h - walls);
  for (let index = 0; index < 18; index += 1) {
    const gx = yard + 0.2 + hash(index, 7, 71) * (scene.w - yard - 0.4);
    const gy = walls + 0.2 + hash(index, 8, 72) * (floorH - 0.2);
    if (index % 3 === 0)
      ell(context, gx, gy, 0.06, 0.06, ["#ff9fb2", "#fff1a8", "#c9b6f2"][index % 9 === 0 ? 0 : 1], LINE * 0.4);
    else
      stroke(
        context,
        [
          [gx - 0.05, gy + 0.06],
          [gx, gy - 0.08],
          [gx + 0.05, gy + 0.06],
        ],
        "#7cc576",
        0.03,
      );
  }
  // Lada: blat i front z desek.
  shadow(context, 2, walls + 0.98, 1.95, 0.08);
  roundRect(context, 0.1, walls + 0.46, 3.8, 0.5, 0.06, "#c98f55", LINE);
  for (const px of [1.05, 2, 2.95])
    stroke(
      context,
      [
        [px, walls + 0.5],
        [px, walls + 0.92],
      ],
      "#a8723f",
      0.035,
    );
  roundRect(context, 0.02, walls + 0.36, 3.96, 0.14, 0.05, WOOD, LINE);
  // Deska do prasowania (z żelazkiem z duszą albo parowym; z maglem — magiel zamiast deski, PR5), maszyna do szycia
  // (PR5), słupki ze sznurkiem.
  const iron = state.levels?.zelazko || 0;
  for (const object of scene.objects) {
    if (object.kind === "ironing") {
      if (iron >= 2) drawMangle(context, object.x, object.y, object.w);
      else drawIroningBoard(context, object.x, object.y, object.w, { steamy: iron === 1 });
    }
    if (object.kind === "sewing" && state.levels?.maszyna) drawSewingMachine(context, object.x, object.y);
    if (object.kind === "line") drawLinePosts(context, object.x - 0.25, object.x + object.w + 0.25, object.y + 0.12);
  }
  // Kwiatek w doniczce w rogu sklepu.
  shadow(context, yard - 0.7, scene.h - 1.06, 0.34, 0.06);
  for (const angle of [-1, -0.35, 0.35, 1])
    leaf(context, yard - 0.7, scene.h - 1.4, 0.5, 0.18, angle, "#5cb85f", { vein: false });
  paintPot(context, yard - 0.7, scene.h - 1.08, 1.3);
  // Przednia ściana: kafelki w sklepie, żywopłot na podwórku; drzwi na ulicę.
  context.fillStyle = shade(LAUNDRY_COLORS.wall, -0.05);
  context.fillRect(0, scene.h - 1, yard, 1);
  context.fillStyle = "#6fae5c";
  context.fillRect(yard, scene.h - 1, scene.w - yard, 1);
  for (let px = yard + 0.3; px < scene.w; px += 0.6) ell(context, px, scene.h - 0.9, 0.34, 0.22, "#7cc576", LINE * 0.6);
  for (const object of scene.objects) if (object.kind === "exit") exitDoor(context, object.x, object.y);
  // Ściana z drzwiami tarasowymi między sklepem a podwórkiem (2026-12-15) — na wierzchu podłogi, płotka i żywopłotu.
  const [top, bottom] = scene.patio || [walls + 1, walls + 4];
  drawPatioWall(context, yard, { top, bottom, h: scene.h });
}

/**
 * Przychodnia „Anty-Bul” (2026-12-23), wszystko nieruchome: jasnoniebieska ściana z białą lamperią, rejestracja
 * z „Kartą Pacjenta”, nad stanowiskami tabliczki lekarzy i plakaty, dywaniki stanowisk, dwie ławki poczekalni, kwiatek,
 * dyplom (gdy Sówka go ma) i drzwi na ulicę. Lekarzy rysuje render/world.js w każdej klatce (`drawClinicPeople`).
 */
function drawClinicRoom(context, scene, state) {
  const { walls, w, h } = scene;
  context.fillStyle = CLINIC_COLORS.wall;
  context.fillRect(0, 0, w, walls);
  context.fillStyle = CLINIC_COLORS.panel;
  context.fillRect(0, walls - 0.75, w, 0.75);
  context.fillStyle = "#ffffff";
  context.fillRect(0, walls - 0.8, w, 0.08);
  tileFloor(context, 0, walls, w, h - 1 - walls, "#ffffff", "#e6f4ee");
  context.fillStyle = shade(CLINIC_COLORS.panel, -0.12);
  context.fillRect(0, walls - 0.08, w, 0.08);
  for (const object of scene.objects) {
    if (object.kind === "doctor") {
      const cx = object.x + object.w / 2;
      drawStation(context, object.doctor, cx);
      // Dywanik stanowiska i listwa między stanowiskami.
      ell(context, cx, walls + 1.86, 0.92, 0.22, object.doctor === "niekciej" ? "#d9ccf2" : "#ffd6e0", LINE * 0.7);
      ell(context, cx, walls + 1.86, 0.74, 0.15, object.doctor === "niekciej" ? "#e9e1fa" : "#ffe9ef", 0);
      if (object.x > 4) roundRect(context, object.x - 0.05, 0.2, 0.1, walls - 0.28, 0.04, "#ffffff", LINE * 0.6);
    } else if (object.kind === "reception") drawReception(context, object.x, walls);
    else if (object.kind === "waiting")
      drawWaitingBench(context, object.x, object.y, object.w, object.id === "lawka-2" ? 1 : 0);
  }
  roundRect(context, 3.92, 0.2, 0.1, walls - 0.28, 0.04, "#ffffff", LINE * 0.6);
  // Dyplom Sówki albo znak przychodni w rogu przy drzwiach.
  if (state.przychodnia?.diploma) drawDiploma(context, 3.4, 1.5);
  else drawClinicSign(context, 3.4, 1.45, 0.36);
  // Kwiatek w rogu poczekalni.
  shadow(context, w - 0.7, h - 1.06, 0.34, 0.06);
  for (const angle of [-1, -0.35, 0.35, 1])
    leaf(context, w - 0.7, h - 1.4, 0.5, 0.18, angle, "#5cb85f", { vein: false });
  paintPot(context, w - 0.7, h - 1.08, 1.3);
  // Przednia ściana i drzwi na ulicę.
  context.fillStyle = CLINIC_COLORS.panel;
  context.fillRect(0, h - 1, w, 1);
  context.fillStyle = "#ffffff";
  context.fillRect(0, h - 1, w, 0.08);
  for (const object of scene.objects) if (object.kind === "exit") exitDoor(context, object.x, object.y);
}

/**
 * Wnętrze sceny `scene` (dom, szklarnia, pralnia albo przychodnia) — wszystko, co stoi w miejscu; rysowane raz do
 * płótna z pamięci.
 */
export function drawInterior(context, scene, state) {
  if (scene.kind === "dom") drawHouse(context, scene, state);
  else if (scene.kind === "pralnia") drawLaundryRoom(context, scene, state);
  else if (scene.kind === "przychodnia") drawClinicRoom(context, scene, state);
  else drawGreenhouse(context, scene, state);
}

/**
 * Miejsce na roślinę we wnętrzu (rysowane w klatce, pod rośliną): pusta doniczka na parapecie / półce, podstawka
 * i pusta doniczka w oranżerii, drewniana donica palmiarni, liść w stawie; kropelka przy podlanej roślinie.
 */
export function drawSlot(context, slot, tile) {
  const { x, y, surface } = slot;
  const cx = x + 0.5;
  if (surface === "podloga") {
    // Podstawka oranżerii: doniczka stoi na niej dnem (linia SILL_TOP).
    shadow(context, cx, y + 0.98, 0.32, 0.05);
    roundRect(context, cx - 0.3, y + SILL_TOP, 0.6, 0.16, 0.05, WOOD_DARK);
    for (const lx of [-0.22, 0.18])
      roundRect(context, cx + lx, y + SILL_TOP + 0.12, 0.05, 0.08, 0.02, WOOD_DARK, LINE * 0.6);
  }
  if (surface === "donica") {
    shadow(context, cx, y + 0.98, 0.4, 0.06);
    context.beginPath();
    context.moveTo(cx - 0.38, y + 0.6);
    context.lineTo(cx + 0.38, y + 0.6);
    context.lineTo(cx + 0.3, y + 0.97);
    context.lineTo(cx - 0.3, y + 0.97);
    context.closePath();
    fillStroke(context, WOOD);
    for (const by of [0.7, 0.86])
      stroke(
        context,
        [
          [cx - 0.35, y + by],
          [cx + 0.35, y + by],
        ],
        WOOD_DARK,
        0.035,
      );
    ell(context, cx, y + 0.6, 0.38, 0.07, "#8a5a3b", LINE * 0.8);
  } else if (surface === "staw") {
    ell(context, cx, y + 0.72, 0.32, 0.14, "#5cb85f", LINE * 0.8);
    poly(
      context,
      [
        [cx, y + 0.72],
        [cx + 0.3, y + 0.62],
        [cx + 0.3, y + 0.8],
      ],
      "#5cc8e8",
      0,
    );
  } else if (!tile?.plant) {
    paintPot(context, cx, y + SILL_TOP, 1);
    ell(context, cx, y + SILL_TOP - 0.31, 0.2, 0.04, "#8a5a3b", 0);
  }
  if (tile?.plant && (tile.wet || 0) > 0 && surface !== "staw") drop(context, x + 0.86, y + 0.22, 0.06);
}
