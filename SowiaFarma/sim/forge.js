// Sowia Farma — Kuźnia Kozy Bogny w Sowiogrodzie (Analiza 9, rozdz. 7.2; etap K6). Bogna kuje za Dziupaki i rudę (rudy
// i kryształy z kopalni) rzeczy kopalni na stałe — broń, drugą rękę, stroje i amulety klas podstawowych — i ulepsza
// kilof (stary kilof Wujka Romana → miedziany → srebrny → złoty → tęczowy); sprzedaje też herbatkę z rumianku za same
// Dziupaki, a od pierwszej wykutej broni — paczki użyć broni na wyprawę za Dziupaki (punkt 6.13; po jednej broni dla
// każdej z sześciu klas). Wszystko gotowe OD RAZU: rzeczy, herbatka i bronie na wyprawę trafiają do Skrzyni górniczej
// („Czeka w Skrzyni górniczej”), kilof — od następnej wyprawy (i od razu, gdy wyprawa trwa). Rudę i kryształy Bogna
// bierze najpierw z plecaka, potem ze skrzyni w domu. Czyste funkcje na stanie (zmieniają przekazany `state`).
import {
  BASIC_CLASS_IDS,
  CLASSES,
  GEAR,
  GEAR_IDS,
  PACK_GEAR,
  PICK_COSTS,
  PICK_NAMES,
  POTIONS,
  USES_MAX,
  isSpecialClass,
} from "../data/mine.js";
import { IRONS } from "../data/laundry.js";
import { KITCHEN_DOM_LEVEL } from "../data/recipes.js";
import { countAnyQuality, takeAnyQuality } from "./bag.js";
import { shopOpen } from "./economy.js";
import { discounted, shopDiscount } from "./friends.js";
import { classRuns, mineOf, usesLeft } from "./mine.js";

export const TEA = "mikstura:herbatka";
// Najwięcej herbatek w Skrzyni górniczej (jak stos w plecaku).
export const TEA_MAX = 99;

// Grupy rzeczy w arkuszu Kuźni: klasy podstawowe (po kolei broń, druga ręka, strój), potem amulety dla każdej klasy.
// Rzecz dwóch klas (Latarka — Czarodziejka i Poszukiwaczka) stoi w grupie pierwszej z nich.
export const FORGE_GROUPS = Object.freeze([
  ...BASIC_CLASS_IDS.map((cls) => Object.freeze({ id: cls, name: CLASSES[cls].name })),
  Object.freeze({ id: "amulet", name: "Amulety dla każdej klasy" }),
]);

const SLOT_ORDER = Object.freeze(["bron", "reka", "stroj", "amulet"]);

/** Rzeczy z Kuźni: z ceną (`price`) i bez Wypluffków — w kolejności grup, slotów i poziomów. */
export const FORGE_GEAR = Object.freeze(
  GEAR_IDS.filter((id) => GEAR[id].price > 0 && !GEAR[id].premium).sort((a, b) => {
    const group = (id) =>
      GEAR[id].slot === "amulet" ? BASIC_CLASS_IDS.length : BASIC_CLASS_IDS.indexOf(GEAR[id].classes[0]);
    return (
      group(a) - group(b) ||
      SLOT_ORDER.indexOf(GEAR[a].slot) - SLOT_ORDER.indexOf(GEAR[b].slot) ||
      (GEAR[a].price || 0) - (GEAR[b].price || 0)
    );
  }),
);

/** Grupa rzeczy z Kuźni w arkuszu (`FORGE_GROUPS`): klasa pierwszej klasy rzeczy albo "amulet". */
export const forgeGroup = (id) => (GEAR[id]?.slot === "amulet" ? "amulet" : GEAR[id]?.classes[0] || null);

/** Ile sztuk `key` (ruda, kryształ) Sówka ma w plecaku i w skrzyni w domu — Bogna bierze z obu. */
export function oreCount(state, key) {
  return countAnyQuality(state.bag || {}, key) + countAnyQuality(state.chest || {}, key);
}

/**
 * Czy stać Sówkę na koszt Kuźni `{ money, ore }`. → { ok, money (czy starczy Dziupaków), missing: [{ key, need, have }] }.
 */
export function forgeCheck(state, cost) {
  const missing = [];
  for (const [key, need] of Object.entries(cost?.ore || {})) {
    const have = oreCount(state, key);
    if (have < need) missing.push({ key, need, have });
  }
  const money = state.money >= (cost?.money || 0);
  return { ok: money && missing.length === 0, money, missing };
}

