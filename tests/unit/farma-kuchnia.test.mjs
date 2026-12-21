// Sowia Farma — Kuchnia, etap KU1 (Analiza 10, rozdz. 4): katalog przepisów i bonusów, gotowanie (składniki z plecaka
// i skrzyni, jakość dania, „Najlepsze składniki”, miedziane garnki, piekarnik), sprzedaż dań, prezenty, przepisy
// w sklepach i na kramach, Zeszyt od Wujka Romana i zapis `kitchen` z normalizacją.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FRIENDS, GIFT_KINDS, PEOPLE_IDS, UNIVERSAL } from "../../SowiaFarma/data/friends.js";
import { MINE_ITEMS, SPECIALS, hasQuality, isCrop, isDish, itemInfo } from "../../SowiaFarma/data/items.js";
import { PLANTS, plantById } from "../../SowiaFarma/data/plants.js";
import {
  MEAL_EFFECTS,
  MEAL_EFFECT_IDS,
  RECIPES,
  RECIPE_GROUPS,
  RECIPE_IDS,
  STAPLES,
  START_RECIPES,
  dishKey,
  effectText,
  effectValue,
  recipeById,
} from "../../SowiaFarma/data/recipes.js";
import { SHOPS } from "../../SowiaFarma/data/npcs.js";
import { VISITOR_IDS } from "../../SowiaFarma/data/visitors.js";
import { SPARKS } from "../../SowiaFarma/data/mine.js";
import { bagGroup, countAnyQuality, groupItems, takeAnyQuality } from "../../SowiaFarma/sim/bag.js";
import { sell, sellAll, sellPrice, shipToBox } from "../../SowiaFarma/sim/economy.js";
import { baseKey, giftPetals, giftable, reactionOf } from "../../SowiaFarma/sim/friends.js";
import {
  COOK_MAX,
  buyRecipe,
  cook,
  cookable,
  dishQuality,
  dishesCooked,
  grantNotebook,
  kramRecipeOffer,
  learnRecipe,
  normalizeKitchen,
  planCook,
  recipeOffers,
} from "../../SowiaFarma/sim/kitchen.js";
import { nextVisitOf } from "../../SowiaFarma/sim/visitors.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

/** Wartość składnika do ceny dania: plon — cena plonu, kategoria — najtańszy plon kategorii, reszta — cena w grze. */
function ingredientValue(selector) {
  if (selector.startsWith("kategoria:"))
    return Math.min(...PLANTS.filter((entry) => entry.category === selector.slice(10)).map((entry) => entry.sell));
  if (selector.startsWith("plon:")) return plantById(selector.slice(5)).sell;
  if (STAPLES[selector]) return STAPLES[selector].price;
  if (SPECIALS[selector]) return SPECIALS[selector].sell;
  return MINE_ITEMS[selector].sell;
}

/** Farma z Kuchnią (dom 2), Dziupakami i podanymi przepisami. */
function kitchenFarm(recipes = RECIPE_IDS, seed = "f-kuchnia") {
  const state = loadState(defaultState(seed));
  state.levels.dom = 2;
  state.money = 50000;
  state.bag = {};
  state.chest = {};
  state.kitchen.recipes = [...recipes];
  return state;
}

