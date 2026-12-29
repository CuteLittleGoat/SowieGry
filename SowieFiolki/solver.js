// Sowie Fiolki — rozwiązywanie plansz (Analiza 16, rozdz. 5.4, 5.5 i 8.2): sprawdzenie, czy plansza da się ułożyć,
// podpowiedzi i liczba ruchów do cofnięcia ze ślepego zaułka. Przeszukiwanie w głąb z pamięcią odwiedzonych ustawień.
// Kolejność fiolek nie ma znaczenia, więc ustawienia różniące się tylko kolejnością to jedno i to samo.
import { isComplete, isSolved, isUniform, pour, topRun } from "./board.js";

// Limit odwiedzonych ustawień (w pomiarach dozwolonych opcji najwięcej było 6412).
export const SEARCH_LIMIT = 60000;

// Klucz ustawienia bez kolejności fiolek.
const stateKey = (tubes) => tubes.slice().sort().join("|");

// Ruchy, które mają sens: ukończonej fiolki nie ruszamy, do pustej nie przelewamy jednokolorowej, z kilku pustych
// wystarczy pierwsza.
function usefulMoves(tubes, capacity) {
  const list = [];
  const empty = tubes.indexOf("");
  for (let from = 0; from < tubes.length; from += 1) {
    const source = tubes[from];
    if (!source || isComplete(source, capacity)) continue;
    for (let to = 0; to < tubes.length; to += 1) {
      if (from === to) continue;
      const target = tubes[to];
      if (!target) {
        if (to === empty && !isUniform(source)) list.push([from, to]);
      } else if (target.length < capacity && target[target.length - 1] === source[source.length - 1]) {
        list.push([from, to]);
      }
    }
  }
  return list;
}

// Ocena ruchu (najlepsze sprawdzamy najpierw): łączenie kolorów, opróżnienie i ukończenie fiolki na plus, a przelanie
// tylko części grupy na minus.
function rateMove(before, after, [from, to], capacity) {
  let score = 0;
  if (before[to] !== "") score += 10;
  if (after[from] === "") score += 6;
  if (isComplete(after[to], capacity)) score += 8;
  score += before[from].length - after[from].length === topRun(before[from]).count ? 2 : -6;
  return score;
}

/**
 * Szuka rozwiązania. → `{ solved, cut, path, visited }`: `path` — lista ruchów `[skąd, dokąd]` albo null; `cut` —
 * przerwane na limicie (wtedy nie wiadomo, czy da się ułożyć).
 */
export function solve(tubes, capacity, limit = SEARCH_LIMIT) {
  const seen = new Set([stateKey(tubes)]);
  const path = [];
  let visited = 0;
  let cut = false;

  function search(current) {
    if (isSolved(current, capacity)) return true;
    visited += 1;
    if (visited > limit) {
      cut = true;
      return false;
    }
    const options = usefulMoves(current, capacity)
      .map((move) => {
        const next = pour(current, move[0], move[1], capacity);
        return { move, next, score: rateMove(current, next, move, capacity) };
      })
      .sort((first, second) => second.score - first.score);
    for (const { move, next } of options) {
      const key = stateKey(next);
      if (seen.has(key)) continue;
      seen.add(key);
      path.push(move);
      if (search(next)) return true;
      path.pop();
      if (cut) return false;
    }
    return false;
  }

  const solved = search(tubes);
  return { solved, cut, path: solved ? path : null, visited };
}

/**
 * Podpowiedzi z pamięcią drogi: `next(tubes)` → `{ move }`, `{ solved: true }` albo `{ stuck: true }`. Znalezioną drogę
 * zapamiętujemy ustawienie po ustawieniu i idziemy nią dalej, póki gracz się jej trzyma — inaczej dwie kolejne
 * podpowiedzi mogłyby kazać przelewać tam i z powrotem.
 */
export function createHints(capacity) {
  const known = new Map();
  const exactKey = (tubes) => tubes.join("|");

  function remember(tubes, path) {
    known.clear();
    let current = tubes;
    for (const move of path) {
      known.set(exactKey(current), move);
      current = pour(current, move[0], move[1], capacity);
    }
  }

  return {
    next(tubes) {
      if (isSolved(tubes, capacity)) return { solved: true };
      const saved = known.get(exactKey(tubes));
      if (saved) return { move: saved };
      const result = solve(tubes, capacity);
      if (!result.solved) return { stuck: true, cut: result.cut };
      remember(tubes, result.path);
      return { move: result.path[0] };
    },
    // Droga znaleziona przy losowaniu planszy — pierwsza podpowiedź nie musi już niczego szukać.
    remember,
  };
}

/**
 * Ile ruchów cofnąć, żeby plansza znów dała się ułożyć (0 — da się od razu; null — nie wiadomo). Jeżeli z jakiegoś
 * ustawienia da się wygrać, to z każdego wcześniejszego też, więc wystarczy szukać połowieniem.
 */
export function stepsBack(start, moves, capacity) {
  const states = [start];
  for (const [from, to] of moves) {
    const next = pour(states[states.length - 1], from, to, capacity);
    if (!next) return null;
    states.push(next);
  }
  const good = (index) => solve(states[index], capacity).solved;
  if (good(states.length - 1)) return 0;
  if (!good(0)) return null;
  let low = 0;
  let high = states.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (good(middle)) low = middle;
    else high = middle;
  }
  return states.length - 1 - low;
}
