// Sowia Farma — grafiki kopalni (Analiza 9; etap K2 — grafiki zaakceptowane przez właściciela 2026-12-03). Ten sam styl
// naklejek co farma (render/art/kit.js: ciemny kontur #3b2f4a, pastelowe kolory, białe połyski, oczka „cute”): podłoga
// i ściany sześciu stref, kamienie z rudą, kryształy, drabiny, skrzynki, grzyby, pajęczyny, szczeliny, źródełko,
// tablica zagadki, ćmy (pięć rodzajów i złota), pająk, boss Ćma Księżycowa (cztery kolory), Kret Wiesław z wózkiem i
// Kuźnia Kozy Bogny. Wszystko w JEDNOSTKACH KAFELKA (1 = kafelek); stworzenia: (x, y) — punkt na ziemi pod stworzeniem,
// rzeczy na kafelku: (cx, cy) — środek kafelka. Przeciwnicy nie giną — przepędzona ćma odlatuje w chmurce pyłku.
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
  stalk,
  star,
  stroke,
} from "./kit.js";
import { STILL, withBreath, withTilt } from "./pose.js";

// Kolory stref (rozdz. 3.3): podłoga (dwa odcienie), ściana, wierzch ściany, kamień, akcent (grzyby, kryształy w ścianie).
export const ZONE_ART = Object.freeze({
  kamienna: Object.freeze({
    floor: "#a08c78",
    floor2: "#937f6b",
    wall: "#5e4a39",
    top: "#76604b",
    stone: "#9a8a7c",
    accent: "#c97b4a",
  }),
  krysztalowa: Object.freeze({
    floor: "#8a84ad",
    floor2: "#7e77a2",
    wall: "#45486e",
    top: "#585c86",
    stone: "#8f8db0",
    accent: "#7fd8ff",
  }),
  grzybowa: Object.freeze({
    floor: "#7f906a",
    floor2: "#73845f",
    wall: "#3f4a32",
    top: "#525f42",
    stone: "#8b9480",
    accent: "#ffb86b",
  }),
  bursztynowa: Object.freeze({
    floor: "#b58856",
    floor2: "#a77c4c",
    wall: "#5f3d26",
    top: "#784e31",
    stone: "#a68a6c",
    accent: "#f4b942",
  }),
  lodowa: Object.freeze({
    floor: "#c3dcec",
    floor2: "#b4d1e4",
    wall: "#5f86a6",
    top: "#7aa0be",
    stone: "#b9c8d6",
    accent: "#e8f6ff",
  }),
  gwiezdna: Object.freeze({
    floor: "#4d4878",
    floor2: "#443f6d",
    wall: "#24204a",
    top: "#33305e",
    stone: "#6a6596",
    accent: "#fff6c4",
  }),
});

// Kolory rud i kryształów (łupy i kamienie).
export const ORE_COLORS = Object.freeze({
  miedz: "#d9824b",
  srebro: "#dfe6ef",
  zloto: "#f4c542",
  teczowa: "rainbow",
  rozowy: "#ff9fc4",
  blekitny: "#7fd8ff",
  kozi: "#b8f07a",
  ksiezycowy: "#d9c9ff",
});
export const RAINBOW = Object.freeze(["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"]);

// Tęczowy gradient (ruda i rzeczy tęczowe); `colorOf` — kolor rudy z nazwy albo tęcza.
function rainbowFill(context, x, y, size) {
  const gradient = context.createLinearGradient(x - size, y - size, x + size, y + size);
  RAINBOW.forEach((color, index) => gradient.addColorStop(index / (RAINBOW.length - 1), color));
  return gradient;
}

const colorOf = (context, name, x, y, size) => {
  const color = ORE_COLORS[name] || name;
  return color === "rainbow" ? rainbowFill(context, x, y, size) : color;
};

// ---------- Podłoga i ściany ----------

/** Kafelek podłogi strefy (x, y — lewy górny róg): dwa odcienie w szachownicę, kamyki i rysy z ziarna kafelka. */
export function paintFloorTile(context, x, y, zone) {
  const art = ZONE_ART[zone] || ZONE_ART.kamienna;
  context.fillStyle = (x + y) % 2 ? art.floor : art.floor2;
  context.fillRect(x, y, 1.002, 1.002);
  const pebbles = Math.floor(hash(x, y, 7) * 3);
  for (let index = 0; index < pebbles; index += 1) {
    const px = x + 0.15 + hash(x, y, 11 + index) * 0.7;
    const py = y + 0.15 + hash(x, y, 21 + index) * 0.7;
    ell(context, px, py, 0.05 + hash(x, y, 31 + index) * 0.04, 0.035, shade(art.floor, -0.18), 0);
    ell(context, px - 0.01, py - 0.01, 0.02, 0.012, shade(art.floor, 0.25), 0);
  }
  if (zone === "gwiezdna" && hash(x, y, 41) < 0.35)
    star(context, x + hash(x, y, 43), y + hash(x, y, 47), 0.04, 4, 0.4, art.accent, 0);
  if (zone === "lodowa" && hash(x, y, 51) < 0.25) {
    context.globalAlpha = 0.6;
    stroke(
      context,
      [
        [x + 0.2, y + 0.3],
        [x + 0.45, y + 0.42],
      ],
      "#ffffff",
      0.025,
    );
    context.globalAlpha = 1;
  }
}

/**
 * Kafelek ściany: ciemna skała z jaśniejszym wierzchem; gdy pod spodem jest podłoga — przednia ściana z konturem
 * i kamykami u stóp; ozdoby strefy (kryształki, świecące grzyby, bursztyn, sople, gwiazdki).
 */
