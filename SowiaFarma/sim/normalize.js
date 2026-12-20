// Sowia Farma — wspólne pomocniki wczytywania zapisu (normalizacja): liczby w granicach, zwykłe obiekty i listy bez
// powtórzeń. Używają ich state.js i moduły sim/ przy wczytaniu swojej części zapisu (zasada „nic nie ginie” — błędne
// wartości dostają bezpieczne domyślne, nieznane pola zostają). Moduł bez importów (można go wczytać z każdego miejsca).

/** Liczba całkowita ≥ 0 z dowolnej wartości (błędna — 0). */
export const count = (value) => Math.max(0, Math.floor(Number(value) || 0));

/** Czy wartość to zwykły obiekt (nie null i nie tablica). */
export const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** Lista napisów bez powtórzeń (inne wartości odpadają; nie-lista — pusta lista). */
export const strings = (value) => [
  ...new Set((Array.isArray(value) ? value : []).filter((item) => typeof item === "string")),
];

/** Lista liczb całkowitych bez powtórzeń (inne wartości odpadają; nie-lista — pusta lista). */
export const ints = (value) => [
  ...new Set((Array.isArray(value) ? value : []).filter((item) => Number.isInteger(item))),
];
