// Sowia Farma — grafiki Neonowa (Sowie Eventy, „Bunt Tostera 3000”; Analiza 19). Ten sam styl naklejek co kopalnia, las,
// grota i lochy (render/art/kit.js: ciemny kontur #3b2f4a, białe połyski, oczka „cute”): chodnik z płytek ze świecącą
// kratką i ściany wieżowców trzech stref (Aleja Neonów z szyldami, Serwerownia z mrugającymi lampkami, Dachy nad smogiem
// z gwiazdami), przeszkody (karton, kłębek kabli, stary serwer, różowy i błękitny neon, złota antena), mieszkańcy
// (latająca reklama, natrętne ciasteczko, zbuntowany odkurzacz, dron z paczką), grzanka rzucana przez bossa i boss
// Prezes Toster w krawacie (cztery kolory; w fazie 3 rozgrzewa się do czerwoności). Wszystko w JEDNOSTKACH KAFELKA;
// stworzenia: (x, y) — ziemia pod stworzeniem, rzeczy na kafelku: (cx, cy) — środek kafelka. Nikt nie ginie —
// przegoniony mieszkaniec odlatuje albo odjeżdża.
import {
  INK,
  LINE,
  TAU,
  ell,
  eye,
  fillStroke,
  hash,
  heart,
  poly,
  rgba,
  roundRect,
  shade,
  shadow,
  shine,
  star,
  stroke,
} from "./kit.js";

// Kolory stref: chodnik (dwa odcienie i świecąca kratka), ściana (przód i wierzch), kolory neonów.
export const NEON_ART = Object.freeze({
  aleja: Object.freeze({
    floor: "#6a659c",
    floor2: "#625d92",
    grid: "#ff8fd0",
    wall: "#3d3868",
    top: "#4c4680",
    lights: Object.freeze(["#ff7cc4", "#6ff2e4", "#ffe066"]),
  }),
  serwerownia: Object.freeze({
    floor: "#5d7fa0",
    floor2: "#557696",
    grid: "#6ff2e4",
    wall: "#2f4763",
    top: "#3c5877",
    lights: Object.freeze(["#6ff2e4", "#9dff8f", "#7cb8ff"]),
  }),
  dachy: Object.freeze({
    floor: "#8b78b4",
    floor2: "#816eaa",
    grid: "#ffe066",
    wall: "#4d3d74",
    top: "#5f4d8a",
    lights: Object.freeze(["#ffe066", "#ff9d6f", "#ff7cc4"]),
  }),
});
// Wygląd strefy Neonowa (nieznana — Aleja Neonów).
const artOf = (zone) => NEON_ART[zone] || NEON_ART.aleja;
const STEEL = "#cfd8e6";
const TOAST = "#f0c27b";
const CRUST = "#b9793c";

// ---------- Chodnik i ściany ----------

// Świecąca linia neonu: szeroka poświata, kolor i jasny środek.
function tube(context, points, color, width = 0.035) {
  stroke(context, points, rgba(color, 0.3), width * 3);
  stroke(context, points, color, width);
  stroke(context, points, rgba("#ffffff", 0.75), width * 0.35);
}

/** Kafelek chodnika Neonowa (x, y — lewy górny róg): płytki ze świecącą kratką, kałuża z odbiciem albo papierek. */
export function paintNeonFloor(context, x, y, zone) {
  const art = artOf(zone);
  context.fillStyle = (x + y) % 2 ? art.floor : art.floor2;
  context.fillRect(x, y, 1.002, 1.002);
  context.fillStyle = rgba(art.grid, 0.32);
  context.fillRect(x, y, 1.002, 0.025);
  context.fillRect(x, y, 0.025, 1.002);
  const deco = hash(x, y, 71);
  if (deco < 0.12) {
    // Kałuża, w której odbija się neon.
    const color = art.lights[Math.floor(hash(x, y, 73) * art.lights.length)];
    ell(context, x + 0.5, y + 0.6, 0.3, 0.13, rgba("#2c2648", 0.45), 0);
    ell(context, x + 0.48, y + 0.59, 0.19, 0.05, rgba(color, 0.55), 0);
    ell(context, x + 0.4, y + 0.56, 0.06, 0.018, rgba("#ffffff", 0.7), 0);
  } else if (deco < 0.2) {
    // Strzałka na chodniku.
    const color = rgba(art.grid, 0.6);
    for (const dy of [0.62, 0.44])
      stroke(
        context,
        [
          [x + 0.34, y + dy],
          [x + 0.5, y + dy - 0.16],
          [x + 0.66, y + dy],
        ].slice(0, 2),
        color,
        0.05,
      );
    for (const dy of [0.62, 0.44])
      stroke(
        context,
        [
          [x + 0.5, y + dy - 0.16],
          [x + 0.66, y + dy],
        ],
        color,
        0.05,
      );
  } else if (deco < 0.26) {
    // Ulotka: „−99%”.
    context.save();
    context.translate(x + 0.5, y + 0.55);
    context.rotate(hash(x, y, 77) - 0.5);
    roundRect(context, -0.13, -0.09, 0.26, 0.18, 0.02, "#fff6c4", LINE * 0.5);
    percent(context, 0, 0, 0.07, "#e8465a");
    context.restore();
  }
}

