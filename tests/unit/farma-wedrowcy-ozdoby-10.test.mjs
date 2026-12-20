// Sowia Farma — wyjątkowe ozdoby od wędrownych gości za 10 kwiatków przyjaźni, etap P5c-2 (Analiza 9, rozdz. 10.7):
// Wózek Kreta z kryształami, Złoty ul-domek, Balon podróżniczki, Pozytywka z tańczącą sówką i Błyszczące gniazdo
// sroki. Przychodzą listem rano (tylko z listu, bez ceny), od razu stoją w swoich nowych miejscach, w Gniazdku da się
// je schować, zapis pamięta, każda rysuje się bez błędów i zmienia rysunek farmy albo chatki.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FRIEND_LETTERS } from "../../SowiaFarma/data/dialogues.js";
import {
  FRIENDS,
  PETALS_PER_FLOWER,
  UNIQUE_DECOR,
  UNIQUE_READY,
  UNIQUE_REWARDS,
} from "../../SowiaFarma/data/friends.js";
import { DECOR, DECOR_PLACES, DECOR_SLOTS, decorSource, rewardHint } from "../../SowiaFarma/data/items.js";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { sceneFor } from "../../SowiaFarma/data/scenes.js";
import { VISITOR_IDS } from "../../SowiaFarma/data/visitors.js";
import * as decorArt from "../../SowiaFarma/render/art/decor.js";
import * as ground from "../../SowiaFarma/render/ground.js";
import { drawInterior } from "../../SowiaFarma/render/interior.js";
import { clearDecor, setDecor, shopOffers } from "../../SowiaFarma/sim/economy.js";
import { befriend, friendLetters, hasUnique, rewardsDue } from "../../SowiaFarma/sim/friends.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { perksText } from "../../SowiaFarma/ui/friends.js";
import { friendLetterCards } from "../../SowiaFarma/ui/texts.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const SECRET = /kozi kalafior|kalafior/i;
const SEED = "f-wedr-10";
// Gość → wyjątkowa nagroda → ozdoba (miejsce na mapie).
const GUESTS = Object.freeze({
  wieslaw: ["wieslaw-wozek", "wozek-kreta:krysztaly", "farma"],
  bazyli: ["bazyli-ul", "ul:zloty", "farma"],
  aurora: ["aurora-balon", "balon:aurora", "farma"],
  fryderyk: ["fryderyk-pozytywka", "pozytywka:sowka", "dom"],
  gabrysia: ["gabrysia-gniazdo", "gniazdo:sroki", "farma"],
});

// Wczytany stan Farmy w 30. dniu.
function farm() {
  const state = loadState(defaultState(SEED));
  state.day = 30;
  return state;
}

