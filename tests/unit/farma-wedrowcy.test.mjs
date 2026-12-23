// Sowia Farma — wędrowni goście, etap P5a (Analiza 9, rozdz. 10.7): katalog 5 gości, kalendarz wizyt z ziarnem
// (co 3–5 dni jeden gość na 2 dni, nigdy w festyn, ten sam na dwóch telefonach), Plac wędrowców na ulicy (wóz i gość
// tylko w dniach wizyt), przyjaźń z gośćmi (rozmowa i prezent, gdy gość jest w mieście; bez urodzin i bez spadku),
// list za 2 kwiatki, pozostałe nagrody gości czekają „z zaległością”, Poranek, kalendarz i księga, rysunki.
import assert from "node:assert/strict";
import { test } from "node:test";
import { FESTIVAL_DAY, calendarOf } from "../../SowiaFarma/config.js";
import { DIALOGUES, FRIEND_LETTERS } from "../../SowiaFarma/data/dialogues.js";
import {
  FRIENDS,
  FRIEND_GENITIVE,
  FRIEND_IDS,
  GIFT_KINDS,
  PEOPLE_IDS,
  PETALS_PER_FLOWER,
  REWARD_TEXT,
  THRESHOLDS,
  UNIQUE_READY,
  UNIQUE_REWARDS,
  VISITOR_IDS,
} from "../../SowiaFarma/data/friends.js";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import { PLANTS } from "../../SowiaFarma/data/plants.js";
import {
  CLINIC,
  laundryBuilding,
  PLAZA,
  PORT_X,
  shopBuilding,
  TOWN,
  TOWN_W,
  VISITOR_SPOT,
} from "../../SowiaFarma/data/town.js";
import { VISITORS, VISITORS_FROM, VISITOR_GAP, VISITOR_STAY } from "../../SowiaFarma/data/visitors.js";
import { drawKram, drawPlaza, drawVisitor } from "../../SowiaFarma/render/art/visitors.js";
import { paintPortrait } from "../../SowiaFarma/render/portraits.js";
import {
  befriend,
  fading,
  friendHere,
  friendLetters,
  friendMet,
  friendsDecay,
  friendsSummary,
  giftable,
  giveGift,
  leavesOf,
  missesGift,
  petalsOf,
  rewardsDue,
  streetMarks,
  streetPeople,
  talk,
} from "../../SowiaFarma/sim/friends.js";
import {
  firstVisitOf,
  nextVisitOf,
  upcomingVisits,
  visitOn,
  visitorOn,
  visitsBetween,
} from "../../SowiaFarma/sim/visitors.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { FRIEND_ICONS, wagonIcon } from "../../SowiaFarma/ui/friend-icons.js";
import { lockedText, thresholdNote, wandererText } from "../../SowiaFarma/ui/friends.js";
import { friendLetterCards, nextVisitorsText, wandererLines } from "../../SowiaFarma/ui/texts.js";
import { spotAt, walkable } from "../../SowiaFarma/world/tilemap.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const FULL = 10 * PETALS_PER_FLOWER;

/** Czy wybieracz z listy rzeczy wskazuje coś, co istnieje w grze (jak w farma-przyjaznie). */
function selectorExists(selector) {
  if (selector.endsWith(":*")) return GIFT_KINDS.includes(selector.slice(0, -2));
  if (selector.startsWith("kategoria:")) return PLANTS.some((entry) => entry.category === selector.slice(10));
  if (selector.startsWith("miejsce:")) return PLANTS.some((entry) => entry.place === selector.slice(8));
  return giftable(selector);
}

/** Farma w dniu `day` (ziarno `seed`). */
function farm(day, seed = "f-wedrowcy") {
  const state = loadState(defaultState(seed));
  state.day = day;
  return state;
}

/** Pierwsza wizyta gościa `who` od dnia `from` (dla ziarna farmy). */
const visitOf = (state, who, from = 1) => nextVisitOf(state.seed, who, from);

