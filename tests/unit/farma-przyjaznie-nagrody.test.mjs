// Sowia Farma — nagrody za przyjaźń 2 / 4 / 6 kwiatków (Analiza 9, rozdz. 10.4; etap P4a): listy od przyjaciół
// w Poranku (każdy raz, prezent do plecaka, do skrzyni albo do Skrzyni górniczej), zniżki 10% tylko u tej osoby i tylko
// za Dziupaki (od listu), Henio +5% za plony w porcie, prośby przyjaciół na tablicy (najwyżej jedna, co tydzień, o rzecz
// osiągalną, nagroda), teksty listów i próśb, zapis prośby. Nagrody za 8 i 10 kwiatków czekają „z zaległością” (P4b).
import assert from "node:assert/strict";
import { test } from "node:test";
import { RANK_HEARTS } from "../../SowiaFarma/config.js";
import { FRIEND_LETTERS } from "../../SowiaFarma/data/dialogues.js";
import { FRIENDS, FRIEND_IDS, PETALS_PER_FLOWER, REQUEST } from "../../SowiaFarma/data/friends.js";
import { POTIONS } from "../../SowiaFarma/data/mine.js";
import { costOf } from "../../SowiaFarma/data/upgrades.js";
import { advanceDay, morning } from "../../SowiaFarma/sim/day.js";
import { buy, nextUpgrade, orderUpgrade, sellPrice, shopOffers } from "../../SowiaFarma/sim/economy.js";
import { buyTea, forgeGear, forgeOffers, gearCost, nextPick } from "../../SowiaFarma/sim/forge.js";
import {
  befriend,
  deliverRequest,
  discounted,
  friendLetters,
  hasReward,
  makeRequest,
  mineReach,
  reactionOf,
  refreshRequest,
  requestFriends,
  requestHave,
  requestOptions,
  rewardsDue,
  sellBonus,
  shopDiscount,
} from "../../SowiaFarma/sim/friends.js";
import { mineOf } from "../../SowiaFarma/sim/mine.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { perksText, thresholdNote } from "../../SowiaFarma/ui/friends.js";
import { LETTER_LEAF, friendLetterCards, requestMorningText, requestText } from "../../SowiaFarma/ui/texts.js";
import { createRng } from "../../shared/engine/rng.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const SECRET = /kozi kalafior|kalafior/i;

/** Farma w dniu `day` z Rangą 3 i kwiatkami `flowers` u podanych osób (bez listów — `got` puste). */
function farm({ day = 40, flowers = {} } = {}) {
  const state = loadState(defaultState("f-nagrody"));
  state.day = day;
  state.town.hearts = RANK_HEARTS[3];
  for (const [id, count] of Object.entries(flowers)) befriend(state, id, count * PETALS_PER_FLOWER);
  return state;
}

/** Listy przychodzą rano: tu — od razu (jak w `morning`). */
const letters = (state) => friendLetters(state);

test("P4a listy: próg 2 / 4 / 6 → list rano raz; prezent do plecaka, przy pełnym — do skrzyni, Bogna — do Skrzyni górniczej", () => {
  const state = farm({ flowers: { klementyna: 6, bogna: 2 } });
  const events = letters(state);
  assert.deepEqual(
    events.map((event) => event.id),
    ["klementyna:2", "klementyna:4", "klementyna:6", "bogna:2"],
  );
  assert.deepEqual(events[0], {
    type: "friendLetter",
    id: "klementyna:2",
    who: "klementyna",
    threshold: 2,
    kind: "list",
    items: { "nawoz:jakosc": 3 },
    where: "plecak",
  });
  assert.equal(state.bag["nawoz:jakosc"], 3);
  assert.equal(events[1].kind, "znizka");
  assert.equal(events[2].kind, "prosby");
  assert.equal(events[3].where, "gornicza");
  assert.equal(mineOf(state).stash["mikstura:herbatka"], 2, "herbatki Bogny w Skrzyni górniczej");
  assert.deepEqual(letters(state), [], "każdy list raz");
  assert.equal(hasReward(state, "klementyna", 4), true);
  // Pełny plecak — prezent do skrzyni w domu.
  const full = farm({ flowers: { pola: 2 } });
  for (let slot = 0; slot < 12; slot += 1) full.bag[`plon:test${slot}`] = 99;
  const [letter] = letters(full);
  assert.equal(letter.where, "skrzynia");
  assert.equal(full.chest["zraszacz:1"], 1);
  // 8 kwiatków — list o odwiedzinach (od P4b); 10 — wyjątkowa nagroda (od P4b-2c u każdego, Henio — pocztówka z rejsu).
  const best = farm({ flowers: { henio: 10 } });
  assert.deepEqual(
    letters(best).map((event) => event.threshold),
    [2, 4, 6, 8, 10],
  );
  assert.deepEqual(rewardsDue(best), []);
  // Poranek (sim/day.js): listy w zdarzeniach nocy, raz.
  const night = farm({ day: 12, flowers: { flora: 2 } });
  night.town.hearts = RANK_HEARTS[2];
  const first = advanceDay(night);
  assert.ok(first.events.some((event) => event.type === "friendLetter" && event.id === "flora:2"));
  assert.equal(first.state.bag["sadzonka:pilea"], 1);
  const second = advanceDay(first.state);
  assert.equal(
    second.events.some((event) => event.type === "friendLetter"),
    false,
  );
});

