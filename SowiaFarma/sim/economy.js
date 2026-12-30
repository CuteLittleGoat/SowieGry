// Sowia Farma — ekonomia w Dziupakach (Analiza 8, rozdz. 8.4, 11, 13, 14): ceny z wahaniem dnia i hitem dnia w porcie,
// sprzedaż na targu, w kwiaciarni i przez skrzynkę sprzedaży, zakupy w sklepach, zamawianie ulepszeń (gotowe rano),
// zamówienia z tablicy i Ranga Miasteczka, odblokowanie nasion (sprzedaż, ranga, szklarnia) i Przytulność domu.
// Czyste funkcje na stanie (zmieniają przekazany `state`), losowanie tylko z ziarnem dnia.
import { createRng } from "../../shared/engine/rng.js";
import {
  COZY_THRESHOLDS,
  FESTIVALS,
  FESTIVAL_DAY,
  ORDERS_ON_BOARD,
  PRICES,
  RANK_HEARTS,
  calendarOf,
  seasonOf,
} from "../config.js";
import { CUSTOMERS, FESTIVAL_TASKS, SHOPS } from "../data/npcs.js";
import {
  DECOR,
  DECOR_BUTIK,
  DECOR_PLACES,
  DECOR_REWARDS,
  DECOR_SLOTS,
  FERTILIZERS,
  MINE_ITEMS,
  SCARECROWS,
  SPECIALS,
  SPRINKLERS,
  TOOLS,
  isAnimalGoods,
  isCrop,
  decorSource,
  isDish,
  isMineItem,
  itemInfo,
  qualityMultiplier,
} from "../data/items.js";
import { COVER } from "../data/frost.js";
import { THREAD } from "../data/laundry.js";
import { MINE_OPEN } from "../data/mine.js";
import { farmBoosts } from "../data/tree.js";
import { DISH_ORDER, KITCHEN_DOM_LEVEL, RECIPES, STAPLES, dishKey } from "../data/recipes.js";
import { PLANTS, inSeason, isAnimal, plantById, seedKey } from "../data/plants.js";
import { UPGRADES, costOf, maxLevel } from "../data/upgrades.js";
import { tilesOf } from "./areas.js";
import { addTo, canAdd, countAnyQuality, countOf, deliver, takeAnyQuality, takeFrom } from "./bag.js";
import { todayBoosts } from "./cures.js";
import { questProgress, questReady } from "./expansion.js";
import { coversInShop } from "./frost.js";
import { discounted, festivalPetals, orderPetals, sellBonus, shopDiscount } from "./friends.js";

// ---------- Ranga Miasteczka ----------

/** Ranga Miasteczka 0–5 z liczby serduszek. */
export function rankOf(hearts) {
  let rank = 0;
  RANK_HEARTS.forEach((need, index) => {
    if (hearts >= need) rank = index;
  });
  return rank;
}
// Ranga Miasteczka gracza (z serduszek miasteczka).
export const rank = (state) => rankOf(state.town.hearts);

/** Ile serduszek do następnej rangi (null — ranga najwyższa). */
export function heartsToNext(state) {
  const next = RANK_HEARTS[rank(state) + 1];
  return next === undefined ? null : next - state.town.hearts;
}

// ---------- Odblokowania ----------

/** Czy warunek odblokowania rośliny jest spełniony. */
export function unlockMet(state, entry) {
  const unlock = entry.unlock;
  if (unlock.start) return true;
  if (unlock.sold) return (state.stats.soldTotal || 0) >= unlock.sold;
  if (unlock.rank) return rank(state) >= unlock.rank;
  if (unlock.greenhouse) return (state.levels.szklarnia || 0) >= unlock.greenhouse;
  if (unlock.palm) return Boolean(state.levels.palmiarnia);
  if (unlock.pond) return Boolean(state.levels.akwarium);
  // Roślinki-zwierzątka (etap 4, Z1): gdy stoi Zagroda; Kaczeńczyk (akwarium-staw) — gdy stoi też akwarium.
  if (unlock.pen) return (state.levels.zagroda || 0) >= 1 && (entry.place !== "staw" || Boolean(state.levels.akwarium));
  return false;
}

/** Dopisuje nowo odblokowane rośliny do `town.unlocked` (nigdy nie zabiera). → lista nowych identyfikatorów. */
export function refreshUnlocks(state) {
  const known = new Set(state.town.unlocked);
  const fresh = [];
  for (const entry of PLANTS) {
    if (!known.has(entry.id) && unlockMet(state, entry)) {
      known.add(entry.id);
      fresh.push(entry.id);
    }
  }
  state.town.unlocked = [...known];
  return fresh;
}

// Czy nasiona rośliny `id` są już odblokowane w sklepach.
export const isUnlocked = (state, id) => state.town.unlocked.includes(id);

// ---------- Ceny ----------

/** Wahanie ceny plonu w dniu (±10%), z ziarnem dnia. */
export function dailyFactor(seed, day, plantId) {
  const rng = createRng(`farma:${seed}:${day}:cena:${plantId}`);
  return 1 - PRICES.swing + rng.next() * PRICES.swing * 2;
}

