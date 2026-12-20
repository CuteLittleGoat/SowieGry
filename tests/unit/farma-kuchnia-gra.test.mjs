// Sowia Farma — Kuchnia w grze, etap KU2 (Analiza 10, rozdz. 4.1, 7.1 i 8): list od Wujka Romana z Zeszytem
// z przepisami (rano po zbudowaniu Kuchni, raz), mąka i cukier w Kozim Sklepiku (od Kuchni), ikony dań (każde danie
// ma swój wygląd, rysunki bez błędów), teksty arkusza kuchni (nazwy składników, „skąd przepis”).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import { LETTERS, letterById } from "../../SowiaFarma/data/letters.js";
import { RECIPES, STAPLES, START_RECIPES, dishKey } from "../../SowiaFarma/data/recipes.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { buy, shopOffers } from "../../SowiaFarma/sim/economy.js";
import { cook } from "../../SowiaFarma/sim/kitchen.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

// Farma z domem na poziomie `dom`, pieniędzmi i przeczytanymi listami samouczka.
function farm(dom = 2, seed = "f-kuchnia-gra") {
  const state = loadState(defaultState(seed));
  state.levels.dom = dom;
  state.money = 5000;
  // Listy samouczka już przeczytane — w poranku liczy się tylko list z Zeszytem.
  state.tutorial.letters = LETTERS.filter((letter) => letter.id !== "list-zeszyt").map((letter) => letter.id);
  return state;
}

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, stroke: 0, bad: 0, colors: [] };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const gradient = { addColorStop: () => {} };
  return new Proxy(
    { calls },
    {
      get(target, key) {
        if (key in target) return target[key];
        if (key === "fill") return () => ((calls.fill += 1), calls.colors.push(target.fillStyle));
        if (key === "stroke") return () => (calls.stroke += 1);
        if (key === "createRadialGradient" || key === "createLinearGradient")
          return (...values) => (check(...values), gradient);
        if (key === "measureText") return () => ({ width: 1 });
        return (...values) => check(...values);
      },
      set(target, key, value) {
        target[key] = value;
        return true;
      },
    },
  );
}

test("KU2 list z Zeszytem: przychodzi rano po zbudowaniu Kuchni (raz) i daje przepisy na start", () => {
  // Bez Kuchni — listu nie ma.
  let state = farm(1);
  let night = advanceDay(state);
  assert.equal(
    night.events.some((event) => event.type === "letter" && event.id === "list-zeszyt"),
    false,
  );
  assert.equal(night.state.kitchen.notebook, false);
  // Rozbudowa domu do Kuchni w nocy — list tego samego ranka.
  state = night.state;
  state.upgrades = { ...(state.upgrades || {}) };
  state.levels.dom = 2;
  night = advanceDay(state);
  const letter = night.events.find((event) => event.type === "letter" && event.id === "list-zeszyt");
  assert.ok(letter, "list z Zeszytem");
  assert.equal(letterById("list-zeszyt").title, "Zeszyt z przepisami");
  assert.equal(night.state.kitchen.notebook, true);
  assert.deepEqual(night.state.kitchen.recipes, [...START_RECIPES]);
  // Następnego ranka — już nie.
  const again = advanceDay(night.state);
  assert.equal(
    again.events.some((event) => event.id === "list-zeszyt"),
    false,
  );
  assert.deepEqual(again.state.kitchen.recipes, [...START_RECIPES]);
  // Gracz, który już ma Kuchnię (stary zapis) — list pierwszego ranka po aktualizacji; kupione przepisy zostają.
  const old = farm(3, "f-kuchnia-stara");
  old.kitchen.recipes = ["barszcz"];
  const after = advanceDay(old);
  assert.equal(after.state.kitchen.notebook, true);
  assert.deepEqual(after.state.kitchen.recipes, ["barszcz", ...START_RECIPES]);
});