export function paintWallTile(
  context,
  x,
  y,
  zone,
  { floorBelow = false, floorAbove = false, floorLeft = false, floorRight = false } = {},
) {
  const art = ZONE_ART[zone] || ZONE_ART.kamienna;
  context.fillStyle = art.top;
  context.fillRect(x, y, 1.002, 1.002);
  // Spękania wierzchu.
  if (hash(x, y, 3) < 0.5)
    stroke(
      context,
      [
        [x + 0.2, y + 0.3],
        [x + 0.4, y + 0.38],
        [x + 0.5, y + 0.6],
      ],
      shade(art.top, -0.2),
      0.025,
    );
  if (floorBelow) {
    // Przednia ściana — dolne 40% kafelka.
    context.fillStyle = art.wall;
    context.fillRect(x, y + 0.6, 1.002, 0.402);
    context.fillStyle = shade(art.wall, -0.2);
    context.fillRect(x, y + 0.92, 1.002, 0.08);
    stroke(
      context,
      [
        [x, y + 0.6],
        [x + 1, y + 0.6],
      ],
      INK,
      LINE,
    );
    const deco = hash(x, y, 13);
    if (zone === "krysztalowa" && deco < 0.4) crystalCluster(context, x + 0.5, y + 0.86, 0.22, "blekitny");
    else if (zone === "grzybowa" && deco < 0.4) glowMushroom(context, x + 0.3 + deco, y + 0.95, 0.16, "#ffb86b");
    else if (zone === "bursztynowa" && deco < 0.35) ell(context, x + 0.5, y + 0.78, 0.09, 0.07, art.accent, LINE * 0.7);
    else if (zone === "lodowa" && deco < 0.5) {
      for (const dx of [0.25, 0.55, 0.75])
        poly(
          context,
          [
            [x + dx - 0.05, y + 0.6],
            [x + dx + 0.05, y + 0.6],
            [x + dx, y + 0.78],
          ],
          "#e8f6ff",
          LINE * 0.6,
        );
    } else if (zone === "gwiezdna" && deco < 0.5)
      star(context, x + 0.5, y + 0.78, 0.07, 5, 0.45, art.accent, LINE * 0.6);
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
        [x, y + (floorBelow ? 1 : 1)],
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

/** Cały poziom (bez stworzeń): podłoga i ściany z `level.tiles` (0 — ściana, 1 — podłoga). */
export function paintCave(context, level, zone = level.zone?.id) {
  const at = (x, y) => (x < 0 || y < 0 || x >= level.w || y >= level.h ? 0 : level.tiles[y * level.w + x]);
  for (let y = 0; y < level.h; y += 1) {
    for (let x = 0; x < level.w; x += 1) {
      if (at(x, y)) paintFloorTile(context, x, y, zone);
      else
        paintWallTile(context, x, y, zone, {
          floorBelow: at(x, y + 1) === 1,
          floorAbove: at(x, y - 1) === 1,
          floorLeft: at(x - 1, y) === 1,
          floorRight: at(x + 1, y) === 1,
        });
    }
  }
}

// ---------- Kamienie, kryształy, rzeczy na poziomie ----------

/** Kryształy: 3 graniastosłupy w kolorze `color` (nazwa z ORE_COLORS albo #hex), (cx, cy) — podstawa. */
export function crystalCluster(context, cx, cy, size, color) {
  const prisms = [
    [-0.32, 0.55, -0.35],
    [0.3, 0.6, 0.3],
    [0, 1, 0],
  ];
  for (const [dx, height, tilt] of prisms) {
    const fill = colorOf(context, color, cx, cy, size);
    const bx = cx + dx * size;
    const w = size * 0.22;
    const h = size * height;
    context.save();
    context.translate(bx, cy);
    context.rotate(tilt * 0.5);
    poly(
      context,
      [
        [-w, 0],
        [-w, -h * 0.75],
        [0, -h],
        [w, -h * 0.75],
        [w, 0],
      ],
      fill,
      LINE * 0.8,
    );
    poly(
      context,
      [
        [0, 0],
        [0, -h],
        [w, -h * 0.75],
        [w, 0],
      ],
      rgba("#ffffff", 0.28),
      0,
    );
    stroke(
      context,
      [
        [-w * 0.45, -h * 0.25],
        [-w * 0.45, -h * 0.65],
      ],
      "rgba(255,255,255,0.8)",
      size * 0.04,
    );
    context.restore();
  }
}

/** Świecący grzybek (ozdoba ściany, grzyb do zebrania). */
export function glowMushroom(context, x, y, size, cap = "#ffb86b") {
  context.save();
  const glow = context.createRadialGradient(x, y - size * 0.6, 0, x, y - size * 0.6, size * 1.4);
  glow.addColorStop(0, rgba(cap.startsWith("#") ? cap : "#ffb86b", 0.45));
  glow.addColorStop(1, rgba("#ffb86b", 0));
  context.fillStyle = glow;
  context.fillRect(x - size * 1.5, y - size * 2, size * 3, size * 3);
  context.restore();
  roundRect(context, x - size * 0.13, y - size * 0.55, size * 0.26, size * 0.55, size * 0.1, "#fff6e6", LINE * 0.7);
  context.beginPath();
  context.ellipse(x, y - size * 0.55, size * 0.5, size * 0.38, 0, Math.PI, TAU);
  context.closePath();
  fillStroke(context, cap, LINE * 0.7);
  ell(context, x - size * 0.18, y - size * 0.72, size * 0.07, size * 0.05, "#fffaf2", 0);
  ell(context, x + size * 0.15, y - size * 0.66, size * 0.05, size * 0.04, "#fffaf2", 0);
}

/**
 * Kamień `kind` (klucz ROCKS z data/mine.js) na kafelku (cx, cy — środek): zwykły — okrągły głaz w kolorze strefy,
 * z rudą — z błyszczącymi grudkami, kryształ — kępa kryształów na kamieniu. `crack` (0–1) — pęknięcia od uderzeń.
 */
export function drawRock(context, cx, cy, kind, { zone = "kamienna", crack = 0 } = {}) {
  const art = ZONE_ART[zone] || ZONE_ART.kamienna;
  const seed = hash(Math.round(cx * 7), Math.round(cy * 7), 5);
  shadow(context, cx, cy + 0.32, 0.38, 0.09, 0.25);
  if (kind.startsWith("krysztal")) {
    ell(context, cx, cy + 0.22, 0.32, 0.14, art.stone);
    crystalCluster(context, cx, cy + 0.24, 0.48, kind.slice("krysztal-".length));
  } else {
    context.beginPath();
    const points = 9;
    for (let index = 0; index <= points; index += 1) {
      const angle = (index / points) * TAU;
      const r = 0.36 + hash(index, Math.round(seed * 100), 9) * 0.05;
      const px = cx + Math.cos(angle) * r;
      const py = cy + 0.06 + Math.sin(angle) * r * 0.82 - (Math.sin(angle) < 0 ? 0.04 : 0);
      if (index) context.lineTo(px, py);
      else context.moveTo(px, py);
    }
    context.closePath();
    fillStroke(context, art.stone, LINE);
    ell(context, cx - 0.06, cy + 0.18, 0.26, 0.1, rgba("#000000", 0.08), 0);
    shine(context, cx - 0.14, cy - 0.12, 0.09, 0.05);
    const ore = { miedz: "miedz", srebro: "srebro", zloto: "zloto", teczowa: "teczowa" }[kind];
    if (ore) {
      const nuggets = [
        [-0.12, -0.02, 0.07],
        [0.13, 0.04, 0.06],
        [0.02, 0.16, 0.055],
        [0.16, -0.12, 0.045],
      ];
      for (const [dx, dy, r] of nuggets) {
        poly(
          context,
          [
            [cx + dx - r, cy + dy],
            [cx + dx - r * 0.2, cy + dy - r],
            [cx + dx + r, cy + dy - r * 0.3],
            [cx + dx + r * 0.6, cy + dy + r * 0.8],
          ],
          colorOf(context, ore, cx + dx, cy + dy, r),
          LINE * 0.6,
        );
        ell(context, cx + dx - r * 0.25, cy + dy - r * 0.35, r * 0.25, r * 0.15, "rgba(255,255,255,0.85)", 0);
      }
    }
  }
  if (crack > 0) {
    const lines = [
      [
        [cx - 0.05, cy - 0.25],
        [cx + 0.02, cy - 0.08],
        [cx - 0.06, cy + 0.06],
      ],
      [
        [cx + 0.2, cy - 0.1],
        [cx + 0.08, cy + 0.02],
        [cx + 0.14, cy + 0.18],
      ],
      [
        [cx - 0.22, cy + 0.05],
        [cx - 0.1, cy + 0.1],
      ],
    ];
    lines.slice(0, Math.ceil(crack * 3)).forEach((points) => stroke(context, points, INK, LINE * 0.8));
  }
}

/** Drabina w dół: ciemny otwór w ramie z desek i szczeble znikające w ciemności; `glow` — świeżo odsłonięta. */
export function drawLadderDown(context, cx, cy, { glow = 0 } = {}) {
  if (glow > 0) {
    context.save();
    const halo = context.createRadialGradient(cx, cy, 0, cx, cy, 0.8);
    halo.addColorStop(0, rgba("#fff6c4", 0.6 * glow));
    halo.addColorStop(1, rgba("#fff6c4", 0));
    context.fillStyle = halo;
    context.fillRect(cx - 0.8, cy - 0.8, 1.6, 1.6);
    context.restore();
  }
  roundRect(context, cx - 0.42, cy - 0.36, 0.84, 0.72, 0.12, "#a8743f");
  roundRect(context, cx - 0.32, cy - 0.27, 0.64, 0.56, 0.08, "#1d1724", LINE * 0.8);
  const gradient = context.createLinearGradient(0, cy - 0.27, 0, cy + 0.29);
  gradient.addColorStop(0, "#3a2d48");
  gradient.addColorStop(1, "#0f0b14");
  context.fillStyle = gradient;
  context.fillRect(cx - 0.3, cy - 0.25, 0.6, 0.52);
  for (const dx of [-0.17, 0.17])
    stroke(
      context,
      [
        [cx + dx, cy - 0.3],
        [cx + dx * 0.8, cy + 0.26],
      ],
      "#c98d5e",
      0.05,
    );
  for (let index = 0; index < 4; index += 1) {
    const y = cy - 0.18 + index * 0.13;
    const scale = 1 - index * 0.12;
    context.globalAlpha = 1 - index * 0.2;
    stroke(
      context,
      [
        [cx - 0.17 * scale, y],
        [cx + 0.17 * scale, y],
      ],
      "#c98d5e",
      0.04,
    );
    context.globalAlpha = 1;
  }
  for (const [dx, dy] of [
    [-0.36, -0.3],
    [0.36, -0.3],
    [-0.36, 0.3],
    [0.36, 0.3],
  ])
    ell(context, cx + dx, cy + dy, 0.03, 0.03, "#5f3d26", 0);
}

/** Drabina w górę (start poziomu): szczeble w smudze światła z góry. */
export function drawLadderUp(context, cx, cy) {
  context.save();
  const beam = context.createLinearGradient(0, cy - 1.2, 0, cy + 0.4);
  beam.addColorStop(0, rgba("#fff6c4", 0.55));
  beam.addColorStop(1, rgba("#fff6c4", 0));
  context.fillStyle = beam;
  context.beginPath();
  context.moveTo(cx - 0.3, cy - 1.2);
  context.lineTo(cx + 0.3, cy - 1.2);
  context.lineTo(cx + 0.5, cy + 0.4);
  context.lineTo(cx - 0.5, cy + 0.4);
  context.closePath();
  context.fill();
  context.restore();
  for (const dx of [-0.2, 0.2])
    stalk(
      context,
      [
        [cx + dx, cy - 1],
        [cx + dx, cy + 0.3],
      ],
      "#c98d5e",
      0.07,
      LINE * 0.8,
    );
  for (let index = 0; index < 4; index += 1)
    stalk(
      context,
      [
        [cx - 0.2, cy - 0.8 + index * 0.3],
        [cx + 0.2, cy - 0.8 + index * 0.3],
      ],
      "#e0a878",
      0.05,
      LINE * 0.7,
    );
}

/** Skrzynka (zwykła — drewniana z okuciami; bossa — fioletowa ze złotem i księżycem); `open` — otwarta z blaskiem. */
export function drawChest(context, cx, cy, { boss = false, open = false, size = 1 } = {}) {
  const s = size * (boss ? 1.2 : 1);
  const wood = boss ? "#8a6bd1" : "#c98d5e";
  const band = boss ? "#f4c542" : "#8a93a0";
  shadow(context, cx, cy + 0.3 * s, 0.4 * s, 0.08 * s);
  roundRect(context, cx - 0.36 * s, cy - 0.08 * s, 0.72 * s, 0.38 * s, 0.06 * s, wood);
  if (open) {
    context.save();
    const glow = context.createRadialGradient(cx, cy - 0.1 * s, 0, cx, cy - 0.1 * s, 0.6 * s);
    glow.addColorStop(0, rgba("#fff6c4", 0.9));
    glow.addColorStop(1, rgba("#fff6c4", 0));
    context.fillStyle = glow;
    context.fillRect(cx - 0.6 * s, cy - 0.7 * s, 1.2 * s, 0.8 * s);
    context.restore();
    poly(
      context,
      [
        [cx - 0.36 * s, cy - 0.08 * s],
        [cx + 0.36 * s, cy - 0.08 * s],
        [cx + 0.3 * s, cy - 0.4 * s],
        [cx - 0.3 * s, cy - 0.4 * s],
      ],
      shade(wood, -0.15),
    );
  } else {
    context.beginPath();
    context.moveTo(cx - 0.38 * s, cy - 0.04 * s);
    context.quadraticCurveTo(cx, cy - 0.42 * s, cx + 0.38 * s, cy - 0.04 * s);
    context.closePath();
    fillStroke(context, shade(wood, 0.12));
  }
  for (const dx of [-0.22, 0.22])
    roundRect(context, cx + dx * s - 0.035 * s, cy - 0.08 * s, 0.07 * s, 0.38 * s, 0.02 * s, band, LINE * 0.6);
  roundRect(context, cx - 0.06 * s, cy - 0.04 * s, 0.12 * s, 0.13 * s, 0.03 * s, "#f4c542", LINE * 0.6);
  if (boss) {
    context.beginPath();
    context.arc(cx, cy + 0.15 * s, 0.07 * s, 0.6, 5.7);
    context.arc(cx + 0.03 * s, cy + 0.14 * s, 0.055 * s, 5.7, 0.6, true);
    context.closePath();
    fillStroke(context, "#fff6c4", LINE * 0.5);
  }
}

/** Grzyb do zebrania z podłogi (klucz `grzyb:<id>`). */
export function drawMushroomPickup(context, cx, cy, key) {
  const caps = { "grzyb:kurka-lampka": "#ffb347", "grzyb:boczniak-swietlik": "#bfe6ff", "grzyb:podgrzybek": "#a8743f" };
  shadow(context, cx, cy + 0.22, 0.2, 0.05);
  glowMushroom(context, cx, cy + 0.22, key === "grzyb:podgrzybek" ? 0.42 : 0.38, caps[key] || "#ffb86b");
}

/** Pajęczyna w kafelku (cx, cy) — wzór, nie tylko kolor (dostępność, rozdz. 8.5). */
export function drawWeb(context, cx, cy, size = 0.9) {
  context.save();
  context.strokeStyle = "rgba(255,255,255,0.75)";
  context.lineWidth = 0.02;
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * TAU;
    context.beginPath();
    context.moveTo(cx, cy);
    context.lineTo(cx + Math.cos(angle) * size * 0.5, cy + Math.sin(angle) * size * 0.5);
    context.stroke();
  }
  for (const r of [0.14, 0.27, 0.4]) {
    context.beginPath();
    for (let index = 0; index <= 8; index += 1) {
      const angle = (index / 8) * TAU;
      const px = cx + Math.cos(angle) * r * size;
      const py = cy + Math.sin(angle) * r * size;
      if (index) context.lineTo(px, py);
      else context.moveTo(px, py);
    }
    context.stroke();
  }
  context.restore();
}

/** Szczelina, z której wychodzą pająki. */
export function drawCrack(context, cx, cy) {
  ell(context, cx, cy + 0.1, 0.32, 0.12, "#1d1724", LINE * 0.8, 0.2);
  stroke(
    context,
    [
      [cx - 0.3, cy + 0.12],
      [cx - 0.42, cy + 0.04],
    ],
    INK,
    LINE,
  );
  stroke(
    context,
    [
      [cx + 0.28, cy + 0.06],
      [cx + 0.4, cy + 0.16],
    ],
    INK,
    LINE,
  );
}

/** Źródełko: ciepła sadzawka w kamieniach z parą. `used` — już wypite (bez pary). */
export function drawSpring(context, cx, cy, { used = false, time = 0 } = {}) {
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * TAU;
    ell(context, cx + Math.cos(angle) * 0.4, cy + 0.05 + Math.sin(angle) * 0.24, 0.1, 0.07, "#b9b1a8", LINE * 0.6);
  }
  ell(context, cx, cy + 0.05, 0.36, 0.2, used ? "#9fc7d9" : "#7fd8ff", LINE * 0.8);
  ell(context, cx - 0.1, cy, 0.12, 0.05, "rgba(255,255,255,0.7)", 0);
  if (!used) {
    for (const dx of [-0.12, 0.08]) {
      const rise = (time * 0.4 + dx) % 1;
      context.globalAlpha = 0.6 * (1 - Math.abs(rise));
      stroke(
        context,
        [
          [cx + dx, cy - 0.1],
          [cx + dx + 0.06, cy - 0.3],
          [cx + dx - 0.02, cy - 0.5],
        ],
        "#ffffff",
        0.04,
      );
      context.globalAlpha = 1;
    }
    star(context, cx + 0.24, cy - 0.18, 0.05, 4, 0.4, "#fff6c4", 0);
  }
}

