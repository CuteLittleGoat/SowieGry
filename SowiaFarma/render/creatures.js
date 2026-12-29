// Sowia Farma — gołębie i dziki z warchlakami (Analiza 8, rozdz. 10.2–10.3; grafiki etapu F7 w stylu naklejek F3 —
// render/art/kit.js: ciemny kontur, pastelowe kolory, białe połyski, oczka „cute”). Gołąb: pulchny, szaroniebieski,
// z opalizującą zielono-fioletową szyjką, różowymi policzkami i nóżkami, pomarańczowym dziobkiem, dwoma ciemnymi
// paskami na skrzydle i wachlarzem ogona; drepcze, kiwa główką, dziobie i czasem gruchnie „Gru!” (dymek). Przestraszony
// (`scared`) — podskakuje z uniesionymi skrzydłami. Dziki: okrągła mama z grzywką szczeciny, jaśniejszym brzuchem,
// różowym ryjkiem i małymi kłami, za nią warchlaki w kremowe paski; rano drzemią (zamknięte oczka, „Zzz”), a po
// „Hu-hu!” truchtają (przebierają nóżkami). Rysowanie w jednostkach świata: (x, y) — środek dolnej krawędzi zwierzaka
// (ziemia), `size` — wysokość w kafelkach.
import { INK, LINE, TAU, ell, eye, poly, rgba, shade, shadow, shine, stalk, stroke } from "./art/kit.js";

export const PIGEON = Object.freeze({
  body: "#a9b7d6",
  belly: "#c3cde6",
  wing: "#8fa0c6",
  bar: "#5b6a8e",
  tail: "#7d8fb3",
  neckGreen: "#5fbf9a",
  neckPurple: "#9b6ddb",
  pink: "#ff9fb2",
  beak: "#ff9d4d",
});

export const BOAR = Object.freeze({
  mom: "#8a5a3b",
  piglet: "#c9935f",
  bristle: "#5f3d26",
  stripes: "#f3e3c8",
  snout: "#ff9fb2",
  tusk: "#fffaf2",
  hoof: "#4a3020",
});

/** Dymek z krótkim tekstem („Gru!”, „Zzz”) — biały, z konturem, nad zwierzakiem. */
function bubble(context, x, y, text, alpha = 1) {
  context.save();
  context.globalAlpha = alpha;
  context.font = "700 0.2px Fredoka, system-ui, sans-serif";
  const width = Math.max(0.3, context.measureText(text).width + 0.14);
  context.beginPath();
  context.ellipse(x, y, width / 2, 0.14, 0, 0, TAU);
  context.fillStyle = "#ffffff";
  context.fill();
  context.lineWidth = LINE * 0.7;
  context.strokeStyle = INK;
  context.stroke();
  context.fillStyle = INK;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, x, y + 0.01);
  context.restore();
}

/**
 * Gołąb (dziobie, gdy `pecking`); `flip` — patrzy w lewo; `scared` (0–1) — podskok ze strachu z uniesionymi
 * skrzydłami; `coo` — może gruchnąć (dymek „Gru!” co kilka sekund; bez ruchu — nigdy).
 */
export function drawPigeon(context, x, y, options = {}) {
  paintPigeon(context, x, y, pigeonPose(x, y, options), options);
}

/**
 * Poza gołębia w chwili `time` — w kilku stałych krokach (kiwanie 5, dziobanie 4, mrugnięcie, dymek „Gru!” 3), żeby
 * spokojne gołębie dało się rysować z pamięci (render/world.js — gotowe obrazki póz). → { bob, peck, blink, coo }.
 */
