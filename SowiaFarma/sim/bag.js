// Sowia Farma — plecak i skrzynia (Analiza 8, rozdz. 12): przedmioty w stosach do 99 sztuk, każdy stos zajmuje jedno
// miejsce. Plecak 12 → … → 80 miejsc, skrzynia w domu 36 → … → 300 (config.js). Pełny plecak NIE wyrzuca niczego:
// czynność się nie udaje (plon czeka na grządce), a gra ostrzega. Czyste funkcje na obiektach { klucz: liczba }.
import { BAG_SIZES, BAG_WARN_FREE, CHEST_SIZES, STACK } from "../config.js";
import { hasQuality, itemInfo } from "../data/items.js";
import { tilesOf } from "./areas.js";

/** Liczba zajętych miejsc w zbiorze przedmiotów. */
export function slotsUsed(items) {
  let used = 0;
  for (const count of Object.values(items || {})) if (count > 0) used += Math.ceil(count / STACK);
  return used;
}

/** Pojemność plecaka (miejsca) według poziomu ulepszenia „plecak”. */
export const bagCapacity = (state) => BAG_SIZES[Math.min(BAG_SIZES.length - 1, state.levels?.plecak || 0)];
/** Pojemność skrzyni w domu. */
export const chestCapacity = (state) => CHEST_SIZES[Math.min(CHEST_SIZES.length - 1, state.levels?.skrzynia || 0)];

/** Ile miejsc zajęłoby `items` po dodaniu `count` sztuk `key`. */
function slotsAfter(items, key, count) {
  const before = items[key] || 0;
  return slotsUsed(items) - Math.ceil(before / STACK) + Math.ceil((before + count) / STACK);
}

/** Czy do zbioru o pojemności `capacity` zmieści się `count` sztuk `key`. */
export const fits = (items, capacity, key, count) => count <= 0 || slotsAfter(items, key, count) <= capacity;

/** Czy plecak przyjmie `count` sztuk `key`. */
export const canAdd = (state, key, count = 1) => fits(state.bag, bagCapacity(state), key, count);

/** Dodaje do zbioru (bez sprawdzania pojemności). */
export function addTo(items, key, count = 1) {
  if (count <= 0) return items;
  items[key] = (items[key] || 0) + count;
  return items;
}

/** Zabiera ze zbioru; false, gdy nie ma tyle. */
export function takeFrom(items, key, count = 1) {
  if ((items[key] || 0) < count) return false;
  items[key] -= count;
  if (items[key] <= 0) delete items[key];
  return true;
}

// Ile sztuk `key` jest w plecaku albo skrzyni (brak — 0).
export const countOf = (items, key) => items?.[key] || 0;

/**
 * Plon (albo danie — etap 4) dowolnej jakości: `plon:marchew` liczy też `plon:marchew:2` i `plon:marchew:3`.
 */
export function countAnyQuality(items, key) {
  if (!hasQuality(key)) return countOf(items, key);
  return countOf(items, key) + countOf(items, `${key}:2`) + countOf(items, `${key}:3`);
}

/** Zabiera plon dowolnej jakości — najpierw zwykłe, potem srebrne i złote. false, gdy za mało (nic nie zabiera). */
export function takeAnyQuality(items, key, count) {
  if (countAnyQuality(items, key) < count) return false;
  let left = count;
  const keys = hasQuality(key) ? [key, `${key}:2`, `${key}:3`] : [key];
  for (const variant of keys) {
    const take = Math.min(left, countOf(items, variant));
    if (take > 0) takeFrom(items, variant, take);
    left -= take;
    if (!left) break;
  }
  return true;
}

/** Wolne miejsca w plecaku. */
export const bagFree = (state) => bagCapacity(state) - slotsUsed(state.bag);

/** Wolne miejsca w skrzyni w domu (poniżej zera, gdy dostawy wypełniły ją ponad rozmiar). */
export const chestFree = (state) => chestCapacity(state) - slotsUsed(state.chest);

