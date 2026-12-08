// Sowia Farma — rysunki ozdób z Przytulnego Gniazdka (etap F12; uwaga właściciela z 2026-12-03: „Dodaj więcej
// elementów customizacyjnych na farmie, szklarni i w mieście.”). Styl naklejek F3 (render/art/kit.js): ciemny kontur,
// pastelowe kolory, białe połyski. Jednostki kafelka; (x, y) — punkt opisany przy każdej funkcji.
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
import { cloud } from "./plants.js";

const WOOD = "#c98d5e";
const BUNTING = Object.freeze(["#e8465a", "#f4c542", "#4d9de0", "#7cc96a", "#b48ce0", "#ff9d4d"]);

// Kolory płotków i ram szklarni z Gniazdka.
export const FENCE_COLORS = Object.freeze({
  "plot:bialy": "#fffaf2",
  "plot:niebieski": "#8ec5f0",
  "plot:rozowy": "#ffc2d2",
  "plot:krysztalowy": "#dff1ff",
  "plot:teczowy": "#ffe066",
});
export const FRAME_COLORS = Object.freeze({
  "rama:mietowa": "#a6e8c9",
  "rama:rozowa": "#ffc2d2",
  "rama:zlota": "#f4c542",
});
export const MAILBOX_COLORS = Object.freeze({ "skrzynka:czerwona": "#e8465a", "skrzynka:sowa": "#b07a52" });
export const TOWN_BOX_COLORS = Object.freeze({
  "donice:rozowe": Object.freeze(["#ff9fb2", "#ff7a9a", "#ffd6e0", "#e8465a"]),
  "donice:niebieskie": Object.freeze(["#7fb6e8", "#4d9de0", "#c9e6ff", "#9b86e0"]),
  "donice:zolte": Object.freeze(["#f4c542", "#ffd43b", "#fff3a8", "#ff9d4d"]),
  // F13 (rekord 20. poziomu): kryształy zamiast kwiatów — świecą także zimą (town.js, `flowerBoxes`).
  "donice:krysztaly": Object.freeze(["#8fd3ff", "#c6a6ff", "#a6f0e0", "#ffc2e2"]),
});

/** Ławka z oparciem (x, y — środek, dół nóżek); `w` — szerokość w kafelkach. */
export function bench(context, x, y, w = 1.4) {
  shadow(context, x, y, w / 2, 0.08);
  for (const dx of [-w / 2 + 0.12, w / 2 - 0.12])
    roundRect(context, x + dx - 0.04, y - 0.3, 0.08, 0.3, 0.02, shade(WOOD, -0.25), LINE * 0.7);
  roundRect(context, x - w / 2, y - 0.62, w, 0.16, 0.05, WOOD, LINE * 0.8);
  roundRect(context, x - w / 2, y - 0.42, w, 0.14, 0.05, shade(WOOD, 0.08), LINE * 0.8);
  roundRect(context, x - w / 2 - 0.04, y - 0.32, w + 0.08, 0.1, 0.04, shade(WOOD, -0.1), LINE * 0.8);
  shine(context, x - w / 4, y - 0.58, 0.12, 0.025, 0, 0.6);
}

/** Karmnik dla sikorek na pniu (x, y — miejsce na pniu). */
export function birdFeeder(context, x, y) {
  roundRect(context, x - 0.18, y - 0.14, 0.36, 0.26, 0.04, "#fff3c4", LINE * 0.8);
  poly(
    context,
    [
      [x - 0.26, y - 0.12],
      [x, y - 0.34],
      [x + 0.26, y - 0.12],
    ],
    "#e8465a",
    LINE * 0.8,
  );
  roundRect(context, x - 0.22, y + 0.1, 0.44, 0.06, 0.03, WOOD, LINE * 0.6);
  for (const dx of [-0.08, 0, 0.08]) ell(context, x + dx, y + 0.06, 0.03, 0.025, "#c98d5e", 0);
  // Sikorka.
  ell(context, x + 0.2, y + 0.04, 0.07, 0.06, "#f4d35e", LINE * 0.5);
  ell(context, x + 0.24, y - 0.02, 0.045, 0.04, "#4d6bb3", LINE * 0.5);
  ell(context, x + 0.25, y - 0.02, 0.012, 0.012, INK, 0);
}

/** Fontanna z sówką (x, y — środek podstawy); `time` — krople. */
export function fountain(context, x, y, time = 0) {
  shadow(context, x, y, 0.75, 0.12);
  ell(context, x, y - 0.18, 0.72, 0.26, "#c9c3d3");
  ell(context, x, y - 0.2, 0.6, 0.19, "#7fd8ff", LINE * 0.8);
  shine(context, x - 0.25, y - 0.24, 0.16, 0.04, 0, 0.7);
  roundRect(context, x - 0.08, y - 0.75, 0.16, 0.55, 0.04, "#d8d3e0", LINE * 0.8);
  ell(context, x, y - 0.78, 0.3, 0.09, "#c9c3d3");
  // Sówka na górze.
  ell(context, x, y - 0.96, 0.15, 0.16, "#b07a52", LINE * 0.8);
  ell(context, x, y - 0.92, 0.09, 0.08, "#f3e3c8", 0);
  for (const dx of [-0.05, 0.05]) {
    ell(context, x + dx, y - 1.0, 0.04, 0.04, "#ffffff", LINE * 0.4);
    ell(context, x + dx, y - 0.995, 0.018, 0.018, INK, 0);
  }
  for (const dx of [-0.3, 0.3]) {
    const drip = (time * 1.4 + (dx > 0 ? 0.5 : 0)) % 1;
    stroke(
      context,
      [
        [x + dx * 0.4, y - 0.8],
        [x + dx, y - 0.5 + drip * 0.2],
      ],
      "#bfe9f7",
      0.04,
    );
  }
}

/** Posąg sowy na cokole (x, y — środek podstawy). */
export function owlStatue(context, x, y) {
  shadow(context, x, y, 0.45, 0.1);
  roundRect(context, x - 0.34, y - 0.36, 0.68, 0.36, 0.06, "#d8d3e0");
  ell(context, x, y - 0.74, 0.28, 0.36, "#c9c3d3");
  for (const side of [-1, 1])
    poly(
      context,
      [
        [x + side * 0.12, y - 1.02],
        [x + side * 0.24, y - 1.16],
        [x + side * 0.24, y - 0.96],
      ],
      "#c9c3d3",
      LINE * 0.7,
    );
  for (const dx of [-0.1, 0.1]) {
    ell(context, x + dx, y - 0.84, 0.08, 0.08, "#ece9f2", LINE * 0.6);
    ell(context, x + dx, y - 0.84, 0.03, 0.03, "#8a93a6", 0);
  }
  poly(
    context,
    [
      [x - 0.04, y - 0.76],
      [x + 0.04, y - 0.76],
      [x, y - 0.7],
    ],
    "#a6acb8",
    LINE * 0.5,
  );
  shine(context, x - 0.14, y - 0.9, 0.06, 0.12, -0.3, 0.6);
}

/** Huśtawka na gałęzi (x, y — środek deski). */
export function swing(context, x, y) {
  stroke(
    context,
    [
      [x - 0.22, y - 1.0],
      [x - 0.22, y],
    ],
    "#a8743f",
    0.03,
  );
  stroke(
    context,
    [
      [x + 0.22, y - 1.0],
      [x + 0.22, y],
    ],
    "#a8743f",
    0.03,
  );
  roundRect(context, x - 0.3, y - 0.04, 0.6, 0.1, 0.04, "#e8465a", LINE * 0.8);
  shadow(context, x, y + 0.55, 0.28, 0.06);
}

/** Girlanda świateł (łańcuch żarówek) od (x0, y) do (x1, y), zwisająca o `sag`. */
export function lightString(context, x0, x1, y, sag = 0.18, colors = ["#fff3a8", "#ff9fb2", "#a6e8c9", "#bfe6ff"]) {
  context.beginPath();
  context.moveTo(x0, y);
  context.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y);
  context.lineWidth = 0.025;
  context.strokeStyle = INK;
  context.stroke();
  const bulbs = Math.max(2, Math.round((x1 - x0) * 1.6));
  for (let index = 1; index < bulbs; index += 1) {
    const t = index / bulbs;
    const bx = x0 + (x1 - x0) * t;
    const by = y + sag * 2 * 2 * t * (1 - t);
    ell(context, bx, by + 0.08, 0.05, 0.07, colors[index % colors.length], LINE * 0.5);
    ell(context, bx - 0.015, by + 0.06, 0.015, 0.02, "rgba(255,255,255,0.8)", 0);
  }
}

