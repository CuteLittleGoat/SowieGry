// Sowia Farma — ikony dań z kuchni i składników ze sklepu (etap 4, KU2; Analiza 10, rozdz. 8). Jeden „przepis
// rysunku”: naczynie (miska, talerz, kubek, słoik, naczynie do zapiekania, szklanka, pucharek, kawałek ciasta, tarta,
// ciasteczka, garnek, deska, papilotki, stos placków; od Z3 — patelnia, naleśniki, pierogi, babeczki) + kolor
// zawartości + dodatki (kropki, listki, plasterki, kostki, paski, kleks śmietany, gwiazdki, poświata) + para nad
// gorącym. Każde danie ma inny zestaw (test i atlas pilnują, żeby dwa dania nie wyglądały tak samo; od L6 także pięć
// leśnych przysmaków z runa). Styl naklejek Farmy: kontur #3b2f4a, pastelowe kolory, biały błysk.
//
// Jak w render/art/items.js — rysowanie w KWADRACIE JEDNOSTKOWYM (0, 0)–(1, 1).
import { INK, LINE, ell, leaf, poly, roundRect, shade, shadow, shine, stalk, star, stroke } from "./kit.js";

const CREAM = "#fff6e3";
const STEAM = "#d9d2e6";

/** Para nad gorącym daniem: dwa faliste pasemka nad (x, y). */
function steam(context, x, y) {
  for (const [dx, h] of [
    [-0.07, 0.15],
    [0.07, 0.12],
  ]) {
    stroke(
      context,
      [
        [x + dx, y],
        [x + dx + 0.05, y - h * 0.55],
        [x + dx, y - h],
      ],
      STEAM,
      0.032,
    );
  }
}

// ---------- Dodatki (na powierzchni s = { x, y, rx, ry }) ----------

const at = (s, [fx, fy]) => [s.x + fx * s.rx, s.y + fy * s.ry];

/**
 * Dodatek: { kind, color, at: [[fx, fy]…] (ułamki promieni powierzchni), r?, angle? }:
 * "dots" — kulki (groszek, jagody), "slices" — plasterki z jaśniejszym środkiem, "cubes" — kostki, "shreds" — paski,
 * "leaf" — listki, "wedge" — kawałek arbuza, "dollop" — kleks śmietany, "swirl" — zawijas, "stars" — gwiazdki, "drizzle" — polewa zygzakiem.
 */
function topping(context, s, t) {
  const r = t.r || 0.045;
  for (const [index, point] of t.at.entries()) {
    const [x, y] = at(s, point);
    if (t.kind === "dots") ell(context, x, y, r, r * 0.9, t.color, LINE * 0.6);
    else if (t.kind === "slices") {
      ell(context, x, y, r, r * 0.75, t.color, LINE * 0.6);
      ell(context, x, y, r * 0.55, r * 0.4, t.inner || shade(t.color, 0.55), 0);
    } else if (t.kind === "cubes")
      roundRect(context, x - r, y - r * 0.8, r * 2, r * 1.6, r * 0.35, t.color, LINE * 0.6);
    else if (t.kind === "shreds")
      stalk(
        context,
        [
          [x - r, y + r * 0.3],
          [x, y - r * 0.4],
          [x + r, y + r * 0.2],
        ],
        t.color,
        0.03,
        LINE * 0.5,
      );
    else if (t.kind === "leaf")
      leaf(context, x, y, r * 2.4, r * 0.9, (t.angle || 0.9) * (index % 2 ? -1 : 1), t.color, { lw: LINE * 0.6 });
    else if (t.kind === "dollop") {
      ell(context, x, y, r * 1.5, r, t.color || CREAM, LINE * 0.6);
      ell(context, x + r * 0.2, y - r * 0.6, r * 0.8, r * 0.55, t.color || CREAM, LINE * 0.6);
      shine(context, x - r * 0.5, y - r * 0.2, r * 0.35, r * 0.2, -0.3, 0.8);
    } else if (t.kind === "swirl") {
      context.beginPath();
      for (let step = 0; step <= 24; step += 1) {
        const angle = step * 0.55;
        const radius = r * (0.25 + step * 0.06);
        context.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius * 0.45);
      }
      context.lineWidth = 0.026;
      context.strokeStyle = t.color || CREAM;
      context.lineCap = "round";
      context.stroke();
    } else if (t.kind === "wedge") {
      // Kawałek arbuza na brzegu szklanki: zielona skórka, czerwony miąższ, pestki.
      context.beginPath();
      context.arc(x, y, r, 0, Math.PI);
      context.closePath();
      context.fillStyle = "#7cc96a";
      context.fill();
      context.lineWidth = LINE * 0.6;
      context.strokeStyle = INK;
      context.stroke();
      context.beginPath();
      context.arc(x, y, r * 0.78, 0, Math.PI);
      context.closePath();
      context.fillStyle = t.color;
      context.fill();
      for (const dx of [-0.35, 0, 0.35]) ell(context, x + dx * r, y + r * 0.35, r * 0.08, r * 0.12, INK, 0);
    } else if (t.kind === "stars") star(context, x, y, r, 5, 0.45, t.color, LINE * 0.5);
    else if (t.kind === "drizzle") {
      stroke(
        context,
        [
          [x - r * 2, y],
          [x - r, y - r * 0.6],
          [x, y],
          [x + r, y - r * 0.6],
          [x + r * 2, y],
        ],
        t.color,
        0.026,
      );
    }
  }
}

// ---------- Naczynia ----------

/** Miska (zupy, sałatki): półkole z paskiem, w środku zawartość. → powierzchnia. */
function bowl(context, look) {
  shadow(context, 0.5, 0.88, 0.3, 0.05);
  const body = look.bowl || CREAM;
  ell(context, 0.5, 0.84, 0.14, 0.04, shade(body, -0.12), LINE * 0.8);
  context.beginPath();
  context.ellipse(0.5, 0.52, 0.38, 0.32, 0, 0, Math.PI);
  context.closePath();
  context.fillStyle = body;
  context.fill();
  context.lineWidth = LINE;
  context.strokeStyle = INK;
  context.stroke();
  // Pasek wokół miski.
  context.save();
  context.beginPath();
  context.ellipse(0.5, 0.52, 0.38, 0.32, 0, 0, Math.PI);
  context.clip();
  context.fillStyle = look.band || "#8fd3ff";
  context.fillRect(0.1, 0.62, 0.8, 0.05);
  context.restore();
  ell(context, 0.5, 0.52, 0.38, 0.11, shade(body, -0.06));
  ell(context, 0.5, 0.53, 0.33, 0.085, look.fill, LINE * 0.7);
  shine(context, 0.24, 0.66, 0.03, 0.08, 0.4, 0.6);
  return { x: 0.5, y: 0.53, rx: 0.3, ry: 0.07 };
}

