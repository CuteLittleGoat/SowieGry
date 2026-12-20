// Sowia Farma — grafiki etapu F7 (Analiza 8, rozdz. 9.1 i 10.2–10.3): gołębie (z „Gru!”, przestraszone), dziki
// i warchlaki (we śnie i w truchcie) rysują się bez błędów i bez wartości nieskończonych; każda pogoda rysuje się
// w ruchu i przy ograniczonym ruchu, ruchome pogody są na liście (gra rysuje wtedy klatki także w spokoju), a ikony
// pogody (HUD, prognoza) mają kółko nieba dla każdej pogody.
import assert from "node:assert/strict";
import { test } from "node:test";
import { drawBoar, drawPigeon } from "../../SowiaFarma/render/creatures.js";
import { WEATHER_SKY, paintWeatherBadge } from "../../SowiaFarma/render/items.js";
import { MOVING_WEATHER, createWeatherLayer, drawButterfly } from "../../SowiaFarma/render/weather.js";
import { WEATHERS } from "../../SowiaFarma/sim/weather.js";

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, stroke: 0, text: [], rect: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  const gradient = { addColorStop: noop };
  return {
    calls,
    fill: () => (calls.fill += 1),
    stroke: () => (calls.stroke += 1),
    fillRect: (...values) => {
      check(...values);
      calls.rect += 1;
    },
    fillText: (text, ...values) => {
      check(...values);
      calls.text.push(text);
    },
    measureText: (text) => ({ width: String(text).length * 0.1 }),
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
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    clip: noop,
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  };
}

test("szkodniki F7: gołąb w każdej pozie (w lewo, dziobie, przestraszony, bez ruchu) rysuje się bez błędów", () => {
  const poses = [
    {},
    { flip: true },
    { time: 2.3 },
    { scared: 0.5, reducedMotion: true },
    { scared: 1, reducedMotion: true },
    { reducedMotion: true },
    { size: 1.4, coo: false },
  ];
  for (const pose of poses) {
    const context = fakeContext();
    drawPigeon(context, 3.5, 4.85, pose);
    assert.ok(context.calls.fill >= 10, JSON.stringify(pose));
    assert.equal(context.calls.bad, 0, JSON.stringify(pose));
  }
});

test("szkodniki F7: gołąb czasem gruchnie „Gru!” (w dymku), a bez ruchu i przestraszony — nigdy", () => {
  let coos = 0;
  for (let step = 0; step < 200; step += 1) {
    const context = fakeContext();
    drawPigeon(context, 3.5, 4.85, { time: step * 0.1 });
    if (context.calls.text.includes("Gru!")) coos += 1;
  }
  assert.ok(coos > 5 && coos < 60, `gruchnięć: ${coos} na 200 klatek (20 s)`);
  for (const pose of [{ reducedMotion: true }, { scared: 1 }, { coo: false }]) {
    for (let step = 0; step < 100; step += 1) {
      const context = fakeContext();
      drawPigeon(context, 3.5, 4.85, { time: step * 0.1, ...pose });
      assert.equal(context.calls.text.includes("Gru!"), false, JSON.stringify(pose));
    }
  }
});

test("szkodniki F7: mama-dzik i warchlak — we śnie („Zzz” tylko nad mamą) i w truchcie — bez błędów", () => {
  for (const piglet of [false, true]) {
    for (const sleeping of [true, false]) {
      for (const reducedMotion of [false, true]) {
        const context = fakeContext();
        drawBoar(context, 2.5, 9.9, { piglet, sleeping, reducedMotion, time: 1.7 });
        assert.ok(context.calls.fill >= 12, `${piglet} ${sleeping}`);
        assert.equal(context.calls.bad, 0, `${piglet} ${sleeping}`);
        assert.equal(context.calls.text.includes("Zzz"), sleeping && !piglet);
      }
    }
  }
});

test("pogoda F7: każda pogoda rysuje się (w ruchu i przy ograniczonym ruchu) bez błędów; ruchome są na liście", () => {
  assert.deepEqual(
    Object.keys(WEATHERS).filter((id) => !MOVING_WEATHER.includes(id)),
    ["tecza"],
    "tylko tęcza stoi",
  );
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const layer = createWeatherLayer({ random });
  const rect = { x: 2, y: 10, w: 7.5, h: 11 };
  for (const weather of Object.keys(WEATHERS)) {
    assert.equal(layer.animated(weather, false), MOVING_WEATHER.includes(weather));
    assert.equal(layer.animated(weather, true), false, `${weather}: bez ruchu przy ograniczonym ruchu`);
    for (const reduced of [false, true]) {
      for (const time of [0.3, 7.05, 31.9]) {
        layer.update(0.1, weather);
        const context = fakeContext();
        layer.draw(context, rect, weather, { time, density: 0.8, reduced, evening: 0.8 });
        assert.equal(context.calls.bad, 0, `${weather} ${reduced} ${time}`);
        assert.ok(context.calls.fill + context.calls.stroke + context.calls.rect >= 1, weather);
      }
    }
  }
  // Wiatr: listki przesuwają się w prawo i wracają z lewej (zostają na ekranie).
  for (let step = 0; step < 400; step += 1) layer.update(0.1, "wiatr");
  const context = fakeContext();
  drawButterfly(context, 1, 1, 0.16, "#ff9fb2", 0.5);
  assert.equal(context.calls.bad, 0);
});

test("pogoda F7: ikona pogody (kółko nieba + rysunek) dla każdej pogody", () => {
  for (const weather of Object.keys(WEATHERS)) {
    assert.ok(WEATHER_SKY[weather], weather);
    const context = fakeContext();
    paintWeatherBadge(context, weather);
    assert.ok(context.calls.fill + context.calls.stroke >= 2, weather);
    assert.equal(context.calls.bad, 0, weather);
  }
});
