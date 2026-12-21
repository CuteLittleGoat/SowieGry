// Sowia Farma — mrozy (Analiza 14, etap M1): list Wujka „Idą mrozy” 24. dnia jesieni z dwoma Słomianymi kapturkami,
// mróz dopiero w zimie co najmniej 3 dni po liście (łagodny start), w noc po 1. dniu zimy marzną na polu i w ogrodzie
// rośliny poza porą roku bez `zimuje` i bez kapturka (nigdy rośliny za Wypluffki, nigdy w szklarni), resztki do
// kompostownika, przypomnienia na karcie „Poranek”, w oknie „Kończysz dzień?”, w opisie rośliny i w prognozie,
// kapturek w Kozim Sklepiku jesienią i zimą (od listu), spada rano 1. dnia wiosny; Tryb Przytulny — bez mrozów; stary
// zapis bez `frost` — bez zmian; symulator niczego nie traci.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createRng } from "../../shared/engine/rng.js";
import { FEATURES } from "../../SowiaFarma/config.js";
import { COVER, FROST } from "../../SowiaFarma/data/frost.js";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import { plantById } from "../../SowiaFarma/data/plants.js";
import { LETTERS } from "../../SowiaFarma/data/letters.js";
import { coverPlant, harvest, uproot } from "../../SowiaFarma/sim/actions.js";
import { tileAt } from "../../SowiaFarma/sim/areas.js";
import { bagGroup } from "../../SowiaFarma/sim/bag.js";
import { advanceDay, growNight, morning } from "../../SowiaFarma/sim/day.js";
import { buy, shopOffers } from "../../SowiaFarma/sim/economy.js";
import {
  coversInShop,
  daysToWinter,
  frostArmed,
  frostMorning,
  frostNight,
  frostOn,
  frostRisk,
  frostTonight,
  normalizeFrost,
  winterStart,
} from "../../SowiaFarma/sim/frost.js";
import { frostForecast, frostLine, morningLines, sleepSummary, tileInfo } from "../../SowiaFarma/ui/texts.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

const fresh = () => defaultState("f-mroz01");
const plant = (state, area, index, fields) =>
  Object.assign(tileAt(state, area, index), { t: "grzadka", age: 0, harvests: 0, sown: 1, wet: 1, ...fields });
// Stan po liście Wujka 24. dnia jesieni 1. roku (dzień 80) — mróz działa w zimie od dnia 85.
// Szklarnia (bez pór roku i bez mrozu).
const greenhouse = (state) => {
  state.levels.szklarnia = 1;
  state.areas.szklarnia = { w: 4, h: 2, tiles: Array.from({ length: 8 }, () => ({ t: "stol" })) };
};
const warned = (day = 85) => {
  const state = fresh();
  state.day = day;
  state.frost.warned = 80;
  return state;
};

test("list Wujka „Idą mrozy”: 24. dnia jesieni, 2 kapturki w kopercie, zapamiętany dzień; w Trybie Przytulnym nie przychodzi", () => {
  const letter = LETTERS.find((entry) => entry.id === "list-mroz");
  assert.ok(letter?.frost);
  assert.deepEqual(letter.gift, { [COVER.key]: COVER.gift });
  assert.equal(itemInfo(COVER.key).name, "Słomiany kapturek");
  assert.equal(bagGroup(COVER.key), "okrycia");
  assert.equal(FROST.letterDay, 24);
  assert.equal(FEATURES.frost, true);
  const state = fresh();
  state.day = 79; // 23. dzień jesieni
  morning(state);
  assert.ok(!state.tutorial.letters.includes("list-mroz"), "dzień przed — jeszcze nie");
  state.day = 80;
  const events = morning(state);
  assert.ok(events.some((event) => event.type === "letter" && event.id === "list-mroz"));
  assert.equal(state.bag[COVER.key], 2);
  assert.equal(state.frost.warned, 80);
  const cozy = fresh();
  cozy.day = 80;
  morning(cozy, { cozy: true });
  assert.ok(!cozy.tutorial.letters.includes("list-mroz"), "Tryb Przytulny — bez listu");
  assert.equal(cozy.frost.warned, 0);
});

