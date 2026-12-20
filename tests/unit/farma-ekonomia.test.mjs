// Sowia Farma — ekonomia, zapis i gracz-symulator (Analiza 8, rozdz. 8.4, 11, 13, 14, 15 i 17.1): ceny z wahaniem
// i hitem dnia, sprzedaż (targ, kwiaciarnia, skrzynka), sklepy otwierane Rangą Miasteczka, zakupy, zamówienia z tablicy,
// odblokowanie nasion sprzedażą, płacenie „dowolnymi warzywami”; stan domyślny, normalizacja zapisu (nieznane pola
// zostają), podsumowanie do profilu, wybór nowszego zapisu, bramka zapisu (gra spoza GAME_IDS); symulator 120 dni —
// kamienie milowe i brak „pułapki” bez pieniędzy.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { COZY_THRESHOLDS, PRICES, RANK_HEARTS, SAVE_VERSION } from "../../SowiaFarma/config.js";
import { simulate } from "../../SowiaFarma/sim/bot.js";
import { grantPremiumSeeds, harvest, hoe, sow, uproot, water } from "../../SowiaFarma/sim/actions.js";
import { tileAt, tilesOf } from "../../SowiaFarma/sim/areas.js";
import { createRng } from "../../shared/engine/rng.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import {
  buy,
  canPay,
  coziness,
  cozyLevel,
  cozyProgress,
  dailyFactor,
  deliverOrder,
  makeOrder,
  orderUpgrade,
  pickHit,
  rank,
  rankOf,
  refreshUnlocks,
  SEED_GROUPS,
  sell,
  sellAll,
  sellPrice,
  setDecor,
  shopOffers,
  shopOpen,
  upgradeName,
} from "../../SowiaFarma/sim/economy.js";
import { defaultState, loadState, newerOf, summaryOf } from "../../SowiaFarma/state.js";
import { DECOR } from "../../SowiaFarma/data/items.js";
import { plantById } from "../../SowiaFarma/data/plants.js";
import { cozyLine, shownPlant, tileInfo } from "../../SowiaFarma/ui/texts.js";

const require = createRequire(import.meta.url);
// Świeży stan Farmy z ustalonym ziarnem.
const fresh = () => defaultState("f-eko01");

test("ceny: wahanie dnia ±10%, hit dnia +50% w porcie, jakość, tęcza, kwiaciarnia; nasion nikt nie kupuje", () => {
  const state = fresh();
  for (let day = 1; day < 40; day += 1) {
    const factor = dailyFactor(state.seed, day, "marchew");
    assert.ok(factor >= 1 - PRICES.swing && factor <= 1 + PRICES.swing);
  }
  state.market.hit = null;
  const base = sellPrice(state, "plon:marchew");
  state.market.hit = "marchew";
  assert.ok(sellPrice(state, "plon:marchew") > base * 1.4);
  state.market.hit = null;
  assert.ok(sellPrice(state, "plon:marchew:3") > sellPrice(state, "plon:marchew:2"));
  assert.ok(sellPrice(state, "plon:marchew:2") > base);
  assert.equal(sellPrice(state, "plon:marchew", "skrzynka"), base, "skrzynka — bez hitu dnia");
  assert.equal(sellPrice(state, "nasiona:marchew"), 0);
  assert.equal(sellPrice(state, "plon:marchew", "kwiaciarnia"), 0, "kwiaciarnia kupuje tylko kwiaty i sadzonki");
  assert.ok(sellPrice(state, "plon:tulipan", "kwiaciarnia") > sellPrice(state, "plon:tulipan", "targ"));
  assert.ok(sellPrice(state, "sadzonka:monstera", "kwiaciarnia") > 0);
  assert.equal(sellPrice(state, "sadzonka:monstera", "targ"), 0);
  state.weather.today = "tecza";
  assert.ok(sellPrice(state, "plon:marchew") > base);
});