/** Talerz (placki, sałatki, curry): płaska elipsa z rantem. → powierzchnia nad talerzem. */
function plate(context, look) {
  shadow(context, 0.5, 0.86, 0.38, 0.05);
  ell(context, 0.5, 0.74, 0.43, 0.14, look.plate || CREAM);
  ell(context, 0.5, 0.73, 0.32, 0.095, shade(look.plate || CREAM, -0.07), LINE * 0.5);
  return { x: 0.5, y: 0.64, rx: 0.26, ry: 0.1 };
}

/** Kubek (herbatki, kakao): korpus, ucho, napój. → powierzchnia napoju. */
function mug(context, look) {
  shadow(context, 0.47, 0.9, 0.26, 0.05);
  const color = look.mug || "#b394e6";
  context.lineCap = "round";
  context.beginPath();
  context.ellipse(0.73, 0.58, 0.1, 0.13, 0, -Math.PI / 2, Math.PI / 2);
  context.lineWidth = 0.06 + LINE * 2;
  context.strokeStyle = INK;
  context.stroke();
  context.lineWidth = 0.06;
  context.strokeStyle = color;
  context.stroke();
  roundRect(context, 0.22, 0.36, 0.5, 0.52, 0.1, color);
  if (look.dots) for (const [x, y] of look.dots) ell(context, x, y, 0.03, 0.03, CREAM, 0);
  ell(context, 0.47, 0.37, 0.25, 0.065, shade(color, -0.15));
  ell(context, 0.47, 0.38, 0.21, 0.048, look.fill, LINE * 0.6);
  shine(context, 0.3, 0.58, 0.03, 0.12, 0, 0.55);
  return { x: 0.47, y: 0.38, rx: 0.18, ry: 0.04 };
}

/** Słoik (konfitury, żurawina): szkło z zawartością, przykrywka w kratkę, etykieta. → środek etykiety. */
function jar(context, look) {
  shadow(context, 0.5, 0.91, 0.27, 0.05);
  roundRect(context, 0.26, 0.32, 0.48, 0.58, 0.13, look.fill);
  roundRect(context, 0.3, 0.38, 0.11, 0.44, 0.05, shade(look.fill, 0.35), 0);
  // Przykrywka z materiału (kolor i kropki albo kratka).
  context.beginPath();
  context.moveTo(0.2, 0.33);
  context.quadraticCurveTo(0.5, 0.13, 0.8, 0.33);
  context.quadraticCurveTo(0.74, 0.39, 0.66, 0.35);
  context.quadraticCurveTo(0.58, 0.4, 0.5, 0.36);
  context.quadraticCurveTo(0.42, 0.4, 0.34, 0.35);
  context.quadraticCurveTo(0.26, 0.39, 0.2, 0.33);
  context.closePath();
  context.fillStyle = look.lid || "#ffffff";
  context.fill();
  context.lineWidth = LINE;
  context.strokeStyle = INK;
  context.stroke();
  for (const [x, y] of [
    [0.36, 0.28],
    [0.5, 0.24],
    [0.64, 0.28],
  ])
    ell(context, x, y, 0.025, 0.02, look.lidDots || "#e8465a", 0);
  stroke(
    context,
    [
      [0.27, 0.36],
      [0.73, 0.36],
    ],
    "#c98d5e",
    0.02,
  );
  roundRect(context, 0.36, 0.52, 0.28, 0.22, 0.05, CREAM, LINE * 0.7);
  return { x: 0.5, y: 0.63, rx: 0.1, ry: 0.08 };
}

/** Naczynie do zapiekania (zapiekanki): prostokątna forma z uszami, przypieczony wierzch. → powierzchnia. */
function tray(context, look) {
  shadow(context, 0.5, 0.86, 0.4, 0.05);
  const dish = look.dish || "#ff9d4d";
  for (const side of [-1, 1]) roundRect(context, 0.5 + side * 0.4 - 0.05, 0.56, 0.1, 0.08, 0.03, dish, LINE * 0.8);
  roundRect(context, 0.12, 0.5, 0.76, 0.32, 0.1, dish);
  roundRect(context, 0.17, 0.46, 0.66, 0.2, 0.08, look.fill);
  for (const [x, y, r] of [
    [0.3, 0.52, 0.03],
    [0.55, 0.5, 0.025],
    [0.7, 0.57, 0.03],
  ])
    ell(context, x, y, r, r * 0.7, shade(look.fill, -0.22), 0);
  shine(context, 0.2, 0.72, 0.03, 0.05, 0, 0.5);
  return { x: 0.5, y: 0.55, rx: 0.28, ry: 0.07 };
}

/** Wysoka szklanka (lemoniada, koktajl): napój, słomka, plasterek na brzegu. */
function glass(context, look) {
  shadow(context, 0.5, 0.92, 0.2, 0.04);
  poly(
    context,
    [
      [0.3, 0.26],
      [0.7, 0.26],
      [0.64, 0.9],
      [0.36, 0.9],
    ],
    "rgba(220, 240, 255, 0.55)",
  );
  poly(
    context,
    [
      [0.32, 0.38],
      [0.68, 0.38],
      [0.64, 0.88],
      [0.36, 0.88],
    ],
    look.fill,
    LINE * 0.7,
  );
  if (look.layer)
    poly(
      context,
      [
        [0.345, 0.66],
        [0.655, 0.66],
        [0.64, 0.88],
        [0.36, 0.88],
      ],
      look.layer,
      LINE * 0.5,
    );
  stalk(
    context,
    [
      [0.56, 0.6],
      [0.6, 0.2],
      [0.72, 0.12],
    ],
    look.straw || "#ff8f8f",
    0.035,
    LINE * 0.6,
  );
  shine(context, 0.38, 0.55, 0.025, 0.12, 0, 0.7);
  return { x: 0.5, y: 0.38, rx: 0.17, ry: 0.03 };
}

/** Pucharek na nóżce (sałatka owocowa). → powierzchnia. */
function goblet(context, look) {
  shadow(context, 0.5, 0.9, 0.2, 0.04);
  ell(context, 0.5, 0.86, 0.16, 0.045, "rgba(220, 240, 255, 0.8)", LINE * 0.8);
  roundRect(context, 0.47, 0.66, 0.06, 0.2, 0.02, "rgba(220, 240, 255, 0.8)", LINE * 0.8);
  context.beginPath();
  context.ellipse(0.5, 0.46, 0.34, 0.24, 0, 0, Math.PI);
  context.closePath();
  context.fillStyle = "rgba(220, 240, 255, 0.75)";
  context.fill();
  context.lineWidth = LINE;
  context.strokeStyle = INK;
  context.stroke();
  ell(context, 0.5, 0.46, 0.34, 0.09, look.fill);
  shine(context, 0.26, 0.55, 0.025, 0.06, 0.4, 0.7);
  return { x: 0.5, y: 0.44, rx: 0.28, ry: 0.07 };
}