test("KU1 katalog: 28 przepisów (+ 13 z Zagrody od Z3, + 5 leśnych od L6), składniki istnieją, cena dania ≈ 1,3 × składników, źródła i grupy poprawne", () => {
  assert.equal(RECIPES.length, 46);
  assert.equal(RECIPES.filter((entry) => !entry.zagroda && !entry.las).length, 28);
  assert.equal(RECIPES.filter((entry) => entry.las).length, 5);
  assert.equal(new Set(RECIPE_IDS).size, RECIPES.length);
  assert.deepEqual(START_RECIPES, ["zupaJarzynowa", "salatkaWiosenna"]);
  const shops = new Set();
  const visitors = new Set();
  for (const entry of RECIPES) {
    assert.ok(entry.name && RECIPE_GROUPS[entry.group], entry.id);
    assert.equal(recipeById(entry.id), entry);
    let value = 0;
    for (const [selector, need] of Object.entries(entry.items)) {
      assert.ok(Number.isInteger(need) && need > 0, `${entry.id}: ${selector}`);
      if (selector.startsWith("plon:")) assert.ok(plantById(selector.slice(5)), `${entry.id}: ${selector}`);
      else if (selector.startsWith("kategoria:"))
        assert.ok(
          PLANTS.some((plant) => plant.category === selector.slice(10)),
          selector,
        );
      else assert.notEqual(itemInfo(selector).name, selector, `${entry.id}: ${selector}`);
      value += ingredientValue(selector) * need;
    }
    const ratio = entry.price / value;
    assert.ok(ratio >= 1.1 && ratio <= 1.5, `${entry.id}: ${entry.price} / ${value} = ${ratio.toFixed(2)}`);
    assert.equal(entry.price % 5, 0, entry.id);
    // Dania z Zagrody (Z3) mają dwa różne bonusy, pozostałe — jeden.
    assert.equal(entry.effects.length, entry.zagroda ? 2 : 1, entry.id);
    assert.equal(new Set(entry.effects).size, entry.effects.length, entry.id);
    for (const effect of entry.effects) assert.ok(MEAL_EFFECTS[effect], `${entry.id}: ${effect}`);
    if (entry.from.shop) {
      assert.ok(SHOPS[entry.from.shop], entry.id);
      assert.ok(entry.from.price > 0, entry.id);
      shops.add(entry.from.shop);
    } else if (entry.from.visitor) {
      assert.ok(VISITOR_IDS.includes(entry.from.visitor), entry.id);
      visitors.add(entry.from.visitor);
    } else if (entry.from.friend) {
      // Z3: rodzinne przepisy kózek (za 4 kwiatki).
      assert.equal(entry.from.flowers, 4, entry.id);
      assert.equal(entry.zagroda, true, entry.id);
    } else if (entry.from.letter) {
      // L6: leśne przepisy z listów Wujka po odzyskaniu polany Lasu.
      assert.equal(entry.from.letter, `list-las-${entry.from.glade}`, entry.id);
      assert.equal(entry.las, true, entry.id);
    } else assert.equal(entry.from.start, true, entry.id);
  }
  assert.deepEqual([...shops].sort(), ["gniazdko", "kozy", "kuznia", "kwiaciarnia", "stolarnia", "targ"]);
  assert.deepEqual([...visitors].sort(), [...VISITOR_IDS].sort(), "każdy gość ma jeden przepis");
  for (const id of VISITOR_IDS) assert.equal(RECIPES.filter((entry) => entry.from.visitor === id).length, 1, id);
  // Każdy bonus jest w jakimś przepisie.
  for (const effect of MEAL_EFFECT_IDS)
    assert.ok(
      RECIPES.some((entry) => entry.effects.includes(effect)),
      effect,
    );
});

test("KU1 bonusy: 9 rodzajów, rosną z jakością, przy ★★★ nie mocniejsze niż Iskierka, opisy bez emoji", () => {
  assert.equal(MEAL_EFFECT_IDS.length, 9);
  for (const id of MEAL_EFFECT_IDS) {
    const [one, two, three] = MEAL_EFFECTS[id].values;
    if (id === "regen") assert.ok(one >= two && two >= three && three >= 2, id);
    else assert.ok(one <= two && two <= three, id);
    for (const quality of [1, 2, 3]) {
      const text = effectText(id, quality);
      assert.ok(text.length > 3, id);
      assert.doesNotMatch(text, /\p{Extended_Pictographic}/u);
    }
  }
  // Iskierki (data/mine.js): serduszko +1 (2 połówki), siła +20%, skrzynki +25%, oczy +2, odnowienie 0,8 (−20%).
  assert.ok(effectValue("hp", 3) <= 2);
  assert.ok(effectValue("damage", 3) < 0.2 && effectValue("speed", 3) < 0.2 && effectValue("cooldown", 3) < 0.2);
  assert.ok(effectValue("chest", 3) < 0.25 && effectValue("light", 3) <= 2 && effectValue("ore", 3) < 1);
  assert.ok(SPARKS && Object.keys(SPARKS).length > 0);
  assert.equal(effectText("hp", 1), "+½ serduszka");
  assert.equal(effectText("hp", 3), "+1 serduszko");
  assert.equal(effectText("speed", 2), "+10% szybkości");
  assert.equal(effectText("regen", 1), "½ serduszka co 8 poziomów");
  assert.equal(effectText("regen", 3), "½ serduszka co 5 poziomów");
});

