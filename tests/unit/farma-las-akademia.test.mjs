// Sowia Farma — Las za farmą w Sowim Świecie, etap L6b (Analiza 13, rozdz. 10): Sowia Akademia (zadanie dnia
// „Zbierz 8 rzeczy w Lesie za farmą”, osiągnięcia „Leśna zbieraczka”, „Cisza w Lesie” i „Album ciem”), Rekordy,
// 15. karta „Jak grać?” i Las na mapie.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { MOTH_IDS } from "../../SowiaFarma/data/forest.js";
import { openForest } from "../../SowiaFarma/sim/forest.js";
import { defaultState, loadState, summaryOf } from "../../SowiaFarma/state.js";
import { MAP_ICONS, forestIcon } from "../../SowiaFarma/ui/svg-icons.js";
import { ACHIEVEMENTS, TASK_POOL, academyCalls, createAcademyState } from "../../shared/meta/academy.js";
import { ACHIEVEMENT_ICONS, ACHIEVEMENT_ICON_IDS } from "../../shared/meta/achievement-icons.js";
import { guideFor } from "../../shared/meta/guides-data.js";
import { EVENTS } from "../../shared/meta/progress-events.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const FOREST_ACHIEVEMENTS = ["lesna-zbieraczka", "cisza-w-lesie", "album-ciem"];

test("L6b podsumowanie farmy: zebrane runo, przegonione chochliki, trufle i ćmy w albumie (stary zapis — zera)", () => {
  const fresh = summaryOf(loadState(defaultState("f-las-l6b")));
  assert.deepEqual([fresh.foraged, fresh.imps, fresh.truffles, fresh.album], [0, 0, 0, 0]);
  const state = loadState(defaultState("f-las-l6b"));
  openForest(state);
  state.las.stats.foraged = 42;
  state.las.stats.imps = 17;
  state.las.stats.truffles = 3;
  state.las.moths = { [MOTH_IDS[0]]: 2, [MOTH_IDS[1]]: 1, nieznana: 5 };
  const saved = loadState(JSON.parse(JSON.stringify(state)));
  const summary = summaryOf(saved);
  assert.deepEqual([summary.foraged, summary.imps, summary.truffles, summary.album], [42, 17, 3, 2]);
  // Zapis sprzed Lasu (bez pola `las`) — liczniki od zera, nic nie ginie.
  const old = JSON.parse(JSON.stringify(defaultState("f-las-l6b-stary")));
  delete old.las;
  const before = summaryOf(loadState(old));
  assert.deepEqual([before.foraged, before.imps, before.truffles, before.album], [0, 0, 0, 0]);
});

test("L6b Sowia Akademia: zadanie „Zbierz 8 rzeczy w Lesie”, metryki Lasu jako stan farmy (stare zdarzenia — bez nich)", () => {
  const task = TASK_POOL.find((entry) => entry.id === "farma-forage");
  assert.deepEqual(
    [task.game, task.metric, task.type, task.target, task.label],
    ["farma", "farmaForaged", "delta", 8, "Zbierz 8 rzeczy w Lesie za farmą"],
  );
  assert.ok(!EMOJI.test(task.label));
  const calls = academyCalls(EVENTS.IDLE, { gameId: "farma", days: 30, foraged: 120, imps: 45, album: 7, gains: {} });
  const by = Object.fromEntries(calls.map(([, metric, value, mode]) => [metric, [value, mode]]));
  assert.deepEqual(by.farmaForaged, [120, "max"]);
  assert.deepEqual(by.farmaImps, [45, "max"]);
  assert.deepEqual(by.farmaAlbum, [7, "max"]);
  const old = academyCalls(EVENTS.IDLE, { gameId: "farma", days: 1, gains: {} });
  assert.ok(!old.some(([, metric]) => ["farmaForaged", "farmaImps", "farmaAlbum"].includes(metric)), "stary zapis");
  // Metryka „max” nie maleje (np. po „Zacznij od nowa”), a zadanie „delta” liczy przyrost od rana.
  const academy = createAcademyState({ now: () => Date.UTC(2026, 11, 21, 9), notify: () => {} });
  academy.record("farma", "farmaForaged", 100);
  academy.record("farma", "farmaForaged", 40);
  assert.equal(academy.state().metrics.farmaForaged, 100);
  academy.record("farma", "farmaForaged", 108);
  assert.equal(academy.state().metrics.farmaForaged - 100, task.target);
});