test("łagodny start: mróz działa w zimie co najmniej 3 dni po liście; flaga i Tryb Przytulny wyłączają mrozy", () => {
  assert.equal(winterStart(80), 85);
  assert.equal(winterStart(150), 197);
  const late = fresh();
  late.day = 85;
  late.frost.warned = 83; // list 27. dnia jesieni — za późno na tę zimę
  assert.equal(frostArmed(late), false);
  late.day = 197; // zima 2. roku
  assert.equal(frostArmed(late), true);
  const state = warned();
  assert.equal(frostOn(state), true);
  assert.equal(frostOn(state, { cozy: true }), false);
  assert.equal(frostOn(state, { features: { frost: false } }), false);
  assert.equal(frostOn(fresh()), false, "bez listu — bez mrozu");
  assert.equal(daysToWinter(82), 3);
  assert.equal(daysToWinter(84), 1);
  assert.equal(daysToWinter(85), null);
});

test("mróz w nocy: marzną rośliny poza porą bez `zimuje` i bez kapturka; szklarnia, premium i zimujące — bez szkody", () => {
  const state = warned();
  state.levels.kompostownik = 1;
  plant(state, "pole", 0, { plant: "pomidor", age: 5 }); // dojrzały też marznie
  plant(state, "pole", 1, { plant: "kapusta", age: 1 }); // zimuje
  plant(state, "pole", 2, { plant: "dynia", age: 2, cover: 1 }); // pod kapturkiem
  plant(state, "pole", 3, { plant: "kalafior", age: 1 }); // za Wypluffki — całoroczny
  plant(state, "ogrod", 0, { plant: "tulipan", age: 2 });
  greenhouse(state);
  plant(state, "szklarnia", 0, { plant: "pomidor", age: 2 });
  const scraps = state.compost.scraps;
  assert.deepEqual(
    frostRisk(state).map(({ areaId, plant: id }) => `${areaId}:${id}`),
    ["pole:pomidor", "ogrod:tulipan"],
  );
  const night = growNight(state, createRng("x"));
  assert.deepEqual(night.frost, { count: 2, plants: { pomidor: 1, tulipan: 1 }, compost: 2 });
  assert.equal(tileAt(state, "pole", 0).plant, undefined);
  assert.equal(tileAt(state, "pole", 0).t, "grzadka", "grządka zostaje");
  assert.equal(tileAt(state, "ogrod", 0).plant, undefined);
  assert.equal(tileAt(state, "pole", 1).plant, "kapusta");
  assert.equal(tileAt(state, "pole", 2).plant, "dynia");
  assert.equal(tileAt(state, "pole", 2).cover, 1);
  assert.equal(tileAt(state, "pole", 3).plant, "kalafior");
  assert.equal(tileAt(state, "szklarnia", 0).plant, "pomidor");
  assert.equal(state.compost.scraps, scraps + 2);
  assert.equal(state.frost.frozen, 2);
  assert.equal(frostNight(state), null, "nie ma już czego mrozić");
  // Jesienią mróz nie przychodzi.
  const autumn = warned(84);
  plant(autumn, "pole", 0, { plant: "pomidor", age: 2 });
  assert.equal(frostNight(autumn), null);
  assert.equal(tileAt(autumn, "pole", 0).plant, "pomidor");
});

