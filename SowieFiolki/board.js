// Sowie Fiolki — zasady (Analiza 16, rozdz. 5.1). Fiolka to napis od dna do góry: każda litera to jedna porcja koloru
// („ABBB” — na dnie A, na górze trzy B), „” — pusta fiolka. Plansza to lista fiolek. Funkcje niczego nie zmieniają
// w miejscu: ruch zwraca nową planszę, dlatego cofanie jest dokładne.

// Górna grupa fiolki: kolor i liczba jednakowych porcji z góry.
export function topRun(tube) {
  if (!tube) return { color: "", count: 0 };
  const color = tube[tube.length - 1];
  let count = 1;
  while (count < tube.length && tube[tube.length - 1 - count] === color) count += 1;
  return { color, count };
}

// Czy w fiolce jest tylko jeden kolor (pusta — nie).
export const isUniform = (tube) => tube.length > 0 && topRun(tube).count === tube.length;

// Fiolka ukończona: pełna jednego koloru (dostaje korek).
export const isComplete = (tube, capacity) => tube.length === capacity && isUniform(tube);

// Ile porcji przeleje się z fiolki `from` do `to` (0 — ruch niedozwolony): cała górna grupa, ile się zmieści.
export function pourAmount(tubes, from, to, capacity) {
  if (from === to) return 0;
  const source = tubes[from];
  const target = tubes[to];
  if (!source || target === undefined || target.length >= capacity) return 0;
  const { color, count } = topRun(source);
  if (target && target[target.length - 1] !== color) return 0;
  return Math.min(count, capacity - target.length);
}

// Przelanie: nowa plansza albo null, gdy ruch jest niedozwolony.
export function pour(tubes, from, to, capacity) {
  const amount = pourAmount(tubes, from, to, capacity);
  if (!amount) return null;
  const source = tubes[from];
  const next = tubes.slice();
  next[from] = source.slice(0, source.length - amount);
  next[to] = tubes[to] + source.slice(source.length - amount);
  return next;
}

// Wygrana: każda fiolka jest pusta albo pełna jednego koloru.
export const isSolved = (tubes, capacity) => tubes.every((tube) => tube === "" || isComplete(tube, capacity));

// Wszystkie dozwolone ruchy `[skąd, dokąd]` — także te bez sensu (np. pełna fiolka do pustej).
export function legalMoves(tubes, capacity) {
  const list = [];
  for (let from = 0; from < tubes.length; from += 1)
    for (let to = 0; to < tubes.length; to += 1) if (pourAmount(tubes, from, to, capacity)) list.push([from, to]);
  return list;
}

// Odtworzenie planszy: początek i lista ruchów → plansza albo null, gdy któryś ruch jest niedozwolony.
export function replay(start, moves, capacity) {
  let tubes = start;
  for (const [from, to] of moves) {
    tubes = pour(tubes, from, to, capacity);
    if (!tubes) return null;
  }
  return tubes;
}

/**
 * Czy zapisany początek planszy jest prawdziwy: dobra liczba fiolek, `puste` pustych, reszta pełna i dokładnie
 * `pojemnosc` porcji każdego z `kolory` kolorów (litery od „A”). Uszkodzony zapis → gra losuje nową planszę.
 */
export function isValidStart(tubes, { kolory, puste, pojemnosc }) {
  if (!Array.isArray(tubes) || tubes.length !== kolory + puste) return false;
  if (!tubes.every((tube) => typeof tube === "string" && (tube === "" || tube.length === pojemnosc))) return false;
  if (tubes.filter((tube) => tube === "").length !== puste) return false;
  const counts = {};
  for (const letter of tubes.join("")) counts[letter] = (counts[letter] || 0) + 1;
  const letters = Object.keys(counts);
  return (
    letters.length === kolory &&
    letters.every((letter) => {
      const index = letter.charCodeAt(0) - 65;
      return index >= 0 && index < kolory && counts[letter] === pojemnosc;
    })
  );
}
