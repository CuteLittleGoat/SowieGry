// Sowia Farma — Pralnia pod Bąbelkiem, etap PR1 (Analiza 10, rozdz. 5–6): katalog (rzeczy z kolorem prania, klienci,
// życzenia, urządzenia i czasy), kosze rano z ziarnem, kroki kosza, maszyny z licznikiem sekund, noc kończy wszystko,
// gwiazdki i zapłata, płatki przyjaźni, serduszko raz dziennie i zapis `pralnia` z normalizacją.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FRIENDS, FRIEND_IDS, PEOPLE_IDS } from "../../SowiaFarma/data/friends.js";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import {
  BASKET_STAGES,
  CLIENTS,
  CLIENT_IDS,
  CLOTHES,
  CLOTHES_IDS,
  COUNTER_SPOTS,
  DRYERS,
  LAUNDRY_LEVELS,
  LINE_SECONDS,
  ROBOTS,
  ROBOT_IDS,
  ROBOT_JAM,
  SCENTS,
  SOCK,
  WASHERS,
  WASH_COLOR_IDS,
} from "../../SowiaFarma/data/laundry.js";
import { plantById } from "../../SowiaFarma/data/plants.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { petalsOf } from "../../SowiaFarma/sim/friends.js";
import {
  basketById,
  basketPay,
  basketStars,
  blowSock,
  catchSock,
  clientsToday,
  counterSpots,
  deliverBasket,
  dryerSpots,
  hangBasket,
  ironBasket,
  laundryMorning,
  laundryNight,
  laundryOpen,
  laundryTick,
  lineSeconds,
  mendBasket,
  morningCount,
  newBasket,
  nextStep,
  normalizeLaundry,
  robotState,
  robotsBusy,
  robotsWork,
  sockAt,
  sockOf,
  ironSwipes,
  sortBasket,
  tapRobot,
  washBasket,
  washerCount,
  washerOf,
} from "../../SowiaFarma/sim/laundry.js";
import { visitorOn } from "../../SowiaFarma/sim/visitors.js";
import { openClinic } from "../../SowiaFarma/sim/clinic.js";
import {
  CLINIC,
  LAUNDRY,
  PLAZA,
  PORT_X,
  TOWN,
  TOWN_W,
  laundryBuilding,
  shopBuilding,
} from "../../SowiaFarma/data/town.js";
import { bubble, drawLaundry } from "../../SowiaFarma/render/art/laundry.js";
import { drawTown } from "../../SowiaFarma/render/town.js";
import { MAP_ICONS } from "../../SowiaFarma/ui/svg-icons.js";
import { findPath, spotAt, standTile, walkable } from "../../SowiaFarma/world/tilemap.js";
import { createRng } from "../../shared/engine/rng.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { SCENE_MUSIC } from "../../SowiaFarma/config.js";
import { LETTERS, letterById } from "../../SowiaFarma/data/letters.js";
import { UPGRADES } from "../../SowiaFarma/data/upgrades.js";
import {
  COUNTER,
  LAUNDRY_W,
  LAUNDRY_WALLS,
  LAUNDRY_YARD,
  LINE_X,
  WASHER_X,
  counterSpot,
  laundryScene,
  sceneFor,
} from "../../SowiaFarma/data/scenes.js";
import { applyPending, buy, shopOffers, upgradeAvailable, upgradeName } from "../../SowiaFarma/sim/economy.js";
import { IRON_COSTS, forgeIron, forgeOffers, nextIron } from "../../SowiaFarma/sim/forge.js";
import { paintItemIcon } from "../../SowiaFarma/render/art/items.js";
import {
  CLOTHES_LOOK,
  drawBasket,
  drawBubbleSign,
  drawClothing,
  drawCrease,
  drawDryer,
  drawIron,
  drawMangle,
  drawRobot,
  drawSewingMachine,
  drawTub,
  drawWasher,
  paintLaundryGear,
  paintSpool,
} from "../../SowiaFarma/render/art/laundry.js";
import { drawInterior } from "../../SowiaFarma/render/interior.js";
import { basketTag, drawLaundryActors, laundryAnimated } from "../../SowiaFarma/render/laundry.js";
import {
  clientGenitive,
  clothesName,
  dueText,
  robotEventText,
  robotStatusText,
  robotTapText,
  stageText,
  stepLabel,
  wishTexts,
} from "../../SowiaFarma/ui/laundry.js";
import {
  IRON_H,
  IRON_RADIUS,
  IRON_W,
  creasesFor,
  ironDone,
  ironRelease,
  ironStroke,
  ironedItem,
  sortBin,
  sortOops,
  sortSummary,
} from "../../SowiaFarma/ui/laundry-games.js";
import { sortBinIcon, wishIcon } from "../../SowiaFarma/ui/svg-icons.js";
import { LAUNDRY_SOON, hintFor, laundrySoonText, morningLines } from "../../SowiaFarma/ui/texts.js";

const WEATHERS = ["slonce", "pochmurno", "deszcz", "burza", "mgla", "wiatr", "upal", "tecza", "snieg"];

/** Farma z otwartą pralnią (poziomy urządzeń do testu) w dniu `day`. */
function openLaundry({ day = 41, levels = {}, hearts = 8 } = {}) {
  const state = defaultState("f-pral1");
  state.day = day;
  state.town.hearts = hearts;
  Object.assign(state.levels, { pralnia: 1, ...levels });
  return loadState(JSON.parse(JSON.stringify(state)));
}

/** Kosz testowy na ladzie (bez losowania). */
function addBasket(state, fields = {}) {
  const basket = {
    id: `k${state.pralnia.next}`,
    who: "henio",
    day: state.day,
    due: state.day + 1,
    items: ["czapka", "recznik", "recznik", "skarpetki"],
    wants: { iron: false, scent: null, mend: false },
    sorted: null,
    stage: "lada",
    done: { iron: false, scent: false, mend: false },
    big: false,
    rainbow: false,
    ...fields,
  };
  state.pralnia.next += 1;
  state.pralnia.baskets.push(basket);
  return basket;
}

/** Kosz od lady do suszenia na sznurku i do końca (bez życzeń). */
function washAndDry(state, id, errors = 0) {
  assert.equal(sortBasket(state, id, errors).ok, true);
  assert.equal(washBasket(state, id).ok, true);
  laundryTick(state, 30);
  assert.equal(hangBasket(state, id, "sznurek").ok, true);
  laundryTick(state, 30);
}

test("Pralnia PR1: katalog — 14 rzeczy z kolorem prania, klienci to mieszkańcy i goście, ich rzeczy istnieją", () => {
  assert.equal(CLOTHES_IDS.length, 14);
  for (const id of CLOTHES_IDS) assert.ok(WASH_COLOR_IDS.includes(CLOTHES[id].wash), id);
  for (const color of WASH_COLOR_IDS) assert.ok(CLOTHES_IDS.filter((id) => CLOTHES[id].wash === color).length >= 4);
  assert.deepEqual([...CLIENT_IDS].sort(), [...PEOPLE_IDS].sort());
  for (const id of CLIENT_IDS) {
    assert.ok(FRIENDS[id], id);
    assert.ok(CLIENTS[id].wardrobe.length >= 4, id);
    for (const item of CLIENTS[id].wardrobe) assert.ok(CLOTHES[item], `${id}: ${item}`);
    for (const item of Object.keys(CLIENTS[id].names)) assert.ok(CLIENTS[id].wardrobe.includes(item), `${id}: ${item}`);
  }
  for (const id of SCENTS) assert.equal(plantById(id)?.place, "ogrod", id);
  assert.equal(itemInfo("welna").name, "Kłębek wełny");
  assert.deepEqual(
    WASHERS.map((entry) => entry.seconds),
    [20, 12, 8, 6, 4],
  );
  assert.deepEqual(COUNTER_SPOTS, [4, 6, 8]);
  for (const weather of WEATHERS) assert.ok(weather in LINE_SECONDS, weather);
  assert.equal(LAUNDRY_LEVELS.pralka, 4);
  assert.equal(DRYERS[2].spots, 2);
  assert.deepEqual(BASKET_STAGES, ["lada", "pranie", "mokre", "suszenie", "suche", "gotowe"]);
});

test("Pralnia PR1: nowa farma ma pustą, zamkniętą pralnię — rano bez koszy, noce jak dotąd", () => {
  const state = defaultState("f-pral0");
  assert.equal(laundryOpen(state), false);
  assert.deepEqual(state.pralnia.baskets, []);
  assert.deepEqual(state.pralnia.machines, { pralka: [null], sznurek: [null, null, null], suszarka: [] });
  assert.equal(state.stats.washed, 0);
  let current = state;
  for (let day = 0; day < 60; day += 1) {
    const { state: next, events } = advanceDay(current);
    assert.ok(!events.some((event) => ["laundry", "laundryNight"].includes(event.type)));
    current = next;
  }
  assert.deepEqual(current.pralnia.baskets, []);
});

test("Pralnia PR1: kosze rano — 2 na start, +1 przy Randze 3 i 5, +1 z szyldem, najwyżej 5 i tylko na wolną ladę", () => {
  assert.equal(morningCount(openLaundry({ hearts: 8 })), 2); // Ranga 2
  assert.equal(morningCount(openLaundry({ hearts: 15 })), 3); // Ranga 3
  assert.equal(morningCount(openLaundry({ hearts: 40 })), 4); // Ranga 5
  assert.equal(morningCount(openLaundry({ hearts: 40, levels: { szyld: 1, lada: 2 } })), 5);
  // Lada na 4 kosze: 3 czekają → przyjdzie 1.
  const state = openLaundry({ hearts: 40 });
  for (const who of ["flora", "ola", "bogna"]) addBasket(state, { who });
  assert.equal(counterSpots(state), 4);
  assert.equal(morningCount(state), 1);
  const events = laundryMorning(state);
  assert.equal(events.length, 1);
  assert.equal(events[0].count, 1);
  assert.equal(state.pralnia.baskets.length, 4);
  // Pełna lada — nikt nowy nie przychodzi (bez kar).
  assert.deepEqual(laundryMorning(state), []);
});

test("Pralnia PR1: kosz — klient (mieszkaniec albo gość w mieście, raz), 4–8 rzeczy z jego szafy, termin 1–3 dni", () => {
  for (let day = 41; day < 101; day += 1) {
    const state = openLaundry({ day, hearts: 40, levels: { lada: 2, szyld: 1 } });
    laundryMorning(state);
    // Od PR7 dzień po festynie (67. i 95. dzień) najpierw kosz Wielkiego prania od gospodarza (test w
    // farma-pralnia-swiat), a po nim te same zwykłe kosze.
    const big = state.pralnia.baskets.filter((basket) => basket.big);
    assert.equal(big.length, [67, 95].includes(day) ? 1 : 0, `${day}: Wielkie pranie`);
    const baskets = state.pralnia.baskets.filter((basket) => !basket.big);
    assert.equal(baskets.length, 5);
    assert.equal(new Set(baskets.map((basket) => basket.who)).size, 5);
    const visitor = visitorOn(state);
    for (const basket of baskets) {
      assert.ok(FRIEND_IDS.includes(basket.who) || basket.who === visitor, `${day}: ${basket.who}`);
      assert.ok(basket.items.length >= 4 && basket.items.length <= 8);
      for (const item of basket.items) assert.ok(CLIENTS[basket.who].wardrobe.includes(item));
      assert.ok(basket.due - day >= 1 && basket.due - day <= 3);
      assert.equal(basket.stage, "lada");
      assert.equal(basket.sorted, null);
      assert.equal(basket.wants.mend, false); // bez maszyny do szycia — bez cerowania
      if (basket.wants.scent) assert.ok(SCENTS.includes(basket.wants.scent));
    }
    // Ten sam poranek drugi raz — te same kosze (ziarno farmy i dnia).
    const again = openLaundry({ day, hearts: 40, levels: { lada: 2, szyld: 1 } });
    laundryMorning(again);
    assert.deepEqual(again.pralnia.baskets, [...big, ...baskets]);
  }
  // Klient, którego kosz już czeka, nie przynosi drugiego.
  const state = openLaundry();
  addBasket(state, { who: "flora" });
  assert.ok(!clientsToday(state).includes("flora"));
});

