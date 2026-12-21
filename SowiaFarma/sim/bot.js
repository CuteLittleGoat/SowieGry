// Sowia Farma — gracz-symulator (Analiza 8, rozdz. 14 i 17.1): gra „rozsądnie” dzień za dniem tymi samymi czystymi
// funkcjami co gra (bez strony i rysowania), żeby ustawić ceny i sprawdzić kamienie milowe (pierwsza lepsza konewka
// ok. 8.–12. dnia, telewizor ok. 10.–15., pełne pole ok. 60.–80.) i brak „pułapki” bez pieniędzy. Symulator nie chodzi
// po mapie — robi czynności od razu (w grze Sówka podlatuje), a do miasteczka „teleportuje się”.
// Z opcją `kitchen` (etap 4, KU5 — Analiza 10 rozdz. 9) gotuje: najpierw dania z zamówień na tablicy, potem do 25%
// plonów dnia w daniach z największym zyskiem ponad cenę składników; dania sprzedaje Heniowi, kupuje przepisy.
// Z opcją `pen` (etap 4, Z4 — Analiza 11 rozdz. 10; zawsze z kuchnią) buduje Zagrodę zaraz po Kuchni (dwa kolejne
// poziomy na końcu kolejki), sadzi roślinki-zwierzątka, głaszcze je co dzień i gotuje dania z Zagrody.
// Z opcją `laundry` (etap 4, PR7 — Analiza 10 rozdz. 9; zawsze z kuchnią) odnawia Pralnię pod Bąbelkiem, gdy przyjdzie
// list Wujka (kolejka `LAUNDRY_PRIORITY`), i co dzień przez `LAUNDRY_SECONDS` sekund gry obsługuje kosze z lady:
// sortuje (co trzeci kosz z jednym błędem), pierze, suszy (suszarka, gdy wolna), prasuje, łapie skarpetkę i wydaje.
// Z opcją `forest` (Las za farmą, L6c — Analiza 13 rozdz. 11; zawsze z kuchnią) co dzień chodzi do Lasu: przegania
// chochliki, huka w stos maili, zbiera runo, karmi dziki żołędziami (zapas w skrzyni), zbiera trufle, zawiesza
// latarenkę i szuka zabłąkanej kózki; runo i trufle sprzedaje Florze (przychód z Lasu w dzienniku).
// Mrozy (Analiza 14, M1): przed pierwszą mroźną nocą wykopuje zagrożone rośliny (`saveFromFrost`).
import { AREAS, SEASON_DAYS, calendarOf, seasonOf } from "../config.js";
import { BOAR_FEED, FORAGE, GLADES } from "../data/forest.js";
import { hasQuality, isAnimalGoods, isDish, itemInfo } from "../data/items.js";
import { inSeason, plantById, profitPerDay, seedKey } from "../data/plants.js";
import { RECIPES, STAPLES, dishKey, recipeById } from "../data/recipes.js";
import { costOf } from "../data/upgrades.js";
import { harvest, hoe, isReady, isSleeping, petAll, refill, sow, uproot, water } from "./actions.js";
import { tilesOf } from "./areas.js";
import { addTo, bagFree, chestCapacity, countAnyQuality, fits } from "./bag.js";
import { advanceDay } from "./day.js";
import {
  buy,
  canPay,
  countCategory,
  deliverOrder,
  nextUpgrade,
  orderUpgrade,
  sell,
  sellAll,
  sellPrice,
  shopOffers,
  upgradeAvailable,
} from "./economy.js";
import {
  buyRecipe,
  cook,
  cookBlock,
  haveCount,
  kitchenOpen,
  knownRecipes,
  needsOven,
  planCook,
  recipeOffers,
} from "./kitchen.js";
import {
  catchSock,
  deliverBasket,
  dryerFree,
  hangBasket,
  ironBasket,
  laundryOf,
  laundryOpen,
  laundryTick,
  mendBasket,
  nextStep,
  sortBasket,
  washBasket,
} from "./laundry.js";
import {
  feedBoars,
  forestOpen,
  hangLantern,
  hitPile,
  pickSpot,
  pickTruffle,
  pileGuards,
  searchBush,
  shooImp,
} from "./forest.js";
import { frostTonight } from "./frost.js";
import { shoo } from "./pests.js";
import { createRng } from "../../shared/engine/rng.js";

/** Kuchnia w symulatorze (KU5): część plonów zebranych danego dnia, którą symulator gotuje (Analiza 10 rozdz. 9). */
export const KITCHEN_SHARE = 0.25;
/** Przepis symulator kupuje, gdy po zakupie zostaje mu co najmniej tyle Dziupaków (najpierw ulepszenia farmy). */
export const RECIPE_RESERVE = 1500;

/** Najwięcej plonów „do garnka” odłożonych na później (gdy składniki przepisu jeszcze rosną). */
export const KITCHEN_CREDIT_MAX = 60;

// Dziennik kuchni bieżącej symulacji (`simulate(..., { kitchen: true })`) — tylko do wyniku, nie do zapisu gry.
let journal = null;
// Zagroda w bieżącym dniu symulatora (`playDay(..., { pen: true })`, Z4) — kolejka ulepszeń z Zagrodą.
let penMode = false;
// Pralnia w bieżącym dniu symulatora (`playDay(..., { laundry: true })`, PR7) — kolejka ulepszeń z pralnią.
let laundryMode = false;
// Ile plonów symulator może jeszcze ugotować (25% zebranych, także z poprzednich dni; nowa symulacja — od zera).
let credit = 0;

