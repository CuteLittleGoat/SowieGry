// Sowia Farma — wędrowni goście i Plac wędrowców (etap 3, P5a; Analiza 9, rozdz. 10.7). Styl Sowiego Świata (kontur
// INK, pastelowe kolory, biały błysk — render/art/kit.js). Jednostki świata: 1 = kafelek.
//
// - `drawVisitor(context, id, x, y)` — gość od przodu, (x, y) — środek stóp: Kret Wiesław (ten sam co w kopalni —
//   `drawMole`), Borsuk Bazyli w słomkowym kapeluszu pszczelarza z dwiema pszczółkami i słoikiem miodu, śnieżna
//   Sowa-podróżniczka Aurora z torbą podróżną pełną naklejek, Świerszcz Fryderyk ze skrzypkami i muszką, Sroka Gabrysia
//   z długim ogonem i naszyjnikiem z koralików.
// - `drawKram(context, id, x, y)` — wóz gościa (3 × 2 kafelki, lewy górny róg w (x, y)): koła, skrzynia, daszek
//   w paski w kolorze gościa (`VISITORS[id].kram.color`), szyld z imieniem i towar na skrzyni.
// - `drawPlaza(context, x, w, guest, { lights })` — Plac wędrowców: tabliczka na latarni i latarenki na sznurku; bez
//   gościa — parasol ze stolikiem (puste miejsce na wóz).
import { VISITORS } from "../../data/visitors.js";
import { INK, LINE, beak, ell, eye, fillStroke, poly, roundRect, shade, shadow, shine, star, stroke } from "./kit.js";
import { crystalShard } from "./decor.js";
import { drawMole } from "./mine.js";
import { STILL, owlWing, withBreath, withTilt } from "./pose.js";

const WOOD = "#c98d5e";
const WOOD_DARK = "#8a5a3b";
// Kolory latarenek na sznurku nad placem.
const BULBS = Object.freeze(["#f4c542", "#ff9fb2", "#7cc96a", "#4d9de0", "#ff9d4d", "#b48ce0"]);

