// Sowia Farma — wnętrza domu i szklarni (Analiza 8, rozdz. 7, 8.6, 13.4–13.5; etap F4): pokoje domu na każdym poziomie
// rozbudowy (miejsca na rośliny z zapisu mają swoje kafelki, do każdej doniczki i mebla da się dojść od drzwi),
// szklarnia w każdym rozmiarze (stoły mieszczą się na podłodze, palmiarnia i staw się nie nakładają), kafelki wnętrza
// (ściany zajęte, doniczka to „grządka” przed którą się staje, meble na kilku kafelkach), podpowiedzi we wnętrzach,
// rysowanie wnętrz bez błędów i linia parapetu = linia ziemi rośliny (doniczka stoi dnem na desce — uwaga D1a).
import assert from "node:assert/strict";
import { test } from "node:test";
import { DECOR } from "../../SowiaFarma/data/items.js";
import { FARM } from "../../SowiaFarma/data/maps.js";
import {
  HOUSE_SLOT_TILES,
  ROOM_W,
  greenhouseScene,
  houseScene,
  sceneFor,
  slotSurface,
} from "../../SowiaFarma/data/scenes.js";
import { DOM_SLOTS, SZKLARNIA_SIZES } from "../../SowiaFarma/data/upgrades.js";
import { GROUND_LINE } from "../../SowiaFarma/render/crops.js";
import { SILL_TOP, drawInterior, drawSlot } from "../../SowiaFarma/render/interior.js";
import { syncAreas, tilesOf } from "../../SowiaFarma/sim/areas.js";
import { defaultState } from "../../SowiaFarma/state.js";
import { hintFor } from "../../SowiaFarma/ui/texts.js";
import {
  areaTileWorld,
  findPath,
  forageTile,
  pestAt,
  spotAt,
  standTile,
  walkable,
} from "../../SowiaFarma/world/tilemap.js";

// Farma z poziomami budynków `levels` (obszary dopasowane).
function stateWith(levels) {
  const state = defaultState("f-wnetrza");
  Object.assign(state.levels, levels);
  syncAreas(state);
  return state;
}

/** Do kafelka obok miejsca (stanie przed doniczką / meblem) da się dojść od drzwi wejściowych. */
function reachable(scene, state, x, y) {
  const stand = standTile(scene, state, x, y);
  assert.equal(walkable(scene, state, stand.x, stand.y), true, `(${x}, ${y}): miejsce, na którym się staje`);
  const path = findPath(scene, state, scene.entry, stand);
  assert.ok(path, `(${x}, ${y}): droga od drzwi`);
}

