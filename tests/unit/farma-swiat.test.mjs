// Sowia Farma — świat i sterowanie (Analiza 8, rozdz. 6, 7, 16.1; etap F2): mapa kafelków (pole i ogród rosną w górę
// od ścieżki — dolny rząd stoi w miejscu), kolizje kroków klawiaturą, ruch Sówki (przelot z czynnością po wylądowaniu,
// kolejka przeciągnięcia, krok z kolizją, `settle`), gesty (stuknięcie, przytrzymanie, przeciąganie, martwe strefy),
// teksty karty „Poranek”, „Kończysz dzień?”, opis kafelka i podpowiedź, prognoza (telewizor, antena) i rysunki roślin
// (każda roślina na każdym etapie rysuje się bez błędów; rośliny domowe — w doniczce, dnem na linii ziemi).
import assert from "node:assert/strict";
import { test } from "node:test";
import { createPlantShapes } from "../../SowieOgrody/ogrod/plants.js";
import { FARM, buildingAt, objectAt } from "../../SowiaFarma/data/maps.js";
import { PLANTS } from "../../SowiaFarma/data/plants.js";
import { FAMILIES, paintPlant, paintPot } from "../../SowiaFarma/render/crops.js";
import { tileAt } from "../../SowiaFarma/sim/areas.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { orderUpgrade } from "../../SowiaFarma/sim/economy.js";
import { defaultState } from "../../SowiaFarma/state.js";
import { dayLabel, forecastDays, hintFor, morningLines, sleepSummary, tileInfo } from "../../SowiaFarma/ui/texts.js";
import { barKeys } from "../../SowiaFarma/ui/toolbar.js";
import { GESTURE, createGestureCore } from "../../SowiaFarma/world/gestures.js";
import { createOwlController } from "../../SowiaFarma/world/owl-controller.js";
import { areaTileWorld, boarTiles, pestAt, spotAt, standTile, walkable } from "../../SowiaFarma/world/tilemap.js";

const fresh = () => defaultState("f-swiat1");

test("mapa farmy: 18 × 26, pole i ogród nad ścieżką, dom i szklarnia z drzwiami, studnia, drogowskaz, las i płot", () => {
  const state = fresh();
  assert.equal(FARM.w, 18);
  assert.equal(FARM.h, 26);
  // Pole 4 × 4: kolumny 6–9, rzędy 10–13 (dolny rząd 13 — tuż nad ścieżką).
  assert.deepEqual(areaTileWorld(FARM, state, "pole", 0), { x: 6, y: 10 });
  assert.deepEqual(areaTileWorld(FARM, state, "pole", 15), { x: 9, y: 13 });
  assert.deepEqual(spotAt(FARM, state, 7, 12), { kind: "area", areaId: "pole", index: 9 });
  assert.deepEqual(areaTileWorld(FARM, state, "ogrod", 0), { x: 1, y: 10 });
  assert.equal(spotAt(FARM, state, 10, 12).kind, "ground", "poza polem 4 × 4");
  assert.equal(spotAt(FARM, state, 3, 19).kind, "door");
  assert.equal(spotAt(FARM, state, 3, 19).building.id, "dom");
  assert.equal(spotAt(FARM, state, 2, 17).kind, "building");
  assert.equal(spotAt(FARM, state, 13, 19).building.id, "szklarnia");
  assert.equal(spotAt(FARM, state, 7, 17).object.kind, "well");
  assert.equal(spotAt(FARM, state, 10, 24).object.kind, "townSign");
  assert.equal(spotAt(FARM, state, 5, 1).kind, "forest");
  assert.equal(spotAt(FARM, state, 4, 3).kind, "fence");
  assert.equal(spotAt(FARM, state, FARM.gateX, 3).kind, "gate");
  assert.equal(spotAt(FARM, state, -1, 3), null);
  // Skrzynka sprzedaży widoczna dopiero po ulepszeniu.
  assert.equal(objectAt(FARM, 11, 21, state.levels), null);
  assert.equal(objectAt(FARM, 11, 21, { skrzynka: 1 }).kind, "shipbox");
  // Budynki, obiekty i miejsca uprawy (największe) nie nachodzą na siebie.
  const taken = new Map();
  const mark = (x, y, what) => {
    assert.ok(!taken.has(`${x},${y}`), `${what} na ${taken.get(`${x},${y}`)} (${x}, ${y})`);
    taken.set(`${x},${y}`, what);
  };
  for (let x = 6; x <= 15; x += 1) for (let y = 6; y <= 13; y += 1) mark(x, y, "pole");
  for (let x = 1; x <= 4; x += 1) for (let y = 8; y <= 13; y += 1) mark(x, y, "ogród");
  for (const item of FARM.buildings)
    for (let x = item.x; x < item.x + item.w; x += 1)
      for (let y = item.y; y < item.y + item.h; y += 1) mark(x, y, item.id);
  for (const item of FARM.objects) mark(item.x, item.y, item.id);
  for (const [x, y] of FARM.trees) mark(x, y, "drzewo");
  assert.equal(buildingAt(FARM, FARM.start.x, FARM.start.y), null, "Sówka startuje poza budynkiem");
});

