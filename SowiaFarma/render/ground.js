// Sowia Farma — podłoże, budynki, obiekty i urządzenia farmy (Analiza 8, rozdz. 7, 13, 16.3; grafiki etapu F3
// zaakceptowane przez właściciela 2026-11-30 na obrazku ze skryptu scripts/farma-grafiki.cjs). Styl makiety A:
// zaokrąglone pastelowe kształty z ciemnym konturem #3b2f4a i połyskiem (zestaw do rysowania — render/art/kit.js).
// Jednostki świata: 1 = kafelek, kontekst ma już przekształcenie widoku.
// Podłoże (trawa z kępkami i kwiatkami, ścieżki z kamyczkami, las, płot, budynki, obiekty, drzewa) rysuje się RAZ do
// płótna całej mapy (render/world.js — „podłoże z pamięci”), więc może mieć więcej szczegółów; kafelki grządek
// rysują się z pamięci (obrazek na rodzaj kafelka), a urządzenia i znaczki — w klatce, kilka kształtów na kafelek.
import { seasonOf } from "../config.js";
import { FENCE_VISITS } from "../data/upgrades.js";
import { isSleeping } from "../sim/actions.js";
import { goatBells } from "../sim/friends.js";
import {
  INK,
  LINE,
  TAU,
  beak,
  ell,
  eye,
  fillStroke,
  hash,
  heart,
  leaf,
  poly,
  roundRect,
  roundRectPath,
  shade,
  shadow,
  shine,
  stroke,
} from "./art/kit.js";
import { drawLeszy } from "./art/leszy.js";
import { cloud, goatHead } from "./art/plants.js";
import { STILL, goatHoof, withBreath, withTilt } from "./art/pose.js";
import * as decorArt from "./art/decor.js";

export const COLORS = Object.freeze({
  grass: "#a6dc86",
  grassLight: "#b8e69a",
  grassDark: "#86c76a",
  path: "#ecd9ad",
  pathEdge: "#d9be86",
  pebble: "#cdb07a",
  forest: "#2f7d55",
  forestBack: "#256847",
  tree: "#4fae6a",
  treeDark: "#3a9459",
  trunk: "#8a5a3b",
  soil: "#c98d5a",
  soilRow: "#ad7347",
  soilLight: "#dba274",
  soilWet: "#87573a",
  soilWetRow: "#6b4229",
  soilWetLight: "#a06d4a",
  stone: "#c9c3d3",
  stoneDark: "#a29bb0",
  wood: "#d9a86c",
  woodDark: "#b07a47",
  wall: "#f6dca8",
  wallLine: "#e3c084",
  roof: "#e2725b",
  roofDark: "#c45a45",
  glass: "#d6f1f7",
  glassEdge: "#ffffff",
  water: "#5cc8e8",
  gold: "#f4c542",
  white: "#ffffff",
});

// ---------- Pory roku (etap F8) ----------

// Wygląd farmy w porach roku (Analiza 8, rozdz. 5.5: pora roku zmienia też wygląd farmy i miasteczka): trawa, kwiatki,
// drzewa (wiosną kwitną, latem jabłuszka, jesienią pomarańczowe i rude z opadłymi liśćmi, zimą okryte śniegiem),
// las i śnieg. Rysunek podłoża czyta bieżący wygląd z `look` — ustawia go `setSeasonLook` (drawTerrain robi to sam
// według dnia z zapisu, przed resztą podłoża rysowaną w tym samym przebiegu).
export const SEASON_LOOKS = Object.freeze({
  wiosna: Object.freeze({
    path: "#ecd9ad",
    grass: "#a6dc86",
    grassDark: "#86c76a",
    tree: "#4fae6a",
    treeDark: "#3a9459",
    pine: "#2f8a55",
    forestBack: "#256847",
    flowers: Object.freeze(["#ffffff", "#ffd6e0", "#fff3a8"]),
    fruit: Object.freeze(["#ffd6e0", "#ffffff"]),
    leaves: null,
    snow: false,
  }),
  lato: Object.freeze({
    path: "#ecd9ad",
    grass: "#9bd47a",
    grassDark: "#79bd5c",
    tree: "#46a462",
    treeDark: "#358a52",
    pine: "#2b8050",
    forestBack: "#22603f",
    flowers: Object.freeze(["#ff6b6b", "#fff3a8", "#ffffff"]),
    fruit: Object.freeze(["#e8465a", "#e8465a"]),
    leaves: null,
    snow: false,
  }),
  jesien: Object.freeze({
    path: "#e6d3a2",
    grass: "#c2cd7e",
    grassDark: "#a4b061",
    tree: "#e8a04a",
    treeDark: "#d9653b",
    pine: "#3a7d55",
    forestBack: "#5b5a33",
    flowers: Object.freeze(["#e8a04a", "#d9653b", "#fff3a8"]),
    fruit: Object.freeze(["#e8465a", "#f4c542"]),
    leaves: Object.freeze(["#e8a04a", "#d9653b", "#f4c542"]),
    snow: false,
  }),
  zima: Object.freeze({
    path: "#f1ebdd",
    grass: "#e9f2f6",
    grassDark: "#b9cfd9",
    tree: "#f4f8fa",
    treeDark: "#e1ebf0",
    pine: "#3a7d63",
    forestBack: "#c3d5df",
    flowers: null,
    fruit: null,
    leaves: null,
    snow: true,
  }),
});

let look = SEASON_LOOKS.wiosna;
let lookId = "wiosna";

/** Ustawia wygląd pory roku dla rysunków podłoża (trawa, drzewa, las, śnieg na dachach). → wygląd. */
export function setSeasonLook(season) {
  lookId = SEASON_LOOKS[season] ? season : "wiosna";
  look = SEASON_LOOKS[lookId];
  return look;
}

/** Bieżący wygląd pory roku. */
export const seasonLook = () => look;

/** Śnieg na dachu: biała czapa wzdłuż górnych krawędzi łamanej `points` (szczyt dachu) — tylko zimą. */
export function roofSnow(context, points, width = 0.16) {
  if (!look.snow) return;
  stroke(context, points, INK, width + LINE * 2);
  stroke(context, points, "#ffffff", width);
  stroke(
    context,
    points.map(([px, py]) => [px, py + width * 0.35]),
    "#dbe9f2",
    width * 0.3,
  );
}

/**
 * Śnieg na dwuspadowym dachu (uwaga właściciela z 2026-12-03: biała krzywa przez środek dachu „dziwnie wygląda” —
 * śnieg ma przykrywać dach także nad nią): biała czapa od szczytu `roof[1]` w dół obu połaci do `depth` wysokości
 * dachu (0–1), leżąca odrobinę nad krawędziami, z miękkim falistym brzegiem (dwa dłuższe „języki” śniegu), cieniem
 * pod spodem, niebieskawym pasem przy brzegu i połyskiem przy szczycie. `roof` — [lewy okap, szczyt, prawy okap].
 * Tylko zimą.
 */
export function roofSnowCap(context, roof, { depth = 0.62, waves = 5 } = {}) {
  if (!look.snow) return;
  const [[lx, ly], [px, py], [rx, ry]] = roof;
  const height = ly - py;
  const lift = Math.min(0.06, height * 0.05);
  const bottom = py + height * depth;
  const leftX = px + (lx - px) * depth - lift;
  const rightX = px + (rx - px) * ((bottom - py) / (ry - py)) + lift;
  const span = rightX - leftX;
  const sags = Array.from(
    { length: waves },
    (_, index) => (index === 1 || index === waves - 2 ? 0.17 : 0.07) * Math.min(1, height / 1.6),
  );
  const trace = (dy = 0) => {
    context.beginPath();
    context.moveTo(px, py - lift * 1.6 + dy);
    context.lineTo(leftX, bottom - lift * 0.4 + dy);
    sags.forEach((sag, index) => {
      const x0 = leftX + (span * index) / waves;
      const x1 = leftX + (span * (index + 1)) / waves;
      context.quadraticCurveTo((x0 + x1) / 2, bottom + sag + dy, x1, bottom - lift * 0.4 + dy);
    });
    context.closePath();
  };
  // Cień pod śniegiem, czapa, niebieskawy pas przy brzegu i połysk przy szczycie.
  trace(0.05);
  context.fillStyle = "rgba(59, 47, 74, 0.16)";
  context.fill();
  trace();
  fillStroke(context, "#ffffff", LINE);
  context.save();
  trace();
  context.clip();
  context.beginPath();
  context.moveTo(leftX, bottom - lift * 0.4 - 0.05);
  sags.forEach((sag, index) => {
    const x0 = leftX + (span * index) / waves;
    const x1 = leftX + (span * (index + 1)) / waves;
    context.quadraticCurveTo((x0 + x1) / 2, bottom + sag - 0.05, x1, bottom - lift * 0.4 - 0.05);
  });
  context.lineWidth = 0.07;
  context.strokeStyle = "#dbe9f2";
  context.stroke();
  context.restore();
  shine(context, px - height * 0.12, py + height * 0.2, height * 0.08, height * 0.025, -0.9, 0.9);
}

/** Sople pod okapem: `count` niebieskawych sopli wzdłuż odcinka od `x0` do `x1` na wysokości `y`. Tylko zimą. */
export function icicles(context, x0, x1, y, count = 6) {
  if (!look.snow) return;
  for (let index = 0; index < count; index += 1) {
    const x = x0 + ((index + 0.5) / count) * (x1 - x0);
    const length = 0.1 + hash(Math.round(x * 10), Math.round(y * 10), index) * 0.1;
    poly(
      context,
      [
        [x - 0.04, y],
        [x + 0.04, y],
        [x, y + length],
      ],
      "#dbeff8",
      LINE * 0.6,
    );
  }
}

// ---------- Personalizacja farmy (Przytulne Gniazdko, etap F8) ----------

// Kolory dachu domu (`state.decor.dach`; brak — czerwony z grafik F3).
export const ROOF_COLORS = Object.freeze({
  "dach:niebieski": Object.freeze({ roof: "#5b8fe2", roofDark: "#4673c0" }),
  "dach:zielony": Object.freeze({ roof: "#5cb85f", roofDark: "#43984a" }),
  "dach:fioletowy": Object.freeze({ roof: "#9b6ddb", roofDark: "#7d52bd" }),
  // F13 (Sowi Butik): czerwony kapelusz grzybka w białe kropki, bez dachówek.
  "dach:grzybek": Object.freeze({ roof: "#e8465a", roofDark: "#c23a4c", spots: true }),
});

/** Kolory dachu domu według personalizacji. */
export const roofOf = (state) => ROOF_COLORS[state?.decor?.dach] || { roof: COLORS.roof, roofDark: COLORS.roofDark };

/** Latarenka na słupku (złote światło w szybce, daszek) — przy ścieżce. (x, y) — podstawa słupka. */
function lantern(context, x, y) {
  roundRect(context, x - 0.025, y - 0.42, 0.05, 0.42, 0.02, "#5f5870", LINE * 0.6);
  roundRect(context, x - 0.08, y - 0.58, 0.16, 0.18, 0.04, "#fff3a8", LINE * 0.7);
  ell(context, x, y - 0.49, 0.035, 0.05, "#f4c542", 0);
  poly(
    context,
    [
      [x - 0.11, y - 0.58],
      [x, y - 0.66],
      [x + 0.11, y - 0.58],
    ],
    "#5f5870",
    LINE * 0.6,
  );
}

/** Wiatraczek na patyczku: cztery kolorowe łopatki. (x, y) — środek. */
function pinwheel(context, x, y, colors) {
  stroke(
    context,
    [
      [x, y],
      [x, y + 0.4],
    ],
    COLORS.trunk,
    0.03,
  );
  for (let blade = 0; blade < 4; blade += 1) {
    const a = (blade * Math.PI) / 2 + 0.3;
    poly(
      context,
      [
        [x, y],
        [x + Math.cos(a) * 0.15, y + Math.sin(a) * 0.15],
        [x + Math.cos(a + 0.9) * 0.1, y + Math.sin(a + 0.9) * 0.1],
      ],
      colors[blade % colors.length],
      LINE * 0.5,
    );
  }
  ell(context, x, y, 0.025, 0.025, COLORS.gold, LINE * 0.4);
}

/** Budka dla ptaków na pniu drzewa: daszek, okrągły otworek i patyczek. (x, y) — środek budki. */
function birdhouse(context, x, y) {
  roundRect(context, x - 0.13, y - 0.1, 0.26, 0.26, 0.04, "#e8c86a", LINE * 0.7);
  poly(
    context,
    [
      [x - 0.18, y - 0.08],
      [x, y - 0.26],
      [x + 0.18, y - 0.08],
    ],
    "#e8465a",
    LINE * 0.7,
  );
  ell(context, x, y + 0.02, 0.05, 0.05, INK, 0);
  stroke(
    context,
    [
      [x, y + 0.11],
      [x, y + 0.16],
    ],
    COLORS.trunk,
    0.025,
  );
}

