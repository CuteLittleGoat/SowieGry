// Sowia Farma — Kuchnia, etap KU5 „Kuchnia w Sowim Świecie” (Analiza 10, rozdz. 4.5 i 4.8): zamówienia na dania na
// tablicy (od Rangi 3, najwyżej jedno), prośby przyjaciół o ulubione danie, zadanie Wujka „Ugotuj pierwsze danie”,
// podsumowanie farmy (ugotowane i różne dania), Sowia Akademia (zadanie dnia, Kucharka i Szefowa kuchni z ikonkami
// SVG), Rekordy, karta „Jak grać?” i gracz-symulator z kuchnią (`simulate(..., { kitchen: true })`).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { EVENTS } from "../../shared/meta/progress-events.js";
import { ACHIEVEMENTS, TASK_POOL, academyCalls, createAcademyState } from "../../shared/meta/academy.js";
import { ACHIEVEMENT_ICONS, ACHIEVEMENT_ICON_IDS } from "../../shared/meta/achievement-icons.js";
import { guideFor } from "../../shared/meta/guides-data.js";
import { RANK_HEARTS, reasonText } from "../../SowiaFarma/config.js";
import { PETALS_PER_FLOWER } from "../../SowiaFarma/data/friends.js";
import { DISH_ORDER, RECIPES, recipeById } from "../../SowiaFarma/data/recipes.js";
import { KITCHEN_SHARE, simulate } from "../../SowiaFarma/sim/bot.js";
import { deliverOrder, orderableDishes, refillOrders } from "../../SowiaFarma/sim/economy.js";
import {
  befriend,
  deliverRequest,
  friendLetters,
  makeRequest,
  requestHave,
  requestOptions,
  requestValue,
} from "../../SowiaFarma/sim/friends.js";
import { cook, learnRecipe } from "../../SowiaFarma/sim/kitchen.js";
import { GOALS, checkGoals, currentGoal } from "../../SowiaFarma/sim/tutorial.js";
import { createRng } from "../../shared/engine/rng.js";
import { defaultState, loadState, summaryOf } from "../../SowiaFarma/state.js";

const EMOJI = /\p{Extended_Pictographic}/u;

/** Farma z Kuchnią (dom 2), Rangą `rankNo` i znanymi przepisami. */
function kitchenFarm({ seed = "f-ku5", day = 40, rankNo = 3, recipes = ["zupaJarzynowa", "salatkaWiosenna"] } = {}) {
  const state = loadState(defaultState(seed));
  state.day = day;
  state.levels.dom = 2;
  state.town.hearts = RANK_HEARTS[rankNo];
  for (const id of recipes) learnRecipe(state, id);
  return state;
}

/** Kolejne poranki tablicy: zamówienie oddane (zwalnia miejsce), nowe przychodzą — jak w grze, bez całej nocy. */
function boardDays(state, days) {
  const seen = [];
  for (let day = 0; day < days; day += 1) {
    state.day += 1;
    refillOrders(state);
    const dishes = state.town.orders.filter((order) => order.item.startsWith("danie:"));
    assert.ok(dishes.length <= 1, `najwyżej jedno danie na tablicy (dzień ${state.day})`);
    seen.push(...dishes.filter((order) => !seen.some((other) => other.id === order.id)));
    // Gracz oddaje najstarsze zamówienie — miejsce się zwalnia.
    state.town.orders = state.town.orders.slice(1);
  }
  return seen;
}