/** Girlanda chorągiewek od (x0, y) do (x1, y). */
export function bunting(context, x0, x1, y, sag = 0.3) {
  context.beginPath();
  context.moveTo(x0, y);
  context.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y);
  context.lineWidth = 0.03;
  context.strokeStyle = INK;
  context.stroke();
  const flags = Math.max(3, Math.round((x1 - x0) * 2));
  for (let flag = 1; flag < flags; flag += 1) {
    const t = flag / flags;
    const fx = x0 + (x1 - x0) * t;
    const fy = y + sag * 2 * 2 * t * (1 - t);
    poly(
      context,
      [
        [fx - 0.1, fy],
        [fx + 0.1, fy],
        [fx, fy + 0.22],
      ],
      BUNTING[flag % BUNTING.length],
      LINE * 0.5,
    );
  }
}

/** Rabatka kwiatów (pas od x0 do x1 na wysokości y — dół). */
export function flowerBed(context, x0, x1, y) {
  roundRect(context, x0, y - 0.32, x1 - x0, 0.3, 0.12, "#8a5a3b", LINE * 0.7);
  const colors = ["#ff9fb2", "#f4c542", "#b48ce0", "#ffffff", "#e8465a"];
  for (let fx = x0 + 0.15, index = 0; fx < x1 - 0.1; fx += 0.24, index += 1) {
    leaf(context, fx, y - 0.24, 0.18, 0.06, index % 2 ? 0.4 : -0.4, "#5cb85f", { vein: false, lw: LINE * 0.5 });
    ell(context, fx, y - 0.38, 0.07, 0.07, colors[index % colors.length], LINE * 0.5);
    ell(context, fx, y - 0.38, 0.025, 0.025, "#f4c542", 0);
  }
}

/** Wycieraczka z sówką (x, y — środek). */
export function doorMat(context, x, y) {
  roundRect(context, x - 0.32, y - 0.1, 0.64, 0.2, 0.06, "#c9935f", LINE * 0.7);
  for (const dx of [-0.08, 0.08]) {
    ell(context, x + dx, y, 0.05, 0.05, "#fff3c4", LINE * 0.4);
    ell(context, x + dx, y, 0.02, 0.02, INK, 0);
  }
  poly(
    context,
    [
      [x - 0.03, y + 0.04],
      [x + 0.03, y + 0.04],
      [x, y + 0.08],
    ],
    "#f59e3b",
    0,
  );
}

/** Skrzynka na listy — sówka (zamiast niebieskiej skrzynki; cx — środek kafelka, y — górna krawędź kafelka). */
export function owlMailbox(context, cx, y, mail = false) {
  shadow(context, cx, y + 0.92, 0.2, 0.05);
  roundRect(context, cx - 0.04, y + 0.45, 0.08, 0.48, 0.03, "#8a5a3b");
  ell(context, cx, y + 0.3, 0.3, 0.27, "#b07a52");
  for (const side of [-1, 1])
    poly(
      context,
      [
        [cx + side * 0.14, y + 0.08],
        [cx + side * 0.26, y - 0.04],
        [cx + side * 0.26, y + 0.14],
      ],
      "#8a5a3b",
      LINE * 0.7,
    );
  ell(context, cx, y + 0.36, 0.16, 0.13, "#f3e3c8", 0);
  for (const dx of [-0.1, 0.1]) {
    ell(context, cx + dx, y + 0.24, 0.07, 0.07, "#ffffff", LINE * 0.5);
    ell(context, cx + dx, y + 0.25, 0.03, 0.03, INK, 0);
  }
  poly(
    context,
    [
      [cx - 0.04, y + 0.32],
      [cx + 0.04, y + 0.32],
      [cx, y + 0.38],
    ],
    "#f59e3b",
    LINE * 0.4,
  );
  roundRect(context, cx - 0.12, y + 0.42, 0.24, 0.04, 0.02, INK, 0);
  if (mail) {
    roundRect(context, cx + 0.3, y - 0.12, 0.05, 0.44, 0.02, INK, 0);
    poly(
      context,
      [
        [cx + 0.35, y - 0.12],
        [cx + 0.55, y - 0.05],
        [cx + 0.35, y + 0.02],
      ],
      "#e8465a",
      LINE * 0.5,
    );
  }
}

/** Zegar ścienny (x, y — środek). */
export function wallClock(context, x, y, size = 0.42) {
  ell(context, x, y, size, size, "#c98d5e");
  ell(context, x, y, size * 0.82, size * 0.82, "#fffaf2", LINE * 0.6);
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * TAU;
    ell(
      context,
      x + Math.cos(angle) * size * 0.68,
      y + Math.sin(angle) * size * 0.68,
      size * 0.04,
      size * 0.04,
      INK,
      0,
    );
  }
  stroke(
    context,
    [
      [x, y],
      [x, y - size * 0.55],
    ],
    INK,
    size * 0.08,
  );
  stroke(
    context,
    [
      [x, y],
      [x + size * 0.38, y + size * 0.1],
    ],
    INK,
    size * 0.08,
  );
  ell(context, x, y, size * 0.07, size * 0.07, "#e8465a", 0);
}

/** Tabliczka z napisem na słupku (x, y — dół słupka). */
export function signBoard(context, x, y, text, width = 1.3) {
  roundRect(context, x - 0.04, y - 0.55, 0.08, 0.55, 0.03, "#8a5a3b", LINE * 0.6);
  roundRect(context, x - width / 2, y - 0.9, width, 0.38, 0.08, "#fff3c4");
  context.fillStyle = INK;
  context.font = "700 0.17px Fredoka, system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, x, y - 0.7);
}

/** Kosz kwiatów zawieszony na latarni (x — słupek latarni, y — wysokość kosza). */
export function lampBasket(context, x, y) {
  stroke(
    context,
    [
      [x, y - 0.12],
      [x + 0.28, y - 0.12],
    ],
    "#5f5870",
    0.035,
  );
  context.beginPath();
  context.arc(x + 0.28, y + 0.02, 0.15, 0, Math.PI);
  context.closePath();
  fillStroke(context, "#a8743f", LINE * 0.6);
  for (const [dx, color] of [
    [-0.08, "#ff9fb2"],
    [0, "#f4c542"],
    [0.08, "#b48ce0"],
  ]) {
    leaf(context, x + 0.28 + dx, y + 0.08, 0.16, 0.05, dx * 8, "#5cb85f", { vein: false, lw: LINE * 0.4 });
    ell(context, x + 0.28 + dx, y - 0.03, 0.06, 0.06, color, LINE * 0.4);
  }
}

/** Gwiazdki na podłodze w kratkę albo deski — wzór podłogi szklarni (x, y — lewy górny róg, w × h). */
export function floorPattern(context, kind, x, y, w, h) {
  if (kind === "podloga:deski") {
    context.fillStyle = "#e0b886";
    context.fillRect(x, y, w, h);
    for (let row = 0; row < h * 3; row += 1) {
      const yy = y + row / 3;
      stroke(
        context,
        [
          [x, yy],
          [x + w, yy],
        ],
        "#c99a66",
        0.02,
      );
      for (let column = (row % 2) * 0.8; column < w; column += 1.6)
        stroke(
          context,
          [
            [x + column, yy],
            [x + column, yy + 1 / 3],
          ],
          "#c99a66",
          0.02,
        );
    }
    return true;
  }
  if (kind === "podloga:kafelki") {
    for (let row = 0; row < h * 2; row += 1)
      for (let column = 0; column < w * 2; column += 1) {
        context.fillStyle = (row + column) % 2 ? "#fffaf2" : "#a6e8c9";
        context.fillRect(x + column / 2, y + row / 2, 0.5, 0.5);
      }
    return true;
  }
  return false;
}

/** Złota gwiazdka-ozdoba (np. na ramie szklarni w złotym kolorze). */
export const goldStar = (context, x, y, r = 0.1) => star(context, x, y, r, 5, 0.45, "#f4c542", LINE * 0.5);

// ---------- Etap F13 — ozdoby z wypraw i z Sowiego Butiku ----------

// Tęcza (płotek, dywan) i kolory kryształów (płotek, donice, lampa, tapeta) — jak kryształy w kopalni (render/art/mine.js).
export const RAINBOW = Object.freeze(["#ff7a8a", "#ffb347", "#ffe066", "#7cd992", "#6ec3f4", "#b48ce0"]);
export const CRYSTALS = Object.freeze(["#8fd3ff", "#c6a6ff", "#a6f0e0", "#ffc2e2"]);

