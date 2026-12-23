// Sowia Farma — Zagroda, etap Z1 (Analiza 11, rozdz. 3–4 i 7): logika Zagrody bez widoku na farmie — miejsce
// `zagroda` (siatka 2 × 2 → 4 × 2 → 6 × 2), 5 roślin-zwierzątek w katalogu (bez kozich odmian), wzrost i plon co kilka
// dni, sen zimą bez ciepłej wiaty, korytko, pogłaskanie i jakość składnika, kłębek wełny, ulepszenie w Stolarni
// (ukryte do etapu Z2), sadzonki u Klementyny, składniki w plecaku i na targu (nie w „Sprzedaj wszystkie plony”),
// zapis z normalizacją. Etap Z2: Zagroda na mapie farmy (miejsca, tabliczka, korytko, drzewka obok), oferta Stolarni,
// teksty (arkusz Zagrody, opis kafelka, Poranek). Etap Z3: 13 przepisów z Zagrody (dwa bonusy), przepisy w sklepach
// dopiero przy Zagrodzie, rodzinne przepisy kózek za 4 kwiatki (z zaległością), ulubione składniki i dania, wełna.
import assert from "node:assert/strict";
import { test } from "node:test";
import { AREAS, GAME_SOUNDS, PEN, REASONS, SEASON_DAYS } from "../../SowiaFarma/config.js";
import { SPECIALS, isAnimalGoods, isCrop, itemInfo } from "../../SowiaFarma/data/items.js";
import { PLANTS, SURPRISES, isAnimal, plantById, validatePlants } from "../../SowiaFarma/data/plants.js";
import { UPGRADES, ZAGRODA_SIZES, costOf, maxLevel } from "../../SowiaFarma/data/upgrades.js";
import {
  autoTool,
  fertilize,
  harvest,
  isReady,
  isSleeping,
  pet,
  petAll,
  qualityChances,
  sow,
  thirstyCount,
  unpetted,
  uproot,
  useTool,
  water,
} from "../../SowiaFarma/sim/actions.js";
import { GRID_SIZES, penAsleep, syncAreas, tileAt, tilesOf } from "../../SowiaFarma/sim/areas.js";
import { bagGroup } from "../../SowiaFarma/sim/bag.js";
import { growNight, morningWater } from "../../SowiaFarma/sim/day.js";
import {
  SEED_GROUPS,
  boxCrops,
  orderablePlants,
  pickHit,
  refreshUnlocks,
  sellAll,
  sellPrice,
  shipAllToBox,
  shopOffers,
  unlockMet,
  upgradeAvailable,
} from "../../SowiaFarma/sim/economy.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { FARM, objectAt, objectShown } from "../../SowiaFarma/data/maps.js";
import { morningLines, tileInfo } from "../../SowiaFarma/ui/texts.js";
import { penCostText, penTileText } from "../../SowiaFarma/ui/pen.js";
import { areaTileWorld, spotAt, standTile, walkable } from "../../SowiaFarma/world/tilemap.js";
import { createRng } from "../../shared/engine/rng.js";
import { FRIENDS, PETALS_PER_FLOWER } from "../../SowiaFarma/data/friends.js";
import {
  FAMILY_FLOWERS,
  FAMILY_RECIPES,
  RECIPES,
  RECIPE_GROUPS,
  dishKey,
  recipeById,
} from "../../SowiaFarma/data/recipes.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { befriend, giftPetals, giftable, reactionOf, rewardsDue } from "../../SowiaFarma/sim/friends.js";
import { buyRecipe, cook, familyRecipes, knowsRecipe, recipeOffers } from "../../SowiaFarma/sim/kitchen.js";
import { mealBoosts } from "../../SowiaFarma/sim/mine.js";
import { friendLetterCards } from "../../SowiaFarma/ui/texts.js";
import { readFileSync } from "node:fs";
import { EVENTS } from "../../shared/meta/progress-events.js";
import { ACHIEVEMENTS, TASK_POOL, academyCalls, createAcademyState } from "../../shared/meta/academy.js";
import { ACHIEVEMENT_ICONS, ACHIEVEMENT_ICON_IDS } from "../../shared/meta/achievement-icons.js";
import { guideFor } from "../../shared/meta/guides-data.js";
import { EGG_LAYERS } from "../../SowiaFarma/data/plants.js";
import { PEN_ORDER, PEN_PRIORITY, PRIORITY, simulate } from "../../SowiaFarma/sim/bot.js";
import { summaryOf } from "../../SowiaFarma/state.js";

const EMOJI = /\p{Extended_Pictographic}/u;

const ANIMALS = ["krowka", "kurka", "swinka", "owieczka", "kaczuszka"];
const WINTER = SEASON_DAYS * 3 + 1;

/** Farma z Zagrodą na poziomie `level` (i akwarium-stawem), z sadzonkami w plecaku. */
function withPen(level = 1, { pond = true } = {}) {
  const state = defaultState("f-zagroda");
  state.levels.dom = 2;
  state.levels.zagroda = level;
  if (pond) {
    state.levels.szklarnia = 2;
    state.levels.akwarium = 1;
  }
  syncAreas(state);
  refreshUnlocks(state);
  state.levels.plecak = 3;
  for (const id of ANIMALS) state.bag[`nasiona:${id}`] = 5;
  return state;
}

/** Jedna noc wzrostu bez zmiany dnia w kalendarzu (podlanie zostaje, jak w grze po poranku). */
function night(state) {
  growNight(state, createRng("noc"));
  state.day += 1;
}

/** Roślinka posadzona na kafelku 0 Zagrody, podlewana co dzień, aż dojrzeje (z pogłaskaniem lub bez). */
function grow(state, id, { petEvery = 0, areaId = "zagroda" } = {}) {
  assert.equal(sow(state, areaId, 0, id).ok, true);
  const tile = tileAt(state, areaId, 0);
  let day = 0;
  while (!isReady(tile) && day < 40) {
    if (!AREAS[areaId].alwaysWet) tile.wet = 1;
    if (petEvery && day % petEvery === 0) pet(state, areaId, 0);
    night(state);
    day += 1;
  }
  return tile;
}