test("P4a zniżki: tylko u tej osoby, tylko w jej sklepie i tylko za Dziupaki — od listu, nie od samego progu", () => {
  const state = farm({ flowers: { klementyna: 4 } });
  const before = shopOffers(state, "kozy").find((offer) => offer.key === "nawoz:jakosc");
  assert.equal(before.full, undefined, "przed listem — bez zniżki");
  assert.equal(shopDiscount(state, "kozy"), null);
  letters(state);
  assert.deepEqual(shopDiscount(state, "kozy"), { who: "klementyna", percent: 10 });
  const offer = shopOffers(state, "kozy").find((item) => item.key === "nawoz:jakosc");
  assert.equal(offer.full, before.price);
  assert.equal(offer.price, discounted(before.price, { percent: 10 }));
  assert.equal(offer.price, Math.round(before.price * 0.9));
  for (const seed of shopOffers(state, "kozy").filter((item) => item.key.startsWith("nasiona:")))
    assert.ok(seed.price < seed.full, seed.key);
  // Zakup pobiera cenę po zniżce.
  state.money = 1000;
  assert.equal(buy(state, "kozy", "nawoz:jakosc", 2).ok, true);
  assert.equal(state.money, 1000 - offer.price * 2);
  // Inne sklepy — bez zmian.
  for (const shop of ["warsztat", "stolarnia", "gniazdko"])
    assert.ok(
      shopOffers(state, shop).every((item) => item.full === undefined),
      shop,
    );
  assert.equal(discounted(1, { percent: 10 }), 1, "co najmniej 1 Dziupak");
  assert.equal(discounted(50, null), 50);
});