// Znaki skrzyni-zagadki.
export function drawSymbol(context, cx, cy, symbol, size = 0.2) {
  if (symbol === "ksiezyc") {
    context.beginPath();
    context.arc(cx, cy, size, 0.6, 5.7);
    context.arc(cx + size * 0.4, cy - size * 0.1, size * 0.8, 5.7, 0.6, true);
    context.closePath();
    fillStroke(context, "#fff6c4", LINE * 0.6);
  } else if (symbol === "gwiazda") star(context, cx, cy, size, 5, 0.45, "#f4c542", LINE * 0.6);
  else if (symbol === "lisc")
    leaf(context, cx, cy + size * 0.8, size * 1.6, size * 0.6, 0.3, "#7cc96a", { lw: LINE * 0.6 });
  else crystalCluster(context, cx, cy + size * 0.8, size * 1.5, "rozowy");
}

/** Tablica z rysunkiem na ścianie (skrzynia-zagadka): cztery znaki w kolejności; `stand` — na dwóch słupkach. */
export function drawMural(context, cx, cy, order, { stand = false } = {}) {
  if (stand)
    for (const side of [-1, 1]) roundRect(context, cx + side * 0.6 - 0.05, cy, 0.1, 0.55, 0.03, "#8a6a4a", LINE * 0.5);
  roundRect(context, cx - 0.9, cy - 0.32, 1.8, 0.64, 0.12, "#d8cbb8");
  roundRect(context, cx - 0.82, cy - 0.25, 1.64, 0.5, 0.08, "#c4b59f", LINE * 0.5);
  order.forEach((symbol, index) => drawSymbol(context, cx - 0.6 + index * 0.4, cy, symbol, 0.12));
}

// ---------- Stworzenia ----------

// Ćmy (rozdz. 4.3): kolory skrzydeł, plamek, tułowia; `glow` — świeci (lampionowa), `armor` — płytki (pancerna),
// `sleepy` — zaspane oczka i pyłek (usypiająca), `shadow` — półprzezroczysta z żółtymi oczami (cienia), `gold` — złota.
export const MOTH_ART = Object.freeze({
  pylek: Object.freeze({ wing: "#ffd6e0", wing2: "#ffc2d2", spot: "#ff9fb2", body: "#e9e0f7", size: 0.6 }),
  lampion: Object.freeze({
    wing: "#ffc27a",
    wing2: "#ffb05e",
    spot: "#fff1a8",
    body: "#ffe0a8",
    size: 0.8,
    glow: true,
  }),
  pancerna: Object.freeze({
    wing: "#a3acbd",
    wing2: "#8a93a6",
    spot: "#dfe6ef",
    body: "#c9cfdb",
    size: 0.9,
    armor: true,
  }),
  usypiajaca: Object.freeze({
    wing: "#c9b6f0",
    wing2: "#b8a3e8",
    spot: "#fff6c4",
    body: "#e9e0f7",
    size: 0.8,
    sleepy: true,
  }),
  cienia: Object.freeze({
    wing: "#4a3a6a",
    wing2: "#3a2d55",
    spot: "#8a6bd1",
    body: "#5a4a7a",
    size: 0.85,
    dark: true,
  }),
  // Ćma bukszpanowa (Ciemny Las, K5b): białe skrzydła z brązową falbanką.
  "cma-bukszpanowa": Object.freeze({
    wing: "#fbf8ef",
    wing2: "#a07850",
    spot: "#c9a27a",
    body: "#f0e6d6",
    size: 0.75,
  }),
  "zlota-cma": Object.freeze({
    wing: "#f4c542",
    wing2: "#e8b030",
    spot: "#fff6c4",
    body: "#ffe9a0",
    size: 0.7,
    gold: true,
  }),
});

// Czułek ćmy (lewy albo prawy — `side`).
function antenna(context, x, y, side, s, color = INK) {
  stroke(
    context,
    [
      [x + side * 0.04 * s, y],
      [x + side * 0.14 * s, y - 0.16 * s],
      [x + side * 0.22 * s, y - 0.2 * s],
    ],
    color,
    0.018 * s + 0.008,
  );
  ell(context, x + side * 0.22 * s, y - 0.2 * s, 0.035 * s, 0.03 * s, color, 0);
}

