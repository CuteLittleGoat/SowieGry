// Sowia Farma — Pralnia pod Bąbelkiem, uwagi właściciela z 2026-12-15: ściana z drzwiami tarasowymi między sklepem
// a podwórkiem, Dłuższy sznurek za Dziupaki (Stolarnia), Drugi sznurek za Wypluffki (Sowi Butik) i pranie na sznurku,
// które w deszcz, burzę i śnieg nie schnie — ani w dzień, ani w nocy (przełożenie do suszarki, Trybik).
import assert from "node:assert/strict";
import { test } from "node:test";
import { LAUNDRY_LEVELS, LINE_LENGTHS, LINE_SECONDS, SECOND_LINE, SOCK } from "../../SowiaFarma/data/laundry.js";
import {
  LAUNDRY_W,
  LAUNDRY_WALLS,
  LAUNDRY_YARD,
  LINE_ROWS,
  LINE_X,
  PATIO_ROWS,
  laundryScene,
  sceneFor,
} from "../../SowiaFarma/data/scenes.js";
import { UPGRADES } from "../../SowiaFarma/data/upgrades.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import { applyPending, buy, shopOffers } from "../../SowiaFarma/sim/economy.js";
import {
  basketById,
  basketPlace,
  claimButikLine,
  hangBasket,
  laundryNight,
  laundryOf,
  laundryTick,
  lineCount,
  lineDries,
  lineLength,
  lineSpots,
  nextStep,
  normalizeLaundry,
  sortBasket,
  tapRobot,
  washBasket,
} from "../../SowiaFarma/sim/laundry.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { paintItemIcon } from "../../SowiaFarma/render/art/items.js";
import { drawPatioWall } from "../../SowiaFarma/render/art/laundry.js";
import { drawInterior } from "../../SowiaFarma/render/interior.js";
import { drawLaundryActors, drawYardFall, laundryAnimated } from "../../SowiaFarma/render/laundry.js";
import { itemInfo } from "../../SowiaFarma/data/items.js";
import { robotEventText, stageText, stepLabel } from "../../SowiaFarma/ui/laundry.js";
import { fallText, hintFor, morningLines } from "../../SowiaFarma/ui/texts.js";
import { findPath, lineClear, spotAt, standTile, walkable } from "../../SowiaFarma/world/tilemap.js";
import { CATALOG, isReady, itemById } from "../../shared/meta/wypluffki.js";
import { hasShopIcon, shopIcon } from "../../shared/dziupla/butik-icons.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const FALLS = ["deszcz", "burza", "snieg"];

/** Farma z otwartą pralnią (poziomy urządzeń do testu) w dniu `day`; `second` — z Drugim sznurkiem. */
function openLaundry({ day = 41, levels = {}, second = false } = {}) {
  const state = defaultState("f-sznur1");
  state.day = day;
  state.town.hearts = 8;
  Object.assign(state.levels, { pralnia: 1, ...levels });
  const loaded = loadState(JSON.parse(JSON.stringify(state)));
  if (second) claimButikLine(loaded, [SECOND_LINE]);
  laundryOf(loaded);
  return loaded;
}

/** Mokry kosz testowy (po praniu) — od razu w stanie „mokre” na ladzie. */
function wetBasket(state, who = "henio") {
  const laundry = laundryOf(state);
  const basket = {
    id: `k${laundry.next}`,
    who,
    day: state.day,
    due: state.day + 2,
    items: ["czapka", "recznik", "koszula", "sweterek"],
    wants: { iron: false, scent: null, mend: false },
    sorted: 0,
    stage: "mokre",
    done: { iron: false, scent: false, mend: false },
    big: false,
    rainbow: false,
  };
  laundry.next += 1;
  laundry.baskets.push(basket);
  return basket;
}

