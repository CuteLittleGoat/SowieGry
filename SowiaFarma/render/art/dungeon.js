// Sowia Farma — grafiki Lochów pod starym zamkiem (Analiza 9, rozdz. 3.7 i 4.8; etap K5b). Ten sam styl naklejek co
// farma, kopalnia, las i grota (render/art/kit.js: ciemny kontur #3b2f4a, pastelowe kolory, białe połyski, oczka
// „cute”): posadzka z płyt i ceglane mury trzech stref (Zamkowe piwnice z pochodniami i kratami, Zbrojownia
// z chorągwiami, Skarbiec z tarczami herbowymi i złotymi monetami na posadzce), przeszkody (gruz, beczka, stary kufer,
// stara zbroja; rudy — rysunki kopalni), dawne monety do zebrania i ikony zamkowych skarbów w plecaku, szkodniki
// „cute” (stonka w paski — celuje i szarżuje, przędziorek z nitką, mączlik — biała muszka, wciornastek z frędzlami na
// skrzydełkach), pajęczynki przędziorka, krople spadzi bossa i boss Królowa Mszyc w koronie i gronostajowym płaszczu
// (cztery kolory; w fazie 3 rozkłada skrzydełka). Wszystko w JEDNOSTKACH KAFELKA; stworzenia: (x, y) — ziemia pod
// stworzeniem, rzeczy na kafelku: (cx, cy) — środek kafelka. Nikt nie ginie — przepędzony szkodnik ucieka.
import {
  INK,
  LINE,
  TAU,
  ell,
  eye,
  fillStroke,
  hash,
  poly,
  rgba,
  roundRect,
  shade,
  shadow,
  shine,
  star,
  stroke,
} from "./kit.js";
import { drawRock } from "./mine.js";

// Kolory stref lochów: płyty posadzki (dwa odcienie i fugi), mur (przód i wierzch, cegły), płomień pochodni,
// chorągiew / tarcza strefy.
export const DUNGEON_ART = Object.freeze({
  piwnice: Object.freeze({
    floor: "#c9b8a3",
    floor2: "#bca992",
    grout: "#9c8a76",
    wall: "#8a6f62",
    top: "#a3877a",
    brick: "#b39283",
    flame: "#ffb347",
    banner: "#c9605a",
  }),
  zbrojownia: Object.freeze({
    floor: "#b9c0ca",
    floor2: "#abb3be",
    grout: "#8b94a1",
    wall: "#5f6a7d",
    top: "#77839a",
    brick: "#8792a7",
    flame: "#ffc94d",
    banner: "#5b8bd9",
  }),
  skarbiec: Object.freeze({
    floor: "#c9b5cb",
    floor2: "#bba7be",
    grout: "#9a869d",
    wall: "#6a4f74",
    top: "#836690",
    brick: "#977aa3",
    flame: "#ffd45e",
    banner: "#d94d7a",
  }),
});
// Wygląd strefy lochów (nieznana — piwnice).
const artOf = (zone) => DUNGEON_ART[zone] || DUNGEON_ART.piwnice;
// Rudy w lochach rysują się jak w kopalni — w kolorze skały najbliższej strefy kopalni.
const STONE_ZONE = Object.freeze({ piwnice: "kamienna", zbrojownia: "lodowa", skarbiec: "krysztalowa" });
const GOLD = "#f4c542";
const WOOD = "#b5774b";
const IRON = "#8f99a8";

// ---------- Posadzka i mury ----------

/** Kafelek posadzki lochów (x, y — lewy górny róg): kamienne płyty z fugami; słoma, gwoździe albo monety strefy. */
export function paintDungeonFloor(context, x, y, zone) {
  const art = artOf(zone);
  context.fillStyle = (x + y) % 2 ? art.floor : art.floor2;
  context.fillRect(x, y, 1.002, 1.002);
  // Płyty: dwie w rzędzie, co drugi rząd przesunięte (fugi jak w murze).
  const offset = y % 2 ? 0.5 : 0;
  stroke(
    context,
    [
      [x, y + 0.5],
      [x + 1, y + 0.5],
    ],
    art.grout,
    0.03,
  );
  for (const dx of [offset, offset + 0.5].map((value) => value % 1))
    if (dx > 0.01)
      stroke(
        context,
        [
          [x + dx, y],
          [x + dx, y + 0.5],
        ],
        art.grout,
        0.03,
      );
  for (const dx of [(offset + 0.25) % 1, (offset + 0.75) % 1])
    stroke(
      context,
      [
        [x + dx, y + 0.5],
        [x + dx, y + 1],
      ],
      art.grout,
      0.03,
    );
  // Połysk na płycie.
  if (hash(x, y, 5) < 0.35) ell(context, x + 0.3, y + 0.2, 0.08, 0.02, rgba("#ffffff", 0.35), 0);
  const deco = hash(x, y, 57);
  if (zone === "piwnice" && deco < 0.16) {
    // Garść słomy.
    for (const [dx, angle] of [
      [0.32, -0.4],
      [0.45, 0.2],
      [0.55, -0.1],
      [0.4, 0.5],
    ])
      stroke(
        context,
        [
          [x + dx - Math.cos(angle) * 0.12, y + 0.72 - Math.sin(angle) * 0.05],
          [x + dx + Math.cos(angle) * 0.12, y + 0.72 + Math.sin(angle) * 0.05],
        ],
        "#e8c96a",
        0.025,
      );
  } else if (zone === "zbrojownia" && deco < 0.12) {
    // Zgubiona podkówka.
    context.beginPath();
    context.arc(x + 0.5, y + 0.66, 0.1, Math.PI * 0.15, Math.PI * 0.85, true);
    context.strokeStyle = IRON;
    context.lineWidth = 0.04;
    context.stroke();
  } else if (zone === "skarbiec" && deco < 0.18) {
    // Złota moneta na posadzce.
    ell(context, x + 0.3 + hash(x, y, 61) * 0.4, y + 0.3 + hash(x, y, 63) * 0.4, 0.06, 0.035, GOLD, LINE * 0.4);
  } else if (zone === "skarbiec" && deco < 0.26)
    star(context, x + 0.3 + hash(x, y, 67) * 0.4, y + 0.3 + hash(x, y, 69) * 0.4, 0.04, 4, 0.4, "#fff6c4", 0);
}

