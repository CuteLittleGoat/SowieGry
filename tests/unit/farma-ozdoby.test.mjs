// Sowia Farma — ozdoby z Przytulnego Gniazdka, etap F12 (uwaga właściciela z 2026-12-03: „Dodaj więcej elementów
// customizacyjnych na farmie, szklarni i w mieście.”): katalog (slot, miejsce, cena, identyfikatory ASCII), Gniazdko
// w grupach, zakup ustawia ozdobę, „Zdejmij” chowa (łóżka nie), zapis pamięta, każda ozdoba rysuje się na farmie,
// w szklarni i w Sowiogrodzie bez błędów — i rysunek się zmienia.
import assert from "node:assert/strict";
import { test } from "node:test";
import { DECOR, DECOR_PLACES, DECOR_SLOTS } from "../../SowiaFarma/data/items.js";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { sceneFor } from "../../SowiaFarma/data/scenes.js";
import { TOWN } from "../../SowiaFarma/data/town.js";
import * as ground from "../../SowiaFarma/render/ground.js";
import { drawInterior } from "../../SowiaFarma/render/interior.js";
import { drawTown } from "../../SowiaFarma/render/town.js";
import { buy, clearDecor, shopOffers } from "../../SowiaFarma/sim/economy.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

function fakeContext() {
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

const NEW_PLACES = ["farma", "szklarnia", "miasto"];

function paint(state) {
  const farm = fakeContext();
  ground.drawTerrain(farm, FARM, state, 0, 0, FARM.w - 1, FARM.h - 1);
  for (const building of FARM.buildings) ground.drawBuilding(farm, building, state);
  for (const object of FARM.objects) ground.drawObject(farm, object, { decor: state.decor });
  ground.drawFarmDecor(farm, FARM, state);
  const inside = fakeContext();
  drawInterior(inside, sceneFor("szklarnia", state), state);
  const town = fakeContext();
  drawTown(town, TOWN, state);
  return { farm: farm.calls, inside: inside.calls, town: town.calls };
}

test("katalog ozdób F12: każda ma slot z listy, miejsce, cenę i identyfikator bez polskich znaków", () => {
  const added = Object.entries(DECOR).filter(([, info]) => NEW_PLACES.includes(info.place) && info.price >= 150);
  assert.ok(added.length >= 25, `ozdób: ${added.length}`);
  for (const [key, info] of Object.entries(DECOR)) {
    assert.ok(DECOR_SLOTS.includes(info.slot), key);
    assert.ok(/^[a-z0-9:-]+$/.test(key), key);
    assert.ok(!info.place || DECOR_PLACES[info.place], key);
  }
  for (const place of NEW_PLACES)
    assert.ok(
      Object.values(DECOR).some((info) => info.place === place),
      place,
    );
  const state = defaultState("f-ozdoby");
  for (const slot of DECOR_SLOTS) assert.equal(state.decor[slot], slot === "spanie" ? "spanie:lozko" : null, slot);
});

test("Gniazdko: wszystkie ozdoby w sprzedaży, zakup ustawia, „Zdejmij” chowa (łóżka nie), zapis pamięta", () => {
  const state = defaultState("f-ozdoby2");
  state.money = 100000;
  state.town.hearts = 100;
  const offers = shopOffers(state, "gniazdko").filter((offer) => offer.kind === "decor");
  for (const [key, info] of Object.entries(DECOR))
    if (info.price > 0)
      assert.ok(
        offers.some((offer) => offer.key === key),
        key,
      );
  for (const key of ["plac:fontanna", "rama:rozowa", "donice:niebieskie", "choragiewki-miasto:kolorowe"]) {
    assert.ok(buy(state, "gniazdko", key).ok, key);
    assert.equal(state.decor[DECOR[key].slot], key);
  }
  assert.ok(buy(state, "gniazdko", "plac:posag").ok);
  assert.equal(state.decor.plac, "plac:posag");
  assert.ok(clearDecor(state, "rama").ok);
  assert.equal(state.decor.rama, null);
  assert.equal(clearDecor(state, "spanie").ok, false);
  assert.equal(clearDecor(state, "nic").ok, false);
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(loaded.decor.plac, "plac:posag");
  assert.equal(loaded.decor.donice, "donice:niebieskie");
  assert.ok(loaded.decor.owned.includes("rama:rozowa"));
  // Ozdoba, której nie kupiono, nie wchodzi z zapisu.
  const cheat = loadState({
    ...JSON.parse(JSON.stringify(state)),
    decor: { ...state.decor, lampki: "lampki:szklarnia" },
  });
  assert.equal(cheat.decor.lampki, null);
});

test("każda ozdoba rysuje się na farmie, w szklarni i w Sowiogrodzie bez błędów i zmienia rysunek", () => {
  const plain = defaultState("f-ozdoby3");
  plain.levels.szklarnia = 1;
  const before = paint(plain);
  for (const [key, info] of Object.entries(DECOR)) {
    if (
      !NEW_PLACES.includes(info.place) ||
      ![
        "plot",
        "skrzynka",
        "lawka",
        "karmnik",
        "plac",
        "hustawka",
        "girlanda",
        "rabatka",
        "wycieraczka",
        "choragiewki",
        "rama",
        "lampki",
        "podloga",
        "tabliczka",
        "zegar",
        "donice",
        "choragiewki-miasto",
        "lawka-port",
        "latarnie",
      ].includes(info.slot)
    )
      continue;
    const state = defaultState("f-ozdoby3");
    state.levels.szklarnia = 1;
    state.decor.owned.push(key);
    state.decor[info.slot] = key;
    const after = paint(state);
    for (const where of ["farm", "inside", "town"]) assert.equal(after[where].bad, 0, `${key} ${where}`);
    const changed = ["farm", "inside", "town"].some(
      (where) => after[where].fill !== before[where].fill || after[where].fills.join() !== before[where].fills.join(),
    );
    assert.ok(changed, `${key} nic nie zmienia na rysunku`);
  }
  const signed = defaultState("f-ozdoby4");
  signed.levels.szklarnia = 1;
  signed.decor.owned.push("tabliczka:szklarnia");
  signed.decor.tabliczka = "tabliczka:szklarnia";
  assert.ok(paint(signed).farm.text.includes("Szklarnia Sówki"));
});
