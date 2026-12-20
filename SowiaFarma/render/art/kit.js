// Sowia Farma — zestaw do rysowania grafik etapu F3 (Analiza 8, rozdz. 16.3; styl makiety A: zaokrąglone kształty
// w pastelowych kolorach z ciemnym konturem #3b2f4a, jak naklejki, i z białym połyskiem). Wszystko rysujemy
// w JEDNOSTKACH KAFELKA: kontekst jest wcześniej przesunięty i przeskalowany (1 = kafelek), więc te same funkcje
// rysują rośliny do małych płócien (render/crops.js) i podłoże do płótna całej mapy (render/world.js). Grubość konturu
// `LINE` też jest w kafelkach (przy kafelku 50 px to ok. 1,7 px).

export const INK = "#3b2f4a";
export const LINE = 0.034;
export const TAU = Math.PI * 2;

const channelCache = new Map();
// Składowe R, G, B koloru `#rgb` / `#rrggbb` (z pamięci podręcznej).
function channels(hex) {
  let value = channelCache.get(hex);
  if (!value) {
    const clean = hex.replace("#", "");
    const full =
      clean.length === 3
        ? clean
            .split("")
            .map((part) => part + part)
            .join("")
        : clean;
    value = [0, 2, 4].map((at) => parseInt(full.slice(at, at + 2), 16));
    channelCache.set(hex, value);
  }
  return value;
}

const shadeCache = new Map();
/** Odcień koloru `hex`: `amount` > 0 — jaśniejszy (w stronę bieli), < 0 — ciemniejszy; zapamiętany. */
export function shade(hex, amount) {
  const key = `${hex}|${amount}`;
  let value = shadeCache.get(key);
  if (!value) {
    const target = amount > 0 ? 255 : 0;
    const [r, g, b] = channels(hex).map((part) => Math.round(part + (target - part) * Math.abs(amount)));
    value = `rgb(${r}, ${g}, ${b})`;
    shadeCache.set(key, value);
  }
  return value;
}

/** Kolor z przezroczystością. */
export const rgba = (hex, alpha) => `rgba(${channels(hex).join(", ")}, ${alpha})`;

/** Powtarzalna „losowość” dla kafelka (x, y) i numeru `salt` — 0…1 (te same kępki trawy przy każdym rysowaniu). */
export function hash(x, y, salt = 0) {
  let value = Math.imul((x | 0) + 374761393, 668265263) ^ Math.imul((y | 0) + 1274126177, 2246822519);
  value = Math.imul(value ^ (salt + 0x9e3779b9), 3266489917);
  value ^= value >>> 15;
  return ((value >>> 0) % 10000) / 10000;
}

/** Wypełnienie bieżącej ścieżki i kontur (lw = 0 — bez konturu). */
export function fillStroke(context, fill, lw = LINE) {
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (lw) {
    context.lineWidth = lw;
    context.strokeStyle = INK;
    context.lineJoin = "round";
    context.lineCap = "round";
    context.stroke();
  }
}

/** Elipsa z konturem. */
export function ell(context, x, y, rx, ry, fill, lw = LINE, angle = 0) {
  context.beginPath();
  context.ellipse(x, y, Math.max(0.001, rx), Math.max(0.001, ry), angle, 0, TAU);
  fillStroke(context, fill, lw);
}

/** Zaokrąglony prostokąt (ścieżka). */
export function roundRectPath(context, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + w, y, x + w, y + h, radius);
  context.arcTo(x + w, y + h, x, y + h, radius);
  context.arcTo(x, y + h, x, y, radius);
  context.arcTo(x, y, x + w, y, radius);
  context.closePath();
}

// Zaokrąglony prostokąt z wypełnieniem i konturem (`lw` 0 — bez konturu).
export function roundRect(context, x, y, w, h, r, fill, lw = LINE) {
  roundRectPath(context, x, y, w, h, r);
  fillStroke(context, fill, lw);
}

/** Wielokąt z punktów [[x, y], …]. */
export function poly(context, points, fill, lw = LINE) {
  context.beginPath();
  points.forEach(([px, py], index) => (index ? context.lineTo(px, py) : context.moveTo(px, py)));
  context.closePath();
  fillStroke(context, fill, lw);
}

/** Gwiazdka o `points` ramionach. */
export function star(context, x, y, radius, points, inner, fill, lw = LINE, rotation = -Math.PI / 2) {
  context.beginPath();
  for (let index = 0; index < points * 2; index += 1) {
    const angle = rotation + (index * Math.PI) / points;
    const r = index % 2 ? radius * inner : radius;
    context.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
  }
  context.closePath();
  fillStroke(context, fill, lw);
}