test("pole rośnie w górę: po rozbudowie stare grządki zostają na swoich miejscach mapy", () => {
  let state = fresh();
  tileAt(state, "pole", 15).t = "grzadka";
  Object.assign(tileAt(state, "pole", 15), { plant: "marchew", age: 2 });
  state.money = 10000;
  assert.equal(orderUpgrade(state, "pole").ok, true);
  state = advanceDay(state).state;
  // 6 × 4: ta sama wysokość — kafelek (3, 3) dalej w (9, 13).
  assert.equal(spotAt(FARM, state, 9, 13).index, 3 * 6 + 3);
  state.bag["plon:ziemniak"] = 20;
  assert.equal(orderUpgrade(state, "pole").ok, true);
  state = advanceDay(state).state;
  assert.equal(state.areas.pole.h, 6);
  const spot = spotAt(FARM, state, 9, 13);
  assert.equal(tileAt(state, "pole", spot.index).plant, "marchew", "marchew na tym samym kafelku mapy");
  assert.deepEqual(areaTileWorld(FARM, state, "pole", 0), { x: 6, y: 8 }, "nowe rzędy u góry");
});

test("kolizje kroków: grządki i trawa tak, budynki, obiekty, drzewa, las i płot nie; miejsce przed drzwiami", () => {
  const state = fresh();
  assert.equal(walkable(FARM, state, 7, 12), true);
  assert.equal(walkable(FARM, state, 5, 15), true);
  assert.equal(walkable(FARM, state, 3, 19), false);
  assert.equal(walkable(FARM, state, 7, 17), false);
  assert.equal(walkable(FARM, state, 0, 13), false);
  assert.equal(walkable(FARM, state, 5, 2), false);
  assert.equal(walkable(FARM, state, 5, 3), false);
  assert.deepEqual(standTile(FARM, state, 3, 19), { x: 3, y: 20 });
  assert.deepEqual(standTile(FARM, state, 7, 17), { x: 7, y: 18 });
  // Szkodniki na mapie: gołąb na swojej grządce, dziki w rządku pod płotem.
  state.pests.pigeons = [{ areaId: "pole", index: 5 }];
  const tile = areaTileWorld(FARM, state, "pole", 5);
  assert.equal(pestAt(FARM, state, tile.x, tile.y).kind, "pigeon");
  state.pests.boars = { count: 2 };
  assert.equal(boarTiles(FARM, state).length, 3);
  assert.equal(pestAt(FARM, state, FARM.boarsAt.x + 2, FARM.boarsAt.y).kind, "boar");
});

