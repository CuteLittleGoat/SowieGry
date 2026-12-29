// Sowie Fiolki — zasady, rozwiązywanie, losowanie plansz, opcje i zapis (Analiza 16, rozdz. 5, 8.3 i 12).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  isComplete,
  isSolved,
  isValidStart,
  legalMoves,
  pour,
  pourAmount,
  replay,
  topRun,
} from "../../SowieFiolki/board.js";
import {
  COLORS,
  CUSTOM_ID,
  DEFAULT_OPTIONS,
  LEVELS,
  LIMITS,
  allOptions,
  describeOptions,
  difficultyOf,
  easeOf,
  fixOptions,
  maxColors,
  optionsKey,
  paletteFor,
} from "../../SowieFiolki/config.js";
import { MAX_TRIES, createBoard, deal } from "../../SowieFiolki/generator.js";
import { createHints, solve, stepsBack } from "../../SowieFiolki/solver.js";
import { defaultState, loadState, mergeStates, optionsFor, recordSolved, summaryOf } from "../../SowieFiolki/state.js";
import { createRng } from "../../shared/engine/rng.js";

const sorted = (tubes) => [...tubes.join("")].sort().join("");
const canonical = (tubes) => tubes.slice().sort().join("|");

// ---------- Zasady ----------

test("tabela przykładowych ruchów z dokumentacji", () => {
  const rows = [
    ["ABBB", "", "A", "BBB"],
    ["ABBB", "CB", "AB", "CBBB"],
    ["ACBB", "AB", "AC", "ABBB"],
    ["ABAB", "", "ABA", "B"],
    ["ABBB", "AC", null],
    ["AB", "CBBB", null],
    ["", "AB", null],
    ["AAAA", "", "", "AAAA"],
  ];
  for (const [source, target, left, right] of rows) {
    const result = pour([source, target], 0, 1, 4);
    assert.deepEqual(result, left === null ? null : [left, right], `${source} → ${target}`);
  }
  assert.equal(pourAmount(["AB", ""], 0, 0, 4), 0, "fiolka nie przelewa się do siebie");
  assert.equal(pour(["AB"], 0, 5, 4), null, "nie ma takiej fiolki");
  assert.deepEqual(topRun("ABBB"), { color: "B", count: 3 });
  assert.deepEqual(topRun(""), { color: "", count: 0 });
});

test("gotowe rozwiązanie z dokumentacji prowadzi do wygranej, a ruch nie zmienia planszy w miejscu", () => {
  const start = ["ABCA", "BCAB", "CABC", "", ""];
  const moves = [
    [0, 3],
    [2, 0],
    [1, 2],
    [1, 3],
    [0, 1],
    [2, 0],
    [2, 3],
    [1, 2],
    [0, 1],
    [0, 3],
  ];
  const states = [start];
  for (const [from, to] of moves) states.push(pour(states.at(-1), from, to, 4));
  assert.deepEqual(states.at(-1), ["", "BBBB", "CCCC", "AAAA", ""]);
  assert.ok(isSolved(states.at(-1), 4));
  assert.ok(!isSolved(states.at(-2), 4));
  assert.deepEqual(start, ["ABCA", "BCAB", "CABC", "", ""]);
  assert.deepEqual(replay(start, moves, 4), states.at(-1));
  assert.equal(replay(start, [[3, 0]], 4), null);
  assert.ok(isComplete("AAAA", 4) && !isComplete("AAA", 4) && !isComplete("AABA", 4) && !isComplete("", 4));
  assert.ok(!isSolved(["AA", "AA"], 4), "kolor w dwóch fiolkach to jeszcze nie koniec");
});

test("żaden ruch nie gubi porcji, a cofnięcie wszystkich ruchów daje dokładnie początek", () => {
  const rng = createRng("losowe-ruchy");
  for (const options of allOptions().filter((_, index) => index % 5 === 0)) {
    const { start } = createBoard(options, optionsKey(options));
    const states = [start];
    for (let step = 0; step < 60; step += 1) {
      const moves = legalMoves(states.at(-1), options.pojemnosc);
      if (!moves.length) break;
      const [from, to] = rng.pick(moves);
      const next = pour(states.at(-1), from, to, options.pojemnosc);
      assert.equal(sorted(next), sorted(start));
      assert.ok(next.every((tube) => tube.length <= options.pojemnosc));
      states.push(next);
    }
    while (states.length > 1) states.pop();
    assert.deepEqual(states[0], start);
  }
});

// ---------- Rozwiązywanie ----------

