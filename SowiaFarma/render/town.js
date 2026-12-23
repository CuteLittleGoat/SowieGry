// Sowia Farma — rysunki ulicy Sowiogrodu (Analiza 8, rozdz. 11, makieta C; etap F5; styl grafik F3 — render/art/kit.js).
// `drawTown` rysuje raz do płótna z pamięci (render/world.js) całą ulicę: niebo z morzem w oddali, fasady sklepów
// z szyldami (otwarte — tabliczka „Otwarte”), latarnie, bruk, skrzynki z kwiatami, tablicę ogłoszeń z karteczkami
// zamówień, drogowskaz na farmę i port: nabrzeże, stragan targu i pomost. Sklep zamknięty przez Rangę Miasteczka ma
// zabite deskami drzwi i kłódkę z numerem rangi. Od P5a między Kuźnią a portem jest Plac wędrowców
// (render/art/visitors.js): tabliczka i latarenki, a gdy w mieście jest gość — jego wóz. Od etapu 4 (PR2) między Kuźnią
// a Placem stoi Pralnia pod Bąbelkiem (render/art/laundry.js). Jednostki świata: 1 = kafelek.
//
// Postacie (`drawResident`: koza Klementyna, sowy w kolorach swoich gatunków — Pójdźka Pola, Puchacz Bartek,
// Płomykówka Flora, Uszatka Ola — Koza Bogna i wędrowni goście; `npcWhale` — Henio) rusza co klatkę render/world.js:
// tu są ich rysunki w danej pozie (render/art/pose.js); kto dziś stoi na ulicy — `streetPeople` (sim/friends.js).
// Scena: data/town.js.
import { FRIENDS } from "../data/friends.js";
import { SHOPS } from "../data/npcs.js";
import { PLAZA, PORT_X } from "../data/town.js";
import { festivalToday, shopOpen } from "../sim/economy.js";
import { clinicOpen } from "../sim/clinic.js";
import { laundryOpen } from "../sim/laundry.js";
import { visitorOn } from "../sim/visitors.js";
import {
  INK,
  LINE,
  TAU,
  beak,
  ell,
  eye,
  fillStroke,
  hash,
  leaf,
  poly,
  roundRect,
  shade,
  shadow,
  shine,
  stroke,
} from "./art/kit.js";
import { cloud, goatHead } from "./art/plants.js";
import { COLORS, icicles, roofSnowCap, setSeasonLook } from "./ground.js";
import { seasonOf } from "../config.js";
import { weatherIcon } from "./interior.js";
import { TOWN_BOX_COLORS, bench, bunting, crystalShard, lampBasket, parasol } from "./art/decor.js";
import { drawClinic, drawClinicSign } from "./art/clinic.js";
import { drawLaundry } from "./art/laundry.js";
import { drawForge, forgeApron } from "./art/mine.js";
import { STILL, goatHoof, owlWing, whalePose, withBreath, withTilt } from "./art/pose.js";
import { drawKram, drawPlaza, drawVisitor } from "./art/visitors.js";

const SKY = Object.freeze({
  slonce: "#bfe8fb",
  upal: "#ffe3a3",
  tecza: "#c7ecfb",
  pochmurno: "#d5dde6",
  wiatr: "#cfe6f2",
  mgla: "#e6e6ea",
  deszcz: "#a9b8c8",
  burza: "#8f9bb0",
  snieg: "#e8eef5",
});
const SEA = "#5cc8e8";

// Wygląd sklepów: ściany, dach, markiza i napis szyldu (mieszkańcy stoją na bruku — `streetPeople` w sim/friends.js, etap P2).
export const SHOP_LOOKS = Object.freeze({
  kozy: { wall: "#fff6e3", roof: "#3fae6a", awning: ["#3fae6a", "#ffffff"], sign: "Kozi Sklepik" },
  warsztat: { wall: "#e8a48a", roof: "#8f88a3", sign: "Warsztat" },
  stolarnia: { wall: "#d9a86c", roof: "#8a5a3b", sign: "Stolarnia" },
  kwiaciarnia: {
    wall: "#ffd6e0",
    roof: "#ff6f91",
    awning: ["#ff9fb2", "#ffffff"],
    sign: "Kwiaciarnia",
  },
  gniazdko: { wall: "#f3e6ff", roof: "#9b6ddb", sign: "Gniazdko" },
});

// Sowy-mieszkanki w kolorach gatunków (jak gatunki z Sowiego Butiku).
const OWLS = Object.freeze({
  pojdzka: { size: 0.82, body: "#a0764e", belly: "#efe2c8", face: "#e8d6b5", iris: "#f4c542", tufts: 0, spots: true },
  puchacz: {
    size: 1.12,
    body: "#b07a47",
    belly: "#e9c99a",
    face: "#d9b07e",
    iris: "#f59e3b",
    tufts: 0.28,
    apron: "#7cc96a",
  },
  plomykowka: { size: 0.96, body: "#e9c07a", belly: "#fffaf2", face: "#ffffff", iris: null, heart: true, crown: true },
  uszatka: {
    size: 0.96,
    body: "#a87b4f",
    belly: "#f0dcc0",
    face: "#e3c79e",
    iris: "#f59e3b",
    tufts: 0.34,
    scarf: "#e8465a",
  },
});

