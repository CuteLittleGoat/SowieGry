// Sowie Ogrody — ekonomia (czysta logika, bez DOM): ceny roślin, kamienie milowe, produkcja liści z ulepszeniami,
// prestiżem i premiami na czas, siła stuknięcia, nasiona Wielkiego Przesadzania, formatowanie liczb.
import {
  CHAPTERS,
  GARDEN_EVENTS,
  MILESTONE_BOOST,
  MILESTONES,
  OFFLINE,
  PLANTS,
  PRESTIGE,
  PRESTIGE_TREE,
  TAP,
  UPGRADES,
  WATER,
} from "./config.js";

// Roślina, ulepszenie i węzeł drzewka prestiżu po identyfikatorze (nieznany — null).
export const plantById = (id) => PLANTS.find((plant) => plant.id === id) || null;
export const upgradeById = (id) => UPGRADES.find((upgrade) => upgrade.id === id) || null;
export const prestigeById = (id) => PRESTIGE_TREE.find((node) => node.id === id) || null;

// Rozdziały od Palmiarni (7.; uwaga O3) — Wieczne lato daje ich roślinom +50% za poziom; od Ogrodu czarownicy (15.;
// uwaga O9) — Zaklęcie wzrostu (gałąź „Magia”, uwaga O12) też +50% za poziom.
const chaptersFrom = (id) =>
  new Set(CHAPTERS.slice(CHAPTERS.findIndex((chapter) => chapter.id === id)).map((chapter) => chapter.id));
const LATE_CHAPTERS = chaptersFrom("palmiarnia");
const FANTASY_CHAPTERS = chaptersFrom("czarownica");

/** Cena `amount` kolejnych sztuk rośliny przy `owned` posiadanych (suma ciągu geometrycznego). */
export function plantCost(plant, owned, amount = 1) {
  if (amount <= 0) return 0;
  const first = plant.cost * plant.growth ** owned;
  return Math.ceil((first * (plant.growth ** amount - 1)) / (plant.growth - 1));
}

/** Ile sztuk rośliny da się kupić za `leaves` (najwyżej `limit`) i za ile. */
export function maxAffordable(plant, owned, leaves, limit = 1000) {
  const first = plant.cost * plant.growth ** owned;
  if (leaves < first) return { amount: 0, cost: 0 };
  let amount = Math.floor(Math.log((leaves * (plant.growth - 1)) / first + 1) / Math.log(plant.growth));
  amount = Math.max(0, Math.min(limit, amount));
  while (amount > 0 && plantCost(plant, owned, amount) > leaves) amount -= 1;
  return { amount, cost: plantCost(plant, owned, amount) };
}

// Tablice kamieni milowych według poziomu Czaru dojrzewania (0, 1, 2) — gotowe, bo liczone są dla każdego gatunku przy
// każdym kroku ogrodu — i ich pary [próg, mnożnik].
const MILESTONE_TABLES = [
  MILESTONE_BOOST,
  Object.freeze({ ...MILESTONE_BOOST, 50: 2 }),
  Object.freeze({ ...MILESTONE_BOOST, 50: 2, 10: 2 }),
];
const MILESTONE_PAIRS = new WeakMap();
// Pary [próg, mnożnik] tablicy `table` (liczone raz na tablicę).
function milestonePairs(table) {
  let pairs = MILESTONE_PAIRS.get(table);
  if (!pairs) {
    pairs = Object.entries(table).map(([step, boost]) => [Number(step), boost]);
    MILESTONE_PAIRS.set(table, pairs);
  }
  return pairs;
}

/**
 * Kamienie milowe, które mnożą produkcję gatunku: MILESTONE_BOOST (×2 od 25 i od 100 sztuk), a z Czarem dojrzewania
 * (gałąź „Magia”, uwaga O12) także ×2 od 50 sztuk (poziom 1) i od 10 sztuk (poziom 2) → { próg: mnożnik }.
 */
export function milestoneBoosts(state) {
  const level = Number(state?.prestige?.czarDojrzewania || 0);
  return MILESTONE_TABLES[level >= 2 ? 2 : level >= 1 ? 1 : 0];
}

/** Mnożnik kamieni milowych gatunku przy `owned` sztukach (`boosts` — z `milestoneBoosts`, domyślnie MILESTONE_BOOST). */
export function milestoneMultiplier(owned, boosts) {
  let value = 1;
  for (const [step, boost] of milestonePairs(boosts && typeof boosts === "object" ? boosts : MILESTONE_BOOST)) {
    if (owned >= step) value *= boost;
  }
  return value;
}

