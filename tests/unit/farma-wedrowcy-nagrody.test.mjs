// Sowia Farma — nagrody za przyjaźń z wędrownymi gośćmi, etap P5c-1 (Analiza 9, rozdz. 10.7): listy za 4 kwiatki
// (zniżka 10% na kramie gościa; u Gabrysi skup o 10% drożej), za 6 (gość odkłada ozdobę ze swojego kramu — stoi od
// razu, gdy miejsce puste; gdy Sówka ma wszystkie — prezent jak za 2) i za 8 (wizyty „na dodatek”: jeden dzień
// w dłuższej przerwie między wizytami, nigdy w festyn, ten sam kalendarz na dwóch telefonach). Za 10 — wyjątkowa ozdoba (P5c-2, farma-wedrowcy-ozdoby-10).
import assert from "node:assert/strict";
import { test } from "node:test";
import { FESTIVAL_DAY, calendarOf } from "../../SowiaFarma/config.js";
import { FRIEND_LETTERS } from "../../SowiaFarma/data/dialogues.js";
import { PETALS_PER_FLOWER } from "../../SowiaFarma/data/friends.js";
import { DECOR } from "../../SowiaFarma/data/items.js";
import { STALLS, VISITOR_EXTRA, VISITOR_IDS } from "../../SowiaFarma/data/visitors.js";
import { befriend, friendLetters, rewardsDue } from "../../SowiaFarma/sim/friends.js";
import { concert, kramBuy, kramOffers, kramPerk, kramSell, visitorDecor } from "../../SowiaFarma/sim/kram.js";
import {
  extraVisits,
  nextVisitFor,
  nextVisitOf,
  oftenGuests,
  upcomingFor,
  visitFor,
  visitOn,
  visitorOn,
  visitsBetween,
  visitsFor,
} from "../../SowiaFarma/sim/visitors.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { wandererText } from "../../SowiaFarma/ui/friends.js";
import { friendLetterCards, nextVisitorsText, wandererLines } from "../../SowiaFarma/ui/texts.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const SEED = "f-wedr-nagrody";

/** Farma z Dziupakami w dniu `day`. */
function farm(day = 1, seed = SEED) {
  const state = loadState(defaultState(seed));
  state.day = day;
  state.money = 10000;
  return state;
}

/** Przyjaźń z gościem `who` do `flowers` kwiatków i listy rano. → zdarzenia listów. */
function friendsTo(state, who, flowers) {
  befriend(state, who, flowers * PETALS_PER_FLOWER, "test");
  return friendLetters(state);
}

test("P5c-1 listy gości za 4 / 6 / 8 kwiatków: treść bez emoji, „Od dziś” przy 4 i 8; od P5c-2 także za 10", () => {
  for (const who of VISITOR_IDS) {
    for (const need of [4, 6, 8]) {
      const letter = FRIEND_LETTERS[who][need];
      assert.ok(letter?.text?.length > 40, `${who}:${need}`);
      assert.doesNotMatch(letter.text, EMOJI);
      if (need !== 6) assert.match(letter.gain, /^Od dziś/, `${who}:${need}`);
    }
    const state = farm(30);
    const events = friendsTo(state, who, 10);
    assert.deepEqual(
      events.map((event) => [event.threshold, event.kind]),
      [
        [2, "list"],
        [4, "znizka-kram"],
        [6, "odklada"],
        [8, "czesciej"],
        [10, "wyjatkowa"],
      ],
      who,
    );
    assert.deepEqual(rewardsDue(state), []);
    const cards = friendLetterCards(events);
    assert.equal(cards.length, 5);
    assert.match(cards[1].gain, /10%/);
    assert.match(cards[3].gain, /dodatkowy dzień/);
  }
});

