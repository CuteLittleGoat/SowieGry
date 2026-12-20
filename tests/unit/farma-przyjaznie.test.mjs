// Sowia Farma — przyjaźnie z mieszkańcami Sowiogrodu (Analiza 9, rozdz. 10; etap P1 — logika): katalog 12 przyjaciół,
// płatki i kwiatki (5 płatków = 1 kwiatek, najwyżej 10), rozmowa i prezent raz dziennie, reakcje na prezenty (ulubione,
// lubiane, zwykłe, nielubiane, jakość, urodziny ×2), płatki za zamówienia z tablicy i festyn, progi nagród i listki
// „z zaległością”, kózki na ulicy z ziarnem dnia, normalizacja zapisu i tempo przyjaźni (gracz-symulator).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FESTIVAL_DAY, RANK_HEARTS, SEASONS, SEASON_DAYS, calendarOf } from "../../SowiaFarma/config.js";
import {
  BIRTHDAY_MULTIPLIER,
  FRIENDS,
  FRIEND_IDS,
  GIFT_KINDS,
  GOAT_IDS,
  MAX_PETALS,
  PETALS,
  PETALS_PER_FLOWER,
  REWARD_TEXT,
  THRESHOLDS,
  UNIQUE_REWARDS,
} from "../../SowiaFarma/data/friends.js";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import { POTIONS } from "../../SowiaFarma/data/mine.js";
import { CUSTOMERS, FESTIVAL_TASKS, SHOPS } from "../../SowiaFarma/data/npcs.js";
import { PLANTS } from "../../SowiaFarma/data/plants.js";
import { deliverOrder, festivalToday, joinFestival, mineOpen } from "../../SowiaFarma/sim/economy.js";
import {
  befriend,
  birthdaysOn,
  claimReward,
  flowersFrom,
  flowersOf,
  friendHere,
  friendMet,
  giftPetals,
  giftable,
  giveGift,
  hintOf,
  isBirthday,
  leavesOf,
  matches,
  nextThreshold,
  normalizeFriends,
  petalsOf,
  reactionOf,
  rewardsDue,
  streetGoats,
  talk,
} from "../../SowiaFarma/sim/friends.js";
import { defaultState, loadState, summaryOf } from "../../SowiaFarma/state.js";

const SEASON_INDEX = Object.fromEntries(SEASONS.map((season, index) => [season, index]));
// Dzień urodzin mieszkańca `id` (numer dnia w roku gry).
const birthdayDay = (id) => SEASON_INDEX[FRIENDS[id].birthday.season] * SEASON_DAYS + FRIENDS[id].birthday.day;
// Pierwszy dzień (od `from`), w którym nikt nie ma urodzin — prezenty bez mnożnika.
function ordinaryDay(from = 2) {
  let day = from;
  while (birthdaysOn(day).length) day += 1;
  return day;
}

/** Czy wybieracz z listy rzeczy wskazuje coś, co istnieje w grze. */
function selectorExists(selector) {
  if (selector.endsWith(":*")) return GIFT_KINDS.includes(selector.slice(0, -2));
  if (selector.startsWith("kategoria:")) return PLANTS.some((entry) => entry.category === selector.slice(10));
  if (selector.startsWith("miejsce:")) return PLANTS.some((entry) => entry.place === selector.slice(8));
  return giftable(selector);
}

