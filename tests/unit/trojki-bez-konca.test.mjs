// Sowie Trójki — tryb bez końca (Analiza 5, rozdz. 9.6 — drugi etap, 2026-12-01): losowane etapy z ziarnem (ta sama
// wędrówka dla tego samego ziarna), każdy etap poprawny i bez „ścian”, przeszkody wchodzą po kolei, ruchy przechodzą na
// kolejny etap z dodatkowymi (coraz mniej), koniec ruchów → „out”, dołożenie ruchów z zapasu, koniec wędrówki, Tryb
// Przytulny, prezent Sówki raz na wędrówkę, bez Humbaczego Finału i gwiazdek; symulator wędruje kilkanaście etapów.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkInvariants, listMoves } from "../../SowieTrojki/board.js";
import { playEndless } from "../../SowieTrojki/bot.js";
import { POINTS } from "../../SowieTrojki/config.js";
import {
  ENDLESS,
  ENDLESS_ELEMENTS,
  endlessOpen,
  endlessSeed,
  stageBonus,
  stageLevel,
  stageProblems,
} from "../../SowieTrojki/endless.js";
import { createLevelRun } from "../../SowieTrojki/game.js";
import { INTROS } from "../../SowieTrojki/levels.js";

const SEEDS = ["test:a", "test:b", "test:c", endlessSeed(1), endlessSeed(42)];

// Bieg trybu bez końca od 1. etapu.
function endlessRun(seed, options = {}) {
  return createLevelRun(stageLevel(seed, 1), {
    seed,
    endless: { next: (stage) => stageLevel(seed, stage) },
    ...options,
  });
}

// Ruch według podpowiedzi (najlepszy według szybkiej oceny).
function playHint(run) {
  const hint = run.hint();
  return hint.type === "tap" ? run.tap(hint.a) : run.swap(hint.a, hint.b);
}

test("etapy: to samo ziarno — ta sama plansza; 60 etapów każdego ziarna poprawnych, bez ścian i pól bez dopływu", () => {
  assert.deepEqual(stageLevel("test:a", 7), stageLevel("test:a", 7));
  assert.notDeepEqual(stageLevel("test:a", 7).board, stageLevel("test:b", 7).board);
  for (const seed of SEEDS) {
    for (let stage = 1; stage <= 60; stage += 1) {
      const level = stageLevel(seed, stage);
      assert.equal(level.stage, stage);
      assert.equal(level.id, ENDLESS.id);
      assert.deepEqual(stageProblems(level), [], `${seed}, etap ${stage}`);
      assert.ok(level.goals.length >= 1 && level.goals.length <= 3);
      assert.ok(level.kinds.length >= 4 && level.kinds.length <= 6);
      // Symetria jak w ręcznych poziomach (lustro lewo–prawo) — poza jajkami w górnym rzędzie.
      level.board.slice(1).forEach((line) => assert.equal(line, [...line].reverse().join(""), `${seed} ${stage}`));
      for (const key of level.intro) assert.ok(INTROS[key], key);
    }
  }
});

test("etapy: przeszkody wchodzą po kolei, nowość w swoim pierwszym etapie jest celem; cele rosną, ruchów coraz mniej", () => {
  const chars = { notes: /[KDE]/, crates: /[SB]/, eggs: /J/, tape: /t/, fogs: /\?/, canister: /C/, phones: /T/ };
  for (const seed of SEEDS) {
    for (let stage = 1; stage <= 40; stage += 1) {
      const board = stageLevel(seed, stage).board.join("");
      for (const [type, info] of Object.entries(ENDLESS_ELEMENTS)) {
        if (stage < info.from) assert.doesNotMatch(board, chars[type], `${seed}: ${type} przed etapem ${info.from}`);
      }
    }
    for (const [type, info] of Object.entries(ENDLESS_ELEMENTS)) {
      if (type === "tape" || type === "canister") continue;
      const level = stageLevel(seed, info.from);
      assert.ok(
        level.goals.some((goal) => goal.type === type),
        `${seed}: ${type} celem w etapie ${info.from}`,
      );
    }
  }
  assert.equal(stageLevel("test:a", 1).goals[0].type, "collect");
  assert.equal(stageLevel("test:a", 1).kinds.length, 4);
  assert.ok(stageBonus(1) > stageBonus(20));
  for (let stage = 1; stage < 80; stage += 1) assert.ok(stageBonus(stage + 1) <= stageBonus(stage));
  assert.equal(stageBonus(200), ENDLESS.bonusMin);
});

