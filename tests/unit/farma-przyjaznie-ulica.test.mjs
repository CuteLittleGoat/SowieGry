// Sowia Farma — przyjaciele na ulicy Sowiogrodu i rozmowa (Analiza 9, rozdz. 10.1 i 10.5; etap P2): sklepikarze na
// bruku obok drzwi (tylko otwarte sklepy), dwie kózki dnia, kafelki postaci zajęte (Sówka staje obok), wolny kafelek
// przed drzwiami i wolny środkowy rząd ulicy, dymki (urodziny, podpowiedzi, pora roku, pogoda, przyjaźń — dla każdej
// osoby, bez emoji i bez niespodzianki), urodziny „za ile dni”, ikonki SVG przyjaźni (kontur, bez emoji), portrety
// i ulica rysują się bez błędów, teksty księgi.
import assert from "node:assert/strict";
import { test } from "node:test";
import { RANK_HEARTS, SEASONS, SEASON_DAYS, YEAR_DAYS } from "../../SowiaFarma/config.js";
import { DIALOGUES, FRIEND_LEVELS, WEATHER_LINES } from "../../SowiaFarma/data/dialogues.js";
import { FRIENDS, FRIEND_IDS, MAX_PETALS, THRESHOLDS } from "../../SowiaFarma/data/friends.js";
import { GOAT_SPOTS, NPC_SPOTS, PORT_X, TOWN } from "../../SowiaFarma/data/town.js";
import { paintPortrait } from "../../SowiaFarma/render/portraits.js";
import { drawTown } from "../../SowiaFarma/render/town.js";
import { mineOpen } from "../../SowiaFarma/sim/economy.js";
import {
  befriend,
  daysToBirthday,
  dialogueOf,
  friendLevel,
  isBirthday,
  personAt,
  streetGoats,
  streetPeople,
} from "../../SowiaFarma/sim/friends.js";
import { defaultState } from "../../SowiaFarma/state.js";
import { FRIEND_ICONS, flowerBody, flowerRow } from "../../SowiaFarma/ui/friend-icons.js";
import { birthdayText, lockedText, rewardText } from "../../SowiaFarma/ui/friends.js";
import { hintFor } from "../../SowiaFarma/ui/texts.js";
import { spotAt, standTile, walkable } from "../../SowiaFarma/world/tilemap.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const SEASON_INDEX = Object.fromEntries(SEASONS.map((season, index) => [season, index]));
// Dzień urodzin mieszkańca `id` (numer dnia w roku gry).
const birthdayDay = (id) => SEASON_INDEX[FRIENDS[id].birthday.season] * SEASON_DAYS + FRIENDS[id].birthday.day;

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
    fillText: noop,
    fillRect: noop,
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
    clip: noop,
    setTransform: noop,
    createRadialGradient: (...values) => (check(...values), { addColorStop: noop }),
    createLinearGradient: (...values) => (check(...values), { addColorStop: noop }),
  };
}

// Świeża farma z serduszkami miasteczka i dniem.
const townState = ({ hearts = 0, day = 2 } = {}) => {
  const state = defaultState("f-ulica");
  state.town.hearts = hearts;
  state.day = day;
  return state;
};

test("P2 ulica: sklepikarze na bruku obok drzwi tylko przy otwartym sklepie, kózki dnia na swoich miejscach", () => {
  const closed = streetPeople(townState()).map((person) => person.id);
  assert.deepEqual(
    closed.filter((id) => !FRIENDS[id].species.startsWith("kozka")),
    ["klementyna", "pola", "bartek"],
    "na początku: Klementyna, Pola, Bartek (Gniazdko od Rangi 1, Kwiaciarnia od Rangi 2, Kuźnia z kopalnią)",
  );
  const state = townState({ hearts: RANK_HEARTS[2], day: 31 });
  assert.ok(mineOpen(state));
  const people = streetPeople(state);
  const shopkeepers = people.filter((person) => !person.goat);
  assert.deepEqual(
    shopkeepers.map((person) => person.id),
    Object.keys(NPC_SPOTS),
  );
  const goats = people.filter((person) => person.goat);
  assert.deepEqual(
    goats.map((person) => person.id),
    streetGoats(state),
  );
  goats.forEach((person, at) => assert.deepEqual([person.x, person.y], GOAT_SPOTS[at]));
  for (const [id, [x, y]] of Object.entries(NPC_SPOTS)) {
    const shop = TOWN.buildings.find((building) => building.shop === FRIENDS[id].shop);
    assert.ok(shop, id);
    assert.equal(y, 5, `${id} stoi w pierwszym rzędzie bruku`);
    assert.ok(Math.abs(x - shop.door[0]) === 1, `${id} stoi tuż obok drzwi`);
  }
  // Henio jest w wodzie (obiekt `whale`), nie na bruku.
  assert.equal(
    people.some((person) => person.id === "henio"),
    false,
  );
});

