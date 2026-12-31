// Sowie Tory — rysowanie (Canvas 2D, piksele CSS przez rzutnię perspektywiczną z projection.js): niebo, scenografia
// po bokach drogi (poza korytarzem trzech torów), droga z przesuwającą się teksturą, podświetlenie toru pod sową,
// przeszkody i liście posortowane po głębokości, mgła w oddali, sowa, strzałki ostrzegawcze, napisy punktów;
// na blokowisku PRL szarżujące dziki (strzałka przy dolnej krawędzi toru) i stado u dołu ekranu (wskaźnik żyć).
// Po mecie: działka z basenem (finał) i morskie tory rejsu humbaka — finale-scene.js. Dodatki: skaczące kózki,
// serduszka-doniczki, liście przyciągane Magnesem, sowa jadąca na kozie (Kózia jazda).
import { drawShadow } from "../shared/engine/sprites.js";
import { drawOwl } from "../shared/world/owl.js";
import { COLORS, font } from "../shared/world/tokens.js";
import { CLUE, LEAVES, OWL } from "./config.js";
import { createFinaleScene } from "./finale-scene.js";
import { goatPose } from "./goats.js";
import { OBSTACLES, obstacleShape, obstacleX } from "./obstacles.js";
import { PROP_ANIMATED, drawBoar, drawProp as drawPropShape, propBounds } from "./props.js";
import { ROAD_WIDTH, computeProjection, depthAtScreenY, fogAt, laneX, project } from "./projection.js";
import { SCENERY, sceneryBetween } from "./scenery.js";
import { STAGES } from "./stages.js";

const LEAF_SPRITE = { zielony: "lisc-zielony", zloty: "lisc-zloty", teczowy: "lisc-teczowy" };

// Rekwizyty jako obrazki (Analiza 6, W5): rysunek rekwizytu z props.js (regały, lodówki, szyldy z napisami, bloki…)
// trzymany w pamięci jako gotowy obrazek dla danej wielkości na ekranie — co klatkę jedno kopiowanie zamiast
// kilkudziesięciu zaokrąglonych prostokątów i napisów. Rekwizyty rosną, zbliżając się do sowy, więc obrazek powstaje
// `PROP_AHEAD` razy większy niż potrzeba i służy, dopóki skala na ekranie mieści się w `PROP_FIT` jego skali; ruchome
// (PROP_ANIMATED) odświeżane najwyżej `PROP_FPS` razy na sekundę. W jednej klatce powstaje najwyżej
// `PROP_REFRESH_PER_FRAME` obrazków — gdy miejsca brak, gra bierze trochę za duży / za mały obrazek (`PROP_STRETCH`)
// albo rysuje rekwizyt wprost (jak dawniej). Obrazki większe niż `PROP_MAX_PIXELS` pikseli urządzenia (rekwizyt tuż
// przy sowie) zawsze rysowane wprost; najdawniej używane wypadają ponad `PROP_SPRITES` sztuk i `PROP_TOTAL_PIXELS`.
export const PROP_FPS = 15;
export const PROP_REFRESH_PER_FRAME = 4;
export const PROP_SPRITES = 64;
export const PROP_MAX_PIXELS = 500000;
export const PROP_TOTAL_PIXELS = 4000000;
export const PROP_AHEAD = 1.15;
export const PROP_FIT = Object.freeze([0.78, 1.06]);
export const PROP_STRETCH = Object.freeze([0.6, 1.35]);
const ANIMATED = Object.freeze(
  Object.fromEntries(Object.entries(PROP_ANIMATED).map(([group, kinds]) => [group, new Set(kinds)])),
);