test("ruch Sówki: przelot z czynnością po wylądowaniu, kolejka przeciągnięcia, krok z kolizją, settle", () => {
  const owl = createOwlController({ x: 5, y: 15 });
  const done = [];
  owl.flyTo(9, 12, () => done.push("tap"));
  assert.equal(owl.state().mode, "fly");
  for (let step = 0; step < 10 && owl.busy(); step += 1) owl.update(0.1);
  assert.deepEqual(done, ["tap"]);
  assert.deepEqual([owl.state().tx, owl.state().ty], [9, 12]);
  assert.equal(owl.state().lift, 0);
  // Kolejka: kolejne kafelki, bez powtórzeń z rzędu.
  owl.enqueue(8, 12, () => done.push("a"));
  owl.enqueue(7, 12, () => done.push("b"));
  owl.enqueue(7, 12);
  assert.equal(owl.queued().length, 1);
  owl.settle();
  assert.deepEqual(done, ["tap", "a", "b"]);
  assert.equal(owl.busy(), false);
  // Krok klawiaturą: kierunek zmienia się zawsze, ruch tylko na wolny kafelek.
  assert.equal(
    owl.walk(0, 1, () => false),
    false,
  );
  assert.deepEqual(owl.ahead(), { x: 7, y: 13 });
  assert.equal(
    owl.walk(1, 0, () => true),
    true,
  );
  owl.settle();
  assert.deepEqual([owl.state().tx, owl.state().ty, owl.state().facing], [8, 12, 1]);
  // Przelot przerywa kolejkę.
  owl.enqueue(1, 1, () => done.push("x"));
  owl.enqueue(2, 1, () => done.push("y"));
  owl.flyTo(3, 3, () => done.push("z"));
  owl.settle();
  assert.equal(done.at(-1), "z");
  assert.ok(!done.includes("y"));
  owl.warp(5, 15);
  assert.deepEqual([owl.state().x, owl.state().y], [5.5, 15.5]);
});

test("gesty: stuknięcie, przytrzymanie, przeciąganie po kafelkach, martwe strefy przy krawędziach", () => {
  const events = [];
  const core = createGestureCore(
    {
      onTap: (p) => events.push(["tap", p.x]),
      onHold: () => events.push(["hold"]),
      onDragStart: (p) => events.push(["start", p.x]),
      onDrag: (p) => events.push(["drag", p.x]),
      onDragEnd: () => events.push(["end"]),
    },
    { width: 400 },
  );
  assert.equal(core.down(1, 100, 100, 0), true);
  core.up(1, 102, 101);
  assert.deepEqual(events.shift(), ["tap", 102]);
  core.down(1, 100, 100, 0);
  core.tick(GESTURE.holdMs + 10);
  core.up(1, 100, 100);
  assert.deepEqual(events.splice(0), [["hold"]]);
  core.down(1, 100, 100, 0);
  core.move(1, 105, 100);
  core.move(1, 130, 100);
  core.move(1, 180, 100);
  core.up(1, 180, 100);
  assert.deepEqual(events.splice(0), [["start", 100], ["drag", 130], ["drag", 180], ["end"]]);
  assert.equal(core.down(2, 5, 100, 0), false, "martwa strefa przy lewej krawędzi (gest „wstecz”)");
  assert.equal(core.down(2, 396, 100, 0), false);
  core.down(3, 200, 200, 0);
  assert.equal(core.down(4, 210, 200, 0), false, "drugi palec ignorowany");
  core.cancel(3);
  assert.equal(core.active(), false);
});

