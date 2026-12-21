// Sowia Farma — noc, pogoda i szkodniki (Analiza 8, rozdz. 5, 9, 10 i 17.1): `advanceDay` jest czysta (wejście się
// nie zmienia, to samo ziarno → ta sama noc), podlana roślina rośnie, niepodlana stoi (NIE usycha), deszcz podlewa pole
// i ogród, ale nie szklarnię i dom, zraszacz podlewa tylko swój zasięg, pora roku usypia rośliny bez więdnięcia (mróz
// wyłączony flagą), skrzynka sprzedaży płaci rano, ulepszenie gotowe rano; pogoda z ziarnem (≤ 3 dni deszczu z rzędu,
// ≥ 1 opad na tydzień, festyn — słońce); gołębie i dziki z limitami szkód, przepędzenie przed snem = zero szkód,
// strach i płot zmniejszają odwiedziny, Tryb Przytulny = zero szkodników.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createRng } from "../../shared/engine/rng.js";
import { FESTIVAL_DAY, PESTS, SEASON_DAYS } from "../../SowiaFarma/config.js";
import { tileAt } from "../../SowiaFarma/sim/areas.js";
import { advanceDay, growNight, isStuck, morningWater } from "../../SowiaFarma/sim/day.js";
import { orderUpgrade, shipToBox } from "../../SowiaFarma/sim/economy.js";
import { boarsArrive, boarsNight, pigeonsNight, protection, shoo, spawnPigeons } from "../../SowiaFarma/sim/pests.js";
import {
  MAX_RAIN_STREAK,
  forecast,
  initialWeather,
  isPrecipitation,
  isRainy,
  nextWeather,
  rollWeather,
} from "../../SowiaFarma/sim/weather.js";
import { defaultState } from "../../SowiaFarma/state.js";

// Świeży stan Farmy z ustalonym ziarnem.
const fresh = () => defaultState("f-noc01");
// Grządka z rośliną (pola `fields`).
const plant = (state, area, index, fields) =>
  Object.assign(tileAt(state, area, index), { t: "grzadka", age: 0, harvests: 0, sown: 1, ...fields });

test("advanceDay jest czysta: wejście bez zmian, ten sam stan → ta sama noc, dzień + 1, raport poranka", () => {
  const state = fresh();
  plant(state, "pole", 0, { plant: "rzodkiewka", wet: 1 });
  const before = JSON.stringify(state);
  const first = advanceDay(state);
  assert.equal(JSON.stringify(state), before, "wejściowy stan nietknięty");
  const second = advanceDay(state);
  assert.deepEqual(first.state, second.state);
  assert.equal(first.state.day, 2);
  assert.equal(first.state.report.day, 2);
  assert.equal(first.state.report.seen, false);
  assert.ok(first.events.some((event) => event.type === "growth" && event.grew >= 1));
  assert.ok(first.events.some((event) => event.type === "weather"));
});

test("wzrost: podlana rośnie, niepodlana stoi (nie usycha), dojrzała czeka bez końca, doniczka w domu co 3 noce", () => {
  let state = fresh();
  plant(state, "pole", 0, { plant: "marchew", wet: 1 });
  plant(state, "pole", 1, { plant: "marchew" });
  plant(state, "pole", 2, { plant: "rzodkiewka", age: 3 });
  state.areas.dom.slots[0].wet = 3;
  state.areas.dom.slots[0].age = 4;
  state = advanceDay(state).state;
  assert.equal(tileAt(state, "pole", 0).age, 1);
  assert.equal(tileAt(state, "pole", 1).age, 0);
  assert.equal(tileAt(state, "pole", 1).plant, "marchew", "niepodlana nie usycha");
  assert.equal(tileAt(state, "pole", 1).dry, 1, "noc bez wody liczy się do jakości");
  assert.equal(tileAt(state, "pole", 0).wet, undefined, "rano grządka znów sucha (dzień 2 — słońce)");
  for (let night = 0; night < 30; night += 1) state = advanceDay(state).state;
  assert.equal(tileAt(state, "pole", 2).plant, "rzodkiewka", "dojrzała czeka bez końca (nie gnije)");
  // Doniczka: 3 noce wzrostu z jednego podlania.
  const home = fresh();
  home.areas.dom.slots[0].wet = 3;
  let current = home;
  const ages = [];
  for (let night = 0; night < 4; night += 1) {
    current = advanceDay(current).state;
    ages.push(current.areas.dom.slots[0].age);
  }
  assert.deepEqual(ages, [5, 6, 7, 7]);
});

