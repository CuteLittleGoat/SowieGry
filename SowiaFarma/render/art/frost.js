// Sowia Farma — rysunki mrozów (Analiza 14, M1): Słomiany kapturek — złoty dzwonek ze słomy z dwiema przewiązkami,
// pionowymi źdźbłami, supełkiem i pęczkiem słomy na czubku; zimą z czapką śniegu. Ten sam rysunek na grządce (roślina
// pod kapturkiem jest schowana — render/crops.js, `drawCover`) i w ikonie przedmiotu (render/art/items.js). Styl
// naklejek Farmy: kontur #3b2f4a, pastelowe kolory, biały błysk.
import { INK, LINE, ell, fillStroke, shadow, shine } from "./kit.js";

const STRAW = "#f2cf72";
const STRAW_DARK = "#d4a440";
const BAND = "#b8862f";

// Obrys dzwonka: dół szeroki (`w`), czubek zaokrąglony, dno lekko wypukłe.
function bellPath(context, cx, base, w, h) {
  const top = base - h;
  context.beginPath();
  context.moveTo(cx - w / 2, base);
  context.bezierCurveTo(cx - w * 0.47, base - h * 0.5, cx - w * 0.3, top + h * 0.04, cx, top + h * 0.04);
  context.bezierCurveTo(cx + w * 0.3, top + h * 0.04, cx + w * 0.47, base - h * 0.5, cx + w / 2, base);
  context.quadraticCurveTo(cx, base + h * 0.07, cx - w / 2, base);
  context.closePath();
}

// Szerokość dzwonka na wysokości `t` (0 — dół, 1 — czubek): do przewiązek i źdźbeł.
const widthAt = (w, t) => w * (1 - 0.62 * t * t) * (1 - 0.18 * t);

/**
 * Słomiany kapturek: środek dołu (`cx`, `base`), wysokość `h` (jednostki płótna). `snow` — zimą czapka śniegu
 * na czubku i śnieg przy ziemi.
 */
export function drawStrawCover(context, cx, base, h, { snow = false } = {}) {
  const w = h * 0.84;
  const lw = LINE * (h / 0.72);
  shadow(context, cx, base + h * 0.02, w * 0.6, h * 0.07);
  bellPath(context, cx, base, w, h);
  fillStroke(context, STRAW, lw);
  // Źdźbła słomy (wewnątrz dzwonka).
  context.save();
  bellPath(context, cx, base, w, h);
  context.clip();
  context.strokeStyle = STRAW_DARK;
  context.lineWidth = lw * 0.55;
  context.lineCap = "round";
  context.beginPath();
  for (const share of [-0.32, -0.16, 0, 0.16, 0.32]) {
    context.moveTo(cx + share * w * 0.42, base - h * 0.92);
    context.quadraticCurveTo(cx + share * w * 0.95, base - h * 0.45, cx + share * w * 1.25, base + h * 0.05);
  }
  context.stroke();
  // Dwie przewiązki (łuki z perspektywą).
  context.strokeStyle = BAND;
  context.lineWidth = lw * 1.1;
  context.beginPath();
  for (const t of [0.3, 0.6]) {
    const half = widthAt(w, t) / 2;
    const y = base - h * t;
    context.moveTo(cx - half - lw, y);
    context.quadraticCurveTo(cx, y + h * 0.07, cx + half + lw, y);
  }
  context.stroke();
  context.restore();
  // Obrys jeszcze raz (przewiązki nie wychodzą poza kontur).
  bellPath(context, cx, base, w, h);
  context.strokeStyle = INK;
  context.lineWidth = lw;
  context.stroke();
  const top = base - h;
  if (snow) {
    // Czapka śniegu na czubku (pod supełkiem) i zaspy przy ziemi.
    context.beginPath();
    context.moveTo(cx - w * 0.27, top + h * 0.2);
    context.quadraticCurveTo(cx - w * 0.22, top + h * 0.02, cx, top + h * 0.03);
    context.quadraticCurveTo(cx + w * 0.22, top + h * 0.02, cx + w * 0.27, top + h * 0.2);
    context.quadraticCurveTo(cx + w * 0.12, top + h * 0.15, cx + w * 0.04, top + h * 0.22);
    context.quadraticCurveTo(cx - w * 0.1, top + h * 0.14, cx - w * 0.27, top + h * 0.2);
    context.closePath();
    fillStroke(context, "#ffffff", lw * 0.8);
    ell(context, cx - w * 0.3, base - h * 0.02, w * 0.16, h * 0.05, "#ffffff", lw * 0.7);
    ell(context, cx + w * 0.34, base - h * 0.01, w * 0.12, h * 0.04, "#ffffff", lw * 0.7);
  }
  // Pęczek słomy i supełek na czubku.
  context.strokeStyle = BAND;
  context.lineWidth = lw * 0.9;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(cx - w * 0.04, top + h * 0.08);
  context.lineTo(cx - w * 0.14, top - h * 0.06);
  context.moveTo(cx, top + h * 0.06);
  context.lineTo(cx, top - h * 0.1);
  context.moveTo(cx + w * 0.04, top + h * 0.08);
  context.lineTo(cx + w * 0.14, top - h * 0.06);
  context.stroke();
  ell(context, cx, top + h * 0.08, w * 0.08, h * 0.06, "#e2b14f", lw * 0.8);
  shine(context, cx - w * 0.2, base - h * 0.62, w * 0.05, h * 0.09, 0.35, 0.75);
}

/** Ikona przedmiotu „Słomiany kapturek” w kwadracie jednostkowym (plecak, sklep, pasek). */
export function paintStrawCoverIcon(context) {
  drawStrawCover(context, 0.5, 0.86, 0.72);
}
