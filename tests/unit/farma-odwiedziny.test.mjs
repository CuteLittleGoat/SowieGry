// Sowia Farma — odwiedziny przyjaciół na farmie, nagroda za 8 kwiatków (Analiza 9, rozdz. 10.4; etap P4b): list
// za 8 kwiatków, stały „dzień tygodnia” (dzień % 7, nie w festyn), gość na ścieżce farmy zamiast na ulicy (rozmowa
// i prezent), pomoc rano (nasiona, gołębie, płot, ogród, doniczki, herbatki, mewa Henia, trawa na grządki), odwiedziny
// czekają po spadku przyjaźni (P4c), teksty Poranka i księgi.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FESTIVAL_DAY, RANK_HEARTS, calendarOf, seasonOf } from "../../SowiaFarma/config.js";
import { FRIENDS, FRIEND_IDS, PETALS_PER_FLOWER, VISIT, VISIT_WEEKDAY } from "../../SowiaFarma/data/friends.js";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { inSeason, plantById } from "../../SowiaFarma/data/plants.js";
import { morning } from "../../SowiaFarma/sim/day.js";
import { tilesOf } from "../../SowiaFarma/sim/areas.js";
import { sellPrice } from "../../SowiaFarma/sim/economy.js";
import {
  befriend,
  daysToVisit,
  farmMarks,
  farmVisitors,
  farmVisits,
  friendHere,
  friendLetters,
  friendsDecay,
  giveGift,
  sellBonus,
  streetGoats,
  streetPeople,
  talk,
  visitDay,
  visitorAt,
  visitorIds,
  visitsOn,
} from "../../SowiaFarma/sim/friends.js";
import { mineOf } from "../../SowiaFarma/sim/mine.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { perksText, visitText, waitingText } from "../../SowiaFarma/ui/friends.js";
import { visitMorningText } from "../../SowiaFarma/ui/texts.js";
import { spotAt, walkable } from "../../SowiaFarma/world/tilemap.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const SECRET = /kozi kalafior|kalafior/i;

/** Pierwszy dzień od `from`, w którym osoba `id` ma odwiedziny (jej dzień tygodnia, nie festyn). */
function dayFor(id, from = 40) {
  let day = from;
  while (!visitDay(id, day)) day += 1;
  return day;
}

/** Farma z Rangą 3 (dzień 40 — kopalnia i Kuźnia otwarte) i `flowers` kwiatkami u osób, z odebranymi listami (także za 8 kwiatków). */
function farm({ day = 40, flowers = {} } = {}) {
  const state = loadState(defaultState("f-odwiedziny"));
  state.day = day;
  state.town.hearts = RANK_HEARTS[3];
  for (const [id, count] of Object.entries(flowers)) befriend(state, id, count * PETALS_PER_FLOWER);
  friendLetters(state);
  return loadState(state);
}

test("P4b dane: każdy z nagrodą „odwiedziny” ma dzień tygodnia, najwyżej dwóch gości dziennie, miejsca na ścieżce", () => {
  const visiting = FRIEND_IDS.filter((id) => FRIENDS[id].rewards[8]?.kind === "odwiedziny");
  assert.equal(visiting.length, FRIEND_IDS.length);
  for (const id of visiting) assert.ok(Number.isInteger(VISIT_WEEKDAY[id]) && VISIT_WEEKDAY[id] >= 0, id);
  for (let weekday = 0; weekday < 7; weekday += 1) {
    const guests = visiting.filter((id) => VISIT_WEEKDAY[id] === weekday && FRIENDS[id].rewards[8].help !== "mewa");
    assert.ok(guests.length <= Math.min(2, FARM.visitSpots.length), `dzień ${weekday}: ${guests}`);
  }
  const state = farm();
  for (const [x, y] of FARM.visitSpots) {
    assert.ok(FARM.pathRows.includes(y), `${x},${y} na ścieżce`);
    assert.equal(spotAt(FARM, state, x, y).kind, "ground");
  }
  assert.deepEqual(VISIT, { seeds: 5, tea: 2, grass: 4, fence: 2, gull: 10 });
});

