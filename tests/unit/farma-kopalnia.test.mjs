// Sowia Farma — kopalnia, etap K1 (Analiza 9, rozdz. 3–7, 11 i 14): katalog (strefy, kamienie, ćmy, boss, klasy,
// ekwipunek, mikstury, Iskierki), generator poziomów (spójna podłoga, drabina zawsze osiągalna starym kilofem, rzeczy
// na podłodze i bez nakładania się, ten sam poziom z tego samego ziarna), wydarzenia (ok. 1 na 3 poziomy, nigdy dwa
// razy z rzędu to samo, boss tylko co 5 poziomów z „licznikiem pecha”), wyprawa (otwarcie, jedna dziennie, klasa
// i ekwipunek zależny od klasy — miecz za Wypluffki nie zadziała u Czarodziejki), łupy (×1,5 Poszukiwaczki, omdlenie —
// połowa, Tryb Przytulny — wszystko, pełny plecak — skrzynia), Iskierki wyprawy i zapis wyprawy w toku.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ABILITIES,
  BASIC_CLASS_IDS,
  BOSS,
  CLASSES,
  CLASS_IDS,
  PREMIUM_CLASS_IDS,
  EVENTS,
  FOES,
  GEAR,
  POTIONS,
  ROCKS,
  SPARKS,
  ZONES,
  canUse,
  foeDamage,
  foeHp,
  onlyFor,
  rockHits,
  zoneOf,
} from "../../SowiaFarma/data/mine.js";
import { MINE_ITEMS, itemInfo } from "../../SowiaFarma/data/items.js";
import { bagGroup } from "../../SowiaFarma/sim/bag.js";
import { sellAll, sellPrice } from "../../SowiaFarma/sim/economy.js";
import {
  bestWeapon,
  breakRock,
  canStartRun,
  chooseClass,
  chooseSpark,
  classRuns,
  forgedPower,
  grantMineItem,
  spendHit,
  currentLevel,
  defeatBoss,
  descend,
  distances,
  drinkPotion,
  drinkSpring,
  equip,
  finishRun,
  generateLevel,
  goatSaved,
  heroStats,
  hurt,
  lootTotals,
  merchantOffers,
  buyFromMerchant,
  mineOf,
  mineOpen,
  normalizeMine,
  openChest,
  rollEvent,
  runStats,
  shooFoe,
  solvePuzzle,
  sparkChoices,
  startRun,
} from "../../SowiaFarma/sim/mine.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

// Iskierki tylko dla jednej klasy (własne Iskierki klas premium — rozdz. 6.5).
const sparkChoicesFor = (cls) =>
  Object.entries(SPARKS)
    .filter(([, spark]) => spark.classes.length === 1 && spark.classes[0] === cls)
    .map(([id]) => id);

// Świeża farma w dniu `day`.
const farmOn = (day = 30, seed = "f-kop01") => {
  const state = defaultState(seed);
  state.day = day;
  return state;
};

// Poziom wyprawy z wymuszonym wydarzeniem (do testów wydarzeń).
function withEvent(state, kind, extra = {}) {
  const run = mineOf(state).run;
  run.event = { kind, done: false, ...extra };
  run.cleared = { rocks: [], foes: [], chests: [], pickups: [] };
  return currentLevel(state);
}

test("katalog kopalni: strefy co 10 poziomów, kamienie z łupami w katalogu przedmiotów, klasy z Analizy 9 (rozdz. 4.5)", () => {
  assert.equal(ZONES.length, 6);
  assert.equal(zoneOf(1).id, "kamienna");
  assert.equal(zoneOf(9).id, "kamienna");
  assert.equal(zoneOf(10).id, "krysztalowa");
  assert.equal(zoneOf(25).id, "grzybowa");
  assert.equal(zoneOf(59).label, "Gwiezdna");
  assert.equal(zoneOf(60).label, "Kamienna II");
  assert.equal(zoneOf(125).label, "Kamienna III");
  assert.equal(zoneOf(140).label, "Grzybowa III");
  for (const zone of ZONES) for (const rock of Object.keys(zone.rocks)) assert.ok(ROCKS[rock], `${zone.id}: ${rock}`);
  for (const rock of Object.values(ROCKS)) if (rock.drop) assert.ok(MINE_ITEMS[rock.drop], rock.drop);
  assert.deepEqual(
    CLASS_IDS.map((cls) => [CLASSES[cls].hearts, CLASSES[cls].damage, CLASSES[cls].loot]),
    [
      [6, 1, 1],
      [3, 1.5, 1],
      [4, 0.8, 1.5],
      // Klasy premium (rozdz. 6.5): moc jak zwykłe klasy.
      [4, 1.2, 1],
      [5, 1, 1],
      [4, 1.1, 1],
      // Klasa-nagroda z eventu (Analiza 20): tests/unit/eventy-postapo.test.mjs.
      [5, 0.9, 1],
    ],
  );
  assert.deepEqual(BASIC_CLASS_IDS, ["wojowniczka", "czarodziejka", "poszukiwaczka"]);
  assert.deepEqual(PREMIUM_CLASS_IDS, ["astronautka", "piratka", "ogrodniczka"]);
  for (const cls of PREMIUM_CLASS_IDS) {
    assert.equal(CLASSES[cls].premium, true, cls);
    assert.ok(ABILITIES[CLASSES[cls].ability], cls);
    assert.ok(
      Object.values(SPARKS).some((spark) => spark.classes.length === 1 && spark.classes[0] === cls),
      cls,
    );
  }
  assert.equal(CLASSES.poszukiwaczka.name, "Poszukiwaczka skarbów");
  assert.equal(CLASSES.poszukiwaczka.outfit, "kapelusz-poszukiwaczki");
  for (const [id, gear] of Object.entries(GEAR)) {
    assert.ok(gear.classes.length && gear.classes.every((cls) => CLASS_IDS.includes(cls)), id);
    assert.ok(["bron", "reka", "stroj", "amulet"].includes(gear.slot), id);
    if (gear.premium) assert.ok(gear.premium === "runs" ? gear.runs === 5 : gear.hits === 10, id);
    // Bronie z dystansu — pocisk w locie (różdżki, bronie klas premium, Kapeć, bronie za Dziupaki z pociskiem, strzelba).
    const shots = [
      "rozdzka",
      "pyl",
      "armatka",
      "konewka",
      "kapec",
      "bankownica",
      "brokat",
      "popcorn",
      "shuriken",
      "strzelba",
    ];
    if (gear.slot === "bron") assert.equal(Boolean(gear.ranged), shots.includes(gear.kind), id);
  }
  // Bicze — broń Poszukiwaczki (zasięg 2, przyciąganie z 3 kafelków); Czarodziejka — różdżki z zasięgiem 4.
  assert.deepEqual([GEAR["bron:bicz-skorzany"].range, GEAR["bron:bicz-skorzany"].pull], [2, 3]);
  assert.equal(GEAR["bron:rozdzka-galazka"].range, 4);
  for (const kind of ["miecz", "rozdzka", "bicz"]) {
    const tiers = Object.values(GEAR).filter((gear) => gear.kind === kind && gear.tier);
    assert.equal(tiers.length, 4, kind);
    for (let index = 1; index < tiers.length; index += 1) assert.ok(tiers[index].price > tiers[index - 1].price);
  }
  assert.equal(GEAR["bron:zloty-miecz"], undefined);
  assert.equal(GEAR["bron:miecz-zloty"].name, "Złoty miecz");
  assert.equal(GEAR["bron:rozdzka-srebrny"].name, "Srebrna różdżka");
  for (const spark of Object.values(SPARKS)) assert.ok(spark.classes.every((cls) => CLASS_IDS.includes(cls)));
  assert.equal(POTIONS["mikstura:serduszek"].heal, 4);
});