// Kolejność ulepszeń symulatora (tak, jak zrobiłaby to rozsądna osoba: najpierw naprawa szklarni i lepsza konewka,
// telewizor, płot i większe pole, potem reszta). Ulepszenie, na które brakuje plonów, symulator na razie pomija
// i kupuje następne; brak Dziupaków — odkłada.
export const PRIORITY = Object.freeze([
  "szklarnia",
  "konewka",
  "dom",
  "plot",
  "pole",
  "pole",
  "ogrod",
  "szklarnia",
  "konewka",
  "pole",
  "sierp",
  "motyka",
  "szklarnia",
  "pole",
  "dom",
  "pole",
  "plot",
  "szklarnia",
  "konewka",
  "szklarnia",
  "dom",
]);

// Kolejka z Zagrodą (Z4): pierwszy poziom zaraz po Kuchni (drugi „dom”), korytko i wiata na końcu.
export const PEN_PRIORITY = Object.freeze([
  ...PRIORITY.slice(0, 15),
  "zagroda",
  ...PRIORITY.slice(15),
  "zagroda",
  "zagroda",
]);
// Kolejka z pralnią (PR7): odnowienie zaraz po Kuchni (w Stolarni jest od listu Wujka — Ranga 2, od 40. dnia), potem
// pralka, suszarka i większa lada; dłuższy sznurek, szyld i reszta pralni na końcu.
export const LAUNDRY_PRIORITY = Object.freeze([
  ...PRIORITY.slice(0, 15),
  "pralnia",
  "pralka",
  ...PRIORITY.slice(15, 16),
  "suszarka",
  "lada",
  ...PRIORITY.slice(16),
  "sznurek",
  "szyld",
  "pralka",
  "pralki",
  "lada",
]);
/** Ile sekund gry dziennie symulator spędza w pralni (PR7; w grze dzień trwa kilka minut). */
export const LAUNDRY_SECONDS = 150;
/** Co ile sekund gry symulator zagląda do koszy w pralni. */
export const LAUNDRY_STEP = 5;

// Kolejność sadzenia w Zagrodzie (Z4): miejsce `index` dostaje `PEN_ORDER[index % 4]` — najpierw jajka i mleko
// (naleśniki), potem serek i boczek. Kaczeńczyk (akwarium-staw) — nie, symulator nie kupuje akwarium.
export const PEN_ORDER = Object.freeze(["kurka", "krowka", "owieczka", "swinka"]);

/** Zaplanowane ulepszenia (z poziomem), których jeszcze nie ma, w kolejności priorytetów. */
export function planned(state) {
  const seen = {};
  const result = [];
  for (const id of laundryMode ? LAUNDRY_PRIORITY : penMode ? PEN_PRIORITY : PRIORITY) {
    seen[id] = (seen[id] || 0) + 1;
    if ((state.levels[id] || 0) >= seen[id]) continue;
    if (result.some((entry) => entry.id === id)) continue;
    if (state.pending.some((entry) => entry.id === id)) continue;
    if (!upgradeAvailable(state, id) || !nextUpgrade(state, id)) continue;
    result.push({ id, level: (state.levels[id] || 0) + 1 });
  }
  return result;
}

/** Wartość plonów w plecaku na targu (do planowania zakupów). */
function bagValue(state) {
  let value = 0;
  for (const [key, count] of Object.entries(state.bag))
    if (key.startsWith("plon:")) value += sellPrice(state, key) * count;
  return value;
}

/** Plony potrzebne do najbliższych ulepszeń (dwóch) i zamówień — tych symulator nie sprzedaje. → { klucz: liczba }. */
function wanted(state) {
  const need = {};
  for (const order of state.town.orders) need[order.item] = (need[order.item] || 0) + order.count;
  for (const { id, level } of planned(state).slice(0, 2)) {
    const cost = costOf(id, level);
    // Plony odkładamy tylko wtedy, gdy po sprzedaży reszty starczy Dziupaków na to ulepszenie od razu (wcześniej
    // sprzedaż daje pieniądze na nasiona).
    if (state.money + bagValue(state) < (cost?.money || 0) + 60) continue;
    for (const [key, count] of Object.entries(cost?.items || {})) need[key] = (need[key] || 0) + count;
    for (const [category, count] of Object.entries(cost?.anyCategory || {})) {
      need[`kategoria:${category}`] = Math.max(need[`kategoria:${category}`] || 0, count);
    }
  }
  return need;
}

// Przegania wszystkie gołębie i dziki (póki się udaje).
function shooAll(state) {
  while (state.pests.pigeons.length) {
    const [pigeon] = state.pests.pigeons;
    if (!shoo(state, { kind: "pigeon", ...pigeon }).ok) break;
  }
  if (state.pests.boars) shoo(state, { kind: "boar" });
}

