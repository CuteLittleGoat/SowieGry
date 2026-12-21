// Sowia Farma — grafiki roślin pola i ogrodu, etap F3 (Analiza 8, rozdz. 8.3–8.4, 16.3; zaakceptowane przez właściciela
// 2026-11-30 na obrazku ze skryptu scripts/farma-grafiki.cjs). Każda z 31 roślin ma własny rysunek na etapach 2–4 (młoda, prawie
// gotowa — pąki albo zielone owoce, gotowa — z plonem), wspólne etapy 0 (kopczyk z nasionkami w kolorze rośliny)
// i 1 (kiełek: dwa listki albo źdźbła) oraz obrazek plonu (`paintProduce` — plecak, targ, zamówienia).
// Rysujemy w jednostkach kafelka: (0, 0) — środek linii ziemi, oś y w dół (roślina rośnie w stronę y < 0).
// Roślina mieści się w CROP_BOX (render/crops.js): szerokość ±0,7, wysokość do 1,45 nad ziemią.
// Rośliny „sowie” (Sowi słonecznik, Pisklęce pąki) mrugają — `blink` zamyka oczka.
// Analiza 12, etap R3 (2026-12-13): 11 nowych roślin wiosny i zimy (pole i ogród) — na końcu PLANT_ART; etap R4 —
// 10 roślin lata i jesieni (za nimi); etap R5 — pierwsze rośliny wnętrz z rysunkiem F3: Marakuja, Kiwi, Mango
// (szklarnia), Awokado (palmiarnia), Aloes i Drzewko szczęścia (dom — w doniczce, render/crops.js); etap R6 — 12 roślin
// niezwykłych i fantazyjnych (świecące, kozie, sowie, humbacze; poświata i iskierki — render/magic.js); etap 4 (Z1) —
// 5 roślin-zwierzątek z Zagrody (render/art/zagroda.js, doklejone na końcu PLANT_ART).
// Pozostałe rośliny szklarni, palmiarni, stawu i domu zostają przy rysunkach z Sowich Ogrodów (wnętrza — etap F4).
import {
  INK,
  LINE,
  TAU,
  beak,
  ell,
  eye,
  fillStroke,
  leaf,
  poly,
  roundRect,
  roundRectPath,
  shade,
  shine,
  stalk,
  star,
  stroke,
} from "./kit.js";
import { ANIMAL_ART } from "./zagroda.js";

// Zielenie liści (wspólne, żeby pole wyglądało spójnie).
export const GREENS = Object.freeze({
  leaf: "#5cb85f",
  dark: "#3f9a4f",
  light: "#8fd27a",
  blue: "#6fb89a",
  grey: "#8fb08a",
  deep: "#3d7b5b",
  stake: "#e3c48f",
  soil: "#9a6a45",
});

// ---------- Kształty wspólne ----------

/**
 * „Chmurka” z kółek z jednym wspólnym konturem: najpierw obrys wszystkich kółek grubą ciemną linią, potem
 * wypełnienie — sylwetka krzaka bez kresek w środku. `circles` = [[x, y, r], …].
 */
export function cloud(context, circles, fill, lw = LINE) {
  const trace = () => {
    context.beginPath();
    for (const [x, y, r] of circles) {
      context.moveTo(x + r, y);
      context.arc(x, y, r, 0, TAU);
    }
  };
  if (lw) {
    trace();
    context.lineWidth = lw * 2;
    context.strokeStyle = INK;
    context.stroke();
  }
  trace();
  context.fillStyle = fill;
  context.fill();
}

/** Jaśniejsze „łuki” liści na krzaku (żeby chmurka wyglądała jak liście, nie jak kula). */
function leafMarks(context, marks, color, width = 0.022) {
  for (const [x, y, r, start = 3.6, end = 5.4] of marks) {
    context.beginPath();
    context.arc(x, y, r, start, end);
    context.lineWidth = width;
    context.strokeStyle = color;
    context.lineCap = "round";
    context.stroke();
  }
}

/** Pierzasty liść (marchew, groszek): łodyżka i listki po obu stronach. */
function frond(context, x, y, length, angle, color, leaflet = 0.055) {
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  stalk(
    context,
    [
      [x, y],
      [x + dx * length, y + dy * length],
    ],
    shade(color, -0.1),
    0.022,
  );
  const steps = 3;
  const lw = LINE * 0.65;
  for (let index = 1; index <= steps; index += 1) {
    const t = index / (steps + 0.4);
    const px = x + dx * length * t;
    const py = y + dy * length * t;
    const size = leaflet * (1.2 - t * 0.4);
    for (const side of [-1, 1])
      leaf(context, px, py, size * 2.4, size * 0.9, angle + side * 0.85, color, { vein: false, lw });
  }
  leaf(context, x + dx * length, y + dy * length, leaflet * 2.4, leaflet * 0.95, angle, color, { vein: false, lw });
}

/** Kwiatek o `petals` płatkach (płatki — elipsy, środek w innym kolorze). */
function flower(context, x, y, r, petals, color, center, { inner = 0.42, angle = 0, lw = LINE } = {}) {
  for (let index = 0; index < petals; index += 1) {
    const a = angle + (index / petals) * TAU;
    ell(context, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.34, color, lw * 0.8, a);
  }
  ell(context, x, y, r * inner, r * inner, center, lw * 0.8);
}

/** Owoc okrągły (pomidor, papryczka-kulka) z zieloną gwiazdką szypułki i połyskiem. */
function roundFruit(context, x, y, r, color, calyx = GREENS.dark) {
  ell(context, x, y, r, r * 0.92, color);
  ell(context, x + r * 0.3, y + r * 0.25, r * 0.45, r * 0.35, shade(color, -0.12), 0);
  star(context, x, y - r * 0.82, r * 0.42, 5, 0.38, calyx, LINE * 0.7);
  shine(context, x - r * 0.38, y - r * 0.28, r * 0.22, r * 0.14);
}

// Owoc-kuleczka z połyskiem; `strawberry` — truskawka z pestkami i szypułką.
function berry(context, x, y, r, color) {
  ell(context, x, y, r, r, color, LINE * 0.8);
  shine(context, x - r * 0.35, y - r * 0.35, r * 0.28, r * 0.2, -0.6, 0.75);
}

function strawberry(context, x, y, r, color = "#e8465a") {
  context.beginPath();
  context.moveTo(x, y + r * 1.05);
  context.bezierCurveTo(x - r * 1.25, y + r * 0.25, x - r * 0.95, y - r * 0.85, x, y - r * 0.6);
  context.bezierCurveTo(x + r * 0.95, y - r * 0.85, x + r * 1.25, y + r * 0.25, x, y + r * 1.05);
  fillStroke(context, color);
  context.fillStyle = "#ffe9a8";
  for (const [sx, sy] of [
    [-0.4, -0.15],
    [0.35, -0.2],
    [0, 0.12],
    [-0.3, 0.42],
    [0.3, 0.4],
    [0, 0.7],
  ]) {
    context.beginPath();
    context.ellipse(x + sx * r, y + sy * r, r * 0.07, r * 0.1, 0, 0, TAU);
    context.fill();
  }
  star(context, x, y - r * 0.62, r * 0.5, 5, 0.4, GREENS.leaf, LINE * 0.7, Math.PI / 2);
  shine(context, x - r * 0.42, y - r * 0.2, r * 0.16, r * 0.1);
}

/** Strąk groszku (obrócony o `angle`), z kulkami ziaren. */
function pod(context, x, y, length, angle, color = "#7cc96a") {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.beginPath();
  context.moveTo(0, 0);
  context.quadraticCurveTo(length * 0.3, length * 0.5, 0, length);
  context.quadraticCurveTo(-length * 0.32, length * 0.5, 0, 0);
  fillStroke(context, color);
  for (let index = 1; index <= 3; index += 1)
    ell(context, 0, length * index * 0.24, length * 0.09, length * 0.09, shade(color, 0.25), 0);
  context.restore();
}

/** Palik do podwiązania (pomidor, groszek). */
function stake(context, x, height) {
  roundRect(context, x - 0.025, -height, 0.05, height + 0.02, 0.02, GREENS.stake, LINE * 0.8);
  stroke(
    context,
    [
      [x - 0.025, -height * 0.55],
      [x + 0.025, -height * 0.5],
    ],
    "#c9a47e",
    0.012,
  );
}

/** Ziemniak / bulwa — owalna, beżowa, z oczkami. */
function tuber(context, x, y, rx, ry, color = "#d9b07e", angle = 0) {
  ell(context, x, y, rx, ry, color, LINE, angle);
  context.fillStyle = shade(color, -0.3);
  for (const [ex, ey] of [
    [-0.35, -0.2],
    [0.3, 0.1],
    [-0.05, 0.35],
  ]) {
    context.beginPath();
    context.arc(x + ex * rx, y + ey * ry, Math.max(rx, ry) * 0.08, 0, TAU);
    context.fill();
  }
  shine(context, x - rx * 0.4, y - ry * 0.4, rx * 0.25, ry * 0.18);
}

/** Wąs pnącza (spiralka). */
function tendril(context, x, y, r, color = GREENS.dark) {
  context.beginPath();
  for (let index = 0; index <= 18; index += 1) {
    const a = index * 0.6;
    const rr = r * (1 - index / 22);
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    index ? context.lineTo(px, py) : context.moveTo(px, py);
  }
  context.lineWidth = 0.018;
  context.strokeStyle = color;
  context.lineCap = "round";
  context.stroke();
}

/** Liście przy ziemi „rozetą” (kąty `angles`). */
function rosette(context, angles, length, width, color, y = -0.02, vein = true) {
  for (const angle of angles) leaf(context, 0, y, length, width, angle, color, { vein });
}

// ---------- Głowy kwiatów (także do obrazków plonu) ----------

// Główki kwiatów (tulipan, żonkil, mak, chaber, dalia, róża, ciemiernik) i kłos lawendy.
function tulipHead(context, x, y, r, color) {
  poly(
    context,
    [
      [x - r * 0.75, y - r * 0.2],
      [x - r * 0.95, y - r * 1.05],
      [x - r * 0.4, y - r * 0.55],
      [x, y - r * 1.2],
      [x + r * 0.4, y - r * 0.55],
      [x + r * 0.95, y - r * 1.05],
      [x + r * 0.75, y - r * 0.2],
      [x + r * 0.45, y + r * 0.35],
      [x - r * 0.45, y + r * 0.35],
    ],
    color,
  );
  context.beginPath();
  context.moveTo(x - r * 0.4, y - r * 0.5);
  context.quadraticCurveTo(x, y + r * 0.1, x + r * 0.4, y - r * 0.5);
  context.lineWidth = LINE * 0.6;
  context.strokeStyle = shade(color, -0.25);
  context.stroke();
  shine(context, x - r * 0.45, y - r * 0.35, r * 0.12, r * 0.25, 0.2);
}

function daffodilHead(context, x, y, r, color) {
  star(context, x, y, r, 6, 0.55, shade(color, 0.45), LINE * 0.8, -Math.PI / 2);
  ell(context, x, y, r * 0.42, r * 0.42, "#ff9d4d", LINE * 0.8);
  ell(context, x, y, r * 0.22, r * 0.22, "#f08a24", 0);
}

function poppyHead(context, x, y, r, color) {
  for (const [dx, dy, rx, ry] of [
    [-0.45, -0.1, 0.62, 0.56],
    [0.45, -0.1, 0.62, 0.56],
    [-0.25, 0.3, 0.6, 0.5],
    [0.25, 0.3, 0.6, 0.5],
  ])
    ell(context, x + dx * r, y + dy * r, rx * r, ry * r, color, LINE * 0.8);
  ell(context, x, y + r * 0.05, r * 0.32, r * 0.3, INK, 0);
  ell(context, x, y + r * 0.02, r * 0.14, r * 0.12, "#7a8f4a", 0);
  shine(context, x - r * 0.55, y - r * 0.25, r * 0.15, r * 0.09);
}

function cornflowerHead(context, x, y, r, color) {
  for (let index = 0; index < 8; index += 1) {
    const a = (index / 8) * TAU;
    poly(
      context,
      [
        [x + Math.cos(a - 0.3) * r * 0.3, y + Math.sin(a - 0.3) * r * 0.3],
        [x + Math.cos(a - 0.3) * r, y + Math.sin(a - 0.3) * r],
        [x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85],
        [x + Math.cos(a + 0.3) * r, y + Math.sin(a + 0.3) * r],
        [x + Math.cos(a + 0.3) * r * 0.3, y + Math.sin(a + 0.3) * r * 0.3],
      ],
      color,
      LINE * 0.6,
    );
  }
  ell(context, x, y, r * 0.3, r * 0.3, "#7b5fc4", LINE * 0.6);
}

function dahliaHead(context, x, y, r, color) {
  for (const [ring, count, size, tone] of [
    [0.68, 12, 0.36, -0.12],
    [0.42, 9, 0.3, 0],
    [0.18, 6, 0.24, 0.18],
  ]) {
    for (let index = 0; index < count; index += 1) {
      const a = (index / count) * TAU + ring;
      ell(
        context,
        x + Math.cos(a) * r * ring,
        y + Math.sin(a) * r * ring,
        r * size,
        r * size * 0.75,
        shade(color, tone),
        LINE * 0.6,
        a,
      );
    }
  }
  ell(context, x, y, r * 0.16, r * 0.16, "#f4c542", LINE * 0.6);
}

function roseHead(context, x, y, r, color) {
  ell(context, x, y, r, r * 0.9, color);
  context.beginPath();
  context.arc(x, y, r * 0.62, Math.PI * 0.9, Math.PI * 2.3);
  context.moveTo(x + r * 0.32, y);
  context.arc(x, y, r * 0.32, 0, Math.PI * 1.5);
  context.lineWidth = LINE * 0.7;
  context.strokeStyle = shade(color, -0.35);
  context.lineCap = "round";
  context.stroke();
  shine(context, x - r * 0.45, y - r * 0.4, r * 0.18, r * 0.11);
}

function helleboreHead(context, x, y, r, color, center) {
  flower(context, x, y, r, 5, color, center, { inner: 0.36, angle: -Math.PI / 2 });
  context.fillStyle = "#f4c542";
  for (let index = 0; index < 6; index += 1) {
    const a = (index / 6) * TAU;
    context.beginPath();
    context.arc(x + Math.cos(a) * r * 0.22, y + Math.sin(a) * r * 0.22, r * 0.06, 0, TAU);
    context.fill();
  }
}

function lavenderSpike(context, x, y, length, color, angle = 0) {
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  stroke(
    context,
    [
      [x, y],
      [x + dx * length, y + dy * length],
    ],
    GREENS.grey,
    0.03,
  );
  for (let index = 0; index < 6; index += 1) {
    const t = 0.45 + index * 0.1;
    const size = 0.055 * (1.1 - index * 0.08);
    for (const side of [-1, 1])
      ell(
        context,
        x + dx * length * t + side * size * 0.55,
        y + dy * length * t,
        size,
        size * 0.8,
        side > 0 ? color : shade(color, -0.15),
        LINE * 0.55,
      );
  }
}

// Główka słonecznika (`owl` — z sowią buzią w środku, która mruga).
function sunflowerHead(context, x, y, r, color, center, { owl = false, blink = false, petals = 14 } = {}) {
  for (const [offset, tone] of [
    [0.5, -0.15],
    [0, 0],
  ]) {
    for (let index = 0; index < petals; index += 1) {
      const a = ((index + offset) / petals) * TAU;
      ell(
        context,
        x + Math.cos(a) * r * 1.05,
        y + Math.sin(a) * r * 1.05,
        r * 0.55,
        r * 0.22,
        shade(color, tone),
        LINE * 0.6,
        a,
      );
    }
  }
  ell(context, x, y, r * 0.78, r * 0.78, center);
  if (owl) {
    // Sowia buzia: jaśniejsza „maska”, duże oczy, dzióbek; zamiast pestek — piórka.
    ell(context, x - r * 0.28, y - r * 0.05, r * 0.3, r * 0.32, shade(center, 0.35), 0);
    ell(context, x + r * 0.28, y - r * 0.05, r * 0.3, r * 0.32, shade(center, 0.35), 0);
    eye(context, x - r * 0.28, y - r * 0.08, r * 0.2, blink);
    eye(context, x + r * 0.28, y - r * 0.08, r * 0.2, blink);
    beak(context, x, y + r * 0.2, r * 0.11);
    ell(context, x - r * 0.52, y + r * 0.35, r * 0.1, r * 0.06, "#ff9fb2", 0);
    ell(context, x + r * 0.52, y + r * 0.35, r * 0.1, r * 0.06, "#ff9fb2", 0);
    return;
  }
  context.fillStyle = shade(center, 0.3);
  for (let index = 0; index < 14; index += 1) {
    const a = index * 2.39996;
    const d = Math.sqrt(index / 14) * r * 0.62;
    context.beginPath();
    context.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.06, 0, TAU);
    context.fill();
  }
}

// Pąk-jajko Pisklęcych pąków: od etapu 3 wygląda z niego pisklę.
function chickBud(context, x, y, r, shell, chick, blink, stage) {
  if (stage >= 3) {
    ell(context, x, y - r * 0.35, r * 0.62, r * 0.6, chick);
    if (stage === 4) {
      eye(context, x - r * 0.22, y - r * 0.45, r * 0.13, blink);
      eye(context, x + r * 0.22, y - r * 0.45, r * 0.13, blink);
      beak(context, x, y - r * 0.28, r * 0.09);
      // Czubek piórek na główce.
      stroke(
        context,
        [
          [x, y - r * 0.95],
          [x + r * 0.08, y - r * 1.15],
        ],
        INK,
        LINE * 0.7,
      );
    }
  }
  // Skorupka z zygzakiem.
  context.beginPath();
  context.moveTo(x - r * 0.7, y - r * 0.2);
  for (let index = 0; index <= 5; index += 1)
    context.lineTo(x - r * 0.7 + index * r * 0.28, y - r * (index % 2 ? 0.45 : 0.18));
  context.lineTo(x + r * 0.7, y - r * 0.2);
  context.quadraticCurveTo(x + r * 0.75, y + r * 0.55, x, y + r * 0.6);
  context.quadraticCurveTo(x - r * 0.75, y + r * 0.55, x - r * 0.7, y - r * 0.2);
  context.closePath();
  fillStroke(context, shell);
  shine(context, x - r * 0.35, y + r * 0.1, r * 0.1, r * 0.18, 0.2);
}

/** Miejsca kwiatów w kępce: środkowy najwyższy, boczne niższe — [x, y, skala]. */
function clumpHeads(h, count) {
  return [
    [0, -h, 1],
    [-0.2, -h * 0.74, 0.9],
    [0.2, -h * 0.66, 0.9],
  ].slice(0, count);
}

/** Łodyżki kępki od ziemi do kwiatów (cieńszy kontur — przy kafelku 48 px kontur nie zlewa się z łodyżką). */
function clumpStems(context, heads, green) {
  for (const [x, y] of heads)
    stalk(
      context,
      [
        [x * 0.2, 0],
        [x * 0.6, y * 0.5],
        [x, y],
      ],
      green,
      0.03,
      LINE * 0.7,
    );
}

// ---------- Rośliny ----------
// draw(kontekst, etap 2–4, mrugnięcie) — etap 2: młoda, 3: prawie gotowa, 4: gotowa z plonem.
// item(kontekst) — plon w kółku o promieniu ok. 0,45 wokół (0, 0).

const RED = "#e8465a";