/** Płatność w Kuźni: Dziupaki, potem ruda — najpierw z plecaka, resztę ze skrzyni w domu. */
function payForge(state, cost) {
  state.money -= cost.money || 0;
  state.stats.spent += cost.money || 0;
  for (const [key, need] of Object.entries(cost.ore || {})) {
    const fromBag = Math.min(need, countAnyQuality(state.bag, key));
    if (fromBag > 0) takeAnyQuality(state.bag, key, fromBag);
    if (need > fromBag) takeAnyQuality(state.chest, key, need - fromBag);
  }
}

/**
 * Koszt w Kuźni po zniżce Bogny (etap 3, P4a — po liście za 4 kwiatki: 10% mniej Dziupaków, ruda bez zmian);
 * `full` — Dziupaki bez zniżki (tylko gdy zniżka jest). Bez `state` — bez zniżki.
 */
function withDiscount(state, cost) {
  const discount = state ? shopDiscount(state, "kuznia") : null;
  if (!discount || !(cost.money > 0)) return cost;
  return { ...cost, money: discounted(cost.money, discount), full: cost.money };
}

/** Koszt rzeczy z Kuźni `id` (ze zniżką Bogny, gdy podany `state`) → { money, ore, full? } albo null (nie z Kuźni). */
export function gearCost(id, state = null) {
  const gear = GEAR[id];
  if (!gear?.price || gear.premium) return null;
  return withDiscount(state, { money: gear.price, ore: gear.ore || {} });
}

/** Cena herbatki z rumianku w Kuźni (ze zniżką Bogny). → { price, full? }. */
export function teaPrice(state) {
  const cost = withDiscount(state, { money: POTIONS[TEA].price });
  return cost.full ? { price: cost.money, full: cost.full } : { price: cost.money };
}

/** Następny kilof: { level, name, cost } albo null (Sówka ma już tęczowy). */
export function nextPick(state) {
  const level = mineOf(state).pick + 1;
  if (level >= PICK_NAMES.length) return null;
  return { level, name: PICK_NAMES[level], cost: withDiscount(state, PICK_COSTS[level]) };
}

// Miedziane garnki do Kuchni (etap 4, KU3; Analiza 10, rozdz. 5.4): jakość dania zaokrąglana w górę; wiszą nad
// kuchenką. W Kuźni od kiedy w domu jest Kuchnia; gotowe od razu (`state.levels.garnki` = 1).
export const POTS = Object.freeze({ money: 2500, ore: Object.freeze({ "ruda:miedz": 8 }) });

/** Koszt miedzianych garnków (ze zniżką Bogny). */
export const potsCost = (state) => withDiscount(state, { money: POTS.money, ore: POTS.ore });

/** Czy w Kuźni są garnki do kupienia (w domu stoi Kuchnia). */
export const potsOffered = (state) => (state.levels?.dom || 0) >= KITCHEN_DOM_LEVEL;

// Żelazko parowe i magiel do Pralni pod Bąbelkiem (etap 4, PR5; Analiza 10, rozdz. 5.6): `state.levels.zelazko`
// 0 → 1 → 2 (nazwy i przejścia żelazkiem — IRONS w data/laundry.js). W Kuźni od odnowienia pralni; gotowe od razu,
// jak wszystko u Bogny. Indeks — poziom, na który się kupuje.
export const IRON_COSTS = Object.freeze([
  null,
  Object.freeze({ money: 3500, ore: Object.freeze({ "ruda:miedz": 10 }) }),
  Object.freeze({ money: 16000, ore: Object.freeze({ "ruda:srebro": 10 }) }),
]);

/** Czy w Kuźni są żelazka do Pralni (pralnia odnowiona). */
export const ironsOffered = (state) => (state.levels?.pralnia || 0) > 0;

/** Następne żelazko do Pralni: { level, name, cost } albo null (Sówka ma już magiel). */
export function nextIron(state) {
  const level = Math.max(0, Math.floor(Number(state.levels?.zelazko) || 0)) + 1;
  if (level >= IRONS.length) return null;
  return { level, name: IRONS[level].name, cost: withDiscount(state, IRON_COSTS[level]) };
}

// Bronie na wyprawę za Dziupaki (punkt 6.13; data/mine.js `PACK_GEAR`): paczka `uses` użyć za `dziupaki` Dziupaków,
// dokupienie dolicza użycia (najwyżej `USES_MAX`). Półka otwiera się po wykuciu pierwszej broni w Kuźni.