test("przeciwnicy: zdrowie rośnie o 10% na poziom, obrażenia +½ serduszka co 15 poziomów, boss 40 na poziomie 5", () => {
  assert.equal(foeHp("pylek", 1), 2);
  assert.equal(foeHp("lampion", 1), 4);
  assert.equal(foeHp("pancerna", 11), 16);
  assert.equal(foeHp("boss", 5), 40);
  assert.equal(foeHp("boss", 10), 60);
  assert.ok(foeHp("boss", 5, { cozy: true }) < 40);
  assert.equal(foeDamage("pylek", 1), 1);
  assert.equal(foeDamage("pylek", 14), 1);
  assert.equal(foeDamage("pylek", 15), 2);
  assert.equal(foeDamage("pancerna", 10, { cozy: true }), 1);
  assert.equal(foeDamage("pylek", 1, { cozy: true }), 1);
  assert.equal(foeDamage("zlota-cma", 30), 0);
  assert.ok(FOES.pancerna.from === 10 && FOES.usypiajaca.from === 20 && FOES.cienia.from === 30);
  assert.equal(rockHits("kamien", 0), 2);
  assert.equal(rockHits("zloto", 0), Infinity);
  assert.equal(rockHits("zloto", 2), 3);
  assert.equal(rockHits("teczowa", 4), 2);
});

test("generator (1000 poziomów): spójna podłoga, drabina osiągalna starym kilofem, nic na sobie, ten sam poziom z tego samego ziarna", () => {
  const kinds = [null, ...Object.keys(EVENTS)];
  let levels = 0;
  for (const seed of ["f-aaaaa", "f-bbbbb", "f-ccccc", "f-ddddd"]) {
    for (let levelNo = 1; levelNo <= 250; levelNo += 1) {
      const kind = kinds[(levelNo * 7) % kinds.length];
      const event = kind ? { kind, order: ["lisc", "gwiazda", "ksiezyc", "krysztal"] } : null;
      const key = `farma:${seed}:kopalnia:1:${levelNo}`;
      const level = generateLevel(key, levelNo, event, { chest: 1.25 });
      levels += 1;
      const tile = (x, y) => level.tiles[y * level.w + x];
      // Rozmiar i ramka ze ścian.
      assert.ok([11, 15].includes(level.w), key);
      for (let x = 0; x < level.w; x += 1) assert.ok(!tile(x, 0) && !tile(x, level.h - 1), key);
      for (let y = 0; y < level.h; y += 1) assert.ok(!tile(0, y) && !tile(level.w - 1, y), key);
      // Każda podłoga osiągalna od startu (bez zamkniętych kieszeni).
      const reach = distances(level, level.start);
      level.tiles.forEach((value, index) => value && assert.ok(reach[index] >= 0, `${key}: kieszeń`));
      // Drabina osiągalna: przejść można przez podłogę bez kamieni albo przez kamienie, które rozbije stary kilof.
      const rocks = new Map(level.rocks.map((rock) => [rock.y * level.w + rock.x, rock]));
      const pass = (x, y) =>
        tile(x, y) === 1 && (!rocks.has(y * level.w + x) || ROCKS[rocks.get(y * level.w + x).kind].pick === 0);
      const toLadder = distances(level, level.start, pass);
      assert.ok(toLadder[level.ladder.y * level.w + level.ladder.x] >= 0, `${key}: drabina`);
      // Wszystko na podłodze, nic na sobie (poza kamieniem nad ukrytą drabiną), nic na starcie.
      const cells = new Set();
      const mark = (cell, label) => {
        assert.equal(tile(cell.x, cell.y), 1, `${key}: ${label} na ścianie`);
        const id = cell.y * level.w + cell.x;
        assert.ok(!cells.has(id), `${key}: ${label} na czymś`);
        cells.add(id);
      };
      mark(level.start, "start");
      for (const rock of level.rocks) mark(rock, "kamień");
      for (const foe of level.foes) mark(foe, "ćma");
      for (const chest of level.chests) mark(chest, "skrzynka");
      for (const pickup of level.pickups) mark(pickup, "grzyb");
      if (level.ladder.hidden === "rock")
        assert.ok(level.rocks.some((rock) => rock.ladder && rock.x === level.ladder.x && rock.y === level.ladder.y));
      else mark(level.ladder, "drabina");
      assert.ok(level.foes.length <= 12);
      if (kind === "boss") assert.equal(level.rocks.length + level.foes.length + level.chests.length, 0);
      if (kind === "kozka") assert.ok(level.event.goat && level.event.cracks.length >= 3);
      if (kind === "komnata")
        assert.ok(level.rocks.every((rock) => rock.kind.startsWith("krysztal")) && !level.foes.length);
      if (kind === "zagadka") assert.equal(level.event.order.length, 4);
      if (["kupiec", "zrodelko", "golab", "zagadka"].includes(kind)) assert.ok(level.event.spot);
    }
  }
  assert.equal(levels, 1000);
  const a = generateLevel("farma:f-xyz12:kopalnia:3:17", 17, null);
  const b = generateLevel("farma:f-xyz12:kopalnia:3:17", 17, null);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.tiles, generateLevel("farma:f-xyz12:kopalnia:4:17", 17, null).tiles);
});

