// Sowia Farma — rozbudowa za zadaniem (Analiza 12, etap R1; uwaga właściciela z 2026-12-13: „dalsza rozbudowa wymaga
// questa”): pole 16 × 10 i 18 × 10 dopiero po zadaniu Puchacza Bartka (oddawanie rzeczy po trochu — plecak, potem
// skrzynia), blokada zamówienia, oferta Stolarni z zadaniem, zapis postępu, list od Bartka przy 14 × 10, zadanie od
// Wujka Romana, podpowiedź przy pełnym polu, tabliczka „Powiększ” na mapie (rysunek bez błędów). Etap R2: szklarnia
// 10 × 10 i 12 × 10 za zadaniem, tabliczka przy drzwiach szklarni, list i podpowiedź w szklarni.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { FRIENDS } from "../../SowiaFarma/data/friends.js";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import { letterById } from "../../SowiaFarma/data/letters.js";
import { sceneFor } from "../../SowiaFarma/data/scenes.js";
import { EXPANSION_QUESTS, POLE_SIZES, SZKLARNIA_SIZES, maxLevel, questFor } from "../../SowiaFarma/data/upgrades.js";
import * as ground from "../../SowiaFarma/render/ground.js";
import { drawInterior } from "../../SowiaFarma/render/interior.js";
import { tilesOf } from "../../SowiaFarma/sim/areas.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { orderUpgrade, shopOffers } from "../../SowiaFarma/sim/economy.js";
import { giveToQuest, nextQuest, normalizeQuests, questProgress, questReady } from "../../SowiaFarma/sim/expansion.js";
import { GOALS, checkGoals, currentGoal } from "../../SowiaFarma/sim/tutorial.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { hintFor } from "../../SowiaFarma/ui/texts.js";
import { spotAt, walkable } from "../../SowiaFarma/world/tilemap.js";

/** Farma z polem 14 × 10 (poziom 8), z Dziupakami i warzywami na rozbudowę. */
function bigFarm(seed = "f-rozbudowa") {
  const state = defaultState(seed);
  state.levels.pole = 8;
  state.money = 500000;
  state.bag["plon:ziemniak"] = 99;
  state.bag["plon:marchew"] = 99;
  return loadState(JSON.parse(JSON.stringify(state)));
}

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  const gradient = { addColorStop: noop };
  return {
    calls,
    fill: () => (calls.fill += 1),
    stroke: noop,
    fillRect: noop,
    fillText: noop,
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
}

test("R1 katalog: pole do 18 × 10, zadania przed poziomami 9 i 10 — prawdziwe rzeczy, zleceniodawca Bartek", () => {
  assert.equal(maxLevel("pole"), 10);
  assert.deepEqual(POLE_SIZES.slice(-3), [
    [14, 10],
    [16, 10],
    [18, 10],
  ]);
  assert.deepEqual(Object.keys(EXPANSION_QUESTS).sort(), ["pole:10", "pole:9", "szklarnia:8", "szklarnia:9"]);
  for (const [key, quest] of Object.entries(EXPANSION_QUESTS)) {
    assert.equal(`${quest.upgrade}:${quest.level}`, key);
    assert.ok(quest.level <= maxLevel(quest.upgrade), key);
    assert.ok(FRIENDS[quest.giver], `${key}: ${quest.giver}`);
    assert.ok(quest.title.length > 3 && quest.text.length > 40, key);
    for (const [item, count] of Object.entries(quest.needs)) {
      assert.notEqual(itemInfo(item).name, item, `${key}: ${item}`);
      assert.ok(Number.isInteger(count) && count > 0, `${key}: ${item}`);
    }
  }
  assert.equal(questFor("pole", 8), null, "pole 14 × 10 jak dotąd — bez zadania");
  assert.equal(questFor("szklarnia", 7), null, "szklarnia 10 × 8 jak dotąd — bez zadania");
  assert.equal(questFor("ogrod", 1), null);
  assert.ok(questFor("pole", 9));
});

