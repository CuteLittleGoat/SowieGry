// Sowa w Chmurach (Analiza 3, E6d; od uwagi C2 także krainy ponad Kosmosem): oprawa stref (udziały stref zgodne
// z kolorami nieba, rysowanie każdej strefy)
// i przechylanie telefonu (kąt w bok według obrotu ekranu, martwa strefa, nasycenie, ruch sowy, pierwszeństwo
// przeciągania i klawiatury).
import assert from "node:assert/strict";
import { test } from "node:test";
import { TILT, WORLD, ZONES } from "../../SowaWChmurach/config.js";
import { createRun } from "../../SowaWChmurach/game.js";
import { createOwlBody, stepOwl, steerBy, wrapDelta } from "../../SowaWChmurach/physics.js";
import { mix, skyAt } from "../../SowaWChmurach/render.js";
import { BLEND, createScenery, zoneWeights } from "../../SowaWChmurach/scenery.js";
import { REALMS } from "../../SowaWChmurach/realms.js";
import { createTiltSteering, sideAngle, tiltSpeed } from "../../SowaWChmurach/tilt.js";
import { near } from "./pomocniki.mjs";

const STEP = 1 / 120;

// Atrapa kontekstu 2D: liczy wypełnienia i obrysy, pamięta przezroczystość.
function fakeContext() {
  const calls = { fill: 0, stroke: 0, fillRect: 0 };
  const target = {
    globalAlpha: 1,
    calls,
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
    fill: () => (calls.fill += 1),
    stroke: () => (calls.stroke += 1),
    fillRect: () => (calls.fillRect += 1),
  };
  return new Proxy(target, {
    get: (object, key) => (key in object ? object[key] : () => {}),
    set: (object, key, value) => {
      object[key] = value;
      return true;
    },
  });
}

test("strefy: udziały w oprawie sumują się do 1 i przechodzą płynnie w ostatnich 60 m — jak kolory nieba", () => {
  assert.equal(BLEND, 60);
  const only = (index) => ZONES.map((zone, position) => (position === index ? 1 : 0));
  assert.deepEqual(zoneWeights(0), only(0));
  assert.deepEqual(zoneWeights(ZONES[1].from), only(1));
  assert.deepEqual(zoneWeights(2000), only(5), "Mgławica");
  assert.deepEqual(zoneWeights(9000), only(ZONES.length - 1), "Sowie Zaświaty bez końca");
  const half = zoneWeights(ZONES[2].from - BLEND / 2);
  near(half[1], 0.5, 1e-9, "połowa przejścia Blok → Chmury");
  near(half[2], 0.5, 1e-9, "połowa przejścia Blok → Chmury");
  for (let height = 0; height <= 5600; height += 7) {
    const weights = zoneWeights(height);
    near(
      weights.reduce((sum, value) => sum + value, 0),
      1,
      1e-9,
      `suma na ${height} m`,
    );
    assert.ok(weights.filter((value) => value > 0).length <= 2, `najwyżej dwie strefy na ${height} m`);
    // Kolor nieba to ta sama mieszanka dwóch stref.
    const index = weights.findIndex((value) => value > 0);
    const next = ZONES[index + 1];
    const expected = next ? mix(ZONES[index].sky[0], next.sky[0], weights[index + 1]) : ZONES[index].sky[0];
    assert.equal(skyAt(height)[0], expected, `niebo na ${height} m`);
  }
});

test("oprawa: każda strefa coś rysuje, przezroczystość wraca do 1, także w poziomie (szerszy ekran)", () => {
  for (const layout of [
    { cssWidth: 390, cssHeight: 844, scale: 390 / WORLD.width },
    { cssWidth: 844, cssHeight: 390, scale: 390 / WORLD.minVisible },
  ]) {
    for (const zone of ZONES) {
      const context = fakeContext();
      const scenery = createScenery({ context });
      const bottom = zone.from + 20;
      const weights = scenery.draw(layout, bottom, 3.5);
      assert.deepEqual(weights, zoneWeights(bottom + WORLD.height / 2));
      const drawn = context.calls.fill + context.calls.stroke + context.calls.fillRect;
      assert.ok(drawn >= 3, `${zone.id}: ${drawn} kształtów`);
      assert.equal(context.globalAlpha, 1, `${zone.id}: przezroczystość`);
    }
  }
});

