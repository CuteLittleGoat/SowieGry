// Sowia Farma — kopalnia: czysta logika wypraw (Analiza 9, etap K1). Tryb w stylu gier rogue-lite (rozdz. 3.6):
// wyprawa zawsze od poziomu 0 (wybór klasy i ekwipunku), poziomy bez dna losowane z ziarna
// `farma:<ziarno zapisu>:kopalnia:<nr wyprawy>:<poziom>` (ten sam poziom po wczytaniu, na dwóch telefonach
// i w testach), wydarzenia ok. 1 na 3 poziomy (boss 40% na co piątym z „licznikiem pecha”), łupy (× klasa, kamizelka),
// Iskierki wyprawy (1 z 3, do końca wyprawy), powrót na powierzchnię w każdej chwili, omdlenie (zostaje połowa łupów,
// w Trybie Przytulnym — wszystkie) i jedna wyprawa na dzień gry. Stan: `state.adventure.mine` (rozdz. 11). Walka
// (ruch ciem, ciosy, odnowienia) — etap K4 (`sim/combat.js`); tu tylko jej skutki: przepędzona ćma, rozbity kamień,
// rana i mikstura.
import { createRng } from "../../shared/engine/rng.js";
import {
  ABILITIES,
  BELT_SIZE,
  BIG_LEVEL,
  BOSS,
  BOSS_CHEST,
  CHEST,
  CLASSES,
  CLASS_IDS,
  EVENTS,
  EVENT_CHANCE,
  EVENT_FROM,
  EVENT_IDS,
  FAINT_KEEP,
  FOES,
  FOSSILS,
  FOSSIL_IDS,
  GEAR,
  GOAT,
  LEVEL_SIZE,
  LOOKS,
  LOOK_BUTIK,
  MAX_FOES,
  MERCHANT,
  MINE_SEEDS,
  FOREST_MUSHROOMS,
  GROTTO_HERBS,
  DUNGEON_CHEST,
  DUNGEON_COIN,
  MOTH_IDS,
  NEON_CREW,
  PLACES,
  PLACE_BOSS,
  PLACE_FOES,
  MUSHROOMS,
  NUGGET,
  PICK_LUCK,
  PLAIN_DROPS,
  POTIONS,
  PUZZLE_SYMBOLS,
  ROCKS,
  SLOTS,
  SPARKS,
  SPARK_CHOICES,
  START_GEAR,
  USES_MAX,
  canUse,
  isSpecialClass,
  classKey,
  foePlace,
  rockHits,
  zoneOf,
} from "../data/mine.js";
import { plantById } from "../data/plants.js";
import { itemInfo } from "../data/items.js";
import { MEAL_EFFECT_IDS, RECIPE_IDS, effectValue } from "../data/recipes.js";
import { CURES } from "../data/clinic.js";
import { BUDS, budWorksFor, treeBoosts } from "../data/tree.js";
import { countOf, deliver, takeFrom } from "./bag.js";
import { activeCure, cureBoosts } from "./cures.js";
import { awardDecor, awardDepthDecor, mineOpen } from "./economy.js";
import { count, ints, isObject, strings } from "./normalize.js";

/** Pąki Sowiego Drzewka działające klasą `cls` (zapisywane w wyprawie przy zejściu — etap P7). */
const runBuds = (state, cls) => strings(state.tree?.buds).filter((id) => BUDS[id] && budWorksFor(id, cls));

// ---------- Stan kopalni ----------

/** Broń startowa klasy (Patyk, Różdżka z gałązki, Skórzany bicz). */
export const startWeapon = (cls) =>
  START_GEAR.find(
    (id) =>
      GEAR[id].slot === "bron" &&
      GEAR[id].classes.includes(cls) &&
      (cls !== "poszukiwaczka" || GEAR[id].kind === "bicz"),
  );

/** Zestaw klasy na start: broń startowa, reszta pusta, pas pusty. */
export function defaultLoadout(cls) {
  return { bron: startWeapon(cls) || null, reka: null, stroj: null, amulet: null, pas: Array(BELT_SIZE).fill(null) };
}

/** Stan kopalni nowej farmy (przed otwarciem): rzeczy startowe w Skrzyni górniczej, stary kilof Wujka. */
export function defaultMine() {
  return {
    unlocked: false,
    best: 0,
    runs: 0,
    bosses: 0,
    goatsSaved: 0,
    mothsShooed: 0,
    // Przegonieni mieszkańcy miejsca eventu (Neonowo): { reklama: 4, …, boss: 1 } — do zadań eventu.
    shooed: {},
    earned: 0,
    lastRunDay: 0,
    pick: 0,
    stash: Object.fromEntries(START_GEAR.map((id) => [id, 1])),
    loadouts: Object.fromEntries(CLASS_IDS.map((cls) => [cls, defaultLoadout(cls)])),
    premium: {},
    // Bronie za Dziupaki (punkt 6.13): ile użyć zostało każdej z półki „Bronie na wyprawę” w Kuźni.
    uses: {},
    cls: null,
    // Miejsca wypraw (K5b): wybrane miejsce i rekordy miejsc innych niż kopalnia (rekord kopalni — `best`).
    place: "kopalnia",
    places: {},
    // Wygląd z Sowiego Butiku (K8): kupione (`looks`) i zdjęte w Przedsionku (`looksOff`).
    looks: [],
    looksOff: [],
    // Koszyk na drogę (etap 4, KU4): danie z plecaka wybrane na następną wyprawę (klucz `danie:…`) albo null.
    meal: null,
    run: null,
    last: null,
  };
}

// Liczniki z zapisu: tylko dodatnie liczby całkowite.
function normalizeCounts(items) {
  const result = {};
  for (const [key, value] of Object.entries(isObject(items) ? items : {})) {
    const amount = count(value);
    if (amount > 0) result[key] = amount;
  }
  return result;
}

// Użycia broni za Dziupaki z zapisu: dodatnie liczby całkowite, znane bronie najwyżej `USES_MAX` (inne klucze
// zostają — „nic nie ginie”).
function normalizeUses(raw) {
  const result = normalizeCounts(raw);
  for (const [id, value] of Object.entries(result)) if (GEAR[id]?.uses) result[id] = Math.min(USES_MAX, value);
  return result;
}

// Ekwipunek klasy z zapisu: rzecz pasująca do miejsca i klasy, inaczej startowa (broń zawsze jest); pas — tylko
// znane mikstury.
function normalizeLoadout(cls, raw) {
  const base = defaultLoadout(cls);
  if (!isObject(raw)) return base;
  const result = { ...raw };
  for (const slot of SLOTS) {
    const id = raw[slot];
    result[slot] =
      id === null || id === undefined ? base[slot] : GEAR[id]?.slot === slot && canUse(cls, id) ? id : base[slot];
  }
  if (!result.bron) result.bron = base.bron;
  const pas = Array.isArray(raw.pas) ? raw.pas : [];
  result.pas = Array.from({ length: BELT_SIZE }, (_, index) => (POTIONS[pas[index]] ? pas[index] : null));
  return result;
}

// Trwająca wyprawa z zapisu (znana klasa, poziomy, wydarzenie, oferta Iskierek) albo null.
function normalizeRun(raw) {
  if (!isObject(raw) || !CLASS_IDS.includes(raw.cls)) return null;
  const cleared = isObject(raw.cleared) ? raw.cleared : {};
  const event = isObject(raw.event) && EVENTS[raw.event.kind] ? { ...raw.event, done: Boolean(raw.event.done) } : null;
  const offer = isObject(raw.offer)
    ? { ...raw.offer, choices: strings(raw.offer.choices).filter((id) => SPARKS[id]) }
    : null;
  return {
    ...raw,
    no: Math.max(1, count(raw.no)),
    level: count(raw.level),
    hp: count(raw.hp),
    loot: normalizeCounts(raw.loot),
    gear: strings(raw.gear).filter((id) => GEAR[id]),
    fossils: strings(raw.fossils).filter((id) => FOSSILS[id]),
    moths: count(raw.moths),
    bosses: count(raw.bosses),
    goats: count(raw.goats),
    deepest: count(raw.deepest),
    bestBefore: count(raw.bestBefore),
    boss: { misses: count(raw.boss?.misses) },
    lastEvent: EVENTS[raw.lastEvent] ? raw.lastEvent : null,
    event,
    sparks: strings(raw.sparks).filter((id) => SPARKS[id]),
    // Pąki Sowiego Drzewka z chwili zejścia (P7).
    tree: strings(raw.tree).filter((id) => BUDS[id]),
    offer: offer?.choices.length ? offer : null,
    cleared: {
      rocks: ints(cleared.rocks),
      foes: ints(cleared.foes),
      chests: ints(cleared.chests),
      pickups: ints(cleared.pickups),
    },
    loadout: normalizeLoadout(raw.cls, raw.loadout),
    chest: Number.isFinite(Number(raw.chest)) && Number(raw.chest) > 0 ? Number(raw.chest) : 1,
    helper: Boolean(raw.helper),
    place: playable(raw.place) ? raw.place : "kopalnia",
    day: count(raw.day),
    // Koszyk na drogę (KU4): danie zjedzone przy zejściu — działa do końca wyprawy.
    meal: isMealKey(raw.meal) ? raw.meal : null,
    // Przychodnia „Anty-Bul”: zabieg z dnia zejścia — działa do końca wyprawy.
    cure: CURES[raw.cure] ? raw.cure : null,
  };
}

/** Czy miejsce `id` jest w grze (nie „wkrótce”). */
const playable = (id) => Boolean(PLACES[id]) && !PLACES[id].soon;

// Rekordy miejsc wypraw poza kopalnią (najgłębszy poziom, wyprawy, bossowie).
function normalizePlaces(raw) {
  const result = {};
  for (const id of Object.keys(PLACES)) {
    if (id === "kopalnia" || !isObject(raw?.[id])) continue;
    result[id] = { best: count(raw[id].best), runs: count(raw[id].runs), bosses: count(raw[id].bosses) };
  }
  return result;
}

/** Normalizacja stanu kopalni z zapisu: brakujące pola — domyślne, liczby w granicach, nieznane pola zostają. */
export function normalizeMine(raw) {
  const base = defaultMine();
  if (!isObject(raw)) return base;
  const stash = normalizeCounts(raw.stash);
  for (const id of START_GEAR) stash[id] = Math.max(1, stash[id] || 0);
  const loadouts = isObject(raw.loadouts) ? raw.loadouts : {};
  return {
    ...raw,
    unlocked: Boolean(raw.unlocked),
    best: count(raw.best),
    runs: count(raw.runs),
    bosses: count(raw.bosses),
    goatsSaved: count(raw.goatsSaved),
    mothsShooed: count(raw.mothsShooed),
    shooed: normalizeCounts(raw.shooed),
    earned: count(raw.earned),
    lastRunDay: count(raw.lastRunDay),
    pick: Math.min(4, count(raw.pick)),
    stash,
    loadouts: {
      ...loadouts,
      ...Object.fromEntries(CLASS_IDS.map((cls) => [cls, normalizeLoadout(cls, loadouts[cls])])),
    },
    premium: normalizeCounts(raw.premium),
    uses: normalizeUses(raw.uses),
    cls: CLASS_IDS.includes(raw.cls) ? raw.cls : null,
    place: playable(raw.place) ? raw.place : "kopalnia",
    places: normalizePlaces(raw.places),
    looks: strings(raw.looks).filter((id) => LOOKS[id]),
    looksOff: strings(raw.looksOff).filter((id) => LOOKS[id]),
    meal: isMealKey(raw.meal) ? raw.meal : null,
    run: normalizeRun(raw.run),
    last: isObject(raw.last) ? raw.last : null,
  };
}

