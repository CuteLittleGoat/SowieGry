// Sowia Farma — stroje klas na Sówce w kopalni (Analiza 9, rozdz. 6.4: „po wyborze klasy ma się zmienić wygląd
// Sówki”; etap K2 — zaakceptowane 2026-12-03). Warstwy jak dodatki z Garderoby: rysowane w UKŁADZIE PUDEŁKA SÓWKI
// 128 × 128 (te same współrzędne co pliki SVG w assets/svg/sowa/: głowa u góry ok. y 26, uszka 17, brzuszek 94,
// lewe skrzydło ok. x 24, prawe ok. x 104), z konturem #3b2f4a grubości 4. `drawOutfit` powtarza przekształcenia
// `drawOwl` (shared/world/owl.js: punkt zaczepienia 64 / 122, przesunięcie, obrót, skala, odbicie), więc strój
// rusza się razem z Sówką. Warstwa "behind" — za Sówką (peleryna, torba), "front" — na wierzchu (nakrycie głowy,
// strój, broń w prawym skrzydle, druga ręka w lewym).
//
// Klasy (data/mine.js, CLASSES[cls].outfit): Wojowniczka — hełm-garnek z czerwonym piórkiem i tarcza z liścia;
// Czarodziejka — fioletowa czapka czarodziejki z gwiazdką i księżycem, mała peleryna; Poszukiwaczka skarbów —
// brązowy kapelusz poszukiwacza przygód z ciemną opaską (w stylu Indiany Jonesa — nasz własny, sowi rysunek),
// skórzana torba przez ramię i bicz. Broń i reszta ekwipunku zmieniają wygląd (kolor poziomu, tarcza, pancerz, szata,
// kamizelka, latarka, księga, kompas). Klasy premium (rozdz. 6.5): Sowa-Astronautka — hełm-bańka, kołnierz skafandra
// z panelem i plecak odrzutowy z płomyczkami, pistolet na gwiezdny pył; Sowa-Piratka — trójgraniasty kapelusz
// z piórem humbaka, czerwona chusta i lunetka, armatka z konfetti; Sowa-Ogrodniczka-Ninja — opaska z liścia z dwoma
// liściastymi końcami i pas ninja, konewka-wyrzutnia. Kapeć — różowy, puchaty, z pomponem. Klasa-nagroda eventu (Analiza
// 20): Sowa z Pustkowia — skórzana kurtka z jednym rękawem, naramiennik z opony, pas ze skarpetkami, czerwona chusta,
// gogle i potargany czubek, a w skrzydle strzelba na skarpetki z lejkowatą lufą.
import { GEAR, LOOKS } from "../../data/mine.js";
import { LEVEL_COLORS } from "../../data/items.js";
import { RAINBOW } from "./mine.js";

const INK = "#3b2f4a";
const W = 4;

// Łamana z punktów (zamknięta i wypełniona albo sama kreska) z konturem.
function path(context, points, fill, width = W, close = true) {
  context.beginPath();
  points.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
  if (close) context.closePath();
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (width) {
    context.lineWidth = width;
    context.strokeStyle = INK;
    context.lineJoin = "round";
    context.lineCap = "round";
    context.stroke();
  }
}

// Elipsa z wypełnieniem i konturem.
function oval(context, x, y, rx, ry, fill, width = W, rotation = 0) {
  context.beginPath();
  context.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (width) {
    context.lineWidth = width;
    context.strokeStyle = INK;
    context.stroke();
  }
}

// Sama kreska przez punkty (bez wypełnienia).
function line(context, points, color, width) {
  context.beginPath();
  points.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
  context.lineWidth = width;
  context.strokeStyle = color;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.stroke();
}

// Pięcioramienna gwiazdka.
function starShape(context, x, y, r, fill, width = 2.5) {
  context.beginPath();
  for (let index = 0; index < 10; index += 1) {
    const angle = -Math.PI / 2 + (index * Math.PI) / 5;
    const radius = index % 2 ? r * 0.45 : r;
    context.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
  }
  context.closePath();
  context.fillStyle = fill;
  context.fill();
  context.lineWidth = width;
  context.strokeStyle = INK;
  context.stroke();
}

// Rogalik księżyca.
function moon(context, x, y, r, fill) {
  context.beginPath();
  context.arc(x, y, r, 0.6, 5.7);
  context.arc(x + r * 0.45, y - r * 0.1, r * 0.8, 5.7, 0.6, true);
  context.closePath();
  context.fillStyle = fill;
  context.fill();
  context.lineWidth = 2.5;
  context.strokeStyle = INK;
  context.stroke();
}

/** Kolor metalu poziomu `tier` (0 — drewno, 1 miedź, 2 srebro, 3 złoto, 4 tęcza — gradient). */
function tierFill(context, tier, x0 = 0, y0 = 0, x1 = 128, y1 = 128) {
  if (!tier) return "#c98d5e";
  const color = LEVEL_COLORS[tier];
  if (color !== "rainbow") return color;
  const gradient = context.createLinearGradient(x0, y0, x1, y1);
  RAINBOW.forEach((stop, index) => gradient.addColorStop(index / (RAINBOW.length - 1), stop));
  return gradient;
}

// ---------- Nakrycia głowy ----------

// Hełm-garnek wojowniczki.
function potHelmet(context) {
  // Hełm-garnek: kopułka z rantem, uszka garnka po bokach i czerwone piórko.
  context.beginPath();
  context.moveTo(38, 40);
  context.bezierCurveTo(38, 14, 90, 14, 90, 40);
  context.closePath();
  context.fillStyle = "#b8bfc9";
  context.fill();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  path(
    context,
    [
      [33, 38],
      [95, 38],
      [95, 46],
      [33, 46],
    ],
    "#8a93a0",
  );
  oval(context, 30, 42, 5, 6, "#8a93a0", 3);
  oval(context, 98, 42, 5, 6, "#8a93a0", 3);
  line(
    context,
    [
      [48, 22],
      [52, 18],
    ],
    "rgba(255,255,255,0.85)",
    3,
  );
  // Piórko.
  context.save();
  context.translate(70, 12);
  context.rotate(0.45);
  oval(context, 0, -10, 6, 15, "#e8465a", 3);
  line(
    context,
    [
      [0, 4],
      [0, -22],
    ],
    "#b8293c",
    2,
  );
  context.restore();
}

// Spiczasty kapelusz czarodziejki.
function wizardHat(context) {
  // Szeroka kreska ronda i szpiczasta czapka zagięta w bok, z gwiazdką i księżycem.
  oval(context, 64, 36, 44, 9, "#6d4bc4");
  context.beginPath();
  context.moveTo(40, 34);
  context.quadraticCurveTo(52, 8, 70, -12);
  context.quadraticCurveTo(80, -20, 92, -14);
  context.quadraticCurveTo(80, -10, 78, 0);
  context.quadraticCurveTo(82, 18, 88, 34);
  context.quadraticCurveTo(64, 40, 40, 34);
  context.closePath();
  context.fillStyle = "#7b58d6";
  context.fill();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  path(
    context,
    [
      [44, 28],
      [86, 28],
      [87, 34],
      [42, 34],
    ],
    "#f4c542",
    3,
  );
  starShape(context, 64, 16, 7, "#f4c542");
  moon(context, 74, 2, 4.5, "#fff6c4");
  oval(context, 92, -14, 4, 4, "#f4c542", 2.5);
}

// Kapelusz poszukiwaczki.
function explorerHat(context) {
  // Kapelusz poszukiwacza przygód (w stylu Indiany Jonesa): szerokie, lekko wygięte rondo, główka z wgnieceniem
  // na środku i ciemna opaska.
  context.beginPath();
  context.moveTo(16, 38);
  context.quadraticCurveTo(24, 26, 64, 28);
  context.quadraticCurveTo(104, 26, 112, 38);
  context.quadraticCurveTo(64, 50, 16, 38);
  context.closePath();
  context.fillStyle = "#8a5a3b";
  context.fill();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  context.beginPath();
  context.moveTo(40, 32);
  context.lineTo(42, 12);
  context.quadraticCurveTo(52, 4, 64, 12);
  context.quadraticCurveTo(76, 4, 86, 12);
  context.lineTo(88, 32);
  context.quadraticCurveTo(64, 38, 40, 32);
  context.closePath();
  context.fillStyle = "#a8743f";
  context.fill();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  path(
    context,
    [
      [40.6, 24],
      [87.4, 24],
      [88, 32],
      [40, 32],
    ],
    "#3b2a22",
    3,
  );
  line(
    context,
    [
      [64, 12],
      [64, 20],
    ],
    "rgba(59,42,34,0.6)",
    2.5,
  );
  line(
    context,
    [
      [47, 14],
      [50, 11],
    ],
    "rgba(255,255,255,0.6)",
    2.5,
  );
}