test("Słomiany kapturek: tylko na roślinę, która zmarznie; zużywa się; spada z rośliną i rano 1. dnia wiosny", () => {
  const state = warned(84);
  state.bag[COVER.key] = 2;
  plant(state, "pole", 0, { plant: "pomidor", age: 2 });
  plant(state, "pole", 1, { plant: "kapusta", age: 1 });
  greenhouse(state);
  plant(state, "szklarnia", 0, { plant: "pomidor", age: 2 });
  plant(state, "pole", 2, { plant: "dynia", age: 2 });
  assert.equal(coverPlant(state, "pole", 5).reason, "kapturek-gdzie", "pusta grządka");
  assert.equal(coverPlant(state, "szklarnia", 0).reason, "kapturek-gdzie", "w szklarni mrozu nie ma");
  assert.equal(coverPlant(state, "pole", 1).reason, "kapturek-zbedny", "kapusta zimuje");
  const result = coverPlant(state, "pole", 0);
  assert.equal(result.ok, true);
  assert.equal(result.type, "cover");
  assert.equal(tileAt(state, "pole", 0).cover, 1);
  assert.equal(state.bag[COVER.key], 1);
  assert.equal(coverPlant(state, "pole", 0).reason, "jest-kapturek");
  assert.equal(coverPlant(state, "pole", 2).ok, true);
  assert.equal(state.bag[COVER.key], undefined);
  plant(state, "pole", 3, { plant: "dynia", age: 2 });
  assert.equal(coverPlant(state, "pole", 3).reason, "brak-przedmiotu");
  // „Wykop” zdejmuje kapturek razem z rośliną (kapturek się nie zwraca).
  assert.equal(uproot(state, "pole", 2).ok, true);
  assert.equal(tileAt(state, "pole", 2).cover, undefined);
  // Wiosną kapturek spada, roślina rośnie dalej.
  const spring = warned(113);
  plant(spring, "pole", 0, { plant: "pomidor", age: 2, cover: 1 });
  plant(spring, "ogrod", 0, { plant: "tulipan", age: 2, cover: 1 });
  const events = frostMorning(spring);
  assert.deepEqual(events, [{ type: "coversOff", count: 2 }]);
  assert.equal(tileAt(spring, "pole", 0).cover, undefined);
  assert.equal(tileAt(spring, "pole", 0).plant, "pomidor");
  assert.match(morningLines(events)[0].text, /kapturki spadły z 2 roślin/);
  // Zbiór dojrzałej rośliny pod kapturkiem też go zdejmuje.
  const ripe = warned(84);
  plant(ripe, "pole", 0, { plant: "rzodkiewka", age: 9, cover: 1 });
  assert.equal(harvest(ripe, "pole", 0).ok, true);
  assert.equal(tileAt(ripe, "pole", 0).cover, undefined);
});

test("Kozi Sklepik: Słomiany kapturek za 15 Dziupaków jesienią i zimą, dopiero po liście Wujka", () => {
  const state = fresh();
  state.day = 70;
  assert.equal(coversInShop(state), false, "jesień bez listu");
  assert.ok(!shopOffers(state, "kozy").some((offer) => offer.key === COVER.key));
  state.frost.warned = 80;
  state.day = 84;
  assert.equal(coversInShop(state), true);
  const offer = shopOffers(state, "kozy").find((entry) => entry.key === COVER.key);
  assert.ok(offer);
  assert.equal(offer.price, COVER.price);
  state.money = 100;
  assert.equal(buy(state, "kozy", COVER.key).ok, true);
  assert.equal(state.bag[COVER.key], 1);
  assert.equal(state.money, 85);
  state.day = 113; // wiosna
  assert.equal(coversInShop(state), false);
});

