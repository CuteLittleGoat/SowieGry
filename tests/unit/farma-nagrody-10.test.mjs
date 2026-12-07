// Sowia Farma — wyjątkowe nagrody za 10 kwiatków, część 1 (Analiza 9, rozdz. 10.4; etap P4b-2): list za 10 kwiatków
// od Klementyny (kózka-pomocnica), Bartka (Wózek dostawczy) i Bogny (amulet „Kowadełko”); pozostałe wyjątkowe nagrody
// czekają „z zaległością”. Kózka-pomocnica rano zbiera dojrzałe plony z najwyżej 6 grządek pola do skrzyni w domu,
// wózek oddaje zamówienia prosto z farmy, Kowadełko daje +1 do obrażeń; pomoc czeka po spadku przyjaźni (P4c),
// rzeczy zostają.
import assert from "node:assert/strict";
import { test } from "node:test";
import { RANK_HEARTS } from "../../SowiaFarma/config.js";
import { FRIEND_LETTERS } from "../../SowiaFarma/data/dialogues.js";
import {
  FRIENDS,
  FRIEND_IDS,
  HELPER_GOAT,
  PETALS_PER_FLOWER,
  UNIQUE_ITEMS,
  UNIQUE_READY,
  UNIQUE_REWARDS,
} from "../../SowiaFarma/data/friends.js";
import { FARM, objectAt } from "../../SowiaFarma/data/maps.js";
import { CLASSES, GEAR } from "../../SowiaFarma/data/mine.js";
import { plantById } from "../../SowiaFarma/data/plants.js";
import { tilesOf } from "../../SowiaFarma/sim/areas.js";
import { morning } from "../../SowiaFarma/sim/day.js";
import { deliverOrder } from "../../SowiaFarma/sim/economy.js";
import { forgeOffers } from "../../SowiaFarma/sim/forge.js";
import {
  befriend,
  byLetter,
  friendLetters,
  hasUnique,
  helperGoat,
  ownedUniques,
  rewardsDue,
  uniqueActive,
  uniqueOwner,
  wagonActive,
} from "../../SowiaFarma/sim/friends.js";
import { heroStats, mineOf } from "../../SowiaFarma/sim/mine.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { perksText, thresholdNote, waitingText } from "../../SowiaFarma/ui/friends.js";
import { friendLetterCards, helperGoatMorningText } from "../../SowiaFarma/ui/texts.js";
import { spotAt, walkable } from "../../SowiaFarma/world/tilemap.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const SECRET = /kozi kalafior|kalafior/i;
const FULL = 10 * PETALS_PER_FLOWER;

/** Farma z Rangą 3 (dzień 40 — kopalnia i Kuźnia otwarte) i pełną przyjaźnią u osób `ids`; listy z rana odebrane. */
function farm(ids = [], { day = 40 } = {}) {
  const state = loadState(defaultState("f-nagrody-10"));
  state.day = day;
  state.town.hearts = RANK_HEARTS[3];
  for (const id of ids) befriend(state, id, FULL);
  const events = friendLetters(state);
  return { state: loadState(state), events };
}

/** Dojrzałe rośliny na `count` grządkach pola (od góry) — sałata, a na pierwszej pomidor (wielokrotny zbiór). */
function ripen(state, count) {
  const tiles = tilesOf(state.areas.pole);
  for (let index = 0; index < count; index += 1) {
    const plant = index === 0 ? "pomidor" : "salata";
    Object.assign(tiles[index], { t: "grzadka", plant, age: plantById(plant).days });
  }
  return tiles;
}

const wagon = FARM.objects.find((object) => object.kind === "wagon");
const goat = FARM.objects.find((object) => object.kind === "helperGoat");

test("P4b-2 dane: gotowe wyjątkowe nagrody mają właściciela, list za 10 kwiatków i opis; Kowadełko poza Kuźnią", () => {
  assert.deepEqual([...UNIQUE_READY].sort(), [
    "dzwoneczek-magnes",
    "dzwoneczek-podwajaczka",
    "dzwoneczek-sprezynka",
    "dzwoneczek-tarcza",
    "dzwoneczek-turbo",
    "hamak-chmurka",
    "kowadelko",
    "kozka-pomocnica",
    "wozek",
    "zlota-konewka",
  ]);
  for (const unique of UNIQUE_READY) {
    const who = uniqueOwner(unique);
    assert.ok(who, unique);
    assert.ok(UNIQUE_REWARDS[unique], unique);
    const letter = FRIEND_LETTERS[who][10];
    assert.ok(letter?.text && letter?.gain, `${who}: list za 10 kwiatków`);
    assert.ok(!EMOJI.test(letter.text + letter.gain) && !SECRET.test(letter.text + letter.gain), who);
    assert.ok(byLetter(FRIENDS[who].rewards[10]), unique);
  }
  // Nagrody jeszcze nie dopisane do gry nie przychodzą listem i nie mają listu.
  for (const id of FRIEND_IDS) {
    const reward = FRIENDS[id].rewards[10];
    if (!UNIQUE_READY.includes(reward.unique)) {
      assert.equal(byLetter(reward), false, id);
      assert.equal(FRIEND_LETTERS[id][10], undefined, id);
    }
  }
  assert.equal(UNIQUE_REWARDS["dzwoneczek-magnes"], "Dzwoneczek Magnes");
  const anvil = GEAR["amulet:kowadelko"];
  assert.equal(anvil.slot, "amulet");
  assert.equal(anvil.damage, 1);
  assert.deepEqual([...anvil.classes].sort(), Object.keys(CLASSES).sort());
  assert.ok(!anvil.price && !anvil.boss, "nie do kupienia i nie od bossa");
  assert.deepEqual(UNIQUE_ITEMS.kowadelko, { "amulet:kowadelko": 1 });
  const { state } = farm();
  assert.ok(!forgeOffers(state).gear.some((offer) => offer.id === "amulet:kowadelko"));
  // Obiekty farmy przy skrzynce sprzedaży, każdy na własnym kafelku.
  for (const object of [wagon, goat]) {
    assert.ok(object?.reward, "obiekt z nagrodą");
    assert.ok(Math.abs(object.y - 21) <= 1);
    assert.equal(
      FARM.objects.filter((other) => other.x === object.x && other.y === object.y).length,
      1,
      `${object.id} — wolny kafelek`,
    );
  }
});