test("P2 ulica: kafelek postaci zajęty (rozmowa), przed drzwiami wolno, środkowy rząd ulicy wolny, Sówka staje obok", () => {
  const state = townState({ hearts: RANK_HEARTS[2], day: 31 });
  for (const person of streetPeople(state)) {
    const spot = spotAt(TOWN, state, person.x, person.y);
    assert.equal(spot.kind, "npc", person.id);
    assert.equal(spot.id, person.id);
    assert.equal(walkable(TOWN, state, person.x, person.y), false, `${person.id}: Sówka nie ląduje na postaci`);
    const stand = standTile(TOWN, state, person.x, person.y);
    assert.ok(walkable(TOWN, state, stand.x, stand.y), person.id);
    assert.ok(Math.abs(stand.x - person.x) + Math.abs(stand.y - person.y) === 1, `${person.id}: Sówka tuż obok`);
    assert.equal(personAt(state, person.x, person.y).id, person.id);
  }
  for (const building of TOWN.buildings) {
    const [doorX, doorY] = building.door;
    assert.ok(walkable(TOWN, state, doorX, doorY + 1), `${building.shop}: przed drzwiami wolno`);
    assert.equal(spotAt(TOWN, state, doorX, doorY - 1).kind, "building", "fasada — sklep jak dotąd");
  }
  for (let x = 0; x < PORT_X + 2; x += 1) assert.ok(walkable(TOWN, state, x, 6), `rząd 6, kolumna ${x}`);
  // Na farmie i we wnętrzach nie ma przyjaciół.
  assert.equal(spotAt({ ...TOWN, kind: "farma" }, state, 2, 5).kind, "ground");
});

test("P2 dymki: urodziny, podpowiedź, pora roku, pogoda albo przyjaźń — dla każdej osoby, każdego dnia, bez emoji", () => {
  for (const id of FRIEND_IDS) {
    const lines = DIALOGUES[id];
    assert.ok(lines, id);
    assert.equal(lines.levels.length, FRIEND_LEVELS.length, id);
    for (const level of lines.levels) assert.equal(level.length, 2, id);
    for (const season of SEASONS) assert.ok(lines.seasons[season], `${id}: ${season}`);
    const all = [lines.birthday, ...lines.levels.flat(), ...Object.values(lines.seasons)];
    assert.ok(all.length >= 13, `${id}: co najmniej 13 dymków (+ podpowiedzi)`);
    for (const text of all) {
      assert.doesNotMatch(text, EMOJI, `${id}: ${text}`);
      assert.doesNotMatch(text, /kalafior/i, `${id}: niespodzianka tylko w dokumentacji`);
      assert.ok(text.length <= 90, `${id}: krótki dymek — ${text}`);
    }
  }
  for (const text of Object.values(WEATHER_LINES)) assert.doesNotMatch(text, EMOJI);
  const state = defaultState("f-dymki");
  const kinds = new Set();
  for (let day = 1; day <= YEAR_DAYS; day += 1) {
    state.day = day;
    state.weather.today = ["slonce", "deszcz", "snieg", "pochmurno"][day % 4];
    for (const id of FRIEND_IDS) {
      const line = dialogueOf(state, id);
      assert.ok(line.text, `${id}, dzień ${day}`);
      assert.deepEqual(dialogueOf(state, id), line, "ten sam dymek przez cały dzień");
      if (isBirthday(id, day)) assert.equal(line.kind, "birthday");
      else assert.notEqual(line.kind, "birthday");
      if (line.kind === "weather") assert.ok(WEATHER_LINES[state.weather.today]);
      kinds.add(line.kind);
    }
  }
  assert.deepEqual([...kinds].sort(), ["birthday", "hint", "level", "season", "weather"]);
});

