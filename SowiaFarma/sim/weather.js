// Sowia Farma — pogoda z ziarnem (Analiza 8, rozdz. 9): prawdopodobieństwa według pory roku, najwyżej 3 dni deszczu
// z rzędu, co najmniej 1 dzień opadów na tydzień, w dzień festynu zawsze słońce, tęcza tylko po deszczu. Pogoda dnia
// zależy od ziarna zapisu, numeru dnia i pogody poprzednich dni — ta sama na dwóch telefonach i w testach.
// Prognoza jest losowana raz i się nie zmienia (`upcoming` — kolejne 3 dni; telewizor pokazuje 1, antena 3).
import { createRng } from "../../shared/engine/rng.js";
import { FESTIVAL_DAY, calendarOf, seasonOf } from "../config.js";

// Bez emoji (etap P9): ikonę pogody rysuje płótno (render/interior.js `weatherIcon`, render/items.js `weatherCanvas`).
export const WEATHERS = Object.freeze({
  slonce: { name: "Słońce", text: "Słonecznie — podlewasz sam." },
  pochmurno: { name: "Pochmurno", text: "Pochmurno, dzień na spokojnie." },
  deszcz: { name: "Deszcz", text: "Deszcz podlał pole i ogród. Gołębie siedzą pod dachem." },
  burza: { name: "Burza", text: "Burza podlała pole i ogród. Ani gołębie, ani dziki nie przyjdą." },
  mgla: { name: "Mgła", text: "Mgła — dziki są dziś śmielsze." },
  wiatr: { name: "Wiatr", text: "Wiatr przywiał na skraj farmy dzikie nasiona kwiatów." },
  upal: { name: "Upał", text: "Upał — podlane rośliny lata rosną szybciej." },
  tecza: { name: "Tęcza", text: "Tęcza! W porcie dziś lepsze ceny." },
  snieg: { name: "Śnieg", text: "Śnieg — pole odpoczywa, szklarnia i dom działają." },
});
export const WEATHER_IDS = Object.freeze(Object.keys(WEATHERS));

// Prawdopodobieństwa (w procentach) według pory roku (rozdz. 9.3).
export const CHANCES = Object.freeze({
  wiosna: Object.freeze({ slonce: 40, pochmurno: 20, deszcz: 25, wiatr: 10, mgla: 5 }),
  lato: Object.freeze({ slonce: 40, pochmurno: 10, deszcz: 15, burza: 10, upal: 15, wiatr: 10 }),
  jesien: Object.freeze({ slonce: 25, pochmurno: 25, deszcz: 25, mgla: 15, wiatr: 10 }),
  zima: Object.freeze({ snieg: 40, slonce: 25, pochmurno: 25, mgla: 10 }),
});
export const RAINBOW_CHANCE = 0.15;
export const MAX_RAIN_STREAK = 3;
export const WEEK = 7;
// Pierwsze trzy dni (samouczek): słońce, słońce, deszcz — żeby od razu pokazać, że deszcz podlewa pole.
export const FIRST_DAYS = Object.freeze(["slonce", "slonce", "deszcz"]);

const RAINY = new Set(["deszcz", "burza"]);
const WET = new Set(["deszcz", "burza", "snieg"]);
export const isRainy = (weather) => RAINY.has(weather);
export const isPrecipitation = (weather) => WET.has(weather);
export const isFestival = (day) => calendarOf(day).seasonDay === FESTIVAL_DAY;

function pickWeighted(rng, table, skip = () => false) {
  const entries = Object.entries(table).filter(([id]) => !skip(id));
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = rng.next() * total;
  for (const [id, weight] of entries) {
    roll -= weight;
    if (roll < 0) return id;
  }
  return entries[entries.length - 1][0];
}

/**
 * Pogoda dnia `day` przy pogodzie poprzednich dni `history` (od najstarszego; ostatni element — dzień `day − 1`).
 * Czysta funkcja: to samo ziarno i ta sama historia → ta sama pogoda.
 */
export function rollWeather(seed, day, history = []) {
  if (day >= 1 && day <= FIRST_DAYS.length) return FIRST_DAYS[day - 1];
  if (isFestival(day)) return "slonce";
  const season = seasonOf(day);
  const rng = createRng(`farma:${seed}:${day}:pogoda`);
  const recent = history.slice(-WEEK + 1);
  const streak = (() => {
    let count = 0;
    for (let index = history.length - 1; index >= 0 && isRainy(history[index]); index -= 1) count += 1;
    return count;
  })();
  // Co najmniej 1 dzień opadów w każdych 7 dniach (zimą może to być śnieg). Jutro festyn (zawsze słońce)? Wtedy
  // opad musi wypaść już dziś, żeby tydzień do festynu włącznie nie był suchy.
  const dryDays = (() => {
    let count = 0;
    for (let index = history.length - 1; index >= 0 && !isPrecipitation(history[index]); index -= 1) count += 1;
    return count;
  })();
  const need = isFestival(day + 1) ? WEEK - 2 : WEEK - 1;
  if (dryDays >= need && recent.length >= need) return season === "zima" ? "snieg" : "deszcz";
  const previous = history[history.length - 1];
  // Tęcza tylko dzień po deszczu i nie zimą.
  if (previous && isRainy(previous) && season !== "zima" && rng.next() < RAINBOW_CHANCE) return "tecza";
  return pickWeighted(rng, CHANCES[season], (id) => streak >= MAX_RAIN_STREAK && isRainy(id));
}

/** Prognoza `count` kolejnych dni po dniu `day` (dzień `day` ma pogodę ostatnią w `history`). */
export function forecast(seed, day, history, count = 3) {
  const days = [...history];
  const result = [];
  for (let offset = 1; offset <= count; offset += 1) {
    const weather = rollWeather(seed, day + offset, days);
    result.push(weather);
    days.push(weather);
  }
  return result;
}

/** Stan pogody na nowy zapis: dzień 1, prognoza 3 dni. */
export function initialWeather(seed) {
  const today = rollWeather(seed, 1, []);
  return { today, upcoming: forecast(seed, 1, [today]), history: [today] };
}

/**
 * Przejście do następnego dnia: dziś = pierwszy dzień prognozy, prognoza przesuwa się o dzień (nowy, czwarty dzień
 * losowany z pełną historią). `day` — numer NOWEGO dnia.
 */
export function nextWeather(seed, day, weather) {
  const today = weather.upcoming[0] ?? rollWeather(seed, day, weather.history);
  const history = [...weather.history, today].slice(-WEEK * 2);
  const upcoming = weather.upcoming.slice(1);
  while (upcoming.length < 3) {
    const known = [...history, ...upcoming];
    upcoming.push(rollWeather(seed, day + upcoming.length + 1, known));
  }
  return { today, upcoming, history };
}
