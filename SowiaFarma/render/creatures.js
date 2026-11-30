// Sowia Farma — gołębie i dziki z warchlakami (Analiza 8, rozdz. 10.2–10.3; rysunki zastępcze etapu F2, „cute”;
// ostateczne SVG — etap F7, najpierw obrazek do akceptacji). Gołąb: pulchny, szaroniebieski, z opalizującą
// zielono-fioletową szyjką, różowymi policzkami i nóżkami, pomarańczowym dziobkiem; drepcze i kiwa główką. Dziki:
// okrągła mama z różowym ryjkiem i małymi kłami, za nią warchlaki w jasne paski; rano drzemią („Zzz”). Rysowanie
// w jednostkach świata: (x, y) — środek dolnej krawędzi zwierzaka (ziemia), `size` — wysokość w kafelkach.

const TAU = Math.PI * 2;
const OUTLINE = "#3b2f4a";

function ellipse(context, x, y, rx, ry, fill, line = 0.035, angle = 0) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, angle, 0, TAU);
  context.fillStyle = fill;
  context.fill();
  if (line) {
    context.lineWidth = line;
    context.strokeStyle = OUTLINE;
    context.stroke();
  }
}

/** Gołąb (dziobie, gdy `pecking`); `flip` — patrzy w lewo; `scared` — podskok ze strachu. */
export function drawPigeon(
  context,
  x,
  y,
  { size = 0.55, time = 0, flip = false, scared = 0, reducedMotion = false } = {},
) {
  const s = size;
  const bob = reducedMotion ? 0 : Math.sin(time * 5 + x * 3) * 0.04 * s;
  const peck = reducedMotion ? 0 : Math.max(0, Math.sin(time * 2.2 + x)) ** 8 * 0.18 * s;
  context.save();
  context.translate(x, y - scared * 0.4);
  if (flip) context.scale(-1, 1);
  // Nóżki.
  context.strokeStyle = "#ff9fb2";
  context.lineWidth = 0.04 * s;
  context.beginPath();
  context.moveTo(-0.08 * s, -0.05 * s);
  context.lineTo(-0.1 * s, 0);
  context.moveTo(0.06 * s, -0.05 * s);
  context.lineTo(0.08 * s, 0);
  context.stroke();
  // Tułów i ogonek.
  ellipse(context, -0.32 * s, -0.36 * s, 0.16 * s, 0.08 * s, "#7d8fb3", 0.03 * s, -0.4);
  ellipse(context, 0, -0.32 * s + bob, 0.34 * s, 0.27 * s, "#a9b7d6", 0.035 * s);
  ellipse(context, -0.06 * s, -0.3 * s + bob, 0.18 * s, 0.12 * s, "#8fa0c6", 0, -0.3);
  // Opalizująca szyjka i główka (kiwa się i dziobie).
  const headX = 0.24 * s;
  const headY = -0.62 * s + bob + peck;
  ellipse(context, 0.18 * s, -0.48 * s + bob, 0.13 * s, 0.11 * s, "#5fbf9a", 0);
  ellipse(context, 0.2 * s, -0.44 * s + bob, 0.1 * s, 0.06 * s, "#9b6ddb", 0);
  ellipse(context, headX, headY, 0.15 * s, 0.14 * s, "#a9b7d6", 0.03 * s);
  ellipse(context, headX + 0.05 * s, headY + 0.05 * s, 0.045 * s, 0.03 * s, "#ff9fb2", 0);
  ellipse(context, headX + 0.04 * s, headY - 0.03 * s, 0.03 * s, 0.03 * s, OUTLINE, 0);
  context.beginPath();
  context.moveTo(headX + 0.13 * s, headY - 0.02 * s);
  context.lineTo(headX + 0.24 * s, headY + 0.02 * s);
  context.lineTo(headX + 0.13 * s, headY + 0.05 * s);
  context.closePath();
  context.fillStyle = "#ff9d4d";
  context.fill();
  context.restore();
}