// Zbiera wszystkie gotowe plony; przy pełnym plecaku sprzedaje nadmiar albo odkłada nasiona i próbuje znowu.
function harvestAll(state, kitchen = false) {
  for (const [areaId, area] of Object.entries(state.areas)) {
    tilesOf(area).forEach((tile, index) => {
      if (!isReady(tile)) return;
      let result = harvest(state, areaId, index);
      if (!result.ok && result.reason === "pelny") {
        sellExtra(state, kitchen);
        result = harvest(state, areaId, index);
      }
      if (!result.ok && result.reason === "pelny" && storeSeeds(state)) harvest(state, areaId, index);
    });
  }
}

/**
 * Plecak pełny samych nasion (wykopane rośliny poza porą roku — nasiona wracają do plecaka): symulator odkłada nasiona
 * do skrzyni w domu, jak gracz (bez tego plecak zapychał się po ok. 170 dniach i symulator przestawał zbierać).
 * → czy coś odłożył.
 */
function storeSeeds(state) {
  const seeds = Object.keys(state.bag).filter((key) => key.startsWith("nasiona:"));
  for (const key of seeds) {
    addTo(state.chest, key, state.bag[key]);
    delete state.bag[key];
  }
  return seeds.length > 0;
}

/**
 * Zagroda (Z4): składniki z Zagrody i kłębki wełny idą do skrzyni w domu, jak u gracza (kuchnia bierze składniki także
 * ze skrzyni). Bez tego zapas na dania z Zagrody (każda jakość to osobne miejsce) zapychał plecak i symulator nie miał
 * gdzie kupić nasion — pole stało puste. → czy coś odłożył.
 */
function storePen(state) {
  const keys = Object.keys(state.bag).filter((key) => isAnimalGoods(key) || key === "welna");
  for (const key of keys) {
    if (!fits(state.chest, chestCapacity(state), key, state.bag[key])) continue;
    addTo(state.chest, key, state.bag[key]);
    delete state.bag[key];
  }
  return keys.length > 0;
}

/**
 * Sprzedaż wszystkiego poza zapasem na ulepszenia i zamówienia; z kuchnią (KU5) — także poza plonami do przepisów,
 * pod które symulator sieje (do dwóch dań zapasu).
 */
function sellExtra(state, kitchen = false) {
  const keep = wanted(state);
  if (kitchen && kitchenOpen(state))
    for (const areaId of ["pole", "ogrod", "szklarnia"])
      for (const [entry, count] of kitchenRecipe(state, areaId) || [])
        keep[`plon:${entry.id}`] = Math.max(keep[`plon:${entry.id}`] || 0, count * 2);
  // Zagroda (Z4): składniki z Zagrody do znanych przepisów zostają (do dwóch dań), reszta idzie do Henia.
  if (penMode)
    for (const entry of knownRecipes(state).filter((recipe) => recipe.zagroda))
      for (const [key, count] of Object.entries(entry.items))
        if (isAnimalGoods(key)) keep[key] = Math.max(keep[key] || 0, count * 2);
  // Rezerwa „dowolnych warzyw” (naprawa szklarni): najtańsze warzywa zostają w plecaku.
  const categoryKeep = {};
  for (const [name, count] of Object.entries(keep)) {
    if (!name.startsWith("kategoria:")) continue;
    let left = count;
    const keys = Object.keys(state.bag)
      .filter((key) => itemInfo(key).kind === "plon" && itemInfo(key).plant?.category === name.slice(10))
      .sort((a, b) => sellPrice(state, a) - sellPrice(state, b));
    for (const key of keys) {
      const take = Math.min(left, state.bag[key]);
      categoryKeep[key] = (categoryKeep[key] || 0) + take;
      left -= take;
    }
  }
  for (const key of Object.keys(state.bag).sort()) {
    if (!key.startsWith("plon:") && !key.startsWith("sadzonka:") && !isDish(key)) continue;
    const base = key.split(":").slice(0, 2).join(":");
    const reserve =
      Math.max(0, (keep[base] || 0) - (countAnyQuality(state.bag, base) - state.bag[key])) + (categoryKeep[key] || 0);
    const extra = state.bag[key] - Math.min(state.bag[key], reserve);
    if (extra <= 0) continue;
    const place =
      key.startsWith("sadzonka:") || sellPrice(state, key, "kwiaciarnia") > sellPrice(state, key, "targ")
        ? "kwiaciarnia"
        : "targ";
    const done = sell(state, key, extra, place);
    if (!done.ok && place === "kwiaciarnia") sell(state, key, extra, "targ");
    if (done.ok && journal && isDish(key)) journal.sales += done.money;
    if (done.ok && journal && isAnimalGoods(key)) journal.penSales += done.money;
    if (done.ok && journal && isDish(key) && itemInfo(key).recipe?.zagroda) journal.penDishes += done.money;
  }
}

// Oddaje wszystkie zamówienia z tablicy, które da się już spełnić (w dzienniku — zarobek z dań).
function deliverOrders(state) {
  for (const order of [...state.town.orders]) {
    const done = deliverOrder(state, order.id);
    if (done.ok && journal && isDish(order.item)) journal.orders += order.reward;
  }
}

/** Mąka i cukier do przepisu (Kozi Sklepik) — gdy brakuje, a zostaje zapas na nasiona. → koszt zakupu. */
function buyStaples(state, entry, times = 1) {
  let cost = 0;
  for (const [key, need] of Object.entries(entry.items)) {
    if (!STAPLES[key]) continue;
    const missing = need * times - haveCount(state, key);
    if (missing <= 0) continue;
    if (state.money - STAPLES[key].price * missing < 200) return null;
    if (!buy(state, "kozy", key, missing).ok) return null;
    cost += STAPLES[key].price * missing;
  }
  return cost;
}

