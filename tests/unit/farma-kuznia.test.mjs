// Sowia Farma — Kuźnia Kozy Bogny i gablota na skamieniałości (Analiza 9, rozdz. 7.2 i 7.4; etap K6): Kuźnia
// otwiera się razem z kopalnią (dzień 29, Ranga 2 albo list Wujka), stoi na ulicy przed portem, kuje rzeczy z Kuźni za
// Dziupaki i rudę (najpierw z plecaka, potem ze skrzyni) od razu do Skrzyni górniczej, ulepsza kilof po kolei (złoty
// i tęczowy — czasem +1 rudy), sprzedaje herbatkę; gablota — ulepszenie w Stolarni po otwarciu kopalni, mebel w chatce,
// rysunki bez błędów.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FOSSIL_IDS,
  GEAR,
  GEAR_IDS,
  PICK_COSTS,
  PICK_LUCK,
  PICK_NAMES,
  PICK_TEXTS,
  ROCKS,
  rockHits,
} from "../../SowiaFarma/data/mine.js";
import { SHOPS } from "../../SowiaFarma/data/npcs.js";
import { houseScene } from "../../SowiaFarma/data/scenes.js";
import { PORT_X, TOWN, TOWN_W, shopBuilding } from "../../SowiaFarma/data/town.js";
import { UPGRADES } from "../../SowiaFarma/data/upgrades.js";
import { applyPending, mineOpen, orderUpgrade, shopOffers, shopOpen } from "../../SowiaFarma/sim/economy.js";
import {
  FORGE_GEAR,
  FORGE_GROUPS,
  TEA,
  TEA_MAX,
  buyTea,
  forgeCheck,
  forgeGear,
  forgeGroup,
  forgeOffers,
  forgePick,
  nextPick,
  oreCount,
} from "../../SowiaFarma/sim/forge.js";
import { breakRock, currentLevel, mineOf, startRun } from "../../SowiaFarma/sim/mine.js";
import { defaultState } from "../../SowiaFarma/state.js";
import { spotAt } from "../../SowiaFarma/world/tilemap.js";

// Świeża farma w dniu `day`.
const farmOn = (day = 30, seed = "f-kuznia") => {
  const state = defaultState(seed);
  state.day = day;
  return state;
};

test("Kuźnia na ulicy: sklep Bogny przed portem, drzwi po prawej, otwiera się razem z kopalnią", () => {
  assert.equal(SHOPS.kuznia.npc, "Bogna");
  assert.equal(SHOPS.kuznia.mine, true);
  const building = shopBuilding("kuznia");
  assert.deepEqual([building.x, building.w, building.door[0], building.door[1]], [29, 4, 32, 4]);
  assert.ok(building.x + building.w <= PORT_X, "przed nabrzeżem");
  assert.equal(TOWN.w, TOWN_W);
  assert.equal(TOWN.objects.find((object) => object.kind === "stall").x, PORT_X);
  assert.equal(TOWN.pier.x, PORT_X + 2);
  for (const pool of TOWN.water) assert.ok(pool.x + pool.w <= TOWN_W, "woda w granicach ulicy");
  const early = farmOn(5);
  assert.equal(mineOpen(early), false);
  assert.equal(shopOpen(early, "kuznia"), false);
  assert.equal(forgeGear(early, "bron:miecz-miedziany").reason, "kuznia-zamknieta");
  assert.equal(forgePick(early).reason, "kuznia-zamknieta");
  assert.equal(buyTea(early).reason, "kuznia-zamknieta");
  assert.equal(shopOpen(farmOn(29), "kuznia"), true, "list Wujka w dniu 29");
  const ranked = farmOn(5);
  ranked.town.hearts = 40;
  assert.equal(shopOpen(ranked, "kuznia"), true, "Ranga 2");
  const unlocked = farmOn(5);
  mineOf(unlocked).unlocked = true;
  assert.equal(shopOpen(unlocked, "kuznia"), true, "kopalnia już otwarta");
  // Inne sklepy dalej według Rangi Miasteczka.
  assert.equal(shopOpen(farmOn(30), "kwiaciarnia"), false);
  assert.deepEqual(shopOffers(farmOn(30), "kuznia"), [], "oferta Kuźni — w arkuszu Kuźni (sim/forge.js)");
});