/** Ścieżka liścia od nasady (x, y) w kierunku `angle` (0 — w górę, dodatni — w prawo). */
export function leafPath(context, x, y, length, width, angle) {
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  const mx = x + dx * length * 0.45;
  const my = y + dy * length * 0.45;
  const nx = Math.cos(angle) * width;
  const ny = Math.sin(angle) * width;
  context.beginPath();
  context.moveTo(x, y);
  context.quadraticCurveTo(mx + nx, my + ny, x + dx * length, y + dy * length);
  context.quadraticCurveTo(mx - nx, my - ny, x, y);
  context.closePath();
}

/** Liść z konturem i jaśniejszym nerwem środkowym. */
export function leaf(context, x, y, length, width, angle, fill, { vein = true, lw = LINE } = {}) {
  leafPath(context, x, y, length, width, angle);
  fillStroke(context, fill, lw);
  if (vein && length > 0.12) {
    context.beginPath();
    context.moveTo(x + Math.sin(angle) * length * 0.12, y - Math.cos(angle) * length * 0.12);
    context.lineTo(x + Math.sin(angle) * length * 0.72, y - Math.cos(angle) * length * 0.72);
    context.lineWidth = lw * 0.6;
    context.strokeStyle = shade(fill.startsWith("#") ? fill : "#3fae6a", 0.35);
    context.lineCap = "round";
    context.stroke();
  }
}

/** Łodyga: łamana / krzywa przez punkty, najpierw ciemny kontur, potem kolor (wygląda jak naklejka). */
export function stalk(context, points, color, width, lw = LINE) {
  const trace = () => {
    context.beginPath();
    context.moveTo(points[0][0], points[0][1]);
    if (points.length === 3) context.quadraticCurveTo(points[1][0], points[1][1], points[2][0], points[2][1]);
    else for (let index = 1; index < points.length; index += 1) context.lineTo(points[index][0], points[index][1]);
  };
  context.lineCap = "round";
  context.lineJoin = "round";
  if (lw) {
    trace();
    context.lineWidth = width + lw * 2;
    context.strokeStyle = INK;
    context.stroke();
  }
  trace();
  context.lineWidth = width;
  context.strokeStyle = color;
  context.stroke();
}

/** Cienka linia bez konturu (żyłki, wąsy, paski). */
export function stroke(context, points, color, width) {
  context.beginPath();
  context.moveTo(points[0][0], points[0][1]);
  if (points.length === 3) context.quadraticCurveTo(points[1][0], points[1][1], points[2][0], points[2][1]);
  else for (let index = 1; index < points.length; index += 1) context.lineTo(points[index][0], points[index][1]);
  context.lineWidth = width;
  context.strokeStyle = color;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.stroke();
}

/** Biały połysk (owoce, szkło, woda). */
export function shine(context, x, y, rx, ry, angle = -0.5, alpha = 0.7) {
  context.beginPath();
  context.ellipse(x, y, Math.max(0.001, rx), Math.max(0.001, ry), angle, 0, TAU);
  context.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  context.fill();
}

/** Serduszko (środek (x, y), promień `r`) z konturem i błyskiem — po pogłaskaniu roślinki w Zagrodzie (etap 4, Z2). */
export function heart(context, x, y, r, fill = "#ff8fab", lw = LINE) {
  context.beginPath();
  context.moveTo(x, y + r * 0.95);
  context.bezierCurveTo(x - r * 1.55, y - r * 0.05, x - r * 0.8, y - r * 1.3, x, y - r * 0.42);
  context.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.55, y - r * 0.05, x, y + r * 0.95);
  context.closePath();
  fillStroke(context, fill, lw);
  shine(context, x - r * 0.48, y - r * 0.42, r * 0.22, r * 0.13, -0.6, 0.8);
}

/** Miękki cień pod przedmiotem (elipsa bez konturu). */
export function shadow(context, x, y, rx, ry, alpha = 0.18) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, TAU);
  context.fillStyle = `rgba(59, 47, 74, ${alpha})`;
  context.fill();
}

/** Oczko „cute” (biała gałka i źrenica z błyskiem); `closed` — mrugnięcie (łuk). */
export function eye(context, x, y, r, closed = false) {
  if (closed) {
    context.beginPath();
    context.arc(x, y - r * 0.3, r * 0.9, 0.25, Math.PI - 0.25);
    context.lineWidth = r * 0.45;
    context.strokeStyle = INK;
    context.lineCap = "round";
    context.stroke();
    return;
  }
  ell(context, x, y, r, r, "#ffffff", r * 0.3);
  ell(context, x, y + r * 0.12, r * 0.58, r * 0.62, INK, 0);
  ell(context, x - r * 0.2, y - r * 0.12, r * 0.2, r * 0.2, "#ffffff", 0);
}

/** Dzióbek sowy (trójkącik w dół). */
export function beak(context, x, y, r, fill = "#f59e3b") {
  poly(
    context,
    [
      [x - r, y],
      [x + r, y],
      [x, y + r * 1.4],
    ],
    fill,
    r * 0.35,
  );
}