/** Normalizacja `state.adventure` (dziś null, od drugiego etapu obiekt kopalni). */
export function normalizeAdventure(raw) {
  if (!isObject(raw)) return null;
  return { ...raw, mine: normalizeMine(raw.mine) };
}

/** Stan kopalni (tworzy go przy pierwszym użyciu — stare zapisy mają `adventure: null`). */
export function mineOf(state) {
  if (!isObject(state.adventure)) state.adventure = {};
  if (!isObject(state.adventure.mine)) state.adventure.mine = defaultMine();
  return state.adventure.mine;
}

// Czy kopalnia jest otwarta (list Wujka w dniu 29 albo Ranga 2) — od etapu K6 w sim/economy.js (razem z kopalnią
// otwiera się Kuźnia i gablota w Stolarni); tu — ten sam eksport dla reszty gry.
export { mineOpen };

/** Otwarcie kopalni (list Wujka z kluczem i starym kilofem). → true, gdy właśnie się otworzyła. */
export function unlockMine(state) {
  const mine = mineOf(state);
  if (mine.unlocked) return false;
  mine.unlocked = true;
  return true;
}

// ---------- Ekwipunek ----------

/** Wygląd z Sowiego Butiku (K8): czy rzecz `id` jest kupiona i założona (nie zdjęta w Przedsionku). */
export const lookOn = (mine, id) => (mine.looks || []).includes(id) && !(mine.looksOff || []).includes(id);

/**
 * Wygląd na wyprawie klasą `cls`: { hat — założona czapka tej klasy albo null, lamp — Lampa-humbak, rocket —
 * Wagonik-rakieta }. Czapki są tylko dla swoich klas (klasy premium mają własny strój).
 */
export function activeLook(mine, cls) {
  const hat = Object.keys(LOOKS).find((id) => LOOKS[id].kind === "czapka" && LOOKS[id].classes.includes(cls));
  return {
    hat: hat && lookOn(mine, hat) ? hat : null,
    lamp: lookOn(mine, "wyglad:lampa-humbak"),
    rocket: lookOn(mine, "wyglad:wagonik-rakieta"),
  };
}

/** Załóż / zdejmij kupiony wygląd `id`. → { ok, id, on } albo powód „brak-przedmiotu”. */
export function toggleLook(state, id) {
  const mine = mineOf(state);
  if (!Array.isArray(mine.looks)) mine.looks = [];
  if (!Array.isArray(mine.looksOff)) mine.looksOff = [];
  if (!LOOKS[id] || !mine.looks.includes(id)) return { ok: false, reason: "brak-przedmiotu" };
  const on = mine.looksOff.includes(id);
  mine.looksOff = on ? mine.looksOff.filter((item) => item !== id) : [...mine.looksOff, id];
  return { ok: true, id, on };
}

/**
 * Wygląd kupiony w Sowim Butiku (dziennik `kupione` — identyfikatory rzeczy): dopisuje do `mine.looks` te, których
 * jeszcze nie ma (od razu założone). → lista dopisanych kluczy. Odbiór można powtarzać — dziennik jest „na zawsze”.
 */
export function claimButikLooks(state, ids) {
  const added = [];
  for (const id of ids || []) {
    const key = LOOK_BUTIK[id];
    if (!key) continue;
    const mine = mineOf(state);
    if (!Array.isArray(mine.looks)) mine.looks = [];
    if (mine.looks.includes(key)) continue;
    mine.looks.push(key);
    added.push(key);
  }
  return added;
}

/**
 * Czy Sówka ma rzecz `id` (rzeczy za Wypluffki — póki mają wyprawy / uderzenia, bronie za Dziupaki — póki mają użycia,
 * mikstury — póki są w Skrzyni).
 */
export function owns(mine, id) {
  if (GEAR[id]?.premium) return (mine.premium[id] || 0) > 0;
  if (GEAR[id]?.uses) return usesLeft(mine, id) > 0;
  return (mine.stash[id] || 0) > 0;
}

/** Ile użyć zostało broni za Dziupaki `id` (punkt 6.13; inne rzeczy — 0). */
export function usesLeft(mine, id) {
  return GEAR[id]?.uses ? mine.uses?.[id] || 0 : 0;
}

// Klasy zdobyte w Sowich Eventach (`CLASSES[cls].nagroda`) — nie ma ich w zapisie Farmy, bo prawdą są nagrody w profilu
// (`eventy.nagrody`); ustawia je main.js.
let rewardClasses = new Set();

/** Zdobyte klasy-nagrody: lista identyfikatorów (nieznane i zwykłe klasy są pomijane). */
export function setRewardClasses(ids = []) {
  rewardClasses = new Set(ids.filter((cls) => CLASSES[cls]?.nagroda));
}

/**
 * Ile wypraw zostało klasie premium `cls` (zapas `klasa:<id>`); klasy podstawowe i zdobyta klasa-nagroda — bez końca
 * (Infinity), niezdobyta — 0.
 */
export function classRuns(mine, cls) {
  if (CLASSES[cls]?.nagroda) return rewardClasses.has(cls) ? Infinity : 0;
  if (!CLASSES[cls]?.premium) return Infinity;
  return mine.premium?.[classKey(cls)] || 0;
}

/** Czy można wybrać klasę `cls`: podstawowa — zawsze, premium — gdy ma jeszcze wyprawy, nagroda — gdy zdobyta. */
export const classReady = (mine, cls) => Boolean(CLASSES[cls]) && classRuns(mine, cls) > 0;

/**
 * Siła najlepszej broni z Kuźni (bez rzeczy za Wypluffki), którą Sówka ma i którą klasa `cls` może nosić (najmniej 1);
 * klasy premium i klasa-nagroda nie mają broni z Kuźni — liczy się najlepsza broń dowolnej klasy (rozdz. 6.5).
 */
export function forgedPower(mine, cls) {
  let best = 1;
  const any = isSpecialClass(cls);
  for (const [id, gear] of Object.entries(GEAR)) {
    if (gear.slot !== "bron" || gear.premium || !gear.power || !(mine.stash[id] > 0)) continue;
    if (any || gear.classes.includes(cls)) best = Math.max(best, gear.power);
  }
  return best;
}

/** Najlepsza zwykła broń klasy w Skrzyni górniczej (po zużyciu Packi / Kapcia); bez niej — broń startowa. */
export function bestWeapon(mine, cls) {
  let best = startWeapon(cls);
  let power = 0;
  for (const [id, gear] of Object.entries(GEAR)) {
    if (gear.slot !== "bron" || gear.premium || !canUse(cls, id) || !(mine.stash[id] > 0)) continue;
    const value = gear.power || (gear.forged ? forgedPower(mine, cls) : 1);
    if (value > power) {
      best = id;
      power = value;
    }
  }
  return best || null;
}

/**
 * Założenie rzeczy `id` (albo zdjęcie — `id` null) w slocie `slot` zestawu klasy `cls` (slot "pas" — z `index` 0–2).
 * Tylko poza wyprawą (na poziomie 0). → { ok } albo { ok: false, reason }.
 */
export function equip(state, cls, slot, id, index = 0) {
  const mine = mineOf(state);
  if (!CLASS_IDS.includes(cls)) return { ok: false, reason: "nie-klasa" };
  if (mine.run) return { ok: false, reason: "w-wyprawie" };
  const loadout = mine.loadouts[cls];
  if (slot === "pas") {
    if (!Number.isInteger(index) || index < 0 || index >= BELT_SIZE) return { ok: false, reason: "zly-slot" };
    if (id !== null && !POTIONS[id]) return { ok: false, reason: "zly-slot" };
    if (id !== null && !owns(mine, id)) return { ok: false, reason: "brak-przedmiotu" };
    loadout.pas[index] = id;
    return { ok: true };
  }
  if (!SLOTS.includes(slot)) return { ok: false, reason: "zly-slot" };
  if (id === null) {
    loadout[slot] = slot === "bron" ? startWeapon(cls) : null;
    return { ok: true };
  }
  if (GEAR[id]?.slot !== slot) return { ok: false, reason: "zly-slot" };
  if (!canUse(cls, id)) return { ok: false, reason: "inna-klasa" };
  if (!owns(mine, id)) return { ok: false, reason: "brak-przedmiotu" };
  loadout[slot] = id;
  return { ok: true };
}

/** Wybór klasy na poziomie 0 (Sówka od razu zakłada strój klasy — rozdz. 6.4; klasa premium — gdy ma wyprawy). */
export function chooseClass(state, cls) {
  const mine = mineOf(state);
  if (!CLASS_IDS.includes(cls)) return { ok: false, reason: "nie-klasa" };
  if (mine.run) return { ok: false, reason: "w-wyprawie" };
  if (!classReady(mine, cls)) return { ok: false, reason: "klasa-w-butiku" };
  mine.cls = cls;
  return { ok: true, outfit: CLASSES[cls].outfit };
}

// ---------- Miejsca wypraw (K5b) ----------

/** Rekord miejsca `id`: kopalnia — `mine.best`, inne — `mine.places[id].best` (0, gdy jeszcze tam nie było wyprawy). */
export function placeBest(mine, id) {
  return id === "kopalnia" ? mine.best : mine.places?.[id]?.best || 0;
}

// Miejsce eventu (`PLACES[id].event`, np. Neonowo) otwarte teraz — nie ma go w zapisie; ustawia je main.js.
let eventPlace = null;

/** Otwiera miejsce działającego eventu (`id` z `PLACES` z polem `event`) albo je zamyka (null). */
export function setEventPlace(id = null) {
  eventPlace = PLACES[id]?.event ? id : null;
}

/** Czy miejsce `id` jest otwarte: w grze i rekord kopalni co najmniej `open`; miejsce eventu — póki trwa event. */
export function placeOpen(mine, id) {
  if (PLACES[id]?.event) return eventPlace === id;
  return playable(id) && mine.best >= PLACES[id].open;
}

/**
 * Dokąd Sówka może dziś iść: miejsca kopalni (gdy kopalnia jest otwarta) i miejsce eventu — do niego zjeżdża windą
 * także wcześniej. Pierwsze na liście to miejsce, które zostaje, gdy wybrane jest zamknięte.
 */
export const openPlaces = (state) =>
  Object.keys(PLACES).filter((id) => (PLACES[id].event || mineOpen(state)) && placeOpen(mineOf(state), id));

/** Miejsce następnej wyprawy: wybrane, a gdy jest zamknięte (np. event się skończył) — pierwsze otwarte. */
export function nextPlace(state) {
  const open = openPlaces(state);
  const { place } = mineOf(state);
  return open.includes(place) ? place : open[0] || "kopalnia";
}