/** Kryształek (x, y — podstawa, `r` — wysokość): sześciokątny słupek z połyskiem. */
export function crystalShard(context, x, y, r = 0.14, color = CRYSTALS[0], angle = 0) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  poly(
    context,
    [
      [-r * 0.32, 0],
      [-r * 0.36, -r * 0.62],
      [0, -r],
      [r * 0.36, -r * 0.62],
      [r * 0.32, 0],
    ],
    color,
    LINE * 0.6,
  );
  poly(
    context,
    [
      [0, -r],
      [r * 0.36, -r * 0.62],
      [r * 0.32, 0],
      [0, 0],
    ],
    shade(color, -0.12),
    0,
  );
  shine(context, -r * 0.14, -r * 0.55, r * 0.06, r * 0.2, 0, 0.8);
  context.restore();
}

/** Kępka kryształów (x, y — środek podstawy, `size` — wysokość najwyższego). */
export function crystalCluster(context, x, y, size = 0.3, colors = CRYSTALS) {
  crystalShard(context, x - size * 0.32, y, size * 0.62, colors[1 % colors.length], -0.35);
  crystalShard(context, x + size * 0.34, y, size * 0.55, colors[2 % colors.length], 0.4);
  crystalShard(context, x, y, size, colors[0], 0);
}

/**
 * Latarenka-ćma na słupku (x, y — podstawa słupka): szybka z niebieskawym światłem i para pastelowych skrzydełek ćmy
 * po bokach — nagroda za pierwszą wygraną z Ćmą Księżycową.
 */
export function mothLantern(context, x, y) {
  roundRect(context, x - 0.025, y - 0.42, 0.05, 0.42, 0.02, "#5f5870", LINE * 0.6);
  for (const side of [-1, 1]) {
    ell(context, x + side * 0.15, y - 0.55, 0.12, 0.08, "#d9c8ff", LINE * 0.6, side * 0.5);
    ell(context, x + side * 0.12, y - 0.45, 0.07, 0.05, "#ffd6ec", LINE * 0.5, side * -0.4);
    ell(context, x + side * 0.16, y - 0.56, 0.03, 0.03, "#fff3a8", 0);
  }
  roundRect(context, x - 0.07, y - 0.62, 0.14, 0.18, 0.06, "#e6f6ff", LINE * 0.7);
  ell(context, x, y - 0.53, 0.035, 0.05, "#8fd3ff", 0);
  context.fillStyle = "rgba(143, 211, 255, 0.18)";
  context.beginPath();
  context.arc(x, y - 0.53, 0.3, 0, TAU);
  context.fill();
  // Czułki na daszku.
  stroke(
    context,
    [
      [x - 0.03, y - 0.62],
      [x - 0.08, y - 0.72],
    ],
    INK,
    0.018,
  );
  stroke(
    context,
    [
      [x + 0.03, y - 0.62],
      [x + 0.08, y - 0.72],
    ],
    INK,
    0.018,
  );
}

/** Wagonik z kryształami na kawałku toru (x, y — środek podstawy) — prezent kózki-górniczki. */
export function mineCart(context, x, y) {
  shadow(context, x, y, 0.7, 0.1);
  // Tor: dwie szyny i podkłady.
  for (const dx of [-0.55, -0.2, 0.15, 0.5])
    roundRect(context, x + dx, y - 0.1, 0.1, 0.14, 0.02, "#a8743f", LINE * 0.5);
  roundRect(context, x - 0.75, y - 0.08, 1.5, 0.05, 0.02, "#8a93a6", LINE * 0.5);
  // Kryształy wystające z wagonika.
  crystalCluster(context, x - 0.12, y - 0.5, 0.34);
  crystalShard(context, x + 0.22, y - 0.5, 0.24, CRYSTALS[3], 0.3);
  // Skrzynia wagonika (trapez) z nitami.
  poly(
    context,
    [
      [x - 0.5, y - 0.55],
      [x + 0.5, y - 0.55],
      [x + 0.4, y - 0.18],
      [x - 0.4, y - 0.18],
    ],
    "#b07a52",
    LINE * 0.8,
  );
  roundRect(context, x - 0.52, y - 0.6, 1.04, 0.08, 0.03, "#8a5a3c", LINE * 0.6);
  for (const dx of [-0.32, 0, 0.32]) ell(context, x + dx, y - 0.38, 0.025, 0.025, "#f4c542", 0);
  shine(context, x - 0.3, y - 0.48, 0.08, 0.03, 0, 0.5);
  // Kółka.
  for (const dx of [-0.28, 0.28]) {
    ell(context, x + dx, y - 0.14, 0.1, 0.1, "#5f5870", LINE * 0.7);
    ell(context, x + dx, y - 0.14, 0.035, 0.035, "#c9c3d3", 0);
  }
}

/** Białe kropki na dachu-grzybku (trójkąt `roof` — [lewy okap, szczyt, prawy okap]). */
export function mushroomSpots(context, roof) {
  const [[lx, ly], [px, py], [rx]] = roof;
  const h = ly - py;
  const spots = [
    [0.5, 0.25, 0.13],
    [0.32, 0.55, 0.11],
    [0.68, 0.55, 0.12],
    [0.18, 0.82, 0.09],
    [0.82, 0.82, 0.1],
    [0.5, 0.75, 0.08],
  ];
  for (const [fx, fy, r] of spots) {
    const yy = py + fy * h;
    const half = ((rx - lx) / 2) * fy;
    ell(context, px - half + fx * half * 2, yy, r, r * 0.8, "#fffaf2", LINE * 0.5);
  }
}

/** Kryształowa lampa stojąca (x, y — podstawa): nóżka i kępka kryształów, która świeci na niebiesko. */
export function crystalLamp(context, x, y) {
  shadow(context, x, y + 0.02, 0.16, 0.05);
  roundRect(context, x - 0.12, y - 0.06, 0.24, 0.06, 0.03, "#8a93a6", LINE * 0.6);
  stroke(
    context,
    [
      [x, y - 0.04],
      [x, y - 0.42],
    ],
    INK,
    0.04,
  );
  context.fillStyle = "rgba(143, 211, 255, 0.2)";
  context.beginPath();
  context.arc(x, y - 0.58, 0.5, 0, TAU);
  context.fill();
  crystalCluster(context, x, y - 0.42, 0.34);
}

/**
 * Tapeta F13 (x — lewy brzeg, w × h): kryształki (jasny błękit) albo galaktyka (granat, gwiazdki i planety); P5b-2 —
 * mapa świata (`mapWallpaper`).
 */
export function wallpaperPattern(context, kind, x, w, h) {
  if (kind === "tapeta:mapa") {
    mapWallpaper(context, x, w, h);
    return true;
  }
  if (kind === "tapeta:krysztalki") {
    for (let row = 0; row < h * 2; row += 1)
      for (let column = 0; column < w * 2; column += 1) {
        const px = x + column * 0.5 + (row % 2 ? 0.25 : 0) + 0.12;
        const py = row * 0.5 + 0.32;
        crystalShard(context, px, py, 0.12, CRYSTALS[(row + column) % CRYSTALS.length], 0);
      }
    return true;
  }
  if (kind === "tapeta:galaktyka") {
    for (let row = 0; row < h * 3; row += 1)
      for (let column = 0; column < w * 3; column += 1) {
        const seed = (row * 31 + column * 17) % 23;
        const px = x + column / 3 + (seed % 5) * 0.04;
        const py = row / 3 + ((seed * 7) % 5) * 0.03;
        if (seed % 7 === 0) star(context, px, py, 0.05, 5, 0.45, "#fff3a8", 0);
        else if (seed % 3 === 0) ell(context, px, py, 0.015, 0.015, "#ffffff", 0);
      }
    for (let index = 0; index * 2.2 < w; index += 1) {
      const px = x + 0.9 + index * 2.2;
      const py = 0.5 + (index % 2) * 0.7;
      const color = ["#ff9d4d", "#8fd3ff", "#c6a6ff"][index % 3];
      ell(context, px, py, 0.16, 0.16, color, LINE * 0.5);
      if (index % 2 === 0) ell(context, px, py, 0.28, 0.06, null, LINE * 0.5, -0.3);
      shine(context, px - 0.06, py - 0.06, 0.04, 0.03, 0, 0.6);
    }
    return true;
  }
  return false;
}

/**
 * Dywan F13 (x, y — lewy górny róg, w × h): księżycowy z ćmą albo tęczowy (koła); P5b-2 — orientalny (`orientalRug`).
 * → czy narysowany.
 */