// Pełne przeszukanie bez żadnego pomijania ruchów (wzorzec do porównania).
function solvableByFullSearch(start, capacity) {
  let layer = [start];
  const seen = new Set([canonical(start)]);
  while (layer.length) {
    const next = [];
    for (const tubes of layer) {
      if (isSolved(tubes, capacity)) return true;
      for (const [from, to] of legalMoves(tubes, capacity)) {
        const after = pour(tubes, from, to, capacity);
        const key = canonical(after);
        if (!seen.has(key)) {
          seen.add(key);
          next.push(after);
        }
      }
    }
    layer = next;
  }
  return false;
}

test("rozwiązywanie zgadza się z pełnym przeszukaniem na małych planszach", () => {
  let yes = 0;
  let no = 0;
  for (const [kolory, puste, pojemnosc, boards] of [
    [3, 1, 4, 60],
    [4, 1, 4, 40],
    [4, 1, 3, 50],
    [3, 2, 4, 15],
    [3, 1, 5, 40],
  ]) {
    const rng = createRng(`pelne-${kolory}-${puste}-${pojemnosc}`);
    for (let index = 0; index < boards; index += 1) {
      const start = deal({ kolory, puste, pojemnosc }, rng);
      const result = solve(start, pojemnosc);
      assert.equal(result.solved, solvableByFullSearch(start, pojemnosc), start.join("|"));
      assert.equal(result.cut, false);
      if (result.solved) {
        yes += 1;
        assert.ok(isSolved(replay(start, result.path, pojemnosc), pojemnosc));
      } else no += 1;
    }
  }
  assert.ok(yes > 60 && no > 40, `obie odpowiedzi muszą wystąpić (${yes}/${no})`);
});

test("podpowiedzi prowadzą do końca bez krążenia, także po własnym ruchu gracza i cofnięciu", () => {
  const rng = createRng("podpowiedzi");
  for (const level of LEVELS) {
    const { start, path } = createBoard(level, `podpowiedz-${level.id}`);
    const hints = createHints(level.pojemnosc);
    hints.remember(start, path);
    let tubes = start;
    let steps = 0;
    while (!isSolved(tubes, level.pojemnosc)) {
      const { move } = hints.next(tubes);
      assert.ok(move, `${level.id}: podpowiedź po ${steps} ruchach`);
      const next = pour(tubes, move[0], move[1], level.pojemnosc);
      assert.ok(next, "podpowiedź to dozwolony ruch");
      // Co piąty krok gracz robi coś po swojemu; jeśli to ślepy zaułek, cofa.
      if (steps % 5 === 4) {
        const own = pour(tubes, ...rng.pick(legalMoves(tubes, level.pojemnosc)), level.pojemnosc);
        if (hints.next(own).move) tubes = own;
      } else tubes = next;
      steps += 1;
      assert.ok(steps < 400, `${level.id}: podpowiedzi krążą`);
    }
    assert.deepEqual(hints.next(tubes), { solved: true });
  }
});

test("ślepy zaułek: liczba ruchów do cofnięcia jest dokładna", () => {
  const rng = createRng("zaulki");
  let found = 0;
  for (let round = 0; round < 60; round += 1) {
    const options = { kolory: 5, puste: 1, pojemnosc: 4 };
    const { start } = createBoard(options, `zaulek-${round}`);
    const moves = [];
    let tubes = start;
    while (moves.length < 12) {
      const list = legalMoves(tubes, 4);
      if (!list.length) break;
      const move = rng.pick(list);
      moves.push(move);
      tubes = pour(tubes, move[0], move[1], 4);
    }
    const back = stepsBack(start, moves, 4);
    assert.ok(back !== null);
    const at = (count) => replay(start, moves.slice(0, moves.length - count), 4);
    assert.ok(solve(at(back), 4).solved, "po cofnięciu da się ułożyć");
    if (back > 0) {
      found += 1;
      assert.ok(!solve(at(back - 1), 4).solved, "o jeden ruch mniej to za mało");
      assert.deepEqual(createHints(4).next(tubes), { stuck: true, cut: false });
    }
  }
  assert.ok(found > 10, `za mało ślepych zaułków w teście (${found})`);
  assert.equal(stepsBack(["AB", "BA"], [], 2), null, "plansza bez rozwiązania od początku");
});

// ---------- Losowanie ----------

