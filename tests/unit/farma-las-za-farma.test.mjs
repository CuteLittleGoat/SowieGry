// Sowia Farma — Las za farmą, etap L1 (Analiza 13, punkt 6.4): logika bez widocznych zmian. Polany od bramy w górę,
// runo według pory roku i pogody, chochliki Pracu Pracu i stos maili (odzyskiwanie polan, najwyżej jedna dziennie),
// Tryb Przytulny (bez chochlików, polany otwierają się same), Dziczy zakątek (żołędzie, trufla z licznikiem pecha, noc
// bez dzików na farmie), Ćmia latarenka i album ciem, zabłąkana kózka raz na porę roku, stary zapis bez `las`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SEASON_DAYS, calendarOf, reasonText, seasonOf } from "../../SowiaFarma/config.js";
import {
  BOAR_FEED,
  FORAGE,
  FORAGE_KINDS,
  FOREST_IMPS,
  GLADES,
  GLADE_IDS,
  IMPS,
  IMP_IDS,
  LANTERN,
  LOST_GOAT,
  MOTHS,
  MOTH_IDS,
} from "../../SowiaFarma/data/forest.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import {
  albumCount,
  emptyForest,
  feedBoars,
  forestMorning,
  forestSummary,
  goatDayOf,
  hangLantern,
  hitPile,
  impOnSpot,
  mothChances,
  nextGlade,
  normalizeForest,
  openForest,
  pickSpot,
  pickTruffle,
  pileGuards,
  rollForage,
  searchBush,
  shooImp,
} from "../../SowiaFarma/sim/forest.js";
import { petalsOf } from "../../SowiaFarma/sim/friends.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

const dayState = (day = 3, seed = "f-las01") => {
  const state = defaultState(seed);
  state.day = day;
  return state;
};

// Las otwarty i jeden poranek w Lesie (dzień `day`).
function forestState(day = 3, { cozy = false, seed = "f-las01" } = {}) {
  const state = dayState(day, seed);
  openForest(state);
  forestMorning(state, { cozy });
  return state;
}

// Odzyskanie polany za dzisiejszym stosem maili: strażnicy przegonieni, `hits` huknięć.
function clearPile(state) {
  for (const imp of pileGuards(state)) shooImp(state, imp.id, { level: 0 });
  let result = null;
  for (let hit = 0; hit < FOREST_IMPS.hits; hit += 1) result = hitPile(state);
  return result;
}

test("L1: katalog — cztery polany, runo każdej pory roku z rodzajem, pięć chochlików, dwanaście ciem", () => {
  assert.deepEqual(GLADE_IDS, ["brama", "zagajnik", "zakatek", "polanka"]);
  assert.equal(GLADES[0].guards, null, "pierwsza polana jest od razu odzyskana — bez stosu maili");
  for (const glade of GLADES.slice(1)) assert.ok(glade.guards[0] >= 3 && glade.guards[1] <= 5);
  for (const season of ["wiosna", "lato", "jesien", "zima"]) {
    const keys = Object.keys(FORAGE[season]);
    assert.ok(keys.length >= 4, season);
    for (const key of keys) assert.ok(FORAGE_KINDS[key], `${key} ma rodzaj`);
  }
  assert.equal(IMP_IDS.length, 5);
  for (const id of IMP_IDS) assert.ok(IMPS[id].says && IMPS[id].flees && IMPS[id].name.startsWith("Chochlik-"));
  assert.equal(MOTH_IDS.length, 12);
  for (const id of MOTH_IDS) assert.ok(MOTHS[id].name.startsWith("Ćma ") && MOTHS[id].joke);
  // Grzyby świecące zostają tylko na wyprawach.
  for (const pool of Object.values(FORAGE)) {
    assert.ok(!("grzyb:kurka-lampka" in pool) && !("grzyb:boczniak-swietlik" in pool));
  }
});

test("L1: stary zapis bez `las` — Las zamknięty, polany zamknięte, album pusty; nic nie ginie", () => {
  const old = defaultState("f-stary1");
  delete old.las;
  const loaded = loadState(JSON.stringify(old));
  assert.deepEqual(loaded.las, emptyForest());
  // Nieznane pola i ćmy z nowszej wersji zostają, polany tylko po kolei od bramy, liczniki w granicach.
  const future = normalizeForest({
    open: true,
    glades: ["brama", "zakatek", "nowaPolana"],
    moths: { pizamowa: 2, nowaCma: 1, zla: -3 },
    stats: { foraged: "7", imps: -1 },
    przyszlosc: { cos: 1 },
    pile: { glade: "zagajnik", hits: 99 },
  });
  assert.deepEqual(future.glades, ["brama"]);
  assert.deepEqual(future.moths, { pizamowa: 2, nowaCma: 1 });
  assert.equal(future.stats.foraged, 7);
  assert.equal(future.stats.imps, 0);
  assert.deepEqual(future.przyszlosc, { cos: 1 });
  assert.equal(future.pile.hits, FOREST_IMPS.hits);
  // Otwarty bez polan — pierwsza polana wraca.
  assert.deepEqual(normalizeForest({ open: true }).glades, ["brama"]);
});

