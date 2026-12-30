// Sowia Farma — strach na wróble „Leszy” (`strach:5`, nagroda Sowiego Eventu „Sowiedźmin i Potwór z Grządek”, Analiza 21,
// rozdz. 7.1): małe chodzące drzewo z czaszką jelenia zamiast głowy, z wielkimi błyszczącymi oczami i pisklęciem na
// porożu. Mruga, co kilka sekund macha i zmienia się z porą roku: wiosną kwitnie, latem ma jagody, jesienią rude liście,
// a zimą czapę ze śniegu. Ten sam rysunek co w evencie (SowieEventy/sowiedzmin/rzeczy.js), tylko na płótnie.
import { INK } from "./kit.js";

/** Rysuje ścieżkę SVG na płótnie (tylko duże litery M, L, C, Q, Z). */
export function svgPath(context, d) {
  const tokens = d.match(/[MLCQZ]|-?[\d.]+/g);
  let index = 0;
  let command = "";
  const next = () => Number(tokens[(index += 1) - 1]);
  while (index < tokens.length) {
    if (/[MLCQZ]/.test(tokens[index])) command = tokens[(index += 1) - 1];
    if (command === "Z") context.closePath();
    else if (command === "M") context.moveTo(next(), next());
    else if (command === "L") context.lineTo(next(), next());
    else if (command === "Q") context.quadraticCurveTo(next(), next(), next(), next());
    else context.bezierCurveTo(next(), next(), next(), next(), next(), next());
  }
}

const BARK = "#8a6244";
const SEASONS = Object.freeze({
  wiosna: Object.freeze({ dark: "#6fae5c", light: "#8fd67a", ear: "#8fd67a", vein: "#5fa552", dots: "#ffb3d1" }),
  lato: Object.freeze({ dark: "#4f9a52", light: "#6fc06a", ear: "#6fc06a", vein: "#3f8648", dots: "#e8465a" }),
  jesien: Object.freeze({ dark: "#d9653b", light: "#f0a848", ear: "#e8a04a", vein: "#b5542f", dots: "" }),
  zima: Object.freeze({ dark: "#7fa68c", light: "#a9cdb5", ear: "#a9cdb5", vein: "#6b917a", dots: "", snow: true }),
});

const ANTLER =
  "M76 35 C84 30 96 30 103 18 M92 27 C94 20 91 14 87 9 M99 23 C106 23 112 21 116 15 M84 30 C92 34 102 34 110 30";
const ARM_DOWN = "M84 90 C96 90 104 96 109 106 M105 99 L116 99 M108 104 L104 113 M109 105 L117 109";
const ARM_UP = "M84 90 C98 90 107 80 111 68 M109 74 L119 70 M111 69 L106 59 M111 68 L116 59";
const LEAF = "M0 0 C-9 -6 -9 -18 0 -25 C9 -18 9 -6 0 0 Z";
// Liście kołnierza: x, y, obrót (stopnie), jasny?, skala.
const COLLAR = Object.freeze([
  [42, 80, 205, 0, 0.78],
  [86, 80, 155, 0, 0.78],
  [50, 82, 194, 1, 0.84],
  [78, 82, 166, 1, 0.84],
  [58, 84, 184, 0, 0.8],
  [70, 84, 176, 0, 0.8],
]);

function shape(context, d, fill, width = 0) {
  context.beginPath();
  svgPath(context, d);
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (width) {
    context.strokeStyle = INK;
    context.lineWidth = width;
    context.stroke();
  }
}

function line(context, d, color, width) {
  context.beginPath();
  svgPath(context, d);
  context.strokeStyle = color;
  context.lineWidth = width;
  context.stroke();
}

function branch(context, d, width = 5) {
  line(context, d, INK, width + 5);
  line(context, d, BARK, width);
}

function oval(context, x, y, rx, ry, fill, width = 0) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  context.fillStyle = fill;
  context.fill();
  if (width) {
    context.strokeStyle = INK;
    context.lineWidth = width;
    context.stroke();
  }
}

// Lustrzane odbicie w osi postaci (x = 64).
function mirrored(context, draw) {
  context.save();
  context.translate(128, 0);
  context.scale(-1, 1);
  draw();
  context.restore();
}

const both = (context, draw) => {
  draw();
  mirrored(context, draw);
};

function leafAt(context, x, y, degrees, fill, scale) {
  context.save();
  context.translate(x, y);
  context.rotate((degrees * Math.PI) / 180);
  context.scale(scale, scale);
  shape(context, LEAF, fill, 2.4);
  context.restore();
}

/**
 * Leszy na kafelku (x, y): `season` — „wiosna”, „lato”, „jesien”, „zima”; `time` — sekundy (0 — stoi bez ruchu, macha ręką
 * w górze). Co 7 s macha przez ponad 2 s, co 4 s mruga.
 */
