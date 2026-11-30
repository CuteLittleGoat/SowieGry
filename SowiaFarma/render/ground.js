// Sowia Farma — rysowanie podłoża, budynków i urządzeń farmy (Analiza 8, rozdz. 16.3; etap F2 — rysunki zastępcze
// w stylu Sowiego Świata: zaokrąglone kształty, kontur #3b2f4a; ostateczne grafiki — etap F3, najpierw obrazek do
// akceptacji właściciela). Rysujemy w jednostkach świata (1 = kafelek; kontekst z transformacją widoku) i tylko
// kafelki widoczne na ekranie (ok. 8 × 14 na telefonie) — to kilkadziesiąt prostokątów na klatkę. Stan grządki nie tylko
// kolorem (rozdz. 6.4): mokra ziemia jest ciemniejsza I ma kropelkę, śpiąca roślina ma „z”, gotowa — iskierki.
import { FENCE_VISITS } from "../data/upgrades.js";
import { tilesOf } from "../sim/areas.js";
import { isSleeping } from "../sim/actions.js";

export const PALETTE = Object.freeze({
  outline: "#3b2f4a",
  grass: "#a6dc86",
  grassDark: "#97d277",
  soil: "#c48a58",
  soilRow: "#ad7647",
  soilWet: "#80522f",
  soilWetRow: "#6b4426",
  path: "#ead6a8",
  pathDot: "#d9be86",
  forest: "#2e8b57",
  forestDark: "#22704a",
  trunk: "#8a5a3b",
  fence: "#c9a47e",
  fenceDark: "#a8835c",
  stone: "#c9c3d3",
  stoneDark: "#a29bb0",
  water: "#5cc8e8",
  wall: "#fff6e3",
  roof: "#e8465a",
  roofDark: "#c23a4b",
  glass: "#dff5fb",
  glassEdge: "#4d9de0",
  wood: "#c9a47e",
  white: "#ffffff",
  gold: "#f4c542",
});

const TAU = Math.PI * 2;

function roundRect(context, x, y, w, h, r) {
  context.beginPath();
  context.roundRect ? context.roundRect(x, y, w, h, r) : context.rect(x, y, w, h);
}

function outlined(context, fill, width = 0.05) {
  context.fillStyle = fill;
  context.fill();
  context.lineWidth = width;
  context.strokeStyle = PALETTE.outline;
  context.stroke();
}

/** Kropelka wody (mokra grządka, studnia). (x, y) — środek, `r` — promień. */
export function drop(context, x, y, r, color = PALETTE.water) {
  context.beginPath();
  context.moveTo(x, y - r * 1.6);
  context.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x, y + r);
  context.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.6);
  outlined(context, color, r * 0.25);
}

/** Iskierka (gotowa roślina, prezent). */
export function sparkle(context, x, y, r, color = PALETTE.gold) {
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

function tree(context, x, y, scale = 1, dark = false) {
  context.fillStyle = PALETTE.trunk;
  context.fillRect(x - 0.08 * scale, y - 0.1 * scale, 0.16 * scale, 0.42 * scale);
  context.beginPath();
  context.arc(x, y - 0.3 * scale, 0.42 * scale, 0, TAU);
  context.arc(x - 0.25 * scale, y - 0.1 * scale, 0.26 * scale, 0, TAU);
  context.arc(x + 0.26 * scale, y - 0.12 * scale, 0.26 * scale, 0, TAU);
  outlined(context, dark ? PALETTE.forestDark : PALETTE.forest, 0.04 * scale);
}

/** Tło: trawa w szachownicę, ścieżka, droga, las i płot (poziom płotu zmienia wygląd). */
export function drawTerrain(context, scene, state, x0, y0, x1, y1, time = 0) {
  context.fillStyle = PALETTE.grass;
  context.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1);
  context.fillStyle = PALETTE.grassDark;
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0 + ((x0 + y) % 2 === 0 ? 0 : 1); x <= x1; x += 2) context.fillRect(x, y, 1, 1);
  }
  // Ścieżka i droga do miasteczka.
  context.fillStyle = PALETTE.path;
  for (const row of scene.pathRows) if (row >= y0 && row <= y1) context.fillRect(x0, row + 0.1, x1 - x0 + 1, 0.8);
  const [left, right] = scene.roadColumns;
  context.fillRect(left + 0.1, scene.roadFrom, right - left + 0.8, scene.h - scene.roadFrom);
  context.fillStyle = PALETTE.pathDot;
  for (let y = Math.max(y0, scene.roadFrom); y <= y1; y += 1) {
    context.beginPath();
    context.arc(left + 0.6, y + 0.3, 0.06, 0, TAU);
    context.arc(right + 0.3, y + 0.75, 0.05, 0, TAU);
    context.fill();
  }
  // Las (skąd przychodzą dziki).
  if (y0 < scene.forestRows) {
    context.fillStyle = PALETTE.forestDark;
    context.fillRect(x0, 0, x1 - x0 + 1, scene.forestRows);
    for (let y = 0; y < scene.forestRows; y += 1) {
      for (let x = Math.max(0, x0 - 1); x <= x1 + 1; x += 1) {
        tree(
          context,
          x + 0.5 + ((y * 7 + x * 3) % 3) * 0.12 - 0.12,
          y + 0.85,
          0.9 + ((x + y) % 2) * 0.15,
          (x + y) % 2 === 0,
        );
      }
    }
  }
  if (scene.fenceY >= y0 && scene.fenceY <= y1) drawFence(context, scene, state, x0, x1, time);
}

