// Testy jednostkowe eventu „Ostatnia czysta skarpetka” (Analiza 20): skrzynki z zapasami na Farmie (kiedy spadają i na
// jakich kafelkach leżą), mydło i pranie, szorowanie plam, skarpetki z finału oraz klasa-nagroda Sowa z Pustkowia.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { POSTAPO } from "../../SowieEventy/postapo/event.js";
import { FABULA } from "../../SowieEventy/postapo/fabula.js";
import { losujKosz } from "../../SowieEventy/postapo/final.js";
import { PARY, UBRANIA, skarpetka } from "../../SowieEventy/postapo/ubrania.js";
import { DROGA, PLAMY, createSzorowanie, scenaPrania } from "../../SowieEventy/postapo/wanna.js";
import { eventById } from "../../SowieEventy/rejestr.js";
import { createTropy } from "../../SowieEventy/silnik/gra.js";
import { postepEdycji, postepPrania, przyjmij, rozwiaz, stanSprawy } from "../../SowieEventy/silnik/stan.js";
import { FOREST_SCENE } from "../../SowiaFarma/data/forest-map.js";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { ABILITIES, CLASSES, REWARD_CLASS_IDS, SPARKS, classKey, onlyFor } from "../../SowiaFarma/data/mine.js";
import { GOAT_SPOTS, NPC_SPOTS, TOWN_THING, VISITOR_SPOT, townWithKettle } from "../../SowiaFarma/data/town.js";
import { UPGRADES } from "../../SowiaFarma/data/upgrades.js";
import { COMBAT, createCombat, owlAttack, stepCombat, useAbility } from "../../SowiaFarma/sim/combat.js";
import { openForest } from "../../SowiaFarma/sim/forest.js";
import {
  chooseClass,
  classReady,
  classRuns,
  finishRun,
  heroStats,
  mineOf,
  runStats,
  setRewardClasses,
  startRun,
} from "../../SowiaFarma/sim/mine.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { CRATE_TILES, crateAt, cratePlace, cratesOn } from "../../SowiaFarma/world/event-crates.js";
import { spotAt, walkable } from "../../SowiaFarma/world/tilemap.js";

const require = createRequire(import.meta.url);
const { MemoryBackend, createCloud, DEVICE_KEY, GAME_IDS } = require("../../shared/sowie-cloud.js");

async function phone(backend, admin = false) {
  const items = new Map([[DEVICE_KEY, JSON.stringify({ unlocked: true, admin, deviceId: `d-${Math.random()}` })]]);
  const cloud = createCloud({
    platform: {
      GAME_REGISTRY: GAME_IDS.map((id) => ({ id })),
      COSMETICS: { none: {} },
      DEFAULT_SETTINGS: {},
      DEFAULT_MISSIONS: {},
      DEFAULT_STATS: {},
    },
    storage: {
      getItem: (key) => items.get(key) ?? null,
      setItem: (key, value) => items.set(key, value),
      removeItem: (key) => items.delete(key),
    },
    connect: async () => backend,
    logError: (...args) => {
      throw new Error(args.map(String).join(" "));
    },
  });
  await cloud.ready;
  return cloud;
}

// Event włączony z panelu admina i przyjęty; `gra` — jak w Farmie, `napisy` — co gra pokazała.
async function wEvencie() {
  const backend = new MemoryBackend();
  const admin = await phone(backend, true);
  await admin.eventy.wlacz("postapo");
  const cloud = await phone(backend);
  await cloud.updateProfile((profil) => przyjmij(profil, "postapo", 1, 1000), { delayMs: 0 });
  const napisy = [];
  const gra = createTropy({ gameId: "farma", cloud, toasts: { show: (tekst) => napisy.push(tekst) }, play() {} });
  return { admin, cloud, gra, napisy };
}

const miejsca = (gra) => gra.skrzynki().map(({ id }) => id);