/** Kawałek ciasta (trójkąt z warstwami) na talerzyku. */
function slice(context, look) {
  shadow(context, 0.5, 0.86, 0.36, 0.05);
  ell(context, 0.5, 0.78, 0.4, 0.12, look.plate || CREAM);
  const layers = look.layers || [look.fill];
  // Bok kawałka: od czubka (0,2; 0,62) do tyłu (0,8; 0,52…0,74).
  const top = 0.46;
  const bottom = 0.74;
  const step = (bottom - top) / layers.length;
  layers.forEach((color, index) => {
    poly(
      context,
      [
        [0.2, top + 0.14 + index * step * 0.5],
        [0.8, top + index * step],
        [0.8, top + (index + 1) * step],
        [0.2, top + 0.14 + (index + 1) * step * 0.5],
      ],
      color,
      LINE * 0.7,
    );
  });
  // Wierzch (lukier) — klin.
  poly(
    context,
    [
      [0.2, top + 0.14],
      [0.62, 0.34],
      [0.8, top],
    ],
    look.top || CREAM,
    LINE * 0.8,
  );
  return { x: 0.58, y: 0.41, rx: 0.12, ry: 0.04 };
}

/** Tarta (całe ciasto z wyciętym kawałkiem): kruchy brzeg, nadzienie. */
function pie(context, look) {
  shadow(context, 0.5, 0.86, 0.38, 0.05);
  ell(context, 0.5, 0.66, 0.4, 0.18, look.crust || "#e0a24a");
  ell(context, 0.5, 0.63, 0.32, 0.13, look.fill, LINE * 0.7);
  // Wycięty kawałek — trójkąt w kolorze talerza.
  poly(
    context,
    [
      [0.5, 0.63],
      [0.82, 0.56],
      [0.84, 0.7],
    ],
    look.plate || CREAM,
    LINE * 0.7,
  );
  for (let index = 0; index < 8; index += 1) {
    const angle = Math.PI * 0.85 + index * 0.36;
    ell(
      context,
      0.5 + Math.cos(angle) * 0.36,
      0.65 + Math.sin(angle) * 0.155,
      0.035,
      0.025,
      shade(look.crust || "#e0a24a", 0.25),
      LINE * 0.4,
    );
  }
  return { x: 0.45, y: 0.62, rx: 0.2, ry: 0.08 };
}

/** Ciasteczka na talerzyku. */
function cookies(context, look) {
  const s = plate(context, look);
  for (const [x, y] of [
    [0.36, 0.66],
    [0.64, 0.66],
    [0.5, 0.56],
  ]) {
    ell(context, x, y, 0.15, 0.1, look.fill);
    ell(context, x, y - 0.01, 0.11, 0.07, shade(look.fill, 0.2), 0);
  }
  return { ...s, y: 0.6 };
}

/** Garnek z uszami (gulasz). → powierzchnia. */
function pot(context, look) {
  shadow(context, 0.5, 0.9, 0.34, 0.05);
  const color = look.pot || "#8f88a3";
  for (const side of [-1, 1]) roundRect(context, 0.5 + side * 0.4 - 0.06, 0.5, 0.12, 0.07, 0.03, color, LINE * 0.8);
  roundRect(context, 0.14, 0.44, 0.72, 0.44, 0.12, color);
  ell(context, 0.5, 0.45, 0.36, 0.09, shade(color, -0.2));
  ell(context, 0.5, 0.46, 0.31, 0.068, look.fill, LINE * 0.6);
  shine(context, 0.22, 0.66, 0.03, 0.1, 0, 0.5);
  return { x: 0.5, y: 0.46, rx: 0.27, ry: 0.055 };
}

/** Deska z kromkami (chleb kukurydziany). */
function board(context, look) {
  shadow(context, 0.5, 0.88, 0.38, 0.05);
  roundRect(context, 0.1, 0.58, 0.8, 0.26, 0.08, "#c98d5e");
  ell(context, 0.83, 0.71, 0.03, 0.03, shade("#c98d5e", -0.3), 0);
  for (const x of [0.17, 0.43]) {
    roundRect(context, x, 0.4, 0.24, 0.3, 0.05, look.fill);
    roundRect(context, x, 0.4, 0.24, 0.07, 0.04, look.crust || "#d9963a", LINE * 0.7);
  }
  return { x: 0.42, y: 0.56, rx: 0.2, ry: 0.06 };
}

/** Pralinki w papilotkach. */
function cups(context, look) {
  shadow(context, 0.5, 0.88, 0.36, 0.05);
  for (const [x, y] of [
    [0.32, 0.66],
    [0.68, 0.66],
    [0.5, 0.48],
  ]) {
    poly(
      context,
      [
        [x - 0.15, y],
        [x + 0.15, y],
        [x + 0.11, y + 0.16],
        [x - 0.11, y + 0.16],
      ],
      look.paper || "#ffcfe0",
      LINE * 0.7,
    );
    ell(context, x, y - 0.02, 0.12, 0.1, look.fill);
    shine(context, x - 0.04, y - 0.06, 0.03, 0.02, -0.4, 0.75);
  }
  return { x: 0.5, y: 0.6, rx: 0.2, ry: 0.15 };
}

/** Stos placków na talerzu. */
function stack(context, look) {
  const s = plate(context, look);
  for (let index = 0; index < 3; index += 1) {
    const y = 0.66 - index * 0.07;
    ell(context, 0.5, y, 0.27 - index * 0.015, 0.08, look.fill);
    if (look.flecks)
      for (const fx of [-0.12, 0.02, 0.14]) ell(context, 0.5 + fx, y + 0.035, 0.018, 0.012, look.flecks, 0);
  }
  return { ...s, y: 0.52, ry: 0.06 };
}

// ---------- Naczynia dań z Zagrody (etap 4, Z3) ----------

/** Patelnia z rączką (jajecznica, omlet): `fold` — złożony omlet (półksiężyc), inaczej grudki jajecznicy. */
function pan(context, look) {
  shadow(context, 0.46, 0.86, 0.36, 0.05);
  const color = look.pan || "#5b4a6b";
  roundRect(context, 0.74, 0.55, 0.22, 0.07, 0.035, shade(color, 0.15));
  ell(context, 0.46, 0.64, 0.36, 0.2, color);
  ell(context, 0.46, 0.62, 0.3, 0.15, shade(color, 0.25), LINE * 0.6);
  if (look.fold) {
    // Złożony omlet: półksiężyc, spod brzegu wystaje nadzienie, linia złożenia.
    ell(context, 0.46, 0.66, 0.27, 0.05, look.filling || "#7cc96a", LINE * 0.6);
    context.beginPath();
    context.ellipse(0.46, 0.66, 0.28, 0.17, 0, Math.PI, 0);
    context.closePath();
    context.fillStyle = look.fill;
    context.fill();
    context.lineWidth = LINE;
    context.strokeStyle = INK;
    context.stroke();
    ell(context, 0.4, 0.58, 0.07, 0.03, shade(look.fill, -0.1), 0);
    shine(context, 0.32, 0.57, 0.045, 0.02, -0.3, 0.75);
    return { x: 0.48, y: 0.58, rx: 0.16, ry: 0.06 };
  }
  for (const [x, y, rx] of [
    [0.36, 0.6, 0.1],
    [0.54, 0.58, 0.11],
    [0.46, 0.68, 0.12],
    [0.62, 0.67, 0.08],
  ]) {
    ell(context, x, y, rx, rx * 0.6, look.fill, LINE * 0.6);
    ell(context, x - rx * 0.25, y - rx * 0.15, rx * 0.35, rx * 0.2, shade(look.fill, 0.4), 0);
  }
  return { x: 0.48, y: 0.62, rx: 0.2, ry: 0.07 };
}

