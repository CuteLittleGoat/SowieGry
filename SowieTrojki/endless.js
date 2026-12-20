// Sowie Trójki — tryb bez końca (Analiza 5, rozdz. 9.6 — drugi etap, decyzja właściciela z 2026-12-01: „Endless
// będzie musiał być jakoś losowo generowany i do niego będziemy sprzedawać ruchy w sklepie za mikropłatności. W trybie
// "endless" nie będzie gwiazdek do zdobycia.”). Czysta logika (bez strony), z ziarnem: to samo ziarno i ten sam numer
// etapu dają zawsze tę samą planszę (testy, symulator).
//
// Wędrówka bez końca to kolejne etapy. Każdy etap to losowana plansza 8 × 9 (symetryczna jak ręcznie robione poziomy)
// z celem albo dwoma–trzema celami; ruchy przechodzą z etapu na etap, a za ukończony etap dochodzą ruchy (`bonus`).
// Trudność rośnie z numerem etapu: więcej rodzajów kafelków, nowe przeszkody (karteczki od etapu 2, skrzynie od 3,
// jajka od 4, taśma od 5, Dymek Pracu od 6, kanistry od 7, telefony od 9), więcej warstw i większe cele, a dodatkowych
// ruchów jest coraz mniej — wędrówka kiedyś się kończy (rekord punktów). Bez gwiazdek.
import { createRng } from "../shared/engine/rng.js";
import { createBoard, reachableCells } from "./board.js";
import { COLS, KINDS } from "./config.js";
import { validateLevel } from "./levels.js";

export const ENDLESS = Object.freeze({
  // Identyfikator „poziomu” trybu bez końca (stan przebiegu, zdarzenia) — nie jest numerem poziomu z mapy.
  id: "bez-konca",
  rows: 9,
  // Ruchy na start wędrówki (etap 1) i ruchy za ukończony etap: `bonusStart` − etap / `bonusDrop`, najmniej `bonusMin`.
  startMoves: 20,
  bonusStart: 9,
  bonusDrop: 2,
  bonusMin: 3,
  // Najwięcej pól z przeszkodą (karteczka, skrzynia, telefon, kanister) na planszy 8 × 9 i najmniej wolnych pól
  // w każdym rzędzie — bez „ścian”, przez które nowe kafelki nie spadają.
  maxBlocks: 22,
  minOpenInRow: 4,
  // Tryb bez końca otwiera się po wygraniu tego poziomu (koniec rozdziału 1 — gracz zna już przeszkody z pierwszych
  // etapów). W podglądzie (bez zapisu) jest zawsze otwarty.
  unlockLevel: 15,
  // Ile prób losowania etapu, zanim weźmiemy zapasową (prostą) planszę.
  tries: 24,
});

// Od którego etapu pojawia się przeszkoda (i jaką kartę „Nowość” pokazać, jeśli gracz jej jeszcze nie widział).
export const ENDLESS_ELEMENTS = Object.freeze({
  notes: { from: 2, intro: "karteczka" },
  crates: { from: 3, intro: "skrzynia" },
  eggs: { from: 4, intro: "jajko" },
  tape: { from: 5, intro: "tasma" },
  fogs: { from: 6, intro: "dymek" },
  canister: { from: 7, intro: "kanister" },
  phones: { from: 9, intro: "telefon" },
});

// Dziury: symetryczne wzory (rząd → kolumny lewej połowy 0–3; prawa połowa jest lustrem). `eggs: false` — wzór
// zasłania dolne rogi (gniazda) albo górny rząd (jajka), więc nie łączy się z jajkami.
const HOLES = Object.freeze([
  { from: 1, cells: {} },
  { from: 3, cells: { 4: [3] } },
  { from: 3, cells: { 3: [3], 4: [3] } },
  { from: 4, cells: { 0: [0], 8: [0] }, eggs: false },
  { from: 5, cells: { 4: [0] } },
  { from: 6, cells: { 0: [0, 1, 2], 1: [0, 1], 2: [0] }, eggs: false },
  { from: 6, cells: { 2: [0], 6: [0] } },
  { from: 8, cells: { 6: [0], 7: [0, 1], 8: [0, 1, 2] }, eggs: false },
  { from: 10, cells: { 3: [3], 5: [3] } },
]);

// Wartość w granicach [min, max].
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
// „Zbierz” rośnie z etapem: 18 na start, +3 na etap, najwyżej 70.
const collectCount = (stage) => clamp(15 + stage * 3, 18, 70);

