// Sowia Farma — Kuchnia, etap KU4 „Koszyk na drogę” (Analiza 10, rozdz. 4.6): danie z plecaka wybrane w Przedsionku,
// zjedzone przy „Schodzę!” (jedno na wyprawę), 9 bonusów w `heroStats` (każdy × jakość), „odpoczynek” co kilka
// poziomów, „bogata żyła” (+1 rudy), danie w wyniku wyprawy i normalizacja zapisu.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ROCKS } from "../../SowiaFarma/data/mine.js";
import { MEAL_EFFECTS, MEAL_EFFECT_IDS, RECIPES, dishKey, effectValue } from "../../SowiaFarma/data/recipes.js";
import {
  bagMeals,
  breakRock,
  chooseMeal,
  currentLevel,
  descend,
  finishRun,
  heroStats,
  isMealKey,
  mealBoosts,
  mineOf,
  packedMeal,
  runStats,
  startRun,
} from "../../SowiaFarma/sim/mine.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

// Świeża farma w dniu `day`.
const farmOn = (seed = "f-koszyk1", day = 30) => {
  const state = defaultState(seed);
  state.day = day;
  return state;
};

// Przepis z danym bonusem (pierwszy z katalogu).
const recipeWith = (effect) => RECIPES.find((entry) => entry.effects.includes(effect));

test("KU4 bonusy dań: każdy z 9 efektów × jakość ★–★★★ z tabeli (rozdz. 4.6); bez dania — same zera", () => {
  assert.deepEqual(MEAL_EFFECT_IDS, ["hp", "speed", "damage", "cooldown", "chest", "loot", "light", "ore", "regen"]);
  for (const effect of MEAL_EFFECT_IDS) {
    const entry = recipeWith(effect);
    assert.ok(entry, `przepis z bonusem ${effect}`);
    for (const quality of [1, 2, 3]) {
      const boosts = mealBoosts(dishKey(entry.id, quality));
      assert.equal(boosts[effect], MEAL_EFFECTS[effect].values[quality - 1], `${effect} ${quality}`);
      assert.equal(boosts[effect], effectValue(effect, quality));
      for (const other of MEAL_EFFECT_IDS.filter((id) => !entry.effects.includes(id))) assert.equal(boosts[other], 0);
    }
  }
  assert.deepEqual(Object.values(mealBoosts(null)), Array(9).fill(0));
  assert.deepEqual(Object.values(mealBoosts("danie:nieznane")), Array(9).fill(0));
  assert.deepEqual(Object.values(mealBoosts("plon:marchew")), Array(9).fill(0));
  assert.equal(isMealKey("danie:zupaDyniowa:3"), true);
  assert.equal(isMealKey("danie:nieznane"), false);
  assert.equal(isMealKey("plon:dynia"), false);
});

test("KU4 heroStats: danie dodaje bonusy (mniejsze niż Iskierki) i łączy się z resztą cech", () => {
  const mine = mineOf(farmOn());
  const base = heroStats(mine, "wojowniczka");
  const with3 = (effect) => heroStats(mine, "wojowniczka", undefined, [], [], dishKey(recipeWith(effect).id, 3));
  assert.equal(with3("hp").maxHp, base.maxHp + 2);
  assert.equal(heroStats(mine, "wojowniczka", undefined, [], [], "danie:zupaJarzynowa").maxHp, base.maxHp + 1);
  assert.ok(Math.abs(with3("damage").damage - base.damage * 1.15) < 1e-9);
  assert.ok(Math.abs(with3("cooldown").cooldown - base.cooldown * 0.85) < 1e-9);
  assert.ok(Math.abs(with3("speed").speed - (base.speed + 0.15)) < 1e-9);
  assert.ok(Math.abs(with3("chest").chest - (base.chest + 0.15)) < 1e-9);
  assert.ok(Math.abs(with3("loot").loot - (base.loot + 0.15)) < 1e-9);
  assert.equal(with3("light").light, base.light + 2);
  assert.equal(with3("ore").oreChance, 0.6);
  assert.equal(with3("regen").regen, 5);
  assert.equal(with3("regen").meal, "danie:kapusniak:3");
  assert.deepEqual([base.meal, base.oreChance, base.regen], [null, 0, 0]);
  // Iskierka „Siła” (+20%) i danie ★★★ (+15%) — mnożą się.
  const both = heroStats(mine, "wojowniczka", undefined, ["sila"], [], dishKey(recipeWith("damage").id, 3));
  assert.ok(Math.abs(both.damage - base.damage * 1.2 * 1.15) < 1e-9);
});