/** Dwa zwinięte naleśniki na talerzu: rulony z nadzieniem (`filling`) widocznym z boku. */
function rolls(context, look) {
  const s = plate(context, look);
  for (const y of [0.56, 0.66]) {
    roundRect(context, 0.2, y - 0.06, 0.56, 0.12, 0.06, look.fill);
    stroke(
      context,
      [
        [0.3, y - 0.05],
        [0.33, y + 0.05],
      ],
      shade(look.fill, -0.15),
      0.012,
    );
    ell(context, 0.74, y, 0.045, 0.06, shade(look.fill, -0.08), LINE * 0.7);
    ell(context, 0.74, y, 0.026, 0.037, look.filling || "#ff6b8a", 0);
  }
  shine(context, 0.3, 0.52, 0.06, 0.015, 0, 0.6);
  return { ...s, y: 0.55, ry: 0.06 };
}

/** Trzy pierogi (półksiężyce z falbanką i przypieczonym brzuszkiem) na talerzu. */
function dumplings(context, look) {
  plate(context, look);
  for (const [x, y] of [
    [0.32, 0.74],
    [0.66, 0.74],
    [0.49, 0.62],
  ]) {
    context.beginPath();
    context.ellipse(x, y, 0.17, 0.14, 0, Math.PI, 0);
    context.closePath();
    context.fillStyle = look.fill;
    context.fill();
    context.lineWidth = LINE;
    context.strokeStyle = INK;
    context.stroke();
    // Przypieczony brzuszek i falbanka — zaciśnięty brzeg.
    ell(context, x + 0.02, y - 0.05, 0.08, 0.035, shade(look.fill, -0.12), 0);
    for (let index = 1; index < 8; index += 1) {
      const angle = Math.PI + (index * Math.PI) / 8;
      ell(
        context,
        x + Math.cos(angle) * 0.17,
        y + Math.sin(angle) * 0.14,
        0.02,
        0.016,
        shade(look.fill, 0.25),
        LINE * 0.5,
      );
    }
    shine(context, x - 0.07, y - 0.06, 0.03, 0.014, -0.3, 0.75);
  }
  return { x: 0.49, y: 0.6, rx: 0.2, ry: 0.06 };
}

/** Dwie babeczki w papilotkach w paski (`paper`) z kopułką ciasta. */
function muffins(context, look) {
  shadow(context, 0.5, 0.88, 0.38, 0.05);
  const paper = look.paper || "#ff8f8f";
  for (const x of [0.32, 0.68]) {
    poly(
      context,
      [
        [x - 0.16, 0.56],
        [x + 0.16, 0.56],
        [x + 0.12, 0.86],
        [x - 0.12, 0.86],
      ],
      paper,
      LINE * 0.8,
    );
    for (const dx of [-0.08, 0, 0.08])
      stroke(
        context,
        [
          [x + dx * 1.1, 0.58],
          [x + dx * 0.85, 0.84],
        ],
        shade(paper, 0.45),
        0.018,
      );
    context.beginPath();
    context.ellipse(x, 0.56, 0.18, 0.15, 0, Math.PI, 0);
    context.closePath();
    context.fillStyle = look.fill;
    context.fill();
    context.lineWidth = LINE * 0.8;
    context.strokeStyle = INK;
    context.stroke();
    shine(context, x - 0.07, 0.48, 0.035, 0.02, -0.4, 0.7);
  }
  return { x: 0.5, y: 0.5, rx: 0.3, ry: 0.06 };
}

const VESSELS = Object.freeze({
  bowl,
  plate,
  mug,
  jar,
  tray,
  glass,
  goblet,
  slice,
  pie,
  cookies,
  pot,
  board,
  cups,
  stack,
  // Z3:
  pan,
  rolls,
  dumplings,
  muffins,
});

// ---------- Wygląd każdego dania ----------

