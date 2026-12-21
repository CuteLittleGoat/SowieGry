// Sowia Farma — Las za farmą, etap L6 (Analiza 13, rozdz. 3.7): leśne przysmaki w Kuchni i nowe ulubione prezenty.
// Trzy przepisy w listach Wujka Romana po odzyskaniu polan (także z zaległością, tylko z Kuchnią w domu), dwa
// w sklepach Flory i Klementyny, gdy Las jest otwarty; źródło w Książce kucharskiej; gotowanie z runa; prezenty.
import assert from "node:assert/strict";
import { test } from "node:test";
import { GLADE_IDS } from "../../SowiaFarma/data/forest.js";
import { LETTERS, letterById } from "../../SowiaFarma/data/letters.js";
import { FOREST_LETTER_RECIPES, RECIPES, RECIPE_GROUPS, recipeById } from "../../SowiaFarma/data/recipes.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { openForest } from "../../SowiaFarma/sim/forest.js";
import { reactionOf } from "../../SowiaFarma/sim/friends.js";
import { cook, knowsRecipe, recipeOffers } from "../../SowiaFarma/sim/kitchen.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { recipeSource } from "../../SowiaFarma/ui/kitchen.js";

const FOREST_IDS = [
  "jagodzianki",
  "pestoZCzosnku",
  "herbatkaZDzikiejRozy",
  "konfituraZPoziomek",
  "ciasteczkaOrzechowe",
];

// Farma po liście „Las za bramą” (dzień `day`), z Kuchnią albo bez, z odzyskanymi polanami `glades`.
function forestFarm({ day = 20, kitchen = true, glades = ["brama"], seed = "f-las-l6" } = {}) {
  const state = loadState(defaultState(seed));
  state.day = day;
  state.tutorial.letters = LETTERS.filter((letter) => letter.day <= day && !letter.recipe).map((letter) => letter.id);
  if (kitchen) state.levels.dom = 2;
  openForest(state);
  state.las.glades = [...glades];
  return state;
}

// Ranek po dniu `state` (Tryb Przytulny — bez chochlików, ale polany otwierają się same, jedna co rano).
const morning = (state, cozy = false) => advanceDay(state, { cozy });

test("L6 katalog: 5 leśnych przysmaków z runa w grupie „Leśne przysmaki”, jeden bonus każdy", () => {
  assert.equal(RECIPE_GROUPS.las, "Leśne przysmaki");
  const forest = RECIPES.filter((entry) => entry.las);
  assert.deepEqual(
    forest.map((entry) => entry.id),
    FOREST_IDS,
  );
  for (const entry of forest) {
    assert.equal(entry.group, "las", entry.id);
    assert.equal(entry.effects.length, 1, entry.id);
    assert.ok(
      Object.keys(entry.items).some((key) => key.startsWith("las:")),
      `${entry.id}: składnik z runa`,
    );
  }
  assert.deepEqual(
    FOREST_LETTER_RECIPES.map((entry) => [entry.id, entry.glade]),
    [
      ["jagodzianki", "zagajnik"],
      ["pestoZCzosnku", "zakatek"],
      ["herbatkaZDzikiejRozy", "polanka"],
    ],
  );
  for (const entry of FOREST_LETTER_RECIPES) {
    assert.ok(GLADE_IDS.includes(entry.glade), entry.id);
    const letter = letterById(entry.letter);
    assert.ok(letter, entry.letter);
    assert.equal(letter.recipe, entry.id);
    assert.match(letter.text, /Wujek Roman$/);
  }
  assert.equal(recipeById("konfituraZPoziomek").from.shop, "kwiaciarnia");
  assert.equal(recipeById("ciasteczkaOrzechowe").from.shop, "kozy");
});

