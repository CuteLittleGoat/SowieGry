// Sowia Farma — wyjątkowe nagrody za 10 kwiatków, część 3: rośliny (Analiza 9, rozdz. 10.4; etap P4b-2c). Henio —
// pocztówka z rejsu po zatoce i 3 nasiona Kokosowej palemki (palmiarnia), Flora — sadzonka Kryształowego kwiatu
// (doniczka w domu; co 6 dni kwiat, czasem Różowy kryształ). Rośliny tylko z listów: nigdy w sklepach, zamówieniach,
// prośbach ani w hicie dnia. Od P4b-2c wszystkie wyjątkowe nagrody są w grze.
import assert from "node:assert/strict";
import { test } from "node:test";
import { RANK_HEARTS } from "../../SowiaFarma/config.js";
import { FRIEND_LETTERS } from "../../SowiaFarma/data/dialogues.js";
import {
  FRIENDS,
  FRIEND_IDS,
  PETALS_PER_FLOWER,
  UNIQUE_PLANTS,
  UNIQUE_READY,
  UNIQUE_REWARDS,
} from "../../SowiaFarma/data/friends.js";
import { PLANTS, plantById, validatePlants } from "../../SowiaFarma/data/plants.js";
import { paintPlant } from "../../SowiaFarma/render/crops.js";
import { harvest, sow } from "../../SowiaFarma/sim/actions.js";
import { syncAreas, tilesOf } from "../../SowiaFarma/sim/areas.js";
import { makeOrder, pickHit, refreshUnlocks, sellPrice, shopOffers, unlockMet } from "../../SowiaFarma/sim/economy.js";
import { befriend, friendLetters, requestOptions, rewardsDue } from "../../SowiaFarma/sim/friends.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { perksText } from "../../SowiaFarma/ui/friends.js";
import { friendLetterCards } from "../../SowiaFarma/ui/texts.js";
import { createRng } from "../../shared/engine/rng.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const SECRET = /kozi kalafior|kalafior/i;
const FULL = 10 * PETALS_PER_FLOWER;
const FRIEND_PLANTS = ["kokosowaPalemka", "krysztalowyKwiat"];

/** Farma z Rangą 5, rozbudowaną szklarnią z palmiarnią i pełną przyjaźnią u osób `ids`; listy z rana odebrane. */
function farm(ids = [], { day = 40 } = {}) {
  const state = loadState(defaultState("f-rosliny-10"));
  state.day = day;
  state.town.hearts = RANK_HEARTS[5];
  Object.assign(state.levels, { szklarnia: 3, palmiarnia: 1, akwarium: 1 });
  syncAreas(state);
  refreshUnlocks(state);
  for (const id of ids) befriend(state, id, FULL);
  const events = friendLetters(state);
  return { state: loadState(state), events };
}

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

test("P4b-2c dane: wszystkie wyjątkowe nagrody w grze; rośliny od przyjaciół w katalogu, z listem i nazwą", () => {
  // Każda wyjątkowa nagroda z katalogu przyjaciół przychodzi listem.
  for (const id of FRIEND_IDS) assert.ok(UNIQUE_READY.includes(FRIENDS[id].rewards[10].unique), id);
  assert.deepEqual(UNIQUE_PLANTS, {
    rejs: { "nasiona:kokosowaPalemka": 3 },
    "krysztalowy-kwiat": { "sadzonka:krysztalowyKwiat": 1 },
  });
  assert.equal(UNIQUE_REWARDS.rejs, "Rejs po zatoce i Kokosowa palemka");
  assert.equal(UNIQUE_REWARDS["krysztalowy-kwiat"], "Kryształowy kwiat w doniczce");
  assert.deepEqual(validatePlants(), []);
  const palm = plantById("kokosowaPalemka");
  assert.equal(palm.place, "palma");
  assert.equal(palm.regrow, 6);
  assert.equal(palm.yield, 3);
  assert.ok(palm.sell * palm.yield > plantById("bananowiec").sell * plantById("bananowiec").yield, "lepsza niż banan");
  const flower = plantById("krysztalowyKwiat");
  assert.equal(flower.place, "dom");
  assert.equal(flower.product, "kwiat");
  assert.equal(flower.regrow, 6);
  const homeFlowers = PLANTS.filter((entry) => entry.place === "dom" && entry.product === "kwiat");
  assert.equal(Math.max(...homeFlowers.map((entry) => entry.sell)), flower.sell, "najdroższy kwiat domowy");
  for (const id of ["henio", "flora"]) {
    const letter = FRIEND_LETTERS[id][10];
    assert.ok(letter?.text && letter?.gain, id);
    assert.ok(!EMOJI.test(letter.text + letter.gain) && !SECRET.test(letter.text + letter.gain), id);
  }
  assert.equal(FRIEND_LETTERS.henio[10].postcard, true);
});