test("KU1 przedmioty: dania z jakością w kluczu, mąka i cukier, grupy plecaka „Dania” i „Do kuchni”", () => {
  assert.equal(dishKey("barszcz"), "danie:barszcz");
  assert.equal(dishKey("barszcz", 3), "danie:barszcz:3");
  assert.equal(itemInfo("danie:barszcz").name, "Barszcz");
  assert.equal(itemInfo("danie:barszcz:2").name, "Barszcz ★★");
  assert.equal(itemInfo("danie:barszcz:3").quality, 3);
  assert.equal(itemInfo("kuchnia:maka").name, "Mąka");
  assert.equal(itemInfo("kuchnia:cukier").name, "Cukier");
  assert.ok(hasQuality("danie:barszcz:2") && hasQuality("plon:dynia") && !hasQuality("kuchnia:maka"));
  assert.ok(isDish("danie:barszcz") && !isDish("plon:burak") && !isCrop("danie:barszcz"));
  assert.equal(bagGroup("danie:barszcz:2"), "dania");
  assert.equal(bagGroup("kuchnia:maka"), "kuchnia");
  const groups = groupItems({ "danie:barszcz": 1, "kuchnia:maka": 2, "plon:dynia": 1 }).map(
    (entry) => entry.group.name,
  );
  assert.deepEqual(groups, ["Plony", "Dania", "Do kuchni"]);
  const items = { "danie:barszcz": 1, "danie:barszcz:3": 2 };
  assert.equal(countAnyQuality(items, "danie:barszcz"), 3);
  assert.ok(takeAnyQuality(items, "danie:barszcz", 2));
  assert.deepEqual(items, { "danie:barszcz:3": 1 });
});

test("KU1 gotowanie: składniki z plecaka, potem ze skrzyni; danie do plecaka; licznik ugotowanych", () => {
  const state = kitchenFarm();
  state.bag = { "plon:dynia": 1, "plon:marchew": 1 };
  state.chest = { "plon:cebula": 2 };
  const result = cook(state, "zupaDyniowa");
  assert.equal(result.ok, true);
  assert.deepEqual(result.made, { "danie:zupaDyniowa": 1 });
  assert.deepEqual(state.bag, { "danie:zupaDyniowa": 1 });
  assert.deepEqual(state.chest, { "plon:cebula": 1 });
  assert.equal(state.stats.cooked, 1);
  assert.equal(state.kitchen.cooked.zupaDyniowa, 1);
  assert.equal(dishesCooked(state), 1);
  // Brak składników — nic nie znika, wiadomo czego brakuje.
  const fail = cook(state, "zupaDyniowa");
  assert.deepEqual(fail, { ok: false, reason: "brak-skladnikow", missing: ["plon:dynia", "plon:marchew"] });
  assert.deepEqual(state.chest, { "plon:cebula": 1 });
});

test("KU1 gotowanie: warunki — kuchnia w domu, znany przepis, piekarnik do wypieków", () => {
  const state = kitchenFarm(["zupaDyniowa", "chlebKukurydziany"]);
  state.bag = { "plon:dynia": 1, "plon:marchew": 1, "plon:cebula": 1, "plon:kukurydza": 1, "kuchnia:maka": 2 };
  assert.equal(cook(state, "nieMa").reason, "nieznany-przepis");
  assert.equal(cook(state, "barszcz").reason, "nie-znasz");
  assert.equal(cook(state, "chlebKukurydziany").reason, "brak-piekarnika");
  state.levels.piekarnik = 1;
  assert.equal(cook(state, "chlebKukurydziany").ok, true);
  state.levels.dom = 1;
  assert.equal(cook(state, "zupaDyniowa").reason, "brak-kuchni");
});