test("R1 blokada: bez zadania Bartek nie przyjmie zamówienia pola 16 × 10, a Stolarnia pokazuje „Zadanie”", () => {
  const state = bigFarm();
  const money = state.money;
  assert.equal(questReady(state, "pole", 9), false);
  assert.deepEqual(orderUpgrade(state, "pole"), { ok: false, reason: "zadanie" });
  assert.equal(state.money, money, "nic nie pobrane");
  assert.equal(state.pending.length, 0);
  const offer = shopOffers(state, "stolarnia").find((entry) => entry.id === "pole");
  assert.equal(offer.quest, "pole:9");
  assert.equal(offer.questDone, false);
  assert.equal(offer.name, "Pole 16 × 10 (160)");
  // Niższe poziomy jak dotąd — bez zadania.
  const small = defaultState("f-male-pole");
  const first = shopOffers(small, "stolarnia").find((entry) => entry.id === "pole");
  assert.equal(first.quest, undefined);
  assert.equal(nextQuest(small, "pole"), null);
});

test("R1 „Oddaj”: po trochu, najpierw z plecaka, potem ze skrzyni; nie więcej, niż trzeba; zły klucz i brak rzeczy", () => {
  const state = bigFarm();
  state.bag["las:szyszka"] = 12;
  state.chest["las:szyszka"] = 25;
  state.bag["ruda:miedz"] = 4;
  // Pierwsze oddanie: 12 z plecaka + 18 ze skrzyni (potrzeba 30).
  const first = giveToQuest(state, "pole", 9, "las:szyszka");
  assert.deepEqual(first, { ok: true, key: "las:szyszka", count: 30, left: 0, done: false });
  assert.equal(state.bag["las:szyszka"] || 0, 0);
  assert.equal(state.chest["las:szyszka"], 7, "reszta zostaje w skrzyni");
  assert.deepEqual(giveToQuest(state, "pole", 9, "las:szyszka"), { ok: false, reason: "juz-oddane" });
  // Miedź po trochu: 4 teraz, reszta później.
  assert.equal(giveToQuest(state, "pole", 9, "ruda:miedz").count, 4);
  assert.deepEqual(giveToQuest(state, "pole", 9, "ruda:miedz"), { ok: false, reason: "brak-przedmiotu" });
  assert.deepEqual(giveToQuest(state, "pole", 9, "ruda:zloto"), { ok: false, reason: "bez-zadania" });
  assert.deepEqual(giveToQuest(state, "pole", 8, "las:szyszka"), { ok: false, reason: "bez-zadania" });
  const progress = questProgress(state, "pole", 9);
  assert.deepEqual(
    progress.needs.map((need) => [need.key, need.given, need.left]),
    [
      ["las:szyszka", 30, 0],
      ["las:zoladz", 0, 20],
      ["ruda:miedz", 4, 11],
    ],
  );
  assert.equal(progress.done, false);
  assert.deepEqual(state.quests.expansion["pole:9"], { "las:szyszka": 30, "ruda:miedz": 4 });
});

