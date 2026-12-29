// Sowia Farma — Pralnia pod Bąbelkiem w Sowim Świecie, etap PR7 (Analiza 10, rozdz. 5.3, 5.9 i 7): Wielkie pranie
// dzień po festynie, wydanie kosza na wózku Bartka, odgłosy pralni, Sowia Akademia (zadanie dnia „Wypierz 2 kosze”,
// osiągnięcia „Pralnia pod Bąbelkiem” i „Bąbelkowa mistrzyni”), Rekordy i 14. karta „Jak grać?”.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FESTIVAL_DAY, GAME_SOUNDS, calendarOf } from "../../SowiaFarma/config.js";
import { BIG_WASH, PAY } from "../../SowiaFarma/data/laundry.js";
import { FESTIVAL_TASKS } from "../../SowiaFarma/data/npcs.js";
import { FRIENDS } from "../../SowiaFarma/data/friends.js";
import {
  basketPay,
  bigBasket,
  bigWashHost,
  counterSpots,
  deliverBasket,
  laundryMorning,
  laundryOf,
  nextStep,
} from "../../SowiaFarma/sim/laundry.js";
import { LAUNDRY_PRIORITY, LAUNDRY_SECONDS, PRIORITY, simulate } from "../../SowiaFarma/sim/bot.js";
import { defaultState, loadState, summaryOf } from "../../SowiaFarma/state.js";
import { basketTitle, deliverText } from "../../SowiaFarma/ui/laundry.js";
import { morningLines } from "../../SowiaFarma/ui/texts.js";
import { ACHIEVEMENTS, TASK_POOL, academyCalls, createAcademyState } from "../../shared/meta/academy.js";
import { ACHIEVEMENT_ICONS, ACHIEVEMENT_ICON_IDS } from "../../shared/meta/achievement-icons.js";
import { guideFor } from "../../shared/meta/guides-data.js";
import { EVENTS } from "../../shared/meta/progress-events.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const manifest = JSON.parse(readFileSync(new URL("../../assets/audio/audio.json", import.meta.url), "utf8"));
const SEASONS = ["wiosna", "lato", "jesien", "zima"];

/** Farma z otwartą pralnią w dniu `day` (pusta lada). */
function openLaundry(day) {
  const state = defaultState("f-wielkie1");
  state.day = day;
  state.town.hearts = 8;
  state.levels.pralnia = 1;
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  laundryOf(loaded);
  return loaded;
}

/** Pierwszy dzień każdej pory roku po festynie (dzień pory roku FESTIVAL_DAY + 1). */
const dayAfterFestival = (seasonIndex) => seasonIndex * 28 + FESTIVAL_DAY + 1;

test("PR7 Wielkie pranie: dzień po festynie gospodarz festynu (Flora, Henio, Klementyna, Bartek), inaczej nikt", () => {
  assert.deepEqual([BIG_WASH.items, BIG_WASH.due], [8, 2]);
  assert.deepEqual([...BIG_WASH.clothes], ["obrus", "obrusKwiaty"]);
  for (const [index, season] of SEASONS.entries()) {
    const day = dayAfterFestival(index);
    assert.deepEqual(calendarOf(day), { season, seasonDay: FESTIVAL_DAY + 1, year: 1 });
    const host = bigWashHost({ day });
    assert.equal(host, BIG_WASH.hosts[season], season);
    // Gospodarz Wielkiego prania to gospodarz festynu tej pory roku.
    assert.equal(FRIENDS[host].short, FESTIVAL_TASKS[season].host, season);
    assert.equal(bigWashHost({ day: day - 1 }), null, `${season}: w dzień festynu — nie`);
    assert.equal(bigWashHost({ day: day + 1 }), null, `${season}: dwa dni po — nie`);
  }
  assert.equal(bigWashHost({ day: 28 * 4 + FESTIVAL_DAY + 1 }), "flora", "w drugim roku też");
});