test("Z1 katalog: 5 roślin-zwierzątek za roślinami R6 (za nimi tylko kozie odmiany), kategoria „zagroda”, nazwy składników, bez kozich odmian", () => {
  assert.deepEqual(validatePlants(), []);
  assert.deepEqual(
    PLANTS.slice(96, 101).map((entry) => entry.id),
    ANIMALS,
  );
  const rows = ANIMALS.map((id) => {
    const entry = plantById(id);
    return [id, entry.name, entry.place, entry.days, entry.regrow, entry.yield, entry.seed, entry.sell, entry.product];
  });
  assert.deepEqual(rows, [
    ["krowka", "Mlecz-krówka", "zagroda", 7, 2, 1, 400, 45, "Mleko"],
    ["kurka", "Kurkowy krzaczek", "zagroda", 5, 2, 2, 350, 20, "Jajko"],
    ["swinka", "Boczkowiec", "zagroda", 9, 4, 1, 600, 90, "Boczek"],
    ["owieczka", "Wełnianka-owieczka", "zagroda", 8, 3, 1, 500, 60, "Serek owczy"],
    ["kaczuszka", "Kaczeńczyk", "staw", 6, 2, 1, 450, 35, "Kacze jajo"],
  ]);
  for (const id of ANIMALS) {
    const entry = plantById(id);
    assert.ok(isAnimal(entry), id);
    assert.equal(entry.category, "zagroda");
    assert.equal(entry.noSurprise, true, `${id}: bez kozich odmian`);
    assert.equal(SURPRISES[id], undefined);
    assert.equal(entry.from, null);
    assert.deepEqual(entry.unlock, { pen: true });
  }
  // W Zagrodzie rosną tylko roślinki-zwierzątka, a żadna zwykła roślina nie jest „zagrodowa”.
  assert.deepEqual(
    PLANTS.filter((entry) => entry.place === "zagroda").map((entry) => entry.id),
    ["krowka", "kurka", "swinka", "owieczka"],
  );
  assert.deepEqual(
    PLANTS.filter(isAnimal).map((entry) => entry.id),
    ANIMALS,
  );
  // Walidator pilnuje zasad roślinek.
  const broken = { ...plantById("krowka"), noSurprise: false, regrow: null };
  assert.ok(validatePlants([broken]).length >= 2);
  assert.ok(validatePlants([{ ...plantById("marchew"), place: "zagroda" }]).some((error) => /Zagrodzie/.test(error)));
  // Przedmioty: sadzonka (klucz `nasiona:`), składnik pod własną nazwą, grupa „Do kuchni”; kłębek wełny.
  assert.equal(itemInfo("nasiona:krowka").name, "Sadzonka: Mlecz-krówka");
  assert.equal(itemInfo("plon:krowka").name, "Mleko");
  assert.equal(itemInfo("plon:kurka:3").name, "Jajko ★★★");
  assert.equal(itemInfo("plon:kaczuszka:2").name, "Kacze jajo ★★");
  assert.equal(bagGroup("plon:swinka"), "kuchnia");
  assert.equal(bagGroup("nasiona:owieczka"), "nasiona");
  assert.equal(bagGroup("plon:marchew"), "plony");
  assert.ok(isAnimalGoods("plon:owieczka:2") && isCrop("plon:owieczka:2"));
  assert.ok(!isAnimalGoods("plon:marchew") && !isAnimalGoods("nasiona:krowka"));
  assert.deepEqual(SPECIALS.welna, { name: "Kłębek wełny", sell: 35 });
  assert.equal(itemInfo("welna").name, "Kłębek wełny");
});

test("Z1 miejsce i ulepszenie: Zagroda pod gołym niebem bez motyki i szkodników; 3 poziomy w Stolarni (ukryte do Z2)", () => {
  assert.deepEqual(AREAS.zagroda, {
    name: "Zagroda",
    kind: "grid",
    accepts: ["zagroda"],
    seasonal: false,
    rain: true,
    sprinklers: false,
    pests: [],
    hoe: false,
    waterDays: 1,
    pen: true,
  });
  assert.deepEqual(PEN, { trough: 2, winter: 3, base: { silver: 0.1, gold: 0.02 }, pet: { silver: 0.2, gold: 0.08 } });
  assert.deepEqual(ZAGRODA_SIZES, [
    [0, 0],
    [2, 2],
    [4, 2],
    [6, 2],
  ]);
  assert.equal(GRID_SIZES.zagroda, ZAGRODA_SIZES);
  const upgrade = UPGRADES.zagroda;
  assert.equal(upgrade.shop, "stolarnia");
  assert.deepEqual(upgrade.requires, { dom: 2 });
  assert.equal(maxLevel("zagroda"), 3);
  assert.deepEqual(
    [1, 2, 3].map((level) => [costOf("zagroda", level).money, costOf("zagroda", level).anyCategory]),
    [
      [5000, { warzywo: 20 }],
      [14000, { kwiat: 20 }],
      [30000, { egzotyczna: 20 }],
    ],
  );
  // Etap Z2: Stolarnia pokazuje Zagrodę, gdy w domu jest Kuchnia (w Z1 ulepszenie było ukryte — `hidden`).
  const state = withPen(0);
  state.town.hearts = 100;
  assert.equal(upgrade.hidden, undefined);
  assert.equal(upgradeAvailable(state, "zagroda"), true);
  const offer = shopOffers(state, "stolarnia").find((item) => item.id === "zagroda");
  assert.deepEqual([offer.name, offer.level, offer.price], ["Zagroda z płotkiem (4 miejsca)", 1, 5000]);
  state.levels.dom = 1;
  assert.equal(upgradeAvailable(state, "zagroda"), false, "bez Kuchni — bez Zagrody");
  state.levels.dom = 2;
  // Siatka rośnie z poziomem, kafelki zostają na swoich miejscach (nic nie ginie).
  assert.deepEqual(state.areas.zagroda, { w: 0, h: 0, tiles: [] });
  state.levels.zagroda = 1;
  syncAreas(state);
  assert.deepEqual([state.areas.zagroda.w, state.areas.zagroda.h], [2, 2]);
  assert.ok(tilesOf(state.areas.zagroda).every((tile) => tile.t === "stol"));
  assert.equal(sow(state, "zagroda", 3, "krowka").ok, true);
  state.levels.zagroda = 3;
  syncAreas(state);
  assert.deepEqual([state.areas.zagroda.w, state.areas.zagroda.h], [6, 2]);
  assert.equal(tileAt(state, "zagroda", 6 + 1).plant, "krowka", "kafelek (1, 1) dalej z krówką");
  assert.equal(tilesOf(state.areas.zagroda).length, 12);
});

test("Z1 sadzonki u Klementyny „Do Zagrody” po zbudowaniu Zagrody (Kaczeńczyk — gdy stoi też akwarium)", () => {
  const none = defaultState("f-zagroda");
  for (const id of ANIMALS) assert.equal(unlockMet(none, plantById(id)), false, id);
  const noPond = withPen(1, { pond: false });
  assert.deepEqual(
    ANIMALS.map((id) => unlockMet(noPond, plantById(id))),
    [true, true, true, true, false],
  );
  const state = withPen(1);
  assert.equal(SEED_GROUPS.zagroda, "Do Zagrody");
  const pen = shopOffers(state, "kozy").filter((offer) => offer.group === "zagroda");
  assert.deepEqual(
    pen.map((offer) => [offer.key, offer.price]),
    [
      ["nasiona:krowka", 400],
      ["nasiona:kurka", 350],
      ["nasiona:swinka", 600],
      ["nasiona:owieczka", 500],
      ["nasiona:kaczuszka", 450],
    ],
  );
  // Grupa „Do Zagrody” na końcu nasion (za stawem), przed nawozami.
  const groups = [...new Set(shopOffers(state, "kozy").map((offer) => offer.group))];
  assert.ok(groups.indexOf("zagroda") > groups.indexOf("staw"));
  assert.ok(groups.indexOf("zagroda") < groups.indexOf("nawozy"));
  // Zamówienia z tablicy i hit dnia nie biorą roślin-zwierzątek (dzień po dniu przez cały rok).
  for (let day = 1; day <= 112; day += 1) {
    state.day = day;
    assert.ok(!isAnimal(plantById(pickHit(state))), `hit dnia ${day}`);
    assert.ok(!orderablePlants(state).some(isAnimal), `zamówienia ${day}`);
  }
});