test("P4b-2 listy: 10 kwiatków — list od Klementyny, Bartka i Bogny raz; Kowadełko w Skrzyni górniczej; Henio czeka", () => {
  const { state, events } = farm(["klementyna", "bartek", "bogna", "henio"]);
  const ten = events.filter((event) => event.threshold === 10);
  assert.deepEqual(
    ten.map((event) => [event.who, event.unique]),
    [
      ["klementyna", "kozka-pomocnica"],
      ["bartek", "wozek"],
      ["bogna", "kowadelko"],
    ],
  );
  const anvil = ten.find((event) => event.who === "bogna");
  assert.deepEqual(anvil.items, { "amulet:kowadelko": 1 });
  assert.equal(anvil.where, "gornicza");
  assert.equal(mineOf(state).stash["amulet:kowadelko"], 1);
  // Rejs Henia jeszcze nie w grze — czeka „z zaległością”.
  assert.deepEqual(
    rewardsDue(state).map((due) => due.id),
    ["henio:10"],
  );
  assert.equal(friendLetters(state).length, 0, "każdy list tylko raz");
  assert.equal(mineOf(state).stash["amulet:kowadelko"], 1);
  // Karta listu: treść, „W kopercie” i co od dziś działa.
  const cards = friendLetterCards(ten);
  const card = cards.find((item) => item.who === "bogna");
  assert.equal(card.gift, "W kopercie: 1 × Kowadełko — czeka w Skrzyni górniczej");
  assert.match(card.gain, /\+1 do obrażeń/);
  assert.match(cards.find((item) => item.who === "bartek").gain, /zamówienia i prośby z tablicy/);
  assert.match(cards.find((item) => item.who === "klementyna").gain, /6 grządek pola/);
  assert.deepEqual(ownedUniques(state).sort(), ["kowadelko", "kozka-pomocnica", "wozek"]);
});

test("P4b-2 Kowadełko: +1 do obrażeń dla każdej klasy (po mnożnikach), bez niego — jak dotąd", () => {
  const { state } = farm(["bogna"]);
  const mine = mineOf(state);
  for (const cls of Object.keys(CLASSES)) {
    const plain = heroStats(mine, cls, { ...mine.loadouts[cls], amulet: null });
    const anvil = heroStats(mine, cls, { ...mine.loadouts[cls], amulet: "amulet:kowadelko" });
    assert.ok(Math.abs(anvil.damage - plain.damage - 1) < 1e-9, cls);
  }
  // Bez listu od Bogny amulet się nie liczy (Sówka go nie ma).
  const { state: other } = farm();
  const mine2 = mineOf(other);
  const cls = Object.keys(CLASSES)[0];
  assert.equal(
    heroStats(mine2, cls, { ...mine2.loadouts[cls], amulet: "amulet:kowadelko" }).damage,
    heroStats(mine2, cls, { ...mine2.loadouts[cls], amulet: null }).damage,
  );
});

test("P4b-2 kózka-pomocnica: rano zbiera dojrzałe plony z najwyżej 6 grządek pola do skrzyni w domu", () => {
  const { state } = farm(["klementyna"]);
  const tiles = ripen(state, 8);
  const bag = JSON.stringify(state.bag);
  const event = helperGoat(state);
  assert.equal(event.type, "helperGoat");
  assert.equal(event.beds, HELPER_GOAT.beds);
  const total = Object.values(event.items).reduce((sum, count) => sum + count, 0);
  assert.ok(total >= HELPER_GOAT.beds);
  for (const [key, count] of Object.entries(event.items)) assert.equal(state.chest[key], count, key);
  assert.equal(JSON.stringify(state.bag), bag, "plecak bez zmian");
  // Od dołu pola (jak Sówka od ścieżki): zebrane dolne grządki, dwie górne czekają.
  const left = tiles.filter((tile) => tile.plant && tile.age >= plantById(tile.plant).days);
  assert.equal(left.length, 2);
  // Pomidor (wielokrotny) został na grządce i odlicza do kolejnego plonu; sałata zniknęła.
  assert.equal(tiles[0].plant, "pomidor");
  assert.match(
    helperGoatMorningText(event),
    /^Kózka-pomocnica zebrała plony z 6 grządek: .+ — leżą w skrzyni w domu\.$/,
  );
  // Nic dojrzałego — bez zdarzenia.
  const { state: empty } = farm(["klementyna"]);
  assert.equal(helperGoat(empty), null);
  assert.equal(helperGoatMorningText({ beds: 0, items: {} }), "");
});

