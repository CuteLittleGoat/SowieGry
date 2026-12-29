// Sowia Farma — nowe rośliny w reszcie Sowiego Świata (Analiza 12, etap R7): ulubione prezenty mieszkańców, każda
// nowa roślina komuś smakuje, rośliny niezwykłe w zamówieniach, hicie dnia i prośbach (nigdy jako premium), osiągnięcia
// „Zielnik” 30 / 60 / 90 z rysowanymi ikonkami i 11. karta „Jak grać?”.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ACHIEVEMENT_ICONS, ACHIEVEMENT_ICON_IDS } from "../../shared/meta/achievement-icons.js";
import { ACHIEVEMENTS, createAcademyState } from "../../shared/meta/academy.js";
import { guideFor } from "../../shared/meta/guides-data.js";
import { SEASON_DAYS } from "../../SowiaFarma/config.js";
import { FRIEND_IDS } from "../../SowiaFarma/data/friends.js";
import { PLANTS, cropKey } from "../../SowiaFarma/data/plants.js";
import { orderablePlants, pickHit, refreshUnlocks } from "../../SowiaFarma/sim/economy.js";
import { reactionOf, requestOptions } from "../../SowiaFarma/sim/friends.js";
import { defaultState } from "../../SowiaFarma/state.js";

const EMOJI = /\p{Extended_Pictographic}/u;
// Rośliny paczki (R3–R6) — od Szpinaku (pierwszej rośliny R3) do Lilii humbaczki (za nią — rośliny-zwierzątka z etapu 4).
const NEW_PLANTS = PLANTS.slice(
  PLANTS.findIndex((entry) => entry.id === "szpinak"),
  PLANTS.findIndex((entry) => entry.id === "liliaHumbaczka") + 1,
);
const MAGIC = PLANTS.filter((entry) => entry.magic);

/** Farma z odblokowanym wszystkim, co da się kupić za Rangę, szklarnię i akwarium — dzień `day`. */
function grown(day) {
  const state = defaultState("r7-swiat");
  state.day = day;
  state.town.hearts = 40;
  state.levels.szklarnia = 6;
  state.levels.palmiarnia = 1;
  state.levels.akwarium = 1;
  state.stats.soldTotal = 1000;
  refreshUnlocks(state);
  return state;
}

test("R7 ulubione prezenty: nowe rośliny u mieszkańców (Henio — humbacze i melon, Ola — Sowie oczka, Flora — Szronowa róża…)", () => {
  const loved = [
    ["henio", "humbaczaTykwa"],
    ["henio", "liliaHumbaczka"],
    ["henio", "melon"],
    ["flora", "szronowaRoza"],
    ["flora", "swietlikowyDzwonek"],
    ["ola", "sowieOczka"],
    ["bogna", "ksiezycowaDynia"],
    ["klementyna", "kozirozek"],
    ["pola", "lampionowiec"],
    ["tarcza", "teczowaMarchew"],
    ["turbo", "gwiezdnaFasola"],
  ];
  for (const [who, plant] of loved) assert.equal(reactionOf(who, `plon:${plant}`), "loved", `${who}: ${plant}`);
  assert.equal(reactionOf("bartek", "plon:ksiezycowaDynia"), "liked");
  assert.equal(reactionOf("bartek", "sadzonka:grubosz"), "loved", "Drzewko szczęścia — jak bonsai");
  assert.equal(reactionOf("bogna", "sadzonka:aloes"), "liked", "aloes na oparzenia w kuźni");
  assert.equal(reactionOf("henio", "plon:mango"), "liked", "Henio lubi owoce egzotyczne");
  assert.equal(reactionOf("henio", "plon:borowki"), "liked", "…i wszystkie owoce");
  assert.equal(reactionOf("henio", "plon:chili"), "disliked", "nielubiane bez zmian");
});

test("R7 każda nowa roślina (R3–R6) komuś w Sowiogrodzie smakuje — ulubiona albo lubiana", () => {
  assert.equal(NEW_PLANTS.length, 39);
  for (const entry of NEW_PLANTS) {
    const key = cropKey(entry);
    const fans = FRIEND_IDS.filter((who) => ["loved", "liked"].includes(reactionOf(who, key)));
    assert.ok(fans.length > 0, `${entry.id}: nikt nie lubi`);
  }
});

test("R7 rośliny niezwykłe w zamówieniach, hicie dnia i prośbach — za Rangę, szklarnię albo staw, nigdy premium", () => {
  assert.equal(MAGIC.length, 10);
  for (const entry of PLANTS.filter((plant) => plant.magic || ["kozirozek", "humbaczaTykwa"].includes(plant.id))) {
    assert.ok(!entry.unlock.premium && !entry.unlock.friend && !entry.from, `${entry.id}: zwykłe odblokowanie`);
  }
  const summer = grown(SEASON_DAYS + 5);
  const orderable = orderablePlants(summer).map((entry) => entry.id);
  for (const id of [
    "swietlikowyDzwonek",
    "gwiezdnaFasola",
    "humbaczaTykwa",
    "kozirozek",
    "chmurkowiec",
    "lampionowiec",
  ]) {
    assert.ok(orderable.includes(id), `zamówienie latem: ${id}`);
  }
  assert.ok(!orderable.includes("szronowaRoza"), "Szronowa róża tylko zimą");
  assert.ok(requestOptions(summer, "henio").includes("plon:humbaczaTykwa"), "Henio może poprosić o Humbaczą tykwę");
  assert.ok(requestOptions(summer, "pola").includes("plon:lampionowiec"));
  const winter = grown(SEASON_DAYS * 3 + 5);
  assert.ok(orderablePlants(winter).some((entry) => entry.id === "szronowaRoza"));
  assert.ok(requestOptions(winter, "flora").includes("plon:szronowaRoza"));
  // Hit dnia w porcie: w ciągu roku trafia się też roślina niezwykła.
  const hits = new Set();
  for (let day = 1; day <= SEASON_DAYS * 4; day += 1) hits.add(pickHit(grown(day)));
  assert.ok(
    MAGIC.some((entry) => hits.has(entry.id)),
    "hit dnia — czasem roślina niezwykła",
  );
});