test("P4b-2c rośliny tylko z listów: nie odblokowują się, nie ma ich w sklepach, zamówieniach, prośbach ani w hicie", () => {
  const { state } = farm(["henio", "flora"]);
  for (const id of FRIEND_PLANTS) {
    assert.equal(unlockMet(state, plantById(id)), false, id);
    assert.ok(!state.town.unlocked.includes(id), id);
  }
  const offers = ["kozy", "kwiaciarnia"].flatMap((shop) => shopOffers(state, shop)).map((offer) => offer.plant);
  for (const id of FRIEND_PLANTS) assert.ok(!offers.includes(id), id);
  for (let day = 40; day < 120; day += 1) {
    state.day = day;
    const rng = createRng(`test:${day}`);
    const order = makeOrder(state, rng);
    assert.ok(!FRIEND_PLANTS.some((id) => order?.item?.includes(id)), `zamówienie dnia ${day}`);
    assert.ok(!FRIEND_PLANTS.includes(pickHit(state)), `hit dnia ${day}`);
  }
  for (const who of FRIEND_IDS)
    for (const key of requestOptions(state, who)) assert.ok(!FRIEND_PLANTS.some((id) => key.includes(id)), who);
});

test("P4b-2c list od Henia: pocztówka z rejsu i 3 nasiona do plecaka (pełny — do skrzyni); palemka rośnie w palmiarni", () => {
  const { state, events } = farm(["henio"]);
  const letter = events.find((event) => event.who === "henio" && event.threshold === 10);
  assert.equal(letter.unique, "rejs");
  assert.deepEqual(letter.items, { "nasiona:kokosowaPalemka": 3 });
  assert.equal(letter.where, "plecak");
  assert.equal(state.bag["nasiona:kokosowaPalemka"], 3);
  const [card] = friendLetterCards([letter]);
  assert.equal(card.title, "Pocztówka od Henia — Wysepka Humbaków");
  assert.equal(card.postcard, true);
  assert.match(card.text, /rejsu po zatoce/);
  assert.match(card.gift, /^W kopercie: 3 × .*Kokosowa palemka/);
  assert.match(card.gain, /palmiarni/);
  assert.match(perksText(state, "henio"), /Rejs po zatoce i Kokosowa palemka/);
  assert.deepEqual(rewardsDue(state), []);
  // Palemka — tylko w palmiarni; 3 kokosy co 6 dni.
  assert.equal(sow(state, "szklarnia", 0, "kokosowaPalemka").ok, false);
  assert.equal(sow(state, "palmiarnia", 0, "kokosowaPalemka").ok, true);
  const tile = tilesOf(state.areas.palmiarnia)[0];
  tile.age = plantById("kokosowaPalemka").days;
  const done = harvest(state, "palmiarnia", 0);
  assert.equal(done.ok, true);
  assert.equal(done.count % 3, 0);
  assert.equal(tile.age, plantById("kokosowaPalemka").days - 6, "odrasta za 6 dni");
  assert.ok(sellPrice(state, "plon:kokosowaPalemka", "targ") > 0);
  // Pełny plecak — nasiona do skrzyni w domu.
  const full = loadState(defaultState("f-rosliny-10-pelny"));
  full.day = 40;
  full.town.hearts = RANK_HEARTS[3];
  for (let slot = 0; slot < 40; slot += 1) full.bag[`plon:test${slot}`] = 99;
  befriend(full, "henio", FULL);
  const late = friendLetters(full).find((event) => event.threshold === 10);
  assert.equal(late.where, "skrzynia");
  assert.equal(full.chest["nasiona:kokosowaPalemka"], 3);
});