test("Pralnia PR1: życzenia z szansą — prasowanie ok. 40%, zapach ok. 25% (tylko odblokowane kwiaty), cerowanie z maszyną", () => {
  const state = openLaundry({ levels: { maszyna: 1 } });
  state.town.unlocked = state.town.unlocked.filter((id) => !SCENTS.includes(id)).concat(["lawenda", "roza"]);
  const rng = createRng("test-zyczenia");
  const tally = { iron: 0, scent: 0, mend: 0 };
  const runs = 2000;
  for (let index = 0; index < runs; index += 1) {
    const basket = newBasket(state, rng, "flora");
    for (const wish of Object.keys(tally)) if (basket.wants[wish]) tally[wish] += 1;
    if (basket.wants.scent) assert.ok(["lawenda", "roza"].includes(basket.wants.scent));
  }
  assert.ok(Math.abs(tally.iron / runs - 0.4) < 0.05, `iron ${tally.iron}`);
  assert.ok(Math.abs(tally.scent / runs - 0.25) < 0.05, `scent ${tally.scent}`);
  assert.ok(Math.abs(tally.mend / runs - 0.2) < 0.05, `mend ${tally.mend}`);
  // Bez odblokowanych kwiatów zapachu — bez życzenia zapachu.
  state.town.unlocked = state.town.unlocked.filter((id) => !SCENTS.includes(id));
  for (let index = 0; index < 200; index += 1) assert.equal(newBasket(state, rng, "flora").wants.scent, null);
});

test("Pralnia PR1: kroki kosza — sortuj, do pralki (sekundy balii), na sznurek (pogoda), suchy i gotowy, „Dalej”", () => {
  const state = openLaundry();
  state.weather.today = "slonce";
  const basket = addBasket(state, { wants: { iron: true, scent: null, mend: false } });
  assert.equal(nextStep(state, basket), "sort");
  assert.equal(washBasket(state, basket.id).reason, "nieposortowany");
  assert.equal(sortBasket(state, basket.id, 1).ok, true);
  assert.equal(sortBasket(state, basket.id, 0).reason, "juz-posortowany");
  assert.equal(nextStep(state, basket), "wash");
  const washed = washBasket(state, basket.id);
  assert.equal(washed.ok, true);
  assert.equal(washed.seconds, 20);
  assert.equal(basket.stage, "pranie");
  assert.equal(nextStep(state, basket), "wait");
  assert.deepEqual(laundryTick(state, 19), []);
  assert.deepEqual(laundryTick(state, 1), [{ type: "washed", id: basket.id }]);
  assert.equal(basket.stage, "mokre");
  assert.equal(state.pralnia.machines.pralka[0].basket, basket.id); // mokre czeka w pralce
  assert.equal(nextStep(state, basket), "hang");
  assert.equal(hangBasket(state, basket.id, "suszarka").reason, "brak-suszarki");
  const hung = hangBasket(state, basket.id, "sznurek");
  assert.deepEqual([hung.ok, hung.seconds], [true, 10]);
  assert.equal(state.pralnia.machines.pralka[0], null);
  assert.equal(basket.stage, "suszenie");
  assert.deepEqual(laundryTick(state, 10), [{ type: "dried", id: basket.id, machine: "sznurek" }]);
  assert.equal(basket.stage, "suche");
  assert.deepEqual(state.pralnia.machines.sznurek, [null, null, null]);
  assert.equal(nextStep(state, basket), "iron");
  assert.equal(ironBasket(state, basket.id).ok, true);
  assert.equal(basket.stage, "gotowe");
  assert.equal(nextStep(state, basket), "deliver");
});

test("Pralnia PR1: czasy — pralki według poziomu, sznurek według pogody (w deszcz nie schnie), suszarki", () => {
  for (const [level, seconds] of [
    [0, 20],
    [1, 12],
    [2, 8],
    [3, 6],
    [4, 4],
  ]) {
    const state = openLaundry({ levels: { pralka: level } });
    const basket = addBasket(state, { sorted: 0 });
    assert.equal(washBasket(state, basket.id).seconds, seconds);
  }
  assert.equal(lineSeconds("slonce"), 10);
  assert.equal(lineSeconds("wiatr"), 10);
  assert.equal(lineSeconds("pochmurno"), 16);
  assert.equal(lineSeconds("mgla"), 25);
  for (const weather of ["deszcz", "burza", "snieg"]) assert.equal(lineSeconds(weather), null);
  // Deszcz (uwaga właściciela z 2026-12-15): pranie na sznurku nie schnie — ani w dzień, ani w nocy.
  const rainy = openLaundry();
  rainy.weather.today = "deszcz";
  const wet = addBasket(rainy, { sorted: 0, stage: "mokre" });
  assert.equal(hangBasket(rainy, wet.id).seconds, null);
  laundryTick(rainy, 1000);
  assert.equal(wet.stage, "suszenie");
  assert.equal(laundryNight(rainy), 0);
  assert.equal(wet.stage, "suszenie");
  // Suszarki: bębnowa 8 s (1 kosz), szafa 5 s (2 kosze), pogoda bez znaczenia.
  for (const [level, seconds, spots] of [
    [1, 8, 1],
    [2, 5, 2],
  ]) {
    const state = openLaundry({ levels: { suszarka: level } });
    state.weather.today = "burza";
    assert.equal(dryerSpots(state), spots);
    const first = addBasket(state, { sorted: 0, stage: "mokre" });
    const second = addBasket(state, { sorted: 0, stage: "mokre", who: "ola" });
    assert.equal(hangBasket(state, first.id, "suszarka").seconds, seconds);
    assert.equal(hangBasket(state, second.id, "suszarka").ok, spots > 1);
  }
  // Druga i trzecia pralka — tyle koszy naraz; sznurek ma 3 miejsca.
  const state = openLaundry({ levels: { pralki: 2 } });
  assert.equal(washerCount(state), 3);
  const ids = ["flora", "ola", "bogna", "pola"].map((who) => addBasket(state, { who, sorted: 0 }).id);
  assert.deepEqual(
    ids.map((id) => washBasket(state, id).ok),
    [true, true, true, false],
  );
  assert.equal(washBasket(state, ids[3]).reason, "pralki-zajete");
  laundryTick(state, 20);
  state.weather.today = "deszcz";
  assert.deepEqual(
    ids.slice(0, 3).map((id) => hangBasket(state, id).ok),
    [true, true, true],
  );
  assert.equal(washBasket(state, ids[3]).ok, true);
  laundryTick(state, 20);
  assert.equal(hangBasket(state, ids[3]).reason, "sznurek-pelny");
});

test("Pralnia PR1: noc kończy wszystko — pralka, mokre, sznurek i suszarka puste, kosze suche na ladzie", () => {
  const state = openLaundry({ levels: { pralki: 1 } });
  state.weather.today = "mgla";
  const washing = addBasket(state, { sorted: 0 });
  const wet = addBasket(state, { sorted: 0, who: "ola" });
  const hanging = addBasket(state, { sorted: 0, who: "flora", stage: "mokre", wants: { iron: true, scent: null } });
  const waiting = addBasket(state, { who: "bogna" });
  washBasket(state, washing.id);
  washBasket(state, wet.id);
  laundryTick(state, 5);
  hangBasket(state, hanging.id);
  const { state: next, events } = advanceDay(state);
  assert.deepEqual(
    events.find((event) => event.type === "laundryNight"),
    { type: "laundryNight", count: 3 },
  );
  assert.deepEqual(next.pralnia.machines, { pralka: [null, null], sznurek: [null, null, null], suszarka: [] });
  const stages = Object.fromEntries(next.pralnia.baskets.map((basket) => [basket.id, basket.stage]));
  assert.equal(stages[washing.id], "gotowe");
  assert.equal(stages[wet.id], "gotowe");
  assert.equal(stages[hanging.id], "suche"); // czeka jeszcze prasowanie
  assert.equal(stages[waiting.id], "lada");
  // Rano nowe kosze (Ranga 2: 2, lada 4 — wolne 0) — pełna lada.
  assert.ok(!events.some((event) => event.type === "laundry"));
  assert.equal(next.pralnia.baskets.length, 4);
});

test("Pralnia PR1: gwiazdki i zapłata — wzór z Analizy 10, napiwek za ★★★ na czas, po terminie × 0,8, pełne piątki", () => {
  const state = openLaundry({ hearts: 8 }); // Ranga 2
  const perfect = addBasket(state, { sorted: 0, stage: "gotowe" });
  assert.equal(basketStars(perfect), 3);
  // (25 + 40) × 1,1 × 1,5 × 1 × 1,2 = 128,7 → 130.
  assert.deepEqual(basketPay(state, perfect), { pay: 130, stars: 3, onTime: true, tip: true, met: 0 });
  const errors = addBasket(state, { sorted: 2, stage: "gotowe", who: "ola" });
  assert.equal(basketStars(errors), 2);
  // (25 + 40) × 1,1 × 1,25 = 89,4 → 90.
  assert.equal(basketPay(state, errors).pay, 90);
  const unmet = addBasket(state, {
    sorted: 1,
    stage: "suche",
    who: "flora",
    wants: { iron: true, scent: "lawenda", mend: false },
    done: { iron: false, scent: true, mend: false },
  });
  assert.equal(basketStars(unmet), 1);
  // (25 + 40) × 1,1 × 1 × 1,25 (1 spełnione życzenie) = 89,4 → 90.
  assert.deepEqual(basketPay(state, unmet), { pay: 90, stars: 1, onTime: true, tip: false, met: 1 });
  const wishes = addBasket(state, {
    sorted: 0,
    stage: "gotowe",
    who: "bogna",
    items: Array(8).fill("fartuch"),
    wants: { iron: true, scent: "roza", mend: false },
    done: { iron: true, scent: true, mend: false },
  });
  // (25 + 80) × 1,1 × 1,5 × 1,5 × 1,2 = 311,85 → 310.
  assert.equal(basketPay(state, wishes).pay, 310);
  // Tęczowa pralka: błąd sortowania nie odbiera gwiazdki.
  assert.equal(basketStars({ ...errors, rainbow: true }), 3);
  // Po terminie: bez napiwku, × 0,8.
  state.day = perfect.due + 1;
  // (25 + 40) × 1,1 × 1,5 × 0,8 = 85,8 → 85.
  assert.deepEqual(basketPay(state, perfect), { pay: 85, stars: 3, onTime: false, tip: false, met: 0 });
  // Wielkie pranie (PR7) × 2.
  state.day = perfect.due;
  assert.equal(basketPay(state, { ...perfect, big: true }).pay, 255);
});

test("Pralnia PR1: wydanie — Dziupaki, płatki (+1 na czas, +2 za ★★★), serduszko za pierwszy ★★★ dnia, liczniki", () => {
  const state = openLaundry({ hearts: 14 }); // Ranga 2, 1 serduszko do Rangi 3
  const money = state.money;
  const first = addBasket(state, { who: "flora" });
  const second = addBasket(state, { who: "ola" });
  const late = addBasket(state, { who: "bogna", due: state.day - 1, day: state.day - 3 });
  const notDry = addBasket(state, { who: "pola" });
  assert.equal(deliverBasket(state, notDry.id).reason, "nie-suche");
  washAndDry(state, first.id, 0);
  const result = deliverBasket(state, first.id);
  assert.equal(result.ok, true);
  assert.deepEqual([result.stars, result.pay, result.heart, result.rankUp], [3, 130, true, 3]);
  assert.equal(result.friend.added, 2);
  assert.equal(petalsOf(state, "flora"), 2);
  assert.equal(state.town.hearts, 15);
  assert.equal(state.money, money + 130);
  assert.equal(basketById(state, first.id), null);
  // Drugi ★★★ tego dnia — bez serduszka; płatki są.
  washAndDry(state, second.id, 0);
  const again = deliverBasket(state, second.id);
  assert.deepEqual([again.stars, again.heart, again.friend.added], [3, false, 2]);
  assert.equal(state.town.hearts, 15);
  // Po terminie — bez płatków i serduszka.
  washAndDry(state, late.id, 3);
  const after = deliverBasket(state, late.id);
  assert.deepEqual([after.onTime, after.stars, after.friend, after.heart], [false, 2, null, false]);
  assert.equal(petalsOf(state, "bogna"), 0);
  assert.equal(state.stats.washed, 3);
  assert.equal(state.pralnia.gold, 2);
  assert.deepEqual(state.pralnia.today, { day: state.day, count: 3, heart: true });
  assert.equal(state.pralnia.best, 3);
  assert.equal(state.pralnia.earned, state.money - money);
  // Następny dzień — liczniki dnia od nowa, znów serduszko za pierwszy ★★★.
  const { state: next } = advanceDay(state);
  next.weather.today = "slonce";
  const tomorrow = addBasket(next, { who: "henio" });
  washAndDry(next, tomorrow.id, 0);
  const fresh = deliverBasket(next, tomorrow.id);
  assert.equal(fresh.heart, true);
  assert.deepEqual(next.pralnia.today, { day: next.day, count: 1, heart: true });
  assert.equal(next.pralnia.best, 3);
});