test("L1–L2: zamknięty Las nic nie robi rano; list Wujka rano 3. dnia otwiera Las (także u graczy dalej w grze)", () => {
  const state = dayState(1);
  assert.deepEqual(forestMorning(state), []);
  const second = advanceDay(state).state;
  assert.equal(second.day, 2);
  assert.equal(second.las.open, false);
  assert.deepEqual(second.las.spots, []);
  const { state: third, events } = advanceDay(second);
  assert.equal(third.las.open, true);
  assert.equal(third.las.since, 3);
  assert.ok(events.some((event) => event.type === "letter" && event.id === "list-las"));
  assert.ok(third.tutorial.letters.includes("list-las"));
  const forest = events.find((event) => event.type === "forest");
  assert.ok(forest && forest.spots >= 2, "tego ranka jest już runo na Polanie przy bramie");
  assert.equal(forest.spots, third.las.spots.length);
  // Gracz z dalszym dniem, który nie dostał jeszcze listu — następnego ranka.
  const later = dayState(40);
  later.tutorial.letters.push("list-2", "list-3");
  const after = advanceDay(later).state;
  assert.equal(after.las.open, true);
  assert.equal(after.las.since, 41);
  // List przychodzi tylko raz.
  const again = advanceDay(after);
  assert.ok(!again.events.some((event) => event.id === "list-las"));
});

test("L1: runo — 2–3 rzeczy na pierwszej polanie, z puli tej pory roku; po deszczu grzyby w zagajniku", () => {
  for (let day = 3; day < 3 + 112; day += 7) {
    const state = forestState(day);
    const season = seasonOf(day);
    const brama = state.las.spots.filter((spot) => spot.glade === "brama");
    assert.ok(brama.length >= 2 && brama.length <= GLADES[0].slots, `dzień ${day}: ${brama.length}`);
    for (const spot of state.las.spots) {
      if (state.weather.today !== "snieg") assert.ok(spot.key in FORAGE[season], `${spot.key} w puli ${season}`);
    }
    assert.ok(
      state.las.spots.every((spot) => spot.glade === "brama"),
      "tylko odzyskane polany mają runo",
    );
  }
  // Deszcz: jesienią w zagajniku więcej grzybów niż w słońce (te same ziarna).
  let rain = 0;
  let sun = 0;
  for (let index = 0; index < 40; index += 1) {
    for (const [weather, add] of [
      ["deszcz", (n) => (rain += n)],
      ["slonce", (n) => (sun += n)],
    ]) {
      const state = dayState(60, `f-grzyb${index}`);
      openForest(state);
      state.las.glades.push("zagajnik");
      state.weather.today = weather;
      const spots = rollForage(state, { ...cheapRng(index) });
      add(spots.filter((spot) => spot.glade === "zagajnik" && FORAGE_KINDS[spot.key] === "grzyb").length);
    }
  }
  assert.ok(rain > sun + 40, `po deszczu ${rain}, w słońce ${sun}`);
});

// Prosty generator do testu pogody (ten sam ciąg dla obu pogód).
function cheapRng(seed) {
  let value = seed + 1;
  const next = () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
  return {
    next,
    int: (min, max) => Math.floor(min + (max - min + 1) * next()),
    pick: (list) => list[Math.floor(next() * list.length)],
    shuffle: (list) => list,
  };
}