test("KU5 zamówienia na dania: od Rangi 3, ze znanych przepisów, najwyżej jedno na tablicy, nagroda 1,6 × cena", () => {
  assert.deepEqual([DISH_ORDER.rank, DISH_ORDER.chance, DISH_ORDER.twoFrom], [3, 0.4, 5]);
  // Ranga 2 — tylko plony.
  const low = kitchenFarm({ rankNo: 2 });
  assert.deepEqual(orderableDishes(low), []);
  assert.deepEqual(boardDays(low, 20), []);
  // Ranga 3 i znane przepisy — co jakiś czas danie (5. dzień — wiosna: sałata i rzodkiewka rosną).
  const state = kitchenFarm({ day: 5 });
  assert.deepEqual(
    orderableDishes(state).map((entry) => entry.id),
    ["zupaJarzynowa", "salatkaWiosenna"],
  );
  const dishes = boardDays(state, 30);
  assert.ok(dishes.length >= 2, `zamówień na dania: ${dishes.length}`);
  for (const order of dishes) {
    const entry = recipeById(order.item.split(":")[1]);
    assert.ok(["zupaJarzynowa", "salatkaWiosenna"].includes(entry.id));
    assert.equal(order.count, 1, "do Rangi 4 — jedno danie");
    assert.equal(order.hearts, 1);
    assert.equal(order.reward, Math.max(10, Math.round((entry.price * 1.6) / 5) * 5));
    assert.ok(DISH_ORDER.reasons.includes(order.reason));
    assert.match(order.id, /^z\d+$/);
  }
  // Oddanie: danie dowolnej jakości z plecaka; bez dania — „brak-dania”.
  const order = dishes.at(-1);
  if (!state.town.orders.some((entry) => entry.id === order.id)) state.town.orders.push(order);
  assert.deepEqual(deliverOrder(state, order.id), { ok: false, reason: "brak-dania" });
  assert.match(reasonText("brak-dania"), /ugotuj/);
  state.bag[`${order.item}:3`] = 1;
  const money = state.money;
  const done = deliverOrder(state, order.id);
  assert.ok(done.ok);
  assert.equal(state.money, money + order.reward);
  assert.equal(state.bag[`${order.item}:3`], undefined);
  // Ranga 5 — czasem dwa dania (2 serduszka).
  const top = kitchenFarm({ seed: "f-ku5b", rankNo: 5 });
  const many = boardDays(top, 40);
  assert.ok(many.some((entry) => entry.count === 2 && entry.hearts === 2));
  assert.ok(many.every((entry) => entry.count >= 1 && entry.count <= 2));
});

test("KU5 zamówienia na dania: wypieki dopiero z piekarnikiem, plony ze składników tej pory roku; bez przepisów — tablica jak przed etapem 4", () => {
  const state = kitchenFarm({ recipes: ["chlebKukurydziany", "zupaDyniowa", "salatkaZimowa"] });
  // Dzień 40 — lato: klep (wypiek) bez piekarnika — nie; zupa dyniowa (dynia, marchew, cebula — lato/jesień?) zależy
  // od pory roku; sałatka zimowa (roszponka, rzodkiew zimowa, jarmuż) — nie latem.
  const ids = () => orderableDishes(state).map((entry) => entry.id);
  assert.ok(!ids().includes("chlebKukurydziany"));
  assert.ok(!ids().includes("salatkaZimowa"));
  state.levels.piekarnik = 1;
  assert.equal(
    ids().includes("chlebKukurydziany"),
    orderableDishes(state).some((entry) => entry.oven),
  );
  // Bez znanych przepisów: te same zamówienia co na farmie bez kuchni (osobne ziarno dla dań).
  const plain = loadState(defaultState("f-ku5c"));
  const withKitchen = loadState(defaultState("f-ku5c"));
  for (const farm of [plain, withKitchen]) {
    farm.day = 40;
    farm.town.hearts = RANK_HEARTS[4];
  }
  withKitchen.levels.dom = 2;
  refillOrders(plain);
  refillOrders(withKitchen);
  assert.deepEqual(withKitchen.town.orders, plain.town.orders);
  assert.ok(plain.town.orders.every((order) => order.item.startsWith("plon:")));
});

test("KU5 prośby: przyjaciel prosi o ulubione danie, gdy Sówka zna przepis (jedno danie, nagroda 2,5 × cena, też ze skrzyni)", () => {
  const state = kitchenFarm({ recipes: [] });
  befriend(state, "klementyna", 6 * PETALS_PER_FLOWER);
  friendLetters(state);
  assert.ok(!requestOptions(state, "klementyna").some((key) => key.startsWith("danie:")), "bez przepisu — nie");
  learnRecipe(state, "zupaDyniowa");
  learnRecipe(state, "zupaJarzynowa");
  const options = requestOptions(state, "klementyna");
  assert.ok(options.includes("danie:zupaDyniowa"), "ulubione danie Klementyny");
  assert.ok(!options.includes("danie:zupaJarzynowa"), "inne dania tylko lubiane — bez próśb");
  assert.equal(requestValue("danie:zupaDyniowa"), recipeById("zupaDyniowa").price);
  // Pola lubi klep kukurydziany — wypiek, więc dopiero z piekarnikiem.
  befriend(state, "pola", 6 * PETALS_PER_FLOWER);
  friendLetters(state);
  learnRecipe(state, "chlebKukurydziany");
  assert.ok(!requestOptions(state, "pola").includes("danie:chlebKukurydziany"));
  state.levels.piekarnik = 1;
  assert.ok(requestOptions(state, "pola").includes("danie:chlebKukurydziany"));
  // Prośba o danie — zawsze jedna sztuka.
  let request = null;
  for (let attempt = 0; attempt < 200 && !request; attempt += 1) {
    const made = makeRequest(state, createRng(`ku5:${attempt}`));
    if (made?.item.startsWith("danie:")) request = made;
  }
  assert.ok(request, "prośba o danie");
  assert.equal(request.count, 1);
  assert.equal(request.reward, Math.max(30, Math.round((requestValue(request.item) * 2.5) / 5) * 5));
  // Danie ze skrzyni też się liczy.
  state.town.request = request;
  state.chest[`${request.item}:2`] = 1;
  assert.equal(requestHave(state), 1);
  const money = state.money;
  assert.ok(deliverRequest(state).ok);
  assert.equal(state.money, money + request.reward);
  assert.equal(state.chest[`${request.item}:2`], undefined);
});