test("deszcz podlewa pole i ogród, ale nie szklarnię i dom; zraszacz — tylko swój zasięg; kroplówka — całą szklarnię", () => {
  const state = fresh();
  state.weather.today = "deszcz";
  state.levels.szklarnia = 1;
  state.areas.szklarnia = { w: 4, h: 2, tiles: Array.from({ length: 8 }, () => ({ t: "stol" })) };
  plant(state, "pole", 0, { plant: "marchew" });
  plant(state, "ogrod", 0, { plant: "tulipan" });
  Object.assign(state.areas.szklarnia.tiles[0], { plant: "ananas", age: 0 });
  morningWater(state);
  assert.equal(tileAt(state, "pole", 0).wet, 1);
  assert.equal(tileAt(state, "ogrod", 0).wet, 1);
  assert.equal(state.areas.szklarnia.tiles[0].wet, undefined);
  assert.equal(state.areas.dom.slots[0].wet, undefined);
  // Zraszacz „plus” w (1, 1): podlewa 4 sąsiadów, nie ukos.
  const dry = fresh();
  for (let index = 0; index < 16; index += 1) tileAt(dry, "pole", index).t = "grzadka";
  tileAt(dry, "pole", 5).obj = "zraszacz:1";
  morningWater(dry);
  const wet = dry.areas.pole.tiles.map((tile, index) => (tile.wet ? index : -1)).filter((index) => index >= 0);
  assert.deepEqual(wet, [1, 4, 6, 9]);
  // Kroplówka: szklarnia rośnie bez konewki.
  state.levels.kroplowka = 1;
  growNight(state, createRng("x"));
  assert.equal(state.areas.szklarnia.tiles[0].age, 1);
});

test("pory roku usypiają rośliny bez więdnięcia; mróz dopiero po liście Wujka „Idą mrozy” (Analiza 14)", () => {
  const state = fresh();
  state.day = 29; // lato
  plant(state, "pole", 0, { plant: "rzodkiewka", wet: 1, age: 1 });
  plant(state, "pole", 1, { plant: "truskawka", wet: 1, age: 1 });
  const night = growNight(state, createRng("x"));
  assert.equal(tileAt(state, "pole", 0).age, 1, "wiosenna rzodkiewka latem śpi");
  assert.equal(tileAt(state, "pole", 1).age, 2, "truskawka rośnie wiosną i latem");
  assert.equal(night.slept, 1);
  state.day = 85; // zima
  growNight(state, createRng("x"));
  assert.equal(tileAt(state, "pole", 0).plant, "rzodkiewka", "zimą bez listu Wujka nic nie umiera");
  state.frost.warned = 80; // list „Idą mrozy” 24. dnia jesieni
  growNight(state, createRng("x"), { features: { frost: false } });
  assert.equal(tileAt(state, "pole", 0).plant, "rzodkiewka", "wyłączona flaga — bez mrozu");
  growNight(state, createRng("x"), { cozy: true });
  assert.equal(tileAt(state, "pole", 0).plant, "rzodkiewka", "Tryb Przytulny — bez mrozu");
  const frosty = growNight(state, createRng("x"));
  assert.equal(tileAt(state, "pole", 0).plant, undefined, "mróz — roślina bez `zimuje` przepada");
  assert.deepEqual(frosty.frost, { count: 1, plants: { rzodkiewka: 1 }, compost: 0 });
  assert.equal(tileAt(state, "pole", 1).plant, "truskawka", "truskawka zimuje");
});

test("upał przyspiesza podlane rośliny lata; nawóz kompost — o dzień szybciej raz", () => {
  const state = fresh();
  state.day = 30; // lato
  state.weather.today = "upal";
  plant(state, "pole", 0, { plant: "pomidor", wet: 1 });
  plant(state, "pole", 1, { plant: "pomidor", wet: 1, boost: 1, fert: "kompost" });
  growNight(state, createRng("x"));
  assert.equal(tileAt(state, "pole", 0).age, 2);
  assert.equal(tileAt(state, "pole", 1).age, 3);
  assert.equal(tileAt(state, "pole", 1).boost, 0);
});