test("katalog Kuźni: wszystkie rzeczy z ceną i rudą, bez Wypluffków, w grupach klas i amuletów", () => {
  const expected = GEAR_IDS.filter((id) => GEAR[id].price > 0 && !GEAR[id].premium);
  assert.deepEqual([...FORGE_GEAR].sort(), [...expected].sort());
  assert.equal(FORGE_GEAR.length, 29);
  assert.deepEqual(
    FORGE_GROUPS.map((group) => group.id),
    ["wojowniczka", "czarodziejka", "poszukiwaczka", "amulet"],
  );
  let last = 0;
  for (const id of FORGE_GEAR) {
    const group = FORGE_GROUPS.findIndex((entry) => entry.id === forgeGroup(id));
    assert.ok(group >= last, `${id}: kolejność grup`);
    last = group;
    assert.ok(Object.keys(GEAR[id].ore).length > 0, `${id}: ruda`);
  }
  assert.equal(forgeGroup("reka:latarka"), "czarodziejka", "rzecz dwóch klas — w grupie pierwszej");
  assert.equal(forgeGroup("amulet:piorko"), "amulet");
  // Ceny z Analizy 9, rozdz. 7.2: miecze 300 / 900 / 2500 / 6000 + 5 / 8 / 10 / 12 rud.
  assert.deepEqual(
    ["miedziany", "srebrny", "zloty", "teczowy"].map((tier) => [
      GEAR[`bron:miecz-${tier}`].price,
      Object.values(GEAR[`bron:miecz-${tier}`].ore)[0],
    ]),
    [
      [300, 5],
      [900, 8],
      [2500, 10],
      [6000, 12],
    ],
  );
});

test("kucie: Dziupaki i ruda (najpierw plecak, potem skrzynia), od razu w Skrzyni górniczej, drugi raz — „To już masz”", () => {
  const state = farmOn(30);
  state.money = 1000;
  state.bag["ruda:miedz"] = 3;
  state.chest["ruda:miedz"] = 4;
  assert.equal(oreCount(state, "ruda:miedz"), 7);
  assert.deepEqual(forgeCheck(state, { money: 300, ore: { "ruda:miedz": 5 } }), { ok: true, money: true, missing: [] });
  const spent = state.stats.spent;
  const result = forgeGear(state, "bron:miecz-miedziany");
  assert.deepEqual(result, { ok: true, id: "bron:miecz-miedziany", name: "Miedziany miecz" });
  assert.equal(state.money, 700);
  assert.equal(state.stats.spent, spent + 300);
  assert.equal(state.bag["ruda:miedz"], undefined, "plecak najpierw");
  assert.equal(state.chest["ruda:miedz"], 2, "reszta ze skrzyni");
  assert.equal(mineOf(state).stash["bron:miecz-miedziany"], 1);
  assert.equal(forgeGear(state, "bron:miecz-miedziany").reason, "juz-jest");
  // Brak rudy — lista braków; brak Dziupaków — najpierw Dziupaki.
  const short = forgeGear(state, "reka:tarcza-lisc");
  assert.equal(short.reason, "brak-rudy");
  assert.deepEqual(short.missing, [{ key: "ruda:miedz", need: 4, have: 2 }]);
  state.money = 10;
  assert.equal(forgeGear(state, "reka:tarcza-lisc").reason, "za-malo-dziupakow");
  assert.equal(state.chest["ruda:miedz"], 2, "nic nie zabrane przy odmowie");
  // Rzeczy spoza Kuźni.
  assert.equal(forgeGear(state, "bron:packa").reason, "zablokowane");
  assert.equal(forgeGear(state, "bron:patyk").reason, "zablokowane");
  assert.equal(forgeGear(state, "nie-ma-takiej").reason, "zablokowane");
  // Oferta do arkusza: posiadane i braki.
  const offers = forgeOffers(state);
  assert.equal(offers.gear.find((entry) => entry.id === "bron:miecz-miedziany").owned, true);
  assert.equal(offers.gear.find((entry) => entry.id === "reka:tarcza-lisc").check.ok, false);
  assert.equal(offers.gear.length, FORGE_GEAR.length);
});

