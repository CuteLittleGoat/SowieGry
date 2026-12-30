// Testy jednostkowe lokatora na Farmie: Koza Kamerdyner (nagroda eventu „Noc Żywych Warzyw”) w domu Sówki — kiedy tam
// stoi, poranna pomoc do wyboru, wpis w zapisie i to, że bez nagrody Farma działa jak wcześniej.
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { eventById } from "../../SowieEventy/rejestr.js";
import { KAMERDYNER } from "../../SowieEventy/zombie/lokator.js";
import { LODGER, LODGER_HELP, LODGER_HELP_IDS, LODGER_LINES } from "../../SowiaFarma/data/lodger.js";
import { houseScene } from "../../SowiaFarma/data/scenes.js";
import { seasonOf } from "../../SowiaFarma/config.js";
import { PLANTS, inSeason, seedKey } from "../../SowiaFarma/data/plants.js";
import { tilesOf } from "../../SowiaFarma/sim/areas.js";
import { advanceDay } from "../../SowiaFarma/sim/day.js";
import {
  chooseHelp,
  emptyLodger,
  greetLodger,
  hasLodger,
  lodgerLine,
  lodgerMorning,
  normalizeLodger,
  ownedRewards,
  setLodger,
} from "../../SowiaFarma/sim/lodger.js";
import { defaultState, loadState } from "../../SowiaFarma/state.js";
import { lodgerPose } from "../../SowiaFarma/ui/lodger.js";
import { lodgerMorningText } from "../../SowiaFarma/ui/texts.js";
import { findPath, spotAt, standTile, walkable } from "../../SowiaFarma/world/tilemap.js";

afterEach(() => setLodger(false));

const farma = () => defaultState("lokator");
const zPomoca = (pomoc) => {
  const state = farma();
  state.lokator.pomoc = pomoc;
  return state;
};
// Pole z `ile` suchymi roślinami.
const zasiej = (state, ile) =>
  tilesOf(state.areas.pole)
    .slice(0, ile)
    .forEach((tile) => Object.assign(tile, { t: "grzadka", plant: "rzodkiewka", age: 0, wet: 0, obj: undefined }));

test("Koza Kamerdyner stoi w domu tylko z nagrodą, a wszędzie da się dojść", () => {
  assert.equal(LODGER.reward, eventById("zombie").nagrody[0]);
  for (let level = 0; level <= 4; level += 1) {
    const scene = houseScene(level);
    const state = farma();
    state.levels.gablota = 1;
    const { x, y } = scene.objects.find((object) => object.kind === "lodger");
    setLodger(false);
    assert.equal(spotAt(scene, state, x, y).kind, "ground", "bez nagrody zwykła podłoga");
    assert.equal(walkable(scene, state, x, y), true);
    setLodger(true);
    assert.equal(spotAt(scene, state, x, y).object.id, LODGER.id);
    assert.equal(walkable(scene, state, x, y), false);
    for (const object of scene.objects) {
      if (object.requires && !state.levels[object.requires]) continue;
      const stand = standTile(scene, state, object.x, object.y);
      assert.ok(findPath(scene, state, scene.entry, stand), `${object.id} na poziomie ${level}`);
    }
    for (const slot of scene.slots)
      assert.ok(findPath(scene, state, scene.entry, standTile(scene, state, slot.x, slot.y)), slot.id);
  }
});

test("bez nagrody ranek jest taki sam jak wcześniej", () => {
  const state = farma();
  assert.equal(hasLodger(), false);
  assert.deepEqual(ownedRewards(state), []);
  assert.equal(lodgerMorning(state), null);
  assert.ok(!advanceDay(state).events.some((event) => event.type === "lodger"));
});

test("podlewanie: trzy suche grządki, nigdy cudze i nic, gdy mokro", () => {
  setLodger(true);
  const state = zPomoca("podlewanie");
  zasiej(state, 5);
  assert.deepEqual(lodgerMorning(state), { type: "lodger", help: "podlewanie", count: 3 });
  assert.equal(tilesOf(state.areas.pole).filter((tile) => tile.wet > 0).length, 3);
  assert.equal(lodgerMorning(state).count, 2);
  const mokro = lodgerMorning(state);
  assert.equal(mokro.count, 0);
  assert.match(lodgerMorningText(mokro), /wszystko mokre/);
  assert.match(lodgerMorningText({ help: "podlewanie", count: 1 }), /podlała 1 grządkę/);
  assert.match(lodgerMorningText({ help: "podlewanie", count: 3 }), /podlała 3 grządki/);
});