/**
 * Ozdoby farmy z Przytulnego Gniazdka rysowane na podłożu (z pamięci): latarenki przy ścieżce (co 3 kafelki po obu
 * stronach), wiatraczki na płocie (co 4 kafelki) i budka dla ptaków na drzewie obok domu. Ścieżkę z kamyków i z desek
 * rysuje `pathBand`, a kolor dachu — `drawHouse`.
 */
export function drawFarmDecor(context, scene, state) {
  const decor = state?.decor || {};
  if (decor.latarenki) {
    const rows = [...scene.pathRows].sort((a, b) => a - b);
    // Latarenki-ćmy (F13, nagroda za pierwszą wygraną z bossem) albo zwykłe latarenki.
    // P5b-2 — papierowe lampiony od Sroki Gabrysi.
    const draw =
      decor.latarenki === "latarenki:cmy"
        ? decorArt.mothLantern
        : decor.latarenki === "latarenki:lampiony"
          ? decorArt.paperLantern
          : lantern;
    for (let x = 1; x < scene.w; x += 3) {
      if (x >= scene.roadColumns[0] && x <= scene.roadColumns[1]) continue;
      draw(context, x + 0.5, rows[0] + 0.12);
      draw(context, x + 0.5, rows[rows.length - 1] + 1.0);
    }
  }
  if (decor.wiatraczki) {
    for (let x = 1; x < scene.w; x += 4)
      pinwheel(context, x + 0.5, scene.fenceY + 0.3, ["#e8465a", "#f4c542", "#4d9de0", "#7cc96a"]);
  }
  if (decor.budka && scene.trees?.length) {
    const [tx, ty] = scene.trees[0];
    birdhouse(context, tx + 0.5, ty + 0.4);
  }
  // Etap F12 — ozdoby farmy z Gniazdka (miejsca na wolnej trawie, z dala od pól, budynków i obiektów).
  const house = scene.buildings?.find((building) => building.id === "dom");
  const greenhouse = scene.buildings?.find((building) => building.id === "szklarnia");
  // P5b-2 — chorągiewki z nutkami od Świerszcza Fryderyka.
  if (decor.choragiewki)
    (decor.choragiewki === "choragiewki:nutki" ? decorArt.noteBunting : decorArt.bunting)(
      context,
      0.3,
      scene.w - 0.3,
      (scene.pathRows?.[0] ?? 14) + 0.05,
      0.12,
    );
  if (decor.girlanda) {
    for (let x = 0; x < scene.w - 1; x += 2) {
      if (x === scene.gateX || x + 2 === scene.gateX) continue;
      decorArt.lightString(context, x + 0.1, x + 1.9, scene.fenceY + 0.35, 0.1);
    }
  }
  // P5b-2 — kryształowa ławka od Kreta Wiesława.
  if (decor.lawka === "lawka:krysztalowa") decorArt.crystalBench(context, 2.1, 20.85);
  else if (decor.lawka) decorArt.bench(context, 2.1, 20.85);
  if (decor.wycieraczka && house) decorArt.doorMat(context, house.door[0] + 0.5, house.door[1] + 1.12);
  if (decor.karmnik) {
    const tree = scene.trees?.find(([tx, ty]) => tx === 0 && ty === 23) || scene.trees?.[1];
    if (tree) decorArt.birdFeeder(context, tree[0] + 0.62, tree[1] + 0.42);
  }
  if (decor.hustawka) decorArt.swing(context, 17.5, 16.75);
  // P5b-2 — rabatka lawendy z pszczołami od Borsuka Bazylego.
  if (decor.rabatka)
    for (let row = 17; row <= 19; row += 1)
      (decor.rabatka === "rabatka:lawenda" ? decorArt.lavenderBed : decorArt.flowerBed)(
        context,
        10.05,
        10.95,
        row + 0.95,
      );
  // Placyk przy szklarni: od etapu 4 (Z2) w prawym dolnym rogu szklarni, przed Zagrodą (było 19,5 × 19,95 — tam
  // stoi teraz Zagroda).
  if (decor.plac === "plac:fontanna") decorArt.fountain(context, 17.9, 20.95);
  else if (decor.plac === "plac:posag") decorArt.owlStatue(context, 17.9, 20.95);
  else if (decor.plac === "plac:wagonik") decorArt.mineCart(context, 17.9, 20.95);
  if (decor.tabliczka && greenhouse)
    decorArt.signBoard(context, greenhouse.x + 0.9, greenhouse.y + greenhouse.h + 0.85, "Szklarnia Sówki");
  if (decor.rama === "rama:zlota" && greenhouse)
    decorArt.goldStar(context, greenhouse.x + greenhouse.w / 2, greenhouse.y + 0.25, 0.14);
  // Etap 3 (P4b-2b): złota konewka z kwiatkiem od Poli — na trawie między domem a studnią.
  if (decor.konewka === "konewka:zlota") decorArt.goldenCan(context, 6.5, 17.92);
  // Etap 3 (P5b-2): wiatrowskaz-skrzypce od Świerszcza Fryderyka — na szczycie dachu domu.
  if (decor.wiatrowskaz === "wiatrowskaz:skrzypce" && house)
    decorArt.violinVane(context, house.x + house.w / 2, house.y + 0.14);
  // Etap 3 (P5c-2): wyjątkowe ozdoby od wędrownych gości za 10 kwiatków — złoty ul pod płotem w prawym rogu (nad
  // beczką), balon nad lasem, gniazdo sroki w koronie drzewa przy szklarni, wózek Kreta na dole farmy między drzewami.
  // R1 (mapa 26 kafelków): ul w prawym rogu nad beczką — za największym polem (kolumny 6–23).
  if (decor.ul === "ul:zloty") decorArt.goldenHive(context, 24.55, scene.fenceY + 1.92);
  if (decor.balon === "balon:aurora") decorArt.travelBalloon(context, 16.2, 2.35);
  if (decor.gniazdo === "gniazdo:sroki") {
    const tree = scene.trees?.find(([tx, ty]) => tx === 17 && ty === 15);
    if (tree) decorArt.magpieNest(context, tree[0] + 0.62, tree[1] + 0.42);
  }
  if (decor["wozek-kreta"] === "wozek-kreta:krysztaly") decorArt.moleCart(context, 18.5, 23.88);
}

// ---------- Znaczki stanu (kropelka, iskierka, „z”) ----------

/** Kropelka wody (mokra grządka). (x, y) — środek, `r` — promień. */
export function drop(context, x, y, r, color = COLORS.water) {
  context.beginPath();
  context.moveTo(x, y - r * 1.6);
  context.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x, y + r);
  context.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.6);
  fillStroke(context, color, r * 0.25);
}

/** Iskierka — 8-ramienna gwiazdka (gotowa roślina, dzikie nasiona). */
export function sparkle(context, x, y, r, color = COLORS.gold) {
  context.beginPath();
  for (let index = 0; index < 8; index += 1) {
    const radius = index % 2 ? r * 0.35 : r;
    const angle = (index / 8) * TAU - Math.PI / 2;
    context.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
  }
  context.closePath();
  context.fillStyle = color;
  context.fill();
}

/**
 * Znaczki stanu rośliny: iskierka (gotowa — migocze i podskakuje) albo „z” (śpi poza swoją porą roku albo zimą
 * w Zagrodzie bez ciepłej wiaty); roślinka-zwierzątko pogłaskana dziś (etap 4, Z2) — różowe serduszko w lewym górnym
 * rogu, lekko się kołysze.
 */
export function drawPlantBadges(context, state, areaId, tile, x, y, time, ready) {
  if (tile.pet && tile.pet === state.day) heart(context, x + 0.2, y + 0.2 + Math.sin(time * 3 + x) * 0.03, 0.09);
  if (ready) {
    const phase = (time * 2 + x * 0.3) % 1;
    sparkle(context, x + 0.82, y + 0.18 - phase * 0.1, 0.09 + 0.03 * Math.sin(time * 6));
  } else if (isSleeping(state, areaId, tile)) {
    context.fillStyle = COLORS.white;
    context.font = "700 0.3px Fredoka, system-ui, sans-serif";
    context.fillText("z", x + 0.72, y + 0.3);
  }
}

// ---------- Trawa, ścieżki, las ----------

// Kępka trawy (kilka źdźbeł).
export function tuft(context, x, y, size, color = look.grassDark) {
  for (const [dx, angle, length] of [
    [-0.05, -0.45, 0.7],
    [0, 0, 1],
    [0.05, 0.45, 0.75],
  ])
    stroke(
      context,
      [
        [x + dx * size * 4, y],
        [x + dx * size * 4 + Math.sin(angle) * size * length, y - Math.cos(angle) * size * length],
      ],
      color,
      size * 0.28,
    );
}

// Kwiatek na łące (płatki i środek).
function meadowFlower(context, x, y, r, color) {
  context.fillStyle = color;
  for (let index = 0; index < 5; index += 1) {
    const a = (index / 5) * TAU;
    context.beginPath();
    context.arc(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.45, 0, TAU);
    context.fill();
  }
  context.fillStyle = COLORS.gold;
  context.beginPath();
  context.arc(x, y, r * 0.35, 0, TAU);
  context.fill();
}

/** Ozdoby trawy na kafelku (x, y) — z ziarnem kafelka, zawsze te same: kępki, kwiatki, jaśniejsze plamki. */
export function grassDecor(context, x, y) {
  const roll = hash(x, y, 1);
  if (hash(x, y, 7) < 0.3) {
    context.fillStyle = "rgba(255, 255, 255, 0.09)";
    context.beginPath();
    context.ellipse(x + 0.3 + hash(x, y, 8) * 0.4, y + 0.3 + hash(x, y, 9) * 0.4, 0.3, 0.16, 0, 0, TAU);
    context.fill();
  }
  const px = x + 0.2 + hash(x, y, 2) * 0.6;
  const py = y + 0.3 + hash(x, y, 3) * 0.55;
  if (look.snow) {
    // Zima: spod śniegu wystają pojedyncze źdźbła, a śnieg ma niebieskawe zaspy.
    if (roll < 0.2) tuft(context, px, py, 0.09, "#9fbf8a");
    else if (roll < 0.45) ell(context, px, py, 0.18, 0.05, "rgba(150, 185, 205, 0.25)", 0);
    return;
  }
  if (roll < 0.45) tuft(context, px, py, 0.12);
  else if (roll < 0.55) meadowFlower(context, px, py, 0.06, look.flowers[Math.floor(hash(x, y, 4) * 3)]);
  else if (roll < 0.6) {
    meadowFlower(context, px, py, 0.05, look.flowers[0]);
    meadowFlower(context, px + 0.14, py + 0.06, 0.045, look.flowers[1]);
  }
  if (look.leaves && hash(x, y, 17) < 0.35)
    leaf(
      context,
      x + 0.2 + hash(x, y, 18) * 0.6,
      y + 0.3 + hash(x, y, 19) * 0.5,
      0.14,
      0.06,
      hash(x, y, 20) * 6,
      look.leaves[Math.floor(hash(x, y, 21) * 3)],
      { vein: false, lw: LINE * 0.6 },
    );
  if (hash(x, y, 5) < 0.3) tuft(context, x + 0.15 + hash(x, y, 6) * 0.7, y + 0.85, 0.09);
}