test("KU2 Kozi Sklepik: mąka i cukier (grupa „Do kuchni”) dopiero z Kuchnią, po 8 Dziupaków", () => {
  const before = farm(1);
  assert.equal(
    shopOffers(before, "kozy").some((offer) => offer.group === "kuchnia"),
    false,
  );
  assert.equal(buy(before, "kozy", "kuchnia:maka").ok, false);
  const state = farm(2);
  const staples = shopOffers(state, "kozy").filter((offer) => offer.group === "kuchnia");
  assert.deepEqual(
    staples.map((offer) => [offer.key, offer.name, offer.price]),
    Object.entries(STAPLES).map(([key, info]) => [key, info.name, info.price]),
  );
  // Grupa „Do kuchni” na końcu listy przedmiotów (po nawozach), przed ulepszeniami.
  const groups = shopOffers(state, "kozy")
    .filter((offer) => offer.group)
    .map((offer) => offer.group);
  assert.equal(groups.at(-1), "kuchnia");
  const money = state.money;
  assert.equal(buy(state, "kozy", "kuchnia:maka", 5).ok, true);
  assert.equal(state.bag["kuchnia:maka"], 5);
  assert.equal(state.money, money - 40);
  // Z mąką z plecaka — placki z cukinii (3 cukinie, 1 mąka).
  state.kitchen.recipes.push("plackiZCukinii");
  state.bag["plon:cukinia"] = 3;
  assert.equal(cook(state, "plackiZCukinii").ok, true);
  assert.equal(state.bag["kuchnia:maka"], 4);
});

test("KU2 ikony: każde danie ma swój wygląd (inne naczynie, kolor albo dodatki), mąka i cukier — bez błędów", async () => {
  const { DISH_LOOKS, paintDish, paintStaple } = await import("../../SowiaFarma/render/art/dishes.js");
  const { paintItemIcon } = await import("../../SowiaFarma/render/art/items.js");
  assert.deepEqual(Object.keys(DISH_LOOKS).sort(), RECIPES.map((entry) => entry.id).sort());
  const signatures = new Set();
  for (const entry of RECIPES) {
    const look = DISH_LOOKS[entry.id];
    const signature = JSON.stringify([look.vessel, look.fill, look.layers, (look.food || []).map((t) => t.kind)]);
    assert.equal(signatures.has(signature), false, `${entry.id} wygląda jak inne danie`);
    signatures.add(signature);
    for (const quality of [1, 2, 3]) {
      const context = fakeContext();
      assert.equal(paintItemIcon(context, itemInfo(dishKey(entry.id, quality))), true, entry.id);
      assert.ok(context.calls.fill + context.calls.stroke > 10, `${entry.id}: za mało kształtów`);
      assert.equal(context.calls.bad, 0, entry.id);
    }
  }
  // Wszystkie naczynia z katalogu są w użyciu, a zestawy kolorów różne.
  const colorSets = new Set();
  for (const entry of RECIPES) {
    const context = fakeContext();
    paintDish(context, entry.id);
    colorSets.add(context.calls.colors.join(","));
  }
  assert.equal(colorSets.size, RECIPES.length);
  for (const key of Object.keys(STAPLES)) {
    const context = fakeContext();
    assert.equal(paintItemIcon(context, itemInfo(key)), true, key);
    assert.equal(context.calls.bad, 0, key);
  }
  assert.equal(paintStaple(fakeContext(), "sol"), false);
  assert.equal(paintDish(fakeContext(), "nieznane"), false);
});

test("KU2 arkusz kuchni: nazwy składników i podpowiedź, skąd wziąć przepis", async () => {
  const { ingredientName, recipeSource } = await import("../../SowiaFarma/ui/kitchen.js");
  assert.equal(ingredientName("kategoria:warzywo"), "dowolne warzywo");
  assert.equal(ingredientName("plon:dynia"), "Dynia");
  assert.equal(ingredientName("kuchnia:maka"), "Mąka");
  const byId = (id) => RECIPES.find((entry) => entry.id === id);
  assert.equal(recipeSource(byId("zupaJarzynowa")), "Zeszyt Wujka Romana");
  assert.match(recipeSource(byId("barszcz")), /^Klementyna \(Kozi Sklepik\) · 400 Dziupaków$/);
  assert.match(recipeSource(byId("curryZDalekichStron")), /^Na kramie: Sowa-podróżniczka Aurora · 1\s?000 Dziupaków$/);
  for (const entry of RECIPES) assert.ok(recipeSource(entry).length > 5, entry.id);
});

test("KU2 style kuchni nie nadpisują znaczków nagłówka gry (.farma-chip zdefiniowany tylko raz)", () => {
  const css = readFileSync(new URL("../../SowiaFarma/style.css", import.meta.url), "utf8");
  assert.equal(css.match(/^\.farma-chip \{/gm)?.length, 1);
  assert.match(css, /^\.farma-ingredient \{/m);
});