test("P4b-2c list od Flory: sadzonka Kryształowego kwiatu; w doniczce co 6 dni kwiat, czasem Różowy kryształ", () => {
  const { state, events } = farm(["flora"]);
  const letter = events.find((event) => event.who === "flora" && event.threshold === 10);
  assert.equal(letter.unique, "krysztalowy-kwiat");
  assert.equal(state.bag["sadzonka:krysztalowyKwiat"], 1);
  const [card] = friendLetterCards([letter]);
  assert.equal(card.title, "List od Flory");
  assert.equal(card.postcard, false);
  assert.match(card.gain, /Różowy kryształ/);
  // Doniczka 1 (w doniczce 0 na starcie stoi Monstera).
  assert.equal(sow(state, "dom", 1, "krysztalowyKwiat").ok, true);
  const tile = tilesOf(state.areas.dom)[1];
  // Wiele zbiorów (różne dni): kwiat zawsze, Różowy kryształ mniej więcej co czwarty raz — do plecaka.
  let crystals = 0;
  const rounds = 200;
  for (let round = 0; round < rounds; round += 1) {
    state.day = 40 + round;
    tile.age = plantById("krysztalowyKwiat").days;
    const before = state.bag["krysztal:rozowy"] || 0;
    const result = harvest(state, "dom", 1);
    assert.equal(result.ok, true);
    assert.equal(result.key.split(":")[1], "krysztalowyKwiat");
    if (result.bonus) {
      assert.equal(result.bonus, "krysztal:rozowy");
      assert.equal(state.bag["krysztal:rozowy"], before + 1);
      crystals += 1;
    }
    for (const key of Object.keys(state.bag)) if (key.startsWith("plon:")) delete state.bag[key];
  }
  assert.ok(crystals > rounds * 0.15 && crystals < rounds * 0.35, `kryształy: ${crystals}`);
  // Zbiór do skrzyni (kózka-pomocnica) — kryształ też do skrzyni; inne rośliny — bez dodatku.
  state.day = 400;
  let chestBonus = null;
  for (let day = 400; day < 440 && !chestBonus; day += 1) {
    state.day = day;
    tile.age = plantById("krysztalowyKwiat").days;
    const result = harvest(state, "dom", 1, { into: "skrzynia" });
    if (result.bonus) chestBonus = result;
  }
  assert.ok(chestBonus);
  assert.ok(state.chest["krysztal:rozowy"] >= 1);
  // Kwiaciarnia płaci za kwiat więcej niż port.
  assert.ok(
    sellPrice(state, "plon:krysztalowyKwiat", "kwiaciarnia") > sellPrice(state, "plon:krysztalowyKwiat", "targ"),
  );
  assert.equal(sow(state, "dom", 2, "monstera").ok, false, "bez sadzonki");
});

test("P4b-2c rysunki: palemka i Kryształowy kwiat na każdym etapie — bez błędów, coraz więcej rysunku", () => {
  for (const id of FRIEND_PLANTS) {
    let last = -1;
    for (const stage of [0, 1, 2, 3, 4]) {
      const context = fakeContext();
      paintPlant(context, {}, plantById(id), stage, 50, 100, 64, 1);
      assert.equal(context.calls.bad, 0, `${id} ${stage}`);
      assert.ok(context.calls.fills.length >= last, `${id}: etap ${stage}`);
      last = context.calls.fills.length;
    }
  }
  const palm = fakeContext();
  paintPlant(palm, {}, plantById("kokosowaPalemka"), 4, 50, 100, 64, 1);
  assert.ok(palm.calls.fills.includes("#8a5a3b"), "kokosy");
  const flower = fakeContext();
  paintPlant(flower, {}, plantById("krysztalowyKwiat"), 4, 50, 100, 64, 1);
  for (const color of ["#d6efff", "#ffd6ec", "#e6dcff", "#d8fff0", "#fff3c4"])
    assert.ok(flower.calls.fills.includes(color), color);
});