test("KU5 zadanie od Wujka Romana: „Ugotuj pierwsze danie” — ostatnie, nagroda: Dziupaki, mąka i cukier", () => {
  const goal = GOALS.at(-1);
  assert.equal(goal.id, "kuchnia");
  assert.match(goal.text, /Ugotuj pierwsze danie/);
  assert.match(goal.text, /Stolarni/);
  assert.deepEqual(goal.reward, { money: 100, items: { "kuchnia:maka": 3, "kuchnia:cukier": 3 } });
  const state = kitchenFarm();
  state.tutorial.goals = GOALS.slice(0, -1).map((entry) => entry.id);
  assert.equal(currentGoal(state).id, "kuchnia");
  assert.deepEqual(checkGoals(state), []);
  state.bag["plon:marchew"] = 3;
  assert.ok(cook(state, "zupaJarzynowa").ok);
  const money = state.money;
  assert.deepEqual(
    checkGoals(state).map((entry) => entry.id),
    ["kuchnia"],
  );
  assert.equal(state.money, money + 100);
  assert.equal(state.bag["kuchnia:maka"], 3);
  assert.equal(state.bag["kuchnia:cukier"], 3);
  assert.equal(currentGoal(state), null);
});

test("KU5 podsumowanie farmy i Sowia Akademia: ugotowane i różne dania, zadanie dnia, Kucharka i Szefowa kuchni", () => {
  const state = kitchenFarm();
  assert.deepEqual([summaryOf(state).cooked, summaryOf(state).dishes], [0, 0]);
  // Zupa jarzynowa bierze dowolne warzywa — sałatę i rzodkiewki dokładamy dopiero potem.
  state.bag["plon:marchew"] = 6;
  assert.ok(cook(state, "zupaJarzynowa", 2).ok);
  state.bag["plon:salata"] = 1;
  state.bag["plon:rzodkiewka"] = 2;
  assert.ok(cook(state, "salatkaWiosenna").ok);
  assert.deepEqual([summaryOf(state).cooked, summaryOf(state).dishes], [3, 2]);
  // Zdarzenie postępu: ugotowane — przyrost (zadanie dnia), różne dania — stan farmy (osiągnięcia).
  const calls = academyCalls(EVENTS.IDLE, { gameId: "farma", days: 40, dishes: 2, gains: { cooked: 3 } });
  const by = Object.fromEntries(calls.map(([, metric, value, mode]) => [metric, [value, mode]]));
  assert.deepEqual(by.farmaCooked, [3, "add"]);
  assert.deepEqual(by.farmaDishes, [2, "max"]);
  const old = academyCalls(EVENTS.IDLE, { gameId: "farma", days: 1, gains: {} });
  assert.ok(!old.some(([, metric]) => ["farmaCooked", "farmaDishes"].includes(metric)), "stary zapis — bez kuchni");
  const task = TASK_POOL.find((entry) => entry.id === "farma-cook");
  assert.deepEqual(
    [task.game, task.metric, task.type, task.target, task.label],
    ["farma", "farmaCooked", "delta", 3, "Ugotuj 3 dania w Sowiej Farmie"],
  );
  const byId = Object.fromEntries(ACHIEVEMENTS.map((entry) => [entry.id, entry]));
  assert.deepEqual(byId.kucharka.goals, [["farmaDishes", 10]]);
  assert.deepEqual(byId["szefowa-kuchni"].goals, [["farmaDishes", 25]]);
  assert.ok(RECIPES.length >= 25, "Szefowa kuchni da się zdobyć");
  assert.deepEqual([byId.kucharka.label, byId["szefowa-kuchni"].label], ["Kucharka", "Szefowa kuchni"]);
  for (const id of ["kucharka", "szefowa-kuchni"]) {
    const { icon, text } = byId[id];
    assert.equal(icon, ACHIEVEMENT_ICONS[id]);
    assert.ok(ACHIEVEMENT_ICON_IDS.includes(id));
    assert.match(icon, /^<svg class="menu-achievement-icon" viewBox="0 0 32 32"/, id);
    assert.ok(icon.includes("#3b2f4a") && icon.includes('fill="#fff"'), `${id}: kontur i błysk`);
    assert.ok(!EMOJI.test(icon + text) && !/NaN|undefined/.test(icon), id);
  }
  assert.notEqual(byId.kucharka.icon, byId["szefowa-kuchni"].icon);
  const academy = createAcademyState({ now: () => Date.UTC(2026, 11, 14, 12), notify: () => {} });
  academy.record("farma", "farmaDishes", 9);
  assert.equal(academy.state().achievements.kucharka, undefined);
  academy.record("farma", "farmaDishes", 10);
  assert.ok(academy.state().achievements.kucharka);
  assert.equal(academy.state().achievements["szefowa-kuchni"], undefined);
  academy.record("farma", "farmaDishes", 25);
  assert.ok(academy.state().achievements["szefowa-kuchni"]);
});

