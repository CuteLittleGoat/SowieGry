// Sowia Farma — Sowie Drzewko, etap P7 (Analiza 9, rozdz. 10.6): listki za progi przyjaźni (2 / 4 / 6 / 8 / 10 kwiatków
// u każdej osoby, z najlepszej przyjaźni), pąki za listki w kolejności gałęzi, pąki specjalne za przyjaźń, przesadzenie
// za darmo (poza wyprawą), konary klas działają tylko swoją klasą, sufity wzmocnień (umiarkowanie), wzmocnienia
// wyprawy (serduszka, obrażenia, zasięg, bicz, gwiazdki, odnowienie, skorupka, odbicie, Huragan, Nosek, łupy przy
// omdleniu, Kret taniej, czwarta Iskierka) i farmy (konewka, skrzynka, wiatr) oraz zapis (normalizacja drzewka).
import assert from "node:assert/strict";
import { test } from "node:test";
import { CLASS_IDS, SPARK_CHOICES } from "../../SowiaFarma/data/mine.js";
import { FRIEND_IDS, PEOPLE_IDS, PETALS_PER_FLOWER, THRESHOLDS } from "../../SowiaFarma/data/friends.js";
import { PLANTS } from "../../SowiaFarma/data/plants.js";
import {
  BRANCHES,
  BRANCH_IDS,
  BUDS,
  BUD_IDS,
  TREE_COST,
  TREE_LIMITS,
  budWorksFor,
  farmBoosts,
  treeBoosts,
} from "../../SowiaFarma/data/tree.js";
import { canCapacity } from "../../SowiaFarma/sim/actions.js";
import { abilityLeft, createCombat, useAbility } from "../../SowiaFarma/sim/combat.js";
import { morning } from "../../SowiaFarma/sim/day.js";
import { sellPrice } from "../../SowiaFarma/sim/economy.js";
import { befriend, leavesOf } from "../../SowiaFarma/sim/friends.js";
import {
  buyFromMerchant,
  currentLevel,
  finishRun,
  heroStats,
  merchantOffers,
  mineOf,
  offerSparks,
  runStats,
  sparkChoices,
  startRun,
} from "../../SowiaFarma/sim/mine.js";
import {
  canOpenBud,
  classBoosts,
  normalizeTree,
  openBud,
  replantTree,
  spentOf,
  treeLeaves,
  treeOf,
} from "../../SowiaFarma/sim/tree.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const SECRET = /kalafior/i;

// Wczytany stan Farmy w 30. dniu.
function farm(seed = "f-drzewko") {
  const state = loadState(defaultState(seed));
  state.day = 30;
  return state;
}

/** Przyjaźń z osobą `who` na `flowers` kwiatków (listki za progi). */
const friends = (state, who, flowers) => befriend(state, who, flowers * PETALS_PER_FLOWER, "test");

/** Farma z wszystkimi przyjaźniami na 10 kwiatków — wszystkie listki (17 osób × 5 progów). */
function fullFriends(seed) {
  const state = farm(seed);
  for (const id of PEOPLE_IDS) friends(state, id, 10);
  return state;
}

/** Rozwija pąki po kolei (test — muszą się dać rozwinąć). */
function openAll(state, ids) {
  for (const id of ids) assert.ok(openBud(state, id).ok, id);
}

/** Wszystkie pąki w kolejności, w której da się je rozwinąć (wymagane przed zależnymi). */
function budOrder() {
  const order = [];
  while (order.length < BUD_IDS.length) {
    for (const id of BUD_IDS) {
      if (order.includes(id)) continue;
      if (!BUDS[id].requires || order.includes(BUDS[id].requires)) order.push(id);
    }
  }
  return order;
}

// Bieżący poziom wyprawy z wydarzeniem `kind` (nic jeszcze nie rozbite).
const withEvent = (state, kind) => {
  const run = mineOf(state).run;
  run.event = { kind, done: false };
  run.cleared = { rocks: [], foes: [], chests: [], pickups: [] };
  return currentLevel(state);
};

