// Sowie Fiolki — losowanie plansz (Analiza 16, rozdz. 5.4): wymieszaj porcje, odrzuć planszę z gotową fiolką, rozwiąż
// ją programem i pokaż dopiero wtedy, gdy na pewno da się ułożyć. To samo ziarno daje zawsze tę samą planszę.
import { createRng } from "../shared/engine/rng.js";
import { isComplete } from "./board.js";
import { optionsKey } from "./config.js";
import { solve } from "./solver.js";

// Tyle losowań na planszę; w pomiarach dozwolonych opcji najwięcej było 69.
export const MAX_TRIES = 400;

// Jedno rozlanie: po `pojemnosc` porcji każdego koloru wymieszane do `kolory` fiolek, puste na końcu.
export function deal({ kolory, puste, pojemnosc }, rng) {
  const portions = [];
  for (let color = 0; color < kolory; color += 1)
    for (let count = 0; count < pojemnosc; count += 1) portions.push(String.fromCharCode(65 + color));
  rng.shuffle(portions);
  const tubes = [];
  for (let index = 0; index < kolory; index += 1)
    tubes.push(portions.slice(index * pojemnosc, (index + 1) * pojemnosc).join(""));
  for (let index = 0; index < puste; index += 1) tubes.push("");
  return tubes;
}

// Pierwsza dobra plansza z ziarna albo null po `MAX_TRIES` nieudanych próbach.
function search(options, seed, tries) {
  const rng = createRng(seed);
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    const start = deal(options, rng);
    if (start.some((tube) => isComplete(tube, options.pojemnosc))) continue;
    const result = solve(start, options.pojemnosc);
    if (result.solved) return { start, path: result.path, attempts: attempt };
  }
  return null;
}

/**
 * Plansza dla opcji `{ kolory, puste, pojemnosc }` → `{ start, path, attempts }` (`path` — znalezione rozwiązanie, dla
 * podpowiedzi). Gdyby losowanie zawiodło, bierze planszę zapasową: stałe ziarno „zapas:…”, sprawdzone testem dla
 * każdego dozwolonego zestawu.
 */
export function createBoard(options, seed, { tries = MAX_TRIES } = {}) {
  return search(options, seed, tries) || { ...search(options, `zapas:${optionsKey(options)}`, MAX_TRIES), spare: true };
}