/** Płótno na niby: liczy wypełnienia i złe liczby (NaN, nieskończoność) w wywołaniach. */
function fakeContext() {
  const calls = { fill: 0, bad: 0 };
  const check = (...values) => {
    if (values.some((value) => typeof value === "number" && !Number.isFinite(value))) calls.bad += 1;
  };
  const names = [
    "stroke",
    "fillRect",
    "drawImage",
    "beginPath",
    "closePath",
    "moveTo",
    "lineTo",
    "arcTo",
    "quadraticCurveTo",
    "bezierCurveTo",
    "arc",
    "ellipse",
    "rect",
    "roundRect",
    "save",
    "restore",
    "translate",
    "rotate",
    "scale",
    "setTransform",
    "clip",
    "setLineDash",
    "fillText",
  ];
  const gradient = { addColorStop: check };
  return {
    calls,
    ...Object.fromEntries(names.map((name) => [name, check])),
    fill: () => (calls.fill += 1),
    measureText: (text) => ({ width: String(text).length * 0.1 }),
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
  };
}

test("Sznurki 2026-12-15: Dłuższy sznurek w Stolarni (3 → 4 → 5 miejsc za Dziupaki), zapis poziomu", () => {
  assert.deepEqual(LINE_LENGTHS, [3, 4, 5]);
  assert.equal(LAUNDRY_LEVELS.sznurek, 2);
  const upgrade = UPGRADES.sznurek;
  assert.deepEqual(
    [upgrade.shop, upgrade.kind, upgrade.requires, upgrade.levels.map((level) => level.money)],
    ["stolarnia", "level", { pralnia: 1 }, [2500, 6000]],
  );
  assert.deepEqual(upgrade.names, ["Sznurek (3 kosze)", "Dłuższy sznurek (4 kosze)", "Najdłuższy sznurek (5 koszy)"]);
  for (const level of upgrade.levels) assert.deepEqual([level.items, level.anyCategory], [{}, {}], "tylko Dziupaki");
  // Przed odnowieniem pralni nie ma go w Stolarni; po odnowieniu — jest, a zakup działa od rana.
  const closed = defaultState("f-sznur2");
  closed.money = 100000;
  assert.ok(!shopOffers(closed, "stolarnia").some((offer) => offer.id === "sznurek"));
  const state = openLaundry();
  state.money = 100000;
  const offer = shopOffers(state, "stolarnia").find((entry) => entry.id === "sznurek");
  assert.deepEqual([offer.name, offer.price, offer.cost.money], ["Dłuższy sznurek (4 kosze)", 2500, 2500]);
  assert.equal(buy(state, "stolarnia", "ulepszenie:sznurek").ok, true);
  applyPending(state);
  assert.equal(state.levels.sznurek, 1);
  assert.equal(lineLength(state), 4);
  assert.equal(laundryOf(state).machines.sznurek.length, 4);
  // Zapis: poziom ponad najwyższy — przycięty, a stary zapis bez poziomu — zwykły sznurek.
  const saved = JSON.parse(JSON.stringify(state));
  saved.levels.sznurek = 9;
  assert.equal(loadState(saved).levels.sznurek, 2);
  delete saved.levels.sznurek;
  const old = loadState(saved);
  assert.equal(lineLength(old), 3);
  assert.equal(lineSpots(old), 3);
});

test("Sznurki 2026-12-15: Drugi sznurek z Sowiego Butiku — rzecz za Wypluffki, ikonka, odbiór raz na zawsze", () => {
  const entry = itemById(SECOND_LINE);
  assert.ok(entry && CATALOG.includes(entry));
  assert.deepEqual(
    [entry.kind, entry.label, entry.cena, entry.rarity, entry.requires],
    ["farma", "Drugi sznurek na pranie", 599, "epicki", "farma"],
  );
  assert.equal(isReady(entry), true, "da się kupić — rysunek w grze gotowy");
  assert.ok(!entry.powtarzalny, "jednorazowy");
  assert.doesNotMatch(entry.text, EMOJI);
  assert.ok(hasShopIcon(SECOND_LINE));
  const icon = shopIcon(SECOND_LINE);
  assert.match(icon, /^<svg class="dz-icon-svg" viewBox="0 0 40 40"/);
  assert.ok(icon.includes("#3b2f4a") && icon.includes('fill="#fff"'), "kontur i błysk");
  assert.ok(!/NaN|undefined/.test(icon));
  // Odbiór: bez zakupu nic, z zakupem — raz; potem dziennik „na zawsze” nic już nie dodaje.
  const state = openLaundry();
  assert.equal(claimButikLine(state, ["farma:fontanna-sowka"]), false);
  assert.equal(lineCount(state), 1);
  assert.equal(claimButikLine(state, [SECOND_LINE]), true);
  assert.equal(claimButikLine(state, [SECOND_LINE]), false);
  assert.deepEqual([lineCount(state), lineSpots(state)], [2, 6]);
  assert.equal(state.pralnia.machines.sznurek.length, 6);
  // Z Dłuższym sznurkiem oba sznurki są dłuższe.
  state.levels.sznurek = 2;
  laundryOf(state);
  assert.equal(state.pralnia.machines.sznurek.length, 10);
  // Zapis: zostaje po wczytaniu; zły — nie ma drugiego sznurka; stara farma bez pralni też może go odebrać wcześniej.
  assert.equal(loadState(JSON.parse(JSON.stringify(state))).pralnia.secondLine, true);
  assert.equal(normalizeLaundry({ secondLine: "tak" }).secondLine, false);
  assert.equal(normalizeLaundry({}).secondLine, false);
  const early = defaultState("f-sznur3");
  assert.equal(claimButikLine(early, [SECOND_LINE]), true);
  assert.equal(early.pralnia.secondLine, true);
  assert.equal(lineCount(loadState(JSON.parse(JSON.stringify(early)))), 2);
});