export function pigeonPose(x, y, { time = 0, scared = 0, reducedMotion = false, coo = true } = {}) {
  if (reducedMotion) return { bob: 0, peck: 0, blink: false, coo: 0 };
  const bob = Math.round(Math.sin(time * 5 + x * 3) * 2) / 2;
  const peck = scared ? 0 : Math.round(Math.max(0, Math.sin(time * 2.2 + x)) ** 8 * 3) / 3;
  const blink = (((time + x * 1.7) % 3.7) + 3.7) % 3.7 < 0.12;
  let bubbleAlpha = 0;
  if (coo && !scared) {
    const phase = (((time * 0.22 + x * 0.37 + y * 0.11) % 1) + 1) % 1;
    if (phase < 0.14) bubbleAlpha = phase < 0.07 ? 1 : 0.6;
  }
  return { bob, peck, blink, coo: bubbleAlpha };
}

/** Gołąb w pozie `pose` (pigeonPose); (x, y) — środek dolnej krawędzi. */
export function paintPigeon(context, x, y, pose, { size = 0.55, flip = false, scared = 0 } = {}) {
  const s = size;
  const lw = LINE * 0.85;
  const bob = pose.bob * 0.03 * s;
  const peck = pose.peck * 0.18 * s;
  const lift = scared * 0.4;
  if (!scared) shadow(context, x, y - 0.01, 0.3 * s, 0.06 * s);
  context.save();
  context.translate(x, y - lift);
  if (flip) context.scale(-1, 1);
  // Nóżki z paluszkami.
  for (const dx of [-0.08, 0.06]) {
    stalk(
      context,
      [
        [dx * s, -0.14 * s],
        [(dx - 0.01) * s, 0],
      ],
      PIGEON.pink,
      0.035 * s,
      lw * 0.7,
    );
    stroke(
      context,
      [
        [(dx - 0.06) * s, 0],
        [(dx + 0.05) * s, 0],
      ],
      PIGEON.pink,
      0.03 * s,
    );
  }
  // Ogon — wachlarz z ciemniejszym paskiem na końcu.
  poly(
    context,
    [
      [-0.22 * s, -0.36 * s + bob],
      [-0.54 * s, -0.48 * s + bob],
      [-0.52 * s, -0.28 * s + bob],
      [-0.22 * s, -0.22 * s + bob],
    ],
    PIGEON.tail,
    lw,
  );
  stroke(
    context,
    [
      [-0.48 * s, -0.46 * s + bob],
      [-0.46 * s, -0.29 * s + bob],
    ],
    PIGEON.bar,
    0.04 * s,
  );
  // Tułów, brzuszek i połysk.
  ell(context, 0, -0.3 * s + bob, 0.34 * s, 0.26 * s, PIGEON.body, lw);
  ell(context, 0.07 * s, -0.22 * s + bob, 0.2 * s, 0.13 * s, PIGEON.belly, 0);
  // Skrzydło: złożone przy tułowiu albo (przestraszony) uniesione do góry; dwa ciemne paski.
  context.save();
  context.translate(-0.08 * s, -0.34 * s + bob);
  context.rotate(scared ? -0.9 * scared : -0.2);
  ell(context, 0, 0, 0.21 * s, 0.13 * s, PIGEON.wing, lw);
  for (const dx of [-0.04, 0.05])
    stroke(
      context,
      [
        [dx * s, -0.08 * s],
        [(dx - 0.03) * s, 0.08 * s],
      ],
      PIGEON.bar,
      0.03 * s,
    );
  context.restore();
  if (scared) {
    // Drugie skrzydło po drugiej stronie — rozłożone.
    context.save();
    context.translate(0.06 * s, -0.4 * s + bob);
    context.rotate(-0.4 - 0.9 * scared);
    ell(context, 0, -0.08 * s, 0.09 * s, 0.18 * s, shade(PIGEON.wing, -0.08), lw);
    context.restore();
  }
  shine(context, -0.12 * s, -0.42 * s + bob, 0.08 * s, 0.03 * s, -0.3, 0.45);
  // Opalizująca szyjka (zieleń przechodząca w fiolet) i główka.
  const headX = 0.24 * s;
  const headY = -0.62 * s + bob + peck;
  ell(context, 0.17 * s, -0.48 * s + bob, 0.14 * s, 0.12 * s, PIGEON.neckGreen, lw * 0.8);
  ell(context, 0.2 * s, -0.43 * s + bob, 0.11 * s, 0.065 * s, PIGEON.neckPurple, 0);
  shine(context, 0.14 * s, -0.5 * s + bob, 0.04 * s, 0.025 * s, -0.4, 0.5);
  ell(context, headX, headY, 0.15 * s, 0.14 * s, PIGEON.body, lw);
  ell(context, headX + 0.04 * s, headY + 0.06 * s, 0.045 * s, 0.03 * s, rgba(PIGEON.pink, 0.8), 0);
  eye(context, headX + 0.03 * s, headY - 0.03 * s, 0.048 * s, pose.blink || scared > 0);
  // Dziobek z jasną woskówką.
  poly(
    context,
    [
      [headX + 0.12 * s, headY - 0.02 * s],
      [headX + 0.25 * s, headY + 0.02 * s],
      [headX + 0.12 * s, headY + 0.05 * s],
    ],
    PIGEON.beak,
    lw * 0.7,
  );
  ell(context, headX + 0.13 * s, headY - 0.025 * s, 0.03 * s, 0.018 * s, "#f3f0f8", 0);
  context.restore();
  // „Gru!” — co kilka sekund, na krótko (każdy gołąb w innym rytmie).
  if (pose.coo > 0) bubble(context, x + (flip ? -0.28 : 0.28), y - 0.8 * s - 0.16, "Gru!", pose.coo);
}