/** Hit dnia w porcie: losowy odblokowany plon pola, ogrodu albo szklarni (+50%; bez składników z Zagrody). */
export function pickHit(state) {
  const options = state.town.unlocked.filter((id) => {
    const entry = plantById(id);
    if (!entry || entry.place === "dom" || isAnimal(entry)) return false;
    if (entry.place === "pole" || entry.place === "ogrod") return inSeason(entry, seasonOf(state.day));
    return true;
  });
  if (!options.length) return null;
  const rng = createRng(`farma:${state.seed}:${state.day}:hit`);
  return rng.pick(options.sort());
}

/**
 * Cena jednej sztuki `key` w miejscu sprzedaży: `targ` (hit dnia, wahanie, tęcza), `kwiaciarnia` (kwiaty i sadzonki
 * +20%), `skrzynka` (sprzedaż z farmy, bez hitu dnia). 0 — tu tego nie kupią.
 */
export function sellPrice(state, key, place = "targ") {
  const info = itemInfo(key);
  if (SPECIALS[info.kind]) return place === "targ" ? SPECIALS[info.kind].sell : 0;
  // Łupy z kopalni: kryształy i grzyby kupuje Flora w Kwiaciarni (bez wahań cen), rud nie kupuje nikt (Kuźnia).
  if (info.mine) return MINE_ITEMS[key].sell && place === MINE_ITEMS[key].place ? MINE_ITEMS[key].sell : 0;
  // Kuchnia (etap 4, KU1): dania kupuje Henio na targu i skrzynka sprzedaży — stała cena z katalogu × jakość (bez hitu
  // dnia, wahań i tęczy), premia przyjaciela i „Uczciwa skrzynka” działają; mąki i cukru nie kupuje nikt.
  if (info.kind === "danie") {
    if (!info.recipe || (place !== "targ" && place !== "skrzynka")) return 0;
    let price = info.recipe.price * qualityMultiplier(info.quality);
    const bonus = sellBonus(state, place);
    if (bonus) price *= 1 + bonus.percent / 100;
    if (place === "skrzynka") price *= 1 + farmBoosts(state).box;
    return Math.max(1, Math.round(price));
  }
  if (info.kind === "kuchnia") return 0;
  const entry = info.plant;
  if (!entry) return 0;
  if (info.kind === "nasiona") return 0;
  // Zagroda (etap 4, Z1 — Analiza 11, rozdz. 4.4): składniki kupuje tanio Henio na targu i skrzynka sprzedaży — stała
  // cena z katalogu × jakość (bez hitu dnia, wahań i tęczy), premia przyjaciela i „Uczciwa skrzynka” działają.
  if (isAnimal(entry)) {
    if (place !== "targ" && place !== "skrzynka") return 0;
    let price = entry.sell * qualityMultiplier(info.quality);
    const bonus = sellBonus(state, place);
    if (bonus) price *= 1 + bonus.percent / 100;
    if (place === "skrzynka") price *= 1 + farmBoosts(state).box;
    return Math.max(1, Math.round(price));
  }
  const flower = entry.category === "kwiat" || (entry.place === "dom" && entry.product === "kwiat");
  if (info.kind === "sadzonka" && place !== "kwiaciarnia") return 0;
  if (place === "kwiaciarnia" && !flower && info.kind !== "sadzonka") return 0;
  let price = entry.sell * qualityMultiplier(info.quality) * dailyFactor(state.seed, state.day, entry.id);
  if (place === "targ" && state.market?.hit === entry.id) price *= PRICES.hit;
  if (place === "targ" && state.weather.today === "tecza") price *= PRICES.rainbow;
  if (place === "kwiaciarnia") price *= PRICES.florist;
  // Etap 3 (P4a): przyjaciel płaci więcej za plony (Henio w porcie — +5% po liście za 4 kwiatki).
  const bonus = sellBonus(state, place);
  if (bonus) price *= 1 + bonus.percent / 100;
  // Sowie Drzewko (P7): „Uczciwa skrzynka” z Gałązki Farmy — skrzynka sprzedaży płaci o 3% więcej.
  if (place === "skrzynka") price *= 1 + farmBoosts(state).box;
  // Przychodnia „Anty-Bul”: wypolerowany dziób (zabieg dnia) — targ i Kwiaciarnia płacą dziś o 5% więcej za plony.
  if (place === "targ" || place === "kwiaciarnia") price *= 1 + todayBoosts(state).sell;
  return Math.max(1, Math.round(price));
}

// ---------- Sprzedaż ----------

// Zapis sprzedaży: Dziupaki, zarobek w statystykach, licznik sprzedanych sztuk rośliny (do odblokowań).
function noteSold(state, key, count, money) {
  const info = itemInfo(key);
  state.money += money;
  state.stats.earned += money;
  if (info.plant) {
    state.town.sold[info.id] = (state.town.sold[info.id] || 0) + count;
    state.stats.soldTotal = (state.stats.soldTotal || 0) + count;
  }
}

/** Sprzedaż `count` sztuk `key` na targu albo w kwiaciarni. → { ok, money, unlocked } albo { ok: false, reason }. */
export function sell(state, key, count = 1, place = "targ") {
  const amount = Math.min(count, countOf(state.bag, key));
  if (amount <= 0) return { ok: false, reason: "brak-przedmiotu" };
  const price = sellPrice(state, key, place);
  if (!price) return { ok: false, reason: "nie-na-sprzedaz" };
  takeFrom(state.bag, key, amount);
  noteSold(state, key, amount, price * amount);
  return { ok: true, money: price * amount, count: amount, unlocked: refreshUnlocks(state) };
}