export function rugPattern(context, kind, x, y, w, h) {
  if (kind === "dywan:orientalny") return orientalRug(context, x, y, w, h);
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (kind === "dywan:teczowy") {
    RAINBOW.forEach((color, index) => {
      const k = 1 - index / RAINBOW.length;
      ell(context, cx, cy, (w / 2) * k, (h / 2) * k, color, index ? 0 : LINE);
    });
    ell(context, cx, cy, w * 0.08, h * 0.08, "#fffaf2", 0);
    return true;
  }
  if (kind === "dywan:ksiezycowy") {
    ell(context, cx, cy, w / 2, h / 2, "#3d4a8a");
    ell(context, cx, cy, w / 2 - 0.08, h / 2 - 0.08, null, LINE * 0.5);
    // Sierp księżyca.
    ell(context, cx - w * 0.22, cy, 0.26, 0.26, "#fff3a8", LINE * 0.5);
    ell(context, cx - w * 0.22 + 0.1, cy - 0.05, 0.22, 0.22, "#3d4a8a", 0);
    // Ćmuszka.
    for (const side of [-1, 1])
      ell(context, cx + w * 0.16 + side * 0.13, cy, 0.13, 0.09, "#d9c8ff", LINE * 0.5, side * 0.5);
    ell(context, cx + w * 0.16, cy, 0.05, 0.11, "#b48ce0", LINE * 0.5);
    for (const [dx, dy] of [
      [-0.5, -0.3],
      [0.55, 0.32],
      [-0.1, 0.4],
      [0.75, -0.3],
    ])
      star(context, cx + dx * (w / 2), cy + dy * (h / 2), 0.05, 5, 0.45, "#fff3a8", 0);
    return true;
  }
  return false;
}

// ---------- Etap 3 (P4b-2b): ozdoby z wyjątkowych nagród za 10 kwiatków przyjaźni ----------

/**
 * Złota konewka z kwiatkiem (nagroda od Pójdźki Poli) — stoi przy studni na farmie. (x, y) — środek dna konewki.
 * Złoty brzuszek z ciemniejszym paskiem, dziobek z sitkiem, pałąk, z otworu wygląda różowy kwiatek; biały błysk
 * i złota iskierka.
 */
export function goldenCan(context, x, y) {
  const gold = "#f4c542";
  shadow(context, x, y, 0.28, 0.06);
  // Pałąk (kontur, potem złoto).
  context.lineCap = "round";
  for (const [style, width] of [
    [INK, 0.05 + LINE * 2],
    [shade(gold, -0.12), 0.05],
  ]) {
    context.beginPath();
    context.arc(x - 0.04, y - 0.3, 0.14, Math.PI * 1.05, Math.PI * 1.95);
    context.strokeStyle = style;
    context.lineWidth = width;
    context.stroke();
  }
  // Kwiatek w środku: łodyżka, listek, płatki, środek.
  stroke(
    context,
    [
      [x - 0.08, y - 0.26],
      [x - 0.1, y - 0.5],
    ],
    "#4f9a4a",
    0.035,
  );
  leaf(context, x - 0.03, y - 0.4, 0.12, 0.05, -0.5, "#7cc96a");
  for (let index = 0; index < 5; index += 1) {
    const angle = (index / 5) * TAU - Math.PI / 2;
    ell(
      context,
      x - 0.1 + Math.cos(angle) * 0.055,
      y - 0.53 + Math.sin(angle) * 0.055,
      0.045,
      0.045,
      "#ff9fb2",
      LINE * 0.6,
    );
  }
  ell(context, x - 0.1, y - 0.53, 0.035, 0.035, "#ffd43b", LINE * 0.6);
  // Dziobek z sitkiem.
  poly(
    context,
    [
      [x + 0.1, y - 0.14],
      [x + 0.3, y - 0.38],
      [x + 0.35, y - 0.34],
      [x + 0.14, y - 0.04],
    ],
    gold,
    LINE * 0.8,
  );
  ell(context, x + 0.33, y - 0.38, 0.045, 0.06, shade(gold, 0.15), LINE * 0.8, -0.65);
  // Brzuszek.
  roundRect(context, x - 0.22, y - 0.3, 0.36, 0.3, 0.07, gold, LINE * 0.9);
  roundRect(context, x - 0.22, y - 0.2, 0.36, 0.05, 0, shade(gold, -0.15), 0);
  shine(context, x - 0.15, y - 0.12, 0.025, 0.07, 0, 0.75);
  star(context, x + 0.2, y - 0.5, 0.05, 4, 0.4, "#fff3a8", LINE * 0.5);
}

/**
 * Dzwoneczek kózki (nagroda kózki za 10 kwiatków) — wisi w girlandzie pod okapem domu. (x, y) — punkt zawieszenia na
 * sznurku; `color` — kolor kózki (GOAT_BELLS), `r` — promień czaszy. Uszko, czasza rozszerzona u dołu, złote serce
 * dzwonka, biały błysk.
 */
export function goatBell(context, x, y, color, r = 0.13) {
  stroke(
    context,
    [
      [x, y],
      [x, y + r * 0.5],
    ],
    INK,
    0.02,
  );
  ell(context, x, y + r * 0.55, r * 0.28, r * 0.28, null, LINE * 0.6);
  const top = y + r * 0.75;
  context.beginPath();
  context.moveTo(x - r * 0.55, top + r * 0.5);
  context.quadraticCurveTo(x - r * 0.6, top - r * 0.1, x, top - r * 0.05);
  context.quadraticCurveTo(x + r * 0.6, top - r * 0.1, x + r * 0.55, top + r * 0.5);
  context.quadraticCurveTo(x + r * 0.75, top + r * 1.25, x + r * 1.05, top + r * 1.4);
  context.lineTo(x - r * 1.05, top + r * 1.4);
  context.quadraticCurveTo(x - r * 0.75, top + r * 1.25, x - r * 0.55, top + r * 0.5);
  context.closePath();
  fillStroke(context, color, LINE * 0.7);
  ell(context, x, top + r * 1.5, r * 0.28, r * 0.24, "#f4c542", LINE * 0.6);
  shine(context, x - r * 0.3, top + r * 0.5, r * 0.12, r * 0.32, 0.3, 0.8);
}

/**
 * Girlanda dzwoneczków kózek pod okapem domu (P4b-2b): sznurek z lekkim zwisem i po dzwoneczku na każdą kózkę, która
 * już go dała — girlanda rośnie z każdym dzwoneczkiem. `cx` — środek, `y` — wysokość zawieszenia, `colors` — kolory
 * dzwoneczków po kolei, `gap` — odstęp.
 */
export function bellGarland(context, cx, y, colors, gap = 0.75) {
  if (!colors.length) return;
  const half = ((colors.length - 1) * gap) / 2 + gap / 2;
  const sag = 0.06 + colors.length * 0.012;
  const at = (px) => y + sag * (1 - ((px - cx) / half) ** 2);
  context.beginPath();
  context.moveTo(cx - half, y);
  context.quadraticCurveTo(cx, y + sag * 2, cx + half, y);
  context.lineCap = "round";
  context.strokeStyle = INK;
  context.lineWidth = 0.05;
  context.stroke();
  context.strokeStyle = "#e8465a";
  context.lineWidth = 0.025;
  context.stroke();
  colors.forEach((color, index) => {
    const px = cx - half + gap / 2 + index * gap;
    goatBell(context, px, at(px), color);
  });
}

/**
 * Hamak-chmurka (nagroda od Uszatki Oli) — miejsce do spania w chatce. (x, y, w, h) — prostokąt miejsca do spania.
 * Dwa słupki, sznurki z gwiazdkami i puchata liliowobiała chmurka z różową poduszką; biały błysk.
 */
export function cloudHammock(context, x, y, w = 2, h = 2) {
  for (const px of [x + 0.12, x + w - 0.12]) roundRect(context, px - 0.06, y + 0.3, 0.12, h - 0.45, 0.04, "#a8774f");
  for (const [from, to] of [
    [
      [x + 0.14, y + 0.45],
      [x + 0.42, y + 0.92],
    ],
    [
      [x + w - 0.14, y + 0.45],
      [x + w - 0.42, y + 0.92],
    ],
  ])
    stroke(context, [from, to], "#fff6e3", 0.04);
  cloud(
    context,
    [
      [x + 0.48, y + 1.0, 0.26],
      [x + 0.82, y + 1.12, 0.32],
      [x + 1.18, y + 1.12, 0.32],
      [x + 1.52, y + 1.0, 0.26],
      [x + 0.72, y + 0.86, 0.24],
      [x + 1.12, y + 0.84, 0.27],
    ],
    "#f3efff",
  );
  ell(context, x + 0.6, y + 0.92, 0.2, 0.11, "#ffc2d2", LINE * 0.8, -0.2);
  shine(context, x + 0.95, y + 0.78, 0.14, 0.05, -0.2, 0.8);
  star(context, x + 0.3, y + 0.7, 0.06, 5, 0.45, "#fff3a8", LINE * 0.5);
  star(context, x + w - 0.3, y + 0.7, 0.06, 5, 0.45, "#fff3a8", LINE * 0.5);
}

