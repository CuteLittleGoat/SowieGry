// Sowia Farma — miejsca wypraw i Ciemny Las, etap K5b (Analiza 9, rozdz. 3.7 i 4.8): drogowskaz (las otwiera rekord
// −10 w kopalni, Grota i Lochy — „wkrótce”), wyprawa do lasu (własne ziarno, rekord miejsca w `mine.places`, rekord
// kopalni bez zmian), generator lasu (strefy lasu, przeszkody zamiast kamieni, szkodniki zamiast ciem, grzyby leśne,
// drabina pod krzakiem), wydarzenia (bez Kryształowej komnaty, własne napisy), łupy lasu (żołędzie, szyszki, piórka,
// grzyby — bez rud i skamieniałości), boss Królowa Bielinków (kolory, gąsieniczki w fazie 2) i walka ze szkodnikami
// (mszyca przyprowadza siostrę, ślimak chowa się w muszelkę i zostawia śluz, gąsienica pełznie falami).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EVENTS,
  FOES,
  FOREST_MUSHROOMS,
  FOREST_ZONES,
  PLACES,
  PLACE_BOSS,
  PLACE_FOES,
  ROCKS,
  eventInfo,
  zoneOf,
} from "../../SowiaFarma/data/mine.js";
import { MINE_ITEMS, isMineItem, itemInfo } from "../../SowiaFarma/data/items.js";
import { COMBAT, createCombat, owlAttack, stepCombat } from "../../SowiaFarma/sim/combat.js";
import {
  bossVariant,
  breakRock,
  choosePlace,
  currentLevel,
  defeatBoss,
  descend,
  finishRun,
  generateLevel,
  levelKey,
  mineOf,
  normalizeMine,
  openChest,
  placeBest,
  placeOpen,
  rollEvent,
  shooFoe,
  startRun,
} from "../../SowiaFarma/sim/mine.js";
import { lobbyScene, mineSpotAt } from "../../SowiaFarma/world/mine-scene.js";
import { defaultState } from "../../SowiaFarma/state.js";

const FOREST_GOODS = new Set(["las:zoladz", "las:szyszka", "las:piorko", "grzyb:opienka", ...FOREST_MUSHROOMS]);

/** Farma z otwartą kopalnią i rekordem `best` w kopalni. */
function farmWith(best = 10, seed = "f-las01") {
  const state = defaultState(seed);
  state.day = 30;
  mineOf(state).best = best;
  return state;
}

// Bieżący poziom wyprawy z wydarzeniem `kind` (nic jeszcze nie rozbite).
function withEvent(state, kind, extra = {}) {
  const run = mineOf(state).run;
  run.event = { kind, done: false, ...extra };
  run.cleared = { rocks: [], foes: [], chests: [], pickups: [] };
  return currentLevel(state);
}

test("drogowskaz: las otwiera rekord −10 w kopalni, Grota — rekord −20, Lochy — rekord −30; wybór miejsca przed wyprawą", () => {
  assert.deepEqual(Object.keys(PLACES), ["kopalnia", "las", "grota", "lochy", "neonowo"]);
  const state = farmWith(9);
  const mine = mineOf(state);
  assert.equal(placeOpen(mine, "kopalnia"), true);
  assert.equal(placeOpen(mine, "las"), false);
  assert.deepEqual(choosePlace(state, "las"), { ok: false, reason: "miejsce-zamkniete" });
  assert.equal(startRun(state, "wojowniczka", "las").reason, "miejsce-zamkniete");
  mine.best = 10;
  assert.equal(placeOpen(mine, "las"), true);
  assert.equal(placeOpen(mine, "grota"), false, "Grota — od rekordu −20");
  mine.best = 20;
  assert.equal(placeOpen(mine, "grota"), true);
  mine.best = 10;
  assert.equal(placeOpen(mine, "lochy"), false);
  assert.ok(choosePlace(state, "las").ok);
  assert.equal(mine.place, "las");
  assert.equal(choosePlace(state, "nigdzie").ok, false);
  // Przedsionek: drogowskaz na kafelku (2, 7) i lista otwartych miejsc (kłódki na deseczkach).
  const lobby = lobbyScene(state);
  assert.deepEqual(lobby.open, ["kopalnia", "las"]);
  assert.equal(mineSpotAt(lobby, 2, 7).kind, "sign");
  assert.notEqual(lobbyScene().version, lobby.version);
});

