// Sowia Farma — rośliny-zwierzątka z Zagrody (etap 4, Z1 — Analiza 11, rozdz. 3 i 9): Mlecz-krówka, Kurkowy krzaczek,
// Boczkowiec, Wełnianka-owieczka i Kaczeńczyk. Rośliny z wesołymi główkami zwierząt — nikomu nic się nie dzieje:
// mleko zbiera się w kwiatowym kubeczku krówki, jajka leżą w gniazdku z liści kurki, boczek rośnie jak strąk pod
// główką świnki, serek leży na liściu owieczki, a kacze jajo — na liściu lilii Kaczeńczyka.
// Etapy jak w render/art/plants.js (PLANT_ART): 2 — łodyżka z pąkiem w kolorze główki, 3 — główka z zamkniętymi
// oczkami i „Zzz” (roślinka śpi — także po zbiorze, gdy plon odrasta), 4 — otwarte oczka (mrugają), uśmiech i plon.
// `item` — składnik w kółku o promieniu ok. 0,45 wokół (0, 0): butelka mleka, jajka w gniazdku, plaster boczku, serek
// owczy, kacze jajo. Styl Farmy: kontur #3b2f4a, pastelowe kolory, biały błysk, różowe policzki.
// Ten plik nie importuje render/art/plants.js (który dokleja ANIMAL_ART do PLANT_ART) — bez cyklu modułów.
import { INK, LINE, TAU, beak, ell, eye, fillStroke, leaf, poly, roundRect, shine, stalk, stroke } from "./kit.js";

const LEAF = "#5cb85f";
const LEAF_LIGHT = "#8fd27a";
const STEM = "#4f9a4a";
const CHEEK = "rgba(255, 128, 160, 0.55)";

// ---------- Kształty wspólne ----------

/** Kępka kółek z jednym wspólnym konturem (najpierw obrys wszystkich, potem wypełnienie) — puch owieczki, krzaczek. */
function blob(context, circles, fill, lw = LINE) {
  const trace = () => {
    context.beginPath();
    for (const [x, y, r] of circles) {
      context.moveTo(x + r, y);
      context.arc(x, y, r, 0, TAU);
    }
  };
  trace();
  context.lineWidth = lw * 2;
  context.strokeStyle = INK;
  context.stroke();
  trace();
  context.fillStyle = fill;
  context.fill();
}

/** Łodyżka od ziemi do główki (lekko wygięta). */
function stem(context, h, bend = 0.06) {
  stalk(
    context,
    [
      [0, 0],
      [bend, -h * 0.5],
      [0, -h],
    ],
    STEM,
    0.04,
  );
}

/** Pąk na etapie 2: zielone działki i czubek w kolorze przyszłej główki. */
function bud(context, x, y, r, tip) {
  ell(context, x, y - r * 0.15, r * 0.8, r, tip);
  leaf(context, x, y + r * 0.85, r * 1.15, r * 0.5, -0.55, LEAF, { vein: false });
  leaf(context, x, y + r * 0.85, r * 1.15, r * 0.5, 0.55, LEAF, { vein: false });
  shine(context, x - r * 0.3, y - r * 0.5, r * 0.2, r * 0.12);
}

/** Oczka: otwarte (mrugają — `closed`) albo zamknięte, gdy roślinka śpi. */
function eyes(context, x, y, r, gap, closed) {
  eye(context, x - gap, y, r, closed);
  eye(context, x + gap, y, r, closed);
}

// Rumieńce i uśmiech główek zwierzątek.
function cheeks(context, x, y, r, gap) {
  ell(context, x - gap, y, r, r * 0.65, CHEEK, 0);
  ell(context, x + gap, y, r, r * 0.65, CHEEK, 0);
}

function smile(context, x, y, r) {
  context.beginPath();
  context.arc(x, y - r * 0.6, r, 0.35, Math.PI - 0.35);
  context.lineWidth = LINE * 0.8;
  context.strokeStyle = INK;
  context.lineCap = "round";
  context.stroke();
}