export function drawLeszy(context, x, y, { season = "wiosna", time = 0 } = {}) {
  const look = SEASONS[season] || SEASONS.wiosna;
  const beat = time + x * 1.7 + y;
  const waving = !time || beat % 7 < 2.4;
  const blink = Boolean(time) && beat % 4 < 0.15;
  const size = 1.34 / 128;
  context.save();
  context.translate(x + 0.5 - 64 * size, y + 0.92 - 122 * size);
  context.scale(size, size);
  context.lineJoin = "round";
  context.lineCap = "round";
  oval(context, 64, 122, 34, 4.6, "rgba(59, 47, 74, 0.16)");
  both(context, () => branch(context, "M74 104 C75 110 77 114 81 119 M76 117 L70 120 M80 117 L88 119"));
  mirrored(context, () => branch(context, ARM_DOWN));
  if (waving) {
    context.save();
    context.translate(84, 90);
    context.rotate(time ? Math.sin(time * 8) * 0.14 : 0);
    context.translate(-84, -90);
    branch(context, ARM_UP);
    context.restore();
  } else branch(context, ARM_DOWN);
  shape(context, "M48 78 C42 88 44 100 46 110 Q55 115 64 109 Q73 115 82 110 C84 100 86 88 80 78 Z", BARK, 4);
  line(context, "M55 98 Q57 103 55 107 M73 98 Q71 103 73 107", "#6b4a34", 2.6);
  for (const [lx, ly, turn, light, scale] of COLLAR)
    leafAt(context, lx, ly, turn, light ? look.light : look.dark, scale);
  both(context, () => branch(context, ANTLER));
  leafAt(context, 13, 17, -42, look.light, 0.46);
  leafAt(context, 115, 17, 42, look.light, 0.46);
  leafAt(context, 42, 13, 58, look.dark, 0.46);
  // Kwiatki wiosną, jagody latem.
  if (look.dots)
    for (const [dx, dy] of [
      [26, 22],
      [19, 31],
      [40, 26],
      [87, 11],
      [113, 28],
    ])
      oval(context, dx, dy, 3.6, 3.6, look.dots, 1.8);
  both(context, () => {
    shape(context, "M88 46 Q103 36 115 45 Q108 58 90 55 Z", look.ear, 3);
    line(context, "M92 50 Q101 47 109 47", look.vein, 2.4);
  });
  // Czaszka jelenia: oczodoły to wielkie, błyszczące oczy.
  shape(
    context,
    "M64 28 C82 28 93 37 92 51 C91 62 83 66 79 72 C77 82 74 90 64 90 C54 90 51 82 49 72 C45 66 37 62 36 51 C35 37 46 28 64 28 Z",
    "#fff4e0",
    4,
  );
  line(context, "M64 33 L64 41 M58 35 L61 39 M70 35 L67 39 M55 70 Q58 76 57 81 M73 70 Q70 76 71 81", "#e3cba4", 2.5);
  if (blink) line(context, "M41 55 Q50 61 59 55 M69 55 Q78 61 87 55", INK, 3.4);
  else
    for (const ex of [50, 78]) {
      oval(context, ex, 54, 9.6, 10.6, INK);
      oval(context, ex + 3.4, 50, 3.9, 3.9, "#ffffff");
      oval(context, ex - 3, 58.6, 2, 2, "#ffe98a");
    }
  oval(context, 44.6, 66, 4.8, 2.8, "#ff9fb2");
  oval(context, 83.4, 66, 4.8, 2.8, "#ff9fb2");
  both(context, () => shape(context, "M69 72 Q66 73 66.6 77 Q69.6 77 70.6 74.4 Z", INK));
  line(context, "M58.6 82 Q64 86.4 69.4 82", INK, 2.6);
  // Gniazdko z pisklęciem na prawym porożu.
  shape(context, "M88 31 Q97 39 109 30 Q108 41 98 41 Q89 40 88 31 Z", "#c98d5e", 2.8);
  shape(context, "M92 32 Q92 22 98.4 22 Q105 22 105 31.4 Q98 35 92 32 Z", "#8fd3ff", 2.4);
  oval(context, 96.4, 28, 1.4, 1.4, INK);
  oval(context, 101.6, 28, 1.4, 1.4, INK);
  shape(context, "M97.6 30 L100.4 30 L99 32 Z", "#f59e3b", 1);
  if (look.snow) {
    // Zimą: czapa śniegu na głowie i kopczyki na porożu.
    shape(context, "M39 42 C40 24 88 24 89 42 Q82 47 77 42 Q70 49 63 43 Q56 49 50 43 Q44 47 39 42 Z", "#ffffff", 3);
    for (const [sx, sy] of [
      [24, 18],
      [41, 8],
      [87, 8],
      [116, 14],
    ])
      oval(context, sx, sy, 6, 3.6, "#ffffff", 2);
  }
  context.restore();
}