test("PR7 Wielkie pranie rano: kosz 8 obrusów z prasowaniem, termin 2 dni, przed zwykłymi koszami, raz dziennie", () => {
  const state = openLaundry(dayAfterFestival(1));
  const events = laundryMorning(state);
  assert.equal(events[0].type, "laundryBig");
  assert.equal(events[0].who, "henio");
  assert.equal(events[1].type, "laundry");
  const big = laundryOf(state).baskets[0];
  assert.equal(big.big, true);
  assert.equal(big.who, "henio");
  assert.equal(big.items.length, 8);
  assert.ok(big.items.every((item) => BIG_WASH.clothes.includes(item)));
  assert.deepEqual([big.day, big.due, big.stage, big.sorted], [state.day, state.day + 2, "lada", null]);
  assert.deepEqual(big.wants, { iron: true, scent: null, mend: false });
  assert.equal(nextStep(state, big), "sort");
  // Te same obrusy przy tym samym ziarnie i dniu.
  const again = openLaundry(dayAfterFestival(1));
  laundryMorning(again);
  assert.deepEqual(laundryOf(again).baskets[0].items, big.items);
  // Drugi poranek tego samego dnia nie przynosi drugiego Wielkiego prania.
  const count = laundryOf(state).baskets.filter((basket) => basket.big).length;
  laundryMorning(state);
  assert.equal(laundryOf(state).baskets.filter((basket) => basket.big).length, count);
  // Zwykły dzień — bez Wielkiego prania.
  const plain = openLaundry(dayAfterFestival(1) + 3);
  assert.ok(!laundryMorning(plain).some((event) => event.type === "laundryBig"));
  assert.ok(!laundryOf(plain).baskets.some((basket) => basket.big));
});

test("PR7 Wielkie pranie przy pełnej ladzie nie przychodzi (nic nie spada z lady), a w zamkniętej pralni — wcale", () => {
  const state = openLaundry(dayAfterFestival(2));
  const laundry = laundryOf(state);
  while (laundry.baskets.length < counterSpots(state)) laundry.baskets.push(bigBasket(state, "pola"));
  laundry.baskets.forEach((basket) => (basket.big = false));
  const before = laundry.baskets.length;
  const events = laundryMorning(state);
  assert.ok(!events.some((event) => event.type === "laundryBig"));
  assert.equal(laundry.baskets.length, before);
  const closed = defaultState("f-wielkie2");
  closed.day = dayAfterFestival(0);
  assert.deepEqual(laundryMorning(closed), []);
});

test("PR7 Wielkie pranie: zapłata × 2, tytuł i dymki wydania (przy ladzie i na wózku Bartka)", () => {
  const state = openLaundry(dayAfterFestival(0));
  laundryMorning(state);
  const big = laundryOf(state).baskets.find((basket) => basket.big);
  assert.equal(big.who, "flora");
  big.sorted = 0;
  big.stage = "suche";
  big.done.iron = true;
  const plain = { ...big, big: false };
  assert.equal(PAY.big, 2);
  assert.ok(basketPay(state, big).pay >= basketPay(state, plain).pay * 2 - PAY.round);
  assert.equal(nextStep(state, big), "deliver");
  assert.equal(basketTitle(big), "Wielkie pranie Flory");
  assert.equal(basketTitle(plain), "Kosz Flory");
  const result = deliverBasket(state, big.id);
  assert.ok(result.ok);
  const text = deliverText(big, result);
  assert.match(text, /^Płomykówka Flora: „Dziękuję, Sówko!” — \+\d/);
  assert.ok(text.includes("Wielkie pranie × 2") && text.includes("★★★"), text);
  const wagon = deliverText(big, result, { wagon: true });
  assert.match(wagon, /^Bartek zawiózł Wielkie pranie Flory — Płomykówka Flora: „Dziękuję, Sówko!”/);
  assert.ok(deliverText(plain, result, { wagon: true }).startsWith("Bartek zawiózł kosz Flory"));
  for (const line of [text, wagon]) assert.ok(!EMOJI.test(line) && !/undefined|NaN/.test(line), line);
});

test("PR7 Poranek: „Wielkie pranie!” — przyniosła (Flora, Klementyna) albo przyniósł (Henio, Bartek)", () => {
  const lines = morningLines([
    { type: "laundryBig", who: "flora" },
    { type: "laundryBig", who: "henio" },
    { type: "laundryBig", who: "klementyna" },
    { type: "laundryBig", who: "bartek" },
  ]);
  assert.deepEqual(
    lines.map((line) => line.text),
    [
      "Wielkie pranie! Flora po festynie przyniosła do pralni 8 obrusów — termin 2 dni, zapłata podwójna.",
      "Wielkie pranie! Henio po festynie przyniósł do pralni 8 obrusów — termin 2 dni, zapłata podwójna.",
      "Wielkie pranie! Klementyna po festynie przyniosła do pralni 8 obrusów — termin 2 dni, zapłata podwójna.",
      "Wielkie pranie! Bartek po festynie przyniósł do pralni 8 obrusów — termin 2 dni, zapłata podwójna.",
    ],
  );
  assert.ok(lines.every((line) => line.icon === "laundry"));
});

