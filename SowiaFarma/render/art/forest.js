// Sowia Farma — grafiki Ciemnego Lasu (Analiza 9, rozdz. 3.7 i 4.8; etap K5b). Ten sam styl naklejek co farma
// i kopalnia (render/art/kit.js: ciemny kontur #3b2f4a, pastelowe kolory, białe połyski, oczka „cute”): ściółka
// z liśćmi i ściany z koron drzew, pni i krzaków w trzech strefach (Paprociowy gąszcz, Polana świetlików, Mglisty bór),
// przeszkody (krzak, pniak z żołędziami, świerczek z szyszkami, pień z dziuplą, pniak z opieńkami), grzyby leśne, łupy
// (szyszka, żołądź, piórko sójki), szkodniki „cute” (mszyca, ślimak, gąsienica bielinka; ćma bukszpanowa rysuje się jak
// ćmy — render/art/mine.js `MOTH_ART`), śluz ślimaka, listki bossa, boss Królowa Bielinków (gąsienica w koronie,
// w fazie 3 — motyl; cztery kolory) i drogowskaz w Przedsionku. Wszystko w JEDNOSTKACH KAFELKA; stworzenia: (x, y) —
// ziemia pod stworzeniem, rzeczy na kafelku: (cx, cy) — środek kafelka. Nikt nie ginie — przepędzony szkodnik
// zwija się / chowa i ucieka.
import {
  INK,
  LINE,
  TAU,
  ell,
  eye,
  fillStroke,
  hash,
  leaf,
  poly,
  rgba,
  roundRect,
  shade,
  shadow,
  shine,
  star,
  stroke,
} from "./kit.js";

// Kolory stref lasu: ściółka (dwa odcienie), korona drzew (wierzch ściany), pnie, krzaki, akcent (świetliki, mgła).
export const FOREST_ART = Object.freeze({
  paprocie: Object.freeze({
    floor: "#8fa86a",
    floor2: "#86a062",
    litter: "#c98d5e",
    canopy: "#4f7a45",
    canopy2: "#5f8c52",
    trunk: "#7a5236",
    bush: "#6fa05a",
    accent: "#a8d88a",
  }),
  swietliki: Object.freeze({
    floor: "#7d9a6e",
    floor2: "#759266",
    litter: "#d9a066",
    canopy: "#3f6248",
    canopy2: "#4c7256",
    trunk: "#6b4a34",
    bush: "#5f9060",
    accent: "#fff1a8",
  }),
  mglisty: Object.freeze({
    floor: "#8a9a92",
    floor2: "#82928a",
    litter: "#b39270",
    canopy: "#435a5a",
    canopy2: "#506868",
    trunk: "#5f4a3e",
    bush: "#6a8a7c",
    accent: "#e8f0f4",
  }),
});
// Wygląd strefy lasu (nieznana — paprocie).
const artOf = (zone) => FOREST_ART[zone] || FOREST_ART.paprocie;
const LEAF_COLORS = Object.freeze(["#e8a04a", "#d9734a", "#f2c05a", "#b8c86a"]);

// ---------- Ściółka i ściany ----------

/** Kafelek ściółki (x, y — lewy górny róg): szachownica dwóch zieleni, opadłe listki, kępki trawy, świetliki, mgiełka. */
export function paintForestFloor(context, x, y, zone) {
  const art = artOf(zone);
  context.fillStyle = (x + y) % 2 ? art.floor : art.floor2;
  context.fillRect(x, y, 1.002, 1.002);
  const leaves = Math.floor(hash(x, y, 7) * 3);
  for (let index = 0; index < leaves; index += 1) {
    const px = x + 0.15 + hash(x, y, 11 + index) * 0.7;
    const py = y + 0.2 + hash(x, y, 21 + index) * 0.7;
    const color = LEAF_COLORS[Math.floor(hash(x, y, 31 + index) * LEAF_COLORS.length)];
    leaf(context, px, py, 0.14, 0.05, hash(x, y, 41 + index) * TAU, color, { vein: false, lw: 0 });
  }
  if (hash(x, y, 51) < 0.45) {
    const gx = x + 0.2 + hash(x, y, 53) * 0.6;
    const gy = y + 0.3 + hash(x, y, 57) * 0.6;
    for (const tilt of [-0.4, 0, 0.4])
      stroke(
        context,
        [
          [gx, gy],
          [gx + tilt * 0.12, gy - 0.12],
        ],
        shade(art.floor, -0.22),
        0.022,
      );
  }
  if (zone === "swietliki" && hash(x, y, 61) < 0.3) {
    const fx = x + hash(x, y, 63);
    const fy = y + hash(x, y, 67);
    context.save();
    const glow = context.createRadialGradient(fx, fy, 0, fx, fy, 0.16);
    glow.addColorStop(0, rgba("#fff1a8", 0.8));
    glow.addColorStop(1, rgba("#fff1a8", 0));
    context.fillStyle = glow;
    context.fillRect(fx - 0.16, fy - 0.16, 0.32, 0.32);
    context.restore();
    ell(context, fx, fy, 0.025, 0.025, "#fffbe0", 0);
  }
  if (zone === "mglisty" && hash(x, y, 71) < 0.3) mist(context, x + 0.5, y + 0.55, 0.6, 0.16, 0.4);
}