test("R7 Sowia Akademia: „Zielnik” 30 / 60 / 90 gatunków (farmaSpecies), rysowane ikonki, do zdobycia bez premium", () => {
  const herbarium = ACHIEVEMENTS.filter((entry) => entry.id.startsWith("zielnik-"));
  assert.deepEqual(
    herbarium.map((entry) => [entry.id, entry.label, entry.goals]),
    [
      ["zielnik-30", "Zielnik", [["farmaSpecies", 30]]],
      ["zielnik-60", "Pełny zielnik", [["farmaSpecies", 60]]],
      ["zielnik-90", "Wielki zielnik", [["farmaSpecies", 90]]],
    ],
  );
  assert.deepEqual(
    herbarium.map((entry) => [entry.xp, entry.feathers]),
    [
      [100, 10],
      [150, 15],
      [200, 20],
    ],
  );
  // Od KU5 (etap 4) — 30: Kucharka i Szefowa kuchni; od Z4 — 32: Zagroda w komplecie i Sto jajek.
  // Od PR7 — 34: Pralnia pod Bąbelkiem i Bąbelkowa mistrzyni; od L6 — 37: Leśna zbieraczka, Cisza w Lesie, Album ciem;
  // 4 są do Sowich Fiolek, 6 — do Sowiego Pupila.
  assert.equal(ACHIEVEMENTS.length, 47);
  for (const entry of herbarium) {
    assert.equal(entry.icon, ACHIEVEMENT_ICONS[entry.id]);
    assert.ok(ACHIEVEMENT_ICON_IDS.includes(entry.id));
    assert.match(entry.icon, /^<svg class="menu-achievement-icon" viewBox="0 0 32 32"/);
    assert.ok(entry.icon.includes("#3b2f4a") && entry.icon.includes('fill="#fff"'));
    assert.ok(!EMOJI.test(entry.icon + entry.text + entry.label) && !/NaN|undefined/.test(entry.icon));
  }
  // Gwiazdki: 1, 2 i 3 (wielokąty), okładka w innym kolorze.
  const stars = herbarium.map((entry) => (entry.icon.match(/<polygon/g) || []).length);
  assert.deepEqual(stars, [1, 2, 3]);
  assert.equal(new Set(herbarium.map((entry) => entry.icon.match(/fill="(#[0-9a-f]+)"/)[1])).size, 3);
  // 90 gatunków da się zebrać bez nasion premium i bez roślin z nagród przyjaźni.
  const reachable = PLANTS.filter((entry) => !entry.unlock.premium && !entry.unlock.friend && !entry.from);
  assert.ok(reachable.length >= 90, `do zdobycia ${reachable.length}`);
  const academy = createAcademyState({ now: () => Date.UTC(2026, 11, 13, 12), notify: () => {} });
  academy.record("farma", "farmaSpecies", 29);
  assert.equal(academy.state().achievements["zielnik-30"], undefined);
  academy.record("farma", "farmaSpecies", 61);
  const got = academy.state().achievements;
  assert.ok(got["zielnik-30"] && got["zielnik-60"] && got["zielona-lapka"]);
  assert.equal(got["zielnik-90"], undefined);
});

test("R7 „Jak grać?”: 11. karta Farmy — tabliczka „Powiększ”, zadania Bartka i rośliny niezwykłe (bez emoji i niespodzianek)", () => {
  const cards = guideFor("farma").cards;
  // Od KU5 (etap 4) po niej jest jeszcze 12. karta — „Kuchnia i Koszyk na drogę”, od Z4 — 13. „Zagroda”.
  // Od PR7 — 14. karta „Pralnia pod Bąbelkiem”, od L6 — 15. „Las za farmą”.
  assert.equal(cards.length, 16); // od 2026-12-23 ostatnia jest karta „Przychodnia „Anty-Bul””
  const card = cards.at(-6);
  assert.deepEqual([card.id, card.title, card.gesture], ["rozbudowa", "Większa farma i rośliny niezwykłe", "tap"]);
  for (const word of ["Powiększ", "Bartk", "Oddaj", "niezwykłych", "świecą", "nasionka-sówki"]) {
    assert.ok(card.text.includes(word), word);
  }
  assert.match(card.tip, /Aurora/);
  assert.ok(!EMOJI.test(card.text + card.tip));
  assert.ok(!/kalafior|kozie odmiany/i.test(card.text + card.tip));
});