test("Sznurki 2026-12-15: scena — ściana z drzwiami tarasowymi, sznurki na podwórku, drogi do wszystkiego", () => {
  assert.deepEqual([LAUNDRY_W, LAUNDRY_YARD, LINE_X, LINE_ROWS, PATIO_ROWS], [22, 14, 16, [4, 6], [4, 7]]);
  const state = openLaundry();
  const scene = sceneFor("pralnia", state);
  assert.equal(scene.id, "pralnia-1-0-0-0", "zwykły sznurek — ta sama scena co wcześniej");
  assert.deepEqual(
    scene.blocked.map((tile) => [...tile]),
    [
      [LAUNDRY_YARD, LAUNDRY_WALLS],
      [LAUNDRY_YARD, 7],
    ],
  );
  // Ściana: kafelki pod szybami zajęte, przejście (rzędy 4–6) wolne, a lot przez ścianę — zatrzymany.
  for (const [x, y] of scene.blocked) assert.equal(spotAt(scene, state, x, y).kind, "wall");
  for (let y = PATIO_ROWS[0]; y < PATIO_ROWS[1]; y += 1) {
    assert.ok(walkable(scene, state, LAUNDRY_YARD, y), `taras ${y}`);
    assert.ok(walkable(scene, state, LAUNDRY_YARD - 1, y), `wycieraczka ${y}`);
  }
  assert.equal(lineClear(scene, state, { x: 12, y: 3 }, { x: 17, y: 3 }), false, "przez ścianę");
  assert.equal(lineClear(scene, state, { x: 12, y: 7 }, { x: 17, y: 7 }), false, "przez dolną szybę");
  assert.equal(lineClear(scene, state, { x: 12, y: 5 }, { x: 15, y: 5 }), true, "przez drzwi");
  const path = findPath(scene, state, { x: 12, y: 3 }, { x: 15, y: 3 });
  assert.ok(path.some((tile) => tile.y >= PATIO_ROWS[0] && tile.y < PATIO_ROWS[1] && tile.x === LAUNDRY_YARD));
  // Najdłuższe dwa sznurki: inna scena, oba w granicach podwórka, drogi do wszystkiego, skarpetka na wolnej trawie.
  const full = openLaundry({ levels: { sznurek: 2, pralki: 2, suszarka: 2, maszyna: 1, lada: 2 }, second: true });
  const big = sceneFor("pralnia", full);
  assert.equal(big.id, "pralnia-3-2-1-2-5x2");
  assert.equal(sceneFor("pralnia", openLaundry({ levels: { sznurek: 1 } })).id, "pralnia-1-0-0-0-4x1");
  const lines = big.objects.filter((object) => object.kind === "line");
  assert.deepEqual(
    lines.map((object) => [object.id, object.line, object.x, object.y, object.w]),
    [
      ["sznurek", 0, LINE_X, 4, 5],
      ["sznurek-2", 1, LINE_X, 6, 5],
    ],
  );
  assert.deepEqual([big.lineW, big.lines], [5, 2]);
  for (const object of big.objects) {
    assert.ok(object.x >= 0 && object.x + object.w <= big.w, object.id);
    if (object.kind === "line") assert.ok(object.x > LAUNDRY_YARD && object.x + object.w < big.w, object.id);
    const stand = standTile(big, full, object.x, object.y);
    assert.ok(stand && findPath(big, full, big.entry, stand), `${object.id}: droga`);
  }
  for (const [x, y] of SOCK.spots) {
    assert.ok(x > LAUNDRY_YARD && x < LAUNDRY_W, `${x},${y}`);
    assert.ok(walkable(big, full, x, y), `skarpetka na wolnej trawie ${x},${y}`);
    assert.ok(findPath(big, full, big.entry, { x, y }), `${x},${y}: droga`);
  }
  assert.equal(laundryScene({ sznurek: 9 }, { lines: 5 }).objects.filter((o) => o.kind === "line").length, 1);
});