test("wydarzenia: ok. 1 na 3 poziomy od poziomu 3, nigdy dwa razy z rzędu, boss co 5 poziomów z licznikiem pecha", () => {
  let events = 0;
  let levels = 0;
  let bosses = 0;
  let bossLevels = 0;
  for (let runNo = 1; runNo <= 200; runNo += 1) {
    const run = { boss: { misses: 0 }, lastEvent: null };
    let missesInRow = 0;
    for (let level = 1; level <= 40; level += 1) {
      const event = rollEvent(run, level, `farma:f-ev:kopalnia:${runNo}:${level}`);
      if (level < 3) assert.ok(!event || event.kind === "boss");
      if (event?.kind === "boss") {
        assert.equal(level % 5, 0);
        bosses += 1;
        missesInRow = 0;
      } else if (level % 5 === 0) missesInRow += 1;
      assert.ok(missesInRow <= BOSS.pity, "licznik pecha");
      if (level % 5 === 0) bossLevels += 1;
      if (event) {
        if (event.kind !== "boss") assert.notEqual(event.kind, run.lastEvent, "dwa razy z rzędu");
        if (event.kind === "grzybowy-deszcz") assert.equal(zoneOf(level).id, "grzybowa");
        run.lastEvent = event.kind;
        if (event.kind !== "boss") events += 1;
      }
      if (level >= 3 && level % 5) levels += 1;
    }
  }
  const share = events / levels;
  assert.ok(share > 0.25 && share < 0.4, `udział wydarzeń ${share}`);
  const bossShare = bosses / bossLevels;
  assert.ok(bossShare > 0.4 && bossShare < 0.6, `bossy ${bossShare}`);
});

test("wyprawa: kopalnia otwiera się 29. dnia albo od Rangi 2, jedna wyprawa dziennie, poziom 0 → 1", () => {
  const state = farmOn(28);
  assert.equal(mineOpen(state), false);
  assert.deepEqual(canStartRun(state), { ok: false, reason: "kopalnia-zamknieta" });
  state.town.hearts = 8;
  assert.equal(mineOpen(state), true);
  state.town.hearts = 0;
  state.day = 29;
  assert.equal(mineOpen(state), true);
  assert.equal(startRun(state, "nikt").ok, false);
  const started = startRun(state, "wojowniczka");
  assert.ok(started.ok);
  assert.equal(started.level, 1);
  const mine = mineOf(state);
  assert.equal(mine.run.hp, 12);
  assert.equal(mine.runs, 1);
  assert.deepEqual(canStartRun(state), { ok: false, reason: "w-wyprawie" });
  finishRun(state);
  assert.deepEqual(canStartRun(state), { ok: false, reason: "juz-dzis" });
  state.day += 1;
  assert.deepEqual(canStartRun(state), { ok: true });
});

