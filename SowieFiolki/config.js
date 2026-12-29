// Sowie Fiolki — stałe gry (Analiza 16, rozdz. 5): poziomy, zakresy „Własnej mieszanki”, kolory z wzorkami i tabela
// trudności. Czyste dane i proste funkcje, bez strony — używają ich też testy i finał eventu Sowa Alchemik.

export const GAME_ID = "fiolki";
export const SAVE_VERSION = 1;
// Nagroda eventu Sowa Alchemik w `profil.eventy.nagrody` — z nią gra jest odblokowana na zawsze.
export const PRIZE_ID = "gra:fiolki";
// Muzyka i dźwięki gry (assets/audio/audio.json).
export const MUSIC = "szklarnia";
export const GAME_SOUNDS = Object.freeze(["klik", "przelanie", "korek", "rekord", "hu-hu"]);

// Gotowe poziomy — wszystkie otwarte od początku. `kolory` — ile kolorów (i pełnych fiolek), `puste` — ile pustych
// fiolek, `pojemnosc` — ile porcji mieści fiolka. Identyfikatory są w zapisie gracza: nie zmieniać, tylko dopisywać.
export const LEVELS = Object.freeze([
  { id: "kropelka", nazwa: "Kropelka", opis: "Na rozgrzewkę", kolory: 3, puste: 2, pojemnosc: 3 },
  { id: "syropek", nazwa: "Syropek", opis: "Słodko i spokojnie", kolory: 4, puste: 2, pojemnosc: 4 },
  { id: "mikstura", nazwa: "Mikstura", opis: "Trzeba chwilę pomyśleć", kolory: 6, puste: 2, pojemnosc: 4 },
  { id: "eliksir", nazwa: "Eliksir", opis: "Dla wprawnych skrzydeł", kolory: 8, puste: 2, pojemnosc: 4 },
  { id: "wielkie-dzielo", nazwa: "Wielkie Dzieło", opis: "Cały stół w fiolkach", kolory: 10, puste: 2, pojemnosc: 4 },
]);

// Identyfikator planszy ułożonej z własnych ustawień gracza.
export const CUSTOM_ID = "wlasna";

// Poziom po identyfikatorze (null, gdy nie ma).
export const levelById = (id) => LEVELS.find((level) => level.id === id) || null;

// ---------- „Własna mieszanka” ----------

// Zakresy opcji. `maxFiolki` — tyle naczyń mieści się na najmniejszym telefonie.
export const LIMITS = Object.freeze({
  kolory: Object.freeze([3, 12]),
  puste: Object.freeze([1, 3]),
  pojemnosc: Object.freeze([3, 5]),
  maxFiolki: 14,
});

export const DEFAULT_OPTIONS = Object.freeze({ kolory: 4, puste: 2, pojemnosc: 4 });

// Najwięcej kolorów przy danej liczbie pustych fiolek i pojemności (pomiary: Analiza 16, rozdz. 5.3 i 5.4). Przy jednej
// pustej fiolce i dużej liczbie kolorów losowanie dobrej planszy trwałoby za długo.
export function maxColors({ puste, pojemnosc }) {
  let limit = LIMITS.kolory[1];
  if (pojemnosc >= 5) limit = 10;
  if (puste <= 1) limit = pojemnosc >= 5 ? 6 : 7;
  return Math.min(limit, LIMITS.maxFiolki - puste);
}

const clampInt = (value, [min, max], fallback) => {
  const number = Math.round(Number(value));
  return Number.isFinite(number) && value !== null && value !== "" ? Math.min(max, Math.max(min, number)) : fallback;
};

/**
 * Opcje w dozwolonym zakresie. `keep` — opcja, którą gracz właśnie zmienił: ona zostaje, a poprawiamy sąsiednie
 * (najpierw liczbę kolorów, a gdy to właśnie kolory się zmieniły — liczbę pustych fiolek i pojemność).
 * → `{ kolory, puste, pojemnosc, poprawka }`; `poprawka` — zdanie dla gracza albo "" (nic nie trzeba było zmieniać).
 */
