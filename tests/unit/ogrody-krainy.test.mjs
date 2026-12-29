// Sowie Ogrody — rozdziały 23–32 „dalekie krainy” (uwaga K8, 2026-12-24: „więcej plansz”) i 33 „Ogród post-apo” (uwaga
// K22, 2026-12-29): zapisy gracza, który skończył dawną grę, efekty nowych ulepszeń i symulator tempa.
// `ogrody-po-22.json` — zapis z symulatora tuż po ukończeniu Drzewa świata (po 99 h gry i 73 przesadzaniach),
// `ogrody-po-32.json` — tuż po ukończeniu Sowiego gaju (61 h i 32 przesadzania później).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CHAPTERS, GARDEN_EVENTS, PLANTS, PRESTIGE_TREE, UPGRADES } from "../../SowieOgrody/ogrod/config.js";
import {
  formatNumber,
  offlineStats,
  prestigeCost,
  prestigeSeeds,
  production,
  upgradeById,
  waterStats,
} from "../../SowieOgrody/ogrod/economy.js";
import { chapterIndex, createGarden, sceneId } from "../../SowieOgrody/ogrod/garden.js";
import { seedsText } from "../../SowieOgrody/ogrod/panel.js";
import { defaultState, loadState } from "../../SowieOgrody/ogrod/state.js";
import { simulateLong } from "./ogrody-symulator.mjs";
import { near } from "./pomocniki.mjs";

const FIRST = 22;
const LAST = 32;
const LANDS = CHAPTERS.slice(FIRST, LAST);
const finished = (chapters = FIRST) =>
  JSON.parse(readFileSync(new URL(`./ogrody-po-${chapters}.json`, import.meta.url), "utf8"));

test("zapis po 22 rozdziałach: nic nie ginie, bieżący staje się rozdział 23 z nowymi celami i roślinami", () => {
  const raw = finished();
  const { state, report } = loadState(raw, 1000);
  assert.equal(report, null, "bez migracji");
  for (const key of ["plants", "upgrades", "prestige", "chapters", "stats", "achievements"]) {
    for (const [id, value] of Object.entries(raw[key])) assert.deepEqual(state[key][id], value, `${key}.${id}`);
  }
  for (const key of ["leaves", "runLeaves", "lifetimeLeaves", "seeds"]) assert.equal(state[key], raw[key], key);
  assert.equal(Object.keys(raw.chapters).length, FIRST);
  assert.equal(chapterIndex(state), FIRST);
  assert.equal(CHAPTERS[chapterIndex(state)].id, "podwodny");
  assert.equal(sceneId(state), "podwodny", "tło „auto” — nowy rozdział");
  const g = createGarden({ state, now: () => 1000, events: false });
  assert.deepEqual(
    g.goals().goals.map((goal) => [goal.id, goal.done]),
    [
      ["koralowiec10", false],
      ["ukwial5", false],
      ["perlowaMuszla", false],
    ],
  );
  // W sklepie rośliny i ulepszenia rozdziału 23, ale jeszcze nie 24.
  const upgrades = g.upgrades().map((upgrade) => upgrade.id);
  for (const id of ["perlowaMuszla", "syreniSpiew", "fontannaHumbaka", "nawoz-koralowiec", "nawoz-ukwial"])
    assert.ok(upgrades.includes(id), id);
  assert.ok(!upgrades.includes("czekoladowaFontanna"));
  const before = production(state, 1000).base;
  state.leaves = 1e45;
  assert.ok(g.buyPlant("koralowiec", 10) && g.buyPlant("ukwial", 5));
  assert.equal(g.buyPlant("lizakowiec", 1), false, "rozdział 24 jeszcze zamknięty");
  assert.ok(production(state, 1000).base > before, "nowe rośliny dają liście");
  assert.ok(g.buyUpgrade("perlowaMuszla"));
  g.update(0.1);
  assert.equal(CHAPTERS[chapterIndex(state)].id, "cukierkowy", "cele spełnione — następny rozdział");
  // Zapis nowego stanu wczytuje się tak samo.
  const again = loadState(JSON.parse(JSON.stringify(state)), 2000).state;
  assert.equal(chapterIndex(again), FIRST + 1);
  assert.equal(again.plants.koralowiec, 10);
  assert.equal(again.upgrades.perlowaMuszla, 1);
});