test("P4b kiedy: dopiero po liście za 8 kwiatków, w dzień tygodnia osoby, nie w festyn, po spadku — czekają", () => {
  const day = dayFor("klementyna");
  assert.equal(day % 7, VISIT_WEEKDAY.klementyna);
  // 7 kwiatków — bez listu, bez odwiedzin.
  const seven = farm({ day, flowers: { klementyna: 7 } });
  assert.deepEqual(visitsOn(seven), []);
  // 8 kwiatków i list — tak; dzień później — nie; za tydzień — znowu.
  const state = farm({ day, flowers: { klementyna: 8 } });
  assert.deepEqual(visitsOn(state), ["klementyna"]);
  assert.deepEqual(visitsOn(state, day + 1), []);
  assert.deepEqual(visitsOn(state, day + 7), ["klementyna"]);
  assert.equal(daysToVisit("klementyna", day), 0);
  assert.equal(daysToVisit("klementyna", day + 1), 6);
  // Festyn (10. dzień pory roku) wypada zawsze w ten sam „dzień tygodnia” — wtedy nikt nie ma odwiedzin.
  const festivals = [FESTIVAL_DAY, FESTIVAL_DAY + 28, FESTIVAL_DAY + 56, FESTIVAL_DAY + 84, FESTIVAL_DAY + 112];
  for (const festival of festivals) {
    assert.equal(calendarOf(festival).seasonDay, FESTIVAL_DAY);
    for (const id of FRIEND_IDS) assert.equal(visitDay(id, festival), false, `${id} w festyn ${festival}`);
  }
  // Spadek poniżej 8 kwiatków — odwiedziny czekają (P4c), list nie przychodzi drugi raz.
  state.friends.klementyna.lastGift = day - 30;
  friendsDecay(state);
  assert.equal(state.friends.klementyna.petals, 39);
  assert.deepEqual(visitsOn(state), []);
  assert.match(waitingText(state, "klementyna"), /Odwiedziny na farmie raz w tygodniu wróci przy 8 kwiatkach/);
  assert.deepEqual(friendLetters(state), []);
});

test("P4b gość na farmie: kafelek na ścieżce zajęty (rozmowa), nie ma go na ulicy, rozmowa i prezent jak w mieście", () => {
  const day = dayFor("pola");
  const state = farm({ day, flowers: { pola: 8, turbo: 8 } });
  assert.deepEqual(visitorIds(state), ["pola", "turbo"]);
  const visitors = farmVisitors(state);
  assert.deepEqual(visitors, [
    { id: "pola", x: FARM.visitSpots[0][0], y: FARM.visitSpots[0][1], goat: false },
    { id: "turbo", x: FARM.visitSpots[1][0], y: FARM.visitSpots[1][1], goat: true },
  ]);
  const [x, y] = FARM.visitSpots[0];
  assert.equal(visitorAt(state, x, y).id, "pola");
  assert.deepEqual(spotAt(FARM, state, x, y), { kind: "npc", id: "pola", person: visitors[0] });
  assert.equal(walkable(FARM, state, x, y), false);
  // Na ulicy — bez Poli i bez kózki Turbo (dwie inne kózki dnia).
  assert.equal(
    streetPeople(state).some((person) => person.id === "pola"),
    false,
  );
  assert.equal(streetGoats(state).includes("turbo"), false);
  assert.equal(streetGoats(state).length, 2);
  assert.equal(friendHere(state, "turbo"), true);
  // Znaczki nad gośćmi (prezent czeka), rozmowa i prezent.
  assert.deepEqual(
    farmMarks(state).map((mark) => [mark.id, mark.mark]),
    [
      ["pola", "gift"],
      ["turbo", "gift"],
    ],
  );
  assert.equal(talk(state, "turbo").first, true);
  state.bag["plon:salata"] = 1;
  assert.equal(giveGift(state, "turbo", "plon:salata").ok, true);
  assert.deepEqual(
    farmMarks(state).map((mark) => mark.id),
    ["pola"],
  );
  // Inny dzień — Pola znów na ulicy, kafelek na farmie wolny.
  state.day = day + 1;
  assert.ok(streetPeople(state).some((person) => person.id === "pola"));
  assert.equal(spotAt(FARM, state, x, y).kind, "ground");
});

