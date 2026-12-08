// Sowia Farma — wyjątkowe nagrody za 10 kwiatków, część 2: ozdoby (Analiza 9, rozdz. 10.4; etap P4b-2b). Złota
// konewka z kwiatkiem od Poli (ozdoba farmy przy studni — od razu stoi), Hamak-chmurka od Oli (miejsce do spania —
// wybiera się przy łóżku) i dzwoneczki pięciu kózek z tablicy zamówień (girlanda pod okapem domu, rośnie z każdym
// dzwoneczkiem). Ozdoby przychodzą listem, są w Gniazdku z podpowiedzią i zostają na zawsze — także po spadku
// przyjaźni (P4c).
import assert from "node:assert/strict";
import { test } from "node:test";
import { RANK_HEARTS } from "../../SowiaFarma/config.js";
import { FRIEND_LETTERS } from "../../SowiaFarma/data/dialogues.js";
import {
  FRIENDS,
  GOAT_BELLS,
  GOAT_IDS,
  PETALS_PER_FLOWER,
  UNIQUE_DECOR,
  UNIQUE_REWARDS,
} from "../../SowiaFarma/data/friends.js";
import { DECOR, DECOR_SLOTS, DECOR_SOURCES, decorSource, rewardHint } from "../../SowiaFarma/data/items.js";
import { FARM } from "../../SowiaFarma/data/maps.js";
import { sceneFor } from "../../SowiaFarma/data/scenes.js";
import * as decorArt from "../../SowiaFarma/render/art/decor.js";
import * as ground from "../../SowiaFarma/render/ground.js";
import { drawInterior } from "../../SowiaFarma/render/interior.js";
import { clearDecor, setDecor, shopOffers } from "../../SowiaFarma/sim/economy.js";
import {
  befriend,
  friendLetters,
  friendsDecay,
  goatBells,
  hasUnique,
  ownedUniques,
} from "../../SowiaFarma/sim/friends.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { perksText, waitingText } from "../../SowiaFarma/ui/friends.js";
import { friendLetterCards } from "../../SowiaFarma/ui/texts.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const SECRET = /kozi kalafior|kalafior/i;
const FULL = 10 * PETALS_PER_FLOWER;

