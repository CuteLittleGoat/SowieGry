// Wskazówki Sowich Eventów na trasie gier zręcznościowych (Analiza 15, rozdz. 4): próg, zebranie, powrót przegapionej,
// trasa identyczna z eventem i bez.
import assert from "node:assert/strict";
import { test } from "node:test";
import { eventById } from "../../SowieEventy/rejestr.js";
import { createRun as createFlight } from "../../SowaWChmurach/game.js";
import { STEADY } from "../../SowaWChmurach/extras.js";
import { createRun as createTrackRun } from "../../SowieTory/game.js";
import { TRACK } from "../../SowieTory/config.js";
import { STAGES } from "../../SowieTory/stages.js";
import { BIOMES } from "../../SowiaUcieczka/backgrounds.js";
import { BIOME_LENGTH } from "../../SowiaUcieczka/config.js";
import { createRun as createEscape } from "../../SowiaUcieczka/game.js";

const STEP = 1 / 60;
const clueOf = (gameId, event = "noir") => {
  const { od, co, ulga } = eventById(event).wskazowki.find((entry) => entry.gra === gameId);
  return { od, co, ulga };
};

test("progi wypadają tam, gdzie mówi Teczka: Osiedle PRL i Blokowisko PRL", () => {
  assert.equal(BIOMES[Math.floor(clueOf("runner").od / BIOME_LENGTH)].name, "Osiedle PRL");
  const stage = STAGES[Math.floor(clueOf("sowa3").od / TRACK.stageLength)];
  assert.match(stage.name, /blokowisku z PRL/);
  assert.equal(Math.floor(clueOf("sowa3").od / TRACK.stageLength), 2, "trzecia plansza");
});

test("Listy z Wysokiej Dziupli: Pan Dymek lata nad Miastem, dzik zwiedza festiwal roślin na drugiej planszy", () => {
  const biom = (metry) => BIOMES[Math.floor(metry / BIOME_LENGTH)].name;
  const runner = clueOf("runner", "czarodziej");
  assert.equal(biom(runner.od), "Miasto");
  assert.equal(biom(runner.od + runner.co), "Miasto", "przegapiony dymek wraca jeszcze nad Miastem");
  const tory = clueOf("sowa3", "czarodziej");
  const plansza = Math.floor(tory.od / TRACK.stageLength);
  assert.deepEqual([plansza, STAGES[plansza].id], [1, "festiwal"]);
  for (const seed of ["listy-1", "listy-2", "listy-3"]) {
    const caught = track({ seed, clue: tory, startStage: 1, chase: true });
    assert.equal(caught.taken.length, 1, seed);
    assert.ok(caught.taken[0] >= tory.od - 2 && caught.taken[0] < 2 * TRACK.stageLength, `${seed}: ${caught.taken[0]}`);
    const missed = track({ seed, clue: tory, startStage: 1, chase: false });
    assert.ok(missed.clues.length >= 2, `${seed}: przegapiony dzik czeka dalej na tej samej planszy`);
    const taken = escape({ seed, clue: runner, from: 1000, until: 2000 }).taken;
    assert.ok(taken.length === 1 && taken[0] >= runner.od, seed);
  }
});

// Sowia Ucieczka: bieg bez trafień i bez sterowania od `from` m do `until` m. → { patterns, clues, taken }
function escape({ seed, clue, from = 0, until, skip = false }) {
  const run = createEscape({ seed, safe: true, clue });
  if (from) run.warp(from);
  const result = { patterns: [], clues: [], taken: [] };
  const seen = new Set();
  for (let time = 0; time < 400 && run.state.distance < until; time += STEP) {
    run.update(STEP);
    for (const item of run.state.clues) {
      if (!seen.has(item)) result.clues.push(item.x);
      seen.add(item);
      // „Przegapiona”: gracz ją przeskoczył.
      if (skip) item.y = -9;
    }
    for (const event of run.takeEvents()) {
      if (event.type === "pattern") result.patterns.push([event.id, event.start]);
      if (event.type === "clue") result.taken.push(run.state.distance);
    }
  }
  return result;
}

test("Sowia Ucieczka: wskazówka za progiem na drodze sowy, zebrana raz; trasa taka sama jak bez eventu", () => {
  const clue = clueOf("runner");
  for (const seed of ["noir-1", "noir-2", "noir-3"]) {
    const options = { seed, from: 1700, until: 3000 };
    const event = escape({ ...options, clue });
    assert.equal(event.taken.length, 1, seed);
    assert.ok(event.taken[0] >= clue.od && event.taken[0] < clue.od + 450, `${seed}: ${event.taken[0]} m`);
    assert.deepEqual(event.patterns, escape({ ...options, clue: null }).patterns, `${seed}: trasa`);
    // Przegapiona wraca dalej na trasie.
    const missed = escape({ ...options, clue, skip: true });
    assert.equal(missed.taken.length, 0);
    assert.ok(missed.clues.length >= 2, `${seed}: ${missed.clues}`);
    assert.ok(missed.clues[1] - missed.clues[0] >= clue.co);
  }
  assert.deepEqual(escape({ seed: "noir-1", clue: null, from: 2000, until: 2600 }).clues, []);
});

