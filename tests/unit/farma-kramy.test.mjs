// Sowia Farma — kramy wędrownych gości, etap P5b-1 (Analiza 9, rozdz. 10.7): towar z ziarnem wizyty (ten sam na dwóch
// telefonach, w innej wizycie trochę inny), zakupy z limitem na wizytę, miód (nowy przedmiot — prezent i sprzedaż na
// targu), nasiona od Bazylego i Aurory, koncert Fryderyka (raz na wizytę, rośliny rosną szybciej), skup u Gabrysi,
// zapis `kram` z normalizacją.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FRIENDS, GIFT_KINDS, UNIVERSAL } from "../../SowiaFarma/data/friends.js";
import { SPECIALS, itemInfo } from "../../SowiaFarma/data/items.js";
import { plantById } from "../../SowiaFarma/data/plants.js";
import { STALLS, VISITOR_IDS } from "../../SowiaFarma/data/visitors.js";
import { paintItemIcon } from "../../SowiaFarma/render/art/items.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { sellPrice } from "../../SowiaFarma/sim/economy.js";
import { giftable, giveGift, reactionOf } from "../../SowiaFarma/sim/friends.js";
import {
  concert,
  concertTiles,
  kramBuy,
  kramOffers,
  kramSell,
  kramState,
  normalizeKram,
} from "../../SowiaFarma/sim/kram.js";
import { nextVisitOf, visitsBetween } from "../../SowiaFarma/sim/visitors.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { FRIEND_ICONS, noteIcon } from "../../SowiaFarma/ui/friend-icons.js";

const EMOJI = /\p{Extended_Pictographic}/u;

/** Towar kramu bez ozdób (ozdoby wędrowców — P5b-2, osobne testy w farma-ozdoby-wedrowcow). */
const goodsOn = (state) => kramOffers(state).filter((offer) => offer.kind !== "decor");

/** Farma w pierwszym dniu wizyty gościa `who` (od dnia `from`), z Dziupakami. */
function atVisit(who, seed = "f-kramy", from = 1) {
  const state = loadState(defaultState(seed));
  const visit = nextVisitOf(seed, who, from);
  state.day = visit.from;
  state.money = 10000;
  return { state, visit };
}

test("P5b-1 katalog kramów: każdy gość ma kram, towar istnieje w grze, dymki bez emoji; miód — nowy przedmiot", () => {
  assert.deepEqual(Object.keys(STALLS), VISITOR_IDS);
  for (const id of VISITOR_IDS) {
    assert.ok(STALLS[id].greeting, id);
    assert.doesNotMatch(STALLS[id].greeting, EMOJI);
  }
  for (const good of STALLS.wieslaw.goods) {
    assert.notEqual(itemInfo(good.key).name, good.key, good.key);
    assert.ok(good.price > 0 && good.stock > 0);
  }
  for (const id of STALLS.bazyli.seeds) assert.equal(plantById(id).category, "kwiat", id);
  for (const id of STALLS.aurora.plants) assert.equal(plantById(id).place, "szklarnia", id);
  // Etap R6: nasiona roślin niezwykłych i fantazyjnych (wszystkie z `magic` albo kozie / sowie / humbacze).
  assert.equal(STALLS.aurora.magic.length, 12);
  for (const id of STALLS.aurora.magic) assert.ok(plantById(id), id);
  // Miód: specjalny przedmiot (plecak — „Specjalne”), prezent lubiany przez wszystkich, sprzedaż na targu.
  assert.equal(SPECIALS.miod.name, "Słoik miodu");
  assert.equal(itemInfo("miod").name, "Słoik miodu");
  assert.ok(GIFT_KINDS.includes("miod") && giftable("miod"));
  assert.ok(UNIVERSAL.liked.includes("miod"));
  assert.equal(reactionOf("klementyna", "miod"), "liked");
  assert.equal(sellPrice(loadState(defaultState("x")), "miod"), SPECIALS.miod.sell);
  assert.ok(STALLS.bazyli.honey.price > SPECIALS.miod.sell, "na targu taniej niż u Bazylego");
  assert.ok(FRIENDS.bazyli.lines.neutral);
});