/**
 * Dzik (mama) albo warchlak w paski; `sleeping` — leży z zamkniętymi oczkami („Zzz” nad mamą), inaczej truchta
 * (przebiera nóżkami, gdy ruch jest włączony).
 */
export function drawBoar(context, x, y, options = {}) {
  paintBoar(context, x, y, boarPose(x, options), options);
}

/**
 * Poza dzika w chwili `time` — w stałych krokach (oddech 3, trucht 5, unoszenie „Zzz” 8), do rysowania z pamięci.
 * → { breath, trot, zzz } (`zzz` — faza dymka 0–1 albo null, gdy bez dymka).
 */
export function boarPose(x, { piglet = false, sleeping = true, time = 0, reducedMotion = false } = {}) {
  const breath = reducedMotion || !sleeping ? 0 : Math.round(Math.sin(time * 1.6 + x));
  const trot = sleeping || reducedMotion ? 0 : Math.round(Math.sin(time * 14 + x) * 2) / 2;
  let zzz = null;
  if (sleeping && !piglet) zzz = reducedMotion ? 0.5 : Math.floor(((((time * 0.5 + x * 0.13) % 1) + 1) % 1) * 8) / 8;
  return { breath, trot, zzz };
}

/** Dzik albo warchlak w pozie `pose` (boarPose); (x, y) — środek dolnej krawędzi. */
export function paintBoar(context, x, y, pose, { size = 0.75, piglet = false, sleeping = true } = {}) {
  const s = piglet ? size * 0.6 : size;
  const lw = LINE * (piglet ? 0.75 : 0.9);
  const body = piglet ? BOAR.piglet : BOAR.mom;
  const breath = pose.breath * 0.015;
  const trot = pose.trot;
  shadow(context, x, y - 0.01, 0.42 * s, 0.07 * s);
  context.save();
  context.translate(x, y);
  // Nóżki z raciczkami (śpiący leży — krótkie; truchtający przebiera parami).
  const legs = [
    [-0.27, 1],
    [-0.13, -1],
    [0.13, 1],
    [0.26, -1],
  ];
  for (const [dx, pair] of legs) {
    const length = sleeping ? 0.06 : 0.13;
    const step = trot * pair * 0.04 * s;
    stalk(
      context,
      [
        [dx * s, -0.16 * s],
        [dx * s + step, -0.03 * s],
      ],
      shade(body, -0.15),
      0.08 * s,
      lw * 0.8,
    );
    ell(context, dx * s + step, -(0.03 - length * 0) * s, 0.045 * s, 0.03 * s, BOAR.hoof, 0);
  }
  // Kręcony ogonek.
  context.beginPath();
  context.arc(-0.46 * s, -0.42 * s, 0.05 * s, 0.2, Math.PI * 1.6);
  context.lineWidth = 0.025 * s + lw * 0.5;
  context.strokeStyle = INK;
  context.lineCap = "round";
  context.stroke();
  // Tułów (oddycha we śnie), jaśniejszy brzuch, paski warchlaka przycięte do tułowia.
  const rx = 0.44 * s * (1 + breath);
  const ry = 0.3 * s * (1 + breath);
  ell(context, 0, -0.33 * s, rx, ry, body, lw);
  context.save();
  context.beginPath();
  context.ellipse(0, -0.33 * s, rx - lw / 2, ry - lw / 2, 0, 0, TAU);
  context.clip();
  ell(context, 0.03 * s, -0.12 * s, 0.34 * s, 0.13 * s, shade(body, 0.22), 0);
  if (piglet) {
    for (const dy of [-0.48, -0.36, -0.24]) {
      stroke(
        context,
        [
          [-0.42 * s, dy * s],
          [0, (dy - 0.05) * s],
          [0.4 * s, dy * s],
        ],
        BOAR.stripes,
        0.055 * s,
      );
    }
  }
  context.restore();
  if (!piglet) {
    // Grzywka szczeciny na grzbiecie.
    const points = [];
    for (let index = 0; index <= 8; index += 1) {
      const t = index / 8;
      const px = (-0.3 + t * 0.52) * s;
      const py = -0.33 * s - Math.sqrt(Math.max(0, 1 - (px / rx) ** 2)) * ry;
      points.push([px, py + (index % 2 ? -0.05 * s : 0.01 * s)]);
    }
    stroke(context, points, BOAR.bristle, 0.04 * s);
  }
  shine(context, -0.18 * s, -0.48 * s, 0.1 * s, 0.035 * s, -0.25, 0.3);
  // Głowa: uszko z różowym środkiem, ryjek z dziurkami, (u mamy) małe kły, oczko i rumieniec.
  const hx = 0.36 * s;
  const hy = -0.37 * s;
  poly(
    context,
    [
      [hx - 0.13 * s, hy - 0.08 * s],
      [hx - 0.1 * s, hy - 0.3 * s],
      [hx + 0.02 * s, hy - 0.12 * s],
    ],
    body,
    lw,
  );
  poly(
    context,
    [
      [hx - 0.1 * s, hy - 0.11 * s],
      [hx - 0.09 * s, hy - 0.23 * s],
      [hx - 0.02 * s, hy - 0.13 * s],
    ],
    BOAR.snout,
    0,
  );
  ell(context, hx, hy, 0.2 * s, 0.18 * s, body, lw);
  ell(context, hx + 0.17 * s, hy + 0.05 * s, 0.085 * s, 0.075 * s, BOAR.snout, lw * 0.8);
  ell(context, hx + 0.145 * s, hy + 0.05 * s, 0.016 * s, 0.024 * s, INK, 0);
  ell(context, hx + 0.195 * s, hy + 0.05 * s, 0.016 * s, 0.024 * s, INK, 0);
  if (!piglet) {
    for (const dx of [0.08, 0.13])
      poly(
        context,
        [
          [hx + dx * s, hy + 0.11 * s],
          [hx + (dx + 0.015) * s, hy + 0.02 * s],
          [hx + (dx + 0.035) * s, hy + 0.1 * s],
        ],
        BOAR.tusk,
        lw * 0.5,
      );
  }
  ell(context, hx + 0.02 * s, hy + 0.07 * s, 0.04 * s, 0.025 * s, rgba(BOAR.snout, 0.7), 0);
  eye(context, hx - 0.01 * s, hy - 0.04 * s, 0.04 * s, sleeping);
  context.restore();
  if (pose.zzz !== null) bubble(context, x + 0.38, y - 0.78 * s - pose.zzz * 0.25, "Zzz", 1 - pose.zzz * 0.7);
}