/** Wartość składników z planu gotowania na targu (to, co symulator dostałby, sprzedając je zamiast gotować). */
const planValue = (state, plan) =>
  plan.take.reduce(
    (sum, part) => sum + (STAPLES[part.key]?.price ?? sellPrice(state, part.key, "targ") ?? 0) * part.count,
    0,
  );

/** Czy plan nie bierze plonów odłożonych na ulepszenia i zamówienia (`keep` z `wanted`). */
function keepsReserve(state, plan, keep) {
  const used = {};
  for (const part of plan.take) {
    if (!hasQuality(part.key) || isDish(part.key)) continue;
    const base = part.key.split(":").slice(0, 2).join(":");
    used[base] = (used[base] || 0) + part.count;
  }
  return Object.entries(used).every(([base, count]) => countAnyQuality(state.bag, base) - count >= (keep[base] || 0));
}

/** Jedno gotowanie z dziennikiem (wartość składników, liczba dań). → wynik `cook`. */
function cookLogged(state, id, times = 1) {
  const value = journal ? simulatedValue(state, id, times) : 0;
  const done = cook(state, id, times);
  if (done.ok && journal) {
    journal.ingredients += value;
    journal.cooked += done.count;
    if (recipeById(id)?.zagroda) journal.penCooked += done.count;
  }
  return done;
}

/** Wartość składników `times` dań (plan po kolei na kopiach plecaka i skrzyni). */
function simulatedValue(state, id, times) {
  const pools = { bag: { ...state.bag }, chest: { ...state.chest } };
  let value = 0;
  for (let index = 0; index < times; index += 1) {
    const plan = planCook(state, id, { pools });
    if (!plan.ok) break;
    value += planValue(state, plan);
  }
  return value;
}

/**
 * Kuchnia symulatora (KU5): dania z zamówień na tablicy, potem do `budget` plonów w daniach z największym zyskiem
 * ponad wartość składników (bez plonów odłożonych na ulepszenia i zamówienia). → niewykorzystany budżet.
 */
function cookDishes(state, budget) {
  if (!kitchenOpen(state)) return 0;
  for (const order of state.town.orders) {
    if (!isDish(order.item)) continue;
    const entry = itemInfo(order.item).recipe;
    if (!entry || cookBlock(state, entry.id)) continue;
    const missing = order.count - countAnyQuality(state.bag, order.item);
    if (missing > 0 && buyStaples(state, entry, missing) !== null) cookLogged(state, entry.id, missing);
  }
  let left = budget;
  const keep = wanted(state);
  while (left > 0) {
    let best = null;
    for (const entry of knownRecipes(state)) {
      if (cookBlock(state, entry.id)) continue;
      const plan = planCook(state, entry.id);
      if (!plan.ok || !keepsReserve(state, plan, keep)) continue;
      const crops = plan.take.filter((part) => part.key.startsWith("plon:")).reduce((sum, part) => sum + part.count, 0);
      if (crops > left) continue;
      const gain = sellPrice(state, dishKey(entry.id, plan.quality), "targ") - planValue(state, plan);
      if (gain > 0 && (!best || gain > best.gain)) best = { entry, gain, crops };
    }
    // Przepisy z mąką albo cukrem — gdy brak tylko ich, symulator dokupuje i próbuje jeszcze raz.
    if (!best) {
      const staple = stapleShort(state);
      if (!staple || buyStaples(state, staple) === null) return left;
      continue;
    }
    if (!cookLogged(state, best.entry.id).ok) return left;
    left -= Math.max(1, best.crops);
  }
  return left;
}

/** Przepis (z `filter`), któremu brakuje tylko mąki albo cukru — symulator je dokupi. → przepis albo undefined. */
const stapleShort = (state, filter = () => true) =>
  knownRecipes(state).find(
    (entry) =>
      filter(entry) &&
      !cookBlock(state, entry.id) &&
      Object.keys(entry.items).some((key) => STAPLES[key] && haveCount(state, key) < entry.items[key]) &&
      Object.entries(entry.items).every(([key, need]) => STAPLES[key] || haveCount(state, key) >= need),
  );

/**
 * Dania z Zagrody (Z4): ze składników z Zagrody symulator gotuje, ile się da — za każdym razem danie z największym
 * zyskiem ponad wartość składników (bez plonów odłożonych na ulepszenia i zamówienia; brakującą mąkę i cukier
 * dokupuje). Bez limitu 25% — Zagroda jest po to, żeby gotować.
 */
function cookPen(state) {
  if (!kitchenOpen(state)) return;
  const keep = wanted(state);
  for (let guard = 0; guard < 60; guard += 1) {
    let best = null;
    for (const entry of knownRecipes(state)) {
      if (!entry.zagroda || cookBlock(state, entry.id)) continue;
      const plan = planCook(state, entry.id);
      if (!plan.ok || !keepsReserve(state, plan, keep)) continue;
      const gain = sellPrice(state, dishKey(entry.id, plan.quality), "targ") - planValue(state, plan);
      if (gain > 0 && (!best || gain > best.gain)) best = { entry, gain };
    }
    if (!best) {
      const staple = stapleShort(state, (entry) => entry.zagroda);
      if (!staple || buyStaples(state, staple) === null) return;
      continue;
    }
    if (!cookLogged(state, best.entry.id).ok) return;
  }
}