/** Pochodnia na murze (x, y — uchwyt): drewniany kij w żelaznym uchwycie i płomyk z poświatą. */
function torch(context, x, y, flame, { time = 0 } = {}) {
  const glow = context.createRadialGradient(x, y - 0.12, 0, x, y - 0.12, 0.42);
  glow.addColorStop(0, rgba(flame, 0.45));
  glow.addColorStop(1, rgba(flame, 0));
  context.fillStyle = glow;
  context.fillRect(x - 0.42, y - 0.54, 0.84, 0.84);
  roundRect(context, x - 0.035, y - 0.08, 0.07, 0.24, 0.02, WOOD, LINE * 0.5);
  roundRect(context, x - 0.07, y + 0.04, 0.14, 0.04, 0.015, IRON, LINE * 0.4);
  const flicker = Math.sin(time * 9 + x * 3) * 0.015;
  poly(
    context,
    [
      [x - 0.07, y - 0.08],
      [x + flicker, y - 0.3],
      [x + 0.07, y - 0.08],
    ],
    flame,
    LINE * 0.5,
  );
  ell(context, x, y - 0.1, 0.035, 0.05, "#fff6c4", 0);
}

/**
 * Kafelek muru lochów: cegły na wierzchu; gdy pod spodem jest posadzka — przednia ściana z cegieł i ozdoba strefy
 * (pochodnia, okienko z kratą, chorągiew z gwiazdką, tarcza herbowa).
 */