/** Wybór miejsca dzisiejszej wyprawy (w Przedsionku, przed zejściem). → { ok } albo { ok: false, reason }. */
export function choosePlace(state, id) {
  const mine = mineOf(state);
  if (!PLACES[id]) return { ok: false, reason: "nic-tu-nie-ma" };
  if (mine.run) return { ok: false, reason: "w-wyprawie" };
  if (!openPlaces(state).includes(id)) return { ok: false, reason: "miejsce-zamkniete" };
  mine.place = id;
  return { ok: true };
}

// ---------- Koszyk na drogę (etap 4, KU4; Analiza 10, rozdz. 4.6) ----------

/** Czy klucz to danie z kuchni (znany przepis w katalogu). */
export const isMealKey = (key) => typeof key === "string" && key.startsWith("danie:") && Boolean(itemInfo(key).recipe);

/**
 * Bonusy dania `key` na wyprawie (wartości z data/recipes.js dla jego jakości): { hp (połówki serduszka), speed, damage,
 * cooldown, chest, loot (ułamki), light (kafelki), ore (szansa na +1 rudy), regen (½ serduszka co tyle poziomów; 0 —
 * brak) }. Bez dania — same zera.
 */
export function mealBoosts(key) {
  const result = Object.fromEntries(MEAL_EFFECT_IDS.map((id) => [id, 0]));
  if (!isMealKey(key)) return result;
  const info = itemInfo(key);
  for (const effect of info.recipe.effects) result[effect] += effectValue(effect, info.quality);
  return result;
}

/**
 * Wybór dania do Koszyka na drogę w Przedsionku (`key` — danie z plecaka; null — bez dania). Danie zostaje
 * w plecaku do „Schodzę!”. → { ok, meal } albo { ok: false, reason }.
 */
export function chooseMeal(state, key) {
  const mine = mineOf(state);
  if (key === null) {
    mine.meal = null;
    return { ok: true, meal: null };
  }
  if (!isMealKey(key)) return { ok: false, reason: "zablokowane" };
  if (countOf(state.bag, key) < 1) return { ok: false, reason: "brak-przedmiotu" };
  mine.meal = key;
  return { ok: true, meal: key };
}

/**
 * Dania w plecaku do Koszyka na drogę: [{ key, count }] w kolejności przepisów z katalogu, przy tym samym przepisie
 * najpierw lepsza jakość.
 */
export function bagMeals(state) {
  const order = (key) => {
    const info = itemInfo(key);
    return RECIPE_IDS.indexOf(info.recipe.id) * 10 - info.quality;
  };
  return Object.entries(state.bag || {})
    .filter(([key, count]) => isMealKey(key) && count > 0)
    .sort((a, b) => order(a[0]) - order(b[0]))
    .map(([key, count]) => ({ key, count }));
}

/** Danie w Koszyku na drogę, jeśli jest jeszcze w plecaku (inaczej null). */
export const packedMeal = (state) => {
  const meal = mineOf(state).meal;
  return meal && countOf(state.bag, meal) > 0 ? meal : null;
};

/**
 * Cechy Sówki w wyprawie: klasa + założone rzeczy (tylko te, które Sówka ma i których klasa może używać — inaczej
 * broń startowa) + Iskierki + pąki Sowiego Drzewka (`buds` — od P7; działają tylko te ogólne i z konaru tej klasy)
 * + danie z Koszyka na drogę (`meal`) i zabieg dnia z przychodni (`cure`).
 * Zdrowie w połówkach serduszka.
 */
export function heroStats(mine, cls, loadout = mine.loadouts[cls], sparks = [], buds = [], meal = null, cure = null) {
  const klass = CLASSES[cls];
  // Przychodnia „Anty-Bul”: zabieg dnia (serduszko, siła, światło, szybkość, ruda) — łączy się z daniem i resztą.
  const care = cureBoosts(cure);
  // Koszyk na drogę (KU4): danie zjedzone przy zejściu — małe bonusy, łączą się z Iskierkami i drzewkiem.
  const food = mealBoosts(meal);
  const pick = (slot) => {
    const id = loadout?.[slot];
    return id && GEAR[id]?.slot === slot && canUse(cls, id) && owns(mine, id) ? GEAR[id] : null;
  };
  const weapon = pick("bron") || GEAR[startWeapon(cls)];
  const hand = pick("reka") || {};
  const outfit = pick("stroj") || {};
  const amulet = pick("amulet") || {};
  const has = (id) => sparks.includes(id);
  const tree = treeBoosts(buds, cls);
  // Packa, Kapeć i bronie za Dziupaki — wielokrotność najlepszej broni z Kuźni (`strength`), bronie klas premium — jak
  // ona (`forged`).
  const power = weapon.strength
    ? forgedPower(mine, cls) * weapon.strength
    : weapon.forged
      ? forgedPower(mine, cls)
      : weapon.power || 1;
  return {
    cls,
    weapon: weapon.id,
    maxHp: (klass.hearts + (outfit.hearts || 0) + (has("serduszko") ? 1 : 0)) * 2 + tree.hp + food.hp + care.hp,
    // Kowadełko (nagroda Bogny, P4b-2): +1 do obrażeń po wszystkich mnożnikach.
    damage:
      power * klass.damage * (has("sila") ? 1.2 : 1) * (1 + tree.damage) * (1 + food.damage) * (1 + care.damage) +
      (amulet.damage || 0),
    range:
      (weapon.range || 1) +
      (has("armata") && (weapon.kind === "armatka" || weapon.kind === "popcorn") ? 1 : 0) +
      (weapon.kind === "rozdzka" ? tree.range : 0),
    // Broń z dystansu: pocisk w locie (`shot` — jak wygląda: gwiazdka, pył, konfetti, kropla, kapeć, bańka, brokat,
    // popcorn, liść).
    ranged: Boolean(weapon.ranged),
    shot: weapon.ranged ? weapon.kind : null,
    // Bronie za Dziupaki (punkt 6.13): drugie trafienie (`effect`), jego siła (`side` × obrażenia), promień kółka
    // brokatu (`burst`) i liczba ziarenek popcornu (`extra`) — sim/combat.js.
    effect: weapon.effect || null,
    side: weapon.side || 0,
    burst: weapon.radius || 0,
    // Strzelba na skarpetki: ile skarpetek leci po bokach środkowej (z Iskierką „Druga para” — o dwie więcej).
    extra: (weapon.extra || 0) + (has("druga-para") && weapon.kind === "strzelba" ? 2 : 0),
    pull: weapon.pull ? Math.max(has("lasso") ? 4 : weapon.pull, tree.pull) : 0,
    pierce: Math.max(weapon.pierce || 1, has("pyl") && weapon.kind === "pyl" ? 2 : 1),
    block: hand.block || 0,
    stars: (ABILITIES["gwiezdny-deszcz"].stars || 6) + (hand.stars || 0) + tree.stars,
    cooldown: (1 - (outfit.cooldown || 0)) * (has("odnowienie") ? 0.8 : 1) * (1 - tree.cooldown) * (1 - food.cooldown),
    loot: klass.loot + (outfit.loot || 0) + tree.loot + food.loot,
    chest: klass.chest + (has("skrzynki") ? 0.25 : 0) + tree.chest + food.chest,
    light: 3 + (weapon.light || 0) + (hand.light || 0) + (has("oczy") ? 2 : 0) + food.light + care.light,
    speed: 1 + (amulet.speed || 0) + (has("skrzydla") ? 0.2 : 0) + tree.speed + food.speed + care.speed,
    noSleep: Boolean(amulet.noSleep),
    goat: (amulet.goat || 0) + tree.goat,
    compass: Boolean(hand.compass),
    potionBonus: (has("mikstura") ? 1 : 0) + tree.potion,
    oreBonus: (has("ruda") ? 1 : 0) + tree.ore,
    firstHitFree: has("tarcza") || tree.firstHitFree > 0,
    bounce: has("odbicie") || tree.bounce > 0,
    ability: klass.ability,
    // Sowie Drzewko (P7): zasięg Huraganu (+kafelki), użycia umiejętności „raz na poziom”, część łupów zostająca po
    // omdleniu ponad połowę, zniżka u Kreta Wiesława, Iskierki do wyboru.
    radius: tree.radius,
    perLevel: 1 + tree.perLevel,
    keep: tree.keep,
    merchant: tree.merchant,
    sparkChoices: SPARK_CHOICES + tree.sparks,
    // Deszczyk (Sowa-Ogrodniczka-Ninja): sekundy snu przeciwników (+2 z Iskierką „Ulewa”).
    sleep: (ABILITIES.deszczyk.sleep || 4) + (has("ulewa") ? 2 : 0),
    premium: Boolean(klass.premium),
    // Koszyk na drogę (KU4): danie, szansa na +1 rudy z kamienia, ½ serduszka co `regen` poziomów (0 — brak).
    meal: isMealKey(meal) ? meal : null,
    // Ta sama szansa rośnie po piłowaniu pazurków w przychodni.
    oreChance: Math.min(1, food.ore + care.ore),
    regen: food.regen,
  };
}

// ---------- Wyprawa ----------

/**
 * Czy można dziś zejść: kopalnia otwarta (albo trwa event z własnym miejscem), bez wyprawy w toku, jedna wyprawa na dzień
 * gry (decyzja z 2026-12-02).
 */
export function canStartRun(state) {
  const mine = mineOf(state);
  if (!openPlaces(state).length) return { ok: false, reason: "kopalnia-zamknieta" };
  if (mine.run) return { ok: false, reason: "w-wyprawie" };
  if (mine.lastRunDay >= state.day) return { ok: false, reason: "juz-dzis" };
  return { ok: true };
}

/** Ziarno poziomu `level` wyprawy `run`. */
export const levelKey = (state, run, level = run.level) =>
  `farma:${state.seed}:${run.place && run.place !== "kopalnia" ? run.place : "kopalnia"}:${run.no}:${level}`;

/**
 * „Schodzę!” — początek wyprawy klasą `cls` z jej zestawem: broń za Wypluffki na wyprawy zużywa jedną wyprawę,
 * zapisuje się dzień (jedna wyprawa dziennie) i Sówka zjeżdża na poziom 1. → { ok, run, level } albo { ok: false }.
 */
