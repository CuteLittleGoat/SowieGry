// Sowia Farma — Lochy pod starym zamkiem, etap K5b (Analiza 9, rozdz. 3.7 i 4.8): otwarcie przy rekordzie −30
// w kopalni, wyprawa (rekord lochów w `mine.places`), generator lochów (strefy, gruz, beczki, kufry, zbroje, szkodniki
// lochów, dawne monety na posadzce, więcej skrzynek), wydarzenia (bez Kryształowej komnaty, zamkowe napisy), łupy
// (zamkowe skarby — na targu), boss Królowa Mszyc (kolory, mszyce-dworzanki w fazie 2) i walka: stonka celuje
// i szarżuje, przędziorek zostawia pajęczynki, mączliki krążą wokół Sówki, wciornastek po ataku ucieka.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DUNGEON_CHEST,
  DUNGEON_COIN,
  DUNGEON_ZONES,
  FOES,
  PLACES,
  PLACE_BOSS,
  PLACE_FOES,
  ROCKS,
  eventInfo,
  zoneOf,
} from "../../SowiaFarma/data/mine.js";
import { MINE_ITEMS, isMineItem, itemInfo } from "../../SowiaFarma/data/items.js";
import { COMBAT, createCombat, owlAttack, stepCombat, useAbility } from "../../SowiaFarma/sim/combat.js";
import { sell, sellPrice } from "../../SowiaFarma/sim/economy.js";
import {
  bossVariant,
  breakRock,
  currentLevel,
  defeatBoss,
  finishRun,
  generateLevel,
  mineOf,
  placeOpen,
  rollEvent,
  startRun,
} from "../../SowiaFarma/sim/mine.js";
import { levelScene, lobbyScene } from "../../SowiaFarma/world/mine-scene.js";
import { defaultState } from "../../SowiaFarma/state.js";

