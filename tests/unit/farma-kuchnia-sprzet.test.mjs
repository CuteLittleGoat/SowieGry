// Sowia Farma — Kuchnia, etap KU3 (Analiza 10, rozdz. 4.2 i 5.4): piekarnik z Warsztatu Pójdźki (po Kuchni, gotowy
// rano, staje w Kuchni obok kuchenki, odblokowuje wypieki), miedziane garnki z Kuźni Bogny (od razu, jakość dania
// w górę, zapis) i przepisy w sklepach mieszkańców (każdy sklep z przepisami ma je w ofercie po Kuchni).
import assert from "node:assert/strict";
import { test } from "node:test";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import { RECIPES } from "../../SowiaFarma/data/recipes.js";
import { houseScene } from "../../SowiaFarma/data/scenes.js";
import { UPGRADES } from "../../SowiaFarma/data/upgrades.js";
import { applyPending, orderUpgrade, shopOffers } from "../../SowiaFarma/sim/economy.js";
import { POTS, forgeOffers, forgePots } from "../../SowiaFarma/sim/forge.js";
import { cook, cookBlock, planCook, recipeOffers } from "../../SowiaFarma/sim/kitchen.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { spotAt } from "../../SowiaFarma/world/tilemap.js";

// Farma z domem na poziomie `dom`, pieniędzmi i pustym plecakiem.
function farm({ dom = 2, day = 30, seed = "f-kuchnia-sprzet" } = {}) {
  const state = loadState(defaultState(seed));
  state.day = day;
  state.levels.dom = dom;
  state.money = 20000;
  state.bag = {};
  state.chest = {};
  return state;
}

test("KU3 piekarnik: w Warsztacie po Kuchni (3000 + 10 warzyw), gotowy rano, staje obok kuchenki i odblokowuje wypieki", () => {
  const before = farm({ dom: 1 });
  assert.equal(
    shopOffers(before, "warsztat").some((offer) => offer.id === "piekarnik"),
    false,
  );
  assert.equal(orderUpgrade(before, "piekarnik").reason, "zablokowane");
  const state = farm();
  const offer = shopOffers(state, "warsztat").find((item) => item.id === "piekarnik");
  assert.ok(offer, "piekarnik w ofercie");
  assert.equal(offer.name, "Piekarnik do Kuchni");
  assert.deepEqual([offer.cost.money, offer.cost.anyCategory.warzywo], [3000, 10]);
  assert.equal(UPGRADES.piekarnik.shop, "warsztat");
  // Bez warzyw — nie da się zamówić; z warzywami — płatność od razu, piekarnik rano.
  assert.equal(orderUpgrade(state, "piekarnik").reason, "brak-plonow");
  state.bag["plon:marchew"] = 10;
  state.kitchen.recipes.push("chlebKukurydziany");
  assert.equal(cookBlock(state, "chlebKukurydziany"), "brak-piekarnika");
  assert.equal(orderUpgrade(state, "piekarnik").ok, true);
  assert.equal(state.money, 17000);
  assert.equal(state.bag["plon:marchew"], undefined);
  state.bag["kuchnia:maka"] = 2;
  state.bag["plon:kukurydza"] = 1;
  assert.equal(state.levels.piekarnik, 0, "do rana stary stan");
  applyPending(state);
  assert.equal(state.levels.piekarnik, 1);
  assert.equal(cookBlock(state, "chlebKukurydziany"), null);
  assert.equal(cook(state, "chlebKukurydziany").ok, true);
  assert.equal(state.bag["danie:chlebKukurydziany"], 1);
  // W Kuchni: piekarnik na kafelku (23, 3) — dopiero po zamówieniu.
  const scene = houseScene(2);
  const oven = scene.objects.find((object) => object.kind === "oven");
  assert.deepEqual([oven.x, oven.y, oven.requires], [23, 3, "piekarnik"]);
  assert.equal(spotAt(scene, state, 23, 3).object?.id, "piekarnik");
  assert.notEqual(spotAt(scene, farm(), 23, 3)?.object?.id, "piekarnik", "bez piekarnika — wolna podłoga");
});