export function startRun(state, cls = mineOf(state).cls, place = nextPlace(state)) {
  const check = canStartRun(state);
  if (!check.ok) return check;
  if (!CLASS_IDS.includes(cls)) return { ok: false, reason: "nie-klasa" };
  const mine = mineOf(state);
  if (!openPlaces(state).includes(place)) return { ok: false, reason: "miejsce-zamkniete" };
  if (!classReady(mine, cls)) return { ok: false, reason: "klasa-w-butiku" };
  // Zjazd windą do miejsca eventu nie otwiera kopalni — na nią Sówka dalej czeka na list Wujka.
  if (!PLACES[place].event) mine.unlocked = true;
  mine.cls = cls;
  mine.place = place;
  const loadout = normalizeLoadout(cls, mine.loadouts[cls]);
  // Rzeczy, których Sówka już nie ma (np. zużyta broń za Wypluffki), wracają do startowych.
  for (const slot of SLOTS)
    if (loadout[slot] && !owns(mine, loadout[slot])) loadout[slot] = slot === "bron" ? startWeapon(cls) : null;
  loadout.pas = loadout.pas.map((id) => (id && owns(mine, id) ? id : null));
  mine.loadouts[cls] = loadout;
  // Sowie Drzewko (P7): pąki działają do końca wyprawy w takim ustawieniu, w jakim były przy zejściu.
  const buds = runBuds(state, cls);
  // Koszyk na drogę (KU4): Sówka zjada wybrane danie przy zejściu (jedno z plecaka) — działa do końca wyprawy. Gdy
  // w plecaku nie ma już takiego dania, wybór znika.
  const meal = packedMeal(state);
  if (meal) takeFrom(state.bag, meal, 1);
  if (!packedMeal(state)) mine.meal = null;
  const cure = activeCure(state);
  const stats = heroStats(mine, cls, loadout, [], buds, meal, cure);
  const weapon = GEAR[loadout.bron];
  if (weapon?.premium === "runs") {
    mine.premium[weapon.id] -= 1;
    if (mine.premium[weapon.id] <= 0) delete mine.premium[weapon.id];
  }
  // Klasa premium: zejście z poziomu 0 zużywa jedną wyprawę z zapasu (rozdz. 6.5); działa do końca tej wyprawy.
  const premiumClass = Boolean(CLASSES[cls].premium);
  if (premiumClass) {
    const key = classKey(cls);
    mine.premium[key] -= 1;
    if (mine.premium[key] <= 0) delete mine.premium[key];
  }
  mine.runs += 1;
  mine.lastRunDay = state.day;
  // Kózka-górniczka (K5): od 5 uratowanych kózek — co druga wyprawa (z ziarna wyprawy).
  const helper =
    mine.goatsSaved >= GOAT.helperFrom &&
    createRng(`farma:${state.seed}:kopalnia:${mine.runs}:kozka-gorniczka`).chance(GOAT.helperChance);
  mine.run = normalizeRun({
    no: mine.runs,
    cls,
    level: 0,
    hp: stats.maxHp,
    loot: {},
    deepest: 0,
    bestBefore: placeBest(mine, place),
    place,
    boss: { misses: 0 },
    loadout: { ...loadout, pas: [...loadout.pas] },
    // Broń za Wypluffki zużyta przy zejściu działa do końca tej wyprawy.
    premiumWeapon: weapon?.premium === "runs" ? weapon.id : null,
    premiumClass,
    helper,
    day: state.day,
    tree: buds,
    meal,
    cure,
  });
  const level = descend(state).level;
  return { ok: true, run: mine.run, level };
}

/** Cechy Sówki w trwającej wyprawie (broń za Wypluffki zużyta przy zejściu liczy się do końca wyprawy). */
export function runStats(state) {
  const mine = mineOf(state);
  const run = mine.run;
  if (!run) return null;
  const premium = run.premiumWeapon;
  const view = premium
    ? { ...mine, premium: { ...mine.premium, [premium]: Math.max(1, mine.premium[premium] || 0) } }
    : mine;
  return heroStats(view, run.cls, run.loadout, run.sparks, run.tree, run.meal, run.cure);
}

// Przy tylu uderzeniach / rzutach Packą albo Kapciem (i użyciach broni za Dziupaki) gra raz mówi „zostały …” (bez
// okienek).
export const HIT_WARN = 3;

/**
 * Jedno uderzenie Packą na muchy albo rzut Kapciem w wyprawie (rzeczy za Wypluffki na uderzenia) albo jedno użycie
 * broni za Dziupaki (`uses` — punkt 6.13): ubywa jedna sztuka zapasu (`mine.premium`) albo jedno użycie
 * (`mine.uses`); po ostatnim w łapce zostaje najlepsza zwykła broń klasy (`bestWeapon`) — także w zestawie na poziomie
 * 0. → { ok, id, left, warn, usedUp, weapon } albo { ok: false, reason }.
 */
export function spendHit(state) {
  const mine = mineOf(state);
  const run = mine.run;
  if (!run) return { ok: false, reason: "brak-wyprawy" };
  const weapon = GEAR[run.loadout.bron];
  const pack = Boolean(weapon?.uses);
  if (weapon?.premium !== "hits" && !pack) return { ok: false, reason: "nic-tu-nie-ma" };
  const counts = pack ? (mine.uses ||= {}) : mine.premium;
  const left = Math.max(0, (counts[weapon.id] || 0) - 1);
  if (left > 0) counts[weapon.id] = left;
  else delete counts[weapon.id];
  const usedUp = left <= 0;
  if (usedUp) {
    run.loadout.bron = bestWeapon(mine, run.cls);
    if (mine.loadouts[run.cls]?.bron === weapon.id) mine.loadouts[run.cls].bron = run.loadout.bron;
  }
  return { ok: true, id: weapon.id, left, warn: left === HIT_WARN, usedUp, weapon: run.loadout.bron };
}

/**
 * Rzecz kopalni z Sowiego Banku (zapasy — etap K8 i klasy premium): mikstury do Skrzyni górniczej, rzeczy za
 * Wypluffki na wyprawy / uderzenia i wyprawy klasy premium (`klasa:<id>`) — do licznika `mine.premium`.
 * → { ok, id, count, left } albo { ok: false, reason }.
 */
export function grantMineItem(state, id, amount) {
  const value = Math.floor(Number(amount) || 0);
  if (value <= 0) return { ok: false, reason: "zablokowane" };
  const mine = mineOf(state);
  const cls = id.startsWith("klasa:") ? id.slice(6) : null;
  if (cls ? CLASSES[cls]?.premium : GEAR[id]?.premium) {
    mine.premium[id] = (mine.premium[id] || 0) + value;
    return { ok: true, id, count: value, left: mine.premium[id] };
  }
  if (POTIONS[id]) {
    mine.stash[id] = (mine.stash[id] || 0) + value;
    return { ok: true, id, count: value, left: mine.stash[id] };
  }
  return { ok: false, reason: "zablokowane" };
}

/**
 * Wydarzenie poziomu `level` (rozdz. 5): na poziomach podzielnych przez 5 — boss z szansą 40%, na pewno po dwóch
 * takich poziomach bez bossa; od poziomu 3 — ok. 1 na 3 poziomy inne wydarzenie, nigdy to samo dwa razy z rzędu.
 * Zmienia licznik pecha w `run` — wywoływane raz, przy wejściu na poziom.
 */
export function rollEvent(run, level, key) {
  const rng = createRng(`${key}:wydarzenie`);
  // Neonowo: na poziomie przed Prezesem Tosterem zawsze stoi fontanna (pełne serduszka i Iskierka przed walką).
  if (PLACE_BOSS[run.place]?.always && (level + 1) % BOSS.every === 0) return { kind: "zrodelko", done: false };
  if (level > 0 && level % BOSS.every === 0) {
    if (PLACE_BOSS[run.place]?.always || run.boss.misses >= BOSS.pity || rng.chance(BOSS.chance)) {
      run.boss.misses = 0;
      return { kind: "boss", done: false };
    }
    run.boss.misses += 1;
  }
  if (level < EVENT_FROM || !rng.chance(EVENT_CHANCE)) return null;
  const place = run.place || "kopalnia";
  const zone = zoneOf(level, place);
  const eligible = EVENT_IDS.filter((id) => {
    const entry = EVENTS[id];
    return (
      entry.weight > 0 &&
      id !== run.lastEvent &&
      (!entry.zones || entry.zones.includes(zone.id)) &&
      (!entry.places || entry.places.includes(place))
    );
  });
  const kind = pickWeighted(rng, Object.fromEntries(eligible.map((id) => [id, EVENTS[id].weight])));
  const event = { kind, done: false };
  if (kind === "zagadka") event.order = rng.shuffle([...PUZZLE_SYMBOLS]);
  return event;
}

/** Zejście drabiną: następny poziom (Zawalony tunel — o dwa w dół), nowe wydarzenie, rekord. */
export function descend(state) {
  const mine = mineOf(state);
  const run = mine.run;
  if (!run) return { ok: false, reason: "brak-wyprawy" };
  const skip = run.event?.kind === "tunel" ? EVENTS.tunel.skip : 1;
  const before = run.level;
  run.level += run.level === 0 ? 1 : skip;
  // Koszyk na drogę (KU4) — „odpoczynek”: ½ serduszka przy zejściu na co N-ty poziom (bez pierwszego zejścia).
  const every = before > 0 ? runStats(state).regen : 0;
  let rest = 0;
  if (every && Math.floor(run.level / every) > Math.floor(before / every)) {
    const max = runStats(state).maxHp;
    rest = Math.min(1, Math.max(0, max - run.hp));
    run.hp += rest;
  }
  run.deepest = Math.max(run.deepest, run.level);
  let decor = [];
  if (run.place && run.place !== "kopalnia") {
    // Rekord miejsca (K5b) — od razu, jak w kopalni.
    const record = (mine.places[run.place] ||= { best: 0, runs: 0, bosses: 0 });
    record.best = Math.max(record.best, run.level);
  } else {
    mine.best = Math.max(mine.best, run.level);
    // Ozdoby za rekord głębokości (F13) — od razu (także dla rekordów sprzed F13).
    decor = awardDepthDecor(state, mine.best);
  }
  run.event = rollEvent(run, run.level, levelKey(state, run));
  if (run.event) run.lastEvent = run.event.kind;
  run.cleared = { rocks: [], foes: [], chests: [], pickups: [] };
  run.offer = null;
  // Szansa na skrzynkę ustalona przy wejściu (Iskierka wybrana na tym poziomie nie zmienia już jego układu).
  run.chest = runStats(state).chest;
  return { ok: true, level: run.level, event: run.event, decor, rest };
}

// ---------- Generator poziomu ----------

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

// Losowanie identyfikatora z wagami (zerowe wagi odpadają).
function pickWeighted(rng, weights) {
  const entries = Object.entries(weights).filter(([, weight]) => weight > 0);
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = rng.next() * total;
  for (const [id, weight] of entries) {
    roll -= weight;
    if (roll < 0) return id;
  }
  return entries[entries.length - 1]?.[0] ?? null;
}

/** Odległości (kroki w 4 kierunkach) od `start` po kafelkach, przez które `pass(x, y)` pozwala przejść. */
export function distances(level, start, pass = (x, y) => level.tiles[y * level.w + x] === 1) {
  const result = new Int32Array(level.w * level.h).fill(-1);
  const queue = [start.y * level.w + start.x];
  result[queue[0]] = 0;
  for (let head = 0; head < queue.length; head += 1) {
    const cell = queue[head];
    const x = cell % level.w;
    const y = Math.floor(cell / level.w);
    for (const [dx, dy] of DIRS) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= level.w || ny >= level.h) continue;
      const next = ny * level.w + nx;
      if (result[next] >= 0 || !pass(nx, ny)) continue;
      result[next] = result[cell] + 1;
      queue.push(next);
    }
  }
  return result;
}