test("P1 katalog: 12 przyjaciół, sklepy istnieją, urodziny — 3 na porę roku, nigdy w festyn, każde w innym dniu", () => {
  assert.deepEqual(FRIEND_IDS, [
    "klementyna",
    "henio",
    "pola",
    "bartek",
    "flora",
    "ola",
    "bogna",
    "sprezynka",
    "tarcza",
    "magnes",
    "turbo",
    "podwajaczka",
  ]);
  assert.deepEqual(GOAT_IDS, ["sprezynka", "tarcza", "magnes", "turbo", "podwajaczka"]);
  const perSeason = Object.fromEntries(SEASONS.map((season) => [season, 0]));
  const days = new Set();
  for (const id of FRIEND_IDS) {
    const friend = FRIENDS[id];
    assert.ok(friend.name && friend.short && friend.place, id);
    if (friend.shop) assert.equal(SHOPS[friend.shop].npc, friend.short, `${id} stoi przed swoim sklepem`);
    else assert.equal(friend.species, "kozka", `${id} bez sklepu to kózka`);
    const { season, day } = friend.birthday;
    assert.ok(SEASONS.includes(season), id);
    assert.ok(day >= 1 && day <= SEASON_DAYS, id);
    assert.notEqual(day, FESTIVAL_DAY, `${id}: urodziny nie w festyn`);
    perSeason[season] += 1;
    days.add(birthdayDay(id));
    assert.ok(isBirthday(id, birthdayDay(id)), id);
    assert.ok(isBirthday(id, birthdayDay(id) + 112), `${id}: urodziny co roku`);
    assert.equal(isBirthday(id, birthdayDay(id) + 1), false, id);
  }
  assert.deepEqual(Object.values(perSeason), [3, 3, 3, 3]);
  assert.equal(days.size, FRIEND_IDS.length, "każde urodziny w innym dniu");
  // Klienci zamówień z tablicy i gospodarze festynów to przyjaciele (płatki za zamówienia i festyn).
  for (const customer of CUSTOMERS) assert.ok(FRIENDS[customer.id], customer.id);
  for (const task of Object.values(FESTIVAL_TASKS)) assert.ok(FRIEND_IDS.some((id) => FRIENDS[id].short === task.host));
});

test("P1 katalog: ulubione, lubiane i nielubiane istnieją w grze; dymki, podpowiedzi i nagrody dla każdego progu", () => {
  for (const id of FRIEND_IDS) {
    const friend = FRIENDS[id];
    for (const list of ["loved", "liked", "disliked", "secret"]) {
      for (const selector of friend[list] || []) assert.ok(selectorExists(selector), `${id}.${list}: ${selector}`);
    }
    assert.ok(friend.loved.length >= 2, `${id}: co najmniej 2 ulubione`);
    assert.ok(friend.disliked.length >= 1, id);
    assert.ok(friend.hints.length >= 2 && friend.hints.length <= 3, `${id}: 2–3 podpowiedzi`);
    for (const reaction of ["loved", "liked", "neutral", "disliked"]) assert.ok(friend.lines[reaction], id);
    assert.deepEqual(Object.keys(friend.rewards).map(Number), THRESHOLDS, id);
    for (const reward of Object.values(friend.rewards)) {
      if (reward.kind === "wyjatkowa") assert.ok(UNIQUE_REWARDS[reward.unique], `${id}: ${reward.unique}`);
      else assert.ok(REWARD_TEXT[reward.kind], `${id}: ${reward.kind}`);
      if (reward.kind === "znizka") assert.ok(SHOPS[reward.shop] && reward.percent > 0, id);
      for (const key of Object.keys(reward.items || {})) {
        assert.ok(itemInfo(key).name !== key || POTIONS?.[key], `${id}: nagroda ${key} istnieje`);
      }
    }
  }
});

test("P1 niespodzianka: Kozi kalafior tylko w `secret` Klementyny i Bogny — ani słowa w dymkach, podpowiedziach i README", () => {
  const owners = FRIEND_IDS.filter((id) => FRIENDS[id].secret);
  assert.deepEqual(owners, ["klementyna", "bogna"]);
  for (const id of FRIEND_IDS) {
    const friend = FRIENDS[id];
    for (const list of ["loved", "liked", "disliked"]) {
      assert.ok(!friend[list].some((selector) => /koziKalafior/i.test(selector)), `${id}.${list}`);
    }
    const texts = [...friend.hints, ...Object.values(friend.lines)].join(" ");
    assert.doesNotMatch(texts, /kalafior/i, id);
  }
  const readme = readFileSync(new URL("../../SowiaFarma/docs/README.md", import.meta.url), "utf8");
  assert.doesNotMatch(readme, /kalafiorow|Kozi kalafior|Koziego kalafiora/i);
  assert.equal(reactionOf("klementyna", "plon:koziKalafior"), "secret");
  assert.equal(reactionOf("bogna", "plon:koziKalafior:3"), "secret");
  assert.equal(giftPetals("klementyna", "plon:koziKalafior"), PETALS.loved);
});

