// Sowia Farma — grafiki etapu F3 (Analiza 8, rozdz. 16.3; zaakceptowane 2026-11-30 — obrazek ze skryptu scripts/farma-grafiki.cjs):
// każda roślina pola i ogrodu ma własny rysunek i obrazek plonu, wszystkie etapy rysują się bez błędów (bez wartości
// nieskończonych), rośliny bez rysunku F3 (szklarnia, dom…) zostają przy rysunkach Ogrodów / rodzin, a podłoże
// (render/ground.js) rysuje całą mapę, płoty, budynki na każdym poziomie, kafelki grządek, obiekty i urządzenia.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { PLANTS, plantById } from "../../SowiaFarma/data/plants.js";
import * as ground from "../../SowiaFarma/render/ground.js";
import { hash, shade } from "../../SowiaFarma/render/art/kit.js";
import { PLANT_ART, hasArt, paintFarmPlant, paintProduce } from "../../SowiaFarma/render/art/plants.js";
import { paintPlant } from "../../SowiaFarma/render/crops.js";
import { syncAreas } from "../../SowiaFarma/sim/areas.js";
import { defaultState } from "../../SowiaFarma/state.js";

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, stroke: 0, fillRect: 0, text: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  const gradient = { addColorStop() {} };
  return {
    calls,
    fill: () => (calls.fill += 1),
    stroke: () => (calls.stroke += 1),
    fillRect: (...values) => {
      check(...values);
      calls.fillRect += 1;
    },
    fillText: (...values) => {
      check(...values);
      calls.text += 1;
    },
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
    measureText: () => ({ width: 10 }),
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  };
}

// Rośliny z rysunkiem F3: całe pole i ogród oraz — od etapu R5 (Analiza 12) — nowe rośliny szklarni, palmiarni i domu,
// a od etapu R6 — niezwykłe rośliny szklarni i stawu.
const R5_INDOOR = ["marakuja", "kiwi", "mango", "awokado", "aloes", "grubosz"];
const R6_INDOOR = ["chmurkowiec", "lampionowiec", "liliaHumbaczka"];
// Etap 4 (Z1): rośliny-zwierzątka z Zagrody (render/art/zagroda.js) — 4 w Zagrodzie i Kaczeńczyk w stawie.
const ANIMALS = ["krowka", "kurka", "swinka", "owieczka", "kaczuszka"];
const outdoor = PLANTS.filter(
  (plant) =>
    plant.place === "pole" ||
    plant.place === "ogrod" ||
    R5_INDOOR.includes(plant.id) ||
    R6_INDOOR.includes(plant.id) ||
    ANIMALS.includes(plant.id),
);

test("grafiki F3: każda roślina pola i ogrodu (63 z roślinami premium i etapów R3, R4, R6 oraz 6 kozich odmian z Analizy 14), 6 roślin wnętrz z etapu R5, 3 z R6 i 5 roślin-zwierzątek z Zagrody (etap 4) ma rysunek i obrazek plonu; pozostałe — stare rysunki", () => {
  assert.equal(outdoor.length, 83);
  for (const plant of PLANTS) assert.equal(hasArt(plant.id), outdoor.includes(plant), plant.id);
  assert.equal(Object.keys(PLANT_ART).length, outdoor.length, "bez rysunków roślin spoza katalogu");
  for (const id of Object.keys(PLANT_ART)) {
    assert.ok(["round", "blade"].includes(PLANT_ART[id].sprout), `${id}: kiełek`);
    assert.equal(typeof PLANT_ART[id].draw, "function");
    assert.equal(typeof PLANT_ART[id].item, "function");
  }
});

test("grafiki F3: rośliny na etapach 0–4 (z mrugnięciem i bez) i plony rysują się bez błędów", () => {
  for (const plant of outdoor) {
    for (let stage = 0; stage <= 4; stage += 1) {
      for (const blink of [false, true]) {
        const context = fakeContext();
        assert.equal(paintFarmPlant(context, plant, stage, 50, 100, 64, blink), true);
        assert.ok(context.calls.fill + context.calls.stroke >= 2, `${plant.id}: etap ${stage}`);
        assert.equal(context.calls.bad, 0, `${plant.id}: wartości nieskończone (etap ${stage})`);
      }
    }
    const context = fakeContext();
    assert.equal(paintProduce(context, plant.id, 40, 40, 80), true);
    assert.ok(context.calls.fill + context.calls.stroke >= 2, `${plant.id}: plon`);
    assert.equal(context.calls.bad, 0, `${plant.id}: plon — wartości nieskończone`);
  }
  // Roślina bez rysunku F3 (Monstera w doniczce) i nieznana — false, rysuje stary moduł.
  assert.equal(paintFarmPlant(fakeContext(), plantById("monstera"), 4, 50, 100, 64), false);
  assert.equal(paintFarmPlant(fakeContext(), null, 2, 50, 100, 64), false);
  assert.equal(paintProduce(fakeContext(), "monstera", 40, 40, 80), false);
});