// Jaskinia: miejsce pod drabiną, kręte korytarze drążone losowo, aż podłoga zajmie ok. 52% poziomu, i 2–3 komnaty.
function carveCave(rng, level, start) {
  const { w, h, tiles } = level;
  const inside = (x, y) => x >= 1 && y >= 1 && x <= w - 2 && y <= h - 2;
  const carve = (x, y) => {
    if (inside(x, y)) tiles[y * w + x] = 1;
  };
  // Miejsce do lądowania pod drabiną z góry.
  for (let dx = -1; dx <= 1; dx += 1) for (let dy = -1; dy <= 0; dy += 1) carve(start.x + dx, start.y + dy);
  const target = Math.round((w - 2) * (h - 2) * 0.52);
  const floor = () => tiles.reduce((sum, tile) => sum + tile, 0);
  let x = start.x;
  let y = start.y;
  let steps = 0;
  while (floor() < target && steps < 20000) {
    // Spacer „pijanego górnika” z lekkim ciągnięciem w górę, co kilkadziesiąt kroków — od losowego miejsca podłogi.
    const roll = rng.next();
    const [dx, dy] = roll < 0.32 ? [0, -1] : roll < 0.48 ? [0, 1] : roll < 0.74 ? [-1, 0] : [1, 0];
    if (inside(x + dx, y + dy)) {
      x += dx;
      y += dy;
      carve(x, y);
    }
    steps += 1;
    if (steps % 60 === 0) {
      const cells = [];
      tiles.forEach((tile, index) => tile && cells.push(index));
      const cell = rng.pick(cells);
      x = cell % w;
      y = Math.floor(cell / w);
    }
  }
  // Dwie–trzy małe komnaty dla oddechu.
  const rooms = rng.int(2, 3);
  for (let room = 0; room < rooms; room += 1) {
    const cells = [];
    tiles.forEach((tile, index) => tile && cells.push(index));
    const cell = rng.pick(cells);
    const cx = cell % w;
    const cy = Math.floor(cell / w);
    const rw = rng.int(1, 2);
    const rh = rng.int(1, 2);
    for (let dy = -rh; dy <= rh; dy += 1) for (let dx = -rw; dx <= rw; dx += 1) carve(cx + dx, cy + dy);
  }
}

// Arena bossa: owalna sala na cały poziom i przejście spod drabiny.
function carveArena(level, start) {
  const { w, h, tiles } = level;
  const cx = (w - 1) / 2;
  const cy = (h - 1) / 2;
  const rx = (w - 3) / 2;
  const ry = (h - 3) / 2;
  for (let y = 1; y <= h - 2; y += 1) {
    for (let x = 1; x <= w - 2; x += 1) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) tiles[y * w + x] = 1;
    }
  }
  for (let y = Math.floor(cy); y <= start.y; y += 1) tiles[y * w + start.x] = 1;
}

/**
 * Poziom kopalni z ziarna `key` (rozdz. 3.3): ściany i podłoga (spójna — każda podłoga osiągalna od miejsca pod
 * drabiną z góry), drabina w dół (daleko od startu; od poziomu 5 czasem pod kamieniem), kamienie strefy (zawsze
 * istnieje droga do drabiny przez zwykłe kamienie), ćmy, skrzynka, grzyby i miejsca wydarzenia.
 * `options.chest` — mnożnik szansy na skrzynkę (klasa i Iskierki).
 */
export function generateLevel(key, levelNo, event = null, { chest = 1, place: where = "kopalnia" } = {}) {
  const rng = createRng(key);
  const forest = where === "las";
  const grotto = where === "grota";
  const dungeon = where === "lochy";
  const neon = where === "neonowo";
  const zone = zoneOf(levelNo, where);
  // Przeszkoda w lesie (krzak), w lochach (gruz) i w Neonowie (karton) zamiast zwykłego kamienia (drabina pod krzakiem /
  // gruzem / kartonem, zarośnięta ścieżka, tajne przejście).
  const plainRock = forest ? "krzak" : dungeon ? "gruz" : neon ? "karton" : "kamien";
  const kind = event?.kind || null;
  let { w, h } = LEVEL_SIZE;
  if (kind !== "boss" && levelNo >= BIG_LEVEL.from && rng.chance(BIG_LEVEL.chance)) ({ w, h } = BIG_LEVEL);
  const level = {
    key,
    level: levelNo,
    zone: { id: zone.id, label: zone.label, index: zone.index, place: where },
    place: where,
    w,
    h,
    tiles: new Array(w * h).fill(0),
    start: { x: Math.floor(w / 2), y: h - 2 },
    ladder: null,
    rocks: [],
    foes: [],
    chests: [],
    pickups: [],
    webs: [],
    event: kind ? { kind } : null,
    dark: kind === "ciemny",
  };
  if (kind === "boss") carveArena(level, level.start);
  else carveCave(rng, level, level.start);
  // Tylko podłoga osiągalna od startu (bez zamkniętych kieszeni).
  const reach = distances(level, level.start);
  level.tiles = level.tiles.map((tile, index) => (tile && reach[index] >= 0 ? 1 : 0));
  const floorCells = [];
  level.tiles.forEach((tile, index) => tile && floorCells.push(index));
  const cellOf = (index) => ({ x: index % w, y: Math.floor(index / w) });
  const near = (a, b, radius) => Math.abs(a.x - b.x) <= radius && Math.abs(a.y - b.y) <= radius;
  const taken = new Set([level.start.y * w + level.start.x]);
  const free = (filter = () => true) =>
    floorCells.filter((index) => !taken.has(index) && filter(cellOf(index), reach[index]));
  const place = (cells) => {
    const index = rng.pick(cells);
    if (index === undefined) return null;
    taken.add(index);
    return cellOf(index);
  };
  const maxDist = Math.max(...floorCells.map((index) => reach[index]));

  // Drabina: boss — na środku areny u góry (pojawia się po wygranej), inaczej daleko od startu.
  if (kind === "boss") {
    const ladderCell = { x: level.start.x, y: Math.round(h / 2) };
    level.ladder = { ...ladderCell, hidden: "boss" };
    taken.add(ladderCell.y * w + ladderCell.x);
    level.event.boss = { x: level.start.x, y: Math.max(2, Math.round(h / 2) - 3) };
  } else {
    const far = free((cell, dist) => dist >= Math.max(3, maxDist * 0.6));
    level.ladder = { ...place(far.length ? far : free()), hidden: false };
  }

  // Kamienie strefy.
  const rockWeights =
    kind === "komnata"
      ? Object.fromEntries(Object.entries(zone.rocks).filter(([id]) => id.startsWith("krysztal")))
      : zone.rocks;
  const rockCount = kind === "boss" ? 0 : Math.round(floorCells.length * (kind === "komnata" ? 0.18 : 0.13));
  const hideLadder = !kind && levelNo >= 5 && rng.chance(0.5);
  if (hideLadder) {
    level.rocks.push({ x: level.ladder.x, y: level.ladder.y, kind: plainRock, ladder: true });
    level.ladder.hidden = "rock";
  }
  if (kind === "tunel") {
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const x = level.ladder.x + dx;
        const y = level.ladder.y + dy;
        if ((!dx && !dy) || level.tiles[y * w + x] !== 1 || taken.has(y * w + x)) continue;
        if (near({ x, y }, level.start, 1)) continue;
        taken.add(y * w + x);
        level.rocks.push({ x, y, kind: plainRock, tunnel: true });
      }
    }
  }
  for (let index = 0; index < rockCount; index += 1) {
    const cell = place(free((cell) => !near(cell, level.start, 1)));
    if (!cell) break;
    level.rocks.push({
      ...cell,
      kind: pickWeighted(rng, Object.keys(rockWeights).length ? rockWeights : { [plainRock]: 1 }),
    });
  }
  // Droga do drabiny zawsze przez zwykłe kamienie (kilof Wujka): z najkrótszej drogi (bez patrzenia na kamienie)
  // znikają kamienie, których stary kilof nie rozbije; zwykłe zostają.
  const rockAt = new Map(level.rocks.map((rock, index) => [rock.y * w + rock.x, index]));
  const path = shortestPath(level, level.start, level.ladder);
  const remove = new Set();
  for (const cell of path) {
    const index = rockAt.get(cell);
    if (index === undefined) continue;
    const rock = level.rocks[index];
    if (!rock.ladder && !rock.tunnel && ROCKS[rock.kind].pick > 0) remove.add(index);
  }
  level.rocks = level.rocks.filter((_, index) => !remove.has(index));
  for (const cell of path) if (!level.rocks.some((rock) => rock.y * w + rock.x === cell)) taken.add(cell);

  // Przeciwnicy: ćmy (w lesie — szkodniki) coraz liczniej, daleko od startu (wydarzenia: kózka, komnata, boss — bez
  // zwykłych przeciwników).
  const reachFree = (minDist) => free((cell, dist) => dist >= minDist);
  if (!["kozka", "komnata", "boss"].includes(kind)) {
    // Najwyżej 12 stworzeń razem z pająkami strefy Grzybowej i złotą ćmą (siostry mszyc dochodzą w walce).
    const reserve = (zone.id === "grzybowa" ? 2 : 0) + (kind === "zlota-cma" ? 1 : 0);
    // Neonowo: na każdym poziomie cały stały skład (`NEON_CREW`), głębiej — dalsi losowo.
    const crew = neon ? [...NEON_CREW] : [];
    const moths = Math.min(MAX_FOES - 2 - reserve, (crew.length || 3) + Math.floor(levelNo / 4));
    const kinds = Object.fromEntries(
      (where === "kopalnia" ? MOTH_IDS : PLACE_FOES[where] || MOTH_IDS)
        .filter((id) => FOES[id].from <= levelNo)
        .map((id) => [id, FOES[id].weight]),
    );
    while (level.foes.length < moths) {
      const foe = crew.shift() || pickWeighted(rng, kinds);
      const cell = place(reachFree(4).length ? reachFree(4) : free());
      if (!cell) break;
      level.foes.push({ kind: foe, ...cell });
      if (FOES[foe].group) {
        for (const [dx, dy] of DIRS.slice(0, rng.int(1, 2))) {
          const x = cell.x + dx;
          const y = cell.y + dy;
          if (level.foes.length >= moths || level.tiles[y * w + x] !== 1 || taken.has(y * w + x)) continue;
          taken.add(y * w + x);
          level.foes.push({ kind: foe, x, y });
        }
      }
    }
  }
  if (zone.id === "grzybowa" && !["kozka", "komnata", "boss"].includes(kind)) {
    for (let index = 0; index < rng.int(1, 2); index += 1) {
      const cell = place(reachFree(4));
      if (cell) level.foes.push({ kind: "pajak", ...cell, wander: true });
    }
    for (let index = 0; index < rng.int(2, 4); index += 1) {
      const cell = place(reachFree(2));
      if (cell) level.webs.push(cell);
    }
  }
  if (kind === "zlota-cma") {
    const cell = place(reachFree(3));
    if (cell) level.foes.push({ kind: "zlota-cma", ...cell });
  }

  // Skrzynka (szansa × klasa i Iskierki, w lochach × `DUNGEON_CHEST`) i grzyby.
  if (kind !== "boss" && rng.chance(Math.min(0.9, CHEST.chance * chest * (dungeon ? DUNGEON_CHEST : 1)))) {
    const cell = place(reachFree(3).length ? reachFree(3) : free());
    if (cell) level.chests.push(cell);
  }
  // Grzyby: strefa Grzybowa 2–4, Grzybowy deszcz 8–12; w lesie na każdym poziomie 0–2 (Polana świetlików 1–3);
  // w Górskiej Grocie zamiast grzybów górskie zioła 0–2, w lochach — dawne monety 0–2.
  const forestMushrooms = zone.id === "swietliki" ? rng.int(1, 3) : rng.int(0, 2);
  const mushrooms =
    kind === "grzybowy-deszcz"
      ? rng.int(8, 12)
      : kind === "boss"
        ? 0
        : forest
          ? forestMushrooms
          : grotto || dungeon
            ? rng.int(0, 2)
            : zone.id === "grzybowa"
              ? rng.int(2, 4)
              : 0;
  const pickupKeys = forest ? FOREST_MUSHROOMS : grotto ? GROTTO_HERBS : dungeon ? [DUNGEON_COIN] : MUSHROOMS;
  for (let index = 0; index < mushrooms; index += 1) {
    const cell = place(free());
    if (cell) level.pickups.push({ ...cell, key: rng.pick(pickupKeys) });
  }

  // Miejsca wydarzeń.
  if (kind === "kozka") {
    const center = { x: Math.floor(w / 2), y: Math.floor(h / 2) };
    const byCenter = free().sort(
      (a, b) =>
        Math.abs(cellOf(a).x - center.x) +
        Math.abs(cellOf(a).y - center.y) -
        (Math.abs(cellOf(b).x - center.x) + Math.abs(cellOf(b).y - center.y)),
    );
    const goat = cellOf(byCenter[0]);
    taken.add(byCenter[0]);
    level.event.goat = goat;
    const wallSide = (cell) => DIRS.some(([dx, dy]) => level.tiles[(cell.y + dy) * w + cell.x + dx] === 0);
    const cracks = free((cell) => wallSide(cell) && Math.abs(cell.x - goat.x) + Math.abs(cell.y - goat.y) >= 4);
    level.event.cracks = rng.shuffle(cracks).slice(0, rng.int(3, 4)).map(cellOf);
    for (const crack of level.event.cracks) taken.add(crack.y * w + crack.x);
  }
  if (["kupiec", "zrodelko", "golab", "zagadka"].includes(kind)) {
    const spot = place(kind === "kupiec" ? free((cell, dist) => dist >= 2 && dist <= 5) : reachFree(3));
    level.event.spot = spot || place(free());
    if (kind === "zagadka") level.event.order = [...(event.order || PUZZLE_SYMBOLS)];
  }
  return level;
}