test("P4b pomoc: nasiona Klementyny, gołębie Poli, płot Bartka, ogród Flory, doniczki Oli, herbatki Bogny", () => {
  // Klementyna — 5 nasion odblokowanej rośliny pola tej pory roku (do plecaka).
  const kday = dayFor("klementyna");
  const klementyna = farm({ day: kday, flowers: { klementyna: 8 } });
  const [seeds] = farmVisits(klementyna);
  const [key, amount] = Object.entries(seeds.items)[0];
  const plant = plantById(key.split(":")[1]);
  assert.equal(amount, VISIT.seeds);
  assert.equal(plant.place, "pole");
  assert.ok(inSeason(plant, seasonOf(kday)) && klementyna.town.unlocked.includes(plant.id));
  assert.equal(klementyna.bag[key], VISIT.seeds);
  assert.equal(seeds.where, "plecak");
  // Pola — przegania gołębie.
  const pola = farm({ day: dayFor("pola"), flowers: { pola: 8 } });
  pola.pests.pigeons = [
    { areaId: "pole", index: 0 },
    { areaId: "ogrod", index: 1 },
  ];
  assert.deepEqual(farmVisits(pola), [{ type: "visit", who: "pola", help: "golebie", count: 2 }]);
  assert.deepEqual(pola.pests.pigeons, []);
  // Bartek — dziki odchodzą; bez dzików przyjdą później.
  const bartek = farm({ day: dayFor("bartek"), flowers: { bartek: 8 } });
  bartek.pests.boars = { count: 2 };
  assert.deepEqual(farmVisits(bartek), [{ type: "visit", who: "bartek", help: "plot", boars: true }]);
  assert.equal(bartek.pests.boars, null);
  const boarIn = bartek.pests.boarIn;
  assert.equal(farmVisits(bartek)[0].boars, false);
  assert.equal(bartek.pests.boarIn, boarIn + VISIT.fence);
  // Flora — podlewa grządki z roślinami w ogrodzie (puste i już mokre — nie).
  const flora = farm({ day: dayFor("flora"), flowers: { flora: 8 } });
  const garden = tilesOf(flora.areas.ogrod);
  Object.assign(garden[0], { t: "grzadka", plant: "tulipan", age: 0 });
  Object.assign(garden[1], { t: "grzadka", plant: "tulipan", age: 0, wet: 1 });
  Object.assign(garden[2], { t: "grzadka" });
  assert.deepEqual(farmVisits(flora), [{ type: "visit", who: "flora", help: "ogrod", count: 1 }]);
  assert.equal(garden[0].wet, 1);
  assert.equal(garden[2].wet, undefined);
  // Ola — doniczki w domu (3 dni wilgoci jak konewka).
  const ola = farm({ day: dayFor("ola"), flowers: { ola: 8 } });
  const pots = tilesOf(ola.areas.dom).filter((tile) => tile.plant);
  assert.ok(pots.length > 0);
  assert.equal(farmVisits(ola)[0].count, pots.length);
  for (const pot of pots) assert.equal(pot.wet, 3);
  // Bogna — 2 herbatki do Skrzyni górniczej.
  const bogna = farm({ day: dayFor("bogna"), flowers: { bogna: 8 } });
  const before = mineOf(bogna).stash["mikstura:herbatka"] || 0;
  const [tea] = farmVisits(bogna);
  assert.deepEqual(tea.items, { "mikstura:herbatka": VISIT.tea });
  assert.equal(tea.where, "gornicza");
  assert.equal(mineOf(bogna).stash["mikstura:herbatka"], before + VISIT.tea);
});

test("P4b pomoc: kózka skubie trawę (4 grządki od dołu), mewa Henia — 10% więcej w porcie tylko tego dnia", () => {
  const goat = farm({ day: dayFor("podwajaczka"), flowers: { podwajaczka: 8 } });
  const field = tilesOf(goat.areas.pole);
  const grass = field.filter((tile) => tile.t === "trawa").length;
  assert.deepEqual(farmVisits(goat), [{ type: "visit", who: "podwajaczka", help: "trawa", count: VISIT.grass }]);
  assert.equal(field.filter((tile) => tile.t === "trawa").length, grass - VISIT.grass);
  // Dolny rząd pola (przy ścieżce) najpierw.
  const width = goat.areas.pole.w;
  assert.ok(field.slice(-width).every((tile) => tile.t !== "trawa"));
  // Bez trawy — nic.
  for (const tile of field) if (tile.t === "trawa") tile.t = "grzadka";
  assert.equal(farmVisits(goat)[0].count, 0);
  // Henio: mewa — premia 10% w porcie (także bez nagrody za 4 kwiatki byłoby tylko 5%), dzień później — 5%.
  const day = dayFor("henio");
  const henio = farm({ day, flowers: { henio: 8 } });
  assert.deepEqual(visitorIds(henio), [], "Henio nie wychodzi z wody");
  assert.deepEqual(farmVisits(henio), [{ type: "visit", who: "henio", help: "mewa", percent: VISIT.gull }]);
  assert.deepEqual(sellBonus(henio, "targ"), { who: "henio", percent: 10, gull: true });
  assert.equal(sellBonus(henio, "kwiaciarnia"), null);
  const gull = sellPrice(henio, "plon:rzodkiewka", "targ");
  henio.day = day + 1;
  assert.deepEqual(sellBonus(henio, "targ"), { who: "henio", percent: 5 });
  assert.ok(gull > sellPrice(henio, "plon:rzodkiewka", "targ"));
});