test("P7 dane: gałęzie z opiekunami, pąki z kosztem 1–4, kolejność na tej samej gałęzi, pąki specjalne, teksty bez emoji", () => {
  assert.deepEqual(BRANCH_IDS, ["korzenie", "pien", "wojowniczka", "czarodziejka", "poszukiwaczka", "korona", "farma"]);
  for (const branch of Object.values(BRANCHES)) {
    assert.ok(Boolean(branch.keeper) !== Boolean(branch.cls), branch.name);
    if (branch.keeper) assert.ok(FRIEND_IDS.includes(branch.keeper), branch.keeper);
    if (branch.cls) assert.ok(CLASS_IDS.includes(branch.cls), branch.cls);
  }
  assert.equal(BUD_IDS.length, 28);
  for (const id of BUD_IDS) {
    const info = BUDS[id];
    assert.equal(info.id, id);
    assert.ok(BRANCHES[info.branch], id);
    assert.ok(Number.isInteger(info.cost) && info.cost >= 1 && info.cost <= 4, id);
    assert.ok(info.name && info.text.length > 10, id);
    assert.ok(!EMOJI.test(info.name + info.text) && !SECRET.test(info.name + info.text), id);
    for (const key of Object.keys(info.effect)) assert.ok(key in TREE_LIMITS, `${id}: ${key}`);
    if (info.requires) {
      assert.equal(BUDS[info.requires].branch, info.branch, `${id}: wymagany pąk z tej samej gałęzi`);
      assert.ok(BUD_IDS.indexOf(info.requires) < BUD_IDS.indexOf(id), id);
    }
    if (info.friend) {
      assert.ok(PEOPLE_IDS.includes(info.friend[0]), id);
      assert.ok(THRESHOLDS.includes(info.friend[1]), id);
    }
  }
  assert.deepEqual(
    BUD_IDS.filter((id) => BUDS[id].friend).map((id) => [id, ...BUDS[id].friend]),
    [
      ["kozi-spryt", "tarcza", 10],
      ["lekcja-bogny", "bogna", 6],
    ],
  );
  // Całe drzewko: 62 listki, a listków jest 85 (17 osób × 5 progów) — wystarczy na wszystko i jeszcze zostaje.
  assert.equal(TREE_COST, 62);
  assert.equal(PEOPLE_IDS.length * THRESHOLDS.length, 85);
});

test("P7 umiarkowanie: całe drzewko jednej klasy nie przekracza sufitów; bez klasy — tylko pąki ogólne", () => {
  for (const cls of CLASS_IDS) {
    const boosts = treeBoosts(BUD_IDS, cls);
    for (const [key, limit] of Object.entries(TREE_LIMITS)) assert.ok(boosts[key] <= limit + 1e-9, `${cls}: ${key}`);
  }
  // Każdy sufit osiąga jakaś klasa (sufity nie są „na zapas”).
  for (const [key, limit] of Object.entries(TREE_LIMITS))
    assert.ok(
      CLASS_IDS.some((cls) => Math.abs(treeBoosts(BUD_IDS, cls)[key] - limit) < 1e-9),
      `${key}: sufit ${limit}`,
    );
  const general = treeBoosts(BUD_IDS, null);
  assert.equal(general.firstHitFree, 0);
  assert.equal(general.pull, 0);
  assert.equal(general.hp, 3);
  assert.ok(Math.abs(general.damage - 0.4) < 1e-9);
  assert.deepEqual(treeBoosts([], "wojowniczka"), Object.fromEntries(Object.keys(TREE_LIMITS).map((key) => [key, 0])));
  assert.equal(treeBoosts(["nie-ma-takiego", "korzenie-1", "korzenie-1"], null).hp, 1, "powtórka liczy się raz");
  assert.ok(budWorksFor("woj-serce", "wojowniczka"));
  assert.ok(!budWorksFor("woj-serce", "czarodziejka"));
  assert.ok(!budWorksFor("woj-serce", null));
  assert.ok(budWorksFor("pien-1", "czarodziejka") && budWorksFor("pien-1", null));
  assert.ok(!budWorksFor("nie-ma", null));
});

test("P7 listki: za każdy próg przyjaźni (także gości i kózek), z najlepszej przyjaźni — nie przepadają", () => {
  const state = farm();
  assert.deepEqual(treeLeaves(state), { total: 0, spent: 0, free: 0 });
  friends(state, "klementyna", 4);
  assert.equal(treeLeaves(state).total, 2);
  friends(state, "wieslaw", 2);
  friends(state, "tarcza", 10);
  assert.equal(leavesOf(state), 8);
  assert.equal(treeLeaves(state).free, 8);
  // Spadek przyjaźni nie zabiera listków (najlepsza przyjaźń).
  state.friends.klementyna.petals = 0;
  assert.equal(treeLeaves(state).total, 8);
  assert.equal(treeLeaves(loadState(JSON.parse(JSON.stringify(state)))).total, 8);
  assert.equal(treeLeaves(fullFriends("f-drz-full")).total, 85);
});