/** Wykrzyknik nad przeciwnikiem, który zaraz zaatakuje (ostrzeżenie nie tylko kolorem — rozdz. 8.5). */
export function warnMark(context, x, y, size = 0.25) {
  ell(context, x, y, size * 0.6, size * 0.6, "#fff6c4", LINE * 0.7);
  roundRect(context, x - size * 0.08, y - size * 0.38, size * 0.16, size * 0.46, size * 0.08, "#e8465a", 0);
  ell(context, x, y + size * 0.26, size * 0.09, size * 0.09, "#e8465a", 0);
}

/**
 * Ćma `kind` (pylek, lampion, pancerna, usypiajaca, cienia, zlota-cma): (x, y) — ziemia pod ćmą (cień), ćma unosi się
 * nad nim i macha skrzydłami (`time`; bez ruchu — skrzydła rozłożone). `warn` — świeci przed atakiem (wykrzyknik),
 * `flip` — patrzy w lewo, `scared` (0–1) — przepędzona: odlatuje w górę i blednie w chmurce pyłku.
 */
export function drawMoth(
  context,
  x,
  y,
  kind = "pylek",
  { time = 0, warn = false, flip = false, scared = 0, reducedMotion = false, size } = {},
) {
  const art = MOTH_ART[kind] || MOTH_ART.pylek;
  const s = size ?? art.size;
  const flap = reducedMotion ? 1 : 0.7 + 0.3 * Math.abs(Math.sin(time * 9 + x * 2));
  const hover = reducedMotion ? 0 : Math.sin(time * 3 + x) * 0.05;
  const lift = 0.55 * s + hover + scared * 0.8;
  if (!scared) shadow(context, x, y, 0.28 * s, 0.06 * s, 0.2);
  context.save();
  context.translate(x, y - lift);
  if (flip) context.scale(-1, 1);
  context.globalAlpha *= (art.dark ? 0.9 : 1) * (1 - scared * 0.8);
  if (art.glow || warn || art.gold) {
    const halo = context.createRadialGradient(0, 0, 0, 0, 0, 0.7 * s);
    halo.addColorStop(0, rgba(warn ? "#fff6c4" : art.glow ? "#fff1a8" : "#f4c542", warn ? 0.75 : 0.5));
    halo.addColorStop(1, rgba("#fff1a8", 0));
    context.fillStyle = halo;
    context.fillRect(-0.7 * s, -0.7 * s, 1.4 * s, 1.4 * s);
  }
  const lw = LINE * (warn ? 1.4 : 0.85);
  // Skrzydła: dolne i górne po obu stronach.
  for (const side of [-1, 1]) {
    context.save();
    context.scale(side * flap, 1);
    ell(context, 0.2 * s, 0.1 * s, 0.17 * s, 0.13 * s, art.wing2, lw, 0.5);
    ell(context, 0.24 * s, -0.08 * s, 0.26 * s, 0.19 * s, art.wing, lw, -0.35);
    ell(context, 0.3 * s, -0.1 * s, 0.075 * s, 0.065 * s, art.spot, lw * 0.6);
    ell(
      context,
      0.3 * s,
      -0.1 * s,
      0.03 * s,
      0.028 * s,
      art.dark ? "#fff6c4" : shade(art.spot.startsWith("#") ? art.spot : "#ff9fb2", -0.35),
      0,
    );
    if (art.armor) {
      stroke(
        context,
        [
          [0.1 * s, -0.2 * s],
          [0.38 * s, -0.02 * s],
        ],
        shade(art.wing, -0.25),
        0.02 * s,
      );
      stroke(
        context,
        [
          [0.14 * s, 0.0],
          [0.36 * s, -0.18 * s],
        ],
        shade(art.wing, -0.25),
        0.02 * s,
      );
      for (const [dx, dy] of [
        [0.14, -0.2],
        [0.4, -0.04],
        [0.18, 0.04],
      ])
        ell(context, dx * s, dy * s, 0.016 * s, 0.016 * s, "#5b6a8e", 0);
    }
    if (art.gold) star(context, 0.36 * s, 0.06 * s, 0.04 * s, 4, 0.4, "#fffaf2", 0);
    context.restore();
  }
  // Tułów — puchaty, w paski.
  ell(context, 0, 0.07 * s, 0.1 * s, 0.17 * s, art.body, lw);
  for (const dy of [0.04, 0.12])
    stroke(
      context,
      [
        [-0.08 * s, dy * s],
        [0.08 * s, dy * s],
      ],
      shade(art.body.startsWith("#") ? art.body : "#e9e0f7", -0.18),
      0.02 * s,
    );
  if (art.glow) ell(context, 0, 0.14 * s, 0.07 * s, 0.08 * s, "#fff1a8", LINE * 0.5);
  // Główka z oczami i czułkami.
  antenna(context, 0, -0.14 * s, -1, s, art.dark ? "#2a2140" : INK);
  antenna(context, 0, -0.14 * s, 1, s, art.dark ? "#2a2140" : INK);
  ell(context, 0, -0.1 * s, 0.11 * s, 0.095 * s, art.armor ? "#b8bfc9" : art.body, lw);
  if (art.dark) {
    ell(context, -0.045 * s, -0.11 * s, 0.032 * s, 0.026 * s, "#fff6c4", 0);
    ell(context, 0.045 * s, -0.11 * s, 0.032 * s, 0.026 * s, "#fff6c4", 0);
  } else {
    eye(context, -0.045 * s, -0.11 * s, 0.032 * s, false);
    eye(context, 0.045 * s, -0.11 * s, 0.032 * s, false);
    if (art.sleepy)
      for (const dx of [-0.045, 0.045]) ell(context, dx * s, -0.13 * s, 0.035 * s, 0.018 * s, art.body, 0);
  }
  ell(context, -0.075 * s, -0.07 * s, 0.022 * s, 0.014 * s, rgba("#ff9fb2", 0.8), 0);
  ell(context, 0.075 * s, -0.07 * s, 0.022 * s, 0.014 * s, rgba("#ff9fb2", 0.8), 0);
  if (art.sleepy || art.gold || scared) {
    for (let index = 0; index < 5; index += 1) {
      const angle = index * 1.3 + time * (reducedMotion ? 0 : 1.5);
      ell(
        context,
        Math.cos(angle) * 0.32 * s,
        0.18 * s + Math.sin(angle) * 0.1 * s,
        0.018 * s,
        0.018 * s,
        art.gold ? "#fff6c4" : rgba("#ffffff", 0.85),
        0,
      );
    }
  }
  context.restore();
  if (warn && !scared) warnMark(context, x, y - lift - 0.5 * s, 0.24);
}

/** Pająk (rozdz. 4.3 i 5.2): okrągły, z ośmioma nóżkami, dużymi oczami i różowymi policzkami; `time` — tupot. */
export function drawSpider(
  context,
  x,
  y,
  { time = 0, flip = false, scared = 0, reducedMotion = false, size = 0.6 } = {},
) {
  const s = size;
  shadow(context, x, y, 0.3 * s, 0.07 * s, 0.25);
  context.save();
  context.translate(x, y - 0.22 * s - scared * 0.2);
  if (flip) context.scale(-1, 1);
  context.globalAlpha *= 1 - scared * 0.7;
  for (const side of [-1, 1]) {
    for (let index = 0; index < 4; index += 1) {
      const step = reducedMotion ? 0 : Math.sin(time * 14 + index * 1.7 + side) * 0.03;
      const hy = (-0.06 + index * 0.05) * s;
      stroke(
        context,
        [
          [side * 0.12 * s, hy],
          [side * (0.3 + index * 0.02) * s, hy - 0.14 * s + step],
          [side * (0.4 + index * 0.03) * s, hy + 0.18 * s + step],
        ],
        INK,
        0.04 * s,
      );
    }
  }
  ell(context, -0.12 * s, 0.02 * s, 0.22 * s, 0.18 * s, "#5b5270", LINE * 0.9);
  ell(context, 0.1 * s, -0.02 * s, 0.17 * s, 0.15 * s, "#6d6480", LINE * 0.9);
  ell(context, -0.18 * s, -0.02 * s, 0.05 * s, 0.03 * s, "rgba(255,255,255,0.35)", 0);
  eye(context, 0.06 * s, -0.05 * s, 0.045 * s, false);
  eye(context, 0.17 * s, -0.05 * s, 0.045 * s, false);
  ell(context, 0.03 * s, 0.05 * s, 0.03 * s, 0.018 * s, rgba("#ff9fb2", 0.9), 0);
  ell(context, 0.2 * s, 0.05 * s, 0.03 * s, 0.018 * s, rgba("#ff9fb2", 0.9), 0);
  context.restore();
}

