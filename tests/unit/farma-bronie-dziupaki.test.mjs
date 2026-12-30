// Sowia Farma — bronie na wyprawę za Dziupaki (punkt 6.13; propozycja przyjęta 2026-12-20, broń „w ciemno”): po
// jednej broni dla każdej z sześciu klas, paczka 40 użyć za 200 Dziupaków w Kuźni Kozy Bogny (półka „Bronie na
// wyprawę” — od pierwszej wykutej broni), siła nieco ponad najlepszą broń z Kuźni i drugie trafienie: łuk Wałka,
// pętla Sznurka, kółko brokatu, bańka piany, ziarenka popcornu i liść-bumerang. Zapis: nowe pole `mine.uses` (tylko
// dopisane — stare zapisy wczytują się bez zmian).
import assert from "node:assert/strict";
import { test } from "node:test";
import { reasonText, usesText } from "../../SowiaFarma/config.js";
import {
  CLASS_IDS,
  EFFECT_TEXTS,
  GEAR,
  GEAR_IDS,
  PACK_GEAR,
  REWARD_CLASS_IDS,
  USES_MAX,
  canUse,
  onlyFor,
} from "../../SowiaFarma/data/mine.js";
import { COMBAT, createCombat, owlAttack, stepCombat } from "../../SowiaFarma/sim/combat.js";
import { FORGE_GEAR, buyPack, forgeOffers, packCost, packsOpen } from "../../SowiaFarma/sim/forge.js";
import {
  bestWeapon,
  defaultMine,
  equip,
  finishRun,
  grantMineItem,
  heroStats,
  mineOf,
  normalizeMine,
  owns,
  runStats,
  spendHit,
  startRun,
  startWeapon,
  usesLeft,
} from "../../SowiaFarma/sim/mine.js";
import { defaultState } from "../../SowiaFarma/state.js";
import { gearEffect } from "../../SowiaFarma/ui/forge-sheets.js";

// Świeża farma w dniu `day` (Kuźnia otwiera się razem z kopalnią — dzień 29).
const farmOn = (day = 30, seed = "f-bronie") => {
  const state = defaultState(seed);
  state.day = day;
  return state;
};

// Każde pole wolne (`isFloor` walki); poziom kopalni z przeciwnikami `foes`.
const open = () => true;
const level = (foes) => ({ key: "farma:f-bronie:kopalnia:1:1", level: 1, foes });
const stats = (overrides = {}) => ({
  damage: 1,
  range: 1,
  pierce: 1,
  stars: 6,
  cooldown: 1,
  ability: "huragan",
  firstHitFree: false,
  ...overrides,
});

/** Kroki po 1/30 s przez `seconds`; zbiera zdarzenia. */
function run(combat, owl, seconds) {
  const events = [];
  for (let time = 0; time < seconds; time += 1 / 30) events.push(...stepCombat(combat, 1 / 30, owl, { isFloor: open }));
  return events;
}

// Ile życia straciła ćma o indeksie `index`.
const lost = (combat, index) => {
  const foe = combat.foes.find((item) => item.index === index);
  return Math.round((foe.max - foe.hp) * 100) / 100;
};

const PACKS = {
  "bron:walek": ["wojowniczka", "walek", "luk", false],
  "bron:bankownica": ["czarodziejka", "bankownica", "ochlapanie", true],
  "bron:sznurek": ["poszukiwaczka", "sznurek", "petla", false],
  "bron:brokat": ["astronautka", "brokat", "kolko", true],
  "bron:popcorn": ["piratka", "popcorn", "ziarenka", true],
  "bron:shuriken": ["ogrodniczka", "shuriken", "bumerang", true],
};