test("Pralnia PR1: zapach z kwiatu (plecak, potem skrzynia) i cerowanie z maszyną (nici, potem wełna)", () => {
  const state = openLaundry({ levels: { maszyna: 1 } });
  const basket = addBasket(state, {
    sorted: 0,
    wants: { iron: false, scent: "lawenda", mend: true },
  });
  state.chest["plon:lawenda:2"] = 1;
  const washed = washBasket(state, basket.id);
  assert.equal(washed.scent, true);
  assert.equal(basket.done.scent, true);
  assert.equal(state.chest["plon:lawenda:2"], undefined);
  // Bez kwiatu — pierze bez zapachu.
  const plain = addBasket(state, { who: "ola", sorted: 0, wants: { iron: false, scent: "roza", mend: false } });
  state.levels.pralki = 1;
  assert.equal(washBasket(state, plain.id).scent, false);
  assert.equal(plain.done.scent, false);
  laundryNight(state);
  assert.equal(basket.stage, "suche");
  assert.equal(nextStep(state, basket), "mend");
  assert.equal(mendBasket(state, basket.id).reason, "brak-nici");
  state.bag.welna = 1;
  state.bag.nici = 1;
  assert.deepEqual(mendBasket(state, basket.id), { ok: true, used: "nici" });
  assert.equal(state.bag.welna, 1);
  assert.equal(basket.stage, "gotowe");
  assert.equal(basketStars(basket), 3);
  assert.equal(basketStars(plain), 2); // zapach niespełniony
});