export const PLANT_ART = {
  rzodkiewka: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.62, 0.85, 1][stage];
      rosette(context, [-1, -0.4, 0.35, 0.95], 0.42 * s, 0.15 * s, GREENS.leaf);
      if (stage >= 3) {
        const r = stage === 4 ? 0.17 : 0.1;
        ell(context, 0, -r * 0.55, r, r * 0.92, RED);
        ell(context, 0, r * 0.15, r * 0.45, r * 0.3, "#fff6e3", LINE * 0.7);
        shine(context, -r * 0.4, -r * 0.85, r * 0.25, r * 0.15);
      }
    },
    item(context) {
      for (const angle of [-0.5, 0, 0.5]) leaf(context, 0, -0.12, 0.3, 0.1, angle, GREENS.leaf);
      ell(context, 0, 0.08, 0.24, 0.22, RED);
      stroke(
        context,
        [
          [0, 0.28],
          [0.05, 0.42],
        ],
        INK,
        LINE,
      );
      ell(context, 0, 0.22, 0.12, 0.06, "#fff6e3", 0);
      shine(context, -0.09, -0.02, 0.06, 0.04);
    },
  },

  salata: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.55, 0.8, 1][stage];
      const outer = shade("#8fdcaa", -0.1);
      for (const [dx, angle] of [
        [-0.05, -1.25],
        [0.05, 1.25],
        [-0.02, -0.6],
        [0.02, 0.6],
      ])
        leaf(context, dx, -0.02, 0.36 * s, 0.2 * s, angle, outer, { vein: true });
      cloud(
        context,
        [
          [-0.12 * s, -0.17 * s, 0.15 * s],
          [0.12 * s, -0.17 * s, 0.15 * s],
          [0, -0.28 * s, 0.17 * s],
        ],
        "#8fdcaa",
      );
      leafMarks(
        context,
        [
          [0, -0.12 * s, 0.12 * s, 3.8, 5.6],
          [-0.1 * s, -0.24 * s, 0.08 * s],
        ],
        "#c7f0d2",
      );
    },
    item(context) {
      cloud(
        context,
        [
          [-0.18, 0.05, 0.2],
          [0.18, 0.05, 0.2],
          [0, -0.12, 0.24],
          [0, 0.12, 0.22],
        ],
        "#8fdcaa",
      );
      leafMarks(
        context,
        [
          [0, 0.1, 0.14, 3.6, 5.8],
          [0, -0.05, 0.1, 3.6, 5.8],
        ],
        "#c7f0d2",
        0.03,
      );
    },
  },

  marchew: {
    sprout: "blade",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      for (const angle of [-0.6, -0.2, 0.2, 0.6])
        frond(context, 0, -0.03, 0.5 * s, angle, GREENS.light, 0.06 * s + 0.012);
      if (stage >= 3) {
        const w = stage === 4 ? 0.13 : 0.08;
        context.beginPath();
        context.moveTo(-w, 0.04);
        context.quadraticCurveTo(-w * 1.05, -0.1, 0, -0.1);
        context.quadraticCurveTo(w * 1.05, -0.1, w, 0.04);
        context.closePath();
        fillStroke(context, "#ff9d4d");
        stroke(
          context,
          [
            [-w * 0.5, -0.01],
            [-w * 0.1, -0.01],
          ],
          "#e07a2c",
          0.015,
        );
      }
    },
    item(context) {
      for (const angle of [-0.45, 0, 0.45]) frond(context, 0.12, -0.18, 0.28, angle + 0.6, GREENS.light, 0.045);
      context.save();
      context.translate(0.05, -0.05);
      context.rotate(0.75);
      poly(
        context,
        [
          [-0.13, -0.18],
          [0.13, -0.18],
          [0.02, 0.36],
          [-0.02, 0.36],
        ],
        "#ff9d4d",
      );
      for (const y of [-0.06, 0.06, 0.18])
        stroke(
          context,
          [
            [-0.08 + y * 0.2, y],
            [-0.02, y + 0.01],
          ],
          "#e07a2c",
          0.02,
        );
      context.restore();
    },
  },

  groszek: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.55, 0.95, 1.1][stage];
      stake(context, 0.12, h);
      stalk(
        context,
        [
          [0, 0],
          [-0.12, -h * 0.5],
          [0.1, -h * 0.95],
        ],
        GREENS.leaf,
        0.025,
      );
      const pairs = stage === 2 ? 2 : 4;
      for (let index = 0; index < pairs; index += 1) {
        const y = -h * (0.18 + index * 0.2);
        const x = -0.06 + Math.sin(index * 1.7) * 0.05;
        leaf(context, x, y, 0.24, 0.12, -1.15, GREENS.light);
        leaf(context, x, y, 0.24, 0.12, 1.15, GREENS.light);
      }
      tendril(context, 0.2, -h * 0.75, 0.05);
      if (stage === 3) {
        flower(context, -0.18, -h * 0.55, 0.06, 4, "#ffffff", "#f4c542");
        flower(context, 0.2, -h * 0.4, 0.05, 4, "#f2e6ff", "#f4c542");
      }
      if (stage === 4) {
        pod(context, -0.22, -h * 0.62, 0.26, 0.3);
        pod(context, 0.24, -h * 0.5, 0.24, -0.25);
        pod(context, -0.08, -h * 0.32, 0.22, 0.15);
      }
    },
    item(context) {
      pod(context, -0.28, -0.36, 0.72, -0.5);
      pod(context, 0.02, -0.38, 0.7, -0.15, "#8fd27a");
    },
  },

  ziemniak: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.9, 1][stage];
      const tone = stage === 4 ? "#a8c96a" : GREENS.leaf;
      cloud(
        context,
        [
          [-0.2 * s, -0.22 * s, 0.17 * s],
          [0.2 * s, -0.22 * s, 0.17 * s],
          [0, -0.4 * s, 0.2 * s],
          [0, -0.15 * s, 0.17 * s],
        ],
        tone,
      );
      leafMarks(
        context,
        [
          [-0.12 * s, -0.3 * s, 0.1 * s],
          [0.12 * s, -0.4 * s, 0.1 * s],
          [0.08 * s, -0.18 * s, 0.09 * s],
        ],
        shade(tone, 0.35),
      );
      if (stage === 3) {
        flower(context, -0.1, -0.55, 0.06, 5, "#f2e6ff", "#f4c542");
        flower(context, 0.14, -0.5, 0.055, 5, "#ffffff", "#f4c542");
      }
      if (stage === 4) {
        tuber(context, -0.2, 0.0, 0.11, 0.08, "#d9b07e", -0.3);
        tuber(context, 0.18, 0.02, 0.12, 0.085, "#d9b07e", 0.2);
      }
    },
    item(context) {
      tuber(context, -0.12, 0.08, 0.22, 0.17, "#d9b07e", -0.3);
      tuber(context, 0.16, -0.1, 0.2, 0.15, "#e3bf8c", 0.4);
    },
  },

  truskawka: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.65, 0.9, 1][stage];
      for (const [dx, angle] of [
        [-0.08, -0.9],
        [0.08, 0.9],
        [0, -0.25],
        [0, 0.3],
      ]) {
        const tipX = dx + Math.sin(angle) * 0.22 * s;
        const tipY = -0.04 - Math.cos(angle) * 0.22 * s;
        stroke(
          context,
          [
            [0, -0.02],
            [tipX, tipY],
          ],
          GREENS.dark,
          0.02,
        );
        for (const turn of [-0.65, 0, 0.65])
          leaf(context, tipX, tipY, 0.2 * s, 0.12 * s, angle + turn, GREENS.leaf, { vein: true });
      }
      if (stage === 3) {
        flower(context, -0.26, -0.12, 0.06, 5, "#ffffff", "#f4c542");
        flower(context, 0.24, -0.16, 0.06, 5, "#ffffff", "#f4c542");
      }
      if (stage === 4) {
        strawberry(context, -0.27, -0.06, 0.085);
        strawberry(context, 0.27, -0.08, 0.085);
        strawberry(context, 0.02, 0.0, 0.075);
      }
    },
    item(context) {
      strawberry(context, -0.13, 0.05, 0.22);
      strawberry(context, 0.17, -0.06, 0.19, "#ff5a6e");
    },
  },

  pomidor: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.55, 0.95, 1.05][stage];
      stake(context, 0.18, h + 0.05);
      stalk(
        context,
        [
          [0, 0],
          [0.05, -h * 0.5],
          [0.0, -h],
        ],
        GREENS.dark,
        0.03,
      );
      cloud(
        context,
        [
          [-0.2, -h * 0.3, 0.16],
          [0.18, -h * 0.38, 0.16],
          [0, -h * 0.5, 0.18],
          [-0.14, -h * 0.68, 0.15],
          [0.12, -h * 0.78, 0.15],
          [0, -h * 0.9, 0.12],
        ].map(([x, y, r]) => [x, y, r * (stage === 2 ? 0.75 : 1)]),
        GREENS.leaf,
      );
      leafMarks(
        context,
        [
          [-0.12, -h * 0.4, 0.09],
          [0.1, -h * 0.75, 0.08],
        ],
        GREENS.light,
      );
      if (stage === 3) {
        roundFruit(context, -0.16, -h * 0.42, 0.07, "#9bd36a");
        flower(context, 0.18, -h * 0.65, 0.055, 5, "#f4c542", "#e0a51b");
      }
      if (stage === 4) {
        roundFruit(context, -0.17, -h * 0.4, 0.1, RED);
        roundFruit(context, 0.16, -h * 0.55, 0.095, RED);
        roundFruit(context, -0.04, -h * 0.78, 0.085, "#ff6b5e");
      }
    },
    item(context) {
      roundFruit(context, -0.12, 0.08, 0.24, RED);
      roundFruit(context, 0.2, -0.12, 0.17, "#ff6b5e");
    },
  },

  ogorek: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.55, 0.9, 1.0][stage];
      // Drabinka z patyków.
      for (const x of [-0.25, 0.25])
        roundRect(context, x - 0.02, -h - 0.05, 0.04, h + 0.07, 0.02, GREENS.stake, LINE * 0.7);
      for (let y = -0.25; y > -h; y -= 0.28)
        roundRect(context, -0.27, y - 0.015, 0.54, 0.03, 0.015, GREENS.stake, LINE * 0.6);
      stalk(
        context,
        [
          [0, 0],
          [-0.15, -h * 0.5],
          [0.12, -h * 0.95],
        ],
        GREENS.dark,
        0.022,
      );
      for (const [x, y, angle] of [
        [-0.12, -0.28, -1.0],
        [0.1, -0.45, 1.0],
        [-0.1, -0.65, -0.8],
        [0.12, -0.85, 0.7],
      ].filter(([, y]) => -y < h)) {
        leaf(context, x, y * (h / 0.9), 0.24, 0.16, angle, GREENS.leaf);
      }
      tendril(context, 0.25, -h * 0.55, 0.05);
      if (stage >= 3) flower(context, -0.2, -h * 0.75, 0.06, 5, "#f4c542", "#e0a51b");
      if (stage === 4) {
        for (const [x, y, angle] of [
          [-0.16, -0.48, 0.15],
          [0.16, -0.32, -0.2],
        ]) {
          context.save();
          context.translate(x, y);
          context.rotate(angle);
          roundRect(context, -0.055, -0.05, 0.11, 0.3, 0.055, "#3fae6a");
          context.fillStyle = "#8fd27a";
          for (const dy of [0.02, 0.1, 0.18]) {
            context.beginPath();
            context.arc(-0.02, dy, 0.012, 0, TAU);
            context.arc(0.025, dy + 0.04, 0.012, 0, TAU);
            context.fill();
          }
          context.restore();
        }
      }
    },
    item(context) {
      for (const [x, y, angle, color] of [
        [-0.12, 0, -0.6, "#3fae6a"],
        [0.12, 0.02, -0.35, "#2e8b57"],
      ]) {
        context.save();
        context.translate(x, y);
        context.rotate(angle);
        roundRect(context, -0.1, -0.38, 0.2, 0.72, 0.1, color);
        context.fillStyle = "#8fd27a";
        for (const dy of [-0.25, -0.1, 0.05, 0.2]) {
          context.beginPath();
          context.arc(-0.04, dy, 0.018, 0, TAU);
          context.arc(0.04, dy + 0.07, 0.018, 0, TAU);
          context.fill();
        }
        context.restore();
      }
    },
  },

  papryka: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.9, 1][stage];
      cloud(
        context,
        [
          [-0.24 * s, -0.24 * s, 0.17 * s],
          [0.24 * s, -0.26 * s, 0.17 * s],
          [0, -0.42 * s, 0.2 * s],
          [0, -0.18 * s, 0.16 * s],
        ],
        GREENS.leaf,
      );
      leafMarks(
        context,
        [
          [-0.16 * s, -0.3 * s, 0.1 * s],
          [0.1 * s, -0.46 * s, 0.1 * s],
        ],
        GREENS.light,
      );
      const peppers =
        stage === 4
          ? [
              [-0.24, -0.16, "#d9303e"],
              [0.24, -0.2, "#e8465a"],
              [0.02, -0.34, "#d9303e"],
            ]
          : stage === 3
            ? [[-0.18, -0.2, "#6fbf4a"]]
            : [];
      for (const [x, y, color] of peppers) bellPepper(context, x, y, stage === 4 ? 0.1 : 0.07, color);
    },
    item(context) {
      bellPepper(context, -0.12, 0.02, 0.24, "#d9303e");
      bellPepper(context, 0.18, -0.08, 0.18, "#f4c542");
    },
  },

  cukinia: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.9, 1][stage];
      for (const [angle, length] of [
        [-1.25, 0.5],
        [1.2, 0.5],
        [-0.55, 0.45],
        [0.5, 0.48],
        [0, 0.42],
      ]) {
        leaf(context, 0, -0.02, length * s, 0.2 * s, angle, GREENS.dark, { vein: true });
      }
      context.fillStyle = "rgba(255, 255, 255, 0.35)";
      for (const [x, y] of [
        [-0.25, -0.12],
        [0.22, -0.2],
        [0.05, -0.3],
      ]) {
        context.beginPath();
        context.arc(x * s, y * s, 0.025 * s, 0, TAU);
        context.fill();
      }
      if (stage >= 3) star(context, 0, -0.28 * s, 0.1, 5, 0.5, "#f4c542", LINE * 0.8);
      if (stage === 4) zucchini(context, 0.15, -0.02, 0.36, -0.25);
    },
    item(context) {
      zucchini(context, -0.05, 0.05, 0.85, -0.6);
    },
  },

  kukurydza: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.55, 1.0, 1.12][stage];
      stalk(
        context,
        [
          [0, 0],
          [0.02, -h * 0.5],
          [0, -h],
        ],
        "#7cc96a",
        0.05,
      );
      for (let index = 0; index < (stage === 2 ? 3 : 5); index += 1) {
        const side = index % 2 ? 1 : -1;
        const y = -h * (0.12 + index * 0.16);
        context.save();
        context.translate(0, y);
        context.beginPath();
        context.moveTo(0, 0);
        context.quadraticCurveTo(side * 0.3, -0.18, side * 0.42, 0.02);
        context.quadraticCurveTo(side * 0.28, -0.08, 0, 0.05);
        context.closePath();
        fillStroke(context, index % 2 ? GREENS.leaf : GREENS.dark);
        context.restore();
      }
      if (stage >= 3) {
        // Wiecha na czubku.
        for (const angle of [-0.5, -0.2, 0.15, 0.45])
          stroke(
            context,
            [
              [0, -h],
              [Math.sin(angle) * 0.14, -h - Math.cos(angle) * 0.14],
            ],
            "#e0b84a",
            0.025,
          );
      }
      if (stage === 4) cob(context, 0.12, -h * 0.5, 0.15, 0.4);
    },
    item(context) {
      cob(context, 0, 0.05, 0.3, -0.5);
    },
  },

  arbuz: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.9, 1][stage];
      for (const [angle, length] of [
        [-1.3, 0.42],
        [1.3, 0.42],
        [-0.5, 0.36],
        [0.55, 0.38],
      ])
        leaf(context, 0, -0.03, length * s, 0.14 * s, angle, GREENS.leaf);
      tendril(context, 0.3 * s, -0.25 * s, 0.05);
      if (stage === 3) melon(context, -0.12, -0.08, 0.12, 0.09);
      if (stage === 4) melon(context, -0.05, -0.12, 0.27, 0.2);
    },
    item(context) {
      // Kawałek arbuza obok całego.
      melon(context, -0.08, -0.05, 0.3, 0.24);
      context.beginPath();
      context.moveTo(0.02, 0.32);
      context.arc(0.22, 0.2, 0.22, Math.PI * 0.2, Math.PI * 1.0, true);
      context.closePath();
      fillStroke(context, "#3fae6a");
      context.beginPath();
      context.moveTo(0.05, 0.28);
      context.arc(0.22, 0.2, 0.18, Math.PI * 0.2, Math.PI * 1.0, true);
      context.closePath();
      fillStroke(context, "#ff6f7f", 0);
      context.fillStyle = INK;
      for (const [x, y] of [
        [0.15, 0.27],
        [0.25, 0.3],
        [0.32, 0.25],
      ]) {
        context.beginPath();
        context.ellipse(x, y, 0.012, 0.02, 0, 0, TAU);
        context.fill();
      }
    },
  },

  slonecznik: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.5, 0.85, 0.95][stage];
      stalk(
        context,
        [
          [0, 0],
          [0.05, -h * 0.5],
          [0.03, -h],
        ],
        GREENS.dark,
        0.04,
      );
      for (const [y, side] of [
        [0.3, -1],
        [0.5, 1],
        [0.72, -1],
      ].slice(0, stage === 2 ? 2 : 3))
        leaf(context, 0.03, -h * y, 0.28, 0.14, side * 1.1, GREENS.leaf);
      if (stage === 3) {
        ell(context, 0.03, -h, 0.11, 0.1, GREENS.dark);
        star(context, 0.03, -h, 0.13, 8, 0.6, "#c9d66a", LINE * 0.7);
        ell(context, 0.03, -h, 0.07, 0.07, GREENS.dark, LINE * 0.7);
      }
      if (stage === 4) sunflowerHead(context, 0.04, -h, 0.17, "#f4c542", "#7a4b2a");
    },
    item(context) {
      stalk(
        context,
        [
          [0.05, 0.45],
          [0, 0.0],
        ],
        GREENS.dark,
        0.04,
      );
      leaf(context, 0.03, 0.3, 0.2, 0.1, 1.2, GREENS.leaf);
      sunflowerHead(context, 0, -0.08, 0.22, "#f4c542", "#7a4b2a");
    },
  },

  dynia: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.9, 1][stage];
      cloud(
        context,
        [
          [-0.25 * s, -0.18 * s, 0.15 * s],
          [0.25 * s, -0.2 * s, 0.15 * s],
          [0, -0.3 * s, 0.17 * s],
        ],
        GREENS.dark,
      );
      leafMarks(
        context,
        [
          [-0.22 * s, -0.2 * s, 0.09 * s],
          [0.05 * s, -0.32 * s, 0.1 * s],
        ],
        GREENS.leaf,
      );
      tendril(context, -0.38 * s, -0.08, 0.05);
      if (stage === 3) {
        pumpkin(context, 0.1, -0.08, 0.1, "#9bd36a");
        star(context, -0.12, -0.4 * s, 0.07, 5, 0.5, "#f4c542", LINE * 0.7);
      }
      if (stage === 4) pumpkin(context, 0.02, -0.12, 0.24, "#f08a24");
    },
    item(context) {
      pumpkin(context, 0, 0.04, 0.36, "#f08a24");
    },
  },

  kapusta: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      for (const angle of [-1.35, 1.35, -0.75, 0.75])
        leaf(context, 0, -0.04, 0.4 * s, 0.22 * s, angle, GREENS.blue, { vein: true });
      if (stage >= 3) {
        ell(context, 0, -0.18 * s, 0.24 * s, 0.2 * s, "#b9eac2");
        context.beginPath();
        context.arc(-0.08 * s, -0.12 * s, 0.17 * s, -1.2, 0.6);
        context.moveTo(0.18 * s, -0.12 * s);
        context.arc(0.06 * s, -0.12 * s, 0.13 * s, 0, 2.1);
        context.lineWidth = 0.02;
        context.strokeStyle = "#7dc49a";
        context.stroke();
        shine(context, -0.1 * s, -0.27 * s, 0.06 * s, 0.035 * s);
      } else leaf(context, 0, -0.04, 0.3 * s, 0.18 * s, 0, GREENS.blue);
    },
    item(context) {
      for (const angle of [-1.2, 1.2]) leaf(context, 0, 0.18, 0.4, 0.22, angle, GREENS.blue);
      ell(context, 0, -0.02, 0.32, 0.29, "#b9eac2");
      context.beginPath();
      context.arc(-0.1, 0.04, 0.22, -1.2, 0.6);
      context.moveTo(0.26, 0.04);
      context.arc(0.08, 0.04, 0.18, 0, 2.1);
      context.lineWidth = 0.03;
      context.strokeStyle = "#7dc49a";
      context.stroke();
      shine(context, -0.13, -0.15, 0.08, 0.05);
    },
  },

  burak: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.7, 0.9, 1][stage];
      for (const angle of [-0.85, -0.3, 0.3, 0.85]) {
        const tipX = Math.sin(angle) * 0.18 * s;
        const tipY = -Math.cos(angle) * 0.18 * s;
        stroke(
          context,
          [
            [0, -0.03],
            [tipX, tipY],
          ],
          "#b23a6a",
          0.025,
        );
        leaf(context, tipX, tipY, 0.3 * s, 0.13 * s, angle, "#4f9a5a", { vein: false });
        stroke(
          context,
          [
            [tipX, tipY],
            [tipX + Math.sin(angle) * 0.22 * s, tipY - Math.cos(angle) * 0.22 * s],
          ],
          "#b23a6a",
          0.014,
        );
      }
      if (stage >= 3) {
        const r = stage === 4 ? 0.15 : 0.09;
        ell(context, 0, -r * 0.35, r, r * 0.85, "#9b2d5a");
        shine(context, -r * 0.4, -r * 0.6, r * 0.25, r * 0.15);
      }
    },
    item(context) {
      for (const angle of [-0.4, 0.1, 0.5]) {
        stroke(
          context,
          [
            [0, -0.12],
            [Math.sin(angle) * 0.15, -0.12 - Math.cos(angle) * 0.15],
          ],
          "#b23a6a",
          0.03,
        );
        leaf(context, Math.sin(angle) * 0.15, -0.12 - Math.cos(angle) * 0.15, 0.2, 0.09, angle, "#4f9a5a", {
          vein: false,
        });
      }
      context.beginPath();
      context.moveTo(0, 0.42);
      context.bezierCurveTo(-0.38, 0.2, -0.26, -0.16, 0, -0.14);
      context.bezierCurveTo(0.26, -0.16, 0.38, 0.2, 0, 0.42);
      fillStroke(context, "#9b2d5a");
      shine(context, -0.1, 0.0, 0.07, 0.04);
    },
  },

  brokul: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      for (const angle of [-1.2, 1.2, -0.6, 0.6])
        leaf(context, 0, -0.03, 0.42 * s, 0.17 * s, angle, GREENS.blue, { vein: true });
      if (stage >= 3) {
        const r = stage === 4 ? 1 : 0.6;
        stalk(
          context,
          [
            [0, -0.03],
            [0, -0.25 * s],
          ],
          "#9fd6a3",
          0.06 * r,
        );
        floret(context, 0, -0.3 * s, 0.2 * r);
      }
    },
    item(context) {
      roundRect(context, -0.08, -0.05, 0.16, 0.42, 0.06, "#9fd6a3");
      floret(context, 0, -0.12, 0.38);
    },
  },

  zurawina: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.65, 0.9, 1][stage];
      cloud(
        context,
        [
          [-0.25 * s, -0.12 * s, 0.13 * s],
          [0.25 * s, -0.12 * s, 0.13 * s],
          [-0.08 * s, -0.22 * s, 0.15 * s],
          [0.12 * s, -0.24 * s, 0.14 * s],
        ],
        "#4f8a3c",
      );
      context.fillStyle = "#7fb35f";
      for (let index = 0; index < 12; index += 1) {
        const a = index * 2.4;
        context.beginPath();
        context.ellipse(Math.cos(a) * 0.26 * s, -0.17 * s + Math.sin(a) * 0.09 * s, 0.025 * s, 0.014 * s, a, 0, TAU);
        context.fill();
      }
      if (stage === 3)
        for (const [x, y] of [
          [-0.15, -0.2],
          [0.18, -0.25],
        ])
          flower(context, x, y, 0.045, 4, "#ffd6e0", "#d9303e");
      if (stage === 4)
        for (const [x, y] of [
          [-0.3, -0.12],
          [-0.12, -0.28],
          [0.05, -0.18],
          [0.2, -0.3],
          [0.3, -0.1],
          [-0.02, -0.05],
          [0.15, -0.08],
        ])
          berry(context, x, y, 0.05, "#d9303e");
    },
    item(context) {
      for (const [x, y, r] of [
        [-0.18, 0.12, 0.14],
        [0.12, 0.14, 0.15],
        [-0.02, -0.1, 0.15],
        [0.22, -0.12, 0.12],
        [-0.25, -0.12, 0.11],
      ])
        berry(context, x, y, r, "#d9303e");
    },
  },

  jarmuz: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.9, 1][stage];
      for (const angle of [-0.85, -0.3, 0.3, 0.85, 0])
        curlyLeaf(context, 0, -0.03, 0.48 * s, angle, "#3d7b5b", "#9b6ddb");
      if (stage === 4) {
        // Szron na brzegach liści (zima).
        context.fillStyle = "rgba(255, 255, 255, 0.85)";
        for (const [x, y] of [
          [-0.3, -0.36],
          [0.28, -0.4],
          [0.02, -0.5],
        ]) {
          context.beginPath();
          context.arc(x * s, y * s, 0.018, 0, TAU);
          context.fill();
        }
      }
    },
    item(context) {
      for (const angle of [-0.45, 0.05, 0.5]) curlyLeaf(context, 0, 0.38, 0.75, angle, "#3d7b5b", "#9b6ddb");
    },
  },

  czosnek: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.5, 0.8, 0.85][stage];
      for (const angle of [-0.4, -0.12, 0.15, 0.42]) {
        const tip = stage === 4 ? "#c9d66a" : "#7fb37a";
        context.beginPath();
        context.moveTo(-0.03, -0.02);
        context.quadraticCurveTo(
          Math.sin(angle) * h * 0.4 - 0.02,
          -h * 0.5,
          Math.sin(angle) * h * 0.7,
          -h * Math.cos(angle * 0.6),
        );
        context.quadraticCurveTo(Math.sin(angle) * h * 0.4 + 0.06, -h * 0.5, 0.03, -0.02);
        context.closePath();
        fillStroke(context, tip, LINE * 0.8);
      }
      if (stage >= 3) garlicBulb(context, 0, -0.02, stage === 4 ? 0.14 : 0.09);
    },
    item(context) {
      garlicBulb(context, 0, 0.12, 0.34);
    },
  },

  sowiSlonecznik: {
    sprout: "round",
    draw(context, stage, blink) {
      const h = [0, 0, 0.5, 0.82, 0.92][stage];
      stalk(
        context,
        [
          [0, 0],
          [-0.05, -h * 0.5],
          [0, -h],
        ],
        GREENS.dark,
        0.04,
      );
      for (const [y, side] of [
        [0.3, 1],
        [0.55, -1],
      ])
        leaf(context, -0.02, -h * y, 0.28, 0.14, side * 1.1, GREENS.leaf);
      if (stage === 3) {
        ell(context, 0, -h, 0.12, 0.11, "#b07a52");
        eye(context, -0.045, -h - 0.01, 0.03, true);
        eye(context, 0.045, -h - 0.01, 0.03, true);
      }
      if (stage === 4) sunflowerHead(context, 0, -h, 0.19, "#f4c542", "#b07a52", { owl: true, blink, petals: 12 });
    },
    item(context, blink) {
      sunflowerHead(context, 0, 0, 0.26, "#f4c542", "#b07a52", { owl: true, blink, petals: 12 });
    },
  },

  // ---------- Ogród ----------

  tulipan: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.42, 0.62, 0.7][stage];
      const heads = clumpHeads(h, stage === 2 ? 1 : 3);
      leaf(context, -0.03, -0.02, 0.4 * (h / 0.7), 0.13, -0.55, GREENS.blue);
      leaf(context, 0.03, -0.02, 0.36 * (h / 0.7), 0.12, 0.55, GREENS.blue);
      clumpStems(context, heads, GREENS.blue);
      for (const [x, y, r] of heads) {
        if (stage === 3) ell(context, x, y - 0.05, 0.055 * r, 0.085 * r, "#9bd36a", LINE * 0.8);
        if (stage === 4) tulipHead(context, x, y - 0.06, 0.15 * r, x ? "#ff6f7f" : "#e8465a");
      }
    },
    item(context) {
      bouquet(context, (x, y) => tulipHead(context, x, y, 0.16, "#e8465a"), GREENS.blue);
    },
  },

  zonkil: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.42, 0.62, 0.7][stage];
      for (const angle of [-0.35, -0.1, 0.2, 0.4])
        leaf(context, 0, -0.02, h * 0.8, 0.065, angle, GREENS.blue, { vein: false });
      if (stage === 2) return;
      const heads = clumpHeads(h, 3);
      clumpStems(context, heads, GREENS.blue);
      for (const [x, y, r] of heads) {
        if (stage === 3) ell(context, x + 0.03, y, 0.05 * r, 0.08 * r, "#e6d68a", LINE * 0.8, 1.0);
        if (stage === 4) daffodilHead(context, x, y, 0.15 * r, "#f4c542");
      }
    },
    item(context) {
      bouquet(context, (x, y) => daffodilHead(context, x, y, 0.17, "#f4c542"), GREENS.blue);
    },
  },

  mak: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.42, 0.66, 0.74][stage];
      rosette(context, [-1.1, 1.1, -0.55, 0.55], 0.26, 0.08, GREENS.grey, -0.02, false);
      if (stage === 2) return;
      const heads = clumpHeads(h, stage === 3 ? 2 : 3);
      clumpStems(context, heads, GREENS.grey);
      for (const [x, y, r] of heads) {
        if (stage === 3) ell(context, x + 0.02, y + 0.03, 0.05 * r, 0.075 * r, "#9fbe8a", LINE * 0.8, -0.4);
        if (stage === 4) poppyHead(context, x, y, 0.16 * r, x ? "#ff5a5f" : "#e8394a");
      }
    },
    item(context) {
      bouquet(context, (x, y) => poppyHead(context, x, y, 0.18, "#e8394a"), GREENS.grey);
    },
  },

  chaber: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.42, 0.64, 0.72][stage];
      for (const angle of [-0.9, 0.9, -0.4, 0.4])
        leaf(context, 0, -0.04, 0.28, 0.065, angle, GREENS.grey, { vein: false });
      if (stage === 2) return;
      const heads = clumpHeads(h, 3);
      clumpStems(context, heads, GREENS.grey);
      for (const [x, y, r] of heads) {
        if (stage === 3) ell(context, x, y, 0.05 * r, 0.06 * r, "#9fbe8a", LINE * 0.8);
        if (stage === 4) cornflowerHead(context, x, y, 0.13 * r, "#5aa9ea");
      }
    },
    item(context) {
      bouquet(context, (x, y) => cornflowerHead(context, x, y, 0.15, "#5aa9ea"), GREENS.grey, 3);
    },
  },

  lawenda: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.45, 0.7, 0.8][stage];
      cloud(
        context,
        [
          [-0.15, -0.08, 0.1],
          [0.15, -0.08, 0.1],
          [0, -0.12, 0.12],
        ],
        GREENS.grey,
      );
      if (stage === 2) return;
      for (const angle of [-0.45, -0.22, 0, 0.22, 0.45]) {
        lavenderSpike(context, 0, -0.12, h * (stage === 3 ? 0.7 : 0.85), stage === 3 ? "#c9c0ec" : "#9b8ae0", angle);
      }
    },
    item(context) {
      for (const angle of [-0.3, 0, 0.3]) lavenderSpike(context, 0, 0.42, 0.85, "#9b8ae0", angle);
      roundRect(context, -0.1, 0.2, 0.2, 0.07, 0.03, "#ff9fb2", LINE * 0.8);
    },
  },

  dalia: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      cloud(
        context,
        [
          [-0.2 * s, -0.22 * s, 0.15 * s],
          [0.2 * s, -0.24 * s, 0.15 * s],
          [0, -0.38 * s, 0.17 * s],
        ],
        GREENS.dark,
      );
      leafMarks(
        context,
        [
          [-0.15 * s, -0.25 * s, 0.09 * s],
          [0.1 * s, -0.4 * s, 0.1 * s],
        ],
        GREENS.leaf,
      );
      if (stage === 3) {
        ell(context, -0.12, -0.58, 0.06, 0.06, shade("#ff6f91", 0.2));
        ell(context, 0.14, -0.52, 0.05, 0.05, shade("#ff6f91", 0.2));
      }
      if (stage === 4) {
        dahliaHead(context, -0.12, -0.62, 0.17, "#ff6f91");
        dahliaHead(context, 0.2, -0.48, 0.12, "#ff8fa8");
      }
    },
    item(context) {
      bouquet(context, (x, y) => dahliaHead(context, x, y, 0.2, "#ff6f91"), GREENS.dark, 1);
    },
  },

  wrzos: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.65, 0.9, 1][stage];
      cloud(
        context,
        [
          [-0.22 * s, -0.12 * s, 0.13 * s],
          [0.22 * s, -0.12 * s, 0.13 * s],
          [0, -0.22 * s, 0.16 * s],
        ],
        "#4f7a4c",
      );
      if (stage === 2) return;
      const color = stage === 4 ? "#b27be0" : "#d7b9ef";
      for (let index = 0; index < (stage === 4 ? 22 : 10); index += 1) {
        const a = index * 2.399;
        const d = Math.sqrt((index + 0.5) / 22);
        ell(
          context,
          Math.cos(a) * 0.3 * d * s,
          -0.17 * s + Math.sin(a) * 0.13 * d * s - 0.04,
          0.03,
          0.035,
          color,
          LINE * 0.5,
        );
      }
    },
    item(context) {
      for (const angle of [-0.35, 0, 0.35]) {
        const tipX = Math.sin(angle) * 0.7;
        const tipY = 0.4 - Math.cos(angle) * 0.7;
        stroke(
          context,
          [
            [0, 0.4],
            [tipX, tipY],
          ],
          "#6b4b3a",
          0.025,
        );
        for (let index = 0; index < 6; index += 1) {
          const t = 0.35 + index * 0.11;
          ell(
            context,
            tipX * t + (index % 2 ? 0.03 : -0.03),
            0.4 + (tipY - 0.4) * t,
            0.04,
            0.045,
            "#b27be0",
            LINE * 0.5,
          );
        }
      }
    },
  },

  ciemiernik: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      for (const angle of [-1.1, -0.55, 0, 0.55, 1.1])
        leaf(context, 0, -0.03, 0.36 * s, 0.09 * s, angle, "#2e6b4a", { vein: true });
      if (stage === 3) ell(context, 0.12, -0.38, 0.05, 0.06, "#e8f0d8", LINE * 0.8);
      if (stage === 4) {
        helleboreHead(context, -0.14, -0.38, 0.14, "#fffaf2", "#c9d66a");
        helleboreHead(context, 0.17, -0.3, 0.13, "#ffe3ec", "#c9d66a");
      }
    },
    item(context) {
      bouquet(context, (x, y) => helleboreHead(context, x, y, 0.15, "#fffaf2", "#c9d66a"), "#2e6b4a", 2);
    },
  },

  roza: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      cloud(
        context,
        [
          [-0.2 * s, -0.25 * s, 0.15 * s],
          [0.2 * s, -0.28 * s, 0.15 * s],
          [0, -0.45 * s, 0.17 * s],
          [0, -0.18 * s, 0.14 * s],
        ],
        "#3f8b4f",
      );
      leafMarks(
        context,
        [
          [-0.14 * s, -0.3 * s, 0.09 * s],
          [0.12 * s, -0.48 * s, 0.09 * s],
        ],
        "#6fb86a",
      );
      if (stage === 3) {
        ell(context, -0.15, -0.5, 0.045, 0.06, "#ff8f9e", LINE * 0.8);
        ell(context, 0.18, -0.42, 0.04, 0.055, "#ff8f9e", LINE * 0.8);
      }
      if (stage === 4) {
        roseHead(context, -0.17, -0.48, 0.1, "#e8465a");
        roseHead(context, 0.18, -0.4, 0.09, "#e8465a");
        roseHead(context, 0.0, -0.66, 0.085, "#ff6f7f");
      }
    },
    item(context) {
      bouquet(context, (x, y) => roseHead(context, x, y, 0.15, "#e8465a"), "#3f8b4f", 1);
    },
  },

  // Roślina premium (nasiona za Wypluffki): niebieskawe liście otulają kremową różyczkę z „kalafiorowymi” guzkami.
  kalafior: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      for (const angle of [-1.3, 1.3, -0.75, 0.75])
        leaf(context, 0, -0.04, 0.42 * s, 0.2 * s, angle, GREENS.blue, { vein: true });
      if (stage >= 3) cauliflower(context, 0, -0.2 * s, stage === 4 ? 0.22 : 0.13);
      else leaf(context, 0, -0.04, 0.3 * s, 0.17 * s, 0, GREENS.blue);
      if (stage >= 3)
        for (const side of [-1, 1])
          leaf(context, side * 0.05, -0.04, 0.22 * s, 0.11 * s, side * 0.6, shade(GREENS.blue, -0.1));
    },
    item(context) {
      for (const angle of [-1.2, -0.5, 0.5, 1.2]) leaf(context, 0, 0.2, 0.34, 0.15, angle, GREENS.blue);
      cauliflower(context, 0, -0.02, 0.33);
      for (const side of [-1, 1]) leaf(context, side * 0.08, 0.3, 0.3, 0.13, side * 0.45, shade(GREENS.blue, -0.1));
    },
  },

  // Roślina premium: główka kózki z kalafiorem zamiast czupryny, wyrasta spomiędzy liści (mruga jak rośliny „sowie”).
  koziKalafior: {
    sprout: "round",
    draw(context, stage, blink) {
      // Do etapu 2 — dokładnie jak Kalafior (niespodzianka: kózka pokazuje się dopiero na etapie 3).
      if (stage === 2) return PLANT_ART.kalafior.draw(context, stage);
      const s = [0, 0, 0.6, 0.85, 1][stage];
      for (const angle of [-1.3, 1.3, -0.75, 0.75])
        leaf(context, 0, -0.04, 0.42 * s, 0.2 * s, angle, GREENS.blue, { vein: true });
      // Główka wystaje ponad liście, a dwa przednie listki tylko obejmują bródkę.
      goatHead(context, 0, stage === 4 ? -0.36 : -0.24, stage === 4 ? 0.2 : 0.13, stage === 4 ? blink : true);
      for (const side of [-1, 1])
        leaf(context, side * 0.04, -0.03, 0.2 * s, 0.1 * s, side * 0.75, shade(GREENS.blue, -0.1));
    },
    item(context, blink) {
      for (const angle of [-1.15, 1.15]) leaf(context, 0, 0.32, 0.32, 0.14, angle, GREENS.blue);
      goatHead(context, 0, 0.04, 0.3, blink);
    },
  },

  pisklecePaki: {
    sprout: "round",
    draw(context, stage, blink) {
      const h = [0, 0, 0.45, 0.65, 0.75][stage];
      const buds = [
        [0, -h],
        [-0.22, -h * 0.72],
        [0.22, -h * 0.8],
      ];
      for (const [x, y] of buds)
        stroke(
          context,
          [
            [0, 0],
            [x * 0.5, y * 0.6],
            [x, y],
          ],
          GREENS.leaf,
          0.028,
        );
      leaf(context, 0, -0.03, 0.22, 0.08, -0.9, GREENS.leaf);
      leaf(context, 0, -0.03, 0.22, 0.08, 0.9, GREENS.leaf);
      for (const [x, y] of buds) chickBud(context, x, y, stage === 4 ? 0.15 : 0.11, "#fff6e3", "#ffd84d", blink, stage);
    },
    item(context, blink) {
      chickBud(context, -0.15, 0.12, 0.25, "#fff6e3", "#ffd84d", blink, 4);
      chickBud(context, 0.2, 0.0, 0.2, "#fff6e3", "#ffe27a", blink, 4);
    },
  },

  // ---------- Analiza 12, etap R3 — pole wiosną i zimą ----------

  // Szpinak: rozeta ciemnozielonych liści-łyżeczek na krótkich ogonkach.
  szpinak: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      const outer = stage === 2 ? [-1.1, -0.4, 0.4, 1.1] : [-1.3, -0.8, -0.3, 0.3, 0.8, 1.3];
      for (const angle of outer) spinachLeaf(context, 0, -0.02, 0.42 * s, angle, "#3f8b5b");
      if (stage >= 3)
        for (const angle of [-0.5, 0.05, 0.55]) spinachLeaf(context, 0, -0.02, 0.34 * s, angle, "#4f9e6a");
      if (stage === 4) shine(context, -0.1, -0.33, 0.05, 0.022, -0.6);
    },
    item(context) {
      for (const angle of [-0.75, 0.75, -0.25, 0.25])
        spinachLeaf(context, 0, 0.4, 0.66, angle, Math.abs(angle) > 0.5 ? "#3f8b5b" : "#4f9e6a");
      roundRect(context, -0.09, 0.27, 0.18, 0.08, 0.035, "#ff9fb2", LINE * 0.8);
    },
  },

  // Cebula: szczypior (rurki) i złota cebulka wystająca z ziemi.
  cebula: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.45, 0.68, 0.74][stage];
      const green = stage === 4 ? "#a9c96a" : "#72bd68";
      for (const angle of [-0.38, -0.12, 0.14, 0.4]) chive(context, 0, -0.06, h, angle, green);
      if (stage >= 3) onionBulb(context, 0, -0.05, stage === 4 ? 0.15 : 0.09, "#e0a14a");
    },
    item(context) {
      for (const angle of [-0.2, 0.15]) chive(context, -0.02, -0.2, 0.26, angle, "#a9c96a");
      onionBulb(context, -0.02, 0.1, 0.28, "#e0a14a");
    },
  },

  // Rabarbar: wielkie falowane liście na grubych różowych łodygach (odrasta — zbiera się łodygi).
  rabarbar: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      const stems = stage === 2 ? [-0.55, 0.05, 0.6] : [-0.8, -0.35, 0.05, 0.45, 0.85];
      const length = (stage === 4 ? 0.42 : 0.36) * s;
      for (const angle of stems) {
        const tipX = Math.sin(angle) * length;
        const tipY = -0.03 - Math.cos(angle) * length;
        stalk(
          context,
          [
            [0, -0.02],
            [tipX * 0.45, tipY * 0.6],
            [tipX, tipY],
          ],
          stage === 4 ? "#e0607e" : "#e88aa0",
          0.035 + 0.02 * s,
        );
        rhubarbLeaf(context, tipX, tipY, 0.3 * s, angle, "#4f9a5a");
      }
    },
    item(context) {
      for (const [x, angle, tone] of [
        [-0.12, -0.32, -0.05],
        [0.02, -0.04, 0.1],
        [0.14, 0.26, 0],
      ]) {
        context.save();
        context.translate(x, 0.4);
        context.rotate(angle);
        roundRect(context, -0.05, -0.74, 0.1, 0.74, 0.05, shade("#e0607e", tone));
        stroke(
          context,
          [
            [0.012, -0.66],
            [0.012, -0.08],
          ],
          shade("#e0607e", 0.4),
          0.016,
        );
        ell(context, 0, -0.74, 0.05, 0.022, "#f4b3c2", LINE * 0.7);
        shine(context, -0.022, -0.45, 0.012, 0.14, 0);
        context.restore();
      }
      roundRect(context, -0.15, 0.16, 0.3, 0.07, 0.03, "#ff9fb2", LINE * 0.8);
    },
  },

  // Szparagi: zielone pędy z fioletowymi czubkami, za nimi pierzaste gałązki (odrastają — zbiera się pędy).
  szparagi: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.34, 0.56, 0.66][stage];
      ell(context, 0, -0.01, 0.28, 0.06, shade(GREENS.soil, 0.12), LINE * 0.8);
      const spears =
        stage === 2
          ? [
              [-0.06, 0.8],
              [0.07, 0.62],
            ]
          : [
              [-0.21, 0.6],
              [-0.1, 0.86],
              [0.01, 1],
              [0.12, 0.78],
              [0.22, 0.56],
            ];
      for (const [x, k] of spears) spear(context, x, 0, h * k, x * 0.5, stage === 4 ? "#9b6ddb" : "#b9a0e8");
    },
    item(context) {
      for (const [x, k] of [
        [-0.15, 0.86],
        [-0.05, 1],
        [0.05, 0.94],
        [0.15, 0.82],
      ])
        spear(context, x, 0.42, 0.8 * k, x * 0.45, "#9b6ddb");
      roundRect(context, -0.2, 0.18, 0.4, 0.08, 0.04, "#ff9fb2", LINE * 0.8);
    },
  },

  // Roszponka: kępki małych łyżeczkowych listków, zimą z iskierkami szronu na brzegach.
  roszponka: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      const tufts =
        stage === 2
          ? [[0, -0.02, 1]]
          : [
              [-0.21, -0.01, 0.8],
              [0.21, -0.01, 0.8],
              [0, -0.03, 1],
            ];
      for (const [x, y, k] of tufts)
        for (const angle of [-1.15, 1.15, -0.55, 0.55, 0])
          leaf(context, x, y, 0.27 * s * k, 0.15 * s * k, angle, angle ? "#5cb85f" : "#6fc46a");
      if (stage === 4)
        frost(context, [
          [-0.38, -0.16],
          [0.36, -0.2],
          [-0.05, -0.3],
          [0.14, -0.28],
        ]);
    },
    item(context) {
      for (const [x, y, k] of [
        [-0.16, 0.14, 0.85],
        [0.16, 0.12, 0.85],
        [0, -0.04, 1],
      ])
        for (const angle of [-1.3, 1.3, -0.65, 0.65, 0])
          leaf(context, x, y, 0.3 * k, 0.17 * k, angle, angle ? "#5cb85f" : "#6fc46a");
      frost(context, [
        [-0.34, 0.0],
        [0.3, -0.16],
        [0.02, -0.33],
      ]);
    },
  },

  // Rzodkiew zimowa: czarna rzodkiew w rozecie liści; na obrazku plonu — z plasterkiem o białym środku.
  rzodkiewZimowa: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.65, 0.9, 1][stage];
      rosette(context, [-1.05, -0.5, 0, 0.5, 1.05], 0.46 * s, 0.17 * s, GREENS.dark);
      if (stage >= 3) {
        const r = stage === 4 ? 0.17 : 0.1;
        blackRadish(context, 0, -r * 0.45, r);
      }
    },
    item(context) {
      for (const angle of [-0.8, -0.3, 0.2]) leaf(context, -0.08, -0.12, 0.26, 0.1, angle, GREENS.dark);
      blackRadish(context, -0.08, 0.06, 0.23);
      ell(context, 0.24, 0.22, 0.15, 0.14, "#5a4a6e");
      ell(context, 0.24, 0.22, 0.11, 0.1, "#fffaf2", 0);
      context.fillStyle = "#e6dcf0";
      for (const [dx, dy] of [
        [-0.04, -0.02],
        [0.04, 0.03],
        [0.01, -0.05],
      ]) {
        context.beginPath();
        context.arc(0.24 + dx, 0.22 + dy, 0.012, 0, TAU);
        context.fill();
      }
    },
  },

  // Por: wysoka łodyga — biała przy ziemi, jasnozielona wyżej — i wachlarz płaskich ciemnozielonych liści.
  por: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.55, 0.85, 1][stage];
      leek(context, h, stage === 4 ? 0.065 : 0.048);
    },
    item(context) {
      context.save();
      context.translate(-0.2, 0.32);
      context.rotate(0.62);
      for (const dx of [-0.03, 0, 0.03])
        stroke(
          context,
          [
            [dx, 0.02],
            [dx * 2.2, 0.1],
          ],
          "#c9a47e",
          LINE * 0.6,
        );
      leek(context, 0.86, 0.07);
      context.restore();
    },
  },

  // Brukselka: gruba łodyga obsypana małymi główkami, na czubku rozeta dużych liści (odrasta — 3 główki).
  brukselka: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.32, 0.56, 0.72][stage];
      stalk(
        context,
        [
          [0, 0],
          [0, -h],
        ],
        "#9fd6a3",
        0.07,
      );
      if (stage >= 3) {
        const count = stage === 4 ? 8 : 4;
        for (let index = 0; index < count; index += 1) {
          const t = 0.18 + (index / count) * 0.66;
          const side = index % 2 ? 1 : -1;
          brusselSprout(context, side * 0.07, -h * t, stage === 4 ? 0.068 : 0.048);
        }
      }
      for (const angle of [-1.2, 1.2, -0.6, 0.6, 0])
        leaf(context, 0, -h, 0.32, 0.18, angle, angle ? GREENS.blue : shade(GREENS.blue, 0.12), { vein: true });
    },
    item(context) {
      brusselSprout(context, -0.17, 0.12, 0.17);
      brusselSprout(context, 0.17, 0.14, 0.16);
      brusselSprout(context, 0.0, -0.1, 0.18);
    },
  },

  // ---------- Analiza 12, etap R3 — ogród wiosną i zimą ----------

  // Krokus: niskie fioletowe kielichy z pomarańczowym słupkiem, wąskie liście z jasnym paskiem.
  krokus: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.3, 0.4, 0.45][stage];
      for (const angle of [-0.45, -0.18, 0.15, 0.42])
        leaf(context, 0, -0.02, h * 1.1, 0.055, angle, GREENS.leaf, { vein: true, lw: LINE * 0.8 });
      if (stage === 2) return;
      const heads = clumpHeads(h, 3);
      clumpStems(context, heads, "#d8ecc4");
      for (const [x, y, r] of heads) {
        if (stage === 3) ell(context, x, y - 0.02, 0.045 * r, 0.085 * r, "#d6c8f2", LINE * 0.8);
        if (stage === 4) crocusHead(context, x, y, 0.13 * r, x ? "#c3a8f0" : "#a98ae6");
      }
    },
    item(context) {
      bouquet(context, (x, y) => crocusHead(context, x, y, 0.15, "#a98ae6"), GREENS.leaf, 3);
    },
  },

  // Hiacynt: szerokie liście i gęsty niebieski kłos gwiazdkowych kwiatków.
  hiacynt: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.36, 0.56, 0.64][stage];
      for (const angle of [-0.62, -0.25, 0.25, 0.62])
        leaf(context, 0, -0.02, 0.3 + h * 0.25, 0.11, angle, GREENS.leaf, { vein: true });
      if (stage === 2) return;
      stalk(
        context,
        [
          [0, -0.02],
          [0, -h * 0.5],
        ],
        GREENS.leaf,
        0.04,
      );
      hyacinthSpike(context, 0, -h * 0.42, h * 0.62, stage === 4 ? "#6f8fe6" : null);
    },
    item(context) {
      for (const side of [-1, 1]) leaf(context, 0, 0.42, 0.42, 0.12, side * 0.5, GREENS.leaf);
      stalk(
        context,
        [
          [0, 0.42],
          [0, 0.12],
        ],
        GREENS.leaf,
        0.045,
      );
      hyacinthSpike(context, 0, 0.16, 0.56, "#6f8fe6");
      roundRect(context, -0.08, 0.26, 0.16, 0.07, 0.03, "#ff9fb2", LINE * 0.8);
    },
  },

  // Przebiśnieg: zwieszone białe dzwoneczki z zielonym znaczkiem na wygiętych łodyżkach.
  przebisnieg: {
    sprout: "blade",
    draw(context, stage) {
      const h = [0, 0, 0.34, 0.52, 0.6][stage];
      for (const angle of [-0.32, -0.1, 0.12, 0.34])
        leaf(context, 0, -0.02, h * 0.95, 0.06, angle, GREENS.blue, { vein: false, lw: LINE * 0.8 });
      if (stage === 2) return;
      for (const [x, k, dir] of [
        [-0.18, 0.8, -1],
        [0.18, 0.72, 1],
        [0, 1, 1],
      ]) {
        const top = -h * k;
        const tipX = x + dir * 0.11;
        stalk(
          context,
          [
            [x * 0.3, 0],
            [x, top - 0.1],
            [tipX, top],
          ],
          GREENS.blue,
          0.024,
          LINE * 0.7,
        );
        if (stage === 3) ell(context, tipX, top + 0.06, 0.04, 0.075, "#fffaf2", LINE * 0.7);
        else snowdropHead(context, tipX, top, 0.13);
      }
    },
    item(context) {
      for (const [tipX, tipY, dir] of [
        [-0.22, -0.26, -1],
        [0.24, -0.2, 1],
        [0.04, -0.36, 1],
      ]) {
        stalk(
          context,
          [
            [0, 0.42],
            [tipX - dir * 0.08, tipY - 0.12],
            [tipX, tipY],
          ],
          GREENS.blue,
          0.03,
        );
      }
      for (const side of [-1, 1]) leaf(context, 0, 0.4, 0.36, 0.09, side * 0.6, GREENS.blue, { vein: false });
      for (const [tipX, tipY] of [
        [-0.22, -0.26],
        [0.24, -0.2],
        [0.04, -0.36],
      ])
        snowdropHead(context, tipX, tipY, 0.13);
      roundRect(context, -0.07, 0.24, 0.14, 0.07, 0.03, "#ff9fb2", LINE * 0.8);
    },
  },

  // ---------- Analiza 12, etap R4 — pole latem i jesienią ----------

  // Fasolka szparagowa: pnącze na paliku z trójlistkami; 3 — różowe kwiatki; 4 — żółte strąki (odrasta).
  fasolka: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.55, 0.92, 1.05][stage];
      stake(context, -0.14, h + 0.04);
      stalk(
        context,
        [
          [0, 0],
          [0.14, -h * 0.5],
          [-0.08, -h * 0.98],
        ],
        GREENS.leaf,
        0.025,
      );
      const rows = stage === 2 ? 2 : 4;
      for (let index = 0; index < rows; index += 1) {
        const y = -h * (0.2 + index * 0.2);
        const x = 0.04 + Math.sin(index * 1.9) * 0.08;
        const side = index % 2 ? -1 : 1;
        for (const turn of [-0.7, 0, 0.7])
          leaf(context, x, y, 0.21, 0.15, side * 1.1 + turn, index % 2 ? GREENS.leaf : GREENS.light);
      }
      tendril(context, -0.2, -h * 0.82, 0.045);
      if (stage === 3)
        for (const [x, y] of [
          [0.2, -h * 0.45],
          [-0.12, -h * 0.62],
        ])
          flower(context, x, y, 0.05, 5, "#ffc2d6", "#fffaf2");
      if (stage === 4)
        for (const [x, y, angle] of [
          [0.2, -h * 0.5, -0.2],
          [-0.18, -h * 0.4, 0.25],
          [0.12, -h * 0.82, -0.1],
          [0.0, -h * 0.28, 0.12],
        ])
          beanPod(context, x, y, 0.3, angle, "#f4c542");
    },
    item(context) {
      for (const [x, angle, color] of [
        [-0.14, 0.45, "#f4c542"],
        [0.0, 0.1, "#f7d55e"],
        [0.14, -0.3, "#f4c542"],
      ])
        beanPod(context, x, -0.36, 0.72, angle, color);
    },
  },

  // Bakłażan: krzak z dużymi szarozielonymi liśćmi; 3 — fioletowe kwiaty; 4 — błyszczące fioletowe owoce (odrasta).
  baklazan: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.9, 1][stage];
      cloud(
        context,
        [
          [-0.2 * s, -0.3 * s, 0.17 * s],
          [0.2 * s, -0.32 * s, 0.17 * s],
          [0, -0.5 * s, 0.19 * s],
          [0, -0.22 * s, 0.17 * s],
        ],
        "#5f9a6a",
      );
      leafMarks(
        context,
        [
          [-0.13 * s, -0.36 * s, 0.1 * s],
          [0.12 * s, -0.52 * s, 0.1 * s],
        ],
        "#8fc29a",
      );
      if (stage === 3) {
        flower(context, -0.18, -0.48, 0.065, 5, "#b48fe0", "#f4c542");
        flower(context, 0.2, -0.38, 0.06, 5, "#c3a8f0", "#f4c542");
      }
      if (stage === 4) {
        eggplant(context, -0.21, -0.2, 0.13, 0.35);
        eggplant(context, 0.21, -0.24, 0.12, -0.3);
      }
    },
    item(context) {
      eggplant(context, -0.06, -0.02, 0.24, 0.55);
      eggplant(context, 0.22, 0.12, 0.15, -0.2);
    },
  },

  // Melon: liście przy ziemi i wąs; 3 — mały zielony melon; 4 — żółty melon w siateczkę.
  melon: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.9, 1][stage];
      for (const [angle, length] of [
        [-1.3, 0.42],
        [1.3, 0.42],
        [-0.5, 0.36],
        [0.55, 0.38],
      ])
        leaf(context, 0, -0.03, length * s, 0.16 * s, angle, GREENS.dark);
      tendril(context, -0.3 * s, -0.26 * s, 0.05);
      if (stage === 3) netMelon(context, 0.08, -0.09, 0.12, 0.1, "#bfe08a");
      if (stage === 4) netMelon(context, 0.02, -0.14, 0.25, 0.21, "#f2d16b");
    },
    item(context) {
      leaf(context, 0.12, -0.2, 0.3, 0.16, 0.7, GREENS.dark);
      netMelon(context, -0.02, 0.04, 0.34, 0.3, "#f2d16b");
      stroke(
        context,
        [
          [0.02, -0.25],
          [0.06, -0.33],
        ],
        "#7a5a3a",
        0.035,
      );
    },
  },

  // Borówki: krzaczek z niebieskawą zielenią; 3 — białe dzwoneczki; 4 — granatowe kuleczki z koronką (3 garście).
  borowki: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.65, 0.9, 1][stage];
      stalk(
        context,
        [
          [0, 0],
          [0, -0.2 * s],
        ],
        "#8a6a52",
        0.035,
      );
      cloud(
        context,
        [
          [-0.24 * s, -0.24 * s, 0.15 * s],
          [0.24 * s, -0.26 * s, 0.15 * s],
          [0, -0.42 * s, 0.18 * s],
          [-0.08 * s, -0.22 * s, 0.14 * s],
          [0.1 * s, -0.22 * s, 0.14 * s],
        ],
        "#4f8a6c",
      );
      leafMarks(
        context,
        [
          [-0.16 * s, -0.3 * s, 0.09 * s],
          [0.12 * s, -0.44 * s, 0.09 * s],
        ],
        "#7fb59a",
      );
      if (stage === 3)
        for (const [x, y] of [
          [-0.26, -0.24],
          [-0.12, -0.34],
          [0.06, -0.46],
          [0.16, -0.32],
          [0.3, -0.24],
        ])
          bellFlower(context, x, y, 0.035);
      if (stage === 4)
        for (const [x, y] of [
          [-0.28, -0.24],
          [-0.2, -0.32],
          [-0.12, -0.2],
          [0.1, -0.44],
          [0.18, -0.38],
          [0.26, -0.22],
          [0.32, -0.3],
          [0.0, -0.3],
        ])
          blueberry(context, x, y, 0.048);
    },
    item(context) {
      for (const [x, y, r] of [
        [-0.2, 0.14, 0.13],
        [0.04, 0.18, 0.14],
        [0.26, 0.1, 0.12],
        [-0.1, -0.08, 0.13],
        [0.16, -0.1, 0.13],
        [0.02, -0.28, 0.11],
      ])
        blueberry(context, x, y, r);
    },
  },

  // Pasternak: pierzaste liście i kremowy wierzchołek korzenia w ziemi; plon — kremowy korzeń w paski.
  pasternak: {
    sprout: "blade",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      for (const angle of [-0.65, -0.22, 0.22, 0.65])
        frond(context, 0, -0.03, 0.48 * s, angle, GREENS.leaf, 0.07 * s + 0.012);
      if (stage >= 3) {
        const w = stage === 4 ? 0.15 : 0.09;
        context.beginPath();
        context.moveTo(-w, 0.05);
        context.quadraticCurveTo(-w * 1.05, -0.11, 0, -0.11);
        context.quadraticCurveTo(w * 1.05, -0.11, w, 0.05);
        context.closePath();
        fillStroke(context, "#f1e3c0");
        stroke(
          context,
          [
            [-w * 0.5, -0.01],
            [-w * 0.05, -0.01],
          ],
          "#d6c294",
          0.015,
        );
      }
    },
    item(context) {
      for (const angle of [-0.4, 0.05, 0.5]) frond(context, 0.13, -0.2, 0.26, angle + 0.6, GREENS.leaf, 0.05);
      context.save();
      context.translate(0.05, -0.05);
      context.rotate(0.75);
      context.beginPath();
      context.moveTo(-0.16, -0.18);
      context.quadraticCurveTo(0, -0.26, 0.16, -0.18);
      context.quadraticCurveTo(0.08, 0.12, 0.0, 0.4);
      context.quadraticCurveTo(-0.08, 0.12, -0.16, -0.18);
      context.closePath();
      fillStroke(context, "#f1e3c0");
      for (const y of [-0.06, 0.06, 0.18])
        stroke(
          context,
          [
            [-0.09 + y * 0.25, y],
            [-0.01, y + 0.01],
          ],
          "#d6c294",
          0.02,
        );
      shine(context, -0.07, -0.1, 0.03, 0.08, 0);
      context.restore();
    },
  },

  // Kalarepa: jasnozielona kulka tuż nad ziemią, z której na łodyżkach wyrastają liście.
  kalarepa: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      const r = [0, 0, 0.06, 0.12, 0.17][stage];
      for (const angle of [-1.0, -0.4, 0.4, 1.0, 0]) {
        const tipX = Math.sin(angle) * 0.24 * s;
        const tipY = -r * 1.2 - Math.cos(angle) * 0.24 * s;
        stalk(
          context,
          [
            [Math.sin(angle) * r * 0.6, -r * 1.1],
            [tipX, tipY],
          ],
          "#9fd6a3",
          0.022,
          LINE * 0.7,
        );
        leaf(context, tipX, tipY, 0.22 * s, 0.13 * s, angle, GREENS.blue, { vein: true });
      }
      kohlrabi(context, 0, -r * 0.95, r);
    },
    item(context) {
      for (const angle of [-0.55, 0, 0.55]) {
        const tipX = Math.sin(angle) * 0.22;
        const tipY = -0.16 - Math.cos(angle) * 0.22;
        stalk(
          context,
          [
            [Math.sin(angle) * 0.1, -0.12],
            [tipX, tipY],
          ],
          "#9fd6a3",
          0.03,
        );
        leaf(context, tipX, tipY, 0.2, 0.12, angle, GREENS.blue);
      }
      kohlrabi(context, 0, 0.12, 0.27);
    },
  },

  // Seler: pióropusz ciemnych liści na ogonkach i guzowata bulwa z korzonkami.
  seler: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.88, 1][stage];
      for (const angle of [-0.7, -0.25, 0.2, 0.65])
        frond(context, 0, -0.06, 0.52 * s, angle, "#3f8b5b", 0.075 * s + 0.01);
      if (stage >= 3) celeriac(context, 0, -0.06, stage === 4 ? 0.16 : 0.1);
    },
    item(context) {
      for (const angle of [-0.45, 0, 0.45]) frond(context, 0, -0.08, 0.32, angle, "#3f8b5b", 0.05);
      celeriac(context, 0, 0.12, 0.27);
    },
  },

  // Winogrona: winorośl na dwóch palikach z poprzeczką; 3 — zielone grona; 4 — fioletowe grona (3 kiście).
  winogrona: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.6, 0.95, 1.05][stage];
      stake(context, -0.3, h);
      stake(context, 0.3, h);
      roundRect(context, -0.34, -h * 0.86, 0.68, 0.045, 0.02, GREENS.stake, LINE * 0.8);
      stalk(
        context,
        [
          [0, 0],
          [-0.08, -h * 0.5],
          [0.02, -h * 0.84],
        ],
        "#8a6a52",
        0.04,
      );
      if (stage >= 3)
        stalk(
          context,
          [
            [-0.3, -h * 0.84],
            [0, -h * 0.94],
            [0.3, -h * 0.84],
          ],
          "#8a6a52",
          0.03,
        );
      const leaves =
        stage === 2
          ? [
              [-0.1, -h * 0.55, -0.6],
              [0.08, -h * 0.8, 0.5],
            ]
          : [
              [-0.24, -h * 0.9, -0.4],
              [0.24, -h * 0.92, 0.4],
              [0, -h * 1.0, 0],
              [-0.12, -h * 0.55, -0.7],
              [0.14, -h * 0.66, 0.7],
            ];
      for (const [x, y, angle] of leaves) vineLeaf(context, x, y, 0.15, angle);
      tendril(context, 0.36, -h * 0.72, 0.045);
      if (stage >= 3)
        for (const [x, y, r] of [
          [-0.19, -h * 0.7, 0.14],
          [0.19, -h * 0.72, 0.13],
          [0.0, -h * 0.62, 0.12],
        ])
          grapeBunch(context, x, y, stage === 4 ? r : r * 0.7, stage === 4 ? "#8a4fb8" : "#b9de8a");
    },
    item(context) {
      stroke(
        context,
        [
          [0.02, -0.42],
          [0.0, -0.3],
        ],
        "#8a6a52",
        0.04,
      );
      vineLeaf(context, 0.16, -0.32, 0.17, 0.7);
      grapeBunch(context, 0, -0.06, 0.3, "#8a4fb8");
    },
  },

  // ---------- Analiza 12, etap R4 — ogród latem i jesienią ----------

  // Malwa: rozeta okrągłych liści i wysoka łodyga z różowymi kwiatami jeden nad drugim (u góry pąki).
  malwa: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.3, 0.95, 1.15][stage];
      for (const angle of [-1.1, 1.1, -0.5, 0.5])
        leaf(context, 0, -0.03, 0.26, 0.2, angle, GREENS.leaf, { vein: true });
      if (stage === 2) return;
      stalk(
        context,
        [
          [0, -0.02],
          [0.03, -h * 0.5],
          [0, -h],
        ],
        GREENS.dark,
        0.035,
      );
      for (const [t, side] of [
        [0.35, -1],
        [0.6, 1],
      ])
        leaf(context, 0.01, -h * t, 0.2, 0.15, side * 1.0, GREENS.leaf);
      const spots = [
        [0.07, 0.4, 0.15],
        [-0.07, 0.56, 0.14],
        [0.06, 0.72, 0.12],
      ];
      for (const [dx, t, r] of spots) {
        if (stage === 3) ell(context, dx, -h * t, 0.04, 0.05, "#9bd36a", LINE * 0.7);
        else flower(context, dx, -h * t, r, 5, t > 0.6 ? "#ffa8c8" : "#ff8fb8", "#fff2b3", { inner: 0.32 });
      }
      for (const t of [0.86, 0.95])
        ell(context, 0, -h * t, 0.035, 0.045, stage === 4 ? "#ffc2d6" : "#9bd36a", LINE * 0.7);
    },
    item(context) {
      stalk(
        context,
        [
          [0, 0.42],
          [0.04, 0],
          [0, -0.42],
        ],
        GREENS.dark,
        0.045,
      );
      leaf(context, 0.02, 0.24, 0.24, 0.18, -1.0, GREENS.leaf);
      for (const [x, y, r] of [
        [0.04, 0.08, 0.17],
        [-0.04, -0.16, 0.15],
      ])
        flower(context, x, y, r, 5, "#ff8fb8", "#fff2b3", { inner: 0.32 });
      for (const y of [-0.33, -0.42]) ell(context, 0, y, 0.04, 0.05, "#ffc2d6", LINE * 0.8);
    },
  },

  // Aster: gęsta kępka z wieloma fioletowymi gwiazdkami o żółtych środkach.
  aster: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      cloud(
        context,
        [
          [-0.2 * s, -0.16 * s, 0.14 * s],
          [0.2 * s, -0.16 * s, 0.14 * s],
          [0, -0.3 * s, 0.17 * s],
        ],
        "#4f8a4c",
      );
      if (stage === 2) return;
      const heads = [
        [-0.3, -0.18, 0.1],
        [0.3, -0.2, 0.1],
        [-0.18, -0.38, 0.12],
        [0.18, -0.36, 0.12],
        [0, -0.52, 0.13],
      ];
      for (const [x, y, r] of heads) {
        if (stage === 3) ell(context, x, y, 0.035, 0.04, "#c9b8f0", LINE * 0.7);
        else asterHead(context, x, y, r, x ? "#9b7be0" : "#b39af0");
      }
    },
    item(context) {
      bouquet(context, (x, y) => asterHead(context, x, y, 0.15, "#9b7be0"), "#4f8a4c", 3);
    },
  },

  // ---------- Analiza 12, etap R5 — szklarnia, palmiarnia i dom ----------

  // Marakuja: pnącze na paliku z liśćmi o trzech klapach; 3 — kwiat-zegar; 4 — fioletowe owoce (odrasta).
  marakuja: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.55, 0.92, 1.0][stage];
      stake(context, 0.16, h + 0.04);
      stalk(
        context,
        [
          [0, 0],
          [-0.14, -h * 0.55],
          [0.12, -h * 0.98],
        ],
        "#5f8a3c",
        0.03,
      );
      const leaves =
        stage === 2
          ? [
              [-0.1, -h * 0.45, -0.8],
              [0.06, -h * 0.85, 0.6],
            ]
          : [
              [-0.2, -h * 0.35, -0.9],
              [-0.06, -h * 0.62, 0.7],
              [-0.16, -h * 0.82, -0.6],
              [0.2, -h * 0.9, 0.8],
            ];
      for (const [x, y, angle] of leaves) vineLeaf(context, x, y, 0.15, angle, "#3f8b4f");
      tendril(context, 0.26, -h * 0.6, 0.05);
      if (stage === 3) passionFlower(context, 0.06, -h * 0.5, 0.12);
      if (stage === 4) {
        passionFruit(context, -0.2, -h * 0.5, 0.1);
        passionFruit(context, 0.22, -h * 0.4, 0.095);
        passionFruit(context, 0.02, -h * 0.75, 0.09);
      }
    },
    item(context) {
      passionFruit(context, -0.12, -0.02, 0.27);
      // Połówka: żółty miąższ z czarnymi pestkami w fioletowej skórce.
      ell(context, 0.22, 0.2, 0.2, 0.18, "#6b3f7a");
      ell(context, 0.22, 0.2, 0.15, 0.13, "#ffd84d", 0);
      context.fillStyle = INK;
      for (let index = 0; index < 7; index += 1) {
        const a = index * 2.4;
        const d = Math.sqrt((index + 0.5) / 7) * 0.1;
        context.beginPath();
        context.arc(0.22 + Math.cos(a) * d, 0.2 + Math.sin(a) * d * 0.85, 0.014, 0, TAU);
        context.fill();
      }
    },
  },

  // Kiwi: pnącze na pergoli z okrągłymi liśćmi; 3 — kremowe kwiaty; 4 — włochate brązowe owoce (3 co 4 dni).
  kiwi: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.6, 0.95, 1.02][stage];
      stake(context, -0.28, h);
      stake(context, 0.28, h);
      roundRect(context, -0.32, -h * 0.88, 0.64, 0.045, 0.02, GREENS.stake, LINE * 0.8);
      stalk(
        context,
        [
          [0, 0],
          [0.08, -h * 0.5],
          [-0.02, -h * 0.86],
        ],
        "#8a6a52",
        0.04,
      );
      const leaves =
        stage === 2
          ? [
              [-0.12, -h * 0.6, 0.12],
              [0.12, -h * 0.82, 0.12],
            ]
          : [
              [-0.24, -h * 0.94, 0.14],
              [0.24, -h * 0.94, 0.14],
              [0, -h * 1.0, 0.15],
              [-0.14, -h * 0.6, 0.12],
              [0.16, -h * 0.66, 0.12],
            ];
      for (const [x, y, r] of leaves) roundLeaf(context, x, y, r, "#5cae5f");
      if (stage === 3)
        for (const [x, y] of [
          [-0.18, -h * 0.74],
          [0.2, -h * 0.76],
        ])
          flower(context, x, y, 0.07, 5, "#fff6e3", "#f4c542");
      if (stage === 4)
        for (const [x, y, angle] of [
          [-0.2, -h * 0.7, 0.2],
          [0.04, -h * 0.66, -0.1],
          [0.22, -h * 0.72, 0.15],
        ])
          kiwiFruit(context, x, y, 0.085, angle);
    },
    item(context) {
      kiwiFruit(context, -0.12, -0.04, 0.24, 0.5);
      // Połówka: zielony miąższ, jasny środek i wianuszek czarnych pestek.
      ell(context, 0.2, 0.18, 0.2, 0.17, "#9a7048");
      ell(context, 0.2, 0.18, 0.16, 0.135, "#8fd27a", 0);
      ell(context, 0.2, 0.18, 0.06, 0.05, "#f4f8ea", 0);
      context.fillStyle = INK;
      for (let index = 0; index < 10; index += 1) {
        const a = (index / 10) * TAU;
        context.beginPath();
        context.arc(0.2 + Math.cos(a) * 0.09, 0.18 + Math.sin(a) * 0.075, 0.011, 0, TAU);
        context.fill();
      }
    },
  },

  // Mango: drzewko z długimi liśćmi; 3 — zielone owoce; 4 — czerwono-żółte mango (odrasta).
  mango: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.6, 0.9, 1.0][stage];
      const s = [0, 0, 0.65, 0.9, 1][stage];
      roundRect(context, -0.04, -h * 0.5, 0.08, h * 0.5 + 0.02, 0.03, "#8a6a52");
      cloud(
        context,
        [
          [-0.22 * s, -h * 0.62, 0.17 * s],
          [0.22 * s, -h * 0.64, 0.17 * s],
          [0, -h * 0.8, 0.2 * s],
          [0, -h * 0.55, 0.16 * s],
        ],
        "#2e8b57",
      );
      for (const [x, y, angle] of [
        [-0.3, -h * 0.66, -1.4],
        [0.3, -h * 0.68, 1.4],
        [-0.18, -h * 0.88, -0.6],
        [0.18, -h * 0.9, 0.6],
      ])
        leaf(context, x * s, y, 0.2 * s, 0.07 * s, angle, "#3f9a4f", { vein: false, lw: LINE * 0.8 });
      leafMarks(
        context,
        [
          [-0.12 * s, -h * 0.7, 0.1 * s],
          [0.12 * s, -h * 0.82, 0.1 * s],
        ],
        "#5cb85f",
      );
      if (stage === 3)
        for (const [x, y] of [
          [-0.16, -h * 0.5],
          [0.18, -h * 0.52],
        ])
          mangoFruit(context, x, y, 0.06, 0.2, true);
      if (stage === 4)
        for (const [x, y, angle] of [
          [-0.2, -h * 0.48, 0.3],
          [0.2, -h * 0.5, -0.25],
          [0.02, -h * 0.42, 0.05],
        ])
          mangoFruit(context, x, y, 0.09, angle);
    },
    item(context) {
      leaf(context, 0.12, -0.18, 0.34, 0.12, 0.9, "#2e8b57");
      mangoFruit(context, -0.04, 0.06, 0.28, 0.35);
    },
  },

  // Awokado (palmiarnia): drzewo z ciemną koroną; 3 — kwiatki; 4 — ciemnozielone gruszki (3 co 5 dni).
  awokado: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.75, 1.1, 1.2][stage];
      const s = [0, 0, 0.65, 0.92, 1][stage];
      stalk(
        context,
        [
          [0, 0],
          [0.03, -h * 0.35],
          [0, -h * 0.6],
        ],
        "#8a6a52",
        0.09 * s,
      );
      cloud(
        context,
        [
          [-0.28 * s, -h * 0.62, 0.2 * s],
          [0.28 * s, -h * 0.64, 0.2 * s],
          [0, -h * 0.82, 0.24 * s],
          [-0.12 * s, -h * 0.55, 0.18 * s],
          [0.14 * s, -h * 0.56, 0.18 * s],
        ],
        "#2f6e4f",
      );
      leafMarks(
        context,
        [
          [-0.16 * s, -h * 0.7, 0.12 * s],
          [0.14 * s, -h * 0.84, 0.12 * s],
          [0.22 * s, -h * 0.6, 0.1 * s],
        ],
        "#4f9a6a",
      );
      if (stage === 3)
        for (const [x, y] of [
          [-0.2, -h * 0.66],
          [0.06, -h * 0.84],
          [0.24, -h * 0.6],
        ])
          flower(context, x, y, 0.065, 5, "#f4f8d0", "#c9d66a", { lw: LINE * 0.6 });
      if (stage === 4)
        for (const [x, y, angle] of [
          [-0.24, -h * 0.48, 0.2],
          [0.04, -h * 0.44, -0.05],
          [0.28, -h * 0.5, -0.2],
        ])
          avocado(context, x, y, 0.1, angle);
    },
    item(context) {
      avocado(context, -0.14, -0.02, 0.24, 0.3);
      // Połówka: jasnozielony miąższ i brązowa pestka.
      avocadoPath(context, 0.2, 0.16, 0.19, -0.25);
      fillStroke(context, "#3f6b3a");
      avocadoPath(context, 0.2, 0.17, 0.15, -0.25);
      fillStroke(context, "#d8eb9a", 0);
      ell(context, 0.22, 0.22, 0.065, 0.07, "#8a5a3b", LINE * 0.8);
      shine(context, 0.2, 0.2, 0.02, 0.014);
    },
  },

  // Aloes (dom): rozeta grubych, szarozielonych liści z białymi kropkami i ząbkami; 4 — pomarańczowe kwiaty na łodyżce.
  aloes: {
    sprout: "blade",
    draw(context, stage) {
      const s = [0, 0, 0.65, 0.88, 1][stage];
      if (stage === 4) {
        stalk(
          context,
          [
            [0.04, -0.1],
            [0.1, -0.5],
            [0.08, -0.82],
          ],
          "#7fb88a",
          0.025,
          LINE * 0.7,
        );
        for (const [t, side] of [
          [0.0, -1],
          [0.0, 1],
          [0.1, -1],
          [0.1, 1],
          [0.2, -1],
          [0.2, 1],
          [-0.06, 0],
        ])
          tubeFlower(context, 0.08 + side * 0.03, -0.8 + t * 0.6, 0.11, side * 0.7);
      }
      const angles = stage === 2 ? [-0.9, -0.3, 0.3, 0.9] : [-1.15, -0.65, -0.2, 0.2, 0.65, 1.15];
      for (const angle of angles) aloeLeaf(context, 0, -0.02, 0.42 * s, angle);
      if (stage >= 3) aloeLeaf(context, 0, -0.02, 0.36 * s, 0.02);
    },
    item(context) {
      for (const angle of [-0.7, 0.7, -0.25, 0.25]) aloeLeaf(context, 0, 0.32, 0.5, angle);
      aloeLeaf(context, 0, 0.32, 0.42, 0);
    },
  },

  // Drzewko szczęścia (dom): grube rozgałęzione pnie i okrągłe, błyszczące listki z czerwonym brzegiem; 4 — gwiazdki.
  grubosz: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.4, 0.62, 0.72][stage];
      stalk(
        context,
        [
          [0, 0],
          [0.02, -h * 0.5],
          [0, -h * 0.62],
        ],
        "#8a6a52",
        0.07,
      );
      for (const side of [-1, 1])
        stalk(
          context,
          [
            [0, -h * 0.5],
            [side * 0.14, -h * 0.65],
            [side * 0.2, -h * 0.82],
          ],
          "#8a6a52",
          0.045,
        );
      const tips =
        stage === 2
          ? [
              [-0.2, -h * 0.82],
              [0.2, -h * 0.82],
              [0, -h * 0.66],
            ]
          : [
              [-0.2, -h * 0.82],
              [0.2, -h * 0.82],
              [0, -h * 0.66],
              [-0.12, -h * 0.98],
              [0.12, -h * 1.0],
            ];
      for (const [x, y] of tips)
        for (const [dx, dy, angle] of [
          [-0.07, 0.0, -0.6],
          [0.07, 0.0, 0.6],
          [0, -0.06, 0],
        ])
          jadeLeaf(context, x + dx, y + dy, 0.06, angle);
      if (stage === 4)
        for (const [x, y] of [
          [-0.2, -h * 0.98],
          [0.12, -h * 1.12],
          [0.24, -h * 0.94],
        ])
          star(context, x, y, 0.055, 5, 0.45, "#ffd0e0", LINE * 0.6);
    },
    item(context) {
      stalk(
        context,
        [
          [0, 0.4],
          [0.02, 0.1],
          [0, -0.05],
        ],
        "#8a6a52",
        0.06,
      );
      for (const [x, y, angle] of [
        [-0.13, 0.02, -0.7],
        [0.13, 0.0, 0.7],
        [-0.1, -0.16, -0.3],
        [0.1, -0.18, 0.3],
        [0, -0.28, 0],
      ])
        jadeLeaf(context, x, y, 0.11, angle);
    },
  },

  // ---------- Analiza 12, etap R6 — rośliny niezwykłe i fantazyjne ----------
  // Poświatę i iskierki gotowych roślin „glow” / „sparkle” rysuje osobna warstwa (render/magic.js) — tu sam rysunek.

  // Świetlikowy dzwonek: łukowate łodyżki z bladoniebieskimi dzwonkami; 4 — w dzwonkach siedzą świetliki.
  swietlikowyDzwonek: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.4, 0.68, 0.8][stage];
      for (const angle of [-1.1, -0.5, 0.5, 1.1]) leaf(context, 0, -0.02, 0.26, 0.1, angle, "#5cae6a");
      if (stage === 2) return;
      const tips = [
        [-0.3, -h * 0.82],
        [0.02, -h],
        [0.3, -h * 0.76],
      ];
      for (const [x, y] of tips)
        stalk(
          context,
          [
            [x * 0.15, 0],
            [x * 0.5, y * 0.9],
            [x + (x >= 0 ? 0.06 : -0.06), y],
          ],
          "#4f9a5a",
          0.026,
          LINE * 0.7,
        );
      tips.forEach(([x, y], index) => {
        const tip = x + (x >= 0 ? 0.06 : -0.06);
        if (stage === 3) ell(context, tip, y + 0.06, 0.04, 0.055, "#c9d3f5", LINE * 0.7);
        else {
          glowBell(context, tip, y + 0.03, 0.11, true);
          if (index !== 1) glowBell(context, x * 0.55, y * 0.72 + 0.03, 0.085, index === 0);
        }
      });
      if (stage === 4) {
        firefly(context, -0.12, -h * 1.08, 0.035);
        firefly(context, 0.2, -h * 1.12, 0.03);
      }
    },
    item(context) {
      bouquet(context, (x, y) => glowBell(context, x, y, 0.13, true), "#4f9a5a", 3);
      firefly(context, 0.26, -0.36, 0.05);
    },
  },

  // Gwiezdna fasola: pnącze na paliku z okrągłymi liśćmi; 3 — niebieskie kwiatki; 4 — strąki-gwiazdki (odrasta).
  gwiezdnaFasola: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.55, 0.92, 1.0][stage];
      stake(context, 0.14, h + 0.04);
      stalk(
        context,
        [
          [0, 0],
          [-0.12, -h * 0.5],
          [0.1, -h * 0.95],
        ],
        "#4f8a5a",
        0.03,
      );
      const leaves =
        stage === 2
          ? [
              [-0.12, -h * 0.5, 0.1],
              [0.08, -h * 0.85, 0.1],
            ]
          : [
              [-0.22, -h * 0.4, 0.11],
              [0.24, -h * 0.55, 0.11],
              [-0.18, -h * 0.78, 0.1],
              [0.2, -h * 0.95, 0.1],
            ];
      for (const [x, y, r] of leaves) roundLeaf(context, x, y, r, "#4f9e8a");
      tendril(context, -0.28, -h * 0.62, 0.05);
      if (stage === 3)
        for (const [x, y] of [
          [-0.05, -h * 0.62],
          [0.08, -h * 0.34],
        ])
          flower(context, x, y, 0.05, 5, "#9fc3f5", "#fff3a8", { lw: LINE * 0.6 });
      if (stage === 4)
        for (const [x, y, r] of [
          [-0.12, -h * 0.58, 0.1],
          [0.08, -h * 0.3, 0.095],
          [0.0, -h * 0.84, 0.09],
        ])
          starPod(context, x, y, r);
    },
    item(context) {
      stalk(
        context,
        [
          [0, 0.42],
          [-0.02, 0.1],
          [0.05, -0.2],
        ],
        "#4f8a5a",
        0.035,
      );
      roundLeaf(context, -0.18, 0.18, 0.13, "#4f9e8a");
      starPod(context, -0.14, -0.12, 0.16);
      starPod(context, 0.17, -0.02, 0.15);
      starPod(context, 0.04, -0.33, 0.13);
    },
  },

  // Sowi puchowiec: dmuchawiec z ząbkowanymi liśćmi; 3 — żółte koszyczki; 4 — puchowe kule z nasionkami-sówkami.
  sowiPuchowiec: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.7, 0.9, 1][stage];
      for (const angle of [-1.25, -0.6, 0.6, 1.25]) dandelionLeaf(context, 0, -0.02, 0.36 * s, angle);
      if (stage === 2) return;
      const heads = stage === 3 ? clumpHeads(0.5, 2) : clumpHeads(0.78, 3);
      clumpStems(context, heads, "#7fb86a");
      for (const [x, y, k] of heads) {
        if (stage === 3) flower(context, x, y, 0.08 * k, 14, "#f4c542", "#e0a020", { inner: 0.3, lw: LINE * 0.6 });
        else owlPuff(context, x, y, 0.15 * k);
      }
    },
    item(context) {
      stalk(
        context,
        [
          [0, 0.42],
          [-0.04, 0.1],
          [-0.06, -0.06],
        ],
        "#7fb86a",
        0.035,
      );
      owlPuff(context, -0.06, -0.12, 0.24);
      owlSeed(context, 0.3, -0.34, 0.1, -0.3);
    },
  },

  // Tęczowa marchew: pierzaste liście; od 3 — wierzchołek korzenia w tęczowe paski (iskierki — render/magic.js).
  teczowaMarchew: {
    sprout: "blade",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      for (const angle of [-0.6, -0.2, 0.2, 0.6])
        frond(context, 0, -0.03, 0.5 * s, angle, GREENS.light, 0.06 * s + 0.012);
      if (stage >= 3) {
        const w = stage === 4 ? 0.14 : 0.09;
        context.save();
        context.beginPath();
        context.moveTo(-w, 0.04);
        context.quadraticCurveTo(-w * 1.05, -0.11, 0, -0.11);
        context.quadraticCurveTo(w * 1.05, -0.11, w, 0.04);
        context.closePath();
        context.clip();
        RAINBOW.forEach((color, index) => {
          context.fillStyle = color;
          context.fillRect(-w + (index * 2 * w) / RAINBOW.length, -0.12, (2 * w) / RAINBOW.length + 0.002, 0.17);
        });
        context.restore();
        context.beginPath();
        context.moveTo(-w, 0.04);
        context.quadraticCurveTo(-w * 1.05, -0.11, 0, -0.11);
        context.quadraticCurveTo(w * 1.05, -0.11, w, 0.04);
        fillStroke(context, null);
      }
    },
    item(context) {
      for (const angle of [-0.45, 0, 0.45]) frond(context, 0.12, -0.18, 0.28, angle + 0.6, GREENS.light, 0.045);
      context.save();
      context.translate(0.05, -0.05);
      context.rotate(0.75);
      const outline = () => {
        context.beginPath();
        context.moveTo(-0.13, -0.18);
        context.lineTo(0.13, -0.18);
        context.lineTo(0.02, 0.36);
        context.lineTo(-0.02, 0.36);
        context.closePath();
      };
      context.save();
      outline();
      context.clip();
      RAINBOW.forEach((color, index) => {
        context.fillStyle = color;
        context.fillRect(-0.15, -0.18 + index * 0.09, 0.3, 0.092);
      });
      context.restore();
      outline();
      fillStroke(context, null);
      shine(context, -0.06, -0.08, 0.025, 0.07, 0);
      context.restore();
      star(context, -0.26, 0.2, 0.06, 4, 0.4, "#ffffff", LINE * 0.6);
    },
  },

  // Księżycowa dynia: liście jak u dyni; 3 — mała blada dynia; 4 — srebrzystobłękitna dynia z sierpem księżyca.
  ksiezycowaDynia: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.9, 1][stage];
      cloud(
        context,
        [
          [-0.25 * s, -0.18 * s, 0.15 * s],
          [0.25 * s, -0.2 * s, 0.15 * s],
          [0, -0.3 * s, 0.17 * s],
        ],
        "#3f7f6a",
      );
      leafMarks(
        context,
        [
          [-0.22 * s, -0.2 * s, 0.09 * s],
          [0.05 * s, -0.32 * s, 0.1 * s],
        ],
        "#6fae9a",
      );
      tendril(context, -0.38 * s, -0.08, 0.05);
      if (stage === 3) {
        pumpkin(context, 0.1, -0.08, 0.11, "#dbe9f5");
        star(context, -0.14, -0.42 * s, 0.06, 5, 0.5, "#fff3a8", LINE * 0.7);
      }
      if (stage === 4) moonPumpkin(context, 0.02, -0.12, 0.25);
    },
    item(context) {
      moonPumpkin(context, 0, 0.04, 0.36);
      star(context, 0.3, -0.3, 0.06, 5, 0.45, "#fff3a8", LINE * 0.6);
    },
  },

  // Szronowa róża (zima): oszroniony krzaczek; 3 — lodowe pąki; 4 — bladoniebieskie róże z iskierkami szronu.
  szronowaRoza: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.85, 1][stage];
      cloud(
        context,
        [
          [-0.2 * s, -0.25 * s, 0.15 * s],
          [0.2 * s, -0.28 * s, 0.15 * s],
          [0, -0.45 * s, 0.17 * s],
          [0, -0.18 * s, 0.14 * s],
        ],
        "#4f8a86",
      );
      leafMarks(
        context,
        [
          [-0.14 * s, -0.3 * s, 0.09 * s],
          [0.12 * s, -0.48 * s, 0.09 * s],
        ],
        "#9fd0c8",
      );
      frost(context, [
        [-0.24 * s, -0.22 * s],
        [0.22 * s, -0.36 * s],
        [0.04 * s, -0.16 * s],
      ]);
      if (stage === 3) {
        ell(context, -0.15, -0.5, 0.045, 0.06, "#e6f7ff", LINE * 0.8);
        ell(context, 0.18, -0.42, 0.04, 0.055, "#e6f7ff", LINE * 0.8);
      }
      if (stage === 4) {
        roseHead(context, -0.17, -0.48, 0.1, "#bfe3ff");
        roseHead(context, 0.18, -0.4, 0.09, "#cfeaff");
        roseHead(context, 0.0, -0.66, 0.085, "#e6f7ff");
        frost(context, [
          [-0.2, -0.52],
          [0.15, -0.44],
          [0.02, -0.7],
        ]);
      }
    },
    item(context) {
      bouquet(context, (x, y) => roseHead(context, x, y, 0.13, "#bfe3ff"), "#4f8a86", 3);
      frost(context, [
        [-0.06, -0.2],
        [0.08, -0.12],
        [0.22, -0.34],
        [-0.24, -0.02],
      ]);
    },
  },

  // Chmurkowiec (szklarnia): krzaczek z puchatymi chmurkami-owocami, z których kapią kropelki (odrasta).
  chmurkowiec: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.62, 0.88, 1][stage];
      stalk(
        context,
        [
          [0, 0],
          [0.02, -0.25 * s],
          [0, -0.4 * s],
        ],
        "#8a6a52",
        0.05,
      );
      cloud(
        context,
        [
          [-0.2 * s, -0.4 * s, 0.15 * s],
          [0.2 * s, -0.42 * s, 0.15 * s],
          [0, -0.58 * s, 0.17 * s],
        ],
        "#5cae6a",
      );
      leafMarks(
        context,
        [
          [-0.1 * s, -0.48 * s, 0.08 * s],
          [0.14 * s, -0.56 * s, 0.08 * s],
        ],
        "#8fd27a",
      );
      if (stage === 3)
        for (const [x, y] of [
          [-0.2, -0.36],
          [0.22, -0.5],
        ])
          cloudFruit(context, x, y, 0.06, false);
      if (stage === 4)
        for (const [x, y, r] of [
          [-0.24, -0.34, 0.1],
          [0.24, -0.4, 0.1],
          [0.02, -0.72, 0.11],
        ])
          cloudFruit(context, x, y, r, true);
    },
    item(context) {
      cloudFruit(context, 0, -0.06, 0.3, true);
    },
  },

  // Lampionowiec (szklarnia): drzewko z pomarańczowymi owocami-lampionami (świecą — render/magic.js; odrasta).
  lampionowiec: {
    sprout: "round",
    draw(context, stage) {
      const h = [0, 0, 0.6, 0.92, 1.0][stage];
      const s = [0, 0, 0.65, 0.9, 1][stage];
      roundRect(context, -0.04, -h * 0.55, 0.08, h * 0.55 + 0.02, 0.03, "#8a6a52");
      cloud(
        context,
        [
          [-0.24 * s, -h * 0.66, 0.16 * s],
          [0.24 * s, -h * 0.68, 0.16 * s],
          [0, -h * 0.84, 0.19 * s],
          [0, -h * 0.6, 0.15 * s],
        ],
        "#4f8a3c",
      );
      leafMarks(
        context,
        [
          [-0.12 * s, -h * 0.74, 0.1 * s],
          [0.12 * s, -h * 0.86, 0.1 * s],
        ],
        "#7cbf5a",
      );
      if (stage === 3)
        for (const [x, y] of [
          [-0.2, -h * 0.5],
          [0.2, -h * 0.52],
        ])
          lantern(context, x, y, 0.06, "#9bd36a");
      if (stage === 4)
        for (const [x, y, r] of [
          [-0.24, -h * 0.5, 0.085],
          [0.24, -h * 0.52, 0.085],
          [0.0, -h * 0.44, 0.095],
        ])
          lantern(context, x, y, r, "#ff9d4d");
    },
    item(context) {
      stroke(
        context,
        [
          [-0.18, -0.42],
          [0, -0.3],
        ],
        "#6b4b3a",
        0.03,
      );
      leaf(context, -0.06, -0.34, 0.26, 0.1, -1.2, "#4f8a3c");
      lantern(context, 0.02, 0.0, 0.3, "#ff9d4d");
    },
  },

  // Kozirożek (fantazyjny — kozi): pnącze na paliku; 3 — małe zawinięte strąki; 4 — strąki jak kozie rogi
  // i kwiatek z główką kózki na czubku (odrasta).
  kozirozek: {
    sprout: "round",
    draw(context, stage, blink) {
      const h = [0, 0, 0.55, 0.9, 0.98][stage];
      stake(context, -0.14, h + 0.04);
      stalk(
        context,
        [
          [0, 0],
          [0.12, -h * 0.5],
          [-0.04, -h * 0.9],
        ],
        "#5f8a3c",
        0.03,
      );
      const leaves =
        stage === 2
          ? [
              [0.1, -h * 0.45, 0.6],
              [-0.06, -h * 0.82, -0.6],
            ]
          : [
              [0.22, -h * 0.32, 1.0],
              [-0.24, -h * 0.5, -1.0],
              [0.24, -h * 0.7, 0.9],
            ];
      for (const [x, y, angle] of leaves) leaf(context, x, y, 0.2, 0.09, angle, "#5cae6a");
      tendril(context, 0.28, -h * 0.55, 0.045);
      if (stage === 3) {
        hornPod(context, 0.06, -h * 0.55, 0.12, 1);
        hornPod(context, -0.04, -h * 0.4, 0.1, -1);
      }
      if (stage === 4) {
        hornPod(context, 0.08, -h * 0.58, 0.2, 1);
        hornPod(context, -0.04, -h * 0.6, 0.2, -1);
        hornPod(context, 0.1, -h * 0.3, 0.17, 1);
        hornPod(context, -0.02, -h * 0.32, 0.17, -1);
        goatHead(context, -0.04, -h * 0.98, 0.12, blink, { hair: "tuft" });
      }
    },
    item(context) {
      hornPod(context, 0.04, -0.12, 0.36, 1);
      hornPod(context, -0.04, -0.12, 0.36, -1);
      stalk(
        context,
        [
          [0, -0.12],
          [0, 0.1],
          [0.04, 0.34],
        ],
        "#5f8a3c",
        0.035,
      );
      leaf(context, 0.02, 0.24, 0.24, 0.1, 0.9, "#5cae6a");
      goatHead(context, 0, -0.16, 0.11, false, { hair: "tuft" });
    },
  },

  // Sowie oczka (fantazyjne — sowie): ciemny krzaczek, spomiędzy liści patrzą pary żółtych oczek z dzióbkiem;
  // 3 — oczka śpią (zamknięte); 4 — otwarte, mrugają i świecą wieczorem (render/magic.js).
  sowieOczka: {
    sprout: "round",
    draw(context, stage, blink) {
      const s = [0, 0, 0.62, 0.88, 1][stage];
      cloud(
        context,
        [
          [-0.24 * s, -0.24 * s, 0.16 * s],
          [0.24 * s, -0.26 * s, 0.16 * s],
          [0, -0.42 * s, 0.19 * s],
          [0, -0.18 * s, 0.15 * s],
        ],
        "#4f6f5a",
      );
      leafMarks(
        context,
        [
          [-0.18 * s, -0.32 * s, 0.09 * s],
          [0.16 * s, -0.46 * s, 0.09 * s],
        ],
        "#7a9a7a",
      );
      if (stage === 3)
        for (const [x, y] of [
          [-0.16, -0.3],
          [0.16, -0.38],
        ])
          owlEyes(context, x, y, 0.045, true, "#c9d66a");
      if (stage === 4)
        for (const [x, y, r] of [
          [-0.2, -0.26, 0.06],
          [0.2, -0.32, 0.06],
          [0.0, -0.5, 0.065],
        ])
          owlEyes(context, x, y, r, blink, "#ffe066");
    },
    item(context, blink) {
      stalk(
        context,
        [
          [0.1, 0.42],
          [0.04, 0.1],
          [-0.02, -0.1],
        ],
        "#6b4b3a",
        0.035,
      );
      for (const [x, y, angle] of [
        [0.04, 0.16, 1.1],
        [0.0, -0.02, -1.0],
        [-0.02, -0.18, 0.5],
      ])
        leaf(context, x, y, 0.24, 0.1, angle, "#4f6f5a");
      owlEyes(context, -0.04, -0.2, 0.13, blink, "#ffe066");
    },
  },

  // Humbacza tykwa (fantazyjna — humbak): liście jak u dyni; 3 — mała zielona tykwa; 4 — tykwa-humbak z ogonem,
  // płetwą, oczkiem i fontanną.
  humbaczaTykwa: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.6, 0.9, 1][stage];
      cloud(
        context,
        [
          [-0.25 * s, -0.18 * s, 0.15 * s],
          [0.25 * s, -0.2 * s, 0.15 * s],
          [0, -0.3 * s, 0.17 * s],
        ],
        GREENS.dark,
      );
      leafMarks(
        context,
        [
          [-0.22 * s, -0.2 * s, 0.09 * s],
          [0.05 * s, -0.32 * s, 0.1 * s],
        ],
        GREENS.leaf,
      );
      tendril(context, 0.38 * s, -0.1, 0.05);
      if (stage === 3) whaleGourd(context, 0.02, -0.08, 0.12, "#9bd36a", false);
      if (stage === 4) whaleGourd(context, 0.0, -0.12, 0.25, "#6f8fb8", true);
    },
    item(context) {
      whaleGourd(context, 0, 0.08, 0.36, "#6f8fb8", true);
    },
  },

  // Lilia humbaczka (staw, fantazyjna — humbak): liście na wodzie; 3 — różowy pąk; 4 — otwarta lilia, z której
  // wynurza się ogon humbaka (świeci — render/magic.js; odrasta).
  liliaHumbaczka: {
    sprout: "round",
    draw(context, stage) {
      const s = [0, 0, 0.7, 0.9, 1][stage];
      lilyPad(context, -0.2 * s, -0.02, 0.2 * s, 0.4);
      lilyPad(context, 0.22 * s, -0.05, 0.17 * s, 2.4);
      if (stage === 2) return;
      stalk(
        context,
        [
          [0, -0.04],
          [0.02, -0.14],
          [0, -0.22],
        ],
        "#4fae7a",
        0.03,
        LINE * 0.7,
      );
      if (stage === 3) {
        context.beginPath();
        context.moveTo(0, -0.42);
        context.quadraticCurveTo(0.12, -0.3, 0.05, -0.2);
        context.lineTo(-0.05, -0.2);
        context.quadraticCurveTo(-0.12, -0.3, 0, -0.42);
        context.closePath();
        fillStroke(context, "#ffb3cb");
        return;
      }
      lilyFlower(context, 0, -0.24, 0.18);
      whaleTail(context, 0, -0.34, 0.17);
    },
    item(context) {
      lilyPad(context, 0, 0.26, 0.3, 0.5);
      lilyFlower(context, 0, 0.08, 0.28);
      whaleTail(context, 0, -0.06, 0.26);
    },
  },

  // ---------- Kozie odmiany (Analiza 14, etap M3 — niespodzianka) ----------
  // Z nasion zwykłej rośliny czasem wyrasta jej kozia odmiana (SURPRISES w data/plants.js). Do etapu 2 rysunek jest
  // dokładnie taki jak zwykłej rośliny (kózka pokazuje się dopiero na etapie 3 — śpi, na etapie 4 mruga).

  // Kozia rzodkiewka: różowa bulwa z buzią kózki, różki z natki, uszka i biała bródka zamiast korzonka.
  koziaRzodkiewka: {
    sprout: "round",
    draw(context, stage, blink) {
      if (stage === 2) return PLANT_ART.rzodkiewka.draw(context, stage);
      const s = [0, 0, 0.62, 0.85, 1][stage];
      rosette(context, [-1, -0.4, 0.35, 0.95], 0.42 * s, 0.15 * s, GREENS.leaf);
      const r = stage === 4 ? 0.19 : 0.12;
      goatRadish(context, 0, -r * 0.62, r, stage === 4 ? blink : true);
    },
    item(context, blink) {
      for (const angle of [-0.45, 0.45]) leaf(context, 0, -0.14, 0.24, 0.09, angle, GREENS.leaf);
      goatRadish(context, 0, 0.06, 0.25, blink);
    },
  },

  // Kozi tulipan: kielich tulipana z buzią kózki, kozimi różkami zza płatków (dojrzały kwiat) i białą bródką.
  koziTulipan: {
    sprout: "blade",
    draw(context, stage, blink) {
      if (stage === 2) return PLANT_ART.tulipan.draw(context, stage);
      const h = [0, 0, 0.42, 0.62, 0.7][stage];
      const heads = clumpHeads(h, 3);
      leaf(context, -0.03, -0.02, 0.4 * (h / 0.7), 0.13, -0.55, GREENS.blue);
      leaf(context, 0.03, -0.02, 0.36 * (h / 0.7), 0.12, 0.55, GREENS.blue);
      clumpStems(context, heads, GREENS.blue);
      for (const [x, y, r] of heads) {
        if (stage === 3) {
          // Pąk z białą bródką — kózka jeszcze śpi w środku.
          goatBeard(context, x, y + 0.02, 0.07 * r);
          ell(context, x, y - 0.05, 0.06 * r, 0.09 * r, "#b5dd8a", LINE * 0.8);
        } else goatTulip(context, x, y - 0.06, 0.17 * r, x ? "#ff8fb0" : "#ff6f9a", blink);
      }
    },
    item(context, blink) {
      bouquet(context, (x, y) => goatTulip(context, x, y, 0.17, "#ff6f9a", blink), GREENS.blue);
    },
  },

  // Kozia truskawka: truskawki-kózki w białe kropki, z różkami, uszkami i buzią.
  koziaTruskawka: {
    sprout: "round",
    draw(context, stage, blink) {
      if (stage === 2) return PLANT_ART.truskawka.draw(context, stage);
      const s = [0, 0, 0.65, 0.9, 1][stage];
      for (const [dx, angle] of [
        [-0.08, -0.9],
        [0.08, 0.9],
        [0, -0.25],
        [0, 0.3],
      ]) {
        const tipX = dx + Math.sin(angle) * 0.22 * s;
        const tipY = -0.04 - Math.cos(angle) * 0.22 * s;
        stroke(
          context,
          [
            [0, -0.02],
            [tipX, tipY],
          ],
          GREENS.dark,
          0.02,
        );
        for (const turn of [-0.65, 0, 0.65])
          leaf(context, tipX, tipY, 0.2 * s, 0.12 * s, angle + turn, GREENS.leaf, { vein: true });
      }
      if (stage === 3) {
        // Zielone truskawki-kózki śpią.
        goatStrawberry(context, -0.26, -0.1, 0.075, true, "#b5dd8a");
        goatStrawberry(context, 0.25, -0.13, 0.075, true, "#b5dd8a");
      } else {
        goatStrawberry(context, -0.27, -0.06, 0.1, blink);
        goatStrawberry(context, 0.27, -0.08, 0.1, blink);
        goatStrawberry(context, 0.02, 0.02, 0.09, blink);
      }
    },
    item(context, blink) {
      for (const angle of [-0.9, 0.9]) leaf(context, 0, 0.1, 0.3, 0.14, angle, GREENS.leaf);
      goatStrawberry(context, 0, 0.02, 0.27, blink);
    },
  },

  // Kozi słonecznik: buzia kózki w środku kwiatu, płatki dookoła jak grzywka, różki i uszka na płatkach.
  koziSlonecznik: {
    sprout: "round",
    draw(context, stage, blink) {
      if (stage === 2) return PLANT_ART.slonecznik.draw(context, stage);
      const h = [0, 0, 0.5, 0.85, 0.95][stage];
      stalk(
        context,
        [
          [0, 0],
          [0.05, -h * 0.5],
          [0.03, -h],
        ],
        GREENS.dark,
        0.04,
      );
      for (const [y, side] of [
        [0.3, -1],
        [0.5, 1],
        [0.72, -1],
      ])
        leaf(context, 0.03, -h * y, 0.28, 0.14, side * 1.1, GREENS.leaf);
      if (stage === 3) {
        // Zielony pąk z buzią, która jeszcze śpi.
        star(context, 0.03, -h, 0.14, 8, 0.6, "#c9d66a", LINE * 0.7);
        ell(context, 0.03, -h, 0.085, 0.085, "#fffaf2", LINE * 0.7);
        goatFace(context, 0.03, -h, 0.085, true);
      } else goatSunflower(context, 0.04, -h, 0.17, blink);
    },
    item(context, blink) {
      stalk(
        context,
        [
          [0.05, 0.45],
          [0, 0.0],
        ],
        GREENS.dark,
        0.04,
      );
      leaf(context, 0.03, 0.3, 0.2, 0.1, 1.2, GREENS.leaf);
      goatSunflower(context, 0, -0.08, 0.22, blink);
    },
  },

  // Kozia dynia: dynia z różkami, uszkami, buzią i bródką z zielonego wąsa.
  koziaDynia: {
    sprout: "round",
    draw(context, stage, blink) {
      if (stage === 2) return PLANT_ART.dynia.draw(context, stage);
      const s = [0, 0, 0.6, 0.9, 1][stage];
      cloud(
        context,
        [
          [-0.25 * s, -0.18 * s, 0.15 * s],
          [0.25 * s, -0.2 * s, 0.15 * s],
          [0, -0.3 * s, 0.17 * s],
        ],
        GREENS.dark,
      );
      leafMarks(
        context,
        [
          [-0.22 * s, -0.2 * s, 0.09 * s],
          [0.05 * s, -0.32 * s, 0.1 * s],
        ],
        GREENS.leaf,
      );
      tendril(context, -0.38 * s, -0.08, 0.05);
      if (stage === 3) goatPumpkin(context, 0.08, -0.1, 0.12, "#9bd36a", true);
      else goatPumpkin(context, 0.02, -0.14, 0.23, "#f08a24", blink);
    },
    item(context, blink) {
      goatPumpkin(context, 0, 0.02, 0.32, "#f08a24", blink);
    },
  },

  // Kozia kapusta: główka kózki otulona liśćmi kapusty jak chustką, różki wystają spod chustki.
  koziaKapusta: {
    sprout: "round",
    draw(context, stage, blink) {
      if (stage === 2) return PLANT_ART.kapusta.draw(context, stage);
      const s = [0, 0, 0.6, 0.85, 1][stage];
      for (const angle of [-1.35, 1.35, -0.75, 0.75])
        leaf(context, 0, -0.04, 0.4 * s, 0.22 * s, angle, GREENS.blue, { vein: true });
      goatCabbage(context, 0, -0.2 * s, 0.2 * s, stage === 4 ? blink : true);
    },
    item(context, blink) {
      for (const angle of [-1.2, 1.2]) leaf(context, 0, 0.2, 0.4, 0.22, angle, GREENS.blue);
      goatCabbage(context, 0, -0.02, 0.3, blink);
    },
  },

  // Etap 4 (Z1, Analiza 11): rośliny-zwierzątka z Zagrody — render/art/zagroda.js.
  ...ANIMAL_ART,
};