test("P1 reakcje: kolejność ulubione → nielubiane → lubiane → wspólne (trufla, gołębie piórko) → zwykłe", () => {
  assert.equal(reactionOf("klementyna", "plon:salata"), "loved");
  assert.equal(reactionOf("klementyna", "plon:salata:3"), "loved", "jakość nie zmienia reakcji");
  assert.equal(reactionOf("klementyna", "plon:marchew"), "liked", "wszystkie warzywa");
  assert.equal(reactionOf("klementyna", "plon:chili"), "disliked");
  assert.equal(reactionOf("klementyna", "plon:tulipan"), "neutral");
  assert.equal(reactionOf("henio", "zamek:kielich"), "liked", "zamkowe skarby — cały rodzaj");
  assert.equal(reactionOf("pola", "ruda:miedz"), "loved");
  assert.equal(reactionOf("pola", "ruda:zloto"), "liked");
  assert.equal(reactionOf("pola", "grzyb:kurka"), "disliked");
  assert.equal(reactionOf("bartek", "plon:tulipan"), "disliked", "kwiaty cięte z ogrodu");
  assert.equal(
    reactionOf("bartek", "plon:slonecznik"),
    "neutral",
    "słonecznik rośnie na polu — nie jest cięty z ogrodu",
  );
  assert.equal(reactionOf("flora", "plon:fiolek"), "liked", "kwiaty roślin domowych");
  assert.equal(reactionOf("flora", "plon:storczyk"), "loved");
  assert.equal(reactionOf("flora", "ruda:miedz"), "disliked");
  assert.equal(reactionOf("ola", "las:piorko"), "liked", "piórko z lasu to nie gołębie piórko");
  assert.equal(reactionOf("ola", "piorko"), "disliked", "gołębie piórko — dla wszystkich nielubiane");
  assert.equal(reactionOf("bogna", "trufla"), "liked", "trufla — dla wszystkich lubiana");
  assert.equal(reactionOf("bogna", "plon:salata"), "disliked");
  assert.equal(reactionOf("magnes", "plon:czosnek"), "disliked", "nielubiane wygrywa z „wszystkie warzywa”");
  assert.equal(reactionOf("turbo", "sadzonka:koziLisc"), "liked");
  assert.equal(matches("kategoria:warzywo", "sadzonka:koziLisc"), false, "kategorie i miejsca — tylko plony");
  // Co nadaje się na prezent: plony, sadzonki, łupy, trufla, piórko — nie nasiona, nawozy, urządzenia.
  for (const key of [
    "plon:salata",
    "plon:salata:2",
    "sadzonka:monstera",
    "ruda:miedz",
    "zamek:herb",
    "trufla",
    "piorko",
  ]) {
    assert.equal(giftable(key), true, key);
  }
  for (const key of ["nasiona:salata", "nawoz:jakosc", "zraszacz:1", "strach:1", "plon:nieistnieje", "ruda:nic"]) {
    assert.equal(giftable(key), false, key);
  }
});

test("P1 płatki: 5 płatków = 1 kwiatek, najwyżej 10 kwiatków, nigdy nie maleją, progi nagród raz", () => {
  const state = defaultState("f-przyjazn");
  assert.equal(MAX_PETALS, 50);
  assert.equal(flowersFrom(4), 0);
  assert.equal(flowersFrom(5), 1);
  assert.equal(flowersFrom(999), 10);
  let result = befriend(state, "klementyna", 9, "test");
  assert.deepEqual([result.added, result.after, result.flowers, result.newFlowers], [9, 9, 1, 1]);
  assert.deepEqual(result.thresholds, []);
  result = befriend(state, "klementyna", 1);
  assert.deepEqual([result.flowers, result.thresholds], [2, [2]], "próg 2 kwiatków");
  assert.deepEqual(befriend(state, "klementyna", 0).thresholds, [], "drugi raz — nie");
  assert.equal(befriend(state, "klementyna", -7).added, 0, "bez kar — płatki nie maleją");
  result = befriend(state, "klementyna", 100);
  assert.equal(petalsOf(state, "klementyna"), MAX_PETALS);
  assert.deepEqual(result.thresholds, [4, 6, 8, 10]);
  assert.equal(befriend(state, "klementyna", 3).added, 0, "pełna przyjaźń — nic więcej");
  assert.equal(befriend(state, "nieznajomy", 3), null, "osoby spoza katalogu nie dostają płatków");
  assert.equal(nextThreshold(state, "klementyna"), null);
  assert.equal(nextThreshold(state, "henio"), 2);
});