/** Ruchy dodawane po ukończeniu etapu `stage` (coraz mniej — wędrówka kiedyś się kończy). */
export function stageBonus(stage) {
  return Math.max(ENDLESS.bonusMin, ENDLESS.bonusStart - Math.floor(stage / ENDLESS.bonusDrop));
}

/** Ziarno wędrówki (licznik podejść z zapisu gry — każda wędrówka inna, a w testach powtarzalna). */
export const endlessSeed = (attempt) => `trojki:${ENDLESS.id}:${attempt}`;

// Rodzaje kafelków etapu: 4 na początku, potem 5, od etapu 8 czasem 6, od 15 częściej 6.
function kindsFor(stage, rng) {
  let count = stage <= 2 ? 4 : 5;
  if (stage >= 8 && rng.chance(stage >= 15 ? 0.5 : 0.25)) count = 6;
  return rng.shuffle([...KINDS]).slice(0, count);
}

// Cele etapu: 1 na początku, potem 1–2, od etapu 10 — 2, od 15 czasem 3. Każdy rodzaj celu najwyżej raz.
function goalTypesFor(stage, rng) {
  const count = stage < 4 ? 1 : stage < 10 ? (rng.chance(0.5) ? 1 : 2) : stage < 15 ? 2 : rng.chance(0.3) ? 3 : 2;
  const pool = [
    "collect",
    ...["notes", "crates", "eggs", "fogs", "phones"].filter((type) => {
      return stage >= ENDLESS_ELEMENTS[type].from;
    }),
  ];
  // Nowa przeszkoda w swoim pierwszym etapie zawsze jest celem (gracz od razu widzi, o co chodzi).
  const fresh = Object.entries(ENDLESS_ELEMENTS).find(([type, info]) => info.from === stage && pool.includes(type));
  const chosen = fresh ? [fresh[0]] : [];
  for (const type of rng.shuffle(pool)) {
    if (chosen.length >= count) break;
    if (!chosen.includes(type)) chosen.push(type);
  }
  return chosen;
}

/**
 * Losowanie etapu (jedna próba): dziury, przeszkody parami (lustro), jajka w górnym rzędzie i gniazda w dolnym, cele
 * według przeszkód na planszy. → poziom w postaci jak w levels.js (+ `stage`, `bonus`, `intro`).
 */
function drawStage(stage, rng) {
  const rows = ENDLESS.rows;
  const grid = Array.from({ length: rows }, () => Array(COLS).fill("."));
  const mirror = (col) => COLS - 1 - col;
  const put = (row, col, char) => {
    grid[row][col] = char;
    grid[row][mirror(col)] = char;
  };
  const types = goalTypesFor(stage, rng);
  const wantsEggs = types.includes("eggs");
  const holes = rng.pick(HOLES.filter((entry) => entry.from <= stage && (!wantsEggs || entry.eggs !== false)));
  for (const [row, cols] of Object.entries(holes.cells)) for (const col of cols) put(Number(row), col, "#");

  // Wolne pola lewej połowy w rzędach 1–7 (górny rząd — wyloty i jajka, dolny — gniazda).
  const free = () => {
    const cells = [];
    for (let row = 1; row < rows - 1; row += 1)
      for (let col = 0; col < COLS / 2; col += 1) if (grid[row][col] === ".") cells.push([row, col]);
    return rng.shuffle(cells);
  };
  const placePairs = (pairs, chars) => {
    const cells = free().slice(0, pairs);
    cells.forEach(([row, col], at) => put(row, col, typeof chars === "function" ? chars(at) : chars));
    return cells.length * 2;
  };

  const goals = [];
  const kinds = kindsFor(stage, rng);
  const elements = new Set();
  for (const type of types) {
    if (type === "notes") {
      // Karteczki z 1 warstwą, od etapu 6 część z 2, od 12 część z 3.
      const pairs = clamp(2 + Math.floor((stage * 2) / 3), 2, 8);
      const char = (at) => (stage >= 12 && at % 3 === 0 ? "E" : stage >= 6 && at % 2 === 0 ? "D" : "K");
      goals.push({ type, count: placePairs(pairs, char) });
    } else if (type === "crates") {
      const pairs = clamp(2 + Math.floor(stage / 2), 2, 6);
      goals.push({ type, count: placePairs(pairs, (at) => (stage >= 7 && at % 2 === 0 ? "B" : "S")) });
    } else if (type === "fogs") {
      const pairs = clamp(2 + Math.floor(stage / 2), 2, 7);
      goals.push({ type, count: placePairs(pairs, "?") });
    } else if (type === "phones") {
      goals.push({ type, count: placePairs(1, "T") });
    } else if (type === "eggs") {
      const count = clamp(1 + Math.floor(stage / 6), 1, 4);
      const cols = rng.shuffle([1, 2, 3, 4, 5, 6]).slice(0, count);
      for (const col of cols) grid[0][col] = "J";
      grid[rows - 1].fill("G");
      goals.push({ type, count });
    } else if (type === "collect") {
      const kind = rng.pick(kinds);
      goals.push({ type, kind, count: collectCount(stage) });
    }
    if (type !== "collect") elements.add(type);
  }
  // Ozdobne przeszkody bez celu (taśma, kanister), gdy jest jeszcze miejsce na rodzaj elementu (najwyżej 4).
  if (stage >= ENDLESS_ELEMENTS.tape.from && elements.size < 4 && rng.chance(0.35)) {
    placePairs(rng.int(1, 3), "t");
    elements.add("tape");
  }
  if (stage >= ENDLESS_ELEMENTS.canister.from && elements.size < 4 && rng.chance(0.3)) {
    placePairs(1, "C");
    elements.add("canister");
  }
  const board = grid.map((line) => line.join(""));
  const intro = Object.entries(ENDLESS_ELEMENTS)
    .filter(([type]) => elements.has(type))
    .map(([, info]) => info.intro);
  return {
    id: ENDLESS.id,
    stage,
    chapter: ENDLESS.id,
    difficulty: "bez-konca",
    moves: ENDLESS.startMoves,
    bonus: stageBonus(stage),
    kinds,
    goals,
    board,
    intro,
    stars: [0, 1, 2],
  };
}