// Boss — cztery kolory (co 3. pokonanie następny): skrzydła, brzeg, znaki na skrzydłach.
export const BOSS_ART = Object.freeze([
  Object.freeze({
    wing: "#cbbcf3",
    edge: "#9b86e0",
    mark: "moon",
    markColor: "#fff6c4",
    body: "#e9e0f7",
    fur: "#ffffff",
  }),
  Object.freeze({
    wing: "#ffd27a",
    edge: "#ff9d4d",
    mark: "sun",
    markColor: "#fff1a8",
    body: "#ffe9b8",
    fur: "#fffaf2",
  }),
  Object.freeze({
    wing: "rainbow",
    edge: "#9775fa",
    mark: "star",
    markColor: "#ffffff",
    body: "#f3ecff",
    fur: "#ffffff",
  }),
  Object.freeze({
    wing: "#3f4a8a",
    edge: "#232a5c",
    mark: "star",
    markColor: "#fff6c4",
    body: "#5a64a8",
    fur: "#c9d3ff",
  }),
]);

/**
 * Boss Ćma Księżycowa (rozdz. 4.4, makieta C): (x, y) — ziemia pod bossem, `variant` 0–3 (kolor), `phase` 1–3, `charge`
 * (0–1) — świeci przed szarżą, `time` — machanie skrzydłami. Puszysta kryza, korona z czułków, znaki na skrzydłach.
 */
export function drawBossMoth(
  context,
  x,
  y,
  { variant = 0, phase = 1, charge = 0, time = 0, reducedMotion = false, size = 2.4, scared = 0 } = {},
) {
  const art = BOSS_ART[((variant % BOSS_ART.length) + BOSS_ART.length) % BOSS_ART.length];
  const s = size;
  const flap = reducedMotion ? 1 : 0.85 + 0.15 * Math.sin(time * 4);
  const lift = 0.6 * s + (reducedMotion ? 0 : Math.sin(time * 1.6) * 0.06) + scared * 1.5;
  shadow(context, x, y, 0.5 * s, 0.08 * s, 0.25 * (1 - scared));
  context.save();
  context.translate(x, y - lift);
  context.globalAlpha *= 1 - scared * 0.8;
  if (charge > 0 || phase >= 3) {
    const halo = context.createRadialGradient(0, 0, 0, 0, 0, 0.75 * s);
    halo.addColorStop(0, rgba("#fff6c4", 0.35 + 0.4 * charge));
    halo.addColorStop(1, rgba("#fff6c4", 0));
    context.fillStyle = halo;
    context.fillRect(-0.8 * s, -0.8 * s, 1.6 * s, 1.6 * s);
  }
  const wingFill = art.wing === "rainbow" ? rainbowFill(context, 0, 0, 0.5 * s) : art.wing;
  const lw = LINE * 1.3;
  for (const side of [-1, 1]) {
    context.save();
    context.scale(side * flap, 1);
    ell(context, 0.2 * s, 0.13 * s, 0.17 * s, 0.13 * s, art.edge, lw, 0.45);
    ell(context, 0.17 * s, 0.13 * s, 0.11 * s, 0.08 * s, wingFill, lw * 0.6, 0.45);
    ell(context, 0.24 * s, -0.08 * s, 0.26 * s, 0.18 * s, art.edge, lw, -0.4);
    ell(context, 0.22 * s, -0.08 * s, 0.21 * s, 0.14 * s, wingFill, lw * 0.6, -0.4);
    const mx = 0.26 * s;
    const my = -0.1 * s;
    if (art.mark === "moon") {
      context.beginPath();
      context.arc(mx, my, 0.06 * s, 0.6, 5.7);
      context.arc(mx + 0.025 * s, my - 0.008 * s, 0.05 * s, 5.7, 0.6, true);
      context.closePath();
      fillStroke(context, art.markColor, lw * 0.5);
    } else if (art.mark === "sun") {
      star(context, mx, my, 0.065 * s, 8, 0.6, art.markColor, lw * 0.5);
      ell(context, mx, my, 0.035 * s, 0.035 * s, "#ff9d4d", lw * 0.4);
    } else star(context, mx, my, 0.06 * s, 5, 0.45, art.markColor, lw * 0.5);
    for (const [dx, dy] of [
      [0.1, -0.15],
      [0.38, -0.02],
      [0.2, 0.15],
    ])
      star(context, dx * s, dy * s, 0.018 * s, 4, 0.4, "rgba(255,255,255,0.85)", 0);
    context.restore();
  }
  // Tułów i puszysta kryza.
  ell(context, 0, 0.12 * s, 0.09 * s, 0.17 * s, art.body, lw);
  for (const dy of [0.08, 0.16, 0.23])
    stroke(
      context,
      [
        [-0.07 * s, dy * s],
        [0.07 * s, dy * s],
      ],
      shade(art.body, -0.15),
      0.012 * s,
    );
  for (let index = 0; index < 9; index += 1) {
    const angle = Math.PI * (0.15 + (index / 8) * 0.7);
    ell(
      context,
      Math.cos(angle) * 0.1 * s,
      -0.02 * s + Math.sin(angle) * 0.05 * s,
      0.045 * s,
      0.035 * s,
      art.fur,
      LINE * 0.7,
    );
  }
  // Głowa, korona z czułków, oczy (faza 3 — zmarszczone brwi).
  for (const side of [-1, 1]) {
    stroke(
      context,
      [
        [side * 0.03 * s, -0.12 * s],
        [side * 0.1 * s, -0.26 * s],
        [side * 0.18 * s, -0.3 * s],
      ],
      INK,
      0.014 * s,
    );
    for (let index = 1; index <= 3; index += 1)
      stroke(
        context,
        [
          [side * (0.03 + index * 0.04) * s, (-0.14 - index * 0.04) * s],
          [side * (0.05 + index * 0.04) * s, (-0.11 - index * 0.04) * s],
        ],
        INK,
        0.008 * s,
      );
  }
  ell(context, 0, -0.08 * s, 0.1 * s, 0.085 * s, art.body, lw);
  eye(context, -0.042 * s, -0.09 * s, 0.03 * s, false);
  eye(context, 0.042 * s, -0.09 * s, 0.03 * s, false);
  if (phase >= 3)
    for (const side of [-1, 1])
      stroke(
        context,
        [
          [side * 0.07 * s, -0.135 * s],
          [side * 0.02 * s, -0.12 * s],
        ],
        INK,
        0.01 * s,
      );
  ell(context, -0.07 * s, -0.055 * s, 0.018 * s, 0.011 * s, rgba("#ff9fb2", 0.85), 0);
  ell(context, 0.07 * s, -0.055 * s, 0.018 * s, 0.011 * s, rgba("#ff9fb2", 0.85), 0);
  context.restore();
}

/** Obłoczek pyłku bossa (K5): trzy liliowe kłębki z iskierką; (x, y) — środek. */
export function drawDustCloud(context, x, y, { time = 0, reducedMotion = false } = {}) {
  const pulse = reducedMotion ? 1 : 0.9 + 0.1 * Math.sin(time * 8 + x);
  for (const [dx, dy, r] of [
    [-0.12, 0.03, 0.14],
    [0.12, 0.04, 0.13],
    [0, -0.07, 0.16],
  ])
    ell(context, x + dx, y + dy, r * pulse, r * pulse, "rgba(217, 200, 255, 0.85)", LINE * 0.5);
  star(context, x + 0.05, y - 0.05, 0.05, 4, 0.4, "#fff6c4", 0);
}

/** Ostrzeżenie przed szarżą bossa: świecąca strzałka na podłodze od (x0, y0) do (x1, y1). */
export function drawChargeWarning(context, x0, y0, x1, y1, alpha = 1) {
  context.save();
  context.globalAlpha *= alpha;
  context.strokeStyle = "rgba(255, 246, 196, 0.9)";
  context.lineWidth = 0.14;
  context.setLineDash?.([0.25, 0.2]);
  context.beginPath();
  context.moveTo(x0, y0);
  context.lineTo(x1, y1);
  context.stroke();
  context.setLineDash?.([]);
  const angle = Math.atan2(y1 - y0, x1 - x0);
  poly(
    context,
    [
      [x1 + Math.cos(angle) * 0.3, y1 + Math.sin(angle) * 0.3],
      [x1 + Math.cos(angle + 2.4) * 0.3, y1 + Math.sin(angle + 2.4) * 0.3],
      [x1 + Math.cos(angle - 2.4) * 0.3, y1 + Math.sin(angle - 2.4) * 0.3],
    ],
    "rgba(255, 246, 196, 0.95)",
    0,
  );
  context.restore();
}

