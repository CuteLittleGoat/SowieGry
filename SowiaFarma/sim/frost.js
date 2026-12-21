// Sowia Farma — mrozy (Analiza 14, rozdz. 3). Zasady:
// - mróz przychodzi w noc po 1. dniu zimy (reguła nocy liczy porę dnia, który się kończy — sim/day.js, `growNight`)
//   i każdej kolejnej zimowej nocy (w praktyce nie ma już czego mrozić — poza porą nie da się siać);
// - marznie roślina na polu i w ogrodzie (miejsca z porami roku), poza swoją porą roku, bez `zimuje`, bez Słomianego
//   kapturka (`tile.cover`); nigdy rośliny za Wypluffki (`unlock.premium` — i tak całoroczne);
// - mróz działa dopiero w zimie, która zaczyna się co najmniej `FROST.lead` dni po liście Wujka „Idą mrozy”
//   (`state.frost.warned` — dzień listu); Tryb Przytulny i wyłączona flaga `features.frost` — bez mrozu;
// - resztki zmarzniętych roślin trafiają do kompostownika (gdy stoi); kapturki spadają rano 1. dnia wiosny.
import { AREAS, FEATURES, SEASON_DAYS, YEAR_DAYS, calendarOf, seasonOf } from "../config.js";
import { COVER, FROST } from "../data/frost.js";
import { inSeason, plantById, stageOf } from "../data/plants.js";
import { tilesOf } from "./areas.js";
import { clearPlant } from "./pests.js";

/** Stan mrozów w nowym zapisie: dzień listu z ostrzeżeniem (0 — jeszcze nie było) i licznik zmarzniętych roślin. */
export const emptyFrost = () => ({ warned: 0, frozen: 0 });

/** Stan mrozów z zapisu (stary zapis bez `frost` — list jeszcze nie przyszedł, mróz nie działa). */
export function normalizeFrost(raw) {
  const value = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const number = (input) => (Number.isFinite(Number(input)) ? Math.max(0, Math.floor(Number(input))) : 0);
  return { ...value, warned: number(value.warned), frozen: number(value.frozen) };
}

/** Pierwszy dzień zimy roku, w którym jest dzień `day` (zima to ostatnia pora roku). */
export function winterStart(day) {
  const { year } = calendarOf(day);
  return (year - 1) * YEAR_DAYS + 3 * SEASON_DAYS + 1;
}

/** Czy mróz działa w zimie tego roku: list przyszedł co najmniej `FROST.lead` dni przed jej początkiem. */
export function frostArmed(state) {
  const warned = state.frost?.warned || 0;
  return warned > 0 && winterStart(state.day) - warned >= FROST.lead;
}

/** Czy mrozy obowiązują w tej grze (flaga, Tryb Przytulny, list z ostrzeżeniem). */
export const frostOn = (state, { cozy = false, features = state.features || FEATURES } = {}) =>
  Boolean(features.frost) && !cozy && frostArmed(state);

/** Czy roślina `entry` na kafelku `tile` miejsca `areaId` zmarznie zimą (poza porą, bez `zimuje`, bez kapturka). */
export function freezes(areaId, tile, entry = plantById(tile?.plant)) {
  if (!entry || !AREAS[areaId]?.seasonal) return false;
  if (entry.zimuje || entry.unlock.premium || inSeason(entry, "zima")) return false;
  return !tile.cover;
}

/**
 * Rośliny, które zmarzną pierwszej zimowej nocy: [{ areaId, index, plant, shown }] (pole i ogród). `shown` — roślina,
 * którą gracz widzi: kozia odmiana do 2. etapu wygląda jak roślina, z której nasion wyrosła (niespodzianka zostaje).
 */
export function frostRisk(state) {
  const list = [];
  for (const [areaId, area] of Object.entries(state.areas)) {
    if (!AREAS[areaId]?.seasonal) continue;
    tilesOf(area).forEach((tile, index) => {
      const entry = plantById(tile.plant);
      if (!entry || !freezes(areaId, tile, entry)) return;
      const shown = entry.from && stageOf(entry, tile.age || 0) < 3 ? entry.from : entry.id;
      list.push({ areaId, index, plant: tile.plant, shown });
    });
  }
  return list;
}

/** Ile roślin danego (widocznego) gatunku: { plantId: liczba } (kolejność — jak na grządkach). */
export function countPlants(list) {
  const counts = {};
  for (const { shown } of list) counts[shown] = (counts[shown] || 0) + 1;
  return counts;
}

/**
 * Mróz w nocy (z `growNight`, przed wzrostem): zimowa noc, mrozy obowiązują — zagrożone rośliny znikają, grządka
 * zostaje przekopana, resztki idą do kompostownika. → { count, plants: { plantId: liczba }, compost } albo null.
 */
export function frostNight(state, options = {}) {
  if (seasonOf(state.day) !== "zima" || !frostOn(state, options)) return null;
  const risk = frostRisk(state);
  if (!risk.length) return null;
  for (const { areaId, index } of risk) clearPlant(tilesOf(state.areas[areaId])[index]);
  const compost = state.levels.kompostownik ? risk.length * FROST.compost : 0;
  state.compost.scraps += compost;
  state.frost.frozen += risk.length;
  return { count: risk.length, plants: countPlants(risk), compost };
}

/** Dni do zimy jesienią (28. dzień jesieni — 1), poza jesienią — null. */
export function daysToWinter(day) {
  const calendar = calendarOf(day);
  return calendar.season === "jesien" ? SEASON_DAYS + 1 - calendar.seasonDay : null;
}

/**
 * Czy tej nocy przyjdzie mróz i coś zmarznie (okno „Kończysz dzień?”): zimowy dzień, mrozy obowiązują, są zagrożone
 * rośliny. → lista zagrożonych roślin (pusta — spokojna noc).
 */
export const frostTonight = (state, options = {}) =>
  seasonOf(state.day) === "zima" && frostOn(state, options) ? frostRisk(state) : [];

/**
 * Poranek (z `morning`): kapturki spadają 1. dnia wiosny; przypomnienia o mrozie w ostatnich dniach jesieni i 1. dnia
 * zimy (gdy mrozy obowiązują). → zdarzenia karty „Poranek”.
 */
export function frostMorning(state, options = {}) {
  const events = [];
  const calendar = calendarOf(state.day);
  if (calendar.season === "wiosna" && calendar.seasonDay === 1) {
    let count = 0;
    for (const area of Object.values(state.areas))
      for (const tile of tilesOf(area))
        if (tile.cover) {
          delete tile.cover;
          count += 1;
        }
    if (count) events.push({ type: "coversOff", count });
  }
  if (!frostOn(state, options)) return events;
  const days = daysToWinter(state.day);
  if (days !== null && calendar.seasonDay >= FROST.remindFrom)
    events.push({ type: "frostSoon", days, count: frostRisk(state).length });
  else if (calendar.season === "zima" && calendar.seasonDay === 1)
    events.push({ type: "frostTonight", count: frostRisk(state).length });
  return events;
}

/** Po liście z ostrzeżeniem: zapamiętany dzień listu (od niego liczy się, od której zimy działa mróz). */
export function warnFrost(state) {
  if (!state.frost.warned) state.frost.warned = state.day;
}

/** Czy Kozi Sklepik ma dziś Słomiane kapturki: po liście Wujka, jesienią i zimą. */
export const coversInShop = (state) => Boolean(state.frost?.warned) && COVER.seasons.includes(seasonOf(state.day));