test("KU1 jakość dania: średnia jakości plonów; mąka się nie liczy; garnki — w górę; „Najlepsze składniki”", () => {
  assert.equal(dishQuality(0, 0), 1);
  assert.equal(dishQuality(4, 3), 1); // 1,33
  assert.equal(dishQuality(4, 3, true), 2);
  assert.equal(dishQuality(5, 2), 3); // 2,5 → 3
  assert.equal(dishQuality(6, 3, true), 2);
  const state = kitchenFarm(["plackiZCukinii", "salatkaWiosenna", "zupaJarzynowa"]);
  state.bag = { "plon:cukinia:3": 3, "kuchnia:maka": 1 };
  assert.deepEqual(cook(state, "plackiZCukinii").made, { "danie:plackiZCukinii:3": 1 });
  // Najlepsze najpierw (domyślnie): złota sałata i srebrne rzodkiewki zamiast zwykłych.
  state.bag = { "plon:salata": 1, "plon:salata:3": 1, "plon:rzodkiewka": 2, "plon:rzodkiewka:2": 2 };
  assert.equal(planCook(state, "salatkaWiosenna").quality, 2); // (3 + 2 + 2) / 3 = 2,33
  assert.deepEqual(cook(state, "salatkaWiosenna").made, { "danie:salatkaWiosenna:2": 1 });
  assert.deepEqual(state.bag, { "danie:salatkaWiosenna:2": 1, "plon:salata": 1, "plon:rzodkiewka": 2 });
  // Wyłączony przełącznik — najpierw zwykłe.
  state.prefs.bestFirst = false;
  state.bag = { "plon:salata": 1, "plon:salata:3": 1, "plon:rzodkiewka": 2, "plon:rzodkiewka:2": 2 };
  assert.deepEqual(cook(state, "salatkaWiosenna").made, { "danie:salatkaWiosenna": 1 });
  assert.equal(state.bag["plon:salata:3"], 1);
  // Miedziane garnki: (1 + 1 + 2) / 3 = 1,33 → ★★.
  state.levels.garnki = 1;
  state.bag = { "plon:marchew": 2, "plon:burak:2": 1 };
  assert.deepEqual(cook(state, "zupaJarzynowa").made, { "danie:zupaJarzynowa:2": 1 });
});

test("KU1 dowolne warzywa: najpierw tańsze, konkretne składniki nie przepadają w kategorii", () => {
  const state = kitchenFarm();
  state.bag = { "plon:dynia": 2, "plon:rzodkiewka": 2, "plon:marchew": 1, "plon:cebula": 1 };
  // Zupa jarzynowa bierze tańsze warzywa (rzodkiewki, marchew), dynie zostają.
  assert.deepEqual(cook(state, "zupaJarzynowa").made, { "danie:zupaJarzynowa": 1 });
  assert.equal(state.bag["plon:dynia"], 2);
  assert.equal(state.bag["plon:cebula"], 1);
  // Kwiaty i owoce nie są warzywami.
  state.bag = { "plon:roza": 5, "plon:truskawka": 5 };
  assert.equal(cook(state, "zupaJarzynowa").reason, "brak-skladnikow");
  // Gdy są tylko drogie warzywa — też się da (dowolne warzywo), jakość jak zwykle ze średniej.
  state.bag = { "plon:dynia:3": 2, "plon:dynia": 1 };
  const plan = planCook(state, "zupaJarzynowa");
  assert.equal(plan.ok, true);
  assert.equal(plan.quality, 2); // (3 + 3 + 1) / 3 = 2,33
});

test("KU1 „×5” i „Ile się da”: kolejne dania, jakość może się zmieniać, pełny plecak — do skrzyni", () => {
  const state = kitchenFarm(["barszcz"]);
  state.bag = { "plon:burak:3": 2, "plon:burak": 4, "plon:czosnek": 3 };
  assert.equal(cookable(state, "barszcz"), 3);
  const result = cook(state, "barszcz", Infinity);
  assert.equal(result.count, 3);
  assert.deepEqual(result.made, { "danie:barszcz:2": 1, "danie:barszcz": 2 });
  assert.equal(state.stats.cooked, 3);
  assert.equal(cookable(state, "barszcz"), 0);
  // Pełny plecak (12 miejsc zajętych) — składniki ze skrzyni, danie trafia do skrzyni, nic nie ginie.
  state.bag = {};
  for (let index = 0; index < 12; index += 1) state.bag[`nawoz:jakosc${index}`] = 1;
  state.chest = { "plon:burak": 2, "plon:czosnek": 1 };
  const full = cook(state, "barszcz", 5);
  assert.equal(full.count, 1);
  assert.deepEqual(full.where, { "danie:barszcz": "skrzynia" });
  assert.equal(state.chest["danie:barszcz"], 1);
  assert.ok(COOK_MAX >= 99);
});