test("L1: zbieranie runa — do plecaka, licznik; zasłonięte przez chochlika — po huknięciu; pełny plecak", () => {
  const state = forestState(40);
  const blocked = state.las.imps.find((imp) => imp.spot !== null && !imp.pile);
  const free = state.las.spots.find((spot) => !impOnSpot(state, spot.glade, spot.slot));
  const result = pickSpot(state, free.glade, free.slot);
  assert.ok(result.ok);
  assert.equal(state.bag[free.key] >= 1, true);
  assert.equal(state.las.stats.foraged, 1);
  assert.equal(pickSpot(state, free.glade, free.slot).reason, "brak-przedmiotu");
  if (blocked) {
    assert.equal(pickSpot(state, blocked.glade, blocked.spot).reason, "chochlik");
    assert.ok(reasonText("chochlik").includes("Chochlik"));
    const shoo = shooImp(state, blocked.id, { level: 0 });
    assert.equal(shoo.freed, 1);
    assert.ok(shoo.line.startsWith("Hu-hu!"));
    assert.ok(pickSpot(state, blocked.glade, blocked.spot).ok);
  }
  // Pełny plecak — runo zostaje.
  const full = forestState(41);
  for (let index = 0; index < 40; index += 1) full.bag[`zamek:moneta-${index}`] = 1;
  const spot = full.las.spots.find((entry) => !impOnSpot(full, entry.glade, entry.slot));
  assert.equal(pickSpot(full, spot.glade, spot.slot).reason, "pelny");
  assert.ok(full.las.spots.includes(spot));
});

test("L1: chochliki psocą na odzyskanych polanach i rano odchodzą; zasłaniają runo swojego rodzaju", () => {
  for (let day = 3; day < 60; day += 3) {
    const state = forestState(day, { seed: `f-imp${day}` });
    for (const imp of state.las.imps) {
      assert.ok(IMPS[imp.kind]);
      if (imp.spot === null) continue;
      const spot = state.las.spots.find((entry) => entry.glade === imp.glade && entry.slot === imp.spot);
      assert.ok(spot, "zasłania istniejące runo");
      const blocks = IMPS[imp.kind].blocks;
      assert.ok(blocks === "*" || FORAGE_KINDS[spot.key] === blocks, `${imp.kind} na ${spot.key}`);
    }
    const wander = state.las.imps.filter((imp) => !imp.pile).length;
    assert.ok(wander >= FOREST_IMPS.wander[0] && wander <= FOREST_IMPS.wander[1]);
  }
});

test("L1: huknięcie — zwykłe tylko na jednego, Głośne na polanę, Tęczowe na wszystkie; bez łupów", () => {
  const state = forestState(3, { seed: "f-hu01" });
  const guards = pileGuards(state);
  assert.ok(guards.length >= 3, "stos maili do Grzybowego zagajnika pilnują 3 chochliki");
  const before = state.las.imps.length;
  const one = shooImp(state, guards[0].id, { level: 0 });
  assert.equal(one.imps.length, 1);
  assert.equal(state.las.imps.length, before - 1);
  const loud = shooImp(state, pileGuards(state)[0].id, { level: 1 });
  assert.ok(loud.imps.length >= 2, "Głośne hu-hu — cała polana");
  assert.equal(state.las.stats.imps, 1 + loud.imps.length);
  const rainbow = forestState(3, { seed: "f-hu02" });
  shooImp(rainbow, rainbow.las.imps[0].id, { level: 4 });
  assert.equal(rainbow.las.imps.length, 0, "Tęczowe hu-hu — wszystkie naraz");
  // Własna odległość ze sceny (L2): `near` decyduje o chochlikach dookoła.
  const near = forestState(3, { seed: "f-hu03" });
  const target = near.las.imps[0];
  const result = shooImp(near, target.id, { level: 2, near: () => false });
  assert.deepEqual(
    result.imps.map((imp) => imp.id),
    [target.id],
  );
  assert.equal(shooImp(near, 999).reason, "nie-ma-szkodnika");
});

test("L1: stos maili — najpierw strażnicy, potem 3 huknięcia; polana na zawsze, najwyżej jedna dziennie", () => {
  let state = dayState(3, "f-stos1");
  openForest(state);
  state.weather.today = "slonce";
  forestMorning(state);
  assert.equal(state.las.pile.glade, "zagajnik");
  assert.equal(hitPile(state).reason, "stos-pilnowany");
  const opened = clearPile(state);
  assert.equal(opened.opened, "zagajnik");
  assert.deepEqual(state.las.glades, ["brama", "zagajnik"]);
  assert.ok(
    state.las.spots.some((spot) => spot.glade === "zagajnik"),
    "nowa polana od razu ma runo",
  );
  assert.equal(hitPile(state).reason, "brak-stosu");
  // Noce: następny stos po `gap` dniach od otwarcia, potem kolejne polany.
  const opens = [state.day];
  for (let night = 0; night < 20 && nextGlade(state); night += 1) {
    state = advanceDay(state).state;
    if (state.las.pile) {
      const result = clearPile(state);
      if (result?.opened) opens.push(state.day);
    }
  }
  assert.deepEqual(state.las.glades, GLADE_IDS);
  assert.equal(nextGlade(state), null);
  for (let index = 1; index < opens.length; index += 1) {
    assert.ok(opens[index] - opens[index - 1] >= FOREST_IMPS.gap, `odstęp ${opens[index - 1]} → ${opens[index]}`);
  }
  assert.ok(opens[opens.length - 1] - opens[0] >= 2 * FOREST_IMPS.gap, "cały Las — po ok. tygodniu");
  // Cały Las odzyskany: chochliki tylko czasem, bez stosu.
  let quiet = 0;
  for (let night = 0; night < 30; night += 1) {
    state = advanceDay(state).state;
    assert.equal(state.las.pile, null);
    assert.ok(state.las.imps.length <= FOREST_IMPS.after.max);
    if (!state.las.imps.length) quiet += 1;
  }
  assert.ok(quiet >= 3, `dni bez chochlików: ${quiet}`);
});