test("sprzedaż: pojedyncza i „Sprzedaj wszystkie plony” (piórka i trufle zostają), odblokowanie nasion sprzedażą", () => {
  const state = fresh();
  state.bag = { "plon:rzodkiewka": 15, "plon:marchew:2": 5, piorko: 3, trufla: 1, "nasiona:marchew": 2 };
  const money = state.money;
  assert.equal(sell(state, "plon:rzodkiewka", 5).count, 5);
  const all = sellAll(state);
  assert.equal(all.count, 15);
  assert.ok(state.money > money);
  assert.deepEqual(Object.keys(state.bag).sort(), ["nasiona:marchew", "piorko", "trufla"]);
  assert.equal(state.stats.soldTotal, 20);
  assert.ok(state.town.unlocked.includes("groszek"), "groszek po 20 sprzedanych plonach");
  assert.ok(!state.town.unlocked.includes("truskawka"), "truskawka dopiero po 60");
  assert.equal(sell(state, "plon:rzodkiewka", 1).reason, "brak-przedmiotu");
});

test("sklepy: Kozi Sklepik ma nasiona tej pory roku, Kwiaciarnia od Rangi 2, Gniazdko od Rangi 1; zakupy", () => {
  const state = fresh();
  const seeds = shopOffers(state, "kozy")
    .filter((offer) => offer.key.startsWith("nasiona:"))
    .map((offer) => offer.plant);
  // Analiza 12, R3: nasiona w grupach — najpierw pole, potem ogród — w kolejności katalogu (nowe obok dawnych).
  assert.deepEqual(seeds, ["rzodkiewka", "salata", "marchew", "ziemniak", "szpinak", "cebula", "tulipan", "krokus"]);
  assert.deepEqual([...new Set(shopOffers(state, "kozy").map((offer) => offer.group))], ["pole", "ogrod", "nawozy"]);
  assert.deepEqual(Object.values(SEED_GROUPS), [
    "Na pole",
    "Do ogrodu",
    "Do szklarni",
    "Do palmiarni",
    "Do stawu",
    "Do Zagrody",
  ]);
  assert.equal(shopOpen(state, "kwiaciarnia"), false);
  assert.deepEqual(shopOffers(state, "kwiaciarnia"), []);
  assert.equal(shopOpen(state, "gniazdko"), false);
  state.town.hearts = RANK_HEARTS[2];
  assert.equal(rank(state), 2);
  refreshUnlocks(state);
  assert.ok(shopOffers(state, "kwiaciarnia").some((offer) => offer.key === "sadzonka:pilea"));
  assert.ok(
    shopOffers(state, "kozy").some((offer) => offer.key === "nawoz:zloty"),
    "Złoty nawóz od Rangi 2",
  );
  assert.ok(!shopOffers(state, "kozy").some((offer) => offer.key === "nawoz:wypluffkowy"), "nie za Dziupaki");
  state.money = 100;
  assert.equal(buy(state, "kozy", "nasiona:marchew", 3).ok, true);
  assert.equal(state.money, 40);
  assert.equal(buy(state, "kozy", "nasiona:marchew", 3).reason, "za-malo-dziupakow");
  assert.equal(buy(state, "kozy", "nasiona:pomidor", 1).reason, "zablokowane", "pomidor latem");
  // Przytulne Gniazdko: gałąź do spania zamiast łóżka.
  state.money = 1000;
  assert.equal(buy(state, "gniazdko", "spanie:galaz").ok, true);
  assert.equal(state.decor.spanie, "spanie:galaz");
  assert.equal(buy(state, "gniazdko", "spanie:galaz").reason, "juz-jest");
  assert.equal(setDecor(state, "spanie:lozko").ok, true);
  assert.equal(setDecor(state, "spanie:hamak").reason, "brak-przedmiotu");
  assert.ok(coziness(state) >= 1);
  // Warsztat i Stolarnia: ulepszenia z nazwami poziomów.
  assert.equal(upgradeName("konewka", 1), "Miedziana konewka");
  assert.equal(upgradeName("pole", 1), "Pole 6 × 4 (24)");
  assert.equal(upgradeName("szklarnia", 1), "Naprawa szklarni (8 miejsc)");
  assert.equal(upgradeName("dom", 1), "Duży pokój");
  assert.ok(shopOffers(state, "warsztat").some((offer) => offer.key === "strach:2"));
});