/** Zagroda (Z4): wolne miejsca dostają roślinki według `PEN_ORDER` (sadzonka z Koziego Sklepiku, zapas 200). */
function plantPen(state) {
  tilesOf(state.areas.zagroda).forEach((tile, index) => {
    if (tile.plant) return;
    const entry = plantById(PEN_ORDER[index % PEN_ORDER.length]);
    const before = state.money;
    if (state.money - entry.seed < 200 || !buy(state, "kozy", seedKey(entry), 1).ok) return;
    if (journal) journal.penSpent += before - state.money;
    sow(state, "zagroda", index, entry.id);
  });
}

/** Jeden przepis dziennie: najtańszy nieznany w otwartych sklepach, gdy zostaje zapas `RECIPE_RESERVE`. */
function learnRecipes(state) {
  if (!kitchenOpen(state)) return;
  const shops = [...new Set(RECIPES.map((entry) => entry.from.shop).filter(Boolean))];
  const offers = shops
    .flatMap((shop) => recipeOffers(state, shop).map((offer) => ({ ...offer, shop })))
    .filter((offer) => !offer.known && !needsOven(state, recipeById(offer.id)))
    // Tylko przepisy z samych plonów (i mąki, cukru) — symulator nie chodzi do kopalni i nie zbiera ziół.
    .filter((offer) => Object.keys(recipeById(offer.id).items).every((key) => key.startsWith("plon:") || STAPLES[key]))
    .sort((a, b) => a.price - b.price);
  const offer = offers[0];
  if (offer && state.money - offer.price >= RECIPE_RESERVE) {
    const done = buyRecipe(state, offer.shop, offer.id);
    if (done.ok && journal) journal.recipes += done.price;
  }
}

// Kupuje ulepszenia z planu po kolei, zostawiając co najmniej 60 Dziupaków na nasiona.
function buyUpgrades(state) {
  for (const { id } of planned(state)) {
    const check = canPay(state, nextUpgrade(state, id).cost);
    // Brak Dziupaków — odkładamy na to ulepszenie; brak plonów — próbujemy następne.
    if (check.missing.includes("dziupaki")) return;
    if (!check.ok) continue;
    // Zapas na nasiona: po zakupie zostaje co najmniej 60 Dziupaków.
    if (state.money - nextUpgrade(state, id).cost.money < 60) return;
    const before = state.money;
    if (!orderUpgrade(state, id).ok || !journal) continue;
    if (id === "zagroda") journal.penSpent += before - state.money;
    if (LAUNDRY_UPGRADES.has(id)) journal.laundrySpent += before - state.money;
  }
}

// Ulepszenia pralni (PR7) — do dziennika symulatora (Dziupaki wydane na pralnię).
const LAUNDRY_UPGRADES = new Set(["pralnia", "pralka", "pralki", "suszarka", "lada", "szyld", "sznurek"]);

/**
 * Pralnia w symulatorze (PR7): przez `LAUNDRY_SECONDS` sekund gry co `LAUNDRY_STEP` s robi kolejny krok każdego kosza
 * (jak przycisk „Dalej”) — sortowanie (co trzeci kosz z jednym błędem, z ziarnem dnia), pranie, suszenie (suszarka,
 * gdy wolna, inaczej sznurek; w deszcz ze sznurka do suszarki), prasowanie, cerowanie, łapanie skarpetki i wydanie.
 * Co zostanie w maszynach, kończy noc (`laundryNight`).
 */
function doLaundry(state) {
  if (!laundryOpen(state)) return;
  const rng = createRng(`bot:${state.seed}:${state.day}:pralnia`);
  for (let time = 0; time < LAUNDRY_SECONDS; time += LAUNDRY_STEP) {
    for (const basket of [...laundryOf(state).baskets]) {
      const step = nextStep(state, basket);
      if (step === "sort") sortBasket(state, basket.id, rng.chance(1 / 3) ? 1 : 0);
      else if (step === "wash") washBasket(state, basket.id);
      else if (step === "hang") hangBasket(state, basket.id, dryerFree(state) ? "suszarka" : "sznurek");
      else if (step === "move") hangBasket(state, basket.id, "suszarka");
      else if (step === "iron") ironBasket(state, basket.id);
      else if (step === "mend") mendBasket(state, basket.id);
      else if (step === "sock") catchSock(state);
      else if (step === "deliver") {
        const result = deliverBasket(state, basket.id);
        if (result.ok && journal) {
          journal.laundry += result.pay;
          journal.baskets += 1;
          if (result.stars === 3) journal.gold += 1;
        }
      }
    }
    laundryTick(state, LAUNDRY_STEP);
  }
}

// Rzeczy z runa Lasu za farmą (wszystkie pory roku) — sprzedaż u Flory (L6c).
const FORAGE_KEYS = new Set(Object.values(FORAGE).flatMap((season) => Object.keys(season)));