// ---------- Etap 3 (P5b-2): ozdoby wędrownych kupców ----------

/**
 * Kryształowa ławka (od Kreta Wiesława; x, y — środek, dół nóżek; `w` — szerokość): nóżki z kryształów, lawendowe
 * oparcie i błękitne siedzisko, kępki kryształów na końcach oparcia i biała iskierka.
 */
export function crystalBench(context, x, y, w = 1.4) {
  shadow(context, x, y, w / 2, 0.08);
  crystalShard(context, x - w / 2 + 0.16, y, 0.32, CRYSTALS[1], 0);
  crystalShard(context, x + w / 2 - 0.16, y, 0.32, CRYSTALS[0], 0);
  roundRect(context, x - w / 2, y - 0.64, w, 0.16, 0.06, "#c6a6ff", LINE * 0.8);
  roundRect(context, x - w / 2, y - 0.44, w, 0.14, 0.06, "#e3d4ff", LINE * 0.8);
  roundRect(context, x - w / 2 - 0.04, y - 0.34, w + 0.08, 0.1, 0.04, "#8fd3ff", LINE * 0.8);
  crystalCluster(context, x - w / 2 + 0.06, y - 0.6, 0.22);
  crystalCluster(context, x + w / 2 - 0.06, y - 0.6, 0.22, [CRYSTALS[3], CRYSTALS[0], CRYSTALS[2]]);
  shine(context, x - w / 4, y - 0.6, 0.12, 0.025, 0, 0.7);
  star(context, x + w / 5, y - 0.78, 0.06, 4, 0.35, "#ffffff", LINE * 0.4);
}

/**
 * Stara latarnia górnicza (od Kreta Wiesława; x, y — podstawa stojaka): drewniany stojak z hakiem, na haku latarnia
 * z mosiężnym daszkiem i dnem, w szybce płomyk; ciepła poświata.
 */
export function minerLamp(context, x, y) {
  shadow(context, x, y + 0.02, 0.18, 0.05);
  roundRect(context, x - 0.16, y - 0.06, 0.32, 0.07, 0.03, "#8a5a3b", LINE * 0.6);
  roundRect(context, x - 0.03, y - 0.82, 0.06, 0.78, 0.02, "#a8743f", LINE * 0.6);
  stroke(
    context,
    [
      [x, y - 0.8],
      [x + 0.2, y - 0.8],
      [x + 0.2, y - 0.72],
    ],
    INK,
    0.03,
  );
  const lx = x + 0.2;
  const ly = y - 0.5;
  context.fillStyle = "rgba(255, 200, 100, 0.22)";
  context.beginPath();
  context.arc(lx, ly, 0.42, 0, TAU);
  context.fill();
  ell(context, lx, ly - 0.22, 0.06, 0.04, null, LINE * 0.6);
  roundRect(context, lx - 0.1, ly - 0.17, 0.2, 0.28, 0.04, "#fff3a8", LINE * 0.7);
  for (const dx of [-0.1, 0.1])
    stroke(
      context,
      [
        [lx + dx, ly - 0.15],
        [lx + dx, ly + 0.1],
      ],
      "#5f5870",
      0.03,
    );
  ell(context, lx, ly, 0.035, 0.06, "#ff9d4d", 0);
  ell(context, lx, ly + 0.02, 0.018, 0.03, "#fff3a8", 0);
  roundRect(context, lx - 0.13, ly - 0.21, 0.26, 0.06, 0.03, "#c9a14a", LINE * 0.6);
  roundRect(context, lx - 0.12, ly + 0.1, 0.24, 0.06, 0.03, "#c9a14a", LINE * 0.6);
  shine(context, lx - 0.05, ly - 0.08, 0.02, 0.05, 0, 0.8);
}

/** Pszczółka (x, y — środek, `r` — promień tułowia): żółty tułów w paski, skrzydełka i żądełko. */
export function bee(context, x, y, r = 0.06) {
  for (const side of [-1, 1])
    ell(context, x + side * r * 0.4, y - r * 1.05, r * 0.6, r * 0.4, "#e6f6ff", LINE * 0.4, side * 0.5);
  ell(context, x, y, r * 1.3, r, "#f4c542", LINE * 0.5);
  for (const dx of [-0.3, 0.25])
    stroke(
      context,
      [
        [x + dx * r * 2, y - r * 0.8],
        [x + dx * r * 2, y + r * 0.8],
      ],
      INK,
      r * 0.35,
    );
  ell(context, x + r * 1.35, y, r * 0.18, r * 0.18, INK, 0);
}

/** Rabatka lawendy z pszczołami (od Borsuka Bazylego; pas od x0 do x1 na wysokości y — dół). */
export function lavenderBed(context, x0, x1, y) {
  roundRect(context, x0, y - 0.32, x1 - x0, 0.3, 0.12, "#8a5a3b", LINE * 0.7);
  for (let fx = x0 + 0.15, index = 0; fx < x1 - 0.1; fx += 0.2, index += 1) {
    const top = y - 0.62 - (index % 2) * 0.06;
    stroke(
      context,
      [
        [fx, y - 0.26],
        [fx, top + 0.1],
      ],
      "#5cb85f",
      0.03,
    );
    for (let k = 0; k < 4; k += 1)
      ell(context, fx, top + k * 0.06, 0.035, 0.03, k % 2 ? "#9b6ddb" : "#b48ce0", LINE * 0.35);
  }
  bee(context, (x0 + x1) / 2 + 0.12, y - 0.82, 0.05);
}

/**
 * Słoiki miodu na parapecie (od Borsuka Bazylego; x — lewy brzeg, y — deska parapetu): dwa słoiki — bursztynowy miód,
 * wieczko w czerwoną kratkę, biała etykietka z kropką-pszczółką.
 */
export function honeyJars(context, x, y) {
  for (const [dx, h] of [
    [0, 0.34],
    [0.3, 0.26],
  ]) {
    const jx = x + dx;
    roundRect(context, jx, y - h, 0.24, h, 0.06, "#f4a52a", LINE * 0.6);
    roundRect(context, jx - 0.02, y - h - 0.07, 0.28, 0.08, 0.03, "#e8465a", LINE * 0.6);
    for (const cx of [0.05, 0.15]) ell(context, jx + cx, y - h - 0.03, 0.025, 0.02, "#ffffff", 0);
    roundRect(context, jx + 0.04, y - h * 0.62, 0.16, 0.1, 0.02, "#fffaf2", LINE * 0.4);
    ell(context, jx + 0.12, y - h * 0.57, 0.025, 0.02, "#f4c542", 0);
    shine(context, jx + 0.05, y - h + 0.08, 0.02, 0.05, 0, 0.7);
  }
}

/**
 * Globus na skrzyni (od Sowy-podróżniczki Aurory; x — środek, y — wieko skrzyni): drewniana podstawka, mosiężny
 * półokrąg osi, niebieska kula z zielonymi lądami i biały błysk.
 */
export function globe(context, x, y) {
  roundRect(context, x - 0.16, y - 0.06, 0.32, 0.07, 0.03, "#8a5a3b", LINE * 0.6);
  roundRect(context, x - 0.03, y - 0.16, 0.06, 0.12, 0.02, "#a8743f", LINE * 0.5);
  const gy = y - 0.42;
  ell(context, x, gy, 0.24, 0.24, "#6ec3f4", LINE * 0.7);
  context.save();
  context.beginPath();
  context.arc(x, gy, 0.23, 0, TAU);
  context.clip();
  ell(context, x - 0.08, gy - 0.07, 0.09, 0.07, "#7cc96a", LINE * 0.4, 0.4);
  ell(context, x + 0.1, gy + 0.07, 0.07, 0.1, "#7cc96a", LINE * 0.4, -0.3);
  ell(context, x - 0.12, gy + 0.13, 0.05, 0.03, "#f6e7c8", LINE * 0.4);
  context.restore();
  context.beginPath();
  context.arc(x, gy, 0.3, Math.PI * 0.6, Math.PI * 1.9);
  context.lineWidth = 0.04;
  context.strokeStyle = "#c9a14a";
  context.stroke();
  shine(context, x - 0.09, gy - 0.1, 0.04, 0.07, -0.5, 0.8);
}