test("katalog: po jednej broni za Dziupaki dla każdej z sześciu klas — 40 użyć za 200 Dziupaków, żarty i pożegnania", () => {
  assert.deepEqual([...PACK_GEAR].sort(), Object.keys(PACKS).sort());
  assert.deepEqual(
    PACK_GEAR.map((id) => GEAR[id].classes[0]).sort(),
    // Klasa-nagroda z eventu ma tylko swoją strzelbę.
    CLASS_IDS.filter((cls) => !REWARD_CLASS_IDS.includes(cls)).sort(),
    "każda klasa ma swoją broń",
  );
  for (const [id, [cls, kind, effect, ranged]] of Object.entries(PACKS)) {
    const gear = GEAR[id];
    assert.equal(gear.slot, "bron", id);
    assert.deepEqual(gear.classes, [cls], id);
    assert.deepEqual([gear.kind, gear.effect, Boolean(gear.ranged)], [kind, effect, ranged], id);
    assert.deepEqual([gear.uses, gear.dziupaki], [40, 200], id);
    // Nieco lepsza od najlepszej broni z Kuźni, wyraźnie słabsza od Packi (× 3) i Kapcia (× 2,5) za Wypluffki.
    assert.ok(gear.strength > 1 && gear.strength <= 1.3, id);
    assert.ok(gear.side > 0 && gear.side <= 1, id);
    assert.ok(!gear.price && !gear.premium && !gear.power, `${id}: nie z Kuźni na stałe i nie za Wypluffki`);
    assert.ok(!FORGE_GEAR.includes(id), id);
    assert.ok(gear.joke.length > 10 && gear.gone.length > 10, id);
    assert.ok(EFFECT_TEXTS[gear.effect], id);
    assert.ok(canUse(cls, id), id);
    assert.equal(onlyFor(id).startsWith("Tylko dla "), true, id);
    assert.equal(GEAR_IDS.includes(id), true, id);
  }
  assert.ok(GEAR["bron:popcorn"].extra === 2 && GEAR["bron:brokat"].radius === 1);
  assert.equal(USES_MAX, 400);
  assert.deepEqual([usesText(1), usesText(3), usesText(40)], ["1 użycie", "3 użycia", "40 użyć"]);
  assert.match(gearEffect("bron:walek"), /^o 30% mocniejsza od najlepszej broni z Kuźni · zasięg 1 · zamach łukiem/);
  assert.match(gearEffect("bron:sznurek"), /przyciąga łupy z 3/);
  for (const reason of ["bronie-zamkniete", "uzycia-pelne"]) assert.notEqual(reasonText(reason), reason);
});

test("zapis: `mine.uses` tylko dopisane — stare zapisy bez pola, liczby w granicach, nieznane klucze zostają", () => {
  assert.deepEqual(defaultMine().uses, {});
  const old = defaultMine();
  delete old.uses;
  assert.deepEqual(normalizeMine(old).uses, {}, "stary zapis");
  const saved = normalizeMine({
    ...defaultMine(),
    uses: { "bron:walek": 37.8, "bron:brokat": 9999, "bron:sznurek": 0, "bron:przyszla": 5, zle: "x" },
  });
  assert.deepEqual(saved.uses, { "bron:walek": 37, "bron:brokat": USES_MAX, "bron:przyszla": 5 });
});

