// Sowia Farma — zadania od Wujka Romana (samouczek; Analiza 8, rozdz. 4 i 13.7 — „samouczek w listach wujka: motyka,
// siew, podlewanie, zbiór, sprzedaż, sen”; etap F8). Jedno zadanie naraz, po kolei: gdy warunek jest spełniony, zadanie
// trafia do `state.tutorial.goals`, gracz dostaje małą nagrodę (Dziupaki albo przedmioty — do plecaka, a gdy pełny —
// do skrzyni), a gra pokazuje następne. Warunki czytają stan farmy i liczniki `state.stats` (czyste funkcje, bez strony),
// więc zadanie zrobione „za wcześnie” (np. podlewanie przed siewem) też się liczy. Nic nie blokuje gry — zadania tylko
// podpowiadają, co dalej.
import { tilesOf } from "./areas.js";
import { deliver } from "./bag.js";

/** Grządki przekopane na polu i w ogrodzie (bez kamieni, pieńków i trawy). */
const dugTiles = (state) =>
  [...tilesOf(state.areas.pole), ...tilesOf(state.areas.ogrod)].filter((tile) => tile.t === "grzadka").length;

export const GOALS = Object.freeze([
  Object.freeze({
    id: "kopanie",
    text: "Przekop motyką 4 grządki na polu",
    done: (state) => dugTiles(state) >= 4,
    reward: Object.freeze({ money: 10 }),
  }),
  Object.freeze({
    id: "siew",
    text: "Posiej 4 nasiona (stuknij przekopaną grządkę)",
    done: (state) => state.stats.sown >= 4,
    reward: Object.freeze({ money: 10 }),
  }),
  Object.freeze({
    id: "podlewanie",
    text: "Podlej 4 grządki konewką",
    done: (state) => state.stats.watered >= 4,
    reward: Object.freeze({ items: Object.freeze({ "nasiona:rzodkiewka": 5 }) }),
  }),
  Object.freeze({
    id: "sen",
    text: "Połóż Sówkę spać — w domu stuknij łóżko",
    done: (state) => state.stats.sleeps >= 1,
    reward: Object.freeze({ money: 20 }),
  }),
  Object.freeze({
    id: "zbior",
    text: "Zbierz 5 plonów sierpem",
    done: (state) => state.stats.harvested >= 5,
    reward: Object.freeze({ money: 20 }),
  }),
  Object.freeze({
    id: "sprzedaz",
    text: "Sprzedaj plony na targu u Henia w Sowiogrodzie",
    done: (state) => state.stats.soldTotal >= 1,
    reward: Object.freeze({ items: Object.freeze({ "nawoz:jakosc": 2 }) }),
  }),
  Object.freeze({
    id: "zamowienie",
    text: "Oddaj zamówienie z tablicy ogłoszeń",
    done: (state) => state.stats.ordersDone >= 1,
    reward: Object.freeze({ money: 50 }),
  }),
  Object.freeze({
    id: "ulepszenie",
    text: "Zamów ulepszenie w Warsztacie albo w Stolarni",
    done: (state) => state.pending.length > 0 || Object.values(state.levels).some((level) => level > 0),
    reward: Object.freeze({ items: Object.freeze({ "nawoz:teczowy": 1 }) }),
  }),
  // Analiza 12, R1: większe pole — tabliczka „Powiększ” między ogrodem a polem (albo Stolarnia Puchacza).
  Object.freeze({
    id: "powieksz",
    text: "Powiększ pole — tabliczka „Powiększ” przy polu",
    done: (state) => (state.levels.pole || 0) > 0 || state.pending.some((entry) => entry.id === "pole"),
    reward: Object.freeze({ money: 100 }),
  }),
  // Etap 4, KU5 (Analiza 10, rozdz. 4.8): Kuchnia — trzecia rozbudowa domu w Stolarni, potem kuchenka.
  Object.freeze({
    id: "kuchnia",
    text: "Ugotuj pierwsze danie — Kuchnię dobudujesz w Stolarni",
    done: (state) => (state.stats.cooked || 0) >= 1,
    reward: Object.freeze({ money: 100, items: Object.freeze({ "kuchnia:maka": 3, "kuchnia:cukier": 3 }) }),
  }),
]);

export const goalById = (id) => GOALS.find((goal) => goal.id === id) || null;

/** Bieżące zadanie (pierwsze niezrobione) albo null, gdy wszystkie zrobione. */
export function currentGoal(state) {
  const done = state.tutorial?.goals || [];
  return GOALS.find((goal) => !done.includes(goal.id)) || null;
}

/**
 * Sprawdza zadania po kolei od bieżącego: każde spełnione zapisuje w `state.tutorial.goals` i daje nagrodę.
 * → lista zrobionych teraz zadań [{ id, text, reward, where }] (zwykle 0 albo 1; po kilku czynnościach naraz — więcej).
 */
export function checkGoals(state) {
  state.tutorial.goals = state.tutorial.goals || [];
  const finished = [];
  for (let goal = currentGoal(state); goal && goal.done(state); goal = currentGoal(state)) {
    state.tutorial.goals.push(goal.id);
    state.money += goal.reward.money || 0;
    const where = {};
    for (const [key, count] of Object.entries(goal.reward.items || {})) where[key] = deliver(state, key, count);
    finished.push({ id: goal.id, text: goal.text, reward: goal.reward, where });
  }
  return finished;
}
