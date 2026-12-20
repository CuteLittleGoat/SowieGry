// Sowia Farma — prezenty i urodziny (Analiza 9, rozdz. 10.3 i 10.5; etap P3): znaczki nad postaciami na ulicy
// (prezent / balonik), odkryte gusta do księgi, urodziny znanych osób (Poranek, kalendarz, podpowiedź na ulicy), teksty
// płatków za prezent, co trafia do wyboru prezentu, rysunki znaczków bez błędów i ikonki SVG bez pustych węzłów.
import assert from "node:assert/strict";
import { test } from "node:test";
import { RANK_HEARTS, SEASONS, SEASON_DAYS } from "../../SowiaFarma/config.js";
import { FRIENDS, FRIEND_IDS } from "../../SowiaFarma/data/friends.js";
import { balloonMark, giftMark } from "../../SowiaFarma/render/town.js";
import {
  birthdayFriends,
  giveGift,
  streetMarks,
  streetPeople,
  talk,
  tastesOf,
  upcomingBirthdays,
} from "../../SowiaFarma/sim/friends.js";
import { defaultState } from "../../SowiaFarma/state.js";
import { FRIEND_ICONS } from "../../SowiaFarma/ui/friend-icons.js";
import { GENITIVE, TASTE, giftGainText, giftItems } from "../../SowiaFarma/ui/friends.js";
import { birthdayLines, hintFor, nextBirthdaysText } from "../../SowiaFarma/ui/texts.js";

const EMOJI = /\p{Extended_Pictographic}/u;
// Dzień urodzin mieszkańca `id` (numer dnia w roku gry).
const birthdayDay = (id) => SEASONS.indexOf(FRIENDS[id].birthday.season) * SEASON_DAYS + FRIENDS[id].birthday.day;

// Świeża farma z serduszkami miasteczka i dniem.
const fresh = ({ hearts = 0, day = 2 } = {}) => {
  const state = defaultState("f-prezenty");
  state.town.hearts = hearts;
  state.day = day;
  return state;
};

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  return {
    calls,
    fill: () => (calls.fill += 1),
    stroke: noop,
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
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
  };
}

test("P3 znaczki na ulicy: prezent nad każdym, kto dziś nic nie dostał, balonik w urodziny (cały dzień), Henio w wodzie", () => {
  const day = birthdayDay("klementyna");
  const state = fresh({ hearts: RANK_HEARTS[2], day });
  const marks = streetMarks(state);
  const people = streetPeople(state);
  assert.equal(marks.length, people.length + 1, "wszyscy na ulicy i Henio");
  assert.deepEqual(
    marks.find((mark) => mark.id === "klementyna"),
    { id: "klementyna", x: 2, y: 5, mark: "balloon", whale: false },
  );
  assert.ok(marks.filter((mark) => mark.id !== "klementyna").every((mark) => mark.mark === "gift"));
  const henio = marks.find((mark) => mark.id === "henio");
  assert.equal(henio.whale, true);
  assert.equal(marks.filter((mark) => people.find((person) => person.goat && person.id === mark.id)).length, 2);
  // Prezent: znaczek znika (tylko do końca dnia); balonik zostaje przez całe urodziny.
  state.bag["plon:marchew"] = 3;
  assert.equal(giveGift(state, "pola", "plon:marchew").ok, true);
  assert.equal(
    streetMarks(state).some((mark) => mark.id === "pola"),
    false,
  );
  assert.equal(giveGift(state, "klementyna", "plon:marchew").ok, true);
  assert.equal(streetMarks(state).find((mark) => mark.id === "klementyna").mark, "balloon");
  state.day += 1;
  assert.equal(streetMarks(state).find((mark) => mark.id === "pola").mark, "gift", "następnego dnia — znowu");
  assert.equal(streetMarks(state).find((mark) => mark.id === "klementyna").mark, "gift");
  // Sama rozmowa nie zdejmuje znaczka prezentu.
  talk(state, "bartek");
  assert.equal(streetMarks(state).find((mark) => mark.id === "bartek").mark, "gift");
});

test("P3 gusta do księgi: tylko z podarowanych rzeczy — ulubione na swoich miejscach („?”), lubiane, nielubiane, niespodzianka", () => {
  const state = fresh();
  const empty = tastesOf(state, "klementyna");
  const slots = FRIENDS.klementyna.loved.map(() => null);
  assert.deepEqual(empty, { loved: slots, liked: [], disliked: [] });
  state.bag = { "plon:salata": 2, "plon:marchew:2": 1, "plon:chili": 1, "plon:tulipan": 1 };
  giveGift(state, "klementyna", "plon:salata");
  state.day += 1;
  giveGift(state, "klementyna", "plon:marchew:2");
  state.day += 1;
  giveGift(state, "klementyna", "plon:chili");
  state.day += 1;
  giveGift(state, "klementyna", "plon:tulipan");
  const tastes = tastesOf(state, "klementyna");
  assert.deepEqual(tastes.loved, slots.with(1, "plon:salata"), "sałata — druga na liście ulubionych");
  assert.deepEqual(tastes.liked, ["plon:marchew"], "jakość nie ma znaczenia (klucz bez gwiazdek)");
  assert.deepEqual(tastes.disliked, ["plon:chili"]);
  assert.equal(
    [...tastes.loved, ...tastes.liked, ...tastes.disliked].includes("plon:tulipan"),
    false,
    "zwykłe — bez znaczka",
  );
  // Niespodzianka trafia do ulubionych dopiero, gdy Sówka sama ją podaruje.
  const secret = FRIENDS.klementyna.secret[0];
  state.day += 1;
  state.bag[secret] = 1;
  assert.equal(giveGift(state, "klementyna", secret).reaction, "secret");
  assert.deepEqual(tastesOf(state, "klementyna").loved, [...slots.with(1, "plon:salata"), secret]);
  assert.deepEqual(tastesOf(state, "nikt"), { loved: [], liked: [], disliked: [] });
  for (const id of FRIEND_IDS) assert.equal(tastesOf(state, id).loved.length >= FRIENDS[id].loved.length, true);
});

