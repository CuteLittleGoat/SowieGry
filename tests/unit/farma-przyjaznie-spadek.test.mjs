// Sowia Farma — spadek przyjaźni (Analiza 9, rozdz. 10.2a; etap P4c): tydzień spokoju po prezencie (każdy prezent,
// także nielubiany, liczy od nowa), potem −1 płatek każdego ranka do 0, ostrzeżenie „tęskni za prezentem” po 5 dniach,
// najlepsza przyjaźń (`best`) pamiętana — listki, osiągnięcia i nagrody jednorazowe się nie powtarzają ani nie znikają,
// zniżki i prośby działają tylko przy obecnych kwiatkach (po spadku czekają), stare zapisy bez utraty płatków,
// linijka w Poranku.
import assert from "node:assert/strict";
import { test } from "node:test";
import { RANK_HEARTS } from "../../SowiaFarma/config.js";
import { DECAY, FRIENDS, PETALS_PER_FLOWER } from "../../SowiaFarma/data/friends.js";
import { advanceDay, morning } from "../../SowiaFarma/sim/day.js";
import {
  befriend,
  bestFlowersOf,
  bestPetalsOf,
  daysWithoutGift,
  fading,
  friendLetters,
  friendsDecay,
  giveGift,
  leavesOf,
  missesGift,
  nextThreshold,
  perkActive,
  perkPaused,
  perkWaiting,
  petalsOf,
  refreshRequest,
  requestFriends,
  rewardsDue,
  sellBonus,
  shopDiscount,
  talk,
} from "../../SowiaFarma/sim/friends.js";
import { defaultState, loadState, summaryOf } from "../../SowiaFarma/state.js";
import { missText, perksText, waitingText } from "../../SowiaFarma/ui/friends.js";
import { decayMorningText } from "../../SowiaFarma/ui/texts.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const START = 40;

/** Farma w dniu `day` z Rangą 3 i płatkami `petals` u podanych osób (płatki przychodzą w dniu `day`). */
function farm({ day = START, petals = {} } = {}) {
  const state = loadState(defaultState("f-spadek"));
  state.day = day;
  state.town.hearts = RANK_HEARTS[3];
  for (const [id, count] of Object.entries(petals)) befriend(state, id, count);
  return state;
}

/** Kolejne poranki aż do dnia `last` (jak w `morning` — tylko spadek). → zdarzenia z każdego ranka. */
function mornings(state, last) {
  const events = [];
  while (state.day < last) {
    state.day += 1;
    events.push(friendsDecay(state));
  }
  return events;
}

test("P4c liczby w katalogu: tydzień spokoju, 1 płatek, ostrzeżenie po 5 dniach", () => {
  assert.deepEqual({ ...DECAY }, { calm: 7, petals: 1, warn: 5 });
  assert.ok(Object.isFrozen(DECAY));
});

test("P4c tydzień spokoju, potem −1 płatek każdego ranka; ostrzeżenie po 5 dniach; prezent liczy od nowa", () => {
  const state = farm({ petals: { klementyna: 15 } });
  assert.equal(state.friends.klementyna.lastGift, START, "pierwsze płatki zaczynają liczenie");
  assert.equal(state.friends.klementyna.best, 15);
  mornings(state, START + 4);
  assert.equal(daysWithoutGift(state, "klementyna"), 4);
  assert.equal(missesGift(state, "klementyna"), false);
  assert.equal(missText(state, "klementyna"), "");
  mornings(state, START + 5);
  assert.equal(missesGift(state, "klementyna"), true, "po 5 dniach tęskni");
  assert.equal(missText(state, "klementyna"), "Klementyna tęskni za prezentem.");
  const calm = mornings(state, START + DECAY.calm);
  assert.deepEqual(calm, [null, null], "przez 7 dni nic nie maleje");
  assert.equal(petalsOf(state, "klementyna"), 15);
  assert.equal(fading(state, "klementyna"), false);
  // 8. dzień bez prezentu: −1 płatek rano.
  const [first] = mornings(state, START + 8);
  assert.deepEqual(first, { type: "friendDecay", who: ["klementyna"], petals: 1 });
  assert.equal(petalsOf(state, "klementyna"), 14);
  assert.equal(fading(state, "klementyna"), true);
  assert.match(missText(state, "klementyna"), /co rano 1 płatek przyjaźni mniej/);
  mornings(state, START + 10);
  assert.equal(petalsOf(state, "klementyna"), 12);
  assert.equal(state.friends.klementyna.best, 15, "najlepsza przyjaźń zostaje");
  // Prezent (tu: nielubiany — 0 płatków) zatrzymuje spadek i liczy tydzień od nowa.
  state.bag = { piorko: 1, "plon:salata": 1 };
  const gift = giveGift(state, "klementyna", "piorko");
  assert.equal(gift.ok, true);
  assert.equal(gift.reaction, "disliked");
  assert.equal(state.friends.klementyna.lastGift, state.day);
  assert.equal(missesGift(state, "klementyna"), false);
  const after = mornings(state, state.day + DECAY.calm);
  assert.ok(after.every((event) => event === null));
  assert.equal(petalsOf(state, "klementyna"), 12);
  mornings(state, state.day + 1);
  assert.equal(petalsOf(state, "klementyna"), 11);
});