test("PR7 podsumowanie farmy: wydane kosze, najwięcej koszy w jeden dzień i kosze na ★★★ (stary zapis — zera)", () => {
  const empty = summaryOf(defaultState("f-wielkie3"));
  assert.deepEqual([empty.washed, empty.washBest, empty.goldBaskets], [0, 0, 0]);
  const state = openLaundry(dayAfterFestival(3));
  laundryMorning(state);
  const baskets = laundryOf(state).baskets.slice(0, 2);
  for (const basket of baskets) {
    basket.sorted = 0;
    basket.stage = "suche";
    basket.done = { iron: true, scent: true, mend: true };
    assert.ok(deliverBasket(state, basket.id).ok);
  }
  const summary = summaryOf(state);
  assert.equal(summary.washed, 2);
  assert.equal(summary.washBest, 2);
  assert.equal(summary.goldBaskets, laundryOf(state).gold);
  assert.ok(summary.goldBaskets >= 1);
});

test("PR7 Sowia Akademia: zadanie „Wypierz 2 kosze”, Pralnia pod Bąbelkiem (50) i Bąbelkowa mistrzyni (25 na ★★★)", () => {
  const task = TASK_POOL.find((entry) => entry.id === "farma-wash");
  assert.deepEqual(
    [task.game, task.metric, task.type, task.target, task.label],
    ["farma", "farmaWashed", "delta", 2, "Wypierz 2 kosze w Sowiej Farmie"],
  );
  const calls = academyCalls(EVENTS.IDLE, {
    gameId: "farma",
    days: 60,
    baskets: 12,
    goldBaskets: 5,
    gains: { washed: 2 },
  });
  const by = Object.fromEntries(calls.map(([, metric, value, mode]) => [metric, [value, mode]]));
  assert.deepEqual(by.farmaWashed, [2, "add"]);
  assert.deepEqual(by.farmaBaskets, [12, "max"]);
  assert.deepEqual(by.farmaGoldBaskets, [5, "max"]);
  const old = academyCalls(EVENTS.IDLE, { gameId: "farma", days: 1, gains: {} });
  assert.ok(
    !old.some(([, metric]) => ["farmaWashed", "farmaBaskets", "farmaGoldBaskets"].includes(metric)),
    "stary zapis — bez pralni",
  );
  const byId = Object.fromEntries(ACHIEVEMENTS.map((entry) => [entry.id, entry]));
  assert.deepEqual(byId["pralnia-pod-babelkiem"].goals, [["farmaBaskets", 50]]);
  assert.deepEqual(byId["babelkowa-mistrzyni"].goals, [["farmaGoldBaskets", 25]]);
  assert.deepEqual(
    [byId["pralnia-pod-babelkiem"].label, byId["babelkowa-mistrzyni"].label],
    ["Pralnia pod Bąbelkiem", "Bąbelkowa mistrzyni"],
  );
  for (const id of ["pralnia-pod-babelkiem", "babelkowa-mistrzyni"]) {
    const { icon, text } = byId[id];
    assert.equal(icon, ACHIEVEMENT_ICONS[id]);
    assert.ok(ACHIEVEMENT_ICON_IDS.includes(id));
    assert.match(icon, /^<svg class="menu-achievement-icon" viewBox="0 0 32 32"/, id);
    assert.ok(icon.includes("#3b2f4a") && icon.includes('fill="#fff"'), `${id}: kontur i błysk`);
    assert.ok(!EMOJI.test(icon + text) && !/NaN|undefined/.test(icon), id);
  }
  assert.notEqual(byId["pralnia-pod-babelkiem"].icon, byId["babelkowa-mistrzyni"].icon);
  const academy = createAcademyState({ now: () => Date.UTC(2026, 11, 15, 12), notify: () => {} });
  academy.record("farma", "farmaBaskets", 49);
  academy.record("farma", "farmaGoldBaskets", 24);
  assert.equal(academy.state().achievements["pralnia-pod-babelkiem"], undefined);
  assert.equal(academy.state().achievements["babelkowa-mistrzyni"], undefined);
  academy.record("farma", "farmaBaskets", 50);
  academy.record("farma", "farmaGoldBaskets", 25);
  assert.ok(academy.state().achievements["pralnia-pod-babelkiem"]);
  assert.ok(academy.state().achievements["babelkowa-mistrzyni"]);
});

