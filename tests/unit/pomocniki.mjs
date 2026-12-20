// Wspólne pomocniki testów jednostkowych (plik bez `.test`, więc `node --test` go nie uruchamia jako testu).
import assert from "node:assert/strict";

// Liczba równa oczekiwanej z tolerancją (komunikat z wartościami przy błędzie).
export const near = (actual, expected, tolerance, message) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: ${actual} ≠ ${expected} ± ${tolerance}`);

/**
 * Atrapa kontekstu płótna 2D: liczy wypełnienia (`calls.fill`), zapisuje kolory wypełnień i obrysów (`calls.fills`,
 * obrys z przedrostkiem `s:`) i napisy (`calls.text`), a `calls.bad` — liczby niebędące skończonymi (NaN, ∞).
 */
export function fakeContext() {
  const calls = { fill: 0, bad: 0, fills: [], text: [] };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  const gradient = { addColorStop: noop };
  const context = {
    calls,
    fill: () => {
      calls.fill += 1;
      calls.fills.push(String(context.fillStyle));
    },
    stroke: () => calls.fills.push(`s:${context.strokeStyle}`),
    fillRect: (...values) => {
      check(...values);
      calls.fills.push(String(context.fillStyle));
    },
    fillText: (text, ...values) => {
      check(...values);
      calls.text.push(text);
    },
    measureText: (text) => ({ width: String(text).length * 0.1 }),
    drawImage: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arcTo: noop,
    quadraticCurveTo: noop,
    bezierCurveTo: noop,
    arc: noop,
    ellipse: noop,
    rect: noop,
    roundRect: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    setTransform: noop,
    clip: noop,
    setLineDash: noop,
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  };
  return context;
}