// ---------- Kształty owoców (używane wyżej) ----------

// ---------- Kształty roślin z etapu R3 (Analiza 12) ----------

/** Liść szpinaku: krótki ogonek i szeroka „łyżeczka”. */
function spinachLeaf(context, x, y, length, angle, color) {
  const px = x + Math.sin(angle) * length * 0.32;
  const py = y - Math.cos(angle) * length * 0.32;
  stalk(
    context,
    [
      [x, y],
      [px, py],
    ],
    shade(color, 0.08),
    0.022,
    LINE * 0.7,
  );
  leaf(context, px, py, length * 0.7, length * 0.38, angle, color, { vein: true, lw: LINE * 0.9 });
}

/** Szczypior cebuli — zielona rurka (łodyga z zaokrąglonym końcem). */
function chive(context, x, y, h, angle, color) {
  stalk(
    context,
    [
      [x, y],
      [x + Math.sin(angle) * h * 0.35, y - h * 0.55],
      [x + Math.sin(angle) * h * 0.85, y - h * Math.cos(angle * 0.6)],
    ],
    color,
    0.042,
    LINE * 0.8,
  );
}

/** Cebulka: złota kropla z paskami łusek, korzonkami i połyskiem. */
function onionBulb(context, x, y, r, color) {
  for (const dx of [-0.3, 0, 0.3])
    stroke(
      context,
      [
        [x + dx * r, y + r * 0.72],
        [x + dx * r * 1.5, y + r * 1.05],
      ],
      "#c9a47e",
      LINE * 0.6,
    );
  context.beginPath();
  context.moveTo(x, y - r * 1.25);
  context.bezierCurveTo(x + r * 0.25, y - r * 0.75, x + r * 1.1, y - r * 0.55, x + r * 1.0, y + r * 0.2);
  context.quadraticCurveTo(x + r * 0.8, y + r * 0.8, x, y + r * 0.8);
  context.quadraticCurveTo(x - r * 0.8, y + r * 0.8, x - r * 1.0, y + r * 0.2);
  context.bezierCurveTo(x - r * 1.1, y - r * 0.55, x - r * 0.25, y - r * 0.75, x, y - r * 1.25);
  context.closePath();
  fillStroke(context, color);
  for (const dx of [-0.5, 0.5])
    stroke(
      context,
      [
        [x + dx * r * 0.3, y - r * 0.85],
        [x + dx * r * 1.15, y - r * 0.05],
        [x + dx * r * 0.55, y + r * 0.68],
      ],
      shade(color, -0.22),
      LINE * 0.55,
    );
  shine(context, x - r * 0.45, y - r * 0.2, r * 0.13, r * 0.26, 0.3);
}