test("Przytulność domu: rośliny w doniczkach i wszystkie ozdoby domu (też pozytywka, słoiki, globus), licznik w Gniazdku", () => {
  const state = fresh();
  for (const slot of Object.keys(state.decor)) state.decor[slot] = null;
  for (const tile of tilesOf(state.areas.dom)) tile.plant = null;
  assert.equal(coziness(state), 0);
  assert.deepEqual(cozyProgress(state), { points: 0, level: 0, max: 4, from: 0, next: 10 });
  assert.equal(cozyLine(cozyProgress(state)), "Przytulność domu: 0 punktów · poziom 0 z 4 (następny od 10)");
  // Ozdoby spoza czterech dawnych miejsc też się liczą (wcześniej pozytywka, słoiki i globus nic nie dawały).
  state.decor.spanie = "spanie:chmurka";
  state.decor.pozytywka = "pozytywka:sowka";
  state.decor.sloiki = "sloiki:miod";
  state.decor.globus = "globus:swiat";
  const decorPoints = ["spanie:chmurka", "pozytywka:sowka", "sloiki:miod", "globus:swiat"].reduce(
    (sum, key) => sum + DECOR[key].cozy,
    0,
  );
  assert.equal(coziness(state), decorPoints);
  assert.equal(DECOR["pozytywka:sowka"].cozy, 3, "README: Pozytywka +3 Przytulności");
  // Ozdoby farmy nie dodają Przytulności domu.
  state.decor.dach = "dach:niebieski";
  assert.equal(coziness(state), decorPoints);
  // Roślina w doniczce: 1 punkt na start, do 5 w pełni.
  const pot = tilesOf(state.areas.dom)[0];
  pot.plant = "pilea";
  pot.age = 0;
  assert.equal(coziness(state), decorPoints + 1);
  pot.age = plantById("pilea").days;
  assert.equal(coziness(state), decorPoints + 5);
  const progress = cozyProgress(state);
  assert.equal(progress.level, COZY_THRESHOLDS.filter((need) => progress.points >= need).length);
  assert.equal(progress.level, cozyLevel(state));
  assert.equal(
    cozyLine({ points: 1, level: 0, max: 4, next: 10 }),
    "Przytulność domu: 1 punkt · poziom 0 z 4 (następny od 10)",
  );
  assert.equal(
    cozyLine({ points: 72, level: 4, max: 4, next: null }),
    "Przytulność domu: 72 punkty · poziom 4 z 4 — przytulniej się nie da!",
  );
});

test("płacenie plonami: „15 dowolnych warzyw” na naprawę szklarni, najpierw zwykłe; brak — powód", () => {
  const state = fresh();
  state.money = 1000;
  state.bag = { "plon:marchew": 10, "plon:rzodkiewka:2": 4 };
  assert.deepEqual(canPay(state, { money: 300, anyCategory: { warzywo: 15 } }).missing, ["kategoria:warzywo"]);
  assert.equal(orderUpgrade(state, "szklarnia").reason, "brak-plonow");
  state.bag["plon:tulipan"] = 10;
  assert.equal(orderUpgrade(state, "szklarnia").reason, "brak-plonow", "tulipany to nie warzywa");
  state.bag["plon:ziemniak:3"] = 3;
  assert.equal(orderUpgrade(state, "szklarnia").ok, true);
  assert.equal(state.bag["plon:ziemniak:3"], 2, "złote zostają na końcu");
  assert.equal(state.bag["plon:tulipan"], 10);
  const next = advanceDay(state).state;
  assert.equal(next.levels.szklarnia, 1);
  assert.equal(next.areas.szklarnia.tiles.length, 8);
  assert.ok(next.town.unlocked.includes("ananas"), "rośliny szklarniowe po naprawie");
});