test("Z1 siew: roślinki tylko w Zagrodzie (Kaczeńczyk w stawie), bez motyki, nigdy kozia odmiana", () => {
  const state = withPen(3);
  state.areas.pole.tiles[0].t = "grzadka";
  assert.equal(sow(state, "pole", 0, "krowka").reason, "nie-tu");
  assert.equal(sow(state, "szklarnia", 0, "kurka").reason, "nie-tu");
  assert.equal(sow(state, "zagroda", 0, "kaczuszka").reason, "nie-tu");
  assert.equal(sow(state, "zagroda", 0, "marchew").reason, "nie-tu");
  assert.equal(sow(state, "staw", 0, "kaczuszka").ok, true);
  // Bez przekopania, o każdej porze roku (w Zagrodzie pory roku nie obowiązują — zimą śpi, ale da się posadzić).
  state.day = WINTER;
  for (let index = 0; index < 4; index += 1) assert.equal(sow(state, "zagroda", index, ANIMALS[index]).ok, true);
  assert.deepEqual(
    tilesOf(state.areas.zagroda)
      .slice(0, 4)
      .map((tile) => tile.plant),
    ["krowka", "kurka", "swinka", "owieczka"],
  );
  // „Wykop”: sadzonka wraca do plecaka (klucz nasion), miejsce wolne.
  const before = state.bag["nasiona:krowka"];
  assert.equal(uproot(state, "zagroda", 0).ok, true);
  assert.equal(state.bag["nasiona:krowka"], before + 1);
  assert.equal(tileAt(state, "zagroda", 0).plant, undefined);
  // Nawóz nie jest potrzebny (roślinki wolą pogłaskanie).
  state.bag["nawoz:jakosc"] = 1;
  assert.equal(fertilize(state, "zagroda", 0, "jakosc").reason, "bez-nawozu");
  assert.ok(REASONS["bez-nawozu"]);
  // Nawet gdyby kozia odmiana była w SURPRISES, roślinka z `noSurprise` zawsze wyrasta sobą (200 siewów).
  const many = withPen(3);
  many.bag["nasiona:kurka"] = 300;
  for (let round = 0; round < 200; round += 1) {
    assert.equal(sow(many, "zagroda", 5, "kurka").ok, true);
    assert.equal(tileAt(many, "zagroda", 5).plant, "kurka");
    uproot(many, "zagroda", 5);
  }
});

test("Z1 wzrost i plon: składnik co kilka dni (regrow), roślinka zasypia po zbiorze, licznik Zagrody", () => {
  for (const id of ["krowka", "kurka", "swinka", "owieczka"]) {
    const state = withPen(1);
    const entry = plantById(id);
    const tile = grow(state, id);
    assert.equal(tile.age, entry.days, id);
    const result = harvest(state, "zagroda", 0);
    assert.equal(result.ok, true, id);
    assert.equal(result.plant, id);
    assert.ok(result.key.startsWith(`plon:${id}`));
    assert.ok(result.count >= entry.yield);
    assert.equal(state.stats.zagroda, result.count, `${id}: stats.zagroda`);
    assert.ok(state.stats.species.includes(id), "Zielnik");
    // Plon wraca po `regrow` dniach podlewania.
    assert.equal(tile.plant, id);
    assert.equal(tile.age, entry.days - entry.regrow);
    assert.equal(isReady(tile), false);
    for (let day = 0; day < entry.regrow; day += 1) {
      tile.wet = 1;
      night(state);
    }
    assert.equal(isReady(tile), true, `${id}: znów gotowa po ${entry.regrow} dniach`);
  }
  // Kaczeńczyk w akwarium-stawie — zawsze mokro, rośnie sam.
  const pond = withPen(1);
  const duck = grow(pond, "kaczuszka", { areaId: "staw" });
  assert.equal(duck.age, 6);
  assert.equal(harvest(pond, "staw", 0).key.split(":")[1], "kaczuszka");
  assert.equal(pond.stats.zagroda, 1);
});

test("Z1 zima: bez ciepłej wiaty roślinki śpią (nie rosną, nie więdną), z wiatą rosną; deszcz i korytko podlewają", () => {
  const state = withPen(2);
  state.day = WINTER;
  assert.equal(penAsleep(state, "zagroda"), true);
  assert.equal(penAsleep(state, "staw"), false, "Kaczeńczyk w szklarni nie śpi");
  sow(state, "zagroda", 0, "krowka");
  const tile = tileAt(state, "zagroda", 0);
  tile.wet = 1;
  const growth = growNight(state, createRng("zima"));
  assert.equal(tile.age, 0, "śpi");
  assert.equal(growth.slept, 1);
  assert.equal(tile.dry || 0, 0, "nie usycha");
  assert.equal(isSleeping(state, "zagroda", tile), true);
  const thirsty = thirstyCount(state);
  state.levels.zagroda = 3;
  assert.equal(thirstyCount(state), thirsty + 1, "obudzona prosi o wodę, śpiąca — nie");
  assert.equal(penAsleep(state, "zagroda"), false);
  assert.equal(isSleeping(state, "zagroda", tile), false);
  tile.wet = 1;
  growNight(state, createRng("wiata"));
  assert.equal(tile.age, 1, "z ciepłą wiatą rośnie zimą");
  // Korytko (od poziomu 2) podlewa co rano wszystkie roślinki; bez korytka — tylko deszcz.
  const trough = withPen(PEN.trough);
  sow(trough, "zagroda", 0, "kurka");
  trough.weather.today = "slonce";
  assert.ok(morningWater(trough) >= 1);
  assert.equal(tileAt(trough, "zagroda", 0).wet, 1);
  const fence = withPen(1);
  sow(fence, "zagroda", 0, "kurka");
  fence.weather.today = "slonce";
  morningWater(fence);
  assert.equal(tileAt(fence, "zagroda", 0).wet, undefined, "bez korytka trzeba podlać");
  assert.equal(water(fence, "zagroda", 0).ok, true);
  const rain = withPen(1);
  sow(rain, "zagroda", 0, "kurka");
  rain.weather.today = "deszcz";
  morningWater(rain);
  assert.equal(tileAt(rain, "zagroda", 0).wet, 1, "deszcz podlewa Zagrodę");
});