/** „Sprzedaj wszystkie plony” (operacja zbiorcza, rozdz. 12) — wszystkie plony z plecaka, które tu kupują. */
export function sellAll(state, place = "targ") {
  let money = 0;
  let count = 0;
  for (const key of Object.keys(state.bag).sort()) {
    // Na targu — tylko plony (piórka i trufle zostają: płaci się nimi za ulepszenia); w kwiaciarni — kwiaty i sadzonki.
    // Łupy z kopalni tylko pojedynczo (kryształy przydają się w Kuźni), składniki z Zagrody też (zostają na gotowanie).
    const sellable =
      place === "kwiaciarnia"
        ? sellPrice(state, key, place) > 0 && !isMineItem(key)
        : isCrop(key) && !isAnimalGoods(key);
    if (!sellable) continue;
    const result = sell(state, key, state.bag[key], place);
    if (result.ok) {
      money += result.money;
      count += result.count;
    }
  }
  return {
    ok: count > 0,
    money,
    count,
    unlocked: refreshUnlocks(state),
    reason: count ? undefined : "brak-przedmiotu",
  };
}

/** Odłożenie do skrzynki sprzedaży na farmie (ulepszenie) — Dziupaki rano, bez hitu dnia. */
export function shipToBox(state, key, count = 1) {
  if (!state.levels.skrzynka) return { ok: false, reason: "brak-skrzynki" };
  if (!sellPrice(state, key, "skrzynka")) return { ok: false, reason: "nie-na-sprzedaz" };
  const amount = Math.min(count, countOf(state.bag, key));
  if (amount <= 0) return { ok: false, reason: "brak-przedmiotu" };
  takeFrom(state.bag, key, amount);
  addTo(state.box, key, amount);
  return { ok: true, count: amount };
}

/** Plony z plecaka, które przyjmie skrzynka sprzedaży (klucze `plon:…` z ceną w skrzynce), po kolei. */
export function boxCrops(state) {
  return Object.keys(state.bag)
    .filter((key) => key.startsWith("plon:") && sellPrice(state, key, "skrzynka") > 0)
    .sort();
}

/**
 * „Sprzedaj wszystkie plony” w oknie skrzynki sprzedaży — wszystkie plony z `boxCrops` poza składnikami z Zagrody
 * (te tylko pojedynczo — zostają na gotowanie). → { ok, count, pieces }.
 */
export function shipAllToBox(state) {
  let count = 0;
  let pieces = 0;
  for (const key of boxCrops(state)) {
    if (isAnimalGoods(key)) continue;
    const result = shipToBox(state, key, state.bag[key]);
    if (!result.ok) continue;
    count += 1;
    pieces += result.count;
  }
  return { ok: count > 0, count, pieces, reason: count ? undefined : "brak-przedmiotu" };
}

/**
 * Wyjęcie stosu ze skrzynki sprzedaży z powrotem do plecaka (do rana można się rozmyślić — uwaga użytkownika
 * z 2026-12-06 o przypadkowej sprzedaży). → { ok, key, count } albo „brak-przedmiotu” / „pelny”.
 */
export function takeFromBox(state, key) {
  const amount = countOf(state.box, key);
  if (amount <= 0) return { ok: false, reason: "brak-przedmiotu" };
  if (!canAdd(state, key, amount)) return { ok: false, reason: "pelny" };
  takeFrom(state.box, key, amount);
  addTo(state.bag, key, amount);
  return { ok: true, key, count: amount };
}

/** Ile Dziupaków da rano skrzynka sprzedaży (ceny dzisiejszego dnia — jak `payBox`). */
export function boxValue(state) {
  let money = 0;
  for (const [key, count] of Object.entries(state.box)) money += sellPrice(state, key, "skrzynka") * count;
  return money;
}

/** Noc: skrzynka sprzedaży → Dziupaki (cena dnia, który się kończy). → zarobione Dziupaki. */
export function payBox(state) {
  let money = 0;
  for (const [key, count] of Object.entries(state.box)) {
    const price = sellPrice(state, key, "skrzynka");
    noteSold(state, key, count, price * count);
    money += price * count;
  }
  state.box = {};
  return money;
}

// ---------- Płacenie ----------

/** Czy stać nas na koszt { money, items, anyCategory }. → { ok, missing: [opis…] }. */
export function canPay(state, cost) {
  const missing = [];
  if (state.money < (cost.money || 0)) missing.push("dziupaki");
  for (const [key, count] of Object.entries(cost.items || {})) {
    if (countAnyQuality(state.bag, key) < count) missing.push(key);
  }
  for (const [category, count] of Object.entries(cost.anyCategory || {})) {
    if (countCategory(state, category) < count) missing.push(`kategoria:${category}`);
  }
  return { ok: missing.length === 0, missing };
}

/** Plony danej kategorii w plecaku (np. „15 dowolnych warzyw” na naprawę szklarni). */
export function countCategory(state, category) {
  let total = 0;
  for (const [key, count] of Object.entries(state.bag)) {
    const info = itemInfo(key);
    if (info.kind === "plon" && info.plant?.category === category) total += count;
  }
  return total;
}