test("KU1 sprzedaż dań: u Henia i w skrzynce, stała cena × jakość, bez „Sprzedaj wszystkie plony”; mąka nie", () => {
  const state = kitchenFarm();
  const barszcz = recipeById("barszcz").price;
  assert.equal(sellPrice(state, "danie:barszcz", "targ"), barszcz);
  assert.equal(sellPrice(state, "danie:barszcz:2", "targ"), Math.round(barszcz * 1.25));
  assert.equal(sellPrice(state, "danie:barszcz:3", "targ"), Math.round(barszcz * 1.5));
  assert.equal(sellPrice(state, "danie:barszcz", "kwiaciarnia"), 0);
  assert.equal(sellPrice(state, "kuchnia:maka", "targ"), 0);
  assert.equal(sellPrice(state, "danie:nieMa", "targ"), 0);
  // Ta sama cena każdego dnia (bez wahań i hitu dnia).
  const other = kitchenFarm();
  other.day = 17;
  assert.equal(sellPrice(other, "danie:barszcz", "targ"), barszcz);
  state.bag = { "danie:barszcz": 2, "plon:burak": 1 };
  const all = sellAll(state);
  assert.equal(all.count, 1, "„Sprzedaj wszystkie plony” sprzedaje tylko plony");
  assert.equal(state.bag["danie:barszcz"], 2);
  const before = state.money;
  assert.equal(sell(state, "danie:barszcz", 2).money, barszcz * 2);
  assert.equal(state.money, before + barszcz * 2);
  assert.equal(state.stats.soldTotal, 1, "dania nie liczą się do sprzedanych plonów (odblokowania nasion)");
  state.levels.skrzynka = 1;
  state.bag = { "danie:barszcz": 1 };
  assert.equal(shipToBox(state, "danie:barszcz").ok, true);
});

test("KU1 prezenty: danie — lubiane przez wszystkich, ulubione dania mieszkańców i gości, ★★ +1 płatek", () => {
  assert.ok(GIFT_KINDS.includes("danie"));
  assert.ok(UNIVERSAL.liked.includes("danie:*"));
  assert.ok(giftable("danie:barszcz:2"));
  assert.ok(!giftable("danie:nieMa"));
  assert.ok(!giftable("kuchnia:maka"));
  assert.equal(baseKey("danie:barszcz:3"), "danie:barszcz");
  let favourites = 0;
  for (const id of PEOPLE_IDS) {
    const loved = FRIENDS[id].loved.filter((selector) => selector.startsWith("danie:"));
    for (const selector of loved) assert.ok(recipeById(selector.slice(6)), `${id}: ${selector}`);
    favourites += loved.length;
  }
  assert.ok(favourites >= 12);
  assert.equal(reactionOf("henio", "danie:salatkaOwocowa:2"), "loved");
  assert.equal(reactionOf("bogna", "danie:gulaszGornika"), "loved");
  assert.equal(reactionOf("wieslaw", "danie:grzybowaZapiekanka"), "loved");
  assert.equal(reactionOf("henio", "danie:barszcz"), "liked");
  assert.equal(giftPetals("henio", "danie:barszcz"), 2);
  assert.equal(giftPetals("henio", "danie:barszcz:2"), 3);
  assert.equal(giftPetals("henio", "danie:salatkaOwocowa:3"), 4);
});