test("P2 poziomy przyjaźni w dymkach i urodziny „za ile dni”", () => {
  const state = defaultState("f-poziomy");
  assert.equal(friendLevel(state, "pola"), 0);
  befriend(state, "pola", 2 * 5);
  assert.equal(friendLevel(state, "pola"), 1);
  befriend(state, "pola", 3 * 5);
  assert.equal(friendLevel(state, "pola"), 2);
  befriend(state, "pola", MAX_PETALS);
  assert.equal(friendLevel(state, "pola"), 3);
  for (const id of FRIEND_IDS) {
    const day = birthdayDay(id);
    assert.equal(daysToBirthday(id, day), 0, id);
    assert.equal(daysToBirthday(id, day + YEAR_DAYS), 0, `${id}: w następnym roku`);
    assert.equal(daysToBirthday(id, day + 1), YEAR_DAYS - 1, id);
    assert.equal(daysToBirthday(id, day - 3 > 0 ? day - 3 : day - 3 + YEAR_DAYS), 3, id);
  }
  assert.equal(birthdayText("klementyna", birthdayDay("klementyna")), "Urodziny: 7. dzień lata · dziś!");
  assert.equal(birthdayText("klementyna", birthdayDay("klementyna") - 1), "Urodziny: 7. dzień lata · za 1 dzień");
  assert.equal(birthdayText("pola", 1), "Urodziny: 15. dzień wiosny · za 14 dni");
});

test("P2 księga: nagrody za progi i „Poznasz ją, gdy…” dla zamkniętych sklepów", () => {
  for (const id of FRIEND_IDS)
    for (const threshold of THRESHOLDS) assert.ok(rewardText(id, threshold), `${id}:${threshold}`);
  assert.equal(rewardText("klementyna", 4), "Zniżka 10% — Kozi Sklepik");
  assert.equal(rewardText("henio", 4), "Henio płaci 5% więcej za plony");
  assert.equal(rewardText("bartek", 10), "Wózek dostawczy Bartka");
  assert.match(lockedText("flora"), /Kwiaciarnia Płomykówki \(Ranga Miasteczka 2\)/);
  assert.match(lockedText("ola"), /Przytulne Gniazdko \(Ranga Miasteczka 1\)/);
  assert.match(lockedText("bogna"), /razem z kopalnią/);
  assert.equal(lockedText("sprezynka"), "", "kózki zna się od początku");
});

test("P2 ikonki przyjaźni: rysowane SVG z konturem #3b2f4a, bez emoji; rząd 10 kwiatków z płatkami", () => {
  for (const [name, icon] of Object.entries(FRIEND_ICONS)) {
    const svg = icon();
    assert.match(svg, /^<svg class="farma-icon-svg" viewBox="0 0 40 40"/, name);
    assert.match(svg, /stroke="#3b2f4a"/, name);
    assert.match(svg, /aria-hidden="true"/, name);
    assert.doesNotMatch(svg, EMOJI, name);
  }
  assert.match(FRIEND_ICONS.gift({ big: true }), /farma-icon-svg is-big/);
  const pink = (body) => (body.match(/fill="#ff9fb2"/g) || []).length;
  for (let petals = 0; petals <= 5; petals += 1) assert.equal(pink(flowerBody(petals)), petals);
  const row = flowerRow(23);
  assert.match(row, /aria-label="4 z 10 kwiatków"/);
  assert.equal((row.match(/<svg/g) || []).length, 10);
  assert.equal(pink(row), 23, "4 pełne kwiatki i 3 płatki piątego");
  assert.equal(pink(flowerRow(999)), 50);
  assert.equal(pink(flowerRow(-3)), 0);
});

test("P2 rysunki: ulica z mieszkańcami na bruku i portrety wszystkich przyjaciół — bez błędów", () => {
  for (const hearts of [0, RANK_HEARTS[2]]) {
    const context = fakeContext();
    drawTown(context, TOWN, townState({ hearts, day: 31 }));
    assert.equal(context.calls.bad, 0);
    assert.ok(context.calls.fill > 100);
  }
  for (const id of FRIEND_IDS) {
    const context = fakeContext();
    const painted = paintPortrait(context, id, null);
    assert.equal(painted, FRIENDS[id].species !== "kozka", `${id}: kózki — z atlasu (bez atlasu zastępczy rysunek)`);
    assert.ok(context.calls.fill > 5, id);
    assert.equal(context.calls.bad, 0, id);
  }
  const atlas = { ready: () => true, calls: [], draw: (context, name) => (atlas.calls.push(name), true) };
  assert.equal(paintPortrait(fakeContext(), "turbo", atlas), true);
  assert.deepEqual(atlas.calls, ["kozka-turbo"]);
  assert.match(hintFor(townState(), { place: "miasto" }), /stuknij mieszkańca — rozmowa/);
});