test("KU5 Rekordy i „Jak grać?”: wiersze „Ugotowane dania” i „Różne dania”, 12. karta Farmy o kuchni (bez emoji)", () => {
  const owlTab = readFileSync(new URL("../../shared/menu/owl-tab.js", import.meta.url), "utf8");
  assert.match(owlTab, /\["cooked", "Ugotowane dania"\]/);
  assert.match(owlTab, /\["dishes", "Różne dania"\]/);
  const cards = guideFor("farma").cards;
  // Od Z4 po niej jest jeszcze 13. karta — „Zagroda”, od PR7 — 14. „Pralnia pod Bąbelkiem”, od L6 — 15. „Las za farmą”.
  assert.equal(cards.length, 16); // od 2026-12-23 ostatnia jest karta „Przychodnia „Anty-Bul””
  const card = cards.at(-5);
  assert.deepEqual([card.id, card.title, card.gesture], ["kuchnia", "Kuchnia i Koszyk na drogę", "tap"]);
  for (const word of ["Stolarni", "Zeszyt", "„Gotuj”", "skrzyni", "Kozim Sklepiku", "Heniowi", "Koszyku na drogę"]) {
    assert.ok(card.text.includes(word), word);
  }
  assert.match(card.tip, /Rangi 3/);
  assert.ok(!EMOJI.test(card.text + card.tip));
  assert.ok(!/kalafior|kozie odmiany|kozia/i.test(card.text + card.tip));
});

test("symulator z kuchnią (KU5): gotuje po zbudowaniu Kuchni, dziennik dzień po dniu, bez długów i bez „pułapki”", () => {
  assert.equal(KITCHEN_SHARE, 0.25);
  const plain = simulate(defaultState("f-sym01"), 130);
  const result = simulate(defaultState("f-sym01"), 130, { kitchen: true });
  assert.equal(result.days.length, 130);
  assert.ok(result.minMoney >= 0);
  assert.equal(result.stuckDays, 0);
  // Dopóki w domu nie ma Kuchni (dom poziom 2), symulator gra tak samo jak bez kuchni.
  const open = result.days.findIndex((entry) => entry.kitchen.recipes > 0 || entry.kitchen.cooked > 0);
  assert.ok(open > 30, `kuchnia od dnia ${open + 1}`);
  for (let index = 0; index < open; index += 1) assert.equal(result.days[index].earned, plain.days[index].earned);
  const cooked = result.days.reduce((sum, entry) => sum + entry.kitchen.cooked, 0);
  assert.ok(cooked > 0, "ugotowane dania");
  assert.equal(result.state.stats.cooked, cooked);
  assert.ok(
    result.days.some((entry) => entry.kitchen.sales > 0),
    "dania sprzedane Heniowi",
  );
  // Bez zapisu dziennika w stanie gry.
  assert.equal(result.state.journal, undefined);
  // Pełny plecak samych nasion nie zatrzymuje symulatora (nasiona idą do skrzyni) — zarobek do końca.
  const long = simulate(defaultState("f-sym03"), 200, { kitchen: true });
  assert.ok(long.days.slice(-20).reduce((sum, entry) => sum + entry.earned, 0) > 0);
});
