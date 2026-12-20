// Sowia Farma — grafiki Górskiej Groty (Analiza 9, rozdz. 3.7 i 4.8; etap K5b). Ten sam styl naklejek co farma,
// kopalnia i las (render/art/kit.js: ciemny kontur #3b2f4a, pastelowe kolory, białe połyski, oczka „cute”): podłoga
// i ściany trzech stref (Skalne półki z mchem, Grota wodospadów z kałużami i strużkami wody, Sala stalaktytów
// z soplami i kryształkami), kamienie (rysunki kopalni w kolorze skały strefy) i skałki z górskimi ziołami (szarotka,
// arnika, macierzanka), zioła do zebrania i ich ikony w plecaku, szkodniki „cute” (turkuć podjadek — pod ziemią tylko
// kopczyk, opuchlak, chrabąszcz majowy), grudki ziemi bossa i boss Turkuć Olbrzym w kasku górnika (cztery kolory;
// w fazie 3 ryje). Wszystko w JEDNOSTKACH KAFELKA; stworzenia: (x, y) — ziemia pod stworzeniem, rzeczy na kafelku:
// (cx, cy) — środek kafelka. Nikt nie ginie — przepędzony szkodnik zakopuje się / przewraca / odlatuje.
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
import { drawRock } from "./mine.js";

// Kolory stref groty: podłoga (dwa odcienie), ściana (przód), wierzch ściany, mech, akcent (woda, kryształki).
export const GROTTO_ART = Object.freeze({
  polki: Object.freeze({
    floor: "#b9b3a6",
    floor2: "#aca597",
    wall: "#5d6470",
    top: "#78808c",
    moss: "#7cc96a",
    accent: "#8fc3ff",
  }),
  wodospady: Object.freeze({
    floor: "#a3c2c4",
    floor2: "#97b6b8",
    wall: "#3f5f6e",
    top: "#557888",
    moss: "#6fcf9a",
    accent: "#7fd8ff",
  }),
  stalaktyty: Object.freeze({
    floor: "#c2a99a",
    floor2: "#b59c8d",
    wall: "#5a4258",
    top: "#72566f",
    moss: "#a8d08a",
    accent: "#d9c9ff",
  }),
});
// Wygląd strefy groty (nieznana — półki).
const artOf = (zone) => GROTTO_ART[zone] || GROTTO_ART.polki;
// Kamienie i kryształy groty rysują się jak w kopalni — w kolorze skały najbliższej strefy kopalni.
const STONE_ZONE = Object.freeze({ polki: "kamienna", wodospady: "lodowa", stalaktyty: "krysztalowa" });

// ---------- Podłoga i ściany ----------

/** Kafelek podłogi groty (x, y — lewy górny róg): szachownica, kamyki; mech, kałuże albo stalagmity strefy. */
export function paintGrottoFloor(context, x, y, zone) {
  const art = artOf(zone);
  context.fillStyle = (x + y) % 2 ? art.floor : art.floor2;
  context.fillRect(x, y, 1.002, 1.002);
  const pebbles = Math.floor(hash(x, y, 7) * 3);
  for (let index = 0; index < pebbles; index += 1) {
    const px = x + 0.15 + hash(x, y, 11 + index) * 0.7;
    const py = y + 0.15 + hash(x, y, 21 + index) * 0.7;
    ell(context, px, py, 0.05 + hash(x, y, 31 + index) * 0.04, 0.035, shade(art.floor, -0.18), 0);
    ell(context, px - 0.01, py - 0.01, 0.02, 0.012, shade(art.floor, 0.25), 0);
  }
  const deco = hash(x, y, 57);
  if (zone === "polki" && deco < 0.2) {
    // Kępka mchu.
    for (const [dx, dy, r] of [
      [0.3, 0.7, 0.09],
      [0.42, 0.66, 0.11],
      [0.55, 0.72, 0.08],
    ])
      ell(context, x + dx, y + dy, r, r * 0.6, art.moss, 0);
    ell(context, x + 0.4, y + 0.63, 0.05, 0.025, shade(art.moss, 0.3), 0);
  } else if (zone === "wodospady" && deco < 0.18) {
    // Kałuża z połyskiem.
    ell(context, x + 0.5, y + 0.55, 0.3, 0.13, rgba(art.accent, 0.75), 0);
    ell(context, x + 0.42, y + 0.51, 0.1, 0.03, "rgba(255,255,255,0.8)", 0);
  } else if (zone === "stalaktyty" && deco < 0.12) {
    // Mały stalagmit.
    poly(
      context,
      [
        [x + 0.38, y + 0.78],
        [x + 0.5, y + 0.4],
        [x + 0.62, y + 0.78],
      ],
      shade(art.floor, -0.12),
      LINE * 0.6,
    );
    shine(context, x + 0.47, y + 0.58, 0.02, 0.08, 0, 0.6);
  } else if (zone === "stalaktyty" && deco < 0.25)
    star(context, x + 0.3 + hash(x, y, 61) * 0.4, y + 0.3 + hash(x, y, 63) * 0.4, 0.04, 4, 0.4, art.accent, 0);
}