// Pobiera koszt: Dziupaki, rzeczy dowolnej jakości i plony kategorii (najpierw najsłabszej jakości).
function pay(state, cost) {
  state.money -= cost.money || 0;
  state.stats.spent += cost.money || 0;
  for (const [key, count] of Object.entries(cost.items || {})) takeAnyQuality(state.bag, key, count);
  for (const [category, count] of Object.entries(cost.anyCategory || {})) {
    let left = count;
    const keys = Object.keys(state.bag)
      .filter((key) => itemInfo(key).kind === "plon" && itemInfo(key).plant?.category === category)
      .sort((a, b) => itemInfo(a).quality - itemInfo(b).quality || a.localeCompare(b));
    for (const key of keys) {
      const take = Math.min(left, state.bag[key]);
      takeFrom(state.bag, key, take);
      left -= take;
      if (!left) break;
    }
  }
}

// ---------- Ulepszenia ----------

// Obecny poziom ulepszenia.
const levelOf = (state, id) => state.levels[id] || 0;
/** Poziom ulepszenia zamówiony na jutro albo null. */
export const pendingLevel = (state, id) => state.pending.find((entry) => entry.id === id)?.level ?? null;

/**
 * Czy kopalnia jest otwarta: list Wujka (dzień 29) albo Ranga 2 — co pierwsze (Analiza 9, rozdz. 3.1). Razem z nią
 * otwiera się Kuźnia Kozy Bogny i gablota w Stolarni (etap K6). sim/mine.js eksportuje tę samą funkcję dalej.
 */
export function mineOpen(state) {
  return Boolean(state.adventure?.mine?.unlocked) || state.day >= MINE_OPEN.day || rank(state) >= MINE_OPEN.rank;
}

/**
 * Czy ulepszenie spełnia warunki (sklep otwarty, wymagane poziomy; `mine` — kopalnia otwarta; `hidden` — jeszcze nie
 * w grze, np. Zagroda w etapie Z1; `letter` — dopiero po liście o tym identyfikatorze, np. odnowienie pralni — PR3;
 * `rank` — dopiero od tej Rangi Miasteczka, np. maszyna do szycia — PR5).
 */
export function upgradeAvailable(state, id) {
  const upgrade = UPGRADES[id];
  if (!upgrade || upgrade.hidden) return false;
  if (rank(state) < Math.max(SHOPS[upgrade.shop]?.rank || 0, upgrade.rank || 0)) return false;
  if (upgrade.mine && !mineOpen(state)) return false;
  if (upgrade.letter && !(state.tutorial?.letters || []).includes(upgrade.letter)) return false;
  return Object.entries(upgrade.requires || {}).every(([need, level]) => levelOf(state, need) >= level);
}

/** Następny poziom do zamówienia: { id, level, cost } albo null (najwyższy albo już zamówiony). */
export function nextUpgrade(state, id) {
  const level = levelOf(state, id);
  if (level >= maxLevel(id) || pendingLevel(state, id) !== null) return null;
  return { id, level: level + 1, cost: upgradeCost(state, id, level + 1) };
}

/**
 * Koszt poziomu ulepszenia ze zniżką przyjaciela w jego sklepie (etap 3, P4a: Pola — Warsztat, Bartek — Stolarnia,
 * Ola — Przytulne Gniazdko): 10% mniej Dziupaków, plony bez zmian. → { money, items?, anyCategory? }.
 */
export function upgradeCost(state, id, level) {
  const cost = costOf(id, level);
  const discount = shopDiscount(state, UPGRADES[id]?.shop);
  return discount ? { ...cost, money: discounted(cost.money || 0, discount) } : cost;
}

/**
 * Zamówienie ulepszenia (Warsztat, Stolarnia, Przytulne Gniazdko) — płatność od razu, gotowe NASTĘPNEGO RANKA
 * (`state.pending`). Poziom z zadaniem (Analiza 12, R1 — sim/expansion.js) najpierw wymaga zrobionego zadania
 * („zadanie”). → { ok, id, level } albo { ok: false, reason, missing }.
 */
export function orderUpgrade(state, id) {
  if (!UPGRADES[id]) return { ok: false, reason: "zablokowane" };
  if (pendingLevel(state, id) !== null) return { ok: false, reason: "w-drodze" };
  if (!upgradeAvailable(state, id)) return { ok: false, reason: "zablokowane" };
  const next = nextUpgrade(state, id);
  if (!next) return { ok: false, reason: "juz-jest" };
  if (!questReady(state, id, next.level)) return { ok: false, reason: "zadanie" };
  const check = canPay(state, next.cost);
  if (!check.ok) {
    return {
      ok: false,
      reason: check.missing.includes("dziupaki") ? "za-malo-dziupakow" : "brak-plonow",
      missing: check.missing,
    };
  }
  pay(state, next.cost);
  state.pending.push({ id, level: next.level });
  return { ok: true, id, level: next.level };
}

/** Noc: zamówione ulepszenia są gotowe. → lista { id, level }. */
export function applyPending(state) {
  const done = state.pending.filter((entry) => UPGRADES[entry.id]);
  for (const entry of done) state.levels[entry.id] = Math.max(levelOf(state, entry.id), entry.level);
  state.pending = [];
  return done;
}

// ---------- Sklepy ----------

/** Czy sklep jest otwarty (Ranga Miasteczka; Kuźnia — razem z kopalnią). */
export const shopOpen = (state, shopId) =>
  SHOPS[shopId]?.mine ? mineOpen(state) : rank(state) >= (SHOPS[shopId]?.rank ?? Infinity);