test("użycia: broń za Dziupaki jest Sówki, póki ma użycia; każde uderzenie ubywa, po ostatnim — zwykła broń", () => {
  const state = farmOn(30, "f-bronie-uzycia");
  const mine = mineOf(state);
  mine.stash["bron:miecz-srebrny"] = 1;
  assert.equal(owns(mine, "bron:walek"), false);
  assert.equal(equip(state, "wojowniczka", "bron", "bron:walek").reason, "brak-przedmiotu");
  mine.uses["bron:walek"] = 4;
  assert.equal(usesLeft(mine, "bron:walek"), 4);
  assert.equal(usesLeft(mine, "bron:miecz-srebrny"), 0);
  assert.ok(equip(state, "wojowniczka", "bron", "bron:walek").ok);
  assert.equal(equip(state, "czarodziejka", "bron", "bron:walek").reason, "inna-klasa");
  // Siła: × 1,3 najlepszej broni z Kuźni tej klasy (srebrny miecz — 3), drugie trafienie z broni.
  const hero = heroStats(mine, "wojowniczka");
  assert.equal(hero.damage, 3 * 1.3);
  assert.deepEqual([hero.effect, hero.side, hero.ranged, hero.range], ["luk", 0.7, false, 1]);
  assert.ok(startRun(state, "wojowniczka").ok);
  assert.deepEqual(spendHit(state), {
    ok: true,
    id: "bron:walek",
    left: 3,
    warn: true,
    usedUp: false,
    weapon: "bron:walek",
  });
  spendHit(state);
  spendHit(state);
  const last = spendHit(state);
  assert.deepEqual([last.left, last.usedUp, last.weapon], [0, true, "bron:miecz-srebrny"]);
  assert.equal(mine.uses["bron:walek"], undefined);
  assert.equal(runStats(state).weapon, "bron:miecz-srebrny");
  assert.equal(mine.loadouts.wojowniczka.bron, "bron:miecz-srebrny");
  assert.equal(bestWeapon(mine, "wojowniczka"), "bron:miecz-srebrny", "broń za Dziupaki nie jest „zwykłą”");
  assert.equal(spendHit(state).reason, "nic-tu-nie-ma");
  finishRun(state);
  // Klasa premium: siła jak najlepsza broń z Kuźni dowolnej klasy × siła broni; Iskierka „Armata” wydłuża popcorn.
  mine.uses["bron:popcorn"] = 40;
  const pirate = heroStats(mine, "piratka", { bron: "bron:popcorn", pas: [] }, ["armata"]);
  assert.deepEqual([pirate.damage, pirate.range, pirate.shot, pirate.extra], [3 * 1.3, 4, "popcorn", 2]);
  const astro = heroStats(mine, "astronautka", { bron: "bron:brokat", pas: [] });
  assert.equal(astro.weapon, startWeapon("astronautka"), "bez użyć — broń startowa");
  mine.uses["bron:brokat"] = 1;
  assert.deepEqual([heroStats(mine, "astronautka", { bron: "bron:brokat", pas: [] }).burst, astro.burst], [1, 0]);
});

test("Wałek do ciasta: zamach łukiem trafia też ćmy tuż obok celu przed Sówką (× 0,7), nie te za Sówką", () => {
  const owl = { x: 5.5, y: 5.5, facing: 1 };
  const combat = createCombat(
    level([
      { kind: "lampion", x: 6, y: 5 },
      { kind: "lampion", x: 6, y: 6 },
      { kind: "lampion", x: 4, y: 5 },
    ]),
    stats(),
  );
  const result = owlAttack(combat, 0, owl, stats({ damage: 2, effect: "luk", side: 0.7 }));
  assert.ok(result.ok);
  assert.deepEqual([lost(combat, 0), lost(combat, 1), lost(combat, 2)], [2, 1.4, 0]);
  assert.deepEqual([combat.swing.look, combat.swing.ox, combat.swing.x], ["walek", 5.5, 6.5]);
  run(combat, owl, COMBAT.swingTime + 0.05);
  assert.equal(combat.swing, null, "zamach gaśnie");
});