/** Liść rabarbaru: duży, falowany (chmurka z kółek) z jasnymi żyłkami. */
function rhubarbLeaf(context, x, y, size, angle, color) {
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const at = (t, side) => [x + dx * size * t - dy * size * side, y + dy * size * t + dx * size * side];
  cloud(
    context,
    [
      [...at(0.4, 0), size * 0.36],
      [...at(0.66, -0.27), size * 0.3],
      [...at(0.66, 0.27), size * 0.3],
      [...at(0.88, 0), size * 0.3],
    ],
    color,
    LINE * 0.9,
  );
  const vein = shade(color, 0.35);
  for (const [t, side] of [
    [1.02, 0],
    [0.72, -0.4],
    [0.72, 0.4],
  ])
    stroke(context, [at(0.12, 0), at(t, side)], vein, 0.016);
}

/** Pęd szparaga: zielony, z fioletowym łuskowatym czubkiem; (x, y) — podstawa, obrót `angle`. */
function spear(context, x, y, length, angle, tip) {
  const w = 0.044;
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.beginPath();
  context.moveTo(-w, 0);
  context.lineTo(-w * 0.85, -length * 0.8);
  context.quadraticCurveTo(0, -length * 1.1, w * 0.85, -length * 0.8);
  context.lineTo(w, 0);
  context.closePath();
  fillStroke(context, "#7cc96a", LINE * 0.8);
  context.beginPath();
  context.moveTo(-w * 0.85, -length * 0.8);
  context.quadraticCurveTo(0, -length * 1.1, w * 0.85, -length * 0.8);
  context.quadraticCurveTo(0, -length * 0.72, -w * 0.85, -length * 0.8);
  context.closePath();
  fillStroke(context, tip, LINE * 0.6);
  for (const t of [0.34, 0.56])
    stroke(
      context,
      [
        [-w * 0.7, -length * t + 0.02],
        [0, -length * t],
        [w * 0.7, -length * t + 0.02],
      ],
      "#4f9a5a",
      0.012,
    );
  shine(context, -w * 0.4, -length * 0.45, w * 0.18, length * 0.14, 0);
  context.restore();
}