test("Pralnia PR1: zapis — normalizacja złych koszy i maszyn, identyfikatory bez powtórzeń, nieznane pola zostają", () => {
  const raw = defaultState("f-pral2");
  raw.levels.pralnia = 1;
  raw.levels.pralka = 99;
  raw.pralnia = {
    nowePole: { zostaje: true },
    baskets: [
      { id: "k3", who: "henio", day: 40, due: 38, items: ["czapka", 7, "nowaRzecz"], stage: "pranie", sorted: 2 },
      { id: "k3", who: "ola", day: 40, due: 41, items: ["poszewka"], stage: "dziwny", sorted: "x", przyszlosc: 1 },
      { id: "k5", who: "flora", day: 40, due: 42, items: ["obrus"], stage: "suszenie", sorted: 0 },
      { id: "k6", who: "bogna", day: 40, due: 42, items: ["fartuch"], stage: "mokre", sorted: null },
      { who: "", items: ["koszula"] },
      { id: "k8", who: "pola", items: [] },
      "zly",
    ],
    machines: {
      pralka: [
        { basket: "k9", left: 3 },
        { basket: "k3", left: -4 },
      ],
      sznurek: [{ basket: "k5", left: "x" }, null],
      suszarka: [{ basket: "k6", left: 2 }],
      robot: { zostaje: true },
    },
    next: 2,
    gold: -3,
    best: "7",
    today: { day: 40, count: 2.7, heart: "tak" },
  };
  const state = loadState(JSON.parse(JSON.stringify(raw)));
  const laundry = state.pralnia;
  assert.equal(state.levels.pralka, 4);
  assert.deepEqual(laundry.nowePole, { zostaje: true });
  assert.deepEqual(laundry.machines.robot, { zostaje: true });
  assert.deepEqual(
    laundry.baskets.map((basket) => [basket.id, basket.who, basket.stage, basket.sorted]),
    [
      ["k3", "henio", "lada", 2],
      ["k7", "ola", "lada", null],
      ["k5", "flora", "suszenie", 0],
      ["k6", "bogna", "mokre", 0],
    ],
  );
  const [henio, ola] = laundry.baskets;
  assert.deepEqual(henio.items, ["czapka", "nowaRzecz"]);
  assert.equal(henio.due, 40);
  assert.deepEqual(henio.wants, { iron: false, scent: null, mend: false });
  assert.equal(ola.przyszlosc, 1);
  assert.equal(laundry.next, 8);
  // Pralka: kosz, którego nie ma — pusta; „k3” z czasem w granicach; sznurek ma 3 miejsca; suszarki nie ma — mokre.
  assert.deepEqual(laundry.machines.pralka, [null]);
  assert.equal(laundry.baskets[0].stage, "lada"); // kosz „w pralce” bez pralki wraca na ladę
  assert.deepEqual(laundry.machines.sznurek, [{ basket: "k5", left: 0 }, null, null]);
  assert.deepEqual(laundry.machines.suszarka, []);
  assert.deepEqual([laundry.gold, laundry.best], [0, 7]);
  assert.deepEqual(laundry.today, { day: 40, count: 2, heart: false });
  // Zły zapis pralni (nie obiekt) — pusta pralnia; stary zapis bez pralni — też.
  assert.deepEqual(normalizeLaundry("zly").baskets, []);
  const old = defaultState("f-pral3");
  delete old.pralnia;
  delete old.stats.washed;
  const loaded = loadState(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(loaded.pralnia.machines, { pralka: [null], sznurek: [null, null, null], suszarka: [] });
  assert.equal(loaded.stats.washed, 0);
  // PR5: urządzenia z Warsztatu i Stolarni to ulepszenia (0 na start); żelazko z Kuźni — w zapisie dopiero po zakupie.
  assert.equal(loaded.levels.pralka, 0);
  assert.equal("zelazko" in loaded.levels, false);
  // Kosz w pralce przetrwa zapis i wczytanie (czas liczy dalej).
  const live = openLaundry();
  const basket = addBasket(live, { sorted: 0 });
  washBasket(live, basket.id);
  laundryTick(live, 7);
  const back = loadState(JSON.parse(JSON.stringify(live)));
  assert.deepEqual(back.pralnia.machines.pralka, [{ basket: basket.id, left: 13 }]);
  assert.equal(basketById(back, basket.id).stage, "pranie");
});

/** Płótno-atrapa: liczy wypełnienia, napisy i złe liczby (NaN, nieskończoność). */
function fakeContext() {
  const calls = { fill: 0, bad: 0, text: [] };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  const gradient = { addColorStop: noop };
  const methods = [
    "stroke",
    "fillRect",
    "drawImage",
    "beginPath",
    "closePath",
    "moveTo",
    "lineTo",
    "arcTo",
    "quadraticCurveTo",
    "bezierCurveTo",
    "arc",
    "ellipse",
    "rect",
    "roundRect",
    "save",
    "restore",
    "translate",
    "rotate",
    "scale",
    "setTransform",
    "clip",
    "setLineDash",
  ];
  return {
    calls,
    ...Object.fromEntries(methods.map((name) => [name, noop])),
    fill: () => (calls.fill += 1),
    fillText: (text, ...values) => {
      check(...values);
      calls.text.push(text);
    },
    measureText: (text) => ({ width: String(text).length * 0.1 }),
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  };
}

const EMOJI = /\p{Extended_Pictographic}/u;

test("Pralnia PR2: budynek na ulicy między Kuźnią a Placem wędrowców — drzwi pośrodku, przed nimi bruk, droga od wejścia", () => {
  const state = defaultState("f-pral4");
  const forge = shopBuilding("kuznia");
  const building = laundryBuilding();
  assert.deepEqual(
    [building.id, building.kind, building.shop, building.x, building.w, building.h],
    ["pralnia", "laundry", undefined, 33, 5, 5],
  );
  assert.deepEqual(LAUNDRY, { x: 33, w: 5 });
  assert.equal(building.x, forge.x + forge.w);
  // Od 2026-12-23 między pralnią a placem stoi Przychodnia „Anty-Bul” (5 kolumn).
  assert.equal(PLAZA.x, building.x + building.w + CLINIC.w);
  assert.deepEqual([TOWN_W, PORT_X, TOWN.w], [55, 48, 55]);
  const [doorX, doorY] = building.door;
  assert.deepEqual([doorX, doorY], [35, 4]);
  assert.equal(spotAt(TOWN, state, doorX, doorY).kind, "door");
  assert.equal(spotAt(TOWN, state, building.x, 3).building.id, "pralnia");
  const stand = standTile(TOWN, state, doorX, doorY);
  assert.deepEqual(stand, { x: doorX, y: doorY + 1 });
  assert.ok(walkable(TOWN, state, stand.x, stand.y));
  assert.ok(findPath(TOWN, state, TOWN.entry, stand), "droga od wejścia");
  // Budynki się nie nakładają, wszystko przed portem; obiekty i woda w granicach ulicy.
  const taken = new Set();
  for (const item of TOWN.buildings)
    for (let x = item.x; x < item.x + item.w; x += 1) {
      assert.ok(!taken.has(x), `${item.id}: kolumna ${x}`);
      taken.add(x);
      assert.ok(x < PLAZA.x, `${item.id}: przed placem`);
    }
  for (const object of TOWN.objects) assert.ok(object.x + object.w <= TOWN_W, object.id);
  for (const pool of TOWN.water) assert.ok(pool.x + pool.w <= TOWN_W, "woda");
  for (let x = 0; x < PORT_X + 2; x += 1) assert.ok(walkable(TOWN, state, x, 6), `rząd 6, kolumna ${x}`);
});

test("Pralnia PR2: fasada — zamknięta z deskami i kartką „Wkrótce otwarcie”, otwarta z praniem; ulica bez błędów", () => {
  const closed = fakeContext();
  const result = drawLaundry(closed, 33, 4.95, 5, { open: false });
  assert.equal(closed.calls.bad, 0);
  assert.ok(closed.calls.fill > 60);
  assert.ok(closed.calls.text.includes("Pralnia pod Bąbelkiem"));
  assert.ok(closed.calls.text.includes("Wkrótce") && closed.calls.text.includes("otwarcie"));
  assert.equal(result.roof.length, 3);
  const open = fakeContext();
  drawLaundry(open, 33, 4.95, 5, { open: true, time: 1.3 });
  assert.equal(open.calls.bad, 0);
  assert.ok(!open.calls.text.includes("Wkrótce"));
  assert.ok(open.calls.fill > closed.calls.fill - 20);
  const one = fakeContext();
  bubble(one, 1, 1, 0.2);
  assert.ok(one.calls.fill >= 2);
  for (const [day, level] of [
    [41, 0],
    [41, 1],
    [95, 0],
  ]) {
    const state = defaultState("f-pral5");
    state.day = day;
    state.levels.pralnia = level;
    // Kartka „Wkrótce otwarcie” wisi też na zamkniętej Przychodni „Anty-Bul” — tu otwartej, żeby sprawdzić pralnię.
    openClinic(state);
    const street = fakeContext();
    drawTown(street, TOWN, state);
    assert.equal(street.calls.bad, 0, `${day}/${level}`);
    assert.equal(street.calls.text.includes("Wkrótce"), level === 0);
  }
});

test("Pralnia PR2: mapa i teksty — rysowana ikonka pralki bez emoji, „Wkrótce otwarcie” po polsku", () => {
  const svg = MAP_ICONS.pralnia();
  assert.match(svg, /^<svg/);
  assert.match(svg, /#3b2f4a/);
  assert.match(svg, /fill="#fff" opacity="\.85"/);
  assert.doesNotMatch(svg, EMOJI);
  assert.ok(!Object.entries(MAP_ICONS).some(([id, icon]) => id !== "pralnia" && icon() === svg));
  assert.match(LAUNDRY_SOON, /Pralnia pod Bąbelkiem — wkrótce otwarcie!/);
  assert.doesNotMatch(LAUNDRY_SOON, EMOJI);
});

/** Farma tuż przed listem o pralni: listy samouczka przeczytane, Dziupaki i kwiaty na odnowienie. */
function beforeLetter({ day = 39, hearts = 8 } = {}) {
  const state = loadState(defaultState("f-pral-list"));
  state.day = day;
  state.town.hearts = hearts;
  state.money = 50000;
  state.bag["plon:roza"] = 25;
  state.tutorial.letters = LETTERS.filter((letter) => letter.id !== "list-pralnia").map((letter) => letter.id);
  return state;
}

// Czy w nocy przyszedł list o Pralni.
const gotLetter = (night) => night.events.some((event) => event.type === "letter" && event.id === "list-pralnia");

test("Pralnia PR3: list Wujka od Rangi 2 i dnia 40 (raz) — dopiero po nim odnowienie w Stolarni", () => {
  // Za wcześnie (rano dzień 39) albo za niska Ranga (3 serduszka — Ranga 1) — listu nie ma.
  assert.equal(gotLetter(advanceDay(beforeLetter({ day: 38 }))), false);
  assert.equal(gotLetter(advanceDay(beforeLetter({ day: 60, hearts: 3 }))), false);
  const before = beforeLetter();
  assert.equal(upgradeAvailable(before, "pralnia"), false);
  assert.ok(!shopOffers(before, "stolarnia").some((offer) => offer.key === "ulepszenie:pralnia"));
  assert.equal(buy(before, "stolarnia", "ulepszenie:pralnia").ok, false);
  const night = advanceDay(before);
  assert.ok(gotLetter(night), "list o pralni");
  assert.equal(night.state.day, 40);
  const letter = letterById("list-pralnia");
  assert.equal(letter.title, "Pralnia dla Ciebie!");
  assert.match(letter.text, /4000 Dziupaków i 20 kwiatów/);
  assert.match(letter.text, /Wujek Roman$/);
  assert.doesNotMatch(letter.text, EMOJI);
  assert.deepEqual(letter.gift, {});
  assert.equal(LETTERS.at(-1).id, "list-pralnia");
  // Następnego ranka — już nie (list przychodzi raz).
  assert.equal(gotLetter(advanceDay(night.state)), false);
  // Stary zapis z wyższą Rangą po dniu 40 — list pierwszego ranka po aktualizacji.
  assert.ok(gotLetter(advanceDay(beforeLetter({ day: 70, hearts: 30 }))));
  // Ulepszenie: flaga w Stolarni, jeden poziom, cena 4000 + 20 dowolnych kwiatów, za listem.
  const upgrade = UPGRADES.pralnia;
  assert.deepEqual(
    [upgrade.shop, upgrade.kind, upgrade.letter, upgrade.levels.length],
    ["stolarnia", "flag", "list-pralnia", 1],
  );
  assert.equal(upgrade.levels[0].money, 4000);
  assert.deepEqual(upgrade.levels[0].anyCategory, { kwiat: 20 });
  assert.ok(upgradeAvailable(night.state, "pralnia"));
  const offer = shopOffers(night.state, "stolarnia").find((item) => item.key === "ulepszenie:pralnia");
  assert.equal(offer.name, "Odnowienie Pralni pod Bąbelkiem");
});

test("Pralnia PR3: odnowienie — zapłata, „wkrótce” z Bartkiem, otwarcie w nocy i pierwsze kosze tego samego ranka", () => {
  const state = advanceDay(beforeLetter()).state;
  assert.match(laundrySoonText(state), /zamów odnowienie w Stolarni \(4000 Dziupaków i 20 kwiatów\)/);
  // Za mało kwiatów — nie da się.
  const poor = loadState(JSON.parse(JSON.stringify(state)));
  poor.bag["plon:roza"] = 19;
  assert.deepEqual(
    [buy(poor, "stolarnia", "ulepszenie:pralnia").ok, buy(poor, "stolarnia", "ulepszenie:pralnia").reason],
    [false, "brak-plonow"],
  );
  assert.equal(buy(state, "stolarnia", "ulepszenie:pralnia").ok, true);
  assert.equal(state.money, 46000);
  assert.equal(state.bag["plon:roza"], 5);
  assert.equal(laundryOpen(state), false);
  assert.match(laundrySoonText(state), /Puchacz Bartek odnawia Pralnię pod Bąbelkiem — będzie gotowa jutro rano/);
  assert.equal(buy(state, "stolarnia", "ulepszenie:pralnia").ok, false);
  const night = advanceDay(state);
  assert.equal(laundryOpen(night.state), true);
  assert.ok(night.events.some((event) => event.type === "upgrade" && event.id === "pralnia"));
  const baskets = night.events.find((event) => event.type === "laundry");
  assert.ok(baskets && baskets.count > 0, "kosze na ladzie pierwszego ranka");
  assert.equal(night.state.pralnia.baskets.length, baskets.count);
  const lines = morningLines(night.events).map((line) => line.text);
  assert.ok(lines.includes("Pralnia pod Bąbelkiem otwarta! Wejdziesz drzwiami z ulicy Sowiogrodu albo z mapy."));
  assert.ok(lines.some((line) => line.startsWith(`Pralnia pod Bąbelkiem: ${baskets.count} `)));
  assert.ok(morningLines(night.events).every((line) => line.icon !== "laundry" || line.text.includes("Pralni")));
  // Bez listu i zamówienia — zwykła kartka „wkrótce otwarcie”.
  assert.equal(laundrySoonText(defaultState("f-pral-nic")), LAUNDRY_SOON);
});

test("Pralnia PR3: poranne teksty — liczby koszy po polsku i pranie, które wyschło w nocy", () => {
  const texts = (events) => morningLines(events).map((line) => line.text);
  assert.deepEqual(texts([{ type: "laundry", count: 1, who: ["henio"] }]), [
    `Pralnia pod Bąbelkiem: 1 nowy kosz z praniem (${FRIENDS.henio.name.split(" ").pop()}).`,
  ]);
  assert.match(
    texts([{ type: "laundry", count: 3, who: ["henio", "ola", "henio"] }])[0],
    /: 3 nowe kosze z praniem \(/,
  );
  assert.match(texts([{ type: "laundry", count: 5, who: ["henio"] }])[0], /: 5 nowych koszy z praniem/);
  assert.deepEqual(texts([{ type: "laundryNight", count: 1 }]), [
    "W nocy wyschło pranie z 1 kosza — czeka na ladzie w pralni.",
  ]);
  assert.deepEqual(texts([{ type: "laundryNight", count: 2 }]), [
    "W nocy wyschło pranie z 2 koszy — czeka na ladzie w pralni.",
  ]);
});

test("Pralnia PR3: wnętrze — lada przy wejściu, balia pod ścianą, deska na środku, sznurek na podwórku; drogi do wszystkiego", () => {
  const state = openLaundry();
  const scene = sceneFor("pralnia", state);
  assert.equal(scene, sceneFor("pralnia", openLaundry()), "scena z pamięci");
  assert.deepEqual(
    [scene.kind, scene.w, scene.h, scene.walls, scene.yard, scene.spots, scene.exitTo],
    ["pralnia", LAUNDRY_W, 9, LAUNDRY_WALLS, LAUNDRY_YARD, 4, "miasto"],
  );
  assert.deepEqual([LAUNDRY_W, LAUNDRY_YARD, LAUNDRY_WALLS, LINE_X], [22, 14, 3, 16]);
  assert.deepEqual(scene.door, laundryBuilding().door);
  assert.deepEqual(scene.entry, { x: 2, y: 7 });
  const kinds = Object.fromEntries(scene.objects.map((object) => [object.id, object.kind]));
  assert.deepEqual(kinds, {
    wyjscie: "exit",
    lada: "counter",
    "pralka-1": "washer",
    suszarka: "dryer",
    deska: "ironing",
    maszyna: "sewing",
    sznurek: "line",
    "robot-srubka": "robot",
    "robot-trybik": "robot",
    "robot-zebatka": "robot",
  });
  assert.equal(scene.objects.find((object) => object.id === "lada").w, COUNTER.w);
  assert.ok(walkable(scene, state, scene.entry.x, scene.entry.y), "wejście");
  for (const object of scene.objects) {
    assert.ok(object.x >= 0 && object.x + object.w <= scene.w && object.y < scene.h, object.id);
    if (object.requires) continue;
    const stand = standTile(scene, state, object.x, object.y);
    assert.ok(stand, `${object.id}: gdzie stanąć`);
    assert.ok(findPath(scene, state, scene.entry, stand), `${object.id}: droga od wejścia`);
  }
  // Suszarka i maszyna do szycia stoją dopiero po ulepszeniu (PR5) — wcześniej to zwykła podłoga.
  assert.notEqual(spotAt(scene, state, 12, LAUNDRY_WALLS)?.object?.id, "suszarka");
  // Sznurek — na podwórku; lada — przy drzwiach; balie pod tylną ścianą.
  const line = scene.objects.find((object) => object.id === "sznurek");
  assert.ok(line.x >= LAUNDRY_YARD && line.x + line.w <= LAUNDRY_W);
  assert.deepEqual(WASHER_X, [6, 8, 10]);
  // Więcej pralek, suszarka i większa lada — inna scena (klucz poziomów); miejsca na kosze rosną.
  const big = openLaundry({ levels: { pralki: 2, suszarka: 1, maszyna: 1, lada: 2 } });
  const bigScene = sceneFor("pralnia", big);
  assert.notEqual(bigScene, scene);
  assert.equal(bigScene.id, "pralnia-3-1-1-2");
  assert.equal(bigScene.spots, 8);
  assert.equal(bigScene.objects.filter((object) => object.kind === "washer").length, 3);
  assert.equal(laundryScene({ pralki: 9 }).objects.filter((object) => object.kind === "washer").length, 3);
  for (const object of bigScene.objects) {
    const stand = standTile(bigScene, big, object.x, object.y);
    assert.ok(stand && findPath(bigScene, big, bigScene.entry, stand), `${object.id}: droga (pełna pralnia)`);
  }
  // Miejsca koszy: 4 na ladzie, dalsze na półce nad ladą.
  assert.deepEqual(counterSpot(0), [0.5, COUNTER.y + 0.42]);
  assert.deepEqual(counterSpot(5), [1.5, LAUNDRY_WALLS - 0.95]);
});

test("Pralnia PR3: rysunki — wnętrze w każdą pogodę, kosze, balia, pralki i sznurek w każdym kroku bez złych liczb", () => {
  for (const weather of WEATHERS)
    for (const levels of [{}, { pralki: 2, suszarka: 1, maszyna: 1, lada: 2 }]) {
      const state = openLaundry({ levels });
      state.weather.today = weather;
      const context = fakeContext();
      drawInterior(context, sceneFor("pralnia", state), state);
      assert.equal(context.calls.bad, 0, `${weather}`);
      assert.ok(context.calls.text.includes("Pralnia pod Bąbelkiem"));
    }
  // Kosze w każdym kroku: na ladzie, w balii, mokre, na sznurku (słońce i deszcz), suche, gotowe.
  const state = openLaundry();
  const scene = sceneFor("pralnia", state);
  const ids = ["k-lada", "k-pranie", "k-mokre", "k-sznurek", "k-gotowe"].map(
    (id, index) => addBasket(state, { id, items: CLOTHES_IDS.slice(index * 2, index * 2 + 4) }).id,
  );
  assert.equal(laundryAnimated(state), false);
  for (const id of ids.slice(1)) sortBasket(state, id, 0);
  washBasket(state, "k-sznurek");
  laundryTick(state, 30);
  hangBasket(state, "k-sznurek", "sznurek");
  washBasket(state, "k-mokre");
  laundryTick(state, 30);
  washBasket(state, "k-pranie");
  assert.equal(laundryAnimated(state), true);
  const stages = (time) => {
    const context = fakeContext();
    drawLaundryActors(context, scene, state, time);
    assert.equal(context.calls.bad, 0, `czas ${time}`);
    return context.calls.fill;
  };
  assert.ok(stages(0) > 50);
  assert.ok(stages(3.7) > 50);
  state.weather.today = "deszcz";
  laundryTick(state, 5);
  stages(1.2);
  // Wszystko gotowe — znaczki „gotowe” migają (pralnia dalej się rusza).
  const dry = openLaundry();
  const ready = addBasket(dry);
  washAndDry(dry, ready.id);
  assert.equal(basketById(dry, ready.id).stage, "gotowe");
  assert.equal(laundryAnimated(dry), true);
  const counter = fakeContext();
  drawLaundryActors(counter, sceneFor("pralnia", dry), dry, 2);
  assert.equal(counter.calls.bad, 0);
  // Karteczki koszy: na czas — zielona, ostatni dzień — żółta, po terminie — różowa.
  const basket = { due: 10 };
  assert.deepEqual(
    [basketTag(basket, 8), basketTag(basket, 10), basketTag(basket, 11)],
    ["#c8f0c0", "#fff1a8", "#ffc2d1"],
  );
  // Pojedyncze rysunki: każda z 14 rzeczy (sucha i mokra), kosze, balia, pralki trzech poziomów.
  assert.deepEqual(Object.keys(CLOTHES_LOOK).sort(), [...CLOTHES_IDS].sort());
  for (const id of CLOTHES_IDS)
    for (const wet of [false, true]) {
      const context = fakeContext();
      drawClothing(context, id, 0.5, 0.5, 0.86, { angle: 0.2, wet });
      assert.equal(context.calls.bad, 0, id);
      assert.ok(context.calls.fill >= 2, `${id}: coś narysowane`);
    }
  const pieces = fakeContext();
  drawBasket(pieces, 1, 2, 0.8, { items: ["czapka", "recznik", "skarpetki"], tag: "#fff1a8" });
  drawBasket(pieces, 1, 2, 0.8, { ready: true });
  drawTub(pieces, 6, 3, { washing: true, time: 1.5 });
  drawTub(pieces, 6, 3);
  for (const level of [1, 2, 3]) drawWasher(pieces, 6, 3, level, { washing: level === 2, time: 0.4 });
  assert.equal(pieces.calls.bad, 0);
});

test("Pralnia PR3: arkusz — termin, nazwy rzeczy klienta, życzenia, przyciski „Dalej” i gdzie jest kosz", () => {
  assert.deepEqual(
    [5, 4, 3, 2].map((due) => dueText({ due }, 4)),
    ["na jutro", "na dziś", "po terminie", "po terminie"],
  );
  assert.equal(dueText({ due: 7 }, 4), "za 3 dni");
  assert.equal(clientGenitive("henio"), "Henia");
  assert.equal(clientGenitive("nikt"), "klienta");
  assert.equal(clothesName("nikt", "recznik"), CLOTHES.recznik.name);
  for (const [who, client] of Object.entries(CLIENTS))
    for (const [id, name] of Object.entries(client.names || {})) assert.equal(clothesName(who, id), name);
  assert.deepEqual(wishTexts({ wants: { iron: true, scent: "lawenda", mend: true } }), [
    "prasowanie",
    `zapach: ${itemInfo("plon:lawenda").name}`,
    "cerowanie",
  ]);
  assert.deepEqual(wishTexts({ wants: { iron: false, scent: null, mend: false } }), []);
  const state = openLaundry();
  assert.deepEqual(
    ["sort", "wash", "hang", "iron", "mend", "deliver", "wait"].map((step) => stepLabel(state, step)),
    ["Sortuj", "Do balii", "Na sznurek", "Prasuj", "Ceruj", "Wydaj", "Czekaj"],
  );
  const machines = openLaundry({ levels: { pralka: 1, suszarka: 1 } });
  assert.equal(stepLabel(machines, "wash"), "Do pralki");
  assert.equal(stepLabel(machines, "hang"), "Do suszarki");
  // Kosz przez wszystkie kroki — opis zawsze jedną linijką po polsku.
  const basket = addBasket(state, { wants: { iron: true, scent: null, mend: false } });
  const seen = [];
  const note = () => seen.push(stageText(state, basketById(state, basket.id)));
  note();
  sortBasket(state, basket.id, 0);
  note();
  washBasket(state, basket.id);
  note();
  laundryTick(state, 30);
  note();
  hangBasket(state, basket.id, "sznurek");
  note();
  laundryTick(state, 30);
  note();
  ironBasket(state, basket.id);
  note();
  assert.equal(seen[0], "Na ladzie — do posortowania.");
  assert.equal(seen[1], "Posortowany — czeka na pranie.");
  assert.match(seen[2], /^W balii — jeszcze \d+ s\.$/);
  assert.equal(seen[3], "Uprane, mokre — powieś na sznurku.");
  assert.match(seen[4], /^Schnie na sznurku — jeszcze \d+ s\.$/);
  assert.equal(seen[5], "Suche — zostało życzenie klienta.");
  assert.equal(seen[6], "Gotowe do wydania!");
  // W deszcz pranie na sznurku nie schnie (uwaga właściciela z 2026-12-15).
  const rain = openLaundry();
  rain.weather.today = "deszcz";
  const wet = addBasket(rain);
  sortBasket(rain, wet.id, 0);
  washBasket(rain, wet.id);
  laundryTick(rain, 30);
  hangBasket(rain, wet.id, "sznurek");
  laundryTick(rain, 300);
  assert.equal(
    stageText(rain, basketById(rain, wet.id)),
    "Na sznurku — pada deszcz, pranie nie schnie. Poczeka, aż przestanie padać.",
  );
  for (const text of seen) assert.doesNotMatch(text, EMOJI);
});

test("Pralnia PR3: podpowiedzi w pralni, muzyka „farma-pralnia” i kartka „wkrótce” na zamkniętej pralni", () => {
  const state = openLaundry();
  assert.match(hintFor(state, { place: "pralnia" }), /^Lada pusta/);
  const basket = addBasket(state);
  assert.match(hintFor(state, { place: "pralnia" }), /^Stuknij ladę, balię albo sznurek/);
  sortBasket(state, basket.id, 0);
  washBasket(state, basket.id);
  laundryTick(state, 30);
  assert.match(hintFor(state, { place: "pralnia" }), /powieś je na sznurku/);
  hangBasket(state, basket.id, "sznurek");
  laundryTick(state, 30);
  assert.match(hintFor(state, { place: "pralnia" }), /^Kosz gotowy!/);
  assert.equal(SCENE_MUSIC.pralnia, "farma-pralnia");
  assert.match(LAUNDRY_SOON, /Pralnia pod Bąbelkiem — wkrótce otwarcie!/);
});

/** Pranie kosza `id` w wietrzny dzień aż do połowy schnięcia na sznurku. → wydarzenia z sznurka. */
function windyLine(state, id) {
  state.weather.today = "wiatr";
  sortBasket(state, id, 0);
  washBasket(state, id);
  laundryTick(state, 30);
  assert.equal(hangBasket(state, id, "sznurek").ok, true);
  return laundryTick(state, 6);
}

/** Farma z otwartą pralnią, na której wiatr porwie skarpetkę z kosza (pierwsze ziarno, które trafia). */
function sockFarm() {
  for (let index = 0; index < 40; index += 1) {
    const state = defaultState(`f-pral-sock${index}`);
    state.day = 41;
    state.levels.pralnia = 1;
    const live = loadState(JSON.parse(JSON.stringify(state)));
    const basket = addBasket(live, { items: ["skarpetki", "koszula", "recznik", "czapka"] });
    const events = windyLine(live, basket.id);
    if (events.some((event) => event.type === "sock")) return { state: live, basket, events };
  }
  throw new Error("żadne ziarno nie porwało skarpetki");
}

test("Pralnia PR4: wiatr porywa skarpetkę z sznurka — leży na podwórku, wstrzymuje wydanie, Sówka ją łapie", () => {
  const { state, basket, events } = sockFarm();
  assert.deepEqual(events, [{ type: "sock", id: basket.id }]);
  const sock = sockOf(state);
  assert.equal(sock.basket, basket.id);
  assert.ok(SOCK.spots.some(([x, y]) => x === sock.x && y === sock.y));
  assert.ok(sockAt(state, sock.x, sock.y));
  assert.equal(sockAt(state, sock.x + 1, sock.y), false);
  // Raz na miejsce na sznurku i najwyżej jedna naraz.
  assert.deepEqual(laundryTick(state, 1), []);
  assert.equal(blowSock(state, basket.id), null);
  // Pranie schnie dalej; suche czeka na skarpetkę (bez wydania).
  laundryTick(state, 30);
  assert.equal(basketById(state, basket.id).stage, "gotowe");
  assert.equal(nextStep(state, basketById(state, basket.id)), "sock");
  assert.equal(stepLabel(state, "sock"), "Złap skarpetkę");
  assert.match(stageText(state, basketById(state, basket.id)), /brakuje tylko skarpetki/);
  assert.match(hintFor(state, { place: "pralnia" }), /^Wiatr porwał skarpetkę!/);
  assert.deepEqual(deliverBasket(state, basket.id), { ok: false, reason: "skarpetka" });
  // Zapis i wczytanie — skarpetka zostaje na swoim kafelku.
  const back = loadState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(sockOf(back), sock);
  // Złapana — kosz do wydania.
  assert.deepEqual(catchSock(state), { ok: true, id: basket.id });
  assert.equal(sockOf(state), null);
  assert.deepEqual(catchSock(state), { ok: false, reason: "brak-skarpetki" });
  assert.equal(nextStep(state, basketById(state, basket.id)), "deliver");
  assert.equal(deliverBasket(state, basket.id).ok, true);
  // Noc: niezłapana skarpetka wraca sama (nic nie ginie).
  const night = sockFarm().state;
  assert.ok(sockOf(night));
  const { state: morning } = advanceDay(night);
  assert.equal(sockOf(morning), null);
  // Każde miejsce lądowania to wolna trawa podwórka pralni (Sówka do niego doleci).
  const scene = sceneFor("pralnia", morning);
  for (const [x, y] of SOCK.spots) {
    assert.ok(x >= LAUNDRY_YARD && x < LAUNDRY_W, `${x},${y}`);
    assert.ok(walkable(scene, morning, x, y), `${x},${y}`);
    assert.ok(findPath(scene, morning, scene.entry, { x, y }), `${x},${y}: droga`);
  }
});

test("Pralnia PR4: skarpetki nie ma bez wiatru, bez skarpetek w koszu i z koszem, którego nie ma", () => {
  let windy = 0;
  for (let index = 0; index < 12; index += 1) {
    const state = openLaundry();
    state.seed = `f-pral-calm${index}`;
    const socks = addBasket(state, { items: ["skarpetki", "recznik", "czapka", "koszula"] });
    sortBasket(state, socks.id, 0);
    washBasket(state, socks.id);
    laundryTick(state, 30);
    hangBasket(state, socks.id, "sznurek");
    state.weather.today = "slonce";
    assert.deepEqual(laundryTick(state, 30), [{ type: "dried", id: socks.id, machine: "sznurek" }]);
    // Wiatr, ale bez skarpetek — nic nie fruwa.
    const plain = addBasket(state, { items: ["koszula", "recznik", "czapka", "obrus"] });
    windy += windyLine(state, plain.id).filter((event) => event.type === "sock").length;
  }
  assert.equal(windy, 0);
  // Zapis: skarpetka z koszem, którego nie ma, albo bez kafelka — znika; stary zapis bez pola — null.
  const state = openLaundry();
  const basket = addBasket(state, { items: ["skarpetki", "koszula", "recznik", "czapka"] });
  for (const [sock, kept] of [
    [{ basket: basket.id, x: 18, y: 6 }, true],
    [{ basket: "k999", x: 18, y: 6 }, false],
    [{ basket: basket.id, x: "18", y: 6 }, false],
    ["skarpetka", false],
  ]) {
    const saved = JSON.parse(JSON.stringify(state));
    saved.pralnia.sock = sock;
    assert.equal(Boolean(sockOf(loadState(saved))), kept, JSON.stringify(sock));
  }
  const old = JSON.parse(JSON.stringify(state));
  delete old.pralnia.sock;
  assert.equal(loadState(old).pralnia.sock, null);
});

test("Pralnia PR4: żelazko — 2 przejścia z duszą, 1 parowe, magiel bez minigry; gwiazdki za sortowanie z błędem", () => {
  assert.deepEqual(
    [0, 1, 2].map((zelazko) => ironSwipes(openLaundry({ levels: { zelazko } }))),
    [2, 1, 0],
  );
  const state = openLaundry();
  const clean = addBasket(state);
  const messy = addBasket(state);
  sortBasket(state, clean.id, 0);
  sortBasket(state, messy.id, 3);
  assert.equal(basketStars(basketById(state, clean.id)), 3);
  assert.equal(basketStars(basketById(state, messy.id)), 2);
  assert.equal(basketById(state, messy.id).sorted, 3);
  assert.equal(sortBasket(state, messy.id, 0).ok, false);
});

test("Pralnia PR4: sortowanie — koszyk każdej rzeczy, śmieszne dymki bez emoji, podsumowanie po polsku", () => {
  for (const id of CLOTHES_IDS) assert.ok(WASH_COLOR_IDS.includes(sortBin(id)), id);
  assert.equal(sortBin("nieznane"), "kolorowe");
  const texts = [
    sortOops("Sweterek", "sweterek", "kolorowe"),
    sortOops("Koszula", "koszula", "delikatne"),
    sortOops("Skarpetki", "skarpetki", "biale"),
    sortOops("Ręcznik", "recznik", "kolorowe"),
  ];
  assert.match(texts[0], /^Ups! Sweterek to delikatne pranie/);
  assert.match(texts[1], /^Koszula\? To nie jest delikatne pranie/);
  assert.match(texts[2], /^Ups! Skarpetki w białym praniu\?/);
  assert.match(texts[3], /^Ups! Ręcznik w kolorowym praniu\?/);
  for (const text of texts) assert.doesNotMatch(text, EMOJI);
  assert.match(sortSummary(0, "Henia"), /^Posortowane bez błędu — gwiazdka za sortowanie! Kosz Henia/);
  assert.match(sortSummary(1, "Henia"), /^Posortowane — 1 błąd, tym razem bez gwiazdki/);
  assert.match(sortSummary(3, "Henia"), /— 3 błędy,/);
  assert.match(sortSummary(5, "Henia"), /— 5 błędów,/);
  assert.match(sortSummary(2, "Henia", true), /Tęczowa pralka nie farbuje: gwiazdka zostaje!/);
});

test("Pralnia PR4: prasowanie — 4–6 zagnieceń z ziarnem kosza, przejścia żelazkiem, dotknięcie też się liczy", () => {
  const counts = new Set();
  for (let index = 1; index <= 30; index += 1) {
    const basket = { id: `k${index}`, day: 41, items: ["koszula"] };
    const creases = creasesFor(basket, 2);
    counts.add(creases.length);
    assert.ok(creases.length >= 4 && creases.length <= 6);
    assert.deepEqual(creasesFor(basket, 2), creases, "te same przy każdym otwarciu");
    for (const crease of creases) {
      assert.ok(crease.x > 0.5 && crease.x < IRON_W - 0.5 && crease.y > 0.4 && crease.y < IRON_H - 0.4);
      assert.equal(crease.left, 2);
    }
    for (const [at, crease] of creases.entries())
      for (const other of creases.slice(at + 1)) assert.ok(Math.hypot(crease.x - other.x, crease.y - other.y) >= 0.34);
  }
  assert.ok(counts.size >= 2, "różna liczba zagnieceń");
  // Dotknięcie każdego zagniecenia (palec w górę po każdym): z duszą — dwa razy, parowe — raz.
  const basket = { id: "k7", day: 41, items: ["koszula"] };
  const tapAll = (creases) =>
    creases.reduce((smoothed, crease) => {
      const done = ironStroke(creases, crease, crease);
      ironRelease(creases);
      return smoothed + done;
    }, 0);
  const soul = creasesFor(basket, 2);
  assert.equal(tapAll(soul), 0);
  assert.equal(ironDone(soul), false);
  assert.ok(soul.every((crease) => crease.left === 1));
  assert.equal(tapAll(soul), soul.length);
  assert.equal(ironDone(soul), true);
  const steam = creasesFor(basket, 1);
  assert.equal(tapAll(steam), steam.length);
  assert.equal(ironDone(steam), true);
  // Przeciągnięcie tam i z powrotem przez zagniecenie — dwa przejścia (szybki ruch też: punkty co pół promienia).
  const one = [{ x: 1.5, y: 1, angle: 0, left: 2, inside: false }];
  assert.equal(ironStroke(one, { x: 0.2, y: 1 }, { x: 2.8, y: 1 }), 0);
  assert.equal(one[0].left, 1);
  assert.equal(ironStroke(one, { x: 2.8, y: 1 }, { x: 0.2, y: 1 }), 1);
  assert.equal(one[0].left, 0);
  // Ruch obok (dalej niż promień) — nic.
  const miss = [{ x: 1.5, y: 1, angle: 0, left: 2, inside: false }];
  ironStroke(miss, { x: 0.2, y: 1 + IRON_RADIUS * 1.2 }, { x: 2.8, y: 1 + IRON_RADIUS * 1.2 });
  assert.equal(miss[0].left, 2);
  // Dotknięcie (bez ruchu) to jedno przejście; trzymanie palca w miejscu — nie liczy się drugi raz.
  const taps = creasesFor(basket, 2);
  const [first] = taps;
  ironStroke(taps, first, first);
  ironStroke(taps, first, first);
  assert.equal(first.left, 1);
  ironRelease(taps);
  ironStroke(taps, first, first);
  assert.equal(first.left, 0);
  // Na desce — płaska rzecz z kosza (skarpetki i czapka na końcu).
  assert.equal(ironedItem({ items: ["skarpetki", "czapka", "recznik", "koszula"] }), "koszula");
  assert.equal(ironedItem({ items: ["skarpetki", "czapka"] }), "czapka");
  assert.equal(ironedItem({ items: ["nieznane", "skarpetki"] }), "skarpetki");
});

test("Pralnia PR4: rysunki — żelazko, zagniecenia, jedna skarpetka i skarpetka na podwórku bez złych liczb", () => {
  const context = fakeContext();
  drawIron(context, 1.5, 1, 0.55);
  drawIron(context, 1.5, 1, 0.55, { steamy: true, steam: true });
  drawCrease(context, 1, 1, 0.36, 0.4, 1);
  drawCrease(context, 1, 1, 0.36, -0.4, 0.5);
  drawCrease(context, 1, 1, 0.36, 0, 0);
  drawClothing(context, "skarpetki", 0.5, 0.5, 0.6, { single: true });
  assert.equal(context.calls.bad, 0);
  const { state } = sockFarm();
  assert.equal(laundryAnimated(state), true);
  for (const time of [0, 1.7]) {
    const actors = fakeContext();
    drawLaundryActors(actors, sceneFor("pralnia", state), state, time);
    assert.equal(actors.calls.bad, 0);
  }
});

test("Pralnia PR4: ikonki SVG — trzy koszyki sortowania i trzy życzenia, kontur i błysk, bez emoji, każda inna", () => {
  const icons = [
    ...WASH_COLOR_IDS.map((bin) => sortBinIcon(bin)),
    ...["iron", "scent", "mend"].map((wish) => wishIcon(wish)),
  ];
  for (const svg of icons) {
    assert.match(svg, /^<svg/);
    assert.match(svg, /#3b2f4a/);
    assert.match(svg, /fill="#fff" opacity="\.85"/);
    assert.doesNotMatch(svg, EMOJI);
    assert.doesNotMatch(svg, /NaN|undefined/);
  }
  assert.equal(new Set(icons).size, icons.length);
});

// ---------- PR5: ulepszenia pralni (Analiza 10, rozdz. 5.6) ----------

// Klucze ofert sklepu.
const offerKeys = (state, shop) => shopOffers(state, shop).map((offer) => offer.key);

test("Pralnia PR5: ulepszenia w Warsztacie i Stolarni — dopiero po odnowieniu, druga pralka po pralce, maszyna od Rangi 3", () => {
  const closed = defaultState("f-pral5");
  closed.day = 41;
  closed.town.hearts = 15;
  for (const id of ["pralka", "pralki", "suszarka", "maszyna", "lada", "szyld"])
    assert.equal(upgradeAvailable(closed, id), false, id);
  const state = openLaundry({ hearts: 8 });
  state.money = 200000;
  const warsztat = offerKeys(state, "warsztat");
  for (const key of ["ulepszenie:pralka", "ulepszenie:suszarka"]) assert.ok(warsztat.includes(key), key);
  // Druga pralka — dopiero gdy zamiast balii stoi pralka; maszyna do szycia — od Rangi 3.
  assert.equal(warsztat.includes("ulepszenie:pralki"), false);
  assert.equal(warsztat.includes("ulepszenie:maszyna"), false);
  const stolarnia = offerKeys(state, "stolarnia");
  for (const key of ["ulepszenie:lada", "ulepszenie:szyld"]) assert.ok(stolarnia.includes(key), key);
  const named = (shop, id) => shopOffers(state, shop).find((offer) => offer.id === id);
  assert.equal(named("warsztat", "pralka").name, "Pralka");
  assert.equal(named("warsztat", "pralka").price, 3000);
  assert.equal(named("warsztat", "suszarka").name, "Suszarka bębnowa");
  assert.equal(named("stolarnia", "lada").name, "Większa lada (6 koszy)");
  assert.equal(named("stolarnia", "szyld").name, "Szyld z bąbelkiem (+1 kosz dziennie)");
  assert.deepEqual(named("stolarnia", "szyld").cost.anyCategory, { kwiat: 15 });
  assert.equal(upgradeName("lada", 2), "Lada z półkami (8 koszy)");
  assert.equal(upgradeName("pralka", 4), "Tęczowa pralka");
  assert.equal(upgradeName("pralki", 2), "Trzecia pralka");
  // Zamówienie — gotowe następnego ranka (jak inne ulepszenia).
  assert.equal(buy(state, "warsztat", "ulepszenie:pralka").ok, true);
  assert.equal(washerOf(state).name, "Balia z tarką");
  applyPending(state);
  assert.equal(state.levels.pralka, 1);
  assert.equal(washerOf(state).seconds, WASHERS[1].seconds);
  assert.equal(named("warsztat", "pralki").name, "Druga pralka");
  // Bąbelkowa pralka — 10 rud srebra z plecaka.
  state.levels.pralka = 2;
  const bubbly = buy(state, "warsztat", "ulepszenie:pralka");
  assert.equal(bubbly.ok, false);
  assert.ok(bubbly.missing.includes("ruda:srebro"));
  state.bag["ruda:srebro"] = 12;
  assert.equal(buy(state, "warsztat", "ulepszenie:pralka").ok, true);
  assert.equal(state.bag["ruda:srebro"], 2);
  // Ranga 3 — maszyna do szycia w Warsztacie.
  state.town.hearts = 15;
  assert.ok(offerKeys(state, "warsztat").includes("ulepszenie:maszyna"));
  assert.equal(named("warsztat", "maszyna").price, 6000);
});

test("Pralnia PR5: poziomy działają — czasy pralek, druga i trzecia pralka, suszarka w deszcz, lada i szyld", () => {
  for (let level = 0; level < WASHERS.length; level += 1) {
    const state = openLaundry({ levels: { pralka: level } });
    const basket = addBasket(state, { sorted: 0, stage: "lada" });
    const washed = washBasket(state, basket.id);
    assert.equal(washed.ok, true);
    assert.equal(washed.seconds, WASHERS[level].seconds);
  }
  // Trzy pralki — trzy kosze pierze się naraz, czwarty czeka.
  const three = openLaundry({ levels: { pralka: 1, pralki: 2 } });
  assert.equal(washerCount(three), 3);
  const baskets = [0, 1, 2, 3].map(() => addBasket(three, { sorted: 0 }));
  assert.deepEqual(
    baskets.map((basket) => washBasket(three, basket.id).ok),
    [true, true, true, false],
  );
  assert.equal(sceneFor("pralnia", three).objects.filter((object) => object.kind === "washer").length, 3);
  // Suszarka bębnowa w deszcz — schnie mimo pogody; szafa suszarnicza — dwa kosze naraz.
  const rainy = openLaundry({ levels: { suszarka: 1 } });
  rainy.weather.today = "deszcz";
  const wet = addBasket(rainy, { sorted: 0, stage: "mokre" });
  const hung = hangBasket(rainy, wet.id, "suszarka");
  assert.equal(hung.ok, true);
  assert.equal(hung.seconds, DRYERS[1].seconds);
  laundryTick(rainy, DRYERS[1].seconds);
  assert.equal(basketById(rainy, wet.id).stage, "gotowe");
  assert.equal(dryerSpots(openLaundry({ levels: { suszarka: 2 } })), 2);
  // Lada z półkami — 8 miejsc; szyld z bąbelkiem — o 1 kosz więcej rano.
  assert.equal(counterSpots(openLaundry({ levels: { lada: 1 } })), 6);
  assert.equal(counterSpots(openLaundry({ levels: { lada: 2 } })), 8);
  assert.equal(morningCount(openLaundry({ levels: { szyld: 1 } })), morningCount(openLaundry()) + 1);
});

test("Pralnia PR5: Kuźnia — żelazko parowe i magiel od razu, ruda z plecaka i skrzyni, potem 1 przejście albo bez minigry", () => {
  const closed = defaultState("f-pral5k");
  closed.day = 41;
  assert.equal(forgeOffers(closed).iron, null);
  assert.equal(forgeIron(closed).reason, "zablokowane");
  const state = openLaundry();
  state.money = 50000;
  const offer = forgeOffers(state).iron;
  assert.equal(offer.name, "Żelazko z duszą");
  assert.equal(offer.next.name, "Żelazko parowe");
  assert.deepEqual(offer.next.cost.ore, IRON_COSTS[1].ore);
  assert.equal(offer.next.cost.money, 3500);
  assert.equal(forgeIron(state).reason, "brak-rudy");
  state.bag["ruda:miedz"] = 4;
  state.chest["ruda:miedz"] = 10;
  const steam = forgeIron(state);
  assert.deepEqual(steam, { ok: true, level: 1, name: "Żelazko parowe" });
  assert.equal(state.money, 46500);
  assert.equal(state.bag["ruda:miedz"] || 0, 0);
  assert.equal(state.chest["ruda:miedz"], 4);
  assert.equal(ironSwipes(state), 1);
  assert.equal(nextIron(state).name, "Magiel");
  state.bag["ruda:srebro"] = 10;
  assert.equal(forgeIron(state).ok, true);
  assert.equal(ironSwipes(state), 0);
  assert.equal(forgeIron(state).reason, "juz-jest");
  assert.equal(forgeOffers(state).iron.next, null);
  assert.equal(forgeOffers(state).iron.name, "Magiel");
  // Poziom żelazka zostaje w zapisie i nie przekracza magla.
  state.levels.zelazko = 9;
  assert.equal(loadState(JSON.parse(JSON.stringify(state))).levels.zelazko, 2);
});

test("Pralnia PR5: szpulka nici w Gniazdku po odnowieniu — 20 Dziupaków, cerowanie maszyną do szycia", () => {
  const closed = defaultState("f-pral5n");
  closed.day = 41;
  closed.town.hearts = 8;
  assert.equal(offerKeys(closed, "gniazdko").includes("nici"), false);
  const state = openLaundry({ levels: { maszyna: 1 } });
  state.money = 100;
  const thread = shopOffers(state, "gniazdko").find((offer) => offer.key === "nici");
  assert.equal(thread.name, "Szpulka nici");
  assert.equal(thread.price, 20);
  assert.equal(thread.group, "pralnia");
  assert.equal(itemInfo("nici").name, "Szpulka nici");
  assert.equal(buy(state, "gniazdko", "nici").ok, true);
  assert.equal(state.money, 80);
  assert.equal(state.bag.nici, 1);
  const basket = addBasket(state, {
    sorted: 0,
    stage: "suche",
    wants: { iron: false, scent: null, mend: true },
  });
  assert.deepEqual(mendBasket(state, basket.id), { ok: true, used: "nici" });
  assert.equal(state.bag.nici || 0, 0);
});

test("Pralnia PR5: rysunki — pralki 1–4, suszarki z praniem, maszyna, magiel, szyld i ikony w sklepach bez złych liczb", () => {
  const context = fakeContext();
  for (let level = 1; level <= 4; level += 1) drawWasher(context, 6, 3, level, { washing: true, time: 1.2 });
  drawDryer(context, 12, 3, 1, { loads: ["sweterek"], time: 0.7 });
  drawDryer(context, 12, 3, 2, { loads: ["koszula", null], time: 0.7 });
  drawDryer(context, 12, 3, 2);
  drawSewingMachine(context, 11, 6);
  drawMangle(context, 7, 6, 2);
  drawBubbleSign(context, 35.5, 2.8);
  drawLaundry(context, 33, 4.95, 5, { open: true, sign: true });
  paintSpool(context);
  const gear = [
    ...[1, 2, 3, 4].map((level) => `pralka-${level}`),
    "pralki",
    "suszarka-1",
    "suszarka-2",
    "maszyna",
    "lada-1",
    "lada-2",
    "szyld",
    "zelazko",
    "zelazko-parowe",
    "magiel",
  ];
  for (const id of gear) {
    assert.equal(paintLaundryGear(context, id), true, id);
    assert.equal(paintItemIcon(context, itemInfo(`sprzet:${id}`)), true, id);
  }
  assert.equal(paintLaundryGear(context, "pralka-0"), false);
  assert.equal(paintLaundryGear(context, "nieznane"), false);
  assert.equal(paintItemIcon(context, itemInfo("nici")), true);
  assert.equal(context.calls.bad, 0);
  // Wnętrze z każdym ulepszeniem (żelazko z duszą, parowe, magiel) i suszarka w ruchu.
  for (const zelazko of [0, 1, 2]) {
    const state = openLaundry({
      levels: { pralka: 3, pralki: 2, suszarka: 2, maszyna: 1, lada: 2, szyld: 1, zelazko },
    });
    const scene = sceneFor("pralnia", state);
    const room = fakeContext();
    drawInterior(room, scene, state);
    assert.equal(room.calls.bad, 0);
    const wet = addBasket(state, { sorted: 0, stage: "mokre" });
    assert.equal(hangBasket(state, wet.id, "suszarka").ok, true);
    assert.equal(laundryAnimated(state), true);
    const actors = fakeContext();
    drawLaundryActors(actors, scene, state, 2.5);
    assert.equal(actors.calls.bad, 0);
  }
});

test("Pralnia PR5: arkusz i teksty — „Do suszarki” tylko z wolnym miejscem, poranek maszyny i szyldu, podpowiedź z pralką", () => {
  const state = openLaundry({ levels: { pralka: 1, suszarka: 1 } });
  assert.equal(stepLabel(state, "hang"), "Do suszarki");
  assert.equal(stepLabel(state, "wash"), "Do pralki");
  const first = addBasket(state, { sorted: 0, stage: "mokre" });
  assert.equal(hangBasket(state, first.id, "suszarka").ok, true);
  assert.equal(stepLabel(state, "hang"), "Na sznurek");
  assert.equal(stepLabel(openLaundry(), "hang"), "Na sznurek");
  const texts = morningLines([
    { type: "upgrade", id: "maszyna", level: 1 },
    { type: "upgrade", id: "szyld", level: 1 },
  ]).map((line) => line.text);
  assert.ok(texts.includes("Gotowe: Maszyna do szycia."));
  assert.ok(texts.some((text) => text.includes("szpulka nici")));
  assert.ok(texts.some((text) => text.includes("o 1 kosz więcej")));
  const hintState = openLaundry({ levels: { pralka: 1 } });
  addBasket(hintState);
  assert.match(hintFor(hintState, { place: "pralnia" }), /pralkę/);
  assert.match(hintFor(openLaundry(), { place: "pralnia" }), /Lada pusta/);
});

// ---------- PR6: sowy-roboty ----------

/** Czy robot `id` zacina się w dniu `day` (rzut z ziarnem dnia — jak w `robotsWork`). */
const jamsOn = (state, id, day) => createRng(`farma:${state.seed}:${day}:robot:${id}`).chance(ROBOT_JAM);

/** Pierwszy dzień od `from`, w którym żaden robot (albo — `jam` — robot `id`) się nie zacina / zacina. */
function robotDay(state, { from = 41, id = null, jam = false } = {}) {
  for (let day = from; day < from + 400; day += 1)
    if (id ? jamsOn(state, id, day) === jam : ROBOT_IDS.every((robot) => !jamsOn(state, robot, day))) return day;
  throw new Error("brak dnia");
}

test("Pralnia PR6: sowy-roboty w Warsztacie — trzy po odnowieniu, Dziupaki i ruda, gotowe rano; zapis robots bez strat", () => {
  assert.deepEqual(ROBOT_IDS, ["trybik", "zebatka", "srubka"]);
  assert.deepEqual(
    ROBOT_IDS.map((id) => [ROBOTS[id].name, ROBOTS[id].she]),
    [
      ["Trybik", false],
      ["Zębatka", true],
      ["Śrubka", true],
    ],
  );
  for (const id of ROBOT_IDS) assert.match(ROBOTS[id].color, /^#[0-9a-f]{6}$/);
  assert.ok(ROBOT_JAM > 0 && ROBOT_JAM < 0.5, "zacięcie raz na kilka dni");
  const closed = defaultState("f-pral6");
  closed.day = 41;
  for (const id of ROBOT_IDS) {
    assert.equal(upgradeAvailable(closed, id), false, id);
    assert.equal(robotState(closed, id), "brak");
  }
  const state = openLaundry();
  state.money = 100000;
  const named = (id) => shopOffers(state, "warsztat").find((offer) => offer.id === id);
  assert.deepEqual(
    ROBOT_IDS.map((id) => [named(id).name, named(id).price, named(id).cost.items]),
    [
      ["Sowa-robot Trybik", 8000, { "ruda:miedz": 10 }],
      ["Sowa-robot Zębatka", 12000, { "ruda:srebro": 10 }],
      ["Sowa-robot Śrubka", 18000, { "ruda:zloto": 10 }],
    ],
  );
  // Bez rudy w plecaku — nie; z rudą — zamówienie, robot stoi w pralni następnego ranka.
  const noOre = buy(state, "warsztat", "ulepszenie:trybik");
  assert.equal(noOre.ok, false);
  assert.ok(noOre.missing.includes("ruda:miedz"));
  state.bag["ruda:miedz"] = 10;
  assert.equal(buy(state, "warsztat", "ulepszenie:trybik").ok, true);
  assert.equal(robotState(state, "trybik"), "brak");
  applyPending(state);
  assert.equal(state.levels.trybik, 1);
  assert.equal(robotState(state, "trybik"), "spi");
  assert.equal(named("trybik").max, true, "jeden Trybik");
  assert.equal(named("trybik").price, null);
  const texts = morningLines([{ type: "upgrade", id: "trybik", level: 1 }]).map((line) => line.text);
  assert.ok(texts.some((text) => text.includes("Trybik czeka w pralni") && text.includes("nakręcić")));
  // Zapis: stan robotów wraca; złe wartości — bezpieczne; nieznane roboty z nowszej wersji zostają.
  const saved = openLaundry({ levels: { trybik: 1, zebatka: 1 } });
  saved.pralnia.robots = {
    trybik: { wound: 41, jam: 2 },
    zebatka: { wound: "x", jam: 7, kolor: "nowy" },
    srubka: 5,
    nowy: { wound: 3 },
  };
  const loaded = loadState(JSON.parse(JSON.stringify(saved)));
  assert.deepEqual(loaded.pralnia.robots, {
    trybik: { wound: 41, jam: 2 },
    zebatka: { wound: 0, jam: 0, kolor: "nowy" },
    nowy: { wound: 3 },
  });
  assert.equal(robotState(loaded, "trybik"), "pracuje");
  assert.equal(robotState(loaded, "zebatka"), "spi");
  assert.deepEqual(normalizeLaundry({}).robots, {});
  assert.deepEqual(normalizeLaundry({ robots: [1, 2] }).robots, {});
});

test("Pralnia PR6: nakręcanie raz dziennie, zacięcie z ziarnem dnia, naprawa stuknięciem, rano robot znowu śpi", () => {
  const probe = openLaundry();
  const state = openLaundry({ day: robotDay(probe, { id: "trybik", jam: false }), levels: { trybik: 1 } });
  assert.equal(robotsBusy(state), false);
  assert.deepEqual(tapRobot(state, "zebatka"), { ok: false, reason: "brak-robota" });
  const wound = tapRobot(state, "trybik");
  assert.deepEqual(wound, { ok: true, id: "trybik", action: "wind", events: [] });
  assert.equal(robotState(state, "trybik"), "pracuje");
  assert.equal(robotsBusy(state), true);
  assert.equal(laundryAnimated(state), true);
  assert.deepEqual(tapRobot(state, "trybik"), { ok: false, reason: "juz-pracuje" });
  // Bez pracy nie ma rzutu na zacięcie.
  assert.equal(state.pralnia.robots.trybik.jam, 0);
  // Następnego ranka — znowu śpi z kluczykiem.
  state.day += 1;
  assert.equal(robotState(state, "trybik"), "spi");
  assert.equal(robotsBusy(state), false);
  // Dzień zacięcia: pierwsza praca dnia — iskierka; pranie czeka; stuknięcie naprawia i robot od razu pracuje.
  const jamDay = robotDay(probe, { id: "trybik", jam: true });
  const jammed = openLaundry({ day: jamDay, levels: { trybik: 1 } });
  jammed.weather.today = "slonce";
  const basket = addBasket(jammed, { sorted: 0 });
  assert.equal(washBasket(jammed, basket.id).ok, true);
  assert.deepEqual(tapRobot(jammed, "trybik").events, []);
  const events = laundryTick(jammed, washerOf(jammed).seconds);
  assert.deepEqual(events, [
    { type: "washed", id: basket.id },
    { type: "jam", robot: "trybik" },
  ]);
  assert.equal(robotState(jammed, "trybik"), "zaciety");
  assert.equal(basketById(jammed, basket.id).stage, "mokre");
  assert.deepEqual(laundryTick(jammed, 5), [], "zacięty stoi");
  const fixed = tapRobot(jammed, "trybik");
  assert.equal(fixed.action, "fix");
  assert.deepEqual(fixed.events, [{ type: "robot", robot: "trybik", id: basket.id, action: "sznurek" }]);
  assert.equal(robotState(jammed, "trybik"), "pracuje");
  assert.equal(jammed.pralnia.robots.trybik.jam, 2, "do wieczora bez zacięcia");
  // Zacięcie — mniej więcej co czwarty dzień (z ziarnem: ten sam dzień, ten sam wynik).
  const days = Array.from({ length: 400 }, (_, index) => 41 + index);
  const share = days.filter((day) => jamsOn(probe, "srubka", day)).length / days.length;
  assert.ok(Math.abs(share - ROBOT_JAM) < 0.07, `zacięcia: ${share}`);
  assert.equal(jamsOn(probe, "srubka", 50), jamsOn(openLaundry(), "srubka", 50));
});

test("Pralnia PR6: każdy robot robi swoje — Trybik wiesza, Zębatka prasuje, Śrubka sortuje bez błędu i pierze; reszta dla Sówki", () => {
  const day = robotDay(openLaundry());
  // Trybik — dwie pralki: pierwsze pranie do suszarki, drugie na sznurek; w deszcz bez suszarki czeka.
  const dry = openLaundry({ day, levels: { pralka: 1, pralki: 1, suszarka: 1, trybik: 1 } });
  dry.weather.today = "slonce";
  const pair = [addBasket(dry, { sorted: 0 }), addBasket(dry, { sorted: 0 })];
  for (const basket of pair) assert.equal(washBasket(dry, basket.id).ok, true);
  tapRobot(dry, "trybik");
  const moved = laundryTick(dry, washerOf(dry).seconds).filter((event) => event.type === "robot");
  assert.deepEqual(
    moved.map((event) => [event.id, event.action]),
    [
      [pair[0].id, "suszarka"],
      [pair[1].id, "sznurek"],
    ],
  );
  assert.deepEqual(dry.pralnia.machines.pralka, [null, null], "pralki wolne");
  assert.ok(pair.every((basket) => basketById(dry, basket.id).stage === "suszenie"));
  const rainy = openLaundry({ day, levels: { trybik: 1 } });
  rainy.weather.today = "deszcz";
  const wet = addBasket(rainy, { sorted: 0 });
  washBasket(rainy, wet.id);
  tapRobot(rainy, "trybik");
  assert.deepEqual(
    laundryTick(rainy, washerOf(rainy).seconds).filter((event) => event.type === "robot"),
    [],
  );
  assert.equal(basketById(rainy, wet.id).stage, "mokre");
  assert.equal(rainy.pralnia.robots.trybik.jam, 0, "bez pracy bez rzutu");
  // Zębatka — prasuje suche kosze z życzeniem (bez minigry); kosze bez życzenia zostawia.
  const iron = openLaundry({ day, levels: { zebatka: 1 } });
  const creased = addBasket(iron, { wants: { iron: true, scent: null, mend: false } });
  const plain = addBasket(iron);
  washAndDry(iron, creased.id);
  washAndDry(iron, plain.id);
  assert.equal(basketById(iron, creased.id).stage, "suche");
  const ironed = tapRobot(iron, "zebatka");
  assert.deepEqual(ironed.events, [{ type: "robot", robot: "zebatka", id: creased.id, action: "iron" }]);
  assert.equal(basketById(iron, creased.id).done.iron, true);
  assert.equal(basketById(iron, creased.id).stage, "gotowe");
  assert.equal(basketById(iron, plain.id).stage, "gotowe", "wydanie zostaje dla Sówki");
  // Śrubka — sortuje bez błędu i wkłada do wolnej pralki (z kwiatem na zapach, gdy jest w plecaku).
  const sort = openLaundry({ day, levels: { srubka: 1 } });
  sort.bag["plon:lawenda"] = 1;
  const first = addBasket(sort, { wants: { iron: false, scent: "lawenda", mend: false } });
  const second = addBasket(sort);
  const sorted = tapRobot(sort, "srubka");
  assert.deepEqual(
    sorted.events.map((event) => [event.id, event.action]),
    [
      [first.id, "sort"],
      [first.id, "wash"],
      [second.id, "sort"],
    ],
  );
  assert.deepEqual([basketById(sort, first.id).sorted, basketById(sort, second.id).sorted], [0, 0]);
  assert.equal(basketById(sort, first.id).done.scent, true);
  assert.equal(sort.bag["plon:lawenda"] || 0, 0);
  assert.equal(basketById(sort, second.id).stage, "lada", "jedna balia — drugi kosz czeka");
  // Pralka się zwalnia (Sówka wiesza) — Śrubka od razu wkłada następny kosz.
  laundryTick(sort, washerOf(sort).seconds);
  hangBasket(sort, first.id, "sznurek");
  assert.deepEqual(
    laundryTick(sort, 0.1).map((event) => [event.id, event.action]),
    [[second.id, "wash"]],
  );
  // Nowe kosze rano — Śrubka sortuje je przy następnym kroku licznika; zamknięta pralnia — roboty nic nie robią.
  const late = addBasket(sort);
  assert.equal(laundryTick(sort, 0.1)[0].action, "sort");
  assert.equal(basketById(sort, late.id).sorted, 0);
  const shut = openLaundry({ day, levels: { srubka: 1 } });
  tapRobot(shut, "srubka");
  addBasket(shut);
  shut.levels.pralnia = 0;
  assert.deepEqual(robotsWork(shut), []);
});

test("Pralnia PR6: rysunki i teksty — roboty w każdym stanie, ikony w Warsztacie, wnętrze z robotami, dymki i podpowiedzi", () => {
  const context = fakeContext();
  for (const id of ROBOT_IDS)
    for (const mode of ["spi", "pracuje", "zaciety"])
      for (const time of [0, 0.4, 2.7]) drawRobot(context, 4, 3, ROBOTS[id], { mode, time });
  drawRobot(context, 4, 3, null);
  for (const id of ROBOT_IDS) {
    assert.equal(paintLaundryGear(context, id), true, id);
    assert.equal(paintItemIcon(context, itemInfo(`sprzet:${id}`)), true, id);
  }
  assert.equal(context.calls.bad, 0);
  // Wnętrze z robotami w każdym stanie; drogi do każdego robota i urządzenia.
  const day = robotDay(openLaundry(), { id: "zebatka", jam: true });
  const state = openLaundry({
    day,
    levels: { pralka: 1, pralki: 2, suszarka: 2, maszyna: 1, lada: 2, trybik: 1, zebatka: 1, srubka: 1 },
  });
  const scene = sceneFor("pralnia", state);
  assert.equal(
    scene,
    sceneFor("pralnia", openLaundry({ levels: { pralka: 1, pralki: 2, suszarka: 2, maszyna: 1, lada: 2 } })),
  );
  for (const object of scene.objects) {
    const stand = standTile(scene, state, object.x, object.y);
    assert.ok(stand && findPath(scene, state, scene.entry, stand), `${object.id}: droga`);
  }
  assert.equal(spotAt(scene, state, 13, LAUNDRY_WALLS)?.object?.id, "robot-trybik");
  assert.notEqual(
    spotAt(scene, openLaundry({ levels: { suszarka: 1 } }), 13, LAUNDRY_WALLS)?.object?.id,
    "robot-trybik",
  );
  assert.match(hintFor(state, { place: "pralnia" }), /Trybik śpi z kluczykiem w plecach — stuknij go/);
  tapRobot(state, "trybik");
  assert.match(hintFor(state, { place: "pralnia" }), /Zębatka śpi z kluczykiem w plecach — stuknij ją/);
  const creased = addBasket(state, { stage: "gotowe", sorted: 0, wants: { iron: true, scent: null, mend: false } });
  assert.deepEqual(tapRobot(state, "zebatka").events, [{ type: "jam", robot: "zebatka" }]);
  assert.equal(basketById(state, creased.id).done.iron, false);
  assert.match(hintFor(state, { place: "pralnia" }), /Zębatka się zacięła — stuknij ją \(iskierka nad głową\)/);
  for (const time of [0, 1.3]) {
    const room = fakeContext();
    drawInterior(room, scene, state);
    drawLaundryActors(room, scene, state, time);
    assert.equal(room.calls.bad, 0);
  }
  // Teksty: stan w arkuszu, dymki pracy i zacięcia, dymki stuknięcia.
  assert.match(robotStatusText(state, "trybik"), /^Tik-tak — do wieczora przenosi/);
  assert.match(robotStatusText(state, "zebatka"), /^Zacięła się — iskierka/);
  assert.match(robotStatusText(state, "srubka"), /^Śpi z kluczykiem — nakręć ją/);
  const who = clientGenitive(creased.who);
  const said = (event) => robotEventText(state, { type: "robot", id: creased.id, ...event });
  assert.equal(said({ robot: "trybik", action: "suszarka" }), `Trybik przeniósł pranie ${who} do suszarki.`);
  assert.equal(said({ robot: "trybik", action: "sznurek" }), `Trybik powiesił pranie ${who} na sznurku.`);
  assert.equal(said({ robot: "zebatka", action: "iron" }), `Zębatka wyprasowała pranie ${who} — gładkie jak kartka.`);
  assert.equal(said({ robot: "srubka", action: "sort" }), `Śrubka posortowała kosz ${who} — bez błędu.`);
  assert.equal(said({ robot: "srubka", action: "wash" }), `Śrubka włożyła pranie ${who} do pralki.`);
  assert.equal(said({ robot: "nieznany", action: "wash" }), null);
  assert.match(robotEventText(state, { type: "jam", robot: "trybik" }), /^Trybik się zaciął! Stuknij go/);
  assert.match(robotTapText(state, "srubka", { ok: true, action: "wind" }), /^Śrubka nakręcona! Tik-tak/);
  assert.match(robotTapText(state, "trybik", { ok: true, action: "wind" }), /^Trybik nakręcony!/);
  assert.equal(robotTapText(state, "zebatka", { ok: true, action: "fix" }), "Brzdęk! Zębatka znów działa.");
  assert.match(robotTapText(state, "trybik", { ok: false, reason: "juz-pracuje" }), /^Trybik pracuje do wieczora/);
});