/**
 * Kafelek ściany groty: skała z półkami (poziome warstwy na wierzchu); gdy pod spodem jest podłoga — przednia ściana
 * z kępkami mchu na krawędzi i ozdobą strefy (kryształek, strużka wody z pianką, sople-stalaktyty).
 */
export function paintGrottoWall(
  context,
  x,
  y,
  zone,
  { floorBelow = false, floorAbove = false, floorLeft = false, floorRight = false } = {},
) {
  const art = artOf(zone);
  context.fillStyle = art.top;
  context.fillRect(x, y, 1.002, 1.002);
  // Warstwy skały (półki).
  const layer = 0.25 + hash(x, y, 3) * 0.3;
  stroke(
    context,
    [
      [x, y + layer],
      [x + 0.35, y + layer + 0.04],
      [x + 0.7, y + layer - 0.02],
      [x + 1, y + layer + 0.02],
    ],
    shade(art.top, -0.18),
    0.025,
  );
  if (hash(x, y, 5) < 0.3) ell(context, x + 0.3 + hash(x, y, 9) * 0.4, y + 0.15, 0.08, 0.04, art.moss, 0);
  if (floorBelow) {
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
    // Mech zwisający z krawędzi.
    if (hash(x, y, 17) < 0.55)
      for (const dx of [0.15, 0.32, 0.5]) {
        const px = x + dx + hash(x, y, 19) * 0.3;
        ell(context, px, y + 0.62, 0.07, 0.045, art.moss, LINE * 0.5);
      }
    const deco = hash(x, y, 13);
    if (zone === "wodospady" && deco < 0.3) {
      // Strużka wody (wodospadzik) z pianką u stóp.
      roundRect(context, x + 0.4, y + 0.6, 0.2, 0.38, 0.06, rgba(art.accent, 0.85), LINE * 0.5);
      for (const dy of [0.7, 0.8, 0.9])
        stroke(
          context,
          [
            [x + 0.46, y + dy],
            [x + 0.48, y + dy + 0.05],
          ],
          "rgba(255,255,255,0.85)",
          0.02,
        );
      for (const dx of [0.38, 0.5, 0.62]) ell(context, x + dx, y + 0.97, 0.06, 0.035, "#ffffff", 0);
    } else if (zone === "stalaktyty" && deco < 0.5) {
      for (const [dx, length] of [
        [0.22, 0.2],
        [0.48, 0.3],
        [0.74, 0.16],
      ])
        poly(
          context,
          [
            [x + dx - 0.06, y + 0.6],
            [x + dx + 0.06, y + 0.6],
            [x + dx, y + 0.6 + length],
          ],
          shade(art.wall, 0.35),
          LINE * 0.6,
        );
    } else if (zone === "stalaktyty" && deco < 0.65)
      star(context, x + 0.5, y + 0.78, 0.07, 5, 0.45, art.accent, LINE * 0.6);
    else if (zone === "polki" && deco < 0.25)
      poly(
        context,
        [
          [x + 0.42, y + 0.9],
          [x + 0.48, y + 0.7],
          [x + 0.55, y + 0.9],
        ],
        art.accent,
        LINE * 0.6,
      );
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

/** Cały poziom groty (bez stworzeń): podłoga i ściany z `level.tiles` (0 — ściana, 1 — podłoga). */
export function paintGrotto(context, level, zone = level.zone?.id) {
  const at = (x, y) => (x < 0 || y < 0 || x >= level.w || y >= level.h ? 0 : level.tiles[y * level.w + x]);
  for (let y = 0; y < level.h; y += 1)
    for (let x = 0; x < level.w; x += 1) {
      if (at(x, y)) paintGrottoFloor(context, x, y, zone);
      else
        paintGrottoWall(context, x, y, zone, {
          floorBelow: at(x, y + 1) === 1,
          floorAbove: at(x, y - 1) === 1,
          floorLeft: at(x - 1, y) === 1,
          floorRight: at(x + 1, y) === 1,
        });
    }
}

// ---------- Górskie zioła ----------

/** Szarotka: białe, filcowe płatki-gwiazdka z żółtym środkiem i szarozielone listki; (x, y) — dół łodyżki. */
function edelweiss(context, x, y, s) {
  stroke(
    context,
    [
      [x, y],
      [x, y - 0.3 * s],
    ],
    "#8fa38a",
    0.03 * s + 0.01,
  );
  leaf(context, x - 0.02 * s, y - 0.1 * s, 0.18 * s, 0.06 * s, 2.6, "#a9b8a2", { vein: false, lw: LINE * 0.5 });
  leaf(context, x + 0.02 * s, y - 0.14 * s, 0.18 * s, 0.06 * s, 0.5, "#a9b8a2", { vein: false, lw: LINE * 0.5 });
  star(context, x, y - 0.36 * s, 0.17 * s, 7, 0.38, "#fbf8ef", LINE * 0.6);
  for (const [dx, dy] of [
    [-0.03, -0.01],
    [0.03, 0],
    [0, 0.025],
  ])
    ell(context, x + dx * s, y - 0.36 * s + dy * s, 0.025 * s, 0.025 * s, "#f4d35e", 0);
}

/** Arnika: żółto-pomarańczowy kwiat o długich płatkach na łodyżce z listkami. */
function arnica(context, x, y, s) {
  stroke(
    context,
    [
      [x, y],
      [x + 0.02 * s, y - 0.32 * s],
    ],
    "#5fa04a",
    0.03 * s + 0.01,
  );
  leaf(context, x, y - 0.08 * s, 0.2 * s, 0.07 * s, 2.8, "#7cc96a", { vein: false, lw: LINE * 0.5 });
  leaf(context, x, y - 0.08 * s, 0.2 * s, 0.07 * s, 0.35, "#7cc96a", { vein: false, lw: LINE * 0.5 });
  const cx = x + 0.02 * s;
  const cy = y - 0.38 * s;
  for (let index = 0; index < 10; index += 1) {
    const angle = (index / 10) * TAU;
    ell(
      context,
      cx + Math.cos(angle) * 0.1 * s,
      cy + Math.sin(angle) * 0.1 * s,
      0.07 * s,
      0.025 * s,
      "#ffc93c",
      LINE * 0.4,
      angle,
    );
  }
  ell(context, cx, cy, 0.06 * s, 0.06 * s, "#f08a24", LINE * 0.5);
}

/** Macierzanka: niska poduszka listków z drobnymi różowo-fioletowymi kwiatkami. */
function thyme(context, x, y, s) {
  ell(context, x, y - 0.08 * s, 0.24 * s, 0.1 * s, "#6fa05a", LINE * 0.5);
  for (let index = 0; index < 7; index += 1) {
    const px = x + (-0.18 + index * 0.06) * s;
    const py = y - (0.12 + ((index * 37) % 5) * 0.025) * s;
    ell(context, px, py, 0.035 * s, 0.035 * s, index % 2 ? "#d68fd6" : "#b86fc8", LINE * 0.35);
    ell(context, px - 0.008 * s, py - 0.01 * s, 0.01 * s, 0.01 * s, "#ffffff", 0);
  }
}

const HERBS = Object.freeze({ szarotka: edelweiss, arnika: arnica, macierzanka: thyme });

/** Zioło `id` (szarotka, arnika, macierzanka) — (x, y) dół rośliny, `s` — wielkość. */
export function drawHerb(context, x, y, id, s = 1) {
  (HERBS[id] || edelweiss)(context, x, y, s);
}

/**
 * Kamień groty `kind` na kafelku (cx, cy — środek): zwykłe kamienie, rudy i kryształy jak w kopalni (w kolorze skały
 * strefy), skałka z ziołami (`ziola-<id>`) — kamień z mchem i trzema roślinkami na wierzchu. `crack` (0–1) — pęknięcia.
 */
export function drawGrottoRock(context, cx, cy, kind, { zone = "polki", crack = 0 } = {}) {
  const herb = kind.startsWith("ziola-") ? kind.slice("ziola-".length) : null;
  drawRock(context, cx, cy, herb ? "kamien" : kind, { zone: STONE_ZONE[zone] || "kamienna", crack });
  if (!herb) return;
  const art = artOf(zone);
  ell(context, cx - 0.02, cy - 0.16, 0.24, 0.1, art.moss, LINE * 0.6);
  ell(context, cx - 0.08, cy - 0.19, 0.08, 0.03, shade(art.moss, 0.3), 0);
  drawHerb(context, cx - 0.16, cy - 0.12, herb, 0.62);
  drawHerb(context, cx + 0.14, cy - 0.1, herb, 0.55);
  drawHerb(context, cx, cy - 0.18, herb, 0.75);
}

/** Zioło do zebrania z podłogi groty (klucz `ziele:<id>`). */
export function drawGrottoPickup(context, cx, cy, key) {
  shadow(context, cx, cy + 0.22, 0.18, 0.05);
  drawHerb(context, cx, cy + 0.24, String(key).split(":")[1], 0.95);
}

/** Ikona górskiego zioła w plecaku (kwadrat 1 × 1) → true, gdy to zioło. */
export function paintGrottoLoot(context, key) {
  const [kind, id] = String(key).split(":");
  if (kind !== "ziele" || !HERBS[id]) return false;
  shadow(context, 0.5, 0.88, 0.26, 0.05);
  drawHerb(context, 0.5, 0.9, id, 1.9);
  return true;
}

// ---------- Szkodniki groty ----------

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

/**
 * Kopczyk ziemi — turkuć ryje pod nim (ostrzeżenie, gdzie wyskoczy); drży i sypie grudkami. (x, y) — ziemia,
 * `s` — wielkość.
 */
export function drawMound(context, x, y, { time = 0, reducedMotion = false, size = 0.75 } = {}) {
  const s = size;
  const shake = reducedMotion ? 0 : Math.sin(time * 18) * 0.015 * s;
  shadow(context, x, y, 0.34 * s, 0.07 * s, 0.2);
  context.beginPath();
  context.moveTo(x - 0.34 * s, y);
  context.quadraticCurveTo(x - 0.2 * s + shake, y - 0.3 * s, x + shake, y - 0.3 * s);
  context.quadraticCurveTo(x + 0.2 * s + shake, y - 0.3 * s, x + 0.34 * s, y);
  context.closePath();
  fillStroke(context, "#9a6a45", LINE * 0.8);
  shine(context, x - 0.08 * s, y - 0.2 * s, 0.06 * s, 0.03 * s, -0.3, 0.35);
  for (const [dx, dy, r] of [
    [-0.18, -0.05, 0.04],
    [0.12, -0.12, 0.035],
    [0.24, -0.03, 0.03],
    [-0.04, -0.2, 0.03],
  ])
    ell(context, x + dx * s + shake, y + dy * s, r * s, r * 0.8 * s, "#7a5236", 0);
  if (!reducedMotion) {
    // Grudki podskakują nad kopczykiem.
    const hop = Math.abs(Math.sin(time * 6));
    ell(context, x - 0.12 * s, y - (0.32 + hop * 0.12) * s, 0.03 * s, 0.025 * s, "#7a5236", 0);
    ell(context, x + 0.15 * s, y - (0.3 + (1 - hop) * 0.1) * s, 0.025 * s, 0.02 * s, "#7a5236", 0);
  }
}

/** Turkuć podjadek: brązowy „kret-świerszcz” z łopatkami jak rękawiczki, krótkimi czułkami i oczkami. */
function moleCricket(context, s, { time, reducedMotion }) {
  const dig = reducedMotion ? 0 : Math.sin(time * 9) * 0.04 * s;
  // Odwłok z prążkami.
  ell(context, -0.14 * s, -0.16 * s, 0.22 * s, 0.13 * s, "#b07a4f", LINE * 0.8);
  for (const dx of [-0.24, -0.16, -0.08])
    stroke(
      context,
      [
        [dx * s, -0.27 * s],
        [(dx + 0.02) * s, -0.05 * s],
      ],
      shade("#b07a4f", -0.25),
      0.015 * s + 0.004,
    );
  // Nóżki.
  for (const dx of [-0.2, -0.06])
    stroke(
      context,
      [
        [dx * s, -0.05 * s],
        [(dx - 0.05) * s, 0],
      ],
      INK,
      0.015 * s + 0.005,
    );
  // Tułów-pancerzyk i główka.
  ell(context, 0.1 * s, -0.2 * s, 0.14 * s, 0.13 * s, "#8a5a3a", LINE * 0.8);
  shine(context, 0.06 * s, -0.27 * s, 0.05 * s, 0.025 * s, -0.3, 0.5);
  ell(context, 0.24 * s, -0.2 * s, 0.1 * s, 0.09 * s, "#c08a5f", LINE * 0.8);
  eye(context, 0.22 * s, -0.22 * s, 0.026 * s, false);
  eye(context, 0.29 * s, -0.22 * s, 0.026 * s, false);
  blush(context, 0.3 * s, -0.16 * s, s);
  for (const side of [-1, 1])
    stroke(
      context,
      [
        [0.27 * s, -0.28 * s],
        [(0.33 + side * 0.04) * s, -0.4 * s],
      ],
      INK,
      0.012 * s + 0.004,
    );
  // Łopatki (rękawiczki) — kopią.
  for (const [dy, phase] of [
    [-0.08, 1],
    [-0.13, -1],
  ]) {
    ell(context, 0.36 * s + dig * phase, dy * s, 0.07 * s, 0.05 * s, "#f4d9b8", LINE * 0.6, 0.4);
    for (const fx of [-0.03, 0, 0.03])
      ell(
        context,
        (0.41 + fx * 0.6) * s + dig * phase,
        (dy + 0.03 + fx) * s,
        0.015 * s,
        0.015 * s,
        "#f4d9b8",
        LINE * 0.3,
      );
  }
}

/** Opuchlak: czarny guziczek z długim noskiem (ryjkiem), łamanymi czułkami i złotymi kropeczkami. */
function weevil(context, s, { time, reducedMotion }) {
  const step = reducedMotion ? 0 : Math.sin(time * 8) * 0.02 * s;
  for (const dx of [-0.14, 0, 0.14])
    stroke(
      context,
      [
        [dx * s, -0.06 * s],
        [(dx + (dx === 0 ? step : -step) * 2) * s, 0],
      ],
      INK,
      0.016 * s + 0.005,
    );
  ell(context, -0.04 * s, -0.2 * s, 0.22 * s, 0.17 * s, "#4a4258", LINE);
  for (const [dx, dy] of [
    [-0.12, -0.24],
    [-0.02, -0.3],
    [0.06, -0.2],
    [-0.1, -0.13],
    [0.02, -0.12],
  ])
    ell(context, dx * s, dy * s, 0.018 * s, 0.018 * s, "#f4c542", 0);
  shine(context, -0.12 * s, -0.3 * s, 0.07 * s, 0.035 * s, -0.4, 0.55);
  // Główka z długim noskiem.
  ell(context, 0.17 * s, -0.2 * s, 0.08 * s, 0.075 * s, "#5d5470", LINE * 0.8);
  roundRect(context, 0.22 * s, -0.19 * s, 0.17 * s, 0.05 * s, 0.025 * s, "#5d5470", LINE * 0.6);
  ell(context, 0.39 * s, -0.165 * s, 0.025 * s, 0.025 * s, "#ff9fb2", 0);
  // Czułki „w łokciu” z nosa.
  for (const side of [-1, 1])
    stroke(
      context,
      [
        [0.3 * s, -0.19 * s],
        [(0.32 + side * 0.02) * s, -0.3 * s],
        [(0.38 + side * 0.04) * s, -0.34 * s],
      ],
      INK,
      0.012 * s + 0.004,
    );
  eye(context, 0.15 * s, -0.22 * s, 0.028 * s, false);
  eye(context, 0.21 * s, -0.22 * s, 0.024 * s, false);
  blush(context, 0.16 * s, -0.15 * s, s);
}

/** Chrabąszcz majowy: rudobrązowy „miś” z wachlarzykami czułków, białymi ząbkami na boku i skrzydełkami. */
function cockchafer(context, s, { time, reducedMotion, rush = 0 }) {
  const flap = reducedMotion ? 0.6 : 0.5 + 0.5 * Math.sin(time * (18 + rush * 10));
  // Skrzydełka (lata ciężko).
  context.save();
  context.globalAlpha *= 0.75;
  for (const side of [-1, 1])
    ell(
      context,
      -0.05 * s + side * 0.05 * s,
      -0.36 * s,
      0.16 * s,
      (0.05 + flap * 0.05) * s,
      "#e9f2fb",
      LINE * 0.5,
      side * 0.5,
    );
  context.restore();
  if (rush > 0.2) {
    // Kreski rozpędu za chrabąszczem.
    context.save();
    context.globalAlpha *= Math.min(1, rush);
    for (const dy of [-0.3, -0.2, -0.1])
      stroke(
        context,
        [
          [-0.42 * s, dy * s],
          [-0.3 * s, dy * s],
        ],
        "#ffffff",
        0.02 * s + 0.005,
      );
    context.restore();
  }
  ell(context, -0.05 * s, -0.2 * s, 0.22 * s, 0.17 * s, "#b5652e", LINE);
  stroke(
    context,
    [
      [-0.05 * s, -0.36 * s],
      [-0.05 * s, -0.04 * s],
    ],
    shade("#b5652e", -0.3),
    0.015 * s + 0.004,
  );
  for (const dx of [-0.2, -0.1, 0])
    poly(
      context,
      [
        [dx * s, -0.06 * s],
        [(dx + 0.05) * s, -0.06 * s],
        [(dx + 0.025) * s, -0.1 * s],
      ],
      "#fbf8ef",
      0,
    );
  shine(context, -0.12 * s, -0.3 * s, 0.07 * s, 0.035 * s, -0.4, 0.5);
  // Futerko na karku i ciemna główka.
  ell(context, 0.15 * s, -0.22 * s, 0.08 * s, 0.08 * s, "#d9c3a8", LINE * 0.6);
  ell(context, 0.24 * s, -0.21 * s, 0.08 * s, 0.075 * s, "#3d3550", LINE * 0.8);
  eye(context, 0.23 * s, -0.23 * s, 0.024 * s, false);
  eye(context, 0.29 * s, -0.23 * s, 0.022 * s, false);
  blush(context, 0.28 * s, -0.17 * s, s);
  // Wachlarzyki czułków.
  for (const side of [-1, 1]) {
    const bx = (0.3 + side * 0.03) * s;
    const by = -0.3 * s;
    stroke(
      context,
      [
        [0.27 * s, -0.26 * s],
        [bx, by],
      ],
      INK,
      0.012 * s + 0.004,
    );
    for (let index = 0; index < 4; index += 1) {
      const angle = -Math.PI / 2 + side * 0.2 + (index - 1.5) * 0.28;
      stroke(
        context,
        [
          [bx, by],
          [bx + Math.cos(angle) * 0.07 * s, by + Math.sin(angle) * 0.07 * s],
        ],
        "#8a5a3a",
        0.02 * s + 0.004,
      );
    }
  }
}

const PEST_SIZE = Object.freeze({ turkuc: 0.78, opuchlak: 0.62, chrabaszcz: 0.75 });
/** Szkodniki rysowane przez `drawGrottoPest`. */
export const GROTTO_PESTS = Object.freeze(Object.keys(PEST_SIZE));

/**
 * Szkodnik groty `kind` (turkuc, opuchlak, chrabaszcz): (x, y) — ziemia pod nim. `under` — turkuć pod ziemią (tylko
 * kopczyk), `warn` — zaraz zaatakuje (świeci, wykrzyknik), `flip` — patrzy w lewo, `rush` (0–1) — chrabąszcz
 * rozpędzony, `scared` (0–1) — przepędzony: turkuć zapada się w ziemię, opuchlak przewraca się na grzbiet, chrabąszcz
 * odlatuje — i blednie.
 */
export function drawGrottoPest(
  context,
  x,
  y,
  kind,
  { time = 0, warn = false, flip = false, scared = 0, reducedMotion = false, under = false, rush = 0, size } = {},
) {
  const s = size ?? PEST_SIZE[kind] ?? 0.7;
  if (kind === "turkuc" && under) {
    drawMound(context, x, y, { time, reducedMotion, size: s });
    return;
  }
  const flying = kind === "chrabaszcz";
  const lift = flying ? 0.18 * s + (reducedMotion ? 0 : Math.sin(time * 4) * 0.03) : 0;
  if (!scared) shadow(context, x, y, 0.3 * s, 0.07 * s, flying ? 0.15 : 0.22);
  context.save();
  const fall = kind === "turkuc" ? scared * 0.3 : kind === "chrabaszcz" ? -scared * 0.8 : -scared * 0.2;
  context.translate(x, y - lift + fall);
  if (flip) context.scale(-1, 1);
  context.globalAlpha *= 1 - scared * 0.8;
  if (kind === "opuchlak" && scared > 0) {
    context.translate(0, -0.2 * s);
    context.rotate(Math.PI * Math.min(1, scared * 2));
    context.translate(0, 0.2 * s);
  }
  if (warn) {
    const halo = context.createRadialGradient(0, -0.2 * s, 0, 0, -0.2 * s, 0.6 * s);
    halo.addColorStop(0, rgba("#fff6c4", 0.75));
    halo.addColorStop(1, rgba("#fff6c4", 0));
    context.fillStyle = halo;
    context.fillRect(-0.6 * s, -0.8 * s, 1.2 * s, 1.2 * s);
  }
  if (kind === "turkuc") moleCricket(context, s, { time, reducedMotion });
  else if (kind === "opuchlak") weevil(context, s, { time, reducedMotion });
  else cockchafer(context, s, { time, reducedMotion, rush });
  context.restore();
  if (kind === "turkuc" && scared > 0)
    drawMound(context, x, y, { time, reducedMotion: true, size: s * (1 - scared * 0.5) });
  if (warn && !scared) warnMark(context, x, y - lift - 0.55 * s - 0.25);
}

/** Grudka ziemi rzucona przez Turkucia Olbrzyma (zamiast pyłku): wirująca bryłka z okruszkami; (x, y) — środek. */
export function drawClodShot(context, x, y, { time = 0, reducedMotion = false } = {}) {
  const spin = reducedMotion ? 0.4 : time * 5 + x;
  context.save();
  context.translate(x, y);
  context.rotate(spin);
  poly(
    context,
    [
      [-0.16, -0.04],
      [-0.06, -0.15],
      [0.1, -0.12],
      [0.16, 0.02],
      [0.06, 0.14],
      [-0.1, 0.12],
    ],
    "#9a6a45",
    LINE * 0.8,
  );
  ell(context, -0.04, -0.05, 0.04, 0.03, "#7a5236", 0);
  ell(context, 0.06, 0.05, 0.03, 0.025, "#7a5236", 0);
  leaf(context, 0.08, -0.12, 0.12, 0.04, -0.8, "#7cc96a", { vein: false, lw: LINE * 0.4 });
  context.restore();
  if (!reducedMotion)
    for (const index of [0, 1, 2]) {
      const angle = time * 3 + index * 2.1;
      ell(context, x + Math.cos(angle) * 0.22, y + Math.sin(angle) * 0.16, 0.025, 0.02, "#7a5236", 0);
    }
}

// ---------- Boss: Turkuć Olbrzym ----------

// Cztery kolory (co 3. pokonanie następny): pancerzyk, odwłok, łapki-łopatki, kask.
export const GIANT_ART = Object.freeze([
  Object.freeze({ shell: "#8a5a3a", body: "#b07a4f", paw: "#f4d9b8", helmet: "#f4c542" }),
  Object.freeze({ shell: "#c0643a", body: "#d9824b", paw: "#ffd9b8", helmet: "#c9d3e0" }),
  Object.freeze({ shell: "#8f99a8", body: "#b9c3cf", paw: "#f1f5fa", helmet: "#f4c542" }),
  Object.freeze({ shell: "#d9a520", body: "#f4c542", paw: "#fff1c4", helmet: "#ff9ccf" }),
]);

/**
 * Boss Turkuć Olbrzym (rozdz. 3.7): (x, y) — ziemia pod bossem, `variant` 0–3 (kolor), `phase` 1–3 (w fazie 3 ryje —
 * do połowy w kopcu ziemi i groźniej marszczy brewki), `charge` (0–1) — świeci przed przekopaniem się do Sówki,
 * `scared` (0–1) — pokonany: zakopuje się i blednie. W kasku górnika z lampką.
 */
export function drawGiantMoleCricket(
  context,
  x,
  y,
  { variant = 0, phase = 1, charge = 0, time = 0, reducedMotion = false, size = 2.4, scared = 0 } = {},
) {
  const art = GIANT_ART[((variant % GIANT_ART.length) + GIANT_ART.length) % GIANT_ART.length];
  const s = size;
  const digging = phase >= 3;
  const dig = reducedMotion ? 0 : Math.sin(time * (digging ? 10 : 5)) * 0.03 * s;
  shadow(context, x, y, 0.46 * s, 0.09 * s, 0.25 * (1 - scared));
  context.save();
  context.translate(x, y + scared * 0.6 * s);
  context.globalAlpha *= 1 - scared * 0.8;
  if (charge > 0 || digging) {
    const halo = context.createRadialGradient(0, -0.25 * s, 0, 0, -0.25 * s, 0.75 * s);
    halo.addColorStop(0, rgba("#fff6c4", 0.25 + 0.5 * charge));
    halo.addColorStop(1, rgba("#fff6c4", 0));
    context.fillStyle = halo;
    context.fillRect(-0.8 * s, -1 * s, 1.6 * s, 1.6 * s);
  }
  const lw = LINE * 1.3;
  // Odwłok z prążkami i nóżki.
  ell(context, -0.2 * s, -0.17 * s, 0.24 * s, 0.15 * s, art.body, lw);
  for (const dx of [-0.32, -0.24, -0.16, -0.08])
    stroke(
      context,
      [
        [dx * s, -0.3 * s],
        [(dx + 0.02) * s, -0.04 * s],
      ],
      shade(art.body, -0.25),
      0.012 * s,
    );
  for (const dx of [-0.26, -0.1])
    stroke(
      context,
      [
        [dx * s, -0.04 * s],
        [(dx - 0.05) * s, 0],
      ],
      INK,
      0.014 * s,
    );
  // Pancerzyk.
  ell(context, 0.06 * s, -0.24 * s, 0.17 * s, 0.16 * s, art.shell, lw);
  shine(context, 0.01 * s, -0.33 * s, 0.07 * s, 0.03 * s, -0.3, 0.5);
  // Główka.
  const hx = 0.25 * s;
  const hy = -0.27 * s;
  ell(context, hx, hy, 0.12 * s, 0.11 * s, shade(art.body, 0.15), lw);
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
  // Kask górnika z lampką.
  context.beginPath();
  context.ellipse(hx, hy - 0.06 * s, 0.13 * s, 0.1 * s, 0, Math.PI, TAU);
  context.closePath();
  fillStroke(context, art.helmet, lw * 0.8);
  roundRect(context, hx - 0.15 * s, hy - 0.07 * s, 0.3 * s, 0.03 * s, 0.015 * s, shade(art.helmet, -0.15), lw * 0.5);
  ell(context, hx + 0.02 * s, hy - 0.13 * s, 0.035 * s, 0.03 * s, "#fff6c4", lw * 0.5);
  if (!reducedMotion || charge > 0) {
    const glow = context.createRadialGradient(hx + 0.02 * s, hy - 0.13 * s, 0, hx + 0.02 * s, hy - 0.13 * s, 0.18 * s);
    glow.addColorStop(0, rgba("#fff6c4", 0.6));
    glow.addColorStop(1, rgba("#fff6c4", 0));
    context.fillStyle = glow;
    context.fillRect(hx - 0.2 * s, hy - 0.32 * s, 0.4 * s, 0.4 * s);
  }
  // Czułki.
  for (const side of [-1, 1])
    stroke(
      context,
      [
        [hx + 0.06 * s, hy - 0.1 * s],
        [hx + (0.14 + side * 0.04) * s, hy - 0.26 * s],
      ],
      INK,
      0.01 * s,
    );
  // Łopatki — wielkie rękawiczki.
  for (const [dy, side] of [
    [-0.1, 1],
    [-0.16, -1],
  ]) {
    ell(context, 0.4 * s + dig * side, dy * s, 0.08 * s, 0.06 * s, art.paw, lw * 0.6, 0.4);
    for (const fx of [-0.03, 0, 0.03])
      ell(context, (0.46 + fx * 0.6) * s + dig * side, (dy + 0.035 + fx) * s, 0.018 * s, 0.018 * s, art.paw, lw * 0.3);
  }
  context.restore();
  if (digging && scared < 1) {
    // Kopiec ziemi wokół — Olbrzym ryje.
    context.save();
    context.globalAlpha *= 1 - scared;
    context.beginPath();
    context.moveTo(x - 0.5 * s, y + 0.02 * s);
    context.quadraticCurveTo(x - 0.35 * s, y - 0.16 * s, x - 0.1 * s, y - 0.1 * s);
    context.quadraticCurveTo(x + 0.15 * s, y - 0.18 * s, x + 0.5 * s, y + 0.02 * s);
    context.closePath();
    fillStroke(context, "#9a6a45", LINE);
    for (const [dx, dy] of [
      [-0.3, -0.04],
      [0.05, -0.08],
      [0.28, -0.04],
    ])
      ell(context, x + dx * s, y + dy * s, 0.03 * s, 0.024 * s, "#7a5236", 0);
    context.restore();
  }
}