// Napis wyśrodkowany czcionką Fredoka.
function label(context, value, x, y, size, color = INK) {
  context.fillStyle = color;
  context.font = `700 ${size}px Fredoka, system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(value, x, y);
}

/** Mała pszczółka (żółta, czarny pasek, białe skrzydełka). */
function bee(context, x, y, r = 0.06) {
  for (const side of [-1, 1]) ell(context, x + side * r * 0.5, y - r * 0.9, r * 0.6, r * 0.45, "#ffffff", LINE * 0.4);
  ell(context, x, y, r, r * 0.75, "#f4c542", LINE * 0.5);
  roundRect(context, x - r * 0.15, y - r * 0.7, r * 0.3, r * 1.4, r * 0.1, INK, 0);
}

// ---------- Goście ----------

/** Borsuk Bazyli, pszczelarz: szary borsuk z biało-czarną buzią, słomkowy kapelusz z siatką, słoik miodu w łapkach. */
function badger(context, x, y, pose, ground) {
  const s = 0.5;
  if (ground) shadow(context, x, y, s * 0.62, s * 0.12);
  for (const side of [-1, 1])
    ell(context, x + side * s * 0.24, y - s * 0.06, s * 0.17, s * 0.09, "#4a4048", LINE * 0.6);
  withBreath(context, x, y, pose, () => {
    ell(context, x, y - s * 0.6, s * 0.6, s * 0.6, "#9d97a6");
    ell(context, x, y - s * 0.5, s * 0.4, s * 0.4, "#5f5870", 0);
    // Słoik miodu w łapkach (macha — podnosi go wysoko).
    const jar = y - pose.wave * s * 0.09;
    roundRect(context, x - s * 0.17, jar - s * 0.72, s * 0.34, s * 0.36, s * 0.07, "#f4a52a", LINE * 0.7);
    roundRect(context, x - s * 0.19, jar - s * 0.8, s * 0.38, s * 0.1, s * 0.04, "#ffffff", LINE * 0.6);
    roundRect(context, x - s * 0.1, jar - s * 0.6, s * 0.2, s * 0.12, s * 0.03, "#fff6e3", LINE * 0.4);
    shine(context, x - s * 0.1, jar - s * 0.66, s * 0.03, s * 0.08, 0, 0.7);
    for (const side of [-1, 1])
      ell(context, x + side * s * 0.2, jar - s * 0.58, s * 0.1, s * 0.08, "#4a4048", LINE * 0.6);
    withTilt(context, x, jar - s * 1.0, pose, () => {
      // Głowa: uszka, biała buzia z czarnymi paskami przez oczy, czarny nosek.
      const hy = y - s * 1.38;
      for (const side of [-1, 1]) {
        ell(context, x + side * s * 0.34, hy - s * 0.26, s * 0.12, s * 0.11, "#4a4048", LINE * 0.7);
        ell(context, x + side * s * 0.34, hy - s * 0.26, s * 0.06, s * 0.05, "#ffffff", 0);
      }
      ell(context, x, hy, s * 0.46, s * 0.4, "#ffffff");
      for (const side of [-1, 1]) {
        ell(context, x + side * s * 0.19, hy + s * 0.02, s * 0.1, s * 0.3, "#4a4048", 0, side * -0.25);
        ell(context, x + side * s * 0.18, hy - s * 0.02, s * 0.075, s * 0.075, "#ffffff", 0);
        eye(context, x + side * s * 0.18, hy - s * 0.02, s * 0.055, pose.blink);
      }
      ell(context, x, hy + s * 0.2, s * 0.09, s * 0.065, INK, 0);
      ell(context, x - s * 0.025, hy + s * 0.185, s * 0.025, s * 0.015, "#ffffff", 0);
      // Słomkowy kapelusz z białą siatką pszczelarza zawiniętą na główce.
      ell(context, x, hy - s * 0.34, s * 0.66, s * 0.13, "#f2d48a");
      roundRect(context, x - s * 0.3, hy - s * 0.64, s * 0.6, s * 0.32, s * 0.12, "#f2d48a", LINE * 0.8);
      roundRect(context, x - s * 0.31, hy - s * 0.46, s * 0.62, s * 0.1, s * 0.04, "#ffffff", LINE * 0.6);
      context.strokeStyle = "rgba(59, 47, 74, 0.35)";
      context.lineWidth = LINE * 0.3;
      context.beginPath();
      for (let mesh = 1; mesh < 6; mesh += 1) {
        context.moveTo(x - s * 0.31 + mesh * s * 0.103, hy - s * 0.46);
        context.lineTo(x - s * 0.31 + mesh * s * 0.103, hy - s * 0.36);
      }
      context.stroke();
    });
    // Pszczółki krążą nad kapeluszem.
    const buzz = (pose.breath + pose.tilt) * 0.02;
    bee(context, x + s * 0.62 + buzz, y - s * 2.0 - buzz);
    bee(context, x - s * 0.7 - buzz, y - s * 1.58 + buzz, 0.05);
  });
}

/** Sowa-podróżniczka Aurora: śnieżna sowa w ciemne kropki, z żółtymi oczami, torbą z naklejkami i niebieską chustą. */
function snowyOwl(context, x, y, pose, ground) {
  const s = 0.5;
  if (ground) shadow(context, x, y, s * 0.62, s * 0.12);
  for (const side of [-1, 1])
    ell(context, x + side * s * 0.25, y - s * 0.04, s * 0.14, s * 0.07, "#f4c542", LINE * 0.6);
  withBreath(context, x, y, pose, () => {
    ell(context, x, y - s * 0.62, s * 0.62, s * 0.66, "#f7f5ef");
    ell(context, x, y - s * 0.48, s * 0.4, s * 0.42, "#ffffff", 0);
    for (const [dx, dy] of [
      [-0.32, -0.75],
      [0.3, -0.82],
      [-0.12, -0.92],
      [0.14, -0.6],
      [-0.38, -0.45],
      [0.36, -0.4],
    ])
      ell(context, x + dx * s, y + dy * s, s * 0.06, s * 0.035, "#5f5870", 0);
    for (const side of [-1, 1]) owlWing(context, x, y, s, side, pose, "#ecebe4");
    // Torba podróżna na pasku przez ramię (z prawego ramienia do lewego boku), pełna naklejek z podróży.
    stroke(
      context,
      [
        [x + s * 0.4, y - s * 1.12],
        [x - s * 0.5, y - s * 0.5],
      ],
      INK,
      s * 0.1,
    );
    stroke(
      context,
      [
        [x + s * 0.4, y - s * 1.12],
        [x - s * 0.5, y - s * 0.5],
      ],
      "#c97f32",
      s * 0.06,
    );
    roundRect(context, x - s * 0.86, y - s * 0.62, s * 0.62, s * 0.5, s * 0.1, "#e8a04a", LINE * 0.8);
    roundRect(context, x - s * 0.86, y - s * 0.62, s * 0.62, s * 0.2, s * 0.08, "#d9893a", LINE * 0.7);
    ell(context, x - s * 0.55, y - s * 0.44, s * 0.04, s * 0.04, "#f4c542", LINE * 0.4);
    ell(context, x - s * 0.74, y - s * 0.26, s * 0.07, s * 0.07, "#ff6f91", LINE * 0.5);
    ell(context, x - s * 0.36, y - s * 0.24, s * 0.06, s * 0.06, "#4d9de0", LINE * 0.5);
    star(context, x - s * 0.55, y - s * 0.24, s * 0.08, 5, 0.45, "#7cc96a", LINE * 0.5);
    // Chusta podróżniczki.
    roundRect(context, x - s * 0.42, y - s * 1.04, s * 0.84, s * 0.16, s * 0.08, "#4d9de0", LINE * 0.8);
    poly(
      context,
      [
        [x + s * 0.12, y - s * 0.92],
        [x + s * 0.3, y - s * 0.92],
        [x + s * 0.24, y - s * 0.7],
      ],
      "#4d9de0",
      LINE * 0.6,
    );
    withTilt(context, x, y - s * 1.0, pose, () => {
      const hy = y - s * 1.38;
      ell(context, x, hy, s * 0.55, s * 0.48, "#f7f5ef");
      for (const [dx, dy] of [
        [-0.3, -0.28],
        [0.28, -0.3],
        [0, -0.38],
      ])
        ell(context, x + dx * s, hy + dy * s, s * 0.05, s * 0.03, "#5f5870", 0);
      for (const side of [-1, 1]) {
        if (!pose.blink) ell(context, x + side * s * 0.2, hy, s * 0.15, s * 0.15, "#f4c542", LINE * 0.5);
        eye(context, x + side * s * 0.2, hy, s * 0.1, pose.blink);
      }
      beak(context, x, hy + s * 0.1, s * 0.07, "#5f5870");
    });
  });
}

/** Świerszcz Fryderyk, grajek: zielony świerszcz z długimi czułkami, czerwoną muszką i skrzypkami. */
function cricket(context, x, y, pose, ground) {
  const s = 0.5;
  if (ground) shadow(context, x, y, s * 0.6, s * 0.12);
  // Duże tylne nogi: goleń od kolana w dół (na zewnątrz) i grube udo od biodra do kolana.
  for (const side of [-1, 1]) {
    const knee = [x + side * s * 0.62, y - s * 0.98];
    const foot = [x + side * s * 0.78, y - s * 0.05];
    stroke(context, [knee, foot], INK, s * 0.12);
    stroke(context, [knee, foot], "#5a9e4b", s * 0.065);
    ell(context, foot[0] + side * s * 0.04, y - s * 0.03, s * 0.11, s * 0.05, "#3a7d63", LINE * 0.5);
    ell(context, x + side * s * 0.47, y - s * 0.66, s * 0.14, s * 0.36, "#5a9e4b", LINE * 0.8, side * 0.35);
    ell(context, x + side * s * 0.47, y - s * 0.6, s * 0.06, s * 0.2, "#8fd37a", 0, side * 0.35);
  }
  withBreath(context, x, y, pose, () => {
    ell(context, x, y - s * 0.6, s * 0.36, s * 0.52, "#7cc96a");
    ell(context, x, y - s * 0.5, s * 0.22, s * 0.36, "#c8eab0", 0);
    for (let ring = 0; ring < 3; ring += 1)
      stroke(
        context,
        [
          [x - s * 0.16, y - s * (0.32 + ring * 0.16)],
          [x + s * 0.16, y - s * (0.32 + ring * 0.16)],
        ],
        "rgba(59, 47, 74, 0.25)",
        LINE * 0.5,
      );
    // Skrzypki na ramieniu (po lewej) i smyczek (gra — smyczek chodzi tam i z powrotem).
    const bow = pose.wave === 1 ? -0.1 : pose.wave * 0.09;
    context.save();
    context.translate(x - s * 0.18, y - s * 0.78);
    context.rotate(-0.55);
    ell(context, 0, s * 0.12, s * 0.17, s * 0.15, "#c96f3b", LINE * 0.7);
    ell(context, 0, -s * 0.1, s * 0.13, s * 0.12, "#c96f3b", LINE * 0.7);
    roundRect(context, -s * 0.03, -s * 0.48, s * 0.06, s * 0.36, s * 0.02, "#5a3b28", LINE * 0.5);
    for (const side of [-1, 1]) ell(context, side * s * 0.06, s * 0.02, s * 0.015, s * 0.05, INK, 0);
    context.restore();
    stroke(
      context,
      [
        [x - s * (0.55 - bow), y - s * (0.55 + bow * 0.5)],
        [x + s * (0.3 + bow), y - s * (1.0 + bow * 0.5)],
      ],
      "#8a5a3b",
      s * 0.035,
    );
    withTilt(context, x, y - s * 0.98, pose, () => {
      // Głowa: duże oczy, uśmiech, długie czułki.
      const hy = y - s * 1.3;
      for (const side of [-1, 1]) {
        context.beginPath();
        context.moveTo(x + side * s * 0.1, hy - s * 0.28);
        context.quadraticCurveTo(x + side * s * 0.2, hy - s * 1.05, x + side * s * 0.75, hy - s * 0.9);
        context.lineWidth = LINE * 0.8;
        context.strokeStyle = INK;
        context.stroke();
        ell(context, x + side * s * 0.75, hy - s * 0.9, s * 0.04, s * 0.04, "#5a9e4b", LINE * 0.4);
      }
      ell(context, x, hy, s * 0.4, s * 0.34, "#7cc96a");
      for (const side of [-1, 1]) {
        if (!pose.blink) ell(context, x + side * s * 0.2, hy - s * 0.05, s * 0.14, s * 0.15, "#ffffff", LINE * 0.5);
        eye(context, x + side * s * 0.2, hy - s * 0.04, s * 0.09, pose.blink);
      }
      context.beginPath();
      context.arc(x, hy + s * 0.08, s * 0.1, 0.3, Math.PI - 0.3);
      context.lineWidth = LINE * 0.7;
      context.strokeStyle = INK;
      context.stroke();
    });
    // Czerwona muszka (pod brodą — nie przechyla się z główką).
    const neck = y - s * 0.92;
    for (const side of [-1, 1])
      poly(
        context,
        [
          [x, neck],
          [x + side * s * 0.2, neck - s * 0.1],
          [x + side * s * 0.2, neck + s * 0.1],
        ],
        "#e8465a",
        LINE * 0.6,
      );
    ell(context, x, neck, s * 0.05, s * 0.05, "#e8465a", LINE * 0.5);
  });
}

/** Sroka Gabrysia: czarno-biała sroka z niebieskozielonymi skrzydłami, długim ogonem i naszyjnikiem z koralików. */
function magpie(context, x, y, pose, ground) {
  const s = 0.5;
  if (ground) shadow(context, x, y, s * 0.7, s * 0.12);
  // Długi ogon (w prawo, w dół).
  poly(
    context,
    [
      [x + s * 0.15, y - s * 0.55],
      [x + s * 0.95, y - s * 0.02],
      [x + s * 0.82, y + s * 0.06],
      [x + s * 0.05, y - s * 0.32],
    ],
    "#2f6f8f",
    LINE * 0.8,
  );
  stroke(
    context,
    [
      [x + s * 0.3, y - s * 0.38],
      [x + s * 0.82, y - s * 0.02],
    ],
    "#4fa3b8",
    s * 0.04,
  );
  for (const side of [-1, 1])
    stroke(
      context,
      [
        [x + side * s * 0.16, y - s * 0.3],
        [x + side * s * 0.2, y - s * 0.02],
      ],
      INK,
      s * 0.05,
    );
  withBreath(context, x, y, pose, () => {
    ell(context, x, y - s * 0.62, s * 0.5, s * 0.58, "#2e2a3a");
    ell(context, x, y - s * 0.45, s * 0.34, s * 0.36, "#ffffff", 0);
    for (const side of [-1, 1]) {
      owlWing(context, x, y, s, side, pose, "#355d86");
      if (side > 0 && pose.wave) continue;
      ell(context, x + side * s * 0.47, y - s * 0.82, s * 0.12, s * 0.15, "#ffffff", LINE * 0.5, side * 0.25);
    }
    withTilt(context, x, y - s * 1.0, pose, () => {
      const hy = y - s * 1.36;
      ell(context, x, hy, s * 0.42, s * 0.39, "#2e2a3a");
      for (const side of [-1, 1]) {
        ell(context, x + side * s * 0.17, hy - s * 0.02, s * 0.1, s * 0.1, "#ffffff", 0);
        eye(context, x + side * s * 0.17, hy - s * 0.02, s * 0.07, pose.blink);
        ell(context, x + side * s * 0.28, hy + s * 0.14, s * 0.07, s * 0.04, "rgba(255, 159, 178, 0.6)", 0);
      }
      beak(context, x, hy + s * 0.12, s * 0.08, "#5f5870");
    });
    // Naszyjnik z koralików i różowy kryształek.
    ["#ff9fb2", "#4d9de0", "#f4c542", "#7cc96a", "#ff9fb2", "#4d9de0", "#f4c542"].forEach((color, at) => {
      const angle = Math.PI * (0.18 + at * 0.11);
      ell(
        context,
        x + Math.cos(angle) * s * 0.32,
        y - s * 1.02 + Math.sin(angle) * s * 0.18,
        s * 0.045,
        s * 0.045,
        color,
        LINE * 0.4,
      );
    });
    crystalShard(context, x, y - s * 0.7, s * 0.18, "#ff9fb2", 0);
  });
}

/**
 * Wędrowny gość `id` od przodu; (x, y) — środek stóp (jak `drawResident` w render/town.js), `pose` — poza
 * (render/art/pose.js), `ground` — cień na ziemi.
 */
export function drawVisitor(context, id, x, y, pose = STILL, ground = true) {
  if (id === "wieslaw") drawMole(context, x, y, { size: 1.15, cart: false, pose, ground });
  else if (id === "bazyli") badger(context, x, y, pose, ground);
  else if (id === "aurora") snowyOwl(context, x, y, pose, ground);
  else if (id === "fryderyk") cricket(context, x, y, pose, ground);
  else if (id === "gabrysia") magpie(context, x, y, pose, ground);
}

// ---------- Wóz gościa i plac ----------

/** Nuta (główka i laseczka). */
function note(context, x, y, r = 0.07) {
  ell(context, x, y, r, r * 0.75, INK, 0, -0.4);
  stroke(
    context,
    [
      [x + r * 0.85, y - r * 0.1],
      [x + r * 0.85, y - r * 3.2],
      [x + r * 2.2, y - r * 2.6],
    ],
    INK,
    r * 0.35,
  );
}

/** Towar na skrzyni wozu (y — górna krawędź skrzyni). */
function goods(context, id, x, y) {
  if (id === "wieslaw") {
    [
      [0.55, "#d9824a"],
      [0.95, "#c9d1d9"],
      [1.35, "#f4c542"],
    ].forEach(([dx, color]) =>
      poly(
        context,
        [
          [x + dx - 0.16, y],
          [x + dx - 0.12, y - 0.16],
          [x + dx + 0.02, y - 0.22],
          [x + dx + 0.16, y - 0.12],
          [x + dx + 0.17, y],
        ],
        color,
        LINE * 0.7,
      ),
    );
    crystalShard(context, x + 1.85, y + 0.02, 0.3, "#ff9fb2", -0.15);
    crystalShard(context, x + 2.15, y + 0.02, 0.36, "#8fd3ff", 0.1);
    crystalShard(context, x + 2.42, y + 0.02, 0.24, "#c9b8ff", 0.25);
  } else if (id === "bazyli") {
    for (const dx of [0.5, 0.92, 1.34]) {
      roundRect(context, x + dx - 0.15, y - 0.32, 0.3, 0.32, 0.07, "#f4a52a", LINE * 0.7);
      roundRect(context, x + dx - 0.17, y - 0.4, 0.34, 0.09, 0.04, "#ffffff", LINE * 0.6);
      shine(context, x + dx - 0.08, y - 0.2, 0.025, 0.07, 0, 0.7);
    }
    // Ul-kopułka.
    for (let ring = 0; ring < 3; ring += 1)
      roundRect(
        context,
        x + 2.05 - (0.34 - ring * 0.08),
        y - 0.18 - ring * 0.17,
        (0.34 - ring * 0.08) * 2,
        0.2,
        0.09,
        ring % 2 ? "#e0a92e" : "#f4c542",
        LINE * 0.7,
      );
    ell(context, x + 2.05, y - 0.08, 0.06, 0.05, INK, 0);
    bee(context, x + 2.45, y - 0.55, 0.05);
  } else if (id === "aurora") {
    // Globus na nóżce i torebki z nasionami.
    roundRect(context, x + 0.58, y - 0.12, 0.3, 0.12, 0.04, WOOD_DARK, LINE * 0.6);
    stroke(
      context,
      [
        [x + 0.73, y - 0.12],
        [x + 0.73, y - 0.22],
      ],
      INK,
      0.03,
    );
    ell(context, x + 0.73, y - 0.42, 0.22, 0.22, "#4d9de0");
    ell(context, x + 0.66, y - 0.47, 0.08, 0.06, "#7cc96a", 0, 0.4);
    ell(context, x + 0.82, y - 0.34, 0.06, 0.05, "#7cc96a", 0, -0.3);
    shine(context, x + 0.62, y - 0.52, 0.04, 0.025);
    ["#ff9fb2", "#f4c542", "#7cc96a"].forEach((color, at) => {
      roundRect(context, x + 1.3 + at * 0.36, y - 0.36, 0.28, 0.36, 0.04, color, LINE * 0.6);
      ell(context, x + 1.44 + at * 0.36, y - 0.2, 0.05, 0.05, "#fffaf2", 0);
    });
  } else if (id === "fryderyk") {
    // Futerał na skrzypki, bębenek i nuty.
    roundRect(context, x + 0.35, y - 0.24, 0.95, 0.24, 0.1, WOOD_DARK, LINE * 0.7);
    ell(context, x + 0.62, y - 0.12, 0.05, 0.05, "#f4c542", 0);
    roundRect(context, x + 1.6, y - 0.36, 0.5, 0.36, 0.08, "#e8465a", LINE * 0.7);
    ell(context, x + 1.85, y - 0.36, 0.25, 0.07, "#fffaf2", LINE * 0.6);
    for (const dx of [1.68, 1.85, 2.02])
      stroke(
        context,
        [
          [x + dx, y - 0.3],
          [x + dx + 0.08, y - 0.05],
        ],
        "#f4c542",
        0.025,
      );
    note(context, x + 2.45, y - 0.25);
  } else if (id === "gabrysia") {
    // Lusterko, sznur korali i wazonik.
    ell(context, x + 0.7, y - 0.24, 0.2, 0.2, "#f4c542");
    ell(context, x + 0.7, y - 0.24, 0.13, 0.13, "#dff5fb", LINE * 0.5);
    shine(context, x + 0.65, y - 0.3, 0.04, 0.025);
    ["#ff9fb2", "#4d9de0", "#f4c542", "#7cc96a", "#b48ce0"].forEach((color, at) =>
      ell(context, x + 1.15 + at * 0.16, y - 0.07 - Math.sin(at * 0.8) * 0.06, 0.07, 0.07, color, LINE * 0.5),
    );
    roundRect(context, x + 2.12, y - 0.38, 0.26, 0.38, 0.1, "#b48ce0", LINE * 0.7);
    ell(context, x + 2.25, y - 0.38, 0.1, 0.04, "#9b6ddb", LINE * 0.5);
  }
}

/**
 * Wóz gościa `id` na Placu wędrowców: (x, y) — lewy górny róg obiektu 3 × 2 kafelki (data/town.js, `kram`); koła stoją
 * na linii bruku (y + 1,9). Daszek wystaje nad obiekt (aż do nieba).
 */
export function drawKram(context, id, x, y) {
  const guest = VISITORS[id];
  if (!guest) return;
  const color = guest.kram.color;
  const ground = y + 1.9;
  shadow(context, x + 1.5, ground + 0.02, 1.35, 0.1, 0.22);
  // Słupki daszka.
  for (const px of [x + 0.3, x + 2.7]) roundRect(context, px - 0.05, y - 1.0, 0.1, 1.95, 0.03, WOOD_DARK, LINE * 0.8);
  // Skrzynia wozu z deskami.
  const top = y + 0.85;
  roundRect(context, x + 0.15, top, 2.7, 0.75, 0.08, WOOD);
  context.strokeStyle = shade(WOOD, -0.25);
  context.lineWidth = 0.02;
  context.beginPath();
  for (const dx of [0.8, 1.5, 2.2]) {
    context.moveTo(x + dx, top + 0.06);
    context.lineTo(x + dx, top + 0.69);
  }
  context.stroke();
  // Koła.
  for (const wx of [x + 0.62, x + 2.38]) {
    ell(context, wx, ground - 0.3, 0.3, 0.3, WOOD_DARK);
    ell(context, wx, ground - 0.3, 0.2, 0.2, shade(WOOD, 0.1), LINE * 0.5);
    context.strokeStyle = WOOD_DARK;
    context.lineWidth = 0.035;
    context.beginPath();
    for (let spoke = 0; spoke < 4; spoke += 1) {
      const angle = (spoke * Math.PI) / 4;
      context.moveTo(wx - Math.cos(angle) * 0.2, ground - 0.3 - Math.sin(angle) * 0.2);
      context.lineTo(wx + Math.cos(angle) * 0.2, ground - 0.3 + Math.sin(angle) * 0.2);
    }
    context.stroke();
    ell(context, wx, ground - 0.3, 0.06, 0.06, "#f4c542", LINE * 0.5);
  }
  goods(context, id, x + 0.1, top);
  // Daszek w paski z falbanką i szyld z imieniem gościa.
  const roof = y - 1.15;
  for (let stripe = 0; stripe < 7; stripe += 1)
    roundRect(context, x + 0.05 + stripe * 0.414, roof, 0.414, 0.5, 0.05, stripe % 2 ? "#ffffff" : color, LINE * 0.6);
  for (let scallop = 0; scallop < 7; scallop += 1) {
    context.beginPath();
    context.arc(x + 0.257 + scallop * 0.414, roof + 0.5, 0.207, 0, Math.PI);
    fillStroke(context, scallop % 2 ? "#ffffff" : color, LINE * 0.6);
  }
  roundRect(context, x + 0.55, roof - 0.48, 1.9, 0.42, 0.1, "#fff6e3", LINE * 0.8);
  label(context, guest.kram.sign, x + 1.5, roof - 0.27, 0.24);
}

/**
 * Plac wędrowców (kolumny `x` … `x + w − 1`): tabliczka „Plac wędrowców” na latarni w pierwszej kolumnie i latarenki
 * na sznurku nad placem (`lights` — bez nich w festyn); gdy nie ma gościa (`guest` null) — parasol w paski ze stolikiem
 * w miejscu na wóz.
 */
export function drawPlaza(context, x, w, guest, { lights = true } = {}) {
  // Latarenki na sznurku (od latarni na początku placu do latarni na końcu; w festyn — girlandy zamiast nich).
  const x0 = x + 0.5;
  const x1 = x + w - 0.5;
  if (lights) plazaLights(context, x0, x1);
  // Tabliczka na latarni na początku placu.
  roundRect(context, x + 0.02, 3.42, 0.96, 0.46, 0.08, "#fff6e3", LINE * 0.8);
  label(context, "Plac", x + 0.5, 3.55, 0.15);
  label(context, "wędrowców", x + 0.5, 3.75, 0.13);
  if (guest) return;
  // Bez gościa: parasol w paski i okrągły stolik.
  const cx = x + 2.5;
  shadow(context, cx, 4.9, 0.6, 0.08);
  roundRect(context, cx - 0.04, 2.6, 0.08, 2.25, 0.03, "#5f5870", LINE * 0.6);
  for (let slice = 0; slice < 6; slice += 1) {
    const a0 = Math.PI + (slice * Math.PI) / 6;
    const a1 = Math.PI + ((slice + 1) * Math.PI) / 6;
    context.beginPath();
    context.moveTo(cx, 2.75);
    context.arc(cx, 3.15, 0.95, a0, a1);
    context.closePath();
    fillStroke(context, slice % 2 ? "#ffffff" : "#ff9d4d", LINE * 0.6);
  }
  roundRect(context, cx - 0.42, 4.32, 0.84, 0.1, 0.04, WOOD, LINE * 0.7);
  roundRect(context, cx - 0.05, 4.42, 0.1, 0.45, 0.03, WOOD_DARK, LINE * 0.6);
}

/** Latarenki na sznurku między (x0, 2,8) a (x1, 2,8). */
function plazaLights(context, x0, x1) {
  context.beginPath();
  context.moveTo(x0, 2.8);
  context.quadraticCurveTo((x0 + x1) / 2, 3.35, x1, 2.8);
  context.lineWidth = 0.025;
  context.strokeStyle = INK;
  context.stroke();
  for (let bulb = 1; bulb < 8; bulb += 1) {
    const t = bulb / 8;
    const bx = x0 + (x1 - x0) * t;
    const by = 2.8 + 0.55 * 2 * t * (1 - t);
    ell(context, bx, by + 0.08, 0.06, 0.08, BULBS[bulb % BULBS.length], LINE * 0.5);
    ell(context, bx - 0.02, by + 0.05, 0.015, 0.025, "rgba(255, 255, 255, 0.75)", 0);
  }
}