test("P5b-1 towar z ziarnem wizyty: ten sam przy ponownym pytaniu, w różnych wizytach — różny; nikogo — pusto", () => {
  const { state, visit } = atVisit("wieslaw");
  const first = goodsOn(state);
  assert.equal(first.length, STALLS.wieslaw.pick);
  assert.deepEqual(goodsOn(structuredClone(state)), first);
  state.day = visit.to;
  assert.deepEqual(goodsOn(state), first, "drugi dzień wizyty — ten sam towar");
  // W 10 wizytach Wiesława towar się zmienia.
  const sets = new Set(
    visitsBetween("f-kramy", 1, 300)
      .filter((item) => item.who === "wieslaw")
      .slice(0, 10)
      .map((item) => {
        state.day = item.from;
        return goodsOn(state)
          .map((offer) => offer.key)
          .join(",");
      }),
  );
  assert.ok(sets.size > 1, "różny towar w różnych wizytach");
  state.day = visit.to + 1;
  if (!visitsBetween("f-kramy", state.day, state.day).length) assert.deepEqual(goodsOn(state), []);
});

test("P5b-1 zakupy: Dziupaki, plecak, limit na wizytę, nowa wizyta — nowy towar; zapis `kram`", () => {
  const { state, visit } = atVisit("bazyli");
  const [honey, ...seeds] = goodsOn(state);
  assert.equal(honey.key, "miod");
  assert.ok(seeds.length >= 1 && seeds.every((offer) => offer.key.startsWith("nasiona:")));
  for (const offer of seeds) assert.equal(offer.price, plantById(offer.key.split(":")[1]).seed);
  const money = state.money;
  const bought = kramBuy(state, "miod", 2);
  assert.deepEqual([bought.ok, bought.count, bought.price], [true, 2, 2 * honey.price]);
  assert.equal(state.money, money - 2 * honey.price);
  assert.equal(state.bag.miod, 2);
  assert.equal(goodsOn(state)[0].left, honey.stock - 2);
  assert.deepEqual(state.kram, { from: visit.from, who: "bazyli", bought: { miod: 2 }, concert: false });
  assert.equal(kramBuy(state, "miod", honey.stock).reason, "wyprzedane");
  kramBuy(state, "miod", honey.stock - 2);
  assert.equal(goodsOn(state)[0].left, 0);
  assert.equal(kramBuy(state, "miod").reason, "wyprzedane");
  // Za mało Dziupaków, rzecz spoza kramu.
  state.money = 0;
  assert.equal(kramBuy(state, seeds[0].key).reason, "za-malo-dziupakow");
  assert.equal(kramBuy(state, "ruda:zloto").reason, "zablokowane");
  // Zapis i wczytanie.
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(loaded.kram, state.kram);
  // Następna wizyta Bazylego — kram od nowa.
  const next = nextVisitOf(state.seed, "bazyli", visit.to + 1);
  state.day = next.from;
  state.money = 10000;
  assert.equal(goodsOn(state)[0].left, honey.stock);
  kramBuy(state, "miod");
  assert.equal(state.kram.from, next.from);
  assert.deepEqual(state.kram.bought, { miod: 1 });
});

test("P5b-1 pełny plecak i normalizacja zapisu `kram`", () => {
  const { state } = atVisit("wieslaw");
  const [offer] = goodsOn(state);
  for (let at = 0; at < 60; at += 1) state.bag[`plon:test${at}`] = 99;
  assert.equal(kramBuy(state, offer.key).reason, "pelny");
  assert.equal(normalizeKram(null), null);
  assert.equal(normalizeKram({ from: "x", who: "bazyli" }), null);
  assert.deepEqual(normalizeKram({ from: 12, who: "bazyli", bought: { miod: "3", zle: -1 }, concert: 1, extra: 7 }), {
    from: 12,
    who: "bazyli",
    bought: { miod: 3 },
    concert: false,
    extra: 7,
  });
  assert.equal(loadState({ ...defaultState("y"), kram: "zepsute" }).kram, null);
  assert.equal(defaultState("z").kram, null);
});

test("P5b-1 Aurora: nasiona szklarni, najpierw tych, których Kozi Sklepik jeszcze nie ma (cena × 1,5); od R6 i jedna torebka roślin niezwykłych", () => {
  const { state } = atVisit("aurora");
  const offers = goodsOn(state);
  assert.equal(offers.length, STALLS.aurora.pick + STALLS.aurora.magicPick);
  const ids = offers.map((offer) => offer.key.split(":")[1]);
  assert.ok(ids.slice(0, STALLS.aurora.pick).every((id) => STALLS.aurora.plants.includes(id)));
  assert.ok(STALLS.aurora.magic.includes(ids.at(-1)));
  for (const offer of offers) {
    const plant = plantById(offer.key.split(":")[1]);
    assert.ok(!state.town.unlocked.includes(plant.id), "jeszcze nie w sklepie");
    assert.equal(offer.price, Math.round((plant.seed * STALLS.aurora.markup) / 5) * 5);
    assert.equal(offer.stock, STALLS.aurora.stock);
  }
  // Gdy wszystko odblokowane — dowolne nasiona szklarni i dowolne niezwykłe.
  state.town.unlocked.push(...STALLS.aurora.plants, ...STALLS.aurora.magic);
  assert.equal(goodsOn(state).length, STALLS.aurora.pick + STALLS.aurora.magicPick);
});

