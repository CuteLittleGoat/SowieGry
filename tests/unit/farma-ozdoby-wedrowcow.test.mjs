// Sowia Farma — ozdoby wędrownych kupców, etap P5b-2 (Analiza 9, rozdz. 10.7 i 18.1): katalog (`source: "wedrowiec"`,
// czyj kram, cena w Dziupakach, podpowiedź), Gniazdko pokazuje je bez ceny („nie na sprzedaż”), kram gościa sprzedaje
// swoje, Sroka Gabrysia co wizytę także 2 ozdoby innych gości (ten sam wybór na dwóch telefonach), zakup ustawia ozdobę
// od razu, zapis pamięta, każda ozdoba rysuje się bez błędów i zmienia rysunek (farma, dom, Sowiogród).
import assert from "node:assert/strict";
import { test } from "node:test";
import { DECOR, DECOR_SLOTS, decorSource, rewardHint } from "../../SowiaFarma/data/items.js";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { sceneFor } from "../../SowiaFarma/data/scenes.js";
import { TOWN } from "../../SowiaFarma/data/town.js";
import { STALLS, VISITOR_IDS } from "../../SowiaFarma/data/visitors.js";
import * as ground from "../../SowiaFarma/render/ground.js";
import { drawInterior } from "../../SowiaFarma/render/interior.js";
import { drawTown } from "../../SowiaFarma/render/town.js";
import { buy, clearDecor, setDecor, shopOffers } from "../../SowiaFarma/sim/economy.js";
import { kramBuyDecor, kramDecor, kramOffers, visitorDecor } from "../../SowiaFarma/sim/kram.js";
import { nextVisitOf, visitOn } from "../../SowiaFarma/sim/visitors.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { FRIEND_ICONS, frameIcon } from "../../SowiaFarma/ui/friend-icons.js";

const WANDERER = Object.keys(DECOR).filter((key) => decorSource(key) === "wedrowiec");

/** Farma w pierwszym dniu wizyty gościa `who` (od dnia `from`), z Dziupakami. */
function atVisit(who, seed = "f-ozdoby-wedr", from = 1) {
  const state = loadState(defaultState(seed));
  const visit = nextVisitOf(seed, who, from);
  state.day = visit.from;
  state.money = 10000;
  return { state, visit };
}

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, bad: 0, fills: [] };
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
    fillText: noop,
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

/** Rysunek farmy (podłoże, budynki, obiekty, drzewa, ozdoby), domu i Sowiogrodu. */
function paint(state) {
  const farm = fakeContext();
  ground.drawTerrain(farm, FARM, state, 0, 0, FARM.w - 1, FARM.h - 1);
  for (const building of FARM.buildings) ground.drawBuilding(farm, building, state);
  for (const object of FARM.objects) ground.drawObject(farm, object, { decor: state.decor });
  ground.drawFarmDecor(farm, FARM, state);
  const house = fakeContext();
  drawInterior(house, sceneFor("dom", state), state);
  const town = fakeContext();
  drawTown(town, TOWN, state);
  return { farm: farm.calls, house: house.calls, town: town.calls };
}

test("P5b-2 katalog: 11 ozdób od 5 gości — bez ceny w Gniazdku, cena na kramie, podpowiedź, nowe miejsca", () => {
  assert.equal(WANDERER.length, 11);
  for (const key of WANDERER) {
    const info = DECOR[key];
    assert.ok(VISITOR_IDS.includes(info.visitor), key);
    assert.equal(info.price, null, key);
    assert.ok(info.kram >= 400 && info.kram <= 1200, key);
    assert.ok(DECOR_SLOTS.includes(info.slot), key);
    assert.match(rewardHint(key), /na kramie .+Plac wędrowców/, key);
  }
  for (const who of VISITOR_IDS) assert.ok(visitorDecor(who).length >= 2, who);
  assert.equal(visitorDecor("aurora").length, 3);
  assert.equal(STALLS.gabrysia.decorPick, 2);
  for (const slot of ["wiatrowskaz", "sloiki", "globus"]) {
    assert.ok(DECOR_SLOTS.includes(slot), slot);
    assert.equal(defaultState("x").decor[slot], null, slot);
  }
});

test("P5b-2 Gniazdko: ozdoby wędrowców widać bez ceny i bez „Kup”; po zakupie na kramie — „Ustaw” / „Zdejmij”", () => {
  const state = loadState(defaultState("f-ozdoby-wedr"));
  state.money = 10000;
  state.town.hearts = 100;
  const offers = shopOffers(state, "gniazdko");
  for (const key of WANDERER) {
    const offer = offers.find((entry) => entry.key === key);
    assert.ok(offer, key);
    assert.equal(offer.price, null, key);
    assert.equal(offer.source, "wedrowiec", key);
    assert.equal(offer.owned, false, key);
    assert.equal(buy(state, "gniazdko", key).reason, "nie-na-sprzedaz", key);
  }
  assert.equal(state.money, 10000);
  state.decor.owned.push("lawka:krysztalowa");
  assert.ok(setDecor(state, "lawka:krysztalowa").ok);
  assert.equal(state.decor.lawka, "lawka:krysztalowa");
  assert.ok(clearDecor(state, "globus").ok);
});