test("Sowia Ucieczka: rejs na humbaku zdejmuje wskazówkę z trasy, ale zaraz po nim jest następna", () => {
  const run = createEscape({ seed: "noir-rejs", safe: true, clue: { od: 60, co: 300 } });
  while (!run.state.clues.length) run.update(STEP);
  run.fillSplash();
  while (!run.state.bonus) run.update(STEP);
  assert.equal(run.state.clues.filter((item) => item.x > run.state.owl.x).length, 0);
  const events = [];
  for (let time = 0; time < 60 && !events.includes("clue"); time += STEP) {
    run.update(STEP);
    events.push(...run.takeEvents().map((event) => event.type));
  }
  assert.ok(events.includes("bonusEnd") && events.includes("clue"));
});

// Sowie Tory: plansza od początku bez trafień; `chase` — sowa zjeżdża na tor wskazówki. → jak w Ucieczce
function track({ seed, clue, startStage, chase }) {
  const run = createTrackRun({ seed, safe: true, clue, startStage });
  const result = { patterns: [], clues: [], taken: [] };
  const seen = new Set();
  for (let time = 0; time < 200 && run.state.phase === "run"; time += STEP) {
    const ahead = run.state.clues.find((item) => !item.taken && item.at > run.state.stageDistance);
    if (ahead) {
      if (!seen.has(ahead)) result.clues.push(ahead.at);
      seen.add(ahead);
      const wanted = chase ? ahead.lane : ahead.lane === 1 ? 0 : 1;
      if (ahead.at - run.state.stageDistance < 25 && run.state.owl.lane !== wanted)
        run.input(run.state.owl.lane < wanted ? "right" : "left");
    }
    run.update(STEP);
    for (const event of run.takeEvents()) {
      if (event.type === "pattern") result.patterns.push([event.id, event.start]);
      if (event.type === "clue") result.taken.push(run.state.stage * TRACK.stageLength + run.state.stageDistance);
    }
  }
  return result;
}

test("Sowie Tory: wskazówka na trzeciej planszy, zebrana na jej torze; przegapiona wraca; trasa bez zmian", () => {
  const clue = clueOf("sowa3");
  for (const seed of ["noir-1", "noir-2", "noir-3"]) {
    const caught = track({ seed, clue, startStage: 2, chase: true });
    assert.equal(caught.taken.length, 1, seed);
    assert.ok(caught.taken[0] >= clue.od - 2 && caught.taken[0] < 3 * TRACK.stageLength, `${seed}: ${caught.taken[0]}`);
    const missed = track({ seed, clue, startStage: 2, chase: false });
    assert.equal(missed.taken.length, 0);
    assert.ok(missed.clues.length >= 2, `${seed}: ${missed.clues}`);
    assert.ok(missed.clues[1] - missed.clues[0] >= clue.co);
    assert.deepEqual(caught.patterns, track({ seed, clue: null, startStage: 2, chase: false }).patterns);
  }
  assert.deepEqual(
    track({ seed: "noir-1", clue, startStage: 0, chase: true }).clues,
    [],
    "na pierwszej planszy jej nie ma",
  );
});

test("Sowa w Chmurach: wskazówka nad stałą platformą ścieżki, zebrana raz; przegapiona wraca; lot bez zmian", () => {
  const clue = clueOf("jumper");
  const snapshot = (run) => ({
    platforms: run.state.platforms.map((item) => [item.type, item.x, item.y]),
    hazards: run.state.hazards.map((item) => [item.kind, item.x0, item.y0]),
    goats: run.state.goats.map((item) => [item.kind, item.from.y]),
    hearts: run.state.hearts.map((item) => item.y),
    leaves: run.state.leaves.map((item) => [item.kind, item.x, item.y]),
  });
  for (const seed of ["noir-1", "noir-2", "noir-3"]) {
    const run = createFlight({ seed, safe: true, clue });
    const plain = createFlight({ seed, safe: true });
    for (const flight of [run, plain]) flight.warp(clue.od - 5);
    assert.deepEqual(snapshot(run), snapshot(plain), `${seed}: lot`);
    const [item] = run.state.clues;
    assert.ok(item.y >= clue.od && item.y < clue.od + 40, `${seed}: ${item.y}`);
    const platform = run.state.platforms.find(
      (entry) => entry.path && entry.baseX === item.x && entry.y < item.y && item.y - entry.y < 2,
    );
    assert.ok(platform && STEADY.has(platform.type), `${seed}: platforma pod wskazówką`);
    // Przegapiona: 60 m wyżej czeka następna.
    run.warp(clue.co + 30);
    const next = run.state.clues.find((entry) => entry.y > item.y);
    assert.ok(next, `${seed}: następna`);
    Object.assign(run.state.owl, { x: next.x, y: next.y - 0.5, vy: 0 });
    run.takeEvents();
    run.update(STEP);
    assert.equal(run.takeEvents().filter((event) => event.type === "clue").length, 1);
    assert.equal(run.state.nextClueAt, Infinity);
  }
  const without = createFlight({ seed: "noir-1", safe: true });
  without.warp(600);
  assert.deepEqual(without.state.clues, []);
});