// { vessel, fill, …opcje naczynia, food: [dodatki], hot: para, glow: poświata, label: rysunek na etykiecie słoika }.
export const DISH_LOOKS = Object.freeze({
  zupaJarzynowa: {
    vessel: "bowl",
    fill: "#f2c46a",
    band: "#7cc96a",
    hot: true,
    food: [
      {
        kind: "cubes",
        color: "#ff9d4d",
        at: [
          [-0.55, -0.1],
          [0.3, 0.2],
        ],
        r: 0.03,
      },
      {
        kind: "dots",
        color: "#7cc96a",
        at: [
          [0, -0.2],
          [0.6, -0.1],
          [-0.2, 0.3],
        ],
        r: 0.022,
      },
    ],
  },
  salatkaWiosenna: {
    vessel: "bowl",
    fill: "#9ad66f",
    bowl: "#ffffff",
    band: "#ff9fb2",
    food: [
      {
        kind: "leaf",
        color: "#7cc96a",
        at: [
          [-0.5, 0.1],
          [0.4, 0],
        ],
        r: 0.05,
        angle: 1.1,
      },
      {
        kind: "slices",
        color: "#ff6b8a",
        inner: "#ffffff",
        at: [
          [-0.1, -0.2],
          [0.25, 0.4],
          [-0.35, 0.5],
        ],
        r: 0.04,
      },
    ],
  },
  zupaDyniowa: {
    vessel: "bowl",
    fill: "#f59a3c",
    band: "#f4c542",
    hot: true,
    food: [
      { kind: "swirl", at: [[0, 0]], r: 0.07 },
      {
        kind: "dots",
        color: "#3fae6a",
        at: [
          [-0.6, 0.1],
          [0.55, -0.15],
          [0.4, 0.45],
        ],
        r: 0.016,
      },
    ],
  },
  kapusniak: {
    vessel: "bowl",
    fill: "#e3dc8f",
    band: "#3fae6a",
    hot: true,
    food: [
      {
        kind: "shreds",
        color: "#b9e08a",
        at: [
          [-0.45, 0],
          [0.1, -0.2],
          [0.5, 0.2],
        ],
        r: 0.05,
      },
      { kind: "cubes", color: "#ff9d4d", at: [[-0.1, 0.4]], r: 0.025 },
    ],
  },
  barszcz: {
    vessel: "bowl",
    fill: "#c2304a",
    bowl: "#ffffff",
    band: "#c2304a",
    hot: true,
    food: [
      { kind: "dollop", at: [[0, 0]], r: 0.04 },
      { kind: "leaf", color: "#3fae6a", at: [[0.55, 0.1]], r: 0.03, angle: 1.3 },
    ],
  },
  salatkaZimowa: {
    vessel: "bowl",
    fill: "#5f9e57",
    bowl: "#dff5fb",
    band: "#8fd3ff",
    food: [
      {
        kind: "leaf",
        color: "#3d7d46",
        at: [
          [-0.5, 0.2],
          [0.45, 0.1],
        ],
        r: 0.05,
        angle: 0.8,
      },
      {
        kind: "slices",
        color: "#f0e6ff",
        inner: "#ffffff",
        at: [
          [0, -0.1],
          [0.2, 0.5],
        ],
        r: 0.04,
      },
      { kind: "dots", color: "#9ad66f", at: [[-0.15, 0.5]], r: 0.022 },
    ],
  },
  kremPorowy: {
    vessel: "bowl",
    fill: "#d5e8a8",
    band: "#b394e6",
    hot: true,
    food: [
      {
        kind: "cubes",
        color: "#e0a24a",
        at: [
          [-0.4, -0.1],
          [0.1, 0.2],
          [0.5, -0.2],
        ],
        r: 0.026,
      },
      { kind: "swirl", color: "#ffffff", at: [[0.1, -0.1]], r: 0.04 },
    ],
  },
  herbatkaLawendowa: {
    vessel: "mug",
    fill: "#d7b8f0",
    mug: "#8fd3ff",
    hot: true,
    food: [
      {
        kind: "dots",
        color: "#9b6ddb",
        at: [
          [-0.3, 0],
          [0, -0.2],
          [0.3, 0],
        ],
        r: 0.018,
      },
    ],
  },
  herbatkaGorska: {
    vessel: "mug",
    fill: "#e0a040",
    mug: "#7cc96a",
    dots: [
      [0.32, 0.6],
      [0.47, 0.72],
      [0.6, 0.56],
    ],
    hot: true,
    food: [{ kind: "stars", color: "#ffffff", at: [[0, -0.2]], r: 0.04 }],
  },
  konfituraTruskawkowa: {
    vessel: "jar",
    fill: "#e8465a",
    lid: "#ffffff",
    lidDots: "#e8465a",
    food: [
      { kind: "dots", color: "#e8465a", at: [[0, 0]], r: 0.05 },
      { kind: "leaf", color: "#3fae6a", at: [[0, -0.6]], r: 0.022, angle: 1.2 },
    ],
  },
  konfituraRozana: {
    vessel: "jar",
    fill: "#f48fb1",
    lid: "#ffd6e5",
    lidDots: "#ffffff",
    food: [
      { kind: "stars", color: "#ff6b8a", at: [[0, 0]], r: 0.05 },
      { kind: "dots", color: "#ffd6e5", at: [[0, 0]], r: 0.018 },
    ],
  },
  plackiZiemniaczane: {
    vessel: "stack",
    fill: "#e0a24a",
    food: [{ kind: "dollop", at: [[0, 0]], r: 0.04 }],
  },
  plackiZCukinii: {
    vessel: "stack",
    fill: "#e3d27a",
    flecks: "#3fae6a",
    plate: "#dff5fb",
    food: [{ kind: "leaf", color: "#3fae6a", at: [[0, 0.2]], r: 0.03, angle: 0.6 }],
  },
  chlebKukurydziany: {
    vessel: "board",
    fill: "#f2c94c",
    crust: "#d9963a",
    food: [
      {
        kind: "dots",
        color: "#ffe066",
        at: [
          [-0.6, 1.6],
          [0.5, 1.9],
          [0.7, 1.2],
        ],
        r: 0.016,
      },
    ],
  },
  zapiekankaWarzywna: {
    vessel: "tray",
    fill: "#ef8a4a",
    dish: "#8fd3ff",
    hot: true,
    food: [
      {
        kind: "slices",
        color: "#e8465a",
        at: [
          [-0.55, 0],
          [0.1, 0.3],
          [0.6, -0.2],
        ],
        r: 0.035,
      },
      {
        kind: "leaf",
        color: "#3fae6a",
        at: [
          [-0.15, -0.3],
          [0.35, 0.4],
        ],
        r: 0.025,
        angle: 1,
      },
    ],
  },
  ciastoMarchewkowe: {
    vessel: "slice",
    layers: ["#e8a050", "#fff6e3", "#e8a050"],
    top: "#ffffff",
    food: [
      { kind: "leaf", color: "#ff9d4d", at: [[0, 0]], r: 0.03, angle: 0.4 },
      { kind: "leaf", color: "#3fae6a", at: [[0.05, -1.6]], r: 0.015, angle: 0.4 },
    ],
  },
  ciastoDyniowe: {
    vessel: "pie",
    fill: "#f08a30",
    crust: "#e0a24a",
    food: [{ kind: "dollop", at: [[-0.2, 0]], r: 0.04 }],
  },
  ciasteczkaWaniliowe: {
    vessel: "cookies",
    fill: "#f3d9a0",
    plate: "#d7b8f0",
    food: [
      {
        kind: "dots",
        color: "#5f3d26",
        at: [
          [-0.5, 0.6],
          [0.55, 0.6],
          [0, -0.2],
        ],
        r: 0.014,
      },
    ],
  },
  salatkaOwocowa: {
    vessel: "goblet",
    fill: "#b9e08a",
    food: [
      {
        kind: "cubes",
        color: "#9ad66f",
        at: [
          [-0.5, 0],
          [0.4, 0.3],
        ],
        r: 0.03,
      },
      {
        kind: "dots",
        color: "#e8465a",
        at: [
          [-0.1, -0.3],
          [0.6, -0.2],
        ],
        r: 0.035,
      },
      {
        kind: "dots",
        color: "#4d6fe0",
        at: [
          [0.1, 0.4],
          [-0.35, 0.5],
          [0.25, -0.1],
        ],
        r: 0.02,
      },
    ],
  },
  koktajlTropikalny: {
    vessel: "glass",
    fill: "#ffc04d",
    layer: "#ff9d4d",
    straw: "#7cc96a",
    food: [
      { kind: "slices", color: "#ffe066", inner: "#fff6c4", at: [[-1.1, 0]], r: 0.07 },
      { kind: "leaf", color: "#3fae6a", at: [[-0.6, -2.2]], r: 0.035, angle: 0.5 },
    ],
  },
  lemoniadaArbuzowa: {
    vessel: "glass",
    fill: "#ff8a9a",
    straw: "#8fd3ff",
    food: [
      { kind: "wedge", color: "#ff5a6e", at: [[-1.1, 0]], r: 0.1 },
      {
        kind: "dots",
        color: "#fff6e3",
        at: [
          [0.2, 7],
          [-0.4, 10],
          [0.5, 13],
        ],
        r: 0.018,
      },
    ],
  },
  gulaszGornika: {
    vessel: "pot",
    fill: "#a0582e",
    pot: "#8f88a3",
    hot: true,
    food: [
      {
        kind: "cubes",
        color: "#f2d68a",
        at: [
          [-0.5, 0],
          [0.3, 0.3],
        ],
        r: 0.03,
      },
      {
        kind: "dots",
        color: "#c98d5e",
        at: [
          [0.05, -0.2],
          [0.6, -0.1],
        ],
        r: 0.03,
      },
      { kind: "dots", color: "#e8465a", at: [[-0.15, 0.4]], r: 0.018 },
    ],
  },
  zupaZLampek: {
    vessel: "bowl",
    fill: "#f6d77a",
    bowl: "#4a4063",
    band: "#ffb347",
    hot: true,
    glow: true,
    food: [
      {
        kind: "dots",
        color: "#ffb347",
        at: [
          [-0.45, 0],
          [0.2, 0.3],
        ],
        r: 0.035,
      },
      {
        kind: "dots",
        color: "#bfe6ff",
        at: [
          [0.4, -0.2],
          [-0.1, -0.3],
        ],
        r: 0.03,
      },
    ],
  },
  grzybowaZapiekanka: {
    vessel: "tray",
    fill: "#e8b45c",
    dish: "#c9d3e0",
    hot: true,
    food: [
      {
        kind: "slices",
        color: "#a8743f",
        inner: "#f2d6b0",
        at: [
          [-0.5, 0.1],
          [0.15, -0.2],
          [0.6, 0.3],
        ],
        r: 0.04,
      },
      { kind: "leaf", color: "#3fae6a", at: [[-0.1, 0.4]], r: 0.025, angle: 0.9 },
    ],
  },
  miodownik: {
    vessel: "slice",
    layers: ["#b8743a", "#fff6e3", "#b8743a", "#fff6e3"],
    top: "#f4a52a",
    plate: "#fff3a8",
    food: [{ kind: "drizzle", color: "#f4a52a", at: [[0, 1.4]], r: 0.04 }],
  },
  curryZDalekichStron: {
    vessel: "plate",
    fill: "#f4b942",
    plate: "#8fd3ff",
    curry: true,
    food: [
      { kind: "dots", color: "#e8465a", at: [[0.5, 0.1]], r: 0.03 },
      {
        kind: "leaf",
        color: "#3fae6a",
        at: [
          [0.2, -0.3],
          [0.7, -0.2],
        ],
        r: 0.025,
        angle: 0.9,
      },
    ],
  },
  pralinkiKakaowe: {
    vessel: "cups",
    fill: "#7a4a2e",
    paper: "#ffcfe0",
    food: [
      {
        kind: "drizzle",
        color: "#fff6e3",
        at: [
          [-0.9, 0.1],
          [0.9, 0.1],
          [0, -1.1],
        ],
        r: 0.02,
      },
    ],
  },
  kandyzowanaZurawina: {
    vessel: "jar",
    fill: "#ffe0e6",
    lid: "#ff8f8f",
    lidDots: "#ffffff",
    food: [
      {
        kind: "dots",
        color: "#c2304a",
        at: [
          [-0.5, -0.2],
          [0.4, 0],
          [-0.1, 0.5],
        ],
        r: 0.03,
      },
      { kind: "stars", color: "#ffffff", at: [[0.6, -0.6]], r: 0.018 },
    ],
  },
  // ---------- Dania z Zagrody (etap 4, Z3) ----------
  nalesniki: {
    vessel: "rolls",
    fill: "#f8dfa0",
    filling: "#ff6b8a",
    plate: "#e9f6ff",
    food: [
      { kind: "drizzle", color: "#ff8fab", at: [[0, -0.9]], r: 0.035 },
      {
        kind: "dots",
        color: "#ffffff",
        at: [
          [-0.6, -0.6],
          [0.5, -0.3],
          [-0.1, 0.9],
        ],
        r: 0.012,
      },
    ],
  },
  pierogiZSerem: {
    vessel: "dumplings",
    fill: "#fbe0a8",
    plate: "#d9f2e6",
    hot: true,
    food: [
      {
        kind: "cubes",
        color: "#f4c542",
        at: [
          [-0.5, 0.4],
          [0.4, 0.5],
          [0, 1.4],
        ],
        r: 0.02,
      },
      {
        kind: "leaf",
        color: "#7cc96a",
        at: [
          [0.6, -0.4],
          [-0.7, -0.3],
        ],
        r: 0.018,
      },
    ],
  },
  jajecznicaZBoczkiem: {
    vessel: "pan",
    fill: "#ffe066",
    hot: true,
    food: [
      {
        kind: "shreds",
        color: "#ff8fa3",
        at: [
          [-0.5, -0.2],
          [0.45, 0.3],
        ],
        r: 0.05,
      },
      {
        kind: "dots",
        color: "#3fae6a",
        at: [
          [0, -0.4],
          [0.2, 0.6],
          [-0.3, 0.7],
        ],
        r: 0.014,
      },
    ],
  },
  zapiekankaZSerem: {
    vessel: "tray",
    fill: "#ffd166",
    dish: "#7fb8e6",
    hot: true,
    food: [
      {
        kind: "cubes",
        color: "#ff9fb2",
        at: [
          [-0.6, -0.2],
          [0.1, 0.4],
          [0.6, -0.3],
        ],
        r: 0.025,
      },
      {
        kind: "slices",
        color: "#e8b25a",
        at: [
          [-0.2, -0.5],
          [0.4, 0.6],
        ],
        r: 0.035,
      },
    ],
  },
  budynWaniliowy: {
    vessel: "goblet",
    fill: "#ffe9a8",
    food: [
      { kind: "dollop", at: [[0, -0.3]], r: 0.045 },
      {
        kind: "dots",
        color: "#6b4a3a",
        at: [
          [-0.5, 0.2],
          [0.45, 0.3],
          [-0.2, 0.6],
          [0.6, -0.2],
        ],
        r: 0.009,
      },
      { kind: "stars", color: "#fff3a8", at: [[0.2, -2.6]], r: 0.03 },
    ],
  },
  biszkoptKaczy: {
    vessel: "slice",
    fill: "#ffe27a",
    layers: ["#ffe27a", "#fff6e3", "#ffd84d"],
    top: "#ffffff",
    food: [
      {
        kind: "dots",
        color: "#ffb347",
        at: [
          [-0.6, 0],
          [0.2, -0.2],
          [0.8, 0.3],
        ],
        r: 0.018,
      },
      { kind: "leaf", color: "#ffe066", at: [[0, -1.2]], r: 0.02, angle: 0.4 },
    ],
  },
  kakaoNaDobranoc: {
    vessel: "mug",
    mug: "#6f8fb8",
    fill: "#8a5a3c",
    dots: [
      [0.32, 0.52],
      [0.52, 0.66],
      [0.6, 0.48],
    ],
    hot: true,
    food: [
      {
        kind: "dollop",
        color: "#ffffff",
        at: [
          [-0.4, 0],
          [0.35, 0.1],
        ],
        r: 0.025,
      },
      { kind: "stars", color: "#fff3a8", at: [[-1.5, -3.4]], r: 0.035 },
    ],
  },
  kanapkiGornika: {
    vessel: "board",
    fill: "#f3d9a4",
    crust: "#b9773f",
    food: [
      {
        kind: "slices",
        color: "#fff1cf",
        inner: "#ffffff",
        at: [
          [-0.7, -0.6],
          [0.6, -0.6],
        ],
        r: 0.045,
      },
      {
        kind: "shreds",
        color: "#ff8fa3",
        at: [
          [-0.6, 0.4],
          [0.65, 0.4],
        ],
        r: 0.045,
      },
    ],
  },
  skocznePlacuszki: {
    vessel: "stack",
    fill: "#f5c46a",
    plate: "#fff0f5",
    food: [
      {
        kind: "drizzle",
        color: "#ffb000",
        at: [
          [0, -0.2],
          [0, 1.2],
        ],
        r: 0.03,
      },
      { kind: "dollop", color: "#fff6e3", at: [[0, -0.6]], r: 0.03 },
    ],
  },
  tarczowaTarta: {
    vessel: "pie",
    fill: "#8fce6a",
    crust: "#e0a24a",
    hot: true,
    food: [
      {
        kind: "slices",
        color: "#fff1cf",
        inner: "#ffe27a",
        at: [
          [-0.5, -0.2],
          [0.3, 0.3],
          [-0.2, 0.6],
        ],
        r: 0.035,
      },
      { kind: "leaf", color: "#3fae6a", at: [[0.4, -0.5]], r: 0.02 },
    ],
  },
  magnesoweMuffinki: {
    vessel: "muffins",
    fill: "#b9a7e8",
    paper: "#e8465a",
    food: [
      {
        kind: "dots",
        color: "#5b6fd6",
        at: [
          [-0.6, 0],
          [-0.45, 0.6],
          [0.5, 0.1],
          [0.65, 0.7],
        ],
        r: 0.022,
      },
      {
        kind: "stars",
        color: "#ffffff",
        at: [
          [-0.55, -1.5],
          [0.55, -1.5],
        ],
        r: 0.022,
      },
    ],
  },
  turboKoktajl: {
    vessel: "glass",
    fill: "#ff9fb2",
    layer: "#ffd6e0",
    straw: "#7cc96a",
    food: [
      {
        kind: "dots",
        color: "#e8465a",
        at: [
          [-0.5, 0],
          [0.3, 0.2],
        ],
        r: 0.03,
      },
      { kind: "stars", color: "#fff3a8", at: [[-0.9, -4]], r: 0.035 },
    ],
  },
  podwojnyOmlet: {
    vessel: "pan",
    pan: "#8f88a3",
    fold: true,
    fill: "#ffd84d",
    filling: "#e8465a",
    food: [
      {
        kind: "cubes",
        color: "#e8465a",
        at: [
          [-0.5, 0],
          [0.1, -0.3],
          [0.6, 0.1],
        ],
        r: 0.02,
      },
      { kind: "leaf", color: "#7cc96a", at: [[-0.1, 0.4]], r: 0.02 },
    ],
  },
  // ---------- Leśne przysmaki (Las za farmą, L6) ----------
  // Jagodzianki: trzy złote bułeczki z granatowymi jagodami i białą kruszonką na niebieskim talerzyku.
  jagodzianki: {
    vessel: "cookies",
    fill: "#f0c27a",
    plate: "#cfe3ff",
    food: [
      {
        kind: "dots",
        color: "#4b4fa8",
        at: [
          [-0.55, 0.55],
          [0.55, 0.55],
          [0, -0.2],
          [0.2, -0.1],
        ],
        r: 0.02,
      },
      {
        kind: "dots",
        color: "#ffffff",
        at: [
          [-0.4, 0.4],
          [0.4, 0.4],
          [-0.15, -0.3],
        ],
        r: 0.01,
      },
    ],
  },
  // Pesto z czosnku niedźwiedziego: słoik zielonego pesto z zieloną przykrywką, listkiem czosnku i orzeszkiem.
  pestoZCzosnku: {
    vessel: "jar",
    fill: "#7cc96a",
    lid: "#3fae6a",
    lidDots: "#ffffff",
    food: [
      { kind: "leaf", color: "#2f8f52", at: [[-0.2, 0]], r: 0.028, angle: 0.6 },
      { kind: "dots", color: "#b8743a", at: [[0.5, 0.2]], r: 0.022 },
    ],
  },
  // Herbatka z dzikiej róży: kremowy kubek z czerwono-pomarańczową herbatką, owocami róży i listkiem; paruje.
  herbatkaZDzikiejRozy: {
    vessel: "mug",
    fill: "#ef7a5a",
    mug: "#fff1d6",
    hot: true,
    food: [
      {
        kind: "dots",
        color: "#d8343f",
        at: [
          [-0.35, 0],
          [0.3, 0.1],
        ],
        r: 0.024,
      },
      { kind: "leaf", color: "#3fae6a", at: [[0, -0.2]], r: 0.018, angle: 0.9 },
    ],
  },
  // Konfitura z poziomek: słoik jasnoczerwonej konfitury z zieloną przykrywką w białe kropki i drobnymi poziomkami.
  konfituraZPoziomek: {
    vessel: "jar",
    fill: "#ff5a6e",
    lid: "#9bd36a",
    lidDots: "#ffffff",
    food: [
      {
        kind: "dots",
        color: "#e8465a",
        at: [
          [-0.5, -0.2],
          [0.5, -0.2],
          [0, 0.4],
        ],
        r: 0.028,
      },
      { kind: "stars", color: "#ffffff", at: [[0, -0.5]], r: 0.03 },
    ],
  },
  // Ciasteczka orzechowe: trzy brązowe ciasteczka z orzechami laskowymi i listkiem leszczyny na zielonym talerzyku.
  ciasteczkaOrzechowe: {
    vessel: "cookies",
    fill: "#d9a066",
    plate: "#c8e6a0",
    food: [
      {
        kind: "dots",
        color: "#8a5a35",
        at: [
          [-0.5, 0.6],
          [0.55, 0.6],
          [0, -0.2],
        ],
        r: 0.024,
      },
      { kind: "leaf", color: "#3fae6a", at: [[0.6, -0.5]], r: 0.022, angle: -0.6 },
    ],
  },
});

