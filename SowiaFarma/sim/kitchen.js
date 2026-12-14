// Sowia Farma — Kuchnia (etap 4, Analiza 10, rozdz. 4): znane przepisy, gotowanie przy kuchence (od razu), jakość dania
// ze średniej jakości plonów, przepisy w sklepach mieszkańców i na kramach gości, Zeszyt z przepisami od Wujka Romana.
// Czyste funkcje na stanie (zmieniają przekazany `state`); bez losowania.
//
// Zapis: `state.kitchen = { recipes: [id…], cooked: { id: liczba }, notebook: bool }` (nieznane pola i przepisy
// z nowszej wersji zostają), `state.prefs.bestFirst` (przełącznik „Najlepsze składniki”, domyślnie włączony),
// `state.stats.cooked`; dania w plecaku i skrzyni jako `danie:<przepis>[:2|:3]`.
import { itemInfo, hasQuality } from "../data/items.js";
import { FAMILY_RECIPES, KITCHEN_DOM_LEVEL, RECIPES, START_RECIPES, dishKey, recipeById } from "../data/recipes.js";
import { countOf, deliver, takeFrom } from "./bag.js";
import { shopOpen } from "./economy.js";
import { bestFlowersOf, discounted, shopDiscount } from "./friends.js";
import { visitorOn } from "./visitors.js";

const count = (value) => Math.max(0, Math.floor(Number(value) || 0));
const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const strings = (value) => [...new Set((Array.isArray(value) ? value : []).filter((item) => typeof item === "string"))];

// Kuchnia stoi w domu od trzeciej rozbudowy (pokój „Kuchnia”, `levels.dom` ≥ 2) — stała w data/recipes.js.
export { KITCHEN_DOM_LEVEL };
// Najwięcej dań jednym „Ile się da” (jeden pełny stos).
export const COOK_MAX = 99;

/** Pusty stan kuchni. */
export const emptyKitchen = () => ({ recipes: [], cooked: {}, notebook: false });

/** Normalizacja zapisu kuchni: znane pola w granicach, nieznane pola i przepisy z nowszej wersji zostają. */
export function normalizeKitchen(input) {
  const raw = isObject(input) ? input : {};
  const cooked = {};
  for (const [id, value] of Object.entries(isObject(raw.cooked) ? raw.cooked : {})) {
    const amount = count(value);
    if (amount > 0) cooked[id] = amount;
  }
  return { ...raw, recipes: strings(raw.recipes), cooked, notebook: raw.notebook === true };
}

/** Stan kuchni w zapisie (stary zapis bez kuchni dostaje pusty). */
export function kitchenOf(state) {
  if (!isObject(state.kitchen)) state.kitchen = emptyKitchen();
  return state.kitchen;
}

/** Czy w domu jest Kuchnia (pokój z kuchenką). */
export const kitchenOpen = (state) => (state.levels?.dom || 0) >= KITCHEN_DOM_LEVEL;

/** Czy Sówka zna przepis. */
export const knowsRecipe = (state, id) => Boolean(state.kitchen?.recipes?.includes(id));

/** Znane przepisy (w kolejności katalogu; nieznane identyfikatory z nowszej wersji pomijane). */
export const knownRecipes = (state) => RECIPES.filter((entry) => knowsRecipe(state, entry.id));

/** Czy przepis wymaga piekarnika, którego jeszcze nie ma. */
export const needsOven = (state, entry) => Boolean(entry?.oven) && !(state.levels?.piekarnik > 0);

/** Czy w kuchni wiszą miedziane garnki (Kuźnia) — jakość dania zaokrąglana w górę. */
export const hasPots = (state) => (state.levels?.garnki || 0) > 0;

/** Przełącznik „Najlepsze składniki” (domyślnie włączony). */
export const bestFirst = (state) => state.prefs?.bestFirst !== false;

/**
 * Zeszyt z przepisami od Wujka Romana: rano po zbudowaniu Kuchni (i pierwszego ranka po aktualizacji, gdy Kuchnia
 * już stoi) — przepisy na start. → lista nowych przepisów albo null (już był albo nie ma kuchni).
 */
export function grantNotebook(state) {
  const kitchen = kitchenOf(state);
  if (kitchen.notebook || !kitchenOpen(state)) return null;
  kitchen.notebook = true;
  const fresh = START_RECIPES.filter((id) => !kitchen.recipes.includes(id));
  kitchen.recipes.push(...fresh);
  return fresh;
}

/** Czy na farmie stoi Zagroda (etap 4, Z3) — wtedy w sklepach są przepisy na dania z Zagrody. */
export const penBuilt = (state) => (state.levels?.zagroda || 0) > 0;

/** Czy przepis jest już w ofercie: dania z Zagrody (`zagroda`) dopiero, gdy Zagroda stoi. */
export const recipeOffered = (state, entry) => !entry?.zagroda || penBuilt(state);