/** Pas ścieżki od (x0, y0) do (x1, y1) (prostokąt w kafelkach) — piasek z kamyczkami i trawą nachodzącą na brzegi. */
export function pathBand(context, x0, y0, x1, y1, horizontal, style = null) {
  roundRectPath(context, x0, y0, x1 - x0, y1 - y0, 0.3);
  context.fillStyle = look.path;
  context.fill();
  context.lineWidth = 0.05;
  context.strokeStyle = COLORS.pathEdge;
  context.stroke();
  if (style === "sciezka:deski" || style === "sciezka:kamyki") {
    // Personalizacja (F8): deski w poprzek ścieżki albo płaskie kamienie co pół kafelka.
    context.save();
    roundRectPath(context, x0, y0, x1 - x0, y1 - y0, 0.3);
    context.clip();
    const from = Math.floor(horizontal ? x0 : y0);
    const to = Math.ceil(horizontal ? x1 : y1);
    for (let at = from; at < to; at += 0.5) {
      if (style === "sciezka:deski") {
        if (horizontal) roundRect(context, at + 0.03, y0 + 0.08, 0.44, y1 - y0 - 0.16, 0.05, COLORS.wood, LINE * 0.6);
        else roundRect(context, x0 + 0.08, at + 0.03, x1 - x0 - 0.16, 0.44, 0.05, COLORS.wood, LINE * 0.6);
      } else {
        const jitter = (hash(Math.floor(at * 2), 7, 31) - 0.5) * 0.2;
        const cx = horizontal ? at + 0.25 : (x0 + x1) / 2 + jitter;
        const cy = horizontal ? (y0 + y1) / 2 + jitter : at + 0.25;
        ell(context, cx, cy, 0.19, 0.15, hash(Math.floor(at * 2), 8, 32) < 0.5 ? COLORS.stone : "#d8d2e0", LINE * 0.6);
      }
    }
    context.restore();
    return;
  }
  const from = Math.floor(horizontal ? x0 : y0);
  const to = Math.ceil(horizontal ? x1 : y1);
  for (let at = from; at < to; at += 1) {
    for (let index = 0; index < 3; index += 1) {
      const along = at + hash(at, index, horizontal ? 11 : 12);
      const across = 0.15 + hash(at, index, horizontal ? 13 : 14) * 0.7;
      const px = horizontal ? along : x0 + (x1 - x0) * across;
      const py = horizontal ? y0 + (y1 - y0) * across : along;
      if (px < x0 + 0.1 || px > x1 - 0.1 || py < y0 + 0.1 || py > y1 - 0.1) continue;
      ell(context, px, py, 0.06, 0.04, index ? COLORS.pebble : "#f7ebcf", 0);
    }
    // Trawa nachodząca na brzeg ścieżki.
    if (hash(at, 3, 15) < 0.5) {
      const edge = hash(at, 4, 16) < 0.5;
      if (horizontal) tuft(context, at + 0.5, edge ? y0 + 0.08 : y1 + 0.02, 0.1);
      else tuft(context, edge ? x0 + 0.05 : x1 - 0.05, at + 0.6, 0.1);
    }
  }
}

// Drzewo liściaste z cieniem (opcjonalnie owoce).
export function roundTree(context, x, y, scale = 1, tone = look.tree, fruit = null) {
  shadow(context, x, y + 0.02 * scale, 0.32 * scale, 0.08 * scale);
  roundRect(context, x - 0.08 * scale, y - 0.38 * scale, 0.16 * scale, 0.4 * scale, 0.05 * scale, COLORS.trunk, LINE);
  cloud(
    context,
    [
      [x, y - 0.68 * scale, 0.3 * scale],
      [x - 0.25 * scale, y - 0.5 * scale, 0.22 * scale],
      [x + 0.25 * scale, y - 0.5 * scale, 0.22 * scale],
      [x - 0.12 * scale, y - 0.85 * scale, 0.2 * scale],
      [x + 0.14 * scale, y - 0.86 * scale, 0.19 * scale],
    ],
    tone,
    LINE,
  );
  context.beginPath();
  context.arc(x - 0.08 * scale, y - 0.82 * scale, 0.15 * scale, 3.5, 5.0);
  context.lineWidth = 0.04 * scale;
  context.strokeStyle = shade(tone, 0.35);
  context.lineCap = "round";
  context.stroke();
  if (look.snow) {
    // Zima: śnieżna korona z niebieskawym cieniem u dołu.
    ell(context, x, y - 0.45 * scale, 0.28 * scale, 0.06 * scale, "rgba(150, 185, 205, 0.35)", 0);
  }
  if (fruit) {
    for (const [dx, dy] of [
      [-0.2, -0.55],
      [0.18, -0.68],
      [0.02, -0.45],
      [-0.05, -0.9],
    ])
      ell(context, x + dx * scale, y + dy * scale, 0.05 * scale, 0.05 * scale, fruit, LINE * 0.7);
  }
}

// Świerk z cieniem (piętra gałęzi).
export function pineTree(context, x, y, scale = 1, tone = look.pine) {
  shadow(context, x, y + 0.02 * scale, 0.28 * scale, 0.07 * scale);
  roundRect(context, x - 0.06 * scale, y - 0.22 * scale, 0.12 * scale, 0.24 * scale, 0.04 * scale, COLORS.trunk, LINE);
  for (const [top, width, base] of [
    [0.55, 0.36, 0.18],
    [0.8, 0.29, 0.45],
    [1.02, 0.21, 0.7],
  ])
    poly(
      context,
      [
        [x, y - top * scale - 0.14 * scale],
        [x + width * scale, y - base * scale],
        [x - width * scale, y - base * scale],
      ],
      tone,
    );
  if (look.snow) {
    // Śnieg na czubku i na gałęziach świerka.
    poly(
      context,
      [
        [x, y - 1.16 * scale],
        [x + 0.1 * scale, y - 0.98 * scale],
        [x - 0.1 * scale, y - 0.98 * scale],
      ],
      "#ffffff",
      LINE * 0.6,
    );
    for (const base of [0.18, 0.45, 0.7])
      ell(context, x, y - base * scale - 0.02, 0.2 * scale, 0.035 * scale, "#ffffff", 0);
  }
}

// Grzybek pod lasem (nóżka i kapelusz w kropki).
export function mushroom(context, x, y, r) {
  roundRect(context, x - r * 0.35, y - r * 0.9, r * 0.7, r * 0.9, r * 0.2, "#fff6e3", LINE * 0.7);
  context.beginPath();
  context.ellipse(x, y - r * 0.9, r, r * 0.7, 0, Math.PI, TAU);
  context.closePath();
  fillStroke(context, "#e8465a", LINE * 0.7);
  ell(context, x - r * 0.4, y - r * 1.2, r * 0.15, r * 0.12, "#ffffff", 0);
  ell(context, x + r * 0.3, y - r * 1.3, r * 0.12, r * 0.1, "#ffffff", 0);
}

/** Tło mapy: trawa z ozdobami, ścieżka i droga do miasteczka, skraj lasu i płot (wygląd według poziomu płotu). */
export function drawTerrain(context, scene, state, x0, y0, x1, y1) {
  setSeasonLook(seasonOf(state.day || 1));
  context.fillStyle = look.grass;
  context.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  for (let y = Math.max(y0, scene.forestRows); y <= y1; y += 1)
    for (let x = x0; x <= x1; x += 1) grassDecor(context, x, y);
  // Ścieżka (rzędy obok siebie łączą się w jeden pas) i droga do miasteczka.
  const rows = [...scene.pathRows].sort((a, b) => a - b);
  const [left, right] = scene.roadColumns;
  const style = state?.decor?.sciezka || null;
  pathBand(context, left + 0.12, scene.roadFrom - 0.5, right + 0.88, scene.h + 0.5, false, style);
  pathBand(context, x0 - 0.5, rows[0] + 0.12, x1 + 1.5, rows[rows.length - 1] + 0.88, true, style);
  if (y0 < scene.forestRows) drawForest(context, scene, x0, x1);
  if (scene.fenceY >= y0 && scene.fenceY <= y1) drawFence(context, scene, state, x0, x1);
}

// Las w górnych rzędach farmy: drzewa i świerki z losowym przesunięciem, pod spodem grzybki i kępki.
function drawForest(context, scene, x0, x1) {
  context.fillStyle = look.forestBack;
  context.fillRect(x0, 0, x1 - x0 + 1, scene.forestRows);
  for (let y = 0; y < scene.forestRows; y += 1) {
    for (let x = Math.max(-1, x0 - 1); x <= x1 + 1; x += 1) {
      const jitter = (hash(x, y, 21) - 0.5) * 0.3;
      const scale = 0.95 + hash(x, y, 22) * 0.25;
      const base = y + 0.95;
      if (hash(x, y, 23) < 0.35)
        pineTree(context, x + 0.5 + jitter, base, scale * 1.1, y % 2 ? shade(look.pine, -0.1) : look.pine);
      else roundTree(context, x + 0.5 + jitter, base, scale, y % 2 ? look.tree : look.treeDark);
    }
  }
  // Grzybki i kępki pod lasem.
  for (let x = x0; x <= x1; x += 1) {
    if (!look.snow && hash(x, 0, 24) < 0.18)
      mushroom(context, x + 0.3 + hash(x, 1, 25) * 0.4, scene.forestRows - 0.02, 0.09);
  }
}

/** Płot w rzędzie `scene.fenceY` od kolumny x0 do x1 (wygląd według poziomu płotu) i brama do Lasu. */
export function drawFence(context, scene, state, x0, x1) {
  const level = Math.min(FENCE_VISITS.length - 1, state.levels.plot || 0);
  const y = scene.fenceY;
  // F13: Tęczowy płotek (Sowi Butik) — każda sztacheta (i kamień murku) w innym kolorze; Kryształowy płotek (rekord
  // 10. poziomu) — jasnobłękitne sztachety z kryształkami (na murku — kryształki co drugi kafelek).
  const rainbow = state?.decor?.plot === "plot:teczowy";
  const crystals = state?.decor?.plot === "plot:krysztalowy";
  if (level === FENCE_VISITS.length - 1) {
    // Kamienny murek porośnięty kwiatami.
    for (let x = x0; x <= x1; x += 1) {
      if (x === scene.gateX) continue;
      for (const [dx, dy, w] of [
        [0.02, 0.5, 0.5],
        [0.5, 0.5, 0.48],
        [0.25, 0.25, 0.52],
      ])
        roundRect(
          context,
          x + dx,
          y + dy,
          w,
          0.28,
          0.1,
          rainbow
            ? shade(decorArt.RAINBOW[(x + Math.round(dx * 4)) % decorArt.RAINBOW.length], 0.35)
            : hash(x, dx * 10, 31) < 0.5
              ? COLORS.stone
              : "#d8d3e0",
          LINE,
        );
      if (crystals && x % 2 === 0) decorArt.crystalShard(context, x + 0.5, y + 0.3, 0.26, decorArt.CRYSTALS[x % 4]);
      if (hash(x, y, 32) < 0.5) {
        leaf(context, x + 0.3, y + 0.28, 0.16, 0.06, -0.8, "#5cb85f", { vein: false });
        meadowFlower(context, x + 0.62, y + 0.24, 0.06, hash(x, y, 33) < 0.5 ? "#ff9fb2" : "#fff3a8");
      }
    }
    drawGate(context, scene, y, level);
    return;
  }
  const colors = ["#b8a58c", COLORS.wood, "#e0b866"];
  // Kolor płotka z Gniazdka (F12) — drewniane płoty (kamienny murek zostaje kamienny).
  const color = decorArt.FENCE_COLORS[state?.decor?.plot] || colors[level];
  // Poprzeczki (żerdzie) za sztachetami.
  for (const rail of level === 0 ? [0.45] : [0.38, 0.66])
    roundRect(context, x0 - 0.5, y + rail, x1 - x0 + 2, 0.1, 0.05, shade(color, -0.12), LINE * 0.8);
  for (let x = x0; x <= x1; x += 1) {
    if (x === scene.gateX) continue;
    for (const offset of level === 0 ? [0.5] : [0.28, 0.72]) {
      // Stary płotek: co trzecia sztacheta krótsza i krzywa (połamana).
      const broken = level === 0 && x % 3 === 1;
      context.save();
      context.translate(x + offset, y + 0.92);
      if (broken) context.rotate(0.28);
      const height = broken ? 0.5 : level === 2 ? 0.82 : 0.78;
      const post = rainbow ? decorArt.RAINBOW[(x * 2 + (offset > 0.5 ? 1 : 0)) % decorArt.RAINBOW.length] : color;
      if (level === 1) {
        // Płot z patyków: nieregularne patyki ze sznurkiem.
        roundRect(context, -0.05, -height - hash(x, offset * 10, 34) * 0.08, 0.1, height, 0.05, post, LINE * 0.8);
      } else {
        context.beginPath();
        context.moveTo(-0.08, 0);
        context.lineTo(-0.08, -height + 0.08);
        context.lineTo(0, -height);
        context.lineTo(0.08, -height + 0.08);
        context.lineTo(0.08, 0);
        context.closePath();
        fillStroke(context, post, LINE * 0.8);
      }
      if (crystals && !broken && offset < 0.5)
        decorArt.crystalShard(context, 0, -height + 0.02, 0.2, decorArt.CRYSTALS[x % 4]);
      context.restore();
    }
    if (level === 1) {
      // Sznurek na skrzyżowaniach.
      stroke(
        context,
        [
          [x + 0.22, y + 0.42],
          [x + 0.34, y + 0.48],
        ],
        "#fff6e3",
        0.03,
      );
    }
    if (level === 2) {
      // Wiklina: przeplatane pasy i dzwoneczki.
      context.strokeStyle = shade(color, -0.25);
      context.lineWidth = 0.025;
      context.beginPath();
      for (const yy of [0.5, 0.56]) {
        context.moveTo(x, y + yy);
        context.quadraticCurveTo(x + 0.5, y + yy + 0.06, x + 1, y + yy);
      }
      context.stroke();
      if (x % 2 === 0) ell(context, x + 0.5, y + 0.3, 0.05, 0.05, COLORS.gold, LINE * 0.6);
    }
  }
  drawGate(context, scene, y, level);
}