test("P7 pąki: kolejność gałęzi, listki, pąk specjalny za przyjaźń, „już”, nieznany; przesadzenie zwraca wszystko", () => {
  const state = farm("f-drz-paki");
  assert.equal(canOpenBud(state, "nie-ma").reason, "nie-ma");
  assert.equal(canOpenBud(state, "korzenie-1").reason, "malo-listkow");
  friends(state, "klementyna", 6);
  assert.equal(treeLeaves(state).free, 3);
  assert.deepEqual(canOpenBud(state, "korzenie-2"), { ok: false, reason: "najpierw", requires: "korzenie-1" });
  assert.deepEqual(openBud(state, "korzenie-1"), { ok: true, id: "korzenie-1", free: 2 });
  assert.equal(canOpenBud(state, "korzenie-1").reason, "juz");
  assert.ok(openBud(state, "korzenie-2").ok);
  assert.equal(treeLeaves(state).free, 0);
  assert.equal(canOpenBud(state, "korzenie-3").reason, "malo-listkow");
  // Pąk specjalny: listki są, ale za mało kwiatków u Bogny.
  friends(state, "bogna", 4);
  assert.equal(treeLeaves(state).free, 2);
  assert.deepEqual(canOpenBud(state, "lekcja-bogny"), { ok: false, reason: "przyjazn", friend: ["bogna", 6] });
  friends(state, "bogna", 2);
  assert.ok(openBud(state, "lekcja-bogny").ok);
  assert.deepEqual(treeOf(state).buds, ["korzenie-1", "korzenie-2", "lekcja-bogny"]);
  assert.deepEqual(treeLeaves(state), { total: 6, spent: 5, free: 1 });
  // Przesadzenie: wszystkie listki wracają, drzewko puste; w wyprawie — nie.
  assert.deepEqual(replantTree(state), { ok: true, returned: 5, free: 6 });
  assert.deepEqual(treeOf(state).buds, []);
  assert.ok(openBud(state, "pien-1").ok);
  assert.ok(startRun(state, "wojowniczka").ok);
  assert.equal(canOpenBud(state, "pien-2").reason, "w-wyprawie");
  assert.equal(replantTree(state).reason, "w-wyprawie");
  assert.deepEqual(treeOf(state).buds, ["pien-1"]);
  finishRun(state);
  assert.ok(openBud(state, "pien-2").ok);
  // Całe drzewko da się rozwinąć przy wszystkich przyjaźniach na 10 kwiatków (zostaje 23 listki).
  const full = fullFriends("f-drz-cale");
  openAll(full, budOrder());
  assert.equal(treeLeaves(full).free, 85 - TREE_COST);
  assert.equal(spentOf(treeOf(full).buds), TREE_COST);
});