/** „Zzz” nad śpiącą główką (dwie literki z, druga mniejsza i wyżej). */
function zzz(context, x, y, size) {
  const letter = (lx, ly, s) =>
    stroke(
      context,
      [
        [lx, ly],
        [lx + s, ly],
        [lx, ly + s],
        [lx + s, ly + s],
      ],
      INK,
      LINE * 0.7,
    );
  letter(x, y, size);
  letter(x + size * 1.2, y - size * 1.3, size * 0.75);
}

/** Liść u nasady (para po obu stronach łodyżki). */
function baseLeaves(context, length, width, angle = 1.1) {
  leaf(context, -0.02, -0.02, length, width, -angle, LEAF);
  leaf(context, 0.02, -0.02, length, width, angle, LEAF);
}

// ---------- Mlecz-krówka ----------

// Główka krówki (Mlecz-krówka); `closed` — oczka zamknięte (etap 3 — drzemie, albo mrugnięcie), `awake` — roślina
// gotowa (uśmiech). Tak samo pozostałe główki.
function cowHead(context, x, y, r, closed, awake) {
  leaf(context, x - r * 0.75, y - r * 0.25, r * 0.85, r * 0.36, -1.95, "#fffaf2", { vein: false });
  leaf(context, x + r * 0.75, y - r * 0.25, r * 0.85, r * 0.36, 1.95, "#fffaf2", { vein: false });
  ell(context, x - r * 0.45, y - r * 0.92, r * 0.13, r * 0.22, "#f1e3c0", LINE * 0.8, -0.45);
  ell(context, x + r * 0.45, y - r * 0.92, r * 0.13, r * 0.22, "#f1e3c0", LINE * 0.8, 0.45);
  ell(context, x, y, r, r * 0.92, "#fffaf2");
  ell(context, x - r * 0.48, y - r * 0.38, r * 0.28, r * 0.22, "#6a5a78", 0, -0.4);
  ell(context, x + r * 0.58, y + r * 0.08, r * 0.18, r * 0.25, "#6a5a78", 0, 0.3);
  ell(context, x, y + r * 0.48, r * 0.56, r * 0.36, "#ffc4d2", LINE * 0.8);
  ell(context, x - r * 0.18, y + r * 0.44, r * 0.06, r * 0.08, INK, 0);
  ell(context, x + r * 0.18, y + r * 0.44, r * 0.06, r * 0.08, INK, 0);
  if (awake) smile(context, x, y + r * 0.66, r * 0.14);
  eyes(context, x, y - r * 0.1, r * 0.17, r * 0.36, closed);
  shine(context, x - r * 0.15, y - r * 0.68, r * 0.16, r * 0.08);
  ell(context, x, y + r * 0.98, r * 0.15, r * 0.15, "#f4c542", LINE * 0.8);
  ell(context, x, y + r * 1.06, r * 0.04, r * 0.04, INK, 0);
}

/** Kwiatowy kubeczek z mlekiem (różowy tulipan, w środku białe mleko). */
function milkCup(context, x, y, r) {
  context.beginPath();
  context.moveTo(x - r, y - r * 0.35);
  context.quadraticCurveTo(x - r * 0.95, y + r * 0.85, x, y + r * 0.9);
  context.quadraticCurveTo(x + r * 0.95, y + r * 0.85, x + r, y - r * 0.35);
  context.closePath();
  fillStroke(context, "#ffd0e0");
  stroke(
    context,
    [
      [x, y + r * 0.85],
      [x, y - r * 0.2],
    ],
    "#ffb3c7",
    LINE * 0.7,
  );
  ell(context, x, y - r * 0.35, r, r * 0.3, "#ffffff", LINE * 0.8);
  shine(context, x - r * 0.4, y - r * 0.4, r * 0.25, r * 0.08, 0);
}