// Napis wyśrodkowany czcionką Fredoka.
function text(context, value, x, y, size, color = INK, weight = 700) {
  context.fillStyle = color;
  context.font = `${weight} ${size}px Fredoka, system-ui, sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(value, x, y);
}

// ---------- Mieszkańcy ----------

/** Sowa-mieszkanka (od przodu): (x, y) — środek stóp, `pose` — poza (render/art/pose.js), `ground` — cień na ziemi. */
export function npcOwl(context, x, y, kind, pose = STILL, ground = true) {
  const look = OWLS[kind];
  const s = look.size * 0.5;
  if (ground) shadow(context, x, y, s * 0.6, s * 0.12);
  for (const side of [-1, 1])
    ell(context, x + side * s * 0.25, y - s * 0.04, s * 0.14, s * 0.07, "#f59e3b", LINE * 0.6);
  withBreath(context, x, y, pose, () => {
    ell(context, x, y - s * 0.62, s * 0.62, s * 0.66, look.body);
    ell(context, x, y - s * 0.48, s * 0.4, s * 0.42, look.belly, 0);
    if (look.spots)
      for (const [dx, dy] of [
        [-0.15, -0.6],
        [0.12, -0.5],
        [-0.05, -0.38],
        [0.2, -0.72],
      ])
        ell(context, x + dx * s, y + dy * s, s * 0.05, s * 0.05, "#ffffff", 0);
    for (const side of [-1, 1]) owlWing(context, x, y, s, side, pose, shade(look.body, -0.12));
    if (look.apron) roundRect(context, x - s * 0.32, y - s * 0.62, s * 0.64, s * 0.5, s * 0.1, look.apron, LINE * 0.8);
    if (look.scarf)
      roundRect(context, x - s * 0.42, y - s * 1.02, s * 0.84, s * 0.16, s * 0.08, look.scarf, LINE * 0.8);
    withTilt(context, x, y - s * 1.0, pose, () => owlHead(context, x, y - s * 1.38, s, look, pose.blink));
  });
}

// Głowa sowy-mieszkanki (uszka Puchacza i Uszatki, serce Płomykówki, wianek).
function owlHead(context, x, hy, s, look, blink) {
  if (look.tufts)
    for (const side of [-1, 1])
      poly(
        context,
        [
          [x + side * s * 0.25, hy - s * 0.3],
          [x + side * s * 0.42, hy - s * 0.3 - look.tufts * s * 1.6],
          [x + side * s * 0.5, hy - s * 0.12],
        ],
        look.body,
        LINE * 0.8,
      );
  ell(context, x, hy, s * 0.55, s * 0.48, look.body);
  if (look.heart) {
    context.beginPath();
    context.moveTo(x, hy + s * 0.42);
    context.bezierCurveTo(x - s * 0.62, hy + s * 0.05, x - s * 0.45, hy - s * 0.45, x, hy - s * 0.22);
    context.bezierCurveTo(x + s * 0.45, hy - s * 0.45, x + s * 0.62, hy + s * 0.05, x, hy + s * 0.42);
    fillStroke(context, look.face, LINE * 0.8);
  } else {
    ell(context, x - s * 0.2, hy, s * 0.22, s * 0.22, look.face, 0);
    ell(context, x + s * 0.2, hy, s * 0.22, s * 0.22, look.face, 0);
  }
  for (const side of [-1, 1]) {
    if (look.iris && !blink) ell(context, x + side * s * 0.2, hy, s * 0.15, s * 0.15, look.iris, LINE * 0.5);
    eye(context, x + side * s * 0.2, hy, s * 0.11, blink);
  }
  beak(context, x, hy + s * 0.1, s * 0.07);
  if (look.crown)
    ["#ff6f91", "#f4c542", "#ffffff"].forEach((color, at) =>
      ell(context, x + (at - 1) * s * 0.22, hy - s * 0.42, s * 0.08, s * 0.08, color, LINE * 0.5),
    );
}

/**
 * Koza Klementyna w zielonej chustce (od przodu): (x, y) — środek kopytek. `apron` — kolor fartuszka (null — bez,
 * np. Koza Bogna ma skórzany fartuch `forgeApron` — `over`, rysowany na tułowiu), `scarf` — kolor chustki na szyi
 * (etap K6), `pose` — poza (render/art/pose.js; `wave` — kózka macha kopytkiem), `ground` — cień na ziemi.
 */
export function npcGoat(
  context,
  x,
  y,
  { apron = "#7cc96a", scarf = "#3fae6a", over = null, pose = STILL, ground = true } = {},
) {
  const s = 0.5;
  if (ground) shadow(context, x, y, s * 0.6, s * 0.12);
  for (const side of [-1, 1])
    roundRect(context, x + side * s * 0.25 - s * 0.07, y - s * 0.4, s * 0.14, s * 0.4, s * 0.05, "#eadcc6", LINE * 0.7);
  withBreath(context, x, y, pose, () => {
    ell(context, x, y - s * 0.62, s * 0.5, s * 0.42, "#fffaf2");
    if (apron) roundRect(context, x - s * 0.32, y - s * 0.8, s * 0.64, s * 0.5, s * 0.12, apron, LINE * 0.8);
    if (pose.wave) goatHoof(context, x + s * 0.42, y - s * 0.78, s, pose);
    withTilt(context, x, y - s * 1.0, pose, () =>
      goatHead(context, x, y - s * 1.42, s * 0.48, pose.blink, { hair: "tuft" }),
    );
    // Chustka na szyi (Klementyna — zielona).
    poly(
      context,
      [
        [x - s * 0.3, y - s * 1.0],
        [x + s * 0.3, y - s * 1.0],
        [x, y - s * 0.78],
      ],
      scarf,
      LINE * 0.7,
    );
    over?.();
  });
}

/**
 * Humbak Henio w wodzie przy pomoście: (x, y) — środek linii wody; czapka marynarska i fontanna. `pose` — kołysanie na
 * falach, wysokość fontanny, mrugnięcie i dryf fal (render/art/pose.js, `whalePose`).
 */
export function npcWhale(context, x, waterline, pose = whalePose({ reducedMotion: true })) {
  // Henio się kołysze, a linia wody (i jej wycięcie) stoi w miejscu.
  const y = waterline + pose.bob;
  context.save();
  context.beginPath();
  context.rect(x - 1.2, waterline - 1.5, 2.4, 1.5);
  context.clip();
  ell(context, x, y + 0.05, 0.95, 0.55, "#4d9de0");
  ell(context, x + 0.1, y + 0.2, 0.7, 0.28, "#dff5fb", 0);
  context.restore();
  poly(
    context,
    [
      [x - 0.85, y - 0.1],
      [x - 1.15, y - 0.5],
      [x - 1.0, y - 0.05],
    ],
    "#4d9de0",
  );
  eye(context, x + 0.45, y - 0.28, 0.07, pose.blink);
  context.beginPath();
  context.arc(x + 0.6, y - 0.12, 0.12, 0.2, Math.PI - 0.6);
  context.lineWidth = LINE * 0.8;
  context.strokeStyle = INK;
  context.stroke();
  ell(context, x + 0.62, y - 0.18, 0.06, 0.035, "#ff9fb2", 0);
  // Czapka marynarska i fontanna.
  roundRect(context, x - 0.15, y - 0.68, 0.42, 0.14, 0.05, "#ffffff", LINE * 0.8);
  roundRect(context, x - 0.05, y - 0.82, 0.22, 0.16, 0.05, "#3b5f9b", LINE * 0.8);
  for (const side of [-1, 1])
    stroke(
      context,
      [
        [x - 0.25, y - 0.5],
        [x - 0.25 + side * 0.18, y - 0.5 - 0.45 * pose.spout],
        [x - 0.25 + side * 0.32, y - 0.5 - 0.35 * pose.spout],
      ],
      "#dff5fb",
      0.05,
    );
  // Fale wokół.
  for (const dx of [-0.9, 0.2, 0.9])
    stroke(
      context,
      [
        [x + dx + pose.drift - 0.15, waterline + 0.05],
        [x + dx + pose.drift, waterline - 0.02],
        [x + dx + pose.drift + 0.15, waterline + 0.05],
      ],
      "#ffffff",
      0.04,
    );
}

// ---------- Ulica ----------

// Niebo według pogody (słońce, chmurki) i morze w oddali.
function skyAndSea(context, scene, weather) {
  context.fillStyle = SKY[weather] || SKY.slonce;
  context.fillRect(0, 0, scene.w, scene.walls + 2);
  if (["slonce", "upal", "tecza"].includes(weather)) ell(context, scene.w - 3, 0.8, 0.45, 0.45, "#ffe27a", LINE * 0.7);
  for (let column = 2; column < scene.w; column += 7)
    cloud(
      context,
      [
        [column, 0.7, 0.28],
        [column + 0.4, 0.55, 0.36],
        [column + 0.8, 0.72, 0.26],
      ],
      weather === "burza" || weather === "deszcz" ? "#dde3ea" : "#ffffff",
      LINE * 0.6,
    );
  // Morze na horyzoncie i wzgórza za miastem.
  context.fillStyle = SEA;
  context.fillRect(0, 2.2, scene.w, 1.2);
  context.fillStyle = "#8fd27a";
  context.beginPath();
  for (let column = -2; column < scene.w + 2; column += 5) context.ellipse(column, 2.6, 3, 0.7, 0, Math.PI, TAU);
  context.fill();
}

// Bruk ulicy.
function cobbles(context, scene) {
  context.fillStyle = "#e2d6c3";
  context.fillRect(0, 4.85, scene.w, scene.h - 5.85);
  for (let row = 5; row < scene.h - 1; row += 1)
    for (let column = 0; column < scene.w * 2; column += 1) {
      const px = column * 0.5 + (row % 2 ? 0.25 : 0);
      ell(context, px + 0.25, row + 0.25, 0.2, 0.1, hash(column, row, 71) < 0.5 ? "#d2c4ac" : "#cbbca2", 0);
      ell(context, px + 0.25, row + 0.72, 0.2, 0.1, hash(column, row, 72) < 0.5 ? "#d6c9b2" : "#cfc0a6", 0);
    }
  // Krawężnik pod fasadami.
  context.fillStyle = "#b8aa92";
  context.fillRect(0, 4.85, scene.w, 0.12);
}

// Skrzynki z kwiatami według pory roku (etap F8): wiosną i latem kolorowe kwiatki, jesienią rude astry, zimą gałązki
// świerku ze śniegiem.
const BOX_FLOWERS = Object.freeze({
  wiosna: Object.freeze(["#ff9fb2", "#f4c542", "#ffffff", "#e8465a"]),
  lato: Object.freeze(["#e8465a", "#ff9d4d", "#f4c542", "#b48ce0"]),
  jesien: Object.freeze(["#e8a04a", "#d9653b", "#f4c542", "#b05a3a"]),
});

// Pas trawy ze skrzynkami kwiatów u dołu ulicy (kwiaty pory roku, własne roślinki gracza, kryształowe kwiaty).
function flowerBoxes(context, scene, season, grass, own = null, crystals = false) {
  const y = scene.h - 1;
  context.fillStyle = grass;
  context.fillRect(0, y, scene.w, 1);
  for (let x = 0; x < scene.w; x += 2) {
    if (x >= PORT_X) continue;
    roundRect(context, x + 0.2, y + 0.4, 1.6, 0.45, 0.08, COLORS.woodDark);
    for (let flower = 0; flower < 4; flower += 1) {
      const fx = x + 0.45 + flower * 0.37;
      if (crystals) {
        // F13: kryształy w donicach (o każdej porze roku).
        crystalShard(context, fx, y + 0.44, flower % 2 ? 0.2 : 0.26, own[(x + flower) % 4], flower % 2 ? 0.25 : -0.2);
        continue;
      }
      if (season === "zima") {
        leaf(context, fx, y + 0.44, 0.22, 0.05, flower % 2 ? 0.5 : -0.5, "#3a7d63", { vein: false, lw: LINE * 0.6 });
        ell(context, fx, y + 0.36, 0.08, 0.035, "#ffffff", LINE * 0.4);
        continue;
      }
      leaf(context, fx, y + 0.42, 0.18, 0.06, flower % 2 ? 0.4 : -0.4, "#5cb85f", { vein: false, lw: LINE * 0.6 });
      ell(context, fx, y + 0.3, 0.07, 0.07, (own || BOX_FLOWERS[season])[(x + flower) % 4], LINE * 0.5);
    }
    if (season === "zima") roundRect(context, x + 0.22, y + 0.38, 1.56, 0.08, 0.04, "#ffffff", LINE * 0.4);
  }
}

// Latarnie na ulicy (kolumny) — między nimi w dzień festynu wiszą girlandy. Ostatnie dwie stoją na początku i na końcu
// Placu wędrowców (P5a).
const LAMPS = Object.freeze([5, 8, 13, 18, 23, 28, PLAZA.x, PLAZA.x + PLAZA.w - 1]);

// Latarnia uliczna.
function lamp(context, x) {
  roundRect(context, x - 0.04, 3.0, 0.08, 1.85, 0.03, "#5f5870", LINE * 0.7);
  roundRect(context, x - 0.16, 2.7, 0.32, 0.36, 0.08, "#fff3a8", LINE * 0.8);
  roundRect(context, x - 0.2, 2.62, 0.4, 0.1, 0.04, "#5f5870", LINE * 0.6);
}

// Fasada sklepu: ściana, dach albo markiza, szyld, okno, drzwi; zamknięty — tabliczka z potrzebną Rangą.
function facade(context, building, open, need) {
  const look = SHOP_LOOKS[building.shop] || SHOP_LOOKS.kozy;
  const { x, w } = building;
  const [doorX] = building.door;
  shadow(context, x + w / 2, 4.95, w / 2 - 0.1, 0.1, 0.2);
  roundRect(context, x + 0.15, 1.5, w - 0.3, 3.45, 0.08, look.wall);
  // Dach (trójkąt) albo markiza w paski.
  poly(
    context,
    [
      [x - 0.05, 1.6],
      [x + w / 2, 0.35],
      [x + w + 0.05, 1.6],
    ],
    look.roof,
    LINE * 1.1,
  );
  // Zimą — czapa śniegu na dachu i sople pod okapem (jak dom na farmie).
  roofSnowCap(context, [
    [x - 0.05, 1.6],
    [x + w / 2, 0.35],
    [x + w + 0.05, 1.6],
  ]);
  icicles(context, x + 0.1, x + w - 0.1, 1.6, Math.max(3, Math.round(w * 1.5)));
  if (look.awning) {
    const stripes = 8;
    for (let index = 0; index < stripes; index += 1)
      roundRect(
        context,
        x + 0.1 + (index * (w - 0.2)) / stripes,
        2.35,
        (w - 0.2) / stripes,
        0.45,
        0.04,
        look.awning[index % 2],
        LINE * 0.6,
      );
    for (let index = 0; index < stripes; index += 1)
      ell(
        context,
        x + 0.1 + ((index + 0.5) * (w - 0.2)) / stripes,
        2.8,
        (w - 0.2) / stripes / 2,
        0.1,
        look.awning[index % 2],
        LINE * 0.6,
      );
  }
  // Szyld z nazwą.
  roundRect(context, x + 0.4, 1.65, w - 0.8, 0.55, 0.12, "#fff6e3", LINE);
  text(context, look.sign, x + w / 2, 1.93, 0.3);
  // Okno wystawowe (po stronie bez drzwi) i drzwi.
  const windowX = doorX - x < w / 2 ? doorX + 0.6 : x + 0.45;
  roundRect(context, windowX, 3.05, 1.2, 0.95, 0.1, "#bfe9f7", LINE);
  shine(context, windowX + 0.3, 3.3, 0.06, 0.2, 0.5, 0.6);
  roundRect(context, windowX - 0.08, 3.95, 1.36, 0.14, 0.05, COLORS.woodDark, LINE * 0.8);
  roundRect(context, doorX + 0.12, 3.05, 0.76, 1.85, 0.3, open ? COLORS.woodDark : "#8a5a3b", LINE);
  // Otwarty sklep: klamka i tabliczka „Otwarte” (mieszkaniec stoi na bruku obok drzwi, etap P2).
  if (open) {
    ell(context, doorX + 0.72, 4.0, 0.05, 0.05, COLORS.gold, LINE * 0.5);
    openSign(context, doorX + 0.5, 3.45);
  } else closedDoor(context, doorX + 0.5, need);
}

/** Tabliczka „Otwarte” na drzwiach (zawieszona na sznurku); `cx` — środek drzwi. */
function openSign(context, cx, y) {
  stroke(
    context,
    [
      [cx - 0.16, y - 0.05],
      [cx, y - 0.22],
      [cx + 0.16, y - 0.05],
    ],
    INK,
    0.025,
  );
  roundRect(context, cx - 0.3, y - 0.06, 0.6, 0.24, 0.06, "#fff6e3", LINE * 0.6);
  text(context, "Otwarte", cx, y + 0.06, 0.12, "#3fae6a");
}

/**
 * Mieszkaniec `id` (nie kózka dnia — te z atlasu); (x, y) — środek stóp. Rysuje go co klatkę render/world.js (gotowe
 * obrazki póz) na ulicy i jako gościa na farmie (P4b), a na portretach — render/portraits.js.
 */
export function drawResident(context, id, x, y, pose = STILL, ground = true) {
  const friend = FRIENDS[id];
  if (!friend) return;
  if (friend.visitor) drawVisitor(context, id, x, y, pose, ground);
  else if (id === "bogna")
    npcGoat(context, x, y, { apron: null, scarf: "#e8465a", over: () => forgeApron(context, x, y), pose, ground });
  else if (friend.species === "koza") npcGoat(context, x, y, { pose, ground });
  else npcOwl(context, x, y, friend.species, pose, ground);
}

/**
 * Znaczek „prezent” nad przyjacielem (etap 3, P3 — ten sam rysunek co ikonka SVG `giftIcon` z ui/friend-icons.js):
 * biała plakietka z konturem, fioletowe pudełko z wieczkiem, różowa wstążka i kokarda, biały błysk. (cx, cy) — środek.
 */
export function giftMark(context, cx, cy) {
  ell(context, cx, cy, 0.27, 0.27, "#fffaf2", LINE * 0.8);
  roundRect(context, cx - 0.15, cy - 0.03, 0.3, 0.2, 0.03, "#9b6ddb", LINE * 0.7);
  roundRect(context, cx - 0.18, cy - 0.1, 0.36, 0.09, 0.03, "#b48ce0", LINE * 0.7);
  roundRect(context, cx - 0.03, cy - 0.1, 0.06, 0.27, 0.01, "#ff6f91", LINE * 0.5);
  for (const side of [-1, 1]) ell(context, cx + side * 0.07, cy - 0.14, 0.07, 0.04, "#ff6f91", LINE * 0.6, side * 0.5);
  shine(context, cx - 0.09, cy + 0.03, 0.03, 0.015, -0.4, 0.8);
}

/**
 * Balonik urodzinowy nad przyjacielem (etap 3, P3 — jak ikonka SVG `balloonIcon`): czerwony balonik z węzełkiem
 * na falistym sznurku, biały błysk. (cx, cy) — środek balonika.
 */
export function balloonMark(context, cx, cy) {
  context.beginPath();
  context.moveTo(cx, cy + 0.24);
  context.quadraticCurveTo(cx - 0.06, cy + 0.32, cx + 0.01, cy + 0.38);
  context.quadraticCurveTo(cx + 0.07, cy + 0.44, cx, cy + 0.5);
  context.strokeStyle = INK;
  context.lineWidth = LINE * 0.6;
  context.stroke();
  poly(
    context,
    [
      [cx - 0.04, cy + 0.2],
      [cx + 0.04, cy + 0.2],
      [cx, cy + 0.26],
    ],
    "#e8465a",
    LINE * 0.6,
  );
  ell(context, cx, cy, 0.17, 0.21, "#e8465a", LINE * 0.8);
  shine(context, cx - 0.06, cy - 0.09, 0.04, 0.025, -0.5, 0.85);
}

/** Zamknięte do wyższej Rangi Miasteczka: deski na krzyż i kłódka z numerem rangi; `cx` — środek drzwi. */
function closedDoor(context, cx, need) {
  for (const turn of [0.5, -0.5]) {
    context.save();
    context.translate(cx, 3.95);
    context.rotate(turn);
    roundRect(context, -0.5, -0.07, 1.0, 0.14, 0.04, COLORS.wood, LINE * 0.8);
    context.restore();
  }
  roundRect(context, cx - 0.25, 3.75, 0.5, 0.42, 0.08, COLORS.gold, LINE);
  context.beginPath();
  context.arc(cx, 3.75, 0.16, Math.PI, TAU);
  context.lineWidth = 0.06;
  context.strokeStyle = INK;
  context.stroke();
  text(context, String(need), cx, 3.97, 0.26);
}

// Wysokość Kuźni na ulicy (od krawężnika do szczytu dachu bez komina) — rysunek `drawForge` z render/art/mine.js.
const FORGE_H = 4;

/**
 * Kuźnia Kozy Bogny (etap K6): rysunek `drawForge` (komin z dymkiem, kamienny dół, drewniana góra, szyld „Kuźnia”
 * z kowadłem, palenisko w oknie, drzwi po prawej, kowadło przed ścianą) postawiony na krawężniku (4,95) jak fasady
 * innych sklepów; zimą czapa śniegu na dachu i sople. W drzwiach Koza Bogna w czerwonej chustce i skórzanym fartuchu
 * (`forgeApron`). Zamknięta (kopalnia jeszcze zamknięta) — wygaszone palenisko, deski na krzyż i kłódka z numerem
 * Rangi 2 (kopalnię i Kuźnię otwiera też list Wujka Romana w dniu 29).
 */
function forgeFacade(context, building, open, need) {
  const { x, w } = building;
  const bottom = 4.95;
  shadow(context, x + w / 2, bottom, w / 2 - 0.1, 0.1, 0.2);
  drawForge(context, x, bottom, w, FORGE_H, { open });
  const eave = bottom - FORGE_H * 0.62;
  const roof = [
    [x - 0.2, eave],
    [x + w / 2, bottom - FORGE_H - 0.2],
    [x + w + 0.2, eave],
  ];
  roofSnowCap(context, roof);
  icicles(context, x, x + w, eave, Math.max(3, Math.round(w * 1.5)));
  // Środek drzwi z rysunku Kuźni (drzwi 0,9 kafelka, 0,4 od prawej krawędzi). Bogna stoi na bruku (P2).
  const cx = x + w - 0.85;
  if (open) openSign(context, cx, 3.45);
  else closedDoor(context, cx, need);
}

/**
 * Pralnia pod Bąbelkiem (etap 4, PR2): rysunek `drawLaundry` (render/art/laundry.js) na krawężniku (4,95) jak fasady
 * sklepów; zimą czapa śniegu na dachu i sople. Przed odnowieniem — zabite deskami okna i drzwi z kartką „Wkrótce
 * otwarcie”; po odnowieniu — z szyldem z bąbelkiem przy nazwie, gdy Sówka go kupi (`sign`, PR5).
 */
function laundryFacade(context, building, open, sign = false) {
  const { x, w } = building;
  const bottom = 4.95;
  shadow(context, x + w / 2, bottom, w / 2 - 0.1, 0.1, 0.2);
  const { roof } = drawLaundry(context, x, bottom, w, { open, sign });
  roofSnowCap(context, roof);
  icicles(context, x + 0.1, x + w - 0.1, roof[0][1], Math.max(3, Math.round(w * 1.5)));
}

/**
 * Przychodnia „Anty-Bul” (2026-12-23): rysunek `drawClinic` (render/art/clinic.js) na krawężniku jak fasady sklepów;
 * zimą czapa śniegu na dachu i sople. Do listu Wujka Romana — zabita deskami, z kartką „Wkrótce otwarcie”.
 */
function clinicFacade(context, building, open) {
  const { x, w } = building;
  const bottom = 4.95;
  shadow(context, x + w / 2, bottom, w / 2 - 0.1, 0.1, 0.2);
  const { roof, sign } = drawClinic(context, x, bottom, w, { open });
  roofSnowCap(context, roof);
  drawClinicSign(context, ...sign);
  icicles(context, x + 0.1, x + w - 0.1, roof[0][1], Math.max(3, Math.round(w * 1.5)));
}

// Tablica ogłoszeń z karteczkami zamówień.
function noticeBoard(context, object, orders) {
  const { x, y } = object;
  for (const px of [x + 0.25, x + 1.75])
    roundRect(context, px - 0.06, y + 0.4, 0.12, 1.5, 0.04, COLORS.trunk, LINE * 0.8);
  roundRect(context, x + 0.05, y + 0.1, 1.9, 1.2, 0.1, COLORS.wood);
  roundRect(context, x + 0.15, y + 0.2, 1.7, 1.0, 0.06, "#c9a47e", LINE * 0.6);
  const notes = Math.min(4, orders);
  for (let index = 0; index < notes; index += 1) {
    const nx = x + 0.28 + (index % 2) * 0.8;
    const ny = y + 0.28 + Math.floor(index / 2) * 0.46;
    context.save();
    context.translate(nx + 0.32, ny + 0.2);
    context.rotate((hash(index, 9, 73) - 0.5) * 0.2);
    roundRect(context, -0.32, -0.19, 0.64, 0.38, 0.03, "#fffaf2", LINE * 0.6);
    for (const line of [-0.06, 0.04, 0.12])
      stroke(
        context,
        [
          [-0.22, line],
          [0.2, line],
        ],
        "#a29bb0",
        0.025,
      );
    ell(context, 0, -0.17, 0.04, 0.04, "#e8465a", 0);
    context.restore();
  }
  roundRect(context, x + 0.4, y - 0.12, 1.2, 0.3, 0.08, "#fff6e3", LINE * 0.8);
  text(context, "Ogłoszenia", x + 1, y + 0.03, 0.18);
}

// Drogowskaz „Farma”.
function farmSign(context, object) {
  const { x, y } = object;
  roundRect(context, x + 0.44, y - 0.3, 0.12, 1.2, 0.04, COLORS.trunk, LINE * 0.8);
  poly(
    context,
    [
      [x + 0.95, y - 0.25],
      [x + 0.2, y - 0.25],
      [x + 0.02, y - 0.02],
      [x + 0.2, y + 0.2],
      [x + 0.95, y + 0.2],
    ],
    COLORS.wood,
  );
  text(context, "Farma", x + 0.56, y - 0.02, 0.17);
}

// Port: kamienne nabrzeże, woda i pomost.
function quayAndPier(context, scene) {
  // Nabrzeże (kamień, kolumny PORT_X i PORT_X + 1) i woda portu.
  const water = PORT_X + 2;
  context.fillStyle = COLORS.stone;
  context.fillRect(PORT_X, 3, 2, scene.h - 4);
  context.fillStyle = SEA;
  context.fillRect(water, 3, scene.w - water, scene.h - 3);
  for (let index = 0; index < 18; index += 1) {
    const wx = water + 0.3 + hash(index, 1, 74) * (scene.w - water - 0.6);
    const wy = 3.3 + hash(index, 2, 75) * (scene.h - 3.6);
    stroke(
      context,
      [
        [wx - 0.12, wy],
        [wx, wy - 0.05],
        [wx + 0.12, wy],
      ],
      "#ffffff",
      0.035,
    );
  }
  const { x, y, w, h } = scene.pier;
  roundRect(context, x - 0.05, y, w + 0.1, h, 0.06, COLORS.wood, LINE);
  context.strokeStyle = COLORS.woodDark;
  context.lineWidth = 0.03;
  context.beginPath();
  for (let column = 1; column < w * 3; column += 1) {
    context.moveTo(x + column / 3, y + 0.05);
    context.lineTo(x + column / 3, y + h - 0.05);
  }
  context.stroke();
  for (const px of [x + 0.1, x + w - 0.1])
    for (const py of [y + h - 0.05, y + 0.05]) ell(context, px, py, 0.09, 0.09, COLORS.trunk, LINE * 0.7);
}

// Stragan targu w porcie.
function stall(context, object, state) {
  const { x, y } = object;
  shadow(context, x + 1, y + 1.92, 0.95, 0.08);
  for (const px of [x + 0.15, x + 1.85])
    roundRect(context, px - 0.05, y + 0.25, 0.1, 1.65, 0.03, COLORS.trunk, LINE * 0.8);
  roundRect(context, x + 0.05, y + 1.15, 1.9, 0.75, 0.08, COLORS.wood);
  for (let index = 0; index < 6; index += 1)
    roundRect(
      context,
      x + 0.02 + index * 0.33,
      y + 0.1,
      0.33,
      0.42,
      0.04,
      index % 2 ? "#ffffff" : "#4d9de0",
      LINE * 0.6,
    );
  // Skrzynki z plonami i hit dnia na tabliczce.
  ["#e8465a", "#ff9d4d", "#7cc96a"].forEach((color, at) => {
    roundRect(context, x + 0.15 + at * 0.6, y + 0.9, 0.5, 0.3, 0.05, COLORS.woodDark, LINE * 0.6);
    for (let fruit = 0; fruit < 3; fruit += 1)
      ell(context, x + 0.27 + at * 0.6 + fruit * 0.13, y + 0.88, 0.07, 0.07, color, LINE * 0.5);
  });
  roundRect(context, x + 0.5, y + 0.55, 1.0, 0.3, 0.06, "#fff6e3", LINE * 0.7);
  const label = festivalToday(state) ? "Festyn!" : state.market?.hit ? "Hit dnia!" : "Targ";
  text(context, label, x + 1, y + 0.7, 0.18);
}

// Kolory chorągiewek i lampionów festynu (etap F8).
const BUNTING = Object.freeze(["#e8465a", "#f4c542", "#4d9de0", "#7cc96a", "#b48ce0", "#ff9d4d"]);

/**
 * Festyn na ulicy (raz na porę roku): girlandy z chorągiewek między latarniami, lampiony na latarniach i baner
 * z nazwą festynu nad portem.
 */
function festivalDecor(context, lamps, name) {
  for (let index = 0; index < lamps.length - 1; index += 1) {
    const from = lamps[index];
    const to = lamps[index + 1];
    const sag = 0.35;
    context.beginPath();
    context.moveTo(from, 2.75);
    context.quadraticCurveTo((from + to) / 2, 2.75 + sag * 2, to, 2.75);
    context.lineWidth = 0.03;
    context.strokeStyle = INK;
    context.stroke();
    const flags = Math.max(3, Math.round((to - from) * 2));
    for (let flag = 1; flag < flags; flag += 1) {
      const t = flag / flags;
      const fx = from + (to - from) * t;
      const fy = 2.75 + sag * 2 * 2 * t * (1 - t);
      poly(
        context,
        [
          [fx - 0.1, fy],
          [fx + 0.1, fy],
          [fx, fy + 0.22],
        ],
        BUNTING[(index + flag) % BUNTING.length],
        LINE * 0.5,
      );
    }
  }
  for (const [at, x] of lamps.entries()) {
    ell(context, x, 2.42, 0.12, 0.15, BUNTING[at % BUNTING.length], LINE * 0.6);
    ell(context, x - 0.04, 2.38, 0.03, 0.05, "rgba(255, 255, 255, 0.6)", 0);
  }
  // Baner nad portem (nad nabrzeżem i wodą, za Kuźnią).
  roundRect(context, PORT_X + 0.6, 0.25, 4.6, 0.6, 0.12, "#fff6e3", LINE * 0.9);
  text(context, name, PORT_X + 2.9, 0.56, 0.3);
}

/** Cała ulica Sowiogrodu (z pamięci): niebo, sklepy, tablica, bruk, port, kwiaty — bez postaci (render/world.js). */
export function drawTown(context, scene, state) {
  const weather = state.weather?.today || "slonce";
  const season = seasonOf(state.day || 1);
  // Pora roku (F8): kolor trawy, śnieg na dachach, skrzynki z kwiatami.
  const grass = setSeasonLook(season).grass;
  skyAndSea(context, scene, weather);
  // Pas trawy za sklepami i krawężnik.
  context.fillStyle = grass;
  context.fillRect(0, 3.2, PORT_X, 1.7);
  cobbles(context, scene);
  quayAndPier(context, scene);
  for (const x of LAMPS) lamp(context, x + 0.5);
  // Ozdoby Sowiogrodu z Gniazdka (F12): kosze kwiatów na latarniach i ławka Sówki na pomoście.
  if (state.decor?.latarnie) for (const x of LAMPS) lampBasket(context, x + 0.5, 3.3);
  // P5b-2: ławka z parasolem z dalekiego portu (od Sowy-podróżniczki Aurory) — parasol stoi za ławką.
  if (state.decor?.["lawka-port"] === "lawka-port:parasol" && scene.pier)
    parasol(context, scene.pier.x + 1.5, scene.pier.y + 0.75, 0.85);
  if (state.decor?.["lawka-port"] && scene.pier) bench(context, scene.pier.x + 1.5, scene.pier.y + 0.85, 1.3);
  for (const building of scene.buildings) {
    if (building.kind === "laundry") {
      laundryFacade(context, building, laundryOpen(state), laundryOpen(state) && Boolean(state.levels?.szyld));
      continue;
    }
    if (building.kind === "clinic") {
      clinicFacade(context, building, clinicOpen(state));
      continue;
    }
    const need = SHOPS[building.shop]?.rank ?? 0;
    const open = shopOpen(state, building.shop);
    if (building.shop === "kuznia") forgeFacade(context, building, open, need);
    else facade(context, building, open, need);
  }
  // Plac wędrowców (P5a): tabliczka i latarenki (w festyn i przy chorągiewkach z Gniazdka — bez latarenek, wiszą
  // girlandy), wóz gościa (gość i mieszkańcy — co klatkę, render/world.js).
  const guest = visitorOn(state);
  const festival = festivalToday(state);
  drawPlaza(context, PLAZA.x, PLAZA.w, guest, {
    lights: !festival && !state.decor?.["choragiewki-miasto"],
  });
  const kram = scene.objects.find((object) => object.kind === "kram");
  if (guest && kram) drawKram(context, guest, kram.x, kram.y);
  for (const object of scene.objects) {
    if (object.kind === "board") noticeBoard(context, object, state.town?.orders?.length || 0);
    else if (object.kind === "farmSign") farmSign(context, object);
    else if (object.kind === "stall") stall(context, object, state);
  }
  flowerBoxes(
    context,
    scene,
    season,
    grass,
    TOWN_BOX_COLORS[state.decor?.donice] || null,
    state.decor?.donice === "donice:krysztaly",
  );
  // Chorągiewki nad ulicą z Gniazdka (F12) — gdy nie ma festynu (w festyn wiszą festynowe).
  if (state.decor?.["choragiewki-miasto"] && !festival)
    for (let index = 0; index < LAMPS.length - 1; index += 1)
      bunting(context, LAMPS[index] + 0.5, LAMPS[index + 1] + 0.5, 2.75, 0.35);
  if (festival)
    festivalDecor(
      context,
      LAMPS.map((x) => x + 0.5),
      festival.name,
    );
  // Pogoda dnia na tabliczce przy targu (jak u Henia).
  weatherIcon(context, weather, PORT_X + 1.5, 2.6, 0.22);
}