test("przypomnienia: Poranek od 26. dnia jesieni i 1. dnia zimy, „Kończysz dzień?”, opis rośliny, prognoza", () => {
  const state = warned(82);
  plant(state, "pole", 0, { plant: "pomidor", age: 2 });
  plant(state, "pole", 1, { plant: "pomidor", age: 2 });
  plant(state, "pole", 2, { plant: "kapusta", age: 1 });
  assert.deepEqual(frostMorning(state), [{ type: "frostSoon", days: 3, count: 2 }]);
  assert.match(morningLines(frostMorning(state))[0].text, /^Za 3 dni zima, .*2 rośliny .* nie przetrwają/);
  state.day = 84;
  assert.match(morningLines(frostMorning(state))[0].text, /^Jutro zima/);
  state.day = 85;
  assert.deepEqual(frostMorning(state), [{ type: "frostTonight", count: 2 }]);
  assert.match(morningLines(frostMorning(state))[0].text, /^Dziś w nocy pierwszy mróz!/);
  assert.equal(frostTonight(state).length, 2);
  assert.match(sleepSummary(state)[0], /^Tej nocy mróz: 2 rośliny nie przetrwają \(Pomidor × 2\)/);
  assert.doesNotMatch(sleepSummary(state, { cozy: true })[0], /mróz/);
  assert.match(frostLine(state, "pole", tileAt(state, "pole", 0), plantById("pomidor")), /^Nie przetrwa zimy na polu/);
  assert.match(tileInfo(state, "pole", 2), /Przetrwa zimę\./);
  assert.match(tileInfo(state, "pole", 0), /Nie przetrwa zimy na polu/);
  assert.equal(frostForecast(state), "Pierwszy mróz: dziś w nocy!");
  state.day = 78; // 22. dzień jesieni
  assert.match(frostForecast(state), /^Pierwszy mróz: zima za 7 dni/);
  state.day = 84;
  assert.match(frostForecast(state), /^Pierwszy mróz: zima jutro/);
  state.day = 77;
  assert.equal(frostForecast(state), "");
  assert.equal(frostForecast(warned(84), { cozy: true }), "");
  // Spokojna noc: bez zagrożonych roślin.
  const calm = warned(85);
  assert.match(morningLines(frostMorning(calm))[0].text, /są na niego gotowe/);
  assert.deepEqual(frostTonight(calm), []);
});

test("noc z mrozem w advanceDay: zdarzenie „frost” na karcie „Poranek” rano 2. dnia zimy", () => {
  const state = warned(85);
  plant(state, "pole", 0, { plant: "pomidor", age: 2 });
  plant(state, "pole", 1, { plant: "dynia", age: 2 });
  const { state: after, events } = advanceDay(state);
  const frost = events.find((event) => event.type === "frost");
  assert.deepEqual(frost, { type: "frost", count: 2, plants: { pomidor: 1, dynia: 1 }, compost: 0 });
  assert.match(morningLines([frost])[0].text, /^Mróz w nocy: zmarzły 2 rośliny \(Pomidor, Dynia\)\.$/);
  assert.equal(after.frost.frozen, 2);
  const cozy = advanceDay(state, { cozy: true });
  assert.ok(!cozy.events.some((event) => event.type === "frost"));
  assert.equal(tileAt(cozy.state, "pole", 0).plant, "pomidor");
});

test("stary zapis: bez `frost` — list jeszcze nie przyszedł; kapturek zostaje tylko na roślinie; flaga z kodu", () => {
  assert.deepEqual(normalizeFrost(undefined), { warned: 0, frozen: 0 });
  assert.deepEqual(normalizeFrost({ warned: "80", frozen: -3, extra: 1 }), { warned: 80, frozen: 0, extra: 1 });
  const old = fresh();
  delete old.frost;
  old.features = { combat: false, frost: false };
  plant(old, "pole", 0, { plant: "pomidor", age: 2, cover: 1 });
  Object.assign(tileAt(old, "pole", 1), { t: "grzadka", cover: 1 });
  const loaded = loadState(JSON.stringify(old));
  assert.deepEqual(loaded.frost, { warned: 0, frozen: 0 });
  assert.equal(loaded.features.frost, true);
  assert.equal(tileAt(loaded, "pole", 0).cover, 1);
  assert.equal(tileAt(loaded, "pole", 1).cover, undefined);
});