test("L1: Tryb Przytulny — bez chochlików i stosu, polany otwierają się same, po jednej dziennie", () => {
  let state = forestState(3, { cozy: true });
  assert.equal(state.las.imps.length, 0);
  assert.equal(state.las.pile, null);
  const events = [];
  for (let night = 0; night < 5; night += 1) {
    const next = advanceDay(state, { cozy: true });
    state = next.state;
    events.push(...next.events.filter((event) => event.type === "gladeOpened"));
    assert.equal(state.las.imps.length, 0);
  }
  assert.deepEqual(
    events.map((event) => event.glade),
    ["zagajnik", "zakatek", "polanka"],
  );
  assert.ok(events.every((event) => event.cozy));
});

test("L1: Dziczy zakątek — 3 żołędzie raz dziennie, trufla rano z licznikiem pecha, noc bez dzików na farmie", () => {
  let state = forestState(10, { cozy: true });
  assert.equal(feedBoars(state).reason, "polana-zamknieta");
  state.las.glades = ["brama", "zagajnik", "zakatek"];
  assert.equal(feedBoars(state).reason, "brak-zoledzi");
  assert.ok(reasonText("brak-zoledzi").includes("3 żołędzi"));
  // Żołędzie z plecaka i ze skrzyni.
  state.bag["las:zoladz"] = 1;
  state.chest["las:zoladz"] = 60;
  assert.ok(feedBoars(state).ok);
  assert.equal(state.bag["las:zoladz"], undefined);
  assert.equal(state.chest["las:zoladz"], 58);
  assert.equal(feedBoars(state).reason, "juz-nakarmione");
  // Co noc karmienie: trufla najpóźniej przy co 4. karmieniu, najwyżej jedna dziennie.
  let truffles = 0;
  let dry = 0;
  for (let night = 0; night < 12; night += 1) {
    const next = advanceDay(state);
    state = next.state;
    const boars = next.events.find((event) => event.type === "forestBoars");
    assert.ok(boars, "rano po karmieniu");
    if (boars.truffle) {
      truffles += 1;
      dry = 0;
    } else dry += 1;
    assert.ok(dry < BOAR_FEED.pity, "licznik pecha");
    assert.ok(feedBoars(state).ok);
  }
  assert.ok(truffles >= 3 && truffles <= 12);
  assert.equal(state.las.truffles, truffles, "trufle leżą, aż Sówka je zbierze");
  assert.ok(pickTruffle(state).ok);
  assert.equal(state.bag.trufla, 1);
  assert.equal(state.las.stats.truffles, 1);
});

test("L1: nakarmione dziki tej nocy nie przychodzą na farmę — odliczanie stoi w miejscu o dzień", () => {
  const base = forestState(20, { seed: "f-dzik1" });
  base.las.glades = ["brama", "zagajnik", "zakatek"];
  base.pests.boarIn = 1;
  base.weather.upcoming = ["slonce", "slonce", "slonce"];
  const hungry = advanceDay(base);
  assert.ok(
    hungry.events.some((event) => event.type === "boars"),
    "bez karmienia dziki przychodzą",
  );
  const fed = structuredClone(base);
  fed.bag["las:zoladz"] = 3;
  assert.ok(feedBoars(fed).ok);
  const calm = advanceDay(fed);
  assert.ok(!calm.events.some((event) => event.type === "boars"), "nakarmione — tej nocy nie");
  assert.equal(calm.state.pests.boarIn, 1, "odliczanie przesunięte o dzień");
  assert.ok(
    advanceDay(calm.state).events.some((event) => event.type === "boars"),
    "dzień później przychodzą",
  );
});