// Butelka mleka (ikona plonu).
function milkBottle(context) {
  roundRect(context, -0.11, -0.36, 0.22, 0.22, 0.05, "#ffffff");
  roundRect(context, -0.21, -0.2, 0.42, 0.6, 0.13, "#ffffff");
  roundRect(context, -0.13, -0.44, 0.26, 0.1, 0.04, "#7fb8e8");
  roundRect(context, -0.21, 0.02, 0.42, 0.22, 0.03, "#bfe3ff", LINE * 0.7);
  ell(context, -0.08, 0.1, 0.06, 0.045, "#6a5a78", 0, -0.3);
  ell(context, 0.09, 0.15, 0.045, 0.035, "#6a5a78", 0, 0.4);
  shine(context, -0.12, -0.08, 0.035, 0.1, 0);
}

// ---------- Kurkowy krzaczek ----------

// Główka kurki (Kurkowy krzaczek).
function chickenHead(context, x, y, r, closed, awake) {
  for (const [dx, dy, size] of [
    [-0.36, -0.9, 0.22],
    [0, -1.04, 0.27],
    [0.36, -0.9, 0.22],
  ])
    ell(context, x + dx * r, y + dy * r, size * r, size * r * 1.1, "#e8465a", LINE * 0.8);
  ell(context, x, y, r, r * 0.95, "#fff6e3");
  ell(context, x + r * 0.1, y + r * 0.72, r * 0.13, r * 0.22, "#e8465a", LINE * 0.8);
  beak(context, x, y + r * 0.16, r * 0.2, "#f4a742");
  eyes(context, x, y - r * 0.18, r * 0.16, r * 0.38, closed);
  if (awake) cheeks(context, x, y + r * 0.22, r * 0.14, r * 0.62);
  shine(context, x - r * 0.45, y - r * 0.5, r * 0.16, r * 0.09);
}

/** Gniazdko z liści: tylna połowa, jajka, przednia krawędź na nich. */
function nest(context, x, y, r, eggs) {
  ell(context, x, y, r, r * 0.42, "#7fae55");
  for (const [dx, dy, size, fill] of eggs) {
    ell(context, x + dx * r, y + dy * r, size * r * 0.78, size * r, fill, LINE * 0.8);
    shine(context, x + (dx - size * 0.3) * r, y + (dy - size * 0.4) * r, size * r * 0.2, size * r * 0.3, 0);
  }
  ell(context, x, y + r * 0.16, r, r * 0.28, "#9fc96a");
  for (const dx of [-0.55, -0.1, 0.4])
    leaf(context, x + dx * r, y + r * 0.2, r * 0.5, r * 0.16, dx < 0 ? -1.3 : 1.3, LEAF_LIGHT, { vein: false });
}

// ---------- Boczkowiec ----------

// Główka świnki (Boczkowiec).
function pigHead(context, x, y, r, closed, awake) {
  poly(
    context,
    [
      [x - r * 0.88, y - r * 0.3],
      [x - r * 0.78, y - r * 1.05],
      [x - r * 0.22, y - r * 0.78],
    ],
    "#ff9ab8",
    LINE * 0.8,
  );
  poly(
    context,
    [
      [x + r * 0.88, y - r * 0.3],
      [x + r * 0.78, y - r * 1.05],
      [x + r * 0.22, y - r * 0.78],
    ],
    "#ff9ab8",
    LINE * 0.8,
  );
  ell(context, x, y, r, r * 0.9, "#ffb3c7");
  ell(context, x, y + r * 0.3, r * 0.38, r * 0.27, "#ff8fb0", LINE * 0.8);
  ell(context, x - r * 0.13, y + r * 0.3, r * 0.06, r * 0.09, INK, 0);
  ell(context, x + r * 0.13, y + r * 0.3, r * 0.06, r * 0.09, INK, 0);
  eyes(context, x, y - r * 0.25, r * 0.16, r * 0.4, closed);
  if (awake) {
    cheeks(context, x, y + r * 0.15, r * 0.13, r * 0.68);
    smile(context, x, y + r * 0.66, r * 0.14);
  }
  shine(context, x - r * 0.45, y - r * 0.5, r * 0.16, r * 0.09);
}