/**
 * Rano (sim/day.js, Z3): rodzinne przepisy kózek — list od kózki, gdy w domu jest Kuchnia, na farmie stoi Zagroda,
 * a najlepsza przyjaźń z kózką ma co najmniej `flowers` kwiatków (także „z zaległością” — kwiatki zebrane wcześniej).
 * Każdy przepis raz (znany przepis — bez listu). → zdarzenia { type: "familyRecipe", id, who } do Poranka.
 */
export function familyRecipes(state) {
  if (!kitchenOpen(state) || !penBuilt(state)) return [];
  const events = [];
  for (const family of FAMILY_RECIPES) {
    if (bestFlowersOf(state, family.who) < family.flowers || !learnRecipe(state, family.id)) continue;
    events.push({ type: "familyRecipe", id: family.id, who: family.who });
  }
  return events;
}

/** Nauka przepisu bez płacenia (Zeszyt, nagroda za przyjaźń). → true, gdy nowy. */
export function learnRecipe(state, id) {
  if (!recipeById(id)) return false;
  const kitchen = kitchenOf(state);
  if (kitchen.recipes.includes(id)) return false;
  kitchen.recipes.push(id);
  return true;
}

// ---------- Składniki ----------

// Kolejność jakości: „najlepsze najpierw” — ★★★, ★★, ★; inaczej — ★, ★★, ★★★ (złote plony zostają na zamówienia).
const qualityOrder = (best) => (best ? [3, 2, 1] : [1, 2, 3]);
const keyWithQuality = (base, quality) => (quality > 1 ? `${base}:${quality}` : base);

/** Klucze plonów kategorii `category` w plecaku i skrzyni (bez powtórzeń). */
function categoryKeys(state, category) {
  const keys = new Set([...Object.keys(state.bag || {}), ...Object.keys(state.chest || {})]);
  return [...keys].filter((key) => {
    const info = itemInfo(key);
    return info.kind === "plon" && info.plant?.category === category;
  });
}

/**
 * Kolejne klucze przedmiotów, które pasują do składnika przepisu, w kolejności brania: według jakości (przełącznik),
 * w kategorii — najpierw tańsze plony (cenne zostają na sprzedaż), na końcu alfabetycznie.
 */
export function candidateKeys(state, selector, best = bestFirst(state)) {
  const order = qualityOrder(best);
  if (selector.startsWith("kategoria:")) {
    const rankOf = (key) => order.indexOf(itemInfo(key).quality);
    return categoryKeys(state, selector.slice(10)).sort(
      (a, b) => rankOf(a) - rankOf(b) || itemInfo(a).plant.sell - itemInfo(b).plant.sell || a.localeCompare(b, "en"),
    );
  }
  if (hasQuality(selector)) return order.map((quality) => keyWithQuality(selector, quality));
  return [selector];
}

// Składniki konkretne przed „dowolnym plonem kategorii” — żeby kategoria nie zjadła marchewki potrzebnej osobno.
const selectorOrder = (entry) =>
  Object.entries(entry.items).sort(
    ([a], [b]) => Number(a.startsWith("kategoria:")) - Number(b.startsWith("kategoria:")),
  );

/**
 * Plan jednego gotowania: skąd wziąć składniki (najpierw plecak, potem skrzynia w domu) i jaka wyjdzie jakość dania.
 * `pools` — kopie { bag, chest } (do liczenia kilku dań po kolei). → { ok, take: [{ where, key, count }], quality }
 * albo { ok: false, missing: [wybieracz…] }.
 */
export function planCook(state, id, { best = bestFirst(state), pools = null } = {}) {
  const entry = recipeById(id);
  if (!entry) return { ok: false, missing: [] };
  const left = pools || { bag: { ...state.bag }, chest: { ...state.chest } };
  const take = [];
  const missing = [];
  let qualitySum = 0;
  let qualityCount = 0;
  for (const [selector, need] of selectorOrder(entry)) {
    let rest = need;
    for (const key of candidateKeys(state, selector, best)) {
      for (const where of ["bag", "chest"]) {
        const amount = Math.min(rest, countOf(left[where], key));
        if (amount <= 0) continue;
        left[where][key] -= amount;
        take.push({ where, key, count: amount });
        if (hasQuality(key)) {
          qualitySum += itemInfo(key).quality * amount;
          qualityCount += amount;
        }
        rest -= amount;
        if (!rest) break;
      }
      if (!rest) break;
    }
    if (rest > 0) missing.push(selector);
  }
  if (missing.length) return { ok: false, missing };
  return { ok: true, take, quality: dishQuality(qualitySum, qualityCount, hasPots(state)) };
}

/** Jakość dania ze średniej jakości plonów (bez plonów — ★); z garnkami — w górę. */
export function dishQuality(sum, pieces, pots = false) {
  if (!pieces) return 1;
  const average = sum / pieces;
  return Math.max(1, Math.min(3, pots ? Math.ceil(average - 1e-9) : Math.round(average)));
}