test("L6 listy: przepis w kopercie rano po odzyskaniu polany, tylko raz, z zaległością i dopiero z Kuchnią", () => {
  // Bez Kuchni list czeka.
  let state = forestFarm({ kitchen: false, glades: ["brama", "zagajnik"] });
  let next = morning(state);
  assert.equal(
    next.events.some((event) => event.type === "letter" && event.id === "list-las-zagajnik"),
    false,
  );
  assert.equal(knowsRecipe(next.state, "jagodzianki"), false);
  // Z Kuchnią — list i przepis (polana odzyskana wcześniej — z zaległością).
  state = next.state;
  state.levels.dom = 2;
  next = morning(state);
  assert.ok(next.events.some((event) => event.type === "letter" && event.id === "list-las-zagajnik"));
  assert.equal(knowsRecipe(next.state, "jagodzianki"), true);
  assert.equal(knowsRecipe(next.state, "pestoZCzosnku"), false, "Dziczy zakątek jeszcze zamknięty");
  // Następnego ranka ten sam list już nie przychodzi.
  const again = morning(next.state);
  assert.equal(
    again.events.some((event) => event.type === "letter" && event.id === "list-las-zagajnik"),
    false,
  );
  // Cały Las — wszystkie trzy listy naraz (gracz, który odzyskał Las przed aktualizacją).
  const all = morning(forestFarm({ glades: [...GLADE_IDS] }));
  for (const entry of FOREST_LETTER_RECIPES) {
    assert.ok(
      all.events.some((event) => event.type === "letter" && event.id === entry.letter),
      entry.letter,
    );
    assert.equal(knowsRecipe(all.state, entry.id), true, entry.id);
  }
});

test("L6 Tryb Przytulny: polany otwierają się same, a listy z przepisami i tak przychodzą", () => {
  let state = forestFarm({ glades: ["brama"] });
  for (let night = 0; night < 5; night += 1) state = morning(state, true).state;
  assert.deepEqual(state.las.glades, [...GLADE_IDS]);
  for (const entry of FOREST_LETTER_RECIPES) assert.equal(knowsRecipe(state, entry.id), true, entry.id);
});

test("L6 sklepy: Konfitura u Flory i Ciasteczka u Klementyny dopiero z otwartym Lasem; źródło w Książce", () => {
  const closed = loadState(defaultState("f-las-l6-sklep"));
  closed.levels.dom = 2;
  closed.day = 20;
  closed.town.hearts = 9999;
  const ids = (state, shop) => recipeOffers(state, shop).map((offer) => offer.id);
  assert.equal(ids(closed, "kwiaciarnia").includes("konfituraZPoziomek"), false);
  assert.equal(ids(closed, "kozy").includes("ciasteczkaOrzechowe"), false);
  assert.match(recipeSource(recipeById("konfituraZPoziomek"), closed), /· gdy otworzy się Las za farmą$/);
  openForest(closed);
  assert.ok(ids(closed, "kwiaciarnia").includes("konfituraZPoziomek"));
  assert.ok(ids(closed, "kozy").includes("ciasteczkaOrzechowe"));
  assert.doesNotMatch(recipeSource(recipeById("konfituraZPoziomek"), closed), /gdy otworzy się Las/);
  assert.equal(
    recipeSource(recipeById("jagodzianki")),
    "List od Wujka Romana po odzyskaniu polany „Grzybowy zagajnik” w Lesie",
  );
});

test("L6 gotowanie: Pesto z runa leśnego z plecaka — danie ★ w plecaku, runo zużyte", () => {
  const state = forestFarm({ glades: ["brama", "zagajnik", "zakatek"] });
  state.kitchen.recipes.push("pestoZCzosnku");
  state.bag = { "las:czosnek": 3, "las:orzechy": 2 };
  state.chest = {};
  const done = cook(state, "pestoZCzosnku");
  assert.equal(done.ok, true);
  assert.equal(state.bag["danie:pestoZCzosnku"], 1);
  assert.equal(state.bag["las:czosnek"] || 0, 0);
  assert.equal(state.bag["las:orzechy"], 1);
});

test("L6 prezenty: Flora — jemioła, Pola — maliny, Bartek — orzechy, Ola — Herbatka z dzikiej róży (ulubione)", () => {
  assert.equal(reactionOf("flora", "las:jemiola"), "loved");
  assert.equal(reactionOf("pola", "las:maliny"), "loved");
  assert.equal(reactionOf("bartek", "las:orzechy"), "loved");
  assert.equal(reactionOf("ola", "danie:herbatkaZDzikiejRozy"), "loved");
  assert.equal(reactionOf("ola", "danie:herbatkaZDzikiejRozy:3"), "loved");
});