test("każdy dozwolony zestaw opcji daje planszę do ułożenia, a plansza zapasowa zawsze istnieje", () => {
  const all = allOptions();
  assert.equal(all.length, 68);
  let worst = 0;
  for (const options of all) {
    for (let index = 0; index < 4; index += 1) {
      const { start, path, attempts, spare } = createBoard(options, `${optionsKey(options)}/${index}`);
      assert.ok(isValidStart(start, options), optionsKey(options));
      assert.ok(!start.some((tube) => isComplete(tube, options.pojemnosc)), "bez gotowej fiolki na starcie");
      assert.ok(isSolved(replay(start, path, options.pojemnosc), options.pojemnosc));
      assert.ok(!spare);
      worst = Math.max(worst, attempts);
    }
    const reserve = createBoard(options, "cokolwiek", { tries: 0 });
    assert.ok(reserve.spare && isValidStart(reserve.start, options), `zapas ${optionsKey(options)}`);
    assert.ok(isSolved(replay(reserve.start, reserve.path, options.pojemnosc), options.pojemnosc));
  }
  assert.ok(worst < MAX_TRIES / 2, `za blisko limitu prób: ${worst}`);
});

test("to samo ziarno daje tę samą planszę, a inne — inną", () => {
  const options = optionsFor("mikstura");
  assert.deepEqual(createBoard(options, "sowa").start, createBoard(options, "sowa").start);
  assert.notDeepEqual(createBoard(options, "sowa").start, createBoard(options, "sowa2").start);
});

test("sprawdzanie zapisanego początku planszy", () => {
  const options = { kolory: 3, puste: 2, pojemnosc: 4 };
  assert.ok(isValidStart(["ABCA", "BCAB", "CABC", "", ""], options));
  for (const bad of [
    null,
    [],
    ["ABCA", "BCAB", "CABC", ""],
    ["ABCA", "BCAB", "CABA", "", ""],
    ["ABCD", "BCAB", "CABC", "", ""],
    ["ABC", "BCAB", "CABCA", "", ""],
    ["ABCA", "BCAB", "CABC", "", 7],
    ["ABCA", "BCAB", "", "CABC", "A"],
  ])
    assert.equal(isValidStart(bad, options), false, JSON.stringify(bad));
});

// ---------- Opcje i kolory ----------

test("poziomy: stałe identyfikatory, dozwolone opcje, coraz trudniej", () => {
  assert.deepEqual(
    LEVELS.map((level) => level.id),
    ["kropelka", "syropek", "mikstura", "eliksir", "wielkie-dzielo"],
  );
  for (const level of LEVELS) assert.equal(fixOptions(level).poprawka, "");
  const ease = LEVELS.map(easeOf);
  assert.deepEqual(
    ease,
    [...ease].sort((a, b) => b - a),
  );
  assert.equal(difficultyOf(LEVELS[2]), "średnia");
  assert.equal(describeOptions({ kolory: 6, puste: 2 }), "8 fiolek: 6 pełnych i 2 puste");
  assert.equal(describeOptions({ kolory: 3, puste: 1 }), "4 fiolki: 3 pełne i 1 pusta");
});

test("żadnym ciągiem stuknięć nie da się wyjść poza zakres, a zmieniona opcja zostaje", () => {
  const allowed = new Set(allOptions().map(optionsKey));
  const keys = ["kolory", "puste", "pojemnosc"];
  // Z każdego dozwolonego zestawu każde możliwe stuknięcie „−” i „+”.
  for (const options of allOptions())
    for (const key of keys)
      for (const step of [-1, 1]) {
        const wanted = options[key] + step;
        const fixed = fixOptions({ ...options, [key]: wanted }, key);
        assert.ok(allowed.has(optionsKey(fixed)), `${optionsKey(options)} ${key} ${step} → ${optionsKey(fixed)}`);
        const [min, max] = LIMITS[key];
        if (wanted >= min && wanted <= max) assert.equal(fixed[key], wanted, "opcja wybrana przez gracza zostaje");
        const changedOther = keys.some((other) => other !== key && fixed[other] !== options[other]);
        assert.equal(Boolean(fixed.poprawka), changedOther, "zmiana innej opcji jest wyjaśniona");
      }
  assert.ok([...allowed].every((key) => easeOf(Object.fromEntries(key.split("-").map((v, i) => [keys[i], +v]))) > 0));
  assert.equal(maxColors({ puste: 1, pojemnosc: 5 }), 6);
  assert.equal(maxColors({ puste: 3, pojemnosc: 4 }), 11);
  const { poprawka, ...odd } = fixOptions({ kolory: "abc", puste: null, pojemnosc: undefined });
  assert.deepEqual(odd, DEFAULT_OPTIONS);
  assert.equal(poprawka, "");
});

