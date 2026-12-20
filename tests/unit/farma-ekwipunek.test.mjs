// Sowia Farma — ekwipunek (Analiza 8, rozdz. 12 i 13; etap F6): rysowane ikony każdego przedmiotu i narzędzia (bez
// wartości nieskończonych, z pamięci po kluczu i rozmiarze), grupy plecaka, zasięg zraszaczy i strachów do podglądu.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FERTILIZERS, PREMIUM_TOOLS, SCARECROWS, SPECIALS, SPRINKLERS } from "../../SowiaFarma/data/items.js";
import { PLANTS } from "../../SowiaFarma/data/plants.js";
import { hasArt } from "../../SowiaFarma/render/art/plants.js";
import { paintToolIcon } from "../../SowiaFarma/render/art/items.js";
import { createItemPainter } from "../../SowiaFarma/render/items.js";
import { deviceCoverage } from "../../SowiaFarma/sim/actions.js";
import { coords, indexAt, tilesOf } from "../../SowiaFarma/sim/areas.js";
import { bagGroup, groupItems } from "../../SowiaFarma/sim/bag.js";
import { defaultState } from "../../SowiaFarma/state.js";

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, stroke: 0, image: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  const gradient = { addColorStop: noop };
  return {
    calls,
    fill: () => (calls.fill += 1),
    stroke: () => (calls.stroke += 1),
    drawImage: (...values) => {
      check(...values.slice(1));
      calls.image += 1;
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
    setLineDash: noop,
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  };
}

// Malarz przedmiotów z atrapami płócien i roślin (zapisuje, o co proszono).
function painterWithFakes() {
  const contexts = [];
  const plantCalls = [];
  const crops = {
    canvasFor(plantId, stage, px) {
      plantCalls.push({ plantId, stage, px });
      return { width: Math.ceil(px * 1.4), height: Math.ceil(px * 1.7) };
    },
  };
  const createCanvas = (width, height) => {
    const context = fakeContext();
    contexts.push(context);
    return { width, height, getContext: () => context };
  };
  return { painter: createItemPainter({ crops, createCanvas }), contexts, plantCalls };
}

// Wszystkie klucze przedmiotów gry (nasiona, sadzonki, plony z jakością i reszta katalogów).
const allItemKeys = () => {
  const keys = [];
  for (const plant of PLANTS) {
    keys.push(`nasiona:${plant.id}`, `sadzonka:${plant.id}`);
    for (const quality of ["", ":2", ":3"]) keys.push(`plon:${plant.id}${quality}`);
  }
  for (const id of Object.keys(FERTILIZERS)) keys.push(`nawoz:${id}`);
  for (const level of Object.keys(SPRINKLERS)) keys.push(`zraszacz:${level}`);
  for (const level of Object.keys(SCARECROWS)) keys.push(`strach:${level}`);
  for (const id of Object.keys(SPECIALS)) keys.push(id);
  return keys;
};

test("ekwipunek F6: każdy przedmiot ma rysowaną ikonę bez błędów (rośliny bez rysunku F3 — z painter-a roślin)", () => {
  const { painter, contexts, plantCalls } = painterWithFakes();
  for (const key of allItemKeys()) {
    const before = contexts.length;
    const canvas = painter.canvasFor(key, 68);
    assert.equal(canvas.width, 68, key);
    assert.equal(contexts.length, before + 1, `${key}: nowe płótno`);
    const { calls } = contexts.at(-1);
    assert.ok(calls.fill + calls.stroke + calls.image >= 1, `${key}: coś narysowane`);
    assert.equal(calls.bad, 0, `${key}: wartości nieskończone`);
  }
  // Plony i nasiona roślin pola i ogrodu mają własne rysunki F3 — painter roślin tylko dla pozostałych.
  const viaPainter = new Set(plantCalls.map((call) => call.plantId));
  for (const plant of PLANTS) {
    if (hasArt(plant.id)) continue;
    assert.ok(viaPainter.has(plant.id), `${plant.id}: obrazek z painter-a roślin`);
  }
  assert.ok(plantCalls.every((call) => call.stage === 4 || call.stage === 2));
  // Sadzonki — młoda roślina (etap 2) z painter-a roślin, także dla roślin z rysunkiem F3.
  assert.ok(plantCalls.some((call) => call.stage === 2));
});