// Atrapa kontekstu płótna 2D — rysowanie bez przeglądarki; zapisuje to, co sprawdza ten plik (np. liczby
// niebędące skończonymi).
function fakeContext() {
  const calls = { fill: 0, bad: 0, text: [] };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const noop = (...values) => check(...values);
  const gradient = { addColorStop: noop };
  return {
    calls,
    fill: () => (calls.fill += 1),
    stroke: noop,
    fillRect: noop,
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
}

test("P5a katalog: 5 wędrownych gości (decyzja 7) — gusta istnieją, dymki, listy za 2 kwiatki, nagrody za każdy próg", () => {
  assert.deepEqual(VISITOR_IDS, ["wieslaw", "bazyli", "aurora", "fryderyk", "gabrysia"]);
  assert.equal(FRIEND_IDS.length, 12, "mieszkańcy bez zmian");
  assert.deepEqual(PEOPLE_IDS, [...FRIEND_IDS, ...VISITOR_IDS]);
  assert.deepEqual(
    VISITOR_IDS.map((id) => FRIENDS[id].name),
    ["Kret Wiesław", "Borsuk Bazyli", "Sowa-podróżniczka Aurora", "Świerszcz Fryderyk", "Sroka Gabrysia"],
  );
  for (const id of VISITOR_IDS) {
    const guest = FRIENDS[id];
    assert.equal(guest, VISITORS[id]);
    assert.equal(guest.visitor, true);
    assert.equal(guest.birthday, null, `${id}: goście nie mają urodzin w Sowiogrodzie`);
    assert.equal(guest.shop, null);
    assert.equal(guest.place, "Plac wędrowców");
    assert.ok(guest.kram.name && /^#[0-9a-f]{6}$/i.test(guest.kram.color) && guest.kram.sign, id);
    for (const list of ["loved", "liked", "disliked"])
      for (const selector of guest[list]) assert.ok(selectorExists(selector), `${id}.${list}: ${selector}`);
    assert.ok(guest.loved.length >= 3 && guest.disliked.length >= 1, id);
    assert.ok(guest.hints.length >= 3, `${id}: podpowiedzi`);
    for (const reaction of ["loved", "liked", "neutral", "disliked"]) assert.ok(guest.lines[reaction], id);
    assert.ok(FRIEND_GENITIVE[id], id);
    // Dymki: 4 poziomy po 2 i 4 pory roku; bez urodzin.
    assert.equal(DIALOGUES[id].levels.length, 4);
    for (const level of DIALOGUES[id].levels) assert.equal(level.length, 2, id);
    assert.deepEqual(Object.keys(DIALOGUES[id].seasons), ["wiosna", "lato", "jesien", "zima"]);
    // Nagrody: 2 — list z prezentem (rzeczy istnieją), 4 — zniżka na kramie, 6 — odkłada ozdobę, 8 — częściej,
    // 10 — wyjątkowa ozdoba (opis w księdze), jeszcze nie w grze.
    assert.deepEqual(Object.keys(guest.rewards).map(Number), THRESHOLDS);
    assert.deepEqual(
      THRESHOLDS.map((need) => guest.rewards[need].kind),
      ["list", "znizka-kram", "odklada", "czesciej", "wyjatkowa"],
    );
    for (const key of Object.keys(guest.rewards[2].items)) assert.notEqual(itemInfo(key).name, key, `${id}: ${key}`);
    for (const need of [4, 6, 8]) assert.ok(REWARD_TEXT[guest.rewards[need].kind], `${id}: ${need}`);
    assert.ok(UNIQUE_REWARDS[guest.rewards[10].unique], id);
    assert.ok(UNIQUE_READY.includes(guest.rewards[10].unique), `${id}: ozdoba za 10 — od P5c-2`);
    assert.ok(FRIEND_LETTERS[id][2].text, `${id}: list za 2 kwiatki`);
    const texts = [
      guest.name,
      ...guest.hints,
      ...Object.values(guest.lines),
      ...DIALOGUES[id].levels.flat(),
      ...Object.values(DIALOGUES[id].seasons),
      FRIEND_LETTERS[id][2].text,
      guest.kram.name,
    ];
    for (const text of texts) assert.doesNotMatch(text, EMOJI, `${id}: bez emoji`);
  }
});

test("P5a kalendarz: co 3–5 dni jeden gość na 2 dni, nigdy w festyn, każdy w rundzie, nikt dwa razy z rzędu", () => {
  for (const seed of ["a", "b", "wedrowcy-1", "wedrowcy-2", 12345]) {
    const visits = visitsBetween(seed, 1, 600);
    assert.ok(visits.length > 100, `${seed}: dużo wizyt`);
    assert.ok(visits[0].from >= VISITORS_FROM && visits[0].from <= VISITORS_FROM + 2, `${seed}: pierwszy gość`);
    for (const [at, visit] of visits.entries()) {
      assert.equal(visit.to - visit.from + 1, VISITOR_STAY);
      for (let day = visit.from; day <= visit.to; day += 1)
        assert.notEqual(calendarOf(day).seasonDay, FESTIVAL_DAY, `${seed}: gość w festyn (dzień ${day})`);
      if (at === 0) continue;
      const before = visits[at - 1];
      assert.notEqual(visit.who, before.who, `${seed}: dwa razy z rzędu`);
      const gap = visit.from - before.from;
      assert.ok(gap >= VISITOR_GAP.min, `${seed}: przerwa ${gap}`);
      // Dłuższa przerwa tylko przez festyn (wizyta przesuwa się na dzień po festynie).
      if (gap > VISITOR_GAP.max) {
        const shifted = [];
        for (let day = before.from + VISITOR_GAP.max; day < visit.from; day += 1)
          shifted.push(calendarOf(day).seasonDay);
        assert.ok(shifted.includes(FESTIVAL_DAY) || shifted.includes(FESTIVAL_DAY - 1), `${seed}: przerwa ${gap}`);
      }
      assert.ok(visit.from > before.to, "najwyżej jeden gość naraz, z przerwą");
    }
    // Rundy: w każdych kolejnych 5 wizytach — wszyscy goście.
    for (let start = 0; start + 5 <= 60; start += 5)
      assert.deepEqual(new Set(visits.slice(start, start + 5).map((visit) => visit.who)).size, 5, `${seed}: runda`);
    // visitOn — dokładnie dni wizyt.
    for (let day = 1; day <= 200; day += 1) {
      const visit = visits.find((item) => item.from <= day && item.to >= day) || null;
      assert.equal(visitOn(seed, day)?.who ?? null, visit?.who ?? null, `${seed}: dzień ${day}`);
    }
  }
});

test("P5a kalendarz: ten sam na dwóch telefonach (inna kolejność pytań, świeży moduł) i różny dla różnych farm", async () => {
  const fresh = await import(`../../SowiaFarma/sim/visitors.js?telefon-2`);
  // Drugi telefon pyta najpierw o odległe dni, potem o bliskie.
  const late = fresh.visitsBetween("f-telefony", 300, 320);
  const all = visitsBetween("f-telefony", 1, 320);
  assert.deepEqual(
    late,
    all.filter((visit) => visit.to >= 300 && visit.from <= 320),
  );
  assert.deepEqual(fresh.visitsBetween("f-telefony", 1, 320), all);
  assert.notDeepEqual(
    visitsBetween("inna-farma", 1, 60).map((visit) => visit.who),
    all.slice(0, visitsBetween("inna-farma", 1, 60).length).map((visit) => visit.who),
  );
  // Pierwsza, następna i najbliższe wizyty.
  const state = farm(50, "f-telefony");
  for (const who of VISITOR_IDS) {
    const first = firstVisitOf(state.seed, who);
    assert.equal(
      first,
      all.find((visit) => visit.who === who),
    );
    const next = nextVisitOf(state.seed, who, 50);
    assert.equal(
      next,
      all.find((visit) => visit.who === who && visit.to >= 50),
    );
  }
  assert.deepEqual(upcomingVisits(state.seed, 50, 3), all.filter((visit) => visit.to >= 50).slice(0, 3));
});

test("P5a Plac wędrowców: ulica dłuższa o 4 kolumny, port w prawo; wóz i gość tylko w dniach wizyt", () => {
  // Między Kuźnią a placem stoją Pralnia pod Bąbelkiem (PR2) i Przychodnia „Anty-Bul” (2026-12-23) — ulica ma
  // 55 kolumn, port od kolumny 48.
  assert.equal(TOWN_W, 55);
  assert.equal(PORT_X, 48);
  const forge = shopBuilding("kuznia");
  const laundry = laundryBuilding();
  assert.equal(laundry.x, forge.x + forge.w, "pralnia zaraz za Kuźnią");
  assert.equal(CLINIC.x, laundry.x + laundry.w, "przychodnia zaraz za pralnią");
  assert.equal(PLAZA.x, CLINIC.x + CLINIC.w, "plac zaraz za przychodnią");
  assert.equal(PLAZA.x + PLAZA.w, PORT_X, "plac kończy się przy nabrzeżu");
  const kram = TOWN.objects.find((object) => object.kind === "kram");
  assert.ok(kram.visitor && kram.x >= PLAZA.x && kram.x + kram.w <= PLAZA.x + PLAZA.w && kram.y === 3 && kram.h === 2);
  assert.ok(VISITOR_SPOT[0] >= PLAZA.x && VISITOR_SPOT[0] < PORT_X && VISITOR_SPOT[1] === 5);
  for (const object of TOWN.objects) assert.ok(object.x + (object.w || 1) <= TOWN_W, object.id);
  const state = farm(1);
  const visit = visitOf(state, "bazyli");
  // Dzień bez gościa: wóz niewidoczny (trawa), kafelek gościa wolny.
  let empty = visit.to + 1;
  while (visitorOn({ seed: state.seed, day: empty })) empty += 1;
  state.day = empty;
  assert.equal(visitorOn(state), null);
  assert.equal(spotAt(TOWN, state, kram.x + 1, kram.y + 1).kind, "ground");
  assert.ok(walkable(TOWN, state, VISITOR_SPOT[0], VISITOR_SPOT[1]));
  assert.ok(!streetPeople(state).some((person) => person.visitor));
  // Dzień wizyty: wóz to obiekt (stuknięcie — kram), gość stoi na swoim kafelku (rozmowa), środkowy rząd wolny.
  state.day = visit.from;
  assert.equal(visitorOn(state), "bazyli");
  assert.equal(spotAt(TOWN, state, kram.x + 1, kram.y + 1).object.kind, "kram");
  const spot = spotAt(TOWN, state, ...VISITOR_SPOT);
  assert.deepEqual([spot.kind, spot.id], ["npc", "bazyli"]);
  assert.ok(!walkable(TOWN, state, ...VISITOR_SPOT));
  for (let x = 0; x < PORT_X + 2; x += 1) assert.ok(walkable(TOWN, state, x, 6), `rząd 6, kolumna ${x}`);
  assert.deepEqual(
    streetPeople(state).find((person) => person.visitor),
    { id: "bazyli", x: VISITOR_SPOT[0], y: VISITOR_SPOT[1], goat: false, visitor: true },
  );
  assert.ok(
    streetMarks(state).some((mark) => mark.id === "bazyli" && mark.mark === "gift"),
    "znaczek prezentu",
  );
});

test("P5a przyjaźń z gościem: poznanie przy pierwszej wizycie, rozmowa i prezent tylko w mieście, bez spadku", () => {
  const state = farm(1);
  const visit = visitOf(state, "gabrysia");
  state.day = visit.from - 1;
  assert.equal(friendMet(state, "gabrysia"), false, "jeszcze nie przyjechała");
  assert.match(
    lockedText("gabrysia", state),
    /^Wędrowny gość\. Przyjedzie na Plac wędrowców jutro \(dzień \d+–\d+\)\.$/,
  );
  assert.equal(talk(state, "gabrysia").reason, "nie-ma");
  state.day = visit.from;
  assert.ok(friendMet(state, "gabrysia") && friendHere(state, "gabrysia"));
  assert.equal(wandererText(state, "gabrysia"), "Na Placu wędrowców: dziś i jutro.");
  const first = talk(state, "gabrysia");
  assert.ok(first.ok && first.first && first.added === 1);
  assert.equal(talk(state, "gabrysia").added, 0, "raz dziennie");
  state.bag["krysztal:rozowy"] = 2;
  state.bag["grzyb:kurka"] = 1;
  const loved = giveGift(state, "gabrysia", "krysztal:rozowy");
  assert.deepEqual([loved.ok, loved.reaction, loved.petals], [true, "loved", 3]);
  assert.equal(giveGift(state, "gabrysia", "grzyb:kurka").reason, "juz-dzis");
  state.day = visit.to;
  assert.equal(wandererText(state, "gabrysia"), "Na Placu wędrowców: dziś — jutro wyjeżdża.");
  assert.equal(giveGift(state, "gabrysia", "grzyb:kurka").reaction, "disliked");
  // Po wyjeździe: znana, ale nie ma jej w mieście.
  state.day = visit.to + 1;
  assert.ok(friendMet(state, "gabrysia") && !friendHere(state, "gabrysia"));
  assert.equal(giveGift(state, "gabrysia", "krysztal:rozowy").reason, "nie-ma");
  assert.match(wandererText(state, "gabrysia"), /^Przyjedzie na Plac wędrowców za \d+ dni \(dzień \d+–\d+\)\.$/);
  // Bez spadku: 30 dni bez prezentu — płatki zostają, nie „tęskni”.
  const petals = petalsOf(state, "gabrysia");
  for (let day = 0; day < 30; day += 1) {
    state.day += 1;
    const decay = friendsDecay(state);
    assert.ok(!decay?.who?.includes("gabrysia"));
  }
  assert.equal(petalsOf(state, "gabrysia"), petals);
  assert.equal(missesGift(state, "gabrysia"), false);
  assert.equal(fading(state, "gabrysia"), false);
  // Gość z płatkami jest „znany” nawet przed pierwszą wizytą w nowym zapisie (np. inne ziarno).
  const other = farm(1, "f-inna");
  befriend(other, "aurora", 2);
  assert.ok(friendMet(other, "aurora"));
});

test("P5a nagrody gości: list za 2 kwiatki (do plecaka), od P5c-1 także 4 / 6 / 8, od P5c-2 — 10; listki i podsumowanie liczą gości", () => {
  const state = farm(20);
  const two = befriend(state, "bazyli", 2 * PETALS_PER_FLOWER, "test");
  assert.deepEqual(two.thresholds, [2]);
  assert.equal(thresholdNote("bazyli", two), "Jutro rano list od Bazylego — nagroda za przyjaźń!");
  const events = friendLetters(state);
  assert.deepEqual(
    events.map((event) => [event.who, event.threshold, event.where]),
    [["bazyli", 2, "plecak"]],
  );
  assert.equal(state.bag["nasiona:lawenda"], 3);
  const [card] = friendLetterCards(events);
  assert.equal(card.title, "List od Bazylego");
  assert.equal(card.sign, "— Bazyli");
  assert.match(card.text, /lawend/);
  // Pełna przyjaźń: od P5c-1 listy za 4 / 6 / 8 przychodzą rano (farma-wedrowcy-nagrody), od P5c-2 także za 10.
  const rest = befriend(state, "bazyli", FULL, "test");
  assert.deepEqual(rest.thresholds, [4, 6, 8, 10]);
  assert.equal(thresholdNote("bazyli", rest), "Jutro rano list od Bazylego — nagroda za przyjaźń!");
  assert.deepEqual(
    friendLetters(state).map((event) => event.threshold),
    [4, 6, 8, 10],
  );
  assert.deepEqual(rewardsDue(state), []);
  // Listki do drzewka i podsumowanie do profilu liczą też gości.
  assert.equal(leavesOf(state), 5);
  const summary = friendsSummary(state);
  assert.deepEqual([summary.friends, summary.known, summary.leaves], [1, 1, 5]);
});

test("P5a Poranek i kalendarz: przyjazd, ostatni dzień, jutro przyjeżdża; najbliżsi goście", () => {
  const state = farm(1);
  const visit = visitOf(state, "fryderyk");
  state.day = visit.from;
  assert.deepEqual(wandererLines(state)[0], {
    id: "fryderyk",
    when: "przyjazd",
    text: "Na Placu wędrowców jest Świerszcz Fryderyk — zostaje do jutra. Porozmawiaj i daj prezent!",
  });
  state.day = visit.to;
  assert.deepEqual(wandererLines(state)[0], {
    id: "fryderyk",
    when: "ostatni",
    text: "Świerszcz Fryderyk jest dziś na Placu wędrowców ostatni dzień — jutro wyjeżdża.",
  });
  state.day = visit.from - 1;
  assert.ok(
    wandererLines(state).some(
      (line) => line.when === "jutro" && line.text === "Jutro na Plac wędrowców przyjeżdża Świerszcz Fryderyk.",
    ),
  );
  state.day = visit.from;
  const next = upcomingVisits(state.seed, state.day, 2);
  assert.equal(
    nextVisitorsText(state),
    `Wędrowni goście: Świerszcz Fryderyk — dziś i jutro; ${FRIENDS[next[1].who].name} — za ${next[1].from - state.day} dni (dzień ${next[1].from}–${next[1].to}).`,
  );
  for (const line of wandererLines(state)) assert.doesNotMatch(line.text, EMOJI);
});

test("P5a rysunki: goście, wozy, plac i ikonka wozu — bez błędów; portrety gości", () => {
  for (const id of VISITOR_IDS) {
    const guest = fakeContext();
    drawVisitor(guest, id, 1, 1);
    assert.equal(guest.calls.bad, 0, id);
    assert.ok(guest.calls.fill > 10, `${id}: rysunek`);
    const kram = fakeContext();
    drawKram(kram, id, PLAZA.x + 1, 3);
    assert.equal(kram.calls.bad, 0, id);
    assert.ok(kram.calls.text.includes(VISITORS[id].kram.sign), `${id}: szyld`);
    const portrait = fakeContext();
    assert.equal(paintPortrait(portrait, id), true);
    assert.ok(portrait.calls.fill > 10);
  }
  for (const guest of [null, "aurora"]) {
    const plaza = fakeContext();
    drawPlaza(plaza, PLAZA.x, PLAZA.w, guest, { lights: guest === null });
    assert.equal(plaza.calls.bad, 0);
    assert.deepEqual(plaza.calls.text, ["Plac", "wędrowców"]);
  }
  assert.equal(FRIEND_ICONS.wagon, wagonIcon);
  assert.match(wagonIcon(), /stroke="#3b2f4a"/);
  assert.doesNotMatch(wagonIcon(), EMOJI);
});
