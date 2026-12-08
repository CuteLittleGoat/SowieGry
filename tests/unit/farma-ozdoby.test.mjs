// Sowia Farma — ozdoby z Przytulnego Gniazdka, etap F12 (uwaga właściciela z 2026-12-03: „Dodaj więcej elementów
// customizacyjnych na farmie, szklarni i w mieście.”): katalog (slot, miejsce, cena, identyfikatory ASCII), Gniazdko
// w grupach, zakup ustawia ozdobę, „Zdejmij” chowa (łóżka nie), zapis pamięta, każda ozdoba rysuje się na farmie,
// w szklarni i w Sowiogrodzie bez błędów — i rysunek się zmienia.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DECOR,
  DECOR_BUTIK,
  DECOR_PLACES,
  DECOR_REWARDS,
  DECOR_SLOTS,
  decorSource,
  rewardHint,
} from "../../SowiaFarma/data/items.js";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { sceneFor } from "../../SowiaFarma/data/scenes.js";
import { TOWN } from "../../SowiaFarma/data/town.js";
import * as ground from "../../SowiaFarma/render/ground.js";
import { drawInterior } from "../../SowiaFarma/render/interior.js";
import { drawTown } from "../../SowiaFarma/render/town.js";
import {
  awardDecor,
  awardDepthDecor,
  buy,
  claimButikDecor,
  clearDecor,
  setDecor,
  shopOffers,
} from "../../SowiaFarma/sim/economy.js";
import { descend, mineOf, startRun } from "../../SowiaFarma/sim/mine.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";