test("KU1 przepisy w sklepach: po Kuchni, cena ze zniżką przyjaciela, raz; kram gościa w dniu wizyty", () => {
  const state = kitchenFarm([]);
  state.levels.dom = 1;
  assert.deepEqual(recipeOffers(state, "kozy"), [], "bez Kuchni — bez przepisów");
  state.levels.dom = 2;
  const offers = recipeOffers(state, "kozy");
  assert.deepEqual(
    offers.map((offer) => offer.id),
    ["zupaDyniowa", "kapusniak", "barszcz", "salatkaZimowa", "kremPorowy"],
  );
  assert.equal(recipeOffers(state, "kwiaciarnia").length, 0, "Kwiaciarnia otwiera się od Rangi 2");
  const money = state.money;
  assert.deepEqual(buyRecipe(state, "kozy", "zupaDyniowa"), { ok: true, id: "zupaDyniowa", price: 300 });
  assert.equal(state.money, money - 300);
  assert.equal(state.stats.spent, 300);
  assert.equal(buyRecipe(state, "kozy", "zupaDyniowa").reason, "juz-jest");
  assert.equal(recipeOffers(state, "kozy")[0].known, true);
  assert.equal(buyRecipe(state, "kozy", "barszcz-nie-ma").reason, "zablokowane");
  assert.equal(buyRecipe(state, "targ", "zupaDyniowa").reason, "zablokowane");
  state.money = 10;
  assert.equal(buyRecipe(state, "kozy", "barszcz").reason, "za-malo-dziupakow");
  // Zniżka przyjaciela (Klementyna, 4 kwiatki — 10%).
  state.money = 5000;
  state.friends.klementyna = { petals: 20, got: ["klementyna:4"] };
  const discounted = recipeOffers(state, "kozy").find((offer) => offer.id === "barszcz");
  assert.deepEqual([discounted.price, discounted.full], [360, 400]);
  // Kram gościa: przepis tylko w dniu wizyty.
  const visit = nextVisitOf(state.seed, "aurora", 1);
  state.day = visit.from;
  const offer = kramRecipeOffer(state);
  assert.equal(offer?.id, "curryZDalekichStron");
  assert.equal(buyRecipe(state, "kram", "curryZDalekichStron").ok, true);
  assert.equal(kramRecipeOffer(state).known, true);
});

test("KU1 Zeszyt od Wujka: dwa przepisy po zbudowaniu Kuchni, raz; nauka przepisu bez płacenia", () => {
  const state = kitchenFarm([]);
  state.levels.dom = 1;
  assert.equal(grantNotebook(state), null);
  state.levels.dom = 2;
  assert.deepEqual(grantNotebook(state), START_RECIPES);
  assert.equal(state.kitchen.notebook, true);
  assert.equal(grantNotebook(state), null);
  assert.equal(learnRecipe(state, "barszcz"), true);
  assert.equal(learnRecipe(state, "barszcz"), false);
  assert.equal(learnRecipe(state, "nieMa"), false);
  assert.deepEqual(state.kitchen.recipes, [...START_RECIPES, "barszcz"]);
});

test("KU1 zapis: nowa farma ma pustą kuchnię, stary zapis dostaje domyślną, nieznane przepisy i pola zostają", () => {
  const fresh = defaultState("f-kuchnia-zapis");
  assert.deepEqual(fresh.kitchen, { recipes: [], cooked: {}, notebook: false });
  assert.equal(fresh.prefs.bestFirst, true);
  assert.equal(fresh.stats.cooked, 0);
  const old = JSON.parse(JSON.stringify(fresh));
  delete old.kitchen;
  delete old.prefs.bestFirst;
  delete old.stats.cooked;
  const loaded = loadState(old);
  assert.deepEqual(loaded.kitchen, { recipes: [], cooked: {}, notebook: false });
  assert.equal(loaded.prefs.bestFirst, true);
  assert.equal(loaded.stats.cooked, 0);
  const odd = normalizeKitchen({
    recipes: ["barszcz", "barszcz", 7, "przepisZPrzyszlosci"],
    cooked: { barszcz: "3", zle: -2 },
    notebook: "tak",
    nowe: { a: 1 },
  });
  assert.deepEqual(odd, {
    recipes: ["barszcz", "przepisZPrzyszlosci"],
    cooked: { barszcz: 3 },
    notebook: false,
    nowe: { a: 1 },
  });
  const round = loadState(JSON.stringify({ ...fresh, kitchen: odd, bag: { "danie:barszcz:2": 2 } }));
  assert.deepEqual(round.kitchen.recipes, ["barszcz", "przepisZPrzyszlosci"]);
  assert.equal(round.bag["danie:barszcz:2"], 2);
});