/** Sowa-Astronautka: kołnierz skafandra z panelem na brzuszku (pod hełmem-bańką). */
function spaceSuit(context) {
  context.beginPath();
  context.moveTo(44, 86);
  context.quadraticCurveTo(64, 80, 84, 86);
  context.lineTo(82, 106);
  context.quadraticCurveTo(64, 112, 46, 106);
  context.closePath();
  context.fillStyle = "#f5f8ff";
  context.fill();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  path(
    context,
    [
      [54, 90],
      [74, 90],
      [74, 102],
      [54, 102],
    ],
    "#c9d3e0",
    2.5,
  );
  oval(context, 59, 96, 2.5, 2.5, "#e8465a", 1.5);
  oval(context, 64, 96, 2.5, 2.5, "#f4c542", 1.5);
  oval(context, 69, 96, 2.5, 2.5, "#3fae6a", 1.5);
}

/** Hełm-bańka Sowy-Astronautki: przezroczysta kula na głowie, kołnierz i antenka z gwiazdką. */
function bubbleHelmet(context) {
  oval(context, 64, 78, 34, 7, "#e9eef5", 3);
  context.beginPath();
  context.arc(64, 38, 44, 0, Math.PI * 2);
  context.fillStyle = "rgba(190, 230, 255, 0.22)";
  context.fill();
  context.lineWidth = 3;
  context.strokeStyle = INK;
  context.stroke();
  context.beginPath();
  context.arc(64, 38, 36, Math.PI * 1.08, Math.PI * 1.42);
  context.lineWidth = 5;
  context.strokeStyle = "rgba(255,255,255,0.85)";
  context.lineCap = "round";
  context.stroke();
  line(
    context,
    [
      [88, 2],
      [96, -12],
    ],
    INK,
    3,
  );
  starShape(context, 97, -15, 6, "#f4c542", 2);
}

/** Plecak odrzutowy Sowy-Astronautki (za Sówką): dwa zbiorniczki po bokach i płomyczki. */
function jetpack(context) {
  for (const x of [18, 94]) {
    path(
      context,
      [
        [x, 58],
        [x + 16, 58],
        [x + 16, 98],
        [x, 98],
      ],
      "#c9d3e0",
    );
    oval(context, x + 8, 58, 8, 4, "#e9eef5", 3);
    context.beginPath();
    context.moveTo(x + 3, 100);
    context.quadraticCurveTo(x + 8, 122, x + 13, 100);
    context.closePath();
    context.fillStyle = "#ffb347";
    context.fill();
    context.lineWidth = 2.5;
    context.strokeStyle = INK;
    context.stroke();
    oval(context, x + 8, 104, 2.5, 4, "#fff1a8", 0);
  }
}

/** Trójgraniasty kapelusz Sowy-Piratki z piórem humbaka i złotą gwiazdką. */
function pirateHat(context) {
  // Pióro humbaka (niebieskoszare, z paskiem) — za kapeluszem, z lewej.
  context.save();
  context.translate(32, 14);
  context.rotate(-0.7);
  oval(context, 0, -12, 7, 20, "#8fb3d9", 3);
  line(
    context,
    [
      [0, 6],
      [0, -28],
    ],
    "#5b7fa8",
    2,
  );
  context.restore();
  context.beginPath();
  context.moveTo(34, 34);
  context.quadraticCurveTo(38, 4, 64, 2);
  context.quadraticCurveTo(90, 4, 94, 34);
  context.closePath();
  context.fillStyle = "#4a3660";
  context.fill();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  context.beginPath();
  context.moveTo(12, 30);
  context.quadraticCurveTo(40, 22, 64, 30);
  context.quadraticCurveTo(88, 22, 116, 30);
  context.quadraticCurveTo(102, 46, 64, 42);
  context.quadraticCurveTo(26, 46, 12, 30);
  context.closePath();
  context.fillStyle = "#3b2a4a";
  context.fill();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  context.beginPath();
  context.moveTo(18, 31);
  context.quadraticCurveTo(40, 25, 64, 32);
  context.quadraticCurveTo(88, 25, 110, 31);
  context.lineWidth = 3;
  context.strokeStyle = "#f4c542";
  context.stroke();
  starShape(context, 64, 18, 7, "#f4c542");
}

/** Czerwona chusta Sowy-Piratki pod dziobkiem. */
function pirateScarf(context) {
  path(
    context,
    [
      [44, 74],
      [84, 74],
      [64, 90],
    ],
    "#e8465a",
    3,
  );
  for (const x of [56, 64, 72]) oval(context, x, 78, 2, 2, "#fffaf2", 0);
}

/** Lunetka Sowy-Piratki w lewym skrzydle (jak druga ręka). */
function spyglass(context) {
  context.save();
  context.translate(22, 92);
  context.rotate(-0.5);
  path(
    context,
    [
      [-5, 12],
      [-5, -10],
      [5, -10],
      [5, 12],
    ],
    "#a8743f",
    3,
  );
  path(
    context,
    [
      [-7, -10],
      [-7, -28],
      [7, -28],
      [7, -10],
    ],
    "#f4c542",
    3,
  );
  oval(context, 0, -28, 7, 3, "#bfe6ff", 2.5);
  context.restore();
}

/** Opaska z liścia Sowy-Ogrodniczki-Ninja: zielony pasek na czole, węzeł i dwa liściaste końce z prawej. */
function leafBand(context) {
  context.beginPath();
  context.moveTo(30, 30);
  context.quadraticCurveTo(64, 16, 98, 30);
  context.lineTo(98, 40);
  context.quadraticCurveTo(64, 26, 30, 40);
  context.closePath();
  context.fillStyle = "#3fae6a";
  context.fill();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  for (const [angle, fill] of [
    [0.5, "#7cc96a"],
    [1.1, "#3fae6a"],
  ]) {
    context.save();
    context.translate(100, 36);
    context.rotate(angle);
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(14, -8, 28, 0);
    context.quadraticCurveTo(14, 8, 0, 0);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    context.lineWidth = 3;
    context.strokeStyle = INK;
    context.stroke();
    line(
      context,
      [
        [3, 0],
        [24, 0],
      ],
      "rgba(59,47,74,0.45)",
      1.5,
    );
    context.restore();
  }
  oval(context, 100, 36, 6, 6, "#2f8f5a", 3);
  oval(context, 64, 28, 4, 3, "#c8f5ea", 2);
}

/** Pas ninja Sowy-Ogrodniczki-Ninja na brzuszku, z węzłem. */
function ninjaBelt(context) {
  path(
    context,
    [
      [36, 98],
      [92, 98],
      [92, 106],
      [36, 106],
    ],
    "#2f6b4a",
    3,
  );
  oval(context, 76, 102, 5, 5, "#3fae6a", 2.5);
  line(
    context,
    [
      [76, 106],
      [72, 116],
    ],
    "#2f6b4a",
    4,
  );
  line(
    context,
    [
      [78, 106],
      [84, 115],
    ],
    "#2f6b4a",
    4,
  );
}

// Kształt z krzywych: `draw(context)` układa ścieżkę, reszta to wypełnienie i kontur.
function shape(context, draw, fill, width = W) {
  context.beginPath();
  draw(context);
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (width) {
    context.lineWidth = width;
    context.strokeStyle = INK;
    context.lineJoin = "round";
    context.lineCap = "round";
    context.stroke();
  }
}