/** Tapeta z mapą świata (od Aurory; x — lewy brzeg, w × h): błękitne morze, lądy, przerywane trasy i róża wiatrów. */
export function mapWallpaper(context, x, w, h) {
  const lands = [
    [0.9, 0.7, 0.55, 0.35, 0.3],
    [2.3, 1.6, 0.5, 0.4, -0.4],
    [3.3, 0.6, 0.35, 0.25, 0.2],
  ];
  for (let tile = 0; tile * 4 < w; tile += 1) {
    const ox = x + tile * 4;
    for (const [lx, ly, rx, ry, angle] of lands) {
      if (ly > h) continue;
      ell(context, ox + lx, ly, rx, ry, "#cfe8a9", LINE * 0.5, angle);
      ell(context, ox + lx + rx * 0.3, ly - ry * 0.2, rx * 0.35, ry * 0.3, "#a6d38a", 0, angle);
    }
    context.save();
    context.setLineDash([0.08, 0.08]);
    context.beginPath();
    context.moveTo(ox + 1.4, 0.9);
    context.quadraticCurveTo(ox + 2, 0.4, ox + 2.95, 0.7);
    context.moveTo(ox + 2.7, 1.8);
    context.quadraticCurveTo(ox + 3.4, 2.2, ox + 4.2, 1.6);
    context.lineWidth = 0.03;
    context.strokeStyle = "#e8465a";
    context.stroke();
    context.restore();
    if (h > 2) star(context, ox + 1.3, 2.35, 0.16, 4, 0.3, "#fffaf2", LINE * 0.5);
  }
}

/**
 * Parasol z dalekiego portu nad ławką (od Aurory; x — środek, y — dół drążka): kopuła w niebiesko-białe pasy
 * z falbanką, frędzle i złota kulka na czubku.
 */
export function parasol(context, x, y, size = 1) {
  const top = y - 1.25 * size;
  stroke(
    context,
    [
      [x, y],
      [x, top],
    ],
    "#8a5a3b",
    0.05 * size,
  );
  const r = 0.75 * size;
  const segments = 6;
  for (let index = 0; index < segments; index += 1) {
    const a0 = Math.PI + (index / segments) * Math.PI;
    const a1 = Math.PI + ((index + 1) / segments) * Math.PI;
    poly(
      context,
      [
        [x, top],
        [x + Math.cos(a0) * r, top + 0.42 * size],
        [x + Math.cos(a1) * r, top + 0.42 * size],
      ],
      index % 2 ? "#fffaf2" : "#4d9de0",
      LINE * 0.6,
    );
    ell(
      context,
      x + Math.cos((a0 + a1) / 2) * r,
      top + 0.44 * size,
      (r / segments) * 0.95,
      0.07 * size,
      index % 2 ? "#4d9de0" : "#fffaf2",
      LINE * 0.5,
    );
  }
  for (const dx of [-0.6, 0, 0.6]) ell(context, x + dx * r, top + 0.56 * size, 0.03, 0.05, "#f4c542", LINE * 0.4);
  ell(context, x, top - 0.04, 0.06, 0.06, "#f4c542", LINE * 0.5);
  shine(context, x - r * 0.45, top + 0.2 * size, 0.1, 0.03, -0.4, 0.6);
}

/**
 * Wiatrowskaz-skrzypce na kalenicy dachu (od Świerszcza Fryderyka; x, y — szczyt dachu): pręt z krzyżykiem stron
 * świata, na górze skrzypce (pudło, gryf ze ślimakiem) i smyczek-strzałka; nutka obok.
 */
export function violinVane(context, x, y) {
  stroke(
    context,
    [
      [x, y],
      [x, y - 0.8],
    ],
    INK,
    0.04,
  );
  stroke(
    context,
    [
      [x - 0.2, y - 0.32],
      [x + 0.2, y - 0.32],
    ],
    INK,
    0.03,
  );
  for (const dx of [-0.2, 0.2]) ell(context, x + dx, y - 0.32, 0.03, 0.03, "#f4c542", LINE * 0.4);
  const vy = y - 0.68;
  stroke(
    context,
    [
      [x - 0.5, vy + 0.12],
      [x + 0.45, vy + 0.12],
    ],
    "#8a5a3b",
    0.025,
  );
  poly(
    context,
    [
      [x + 0.45, vy + 0.07],
      [x + 0.55, vy + 0.12],
      [x + 0.45, vy + 0.17],
    ],
    "#f4c542",
    LINE * 0.4,
  );
  ell(context, x - 0.18, vy, 0.13, 0.1, "#c98d5e", LINE * 0.6);
  ell(context, x + 0.04, vy, 0.11, 0.085, "#c98d5e", LINE * 0.6);
  ell(context, x - 0.07, vy, 0.04, 0.03, "#8a5a3b", 0);
  roundRect(context, x + 0.12, vy - 0.025, 0.26, 0.05, 0.02, "#3b2f4a", 0);
  ell(context, x + 0.41, vy, 0.04, 0.04, "#8a5a3b", LINE * 0.5);
  shine(context, x - 0.22, vy - 0.04, 0.04, 0.02, 0, 0.7);
  // Nutka.
  ell(context, x + 0.28, vy - 0.24, 0.045, 0.035, "#9b6ddb", LINE * 0.4, -0.3);
  stroke(
    context,
    [
      [x + 0.32, vy - 0.24],
      [x + 0.32, vy - 0.42],
    ],
    INK,
    0.02,
  );
}

/** Chorągiewki z nutkami (od Fryderyka; od x0 do x1 na wysokości y): zielono-żółte flagi z białą nutką na każdej. */
export function noteBunting(context, x0, x1, y, sag = 0.3) {
  context.beginPath();
  context.moveTo(x0, y);
  context.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y);
  context.lineWidth = 0.03;
  context.strokeStyle = INK;
  context.stroke();
  const flags = Math.max(3, Math.round((x1 - x0) * 2));
  for (let flag = 1; flag < flags; flag += 1) {
    const t = flag / flags;
    const fx = x0 + (x1 - x0) * t;
    const fy = y + sag * 2 * 2 * t * (1 - t);
    poly(
      context,
      [
        [fx - 0.12, fy],
        [fx + 0.12, fy],
        [fx + 0.12, fy + 0.22],
        [fx, fy + 0.17],
        [fx - 0.12, fy + 0.22],
      ],
      flag % 2 ? "#3fae6a" : "#f4c542",
      LINE * 0.5,
    );
    ell(context, fx - 0.02, fy + 0.13, 0.03, 0.022, "#ffffff", 0, -0.3);
    stroke(
      context,
      [
        [fx + 0.005, fy + 0.13],
        [fx + 0.005, fy + 0.04],
      ],
      "#ffffff",
      0.014,
    );
  }
}

// Kolory papierowych lampionów (różowy, pomarańczowy, fioletowy) — na zmianę wzdłuż ścieżki.
export const PAPER_LANTERNS = Object.freeze(["#ff7a9a", "#ff9d4d", "#b48ce0"]);

/**
 * Papierowy lampion na bambusowym słupku (od Sroki Gabrysi; x, y — podstawa słupka): okrągły lampion z żeberkami,
 * złote denka, frędzel i ciepła poświata. Kolor według kolumny (`PAPER_LANTERNS`).
 */
export function paperLantern(context, x, y) {
  const color = PAPER_LANTERNS[Math.abs(Math.floor(x)) % PAPER_LANTERNS.length];
  roundRect(context, x - 0.025, y - 0.62, 0.05, 0.62, 0.02, "#c9b26a", LINE * 0.6);
  stroke(
    context,
    [
      [x, y - 0.62],
      [x + 0.16, y - 0.66],
      [x + 0.16, y - 0.6],
    ],
    INK,
    0.02,
  );
  const lx = x + 0.16;
  const ly = y - 0.46;
  context.fillStyle = "rgba(255, 214, 140, 0.2)";
  context.beginPath();
  context.arc(lx, ly, 0.3, 0, TAU);
  context.fill();
  ell(context, lx, ly, 0.13, 0.12, color, LINE * 0.6);
  for (const dx of [-0.06, 0.06]) ell(context, lx + dx, ly, 0.035, 0.115, null, LINE * 0.35);
  roundRect(context, lx - 0.06, ly - 0.15, 0.12, 0.04, 0.02, "#f4c542", LINE * 0.4);
  roundRect(context, lx - 0.06, ly + 0.11, 0.12, 0.04, 0.02, "#f4c542", LINE * 0.4);
  stroke(
    context,
    [
      [lx, ly + 0.15],
      [lx, ly + 0.24],
    ],
    color,
    0.025,
  );
  shine(context, lx - 0.06, ly - 0.05, 0.02, 0.04, 0, 0.7);
}

