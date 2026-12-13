// Sowia Farma — rozbudowa za zadaniem (Analiza 12, etap R1): zanim Puchacz Bartek zbuduje pole większe niż 14 × 10,
// Sówka przynosi mu materiały z zadania (data/upgrades.js, EXPANSION_QUESTS). Oddaje je po trochu — z plecaka,
// a czego tam brak, ze skrzyni w domu (jak ruda w Kuźni) — przy tabliczce „Powiększ” przy polu albo w Stolarni.
// Postęp: `state.quests.expansion["pole:9"] = { "las:szyszka": 12, … }` (oddane sztuki; nigdy więcej niż potrzeba).
// Zadanie jest zawsze tylko jedno na ulepszenie — przed NASTĘPNYM poziomem. Czyste funkcje, bez DOM.
import { questFor } from "../data/upgrades.js";
import { countAnyQuality, takeAnyQuality } from "./bag.js";

const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** Klucz zadania: "pole:9". */
export const questKey = (id, level) => `${id}:${level}`;

/** Ile sztuk `key` Sówka ma przy sobie i w domu (plecak + skrzynia). */
export const questHave = (state, key) =>
  countAnyQuality(state.bag || {}, key) + countAnyQuality(state.chest || {}, key);

/** Oddane rzeczy zadania `qkey` (obiekt z zapisu albo pusty). */
function givenOf(state, qkey) {
  const given = state.quests?.expansion?.[qkey];
  return isObject(given) ? given : {};
}

/**
 * Zadanie przed poziomem `level` ulepszenia `id` z postępem albo null (ten poziom nie ma zadania).
 * → { key, quest, needs: [{ key, need, given, left, have }], done }.
 */
export function questProgress(state, id, level) {
  const quest = questFor(id, level);
  if (!quest) return null;
  const qkey = questKey(id, level);
  const given = givenOf(state, qkey);
  const needs = Object.entries(quest.needs).map(([key, need]) => {
    const done = Math.min(need, Math.max(0, Math.floor(Number(given[key]) || 0)));
    return { key, need, given: done, left: need - done, have: questHave(state, key) };
  });
  return { key: qkey, quest, needs, done: needs.every((entry) => entry.left === 0) };
}

/**
 * Zadanie przed NASTĘPNYM poziomem ulepszenia `id` (po zamówionym — przed kolejnym) albo null.
 */
export function nextQuest(state, id) {
  const pending = state.pending?.find((entry) => entry.id === id)?.level;
  const level = (pending ?? (state.levels?.[id] || 0)) + 1;
  return questProgress(state, id, level);
}

/** Czy poziom `level` ulepszenia `id` można już zamówić (bez zadania albo zadanie zrobione). */
export function questReady(state, id, level) {
  const progress = questProgress(state, id, level);
  return !progress || progress.done;
}

/**
 * „Oddaj”: rzeczy `key` do zadania przed poziomem `level` ulepszenia `id` — tyle, ile brakuje, ile Sówka ma (najpierw
 * z plecaka, potem ze skrzyni w domu). → { ok, key, count, left, done } albo { ok: false, reason }:
 * „bez-zadania” (ten poziom nie ma zadania albo zadanie nie potrzebuje `key`), „juz-oddane”, „brak-przedmiotu”.
 */
export function giveToQuest(state, id, level, key) {
  const progress = questProgress(state, id, level);
  const entry = progress?.needs.find((need) => need.key === key);
  if (!entry) return { ok: false, reason: "bez-zadania" };
  if (entry.left === 0) return { ok: false, reason: "juz-oddane" };
  const count = Math.min(entry.left, entry.have);
  if (count <= 0) return { ok: false, reason: "brak-przedmiotu" };
  const fromBag = Math.min(count, countAnyQuality(state.bag, key));
  if (fromBag > 0) takeAnyQuality(state.bag, key, fromBag);
  if (count > fromBag) takeAnyQuality(state.chest, key, count - fromBag);
  if (!isObject(state.quests)) state.quests = {};
  if (!isObject(state.quests.expansion)) state.quests.expansion = {};
  const given = { ...givenOf(state, progress.key), [key]: entry.given + count };
  state.quests.expansion[progress.key] = given;
  const after = questProgress(state, id, level);
  return { ok: true, key, count, left: entry.left - count, done: after.done };
}

/**
 * Zadania z zapisu: { expansion: { "pole:9": { klucz: liczba } } } — liczby całkowite ≥ 0 (zero wypada), nieznane
 * klucze zadań i rzeczy zostają (zasada „nic nie ginie” — zapis z nowszej wersji), reszta pól `quests` też.
 */
export function normalizeQuests(raw) {
  const quests = isObject(raw) ? { ...raw } : {};
  const expansion = {};
  for (const [qkey, given] of Object.entries(isObject(quests.expansion) ? quests.expansion : {})) {
    if (!isObject(given)) continue;
    const clean = {};
    for (const [key, value] of Object.entries(given)) {
      const amount = Math.max(0, Math.floor(Number(value) || 0));
      if (amount > 0) clean[key] = amount;
    }
    expansion[qkey] = clean;
  }
  quests.expansion = expansion;
  return quests;
}