/** Farma z Rangą 3 i pełną przyjaźnią u osób `ids`; listy z rana odebrane. → { state, events } */
function farm(ids = [], { day = 40 } = {}) {
  const state = loadState(defaultState("f-ozdoby-10"));
  state.day = day;
  state.town.hearts = RANK_HEARTS[3];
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

/** Rysunek farmy (teren, budynki, obiekty, ozdoby) i domu na udawanym płótnie. → { farm, inside } — wywołania. */
function paint(state) {
  const farmContext = fakeContext();
  ground.drawTerrain(farmContext, FARM, state, 0, 0, FARM.w - 1, FARM.h - 1);
  for (const building of FARM.buildings) ground.drawBuilding(farmContext, building, state);
  ground.drawFarmDecor(farmContext, FARM, state);
  const inside = fakeContext();
  drawInterior(inside, sceneFor("dom", state), state);
  return { farm: farmContext.calls, inside: inside.calls };
}

test("P4b-2b dane: ozdoby z nagród mają właściciela, źródło „przyjazn”, podpowiedź i list; dzwoneczki — kolory kózek", () => {
  assert.deepEqual(UNIQUE_DECOR, {
    "zlota-konewka": "konewka:zlota",
    "hamak-chmurka": "spanie:hamak-chmurka",
    // P5c-2 — wędrowni goście (farma-wedrowcy-ozdoby-10):
    "wieslaw-wozek": "wozek-kreta:krysztaly",
    "bazyli-ul": "ul:zloty",
    "aurora-balon": "balon:aurora",
    "fryderyk-pozytywka": "pozytywka:sowka",
    "gabrysia-gniazdo": "gniazdo:sroki",
  });
  for (const [unique, key] of Object.entries(UNIQUE_DECOR)) {
    const info = DECOR[key];
    const who = Object.keys(FRIENDS).find((id) => FRIENDS[id].rewards[10].unique === unique);
    assert.equal(info.friend, who, key);
    assert.equal(decorSource(key), "przyjazn", key);
    assert.equal(info.price, null, `${key}: nie do kupienia`);
    assert.ok(DECOR_SLOTS.includes(info.slot), key);
    assert.equal(rewardHint(key), info.hint);
    assert.match(info.hint, /^10 kwiatków przyjaźni ze? /, key);
    assert.equal(UNIQUE_REWARDS[unique], info.name, `${key}: ta sama nazwa w księdze i w Gniazdku`);
  }
  assert.equal(DECOR["konewka:zlota"].place, "farma");
  assert.equal(DECOR["konewka:zlota"].cozy, 0, "ozdoba farmy — bez Przytulności domu, jak inne");
  assert.equal(DECOR["spanie:hamak-chmurka"].cozy, 5, "między Hamakiem (4) a Poduszką-chmurką (6)");
  assert.equal(DECOR_SOURCES.przyjazn.label, "Nagroda za przyjaźń");
  // Dzwoneczek każdej kózki — kolor jej dodatku z Sowiego Butiku; list z kolorem.
  assert.deepEqual(
    GOAT_IDS.map((id) => GOAT_BELLS[FRIENDS[id].rewards[10].unique]),
    ["#f4c542", "#4d9de0", "#9b6ddb", "#ff9d4d", "#3fae6a"],
  );
  for (const id of ["pola", "ola", ...GOAT_IDS]) {
    const letter = FRIEND_LETTERS[id][10];
    assert.ok(letter?.text && letter?.gain, id);
    assert.ok(!EMOJI.test(letter.text + letter.gain) && !SECRET.test(letter.text + letter.gain), id);
  }
  assert.match(FRIEND_LETTERS.magnes[10].gain, /^Dzwoneczek Magnes \(fioletowy\) wisi w girlandzie pod okapem/);
});

test("P4b-2b Gniazdko: ozdoby za przyjaźń widać od początku — bez ceny, z podpowiedzią, bez „Kup”", () => {
  const { state } = farm();
  const offers = shopOffers(state, "gniazdko").filter((offer) => DECOR[offer.key]?.source === "przyjazn");
  assert.deepEqual(offers.map((offer) => offer.key).sort(), [
    "balon:aurora",
    "gniazdo:sroki",
    "konewka:zlota",
    "pozytywka:sowka",
    "spanie:hamak-chmurka",
    "ul:zloty",
    "wozek-kreta:krysztaly",
  ]);
  for (const offer of offers) {
    assert.equal(offer.price, null, offer.key);
    assert.equal(offer.owned, false, offer.key);
    assert.equal(offer.source, "przyjazn", offer.key);
  }
  assert.equal(setDecor(state, "konewka:zlota").ok, false, "bez listu nie da się ustawić");
});

test("P4b-2b list od Poli: złota konewka w posiadanych i od razu przy studni; da się schować, zapis pamięta", () => {
  const { state, events } = farm(["pola"]);
  const letter = events.find((event) => event.who === "pola" && event.threshold === 10);
  assert.equal(letter.kind, "wyjatkowa");
  assert.equal(letter.unique, "zlota-konewka");
  assert.equal(letter.decor, "konewka:zlota");
  assert.ok(state.decor.owned.includes("konewka:zlota"));
  assert.equal(state.decor.konewka, "konewka:zlota");
  assert.ok(hasUnique(state, "zlota-konewka"));
  assert.ok(ownedUniques(state).includes("zlota-konewka"));
  const card = friendLetterCards([letter])[0];
  assert.match(card.text, /złotą konewkę/);
  assert.match(card.gain, /Złota konewka z kwiatkiem stoi przy studni/);
  assert.match(perksText(state, "pola"), /Złota konewka z kwiatkiem/);
  // Schowana w Gniazdku — zostaje schowana także po wczytaniu (powrót dotyczy tylko listy posiadanych).
  assert.equal(clearDecor(state, "konewka").ok, true);
  const again = loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(again.decor.konewka, null);
  assert.ok(again.decor.owned.includes("konewka:zlota"));
  assert.equal(setDecor(again, "konewka:zlota").ok, true);
  // Drugi list nie przychodzi (nagroda odebrana).
  assert.deepEqual(
    friendLetters(again).filter((event) => event.who === "pola"),
    [],
  );
});

test("P4b-2b list od Oli: Hamak-chmurka w posiadanych, łóżko zostaje — wybiera się przy spaniu", () => {
  const { state, events } = farm(["ola"]);
  const letter = events.find((event) => event.who === "ola" && event.threshold === 10);
  assert.equal(letter.decor, "spanie:hamak-chmurka");
  assert.ok(state.decor.owned.includes("spanie:hamak-chmurka"));
  assert.equal(state.decor.spanie, "spanie:lozko", "miejsca do spania list nie zmienia");
  assert.equal(setDecor(state, "spanie:hamak-chmurka").ok, true);
  assert.equal(loadState(JSON.parse(JSON.stringify(state))).decor.spanie, "spanie:hamak-chmurka");
});

test("P4b-2b dzwoneczki kózek: po kolei z katalogu, z kolorem; girlanda rośnie i zostaje po spadku przyjaźni", () => {
  assert.deepEqual(goatBells(farm().state), []);
  const { state, events } = farm(["turbo", "sprezynka"]);
  assert.deepEqual(
    events.filter((event) => event.threshold === 10).map((event) => event.unique),
    ["dzwoneczek-sprezynka", "dzwoneczek-turbo"],
  );
  assert.deepEqual(goatBells(state), [
    { id: "dzwoneczek-sprezynka", who: "sprezynka", color: "#f4c542" },
    { id: "dzwoneczek-turbo", who: "turbo", color: "#ff9d4d" },
  ]);
  // Spadek przyjaźni (P4c): dzwoneczek i ozdoby to rzeczy — zostają, nie „czekają”.
  befriend(state, "pola", FULL);
  friendLetters(state);
  for (const id of ["turbo", "sprezynka", "pola"]) state.friends[id].lastGift = 1;
  state.day = 200;
  for (let day = 0; day < 15; day += 1) friendsDecay(state);
  assert.ok(state.friends.turbo.petals < FULL);
  assert.equal(goatBells(state).length, 2);
  assert.equal(state.decor.konewka, "konewka:zlota");
  assert.doesNotMatch(waitingText(state, "turbo"), /Dzwoneczek/);
  assert.match(perksText(state, "turbo"), /Dzwoneczek Turbo/);
});

test("P4b-2b zapis: ozdoba z odebranej nagrody, która zginęła z posiadanych, wraca przy wczytaniu", () => {
  const { state } = farm(["pola", "ola"]);
  const lost = JSON.parse(JSON.stringify(state));
  lost.decor.owned = ["spanie:lozko"];
  lost.decor.konewka = "konewka:zlota";
  const again = loadState(lost);
  assert.ok(again.decor.owned.includes("konewka:zlota"));
  assert.ok(again.decor.owned.includes("spanie:hamak-chmurka"));
  // Slot czytany przed powrotem: konewka „nieposiadana” w chwili sprawdzania — schowana (gracz ustawi ją w Gniazdku).
  assert.ok([null, "konewka:zlota"].includes(again.decor.konewka));
  // Bez nagrody — nic nie wraca.
  const plain = loadState(defaultState("f-ozdoby-10-bez"));
  assert.ok(!plain.decor.owned.includes("konewka:zlota"));
});

test("P4b-2b rysunki: konewka przy studni, Hamak-chmurka w chatce, girlanda dzwoneczków — bez błędów i widać zmianę", () => {
  const { state } = farm();
  const before = paint(state);
  befriend(state, "pola", FULL);
  befriend(state, "ola", FULL);
  for (const id of GOAT_IDS) befriend(state, id, FULL);
  friendLetters(state);
  setDecor(state, "spanie:hamak-chmurka");
  const after = paint(state);
  for (const calls of [before.farm, before.inside, after.farm, after.inside]) assert.equal(calls.bad, 0);
  assert.ok(after.farm.fill > before.farm.fill, "konewka i dzwoneczki dorysowane na farmie");
  for (const color of Object.values(GOAT_BELLS)) assert.ok(after.farm.fills.includes(color), color);
  assert.ok(!before.farm.fills.includes("#9b6ddb"), "bez dzwoneczków fioletowego nie ma");
  assert.notDeepEqual(after.inside.fills, before.inside.fills, "inne miejsce do spania");
  assert.ok(after.inside.fills.includes("#f3efff"), "chmurka hamaka");
  // Pojedyncze rysunki — także poza sceną (atlas grafik).
  for (const draw of [
    (context) => decorArt.goldenCan(context, 1, 1),
    (context) => decorArt.goatBell(context, 1, 1, "#4d9de0"),
    (context) => decorArt.bellGarland(context, 2, 1, []),
    (context) => decorArt.cloudHammock(context, 0, 0),
  ]) {
    const context = fakeContext();
    draw(context);
    assert.equal(context.calls.bad, 0);
  }
});