test("skrzynka sprzedaży płaci rano, ulepszenie zamówione dziś jest gotowe jutro rano", () => {
  let state = fresh();
  state.money = 5000;
  state.bag["plon:marchew"] = 10;
  assert.equal(shipToBox(state, "plon:marchew", 5).reason, "brak-skrzynki");
  state.levels.skrzynka = 1;
  assert.equal(shipToBox(state, "plon:marchew", 5).ok, true);
  state.bag["plon:ziemniak"] = 10;
  assert.equal(orderUpgrade(state, "konewka").ok, true);
  assert.equal(state.levels.konewka, 0, "do rana stara konewka");
  assert.equal(orderUpgrade(state, "konewka").reason, "w-drodze");
  const money = state.money;
  const { state: next, events } = advanceDay(state);
  assert.equal(next.levels.konewka, 1);
  assert.ok(next.money > money);
  assert.ok(events.some((event) => event.type === "shipped" && event.money > 0));
  assert.ok(events.some((event) => event.type === "upgrade" && event.id === "konewka"));
  state = next;
  // Rozbudowa pola rano: 6 × 4, stare grządki na swoich miejscach.
  state.money = 5000;
  tileAt(state, "pole", 5).t = "grzadka";
  assert.equal(orderUpgrade(state, "pole").ok, true);
  state = advanceDay(state).state;
  assert.equal(state.areas.pole.w, 6);
  assert.equal(state.areas.pole.tiles.length, 24);
  assert.equal(state.areas.pole.tiles[1 * 6 + 1].t, "grzadka", "kafelek (1, 1) dalej przekopany");
});

test("pogoda: ta sama z tym samym ziarnem, ≤ 3 dni deszczu z rzędu, ≥ 1 opad na 7 dni, festyn — słońce", () => {
  assert.deepEqual(initialWeather("f-a"), initialWeather("f-a"));
  assert.deepEqual(
    ["slonce", "slonce", "deszcz"],
    [1, 2, 3].map((day) => rollWeather("f-a", day, [])),
  );
  for (const seed of ["f-a", "f-b", "f-c", "f-d"]) {
    let weather = initialWeather(seed);
    const days = [weather.today];
    for (let day = 2; day <= 224; day += 1) {
      weather = nextWeather(seed, day, weather);
      days.push(weather.today);
      assert.equal(weather.upcoming.length, 3);
    }
    let streak = 0;
    days.forEach((value, index) => {
      streak = isRainy(value) ? streak + 1 : 0;
      assert.ok(streak <= MAX_RAIN_STREAK, `${seed}: ${streak} dni deszczu z rzędu (dzień ${index + 1})`);
      if (index >= 6)
        assert.ok(
          days.slice(index - 6, index + 1).some(isPrecipitation),
          `${seed}: tydzień bez opadów do dnia ${index + 1}`,
        );
      if ((index % SEASON_DAYS) + 1 === FESTIVAL_DAY)
        assert.equal(value, "slonce", `${seed}: festyn w dniu ${index + 1}`);
      const season = ["wiosna", "lato", "jesien", "zima"][Math.floor(index / SEASON_DAYS) % 4];
      if (value === "snieg") assert.equal(season, "zima");
      if (value === "tecza") assert.ok(isRainy(days[index - 1]), "tęcza tylko po deszczu");
    });
  }
  // Prognoza się nie zmienia: jutro z wczoraj = dziś z dzisiaj.
  const weather = initialWeather("f-z");
  const tomorrow = weather.upcoming[0];
  assert.equal(nextWeather("f-z", 2, weather).today, tomorrow);
  assert.deepEqual(forecast("f-z", 1, weather.history), weather.upcoming);
});

test("gołębie: najwyżej 3 na świeżych nasionach, nie w deszcz; noc — najwyżej 2 grządki; przepędzone przed snem = 0 szkód", () => {
  const state = fresh();
  state.day = 5;
  state.weather.today = "slonce";
  for (let index = 0; index < 8; index += 1) plant(state, "pole", index, { plant: "rzodkiewka", sown: 4 });
  let max = 0;
  for (let seed = 0; seed < 40; seed += 1) {
    const result = spawnPigeons(state, createRng(`g${seed}`));
    max = Math.max(max, result.came);
    assert.ok(state.pests.pigeons.length <= PESTS.pigeonsPerDay);
  }
  assert.equal(max, 3);
  state.pests.pigeons = [0, 1, 2].map((index) => ({ areaId: "pole", index }));
  assert.equal(pigeonsNight(state), 2, "limit 2 grządek na noc");
  assert.equal([0, 1, 2].filter((index) => !tileAt(state, "pole", index).plant).length, 2);
  // Przepędzenie przed snem: zero szkód.
  state.pests.pigeons = [{ areaId: "pole", index: 3 }];
  assert.equal(shoo(state, { kind: "pigeon", areaId: "pole", index: 3 }).pigeons, 1);
  assert.equal(
    advanceDay(state).events.some((event) => event.type === "pigeonsAte"),
    false,
  );
  // Deszcz, Tryb Przytulny, samouczek (dzień < 3): bez gołębi.
  state.weather.today = "deszcz";
  assert.equal(spawnPigeons(state, createRng("x")).came, 0);
  state.weather.today = "slonce";
  assert.equal(spawnPigeons(state, createRng("x"), { cozy: true }).came, 0);
  state.day = 2;
  assert.equal(spawnPigeons(state, createRng("x")).came, 0);
});