test("dom: pokoje obok siebie (Chatka → Oranżeria), każda doniczka z zapisu ma kafelek, do wszystkiego dojdziesz od drzwi", () => {
  for (let level = 0; level <= 4; level += 1) {
    // Z gablotą na skamieniałości (K6) i piekarnikiem w Kuchni (etap 4, KU3) — meble po ulepszeniu też muszą być
    // osiągalne.
    const state = stateWith({ dom: level, gablota: 1, piekarnik: 1 });
    const scene = houseScene(level);
    assert.equal(scene.kind, "dom");
    assert.equal(scene.w, ROOM_W * (level + 1));
    assert.equal(scene.rooms.length, level + 1);
    assert.deepEqual(
      scene.slots.map((slot) => slot.id),
      DOM_SLOTS.slice(0, level + 1).flat(),
    );
    assert.deepEqual(
      tilesOf(state.areas.dom).map((slot) => slot.id),
      scene.slots.map((slot) => slot.id),
      "miejsca w zapisie = miejsca na scenie",
    );
    const taken = new Set();
    for (const slot of scene.slots) {
      assert.ok(slot.x >= 0 && slot.x < scene.w && slot.y >= 0 && slot.y < scene.h - 1, slot.id);
      assert.ok(!taken.has(`${slot.x},${slot.y}`), `${slot.id}: kafelek zajęty dwa razy`);
      taken.add(`${slot.x},${slot.y}`);
      const spot = spotAt(scene, state, slot.x, slot.y);
      assert.equal(spot.kind, "area", slot.id);
      assert.equal(spot.areaId, "dom");
      assert.equal(tilesOf(state.areas.dom)[spot.index].id, slot.id);
      assert.ok(spot.slot, `${slot.id}: miejsce nazwane`);
      assert.equal(walkable(scene, state, slot.x, slot.y), false, `${slot.id}: na doniczce się nie staje`);
      assert.deepEqual(areaTileWorld(scene, state, "dom", spot.index), { x: slot.x, y: slot.y });
      reachable(scene, state, slot.x, slot.y);
    }
    assert.equal(walkable(scene, state, scene.entry.x, scene.entry.y), true, "wejście");
    // Lokator z eventu (`reward`) stoi w domu tylko z nagrodą — osobny test w farma-lokator.test.mjs.
    for (const object of scene.objects.filter((entry) => !entry.reward)) {
      for (let dy = 0; dy < object.h; dy += 1)
        for (let dx = 0; dx < object.w; dx += 1)
          assert.equal(spotAt(scene, state, object.x + dx, object.y + dy).object?.id, object.id, object.id);
      reachable(scene, state, object.x, object.y);
    }
    assert.equal(
      scene.objects.some((object) => object.kind === "tv"),
      level >= 1,
      "telewizor od Dużego pokoju",
    );
    assert.equal(
      scene.objects.some((object) => object.kind === "stove"),
      level >= 2,
      "kuchenka od Kuchni",
    );
    // Ściany: tylna (3 rzędy) i przednia (ostatni rząd) — zajęte.
    assert.equal(spotAt(scene, state, 1, 0).kind, "wall");
    assert.equal(spotAt(scene, state, 6, scene.h - 1).kind, "wall");
    assert.equal(walkable(scene, state, 6, scene.h - 1), false);
  }
  // Parapety i półki: doniczka stoi na desce; donice oranżerii — na podłodze.
  assert.equal(slotSurface("parapet-1"), "parapet");
  assert.equal(slotSurface("polka-3"), "polka");
  assert.equal(slotSurface("strych-2"), "polka");
  assert.equal(slotSurface("donica-8"), "podloga");
  assert.equal(Object.keys(HOUSE_SLOT_TILES).length, DOM_SLOTS.flat().length);
  // Na drzwiach wyjściowych się nie staje — Sówka staje nad nimi.
  const state = stateWith({});
  const scene = houseScene(0);
  assert.deepEqual(standTile(scene, state, 3, scene.h - 1), { x: 3, y: scene.h - 2 });
  assert.deepEqual(scene.door, [3, 19]);
  assert.equal(FARM.buildings.find((building) => building.id === "dom").door[0], scene.door[0]);
});

test("szklarnia: stoły w każdym rozmiarze mieszczą się na podłodze; palmiarnia i staw obok, bez nakładania", () => {
  for (let level = 1; level < SZKLARNIA_SIZES.length; level += 1) {
    for (const [palmiarnia, akwarium] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ]) {
      const levels = { szklarnia: level, palmiarnia, akwarium };
      const state = stateWith(levels);
      const scene = greenhouseScene(levels);
      const [gw, gh] = SZKLARNIA_SIZES[level];
      assert.equal(state.areas.szklarnia.w, gw);
      const label = `${gw}×${gh} palma ${palmiarnia} staw ${akwarium}`;
      const taken = new Set();
      for (let index = 0; index < gw * gh; index += 1) {
        const tile = areaTileWorld(scene, state, "szklarnia", index);
        assert.ok(tile.y >= scene.walls && tile.y < scene.h - 1 && tile.x >= 0 && tile.x < scene.w, label);
        assert.equal(walkable(scene, state, tile.x, tile.y), true, `${label}: stół (${tile.x}, ${tile.y})`);
        taken.add(`${tile.x},${tile.y}`);
      }
      assert.equal(scene.slots.length, (palmiarnia ? 6 : 0) + (akwarium ? 4 : 0), label);
      for (const slot of scene.slots) {
        assert.ok(!taken.has(`${slot.x},${slot.y}`), `${label}: ${slot.id} na stole`);
        taken.add(`${slot.x},${slot.y}`);
        assert.ok(slot.y >= scene.walls && slot.y < scene.h - 1 && slot.x < scene.w, `${label}: ${slot.id}`);
        const spot = spotAt(scene, state, slot.x, slot.y);
        assert.equal(spot.areaId, slot.areaId, `${label}: ${slot.id}`);
        reachable(scene, state, slot.x, slot.y);
      }
      const exit = scene.objects.find((object) => object.kind === "exit");
      assert.equal(exit.y, scene.h - 1);
      assert.equal(walkable(scene, state, scene.entry.x, scene.entry.y), true, label);
      assert.ok(findPath(scene, state, scene.entry, areaTileWorld(scene, state, "szklarnia", 0)), label);
    }
  }
  // Ta sama scena z pamięci dla tych samych poziomów; inna po rozbudowie.
  const one = sceneFor("szklarnia", stateWith({ szklarnia: 2 }));
  assert.equal(sceneFor("szklarnia", stateWith({ szklarnia: 2 })), one);
  assert.notEqual(sceneFor("szklarnia", stateWith({ szklarnia: 3 })), one);
  assert.equal(sceneFor("dom", stateWith({ dom: 1 })).w, 16);
});