test("dane eventu: sześć skrzynek z mydłem, sześć ubrań do prania i dwie nagrody na zawsze", () => {
  assert.equal(eventById("postapo"), POSTAPO);
  const skrzynki = POSTAPO.wskazowki.filter((entry) => entry.typ === "skrzynka");
  assert.equal(skrzynki.length, 6);
  for (const { id, miejsce, kafelek, cel, licznik } of skrzynki) {
    assert.ok(CRATE_TILES[miejsce][kafelek], id);
    assert.equal(licznik, "noce");
    assert.ok(cel >= 0 && cel <= 2, id);
  }
  // Każda skrzynka ma własny kafelek, a skrzynki z Lasu — też miejsce na farmie.
  assert.equal(new Set(skrzynki.map(({ miejsce, kafelek }) => `${miejsce}${kafelek}`)).size, 6);
  const pranie = POSTAPO.wskazowki.filter((entry) => entry.pranie);
  assert.equal(pranie.length, 1);
  assert.equal(pranie[0].cel, UBRANIA.length);
  assert.deepEqual(
    UBRANIA.map((entry) => entry.id),
    Object.keys(FABULA.wanna.ubrania),
  );
  assert.deepEqual(POSTAPO.nagrody, ["skorka:postapo", "klasa:postapo"]);
});

test("kafelki skrzynek są zawsze wolne: na nowej farmie, po wszystkich ulepszeniach i obok mieszkańców", () => {
  const nowa = defaultState("test-postapo");
  const duza = defaultState("test-postapo");
  for (const [id, info] of Object.entries(UPGRADES)) duza.levels[id] = info.levels.length;
  // Las odzyskiwany po kolei: skrzynki leżą na pierwszej polanie, otwartej od razu z Lasem.
  for (const state of [nowa, duza]) openForest(state);
  for (const state of [nowa, loadState(JSON.stringify(duza))]) {
    for (const [scene, lista] of [
      [FARM, [...CRATE_TILES.farma, ...CRATE_TILES.zastepcze]],
      [townWithKettle("Wanna"), CRATE_TILES.miasto],
      [FOREST_SCENE, CRATE_TILES.las],
    ])
      for (const [x, y] of lista) {
        assert.equal(spotAt(scene, state, x, y).kind, "ground", `${scene.id} ${x},${y}`);
        assert.ok(walkable(scene, state, x, y), `${scene.id} ${x},${y}`);
      }
  }
  const zajete = [...Object.values(NPC_SPOTS), ...Object.values(GOAT_SPOTS), VISITOR_SPOT, TOWN_THING].map(String);
  for (const tile of CRATE_TILES.miasto) assert.ok(!zajete.includes(String(tile)));
});

test("skrzynka z Lasu leży na farmie, dopóki Las jest zamknięty", () => {
  const lista = [
    { id: "kalosz", miejsce: "las", kafelek: 0 },
    { id: "groszek", miejsce: "farma", kafelek: 0 },
  ];
  assert.deepEqual(
    cratesOn(FARM, lista, { forest: false }).map((entry) => entry.id),
    ["kalosz", "groszek"],
  );
  assert.deepEqual(cratesOn(FOREST_SCENE, lista, { forest: false }), []);
  assert.deepEqual(
    cratesOn(FARM, lista, { forest: true }).map((entry) => entry.id),
    ["groszek"],
  );
  const [x, y] = CRATE_TILES.las[0];
  assert.equal(crateAt(FOREST_SCENE, lista, x, y, { forest: true }).id, "kalosz");
  assert.equal(crateAt(FOREST_SCENE, lista, x + 1, y, { forest: true }), null);
  assert.deepEqual(cratesOn({ kind: "dom" }, lista), []);
  // Podpowiedź w oknie wanny mówi to samo.
  assert.deepEqual([cratePlace(lista[0], { forest: false }), cratePlace(lista[0])], ["farma", "las"]);
});