test("P7 wyprawa: pąki ogólne i konar swojej klasy wzmacniają Sówkę; konar innej klasy — nic", () => {
  const state = fullFriends("f-drz-staty");
  const mine = mineOf(state);
  const before = Object.fromEntries(CLASS_IDS.map((cls) => [cls, heroStats(mine, cls)]));
  openAll(state, budOrder());
  const buds = treeOf(state).buds;
  const woj = heroStats(mine, "wojowniczka", mine.loadouts.wojowniczka, [], buds);
  // Wojowniczka: 3 × ½ (korzenie) + ½ (Lwie serce) = +2 serduszka; obrażenia +40%; Huragan +½ kafelka; skorupka.
  assert.equal(woj.maxHp, before.wojowniczka.maxHp + 4);
  assert.ok(Math.abs(woj.damage - before.wojowniczka.damage * 1.4) < 1e-9);
  assert.equal(woj.radius, 0.5);
  assert.equal(woj.firstHitFree, true);
  assert.equal(woj.bounce, false);
  assert.ok(Math.abs(woj.cooldown - 0.9) < 1e-9);
  assert.ok(Math.abs(woj.speed - before.wojowniczka.speed - 0.1) < 1e-9);
  assert.equal(woj.potionBonus, 1);
  assert.equal(woj.oreBonus, 1);
  assert.equal(woj.goat, 2);
  assert.equal(woj.keep, 0.15);
  assert.equal(woj.merchant, 0.2);
  assert.equal(woj.sparkChoices, SPARK_CHOICES + 1);
  assert.ok(Math.abs(woj.chest - before.wojowniczka.chest - 0.15) < 1e-9);
  assert.equal(woj.loot, before.wojowniczka.loot, "Kieszeń na skarby to konar Poszukiwaczki");
  const czar = heroStats(mine, "czarodziejka", mine.loadouts.czarodziejka, [], buds);
  assert.equal(czar.maxHp, before.czarodziejka.maxHp + 3);
  assert.equal(czar.range, before.czarodziejka.range + 1);
  assert.equal(czar.stars, before.czarodziejka.stars + 1);
  assert.equal(czar.bounce, true);
  assert.equal(czar.firstHitFree, false);
  assert.equal(czar.radius, 0);
  const posz = heroStats(mine, "poszukiwaczka", mine.loadouts.poszukiwaczka, [], buds);
  assert.equal(posz.pull, 4);
  assert.equal(posz.perLevel, 2);
  assert.ok(Math.abs(posz.loot - before.poszukiwaczka.loot - 0.1) < 1e-9);
  assert.equal(before.poszukiwaczka.perLevel, 1);
  // Wyprawa zapamiętuje tylko pąki swojej klasy (zejście z pełnym drzewkiem).
  assert.ok(startRun(state, "czarodziejka").ok);
  const run = mineOf(state).run;
  assert.ok(run.tree.includes("czar-odbicie") && run.tree.includes("pien-1"));
  assert.ok(!run.tree.some((id) => BUDS[id].branch === "wojowniczka" || BUDS[id].branch === "poszukiwaczka"));
  assert.equal(runStats(state).maxHp, czar.maxHp);
  assert.equal(run.hp, czar.maxHp, "zejście z pełnymi serduszkami");
  assert.deepEqual(classBoosts(state, "czarodziejka"), treeBoosts(buds, "czarodziejka"));
  // Zapis wyprawy w toku pamięta pąki (nieznane znikają).
  const saved = JSON.parse(JSON.stringify(state));
  saved.adventure.mine.run.tree.push("nie-ma-takiego");
  assert.deepEqual(loadState(saved).adventure.mine.run.tree, run.tree);
});

test("P7 Kret taniej, łupy przy omdleniu, czwarta Iskierka bez Iskierek, które daje już drzewko", () => {
  // Kret Wiesław: −20% (zaokrąglenie, co najmniej 1 Dziupak); „za mało” liczone od ceny po zniżce.
  const plain = farm("f-drz-kret");
  startRun(plain, "czarodziejka");
  withEvent(plain, "kupiec");
  plain.money = 1000;
  const full = merchantOffers(plain);
  const state = fullFriends("f-drz-kret");
  openAll(state, ["korona-ruda", "korona-kret"]);
  startRun(state, "czarodziejka");
  withEvent(state, "kupiec");
  state.money = 1000;
  const cheap = merchantOffers(state);
  for (const offer of cheap) {
    const price = full.find((entry) => entry.key === offer.key).price;
    assert.equal(offer.price, Math.max(1, Math.round(price * 0.8)), offer.key);
  }
  const tea = cheap.find((offer) => offer.key === "herbatka");
  state.money = tea.price;
  assert.equal(merchantOffers(state).find((offer) => offer.key === "herbatka").reason, null);
  assert.ok(buyFromMerchant(state, "herbatka").ok);
  assert.equal(state.money, 0);
  // Omdlenie: bez drzewka połowa, z „Pewnymi kieszonkami” 65% łupów.
  const faint = (buds) => {
    const farmState = fullFriends("f-drz-omdlenie");
    openAll(farmState, buds);
    startRun(farmState, "wojowniczka");
    mineOf(farmState).run.loot = { "ruda:miedz": 20, dziupaki: 100 };
    return finishRun(farmState, { reason: "faint" }).loot;
  };
  assert.deepEqual(faint([]), { "ruda:miedz": 10, dziupaki: 50 });
  assert.deepEqual(faint(["korzenie-1", "korzenie-2", "korzenie-kieszonki"]), { "ruda:miedz": 13, dziupaki: 65 });
  // Iskierki: Wojowniczka ze skorupką nie dostaje „Twardej skorupki” do wyboru; z „Czwartą Iskierką” — cztery.
  const sparks = fullFriends("f-drz-iskierki");
  openAll(sparks, ["woj-skorupka", "korona-ruda", "korona-skrzynki", "korona-iskierka"]);
  startRun(sparks, "wojowniczka");
  for (let level = 1; level <= 6; level += 1) {
    mineOf(sparks).run.level = level;
    const choices = sparkChoices(sparks);
    assert.equal(choices.length, SPARK_CHOICES + 1);
    assert.ok(!choices.includes("tarcza"));
  }
  assert.equal(offerSparks(sparks).choices.length, 4);
  // Bez drzewka: trzy.
  const none = farm("f-drz-iskierki");
  startRun(none, "wojowniczka");
  assert.equal(sparkChoices(none).length, SPARK_CHOICES);
});