test("ekwipunek F6: ikony z pamięci — ten sam klucz i rozmiar to to samo płótno", () => {
  const { painter } = painterWithFakes();
  const first = painter.canvasFor("plon:marchew:3", 68);
  assert.equal(painter.canvasFor("plon:marchew:3", 68), first);
  assert.notEqual(painter.canvasFor("plon:marchew:3", 80), first);
  assert.notEqual(painter.canvasFor("plon:marchew", 68), first);
  assert.equal(painter.stats().drawn, 3);
  assert.equal(painter.toolCanvas("konewka", 2, null, 68), painter.toolCanvas("konewka", 2, null, 68));
  assert.equal(painter.bagCanvas("prawie", 68), painter.bagCanvas("ok", 68), "prawie pełny — ta sama ikona");
  assert.notEqual(painter.bagCanvas("pelny", 68), painter.bagCanvas("ok", 68));
});

test("ekwipunek F6: narzędzia na każdym poziomie (z tęczowym) i narzędzia za Wypluffki rysują się bez błędów", () => {
  for (const tool of ["konewka", "motyka", "sierp"]) {
    for (let level = 0; level <= 4; level += 1) {
      const context = fakeContext();
      assert.equal(paintToolIcon(context, tool, level), true);
      assert.ok(context.calls.fill >= 2, `${tool} ${level}`);
      assert.equal(context.calls.bad, 0, `${tool} ${level}`);
    }
  }
  for (const [id, info] of Object.entries(PREMIUM_TOOLS)) {
    const context = fakeContext();
    assert.equal(paintToolIcon(context, info.tool, info.level, id), true);
    assert.ok(context.calls.fill >= 3, id);
    assert.equal(context.calls.bad, 0, id);
  }
  assert.equal(paintToolIcon(fakeContext(), "worek", 0), false, "worek nie ma miejsca na pasku");
});

test("ekwipunek F6: plecak w grupach — nasiona, plony, kwiaty, nawozy, urządzenia, specjalne; w grupie alfabetycznie", () => {
  assert.equal(bagGroup("nasiona:marchew"), "nasiona");
  assert.equal(bagGroup("plon:marchew:2"), "plony");
  assert.equal(bagGroup("plon:tulipan"), "kwiaty");
  assert.equal(bagGroup("nawoz:kompost"), "nawozy");
  assert.equal(bagGroup("strach:2"), "urzadzenia");
  assert.equal(bagGroup("trufla"), "specjalne");
  const groups = groupItems({
    trufla: 1,
    "plon:rzodkiewka": 3,
    "plon:marchew": 2,
    "nasiona:marchew": 5,
    "zraszacz:1": 1,
    "nawoz:jakosc": 0,
  });
  assert.deepEqual(
    groups.map((entry) => entry.group.id),
    ["nasiona", "plony", "urzadzenia", "specjalne"],
  );
  assert.deepEqual(groups[1].keys, ["plon:marchew", "plon:rzodkiewka"]);
});

test("ekwipunek F6: zasięg zraszaczy i strachów do podglądu — tak jak podlewa noc i omijają gołębie", () => {
  const state = defaultState("f-ekwipunek");
  const pole = state.areas.pole;
  const center = indexAt(pole, 2, 2);
  tilesOf(pole)[center].obj = "zraszacz:1";
  const water = deviceCoverage(state, "zraszacz");
  const expected = [
    [3, 2],
    [1, 2],
    [2, 3],
    [2, 1],
  ].map(([x, y]) => indexAt(pole, x, y));
  assert.deepEqual(
    [...water.pole].sort((a, b) => a - b),
    expected.sort((a, b) => a - b),
  );
  assert.equal(deviceCoverage(state, "strach").pole, undefined, "bez strachów — nic");
  // Strach-sowa (promień 3): kafelki w kole, bez kafelka strachu i bez kafelka zraszacza (to też urządzenie, ale
  // innego rodzaju — gołębie go omijają razem z grządką).
  const corner = indexAt(pole, 0, 0);
  tilesOf(pole)[corner].obj = "strach:2";
  const guard = deviceCoverage(state, "strach").pole;
  assert.equal(guard.has(corner), false);
  for (const [index] of tilesOf(pole).entries()) {
    const { x, y } = coords(pole, index);
    assert.equal(guard.has(index), index !== corner && Math.hypot(x, y) <= SCARECROWS[2].radius, `${x},${y}`);
  }
});