/** Brama do Lasu — zamknięta (furtka na przyszłe przygody; walka z ćmami w drugim etapie). */
function drawGate(context, scene, y, level) {
  const x = scene.gateX;
  for (const side of [0.06, 0.82]) roundRect(context, x + side, y + 0.02, 0.12, 0.95, 0.05, COLORS.trunk, LINE);
  roundRect(context, x + 0.16, y + 0.2, 0.68, 0.68, 0.08, level === 3 ? "#b8b0c4" : COLORS.woodDark, LINE);
  for (const dx of [0.33, 0.5, 0.67])
    stroke(
      context,
      [
        [x + dx, y + 0.24],
        [x + dx, y + 0.84],
      ],
      shade(COLORS.woodDark, -0.2),
      0.02,
    );
  stroke(
    context,
    [
      [x + 0.2, y + 0.82],
      [x + 0.8, y + 0.26],
    ],
    shade(COLORS.woodDark, -0.2),
    0.04,
  );
  // Kłódka i sowia buzia wyrzeźbiona na bramie.
  ell(context, x + 0.5, y + 0.55, 0.11, 0.1, COLORS.gold, LINE * 0.8);
  roundRect(context, x + 0.47, y + 0.53, 0.06, 0.07, 0.02, INK, 0);
}

// ---------- Zagroda (etap 4, Z2) ----------

// Kolory Zagrody: sztachety (białe z liliowym cieniem), siano, daszek wiaty w różowe paski.
const PEN_LOOK = Object.freeze({
  post: "#fff6e3",
  rail: "#e8d8c4",
  hay: "#f2e2a6",
  hayLine: "#dcbf72",
  awning: "#ff9fb2",
  awningLight: "#fff3f5",
});

/** Sztacheta płotka Zagrody: podstawa (x, y), wysokość `h`. */
function penPicket(context, x, y, h, fill = PEN_LOOK.post) {
  context.beginPath();
  context.moveTo(x - 0.05, y);
  context.lineTo(x - 0.05, y - h + 0.05);
  context.quadraticCurveTo(x, y - h - 0.02, x + 0.05, y - h + 0.05);
  context.lineTo(x + 0.05, y);
  context.closePath();
  fillStroke(context, fill, LINE * 0.7);
}

/**
 * Zagroda na mapie farmy (etap 4, Z2 — Analiza 11, rozdz. 4.3 i 9), w podłożu z pamięci: przed budową (poziom 0)
 * cztery paliki ze sznurkiem w miejscu przyszłej Zagrody (2 × 2); od poziomu 1 słomiane podwórko pod miejscami na
 * roślinki, biały płotek dookoła (tylny wyższy, boczne i przedni niski, z furtką w prawym końcu przedniego);
 * od poziomu 3 ciepła wiata — daszek w różowe paski na słupkach za tylnym płotkiem. Korytko (poziom 2) i tabliczka to
 * obiekty mapy (`drawObject`). Płotek obejmuje tyle kolumn, ile ma siatka (`state.areas.zagroda.w`).
 */
export function drawPen(context, scene, state) {
  const origin = scene.areas?.zagroda;
  if (!origin) return;
  const level = Number(state.levels?.zagroda) || 0;
  const rows = 2;
  const top = origin.bottom - rows + 1;
  const left = origin.x;
  if (level < 1) {
    // Paliki ze sznurkiem: „tu będzie zagroda”.
    const corners = [
      [left + 0.1, top + 0.15],
      [left + 1.9, top + 0.15],
      [left + 1.9, top + 1.85],
      [left + 0.1, top + 1.85],
    ];
    context.setLineDash([0.08, 0.06]);
    context.strokeStyle = "rgba(255, 246, 227, 0.9)";
    context.lineWidth = 0.03;
    context.beginPath();
    corners.forEach(([cx, cy], at) => (at ? context.lineTo(cx, cy - 0.12) : context.moveTo(cx, cy - 0.12)));
    context.closePath();
    context.stroke();
    context.setLineDash([]);
    for (const [cx, cy] of corners) {
      shadow(context, cx, cy + 0.02, 0.08, 0.03);
      roundRect(context, cx - 0.035, cy - 0.24, 0.07, 0.26, 0.02, COLORS.wood, LINE * 0.6);
    }
    return;
  }
  const width = Number(state.areas?.zagroda?.w) || 2;
  const right = left + width;
  const bottom = top + rows;
  // Słomiane podwórko.
  roundRect(context, left - 0.04, top - 0.02, width + 0.08, rows + 0.26, 0.2, PEN_LOOK.hay, 0);
  context.strokeStyle = PEN_LOOK.hayLine;
  context.lineWidth = 0.022;
  context.lineCap = "round";
  context.beginPath();
  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      for (let at = 0; at < 4; at += 1) {
        const sx = x + 0.12 + hash(x, y, 60 + at) * 0.76;
        const sy = y + 0.1 + hash(x, y, 70 + at) * 0.8;
        const angle = hash(x, y, 80 + at) * Math.PI;
        context.moveTo(sx, sy);
        context.lineTo(sx + Math.cos(angle) * 0.09, sy + Math.sin(angle) * 0.04);
      }
    }
  }
  context.stroke();
  if (level >= 3) {
    // Ciepła wiata: słupki i daszek w paski z falbanką nad tylnym płotkiem.
    const roofTop = top - 1.42;
    const roofBottom = top - 0.72;
    for (const px of [left - 0.02, right + 0.02])
      roundRect(context, px - 0.05, roofTop + 0.1, 0.1, top - roofTop - 0.08, 0.03, COLORS.woodDark, LINE * 0.7);
    const stripes = Math.max(2, width * 2);
    const stripeW = (width + 0.4) / stripes;
    for (let at = 0; at < stripes; at += 1) {
      const x0 = left - 0.2 + at * stripeW;
      poly(
        context,
        [
          [x0 + 0.06, roofTop],
          [x0 + stripeW + 0.06, roofTop],
          [x0 + stripeW, roofBottom],
          [x0, roofBottom],
        ],
        at % 2 ? PEN_LOOK.awningLight : PEN_LOOK.awning,
        LINE * 0.7,
      );
      // Falbanka: półkółko pod każdym paskiem.
      context.beginPath();
      context.arc(x0 + stripeW / 2, roofBottom, stripeW / 2, 0, Math.PI);
      fillStroke(context, at % 2 ? PEN_LOOK.awningLight : PEN_LOOK.awning, LINE * 0.7);
    }
    shine(context, left + 0.2, roofTop + 0.18, 0.3, 0.05, -0.05, 0.6);
  }
  // Tylny płotek: wyższe sztachety na żerdzi.
  roundRect(context, left - 0.12, top - 0.34, width + 0.24, 0.07, 0.03, PEN_LOOK.rail, LINE * 0.6);
  for (let x = left - 0.06; x <= right + 0.07; x += 0.5) penPicket(context, x, top - 0.04, 0.44);
  // Boczne płotki: sztachety w dół, po bokach siatki.
  for (const side of [left - 0.08, right + 0.08]) {
    stroke(
      context,
      [
        [side, top - 0.2],
        [side, bottom + 0.18],
      ],
      PEN_LOOK.rail,
      0.05,
    );
    for (let y = top + 0.45; y <= bottom + 0.35; y += 0.5) penPicket(context, side, y, 0.32);
  }
  // Przedni niski płotek z furtką w ostatniej kolumnie (furtka — sztachety z serduszkiem).
  roundRect(context, left - 0.12, bottom + 0.12, width + 0.24, 0.06, 0.03, PEN_LOOK.rail, LINE * 0.6);
  for (let x = left - 0.06; x <= right + 0.07; x += 0.5) {
    if (x > right - 0.95 && x < right - 0.05) continue;
    penPicket(context, x, bottom + 0.32, 0.3);
  }
  roundRect(context, right - 0.9, bottom + 0.04, 0.8, 0.28, 0.06, COLORS.wood, LINE * 0.7);
  for (const dx of [0.25, 0.5, 0.75])
    stroke(
      context,
      [
        [right - 1 + dx + 0.05, bottom + 0.08],
        [right - 1 + dx + 0.05, bottom + 0.28],
      ],
      COLORS.woodDark,
      0.02,
    );
  heart(context, right - 0.5, bottom + 0.17, 0.07, "#ff9fb2", LINE * 0.6);
}

// ---------- Kafelki miejsc uprawy ----------

// Kafelki grządek rysują się w KAŻDEJ klatce (kilkadziesiąt na ekranie), a rysunek F3 ma kilka kształtów z konturem —
// dlatego każdy rodzaj kafelka (trawa, kamień, pieniek, grządka sucha / mokra, z nawozem) rysuje się raz do małego
// płótna w gęstości ekranu, a w klatce jest jedno `drawImage` (jak rośliny w render/crops.js; Analiza 6). Margines
// TILE_PAD wokół kafelka mieści kontur i cień.
const TILE_PAD = 0.06;
const TILE_CACHE_LIMIT = 64;
const tileCache = new Map();
// Klucz obrazka kafelka w pamięci: grządka / stół — mokry, nawóz, wariant; reszta — rodzaj kafelka.
const tileKey = (tile, variant = "") =>
  tile.t === "grzadka" || tile.t === "stol"
    ? `${tile.t}|${(tile.wet || 0) > 0 ? 1 : 0}|${tile.fert || ""}|${variant}`
    : tile.t || "trawa";

/**
 * Kafelek miejsca uprawy (bez rośliny). Z `ppu` (piksele na kafelek) — gotowy obrazek z pamięci; bez `ppu` (obrazek
 * do akceptacji, testy) — rysowanie wprost. `variant` "pen" — miejsce w Zagrodzie (etap 4, Z2): legowisko z siana
 * zamiast stołu szklarni (w zapisie to ten sam rodzaj kafelka „stol”).
 */
export function drawAreaTile(context, x, y, tile, ppu = 0, variant = "") {
  if (ppu >= 8 && typeof document !== "undefined") {
    const px = Math.round(ppu);
    const key = `${tileKey(tile, variant)}|${px}`;
    let image = tileCache.get(key);
    if (!image) {
      if (tileCache.size >= TILE_CACHE_LIMIT) tileCache.clear();
      image = document.createElement("canvas");
      image.width = image.height = Math.ceil(px * (1 + TILE_PAD * 2));
      const paint = image.getContext("2d");
      paint.setTransform(px, 0, 0, px, px * TILE_PAD, px * TILE_PAD);
      paintAreaTile(paint, 0, 0, tile, variant);
      tileCache.set(key, image);
    }
    context.drawImage(image, x - TILE_PAD, y - TILE_PAD, image.width / px, image.height / px);
    return;
  }
  paintAreaTile(context, x, y, tile, variant);
}

/**
 * Legowisko roślinki w Zagrodzie (etap 4, Z2): okrągła kępka ziemi w wieńcu z siana; mokre — ciemniejsza ziemia
 * i kropelka.
 */
function paintPenTile(context, x, y, wet) {
  shadow(context, x + 0.5, y + 0.74, 0.42, 0.12, 0.12);
  ell(context, x + 0.5, y + 0.6, 0.42, 0.3, "#f1d98a", LINE * 0.8);
  ell(context, x + 0.5, y + 0.58, 0.3, 0.2, wet ? COLORS.soilWet : COLORS.soil, LINE * 0.7);
  ell(context, x + 0.46, y + 0.53, 0.18, 0.07, wet ? COLORS.soilWetLight : COLORS.soilLight, 0);
  // Źdźbła siana dookoła legowiska.
  context.strokeStyle = "#d9b45e";
  context.lineWidth = 0.025;
  context.lineCap = "round";
  context.beginPath();
  for (let at = 0; at < 9; at += 1) {
    const angle = (at / 9) * TAU + 0.3;
    const cx = x + 0.5 + Math.cos(angle) * 0.36;
    const cy = y + 0.6 + Math.sin(angle) * 0.25;
    context.moveTo(cx - Math.sin(angle) * 0.07, cy + Math.cos(angle) * 0.04);
    context.lineTo(cx + Math.sin(angle) * 0.07, cy - Math.cos(angle) * 0.04);
  }
  context.stroke();
  if (wet) {
    shine(context, x + 0.38, y + 0.55, 0.1, 0.03, -0.1, 0.25);
    drop(context, x + 0.84, y + 0.28, 0.07);
  }
}