/** Nasiona w Kozim Sklepiku: odblokowane rośliny pola i ogrodu tej pory roku + szklarniowe (po naprawie szklarni). */
// Analiza 12, etap R3: nasiona w Kozim Sklepiku w grupach miejsc uprawy (pole, ogród, szklarnia, palmiarnia, staw),
// w każdej grupie w kolejności katalogu — nowe rośliny stają obok dawnych, a nie na końcu długiej listy.
export const SEED_GROUPS = Object.freeze({
  pole: "Na pole",
  ogrod: "Do ogrodu",
  szklarnia: "Do szklarni",
  palma: "Do palmiarni",
  staw: "Do stawu",
  // Etap 4 (Z1): sadzonki roślin-zwierzątek (także Kaczeńczyka do akwarium-stawu) — gdy stoi Zagroda.
  zagroda: "Do Zagrody",
});
const GROUP_ORDER = Object.keys(SEED_GROUPS);
const CATALOG_ORDER = new Map(PLANTS.map((entry, index) => [entry.id, index]));

// Grupa nasion w Kozim Sklepiku: miejsce uprawy, a roślinki-zwierzątka (etap 4, Z1) — wszystkie „Do Zagrody”.
const seedGroup = (entry) => (isAnimal(entry) ? "zagroda" : entry.place);

// Nasiona w sklepie: odblokowane rośliny (pole i ogród — tylko w swojej porze roku, bez roślin domowych) w kolejności
// grup.
function seedOffers(state) {
  const season = seasonOf(state.day);
  return state.town.unlocked
    .map(plantById)
    .filter(Boolean)
    .filter((entry) => {
      if (entry.place === "dom") return false;
      if (entry.place === "pole" || entry.place === "ogrod") return inSeason(entry, season);
      return true;
    })
    .sort(
      (a, b) =>
        GROUP_ORDER.indexOf(seedGroup(a)) - GROUP_ORDER.indexOf(seedGroup(b)) ||
        CATALOG_ORDER.get(a.id) - CATALOG_ORDER.get(b.id),
    )
    .map((entry) => ({
      key: seedKey(entry),
      name: entry.name,
      price: entry.seed,
      kind: "item",
      plant: entry.id,
      group: seedGroup(entry),
    }));
}

/**
 * Oferta sklepu: [{ key, name, price, kind: "item" | "upgrade" | "decor", level?, cost?, owned? }].
 * Kozi Sklepik — nasiona i nawozy; Warsztat — narzędzia, zraszacze, strachy, płot, urządzenia; Stolarnia — rozbudowy;
 * Kwiaciarnia — sadzonki do domu; Przytulne Gniazdko — meble, plecak, pasek, skrzynia.
 */
export function shopOffers(state, shopId) {
  if (!shopOpen(state, shopId)) return [];
  const offers = [];
  // Etap 3 (P4a): zniżka przyjaciela w jego sklepie — `price` po zniżce, `full` — cena bez zniżki (do przekreślenia).
  const discount = shopDiscount(state, shopId);
  const priced = (offer) =>
    discount && offer.price > 0 ? { ...offer, price: discounted(offer.price, discount), full: offer.price } : offer;
  if (shopId === "kozy") {
    offers.push(...seedOffers(state));
    for (const [id, info] of Object.entries(FERTILIZERS)) {
      if (info.price && rank(state) >= (info.rank || 0)) {
        offers.push({ key: `nawoz:${id}`, name: info.name, price: info.price, kind: "item", group: "nawozy" });
      }
    }
    // Mrozy (Analiza 14, M1): Słomiane kapturki — po liście Wujka „Idą mrozy”, jesienią i zimą.
    if (coversInShop(state))
      offers.push({ key: COVER.key, name: COVER.name, price: COVER.price, kind: "item", group: "okrycia" });
    // Etap 4 (KU2): mąka i cukier do kuchni — od kiedy w domu stoi Kuchnia.
    if ((state.levels?.dom || 0) >= KITCHEN_DOM_LEVEL)
      for (const [key, info] of Object.entries(STAPLES))
        offers.push({ key, name: info.name, price: info.price, kind: "item", group: "kuchnia" });
  }
  if (shopId === "kwiaciarnia") {
    for (const id of state.town.unlocked) {
      const entry = plantById(id);
      if (entry?.place === "dom")
        offers.push({ key: seedKey(entry), name: entry.name, price: entry.seed, kind: "item", plant: id });
    }
  }
  if (shopId === "warsztat") {
    for (const [level, info] of Object.entries(SPRINKLERS)) {
      offers.push({ key: `zraszacz:${level}`, name: info.name, price: info.price, kind: "item" });
    }
    for (const [level, info] of Object.entries(SCARECROWS)) {
      // Leszy to nagroda eventu, nie towar.
      if (info.nagroda) continue;
      offers.push({ key: `strach:${level}`, name: info.name, price: info.price, kind: "item" });
    }
  }
  if (shopId === "gniazdko") {
    // Etap 4 (PR5): szpulka nici do cerowania w Pralni pod Bąbelkiem — od odnowienia pralni.
    if ((state.levels?.pralnia || 0) > 0)
      offers.push({ key: THREAD.key, name: SPECIALS.nici.name, price: THREAD.price, kind: "item", group: "pralnia" });
    // Wszystkie ozdoby w grupach miejsc (dom, farma, szklarnia, Sowiogród). Za Dziupaki — z ceną („Kup”); z wypraw
    // i z Sowiego Butiku — bez ceny (F13: kupić się ich tu nie da, a gdy Sówka je ma — „Ustaw” / „Zdejmij”).
    // Ozdoby wędrownych kupców (P5b-2) też bez ceny — z podpowiedzią, na czyim kramie są.
    const places = Object.keys(DECOR_PLACES);
    const entries = Object.entries(DECOR).sort(
      ([, a], [, b]) => places.indexOf(a.place || "dom") - places.indexOf(b.place || "dom"),
    );
    for (const [key, info] of entries) {
      const source = decorSource(key);
      const owned = state.decor.owned.includes(key);
      if (source === "dziupaki" && !(info.price > 0)) continue;
      offers.push({
        key,
        name: info.name,
        price: source === "dziupaki" ? info.price : null,
        kind: "decor",
        owned,
        source,
      });
    }
  }
  for (const [id, upgrade] of Object.entries(UPGRADES)) {
    if (upgrade.shop !== shopId || !upgradeAvailable(state, id)) continue;
    const level = levelOf(state, id);
    const pending = pendingLevel(state, id);
    const target = pending ?? Math.min(maxLevel(id), level + 1);
    const open = target > level && pending === null;
    // Etap R1: poziom z zadaniem — `quest` (klucz, np. "pole:9") i `questDone`; bez zrobionego zadania „Zamów” nie działa.
    const quest = open ? questProgress(state, id, target) : null;
    offers.push({
      key: `ulepszenie:${id}`,
      id,
      name: upgradeName(id, target),
      kind: "upgrade",
      level: target,
      cost: open ? upgradeCost(state, id, target) : null,
      price: open ? upgradeCost(state, id, target).money : null,
      ...(open && discount && costOf(id, target).money > 0 ? { full: costOf(id, target).money } : {}),
      pending: pending !== null,
      max: level >= maxLevel(id),
      ...(quest ? { quest: quest.key, questDone: quest.done } : {}),
    });
  }
  return offers.map((offer) => (offer.kind === "upgrade" ? offer : priced(offer)));
}