test("P4a zniżki w ulepszeniach i w Kuźni: Dziupaki −10%, plony i ruda bez zmian; Henio +5% tylko za plony w porcie", () => {
  const state = farm({ day: 40, flowers: { bartek: 4, pola: 4, bogna: 4, henio: 4 } });
  const fullPole = costOf("pole", 1);
  const sellBefore = sellPrice(state, "plon:marchew", "targ");
  const shipBefore = sellPrice(state, "plon:marchew", "skrzynka");
  const truffleBefore = sellPrice(state, "trufla", "targ");
  const gearBefore = gearCost("bron:miecz-miedziany", state);
  letters(state);
  // Stolarnia (Bartek): rozbudowy — mniej Dziupaków, plony w koszcie bez zmian.
  const next = nextUpgrade(state, "szklarnia");
  assert.equal(next.cost.money, Math.round(costOf("szklarnia", 1).money * 0.9));
  assert.deepEqual(next.cost.anyCategory, costOf("szklarnia", 1).anyCategory);
  const pole = shopOffers(state, "stolarnia").find((offer) => offer.id === "pole");
  assert.equal(pole.price, Math.round(fullPole.money * 0.9));
  assert.equal(pole.full, fullPole.money);
  state.money = 5000;
  assert.equal(orderUpgrade(state, "pole").ok, true);
  assert.equal(state.money, 5000 - Math.round(fullPole.money * 0.9));
  // Warsztat (Pola): zraszacze i narzędzia.
  const sprinkler = shopOffers(state, "warsztat").find((offer) => offer.key === "zraszacz:1");
  assert.equal(sprinkler.price, 225);
  assert.equal(sprinkler.full, 250);
  // Kuźnia (Bogna): kucie, kilof i herbatka — Dziupaki, ruda bez zmian.
  assert.equal(gearBefore.full, undefined);
  const gear = gearCost("bron:miecz-miedziany", state);
  assert.equal(gear.money, Math.round(gearBefore.money * 0.9));
  assert.equal(gear.full, gearBefore.money);
  assert.deepEqual(gear.ore, gearBefore.ore);
  assert.equal(nextPick(state).cost.full > nextPick(state).cost.money, true);
  assert.equal(forgeOffers(state).tea.price, Math.round(POTIONS["mikstura:herbatka"].price * 0.9));
  state.money = 1000;
  assert.equal(buyTea(state, 1).ok, true);
  assert.equal(state.money, 1000 - Math.round(POTIONS["mikstura:herbatka"].price * 0.9));
  for (const [key, need] of Object.entries(gear.ore)) state.bag[key] = need;
  state.money = 1000;
  assert.equal(forgeGear(state, "bron:miecz-miedziany").ok, true);
  assert.equal(state.money, 1000 - gear.money);
  // Henio: plony w porcie +5%; skrzynka sprzedaży i rzeczy spoza plonów — bez zmian.
  assert.deepEqual(sellBonus(state, "targ"), { who: "henio", percent: 5 });
  assert.equal(sellBonus(state, "kwiaciarnia"), null);
  const sellAfter = sellPrice(state, "plon:marchew", "targ");
  assert.ok(sellAfter > sellBefore && Math.abs(sellAfter - sellBefore * 1.05) <= 1, `${sellBefore} → ${sellAfter}`);
  assert.equal(sellPrice(state, "plon:marchew", "skrzynka"), shipBefore);
  assert.equal(sellPrice(state, "trufla", "targ"), truffleBefore);
  // Henio nie daje zniżki w sklepie (jego nagroda to lepsza cena).
  assert.equal(shopDiscount(state, "targ"), null);
});

test("P4a prośby: po liście za 6 kwiatków, najwyżej jedna, co tydzień, o ulubioną albo lubianą rzecz, którą da się zdobyć", () => {
  const state = farm({ day: 40, flowers: { klementyna: 6 } });
  assert.deepEqual(requestFriends(state), [], "przed listem — nikt");
  letters(state);
  assert.deepEqual(requestFriends(state), ["klementyna"]);
  const options = requestOptions(state, "klementyna");
  assert.ok(options.length > 0);
  for (const key of options) {
    assert.ok(["loved", "liked"].includes(reactionOf("klementyna", key)), key);
    assert.match(key, /^plon:/, "Klementyna — plony (rudy i kryształów nie lubi)");
  }
  assert.equal(options.includes("plon:chili"), false, "nielubiane — nigdy");
  // Pierwsza — od razu; druga — najwcześniej po tygodniu, i tylko gdy tablica jest wolna.
  const first = refreshRequest(state);
  assert.ok(first.added);
  const request = state.town.request;
  assert.equal(request.who, "klementyna");
  assert.ok(options.includes(request.item));
  assert.ok(request.count >= REQUEST.min && request.count <= REQUEST.max);
  assert.equal(request.until, state.day + REQUEST.days - 1);
  assert.equal(request.reward % 5, 0);
  assert.ok(request.reward >= REQUEST.minReward);
  state.day += 1;
  assert.equal(refreshRequest(state).added, null, "najwyżej jedna naraz");
  // Oddanie: za mało — błąd; dość — Dziupaki, serduszko Rangi, +3 płatki, tablica pusta.
  assert.equal(deliverRequest(state).reason, "brak-rzeczy");
  state.bag[`${request.item}:2`] = request.count;
  assert.equal(requestHave(state), request.count, "dowolna jakość");
  const money = state.money;
  const hearts = state.town.hearts;
  const petals = state.friends.klementyna.petals;
  const result = deliverRequest(state);
  assert.equal(result.ok, true);
  assert.equal(state.money, money + request.reward);
  assert.equal(state.town.hearts, hearts + REQUEST.hearts);
  assert.equal(state.friends.klementyna.petals, petals + REQUEST.petals);
  assert.equal(state.town.request, null);
  assert.equal(state.stats.requests, 1);
  assert.equal(deliverRequest(state).reason, "brak-prosby");
  // Następna — dopiero tydzień po poprzedniej.
  state.day = request.day + REQUEST.every - 1;
  assert.equal(refreshRequest(state).added, null);
  state.day = request.day + REQUEST.every;
  assert.ok(refreshRequest(state).added);
  // Niezrobiona prośba znika po tygodniu — i tego samego ranka może przyjść nowa.
  const old = state.town.request;
  state.day = old.until + 1;
  const after = refreshRequest(state);
  assert.equal(after.expired.id, old.id);
  assert.ok(after.added);
  assert.notEqual(state.town.request.id, old.id);
});