/** Miękka smuga mgły: eliptyczna poświata bez brzegów (biel `alpha` w środku → przezroczysta). */
function mist(context, cx, cy, rx, ry, alpha) {
  context.save();
  context.translate(cx, cy);
  context.scale(1, ry / rx);
  const glow = context.createRadialGradient(0, 0, 0, 0, 0, rx);
  glow.addColorStop(0, rgba("#ffffff", alpha));
  glow.addColorStop(1, rgba("#ffffff", 0));
  context.fillStyle = glow;
  context.fillRect(-rx, -rx, rx * 2, rx * 2);
  context.restore();
}

/** Kępka liści korony (wierzch ściany): trzy kółka w odcieniach zieleni z połyskiem. */
function canopyClump(context, x, y, r, art, seed) {
  ell(context, x - r * 0.45, y + r * 0.15, r * 0.6, r * 0.5, art.canopy, 0);
  ell(context, x + r * 0.45, y + r * 0.1, r * 0.6, r * 0.5, art.canopy, 0);
  ell(context, x, y - r * 0.2, r * 0.7, r * 0.55, art.canopy2, 0);
  if (seed < 0.5) ell(context, x - r * 0.2, y - r * 0.4, r * 0.18, r * 0.1, "rgba(255,255,255,0.25)", 0);
}

/**
 * Kafelek ściany lasu: gęste korony drzew z góry; gdy pod spodem jest ściółka — od przodu pnie i krzaki z konturem
 * (las „zamyka” ścieżkę); ozdoby strefy (paprocie, świetliki w krzakach, mgiełka u stóp).
 */
export function paintForestWall(
  context,
  x,
  y,
  zone,
  { floorBelow = false, floorAbove = false, floorLeft = false, floorRight = false } = {},
) {
  const art = artOf(zone);
  context.fillStyle = art.canopy;
  context.fillRect(x, y, 1.002, 1.002);
  canopyClump(context, x + 0.3 + hash(x, y, 3) * 0.4, y + 0.35, 0.32, art, hash(x, y, 5));
  if (hash(x, y, 9) < 0.5) canopyClump(context, x + 0.75, y + 0.8, 0.2, art, hash(x, y, 13));
  if (floorBelow) {
    // Od przodu: pień (albo dwa) i krzak u stóp.
    const tx = x + 0.3 + hash(x, y, 17) * 0.4;
    roundRect(context, tx - 0.1, y + 0.45, 0.2, 0.55, 0.04, art.trunk, LINE);
    stroke(
      context,
      [
        [tx - 0.03, y + 0.55],
        [tx - 0.02, y + 0.85],
      ],
      shade(art.trunk, -0.25),
      0.02,
    );
    const deco = hash(x, y, 19);
    for (const [dx, r] of [
      [0.15, 0.2],
      [0.85, 0.22],
    ])
      ell(context, x + dx, y + 0.88, r, r * 0.75, art.bush, LINE);
    ell(context, x + 0.12, y + 0.8, 0.05, 0.03, "rgba(255,255,255,0.35)", 0);
    if (zone === "paprocie" && deco < 0.5)
      for (const angle of [-0.7, -0.25, 0.25, 0.7])
        leaf(context, x + 0.5, y + 1, 0.32, 0.07, angle, art.accent, { lw: LINE * 0.6 });
    else if (zone === "swietliki" && deco < 0.5) {
      for (const [dx, dy] of [
        [0.2, 0.78],
        [0.78, 0.84],
      ]) {
        context.save();
        const glow = context.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, 0.12);
        glow.addColorStop(0, rgba("#fff1a8", 0.9));
        glow.addColorStop(1, rgba("#fff1a8", 0));
        context.fillStyle = glow;
        context.fillRect(x + dx - 0.12, y + dy - 0.12, 0.24, 0.24);
        context.restore();
      }
    } else if (zone === "mglisty" && deco < 0.6) mist(context, x + 0.5, y + 0.95, 0.65, 0.14, 0.45);
  } else if (floorAbove)
    stroke(
      context,
      [
        [x, y],
        [x + 1, y],
      ],
      INK,
      LINE,
    );
  if (floorLeft)
    stroke(
      context,
      [
        [x, y],
        [x, y + 1],
      ],
      INK,
      LINE,
    );
  if (floorRight)
    stroke(
      context,
      [
        [x + 1, y],
        [x + 1, y + 1],
      ],
      INK,
      LINE,
    );
}

/** Cały poziom lasu (bez stworzeń): ściółka i ściany z `level.tiles` (0 — ściana, 1 — ściółka). */
export function paintForest(context, level, zone = level.zone?.id) {
  const at = (x, y) => (x < 0 || y < 0 || x >= level.w || y >= level.h ? 0 : level.tiles[y * level.w + x]);
  for (let y = 0; y < level.h; y += 1) {
    for (let x = 0; x < level.w; x += 1) {
      if (at(x, y)) paintForestFloor(context, x, y, zone);
      else
        paintForestWall(context, x, y, zone, {
          floorBelow: at(x, y + 1) === 1,
          floorAbove: at(x, y - 1) === 1,
          floorLeft: at(x - 1, y) === 1,
          floorRight: at(x + 1, y) === 1,
        });
    }
  }
}

// ---------- Łupy: grzyby leśne, szyszka, żołądź, piórko ----------