/** Nazwa ulepszenia na poziomie `level` („Miedziana konewka”, „Pole 6 × 4”, „Duży pokój”…). */
export function upgradeName(id, level) {
  const upgrade = UPGRADES[id];
  if (!upgrade) return id;
  if (upgrade.kind === "tool") return TOOLS[id].names[Math.min(level, TOOLS[id].names.length - 1)];
  if (upgrade.names) return upgrade.names[Math.min(level, upgrade.names.length - 1)];
  if (upgrade.sizes) {
    const [w, h] = upgrade.sizes[Math.min(level, upgrade.sizes.length - 1)];
    const label = { pole: "Pole", ogrod: "Ogród", szklarnia: "Szklarnia" }[id];
    if (id === "szklarnia" && level === 1) return "Naprawa szklarni (8 miejsc)";
    return `${label} ${w} × ${h} (${w * h})`;
  }
  return upgrade.name || id;
}

/** Zakup przedmiotu albo mebla. → { ok, key, count } albo { ok: false, reason }. */
export function buy(state, shopId, key, count = 1) {
  const offer = shopOffers(state, shopId).find((item) => item.key === key);
  if (!offer) return { ok: false, reason: "zablokowane" };
  if (offer.kind === "upgrade") return orderUpgrade(state, offer.id);
  if (offer.kind === "decor") {
    if (offer.owned) return { ok: false, reason: "juz-jest" };
    if (offer.source !== "dziupaki") return { ok: false, reason: "nie-na-sprzedaz" };
    if (state.money < offer.price) return { ok: false, reason: "za-malo-dziupakow" };
    pay(state, { money: offer.price });
    state.decor.owned.push(key);
    state.decor[DECOR[key].slot] = key;
    return { ok: true, key, count: 1 };
  }
  const total = offer.price * count;
  if (state.money < total) return { ok: false, reason: "za-malo-dziupakow" };
  if (!canAdd(state, key, count)) return { ok: false, reason: "pelny" };
  pay(state, { money: total });
  addTo(state.bag, key, count);
  return { ok: true, key, count };
}

/** Zdjęcie ozdoby ze slotu (łóżka nie — miejsce do spania musi być; etap F12). */
export function clearDecor(state, slot) {
  if (!DECOR_SLOTS.includes(slot) || slot === "spanie") return { ok: false, reason: "zablokowane" };
  state.decor[slot] = null;
  return { ok: true, slot };
}

/**
 * Nagroda-ozdoba z wyprawy (F13): pierwsza ozdoba z listy `DECOR_REWARDS[from]`, której Sówka jeszcze nie ma — trafia
 * od razu do posiadanych (nie przepada przy omdleniu; ustawia się ją w Przytulnym Gniazdku). Gdy Sówka ma wszystkie
 * — null.
 */
export function awardDecor(state, from) {
  const key = (DECOR_REWARDS[from] || []).find((entry) => !state.decor.owned.includes(entry));
  if (!key) return null;
  state.decor.owned.push(key);
  return key;
}

/** Ozdoby za rekord głębokości (F13): wszystkie z `reward.depth` ≤ `best`, których Sówka nie ma. → lista kluczy. */
export function awardDepthDecor(state, best) {
  const keys = DECOR_REWARDS.rekord.filter(
    (key) => DECOR[key].reward.depth <= best && !state.decor.owned.includes(key),
  );
  state.decor.owned.push(...keys);
  return keys;
}