test("Sznurki 2026-12-15: w deszcz, burzę i śnieg pranie na sznurku nie schnie — ani w dzień, ani w nocy", () => {
  for (const weather of FALLS) {
    assert.equal(LINE_SECONDS[weather], null, weather);
    const state = openLaundry();
    state.weather.today = weather;
    assert.equal(lineDries(state), false);
    const basket = wetBasket(state);
    const hung = hangBasket(state, basket.id, "sznurek");
    assert.deepEqual([hung.ok, hung.seconds, hung.from], [true, null, null]);
    assert.deepEqual(laundryTick(state, 5000), []);
    assert.equal(basket.stage, "suszenie");
    // Noc w deszcz: pranie wisi dalej (nie liczy się do „wyschło w nocy”).
    assert.equal(laundryNight(state), 0);
    assert.equal(basket.stage, "suszenie");
    assert.deepEqual(basketPlace(state, basket.id), { machine: "sznurek", index: 0 });
    assert.equal(state.pralnia.machines.sznurek[0].left, null);
  }
  // Pogoda zmienia się w dzień (hak testowy): schnące pranie staje, a po deszczu schnie dalej od tego samego miejsca.
  const state = openLaundry();
  state.weather.today = "slonce";
  const basket = wetBasket(state);
  assert.equal(hangBasket(state, basket.id).seconds, 10);
  laundryTick(state, 4);
  state.weather.today = "deszcz";
  laundryTick(state, 100);
  assert.equal(state.pralnia.machines.sznurek[0].left, 6);
  state.weather.today = "pochmurno";
  assert.deepEqual(laundryTick(state, 6), [{ type: "dried", id: basket.id, machine: "sznurek" }]);
  // Słoneczna noc kończy wszystko jak wcześniej (także pranie, które wisi od deszczowego dnia).
  const sunny = openLaundry();
  sunny.weather.today = "mgla";
  const slow = wetBasket(sunny);
  hangBasket(sunny, slow.id);
  laundryTick(sunny, 3);
  assert.equal(laundryNight(sunny), 1);
  assert.equal(slow.stage, "gotowe");
});

test("Sznurki 2026-12-15: rano po deszczu — schnie od rana albo dalej mokre (karta „Poranek”), przez kilka nocy", () => {
  const state = openLaundry();
  state.weather.today = "snieg";
  const basket = wetBasket(state);
  hangBasket(state, basket.id);
  // Kolejne noce: dopóki pada, pranie wisi; pierwszy dzień bez opadów — schnie od rana według pogody.
  let current = state;
  for (let night = 0; night < 30; night += 1) {
    const { state: next, events } = advanceDay(current);
    current = next;
    const line = events.find((event) => event.type === "laundryLine");
    const kept = basketById(current, basket.id);
    if (!kept || kept.stage !== "suszenie") break;
    assert.ok(line, `noc ${night}: zdarzenie poranka`);
    assert.equal(line.count, 1);
    assert.equal(line.dries, lineDries(current));
    assert.equal(line.weather, current.weather.today);
    const slot = current.pralnia.machines.sznurek.find(Boolean);
    assert.equal(slot.left, line.dries ? LINE_SECONDS[current.weather.today] : null);
    const [text] = morningLines([line]).map((entry) => entry.text);
    assert.doesNotMatch(text, EMOJI);
    if (line.dries) {
      assert.equal(text, "Przestało padać — mokre pranie na sznurku w pralni (1 kosz) schnie od rana.");
      laundryTick(current, 30);
      assert.ok(["suche", "gotowe"].includes(basketById(current, basket.id).stage));
      break;
    }
    assert.equal(
      text,
      `Mokre pranie na sznurku w pralni (1 kosz) — ${fallText(current.weather.today)}, więc nie schnie. Suszarka wysuszy je w każdą pogodę.`,
    );
  }
  assert.ok(["suche", "gotowe"].includes(basketById(current, basket.id).stage), "w końcu wyschło");
  assert.deepEqual(
    FALLS.map((weather) => fallText(weather)),
    ["pada deszcz", "jest burza", "sypie śnieg"],
  );
});