// Zapasowy etap (gdyby żadne losowanie się nie udało): otwarta plansza i „Zbierz” jednego rodzaju.
function fallbackStage(stage, rng) {
  const kinds = kindsFor(stage, rng);
  return {
    id: ENDLESS.id,
    stage,
    chapter: ENDLESS.id,
    difficulty: "bez-konca",
    moves: ENDLESS.startMoves,
    bonus: stageBonus(stage),
    kinds,
    goals: [{ type: "collect", kind: kinds[0], count: collectCount(stage) }],
    board: Array(ENDLESS.rows).fill("........"),
    intro: [],
    stars: [0, 1, 2],
  };
}

/**
 * Problemy wylosowanego etapu: `validateLevel` (wymiary, cele możliwe do zrobienia, najwyżej 4 rodzaje elementów,
 * start bez trójek i z ruchem), za dużo przeszkód, rząd z mniej niż `minOpenInRow` wolnymi polami albo pole, do
 * którego na starcie nie dotrze nowy kafelek (`reachableCells`). → lista napisów (pusta — etap dobry)
 */
export function stageProblems(level) {
  const problems = validateLevel(level);
  const blocks = level.board.join("").replace(/[^KDESBCT]/g, "").length;
  if (blocks > ENDLESS.maxBlocks) problems.push(`przeszkód ${blocks}`);
  level.board.forEach((line, row) => {
    const open = line.replace(/[#KDESBCT]/g, "").length;
    if (open < ENDLESS.minOpenInRow) problems.push(`rząd ${row + 1}: wolnych pól ${open}`);
  });
  if (!problems.length) {
    const board = createBoard(level, { seed: `sprawdzenie:${level.stage}` });
    const reachable = reachableCells(board);
    const stuck = board.cells.filter((cell, at) => !cell.hole && !cell.block && !cell.item?.tape && !reachable.has(at));
    if (stuck.length) problems.push(`pola bez dopływu: ${stuck.length}`);
  }
  return problems;
}

/**
 * Etap wędrówki: stageLevel(ziarno, numer etapu) → poziom (jak w levels.js) z polami `stage` (numer), `bonus` (ruchy
 * za ukończenie) i `intro` (karty „Nowość” przeszkód na planszy — gra pokazuje tylko niewidziane). Każdy etap
 * przechodzi `stageProblems`; nieudane losowanie powtarza się z kolejnym ziarnem, a po `ENDLESS.tries` próbach —
 * zapasowa, otwarta plansza.
 */
export function stageLevel(seed, stage) {
  const number = Math.max(1, Math.floor(Number(stage) || 1));
  for (let attempt = 0; attempt < ENDLESS.tries; attempt += 1) {
    const level = drawStage(number, createRng(`${seed}:etap:${number}:${attempt}`));
    if (!stageProblems(level).length) return Object.freeze(level);
  }
  return Object.freeze(fallbackStage(number, createRng(`${seed}:etap:${number}:zapas`)));
}

/** Czy tryb bez końca jest otwarty dla stanu zapisu (wygrany poziom `ENDLESS.unlockLevel`). */
export const endlessOpen = (state) => Number(state?.levels?.[ENDLESS.unlockLevel]?.wins) > 0;
