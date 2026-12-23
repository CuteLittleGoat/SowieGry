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

// Przyjaźnie Sowiej Farmy w Akademii, Rekordach, Galerii i „Jak grać?” (etap 3, P6, Analiza 9 rozdz. 10.9).
test("P6 podsumowanie: przyjaciele z 10 kwiatkami, mieszkańcy z 6 kwiatkami (bez gości), prezenty, dzwoneczki", async () => {
  const { FRIEND_IDS, PETALS_PER_FLOWER } = await import("../../SowiaFarma/data/friends.js");
  const { befriend, friendLetters, TOWN_FRIEND_FLOWERS } = await import("../../SowiaFarma/sim/friends.js");
  const state = defaultState("f-akademia-p6");
  state.day = 30;
  const empty = summaryOf(state);
  for (const key of ["friends", "town", "gifts", "bells", "petals"]) assert.equal(empty[key], 0, key);
  assert.equal(TOWN_FRIEND_FLOWERS, 6);
  // Wszyscy mieszkańcy po 6 kwiatków, Klementyna i Sprężynka po 10, gość (Aurora) — 10, ale to nie mieszkaniec.
  for (const id of FRIEND_IDS) befriend(state, id, 6 * PETALS_PER_FLOWER, "test");
  befriend(state, "klementyna", 4 * PETALS_PER_FLOWER, "test");
  befriend(state, "sprezynka", 4 * PETALS_PER_FLOWER, "test");
  befriend(state, "aurora", 10 * PETALS_PER_FLOWER, "test");
  friendLetters(state);
  state.friends.pola.gifts = 3;
  state.friends.aurora.gifts = 2;
  const summary = summaryOf(state);
  assert.equal(summary.friends, 3, "Klementyna, Sprężynka i Aurora");
  assert.equal(summary.town, FRIEND_IDS.length, "wszyscy mieszkańcy");
  assert.equal(summary.gifts, 5);
  assert.equal(summary.bells, 1, "dzwoneczek Sprężynki");
  // Mieszkaniec poniżej 6 kwiatków nie liczy się, ale spadek przyjaźni nie zabiera (najlepsza przyjaźń).
  const fresh = defaultState("f-akademia-p6b");
  befriend(fresh, "pola", 5 * PETALS_PER_FLOWER + 4, "test");
  assert.equal(summaryOf(fresh).town, 0);
  befriend(fresh, "pola", 1, "test");
  assert.equal(summaryOf(fresh).town, 1);
  fresh.friends.pola.petals = 0;
  assert.equal(summaryOf(fresh).town, 1);
});

test("P6 metryki, zadanie dnia i osiągnięcia: Dusza towarzystwa, Przyjaciółka całego miasteczka (ikonki SVG)", async () => {
  const { FRIEND_IDS } = await import("../../SowiaFarma/data/friends.js");
  const calls = academyCalls(EVENTS.IDLE, {
    gameId: "farma",
    days: 40,
    friends: 2,
    town: 7,
    petals: 180,
    gifts: 31,
    bells: 1,
    gains: { harvested: 0, sold: 0, shooed: 0, orders: 0 },
  });
  const by = Object.fromEntries(calls.map(([, metric, value, mode]) => [metric, [value, mode]]));
  // Stan farmy (najwyższy) — przyjaźnie i prezenty sprzed P6 liczą się od razu.
  assert.deepEqual(by.farmaFriends, [2, "max"]);
  assert.deepEqual(by.farmaTown, [7, "max"]);
  assert.deepEqual(by.farmaPetals, [180, "max"]);
  assert.deepEqual(by.farmaGifts, [31, "max"]);
  assert.deepEqual(by.farmaBells, [1, "max"]);
  const old = academyCalls(EVENTS.IDLE, { gameId: "farma", days: 1, gains: {} });
  assert.ok(!old.some(([, metric]) => ["farmaFriends", "farmaTown", "farmaGifts"].includes(metric)));
  // Zadanie dnia: 2 prezenty (przyrost od rana — każdej osobie raz dziennie, więc dwie osoby).
  const gifts = TASK_POOL.find((task) => task.id === "farma-gifts");
  assert.deepEqual([gifts.game, gifts.metric, gifts.type, gifts.target], ["farma", "farmaGifts", "delta", 2]);
  assert.match(gifts.label, /prezent/);
  // Osiągnięcia: progi z Analizy 9; 12 mieszkańców = FRIEND_IDS (bez gości).
  assert.equal(FRIEND_IDS.length, 12);
  const byId = Object.fromEntries(ACHIEVEMENTS.map((entry) => [entry.id, entry]));
  assert.deepEqual(byId["dusza-towarzystwa"].goals, [["farmaFriends", 3]]);
  assert.deepEqual(byId["przyjaciolka-miasteczka"].goals, [["farmaTown", FRIEND_IDS.length]]);
  assert.equal(byId["przyjaciolka-miasteczka"].label, "Przyjaciółka całego miasteczka");
  for (const id of ["dusza-towarzystwa", "przyjaciolka-miasteczka"]) {
    const { icon, text } = byId[id];
    assert.match(icon, /^<svg class="menu-achievement-icon" viewBox="0 0 32 32"/, id);
    assert.ok(icon.includes("#3b2f4a") && icon.includes('fill="#fff"'), `${id}: kontur i błysk`);
    assert.ok(!/\p{Extended_Pictographic}/u.test(icon + text), `${id}: bez emoji`);
    assert.ok(!/NaN|undefined/.test(icon), id);
  }
  const academy = createAcademyState({ now: () => Date.UTC(2026, 11, 8, 12), notify: () => {} });
  academy.record("farma", "farmaFriends", 2);
  assert.equal(academy.state().achievements["dusza-towarzystwa"], undefined);
  academy.record("farma", "farmaFriends", 3);
  assert.ok(academy.state().achievements["dusza-towarzystwa"]);
  academy.record("farma", "farmaTown", 11);
  assert.equal(academy.state().achievements["przyjaciolka-miasteczka"], undefined);
  academy.record("farma", "farmaTown", 12);
  assert.ok(academy.state().achievements["przyjaciolka-miasteczka"]);
});