test("grafiki F3: paintPlant rysuje rośliny pola grafikami F3, a rośliny domowe — w doniczce (z rysunkiem F3 od etapu R5)", () => {
  const radish = plantById("rzodkiewka");
  const viaCrops = fakeContext();
  paintPlant(viaCrops, {}, radish, 4, 50, 100, 64, 1);
  const direct = fakeContext();
  paintFarmPlant(direct, radish, 4, 50, 100, 64, false);
  assert.deepEqual(viaCrops.calls, direct.calls, "rzodkiewka — ten sam rysunek F3");
  let shaped = 0;
  const potted = fakeContext();
  paintPlant(potted, { monstera: () => (shaped += 1) }, plantById("monstera"), 4, 50, 100, 64, 1);
  assert.ok(potted.calls.fill >= 1, "doniczka");
  assert.equal(shaped, 1, "Monstera — rysunek z Sowich Ogrodów");
  // Etap R5: Aloes (dom) z rysunkiem F3 — doniczka i rysunek F3, a Marakuja (szklarnia) — sam rysunek F3 jak na polu.
  const aloes = plantById("aloes");
  const pot = fakeContext();
  paintPlant(pot, {}, aloes, 4, 50, 100, 64, 1);
  const bare = fakeContext();
  paintFarmPlant(bare, aloes, 4, 50, 100, 64, false);
  assert.ok(pot.calls.fill > bare.calls.fill, "Aloes — doniczka pod rysunkiem");
  assert.equal(pot.calls.bad, 0);
  const vine = fakeContext();
  paintPlant(vine, {}, plantById("marakuja"), 4, 50, 100, 64, 1);
  const vineDirect = fakeContext();
  paintFarmPlant(vineDirect, plantById("marakuja"), 4, 50, 100, 64, false);
  assert.deepEqual(vine.calls, vineDirect.calls, "Marakuja — ten sam rysunek F3");
});

test("grafiki F3: podłoże rysuje mapę, płoty, budynki, kafelki, obiekty i urządzenia bez błędów", () => {
  for (const name of [
    "drawTerrain",
    "drawFence",
    "drawAreaTile",
    "drawDevice",
    "drawBuilding",
    "drawObject",
    "drawTree",
    "drawPlantBadges",
    "drop",
    "sparkle",
  ])
    assert.equal(typeof ground[name], "function", name);
  for (let plot = 0; plot <= 3; plot += 1) {
    for (const [dom, szklarnia, antena] of [
      [0, 0, 0],
      [1, 1, 1],
      [2, 2, 0],
      [3, 3, 1],
      [4, 3, 1],
    ]) {
      const state = defaultState("f-grafiki");
      Object.assign(state.levels, { plot, dom, szklarnia, antena });
      syncAreas(state);
      const context = fakeContext();
      ground.drawTerrain(context, FARM, state, 0, 0, FARM.w - 1, FARM.h - 1, 0);
      for (const building of FARM.buildings) ground.drawBuilding(context, building, state);
      for (const object of FARM.objects) ground.drawObject(context, object, { mail: plot % 2 === 0 });
      for (const [x, y] of FARM.trees) ground.drawTree(context, x, y);
      assert.ok(context.calls.fill > 500, `mapa (płot ${plot}, dom ${dom})`);
      assert.equal(context.calls.bad, 0, `mapa (płot ${plot}, dom ${dom}) — wartości nieskończone`);
    }
  }
  const context = fakeContext();
  for (const tile of [
    { t: "trawa" },
    { t: "kamien" },
    { t: "pien" },
    { t: "grzadka" },
    { t: "grzadka", wet: 1, fert: "zloty" },
    { t: "grzadka", fert: "kompost" },
    { t: "grzadka", wet: 2, fert: "wodny" },
    { t: "stol" },
  ])
    ground.drawAreaTile(context, 3, 4, tile);
  for (const kind of ["zraszacz", "strach"])
    for (let level = 1; level <= 4; level += 1)
      for (const time of [0, 1.3, 4.05]) ground.drawDevice(context, 3, 4, `${kind}:${level}`, time);
  assert.ok(context.calls.fill > 100);
  assert.equal(context.calls.bad, 0);
});

test("grafiki F3: zestaw do rysowania — powtarzalna „losowość” kafelka i odcienie kolorów", () => {
  for (let x = -3; x < 20; x += 1) {
    for (let y = -3; y < 30; y += 1) {
      const value = hash(x, y, 5);
      assert.ok(value >= 0 && value < 1);
      assert.equal(hash(x, y, 5), value);
    }
  }
  assert.notEqual(hash(1, 2, 3), hash(2, 1, 3));
  assert.equal(shade("#000000", 0.5), "rgb(128, 128, 128)");
  assert.equal(shade("#ffffff", -0.5), "rgb(128, 128, 128)");
  assert.equal(shade("#fff", -1), "rgb(0, 0, 0)");
});