test("P4c najniżej 0 płatków; bez płatków nic nie maleje i nikt nie tęskni", () => {
  const state = farm({ petals: { pola: 2 } });
  mornings(state, START + 9);
  assert.equal(petalsOf(state, "pola"), 0);
  assert.deepEqual(mornings(state, START + 20), Array(11).fill(null));
  assert.equal(petalsOf(state, "pola"), 0);
  assert.equal(bestPetalsOf(state, "pola"), 2);
  assert.equal(missesGift(state, "pola"), false);
  assert.equal(daysWithoutGift(state, "pola"), 0);
  // Osoby bez płatków w ogóle nie mają wpisu — spadek ich nie tworzy.
  assert.equal("bartek" in state.friends, false);
});

test("P4c same rozmowy po tygodniu tylko trzymają przyjaźń w miejscu", () => {
  const state = farm({ petals: { klementyna: 15 } });
  mornings(state, START + DECAY.calm);
  for (let day = 0; day < 6; day += 1) {
    mornings(state, state.day + 1);
    assert.equal(talk(state, "klementyna").added, 1);
    assert.equal(petalsOf(state, "klementyna"), 15);
  }
});

test("P4c progi i nagrody jednorazowe z najlepszej przyjaźni: bez powtórek, listki i następny próg zostają", () => {
  const state = farm({ petals: { klementyna: 4 * PETALS_PER_FLOWER } });
  assert.deepEqual(
    friendLetters(state).map((event) => event.id),
    ["klementyna:2", "klementyna:4"],
  );
  assert.equal(leavesOf(state), 2);
  mornings(state, START + 8);
  assert.equal(petalsOf(state, "klementyna"), 19);
  assert.equal(bestFlowersOf(state, "klementyna"), 4);
  assert.equal(leavesOf(state), 2, "spadek nie zabiera listków");
  assert.equal(nextThreshold(state, "klementyna"), 6, "następna nowa nagroda — 6 kwiatków");
  const back = befriend(state, "klementyna", 1, "rozmowa");
  assert.equal(back.flowers, 4);
  assert.deepEqual(back.thresholds, [], "odrobiony próg nie jest nowym progiem");
  assert.deepEqual(rewardsDue(state), []);
  assert.deepEqual(friendLetters(state), []);
  // Nowy próg ponad najlepszą przyjaźń — tak jak dotąd.
  assert.deepEqual(befriend(state, "klementyna", 10, "prezent").thresholds, [6]);
  // Pełna przyjaźń zostaje w podsumowaniu (osiągnięcia Akademii) po spadku.
  const full = farm({ petals: { henio: 50 } });
  mornings(full, START + 8);
  assert.equal(petalsOf(full, "henio"), 49);
  assert.equal(summaryOf(full).friends, 1);
  assert.equal(summaryOf(full).leaves, 5);
  assert.equal(summaryOf(full).petals, 49);
});

test("P4c zniżka i lepsza cena działają przy obecnych kwiatkach; po spadku czekają i wracają", () => {
  const state = farm({ petals: { klementyna: 20, henio: 20 } });
  friendLetters(state);
  assert.deepEqual(shopDiscount(state, "kozy"), { who: "klementyna", percent: 10 });
  assert.deepEqual(sellBonus(state, "targ"), { who: "henio", percent: 5 });
  assert.equal(perkWaiting(state, "kozy"), null);
  assert.match(perksText(state, "klementyna"), /Zniżka 10%/);
  mornings(state, START + 8);
  assert.equal(shopDiscount(state, "kozy"), null, "3 kwiatki — zniżka czeka");
  assert.equal(sellBonus(state, "targ"), null);
  assert.deepEqual(perkWaiting(state, "kozy"), { who: "klementyna", percent: 10, need: 4 });
  assert.deepEqual(perkWaiting(state, "targ", { sells: true }), { who: "henio", percent: 5, need: 4 });
  assert.equal(perkPaused(state, "klementyna", 4), true);
  assert.equal(perkActive(state, "klementyna", 4), false);
  assert.doesNotMatch(perksText(state, "klementyna"), /Zniżka/);
  assert.match(perksText(state, "klementyna"), /^Masz: /, "list z prezentem zostaje");
  assert.equal(waitingText(state, "klementyna"), "Zniżka 10% — Kozi Sklepik wróci przy 4 kwiatkach");
  befriend(state, "klementyna", 1, "rozmowa");
  assert.deepEqual(shopDiscount(state, "kozy"), { who: "klementyna", percent: 10 }, "wraca przy 4 kwiatkach");
  assert.equal(waitingText(state, "klementyna"), "");
  // Bez listu — ani zniżki, ani „czeka”.
  assert.equal(perkWaiting(farm({ petals: { ola: 20 } }), "gniazdko"), null);
});