export function paintDungeonWall(
  context,
  x,
  y,
  zone,
  { floorBelow = false, floorAbove = false, floorLeft = false, floorRight = false } = {},
) {
  const art = artOf(zone);
  context.fillStyle = art.top;
  context.fillRect(x, y, 1.002, 1.002);
  // Cegły na wierzchu muru (trzy rzędy, co drugi przesunięty).
  for (let row = 0; row < 3; row += 1) {
    const top = y + row * 0.2 + 0.02;
    const shift = row % 2 ? 0.25 : 0;
    for (let col = -1; col < 2; col += 1) {
      const left = x + col * 0.5 + shift + 0.02;
      const from = Math.max(x, left);
      const to = Math.min(x + 1, left + 0.46);
      if (to - from < 0.06) continue;
      context.fillStyle = shade(art.brick, (hash(x * 3 + col, y * 3 + row, 9) - 0.5) * 0.12);
      context.fillRect(from, top, to - from, 0.16);
    }
  }
  if (floorBelow) {
    context.fillStyle = art.wall;
    context.fillRect(x, y + 0.6, 1.002, 0.402);
    // Cegły przedniej ściany.
    for (const [row, shift] of [
      [0.62, 0],
      [0.8, 0.25],
    ])
      for (let col = -1; col < 2; col += 1) {
        const left = x + col * 0.5 + shift + 0.02;
        const from = Math.max(x, left);
        const to = Math.min(x + 1, left + 0.46);
        if (to - from < 0.06) continue;
        context.fillStyle = shade(art.wall, 0.12 + (hash(x * 5 + col, y, 21) - 0.5) * 0.1);
        context.fillRect(from, y + row, to - from, 0.15);
      }
    context.fillStyle = shade(art.wall, -0.25);
    context.fillRect(x, y + 0.95, 1.002, 0.05);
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
    if (deco < 0.22) torch(context, x + 0.5, y + 0.74, art.flame);
    else if (zone === "piwnice" && deco < 0.36) {
      // Okienko z kratą.
      roundRect(context, x + 0.32, y + 0.64, 0.36, 0.26, 0.04, "#2c2436", LINE * 0.6);
      for (const dx of [0.41, 0.5, 0.59])
        stroke(
          context,
          [
            [x + dx, y + 0.65],
            [x + dx, y + 0.89],
          ],
          IRON,
          0.03,
        );
    } else if (zone === "zbrojownia" && deco < 0.42) {
      // Chorągiew z gwiazdką.
      poly(
        context,
        [
          [x + 0.3, y + 0.6],
          [x + 0.7, y + 0.6],
          [x + 0.7, y + 0.92],
          [x + 0.5, y + 0.84],
          [x + 0.3, y + 0.92],
        ],
        art.banner,
        LINE * 0.6,
      );
      star(context, x + 0.5, y + 0.72, 0.07, 5, 0.45, GOLD, LINE * 0.4);
    } else if (zone === "skarbiec" && deco < 0.42) {
      // Tarcza herbowa.
      crest(context, x + 0.5, y + 0.76, 0.16, art.banner);
    }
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

/** Cały poziom lochów (bez stworzeń): posadzka i mury z `level.tiles` (0 — mur, 1 — posadzka). */
export function paintDungeon(context, level, zone = level.zone?.id) {
  const at = (x, y) => (x < 0 || y < 0 || x >= level.w || y >= level.h ? 0 : level.tiles[y * level.w + x]);
  for (let y = 0; y < level.h; y += 1)
    for (let x = 0; x < level.w; x += 1) {
      if (at(x, y)) paintDungeonFloor(context, x, y, zone);
      else
        paintDungeonWall(context, x, y, zone, {
          floorBelow: at(x, y + 1) === 1,
          floorAbove: at(x, y - 1) === 1,
          floorLeft: at(x - 1, y) === 1,
          floorRight: at(x + 1, y) === 1,
        });
    }
}

// ---------- Skarby zamku ----------

/** Tarcza herbowa (x, y — środek, `r` — pół szerokości): pola w dwóch kolorach i mała sowia gwiazdka. */
function crest(context, x, y, r, color) {
  const path = () => {
    context.beginPath();
    context.moveTo(x - r, y - r * 0.9);
    context.lineTo(x + r, y - r * 0.9);
    context.lineTo(x + r, y + r * 0.1);
    context.quadraticCurveTo(x + r * 0.9, y + r * 0.85, x, y + r * 1.15);
    context.quadraticCurveTo(x - r * 0.9, y + r * 0.85, x - r, y + r * 0.1);
    context.closePath();
  };
  path();
  fillStroke(context, color, LINE * 0.6);
  context.save();
  path();
  context.clip();
  context.fillStyle = "#fbf8ef";
  context.fillRect(x, y - r, r, r * 1.1);
  context.fillRect(x - r, y + r * 0.1, r, r * 1.1);
  context.restore();
  path();
  fillStroke(context, null, LINE * 0.6);
  star(context, x, y + r * 0.05, r * 0.42, 5, 0.45, GOLD, LINE * 0.4);
}

/** Dawna moneta (x, y — środek, `r` — promień): złoty krążek z koroną i obwódką. */
export function drawCoin(context, x, y, r = 0.1) {
  ell(context, x, y, r, r, GOLD, LINE * 0.5);
  ell(context, x, y, r * 0.72, r * 0.72, shade(GOLD, 0.1), LINE * 0.25);
  poly(
    context,
    [
      [x - r * 0.38, y + r * 0.22],
      [x - r * 0.38, y - r * 0.2],
      [x - r * 0.18, y],
      [x, y - r * 0.3],
      [x + r * 0.18, y],
      [x + r * 0.38, y - r * 0.2],
      [x + r * 0.38, y + r * 0.22],
    ],
    shade(GOLD, -0.2),
    0,
  );
  shine(context, x - r * 0.35, y - r * 0.4, r * 0.25, r * 0.12, -0.5, 0.7);
}

/** Srebrny kielich (x, y — dół stopki, `s` — wielkość): czasza z rubinkiem, nóżka i stopka. */
function goblet(context, x, y, s = 1) {
  const silver = "#d6dde6";
  ell(context, x, y - 0.03 * s, 0.13 * s, 0.04 * s, silver, LINE * 0.6);
  roundRect(context, x - 0.025 * s, y - 0.24 * s, 0.05 * s, 0.2 * s, 0.02 * s, silver, LINE * 0.5);
  ell(context, x, y - 0.24 * s, 0.06 * s, 0.025 * s, silver, LINE * 0.4);
  context.beginPath();
  context.moveTo(x - 0.17 * s, y - 0.48 * s);
  context.quadraticCurveTo(x - 0.16 * s, y - 0.26 * s, x, y - 0.25 * s);
  context.quadraticCurveTo(x + 0.16 * s, y - 0.26 * s, x + 0.17 * s, y - 0.48 * s);
  context.closePath();
  fillStroke(context, silver, LINE * 0.6);
  ell(context, x, y - 0.48 * s, 0.17 * s, 0.04 * s, shade(silver, -0.15), LINE * 0.5);
  ell(context, x, y - 0.36 * s, 0.035 * s, 0.035 * s, "#e8465a", LINE * 0.3);
  shine(context, x - 0.1 * s, y - 0.4 * s, 0.025 * s, 0.07 * s, 0, 0.8);
}

/** Moneta do zebrania z posadzki lochów (klucz `zamek:moneta`): dwie dawne monety, jedna na drugiej. */
export function drawDungeonPickup(context, cx, cy) {
  shadow(context, cx, cy + 0.22, 0.18, 0.05);
  ell(context, cx + 0.06, cy + 0.16, 0.13, 0.06, shade(GOLD, -0.2), LINE * 0.5);
  drawCoin(context, cx - 0.03, cy + 0.04, 0.14);
  star(context, cx + 0.13, cy - 0.1, 0.05, 4, 0.4, "#fff6c4", 0);
}

/** Ikona zamkowego skarbu w plecaku (kwadrat 1 × 1) → true, gdy to skarb z lochów (`zamek:*`). */
export function paintDungeonLoot(context, key) {
  const [kind, id] = String(key).split(":");
  if (kind !== "zamek") return false;
  shadow(context, 0.5, 0.88, 0.28, 0.05);
  if (id === "moneta") {
    ell(context, 0.58, 0.74, 0.26, 0.1, shade(GOLD, -0.2), LINE);
    drawCoin(context, 0.45, 0.5, 0.3);
  } else if (id === "kielich") goblet(context, 0.5, 0.88, 1.55);
  else if (id === "herb") crest(context, 0.5, 0.48, 0.3, "#5b8bd9");
  else return false;
  return true;
}

// ---------- Przeszkody ----------

/** Pęknięcia uderzonej przeszkody (jak u kamieni kopalni) — `crack` 0–1. */
function cracks(context, cx, cy, crack) {
  if (crack <= 0) return;
  const lines = [
    [
      [cx - 0.05, cy - 0.22],
      [cx + 0.02, cy - 0.08],
      [cx - 0.06, cy + 0.06],
    ],
    [
      [cx + 0.18, cy - 0.1],
      [cx + 0.08, cy + 0.02],
      [cx + 0.14, cy + 0.16],
    ],
    [
      [cx - 0.2, cy + 0.05],
      [cx - 0.1, cy + 0.1],
    ],
  ];
  lines.slice(0, Math.ceil(crack * 3)).forEach((points) => stroke(context, points, INK, LINE * 0.8));
}

/** Gruz: kupka cegieł i kamyków (zwykła przeszkoda lochów). */
function rubble(context, cx, cy, art) {
  shadow(context, cx, cy + 0.3, 0.36, 0.07);
  for (const [dx, dy, w, h, angle] of [
    [-0.18, 0.12, 0.3, 0.16, -0.2],
    [0.12, 0.14, 0.32, 0.17, 0.15],
    [-0.04, -0.04, 0.3, 0.16, 0.05],
    [0.16, -0.12, 0.2, 0.13, -0.35],
  ]) {
    context.save();
    context.translate(cx + dx, cy + dy);
    context.rotate(angle);
    roundRect(context, -w / 2, -h / 2, w, h, 0.03, art.brick, LINE * 0.8);
    stroke(
      context,
      [
        [-w / 2 + 0.03, -h / 2 + 0.03],
        [w / 2 - 0.05, -h / 2 + 0.03],
      ],
      rgba("#ffffff", 0.45),
      0.02,
    );
    context.restore();
  }
  ell(context, cx - 0.26, cy + 0.24, 0.06, 0.045, "#a9a3ad", LINE * 0.5);
  ell(context, cx + 0.3, cy + 0.22, 0.05, 0.04, "#a9a3ad", LINE * 0.5);
}

/** Beczka: drewniane klepki, dwie żelazne obręcze i wieczko. */
function barrel(context, cx, cy) {
  shadow(context, cx, cy + 0.32, 0.3, 0.07);
  context.beginPath();
  context.moveTo(cx - 0.22, cy - 0.24);
  context.quadraticCurveTo(cx - 0.32, cy + 0.04, cx - 0.22, cy + 0.32);
  context.lineTo(cx + 0.22, cy + 0.32);
  context.quadraticCurveTo(cx + 0.32, cy + 0.04, cx + 0.22, cy - 0.24);
  context.closePath();
  fillStroke(context, WOOD, LINE);
  for (const dx of [-0.11, 0, 0.11])
    stroke(
      context,
      [
        [cx + dx, cy - 0.22],
        [cx + dx * 1.2, cy + 0.04],
        [cx + dx, cy + 0.3],
      ],
      shade(WOOD, -0.2),
      0.018,
    );
  for (const dy of [-0.1, 0.18]) roundRect(context, cx - 0.29, cy + dy - 0.025, 0.58, 0.05, 0.02, IRON, LINE * 0.5);
  ell(context, cx, cy - 0.24, 0.22, 0.07, shade(WOOD, 0.15), LINE * 0.8);
  ell(context, cx, cy - 0.24, 0.15, 0.04, shade(WOOD, -0.1), 0);
  shine(context, cx - 0.16, cy - 0.04, 0.03, 0.1, 0, 0.5);
}

/** Stary kufer: zaokrąglone wieko, żelazne okucia, kłódka i pajęczynka w rogu. */
function trunk(context, cx, cy) {
  const wood = "#8a5a3a";
  shadow(context, cx, cy + 0.3, 0.36, 0.07);
  roundRect(context, cx - 0.34, cy - 0.04, 0.68, 0.34, 0.04, wood, LINE);
  context.beginPath();
  context.moveTo(cx - 0.34, cy - 0.02);
  context.quadraticCurveTo(cx - 0.34, cy - 0.3, cx, cy - 0.3);
  context.quadraticCurveTo(cx + 0.34, cy - 0.3, cx + 0.34, cy - 0.02);
  context.closePath();
  fillStroke(context, shade(wood, 0.12), LINE);
  for (const dx of [-0.22, 0.22]) {
    roundRect(context, cx + dx - 0.035, cy - 0.27, 0.07, 0.57, 0.02, IRON, LINE * 0.5);
    for (const dy of [-0.18, 0.05, 0.22]) ell(context, cx + dx, cy + dy, 0.015, 0.015, shade(IRON, -0.3), 0);
  }
  roundRect(context, cx - 0.07, cy - 0.06, 0.14, 0.14, 0.03, GOLD, LINE * 0.6);
  ell(context, cx, cy + 0.01, 0.02, 0.025, INK, 0);
  shine(context, cx - 0.14, cy - 0.2, 0.08, 0.025, -0.3, 0.45);
  // Pajęczynka w rogu.
  for (const angle of [0, 0.5, 1])
    stroke(
      context,
      [
        [cx + 0.34, cy - 0.04],
        [cx + 0.34 - Math.cos(angle) * 0.14, cy - 0.04 - Math.sin(angle) * 0.14],
      ],
      rgba("#ffffff", 0.7),
      0.012,
    );
}

/** Stara zbroja na stojaku: hełm z przyłbicą i piórkiem, napierśnik, naramienniki, nóżki stojaka. */
function armor(context, cx, cy) {
  shadow(context, cx, cy + 0.34, 0.26, 0.06);
  for (const dx of [-0.08, 0.08])
    stroke(
      context,
      [
        [cx + dx, cy + 0.1],
        [cx + dx * 1.6, cy + 0.34],
      ],
      WOOD,
      0.035,
    );
  // Napierśnik.
  context.beginPath();
  context.moveTo(cx - 0.18, cy - 0.1);
  context.lineTo(cx + 0.18, cy - 0.1);
  context.quadraticCurveTo(cx + 0.2, cy + 0.08, cx, cy + 0.16);
  context.quadraticCurveTo(cx - 0.2, cy + 0.08, cx - 0.18, cy - 0.1);
  context.closePath();
  fillStroke(context, "#c9d3e0", LINE);
  stroke(
    context,
    [
      [cx, cy - 0.08],
      [cx, cy + 0.13],
    ],
    shade("#c9d3e0", -0.2),
    0.02,
  );
  shine(context, cx - 0.09, cy - 0.02, 0.03, 0.07, 0, 0.7);
  for (const side of [-1, 1]) ell(context, cx + side * 0.2, cy - 0.1, 0.08, 0.06, "#b9c3cf", LINE * 0.7);
  // Hełm z przyłbicą.
  ell(context, cx, cy - 0.27, 0.13, 0.13, "#c9d3e0", LINE);
  roundRect(context, cx - 0.1, cy - 0.29, 0.2, 0.05, 0.02, "#2c2436", 0);
  for (const dx of [-0.04, 0.04])
    stroke(
      context,
      [
        [cx + dx, cy - 0.29],
        [cx + dx, cy - 0.24],
      ],
      "#c9d3e0",
      0.015,
    );
  shine(context, cx - 0.06, cy - 0.34, 0.03, 0.02, -0.4, 0.7);
  // Piórko.
  context.save();
  context.translate(cx + 0.04, cy - 0.4);
  context.rotate(0.5);
  ell(context, 0, -0.08, 0.05, 0.11, "#e8465a", LINE * 0.6);
  context.restore();
}

/**
 * Przeszkoda lochów `kind` na kafelku (cx, cy — środek): gruz, beczka, stary kufer, stara zbroja; rudy — jak kamienie
 * kopalni (w kolorze skały strefy). `crack` (0–1) — pęknięcia po uderzeniach.
 */
export function drawDungeonRock(context, cx, cy, kind, { zone = "piwnice", crack = 0 } = {}) {
  const art = artOf(zone);
  if (kind === "gruz") rubble(context, cx, cy, art);
  else if (kind === "beczka") barrel(context, cx, cy);
  else if (kind === "kufer") trunk(context, cx, cy);
  else if (kind === "zbroja") armor(context, cx, cy);
  else {
    drawRock(context, cx, cy, kind, { zone: STONE_ZONE[zone] || "kamienna", crack });
    return;
  }
  cracks(context, cx, cy, crack);
}

// ---------- Szkodniki lochów ----------

// Różowy rumieniec.
function blush(context, x, y, s) {
  ell(context, x, y, 0.025 * s, 0.015 * s, rgba("#ff9fb2", 0.9), 0);
}

/** Wykrzyknik nad szkodnikiem, który zaraz zaatakuje (jak u ciem). */
function warnMark(context, x, y, size = 0.24) {
  ell(context, x, y, size * 0.6, size * 0.6, "#fff6c4", LINE * 0.7);
  roundRect(context, x - size * 0.08, y - size * 0.38, size * 0.16, size * 0.46, size * 0.08, "#e8465a", 0);
  ell(context, x, y + size * 0.26, size * 0.09, size * 0.09, "#e8465a", 0);
}

/** Nóżki owada (trzy pary pod brzuszkiem), przebierają w marszu. */
function legs(context, s, xs, { time, reducedMotion, speed = 10 }) {
  xs.forEach((dx, index) => {
    const step = reducedMotion ? 0 : Math.sin(time * speed + index * 2) * 0.02 * s;
    stroke(
      context,
      [
        [dx * s, -0.06 * s],
        [(dx - 0.04) * s + step, 0],
      ],
      INK,
      0.015 * s + 0.005,
    );
  });
}

/** Stonka: kopułka w kremowo-czarne paski, pomarańczowa główka w kropki, oczka i czułki. */
function beetle(context, s, { time, reducedMotion }) {
  legs(context, s, [-0.16, -0.02, 0.12], { time, reducedMotion });
  // Pokrywy w paski.
  context.save();
  ell(context, -0.04 * s, -0.2 * s, 0.24 * s, 0.18 * s, "#fff1c4", LINE * 0.9);
  context.beginPath();
  context.ellipse(-0.04 * s, -0.2 * s, 0.24 * s, 0.18 * s, 0, 0, TAU);
  context.clip();
  for (const dy of [-0.3, -0.22, -0.14, -0.06])
    stroke(
      context,
      [
        [-0.3 * s, (dy - 0.02) * s],
        [-0.04 * s, (dy + 0.01) * s],
        [0.22 * s, (dy - 0.02) * s],
      ],
      INK,
      0.03 * s,
    );
  context.restore();
  shine(context, -0.12 * s, -0.3 * s, 0.07 * s, 0.025 * s, -0.2, 0.6);
  // Główka z kropkami.
  ell(context, 0.22 * s, -0.17 * s, 0.11 * s, 0.1 * s, "#ff9d4d", LINE * 0.8);
  for (const [dx, dy] of [
    [0.19, -0.24],
    [0.26, -0.23],
  ])
    ell(context, dx * s, dy * s, 0.015 * s, 0.015 * s, INK, 0);
  eye(context, 0.2 * s, -0.16 * s, 0.025 * s, false);
  eye(context, 0.27 * s, -0.16 * s, 0.025 * s, false);
  blush(context, 0.29 * s, -0.11 * s, s);
  for (const side of [-1, 1])
    stroke(
      context,
      [
        [0.27 * s, -0.25 * s],
        [(0.34 + side * 0.03) * s, -0.36 * s],
      ],
      INK,
      0.012 * s + 0.004,
    );
}

/** Przędziorek: malutki czerwony pajączek (osiem krótkich nóżek), oczka i nitka pajęczyny do sufitu. */
function mite(context, s, { time, reducedMotion }) {
  stroke(
    context,
    [
      [0, -0.3 * s],
      [0, -0.9 * s],
    ],
    rgba("#ffffff", 0.75),
    0.012,
  );
  for (const side of [-1, 1])
    for (const [index, angle] of [0.3, 0.7, 1.1, 1.5].entries()) {
      const step = reducedMotion ? 0 : Math.sin(time * 12 + index * 1.7) * 0.02 * s;
      const a = side > 0 ? -angle + 0.6 : Math.PI + angle - 0.6;
      stroke(
        context,
        [
          [Math.cos(a) * 0.1 * s, -0.16 * s],
          [Math.cos(a) * 0.22 * s + step, -0.16 * s + Math.abs(Math.sin(a)) * 0.1 * s + 0.06 * s],
        ],
        INK,
        0.012 * s + 0.004,
      );
    }
  ell(context, 0, -0.18 * s, 0.15 * s, 0.13 * s, "#e8604a", LINE * 0.8);
  shine(context, -0.05 * s, -0.25 * s, 0.05 * s, 0.025 * s, -0.3, 0.6);
  eye(context, -0.04 * s, -0.19 * s, 0.03 * s, false);
  eye(context, 0.05 * s, -0.19 * s, 0.03 * s, false);
  blush(context, 0.09 * s, -0.12 * s, s);
  blush(context, -0.08 * s, -0.12 * s, s);
}

/** Mączlik: biała muszka z pudrowymi skrzydełkami, żółtawym ciałkiem i oczkami. */
function whitefly(context, s, { time, reducedMotion }) {
  const flap = reducedMotion ? 0.4 : Math.abs(Math.sin(time * 16));
  for (const side of [-1, 1]) {
    context.save();
    context.translate(side * 0.02 * s, -0.22 * s);
    context.rotate(side * (0.5 + flap * 0.5));
    ell(context, side * 0.12 * s, -0.04 * s, 0.13 * s, 0.08 * s, "#fbf8ef", LINE * 0.6);
    ell(context, side * 0.1 * s, -0.05 * s, 0.05 * s, 0.025 * s, "#ffffff", 0);
    context.restore();
  }
  ell(context, 0, -0.18 * s, 0.06 * s, 0.11 * s, "#fff07a", LINE * 0.7);
  ell(context, 0, -0.3 * s, 0.06 * s, 0.055 * s, "#fff07a", LINE * 0.7);
  eye(context, -0.025 * s, -0.31 * s, 0.02 * s, false);
  eye(context, 0.025 * s, -0.31 * s, 0.02 * s, false);
}

/** Wciornastek: smukły bursztynowy owad z frędzlowanymi skrzydełkami na grzbiecie, oczka i czułki. */
function thrips(context, s, { time, reducedMotion }) {
  legs(context, s, [-0.12, 0, 0.1], { time, reducedMotion, speed: 18 });
  ell(context, -0.04 * s, -0.12 * s, 0.26 * s, 0.07 * s, "#c98d3a", LINE * 0.8);
  for (const dx of [-0.2, -0.12, -0.04])
    stroke(
      context,
      [
        [dx * s, -0.18 * s],
        [dx * s, -0.06 * s],
      ],
      shade("#c98d3a", -0.25),
      0.012 * s + 0.003,
    );
  // Skrzydełka z frędzlami.
  for (const lift of [0, 0.04]) {
    stroke(
      context,
      [
        [0.02 * s, (-0.18 - lift) * s],
        [-0.3 * s, (-0.22 - lift) * s],
      ],
      "#fbf8ef",
      0.03 * s,
    );
    for (let index = 0; index < 6; index += 1) {
      const fx = (0 - index * 0.055) * s;
      stroke(
        context,
        [
          [fx, (-0.19 - lift - index * 0.007) * s],
          [fx - 0.02 * s, (-0.25 - lift - index * 0.007) * s],
        ],
        rgba("#fbf8ef", 0.85),
        0.008 * s + 0.003,
      );
    }
  }
  ell(context, 0.21 * s, -0.13 * s, 0.07 * s, 0.06 * s, "#d99a4a", LINE * 0.7);
  eye(context, 0.22 * s, -0.14 * s, 0.022 * s, false);
  blush(context, 0.25 * s, -0.1 * s, s);
  stroke(
    context,
    [
      [0.25 * s, -0.17 * s],
      [0.34 * s, -0.27 * s],
    ],
    INK,
    0.01 * s + 0.004,
  );
}

const PEST_SIZE = Object.freeze({ stonka: 0.8, przedziorek: 0.72, maczlik: 0.8, wciornastek: 0.82 });
/** Szkodniki rysowane przez `drawDungeonPest`. */
export const DUNGEON_PESTS = Object.freeze(Object.keys(PEST_SIZE));

/**
 * Szkodnik lochów `kind` (stonka, przedziorek, maczlik, wciornastek): (x, y) — ziemia pod nim. `warn` — zaraz
 * zaatakuje (świeci, wykrzyknik), `aim` — stonka celuje (świeci mocniej), `dash` — biegnie (smugi za nią), `flip` —
 * patrzy w lewo, `scared` (0–1) — przepędzony: stonka przewraca się na grzbiet, przędziorek wspina się po nitce,
 * mączlik odlatuje, wciornastek ucieka w bok — i blednie.
 */
export function drawDungeonPest(
  context,
  x,
  y,
  kind,
  { time = 0, warn = false, aim = false, dash = false, flip = false, scared = 0, reducedMotion = false, size } = {},
) {
  const s = size ?? PEST_SIZE[kind] ?? 0.7;
  const flying = kind === "maczlik";
  const lift = flying ? 0.2 * s + (reducedMotion ? 0 : Math.sin(time * 5) * 0.04) : 0;
  if (!scared) shadow(context, x, y, 0.28 * s, 0.07 * s, flying ? 0.14 : 0.22);
  context.save();
  const away =
    kind === "maczlik" ? [0, -scared * 0.9] : kind === "przedziorek" ? [0, -scared * 0.6] : [scared * 0.5, 0];
  context.translate(x + (kind === "wciornastek" ? away[0] : 0), y - lift + away[1]);
  if (flip) context.scale(-1, 1);
  context.globalAlpha *= 1 - scared * 0.8;
  if (kind === "stonka" && scared > 0) {
    context.translate(0, -0.2 * s);
    context.rotate(Math.PI * Math.min(1, scared * 2));
    context.translate(0, 0.2 * s);
  }
  if (warn || aim) {
    const halo = context.createRadialGradient(0, -0.2 * s, 0, 0, -0.2 * s, 0.6 * s);
    halo.addColorStop(0, rgba("#fff6c4", aim ? 0.9 : 0.75));
    halo.addColorStop(1, rgba("#fff6c4", 0));
    context.fillStyle = halo;
    context.fillRect(-0.6 * s, -0.8 * s, 1.2 * s, 1.2 * s);
  }
  if (dash)
    for (const dy of [-0.26, -0.16, -0.06])
      stroke(
        context,
        [
          [-0.32 * s, dy * s],
          [-0.55 * s, dy * s],
        ],
        rgba("#ffffff", 0.8),
        0.02 * s + 0.004,
      );
  if (kind === "stonka") beetle(context, s, { time, reducedMotion });
  else if (kind === "przedziorek") mite(context, s, { time, reducedMotion });
  else if (kind === "maczlik") whitefly(context, s, { time, reducedMotion });
  else thrips(context, s, { time, reducedMotion });
  context.restore();
  if ((warn || aim) && !scared) warnMark(context, x, y - lift - 0.55 * s - 0.25);
}

/** Pajęczynka przędziorka na posadzce (spowalnia Sówkę): spłaszczona sieć z nitek; `life` 0–1 — blednie. */
export function drawWebSpot(context, x, y, life = 1) {
  context.save();
  context.globalAlpha *= Math.max(0, Math.min(1, life)) * 0.85;
  const color = rgba("#ffffff", 0.85);
  for (let index = 0; index < 6; index += 1) {
    const angle = (index / 6) * TAU;
    stroke(
      context,
      [
        [x, y],
        [x + Math.cos(angle) * 0.3, y + Math.sin(angle) * 0.13],
      ],
      color,
      0.012,
    );
  }
  for (const r of [0.1, 0.2, 0.28]) {
    context.beginPath();
    context.ellipse(x, y, r, r * 0.43, 0, 0, TAU);
    context.strokeStyle = color;
    context.lineWidth = 0.01;
    context.stroke();
  }
  context.restore();
}

/** Kropla spadzi rzucona przez Królową Mszyc (zamiast pyłku): lepka bursztynowa kropla z połyskiem; (x, y) — środek. */
export function drawHoneyShot(context, x, y, { time = 0, reducedMotion = false } = {}) {
  const wobble = reducedMotion ? 0 : Math.sin(time * 8 + x) * 0.02;
  context.beginPath();
  context.moveTo(x, y - 0.17);
  context.quadraticCurveTo(x + 0.14 + wobble, y + 0.02, x, y + 0.13);
  context.quadraticCurveTo(x - 0.14 - wobble, y + 0.02, x, y - 0.17);
  context.closePath();
  fillStroke(context, "#f4b942", LINE * 0.8);
  shine(context, x - 0.04, y - 0.01, 0.025, 0.05, 0, 0.85);
  if (!reducedMotion)
    for (const index of [0, 1]) {
      const angle = time * 3 + index * 3.1;
      ell(context, x + Math.cos(angle) * 0.2, y + Math.sin(angle) * 0.14, 0.025, 0.025, "#f4b942", 0);
    }
}

// ---------- Boss: Królowa Mszyc ----------

// Cztery kolory (co 3. pokonanie następny): ciałko, brzuch (jaśniejszy), oczka-rurki na grzbiecie, płaszcz (lamówka).
export const APHID_QUEEN_ART = Object.freeze([
  Object.freeze({ body: "#9ad86a", belly: "#c8ef9f", tube: "#6fae45", trim: "#e8465a" }),
  Object.freeze({ body: "#ff9fb2", belly: "#ffd0da", tube: "#e8708a", trim: "#8f5bd9" }),
  Object.freeze({ body: "#b79cff", belly: "#dccfff", tube: "#8c6fe0", trim: "#f4c542" }),
  Object.freeze({ body: "#f4c542", belly: "#fff1a8", tube: "#d9a520", trim: "#5b8bd9" }),
]);

/**
 * Boss Królowa Mszyc (rozdz. 3.7): (x, y) — ziemia pod bossem, `variant` 0–3 (kolor), `phase` 1–3 (od fazy 2
 * marszczy brewki, w fazie 3 rozkłada przezroczyste skrzydełka i unosi się), `charge` (0–1) — świeci przed szarżą,
 * `scared` (0–1) — pokonana: odfruwa w górę i blednie. Pulchna mszyca w złotej koronie i gronostajowym płaszczyku.
 */
export function drawAphidQueen(
  context,
  x,
  y,
  { variant = 0, phase = 1, charge = 0, time = 0, reducedMotion = false, size = 2.4, scared = 0 } = {},
) {
  const art = APHID_QUEEN_ART[((variant % APHID_QUEEN_ART.length) + APHID_QUEEN_ART.length) % APHID_QUEEN_ART.length];
  const s = size;
  const winged = phase >= 3;
  const hover = winged && !reducedMotion ? 0.06 * s + Math.sin(time * 6) * 0.02 * s : winged ? 0.06 * s : 0;
  shadow(context, x, y, 0.42 * s, 0.09 * s, 0.25 * (1 - scared));
  context.save();
  context.translate(x, y - hover - scared * 0.7 * s);
  context.globalAlpha *= 1 - scared * 0.8;
  if (charge > 0) {
    const halo = context.createRadialGradient(0, -0.25 * s, 0, 0, -0.25 * s, 0.75 * s);
    halo.addColorStop(0, rgba("#fff6c4", 0.25 + 0.5 * charge));
    halo.addColorStop(1, rgba("#fff6c4", 0));
    context.fillStyle = halo;
    context.fillRect(-0.8 * s, -1 * s, 1.6 * s, 1.6 * s);
  }
  const lw = LINE * 1.3;
  if (winged) {
    // Przezroczyste skrzydełka z żyłkami (machają).
    const flap = reducedMotion ? 0.3 : Math.abs(Math.sin(time * 10)) * 0.4;
    for (const side of [-1, 1]) {
      context.save();
      context.translate(-0.08 * s, -0.34 * s);
      context.rotate(-0.6 - side * 0.25 - flap * side * 0.3);
      ell(context, 0, -0.22 * s, 0.11 * s, 0.26 * s, rgba("#e6f4ff", 0.7), lw * 0.6);
      stroke(
        context,
        [
          [0, -0.02 * s],
          [0, -0.42 * s],
        ],
        rgba("#8fc3ff", 0.8),
        0.008 * s,
      );
      context.restore();
    }
  }
  // Nóżki.
  for (const dx of [-0.2, -0.05, 0.1]) {
    const step = reducedMotion || winged ? 0 : Math.sin(time * 6 + dx * 20) * 0.02 * s;
    stroke(
      context,
      [
        [dx * s, -0.06 * s],
        [(dx - 0.05) * s + step, 0],
      ],
      INK,
      0.014 * s,
    );
  }
  // Pulchne ciałko (gruszka) z jaśniejszym brzuszkiem.
  context.beginPath();
  context.moveTo(0.18 * s, -0.36 * s);
  context.quadraticCurveTo(-0.05 * s, -0.42 * s, -0.3 * s, -0.24 * s);
  context.quadraticCurveTo(-0.4 * s, -0.08 * s, -0.22 * s, -0.04 * s);
  context.quadraticCurveTo(0.05 * s, 0, 0.2 * s, -0.1 * s);
  context.closePath();
  fillStroke(context, art.body, lw);
  ell(context, -0.06 * s, -0.1 * s, 0.17 * s, 0.06 * s, art.belly, 0);
  // Rurki (syfony) na grzbiecie.
  for (const [dx, angle] of [
    [-0.24, -2.2],
    [-0.16, -2],
  ]) {
    context.save();
    context.translate(dx * s, -0.3 * s);
    context.rotate(angle);
    roundRect(context, 0, -0.025 * s, 0.12 * s, 0.05 * s, 0.025 * s, art.tube, lw * 0.6);
    context.restore();
  }
  // Gronostajowy płaszczyk na grzbiecie (biały z czarnymi ogonkami, kolorowa lamówka).
  context.beginPath();
  context.moveTo(0.1 * s, -0.4 * s);
  context.quadraticCurveTo(-0.12 * s, -0.46 * s, -0.28 * s, -0.3 * s);
  context.quadraticCurveTo(-0.12 * s, -0.22 * s, 0.1 * s, -0.28 * s);
  context.closePath();
  fillStroke(context, "#fbf8ef", lw * 0.8);
  stroke(
    context,
    [
      [-0.28 * s, -0.3 * s],
      [-0.12 * s, -0.23 * s],
      [0.1 * s, -0.28 * s],
    ],
    art.trim,
    0.025 * s,
  );
  for (const [dx, dy] of [
    [-0.15, -0.36],
    [-0.04, -0.38],
    [0.04, -0.33],
    [-0.2, -0.31],
  ])
    poly(
      context,
      [
        [(dx - 0.012) * s, (dy - 0.01) * s],
        [(dx + 0.012) * s, (dy - 0.01) * s],
        [dx * s, (dy + 0.025) * s],
      ],
      INK,
      0,
    );
  shine(context, 0.02 * s, -0.2 * s, 0.05 * s, 0.02 * s, -0.2, 0.5);
  // Główka z oczkami i czułkami.
  const hx = 0.25 * s;
  const hy = -0.3 * s;
  ell(context, hx, hy, 0.12 * s, 0.11 * s, art.body, lw);
  eye(context, hx - 0.03 * s, hy, 0.03 * s, false);
  eye(context, hx + 0.05 * s, hy, 0.028 * s, false);
  blush(context, hx + 0.08 * s, hy + 0.06 * s, s);
  blush(context, hx - 0.06 * s, hy + 0.06 * s, s);
  if (phase >= 2)
    for (const side of [-1, 1])
      stroke(
        context,
        [
          [hx + 0.01 * s + side * 0.05 * s, hy - 0.06 * s],
          [hx + 0.01 * s + side * 0.015 * s, hy - 0.045 * s],
        ],
        INK,
        0.01 * s,
      );
  for (const side of [-1, 1])
    stroke(
      context,
      [
        [hx + 0.04 * s, hy - 0.08 * s],
        [hx + (0.16 + side * 0.07) * s, hy - 0.3 * s],
        [hx + (0.22 + side * 0.08) * s, hy - 0.34 * s],
      ],
      INK,
      0.01 * s,
    );
  // Złota korona z klejnotami.
  const cy = hy - 0.1 * s;
  poly(
    context,
    [
      [hx - 0.09 * s, cy + 0.02 * s],
      [hx - 0.1 * s, cy - 0.08 * s],
      [hx - 0.05 * s, cy - 0.03 * s],
      [hx, cy - 0.11 * s],
      [hx + 0.05 * s, cy - 0.03 * s],
      [hx + 0.1 * s, cy - 0.08 * s],
      [hx + 0.09 * s, cy + 0.02 * s],
    ],
    GOLD,
    lw * 0.6,
  );
  ell(context, hx, cy - 0.02 * s, 0.018 * s, 0.018 * s, art.trim, 0);
  for (const dx of [-0.1, 0, 0.1])
    ell(context, hx + dx * s, cy - (dx ? 0.08 : 0.11) * s, 0.012 * s, 0.012 * s, "#fff", 0);
  context.restore();
}