test("KU4 wybór dania: tylko danie z plecaka, „Bez dania”, wybór znika, gdy dania już nie ma; lista dań w plecaku", () => {
  const state = farmOn();
  assert.deepEqual(chooseMeal(state, "plon:dynia"), { ok: false, reason: "zablokowane" });
  assert.deepEqual(chooseMeal(state, "danie:zupaDyniowa"), { ok: false, reason: "brak-przedmiotu" });
  state.bag["danie:zupaDyniowa"] = 1;
  state.bag["danie:zupaDyniowa:3"] = 2;
  state.bag["danie:salatkaWiosenna"] = 1;
  state.bag["plon:dynia"] = 4;
  assert.deepEqual(
    bagMeals(state).map((entry) => entry.key),
    ["danie:salatkaWiosenna", "danie:zupaDyniowa:3", "danie:zupaDyniowa"],
  );
  assert.equal(bagMeals(state)[1].count, 2);
  assert.deepEqual(chooseMeal(state, "danie:zupaDyniowa:3"), { ok: true, meal: "danie:zupaDyniowa:3" });
  assert.equal(packedMeal(state), "danie:zupaDyniowa:3");
  // Danie zostaje w plecaku do „Schodzę!”.
  assert.equal(state.bag["danie:zupaDyniowa:3"], 2);
  delete state.bag["danie:zupaDyniowa:3"];
  assert.equal(packedMeal(state), null);
  assert.equal(mineOf(state).meal, "danie:zupaDyniowa:3");
  assert.deepEqual(chooseMeal(state, null), { ok: true, meal: null });
  assert.equal(mineOf(state).meal, null);
});

test("KU4 zejście: Sówka zjada jedno danie z plecaka, bonus do końca wyprawy (też po omdleniu), danie w wyniku", () => {
  const state = farmOn();
  state.bag["danie:zupaDyniowa:3"] = 2;
  chooseMeal(state, "danie:zupaDyniowa:3");
  const base = heroStats(mineOf(state), "wojowniczka");
  const started = startRun(state, "wojowniczka");
  assert.ok(started.ok);
  assert.equal(state.bag["danie:zupaDyniowa:3"], 1);
  assert.equal(started.run.meal, "danie:zupaDyniowa:3");
  assert.equal(started.run.hp, base.maxHp + 2);
  assert.equal(runStats(state).maxHp, base.maxHp + 2);
  // Zostało jeszcze jedno — wybór zostaje na następną wyprawę.
  assert.equal(mineOf(state).meal, "danie:zupaDyniowa:3");
  // Zapis i odczyt w trakcie wyprawy: danie działa dalej.
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(mineOf(loaded).run.meal, "danie:zupaDyniowa:3");
  assert.equal(runStats(loaded).maxHp, base.maxHp + 2);
  const result = finishRun(state, { reason: "faint" });
  assert.ok(result.ok);
  assert.equal(mineOf(state).last.meal, "danie:zupaDyniowa:3");
  // Następna wyprawa zjada ostatnie danie i czyści wybór.
  state.day += 1;
  startRun(state, "wojowniczka");
  assert.equal(state.bag["danie:zupaDyniowa:3"], undefined);
  assert.equal(mineOf(state).meal, null);
  assert.equal(mineOf(state).run.meal, "danie:zupaDyniowa:3");
  finishRun(state);
  // Bez dania w Koszyku — wyprawa bez bonusu, plecak bez zmian.
  state.day += 1;
  state.bag["danie:zupaJarzynowa"] = 1;
  startRun(state, "wojowniczka");
  assert.equal(mineOf(state).run.meal, null);
  assert.equal(state.bag["danie:zupaJarzynowa"], 1);
  assert.equal(mineOf(state).run.hp, base.maxHp);
  finishRun(state);
  assert.equal(mineOf(state).last.meal, null);
});