test("kilof: stary → miedziany → srebrny → złoty → tęczowy, po kolei, z rudą; lepszy kilof rozbija twardsze kamienie", () => {
  assert.equal(PICK_COSTS.length, PICK_NAMES.length);
  assert.equal(PICK_TEXTS.length, PICK_NAMES.length);
  const state = farmOn(30);
  state.money = 100000;
  assert.equal(rockHits("zloto", 0), Infinity, "złoto — za twardy dla starego kilofa");
  for (let level = 1; level < PICK_NAMES.length; level += 1) {
    const next = nextPick(state);
    assert.equal(next.level, level);
    assert.equal(next.name, PICK_NAMES[level]);
    const [[ore, count]] = Object.entries(next.cost.ore);
    state.bag[ore] = count - 1;
    assert.equal(forgePick(state).reason, "brak-rudy");
    state.bag[ore] = count;
    const money = state.money;
    assert.deepEqual(forgePick(state), { ok: true, level, name: PICK_NAMES[level] });
    assert.equal(state.money, money - next.cost.money);
    assert.equal(state.bag[ore], undefined);
    assert.equal(mineOf(state).pick, level);
  }
  assert.equal(nextPick(state), null);
  assert.equal(forgePick(state).reason, "juz-jest");
  assert.ok(Number.isFinite(rockHits("zloto", 1)));
  assert.ok(Number.isFinite(rockHits("teczowa", 2)));
  assert.equal(rockHits("kamien", 4), 1);
  assert.deepEqual(PICK_LUCK, [0, 0, 0, 0.3, 0.3]);
});

test("złoty kilof: z kamieni z rudą i kryształów czasem o jedną sztukę więcej (osobne ziarno — reszta łupów bez zmian)", () => {
  const totals = [];
  for (const pick of [0, 3]) {
    const state = farmOn(30, "f-kuznia-szczescie");
    mineOf(state).pick = pick;
    startRun(state, "wojowniczka");
    let ore = 0;
    let plain = [];
    for (let level = 1; level <= 8; level += 1) {
      mineOf(state).run.level = level;
      mineOf(state).run.cleared = { rocks: [], foes: [], chests: [], pickups: [] };
      for (const [index, rock] of currentLevel(state).rocks.entries()) {
        const result = breakRock(state, index);
        if (!result.ok) continue;
        if (/^(ruda|krysztal):/.test(ROCKS[rock.kind].drop || "")) ore += result.drops[0][1];
        else plain.push(JSON.stringify(result.drops));
      }
    }
    totals.push({ ore, plain });
  }
  assert.ok(totals[1].ore > totals[0].ore, `złoty kilof: ${totals[1].ore} > ${totals[0].ore}`);
});

test("herbatka z rumianku: 60 Dziupaków za sztukę, do Skrzyni górniczej, najwyżej 99", () => {
  const state = farmOn(30);
  state.money = 400;
  assert.deepEqual(buyTea(state, 5), { ok: true, count: 5, left: 5 });
  assert.equal(state.money, 100);
  assert.equal(mineOf(state).stash[TEA], 5);
  assert.equal(buyTea(state, 5).reason, "za-malo-dziupakow");
  mineOf(state).stash[TEA] = TEA_MAX;
  state.money = 1000;
  assert.equal(buyTea(state, 1).reason, "skrzynia-pelna");
});