function drawFence(context, scene, state, x0, x1) {
  const level = state.levels.plot || 0;
  const y = scene.fenceY;
  if (level >= FENCE_VISITS.length - 1) {
    // Kamienny murek porośnięty kwiatami.
    for (let x = x0; x <= x1; x += 1) {
      roundRect(context, x + 0.02, y + 0.35, 0.96, 0.5, 0.12);
      outlined(context, PALETTE.stone, 0.04);
      context.fillStyle = x % 3 === 0 ? "#ff9fb2" : "#f4c542";
      context.beginPath();
      context.arc(x + 0.5, y + 0.38, 0.07, 0, TAU);
      context.fill();
    }
    return;
  }
  const color = level === 2 ? "#d9b26f" : PALETTE.fence;
  context.fillStyle = color;
  for (let x = x0; x <= x1; x += 1) {
    if (x === scene.gateX) continue;
    // Stary płotek ma połamane sztachety (co trzecia krótsza i krzywa).
    const broken = level === 0 && x % 3 === 1;
    context.save();
    context.translate(x + 0.5, y + 0.9);
    if (broken) context.rotate(0.25);
    roundRect(context, -0.09, broken ? -0.45 : -0.75, 0.18, broken ? 0.45 : 0.75, 0.06);
    outlined(context, color, 0.035);
    context.restore();
  }
  context.fillStyle = PALETTE.fenceDark;
  context.fillRect(x0, y + 0.42, x1 - x0 + 1, 0.08);
  if (level >= 1) context.fillRect(x0, y + 0.66, x1 - x0 + 1, 0.06);
  if (level === 2) {
    // Wiklina z dzwoneczkami.
    context.fillStyle = PALETTE.gold;
    for (let x = x0; x <= x1; x += 2) {
      context.beginPath();
      context.arc(x + 0.5, y + 0.58, 0.06, 0, TAU);
      context.fill();
    }
  }
  // Brama do Lasu — zamknięta (furtka na przyszłe przygody).
  if (scene.gateX >= x0 && scene.gateX <= x1) {
    roundRect(context, scene.gateX + 0.05, y + 0.15, 0.9, 0.75, 0.1);
    outlined(context, PALETTE.trunk, 0.04);
    context.fillStyle = PALETTE.gold;
    context.beginPath();
    context.arc(scene.gateX + 0.5, y + 0.55, 0.08, 0, TAU);
    context.fill();
  }
}

