// Sowia Farma — Las za farmą, etap L5 (Analiza 13, rozdz. 3.5): Ćmia latarenka i Album ciem. Gałąź na latarenkę na
// Ćmiej polance, cały album — Lampka z ćmami w chatce (stoi, gdy miejsce na lampę puste; zajęte — tylko do
// posiadanych), przywracanie lampki przy wczytaniu, linijka karty „Poranek” i podpowiedź w Lesie.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FOREST_SCENE } from "../../SowiaFarma/data/forest-map.js";
import { GLADE_IDS, LANTERN, MOTH_IDS } from "../../SowiaFarma/data/forest.js";
import { DECOR, DECOR_SOURCES, decorSource, rewardHint } from "../../SowiaFarma/data/items.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { albumCount, hangLantern, lanternHung, openForest, restoreAlbumLamp } from "../../SowiaFarma/sim/forest.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { hintFor, morningLines } from "../../SowiaFarma/ui/texts.js";

// Las otwarty ze wszystkimi polanami (dzień `day`), album bez ostatniej ćmy `last` (pozostałe po razie).
function almostFull(day, last, seed = "f-cmy-l5") {
  const state = defaultState(seed);
  state.day = day;
  openForest(state);
  state.las.glades = [...GLADE_IDS];
  state.las.moths = Object.fromEntries(MOTH_IDS.filter((id) => id !== last).map((id) => [id, 1]));
  return state;
}

// Noce z latarenką aż do ostatniej ćmy (najwyżej `nights`). → { state, event } — zdarzenie z `complete`.
function untilComplete(state, nights = 400) {
  let current = state;
  for (let night = 0; night < nights; night += 1) {
    hangLantern(current);
    const next = advanceDay(current, { cozy: true });
    current = next.state;
    const event = next.events.find((entry) => entry.type === "moths" && entry.complete);
    if (event) return { state: current, event };
  }
  return { state: current, event: null };
}

test("L5: gałąź na latarenkę stoi na Ćmiej polance, na wolnym kafelku", () => {
  const branch = FOREST_SCENE.objects.find((object) => object.kind === "lanternBranch");
  assert.ok(branch, "gałąź na mapie");
  assert.equal(branch.glade, "polanka");
  const [from, to] = FOREST_SCENE.forest.glades.polanka;
  assert.ok(branch.y >= from && branch.y <= to);
  const taken = [
    ...FOREST_SCENE.trees,
    ...Object.values(FOREST_SCENE.forest.spots).flat(),
    ...Object.values(FOREST_SCENE.forest.perches).flat(),
    ...FOREST_SCENE.objects.filter((object) => object !== branch).map((object) => [object.x, object.y]),
  ];
  assert.ok(!taken.some(([x, y]) => x === branch.x && y === branch.y), "kafelek wolny");
});

test("L5: Lampka z ćmami — ozdoba z Lasu bez ceny, z podpowiedzią, Przytulność jak Lampa-dynia", () => {
  const lamp = DECOR[LANTERN.decor];
  assert.equal(lamp.slot, "lampa");
  assert.equal(lamp.price, null);
  assert.equal(decorSource(LANTERN.decor), "las");
  assert.ok(DECOR_SOURCES.las.label.length > 5);
  assert.ok(rewardHint(LANTERN.decor).includes("Album"));
  assert.ok(lamp.cozy <= DECOR["lampa:dynia"].cozy);
});

test("L5: cały album — Lampka z ćmami do posiadanych i od razu w chatce (miejsce na lampę puste)", () => {
  const { state, event } = untilComplete(almostFull(3, "pizamowa"));
  assert.ok(event, "album skończony");
  assert.equal(event.decor, LANTERN.decor);
  assert.equal(albumCount(state), MOTH_IDS.length);
  assert.ok(state.decor.owned.includes(LANTERN.decor));
  assert.equal(state.decor.lampa, LANTERN.decor);
  // Kolejne noce: lampka nie dochodzi drugi raz.
  hangLantern(state);
  const later = advanceDay(state, { cozy: true }).state;
  assert.equal(later.decor.owned.filter((key) => key === LANTERN.decor).length, 1);
});

test("L5: cały album przy innej lampie w chatce — lampka tylko do posiadanych, stara lampa zostaje", () => {
  const start = almostFull(3, "poduszkowa", "f-cmy-l5b");
  start.decor.owned.push("lampa:dynia");
  start.decor.lampa = "lampa:dynia";
  const { state, event } = untilComplete(start);
  assert.ok(event);
  assert.ok(state.decor.owned.includes(LANTERN.decor));
  assert.equal(state.decor.lampa, "lampa:dynia");
});

test("L5: wczytanie zapisu z pełnym albumem bez lampki — lampka wraca do posiadanych (nic nie ginie)", () => {
  const state = almostFull(3, null);
  assert.equal(albumCount(state), MOTH_IDS.length);
  const loaded = loadState(JSON.stringify(state));
  assert.ok(loaded.decor.owned.includes(LANTERN.decor));
  assert.equal(loaded.decor.lampa, null, "bez stawiania — gracz mógł ją zdjąć");
  // Niepełny album — bez lampki.
  const partial = almostFull(3, "kawowa");
  restoreAlbumLamp(partial);
  assert.ok(!partial.decor.owned.includes(LANTERN.decor));
});

test("L5: karta „Poranek” — linijka o ćmach; podpowiedź w Lesie o gałęzi, dopóki latarenka nie wisi", () => {
  const one = morningLines([{ type: "moths", list: ["pizamowa"], fresh: [], money: 0 }]);
  assert.equal(one[0].icon, "moth");
  assert.ok(one[0].text.includes("przyleciała w nocy 1 ćma"));
  const three = morningLines([
    { type: "moths", list: ["pizamowa", "kawowa", "mgielka"], fresh: ["kawowa", "mgielka"], money: 40 },
  ]);
  assert.ok(three[0].text.includes("przyleciały w nocy 3 ćmy — 2 nowe w Albumie ciem"));
  const state = almostFull(3, "kawowa");
  state.las.spots = [];
  state.las.imps = [];
  state.las.pile = null;
  state.las.boars.fedDay = state.day;
  assert.ok(hintFor(state, { place: "las" }).includes("latarenkę"));
  hangLantern(state);
  assert.ok(lanternHung(state));
  assert.ok(!hintFor(state, { place: "las" }).includes("zawieś latarenkę"));
});
