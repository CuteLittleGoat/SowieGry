// Symulator długiej gry w Sowich Ogrodach — wspólny dla `ogrody-ekonomia.test.mjs` (rozdziały 1–22) i
// `ogrody-krainy.test.mjs` (rozdziały 23–32). Osobne pliki testów idą równolegle, więc sprawdzenie całej gry trwa
// tyle, co dłuższa z dwóch części.
import { CHAPTERS } from "../../SowieOgrody/ogrod/config.js";
import { plantById, plantCost, prestigeSeeds, production } from "../../SowieOgrody/ogrod/economy.js";
import { createGarden } from "../../SowieOgrody/ogrod/garden.js";
import { defaultState } from "../../SowieOgrody/ogrod/state.js";

// Długa gra (uwagi O2–O6, 2026-11-01): aktywny gracz bez zdarzeń, krok 5 s — 2 stuknięcia/s, podlewanie, ulepszenia
// od najtańszych, rośliny z celów, potem najopłacalniejsze; Wielkie Przesadzanie, gdy nowe nasiona to co najmniej
// połowa zdobytych (cykl ≥ 5 min), po 4 h cyklu albo gdy rozdział czeka już tylko na liczbę przesadzań — ale nie,
// gdy brakujące rośliny celu kosztują najwyżej 30 min produkcji; nasiona w drzewko według priorytetów.
const TREE_ORDER = [
  "korzenie",
  "sloneczneKorzenie",
  "wieczneLato",
  "zaklecieWzrostu",
  "porannyStart",
  "kociolNasion",
  "czarDojrzewania",
  "szybkiStart",
  "pamiecNasion",
  "pamiecPlusku",
  "studnia",
  "senni",
  "glebokiSen",
  "zlotaObroza",
  "latarniaHumbaka",
  "bystraSowa",
];

// Długa gra krokami `step` s z kupowaniem roślin — kiedy osiągnięto kolejne progi.
// `start` — zapis, od którego gra rusza (bez niego — nowy ogród), `stop` — rozdział, po którym symulator kończy.
export function simulateLong({ hours = 160, step = 5, buys = 100, start = null, stop = CHAPTERS.at(-1).id } = {}) {
  const clock = { now: 0 };
  const g = createGarden({ state: start || defaultState(0), now: () => clock.now, events: false });
  const reached = {};
  let runStart = 0;
  for (let second = 0; second < hours * 3600; second += step) {
    const state = g.state;
    // 2 stuknięcia/s naraz za cały krok (tyle liści, ile dałyby pojedyncze stuknięcia — szybciej niż `g.tap()`).
    const taps = 2 * step;
    const harvest = production(state, clock.now).tap * taps;
    state.leaves += harvest;
    state.runLeaves += harvest;
    state.lifetimeLeaves += harvest;
    state.stats.taps += taps;
    g.water();
    for (const upgrade of g.upgrades().sort((a, b) => a.cost - b.cost)) {
      if (!state.upgrades[upgrade.id] && upgrade.cost <= state.leaves) g.buyUpgrade(upgrade.id);
    }
    for (const goal of g.goals().goals) if (!goal.done && goal.kind === "plant") g.buyPlant(goal.plant, 1);
    for (let count = 0; count < buys; count += 1) {
      const best = g.bestPlant();
      if (!best || best.cost > state.leaves) break;
      g.buyPlant(best.plant.id, 1);
    }
    clock.now += step * 1000;
    g.update(step);
    for (const event of g.takeEvents()) if (event.type === "chapter") reached[event.id] ??= (second + step) / 3600;
    if (reached[stop]) break;
    const gain = prestigeSeeds(state);
    if (!gain) continue;
    const goals = g.goals().goals;
    const lps = production(state, clock.now).lps;
    const missing = goals
      .filter((goal) => !goal.done && goal.kind === "plant")
      .reduce((sum, goal) => {
        const owned = state.plants[goal.plant] || 0;
        return sum + plantCost(plantById(goal.plant), owned, goal.target - owned);
      }, 0);
    const minutes = (second - runStart) / 60;
    const onlyPrestige =
      goals.some((goal) => !goal.done && goal.kind === "prestige") &&
      goals.every((goal) => goal.done || goal.kind === "prestige");
    const worth = gain >= Math.max(3, (state.stats.seedsEarned || 0) * 0.5) && minutes >= 5;
    const close = missing > 0 && missing <= lps * 1800;
    if (!((worth && !close) || minutes >= 240 || onlyPrestige)) continue;
    g.prestige();
    runStart = second;
    for (let round = 0; round < 400; round += 1) {
      const before = JSON.stringify(g.state.prestige);
      for (const id of TREE_ORDER) g.buyPrestige(id);
      if (JSON.stringify(g.state.prestige) === before) break;
    }
  }
  return { reached, state: g.state };
}