/** Liść w paski (różowe paseczki w poprzek). */
function stripedLeaf(context, x, y, length, width, angle) {
  leaf(context, x, y, length, width, angle, LEAF);
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  for (const t of [0.4, 0.62]) {
    const cx = x + dx * length * t;
    const cy = y + dy * length * t;
    const half = width * 0.55;
    stroke(
      context,
      [
        [cx - Math.cos(angle) * half, cy - Math.sin(angle) * half],
        [cx + Math.cos(angle) * half, cy + Math.sin(angle) * half],
      ],
      "#ffc4d2",
      LINE * 0.9,
    );
  }
}

/** Kręcony wąs-ogonek (spirala z konturem). */
function curl(context, x, y, r) {
  const trace = () => {
    context.beginPath();
    for (let step = 0; step <= 28; step += 1) {
      const t = step / 28;
      const angle = t * TAU * 1.5;
      const radius = r * (1 - t * 0.7);
      const px = x + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * radius;
      if (step) context.lineTo(px, py);
      else context.moveTo(px, py);
    }
  };
  context.lineCap = "round";
  trace();
  context.lineWidth = LINE * 2.4;
  context.strokeStyle = INK;
  context.stroke();
  trace();
  context.lineWidth = LINE * 1.1;
  context.strokeStyle = "#ff9ab8";
  context.stroke();
}

/** Falisty plaster boczku: różowe mięsko z kremowym paskiem tłuszczyku. */
function bacon(context, x, y, w, h, angle) {
  const wave = (index) => Math.sin((index * Math.PI) / 2) * h * 0.18;
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.beginPath();
  for (let index = 0; index <= 8; index += 1) {
    const px = -w / 2 + (w * index) / 8;
    if (index) context.lineTo(px, -h / 2 + wave(index));
    else context.moveTo(px, -h / 2 + wave(index));
  }
  for (let index = 8; index >= 0; index -= 1) context.lineTo(-w / 2 + (w * index) / 8, h / 2 + wave(index));
  context.closePath();
  fillStroke(context, "#ef7a90");
  context.beginPath();
  for (let index = 0; index <= 8; index += 1) {
    const px = -w / 2 + (w * index) / 8 + (index === 0 ? LINE : index === 8 ? -LINE : 0);
    if (index) context.lineTo(px, wave(index) - h * 0.05);
    else context.moveTo(px, wave(index) - h * 0.05);
  }
  context.lineWidth = h * 0.22;
  context.strokeStyle = "#fff0e0";
  context.lineCap = "round";
  context.stroke();
  shine(context, -w * 0.25, -h * 0.2, w * 0.08, h * 0.07, 0);
  context.restore();
}

// ---------- Wełnianka-owieczka ----------

// Kłębek wełny z kółek.
function fluff(context, x, y, r) {
  const circles = [[x, y, r * 0.62]];
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * TAU;
    circles.push([x + Math.cos(angle) * r * 0.72, y + Math.sin(angle) * r * 0.66, r * 0.36]);
  }
  blob(context, circles, "#f7f3ff");
  for (const [dx, dy] of [
    [-0.5, -0.55],
    [0.55, -0.45],
    [0.6, 0.45],
  ])
    shine(context, x + dx * r, y + dy * r, r * 0.12, r * 0.07, 0, 0.9);
}

// Buzia owieczki (Wełnianka-owieczka).
function sheepFace(context, x, y, r, closed, awake) {
  ell(context, x - r * 0.95, y - r * 0.15, r * 0.36, r * 0.16, "#a896ba", LINE * 0.8, -0.35);
  ell(context, x + r * 0.95, y - r * 0.15, r * 0.36, r * 0.16, "#a896ba", LINE * 0.8, 0.35);
  ell(context, x, y, r * 0.8, r, "#d9cce6");
  ell(context, x, y + r * 0.48, r * 0.42, r * 0.3, "#f3ecfa", LINE * 0.7);
  ell(context, x, y + r * 0.4, r * 0.08, r * 0.055, INK, 0);
  eyes(context, x, y - r * 0.14, r * 0.15, r * 0.32, closed);
  if (awake) {
    cheeks(context, x, y + r * 0.3, r * 0.14, r * 0.55);
    smile(context, x, y + r * 0.6, r * 0.13);
  }
}