test("P5c-1 odłożona ozdoba (6 kwiatków): pierwsza, której Sówka nie ma — stoi od razu; potem prezent jak za 2", () => {
  const state = farm(30);
  // Wiesław: kryształowa ławka już kupiona — odkłada latarnię górniczą, która staje w chatce (lampy jeszcze nie ma).
  state.decor.owned.push("lawka:krysztalowa");
  const events = friendsTo(state, "wieslaw", 6);
  const six = events.find((event) => event.threshold === 6);
  assert.equal(six.decor, "lampa:gornicza");
  assert.ok(state.decor.owned.includes("lampa:gornicza"));
  assert.equal(state.decor.lampa, "lampa:gornicza");
  const card = friendLetterCards([six])[0];
  assert.equal(card.gain, "Stara latarnia górnicza — w domu! Zmienisz to w Przytulnym Gniazdku.");
  // Gdy miejsce zajęte — ozdoba czeka w Gniazdku (nie zmienia ustawionej).
  const busy = farm(30);
  busy.decor.owned.push("dywan:okragly");
  busy.decor.dywan = "dywan:okragly";
  busy.decor.owned.push("lampa:gornicza", "lawka:krysztalowa");
  const all = friendsTo(busy, "wieslaw", 6).find((event) => event.threshold === 6);
  assert.equal(all.decor, undefined, "Wiesław nie ma już nic do odłożenia");
  assert.deepEqual(all.items, { "ruda:miedz": 3 });
  const gabi = friendsTo(busy, "gabrysia", 6).find((event) => event.threshold === 6);
  assert.equal(gabi.decor, "latarenki:lampiony");
  assert.equal(busy.decor.latarenki, "latarenki:lampiony");
  const rug = farm(30);
  rug.decor.owned.push("dywan:okragly", "latarenki:lampiony");
  rug.decor.dywan = "dywan:okragly";
  assert.equal(friendsTo(rug, "gabrysia", 6).find((event) => event.threshold === 6).decor, "dywan:orientalny");
  assert.equal(rug.decor.dywan, "dywan:okragly", "ustawiony dywan zostaje");
  assert.ok(rug.decor.owned.includes("dywan:orientalny"));
  for (const who of VISITOR_IDS) assert.ok(visitorDecor(who).length >= 2, who);
});

test("P5c-1 zniżka na kramie (4 kwiatki): 10% taniej towar, koncert i ozdoby; u Gabrysi skup o 10% drożej", () => {
  const at = (who) => {
    const state = farm(1);
    state.day = nextVisitOf(SEED, who, 1).from;
    return state;
  };
  // Bazyli: miód 70 → 63, ozdoby 600 → 540.
  const bee = at("bazyli");
  const honey = () => kramOffers(bee).find((offer) => offer.key === "miod");
  assert.equal(kramPerk(bee, "bazyli"), 0);
  assert.equal(honey().price, 70);
  assert.equal(honey().full, undefined);
  friendsTo(bee, "bazyli", 4);
  assert.equal(kramPerk(bee, "bazyli"), 10);
  assert.deepEqual([honey().price, honey().full], [63, 70]);
  const lavender = kramOffers(bee).find((offer) => offer.key === "rabatka:lawenda");
  assert.deepEqual([lavender.price, lavender.full], [540, 600]);
  const money = bee.money;
  assert.ok(kramBuy(bee, "miod").ok);
  assert.equal(bee.money, money - 63);
  // Zniżka jest tylko u tego gościa.
  assert.equal(kramPerk(bee, "aurora"), 0);
  // Fryderyk: koncert 120 → 108.
  const cricket = at("fryderyk");
  friendsTo(cricket, "fryderyk", 4);
  cricket.areas.pole.tiles[0] = { t: "grzadka", plant: "rzodkiewka", age: 1, boost: 0 };
  assert.equal(kramOffers(cricket).find((offer) => offer.kind === "concert").price, 108);
  const before = cricket.money;
  assert.ok(concert(cricket).ok);
  assert.equal(cricket.money, before - 108);
  // Gabrysia: skup różowego kryształu 8 → 9 (o 10% drożej, w górę), ozdoby taniej.
  const magpie = at("gabrysia");
  magpie.bag["krysztal:rozowy"] = 2;
  const sell = () => kramOffers(magpie).find((offer) => offer.key === "krysztal:rozowy");
  assert.equal(sell().price, 8);
  friendsTo(magpie, "gabrysia", 4);
  assert.deepEqual([sell().price, sell().full], [9, 8]);
  const cash = magpie.money;
  assert.equal(kramSell(magpie, "krysztal:rozowy", 2).money, 18);
  assert.equal(magpie.money, cash + 18);
  assert.equal(kramOffers(magpie).find((offer) => offer.key === "dywan:orientalny").price, 540);
  assert.equal(STALLS.gabrysia.kind, "skup");
});

