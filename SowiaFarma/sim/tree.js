// Sowia Farma — Sowie Drzewko, logika (Analiza 9, rozdz. 10.6; etap P7): listki z przyjaźni, rozwijanie pąków,
// przesadzenie (zwrot wszystkich listków) i wzmocnienia dla wyprawy i farmy. Stan w `state.tree = { buds: [id, …] }`
// (kolejność rozwijania). Listki liczy `leavesOf` (sim/friends.js) — z najlepszej przyjaźni, więc nigdy nie maleją;
// wolne listki = listki − koszt rozwiniętych pąków. Wzmocnienia farmy (`farmBoosts`) są w data/tree.js — korzystają
// z nich sim/actions.js, sim/economy.js i sim/day.js bez krążenia importów.
import { BUDS, BUD_IDS, treeBoosts } from "../data/tree.js";
import { bestFlowersOf, leavesOf } from "./friends.js";
import { mineOf } from "./mine.js";

const strings = (value) => [...new Set((Array.isArray(value) ? value : []).filter((item) => typeof item === "string"))];

/** Koszt (listki) pąków z listy. */
export const spentOf = (buds) => buds.reduce((sum, id) => sum + (BUDS[id]?.cost || 0), 0);

/**
 * Stan drzewka z zapisu: znane pąki, bez powtórek, tylko takie, których wymagany pąk stoi wcześniej na liście; gdy
 * listków (`leaves`) jest za mało (zapis z przyszłości albo zmiana cen) — ostatnie pąki wracają na gałąź.
 */
export function normalizeTree(raw, leaves = Infinity) {
  const kept = [];
  for (const id of strings(raw?.buds)) {
    const info = BUDS[id];
    if (!info || (info.requires && !kept.includes(info.requires))) continue;
    kept.push(id);
  }
  while (kept.length && spentOf(kept) > leaves) {
    const last = kept.pop();
    // Pąki zależne od zdjętego też wracają.
    for (let index = kept.length - 1; index >= 0; index -= 1)
      if (BUDS[kept[index]].requires === last) kept.splice(index, 1);
  }
  return { buds: kept };
}

/** Drzewko stanu (tworzy puste, gdy go nie ma). */
export function treeOf(state) {
  if (!state.tree || !Array.isArray(state.tree.buds)) state.tree = { buds: [] };
  return state.tree;
}

/** Listki: wszystkie (z progów przyjaźni), wydane i wolne. */
export function treeLeaves(state) {
  const total = leavesOf(state);
  const spent = spentOf(treeOf(state).buds);
  return { total, spent, free: Math.max(0, total - spent) };
}

/**
 * Czy pąk `id` można rozwinąć: → { ok } albo { ok: false, reason } — „nie-ma”, „juz”, „w-wyprawie” (drzewko zmienia
 * się tylko poza wyprawą), „najpierw” (najpierw pąk `requires`), „przyjazn” (pąk specjalny — za mało kwiatków u osoby
 * `friend`), „malo-listkow”.
 */
export function canOpenBud(state, id) {
  const info = BUDS[id];
  if (!info) return { ok: false, reason: "nie-ma" };
  const tree = treeOf(state);
  if (tree.buds.includes(id)) return { ok: false, reason: "juz" };
  if (mineOf(state).run) return { ok: false, reason: "w-wyprawie" };
  if (info.requires && !tree.buds.includes(info.requires))
    return { ok: false, reason: "najpierw", requires: info.requires };
  if (info.friend && bestFlowersOf(state, info.friend[0]) < info.friend[1])
    return { ok: false, reason: "przyjazn", friend: info.friend };
  if (treeLeaves(state).free < info.cost) return { ok: false, reason: "malo-listkow" };
  return { ok: true };
}

/** Rozwinięcie pąka za listki. → { ok, id, free } albo { ok: false, reason }. */
export function openBud(state, id) {
  const check = canOpenBud(state, id);
  if (!check.ok) return check;
  treeOf(state).buds.push(id);
  return { ok: true, id, free: treeLeaves(state).free };
}

/** Przesadzenie drzewka: wszystkie pąki wracają, listki do wydania od nowa (za darmo, poza wyprawą). */
export function replantTree(state) {
  if (mineOf(state).run) return { ok: false, reason: "w-wyprawie" };
  const tree = treeOf(state);
  const returned = spentOf(tree.buds);
  tree.buds = [];
  return { ok: true, returned, free: treeLeaves(state).free };
}

/** Wzmocnienia wyprawy klasą `cls` z obecnego drzewka (podgląd w Przedsionku — zestaw przed zejściem). */
export const classBoosts = (state, cls) => treeBoosts(state.tree?.buds, cls);

/**
 * Podgląd drzewka bez zmiany stanu (rysunek w chatce, przycisk w Przedsionku — etap P8): wszystkie listki, wydane,
 * wolne, rozwinięte pąki (znane, w kolejności rozwijania) i `ready` — czy któryś pąk można teraz rozwinąć.
 */
export function treeView(state) {
  const buds = (Array.isArray(state?.tree?.buds) ? state.tree.buds : []).filter((id) => BUDS[id]);
  const total = leavesOf(state);
  const spent = spentOf(buds);
  const free = Math.max(0, total - spent);
  const running = Boolean(state?.adventure?.mine?.run);
  const ready =
    !running &&
    free > 0 &&
    BUD_IDS.some((id) => {
      const info = BUDS[id];
      if (buds.includes(id) || info.cost > free) return false;
      if (info.requires && !buds.includes(info.requires)) return false;
      return !info.friend || bestFlowersOf(state, info.friend[0]) >= info.friend[1];
    });
  return { total, spent, free, buds, ready };
}
