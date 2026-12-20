// Sowia Farma — etap F8 (Analiza 8, rozdz. 4, 5.5, 13.6, 13.7): wygląd pór roku (farma i ulica), festyn raz na porę
// roku (zapowiedź rano, prośba gospodarza, nagroda raz na festyn, zapis), zadania od Wujka Romana (samouczek po kolei
// z nagrodami) i personalizacja farmy z Przytulnego Gniazdka (dach, ścieżka, latarenki, wiatraczki, budka).
import assert from "node:assert/strict";
import { test } from "node:test";
import { FESTIVALS, FESTIVAL_DAY, SEASONS, SEASON_DAYS } from "../../SowiaFarma/config.js";
import { DECOR, DECOR_SLOTS } from "../../SowiaFarma/data/items.js";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { FESTIVAL_TASKS } from "../../SowiaFarma/data/npcs.js";
import { TOWN } from "../../SowiaFarma/data/town.js";
import * as ground from "../../SowiaFarma/render/ground.js";
import { drawTown } from "../../SowiaFarma/render/town.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { buy, festivalToday, joinFestival, setDecor, shopOffers } from "../../SowiaFarma/sim/economy.js";
import { GOALS, checkGoals, currentGoal } from "../../SowiaFarma/sim/tutorial.js";
import { tilesOf } from "../../SowiaFarma/sim/areas.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { hintFor, morningLines } from "../../SowiaFarma/ui/texts.js";

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, stroke: 0, text: [], bad: 0, fills: [] };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  const gradient = { addColorStop: noop };
  const context = {
    calls,
    fill: () => {
      calls.fill += 1;
      calls.fills.push(context.fillStyle);
    },
    stroke: () => (calls.stroke += 1),
    fillRect: (...values) => {
      check(...values);
      calls.fills.push(context.fillStyle);
    },
    fillText: (text, ...values) => {
      check(...values);
      calls.text.push(text);
    },
    measureText: (text) => ({ width: String(text).length * 0.1 }),
    drawImage: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arcTo: noop,
    quadraticCurveTo: noop,
    bezierCurveTo: noop,
    arc: noop,
    ellipse: noop,
    rect: noop,
    roundRect: noop,
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    setTransform: noop,
    clip: noop,
    setLineDash: noop,
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  };
  return context;
}

// Pierwszy dzień pory roku `index`.
const seasonStart = (index) => index * SEASON_DAYS + 1;

// Cała farma narysowana na atrapie płótna (teren, budynki, drzewa, ozdoby).
function paintFarm(state) {
  const context = fakeContext();
  ground.drawTerrain(context, FARM, state, 0, 0, FARM.w - 1, FARM.h - 1);
  for (const building of FARM.buildings) ground.drawBuilding(context, building, state);
  for (const [x, y] of FARM.trees) ground.drawTree(context, x, y);
  ground.drawFarmDecor(context, FARM, state);
  return context.calls;
}

test("F8 pory roku: farma i ulica rysują się w każdej porze roku inaczej (trawa, drzewa, śnieg) i bez błędów", () => {
  const grassColors = new Set();
  for (const [index, season] of SEASONS.entries()) {
    const state = defaultState("f-pory");
    state.day = seasonStart(index) + 3;
    state.levels.szklarnia = 1;
    const calls = paintFarm(state);
    assert.equal(calls.bad, 0, season);
    assert.equal(calls.fills[0], ground.SEASON_LOOKS[season].grass, `${season}: kolor trawy`);
    grassColors.add(calls.fills[0]);
    // Zimą śnieg na dachach domu i szklarni (białe czapy) — w innych porach nie.
    assert.equal(ground.seasonLook().snow, season === "zima");
    const town = fakeContext();
    drawTown(town, TOWN, state);
    assert.equal(town.calls.bad, 0, `ulica: ${season}`);
    assert.ok(town.calls.fills.includes(ground.SEASON_LOOKS[season].grass), `ulica: trawa ${season}`);
  }
  assert.equal(grassColors.size, 4, "cztery różne kolory trawy");
});