test("Sznurki 2026-12-15: w deszcz mokre pranie ze sznurka do suszarki („Dalej: Do suszarki”), Trybik robi to sam", () => {
  const state = openLaundry({ levels: { suszarka: 1 } });
  state.weather.today = "deszcz";
  const first = wetBasket(state);
  const second = wetBasket(state, "ola");
  // Pierwszy do suszarki (wolna), drugi już tylko na sznurek.
  assert.equal(hangBasket(state, first.id, "suszarka").ok, true);
  assert.equal(hangBasket(state, second.id, "sznurek").ok, true);
  assert.equal(nextStep(state, second), "wait", "suszarka zajęta — czeka");
  assert.match(stageText(state, second), /^Na sznurku — pada deszcz, pranie nie schnie\. Przełóż je do suszarki/);
  laundryTick(state, 8);
  assert.ok(["suche", "gotowe"].includes(first.stage));
  assert.equal(nextStep(state, second), "move");
  assert.equal(stepLabel(state, "move"), "Do suszarki");
  const moved = hangBasket(state, second.id, "suszarka");
  assert.deepEqual([moved.ok, moved.seconds, moved.from], [true, 8, "sznurek"]);
  assert.equal(state.pralnia.machines.sznurek.filter(Boolean).length, 0);
  assert.deepEqual(basketPlace(state, second.id), { machine: "suszarka", index: 0 });
  // Ze sznurka na sznurek ani z suszarki na sznurek — nie.
  assert.equal(hangBasket(state, second.id, "sznurek").reason, "nie-mokre");
  laundryTick(state, 8);
  assert.ok(["suche", "gotowe"].includes(second.stage));
  // Podpowiedź w pralni: suszarka wolna — „Dalej: Do suszarki”.
  const free = openLaundry({ levels: { suszarka: 1 } });
  free.weather.today = "deszcz";
  const waiting = wetBasket(free);
  hangBasket(free, waiting.id, "sznurek");
  assert.equal(nextStep(free, waiting), "move");
  assert.equal(
    hintFor(free, { place: "pralnia" }),
    "Na dworze pada deszcz — pranie na sznurku nie schnie. Stuknij ladę i „Dalej: Do suszarki”.",
  );
  // Bez opadów — nic do przekładania („Czekaj”), bez suszarki — podpowiedź „poczeka”.
  const sunny = openLaundry({ levels: { suszarka: 1 } });
  const hanging = wetBasket(sunny);
  hangBasket(sunny, hanging.id, "sznurek");
  assert.equal(nextStep(sunny, hanging), "wait");
  const plain = openLaundry();
  plain.weather.today = "snieg";
  const alone = wetBasket(plain);
  hangBasket(plain, alone.id);
  assert.equal(nextStep(plain, alone), "wait");
  assert.equal(
    hintFor(plain, { place: "pralnia" }),
    "Na dworze sypie śnieg — pranie na sznurku nie schnie, poczeka, aż przestanie padać.",
  );
  assert.equal(stageText(plain, alone), "Na sznurku — sypie śnieg, pranie nie schnie. Poczeka, aż przestanie padać.");
  // Trybik w deszcz zdejmuje mokre pranie ze sznurka do wolnej suszarki.
  const robot = openLaundry({ levels: { suszarka: 1, trybik: 1 } });
  robot.weather.today = "burza";
  const rained = wetBasket(robot);
  hangBasket(robot, rained.id, "sznurek");
  robot.pralnia.robots = { trybik: { wound: 0, jam: 2 } };
  const tapped = tapRobot(robot, "trybik");
  assert.equal(tapped.ok, true);
  const event = tapped.events.find((entry) => entry.action === "zdjal");
  assert.deepEqual(event, { type: "robot", robot: "trybik", id: rained.id, action: "zdjal" });
  assert.deepEqual(basketPlace(robot, rained.id), { machine: "suszarka", index: 0 });
  assert.equal(robotEventText(robot, event), "Pada — Trybik zdjął mokre pranie Henia ze sznurka i włożył do suszarki.");
});