/** Czy w Kuźni stoi półka „Bronie na wyprawę” — Sówka wykuła już jakąś broń (jest w Skrzyni górniczej). */
export const packsOpen = (state) =>
  FORGE_GEAR.some((id) => GEAR[id].slot === "bron" && (mineOf(state).stash[id] || 0) > 0);

/** Cena paczki użyć broni za Dziupaki `id` (ze zniżką Bogny, gdy podany `state`) → { money, full? } albo null. */
export function packCost(id, state = null) {
  const gear = GEAR[id];
  return gear?.uses ? withDiscount(state, { money: gear.dziupaki }) : null;
}

// Broń klasy premium bez wypraw z Sowiego Butiku (i bez użyć) — Bogna jej nie sprzeda, bo nie byłoby kim jej użyć.
function packLocked(mine, id) {
  const cls = GEAR[id].classes[0];
  return isSpecialClass(cls) && usesLeft(mine, id) <= 0 && classRuns(mine, cls) <= 0;
}

/**
 * Paczka użyć broni na wyprawę `id` za Dziupaki — od razu (licznik `mine.uses`; broń czeka w Skrzyni górniczej).
 * → { ok, id, name, count, left } albo { ok: false, reason }.
 */
export function buyPack(state, id) {
  if (!shopOpen(state, "kuznia")) return { ok: false, reason: "kuznia-zamknieta" };
  const gear = GEAR[id];
  if (!gear?.uses) return { ok: false, reason: "zablokowane" };
  if (!packsOpen(state)) return { ok: false, reason: "bronie-zamkniete" };
  const mine = mineOf(state);
  if (packLocked(mine, id)) return { ok: false, reason: "klasa-w-butiku" };
  const have = usesLeft(mine, id);
  if (have + gear.uses > USES_MAX) return { ok: false, reason: "uzycia-pelne" };
  const cost = packCost(id, state);
  if (state.money < cost.money) return { ok: false, reason: "za-malo-dziupakow" };
  payForge(state, { money: cost.money });
  mine.uses ||= {};
  mine.uses[id] = have + gear.uses;
  return { ok: true, id, name: gear.name, count: gear.uses, left: mine.uses[id] };
}

/** Wynik nieudanej płatności: brak Dziupaków (najpierw) albo brak rudy (z listą braków). */
function refused(check) {
  return check.money
    ? { ok: false, reason: "brak-rudy", missing: check.missing }
    : { ok: false, reason: "za-malo-dziupakow", missing: check.missing };
}

/**
 * Wykucie rzeczy `id` (Kuźnia otwarta, rzecz z Kuźni, jeszcze jej nie ma) — od razu do Skrzyni górniczej.
 * → { ok, id, name } albo { ok: false, reason, missing? }.
 */
export function forgeGear(state, id) {
  if (!shopOpen(state, "kuznia")) return { ok: false, reason: "kuznia-zamknieta" };
  const cost = gearCost(id, state);
  if (!cost) return { ok: false, reason: "zablokowane" };
  const mine = mineOf(state);
  if ((mine.stash[id] || 0) > 0) return { ok: false, reason: "juz-jest" };
  const check = forgeCheck(state, cost);
  if (!check.ok) return refused(check);
  payForge(state, cost);
  mine.stash[id] = 1;
  return { ok: true, id, name: GEAR[id].name };
}

/** Ulepszenie kilofa o jeden poziom — od razu. → { ok, level, name } albo { ok: false, reason, missing? }. */
export function forgePick(state) {
  if (!shopOpen(state, "kuznia")) return { ok: false, reason: "kuznia-zamknieta" };
  const next = nextPick(state);
  if (!next) return { ok: false, reason: "juz-jest" };
  const check = forgeCheck(state, next.cost);
  if (!check.ok) return refused(check);
  payForge(state, next.cost);
  mineOf(state).pick = next.level;
  return { ok: true, level: next.level, name: next.name };
}

/** Miedziane garnki do Kuchni — od razu. → { ok } albo { ok: false, reason, missing? }. */
export function forgePots(state) {
  if (!shopOpen(state, "kuznia")) return { ok: false, reason: "kuznia-zamknieta" };
  if (!potsOffered(state)) return { ok: false, reason: "zablokowane" };
  if ((state.levels?.garnki || 0) > 0) return { ok: false, reason: "juz-jest" };
  const cost = potsCost(state);
  const check = forgeCheck(state, cost);
  if (!check.ok) return refused(check);
  payForge(state, cost);
  state.levels.garnki = 1;
  return { ok: true };
}