/** Serek owczy: krążek (bok i wierzch), dziurki i listek ziół. */
function cheese(context, x, y, r) {
  ell(context, x, y + r * 0.28, r, r * 0.45, "#f2d77a");
  ell(context, x, y, r, r * 0.45, "#fff3c4");
  for (const [dx, dy, size] of [
    [-0.4, -0.05, 0.12],
    [0.25, 0.12, 0.09],
    [0.42, -0.15, 0.07],
  ])
    ell(context, x + dx * r, y + dy * r, size * r, size * r * 0.6, "#ecd88a", 0);
  leaf(context, x - r * 0.05, y - r * 0.05, r * 0.55, r * 0.2, -0.6, LEAF_LIGHT, { vein: false });
  shine(context, x - r * 0.55, y - r * 0.2, r * 0.15, r * 0.06, 0);
}

// ---------- Kaczeńczyk ----------

/** Liść lilii z wcięciem (płaski na wodzie). */
function lilyPad(context, x, y, r) {
  context.beginPath();
  context.ellipse(x, y, r, r * 0.34, 0, Math.PI / 2 + 0.32, Math.PI / 2 - 0.32 + TAU);
  context.lineTo(x, y);
  context.closePath();
  fillStroke(context, "#5cae6a");
  for (const angle of [-2.4, -1.57, -0.7])
    stroke(
      context,
      [
        [x, y],
        [x + Math.cos(angle) * r * 0.75, y + Math.sin(angle) * r * 0.25],
      ],
      "#8fd27a",
      LINE * 0.6,
    );
}

// Główka kaczuszki (Kaczeńczyk).
function duckHead(context, x, y, r, closed, awake) {
  leaf(context, x, y - r * 0.85, r * 0.45, r * 0.18, -0.4, "#ffe066", { vein: false });
  leaf(context, x, y - r * 0.85, r * 0.4, r * 0.16, 0.35, "#ffe066", { vein: false });
  ell(context, x, y, r, r * 0.95, "#ffe066");
  eyes(context, x, y - r * 0.2, r * 0.16, r * 0.38, closed);
  ell(context, x, y + r * 0.32, r * 0.48, r * 0.2, "#ff9d4d", LINE * 0.8);
  stroke(
    context,
    [
      [x - r * 0.3, y + r * 0.33],
      [x + r * 0.3, y + r * 0.33],
    ],
    "#e07a2e",
    LINE * 0.6,
  );
  if (awake) cheeks(context, x, y + r * 0.12, r * 0.13, r * 0.64);
  shine(context, x - r * 0.45, y - r * 0.5, r * 0.16, r * 0.09);
}

// Kacze jajo w kropki.
function duckEgg(context, x, y, r) {
  ell(context, x, y, r * 0.78, r, "#cdeee6");
  for (const [dx, dy] of [
    [-0.3, -0.2],
    [0.25, 0.1],
    [-0.05, 0.45],
    [0.35, -0.45],
  ])
    ell(context, x + dx * r, y + dy * r, r * 0.07, r * 0.06, "#8fc4b6", 0);
  shine(context, x - r * 0.3, y - r * 0.45, r * 0.16, r * 0.24, 0);
}

// ---------- Rysunki ----------