test("P7 walka: Czuły nosek — dwa razy na poziom; Szeroki huragan sięga o pół kafelka dalej", () => {
  const level = (foes) => ({ key: "farma:f-drz:kopalnia:1:1", level: 1, foes });
  const stats = (overrides = {}) => ({
    damage: 1,
    range: 1,
    pierce: 1,
    stars: 6,
    cooldown: 1,
    ability: "huragan",
    firstHitFree: false,
    ...overrides,
  });
  const owl = { x: 3.5, y: 5.5, facing: 1 };
  const nose = createCombat(level([]), stats());
  const twice = stats({ ability: "nosek", perLevel: 2 });
  assert.ok(useAbility(nose, owl, twice).ok);
  assert.equal(abilityLeft(nose, twice), 0);
  assert.ok(useAbility(nose, owl, twice).ok);
  assert.equal(useAbility(nose, owl, twice).reason, "juz");
  assert.equal(abilityLeft(nose, twice), Infinity);
  // Starsza walka z `nosek: true` — jedno użycie.
  const old = createCombat(level([]), stats());
  old.nosek = true;
  assert.ok(useAbility(old, owl, twice).ok);
  assert.equal(useAbility(old, owl, twice).reason, "juz");
  // Huragan: ćma 1,8 kafelka od Sówki — zwykły (1,5) jej nie sięga, z pąkiem (2) — tak.
  const far = () => createCombat(level([{ kind: "lampion", x: owl.x + 1.8 - 0.5, y: owl.y - 0.5 }]), stats());
  const hit = (combat, extra) => useAbility(combat, owl, stats({ damage: 50, ...extra })).events.length;
  const plain = far();
  const foe = plain.foes[0];
  assert.ok(Math.abs(Math.hypot(foe.x - owl.x, foe.y - owl.y) - 1.8) < 0.3, "ćma ok. 1,8 kafelka");
  assert.equal(hit(plain, {}), 0);
  assert.ok(hit(far(), { radius: 0.5 }) > 0);
});

test("P7 farma: Pojemna konewka +5, Uczciwa skrzynka +3%, Wietrzna gałązka +1 dzikie nasiono przy wietrze", () => {
  const plain = farm("f-drz-farma");
  const state = fullFriends("f-drz-farma");
  openAll(state, ["farma-konewka", "farma-skrzynka", "farma-nasiona"]);
  assert.deepEqual([farmBoosts(state).can, farmBoosts(state).box, farmBoosts(state).wind], [5, 0.03, 1]);
  assert.equal(canCapacity(state), canCapacity(plain) + 5);
  // Tęczowa konewka (bez dna) — dalej bez dna.
  state.levels.konewka = 99;
  assert.equal(canCapacity(state), Infinity);
  const dear = PLANTS.filter((entry) => entry.sell >= 60)[0];
  assert.ok(dear, "droga roślina");
  const key = `plon:${dear.id}`;
  const base = sellPrice(plain, key, "skrzynka");
  const boosted = sellPrice(state, key, "skrzynka");
  assert.ok(boosted > base && boosted <= Math.ceil(base * 1.03) + 1, `${base} → ${boosted}`);
  assert.equal(sellPrice(state, key, "targ"), sellPrice(plain, key, "targ"), "na targu bez zmian");
  // Wiatr rano: o jedno dzikie nasiono więcej (ta sama farma, ten sam dzień).
  const windy = (farmState) => {
    farmState.weather.today = "wiatr";
    morning(farmState);
    return farmState.forage.length;
  };
  for (const day of [3, 30, 50]) {
    const a = farm("f-drz-wiatr");
    const b = fullFriends("f-drz-wiatr");
    a.day = day;
    b.day = day;
    openAll(b, ["farma-konewka", "farma-nasiona"]);
    const without = windy(a);
    if (!without) continue;
    assert.equal(windy(b), without + 1, `dzień ${day}`);
  }
});