/** Stan plecaka do ostrzeżeń: "ok", "prawie" (≤ 2 wolne miejsca) albo "pelny". */
export function bagStatus(state) {
  const free = bagFree(state);
  if (free <= 0) return "pelny";
  if (free <= BAG_WARN_FREE) return "prawie";
  return "ok";
}

/**
 * Dostawa „z zewnątrz” (prezenty w listach, kompost, gotowe przedmioty): do plecaka, a gdy się nie mieści — do skrzyni
 * w domu (skrzynia przyjmuje dostawy ponad swój rozmiar). Nic nie ginie. Zwraca "plecak" albo "skrzynia".
 */
export function deliver(state, key, count) {
  if (count <= 0) return "plecak";
  if (canAdd(state, key, count)) {
    addTo(state.bag, key, count);
    return "plecak";
  }
  addTo(state.chest, key, count);
  return "skrzynia";
}

/** Czy gracz ma już rzecz `key`: w plecaku, w skrzyni albo postawioną na grządce. */
export const ownsDevice = (state, key) =>
  Boolean(state.bag[key] || state.chest[key]) ||
  Object.values(state.areas).some((area) => tilesOf(area).some((tile) => tile.obj === key));

/** Kategorie plecaka (rozdz. 12) — kolejność grup w arkuszu; przedmioty w grupie — alfabetycznie. */
export const BAG_GROUPS = Object.freeze([
  Object.freeze({ id: "nasiona", name: "Nasiona i sadzonki" }),
  Object.freeze({ id: "plony", name: "Plony" }),
  Object.freeze({ id: "kwiaty", name: "Kwiaty" }),
  // Kuchnia (etap 4, KU1): dania i składniki ze sklepu (mąka, cukier; od Zagrody — mleko, jajka…).
  Object.freeze({ id: "dania", name: "Dania" }),
  Object.freeze({ id: "kuchnia", name: "Do kuchni" }),
  Object.freeze({ id: "nawozy", name: "Nawozy" }),
  // Mrozy (Analiza 14, M1): Słomiane kapturki.
  Object.freeze({ id: "okrycia", name: "Na mróz" }),
  Object.freeze({ id: "urzadzenia", name: "Urządzenia" }),
  Object.freeze({ id: "kopalnia", name: "Z kopalni" }),
  Object.freeze({ id: "specjalne", name: "Specjalne" }),
]);

/**
 * Grupa przedmiotu w plecaku: nasiona i sadzonki, plony, kwiaty (plony kwiatów), dania, do kuchni (mąka, cukier
 * i składniki z Zagrody), nawozy, okrycia na mróz (Słomiane kapturki), urządzenia, łupy z kopalni, specjalne.
 */
export function bagGroup(key) {
  const info = itemInfo(key);
  if (info.kind === "nasiona" || info.kind === "sadzonka") return "nasiona";
  // Składniki z Zagrody (etap 4, Z1 — mleko, jajka, boczek…) leżą „Do kuchni”, razem z mąką i cukrem.
  if (info.kind === "plon" && info.plant?.category === "zagroda") return "kuchnia";
  if (info.kind === "plon") return info.plant?.category === "kwiat" || info.plant?.place === "dom" ? "kwiaty" : "plony";
  if (info.kind === "danie") return "dania";
  if (info.kind === "kuchnia") return "kuchnia";
  if (info.kind === "nawoz") return "nawozy";
  if (info.kind === "okrycie") return "okrycia";
  if (info.kind === "zraszacz" || info.kind === "strach") return "urzadzenia";
  if (info.mine) return "kopalnia";
  return "specjalne";
}

/** Klucze przedmiotów pogrupowane: [{ group, keys }] — tylko niepuste grupy. */
export function groupItems(items) {
  const byName = (a, b) => itemInfo(a).name.localeCompare(itemInfo(b).name, "pl");
  const keys = Object.keys(items || {}).filter((key) => items[key] > 0);
  return BAG_GROUPS.map((group) => ({
    group,
    keys: keys.filter((key) => bagGroup(key) === group.id).sort(byName),
  })).filter((entry) => entry.keys.length);
}
