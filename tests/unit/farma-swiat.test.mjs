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
import { POLE_SIZES } from "../../SowiaFarma/data/upgrades.js";
import { FAMILIES, paintPlant, paintPot } from "../../SowiaFarma/render/crops.js";
import { tileAt } from "../../SowiaFarma/sim/areas.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { orderUpgrade } from "../../SowiaFarma/sim/economy.js";
import { defaultState } from "../../SowiaFarma/state.js";
import { dayLabel, forecastDays, hintFor, morningLines, sleepSummary, tileInfo } from "../../SowiaFarma/ui/texts.js";
import { barKeys } from "../../SowiaFarma/ui/toolbar.js";
import { GESTURE, createGestureCore } from "../../SowiaFarma/world/gestures.js";
import { createOwlController } from "../../SowiaFarma/world/owl-controller.js";
import {
  areaTileWorld,
  boarTiles,
  dragRoute,
  findPath,
  lineClear,
  nearestLandable,
  pestAt,
  spotAt,
  standTile,
  walkable,
} from "../../SowiaFarma/world/tilemap.js";

// Świeży stan Farmy z ustalonym ziarnem.
const fresh = () => defaultState("f-swiat1");

test("mapa farmy: 26 × 26, pole i ogród nad ścieżką, dom i szklarnia z drzwiami, studnia, drogowskaz, las i płot", () => {
  const state = fresh();
  // Od 2026-12-02 szersza o 4 kolumny (było 18) — pole rośnie do 14 × 10; od 2026-12-13 (Analiza 12, R1) jeszcze
  // o 4 (było 22) — pole do 18 × 10, a między ogrodem i polem stoi tabliczka „Powiększ”.
  assert.equal(FARM.w, 26);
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
  assert.equal(spotAt(FARM, state, 5, 13).object.kind, "expandSign");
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
  const [poleW, poleH] = POLE_SIZES[POLE_SIZES.length - 1];
  assert.deepEqual([poleW, poleH], [18, 10]);
  for (let x = 6; x < 6 + poleW; x += 1) for (let y = 14 - poleH; y <= 13; y += 1) mark(x, y, "pole");
  assert.ok(14 - poleH > FARM.fenceY, "pole pod płotem");
  assert.ok(6 + poleW <= FARM.w, "pole na mapie");
  // Drzemiące dziki (mama i do 3 warchlaków w rządku) i dzikie nasiona — poza największym polem i ogrodem, na mapie.
  for (let at = 0; at < 4; at += 1) mark(FARM.boarsAt.x + at, FARM.boarsAt.y, "dziki");
  assert.ok(FARM.boarsAt.x + 3 < FARM.w && FARM.boarsAt.y > FARM.fenceY, "dziki pod płotem, na mapie");
  for (const [x, y] of FARM.forageAt)
    assert.ok(!(x >= 6 && x < 6 + poleW && y >= 14 - poleH && y <= 13), `nasiona (${x}, ${y})`);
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
  assert.equal(dayLabel(113), "Dzień 113 · Wiosna · rok 2");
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
  // Pierwszy poranek: list wujka i pogoda, bez listy wszystkich roślin roku.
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

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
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
    arcTo: noop,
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

test("rysunki roślin: każda z 55 roślin na każdym etapie rysuje się bez błędów; rośliny domowe w doniczce", () => {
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

test("lądowanie: Sówka nie kończy lotu na ścianie domu i szklarni, obiektach, drzewach, w lesie ani na płocie", () => {
  const state = fresh();
  const house = FARM.buildings.find((item) => item.id === "dom");
  const greenhouse = FARM.buildings.find((item) => item.id === "szklarnia");
  for (const building of [house, greenhouse])
    for (let y = building.y; y < building.y + building.h; y += 1)
      for (let x = building.x; x < building.x + building.w; x += 1)
        assert.equal(walkable(FARM, state, x, y), false, `${building.id} (${x}, ${y}) — także drzwi`);
  for (const object of FARM.objects.filter((item) => !item.requires && !item.reward))
    assert.equal(walkable(FARM, state, object.x, object.y), false, object.id);
  // Obiekty z wyjątkowych nagród za przyjaźń (P4b-2) — dopiero po liście z nagrodą (bez niej kafelek wolny).
  for (const object of FARM.objects.filter((item) => item.reward))
    assert.equal(walkable(FARM, state, object.x, object.y), true, object.id);
  for (const [x, y] of FARM.trees) assert.equal(walkable(FARM, state, x, y), false, `drzewo (${x}, ${y})`);
  assert.equal(walkable(FARM, state, 5, 1), false, "las");
  assert.equal(walkable(FARM, state, 4, FARM.fenceY), false, "płot");
  assert.equal(walkable(FARM, state, FARM.gateX, FARM.fenceY), false, "brama");
  assert.equal(walkable(FARM, state, 8, 15), true, "ścieżka");
  // Ściana domu: najbliższy wolny kafelek, a z dwóch równie bliskich — ten bliżej Sówki.
  assert.deepEqual(nearestLandable(FARM, state, 2, 17, { x: 5, y: 15 }), { x: 2, y: 15 });
  assert.deepEqual(nearestLandable(FARM, state, 2, 17, { x: 0, y: 22 }), { x: 0, y: 17 });
  assert.deepEqual(nearestLandable(FARM, state, 8, 15), { x: 8, y: 15 }, "wolny kafelek — on sam");
  // Środek szklarni i las: zawsze wolny kafelek obok.
  const inside = nearestLandable(FARM, state, 13, 17, { x: 13, y: 22 });
  assert.equal(walkable(FARM, state, inside.x, inside.y), true);
  const forest = nearestLandable(FARM, state, 6, 0);
  assert.equal(walkable(FARM, state, forest.x, forest.y), true);
  assert.ok(forest.y > FARM.fenceY, "z lasu — na trawę pod płotem");
  // Drzwi i obiekty: Sówka staje przed nimi (pod spodem).
  assert.deepEqual(standTile(FARM, state, 3, 19), { x: 3, y: 20 });
  assert.deepEqual(standTile(FARM, state, 7, 17), { x: 7, y: 18 });
});

test("przeciąganie: Sówka okrąża dom (droga po wolnych kafelkach, bez ścinania rogów), prosto — gdy droga wolna", () => {
  const state = fresh();
  assert.equal(lineClear(FARM, state, { x: 0, y: 18 }, { x: 6, y: 18 }), false, "przez dom");
  assert.equal(lineClear(FARM, state, { x: 6, y: 15 }, { x: 10, y: 15 }), true, "po ścieżce");
  assert.deepEqual(dragRoute(FARM, state, { x: 6, y: 15 }, { x: 10, y: 15 }), [{ x: 10, y: 15 }]);
  const path = findPath(FARM, state, { x: 0, y: 18 }, { x: 6, y: 18 });
  assert.ok(path.length >= 6 && path.length <= 12, `droga dookoła: ${path.length} kroków`);
  let previous = { x: 0, y: 18 };
  for (const tile of path) {
    assert.equal(walkable(FARM, state, tile.x, tile.y), true, `(${tile.x}, ${tile.y})`);
    const dx = tile.x - previous.x;
    const dy = tile.y - previous.y;
    assert.ok(Math.max(Math.abs(dx), Math.abs(dy)) === 1, "krok na sąsiedni kafelek");
    if (dx && dy)
      assert.ok(
        walkable(FARM, state, previous.x + dx, previous.y) && walkable(FARM, state, previous.x, previous.y + dy),
        "po skosie bez ścinania rogu ściany",
      );
    previous = tile;
  }
  // Trasa ze skrótami: kilka lotów zamiast kafelka po kafelku, każdy lot po prostej bez przeszkód, koniec pod palcem.
  const route = dragRoute(FARM, state, { x: 0, y: 18 }, { x: 6, y: 18 });
  assert.ok(route.length >= 2 && route.length < path.length, `${route.length} lotów`);
  assert.deepEqual(route[route.length - 1], { x: 6, y: 18 });
  let from = { x: 0, y: 18 };
  for (const point of route) {
    assert.equal(lineClear(FARM, state, from, point), true, `lot (${from.x}, ${from.y}) → (${point.x}, ${point.y})`);
    from = point;
  }
  // Palec nad ścianą albo studnią — Sówka czeka (pusta trasa); start na zajętym kafelku też się da.
  assert.deepEqual(dragRoute(FARM, state, { x: 0, y: 18 }, { x: 2, y: 18 }), []);
  assert.deepEqual(dragRoute(FARM, state, { x: 6, y: 18 }, { x: 7, y: 17 }), []);
  const escape = dragRoute(FARM, state, { x: 2, y: 18 }, { x: 0, y: 18 });
  assert.ok(escape.length >= 1, "start na ścianie (np. stary zapis) — najpierw na wolny kafelek");
  assert.ok(escape.every((tile) => walkable(FARM, state, tile.x, tile.y)));
  assert.deepEqual(escape[escape.length - 1], { x: 0, y: 18 });
  assert.equal(findPath(FARM, state, { x: 0, y: 18 }, { x: 2, y: 18 }), null);
});

test("Sówka pamięta ostatnie lądowania i koniec kolejki (`tail`, `trail`)", () => {
  const owl = createOwlController({ x: 2, y: 2 });
  assert.deepEqual(owl.tail(), { x: 2, y: 2 });
  owl.flyTo(4, 2);
  owl.enqueue(5, 3);
  owl.enqueue(6, 3);
  assert.deepEqual(owl.tail(), { x: 6, y: 3 });
  owl.settle();
  assert.deepEqual(owl.trail(), [
    { x: 4, y: 2 },
    { x: 5, y: 3 },
    { x: 6, y: 3 },
  ]);
  for (let index = 0; index < 80; index += 1) {
    owl.flyTo(index % 10, 1);
    owl.settle();
  }
  assert.equal(owl.trail().length, 64);
});