test("R1 zadanie zrobione → zamówienie, rano pole 16 × 10 (stare grządki na miejscach), potem zadanie przed 18 × 10", () => {
  let state = bigFarm();
  state.bag["las:szyszka"] = 30;
  state.bag["las:zoladz"] = 20;
  state.bag["ruda:miedz"] = 15;
  const corner = spotAt(FARM, state, 19, 13);
  assert.equal(corner.kind, "area", "prawy dolny róg pola 14 × 10");
  Object.assign(tilesOf(state.areas.pole)[corner.index], { t: "grzadka", plant: "marchew", age: 1 });
  for (const key of ["las:szyszka", "las:zoladz"]) assert.equal(giveToQuest(state, "pole", 9, key).done, false);
  assert.equal(giveToQuest(state, "pole", 9, "ruda:miedz").done, true);
  assert.equal(shopOffers(state, "stolarnia").find((entry) => entry.id === "pole").questDone, true);
  const vegetables = () => (state.bag["plon:ziemniak"] || 0) + (state.bag["plon:marchew"] || 0);
  const veg = vegetables();
  const order = orderUpgrade(state, "pole");
  assert.deepEqual(order, { ok: true, id: "pole", level: 9 });
  assert.equal(vegetables(), veg - 100, "100 dowolnych warzyw");
  // Po zamówieniu zadanie przed następnym poziomem już widać (18 × 10).
  assert.equal(nextQuest(state, "pole").key, "pole:10");
  state = advanceDay(state).state;
  assert.equal(state.levels.pole, 9);
  assert.equal(state.areas.pole.w, 16);
  assert.equal(state.areas.pole.h, 10);
  assert.equal(tilesOf(state.areas.pole)[spotAt(FARM, state, 19, 13).index].plant, "marchew", "ten sam kafelek mapy");
  assert.equal(spotAt(FARM, state, 21, 4).kind, "area", "nowe kolumny z prawej");
  assert.equal(spotAt(FARM, state, 22, 4).kind, "ground");
  assert.deepEqual(orderUpgrade(state, "pole"), { ok: false, reason: "zadanie" });
  // Drugie zadanie i ostatni poziom.
  state.bag["las:szyszka"] = 40;
  state.bag["ruda:srebro"] = 15;
  state.bag["krysztal:kozi"] = 5;
  for (const key of ["las:szyszka", "ruda:srebro", "krysztal:kozi"]) giveToQuest(state, "pole", 10, key);
  assert.equal(questReady(state, "pole", 10), true);
  state.bag["plon:ziemniak"] = 99;
  state.bag["plon:marchew"] = 99;
  assert.equal(orderUpgrade(state, "pole").ok, true);
  state = advanceDay(state).state;
  assert.equal(state.areas.pole.w, 18);
  assert.equal(spotAt(FARM, state, 23, 4).kind, "area");
  assert.equal(nextQuest(state, "pole"), null);
  assert.deepEqual(orderUpgrade(state, "pole"), { ok: false, reason: "juz-jest" });
  // Największe pole mieści się na mapie, nie wchodzi na beczkę ani na dzikie nasiona.
  for (const [x, y] of FARM.forageAt) assert.notEqual(spotAt(FARM, state, x, y).kind, "area", `(${x}, ${y})`);
  const barrel = FARM.objects.find((object) => object.id === "beczka");
  assert.ok(barrel.x >= 6 + 18, "beczka za polem");
});

test("R1 zapis: postęp zadania przetrwa zapis i wczytanie; śmieci wypadają, nieznane klucze zostają", () => {
  const state = bigFarm();
  state.bag["las:zoladz"] = 5;
  giveToQuest(state, "pole", 9, "las:zoladz");
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(loaded.quests.expansion["pole:9"], { "las:zoladz": 5 });
  assert.equal(questProgress(loaded, "pole", 9).needs[1].given, 5);
  assert.deepEqual(normalizeQuests(null), { expansion: {} });
  assert.deepEqual(
    normalizeQuests({
      expansion: { "pole:9": { "las:szyszka": "7.8", zle: -3, zero: 0 }, "szklarnia:8": { "ruda:srebro": 2 }, zle: 5 },
      inne: { x: 1 },
    }),
    {
      expansion: { "pole:9": { "las:szyszka": 7 }, "szklarnia:8": { "ruda:srebro": 2 } },
      inne: { x: 1 },
    },
  );
  // Stary zapis bez `quests` — puste zadania; nowa farma — też.
  const old = defaultState("f-stary");
  delete old.quests;
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(old))).quests, { expansion: {} });
  assert.deepEqual(defaultState("f-nowy").quests, { expansion: {} });
});

test("R1 list od Bartka: przychodzi rano raz, dopiero przy polu 14 × 10", () => {
  const letter = letterById("list-bartek-pole");
  assert.match(letter.text, /Bartek/);
  assert.match(letter.text, /tabliczce „Powiększ”/);
  let state = defaultState("f-list");
  state.levels.pole = 7;
  state = advanceDay(state).state;
  assert.ok(!state.tutorial.letters.includes("list-bartek-pole"), "pole 12 × 10 — jeszcze nie");
  state.pending.push({ id: "pole", level: 8 });
  const night = advanceDay(state);
  assert.ok(night.state.tutorial.letters.includes("list-bartek-pole"));
  assert.ok(night.state.report.events.some((event) => event.type === "letter" && event.id === "list-bartek-pole"));
  const again = advanceDay(night.state);
  assert.ok(!again.state.report.events.some((event) => event.id === "list-bartek-pole"), "tylko raz");
});