export function fixOptions(options = {}, keep = "") {
  const next = {
    kolory: clampInt(options.kolory, LIMITS.kolory, DEFAULT_OPTIONS.kolory),
    puste: clampInt(options.puste, LIMITS.puste, DEFAULT_OPTIONS.puste),
    pojemnosc: clampInt(options.pojemnosc, LIMITS.pojemnosc, DEFAULT_OPTIONS.pojemnosc),
  };
  const notes = [];
  if (next.kolory > maxColors(next)) {
    if (keep === "kolory") {
      // Więcej kolorów: najpierw druga pusta fiolka (jedna nie wystarcza), potem mniejsza pojemność, na końcu — gdy
      // fiolki nie mieszczą się na stojaku — mniej pustych.
      if (next.puste === 1) {
        next.puste = 2;
        notes.push("Przy tylu kolorach potrzebne są co najmniej 2 puste fiolki.");
      }
      if (next.kolory > maxColors(next) && next.pojemnosc >= 5 && next.kolory > 10) {
        next.pojemnosc = 4;
        notes.push("Przy tylu kolorach fiolka mieści najwyżej 4 porcje.");
      }
      if (next.kolory > maxColors(next)) {
        next.puste = LIMITS.maxFiolki - next.kolory;
        notes.push(`Na stojaku mieści się najwyżej ${LIMITS.maxFiolki} fiolek.`);
      }
    } else {
      next.kolory = maxColors(next);
      notes.push(
        next.puste === 1
          ? `Z jedną pustą fiolką da się ułożyć najwyżej ${next.kolory} kolorów.`
          : next.pojemnosc >= 5 && next.kolory === 10
            ? "Przy 5 porcjach jest najwyżej 10 kolorów."
            : `Na stojaku mieści się najwyżej ${LIMITS.maxFiolki} fiolek.`,
      );
    }
  }
  return { ...next, poprawka: notes.join(" ") };
}

// Krótki zapis opcji („6-2-4”) — klucz mieszanki w zapisie i w tabeli trudności.
export const optionsKey = ({ kolory, puste, pojemnosc }) => `${kolory}-${puste}-${pojemnosc}`;

// Wszystkie dozwolone zestawy opcji (testy, plansze zapasowe).
export function allOptions() {
  const list = [];
  for (let pojemnosc = LIMITS.pojemnosc[0]; pojemnosc <= LIMITS.pojemnosc[1]; pojemnosc += 1)
    for (let puste = LIMITS.puste[0]; puste <= LIMITS.puste[1]; puste += 1)
      for (let kolory = LIMITS.kolory[0]; kolory <= maxColors({ puste, pojemnosc }); kolory += 1)
        list.push({ kolory, puste, pojemnosc });
  return list;
}

// ---------- Trudność ----------

// Ile na 100 plansz układa program grający „na wyczucie” (bez planowania i bez cofania). Pomiar z 2026-12-29: po 60
// plansz na zestaw, po 4 gry na planszę. Klucz „pojemność/puste”, wartości dla 3, 4, 5… kolorów.
const EASE = Object.freeze({
  "3/1": [63, 46, 35, 18, 10],
  "3/2": [100, 100, 95, 85, 78, 57, 45, 28, 19, 13],
  "3/3": [100, 100, 100, 100, 100, 97, 94, 91, 82],
  "4/1": [60, 29, 20, 13, 11],
  "4/2": [100, 98, 89, 71, 50, 29, 19, 11, 6, 3],
  "4/3": [100, 100, 100, 100, 98, 97, 89, 78, 59],
  "5/1": [34, 16, 11, 5],
  "5/2": [100, 98, 88, 53, 29, 20, 8, 3],
  "5/3": [100, 100, 100, 100, 99, 91, 75, 67],
});