/** Iskierki szronu (zima): białe kropki z krzyżykiem w punktach `spots`. */
function frost(context, spots) {
  for (const [x, y] of spots) {
    context.beginPath();
    context.arc(x, y, 0.02, 0, TAU);
    context.fillStyle = "rgba(255, 255, 255, 0.92)";
    context.fill();
    for (const [ax, ay] of [
      [0.045, 0],
      [0, 0.045],
    ])
      stroke(
        context,
        [
          [x - ax, y - ay],
          [x + ax, y + ay],
        ],
        "rgba(255, 255, 255, 0.85)",
        0.01,
      );
  }
}

/** Czarna rzodkiew: ciemnofioletowa kulka z ogonkiem, jaśniejszymi kreskami i połyskiem. */
function blackRadish(context, x, y, r) {
  stroke(
    context,
    [
      [x, y + r * 0.8],
      [x + r * 0.12, y + r * 1.35],
    ],
    INK,
    LINE * 0.9,
  );
  context.beginPath();
  context.moveTo(x, y + r * 1.0);
  context.bezierCurveTo(x - r * 1.25, y + r * 0.45, x - r * 1.0, y - r * 0.95, x, y - r * 0.9);
  context.bezierCurveTo(x + r * 1.0, y - r * 0.95, x + r * 1.25, y + r * 0.45, x, y + r * 1.0);
  context.closePath();
  fillStroke(context, "#5a4a6e");
  for (const [dx, dy] of [
    [-0.35, -0.1],
    [0.3, 0.25],
    [-0.1, 0.5],
  ])
    stroke(
      context,
      [
        [x + (dx - 0.14) * r, y + dy * r],
        [x + (dx + 0.14) * r, y + dy * r],
      ],
      "#8a7aa0",
      LINE * 0.5,
    );
  shine(context, x - r * 0.4, y - r * 0.45, r * 0.24, r * 0.14);
}