test("KU4 danie wybrane, ale już nie w plecaku (sprzedane) — wyprawa bez dania, wybór znika", () => {
  const state = farmOn("f-koszyk2");
  state.bag["danie:barszcz"] = 1;
  chooseMeal(state, "danie:barszcz");
  delete state.bag["danie:barszcz"];
  const started = startRun(state, "czarodziejka");
  assert.ok(started.ok);
  assert.equal(started.run.meal, null);
  assert.equal(mineOf(state).meal, null);
});

test("KU4 odpoczynek: ½ serduszka przy zejściu na co N-ty poziom (★ co 8, ★★★ co 5), nie ponad pełne zdrowie", () => {
  const state = farmOn("f-koszyk3");
  state.bag["danie:kapusniak"] = 1;
  chooseMeal(state, "danie:kapusniak");
  startRun(state, "wojowniczka");
  const run = mineOf(state).run;
  const max = runStats(state).maxHp;
  assert.equal(runStats(state).regen, 8);
  run.hp = max - 3;
  const rests = [];
  while (run.level < 17) {
    run.event = null;
    const result = descend(state);
    if (result.rest) rests.push(result.level);
  }
  assert.deepEqual(rests, [8, 16]);
  assert.equal(run.hp, max - 1);
  // Pełne zdrowie — bez dodatku ponad maksimum.
  run.hp = max;
  while (run.level < 25) {
    run.event = null;
    descend(state);
  }
  assert.equal(run.hp, max);
  // ★★★ — co 5 poziomów.
  const other = farmOn("f-koszyk4");
  other.bag["danie:kapusniak:3"] = 1;
  chooseMeal(other, "danie:kapusniak:3");
  startRun(other, "wojowniczka");
  mineOf(other).run.hp = 2;
  const restLevels = [];
  while (mineOf(other).run.level < 15) {
    mineOf(other).run.event = null;
    const result = descend(other);
    if (result.rest) restLevels.push(result.level);
  }
  assert.deepEqual(restLevels, [5, 10, 15]);
  assert.equal(mineOf(other).run.hp, 5);
});

test("KU4 bogata żyła: kamień z rudą daje czasem +1 rudy (tylko z daniem), reszta łupów bez zmian", () => {
  let richer = 0;
  let rocks = 0;
  for (let attempt = 1; attempt <= 30; attempt += 1) {
    const seed = `f-zyla${String(attempt).padStart(2, "0")}`;
    const plain = farmOn(seed);
    const fed = farmOn(seed);
    fed.bag["danie:gulaszGornika:3"] = 1;
    chooseMeal(fed, "danie:gulaszGornika:3");
    startRun(plain, "wojowniczka");
    startRun(fed, "wojowniczka");
    assert.equal(runStats(fed).oreChance, 0.6);
    const level = currentLevel(plain);
    assert.deepEqual(currentLevel(fed).rocks, level.rocks);
    level.rocks.forEach((rock, index) => {
      if (!ROCKS[rock.kind].drop?.startsWith("ruda:") || ROCKS[rock.kind].pick > 0 || rock.done) return;
      const a = breakRock(plain, index);
      const b = breakRock(fed, index);
      assert.ok(a.ok && b.ok);
      assert.equal(b.drops[0][0], a.drops[0][0]);
      assert.ok([a.drops[0][1], a.drops[0][1] + 1].includes(b.drops[0][1]));
      rocks += 1;
      if (b.drops[0][1] > a.drops[0][1]) richer += 1;
    });
  }
  assert.ok(rocks >= 10, `kamieni z rudą: ${rocks}`);
  // Szansa 60% — przy kilkunastu kamieniach na pewno coś, ale nie wszystko.
  assert.ok(richer > 0 && richer < rocks, `${richer} z ${rocks}`);
});

test("KU4 zapis: nieznane danie w Koszyku i w wyprawie znika przy wczytaniu, znane zostaje", () => {
  const state = farmOn("f-koszyk5");
  mineOf(state).meal = "danie:nieznane";
  let loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(mineOf(loaded).meal, null);
  mineOf(state).meal = "danie:ciastoDyniowe:2";
  loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(mineOf(loaded).meal, "danie:ciastoDyniowe:2");
  // Stary zapis bez pola `meal` — pusty Koszyk.
  delete state.adventure.mine.meal;
  loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(mineOf(loaded).meal, null);
});