test("zamówienia z tablicy: 2 na start, realizacja → Dziupaki i serduszka, Ranga Miasteczka 0–5", () => {
  const state = fresh();
  assert.equal(state.town.orders.length, 2);
  const order = state.town.orders[0];
  assert.match(order.item, /^plon:/);
  assert.ok(order.count >= 3 && order.reward > 0);
  assert.equal(deliverOrder(state, order.id).reason, "brak-plonow");
  state.bag[`${order.item}:2`] = order.count;
  const money = state.money;
  const result = deliverOrder(state, order.id);
  assert.equal(result.ok, true);
  assert.equal(state.money, money + order.reward);
  assert.equal(state.town.hearts, order.hearts);
  assert.equal(state.town.orders.length, 1);
  assert.equal(advanceDay(state).state.town.orders.length, 2, "rano tablica się uzupełnia");
  assert.deepEqual([0, 2, 3, 8, 15, 25, 40, 99].map(rankOf), [0, 0, 1, 2, 3, 4, 5, 5]);
});

test("stan domyślny: dzień 1, 50 Dziupaków, 15 nasion rzodkiewki, Monstera wujka, list nr 1; podsumowanie", () => {
  const state = fresh();
  assert.equal(state.version, SAVE_VERSION);
  assert.equal(state.day, 1);
  assert.equal(state.money, 50);
  assert.equal(state.bag["nasiona:rzodkiewka"], 15);
  assert.equal(state.areas.pole.tiles.length, 16);
  assert.equal(state.areas.ogrod.tiles.length, 8);
  assert.equal(state.areas.szklarnia.tiles.length, 0, "szklarnia w ruinie");
  assert.deepEqual(
    state.areas.dom.slots.map((slot) => slot.id),
    ["parapet-1", "parapet-2", "parapet-3"],
  );
  assert.equal(state.areas.dom.slots[0].plant, "monstera");
  assert.ok(state.report.events.some((event) => event.type === "letter" && event.id === "list-1"));
  assert.equal(state.features.combat, false);
  assert.equal(state.adventure, null);
  const summary = summaryOf(state);
  assert.equal(summary.day, 1);
  assert.equal(summary.season, "wiosna");
  assert.deepEqual(summary.homePlants, ["monstera"]);
  // Ta sama farma z tym samym ziarnem.
  assert.deepEqual(defaultState("f-eko01"), state);
});

test("wczytanie: normalizacja liczb, nieznane pola i rośliny z nowszej wersji zostają, walka zawsze wyłączona", () => {
  const state = fresh();
  Object.assign(tileAt(state, "pole", 0), { t: "grzadka", plant: "kosmicznaMarchew", age: 2 });
  const raw = JSON.parse(JSON.stringify(state));
  raw.money = -5;
  raw.day = "7";
  raw.levels.konewka = 99;
  raw.bag["plon:marchew"] = "3";
  raw.bag["plon:zle"] = -2;
  raw.nowePoleZPrzyszlosci = { a: 1 };
  raw.features.combat = true;
  raw.pests.pigeons.push({ areaId: "pole" });
  delete raw.stats;
  const loaded = loadState(JSON.stringify(raw));
  assert.equal(loaded.money, 0);
  assert.equal(loaded.day, 7);
  assert.equal(loaded.levels.konewka, 4);
  assert.equal(loaded.bag["plon:marchew"], 3);
  assert.equal(loaded.bag["plon:zle"], undefined);
  assert.deepEqual(loaded.nowePoleZPrzyszlosci, { a: 1 });
  assert.equal(loaded.features.combat, false);
  assert.equal(loaded.pests.pigeons.length, 0);
  assert.equal(loaded.stats.harvested, 0);
  assert.equal(tileAt(loaded, "pole", 0).plant, "kosmicznaMarchew", "nieznana roślina zostaje na grządce");
  // Noc z nieznaną rośliną nie psuje się (roślina czeka).
  assert.equal(advanceDay(loaded).state.areas.pole.tiles[0].plant, "kosmicznaMarchew");
  // Pole większe w zapisie (poziom 1) → siatka 6 × 4, stare kafelki na swoich miejscach.
  raw.levels.pole = 1;
  const bigger = loadState(raw);
  assert.equal(bigger.areas.pole.w, 6);
  assert.equal(bigger.areas.pole.tiles[0].plant, "kosmicznaMarchew");
  // Zły zapis → nowa farma.
  assert.equal(loadState("{zepsute").day, 1);
  assert.equal(loadState(null).money, 50);
});