test("P3 urodziny znanych osób: Poranek (dziś i jutro), najbliższe w kalendarzu, podpowiedź na ulicy", () => {
  // Flora (Kwiaciarnia — Ranga 2) jeszcze nieznana: jej urodzin nie ma ani w Poranku, ani w kalendarzu.
  const flora = fresh({ day: birthdayDay("flora") });
  assert.deepEqual(birthdayFriends(flora), []);
  assert.deepEqual(birthdayLines(flora), []);
  flora.town.hearts = RANK_HEARTS[2];
  assert.deepEqual(birthdayFriends(flora), ["flora"]);
  const day = birthdayDay("klementyna");
  const state = fresh({ day });
  assert.deepEqual(birthdayLines(state), [
    {
      id: "klementyna",
      icon: "balloon",
      text: "Dziś urodziny ma Koza Klementyna (Kozi Sklepik) — prezent liczy się podwójnie!",
    },
  ]);
  state.day = day - 1;
  assert.deepEqual(birthdayLines(state), [
    { id: "klementyna", icon: "gift", text: "Jutro urodziny ma Koza Klementyna — przygotuj prezent!" },
  ]);
  for (let at = 1; at <= SEASON_DAYS * 4; at += 1) {
    state.day = at;
    for (const line of birthdayLines(state)) assert.doesNotMatch(line.text, EMOJI);
  }
  // Kalendarz: dwie najbliższe (0 — dziś), przy remisie kolejność katalogu.
  const start = fresh({ day: 1 });
  assert.deepEqual(upcomingBirthdays(start, 1), [
    { id: "sprezynka", days: 4 },
    { id: "pola", days: 14 },
  ]);
  assert.equal(
    nextBirthdaysText(start),
    "Najbliższe urodziny: Kózka Sprężynka — za 4 dni (5. dzień wiosny); Pójdźka Pola — za 14 dni (15. dzień wiosny).",
  );
  start.day = birthdayDay("pola") - 1;
  assert.match(nextBirthdaysText(start), /^Najbliższe urodziny: Pójdźka Pola — jutro \(15\. dzień wiosny\)/);
  start.day = birthdayDay("pola");
  assert.match(nextBirthdaysText(start), /^Najbliższe urodziny: Pójdźka Pola — dziś!/);
  // Podpowiedź na ulicy: urodziny osoby bez prezentu, po prezencie — zwykła.
  state.day = day;
  assert.equal(
    hintFor(state, { place: "miasto" }),
    "Dziś urodziny ma Koza Klementyna! Daj prezent — w urodziny liczy się podwójnie.",
  );
  state.bag["plon:salata"] = 1;
  giveGift(state, "klementyna", "plon:salata");
  assert.match(hintFor(state, { place: "miasto" }), /^Stuknij sklep/);
});

test("P3 wybór prezentu i teksty: tylko rzeczy na prezent, płatki z odmianą, urodziny, nielubiany, pełna przyjaźń", () => {
  assert.deepEqual(
    giftItems({
      "nasiona:marchew": 5,
      "plon:marchew": 2,
      "nawoz:jakosc": 1,
      "zraszacz:1": 1,
      trufla: 1,
      "sadzonka:monstera": 1,
      "ruda:miedz": 3,
      "plon:salata": 0,
    }),
    { "plon:marchew": 2, trufla: 1, "sadzonka:monstera": 1, "ruda:miedz": 3 },
  );
  assert.deepEqual(giftItems(undefined), {});
  assert.equal(giftGainText({ petals: 3, added: 3 }), "+3 płatki przyjaźni");
  assert.equal(giftGainText({ petals: 1, added: 1 }), "+1 płatek przyjaźni");
  assert.equal(giftGainText({ petals: 6, added: 6, birthday: true }), "+6 płatków przyjaźni — podwójnie, bo urodziny!");
  assert.equal(giftGainText({ petals: 0, added: 0 }), "Tym razem bez płatka — następnym razem coś innego!");
  assert.equal(giftGainText({ petals: 3, added: 0 }), "Pełna przyjaźń — 10 z 10 kwiatków!");
  assert.equal(giftGainText({ petals: 3, added: 2 }), "+2 płatki przyjaźni", "do sufitu 50 płatków");
  for (const id of FRIEND_IDS) assert.ok(GENITIVE[id], id);
  for (const taste of ["loved", "liked", "disliked"]) assert.match(TASTE[taste].icon(), /stroke="#3b2f4a"/);
});

test("P3 rysunki: znaczki prezentu i balonika bez błędów; ikonki SVG w jednej linii", () => {
  for (const draw of [giftMark, balloonMark]) {
    const context = fakeContext();
    draw(context, 2.5, 4.5);
    assert.equal(context.calls.bad, 0);
    assert.ok(context.calls.fill >= 3);
  }
  for (const [name, icon] of Object.entries(FRIEND_ICONS)) {
    const svg = icon();
    assert.equal(svg.includes("\n"), false, name);
    assert.doesNotMatch(svg, />\s+</, name);
  }
});