/** Kurtka Sowy z Pustkowia: rozpięte poły, rękaw tylko na lewym skrzydle, naramiennik z opony, pas i chusta. */
function wastelandJacket(context) {
  // Poły kurtki po bokach brzuszka; prawa kończy się postrzępioną dziurą po rękawie.
  shape(
    context,
    (c) => {
      c.moveTo(24, 74);
      c.quadraticCurveTo(38, 88, 53, 91);
      c.quadraticCurveTo(46, 104, 52, 117);
      c.quadraticCurveTo(28, 111, 24, 74);
      c.closePath();
    },
    "#5a4653",
    3,
  );
  shape(
    context,
    (c) => {
      c.moveTo(104, 78);
      c.quadraticCurveTo(90, 88, 75, 91);
      c.quadraticCurveTo(82, 104, 76, 117);
      c.quadraticCurveTo(100, 111, 104, 78);
      c.closePath();
    },
    "#5a4653",
    3,
  );
  path(
    context,
    [
      [104, 78],
      [98, 80],
      [97, 88],
      [92, 85],
      [88, 92],
      [83, 88],
    ],
    null,
    2.5,
    false,
  );
  // Rękaw na lewym skrzydle (prawe zostaje bez rękawa).
  shape(
    context,
    (c) => {
      c.moveTo(33, 68);
      c.bezierCurveTo(21, 72, 15, 86, 18, 104);
      c.bezierCurveTo(28, 100, 36, 92, 39, 80);
      c.quadraticCurveTo(39, 71, 33, 68);
      c.closePath();
    },
    "#5a4653",
  );
  line(
    context,
    [
      [21, 97],
      [30, 90],
    ],
    "#8a7080",
    2.4,
  );
  // Pas na skos ze zwiniętymi skarpetkami — amunicją.
  line(
    context,
    [
      [38, 90],
      [88, 113],
    ],
    INK,
    10,
  );
  line(
    context,
    [
      [38, 90],
      [88, 113],
    ],
    "#8a5a3b",
    5,
  );
  for (const [x, y, color] of [
    [47, 94, "#ff9fb2"],
    [59, 99.6, "#8fd3ff"],
    [71, 105, "#ffe066"],
    [82, 110, "#9be08a"],
  ]) {
    oval(context, x, y, 5.4, 5.4, color, 2.4);
    line(
      context,
      [
        [x - 2.6, y - 1.4],
        [x + 2.6, y - 1.4],
      ],
      "#ffffff",
      1.8,
    );
  }
  // Czerwona chusta w kropki.
  shape(
    context,
    (c) => {
      c.moveTo(32, 78);
      c.quadraticCurveTo(64, 94, 97, 78);
      c.lineTo(95, 87);
      c.quadraticCurveTo(64, 102, 34, 87);
      c.closePath();
    },
    "#e0574a",
    3,
  );
  for (const [x, y] of [
    [45, 87],
    [57, 90.6],
    [70, 90.6],
    [83, 87],
  ])
    oval(context, x, y, 1.6, 1.6, "#fff1d6", 0);
  // Naramiennik z opony.
  shape(
    context,
    (c) => {
      c.moveTo(12, 79);
      c.quadraticCurveTo(12, 57, 35, 57);
      c.quadraticCurveTo(43, 64, 38, 72);
      c.quadraticCurveTo(27, 66, 22, 82);
      c.quadraticCurveTo(15, 84, 12, 79);
      c.closePath();
    },
    "#6d6676",
    3,
  );
  for (const points of [
    [
      [15, 73],
      [21, 75],
    ],
    [
      [19, 65],
      [24, 69.6],
    ],
    [
      [27, 60],
      [29.6, 66],
    ],
  ])
    line(context, points, "#cfc8d6", 2.4);
}

/** Potargany czubek i gogle na czole Sowy z Pustkowia. */
function wastelandGoggles(context) {
  shape(
    context,
    (c) => {
      c.moveTo(48, 30);
      c.quadraticCurveTo(40, 20, 43, 8);
      c.quadraticCurveTo(51, 11, 54, 17);
      c.quadraticCurveTo(54, 5, 64, 0);
      c.quadraticCurveTo(67, 8, 66, 15);
      c.quadraticCurveTo(74, 6, 85, 10);
      c.quadraticCurveTo(82, 17, 78, 20);
      c.quadraticCurveTo(87, 21, 90, 28);
      c.quadraticCurveTo(82, 32, 78, 31);
      c.closePath();
    },
    "#7a5638",
  );
  shape(
    context,
    (c) => {
      c.moveTo(27, 40);
      c.quadraticCurveTo(64, 22, 101, 40);
      c.lineTo(99, 47);
      c.quadraticCurveTo(64, 30, 29, 47);
      c.closePath();
    },
    "#8a5a3b",
    3,
  );
  for (const x of [50, 78]) {
    oval(context, x, 34, 11.5, 9.5, "#cfc8d6", 3.4);
    oval(context, x, 34, 7.6, 6, "#ffb347", 2.4);
    oval(context, x - 2.6, 32, 2, 1.4, "rgba(255,255,255,0.95)", 0);
  }
}

// ---------- Ekwipunek ----------