/** Kret Wiesław — wędrowny kupiec (rozdz. 5.3): aksamitny kret w okularkach, z różowym noskiem i łapkami, obok wózek. */
export function drawMole(context, x, y, { size = 0.8, cart = true, pose = STILL, ground = true } = {}) {
  const s = size;
  if (cart) {
    const cx = x + 0.75 * s;
    shadow(context, cx, y, 0.45 * s, 0.07 * s);
    for (const dx of [-0.28, 0.28]) {
      ell(context, cx + dx * s, y - 0.1 * s, 0.11 * s, 0.11 * s, "#8a5a3b", LINE * 0.8);
      ell(context, cx + dx * s, y - 0.1 * s, 0.03 * s, 0.03 * s, "#f4c542", 0);
    }
    roundRect(context, cx - 0.4 * s, y - 0.48 * s, 0.8 * s, 0.32 * s, 0.05 * s, "#c98d5e");
    for (const dx of [-0.22, 0, 0.22])
      stroke(
        context,
        [
          [cx + dx * s, y - 0.46 * s],
          [cx + dx * s, y - 0.18 * s],
        ],
        shade("#c98d5e", -0.2),
        0.015 * s,
      );
    // Towary: herbatka, latarka, torebka nasion.
    roundRect(context, cx - 0.3 * s, y - 0.7 * s, 0.14 * s, 0.22 * s, 0.04 * s, "#7cc96a", LINE * 0.6);
    roundRect(context, cx - 0.08 * s, y - 0.66 * s, 0.16 * s, 0.18 * s, 0.03 * s, "#f4c542", LINE * 0.6);
    ell(context, cx, y - 0.7 * s, 0.05 * s, 0.03 * s, "#fff6c4", LINE * 0.5);
    roundRect(context, cx + 0.14 * s, y - 0.68 * s, 0.16 * s, 0.2 * s, 0.03 * s, "#ff9fb2", LINE * 0.6);
    stroke(
      context,
      [
        [cx + 0.4 * s, y - 0.4 * s],
        [cx + 0.6 * s, y - 0.55 * s],
      ],
      "#8a5a3b",
      0.03 * s,
    );
  }
  if (ground) shadow(context, x, y, 0.3 * s, 0.07 * s);
  withBreath(context, x, y, pose, () => {
    ell(context, x, y - 0.3 * s, 0.28 * s, 0.3 * s, "#6b5a6e");
    ell(context, x, y - 0.22 * s, 0.17 * s, 0.17 * s, "#8a7a8e", 0);
    // Łapki (prawa macha w pozie `wave`).
    for (const side of [-1, 1]) {
      const up = side > 0 ? pose.wave * 0.14 : 0;
      ell(context, x + side * (0.25 + up * 0.2) * s, y - (0.25 + up) * s, 0.09 * s, 0.07 * s, "#ffb6c8", LINE * 0.7);
    }
    withTilt(context, x, y - 0.48 * s, pose, () => {
      ell(context, x, y - 0.62 * s, 0.22 * s, 0.19 * s, "#6b5a6e");
      ell(context, x, y - 0.55 * s, 0.07 * s, 0.05 * s, "#ff9fb2", LINE * 0.7);
      ell(context, x - 0.02 * s, y - 0.565 * s, 0.02 * s, 0.012 * s, "#ffffff", 0);
      for (const side of [-1, 1]) {
        ell(context, x + side * 0.08 * s, y - 0.68 * s, 0.05 * s, 0.05 * s, "rgba(255,255,255,0.35)", LINE * 0.6);
        ell(context, x + side * 0.08 * s, y - 0.68 * s, 0.017 * s, (pose.blink ? 0.004 : 0.017) * s, INK, 0);
      }
      stroke(
        context,
        [
          [x - 0.03 * s, y - 0.68 * s],
          [x + 0.03 * s, y - 0.68 * s],
        ],
        INK,
        0.012 * s,
      );
    });
  });
}

/** Gołąb pocztowy z listem (wydarzenie): sam gołąb z render/creatures.js, tu tylko koperta w dziobie. */
export function drawLetter(context, x, y, size = 0.22) {
  roundRect(context, x - size / 2, y - size * 0.35, size, size * 0.7, size * 0.08, "#fffaf2", LINE * 0.6);
  poly(
    context,
    [
      [x - size / 2, y - size * 0.35],
      [x, y],
      [x + size / 2, y - size * 0.35],
    ],
    "#fffaf2",
    LINE * 0.5,
  );
  ell(context, x, y - size * 0.02, size * 0.08, size * 0.08, "#e8465a", 0);
}

// ---------- Kuźnia Kozy Bogny (rozdz. 7.2) ----------

/**
 * Fasada Kuźni na ulicy Sowiogrodu: kamienny dół, drewniana góra, komin z dymkiem, szyld z kowadłem, palenisko w oknie
 * i koza Bogna w skórzanym fartuchu (rysuje ją wywołujący — `npcGoat` z render/town.js, fartuch — `forgeApron`).
 * (x, y) — lewy dolny róg, `w` × `h` w kafelkach.
 */
export function drawForge(context, x, y, w = 4, h = 3.2, { time = 0, open = true } = {}) {
  // Dach: szczyt pośrodku, okap 0,2 poza ścianami. Komin stoi na prawej połaci (uwaga właściciela z 2026-12-20:
  // wcześniej wisiał nad dachem i był za wysoko) — dół komina chowa się pod dachem rysowanym na nim, a wierzch jest
  // tuż nad szczytem.
  const apex = [x + w / 2, y - h - 0.2];
  const eave = [x + w + 0.2, y - h * 0.62];
  const roofAt = (px) => apex[1] + ((px - apex[0]) * (eave[1] - apex[1])) / (eave[0] - apex[0]);
  const chimney = { x: x + w * 0.64, w: 0.42, top: apex[1] - 0.05 };
  const base = roofAt(chimney.x + chimney.w) + 0.15;
  roundRect(context, chimney.x, chimney.top, chimney.w, base - chimney.top, 0.04, "#9a8a7c");
  roundRect(context, chimney.x - 0.06, chimney.top - 0.08, chimney.w + 0.12, 0.16, 0.04, "#8a7b6e", LINE * 0.8);
  // Dymek z wierzchu komina, w górę i lekko w prawo — tylko przy rozpalonym palenisku (zamknięta Kuźnia nie dymi).
  if (open) {
    for (let index = 0; index < 3; index += 1) {
      const rise = (time * 0.3 + index / 3) % 1;
      context.globalAlpha = 0.55 * (1 - rise);
      ell(
        context,
        chimney.x + chimney.w / 2 + rise * 0.3,
        chimney.top - 0.2 - rise * 0.9,
        0.14 + rise * 0.12,
        0.11 + rise * 0.08,
        "#e9e4ee",
        0,
      );
      context.globalAlpha = 1;
    }
  }
  poly(context, [[x - 0.2, eave[1]], apex, eave], "#8a5a3b");
  // Ściany: kamień na dole, deski u góry.
  roundRect(context, x, y - h * 0.62, w, h * 0.62, 0.05, "#c4b59f");
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const bx = x + 0.1 + (col * (w - 0.2)) / 5 + (row % 2) * 0.2;
      if (bx + 0.6 > x + w) continue;
      roundRect(context, bx, y - 0.45 - row * 0.5, 0.62, 0.38, 0.08, row % 2 ? "#b4a48d" : "#bcae97", LINE * 0.6);
    }
  }
  // Szyld z kowadłem.
  roundRect(context, x + w / 2 - 0.9, y - h * 0.78, 1.8, 0.5, 0.1, "#3b2f4a", LINE);
  context.fillStyle = "#fff6c4";
  context.font = "700 0.26px Fredoka, system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("Kuźnia", x + w / 2, y - h * 0.78 + 0.25);
  poly(
    context,
    [
      [x + w / 2 - 0.25, y - h * 0.92],
      [x + w / 2 + 0.25, y - h * 0.92],
      [x + w / 2 + 0.18, y - h * 0.85],
      [x + w / 2 + 0.06, y - h * 0.85],
      [x + w / 2 + 0.1, y - h * 0.8],
      [x + w / 2 - 0.1, y - h * 0.8],
      [x + w / 2 - 0.06, y - h * 0.85],
      [x + w / 2 - 0.25, y - h * 0.86],
    ],
    "#8a93a0",
    LINE * 0.6,
  );
  // Palenisko w oknie i drzwi.
  roundRect(context, x + 0.3, y - h * 0.55, 1.1, 0.8, 0.12, "#3a2d48");
  context.save();
  const fire = context.createRadialGradient(x + 0.85, y - h * 0.55 + 0.6, 0, x + 0.85, y - h * 0.55 + 0.5, 0.6);
  fire.addColorStop(0, open ? "#fff1a8" : "#5a4a6a");
  fire.addColorStop(0.5, open ? "#ff9d4d" : "#3a2d48");
  fire.addColorStop(1, "rgba(58,45,72,0)");
  context.fillStyle = fire;
  context.fillRect(x + 0.32, y - h * 0.55 + 0.02, 1.06, 0.76);
  context.restore();
  roundRect(context, x + w - 1.3, y - 1.3, 0.9, 1.3, 0.3, open ? "#5f3d26" : "#3f2a1a");
  ell(context, x + w - 0.55, y - 0.65, 0.05, 0.05, "#f4c542", 0);
  // Kowadło przed kuźnią.
  poly(
    context,
    [
      [x + 1.6, y - 0.32],
      [x + 2.3, y - 0.32],
      [x + 2.15, y - 0.2],
      [x + 2.0, y - 0.2],
      [x + 2.05, y],
      [x + 1.75, y],
      [x + 1.8, y - 0.2],
      [x + 1.6, y - 0.24],
    ],
    "#8a93a0",
    LINE * 0.8,
  );
}

/** Skórzany fartuch Kozy Bogny — rysowany na `npcGoat` (x, y — ziemia pod kozą, jak w render/town.js). */
export function forgeApron(context, x, y) {
  const s = 0.5;
  roundRect(context, x - s * 0.3, y - s * 0.95, s * 0.6, s * 0.7, s * 0.1, "#8a5a3b", LINE * 0.8);
  roundRect(context, x - s * 0.15, y - s * 0.62, s * 0.3, s * 0.18, s * 0.04, "#a8743f", LINE * 0.5);
  stroke(
    context,
    [
      [x - s * 0.3, y - s * 0.95],
      [x - s * 0.2, y - s * 1.15],
    ],
    "#5f3d26",
    0.02,
  );
  stroke(
    context,
    [
      [x + s * 0.3, y - s * 0.95],
      [x + s * 0.2, y - s * 1.15],
    ],
    "#5f3d26",
    0.02,
  );
}