test("ekwipunek zależy od klasy: miecz za Wypluffki nie zadziała u Czarodziejki, rzeczy innych klas — „Tylko dla …”", () => {
  const state = farmOn();
  const mine = mineOf(state);
  mine.premium["bron:miecz-swietlika"] = 5;
  mine.stash["stroj:pancerz-kora"] = 1;
  assert.equal(equip(state, "czarodziejka", "bron", "bron:miecz-swietlika").reason, "inna-klasa");
  assert.equal(onlyFor("bron:miecz-swietlika"), "Tylko dla Wojowniczki");
  assert.equal(onlyFor("bron:packa"), "Tylko dla Wojowniczki i Poszukiwaczki");
  assert.equal(onlyFor("amulet:piorko"), null);
  assert.equal(canUse("czarodziejka", "mikstura:herbatka"), true);
  assert.equal(equip(state, "wojowniczka", "bron", "bron:miecz-zloty").reason, "brak-przedmiotu");
  assert.equal(equip(state, "wojowniczka", "reka", "stroj:pancerz-kora").reason, "zly-slot");
  assert.ok(equip(state, "wojowniczka", "bron", "bron:miecz-swietlika").ok);
  assert.ok(equip(state, "wojowniczka", "stroj", "stroj:pancerz-kora").ok);
  const stats = heroStats(mine, "wojowniczka");
  assert.equal(stats.maxHp, 14);
  assert.equal(stats.damage, 4);
  assert.equal(stats.light, 5);
  // Zejście z bronią za Wypluffki zużywa jedną wyprawę; broń działa do końca tej wyprawy.
  assert.ok(startRun(state, "wojowniczka").ok);
  assert.equal(mine.premium["bron:miecz-swietlika"], 4);
  assert.equal(runStats(state).weapon, "bron:miecz-swietlika");
  assert.equal(equip(state, "wojowniczka", "bron", "bron:patyk").reason, "w-wyprawie");
  // Ostatnia wyprawa: po zejściu miecza już nie ma w Skrzyni, ale działa do końca wyprawy.
  finishRun(state);
  mine.premium["bron:miecz-swietlika"] = 1;
  state.day += 1;
  startRun(state, "wojowniczka");
  assert.equal(mine.premium["bron:miecz-swietlika"], undefined);
  assert.equal(runStats(state).weapon, "bron:miecz-swietlika");
  finishRun(state);
  state.day += 1;
  startRun(state, "wojowniczka");
  assert.equal(runStats(state).weapon, "bron:patyk");
  // Packa na muchy: × 3 najlepszej broni z Kuźni.
  mine.stash["bron:miecz-srebrny"] = 1;
  mine.premium["bron:packa"] = 10;
  assert.equal(heroStats(mine, "wojowniczka", { bron: "bron:packa", pas: [] }).damage, 9);
  // Poszukiwaczka: bicz z zasięgiem 2 i przyciąganiem z 3 kafelków (z Iskierką — z 4).
  const seeker = heroStats(mine, "poszukiwaczka");
  assert.deepEqual([seeker.range, seeker.pull, seeker.loot], [2, 3, 1.5]);
  assert.equal(heroStats(mine, "poszukiwaczka", undefined, ["lasso"]).pull, 4);
  assert.equal(heroStats(mine, "czarodziejka").range, 4);
});

test("klasy premium (rozdz. 6.5): bez wypraw — „W Sowim Butiku”, zejście zużywa jedną wyprawę, moc jak broń z Kuźni", () => {
  const state = farmOn(30, "f-premium1");
  const mine = mineOf(state);
  // Bez zapasu z Sowiego Banku klasy premium nie da się wybrać ani zejść nią na wyprawę.
  assert.equal(classRuns(mine, "wojowniczka"), Infinity);
  assert.equal(classRuns(mine, "astronautka"), 0);
  assert.deepEqual(chooseClass(state, "astronautka"), { ok: false, reason: "klasa-w-butiku" });
  assert.deepEqual(startRun(state, "piratka"), { ok: false, reason: "klasa-w-butiku" });
  assert.equal(mine.runs, 0);
  // Odbiór z Banku: wyprawy klasy, broń startowa klasy w Skrzyni górniczej od początku.
  assert.deepEqual(grantMineItem(state, "klasa:astronautka", 2), {
    ok: true,
    id: "klasa:astronautka",
    count: 2,
    left: 2,
  });
  assert.equal(grantMineItem(state, "klasa:wojowniczka", 1).ok, false);
  assert.equal(grantMineItem(state, "bron:miecz-zloty", 1).ok, false);
  assert.deepEqual(chooseClass(state, "astronautka"), { ok: true, outfit: "helm-banka" });
  const base = heroStats(mine, "astronautka");
  assert.deepEqual(
    [base.weapon, base.maxHp, base.damage, base.range, base.ranged, base.shot, base.ability, base.premium],
    ["bron:gwiezdny-pyl", 8, 1.2, 4, true, "pyl", "orbita", true],
  );
  // Siła broni klasy premium = najlepsza broń z Kuźni dowolnej klasy (tu: tęczowa różdżka, 5).
  mine.stash["bron:rozdzka-teczowy"] = 1;
  assert.equal(forgedPower(mine, "astronautka"), 5);
  assert.equal(forgedPower(mine, "wojowniczka"), 1);
  assert.equal(heroStats(mine, "astronautka").damage, 6);
  // Iskierki klas premium: Gęsty pył (przebija dwie ćmy), Większa armatka (+1 zasięgu), Ulewa (+2 s snu).
  assert.equal(heroStats(mine, "astronautka", undefined, ["pyl"]).pierce, 2);
  assert.equal(heroStats(mine, "piratka", undefined, ["armata"]).range, 4);
  assert.equal(heroStats(mine, "ogrodniczka", undefined, ["ulewa"]).sleep, 6);
  assert.deepEqual(
    PREMIUM_CLASS_IDS.map((cls) => sparkChoicesFor(cls)),
    [["pyl"], ["armata"], ["ulewa"]],
  );
  // Zejście zużywa jedną wyprawę (powrót z poziomu 0 — nie), klasa działa do końca wyprawy.
  assert.ok(startRun(state, "astronautka").ok);
  assert.equal(classRuns(mine, "astronautka"), 1);
  assert.equal(mine.run.premiumClass, true);
  assert.equal(runStats(state).cls, "astronautka");
  finishRun(state);
  state.day += 1;
  assert.ok(startRun(state, "astronautka").ok);
  assert.equal(classRuns(mine, "astronautka"), 0);
  assert.equal(mine.premium["klasa:astronautka"], undefined);
  assert.equal(runStats(state).ability, "orbita");
  finishRun(state);
  state.day += 1;
  assert.deepEqual(startRun(state, "astronautka"), { ok: false, reason: "klasa-w-butiku" });
  // Klasa premium nosi swoją broń, amulety, mikstury i Kapeć — nie rzeczy klas podstawowych.
  assert.equal(canUse("piratka", "amulet:piorko"), true);
  assert.equal(canUse("piratka", "bron:kapec"), true);
  assert.equal(canUse("piratka", "bron:packa"), false);
  assert.equal(canUse("wojowniczka", "bron:armatka-konfetti"), false);
  assert.equal(onlyFor("bron:konewka-wyrzutnia"), "Tylko dla Sowy-Ogrodniczki-Ninja");
  assert.equal(onlyFor("bron:kapec"), null);
});

