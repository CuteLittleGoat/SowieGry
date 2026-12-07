// Sowia Farma — rysunki ozdób z Przytulnego Gniazdka (etap F12; uwaga właściciela z 2026-12-03: „Dodaj więcej
// elementów customizacyjnych na farmie, szklarni i w mieście.”). Styl naklejek F3 (render/art/kit.js): ciemny kontur,
// pastelowe kolory, białe połyski. Jednostki kafelka; (x, y) — punkt opisany przy każdej funkcji.
import { INK, LINE, TAU, ell, fillStroke, leaf, poly, roundRect, shade, shadow, shine, star, stroke } from "./kit.js";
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

/** Tapeta F13 (x — lewy brzeg, w × h): kryształki (jasny błękit) albo galaktyka (granat, gwiazdki i planety). */
export function wallpaperPattern(context, kind, x, w, h) {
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

/** Dywan F13 (x, y — lewy górny róg, w × h): księżycowy z ćmą albo tęczowy (koła). → czy narysowany. */
export function rugPattern(context, kind, x, y, w, h) {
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