test("zapis po 32 rozdziałach (uwaga K22): nic nie ginie, otwiera się Ogród post-apo — a dawny wybór tła zostaje", () => {
  const raw = finished(LAST);
  const { state, report } = loadState(raw, 1000);
  assert.equal(report, null, "bez migracji");
  for (const key of ["plants", "upgrades", "prestige", "chapters", "stats", "achievements"]) {
    for (const [id, value] of Object.entries(raw[key])) assert.deepEqual(state[key][id], value, `${key}.${id}`);
  }
  for (const key of ["leaves", "runLeaves", "lifetimeLeaves", "seeds"]) assert.equal(state[key], raw[key], key);
  assert.equal(Object.keys(raw.chapters).length, LAST);
  assert.equal(CHAPTERS[chapterIndex(state)].id, "postapo");
  assert.equal(sceneId(state), "postapo", "tło „auto” — nowy rozdział");
  assert.equal(sceneId({ ...state, scene: "sowiGaj" }), "sowiGaj", "wybrane w Kolekcji tło zostaje");
  const g = createGarden({ state, now: () => 1000, events: false });
  assert.deepEqual(
    g.goals().goals.map((goal) => [goal.id, goal.done]),
    [
      ["srubowiec10", false],
      ["promieniowiec5", false],
      ["przytulnySchron", false],
    ],
  );
  const upgrades = g.upgrades().map((upgrade) => upgrade.id);
  for (const id of ["przytulnySchron", "agregatNaZoledzie", "robotOgrodnik", "nawoz-srubowiec", "nawoz-promieniowiec"])
    assert.ok(upgrades.includes(id), id);
  // Efekty: rośliny krainy ×2, wszystkie ×1,5, ogród rośnie bez gracza o 12 h dłużej.
  const own = UPGRADES.filter((upgrade) => upgrade.chapter === "postapo" && !upgrade.id.startsWith("nawoz-"));
  assert.deepEqual(
    own.map((upgrade) => upgrade.effect),
    [{ chapter: { postapo: 2 } }, { global: 1.5 }, { offline: 12 * 3600 }],
  );
  const first = PLANTS.find((plant) => plant.chapter === "postapo").cost;
  assert.deepEqual(
    own.map((upgrade) => Math.round((upgrade.cost / first) * 10) / 10),
    [0.5, 4, 9],
  );
  const { cap } = offlineStats(state);
  // Po wykonaniu celów rozdział jest ukończony, a że jest ostatni — zostaje bieżący i można wybrać jego tło.
  state.leaves = 1e64;
  assert.ok(g.buyPlant("srubowiec", 10) && g.buyPlant("promieniowiec", 5));
  for (const id of ["przytulnySchron", "robotOgrodnik"]) assert.ok(g.buyUpgrade(id), id);
  assert.equal(offlineStats(state).cap, cap + 12 * 3600);
  g.update(0.1);
  assert.equal(state.chapters.postapo, true);
  assert.equal(g.goals().done, true);
  const again = loadState(JSON.parse(JSON.stringify(state)), 2000).state;
  assert.deepEqual(again.plants, state.plants);
  assert.equal(sceneId({ ...again, scene: "postapo" }), "postapo");
});

test("symulator (uwaga K22): Ogród post-apo od zapisu po 32 rozdziałach — kilka godzin gry, liczby dalej się mieszczą", () => {
  const start = { ...finished(LAST), effects: {} };
  const { reached, state } = simulateLong({ hours: 30, step: 40, buys: 30, start });
  // 2026-12-29: 7,4 h (z cenami o jeden zwykły krok dalej byłoby 0,1 h — gracz kończy Sowi gaj z zapasem).
  assert.ok(reached.postapo >= 3 && reached.postapo <= 15, `postapo: ${reached.postapo} h`);
  for (const value of [state.lifetimeLeaves, state.stats.bestLps, state.seeds]) {
    assert.ok(Number.isFinite(value) && value < 1e78, String(value));
    assert.ok(formatNumber(value).length <= 16, formatNumber(value));
  }
});