test("L1: Ćmia latarenka — raz dziennie; rano 1–3 ćmy według pory roku i pogody, nagroda za nowy rodzaj", () => {
  let state = forestState(30, { cozy: true });
  assert.equal(hangLantern(state).reason, "polana-zamknieta");
  state.las.glades = [...GLADE_IDS];
  assert.ok(hangLantern(state).ok);
  assert.equal(hangLantern(state).reason, "juz-wisi");
  const money = state.money;
  const next = advanceDay(state, { cozy: true });
  const moths = next.events.find((event) => event.type === "moths");
  assert.ok(moths.list.length >= LANTERN.min && moths.list.length <= LANTERN.max);
  assert.equal(new Set(moths.list).size, moths.list.length, "różne ćmy");
  assert.equal(next.state.money - money >= moths.fresh.length * LANTERN.reward, true);
  assert.equal(albumCount(next.state), moths.fresh.length);
  // Bez latarenki — bez ciem.
  assert.ok(!advanceDay(next.state, { cozy: true }).events.some((event) => event.type === "moths"));
  // Warunki: Mgiełka tylko w mgłę, Śnieżynka zimą, Festynowa w noc po festynie.
  const ids = (day, weather) => mothChances(day, weather).map(([id]) => id);
  assert.ok(ids(60, "mgla").includes("mgielka") && !ids(60, "slonce").includes("mgielka"));
  assert.ok(ids(90, "slonce").includes("sniezynka") && !ids(40, "slonce").includes("sniezynka"));
  assert.ok(ids(11, "slonce").includes("festynowa") && !ids(12, "slonce").includes("festynowa"));
  // Każda ćma może kiedyś przylecieć.
  const all = new Set();
  for (let day = 2; day <= 113; day += 1) {
    for (const weather of ["slonce", "mgla", "deszcz", "snieg"]) for (const id of ids(day, weather)) all.add(id);
  }
  assert.equal(all.size, MOTH_IDS.length);
});

test("L1: cały album ciem w ok. rok co nocy z latarenką — `complete` przy ostatniej", () => {
  let state = forestState(3, { cozy: true, seed: "f-cmy01" });
  state.las.glades = [...GLADE_IDS];
  let complete = null;
  for (let night = 0; night < 112 * 2 && !complete; night += 1) {
    hangLantern(state);
    const next = advanceDay(state, { cozy: true });
    state = next.state;
    const moths = next.events.find((event) => event.type === "moths");
    if (moths?.complete) complete = state.day;
  }
  assert.ok(complete, "album skończony");
  assert.equal(albumCount(state), MOTH_IDS.length);
  assert.equal(forestSummary(state).moths, MOTH_IDS.length);
});

test("L1: zabłąkana kózka — raz na porę roku, nie w festyn; właściwy krzak — płatki i runo; inaczej wraca sama", () => {
  for (const season of ["wiosna", "lato", "jesien", "zima"]) {
    const day = goatDayOf("f-koza1", 1, season);
    assert.ok(day >= LOST_GOAT.from && day <= LOST_GOAT.to && day !== 10, `${season}: ${day}`);
  }
  let state = forestState(3, { cozy: true, seed: "f-koza1" });
  const seen = [];
  let found = false;
  for (let night = 0; night < SEASON_DAYS * 2; night += 1) {
    const next = advanceDay(state, { cozy: true });
    state = next.state;
    const lost = next.events.find((event) => event.type === "lostGoat");
    if (!lost) continue;
    seen.push(calendarOf(state.day));
    const goat = state.las.lostGoat;
    assert.ok(LOST_GOAT.goats.includes(goat.goat));
    assert.ok(state.las.glades.includes(goat.glade));
    if (found) continue;
    // Pierwszy raz: zły krzak, potem właściwy.
    const wrong = goat.bush === 0 ? 1 : 0;
    assert.equal(searchBush(state, goat.glade, wrong).found, false);
    const petals = petalsOf(state, goat.goat);
    const result = searchBush(state, goat.glade, goat.bush);
    assert.ok(result.found);
    assert.equal(petalsOf(state, goat.goat), petals + LOST_GOAT.petals);
    assert.ok(petalsOf(state, "klementyna") >= LOST_GOAT.petals);
    assert.equal(state.bag[result.gift.key] >= LOST_GOAT.gift, true);
    assert.equal(state.las.lostGoat, null);
    assert.equal(searchBush(state, goat.glade, goat.bush).reason, "brak-kozki");
    found = true;
  }
  assert.equal(seen.length, 2, "raz na porę roku");
  assert.notEqual(seen[0].season, seen[1].season);
  assert.ok(seen.every((entry) => entry.seasonDay !== 10));
  // Druga kózka nieznaleziona — rano wraca sama.
  const back = advanceDay(state, { cozy: true });
  const lostAgain = state.las.lostGoat;
  if (lostAgain) assert.ok(back.events.some((event) => event.type === "goatBack"));
});