test("R1 zadanie od Wujka Romana: „Powiększ pole” — przedostatnie (od KU5), zrobione po zamówieniu rozbudowy pola", () => {
  assert.equal(GOALS.at(-2).id, "powieksz");
  assert.match(GOALS.at(-2).text, /tabliczka „Powiększ”/);
  const state = defaultState("f-cel");
  state.tutorial.goals = GOALS.slice(0, -2).map((goal) => goal.id);
  assert.equal(currentGoal(state).id, "powieksz");
  assert.deepEqual(checkGoals(state), []);
  state.money = 5000;
  assert.equal(orderUpgrade(state, "pole").ok, true);
  const money = state.money;
  assert.deepEqual(
    checkGoals(state).map((goal) => goal.id),
    ["powieksz"],
  );
  assert.equal(state.money, money + 100);
  // Etap 4, KU5: po nim — „Ugotuj pierwsze danie”.
  assert.equal(currentGoal(state).id, "kuchnia");
});

test("R1 podpowiedź: całe pole zajęte, w ręku nasiona na pole — tabliczka „Powiększ”; największe pole — bez niej", () => {
  const state = defaultState("f-pelne");
  state.bag["nasiona:marchew"] = 5;
  for (const tile of tilesOf(state.areas.pole))
    Object.assign(tile, { t: "grzadka", plant: "rzodkiewka", age: 1, wet: 1 });
  // Monstera Wujka na parapecie też podlana — inaczej podpowiedź mówi o podlewaniu.
  for (const area of Object.values(state.areas)) for (const tile of tilesOf(area)) if (tile.plant) tile.wet = 3;
  assert.match(hintFor(state, { seed: "marchew" }), /Tabliczka „Powiększ”/);
  state.pending.push({ id: "pole", level: 1 });
  assert.doesNotMatch(hintFor(state, { seed: "marchew" }), /Powiększ/, "już zamówione");
  state.pending = [];
  state.levels.pole = maxLevel("pole");
  assert.doesNotMatch(hintFor(state, { seed: "marchew" }), /Powiększ/, "największe pole");
});

test("R1 tabliczka „Powiększ”: między ogrodem i polem nad ścieżką, nie do wejścia, rysuje się bez błędów", () => {
  const state = defaultState("f-tabliczka");
  const spot = spotAt(FARM, state, 5, 13);
  assert.equal(spot.kind, "object");
  assert.equal(spot.object.kind, "expandSign");
  assert.equal(walkable(FARM, state, 5, 13), false);
  assert.equal(walkable(FARM, state, 5, 14), true, "Sówka staje na ścieżce pod tabliczką");
  const context = fakeContext();
  ground.drawObject(context, spot.object);
  assert.equal(context.calls.bad, 0);
  assert.ok(context.calls.fill > 5);
});