test("Kapeć i Packa za Wypluffki: każde uderzenie / rzut ubywa z zapasu, po ostatnim — najlepsza zwykła broń", () => {
  const state = farmOn(30, "f-kapec1");
  const mine = mineOf(state);
  mine.stash["bron:miecz-srebrny"] = 1;
  mine.stash["bron:rozdzka-zloty"] = 1;
  grantMineItem(state, "bron:kapec", 4);
  // Kapeć — każda klasa, rzut na 3 kafelki, × 2,5 najlepszej broni z Kuźni tej klasy.
  assert.ok(equip(state, "czarodziejka", "bron", "bron:kapec").ok);
  const thrower = heroStats(mine, "czarodziejka");
  assert.deepEqual([thrower.range, thrower.ranged, thrower.shot], [3, true, "kapec"]);
  assert.equal(thrower.damage, 4 * 2.5 * 1.5);
  assert.equal(heroStats(mine, "wojowniczka", { bron: "bron:kapec", pas: [] }).damage, 3 * 2.5);
  assert.equal(bestWeapon(mine, "czarodziejka"), "bron:rozdzka-zloty");
  assert.equal(bestWeapon(mine, "wojowniczka"), "bron:miecz-srebrny");
  assert.equal(spendHit(state).reason, "brak-wyprawy");
  assert.ok(startRun(state, "czarodziejka").ok);
  assert.deepEqual(spendHit(state), {
    ok: true,
    id: "bron:kapec",
    left: 3,
    warn: true,
    usedUp: false,
    weapon: "bron:kapec",
  });
  spendHit(state);
  spendHit(state);
  const last = spendHit(state);
  assert.deepEqual([last.left, last.usedUp, last.weapon], [0, true, "bron:rozdzka-zloty"]);
  assert.equal(mine.premium["bron:kapec"], undefined);
  assert.equal(runStats(state).weapon, "bron:rozdzka-zloty");
  assert.equal(mine.loadouts.czarodziejka.bron, "bron:rozdzka-zloty");
  assert.equal(spendHit(state).reason, "nic-tu-nie-ma");
  // Packa — tak samo (uderzenia).
  finishRun(state);
  state.day += 1;
  grantMineItem(state, "bron:packa", 1);
  equip(state, "wojowniczka", "bron", "bron:packa");
  startRun(state, "wojowniczka");
  assert.equal(runStats(state).damage, 9);
  assert.deepEqual([spendHit(state).usedUp, runStats(state).weapon], [true, "bron:miecz-srebrny"]);
});

test("łupy: Poszukiwaczka ×1,5 (w górę), omdlenie — połowa, Tryb Przytulny — wszystko, pełny plecak — skrzynia", () => {
  const play = (cls, reason, options = {}) => {
    const state = farmOn(30, "f-lupy1");
    startRun(state, cls);
    const run = mineOf(state).run;
    run.loot = { "ruda:miedz": 5, "krysztal:rozowy": 1, dziupaki: 10 };
    if (options.fullBag) for (let index = 0; index < 12; index += 1) state.bag[`nasiona:x${index}`] = 1;
    const money = state.money;
    const result = finishRun(state, { reason, cozy: Boolean(options.cozy) });
    return { state, result, money };
  };
  const warrior = play("wojowniczka", "surface");
  assert.deepEqual(warrior.result.loot, { "ruda:miedz": 5, "krysztal:rozowy": 1, dziupaki: 10 });
  assert.equal(warrior.state.bag["ruda:miedz"], 5);
  assert.equal(warrior.state.money, warrior.money + 10);
  const seeker = play("poszukiwaczka", "surface");
  assert.deepEqual(seeker.result.loot, { "ruda:miedz": 8, "krysztal:rozowy": 2, dziupaki: 15 });
  const fainted = play("wojowniczka", "faint");
  assert.deepEqual(fainted.result.loot, { "ruda:miedz": 3, "krysztal:rozowy": 1, dziupaki: 5 });
  const cozy = play("wojowniczka", "faint", { cozy: true });
  assert.deepEqual(cozy.result.loot, { "ruda:miedz": 5, "krysztal:rozowy": 1, dziupaki: 10 });
  const full = play("wojowniczka", "surface", { fullBag: true });
  assert.equal(full.state.chest["ruda:miedz"], 5);
  assert.equal(full.result.places["ruda:miedz"], "skrzynia");
  // Kamizelka: +10% łupów Poszukiwaczki.
  const state = farmOn(30, "f-lupy2");
  mineOf(state).stash["stroj:kamizelka"] = 1;
  equip(state, "poszukiwaczka", "stroj", "stroj:kamizelka");
  startRun(state, "poszukiwaczka");
  mineOf(state).run.loot = { "ruda:miedz": 10 };
  assert.deepEqual(lootTotals(state), { "ruda:miedz": 16 });
});