// Kolor „#rrggbb” zmieszany z drugim (t = 0–1) — mgła i cienie scenografii.
export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const channel = (shift) => Math.round(((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t);
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
}

// Rysownik Sowich Torów (Canvas 2D w perspektywie): niebo, droga z trzema torami, scenografia, przeszkody, liście,
// kózki, serduszka, dziki, sowa, napisy; finał i rejs rysuje finale-scene.js. Zwraca layout, toScreen, popup, stats,
// clearCaches i draw.
export function createRenderer({ canvas, view, atlas, clue = null }) {
  const context = canvas.getContext("2d");
  const popups = [];
  const drawList = [];
  const point = { x: 0, y: 0, scale: 0 };
  const point2 = { x: 0, y: 0, scale: 0 };
  let layout = null;
  let skyCache = null;
  const scene = createFinaleScene({ context, atlas });
  // Obrazki rekwizytów: klucz (grupa:rodzaj|ziarno|szerokość) → { canvas, ctx, scale, unit, time, … }; kolejność
  // w Mapie = ostatnie użycie. Liczniki pracy dla testów i licznika `?perf=1`.
  const propSprites = new Map();
  let propPixels = 0;
  let propRefreshes = 0;
  const stats = { frames: 0, propDraws: 0, propSprites: 0, propRenders: 0, propLive: 0 };

  // Rzutnia dla bieżącego rozmiaru płótna (liczona od nowa tylko po zmianie rozmiaru; wtedy też nowe niebo).
  function updateLayout() {
    const screen = view.layout();
    if (!layout || layout.width !== screen.cssWidth || layout.height !== screen.cssHeight) {
      layout = computeProjection({ width: screen.cssWidth, height: screen.cssHeight });
      skyCache = null;
    }
    return layout;
  }

  // Niebo planszy: gradient zapamiętany dla wysokości ekranu i planszy.
  function sky(stage) {
    const key = `${layout.height}|${stage.id}`;
    if (!skyCache || skyCache.key !== key) {
      const gradient = context.createLinearGradient(0, 0, 0, layout.horizonY + 4);
      gradient.addColorStop(0, stage.sky[0]);
      gradient.addColorStop(1, stage.sky[1]);
      skyCache = { key, gradient };
    }
    context.fillStyle = skyCache.gradient;
    context.fillRect(0, 0, layout.width, layout.horizonY + 2);
  }

  // Czworokąt na płaszczyźnie (x0…x1 w bok, y0…y1 w górę) na głębokości z0…z1 — ściany i podłogi scenografii.
  function quad(x0, y0, z0, x1, y1, z1, fill) {
    const a = project(layout, x0, y0, z0, point);
    if (!a) return;
    const ax = a.x;
    const ay = a.y;
    const b = project(layout, x1, y0, z0, point);
    if (!b) return;
    const bx = b.x;
    const by = b.y;
    const c = project(layout, x1, y1, z1, point);
    if (!c) return;
    const cx = c.x;
    const cy = c.y;
    const d = project(layout, x0, y1, z1, point);
    if (!d) return;
    context.fillStyle = fill;
    context.beginPath();
    context.moveTo(ax, ay);
    context.lineTo(bx, by);
    context.lineTo(cx, cy);
    context.lineTo(d.x, d.y);
    context.closePath();
    context.fill();
  }

  // Najbliższa głębokość widoczna na dole ekranu (nie bliżej niż kamera).
  function nearZ() {
    return Math.max(-layout.cameraBack + 0.3, depthAtScreenY(layout, layout.height + 20));
  }

  // Pobocza, droga, przesuwające się pasy, przerywane linie między torami i krawężniki.
  function road(stage, distance) {
    const half = ROAD_WIDTH / 2;
    const near = nearZ();
    const far = layout.farZ;
    // Pobocza (poza korytarzem trzech torów) i droga.
    const ground = SCENERY[stage.id]?.ground || mix(stage.floor, "#6b5a4a", 0.12);
    quad(-half - 30, 0, near, -half, 0, far, ground);
    quad(half, 0, near, half + 30, 0, far, ground);
    quad(-half, 0, near, half, 0, far, stage.floor);
    // Przesuwająca się tekstura: poprzeczne pasy co 4 m.
    context.strokeStyle = mix(stage.floor, "#000000", 0.08);
    for (let z = 4 - (distance % 4); z < far; z += 4) {
      const left = project(layout, -half, 0, z, point);
      if (!left) continue;
      const lx = left.x;
      const ly = left.y;
      const right = project(layout, half, 0, z, point2);
      context.globalAlpha = 1 - fogAt(layout, z);
      context.lineWidth = Math.max(0.5, left.scale * 0.06);
      context.beginPath();
      context.moveTo(lx, ly);
      context.lineTo(right.x, right.y);
      context.stroke();
    }
    context.globalAlpha = 1;
    // Linie między torami (przerywane, przesuwają się z biegiem).
    context.fillStyle = stage.lane;
    for (const edge of [-0.5, 0.5]) {
      const x = edge * 2 * laneX(0.5);
      for (let z = 3 - (distance % 3); z < far; z += 3) {
        const start = Math.max(z, near);
        quad(x - 0.06, 0, start, x + 0.06, 0, Math.min(far, z + 1.5), stage.lane);
      }
    }
    // Krawężniki.
    quad(-half - 0.18, 0, near, -half, 0, far, stage.accent);
    quad(half, 0, near, half + 0.18, 0, far, stage.accent);
  }

  // Podświetlenie toru pod sową.
  function laneGlow(owl) {
    const x = owl.x;
    const width = laneX(1) * 0.5;
    context.globalAlpha = 0.28;
    quad(x - width, 0.01, nearZ(), x + width, 0.01, 9, "#ffffff");
    context.globalAlpha = 1;
  }

  // Scenografia planszy (scenery.js, rysunki z props.js): dekoracje przy bokach i elementy wysoko nad drogą.
  function scenery(stage, distance, time) {
    for (const item of sceneryBetween(stage.id, distance, nearZ() - 1, layout.farZ)) {
      drawList.push({
        z: item.z,
        draw: () => {
          const base = project(layout, item.x, item.overhead ? item.height : 0, item.z, point);
          if (!base) return;
          context.save();
          context.globalAlpha = 1 - fogAt(layout, item.z) * 0.9;
          if (item.overhead) prop("overhead", item.kind, item.seed, base, time, item.width);
          else prop("decor", item.kind, item.seed, base, time);
          context.restore();
        },
      });
    }
  }

  // Usuwa obrazek rekwizytu z pamięci i odejmuje jego piksele od limitu.
  function forgetSprite(key) {
    const sprite = propSprites.get(key);
    if (!sprite) return;
    propPixels -= sprite.canvas.width * sprite.canvas.height;
    propSprites.delete(key);
  }

  // Czyści całą pamięć obrazków rekwizytów.
  function clearProps() {
    propSprites.clear();
    propPixels = 0;
  }

  // Obrazek rekwizytu na skalę `scale` (px CSS na metr) — z pamięci, odświeżony albo nowy; null → rysować wprost.
  // Po zmianie ostrości płótna (automat płynności) obrazki w dawnej ostrości służą, dopóki po kolei nie powstaną nowe:
  // skasowane naraz oznaczałyby kilkadziesiąt rysunków wprost w klatce, akurat gdy telefon i tak nie nadąża.
  function propSprite(group, kind, seed, scale, time, width) {
    const bounds = propBounds(group, kind, width);
    if (!bounds) return null;
    const ratio = view.layout().pixelRatio;
    const key = `${group}:${kind}|${seed}|${width}`;
    let sprite = propSprites.get(key);
    const fit = sprite ? scale / sprite.scale : 0;
    const fits = sprite && sprite.ratio === ratio && fit >= PROP_FIT[0] && fit <= PROP_FIT[1];
    const stale = sprite && ANIMATED[group]?.has(kind) && (time - sprite.time >= 1 / PROP_FPS || time < sprite.time);
    if (sprite) {
      // Ostatnie użycie — na koniec kolejki.
      propSprites.delete(key);
      propSprites.set(key, sprite);
    }
    if (fits && !stale) return sprite;
    if (propRefreshes >= PROP_REFRESH_PER_FRAME) {
      return sprite && fit >= PROP_STRETCH[0] && fit <= PROP_STRETCH[1] ? sprite : null;
    }
    const [left, right, up, down] = bounds;
    const renderScale = fits ? sprite.scale : scale * PROP_AHEAD;
    const unit = renderScale * ratio;
    const pixelWidth = Math.max(1, Math.ceil((left + right) * unit));
    const pixelHeight = Math.max(1, Math.ceil((up + down) * unit));
    if (pixelWidth * pixelHeight > PROP_MAX_PIXELS) {
      forgetSprite(key);
      return null;
    }
    if (!sprite) {
      const canvas = globalThis.document.createElement("canvas");
      canvas.width = 0;
      canvas.height = 0;
      sprite = { canvas, ctx: canvas.getContext("2d"), scale: 0, unit: 0, ratio: 0, time: -Infinity, left, up };
      propSprites.set(key, sprite);
    }
    if (sprite.canvas.width !== pixelWidth || sprite.canvas.height !== pixelHeight) {
      propPixels += pixelWidth * pixelHeight - sprite.canvas.width * sprite.canvas.height;
      sprite.canvas.width = pixelWidth;
      sprite.canvas.height = pixelHeight;
    }
    const ctx = sprite.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, pixelWidth, pixelHeight);
    ctx.setTransform(unit, 0, 0, unit, left * unit, up * unit);
    ctx.save();
    drawPropShape(ctx, group, kind, time, seed, width);
    ctx.restore();
    sprite.scale = renderScale;
    sprite.unit = unit;
    sprite.ratio = ratio;
    sprite.time = time;
    propRefreshes += 1;
    stats.propRenders += 1;
    // Najdawniej używane wypadają (liczba obrazków i łączna liczba pikseli).
    for (const oldest of propSprites.keys()) {
      if (propSprites.size <= PROP_SPRITES && propPixels <= PROP_TOTAL_PIXELS) break;
      if (oldest === key) continue;
      forgetSprite(oldest);
    }
    return sprite;
  }

  // Rekwizyt (props.js) w punkcie `at` (px CSS, `at.scale` px na metr): obrazek z pamięci albo rysunek wprost.
  function prop(group, kind, seed, at, time, width = 0) {
    stats.propDraws += 1;
    const sprite = propSprite(group, kind, seed, at.scale, time, width);
    if (sprite) {
      const k = at.scale / sprite.unit;
      context.drawImage(
        sprite.canvas,
        at.x - sprite.left * at.scale,
        at.y - sprite.up * at.scale,
        sprite.canvas.width * k,
        sprite.canvas.height * k,
      );
      stats.propSprites += 1;
      return;
    }
    context.translate(at.x, at.y);
    context.scale(at.scale, at.scale);
    drawPropShape(context, group, kind, time, seed, width);
    stats.propLive += 1;
  }

  // Otoczka wypukła punktów ekranu (algorytm łańcucha monotonicznego) — sylwetka bryły w perspektywie.
  function hull(points) {
    const list = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower = [];
    for (const p of list) {
      while (lower.length >= 2 && cross(lower.at(-2), lower.at(-1), p) <= 0) lower.pop();
      lower.push(p);
    }
    const upper = [];
    for (const p of list.reverse()) {
      while (upper.length >= 2 && cross(upper.at(-2), upper.at(-1), p) <= 0) upper.pop();
      upper.push(p);
    }
    return lower.slice(0, -1).concat(upper.slice(0, -1));
  }

  // Wielokąt z punktów ekranu, z opcjonalnym konturem.
  function polygon(points, fill, line = 0) {
    context.beginPath();
    points.forEach((p, index) => (index ? context.lineTo(p.x, p.y) : context.moveTo(p.x, p.y)));
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    if (line) {
      context.lineWidth = line;
      context.strokeStyle = COLORS.kontur;
      context.stroke();
    }
  }

  // Punkt ściany bocznej (x stałe) na wysokości y i głębokości z.
  const sidePoint = (x, y, z) => {
    const p = project(layout, x, y, z, { x: 0, y: 0, scale: 0 });
    return p ? { x: p.x, y: p.y } : null;
  };

  // Długa przeszkoda (cysterna): zbiornik w głąb toru — sylwetka prostopadłościanu (szerokość pasa przeszkody,
  // od podwozia do dachu) z pasami Amic na ścianie bocznej widocznej z kamery; tył dorysowuje prop.
  function longBody(x, zNear, zFar) {
    const left = x - 0.62;
    const right = x + 0.62;
    const [bottom, top] = [0.42, 2.0];
    const corners = [];
    for (const zz of [zNear, zFar]) {
      for (const xx of [left, right]) {
        for (const yy of [bottom, top]) {
          const p = sidePoint(xx, yy, zz);
          if (p) corners.push(p);
        }
      }
    }
    if (corners.length < 3) return;
    polygon(hull(corners), "#f4f6f8", Math.max(1, layout.focal * 0.0015));
    // Ściana boczna widoczna z kamery (tor z lewej — prawa ściana, z prawej — lewa); na środkowym torze tylko dach.
    const side = x < -0.01 ? right : x > 0.01 ? left : null;
    if (side !== null) {
      for (const [y0, y1, color] of [
        [1.55, 1.95, COLORS.amicCzerwony],
        [0.5, 0.82, COLORS.amicZielony],
      ]) {
        const quad = [
          sidePoint(side, y0, zNear),
          sidePoint(side, y1, zNear),
          sidePoint(side, y1, zFar),
          sidePoint(side, y0, zFar),
        ];
        if (quad.every(Boolean)) polygon(quad, color);
      }
    }
    // Dach: czerwony pas wzdłuż zbiornika.
    const roof = [
      sidePoint(left + 0.25, top, zNear),
      sidePoint(right - 0.25, top, zNear),
      sidePoint(right - 0.25, top, zFar),
      sidePoint(left + 0.25, top, zFar),
    ];
    if (roof.every(Boolean)) polygon(roof, COLORS.amicCzerwony);
  }

  // Przeszkoda na liście rysowania (w zasięgu widoku): bryła w perspektywie, rysunek z atlasu, strzałka ruchomego
  // telefonu.
  function obstacle(item, distance, time) {
    const z = item.at - distance;
    const shape = obstacleShape(item.kind);
    if (z > layout.farZ || z + shape.depth < nearZ()) return;
    const info = OBSTACLES[item.kind];
    // Długa przeszkoda (cysterna): jeden rysunek — zbiornik w głąb i tył na bliższym końcu.
    const long = shape.depth > 5;
    const copies = 1;
    for (let copy = 0; copy < copies; copy += 1) {
      const zz = long ? Math.max(z + 0.3, nearZ() + 0.3) : z + Math.min(shape.depth / 2, 0.6);
      drawList.push({
        z: zz,
        draw: () => {
          const x = obstacleX(item);
          const base = project(layout, x, shape.type === "high" ? shape.bottom : 0, zz, point);
          if (!base) return;
          const bx = base.x;
          const by = base.y;
          const scale = base.scale;
          const fog = fogAt(layout, zz);
          context.globalAlpha = 1 - fog;
          if (long) {
            longBody(x, zz, Math.min(z + shape.depth, layout.farZ));
            // Tył cysterny już za kamerą (sowa ją mija) — sam zbiornik, bez tyłu i cienia.
            if (z + 0.3 < nearZ() + 0.3) {
              context.globalAlpha = 1;
              return;
            }
          }
          const ground = project(layout, x, 0, zz, point2);
          // Cysterna stoi na kołach — bez ciemnej plamy cienia pod tyłem.
          if (!long) drawShadow(context, ground.x, ground.y, 1.3 * scale, {});
          if (info.prop) {
            // Skórka planszy rysowana kodem (props.js) — w metrach od punktu na ziemi, z pamięci obrazków.
            context.save();
            prop("obstacle", info.prop, Math.floor(item.at), ground, time);
            context.restore();
            context.globalAlpha = 1;
            return;
          }
          const sprite = atlas.sprite(info.sprite);
          const height = info.draw * scale;
          const width = sprite ? (height * sprite.size[0]) / sprite.size[1] : height;
          const wobble = item.moveTo !== undefined ? Math.sin(time * 30) * 0.04 : 0;
          if (shape.type === "high") {
            // Wysoka przeszkoda wisi nad torem: słupki po bokach i tablica/dymek na wysokości głowy.
            context.fillStyle = "rgba(60, 50, 80, 0.35)";
            context.fillRect(bx - 0.62 * scale, by, 0.08 * scale, shape.bottom * scale);
            context.fillRect(bx + 0.54 * scale, by, 0.08 * scale, shape.bottom * scale);
            atlas.draw(context, info.sprite, bx, by, { width, height, anchor: [0.5, 1], rotation: wobble });
          } else {
            atlas.draw(context, info.sprite, bx, by, { width, height, anchor: [0.5, 1], rotation: wobble });
          }
          context.globalAlpha = 1;
          if (item.warnedAt !== null && item.moveTo !== undefined && item.moveProgress === 0) {
            arrow(bx, by - height - 0.35 * scale, scale, Math.sign(item.moveTo - item.lane), time);
          }
        },
      });
    }
  }

  // Pulsująca pomarańczowa strzałka z białym obrysem (ruchomy telefon, szarża dzika); direction 1 — w prawo, −1 — w
  // lewo.
  function arrow(x, y, scale, direction, time) {
    const size = Math.max(10, 0.45 * scale);
    const pulse = 1 + Math.sin(time * 18) * 0.12;
    context.save();
    context.translate(x, y);
    context.scale(direction * pulse, pulse);
    context.fillStyle = COLORS.pomaranczowy;
    context.strokeStyle = COLORS.bialy;
    context.lineWidth = Math.max(2, size * 0.12);
    context.beginPath();
    context.moveTo(-size, -size * 0.35);
    context.lineTo(size * 0.2, -size * 0.35);
    context.lineTo(size * 0.2, -size * 0.8);
    context.lineTo(size, 0);
    context.lineTo(size * 0.2, size * 0.8);
    context.lineTo(size * 0.2, size * 0.35);
    context.lineTo(-size, size * 0.35);
    context.closePath();
    context.stroke();
    context.fill();
    context.restore();
  }

  // Szarżujący dzik (PRL): w czasie ostrzeżenia pulsująca strzałka przy dolnej krawędzi toru, potem dzik biegnie
  // torem od dołu ekranu w głąb (szybciej niż sowa).
  function boar(item, time) {
    const z = item.phase === "warning" ? nearZ() + 1.2 : item.z;
    if (item.phase === "charge" && (z < nearZ() || z > layout.farZ)) return;
    drawList.push({
      z: item.phase === "warning" ? -99 : z,
      draw: () => {
        const base = project(layout, laneX(item.lane), 0, z, point);
        if (!base) return;
        if (item.phase === "warning") {
          context.save();
          context.translate(base.x, base.y - 0.5 * base.scale);
          context.rotate(-Math.PI / 2);
          arrow(0, 0, base.scale, 1, time);
          context.restore();
          return;
        }
        context.save();
        context.globalAlpha = 1 - fogAt(layout, z);
        drawShadow(context, base.x, base.y, 1.1 * base.scale, {});
        context.translate(base.x, base.y);
        context.scale(base.scale * 1.3, base.scale * 1.3);
        drawBoar(context, time, item.lane, { angry: true });
        context.restore();
      },
    });
  }

  // Stado dzików u dołu ekranu (PRL): im mniej żyć, tym bliżej i większe.
  function herd(state, time) {
    const spread = state.maxLives > 1 ? (state.maxLives - Math.max(1, state.lives)) / (state.maxLives - 1) : 1;
    const perMeter = (layout.roadPx / ROAD_WIDTH) * (0.55 + spread * 0.45);
    for (let index = 0; index < 4; index += 1) {
      const x = layout.width * (0.14 + index * 0.24) + Math.sin(time * 3 + index * 1.7) * perMeter * 0.1;
      const y = layout.height + perMeter * (0.42 - spread * 0.28) + Math.abs(Math.sin(time * 9 + index)) * 3;
      context.save();
      context.translate(x, y);
      context.scale(perMeter, perMeter);
      drawBoar(context, time, index * 1.3, { angry: spread > 0.5 });
      context.restore();
    }
  }

  // Skacząca kózka (chustka i ikona z atlasu; w skoku — rysunek skoku) z cieniem.
  function goat(item, distance, time) {
    if (item.taken) return;
    const z = item.at - distance;
    if (z > layout.farZ || z < nearZ()) return;
    drawList.push({
      z,
      draw: () => {
        const pose = goatPose(item, time);
        const ground = project(layout, pose.x, 0, z, point2);
        const base = project(layout, pose.x, pose.y, z, point);
        if (!ground || !base) return;
        context.globalAlpha = 1 - fogAt(layout, z);
        drawShadow(context, ground.x, ground.y, 0.9 * ground.scale, { lift: Math.min(1, pose.y) });
        atlas.draw(context, `kozka-${item.kind}${pose.hopping ? "-skok" : ""}`, base.x, base.y, {
          width: 1.25 * base.scale,
          height: 1.25 * base.scale,
          flipX: pose.x > laneX(item.lanes[0]) + 0.01 && !pose.hopping,
        });
        context.globalAlpha = 1;
      },
    });
  }

  // Serduszko-doniczka (dodatkowe życie) unoszące się nad torem.
  function heart(item, distance, time) {
    if (item.taken) return;
    const z = item.at - distance;
    if (z > layout.farZ || z < nearZ()) return;
    drawList.push({
      z,
      draw: () => {
        const base = project(layout, laneX(item.lane), 0.9 + Math.sin(time * 3 + item.at) * 0.1, z, point);
        if (!base) return;
        context.globalAlpha = 1 - fogAt(layout, z);
        const size = 0.85 * base.scale * (1 + Math.sin(time * 6) * 0.05);
        atlas.draw(context, "zycie", base.x, base.y, { width: size, height: size });
        context.globalAlpha = 1;
      },
    });
  }

  // Wskazówka Sowiego Eventu (rysuje ją SowieEventy/silnik/znajdzka.js), z cieniem na drodze.
  function clueItem(item, distance, time) {
    if (item.taken || !clue) return;
    const z = item.at - distance;
    if (z > layout.farZ || z < nearZ()) return;
    drawList.push({
      z,
      draw: () => {
        const base = project(layout, laneX(item.lane), CLUE.height + Math.sin(time * 3) * 0.08, z, point);
        if (!base) return;
        context.globalAlpha = 1 - fogAt(layout, z);
        clue.rysuj(context, base.x, base.y, CLUE.size * base.scale, time);
        context.globalAlpha = 1;
      },
    });
  }

  // Oznaczenie przedmiotu do zebrania skokiem: cień na drodze pod nim, kropkowana linia i pulsująca złota obręcz.
  function jumpMark(x, z, base, phase) {
    const ground = project(layout, x, 0, z, point2);
    if (!ground) return;
    const scale = base.scale;
    drawShadow(context, ground.x, ground.y, 0.5 * scale, { alpha: 0.22 });
    context.save();
    context.strokeStyle = "rgba(255, 255, 255, 0.8)";
    context.lineWidth = Math.max(1, 0.035 * scale);
    context.setLineDash([0.08 * scale, 0.09 * scale]);
    context.beginPath();
    context.moveTo(ground.x, ground.y);
    context.lineTo(base.x, base.y + 0.42 * scale);
    context.stroke();
    context.setLineDash([]);
    const pulse = 1 + Math.sin(phase * 5) * 0.07;
    for (const [width, color] of [
      [0.13, COLORS.bialy],
      [0.07, COLORS.zloto],
    ]) {
      context.lineWidth = Math.max(1.5, width * scale);
      context.strokeStyle = color;
      context.beginPath();
      context.ellipse(base.x, base.y, 0.44 * scale * pulse, 0.5 * scale * pulse, 0, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
  }

  // Liść; przyciągany Magnesem (`pull` 0–1) leci do sowy.
  function leaf(item, distance, time, owl) {
    if (item.taken) return;
    const z = item.at - distance;
    if (z > layout.farZ || z < nearZ()) return;
    drawList.push({
      z,
      draw: () => {
        const bob = Math.sin(time * 4 + item.at) * 0.08;
        const pull = item.pull || 0;
        const x = laneX(item.lane) + (owl.x - laneX(item.lane)) * pull;
        const y = item.y + bob + (owl.y + 0.6 - item.y) * pull * 0.8;
        const base = project(layout, x, y, z, point);
        if (!base) return;
        context.globalAlpha = 1 - fogAt(layout, z);
        const size = 0.6 * base.scale;
        // Liść poza zasięgiem stojącej sowy (trzeba skoczyć): cień na drodze, kropkowana linia w dół i złota obręcz.
        if (item.y >= LEAVES.standReach && !pull) jumpMark(x, z, base, time + item.at);
        atlas.draw(context, LEAF_SPRITE[item.kind] || LEAF_SPRITE.zielony, base.x, base.y, {
          width: size,
          height: size,
          rotation: Math.sin(time * 3 + item.at) * 0.25,
        });
        context.globalAlpha = 1;
      },
    });
  }

  // Sowa na liście rysowania: cień, w Koziej jeździe koza Turbo pod spodem, ślizg (spłaszczona), mruganie w
  // nietykalności.
  function owlSprite(state, animator, cosmetic) {
    const owl = state.owl;
    drawList.push({
      z: 0,
      draw: () => {
        const ground = project(layout, owl.x, 0, 0, point);
        drawShadow(context, ground.x, ground.y, 1.0 * ground.scale, { lift: Math.min(1, owl.y / 1.5) });
        const base = project(layout, owl.x, owl.y, 0, point);
        const blink = state.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0;
        // Kózia jazda: pod sową koza Turbo, sowa siedzi na jej grzbiecie.
        const riding = state.riding > 0;
        if (riding) {
          atlas.draw(context, owl.grounded ? "kozka-turbo" : "kozka-turbo-skok", base.x, base.y, {
            width: 1.45 * base.scale,
            height: 1.45 * base.scale,
          });
        }
        context.save();
        context.translate(base.x, base.y - (riding ? 0.62 * base.scale : 0));
        context.scale(base.scale, base.scale);
        if (owl.slide > 0) context.scale(1.15, OWL.slideHeight / OWL.height);
        drawOwl(context, atlas, 0, 0, {
          state: animator.state(),
          size: OWL.drawSize,
          cosmetic,
          alpha: blink ? 0.45 : undefined,
          shadow: false,
        });
        context.restore();
      },
    });
  }

  // Napisy nad planszą (punkty, „O włos!”): unoszą się, gasną w ostatnich 0,3 s i znikają po 0,9 s.
  function popupsDraw(dt) {
    context.textAlign = "center";
    context.textBaseline = "middle";
    for (let index = popups.length - 1; index >= 0; index -= 1) {
      const item = popups[index];
      item.life -= dt;
      item.y -= 40 * dt;
      if (item.life <= 0) {
        popups.splice(index, 1);
        continue;
      }
      context.globalAlpha = Math.min(1, item.life / 0.3);
      context.font = font(item.size);
      context.lineWidth = 4;
      context.strokeStyle = COLORS.kontur;
      context.strokeText(item.text, item.x, item.y);
      context.fillStyle = item.color;
      context.fillText(item.text, item.x, item.y);
    }
    context.globalAlpha = 1;
  }

  return {
    layout: () => updateLayout(),
    // Punkt świata → ekran (px CSS), np. dla cząsteczek i napisów.
    toScreen(x, y, z, out = { x: 0, y: 0, scale: 0 }) {
      updateLayout();
      return project(layout, x, y, z, out);
    },
    // Nowy napis w punkcie ekranu (najwyżej 13 naraz — najstarszy znika).
    popup(text, x, y, color = COLORS.bialy, size = 26) {
      if (popups.length > 12) popups.shift();
      popups.push({ text, x, y, color, size, life: 0.9 });
    },
    // Usuwa wszystkie napisy (nowy bieg).
    clearPopups() {
      popups.length = 0;
    },
    // Liczniki pracy (testy wydajności, licznik `?perf=1`): ile rekwizytów z obrazków, ile wprost, ile obrazków
    // narysowano od nowa.
    stats: () => ({ ...stats, sprites: propSprites.size, spritePixels: propPixels }),
    clearCaches: () => clearProps(),
    // Klatka: finał z basenem albo rejs na humbaku, a w biegu niebo, droga, posortowana od najdalszych lista obiektów,
    // stado dzików, cząsteczki i napisy.
    draw({ state, animator, cosmetic = "none", particles, dt = 0, showOwl = true }) {
      updateLayout();
      view.applyScreen(context);
      stats.frames += 1;
      propRefreshes = 0;
      if (state.phase === "finale" && state.finale) {
        scene.drawGarden({
          layout,
          finale: state.finale,
          startX: state.finaleX,
          time: state.time,
          drawOwlAt: (x, y, scale, alpha) => {
            context.save();
            context.translate(x, y);
            context.scale(scale, scale);
            drawOwl(context, atlas, 0, 0, {
              state: animator.state(),
              size: OWL.drawSize,
              cosmetic,
              alpha: alpha < 1 ? Math.max(0, alpha) : undefined,
              shadow: false,
            });
            context.restore();
          },
        });
        particles?.render(context);
        popupsDraw(dt);
        return;
      }
      if (state.ride && (state.phase === "whale" || state.phase === "stageEnd")) {
        scene.drawSea({
          layout,
          ride: state.ride,
          time: state.time,
          leafSprite: (kind) => LEAF_SPRITE[kind] || LEAF_SPRITE.zielony,
        });
        particles?.render(context);
        popupsDraw(dt);
        return;
      }
      const stage = STAGES[state.stage % STAGES.length];
      const distance = state.stageDistance;
      sky(stage);
      road(stage, distance);
      if (showOwl) laneGlow(state.owl);
      drawList.length = 0;
      scenery(stage, distance, state.time);
      for (const item of state.obstacles) obstacle(item, distance, state.time);
      for (const item of state.leaves) leaf(item, distance, state.time, state.owl);
      for (const item of state.goats || []) goat(item, distance, state.time);
      for (const item of state.hearts || []) heart(item, distance, state.time);
      for (const item of state.clues || []) clueItem(item, distance, state.time);
      for (const item of state.boars || []) boar(item, state.time);
      if (showOwl) owlSprite(state, animator, cosmetic);
      drawList.sort((a, b) => b.z - a.z);
      for (const item of drawList) item.draw();
      if (stage.chase && showOwl && state.phase !== "over") herd(state, state.time);
      particles?.render(context);
      popupsDraw(dt);
    },
  };
}