/**
 * Dywan w orientalne wzory (od Gabrysi; x, y — lewy górny róg, w × h): bordowy z złotą bordiurą, granatowy medalion
 * w kształcie rombu, kwiatki w rogach i frędzle na krótszych bokach. → zawsze true.
 */
export function orientalRug(context, x, y, w, h) {
  for (let fy = y + 0.12; fy < y + h - 0.05; fy += 0.12)
    for (const [fx, dx] of [
      [x, -0.1],
      [x + w, 0.1],
    ])
      stroke(
        context,
        [
          [fx, fy],
          [fx + dx, fy],
        ],
        "#f6e7c8",
        0.025,
      );
  roundRect(context, x, y, w, h, 0.06, "#b8434f", LINE);
  roundRect(context, x + 0.1, y + 0.1, w - 0.2, h - 0.2, 0.04, null, LINE * 0.5);
  context.save();
  context.setLineDash([0.06, 0.06]);
  roundRect(context, x + 0.17, y + 0.17, w - 0.34, h - 0.34, 0.03, null, 0);
  context.strokeStyle = "#f4c542";
  context.lineWidth = 0.035;
  context.stroke();
  context.restore();
  const cx = x + w / 2;
  const cy = y + h / 2;
  poly(
    context,
    [
      [cx - w * 0.28, cy],
      [cx, cy - h * 0.3],
      [cx + w * 0.28, cy],
      [cx, cy + h * 0.3],
    ],
    "#3d4a8a",
    LINE * 0.6,
  );
  poly(
    context,
    [
      [cx - w * 0.14, cy],
      [cx, cy - h * 0.15],
      [cx + w * 0.14, cy],
      [cx, cy + h * 0.15],
    ],
    "#f4c542",
    LINE * 0.5,
  );
  ell(context, cx, cy, 0.05, 0.05, "#b8434f", 0);
  for (const [dx, dy] of [
    [0.35, 0.33],
    [w - 0.35, 0.33],
    [0.35, h - 0.33],
    [w - 0.35, h - 0.33],
  ])
    star(context, x + dx, y + dy, 0.08, 4, 0.4, "#f6e7c8", 0);
  return true;
}

// ---------- Etap 3 (P5c-2): wyjątkowe ozdoby od wędrownych gości za 10 kwiatków ----------

/**
 * Wózek Kreta z kryształami (od Kreta Wiesława; x, y — środek, dół kół): drewniana skrzynia na dwóch kołach
 * z dyszlem, pełna kryształów, z tyłu słupek z latarenką górniczą; o koło oparty kilof.
 */
export function moleCart(context, x, y) {
  shadow(context, x, y, 0.62, 0.09);
  // Dyszel z lewej i podpórka.
  stalk(
    context,
    [
      [x - 0.42, y - 0.3],
      [x - 0.8, y - 0.18],
    ],
    "#a8743f",
    0.05,
    LINE * 0.6,
  );
  roundRect(context, x - 0.82, y - 0.2, 0.06, 0.2, 0.02, "#8a5a3b", LINE * 0.5);
  // Słupek z latarenką (z tyłu skrzyni).
  roundRect(context, x + 0.36, y - 1.02, 0.05, 0.62, 0.02, "#8a5a3b", LINE * 0.5);
  stroke(
    context,
    [
      [x + 0.385, y - 1.0],
      [x + 0.52, y - 1.0],
      [x + 0.52, y - 0.94],
    ],
    INK,
    0.025,
  );
  context.fillStyle = "rgba(255, 200, 100, 0.25)";
  context.beginPath();
  context.arc(x + 0.52, y - 0.82, 0.22, 0, TAU);
  context.fill();
  roundRect(context, x + 0.45, y - 0.94, 0.14, 0.18, 0.03, "#fff3a8", LINE * 0.6);
  ell(context, x + 0.52, y - 0.84, 0.025, 0.04, "#ff9d4d", 0);
  roundRect(context, x + 0.43, y - 0.97, 0.18, 0.04, 0.02, "#c9a14a", LINE * 0.5);
  roundRect(context, x + 0.44, y - 0.77, 0.16, 0.03, 0.015, "#c9a14a", LINE * 0.5);
  // Kryształy wystające ze skrzyni.
  crystalCluster(context, x - 0.16, y - 0.5, 0.36);
  crystalShard(context, x + 0.18, y - 0.5, 0.26, CRYSTALS[3], 0.35);
  crystalShard(context, x - 0.38, y - 0.5, 0.2, CRYSTALS[2], -0.4);
  // Skrzynia z deską i okuciami.
  roundRect(context, x - 0.48, y - 0.56, 0.96, 0.34, 0.05, "#c98d5e", LINE * 0.8);
  stroke(
    context,
    [
      [x - 0.46, y - 0.4],
      [x + 0.46, y - 0.4],
    ],
    shade("#c98d5e", -0.25),
    0.02,
  );
  for (const dx of [-0.4, 0.4]) roundRect(context, x + dx - 0.03, y - 0.56, 0.06, 0.34, 0.02, "#8a93a6", LINE * 0.4);
  shine(context, x - 0.2, y - 0.5, 0.12, 0.025, 0, 0.5);
  // Koła.
  for (const dx of [-0.28, 0.28]) {
    ell(context, x + dx, y - 0.14, 0.14, 0.14, "#8a5a3b", LINE * 0.7);
    ell(context, x + dx, y - 0.14, 0.04, 0.04, "#c9a14a", LINE * 0.4);
  }
  // Kilof oparty o prawe koło.
  stalk(
    context,
    [
      [x + 0.5, y - 0.02],
      [x + 0.66, y - 0.42],
    ],
    "#a8743f",
    0.035,
    LINE * 0.5,
  );
  poly(
    context,
    [
      [x + 0.54, y - 0.44],
      [x + 0.66, y - 0.48],
      [x + 0.8, y - 0.4],
      [x + 0.66, y - 0.42],
    ],
    "#c9c3d3",
    LINE * 0.5,
  );
  star(context, x - 0.05, y - 0.98, 0.06, 4, 0.35, "#ffffff", LINE * 0.4);
}

/**
 * Złoty ul-domek z pszczołami (od Borsuka Bazylego; x, y — środek, dół nóżek): złoty domek na drewnianych nóżkach,
 * miodowy daszek, okrągły wylot z deseczką, plaster miodu na ścianie, trzy pszczółki dookoła.
 */
export function goldenHive(context, x, y) {
  const gold = "#f4c542";
  shadow(context, x, y, 0.36, 0.07);
  for (const dx of [-0.2, 0.2]) roundRect(context, x + dx - 0.035, y - 0.2, 0.07, 0.2, 0.02, "#8a5a3b", LINE * 0.5);
  roundRect(context, x - 0.3, y - 0.24, 0.6, 0.06, 0.02, "#a8743f", LINE * 0.6);
  // Korpus z paskami.
  roundRect(context, x - 0.26, y - 0.62, 0.52, 0.4, 0.05, gold, LINE * 0.8);
  for (const dy of [-0.5, -0.38])
    stroke(
      context,
      [
        [x - 0.24, y + dy],
        [x + 0.24, y + dy],
      ],
      shade(gold, -0.2),
      0.02,
    );
  // Daszek.
  poly(
    context,
    [
      [x - 0.36, y - 0.6],
      [x, y - 0.86],
      [x + 0.36, y - 0.6],
    ],
    "#e0a92e",
    LINE * 0.8,
  );
  ell(context, x, y - 0.88, 0.04, 0.04, gold, LINE * 0.5);
  // Wylot z deseczką.
  ell(context, x, y - 0.32, 0.06, 0.045, INK, 0);
  roundRect(context, x - 0.11, y - 0.28, 0.22, 0.04, 0.02, "#c98d5e", LINE * 0.5);
  // Plaster miodu (sześciokąt) nad wylotem.
  context.beginPath();
  for (let index = 0; index < 6; index += 1) {
    const angle = (index / 6) * TAU;
    context.lineTo(x + Math.cos(angle) * 0.07, y - 0.5 + Math.sin(angle) * 0.07);
  }
  context.closePath();
  fillStroke(context, "#fff3a8", LINE * 0.5);
  shine(context, x - 0.16, y - 0.56, 0.05, 0.1, 0, 0.6);
  bee(context, x - 0.38, y - 0.82, 0.05);
  bee(context, x + 0.4, y - 0.66, 0.05);
  bee(context, x + 0.18, y - 1.0, 0.045);
}