/** Rysunek kafelka: trawa do przekopania, kamień, pieniek albo grządka (sucha / mokra, z nawozem). */
function paintAreaTile(context, x, y, tile, variant = "") {
  if (variant === "pen" && tile.t === "stol") {
    paintPenTile(context, x, y, (tile.wet || 0) > 0);
    return;
  }
  if (tile.t === "kamien") {
    shadow(context, x + 0.5, y + 0.78, 0.34, 0.08);
    ell(context, x + 0.58, y + 0.62, 0.2, 0.16, COLORS.stoneDark);
    ell(context, x + 0.42, y + 0.6, 0.27, 0.22, COLORS.stone);
    shine(context, x + 0.33, y + 0.5, 0.08, 0.05, -0.4, 0.6);
    stroke(
      context,
      [
        [x + 0.48, y + 0.46],
        [x + 0.52, y + 0.58],
        [x + 0.46, y + 0.68],
      ],
      COLORS.stoneDark,
      0.025,
    );
    ell(context, x + 0.62, y + 0.44, 0.07, 0.035, "#7cc96a", 0);
    return;
  }
  if (tile.t === "pien") {
    shadow(context, x + 0.5, y + 0.8, 0.34, 0.08);
    context.beginPath();
    context.moveTo(x + 0.24, y + 0.5);
    context.lineTo(x + 0.22, y + 0.76);
    context.quadraticCurveTo(x + 0.5, y + 0.86, x + 0.78, y + 0.76);
    context.lineTo(x + 0.76, y + 0.5);
    context.closePath();
    fillStroke(context, COLORS.trunk);
    for (const dx of [0.36, 0.5, 0.64])
      stroke(
        context,
        [
          [x + dx, y + 0.58],
          [x + dx, y + 0.76],
        ],
        shade(COLORS.trunk, -0.2),
        0.02,
      );
    ell(context, x + 0.5, y + 0.5, 0.26, 0.11, COLORS.wood);
    ell(context, x + 0.5, y + 0.5, 0.15, 0.06, shade(COLORS.wood, 0.2), LINE * 0.5);
    ell(context, x + 0.5, y + 0.5, 0.05, 0.02, shade(COLORS.wood, -0.2), 0);
    leaf(context, x + 0.74, y + 0.56, 0.16, 0.06, 0.7, "#5cb85f", { vein: false });
    return;
  }
  if (tile.t !== "grzadka" && tile.t !== "stol") {
    // Trawa w miejscu uprawy: jaśniejsza ramka — widać, że tu można kopać.
    roundRectPath(context, x + 0.08, y + 0.1, 0.84, 0.8, 0.16);
    context.fillStyle = "rgba(255, 255, 255, 0.14)";
    context.fill();
    context.setLineDash([0.08, 0.08]);
    context.lineWidth = 0.025;
    context.strokeStyle = "rgba(255, 255, 255, 0.55)";
    context.stroke();
    context.setLineDash([]);
    return;
  }
  const wet = (tile.wet || 0) > 0;
  if (tile.t === "stol") {
    // Stół uprawny w szklarni: drewniana rama na nóżkach, w środku skrzynka z ziemią (niżej — jak grządka).
    for (const lx of [0.12, 0.8]) roundRect(context, x + lx, y + 0.8, 0.08, 0.17, 0.03, COLORS.woodDark, LINE * 0.7);
    roundRect(context, x + 0.03, y + 0.05, 0.94, 0.82, 0.12, COLORS.wood, LINE);
  }
  if (tile.t === "stol")
    roundRect(context, x + 0.11, y + 0.12, 0.78, 0.68, 0.1, wet ? COLORS.soilWet : COLORS.soil, LINE * 0.8);
  else roundRect(context, x + 0.05, y + 0.08, 0.9, 0.86, 0.16, wet ? COLORS.soilWet : COLORS.soil, LINE);
  // Górna krawędź jaśniejsza (grządka jest lekko wypukła) i trzy bruzdy.
  roundRect(context, x + 0.12, y + 0.13, 0.76, 0.12, 0.06, wet ? COLORS.soilWetLight : COLORS.soilLight, 0);
  context.strokeStyle = wet ? COLORS.soilWetRow : COLORS.soilRow;
  context.lineWidth = 0.045;
  context.lineCap = "round";
  context.beginPath();
  for (const row of [0.38, 0.58, 0.78]) {
    context.moveTo(x + 0.18, y + row);
    context.quadraticCurveTo(x + 0.5, y + row + 0.04, x + 0.82, y + row);
  }
  context.stroke();
  if (wet) shine(context, x + 0.3, y + 0.5, 0.12, 0.03, -0.1, 0.25);
  if (tile.fert) {
    const golden = tile.fert === "zloty" || tile.fert === "wypluffkowy";
    const color = golden
      ? COLORS.gold
      : tile.fert === "wodny"
        ? COLORS.water
        : tile.fert === "kompost"
          ? "#6b8f3a"
          : "#fff6e3";
    for (const [dx, dy] of [
      [0.22, 0.3],
      [0.74, 0.48],
      [0.36, 0.7],
      [0.6, 0.27],
    ])
      ell(context, x + dx, y + dy, 0.032, 0.026, color, LINE * 0.4);
  }
  if (wet) drop(context, x + 0.82, y + 0.24, 0.07);
}

// ---------- Urządzenia (zraszacze, strachy-sowy) ----------

// Krople ze zraszacza: sześć kropel lecących łukiem na boki i znikających.
function sprinklerWater(context, cx, cy, time, spread) {
  context.fillStyle = COLORS.water;
  for (let index = 0; index < 6; index += 1) {
    const phase = (time * 1.4 + index / 6) % 1;
    const angle = (index / 6) * TAU + time * 0.8;
    context.globalAlpha = 0.9 * (1 - phase);
    context.beginPath();
    context.arc(
      cx + Math.cos(angle) * spread * phase,
      cy - Math.sin(phase * Math.PI) * 0.22 + Math.sin(angle) * 0.08 * phase,
      0.035,
      0,
      TAU,
    );
    context.fill();
  }
  context.globalAlpha = 1;
}

/** Urządzenie na kafelku: zraszacz (1 — zwykły, 2 — miedziany, 3 — złoty obrotowy, 4 — fontanna-humbak) albo
 * strach-sowa (1 — słomiany, 2 — drewniany, 3 — obraca głową i mruga, 4 — duży Puchacz, 5 — Leszy: art/leszy.js). */
export function drawDevice(context, x, y, key, time = 0) {
  const [kind, levelText] = String(key).split(":");
  const level = Math.max(1, Math.min(4, Number(levelText) || 1));
  const cx = x + 0.5;
  if (kind === "strach" && Number(levelText) === 5) {
    drawLeszy(context, x, y, { season: lookId, time });
    return;
  }
  if (kind === "zraszacz") {
    shadow(context, cx, y + 0.8, 0.22, 0.06);
    if (level === 4) {
      // Humbak: niebieski grzbiet z płetwą, fontanna z nozdrza.
      ell(context, cx, y + 0.62, 0.32, 0.2, "#4d9de0");
      ell(context, cx + 0.02, y + 0.7, 0.24, 0.1, "#dff5fb", 0);
      poly(
        context,
        [
          [cx - 0.3, y + 0.56],
          [cx - 0.46, y + 0.42],
          [cx - 0.42, y + 0.64],
        ],
        "#4d9de0",
      );
      eye(context, cx + 0.16, y + 0.58, 0.04);
      stroke(
        context,
        [
          [cx + 0.02, y + 0.44],
          [cx - 0.08, y + 0.22],
          [cx - 0.16, y + 0.3],
        ],
        "#bfe9f7",
        0.04,
      );
      stroke(
        context,
        [
          [cx + 0.02, y + 0.44],
          [cx + 0.12, y + 0.22],
          [cx + 0.2, y + 0.3],
        ],
        "#bfe9f7",
        0.04,
      );
      sprinklerWater(context, cx, y + 0.3, time, 0.42);
      return;
    }
    const metal = ["#c9c3d3", "#d9824b", COLORS.gold][level - 1];
    ell(context, cx, y + 0.76, 0.2, 0.08, "#8f88a3");
    roundRect(context, cx - 0.045, y + 0.36, 0.09, 0.4, 0.03, shade(metal, -0.1));
    if (level === 1) {
      ell(context, cx, y + 0.36, 0.1, 0.06, metal);
    } else {
      // Ramiona z dyszami (miedziany — krzyżyk, złoty — obracające się ramiona).
      const turn = level === 3 ? time * 2 : 0;
      for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
        const ax = Math.cos(angle + turn) * 0.18;
        const ay = Math.sin(angle + turn) * 0.06;
        stroke(
          context,
          [
            [cx, y + 0.36],
            [cx + ax, y + 0.36 + ay],
          ],
          INK,
          0.06,
        );
        stroke(
          context,
          [
            [cx, y + 0.36],
            [cx + ax, y + 0.36 + ay],
          ],
          metal,
          0.03,
        );
      }
      ell(context, cx, y + 0.34, 0.07, 0.05, shade(metal, 0.2));
    }
    shine(context, cx - 0.03, y + 0.5, 0.012, 0.08, 0, 0.6);
    sprinklerWater(context, cx, y + 0.32, time, 0.2 + level * 0.08);
    return;
  }
  if (kind === "strach") {
    shadow(context, cx, y + 0.86, 0.2, 0.05);
    roundRect(context, cx - 0.035, y + 0.38, 0.07, 0.5, 0.03, COLORS.trunk);
    const big = level === 4 ? 1.22 : 1;
    const turn = level === 3 ? Math.sin(time * 1.2) * 0.05 : 0;
    const blink = level >= 3 && (time + x) % 4 < 0.15;
    const body = ["#e8c86a", "#b07a52", "#a0683f", "#8a5530"][level - 1];
    const belly = ["#f5e2a0", "#f0d9b5", "#f0d9b5", "#e8c99a"][level - 1];
    const by = y + 0.38;
    // Skrzydła na poprzeczce.
    roundRect(context, cx - 0.32 * big, by - 0.04, 0.64 * big, 0.07, 0.03, COLORS.trunk, LINE * 0.8);
    ell(context, cx - 0.22 * big, by + 0.02, 0.1 * big, 0.14 * big, shade(body, -0.1), LINE, 0.5);
    ell(context, cx + 0.22 * big, by + 0.02, 0.1 * big, 0.14 * big, shade(body, -0.1), LINE, -0.5);
    ell(context, cx, by, 0.2 * big, 0.24 * big, body);
    ell(context, cx, by + 0.06 * big, 0.12 * big, 0.14 * big, belly, 0);
    if (level === 1) {
      // Słomiane źdźbła i kapelusz.
      for (const dx of [-0.08, 0, 0.08])
        stroke(
          context,
          [
            [cx + dx, by + 0.2],
            [cx + dx * 1.5, by + 0.3],
          ],
          "#d9b04a",
          0.02,
        );
    }
    const hx = cx + turn;
    const hy = by - 0.26 * big;
    ell(context, hx, hy, 0.19 * big, 0.16 * big, body);
    if (level >= 2) {
      // Uszka (pióra) — Puchacz ma duże.
      for (const side of [-1, 1])
        poly(
          context,
          [
            [hx + side * 0.1 * big, hy - 0.1 * big],
            [hx + side * (level === 4 ? 0.2 : 0.15) * big, hy - (level === 4 ? 0.28 : 0.2) * big],
            [hx + side * 0.17 * big, hy - 0.05 * big],
          ],
          body,
          LINE * 0.8,
        );
    }
    ell(context, hx - 0.075 * big, hy + 0.01, 0.07 * big, 0.07 * big, belly, 0);
    ell(context, hx + 0.075 * big, hy + 0.01, 0.07 * big, 0.07 * big, belly, 0);
    if (level === 1) {
      // Guziki zamiast oczu i słomkowy kapelusz.
      ell(context, hx - 0.07, hy, 0.03, 0.03, INK, 0);
      ell(context, hx + 0.07, hy, 0.03, 0.03, INK, 0);
      ell(context, hx, hy - 0.13, 0.25, 0.05, "#e0b84a", LINE * 0.8);
      context.beginPath();
      context.ellipse(hx, hy - 0.14, 0.13, 0.11, 0, Math.PI, TAU);
      context.closePath();
      fillStroke(context, "#e0b84a", LINE * 0.8);
      roundRect(context, hx - 0.13, hy - 0.19, 0.26, 0.04, 0.02, "#e8465a", 0);
    } else {
      eye(context, hx - 0.075 * big, hy + 0.005, 0.055 * big, blink);
      eye(context, hx + 0.075 * big, hy + 0.005, 0.055 * big, blink);
      if (level === 4) {
        // Pomarańczowe tęczówki Puchacza.
        context.globalAlpha = blink ? 0 : 0.55;
        ell(context, hx - 0.075 * big, hy + 0.015, 0.035 * big, 0.035 * big, "#f59e3b", 0);
        ell(context, hx + 0.075 * big, hy + 0.015, 0.035 * big, 0.035 * big, "#f59e3b", 0);
        context.globalAlpha = 1;
      }
    }
    beak(context, hx, hy + 0.06 * big, 0.03 * big);
  }
}

// ---------- Budynki ----------