test("skrzynki spadają po nocach, a podniesiona daje kostkę mydła", async () => {
  const { gra, napisy } = await wEvencie();
  // Farma z historią: 40 nocy przed eventem się nie liczy.
  assert.deepEqual(gra.skrzynki(), []);
  gra.licznik({ noce: 40, kosze: 7 });
  assert.deepEqual(miejsca(gra), ["groszek", "papier"]);
  assert.equal(gra.pranie().mydlo, 0);
  assert.equal(gra.znajdz("kalosz"), null, "jeszcze nie spadła");
  assert.ok(gra.znajdz("groszek"));
  assert.match(napisy.at(-1), /Puszka groszku/);
  assert.equal(gra.znajdz("groszek"), null, "drugi raz się nie da");
  assert.deepEqual(gra.pranie(), { mydlo: 1, uprane: 0, cel: 6, gotowe: false });
  gra.licznik({ noce: 41, kosze: 7 });
  assert.match(napisy.at(-1), /nowe skrzynki/);
  assert.deepEqual(miejsca(gra), ["papier", "kalosz", "ogorki"]);
  // Dwie noce naraz (gracz spał bez wchodzenia do Dziupli) — nic nie przepada.
  gra.licznik({ noce: 45, kosze: 7 });
  assert.deepEqual(miejsca(gra), ["papier", "kalosz", "ogorki", "radio", "mapa"]);
  const ile = napisy.length;
  gra.licznik({ noce: 46, kosze: 7 });
  assert.equal(napisy.length, ile, "bez powtarzania napisu");
});

test("jedno mydło pierze jedno ubranie; Pralnia daje dodatkowe mydło, a komplet kończy zadanie", async () => {
  const { cloud, gra } = await wEvencie();
  gra.licznik({ noce: 3, kosze: 10 });
  assert.equal(gra.wypierz(), null, "bez mydła nie ma prania");
  gra.znajdz("groszek");
  assert.deepEqual(gra.wypierz(), { mydlo: 0, uprane: 1, cel: 6, gotowe: false });
  assert.equal(gra.wypierz(), null);
  // Dwa kosze wydane w Pralni w czasie eventu.
  gra.licznik({ noce: 3, kosze: 12 });
  assert.equal(gra.pranie().mydlo, 2);
  gra.wypierz();
  gra.wypierz();
  // Licznik Farmy nie dotyka ubrań, które uprał gracz.
  gra.licznik({ noce: 5, kosze: 12 });
  assert.equal(gra.pranie().uprane, 3);
  for (const { id } of gra.skrzynki()) gra.znajdz(id);
  assert.equal(gra.pranie().mydlo, 5);
  assert.equal(gra.wypierz().uprane, 4);
  assert.equal(gra.wypierz().uprane, 5);
  const koniec = gra.wypierz();
  assert.ok(koniec.gotowe);
  assert.equal(gra.wypierz(), null, "po komplecie mydło zostaje");
  const sprawa = stanSprawy(POSTAPO, cloud.profile(), 1);
  assert.ok(sprawa.komplet);
  assert.deepEqual(gra.skrzynki(), []);
  // Nagrody zostają po „Powtórz od nowa”, a skrzynki i mydło zaczynają się od zera.
  cloud.updateProfile((profil) => rozwiaz(profil, POSTAPO, 1, 2000), { delayMs: 0 });
  assert.deepEqual(Object.keys(cloud.profile().eventy.nagrody).sort(), ["klasa:postapo", "skorka:postapo"]);
  cloud.updateProfile((profil) => przyjmij(profil, "postapo", 2, 3000), { delayMs: 0 });
  assert.equal(postepPrania(POSTAPO, postepEdycji(cloud.profile(), "postapo", 2)).mydlo, 0);
});

test("event bez prania nie ma mydła, a gra bez eventu nie ma skrzynek", async () => {
  assert.equal(postepPrania(eventById("alchemik"), { wskazowki: {}, liczniki: {} }), null);
  const cloud = await phone(new MemoryBackend());
  const gra = createTropy({ gameId: "farma", cloud, toasts: { show() {} }, play() {} });
  gra.licznik({ noce: 5, kosze: 5 });
  assert.deepEqual(gra.skrzynki(), []);
  assert.equal(gra.znajdz("groszek"), null);
  assert.equal(gra.pranie(), null);
  assert.equal(gra.wypierz(), null);
});

test("szorowanie: palec czyści plamę, po której trze, a przycisk po dwa razy każdą", () => {
  const palec = createSzorowanie();
  const { x, y } = PLAMY[0];
  // Obok ubrania nic się nie dzieje.
  assert.deepEqual(palec.trzyj({ x: -40, y: -40 }, { x: -20, y: -40 }), []);
  let droga = 0;
  while (palec.brud()[0] > 0 && droga < DROGA * 3) {
    palec.trzyj({ x: x - 8, y }, { x: x + 8, y });
    droga += 16;
  }
  assert.equal(palec.brud()[0], 0);
  assert.ok(droga >= DROGA * 0.9 && droga <= DROGA * 1.4, `droga ${droga}`);
  assert.ok(!palec.czysto());
  const przycisk = createSzorowanie();
  let ile = 0;
  while (!przycisk.czysto()) {
    przycisk.porcja();
    ile += 1;
  }
  assert.equal(ile, PLAMY.length * 2);
  assert.deepEqual(przycisk.porcja(), []);
});

