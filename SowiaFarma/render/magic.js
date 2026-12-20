// Sowia Farma — warstwa roślin niezwykłych (Analiza 12, etap R6, rozdz. 4.5). Gotowe do zbioru rośliny `magic.kind`
// „glow” świecą wieczorem, w deszcz i burzę oraz we wnętrzu szklarni: miękka poświata w kolorze `magic.colors[0]`
// (obrazek z pamięci — jeden gradient na kolor) i trzy mrugające iskierki; rośliny „sparkle” migoczą iskierkami
// w kolorach `magic.colors` o każdej porze. Po zbiorze Sowiego puchowca („puch”) odlatują nasionka-sówki.
// Warstwa rysuje się nad porą dnia i pogodą (render/world.js), więc świecenie widać mimo wieczornego przyciemnienia.
// Przy „Mniej ruchu” iskierki stoją (bez mrugania), a nasionek jest mniej i lecą krócej.
import { WATERING_WEATHER } from "../config.js";
import { TAU, hash, rgba } from "./art/kit.js";
import { owlSeed } from "./art/plants.js";

/** Pogoda, w której rośliny „glow” świecą (deszcz i burza; śnieg też podlewa, ale jest jasny — bez świecenia). */
export const GLOW_WEATHER = Object.freeze(WATERING_WEATHER.filter((weather) => weather !== "snieg"));

/** Siła świecenia 0–1: wieczór (`evening`), deszcz albo burza (0,7), wnętrze szklarni z palmiarnią i stawem (0,6). */
export function glowStrength({ evening = 0, weather = "", indoor = false } = {}) {
  return Math.min(1, Math.max(evening, GLOW_WEATHER.includes(weather) ? 0.7 : 0, indoor ? 0.6 : 0));
}

/** Miejsca trzech iskierek nad rośliną na kafelku (x, y) — zawsze te same dla tego kafelka. */
export function sparkleSpots(x, y) {
  return [0, 1, 2].map((k) => ({
    x: x + 0.18 + hash(x, y, 11 + k) * 0.64,
    y: y - 0.25 + hash(x, y, 21 + k) * 0.75,
    phase: hash(x, y, 31 + k) * TAU,
  }));
}

/** Iskierka: czteroramienna gwiazdka z wklęsłymi bokami i białym środkiem. */
function twinkle(context, x, y, r, color) {
  context.beginPath();
  context.moveTo(x, y - r);
  context.quadraticCurveTo(x, y, x + r, y);
  context.quadraticCurveTo(x, y, x, y + r);
  context.quadraticCurveTo(x, y, x - r, y);
  context.quadraticCurveTo(x, y, x, y - r);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.beginPath();
  context.arc(x, y, r * 0.28, 0, TAU);
  context.fillStyle = "#ffffff";
  context.fill();
}

// Warstwa roślin niezwykłych: poświata i iskierki (`draw`), nasionka-sówki po zbiorze puchowca (`puff`, `update`,
// `drawFluffs`).
export function createMagicLayer({
  createCanvas = (width, height) => Object.assign(document.createElement("canvas"), { width, height }),
  random = Math.random,
} = {}) {
  const halos = new Map();
  const fluffs = [];
  const HALO_PX = 64;

  /** Poświata z pamięci: koło z gradientem od koloru (przezroczystość 0,8) do przezroczystości. */
  function halo(color) {
    if (halos.has(color)) return halos.get(color);
    const canvas = createCanvas(HALO_PX, HALO_PX);
    const context = canvas.getContext("2d");
    const gradient = context.createRadialGradient(HALO_PX / 2, HALO_PX / 2, 0, HALO_PX / 2, HALO_PX / 2, HALO_PX / 2);
    gradient.addColorStop(0, rgba(color, 0.8));
    gradient.addColorStop(0.45, rgba(color, 0.35));
    gradient.addColorStop(1, rgba(color, 0));
    context.fillStyle = gradient;
    context.fillRect(0, 0, HALO_PX, HALO_PX);
    halos.set(color, canvas);
    return canvas;
  }

  return {
    /**
     * Poświata i iskierki: `items` — gotowe rośliny niezwykłe [{ x, y, entry }] (lewy górny róg kafelka),
     * `strength` — siła świecenia (glowStrength), `time` — zegar gry. → ile roślin dostało efekt.
     */
    draw(context, items, { strength = 0, time = 0, reduced = false } = {}) {
      let shown = 0;
      for (const { x, y, entry } of items) {
        const magic = entry.magic;
        const glow = magic.kind === "glow";
        if (!(glow ? strength > 0 : magic.kind === "sparkle")) continue;
        shown += 1;
        const alpha = glow ? strength : 1;
        if (glow) {
          context.globalAlpha = 0.85 * alpha;
          context.drawImage(halo(magic.colors[0]), x - 0.3, y - 0.55, 1.6, 1.6);
        }
        sparkleSpots(x, y).forEach((spot, index) => {
          const pulse = reduced ? 0.75 : 0.5 + 0.5 * Math.sin(time * 2.6 + spot.phase);
          context.globalAlpha = alpha * (0.35 + 0.65 * pulse);
          twinkle(context, spot.x, spot.y, 0.05 + 0.04 * pulse, magic.colors[index % magic.colors.length]);
        });
      }
      context.globalAlpha = 1;
      return shown;
    },
    /** Nasionka-sówki z kafelka (x, y) po zbiorze Sowiego puchowca. */
    puff(x, y, reduced = false) {
      const count = reduced ? 2 : 5;
      for (let index = 0; index < count && fluffs.length < 40; index += 1)
        fluffs.push({
          x: x + 0.3 + random() * 0.4,
          y: y + 0.1 + random() * 0.2,
          vx: (random() - 0.5) * 0.7,
          vy: -0.55 - random() * 0.45,
          life: reduced ? 1.2 : 2.2 + random() * 0.6,
          t: 0,
          phase: random() * TAU,
        });
    },
    update(dt) {
      for (let index = fluffs.length - 1; index >= 0; index -= 1) {
        const fluff = fluffs[index];
        fluff.t += dt;
        fluff.life -= dt;
        if (fluff.life <= 0) {
          fluffs.splice(index, 1);
          continue;
        }
        fluff.x += (fluff.vx + Math.sin(fluff.t * 2.4 + fluff.phase) * 0.35) * dt;
        fluff.y += fluff.vy * dt;
      }
    },
    drawFluffs(context) {
      for (const fluff of fluffs) {
        context.globalAlpha = Math.min(1, fluff.life / 0.6);
        owlSeed(context, fluff.x, fluff.y, 0.1, Math.sin(fluff.t * 2.4 + fluff.phase) * 0.35);
      }
      context.globalAlpha = 1;
    },
    active: () => fluffs.length > 0,
    fluffCount: () => fluffs.length,
  };
}