// Farma w 30. dniu z rekordem kopalni `best`.
function farmWith(best = 30, seed = "f-lochy01") {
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

test("Lochy: otwiera rekord −30 w kopalni; własny rekord i wyprawy, rekord kopalni bez zmian", () => {
  assert.equal(PLACES.lochy.open, 30);
  assert.equal(PLACES.lochy.soon, undefined);
  const state = farmWith(29);
  const mine = mineOf(state);
  assert.equal(placeOpen(mine, "lochy"), false);
  assert.equal(startRun(state, "czarodziejka", "lochy").reason, "miejsce-zamkniete");
  mine.best = 30;
  assert.equal(placeOpen(mine, "lochy"), true);
  assert.deepEqual(lobbyScene(state).open, ["kopalnia", "las", "grota", "lochy"]);
  assert.ok(startRun(state, "czarodziejka", "lochy").ok);
  assert.equal(mine.run.place, "lochy");
  const level = currentLevel(state);
  assert.equal(level.place, "lochy");
  assert.equal(levelScene(state).name, "Lochy pod starym zamkiem");
  mine.run.deepest = 9;
  finishRun(state);
  assert.equal(mine.places.lochy.best, 9);
  assert.equal(mine.places.lochy.runs, 1);
  assert.equal(mine.best, 30, "rekord kopalni bez zmian");
});

test("generator lochów (300 poziomów): strefy, gruz i skarby, szkodniki lochów, monety na posadzce, więcej skrzynek", () => {
  assert.equal(zoneOf(1, "lochy").id, "piwnice");
  assert.equal(zoneOf(10, "lochy").id, "zbrojownia");
  assert.equal(zoneOf(20, "lochy").id, "skarbiec");
  assert.equal(zoneOf(30, "lochy").label, "Zamkowe piwnice II");
  const rocks = new Set(DUNGEON_ZONES.flatMap((zone) => Object.keys(zone.rocks)));
  for (const id of rocks) assert.ok(ROCKS[id], id);
  for (const id of ["gruz", "beczka", "kufer", "zbroja"]) assert.equal(ROCKS[id].place, "lochy");
  assert.equal(ROCKS.gruz.drop, null, "gruz — zwykła przeszkoda");
  const pests = new Set(PLACE_FOES.lochy);
  assert.deepEqual([...pests].sort(), ["maczlik", "przedziorek", "stonka", "wciornastek"]);
  let coins = 0;
  let hidden = 0;
  let chests = 0;
  let mineChests = 0;
  for (let levelNo = 1; levelNo <= 300; levelNo += 1) {
    const key = `farma:f-lochy-gen:lochy:1:${levelNo}`;
    const level = generateLevel(key, levelNo, null, { place: "lochy" });
    assert.equal(level.place, "lochy");
    assert.equal(level.zone.place, "lochy");
    for (const rock of level.rocks) assert.ok(rocks.has(rock.kind), `${levelNo}: ${rock.kind}`);
    for (const foe of level.foes) {
      assert.ok(pests.has(foe.kind), `${levelNo}: ${foe.kind}`);
      assert.ok(FOES[foe.kind].from <= levelNo);
    }
    for (const item of level.pickups) assert.equal(item.key, DUNGEON_COIN);
    coins += level.pickups.length;
    chests += level.chests.length;
    mineChests += generateLevel(`farma:f-lochy-gen:kopalnia:1:${levelNo}`, levelNo).chests.length;
    if (level.ladder.hidden === "rock") {
      hidden += 1;
      assert.equal(level.rocks.find((rock) => rock.ladder).kind, "gruz");
    }
    assert.deepEqual(generateLevel(key, levelNo, null, { place: "lochy" }), level, "to samo ziarno — ten sam poziom");
  }
  assert.ok(coins > 200, `monety na poziomach: ${coins}`);
  assert.ok(hidden > 50, "drabina czasem pod gruzem");
  assert.equal(DUNGEON_CHEST, 1.5);
  assert.ok(chests > mineChests * 1.2, `skrzynki: lochy ${chests}, kopalnia ${mineChests}`);
  // Tajne przejście: drabina za gruzem.
  const tunnel = generateLevel("farma:f-lochy-tunel:lochy:1:8", 8, { kind: "tunel" }, { place: "lochy" });
  assert.ok(tunnel.rocks.filter((rock) => rock.tunnel).every((rock) => rock.kind === "gruz"));
});

test("wydarzenia w lochach: bez Kryształowej komnaty i grzybowego deszczu, zamkowe napisy, Królowa Mszyc", () => {
  const seen = new Set();
  for (let index = 0; index < 3000; index += 1) {
    const run = { place: "lochy", boss: { misses: 0 }, lastEvent: null };
    const levelNo = 3 + (index % 40);
    const event = rollEvent(run, levelNo, `farma:f-lochy-wyd:lochy:${index}:${levelNo}`);
    if (event) seen.add(event.kind);
  }
  for (const kind of ["kozka", "kupiec", "zrodelko", "golab", "zagadka", "tunel", "ciemny"])
    assert.ok(seen.has(kind), kind);
  assert.ok(!seen.has("komnata"));
  assert.ok(!seen.has("grzybowy-deszcz"));
  assert.equal(eventInfo("boss", "lochy").name, "Królowa Mszyc");
  assert.equal(eventInfo("zrodelko", "lochy").name, "Zamkowa studnia");
  assert.match(eventInfo("golab", "lochy").text, /w lochach/);
  assert.equal(eventInfo("tunel", "lochy").name, "Tajne przejście");
  assert.equal(eventInfo("ciemny", "lochy").name, "Zgasłe pochodnie");
});

test("łupy lochów: zamkowe skarby z beczek, kufrów i zbroi (sprzedaż na targu), monety z gruzu; boss — ruda i skarby", () => {
  for (const key of ["zamek:moneta", "zamek:kielich", "zamek:herb"]) {
    assert.ok(MINE_ITEMS[key], key);
    assert.ok(isMineItem(key));
    assert.equal(itemInfo(key).name, MINE_ITEMS[key].name);
    assert.equal(MINE_ITEMS[key].place, "targ");
  }
  assert.equal(ROCKS.beczka.drop, "zamek:moneta");
  assert.equal(ROCKS.kufer.drop, "zamek:kielich");
  assert.equal(ROCKS.zbroja.drop, "zamek:herb");
  const state = farmWith(30, "f-lochy-lup");
  mineOf(state).pick = 1;
  startRun(state, "wojowniczka", "lochy");
  const mine = mineOf(state);
  const found = new Set();
  for (let attempt = 0; attempt < 8; attempt += 1) {
    // Piwnice (poziomy 1–4) i Zbrojownia (11–14 — tam stare zbroje).
    mine.run.level = attempt < 4 ? 1 + attempt : 7 + attempt;
    mine.run.cleared = { rocks: [], foes: [], chests: [], pickups: [] };
    const level = currentLevel(state);
    for (const [index, rock] of level.rocks.entries()) {
      const result = breakRock(state, index);
      if (!result.ok) continue;
      if (ROCKS[rock.kind].drop) assert.equal(result.drops[0][0], ROCKS[rock.kind].drop);
      for (const [key] of result.drops) {
        assert.ok(
          ["ruda:", "zamek:", "nasiona:"].some((prefix) => key.startsWith(prefix)) || key === "dziupaki",
          `${rock.kind}: ${key}`,
        );
        found.add(key);
      }
    }
  }
  for (const key of ["zamek:moneta", "zamek:kielich", "zamek:herb", "ruda:miedz"]) assert.ok(found.has(key), key);
  withEvent(state, "boss");
  assert.equal(bossVariant(state), "Królowa Mszyc");
  const boss = defeatBoss(state);
  assert.ok(boss.ok);
  assert.ok(boss.drops[0][0].startsWith("ruda:"));
  assert.ok(boss.drops[1][0].startsWith("zamek:"));
  finishRun(state);
  assert.equal(mine.places.lochy.bosses, 1);
  mine.places.lochy.bosses = 3;
  mine.place = "lochy";
  assert.equal(bossVariant(state), PLACE_BOSS.lochy.variants[1]);
  // Na targu: skarby kupują (w Kwiaciarni — nie).
  state.bag["zamek:kielich"] = 2;
  assert.equal(sellPrice(state, "zamek:kielich", "targ"), MINE_ITEMS["zamek:kielich"].sell);
  assert.equal(sellPrice(state, "zamek:kielich", "kwiaciarnia"), 0);
  const money = state.money;
  assert.ok(sell(state, "zamek:kielich", 1, "targ").ok);
  assert.equal(state.money, money + MINE_ITEMS["zamek:kielich"].sell);
});

const stats = { damage: 1, range: 1, pierce: 1, stars: 6, cooldown: 1, ability: "orbita", firstHitFree: false };
// Poziom do walki z przeciwnikami `foes` (i wydarzeniem).
const dungeonLevel = (foes, levelNo = 3, event = null) => ({
  key: `farma:f-lochy-walka:lochy:1:${levelNo}`,
  level: levelNo,
  place: "lochy",
  foes,
  event,
});
// Walka przez `seconds` sekund krokami 1/30 s i zebrane zdarzenia.
const run = (combat, owl, seconds, options) => {
  const events = [];
  for (let time = 0; time < seconds; time += 1 / 30) events.push(...stepCombat(combat, 1 / 30, owl, options));
  return events;
};

test("stonka: z kilku kafelków celuje (strzałka), potem szarżuje prosto — rani, gdy Sówka stoi; unik w bok chroni", () => {
  const combat = createCombat(dungeonLevel([{ kind: "stonka", x: 2, y: 2 }]), stats);
  const beetle = combat.foes[0];
  beetle.state = "chase";
  beetle.cd = 0;
  const owl = { x: 4.5, y: 2.5, facing: -1 };
  const aim = stepCombat(combat, 1 / 30, owl);
  assert.ok(aim.some((event) => event.type === "aim"));
  assert.equal(beetle.state, "aim");
  assert.ok(beetle.dx > 0.9, "celuje w Sówkę");
  // Sówka stoi — szarża dobiega i rani.
  const events = run(combat, owl, COMBAT.dashWarn + COMBAT.dashTime + 0.1);
  assert.ok(events.some((event) => event.type === "hurt" && event.kind === "stonka"));
  // Unik w bok: druga stonka celuje, Sówka odlatuje w górę — szarża przelatuje obok.
  const dodge = createCombat(dungeonLevel([{ kind: "stonka", x: 2, y: 4 }]), stats);
  const other = dodge.foes[0];
  other.state = "chase";
  other.cd = 0;
  const owl2 = { x: 4.5, y: 4.5, facing: -1 };
  stepCombat(dodge, 1 / 30, owl2);
  assert.equal(other.state, "aim");
  owl2.y = 2.5;
  const missed = run(dodge, owl2, COMBAT.dashWarn + COMBAT.dashTime);
  assert.ok(!missed.some((event) => event.type === "hurt"));
  assert.ok(other.x > 3.5, `przebiegła prosto: ${other.x}`);
  assert.ok(Math.abs(other.y - 4.5) < 0.05, "nie skręca");
  // Ściana zatrzymuje szarżę.
  const wall = createCombat(dungeonLevel([{ kind: "stonka", x: 2, y: 6 }]), stats);
  const stopped = wall.foes[0];
  stopped.state = "chase";
  stopped.cd = 0;
  const owl3 = { x: 4.5, y: 6.5, facing: -1 };
  stepCombat(wall, 1 / 30, owl3);
  owl3.y = 9.5;
  run(wall, owl3, COMBAT.dashWarn + COMBAT.dashTime, { isFloor: (x) => x < 4 });
  assert.ok(stopped.x < 4, "ściana zatrzymuje");
  // Orbita przerywa celowanie.
  const orbit = createCombat(dungeonLevel([{ kind: "stonka", x: 2, y: 2 }]), stats);
  orbit.foes[0].state = "chase";
  orbit.foes[0].cd = 0;
  stepCombat(orbit, 1 / 30, { x: 4.5, y: 2.5, facing: -1 });
  assert.equal(orbit.foes[0].state, "aim");
  useAbility(orbit, { x: 4.5, y: 2.5, facing: -1 }, { ...stats, ability: "orbita" });
  assert.equal(orbit.foes[0].state, "chase");
});

test("przędziorek zostawia pajęczynki (spowalniają jak śluz), mączliki krążą wokół Sówki, wciornastek po ataku ucieka", () => {
  const mites = createCombat(dungeonLevel([{ kind: "przedziorek", x: 2, y: 2 }]), stats);
  const mite = mites.foes[0];
  mite.state = "chase";
  const owl = { x: 7.5, y: 2.5, facing: -1 };
  run(mites, owl, COMBAT.webEvery * 2 + 0.2);
  const webs = mites.slime.filter((spot) => spot.kind === "web");
  assert.ok(webs.length >= 2, `pajęczynki: ${webs.length}`);
  const web = webs[0];
  const slowed = stepCombat(mites, 1 / 30, { x: web.x, y: web.y, facing: 1 });
  const slime = slowed.find((event) => event.type === "slime");
  assert.equal(slime?.kind, "web");
  assert.ok(mites.slow > 0);
  // Pajęczynki bledną po `webLife` s.
  run(mites, { x: 30, y: 30, facing: 1 }, COMBAT.webLife + 0.5);
  assert.ok(mites.slime.every((spot) => spot.life > 0));
  // Mączliki: krążą wokół Sówki (różne strony), nie stoją w jednym miejscu.
  const flies = createCombat(
    dungeonLevel([
      { kind: "maczlik", x: 4, y: 4 },
      { kind: "maczlik", x: 5, y: 3 },
    ]),
    stats,
  );
  const center = { x: 4.5, y: 4.5, facing: 1 };
  for (const fly of flies.foes) fly.state = "chase";
  const angles = [];
  for (let step = 0; step < 6; step += 1) {
    run(flies, center, 0.4);
    const fly = flies.foes[0];
    angles.push(Math.atan2(fly.y - center.y, fly.x - center.x));
    assert.ok(Math.hypot(fly.x - center.x, fly.y - center.y) < COMBAT.circleRadius + 0.5);
  }
  assert.ok(new Set(angles.map((angle) => Math.round(angle * 2))).size >= 3, "krąży");
  // Wciornastek: po ataku ucieka od Sówki.
  const thrips = createCombat(dungeonLevel([{ kind: "wciornastek", x: 4, y: 4 }]), stats);
  const bug = thrips.foes[0];
  bug.state = "chase";
  bug.cd = 0;
  const near = { x: 5.3, y: 4.5, facing: -1 };
  const events = run(thrips, near, COMBAT.windup + 0.2);
  assert.ok(events.some((event) => event.type === "warn"));
  assert.ok(bug.scurryT > 0, "ucieka");
  const before = Math.hypot(bug.x - near.x, bug.y - near.y);
  run(thrips, near, 0.6);
  assert.ok(Math.hypot(bug.x - near.x, bug.y - near.y) > before, "oddala się");
  // Trafiony wciornastek (2 punkty) — przepędzony dwoma ciosami.
  thrips.attackCd = 0;
  bug.x = near.x - 0.8;
  bug.y = near.y;
  assert.ok(owlAttack(thrips, 0, near, { ...stats, damage: 2 }).ok);
  assert.equal(bug.gone, true);
});

test("Królowa Mszyc: rzuca kroplami spadzi, w fazie 2 woła mszyce-dworzanki (bez sióstr)", () => {
  const arena = createCombat(dungeonLevel([], 5, { kind: "boss", boss: { x: 6, y: 3 } }), stats);
  const boss = arena.foes.find((foe) => foe.kind === "boss");
  const shots = run(arena, { x: 6.5, y: 12.5, facing: 1 }, 4);
  assert.ok(shots.some((event) => event.type === "dust"));
  boss.hp = boss.max * 0.5;
  const events = run(arena, { x: 6.5, y: 12.5, facing: 1 }, 0.2);
  const summon = events.find((event) => event.type === "summon");
  assert.equal(summon.kind, "mszyca");
  const helpers = arena.foes.filter((foe) => foe.summoned);
  assert.ok(helpers.length >= 3);
  assert.ok(
    helpers.every((foe) => foe.kind === "mszyca" && foe.bred),
    "dworzanki nie przyprowadzają sióstr",
  );
});
