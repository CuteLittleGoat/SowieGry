// Sowia Farma — kopalnia w Sowiej Akademii i Rekordach (etap K9, Analiza 9 rozdz. 12): podsumowanie farmy ma rekord
// kopalni, wyprawy, bossów, kózki, ćmy i skamieniałości; zdarzenie postępu Farmy daje metryki Akademii (stan —
// najwyższy, liczniki — przyrosty, poziom trwającej wyprawy — do zadania dnia „max”); zadania dnia i osiągnięcia
// kopalni korzystają z tych metryk.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ACHIEVEMENTS, TASK_POOL, academyCalls, createAcademyState } from "../../shared/meta/academy.js";
import { EVENTS } from "../../shared/meta/progress-events.js";
import { FOSSIL_IDS } from "../../SowiaFarma/data/mine.js";
import { normalizeMine } from "../../SowiaFarma/sim/mine.js";
import { defaultState, summaryOf } from "../../SowiaFarma/state.js";
import { isDrawn } from "../../shared/dziupla/art.js";
import { decorById } from "../../shared/dziupla/items.js";
import { isUnlocked, unlockContext } from "../../shared/dziupla/state.js";

test("podsumowanie farmy: pola kopalni (zero bez kopalni, liczby z `adventure.mine` i gabloty)", () => {
  const state = defaultState("f-akademia");
  const empty = summaryOf(state);
  for (const key of ["mineBest", "mineRuns", "bosses", "goatsSaved", "moths", "fossils"])
    assert.equal(empty[key], 0, key);
  state.adventure = {
    mine: normalizeMine({ unlocked: true, best: 23, runs: 12, bosses: 3, goatsSaved: 5, mothsShooed: 140 }),
  };
  state.fossils = FOSSIL_IDS.slice(0, 4);
  assert.deepEqual(
    Object.fromEntries(
      ["mineBest", "mineRuns", "bosses", "goatsSaved", "moths", "fossils"].map((key) => [key, summaryOf(state)[key]]),
    ),
    { mineBest: 23, mineRuns: 12, bosses: 3, goatsSaved: 5, moths: 140, fossils: 4 },
  );
});

test("zdarzenie postępu Farmy → metryki kopalni w Akademii (stan farmy — najwyższy, poziom wyprawy)", () => {
  const calls = academyCalls(EVENTS.IDLE, {
    gameId: "farma",
    days: 40,
    species: 10,
    rank: 2,
    mineBest: 23,
    mineRuns: 12,
    bosses: 3,
    goatsSaved: 0,
    moths: 140,
    fossils: 4,
    runDepth: 11,
    gains: { harvested: 0, sold: 0, shooed: 0, orders: 0 },
  });
  const by = Object.fromEntries(calls.map(([, metric, value, mode]) => [metric, [value, mode]]));
  // Stan farmy, nie przyrosty — wyprawy sprzed aktualizacji (K9) liczą się od razu.
  assert.deepEqual(by.farmaMineDepth, [23, "max"]);
  assert.deepEqual(by.farmaMineRuns, [12, "max"]);
  assert.deepEqual(by.farmaBosses, [3, "max"]);
  assert.deepEqual(by.farmaGoatsSaved, [0, "max"]);
  assert.deepEqual(by.farmaMoths, [140, "max"]);
  assert.deepEqual(by.farmaFossils, [4, "max"]);
  assert.deepEqual(by.farmaRunDepth, [11, "max"]);
  // Poza wyprawą (runDepth 0) — bez wpisu poziomu wyprawy; starsze zdarzenie bez pól kopalni — bez wpisów kopalni.
  const idle = academyCalls(EVENTS.IDLE, { gameId: "farma", days: 1, mineBest: 0, fossils: 0, runDepth: 0, gains: {} });
  assert.ok(!idle.some(([, metric]) => metric === "farmaRunDepth"));
  const old = academyCalls(EVENTS.IDLE, { gameId: "farma", days: 1, gains: {} });
  assert.ok(!old.some(([, metric]) => metric.startsWith("farmaMine") || metric === "farmaBosses"));
});

test("zadania dnia i osiągnięcia kopalni: progi z Analizy 9, Kolekcjonerka = wszystkie skamieniałości", () => {
  const depth = TASK_POOL.find((task) => task.id === "farma-depth");
  assert.deepEqual([depth.game, depth.metric, depth.type, depth.target], ["farma", "farmaRunDepth", "max", 10]);
  const moths = TASK_POOL.find((task) => task.id === "farma-moths");
  assert.deepEqual([moths.game, moths.metric, moths.type, moths.target], ["farma", "farmaMoths", "delta", 15]);
  const goals = Object.fromEntries(ACHIEVEMENTS.map((entry) => [entry.id, entry.goals]));
  assert.deepEqual(goals.gorniczka, [["farmaMineDepth", 25]]);
  assert.deepEqual(goals["pogromczyni-ciem"], [["farmaBosses", 5]]);
  assert.deepEqual(goals["pasterka-kozek"], [["farmaGoatsSaved", 5]]);
  assert.deepEqual(goals.kolekcjonerka, [["farmaFossils", FOSSIL_IDS.length]]);
  // Zadanie dnia „max”: najgłębszy poziom z dzisiejszych zgłoszeń, nie rekord wszech czasów.
  const academy = createAcademyState({ now: () => Date.UTC(2026, 11, 7, 12), notify: () => {} });
  academy.record("farma", "farmaMineDepth", 30);
  assert.equal(academy.state().daily.metrics.farmaRunDepth, undefined);
  academy.record("farma", "farmaRunDepth", 7);
  academy.record("farma", "farmaRunDepth", 10);
  academy.record("farma", "farmaRunDepth", 4);
  assert.equal(academy.state().daily.metrics.farmaRunDepth, 10);
  // Osiągnięcie Górniczka z rekordu kopalni.
  assert.ok(academy.state().achievements.gorniczka, "Górniczka zdobyta przy rekordzie 30");
});

test("Dziupla: widok „Kopalnia”, lampa-kryształ i hełm-garnek za postęp w kopalni (bez rysunku — „Wkrótce”)", () => {
  const profile = (metrics) => ({ academy: { xp: 0, metrics, achievements: {} } });
  const items = [
    ["okno:kopalnia", "farmaMineDepth", 10],
    ["sufit:krysztal", "farmaBosses", 3],
    ["zabawka:helm-garnek", "farmaMineRuns", 10],
  ];
  for (const [id, metric, target] of items) {
    const item = decorById(id);
    assert.ok(item, id);
    assert.equal(item.slot, id.split(":")[0]);
    assert.deepEqual(item.goals, [[metric, target]], id);
    assert.equal(isDrawn(id), false, `${id}: rysunek w etapie D5`);
    assert.equal(isUnlocked(item, unlockContext({ profile: profile({ [metric]: target - 1 }) })), false, id);
    assert.equal(isUnlocked(item, unlockContext({ profile: profile({ [metric]: target }) })), true, id);
  }
});