test("P4a prośby o rudę i kryształy: tylko ze stref kopalni do rekordu i takie, które rozbije kilof; ruda także ze skrzyni", () => {
  const state = farm({ day: 40, flowers: { bogna: 6 } });
  letters(state);
  const mine = mineOf(state);
  mine.unlocked = true;
  assert.deepEqual(mineReach(state), [], "przed pierwszą wyprawą — nic z kopalni");
  mine.best = 5;
  assert.deepEqual(mineReach(state), ["krysztal:rozowy", "ruda:miedz", "ruda:srebro"]);
  mine.best = 12;
  assert.deepEqual(mineReach(state), ["krysztal:blekitny", "krysztal:rozowy", "ruda:miedz", "ruda:srebro"]);
  mine.pick = 1;
  assert.ok(mineReach(state).includes("ruda:zloto"), "złoto — od miedzianego kilofa");
  const options = requestOptions(state, "bogna");
  assert.ok(options.includes("ruda:zloto") && options.includes("ruda:miedz"));
  assert.equal(options.includes("plon:salata"), false, "nielubiana sałata — nigdy");
  // Prośba o rudę: oddaje się z plecaka i ze skrzyni w domu.
  let request = null;
  for (let day = 1; day < 200 && !request?.item.startsWith("ruda:"); day += 1) {
    state.day = day;
    request = makeRequest(state, createRng(`test:${day}`));
  }
  assert.ok(request.item.startsWith("ruda:"));
  state.town.request = request;
  state.bag[request.item] = 1;
  state.chest[request.item] = request.count;
  assert.equal(requestHave(state), request.count + 1);
  assert.equal(deliverRequest(state).ok, true);
  assert.equal(state.bag[request.item], undefined, "najpierw z plecaka");
  assert.equal(state.chest[request.item] || 0, 1, "resztę ze skrzyni");
  // Ten sam dzień i ziarno — ta sama prośba (dwa telefony).
  const one = farm({ day: 50, flowers: { klementyna: 6, bogna: 6 } });
  const two = farm({ day: 50, flowers: { klementyna: 6, bogna: 6 } });
  letters(one);
  letters(two);
  assert.deepEqual(refreshRequest(one), refreshRequest(two));
});

test("P4a Poranek: list i prośba w zdarzeniach nocy (prośba po listach, tego samego ranka)", () => {
  const state = farm({ day: 40, flowers: { klementyna: 6 } });
  const events = morning(state);
  const types = events.map((event) => event.type);
  assert.ok(types.includes("friendLetter"));
  assert.ok(types.indexOf("request") > types.lastIndexOf("friendLetter"));
  assert.equal(state.town.request.who, "klementyna");
  assert.equal(state.town.requestDay, 40);
});