test("F8 festyn: raz na porę roku (10. dzień) — zapowiedź rano, prośba, nagroda raz, zapis; poza festynem — nic", () => {
  assert.deepEqual(Object.keys(FESTIVAL_TASKS).sort(), [...SEASONS].sort());
  for (const [index, season] of SEASONS.entries()) {
    const state = defaultState("f-festyn");
    state.day = seasonStart(index) + FESTIVAL_DAY - 1;
    const festival = festivalToday(state);
    assert.equal(festival.name, FESTIVALS[season]);
    assert.equal(festival.done, false);
    // Bez plonów — nie da się; z plonami — nagroda: Dziupaki, serduszka i przedmioty.
    assert.equal(joinFestival(state).reason, "brak-plonow");
    const wants = FESTIVAL_TASKS[season].wants;
    for (const [key, count] of Object.entries(wants.items || {})) state.bag[key] = count;
    const sample = { kwiat: "plon:tulipan", warzywo: "plon:marchew", owoc: "plon:truskawka" };
    for (const [category, count] of Object.entries(wants.anyCategory || {})) state.bag[sample[category]] = count + 1;
    const money = state.money;
    const hearts = state.town.hearts;
    const result = joinFestival(state);
    assert.equal(result.ok, true, season);
    assert.equal(state.money, money + FESTIVAL_TASKS[season].reward.money);
    assert.equal(state.town.hearts, hearts + FESTIVAL_TASKS[season].reward.hearts);
    for (const [key, count] of Object.entries(FESTIVAL_TASKS[season].reward.items)) assert.ok(state.bag[key] >= count);
    assert.equal(festivalToday(state).done, true);
    assert.equal(joinFestival(state).reason, "juz-jest", "drugi raz — nie");
    // Zapis pamięta odebraną nagrodę.
    const loaded = loadState(JSON.parse(JSON.stringify(state)));
    assert.equal(festivalToday(loaded).done, true);
    // Podpowiedź na ulicy przed odebraniem nagrody mówi o festynie.
    const fresh = defaultState("f-festyn");
    fresh.day = state.day;
    assert.match(hintFor(fresh, { place: "miasto" }), new RegExp(FESTIVALS[season]));
  }
  const ordinary = defaultState("f-festyn");
  ordinary.day = FESTIVAL_DAY + 1;
  assert.equal(festivalToday(ordinary), null);
  assert.equal(joinFestival(ordinary).reason, "nie-dzis");
  // Rano w dzień festynu karta „Poranek” go zapowiada.
  let state = defaultState("f-festyn");
  state.day = FESTIVAL_DAY - 1;
  state = advanceDay(state).state;
  assert.equal(state.day, FESTIVAL_DAY);
  assert.equal(state.weather.today, "slonce", "w dzień festynu ładnie");
  const lines = morningLines(state.report.events).map((line) => line.text);
  assert.ok(lines.some((line) => line.includes(FESTIVALS.wiosna)));
  // Nieprawdziwe wpisy festynów w zapisie znikają przy wczytaniu.
  const odd = loadState({ ...defaultState("x"), town: { festivals: { "1:wiosna": true, "1:lato": "tak" } } });
  assert.deepEqual(odd.town.festivals, { "1:wiosna": true });
});

test("F8 zadania od Wujka Romana: po kolei, z nagrodą, bez powtórek; zapis pamięta zrobione", () => {
  const state = defaultState("f-zadania");
  assert.equal(currentGoal(state).id, "kopanie");
  assert.deepEqual(checkGoals(state), [], "na starcie nic nie jest zrobione");
  // Przekop 4 grządek → pierwsze zadanie i nagroda.
  const money = state.money;
  tilesOf(state.areas.pole)
    .slice(0, 4)
    .forEach((tile) => (tile.t = "grzadka"));
  const first = checkGoals(state);
  assert.deepEqual(
    first.map((goal) => goal.id),
    ["kopanie"],
  );
  assert.equal(state.money, money + GOALS[0].reward.money);
  assert.equal(currentGoal(state).id, "siew");
  assert.deepEqual(checkGoals(state), [], "bez powtórek");
  // Kilka zadań naraz (siew, podlewanie i sen zrobione wcześniej) — po kolei w jednym sprawdzeniu.
  state.stats.sown = 4;
  state.stats.watered = 6;
  state.stats.sleeps = 1;
  const seeds = state.bag["nasiona:rzodkiewka"] || 0;
  assert.deepEqual(
    checkGoals(state).map((goal) => goal.id),
    ["siew", "podlewanie", "sen"],
  );
  assert.equal(state.bag["nasiona:rzodkiewka"], seeds + 5, "nagroda: nasiona");
  assert.equal(currentGoal(state).id, "zbior");
  // Zapis i wczytanie: zrobione zostają, nieznane śmieci znikają.
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(currentGoal(loaded).id, "zbior");
  state.stats.harvested = 9;
  state.stats.soldTotal = 3;
  state.stats.ordersDone = 1;
  state.pending.push({ id: "konewka", level: 1 });
  // Analiza 12, R1: ostatnie zadanie — powiększenie pola (zamówione w Stolarni albo przy tabliczce „Powiększ”).
  state.pending.push({ id: "pole", level: 1 });
  // Etap 4, KU5: ostatnie — pierwsze ugotowane danie.
  state.stats.cooked = 1;
  checkGoals(state);
  assert.equal(currentGoal(state), null, "wszystkie zrobione");
  assert.equal(state.tutorial.goals.length, GOALS.length);
});