/** Ryż z curry na talerzu (dodatek „curry”): biała górka i sos. */
function curryHeap(context, s, look) {
  ell(context, s.x - 0.08, s.y + 0.02, 0.17, 0.08, "#ffffff");
  ell(context, s.x + 0.1, s.y + 0.05, 0.16, 0.07, look.fill);
  for (const [dx, dy] of [
    [-0.15, 0.02],
    [-0.06, -0.01],
    [-0.1, 0.05],
  ])
    ell(context, s.x + dx, s.y + dy, 0.018, 0.01, "#f0e6ff", 0);
  return { x: s.x + 0.06, y: s.y + 0.04, rx: 0.12, ry: 0.05 };
}

/** Poświata (zupa z grzybów-lampek): kilka iskierek wokół miski. */
function glow(context) {
  for (const [x, y, r] of [
    [0.14, 0.3, 0.04],
    [0.86, 0.28, 0.035],
    [0.78, 0.12, 0.025],
  ])
    star(context, x, y, r, 4, 0.4, "#fff3a8", LINE * 0.5);
}

/** Ikona dania `id` (false — nie ma takiego wyglądu). */
export function paintDish(context, id) {
  const look = DISH_LOOKS[id];
  const vessel = look && VESSELS[look.vessel];
  if (!vessel) return false;
  let surface = vessel(context, look);
  if (look.curry) surface = curryHeap(context, surface, look);
  for (const item of look.food || []) topping(context, surface, item);
  if (look.glow) glow(context);
  if (look.hot) steam(context, 0.5, look.vessel === "mug" ? 0.27 : 0.36);
  return true;
}