// Dachówki-łuski w rzędach, przycięte do kształtu dachu `points`.
function shingles(context, points, color, rows, top, bottom) {
  context.save();
  context.beginPath();
  points.forEach(([px, py], index) => (index ? context.lineTo(px, py) : context.moveTo(px, py)));
  context.closePath();
  context.clip();
  context.strokeStyle = shade(color, -0.18);
  context.lineWidth = 0.03;
  const minX = Math.min(...points.map(([px]) => px));
  const maxX = Math.max(...points.map(([px]) => px));
  for (let row = 0; row < rows; row += 1) {
    const yy = top + ((bottom - top) * (row + 1)) / (rows + 0.3);
    const offset = row % 2 ? 0.18 : 0;
    context.beginPath();
    for (let xx = minX - 0.4 + offset; xx < maxX + 0.4; xx += 0.36) {
      context.moveTo(xx + 0.36, yy);
      context.arc(xx + 0.18, yy, 0.18, 0, Math.PI);
    }
    context.stroke();
  }
  context.restore();
}

// Okno z czterema szybkami (opcjonalnie okiennice i skrzynka z kwiatkami).
function window4(context, x, y, w, h, { box = true, shutters = true } = {}) {
  if (shutters) {
    roundRect(context, x - w * 0.38, y, w * 0.34, h, 0.04, "#7cc96a", LINE * 0.9);
    roundRect(context, x + w * 1.04, y, w * 0.34, h, 0.04, "#7cc96a", LINE * 0.9);
  }
  roundRect(context, x, y, w, h, 0.08, "#9fd8ef", LINE);
  shine(context, x + w * 0.3, y + h * 0.3, w * 0.12, h * 0.25, 0.5, 0.6);
  stroke(
    context,
    [
      [x + w / 2, y + 0.02],
      [x + w / 2, y + h - 0.02],
    ],
    COLORS.white,
    0.05,
  );
  stroke(
    context,
    [
      [x + 0.02, y + h / 2],
      [x + w - 0.02, y + h / 2],
    ],
    COLORS.white,
    0.05,
  );
  roundRect(context, x, y, w, h, 0.08, null, LINE);
  if (box) {
    // Skrzynka z kwiatkami pod oknem.
    roundRect(context, x - 0.06, y + h - 0.02, w + 0.12, 0.14, 0.04, COLORS.woodDark, LINE * 0.9);
    for (let index = 0; index < 4; index += 1) {
      const fx = x + (w * (index + 0.5)) / 4;
      leaf(context, fx, y + h, 0.1, 0.04, index % 2 ? 0.5 : -0.5, "#5cb85f", { vein: false, lw: LINE * 0.6 });
      ell(context, fx, y + h - 0.06, 0.04, 0.04, ["#ff9fb2", "#f4c542", "#ffffff", "#e8465a"][index], LINE * 0.6);
    }
  }
}

// Dom na farmie według poziomu ulepszenia „Dom” (komin, dach z kolorem z Gniazdka, strych, kuchnia, oranżeria), zimą ze
// śniegiem.
function drawHouse(context, building, state) {
  const { x, y, w, h } = building;
  const level = state.levels.dom || 0;
  const wallTop = y + 1.55;
  const wallBottom = y + h - 0.05;
  const left = x + 0.3;
  const right = x + w - 0.3;
  shadow(context, x + w / 2, wallBottom, w / 2 - 0.1, 0.12, 0.2);
  // Komin z dymkiem.
  roundRect(context, x + w - 1.35, y + 0.35, 0.36, 0.9, 0.05, "#c96b5a", LINE);
  roundRect(context, x + w - 1.42, y + 0.28, 0.5, 0.14, 0.04, "#b65a4a", LINE);
  // Zimą — śnieg na kominie.
  if (look.snow) roundRect(context, x + w - 1.45, y + 0.2, 0.56, 0.13, 0.065, "#ffffff", LINE);
  for (const [dx, dy, r] of [
    [0.0, -0.05, 0.12],
    [0.15, -0.25, 0.15],
    [0.05, -0.48, 0.12],
  ])
    ell(context, x + w - 1.17 + dx, y + 0.22 + dy, r, r * 0.85, "rgba(255, 255, 255, 0.85)", LINE * 0.6);
  // Ściany z desek i kamienny cokół.
  roundRect(context, left, wallTop, right - left, wallBottom - wallTop, 0.08, COLORS.wall);
  context.strokeStyle = COLORS.wallLine;
  context.lineWidth = 0.025;
  context.beginPath();
  for (let yy = wallTop + 0.32; yy < wallBottom - 0.3; yy += 0.32) {
    context.moveTo(left + 0.05, yy);
    context.lineTo(right - 0.05, yy);
  }
  context.stroke();
  roundRect(context, left - 0.04, wallBottom - 0.28, right - left + 0.08, 0.3, 0.08, COLORS.stone);
  for (let xx = left + 0.2; xx < right - 0.1; xx += 0.42)
    stroke(
      context,
      [
        [xx, wallBottom - 0.26],
        [xx, wallBottom - 0.02],
      ],
      COLORS.stoneDark,
      0.025,
    );
  // Dach z dachówkami (łuski), okrągłe sowie okienko w szczycie.
  const roof = [
    [x - 0.12, y + 1.72],
    [x + w / 2, y + 0.12],
    [x + w + 0.12, y + 1.72],
  ];
  const colors = roofOf(state);
  poly(context, roof, colors.roof, LINE * 1.2);
  if (colors.spots) decorArt.mushroomSpots(context, roof);
  else shingles(context, roof, colors.roof, 4, y + 0.12, y + 1.72);
  // Zimą — czapa śniegu na dachu (okienko strychu wygląda spod śniegu) i sople pod okapem.
  roofSnowCap(context, roof, { depth: 0.66 });
  roundRect(context, x - 0.16, y + 1.62, w + 0.32, 0.16, 0.08, colors.roofDark, LINE);
  icicles(context, x + 0.1, x + w - 0.1, y + 1.76, 7);
  ell(context, x + w / 2, y + 1.05, 0.3, 0.3, COLORS.wall, LINE);
  ell(context, x + w / 2, y + 1.05, 0.21, 0.21, "#9fd8ef", LINE * 0.8);
  // Sowia buzia w okienku (Wujek Roman zostawił dla Sówki sowią lampkę).
  ell(context, x + w / 2 - 0.08, y + 1.03, 0.06, 0.06, COLORS.white, LINE * 0.6);
  ell(context, x + w / 2 + 0.08, y + 1.03, 0.06, 0.06, COLORS.white, LINE * 0.6);
  ell(context, x + w / 2 - 0.08, y + 1.04, 0.028, 0.028, INK, 0);
  ell(context, x + w / 2 + 0.08, y + 1.04, 0.028, 0.028, INK, 0);
  beak(context, x + w / 2, y + 1.1, 0.03);
  if (level >= 3) {
    // Strych-sypialnia: okno dachowe.
    poly(
      context,
      [
        [x + 0.9, y + 1.25],
        [x + 1.2, y + 0.85],
        [x + 1.5, y + 1.25],
      ],
      colors.roofDark,
    );
    roofSnowCap(
      context,
      [
        [x + 0.9, y + 1.25],
        [x + 1.2, y + 0.85],
        [x + 1.5, y + 1.25],
      ],
      { depth: 0.5, waves: 3 },
    );
    roundRect(context, x + 1.02, y + 1.08, 0.36, 0.26, 0.05, "#9fd8ef", LINE * 0.8);
  }
  if (state.levels.antena) {
    // Antena (prognoza na 3 dni — ulepszenie „Antena” w Stolarni).
    stroke(
      context,
      [
        [x + w - 1.9, y + 0.78],
        [x + w - 1.9, y + 0.05],
      ],
      INK,
      0.05,
    );
    for (const [dy, half] of [
      [0.12, 0.28],
      [0.3, 0.2],
    ])
      stroke(
        context,
        [
          [x + w - 1.9 - half, y + dy],
          [x + w - 1.9 + half, y + dy],
        ],
        INK,
        0.04,
      );
  }
  // Okna i drzwi (drzwi na kafelku `door`).
  const [doorX, doorY] = building.door;
  window4(context, left + 0.35, wallTop + 0.38, 0.62, 0.62);
  window4(context, right - 0.97, wallTop + 0.38, 0.62, 0.62, { box: level < 4 });
  if (level >= 4) {
    // Oranżeria: przeszklony wykusz z roślinami.
    roundRect(context, right - 1.12, wallTop + 0.2, 0.92, 1.3, 0.12, COLORS.glass, LINE);
    for (const dx of [0.3, 0.6])
      stroke(
        context,
        [
          [right - 1.12 + dx, wallTop + 0.24],
          [right - 1.12 + dx, wallTop + 1.46],
        ],
        COLORS.white,
        0.04,
      );
    cloud(
      context,
      [
        [right - 0.9, wallTop + 1.25, 0.15],
        [right - 0.6, wallTop + 1.15, 0.18],
        [right - 0.38, wallTop + 1.28, 0.13],
      ],
      "#5cb85f",
      LINE * 0.7,
    );
    shine(context, right - 0.95, wallTop + 0.5, 0.06, 0.2, 0.3, 0.6);
  }
  if (level >= 2) {
    // Kuchnia: doniczki z ziołami przy drzwiach.
    for (const [dx, color] of [
      [-0.45, "#5cb85f"],
      [1.12, "#7cc96a"],
    ]) {
      roundRect(context, doorX + dx, doorY + 0.62, 0.3, 0.3, 0.06, "#e57a5c", LINE * 0.9);
      cloud(
        context,
        [
          [doorX + dx + 0.08, doorY + 0.56, 0.09],
          [doorX + dx + 0.22, doorY + 0.56, 0.09],
          [doorX + dx + 0.15, doorY + 0.48, 0.1],
        ],
        color,
        LINE * 0.7,
      );
    }
  }
  ell(context, doorX + 0.5, doorY + 0.97, 0.42, 0.08, COLORS.stoneDark, LINE * 0.8);
  context.beginPath();
  context.moveTo(doorX + 0.2, doorY + 0.95);
  context.lineTo(doorX + 0.2, doorY + 0.3);
  context.arc(doorX + 0.5, doorY + 0.3, 0.3, Math.PI, TAU);
  context.lineTo(doorX + 0.8, doorY + 0.95);
  context.closePath();
  fillStroke(context, COLORS.woodDark, LINE);
  for (const dx of [0.36, 0.5, 0.64])
    stroke(
      context,
      [
        [doorX + dx, doorY + 0.18],
        [doorX + dx, doorY + 0.92],
      ],
      shade(COLORS.woodDark, -0.18),
      0.02,
    );
  ell(context, doorX + 0.5, doorY + 0.3, 0.1, 0.1, "#9fd8ef", LINE * 0.7);
  ell(context, doorX + 0.68, doorY + 0.62, 0.04, 0.04, COLORS.gold, LINE * 0.6);
  // Latarenka przy drzwiach.
  roundRect(context, doorX + 0.88, doorY + 0.05, 0.16, 0.22, 0.05, "#fff3a8", LINE * 0.8);
  roundRect(context, doorX + 0.86, doorY + 0.0, 0.2, 0.06, 0.03, INK, 0);
  // Etap 3 (P4b-2b): girlanda dzwoneczków kózek pod okapem (rośnie z każdym dzwoneczkiem).
  decorArt.bellGarland(
    context,
    x + w / 2,
    y + 1.8,
    goatBells(state).map((bell) => bell.color),
  );
}