test("F8 personalizacja: dach, ścieżka, latarenki, wiatraczki i budka w Gniazdku — zakup, ustawienie, rysunek, zapis", () => {
  const farmDecor = Object.entries(DECOR).filter(([, info]) => info.place === "farma");
  assert.ok(farmDecor.length >= 8);
  for (const [key, info] of farmDecor) assert.ok(DECOR_SLOTS.includes(info.slot), key);
  const state = defaultState("f-ozdoby");
  state.money = 10000;
  state.town.hearts = 999;
  const offers = shopOffers(state, "gniazdko").map((offer) => offer.key);
  for (const [key] of farmDecor) assert.ok(offers.includes(key), `${key} w Gniazdku`);
  assert.equal(buy(state, "gniazdko", "dach:niebieski").ok, true);
  assert.equal(state.decor.dach, "dach:niebieski");
  assert.equal(ground.roofOf(state).roof, ground.ROOF_COLORS["dach:niebieski"].roof);
  for (const key of ["sciezka:deski", "latarenki:sowy", "wiatraczki:kolorowe", "budka:ptaki"])
    assert.equal(buy(state, "gniazdko", key).ok, true, key);
  assert.equal(buy(state, "gniazdko", "sciezka:kamyki").ok, true);
  assert.equal(state.decor.sciezka, "sciezka:kamyki", "nowa ścieżka od razu leży");
  assert.equal(setDecor(state, "sciezka:deski").ok, true, "kupioną można przywrócić");
  const plain = paintFarm(defaultState("f-ozdoby"));
  const decorated = paintFarm(state);
  assert.equal(decorated.bad, 0);
  assert.ok(decorated.fill > plain.fill + 20, "ozdoby dodają rysunki");
  assert.ok(decorated.fills.includes(ground.ROOF_COLORS["dach:niebieski"].roof));
  assert.ok(!plain.fills.includes(ground.ROOF_COLORS["dach:niebieski"].roof));
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  for (const slot of ["dach", "sciezka", "latarenki", "wiatraczki", "budka"])
    assert.equal(loaded.decor[slot], state.decor[slot], slot);
  // Ozdoba, której gracz nie ma, nie wchodzi z zapisu.
  const cheat = loadState({ ...defaultState("x"), decor: { dach: "dach:zielony", owned: ["spanie:lozko"] } });
  assert.equal(cheat.decor.dach, null);
});

test("Wujek Roman (decyzja 2026-12-01): listy, zadania i „Jak grać?” mówią o wujku-humbaku, portret w chatce", async () => {
  const { LETTERS } = await import("../../SowiaFarma/data/letters.js");
  const { UNCLE } = await import("../../SowiaFarma/data/npcs.js");
  const GUIDE = (await import("../../shared/meta/guides-data.js")).guideFor("farma");
  const { unclePortrait, drawInterior } = await import("../../SowiaFarma/render/interior.js");
  const { sceneFor } = await import("../../SowiaFarma/data/scenes.js");
  assert.equal(UNCLE, "Wujek Roman");
  assert.match(LETTERS[0].text, /Wujek Roman/);
  const texts = [
    ...LETTERS.map((letter) => `${letter.title} ${letter.text}`),
    GUIDE.summary,
    ...GUIDE.cards.map((card) => card.text),
  ].join(" ");
  assert.doesNotMatch(texts, /[Cc]ioci|Ciocia|\bUla\b|\bUli\b/, "bez dawnej cioci");
  assert.match(GUIDE.summary, /Wujka Romana/);
  const portrait = fakeContext();
  unclePortrait(portrait, 6.62, 0.45);
  assert.equal(portrait.calls.bad, 0);
  assert.ok(portrait.calls.fills.includes("#5b7fc9"), "humbak");
  assert.ok(portrait.calls.fills.includes("#e8c86a"), "słomkowy kapelusz");
  // Portret wisi w chatce (pierwszym pokoju domu).
  const house = fakeContext();
  drawInterior(house, sceneFor("dom", defaultState("f-wujek")), defaultState("f-wujek"));
  assert.ok(house.calls.fills.includes("#5b7fc9"));
});