test("wnętrza: bez szkodników i dzikich nasion; podpowiedzi o doniczkach i stołach", () => {
  const state = stateWith({ dom: 1, szklarnia: 1 });
  state.pests.pigeons = [{ areaId: "pole", index: 0 }];
  state.pests.boars = { count: 2 };
  const house = sceneFor("dom", state);
  for (let y = 0; y < house.h; y += 1)
    for (let x = 0; x < house.w; x += 1) assert.equal(pestAt(house, state, x, y), null);
  assert.equal(forageTile(house, 0), null);
  // Dom: sucha doniczka → podpowiedź o podlaniu; po podlaniu — co tu można zrobić.
  assert.match(hintFor(state, { place: "dom" }), /Doniczka sucha/);
  for (const slot of tilesOf(state.areas.dom)) slot.wet = 3;
  assert.match(hintFor(state, { place: "dom" }), /skrzynię/);
  assert.match(hintFor(state, { place: "szklarnia" }), /Stoły jak grządki/);
});

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, stroke: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  return {
    calls,
    fill: () => (calls.fill += 1),
    stroke: () => (calls.stroke += 1),
    fillRect: noop,
    fillText: noop,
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
    setLineDash: noop,
  };
}

test("wnętrza: rysunki wszystkich pokoi, mebli z Gniazdka, pogody za oknem i miejsc na rośliny bez błędów", () => {
  // Doniczka stoi dnem na desce: deska parapetu na linii ziemi rośliny.
  assert.equal(SILL_TOP, GROUND_LINE);
  const sleepSpots = Object.keys(DECOR).filter((key) => DECOR[key].slot === "spanie");
  for (let level = 0; level <= 4; level += 1) {
    for (const weather of ["slonce", "deszcz", "snieg", "tecza", "mgla", "burza"]) {
      const state = stateWith({ dom: level, antena: 1 });
      state.weather.today = weather;
      state.weather.upcoming = [weather, "slonce", "wiatr"];
      state.decor = {
        ...state.decor,
        spanie: sleepSpots[level % sleepSpots.length],
        tapeta: ["tapeta:kwiatki", "tapeta:paski", "tapeta:gwiazdki", null][level % 4],
        dywan: level % 2 ? "dywan:okragly" : "dywan:marchewki",
        lampa: "lampa:dynia",
      };
      const context = fakeContext();
      drawInterior(context, sceneFor("dom", state), state);
      assert.ok(context.calls.fill > 50, `dom ${level}, ${weather}`);
      assert.equal(context.calls.bad, 0, `dom ${level}, ${weather}`);
    }
  }
  const greenhouse = stateWith({ szklarnia: 5, palmiarnia: 1, akwarium: 1 });
  const context = fakeContext();
  const scene = sceneFor("szklarnia", greenhouse);
  drawInterior(context, scene, greenhouse);
  for (const surface of ["parapet", "polka", "podloga", "donica", "staw"])
    for (const tile of [{}, { plant: "monstera", wet: 3 }, { plant: "monstera" }])
      drawSlot(context, { x: 2, y: 2, surface }, tile);
  assert.ok(context.calls.fill > 50);
  assert.equal(context.calls.bad, 0);
});