/** Kafelek miejsca uprawy (bez rośliny): trawa, kamień, pieniek albo grządka (sucha / mokra z kropelką). */
export function drawAreaTile(context, x, y, tile) {
  if (tile.t === "kamien") {
    context.beginPath();
    context.ellipse(x + 0.5, y + 0.58, 0.3, 0.22, 0, 0, TAU);
    outlined(context, PALETTE.stone, 0.04);
    context.fillStyle = PALETTE.stoneDark;
    context.beginPath();
    context.ellipse(x + 0.42, y + 0.62, 0.1, 0.06, 0, 0, TAU);
    context.fill();
    return;
  }
  if (tile.t === "pien") {
    context.beginPath();
    context.ellipse(x + 0.5, y + 0.6, 0.28, 0.2, 0, 0, TAU);
    outlined(context, PALETTE.trunk, 0.04);
    context.fillStyle = PALETTE.wood;
    context.beginPath();
    context.ellipse(x + 0.5, y + 0.55, 0.2, 0.12, 0, 0, TAU);
    context.fill();
    return;
  }
  if (tile.t !== "grzadka" && tile.t !== "stol") {
    // Trawa na polu: kępki, żeby było widać, że tu można kopać.
    context.strokeStyle = "#6fbf5a";
    context.lineWidth = 0.05;
    context.beginPath();
    context.moveTo(x + 0.3, y + 0.7);
    context.lineTo(x + 0.34, y + 0.5);
    context.moveTo(x + 0.66, y + 0.4);
    context.lineTo(x + 0.7, y + 0.22);
    context.stroke();
    return;
  }
  const wet = (tile.wet || 0) > 0;
  roundRect(context, x + 0.05, y + 0.07, 0.9, 0.86, 0.14);
  context.fillStyle = wet ? PALETTE.soilWet : PALETTE.soil;
  context.fill();
  context.fillStyle = wet ? PALETTE.soilWetRow : PALETTE.soilRow;
  for (const row of [0.3, 0.55, 0.8]) context.fillRect(x + 0.15, y + row, 0.7, 0.05);
  if (tile.fert) {
    context.fillStyle = tile.fert === "zloty" || tile.fert === "wypluffkowy" ? PALETTE.gold : "#fff6e3";
    for (const [dx, dy] of [
      [0.2, 0.2],
      [0.78, 0.45],
      [0.35, 0.72],
    ]) {
      context.beginPath();
      context.arc(x + dx, y + dy, 0.035, 0, TAU);
      context.fill();
    }
  }
  if (wet) drop(context, x + 0.82, y + 0.24, 0.07);
}

/** Urządzenie na kafelku: zraszacz (poziom 1–4, czwarty to fontanna-humbak) albo strach-sowa (poziom 1–4). */
export function drawDevice(context, x, y, key, time = 0) {
  const [kind, levelText] = String(key).split(":");
  const level = Number(levelText) || 1;
  if (kind === "zraszacz") {
    const colors = ["#c9c3d3", "#c9d3e0", PALETTE.gold, "#4d9de0"];
    context.beginPath();
    context.ellipse(x + 0.5, y + 0.72, 0.22, 0.1, 0, 0, TAU);
    outlined(context, "#7d7590", 0.035);
    roundRect(context, x + 0.4, y + 0.3, 0.2, 0.42, 0.06);
    outlined(context, colors[level - 1], 0.035);
    if (level === 4) {
      // Humbak z fontanną na grzbiecie.
      context.beginPath();
      context.ellipse(x + 0.5, y + 0.32, 0.3, 0.15, 0, 0, TAU);
      outlined(context, "#4d9de0", 0.035);
    }
    context.fillStyle = PALETTE.water;
    for (let index = 0; index < 3; index += 1) {
      const phase = (time * 1.5 + index / 3) % 1;
      context.globalAlpha = 1 - phase;
      context.beginPath();
      context.arc(x + 0.5 + (index - 1) * 0.18 * phase * 2, y + 0.25 - phase * 0.2, 0.04, 0, TAU);
      context.fill();
    }
    context.globalAlpha = 1;
    return;
  }
  if (kind === "strach") {
    // Pal i sowa (słomiany — kapelusz; wyżej — sowa z oczami; 3 — obraca głową; 4 — duży Puchacz).
    const size = level === 4 ? 1.25 : 1;
    context.fillStyle = PALETTE.trunk;
    context.fillRect(x + 0.46, y + 0.35, 0.08, 0.55);
    const headX = x + 0.5 + (level === 3 ? Math.sin(time * 1.2) * 0.04 : 0);
    context.beginPath();
    context.ellipse(headX, y + 0.32, 0.24 * size, 0.28 * size, 0, 0, TAU);
    outlined(context, level === 1 ? "#e8c86a" : level === 4 ? "#9c642c" : "#b07a52", 0.04);
    if (level === 1) {
      context.fillStyle = PALETTE.trunk;
      context.fillRect(x + 0.22, y + 0.04, 0.56, 0.08);
      return;
    }
    context.fillStyle = PALETTE.white;
    for (const side of [-1, 1]) {
      context.beginPath();
      context.arc(headX + side * 0.09 * size, y + 0.28, 0.07 * size, 0, TAU);
      context.fill();
    }
    const blink = level >= 3 && (time + x) % 4 < 0.15;
    context.fillStyle = PALETTE.outline;
    for (const side of [-1, 1]) {
      context.beginPath();
      if (blink) context.rect(headX + side * 0.09 * size - 0.05, y + 0.28, 0.1, 0.02);
      else context.arc(headX + side * 0.09 * size, y + 0.28, 0.035 * size, 0, TAU);
      context.fill();
    }
    context.fillStyle = "#f59e3b";
    context.beginPath();
    context.moveTo(headX - 0.03, y + 0.34);
    context.lineTo(headX + 0.03, y + 0.34);
    context.lineTo(headX, y + 0.4);
    context.fill();
  }
}