test("Sznurek od prania: smaga cel i najbliższą ćmę obok (cała siła), obie podciąga do Sówki; bossa nie", () => {
  const owl = { x: 3.5, y: 5.5, facing: 1 };
  const combat = createCombat(
    level([
      { kind: "lampion", x: 5, y: 5 },
      { kind: "lampion", x: 6, y: 5 },
      { kind: "lampion", x: 9, y: 5 },
    ]),
    stats(),
  );
  owlAttack(combat, 0, owl, stats({ damage: 1.5, range: 2, effect: "petla", side: 1 }), { isFloor: open });
  assert.deepEqual([lost(combat, 0), lost(combat, 1), lost(combat, 2)], [1.5, 1.5, 0]);
  assert.ok(Math.abs(combat.foes[0].x - (5.5 - COMBAT.tug)) < 1e-9, "cel podciągnięty");
  assert.ok(Math.abs(combat.foes[1].x - (6.5 - COMBAT.tug)) < 1e-9, "druga ćma podciągnięta");
  assert.equal(combat.foes[2].x, 9.5);
  assert.deepEqual([combat.swing.look, combat.swing.x2], ["sznurek", 6.5]);
  // Sama ćma — sznurek bez drugiej ćmy; ćma tuż przy Sówce nie podlatuje bliżej niż `keep`.
  const alone = createCombat(level([{ kind: "lampion", x: 4, y: 5 }]), stats());
  owlAttack(alone, 0, owl, stats({ damage: 1, range: 2, effect: "petla", side: 1 }));
  assert.equal(alone.swing.x2, null);
  assert.ok(Math.abs(alone.foes[0].x - (owl.x + COMBAT.keep)) < 1e-9);
  // Boss się nie daje podciągnąć.
  const boss = createCombat({ ...level([], 5), event: { kind: "boss", boss: { x: 5, y: 4 }, done: false } }, stats());
  const bossX = boss.foes[0].x;
  owlAttack(boss, boss.foes[0].index, { x: 3.5, y: 5.5, facing: 1 }, stats({ range: 2, effect: "petla", side: 1 }));
  assert.equal(boss.foes[0].x, bossX);
});

test("Pistolet na brokat: kulka wybucha kółkiem wokół celu (promień 1 + zapas) — chmurka „brokat”, raz na pocisk", () => {
  const owl = { x: 3.5, y: 5.5, facing: 1 };
  const combat = createCombat(
    level([
      { kind: "lampion", x: 6, y: 5 },
      { kind: "lampion", x: 7, y: 5 },
      { kind: "lampion", x: 6, y: 7 },
    ]),
    stats(),
  );
  owlAttack(
    combat,
    0,
    owl,
    stats({ damage: 2, range: 4, ranged: true, shot: "brokat", effect: "kolko", side: 0.6, burst: 1 }),
  );
  assert.equal(combat.stars[0].look, "brokat");
  const events = run(combat, owl, 0.5);
  assert.deepEqual([lost(combat, 0), lost(combat, 1), lost(combat, 2)], [2, 1.2, 0]);
  assert.deepEqual(
    events.filter((event) => event.type === "burst").map((event) => event.look),
    ["brokat"],
  );
});

test("Bańkownica, popcorn i shuriken: pociski-dzieci do najbliższych ćm; liść bez celu wraca do Sówki bez obrażeń", () => {
  const owl = { x: 3.5, y: 5.5, facing: 1 };
  const foes = () => [
    { kind: "lampion", x: 6, y: 5 },
    { kind: "lampion", x: 7, y: 6 },
    { kind: "lampion", x: 5, y: 7 },
    { kind: "lampion", x: 12, y: 5 },
  ];
  const shoot = (effect, look, extra = 0) => {
    const combat = createCombat(level(foes()), stats());
    owlAttack(combat, 0, owl, stats({ damage: 2, range: 4, ranged: true, shot: look, effect, side: 0.5, extra }));
    const events = run(combat, owl, 1);
    return { combat, events, hits: [0, 1, 2, 3].map((index) => lost(combat, index)) };
  };
  // Bańka pęka i ochlapuje najbliższą inną ćmę (piana).
  const splash = shoot("ochlapanie", "bankownica");
  assert.deepEqual(splash.hits, [2, 1, 0, 0]);
  assert.ok(splash.events.some((event) => event.type === "burst" && event.look === "piana"));
  // Popcorn: kula w cel i dwa ziarenka w dwie najbliższe; czwarta ćma (daleko) — nic.
  const corn = shoot("ziarenka", "popcorn", 2);
  assert.deepEqual(corn.hits, [2, 1, 1, 0]);
  assert.ok(corn.events.some((event) => event.type === "burst" && event.look === "popcorn"));
  // Shuriken: liść leci dalej do najbliższej ćmy.
  const leaf = shoot("bumerang", "shuriken");
  assert.deepEqual(leaf.hits, [2, 1, 0, 0]);
  // Bez innej ćmy w pobliżu liść wraca do Sówki i nikogo nie rani.
  const lone = createCombat(level([{ kind: "lampion", x: 6, y: 5 }]), stats());
  owlAttack(
    lone,
    0,
    owl,
    stats({ damage: 1, range: 4, ranged: true, shot: "shuriken", effect: "bumerang", side: 0.6 }),
  );
  run(lone, owl, 0.35);
  const back = lone.stars.find((star) => star.harmless);
  assert.ok(back && back.damage === 0 && back.look === "shuriken" && back.dx < 0, "liść wraca");
  run(lone, owl, 1);
  assert.deepEqual([lost(lone, 0), lone.stars.length], [1, 0]);
});