test("P6 Dziupla, Rekordy, Galeria i „Jak grać?”: zawieszka z dzwoneczkami, wiersze rekordów, zdjęcia, karta", async () => {
  const { readFileSync } = await import("node:fs");
  const { guideFor } = await import("../../shared/meta/guides-data.js");
  // Zawieszka w Dziupli — od pierwszego dzwoneczka kózki (rysunek w etapie D5 — „Wkrótce”).
  const item = decorById("sufit:dzwoneczki");
  assert.ok(item);
  assert.equal(item.slot, "sufit");
  assert.deepEqual(item.goals, [["farmaBells", 1]]);
  assert.equal(isDrawn("sufit:dzwoneczki"), false);
  const profile = (metrics) => ({ academy: { xp: 0, metrics, achievements: {} } });
  assert.equal(isUnlocked(item, unlockContext({ profile: profile({}) })), false);
  assert.equal(isUnlocked(item, unlockContext({ profile: profile({ farmaBells: 1 }) })), true);
  // Rekordy (zakładka „Sowa”): przyjaciele i prezenty z podsumowania farmy.
  const owlTab = readFileSync(new URL("../../shared/menu/owl-tab.js", import.meta.url), "utf8");
  assert.match(owlTab, /\["friends", "Przyjaciele \(10 kwiatków\)"\]/);
  assert.match(owlTab, /\["gifts", "Podarowane prezenty"\]/);
  // Galeria: dwa zdjęcia sów razem.
  const gallery = readFileSync(new URL("../../shared/owl-gallery.js", import.meta.url), "utf8");
  assert.match(gallery, /id: "owl-70"[\s\S]*?goals: \[\["farmaFriends", 1\]\]/);
  assert.match(gallery, /id: "owl-71"[\s\S]*?goals: \[\["farmaGifts", 30\]\]/);
  // „Jak grać?”: 10. karta Farmy — przyjaciele i prezenty (bez emoji i bez niespodzianek).
  const cards = guideFor("farma").cards;
  assert.equal(
    cards.length,
    16,
    "od R7 — 11. karta o rozbudowie i roślinach niezwykłych, od KU5 — 12. o kuchni, od Z4 — 13. o Zagrodzie, od PR7 — 14. o pralni, od L6 — 15. o Lesie, od 2026-12-23 — 16. o przychodni",
  );
  const card = cards.find((entry) => entry.id === "przyjaciele");
  assert.equal(card.id, "przyjaciele");
  assert.equal(card.title, "Przyjaciele i prezenty");
  assert.match(card.text, /prezent/);
  assert.ok(!/\p{Extended_Pictographic}/u.test(card.text + card.tip));
  assert.ok(!/kalafior/i.test(card.text + card.tip));
});