function fakeContext() {
  const calls = { fill: 0, bad: 0, fills: [], text: [] };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  const gradient = { addColorStop: noop };
  const context = {
    calls,
    fill: () => {
      calls.fill += 1;
      calls.fills.push(String(context.fillStyle));
    },
    stroke: () => calls.fills.push(`s:${context.strokeStyle}`),
    fillRect: (...values) => {
      check(...values);
      calls.fills.push(String(context.fillStyle));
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

const NEW_PLACES = ["farma", "szklarnia", "miasto"];

function paint(state) {
  const farm = fakeContext();
  ground.drawTerrain(farm, FARM, state, 0, 0, FARM.w - 1, FARM.h - 1);
  for (const building of FARM.buildings) ground.drawBuilding(farm, building, state);
  for (const object of FARM.objects) ground.drawObject(farm, object, { decor: state.decor });
  ground.drawFarmDecor(farm, FARM, state);
  const inside = fakeContext();
  drawInterior(inside, sceneFor("szklarnia", state), state);
  drawInterior(inside, sceneFor("dom", state), state);
  const town = fakeContext();
  drawTown(town, TOWN, state);
  return { farm: farm.calls, inside: inside.calls, town: town.calls };
}

test("katalog ozdób F12: każda ma slot z listy, miejsce, cenę i identyfikator bez polskich znaków", () => {
  const added = Object.entries(DECOR).filter(([, info]) => NEW_PLACES.includes(info.place) && info.slot !== "dach");
  assert.ok(added.length >= 28, `ozdób: ${added.length}`);
  for (const [key, info] of Object.entries(DECOR)) {
    assert.ok(DECOR_SLOTS.includes(info.slot), key);
    assert.ok(/^[a-z0-9:-]+$/.test(key), key);
    assert.ok(!info.place || DECOR_PLACES[info.place], key);
  }
  for (const place of NEW_PLACES)
    assert.ok(
      Object.values(DECOR).some((info) => info.place === place),
      place,
    );
  const state = defaultState("f-ozdoby");
  for (const slot of DECOR_SLOTS) assert.equal(state.decor[slot], slot === "spanie" ? "spanie:lozko" : null, slot);
});

test("Gniazdko: wszystkie ozdoby widać, zakup za Dziupaki ustawia, „Zdejmij” chowa (łóżka nie), zapis pamięta", () => {
  const state = defaultState("f-ozdoby2");
  state.money = 100000;
  state.town.hearts = 100;
  const offers = shopOffers(state, "gniazdko").filter((offer) => offer.kind === "decor");
  for (const [key, info] of Object.entries(DECOR))
    if (key !== "spanie:lozko")
      assert.ok(
        offers.some((offer) => offer.key === key),
        key,
      );
  // Grupy po kolei: dom, farma, szklarnia, Sowiogród (nagłówki w Gniazdku się nie powtarzają).
  const order = offers.map((offer) => Object.keys(DECOR_PLACES).indexOf(DECOR[offer.key].place || "dom"));
  assert.deepEqual(
    order,
    [...order].sort((a, b) => a - b),
  );
  for (const key of ["lawka:drewniana", "rama:rozowa", "donice:niebieskie", "choragiewki-miasto:kolorowe"]) {
    if (decorSource(key) !== "dziupaki") continue;
    assert.ok(buy(state, "gniazdko", key).ok, key);
    assert.equal(state.decor[DECOR[key].slot], key);
  }
  assert.equal(buy(state, "gniazdko", "plac:fontanna").reason, "nie-na-sprzedaz");
  state.decor.owned.push("plac:posag");
  assert.ok(setDecor(state, "plac:posag").ok);
  assert.equal(state.decor.plac, "plac:posag");
  assert.ok(clearDecor(state, "rama").ok);
  assert.equal(state.decor.rama, null);
  assert.equal(clearDecor(state, "spanie").ok, false);
  assert.equal(clearDecor(state, "nic").ok, false);
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(loaded.decor.plac, "plac:posag");
  assert.equal(loaded.decor.donice, "donice:niebieskie");
  assert.ok(loaded.decor.owned.includes("rama:rozowa"));
  // Ozdoba, której nie kupiono, nie wchodzi z zapisu.
  const cheat = loadState({
    ...JSON.parse(JSON.stringify(state)),
    decor: { ...state.decor, lampki: "lampki:szklarnia" },
  });
  assert.equal(cheat.decor.lampki, null);
});

test("każda ozdoba rysuje się na farmie, w szklarni i w Sowiogrodzie bez błędów i zmienia rysunek", () => {
  const plain = defaultState("f-ozdoby3");
  plain.levels.szklarnia = 1;
  const before = paint(plain);
  for (const [key, info] of Object.entries(DECOR)) {
    if (
      !NEW_PLACES.includes(info.place) ||
      ![
        "plot",
        "skrzynka",
        "lawka",
        "karmnik",
        "plac",
        "hustawka",
        "girlanda",
        "rabatka",
        "wycieraczka",
        "choragiewki",
        "rama",
        "lampki",
        "podloga",
        "tabliczka",
        "zegar",
        "donice",
        "choragiewki-miasto",
        "lawka-port",
        "latarnie",
      ].includes(info.slot)
    )
      continue;
    const state = defaultState("f-ozdoby3");
    state.levels.szklarnia = 1;
    state.decor.owned.push(key);
    state.decor[info.slot] = key;
    const after = paint(state);
    for (const where of ["farm", "inside", "town"]) assert.equal(after[where].bad, 0, `${key} ${where}`);
    const changed = ["farm", "inside", "town"].some(
      (where) => after[where].fill !== before[where].fill || after[where].fills.join() !== before[where].fills.join(),
    );
    assert.ok(changed, `${key} nic nie zmienia na rysunku`);
  }
  const signed = defaultState("f-ozdoby4");
  signed.levels.szklarnia = 1;
  signed.decor.owned.push("tabliczka:szklarnia");
  signed.decor.tabliczka = "tabliczka:szklarnia";
  assert.ok(paint(signed).farm.text.includes("Szklarnia Sówki"));
});

test("F13 — balans ozdób: część za Dziupaki, część z wypraw, część z Sowiego Butiku; Przytulność bez przewagi", () => {
  const count = { dziupaki: 0, walka: 0, wypluffki: 0, wedrowiec: 0 };
  for (const key of Object.keys(DECOR)) count[decorSource(key)] += 1;
  assert.ok(count.dziupaki >= 30, `za Dziupaki: ${count.dziupaki}`);
  assert.ok(count.walka >= 8, `z wypraw: ${count.walka}`);
  assert.ok(count.wypluffki >= 8, `z Butiku: ${count.wypluffki}`);
  assert.ok(count.wedrowiec >= 10, `od wędrowców: ${count.wedrowiec}`);
  // Każda nagroda z wypraw jest dokładnie raz na liście nagród i ma podpowiedź; ozdoby spoza Dziupaków nie mają ceny.
  const rewards = Object.values(DECOR_REWARDS).flat();
  assert.equal(new Set(rewards).size, rewards.length);
  for (const [key, info] of Object.entries(DECOR)) {
    if (decorSource(key) === "dziupaki") continue;
    assert.equal(info.price, null, key);
    if (info.source === "walka") {
      assert.ok(rewards.includes(key), key);
      assert.ok(DECOR_REWARDS[info.reward.from].includes(key), key);
      assert.ok(rewardHint(key).length > 5, key);
    }
    if (info.source === "wypluffki") assert.equal(DECOR_BUTIK[info.butik], key);
    // Przytulność: nie więcej niż najlepsza ozdoba za Dziupaki w tym miejscu (+1 dla nagród z wypraw); ozdoby
    // wędrowców w nowych miejscach chatki (słoiki, globus — bez ozdób za Dziupaki) — najwyżej 2, a wyjątkowa nagroda
    // za przyjaźń w nowym miejscu chatki (pozytywka, P5c-2) — najwyżej 3.
    const cheap = Object.entries(DECOR).filter(
      ([other, entry]) => entry.slot === info.slot && decorSource(other) === "dziupaki",
    );
    const best = Math.max(0, ...cheap.map(([, entry]) => entry.cozy));
    const fresh = !cheap.length && !info.place;
    const limit = fresh && info.source === "wedrowiec" ? 2 : fresh && info.source === "przyjazn" ? 3 : best;
    assert.ok(info.cozy <= limit + (info.source === "walka" ? 1 : 0), key);
  }
  for (const key of rewards) assert.equal(DECOR[key].source, "walka", key);
});

test("F13 — nagrody z wypraw po kolei, rekord głębokości, ozdoby z Butiku; w Gniazdku bez „Kup”, potem „Ustaw”", () => {
  const state = defaultState("f-ozdoby-f13");
  state.money = 100000;
  state.town.hearts = 100;
  const offer = (key) => shopOffers(state, "gniazdko").find((entry) => entry.key === key);
  assert.equal(offer("latarenki:cmy").price, null);
  assert.equal(offer("latarenki:cmy").source, "walka");
  assert.equal(buy(state, "gniazdko", "latarenki:cmy").reason, "nie-na-sprzedaz");
  assert.equal(buy(state, "gniazdko", "plot:teczowy").reason, "nie-na-sprzedaz");
  assert.equal(state.money, 100000);
  assert.deepEqual(
    [awardDecor(state, "boss"), awardDecor(state, "boss"), awardDecor(state, "boss"), awardDecor(state, "boss")],
    ["latarenki:cmy", "dywan:ksiezycowy", "plac:posag", null],
  );
  assert.equal(offer("latarenki:cmy").owned, true);
  assert.ok(setDecor(state, "latarenki:cmy").ok);
  assert.equal(buy(state, "gniazdko", "latarenki:cmy").reason, "juz-jest");
  // Rekord głębokości: 9 — nic, 25 — oba (także po przeskoczeniu poziomu).
  assert.deepEqual(awardDepthDecor(state, 9), []);
  assert.deepEqual(awardDepthDecor(state, 25), ["plot:krysztalowy", "donice:krysztaly"]);
  assert.deepEqual(awardDepthDecor(state, 25), []);
  // Sowi Butik: rzeczy z dziennika zakupów; powtórny odbiór niczego nie dubluje, obce identyfikatory pomijane.
  assert.deepEqual(claimButikDecor(state, ["farma:dom-grzybek", "skorka:czekoladowa", "farma:konewka-humbak"]), [
    "dach:grzybek",
  ]);
  assert.deepEqual(claimButikDecor(state, ["farma:dom-grzybek"]), []);
  assert.equal(state.decor.owned.filter((key) => key === "dach:grzybek").length, 1);
  // Zapis pamięta nagrody.
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.ok(loaded.decor.owned.includes("donice:krysztaly"));
  assert.equal(loaded.decor.latarenki, "latarenki:cmy");
  // Zejście na 10. poziom w wyprawie daje Kryształowy płotek od razu (także gdy rekord był już wcześniej).
  const diver = defaultState("f-ozdoby-f13b");
  diver.day = 30;
  assert.ok(startRun(diver, "wojowniczka").ok);
  mineOf(diver).run.level = 9;
  assert.deepEqual(descend(diver).decor, ["plot:krysztalowy"]);
  assert.ok(diver.decor.owned.includes("plot:krysztalowy"));
});

test("F13 — ozdoby domu z wypraw i z Butiku rysują się w chatce bez błędów i zmieniają rysunek", () => {
  const room = (state) => {
    const context = fakeContext();
    drawInterior(context, sceneFor("dom", state), state);
    return context.calls;
  };
  const before = room(defaultState("f-ozdoby5"));
  for (const key of [
    "spanie:galaz-zlota",
    "tapeta:krysztalki",
    "tapeta:galaktyka",
    "dywan:ksiezycowy",
    "dywan:teczowy",
    "lampa:krysztal",
  ]) {
    const state = defaultState("f-ozdoby5");
    state.decor.owned.push(key);
    state.decor[DECOR[key].slot] = key;
    const after = room(state);
    assert.equal(after.bad, 0, key);
    assert.notEqual(after.fills.join(), before.fills.join(), key);
  }
  // Dach-grzybek: bez dachówek, z białymi kropkami.
  const roof = defaultState("f-ozdoby6");
  roof.decor.owned.push("dach:grzybek");
  roof.decor.dach = "dach:grzybek";
  const farm = fakeContext();
  for (const building of FARM.buildings) ground.drawBuilding(farm, building, roof);
  assert.ok(farm.calls.fills.includes("#fffaf2"));
  assert.equal(farm.calls.bad, 0);
});