/** Grzyb leśny `id` (prawdziwek, maslak, kurka, opienka): (x, y) — podstawa, `size` — wysokość. */
export function forestMushroom(context, x, y, size, id) {
  const s = size;
  if (id === "opienka") {
    // Kępka trzech małych miodowych kapeluszy.
    for (const [dx, h, r] of [
      [-0.22, 0.5, 0.17],
      [0.2, 0.42, 0.15],
      [0, 0.62, 0.19],
    ]) {
      roundRect(context, x + dx * s - 0.035 * s, y - h * s, 0.07 * s, h * s, 0.03 * s, "#f3e2c0", LINE * 0.6);
      context.beginPath();
      context.ellipse(x + dx * s, y - h * s, r * s, r * 0.6 * s, 0, Math.PI, TAU);
      context.closePath();
      fillStroke(context, "#d9a04a", LINE * 0.6);
      ell(context, x + dx * s, y - (h + 0.05) * s, r * 0.3 * s, r * 0.15 * s, "#8a5a2a", 0);
    }
    return;
  }
  if (id === "kurka") {
    // Lejkowata kurka: pomarańczowy kielich z falbanką.
    poly(
      context,
      [
        [x - 0.1 * s, y],
        [x + 0.1 * s, y],
        [x + 0.38 * s, y - 0.55 * s],
        [x - 0.38 * s, y - 0.55 * s],
      ],
      "#ffb347",
      LINE * 0.7,
    );
    ell(context, x, y - 0.56 * s, 0.38 * s, 0.1 * s, "#ffc76b", LINE * 0.7);
    for (const dx of [-0.2, 0, 0.2])
      stroke(
        context,
        [
          [x + dx * s * 0.4, y - 0.08 * s],
          [x + dx * s, y - 0.48 * s],
        ],
        "#e8952e",
        0.02 * s,
      );
    return;
  }
  const prawdziwek = id === "prawdziwek";
  const stem = prawdziwek ? "#f6ead2" : "#f2d98a";
  const cap = prawdziwek ? "#8a5a34" : "#c9873a";
  // Pękata nóżka i okrągły kapelusz (maślak — błyszczący).
  context.beginPath();
  context.moveTo(x - 0.14 * s, y);
  context.quadraticCurveTo(x - (prawdziwek ? 0.26 : 0.16) * s, y - 0.3 * s, x - 0.1 * s, y - 0.5 * s);
  context.lineTo(x + 0.1 * s, y - 0.5 * s);
  context.quadraticCurveTo(x + (prawdziwek ? 0.26 : 0.16) * s, y - 0.3 * s, x + 0.14 * s, y);
  context.closePath();
  fillStroke(context, stem, LINE * 0.7);
  context.beginPath();
  context.ellipse(x, y - 0.5 * s, 0.38 * s, 0.3 * s, 0, Math.PI, TAU);
  context.closePath();
  fillStroke(context, cap, LINE * 0.7);
  shine(context, x - 0.14 * s, y - 0.66 * s, 0.09 * s, 0.04 * s, -0.4, prawdziwek ? 0.45 : 0.8);
}

/** Szyszka: brązowa łuseczkowa szyszka z listkiem igliwia; (x, y) — środek. */
export function paintPineCone(context, x, y, size = 1) {
  const s = size;
  ell(context, x, y, 0.2 * s, 0.32 * s, "#a8743f", LINE * 0.8);
  for (let row = 0; row < 4; row += 1)
    for (const dx of [-0.08, 0.08]) {
      const ry = y - 0.2 * s + row * 0.13 * s;
      ell(context, x + dx * s * (1 - Math.abs(row - 1.5) * 0.15), ry, 0.06 * s, 0.045 * s, "#c98d5e", LINE * 0.5);
    }
  stroke(
    context,
    [
      [x, y - 0.32 * s],
      [x + 0.1 * s, y - 0.44 * s],
    ],
    "#6fa05a",
    0.03 * s,
  );
}

/** Żołądź: kapturek w kratkę z ogonkiem i gładki orzeszek; (x, y) — środek. */
export function paintAcorn(context, x, y, size = 1) {
  const s = size;
  ell(context, x, y + 0.06 * s, 0.17 * s, 0.22 * s, "#d9a066", LINE * 0.8);
  shine(context, x - 0.06 * s, y + 0.02 * s, 0.04 * s, 0.07 * s, 0.2, 0.6);
  context.beginPath();
  context.ellipse(x, y - 0.1 * s, 0.2 * s, 0.12 * s, 0, Math.PI, TAU);
  context.lineTo(x + 0.2 * s, y - 0.06 * s);
  context.lineTo(x - 0.2 * s, y - 0.06 * s);
  context.closePath();
  fillStroke(context, "#8a5a34", LINE * 0.8);
  for (const dx of [-0.1, 0, 0.1])
    stroke(
      context,
      [
        [x + dx * s, y - 0.2 * s],
        [x + dx * s, y - 0.07 * s],
      ],
      "#6b4226",
      0.015 * s,
    );
  stroke(
    context,
    [
      [x, y - 0.22 * s],
      [x + 0.05 * s, y - 0.3 * s],
    ],
    INK,
    0.03 * s,
  );
}