/** Pełna przyjaźń z gościem i listy rano. → zdarzenie listu za 10 kwiatków. */
function tenFlowers(state, who) {
  befriend(state, who, 10 * PETALS_PER_FLOWER, "test");
  return friendLetters(state).find((event) => event.who === who && event.threshold === 10);
}

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { bad: 0, fills: [] };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  const gradient = { addColorStop: noop };
  const context = {
    calls,
    fill: () => calls.fills.push(String(context.fillStyle)),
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

/** Rysunek farmy (podłoże, budynki, obiekty, drzewa, ozdoby) i domu. */
function paint(state) {
  const farmContext = fakeContext();
  ground.drawTerrain(farmContext, FARM, state, 0, 0, FARM.w - 1, FARM.h - 1);
  for (const building of FARM.buildings) ground.drawBuilding(farmContext, building, state);
  for (const object of FARM.objects) ground.drawObject(farmContext, object, { decor: state.decor });
  for (const [x, y] of FARM.trees) ground.drawTree(farmContext, x, y);
  ground.drawFarmDecor(farmContext, FARM, state);
  const house = fakeContext();
  drawInterior(house, sceneFor("dom", state), state);
  return { farma: farmContext.calls, dom: house.calls };
}

test("P5c-2 dane: 5 wyjątkowych ozdób gości — tylko z listu, bez ceny, nowe miejsca, opis w księdze i list", () => {
  assert.deepEqual(Object.keys(GUESTS), [...VISITOR_IDS]);
  for (const [who, [unique, key, place]] of Object.entries(GUESTS)) {
    assert.equal(FRIENDS[who].rewards[10].unique, unique, who);
    assert.ok(UNIQUE_READY.includes(unique), unique);
    assert.equal(UNIQUE_DECOR[unique], key, unique);
    const info = DECOR[key];
    assert.equal(info.friend, who, key);
    assert.equal(decorSource(key), "przyjazn", key);
    assert.equal(info.price, null, key);
    assert.equal(info.place || "dom", place, key);
    assert.equal(UNIQUE_REWARDS[unique], info.name, `${key}: ta sama nazwa w księdze i w Gniazdku`);
    assert.match(rewardHint(key), /^10 kwiatków przyjaźni ze? /, key);
    // Własne, nowe miejsce — żadna inna ozdoba go nie zajmuje; nowa farma ma tam pusto.
    assert.ok(DECOR_SLOTS.includes(info.slot), key);
    assert.deepEqual(
      Object.keys(DECOR).filter((other) => DECOR[other].slot === info.slot),
      [key],
    );
    assert.equal(defaultState("x").decor[info.slot], null, key);
    const letter = FRIEND_LETTERS[who][10];
    assert.ok(letter?.text?.length > 40 && letter?.gain, who);
    assert.ok(!EMOJI.test(letter.text + letter.gain) && !SECRET.test(letter.text + letter.gain), who);
    assert.ok(letter.gain.startsWith(info.name), `${who}: list mówi, co i gdzie stoi`);
  }
  assert.equal(DECOR["pozytywka:sowka"].cozy, 3, "chatka: +3 Przytulności");
  for (const [, key] of Object.values(GUESTS)) if (DECOR[key].place === "farma") assert.equal(DECOR[key].cozy, 0);
});

test("P5c-2 Gniazdko: ozdoby gości widać od początku — bez ceny, z podpowiedzią; bez listu nie da się ich ustawić", () => {
  const state = farm();
  state.money = 100000;
  state.town.hearts = 100;
  const offers = shopOffers(state, "gniazdko");
  for (const [, key] of Object.values(GUESTS)) {
    const offer = offers.find((entry) => entry.key === key);
    assert.ok(offer, key);
    assert.equal(offer.price, null, key);
    assert.equal(offer.owned, false, key);
    assert.equal(offer.source, "przyjazn", key);
    assert.equal(setDecor(state, key).ok, false, `${key}: bez listu`);
  }
});

test("P5c-2 list za 10 kwiatków: ozdoba w posiadanych i od razu na miejscu, księga, karta listu, raz na grę, zapis", () => {
  for (const [who, [unique, key, place]] of Object.entries(GUESTS)) {
    const state = farm();
    const letter = tenFlowers(state, who);
    assert.ok(letter, who);
    assert.equal(letter.kind, "wyjatkowa");
    assert.equal(letter.unique, unique);
    assert.equal(letter.decor, key);
    assert.ok(state.decor.owned.includes(key), key);
    assert.equal(state.decor[DECOR[key].slot], key, `${key}: stoi od razu`);
    assert.ok(hasUnique(state, unique));
    assert.deepEqual(rewardsDue(state), []);
    const card = friendLetterCards([letter])[0];
    assert.equal(card.gain, FRIEND_LETTERS[who][10].gain);
    assert.match(perksText(state, who), new RegExp(DECOR[key].name));
    assert.ok(DECOR_PLACES[place]);
    // Drugi list nie przychodzi; schowana w Gniazdku zostaje schowana po wczytaniu, ale wciąż jest w posiadanych.
    assert.deepEqual(
      friendLetters(state).filter((event) => event.who === who),
      [],
    );
    assert.ok(clearDecor(state, DECOR[key].slot).ok);
    const again = loadState(JSON.parse(JSON.stringify(state)));
    assert.equal(again.decor[DECOR[key].slot], null);
    assert.ok(again.decor.owned.includes(key));
    assert.ok(setDecor(again, key).ok);
    assert.equal(again.decor[DECOR[key].slot], key);
    // Zapis bez ozdoby na liście posiadanych (np. z innego urządzenia) — wraca przy wczytaniu.
    const lost = JSON.parse(JSON.stringify(state));
    lost.decor.owned = lost.decor.owned.filter((entry) => entry !== key);
    assert.ok(loadState(lost).decor.owned.includes(key), `${key}: wraca`);
  }
});

test("P5c-2 rysunki: każda ozdoba rysuje się bez błędów i zmienia rysunek farmy albo chatki", () => {
  const before = paint(farm());
  for (const [, key, place] of Object.values(GUESTS)) {
    const state = farm();
    state.decor.owned.push(key);
    state.decor[DECOR[key].slot] = key;
    const after = paint(state);
    for (const where of ["farma", "dom"]) assert.equal(after[where].bad, 0, `${key} ${where}`);
    assert.notEqual(after[place].fills.join(), before[place].fills.join(), `${key} nic nie zmienia na rysunku`);
  }
  for (const draw of ["moleCart", "goldenHive", "travelBalloon", "musicBox", "magpieNest"]) {
    const context = fakeContext();
    decorArt[draw](context, 3, 3);
    assert.equal(context.calls.bad, 0, draw);
    assert.ok(context.calls.fills.includes("#3b2f4a") || context.calls.fills.includes("s:#3b2f4a"), draw);
  }
});