test("poziom: rozbite kamienie dają łupy, ukryta drabina — po rozbiciu kamienia albo przepędzeniu wszystkich ciem", () => {
  // Szukamy wyprawy z poziomem, na którym drabina jest pod kamieniem.
  let found = null;
  for (let attempt = 1; attempt <= 60 && !found; attempt += 1) {
    const state = farmOn(30, `f-dr${String(attempt).padStart(3, "0")}`);
    startRun(state, "wojowniczka");
    for (let step = 0; step < 12; step += 1) {
      const level = currentLevel(state);
      if (level.ladder.hidden === "rock" && level.foes.some((foe) => foe.kind !== "pajak")) {
        found = state;
        break;
      }
      descend(state);
    }
  }
  assert.ok(found, "poziom z ukrytą drabiną");
  const level = currentLevel(found);
  assert.equal(level.ladder.open, false);
  const moths = level.foes.map((foe, index) => [foe, index]).filter(([foe]) => foe.kind !== "pajak");
  for (const [, index] of moths.slice(0, -1)) assert.ok(shooFoe(found, index).ok);
  assert.equal(currentLevel(found).ladder.open, false);
  assert.equal(shooFoe(found, moths.at(-1)[1]).ladder, true);
  assert.equal(currentLevel(found).ladder.open, true);
  assert.equal(shooFoe(found, moths.at(-1)[1]).ok, false);
  const run = mineOf(found).run;
  assert.equal(run.moths, moths.length);
  // Kamień nad drabiną też ją odsłania (świeży poziom bez przepędzonych ciem).
  run.cleared = { rocks: [], foes: [], chests: [], pickups: [] };
  const rockIndex = currentLevel(found).rocks.findIndex((rock) => rock.ladder);
  assert.equal(breakRock(found, rockIndex).ladder, true);
  // Ruda z kamienia.
  const ore = currentLevel(found).rocks.findIndex(
    (rock) => ROCKS[rock.kind].drop?.startsWith("ruda:") && ROCKS[rock.kind].pick === 0,
  );
  if (ore >= 0) {
    const result = breakRock(found, ore);
    assert.ok(result.ok && result.drops[0][0].startsWith("ruda:"));
  }
});

test("wydarzenia: boss (skrzynia, amulet, Iskierka), kózka, źródełko, zagadka; zła kolejność bez kary", () => {
  const state = farmOn(30, "f-wyd01");
  startRun(state, "czarodziejka");
  withEvent(state, "boss");
  assert.equal(currentLevel(state).ladder.open, false);
  const boss = defeatBoss(state);
  assert.ok(boss.ok);
  assert.equal(boss.variant, "Ćma Księżycowa");
  // F13: pierwsza wygrana z bossem — ozdoba Latarenki-ćmy (od razu u Sówki, nie w łupach).
  assert.equal(boss.decor, "latarenki:cmy");
  assert.ok(state.decor.owned.includes("latarenki:cmy"));
  assert.ok(mineOf(state).run.gear.length === 1 && GEAR[mineOf(state).run.gear[0]].boss);
  assert.equal(currentLevel(state).ladder.open, true);
  assert.equal(mineOf(state).run.offer.choices.length, 3);
  assert.equal(defeatBoss(state).ok, false);
  const choice = mineOf(state).run.offer.choices[0];
  assert.ok(chooseSpark(state, choice).ok);
  assert.equal(mineOf(state).run.offer, null);
  assert.ok(!sparkChoices(state).includes(choice));
  // Iskierki tylko dla klasy Sówki.
  for (const id of sparkChoices(state)) assert.ok(SPARKS[id].classes.includes("czarodziejka"));
  withEvent(state, "kozka");
  assert.equal(goatSaved(state).decor, "plac:wagonik");
  assert.equal(mineOf(state).run.goats, 1);
  withEvent(state, "zrodelko");
  hurt(state, 3);
  assert.equal(drinkSpring(state).hp, runStats(state).maxHp);
  withEvent(state, "zagadka", { order: ["lisc", "gwiazda", "ksiezyc", "krysztal"] });
  assert.equal(solvePuzzle(state, ["gwiazda", "lisc", "ksiezyc", "krysztal"]).reason, "zla-kolejnosc");
  assert.equal(solvePuzzle(state, ["lisc", "gwiazda", "ksiezyc", "krysztal"]).decor, "lampa:krysztal");
  const result = finishRun(state);
  assert.equal(result.bosses, 1);
  assert.equal(result.goats, 1);
  assert.equal(mineOf(state).bosses, 1);
  assert.ok(mineOf(state).stash[result.gear[0]] >= 1);
});