test("teksty: Poranek, Kończysz dzień?, opis kafelka, podpowiedź, prognoza (telewizor, antena), pasek", () => {
  const state = fresh();
  assert.equal(dayLabel(1), "Dzień 1 · Wiosna");
  assert.equal(dayLabel(57), "Dzień 57 · Wiosna · rok 2");
  const lines = morningLines([
    { type: "growth", grew: 12, ready: 4, slept: 0 },
    { type: "weather", weather: "deszcz", watered: 16 },
    { type: "pigeonsAte", count: 2 },
    { type: "pigeons", came: 3, scared: 1 },
    { type: "shipped", money: 340 },
    { type: "letter", id: "list-1" },
  ]);
  assert.equal(lines[0].text, "Urosło 12 roślin, 4 gotowe do zbioru.");
  assert.equal(
    morningLines([{ type: "growth", grew: 1, ready: 0, slept: 2 }]).map((line) => line.text)[0],
    "Urosła 1 roślina.",
  );
  assert.match(morningLines([{ type: "growth", grew: 0, slept: 2 }])[0].text, /^2 rośliny śpią/);
  assert.match(lines[1].text, /^Dziś: deszcz\. Deszcz podlał pole i ogród/);
  assert.equal(lines[2].text, "Gołębie wydziobały nasiona z 2 grządek.");
  assert.equal(lines[3].text, "Strach-sowa przegonił 1 gołąb.");
  assert.equal(lines[4].text, "Na świeżych nasionach siedzą 2 gołębie — stuknij, żeby przepędzić.");
  assert.match(lines[5].text, /340 Dziupaków/);
  assert.equal(lines[6].letter.id, "list-1");
  // Pierwszy poranek: list cioci i pogoda, bez listy wszystkich roślin roku.
  assert.ok(!state.report.events.some((event) => event.type === "unlocked"));
  assert.deepEqual(sleepSummary(state), ["Niepodlane: 1 roślina (nie uschną, tylko jutro nie urosną)."]);
  state.pests.pigeons = [{ areaId: "pole", index: 0 }];
  assert.ok(sleepSummary(state).some((text) => /siedzi 1 gołąb/.test(text)));
  assert.match(hintFor(state), /Gołąb/);
  state.pests.pigeons = [];
  assert.match(hintFor(state), /Stuknij trawę na polu/);
  Object.assign(tileAt(state, "pole", 0), { t: "grzadka" });
  assert.match(hintFor(state, { seed: "rzodkiewka" }), /posiać \(Rzodkiewka\)/);
  Object.assign(tileAt(state, "pole", 0), { plant: "marchew", age: 3 });
  assert.equal(tileInfo(state, "pole", 0), "Marchew — jutro gotowa (jeśli podlana). Sucha ziemia.");
  assert.equal(tileInfo(state, "pole", 1).startsWith("Trawa"), true);
  // Prognoza: bez telewizora tylko dziś, z dużym pokojem — jutro, z anteną — 3 dni.
  assert.equal(forecastDays(state).length, 1);
  state.levels.dom = 1;
  assert.deepEqual(
    forecastDays(state).map((day) => day.label),
    ["Dziś", "Jutro"],
  );
  state.levels.antena = 1;
  assert.equal(forecastDays(state).length, 4);
  // Pasek: wybrane nasiona pierwsze, potem reszta nasion; tylko to, co jest w plecaku.
  state.bag["nasiona:marchew"] = 3;
  assert.deepEqual(barKeys(state, { seedKey: "nasiona:marchew", recent: [] }, 2), [
    "nasiona:marchew",
    "nasiona:rzodkiewka",
  ]);
  assert.deepEqual(barKeys(state, { seedKey: "nasiona:pomidor", recent: [] }, 2), [
    "nasiona:marchew",
    "nasiona:rzodkiewka",
  ]);
});

function fakeContext() {
  const calls = { fill: 0, stroke: 0, fillRect: 0, bad: 0 };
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
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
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
    fillText: noop,
    strokeRect: noop,
    setLineDash: noop,
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  };
}

test("rysunki roślin: każda z 53 roślin na każdym etapie rysuje się bez błędów; rośliny domowe w doniczce", () => {
  for (const entry of PLANTS) {
    if (entry.look.family) assert.ok(FAMILIES.includes(entry.look.family), `${entry.id}: rodzina ${entry.look.family}`);
    for (let stage = 0; stage <= 4; stage += 1) {
      for (const time of [0, 2.07]) {
        const context = fakeContext();
        paintPlant(context, createPlantShapes(context), entry, stage, 50, 100, 60, time);
        assert.ok(context.calls.fill + context.calls.stroke >= 1, `${entry.id}: etap ${stage}`);
        assert.equal(context.calls.bad, 0, `${entry.id}: wartości nieskończone (etap ${stage})`);
      }
    }
  }
  // Doniczka stoi dnem na linii ziemi: górna krawędź wyżej o wysokość doniczki.
  assert.ok(Math.abs(paintPot(fakeContext(), 50, 100, 60) - (100 - 60 * 0.32)) < 1e-9);
  // Nieznana roślina (zapis z nowszej wersji) — kiełek zamiast błędu.
  const context = fakeContext();
  paintPlant(context, {}, null, 2, 50, 100, 60);
  assert.ok(context.calls.fill >= 1);
});