test("P7 zapis: puste drzewko na start, po wczytaniu tylko znane pąki w dobrej kolejności i nie ponad listki", () => {
  assert.deepEqual(defaultState("x").tree, { buds: [] });
  assert.deepEqual(loadState({}).tree, { buds: [] });
  const state = fullFriends("f-drz-zapis");
  openAll(state, ["korzenie-1", "korzenie-2", "pien-1", "farma-konewka"]);
  const again = loadState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(again.tree.buds, ["korzenie-1", "korzenie-2", "pien-1", "farma-konewka"]);
  // Nieznane, powtórzone i bez wymaganego pąka — znikają.
  assert.deepEqual(
    normalizeTree({ buds: ["korzenie-1", "x", "korzenie-1", 5, "korzenie-2", "korona-skrzynki", "korzenie-3"] }).buds,
    ["korzenie-1", "korzenie-2", "korzenie-3"],
  );
  assert.deepEqual(
    normalizeTree({ buds: ["korzenie-2", "korzenie-1"] }).buds,
    ["korzenie-1"],
    "wymagany pąk musi stać wcześniej na liście",
  );
  assert.deepEqual(normalizeTree(null).buds, []);
  assert.deepEqual(normalizeTree({ buds: "korzenie-1" }).buds, []);
  // Za mało listków (np. zapis z innego urządzenia): ostatnie pąki wracają — z zależnymi.
  assert.deepEqual(normalizeTree({ buds: ["korzenie-1", "pien-1", "korzenie-2"] }, 2).buds, ["korzenie-1", "pien-1"]);
  assert.deepEqual(normalizeTree({ buds: ["korzenie-1", "korzenie-2", "korzenie-mikstura"] }, 3).buds, [
    "korzenie-1",
    "korzenie-2",
  ]);
  const poor = farm("f-drz-bieda");
  friends(poor, "klementyna", 4);
  poor.tree = { buds: ["korzenie-1", "korzenie-2", "korzenie-3"] };
  assert.deepEqual(loadState(JSON.parse(JSON.stringify(poor))).tree.buds, ["korzenie-1"]);
  // Drzewko na farmie bez drzewka w zapisie (starsze zapisy) — puste.
  const older = JSON.parse(JSON.stringify(farm("f-drz-stary")));
  delete older.tree;
  assert.deepEqual(loadState(older).tree, { buds: [] });
});

// ---------- P8: Sowie Drzewko w grze ----------