// Broń `id` w łapce Sówki (według rodzaju i gatunku z Kuźni).
function weaponArt(context, id) {
  const gear = GEAR[id];
  if (!gear) return;
  const tier = gear.tier || 0;
  context.save();
  context.translate(106, 92);
  if (gear.kind === "miecz" && gear.id !== "bron:patyk") {
    context.rotate(-0.5);
    const blade = gear.id === "bron:miecz-swietlika" ? "#fff1a8" : tierFill(context, tier, 0, -40, 6, 0);
    if (gear.id === "bron:miecz-swietlika") {
      const glow = context.createRadialGradient(0, -24, 0, 0, -24, 26);
      glow.addColorStop(0, "rgba(255,241,168,0.75)");
      glow.addColorStop(1, "rgba(255,241,168,0)");
      context.fillStyle = glow;
      context.fillRect(-26, -52, 52, 52);
    }
    path(
      context,
      [
        [-5, -6],
        [-5, -38],
        [0, -46],
        [5, -38],
        [5, -6],
      ],
      blade,
      3,
    );
    line(
      context,
      [
        [-1.5, -10],
        [-1.5, -36],
      ],
      "rgba(255,255,255,0.8)",
      2,
    );
    path(
      context,
      [
        [-12, -6],
        [12, -6],
        [12, 0],
        [-12, 0],
      ],
      "#8a5a3b",
      3,
    );
    path(
      context,
      [
        [-3, 0],
        [3, 0],
        [3, 12],
        [-3, 12],
      ],
      "#5f3d26",
      3,
    );
    oval(context, 0, 14, 4, 4, "#f4c542", 2.5);
  } else if (gear.kind === "miecz" || gear.id === "bron:patyk") {
    context.rotate(-0.55);
    path(
      context,
      [
        [-3, 12],
        [-4, -34],
        [0, -38],
        [3, -34],
        [4, 12],
      ],
      "#a8743f",
      3,
    );
    oval(context, 6, -18, 5, 3, "#7cc96a", 2, -0.6);
  } else if (gear.kind === "rozdzka") {
    // Różdżka z gałązki ma drewniany trzonek; kute różdżki (poziom 1–4) — trzonek z metalu poziomu z białym błyskiem,
    // dzięki czemu złota różdżka nie wygląda jak różdżka z gałązki (obie mają złotą gwiazdkę).
    context.rotate(-0.45);
    path(
      context,
      [
        [-2.5, 12],
        [-2.5, -30],
        [2.5, -30],
        [2.5, 12],
      ],
      tier ? tierFill(context, tier, -3, -30, 3, 12) : "#8a5a3b",
      3,
    );
    if (tier)
      line(
        context,
        [
          [-0.8, 8],
          [-0.8, -26],
        ],
        "rgba(255,255,255,0.8)",
        1.5,
      );
    const tip =
      gear.id === "bron:rozdzka-kometa" ? "#ffb6e1" : tier ? tierFill(context, tier, -10, -50, 10, -30) : "#f4c542";
    starShape(context, 0, -38, 10, tip, 3);
    if (gear.id === "bron:rozdzka-kometa")
      line(
        context,
        [
          [6, -36],
          [22, -30],
          [30, -22],
        ],
        "rgba(255,182,225,0.8)",
        4,
      );
  } else if (gear.kind === "bicz") {
    // Rękojeść w skrzydle i rzemień zwinięty w pętle, z końcówką (kolor rzemienia według poziomu).
    const strap =
      gear.id === "bron:bicz-kometa" ? "#f4c542" : tier ? tierFill(context, tier, -20, -30, 20, 10) : "#8a5a3b";
    const coil = () => {
      context.beginPath();
      context.ellipse(-4, -14, 12, 9, -0.3, 0, Math.PI * 2);
      context.moveTo(6, -6);
      context.ellipse(-2, -8, 9, 7, -0.3, 0.2, Math.PI * 2);
      context.moveTo(-14, -18);
      context.quadraticCurveTo(-24, -30, -14, -36);
    };
    context.lineCap = "round";
    coil();
    context.lineWidth = 8;
    context.strokeStyle = INK;
    context.stroke();
    coil();
    context.lineWidth = 4.5;
    context.strokeStyle = strap;
    context.stroke();
    path(
      context,
      [
        [-4, 0],
        [4, 0],
        [5, 18],
        [-5, 18],
      ],
      "#3b2a22",
      3,
    );
    oval(context, 0, 0, 6, 3, "#a8743f", 2.5);
    if (gear.id === "bron:bicz-kometa") starShape(context, -14, -38, 5, "#fff6c4", 2);
  } else if (gear.kind === "pyl") {
    // Pistolet na gwiezdny pył (Sowa-Astronautka): biały korpus, błękitny pierścień, różowa gwiazdka na czubku.
    context.rotate(-0.5);
    path(
      context,
      [
        [-4, 0],
        [4, 0],
        [5, 14],
        [-5, 14],
      ],
      "#5b6b8a",
      3,
    );
    oval(context, 0, -12, 9, 14, "#f5f8ff");
    oval(context, 0, -24, 7, 3, "#7fe3ff", 2.5);
    starShape(context, 0, -34, 8, "#ff9ccf", 2.5);
    oval(context, -3, -14, 2.5, 5, "rgba(255,255,255,0.9)", 0);
  } else if (gear.kind === "armatka") {
    // Armatka z konfetti (Sowa-Piratka): lufa ze złotym rantem, kółko i kolorowe paseczki nad wylotem.
    context.rotate(-0.6);
    path(
      context,
      [
        [-7, 6],
        [7, 6],
        [9, -30],
        [-9, -30],
      ],
      "#5b5168",
    );
    oval(context, 0, -30, 11, 4, "#f4c542", 3);
    oval(context, 0, 10, 8, 8, "#a8743f", 3);
    oval(context, 0, 10, 2.5, 2.5, "#3b2a22", 0);
    for (const [x, y, color] of [
      [-8, -42, "#e8465a"],
      [0, -46, "#4f8fe8"],
      [8, -40, "#3fae6a"],
      [4, -52, "#f4c542"],
    ]) {
      context.fillStyle = color;
      context.fillRect(x - 2.5, y - 1.5, 5, 3);
    }
  } else if (gear.kind === "konewka") {
    // Konewka-wyrzutnia (Sowa-Ogrodniczka-Ninja): zielona konewka z długim dzióbkiem i kroplą.
    context.rotate(-0.25);
    line(
      context,
      [
        [6, -8],
        [26, -30],
      ],
      INK,
      7,
    );
    line(
      context,
      [
        [6, -8],
        [26, -30],
      ],
      "#2f8f5a",
      3.5,
    );
    oval(context, 27, -31, 5, 3, "#2f8f5a", 2.5, -0.8);
    path(
      context,
      [
        [-14, -18],
        [8, -18],
        [10, 8],
        [-16, 8],
      ],
      "#3fae6a",
    );
    context.beginPath();
    context.arc(-14, -6, 9, Math.PI * 0.55, Math.PI * 1.45);
    context.lineWidth = W;
    context.strokeStyle = INK;
    context.stroke();
    oval(context, -2, -6, 4, 3, "#c8f5ea", 2);
    oval(context, 33, -40, 3, 4, "#6ec1ff", 2);
  } else if (gear.kind === "strzelba") {
    // Strzelba na skarpetki (Sowa z Pustkowia): drewniana kolba, krótka lufa z mosiężnym lejkiem i skarpetka w środku. Odchylona
    // od buzi, żeby nie zasłaniała oka.
    context.translate(3, -2);
    context.rotate(0.38);
    shape(
      context,
      (c) => {
        c.moveTo(-5, 2);
        c.lineTo(5, 2);
        c.quadraticCurveTo(6, 12, 13, 21);
        c.quadraticCurveTo(5, 28, -3, 23);
        c.quadraticCurveTo(-6, 12, -5, 2);
        c.closePath();
      },
      "#a8743f",
      3,
    );
    // Skarpetka wystająca z lufy.
    shape(
      context,
      (c) => {
        c.moveTo(-6, -36);
        c.lineTo(-5, -52);
        c.lineTo(5, -52);
        c.quadraticCurveTo(5, -46, 12, -45);
        c.quadraticCurveTo(16, -39, 9, -36);
        c.closePath();
      },
      "#ff9fb2",
      3,
    );
    line(
      context,
      [
        [-5, -46],
        [4, -46],
      ],
      "#ffffff",
      2.6,
    );
    shape(
      context,
      (c) => {
        c.moveTo(-5, 4);
        c.lineTo(-5, -20);
        c.quadraticCurveTo(-6, -29, -13, -36);
        c.lineTo(13, -36);
        c.quadraticCurveTo(6, -29, 5, -20);
        c.lineTo(5, 4);
        c.closePath();
      },
      "#f0b45a",
      3,
    );
    oval(context, 0, -36, 13, 4, "#ffd98a", 3);
    line(
      context,
      [
        [-5, -14],
        [5, -14],
      ],
      INK,
      2.4,
    );
    // Czerwone serduszko na lufie.
    shape(
      context,
      (c) => {
        c.moveTo(0, -1);
        c.bezierCurveTo(-7, -6, -4, -11, 0, -7.4);
        c.bezierCurveTo(4, -11, 7, -6, 0, -1);
        c.closePath();
      },
      "#e8465a",
      0,
    );
  } else if (gear.kind === "kapec") {
    // Kapeć (za Wypluffki): różowy, puchaty, z pomponem.
    context.rotate(-0.3);
    oval(context, 0, -14, 11, 22, "#ff9ccf");
    oval(context, 0, -20, 7, 13, "#ffd6ec", 2.5);
    oval(context, 0, -34, 6, 6, "#fffaf2", 2.5);
  } else if (gear.kind === "packa") {
    context.rotate(-0.4);
    path(
      context,
      [
        [-2.5, 14],
        [-2.5, -22],
        [2.5, -22],
        [2.5, 14],
      ],
      "#e8465a",
      3,
    );
    path(
      context,
      [
        [-13, -22],
        [13, -22],
        [13, -48],
        [-13, -48],
      ],
      "#f4c542",
      3,
    );
    for (const x of [-6, 0, 6])
      line(
        context,
        [
          [x, -46],
          [x, -24],
        ],
        "rgba(59,47,74,0.5)",
        1.5,
      );
    for (const y of [-40, -32])
      line(
        context,
        [
          [-11, y],
          [11, y],
        ],
        "rgba(59,47,74,0.5)",
        1.5,
      );
  } else if (gear.kind === "walek") {
    // Wałek do ciasta Klementyny (za Dziupaki, punkt 6.13): jasne drewno, rączki po obu końcach, obłoczki mąki.
    context.rotate(-0.5);
    for (const [top, bottom] of [
      [-2, 12],
      [-52, -40],
    ])
      path(
        context,
        [
          [-3, bottom],
          [3, bottom],
          [3, top],
          [-3, top],
        ],
        "#a8743f",
        3,
      );
    path(
      context,
      [
        [-9, -2],
        [9, -2],
        [9, -40],
        [-9, -40],
      ],
      "#f2d3a6",
    );
    line(
      context,
      [
        [-4.5, -6],
        [-4.5, -36],
      ],
      "rgba(255,255,255,0.85)",
      2.5,
    );
    for (const [x, y, r] of [
      [14, -18, 3.5],
      [17, -29, 2.5],
      [13, -38, 2],
    ])
      oval(context, x, y, r, r, "#fffaf2", 1.5);
  } else if (gear.kind === "bankownica") {
    // Różdżka-bańkownica z Pralni pod Bąbelkiem: lawendowy trzonek, kółko z błonką i dwie bańki w powietrzu.
    context.rotate(-0.45);
    path(
      context,
      [
        [-2.5, 12],
        [-2.5, -26],
        [2.5, -26],
        [2.5, 12],
      ],
      "#b48ce0",
      3,
    );
    oval(context, 0, -37, 11, 11, "rgba(200,240,255,0.6)", 3);
    oval(context, -3.5, -41, 3.5, 2, "rgba(255,255,255,0.9)", 0, -0.5);
    oval(context, 17, -48, 5.5, 5.5, "rgba(200,240,255,0.6)", 2);
    oval(context, 15.5, -49.5, 1.8, 1.2, "rgba(255,255,255,0.9)", 0, -0.5);
    oval(context, 23, -34, 3.5, 3.5, "rgba(200,240,255,0.6)", 2);
  } else if (gear.kind === "sznurek") {
    // Sznurek od prania: kremowy sznurek zwinięty w pętle, na nim różowa i błękitna klamerka.
    const coil = () => {
      context.beginPath();
      context.ellipse(-4, -14, 12, 9, -0.3, 0, Math.PI * 2);
      context.moveTo(6, -6);
      context.ellipse(-2, -8, 9, 7, -0.3, 0.2, Math.PI * 2);
      context.moveTo(-14, -18);
      context.quadraticCurveTo(-24, -30, -14, -36);
    };
    context.lineCap = "round";
    coil();
    context.lineWidth = 7;
    context.strokeStyle = INK;
    context.stroke();
    coil();
    context.lineWidth = 3.5;
    context.strokeStyle = "#f5ecd7";
    context.stroke();
    for (const [x, y, color, turn] of [
      [6, -22, "#ff9fb2", 0.3],
      [-15, -6, "#7fc8f0", -0.4],
    ]) {
      context.save();
      context.translate(x, y);
      context.rotate(turn);
      path(
        context,
        [
          [-2.5, -6],
          [2.5, -6],
          [2.5, 6],
          [-2.5, 6],
        ],
        color,
        2.5,
      );
      context.restore();
    }
  } else if (gear.kind === "brokat") {
    // Pistolet na brokat (Sowa-Astronautka): różowy korpus, złoty dzióbek, wokół drobinki brokatu.
    context.rotate(-0.5);
    path(
      context,
      [
        [-4, 0],
        [4, 0],
        [5, 14],
        [-5, 14],
      ],
      "#b48ce0",
      3,
    );
    oval(context, 0, -12, 9, 14, "#ffd6ec");
    path(
      context,
      [
        [-3.5, -25],
        [3.5, -25],
        [2, -34],
        [-2, -34],
      ],
      "#f4c542",
      2.5,
    );
    oval(context, -3, -14, 2.5, 5, "rgba(255,255,255,0.9)", 0);
    for (const [x, y, color] of [
      [-9, -42, "#f4c542"],
      [6, -46, "#ff9ccf"],
      [11, -36, "#b48ce0"],
      [-1, -52, "#7fe3ff"],
    ])
      starShape(context, x, y, 4.5, color, 1.5);
  } else if (gear.kind === "popcorn") {
    // Armatka na popcorn (Sowa-Piratka): lufa w czerwono-białe paski jak kubełek z kina, nad wylotem popcorn.
    context.rotate(-0.6);
    path(
      context,
      [
        [-7, 6],
        [7, 6],
        [9, -30],
        [-9, -30],
      ],
      "#fff6e3",
    );
    for (const x of [-3.5, 3.5])
      line(
        context,
        [
          [x, 3],
          [x * 1.25, -27],
        ],
        "#e8465a",
        3,
      );
    oval(context, 0, -30, 11, 4, "#e8465a", 3);
    oval(context, 0, 10, 8, 8, "#a8743f", 3);
    oval(context, 0, 10, 2.5, 2.5, "#3b2a22", 0);
    for (const [x, y] of [
      [-7, -40],
      [3, -45],
      [9, -37],
    ]) {
      oval(context, x, y, 4.5, 4, "#fffaf0", 2);
      oval(context, x + 1, y + 0.5, 1.5, 1.5, "#f4c542", 0);
    }
  } else if (gear.kind === "shuriken") {
    // Shuriken z liścia Monstery (Sowa-Ogrodniczka-Ninja): czteroramienna zielona gwiazdka z dziurkami jak w liściu.
    context.translate(0, -18);
    context.rotate(0.3);
    context.beginPath();
    for (let index = 0; index < 8; index += 1) {
      const angle = (index * Math.PI) / 4;
      const radius = index % 2 ? 9 : 19;
      context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    context.closePath();
    context.fillStyle = "#3fae6a";
    context.fill();
    context.lineWidth = W;
    context.lineJoin = "round";
    context.strokeStyle = INK;
    context.stroke();
    oval(context, 0, 0, 4.5, 4.5, "#2f8f5a", 2.5);
    for (let index = 0; index < 4; index += 1) {
      const angle = (index * Math.PI) / 2;
      oval(context, Math.cos(angle) * 11, Math.sin(angle) * 11, 2, 1.3, "#c8f5ea", 0, angle);
    }
    oval(context, -6, -8, 3, 1.6, "rgba(255,255,255,0.85)", 0, -0.7);
  }
  context.restore();
}

// Rzecz w drugiej łapce (miejsce „reka”, np. tarcza-liść).
function handArt(context, id) {
  const gear = GEAR[id];
  if (!gear) return;
  context.save();
  context.translate(22, 92);
  if (id === "reka:tarcza-lisc") {
    context.beginPath();
    context.moveTo(0, -22);
    context.quadraticCurveTo(18, -6, 0, 20);
    context.quadraticCurveTo(-18, -6, 0, -22);
    context.closePath();
    context.fillStyle = "#3fae6a";
    context.fill();
    context.lineWidth = W;
    context.strokeStyle = INK;
    context.stroke();
    line(
      context,
      [
        [0, -16],
        [0, 14],
      ],
      "#7ddc9b",
      2.5,
    );
  } else if (id === "reka:tarcza-kora") {
    oval(context, 0, 0, 15, 19, "#a8743f");
    for (const r of [10, 5]) oval(context, 0, 0, r, r * 1.25, null, 2);
  } else if (id === "reka:tarcza-krysztal") {
    path(
      context,
      [
        [0, -21],
        [15, -8],
        [11, 14],
        [0, 21],
        [-11, 14],
        [-15, -8],
      ],
      "#7fd8ff",
    );
    path(
      context,
      [
        [0, -21],
        [15, -8],
        [0, 0],
      ],
      "rgba(255,255,255,0.45)",
      0,
    );
    path(
      context,
      [
        [0, 0],
        [11, 14],
        [0, 21],
      ],
      "rgba(59,47,74,0.15)",
      0,
    );
  } else if (id === "reka:ksiega") {
    path(
      context,
      [
        [-14, -12],
        [14, -12],
        [14, 14],
        [-14, 14],
      ],
      "#6d4bc4",
    );
    path(
      context,
      [
        [-10, -9],
        [10, -9],
        [10, 11],
        [-10, 11],
      ],
      "#fffaf2",
      2,
    );
    starShape(context, 0, 1, 6, "#f4c542", 2);
  } else if (id === "reka:latarka") {
    line(
      context,
      [
        [0, -20],
        [0, -10],
      ],
      INK,
      3,
    );
    path(
      context,
      [
        [-9, -10],
        [9, -10],
        [11, 12],
        [-11, 12],
      ],
      "#f4c542",
    );
    oval(context, 0, 2, 6, 7, "#fff6c4", 2);
  } else if (id === "reka:kompas") {
    oval(context, 0, 0, 13, 13, "#f4c542");
    oval(context, 0, 0, 9, 9, "#fffaf2", 2);
    path(
      context,
      [
        [0, -8],
        [3, 0],
        [0, 8],
        [-3, 0],
      ],
      "#e8465a",
      1.5,
    );
  }
  context.restore();
}

// Strój `id` na Sówce (pancerze, kolczuga, zbroja, szaty, kamizelki).
function outfitArt(context, id) {
  const gear = GEAR[id];
  if (!gear) return;
  if (id.startsWith("stroj:pancerz") || id === "stroj:kolczuga" || id === "stroj:zbroja-krysztalowa") {
    const fill = id === "stroj:pancerz-kora" ? "#a8743f" : id === "stroj:kolczuga" ? "#c9d3e0" : "#7fd8ff";
    context.beginPath();
    context.moveTo(42, 78);
    context.quadraticCurveTo(64, 70, 86, 78);
    context.lineTo(84, 104);
    context.quadraticCurveTo(64, 114, 44, 104);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    context.lineWidth = W;
    context.strokeStyle = INK;
    context.stroke();
    if (id === "stroj:kolczuga")
      for (const y of [84, 92, 100]) for (const x of [52, 60, 68, 76]) oval(context, x, y, 3.5, 2.5, null, 1.5);
    else if (id === "stroj:pancerz-kora")
      for (const y of [86, 96])
        line(
          context,
          [
            [48, y],
            [80, y],
          ],
          "#6b4528",
          2,
        );
    else
      path(
        context,
        [
          [64, 76],
          [78, 90],
          [64, 108],
          [50, 90],
        ],
        "rgba(255,255,255,0.4)",
        2,
      );
  } else if (id.startsWith("stroj:szata")) {
    const fill = id === "stroj:szata-mech" ? "#7cc96a" : id === "stroj:szata-pajeczyna" ? "#e9e4ee" : "#3f4a8a";
    context.beginPath();
    context.moveTo(30, 96);
    context.quadraticCurveTo(64, 88, 98, 96);
    context.lineTo(102, 116);
    context.quadraticCurveTo(64, 124, 26, 116);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    context.lineWidth = W;
    context.strokeStyle = INK;
    context.stroke();
    if (id === "stroj:szata-gwiezdna") for (const x of [42, 64, 86]) starShape(context, x, 108, 4, "#fff6c4", 1.5);
  } else if (id.startsWith("stroj:kamizelka")) {
    for (const side of [-1, 1]) {
      context.beginPath();
      context.moveTo(64 + side * 6, 74);
      context.lineTo(64 + side * 24, 78);
      context.lineTo(64 + side * 22, 108);
      context.lineTo(64 + side * 6, 110);
      context.closePath();
      context.fillStyle = "#c9935f";
      context.fill();
      context.lineWidth = W;
      context.strokeStyle = INK;
      context.stroke();
      path(
        context,
        [
          [64 + side * 10, 90],
          [64 + side * 20, 90],
          [64 + side * 20, 100],
          [64 + side * 10, 100],
        ],
        "#a8743f",
        2.5,
      );
      if (id === "stroj:kamizelka-kieszonki")
        path(
          context,
          [
            [64 + side * 12, 80],
            [64 + side * 19, 80],
            [64 + side * 19, 86],
            [64 + side * 12, 86],
          ],
          "#a8743f",
          2,
        );
    }
  }
}

/** Torba Poszukiwaczki: pasek przez pierś (z prawego ramienia) i torba przy lewym boku. */
function satchelStrap(context) {
  line(
    context,
    [
      [94, 60],
      [40, 104],
    ],
    INK,
    9,
  );
  line(
    context,
    [
      [94, 60],
      [40, 104],
    ],
    "#8a5a3b",
    5,
  );
  path(
    context,
    [
      [22, 96],
      [44, 96],
      [46, 116],
      [20, 116],
    ],
    "#a8743f",
  );
  path(
    context,
    [
      [22, 96],
      [44, 96],
      [42, 106],
      [24, 106],
    ],
    "#8a5a3b",
    3,
  );
  oval(context, 33, 104, 2.5, 2.5, "#f4c542", 1.5);
}

/** Peleryna Czarodziejki (za Sówką). */
function cape(context) {
  context.beginPath();
  context.moveTo(40, 58);
  context.quadraticCurveTo(64, 50, 88, 58);
  context.lineTo(106, 116);
  context.quadraticCurveTo(64, 126, 22, 116);
  context.closePath();
  context.fillStyle = "#9b7fe0";
  context.fill();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  for (const [x, y] of [
    [30, 108],
    [98, 108],
    [70, 118],
  ])
    starShape(context, x, y, 3.5, "#f4c542", 1.5);
}

// Amulet na sznurku na szyi Sówki.
function amuletArt(context, id) {
  line(
    context,
    [
      [40, 30],
      [64, 56],
      [88, 30],
    ],
    "#c9935f",
    3,
  );
  if (id === "amulet:kawowe-ziarenko") {
    oval(context, 64, 74, 18, 24, "#6b4528", W, 0.3);
    context.beginPath();
    context.moveTo(58, 54);
    context.bezierCurveTo(72, 66, 56, 82, 70, 94);
    context.lineWidth = 3;
    context.strokeStyle = "#3b2a22";
    context.stroke();
  } else if (id === "amulet:piorko") {
    context.save();
    context.translate(64, 76);
    context.rotate(0.5);
    oval(context, 0, 0, 12, 26, "#fffaf2");
    line(
      context,
      [
        [0, 26],
        [0, -22],
      ],
      "#c9c3d3",
      2.5,
    );
    context.restore();
  } else if (id === "amulet:kozi-dzwoneczek") {
    context.beginPath();
    context.moveTo(46, 90);
    context.quadraticCurveTo(46, 58, 64, 58);
    context.quadraticCurveTo(82, 58, 82, 90);
    context.closePath();
    context.fillStyle = "#f4c542";
    context.fill();
    context.lineWidth = W;
    context.strokeStyle = INK;
    context.stroke();
    oval(context, 64, 92, 6, 5, "#c98d5e", 3);
    line(
      context,
      [
        [54, 66],
        [52, 80],
      ],
      "rgba(255,255,255,0.8)",
      3,
    );
  } else if (id === "amulet:kowadelko") {
    // Kowadełko od Kozy Bogny (nagroda za 10 kwiatków, P4b-2): stalowe kowadełko z rogiem, biały błysk na blacie
    // i mała złota gwiazdka.
    path(
      context,
      [
        [34, 62],
        [92, 62],
        [92, 72],
        [78, 74],
        [74, 86],
        [86, 96],
        [42, 96],
        [54, 86],
        [50, 74],
        [42, 72],
      ],
      "#a7b1c4",
      W,
    );
    line(
      context,
      [
        [44, 66],
        [84, 66],
      ],
      "rgba(255,255,255,0.85)",
      3,
    );
    starShape(context, 64, 82, 6, "#f4c542", 2);
  }
}

// Mikstura `id` (buteleczka, herbatka…).
function potionArt(context, id) {
  if (id === "mikstura:herbatka") {
    path(
      context,
      [
        [36, 56],
        [84, 56],
        [80, 92],
        [40, 92],
      ],
      "#fffaf2",
    );
    oval(context, 60, 60, 22, 5, "#e0a85a", 2.5);
    context.beginPath();
    context.arc(88, 72, 9, -1.2, 1.2);
    context.lineWidth = W;
    context.strokeStyle = INK;
    context.stroke();
    oval(context, 60, 96, 30, 5, "#c9c3d3", 3);
    for (const x of [50, 66])
      line(
        context,
        [
          [x, 48],
          [x + 4, 40],
          [x, 32],
        ],
        "rgba(201,195,211,0.9)",
        3,
      );
    return;
  }
  const big = id === "mikstura:wielka";
  const fill = big ? "#e8465a" : "#ff7a9a";
  path(
    context,
    [
      [56, 30],
      [72, 30],
      [72, 44],
      [56, 44],
    ],
    "#c9d3e0",
    3,
  );
  oval(context, 64, 26, 9, 5, "#a8743f", 3);
  oval(context, 64, 74, big ? 28 : 23, big ? 30 : 25, "#e9f7ff");
  oval(context, 64, 80, big ? 24 : 19, big ? 22 : 17, fill, 0);
  context.beginPath();
  context.moveTo(64, 92);
  context.bezierCurveTo(48, 80, 54, 66, 64, 74);
  context.bezierCurveTo(74, 66, 80, 80, 64, 92);
  context.closePath();
  context.fillStyle = "#fffaf2";
  context.fill();
  line(
    context,
    [
      [48, 60],
      [46, 70],
    ],
    "rgba(255,255,255,0.9)",
    4,
  );
}

/**
 * Ikona rzeczy kopalni `id` (bronie, druga ręka, stroje, amulety, mikstury) w pudełku 128 × 128 — do Skrzyni
 * górniczej i Kuźni (render/items.js skaluje ją do kwadratu jednostkowego).
 */
// ---------- Wygląd z Sowiego Butiku (etap K8) ----------

// Hełm-czajniczek (wygląd z Butiku).
function teapotHelmet(context) {
  // Hełm-czajniczek (Wojowniczka): biała porcelanowa kopułka z niebieskim rantem i kwiatkami, pokrywka z gałką,
  // dzióbek z prawej (z obłoczkiem pary) i ucho z lewej.
  context.beginPath();
  context.moveTo(30, 26);
  context.bezierCurveTo(16, 24, 16, 42, 34, 42);
  context.lineWidth = 7;
  context.strokeStyle = INK;
  context.lineCap = "round";
  context.stroke();
  context.lineWidth = 3.5;
  context.strokeStyle = "#f7f3ea";
  context.stroke();
  path(
    context,
    [
      [86, 32],
      [100, 22],
      [108, 10],
      [113, 12],
      [106, 28],
      [92, 40],
    ],
    "#f7f3ea",
    3.5,
  );
  oval(context, 110.5, 11, 3.2, 2, "#5b8fd6", 2.5, -0.5);
  context.beginPath();
  context.moveTo(36, 42);
  context.bezierCurveTo(34, 14, 94, 14, 92, 42);
  context.closePath();
  context.fillStyle = "#f7f3ea";
  context.fill();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  path(
    context,
    [
      [32, 38],
      [96, 38],
      [96, 46],
      [32, 46],
    ],
    "#5b8fd6",
  );
  // Pokrywka i gałka.
  oval(context, 64, 19, 16, 4.5, "#f7f3ea", 3);
  oval(context, 64, 12, 5, 4.5, "#5b8fd6", 3);
  // Niebieskie kwiatki (pięć płatków) na kopułce.
  for (const [x, y, r] of [
    [48, 30, 4],
    [66, 28, 4.5],
    [82, 31, 3.5],
  ]) {
    context.fillStyle = "#5b8fd6";
    for (let index = 0; index < 5; index += 1) {
      const angle = (index * Math.PI * 2) / 5;
      context.beginPath();
      context.arc(x + Math.cos(angle) * r * 0.7, y + Math.sin(angle) * r * 0.7, r * 0.45, 0, Math.PI * 2);
      context.fill();
    }
    context.fillStyle = "#f4c542";
    context.beginPath();
    context.arc(x, y, r * 0.35, 0, Math.PI * 2);
    context.fill();
  }
  line(
    context,
    [
      [44, 22],
      [48, 18],
    ],
    "rgba(255,255,255,0.95)",
    3,
  );
  // Obłoczek pary nad dzióbkiem.
  context.fillStyle = "rgba(255,255,255,0.85)";
  for (const [x, y, r] of [
    [114, 2, 3.5],
    [118, -4, 2.8],
    [115, -9, 2.2],
  ]) {
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.fill();
  }
}

// Kapelusz-galaktyka (wygląd z Butiku).
function galaxyHat(context) {
  // Kapelusz-galaktyka (Czarodziejka): kształt czapki czarodziejki, w środku granatowa noc z różową mgławicą, białe
  // gwiazdki, złota gwiazda i planeta z pierścieniem na czubku; srebrna opaska.
  const sky = context.createLinearGradient(40, 36, 90, -16);
  sky.addColorStop(0, "#1f2a6b");
  sky.addColorStop(0.55, "#4b2c8f");
  sky.addColorStop(1, "#8a3fb0");
  oval(context, 64, 36, 44, 9, "#2a2f7a");
  context.save();
  context.beginPath();
  context.moveTo(40, 34);
  context.quadraticCurveTo(52, 8, 70, -12);
  context.quadraticCurveTo(80, -20, 92, -14);
  context.quadraticCurveTo(80, -10, 78, 0);
  context.quadraticCurveTo(82, 18, 88, 34);
  context.quadraticCurveTo(64, 40, 40, 34);
  context.closePath();
  context.fillStyle = sky;
  context.fill();
  context.clip();
  // Mgławica: dwie miękkie różowe smugi.
  for (const [x, y, rx, ry, color] of [
    [58, 18, 18, 7, "rgba(255,120,190,0.45)"],
    [72, 6, 12, 5, "rgba(120,200,255,0.4)"],
  ]) {
    context.beginPath();
    context.ellipse(x, y, rx, ry, -0.6, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
  }
  context.fillStyle = "#ffffff";
  for (const [x, y, r] of [
    [50, 26, 1.4],
    [60, 10, 1.1],
    [70, 22, 1.6],
    [76, 12, 1.1],
    [80, 26, 1.2],
    [66, -2, 1.2],
    [54, 18, 0.9],
  ]) {
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
  context.beginPath();
  context.moveTo(40, 34);
  context.quadraticCurveTo(52, 8, 70, -12);
  context.quadraticCurveTo(80, -20, 92, -14);
  context.quadraticCurveTo(80, -10, 78, 0);
  context.quadraticCurveTo(82, 18, 88, 34);
  context.quadraticCurveTo(64, 40, 40, 34);
  context.closePath();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  path(
    context,
    [
      [44, 28],
      [86, 28],
      [87, 34],
      [42, 34],
    ],
    "#cfd6e6",
    3,
  );
  starShape(context, 62, 15, 6, "#f4c542");
  // Planeta z pierścieniem na czubku.
  oval(context, 93, -15, 5, 5, "#ff9fcf", 2.5);
  context.beginPath();
  context.ellipse(93, -15, 9, 2.6, -0.35, 0, Math.PI * 2);
  context.lineWidth = 2;
  context.strokeStyle = "#f4c542";
  context.stroke();
}

// Kapelusz z piórem humbaka (wygląd z Butiku).
function whaleFeatherHat(context) {
  // Kapelusz z piórem humbaka (Poszukiwaczka): kapelusz poszukiwaczki z granatową opaską i długim niebieskim piórem
  // zatkniętym z prawej — jasne prążki jak u humbaka, na końcu ogon humbaka.
  context.save();
  context.translate(84, 30);
  context.rotate(0.5);
  context.beginPath();
  context.moveTo(-2, 0);
  context.quadraticCurveTo(12, -22, 4, -48);
  context.quadraticCurveTo(-10, -24, -2, 0);
  context.closePath();
  context.fillStyle = "#5b7fb8";
  context.fill();
  context.lineWidth = 3;
  context.strokeStyle = INK;
  context.stroke();
  line(
    context,
    [
      [-1, -4],
      [3, -44],
    ],
    "#2a3f6b",
    1.6,
  );
  for (const y of [-12, -20, -28, -36])
    line(
      context,
      [
        [-4, y],
        [2, y - 4],
      ],
      "rgba(234,244,255,0.9)",
      1.8,
    );
  // Ogon humbaka na końcu pióra.
  path(
    context,
    [
      [4, -46],
      [-6, -54],
      [-2, -57],
      [4, -51],
      [10, -58],
      [14, -54],
    ],
    "#5b7fb8",
    2.5,
  );
  context.restore();
  explorerHat(context);
  path(
    context,
    [
      [40.6, 24],
      [87.4, 24],
      [88, 32],
      [40, 32],
    ],
    "#2a3f6b",
    3,
  );
  oval(context, 84, 28, 3, 3, "#f4c542", 2);
}

function whaleLamp(context, time = 0) {
  // Lampa-humbak: mały niebieski humbak-lampion unoszący się przy głowie Sówki (lekko się kołysze), z ciepłym
  // światłem w okienku na brzuszku.
  const bob = Math.sin(time * 2.2) * 3;
  context.save();
  context.translate(4, 34 + bob);
  context.rotate(Math.sin(time * 1.3) * 0.06);
  const glow = context.createRadialGradient(0, 4, 2, 0, 4, 22);
  glow.addColorStop(0, "rgba(255,226,138,0.55)");
  glow.addColorStop(1, "rgba(255,226,138,0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(0, 4, 22, 0, Math.PI * 2);
  context.fill();
  // Ogon (w prawo w górę) i płetwa.
  path(
    context,
    [
      [12, -1],
      [20, -8],
      [24, -4],
      [19, 0],
      [25, 3],
      [21, 6],
      [13, 3],
    ],
    "#6a8fc7",
    2.5,
  );
  oval(context, 0, 2, 14, 9, "#6a8fc7", 3);
  // Jasny brzuszek z prążkami i okienko ze światłem.
  context.save();
  context.beginPath();
  context.ellipse(0, 2, 12.5, 7.5, 0, 0, Math.PI * 2);
  context.clip();
  context.fillStyle = "#dde9fb";
  context.fillRect(-14, 4, 28, 8);
  context.restore();
  oval(context, -1, 2, 5, 4, "#ffe28a", 2);
  oval(context, -10, 0, 1.6, 1.6, INK, 0);
  path(
    context,
    [
      [-2, 9],
      [4, 15],
      [7, 9],
    ],
    "#6a8fc7",
    2,
  );
  // Uchwyt lampionu.
  context.beginPath();
  context.arc(0, -8, 3.5, Math.PI, 0);
  context.lineWidth = 2;
  context.strokeStyle = INK;
  context.stroke();
  context.restore();
}

/**
 * Wagonik-rakieta (zjazd na 1. poziom): `layer` "behind" — wnętrze wagonika i płomienie silników pod spodem; "front" —
 * czerwona burta z białym pasem, nitami, okienkiem i złotymi statecznikami, kółka. `time` — migotanie płomieni.
 */
function rocketCart(context, layer, time = 0) {
  if (layer === "behind") {
    const flicker = 1 + Math.sin(time * 40) * 0.15;
    for (const x of [38, 64, 90]) {
      const length = 22 * flicker * (x === 64 ? 1.25 : 1);
      context.beginPath();
      context.moveTo(x - 7, 122);
      context.quadraticCurveTo(x, 122 + length * 1.2, x + 7, 122);
      context.closePath();
      context.fillStyle = "#ff9f2e";
      context.fill();
      context.beginPath();
      context.moveTo(x - 3.5, 122);
      context.quadraticCurveTo(x, 122 + length * 0.75, x + 3.5, 122);
      context.closePath();
      context.fillStyle = "#fff2a8";
      context.fill();
    }
    path(
      context,
      [
        [20, 82],
        [108, 82],
        [108, 92],
        [20, 92],
      ],
      "#9b2a3a",
    );
    return;
  }
  // Stateczniki po bokach.
  path(
    context,
    [
      [18, 96],
      [4, 122],
      [18, 118],
    ],
    "#f4c542",
    3,
  );
  path(
    context,
    [
      [110, 96],
      [124, 122],
      [110, 118],
    ],
    "#f4c542",
    3,
  );
  context.beginPath();
  context.roundRect?.(16, 86, 96, 34, 8);
  if (!context.roundRect) context.rect(16, 86, 96, 34);
  context.fillStyle = "#e8465a";
  context.fill();
  context.lineWidth = W;
  context.strokeStyle = INK;
  context.stroke();
  context.fillStyle = "#ffffff";
  context.fillRect(18, 99, 92, 7);
  oval(context, 64, 103, 8, 8, "#bfe6ff", 3);
  line(
    context,
    [
      [60, 99],
      [63, 96],
    ],
    "rgba(255,255,255,0.95)",
    2,
  );
  context.fillStyle = INK;
  for (const x of [26, 40, 88, 102]) {
    context.beginPath();
    context.arc(x, 92, 1.8, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(x, 113, 1.8, 0, Math.PI * 2);
    context.fill();
  }
  oval(context, 36, 121, 6, 6, "#5d5a66", 3);
  oval(context, 92, 121, 6, 6, "#5d5a66", 3);
}

/** Ikona wyglądu z Sowiego Butiku w pudełku 128 × 128 (arkusz Przedsionka). */
function paintLookIcon(context, id) {
  const kind = LOOKS[id]?.kind;
  if (kind === "lampa") {
    context.translate(64, 64);
    context.scale(2.6, 2.6);
    context.translate(-6, -36);
    whaleLamp(context, 0);
  } else if (kind === "zjazd") {
    context.translate(64, 64);
    context.scale(0.95, 0.95);
    context.translate(-64, -100);
    rocketCart(context, "behind", 0);
    rocketCart(context, "front", 0);
  } else if (id === "wyglad:helm-czajniczek") {
    context.translate(64, 64);
    context.scale(1.05, 1.05);
    context.translate(-68, -18);
    teapotHelmet(context);
  } else if (id === "wyglad:kapelusz-galaktyka") {
    context.translate(64, 64);
    context.scale(1.2, 1.2);
    context.translate(-64, -18);
    galaxyHat(context);
  } else {
    context.translate(64, 64);
    context.scale(1.1, 1.1);
    context.translate(-70, -16);
    whaleFeatherHat(context);
  }
}

// Ikona rzeczy ekwipunku albo wyglądu z Butiku w pudełku 128 × 128 (broń, ręka, strój, amulet, mikstura); nieznana —
// false.
export function paintGearIcon(context, id) {
  const gear = GEAR[id];
  context.save();
  if (LOOKS[id]) paintLookIcon(context, id);
  else if (id.startsWith("mikstura:")) potionArt(context, id);
  else if (!gear) {
    context.restore();
    return false;
  } else if (gear.slot === "bron") {
    context.translate(64, 64);
    context.scale(1.45, 1.45);
    context.translate(-106, -77);
    weaponArt(context, id);
  } else if (gear.slot === "reka") {
    context.translate(64, 64);
    context.scale(2.2, 2.2);
    context.translate(-22, -92);
    handArt(context, id);
  } else if (gear.slot === "stroj") {
    context.translate(64, 64);
    context.scale(1.5, 1.5);
    context.translate(-64, -94);
    outfitArt(context, id);
  } else amuletArt(context, id);
  context.restore();
  return true;
}

/**
 * Strój klasy `cls` w układzie pudełka Sówki (128 × 128) — warstwa `layer` ("behind" albo "front").
 * `loadout` — { bron, reka, stroj } (identyfikatory GEAR); bez niego — sam strój podstawowy klasy.
 * `look` (K8) — wygląd z Sowiego Butiku: { hat (klucz LOOKS czapki albo null), lamp, ride ({ fade } — zjazd
 * Wagonikiem-rakietą albo null) }; `time` — sekundy (kołysanie lampy, migotanie płomieni; 0 — bez ruchu).
 */
export function paintOutfit(context, cls, layer, loadout = {}, look = null, time = 0) {
  const ride = look?.ride || null;
  const cart = (part) => {
    if (!ride) return;
    context.save();
    context.globalAlpha *= ride.fade ?? 1;
    rocketCart(context, part, time);
    context.restore();
  };
  if (layer === "behind") {
    cart("behind");
    if (cls === "czarodziejka") cape(context);
    else if (cls === "astronautka") jetpack(context);
    return;
  }
  if (loadout.stroj) outfitArt(context, loadout.stroj);
  if (cls === "poszukiwaczka") satchelStrap(context);
  if (cls === "postapo") wastelandJacket(context);
  const hat = look?.hat || null;
  if (hat === "wyglad:helm-czajniczek") teapotHelmet(context);
  else if (hat === "wyglad:kapelusz-galaktyka") galaxyHat(context);
  else if (hat === "wyglad:kapelusz-humbak") whaleFeatherHat(context);
  else if (cls === "wojowniczka") potHelmet(context);
  else if (cls === "czarodziejka") wizardHat(context);
  else if (cls === "poszukiwaczka") explorerHat(context);
  else if (cls === "astronautka") {
    spaceSuit(context);
    bubbleHelmet(context);
  } else if (cls === "piratka") {
    pirateScarf(context);
    pirateHat(context);
  } else if (cls === "ogrodniczka") {
    ninjaBelt(context);
    leafBand(context);
  } else if (cls === "postapo") wastelandGoggles(context);
  const hand = loadout.reka || (cls === "wojowniczka" ? "reka:tarcza-lisc" : null);
  if (hand) handArt(context, hand);
  else if (cls === "piratka") spyglass(context);
  const weapon =
    loadout.bron ||
    {
      wojowniczka: "bron:patyk",
      czarodziejka: "bron:rozdzka-galazka",
      poszukiwaczka: "bron:bicz-skorzany",
      astronautka: "bron:gwiezdny-pyl",
      piratka: "bron:armatka-konfetti",
      ogrodniczka: "bron:konewka-wyrzutnia",
      postapo: "bron:strzelba",
    }[cls];
  if (weapon) weaponArt(context, weapon);
  if (look?.lamp) whaleLamp(context, time);
  cart("front");
}

/**
 * Strój na Sówce narysowanej przez `drawOwl` w (x, y) — te same opcje (`size`, `state`, `flipX`). Wywołanie z
 * `layer: "behind"` przed Sówką i z `layer: "front"` po niej.
 */
export function drawOutfit(
  context,
  x,
  y,
  { cls, layer = "front", loadout = {}, look = null, time = 0, size = 1.2, state = null, flipX = false } = {},
) {
  if (!cls) return;
  const pose = state || { scaleX: 1, scaleY: 1, rotation: 0, offsetY: 0, body: 0 };
  const unit = size / 128;
  context.save();
  context.translate(x, y + (pose.offsetY || 0) * unit);
  if (pose.rotation) context.rotate(pose.rotation);
  context.scale((pose.scaleX ?? 1) * (flipX ? -1 : 1), pose.scaleY ?? 1);
  context.scale(unit, unit);
  context.translate(-64, -122 + (pose.body || 0));
  paintOutfit(context, cls, layer, loadout, look, time);
  context.restore();
}