test("znaczki dają 60 Dziupaków, a taca dwa nasiona na pole z tej pory roku", () => {
  setLodger(true);
  const znaczki = zPomoca("znaczki");
  const przed = [znaczki.money, znaczki.stats.earned];
  const event = lodgerMorning(znaczki);
  assert.equal(event.money, 60);
  assert.deepEqual([znaczki.money - przed[0], znaczki.stats.earned - przed[1]], [60, 60]);
  assert.match(lodgerMorningText(event), /nakleiła znaczki na pocztę: 60 /);

  const taca = zPomoca("taca");
  const nasiona = lodgerMorning(taca);
  const [[key, count]] = Object.entries(nasiona.items);
  const roslina = PLANTS.find((entry) => seedKey(entry) === key);
  assert.equal(count, 2);
  assert.ok(roslina.place === "pole" && inSeason(roslina, seasonOf(taca.day)) && !roslina.unlock?.premium);
  assert.equal((taca.bag[key] || 0) + (taca.chest[key] || 0) - (farma().bag[key] || 0), 2);
  assert.match(lodgerMorningText(nasiona), /przyniosła na tacy 2 × Nasiona: /);
  assert.match(lodgerMorningText({ help: "taca" }), /pustą tacę/);
  assert.equal(lodgerMorningText({ help: "nieznana" }), "");
});

test("noc: pomoc jest w karcie „Poranek” każdego dnia, a wejściowy stan się nie zmienia", () => {
  setLodger(true);
  let state = zPomoca("znaczki");
  const przed = JSON.stringify(state);
  for (let day = 0; day < 5; day += 1) {
    const { state: next, events } = advanceDay(state);
    assert.equal(events.filter((event) => event.type === "lodger").length, 1);
    if (!day) assert.equal(JSON.stringify(state), przed);
    assert.ok(next.money >= state.money + 60);
    state = next;
  }
});

test("zapis: stary bez lokatora, zepsuty i zwykły; wybór i powitanie zostają", () => {
  const stary = farma();
  delete stary.lokator;
  assert.deepEqual(loadState(JSON.stringify(stary)).lokator, emptyLodger());
  for (const zly of [null, 7, "x", [], {}, { pomoc: "lizanie", od: -3 }, { pomoc: "toString", od: 1.5 }])
    assert.deepEqual(normalizeLodger(zly), emptyLodger());
  const state = farma();
  assert.equal(lodgerLine(state), LODGER.welcome);
  assert.equal(greetLodger(state), true);
  assert.equal(greetLodger(state), false);
  assert.ok(LODGER_LINES.includes(lodgerLine(state)));
  assert.equal(chooseHelp(state, "taca"), true);
  assert.equal(chooseHelp(state, "taca"), false);
  assert.equal(chooseHelp(state, "lizanie"), false);
  assert.deepEqual(loadState(JSON.stringify(state)).lokator, { pomoc: "taca", od: state.day });
});

test("teksty i pozy: rodzaj żeński, raciczki, bez emoji, a rysunek do każdej pozy", () => {
  const teksty = JSON.stringify([LODGER, LODGER_HELP, LODGER_LINES]);
  assert.doesNotMatch(teksty, /kopyt|\p{Extended_Pictographic}/iu);
  assert.doesNotMatch(teksty, /(?:lizał|pytał|zrobił|wytarł|zajął)em/i);
  assert.deepEqual(LODGER_HELP_IDS, ["podlewanie", "znaczki", "taca"]);
  assert.equal(new Set(LODGER_LINES).size, LODGER_LINES.length);
  const pozy = new Set();
  for (let czas = 0; czas < 30; czas += 0.25) pozy.add(lodgerPose(czas, false));
  assert.deepEqual([...pozy].sort(), ["stoi", "znaczek"]);
  assert.equal(lodgerPose(0, false), "stoi", "przy ograniczonym ruchu stoi");
  assert.equal(lodgerPose(5, true), "radosna");
  for (const poza of [...pozy, "radosna"]) assert.ok(KAMERDYNER[poza], poza);
});