// ---------- Przedsionek (poziom 0) ----------

/** Ognisko w kręgu kamieni (Przedsionek); `time` — migotanie płomieni (bez ruchu — stałe). */
export function drawCampfire(context, cx, cy, { time = 0 } = {}) {
  const flicker = 1 + Math.sin(time * 9) * 0.06;
  context.save();
  const glow = context.createRadialGradient(cx, cy, 0, cx, cy, 1.6);
  glow.addColorStop(0, rgba("#ffb86b", 0.45));
  glow.addColorStop(1, rgba("#ffb86b", 0));
  context.fillStyle = glow;
  context.fillRect(cx - 1.6, cy - 1.6, 3.2, 3.2);
  context.restore();
  for (let index = 0; index < 7; index += 1) {
    const angle = (index / 7) * TAU;
    ell(context, cx + Math.cos(angle) * 0.34, cy + 0.18 + Math.sin(angle) * 0.16, 0.09, 0.06, "#9a8a7c", LINE * 0.6);
  }
  stroke(
    context,
    [
      [cx - 0.25, cy + 0.24],
      [cx + 0.25, cy + 0.1],
    ],
    "#8a5a3b",
    0.08,
  );
  stroke(
    context,
    [
      [cx - 0.25, cy + 0.1],
      [cx + 0.25, cy + 0.24],
    ],
    "#a8743f",
    0.08,
  );
  poly(
    context,
    [
      [cx - 0.2, cy + 0.16],
      [cx - 0.05, cy - 0.34 * flicker],
      [cx + 0.05, cy - 0.05],
      [cx + 0.14, cy - 0.26 * flicker],
      [cx + 0.22, cy + 0.16],
    ],
    "#ff9d4d",
    LINE * 0.7,
  );
  poly(
    context,
    [
      [cx - 0.1, cy + 0.16],
      [cx, cy - 0.14 * flicker],
      [cx + 0.1, cy + 0.16],
    ],
    "#fff1a8",
    0,
  );
}

/** Tablica rekordów kopalni w Przedsionku (deska na dwóch słupkach z gwiazdką). */
export function drawRecordBoard(context, cx, cy) {
  for (const dx of [-0.28, 0.28]) roundRect(context, cx + dx - 0.04, cy - 0.1, 0.08, 0.5, 0.03, "#8a5a3b", LINE * 0.6);
  roundRect(context, cx - 0.4, cy - 0.42, 0.8, 0.44, 0.06, "#c98d5e");
  star(context, cx, cy - 0.2, 0.12, 5, 0.45, "#f4c542", LINE * 0.6);
}

// ---------- Walka (etap K4) ----------

/** Gwiazdka z różdżki w locie: złota gwiazdka ze smugą za sobą (kierunek `dx`, `dy`). */
export function drawStarShot(context, x, y, dx = 1, dy = 0, { look = "rozdzka", spin = 0, tint = 0 } = {}) {
  // Smuga za pociskiem (kolor według broni).
  const trail =
    {
      pyl: "#bff3ff",
      armatka: "#ffd6ec",
      konewka: "#bfe6ff",
      kapec: "#ffe0ef",
      bankownica: "#e8f6ff",
      piana: "#e8f6ff",
      brokat: "#ffd6ec",
      popcorn: "#fff3c4",
      ziarenko: "#fff3c4",
      shuriken: "#c8f5ea",
      strzelba: "#ffffff",
    }[look] || "#fff1a8";
  context.save();
  context.globalAlpha *= 0.55;
  stroke(
    context,
    [
      [x - dx * 0.55, y - dy * 0.55],
      [x, y],
    ],
    trail,
    0.12,
  );
  context.restore();
  if (look === "pyl") {
    // Gwiezdny pył (Sowa-Astronautka): trzy iskierki — błękitna, różowa, złota.
    star(context, x, y, 0.13, 4, 0.35, "#7fe3ff", LINE * 0.6, spin);
    star(context, x - dx * 0.2 + dy * 0.1, y - dy * 0.2 - dx * 0.1, 0.08, 4, 0.35, "#ff9ccf", LINE * 0.5, -spin);
    star(context, x - dx * 0.28 - dy * 0.1, y - dy * 0.28 + dx * 0.1, 0.07, 4, 0.35, "#f4c542", LINE * 0.5, spin);
  } else if (look === "armatka") {
    // Kulka konfetti (Sowa-Piratka): kolorowe paseczki wokół.
    ell(context, x, y, 0.11, 0.11, "#e8465a", LINE * 0.6);
    const colors = ["#f4c542", "#4f8fe8", "#3fae6a", "#9b5de5", "#ff7a9a"];
    colors.forEach((color, index) => {
      const angle = spin + (index * TAU) / colors.length;
      const px = x + Math.cos(angle) * 0.2;
      const py = y + Math.sin(angle) * 0.2;
      context.save();
      context.translate(px, py);
      context.rotate(angle * 2);
      context.fillStyle = color;
      context.fillRect(-0.045, -0.02, 0.09, 0.04);
      context.restore();
    });
  } else if (look === "konewka") {
    // Kropla wody (Sowa-Ogrodniczka-Ninja) lecąca w stronę celu.
    const angle = Math.atan2(dy, dx);
    context.save();
    context.translate(x, y);
    context.rotate(angle - Math.PI / 2);
    context.beginPath();
    context.moveTo(0, 0.17);
    context.quadraticCurveTo(0.12, -0.02, 0, -0.09);
    context.quadraticCurveTo(-0.12, -0.02, 0, 0.17);
    context.closePath();
    fillStroke(context, "#6ec1ff", LINE * 0.6);
    context.restore();
    shine(context, x - 0.03, y - 0.03, 0.025, 0.04, -0.5, 0.8);
  } else if (look === "strzelba") {
    // Zwinięta czysta skarpetka (Sowa z Pustkowia): kłębek z białym paskiem i wystającą końcówką; `tint` — kolor.
    context.save();
    context.translate(x, y);
    context.rotate(spin * 0.6);
    const color = ["#ff9fb2", "#8fd3ff", "#ffe066", "#9be08a", "#c9a7f0"][tint % 5];
    roundRect(context, 0.03, -0.17, 0.14, 0.12, 0.04, color, LINE * 0.6);
    ell(context, 0, 0, 0.14, 0.13, color, LINE * 0.6);
    context.beginPath();
    context.arc(0, 0, 0.075, 0.4, 4.6);
    context.lineWidth = LINE * 0.7;
    context.strokeStyle = "#ffffff";
    context.lineCap = "round";
    context.stroke();
    context.restore();
  } else if (look === "kapec") {
    drawSlipper(context, x, y, 0.3, spin);
  } else if (look === "bankownica" || look === "piana") {
    // Bańka z Różdżki-bańkownicy (i mniejsza bańka piany po pęknięciu): przezroczysta, z tęczowym rantem i połyskiem.
    const radius = look === "piana" ? 0.09 : 0.14;
    ell(context, x, y, radius, radius, rgba("#c8f0ff", 0.55), LINE * 0.5);
    context.beginPath();
    context.arc(x, y, radius * 0.72, 0.2, 1.6);
    context.lineWidth = LINE * 0.4;
    context.strokeStyle = rgba("#ff9ccf", 0.7);
    context.stroke();
    shine(context, x - radius * 0.35, y - radius * 0.35, radius * 0.3, radius * 0.18, -0.6, 0.9);
  } else if (look === "brokat") {
    // Kulka brokatu (Pistolet na brokat): różowa, a dookoła kręcą się złote, fioletowe i białe drobinki.
    ell(context, x, y, 0.1, 0.1, "#ff9fb2", LINE * 0.6);
    shine(context, x - 0.03, y - 0.03, 0.03, 0.02, -0.5, 0.9);
    ["#f4c542", "#b48ce0", "#ffffff", "#7fe3ff"].forEach((color, index) => {
      const angle = spin + (index * TAU) / 4;
      star(context, x + Math.cos(angle) * 0.19, y + Math.sin(angle) * 0.19, 0.05, 4, 0.4, color, LINE * 0.35, angle);
    });
  } else if (look === "popcorn" || look === "ziarenko") {
    // Kula popcornu (Armatka na popcorn): trzy kremowe kłębuszki ze złotym środkiem; ziarenko — mniejsze, z dwóch.
    const size = look === "ziarenko" ? 0.6 : 1;
    const puffs = look === "ziarenko" ? 2 : 3;
    for (let index = 0; index < puffs; index += 1) {
      const angle = spin * 0.5 + (index * TAU) / puffs;
      ell(
        context,
        x + Math.cos(angle) * 0.06 * size,
        y + Math.sin(angle) * 0.06 * size,
        0.08 * size,
        0.075 * size,
        "#fffaf0",
        LINE * 0.45,
      );
    }
    ell(context, x, y, 0.035 * size, 0.035 * size, "#f4c542", 0);
  } else if (look === "shuriken") {
    // Shuriken z liścia Monstery: zielona czteroramienna gwiazdka z dziurkami jak w liściu, kręci się w locie.
    star(context, x, y, 0.18, 4, 0.38, "#3fae6a", LINE * 0.6, spin);
    ell(context, x, y, 0.045, 0.045, "#2f8f5a", LINE * 0.35);
    for (let index = 0; index < 4; index += 1) {
      const angle = spin + Math.PI / 4 + (index * TAU) / 4;
      ell(context, x + Math.cos(angle) * 0.075, y + Math.sin(angle) * 0.075, 0.018, 0.018, "#c8f5ea", 0);
    }
  } else star(context, x, y, 0.16, 5, 0.45, "#f4c542", LINE * 0.7);
}