/** Worek mąki (z kłoskiem) albo słoik cukru z kostkami. */
export function paintStaple(context, id) {
  if (id === "maka") {
    shadow(context, 0.5, 0.9, 0.3, 0.05);
    context.beginPath();
    context.moveTo(0.26, 0.3);
    context.quadraticCurveTo(0.2, 0.62, 0.24, 0.88);
    context.lineTo(0.76, 0.88);
    context.quadraticCurveTo(0.8, 0.62, 0.74, 0.3);
    context.closePath();
    context.fillStyle = "#f3ead8";
    context.fill();
    context.lineWidth = LINE;
    context.strokeStyle = INK;
    context.stroke();
    // Zawiązana góra i obłoczek mąki.
    poly(
      context,
      [
        [0.3, 0.3],
        [0.36, 0.16],
        [0.5, 0.24],
        [0.64, 0.16],
        [0.7, 0.3],
      ],
      "#f3ead8",
    );
    roundRect(context, 0.36, 0.27, 0.28, 0.05, 0.02, "#c98d5e", LINE * 0.7);
    for (const [x, y, r] of [
      [0.2, 0.18, 0.04],
      [0.8, 0.22, 0.035],
    ])
      ell(context, x, y, r, r * 0.8, "#ffffff", LINE * 0.5);
    // Kłosek na worku.
    stalk(
      context,
      [
        [0.5, 0.8],
        [0.5, 0.6],
        [0.52, 0.44],
      ],
      "#d9a441",
      0.02,
      LINE * 0.5,
    );
    for (let index = 0; index < 3; index += 1)
      for (const side of [-1, 1])
        ell(context, 0.5 + side * 0.035, 0.5 + index * 0.08, 0.03, 0.018, "#f4c542", LINE * 0.5, side * 0.6);
    shine(context, 0.33, 0.5, 0.025, 0.1, 0, 0.6);
    return true;
  }
  if (id === "cukier") {
    shadow(context, 0.5, 0.9, 0.28, 0.05);
    roundRect(context, 0.24, 0.34, 0.52, 0.54, 0.12, "rgba(220, 240, 255, 0.7)");
    for (const [x, y] of [
      [0.3, 0.66],
      [0.5, 0.66],
      [0.4, 0.5],
      [0.6, 0.5],
      [0.5, 0.36],
    ])
      roundRect(context, x - 0.01, y, 0.17, 0.15, 0.03, "#ffffff", LINE * 0.6);
    roundRect(context, 0.22, 0.24, 0.56, 0.12, 0.05, "#ff9fb2");
    roundRect(context, 0.38, 0.17, 0.24, 0.08, 0.04, "#ff9fb2", LINE * 0.8);
    star(context, 0.78, 0.2, 0.05, 4, 0.4, "#fff3a8", LINE * 0.5);
    shine(context, 0.3, 0.5, 0.025, 0.12, 0, 0.7);
    return true;
  }
  return false;
}