/** Por (podstawa w (0, 0), wysokość `h`, połowa szerokości łodygi `w`): wachlarz liści i dwukolorowa łodyga. */
function leek(context, h, w) {
  for (const angle of [-0.5, -0.18, 0.16, 0.48]) {
    leaf(context, 0, -h * 0.5, h * 0.55, 0.1, angle, angle < 0 ? "#3f8b5b" : "#4f9e6a", {
      vein: true,
      lw: LINE * 0.85,
    });
  }
  roundRect(context, -w, -h * 0.56, w * 2, h * 0.56 + 0.02, w * 0.9, "#f4f8ea");
  roundRect(context, -w + 0.012, -h * 0.55, w * 2 - 0.024, h * 0.22, w * 0.7, "#b9dfa0", 0);
  roundRect(context, -w + 0.012, -h * 0.35, w * 2 - 0.024, h * 0.08, w * 0.4, "#dcefcb", 0);
  roundRectPath(context, -w, -h * 0.56, w * 2, h * 0.56 + 0.02, w * 0.9);
  context.lineWidth = LINE;
  context.strokeStyle = INK;
  context.stroke();
  shine(context, -w * 0.4, -h * 0.18, w * 0.25, h * 0.1, 0);
}

/** Główka brukselki: zielona kulka z łukami liści i połyskiem. */
function brusselSprout(context, x, y, r) {
  ell(context, x, y, r, r * 0.95, "#8fd27a", r > 0.1 ? LINE : LINE * 0.75);
  context.beginPath();
  context.arc(x - r * 0.25, y + r * 0.05, r * 0.72, -1.1, 1.2);
  context.moveTo(x + r * 0.55, y - r * 0.55);
  context.arc(x + r * 0.2, y + r * 0.05, r * 0.68, -1.0, 0.9);
  context.lineWidth = Math.max(0.01, r * 0.11);
  context.strokeStyle = "#5fae5a";
  context.lineCap = "round";
  context.stroke();
  shine(context, x - r * 0.45, y - r * 0.4, r * 0.22, r * 0.14);
}

/** Kielich krokusa: dwa tylne płatki, pomarańczowy słupek i przedni płatek z połyskiem. */
function crocusHead(context, x, y, r, color) {
  for (const side of [-1, 1])
    leaf(context, x, y + r * 0.6, r * 1.5, r * 0.8, side * 0.45, shade(color, -0.15), {
      vein: false,
      lw: LINE * 0.8,
    });
  for (const dx of [-0.13, 0.13, 0])
    ell(context, x + dx * r, y - r * 0.72 - (dx ? 0 : r * 0.08), r * 0.09, r * 0.17, "#f08a24", LINE * 0.5);
  leaf(context, x, y + r * 0.6, r * 1.25, r * 0.85, 0, color, { vein: true, lw: LINE * 0.8 });
  shine(context, x - r * 0.18, y - r * 0.15, r * 0.08, r * 0.2, 0.1);
}

/** Kłos hiacynta: gwiazdkowe kwiatki od `y` w górę na długości `length`; bez koloru — zielone pąki. */
function hyacinthSpike(context, x, y, length, color) {
  const rows = 6;
  for (let row = 0; row < rows; row += 1) {
    const t = row / (rows - 1);
    const py = y - length * t;
    const size = 0.07 * (1.08 - t * 0.38);
    const spread = size * (1.05 - t * 0.3);
    for (const side of [-1, 1, 0]) {
      const px = x + side * spread + (row % 2 ? 0.012 : -0.012);
      if (!color) ell(context, px, py, size * 0.55, size * 0.6, "#c9e6a0", LINE * 0.5);
      else {
        star(context, px, py, size, 6, 0.55, side ? shade(color, -0.12) : color, LINE * 0.5, row * 0.3);
        ell(context, px, py, size * 0.22, size * 0.22, shade(color, 0.55), 0);
      }
    }
  }
  if (color) shine(context, x - 0.04, y - length * 0.55, 0.018, 0.05, 0.1);
}

// ---------- Kształty roślin z etapu R4 (Analiza 12) ----------

/** Strąk fasolki: długi, cienki, lekko wygięty, z zaostrzonym końcem; (x, y) — szypułka u góry, obrót `angle`. */
function beanPod(context, x, y, length, angle, color) {
  const w = length * 0.11;
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.beginPath();
  context.moveTo(-w * 0.6, 0);
  context.quadraticCurveTo(-w * 1.2, length * 0.5, w * 0.3, length);
  context.quadraticCurveTo(w * 1.4, length * 0.5, w * 0.6, 0);
  context.closePath();
  fillStroke(context, color, LINE * 0.75);
  stroke(
    context,
    [
      [w * 0.1, length * 0.12],
      [w * 0.45, length * 0.5],
      [w * 0.25, length * 0.86],
    ],
    shade(color, 0.4),
    LINE * 0.45,
  );
  star(context, 0, 0, w * 1.1, 4, 0.45, GREENS.leaf, LINE * 0.55, 0);
  context.restore();
}

/** Bakłażan: fioletowa kropla z zieloną czapeczką i ogonkiem, duży połysk; obrót `angle` wokół (x, y). */
function eggplant(context, x, y, r, angle) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.beginPath();
  context.moveTo(0, -r * 0.75);
  context.bezierCurveTo(r * 0.75, -r * 0.75, r * 0.95, r * 0.6, r * 0.45, r * 1.25);
  context.quadraticCurveTo(0, r * 1.55, -r * 0.45, r * 1.25);
  context.bezierCurveTo(-r * 0.95, r * 0.6, -r * 0.75, -r * 0.75, 0, -r * 0.75);
  context.closePath();
  fillStroke(context, "#6b3fa0");
  ell(context, r * 0.25, r * 0.7, r * 0.3, r * 0.45, shade("#6b3fa0", -0.15), 0);
  star(context, 0, -r * 0.62, r * 0.55, 5, 0.45, GREENS.leaf, LINE * 0.7, Math.PI / 2);
  stroke(
    context,
    [
      [0, -r * 0.8],
      [r * 0.06, -r * 1.12],
    ],
    GREENS.dark,
    r * 0.16,
  );
  shine(context, -r * 0.35, r * 0.25, r * 0.12, r * 0.4, 0.15);
  context.restore();
}

/** Melon w siateczkę: owalny owoc w kolorze `color` z jaśniejszą kratką (przyciętą do owalu) i połyskiem. */
function netMelon(context, x, y, rx, ry, color) {
  ell(context, x, y, rx, ry, color);
  context.save();
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, TAU);
  context.clip();
  context.strokeStyle = shade(color, 0.45);
  context.lineWidth = Math.max(0.008, rx * 0.06);
  for (let index = -3; index <= 3; index += 1) {
    context.beginPath();
    context.moveTo(x + index * rx * 0.36 - rx, y - ry);
    context.lineTo(x + index * rx * 0.36 + rx, y + ry);
    context.moveTo(x + index * rx * 0.36 + rx, y - ry);
    context.lineTo(x + index * rx * 0.36 - rx, y + ry);
    context.stroke();
  }
  context.restore();
  ell(context, x, y, rx, ry, null);
  shine(context, x - rx * 0.4, y - ry * 0.45, rx * 0.22, ry * 0.14);
}

/** Borówka: granatowa kulka z białawym nalotem, koronką na czubku i połyskiem. */
function blueberry(context, x, y, r) {
  ell(context, x, y, r, r, "#4a5fb5", LINE * (r > 0.08 ? 0.9 : 0.7));
  ell(context, x + r * 0.2, y + r * 0.2, r * 0.55, r * 0.5, "#6f80c9", 0);
  star(context, x, y - r * 0.55, r * 0.32, 5, 0.5, "#2f3f80", 0);
  shine(context, x - r * 0.38, y - r * 0.15, r * 0.18, r * 0.24, 0.2, 0.75);
}

/** Kwiatek borówki: mały biały dzwoneczek z różowym brzegiem (wisi w dół). */
function bellFlower(context, x, y, r) {
  context.beginPath();
  context.moveTo(x - r * 0.75, y - r * 0.6);
  context.quadraticCurveTo(x - r * 0.95, y + r * 0.7, x - r * 0.6, y + r);
  context.lineTo(x + r * 0.6, y + r);
  context.quadraticCurveTo(x + r * 0.95, y + r * 0.7, x + r * 0.75, y - r * 0.6);
  context.quadraticCurveTo(x, y - r * 1.1, x - r * 0.75, y - r * 0.6);
  context.closePath();
  fillStroke(context, "#fff6f8", LINE * 0.6);
  ell(context, x, y + r, r * 0.6, r * 0.22, "#ffc2d6", 0);
}

/** Kalarepa: jasnozielona kulka z kilkoma „bliznami” po liściach i połyskiem. */
function kohlrabi(context, x, y, r) {
  if (r <= 0) return;
  ell(context, x, y, r, r * 0.92, "#b9e68a");
  context.fillStyle = "#8fc46a";
  for (const [dx, dy] of [
    [-0.45, -0.1],
    [0.4, 0.05],
    [-0.1, 0.45],
  ]) {
    context.beginPath();
    context.ellipse(x + dx * r, y + dy * r, r * 0.12, r * 0.07, 0, 0, TAU);
    context.fill();
  }
  shine(context, x - r * 0.38, y - r * 0.42, r * 0.24, r * 0.14);
}

/** Bulwa selera: kremowa, guzowata (chmurka z kółek), z korzonkami u dołu i jaśniejszymi kreskami. */
function celeriac(context, x, y, r) {
  for (const dx of [-0.5, -0.15, 0.2, 0.5])
    stroke(
      context,
      [
        [x + dx * r, y + r * 0.7],
        [x + dx * r * 1.4, y + r * 1.15],
      ],
      "#c9a47e",
      LINE * 0.6,
    );
  cloud(
    context,
    [
      [x - r * 0.4, y + r * 0.1, r * 0.6],
      [x + r * 0.4, y + r * 0.12, r * 0.6],
      [x, y - r * 0.2, r * 0.7],
      [x, y + r * 0.3, r * 0.6],
    ],
    "#e8dcb8",
    LINE * 0.9,
  );
  for (const [dx, dy] of [
    [-0.3, 0.2],
    [0.35, 0.35],
    [0.1, -0.3],
  ])
    stroke(
      context,
      [
        [x + (dx - 0.12) * r, y + dy * r],
        [x + (dx + 0.12) * r, y + dy * r + r * 0.04],
      ],
      "#c9b68a",
      LINE * 0.5,
    );
  shine(context, x - r * 0.35, y - r * 0.4, r * 0.2, r * 0.12);
}

/** Liść winorośli: trzy klapy (chmurka z 3 kółek) skierowane w stronę `angle`, z nerwami. */
function vineLeaf(context, x, y, size, angle, color = GREENS.leaf) {
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const at = (t, side) => [x + dx * size * t - dy * size * side, y + dy * size * t + dx * size * side];
  cloud(
    context,
    [
      [...at(0.75, 0), size * 0.42],
      [...at(0.4, -0.42), size * 0.36],
      [...at(0.4, 0.42), size * 0.36],
    ],
    color,
    LINE * 0.85,
  );
  const vein = shade(color, 0.4);
  for (const side of [-0.5, 0, 0.5]) stroke(context, [at(0.05, 0), at(side ? 0.5 : 1.0, side)], vein, 0.014);
}

/** Kiść winogron: trójkąt kuleczek (4–3–2–1 od góry) z ogonkiem; `r` — połowa szerokości kiści. */
function grapeBunch(context, x, y, r, color) {
  stroke(
    context,
    [
      [x, y - r * 0.55],
      [x + r * 0.1, y - r * 0.85],
    ],
    "#8a6a52",
    Math.max(0.012, r * 0.12),
  );
  const g = r * 0.27;
  for (const [row, count] of [
    [0, 4],
    [1, 3],
    [2, 2],
    [3, 1],
  ])
    for (let index = 0; index < count; index += 1) {
      const gx = x + (index - (count - 1) / 2) * g * 1.75;
      const gy = y - r * 0.32 + row * g * 1.6;
      ell(context, gx, gy, g, g, index % 2 ? shade(color, 0.12) : color, LINE * (r > 0.15 ? 0.8 : 0.6));
      shine(context, gx - g * 0.35, gy - g * 0.35, g * 0.22, g * 0.15);
    }
}

/** Kwiat astra: 14 wąskich płatków w dwóch odcieniach i żółty środek. */
function asterHead(context, x, y, r, color) {
  for (let index = 0; index < 14; index += 1) {
    const a = (index / 14) * TAU;
    ell(
      context,
      x + Math.cos(a) * r * 0.58,
      y + Math.sin(a) * r * 0.58,
      r * 0.42,
      r * 0.12,
      index % 2 ? shade(color, -0.12) : color,
      LINE * 0.5,
      a,
    );
  }
  ell(context, x, y, r * 0.3, r * 0.3, "#f4c542", LINE * 0.6);
  shine(context, x - r * 0.1, y - r * 0.12, r * 0.08, r * 0.05);
}

// ---------- Kształty roślin z etapu R5 (Analiza 12) ----------

/** Kwiat marakui („kwiat-zegar”): 10 jasnych płatków, fioletowy wianek z białymi promykami i zielony środek. */
function passionFlower(context, x, y, r) {
  for (let index = 0; index < 10; index += 1) {
    const a = (index / 10) * TAU;
    ell(context, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.42, r * 0.17, "#f6f0ff", LINE * 0.5, a);
  }
  ell(context, x, y, r * 0.62, r * 0.62, "#7b5fc4", LINE * 0.6);
  for (let index = 0; index < 16; index += 1) {
    const a = (index / 16) * TAU;
    stroke(
      context,
      [
        [x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3],
        [x + Math.cos(a) * r * 0.58, y + Math.sin(a) * r * 0.58],
      ],
      index % 2 ? "#ffffff" : "#c9b8f0",
      r * 0.05,
    );
  }
  ell(context, x, y, r * 0.24, r * 0.24, "#9bd36a", LINE * 0.5);
  for (const a of [-1.57, 0.52, 2.62])
    ell(context, x + Math.cos(a) * r * 0.12, y + Math.sin(a) * r * 0.12, r * 0.06, r * 0.06, "#6b3f7a", 0);
}

/** Owoc marakui: fioletowa kula z jaśniejszymi kropkami, zieloną szypułką i połyskiem. */
function passionFruit(context, x, y, r) {
  ell(context, x, y, r, r * 0.95, "#6b3f7a");
  context.fillStyle = "#9a6fae";
  for (const [dx, dy] of [
    [-0.4, 0.1],
    [0.3, -0.3],
    [0.2, 0.45],
    [-0.1, -0.45],
    [0.5, 0.15],
  ]) {
    context.beginPath();
    context.arc(x + dx * r, y + dy * r, r * 0.06, 0, TAU);
    context.fill();
  }
  star(context, x, y - r * 0.85, r * 0.35, 5, 0.4, GREENS.dark, LINE * 0.6);
  shine(context, x - r * 0.38, y - r * 0.3, r * 0.22, r * 0.14);
}

/** Okrągły liść (kiwi): kółko z wcięciem u nasady i nerwami. */
function roundLeaf(context, x, y, r, color) {
  context.beginPath();
  context.moveTo(x, y + r * 0.85);
  context.bezierCurveTo(x - r * 1.3, y + r * 0.6, x - r * 1.1, y - r * 1.05, x, y - r * 0.95);
  context.bezierCurveTo(x + r * 1.1, y - r * 1.05, x + r * 1.3, y + r * 0.6, x, y + r * 0.85);
  context.closePath();
  fillStroke(context, color, LINE * 0.85);
  const vein = shade(color, 0.4);
  for (const [dx, dy] of [
    [0, -0.7],
    [-0.55, -0.2],
    [0.55, -0.2],
  ])
    stroke(
      context,
      [
        [x, y + r * 0.6],
        [x + dx * r, y + dy * r],
      ],
      vein,
      Math.max(0.01, r * 0.08),
    );
}

/** Owoc kiwi: brązowy owal z jaśniejszymi włoskami i połyskiem; obrót `angle`. */
function kiwiFruit(context, x, y, r, angle) {
  ell(context, x, y, r * 0.8, r, "#9a7048", LINE * (r > 0.12 ? 1 : 0.8), angle);
  for (let index = 0; index < 8; index += 1) {
    const a = index * 2.4;
    const d = Math.sqrt((index + 0.5) / 8) * r * 0.65;
    const px = x + Math.cos(a) * d * 0.8;
    const py = y + Math.sin(a) * d;
    stroke(
      context,
      [
        [px, py],
        [px + r * 0.08, py - r * 0.06],
      ],
      "#c9a47e",
      Math.max(0.006, r * 0.05),
    );
  }
  shine(context, x - r * 0.3, y - r * 0.4, r * 0.16, r * 0.24, angle);
}

/** Mango: owalny owoc (żółty z czerwonym rumieńcem; `green` — niedojrzały) z ogonkiem i połyskiem. */
function mangoFruit(context, x, y, r, angle, green = false) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  stroke(
    context,
    [
      [0, -r * 0.85],
      [0, -r * 1.25],
    ],
    "#6b4b3a",
    Math.max(0.01, r * 0.12),
  );
  context.beginPath();
  context.moveTo(0, -r * 0.9);
  context.bezierCurveTo(r * 0.95, -r * 0.95, r * 1.0, r * 0.85, r * 0.1, r * 1.0);
  context.bezierCurveTo(-r * 0.8, r * 1.1, -r * 0.95, -r * 0.8, 0, -r * 0.9);
  context.closePath();
  fillStroke(context, green ? "#9bd36a" : "#ffb347", LINE * (r > 0.12 ? 1 : 0.8));
  if (!green) {
    context.save();
    context.clip();
    ell(context, -r * 0.45, -r * 0.45, r * 0.75, r * 0.6, "#ef6a5a", 0);
    context.restore();
  }
  shine(context, -r * 0.35, -r * 0.2, r * 0.14, r * 0.26, 0.2);
  context.restore();
}

