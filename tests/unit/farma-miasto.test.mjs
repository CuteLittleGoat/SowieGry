// Sowia Farma — ulica Sowiogrodu (Analiza 8, rozdz. 11, makieta C; etap F5): każdy sklep z SHOPS ma swój budynek albo
// obiekt na ulicy, drzwi w rzędzie fasad, przed każdym sklepem, tablicą, straganem i humbakiem da się stanąć i dojść od
// wejścia, woda w porcie jest zajęta, a pomost wolny; rysunki ulicy (zamknięte sklepy z kłódką rangi, tablica z
// karteczkami, pogoda) bez błędów; podpowiedź na ulicy.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SHOPS } from "../../SowiaFarma/data/npcs.js";
import { PORT_X, TOWN, shopBuilding } from "../../SowiaFarma/data/town.js";
import { drawTown, npcGoat, npcOwl, npcWhale } from "../../SowiaFarma/render/town.js";
import { defaultState } from "../../SowiaFarma/state.js";
import { hintFor } from "../../SowiaFarma/ui/texts.js";
import { findPath, spotAt, standTile, walkable } from "../../SowiaFarma/world/tilemap.js";

// Świeży stan Farmy z ustalonym ziarnem.
const fresh = () => defaultState("f-miasto");

// Miejsce przed rzeczą (x, y) w miasteczku jest do przejścia i prowadzi tam droga od wejścia.
function reachable(state, x, y, label) {
  const stand = standTile(TOWN, state, x, y);
  assert.equal(walkable(TOWN, state, stand.x, stand.y), true, `${label}: miejsce przed`);
  assert.ok(findPath(TOWN, state, TOWN.entry, stand), `${label}: droga od wejścia`);
  return stand;
}

test("ulica: każdy sklep ma budynek albo obiekt; drzwi w rzędzie fasad, przed nimi bruk; wszystko osiągalne od wejścia", () => {
  const state = fresh();
  assert.equal(TOWN.kind, "miasto");
  assert.equal(walkable(TOWN, state, TOWN.entry.x, TOWN.entry.y), true);
  for (const id of Object.keys(SHOPS)) {
    if (id === "targ") {
      assert.ok(TOWN.objects.some((object) => object.kind === "stall"));
      assert.ok(TOWN.objects.some((object) => object.kind === "whale"));
      continue;
    }
    if (id === "tablica") {
      assert.ok(TOWN.objects.some((object) => object.kind === "board"));
      continue;
    }
    const building = shopBuilding(id);
    assert.ok(building, id);
    const [doorX, doorY] = building.door;
    assert.equal(spotAt(TOWN, state, doorX, doorY).kind, "door", id);
    assert.equal(spotAt(TOWN, state, building.x, 3).building.shop, id, `${id}: fasada`);
    const stand = reachable(state, doorX, doorY, id);
    assert.deepEqual(stand, { x: doorX, y: doorY + 1 }, `${id}: Sówka staje przed drzwiami`);
  }
  for (const object of TOWN.objects) reachable(state, object.x, object.y, object.id);
  // Budynki się nie nakładają i mieszczą się na ulicy.
  const taken = new Set();
  for (const building of TOWN.buildings)
    for (let x = building.x; x < building.x + building.w; x += 1) {
      assert.ok(!taken.has(x), `${building.id}: kolumna ${x}`);
      taken.add(x);
      assert.ok(x < PORT_X, `${building.id}: przed portem`);
    }
});

test("port: woda zajęta, pomost i nabrzeże wolne; niebo i skrzynki z kwiatami zajęte; drogowskaz na farmę", () => {
  const state = fresh();
  for (const pool of TOWN.water)
    for (let y = pool.y; y < pool.y + pool.h; y += 1)
      for (let x = pool.x; x < pool.x + pool.w; x += 1) {
        const spot = spotAt(TOWN, state, x, y);
        assert.ok(spot.kind === "wall" || spot.kind === "object", `woda (${x}, ${y})`);
        assert.equal(walkable(TOWN, state, x, y), false);
      }
  for (let y = TOWN.pier.y; y < TOWN.pier.y + TOWN.pier.h; y += 1)
    for (let x = TOWN.pier.x; x < TOWN.pier.x + TOWN.pier.w; x += 1)
      assert.equal(walkable(TOWN, state, x, y), true, `pomost (${x}, ${y})`);
  assert.equal(walkable(TOWN, state, 5, 1), false, "niebo");
  assert.equal(walkable(TOWN, state, 5, TOWN.h - 1), false, "kwiaty");
  assert.equal(walkable(TOWN, state, 12, 6), true, "bruk");
  assert.equal(TOWN.objects.find((object) => object.kind === "farmSign").x, 0);
  assert.deepEqual(TOWN.door, [10, 24], "drogowskaz na farmie");
  assert.match(hintFor(state, { place: "miasto" }), /Stuknij sklep/);
});

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, stroke: 0, text: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  return {
    calls,
    fill: () => (calls.fill += 1),
    stroke: () => (calls.stroke += 1),
    fillText: (...values) => {
      check(...values);
      calls.text += 1;
    },
    fillRect: noop,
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
    // Palenisko Kuźni (K6) — gradient.
    createRadialGradient: (...values) => (check(...values), { addColorStop: noop }),
    createLinearGradient: (...values) => (check(...values), { addColorStop: noop }),
  };
}

test("rysunki ulicy: sklepy otwarte i zamknięte (kłódka rangi), mieszkańcy, tablica, port i pogoda — bez błędów", () => {
  for (const hearts of [0, 3, 10, 40]) {
    for (const weather of ["slonce", "deszcz", "snieg", "tecza"]) {
      const state = fresh();
      state.town.hearts = hearts;
      state.weather.today = weather;
      state.market.hit = hearts ? "marchew" : null;
      const context = fakeContext();
      drawTown(context, TOWN, state);
      assert.ok(context.calls.fill > 200, `${hearts} serc, ${weather}`);
      assert.ok(context.calls.text >= 6, "szyldy i napisy");
      assert.equal(context.calls.bad, 0, `${hearts} serc, ${weather}`);
    }
  }
  const context = fakeContext();
  for (const kind of ["pojdzka", "puchacz", "plomykowka", "uszatka"]) npcOwl(context, 3, 4.9, kind);
  npcGoat(context, 3, 4.9);
  npcWhale(context, 34, 6);
  assert.equal(context.calls.bad, 0);
});