test("plamy leżą na każdym ubraniu, a rysunki prania i skarpetek są poprawne", () => {
  for (const ubranie of UBRANIA) {
    const brudne = scenaPrania(ubranie);
    assert.equal(brudne.match(/data-plama=/g).length, PLAMY.length);
    assert.ok(!/data-plama=/.test(scenaPrania(ubranie, { brudne: false })));
    assert.doesNotMatch(brudne, /undefined|NaN/);
  }
  for (const wzor of [...PARY, "rekaw"]) assert.doesNotMatch(skarpetka(wzor), /undefined|NaN|url\(#ID\)/);
  assert.notEqual(skarpetka("paski"), skarpetka("paski"), "każda skarpetka ma własną maskę");
});

test("finał: pięć par i jedna bez pary, w innej kolejności, ale zawsze komplet", () => {
  for (const los of [() => 0, () => 0.999, Math.random]) {
    const kosz = losujKosz(los);
    assert.equal(kosz.length, 11);
    for (const wzor of PARY) assert.equal(kosz.filter((entry) => entry === wzor).length, 2, wzor);
    assert.equal(kosz.filter((entry) => entry === "rekaw").length, 1);
  }
  for (const wzor of [...PARY, "rekaw"]) assert.ok(FABULA.skarpetki.nazwy[wzor], wzor);
  assert.equal(FABULA.skarpetki.pary.length, PARY.length);
});

// ---------- Sowa z Pustkowia ----------

test("Sowa z Pustkowia: tylko dla zdobywcy nagrody, bez licznika wypraw i na zawsze", (t) => {
  t.after(() => setRewardClasses([]));
  assert.deepEqual(REWARD_CLASS_IDS, ["postapo"]);
  assert.equal(classKey("postapo"), "klasa:postapo");
  const state = defaultState("test-postapo");
  state.day = 29;
  const mine = mineOf(state);
  setRewardClasses([]);
  assert.equal(classReady(mine, "postapo"), false);
  assert.equal(chooseClass(state, "postapo").ok, false);
  // Nieznana i zwykła klasa niczego nie zmieniają.
  setRewardClasses(["postapo", "piratka", "nieznana"]);
  assert.equal(classRuns(mine, "postapo"), Infinity);
  assert.equal(classRuns(mine, "piratka"), 0);
  assert.deepEqual(chooseClass(state, "postapo"), { ok: true, outfit: "kurtka-bez-rekawa" });
  for (let run = 0; run < 3; run += 1) {
    assert.ok(startRun(state, "postapo").ok);
    assert.equal(runStats(state).cls, "postapo");
    // Zapis w trakcie wyprawy (starsza wersja strony po prostu nie zna klasy).
    assert.equal(loadState(JSON.parse(JSON.stringify(state))).adventure.mine.run.cls, "postapo");
    finishRun(state);
    state.day += 1;
  }
  assert.equal(classRuns(mine, "postapo"), Infinity);
  assert.deepEqual(mine.premium, {});
  assert.equal(onlyFor("bron:strzelba"), "Tylko dla Sowy z Pustkowia");
});

const postapo = (state = defaultState("test-postapo")) => heroStats(mineOf(state), "postapo");
const poziom = (foes) => ({ level: 1, foes: foes.map((foe) => ({ done: false, ...foe })), event: null });
const owl = { x: 5.5, y: 5.5, facing: 1 };

test("Strzelba na skarpetki: trzy skarpetki w wachlarz, z bliska trafiają wszystkie; „Druga para” daje pięć", () => {
  const stats = postapo();
  assert.deepEqual(
    [stats.weapon, stats.ranged, stats.shot, stats.range, stats.extra],
    ["bron:strzelba", true, "strzelba", 3, 2],
  );
  const combat = createCombat(poziom([{ kind: "pylek", x: 6, y: 5 }]), stats);
  Object.assign(combat.foes[0], { x: 6.4, y: 5.3, hp: 50, hpMax: 50 });
  assert.ok(owlAttack(combat, 0, owl, stats).ok);
  assert.equal(combat.stars.length, 3);
  assert.deepEqual(
    combat.stars.map((star) => Number((star.damage / stats.damage).toFixed(2))),
    [1, 0.35, 0.35],
  );
  // Boczne lecą po obu stronach środkowej.
  const [prosto, lewa, prawa] = combat.stars;
  const obrot = (star) => prosto.dx * star.dy - prosto.dy * star.dx;
  assert.ok(obrot(lewa) * obrot(prawa) < 0);
  assert.ok(Math.abs(Math.hypot(lewa.dx, lewa.dy) - Math.hypot(prosto.dx, prosto.dy)) < 1e-9);
  for (let step = 0; step < 30; step += 1) {
    combat.foes[0].x = 6.4;
    combat.foes[0].y = 5.3;
    stepCombat(combat, 1 / 60, owl);
  }
  assert.ok(Math.abs(50 - combat.foes[0].hp - stats.damage * 1.7) < 1e-9, "z bliska wszystkie trzy");
  // Z daleka trafia tylko środkowa.
  const daleko = createCombat(poziom([{ kind: "pylek", x: 8, y: 5 }]), stats);
  Object.assign(daleko.foes[0], { x: 8.4, y: 5.3, hp: 50, hpMax: 50 });
  owlAttack(daleko, 0, owl, stats);
  for (let step = 0; step < 30; step += 1) {
    daleko.foes[0].x = 8.4;
    daleko.foes[0].y = 5.3;
    stepCombat(daleko, 1 / 60, owl);
  }
  assert.ok(Math.abs(50 - daleko.foes[0].hp - stats.damage) < 1e-9, "z daleka tylko środkowa");
  assert.deepEqual(SPARKS["druga-para"].classes, ["postapo"]);
  const wiecej = heroStats(mineOf(defaultState("test-postapo")), "postapo", undefined, ["druga-para"]);
  const para = createCombat(poziom([{ kind: "pylek", x: 6, y: 5 }]), wiecej);
  owlAttack(para, 0, owl, wiecej);
  assert.equal(para.stars.length, 5);
});

test("Wirowanie MAX: wciąga przeciwników z promienia i kręci im w głowach; boss stoi, a ściana zatrzymuje", () => {
  const stats = postapo();
  assert.equal(stats.ability, "wirowanie");
  const ability = ABILITIES[CLASSES.postapo.ability];
  const combat = createCombat(
    poziom([
      { kind: "pylek", x: 8, y: 5 },
      { kind: "pylek", x: 5, y: 8 },
      { kind: "pylek", x: 12, y: 5 },
    ]),
    stats,
  );
  combat.foes[0].state = "wind";
  // Pod ścianą: rząd 7 to skała, więc druga ćma nie przeleci.
  const isFloor = (x, y) => y !== 7;
  const przed = combat.foes.map(({ x, y }) => [x, y]);
  const wynik = useAbility(combat, owl, stats, { isFloor });
  assert.deepEqual(wynik.events, [{ type: "whirl", count: 2 }]);
  const odleglosc = ({ x, y }) => Math.hypot(x - owl.x, y - owl.y);
  assert.ok(Math.abs(odleglosc(combat.foes[0]) - ability.keep) < 0.05);
  assert.equal(combat.foes[0].state, "chase");
  assert.ok(combat.foes[1].y >= 8, "ściana zatrzymuje");
  assert.deepEqual([combat.foes[2].x, combat.foes[2].y], przed[2], "za daleko");
  assert.ok(combat.foes[0].dizzy && combat.foes[0].sleepT === ability.sleep);
  assert.ok(!combat.foes[2].sleepT);
  // Zakręcony stoi i nie atakuje, a po chwili wraca do siebie.
  const x = combat.foes[0].x;
  assert.deepEqual(
    stepCombat(combat, 0.5, owl).filter((event) => event.type === "hurt"),
    [],
  );
  assert.equal(combat.foes[0].x, x);
  assert.equal(useAbility(combat, owl, stats, { isFloor }).reason, "odnowienie");
  assert.ok(COMBAT.fan > 0);
});