test("P4b Poranek: odwiedziny po listach (ten sam ranek co list za 8), nie pierwszego dnia; teksty", () => {
  const day = dayFor("flora");
  const state = loadState(defaultState("f-odwiedziny-ranek"));
  state.day = day;
  state.town.hearts = RANK_HEARTS[3];
  befriend(state, "flora", 8 * PETALS_PER_FLOWER);
  const events = morning(state);
  const letter = events.findIndex((event) => event.type === "friendLetter" && event.id === "flora:8");
  const visit = events.findIndex((event) => event.type === "visit" && event.who === "flora");
  assert.ok(letter >= 0 && visit > letter, "list za 8, potem odwiedziny");
  assert.equal(
    morning(state, { first: true }).some((event) => event.type === "visit"),
    false,
  );
  // Teksty Poranka — każdy rodzaj pomocy, bez emoji i niespodzianek.
  const lines = [
    { who: "klementyna", help: "nasiona", items: { "nasiona:marchew": 5 }, where: "plecak" },
    { who: "pola", help: "golebie", count: 3 },
    { who: "pola", help: "golebie", count: 0 },
    { who: "bartek", help: "plot", boars: true },
    { who: "bartek", help: "plot", boars: false },
    { who: "flora", help: "ogrod", count: 5 },
    { who: "ola", help: "doniczki", count: 2 },
    { who: "bogna", help: "herbatka", items: { "mikstura:herbatka": 2 }, where: "gornicza" },
    { who: "henio", help: "mewa", percent: 10 },
    { who: "sprezynka", help: "trawa", count: 4 },
    { who: "sprezynka", help: "trawa", count: 0 },
  ].map((event) => visitMorningText({ type: "visit", ...event }));
  assert.deepEqual(lines, [
    "Odwiedziny: Klementyna przyniosła 5 × Nasiona: Marchew. Czeka przy ścieżce — porozmawiaj!",
    "Odwiedziny: Pola przegoniła gołębie z pola (3). Czeka przy ścieżce — porozmawiaj!",
    "Odwiedziny: Pola pilnuje pola — gołębie dziś nie przylecą. Czeka przy ścieżce — porozmawiaj!",
    "Odwiedziny: Bartek naprawił płot — dziki poszły do lasu. Czeka przy ścieżce — porozmawiaj!",
    "Odwiedziny: Bartek naprawił płot — dziki przyjdą później. Czeka przy ścieżce — porozmawiaj!",
    "Odwiedziny: Flora podlała ogród kwiatowy (5 grządek). Czeka przy ścieżce — porozmawiaj!",
    "Odwiedziny: Ola podlała doniczki w domu (2). Czeka przy ścieżce — porozmawiaj!",
    "Odwiedziny: Bogna przyniosła 2 × Herbatka z rumianku — czeka w Skrzyni górniczej. Czeka przy ścieżce — porozmawiaj!",
    "Mewa od Henia: dziś w porcie 10% więcej za plony!",
    "Odwiedziny: Sprężynka wyskubała trawę — 4 nowe grządki na polu. Czeka przy ścieżce — porozmawiaj!",
    "Odwiedziny: Sprężynka skubie trawę przy ścieżce — na polu już same grządki. Czeka przy ścieżce — porozmawiaj!",
  ]);
  for (const line of lines) {
    assert.doesNotMatch(line, EMOJI);
    assert.doesNotMatch(line, SECRET);
  }
  assert.equal(visitMorningText({ type: "visit", who: "nikt", help: "trawa" }), "");
});

test("P4b księga: kiedy odwiedziny, „Masz: … Odwiedziny”, przed listem — nic", () => {
  const day = dayFor("ola");
  const state = farm({ day, flowers: { ola: 8, henio: 8, bartek: 6 } });
  assert.equal(visitText(state, "ola"), "Odwiedza Twoją farmę co tydzień — dziś jest u Ciebie na farmie!");
  state.day = day + 1;
  assert.equal(visitText(state, "ola"), "Odwiedza Twoją farmę co tydzień — następne za 6 dni.");
  assert.match(visitText(state, "henio"), /^Mewa od Henia co tydzień — /);
  assert.equal(visitText(state, "bartek"), "");
  assert.match(perksText(state, "ola"), /Odwiedziny na farmie raz w tygodniu$/);
});