test("L6b osiągnięcia Lasu: Leśna zbieraczka (300), Cisza w Lesie (100), Album ciem (wszystkie ćmy) — rysowane ikonki", () => {
  const byId = Object.fromEntries(ACHIEVEMENTS.map((entry) => [entry.id, entry]));
  assert.deepEqual(byId["lesna-zbieraczka"].goals, [["farmaForaged", 300]]);
  assert.deepEqual(byId["cisza-w-lesie"].goals, [["farmaImps", 100]]);
  assert.deepEqual(byId["album-ciem"].goals, [["farmaAlbum", MOTH_IDS.length]]);
  assert.equal(MOTH_IDS.length, 12);
  assert.deepEqual(
    FOREST_ACHIEVEMENTS.map((id) => byId[id].label),
    ["Leśna zbieraczka", "Cisza w Lesie", "Album ciem"],
  );
  assert.deepEqual(
    FOREST_ACHIEVEMENTS.map((id) => [byId[id].xp, byId[id].feathers]),
    [
      [120, 12],
      [120, 12],
      [150, 15],
    ],
  );
  for (const id of FOREST_ACHIEVEMENTS) {
    const { icon, text } = byId[id];
    assert.equal(icon, ACHIEVEMENT_ICONS[id]);
    assert.ok(ACHIEVEMENT_ICON_IDS.includes(id));
    assert.match(icon, /^<svg class="menu-achievement-icon" viewBox="0 0 32 32"/, id);
    assert.ok(icon.includes("#3b2f4a") && icon.includes('fill="#fff"'), `${id}: kontur i błysk`);
    assert.ok(!EMOJI.test(icon + text) && !/NaN|undefined/.test(icon), id);
    assert.match(text, /Lesie za farmą Sowiej Farmy\.$|Lasu za farmą Sowiej Farmy\.$/, id);
    assert.ok(!/kozi[ae]? odmian/i.test(text), id);
  }
  assert.equal(new Set(FOREST_ACHIEVEMENTS.map((id) => byId[id].icon)).size, 3, "różne rysunki");
  // Liczby w ikonce Albumu ciem — zaokrąglone (bez długich ułamków z obliczeń).
  assert.ok(!/\d\.\d{3,}/.test(ACHIEVEMENT_ICONS["album-ciem"]));
  const academy = createAcademyState({ now: () => Date.UTC(2026, 11, 21, 12), notify: () => {} });
  academy.record("farma", "farmaForaged", 299);
  academy.record("farma", "farmaImps", 99);
  academy.record("farma", "farmaAlbum", 11);
  for (const id of FOREST_ACHIEVEMENTS) assert.equal(academy.state().achievements[id], undefined, id);
  academy.record("farma", "farmaForaged", 300);
  academy.record("farma", "farmaImps", 100);
  academy.record("farma", "farmaAlbum", 12);
  for (const id of FOREST_ACHIEVEMENTS) assert.ok(academy.state().achievements[id], id);
});

test("L6b Rekordy, „Jak grać?” i mapa: wiersze Lasu, 15. karta „Las za farmą”, świerczek na mapie", () => {
  const owlTab = readFileSync(new URL("../../shared/menu/owl-tab.js", import.meta.url), "utf8");
  for (const row of [
    '["foraged", "Zebrane runo w Lesie"]',
    '["imps", "Przegonione chochliki"]',
    '["album", "Ćmy w Albumie ciem"]',
    '["truffles", "Znalezione trufle"]',
  ])
    assert.ok(owlTab.includes(row), row);
  const cards = guideFor("farma").cards;
  assert.equal(cards.length, 16); // od 2026-12-23 ostatnia jest karta „Przychodnia „Anty-Bul””
  const card = cards.at(-2);
  assert.deepEqual([card.id, card.title, card.gesture, card.sprite], ["las", "Las za farmą", "tap", "pracu-telefon"]);
  for (const word of ["Wujek Roman", "brama", "chochliki Pracu Pracu", "stos", "runo", "korytku", "Albumu ciem"])
    assert.ok(card.text.includes(word), word);
  assert.ok(card.tip.includes("Trybie Przytulnym"));
  assert.ok(!EMOJI.test(card.text + card.tip) && !/kalafior|kozi[ae]? odmian/i.test(card.text + card.tip));
  // Mapa: szóste miejsce — ten sam świerczek z grzybkiem co na karcie „Poranek”.
  assert.equal(Object.keys(MAP_ICONS).at(-1), "las");
  assert.equal(MAP_ICONS.las(), forestIcon());
  const sheets = readFileSync(new URL("../../SowiaFarma/ui/sheets.js", import.meta.url), "utf8");
  assert.match(sheets, /"las",\s*"Las za farmą",\s*forestOpen\(state\)/);
  const main = readFileSync(new URL("../../SowiaFarma/main.js", import.meta.url), "utf8");
  assert.match(main, /else if \(place === "las"\) enterScene\("las"\);/);
});