/** Płótno-atrapa: liczy wypełnienia i liczby spoza zakresu (NaN, nieskończoność). */
function fakeContext() {
  const calls = { fill: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const target = { calls, globalAlpha: 1 };
  return new Proxy(target, {
    get(object, key) {
      if (key in object) return object[key];
      if (key === "fill") return () => (calls.fill += 1);
      return (...values) => check(...values);
    },
    set(object, key, value) {
      object[key] = value;
      return true;
    },
  });
}

test("P8 chatka: Sowie Drzewko w doniczce w prawym kącie chatki (2 kafelki), skrzynia dostępna z góry", async () => {
  const { houseScene } = await import("../../SowiaFarma/data/scenes.js");
  const { spotAt, walkable } = await import("../../SowiaFarma/world/tilemap.js");
  const state = farm("f-drzewko-dom");
  for (let level = 0; level <= 4; level += 1) {
    const scene = houseScene(level);
    const tree = scene.objects.find((object) => object.kind === "tree");
    assert.deepEqual(
      [tree.id, tree.name, tree.x, tree.y, tree.w, tree.h],
      ["drzewko", "Sowie Drzewko", 7, 5, 1, 2],
      `poziom ${level}`,
    );
    assert.equal(tree.requires, undefined);
    for (const y of [5, 6]) assert.equal(spotAt(scene, state, 7, y)?.object?.kind, "tree", `(7, ${y})`);
    // Kafelek nad drzewkiem i pod nim — wolne (Sówka dojdzie do skrzyni nawet przy gablocie).
    assert.ok(walkable(scene, state, 7, 4) && walkable(scene, state, 7, 7));
  }
});

test("P8 podgląd drzewka: listki wszystkie / wydane / wolne, „pąk czeka” — bez zmiany stanu", async () => {
  const { treeView } = await import("../../SowiaFarma/sim/tree.js");
  const state = farm("f-drzewko-podglad");
  delete state.tree;
  assert.deepEqual(treeView(state), { total: 0, spent: 0, free: 0, buds: [], ready: false });
  assert.equal(state.tree, undefined, "podgląd nie tworzy drzewka");
  friends(state, "klementyna", 2);
  assert.deepEqual(treeView(state), { total: 1, spent: 0, free: 1, buds: [], ready: true });
  state.tree = { buds: ["korzenie-1", "nieznany"] };
  // Wolnych listków brak — nic nie czeka.
  assert.deepEqual(treeView(state), { total: 1, spent: 1, free: 0, buds: ["korzenie-1"], ready: false });
  friends(state, "klementyna", 4);
  assert.equal(treeView(state).ready, true);
  // W trakcie wyprawy drzewko się nie zmienia — nic nie czeka.
  mineOf(state).run = { level: 1 };
  assert.equal(treeView(state).ready, false);
  delete mineOf(state).run;
  // Tylko pąki specjalne zostały, a przyjaźni brak — nic nie czeka mimo listków.
  const rich = fullFriends("f-drzewko-podglad-2");
  const order = budOrder().filter((id) => !BUDS[id].friend);
  openAll(rich, order);
  for (const id of BUD_IDS.filter((id) => BUDS[id].friend)) {
    const [who] = BUDS[id].friend;
    rich.friends[who].best = 0;
    rich.friends[who].petals = 0;
  }
  assert.equal(treeView(rich).ready, false);
});

test("P8 arkusz: zakładki obejmują każdy pąk raz, stany pąków, napisy przy zamkniętych, opiekunowie z dymkiem", async () => {
  const { KEEPER_TIPS, TREE_TABS, branchBuds, budState, leavesText, lockText } =
    await import("../../SowiaFarma/ui/tree.js");
  assert.deepEqual(
    TREE_TABS.map((entry) => entry.id),
    ["korzenie", "pien", "konary", "korona", "farma"],
  );
  const covered = TREE_TABS.flatMap((entry) => entry.branches.flatMap((branch) => branchBuds(branch)));
  assert.deepEqual([...covered].sort(), [...BUD_IDS].sort());
  assert.equal(new Set(covered).size, BUD_IDS.length);
  for (const [branch, info] of Object.entries(BRANCHES)) {
    if (info.keeper) assert.ok(KEEPER_TIPS[branch]?.length > 10, branch);
  }
  for (const text of Object.values(KEEPER_TIPS)) assert.ok(!EMOJI.test(text) && !SECRET.test(text));
  assert.deepEqual([1, 2, 5].map(leavesText), ["1 listek", "2 listki", "5 listków"]);
  const state = farm("f-drzewko-arkusz");
  friends(state, "bogna", 4);
  assert.deepEqual(budState(state, "korzenie-1"), { stan: "ready" });
  assert.equal(budState(state, "korzenie-2").stan, "locked");
  assert.equal(lockText(budState(state, "korzenie-2"), 2), "Najpierw: Mocne korzenie.");
  assert.equal(lockText(budState(state, "lekcja-bogny"), 2), "Otworzy go przyjaźń: 6 kwiatków u Bogny.");
  assert.equal(lockText(budState(state, "kozi-spryt"), 2), "Otworzy go przyjaźń: 10 kwiatków u Tarczy.");
  assert.equal(lockText({ reason: "malo-listkow" }, 1), "Za mało listków (wolne: 1).");
  assert.equal(lockText({ reason: "w-wyprawie" }, 1), "Drzewko zmienisz po powrocie z wyprawy.");
  openAll(state, ["korzenie-1"]);
  assert.deepEqual(budState(state, "korzenie-1"), { stan: "open" });
});

test("P8 ikonki: listek, drzewko, gałęzie i pąk w trzech stanach — SVG w stylu Sowiego Świata, bez emoji", async () => {
  const { BRANCH_ICON_IDS, branchIcon, budIcon, leafIcon, treeIcon } =
    await import("../../SowiaFarma/ui/tree-icons.js");
  assert.deepEqual(BRANCH_ICON_IDS, ["korzenie", "pien", "konary", "korona", "farma"]);
  const icons = [
    leafIcon(),
    treeIcon({ big: true }),
    ...BRANCH_ICON_IDS.map((id) => branchIcon(id)),
    ...["open", "ready", "locked"].flatMap((stan) => BRANCH_IDS.map((branch) => budIcon(stan, branch))),
  ];
  for (const icon of icons) {
    assert.match(icon, /^<svg class="farma-icon-svg( is-big)?" viewBox="0 0 40 40"/);
    assert.ok(icon.includes("#3b2f4a") && icon.includes('fill="#fff"'), "kontur i błysk");
    assert.ok(!EMOJI.test(icon) && !/NaN|undefined/.test(icon));
  }
  // Rozwinięty pąk ma kolor gałęzi, zamknięty — przerywany kontur i kłódkę, gotowy — iskierkę.
  assert.ok(budIcon("open", "korona").includes("#f4c542"));
  assert.ok(budIcon("locked").includes("stroke-dasharray"));
  assert.ok(budIcon("ready").includes("#7cc96a") && !budIcon("ready").includes("stroke-dasharray"));
});

test("P8 rysunek: drzewko rośnie z listkami (5 etapów), kwiatki pąków, złoty listek — bez błędnych liczb", async () => {
  const { BRANCH_COLORS, TREE_STAGES, sowieDrzewko, treeStage } = await import("../../SowiaFarma/render/art/tree.js");
  assert.deepEqual(TREE_STAGES, [0, 1, 10, 25, 45]);
  assert.deepEqual([0, 1, 9, 10, 24, 25, 44, 45, 85].map(treeStage), [0, 1, 1, 2, 2, 3, 3, 4, 4]);
  for (const branch of BRANCH_IDS) assert.match(BRANCH_COLORS[branch], /^#[0-9a-f]{6}$/);
  const fills = [];
  for (const leaves of [0, 3, 12, 30, 85]) {
    for (const buds of [[], BUD_IDS.slice(0, Math.min(leaves, BUD_IDS.length))]) {
      for (const ready of [false, true]) {
        const context = fakeContext();
        sowieDrzewko(context, 7, 5, { leaves, buds, ready });
        assert.equal(context.calls.bad, 0, `${leaves}/${buds.length}/${ready}`);
        fills.push(context.calls.fill);
      }
    }
  }
  // Większe drzewko i kwiatki — więcej kształtów; złoty listek dorysowuje się.
  assert.ok(fills[fills.length - 1] > fills[0]);
  const plain = fakeContext();
  const shiny = fakeContext();
  sowieDrzewko(plain, 0, 0, { leaves: 12 });
  sowieDrzewko(shiny, 0, 0, { leaves: 12, ready: true });
  assert.ok(shiny.calls.fill > plain.calls.fill);
});

test("P8 osiągnięcie „Rozłożyste drzewko”: 20 listków w drzewku, rysowana ikonka, metryka z farmy", async () => {
  const { ACHIEVEMENTS, academyCalls, createAcademyState } = await import("../../shared/meta/academy.js");
  const { EVENTS } = await import("../../shared/meta/progress-events.js");
  const entry = ACHIEVEMENTS.find((item) => item.id === "rozlozyste-drzewko");
  assert.equal(entry.label, "Rozłożyste drzewko");
  assert.deepEqual(entry.goals, [["farmaTree", 20]]);
  assert.match(entry.icon, /^<svg class="menu-achievement-icon" viewBox="0 0 32 32"/);
  assert.ok(entry.icon.includes("#3b2f4a") && entry.icon.includes('fill="#fff"'));
  assert.ok(!EMOJI.test(entry.icon + entry.text) && !/NaN|undefined/.test(entry.icon));
  const calls = academyCalls(EVENTS.IDLE, { gameId: "farma", days: 1, tree: 21, gains: {} });
  assert.deepEqual(
    calls.find((call) => call[1] === "farmaTree"),
    ["farma", "farmaTree", 21, "max"],
  );
  const academy = createAcademyState({ now: () => Date.UTC(2026, 11, 13, 12), notify: () => {} });
  academy.record("farma", "farmaTree", 19);
  assert.equal(academy.state().achievements["rozlozyste-drzewko"], undefined);
  academy.record("farma", "farmaTree", 20);
  assert.ok(academy.state().achievements["rozlozyste-drzewko"]);
  // Całe drzewko jednej klasy daje więcej niż 20 listków (osiągnięcie jest do zdobycia).
  const general = BUD_IDS.filter((id) => !BRANCHES[BUDS[id].branch].cls);
  assert.ok(spentOf(general) >= 20);
});