test("P5c-1 częstsze wizyty (8 kwiatków): jeden dzień w dłuższej przerwie, bez festynu, plan zwykłych wizyt bez zmian", () => {
  const state = farm(1);
  assert.deepEqual(oftenGuests(state), []);
  assert.deepEqual(extraVisits(SEED, 1, 400, []), []);
  const base = visitsBetween(SEED, 1, 400).map((visit) => ({ ...visit }));
  friendsTo(state, "aurora", 8);
  assert.deepEqual(oftenGuests(state), ["aurora"]);
  const extras = extraVisits(SEED, 1, 400, oftenGuests(state));
  assert.ok(extras.length >= 10, `wizyt na dodatek: ${extras.length}`);
  const plain = visitsBetween(SEED, 1, 400);
  for (const extra of extras) {
    assert.equal(extra.who, "aurora");
    assert.equal(extra.from, extra.to);
    assert.equal(extra.extra, true);
    assert.notEqual(calendarOf(extra.from).seasonDay, FESTIVAL_DAY);
    // W przerwie: dzień przed i dzień po są wolne, a goście tuż obok to nie Aurora.
    for (const day of [extra.from - 1, extra.from, extra.from + 1]) assert.equal(visitOn(SEED, day), null, `${day}`);
    const before = plain.filter((visit) => visit.to < extra.from).at(-1);
    const after = plain.find((visit) => visit.from > extra.from);
    assert.ok(after.from - before.to - 1 >= VISITOR_EXTRA.gap);
    assert.notEqual(before.who, "aurora");
    assert.notEqual(after.who, "aurora");
  }
  assert.deepEqual(
    visitsBetween(SEED, 1, 400).map((visit) => ({ ...visit })),
    base,
    "zwykłe wizyty się nie zmieniają",
  );
  // visitFor / visitorOn / visitsFor / nextVisitFor / upcomingFor widzą wizytę na dodatek.
  const [first] = extras.filter((extra) => extra.from > 10);
  assert.deepEqual(visitFor(state, first.from), first);
  assert.equal(visitorOn(state, first.from), "aurora");
  assert.ok(visitsFor(state, first.from - 3, first.from + 3).some((visit) => visit.extra));
  assert.equal(nextVisitFor(state, "aurora", first.from).from, first.from);
  assert.deepEqual(upcomingFor(state, first.from, 1), [first]);
  // Dwóch gości z nagrodą: dni Aurory zostają dniami na dodatek (ktoś przyjedzie), a dochodzą dni obok jej wizyt.
  friendsTo(state, "wieslaw", 8);
  const both = extraVisits(SEED, 1, 400, oftenGuests(state));
  for (const extra of extras)
    assert.ok(
      both.some((visit) => visit.from === extra.from),
      `${extra.from}`,
    );
  assert.ok(both.length > extras.length);
  assert.equal(new Set(both.map((extra) => extra.who)).size, 2);
  // Ten sam kalendarz w świeżym module (drugi telefon).
  return import("../../SowiaFarma/sim/visitors.js?telefon-p5c").then((fresh) => {
    assert.deepEqual(
      fresh.extraVisits(SEED, 1, 400, ["aurora", "wieslaw"]).map((visit) => ({ ...visit })),
      both.map((visit) => ({ ...visit })),
    );
  });
});

test("P5c-1 teksty wizyty na dodatek: Poranek, kalendarz, księga", () => {
  const state = farm(1);
  friendsTo(state, "fryderyk", 8);
  const [extra] = extraVisits(SEED, 20, 400, ["fryderyk"]);
  state.day = extra.from;
  assert.deepEqual(wandererLines(state)[0], {
    id: "fryderyk",
    when: "dodatek",
    text: "Na Placu wędrowców jest Świerszcz Fryderyk — tylko dziś, specjalnie dla Ciebie! Porozmawiaj i zajrzyj na kram.",
  });
  assert.match(nextVisitorsText(state), /Świerszcz Fryderyk — tylko dziś/);
  assert.equal(wandererText(state, "fryderyk"), "Na Placu wędrowców: tylko dziś — specjalnie dla Ciebie.");
  state.day = extra.from - 1;
  const tomorrow = wandererLines(state).find((line) => line.when === "jutro");
  assert.equal(
    tomorrow.text,
    "Jutro na Plac wędrowców przyjeżdża Świerszcz Fryderyk — na jeden dzień, specjalnie dla Ciebie.",
  );
  assert.match(wandererText(state, "fryderyk"), /jutro \(dzień \d+, na jeden dzień\)/);
  // Kram działa w dniu na dodatek (koncert).
  state.day = extra.from;
  assert.ok(kramOffers(state).some((offer) => offer.kind === "concert"));
  assert.ok(DECOR["wiatrowskaz:skrzypce"]);
});