test("dwanaście różnych kolorów, każdy z własnym wzorkiem", () => {
  assert.equal(COLORS.length, LIMITS.kolory[1]);
  for (const key of ["id", "hex", "wzorek"]) assert.equal(new Set(COLORS.map((color) => color[key])).size, 12, key);
  assert.deepEqual(Object.keys(paletteFor(3)), ["A", "B", "C"]);
  assert.equal(paletteFor(12).L, COLORS[11]);
});

// ---------- Zapis ----------

const inPlay = () => {
  const state = defaultState();
  const options = optionsFor("mikstura");
  const { start, path } = createBoard(options, "zapis");
  state.plansza = { poziom: "mikstura", ...options, start, ruchy: path.slice(0, 5) };
  state.poziom = "mikstura";
  return state;
};

test("zapis: wczytanie oddaje to samo, nieznane pola zostają", () => {
  const state = { ...inPlay(), nowePole: 1 };
  assert.deepEqual(loadState(JSON.stringify(state)), state);
  assert.deepEqual(loadState(null), defaultState());
  assert.deepEqual(loadState("nie-json"), defaultState());
});

test("uszkodzona zapisana plansza znika, a liczba ułożonych zostaje", () => {
  const damage = [
    (board) => (board.start[0] = "AAAA"),
    (board) => board.start.pop(),
    (board) => board.ruchy.push([0, 0]),
    (board) => board.ruchy.push("0-1"),
    (board) => (board.ruchy = [[99, 1]]),
    (board) => (board.start = null),
  ];
  for (const spoil of damage) {
    const state = inPlay();
    state.ulozone.razem = 7;
    spoil(state.plansza);
    const loaded = loadState(JSON.stringify(state));
    assert.equal(loaded.plansza, null);
    assert.equal(loaded.ulozone.razem, 7);
  }
  // Plansza ułożona do końca (np. zapis przerwany tuż przed policzeniem) też nie wraca jako „w trakcie”.
  const finished = inPlay();
  finished.plansza.ruchy = createBoard(optionsFor("mikstura"), "zapis").path;
  assert.equal(loadState(finished).plansza, null);
});

test("ułożona plansza: liczniki, własne mieszanki bez powtórek, podsumowanie do Rekordów", () => {
  const state = inPlay();
  recordSolved(state, { poziom: "mikstura", ...optionsFor("mikstura") });
  assert.equal(state.plansza, null);
  recordSolved(state, { poziom: CUSTOM_ID, kolory: 5, puste: 1, pojemnosc: 4 });
  recordSolved(state, { poziom: CUSTOM_ID, kolory: 5, puste: 1, pojemnosc: 4 });
  assert.deepEqual(state.ulozone, { razem: 3, poziomy: { mikstura: 1, wlasna: 2 }, mieszanki: ["5-1-4"] });
  assert.deepEqual(summaryOf(state), { solved: 3, level: 3, levelName: "Mikstura", mixes: 1 });
  assert.deepEqual(summaryOf(defaultState()), { solved: 0, level: 0, levelName: "—", mixes: 0 });
});

test("dwa telefony: liczniki większe z dwóch, plansza z nowszego zapisu, nic się nie cofa", () => {
  const older = inPlay();
  older.savedAt = 100;
  older.ulozone = { razem: 9, poziomy: { kropelka: 5, mikstura: 4 }, mieszanki: ["5-1-4"] };
  older.tutorial.done = true;
  const newer = defaultState();
  newer.savedAt = 200;
  newer.ulozone = { razem: 6, poziomy: { kropelka: 6 }, mieszanki: ["3-3-3"] };
  newer.ustawienia.wzorki = false;
  for (const merged of [mergeStates(older, newer), mergeStates(newer, older)]) {
    assert.deepEqual(merged.ulozone, {
      razem: 9,
      poziomy: { kropelka: 6, mikstura: 4 },
      mieszanki: ["3-3-3", "5-1-4"],
    });
    assert.equal(merged.plansza, null, "nowszy zapis nie ma planszy w trakcie");
    assert.equal(merged.ustawienia.wzorki, false);
    assert.equal(merged.tutorial.done, true);
    assert.equal(merged.savedAt, 200);
  }
});

test("dokumentacja: dodatek A jest zgodny z plikami grafik, strony i stylów", () => {
  const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
  const doc = read("SowieFiolki/docs/Documentation.md");
  const files = [...doc.matchAll(/^### `([\w./-]+\.(?:svg|css|js|html))`$/gm)].map((match) => match[1]);
  assert.ok(files.length >= 8);
  for (const file of files) assert.ok(doc.includes(read(file).trimEnd()), `przepisz do dokumentacji: ${file}`);
});