/** Najkrótsza droga (indeksy kafelków) od `from` do `to` po podłodze — bez patrzenia na kamienie. */
export function shortestPath(level, from, to) {
  const dist = distances(level, to);
  const path = [];
  let x = from.x;
  let y = from.y;
  if (dist[y * level.w + x] < 0) return path;
  while (!(x === to.x && y === to.y)) {
    path.push(y * level.w + x);
    let moved = false;
    for (const [dx, dy] of DIRS) {
      const next = (y + dy) * level.w + x + dx;
      if (x + dx < 0 || y + dy < 0 || x + dx >= level.w || y + dy >= level.h) continue;
      if (dist[next] >= 0 && dist[next] === dist[y * level.w + x] - 1) {
        x += dx;
        y += dy;
        moved = true;
        break;
      }
    }
    if (!moved) break;
  }
  path.push(to.y * level.w + to.x);
  return path;
}

/** Bieżący poziom wyprawy z ziarna + to, co Sówka już na nim zrobiła (rozbite kamienie, przepędzone ćmy…). */
export function currentLevel(state) {
  const mine = mineOf(state);
  const run = mine.run;
  if (!run || run.level < 1) return null;
  const level = generateLevel(levelKey(state, run), run.level, run.event, { chest: run.chest, place: run.place });
  const mark = (list, done) => list.forEach((item, index) => done.includes(index) && (item.done = true));
  mark(level.rocks, run.cleared.rocks);
  mark(level.foes, run.cleared.foes);
  mark(level.chests, run.cleared.chests);
  mark(level.pickups, run.cleared.pickups);
  if (run.event?.done && level.event) level.event.done = true;
  level.ladder.open = ladderOpen(level, run);
  return level;
}

/** Czy drabina w dół jest już widoczna: zwykła — tak; pod kamieniem — po rozbiciu go albo przepędzeniu wszystkich ciem; boss — po wygranej. */
export function ladderOpen(level, run) {
  const hidden = level.ladder?.hidden;
  if (!hidden) return true;
  if (hidden === "boss") return Boolean(run.event?.done);
  const rockIndex = level.rocks.findIndex((rock) => rock.ladder);
  if (rockIndex >= 0 && run.cleared.rocks.includes(rockIndex)) return true;
  const moths = level.foes.map((foe, index) => [foe, index]).filter(([foe]) => foe.kind !== "pajak");
  return moths.length > 0 && moths.every(([, index]) => run.cleared.foes.includes(index));
}

// ---------- Łupy ----------

// Łup do worka wyprawy.
function gain(run, key, amount = 1) {
  if (amount > 0) run.loot[key] = (run.loot[key] || 0) + amount;
}

/** Leśne łupy strefy lasu (z jej przeszkód: żołędzie, szyszki, piórka, opieńki) — wagi jak przeszkody. */
function forestGoods(zone) {
  const rocks = zoneOf(zone.index * 10 + 1, "las").rocks;
  return Object.fromEntries(Object.entries(rocks).filter(([id]) => ROCKS[id].drop));
}

/** Kamienie strefy poziomu (strefa miejsca wyprawy — kopalnia, Górska Grota albo Lochy). */
const zoneRocks = (zone) => zoneOf(zone.index * 10 + 1, zone.place || "kopalnia").rocks;

/** Zamkowe skarby strefy lochów (z jej beczek, kufrów i zbroi) — wagi jak przeszkody. */
function castleGoods(zone) {
  const rocks = zoneRocks(zone);
  return Object.fromEntries(Object.entries(rocks).filter(([id]) => ROCKS[id].drop?.startsWith("zamek:")));
}

/** Najlepsza ruda strefy (do prezentów kózki i skrzyni bossa); w lesie — piórka. */
function bestOre(zone) {
  if (zone.place === "las") return "las:piorko";
  if (zone.place === "neonowo") return "ruda:srebro";
  const order = ["teczowa", "zloto", "srebro", "miedz"];
  const id = order.find((rock) => zoneRocks(zone)[rock]) || "miedz";
  return ROCKS[id].drop;
}

// Ruda strefy według wag kamieni (w lesie — leśny łup).
function zoneOre(rng, zone) {
  if (zone.place === "las") return ROCKS[pickWeighted(rng, forestGoods(zone)) || "pniak"].drop;
  const ores = Object.fromEntries(
    Object.entries(zoneRocks(zone)).filter(([id]) => ROCKS[id].drop?.startsWith("ruda:")),
  );
  return ROCKS[pickWeighted(rng, ores) || "miedz"].drop;
}

/** Kryształ strefy; w lesie — grzyb leśny, w lochach — zamkowy skarb (kryształów tam nie ma), w Neonowie — szkło neonów. */
function zoneCrystal(rng, zone) {
  if (zone.place === "las") return rng.pick(FOREST_MUSHROOMS);
  if (zone.place === "lochy") return ROCKS[pickWeighted(rng, castleGoods(zone)) || "beczka"].drop;
  const crystals = Object.fromEntries(
    Object.entries(zoneRocks(zone)).filter(([id]) => ROCKS[id].drop?.startsWith("krysztal:")),
  );
  return ROCKS[pickWeighted(rng, Object.keys(crystals).length ? crystals : { "krysztal-rozowy": 1 })].drop;
}

// Skamieniałość, której Sówka jeszcze nie ma (strefa bursztynowa — głównie bursztynowe, inne z szansą 30%) albo null.
function fossilFor(rng, state, run, { amber = false } = {}) {
  const owned = new Set([...(state.fossils || []), ...run.fossils]);
  const left = FOSSIL_IDS.filter((id) => !owned.has(id) && (!amber || FOSSILS[id].amber || rng.chance(0.3)));
  return left.length ? rng.pick(left) : null;
}

// Łupy ze zwykłego kamienia: bryłka Dziupaków, nasiona i zależnie od miejsca skamieniałość albo kryształ (kopalnia,
// grota), górskie zioło (grota), grzyb leśny (las), dawna moneta (lochy).
function plainDrops(rng, state, run, level) {
  const drops = [];
  const zone = level.zone;
  if (rng.chance(PLAIN_DROPS.nugget)) drops.push(["dziupaki", rng.int(NUGGET.min, NUGGET.max) * (zone.index + 1)]);
  if (zone.place === "las") {
    // Krzak: zamiast skamieniałości — czasem grzyb leśny, a nasiona częściej (leśne nasiona — Analiza 9, rozdz. 3.7).
    if (rng.chance(PLAIN_DROPS.forestMushroom)) drops.push([rng.pick(FOREST_MUSHROOMS), 1]);
    const seeds = MINE_SEEDS.filter((id) => plantById(id));
    if (seeds.length && rng.chance(PLAIN_DROPS.forestSeed)) drops.push([`nasiona:${rng.pick(seeds)}`, 1]);
    return drops;
  }
  if (zone.place === "lochy") {
    // Gruz w lochach: zamiast skamieniałości — czasem dawna moneta (nasiona jak w kopalni).
    if (rng.chance(PLAIN_DROPS.dungeonCoin)) drops.push([DUNGEON_COIN, 1]);
    const seeds = MINE_SEEDS.filter((id) => plantById(id));
    if (seeds.length && rng.chance(PLAIN_DROPS.seed)) drops.push([`nasiona:${rng.pick(seeds)}`, 1]);
    return drops;
  }
  // Górska Grota: zwykły kamień czasem kryje górskie zioło (reszta jak w kopalni — skamieniałości, nasiona).
  if (zone.place === "grota" && rng.chance(PLAIN_DROPS.grottoHerb)) drops.push([rng.pick(GROTTO_HERBS), 1]);
  const fossilChance = zone.id === "bursztynowa" ? PLAIN_DROPS.fossilAmber : PLAIN_DROPS.fossil;
  if (rng.chance(fossilChance)) {
    const fossil = fossilFor(rng, state, run, { amber: zone.id === "bursztynowa" });
    if (fossil) drops.push([`skamienialosc:${fossil}`, 1]);
    else drops.push([zoneCrystal(rng, zone), 1]);
  }
  const seeds = MINE_SEEDS.filter((id) => plantById(id));
  if (seeds.length && rng.chance(PLAIN_DROPS.seed)) drops.push([`nasiona:${rng.pick(seeds)}`, 1]);
  return drops;
}

// Łupy do wyprawy: skamieniałości i rzeczy ekwipunku na osobne listy (bez powtórek), reszta do worka.
function grant(state, run, drops) {
  for (const [key, amount] of drops) {
    if (key.startsWith("skamienialosc:")) {
      const id = key.slice("skamienialosc:".length);
      if (!run.fossils.includes(id)) run.fossils.push(id);
    } else if (key.startsWith("gear:")) {
      const id = key.slice("gear:".length);
      if (!run.gear.includes(id)) run.gear.push(id);
    } else gain(run, key, amount);
  }
  return drops;
}