// Zmierzona łatwość 0–100 dla zestawu opcji.
export const easeOf = ({ kolory, puste, pojemnosc }) => EASE[`${pojemnosc}/${puste}`]?.[kolory - 3] ?? 0;

const DIFFICULTY = Object.freeze([
  [95, "bardzo łatwa"],
  [80, "łatwa"],
  [45, "średnia"],
  [15, "trudna"],
  [0, "bardzo trudna"],
]);

// Podpis trudności z pomiarów.
export const difficultyOf = (options) => DIFFICULTY.find(([from]) => easeOf(options) >= from)[1];

// ---------- Kolory ----------

// Kolory esencji. Kolejność: poziomy z małą liczbą kolorów dostają najpierw te, które najłatwiej odróżnić także przy
// zaburzeniach widzenia barw (do 6 kolorów różnica co najmniej 10 wg CIEDE2000); przy większej liczbie rozróżnia je
// wzorek (`wzorek` — klucz rysunku w render.js). `odcien` — kolor wzorka: ciemniejszy odcień (tylko na
// granatowym jaśniejszy). `nazwa` — gdy w nazwie są polskie litery.
export const COLORS = Object.freeze([
  { id: "malinowy", hex: "#e8465a", odcien: "#a81f38", wzorek: "serce" },
  { id: "blekitny", nazwa: "błękitny", hex: "#4d9de0", odcien: "#1f66a8", wzorek: "kropla" },
  { id: "cytrynowy", hex: "#ffd23f", odcien: "#c58a06", wzorek: "gwiazdka" },
  { id: "mietowy", nazwa: "miętowy", hex: "#8fe8cf", odcien: "#2f9c82", wzorek: "fala" },
  { id: "fioletowy", hex: "#8a4fd0", odcien: "#4f2388", wzorek: "ksiezyc" },
  { id: "pomaranczowy", nazwa: "pomarańczowy", hex: "#ff8a2b", odcien: "#b85207", wzorek: "slonce" },
  { id: "granatowy", hex: "#2b3a7a", odcien: "#9fb0ff", wzorek: "piorko" },
  { id: "rozowy", nazwa: "różowy", hex: "#ff9fc4", odcien: "#c44880", wzorek: "kwiatek" },
  { id: "zielony", hex: "#2fa84f", odcien: "#125c28", wzorek: "lisc" },
  { id: "brazowy", nazwa: "brązowy", hex: "#8a5a3b", odcien: "#4a2a16", wzorek: "zoladz" },
  { id: "kremowy", hex: "#fff3da", odcien: "#c2a266", wzorek: "chmurka" },
  { id: "szary", hex: "#8d8a99", odcien: "#4c4959", wzorek: "oczko" },
]);

// Kolor po identyfikatorze i nazwa do czytania.
export const colorById = (id) => COLORS.find((color) => color.id === id) || COLORS[0];
export const colorName = (color) => color.nazwa || color.id;

// Paleta planszy: litera porcji („A”, „B”…) → kolor.
export const paletteFor = (count) =>
  Object.fromEntries(COLORS.slice(0, count).map((color, index) => [String.fromCharCode(65 + index), color]));

// Odmiana przez liczby: 1 fiolka, 2 fiolki, 5 fiolek.
export function plural(count, one, few, many) {
  if (count === 1) return one;
  const last = count % 10;
  const teens = count % 100;
  return last >= 2 && last <= 4 && (teens < 12 || teens > 14) ? few : many;
}

// Podpis zestawu: „8 fiolek: 6 pełnych i 2 puste”.
export function describeOptions({ kolory, puste }) {
  const all = kolory + puste;
  return `${all} ${plural(all, "fiolka", "fiolki", "fiolek")}: ${kolory} ${plural(kolory, "pełna", "pełne", "pełnych")} i ${puste} ${plural(puste, "pusta", "puste", "pustych")}`;
}