/** Ścieżka gruszki awokado (szerszy dół, węższa góra) o wysokości ok. 2,2 r, obróconej o `angle` wokół (x, y). */
function avocadoPath(context, x, y, r, angle) {
  const c = Math.cos(angle);
  const sn = Math.sin(angle);
  const p = (px, py) => [x + px * c - py * sn, y + px * sn + py * c];
  const points = [
    [0, -r * 1.05],
    [r * 0.55, -r * 0.95],
    [r * 1.0, r * 0.5],
    [0, r * 1.05],
    [-r * 1.0, r * 0.5],
    [-r * 0.55, -r * 0.95],
  ].map(([px, py]) => p(px, py));
  context.beginPath();
  context.moveTo(...points[0]);
  context.bezierCurveTo(...points[1], ...points[2], ...points[3]);
  context.bezierCurveTo(...points[4], ...points[5], ...points[0]);
  context.closePath();
}

/** Awokado: ciemnozielona gruszka z ogonkiem i połyskiem. */
function avocado(context, x, y, r, angle) {
  stroke(
    context,
    [
      [x + Math.sin(angle) * r * 0.95, y - Math.cos(angle) * r * 0.95],
      [x + Math.sin(angle) * r * 1.35, y - Math.cos(angle) * r * 1.35],
    ],
    "#6b4b3a",
    Math.max(0.01, r * 0.12),
  );
  avocadoPath(context, x, y, r, angle);
  fillStroke(context, "#3f6b3a", LINE * (r > 0.12 ? 1 : 0.8));
  shine(context, x - r * 0.35, y + r * 0.05, r * 0.12, r * 0.24, angle + 0.2);
}

/** Liść aloesu: gruby, szarozielony, spiczasty, z białymi kropkami i ząbkami na brzegach. */
function aloeLeaf(context, x, y, length, angle) {
  leaf(context, x, y, length, length * 0.32, angle, "#7fb88a", { vein: false, lw: LINE * 0.85 });
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const nx = -dy;
  const ny = dx;
  context.fillStyle = "rgba(255, 255, 255, 0.85)";
  for (const t of [0.3, 0.5, 0.68]) {
    context.beginPath();
    context.arc(x + dx * length * t, y + dy * length * t, length * 0.022, 0, TAU);
    context.fill();
  }
  for (const t of [0.25, 0.45, 0.62])
    for (const side of [-1, 1]) {
      const half = length * 0.32 * 0.45 * (1 - t * 0.6);
      stroke(
        context,
        [
          [x + dx * length * t + nx * side * half, y + dy * length * t + ny * side * half],
          [
            x + dx * length * t + nx * side * (half + length * 0.04),
            y + dy * length * t + ny * side * (half + length * 0.04),
          ],
        ],
        "#c9e6b8",
        Math.max(0.008, length * 0.025),
      );
    }
}

/** Rurkowaty kwiatek aloesu: pomarańczowa rurka z żółtym końcem, zwieszona pod kątem `angle`. */
function tubeFlower(context, x, y, length, angle) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  roundRect(context, -length * 0.18, 0, length * 0.36, length, length * 0.16, "#f08a24", LINE * 0.6);
  ell(context, 0, length * 0.92, length * 0.16, length * 0.1, "#f4c542", 0);
  context.restore();
}

/** Listek Drzewka szczęścia: gruby, owalny, zielony z czerwonawym brzegiem i połyskiem. */
function jadeLeaf(context, x, y, r, angle) {
  ell(context, x, y, r * 0.75, r, "#5cae6a", LINE * (r > 0.08 ? 0.9 : 0.7), angle);
  context.beginPath();
  context.ellipse(x, y, r * 0.62, r * 0.88, angle, 0, TAU);
  context.lineWidth = Math.max(0.008, r * 0.12);
  context.strokeStyle = "rgba(201, 106, 90, 0.55)";
  context.stroke();
  shine(context, x - r * 0.25, y - r * 0.35, r * 0.15, r * 0.25, angle);
}

// ---------- Kształty roślin niezwykłych i fantazyjnych (etap R6, Analiza 12) ----------

/** Kolory tęczy (Tęczowa marchew — paski i iskierki). */
const RAINBOW = Object.freeze(["#ff6b8a", "#ffb347", "#ffe066", "#7fd67a", "#6fb8f0", "#b48ce0"]);

/** Świetlik: żółty odwłok z białym środkiem i dwa przezroczyste skrzydełka. */
function firefly(context, x, y, r) {
  for (const side of [-1, 1])
    ell(
      context,
      x + side * r * 0.7,
      y - r * 0.5,
      r * 0.7,
      r * 0.4,
      "rgba(255, 255, 255, 0.75)",
      LINE * 0.4,
      side * 0.5,
    );
  ell(context, x, y, r, r, "#ffe58a", LINE * 0.5);
  ell(context, x, y, r * 0.45, r * 0.45, "#ffffff", 0);
}

/** Dzwonek Świetlikowego dzwonka zwieszony z punktu (x, y) w dół; `lit` — w środku siedzi świetlik. */
function glowBell(context, x, y, r, lit) {
  context.beginPath();
  context.moveTo(x - r * 0.45, y);
  context.quadraticCurveTo(x - r * 0.55, y + r * 0.7, x - r * 0.95, y + r * 1.15);
  context.quadraticCurveTo(x, y + r * 1.0, x + r * 0.95, y + r * 1.15);
  context.quadraticCurveTo(x + r * 0.55, y + r * 0.7, x + r * 0.45, y);
  context.quadraticCurveTo(x, y - r * 0.25, x - r * 0.45, y);
  context.closePath();
  fillStroke(context, "#a9b8f0", LINE * (r > 0.1 ? 1 : 0.75));
  ell(context, x, y + r * 1.08, r * 0.7, r * 0.16, lit ? "#fff3b0" : "#8796d6", 0);
  if (lit) firefly(context, x, y + r * 1.22, r * 0.32);
  shine(context, x - r * 0.25, y + r * 0.4, r * 0.1, r * 0.22, 0.3);
}

/** Strąk-gwiazdka Gwiezdnej fasoli: złota pięcioramienna gwiazdka z ogonkiem i połyskiem. */
function starPod(context, x, y, r) {
  stroke(
    context,
    [
      [x, y - r * 0.95],
      [x + r * 0.15, y - r * 1.35],
    ],
    "#4f8a5a",
    Math.max(0.01, r * 0.14),
  );
  star(context, x, y, r, 5, 0.5, "#ffd84d", LINE * (r > 0.1 ? 1 : 0.75));
  star(context, x, y, r * 0.45, 5, 0.5, "#fff3a8", 0);
  shine(context, x - r * 0.2, y - r * 0.25, r * 0.12, r * 0.08);
}

/** Ząbkowany liść dmuchawca od nasady (x, y) w kierunku kąta `angle`. */
function dandelionLeaf(context, x, y, length, angle) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  const w = length * 0.22;
  context.beginPath();
  context.moveTo(0, 0);
  for (let index = 1; index <= 4; index += 1) {
    const t = index / 4.6;
    context.lineTo(w * (1 - t * 0.5), -length * (t - 0.08));
    context.lineTo(w * 0.35, -length * t);
  }
  context.lineTo(0, -length);
  for (let index = 4; index >= 1; index -= 1) {
    const t = index / 4.6;
    context.lineTo(-w * 0.35, -length * t);
    context.lineTo(-w * (1 - t * 0.5), -length * (t - 0.08));
  }
  context.closePath();
  fillStroke(context, "#6fbf5a", LINE * 0.8);
  context.restore();
}

/**
 * Nasionko-sówka (Sowi puchowiec; też w locie po zbiorze — render/world.js): parasolka z puchu nad kremowym
 * brzuszkiem z oczkami i dzióbkiem, przechylona o `angle`.
 */
export function owlSeed(context, x, y, r, angle = 0) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.strokeStyle = "rgba(255, 255, 255, 0.95)";
  context.lineWidth = Math.max(0.006, r * 0.08);
  context.lineCap = "round";
  context.beginPath();
  for (let index = 0; index < 7; index += 1) {
    const a = -Math.PI / 2 + (index - 3) * 0.32;
    context.moveTo(0, -r * 0.4);
    context.lineTo(Math.cos(a) * r * 1.3, -r * 0.4 + Math.sin(a) * r * 1.1);
  }
  context.stroke();
  ell(context, 0, r * 0.25, r * 0.42, r * 0.5, "#fff6e3", LINE * (r > 0.08 ? 0.6 : 0.4));
  context.fillStyle = INK;
  for (const side of [-1, 1]) {
    context.beginPath();
    context.arc(side * r * 0.17, r * 0.15, r * 0.09, 0, TAU);
    context.fill();
  }
  poly(
    context,
    [
      [-r * 0.08, r * 0.3],
      [r * 0.08, r * 0.3],
      [0, r * 0.45],
    ],
    "#f59e3b",
    0,
  );
  context.restore();
}

/** Puchowa kula Sowiego puchowca: biały puch z promykami, w środku buźka sówki, dookoła nasionka-sówki. */
function owlPuff(context, x, y, r) {
  ell(context, x, y, r, r, "rgba(255, 255, 255, 0.92)", LINE * 0.5);
  context.strokeStyle = "#d9cdee";
  context.lineWidth = Math.max(0.006, r * 0.05);
  context.beginPath();
  for (let index = 0; index < 16; index += 1) {
    const a = (index / 16) * TAU;
    context.moveTo(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35);
    context.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9);
  }
  context.stroke();
  ell(context, x, y, r * 0.36, r * 0.34, "#fff6e3", LINE * 0.5);
  context.fillStyle = INK;
  for (const side of [-1, 1]) {
    context.beginPath();
    context.arc(x + side * r * 0.13, y - r * 0.04, r * 0.07, 0, TAU);
    context.fill();
  }
  poly(
    context,
    [
      [x - r * 0.06, y + r * 0.06],
      [x + r * 0.06, y + r * 0.06],
      [x, y + r * 0.17],
    ],
    "#f59e3b",
    0,
  );
  for (const a of [-2.3, -0.8])
    owlSeed(context, x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, r * 0.28, a + Math.PI / 2);
}

/** Księżycowa dynia: srebrzystobłękitna dynia z żółtym sierpem księżyca i gwiazdką. */
function moonPumpkin(context, x, y, r) {
  pumpkin(context, x, y, r, "#b8d4f0");
  context.beginPath();
  context.arc(x + r * 0.05, y + r * 0.05, r * 0.32, 0.6, TAU - 0.6);
  context.arc(x + r * 0.2, y - r * 0.02, r * 0.26, TAU - 0.9, 0.9, true);
  context.closePath();
  fillStroke(context, "#fff3a8", LINE * (r > 0.15 ? 0.7 : 0.5));
  star(context, x + r * 0.4, y - r * 0.32, r * 0.1, 5, 0.45, "#ffffff", 0);
}

/** Owoc Chmurkowca: puchata chmurka z błękitnym cieniem; `drops` — kapią z niej dwie kropelki. */
function cloudFruit(context, x, y, r, drops) {
  if (drops)
    for (const dx of [-0.35, 0.3]) {
      context.beginPath();
      context.moveTo(x + dx * r, y + r * 0.55);
      context.quadraticCurveTo(x + dx * r + r * 0.14, y + r * 0.85, x + dx * r, y + r * 0.92);
      context.quadraticCurveTo(x + dx * r - r * 0.14, y + r * 0.85, x + dx * r, y + r * 0.55);
      context.closePath();
      fillStroke(context, "#5cc8e8", LINE * 0.5);
    }
  cloud(
    context,
    [
      [x - r * 0.45, y + r * 0.1, r * 0.42],
      [x + r * 0.45, y + r * 0.12, r * 0.4],
      [x, y - r * 0.2, r * 0.5],
    ],
    "#f4f8ff",
    LINE * (r > 0.12 ? 0.9 : 0.6),
  );
  ell(context, x, y + r * 0.32, r * 0.7, r * 0.12, "#d6e6f7", 0);
  shine(context, x - r * 0.15, y - r * 0.4, r * 0.16, r * 0.08, 0);
}

/** Lampion Lampionowca: papierowa kula w kolorze `color` z żeberkami, zieloną czapeczką i jaśniejszym środkiem. */
function lantern(context, x, y, r, color) {
  stroke(
    context,
    [
      [x, y - r * 1.05],
      [x, y - r * 1.4],
    ],
    "#6b4b3a",
    Math.max(0.01, r * 0.12),
  );
  context.beginPath();
  context.moveTo(x, y - r);
  context.bezierCurveTo(x + r * 1.15, y - r * 0.9, x + r * 0.95, y + r * 0.8, x, y + r);
  context.bezierCurveTo(x - r * 0.95, y + r * 0.8, x - r * 1.15, y - r * 0.9, x, y - r);
  context.closePath();
  fillStroke(context, color, LINE * (r > 0.12 ? 1 : 0.75));
  ell(context, x, y + r * 0.1, r * 0.38, r * 0.48, shade(color, 0.45), 0);
  const rib = shade(color, -0.2);
  for (const k of [-0.5, 0.5]) {
    context.beginPath();
    context.moveTo(x, y - r * 0.95);
    context.quadraticCurveTo(x + k * r * 1.1, y, x, y + r * 0.95);
    context.lineWidth = Math.max(0.006, r * 0.06);
    context.strokeStyle = rib;
    context.stroke();
  }
  star(context, x, y - r * 0.92, r * 0.32, 5, 0.45, "#4f8a3c", LINE * 0.5);
  shine(context, x - r * 0.4, y - r * 0.3, r * 0.12, r * 0.24, 0.2);
}

/** Strąk Kozirożka — zawinięty kozi róg: gruby u nasady (x, y), zakręca w stronę `side` (−1 / 1), z prążkami. */
function hornPod(context, x, y, length, side) {
  const w = length * 0.24;
  context.beginPath();
  context.moveTo(x - side * w * 0.4, y);
  context.quadraticCurveTo(x + side * length * 0.2, y - length * 0.95, x + side * length * 0.85, y - length * 0.6);
  context.quadraticCurveTo(x + side * length * 0.95, y - length * 0.32, x + side * length * 0.7, y - length * 0.36);
  context.quadraticCurveTo(x + side * length * 0.55, y - length * 0.55, x + side * w * 0.6, y);
  context.closePath();
  fillStroke(context, "#ecd29a", LINE * (length > 0.2 ? 0.9 : 0.7));
  for (const t of [0.25, 0.45, 0.65])
    stroke(
      context,
      [
        [x + side * length * (0.05 + t * 0.55), y - length * (0.35 + t * 0.5)],
        [x + side * length * (0.18 + t * 0.6), y - length * (0.25 + t * 0.4)],
      ],
      "#c29a5a",
      Math.max(0.008, length * 0.03),
    );
}

/** Para sowich oczek (Sowie oczka): dwie żółte kulki `color` ze źrenicami i błyskiem, dzióbek pod spodem. */
function owlEyes(context, x, y, r, closed, color) {
  for (const side of [-1, 1]) {
    const ex = x + side * r * 1.02;
    ell(context, ex, y, r, r, color, LINE * (r > 0.08 ? 0.9 : 0.65));
    if (closed) {
      context.beginPath();
      context.arc(ex, y - r * 0.2, r * 0.6, 0.35, Math.PI - 0.35);
      context.lineWidth = Math.max(0.01, r * 0.22);
      context.strokeStyle = INK;
      context.lineCap = "round";
      context.stroke();
    } else {
      ell(context, ex, y + r * 0.08, r * 0.5, r * 0.55, INK, 0);
      ell(context, ex - r * 0.18, y - r * 0.12, r * 0.18, r * 0.18, "#ffffff", 0);
    }
  }
  beak(context, x, y + r * 0.6, r * 0.32);
}

/** Humbacza tykwa: podłużna tykwa w kształcie humbaka — brzuszek w prążki, ogon, płetwa, oczko; `spout` — fontanna. */
function whaleGourd(context, x, y, r, color, spout) {
  // Ogon (z prawej, podniesiony).
  context.beginPath();
  context.moveTo(x + r * 0.8, y - r * 0.05);
  context.quadraticCurveTo(x + r * 1.15, y - r * 0.2, x + r * 1.2, y - r * 0.55);
  context.quadraticCurveTo(x + r * 1.45, y - r * 0.75, x + r * 1.5, y - r * 0.55);
  context.quadraticCurveTo(x + r * 1.3, y - r * 0.5, x + r * 1.3, y - r * 0.4);
  context.quadraticCurveTo(x + r * 1.2, y - r * 0.75, x + r * 0.95, y - r * 0.8);
  context.quadraticCurveTo(x + r * 1.1, y - r * 0.6, x + r * 1.05, y - r * 0.35);
  context.quadraticCurveTo(x + r * 0.95, y - r * 0.15, x + r * 0.7, y - r * 0.25);
  context.closePath();
  fillStroke(context, shade(color, -0.08), LINE * (r > 0.15 ? 0.9 : 0.7));
  // Tułów.
  ell(context, x, y, r * 0.95, r * 0.58, color, LINE * (r > 0.15 ? 1 : 0.75));
  context.save();
  context.beginPath();
  context.ellipse(x, y, r * 0.95, r * 0.58, 0, 0, TAU);
  context.clip();
  ell(context, x - r * 0.05, y + r * 0.48, r * 0.85, r * 0.3, "#dff5fb", 0);
  for (const dx of [-0.45, -0.2, 0.05, 0.3])
    stroke(
      context,
      [
        [x + dx * r, y + r * 0.26],
        [x + dx * r + r * 0.05, y + r * 0.5],
      ],
      "#a9c8e0",
      Math.max(0.008, r * 0.04),
    );
  context.restore();
  ell(context, x - r * 0.95 * 0, y, r * 0.95, r * 0.58, null, LINE * (r > 0.15 ? 1 : 0.75));
  // Płetwa i oczko.
  ell(context, x - r * 0.05, y + r * 0.28, r * 0.32, r * 0.1, shade(color, -0.12), LINE * 0.6, 0.5);
  ell(context, x - r * 0.55, y - r * 0.05, r * 0.08, r * 0.09, INK, 0);
  ell(context, x - r * 0.57, y - r * 0.08, r * 0.03, r * 0.03, "#ffffff", 0);
  // Ogonek tykwy (szypułka) na grzbiecie.
  stalk(
    context,
    [
      [x + r * 0.15, y - r * 0.55],
      [x + r * 0.2, y - r * 0.72],
    ],
    "#7a5a2a",
    Math.max(0.012, r * 0.1),
    LINE * 0.6,
  );
  if (spout)
    for (const side of [-1, 0, 1])
      stroke(
        context,
        [
          [x - r * 0.35, y - r * 0.55],
          [x - r * 0.35 + side * r * 0.22, y - r * (side ? 0.9 : 1.0)],
        ],
        "#5cc8e8",
        Math.max(0.012, r * 0.08),
      );
  shine(context, x - r * 0.35, y - r * 0.3, r * 0.2, r * 0.08, -0.2);
}

/** Liść lilii na wodzie: płaski zielony owal z wcięciem, obrócony o `angle`. */
function lilyPad(context, x, y, r, angle) {
  context.beginPath();
  context.ellipse(x, y, r, r * 0.42, 0, angle, angle + TAU - 0.55);
  context.lineTo(x, y);
  context.closePath();
  fillStroke(context, "#4fae7a", LINE * 0.8);
  shine(context, x - r * 0.3, y - r * 0.12, r * 0.18, r * 0.05, 0);
}

/** Otwarta lilia: 8 różowych spiczastych płatków dookoła żółtego środka (widziana lekko z boku). */
function lilyFlower(context, x, y, r) {
  for (let index = 0; index < 8; index += 1) {
    const a = (index / 8) * TAU + 0.2;
    leaf(context, x, y, r, r * 0.38, a, index % 2 ? "#ffd0e0" : "#ffb3cb", { vein: false, lw: LINE * 0.7 });
  }
  ell(context, x, y, r * 0.22, r * 0.18, "#f4c542", LINE * 0.6);
}

/** Ogon humbaka wynurzony z kwiatu: błękitna płetwa ogonowa na trzonku i kropelka. */
function whaleTail(context, x, y, r) {
  context.beginPath();
  context.moveTo(x - r * 0.12, y + r * 0.6);
  context.quadraticCurveTo(x - r * 0.1, y - r * 0.1, x - r * 0.15, y - r * 0.2);
  context.quadraticCurveTo(x - r * 0.75, y - r * 0.2, x - r * 1.0, y - r * 0.7);
  context.quadraticCurveTo(x - r * 0.5, y - r * 0.55, x, y - r * 0.35);
  context.quadraticCurveTo(x + r * 0.5, y - r * 0.55, x + r * 1.0, y - r * 0.7);
  context.quadraticCurveTo(x + r * 0.75, y - r * 0.2, x + r * 0.15, y - r * 0.2);
  context.quadraticCurveTo(x + r * 0.1, y - r * 0.1, x + r * 0.12, y + r * 0.6);
  context.closePath();
  fillStroke(context, "#4d9de0", LINE * (r > 0.15 ? 0.9 : 0.7));
  ell(context, x - r * 0.5, y - r * 0.42, r * 0.22, r * 0.07, "#dff5fb", 0, 0.4);
  ell(context, x + r * 0.5, y - r * 0.42, r * 0.22, r * 0.07, "#dff5fb", 0, -0.4);
  ell(context, x + r * 0.9, y - r * 1.05, r * 0.08, r * 0.11, "#9fd8ff", LINE * 0.4);
}

/** Dzwonek przebiśniegu wiszący pod końcem łodyżki (x, y): trzy białe płatki, zielony znaczek i zalążek. */
function snowdropHead(context, x, y, r) {
  for (const side of [-1, 1])
    leaf(context, x, y + r * 0.2, r * 1.35, r * 0.62, Math.PI - side * 0.5, "#f4f1ea", {
      vein: false,
      lw: LINE * 0.75,
    });
  leaf(context, x, y + r * 0.2, r * 1.45, r * 0.72, Math.PI, "#ffffff", { vein: false, lw: LINE * 0.75 });
  stroke(
    context,
    [
      [x - r * 0.12, y + r * 1.32],
      [x, y + r * 1.42],
      [x + r * 0.12, y + r * 1.32],
    ],
    "#6fbf5a",
    LINE * 0.6,
  );
  ell(context, x, y + r * 0.12, r * 0.2, r * 0.22, "#7cc96a", LINE * 0.7);
  shine(context, x - r * 0.2, y + r * 0.75, r * 0.07, r * 0.22, 0);
}

// Plony do rysunków roślin i ikon: papryka, cukinia, kolba kukurydzy, melon, dynia.
function bellPepper(context, x, y, r, color) {
  context.beginPath();
  context.moveTo(x - r * 0.85, y - r * 0.55);
  context.quadraticCurveTo(x, y - r * 0.95, x + r * 0.85, y - r * 0.55);
  context.quadraticCurveTo(x + r * 1.05, y + r * 0.6, x + r * 0.45, y + r * 1.05);
  context.quadraticCurveTo(x + r * 0.2, y + r * 0.85, x, y + r * 1.05);
  context.quadraticCurveTo(x - r * 0.2, y + r * 0.85, x - r * 0.45, y + r * 1.05);
  context.quadraticCurveTo(x - r * 1.05, y + r * 0.6, x - r * 0.85, y - r * 0.55);
  context.closePath();
  fillStroke(context, color);
  stroke(
    context,
    [
      [x + r * 0.15, y - r * 0.3],
      [x + r * 0.2, y + r * 0.8],
    ],
    shade(color, -0.2),
    LINE * 0.6,
  );
  stalk(
    context,
    [
      [x, y - r * 0.7],
      [x + r * 0.1, y - r * 1.2],
    ],
    GREENS.dark,
    r * 0.22,
    LINE * 0.7,
  );
  shine(context, x - r * 0.45, y - r * 0.1, r * 0.15, r * 0.3, 0.1);
}

function zucchini(context, x, y, length, angle) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  roundRect(context, -length / 2, -length * 0.11, length, length * 0.24, length * 0.12, "#2e8b57");
  context.fillStyle = "#4fae72";
  for (const dx of [-0.25, 0, 0.25])
    context.fillRect(dx * length - length * 0.06, -length * 0.02, length * 0.12, length * 0.025);
  roundRect(
    context,
    length / 2 - length * 0.04,
    -length * 0.05,
    length * 0.08,
    length * 0.1,
    length * 0.03,
    "#c9d66a",
    LINE * 0.7,
  );
  shine(context, -length * 0.2, -length * 0.06, length * 0.12, length * 0.025, 0);
  context.restore();
}

function cob(context, x, y, r, angle) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  // Kolba i odchylone liście okrywy.
  ell(context, 0, -r * 0.2, r * 0.5, r * 1.15, "#f4c542");
  context.fillStyle = "#ffe27a";
  for (let row = 0; row < 5; row += 1)
    for (let column = -1; column <= 1; column += 1) {
      context.beginPath();
      context.arc(column * r * 0.24, -r * 0.95 + row * r * 0.35, r * 0.09, 0, TAU);
      context.fill();
    }
  leaf(context, -r * 0.1, r * 0.75, r * 1.5, r * 0.4, -0.35, GREENS.leaf, { vein: false });
  leaf(context, r * 0.1, r * 0.75, r * 1.4, r * 0.38, 0.4, GREENS.dark, { vein: false });
  stroke(
    context,
    [
      [0, -r * 1.3],
      [r * 0.15, -r * 1.65],
      [r * 0.35, -r * 1.6],
    ],
    "#b07a52",
    LINE * 0.7,
  );
  context.restore();
}