// Trwająca wyprawa na poziomie ≥ 1 (na poziomie 0 i bez wyprawy — null).
function activeRun(state) {
  const run = mineOf(state).run;
  return run && run.level >= 1 ? run : null;
}

/**
 * Rozbity kamień `index` bieżącego poziomu (uderzenia liczy walka/świat; tu — skutek): ruda albo kryształ (+1 od strefy
 * Grzybowej, +1 z Iskierką „Bogata żyła”, ×2 na Ciemnym poziomie), ze zwykłego kamienia czasem bryłka Dziupaków,
 * skamieniałość albo nasiona. → { ok, drops, ladder } albo { ok: false, reason }.
 */
export function breakRock(state, index) {
  const run = activeRun(state);
  if (!run) return { ok: false, reason: "brak-wyprawy" };
  const level = currentLevel(state);
  const rock = level.rocks[index];
  if (!rock || rock.done) return { ok: false, reason: "nic-tu-nie-ma" };
  if (!Number.isFinite(rockHits(rock.kind, mineOf(state).pick))) return { ok: false, reason: "za-twardy" };
  run.cleared.rocks.push(index);
  const rng = createRng(`${level.key}:kamien:${index}`);
  const stats = runStats(state);
  const drops = [];
  const info = ROCKS[rock.kind];
  const deep = level.zone.index >= 2 ? 1 : 0;
  // Złoty i tęczowy kilof z Kuźni (K6): czasem +1 rudy albo kryształu (osobne ziarno — reszta łupów bez zmian).
  const pick = mineOf(state).pick;
  const lucky =
    PICK_LUCK[pick] > 0 &&
    /^(ruda|krysztal):/.test(info.drop || "") &&
    createRng(`${level.key}:kilof:${index}`).chance(PICK_LUCK[pick]);
  // Koszyk na drogę (KU4) — „bogata żyła”: szansa na +1 rudy (osobne ziarno — reszta łupów bez zmian).
  const rich =
    stats.oreChance > 0 &&
    (info.drop || "").startsWith("ruda:") &&
    createRng(`${level.key}:danie:${index}`).chance(stats.oreChance);
  if (info.drop)
    drops.push([
      info.drop,
      1 + deep + (info.drop.startsWith("ruda:") ? stats.oreBonus : 0) + (lucky ? 1 : 0) + (rich ? 1 : 0),
    ]);
  else drops.push(...plainDrops(rng, state, run, level));
  if (level.dark) for (const drop of drops) if (!drop[0].startsWith("skamienialosc:")) drop[1] *= 2;
  grant(state, run, drops);
  const after = currentLevel(state);
  return { ok: true, drops, ladder: rock.ladder ? true : after.ladder.open && !level.ladder.open };
}

/**
 * Licznik dla eventu: ilu mieszkańców miejsca eventu Sówka przegoniła (`mine.shooed.<rodzaj>`, boss — `mine.shooed.boss`).
 * Main.js woła to też dla ciasteczek przyprowadzonych w walce, których nie ma w układzie poziomu.
 */
export function countEventFoe(state, kind) {
  const place = kind === "boss" ? mineOf(state).run?.place : foePlace(kind);
  if (!PLACES[place]?.event) return;
  const shooed = (mineOf(state).shooed ||= {});
  shooed[kind] = count(shooed[kind]) + 1;
}

// Przepędzona ćma czasem zostawia rudę strefy.
const MOTH_ORE = 0.1;

/**
 * Przepędzona ćma (albo pająk) `index`: licznik ciem i czasem łup — ruda strefy (10%), złota ćma — złoty pyłek.
 * Gdy drabina była ukryta, przepędzenie wszystkich ciem ją odsłania. → { ok, drops, ladder }.
 */
export function shooFoe(state, index) {
  const run = activeRun(state);
  if (!run) return { ok: false, reason: "brak-wyprawy" };
  const level = currentLevel(state);
  const foe = level.foes[index];
  if (!foe || foe.done) return { ok: false, reason: "nic-tu-nie-ma" };
  run.cleared.foes.push(index);
  countEventFoe(state, foe.kind);
  const rng = createRng(`${level.key}:cma:${index}`);
  const drops = [];
  if (foe.kind === "zlota-cma") drops.push(["pylek:zloty", rng.int(1, 2)], ["dziupaki", 25 * (level.zone.index + 1)]);
  else if (foe.kind !== "pajak") {
    run.moths += 1;
    if (rng.chance(MOTH_ORE)) drops.push([zoneOre(rng, level.zone), 1]);
  }
  grant(state, run, drops);
  const after = currentLevel(state);
  return { ok: true, drops, ladder: after.ladder.open && !level.ladder.open };
}

/** Otwarta skrzynka `index`: 2–4 rudy strefy, czasem kryształ i sakiewka Dziupaków. */
export function openChest(state, index) {
  const run = activeRun(state);
  if (!run) return { ok: false, reason: "brak-wyprawy" };
  const level = currentLevel(state);
  const chest = level.chests[index];
  if (!chest || chest.done) return { ok: false, reason: "nic-tu-nie-ma" };
  run.cleared.chests.push(index);
  const rng = createRng(`${level.key}:skrzynka:${index}`);
  const drops = [[zoneOre(rng, level.zone), rng.int(CHEST.ore.min, CHEST.ore.max)]];
  if (rng.chance(CHEST.crystal)) drops.push([zoneCrystal(rng, level.zone), 1]);
  if (rng.chance(CHEST.pouch)) drops.push(["dziupaki", rng.int(10, 30) * (level.zone.index + 1)]);
  return { ok: true, drops: grant(state, run, drops) };
}

/** Podniesiony grzyb `index`. */
export function pickUp(state, index) {
  const run = activeRun(state);
  if (!run) return { ok: false, reason: "brak-wyprawy" };
  const level = currentLevel(state);
  const item = level.pickups[index];
  if (!item || item.done) return { ok: false, reason: "nic-tu-nie-ma" };
  run.cleared.pickups.push(index);
  return { ok: true, drops: grant(state, run, [[item.key, 1]]) };
}

// Wydarzenie poziomu zakończone.
function finishEvent(run) {
  if (run.event) run.event.done = true;
}

/**
 * Kolor bossa: co 3. pokonanie w danym miejscu — nowy wariant (kopalnia: Ćma Księżycowa, Słoneczna, Tęczowa, Gwiezdna;
 * las: Królowa Bielinków, Cytrynków, Modraszków, Pawików; potem od nowa).
 */
export function bossVariant(state) {
  const mine = mineOf(state);
  const place = mine.run?.place || mine.place || "kopalnia";
  const variants = (PLACE_BOSS[place] || PLACE_BOSS.kopalnia).variants;
  // `mine.bosses` liczy bossów ze wszystkich miejsc — kopalnia to reszta po odjęciu innych miejsc.
  const others = Object.values(mine.places || {}).reduce((sum, record) => sum + (record.bosses || 0), 0);
  const before = place === "kopalnia" ? Math.max(0, mine.bosses - others) : mine.places[place]?.bosses || 0;
  const done = before + (mine.run?.bosses || 0);
  return variants[Math.floor(done / 3) % variants.length];
}

/** Wygrana z bossem: skrzynia bossa (ruda, kryształy, sakiewka, amulet, którego Sówka nie ma; czasem skamieniałość), drabina i Iskierka. */
export function defeatBoss(state) {
  const run = activeRun(state);
  if (!run || run.event?.kind !== "boss" || run.event.done) return { ok: false, reason: "nic-tu-nie-ma" };
  const mine = mineOf(state);
  const level = currentLevel(state);
  const rng = createRng(`${level.key}:boss`);
  finishEvent(run);
  const zone = level.zone;
  const drops = [
    [bestOre(zone), rng.int(BOSS_CHEST.ore.min, BOSS_CHEST.ore.max)],
    [zoneCrystal(rng, zone), rng.int(BOSS_CHEST.crystals.min, BOSS_CHEST.crystals.max)],
    ["dziupaki", BOSS_CHEST.pouch * (zone.index + 1)],
  ];
  const gifts = Object.keys(GEAR).filter((id) => GEAR[id].boss && !owns(mine, id) && !run.gear.includes(id));
  if (gifts.length) drops.push([`gear:${rng.pick(gifts)}`, 1]);
  else drops.push([zoneCrystal(rng, zone), 2]);
  if (zone.place !== "las" && rng.chance(BOSS_CHEST.fossil)) {
    const fossil = fossilFor(rng, state, run);
    if (fossil) drops.push([`skamienialosc:${fossil}`, 1]);
  }
  const variant = bossVariant(state);
  run.bosses += 1;
  countEventFoe(state, "boss");
  grant(state, run, drops);
  offerSparks(state);
  // Ozdoba z wypraw (F13): kolejne zwycięstwa — Latarenki-ćmy, Księżycowy dywan, Posąg sowy.
  return { ok: true, drops, variant, decor: awardDecor(state, "boss") };
}

/** Kózka cała po 45 s: prezent (2 najlepsze rudy strefy i kozi kryształ) i licznik uratowanych kózek. */
export function goatSaved(state) {
  const run = activeRun(state);
  if (!run || run.event?.kind !== "kozka" || run.event.done) return { ok: false, reason: "nic-tu-nie-ma" };
  const level = currentLevel(state);
  finishEvent(run);
  run.goats += 1;
  return {
    ok: true,
    drops: grant(state, run, [
      [bestOre(level.zone), 2],
      ["krysztal:kozi", 1],
    ]),
    // F13: pierwsza uratowana kózka — Wagonik z kryształami.
    decor: awardDecor(state, "kozka"),
  };
}

/** Kózka uciekła na powierzchnię (nic się jej nie stało) — bez kary dla Sówki. */
export function goatFled(state) {
  const run = activeRun(state);
  if (!run || run.event?.kind !== "kozka" || run.event.done) return { ok: false, reason: "nic-tu-nie-ma" };
  finishEvent(run);
  return { ok: true };
}

/** Kryształowa komnata przejrzana (Sówka wybiera Iskierkę) — wywoływane po rozbiciu wszystkich kryształów albo przy drabinie. */
export function finishChamber(state) {
  const run = activeRun(state);
  if (!run || run.event?.kind !== "komnata" || run.event.done) return { ok: false, reason: "nic-tu-nie-ma" };
  finishEvent(run);
  offerSparks(state);
  return { ok: true };
}

/** Łyk ze źródełka: wszystkie serduszka wracają, a Sówka wybiera Iskierkę. */
export function drinkSpring(state) {
  const run = activeRun(state);
  if (!run || run.event?.kind !== "zrodelko" || run.event.done) return { ok: false, reason: "nic-tu-nie-ma" };
  finishEvent(run);
  run.hp = runStats(state).maxHp;
  offerSparks(state);
  return { ok: true, hp: run.hp };
}

/** Oddany list gołębia pocztowego: Dziupaki (łup) i serduszko Rangi od razu. */
export function deliverPigeon(state) {
  const run = activeRun(state);
  if (!run || run.event?.kind !== "golab" || run.event.done) return { ok: false, reason: "nic-tu-nie-ma" };
  const level = currentLevel(state);
  finishEvent(run);
  state.town.hearts += 1;
  return { ok: true, drops: grant(state, run, [["dziupaki", 25 * (level.zone.index + 1)]]) };
}