test("ulepszenia rozdziałów 23–32: rośliny rozdziału ×2, wszystkie rośliny ×1,5 i efekt specjalny", () => {
  for (const chapter of LANDS) {
    const own = UPGRADES.filter((upgrade) => upgrade.chapter === chapter.id && !upgrade.id.startsWith("nawoz-"));
    assert.equal(own.length, 3, chapter.id);
    assert.equal(own[0].effect.chapter[chapter.id], 2, own[0].id);
    assert.equal(own[1].effect.global, chapter.id === "sowiGaj" ? 2 : 1.5, own[1].id);
    assert.equal(own[2].effect.global, undefined, `${own[2].id}: efekt specjalny`);
    const first = PLANTS.find((plant) => plant.chapter === chapter.id).cost;
    assert.deepEqual(
      own.map((upgrade) => Math.round((upgrade.cost / first) * 10) / 10),
      [0.5, 4, 9],
      chapter.id,
    );
  }
  // Konewka: Klepsydra — ładunek co 15 s i +1 ładunek, Lodowa konewka ×10.
  const state = defaultState(0);
  const plain = waterStats(state);
  state.upgrades = { klepsydra: 1, lodowaKonewka: 1 };
  assert.deepEqual(waterStats(state), { ...plain, charges: plain.charges + 1, regen: 15, multiplier: 10 });
  // Offline: Wieczorna herbatka +12 h.
  const cap = offlineStats(state).cap;
  state.upgrades.wieczornaHerbatka = 1;
  assert.equal(offlineStats(state).cap, cap + 12 * 3600);
  // Stuknięcie: Strzelające cukierki +25% i Gwiezdny pył +50% produkcji.
  state.plants = { koralowiec: 10 };
  state.upgrades = { strzelajaceCukierki: 1, gwiezdnyPyl: 1 };
  const { lps, tap } = production(state, 0);
  near(tap / lps, 0.75, 1e-6, "stuknięcie: 75% produkcji/s");
  // Nasiona: Melodia nasion +25% i Sowi chór +50%.
  state.chapters = { szklarnia: true };
  state.runLeaves = 1e40;
  state.upgrades = {};
  const seeds = prestigeSeeds(state);
  state.upgrades = { melodiaNasion: 1, sowiChor: 1 };
  near(prestigeSeeds(state) / seeds, 1.75, 1e-6, "nasiona +75%");
  // Kózka, Zatoka i cysterna — te same rodzaje efektów co dotąd.
  assert.deepEqual(upgradeById("kozieCiasteczka").effect, { goat: 0.25 });
  assert.deepEqual(upgradeById("fontannaHumbaka").effect, { bay: 10 });
  assert.deepEqual(upgradeById("rykDinozaura").effect, { truck: 2 });
  assert.ok(GARDEN_EVENTS.truck, "cysterna w zdarzeniach");
});

test("Słoneczne korzenie do 160. poziomu: poziomy z dawnych zapisów zostają, wielkie ceny piszą się z przyrostkiem", () => {
  const node = PRESTIGE_TREE.find((item) => item.id === "sloneczneKorzenie");
  assert.equal(node.max, 160);
  const state = defaultState(0);
  state.prestige = { korzenie: 5, sloneczneKorzenie: 100 };
  state.seeds = 1e40;
  assert.equal(loadState(JSON.parse(JSON.stringify(state)), 0).state.prestige.sloneczneKorzenie, 100);
  const g = createGarden({ state, now: () => 0, events: false });
  let previous = 0;
  while (g.buyPrestige("sloneczneKorzenie")) {
    if (state.prestige.sloneczneKorzenie >= node.max) break;
    const cost = prestigeCost(state, node);
    assert.ok(Number.isFinite(cost) && cost > previous, `cena poziomu ${state.prestige.sloneczneKorzenie + 1}`);
    assert.ok(formatNumber(cost).length <= 16, formatNumber(cost));
    previous = cost;
  }
  assert.equal(state.prestige.sloneczneKorzenie, 160);
  assert.equal(g.buyPrestige("sloneczneKorzenie"), false, "najwyżej 160 poziomów");
  assert.equal(seedsText(2), "2 nasiona");
  assert.match(seedsText(1_002), / nasion$/, "liczba z przyrostkiem — zawsze „nasion”");
});

test("symulator (uwaga K8): od zapisu po 22 rozdziałach da się przejść wszystkie nowe — każdy to od kilku minut do 15 h", () => {
  // Krok 40 s, bez zdarzeń — jak w symulatorze rozdziałów 1–22 (`ogrody-ekonomia.test.mjs`).
  const start = { ...finished(), effects: {} };
  const { reached, state } = simulateLong({ step: 40, buys: 30, start, stop: "sowiGaj" });
  const times = LANDS.map((chapter) => reached[chapter.id]);
  assert.ok(
    times.every((time) => time > 0),
    `rozdziały: ${JSON.stringify(reached)}`,
  );
  for (const [index, time] of times.entries()) {
    const hours = time - (index ? times[index - 1] : 0);
    // Pierwszy nowy rozdział tuż po dawnym końcu gry idzie szybko (zapas liści), kolejne — po kilka godzin.
    assert.ok(hours >= (index ? 3 : 0.1) && hours <= 15, `${LANDS[index].id}: ${hours.toFixed(2)} h`);
  }
  assert.ok(times.at(-1) >= 40 && times.at(-1) <= 90, `rozdziały 23–32: ${times.at(-1).toFixed(1)} h`);
  // Liczby daleko od granicy JS (1,8e308), a gra umie je nazwać (najdłuższy przyrostek: tredecyliard, 10^81).
  for (const value of [state.lifetimeLeaves, state.stats.bestLps, state.seeds]) {
    assert.ok(Number.isFinite(value) && value < 1e75, String(value));
    assert.ok(formatNumber(value).length <= 16, formatNumber(value));
  }
});
