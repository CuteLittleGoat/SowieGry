// Sowie Fiolki — stan zapisu (Analiza 16, rozdz. 8.3): domyślny, wczytanie (uszkodzona plansza → brak planszy, liczniki
// zostają, nieznane pola też), łączenie dwóch zapisów i podsumowanie do Rekordów. Zapisujemy początek planszy i listę
// ruchów, a nie samo ustawienie — „Cofnij” i „Od początku” działają też po powrocie do gry.
import { isSolved, isValidStart, replay } from "./board.js";
import { CUSTOM_ID, DEFAULT_OPTIONS, LEVELS, SAVE_VERSION, fixOptions, levelById, optionsKey } from "./config.js";

const count = (value) => Math.max(0, Math.floor(Number(value) || 0));
const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

// Stan nowego gracza.
export function defaultState() {
  return {
    version: SAVE_VERSION,
    savedAt: 0,
    // Ostatnio wybrany poziom (id z LEVELS albo „wlasna”) i ustawienia „Własnej mieszanki”.
    poziom: LEVELS[0].id,
    wlasna: { ...DEFAULT_OPTIONS },
    // Plansza w trakcie: { poziom, kolory, puste, pojemnosc, start: [...], ruchy: [[skąd, dokąd], ...] } albo null.
    plansza: null,
    // Ułożone plansze: razem, na poziom („wlasna” — własne mieszanki) i różne ułożone mieszanki („6-2-4”).
    ulozone: { razem: 0, poziomy: {}, mieszanki: [] },
    ustawienia: { wzorki: true },
    tutorial: { done: false },
  };
}

// Same liczby opcji (bez zdania o poprawce).
const cleanOptions = (options) => {
  const { kolory, puste, pojemnosc } = fixOptions(isObject(options) ? options : {});
  return { kolory, puste, pojemnosc };
};

// Opcje poziomu po identyfikatorze; dla własnej mieszanki — z zapisu.
export function optionsFor(id, custom) {
  const level = levelById(id);
  return level ? { kolory: level.kolory, puste: level.puste, pojemnosc: level.pojemnosc } : cleanOptions(custom);
}

// Plansza w trakcie z zapisu: tylko prawdziwa i jeszcze nieułożona, inaczej null.
function normalizeBoard(input) {
  if (!isObject(input)) return null;
  const poziom = levelById(input.poziom) ? input.poziom : CUSTOM_ID;
  const options = optionsFor(poziom, input);
  if (!isValidStart(input.start, options)) return null;
  const moves = Array.isArray(input.ruchy) ? input.ruchy : [];
  if (!moves.every((move) => Array.isArray(move) && move.length === 2 && move.every(Number.isInteger))) return null;
  const now = replay(input.start, moves, options.pojemnosc);
  if (!now || isSolved(now, options.pojemnosc)) return null;
  return { ...input, poziom, ...options, start: [...input.start], ruchy: moves.map((move) => [...move]) };
}

/** Wczytanie zapisu (obiekt albo JSON): uzupełnione pola, liczby w granicach, nieznane pola zostają. */
export function loadState(input) {
  let raw = input;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      raw = null;
    }
  }
  const base = defaultState();
  if (!isObject(raw)) return base;
  const done = isObject(raw.ulozone) ? raw.ulozone : {};
  const levels = isObject(done.poziomy) ? done.poziomy : {};
  return {
    ...raw,
    version: SAVE_VERSION,
    savedAt: count(raw.savedAt),
    poziom: levelById(raw.poziom) || raw.poziom === CUSTOM_ID ? raw.poziom : base.poziom,
    wlasna: { ...(isObject(raw.wlasna) ? raw.wlasna : {}), ...cleanOptions(raw.wlasna) },
    plansza: normalizeBoard(raw.plansza),
    ulozone: {
      ...done,
      razem: count(done.razem),
      poziomy: Object.fromEntries(Object.entries(levels).map(([id, value]) => [id, count(value)])),
      mieszanki: [
        ...new Set((Array.isArray(done.mieszanki) ? done.mieszanki : []).filter((item) => typeof item === "string")),
      ].sort(),
    },
    ustawienia: {
      ...(isObject(raw.ustawienia) ? raw.ustawienia : {}),
      wzorki: raw.ustawienia?.wzorki !== false,
    },
    tutorial: { ...(isObject(raw.tutorial) ? raw.tutorial : {}), done: Boolean(raw.tutorial?.done) },
  };
}

/**
 * Łączenie zapisów z dwóch urządzeń: liczby ułożonych plansz — większa z dwóch, mieszanki — suma; bieżąca plansza,
 * wybrany poziom i ustawienia — z nowszego zapisu. Nic nie może się cofnąć i gracz o nic nie jest pytany.
 */
export function mergeStates(first, second) {
  const a = loadState(first);
  const b = loadState(second);
  const [newer, older] = a.savedAt >= b.savedAt ? [a, b] : [b, a];
  const ids = [...new Set([...Object.keys(a.ulozone.poziomy), ...Object.keys(b.ulozone.poziomy)])];
  return {
    ...older,
    ...newer,
    ulozone: {
      ...older.ulozone,
      ...newer.ulozone,
      razem: Math.max(a.ulozone.razem, b.ulozone.razem),
      poziomy: Object.fromEntries(
        ids.map((id) => [id, Math.max(count(a.ulozone.poziomy[id]), count(b.ulozone.poziomy[id]))]),
      ),
      mieszanki: [...new Set([...a.ulozone.mieszanki, ...b.ulozone.mieszanki])].sort(),
    },
    ustawienia: { ...older.ustawienia, ...newer.ustawienia },
    tutorial: { ...older.tutorial, ...newer.tutorial, done: a.tutorial.done || b.tutorial.done },
  };
}

/** Plansza ułożona: liczniki (razem, na poziom, różne własne mieszanki); plansza znika z zapisu. */
export function recordSolved(state, { poziom, kolory, puste, pojemnosc }) {
  const done = state.ulozone;
  done.razem += 1;
  done.poziomy[poziom] = count(done.poziomy[poziom]) + 1;
  if (poziom === CUSTOM_ID) {
    const key = optionsKey({ kolory, puste, pojemnosc });
    if (!done.mieszanki.includes(key)) done.mieszanki = [...done.mieszanki, key].sort();
  }
  state.plansza = null;
  return state;
}

/**
 * Podsumowanie do profilu (karta gry w menu i „Rekordy”): ułożone plansze razem, numer najwyższego ułożonego poziomu
 * (0–5, jak w LEVELS) z nazwą i liczba różnych własnych mieszanek. Liczby ruchów celowo nie ma.
 */
export function summaryOf(state) {
  const { razem, poziomy, mieszanki } = state.ulozone;
  const level = LEVELS.reduce((best, { id }, index) => (count(poziomy[id]) > 0 ? index + 1 : best), 0);
  return { solved: razem, level, levelName: LEVELS[level - 1]?.nazwa || "—", mixes: mieszanki.length };
}