test("dwa telefony: nowszy zapis to dalszy dzień, przy tym samym dniu — późniejszy zapis", () => {
  assert.equal(newerOf({ day: 5, savedAt: 9 }, { day: 6, savedAt: 1 }), "remote");
  assert.equal(newerOf({ day: 7, savedAt: 1 }, { day: 6, savedAt: 9 }), "local");
  assert.equal(newerOf({ day: 6, savedAt: 1 }, { day: 6, savedAt: 9 }), "remote");
  assert.equal(newerOf({ day: 6 }, null), "local");
});

test("zapis Farmy (F9b, reguły opublikowane 2026-12-02): „farma” jest w GAME_IDS SowieCloud i skryptu kopii", async () => {
  const { GAME_IDS } = require("../../shared/sowie-cloud.js");
  assert.equal(GAME_IDS.includes("farma"), true);
  const backup = await import("../../scripts/kopia-firestore.mjs");
  assert.equal(backup.GAME_IDS.includes("farma"), true);
});

test("symulator 120 dni: kamienie milowe w rozsądnych dniach, bez długów i bez „pułapki”", () => {
  const seeds = ["f-sym01", "f-sym02", "f-sym03"];
  for (const seed of seeds) {
    const result = simulate(defaultState(seed), 120);
    const { milestones } = result;
    assert.ok(result.minMoney >= 0, `${seed}: bez długów`);
    assert.equal(result.stuckDays, 0, `${seed}: rozsądny gracz nigdy nie utyka`);
    // Cele z rozdz. 13.7 (do strojenia w F8): konewka, szklarnia i telewizor w pierwszym miesiącu, większe pole.
    for (const name of ["konewka", "szklarnia", "tv", "plot", "pole24"]) {
      assert.ok(milestones[name] <= 40, `${seed}: ${name} w dniu ${milestones[name]}`);
    }
    assert.ok(milestones.konewka >= 5, `${seed}: konewka nie za wcześnie (${milestones.konewka})`);
    assert.ok(result.state.levels.pole >= 3, `${seed}: pole po 120 dniach`);
    assert.ok(result.state.stats.species.length >= 15, `${seed}: gatunki ${result.state.stats.species.length}`);
  }
});

test("rośliny premium: nasiona tylko za Wypluffki — nie ma ich w Kozim Sklepiku, zamówieniach ani hicie dnia; pory roku", () => {
  const state = defaultState("f-kalafior1");
  // Nawet „wszystko odblokowane” (dużo sprzedaży, najwyższa ranga) nie odblokowuje rośliny premium.
  state.stats.soldTotal = 100_000;
  state.town.hearts = 10_000;
  refreshUnlocks(state);
  assert.equal(state.town.unlocked.includes("kalafior"), false);
  assert.equal(state.town.unlocked.includes("koziKalafior"), false);
  for (const day of [1, 16, 30, 44]) {
    state.day = day;
    for (const id of ["kalafior", "koziKalafior"]) {
      assert.equal(
        shopOffers(state, "kozy").some((offer) => offer.key === `nasiona:${id}`),
        false,
        `Kozi Sklepik, dzień ${day}`,
      );
      assert.notEqual(pickHit(state), id);
    }
    for (let at = 0; at < 40; at += 1) {
      const order = makeOrder(state, createRng(`kalafior:${day}:${at}`));
      assert.ok(!["plon:kalafior", "plon:koziKalafior"].includes(order?.item));
    }
  }
  // Zakup w Sowim Butiku (W8; dziś hak) — 10 nasion do plecaka; pełny plecak — do skrzyni; nieznana rzecz — odmowa.
  const farm = defaultState("f-kalafior2");
  assert.deepEqual(grantPremiumSeeds(farm, "nasiona-kalafior"), {
    ok: true,
    id: "nasiona-kalafior",
    key: "nasiona:kalafior",
    count: 10,
    where: "plecak",
  });
  assert.equal(farm.bag["nasiona:kalafior"], 10);
  assert.equal(grantPremiumSeeds(farm, "nasiona-czegos").ok, false);
  // Lato: siew, 6 nocy z podlewaniem, zbiór i sprzedaż w porcie.
  farm.day = 16;
  assert.equal(hoe(farm, "pole", 15).ok, true);
  assert.equal(sow(farm, "pole", 15, "kalafior").ok, true);
  let current = farm;
  for (let night = 0; night < 6; night += 1) {
    water(current, "pole", 15);
    current = advanceDay(current, { cozy: true }).state;
  }
  const picked = harvest(current, "pole", 15);
  assert.equal(picked.ok, true);
  assert.ok(sellPrice(current, "plon:kalafior") > 0);
  // Kalafior sieje się o każdej porze roku (także zimą); Kozi kalafior nie ma własnych nasion.
  const seasons = defaultState("f-kalafior3");
  grantPremiumSeeds(seasons, "nasiona-kalafior");
  assert.equal(grantPremiumSeeds(seasons, "nasiona-kozi-kalafior").ok, false);
  hoe(seasons, "pole", 15);
  for (const day of [1, 16, 30, 44]) {
    seasons.day = day;
    const result = sow(seasons, "pole", 15, "kalafior");
    assert.equal(result.ok, true, `dzień ${day}`);
    assert.ok(["kalafior", "koziKalafior"].includes(result.plant));
    tileAt(seasons, "pole", 15).plant = null;
  }
  assert.equal(sow(seasons, "pole", 15, "koziKalafior").reason, "brak-nasion");
});