export const ANIMAL_ART = {
  // Mlecz-krówka: łodyga z liśćmi mlecza, na czubku główka krówki w łaty z dzwoneczkiem, białe płatki-uszy; gotowa —
  // kwiatowy kubeczek z mlekiem na bocznej gałązce.
  krowka: {
    sprout: "round",
    draw(context, stage, blink) {
      const h = [0, 0, 0.5, 0.82, 0.92][stage];
      const s = stage === 2 ? 0.75 : 1;
      baseLeaves(context, 0.34 * s, 0.1 * s, 1.15);
      baseLeaves(context, 0.28 * s, 0.09 * s, 0.7);
      if (stage === 4) {
        stalk(
          context,
          [
            [0.03, -h * 0.4],
            [0.16, -h * 0.42],
            [0.25, -h * 0.5],
          ],
          STEM,
          0.03,
        );
        milkCup(context, 0.27, -h * 0.55, 0.12);
      }
      stem(context, h);
      if (stage === 2) return bud(context, 0, -h, 0.09, "#fffaf2");
      cowHead(context, 0, -h, 0.19, stage === 3 || blink, stage === 4);
      if (stage === 3) zzz(context, 0.2, -h - 0.24, 0.07);
    },
    item(context) {
      milkBottle(context);
    },
  },

  // Kurkowy krzaczek: zielony krzaczek z główką kurki (grzebyk, dzióbek, korale); gotowy — gniazdko z liści z jajkami.
  kurka: {
    sprout: "round",
    draw(context, stage, blink) {
      const s = [0, 0, 0.62, 0.88, 1][stage];
      blob(
        context,
        [
          [-0.2 * s, -0.18 * s, 0.17 * s],
          [0.2 * s, -0.18 * s, 0.17 * s],
          [0, -0.3 * s, 0.2 * s],
          [0, -0.12 * s, 0.16 * s],
        ],
        LEAF,
      );
      for (const [x, y] of [
        [-0.2, -0.22],
        [0.18, -0.24],
        [0.02, -0.34],
      ])
        ell(context, x * s, y * s, 0.06 * s, 0.035 * s, LEAF_LIGHT, 0, x < 0 ? -0.5 : 0.5);
      if (stage === 4)
        nest(context, 0.32, -0.07, 0.2, [
          [-0.3, -0.35, 0.5, "#fffaf2"],
          [0.32, -0.3, 0.46, "#f6e3c8"],
        ]);
      if (stage === 2) return bud(context, 0, -0.46 * s, 0.08, "#fff6e3");
      const y = -0.62 * s;
      chickenHead(context, 0, y, 0.18, stage === 3 || blink, stage === 4);
      if (stage === 3) zzz(context, 0.2, y - 0.24, 0.07);
    },
    item(context) {
      nest(context, 0, 0.1, 0.38, [
        [-0.32, -0.32, 0.5, "#fffaf2"],
        [0.3, -0.26, 0.46, "#f6e3c8"],
      ]);
    },
  },

  // Boczkowiec: liście w paski, różowa główka z ryjkiem, kręcony wąs-ogonek; gotowy — strąk-plasterek boczku.
  swinka: {
    sprout: "round",
    draw(context, stage, blink) {
      const h = [0, 0, 0.48, 0.8, 0.9][stage];
      const s = stage === 2 ? 0.75 : 1;
      stripedLeaf(context, -0.02, -0.02, 0.34 * s, 0.11 * s, -1.0);
      stripedLeaf(context, 0.02, -0.02, 0.34 * s, 0.11 * s, 1.0);
      stem(context, h, -0.05);
      if (stage >= 3) {
        stripedLeaf(context, 0, -h * 0.45, 0.26, 0.09, 0.85);
        curl(context, 0.2, -h * 0.72, 0.065);
      }
      if (stage === 4) {
        stalk(
          context,
          [
            [-0.02, -h * 0.5],
            [-0.12, -h * 0.52],
            [-0.18, -h * 0.5],
          ],
          STEM,
          0.03,
        );
        bacon(context, -0.21, -h * 0.36, 0.34, 0.13, 1.4);
      }
      if (stage === 2) return bud(context, 0, -h, 0.09, "#ffb3c7");
      pigHead(context, 0, -h, 0.2, stage === 3 || blink, stage === 4);
      if (stage === 3) zzz(context, 0.2, -h - 0.26, 0.07);
    },
    item(context) {
      bacon(context, 0, 0.02, 0.78, 0.3, -0.35);
    },
  },

  // Wełnianka-owieczka: puchata biała kula-kwiat z lawendową główką owieczki; gotowa — serek owczy na liściu.
  owieczka: {
    sprout: "round",
    draw(context, stage, blink) {
      const h = [0, 0, 0.45, 0.72, 0.8][stage];
      const s = stage === 2 ? 0.75 : 1;
      baseLeaves(context, 0.3 * s, 0.1 * s, 1.1);
      if (stage === 4) {
        leaf(context, 0.04, -0.06, 0.36, 0.12, 1.35, LEAF);
        cheese(context, 0.3, -0.12, 0.15);
      }
      stem(context, h);
      if (stage === 2) return bud(context, 0, -h, 0.09, "#f7f3ff");
      const r = stage === 4 ? 0.3 : 0.26;
      fluff(context, 0, -h, r);
      sheepFace(context, 0, -h + r * 0.08, r * 0.56, stage === 3 || blink, stage === 4);
      if (stage === 3) zzz(context, 0.24, -h - r - 0.1, 0.07);
    },
    item(context) {
      cheese(context, 0, 0.02, 0.36);
    },
  },

  // Kaczeńczyk (akwarium-staw): liść lilii na wodzie, żółta główka kaczuszki z pomarańczowym dzióbkiem; gotowy — kacze
  // jajo na liściu.
  kaczuszka: {
    sprout: "round",
    draw(context, stage, blink) {
      const s = [0, 0, 0.65, 0.9, 1][stage];
      const h = 0.5 * s;
      lilyPad(context, 0, -0.02, 0.44 * s);
      stem(context, h, 0.04);
      leaf(context, 0.02, -h * 0.5, 0.18 * s, 0.07 * s, 0.9, LEAF_LIGHT, { vein: false });
      if (stage === 4) duckEgg(context, 0.28, -0.11, 0.11);
      if (stage === 2) return bud(context, 0, -h, 0.08, "#ffe066");
      duckHead(context, 0, -h, 0.17, stage === 3 || blink, stage === 4);
      if (stage === 3) zzz(context, 0.18, -h - 0.22, 0.065);
    },
    item(context) {
      duckEgg(context, 0, 0.02, 0.34);
    },
  },
};