function melon(context, x, y, rx, ry) {
  ell(context, x, y, rx, ry, "#3fae6a");
  context.save();
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, TAU);
  context.clip();
  context.strokeStyle = "#2a7a46";
  context.lineWidth = rx * 0.16;
  for (const dx of [-0.6, -0.2, 0.2, 0.6]) {
    context.beginPath();
    context.moveTo(x + dx * rx, y - ry);
    for (let step = 1; step <= 6; step += 1)
      context.lineTo(x + dx * rx + (step % 2 ? rx * 0.08 : -rx * 0.08), y - ry + (step / 6) * ry * 2);
    context.stroke();
  }
  context.restore();
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, TAU);
  context.lineWidth = LINE;
  context.strokeStyle = INK;
  context.stroke();
  shine(context, x - rx * 0.45, y - ry * 0.45, rx * 0.2, ry * 0.12);
}

function pumpkin(context, x, y, r, color) {
  for (const [dx, rx] of [
    [-0.45, 0.55],
    [0.45, 0.55],
    [0, 0.6],
  ])
    ell(context, x + dx * r, y, rx * r, r * 0.78, dx === 0 ? color : shade(color, -0.08));
  stalk(
    context,
    [
      [x, y - r * 0.65],
      [x + r * 0.08, y - r * 0.95],
      [x + r * 0.22, y - r * 1.0],
    ],
    "#7a5a2a",
    r * 0.14,
    LINE * 0.8,
  );
  shine(context, x - r * 0.15, y - r * 0.35, r * 0.1, r * 0.2, 0.2);
}

/**
 * Główka kózki z kalafiorową czupryną: rogi, uszka na boki, podłużny kremowy pyszczek z małym ciemnym noskiem, uśmiechem
 * i bródką, oczka
 * (`closed` — mruga / śpi), a nad czołem — różyczka kalafiora zamiast włosów. (x, y) — środek głowy, `r` — promień.
 */
export function goatHead(context, x, y, r, closed, { hair = "kalafior" } = {}) {
  // Rogi za czupryną.
  for (const side of [-1, 1]) {
    context.beginPath();
    context.moveTo(x + side * r * 0.35, y - r * 0.55);
    context.quadraticCurveTo(x + side * r * 0.5, y - r * 1.35, x + side * r * 1.05, y - r * 1.2);
    context.quadraticCurveTo(x + side * r * 0.62, y - r * 1.05, x + side * r * 0.6, y - r * 0.45);
    context.closePath();
    fillStroke(context, "#d9b27a");
  }
  // Uszka na boki, różowe w środku.
  for (const side of [-1, 1]) {
    ell(context, x + side * r * 1.0, y - r * 0.15, r * 0.42, r * 0.18, "#fffaf2", LINE, side * 0.35);
    ell(context, x + side * r * 1.02, y - r * 0.13, r * 0.25, r * 0.08, "#ffc2d1", 0, side * 0.35);
  }
  // Głowa i bródka.
  poly(
    context,
    [
      [x - r * 0.18, y + r * 0.85],
      [x, y + r * 1.25],
      [x + r * 0.18, y + r * 0.85],
    ],
    "#fffaf2",
    LINE * 0.8,
  );
  // Kozi pyszczek (uwaga właściciela z 2026-11-30: wcześniejszy różowy owal wyglądał jak świński ryjek): podłużna
  // głowa zwężająca się ku dołowi, mały ciemny nosek-trójkącik i uśmiech „ω” pod nim — jak kózki z atlasu.
  context.beginPath();
  context.moveTo(x, y - r * 0.85);
  context.bezierCurveTo(x + r * 0.95, y - r * 0.85, x + r * 0.7, y + r * 0.55, x + r * 0.3, y + r * 0.85);
  context.quadraticCurveTo(x, y + r * 1.02, x - r * 0.3, y + r * 0.85);
  context.bezierCurveTo(x - r * 0.7, y + r * 0.55, x - r * 0.95, y - r * 0.85, x, y - r * 0.85);
  context.closePath();
  fillStroke(context, "#fffaf2");
  context.beginPath();
  context.moveTo(x - r * 0.11, y + r * 0.56);
  context.quadraticCurveTo(x, y + r * 0.5, x + r * 0.11, y + r * 0.56);
  context.quadraticCurveTo(x + r * 0.02, y + r * 0.7, x, y + r * 0.7);
  context.quadraticCurveTo(x - r * 0.02, y + r * 0.7, x - r * 0.11, y + r * 0.56);
  context.closePath();
  fillStroke(context, INK, 0);
  context.beginPath();
  context.moveTo(x, y + r * 0.68);
  context.lineTo(x, y + r * 0.76);
  context.moveTo(x - r * 0.16, y + r * 0.74);
  context.quadraticCurveTo(x - r * 0.08, y + r * 0.84, x, y + r * 0.76);
  context.quadraticCurveTo(x + r * 0.08, y + r * 0.84, x + r * 0.16, y + r * 0.74);
  context.lineWidth = LINE * 0.7;
  context.strokeStyle = INK;
  context.lineCap = "round";
  context.stroke();
  eye(context, x - r * 0.3, y - r * 0.08, r * 0.17, closed);
  eye(context, x + r * 0.3, y - r * 0.08, r * 0.17, closed);
  ell(context, x - r * 0.48, y + r * 0.25, r * 0.11, r * 0.065, "#ff9fb2", 0);
  ell(context, x + r * 0.48, y + r * 0.25, r * 0.11, r * 0.065, "#ff9fb2", 0);
  // Czupryna: kalafior (Kozi kalafior) albo zwykły biały kosmyk (koza Klementyna w Sowiogrodzie — render/town.js).
  if (hair === "tuft")
    cloud(
      context,
      [
        [x - r * 0.18, y - r * 0.78, r * 0.2],
        [x + r * 0.12, y - r * 0.82, r * 0.22],
        [x, y - r * 0.95, r * 0.18],
      ],
      "#fffaf2",
    );
  else cauliflower(context, x, y - r * 0.72, r * 0.62);
}

// ---------- Kozie odmiany (Analiza 14, etap M3) ----------
// Wspólne rysy kózki na bulwie, owocu i kwiecie (proporcje jak w `goatHead`): różki, uszka, buzia i bródka.

const GOAT_CREAM = "#fffaf2";
const GOAT_HORN = "#d9b27a";

/** Dwa różki odchylone na boki; (x, y) — środek nasady, `r` — wielkość buzi. Rysowane przed bulwą albo owocem. */
function goatHorns(context, x, y, r, color = GOAT_HORN) {
  for (const side of [-1, 1]) {
    context.beginPath();
    context.moveTo(x + side * r * 0.18, y + r * 0.2);
    context.quadraticCurveTo(x + side * r * 0.25, y - r * 0.55, x + side * r * 0.78, y - r * 0.48);
    context.quadraticCurveTo(x + side * r * 0.45, y - r * 0.28, x + side * r * 0.52, y + r * 0.25);
    context.closePath();
    fillStroke(context, color);
  }
}

/** Uszka na boki, różowe w środku; (x, y) — środek między uszkami, `w` — odległość ucha od środka. */
function goatEars(context, x, y, r, w, color = GOAT_CREAM) {
  for (const side of [-1, 1]) {
    ell(context, x + side * w, y, r * 0.4, r * 0.17, color, LINE, side * 0.35);
    ell(context, x + side * (w + r * 0.02), y + r * 0.02, r * 0.24, r * 0.075, "#ffc2d1", 0, side * 0.35);
  }
}

/** Buzia kózki: oczka (`closed` — śpi albo mruga), różowe policzki, nosek-trójkącik i uśmiech „ω”. */
function goatFace(context, x, y, r, closed) {
  eye(context, x - r * 0.32, y - r * 0.14, r * 0.19, closed);
  eye(context, x + r * 0.32, y - r * 0.14, r * 0.19, closed);
  ell(context, x - r * 0.55, y + r * 0.16, r * 0.12, r * 0.07, "#ff9fb2", 0);
  ell(context, x + r * 0.55, y + r * 0.16, r * 0.12, r * 0.07, "#ff9fb2", 0);
  context.beginPath();
  context.moveTo(x - r * 0.12, y + r * 0.16);
  context.quadraticCurveTo(x, y + r * 0.1, x + r * 0.12, y + r * 0.16);
  context.quadraticCurveTo(x + r * 0.02, y + r * 0.31, x, y + r * 0.31);
  context.quadraticCurveTo(x - r * 0.02, y + r * 0.31, x - r * 0.12, y + r * 0.16);
  context.closePath();
  fillStroke(context, INK, 0);
  context.beginPath();
  context.moveTo(x, y + r * 0.29);
  context.lineTo(x, y + r * 0.37);
  context.moveTo(x - r * 0.18, y + r * 0.35);
  context.quadraticCurveTo(x - r * 0.09, y + r * 0.47, x, y + r * 0.37);
  context.quadraticCurveTo(x + r * 0.09, y + r * 0.47, x + r * 0.18, y + r * 0.35);
  context.lineWidth = Math.min(LINE * 0.7, r * 0.09);
  context.strokeStyle = INK;
  context.lineCap = "round";
  context.stroke();
}

/** Bródka — biały trójkącik w dół od (x, y). */
function goatBeard(context, x, y, r, color = GOAT_CREAM) {
  poly(
    context,
    [
      [x - r * 0.2, y],
      [x, y + r * 0.5],
      [x + r * 0.2, y],
    ],
    color,
    LINE * 0.8,
  );
}

/** Kozia rzodkiewka: różowa bulwa (środek x, y, promień `r`) z różkami z natki, uszkami, buzią i bródką. */
function goatRadish(context, x, y, r, closed) {
  goatHorns(context, x, y - r * 0.72, r * 1.15, GREENS.dark);
  goatEars(context, x, y - r * 0.25, r, r * 0.98, "#ff9fbc");
  goatBeard(context, x, y + r * 0.72, r);
  ell(context, x, y, r, r * 0.92, "#f2668b");
  ell(context, x + r * 0.25, y + r * 0.32, r * 0.5, r * 0.32, shade("#f2668b", -0.1), 0);
  goatFace(context, x, y + r * 0.02, r * 0.82, closed);
  shine(context, x - r * 0.45, y - r * 0.5, r * 0.22, r * 0.13);
}

/**
 * Kozi tulipan: kielich jak w `tulipHead`, na nim buzia, pod nim bródka; zza płatków wystają dwa kozie różki
 * (uwaga właściciela z 2026-12-21: „Do Koziego Tulipana dorysuj kozie rogi w ostatniej fazie rozwoju”) — kwiat
 * rysuje się tak tylko na ostatnim etapie i jako zebrany plon (pąk etapu 3 ma samą bródkę).
 */
function goatTulip(context, x, y, r, color, closed) {
  goatHorns(context, x, y - r * 0.9, r * 1.2);
  goatBeard(context, x, y + r * 0.3, r * 0.75);
  poly(
    context,
    [
      [x - r * 0.75, y - r * 0.2],
      [x - r * 0.95, y - r * 1.05],
      [x - r * 0.4, y - r * 0.55],
      [x, y - r * 1.2],
      [x + r * 0.4, y - r * 0.55],
      [x + r * 0.95, y - r * 1.05],
      [x + r * 0.75, y - r * 0.2],
      [x + r * 0.45, y + r * 0.35],
      [x - r * 0.45, y + r * 0.35],
    ],
    color,
  );
  goatFace(context, x, y - r * 0.22, r * 0.62, closed);
  shine(context, x - r * 0.5, y - r * 0.5, r * 0.1, r * 0.2, 0.2);
}

/** Kozia truskawka: truskawka w białe kropki z różkami, uszkami i buzią; `color` — zielona (etap 3) albo czerwona. */
function goatStrawberry(context, x, y, r, closed, color = "#f25c78") {
  goatHorns(context, x, y - r * 0.62, r * 0.85);
  goatEars(context, x, y - r * 0.3, r * 0.85, r * 0.92, color === "#f25c78" ? "#ff9fb2" : "#d6efb5");
  context.beginPath();
  context.moveTo(x, y + r * 1.05);
  context.bezierCurveTo(x - r * 1.25, y + r * 0.25, x - r * 0.95, y - r * 0.85, x, y - r * 0.6);
  context.bezierCurveTo(x + r * 0.95, y - r * 0.85, x + r * 1.25, y + r * 0.25, x, y + r * 1.05);
  fillStroke(context, color);
  context.fillStyle = "#ffffff";
  for (const [sx, sy] of [
    [-0.62, 0.12],
    [0.62, 0.1],
    [-0.35, 0.62],
    [0.35, 0.6],
    [0, 0.85],
  ]) {
    context.beginPath();
    context.ellipse(x + sx * r, y + sy * r, r * 0.07, r * 0.1, 0, 0, TAU);
    context.fill();
  }
  star(context, x, y - r * 0.62, r * 0.45, 5, 0.4, GREENS.leaf, LINE * 0.7, Math.PI / 2);
  goatFace(context, x, y + r * 0.05, r * 0.72, closed);
  shine(context, x - r * 0.5, y - r * 0.18, r * 0.14, r * 0.09);
}

/** Kozi słonecznik: płatki dookoła (grzywka), różki i uszka na płatkach, kremowa buzia w środku i bródka. */
function goatSunflower(context, x, y, r, closed) {
  for (const [offset, tone] of [
    [0.5, -0.15],
    [0, 0],
  ]) {
    for (let index = 0; index < 13; index += 1) {
      const a = ((index + offset) / 13) * TAU;
      ell(
        context,
        x + Math.cos(a) * r * 1.05,
        y + Math.sin(a) * r * 1.05,
        r * 0.55,
        r * 0.22,
        shade("#f4c542", tone),
        LINE * 0.6,
        a,
      );
    }
  }
  goatHorns(context, x, y - r * 0.62, r * 1.6, "#c4955c");
  goatEars(context, x, y - r * 0.12, r, r * 0.98);
  goatBeard(context, x, y + r * 0.68, r * 0.8);
  ell(context, x, y, r * 0.78, r * 0.78, GOAT_CREAM);
  goatFace(context, x, y + r * 0.02, r * 0.72, closed);
}

/** Kozia dynia: różki za dynią, uszka, dynia (jak `pumpkin`), buzia na środkowym płacie i bródka z zielonego wąsa. */
function goatPumpkin(context, x, y, r, color, closed) {
  goatHorns(context, x - r * 0.05, y - r * 0.68, r * 1.15);
  goatEars(context, x, y - r * 0.2, r * 0.9, r * 1.05, shade(color, 0.25));
  pumpkin(context, x, y, r, color);
  goatFace(context, x, y + r * 0.05, r * 0.62, closed);
  context.save();
  context.beginPath();
  context.moveTo(x, y + r * 0.72);
  context.bezierCurveTo(x - r * 0.12, y + r * 0.95, x + r * 0.16, y + r * 1.02, x + r * 0.02, y + r * 1.18);
  context.bezierCurveTo(x - r * 0.08, y + r * 1.28, x - r * 0.16, y + r * 1.12, x - r * 0.06, y + r * 1.06);
  context.lineWidth = Math.max(0.018, r * 0.07);
  context.strokeStyle = GREENS.dark;
  context.lineCap = "round";
  context.stroke();
  context.restore();
}

/** Kozia kapusta: kremowa główka kózki w chustce z liści kapusty (zawiązanej pod bródką), różki wystają nad chustką. */
function goatCabbage(context, x, y, r, closed) {
  goatHorns(context, x, y - r * 0.82, r * 0.95);
  // Chustka z tyłu: szeroki liść kapusty za głową.
  ell(context, x, y - r * 0.05, r * 1.12, r * 1.02, "#b9eac2");
  // Główka (kształt jak w `goatHead`).
  context.beginPath();
  context.moveTo(x, y - r * 0.6);
  context.bezierCurveTo(x + r * 0.78, y - r * 0.6, x + r * 0.6, y + r * 0.52, x + r * 0.26, y + r * 0.74);
  context.quadraticCurveTo(x, y + r * 0.88, x - r * 0.26, y + r * 0.74);
  context.bezierCurveTo(x - r * 0.6, y + r * 0.52, x - r * 0.78, y - r * 0.6, x, y - r * 0.6);
  context.closePath();
  fillStroke(context, GOAT_CREAM);
  goatFace(context, x, y + r * 0.08, r * 0.62, closed);
  // Brzeg chustki nad czołem i żyłki liścia.
  context.beginPath();
  context.moveTo(x - r * 0.95, y + r * 0.2);
  context.quadraticCurveTo(x - r * 0.75, y - r * 0.75, x, y - r * 0.72);
  context.quadraticCurveTo(x + r * 0.75, y - r * 0.75, x + r * 0.95, y + r * 0.2);
  context.quadraticCurveTo(x + r * 0.6, y - r * 0.5, x, y - r * 0.42);
  context.quadraticCurveTo(x - r * 0.6, y - r * 0.5, x - r * 0.95, y + r * 0.2);
  context.closePath();
  fillStroke(context, "#b9eac2");
  context.beginPath();
  context.moveTo(x - r * 0.62, y - r * 0.32);
  context.quadraticCurveTo(x - r * 0.4, y - r * 0.6, x - r * 0.1, y - r * 0.6);
  context.moveTo(x + r * 0.62, y - r * 0.32);
  context.quadraticCurveTo(x + r * 0.4, y - r * 0.6, x + r * 0.1, y - r * 0.6);
  context.lineWidth = Math.max(0.012, r * 0.06);
  context.strokeStyle = "#7dc49a";
  context.stroke();
  // Węzełek chustki pod bródką.
  goatBeard(context, x, y + r * 0.8, r * 0.7);
  ell(context, x - r * 0.3, y + r * 0.82, r * 0.2, r * 0.12, "#9fdcae", LINE * 0.8, -0.4);
  ell(context, x + r * 0.3, y + r * 0.82, r * 0.2, r * 0.12, "#9fdcae", LINE * 0.8, 0.4);
  shine(context, x - r * 0.55, y - r * 0.42, r * 0.12, r * 0.07);
}

/** Różyczka kalafiora: kremowa „chmurka” z guzkami i lekkim cieniem u dołu. */
function cauliflower(context, x, y, r) {
  cloud(
    context,
    [
      [x - r * 0.5, y + r * 0.1, r * 0.48],
      [x + r * 0.5, y + r * 0.1, r * 0.48],
      [x - r * 0.2, y - r * 0.3, r * 0.5],
      [x + r * 0.25, y - r * 0.28, r * 0.48],
      [x, y + r * 0.2, r * 0.5],
    ],
    "#fff6e3",
  );
  context.fillStyle = "#eadcb8";
  for (let index = 0; index < 10; index += 1) {
    const a = index * 2.4;
    const d = Math.sqrt((index + 0.5) / 10) * r * 0.75;
    context.beginPath();
    context.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.75 - r * 0.05, r * 0.11, 0, TAU);
    context.fill();
  }
  shine(context, x - r * 0.35, y - r * 0.4, r * 0.16, r * 0.09);
}

// Różyczka brokułu, kędzierzawy liść i główka czosnku.
function floret(context, x, y, r) {
  cloud(
    context,
    [
      [x - r * 0.45, y + r * 0.1, r * 0.45],
      [x + r * 0.45, y + r * 0.1, r * 0.45],
      [x, y - r * 0.25, r * 0.5],
      [x, y + r * 0.2, r * 0.45],
    ],
    "#3e8e4e",
  );
  context.fillStyle = "#5fb06a";
  for (let index = 0; index < 9; index += 1) {
    const a = index * 2.4;
    const d = Math.sqrt((index + 0.5) / 9) * r * 0.7;
    context.beginPath();
    context.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 - r * 0.05, r * 0.11, 0, TAU);
    context.fill();
  }
}

function curlyLeaf(context, x, y, length, angle, color, vein) {
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const circles = [];
  for (let index = 2; index <= 7; index += 1) {
    const t = index / 7;
    const r = length * 0.14 * (1.1 - t * 0.45);
    circles.push([x + dx * length * t + Math.cos(angle) * r * 0.4, y + dy * length * t + Math.sin(angle) * r * 0.4, r]);
    circles.push([x + dx * length * t - Math.cos(angle) * r * 0.4, y + dy * length * t - Math.sin(angle) * r * 0.4, r]);
  }
  cloud(context, circles, color, LINE * 0.9);
  stroke(
    context,
    [
      [x, y],
      [x + dx * length * 0.95, y + dy * length * 0.95],
    ],
    vein,
    0.02,
  );
}

function garlicBulb(context, x, y, r) {
  context.beginPath();
  context.moveTo(x, y - r * 1.1);
  context.bezierCurveTo(x + r * 0.2, y - r * 0.6, x + r * 1.1, y - r * 0.5, x + r * 0.95, y + r * 0.2);
  context.quadraticCurveTo(x + r * 0.7, y + r * 0.75, x, y + r * 0.75);
  context.quadraticCurveTo(x - r * 0.7, y + r * 0.75, x - r * 0.95, y + r * 0.2);
  context.bezierCurveTo(x - r * 1.1, y - r * 0.5, x - r * 0.2, y - r * 0.6, x, y - r * 1.1);
  context.closePath();
  fillStroke(context, "#fffaf2");
  for (const dx of [-0.45, 0, 0.45])
    stroke(
      context,
      [
        [x + dx * r * 0.4, y - r * 0.5],
        [x + dx * r, y],
        [x + dx * r * 0.6, y + r * 0.65],
      ],
      "#c9a0d8",
      LINE * 0.6,
    );
  stroke(
    context,
    [
      [x - r * 0.3, y + r * 0.75],
      [x, y + r * 0.95],
      [x + r * 0.3, y + r * 0.75],
    ],
    "#c9a47e",
    LINE * 0.6,
  );
}

/** Bukiecik do obrazka plonu kwiatów: `count` kwiatów na łodyżkach, związanych wstążką. */
function bouquet(context, head, green, count = 2) {
  const spots = [
    [-0.12, -0.12],
    [0.14, -0.2],
    [0.0, -0.28],
  ].slice(0, count === 1 ? 1 : count);
  if (count === 1) spots[0] = [0, -0.16];
  for (const [x, y] of spots)
    stalk(
      context,
      [
        [0, 0.42],
        [x * 0.5, 0.1],
        [x, y],
      ],
      green,
      0.035,
    );
  leaf(context, 0, 0.3, 0.3, 0.1, -0.7, green);
  leaf(context, 0, 0.3, 0.28, 0.1, 0.7, green);
  for (const [x, y] of [...spots].reverse()) head(x, y);
  roundRect(context, -0.07, 0.24, 0.14, 0.07, 0.03, "#ff9fb2", LINE * 0.8);
}

// ---------- Etapy wspólne i wejście ----------

/** Etap 0: kopczyk ziemi z dwoma nasionkami w kolorze rośliny. */
export function paintSeedMound(context, color = "#fff6e3") {
  ell(context, 0, -0.04, 0.22, 0.1, GREENS.soil, LINE * 0.9);
  ell(context, -0.07, -0.09, 0.045, 0.032, color, LINE * 0.7, -0.3);
  ell(context, 0.07, -0.08, 0.045, 0.032, color, LINE * 0.7, 0.3);
}

/** Etap 1: kiełek — dwa okrągłe listki albo trzy źdźbła (cebulowe, zboża, kwiaty z wąskimi liśćmi). */
export function paintSprout(context, kind = "round", color = GREENS.light) {
  if (kind === "blade") {
    for (const angle of [-0.4, 0, 0.4])
      leaf(context, 0, -0.01, 0.26 + (angle ? 0 : 0.06), 0.065, angle, color, { vein: false });
    return;
  }
  stalk(
    context,
    [
      [0, 0],
      [0, -0.17],
    ],
    color,
    0.035,
  );
  leaf(context, 0, -0.16, 0.2, 0.11, -1.05, color, { vein: false });
  leaf(context, 0, -0.16, 0.2, 0.11, 1.05, color, { vein: false });
}

// Rośliny od etapu 2 rysujemy o 15% większe niż w szkicu — na kafelku telefonu (ok. 48 px) muszą wypełniać grządkę.
const GROW = 1.15;

// Czy roślina ma rysunek F3 (inaczej — prosty rysunek rodziny z render/crops.js).
export const hasArt = (id) => Object.hasOwn(PLANT_ART, id);

/**
 * Rysuje roślinę `entry` (katalog data/plants.js) na etapie 0–4: kontekst w pikselach, (x, base) — środek linii ziemi,
 * `u` — kafelek w pikselach. Zwraca false, gdy roślina nie ma rysunku F3 (wtedy rysuje stary rysunek).
 */
export function paintFarmPlant(context, entry, stage, x, base, u, blink = false) {
  const art = entry && PLANT_ART[entry.id];
  if (!art) return false;
  context.save();
  context.translate(x, base);
  context.scale(u, u);
  if (stage <= 0) paintSeedMound(context, entry.look.color);
  else if (stage === 1) paintSprout(context, art.sprout, art.sprout === "blade" ? GREENS.blue : GREENS.light);
  else {
    context.scale(GROW, GROW);
    art.draw(context, Math.min(4, stage), blink);
  }
  context.restore();
  return true;
}

/** Obrazek plonu rośliny `id` w kwadracie `size` px o środku (x, y). False — brak rysunku F3. */
export function paintProduce(context, id, x, y, size, blink = false) {
  const art = PLANT_ART[id];
  if (!art) return false;
  context.save();
  context.translate(x, y);
  context.scale(size, size);
  art.item(context, blink);
  context.restore();
  return true;
}