test("P4a teksty: listy (tytuł w dopełniaczu, podpis, koperta, co działa), prośba, zapowiedź listu; bez emoji i niespodzianek", () => {
  const state = farm({ flowers: { bogna: 4, sprezynka: 2 } });
  const cards = friendLetterCards(letters(state));
  assert.deepEqual(cards[0], {
    id: "bogna:2",
    who: "bogna",
    title: "List od Bogny",
    text: FRIEND_LETTERS.bogna[2].text,
    sign: "— Bogna",
    gift: "W kopercie: 2 × Herbatka z rumianku — czeka w Skrzyni górniczej",
    gain: "",
    postcard: false,
    // P8: każdy list za próg przyjaźni niesie listek do Sowiego Drzewka.
    leaf: "Za naszą przyjaźń — listek do Twojego Sowiego Drzewka! (Drzewko stoi w chatce.)",
  });
  assert.ok(cards.every((card) => card.leaf === LETTER_LEAF));
  assert.equal(cards[1].gift, "");
  assert.match(cards[1].gain, /^Zniżka 10% w Kuźni/);
  assert.equal(cards[2].title, "List od Sprężynki");
  assert.deepEqual(friendLetterCards([{ type: "friendLetter", who: "nikt", threshold: 2 }]), []);
  // Każdy przyjaciel ma list za każdy próg z listem; zniżki mają opis „co działa”.
  for (const id of FRIEND_IDS) {
    for (const need of [2, 4, 6, 8]) {
      const letter = FRIEND_LETTERS[id][need];
      assert.ok(letter?.text, `${id}:${need}`);
      for (const text of [letter.text, letter.gain || ""]) {
        assert.doesNotMatch(text, EMOJI, `${id}:${need}`);
        assert.doesNotMatch(text, SECRET, `${id}:${need}`);
      }
      if (FRIENDS[id].rewards[need].kind === "znizka") assert.ok(letter.gain, `${id}:${need} — opis zniżki`);
    }
  }
  // Zapowiedź: progi z listem (2–10) — „Jutro rano list od …”; nagroda jeszcze nie w grze — „poczeka”.
  assert.equal(thresholdNote("pola", { thresholds: [2] }), "Jutro rano list od Poli — nagroda za przyjaźń!");
  assert.equal(thresholdNote("pola", { thresholds: [8] }), "Jutro rano list od Poli — nagroda za przyjaźń!");
  assert.equal(thresholdNote("flora", { thresholds: [10] }), "Jutro rano list od Flory — nagroda za przyjaźń!");
  assert.match(thresholdNote("flora", { thresholds: [12] }), /poczeka na Ciebie/);
  assert.equal(perksText(state, "bogna"), "Masz: List z podziękowaniem i prezentem · Zniżka 10% — Kuźnia Kozy Bogny");
  assert.equal(perksText(state, "pola"), "");
  // Prośba jednym zdaniem i w Poranku.
  state.town.request = {
    id: "p40",
    who: "bogna",
    item: "ruda:miedz",
    count: 3,
    reward: 150,
    hearts: 1,
    petals: 3,
    day: 40,
    until: 46,
  };
  state.bag["ruda:miedz"] = 1;
  assert.equal(requestText(state), "Bogna prosi o 3 × Ruda miedzi (masz 1) — jeszcze 6 dni.");
  state.day = 46;
  assert.match(requestText(state), /ostatni dzień!$/);
  assert.equal(
    requestMorningText(state, { type: "request", id: "p40" }),
    "Na tablicy ogłoszeń w Sowiogrodzie prośba od Bogny: 3 × Ruda miedzi.",
  );
  assert.equal(requestMorningText(state, { type: "request", id: "p1" }), "");
});

test("P4a zapis: prośba i dzień ostatniej prośby przechodzą przez zapis; zły zapis — bez prośby", () => {
  const state = farm({ day: 40, flowers: { klementyna: 6 } });
  morning(state);
  const saved = loadState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(saved.town.request, state.town.request);
  assert.equal(saved.town.requestDay, 40);
  const fresh = loadState(defaultState("f-nowa"));
  assert.equal(fresh.town.request, null);
  assert.equal(fresh.town.requestDay, 0);
  for (const bad of ["tak", 5, { who: "klementyna" }, { id: "p1", who: "x", item: "plon:salata", count: "3" }])
    assert.equal(loadState({ ...defaultState("f-zla"), town: { request: bad } }).town.request, null);
  const old = loadState({ ...defaultState("f-stara"), town: { hearts: 3 } });
  assert.equal(old.town.request, null);
  assert.equal(old.town.requestDay, 0);
});