/** Piórko sójki: niebieskie w czarne prążki, z białą lotką; od (x0, y0) do (x1, y1). */
export function paintJayFeather(context, x0, y0, x1, y1) {
  const length = Math.hypot(x1 - x0, y1 - y0);
  const angle = Math.atan2(x1 - x0, -(y1 - y0));
  leaf(context, x0, y0, length, length * 0.24, angle, "#6ab0e8", { vein: false });
  for (const t of [0.35, 0.55, 0.75]) {
    const px = x0 + (x1 - x0) * t;
    const py = y0 + (y1 - y0) * t;
    const nx = Math.cos(angle) * length * 0.13;
    const ny = Math.sin(angle) * length * 0.13;
    stroke(
      context,
      [
        [px - nx, py - ny],
        [px + nx, py + ny],
      ],
      "#2a3a6a",
      length * 0.04,
    );
  }
  stroke(
    context,
    [
      [x0, y0],
      [x0 + (x1 - x0) * 0.9, y0 + (y1 - y0) * 0.9],
    ],
    "#f5f2fb",
    length * 0.03,
  );
}

/** Ikona łupu z lasu w kwadracie 1 × 1 (plecak, wynik wyprawy). → false, gdy to nie łup lasu. */
export function paintForestLoot(context, key) {
  const [kind, id] = String(key).split(":");
  if (kind === "grzyb" && FOREST_MUSHROOM_IDS.includes(id)) {
    shadow(context, 0.5, 0.88, 0.28, 0.05);
    forestMushroom(context, 0.5, 0.88, 0.75, id);
    return true;
  }
  if (kind !== "las") return false;
  if (id === "szyszka") {
    shadow(context, 0.5, 0.88, 0.22, 0.05);
    paintPineCone(context, 0.5, 0.52, 1.1);
    return true;
  }
  if (id === "zoladz") {
    shadow(context, 0.5, 0.86, 0.2, 0.05);
    paintAcorn(context, 0.5, 0.55, 1.3);
    return true;
  }
  if (id === "piorko") {
    shadow(context, 0.5, 0.9, 0.24, 0.04);
    paintJayFeather(context, 0.28, 0.86, 0.8, 0.18);
    return true;
  }
  return false;
}
const FOREST_MUSHROOM_IDS = Object.freeze(["prawdziwek", "maslak", "kurka", "opienka"]);

/** Grzyb leśny do zebrania ze ściółki (klucz `grzyb:<id>`). */
export function drawForestPickup(context, cx, cy, key) {
  shadow(context, cx, cy + 0.22, 0.2, 0.05);
  forestMushroom(context, cx, cy + 0.24, 0.42, String(key).split(":")[1]);
}

// ---------- Przeszkody ----------

/**
 * Przeszkoda lasu `kind` (krzak, pniak, swierczyna, dziupla, pniak-opienki) na kafelku (cx, cy — środek). `crack`
 * (0–1) — od uderzeń: krzak gubi listki, drewno pęka.
 */
export function drawObstacle(context, cx, cy, kind, { zone = "paprocie", crack = 0 } = {}) {
  const art = artOf(zone);
  shadow(context, cx, cy + 0.32, 0.38, 0.09, 0.25);
  if (kind === "krzak") {
    for (const [dx, dy, r] of [
      [-0.2, 0.12, 0.22],
      [0.2, 0.12, 0.22],
      [0, -0.06, 0.26],
    ])
      ell(context, cx + dx, cy + dy, r, r * 0.85, art.bush, LINE);
    ell(context, cx - 0.08, cy - 0.16, 0.08, 0.045, "rgba(255,255,255,0.35)", 0);
    for (const [dx, dy] of [
      [-0.16, 0.06],
      [0.14, -0.04],
      [0.06, 0.2],
    ])
      ell(context, cx + dx, cy + dy, 0.035, 0.035, "#e8465a", LINE * 0.4);
  } else if (kind === "swierczyna") {
    roundRect(context, cx - 0.05, cy + 0.15, 0.1, 0.18, 0.02, art.trunk, LINE * 0.8);
    for (const [w, y0, y1] of [
      [0.36, 0.2, -0.05],
      [0.29, 0.02, -0.25],
      [0.2, -0.17, -0.42],
    ])
      poly(
        context,
        [
          [cx - w, cy + y0],
          [cx + w, cy + y0],
          [cx, cy + y1 - 0.08],
        ],
        "#4f8a5a",
        LINE * 0.9,
      );
    for (const [dx, dy] of [
      [-0.18, 0.12],
      [0.14, -0.04],
    ])
      paintPineCone(context, cx + dx, cy + dy, 0.28);
  } else {
    // Pniak (z żołędziami / opieńkami) albo pień z dziuplą.
    const tall = kind === "dziupla";
    const top = tall ? -0.42 : -0.08;
    roundRect(context, cx - 0.28, cy + top, 0.56, 0.42 - top, 0.08, art.trunk, LINE);
    for (const dx of [-0.12, 0.1])
      stroke(
        context,
        [
          [cx + dx, cy + top + 0.08],
          [cx + dx + 0.02, cy + 0.28],
        ],
        shade(art.trunk, -0.25),
        0.02,
      );
    ell(context, cx, cy + top, 0.28, 0.09, "#e8c79a", LINE * 0.9);
    ell(context, cx, cy + top, 0.15, 0.045, "#d4ad7a", LINE * 0.5);
    if (tall) {
      ell(context, cx + 0.02, cy - 0.12, 0.1, 0.13, "#2a1f2e", LINE * 0.8);
      paintJayFeather(context, cx + 0.02, cy - 0.04, cx + 0.2, cy - 0.32);
    } else if (kind === "pniak") {
      paintAcorn(context, cx - 0.12, cy - 0.12, 0.42);
      paintAcorn(context, cx + 0.1, cy - 0.14, 0.38);
    } else if (kind === "pniak-opienki") forestMushroom(context, cx + 0.16, cy + 0.08, 0.4, "opienka");
    ell(context, cx - 0.32, cy + 0.32, 0.1, 0.05, "#5f8c52", LINE * 0.6);
  }
  if (crack > 0) {
    const lines = [
      [
        [cx - 0.1, cy - 0.15],
        [cx, cy],
        [cx - 0.06, cy + 0.12],
      ],
      [
        [cx + 0.12, cy - 0.05],
        [cx + 0.04, cy + 0.08],
      ],
      [
        [cx - 0.2, cy + 0.05],
        [cx - 0.08, cy + 0.1],
      ],
    ];
    if (kind === "krzak")
      for (let index = 0; index < Math.ceil(crack * 3); index += 1)
        leaf(context, cx - 0.3 + index * 0.25, cy + 0.36, 0.12, 0.05, 1.2 + index, "#8ac06a", {
          vein: false,
          lw: LINE * 0.5,
        });
    else lines.slice(0, Math.ceil(crack * 3)).forEach((points) => stroke(context, points, INK, LINE * 0.8));
  }
}

