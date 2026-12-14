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
  SCENTS,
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
  sortBasket,
  washBasket,
  washerCount,
} from "../../SowiaFarma/sim/laundry.js";
import { visitorOn } from "../../SowiaFarma/sim/visitors.js";
import { createRng } from "../../shared/engine/rng.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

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
    const baskets = state.pralnia.baskets;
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
    assert.deepEqual(again.pralnia.baskets, baskets);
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
  // Deszcz: pranie wisi do nocy, rano suche.
  const rainy = openLaundry();
  rainy.weather.today = "deszcz";
  const wet = addBasket(rainy, { sorted: 0, stage: "mokre" });
  assert.equal(hangBasket(rainy, wet.id).seconds, null);
  laundryTick(rainy, 1000);
  assert.equal(wet.stage, "suszenie");
  assert.equal(laundryNight(rainy), 1);
  assert.equal(wet.stage, "gotowe");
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
  assert.equal("pralka" in loaded.levels, false);
  // Kosz w pralce przetrwa zapis i wczytanie (czas liczy dalej).
  const live = openLaundry();
  const basket = addBasket(live, { sorted: 0 });
  washBasket(live, basket.id);
  laundryTick(live, 7);
  const back = loadState(JSON.parse(JSON.stringify(live)));
  assert.deepEqual(back.pralnia.machines.pralka, [{ basket: basket.id, left: 13 }]);
  assert.equal(basketById(back, basket.id).stage, "pranie");
});