test("P5b-1 koncert Fryderyka: raz na wizytę, rosnące rośliny pola i ogrodu dostają +1 dzień wzrostu", () => {
  const { state } = atVisit("fryderyk");
  const [offer] = goodsOn(state);
  assert.deepEqual([offer.kind, offer.done], ["concert", false]);
  // Nic nie rośnie — koncert nic nie da.
  assert.equal(concert(state).reason, "nic-nie-rosnie");
  // Rzodkiewki na polu (niepodlane i podlane).
  const tiles = state.areas.pole.tiles;
  for (const tile of tiles.slice(0, 3)) Object.assign(tile, { dug: true, plant: "rzodkiewka", age: 1, wet: 1 });
  assert.equal(concertTiles(state).length, 3);
  const money = state.money;
  const result = concert(state);
  assert.deepEqual([result.ok, result.tiles], [true, 3]);
  assert.equal(state.money, money - STALLS.fryderyk.price);
  assert.ok(tiles.slice(0, 3).every((tile) => tile.boost === 1));
  assert.equal(goodsOn(state)[0].done, true);
  assert.equal(concert(state).reason, "juz-dzis");
  // Noc: rośliny z muzyką rosną o 2 dni.
  const { state: night } = advanceDay(state);
  assert.ok(night.areas.pole.tiles.slice(0, 3).every((tile) => tile.age === 3 && !tile.boost));
  // Najwyżej `tiles` grządek.
  for (const tile of tiles) Object.assign(tile, { dug: true, plant: "rzodkiewka", age: 1 });
  assert.equal(concertTiles(state).length, Math.min(STALLS.fryderyk.tiles, tiles.length));
});

test("P5b-1 skup u Gabrysi: kryształy i zamkowe skarby z plecaka drożej niż u Flory i na targu", () => {
  const { state } = atVisit("gabrysia");
  assert.deepEqual(goodsOn(state), []);
  state.bag["krysztal:rozowy"] = 3;
  state.bag["zamek:herb"] = 1;
  state.bag["ruda:miedz"] = 5;
  state.bag["plon:salata"] = 2;
  const offers = goodsOn(state);
  assert.deepEqual(
    offers.map((offer) => offer.key),
    ["krysztal:rozowy", "zamek:herb"],
  );
  for (const offer of offers) {
    assert.equal(offer.kind, "sell");
    assert.ok(offer.price > sellPrice(state, offer.key, "kwiaciarnia") && offer.price > sellPrice(state, offer.key));
  }
  const money = state.money;
  const one = kramSell(state, "krysztal:rozowy", 1);
  assert.deepEqual([one.ok, one.count], [true, 1]);
  assert.equal(state.money, money + offers[0].price);
  const all = kramSell(state, "krysztal:rozowy", 99);
  assert.equal(all.count, 2);
  assert.equal(state.bag["krysztal:rozowy"] || 0, 0);
  assert.equal(kramSell(state, "ruda:miedz").reason, "zablokowane");
  assert.equal(kramSell(state, "krysztal:rozowy").reason, "zablokowane");
});

test("P5b-1 miód w prezencie: lubiany (Ola, Klementyna), ikonka słoika i nutek bez błędów", () => {
  const { state } = atVisit("bazyli");
  kramBuy(state, "miod", 1);
  const result = giveGift(state, "bazyli", "miod");
  assert.ok(result.ok);
  assert.equal(reactionOf("ola", "miod"), "liked");
  const calls = { bad: 0, fill: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const context = new Proxy(
    {},
    {
      get: (_, name) =>
        name === "fill"
          ? () => (calls.fill += 1)
          : ["createLinearGradient", "createRadialGradient"].includes(name)
            ? () => ({ addColorStop: check })
            : name === "measureText"
              ? () => ({ width: 1 })
              : check,
      set: () => true,
    },
  );
  assert.equal(paintItemIcon(context, itemInfo("miod")), true);
  assert.equal(calls.bad, 0);
  assert.ok(calls.fill > 5);
  assert.equal(FRIEND_ICONS.note, noteIcon);
  assert.match(noteIcon(), /stroke="#3b2f4a"/);
  assert.equal(kramState({ seed: "x", day: 1 }), null, "dzień 1 — nikogo");
});