/**
 * Las za farmą w symulatorze (L6c): przegania wszystkie chochliki (strażnicy stosu też), huka w stos maili, aż polana
 * wróci, zbiera całe runo (pełny plecak — robi miejsce i próbuje dalej), karmi dziki (żołędzie z plecaka i skrzyni),
 * zbiera trufle, zawiesza latarenkę i sprawdza krzaki, aż znajdzie zabłąkaną kózkę. Na koniec sprzedaje runo i trufle.
 */
function doForest(state) {
  if (!forestOpen(state)) return;
  const las = state.las;
  for (let guard = 0; guard < 40 && las.imps.length; guard += 1) shooImp(state, las.imps[0].id);
  for (let guard = 0; guard < 5 && las.pile && !pileGuards(state).length; guard += 1) hitPile(state);
  for (const spot of [...las.spots]) {
    let result = pickSpot(state, spot.glade, spot.slot);
    // Pełny plecak: najpierw sprzedaje runo, potem nadmiar plonów, na końcu odkłada nasiona do skrzyni (jak gracz).
    for (const free of [sellForest, (value) => sellExtra(value, true), storeSeeds]) {
      if (result.ok || result.reason !== "pelny") break;
      free(state);
      result = pickSpot(state, spot.glade, spot.slot);
    }
    if (result.ok && journal) journal.foraged += 1;
  }
  storeAcorns(state);
  feedBoars(state);
  // Trufle z Lasu Sówka od razu sprzedaje na targu (trufle po przepędzeniu dzików na farmie liczą się do farmy).
  while (las.truffles && pickTruffle(state).ok) {
    const done = sell(state, BOAR_FEED.truffle, 1, "targ");
    if (!done.ok || !journal) continue;
    journal.forest += done.money;
    journal.truffles += done.money;
    journal.truffleCount += 1;
  }
  hangLantern(state);
  const lost = las.lostGoat;
  if (lost && lost.day === state.day)
    for (let bush = 0; bush < (GLADES.find((glade) => glade.id === lost.glade)?.bushes || 0); bush += 1)
      if (searchBush(state, lost.glade, bush).found) break;
  sellForest(state);
}

// Żołędzie na karmienie dzików idą do skrzyni w domu (jak u gracza — zapas na zimę i wiosnę).
function storeAcorns(state) {
  const acorns = state.bag[BOAR_FEED.key] || 0;
  if (!acorns || !fits(state.chest, chestCapacity(state), BOAR_FEED.key, acorns)) return;
  addTo(state.chest, BOAR_FEED.key, acorns);
  delete state.bag[BOAR_FEED.key];
}

// Sprzedaż runa u Flory (bez żołędzi — te są na karmienie dzików); w dzienniku — przychód z Lasu.
function sellForest(state) {
  for (const key of Object.keys(state.bag).sort()) {
    if (!FORAGE_KEYS.has(key) || key === BOAR_FEED.key) continue;
    const done = sell(state, key, state.bag[key], "kwiaciarnia");
    if (done.ok && journal) journal.forest += done.money;
  }
}

/** Najlepsze nasiona dla miejsca: najpierw potrzebne do ulepszeń i zamówień, potem najbardziej opłacalne. */
function seedChoice(state, areaId, need) {
  const season = seasonOf(state.day);
  const left = SEASON_DAYS - calendarOf(state.day).seasonDay + 1;
  const offers = shopOffers(state, "kozy").filter((offer) => offer.plant);
  const options = offers
    .map((offer) => plantById(offer.plant))
    .filter((entry) => AREAS[areaId].accepts.includes(entry.place))
    .filter(
      (entry) =>
        !AREAS[areaId].seasonal || (inSeason(entry, season) && (entry.days <= left || entry.seasons.length > 1)),
    );
  const needed = options.filter(
    (entry) =>
      (need[`plon:${entry.id}`] || 0) > countAnyQuality(state.bag, `plon:${entry.id}`) ||
      (need[`kategoria:${entry.category}`] || 0) > countCategory(state, entry.category),
  );
  const pool = needed.length ? needed : options;
  return pool.sort((a, b) => profitPerDay(b) - profitPerDay(a))[0] || null;
}

/** Wykopanie roślin śpiących poza swoją porą roku (nasiona wracają do plecaka — może trafią do szklarni). */
function uprootSleeping(state) {
  for (const areaId of ["pole", "ogrod"]) {
    tilesOf(state.areas[areaId]).forEach((tile, index) => {
      if (isSleeping(state, areaId, tile)) uproot(state, areaId, index);
    });
  }
}

/**
 * Mrozy (Analiza 14, M1): przed pierwszą mroźną nocą symulator wykopuje każdą zagrożoną roślinę (dojrzałe zebrał już
 * rano) — przy pełnym plecaku najpierw odkłada nasiona do skrzyni, a gdy to nie wystarczy — sprzedaje plony, jak gracz.
 * Kapturków nie używa (zysk ten sam).
 */
function saveFromFrost(state, cozy) {
  for (const { areaId, index } of frostTonight(state, { cozy })) {
    let result = uproot(state, areaId, index);
    if (!result.ok && result.reason === "pelny" && storeSeeds(state)) result = uproot(state, areaId, index);
    // Plecak pełen plonów (np. kozie odmiany — każda zajmuje osobne miejsce): sprzedaż i jeszcze raz.
    if (!result.ok && result.reason === "pelny" && sellAll(state).ok) result = uproot(state, areaId, index);
  }
}