/** Etap wyglądu gatunku w ogrodzie: 0 (brak), 1 (pierwsza sztuka), +1 za każdy kamień milowy. */
export function plantStage(owned) {
  if (owned <= 0) return 0;
  return 1 + MILESTONES.filter((step) => owned >= step).length;
}

// Poziom węzła prestiżu (brak — 0) i to, czy ulepszenie jest kupione.
export const prestigeLevel = (state, id) => Number(state.prestige?.[id] || 0);
export const hasUpgrade = (state, id) => Boolean(state.upgrades?.[id]);

/** Suma pola `effect[key]` kupionych ulepszeń (np. `seeds`, `bay`, `goat`; brak — 0). */
export function upgradeSum(state, key) {
  return UPGRADES.reduce((sum, upgrade) => sum + (hasUpgrade(state, upgrade.id) ? upgrade.effect[key] || 0 : 0), 0);
}

/** Koszt następnego poziomu węzła prestiżu. */
export function prestigeCost(state, node) {
  return Math.ceil(node.cost * 1.6 ** prestigeLevel(state, node.id));
}

/** Konewka: liczba ładunków, odnowienie (s), mnożnik i czas podlania (s) — z ulepszeniami i prestiżem. */
export function waterStats(state) {
  let { charges, regen, multiplier, duration } = WATER;
  for (const upgrade of UPGRADES) {
    if (!hasUpgrade(state, upgrade.id) || !upgrade.effect.water) continue;
    multiplier = Math.max(upgrade.effect.water.multiplier ?? 0, multiplier);
    regen = Math.min(upgrade.effect.water.regen ?? Infinity, regen);
    charges += upgrade.effect.water.charges ?? 0;
  }
  charges += prestigeLevel(state, "studnia");
  duration += prestigeLevel(state, "pamiecPlusku") * 15;
  return { charges, regen, multiplier, duration };
}

/** Postęp offline: skuteczność i limit (s) z prestiżem. */
export function offlineStats(state) {
  const extra = upgradeSum(state, "offline");
  return {
    efficiency: OFFLINE.efficiency + prestigeLevel(state, "senni") * 0.1,
    cap: OFFLINE.cap + prestigeLevel(state, "glebokiSen") * 2 * 3600 + extra,
  };
}

/**
 * Produkcja w chwili `now` (ms): { lps, base (bez premii na czas), perPlant, global, tap, boost (mnożnik premii),
 * blocked (gatunek zastawiony ciężarówką) }. Premie na czas (`state.effects`): `watered` (do kiedy, mnożnik
 * konewki), `boost` (złota kózka: ×3), `pracu` (dzwoniący telefon: ×0,7), `frenzy` (kozi szał — w events.js); `state.blocked` — gatunek pod ciężarówką
 * Amic nie produkuje. Od uwagi O6: Słoneczne korzenie ×1,1 za poziom (mnożą się), Wieczne lato +50% za poziom dla
 * roślin rozdziałów od Palmiarni; od uwagi O12: Zaklęcie wzrostu +50% za poziom dla roślin rozdziałów od Ogrodu
 * czarownicy, Czar dojrzewania — dodatkowe kamienie milowe (`milestoneBoosts`).
 */
export function production(state, now = 0) {
  let global = (1 + prestigeLevel(state, "korzenie") * 0.25) * 1.1 ** prestigeLevel(state, "sloneczneKorzenie");
  const summer = 1 + prestigeLevel(state, "wieczneLato") * 0.5;
  const magic = 1 + prestigeLevel(state, "zaklecieWzrostu") * 0.5;
  const boosts = milestoneBoosts(state);
  let tap = TAP.base;
  let tapLps = TAP.lpsShare;
  const chapterMult = {};
  const plantMult = {};
  for (const upgrade of UPGRADES) {
    if (!hasUpgrade(state, upgrade.id)) continue;
    const effect = upgrade.effect;
    if (effect.global) global *= effect.global;
    if (effect.tap) tap *= effect.tap;
    if (effect.tapLps) tapLps += effect.tapLps;
    for (const [id, value] of Object.entries(effect.chapter || {})) chapterMult[id] = (chapterMult[id] || 1) * value;
    for (const [id, value] of Object.entries(effect.plant || {})) plantMult[id] = (plantMult[id] || 1) * value;
  }
  const effects = state.effects || {};
  let boost = 1;
  if ((effects.watered || 0) > now) boost *= waterStats(state).multiplier;
  if ((effects.boost || 0) > now) boost *= GARDEN_EVENTS.boost.multiplier;
  if ((effects.pracu || 0) > now) boost *= GARDEN_EVENTS.pracu.penalty;
  const perPlant = {};
  let base = 0;
  for (const plant of PLANTS) {
    const owned = state.plants?.[plant.id] || 0;
    const value =
      state.blocked === plant.id
        ? 0
        : owned *
          plant.prod *
          global *
          (chapterMult[plant.chapter] || 1) *
          (LATE_CHAPTERS.has(plant.chapter) ? summer : 1) *
          (FANTASY_CHAPTERS.has(plant.chapter) ? magic : 1) *
          (plantMult[plant.id] || 1) *
          milestoneMultiplier(owned, boosts);
    perPlant[plant.id] = value * boost;
    base += value;
  }
  const lps = base * boost;
  return { lps, base, perPlant, global, boost, tap: tap + lps * tapLps };
}