test("Sznurki 2026-12-15: rysunki — ściana z drzwiami, dwa najdłuższe sznurki, deszcz i śnieg nad podwórkiem bez złych liczb", () => {
  const state = openLaundry({ levels: { sznurek: 2, suszarka: 1 }, second: true });
  const scene = sceneFor("pralnia", state);
  for (let index = 0; index < 10; index += 1) {
    const basket = wetBasket(state, ["henio", "ola", "flora", "bogna", "pola"][index % 5]);
    assert.equal(hangBasket(state, basket.id, "sznurek").ok, true, `miejsce ${index}`);
  }
  assert.equal(hangBasket(state, wetBasket(state).id, "sznurek").reason, "sznurek-pelny");
  for (const weather of ["slonce", "wiatr", ...FALLS]) {
    state.weather.today = weather;
    for (const time of [0, 2.5]) {
      const context = fakeContext();
      drawInterior(context, scene, state);
      drawLaundryActors(context, scene, state, time);
      assert.equal(context.calls.bad, 0, `${weather} ${time}`);
      assert.ok(context.calls.fill > 100);
    }
  }
  // Opady rysują krople albo płatki; inna pogoda — nic. W deszcz pralnia się rusza (krople spadają).
  for (const [weather, drawn] of [
    ["deszcz", false],
    ["snieg", true],
    ["slonce", false],
  ]) {
    const context = fakeContext();
    drawYardFall(context, scene, weather, 1.5);
    assert.equal(context.calls.bad, 0);
    assert.equal(context.calls.fill > 0, drawn, weather);
  }
  const empty = openLaundry();
  empty.weather.today = "slonce";
  assert.equal(laundryAnimated(empty), false);
  empty.weather.today = "deszcz";
  assert.equal(laundryAnimated(empty), true);
  const wall = fakeContext();
  drawPatioWall(wall, LAUNDRY_YARD, { top: 4, bottom: 7, h: 9 });
  assert.equal(wall.calls.bad, 0);
  assert.ok(wall.calls.fill > 10);
  // Ikonki Dłuższego sznurka w Stolarni.
  for (const key of ["sprzet:sznurek-1", "sprzet:sznurek-2"]) {
    const context = fakeContext();
    paintItemIcon(context, itemInfo(key));
    assert.equal(context.calls.bad, 0, key);
    assert.ok(context.calls.fill > 8, key);
  }
});

test("Sznurki 2026-12-15: teksty — Poranek po zakupie, arkusz i podpowiedzi bez emoji", () => {
  const said = (level) => morningLines([{ type: "upgrade", id: "sznurek", level }]).map((entry) => entry.text);
  const [done, line] = morningLines([{ type: "upgrade", id: "sznurek", level: 1 }]);
  assert.equal(done.text, "Gotowe: Dłuższy sznurek (4 kosze).");
  assert.equal(line.text, "Bartek przesunął słupek na podwórku pralni — na sznurku zmieści się 4 kosze.");
  assert.deepEqual(said(2), [
    "Gotowe: Najdłuższy sznurek (5 koszy).",
    "Bartek przesunął słupek na podwórku pralni — na sznurku zmieści się 5 koszy.",
  ]);
  const state = openLaundry();
  state.weather.today = "deszcz";
  const basket = wetBasket(state);
  sortBasket(state, basket.id, 0);
  hangBasket(state, basket.id);
  for (const text of [stageText(state, basket), hintFor(state, { place: "pralnia" }), line.text])
    assert.doesNotMatch(text, EMOJI);
  // Zwykły dzień — bez zmian w krokach kosza.
  const sunny = openLaundry();
  const dry = wetBasket(sunny);
  assert.equal(nextStep(sunny, dry), "hang");
  assert.equal(stepLabel(sunny, "hang"), "Na sznurek");
  assert.equal(washBasket(sunny, dry.id).reason, "nie-na-ladzie");
});