test("Kuźnia: półka „Bronie na wyprawę” od pierwszej wykutej broni, paczki dokładają użycia (najwyżej 400)", () => {
  assert.equal(buyPack(farmOn(5), "bron:walek").reason, "kuznia-zamknieta");
  const state = farmOn(30, "f-bronie-kuznia");
  state.money = 5000;
  const mine = mineOf(state);
  assert.equal(packsOpen(state), false);
  assert.equal(forgeOffers(state).packs.open, false);
  assert.equal(buyPack(state, "bron:walek").reason, "bronie-zamkniete");
  assert.equal(buyPack(state, "bron:miecz-miedziany").reason, "zablokowane");
  mine.stash["bron:bicz-skorzany"] = 1;
  assert.equal(packsOpen(state), false, "broń startowa się nie liczy");
  mine.stash["bron:bicz-miedziany"] = 1;
  assert.equal(packsOpen(state), true, "dowolna wykuta broń otwiera półkę");
  assert.deepEqual(packCost("bron:walek"), { money: 200 });
  assert.deepEqual(buyPack(state, "bron:walek"), {
    ok: true,
    id: "bron:walek",
    name: "Wałek do ciasta Klementyny",
    count: 40,
    left: 40,
  });
  assert.equal(state.money, 4800);
  assert.equal(buyPack(state, "bron:walek").left, 80, "dokupienie dolicza");
  assert.equal(owns(mine, "bron:walek"), true);
  // Klasa premium bez wypraw z Sowiego Butiku — Bogna nie sprzeda (nie byłoby kim jej użyć).
  assert.equal(buyPack(state, "bron:brokat").reason, "klasa-w-butiku");
  const offers = forgeOffers(state).packs;
  assert.deepEqual(
    offers.list.map((entry) => [entry.id, entry.locked]),
    PACK_GEAR.map((id) => [id, ["astronautka", "piratka", "ogrodniczka"].includes(GEAR[id].classes[0])]),
  );
  grantMineItem(state, "klasa:astronautka", 1);
  assert.equal(buyPack(state, "bron:brokat").ok, true);
  // Najwyżej `USES_MAX` użyć jednej broni.
  mine.uses["bron:walek"] = USES_MAX - 20;
  assert.equal(buyPack(state, "bron:walek").reason, "uzycia-pelne");
  assert.equal(forgeOffers(state).packs.list.find((entry) => entry.id === "bron:walek").full, true);
  // Za mało Dziupaków.
  state.money = 150;
  assert.equal(buyPack(state, "bron:sznurek").reason, "za-malo-dziupakow");
  assert.equal(forgeOffers(state).packs.list.find((entry) => entry.id === "bron:sznurek").money, false);
  assert.deepEqual(mine.stash["bron:walek"], undefined, "broń za Dziupaki nie trafia do zwykłego zapasu");
});