const COPPER = "#e08a4f";

/** Jeden miedziany garnek z rączką (środek u góry w (x, y), szerokość w). */
function copperPot(context, x, y, w) {
  const h = w * 0.72;
  stroke(
    context,
    [
      [x, y],
      [x, y + 0.08],
    ],
    INK,
    0.02,
  );
  roundRect(context, x - w / 2, y + 0.08, w, h, w * 0.22, COPPER);
  roundRect(context, x - w / 2 - 0.03, y + 0.08, w + 0.06, 0.05, 0.025, shade(COPPER, -0.15), LINE * 0.7);
  roundRect(context, x + w / 2, y + 0.12, w * 0.45, 0.04, 0.02, shade(COPPER, -0.25), LINE * 0.6);
  shine(context, x - w * 0.25, y + 0.08 + h * 0.5, w * 0.08, h * 0.25, 0, 0.6);
}

/**
 * Sprzęt kuchenny (etap 4, KU3) jako ikona w kwadracie jednostkowym: `piekarnik` — kremowy piekarnik z okienkiem,
 * w którym piecze się bochenek (pomarańczowa poświata), dwa pokrętła i uchwyt; `garnki` — trzy miedziane garnki
 * na drążku z hakami.
 */
export function paintKitchenGear(context, id) {
  if (id === "piekarnik") {
    shadow(context, 0.5, 0.92, 0.38, 0.05);
    roundRect(context, 0.14, 0.12, 0.72, 0.78, 0.1, "#fff6e3");
    roundRect(context, 0.14, 0.12, 0.72, 0.16, 0.08, "#ffd6e0", LINE * 0.8);
    for (const x of [0.3, 0.44]) ell(context, x, 0.2, 0.035, 0.035, "#e8465a", LINE * 0.5);
    ell(context, 0.72, 0.2, 0.03, 0.03, "#7cc96a", LINE * 0.5);
    roundRect(context, 0.3, 0.33, 0.4, 0.045, 0.02, "#c9c3d3", LINE * 0.6);
    roundRect(context, 0.22, 0.42, 0.56, 0.38, 0.07, "#5b4a6b");
    roundRect(context, 0.26, 0.46, 0.48, 0.3, 0.05, "#ffb347", 0);
    // Bochenek w środku.
    ell(context, 0.5, 0.64, 0.15, 0.08, "#d9963a", LINE * 0.6);
    for (const x of [0.44, 0.5, 0.56])
      stroke(
        context,
        [
          [x - 0.015, 0.6],
          [x + 0.015, 0.64],
        ],
        "#fff6e3",
        0.015,
      );
    shine(context, 0.33, 0.52, 0.04, 0.02, -0.3, 0.7);
    return true;
  }
  if (id === "garnki") {
    roundRect(context, 0.08, 0.16, 0.84, 0.06, 0.03, "#a0683f");
    for (const x of [0.08, 0.92]) ell(context, x, 0.19, 0.035, 0.035, "#8f88a3", LINE * 0.6);
    copperPot(context, 0.24, 0.22, 0.26);
    copperPot(context, 0.53, 0.22, 0.32);
    copperPot(context, 0.8, 0.22, 0.2);
    return true;
  }
  return false;
}