/**
 * Oferta Kreta Wiesława na bieżącym poziomie (wydarzenie „kupiec”): [{ key, id, price, left, reason }] — `left` sztuk
 * jeszcze na tym spotkaniu, `reason` — czemu nie można kupić („juz-jest”, „wyprzedane”, „za-malo-dziupakow”) albo null.
 */
export function merchantOffers(state) {
  const run = activeRun(state);
  if (!run || run.event?.kind !== "kupiec") return [];
  const mine = mineOf(state);
  const bought = isObject(run.event.bought) ? run.event.bought : {};
  const offers = [];
  // Sowie Drzewko (P7): „Znajomy Kreta” — o 20% taniej.
  const discount = 1 - (runStats(state)?.merchant || 0);
  const seeds = MINE_SEEDS.filter((id) => plantById(id));
  for (const [key, offer] of Object.entries(MERCHANT)) {
    let id = offer.id;
    if (key === "nasiona") {
      if (!seeds.length) continue;
      id = `nasiona:${seeds[(run.no + run.level) % seeds.length]}`;
    }
    const left = Math.max(0, offer.limit - (Number(bought[key]) || 0));
    let reason = null;
    if (GEAR[id] && owns(mine, id)) reason = "juz-jest";
    else if (!left) reason = "wyprzedane";
    else if (state.money < offer.price) reason = "za-malo-dziupakow";
    const price = Math.max(1, Math.round(offer.price * discount));
    if (reason === "za-malo-dziupakow" && state.money >= price) reason = null;
    offers.push({ key, id, price, left, reason });
  }
  return offers;
}

/**
 * Zakup u Kreta Wiesława: Dziupaki z sakiewki farmy od razu. Herbatka — do Skrzyni górniczej i na wolne miejsce pasa
 * (gdy jeszcze jej tam nie ma); latarka — do Skrzyni górniczej, a gdy druga ręka jest pusta i klasa może ją nosić —
 * od razu w łapce (więcej światła). → { ok, id, equipped, belt } albo { ok: false, reason }.
 */
export function buyFromMerchant(state, key) {
  const offer = merchantOffers(state).find((item) => item.key === key);
  if (!offer) return { ok: false, reason: "nic-tu-nie-ma" };
  if (offer.reason) return { ok: false, reason: offer.reason };
  const run = activeRun(state);
  const mine = mineOf(state);
  state.money -= offer.price;
  run.event.bought = { ...(isObject(run.event.bought) ? run.event.bought : {}) };
  run.event.bought[key] = (Number(run.event.bought[key]) || 0) + 1;
  let equipped = false;
  let belt = false;
  if (offer.id.startsWith("nasiona:")) gain(run, offer.id, 1);
  else {
    mine.stash[offer.id] = (mine.stash[offer.id] || 0) + 1;
    if (POTIONS[offer.id] && !run.loadout.pas.includes(offer.id)) {
      const slot = run.loadout.pas.indexOf(null);
      if (slot >= 0) {
        run.loadout.pas[slot] = offer.id;
        belt = true;
      }
    }
    const gear = GEAR[offer.id];
    if (gear && !run.loadout[gear.slot] && canUse(run.cls, offer.id)) {
      run.loadout[gear.slot] = offer.id;
      // Zestaw klasy też — na następnej wyprawie latarka będzie w łapce.
      const saved = mine.loadouts[run.cls];
      if (saved && !saved[gear.slot]) saved[gear.slot] = offer.id;
      equipped = true;
    }
  }
  return { ok: true, id: offer.id, equipped, belt };
}

/** Skrzynia-zagadka: ułożenie 4 znaków w kolejności z rysunku. Błąd — bez kary, można próbować dalej. */
export function solvePuzzle(state, order) {
  const run = activeRun(state);
  if (!run || run.event?.kind !== "zagadka" || run.event.done) return { ok: false, reason: "nic-tu-nie-ma" };
  const expected = run.event.order || [];
  if (!Array.isArray(order) || order.join() !== expected.join()) return { ok: false, reason: "zla-kolejnosc" };
  const level = currentLevel(state);
  const rng = createRng(`${level.key}:zagadka`);
  finishEvent(run);
  const drops = [
    [zoneOre(rng, level.zone), rng.int(3, 5)],
    [zoneCrystal(rng, level.zone), rng.int(1, 2)],
    ["dziupaki", 30 * (level.zone.index + 1)],
  ];
  // F13: kolejne skrzynie-zagadki — Kryształowa lampa, Tapeta w kryształki, Złota rama szklarni.
  return { ok: true, drops: grant(state, run, drops), decor: awardDecor(state, "zagadka") };
}

// ---------- Iskierki wyprawy ----------

/**
 * Trzy Iskierki do wyboru (bez tych, które Sówka już ma; tylko dla jej klasy; bez tych, które już daje Sowie Drzewko —
 * skorupka, odbita gwiazdka, długi bicz) — z ziarna poziomu; z pąkiem „Czwarta Iskierka” — cztery.
 */
export function sparkChoices(state) {
  const run = activeRun(state);
  if (!run) return [];
  const rng = createRng(`${levelKey(state, run)}:iskierki`);
  const tree = treeBoosts(run.tree, run.cls);
  const covered = (id) =>
    (id === "tarcza" && tree.firstHitFree > 0) ||
    (id === "odbicie" && tree.bounce > 0) ||
    (id === "lasso" && tree.pull >= 4);
  const left = Object.keys(SPARKS).filter(
    (id) => !run.sparks.includes(id) && SPARKS[id].classes.includes(run.cls) && !covered(id),
  );
  return rng.shuffle(left).slice(0, SPARK_CHOICES + tree.sparks);
}

/** Propozycja Iskierek po bossie, w kryształowej komnacie i przy źródełku. */
export function offerSparks(state) {
  const run = activeRun(state);
  if (!run) return null;
  const choices = sparkChoices(state);
  run.offer = choices.length ? { level: run.level, choices } : null;
  return run.offer;
}

/** Wybór Iskierki z propozycji („+1 serduszko” od razu dodaje serduszko). */
export function chooseSpark(state, id) {
  const run = activeRun(state);
  if (!run?.offer?.choices.includes(id)) return { ok: false, reason: "nic-tu-nie-ma" };
  run.sparks.push(id);
  run.offer = null;
  if (id === "serduszko") run.hp += 2;
  return { ok: true, spark: id };
}

// ---------- Zdrowie ----------

/**
 * Rana: `amount` połówek serduszka (tarcza zatrzymuje część z przodu — `front`). → { hp, fainted }.
 * Omdlenie kończy wyprawę (finishRun z reason "faint").
 */
export function hurt(state, amount, { front = false } = {}) {
  const run = activeRun(state);
  if (!run) return { ok: false, reason: "brak-wyprawy" };
  const stats = runStats(state);
  const blocked = front && stats.block ? Math.floor(amount * stats.block) : 0;
  run.hp = Math.max(0, run.hp - Math.max(0, amount - blocked));
  return { ok: true, hp: run.hp, fainted: run.hp <= 0 };
}

/** Wypicie mikstury z pasa (miejsce 0–2): zużywa jedną ze Skrzyni górniczej, leczy (+½ z Iskierką). */
export function drinkPotion(state, slot) {
  const run = activeRun(state);
  if (!run) return { ok: false, reason: "brak-wyprawy" };
  const mine = mineOf(state);
  const id = run.loadout.pas[slot];
  if (!id || !(mine.stash[id] > 0)) return { ok: false, reason: "brak-przedmiotu" };
  const stats = runStats(state);
  if (run.hp >= stats.maxHp) return { ok: false, reason: "pelne-serduszka" };
  mine.stash[id] -= 1;
  if (mine.stash[id] <= 0) delete mine.stash[id];
  const heal = POTIONS[id].heal === Infinity ? stats.maxHp : POTIONS[id].heal + stats.potionBonus;
  run.hp = Math.min(stats.maxHp, run.hp + heal);
  return { ok: true, hp: run.hp, left: mine.stash[id] || 0 };
}

// ---------- Koniec wyprawy ----------

/** Łupy wyprawy po mnożniku klasy i kamizelki (w górę) — tak pokazuje je licznik i wynik wyprawy. */
export function lootTotals(state, { keep = 1 } = {}) {
  const run = mineOf(state).run;
  if (!run) return {};
  const stats = runStats(state);
  const result = {};
  for (const [key, amount] of Object.entries(run.loot)) {
    const total = Math.ceil(Math.ceil(amount * stats.loot) * keep);
    if (total > 0) result[key] = total;
  }
  return result;
}

/**
 * Koniec wyprawy: powrót na powierzchnię (`reason` "surface") albo omdlenie ("faint" — zostaje połowa łupów,
 * w Trybie Przytulnym wszystkie). Łupy do plecaka (pełny — do skrzyni w domu), Dziupaki do sakiewki, rzeczy kopalni
 * do Skrzyni górniczej, skamieniałości do gabloty; rekord i liczniki. Iskierki znikają. → wynik wyprawy (`mine.last`).
 */
export function finishRun(state, { reason = "surface", cozy = false } = {}) {
  const mine = mineOf(state);
  const run = mine.run;
  if (!run) return { ok: false, reason: "brak-wyprawy" };
  // Sowie Drzewko (P7): „Pewne kieszonki” — po omdleniu zostaje więcej (najwyżej wszystko).
  const keep =
    reason === "faint" && !cozy
      ? Math.min(1, (run.helper ? GOAT.helperKeep : FAINT_KEEP) + (runStats(state)?.keep || 0))
      : 1;
  const loot = lootTotals(state, { keep });
  const places = {};
  let money = 0;
  for (const [key, amount] of Object.entries(loot)) {
    if (key === "dziupaki") {
      money += amount;
      continue;
    }
    places[key] = deliver(state, key, amount);
  }
  state.money += money;
  state.stats.earned += money;
  mine.earned += money;
  for (const id of run.gear) mine.stash[id] = Math.max(1, mine.stash[id] || 0);
  state.fossils = strings([...(state.fossils || []), ...run.fossils]);
  mine.mothsShooed += run.moths;
  mine.bosses += run.bosses;
  mine.goatsSaved += run.goats;
  const place = run.place || "kopalnia";
  if (place === "kopalnia") mine.best = Math.max(mine.best, run.deepest);
  else {
    const record = (mine.places[place] ||= { best: 0, runs: 0, bosses: 0 });
    record.best = Math.max(record.best, run.deepest);
    record.runs += 1;
    record.bosses += run.bosses;
  }
  mine.last = {
    no: run.no,
    cls: run.cls,
    place,
    reason,
    deepest: run.deepest,
    record: run.deepest > run.bestBefore,
    moths: run.moths,
    bosses: run.bosses,
    goats: run.goats,
    helper: Boolean(run.helper),
    loot,
    places,
    money,
    gear: [...run.gear],
    fossils: [...run.fossils],
    meal: run.meal || null,
    day: state.day,
    seen: false,
  };
  mine.run = null;
  return { ok: true, ...mine.last };
}