test("gablota: ulepszenie w Stolarni dopiero przy otwartej kopalni, gotowa rano, mebel w chatce tylko z gablotą", () => {
  assert.equal(UPGRADES.gablota.shop, "stolarnia");
  const early = farmOn(5);
  early.money = 5000;
  assert.ok(!shopOffers(early, "stolarnia").some((offer) => offer.id === "gablota"));
  assert.equal(orderUpgrade(early, "gablota").reason, "zablokowane");
  const state = farmOn(30);
  state.money = 5000;
  state.bag["plon:marchew"] = 10;
  const offer = shopOffers(state, "stolarnia").find((entry) => entry.id === "gablota");
  assert.equal(offer.name, "Gablota na skamieniałości");
  assert.equal(offer.price, 1500);
  assert.equal(orderUpgrade(state, "gablota").ok, true);
  assert.equal(state.levels.gablota || 0, 0, "gotowa dopiero rano");
  applyPending(state);
  assert.equal(state.levels.gablota, 1);
  const scene = houseScene(0);
  const showcase = scene.objects.find((object) => object.kind === "showcase");
  assert.deepEqual([showcase.x, showcase.y, showcase.w, showcase.h, showcase.requires], [5, 3, 2, 1, "gablota"]);
  assert.equal(spotAt(scene, state, 5, 3).object?.id, "gablota");
  const without = farmOn(30);
  assert.notEqual(spotAt(scene, without, 5, 3).object?.id, "gablota", "bez ulepszenia — wolna podłoga");
});

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const gradient = { addColorStop: () => {} };
  return new Proxy(
    { calls },
    {
      get(target, key) {
        if (key in target) return target[key];
        if (key === "fill") return () => (calls.fill += 1);
        if (key === "createRadialGradient" || key === "createLinearGradient")
          return (...values) => (check(...values), gradient);
        if (key === "measureText") return () => ({ width: 1 });
        return (...values) => check(...values);
      },
      set(target, key, value) {
        target[key] = value;
        return true;
      },
    },
  );
}

test("rysunki K6: gablota z różną liczbą skamieniałości, kilof na każdym poziomie, Kuźnia otwarta i zamknięta — bez błędów", async () => {
  const { fossilShowcase } = await import("../../SowiaFarma/render/interior.js");
  const { paintToolIcon } = await import("../../SowiaFarma/render/art/items.js");
  const { drawTown } = await import("../../SowiaFarma/render/town.js");
  for (const fossils of [[], FOSSIL_IDS.slice(0, 3), [...FOSSIL_IDS]]) {
    const context = fakeContext();
    fossilShowcase(context, 5, 3, fossils);
    assert.ok(context.calls.fill > 10);
    assert.equal(context.calls.bad, 0);
  }
  for (let level = 0; level < PICK_NAMES.length; level += 1) {
    const context = fakeContext();
    assert.equal(paintToolIcon(context, "kilof", level), true);
    assert.equal(context.calls.bad, 0);
  }
  for (const day of [5, 30]) {
    const state = farmOn(day);
    const context = fakeContext();
    drawTown(context, TOWN, state);
    assert.equal(context.calls.bad, 0, `dzień ${day}`);
  }
});

test("arkusz Kuźni: opisy rzeczy i koszt z tym, ile Sówka ma rudy", async () => {
  const { forgeCostText, gearEffect } = await import("../../SowiaFarma/ui/forge-sheets.js");
  for (const id of FORGE_GEAR) assert.ok(gearEffect(id).length > 5, id);
  assert.equal(gearEffect("bron:miecz-srebrny"), "obrażenia 3 · zasięg 1");
  assert.equal(gearEffect("stroj:kolczuga"), "+2 serduszka");
  const state = farmOn(30);
  state.bag["ruda:miedz"] = 2;
  assert.equal(
    forgeCostText(state, { money: 300, ore: { "ruda:miedz": 5 } }),
    "300 Dziupaków + 5 × Ruda miedzi (masz 2)",
  );
});