test("R2 szklarnia: 10 × 10 i 12 × 10 za zadaniem Bartka, stoły rosną w górę, scena większa, tabliczka przy drzwiach", () => {
  assert.equal(maxLevel("szklarnia"), 9);
  assert.deepEqual(SZKLARNIA_SIZES.slice(-3), [
    [10, 8],
    [10, 10],
    [12, 10],
  ]);
  let state = defaultState("f-szklarnia");
  state.levels.szklarnia = 7;
  state.levels.palmiarnia = 1;
  state.levels.akwarium = 1;
  state.money = 500000;
  state.bag["plon:ananas"] = 99;
  state.bag["plon:kawa"] = 99;
  state = loadState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(orderUpgrade(state, "szklarnia"), { ok: false, reason: "zadanie" });
  const offer = shopOffers(state, "stolarnia").find((entry) => entry.id === "szklarnia");
  assert.equal(offer.quest, "szklarnia:8");
  assert.equal(offer.name, "Szklarnia 10 × 10 (100)");
  // Tabliczka w szklarni: przednia ściana, dwa kafelki w prawo od drzwi; okno tylko ze szklarnią.
  const before = sceneFor("szklarnia", state);
  const exit = before.objects.find((object) => object.kind === "exit");
  const sign = before.objects.find((object) => object.kind === "expandSign");
  assert.deepEqual([sign.x, sign.y, sign.only], [exit.x + 2, before.h - 1, "szklarnia"]);
  assert.equal(spotAt(before, state, sign.x, sign.y).object.kind, "expandSign");
  // Stara roślina na lewym stole w dolnym rzędzie zostaje na swoim kafelku sceny.
  const corner = spotAt(before, state, 1, before.areas.szklarnia.bottom);
  Object.assign(tilesOf(state.areas.szklarnia)[corner.index], { plant: "ananas", age: 2 });
  state.bag["krysztal:blekitny"] = 20;
  state.bag["ruda:srebro"] = 10;
  giveToQuest(state, "szklarnia", 8, "krysztal:blekitny");
  assert.equal(giveToQuest(state, "szklarnia", 8, "ruda:srebro").done, true);
  assert.equal(orderUpgrade(state, "szklarnia").ok, true);
  state = advanceDay(state).state;
  assert.deepEqual([state.areas.szklarnia.w, state.areas.szklarnia.h], [10, 10]);
  const after = sceneFor("szklarnia", state);
  assert.ok(after.h > before.h, "scena wyższa o 2 rzędy");
  // Stoły szklarni rosną w dół (górny rząd pod tylną ścianą stoi w miejscu) — ten sam kafelek sceny.
  const moved = spotAt(after, state, 1, before.areas.szklarnia.bottom);
  assert.equal(tilesOf(state.areas.szklarnia)[moved.index].plant, "ananas");
  // Palmiarnia i staw dalej mieszczą się w scenie, nie na stołach.
  for (const slot of after.slots) {
    assert.ok(slot.x < after.w && slot.y < after.h - 1, slot.id);
    assert.notEqual(spotAt(after, state, slot.x, slot.y).areaId, "szklarnia", slot.id);
  }
  // Zadanie przed 12 × 10 i największa szklarnia.
  assert.equal(nextQuest(state, "szklarnia").key, "szklarnia:9");
  state.bag["krysztal:ksiezycowy"] = 15;
  state.bag["ruda:zloto"] = 10;
  state.bag["plon:ananas"] = 99;
  giveToQuest(state, "szklarnia", 9, "krysztal:ksiezycowy");
  giveToQuest(state, "szklarnia", 9, "ruda:zloto");
  assert.equal(orderUpgrade(state, "szklarnia").ok, true);
  state = advanceDay(state).state;
  assert.deepEqual([state.areas.szklarnia.w, state.areas.szklarnia.h], [12, 10]);
  const biggest = sceneFor("szklarnia", state);
  assert.ok(biggest.w >= 12 + 2, "stoły i przejście");
  const context = fakeContext();
  drawInterior(context, biggest, state);
  assert.equal(context.calls.bad, 0);
  // Zrujnowana szklarnia — bez tabliczki.
  const ruin = sceneFor("szklarnia", defaultState("f-ruina"));
  assert.equal(
    ruin.objects.find((object) => object.kind === "expandSign"),
    undefined,
  );
});

test("R2 list od Bartka przy szklarni 10 × 8 i podpowiedź w szklarni przy zajętych stołach", () => {
  let state = defaultState("f-list-szklarnia");
  state.levels.szklarnia = 6;
  state = advanceDay(state).state;
  assert.ok(!state.tutorial.letters.includes("list-bartek-szklarnia"));
  state.levels.szklarnia = 7;
  state = advanceDay(state).state;
  assert.ok(state.tutorial.letters.includes("list-bartek-szklarnia"));
  assert.match(letterById("list-bartek-szklarnia").text, /tabliczce „Powiększ” w szklarni/);
  // Podpowiedź: stoły zajęte i podlane, w ręku nasiona.
  const full = defaultState("f-pelna-szklarnia");
  full.levels.szklarnia = 1;
  const synced = loadState(JSON.parse(JSON.stringify(full)));
  synced.bag["nasiona:ananas"] = 3;
  for (const tile of tilesOf(synced.areas.szklarnia)) Object.assign(tile, { plant: "ananas", age: 1, wet: 2 });
  assert.match(hintFor(synced, { seed: "ananas", place: "szklarnia" }), /Tabliczka „Powiększ” przy drzwiach/);
  tilesOf(synced.areas.szklarnia)[0].wet = 0;
  assert.doesNotMatch(hintFor(synced, { seed: "ananas", place: "szklarnia" }), /Powiększ/, "najpierw podlewanie");
});