test("przebieg: cel etapu → faza „stage” i punkty; nextStage — nowa plansza, cele od zera, ruchy przechodzą + bonus", () => {
  const run = endlessRun("test:a");
  assert.equal(run.state.endless, true);
  assert.equal(run.state.stage, 1);
  assert.equal(run.state.moves, ENDLESS.startMoves);
  const firstBoard = run.board;
  run.state.goals[0].done = run.state.goals[0].count - 1;
  // Ruch, który zbiera choć jeden kafelek — w etapie 1 cel to „Zbierz” jednego rodzaju; dopełniamy go ręcznie.
  run.state.goals[0].count = run.state.goals[0].done;
  const before = run.state.score;
  const result = playHint(run);
  assert.equal(result.valid, true);
  const stage = result.events.find((event) => event.type === "stage");
  assert.ok(stage, "zdarzenie etapu");
  assert.equal(stage.points, POINTS.stage * 1);
  assert.equal(run.state.phase, "stage");
  assert.ok(run.state.score >= before + POINTS.stage);
  assert.equal(run.state.stagesDone, 1);
  // W fazie „stage” plansza nie przyjmuje ruchów, a finału nie ma.
  assert.equal(run.swap(0, 1).valid, false);
  assert.equal(run.finale().valid, false);
  const moves = run.state.moves;
  const next = run.nextStage();
  assert.equal(next.valid, true);
  assert.deepEqual(next.events, [{ type: "stageStart", stage: 2, moves: stageBonus(1) }]);
  assert.equal(run.state.stage, 2);
  assert.equal(run.state.phase, "play");
  assert.equal(run.state.moves, moves + stageBonus(1));
  assert.notEqual(run.board, firstBoard);
  assert.deepEqual(run.level, stageLevel("test:a", 2));
  assert.ok(run.state.goals.every((goal) => goal.done === 0));
  assert.deepEqual(checkInvariants(run.board), []);
  assert.ok(listMoves(run.board).length > 0);
  // Drugi raz nextStage bez ukończonego etapu — nic.
  assert.equal(run.nextStage().valid, false);
});

test("koniec ruchów: prezent Sówki raz na wędrówkę (≥ 75% celu), potem „out”; addMoves wraca do gry; end kończy", () => {
  const run = endlessRun("test:b");
  run.state.moves = 1;
  run.state.goals.forEach((goal) => {
    goal.count = 1000;
    goal.done = 800;
  });
  let result = playHint(run);
  assert.ok(result.events.some((event) => event.type === "gift"));
  assert.equal(run.state.giftUsed, true);
  assert.equal(run.state.phase, "play");
  run.state.moves = 1;
  result = playHint(run);
  assert.ok(result.events.some((event) => event.type === "out"));
  assert.equal(run.state.phase, "out");
  assert.equal(run.swap(0, 1).valid, false);
  // Ruchy z zapasu (za Wypluffki): z „out” z powrotem do gry.
  assert.equal(run.addMoves(0).valid, false);
  const added = run.addMoves(5, { source: "zapas" });
  assert.deepEqual(added.events, [{ type: "moreMoves", moves: 5, source: "zapas" }]);
  assert.equal(run.state.phase, "play");
  assert.equal(run.state.moves, 5);
  assert.equal(run.state.bought, 5);
  // Koniec wędrówki — raz.
  const end = run.end();
  assert.equal(end.valid, true);
  assert.equal(run.state.phase, "over");
  assert.equal(run.end().valid, false);
  assert.equal(run.addMoves(5).valid, false);
  // Zwykły poziom nie ma etapów ani dokładania ruchów.
  const level = createLevelRun(stageLevel("test:b", 1), { attempt: 2 });
  assert.equal(level.state.endless, false);
  assert.equal(level.addMoves(5).valid, false);
  assert.equal(level.end().valid, false);
  assert.equal(level.nextStage().valid, false);
});

test("Tryb Przytulny w trybie bez końca: zamiast końca ruchów Sówka dokłada 5", () => {
  const run = endlessRun("test:c", { cozy: true });
  run.state.moves = 1;
  run.state.goals.forEach((goal) => {
    goal.count = 1000;
    goal.done = 0;
  });
  const result = playHint(run);
  assert.ok(result.events.some((event) => event.type === "cozy"));
  assert.equal(run.state.phase, "play");
  assert.equal(run.state.moves, 5);
});

test("symulator: wędrówka kończy się (bez kupowania) zwykle po kilkunastu etapach, bez zacięć", () => {
  const stages = [];
  for (let attempt = 1; attempt <= 10; attempt += 1) {
    const result = playEndless(endlessSeed(500 + attempt), { skill: 0.5 });
    assert.equal(result.guard, false, `wędrówka ${attempt}`);
    assert.equal(result.phase, "out");
    stages.push(result.stage);
  }
  stages.sort((a, b) => a - b);
  const median = stages[5];
  assert.ok(median >= 6 && median <= 25, `mediana etapów ${median} (${stages.join(", ")})`);
  // Tryb Przytulny — nie ma końca ruchów (bezpiecznik etapów).
  assert.equal(playEndless(endlessSeed(7), { cozy: true, maxStages: 4 }).phase, "stage");
});

test("otwarcie trybu bez końca: po wygraniu poziomu 15", () => {
  assert.equal(ENDLESS.unlockLevel, 15);
  assert.equal(endlessOpen({ levels: {} }), false);
  assert.equal(endlessOpen({ levels: { 15: { wins: 0, tries: 3 } } }), false);
  assert.equal(endlessOpen({ levels: { 15: { wins: 1 } } }), true);
  assert.equal(endlessOpen(null), false);
});