// Szklarnia na farmie: przed naprawą zbite szyby i bluszcz, potem rośliny za szybą; rama z Gniazdka, od poziomu 3
// wiatrowskaz.
function drawGreenhouse(context, building, state) {
  const { x, y, w, h } = building;
  const level = state.levels.szklarnia || 0;
  const ruined = level < 1;
  const glass = ruined ? "#cfdcd6" : COLORS.glass;
  // Rama szklarni z Gniazdka (F12).
  const frame = ruined ? "#b8b0a4" : decorArt.FRAME_COLORS[state?.decor?.rama] || COLORS.white;
  const left = x + 0.15;
  const right = x + w - 0.15;
  const baseY = y + h - 0.05;
  const eave = y + 1.35;
  shadow(context, x + w / 2, baseY, w / 2 - 0.1, 0.12, 0.2);
  // Ceglany murek u dołu.
  roundRect(context, left, baseY - 0.4, right - left, 0.42, 0.06, "#d9826b");
  context.strokeStyle = "#b9654f";
  context.lineWidth = 0.02;
  context.beginPath();
  context.moveTo(left + 0.05, baseY - 0.2);
  context.lineTo(right - 0.05, baseY - 0.2);
  for (let xx = left + 0.3; xx < right; xx += 0.5) {
    context.moveTo(xx, baseY - 0.38);
    context.lineTo(xx, baseY - 0.2);
    context.moveTo(xx + 0.25, baseY - 0.2);
    context.lineTo(xx + 0.25, baseY - 0.02);
  }
  context.stroke();
  // Szklane ściany i łukowy dach.
  const body = () => {
    context.beginPath();
    context.moveTo(left, baseY - 0.4);
    context.lineTo(left, eave);
    context.bezierCurveTo(left, y + 0.1, right, y + 0.1, right, eave);
    context.lineTo(right, baseY - 0.4);
    context.closePath();
  };
  body();
  fillStroke(context, glass, LINE * 1.2);
  context.save();
  body();
  context.clip();
  if (!ruined) {
    // Rośliny w środku (widać przez szybę).
    cloud(
      context,
      [
        [left + 0.7, baseY - 0.55, 0.28],
        [left + 1.4, baseY - 0.62, 0.32],
        [left + 2.1, baseY - 0.55, 0.26],
        [right - 1.5, baseY - 0.58, 0.3],
        [right - 0.7, baseY - 0.6, 0.3],
      ],
      "#7cc96a",
      0,
    );
    for (const [dx, color] of [
      [0.8, "#e8465a"],
      [1.55, "#f4c542"],
      [3.9, "#ff9fb2"],
      [4.6, "#f08a24"],
    ])
      ell(context, left + dx, baseY - 0.75, 0.06, 0.06, color, LINE * 0.5);
  } else {
    // Kurz i pajęczyna.
    context.fillStyle = "rgba(160, 150, 130, 0.25)";
    context.fillRect(left, baseY - 1.2, right - left, 0.9);
  }
  // Szprosy: pionowe co kafelek i łuki dachu.
  context.strokeStyle = frame;
  context.lineWidth = 0.06;
  context.beginPath();
  for (let column = 1; column < w; column += 1) {
    context.moveTo(x + column, baseY - 0.4);
    context.lineTo(x + column, y);
  }
  context.moveTo(left, eave);
  context.lineTo(right, eave);
  context.moveTo(left, y + 2.4);
  context.lineTo(right, y + 2.4);
  context.stroke();
  // Odblaski na szybach.
  for (let column = 0; column < w - 0.5; column += 2)
    stroke(
      context,
      [
        [x + column + 0.25, y + 2.2],
        [x + column + 0.6, y + 1.6],
      ],
      "rgba(255, 255, 255, 0.7)",
      0.06,
    );
  if (ruined) {
    // Zbite szyby (ciemne dziury z ostrymi brzegami).
    for (const [hx, hy, size] of [
      [x + 1.5, y + 1.9, 0.32],
      [x + 3.6, y + 0.9, 0.36],
      [x + 4.5, y + 2.7, 0.26],
    ])
      poly(
        context,
        [
          [hx - size, hy - size * 0.2],
          [hx - size * 0.3, hy - size * 0.8],
          [hx + size * 0.1, hy - size * 0.3],
          [hx + size * 0.7, hy - size * 0.7],
          [hx + size * 0.8, hy + size * 0.3],
          [hx + size * 0.1, hy + size * 0.6],
          [hx - size * 0.6, hy + size * 0.5],
        ],
        "#5f6f68",
        LINE * 0.8,
      );
  }
  context.restore();
  body();
  context.lineWidth = LINE * 1.2;
  context.strokeStyle = INK;
  context.stroke();
  if (ruined) {
    // Bluszcz pnący się po ścianie i deska „Do naprawy”.
    stroke(
      context,
      [
        [left + 0.1, baseY - 0.4],
        [left + 0.5, y + 2.0],
        [left + 0.3, y + 1.1],
      ],
      "#4f8a3c",
      0.04,
    );
    for (const [lx, ly, angle] of [
      [left + 0.25, baseY - 0.9, -0.8],
      [left + 0.42, y + 2.2, 0.7],
      [left + 0.38, y + 1.5, -0.6],
      [right - 0.3, baseY - 0.7, 0.8],
    ])
      leaf(context, lx, ly, 0.2, 0.09, angle, "#5cb85f", { vein: false });
    context.save();
    context.translate(x + 4.0, y + 2.75);
    context.rotate(-0.12);
    roundRect(context, -0.5, -0.17, 1.0, 0.34, 0.06, COLORS.wood);
    context.fillStyle = INK;
    context.font = "600 0.17px Fredoka, system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("Do naprawy", 0, 0.01);
    context.restore();
  }
  if (level >= 3) {
    // Wiatrowskaz z sówką na szczycie.
    stroke(
      context,
      [
        [x + w / 2, y + 0.4],
        [x + w / 2, y - 0.25],
      ],
      INK,
      0.04,
    );
    ell(context, x + w / 2, y - 0.32, 0.1, 0.11, COLORS.gold, LINE * 0.8);
    poly(
      context,
      [
        [x + w / 2 + 0.08, y - 0.3],
        [x + w / 2 + 0.3, y - 0.36],
        [x + w / 2 + 0.3, y - 0.24],
      ],
      COLORS.gold,
      LINE * 0.7,
    );
  }
  // Drzwi szklane.
  const [doorX, doorY] = building.door;
  ell(context, doorX + 0.5, doorY + 0.97, 0.4, 0.07, COLORS.stoneDark, LINE * 0.8);
  context.save();
  if (ruined) {
    context.translate(doorX + 0.5, doorY + 0.95);
    context.rotate(0.06);
    context.translate(-doorX - 0.5, -doorY - 0.95);
  }
  roundRect(context, doorX + 0.18, doorY + 0.02, 0.64, 0.93, 0.08, ruined ? "#a9b8b0" : "#bfe9f7", LINE);
  stroke(
    context,
    [
      [doorX + 0.5, doorY + 0.05],
      [doorX + 0.5, doorY + 0.92],
    ],
    frame,
    0.05,
  );
  ell(context, doorX + 0.7, doorY + 0.55, 0.035, 0.035, COLORS.gold, LINE * 0.5);
  context.restore();
}

/** Budynek: dom (rośnie z poziomem: antena, zioła kuchni, okno strychu, oranżeria) albo szklarnia (ruina / naprawiona). */
export function drawBuilding(context, building, state) {
  const { x, y, w } = building;
  if (building.id === "dom") {
    // Zimą śnieg na dachu rysuje drawHouse (roofSnowCap — pod okienkiem strychu).
    drawHouse(context, building, state);
  } else {
    drawGreenhouse(context, building, state);
    // Zimą — śnieg na łukowym dachu szklarni (punkty krzywej z drawGreenhouse).
    const left = x + 0.15;
    const right = x + w - 0.15;
    const eave = y + 1.35;
    const points = [];
    for (let step = 0; step <= 12; step += 1) {
      const t = step / 12;
      const u = 1 - t;
      points.push([
        u * u * u * left + 3 * u * u * t * left + 3 * u * t * t * right + t * t * t * right,
        u * u * u * eave + 3 * u * u * t * (y + 0.1) + 3 * u * t * t * (y + 0.1) + t * t * t * eave,
      ]);
    }
    roofSnow(context, points, 0.14);
  }
}

// ---------- Obiekty jednego kafelka ----------

/** Obiekt: studnia, skrzynka na listy (chorągiewka w górę — nowy list), skrzynka sprzedaży, kompostownik, beczka,
 * drogowskaz do miasteczka, kózka-pomocnica w pozie `pose` (render/art/pose.js). */