test("Z1 pogłaskanie: raz dziennie, „dłoń” w automatycznym narzędziu, jakość 10/2% → 30/10%, „Pogłaszcz wszystkie”", () => {
  const state = withPen(1);
  sow(state, "zagroda", 0, "krowka");
  sow(state, "pole", 0, "rzodkiewka");
  assert.equal(pet(state, "pole", 0).reason, "nic-tu-nie-ma", "pusta grządka");
  state.areas.pole.tiles[0].t = "grzadka";
  sow(state, "pole", 0, "rzodkiewka");
  assert.equal(pet(state, "pole", 0).reason, "nie-do-glaskania");
  // Automatyczne narzędzie: sucha → konewka, mokra niepogłaskana → dłoń, pogłaskana → nic.
  assert.equal(autoTool(state, "zagroda", 0), "konewka");
  water(state, "zagroda", 0);
  assert.equal(autoTool(state, "zagroda", 0), "dlon");
  const used = useTool(state, "dlon", "zagroda", 0);
  assert.equal(used.ok, true);
  assert.equal(used.results[0].type, "pet");
  assert.equal(tileAt(state, "zagroda", 0).pet, state.day);
  assert.equal(state.stats.petted, 1);
  assert.equal(pet(state, "zagroda", 0).reason, "juz-poglaskana");
  assert.equal(autoTool(state, "zagroda", 0), null);
  assert.ok(REASONS["juz-poglaskana"] && REASONS["nie-do-glaskania"]);
  // Jakość: bez głaskania (podlewana codziennie) 10% / 2%; głaskana codziennie — 30% / 10%; co drugi dzień — pomiędzy.
  const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≈ ${expected}`);
  const plain = grow(withPen(1), "krowka");
  close(qualityChances(withPen(1), "zagroda", plain).silver, 0.1);
  close(qualityChances(withPen(1), "zagroda", plain).gold, 0.02);
  const loved = grow(withPen(1), "krowka", { petEvery: 1 });
  assert.equal(loved.petDays, 7);
  assert.equal(loved.careDays, 7);
  close(qualityChances(withPen(1), "zagroda", loved).silver, 0.3);
  close(qualityChances(withPen(1), "zagroda", loved).gold, 0.1);
  const half = grow(withPen(1), "krowka", { petEvery: 2 });
  assert.equal(half.petDays, 4);
  close(qualityChances(withPen(1), "zagroda", half).silver, 0.1 + 0.2 * (4 / 7));
  // Bez podlewania co dzień (sucha noc) — tylko dodatek za głaskanie.
  close(qualityChances(withPen(1), "zagroda", { ...loved, dry: 1 }).silver, 0.2);
  // Zbiór liczy opiekę od nowa.
  const again = withPen(1);
  const tile = grow(again, "krowka", { petEvery: 1 });
  harvest(again, "zagroda", 0);
  assert.equal(tile.petDays, undefined);
  assert.equal(tile.careDays, undefined);
  // Śpiąca zimą roślinka nie liczy nocy opieki.
  const winter = withPen(1);
  winter.day = WINTER;
  sow(winter, "zagroda", 0, "kurka");
  pet(winter, "zagroda", 0);
  growNight(winter, createRng("z"));
  assert.equal(tileAt(winter, "zagroda", 0).careDays, undefined);
  // „Pogłaszcz wszystkie”: każda niepogłaskana roślinka w Zagrodzie (i Kaczeńczyk w stawie).
  const all = withPen(2);
  for (let index = 0; index < 4; index += 1) sow(all, "zagroda", index, ANIMALS[index]);
  sow(all, "staw", 0, "kaczuszka");
  assert.equal(unpetted(all).length, 5);
  assert.deepEqual(petAll(all, ["zagroda"]), { ok: true, count: 4, reason: undefined });
  assert.deepEqual(unpetted(all), [{ areaId: "staw", index: 0 }]);
  assert.equal(petAll(all).count, 1);
  assert.equal(petAll(all).ok, false);
  assert.equal(all.stats.petted, 5);
});

test("Z1 jakość w praktyce: pogłaskana krówka częściej daje mleko ★★ i ★★★; owieczka czasem kłębek wełny", () => {
  const harvestMany = (petEvery) => {
    const counts = [0, 0, 0, 0];
    for (let round = 0; round < 150; round += 1) {
      const state = withPen(1);
      state.seed = `f-jakosc-${round}`;
      grow(state, "krowka", { petEvery });
      counts[harvest(state, "zagroda", 0).quality] += 1;
    }
    return counts;
  };
  const plain = harvestMany(0);
  const loved = harvestMany(1);
  assert.ok(loved[2] + loved[3] > plain[2] + plain[3], `${loved} > ${plain}`);
  assert.ok(plain[1] > 100, "bez głaskania zwykle zwykłe mleko");
  let wool = 0;
  for (let round = 0; round < 200; round += 1) {
    const state = withPen(1);
    state.seed = `f-welna-${round}`;
    grow(state, "owieczka");
    const result = harvest(state, "zagroda", 0);
    if (result.bonus) {
      assert.equal(result.bonus, "welna");
      assert.equal(state.bag.welna, 1);
      wool += 1;
    }
  }
  assert.ok(wool > 40 && wool < 100, `kłębków: ${wool} na 200 (ok. 35%)`);
});

test("Z1 sprzedaż: tanio u Henia i w skrzynce (cena × jakość, bez hitu i wahań), nie w kwiaciarni ani w „Sprzedaj wszystkie”", () => {
  const state = withPen(1);
  state.levels.skrzynka = 1;
  for (let day = 1; day <= 6; day += 1) {
    state.day = day;
    assert.equal(sellPrice(state, "plon:krowka", "targ"), 45);
    assert.equal(sellPrice(state, "plon:krowka:2", "targ"), 56);
    assert.equal(sellPrice(state, "plon:krowka:3", "skrzynka"), 68);
    assert.equal(sellPrice(state, "plon:kurka", "targ"), 20);
  }
  state.market.hit = "krowka";
  state.weather.today = "tecza";
  assert.equal(sellPrice(state, "plon:krowka", "targ"), 45, "bez hitu dnia i tęczy");
  assert.equal(sellPrice(state, "plon:krowka", "kwiaciarnia"), 0);
  assert.equal(sellPrice(state, "nasiona:krowka", "targ"), 0);
  assert.equal(sellPrice(state, "welna", "targ"), 35);
  // „Sprzedaj wszystkie plony” (targ i skrzynka) zostawia składniki z Zagrody na gotowanie.
  state.weather.today = "slonce";
  state.market.hit = null;
  Object.assign(state.bag, { "plon:krowka": 3, "plon:kurka:2": 4, "plon:marchew": 2 });
  const sold = sellAll(state, "targ");
  assert.equal(sold.count, 2);
  assert.equal(state.bag["plon:krowka"], 3);
  assert.equal(state.bag["plon:kurka:2"], 4);
  assert.equal(state.bag["plon:marchew"], undefined);
  state.bag["plon:marchew"] = 2;
  assert.ok(boxCrops(state).includes("plon:krowka"), "pojedynczo do skrzynki można");
  const shipped = shipAllToBox(state);
  assert.equal(shipped.pieces, 2);
  assert.deepEqual(state.box, { "plon:marchew": 2 });
  assert.equal(state.bag["plon:krowka"], 3);
});

test("Z1 zapis: brak Zagrody → pusta siatka według poziomu, liczby pogłaskań w granicach, obca roślina wraca do plecaka", () => {
  const state = withPen(2);
  sow(state, "zagroda", 0, "krowka");
  pet(state, "zagroda", 0);
  const raw = JSON.parse(JSON.stringify(state));
  delete raw.areas.zagroda;
  const loaded = loadState(raw);
  assert.deepEqual([loaded.areas.zagroda.w, loaded.areas.zagroda.h], [4, 2]);
  assert.ok(tilesOf(loaded.areas.zagroda).every((tile) => tile.t === "stol" && !tile.plant));
  assert.equal(loaded.stats.zagroda, 0);
  assert.equal(loaded.stats.petted, 1);
  // Stary zapis bez liczników Zagrody.
  const old = JSON.parse(JSON.stringify(state));
  delete old.stats.zagroda;
  delete old.stats.petted;
  delete old.levels.zagroda;
  const fromOld = loadState(old);
  assert.equal(fromOld.levels.zagroda, 0);
  assert.equal(fromOld.stats.zagroda, 0);
  // Złe liczby w kafelku — w granicach (petDays ≤ careDays).
  const messy = JSON.parse(JSON.stringify(state));
  Object.assign(messy.areas.zagroda.tiles[0], { pet: -3, petDays: 9, careDays: 4.7 });
  const fixed = loadState(messy).areas.zagroda.tiles[0];
  assert.deepEqual([fixed.pet, fixed.petDays, fixed.careDays], [0, 4, 4]);
  // Zwykła roślina w Zagrodzie (zły zapis) wraca do plecaka jako nasiono; nieznana roślina z nowszej wersji zostaje.
  const wrong = JSON.parse(JSON.stringify(state));
  Object.assign(wrong.areas.zagroda.tiles[1], { plant: "marchew", age: 2 });
  Object.assign(wrong.areas.zagroda.tiles[2], { plant: "zlotaKurka", age: 1 });
  const seeds = wrong.bag["nasiona:marchew"] || 0;
  const back = loadState(wrong);
  assert.equal(back.areas.zagroda.tiles[1].plant, undefined);
  assert.equal(back.bag["nasiona:marchew"], seeds + 1);
  assert.equal(back.areas.zagroda.tiles[2].plant, "zlotaKurka");
  assert.equal(back.areas.zagroda.tiles[0].plant, "krowka");
});

test("Z2 Zagroda na mapie: miejsca w kolumnach 19–24 i rzędach 18–19, tabliczka zawsze, korytko od poziomu 2, drzewka obok", () => {
  assert.deepEqual(FARM.areas.zagroda, { x: 19, bottom: 19 });
  const sign = FARM.objects.find((object) => object.kind === "penSign");
  const trough = FARM.objects.find((object) => object.kind === "trough");
  assert.deepEqual([sign.x, sign.y, sign.requires], [18, 17, undefined]);
  assert.deepEqual([trough.x, trough.y, trough.w, trough.requires, trough.level], [19, 20, 2, "zagroda", 2]);
  for (const level of [0, 1, 2, 3]) {
    const state = withPen(level);
    const width = [0, 2, 4, 6][level];
    assert.equal(objectShown(sign, state.levels), true);
    assert.equal(objectShown(trough, state.levels), level >= 2, `korytko na poziomie ${level}`);
    // Każde miejsce Zagrody leży na mapie tam, gdzie siatka, i Sówka może na nim stanąć (jak na grządce).
    tilesOf(state.areas.zagroda).forEach((tile, index) => {
      const at = areaTileWorld(FARM, state, "zagroda", index);
      assert.deepEqual(at, { x: 19 + (index % width), y: 18 + Math.floor(index / width) });
      assert.deepEqual(spotAt(FARM, state, at.x, at.y), { kind: "area", areaId: "zagroda", index });
      assert.ok(walkable(FARM, state, at.x, at.y));
    });
    assert.equal(spotAt(FARM, state, 19 + width, 18).kind, "ground", "za siatką — trawa");
    // Korytko (poziom 2) — obiekt, na którym Sówka nie staje; tabliczka — stuknięcie z kafelka obok.
    assert.equal(spotAt(FARM, state, 20, 20).kind, level >= 2 ? "object" : "ground");
    assert.equal(objectAt(FARM, 18, 17, state.levels)?.kind, "penSign");
    const stand = standTile(FARM, state, 18, 17);
    assert.ok(walkable(FARM, state, stand.x, stand.y));
  }
  // Drzewka i inne obiekty z dala od Zagrody (płotek, wiata nad nią i korytko: kolumny 18–25, rzędy 16–20).
  const inPen = ([x, y]) => x >= 18 && x <= 25 && y >= 16 && y <= 21;
  assert.deepEqual(FARM.trees.filter(inPen), []);
  assert.equal(FARM.trees.length, 12, "trzy drzewka przesunięte, żadne nie zniknęło");
  for (const object of FARM.objects)
    if (!["penSign", "trough"].includes(object.kind)) assert.ok(!inPen([object.x, object.y]), object.id);
  assert.ok(!FARM.forageAt.some(inPen));
});

test("Z2 Stolarnia i teksty: oferta Zagrody, arkusz („Tu będzie zagroda”, stan roślinki), opis kafelka, Poranek, dźwięki", () => {
  const state = withPen(0);
  state.town.hearts = 100;
  const offer = shopOffers(state, "stolarnia").find((item) => item.id === "zagroda");
  assert.equal(offer.name, "Zagroda z płotkiem (4 miejsca)");
  const money = (value) => `${value} Dziupaków`;
  assert.equal(penCostText(offer.cost, money), "5000 Dziupaków + 20 dowolnych warzyw");
  // Arkusz Zagrody: stan roślinki (dni do składnika, pogłaskanie, szanse).
  const pen = withPen(1);
  sow(pen, "zagroda", 0, "krowka");
  let text = penTileText(pen, "zagroda", tileAt(pen, "zagroda", 0));
  assert.equal(text.status, "Mleko za 7 dni — podlej!");
  assert.equal(text.pet, "Czeka na pogłaskanie.");
  assert.equal(text.chances, "Szansa na ★★: 10% · ★★★: 2%");
  water(pen, "zagroda", 0);
  pet(pen, "zagroda", 0);
  text = penTileText(pen, "zagroda", tileAt(pen, "zagroda", 0));
  assert.equal(text.status, "Mleko za 7 dni.");
  assert.equal(text.pet, "Pogłaskana dziś.");
  Object.assign(tileAt(pen, "zagroda", 0), { age: 7, petDays: 7, careDays: 7 });
  text = penTileText(pen, "zagroda", tileAt(pen, "zagroda", 0));
  assert.equal(text.status, "Mleko gotowe do zbioru!");
  assert.equal(text.chances, "Szansa na ★★: 30% · ★★★: 10%");
  // Opis kafelka (motyka + stuknięcie): pogłaskanie i „daje składnik co N dni”.
  assert.match(tileInfo(pen, "zagroda", 0), /Pogłaskana dziś\./);
  tileAt(pen, "zagroda", 0).harvests = 2;
  assert.match(tileInfo(pen, "zagroda", 0), /daje składnik co 2 dni/);
  // Zima bez ciepłej wiaty — śpi.
  pen.day = WINTER;
  tileAt(pen, "zagroda", 0).age = 2;
  assert.equal(
    penTileText(pen, "zagroda", tileAt(pen, "zagroda", 0)).status,
    "Śpi — zimą rośnie tylko pod ciepłą wiatą.",
  );
  assert.match(tileInfo(pen, "zagroda", 0), /zimą rośnie tylko pod ciepłą wiatą/);
  // Poranek po zbudowaniu: „Gotowe: …” i gdzie kupić sadzonki.
  const lines = morningLines([{ type: "upgrade", id: "zagroda", level: 1 }]).map((line) => line.text);
  assert.ok(lines.includes("Gotowe: Zagroda z płotkiem (4 miejsca)."));
  assert.ok(lines.some((line) => line.includes("Do Zagrody")));
  assert.ok(
    !morningLines([{ type: "upgrade", id: "zagroda", level: 2 }]).some((line) => line.text.includes("Do Zagrody")),
  );
  // Głosy roślinek i pogłaskanie w dźwiękach Farmy (wczytywane od startu).
  for (const name of ["glaskanie", "muu", "koko", "chrumkanie", "bee", "kwa"])
    assert.ok(GAME_SOUNDS.includes(name), name);
});

test("Z3 katalog: 13 dań z Zagrody z dwoma bonusami — 8 w sklepach, 5 rodzinnych przepisów kózek, ikony", async () => {
  const pen = RECIPES.filter((entry) => entry.zagroda);
  assert.equal(pen.length, 13);
  assert.equal(RECIPE_GROUPS.zagroda, "Dania z Zagrody");
  for (const entry of pen) {
    assert.equal(entry.group, "zagroda", entry.id);
    assert.equal(entry.effects.length, 2, entry.id);
    // Każde danie ma choć jeden składnik z Zagrody.
    assert.ok(
      Object.keys(entry.items).some((selector) => ANIMALS.includes(selector.slice(5))),
      entry.id,
    );
  }
  assert.deepEqual(
    pen.filter((entry) => entry.from.shop).map((entry) => [entry.id, entry.from.shop, entry.from.price]),
    [
      ["nalesniki", "kozy", 600],
      ["pierogiZSerem", "kozy", 800],
      ["jajecznicaZBoczkiem", "stolarnia", 700],
      ["zapiekankaZSerem", "stolarnia", 900],
      ["budynWaniliowy", "gniazdko", 800],
      ["biszkoptKaczy", "gniazdko", 1000],
      ["kakaoNaDobranoc", "kwiaciarnia", 700],
      ["kanapkiGornika", "kuznia", 900],
    ],
  );
  assert.equal(FAMILY_FLOWERS, 4);
  assert.deepEqual(
    FAMILY_RECIPES.map((entry) => [entry.who, entry.id, entry.flowers]),
    [
      ["sprezynka", "skocznePlacuszki", 4],
      ["tarcza", "tarczowaTarta", 4],
      ["magnes", "magnesoweMuffinki", 4],
      ["turbo", "turboKoktajl", 4],
      ["podwajaczka", "podwojnyOmlet", 4],
    ],
  );
  assert.deepEqual(recipeById("nalesniki").effects, ["hp", "speed"]);
  assert.deepEqual(
    pen.filter((entry) => entry.oven).map((entry) => entry.id),
    ["zapiekankaZSerem", "biszkoptKaczy", "tarczowaTarta", "magnesoweMuffinki"],
  );
  // Książka kucharska: skąd wziąć przepis z Zagrody.
  const { recipeSource } = await import("../../SowiaFarma/ui/kitchen.js");
  const farm = withPen(0);
  assert.equal(
    recipeSource(recipeById("nalesniki"), farm),
    "Klementyna (Kozi Sklepik) · 600 Dziupaków · gdy stoi Zagroda",
  );
  farm.levels.zagroda = 1;
  assert.equal(recipeSource(recipeById("nalesniki"), farm), "Klementyna (Kozi Sklepik) · 600 Dziupaków");
  assert.equal(
    recipeSource(recipeById("skocznePlacuszki")),
    "Rodzinny przepis Sprężynki — list za 4 kwiatki przyjaźni, gdy stoi Zagroda",
  );
});

test("Z3 przepisy w sklepie dopiero przy Zagrodzie; naleśniki z mlekiem i jajkami — dwa bonusy w Koszyku", () => {
  const state = withPen(0);
  state.money = 5000;
  assert.ok(!recipeOffers(state, "kozy").some((offer) => offer.id === "nalesniki"));
  assert.equal(buyRecipe(state, "kozy", "nalesniki").reason, "zablokowane");
  state.levels.zagroda = 1;
  assert.deepEqual(
    recipeOffers(state, "kozy")
      .filter((offer) => recipeById(offer.id).zagroda)
      .map((offer) => offer.id),
    ["nalesniki", "pierogiZSerem"],
  );
  assert.deepEqual(buyRecipe(state, "kozy", "nalesniki"), { ok: true, id: "nalesniki", price: 600 });
  // Gotowanie: mleko ★★★, 2 jajka ★★ → (3 + 2 + 2) / 3 = 2,33 → ★★ (mąka się nie liczy).
  state.bag = { "plon:krowka:3": 1, "plon:kurka:2": 2, "kuchnia:maka": 1 };
  const result = cook(state, "nalesniki");
  assert.equal(result.ok, true);
  assert.equal(state.bag[dishKey("nalesniki", 2)], 1);
  const boosts = mealBoosts(dishKey("nalesniki", 2));
  assert.equal(boosts.hp, 1);
  assert.equal(boosts.speed, 0.1);
  assert.equal(boosts.damage, 0);
});

test("Z3 rodzinne przepisy kózek: list za 4 kwiatki, gdy stoi Zagroda — także z zaległością, raz", () => {
  const state = withPen(0);
  state.kitchen.recipes = [];
  befriend(state, "sprezynka", 4 * PETALS_PER_FLOWER);
  befriend(state, "turbo", 3 * PETALS_PER_FLOWER);
  // Nagroda za 4 kwiatki (nawóz) przyszła już wcześniej — rodzinny przepis to osobny list.
  state.friends.sprezynka.got = ["sprezynka:2", "sprezynka:4"];
  assert.ok(!rewardsDue(state).some((due) => due.who === "sprezynka"));
  assert.deepEqual(familyRecipes(state), [], "bez Zagrody — czeka");
  state.levels.dom = 1;
  state.levels.zagroda = 1;
  assert.deepEqual(familyRecipes(state), [], "bez Kuchni — czeka");
  state.levels.dom = 2;
  assert.deepEqual(familyRecipes(state), [{ type: "familyRecipe", id: "skocznePlacuszki", who: "sprezynka" }]);
  assert.ok(knowsRecipe(state, "skocznePlacuszki"));
  assert.ok(!knowsRecipe(state, "turboKoktajl"), "Turbo ma 3 kwiatki");
  assert.deepEqual(familyRecipes(state), [], "raz");
  // Spadek przyjaźni nie zabiera przepisu; liczy się najlepszy wynik.
  befriend(state, "turbo", PETALS_PER_FLOWER);
  state.friends.turbo.petals -= 2;
  assert.deepEqual(
    familyRecipes(state).map((event) => event.id),
    ["turboKoktajl"],
  );
  // Rano po nocy, w której Bartek skończył Zagrodę: list w Poranku (karta bez listka).
  const fresh = withPen(0);
  fresh.kitchen.recipes = [];
  befriend(fresh, "podwajaczka", 5 * PETALS_PER_FLOWER);
  fresh.friends.podwajaczka.got = ["podwajaczka:2", "podwajaczka:4"];
  fresh.pending = [{ id: "zagroda", level: 1 }];
  const { state: next, events } = advanceDay(fresh);
  assert.equal(next.levels.zagroda, 1);
  const event = events.find((item) => item.type === "familyRecipe");
  assert.deepEqual(event, { type: "familyRecipe", id: "podwojnyOmlet", who: "podwajaczka" });
  assert.ok(knowsRecipe(next, "podwojnyOmlet"));
  const [card] = friendLetterCards([event]);
  assert.equal(card.title, "List od Podwajaczki");
  assert.equal(card.sign, "— Podwajaczka");
  assert.equal(card.gift, "W kopercie: rodzinny przepis — Podwójny omlet (już w Książce kucharskiej).");
  assert.match(card.gain, /ulubione danie Podwajaczki/);
  assert.equal(card.leaf, "");
  assert.match(card.text, /omlet/i);
});

test("Z3 ulubione: składniki z Zagrody u mieszkańców, dania kózek, kłębek wełny w prezencie", () => {
  assert.equal(reactionOf("ola", "plon:krowka:2"), "loved");
  assert.equal(reactionOf("bartek", "plon:kurka"), "loved");
  assert.equal(reactionOf("bartek", "grzyb:kurka"), "neutral", "grzyb kurka to nie jajko");
  assert.equal(reactionOf("bogna", "plon:swinka"), "loved");
  assert.equal(reactionOf("klementyna", "plon:owieczka:3"), "loved");
  assert.equal(reactionOf("henio", "plon:kaczuszka"), "loved");
  for (const family of FAMILY_RECIPES) {
    assert.equal(reactionOf(family.who, dishKey(family.id, 3)), "loved", family.who);
    assert.ok(FRIENDS[family.who].loved.includes(`danie:${family.id}`));
  }
  // Dania z Zagrody u innych — lubiane (każde danie), składniki z Zagrody — zwykłe.
  assert.equal(reactionOf("pola", "danie:nalesniki"), "liked");
  assert.equal(reactionOf("pola", "plon:krowka"), "neutral");
  assert.equal(reactionOf("sprezynka", "plon:krowka"), "neutral", "składnik z Zagrody to nie warzywo");
  // Kłębek wełny: można dać w prezencie, Ola lubi.
  assert.equal(giftable("welna"), true);
  assert.equal(reactionOf("ola", "welna"), "liked");
  assert.equal(giftPetals("ola", "welna"), 2);
  assert.equal(giftPetals("ola", "plon:krowka:3"), 4, "ulubione ★★★ — +3 i +1 za jakość");
});

test("Z4 liczniki: jajka (kurka i kaczuszka), podsumowanie farmy — składniki, pogłaskania, różne roślinki", () => {
  assert.deepEqual([...EGG_LAYERS], ["kurka", "kaczuszka"]);
  const state = withPen(1);
  const fresh = summaryOf(state);
  assert.deepEqual([fresh.pen, fresh.petted, fresh.eggs, fresh.penSpecies], [0, 0, 0, 0]);
  grow(state, "kurka", { petEvery: 1 });
  const eggs = harvest(state, "zagroda", 0);
  assert.equal(state.stats.eggs, eggs.count, "jajka z kurki");
  assert.ok(state.stats.petted > 0);
  assert.ok(uproot(state, "zagroda", 0).ok);
  grow(state, "krowka");
  const milk = harvest(state, "zagroda", 0);
  assert.equal(state.stats.eggs, eggs.count, "mleko to nie jajka");
  grow(state, "kaczuszka", { areaId: "staw" });
  const duck = harvest(state, "staw", 0);
  assert.equal(state.stats.eggs, eggs.count + duck.count, "kacze jajo też");
  const summary = summaryOf(state);
  assert.equal(summary.pen, eggs.count + milk.count + duck.count);
  assert.equal(summary.petted, state.stats.petted);
  assert.equal(summary.eggs, state.stats.eggs);
  assert.equal(summary.penSpecies, 3, "kurka, krówka, kaczuszka — warzywa się nie liczą");
  state.stats.species.push("marchew");
  assert.equal(summaryOf(state).penSpecies, 3);
  // Stary zapis bez licznika jajek — zero (nic nie ginie, pozostałe liczniki zostają).
  const old = JSON.parse(JSON.stringify(state));
  delete old.stats.eggs;
  const loaded = loadState(old);
  assert.equal(loaded.stats.eggs, 0);
  assert.equal(loaded.stats.zagroda, state.stats.zagroda);
  assert.equal(loadState({ ...old, stats: { ...old.stats, eggs: -3 } }).stats.eggs, 0);
});

test("Z4 Sowia Akademia: zadanie „Pogłaszcz 3 roślinki”, Zagroda w komplecie i Sto jajek (ikonki SVG)", () => {
  const task = TASK_POOL.find((entry) => entry.id === "farma-pet");
  assert.deepEqual(
    [task.game, task.metric, task.type, task.target, task.label],
    ["farma", "farmaPetted", "delta", 3, "Pogłaszcz 3 roślinki w Zagrodzie Sowiej Farmy"],
  );
  const calls = academyCalls(EVENTS.IDLE, { gameId: "farma", days: 90, penSpecies: 4, eggs: 37, gains: { petted: 2 } });
  const by = Object.fromEntries(calls.map(([, metric, value, mode]) => [metric, [value, mode]]));
  assert.deepEqual(by.farmaPetted, [2, "add"]);
  assert.deepEqual(by.farmaPenSpecies, [4, "max"]);
  assert.deepEqual(by.farmaEggs, [37, "max"]);
  const old = academyCalls(EVENTS.IDLE, { gameId: "farma", days: 1, gains: {} });
  assert.ok(
    !old.some(([, metric]) => ["farmaPetted", "farmaPenSpecies", "farmaEggs"].includes(metric)),
    "stary zapis — bez Zagrody",
  );
  const byId = Object.fromEntries(ACHIEVEMENTS.map((entry) => [entry.id, entry]));
  assert.deepEqual(byId["zagroda-w-komplecie"].goals, [["farmaPenSpecies", 5]]);
  assert.deepEqual(byId["sto-jajek"].goals, [["farmaEggs", 100]]);
  assert.equal(ANIMALS.length, 5, "pięć roślinek — osiągnięcie da się zdobyć");
  assert.deepEqual([byId["zagroda-w-komplecie"].label, byId["sto-jajek"].label], ["Zagroda w komplecie", "Sto jajek"]);
  for (const id of ["zagroda-w-komplecie", "sto-jajek"]) {
    const { icon, text } = byId[id];
    assert.equal(icon, ACHIEVEMENT_ICONS[id]);
    assert.ok(ACHIEVEMENT_ICON_IDS.includes(id));
    assert.match(icon, /^<svg class="menu-achievement-icon" viewBox="0 0 32 32"/, id);
    assert.ok(icon.includes("#3b2f4a") && icon.includes('fill="#fff"'), `${id}: kontur i błysk`);
    assert.ok(!EMOJI.test(icon + text) && !/NaN|undefined/.test(icon), id);
    assert.ok(!/kalafior|kozi[ae]? odmian/i.test(text), `${id}: bez kozich odmian`);
  }
  assert.notEqual(byId["zagroda-w-komplecie"].icon, byId["sto-jajek"].icon);
  const academy = createAcademyState({ now: () => Date.UTC(2026, 11, 14, 12), notify: () => {} });
  academy.record("farma", "farmaPenSpecies", 4);
  academy.record("farma", "farmaEggs", 99);
  assert.equal(academy.state().achievements["zagroda-w-komplecie"], undefined);
  assert.equal(academy.state().achievements["sto-jajek"], undefined);
  academy.record("farma", "farmaPenSpecies", 5);
  academy.record("farma", "farmaEggs", 100);
  assert.ok(academy.state().achievements["zagroda-w-komplecie"]);
  assert.ok(academy.state().achievements["sto-jajek"]);
});

test("Z4 Rekordy i „Jak grać?”: wiersze Zagrody, 13. karta Farmy „Zagroda” (bez emoji i kozich odmian)", () => {
  const owlTab = readFileSync(new URL("../../shared/menu/owl-tab.js", import.meta.url), "utf8");
  assert.match(owlTab, /\["pen", "Składniki z Zagrody"\]/);
  assert.match(owlTab, /\["petted", "Pogłaskane roślinki"\]/);
  // Od PR7 po niej jest jeszcze 14. karta — „Pralnia pod Bąbelkiem”, od L6 — 15. „Las za farmą”.
  const card = guideFor("farma").cards.at(-4);
  assert.deepEqual([card.id, card.title, card.gesture], ["zagroda", "Zagroda", "tap"]);
  for (const word of ["Stolarni", "Klementyny", "pogłaszcz", "korytko", "wiata", "Heniowi"]) {
    assert.ok(card.text.toLowerCase().includes(word.toLowerCase()), word);
  }
  assert.match(card.tip, /4 kwiatkach przyjaźni/);
  assert.ok(!EMOJI.test(card.text + card.tip));
  assert.ok(!/kalafior|kozie odmiany|kozia/i.test(card.text + card.tip));
});

test("symulator z Zagrodą (Z4): buduje ją po Kuchni, sadzi, głaszcze i gotuje z niej; bez długów i bez „pułapki”", () => {
  // Kolejka: pierwszy poziom zaraz po Kuchni (drugi „dom”), dwa kolejne na końcu.
  const kitchenAt = PRIORITY.indexOf("dom", PRIORITY.indexOf("dom") + 1);
  assert.equal(PEN_PRIORITY[kitchenAt + 1], "zagroda");
  assert.deepEqual(PEN_PRIORITY.slice(-2), ["zagroda", "zagroda"]);
  assert.deepEqual(
    PEN_PRIORITY.filter((id) => id !== "zagroda"),
    [...PRIORITY],
  );
  assert.deepEqual([...PEN_ORDER], ["kurka", "krowka", "owieczka", "swinka"]);
  const kitchen = simulate(defaultState("f-sym01"), 200, { kitchen: true });
  const result = simulate(defaultState("f-sym01"), 200, { pen: true });
  assert.equal(result.days.length, 200);
  assert.ok(result.minMoney >= 0);
  assert.equal(result.stuckDays, 0);
  // Do Kuchni gra tak samo jak symulator z samą kuchnią.
  for (let index = 0; index < 30; index += 1) assert.equal(result.days[index].earned, kitchen.days[index].earned);
  const built = result.milestones.zagroda;
  assert.ok(built > 30 && built < 120, `Zagroda w dniu ${built}`);
  // `milestones` — dzień, którego rano Zagroda już stoi; `days[]` — poziom po nocy kolejnych dni.
  assert.equal(result.days[built - 3].level, 0);
  assert.equal(result.days[built - 2].level, 1);
  assert.ok(result.state.levels.zagroda >= 2, "drugi poziom w 200 dni");
  assert.ok(result.state.stats.zagroda > 50, "składniki z Zagrody");
  assert.ok(result.state.stats.petted > 100, "głaskanie co dzień");
  assert.ok(result.state.stats.eggs > 20, "jajka");
  const penCooked = result.days.reduce((sum, entry) => sum + entry.kitchen.penCooked, 0);
  assert.ok(penCooked > 0, "dania z Zagrody");
  assert.ok(result.days.some((entry) => entry.kitchen.penDishes > 0));
  const spent = result.days.reduce((sum, entry) => sum + entry.kitchen.penSpent, 0);
  assert.ok(spent >= 5000, "Zagroda i sadzonki kosztują");
  assert.ok(
    tilesOf(result.state.areas.zagroda).every((tile) => tile.plant),
    "każde miejsce obsadzone",
  );
  // Pole nie stoi puste przez zapchany plecak (składniki i wełna idą do skrzyni) — zarobek do końca.
  assert.ok(result.days.slice(-20).reduce((sum, entry) => sum + entry.earned, 0) > 20 * 1500);
  assert.equal(result.state.journal, undefined);
});