test("KU3 miedziane garnki: w Kuźni po Kuchni, od razu, jakość dania w górę, zostają w zapisie", () => {
  assert.equal(forgeOffers(farm({ dom: 1 })).pots, null);
  assert.equal(forgePots(farm({ dom: 1 })).reason, "zablokowane");
  assert.equal(forgePots(farm({ day: 5 })).reason, "kuznia-zamknieta");
  const state = farm();
  let offer = forgeOffers(state).pots;
  assert.deepEqual([offer.cost.money, offer.cost.ore["ruda:miedz"], offer.owned], [2500, 8, false]);
  assert.equal(offer.check.ok, false);
  const missing = forgePots(state);
  assert.equal(missing.reason, "brak-rudy");
  assert.deepEqual(missing.missing, [{ key: "ruda:miedz", need: 8, have: 0 }]);
  // Ruda z plecaka i ze skrzyni w domu.
  state.bag["ruda:miedz"] = 5;
  state.chest["ruda:miedz"] = 5;
  assert.equal(forgePots(state).ok, true);
  assert.equal(state.money, 20000 - POTS.money);
  assert.equal(state.bag["ruda:miedz"], undefined);
  assert.equal(state.chest["ruda:miedz"], 2);
  assert.equal(state.levels.garnki, 1);
  offer = forgeOffers(state).pots;
  assert.equal(offer.owned, true);
  assert.equal(forgePots(state).reason, "juz-jest");
  // Jakość: zupa z marchwi ★ i ★★ (średnia 1,33) — bez garnków ★, z garnkami ★★.
  state.kitchen.recipes.push("zupaJarzynowa");
  state.bag["plon:marchew"] = 2;
  state.bag["plon:marchew:2"] = 1;
  assert.equal(planCook(state, "zupaJarzynowa").quality, 2);
  state.levels.garnki = 0;
  assert.equal(planCook(state, "zupaJarzynowa").quality, 1);
  state.levels.garnki = 1;
  // Zapis: garnki zostają (0 albo 1).
  const saved = loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(saved.levels.garnki, 1);
  assert.equal(loadState({ ...JSON.parse(JSON.stringify(state)), levels: { garnki: 7 } }).levels.garnki, 1);
  assert.equal(loadState(defaultState("nowa")).levels.garnki, 0);
});

test("KU3 przepisy w sklepach: każdy sklep z przepisami ma je w ofercie dopiero po Kuchni", () => {
  const shops = [...new Set(RECIPES.filter((entry) => entry.from.shop).map((entry) => entry.from.shop))].sort();
  assert.deepEqual(shops, ["gniazdko", "kozy", "kuznia", "kwiaciarnia", "stolarnia", "targ"]);
  const rich = farm({ day: 60 });
  rich.town.hearts = 1000;
  const before = farm({ dom: 1, day: 60 });
  before.town.hearts = 1000;
  for (const shop of shops) {
    assert.equal(recipeOffers(before, shop).length, 0, `${shop}: bez Kuchni`);
    const offers = recipeOffers(rich, shop);
    // Dania z Zagrody (Z3) — dopiero, gdy stoi Zagroda; leśne przysmaki (L6) — dopiero z otwartym Lasem.
    assert.equal(
      offers.length,
      RECIPES.filter((entry) => entry.from.shop === shop && !entry.zagroda && !entry.las).length,
      shop,
    );
    for (const offer of offers) assert.equal(offer.known, false);
    rich.levels.zagroda = 1;
    rich.las.open = true;
    assert.equal(recipeOffers(rich, shop).length, RECIPES.filter((entry) => entry.from.shop === shop).length, shop);
    rich.levels.zagroda = 0;
    rich.las.open = false;
  }
});

test("KU3 ikony sprzętu: piekarnik i garnki rysują się bez błędów", async () => {
  const { paintItemIcon } = await import("../../SowiaFarma/render/art/items.js");
  const { paintKitchenGear } = await import("../../SowiaFarma/render/art/dishes.js");
  for (const key of ["sprzet:piekarnik", "sprzet:garnki"]) {
    let bad = 0;
    let fills = 0;
    const context = new Proxy(
      {},
      {
        get(target, name) {
          if (name in target) return target[name];
          if (name === "fill") return () => (fills += 1);
          return (...values) => {
            if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) bad += 1;
          };
        },
        set(target, name, value) {
          target[name] = value;
          return true;
        },
      },
    );
    assert.equal(paintItemIcon(context, itemInfo(key)), true, key);
    assert.ok(fills > 8, key);
    assert.equal(bad, 0, key);
  }
  assert.equal(paintKitchenGear({}, "lodowka"), false);
});
