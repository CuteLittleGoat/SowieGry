// Sowia Farma — rysunki Pralni pod Bąbelkiem (etap 4, PR2 — Analiza 10, rozdz. 5.1 i 8; styl grafik F3 —
// render/art/kit.js: kontur #3b2f4a, pastelowe kolory, biały błysk, okrągłe kształty). Jednostki świata: 1 = kafelek.
//
// `drawLaundry(context, x, bottom, w, { open, time })` — fasada na ulicy Sowiogrodu (5 kafelków szerokości, krawężnik
// `bottom`): miętowe ściany z kafelkami, lawendowy dach z pianką bąbelków pod okapem i rurką-kominem, szyld „Pralnia pod
// Bąbelkiem” z trzema bańkami, dwa okrągłe okna jak bęben pralki i drzwi pośrodku. Zamknięta (przed odnowieniem —
// PR3): okna i drzwi zabite deskami, na drzwiach kartka „Wkrótce otwarcie”, szyld wyblakły, bez baniek z komina.
// Otwarta: w oknach woda z praniem, klamka, z rurki lecą bańki (`time` — sekundy, do animacji; na ulicy 0); `sign`
// (PR5) — szyld z bąbelkiem: wielki bąbel na lewym końcu tabliczki z nazwą (`drawBubbleSign`).
// → `{ roof }` — trójkąt dachu (dla czapy śniegu i sopli w render/town.js).
import {
  INK,
  LINE,
  TAU,
  beak,
  ell,
  eye,
  fillStroke,
  poly,
  roundRect,
  shade,
  shadow,
  shine,
  star,
  stroke,
} from "./kit.js";
import { ROBOTS } from "../../data/laundry.js";

export const LAUNDRY_COLORS = Object.freeze({
  wall: "#bfeee0",
  tile: "#a6e3d1",
  roof: "#b9a7ee",
  foam: "#ffffff",
  bubble: "#cdeefe",
  ring: "#d9dde6",
  glass: "#bfe9f7",
  water: "#7fd0f0",
  door: "#7c6bb5",
  plank: "#d9a86c",
});

/** Bańka mydlana: jasnoniebieskie kółko z konturem i białym błyskiem. */
export function bubble(context, cx, cy, r, alpha = 1) {
  context.save();
  context.globalAlpha *= alpha;
  ell(context, cx, cy, r, r, LAUNDRY_COLORS.bubble, LINE * 0.7);
  shine(context, cx - r * 0.35, cy - r * 0.35, r * 0.28, r * 0.16, -0.6, 0.9);
  context.restore();
}

/** Deska na krzyż (zabite okno albo drzwi): środek (cx, cy), długość, kąt. */
function plank(context, cx, cy, length, angle) {
  context.save();
  context.translate(cx, cy);
  context.rotate(angle);
  roundRect(context, -length / 2, -0.07, length, 0.14, 0.04, LAUNDRY_COLORS.plank, LINE * 0.8);
  ell(context, -length / 2 + 0.1, 0, 0.025, 0.025, "#8a5a3b", 0);
  ell(context, length / 2 - 0.1, 0, 0.025, 0.025, "#8a5a3b", 0);
  context.restore();
}