/** Przepis, który symulator „chce” gotować (KU5): tylko z plonów (i mąki, cukru), bez piekarnika, wszystkie plony do
 * posiania w tym miejscu dziś; najlepszy zysk ponad cenę plonów na dzień rośnięcia. → [[roślina, liczba]…] albo null. */
function kitchenRecipe(state, areaId) {
  const season = seasonOf(state.day);
  const left = SEASON_DAYS - calendarOf(state.day).seasonDay + 1;
  const offered = new Set(
    shopOffers(state, "kozy")
      .filter((offer) => offer.plant)
      .map((offer) => offer.plant),
  );
  const plantable = (entry) =>
    entry &&
    offered.has(entry.id) &&
    AREAS[areaId].accepts.includes(entry.place) &&
    // Pod przepis tylko to, co dojrzeje przed końcem pory roku (bez wykopywania i stosu nasion w plecaku).
    (!AREAS[areaId].seasonal || (inSeason(entry, season) && entry.days <= left));
  let best = null;
  for (const recipe of knownRecipes(state)) {
    if (needsOven(state, recipe)) continue;
    const crops = Object.entries(recipe.items).filter(([key]) => !STAPLES[key]);
    if (!crops.length || !crops.every(([key]) => key.startsWith("plon:"))) continue;
    const plants = crops.map(([key, count]) => [plantById(key.slice(5)), count]);
    if (!plants.every(([entry]) => plantable(entry))) continue;
    const cost = plants.reduce((sum, [entry, count]) => sum + entry.sell * count, 0);
    const growDays = plants.reduce((sum, [entry, count]) => sum + (entry.days * count) / entry.yield, 0);
    const score = (recipe.price - cost) / Math.max(1, growDays);
    if (!best || score > best.score) best = { plants, score };
  }
  return best?.plants || null;
}

/** Ile kafelków z rośliną `id` rośnie teraz na farmie. */
function growing(state, id) {
  let count = 0;
  for (const area of Object.values(state.areas)) for (const tile of tilesOf(area)) if (tile.plant === id) count += 1;
  return count;
}

/** Nasiona do kuchni (KU5): plon przepisu `kitchenRecipe`, którego jest najmniej względem potrzeby. */
function kitchenSeed(state, areaId) {
  const plants = kitchenRecipe(state, areaId);
  if (!plants) return null;
  return plants
    .map(([entry, count]) => ({
      entry,
      ratio: (countAnyQuality(state.bag, `plon:${entry.id}`) + growing(state, entry.id) * entry.yield) / count,
    }))
    .sort((a, b) => a.ratio - b.ratio)[0].entry;
}

// Przekopuje i obsiewa wolne grządki pola, ogrodu i szklarni: najpierw nasiona z plecaka, potem kupione w Kozach
// według potrzeb (z kuchnią — co czwarta pod przepis).
function plantAll(state, { kitchen = false } = {}) {
  uprootSleeping(state);
  const need = wanted(state);
  // Z kuchnią (KU5): co czwarty sadzony kafelek — plony do przepisu (gracz, który gotuje, sieje pod przepisy).
  let sown = 0;
  for (const areaId of ["pole", "ogrod", "szklarnia"]) {
    const area = state.areas[areaId];
    tilesOf(area).forEach((tile, index) => {
      if (AREAS[areaId].hoe && ["trawa", "kamien", "pien"].includes(tile.t) && !tile.obj) {
        hoe(state, areaId, index);
        if (tile.t !== "grzadka") hoe(state, areaId, index);
      }
      if (tile.plant || tile.obj || !["grzadka", "stol"].includes(tile.t)) return;
      // Nasiona z plecaka (prezenty, listy) — najpierw.
      const own = Object.keys(state.bag)
        .filter((key) => key.startsWith("nasiona:"))
        .map((key) => plantById(key.slice(8)))
        .find(
          (entry) =>
            entry &&
            AREAS[areaId].accepts.includes(entry.place) &&
            // W szklarni z własnych nasion tylko rośliny szklarniowe (wykopane letnie warzywa zajęłyby ją na zawsze).
            (areaId !== "szklarnia" || entry.place === "szklarnia") &&
            (!AREAS[areaId].seasonal || inSeason(entry, seasonOf(state.day))),
        );
      const forKitchen = !own && kitchen && kitchenOpen(state) && sown % 4 === 0 ? kitchenSeed(state, areaId) : null;
      let entry = own || forKitchen || seedChoice(state, areaId, need);
      if (!entry) return;
      if (!own && !buy(state, "kozy", seedKey(entry), 1).ok) return;
      const result = sow(state, areaId, index, entry.id);
      if (result.ok) sown += 1;
      if (result.ok) need[`plon:${entry.id}`] = Math.max(0, (need[`plon:${entry.id}`] || 0) - entry.yield);
      entry = null;
    });
  }
}

// Podlewa wszystkie rosnące rośliny (pusta konewka — napełnienie i jeszcze raz).
function waterAll(state) {
  for (const [areaId, area] of Object.entries(state.areas)) {
    tilesOf(area).forEach((tile, index) => {
      if (!tile.plant || isReady(tile)) return;
      let result = water(state, areaId, index);
      if (!result.ok && result.reason === "pusta-konewka") {
        refill(state);
        result = water(state, areaId, index);
      }
    });
  }
  refill(state);
}