// ---------- Szkodniki „cute” ----------

// Różowy rumieniec.
function blush(context, x, y, s) {
  ell(context, x, y, 0.025 * s, 0.015 * s, rgba("#ff9fb2", 0.9), 0);
}

// Dwa czułki szkodnika.
function feelers(context, x, y, s, color = INK, spread = 1) {
  for (const side of [-1, 1]) {
    stroke(
      context,
      [
        [x + side * 0.03 * s, y],
        [x + side * 0.08 * s * spread, y - 0.12 * s],
        [x + side * 0.14 * s * spread, y - 0.16 * s],
      ],
      color,
      0.018 * s + 0.006,
    );
    ell(context, x + side * 0.14 * s * spread, y - 0.16 * s, 0.025 * s, 0.025 * s, color, 0);
  }
}

/** Wykrzyknik nad szkodnikiem, który zaraz zaatakuje (jak u ciem). */
function warnMark(context, x, y, size = 0.24) {
  ell(context, x, y, size * 0.6, size * 0.6, "#fff6c4", LINE * 0.7);
  roundRect(context, x - size * 0.08, y - size * 0.38, size * 0.16, size * 0.46, size * 0.08, "#e8465a", 0);
  ell(context, x, y + size * 0.26, size * 0.09, size * 0.09, "#e8465a", 0);
}

/** Mszyca: zielona kropelka z czułkami, rumieńcami i maleńkimi nóżkami; siostra (`sister`) — jaśniejsza. */
function aphid(context, s, { time, reducedMotion, sister }) {
  const body = sister ? "#b8e88a" : "#8ed16a";
  const bob = reducedMotion ? 0 : Math.abs(Math.sin(time * 10)) * 0.02 * s;
  for (const dx of [-0.08, 0, 0.08])
    stroke(
      context,
      [
        [dx * s, -0.04 * s],
        [dx * s * 1.4, 0],
      ],
      INK,
      0.015 * s + 0.005,
    );
  context.beginPath();
  context.moveTo(0, -0.34 * s - bob);
  context.bezierCurveTo(0.2 * s, -0.22 * s, 0.2 * s, -0.04 * s, 0, -0.04 * s);
  context.bezierCurveTo(-0.2 * s, -0.04 * s, -0.2 * s, -0.22 * s, 0, -0.34 * s - bob);
  fillStroke(context, body, LINE * 0.8);
  shine(context, -0.06 * s, -0.22 * s, 0.035 * s, 0.05 * s, 0.3, 0.7);
  feelers(context, 0, -0.3 * s - bob, s * 0.9);
  eye(context, -0.05 * s, -0.17 * s, 0.03 * s, false);
  eye(context, 0.05 * s, -0.17 * s, 0.03 * s, false);
  blush(context, -0.09 * s, -0.12 * s, s);
  blush(context, 0.09 * s, -0.12 * s, s);
}

