// Sowia Farma — gracz-symulator (Analiza 8, rozdz. 14 i 17.1): gra „rozsądnie” dzień za dniem tymi samymi czystymi
// funkcjami co gra (bez strony i rysowania), żeby ustawić ceny i sprawdzić kamienie milowe (pierwsza lepsza konewka
// ok. 8.–12. dnia, telewizor ok. 10.–15., pełne pole ok. 60.–80.) i brak „pułapki” bez pieniędzy. Symulator nie chodzi
// po mapie — robi czynności od razu (w grze Sówka podlatuje), a do miasteczka „teleportuje się”.
import { AREAS, SEASON_DAYS, calendarOf, seasonOf } from "../config.js";
import { itemInfo } from "../data/items.js";
import { PLANTS, inSeason, plantById, profitPerDay, seedKey } from "../data/plants.js";
import { costOf } from "../data/upgrades.js";
import { harvest, hoe, isReady, isSleeping, refill, sow, uproot, water } from "./actions.js";
import { tilesOf } from "./areas.js";
import { bagFree, countAnyQuality } from "./bag.js";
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
import { shoo } from "./pests.js";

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

/** Zaplanowane ulepszenia (z poziomem), których jeszcze nie ma, w kolejności priorytetów. */
export function planned(state) {
  const seen = {};
  const result = [];
  for (const id of PRIORITY) {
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

function shooAll(state) {
  while (state.pests.pigeons.length) {
    const [pigeon] = state.pests.pigeons;
    if (!shoo(state, { kind: "pigeon", ...pigeon }).ok) break;
  }
  if (state.pests.boars) shoo(state, { kind: "boar" });
}

function harvestAll(state) {
  for (const [areaId, area] of Object.entries(state.areas)) {
    tilesOf(area).forEach((tile, index) => {
      if (!isReady(tile)) return;
      let result = harvest(state, areaId, index);
      if (!result.ok && result.reason === "pelny") {
        sellExtra(state);
        result = harvest(state, areaId, index);
      }
    });
  }
}

/** Sprzedaż wszystkiego poza zapasem na ulepszenia i zamówienia. */
function sellExtra(state) {
  const keep = wanted(state);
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
    if (!key.startsWith("plon:") && !key.startsWith("sadzonka:")) continue;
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
  }
}

function deliverOrders(state) {
  for (const order of [...state.town.orders]) deliverOrder(state, order.id);
}

function buyUpgrades(state) {
  for (const { id } of planned(state)) {
    const check = canPay(state, nextUpgrade(state, id).cost);
    // Brak Dziupaków — odkładamy na to ulepszenie; brak plonów — próbujemy następne.
    if (check.missing.includes("dziupaki")) return;
    if (!check.ok) continue;
    // Zapas na nasiona: po zakupie zostaje co najmniej 60 Dziupaków.
    if (state.money - nextUpgrade(state, id).cost.money < 60) return;
    orderUpgrade(state, id);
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

function plantAll(state) {
  uprootSleeping(state);
  const need = wanted(state);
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
      let entry = own || seedChoice(state, areaId, need);
      if (!entry) return;
      if (!own && !buy(state, "kozy", seedKey(entry), 1).ok) return;
      const result = sow(state, areaId, index, entry.id);
      if (result.ok) need[`plon:${entry.id}`] = Math.max(0, (need[`plon:${entry.id}`] || 0) - entry.yield);
      entry = null;
    });
  }
}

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

/** Jeden dzień symulatora. → { state, events } po nocy. */
export function playDay(input, { cozy = false } = {}) {
  const state = structuredClone(input);
  shooAll(state);
  harvestAll(state);
  deliverOrders(state);
  sellExtra(state);
  buyUpgrades(state);
  plantAll(state);
  waterAll(state);
  if (bagFree(state) <= 0) sellAll(state);
  return advanceDay(state, { cozy });
}

/**
 * Symulacja `days` dni od stanu `state`. → { state, milestones: { konewka, tv, szklarnia, poleMax, … — dzień },
 * minMoney, stuckDays }.
 */
export function simulate(state, days, { cozy = false } = {}) {
  let current = state;
  const milestones = {};
  const marks = {
    konewka: (value) => value.levels.konewka >= 1,
    tv: (value) => value.levels.dom >= 1,
    szklarnia: (value) => value.levels.szklarnia >= 1,
    pole24: (value) => value.levels.pole >= 1,
    poleMax: (value) => value.levels.pole >= 5,
    plot: (value) => value.levels.plot >= 1,
  };
  let stuckDays = 0;
  let minMoney = Infinity;
  for (let index = 0; index < days; index += 1) {
    current = playDay(current, { cozy }).state;
    minMoney = Math.min(minMoney, current.money);
    if (current.report.events.some((event) => event.type === "gift")) stuckDays += 1;
    for (const [name, test] of Object.entries(marks))
      if (milestones[name] === undefined && test(current)) milestones[name] = current.day;
  }
  return { state: current, milestones, minMoney, stuckDays };
}

/** Rośliny katalogu z najlepszym zyskiem na dzień w danym miejscu (do opisu ekonomii). */
export const bestPlants = (place, limit = 3) =>
  PLANTS.filter((entry) => entry.place === place)
    .sort((a, b) => profitPerDay(b) - profitPerDay(a))
    .slice(0, limit)
    .map((entry) => entry.id);