/**
 * Balon podróżniczki (od Sowy-podróżniczki Aurory; x, y — dół kosza): powłoka w pastelowe pasy (lila, krem, błękit),
 * linki, wiklinowy kosz z workami z piaskiem i chorągiewką; unosi się nad lasem.
 */
export function travelBalloon(context, x, y) {
  const top = y - 1.5;
  const envelope = () => {
    context.beginPath();
    context.moveTo(x - 0.16, y - 0.6);
    context.bezierCurveTo(x - 0.62, top + 0.55, x - 0.6, top - 0.05, x, top - 0.05);
    context.bezierCurveTo(x + 0.6, top - 0.05, x + 0.62, top + 0.55, x + 0.16, y - 0.6);
    context.closePath();
  };
  // Linki.
  for (const [from, to] of [
    [-0.16, -0.16],
    [0.16, 0.16],
  ])
    stroke(
      context,
      [
        [x + from, y - 0.6],
        [x + to * 1.1, y - 0.26],
      ],
      INK,
      0.02,
    );
  // Pasy powłoki (przycięte do jej kształtu).
  envelope();
  context.save();
  context.clip();
  const stripes = ["#b48ce0", "#fffaf2", "#8fd3ff", "#fffaf2", "#b48ce0"];
  stripes.forEach((color, index) => {
    context.fillStyle = color;
    context.fillRect(x - 0.62 + index * 0.248, top - 0.1, 0.25, 1.2);
  });
  context.restore();
  envelope();
  fillStroke(context, null, LINE * 0.9);
  roundRect(context, x - 0.17, y - 0.64, 0.34, 0.06, 0.02, "#c9a14a", LINE * 0.5);
  shine(context, x - 0.3, top + 0.35, 0.07, 0.2, 0.2, 0.6);
  // Kosz z workami.
  roundRect(context, x - 0.2, y - 0.28, 0.4, 0.28, 0.05, "#c98d5e", LINE * 0.8);
  for (const dy of [-0.19, -0.1])
    stroke(
      context,
      [
        [x - 0.18, y + dy],
        [x + 0.18, y + dy],
      ],
      shade("#c98d5e", -0.25),
      0.018,
    );
  for (const dx of [-0.22, 0.22]) ell(context, x + dx, y - 0.12, 0.05, 0.065, "#e8d2a8", LINE * 0.5);
  // Chorągiewka.
  stroke(
    context,
    [
      [x + 0.14, y - 0.28],
      [x + 0.14, y - 0.48],
    ],
    INK,
    0.02,
  );
  poly(
    context,
    [
      [x + 0.14, y - 0.48],
      [x + 0.3, y - 0.43],
      [x + 0.14, y - 0.38],
    ],
    "#e8465a",
    LINE * 0.4,
  );
}

/**
 * Pozytywka z tańczącą sówką (od Świerszcza Fryderyka; x — środek, y — deska, na której stoi): drewniana skrzyneczka
 * ze złotymi okuciami i nutką z przodu, korbka z boku, na wieczku obrotowa podstawka i mała sówka w różowej spódniczce.
 */
export function musicBox(context, x, y) {
  shadow(context, x, y, 0.26, 0.04);
  roundRect(context, x - 0.24, y - 0.24, 0.48, 0.24, 0.04, "#c98d5e", LINE * 0.7);
  roundRect(context, x - 0.26, y - 0.28, 0.52, 0.06, 0.03, "#a8743f", LINE * 0.6);
  for (const dx of [-0.2, 0.2]) roundRect(context, x + dx - 0.025, y - 0.24, 0.05, 0.24, 0.015, "#f4c542", LINE * 0.3);
  // Nutka z przodu.
  ell(context, x - 0.02, y - 0.08, 0.035, 0.028, "#9b6ddb", LINE * 0.3, -0.3);
  stroke(
    context,
    [
      [x + 0.01, y - 0.09],
      [x + 0.01, y - 0.19],
      [x + 0.06, y - 0.16],
    ],
    "#9b6ddb",
    0.018,
  );
  // Korbka z prawej.
  stroke(
    context,
    [
      [x + 0.24, y - 0.12],
      [x + 0.32, y - 0.12],
      [x + 0.32, y - 0.04],
    ],
    INK,
    0.025,
  );
  ell(context, x + 0.32, y - 0.03, 0.025, 0.025, "#f4c542", LINE * 0.3);
  // Podstawka i sówka-baletnica.
  ell(context, x, y - 0.3, 0.09, 0.025, "#f4c542", LINE * 0.4);
  stroke(
    context,
    [
      [x, y - 0.3],
      [x, y - 0.36],
    ],
    INK,
    0.02,
  );
  ell(context, x, y - 0.37, 0.1, 0.03, "#ffc2d2", LINE * 0.4);
  ell(context, x, y - 0.45, 0.065, 0.08, "#b07a52", LINE * 0.5);
  ell(context, x, y - 0.43, 0.035, 0.045, "#f6e7c8", 0);
  for (const dx of [-0.025, 0.025]) {
    ell(context, x + dx, y - 0.49, 0.018, 0.018, "#fffaf2", LINE * 0.3);
    ell(context, x + dx, y - 0.49, 0.007, 0.007, INK, 0);
  }
  poly(
    context,
    [
      [x - 0.01, y - 0.465],
      [x + 0.01, y - 0.465],
      [x, y - 0.45],
    ],
    "#f59e3b",
    0,
  );
  // Skrzydełka w górę (taniec) i nutki w powietrzu.
  for (const side of [-1, 1]) ell(context, x + side * 0.08, y - 0.5, 0.03, 0.05, "#b07a52", LINE * 0.4, side * 0.6);
  for (const [dx, dy] of [
    [-0.2, -0.46],
    [0.2, -0.56],
  ]) {
    ell(context, x + dx, y + dy, 0.025, 0.02, "#9b6ddb", 0, -0.3);
    stroke(
      context,
      [
        [x + dx + 0.02, y + dy],
        [x + dx + 0.02, y + dy - 0.07],
      ],
      "#9b6ddb",
      0.012,
    );
  }
  shine(context, x - 0.14, y - 0.2, 0.06, 0.02, 0, 0.5);
}

/**
 * Błyszczące gniazdo sroki (od Sroki Gabrysi; x, y — środek, dół gniazda): gniazdo z gałązek w koronie drzewa,
 * w środku skarby — kryształek, złota moneta, fioletowy pierścionek, czerwony koralik — i białe iskierki.
 */
export function magpieNest(context, x, y) {
  // Skarby (za przednią ścianką).
  crystalShard(context, x - 0.08, y - 0.14, 0.16, CRYSTALS[0], -0.3);
  ell(context, x + 0.07, y - 0.15, 0.05, 0.05, "#f4c542", LINE * 0.5);
  ell(context, x + 0.07, y - 0.15, 0.02, 0.02, shade("#f4c542", -0.2), 0);
  ell(context, x + 0.16, y - 0.13, 0.04, 0.04, null, LINE * 0.4);
  ell(context, x + 0.16, y - 0.13, 0.04, 0.04, null, 0);
  context.lineWidth = 0.02;
  context.strokeStyle = "#c6a6ff";
  context.stroke();
  ell(context, x - 0.17, y - 0.12, 0.03, 0.03, "#e8465a", LINE * 0.4);
  // Miseczka z gałązek.
  context.beginPath();
  context.moveTo(x - 0.27, y - 0.13);
  context.quadraticCurveTo(x - 0.26, y + 0.02, x, y);
  context.quadraticCurveTo(x + 0.26, y + 0.02, x + 0.27, y - 0.13);
  context.closePath();
  fillStroke(context, "#a8743f", LINE * 0.7);
  for (const [x0, y0, x1, y1] of [
    [-0.24, -0.1, 0.1, -0.04],
    [-0.12, -0.03, 0.24, -0.09],
    [-0.2, -0.06, 0.18, -0.02],
  ])
    stroke(
      context,
      [
        [x + x0, y + y0],
        [x + x1, y + y1],
      ],
      shade("#a8743f", -0.3),
      0.015,
    );
  // Wystające gałązki.
  for (const [dx, dy, ex, ey] of [
    [-0.26, -0.12, -0.34, -0.18],
    [0.26, -0.12, 0.34, -0.2],
  ])
    stroke(
      context,
      [
        [x + dx, y + dy],
        [x + ex, y + ey],
      ],
      "#8a5a3b",
      0.02,
    );
  star(context, x - 0.02, y - 0.3, 0.05, 4, 0.35, "#ffffff", LINE * 0.4);
  star(context, x + 0.22, y - 0.25, 0.035, 4, 0.35, "#ffffff", LINE * 0.3);
}
