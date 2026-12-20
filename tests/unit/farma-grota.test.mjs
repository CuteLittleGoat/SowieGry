// Sowia Farma — Górska Grota, etap K5b (Analiza 9, rozdz. 3.7 i 4.8): otwarcie przy rekordzie −20 w kopalni, wyprawa
// (rekord groty w `mine.places`, rekord kopalni bez zmian), generator groty (strefy, kamienie i skałki z ziołami,
// szkodniki groty, zioła na podłodze), wydarzenia (z Kryształową komnatą, własne napisy), łupy (rudy, kryształy,
// górskie zioła), boss Turkuć Olbrzym (kolory, małe turkucie w fazie 2) i walka: turkuć ryje pod ziemią (nic go nie
// trafi, wyskakuje obok Sówki i znów się zakopuje), opuchlak dostaje połowę obrażeń z dystansu, chrabąszcz się
// rozpędza.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FOES,
  GROTTO_HERBS,
  GROTTO_ZONES,
  PLACES,
  PLACE_BOSS,
  PLACE_FOES,
  ROCKS,
  eventInfo,
  zoneOf,
} from "../../SowiaFarma/data/mine.js";
import { MINE_ITEMS, isMineItem, itemInfo } from "../../SowiaFarma/data/items.js";
import {
  COMBAT,
  createCombat,
  foeNear,
  foeOf,
  owlAttack,
  stepCombat,
  useAbility,
} from "../../SowiaFarma/sim/combat.js";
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
function farmWith(best = 20, seed = "f-grota01") {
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

test("Górska Grota: otwiera rekord −20 w kopalni; własny rekord i wyprawy, rekord kopalni bez zmian", () => {
  assert.equal(PLACES.grota.open, 20);
  assert.equal(PLACES.grota.soon, undefined);
  const state = farmWith(19);
  const mine = mineOf(state);
  assert.equal(placeOpen(mine, "grota"), false);
  assert.equal(startRun(state, "wojowniczka", "grota").reason, "miejsce-zamkniete");
  mine.best = 20;
  assert.equal(placeOpen(mine, "grota"), true);
  assert.deepEqual(lobbyScene(state).open, ["kopalnia", "las", "grota"]);
  assert.ok(startRun(state, "wojowniczka", "grota").ok);
  assert.equal(mine.run.place, "grota");
  const level = currentLevel(state);
  assert.equal(level.place, "grota");
  assert.equal(levelScene(state).name, "Górska Grota");
  mine.run.deepest = 7;
  finishRun(state);
  assert.equal(mine.places.grota.best, 7);
  assert.equal(mine.places.grota.runs, 1);
  assert.equal(mine.best, 20, "rekord kopalni bez zmian");
});

test("generator groty (300 poziomów): strefy, kamienie i skałki z ziołami, szkodniki groty, zioła na podłodze", () => {
  assert.equal(zoneOf(1, "grota").id, "polki");
  assert.equal(zoneOf(10, "grota").id, "wodospady");
  assert.equal(zoneOf(20, "grota").id, "stalaktyty");
  assert.equal(zoneOf(30, "grota").label, "Skalne półki II");
  const rocks = new Set(GROTTO_ZONES.flatMap((zone) => Object.keys(zone.rocks)));
  for (const id of rocks) assert.ok(ROCKS[id], id);
  for (const id of ["ziola-szarotka", "ziola-arnika", "ziola-macierzanka"]) assert.equal(ROCKS[id].place, "grota");
  const pests = new Set(PLACE_FOES.grota);
  assert.deepEqual([...pests].sort(), ["chrabaszcz", "opuchlak", "turkuc"]);
  let herbs = 0;
  let hidden = 0;
  for (let levelNo = 1; levelNo <= 300; levelNo += 1) {
    const key = `farma:f-grota-gen:grota:1:${levelNo}`;
    const level = generateLevel(key, levelNo, null, { place: "grota" });
    assert.equal(level.place, "grota");
    assert.equal(level.zone.place, "grota");
    for (const rock of level.rocks) assert.ok(rocks.has(rock.kind), `${levelNo}: ${rock.kind}`);
    for (const foe of level.foes) {
      assert.ok(pests.has(foe.kind), `${levelNo}: ${foe.kind}`);
      assert.ok(FOES[foe.kind].from <= levelNo);
    }
    for (const item of level.pickups) assert.ok(GROTTO_HERBS.includes(item.key), item.key);
    herbs += level.pickups.length;
    if (level.ladder.hidden === "rock") {
      hidden += 1;
      assert.equal(level.rocks.find((rock) => rock.ladder).kind, "kamien");
    }
    assert.deepEqual(generateLevel(key, levelNo, null, { place: "grota" }), level, "to samo ziarno — ten sam poziom");
  }
  assert.ok(herbs > 200, `zioła na poziomach: ${herbs}`);
  assert.ok(hidden > 50, "drabina czasem pod kamieniem");
});

test("wydarzenia w grocie: z Kryształową komnatą (bez grzybowego deszczu), górskie napisy, Turkuć Olbrzym", () => {
  const seen = new Set();
  for (let index = 0; index < 3000; index += 1) {
    const run = { place: "grota", boss: { misses: 0 }, lastEvent: null };
    const levelNo = 3 + (index % 40);
    const event = rollEvent(run, levelNo, `farma:f-grota-wyd:grota:${index}:${levelNo}`);
    if (event) seen.add(event.kind);
  }
  for (const kind of ["kozka", "komnata", "kupiec", "zrodelko", "golab", "zagadka", "ciemny"])
    assert.ok(seen.has(kind), kind);
  assert.ok(!seen.has("grzybowy-deszcz"));
  assert.equal(eventInfo("boss", "grota").name, "Turkuć Olbrzym");
  assert.equal(eventInfo("zrodelko", "grota").name, "Górskie źródełko");
  assert.match(eventInfo("golab", "grota").text, /w grocie/);
  assert.equal(eventInfo("ciemny", "grota").name, "Ciemna grota");
});

test("łupy groty: rudy, kryształy, górskie zioła (u Flory), skałki z ziołami; boss — ruda i kryształy", () => {
  for (const key of GROTTO_HERBS) {
    assert.ok(MINE_ITEMS[key], key);
    assert.ok(isMineItem(key));
    assert.equal(itemInfo(key).name, MINE_ITEMS[key].name);
    assert.equal(MINE_ITEMS[key].place, "kwiaciarnia");
    assert.ok(MINE_ITEMS[key].sell > 0);
  }
  const state = farmWith(20, "f-grota-lup");
  startRun(state, "wojowniczka", "grota");
  const mine = mineOf(state);
  let herbRocks = 0;
  for (let attempt = 0; attempt < 6 && !herbRocks; attempt += 1) {
    mine.run.level = 1 + attempt;
    mine.run.cleared = { rocks: [], foes: [], chests: [], pickups: [] };
    const level = currentLevel(state);
    for (const [index, rock] of level.rocks.entries()) {
      const result = breakRock(state, index);
      if (!result.ok) continue;
      if (rock.kind.startsWith("ziola-")) {
        herbRocks += 1;
        assert.equal(result.drops[0][0], ROCKS[rock.kind].drop);
      }
      for (const [key] of result.drops)
        assert.ok(
          ["ruda:", "krysztal:", "ziele:", "nasiona:", "skamienialosc:"].some((prefix) => key.startsWith(prefix)) ||
            key === "dziupaki",
          `${rock.kind}: ${key}`,
        );
    }
  }
  assert.ok(herbRocks > 0, "skałki z ziołami");
  withEvent(state, "boss");
  assert.equal(bossVariant(state), "Turkuć Olbrzym");
  const boss = defeatBoss(state);
  assert.ok(boss.ok);
  assert.ok(boss.drops[0][0].startsWith("ruda:"));
  assert.ok(boss.drops[1][0].startsWith("krysztal:"));
  finishRun(state);
  assert.equal(mine.places.grota.bosses, 1);
  mine.places.grota.bosses = 3;
  mine.place = "grota";
  assert.equal(bossVariant(state), PLACE_BOSS.grota.variants[1]);
  mine.place = "kopalnia";
  assert.equal(bossVariant(state), "Ćma Księżycowa");
});

const stats = { damage: 1, range: 1, pierce: 1, stars: 6, cooldown: 1, ability: "huragan", firstHitFree: false };
// Poziom do walki z przeciwnikami `foes` (i wydarzeniem).
const grottoLevel = (foes, levelNo = 3, event = null) => ({
  key: `farma:f-grota-walka:grota:1:${levelNo}`,
  level: levelNo,
  place: "grota",
  foes,
  event,
});
// Walka przez `seconds` sekund krokami 1/30 s i zebrane zdarzenia.
const run = (combat, owl, seconds, options) => {
  const events = [];
  for (let time = 0; time < seconds; time += 1 / 30) events.push(...stepCombat(combat, 1 / 30, owl, options));
  return events;
};

test("turkuć: pod ziemią nic go nie trafi, ryje do Sówki, wyskakuje obok niej i po chwili znów się zakopuje", () => {
  const combat = createCombat(grottoLevel([{ kind: "turkuc", x: 2, y: 2 }]), stats);
  const mole = combat.foes[0];
  assert.equal(mole.under, true);
  // Pod ziemią: nie da się go stuknąć ani trafić.
  assert.equal(foeNear(combat, mole.x, mole.y), -1);
  assert.equal(foeOf(combat, 0), null);
  assert.equal(owlAttack(combat, 0, { x: mole.x - 0.5, y: mole.y, facing: 1 }, stats).reason, "brak");
  const hp = mole.hp;
  useAbility(combat, { x: mole.x, y: mole.y, facing: 1 }, stats);
  assert.equal(mole.hp, hp, "Huragan nad kopczykiem nic nie robi");
  // Sówka niedaleko: kopczyk sunie do niej, turkuć wyskakuje tuż obok.
  const owl = { x: 6.5, y: 2.5, facing: -1 };
  const events = run(combat, owl, 4);
  const pop = events.findIndex((event) => event.type === "pop");
  assert.ok(pop >= 0, "wyskoczył");
  assert.ok(Math.hypot(mole.x - owl.x, mole.y - owl.y) <= COMBAT.popReach + 0.1);
  assert.equal(mole.under, false);
  assert.ok(foeOf(combat, 0));
  combat.attackCd = 0;
  const hit = owlAttack(combat, 0, { x: mole.x - 0.5, y: mole.y, facing: 1 }, stats);
  assert.ok(hit.ok);
  assert.ok(mole.hp < hp);
  // Po `surface` s na wierzchu znów się zakopuje (zdarzenie `dig`); Sówka daleko — nie wyskakuje.
  const later = run(combat, { x: 30, y: 30, facing: 1 }, COMBAT.surface + 2);
  assert.ok(later.some((event) => event.type === "dig"));
  assert.equal(mole.under, true);
});

test("opuchlak: połowa obrażeń z dystansu (cała z bliska); chrabąszcz rozpędza się w pościgu i zwalnia po ataku", () => {
  const weevil = createCombat(grottoLevel([{ kind: "opuchlak", x: 3, y: 2 }]), stats);
  const near = owlAttack(weevil, 0, { x: 2.5, y: 2.5, facing: 1 }, stats);
  assert.equal(near.events.find((event) => event.type === "hit").amount, 1);
  weevil.attackCd = 0;
  const wand = { ...stats, range: 4, ranged: true };
  assert.ok(owlAttack(weevil, 0, { x: 0.5, y: 2.5, facing: 1 }, wand).ranged);
  const hits = run(weevil, { x: 0.5, y: 2.5, facing: 1 }, 0.6).filter((event) => event.type === "hit");
  assert.equal(hits[0].amount, 0.5);
  // Chrabąszcz: w pościgu przyspiesza (dalej niż bez rozpędu).
  const beetle = createCombat(grottoLevel([{ kind: "chrabaszcz", x: 2, y: 2 }]), stats);
  const chafer = beetle.foes[0];
  chafer.state = "chase";
  const owl = { x: 7.5, y: 2.5, facing: -1 };
  run(beetle, owl, 1.5);
  const moved = chafer.x - 2.5;
  assert.ok(moved > 1.5 * FOES.chrabaszcz.speed, `rozpęd: ${moved}`);
  assert.ok(chafer.rushT > 0);
  const warn = run(beetle, owl, 3).some((event) => event.type === "warn");
  assert.ok(warn);
  assert.ok(chafer.rushT < 3, "po ataku traci rozpęd");
});

test("Turkuć Olbrzym: w fazie 2 woła małe turkucie (pod ziemią), rzuca grudkami ziemi", () => {
  const arena = createCombat(grottoLevel([], 5, { kind: "boss", boss: { x: 6, y: 3 } }), stats);
  const boss = arena.foes.find((foe) => foe.kind === "boss");
  const shots = run(arena, { x: 6.5, y: 12.5, facing: 1 }, 4);
  assert.ok(
    shots.some((event) => event.type === "dust"),
    "grudki ziemi z daleka",
  );
  boss.hp = boss.max * 0.5;
  const events = run(arena, { x: 6.5, y: 12.5, facing: 1 }, 0.2);
  const summon = events.find((event) => event.type === "summon");
  assert.equal(summon.kind, "turkuc");
  const helpers = arena.foes.filter((foe) => foe.summoned);
  assert.ok(helpers.length >= 3);
  assert.ok(helpers.every((foe) => foe.kind === "turkuc" && foe.under));
});