/** Ślimak: muszelka w różowe zawijasy, oczka na czułkach; `shell` — schowany (tylko muszelka, zamknięte oczka). */
function snail(context, s, { time, reducedMotion, shell }) {
  const stretch = reducedMotion || shell ? 0 : Math.sin(time * 2) * 0.03 * s;
  if (!shell) {
    // Ciałko: wydłużona stópka, główka z przodu (w prawo).
    context.beginPath();
    context.moveTo(-0.3 * s, -0.02 * s);
    context.quadraticCurveTo(0, 0.02 * s, 0.32 * s + stretch, -0.02 * s);
    context.quadraticCurveTo(0.38 * s + stretch, -0.2 * s, 0.24 * s + stretch, -0.22 * s);
    context.lineTo(-0.2 * s, -0.12 * s);
    context.closePath();
    fillStroke(context, "#f4d9b8", LINE * 0.8);
    for (const dx of [0.24, 0.32]) {
      stroke(
        context,
        [
          [(dx - 0.02) * s + stretch, -0.2 * s],
          [dx * s + stretch, -0.38 * s],
        ],
        INK,
        0.016 * s + 0.005,
      );
      ell(context, dx * s + stretch, -0.4 * s, 0.035 * s, 0.035 * s, "#ffffff", LINE * 0.5);
      ell(context, dx * s + stretch + 0.008 * s, -0.4 * s, 0.017 * s, 0.017 * s, INK, 0);
    }
    blush(context, 0.3 * s + stretch, -0.1 * s, s);
    stroke(
      context,
      [
        [0.25 * s + stretch, -0.08 * s],
        [0.28 * s + stretch, -0.06 * s],
        [0.31 * s + stretch, -0.08 * s],
      ],
      INK,
      0.012 * s,
    );
  }
  // Muszelka ze spiralą.
  ell(context, -0.06 * s, -0.24 * s, 0.24 * s, 0.22 * s, "#ffc2d2", LINE);
  context.beginPath();
  for (let index = 0; index < 36; index += 1) {
    const angle = index * 0.42;
    const r = 0.18 * s - index * 0.0048 * s;
    context.lineTo(-0.06 * s + Math.cos(angle) * r, -0.24 * s + Math.sin(angle) * r * 0.9);
  }
  context.lineWidth = LINE * 0.8;
  context.strokeStyle = "#e86f9a";
  context.stroke();
  shine(context, -0.14 * s, -0.36 * s, 0.06 * s, 0.03 * s, -0.4, 0.7);
  if (shell) {
    for (const dx of [-0.02, 0.06]) eye(context, dx * s, -0.06 * s, 0.025 * s, true);
  }
}

/** Gąsienica bielinka: zielona w żółte kropki, w czapeczce z listka, pełznie falami; `curl` — zwinięta w kłębek. */
function caterpillar(context, s, { time, reducedMotion, curl = 0 }) {
  const wave = reducedMotion ? 0 : time * 6;
  const segments = 5;
  if (curl > 0.5) {
    ell(context, 0, -0.2 * s, 0.22 * s, 0.2 * s, "#8ed16a", LINE);
    for (let index = 0; index < 5; index += 1) {
      const angle = index * 1.25;
      ell(
        context,
        Math.cos(angle) * 0.13 * s,
        -0.2 * s + Math.sin(angle) * 0.12 * s,
        0.025 * s,
        0.025 * s,
        "#ffd43b",
        0,
      );
    }
    for (const dx of [-0.05, 0.05]) eye(context, dx * s, -0.24 * s, 0.025 * s, true);
    return;
  }
  for (let index = segments - 1; index >= 0; index -= 1) {
    const px = (-0.3 + index * 0.13) * s;
    const lift = Math.max(0, Math.sin(wave - index * 0.9)) * 0.06 * s;
    ell(context, px, -0.1 * s - lift, 0.09 * s, 0.085 * s, index === segments - 1 ? "#a3e07a" : "#8ed16a", LINE * 0.8);
    if (index < segments - 1) ell(context, px, -0.13 * s - lift, 0.022 * s, 0.022 * s, "#ffd43b", 0);
  }
  // Główka z czapeczką z listka.
  const hx = 0.26 * s;
  const hy = -0.16 * s;
  ell(context, hx, hy, 0.11 * s, 0.1 * s, "#a3e07a", LINE * 0.8);
  leaf(context, hx - 0.02 * s, hy - 0.08 * s, 0.16 * s, 0.05 * s, 0.5, "#5fa04a", { lw: LINE * 0.6 });
  eye(context, hx - 0.03 * s, hy - 0.01 * s, 0.026 * s, false);
  eye(context, hx + 0.05 * s, hy - 0.01 * s, 0.026 * s, false);
  blush(context, hx + 0.07 * s, hy + 0.04 * s, s);
}

const PEST_SIZE = Object.freeze({ mszyca: 0.55, slimak: 0.85, gasienica: 0.8 });

/**
 * Szkodnik `kind` (mszyca, slimak, gasienica): (x, y) — ziemia pod nim. `warn` — za chwilę zaatakuje (świeci,
 * wykrzyknik), `flip` — patrzy w lewo, `scared` (0–1) — przepędzony: gąsienica zwija się w kłębek, ślimak chowa się
 * w muszelkę, mszyca odskakuje — i blednie, `shell` — ślimak schowany w muszelce, `sister` — siostra mszycy.
 */
export function drawPest(
  context,
  x,
  y,
  kind,
  { time = 0, warn = false, flip = false, scared = 0, reducedMotion = false, shell = false, sister = false, size } = {},
) {
  const s = size ?? PEST_SIZE[kind] ?? 0.6;
  if (!scared) shadow(context, x, y, 0.3 * s, 0.07 * s, 0.22);
  context.save();
  context.translate(x, y - scared * 0.4);
  if (flip) context.scale(-1, 1);
  context.globalAlpha *= 1 - scared * 0.8;
  if (warn) {
    const halo = context.createRadialGradient(0, -0.2 * s, 0, 0, -0.2 * s, 0.6 * s);
    halo.addColorStop(0, rgba("#fff6c4", 0.75));
    halo.addColorStop(1, rgba("#fff6c4", 0));
    context.fillStyle = halo;
    context.fillRect(-0.6 * s, -0.8 * s, 1.2 * s, 1.2 * s);
  }
  if (kind === "mszyca") aphid(context, s, { time, reducedMotion, sister });
  else if (kind === "slimak") snail(context, s, { time, reducedMotion, shell: shell || scared > 0 });
  else caterpillar(context, s, { time, reducedMotion, curl: scared > 0 ? 1 : 0 });
  context.restore();
  if (warn && !scared) warnMark(context, x, y - 0.55 * s - 0.25);
}