/**
 * Kłębek wełny (z Wełnianki-owieczki — etap 4, Z1) w kwadracie jednostkowym ikony: lawendowo-biały kłębek z nitkami
 * i luźnym końcem.
 */
export function paintWool(context) {
  ell(context, 0.5, 0.86, 0.26, 0.05, "rgba(59, 47, 74, 0.18)", 0);
  ell(context, 0.5, 0.52, 0.3, 0.3, "#f1e6fb");
  context.save();
  context.beginPath();
  context.arc(0.5, 0.52, 0.28, 0, TAU);
  context.clip();
  for (const [x, y, r, from, to] of [
    [0.3, 0.3, 0.32, 0.2, 1.6],
    [0.72, 0.36, 0.3, 1.4, 3.0],
    [0.5, 0.9, 0.34, 3.6, 5.6],
    [0.2, 0.7, 0.26, 4.8, 6.6],
  ]) {
    context.beginPath();
    context.arc(x, y, r, from, to);
    context.lineWidth = 0.028;
    context.strokeStyle = "#c9b3e0";
    context.stroke();
  }
  context.restore();
  stroke(
    context,
    [
      [0.74, 0.68],
      [0.86, 0.78],
      [0.8, 0.9],
    ],
    INK,
    LINE * 1.8,
  );
  stroke(
    context,
    [
      [0.74, 0.68],
      [0.86, 0.78],
      [0.8, 0.9],
    ],
    "#c9b3e0",
    LINE * 0.8,
  );
  shine(context, 0.38, 0.38, 0.07, 0.04);
}