test("wyprawa do lasu: własne ziarno, rekord lasu w `mine.places`, rekord kopalni bez zmian, wynik z miejscem", () => {
  const state = farmWith(12);
  const mine = mineOf(state);
  const started = startRun(state, "poszukiwaczka", "las");
  assert.ok(started.ok);
  assert.equal(mine.run.place, "las");
  assert.equal(mine.run.bestBefore, 0);
  assert.match(levelKey(state, mine.run), /^farma:f-las01:las:1:1$/);
  const level = currentLevel(state);
  assert.equal(level.place, "las");
  assert.equal(level.zone.id, "paprocie");
  for (let index = 0; index < 13; index += 1) descend(state);
  assert.equal(mine.best, 12, "rekord kopalni bez zmian");
  assert.equal(placeBest(mine, "las"), mine.run.level);
  const result = finishRun(state);
  assert.equal(result.place, "las");
  assert.equal(result.record, true);
  assert.equal(mine.places.las.runs, 1);
  assert.equal(mine.places.las.best, result.deepest);
  assert.equal(mine.place, "las", "następnym razem drogowskaz pamięta las");
  // Zapis: miejsca i wyprawa wracają; nieznane — kopalnia.
  const saved = normalizeMine(JSON.parse(JSON.stringify(mine)));
  assert.deepEqual(saved.places.las, mine.places.las);
  assert.equal(saved.place, "las");
  const broken = normalizeMine({ ...mine, place: "zamek", places: { las: { best: "x" }, smok: { best: 3 } } });
  assert.equal(broken.place, "kopalnia");
  assert.deepEqual(broken.places, { las: { best: 0, runs: 0, bosses: 0 } });
  assert.equal(normalizeMine({ ...mine, run: { cls: "wojowniczka", place: "zamek" } }).run.place, "kopalnia");
});

test("generator lasu (300 poziomów): strefy lasu, przeszkody zamiast kamieni, szkodniki zamiast ciem, grzyby leśne", () => {
  assert.equal(zoneOf(1, "las").id, "paprocie");
  assert.equal(zoneOf(10, "las").id, "swietliki");
  assert.equal(zoneOf(20, "las").id, "mglisty");
  assert.equal(zoneOf(30, "las").label, "Paprociowy gąszcz II");
  const obstacles = new Set(FOREST_ZONES.flatMap((zone) => Object.keys(zone.rocks)));
  for (const id of obstacles) assert.equal(ROCKS[id].place, "las");
  const pests = new Set(PLACE_FOES.las);
  assert.deepEqual([...pests].sort(), ["cma-bukszpanowa", "gasienica", "mszyca", "slimak"]);
  let hidden = 0;
  let mushrooms = 0;
  for (let levelNo = 1; levelNo <= 300; levelNo += 1) {
    const key = `farma:f-las-gen:las:1:${levelNo}`;
    const level = generateLevel(key, levelNo, null, { place: "las" });
    assert.equal(level.place, "las");
    assert.equal(level.zone.place, "las");
    for (const rock of level.rocks) assert.ok(obstacles.has(rock.kind), `${levelNo}: ${rock.kind}`);
    for (const foe of level.foes) {
      assert.ok(pests.has(foe.kind), `${levelNo}: ${foe.kind}`);
      assert.ok(FOES[foe.kind].from <= levelNo);
    }
    for (const item of level.pickups) assert.ok(FOREST_MUSHROOMS.includes(item.key));
    mushrooms += level.pickups.length;
    if (level.ladder.hidden === "rock") {
      hidden += 1;
      assert.equal(level.rocks.find((rock) => rock.ladder).kind, "krzak");
    }
    assert.deepEqual(generateLevel(key, levelNo, null, { place: "las" }), level, "ten sam poziom z tego samego ziarna");
  }
  assert.ok(hidden > 50, "drabina czasem pod krzakiem");
  assert.ok(mushrooms > 200, "grzyby leśne na poziomach");
  // Kopalnia bez zmian: ćmy i kamienie kopalni.
  const mine = generateLevel("farma:f-las-gen:kopalnia:1:7", 7);
  assert.equal(mine.place, "kopalnia");
  for (const foe of mine.foes) assert.notEqual(FOES[foe.kind].place, "las");
});