/** Śluz ślimaka na ściółce: błyszcząca, bladoniebieska plama (spowalnia Sówkę); `life` 0–1 — blednie. */
export function drawSlime(context, x, y, life = 1) {
  context.save();
  context.globalAlpha *= Math.max(0, Math.min(1, life)) * 0.75;
  ell(context, x, y, 0.3, 0.12, "#bfe6ff", LINE * 0.5);
  ell(context, x + 0.12, y + 0.04, 0.1, 0.05, "#d8f2ff", 0);
  shine(context, x - 0.1, y - 0.03, 0.06, 0.02, 0, 0.8);
  context.restore();
}

/** Listek rzucony przez Królową Bielinków (zamiast pyłku): wirujący zielony listek; (x, y) — środek. */
export function drawLeafShot(context, x, y, { time = 0, reducedMotion = false } = {}) {
  const spin = reducedMotion ? 0.4 : time * 6 + x;
  leaf(context, x - Math.sin(spin) * 0.14, y + Math.cos(spin) * 0.14, 0.3, 0.1, spin, "#8ed16a", { lw: LINE * 0.7 });
  star(context, x + 0.08, y - 0.08, 0.04, 4, 0.4, "#fff6c4", 0);
}

// ---------- Boss: Królowa Bielinków ----------

// Cztery kolory (co 3. pokonanie następny): gąsienica (ciało, kropki) i motyl (skrzydła, brzeg, plamki).
export const QUEEN_ART = Object.freeze([
  Object.freeze({ body: "#9ad66e", dots: "#ffd43b", wing: "#fbf8ef", edge: "#3b2f4a", spot: "#3b2f4a" }),
  Object.freeze({ body: "#c2e06a", dots: "#ffffff", wing: "#fff07a", edge: "#d9b82e", spot: "#ff9d4d" }),
  Object.freeze({ body: "#8fd0c8", dots: "#bfe6ff", wing: "#8fc3ff", edge: "#4a6fd1", spot: "#ffffff" }),
  Object.freeze({ body: "#d99a7a", dots: "#ffd43b", wing: "#e8604a", edge: "#5f3d26", spot: "#4dabf7" }),
]);

/**
 * Boss Królowa Bielinków (rozdz. 3.7): (x, y) — ziemia pod bossem, `variant` 0–3 (kolor), `phase` 1–3: w fazach 1–2
 * wielka gąsienica w złotej koronie (pełznie falami), w fazie 3 — motyl z wielkimi skrzydłami; `charge` (0–1) — świeci
 * przed szarżą, `scared` (0–1) — pokonana: odlatuje i blednie.
 */