/** Ile sztuk wybieracza `selector` jest w plecaku i skrzyni razem (dowolna jakość). */
export function haveCount(state, selector) {
  let total = 0;
  for (const key of candidateKeys(state, selector, true)) total += countOf(state.bag, key) + countOf(state.chest, key);
  return total;
}

/** Ile razy da się teraz ugotować danie (najwyżej COOK_MAX). */
export function cookable(state, id) {
  const pools = { bag: { ...state.bag }, chest: { ...state.chest } };
  let times = 0;
  while (times < COOK_MAX && planCook(state, id, { pools }).ok) times += 1;
  return times;
}

/** Powód, dla którego nie da się gotować (bez patrzenia na składniki), albo null. */
export function cookBlock(state, id) {
  const entry = recipeById(id);
  if (!entry) return "nieznany-przepis";
  if (!kitchenOpen(state)) return "brak-kuchni";
  if (!knowsRecipe(state, id)) return "nie-znasz";
  if (needsOven(state, entry)) return "brak-piekarnika";
  return null;
}

/**
 * Gotowanie `times` dań (Infinity — „Ile się da”, najwyżej COOK_MAX). Składniki z plecaka, a czego brak — ze skrzyni;
 * dania do plecaka (pełny — do skrzyni; nic nie ginie). → { ok, id, count, made: { klucz: liczba }, where: { klucz:
 * "plecak" | "skrzynia" } } albo { ok: false, reason, missing? }.
 */
export function cook(state, id, times = 1) {
  const block = cookBlock(state, id);
  if (block) return { ok: false, reason: block };
  const wanted = Math.min(COOK_MAX, Math.max(1, Number.isFinite(times) ? Math.floor(times) : COOK_MAX));
  const made = {};
  const where = {};
  let done = 0;
  while (done < wanted) {
    const plan = planCook(state, id);
    if (!plan.ok) {
      if (!done) return { ok: false, reason: "brak-skladnikow", missing: plan.missing };
      break;
    }
    for (const part of plan.take) takeFrom(part.where === "bag" ? state.bag : state.chest, part.key, part.count);
    const key = dishKey(id, plan.quality);
    where[key] = deliver(state, key, 1) === "skrzynia" || where[key] === "skrzynia" ? "skrzynia" : "plecak";
    made[key] = (made[key] || 0) + 1;
    done += 1;
  }
  const kitchen = kitchenOf(state);
  kitchen.cooked[id] = (kitchen.cooked[id] || 0) + done;
  state.stats.cooked = (state.stats.cooked || 0) + done;
  return { ok: true, id, count: done, made, where };
}

/** Różne ugotowane dania (Akademia, Rekordy). */
export const dishesCooked = (state) =>
  Object.keys(state.kitchen?.cooked || {}).filter((id) => recipeById(id) && state.kitchen.cooked[id] > 0).length;

// ---------- Przepisy w sklepach i na kramach ----------

/**
 * Przepisy w sklepie mieszkańca (gdy sklep otwarty i w domu jest Kuchnia; dania z Zagrody — gdy Zagroda stoi):
 * [{ key: "przepis:<id>", id, name, price, full?, known }]. Zniżka przyjaciela w jego sklepie (P4a) działa także
 * na przepisy.
 */
export function recipeOffers(state, shopId) {
  if (!kitchenOpen(state) || !shopOpen(state, shopId)) return [];
  const discount = shopDiscount(state, shopId);
  return RECIPES.filter((entry) => entry.from.shop === shopId && recipeOffered(state, entry)).map((entry) => {
    const price = discounted(entry.from.price, discount);
    return {
      key: `przepis:${entry.id}`,
      id: entry.id,
      name: entry.name,
      price,
      ...(price !== entry.from.price ? { full: entry.from.price } : {}),
      known: knowsRecipe(state, entry.id),
    };
  });
}

/** Przepis na kramie gościa, który jest dziś w mieście (gdy w domu jest Kuchnia). → oferta jak w sklepie albo null. */
export function kramRecipeOffer(state) {
  if (!kitchenOpen(state)) return null;
  const who = visitorOn(state);
  const entry = who && RECIPES.find((item) => item.from.visitor === who);
  if (!entry) return null;
  return {
    key: `przepis:${entry.id}`,
    id: entry.id,
    name: entry.name,
    price: entry.from.price,
    known: knowsRecipe(state, entry.id),
  };
}

/** Kupno przepisu w sklepie (`shopId`) albo na kramie (`"kram"`). → { ok, id, price } albo { ok: false, reason }. */
export function buyRecipe(state, place, id) {
  const offers = place === "kram" ? [kramRecipeOffer(state)].filter(Boolean) : recipeOffers(state, place);
  const offer = offers.find((item) => item.id === id);
  if (!offer) return { ok: false, reason: "zablokowane" };
  if (offer.known) return { ok: false, reason: "juz-jest" };
  if (state.money < offer.price) return { ok: false, reason: "za-malo-dziupakow" };
  state.money -= offer.price;
  state.stats.spent += offer.price;
  learnRecipe(state, id);
  return { ok: true, id, price: offer.price };
}
