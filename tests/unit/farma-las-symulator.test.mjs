// Sowia Farma — gracz-symulator z Lasem za farmą, etap L6c (Analiza 13, rozdz. 6): co dzień chochliki, stos maili,
// runo, korytko dzików, trufle, latarenka i zabłąkana kózka; runo u Flory, trufle na targu. Cel: Las daje ok. 5–8%
// dziennego zarobku farmy na początku gry (później farma rośnie, a Las zostaje miłym dodatkiem), trufle najwyżej połowę.
import assert from "node:assert/strict";
import { test } from "node:test";
import { GLADE_IDS } from "../../SowiaFarma/data/forest.js";
import { simulate } from "../../SowiaFarma/sim/bot.js";
import { defaultState } from "../../SowiaFarma/state.js";

const sum = (list, pick) => list.reduce((total, entry) => total + pick(entry), 0);

test("L6c symulator z Lasem: cały Las w ok. tydzień, runo co dzień, udział Lasu 5–8% na początku, trufle do połowy", () => {
  const days = 112;
  const kitchen = simulate(defaultState("f-sym02"), days, { kitchen: true });
  const result = simulate(defaultState("f-sym02"), days, { forest: true });
  assert.equal(result.days.length, days);
  assert.ok(result.minMoney >= 0);
  assert.equal(result.stuckDays, 0);
  // Mrozy (Analiza 14, M1): list Wujka 24. dnia jesieni, a przed mroźną nocą symulator wykopuje zagrożone rośliny.
  assert.equal(result.state.frost.warned, 80);
  assert.equal(result.state.frost.frozen, 0);
  assert.equal(kitchen.state.frost.frozen, 0);
  // Przed listem Wujka (3. dzień) gra tak samo jak symulator z samą kuchnią.
  for (let index = 0; index < 2; index += 1) assert.equal(result.days[index].earned, kitchen.days[index].earned);
  assert.deepEqual(result.state.las.glades, [...GLADE_IDS]);
  assert.ok(result.state.las.openedDay <= 20, `ostatnia polana w dniu ${result.state.las.openedDay}`);
  assert.ok(result.state.las.stats.imps > 50, "przegonione chochliki");
  // Runo: co dzień kilka rzeczy (cały Las — 6–10 dziennie), w dzienniku tyle, ile w statystyce Lasu.
  const foraged = sum(result.days, (entry) => entry.kitchen.foraged);
  assert.equal(result.state.las.stats.foraged, foraged);
  const later = result.days.slice(20);
  assert.ok(sum(later, (entry) => entry.kitchen.foraged) / later.length >= 6, "runo na dzień");
  // Udział Lasu (runo, trufle i Dziupaki za nowe ćmy) w zarobku farmy przez pierwsze 8 tygodni.
  const start = result.days.slice(0, 56);
  const forest = sum(start, (entry) => entry.kitchen.forest + entry.kitchen.moths);
  const farm = sum(kitchen.days.slice(0, 56), (entry) => entry.earned);
  const share = forest / farm;
  assert.ok(share > 0.04 && share < 0.1, `udział Lasu ${(share * 100).toFixed(1)}%`);
  // Trufle — tylko po karmieniu dzików żołędziami (jesień), najwyżej połowa przychodu z Lasu.
  const truffles = sum(result.days, (entry) => entry.kitchen.truffles);
  const total = sum(result.days, (entry) => entry.kitchen.forest + entry.kitchen.moths);
  assert.ok(sum(result.days, (entry) => entry.kitchen.truffleCount) >= 3, "trufle");
  assert.ok(truffles / total <= 0.5, `udział trufli ${Math.round((100 * truffles) / total)}%`);
  assert.equal(
    result.state.las.stats.truffles,
    sum(result.days, (entry) => entry.kitchen.truffleCount),
  );
  // Album ciem: Dziupaki za nowe ćmy (20 za ćmę) i latarenka zawieszona co dzień.
  assert.ok(sum(result.days, (entry) => entry.kitchen.moths) >= 100);
  assert.equal(result.state.las.lantern.hungDay, result.state.day - 1);
});