/**
 * Jeden dzień symulatora (`kitchen` — z kuchnią, KU5; `pen` — z Zagrodą i kuchnią, Z4; `laundry` — z pralnią
 * i kuchnią, PR7; `forest` — z Lasem za farmą i kuchnią, L6c). → { state, events } po nocy.
 */
export function playDay(input, { cozy = false, kitchen = false, pen = false, laundry = false, forest = false } = {}) {
  const state = structuredClone(input);
  penMode = pen;
  laundryMode = laundry;
  const cooking = kitchen || pen || laundry || forest;
  shooAll(state);
  const harvested = state.stats.harvested || 0;
  const penHarvested = state.stats.zagroda || 0;
  harvestAll(state, cooking);
  if (pen) cookPen(state);
  if (cooking) {
    // Do limitu 25% liczą się tylko plony z pola, ogrodu i szklarni (składniki z Zagrody gotuje `cookPen`).
    const crops = (state.stats.harvested || 0) - harvested - ((state.stats.zagroda || 0) - penHarvested);
    credit = Math.min(KITCHEN_CREDIT_MAX, credit + crops * KITCHEN_SHARE);
    credit = cookDishes(state, credit);
  }
  deliverOrders(state);
  if (laundry) doLaundry(state);
  if (forest) doForest(state);
  sellExtra(state, cooking);
  buyUpgrades(state);
  if (cooking) learnRecipes(state);
  if (pen) {
    storePen(state);
    plantPen(state);
    petAll(state);
  }
  plantAll(state, { kitchen: cooking });
  waterAll(state);
  saveFromFrost(state, cozy);
  if (bagFree(state) <= 0) sellAll(state);
  if (bagFree(state) <= 0) storeSeeds(state);
  return advanceDay(state, { cozy });
}

/**
 * Symulacja `days` dni od stanu `state`. → { state, milestones: { konewka, tv, szklarnia, poleMax, … — dzień },
 * minMoney, stuckDays, days: [{ day, earned, level, kitchen: { sales, orders, ingredients, recipes, cooked,
 * penSales, penDishes, penCooked, penSpent, laundry, baskets, gold, laundrySpent, forest, truffles, truffleCount,
 * foraged, moths } }] } (`level` — poziom Zagrody po dniu). `kitchen` (KU5) — symulator gotuje; `pen` (Z4) — buduje
 * Zagrodę i gotuje z niej; `laundry` (PR7) — odnawia pralnię i wydaje kosze; `forest` (L6c) — chodzi do Lasu za farmą;
 * `days[]` to dziennik dzień po dniu (zarobek farmy i kuchni; z Zagrody: sprzedane składniki na surowo, sprzedane dania
 * z Zagrody, ugotowane dania z Zagrody, Dziupaki wydane na Zagrodę i sadzonki; z pralni: zapłata za kosze, wydane
 * kosze, kosze na ★★★, Dziupaki wydane na ulepszenia pralni; z Lasu: sprzedane runo i trufle, same trufle — Dziupaki
 * i sztuki, zebrane runo, Dziupaki za nowe ćmy w Albumie ciem).
 */
export function simulate(
  state,
  days,
  { cozy = false, kitchen = false, pen = false, laundry = false, forest = false } = {},
) {
  let current = state;
  const log = [];
  credit = 0;
  const milestones = {};
  const marks = {
    konewka: (value) => value.levels.konewka >= 1,
    tv: (value) => value.levels.dom >= 1,
    szklarnia: (value) => value.levels.szklarnia >= 1,
    pole24: (value) => value.levels.pole >= 1,
    poleMax: (value) => value.levels.pole >= 5,
    plot: (value) => value.levels.plot >= 1,
    zagroda: (value) => value.levels.zagroda >= 1,
    pralnia: (value) => value.levels.pralnia >= 1,
  };
  let stuckDays = 0;
  let minMoney = Infinity;
  for (let index = 0; index < days; index += 1) {
    const earned = current.stats.earned || 0;
    journal = {
      sales: 0,
      orders: 0,
      ingredients: 0,
      recipes: 0,
      cooked: 0,
      penSales: 0,
      penDishes: 0,
      penCooked: 0,
      penSpent: 0,
      laundry: 0,
      baskets: 0,
      gold: 0,
      laundrySpent: 0,
      forest: 0,
      truffles: 0,
      truffleCount: 0,
      foraged: 0,
      moths: 0,
    };
    const day = journal;
    try {
      current = playDay(current, { cozy, kitchen, pen, laundry, forest }).state;
    } finally {
      journal = null;
    }
    // Las (L6c): Dziupaki za nowe ćmy w Albumie ciem przychodzą rano (karta „Poranek”).
    for (const event of current.report.events) if (event.type === "moths") day.moths += event.money || 0;
    log.push({
      day: current.day - 1,
      earned: (current.stats.earned || 0) - earned,
      kitchen: day,
      level: current.levels.zagroda || 0,
    });
    minMoney = Math.min(minMoney, current.money);
    if (current.report.events.some((event) => event.type === "gift")) stuckDays += 1;
    for (const [name, test] of Object.entries(marks))
      if (milestones[name] === undefined && test(current)) milestones[name] = current.day;
  }
  return { state: current, milestones, minMoney, stuckDays, days: log };
}