test("P1 rozmowa: +1 płatek raz dziennie; sklepikarze — gdy ich sklep jest otwarty; kózki — gdy są dziś na ulicy", () => {
  const state = defaultState("f-rozmowa");
  state.day = ordinaryDay(2);
  let result = talk(state, "klementyna");
  assert.deepEqual([result.ok, result.first, result.added], [true, true, PETALS.talk]);
  result = talk(state, "klementyna");
  assert.deepEqual([result.ok, result.first, result.added], [true, false, 0], "druga rozmowa tego dnia — bez płatka");
  state.day += 1;
  assert.equal(talk(state, "klementyna").added, 1, "następnego dnia znowu");
  assert.equal(petalsOf(state, "klementyna"), 2);
  // Flora — od otwarcia Kwiaciarni (Ranga 2), Bogna — od otwarcia kopalni (dzień 29 albo Ranga 2).
  assert.equal(friendMet(state, "flora"), false);
  assert.equal(friendMet(state, "bogna"), false);
  assert.equal(talk(state, "flora").reason, "nie-ma");
  state.town.hearts = RANK_HEARTS[2];
  assert.equal(friendMet(state, "flora"), true);
  assert.equal(talk(state, "flora").ok, true);
  assert.equal(friendMet(state, "bogna"), mineOpen(state), "Bogna — razem z kopalnią (Ranga 2 też ją otwiera)");
  // Kózki: dwie dziennie.
  const here = streetGoats(state);
  assert.equal(here.length, 2);
  for (const id of GOAT_IDS) assert.equal(friendHere(state, id), here.includes(id), id);
  const away = GOAT_IDS.find((id) => !here.includes(id));
  assert.equal(talk(state, away).reason, "nie-ma");
  assert.equal(talk(state, here[0]).ok, true);
  assert.equal(talk(state, "nieznajomy").reason, "nieznany");
});

test("P1 kózki na ulicy: dwie z pięciu, ten sam wybór na dwóch telefonach, solenizantka zawsze, każda bywa w mieście", () => {
  const one = defaultState("f-kozki");
  const two = loadState(JSON.parse(JSON.stringify(one)));
  const seen = new Set();
  for (let day = 1; day <= 112; day += 1) {
    const goats = streetGoats(one, day);
    assert.deepEqual(goats, streetGoats(two, day), `dzień ${day}`);
    assert.equal(new Set(goats).size, goats.length);
    assert.equal(goats.length, 2);
    for (const id of goats) seen.add(id);
    for (const id of GOAT_IDS) if (isBirthday(id, day)) assert.ok(goats.includes(id), `${id} w urodziny`);
  }
  assert.equal(seen.size, GOAT_IDS.length);
  assert.notDeepEqual(
    Array.from({ length: 10 }, (_, index) => streetGoats(one, index + 1).join()),
    Array.from({ length: 10 }, (_, index) => streetGoats(defaultState("f-inne"), index + 1).join()),
    "inna farma — inne kózki",
  );
});

test("P1 prezent: ulubiony +3, lubiany +2, zwykły +1, nielubiany 0, jakość +1, raz dziennie, z plecaka, odkrycie w księdze", () => {
  const state = defaultState("f-prezent");
  state.day = ordinaryDay(2);
  state.bag = { "plon:salata": 2, "plon:marchew:3": 1, "plon:tulipan": 1, "plon:chili:3": 1, "nasiona:salata": 5 };
  assert.equal(giveGift(state, "klementyna", "nasiona:salata").reason, "nie-na-prezent");
  assert.equal(giveGift(state, "klementyna", "plon:jarmuz").reason, "brak");
  let result = giveGift(state, "klementyna", "plon:salata");
  assert.deepEqual([result.ok, result.reaction, result.petals, result.added], [true, "loved", 3, 3]);
  assert.equal(result.line, FRIENDS.klementyna.lines.loved);
  assert.equal(state.bag["plon:salata"], 1, "zabiera jedną sztukę");
  assert.equal(giveGift(state, "klementyna", "plon:salata").reason, "juz-dzis");
  assert.equal(state.bag["plon:salata"], 1, "drugi prezent tego dnia nic nie zabiera");
  assert.deepEqual(state.friends.klementyna.known, ["plon:salata"]);
  const expected = [
    ["plon:marchew:3", "liked", PETALS.liked + PETALS.quality],
    ["plon:tulipan", "neutral", PETALS.neutral],
    ["plon:chili:3", "disliked", 0],
  ];
  for (const [key, reaction, petals] of expected) {
    state.day = ordinaryDay(state.day + 1);
    result = giveGift(state, "klementyna", key);
    assert.deepEqual([result.reaction, result.petals], [reaction, petals], key);
  }
  assert.deepEqual(state.friends.klementyna.known, ["plon:salata", "plon:marchew", "plon:tulipan", "plon:chili"]);
  assert.equal(state.friends.klementyna.gifts, 4);
  assert.equal(petalsOf(state, "klementyna"), 3 + 3 + 1 + 0);
  assert.equal(state.bag["nasiona:salata"], 5);
});