/** Żelazko parowe albo magiel do Pralni (następny poziom) — od razu. → { ok, level, name } albo { ok: false, … }. */
export function forgeIron(state) {
  if (!shopOpen(state, "kuznia")) return { ok: false, reason: "kuznia-zamknieta" };
  if (!ironsOffered(state)) return { ok: false, reason: "zablokowane" };
  const next = nextIron(state);
  if (!next) return { ok: false, reason: "juz-jest" };
  const check = forgeCheck(state, next.cost);
  if (!check.ok) return refused(check);
  payForge(state, next.cost);
  state.levels.zelazko = next.level;
  return { ok: true, level: next.level, name: next.name };
}

/** Herbatka z rumianku (`count` sztuk po 60 Dziupaków) — do Skrzyni górniczej. → { ok, count, left } albo błąd. */
export function buyTea(state, count = 1) {
  if (!shopOpen(state, "kuznia")) return { ok: false, reason: "kuznia-zamknieta" };
  const amount = Math.max(1, Math.floor(Number(count) || 1));
  const mine = mineOf(state);
  if ((mine.stash[TEA] || 0) + amount > TEA_MAX) return { ok: false, reason: "skrzynia-pelna" };
  const money = teaPrice(state).price * amount;
  if (state.money < money) return { ok: false, reason: "za-malo-dziupakow" };
  payForge(state, { money });
  mine.stash[TEA] = (mine.stash[TEA] || 0) + amount;
  return { ok: true, count: amount, left: mine.stash[TEA] };
}

/**
 * Oferta Kuźni do arkusza: kilof (obecny i następny), herbatka i rzeczy z Kuźni z informacją, czy Sówka je ma i czy ją
 * stać; ceny ze zniżką Bogny (`full` — bez zniżki). → { pick: { level, name, next }, tea: { price, full?, have },
 * pots: { cost, owned, check } | null (miedziane garnki do Kuchni), iron: { level, name, next } | null (żelazka do
 * Pralni), gear: [{ id, group, cost, owned, check }], packs: { open, list: [{ id, cls, cost, count, left, locked,
 * full, money }] } (bronie na wyprawę za Dziupaki — `money`: czy starczy Dziupaków) }.
 */
export function forgeOffers(state) {
  const mine = mineOf(state);
  const next = nextPick(state);
  return {
    pick: {
      level: mine.pick,
      name: PICK_NAMES[mine.pick],
      next: next ? { ...next, check: forgeCheck(state, next.cost) } : null,
    },
    tea: { ...teaPrice(state), have: mine.stash[TEA] || 0 },
    // Etap 4 (KU3): miedziane garnki (null — w domu nie ma jeszcze Kuchni).
    pots: potsOffered(state)
      ? (() => {
          const cost = potsCost(state);
          const owned = (state.levels?.garnki || 0) > 0;
          return { cost, owned, check: owned ? null : forgeCheck(state, cost) };
        })()
      : null,
    // Etap 4 (PR5): żelazko parowe, potem magiel (null — pralnia jeszcze nieodnowiona).
    iron: ironsOffered(state)
      ? (() => {
          const level = Math.min(IRONS.length - 1, Math.max(0, Math.floor(Number(state.levels?.zelazko) || 0)));
          const after = nextIron(state);
          return {
            level,
            name: IRONS[level].name,
            next: after ? { ...after, check: forgeCheck(state, after.cost) } : null,
          };
        })()
      : null,
    gear: FORGE_GEAR.map((id) => {
      const cost = gearCost(id, state);
      const owned = (mine.stash[id] || 0) > 0;
      return { id, group: forgeGroup(id), cost, owned, check: owned ? null : forgeCheck(state, cost) };
    }),
    // Punkt 6.13: półka „Bronie na wyprawę” (`open` — po pierwszej wykutej broni).
    packs: {
      open: packsOpen(state),
      list: PACK_GEAR.map((id) => {
        const cost = packCost(id, state);
        const left = usesLeft(mine, id);
        return {
          id,
          cls: GEAR[id].classes[0],
          cost,
          count: GEAR[id].uses,
          left,
          locked: packLocked(mine, id),
          full: left + GEAR[id].uses > USES_MAX,
          money: state.money >= cost.money,
        };
      }),
    },
  };
}