/**
 * Zamach broni za Dziupaki z bliska (punkt 6.13; `swing` z sim/combat.js, `alpha` 0–1 — gaśnie): Wałek do ciasta —
 * biały łuk zamachu od Sówki przez cel i obłoczki mąki; Sznurek od prania — kremowy sznurek od Sówki do celu (i do
 * drugiej ćmy) z kolorowymi klamerkami.
 */
export function drawSwing(context, swing, alpha = 1) {
  if (!swing) return;
  context.save();
  context.globalAlpha *= Math.max(0, Math.min(1, alpha));
  const ox = swing.ox;
  const oy = swing.oy - 0.2;
  if (swing.look === "walek") {
    const angle = Math.atan2(swing.y - oy, swing.x - ox);
    const radius = Math.max(0.6, Math.hypot(swing.x - ox, swing.y - oy));
    context.beginPath();
    context.arc(ox, oy, radius, angle - 0.8, angle + 0.8);
    context.lineCap = "round";
    context.lineWidth = 0.16;
    context.strokeStyle = rgba(INK, 0.35);
    context.stroke();
    context.lineWidth = 0.1;
    context.strokeStyle = "#fffaf2";
    context.stroke();
    for (const turn of [-0.6, 0, 0.6])
      ell(
        context,
        ox + Math.cos(angle + turn) * (radius + 0.12),
        oy + Math.sin(angle + turn) * (radius + 0.12),
        0.07,
        0.06,
        "#fffaf2",
        LINE * 0.35,
      );
  } else if (swing.look === "sznurek") {
    const rope = (tx, ty) => {
      const mx = (ox + tx) / 2;
      const my = (oy + ty) / 2 + 0.25;
      stroke(
        context,
        [
          [ox, oy],
          [mx, my],
          [tx, ty],
        ],
        INK,
        0.11,
      );
      stroke(
        context,
        [
          [ox, oy],
          [mx, my],
          [tx, ty],
        ],
        "#f5ecd7",
        0.06,
      );
      return [mx, my - 0.12];
    };
    const pins = [rope(swing.x, swing.y)];
    if (swing.x2 !== null && swing.y2 !== null) pins.push(rope(swing.x2, swing.y2));
    pins.forEach(([px, py], index) => {
      context.save();
      context.translate(px, py);
      context.rotate(0.3);
      roundRect(context, -0.035, -0.09, 0.07, 0.16, 0.02, index ? "#7fc8f0" : "#ff9fb2", LINE * 0.4);
      context.restore();
    });
  }
  context.restore();
}

/** Kapeć (rzecz za Wypluffki): różowy, puchaty, z pomponem — w locie kręci się (`spin`). */
export function drawSlipper(context, x, y, size = 0.3, spin = 0) {
  context.save();
  context.translate(x, y);
  context.rotate(spin);
  context.scale(size, size);
  ell(context, 0, 0, 0.5, 0.26, "#ff9ccf", LINE / size);
  ell(context, 0.12, -0.02, 0.3, 0.17, "#ffd6ec", LINE / size);
  ell(context, -0.3, -0.08, 0.13, 0.13, "#fffaf2", LINE / size);
  context.restore();
}

/**
 * Efekty umiejętności klas premium przy Sówce (x, y — środek Sówki): Orbita — pierścień gwiazdek dookoła
 * (`orbit` 0–1), Deszczyk — chmurka nad Sówką i krople (`rain` 0–1).
 */
export function drawOrbit(context, x, y, alpha = 1, time = 0) {
  context.save();
  context.globalAlpha *= Math.max(0, Math.min(1, alpha));
  context.beginPath();
  context.ellipse(x, y, 1.05, 0.55, 0, 0, TAU);
  context.lineWidth = 0.05;
  context.strokeStyle = rgba("#bff3ff", 0.8);
  context.stroke();
  for (let index = 0; index < 6; index += 1) {
    const angle = time * 7 + (index * TAU) / 6;
    star(
      context,
      x + Math.cos(angle) * 1.05,
      y + Math.sin(angle) * 0.55,
      0.12,
      5,
      0.45,
      index % 2 ? "#7fe3ff" : "#f4c542",
      LINE * 0.6,
    );
  }
  context.restore();
}

// Chmurka z deszczykiem nad Sówką (Iskierka „Deszczyk” — przeciwnicy obok zasypiają).
export function drawRainCloud(context, x, y, alpha = 1, time = 0) {
  context.save();
  context.globalAlpha *= Math.max(0, Math.min(1, alpha));
  for (let index = 0; index < 9; index += 1) {
    const px = x + (hash(index, 3, 41) - 0.5) * 1.8;
    const fall = (time * 3.2 + hash(index, 7, 43)) % 1;
    const py = y - 0.75 + fall * 1.3;
    stroke(
      context,
      [
        [px, py],
        [px - 0.03, py + 0.16],
      ],
      "#6ec1ff",
      0.05,
    );
  }
  const cy = y - 1.05;
  ell(context, x - 0.32, cy + 0.05, 0.3, 0.2, "#e9f3ff", LINE * 0.7);
  ell(context, x + 0.3, cy + 0.05, 0.28, 0.19, "#e9f3ff", LINE * 0.7);
  ell(context, x, cy - 0.07, 0.36, 0.26, "#f5f9ff", LINE * 0.7);
  context.restore();
}

/** Wirowanie MAX (Sowa z Pustkowia): piana i skarpetki krążące wokół Sówki jak w bębnie pralki (`alpha` 0–1). */
export function drawWhirl(context, x, y, alpha = 1, time = 0) {
  context.save();
  context.globalAlpha *= Math.max(0, Math.min(1, alpha));
  context.lineCap = "round";
  for (let ring = 0; ring < 3; ring += 1) {
    const radius = 0.62 + ring * 0.42;
    const start = -time * (9 - ring * 2) + ring * 2.1;
    context.beginPath();
    context.ellipse(x, y, radius, radius * 0.62, 0, start, start + 3.6);
    context.lineWidth = 0.17 - ring * 0.03;
    context.strokeStyle = ring % 2 ? "rgba(143,211,255,0.75)" : "rgba(255,255,255,0.85)";
    context.stroke();
  }
  const socks = ["#ff9fb2", "#8fd3ff", "#ffe066", "#9be08a"];
  socks.forEach((color, index) => {
    const angle = -time * 7 + (index * TAU) / socks.length;
    const px = x + Math.cos(angle) * 1.05;
    const py = y + Math.sin(angle) * 0.65;
    ell(context, px, py, 0.13, 0.12, color, LINE * 0.6);
    ell(context, px - 0.24, py + 0.14, 0.06, 0.06, "#ffffff", LINE * 0.4);
  });
  context.restore();
}

/** Gwiazdki krążące nad przeciwnikiem, któremu kręci się w głowie po Wirowaniu MAX. */
export function drawDizzyMark(context, x, y, time = 0) {
  for (let index = 0; index < 3; index += 1) {
    const angle = time * 5 + (index * TAU) / 3;
    const depth = Math.sin(angle);
    star(
      context,
      x - 0.25 + Math.cos(angle) * 0.26,
      y - 0.05 + depth * 0.09,
      0.085 + depth * 0.015,
      5,
      0.45,
      "#ffe066",
      LINE * 0.45,
      angle,
    );
  }
}

/** „Zzz” nad przeciwnikiem uśpionym Deszczykiem. */
export function drawSleepMark(context, x, y, time = 0) {
  context.save();
  const bob = Math.sin(time * 3) * 0.04;
  for (const [dx, dy, size] of [
    [0, 0, 0.13],
    [0.16, -0.18, 0.09],
  ]) {
    const px = x + dx;
    const py = y + dy + bob;
    stroke(
      context,
      [
        [px - size / 2, py - size / 2],
        [px + size / 2, py - size / 2],
        [px - size / 2, py + size / 2],
        [px + size / 2, py + size / 2],
      ],
      "#4f8fe8",
      0.045,
    );
  }
  context.restore();
}

/** Złota iskierka (Nosek do skarbów, nagroda): czteroramienna gwiazdka z poświatą. */
export function warnSparkle(context, x, y, size = 0.2) {
  context.save();
  const glow = context.createRadialGradient(x, y, 0, x, y, size * 2.4);
  glow.addColorStop(0, rgba("#fff6c4", 0.8));
  glow.addColorStop(1, rgba("#fff6c4", 0));
  context.fillStyle = glow;
  context.fillRect(x - size * 2.4, y - size * 2.4, size * 4.8, size * 4.8);
  context.restore();
  star(context, x, y, size, 4, 0.35, "#f4c542", LINE * 0.6);
}