test("P1 urodziny: prezent ×2 (także z jakością), nielubiany dalej 0; kto ma urodziny którego dnia", () => {
  const state = defaultState("f-urodziny");
  state.day = birthdayDay("klementyna");
  assert.deepEqual(birthdaysOn(state.day), ["klementyna"]);
  assert.equal(calendarOf(state.day).season, "lato");
  state.bag = { "plon:jarmuz:2": 1 };
  const result = giveGift(state, "klementyna", "plon:jarmuz:2");
  assert.equal(result.birthday, true);
  assert.equal(result.petals, (PETALS.loved + PETALS.quality) * BIRTHDAY_MULTIPLIER);
  assert.equal(giftPetals("klementyna", "plon:chili", { birthday: true }), 0);
  assert.equal(giftPetals("klementyna", "plon:marchew", { birthday: true }), PETALS.liked * BIRTHDAY_MULTIPLIER);
});

test("P1 zamówienie z tablicy: +1 płatek dla zamawiającego; festyn: +3 płatki dla gospodarza (raz na festyn)", () => {
  const state = defaultState("f-zamowienia");
  state.town.orders = [
    { id: "z1", who: "turbo", name: "Kózka Turbo", item: "plon:groszek", count: 3, reward: 50, hearts: 1, day: 1 },
  ];
  state.bag = { "plon:groszek": 3 };
  const result = deliverOrder(state, "z1");
  assert.equal(result.ok, true);
  assert.equal(result.friend.id, "turbo");
  assert.equal(petalsOf(state, "turbo"), PETALS.order);
  for (const [index, season] of SEASONS.entries()) {
    const festive = defaultState("f-festyn");
    festive.day = index * SEASON_DAYS + FESTIVAL_DAY;
    const festival = festivalToday(festive);
    const wants = FESTIVAL_TASKS[season].wants;
    for (const [key, count] of Object.entries(wants.items || {})) festive.bag[key] = count;
    const sample = { kwiat: "plon:tulipan", warzywo: "plon:marchew" };
    for (const [category, count] of Object.entries(wants.anyCategory || {})) festive.bag[sample[category]] = count;
    const joined = joinFestival(festive);
    assert.equal(joined.ok, true, season);
    const host = FRIEND_IDS.find((id) => FRIENDS[id].short === festival.host);
    assert.equal(joined.friend.id, host);
    assert.equal(petalsOf(festive, host), PETALS.festival, season);
    assert.equal(joinFestival(festive).ok, false);
    assert.equal(petalsOf(festive, host), PETALS.festival, `${season}: drugi raz — bez płatków`);
  }
});

test("P1 nagrody i listki: każdy próg raz, nagrody „z zaległością” (dopisane później dochodzą), listek za każdy próg", () => {
  const state = defaultState("f-nagrody");
  befriend(state, "henio", 4 * PETALS_PER_FLOWER);
  befriend(state, "pola", 2 * PETALS_PER_FLOWER);
  assert.equal(leavesOf(state), 3, "Henio 2 + 4, Pola 2");
  assert.deepEqual(
    rewardsDue(state).map((entry) => entry.id),
    ["henio:2", "henio:4", "pola:2"],
  );
  assert.equal(claimReward(state, "henio:2"), true);
  assert.equal(claimReward(state, "henio:2"), false, "drugi raz — nie");
  assert.equal(claimReward(state, "henio:3"), false, "nie ma takiego progu");
  assert.equal(claimReward(state, "nieznajomy:2"), false);
  assert.deepEqual(
    rewardsDue(state).map((entry) => entry.id),
    ["henio:4", "pola:2"],
  );
  // Zapis z nagrodą 2 odebraną dawno temu i z 6 kwiatkami — nagrody 4 i 6 czekają (z zaległością).
  const old = loadState({ ...defaultState("f-stary"), friends: { bartek: { petals: 30, got: ["bartek:2"] } } });
  assert.deepEqual(
    rewardsDue(old).map((entry) => entry.id),
    ["bartek:4", "bartek:6"],
  );
  assert.equal(rewardsDue(old)[0].reward.kind, "znizka");
  assert.equal(leavesOf(old), 3);
  // Wszyscy z pełną przyjaźnią — 60 listków.
  const full = defaultState("f-pelna");
  for (const id of FRIEND_IDS) befriend(full, id, MAX_PETALS);
  assert.equal(leavesOf(full), FRIEND_IDS.length * THRESHOLDS.length);
  assert.equal(summaryOf(full).friends, FRIEND_IDS.length);
  assert.equal(summaryOf(full).leaves, 60);
});