// Napis wyśrodkowany czcionką Fredoka.
function label(context, value, x, y, size, color = INK) {
  context.fillStyle = color;
  context.font = `700 ${size}px Fredoka, system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(value, x, y);
}

/** Okrągłe okno jak bęben pralki (cx, cy — środek): szara obręcz, szybka, w otwartej pralni woda i skarpetka. */
function porthole(context, cx, cy, r, open, flip = false) {
  ell(context, cx, cy, r, r, LAUNDRY_COLORS.ring, LINE);
  ell(context, cx, cy, r * 0.74, r * 0.74, LAUNDRY_COLORS.glass, LINE * 0.8);
  if (open) {
    context.save();
    context.beginPath();
    context.arc(cx, cy, r * 0.74, 0, TAU);
    context.clip();
    context.fillStyle = LAUNDRY_COLORS.water;
    context.beginPath();
    context.moveTo(cx - r, cy + r);
    context.lineTo(cx - r, cy + r * 0.05);
    for (let step = 0; step <= 8; step += 1) {
      const px = cx - r + (step / 8) * r * 2;
      context.lineTo(px, cy + r * 0.05 + Math.sin(step * 1.6) * r * 0.06);
    }
    context.lineTo(cx + r, cy + r);
    context.closePath();
    context.fill();
    // Skarpetka w paski kręci się w bębnie.
    const side = flip ? -1 : 1;
    roundRect(
      context,
      cx - side * r * 0.3 - r * 0.12,
      cy - r * 0.35,
      r * 0.24,
      r * 0.5,
      r * 0.08,
      "#ff9fb2",
      LINE * 0.6,
    );
    roundRect(context, cx - side * r * 0.3 - r * 0.12, cy + r * 0.05, r * 0.4 * side, r * 0.18, r * 0.08, "#ff9fb2", 0);
    context.restore();
    bubble(context, cx + side * r * 0.25, cy - r * 0.2, r * 0.14);
  }
  shine(context, cx - r * 0.32, cy - r * 0.32, r * 0.22, r * 0.1, -0.7, 0.8);
  // Zawias obręczy.
  roundRect(
    context,
    cx + (flip ? r * 0.82 : -r * 1.02),
    cy - r * 0.18,
    r * 0.2,
    r * 0.36,
    r * 0.06,
    "#b7bccb",
    LINE * 0.6,
  );
  if (!open) {
    plank(context, cx, cy, r * 2.3, 0.55);
    plank(context, cx, cy, r * 2.3, -0.55);
  }
}

// Budynek Pralni pod Bąbelkiem na ulicy Sowiogrodu (`open` — odnowiona, `sign` — szyld z bąbelkiem; opis wyżej).
export function drawLaundry(context, x, bottom, w = 5, { open = false, time = 0, sign = false } = {}) {
  const top = bottom - 3.45;
  const roof = [
    [x - 0.05, top + 0.1],
    [x + w / 2, top - 1.15],
    [x + w + 0.05, top + 0.1],
  ];
  // Rurka-komin z bańkami (otwarta pralnia).
  roundRect(context, x + w * 0.72, top - 1.0, 0.36, 0.9, 0.1, "#9fb7c9", LINE * 0.9);
  ell(context, x + w * 0.72 + 0.18, top - 1.0, 0.24, 0.09, "#b7cbd9", LINE * 0.8);
  if (open) {
    for (let index = 0; index < 4; index += 1) {
      const rise = (time * 0.25 + index / 4) % 1;
      bubble(
        context,
        x + w * 0.72 + 0.18 + Math.sin((rise + index) * 5) * 0.18,
        top - 1.15 - rise * 1.0,
        0.09 + index * 0.025,
        1 - rise * 0.7,
      );
    }
  }
  // Ściany z kafelkami (jak w łazience).
  roundRect(context, x + 0.15, top, w - 0.3, bottom - top, 0.08, LAUNDRY_COLORS.wall);
  context.save();
  context.globalAlpha = 0.55;
  for (let row = 0; row < 6; row += 1)
    for (let col = 0; col < 8; col += 1) {
      const tx = x + 0.3 + col * ((w - 0.6) / 8) + (row % 2) * 0.12;
      const ty = top + 1.1 + row * 0.38;
      if (tx + 0.3 > x + w - 0.2 || ty > bottom - 0.2) continue;
      roundRect(context, tx, ty, 0.3, 0.26, 0.06, LAUNDRY_COLORS.tile, 0);
    }
  context.restore();
  // Dach i pianka bąbelków pod okapem.
  poly(context, roof, LAUNDRY_COLORS.roof, LINE * 1.1);
  for (let index = 0; index < 9; index += 1) {
    const fx = x + 0.1 + (index / 8) * (w - 0.2);
    ell(context, fx, top + 0.12, 0.2 + (index % 3) * 0.04, 0.15, LAUNDRY_COLORS.foam, LINE * 0.7);
  }
  // Szyld z nazwą i trzema bańkami.
  roundRect(context, x + 0.45, top + 0.38, w - 0.9, 0.62, 0.16, open ? "#fff6e3" : "#ece6da", LINE);
  label(
    context,
    "Pralnia pod Bąbelkiem",
    x + w / 2 + (open && sign ? 0.2 : 0),
    top + 0.69,
    0.24,
    open ? INK : "#7f768c",
  );
  // Szyld z bąbelkiem (PR5): wielki bąbel z bębnem pralki i gwiazdką na lewym końcu tabliczki.
  if (open && sign) drawBubbleSign(context, x + 0.62, top + 0.62, 0.4, { chains: false });
  else bubble(context, x + 0.5, top + 0.4, 0.13);
  bubble(context, x + w - 0.48, top + 0.42, 0.11);
  bubble(context, x + w - 0.3, top + 0.2, 0.07);
  // Okna-bębny i drzwi pośrodku.
  const cx = x + w / 2;
  porthole(context, x + 1.05, bottom - 1.5, 0.52, open, false);
  porthole(context, x + w - 1.05, bottom - 1.5, 0.52, open, true);
  roundRect(context, cx - 0.4, bottom - 1.88, 0.8, 1.88, 0.38, open ? LAUNDRY_COLORS.door : "#5e5288", LINE);
  ell(context, cx, bottom - 1.45, 0.2, 0.2, LAUNDRY_COLORS.glass, LINE * 0.7);
  shine(context, cx - 0.06, bottom - 1.52, 0.06, 0.03, -0.6, 0.8);
  if (open) {
    ell(context, cx + 0.26, bottom - 0.9, 0.05, 0.05, "#f4c542", LINE * 0.5);
  } else {
    plank(context, cx, bottom - 0.95, 1.0, 0.5);
    plank(context, cx, bottom - 0.95, 1.0, -0.5);
    // Kartka „Wkrótce otwarcie” na sznurku.
    stroke(
      context,
      [
        [cx - 0.18, bottom - 1.36],
        [cx, bottom - 1.52],
        [cx + 0.18, bottom - 1.36],
      ],
      INK,
      0.025,
    );
    roundRect(context, cx - 0.42, bottom - 1.38, 0.84, 0.38, 0.06, "#fffaf2", LINE * 0.7);
    label(context, "Wkrótce", cx, bottom - 1.27, 0.12);
    label(context, "otwarcie", cx, bottom - 1.12, 0.12);
  }
  // Wiaderko z bańkami przy drzwiach.
  roundRect(context, cx + 0.55, bottom - 0.42, 0.38, 0.42, 0.08, "#ff9fb2", LINE * 0.8);
  ell(context, cx + 0.74, bottom - 0.42, 0.19, 0.06, LAUNDRY_COLORS.foam, LINE * 0.6);
  if (open) bubble(context, cx + 0.8, bottom - 0.62, 0.08);
  return { roof };
}

// ---------- Wnętrze pralni (etap 4, PR3 — Analiza 10, rozdz. 7.2 i 8) ----------

// Rzeczy do prania (data/laundry.js, CLOTHES): kolor materiału i wzór — białe pranie jest jasne (krem, biel), kolorowe
// mocne, delikatne pastelowe (wełna, jedwab). Ten sam rysunek w koszu, w balii, na sznurku i w arkuszu kosza.
export const CLOTHES_LOOK = Object.freeze({
  koszula: Object.freeze({ shape: "shirt", color: "#fffaf2", trim: "#cfe3f4" }),
  podkoszulek: Object.freeze({ shape: "tee", color: "#ffffff", trim: "#e6e1ec" }),
  recznik: Object.freeze({ shape: "towel", color: "#ffffff", trim: "#8fd0f0" }),
  obrus: Object.freeze({ shape: "cloth", color: "#fffaf2", trim: "#e6e1ec" }),
  poszewka: Object.freeze({ shape: "pillow", color: "#f8f7ff", trim: "#f4c542" }),
  skarpetki: Object.freeze({ shape: "sock", color: "#ff9fb2", trim: "#ffffff" }),
  obrusKwiaty: Object.freeze({ shape: "cloth", color: "#fff1a8", trim: "#ff6f91" }),
  fartuch: Object.freeze({ shape: "apron", color: "#7cc576", trim: "#ffffff" }),
  czapka: Object.freeze({ shape: "cap", color: "#4d9de0", trim: "#ffffff" }),
  kombinezon: Object.freeze({ shape: "overalls", color: "#ff9d4d", trim: "#ffd166" }),
  sweterek: Object.freeze({ shape: "sweater", color: "#c9b6f2", trim: "#a991e6" }),
  szalik: Object.freeze({ shape: "scarf", color: "#ffb3c7", trim: "#ffffff" }),
  chusta: Object.freeze({ shape: "kerchief", color: "#b9e3f7", trim: "#ffffff" }),
  sukienka: Object.freeze({ shape: "dress", color: "#ffd1e3", trim: "#ffffff" }),
});

/**
 * Rzecz do prania `id` (środek (cx, cy), `size` — wysokość w kafelkach, `angle` — obrót; mokra — ciemniejsza,
 * z kropelką; `single` — jedna skarpetka zamiast pary, PR4). Nieznana rzecz — biała szmatka.
 */
export function drawClothing(context, id, cx, cy, size = 0.6, { angle = 0, wet = false, single = false } = {}) {
  const look = CLOTHES_LOOK[id] || { shape: "cloth", color: "#ffffff", trim: "#e6e1ec" };
  const color = wet ? mix(look.color) : look.color;
  const lw = LINE / size;
  context.save();
  context.translate(cx, cy);
  context.rotate(angle);
  context.scale(size, size);
  const body = (points) => poly(context, points, color, lw);
  switch (look.shape) {
    case "shirt":
    case "tee":
    case "sweater": {
      const long = look.shape !== "tee";
      body([
        [-0.22, -0.42],
        [-0.48, -0.3],
        [long ? -0.5 : -0.46, long ? 0.12 : -0.05],
        [-0.32, long ? 0.12 : -0.02],
        [-0.3, 0.45],
        [0.3, 0.45],
        [0.32, long ? 0.12 : -0.02],
        [long ? 0.5 : 0.46, long ? 0.12 : -0.05],
        [0.48, -0.3],
        [0.22, -0.42],
        [0, -0.32],
      ]);
      if (look.shape === "shirt") {
        stroke(
          context,
          [
            [0, -0.32],
            [0, 0.45],
          ],
          INK,
          lw * 0.7,
        );
        for (const by of [-0.12, 0.08, 0.28]) ell(context, 0.06, by, 0.03, 0.03, look.trim, lw * 0.5);
      } else if (look.shape === "sweater") {
        for (const by of [-0.1, 0.12, 0.34])
          stroke(
            context,
            [
              [-0.26, by],
              [0.26, by],
            ],
            look.trim,
            lw * 1.6,
          );
      } else roundRect(context, -0.12, -0.38, 0.24, 0.08, 0.04, look.trim, 0);
      break;
    }
    case "towel":
      roundRect(context, -0.32, -0.45, 0.64, 0.9, 0.06, color, lw);
      for (const by of [-0.28, 0.28]) roundRect(context, -0.32, by - 0.04, 0.64, 0.08, 0.02, look.trim, 0);
      break;
    case "cloth":
      roundRect(context, -0.45, -0.38, 0.9, 0.76, 0.05, color, lw);
      roundRect(context, -0.38, -0.31, 0.76, 0.62, 0.04, null, lw * 0.5);
      if (id === "obrusKwiaty")
        for (const [fx, fy] of [
          [-0.2, -0.12],
          [0.16, 0.12],
          [0.22, -0.16],
          [-0.12, 0.18],
        ])
          star(context, fx, fy, 0.08, 5, 0.5, look.trim, lw * 0.5);
      break;
    case "pillow":
      roundRect(context, -0.42, -0.3, 0.84, 0.6, 0.14, color, lw);
      star(context, -0.15, -0.02, 0.09, 5, 0.45, look.trim, lw * 0.5);
      star(context, 0.15, 0.08, 0.07, 5, 0.45, look.trim, lw * 0.5);
      break;
    case "sock":
      context.save();
      for (const dx of single ? [0] : [-0.16, 0.16]) {
        roundRect(context, dx - 0.12, -0.45, 0.24, 0.62, 0.1, color, lw);
        roundRect(context, dx - 0.12, 0.12, 0.34, 0.24, 0.12, color, lw);
        for (const by of [-0.3, -0.15]) roundRect(context, dx - 0.12, by, 0.24, 0.06, 0.02, look.trim, 0);
      }
      context.restore();
      break;
    case "apron":
      body([
        [-0.2, -0.45],
        [0.2, -0.45],
        [0.24, -0.1],
        [0.38, -0.08],
        [0.32, 0.45],
        [-0.32, 0.45],
        [-0.38, -0.08],
        [-0.24, -0.1],
      ]);
      roundRect(context, -0.16, 0.05, 0.32, 0.2, 0.04, look.trim, lw * 0.6);
      break;
    case "cap":
      ell(context, 0, 0.12, 0.46, 0.12, shade(color, -0.12), lw);
      context.beginPath();
      context.arc(0, 0.1, 0.34, Math.PI, TAU);
      context.closePath();
      fillStroke(context, color, lw);
      ell(context, 0, -0.26, 0.07, 0.07, look.trim, lw * 0.6);
      break;
    case "overalls":
      body([
        [-0.2, -0.45],
        [0.2, -0.45],
        [0.22, -0.12],
        [0.34, -0.1],
        [0.32, 0.45],
        [0.06, 0.45],
        [0, 0.08],
        [-0.06, 0.45],
        [-0.32, 0.45],
        [-0.34, -0.1],
        [-0.22, -0.12],
      ]);
      roundRect(context, -0.12, -0.32, 0.24, 0.16, 0.03, look.trim, lw * 0.6);
      break;
    case "scarf":
      roundRect(context, -0.14, -0.45, 0.28, 0.9, 0.08, color, lw);
      for (const by of [-0.2, 0.05, 0.3]) roundRect(context, -0.14, by, 0.28, 0.08, 0.02, look.trim, 0);
      break;
    case "kerchief":
      body([
        [-0.45, -0.3],
        [0.45, -0.3],
        [0, 0.42],
      ]);
      for (const [dx, dy] of [
        [-0.18, -0.16],
        [0.16, -0.14],
        [0, 0.08],
      ])
        ell(context, dx, dy, 0.04, 0.04, look.trim, 0);
      break;
    default:
      // sukienka
      body([
        [-0.14, -0.45],
        [0.14, -0.45],
        [0.18, -0.12],
        [0.42, 0.45],
        [-0.42, 0.45],
        [-0.18, -0.12],
      ]);
      roundRect(context, -0.2, -0.16, 0.4, 0.08, 0.03, look.trim, lw * 0.5);
  }
  shine(context, -0.18, -0.24, 0.1, 0.05, -0.5, 0.5);
  if (wet) ell(context, 0.3, 0.4, 0.05, 0.07, "#7fd0f0", lw * 0.5);
  context.restore();
}

/** Kolor mokrej rzeczy — trochę ciemniejszy. */
function mix(hex) {
  return shade(hex, -0.12);
}

/**
 * Wiklinowy kosz z praniem (środek dna (cx, bottom), szerokość `w`): na wierzchu do 3 rzeczy z `items`; `tag` —
 * kolor karteczki z boku (null — bez); `ready` — złożone, wyprasowane pranie (równy stosik z kokardką); `big` —
 * Wielkie pranie (PR7): różowa wstążka przez przód kosza z kokardą z lewej.
 */
export function drawBasket(context, cx, bottom, w = 0.8, { items = [], tag = null, ready = false, big = false } = {}) {
  const h = w * 0.55;
  shadow(context, cx, bottom, w * 0.5, w * 0.08);
  // Rzeczy wystające z kosza (za przednią ścianką).
  if (ready) {
    ["#fffaf2", CLOTHES_LOOK[items[0]]?.color || "#c9b6f2", "#ffffff"].forEach((color, index) =>
      roundRect(context, cx - w * 0.36, bottom - h - w * (0.08 + index * 0.1), w * 0.72, w * 0.11, w * 0.04, color),
    );
    ell(context, cx, bottom - h - w * 0.32, w * 0.08, w * 0.05, "#ff6f91", LINE * 0.7);
  } else
    items.slice(0, 3).forEach((id, index) =>
      drawClothing(context, id, cx + (index - 1) * w * 0.26, bottom - h - w * 0.06, w * 0.5, {
        angle: (index - 1) * 0.35,
      }),
    );
  // Wiklina: trapez z poziomymi splotami i uszami.
  poly(
    context,
    [
      [cx - w * 0.5, bottom - h],
      [cx + w * 0.5, bottom - h],
      [cx + w * 0.4, bottom],
      [cx - w * 0.4, bottom],
    ],
    "#e2b679",
    LINE,
  );
  context.strokeStyle = "#b8864e";
  context.lineWidth = w * 0.035;
  context.beginPath();
  for (let row = 1; row < 3; row += 1) {
    const y = bottom - h + (h * row) / 3;
    const inset = (w * 0.1 * row) / 3;
    context.moveTo(cx - w * 0.5 + inset, y);
    context.lineTo(cx + w * 0.5 - inset, y);
  }
  context.stroke();
  roundRect(context, cx - w * 0.52, bottom - h - w * 0.05, w * 1.04, w * 0.1, w * 0.05, "#d49a5c", LINE * 0.8);
  shine(context, cx - w * 0.28, bottom - h * 0.6, w * 0.07, h * 0.12, -0.3, 0.5);
  if (big) {
    roundRect(context, cx - w * 0.45, bottom - h * 0.56, w * 0.9, w * 0.09, w * 0.03, "#ff9fb2", LINE * 0.5);
    ell(context, cx - w * 0.37, bottom - h * 0.5, w * 0.1, w * 0.065, "#ff6f91", LINE * 0.6, -0.5);
    ell(context, cx - w * 0.19, bottom - h * 0.5, w * 0.1, w * 0.065, "#ff6f91", LINE * 0.6, 0.5);
    ell(context, cx - w * 0.28, bottom - h * 0.5, w * 0.045, w * 0.045, "#ffb3c7", LINE * 0.5);
  }
  if (tag) {
    roundRect(context, cx + w * 0.18, bottom - h * 0.78, w * 0.3, w * 0.22, w * 0.04, tag, LINE * 0.6);
    stroke(
      context,
      [
        [cx + w * 0.22, bottom - h * 0.78],
        [cx + w * 0.3, bottom - h - w * 0.02],
      ],
      INK,
      LINE * 0.5,
    );
  }
}

/** Balia z tarką (pralka na start): (x, y) — kafelek pod tylną ścianą; `washing` — piana i woda w ruchu. */
export function drawTub(context, x, y, { washing = false, time = 0 } = {}) {
  const cx = x + 0.5;
  shadow(context, cx, y + 0.94, 0.46, 0.08);
  // Tarka oparta o ścianę za balią.
  roundRect(context, cx + 0.05, y - 0.55, 0.36, 0.9, 0.06, "#d9a86c", LINE);
  roundRect(context, cx + 0.1, y - 0.42, 0.26, 0.55, 0.03, "#d9dde6", LINE * 0.7);
  context.strokeStyle = "#9aa3b5";
  context.lineWidth = 0.025;
  context.beginPath();
  for (let row = 0; row < 6; row += 1) {
    context.moveTo(cx + 0.12, y - 0.36 + row * 0.085);
    context.lineTo(cx + 0.34, y - 0.36 + row * 0.085);
  }
  context.stroke();
  // Drewniana balia z obręczami.
  poly(
    context,
    [
      [cx - 0.46, y + 0.22],
      [cx + 0.46, y + 0.22],
      [cx + 0.38, y + 0.92],
      [cx - 0.38, y + 0.92],
    ],
    "#c98f55",
    LINE,
  );
  for (const by of [0.4, 0.74])
    stroke(
      context,
      [
        [cx - 0.44 + by * 0.1, y + by],
        [cx + 0.44 - by * 0.1, y + by],
      ],
      "#8f9bb0",
      0.05,
    );
  ell(context, cx, y + 0.22, 0.46, 0.12, washing ? "#9fdcf5" : "#8a5a3b", LINE);
  if (washing) {
    const wobble = Math.sin(time * 6) * 0.03;
    for (const [dx, r] of [
      [-0.25, 0.1],
      [-0.05, 0.13],
      [0.18, 0.11],
      [0.32, 0.08],
    ])
      ell(context, cx + dx, y + 0.17 + wobble * (dx > 0 ? 1 : -1), r, r * 0.75, "#ffffff", LINE * 0.6);
    for (let index = 0; index < 3; index += 1) {
      const rise = (time * 0.6 + index / 3) % 1;
      bubble(
        context,
        cx - 0.2 + index * 0.2 + Math.sin(rise * 6 + index) * 0.05,
        y + 0.05 - rise * 0.6,
        0.05,
        1 - rise,
      );
    }
  }
}

/**
 * Pralka (poziomy 1–4, PR5): biała skrzynka z okrągłym bębnem; szybka — błękitna z żółtym piorunkiem, bąbelkowa —
 * miętowa z trzema bańkami na górze, tęczowa — kremowa z kolorowym paskiem.
 */
export function drawWasher(context, x, y, level = 1, { washing = false, time = 0 } = {}) {
  const cx = x + 0.5;
  const body = ["#ffffff", "#ffffff", "#e3f6ff", "#d8f3e6", "#fff6e3"][Math.min(4, level)];
  shadow(context, cx, y + 0.94, 0.44, 0.08);
  roundRect(context, x + 0.08, y - 0.2, 0.84, 1.1, 0.1, body, LINE);
  roundRect(context, x + 0.14, y - 0.14, 0.72, 0.18, 0.05, "#e6e1ec", LINE * 0.7);
  ell(context, x + 0.74, y - 0.05, 0.05, 0.05, "#ff9fb2", LINE * 0.5);
  if (level >= 4)
    ["#ff6b6b", "#ffd43b", "#69db7c", "#4dabf7"].forEach((color, index) =>
      roundRect(context, x + 0.2 + index * 0.1, y - 0.1, 0.08, 0.08, 0.02, color, 0),
    );
  else if (level === 3)
    for (const [bx, by, r] of [
      [0.26, -0.27, 0.08],
      [0.42, -0.3, 0.11],
      [0.6, -0.26, 0.07],
    ])
      bubble(context, x + bx, y + by, r);
  else if (level === 2)
    poly(
      context,
      [
        [x + 0.34, y - 0.13],
        [x + 0.26, y - 0.04],
        [x + 0.33, y - 0.04],
        [x + 0.28, y + 0.03],
        [x + 0.4, y - 0.07],
        [x + 0.33, y - 0.07],
      ],
      "#ffd43b",
      LINE * 0.5,
    );
  ell(context, cx, y + 0.45, 0.3, 0.3, LAUNDRY_COLORS.ring, LINE);
  ell(context, cx, y + 0.45, 0.22, 0.22, washing ? LAUNDRY_COLORS.water : LAUNDRY_COLORS.glass, LINE * 0.8);
  if (washing) {
    const turn = time * 5;
    for (let index = 0; index < 3; index += 1) {
      const angle = turn + (index * TAU) / 3;
      ell(context, cx + Math.cos(angle) * 0.11, y + 0.45 + Math.sin(angle) * 0.11, 0.06, 0.05, "#ffffff", 0);
    }
  }
  shine(context, cx - 0.09, y + 0.36, 0.06, 0.03, -0.6, 0.8);
}

/**
 * Deska do prasowania z żelazkiem: (x, y) — lewy kafelek, `w` — szerokość w kafelkach; żelazko z duszą (rozżarzone
 * okienko) albo parowe (`steamy`, PR5 — błękitny zbiorniczek i obłoczek pary).
 */
export function drawIroningBoard(context, x, y, w = 2, { steamy = false } = {}) {
  shadow(context, x + w / 2, y + 0.94, w * 0.42, 0.08);
  for (const [fx, tx] of [
    [0.3, w - 0.4],
    [w - 0.3, 0.4],
  ])
    stroke(
      context,
      [
        [x + fx, y + 0.35],
        [x + tx, y + 0.92],
      ],
      "#9aa3b5",
      0.05,
    );
  roundRect(context, x + 0.1, y + 0.2, w - 0.2, 0.2, 0.1, "#ffd1e3", LINE);
  for (let px = x + 0.3; px < x + w - 0.3; px += 0.25) ell(context, px, y + 0.3, 0.03, 0.03, "#ffffff", 0);
  // Żelazko z duszą (dusza — rozżarzone okienko).
  const ix = x + w - 0.7;
  poly(
    context,
    [
      [ix - 0.22, y + 0.2],
      [ix + 0.2, y + 0.2],
      [ix + 0.24, y + 0.02],
      [ix - 0.08, y - 0.02],
    ],
    "#9aa3b5",
    LINE,
  );
  roundRect(context, ix - 0.02, y - 0.06, 0.16, 0.08, 0.03, steamy ? LAUNDRY_COLORS.water : "#ff9d4d", LINE * 0.6);
  if (steamy) {
    ell(context, ix - 0.32, y + 0.06, 0.07, 0.055, "#ffffff", LINE * 0.5);
    ell(context, ix - 0.4, y - 0.05, 0.05, 0.04, "#ffffff", LINE * 0.5);
  }
  stroke(
    context,
    [
      [ix - 0.12, y - 0.04],
      [ix - 0.06, y - 0.18],
      [ix + 0.14, y - 0.18],
      [ix + 0.18, y - 0.04],
    ],
    INK,
    0.05,
  );
}

/** Sznurek na pranie między dwoma słupkami: od `x0` do `x1`, linia sznurka na wysokości `y`. */
export function drawLinePosts(context, x0, x1, y) {
  for (const px of [x0, x1]) {
    shadow(context, px, y + 1.4, 0.16, 0.05);
    roundRect(context, px - 0.07, y - 0.15, 0.14, 1.55, 0.04, "#b07a47", LINE);
  }
  context.strokeStyle = "#fffaf2";
  context.lineWidth = 0.05;
  context.beginPath();
  context.moveTo(x0, y);
  context.quadraticCurveTo((x0 + x1) / 2, y + 0.16, x1, y);
  context.stroke();
}

/**
 * Ściana między sklepem a podwórkiem z drzwiami tarasowymi (uwaga właściciela z 2026-12-15), rysowana z góry jak
 * reszta podłogi: na granicy `x` gruby pas muru (mięta w kafelki jak tylna ściana, ciemniejszy brzeg) od góry tylnej
 * ściany do rzędu `top − 1` włącznie i od rzędu `bottom` do `h`; w rzędach `top − 1` i `bottom` stałe szyby w białej
 * ramie, a na nie nasunięte dwa otwarte szklane skrzydła (wystają trochę w przejście, błysk, złoty uchwyt); między nimi
 * przejście z szyną na podłodze. Po stronie podwórka drewniany taras (deski), w sklepie różowa wycieraczka
 * z bąbelkiem. (x, top, bottom, h — kafelki; przejście to rzędy top … bottom − 1.)
 */
export function drawPatioWall(context, x, { top = 4, bottom = 7, h = 9 } = {}) {
  const half = 0.22;
  // Taras: deski od drzwi w stronę podwórka.
  shadow(context, x + 0.55, bottom + 0.12, 0.5, 0.05);
  roundRect(context, x + 0.06, top - 0.1, 0.94, bottom - top + 0.2, 0.06, "#e6b77e", LINE);
  for (let py = top + 0.26; py < bottom - 0.05; py += 0.34)
    stroke(
      context,
      [
        [x + 0.1, py],
        [x + 0.96, py],
      ],
      "#c98f55",
      0.03,
    );
  // Wycieraczka w sklepie przed drzwiami.
  roundRect(context, x - 0.9, top + 0.4, 0.62, bottom - top - 0.8, 0.1, "#ff9fb2", LINE);
  roundRect(context, x - 0.82, top + 0.5, 0.46, bottom - top - 1, 0.07, null, LINE * 0.5);
  ell(context, x - 0.59, (top + bottom) / 2, 0.13, 0.13, LAUNDRY_COLORS.bubble, LINE * 0.6);
  shine(context, x - 0.63, (top + bottom) / 2 - 0.05, 0.04, 0.025, -0.6, 0.8);
  // Szyna drzwi przesuwnych w przejściu.
  roundRect(context, x - 0.08, top, 0.16, bottom - top, 0.04, "#d5dde6", LINE * 0.6);
  stroke(
    context,
    [
      [x, top + 0.05],
      [x, bottom - 0.05],
    ],
    "#8a97a6",
    0.025,
  );
  // Mur: mięta w kafelki (co pół kafelka), ciemniejszy brzeg.
  const wall = (y0, y1) => {
    roundRect(context, x - half, y0, half * 2, y1 - y0, 0.05, LAUNDRY_COLORS.wall, LINE);
    context.strokeStyle = shade(LAUNDRY_COLORS.wall, -0.12);
    context.lineWidth = 0.025;
    context.beginPath();
    for (let py = Math.ceil(y0 * 2) / 2 + 0.5; py < y1 - 0.05; py += 0.5) {
      context.moveTo(x - half + 0.04, py);
      context.lineTo(x + half - 0.04, py);
    }
    context.moveTo(x, y0 + 0.05);
    context.lineTo(x, y1 - 0.05);
    context.stroke();
  };
  wall(-0.05, top - 1);
  wall(bottom + 1, h + 0.05);
  // Stałe szyby (rzędy top − 1 i bottom) i nasunięte na nie otwarte skrzydła.
  const pane = (y0, y1) => {
    roundRect(context, x - half, y0, half * 2, y1 - y0, 0.05, "#ffffff", LINE);
    roundRect(context, x - half + 0.06, y0 + 0.06, half * 2 - 0.12, y1 - y0 - 0.12, 0.03, LAUNDRY_COLORS.glass, 0);
    for (const at of [0.3, 0.55])
      stroke(
        context,
        [
          [x - half + 0.09, y0 + (y1 - y0) * at],
          [x + half - 0.09, y0 + (y1 - y0) * at - 0.16],
        ],
        "#ffffff",
        0.03,
      );
  };
  pane(top - 1, top);
  pane(bottom, bottom + 1);
  for (const [y0, y1] of [
    [top - 0.62, top + 0.38],
    [bottom - 0.38, bottom + 0.62],
  ]) {
    context.save();
    context.globalAlpha = 0.85;
    pane(y0, y1);
    context.restore();
    roundRect(context, x - half, y0, half * 2, y1 - y0, 0.05, null, LINE);
  }
  roundRect(context, x + half - 0.03, top + 0.12, 0.07, 0.18, 0.03, "#f4c542", LINE * 0.6);
  roundRect(context, x + half - 0.03, bottom - 0.3, 0.07, 0.18, 0.03, "#f4c542", LINE * 0.6);
}

/** Kółko postępu nad urządzeniem: zielony łuk `share` (0–1) na jasnym kółku. */
export function progressRing(context, cx, cy, r, share) {
  ell(context, cx, cy, r, r, "#fffaf2", LINE * 0.8);
  context.beginPath();
  context.moveTo(cx, cy);
  context.arc(cx, cy, r * 0.78, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, Math.min(1, share)));
  context.closePath();
  context.fillStyle = "#7cc576";
  context.fill();
}

/** Podskakujący znaczek „gotowe” (zielone kółko z ptaszkiem) nad urządzeniem albo koszem. */
export function readyBadge(context, cx, cy, time = 0) {
  const hop = Math.abs(Math.sin(time * 4)) * 0.08;
  ell(context, cx, cy - hop, 0.17, 0.17, "#7cc576", LINE);
  stroke(
    context,
    [
      [cx - 0.08, cy - hop],
      [cx - 0.02, cy - hop + 0.06],
      [cx + 0.09, cy - hop - 0.07],
    ],
    "#ffffff",
    0.045,
  );
}

// ---------- Minigra prasowania (etap 4, PR4 — Analiza 10, rozdz. 7.3) ----------

/**
 * Żelazko na desce w minigrze (środek stopy (cx, cy), `size` — długość stopy): z duszą — rozżarzone okienko, parowe
 * (`steamy`) — błękitny zbiorniczek; `steam` — trzy obłoczki pary przy czubku (bez ruchu — tylko gdy Sówka prasuje).
 */
export function drawIron(context, cx, cy, size = 0.5, { steamy = false, steam = false } = {}) {
  const s = size;
  shadow(context, cx, cy + s * 0.1, s * 0.55, s * 0.08);
  poly(
    context,
    [
      [cx - s * 0.58, cy],
      [cx + s * 0.5, cy],
      [cx + s * 0.56, cy - s * 0.42],
      [cx - s * 0.18, cy - s * 0.5],
    ],
    "#9aa3b5",
    LINE,
  );
  roundRect(context, cx - s * 0.6, cy - s * 0.09, s * 1.14, s * 0.11, s * 0.04, "#d9dde6", LINE * 0.7);
  roundRect(
    context,
    cx - s * 0.04,
    cy - s * 0.4,
    s * 0.36,
    s * 0.18,
    s * 0.06,
    steamy ? LAUNDRY_COLORS.water : "#ff9d4d",
    LINE * 0.6,
  );
  const handle = [
    [cx - s * 0.3, cy - s * 0.46],
    [cx - s * 0.18, cy - s * 0.84],
    [cx + s * 0.3, cy - s * 0.84],
    [cx + s * 0.4, cy - s * 0.46],
  ];
  stroke(context, handle, INK, s * 0.11);
  stroke(context, handle, "#ff9fb2", s * 0.06);
  shine(context, cx + s * 0.22, cy - s * 0.3, s * 0.08, s * 0.035, -0.5, 0.7);
  if (steam)
    for (const [dx, dy, r] of [
      [-0.66, -0.16, 0.13],
      [-0.82, -0.36, 0.1],
      [-0.72, -0.56, 0.07],
    ])
      ell(context, cx + dx * s, cy + dy * s, r * s, r * s * 0.8, "#ffffff", LINE * 0.5);
}

/**
 * Zagniecenie na prasowanej rzeczy: falista kreska długości `length` obrócona o `angle`, z jasnym brzegiem; `strength`
 * (0–1) — ile zostało do wyprasowania (po pierwszym przejściu żelazka z duszą — bledsze; 0 — nie rysuje).
 */
export function drawCrease(context, x, y, length = 0.36, angle = 0, strength = 1) {
  if (strength <= 0) return;
  const wave = (shift) => {
    const half = length / 2;
    context.beginPath();
    context.moveTo(-half, shift);
    for (let index = 0; index < 3; index += 1) {
      const x0 = -half + (length * index) / 3;
      const x1 = x0 + length / 3;
      context.quadraticCurveTo((x0 + x1) / 2, shift + (index % 2 ? 0.06 : -0.06), x1, shift);
    }
    context.stroke();
  };
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.lineCap = "round";
  context.globalAlpha = 0.3 + 0.6 * Math.min(1, strength);
  context.strokeStyle = "rgba(255, 255, 255, 0.9)";
  context.lineWidth = LINE * 0.6;
  wave(0.035);
  context.strokeStyle = INK;
  context.lineWidth = LINE * 0.8;
  wave(0);
  context.restore();
}

// ---------- Urządzenia z ulepszeń (etap 4, PR5 — Analiza 10, rozdz. 5.6) ----------

/** Kawałek prania w bębnie albo w szafie: kolor rzeczy `id` (plamka materiału). */
const clothColor = (id) => CLOTHES_LOOK[id]?.color || "#ffffff";

/**
 * Suszarka (`level` 1 — Suszarka bębnowa: lawendowa skrzynka z okrągłymi drzwiczkami jak pralka, pokrętło i czerwona
 * lampka; 2 — Szafa suszarnicza: wysoka brzoskwiniowa szafa z dwiema szklanymi szybkami i kratką na górze). (x, y) —
 * kafelek pod tylną ścianą. `loads` — rzeczy na wierzchu suszonych koszy (po jednej na miejsce; null — puste miejsce);
 * w trakcie suszenia pranie kręci się w bębnie, a nad suszarką drży ciepłe powietrze (w szafie — pranie kołysze się na
 * wieszaku za ciepło świecącą szybką).
 */
export function drawDryer(context, x, y, level = 1, { loads = [], time = 0 } = {}) {
  const cx = x + 0.5;
  const drying = loads.some(Boolean);
  if (level >= 2) {
    shadow(context, cx, y + 0.94, 0.48, 0.08);
    roundRect(context, x + 0.04, y - 0.85, 0.92, 1.75, 0.1, "#ffe3c7", LINE);
    // Kratka wentylacji i lampka.
    roundRect(context, x + 0.14, y - 0.78, 0.56, 0.2, 0.05, "#f2c9a0", LINE * 0.7);
    for (let index = 0; index < 4; index += 1)
      stroke(
        context,
        [
          [x + 0.2 + index * 0.13, y - 0.73],
          [x + 0.2 + index * 0.13, y - 0.63],
        ],
        "#c98f55",
        0.025,
      );
    ell(context, x + 0.82, y - 0.68, 0.05, 0.05, drying ? "#ff6b6b" : "#e6e1ec", LINE * 0.5);
    // Dwie szklane szybki — w każdej wieszak z rzeczą z kosza.
    [0, 1].forEach((spot) => {
      const left = x + 0.1 + spot * 0.41;
      const glass = drying && loads[spot] ? "#ffe9a8" : LAUNDRY_COLORS.glass;
      roundRect(context, left, y - 0.48, 0.38, 1.24, 0.08, glass, LINE * 0.8);
      stroke(
        context,
        [
          [left + 0.08, y - 0.36],
          [left + 0.3, y - 0.36],
        ],
        "#9aa3b5",
        0.03,
      );
      if (loads[spot]) {
        const sway = time ? Math.sin(time * 3 + spot) * 0.08 : 0;
        drawClothing(context, loads[spot], left + 0.19, y - 0.02, 0.5, { angle: sway });
      }
      shine(context, left + 0.1, y - 0.3, 0.04, 0.12, 0, 0.6);
      ell(context, left + (spot ? 0.06 : 0.32), y + 0.16, 0.03, 0.03, "#f4c542", LINE * 0.4);
    });
  } else {
    shadow(context, cx, y + 0.94, 0.44, 0.08);
    roundRect(context, x + 0.08, y - 0.2, 0.84, 1.1, 0.1, "#e9defc", LINE);
    roundRect(context, x + 0.14, y - 0.14, 0.72, 0.18, 0.05, "#d6c8f5", LINE * 0.7);
    ell(context, x + 0.3, y - 0.05, 0.06, 0.06, "#ffd166", LINE * 0.5);
    stroke(
      context,
      [
        [x + 0.3, y - 0.05],
        [x + 0.33, y - 0.1],
      ],
      INK,
      0.02,
    );
    ell(context, x + 0.74, y - 0.05, 0.05, 0.05, drying ? "#ff6b6b" : "#e6e1ec", LINE * 0.5);
    ell(context, cx, y + 0.45, 0.3, 0.3, LAUNDRY_COLORS.ring, LINE);
    ell(context, cx, y + 0.45, 0.22, 0.22, drying ? "#ffe9a8" : LAUNDRY_COLORS.glass, LINE * 0.8);
    if (drying) {
      // Pranie przewraca się w bębnie (trzy kawałki w kolorze rzeczy).
      const turn = time * 3;
      for (let index = 0; index < 3; index += 1) {
        const angle = turn + (index * TAU) / 3;
        ell(
          context,
          cx + Math.cos(angle) * 0.1,
          y + 0.45 + Math.sin(angle) * 0.1,
          0.07,
          0.05,
          clothColor(loads[0]),
          LINE * 0.5,
          angle,
        );
      }
    }
    shine(context, cx - 0.09, y + 0.36, 0.06, 0.03, -0.6, 0.8);
  }
  // Ciepłe powietrze nad suszarką bębnową (trzy drżące falki; w szafie świecą ciepło szybki).
  if (drying && level < 2) {
    const top = y - 0.25;
    context.save();
    context.globalAlpha = 0.55;
    for (let index = 0; index < 3; index += 1) {
      const wx = x + 0.25 + index * 0.25;
      const lift = time ? ((time * 0.8 + index / 3) % 1) * 0.12 : 0;
      stroke(
        context,
        [
          [wx, top - lift],
          [wx + 0.05, top - 0.08 - lift],
          [wx - 0.03, top - 0.16 - lift],
          [wx + 0.02, top - 0.24 - lift],
        ],
        "#ff9d4d",
        0.03,
      );
    }
    context.restore();
  }
}

/**
 * Maszyna do szycia na stoliku (PR5): (x, y) — kafelek. Różowa maszyna z kołem z boku, szpulką nici na górze i igłą nad
 * kawałkiem materiału w kratkę.
 */
export function drawSewingMachine(context, x, y) {
  const cx = x + 0.5;
  shadow(context, cx, y + 0.95, 0.42, 0.07);
  // Stolik.
  for (const lx of [x + 0.16, x + 0.78]) roundRect(context, lx, y + 0.5, 0.07, 0.44, 0.03, "#a8723f", LINE * 0.7);
  roundRect(context, x + 0.06, y + 0.42, 0.88, 0.12, 0.05, "#c98f55", LINE);
  // Materiał pod igłą.
  roundRect(context, x + 0.12, y + 0.3, 0.42, 0.14, 0.03, "#fff1a8", LINE * 0.6);
  for (const px of [0.2, 0.3, 0.4, 0.5])
    stroke(
      context,
      [
        [x + px, y + 0.31],
        [x + px, y + 0.43],
      ],
      "#ff9fb2",
      0.02,
    );
  // Maszyna: podstawa, słupek z prawej, ramię u góry, głowica z igłą z lewej.
  roundRect(context, x + 0.14, y + 0.3, 0.72, 0.1, 0.04, "#ff9fb2", LINE * 0.8);
  roundRect(context, x + 0.58, y - 0.02, 0.22, 0.36, 0.06, "#ffb3c7", LINE);
  roundRect(context, x + 0.18, y - 0.06, 0.62, 0.16, 0.07, "#ffb3c7", LINE);
  roundRect(context, x + 0.18, y + 0.04, 0.14, 0.16, 0.04, "#ffb3c7", LINE * 0.8);
  stroke(
    context,
    [
      [x + 0.25, y + 0.2],
      [x + 0.25, y + 0.32],
    ],
    "#9aa3b5",
    0.025,
  );
  // Koło z boku i szpulka nici na górze.
  ell(context, x + 0.86, y + 0.08, 0.09, 0.09, "#d9dde6", LINE * 0.8);
  ell(context, x + 0.86, y + 0.08, 0.03, 0.03, "#9aa3b5", 0);
  roundRect(context, x + 0.42, y - 0.2, 0.14, 0.15, 0.03, "#7fd0f0", LINE * 0.7);
  roundRect(context, x + 0.4, y - 0.22, 0.18, 0.04, 0.02, "#c98f55", LINE * 0.5);
  roundRect(context, x + 0.4, y - 0.06, 0.18, 0.04, 0.02, "#c98f55", LINE * 0.5);
  stroke(
    context,
    [
      [x + 0.42, y - 0.12],
      [x + 0.3, y - 0.04],
      [x + 0.25, y + 0.06],
    ],
    "#4dabf7",
    0.015,
  );
  shine(context, x + 0.3, y - 0.01, 0.08, 0.025, 0, 0.7);
}

/**
 * Magiel (PR5 — zamiast deski do prasowania): (x, y) — lewy kafelek, `w` — szerokość. Drewniana rama z dwoma wałkami,
 * korba z kołem i złożone gładkie pranie na stoliczku.
 */
export function drawMangle(context, x, y, w = 2) {
  const cx = x + w / 2;
  shadow(context, cx, y + 0.95, w * 0.42, 0.08);
  // Nogi i rama.
  for (const lx of [x + 0.3, x + w - 0.42]) roundRect(context, lx, y + 0.1, 0.12, 0.84, 0.04, "#a8723f", LINE * 0.8);
  roundRect(context, x + 0.22, y + 0.02, w - 0.56, 0.16, 0.05, "#c98f55", LINE);
  // Dwa wałki.
  for (const ry of [0.24, 0.46]) {
    roundRect(context, x + 0.4, y + ry, w - 0.9, 0.2, 0.1, "#fffaf2", LINE * 0.9);
    shine(context, x + 0.7, y + ry + 0.05, 0.18, 0.025, 0, 0.6);
  }
  // Korba z kołem po prawej.
  ell(context, x + w - 0.36, y + 0.4, 0.2, 0.2, "#d9dde6", LINE);
  for (let index = 0; index < 4; index += 1) {
    const angle = (index * TAU) / 4 + 0.4;
    stroke(
      context,
      [
        [x + w - 0.36, y + 0.4],
        [x + w - 0.36 + Math.cos(angle) * 0.16, y + 0.4 + Math.sin(angle) * 0.16],
      ],
      "#9aa3b5",
      0.03,
    );
  }
  stroke(
    context,
    [
      [x + w - 0.36, y + 0.4],
      [x + w - 0.16, y + 0.24],
    ],
    INK,
    0.05,
  );
  ell(context, x + w - 0.14, y + 0.22, 0.05, 0.05, "#ff9fb2", LINE * 0.6);
  // Złożone pranie na stoliczku z lewej.
  roundRect(context, x + 0.02, y + 0.62, 0.36, 0.08, 0.03, "#c98f55", LINE * 0.7);
  roundRect(context, x + 0.06, y + 0.5, 0.28, 0.12, 0.03, "#ffd1e3", LINE * 0.7);
  roundRect(context, x + 0.08, y + 0.4, 0.24, 0.1, 0.03, "#b9e3f7", LINE * 0.7);
}

/**
 * Szyld z bąbelkiem (PR5) na tabliczce pralni na ulicy: wielka bańka (środek (cx, cy), promień `r`), w środku bęben
 * pralki z wodą i gwiazdka, obok dwie małe bańki; `chains` — wisi na dwóch łańcuszkach (ikona w Stolarni).
 */
export function drawBubbleSign(context, cx, cy, r = 0.27, { chains = true } = {}) {
  if (chains)
    for (const dx of [-0.5, 0.5])
      stroke(
        context,
        [
          [cx + dx * r, cy - r * 1.05],
          [cx + dx * r * 0.8, cy - r * 0.7],
        ],
        "#9aa3b5",
        0.03,
      );
  ell(context, cx, cy, r, r, LAUNDRY_COLORS.bubble, LINE);
  ell(context, cx, cy, r * 0.62, r * 0.62, LAUNDRY_COLORS.ring, LINE * 0.8);
  ell(context, cx, cy, r * 0.45, r * 0.45, LAUNDRY_COLORS.water, LINE * 0.6);
  star(context, cx, cy, r * 0.24, 5, 0.45, "#fff1a8", LINE * 0.5);
  shine(context, cx - r * 0.45, cy - r * 0.45, r * 0.22, r * 0.12, -0.6, 0.9);
  bubble(context, cx + r * 1.2, cy - r * 0.5, r * 0.32);
  bubble(context, cx - r * 1.25, cy + r * 0.2, r * 0.24);
}

/** Szpulka nici (ikona przedmiotu `nici`, PR5) w kafelku 0–1: drewniana szpulka z błękitną nitką i igłą. */
export function paintSpool(context) {
  shadow(context, 0.5, 0.88, 0.3, 0.05);
  roundRect(context, 0.3, 0.22, 0.4, 0.6, 0.06, "#4dabf7", LINE);
  context.strokeStyle = "#a5d8ff";
  context.lineWidth = 0.025;
  context.beginPath();
  for (let row = 0; row < 7; row += 1) {
    context.moveTo(0.32, 0.28 + row * 0.08);
    context.lineTo(0.68, 0.25 + row * 0.08);
  }
  context.stroke();
  roundRect(context, 0.22, 0.14, 0.56, 0.1, 0.04, "#d9a86c", LINE);
  roundRect(context, 0.22, 0.8, 0.56, 0.1, 0.04, "#d9a86c", LINE);
  // Luźna nitka i igła.
  stroke(
    context,
    [
      [0.68, 0.5],
      [0.86, 0.6],
      [0.8, 0.8],
    ],
    "#4dabf7",
    0.025,
  );
  stroke(
    context,
    [
      [0.7, 0.86],
      [0.92, 0.66],
    ],
    "#9aa3b5",
    0.035,
  );
  shine(context, 0.38, 0.36, 0.04, 0.12, 0, 0.6);
}

/** Rysunek w środku kafelka 0–1 pomniejszony `scale` razy wokół (0,5; 0,5) — ikony urządzeń w sklepach. */
function scaled(context, scale, draw) {
  context.save();
  context.translate(0.5, 0.5);
  context.scale(scale, scale);
  context.translate(-0.5, -0.5);
  draw();
  context.restore();
}

/**
 * Ikona urządzenia pralni w sklepach (klucz `sprzet:<id>`, PR5) w kafelku 0–1: `pralka-1` … `pralka-4`, `pralki`,
 * `suszarka-1`, `suszarka-2`, `maszyna`, `lada-1`, `lada-2`, `szyld`, `zelazko`, `zelazko-parowe`, `magiel`, sowy-roboty
 * (PR6) `trybik`, `zebatka`, `srubka` i Dłuższy sznurek (2026-12-15) `sznurek-1`, `sznurek-2`.
 * → true, gdy to urządzenie pralni.
 */
export function paintLaundryGear(context, id) {
  const [kind, level] = String(id).split("-");
  if (kind === "pralka" && Number(level) >= 1) {
    scaled(context, 0.68, () => drawWasher(context, 0, 0.225, Number(level)));
    return true;
  }
  if (id === "pralki") {
    scaled(context, 0.6, () => {
      drawWasher(context, -0.28, 0.08, 1);
      drawWasher(context, 0.28, 0.2, 1);
    });
    return true;
  }
  if (kind === "suszarka" && Number(level) >= 1) {
    if (Number(level) >= 2) scaled(context, 0.5, () => drawDryer(context, 0, 0.42, 2));
    else scaled(context, 0.7, () => drawDryer(context, 0, 0.12, 1));
    return true;
  }
  if (id === "maszyna") {
    scaled(context, 0.8, () => drawSewingMachine(context, 0, 0.14));
    return true;
  }
  if (kind === "lada") {
    const shelves = Number(level) >= 2;
    shadow(context, 0.5, 0.9, 0.44, 0.05);
    if (shelves) {
      roundRect(context, 0.08, 0.3, 0.84, 0.06, 0.03, "#c98f55", LINE * 0.8);
      drawBasket(context, 0.3, 0.3, 0.3, { items: ["recznik"] });
      drawBasket(context, 0.7, 0.3, 0.3, { items: ["sweterek"] });
    }
    roundRect(context, 0.06, 0.62, 0.88, 0.26, 0.04, "#c98f55", LINE);
    roundRect(context, 0.04, 0.58, 0.92, 0.07, 0.03, "#e0b07a", LINE * 0.8);
    drawBasket(context, 0.3, 0.6, shelves ? 0.3 : 0.36, { items: ["skarpetki"] });
    drawBasket(context, 0.7, 0.6, shelves ? 0.3 : 0.36, { items: ["koszula"] });
    return true;
  }
  if (id === "szyld") {
    drawBubbleSign(context, 0.5, 0.54, 0.3);
    return true;
  }
  // Dłuższy sznurek (2026-12-15): słupki ze sznurkiem i 4 albo 5 rzeczami na nim.
  if (kind === "sznurek" && Number(level) >= 1) {
    const pieces = ["koszula", "skarpetki", "recznik", "sukienka", "czapka"].slice(0, 3 + Number(level));
    scaled(context, 0.92, () => {
      for (const px of [0.06, 0.94]) {
        shadow(context, px, 0.9, 0.07, 0.025);
        roundRect(context, px - 0.035, 0.22, 0.07, 0.68, 0.02, "#b07a47", LINE * 0.7);
      }
      for (const [color, width] of [
        [INK, 0.06],
        ["#fffaf2", 0.03],
      ]) {
        context.strokeStyle = color;
        context.lineWidth = width;
        context.beginPath();
        context.moveTo(0.06, 0.3);
        context.quadraticCurveTo(0.5, 0.42, 0.94, 0.3);
        context.stroke();
      }
      const size = pieces.length > 4 ? 0.24 : 0.28;
      pieces.forEach((piece, at) => {
        const t = (at + 0.5) / pieces.length;
        const cx = 0.06 + t * 0.88;
        const rope = 0.3 + 0.24 * t * (1 - t);
        drawClothing(context, piece, cx, rope + size * 0.57, size);
        ell(context, cx, rope + 0.01, 0.02, 0.03, "#d9a86c", LINE * 0.4);
      });
    });
    return true;
  }
  if (id === "zelazko" || id === "zelazko-parowe") {
    const steamy = id === "zelazko-parowe";
    drawIron(context, steamy ? 0.58 : 0.52, 0.78, steamy ? 0.66 : 0.74, { steamy, steam: steamy });
    return true;
  }
  if (Object.hasOwn(ROBOTS, id)) {
    scaled(context, 0.9, () => drawRobot(context, 0, 0.02, ROBOTS[id], { mode: "pracuje" }));
    return true;
  }
  if (id === "magiel") {
    scaled(context, 0.5, () => drawMangle(context, -0.5, 0.05, 2));
    return true;
  }
  return false;
}

// ---------- Sowy-roboty (etap 4, PR6 — Analiza 10, rozdz. 5.7) ----------

/**
 * Sowa-robot (`look` — { color }; (x, y) — kafelek, stoi na dole kafelka): okrągła blaszana sówka w pastelowym
 * kolorze z jaśniejszym brzuszkiem i nitami, oczy-lampki, pomarańczowy dziobek, sprężynka zamiast czubka, kluczyk do
 * nakręcania z boku i blaszane łapki. `mode`: "spi" — zgaszone, zamknięte oczy i „Zzz”; "pracuje" — świecące oczy,
 * kluczyk się kręci, sówka lekko podskakuje i puszcza obłoczki pary; "zaciety" — oczy-krzyżyki i migająca iskierka
 * nad głową. `time` — sekundy (0 — bez ruchu).
 */
export function drawRobot(context, x, y, look, { mode = "spi", time = 0 } = {}) {
  const cx = x + 0.5;
  const working = mode === "pracuje";
  const hop = working && time ? Math.abs(Math.sin(time * 5)) * 0.04 : 0;
  const cy = y + 0.56 - hop;
  const color = look?.color || "#d9dde6";
  shadow(context, cx, y + 0.94, 0.28, 0.06);
  // Kluczyk do nakręcania z boku (kręci się przy pracy).
  context.save();
  context.translate(cx + 0.3, cy + 0.02);
  context.rotate(working && time ? time * 4 : 0.3);
  roundRect(context, 0, -0.025, 0.12, 0.05, 0.02, "#f4c542", LINE * 0.6);
  ell(context, 0.15, -0.05, 0.05, 0.035, "#f4c542", LINE * 0.6);
  ell(context, 0.15, 0.05, 0.05, 0.035, "#f4c542", LINE * 0.6);
  context.restore();
  // Łapki, ciało, brzuszek z nitami, skrzydełka.
  for (const fx of [-0.1, 0.1]) roundRect(context, cx + fx - 0.05, y + 0.84, 0.1, 0.07, 0.03, "#9aa3b5", LINE * 0.6);
  ell(context, cx, cy, 0.3, 0.32, color, LINE);
  ell(context, cx, cy + 0.1, 0.17, 0.16, shade(color, 0.35), LINE * 0.6);
  for (const [rx, ry] of [
    [-0.24, -0.02],
    [0.24, -0.02],
    [-0.16, 0.22],
    [0.16, 0.22],
  ])
    ell(context, cx + rx, cy + ry, 0.022, 0.022, "#d9dde6", LINE * 0.4);
  for (const side of [-1, 1])
    ell(context, cx + side * 0.29, cy + 0.08, 0.06, 0.13, shade(color, -0.12), LINE * 0.7, side * 0.25);
  // Sprężynka zamiast czubka.
  stroke(
    context,
    [
      [cx, cy - 0.31],
      [cx - 0.05, cy - 0.35],
      [cx + 0.05, cy - 0.39],
      [cx - 0.05, cy - 0.43],
      [cx + 0.05, cy - 0.47],
    ],
    "#9aa3b5",
    0.03,
  );
  ell(context, cx + 0.05, cy - 0.49, 0.035, 0.035, "#ff9fb2", LINE * 0.5);
  // Oczy-lampki i dziobek.
  for (const side of [-1, 1]) {
    const ex = cx + side * 0.11;
    const ey = cy - 0.08;
    ell(context, ex, ey, 0.085, 0.085, "#e6e1ec", LINE * 0.7);
    if (mode === "spi") eye(context, ex, ey + 0.02, 0.06, true);
    else if (mode === "zaciety") {
      for (const turn of [1, -1])
        stroke(
          context,
          [
            [ex - 0.04, ey - 0.04 * turn],
            [ex + 0.04, ey + 0.04 * turn],
          ],
          INK,
          0.025,
        );
    } else {
      ell(context, ex, ey, 0.06, 0.06, "#fff1a8", LINE * 0.5);
      ell(context, ex, ey, 0.03, 0.03, "#ffd166", 0);
    }
  }
  beak(context, cx, cy, 0.04);
  shine(context, cx - 0.14, cy - 0.2, 0.06, 0.03, -0.6, 0.8);
  if (mode === "spi") {
    // „Zzz” nad głową.
    label(context, "Z", cx + 0.22, cy - 0.42, 0.14);
    label(context, "z", cx + 0.33, cy - 0.55, 0.11);
  } else if (mode === "zaciety") {
    const twinkle = time ? 0.75 + Math.abs(Math.sin(time * 6)) * 0.4 : 1;
    star(context, cx - 0.2, cy - 0.47, 0.13 * twinkle, 4, 0.42, "#ffe066", LINE * 0.6);
    star(context, cx - 0.04, cy - 0.6, 0.07 * twinkle, 4, 0.42, "#ff9d4d", LINE * 0.5);
  } else if (time) {
    // Obłoczki pary nad sprężynką.
    const rise = (time * 0.7) % 1;
    context.save();
    context.globalAlpha *= 1 - rise;
    ell(context, cx + 0.12, cy - 0.5 - rise * 0.3, 0.05 + rise * 0.04, 0.04 + rise * 0.03, "#ffffff", LINE * 0.4);
    context.restore();
  }
}