test("Kret Wiesław (K5): herbatka na pas, latarka w łapce, limit na spotkanie, „już masz”, za mało Dziupaków", () => {
  const state = farmOn(30, "f-kupiec01");
  startRun(state, "czarodziejka");
  assert.deepEqual(merchantOffers(state), []);
  assert.equal(buyFromMerchant(state, "herbatka").reason, "nic-tu-nie-ma");
  withEvent(state, "kupiec");
  state.money = 1000;
  const offers = merchantOffers(state);
  assert.deepEqual(
    offers.map((offer) => offer.key),
    ["herbatka", "latarka"],
  );
  assert.ok(offers.every((offer) => offer.reason === null));
  // Herbatka: Dziupaki od razu, do Skrzyni górniczej i na wolny pas.
  const tea = buyFromMerchant(state, "herbatka");
  assert.ok(tea.ok && tea.belt);
  assert.equal(state.money, 940);
  assert.equal(mineOf(state).stash["mikstura:herbatka"], 1);
  assert.equal(mineOf(state).run.loadout.pas.filter((id) => id === "mikstura:herbatka").length, 1);
  assert.equal(buyFromMerchant(state, "herbatka").belt, false);
  buyFromMerchant(state, "herbatka");
  assert.equal(mineOf(state).stash["mikstura:herbatka"], 3);
  assert.equal(buyFromMerchant(state, "herbatka").reason, "wyprzedane");
  hurt(state, 2);
  assert.ok(drinkPotion(state, mineOf(state).run.loadout.pas.indexOf("mikstura:herbatka")).ok);
  // Latarka: czarodziejka ma wolną drugą rękę — od razu w łapce (więcej światła) i w zestawie na następną wyprawę.
  const light = runStats(state).light;
  const lamp = buyFromMerchant(state, "latarka");
  assert.ok(lamp.ok && lamp.equipped);
  assert.equal(runStats(state).light, light + GEAR["reka:latarka"].light);
  assert.equal(mineOf(state).loadouts.czarodziejka.reka, "reka:latarka");
  assert.equal(merchantOffers(state).find((offer) => offer.key === "latarka").reason, "juz-jest");
  // Za mało Dziupaków — nic się nie zmienia; zakupy zostają w zapisie (wydarzenie `bought`).
  const other = farmOn(30, "f-kupiec02");
  startRun(other, "wojowniczka");
  withEvent(other, "kupiec");
  other.money = 100;
  assert.equal(buyFromMerchant(other, "latarka").reason, "za-malo-dziupakow");
  assert.equal(other.money, 100);
  const bought = buyFromMerchant(other, "herbatka");
  assert.ok(bought.ok);
  assert.equal(mineOf(other).run.event.bought.herbatka, 1);
  // Wojowniczka nie nosi latarki: kupiona trafia tylko do Skrzyni górniczej.
  other.money = 400;
  const stashed = buyFromMerchant(other, "latarka");
  assert.ok(stashed.ok && !stashed.equipped);
  assert.equal(mineOf(other).run.loadout.reka, null);
  assert.equal(mineOf(other).stash["reka:latarka"], 1);
});

test("kózka-górniczka (K5): od 5 uratowanych kózek część wypraw z nią — przy omdleniu zostają trzy czwarte łupów", () => {
  const helped = [];
  for (let seed = 0; seed < 12; seed += 1) {
    const state = farmOn(30, `f-gorn${seed}`);
    mineOf(state).goatsSaved = 4;
    startRun(state, "wojowniczka");
    assert.equal(mineOf(state).run.helper, false, "za mało uratowanych kózek");
    finishRun(state);
    state.day += 1;
    mineOf(state).goatsSaved = 5;
    startRun(state, "wojowniczka");
    helped.push(mineOf(state).run.helper);
    if (!mineOf(state).run.helper) continue;
    mineOf(state).run.loot = { "ruda:miedz": 8 };
    const result = finishRun(state, { reason: "faint" });
    assert.equal(result.helper, true);
    assert.equal(result.loot["ruda:miedz"], Math.ceil(8 * 0.75));
  }
  assert.ok(helped.some(Boolean) && !helped.every(Boolean), "czasem tak, czasem nie");
  // Zapis pamięta kózkę-górniczkę w trwającej wyprawie.
  const state = farmOn(30, "f-gorn-zapis");
  mineOf(state).goatsSaved = 9;
  for (let day = 30; day < 40 && !mineOf(state).run?.helper; day += 1) {
    state.day = day;
    startRun(state, "wojowniczka");
    if (!mineOf(state).run.helper) finishRun(state);
  }
  assert.equal(normalizeMine(JSON.parse(JSON.stringify(mineOf(state)))).run.helper, true);
});

test("Iskierka „Serduszko”, rany i mikstury: tarcza zatrzymuje część ciosu z przodu, mikstura zużywa się ze Skrzyni", () => {
  const state = farmOn(30, "f-hp001");
  const mine = mineOf(state);
  mine.stash["mikstura:herbatka"] = 2;
  mine.stash["reka:tarcza-kora"] = 1;
  equip(state, "wojowniczka", "reka", "reka:tarcza-kora");
  assert.ok(equip(state, "wojowniczka", "pas", "mikstura:herbatka", 0).ok);
  assert.equal(equip(state, "wojowniczka", "pas", "mikstura:wielka", 1).reason, "brak-przedmiotu");
  startRun(state, "wojowniczka");
  assert.equal(drinkPotion(state, 0).reason, "pelne-serduszka");
  assert.equal(hurt(state, 5, { front: true }).hp, 12 - 3);
  assert.equal(hurt(state, 4).hp, 5);
  assert.equal(drinkPotion(state, 0).hp, 7);
  assert.equal(mine.stash["mikstura:herbatka"], 1);
  const run = mine.run;
  run.offer = { level: run.level, choices: ["serduszko", "sila", "ruda"] };
  chooseSpark(state, "serduszko");
  assert.equal(runStats(state).maxHp, 14);
  assert.equal(run.hp, 9);
  assert.equal(hurt(state, 20).fainted, true);
  const result = finishRun(state, { reason: "faint" });
  assert.equal(result.reason, "faint");
  assert.equal(mine.run, null);
});