/** Dzik (mama) albo warchlak w paski; śpi (oczy zamknięte, „Zzz”) albo truchta. */
export function drawBoar(
  context,
  x,
  y,
  { size = 0.75, piglet = false, sleeping = true, time = 0, reducedMotion = false } = {},
) {
  const s = piglet ? size * 0.6 : size;
  const breath = reducedMotion ? 0 : Math.sin(time * 1.6 + x) * 0.015;
  context.save();
  context.translate(x, y);
  // Nóżki (śpiący leży — krótkie).
  context.fillStyle = "#5f3d26";
  for (const dx of [-0.22, 0.2]) context.fillRect(dx * s, -0.12 * s, 0.09 * s, sleeping ? 0.08 * s : 0.12 * s);
  ellipse(
    context,
    0,
    -0.32 * s,
    0.42 * s * (1 + breath),
    0.3 * s * (1 + breath),
    piglet ? "#c9935f" : "#8a5a3b",
    0.04 * s,
  );
  if (piglet) {
    context.strokeStyle = "#f3e3c8";
    context.lineWidth = 0.05 * s;
    for (const dy of [-0.42, -0.3, -0.18]) {
      context.beginPath();
      context.moveTo(-0.3 * s, dy * s);
      context.quadraticCurveTo(0, (dy - 0.04) * s, 0.25 * s, dy * s);
      context.stroke();
    }
  }
  // Głowa z ryjkiem, uszkami i (u mamy) małymi kłami.
  const hx = 0.36 * s;
  const hy = -0.36 * s;
  ellipse(context, hx - 0.06 * s, hy - 0.2 * s, 0.07 * s, 0.1 * s, piglet ? "#c9935f" : "#8a5a3b", 0.03 * s, -0.4);
  ellipse(context, hx, hy, 0.2 * s, 0.18 * s, piglet ? "#c9935f" : "#8a5a3b", 0.035 * s);
  ellipse(context, hx + 0.16 * s, hy + 0.04 * s, 0.08 * s, 0.07 * s, "#ff9fb2", 0.03 * s);
  ellipse(context, hx + 0.14 * s, hy + 0.04 * s, 0.015 * s, 0.02 * s, OUTLINE, 0);
  ellipse(context, hx + 0.19 * s, hy + 0.04 * s, 0.015 * s, 0.02 * s, OUTLINE, 0);
  if (!piglet) {
    context.fillStyle = "#fffaf2";
    context.beginPath();
    context.moveTo(hx + 0.1 * s, hy + 0.1 * s);
    context.lineTo(hx + 0.13 * s, hy + 0.03 * s);
    context.lineTo(hx + 0.15 * s, hy + 0.1 * s);
    context.fill();
  }
  context.strokeStyle = OUTLINE;
  context.lineWidth = 0.025 * s;
  context.beginPath();
  if (sleeping) {
    context.arc(hx - 0.02 * s, hy - 0.04 * s, 0.035 * s, 0.2, Math.PI - 0.2);
    context.stroke();
  } else {
    ellipse(context, hx - 0.02 * s, hy - 0.05 * s, 0.025 * s, 0.025 * s, OUTLINE, 0);
  }
  // Kręcony ogonek.
  context.beginPath();
  context.arc(-0.44 * s, -0.4 * s, 0.05 * s, 0, Math.PI * 1.5);
  context.stroke();
  context.restore();
  if (sleeping && !piglet) {
    const phase = reducedMotion ? 0.5 : (time * 0.5) % 1;
    context.fillStyle = "#ffffff";
    context.globalAlpha = 1 - phase * 0.8;
    context.font = "700 0.28px Fredoka, system-ui, sans-serif";
    context.fillText("Zzz", x + 0.3, y - 0.75 - phase * 0.3);
    context.globalAlpha = 1;
  }
}