/** Znak procentu (x, y — środek, `r` — pół wysokości). */
function percent(context, x, y, r, color) {
  stroke(
    context,
    [
      [x - r * 0.6, y + r * 0.8],
      [x + r * 0.6, y - r * 0.8],
    ],
    color,
    r * 0.3,
  );
  for (const side of [-1, 1]) ell(context, x + side * r * 0.6, y + side * r * 0.5, r * 0.3, r * 0.3, color, 0);
}

/** Szyld na ścianie (x, y — środek): sowa, serduszko, grzanka, gwiazdka albo strzałka z neonu. */
function sign(context, x, y, kind, color, second) {
  roundRect(context, x - 0.3, y - 0.14, 0.6, 0.28, 0.06, "#28213f", LINE * 0.7);
  if (kind === 0) {
    for (const side of [-1, 1]) ell(context, x + side * 0.1, y - 0.01, 0.075, 0.075, null, 0);
    for (const side of [-1, 1]) {
      ell(context, x + side * 0.1, y - 0.01, 0.075, 0.075, rgba(color, 0.35), 0);
      ell(context, x + side * 0.1, y - 0.01, 0.045, 0.045, color, 0);
      ell(context, x + side * 0.1, y - 0.01, 0.018, 0.018, "#28213f", 0);
    }
    poly(
      context,
      [
        [x - 0.03, y + 0.05],
        [x + 0.03, y + 0.05],
        [x, y + 0.1],
      ],
      second,
      0,
    );
  } else if (kind === 1) {
    heart(context, x - 0.13, y, 0.07, color, 0);
    heart(context, x + 0.13, y, 0.07, second, 0);
  } else if (kind === 2) {
    slice(context, x, y + 0.01, 0.1, color, second, 0);
  } else if (kind === 3) {
    for (const dx of [-0.17, 0, 0.17]) star(context, x + dx, y, 0.07, 5, 0.5, dx ? second : color, 0);
  } else {
    tube(
      context,
      [
        [x - 0.18, y],
        [x + 0.16, y],
      ],
      color,
      0.03,
    );
    tube(
      context,
      [
        [x + 0.07, y - 0.07],
        [x + 0.17, y],
      ],
      color,
      0.03,
    );
    tube(
      context,
      [
        [x + 0.07, y + 0.07],
        [x + 0.17, y],
      ],
      color,
      0.03,
    );
  }
}