/**
 * Ozdoby z Sowiego Butiku (F13): `ids` — identyfikatory rzeczy, które gracz ma w portfelu (dziennik `kupione`); każda
 * ozdoba z `butik` z tej listy, której farma jeszcze nie ma, trafia do posiadanych. → lista dopisanych kluczy.
 */
export function claimButikDecor(state, ids) {
  const added = [];
  for (const id of ids || []) {
    const key = DECOR_BUTIK[id];
    if (key && !state.decor.owned.includes(key)) {
      state.decor.owned.push(key);
      added.push(key);
    }
  }
  return added;
}

/** Ustawienie posiadanego mebla (np. gałąź zamiast łóżka). */
export function setDecor(state, key) {
  if (!DECOR[key] || !state.decor.owned.includes(key)) return { ok: false, reason: "brak-przedmiotu" };
  state.decor[DECOR[key].slot] = key;
  return { ok: true, key };
}

// ---------- Zamówienia z tablicy ----------

/**
 * Rośliny, które da się teraz wyhodować (do zamówień z tablicy i do próśb przyjaciół): pole i ogród tej pory roku
 * albo szklarnia (po naprawie).
 */
export function orderablePlants(state) {
  const season = seasonOf(state.day);
  return state.town.unlocked
    .map(plantById)
    .filter(Boolean)
    .filter((entry) => {
      if (entry.place === "pole" || entry.place === "ogrod") return inSeason(entry, season);
      if (entry.place === "szklarnia") return (state.levels.szklarnia || 0) >= 1;
      return false;
    });
}

/** Nowe zamówienie z ziarnem: klient, plon, liczba (3 + ranga + 0–2), nagroda 1,6 × wartość i 1–2 serduszka. */
export function makeOrder(state, rng) {
  const options = orderablePlants(state);
  if (!options.length) return null;
  const entry = rng.pick(options.sort((a, b) => a.id.localeCompare(b.id)));
  const customer = rng.pick(CUSTOMERS);
  const count = 3 + rank(state) + rng.int(0, 2);
  const reward = Math.max(10, Math.round((entry.sell * count * PRICES.order) / 5) * 5);
  const id = `z${state.town.nextOrder}`;
  state.town.nextOrder += 1;
  return {
    id,
    who: customer.id,
    name: customer.name,
    reason: customer.reason,
    item: `plon:${entry.id}`,
    count,
    reward,
    hearts: count >= 6 ? 2 : 1,
    day: state.day,
  };
}

/**
 * Zamówienia na dania (etap 4, KU5; Analiza 10, rozdz. 4.5): od Rangi `DISH_ORDER.rank` — przepisy, które Sówka zna,
 * bez wypieków, póki nie ma piekarnika, a plony ze składników da się teraz wyhodować (jak zamówienia na plony).
 */
export function orderableDishes(state) {
  if (rank(state) < DISH_ORDER.rank) return [];
  const known = state.kitchen?.recipes || [];
  if (!known.length) return [];
  const plants = new Set(orderablePlants(state).map((entry) => `plon:${entry.id}`));
  return RECIPES.filter((entry) => known.includes(entry.id))
    .filter((entry) => !entry.oven || (state.levels.piekarnik || 0) > 0)
    .filter((entry) => Object.keys(entry.items).every((key) => !key.startsWith("plon:") || plants.has(key)));
}

/**
 * Zamówienie na danie z ziarnem: klient, danie (jakość dowolna), 1 sztuka (od Rangi 5 — 1–2), nagroda 1,6 × cena
 * u Henia (jak zamówienia na plony), serduszko Rangi (2 — za dwa dania).
 */
export function makeDishOrder(state, rng) {
  const options = orderableDishes(state);
  if (!options.length) return null;
  const entry = rng.pick(options);
  const customer = rng.pick(CUSTOMERS);
  const count = rank(state) >= DISH_ORDER.twoFrom ? rng.int(1, 2) : 1;
  const reward = Math.max(10, Math.round((entry.price * count * PRICES.order) / 5) * 5);
  const id = `z${state.town.nextOrder}`;
  state.town.nextOrder += 1;
  return {
    id,
    who: customer.id,
    name: customer.name,
    reason: rng.pick(DISH_ORDER.reasons),
    item: dishKey(entry.id),
    count,
    reward,
    hearts: count >= 2 ? 2 : 1,
    day: state.day,
  };
}

/**
 * Rano: tablica uzupełnia się do liczby zamówień dla rangi. Od Rangi 3 (KU5) wolne miejsce z szansą
 * `DISH_ORDER.chance` dostaje zamówienie na danie — najwyżej jedno na tablicy (osobne ziarno, więc bez znanych
 * przepisów zamówienia na plony są takie same jak przed etapem 4). → liczba nowych.
 */
export function refillOrders(state) {
  const max = ORDERS_ON_BOARD[Math.min(ORDERS_ON_BOARD.length - 1, rank(state))];
  const rng = createRng(`farma:${state.seed}:${state.day}:zamowienia`);
  const dishRng = createRng(`farma:${state.seed}:${state.day}:zamowienie-danie`);
  let added = 0;
  while (state.town.orders.length < max) {
    const dishWanted =
      !state.town.orders.some((entry) => isDish(entry.item)) &&
      orderableDishes(state).length > 0 &&
      dishRng.chance(DISH_ORDER.chance);
    const order = (dishWanted && makeDishOrder(state, dishRng)) || makeOrder(state, rng);
    if (!order) break;
    state.town.orders.push(order);
    added += 1;
  }
  return added;
}