test("Kozi kalafior: z nasion Kalafiora wyrasta w ok. 20% siewów (los z ziarnem), do etapu 2 udaje Kalafiora", () => {
  let goats = 0;
  const total = 400;
  for (let farm = 0; farm < total / 20; farm += 1) {
    const state = defaultState(`f-kozi${farm}`);
    state.bag["nasiona:kalafior"] = 20;
    const pole = state.areas.pole;
    // Grządki gotowe do siewu (startowe pole ma też kamienie i pieńki).
    for (const tile of pole.tiles) Object.assign(tile, { t: "grzadka", plant: null, obj: null });
    for (let sown = 0; sown < 20; sown += 1) {
      const index = sown % pole.tiles.length;
      const result = sow(state, "pole", index, "kalafior");
      assert.equal(result.ok, true);
      if (result.plant === "koziKalafior") goats += 1;
      // Ta sama farma i ten sam siew — ten sam wynik (los z ziarnem).
      tileAt(state, "pole", index).plant = null;
    }
  }
  assert.ok(goats > total * 0.13 && goats < total * 0.27, `kózek: ${goats} z ${total}`);
  const again = (seed) => {
    const state = defaultState(seed);
    state.bag["nasiona:kalafior"] = 1;
    tileAt(state, "pole", 15).t = "grzadka";
    return sow(state, "pole", 15, "kalafior").plant;
  };
  assert.ok(["kalafior", "koziKalafior"].includes(again("f-kozi-powtorka")));
  assert.equal(again("f-kozi-powtorka"), again("f-kozi-powtorka"));
  // Opis grządki: do etapu 2 „Kalafior”, od etapu 3 widać kózkę; „Wykop” oddaje nasiono Kalafiora.
  const state = defaultState("f-kozi-opis");
  state.bag["nasiona:kalafior"] = 1;
  tileAt(state, "pole", 15).t = "grzadka";
  assert.equal(sow(state, "pole", 15, "kalafior").ok, true);
  Object.assign(tileAt(state, "pole", 15), { plant: "koziKalafior", age: 2 });
  assert.match(tileInfo(state, "pole", 15), /^Kalafior — /);
  assert.equal(shownPlant(plantById("koziKalafior"), 2).id, "kalafior");
  tileAt(state, "pole", 15).age = 4;
  assert.match(tileInfo(state, "pole", 15), /^Kozi kalafior — /);
  assert.equal(uproot(state, "pole", 15).key, "nasiona:kalafior");
  assert.equal(state.bag["nasiona:kalafior"], 1, "nasiono wraca do plecaka");
});