test("krainy ponad Kosmosem (uwaga C2): każda ma oprawę z realms.js, własne niebo i nazwę; co 400 m od 1900 m", () => {
  const above = ZONES.slice(ZONES.findIndex((zone) => zone.id === "kosmos") + 1);
  assert.equal(above.length, 9);
  assert.equal(new Set(ZONES.map((zone) => zone.id)).size, ZONES.length);
  assert.equal(new Set(ZONES.map((zone) => zone.name)).size, ZONES.length);
  above.forEach((zone, index) => {
    assert.equal(zone.from, 1900 + index * 400, zone.id);
    assert.equal(typeof REALMS[zone.id], "function", zone.id);
    for (const color of zone.sky) assert.match(color, /^#[0-9a-f]{6}$/, zone.id);
    assert.ok(zone.name.length <= 16, `${zone.id}: nazwa mieści się w pasku wysokości`);
  });
  assert.deepEqual(Object.keys(REALMS).sort(), above.map((zone) => zone.id).sort());
});

// Odczyt czujnika (beta, gamma — kolejność obrotów Z-X-Y z normy W3C) dla telefonu pochylonego o `pitch`° (0 — leży
// ekranem do góry, 90 — pionowo, 120 — nad głową) i przekrzywionego o `roll`° (dodatnie — prawa krawędź ekranu w dół).
function reading(pitch, roll, screenAngle = 0) {
  const rad = Math.PI / 180;
  const right = Math.sin(roll * rad) * Math.sin(pitch * rad);
  const up = -Math.cos(roll * rad) * Math.sin(pitch * rad);
  // Siła ciężkości w osiach telefonu: pion, ekran obrócony o 90° (góra telefonu w lewo) i o 270° (w prawo).
  const [x, y] = { 0: [right, up], 90: [up, -right], 270: [-up, right] }[screenAngle];
  let beta = Math.asin(-y) / rad;
  let gamma = Math.atan2(x, Math.cos(pitch * rad)) / rad;
  if (gamma >= 90 || gamma < -90) {
    gamma += gamma > 0 ? -180 : 180;
    beta = 180 - beta;
  }
  return { beta, gamma };
}

test("przechylanie: przechył ekranu w bok według obrotu ekranu", () => {
  const flat = { beta: 0, gamma: -7 };
  near(sideAngle(flat, 0), -7, 1e-9, "pion");
  near(sideAngle(flat, 180), 7, 1e-9, "do góry nogami");
  const tilt = { beta: 12, gamma: -7 };
  near(sideAngle(tilt, 90), 12, 1e-9, "poziom, góra telefonu w lewo");
  near(sideAngle(tilt, 270), -12, 1e-9, "poziom, góra telefonu w prawo");
  near(sideAngle(tilt, -90), -12, 1e-9, "ujemny kąt ekranu");
  assert.equal(sideAngle({ beta: null, gamma: null }, 0), 0);
  assert.equal(sideAngle({}, 90), 0);
});

test("przechylanie: telefon trzymany prawie pionowo albo nad głową nie zawyża przechyłu i nie myli stron (uwaga K16)", () => {
  for (const screenAngle of [0, 90, 270]) {
    for (const pitch of [20, 45, 70, 80, 85, 89, 91, 95, 120, 150]) {
      for (const roll of [-20, -5, -2, 0, 2, 5, 20]) {
        const name = `${screenAngle}/${pitch}/${roll}`;
        const angle = sideAngle(reading(pitch, roll, screenAngle), screenAngle);
        assert.ok(Math.abs(angle) <= Math.abs(roll) + 1e-6, `${name}: ${angle}`);
        assert.ok(Math.abs(angle) < 1e-6 ? roll === 0 : Math.sign(angle) === Math.sign(roll), `${name}: strona`);
      }
    }
  }
  // Zgłoszenie gracza: 85° i 2° w lewo dawały prawie pełną prędkość w lewo.
  assert.ok(reading(85, -2).gamma < -20);
  assert.equal(tiltSpeed(sideAngle(reading(85, -2), 0)), 0);
});

test("przechylanie: „prosto” to pozycja z początku lotu; po pauzie liczona od nowa; bez czujnika — null", () => {
  const steering = createTiltSteering();
  assert.equal(steering.step(STEP), null);
  // Telefon trzymany 12° w lewo, a stuknięcie w Start na chwilę go przekrzywia.
  const settle = Math.ceil(TILT.settle / STEP) + 1;
  for (let index = 0; index < settle; index += 1) {
    steering.read(reading(80, index % 2 ? -11 : -13), 0);
    assert.equal(steering.step(STEP), 0, "przez pierwsze ułamki sekundy sowa stoi");
  }
  const angleOf = (roll) => sideAngle(reading(80, roll), 0);
  near(steering.zero(), angleOf(-12), 0.1, "średnia z odczytów");
  for (const roll of [-14, -12, -10]) {
    steering.read(reading(80, roll), 0);
    assert.equal(steering.step(STEP), 0, `${roll}° — nadal prosto`);
  }
  steering.read(reading(80, 0), 0);
  assert.ok(steering.step(STEP) > 4, "przechył w prawo od tej pozycji");
  steering.read(reading(80, -40), 0);
  assert.equal(steering.step(STEP), -TILT.speed);
  // Powrót po pauzie z telefonem trzymanym inaczej.
  steering.reset();
  for (let index = 0; index < settle; index += 1) assert.equal(steering.step(STEP), 0);
  assert.equal(steering.step(STEP), 0);
  near(steering.zero(), angleOf(-40), 1e-6, "nowa pozycja");
  // Wyłączenie zapomina odczyt.
  steering.clear();
  assert.equal(steering.angle(), null);
  assert.equal(steering.step(STEP), null);
});

test("przechylanie: martwa strefa 3°, pełna prędkość od 18°, liniowo pomiędzy, przycięcie i złe dane", () => {
  assert.equal(tiltSpeed(0), 0);
  assert.equal(tiltSpeed(TILT.dead), 0);
  assert.equal(tiltSpeed(-2.5), 0);
  near(tiltSpeed(10), ((10 - TILT.dead) / (TILT.full - TILT.dead)) * TILT.speed, 1e-9, "10°");
  near(tiltSpeed(-10), -tiltSpeed(10), 1e-9, "symetria");
  assert.equal(tiltSpeed(TILT.full), TILT.speed);
  assert.equal(tiltSpeed(60), TILT.speed);
  assert.equal(tiltSpeed(-170), -TILT.speed);
  assert.equal(tiltSpeed(Number.NaN), 0);
  assert.equal(tiltSpeed(undefined), 0);
});

test("ruch z przechylania: płynne dojście do prędkości, stop w martwej strefie; przeciąganie i klawisze mają pierwszeństwo", () => {
  const body = createOwlBody(4.5, 50);
  let moved = 0;
  for (let index = 0; index < 60; index += 1) {
    const before = body.x;
    stepOwl(body, { tilt: TILT.speed }, STEP);
    moved += wrapDelta(before, body.x);
  }
  near(body.vx, TILT.speed, 0.1, "po 0,5 s prawie pełna prędkość");
  assert.ok(moved > 3, `przesunięcie ${moved} m`);
  assert.equal(body.facing, 1);
  for (let index = 0; index < 120; index += 1) stepOwl(body, { tilt: 0 }, STEP);
  assert.equal(body.vx, 0, "w martwej strefie sowa staje");
  // Przeciąganie wygrywa z przechylaniem, po nim przechylanie rusza od zera (bez dryfu).
  steerBy(body, 1);
  stepOwl(body, { tilt: -TILT.speed }, STEP);
  assert.ok(body.vx > 0, "przeciąganie w prawo mimo przechyłu w lewo");
  while (Math.abs(body.pending) > 1e-6) stepOwl(body, { tilt: -TILT.speed }, STEP);
  stepOwl(body, { tilt: -TILT.speed }, STEP);
  assert.ok(body.vx < 0 && body.vx > -2, `po przeciąganiu od zera: ${body.vx}`);
  // Klawisz wygrywa z przechylaniem.
  for (let index = 0; index < 30; index += 1) stepOwl(body, { right: true, tilt: -TILT.speed }, STEP);
  assert.ok(body.vx > 0, "klawisz → w prawo");
  // Bez przechylania (null) — zwykłe wygaszanie po klawiszu.
  stepOwl(body, { tilt: null }, STEP);
  assert.ok(body.vx > 0 && body.vx < 9);
});

test("lot: setTilt przesuwa sowę w bok, null wyłącza; działa też w Niebiańskim Oceanie", () => {
  const run = createRun({ seed: "przechyl", hazards: false, extras: false });
  for (let index = 0; index < 30; index += 1) run.update(STEP);
  run.setTilt(TILT.speed);
  let moved = 0;
  for (let index = 0; index < 120; index += 1) {
    const before = run.state.owl.x;
    run.update(STEP);
    moved += wrapDelta(before, run.state.owl.x);
  }
  assert.ok(moved > 6, `w prawo o ${moved} m w 1 s`);
  run.setTilt(Number.NaN);
  assert.equal(run.state.keys.tilt, null);
  run.setTilt(-TILT.speed);
  run.giveOcean();
  moved = 0;
  for (let index = 0; index < 120; index += 1) {
    const before = run.state.owl.x;
    run.update(STEP);
    moved += wrapDelta(before, run.state.owl.x);
  }
  assert.equal(run.state.phase, "ocean");
  assert.ok(moved < -6, `w oceanie w lewo o ${moved} m`);
});