export function drawObject(context, object, { mail = false, decor = {}, levels = {}, pose = STILL } = {}) {
  const { x, y } = object;
  const cx = x + 0.5;
  // Skrzynka na listy z Gniazdka (F12): sówka albo inny kolor.
  if (object.kind === "mailbox" && decor?.skrzynka === "skrzynka:sowa") {
    decorArt.owlMailbox(context, cx, y, mail);
    return;
  }
  if (object.kind === "well") {
    shadow(context, cx, y + 0.92, 0.44, 0.08);
    // Daszek na dwóch słupkach, korbka i wiaderko.
    for (const dx of [-0.36, 0.28]) roundRect(context, cx + dx, y - 0.05, 0.08, 0.72, 0.03, COLORS.trunk);
    stroke(
      context,
      [
        [cx - 0.34, y + 0.12],
        [cx + 0.34, y + 0.12],
      ],
      INK,
      0.06,
    );
    stroke(
      context,
      [
        [cx - 0.34, y + 0.12],
        [cx + 0.34, y + 0.12],
      ],
      COLORS.woodDark,
      0.035,
    );
    stroke(
      context,
      [
        [cx + 0.05, y + 0.12],
        [cx + 0.05, y + 0.34],
      ],
      "#c9a47e",
      0.02,
    );
    roundRect(context, cx - 0.04, y + 0.32, 0.18, 0.15, 0.03, "#c9c3d3", LINE * 0.8);
    const roof = [
      [cx - 0.5, y + 0.04],
      [cx, y - 0.36],
      [cx + 0.5, y + 0.04],
    ];
    poly(context, roof, COLORS.roof);
    shingles(context, roof, COLORS.roof, 2, y - 0.36, y + 0.04);
    poly(context, roof, null);
    // Kamienna cembrowina z wodą.
    roundRect(context, cx - 0.4, y + 0.55, 0.8, 0.36, 0.08, COLORS.stone);
    for (const [sx, sy] of [
      [-0.25, 0.68],
      [0.05, 0.66],
      [0.28, 0.75],
      [-0.1, 0.8],
    ])
      ell(context, cx + sx, y + sy, 0.1, 0.05, "#d8d3e0", LINE * 0.5);
    ell(context, cx, y + 0.56, 0.4, 0.12, "#b8b0c4");
    ell(context, cx, y + 0.57, 0.3, 0.07, COLORS.water, LINE * 0.6);
    shine(context, cx - 0.1, y + 0.56, 0.08, 0.02, 0, 0.7);
    return;
  }
  if (object.kind === "mailbox") {
    shadow(context, cx, y + 0.92, 0.2, 0.05);
    roundRect(context, cx - 0.04, y + 0.45, 0.08, 0.48, 0.03, COLORS.trunk);
    context.beginPath();
    context.moveTo(cx - 0.3, y + 0.52);
    context.lineTo(cx - 0.3, y + 0.32);
    context.arc(cx, y + 0.32, 0.3, Math.PI, TAU);
    context.lineTo(cx + 0.3, y + 0.52);
    context.closePath();
    const box = decorArt.MAILBOX_COLORS[decor?.skrzynka] || "#4d9de0";
    fillStroke(context, box);
    ell(context, cx - 0.3, y + 0.38, 0.06, 0.14, shade(box, -0.15), LINE * 0.8);
    // Serduszko na boku.
    context.beginPath();
    context.moveTo(cx + 0.02, y + 0.46);
    context.bezierCurveTo(cx - 0.1, y + 0.38, cx - 0.06, y + 0.28, cx + 0.02, y + 0.33);
    context.bezierCurveTo(cx + 0.1, y + 0.28, cx + 0.14, y + 0.38, cx + 0.02, y + 0.46);
    fillStroke(context, "#ff9fb2", LINE * 0.6);
    shine(context, cx - 0.12, y + 0.18, 0.08, 0.03, -0.3, 0.6);
    // Chorągiewka: w górę (czerwona) — jest list; w dół (szara) — pusto.
    if (mail) {
      roundRect(context, cx + 0.3, y - 0.12, 0.05, 0.44, 0.02, INK, 0);
      poly(
        context,
        [
          [cx + 0.33, y - 0.12],
          [cx + 0.55, y - 0.04],
          [cx + 0.33, y + 0.04],
        ],
        "#e8465a",
        LINE * 0.8,
      );
    } else {
      roundRect(context, cx + 0.3, y + 0.28, 0.24, 0.05, 0.02, "#a29bb0", LINE * 0.6);
    }
    return;
  }
  if (object.kind === "shipbox") {
    shadow(context, cx, y + 0.92, 0.42, 0.07);
    roundRect(context, x + 0.1, y + 0.38, 0.8, 0.52, 0.06, COLORS.wood);
    for (const yy of [0.55, 0.72])
      stroke(
        context,
        [
          [x + 0.14, y + yy],
          [x + 0.86, y + yy],
        ],
        COLORS.woodDark,
        0.025,
      );
    // Uchylone wieko i krążek Dziupaka.
    poly(
      context,
      [
        [x + 0.06, y + 0.4],
        [x + 0.94, y + 0.4],
        [x + 0.88, y + 0.22],
        [x + 0.12, y + 0.22],
      ],
      COLORS.woodDark,
    );
    ell(context, cx, y + 0.64, 0.13, 0.13, "#c98d5a");
    ell(context, cx, y + 0.64, 0.05, 0.06, "#6b4229", 0);
    shine(context, cx - 0.05, y + 0.58, 0.03, 0.02);
    return;
  }
  if (object.kind === "wagon") {
    // Wózek dostawczy Bartka (nagroda za 10 kwiatków, etap 3 P4b-2): drewniana skrzynia na dwóch kołach z dyszlem,
    // z przodu wyrzeźbiona sowia buzia, na pace kapusta i dynia.
    shadow(context, cx, y + 0.93, 0.46, 0.07);
    stroke(
      context,
      [
        [x + 0.88, y + 0.56],
        [x + 0.99, y + 0.36],
      ],
      COLORS.trunk,
      0.06,
    );
    ell(context, x + 0.32, y + 0.3, 0.13, 0.1, "#7cc96a", LINE * 0.8);
    ell(context, x + 0.6, y + 0.3, 0.14, 0.11, "#f08a24", LINE * 0.8);
    stroke(
      context,
      [
        [x + 0.6, y + 0.2],
        [x + 0.62, y + 0.15],
      ],
      "#5c8f3a",
      0.04,
    );
    roundRect(context, x + 0.06, y + 0.36, 0.84, 0.36, 0.05, COLORS.wood);
    for (const yy of [0.48, 0.6])
      stroke(
        context,
        [
          [x + 0.1, y + yy],
          [x + 0.86, y + yy],
        ],
        COLORS.woodDark,
        0.022,
      );
    // Sowia buzia wyrzeźbiona w desce: krążek, oczka i dziobek.
    ell(context, cx - 0.02, y + 0.54, 0.13, 0.12, COLORS.woodDark, LINE * 0.8);
    for (const side of [-1, 1]) ell(context, cx - 0.02 + side * 0.055, y + 0.52, 0.04, 0.04, "#f6dca8", LINE * 0.5);
    poly(
      context,
      [
        [cx - 0.05, y + 0.58],
        [cx + 0.01, y + 0.58],
        [cx - 0.02, y + 0.63],
      ],
      "#f59e3b",
      LINE * 0.5,
    );
    for (const wx of [0.24, 0.72]) {
      ell(context, x + wx, y + 0.78, 0.13, 0.13, COLORS.trunk);
      ell(context, x + wx, y + 0.78, 0.04, 0.04, COLORS.woodDark, LINE * 0.5);
    }
    shine(context, x + 0.2, y + 0.42, 0.06, 0.02);
    return;
  }
  if (object.kind === "helperGoat") {
    // Kózka-pomocnica od Klementyny (nagroda za 10 kwiatków, P4b-2): mała biała kózka w zielonej chustce, bez
    // fartucha (inna niż Klementyna i kózka-górniczka z kopalni), obok wiklinowy koszyk z plonami. Rusza się
    // (`pose`) — rysuje ją co klatkę render/world.js.
    const gx = x + 0.38 + pose.step * 0.5;
    const ground = y + 0.92;
    const feet = ground - pose.hop;
    const s = 0.42;
    shadow(context, gx, ground, s * 0.6, s * 0.12);
    for (const side of [-1, 1])
      roundRect(
        context,
        gx + side * s * 0.25 - s * 0.07,
        feet - s * 0.4,
        s * 0.14,
        s * 0.4,
        s * 0.05,
        "#eadcc6",
        LINE * 0.7,
      );
    withBreath(context, gx, feet, pose, () => {
      ell(context, gx, feet - s * 0.62, s * 0.5, s * 0.42, "#fffaf2");
      if (pose.wave) goatHoof(context, gx + s * 0.42, feet - s * 0.78, s, pose);
      withTilt(context, gx, feet - s * 1.0, pose, () =>
        goatHead(context, gx, feet - s * 1.42, s * 0.48, pose.blink, { hair: "tuft" }),
      );
      poly(
        context,
        [
          [gx - s * 0.32, feet - s * 1.0],
          [gx + s * 0.32, feet - s * 1.0],
          [gx, feet - s * 0.74],
        ],
        "#4fbf72",
        LINE * 0.7,
      );
      ell(context, gx + s * 0.3, feet - s * 1.0, s * 0.08, s * 0.06, "#4fbf72", LINE * 0.6);
    });
    // Koszyk: kapusta, marchewka i pomidor.
    ell(context, x + 0.72, y + 0.62, 0.07, 0.06, "#7cc96a", LINE * 0.6);
    ell(context, x + 0.86, y + 0.63, 0.06, 0.055, "#e8465a", LINE * 0.6);
    poly(
      context,
      [
        [x + 0.77, y + 0.5],
        [x + 0.81, y + 0.5],
        [x + 0.79, y + 0.66],
      ],
      "#f08a24",
      LINE * 0.6,
    );
    roundRect(context, x + 0.64, y + 0.64, 0.3, 0.24, 0.06, COLORS.wood, LINE * 0.8);
    stroke(
      context,
      [
        [x + 0.67, y + 0.76],
        [x + 0.91, y + 0.76],
      ],
      COLORS.woodDark,
      0.02,
    );
    return;
  }
  if (object.kind === "composter") {
    shadow(context, cx, y + 0.92, 0.4, 0.07);
    // Zielone resztki wystające górą.
    cloud(
      context,
      [
        [x + 0.3, y + 0.32, 0.12],
        [x + 0.55, y + 0.28, 0.13],
        [x + 0.72, y + 0.34, 0.1],
      ],
      "#7cc96a",
      LINE * 0.8,
    );
    ell(context, x + 0.45, y + 0.25, 0.05, 0.04, "#f08a24", LINE * 0.5);
    for (let index = 0; index < 4; index += 1)
      roundRect(
        context,
        x + 0.12,
        y + 0.36 + index * 0.13,
        0.76,
        0.11,
        0.04,
        index % 2 ? COLORS.wood : shade(COLORS.wood, -0.08),
        LINE * 0.8,
      );
    for (const dx of [0.12, 0.8]) roundRect(context, x + dx, y + 0.3, 0.08, 0.62, 0.03, COLORS.trunk, LINE * 0.8);
    return;
  }
  if (object.kind === "barrel") {
    shadow(context, cx, y + 0.92, 0.32, 0.06);
    context.beginPath();
    context.moveTo(cx - 0.26, y + 0.25);
    context.quadraticCurveTo(cx - 0.36, y + 0.58, cx - 0.26, y + 0.9);
    context.lineTo(cx + 0.26, y + 0.9);
    context.quadraticCurveTo(cx + 0.36, y + 0.58, cx + 0.26, y + 0.25);
    context.closePath();
    fillStroke(context, COLORS.woodDark);
    for (const yy of [0.38, 0.78])
      stroke(
        context,
        [
          [cx - 0.31, y + yy],
          [cx + 0.31, y + yy],
        ],
        "#7d7590",
        0.05,
      );
    ell(context, cx, y + 0.25, 0.26, 0.08, COLORS.wood);
    ell(context, cx, y + 0.26, 0.2, 0.05, COLORS.water, 0);
    shine(context, cx - 0.06, y + 0.25, 0.06, 0.015, 0, 0.8);
    return;
  }
  if (object.kind === "expandSign") {
    // Tabliczka „Powiększ” (Analiza 12, R1): deska na paliku z zielonym plusem i strzałkami w prawo i w górę (tak
    // rośnie pole).
    shadow(context, cx, y + 0.94, 0.22, 0.05);
    roundRect(context, cx - 0.05, y + 0.4, 0.1, 0.54, 0.03, COLORS.trunk);
    roundRect(context, x + 0.08, y + 0.1, 0.84, 0.44, 0.08, COLORS.wood);
    stroke(
      context,
      [
        [x + 0.14, y + 0.47],
        [x + 0.86, y + 0.47],
      ],
      shade(COLORS.wood, -0.12),
      0.025,
    );
    ell(context, x + 0.3, y + 0.31, 0.13, 0.13, "#7cc96a", LINE * 0.8);
    roundRect(context, x + 0.24, y + 0.29, 0.12, 0.04, 0.015, COLORS.white, 0);
    roundRect(context, x + 0.28, y + 0.25, 0.04, 0.12, 0.015, COLORS.white, 0);
    // Strzałka w prawo i strzałka w górę.
    stroke(
      context,
      [
        [x + 0.5, y + 0.36],
        [x + 0.76, y + 0.36],
      ],
      COLORS.woodDark,
      0.045,
    );
    poly(
      context,
      [
        [x + 0.74, y + 0.29],
        [x + 0.84, y + 0.36],
        [x + 0.74, y + 0.43],
      ],
      COLORS.woodDark,
      0,
    );
    stroke(
      context,
      [
        [x + 0.56, y + 0.36],
        [x + 0.56, y + 0.21],
      ],
      COLORS.woodDark,
      0.045,
    );
    poly(
      context,
      [
        [x + 0.49, y + 0.23],
        [x + 0.56, y + 0.14],
        [x + 0.63, y + 0.23],
      ],
      COLORS.woodDark,
      0,
    );
    shine(context, x + 0.24, y + 0.24, 0.04, 0.02, -0.5, 0.8);
    return;
  }
  if (object.kind === "penSign") {
    // Tabliczka Zagrody (etap 4, Z2): deska z płotkiem; przed budową — z zielonym plusem („Tu będzie zagroda”),
    // potem z różowym serduszkiem.
    const built = (Number(levels?.zagroda) || 0) >= 1;
    shadow(context, cx, y + 0.94, 0.22, 0.05);
    roundRect(context, cx - 0.05, y + 0.4, 0.1, 0.54, 0.03, COLORS.trunk);
    roundRect(context, x + 0.08, y + 0.1, 0.84, 0.44, 0.08, COLORS.wood);
    for (const dx of [0.2, 0.32, 0.44]) penPicket(context, x + dx, y + 0.46, 0.26);
    stroke(
      context,
      [
        [x + 0.14, y + 0.37],
        [x + 0.5, y + 0.37],
      ],
      PEN_LOOK.rail,
      0.03,
    );
    if (built) heart(context, x + 0.7, y + 0.31, 0.11, "#ff8fab", LINE * 0.8);
    else {
      ell(context, x + 0.7, y + 0.31, 0.13, 0.13, "#7cc96a", LINE * 0.8);
      roundRect(context, x + 0.64, y + 0.29, 0.12, 0.04, 0.015, COLORS.white, 0);
      roundRect(context, x + 0.68, y + 0.25, 0.04, 0.12, 0.015, COLORS.white, 0);
    }
    shine(context, x + 0.18, y + 0.18, 0.05, 0.02, -0.5, 0.8);
    return;
  }
  if (object.kind === "trough") {
    // Korytko Zagrody (poziom 2): drewniane, z wodą i błyskiem; długość — `w` kafelków.
    const w = object.w || 1;
    shadow(context, x + w / 2, y + 0.9, w * 0.48, 0.07);
    for (const lx of [0.18, w - 0.26])
      roundRect(context, x + lx, y + 0.6, 0.08, 0.3, 0.03, COLORS.woodDark, LINE * 0.7);
    context.beginPath();
    context.moveTo(x + 0.08, y + 0.4);
    context.lineTo(x + w - 0.08, y + 0.4);
    context.lineTo(x + w - 0.2, y + 0.78);
    context.lineTo(x + 0.2, y + 0.78);
    context.closePath();
    fillStroke(context, COLORS.wood);
    stroke(
      context,
      [
        [x + 0.16, y + 0.6],
        [x + w - 0.16, y + 0.6],
      ],
      shade(COLORS.wood, -0.15),
      0.025,
    );
    ell(context, x + w / 2, y + 0.42, w / 2 - 0.12, 0.08, COLORS.water, LINE * 0.7);
    shine(context, x + w * 0.3, y + 0.41, 0.16, 0.025, 0, 0.8);
    return;
  }
  if (object.kind === "townSign") {
    shadow(context, cx, y + 0.94, 0.2, 0.05);
    roundRect(context, cx - 0.05, y + 0.1, 0.1, 0.84, 0.03, COLORS.trunk);
    // Strzałka „do miasteczka” z domkiem i sówką.
    poly(
      context,
      [
        [x - 0.02, y + 0.12],
        [x + 0.78, y + 0.12],
        [x + 0.98, y + 0.31],
        [x + 0.78, y + 0.5],
        [x - 0.02, y + 0.5],
      ],
      COLORS.wood,
    );
    poly(
      context,
      [
        [x + 0.12, y + 0.36],
        [x + 0.12, y + 0.26],
        [x + 0.22, y + 0.18],
        [x + 0.32, y + 0.26],
        [x + 0.32, y + 0.36],
      ],
      COLORS.roof,
      LINE * 0.7,
    );
    ell(context, x + 0.52, y + 0.31, 0.09, 0.1, "#b07a52", LINE * 0.7);
    ell(context, x + 0.49, y + 0.29, 0.025, 0.025, COLORS.white, 0);
    ell(context, x + 0.55, y + 0.29, 0.025, 0.025, COLORS.white, 0);
  }
}

/** Drzewo-ozdoba na kafelku (czasem z jabłuszkami albo kwiatkami — z ziarnem kafelka). */
export function drawTree(context, x, y) {
  const roll = hash(x, y, 41);
  const fruit = look.fruit ? (roll < 0.4 ? look.fruit[0] : roll < 0.6 ? look.fruit[1] : null) : null;
  roundTree(context, x + 0.5, y + 0.92, 1.05, look.tree, fruit);
}