test("P4b-2 kózka-pomocnica w porannym podsumowaniu; bez listu i po spadku przyjaźni nie pracuje", () => {
  const { state } = farm(["klementyna"]);
  ripen(state, 2);
  const events = morning(state);
  const event = events.find((item) => item.type === "helperGoat");
  assert.equal(event?.beds, 2);
  // Pierwszy poranek farmy — bez kózki.
  const { state: first } = farm(["klementyna"]);
  ripen(first, 2);
  assert.ok(!morning(first, { first: true }).some((item) => item.type === "helperGoat"));
  // Bez 10 kwiatków (bez listu) — kózki nie ma.
  const { state: none } = farm();
  ripen(none, 2);
  assert.equal(helperGoat(none), null);
  assert.equal(hasUnique(none, "kozka-pomocnica"), false);
  // Po spadku przyjaźni (9 kwiatków): kózka stoi (nagroda została), ale czeka z pracą.
  const { state: faded } = farm(["klementyna"]);
  faded.friends.klementyna.petals = FULL - PETALS_PER_FLOWER;
  ripen(faded, 2);
  assert.equal(hasUnique(faded, "kozka-pomocnica"), true);
  assert.equal(uniqueActive(faded, "kozka-pomocnica"), false);
  assert.equal(helperGoat(faded), null);
  assert.match(waitingText(faded, "klementyna"), /Kózka-pomocnica na farmie wróci przy 10 kwiatkach/);
});

test("P4b-2 wózek i kózka na farmie: widoczne i zajmują kafelek dopiero po liście; wózek działa przy 10 kwiatkach", () => {
  const { state: before } = farm();
  assert.equal(objectAt(FARM, wagon.x, wagon.y, before.levels, ownedUniques(before)), null);
  assert.equal(walkable(FARM, before, wagon.x, wagon.y), true);
  assert.equal(walkable(FARM, before, goat.x, goat.y), true);
  assert.equal(wagonActive(before), false);
  const { state } = farm(["bartek", "klementyna"]);
  assert.equal(spotAt(FARM, state, wagon.x, wagon.y)?.object?.kind, "wagon");
  assert.equal(spotAt(FARM, state, goat.x, goat.y)?.object?.kind, "helperGoat");
  assert.equal(walkable(FARM, state, wagon.x, wagon.y), false);
  assert.equal(wagonActive(state), true);
  assert.match(perksText(state, "bartek"), /Wózek dostawczy Bartka/);
  // Zamówienie z tablicy oddane „z wózka” — ta sama nagroda co przy tablicy.
  state.town.orders = [
    {
      id: "z1",
      who: "klient",
      name: "Pan Jeż",
      reason: "na zupę",
      item: "plon:salata",
      count: 2,
      reward: 100,
      hearts: 1,
      day: 40,
    },
  ];
  state.bag["plon:salata"] = 2;
  const money = state.money;
  const result = deliverOrder(state, "z1");
  assert.equal(result.ok, true);
  assert.equal(state.money, money + 100);
  // Po spadku: wózek stoi, ale czeka.
  state.friends.bartek.petals = FULL - 1;
  assert.equal(wagonActive(state), false);
  assert.equal(spotAt(FARM, state, wagon.x, wagon.y)?.object?.kind, "wagon");
  assert.doesNotMatch(perksText(state, "bartek"), /Wózek/);
  assert.match(waitingText(state, "bartek"), /Wózek dostawczy Bartka wróci przy 10 kwiatkach/);
  // Kowadełko to rzecz — zostaje w „Masz” także po spadku.
  const { state: forge } = farm(["bogna"]);
  forge.friends.bogna.petals = 0;
  assert.match(perksText(forge, "bogna"), /Kowadełko/);
});

test("P4b-2 zapowiedź po 10. kwiatku: list jutro (gotowe nagrody), Henio i Flora — nagroda poczeka", () => {
  for (const id of ["klementyna", "bartek", "bogna", "pola", "ola", "sprezynka", "podwajaczka"])
    assert.match(thresholdNote(id, { thresholds: [10] }), /^Jutro rano list od .+ — nagroda za przyjaźń!$/, id);
  for (const id of ["henio", "flora"])
    assert.match(thresholdNote(id, { thresholds: [10] }), /poczeka na Ciebie, wkrótce otwarcie!$/, id);
});