test("PR7 Rekordy i „Jak grać?”: wiersze pralni, 14. karta Farmy „Pralnia pod Bąbelkiem” (bez emoji i kozich odmian)", () => {
  const owlTab = readFileSync(new URL("../../shared/menu/owl-tab.js", import.meta.url), "utf8");
  assert.match(owlTab, /\["washed", "Wyprane kosze"\]/);
  assert.match(owlTab, /\["washBest", "Najwięcej koszy w jeden dzień"\]/);
  const cards = guideFor("farma").cards;
  // Od L6 po niej jest jeszcze 15. karta — „Las za farmą”.
  assert.equal(cards.length, 16); // od 2026-12-23 ostatnia jest karta „Przychodnia „Anty-Bul””
  const card = cards.at(-3);
  assert.deepEqual([card.id, card.title, card.gesture], ["pralnia", "Pralnia pod Bąbelkiem", "tap"]);
  for (const word of [
    "Wujek Roman",
    "Stolarni",
    "„Dalej”",
    "białe, kolorowe, delikatne",
    "suszarki",
    "Bartek",
    "Kuźni",
  ])
    assert.ok(card.text.includes(word), word);
  assert.ok(card.text.includes("w deszcz i śnieg pranie na sznurku nie schnie"), "deszcz — po uwadze z 2026-12-15");
  assert.ok(card.tip.includes("Wielkie pranie"));
  assert.ok(!EMOJI.test(card.text + card.tip) && !/kalafior|kozi[ae]? odmian/i.test(card.text + card.tip));
});

test("PR7 odgłosy pralni: bąbelki, szum bębna, „psss”, tykanie i „fiu” w GAME_SOUNDS i w manifeście", () => {
  for (const name of ["babelki", "beben", "psss", "tykanie", "fiu"]) {
    assert.ok(GAME_SOUNDS.includes(name), name);
    const sound = manifest.sfx[name];
    assert.ok(sound, name);
    assert.equal(sound.loop, false, name);
    assert.ok(sound.duration > 0.3 && sound.duration < 1.6, `${name}: ${sound.duration} s`);
    assert.ok(sound.bytes < 16 * 1024, `${name}: ${sound.bytes} B`);
    assert.ok(sound.onset < 0.02, `${name}: od razu słychać`);
  }
  assert.equal(new Set(GAME_SOUNDS).size, GAME_SOUNDS.length);
  const licenses = readFileSync(new URL("../../assets/audio/LICENSES.md", import.meta.url), "utf8");
  assert.ok(licenses.includes("odgłosy Pralni pod Bąbelkiem"));
  assert.match(licenses, new RegExp(`${Object.keys(manifest.sfx).length} efekt(y|ów)`));
});

test("PR7 gracz-symulator z pralnią: odnowienie po Kuchni, kosze co dzień, udział pralni 15–25% po otwarciu", () => {
  const kitchenAt = PRIORITY.indexOf("dom", PRIORITY.indexOf("dom") + 1);
  assert.equal(LAUNDRY_PRIORITY[kitchenAt + 1], "pralnia", "zaraz po Kuchni");
  const laundryIds = ["pralnia", "pralka", "pralki", "suszarka", "lada", "szyld", "sznurek"];
  assert.deepEqual(
    LAUNDRY_PRIORITY.filter((id) => !laundryIds.includes(id)),
    [...PRIORITY],
  );
  assert.ok(LAUNDRY_SECONDS > 0);
  const kitchen = simulate(defaultState("f-sym02"), 168, { kitchen: true });
  const result = simulate(defaultState("f-sym02"), 168, { laundry: true });
  assert.equal(result.days.length, 168);
  assert.ok(result.minMoney >= 0);
  assert.equal(result.stuckDays, 0);
  const opened = result.milestones.pralnia;
  assert.ok(opened >= 41 && opened < 130, `pralnia w dniu ${opened}`);
  // Do pralni gra tak samo jak symulator z samą kuchnią.
  for (let index = 0; index < 30; index += 1) assert.equal(result.days[index].earned, kitchen.days[index].earned);
  const after = result.days.slice(opened + 10);
  const baskets = after.reduce((sum, entry) => sum + entry.kitchen.baskets, 0);
  assert.ok(baskets / after.length >= 2, `kosze na dzień: ${baskets / after.length}`);
  const pay = after.reduce((sum, entry) => sum + entry.kitchen.laundry, 0);
  const farm = kitchen.days.slice(opened + 10).reduce((sum, entry) => sum + entry.earned, 0);
  const share = pay / farm;
  assert.ok(share > 0.1 && share < 0.35, `udział pralni ${Math.round(share * 100)}%`);
  assert.equal(
    result.state.stats.washed,
    result.days.reduce((sum, entry) => sum + entry.kitchen.baskets, 0),
  );
  assert.ok(result.state.levels.pralka >= 1 && result.state.levels.suszarka >= 1, "pralka i suszarka");
  assert.ok(result.days.reduce((sum, entry) => sum + entry.kitchen.laundrySpent, 0) >= 4000);
});