export function drawQueen(
  context,
  x,
  y,
  { variant = 0, phase = 1, charge = 0, time = 0, reducedMotion = false, size = 2.4, scared = 0 } = {},
) {
  const art = QUEEN_ART[((variant % QUEEN_ART.length) + QUEEN_ART.length) % QUEEN_ART.length];
  const s = size;
  const butterfly = phase >= 3;
  const lift = butterfly ? 0.55 * s + (reducedMotion ? 0 : Math.sin(time * 1.6) * 0.06) : 0;
  shadow(context, x, y, 0.45 * s, 0.08 * s, 0.25 * (1 - scared));
  context.save();
  context.translate(x, y - lift - scared * 1.5);
  context.globalAlpha *= 1 - scared * 0.8;
  if (charge > 0 || butterfly) {
    const halo = context.createRadialGradient(0, -0.2 * s, 0, 0, -0.2 * s, 0.75 * s);
    halo.addColorStop(0, rgba("#fff6c4", 0.3 + 0.45 * charge));
    halo.addColorStop(1, rgba("#fff6c4", 0));
    context.fillStyle = halo;
    context.fillRect(-0.8 * s, -1 * s, 1.6 * s, 1.6 * s);
  }
  const lw = LINE * 1.3;
  if (butterfly) {
    const flap = reducedMotion ? 1 : 0.8 + 0.2 * Math.sin(time * 5);
    for (const side of [-1, 1]) {
      context.save();
      context.scale(side * flap, 1);
      ell(context, 0.2 * s, 0.1 * s, 0.17 * s, 0.14 * s, art.wing, lw, 0.5);
      ell(context, 0.25 * s, -0.12 * s, 0.27 * s, 0.2 * s, art.wing, lw, -0.35);
      // Ciemne końce skrzydeł (bielinek) i plamki.
      ell(context, 0.42 * s, -0.22 * s, 0.08 * s, 0.07 * s, art.edge, 0, -0.35);
      ell(context, 0.26 * s, -0.08 * s, 0.045 * s, 0.045 * s, art.spot, lw * 0.4);
      ell(context, 0.2 * s, 0.13 * s, 0.035 * s, 0.035 * s, art.spot, lw * 0.4);
      shine(context, 0.18 * s, -0.2 * s, 0.06 * s, 0.03 * s, -0.4, 0.6);
      context.restore();
    }
    ell(context, 0, 0.06 * s, 0.07 * s, 0.2 * s, art.body, lw);
    for (const dy of [0.02, 0.1, 0.18]) ell(context, 0, dy * s, 0.02 * s, 0.02 * s, art.dots, 0);
    for (const side of [-1, 1])
      stroke(
        context,
        [
          [side * 0.03 * s, -0.16 * s],
          [side * 0.1 * s, -0.3 * s],
          [side * 0.16 * s, -0.34 * s],
        ],
        INK,
        0.012 * s,
      );
    ell(context, 0, -0.12 * s, 0.09 * s, 0.08 * s, art.body, lw);
    crown(context, 0, -0.19 * s, s * 0.6);
    eye(context, -0.035 * s, -0.12 * s, 0.026 * s, false);
    eye(context, 0.035 * s, -0.12 * s, 0.026 * s, false);
    for (const side of [-1, 1])
      stroke(
        context,
        [
          [side * 0.06 * s, -0.16 * s],
          [side * 0.02 * s, -0.15 * s],
        ],
        INK,
        0.008 * s,
      );
    blush(context, -0.06 * s, -0.09 * s, s * 0.8);
    blush(context, 0.06 * s, -0.09 * s, s * 0.8);
  } else {
    // Wielka gąsienica: segmenty falują, głowa z koroną patrzy na Sówkę.
    const wave = reducedMotion ? 0 : time * 3;
    for (let index = 5; index >= 0; index -= 1) {
      const px = (-0.36 + index * 0.11) * s;
      const rise = Math.max(0, Math.sin(wave - index * 0.8)) * 0.04 * s;
      ell(context, px, -0.12 * s - rise, 0.09 * s, 0.1 * s, art.body, lw * 0.8);
      ell(context, px, -0.16 * s - rise, 0.022 * s, 0.022 * s, art.dots, 0);
      for (const dx of [-0.03, 0.03])
        stroke(
          context,
          [
            [px + dx * s, -0.03 * s],
            [px + dx * s, 0],
          ],
          INK,
          0.012 * s,
        );
    }
    const hx = 0.3 * s;
    const hy = -0.24 * s;
    ell(context, hx, hy, 0.15 * s, 0.14 * s, shade(art.body, 0.15), lw);
    crown(context, hx, hy - 0.13 * s, s);
    eye(context, hx - 0.05 * s, hy - 0.01 * s, 0.03 * s, false);
    eye(context, hx + 0.05 * s, hy - 0.01 * s, 0.03 * s, false);
    blush(context, hx - 0.09 * s, hy + 0.05 * s, s);
    blush(context, hx + 0.09 * s, hy + 0.05 * s, s);
    if (phase >= 2)
      for (const side of [-1, 1])
        stroke(
          context,
          [
            [hx + side * 0.08 * s, hy - 0.06 * s],
            [hx + side * 0.025 * s, hy - 0.045 * s],
          ],
          INK,
          0.01 * s,
        );
  }
  context.restore();
}

/** Złota korona z trzema ząbkami i różowym oczkiem. */
function crown(context, x, y, s) {
  poly(
    context,
    [
      [x - 0.08 * s, y + 0.03 * s],
      [x - 0.08 * s, y - 0.05 * s],
      [x - 0.04 * s, y - 0.01 * s],
      [x, y - 0.07 * s],
      [x + 0.04 * s, y - 0.01 * s],
      [x + 0.08 * s, y - 0.05 * s],
      [x + 0.08 * s, y + 0.03 * s],
    ],
    "#f4c542",
    LINE * 0.8,
  );
  ell(context, x, y - 0.005 * s, 0.015 * s, 0.015 * s, "#ff6b9a", 0);
}

// ---------- Przedsionek: drogowskaz ----------

/**
 * Drogowskaz w Przedsionku (K5b): słupek z deseczkami-strzałkami miejsc wypraw (kolor miejsca); `places` —
 * [{ color, open }] — zamknięte z kłódką.
 */
export function drawSignpost(context, cx, cy, places = []) {
  shadow(context, cx, cy + 0.42, 0.2, 0.05);
  roundRect(context, cx - 0.05, cy - 0.5, 0.1, 0.95, 0.03, "#a8743f", LINE);
  places.slice(0, 4).forEach((place, index) => {
    const side = index % 2 ? -1 : 1;
    const y = cy - 0.42 + index * 0.2;
    const x0 = cx + side * 0.04;
    const x1 = cx + side * 0.42;
    poly(
      context,
      [
        [x0, y - 0.07],
        [x1 - side * 0.08, y - 0.07],
        [x1, y],
        [x1 - side * 0.08, y + 0.07],
        [x0, y + 0.07],
      ],
      place.color || "#e8c79a",
      LINE * 0.8,
    );
    if (!place.open) {
      const lx = cx + side * 0.24;
      roundRect(context, lx - 0.04, y - 0.03, 0.08, 0.07, 0.015, "#f4c542", LINE * 0.5);
      context.beginPath();
      context.arc(lx, y - 0.03, 0.025, Math.PI, TAU);
      context.lineWidth = LINE * 0.6;
      context.strokeStyle = INK;
      context.stroke();
    }
  });
  ell(context, cx, cy - 0.52, 0.07, 0.04, "#6fa05a", LINE * 0.6);
}