test("P4c prośby tylko od osób z 6 kwiatkami teraz; wisząca prośba zostaje do końca tygodnia", () => {
  const state = farm({ petals: { klementyna: 30 } });
  friendLetters(state);
  mornings(state, START + DECAY.calm);
  assert.deepEqual(requestFriends(state), ["klementyna"]);
  const first = refreshRequest(state);
  assert.ok(first.added, "prośba od Klementyny");
  assert.equal(state.town.request.who, "klementyna");
  mornings(state, START + 8);
  assert.equal(petalsOf(state, "klementyna"), 29);
  assert.deepEqual(requestFriends(state), [], "5 kwiatków — nowych próśb nie ma");
  assert.equal(refreshRequest(state).expired, null, "wisząca prośba zostaje do swojego terminu");
  assert.equal(state.town.request.id, first.added.id);
  assert.match(waitingText(state, "klementyna"), /wróci przy 6 kwiatkach/);
});

test("P4c stare zapisy: liczenie od dnia wczytania, nikt nie traci płatków od razu; zapis → wczytanie bez zmian", () => {
  const old = defaultState("f-stary");
  old.day = 60;
  old.friends = {
    klementyna: { petals: 20, talk: 50, gift: 30, gifts: 3, known: ["plon:salata"], got: ["klementyna:2"] },
    pola: { petals: 0, talk: 0, gift: 0, gifts: 0, known: [], got: [] },
  };
  const state = loadState(JSON.parse(JSON.stringify(old)));
  assert.equal(state.friends.klementyna.lastGift, 60);
  assert.equal(state.friends.klementyna.best, 20);
  assert.equal(state.friends.pola.lastGift, 0, "bez płatków — liczenie zacznie się od pierwszych płatków");
  assert.equal(missesGift(state, "klementyna"), false);
  assert.ok(mornings(state, 60 + DECAY.calm).every((event) => event === null));
  assert.equal(petalsOf(state, "klementyna"), 20);
  mornings(state, 60 + 8);
  assert.equal(petalsOf(state, "klementyna"), 19);
  // Zapis i wczytanie zachowują daty i najlepszą przyjaźń.
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(loaded.friends, state.friends);
  // Zły zapis: best mniejszy niż płatki → co najmniej płatki; śmieci → 0.
  const odd = loadState({ ...old, friends: { henio: { petals: 12, best: 3, lastGift: "x" } } });
  assert.equal(odd.friends.henio.best, 12);
  assert.equal(odd.friends.henio.lastGift, 60);
});

test("P4c Poranek: zdarzenie spadku po nocy (jedna linijka dla wszystkich), nie na starcie farmy", () => {
  const state = farm({ petals: { klementyna: 10, bogna: 10 } });
  state.friends.klementyna.lastGift = START - DECAY.calm;
  state.friends.bogna.lastGift = START - DECAY.calm;
  const { state: next, events } = advanceDay(state);
  const decay = events.find((event) => event.type === "friendDecay");
  assert.deepEqual(decay, { type: "friendDecay", who: ["klementyna", "bogna"], petals: 1 });
  assert.equal(petalsOf(next, "klementyna"), 9);
  assert.equal(petalsOf(state, "klementyna"), 10, "noc nie zmienia stanu wejściowego");
  assert.equal(
    decayMorningText(decay),
    "Dawno bez prezentu: Klementyna, Bogna — po 1 płatku mniej. Prezent zatrzyma spadek.",
  );
  assert.equal(
    decayMorningText({ type: "friendDecay", who: ["henio"], petals: 1 }),
    "Dawno bez prezentu: Henio — 1 płatek przyjaźni mniej. Prezent zatrzyma spadek.",
  );
  assert.equal(decayMorningText({ type: "friendDecay", who: ["ktos"], petals: 1 }), "");
  assert.doesNotMatch(decayMorningText(decay), EMOJI);
  // Start nowej farmy — bez spadku.
  const fresh = farm({ petals: { klementyna: 10 } });
  fresh.friends.klementyna.lastGift = 1;
  assert.equal(
    morning(fresh, { first: true }).some((event) => event.type === "friendDecay"),
    false,
  );
  assert.equal(petalsOf(fresh, "klementyna"), 10);
  for (const id of Object.keys(FRIENDS)) assert.doesNotMatch(missText(farm({ petals: { [id]: 5 } }), id), EMOJI);
});