test("zapis: wyprawa w toku wraca po wczytaniu (ten sam poziom, rozbite kamienie zostają), błędne dane — naprawione", () => {
  const state = farmOn(30, "f-zap01");
  startRun(state, "poszukiwaczka");
  descend(state);
  const before = currentLevel(state);
  const rock = before.rocks.findIndex((item) => ROCKS[item.kind].pick === 0);
  breakRock(state, rock);
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  const after = currentLevel(loaded);
  assert.deepEqual(after.tiles, before.tiles);
  assert.equal(after.rocks[rock].done, true);
  assert.deepEqual(mineOf(loaded).run.loot, mineOf(state).run.loot);
  // Nieznane pola zostają, błędne wartości wracają do domyślnych.
  const fixed = normalizeMine({
    future: 7,
    best: "12",
    pick: 9,
    stash: { "bron:miecz-zloty": 2, "bron:patyk": 0 },
    loadouts: { czarodziejka: { bron: "bron:miecz-zloty", pas: ["mikstura:wielka", "nic"] } },
    run: { cls: "nikt" },
  });
  assert.equal(fixed.future, 7);
  assert.equal(fixed.best, 12);
  assert.equal(fixed.pick, 4);
  assert.equal(fixed.stash["bron:patyk"], 1);
  assert.equal(fixed.loadouts.czarodziejka.bron, "bron:rozdzka-galazka");
  assert.deepEqual(fixed.loadouts.czarodziejka.pas, ["mikstura:wielka", null, null]);
  assert.equal(fixed.run, null);
  assert.equal(loadState({ seed: "f-stary", adventure: null }).adventure, null);
});

test("łupy w plecaku: nazwy, grupa „Z kopalni”, kryształy i grzyby u Flory, rud nie kupuje nikt", () => {
  const state = farmOn();
  assert.equal(itemInfo("ruda:zloto").name, "Ruda złota");
  assert.equal(itemInfo("krysztal:kozi").name, "Kozi kryształ");
  assert.equal(bagGroup("krysztal:kozi"), "kopalnia");
  assert.equal(sellPrice(state, "krysztal:kozi", "kwiaciarnia"), 11);
  assert.equal(sellPrice(state, "krysztal:kozi", "targ"), 0);
  assert.equal(sellPrice(state, "ruda:zloto", "kwiaciarnia"), 0);
  state.bag["krysztal:kozi"] = 3;
  sellAll(state, "kwiaciarnia");
  assert.equal(state.bag["krysztal:kozi"], 3);
  // Przy łupach w wyprawie rozbijamy i otwieramy wszystko na poziomie bez błędów.
  startRun(state, "poszukiwaczka");
  const level = currentLevel(state);
  level.chests.forEach((_, index) => assert.ok(openChest(state, index).ok));
  level.rocks.forEach((rock, index) => {
    const result = breakRock(state, index);
    assert.ok(result.ok || result.reason === "za-twardy");
  });
});

test("sceny kopalni (K3): Przedsionek i poziom na mapie kafelków — co jest na kafelku, lądowanie, ćmy obok palca", async () => {
  const { LOBBY, foeAt, levelScene, lobbyScene, mineSpotAt, mineWalkable } =
    await import("../../SowiaFarma/world/mine-scene.js");
  const { spotAt, walkable, standTile, pestAt } = await import("../../SowiaFarma/world/tilemap.js");
  const lobby = lobbyScene();
  const state = farmOn(30, "f-scena1");
  assert.equal(mineSpotAt(lobby, 0, 0).kind, "wall");
  assert.equal(mineSpotAt(lobby, LOBBY.stash.x, LOBBY.stash.y).kind, "stash");
  assert.equal(mineSpotAt(lobby, LOBBY.ladder.x, LOBBY.ladder.y).kind, "ladderDown");
  assert.equal(mineSpotAt(lobby, LOBBY.up.x, LOBBY.up.y).kind, "ladderUp");
  assert.equal(spotAt(lobby, state, LOBBY.fire.x, LOBBY.fire.y).kind, "fire");
  assert.equal(walkable(lobby, state, LOBBY.entry.x, LOBBY.entry.y), true);
  assert.equal(walkable(lobby, state, LOBBY.stash.x, LOBBY.stash.y), false);
  assert.equal(pestAt(lobby, state, 3, 3), null);
  assert.equal(mineSpotAt(lobby, -1, 2), null);
  assert.equal(levelScene(state), null);
  startRun(state, "wojowniczka");
  const scene = levelScene(state);
  assert.equal(scene.kind, "kopalnia");
  assert.ok(scene.mine && scene.areas && scene.buildings.length === 0);
  assert.equal(mineWalkable(mineSpotAt(scene, scene.start.x, scene.start.y)), true);
  const rock = scene.rocks.findIndex((item) => item.kind === "kamien");
  assert.deepEqual(mineSpotAt(scene, scene.rocks[rock].x, scene.rocks[rock].y), { kind: "rock", index: rock });
  const stand = standTile(scene, state, scene.rocks[rock].x, scene.rocks[rock].y);
  assert.equal(walkable(scene, state, stand.x, stand.y), true);
  breakRock(state, rock);
  const after = levelScene(state);
  assert.notEqual(after.version, scene.version);
  assert.equal(mineSpotAt(after, scene.rocks[rock].x, scene.rocks[rock].y).kind, "ground");
  const foe = after.foes[0];
  assert.equal(foeAt(after, foe.x, foe.y), 0);
  const side = [
    [foe.x + 1, foe.y],
    [foe.x - 1, foe.y],
    [foe.x, foe.y + 1],
    [foe.x, foe.y - 1],
  ].find(([x, y]) => !after.foes.some((item) => item.x === x && item.y === y));
  assert.equal(foeAt(after, side[0], side[1]), -1);
  assert.ok(foeAt(after, side[0], side[1], { near: true }) >= 0);
  shooFoe(state, 0);
  assert.equal(foeAt(levelScene(state), foe.x, foe.y), -1);
});