/** Kafelek ściany Neonowa: dach z oknami; gdy pod spodem jest chodnik — fasada z szyldem, lampkami albo oknem. */
export function paintNeonWall(
  context,
  x,
  y,
  zone,
  { floorBelow = false, floorAbove = false, floorLeft = false, floorRight = false } = {},
) {
  const art = artOf(zone);
  const pick = (salt) => art.lights[Math.floor(hash(x, y, salt) * art.lights.length)];
  context.fillStyle = art.top;
  context.fillRect(x, y, 1.002, 1.002);
  // Okna na dachu: część się świeci.
  for (let row = 0; row < 2; row += 1)
    for (let col = 0; col < 3; col += 1) {
      const lit = hash(x * 3 + col, y * 3 + row, 81);
      context.fillStyle =
        lit < 0.34 ? rgba(art.lights[Math.floor(lit * 8) % art.lights.length], 0.75) : shade(art.top, -0.16);
      context.fillRect(x + 0.12 + col * 0.29, y + 0.12 + row * 0.24, 0.18, 0.13);
    }
  if (zone === "dachy" && hash(x, y, 83) < 0.3) star(context, x + 0.75, y + 0.12, 0.05, 4, 0.4, "#fff6c4", 0);
  if (floorBelow) {
    context.fillStyle = art.wall;
    context.fillRect(x, y + 0.56, 1.002, 0.442);
    context.fillStyle = shade(art.wall, -0.25);
    context.fillRect(x, y + 0.95, 1.002, 0.05);
    stroke(
      context,
      [
        [x, y + 0.56],
        [x + 1, y + 0.56],
      ],
      INK,
      LINE,
    );
    const deco = hash(x, y, 87);
    if (deco < 0.5) sign(context, x + 0.5, y + 0.76, Math.floor(deco * 10), pick(89), pick(91));
    else if (zone === "serwerownia") {
      // Rząd mrugających lampek.
      for (let row = 0; row < 2; row += 1) {
        roundRect(context, x + 0.12, y + 0.62 + row * 0.16, 0.76, 0.12, 0.03, "#22344a", LINE * 0.5);
        for (let at = 0; at < 6; at += 1)
          ell(
            context,
            x + 0.2 + at * 0.12,
            y + 0.68 + row * 0.16,
            0.025,
            0.025,
            hash(x * 7 + at, y * 7 + row, 93) < 0.6 ? pick(95 + at) : "#3b4f68",
            0,
          );
      }
    } else if (deco < 0.75) {
      // Pionowa rurka neonu.
      tube(
        context,
        [
          [x + 0.2, y + 0.65],
          [x + 0.2, y + 0.9],
        ],
        pick(97),
      );
      tube(
        context,
        [
          [x + 0.8, y + 0.65],
          [x + 0.8, y + 0.9],
        ],
        pick(99),
      );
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
  for (const [open, dx] of [
    [floorLeft, 0],
    [floorRight, 1],
  ])
    if (open)
      stroke(
        context,
        [
          [x + dx, y],
          [x + dx, y + 1],
        ],
        INK,
        LINE,
      );
}

/** Cały poziom Neonowa (bez stworzeń): chodnik i ściany z `level.tiles` (0 — ściana, 1 — chodnik). */
export function paintNeon(context, level, zone = level.zone?.id) {
  const at = (x, y) => (x < 0 || y < 0 || x >= level.w || y >= level.h ? 0 : level.tiles[y * level.w + x]);
  for (let y = 0; y < level.h; y += 1)
    for (let x = 0; x < level.w; x += 1) {
      if (at(x, y)) paintNeonFloor(context, x, y, zone);
      else
        paintNeonWall(context, x, y, zone, {
          floorBelow: at(x, y + 1) === 1,
          floorAbove: at(x, y - 1) === 1,
          floorLeft: at(x - 1, y) === 1,
          floorRight: at(x + 1, y) === 1,
        });
    }
}

// ---------- Przeszkody ----------

// Kromka tosta (x, y — środek, `r` — pół szerokości).
function slice(context, x, y, r, fill = TOAST, crust = CRUST, lw = LINE * 0.8) {
  const path = (k) => {
    context.beginPath();
    context.moveTo(x - r * 0.82 * k, y + r * 0.9 * k);
    context.lineTo(x - r * 0.82 * k, y - r * 0.05 * k);
    context.bezierCurveTo(x - r * 1.35 * k, y - r * 0.45 * k, x - r * 0.95 * k, y - r * 1.05 * k, x, y - r * 0.95 * k);
    context.bezierCurveTo(
      x + r * 0.95 * k,
      y - r * 1.05 * k,
      x + r * 1.35 * k,
      y - r * 0.45 * k,
      x + r * 0.82 * k,
      y - r * 0.05 * k,
    );
    context.lineTo(x + r * 0.82 * k, y + r * 0.9 * k);
    context.closePath();
  };
  path(1);
  fillStroke(context, crust, lw);
  path(0.76);
  fillStroke(context, fill, 0);
}

/** Pęknięcia uderzonej przeszkody — `crack` 0–1. */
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

/** Karton po kartonach: pudło z taśmą, strzałkami „tą stroną do góry” (do góry nogami) i ślimaczkiem opieszałej poczty. */
function carton(context, cx, cy) {
  const box = "#d9a066";
  shadow(context, cx, cy + 0.32, 0.36, 0.07);
  roundRect(context, cx - 0.31, cy - 0.12, 0.62, 0.44, 0.03, box, LINE);
  poly(
    context,
    [
      [cx - 0.31, cy - 0.12],
      [cx - 0.22, cy - 0.28],
      [cx + 0.22, cy - 0.28],
      [cx + 0.31, cy - 0.12],
    ],
    shade(box, 0.18),
    LINE,
  );
  poly(
    context,
    [
      [cx - 0.06, cy - 0.28],
      [cx + 0.06, cy - 0.28],
      [cx + 0.07, cy + 0.04],
      [cx - 0.07, cy + 0.04],
    ],
    "#f6dfa8",
    LINE * 0.5,
  );
  for (const dx of [-0.2, 0.2]) {
    stroke(
      context,
      [
        [cx + dx, cy + 0.08],
        [cx + dx, cy + 0.24],
      ],
      shade(box, -0.4),
      0.03,
    );
    poly(
      context,
      [
        [cx + dx - 0.05, cy + 0.2],
        [cx + dx + 0.05, cy + 0.2],
        [cx + dx, cy + 0.27],
      ],
      shade(box, -0.4),
      0,
    );
  }
}

/** Kłębek kabli: trzy kolory zaplątane razem i smutna wtyczka. */
function cables(context, cx, cy) {
  shadow(context, cx, cy + 0.3, 0.34, 0.07);
  const loops = [
    ["#e8604a", 0.27, 0.17, 0.3],
    ["#4fb0e8", 0.24, 0.2, -0.5],
    ["#f4c542", 0.2, 0.15, 1.1],
    ["#e8604a", 0.15, 0.19, 0.9],
  ];
  for (const [color, rx, ry, angle] of loops) {
    for (const [width, tone] of [
      [0.09, INK],
      [0.055, color],
    ]) {
      context.beginPath();
      context.ellipse(cx, cy + 0.08, rx, ry, angle, 0, TAU);
      context.lineWidth = width;
      context.strokeStyle = tone;
      context.stroke();
    }
  }
  stroke(
    context,
    [
      [cx + 0.18, cy - 0.04],
      [cx + 0.3, cy - 0.12],
      [cx + 0.26, cy - 0.24],
    ],
    INK,
    0.07,
  );
  stroke(
    context,
    [
      [cx + 0.18, cy - 0.04],
      [cx + 0.3, cy - 0.12],
      [cx + 0.26, cy - 0.24],
    ],
    "#4fb0e8",
    0.04,
  );
  roundRect(context, cx + 0.17, cy - 0.38, 0.18, 0.15, 0.04, "#fbf8ef", LINE * 0.7);
  for (const dx of [0.215, 0.285]) roundRect(context, cx + dx, cy - 0.46, 0.022, 0.08, 0.005, "#a9b4c4", LINE * 0.4);
  eye(context, cx + 0.225, cy - 0.32, 0.025);
  eye(context, cx + 0.295, cy - 0.32, 0.025);
}

/** Stary serwer: szafka ze śpiącą buzią, lampkami i pajęczynką w rogu. */
function server(context, cx, cy) {
  shadow(context, cx, cy + 0.34, 0.3, 0.07);
  roundRect(context, cx - 0.25, cy - 0.4, 0.5, 0.72, 0.05, "#7f8fae", LINE);
  roundRect(context, cx - 0.2, cy - 0.34, 0.4, 0.26, 0.04, "#2c3b57", LINE * 0.6);
  eye(context, cx - 0.08, cy - 0.21, 0.035, true);
  eye(context, cx + 0.08, cy - 0.21, 0.035, true);
  stroke(
    context,
    [
      [cx - 0.03, cy - 0.14],
      [cx, cy - 0.125],
      [cx + 0.03, cy - 0.14],
    ],
    "#6ff2e4",
    0.018,
  );
  for (const [row, dy] of [-0.03, 0.09, 0.21].entries()) {
    roundRect(context, cx - 0.2, cy + dy, 0.4, 0.09, 0.02, "#aebad2", LINE * 0.45);
    for (let at = 0; at < 3; at += 1)
      ell(
        context,
        cx - 0.14 + at * 0.07,
        cy + dy + 0.045,
        0.018,
        0.018,
        ["#9dff8f", "#ff7cc4", "#ffe066"][(at + row) % 3],
        0,
      );
    stroke(
      context,
      [
        [cx + 0.07, cy + dy + 0.045],
        [cx + 0.16, cy + dy + 0.045],
      ],
      "#7f8fae",
      0.02,
    );
  }
  shine(context, cx - 0.19, cy - 0.36, 0.05, 0.015, 0, 0.7);
}

/** Neon na stojaku: różowe serduszko albo błękitna gwiazda ze szklanej rurki. */
function neonLamp(context, cx, cy, blue) {
  const color = blue ? "#7ce4ff" : "#ff7cc4";
  shadow(context, cx, cy + 0.32, 0.24, 0.06);
  const glow = context.createRadialGradient(cx, cy - 0.08, 0, cx, cy - 0.08, 0.48);
  glow.addColorStop(0, rgba(color, 0.5));
  glow.addColorStop(1, rgba(color, 0));
  context.fillStyle = glow;
  context.fillRect(cx - 0.5, cy - 0.58, 1, 1);
  roundRect(context, cx - 0.03, cy + 0.08, 0.06, 0.22, 0.02, STEEL, LINE * 0.6);
  roundRect(context, cx - 0.16, cy + 0.27, 0.32, 0.07, 0.03, STEEL, LINE * 0.7);
  if (blue) star(context, cx, cy - 0.1, 0.27, 5, 0.52, color, LINE);
  else heart(context, cx, cy - 0.1, 0.22, color, LINE);
  if (blue) star(context, cx, cy - 0.1, 0.15, 5, 0.52, "#28456b", LINE * 0.5);
  else heart(context, cx, cy - 0.1, 0.11, "#6b2f5c", LINE * 0.5);
  shine(context, cx - 0.12, cy - 0.2, 0.05, 0.02, -0.6, 0.9);
}

/** Złota antena: stary telewizor z buzią i antenką w kształcie gwiazdki. */
function antenna(context, cx, cy) {
  const gold = "#f4c542";
  shadow(context, cx, cy + 0.33, 0.32, 0.07);
  stroke(
    context,
    [
      [cx, cy - 0.1],
      [cx - 0.16, cy - 0.38],
    ],
    INK,
    0.05,
  );
  stroke(
    context,
    [
      [cx, cy - 0.1],
      [cx + 0.16, cy - 0.38],
    ],
    INK,
    0.05,
  );
  for (const side of [-1, 1]) star(context, cx + side * 0.17, cy - 0.4, 0.08, 5, 0.5, gold, LINE * 0.6);
  roundRect(context, cx - 0.3, cy - 0.12, 0.6, 0.42, 0.08, gold, LINE);
  roundRect(context, cx - 0.23, cy - 0.06, 0.34, 0.3, 0.06, "#dff7ff", LINE * 0.7);
  eye(context, cx - 0.13, cy + 0.07, 0.035);
  eye(context, cx + 0.01, cy + 0.07, 0.035);
  stroke(
    context,
    [
      [cx - 0.1, cy + 0.15],
      [cx - 0.06, cy + 0.18],
      [cx - 0.02, cy + 0.15],
    ],
    INK,
    0.018,
  );
  for (const dy of [0, 0.12]) ell(context, cx + 0.2, cy + 0.02 + dy, 0.035, 0.035, "#fbf8ef", LINE * 0.5);
  shine(context, cx - 0.2, cy - 0.09, 0.06, 0.015, 0, 0.8);
}

/**
 * Przeszkoda Neonowa `kind` na kafelku (cx, cy — środek): karton, kable, serwer, neon-rozowy, neon-blekitny, antena.
 * `crack` (0–1) — pęknięcia po uderzeniach.
 */
export function drawNeonRock(context, cx, cy, kind, { crack = 0 } = {}) {
  if (kind === "kable") cables(context, cx, cy);
  else if (kind === "serwer") server(context, cx, cy);
  else if (kind === "neon-rozowy" || kind === "neon-blekitny") neonLamp(context, cx, cy, kind === "neon-blekitny");
  else if (kind === "antena") antenna(context, cx, cy);
  else carton(context, cx, cy);
  cracks(context, cx, cy, crack);
}

// ---------- Mieszkańcy Neonowa ----------

// Różowy rumieniec.
function blush(context, x, y, s) {
  ell(context, x, y, 0.035 * s, 0.02 * s, rgba("#ff7c9c", 0.85), 0);
}

// Wykrzyknik nad przeciwnikiem, który zaraz zaatakuje (jak u ciem).
function warnMark(context, x, y, size = 0.24) {
  ell(context, x, y, size * 0.6, size * 0.6, "#fff6c4", LINE * 0.7);
  roundRect(context, x - size * 0.08, y - size * 0.38, size * 0.16, size * 0.46, size * 0.08, "#e8465a", 0);
  ell(context, x, y + size * 0.26, size * 0.09, size * 0.09, "#e8465a", 0);
}

/** Latająca reklama: różowy ekranik „−99%!” z buzią, megafonem i śmigłem. */
function advert(context, s, { time, reducedMotion }) {
  const spin = reducedMotion ? 0.8 : Math.cos(time * 22);
  stroke(
    context,
    [
      [0, -0.5 * s],
      [0, -0.6 * s],
    ],
    INK,
    0.03,
  );
  ell(context, 0, -0.62 * s, (0.05 + 0.2 * Math.abs(spin)) * s, 0.03 * s, "#dff7ff", LINE * 0.6);
  // Megafon z boku.
  poly(
    context,
    [
      [0.28 * s, -0.3 * s],
      [0.42 * s, -0.4 * s],
      [0.42 * s, -0.16 * s],
      [0.28 * s, -0.24 * s],
    ],
    "#ffd45e",
    LINE * 0.7,
  );
  roundRect(context, -0.32 * s, -0.5 * s, 0.62 * s, 0.4 * s, 0.07 * s, "#ff7cc4", LINE);
  roundRect(context, -0.27 * s, -0.45 * s, 0.52 * s, 0.3 * s, 0.05 * s, "#fff6fb", LINE * 0.5);
  eye(context, -0.17 * s, -0.33 * s, 0.045 * s);
  eye(context, -0.04 * s, -0.33 * s, 0.045 * s);
  blush(context, -0.22 * s, -0.25 * s, s);
  ell(context, -0.105 * s, -0.235 * s, 0.035 * s, 0.03 * s, "#6b2f4a", 0);
  percent(context, 0.14 * s, -0.3 * s, 0.09 * s, "#e8465a");
  shine(context, -0.24 * s, -0.47 * s, 0.05 * s, 0.012 * s, 0, 0.8);
}

/** Natrętne ciasteczko: okrągłe, z czekoladą i wielkimi proszącymi oczami; w łapkach tabliczka z zielonym „ptaszkiem”. */
function cookie(context, s, { time, reducedMotion }) {
  const wave = reducedMotion ? 0 : Math.sin(time * 6) * 0.08;
  for (const side of [-1, 1]) {
    ell(context, side * 0.1 * s, -0.03 * s, 0.06 * s, 0.035 * s, CRUST, LINE * 0.6);
  }
  ell(context, 0, -0.29 * s, 0.26 * s, 0.25 * s, "#e3a85f", LINE);
  for (const [dx, dy] of [
    [-0.16, -0.42],
    [0.06, -0.48],
    [0.19, -0.36],
    [-0.19, -0.2],
    [0.15, -0.14],
    [-0.02, -0.1],
  ])
    ell(context, dx * s, dy * s, 0.035 * s, 0.03 * s, "#6b4128", 0);
  eye(context, -0.08 * s, -0.3 * s, 0.06 * s);
  eye(context, 0.08 * s, -0.3 * s, 0.06 * s);
  blush(context, -0.15 * s, -0.23 * s, s);
  blush(context, 0.15 * s, -0.23 * s, s);
  stroke(
    context,
    [
      [-0.03 * s, -0.21 * s],
      [0, -0.225 * s],
      [0.03 * s, -0.21 * s],
    ],
    INK,
    0.018,
  );
  // Tabliczka „akceptuj”.
  context.save();
  context.translate(0.28 * s, -0.24 * s);
  context.rotate(0.2 + wave);
  stroke(
    context,
    [
      [0, 0.12 * s],
      [0, -0.06 * s],
    ],
    "#8a5a34",
    0.04 * s,
  );
  roundRect(context, -0.13 * s, -0.28 * s, 0.26 * s, 0.22 * s, 0.04 * s, "#9be88f", LINE * 0.7);
  stroke(
    context,
    [
      [-0.06 * s, -0.17 * s],
      [-0.015 * s, -0.125 * s],
    ],
    "#ffffff",
    0.035 * s,
  );
  stroke(
    context,
    [
      [-0.015 * s, -0.125 * s],
      [0.07 * s, -0.22 * s],
    ],
    "#ffffff",
    0.035 * s,
  );
  context.restore();
}

/** Zbuntowany odkurzacz: okrągły robot z brewkami, lampką, szczoteczkami i skarpetką, która została mu w pyszczku. */
function vacuum(context, s, { time, reducedMotion }) {
  const turn = reducedMotion ? 0 : time * 14;
  for (const side of [-1, 1])
    for (let at = 0; at < 3; at += 1) {
      const angle = turn * side + (at / 3) * TAU;
      stroke(
        context,
        [
          [side * 0.24 * s, -0.03 * s],
          [side * 0.24 * s + Math.cos(angle) * 0.1 * s, -0.03 * s + Math.sin(angle) * 0.04 * s],
        ],
        "#8a7f99",
        0.018,
      );
    }
  // Skarpetka w paski.
  poly(
    context,
    [
      [0.27 * s, -0.16 * s],
      [0.44 * s, -0.13 * s],
      [0.46 * s, 0],
      [0.35 * s, 0],
      [0.34 * s, -0.06 * s],
      [0.27 * s, -0.07 * s],
    ],
    "#ff9fb2",
    LINE * 0.6,
  );
  roundRect(context, -0.33 * s, -0.17 * s, 0.66 * s, 0.17 * s, 0.07 * s, "#8f9dc4", LINE);
  context.beginPath();
  context.ellipse(0, -0.15 * s, 0.32 * s, 0.24 * s, 0, Math.PI, TAU);
  context.closePath();
  fillStroke(context, "#e6ecf7", LINE);
  ell(context, -0.14 * s, -0.3 * s, 0.06 * s, 0.025 * s, "#ffffff", 0);
  ell(context, 0, -0.385 * s, 0.035 * s, 0.03 * s, "#ff5d6c", LINE * 0.5);
  eye(context, -0.02 * s, -0.24 * s, 0.05 * s);
  eye(context, 0.14 * s, -0.24 * s, 0.05 * s);
  for (const [x1, y1, x2, y2] of [
    [-0.09, -0.33, 0.02, -0.29],
    [0.21, -0.33, 0.1, -0.29],
  ])
    stroke(
      context,
      [
        [x1 * s, y1 * s],
        [x2 * s, y2 * s],
      ],
      INK,
      0.025 * s,
    );
}

/** Dron z paczką: cztery śmigła, oczka i paczka z kokardką na sznurku. */
function drone(context, s, { time, reducedMotion }) {
  const spin = reducedMotion ? 0.8 : Math.abs(Math.cos(time * 24));
  const swing = reducedMotion ? 0 : Math.sin(time * 4) * 0.05 * s;
  stroke(
    context,
    [
      [0, -0.3 * s],
      [swing, -0.12 * s],
    ],
    INK,
    0.018,
  );
  roundRect(context, swing - 0.12 * s, -0.14 * s, 0.24 * s, 0.18 * s, 0.02 * s, "#d9a066", LINE * 0.7);
  stroke(
    context,
    [
      [swing, -0.14 * s],
      [swing, 0.04 * s],
    ],
    "#e8465a",
    0.03 * s,
  );
  for (const side of [-1, 1]) {
    ell(context, swing + side * 0.045 * s, -0.17 * s, 0.045 * s, 0.028 * s, "#e8465a", LINE * 0.4);
    stroke(
      context,
      [
        [side * 0.12 * s, -0.38 * s],
        [side * 0.33 * s, -0.46 * s],
      ],
      INK,
      0.045 * s,
    );
    ell(context, side * 0.33 * s, -0.51 * s, (0.05 + 0.13 * spin) * s, 0.022 * s, "#dff7ff", LINE * 0.5);
  }
  ell(context, 0, -0.38 * s, 0.19 * s, 0.13 * s, "#7ce4d6", LINE);
  shine(context, -0.08 * s, -0.45 * s, 0.05 * s, 0.02 * s, -0.3, 0.8);
  eye(context, -0.055 * s, -0.37 * s, 0.045 * s);
  eye(context, 0.065 * s, -0.37 * s, 0.045 * s);
  blush(context, 0.13 * s, -0.32 * s, s);
  blush(context, -0.12 * s, -0.32 * s, s);
}

const FOE_SIZE = Object.freeze({ reklama: 0.82, ciasteczko: 0.8, odkurzacz: 0.9, dron: 0.88 });
const PAINTERS = Object.freeze({ reklama: advert, ciasteczko: cookie, odkurzacz: vacuum, dron: drone });
/** Przeciwnicy rysowani przez `drawNeonFoe`. */
export const NEON_FOES = Object.freeze(Object.keys(FOE_SIZE));

/**
 * Mieszkaniec Neonowa `kind`: (x, y) — ziemia pod nim. `warn` — zaraz zaatakuje (świeci, wykrzyknik), `aim` — odkurzacz
 * celuje, `dash` — jedzie (smugi), `flip` — patrzy w lewo, `scared` (0–1) — przegoniony: reklama i dron odlatują,
 * ciasteczko toczy się, a odkurzacz odjeżdża — i blednie.
 */
export function drawNeonFoe(
  context,
  x,
  y,
  kind,
  { time = 0, warn = false, aim = false, dash = false, flip = false, scared = 0, reducedMotion = false, size } = {},
) {
  const s = size ?? FOE_SIZE[kind] ?? 0.8;
  const flying = kind === "reklama" || kind === "dron";
  const lift = flying ? 0.16 * s + (reducedMotion ? 0 : Math.sin(time * 4) * 0.05) : 0;
  const hop = kind === "ciasteczko" && !reducedMotion && !scared ? Math.abs(Math.sin(time * 6)) * 0.06 * s : 0;
  if (!scared) shadow(context, x, y, 0.3 * s, 0.07 * s, flying ? 0.16 : 0.24);
  context.save();
  context.translate(x + (flying ? 0 : scared * 0.6 * (flip ? -1 : 1)), y - lift - hop - (flying ? scared : 0));
  if (flip) context.scale(-1, 1);
  context.globalAlpha *= 1 - scared * 0.8;
  if (kind === "ciasteczko" && scared > 0) {
    context.translate(0, -0.29 * s);
    context.rotate(scared * TAU);
    context.translate(0, 0.29 * s);
  }
  if (warn || aim) {
    const halo = context.createRadialGradient(0, -0.3 * s, 0, 0, -0.3 * s, 0.7 * s);
    halo.addColorStop(0, rgba("#fff6c4", aim ? 0.95 : 0.8));
    halo.addColorStop(1, rgba("#fff6c4", 0));
    context.fillStyle = halo;
    context.fillRect(-0.7 * s, -1 * s, 1.4 * s, 1.4 * s);
  }
  if (dash)
    for (const dy of [-0.3, -0.18, -0.06])
      stroke(
        context,
        [
          [-0.38 * s, dy * s],
          [-0.62 * s, dy * s],
        ],
        rgba("#ffffff", 0.85),
        0.03 * s,
      );
  (PAINTERS[kind] || advert)(context, s, { time, reducedMotion });
  context.restore();
  if ((warn || aim) && !scared) warnMark(context, x, y - lift - (flying ? 0.72 : 0.6) * s - 0.2);
}

// ---------- Boss: Prezes Toster ----------

/** Grzanka rzucona przez Prezesa Tostera (zamiast pyłku): kręci się i dymi; (x, y) — środek. */
export function drawToastShot(context, x, y, { time = 0, reducedMotion = false } = {}) {
  context.save();
  context.translate(x, y);
  context.rotate(reducedMotion ? 0.3 : time * 7);
  slice(context, 0, 0, 0.15);
  eye(context, -0.05, -0.02, 0.025);
  eye(context, 0.05, -0.02, 0.025);
  context.restore();
  if (!reducedMotion)
    for (const index of [0, 1])
      ell(
        context,
        x + Math.sin(time * 5 + index * 2) * 0.08,
        y - 0.22 - index * 0.09,
        0.03,
        0.03,
        rgba("#ffffff", 0.55),
        0,
      );
}

// Cztery kolory (co 3. pokonanie następny): blacha, bok, krawat.
export const TOASTER_ART = Object.freeze([
  Object.freeze({ body: "#d5deec", side: "#a9b6cc", tie: "#e8465a" }),
  Object.freeze({ body: "#ffb3d6", side: "#e487b4", tie: "#6a5be8" }),
  Object.freeze({ body: "#9deee0", side: "#6cc9ba", tie: "#ff8a3d" }),
  Object.freeze({ body: "#ffd86b", side: "#dfae35", tie: "#8f5bd9" }),
]);

/**
 * Boss Prezes Toster: (x, y) — ziemia pod bossem, `variant` 0–3 (kolor), `phase` 1–3 (od fazy 2 marszczy brewki,
 * w fazie 3 żarzy się na czerwono i podskakują mu grzanki), `charge` (0–1) — świeci przed szarżą na kółkach, `scared`
 * (0–1) — pokonany: wypada mu wtyczka, odjeżdża i blednie. Lśniący toster z oczami, krawatem i dwiema grzankami.
 */
export function drawToaster(
  context,
  x,
  y,
  { variant = 0, phase = 1, charge = 0, time = 0, reducedMotion = false, size = 2.4, scared = 0 } = {},
) {
  const art = TOASTER_ART[((variant % TOASTER_ART.length) + TOASTER_ART.length) % TOASTER_ART.length];
  const s = size;
  const lw = LINE * 1.3;
  const clock = reducedMotion ? 0 : time;
  const hot = phase >= 3;
  const bounce = reducedMotion ? 0 : Math.abs(Math.sin(time * (hot ? 9 : 4))) * (hot ? 0.03 : 0.012) * s;
  shadow(context, x, y, 0.42 * s, 0.09 * s, 0.28 * (1 - scared));
  context.save();
  context.translate(x + scared * 0.5 * s, y - bounce);
  context.globalAlpha *= 1 - scared * 0.8;
  if (charge > 0 || hot) {
    const halo = context.createRadialGradient(0, -0.28 * s, 0, 0, -0.28 * s, 0.75 * s);
    halo.addColorStop(0, rgba(hot ? "#ff8a4d" : "#fff6c4", 0.25 + 0.5 * charge));
    halo.addColorStop(1, rgba(hot ? "#ff8a4d" : "#fff6c4", 0));
    context.fillStyle = halo;
    context.fillRect(-0.8 * s, -1.05 * s, 1.6 * s, 1.6 * s);
  }
  // Kabel z wtyczką (pokonanemu wtyczka wypada z gniazdka).
  stroke(
    context,
    [
      [-0.34 * s, -0.08 * s],
      [-0.5 * s, 0.02 * s],
      [-0.52 * s, -0.16 * s],
    ],
    INK,
    0.03 * s,
  );
  roundRect(context, -0.56 * s, -0.24 * s, 0.08 * s, 0.09 * s, 0.02 * s, "#fbf8ef", lw * 0.6);
  for (const dx of [-0.54, -0.51]) roundRect(context, dx * s, -0.28 * s, 0.012 * s, 0.04 * s, 0, "#8f99a8", lw * 0.3);
  // Grzanki w środku.
  for (const [index, dx] of [-0.12, 0.12].entries()) {
    const jump = Math.max(0, Math.sin(clock * (hot ? 8 : 3) + index * 1.6)) * (hot ? 0.13 : 0.05) * s;
    slice(context, dx * s, -0.6 * s - jump, 0.13 * s, TOAST, CRUST, lw * 0.8);
  }
  // Kółka.
  for (const dx of [-0.22, 0.22]) {
    ell(context, dx * s, -0.035 * s, 0.06 * s, 0.05 * s, "#4a4360", lw * 0.8);
    ell(context, dx * s, -0.035 * s, 0.022 * s, 0.018 * s, STEEL, 0);
  }
  // Obudowa.
  roundRect(context, -0.36 * s, -0.56 * s, 0.72 * s, 0.5 * s, 0.13 * s, art.body, lw);
  roundRect(context, -0.27 * s, -0.575 * s, 0.54 * s, 0.05 * s, 0.025 * s, "#4a4360", lw * 0.6);
  if (hot) roundRect(context, -0.25 * s, -0.565 * s, 0.5 * s, 0.028 * s, 0.014 * s, "#ff7a3d", 0);
  context.save();
  context.beginPath();
  context.rect(-0.36 * s, -0.17 * s, 0.72 * s, 0.11 * s);
  context.clip();
  roundRect(context, -0.36 * s, -0.56 * s, 0.72 * s, 0.5 * s, 0.13 * s, art.side, lw);
  context.restore();
  shine(context, -0.24 * s, -0.47 * s, 0.07 * s, 0.022 * s, -0.4, 0.85);
  // Dźwignia z boku i pokrętło „MOC: ZA DUŻO”.
  roundRect(context, 0.35 * s, (hot ? -0.24 : -0.42) * s, 0.09 * s, 0.05 * s, 0.02 * s, "#4a4360", lw * 0.6);
  // Buzia.
  const look = Math.sin(clock * 1.3) * 0.006 * s;
  eye(context, -0.11 * s + look, -0.36 * s, 0.062 * s, false);
  eye(context, 0.11 * s + look, -0.36 * s, 0.062 * s, false);
  ell(context, -0.21 * s, -0.27 * s, 0.035 * s, 0.02 * s, rgba("#ff7c9c", 0.85), 0);
  ell(context, 0.21 * s, -0.27 * s, 0.035 * s, 0.02 * s, rgba("#ff7c9c", 0.85), 0);
  if (phase >= 2)
    for (const side of [-1, 1])
      stroke(
        context,
        [
          [side * 0.19 * s, -0.47 * s],
          [side * 0.055 * s, -0.43 * s],
        ],
        INK,
        0.022 * s,
      );
  if (scared) ell(context, 0, -0.25 * s, 0.03 * s, 0.035 * s, "#6b2f4a", lw * 0.4);
  else
    stroke(
      context,
      [
        [-0.05 * s, (phase >= 2 ? -0.245 : -0.265) * s],
        [0, (phase >= 2 ? -0.27 : -0.235) * s],
        [0.05 * s, (phase >= 2 ? -0.245 : -0.265) * s],
      ],
      INK,
      0.018 * s,
    );
  // Krawat prezesa.
  poly(
    context,
    [
      [-0.035 * s, -0.2 * s],
      [0.035 * s, -0.2 * s],
      [0.022 * s, -0.155 * s],
      [0.055 * s, -0.05 * s],
      [0, -0.005 * s],
      [-0.055 * s, -0.05 * s],
      [-0.022 * s, -0.155 * s],
    ],
    art.tie,
    lw * 0.7,
  );
  ell(context, 0, -0.07 * s, 0.014 * s, 0.014 * s, "#fff6c4", 0);
  context.restore();
}