test("wydarzenia w lesie: bez Kryształowej komnaty, grzybowy wysyp na Polanie świetlików, leśne napisy", () => {
  const seen = new Set();
  for (let index = 0; index < 3000; index += 1) {
    const run = { place: "las", boss: { misses: 0 }, lastEvent: null };
    const levelNo = 3 + (index % 40);
    const event = rollEvent(run, levelNo, `farma:f-las-wyd:las:${index}:${levelNo}`);
    if (!event) continue;
    seen.add(event.kind);
    assert.notEqual(event.kind, "komnata");
    if (event.kind === "grzybowy-deszcz") assert.equal(zoneOf(levelNo, "las").id, "swietliki");
  }
  for (const kind of ["kozka", "kupiec", "zrodelko", "golab", "zagadka", "tunel", "ciemny", "grzybowy-deszcz"])
    assert.ok(seen.has(kind), kind);
  assert.equal(eventInfo("boss", "las").name, "Królowa Bielinków");
  assert.equal(eventInfo("boss").name, "Ćma Księżycowa");
  assert.match(eventInfo("golab", "las").text, /w lesie/);
  assert.equal(eventInfo("kupiec", "las").text, EVENTS.kupiec.text);
  assert.equal(eventInfo("nic"), null);
  // Grzybowy wysyp: 8–12 grzybów leśnych.
  const level = generateLevel("farma:f-las-wyd:las:1:12", 12, { kind: "grzybowy-deszcz" }, { place: "las" });
  assert.ok(level.pickups.length >= 8);
  for (const item of level.pickups) assert.ok(FOREST_MUSHROOMS.includes(item.key));
});

test("łupy lasu: żołędzie, szyszki, piórka i grzyby (bez rud i skamieniałości) — u Flory w kwiaciarni", () => {
  for (const key of FOREST_GOODS) {
    assert.ok(MINE_ITEMS[key], key);
    assert.ok(isMineItem(key));
    assert.equal(itemInfo(key).name, MINE_ITEMS[key].name);
    assert.equal(MINE_ITEMS[key].place, "kwiaciarnia");
  }
  const state = farmWith(10, "f-las-lup");
  startRun(state, "wojowniczka", "las");
  const mine = mineOf(state);
  let level = currentLevel(state);
  for (const [index, rock] of level.rocks.entries()) {
    const result = breakRock(state, index);
    if (!result.ok) continue;
    for (const [key] of result.drops)
      assert.ok(FOREST_GOODS.has(key) || key === "dziupaki" || key.startsWith("nasiona:"), `${rock.kind}: ${key}`);
  }
  for (const [index] of level.foes.entries()) shooFoe(state, index);
  for (const [key] of Object.entries(mine.run.loot))
    assert.ok(!key.startsWith("ruda:") && !key.startsWith("krysztal:"));
  // Skrzynka i boss — leśne łupy, Królowa Bielinków w czterech kolorach.
  level = withEvent(state, "boss");
  assert.equal(bossVariant(state), "Królowa Bielinków");
  const boss = defeatBoss(state);
  assert.ok(boss.ok);
  assert.equal(boss.variant, "Królowa Bielinków");
  assert.equal(boss.drops[0][0], "las:piorko");
  assert.ok(FOREST_MUSHROOMS.includes(boss.drops[1][0]));
  assert.ok(!boss.drops.some(([key]) => key.startsWith("skamienialosc:")));
  for (const [index] of currentLevel(state).chests.entries()) {
    const chest = openChest(state, index);
    assert.ok(FOREST_GOODS.has(chest.drops[0][0]));
  }
  finishRun(state);
  assert.equal(mine.places.las.bosses, 1);
  assert.equal(mine.bosses, 1);
  mine.places.las.bosses = 3;
  mine.place = "las";
  assert.equal(bossVariant(state), PLACE_BOSS.las.variants[1]);
  mine.place = "kopalnia";
  assert.equal(bossVariant(state), "Ćma Księżycowa", "bossowie lasu nie zmieniają koloru Ćmy Księżycowej");
});

const stats = { damage: 1, range: 1, pierce: 1, stars: 6, cooldown: 1, ability: "huragan", firstHitFree: false };
// Poziom do walki z przeciwnikami `foes` (i wydarzeniem).
const forestLevel = (foes, levelNo = 1, event = null) => ({
  key: `farma:f-las-walka:las:1:${levelNo}`,
  level: levelNo,
  place: "las",
  foes,
  event,
});
// Walka przez `seconds` sekund krokami 1/30 s i zebrane zdarzenia.
const run = (combat, owl, seconds, options) => {
  const events = [];
  for (let time = 0; time < seconds; time += 1 / 30) events.push(...stepCombat(combat, 1 / 30, owl, options));
  return events;
};