test("strach-sowa: ochrona w promieniu, gołębie omijają; płot rzadziej sprowadza dziki", () => {
  const state = fresh();
  state.day = 5;
  for (let index = 0; index < 16; index += 1) plant(state, "pole", index, { plant: "rzodkiewka", sown: 4 });
  delete tileAt(state, "pole", 0).plant;
  tileAt(state, "pole", 0).obj = "strach:2";
  assert.equal(protection(state, "pole", 5), 1);
  assert.equal(protection(state, "pole", 15), 0);
  let landedNear = 0;
  for (let seed = 0; seed < 60; seed += 1) {
    spawnPigeons(state, createRng(`s${seed}`));
    landedNear += state.pests.pigeons.filter((pigeon) => protection(state, "pole", pigeon.index) > 0).length;
  }
  assert.equal(landedNear, 0);
  // Płot: średni odstęp wizyt rośnie z poziomem, kamienny murek — nigdy.
  const visits = (level) => {
    const copy = fresh();
    copy.levels.plot = level;
    copy.pests.boarIn = null;
    let count = 0;
    const rng = createRng(`p${level}`);
    for (let day = 0; day < 120; day += 1) {
      copy.weather.today = "slonce";
      if (boarsArrive(copy, rng)) count += 1;
      copy.pests.boars = null;
    }
    return count;
  };
  const counts = [0, 1, 2, 3].map(visits);
  assert.ok(counts[0] > counts[1] && counts[1] > counts[2], counts.join(" > "));
  assert.equal(counts[3], 0);
  assert.equal(visits(0) > 15, true);
});

test("dziki: rano drzemią na skraju pola; nieprzepędzone ryją ≤ 2 warzywa korzeniowe (cofnięte o etap, nie znikają)", () => {
  const state = fresh();
  plant(state, "pole", 0, { plant: "marchew", age: 3 });
  plant(state, "pole", 1, { plant: "ziemniak", age: 4 });
  plant(state, "pole", 2, { plant: "burak", age: 2 });
  plant(state, "pole", 3, { plant: "salata", age: 3 });
  state.pests.boars = { count: 3 };
  const dug = boarsNight(state, createRng("d"));
  assert.ok(dug >= 1 && dug <= 2);
  assert.equal(state.pests.boars, null);
  assert.equal(tileAt(state, "pole", 3).age, 3, "sałata to nie korzeń");
  for (const index of [0, 1, 2]) assert.ok(tileAt(state, "pole", index).plant, "roślina nie znika");
  // Przepędzone przed snem — bez szkód; czasem zostaje trufla.
  const calm = fresh();
  plant(calm, "pole", 0, { plant: "marchew", age: 3 });
  calm.pests.boars = { count: 2 };
  assert.equal(shoo(calm, { kind: "boar" }).boars, 1);
  assert.equal(
    advanceDay(calm).events.some((event) => event.type === "boarsDug"),
    false,
  );
  // Mgła — dziki śmielsze (odliczanie dwa razy szybciej); burza — nie przychodzą; Tryb Przytulny — nigdy.
  const misty = fresh();
  misty.pests.boarIn = 2;
  misty.weather.today = "mgla";
  assert.equal(boarsArrive(misty, createRng("m")), true);
  const stormy = fresh();
  stormy.pests.boarIn = 1;
  stormy.weather.today = "burza";
  assert.equal(boarsArrive(stormy, createRng("b")), false);
  assert.equal(boarsArrive(fresh(), createRng("c"), { cozy: true }), false);
});

test("Tryb Przytulny: 60 nocy bez szkodników; bez pułapki — Klementyna daje nasiona, gdy nic nie zostało", () => {
  let state = fresh();
  for (let index = 0; index < 16; index += 1) plant(state, "pole", index, { plant: "rzodkiewka", sown: 1 });
  for (let night = 0; night < 60; night += 1) {
    const { state: next, events } = advanceDay(state, { cozy: true });
    assert.equal(next.pests.pigeons.length, 0);
    assert.equal(next.pests.boars, null);
    assert.ok(!events.some((event) => ["pigeons", "boars", "pigeonsAte", "boarsDug"].includes(event.type)));
    state = next;
  }
  const broke = fresh();
  broke.money = 0;
  broke.bag = {};
  broke.areas.dom.slots[0] = { id: "parapet-1", t: "slot" };
  assert.equal(isStuck(broke), true);
  const { state: rescued, events } = advanceDay(broke);
  assert.ok(events.some((event) => event.type === "gift" && event.count === 5));
  assert.equal(rescued.bag["nasiona:rzodkiewka"], 5);
  broke.day = 86; // zima — prezent na tę porę roku
  assert.equal(advanceDay(broke).state.bag["nasiona:jarmuz"], 5);
});