/**
 * Realizacja zamówienia: plony z plecaka (dowolna jakość) → Dziupaki, serduszka i płatek przyjaźni dla zamawiającego.
 * → { ok, reward, hearts, friend, rankUp, unlocked }.
 */
export function deliverOrder(state, orderId) {
  const order = state.town.orders.find((entry) => entry.id === orderId);
  if (!order) return { ok: false, reason: "nieznane-zamowienie" };
  if (countAnyQuality(state.bag, order.item) < order.count)
    return { ok: false, reason: isDish(order.item) ? "brak-dania" : "brak-plonow" };
  const before = rank(state);
  takeAnyQuality(state.bag, order.item, order.count);
  state.money += order.reward;
  state.stats.earned += order.reward;
  state.stats.ordersDone += 1;
  state.town.hearts += order.hearts;
  state.town.orders = state.town.orders.filter((entry) => entry.id !== orderId);
  // Etap 3 (P1): +1 płatek przyjaźni dla osoby, która zamówiła (kózki i mieszkańcy; inni — null).
  const friend = orderPetals(state, order.who);
  const after = rank(state);
  return {
    ok: true,
    reward: order.reward,
    hearts: order.hearts,
    friend,
    rankUp: after > before ? after : null,
    unlocked: refreshUnlocks(state),
  };
}

// ---------- Festyny (etap F8) ----------

/**
 * Festyn dziś (dzień FESTIVAL_DAY każdej pory roku)? → { id "rok:pora", season, name, host, text, wants, reward, done }
 * albo null. `done` — nagroda za ten festyn już odebrana (raz na festyn; `state.town.festivals`).
 */
export function festivalToday(state) {
  const { season, seasonDay, year } = calendarOf(state.day);
  if (seasonDay !== FESTIVAL_DAY) return null;
  const id = `${year}:${season}`;
  return { id, season, name: FESTIVALS[season], ...FESTIVAL_TASKS[season], done: Boolean(state.town.festivals?.[id]) };
}

/**
 * Udział w festynie: oddanie plonów, o które prosi gospodarz, i nagroda (Dziupaki, serduszka, przedmioty — do plecaka,
 * a gdy pełny — do skrzyni). → { ok, festival, reward, rankUp, where } albo { ok: false, reason, missing? }.
 */
export function joinFestival(state) {
  const festival = festivalToday(state);
  if (!festival) return { ok: false, reason: "nie-dzis" };
  if (festival.done) return { ok: false, reason: "juz-jest" };
  const check = canPay(state, festival.wants);
  if (!check.ok) return { ok: false, reason: "brak-plonow", missing: check.missing };
  const before = rank(state);
  pay(state, festival.wants);
  state.money += festival.reward.money;
  state.stats.earned += festival.reward.money;
  state.town.hearts += festival.reward.hearts;
  const where = {};
  for (const [key, count] of Object.entries(festival.reward.items || {})) where[key] = deliver(state, key, count);
  state.town.festivals = { ...(state.town.festivals || {}), [festival.id]: true };
  // Etap 3 (P1): +3 płatki przyjaźni dla gospodarza festynu (Flora, Henio, Klementyna, Bartek).
  const friend = festivalPetals(state, festival.host);
  const after = rank(state);
  return {
    ok: true,
    festival: festival.id,
    reward: festival.reward,
    where,
    friend,
    rankUp: after > before ? after : null,
    unlocked: refreshUnlocks(state),
  };
}

// ---------- Przytulność ----------

/**
 * Przytulność domu: etapy roślin domowych (1–5 za doniczkę) + punkty `cozy` wszystkich ustawionych ozdób (poprawka
 * z 2026-12-20 — wcześniej liczyły się tylko spanie, tapeta, dywan i lampa, a pozytywka, słoiki i globus nie; ozdoby
 * farmy, szklarni i Sowiogrodu mają `cozy: 0`).
 */
export function coziness(state) {
  let points = 0;
  for (const slot of tilesOf(state.areas.dom)) {
    const entry = plantById(slot.plant);
    if (entry) points += 1 + Math.min(4, Math.floor(((slot.age || 0) / entry.days) * 4));
  }
  for (const slot of DECOR_SLOTS) points += DECOR[state.decor?.[slot]]?.cozy || 0;
  return points;
}

/** Ile progów Przytulności przekroczono (0–4). */
export const cozyLevel = (state) => COZY_THRESHOLDS.filter((need) => coziness(state) >= need).length;

/**
 * Przytulność do licznika w Przytulnym Gniazdku (decyzja właściciela z 2026-12-20): `{ points, level, max, from,
 * next }` — `from` — próg obecnego poziomu (0 przed pierwszym), `next` — próg następnego albo null na najwyższym.
 */
export function cozyProgress(state) {
  const points = coziness(state);
  const level = COZY_THRESHOLDS.filter((need) => points >= need).length;
  return {
    points,
    level,
    max: COZY_THRESHOLDS.length,
    from: level ? COZY_THRESHOLDS[level - 1] : 0,
    next: COZY_THRESHOLDS[level] ?? null,
  };
}