/**
 * Nasiona za Wielkie Przesadzanie teraz (0, gdy jeszcze niedostępne): √(liście cyklu / 1 mld) × (1 + 0,1 × Pamięć
 * nasion + 0,15 × Kocioł nasion + udział `seeds` kupionych ulepszeń — Eliksir obfitości 0,25; od uwagi O12).
 */
export function prestigeSeeds(state) {
  if (!state.chapters?.[PRESTIGE.after] || (state.runLeaves || 0) < PRESTIGE.minRunLeaves) return 0;
  const base = Math.sqrt(Math.max(0, state.runLeaves || 0) / PRESTIGE.divisor);
  const bonus =
    prestigeLevel(state, "pamiecNasion") * 0.1 +
    prestigeLevel(state, "kociolNasion") * 0.15 +
    upgradeSum(state, "seeds");
  return Math.max(PRESTIGE.min, Math.floor(base * (1 + bonus)));
}

// Przyrostki co 1000 (polska długa skala): tysiąc, milion, miliard, bilion, biliard, trylion, tryliard, kwadrylion…
// aż do tredecyliarda (10^81).
export const SUFFIXES = Object.freeze([
  "",
  " tys.",
  " mln",
  " mld",
  " bln",
  " bld",
  " tryl.",
  " tryld",
  " kwadryl.",
  " kwadryld",
  " kwintyl.",
  " kwintyld",
  " sekstyl.",
  " sekstyld",
  // Od uwagi O9 (rozdziały 15–22): septylion 10^42 … decyliard 10^63.
  " septyl.",
  " septyld",
  " oktyl.",
  " oktyld",
  " nonyl.",
  " nonyld",
  " decyl.",
  " decyld",
  // Od uwagi K8 (rozdziały 23–32): undecylion 10^66 … tredecyliard 10^81.
  " undecyl.",
  " undecyld",
  " duodecyl.",
  " duodecyld",
  " tredecyl.",
  " tredecyld",
]);

// Zaokrąglenie do `digits` miejsc po przecinku jako tekst z przecinkiem; zera po przecinku znikają („2,50” → „2,5”),
// a zera części całkowitej zostają („150” — uwaga O5: dawniej wyrażenie /\.?0+$/ zamieniało 150 mln na „15 mln”).
const decimal = (amount, digits) => String(Number(amount.toFixed(digits))).replace(".", ",");

/** Liczba po polsku: do 1000 — całe (poniżej 10 z jednym miejscem po przecinku), wyżej z przyrostkiem. */
export function formatNumber(value) {
  if (!Number.isFinite(value)) return "0";
  const sign = value < 0 ? "−" : "";
  let amount = Math.abs(value);
  if (amount < 1000) {
    const rounded = amount < 10 && amount % 1 ? Number(amount.toFixed(1)) : Math.floor(amount);
    return sign + decimal(rounded, 1);
  }
  let index = 0;
  while (amount >= 1000 && index < SUFFIXES.length - 1) {
    amount /= 1000;
    index += 1;
  }
  const digits = amount >= 100 ? 0 : amount >= 10 ? 1 : 2;
  // Po zaokrągleniu 999,6 tys. to już „1 mln”, a nie „1000 tys.”.
  if (Number(amount.toFixed(digits)) >= 1000 && index < SUFFIXES.length - 1) {
    amount /= 1000;
    index += 1;
    return sign + decimal(amount, 2) + SUFFIXES[index];
  }
  return sign + decimal(amount, digits) + SUFFIXES[index];
}

/** Czas po polsku: „2 h 05 min”, „4 min 10 s”, „10 min” (pełne minuty), „35 s”. */
export function formatTime(seconds) {
  const value = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(value / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  if (hours) return `${hours} h ${String(minutes).padStart(2, "0")} min`;
  if (minutes) return value % 60 ? `${minutes} min ${value % 60} s` : `${minutes} min`;
  return `${value} s`;
}