/** Budynek: dom (ściany, dach, drzwi, okno) albo szklarnia (szyby; w ruinie — dziura w dachu i zbite szyby). */
export function drawBuilding(context, building, state) {
  const { x, y, w, h } = building;
  if (building.id === "dom") {
    roundRect(context, x + 0.15, y + 1.2, w - 0.3, h - 1.2, 0.12);
    outlined(context, PALETTE.wall, 0.05);
    context.beginPath();
    context.moveTo(x - 0.05, y + 1.35);
    context.lineTo(x + w / 2, y + 0.05);
    context.lineTo(x + w + 0.05, y + 1.35);
    context.closePath();
    outlined(context, PALETTE.roof, 0.05);
    // Okno z doniczką (parapet — rośliny domowe).
    roundRect(context, x + 0.55, y + 1.7, 1, 0.9, 0.1);
    outlined(context, PALETTE.glass, 0.04);
    context.fillStyle = "#e57a5c";
    context.fillRect(x + 0.85, y + 2.3, 0.4, 0.25);
    context.fillStyle = "#3fae6a";
    context.beginPath();
    context.arc(x + 1.05, y + 2.15, 0.2, 0, TAU);
    context.fill();
    if ((state.levels.dom || 0) >= 1) {
      // Antena telewizora na dachu po rozbudowie (prognoza).
      context.strokeStyle = PALETTE.outline;
      context.lineWidth = 0.05;
      context.beginPath();
      context.moveTo(x + w - 1.3, y + 0.7);
      context.lineTo(x + w - 1.3, y + 0.15);
      context.moveTo(x + w - 1.55, y + 0.25);
      context.lineTo(x + w - 1.05, y + 0.25);
      context.stroke();
    }
  } else {
    const ruined = !(state.levels.szklarnia >= 1);
    roundRect(context, x + 0.1, y + 0.6, w - 0.2, h - 0.6, 0.12);
    outlined(context, PALETTE.glass, 0.05);
    context.strokeStyle = PALETTE.glassEdge;
    context.lineWidth = 0.04;
    context.beginPath();
    for (let column = 1; column < w; column += 1) {
      context.moveTo(x + column, y + 0.6);
      context.lineTo(x + column, y + h);
    }
    context.moveTo(x + 0.1, y + 1.8);
    context.lineTo(x + w - 0.1, y + 1.8);
    context.stroke();
    context.beginPath();
    context.moveTo(x, y + 0.75);
    context.lineTo(x + w / 2, y);
    context.lineTo(x + w, y + 0.75);
    context.closePath();
    outlined(context, ruined ? "#c9d3e0" : PALETTE.glass, 0.05);
    if (ruined) {
      // Dziura w dachu i zbita szyba.
      context.fillStyle = PALETTE.outline;
      context.beginPath();
      context.moveTo(x + w / 2 - 0.5, y + 0.45);
      context.lineTo(x + w / 2 - 0.1, y + 0.2);
      context.lineTo(x + w / 2 + 0.3, y + 0.5);
      context.lineTo(x + w / 2 - 0.1, y + 0.62);
      context.closePath();
      context.fill();
      context.beginPath();
      context.moveTo(x + 1.2, y + 2);
      context.lineTo(x + 1.6, y + 2.5);
      context.lineTo(x + 1.3, y + 2.9);
      context.stroke();
    } else {
      context.fillStyle = "#3fae6a";
      for (let column = 0; column < w - 1; column += 1) {
        context.beginPath();
        context.arc(x + 0.9 + column, y + 2.6, 0.18, 0, TAU);
        context.fill();
      }
    }
  }
  // Drzwi.
  const [dx, dy] = building.door;
  roundRect(context, dx + 0.22, dy + 0.15, 0.56, 0.85, 0.2);
  outlined(context, building.id === "dom" ? PALETTE.trunk : PALETTE.glassEdge, 0.05);
  context.fillStyle = PALETTE.gold;
  context.beginPath();
  context.arc(dx + 0.66, dy + 0.6, 0.045, 0, TAU);
  context.fill();
}