test("P5b-2 kram: każdy gość sprzedaje swoje ozdoby, Gabrysia — swoje i 2 innych gości (ten sam wybór w wizycie)", () => {
  const seen = new Set();
  for (const who of VISITOR_IDS) {
    const { state, visit } = atVisit(who);
    assert.equal(visitOn(state.seed, state.day)?.who, who);
    const decor = kramOffers(state).filter((offer) => offer.kind === "decor");
    const keys = decor.map((offer) => offer.key);
    for (const key of visitorDecor(who)) assert.ok(keys.includes(key), `${who}: ${key}`);
    for (const offer of decor) {
      assert.equal(offer.price, DECOR[offer.key].kram);
      assert.equal(offer.owned, false);
      assert.equal(offer.place, DECOR[offer.key].place || "dom");
    }
    // Ozdoby są na końcu listy, za towarem.
    const kinds = kramOffers(state).map((offer) => offer.kind);
    assert.deepEqual(
      kinds.slice(kinds.length - decor.length),
      decor.map(() => "decor"),
    );
    assert.deepEqual(kramDecor(structuredClone(state), visit), keys, `${who}: ten sam wybór`);
    if (who === "gabrysia") {
      const others = keys.filter((key) => DECOR[key].visitor !== "gabrysia");
      assert.equal(others.length, 2);
      assert.equal(new Set(others).size, 2);
      // Drugi dzień wizyty — te same ozdoby.
      state.day += 1;
      assert.deepEqual(
        kramOffers(state)
          .filter((offer) => offer.kind === "decor")
          .map((offer) => offer.key),
        keys,
      );
    }
  }
  // Gabrysia w kolejnych wizytach przywozi różne ozdoby innych gości.
  let from = 1;
  for (let index = 0; index < 12; index += 1) {
    const visit = nextVisitOf("f-ozdoby-wedr", "gabrysia", from);
    if (!visit) break;
    const state = loadState(defaultState("f-ozdoby-wedr"));
    for (const key of kramDecor(state, visit)) if (DECOR[key].visitor !== "gabrysia") seen.add(key);
    from = visit.from + 2;
  }
  assert.ok(seen.size >= 4, `różnych ozdób u Gabrysi: ${seen.size}`);
});

test("P5b-2 zakup ozdoby na kramie: Dziupaki, od razu stoi, „To już masz”, za mało Dziupaków, zapis", () => {
  const { state } = atVisit("wieslaw");
  const spent = state.stats.spent;
  const result = kramBuyDecor(state, "lawka:krysztalowa");
  assert.deepEqual(result, { ok: true, key: "lawka:krysztalowa", price: 900, place: "farma" });
  assert.equal(state.money, 10000 - 900);
  assert.equal(state.stats.spent, spent + 900);
  assert.equal(state.decor.lawka, "lawka:krysztalowa");
  assert.ok(state.decor.owned.includes("lawka:krysztalowa"));
  assert.equal(kramBuyDecor(state, "lawka:krysztalowa").reason, "juz-jest");
  assert.equal(kramOffers(state).find((offer) => offer.key === "lawka:krysztalowa").owned, true, "na kramie — „Masz”");
  // Ozdoba innego gościa (nie na tym kramie) — zablokowane; za mało Dziupaków.
  assert.equal(kramBuyDecor(state, "globus:swiat").reason, "zablokowane");
  state.money = 100;
  assert.equal(kramBuyDecor(state, "lampa:gornicza").reason, "za-malo-dziupakow");
  assert.equal(state.decor.lampa, null);
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(loaded.decor.lawka, "lawka:krysztalowa");
  assert.ok(loaded.decor.owned.includes("lawka:krysztalowa"));
  // Bez gościa w mieście — nic nie kupisz.
  const empty = loadState(defaultState("f-ozdoby-wedr"));
  empty.money = 10000;
  for (let day = 1; day < 60 && visitOn(empty.seed, day); day += 1) empty.day = day + 1;
  if (!visitOn(empty.seed, empty.day)) assert.equal(kramBuyDecor(empty, "lawka:krysztalowa").reason, "zablokowane");
  // Kupiona u Gabrysi ozdoba innego gościa trafia na swoje miejsce.
  const { state: magpie } = atVisit("gabrysia");
  const other = kramOffers(magpie).find((offer) => offer.kind === "decor" && DECOR[offer.key].visitor !== "gabrysia");
  assert.ok(kramBuyDecor(magpie, other.key).ok);
  assert.equal(magpie.decor[DECOR[other.key].slot], other.key);
});

test("P5b-2 każda ozdoba wędrowców rysuje się bez błędów i zmienia rysunek (farma, dom, Sowiogród)", () => {
  const before = paint(loadState(defaultState("f-ozdoby-wedr")));
  for (const key of WANDERER) {
    const state = loadState(defaultState("f-ozdoby-wedr"));
    state.decor.owned.push(key);
    state.decor[DECOR[key].slot] = key;
    const after = paint(state);
    for (const where of ["farm", "house", "town"]) assert.equal(after[where].bad, 0, `${key} ${where}`);
    const where = { farma: "farm", miasto: "town" }[DECOR[key].place] || "house";
    assert.notEqual(after[where].fills.join(), before[where].fills.join(), `${key} nic nie zmienia na rysunku`);
  }
});

test("P5b-2 ikonka obrazka w ramce (ozdoba na kramie): SVG w stylu Sowiego Świata, bez emoji", () => {
  const svg = frameIcon({ big: true });
  assert.match(svg, /^<svg class="farma-icon-svg is-big" viewBox="0 0 40 40"/);
  assert.match(svg, /#3b2f4a/);
  assert.doesNotMatch(svg, /\p{Extended_Pictographic}/u);
  assert.equal(FRIEND_ICONS.frame, frameIcon);
});