test("mszyca: nieprzepędzona po 6 s przyprowadza siostrę (raz); siostra bez łupów i bez własnych sióstr", () => {
  const combat = createCombat(forestLevel([{ kind: "mszyca", x: 4, y: 5 }]), stats);
  const owl = { x: 4.5, y: 6.5, facing: 1 };
  const events = run(combat, owl, FOES.mszyca.breed + 0.5);
  const breed = events.filter((event) => event.type === "breed");
  assert.equal(breed.length, 1);
  const sister = combat.foes.find((foe) => foe.sister);
  assert.ok(sister && sister.summoned && sister.bred);
  assert.equal(run(combat, owl, 8).filter((event) => event.type === "breed").length, 0);
  combat.attackCd = 0;
  const shot = owlAttack(combat, sister.index, { x: sister.x - 0.5, y: sister.y, facing: 1 }, stats);
  const shooed = shot.events.find((event) => event.type === "shooed");
  assert.ok(shooed.summoned && shooed.sister);
  // Daleko od Sówki (spokój) — bez sióstr.
  const calm = createCombat(forestLevel([{ kind: "mszyca", x: 4, y: 5 }]), stats);
  assert.equal(run(calm, { x: 30, y: 30, facing: 1 }, 10).filter((event) => event.type === "breed").length, 0);
});

test("ślimak: po trafieniu chowa się w muszelkę (połowa obrażeń, stoi), zostawia śluz, który spowalnia Sówkę", () => {
  const combat = createCombat(forestLevel([{ kind: "slimak", x: 3, y: 2 }]), stats);
  const owl = { x: 2.5, y: 2.5, facing: 1 };
  const first = owlAttack(combat, 0, owl, stats);
  assert.equal(first.events.find((event) => event.type === "hit").amount, 1);
  const snail = combat.foes[0];
  assert.ok(snail.shellT > 0);
  const where = { x: snail.x, y: snail.y };
  run(combat, owl, 0.6);
  assert.deepEqual({ x: snail.x, y: snail.y }, where, "w muszelce stoi");
  combat.attackCd = 0;
  assert.equal(owlAttack(combat, 0, owl, stats).events.find((event) => event.type === "hit").amount, 0.5);
  // Śluz: ślimak w ruchu zostawia plamy; Sówka na plamie — wolniej (zdarzenie `slime`).
  const trail = createCombat(forestLevel([{ kind: "slimak", x: 2, y: 2 }]), stats);
  run(trail, { x: 6.5, y: 2.5, facing: -1 }, 4);
  assert.ok(trail.slime.length >= 2);
  const spot = trail.slime[0];
  trail.slow = 0;
  const events = stepCombat(trail, 1 / 30, { x: spot.x, y: spot.y, facing: 1 });
  assert.ok(events.some((event) => event.type === "slime"));
  assert.ok(trail.slow > 0);
  run(trail, { x: 30, y: 30, facing: 1 }, COMBAT.slimeLife + 1);
  assert.equal(trail.slime.length, 0, "śluz blednie, a ślimak w spokoju go nie zostawia");
});

test("gąsienica pełznie falami (wolniej niż ćma tej samej szybkości); Królowa Bielinków woła gąsieniczki", () => {
  const owl = { x: 12.5, y: 2.5, facing: -1 };
  const caterpillar = createCombat(forestLevel([{ kind: "gasienica", x: 2, y: 2 }]), stats);
  caterpillar.foes[0].state = "chase";
  run(caterpillar, owl, 2);
  const moved = caterpillar.foes[0].x - 2.5;
  assert.ok(moved > 0.3 && moved < 2 * FOES.gasienica.speed, String(moved));
  const arena = createCombat(forestLevel([], 5, { kind: "boss", boss: { x: 6, y: 3 } }), stats);
  const boss = arena.foes.find((foe) => foe.kind === "boss");
  boss.hp = boss.max * 0.5;
  const events = run(arena, { x: 6.5, y: 9.5, facing: 1 }, 0.2);
  const summon = events.find((event) => event.type === "summon");
  assert.equal(summon.kind, "gasienica");
  assert.ok(arena.foes.filter((foe) => foe.summoned).every((foe) => foe.kind === "gasienica"));
});