/** Obiekt jednego kafelka: studnia, skrzynka na listy (z chorągiewką, gdy jest nowy list), skrzynka sprzedaży, … */
export function drawObject(context, object, { mail = false } = {}) {
  const { x, y } = object;
  if (object.kind === "well") {
    context.beginPath();
    context.ellipse(x + 0.5, y + 0.7, 0.4, 0.22, 0, 0, TAU);
    outlined(context, PALETTE.stone, 0.05);
    context.fillStyle = PALETTE.water;
    context.beginPath();
    context.ellipse(x + 0.5, y + 0.66, 0.26, 0.12, 0, 0, TAU);
    context.fill();
    context.fillStyle = PALETTE.trunk;
    context.fillRect(x + 0.14, y + 0.05, 0.08, 0.6);
    context.fillRect(x + 0.78, y + 0.05, 0.08, 0.6);
    context.beginPath();
    context.moveTo(x + 0.05, y + 0.15);
    context.lineTo(x + 0.5, y - 0.15);
    context.lineTo(x + 0.95, y + 0.15);
    context.closePath();
    outlined(context, PALETTE.roof, 0.04);
  } else if (object.kind === "mailbox") {
    context.fillStyle = PALETTE.trunk;
    context.fillRect(x + 0.45, y + 0.5, 0.1, 0.45);
    roundRect(context, x + 0.2, y + 0.2, 0.6, 0.38, 0.16);
    outlined(context, "#4d9de0", 0.04);
    if (mail) {
      context.fillStyle = PALETTE.roof;
      context.fillRect(x + 0.74, y + 0.02, 0.06, 0.3);
      context.fillRect(x + 0.74, y + 0.02, 0.18, 0.12);
    }
  } else if (object.kind === "shipbox") {
    roundRect(context, x + 0.12, y + 0.3, 0.76, 0.6, 0.08);
    outlined(context, PALETTE.wood, 0.05);
    context.fillStyle = PALETTE.fenceDark;
    context.fillRect(x + 0.12, y + 0.5, 0.76, 0.06);
  } else if (object.kind === "composter") {
    roundRect(context, x + 0.15, y + 0.25, 0.7, 0.65, 0.1);
    outlined(context, "#72bd68", 0.05);
  } else if (object.kind === "barrel") {
    roundRect(context, x + 0.22, y + 0.2, 0.56, 0.72, 0.18);
    outlined(context, PALETTE.trunk, 0.05);
    context.fillStyle = PALETTE.water;
    context.fillRect(x + 0.3, y + 0.24, 0.4, 0.08);
  } else if (object.kind === "townSign") {
    context.fillStyle = PALETTE.trunk;
    context.fillRect(x + 0.45, y + 0.3, 0.1, 0.65);
    context.beginPath();
    context.moveTo(x + 0.05, y + 0.15);
    context.lineTo(x + 0.8, y + 0.15);
    context.lineTo(x + 0.98, y + 0.32);
    context.lineTo(x + 0.8, y + 0.5);
    context.lineTo(x + 0.05, y + 0.5);
    context.closePath();
    outlined(context, PALETTE.wood, 0.04);
  }
}

/** Drzewo-ozdoba na kafelku. */
export const drawTree = (context, x, y) => tree(context, x + 0.5, y + 0.85, 1);

/** Znaczki stanu rośliny: iskierki (gotowa) albo „z” (śpi poza swoją porą roku). */
export function drawPlantBadges(context, state, areaId, tile, x, y, time, ready) {
  if (ready) {
    const phase = (time * 2 + x * 0.3) % 1;
    sparkle(context, x + 0.82, y + 0.18 - phase * 0.1, 0.09 + 0.03 * Math.sin(time * 6));
  } else if (isSleeping(state, areaId, tile)) {
    context.fillStyle = PALETTE.white;
    context.font = "700 0.3px Fredoka, system-ui, sans-serif";
    context.fillText("z", x + 0.72, y + 0.3);
  }
}

/** Wszystkie kafelki miejsca uprawy są przekopane? (do podpowiedzi). */
export const allTilled = (area) => tilesOf(area).every((tile) => tile.t === "grzadka" || tile.t === "stol");