test("P1 zapis: pole `friends` w nowej farmie, normalizacja złego zapisu, nieznane osoby i pola zostają", () => {
  const fresh = defaultState("f-zapis");
  assert.deepEqual(fresh.friends, {});
  const summary = summaryOf(fresh);
  assert.deepEqual([summary.friends, summary.leaves, summary.petals, summary.gifts], [0, 0, 0, 0]);
  assert.deepEqual(loadState({ ...fresh, friends: "zepsute" }).friends, {});
  const odd = loadState({
    ...fresh,
    friends: {
      klementyna: {
        petals: 999,
        talk: -3,
        gift: "x",
        gifts: 2.7,
        known: ["plon:salata", 5, "plon:salata"],
        got: ["klementyna:2", "henio:2"],
        nowe: 1,
      },
      henio: { petals: -4 },
      pola: "zepsute",
      wiesław: { petals: 12, cokolwiek: true },
    },
  });
  assert.deepEqual(odd.friends.klementyna, {
    petals: MAX_PETALS,
    talk: 0,
    gift: 0,
    gifts: 2,
    known: ["plon:salata"],
    got: ["klementyna:2"],
    nowe: 1,
    // P4c: zapis sprzed spadku przyjaźni — tydzień spokoju od dnia wczytania, najlepsza przyjaźń = obecne płatki.
    lastGift: fresh.day,
    best: MAX_PETALS,
  });
  assert.equal(odd.friends.henio.petals, 0);
  assert.equal("pola" in odd.friends, false);
  assert.deepEqual(odd.friends["wiesław"], { petals: 12, cokolwiek: true }, "osoba z nowszej wersji gry zostaje");
  // Zapis → wczytanie nic nie zmienia.
  const state = defaultState("f-zapis");
  state.day = ordinaryDay(2);
  state.bag = { "plon:salata": 1 };
  talk(state, "klementyna");
  giveGift(state, "klementyna", "plon:salata");
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(loaded.friends, state.friends);
  assert.equal(giveGift(loaded, "klementyna", "plon:salata").reason, "juz-dzis", "po wczytaniu dalej raz dziennie");
  assert.deepEqual(normalizeFriends(undefined), {});
  // Podpowiedź dnia — ta sama na dwóch telefonach.
  assert.equal(hintOf(state, "henio"), hintOf(loaded, "henio"));
  assert.ok(FRIENDS.henio.hints.includes(hintOf(state, "henio")));
});

test("P1 tempo (gracz-symulator): codziennie rozmowa i ulubiony prezent — pełna przyjaźń po ok. 13 dniach; same rozmowy — 50", () => {
  const daysTo = (key) => {
    const state = defaultState("f-tempo");
    state.day = 40; // lato, po urodzinach Klementyny — bez mnożnika
    let days = 0;
    while (flowersOf(state, "klementyna") < 10 && days < 100) {
      while (isBirthday("klementyna", state.day)) state.day += 1;
      talk(state, "klementyna");
      if (key) {
        state.bag[key] = 1;
        giveGift(state, "klementyna", key);
      }
      state.day += 1;
      days += 1;
    }
    return days;
  };
  assert.equal(daysTo("plon:salata"), 13, "ulubiony (+3) i rozmowa (+1)");
  assert.equal(daysTo("plon:marchew"), 17, "lubiany (+2)");
  assert.equal(daysTo("plon:tulipan"), 25, "zwykły (+1)");
  assert.equal(daysTo(null), 50, "same rozmowy");
  // Pierwszy list (2 kwiatki) z ulubionymi prezentami — po 3 dniach.
  const state = defaultState("f-tempo");
  state.day = 40;
  for (let day = 0; day < 3; day += 1) {
    talk(state, "klementyna");
    state.bag["plon:salata"] = 1;
    giveGift(state, "klementyna", "plon:salata");
    state.day += 1;
  }
  assert.equal(flowersOf(state, "klementyna"), 2);
});
