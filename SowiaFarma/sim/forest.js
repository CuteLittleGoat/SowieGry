// Sowia Farma — Las za farmą: logika (Analiza 13, etap L1). CZYSTE FUNKCJE na `state.las` (pole tylko dopisane do
// zapisu — „nic nie ginie”): otwarcie Lasu listem Wujka, poranek w Lesie (runo według pory roku i pogody, chochliki
// Pracu Pracu, stos maili na ścieżce do następnej polany, trufla po karmieniu dzików, ćmy po nocy z latarenką,
// zabłąkana kózka raz na porę roku) i czynności Sówki (zbieranie, huknięcie, stos maili, korytko, latarenka, krzaki).
// Losowanie tylko z ziarnem `farma:<ziarno>:<dzień>:las…` — ten sam poranek na dwóch telefonach i w testach.
//
// Stan: `state.las = { version, open, since, glades, spots, imps, nextImp, pile, openedDay, truffles,
// boars: { fedDay, pity }, lantern: { hungDay }, moths: { <id>: liczba }, lostGoat, goats,
// stats: { foraged, imps, truffles, goats } }`.
// - `since` — dzień otwarcia Lasu, `glades` — odzyskane polany (identyfikatory z GLADES, od bramy w górę);
// - `spots` — dzisiejsze runo `[{ glade, slot, key }]` (niezebrane znika rano), `imps` — chochliki
//   `[{ id, kind, glade, spot, perch, pile }]` (`spot` — numer miejsca z runem, które zasłania, albo null; `pile` —
//   pilnuje stosu maili);
// - `pile` — stos maili na ścieżce do polany `{ glade, hits }` albo null, `openedDay` — dzień otwarcia ostatniej
//   polany;
// - `truffles` — trufle leżące w Dziczym zakątku (do zebrania), `lostGoat` — `{ day, goat, glade, bush, tries }` albo
//   null, `goats` — pory roku, w których kózka już się zgubiła („rok:pora”).
import { createRng } from "../../shared/engine/rng.js";
import { FESTIVAL_DAY, calendarOf, seasonOf } from "../config.js";
import { hootOf } from "../creatures.js";
import {
  BOAR_FEED,
  FORAGE,
  FORAGE_KINDS,
  FORAGE_WEATHER,
  FOREST_IMPS,
  GLADES,
  GLADE_IDS,
  HOOT_LINE,
  IMPS,
  IMP_IDS,
  LANTERN,
  LOST_GOAT,
  MOTHS,
  MOTH_IDS,
  gladeById,
} from "../data/forest.js";
import { canAdd, countOf, deliver, takeFrom } from "./bag.js";
import { befriend } from "./friends.js";
import { count, isObject, strings } from "./normalize.js";
import { isRainy } from "./weather.js";

export const FOREST_VERSION = 1;

const fail = (reason) => ({ ok: false, reason });

/** Pusty Las (zamknięty do listu Wujka). */
export function emptyForest() {
  return {
    version: FOREST_VERSION,
    open: false,
    since: 0,
    glades: [],
    spots: [],
    imps: [],
    nextImp: 1,
    pile: null,
    openedDay: 0,
    truffles: 0,
    boars: { fedDay: 0, pity: 0 },
    lantern: { hungDay: 0 },
    moths: {},
    lostGoat: null,
    goats: [],
    stats: { foraged: 0, imps: 0, truffles: 0, goats: 0 },
  };
}

// Miejsce z runem z zapisu: znana polana, numer miejsca w jej granicach, klucz jako napis.
const validSpot = (spot) => {
  const glade = isObject(spot) ? gladeById(spot.glade) : null;
  return (
    Boolean(glade) &&
    Number.isInteger(spot.slot) &&
    spot.slot >= 0 &&
    spot.slot < glade.slots &&
    typeof spot.key === "string"
  );
};

// Chochlik z zapisu: znany rodzaj i polana (nieznane rodzaje z nowszej wersji zostają — gra ich nie rysuje).
const validImp = (imp) =>
  isObject(imp) && Number.isInteger(imp.id) && typeof imp.kind === "string" && Boolean(gladeById(imp.glade));

/**
 * Wczytanie `state.las` z zapisu: brak — pusty Las; znane pola w granicach, odzyskane polany w kolejności od bramy
 * (luk nie ma — polana za stosem otwiera się dopiero po poprzedniej), nieznane pola i ćmy z nowszej wersji zostają.
 */
export function normalizeForest(raw) {
  const base = emptyForest();
  if (!isObject(raw)) return base;
  const known = strings(raw.glades);
  const glades = [];
  for (const id of GLADE_IDS) {
    if (!known.includes(id)) break;
    glades.push(id);
  }
  const open = Boolean(raw.open);
  if (open && !glades.length) glades.push(GLADE_IDS[0]);
  const imps = (Array.isArray(raw.imps) ? raw.imps : []).filter(validImp).map((imp) => ({
    ...imp,
    spot: Number.isInteger(imp.spot) ? imp.spot : null,
    perch: count(imp.perch),
    pile: Boolean(imp.pile),
  }));
  const pileIn = isObject(raw.pile) ? raw.pile : null;
  const pile =
    pileIn && GLADE_IDS.includes(pileIn.glade) && !glades.includes(pileIn.glade)
      ? { ...pileIn, hits: Math.min(FOREST_IMPS.hits, count(pileIn.hits)) }
      : null;
  const moths = {};
  for (const [id, value] of Object.entries(isObject(raw.moths) ? raw.moths : {})) {
    if (count(value) > 0) moths[id] = count(value);
  }
  const goat = isObject(raw.lostGoat) ? raw.lostGoat : null;
  const stats = isObject(raw.stats) ? raw.stats : {};
  return {
    ...raw,
    version: FOREST_VERSION,
    open,
    since: count(raw.since),
    glades,
    spots: (Array.isArray(raw.spots) ? raw.spots : []).filter(validSpot).map((spot) => ({ ...spot })),
    imps,
    nextImp: Math.max(1, count(raw.nextImp), ...imps.map((imp) => imp.id + 1)),
    pile,
    openedDay: count(raw.openedDay),
    truffles: count(raw.truffles),
    boars: {
      ...(isObject(raw.boars) ? raw.boars : {}),
      fedDay: count(raw.boars?.fedDay),
      pity: count(raw.boars?.pity),
    },
    lantern: { ...(isObject(raw.lantern) ? raw.lantern : {}), hungDay: count(raw.lantern?.hungDay) },
    moths,
    lostGoat:
      goat && LOST_GOAT.goats.includes(goat.goat) && gladeById(goat.glade)
        ? { ...goat, day: count(goat.day), bush: count(goat.bush), tries: count(goat.tries) }
        : null,
    goats: strings(raw.goats),
    stats: {
      ...stats,
      foraged: count(stats.foraged),
      imps: count(stats.imps),
      truffles: count(stats.truffles),
      goats: count(stats.goats),
    },
  };
}

/** Las z zapisu (stary zapis bez `las` — pusty Las dopisany w miejscu). */
export function forestOf(state) {
  if (!isObject(state.las)) state.las = emptyForest();
  return state.las;
}

/** Czy Las jest otwarty (list Wujka Romana). */
export const forestOpen = (state) => Boolean(state.las?.open);

/** Czy polana jest odzyskana. */
export const gladeOpen = (state, id) => forestOpen(state) && (state.las.glades || []).includes(id);

/** Pierwsza nieodzyskana polana (na ścieżce do niej leży stos maili) albo null — cały Las odzyskany. */
export function nextGlade(state) {
  const open = state.las?.glades || [];
  return GLADES.find((glade) => !open.includes(glade.id)) || null;
}

/** Polana, z której prowadzi ścieżka do polany `id` (tam stoi stos maili i chochliki-strażnicy). */
export const pathFrom = (id) => GLADE_IDS[Math.max(0, GLADE_IDS.indexOf(id) - 1)];

/** Otwarcie Lasu (list Wujka): pierwsza polana odzyskana. → czy otwarty teraz. */
export function openForest(state) {
  const las = forestOf(state);
  if (las.open) return false;
  las.open = true;
  las.since = state.day;
  if (!las.glades.includes(GLADE_IDS[0])) las.glades.unshift(GLADE_IDS[0]);
  return true;
}

// ---------- Runo ----------

/** Wagi runa polany `glade` tej pory roku (rodzaje z `bias` polany — waga × 2). → [[klucz, waga]…]. */
export function forageWeights(season, glade) {
  return Object.entries(FORAGE[season] || {}).map(([key, weight]) => [
    key,
    glade.bias.includes(FORAGE_KINDS[key]) ? weight * 2 : weight,
  ]);
}

// Losowanie z wagami: [[wartość, waga]…] → wartość (pusta lista — null).
function weighted(rng, entries) {
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  if (total <= 0) return null;
  let roll = rng.next() * total;
  for (const [value, weight] of entries) {
    roll -= weight;
    if (roll < 0) return value;
  }
  return entries[entries.length - 1][0];
}

/** Runo jednej polany na dziś (bez pogody): `fill` z wolnych miejsc. → [{ glade, slot, key }]. */
function gladeForage(rng, season, glade, taken = []) {
  const free = rng.shuffle(
    Array.from({ length: glade.slots }, (_, slot) => slot).filter((slot) => !taken.includes(slot)),
  );
  const amount = Math.min(free.length, rng.int(glade.fill[0], glade.fill[1]));
  const weights = forageWeights(season, glade);
  return free.slice(0, amount).map((slot) => ({ glade: glade.id, slot, key: weighted(rng, weights) }));
}

/**
 * Runo na dziś na odzyskanych polanach: `fill` każdej polany, po deszczu i w burzę +`rain` grzybów w Grzybowym
 * zagajniku (wolne miejsca, pora roku z grzybami), w śnieg +`snow` szyszka na pierwszej polanie. → lista miejsc.
 */
export function rollForage(state, rng) {
  const season = seasonOf(state.day);
  const spots = [];
  for (const glade of GLADES) {
    if (gladeOpen(state, glade.id)) spots.push(...gladeForage(rng, season, glade));
  }
  const weather = state.weather?.today;
  const extra = (gladeId, keys, amount) => {
    const glade = gladeById(gladeId);
    if (!gladeOpen(state, gladeId) || !keys.length) return;
    const taken = spots.filter((spot) => spot.glade === gladeId).map((spot) => spot.slot);
    const free = rng.shuffle(
      Array.from({ length: glade.slots }, (_, slot) => slot).filter((slot) => !taken.includes(slot)),
    );
    const weights = forageWeights(season, glade).filter(([key]) => keys.includes(key));
    for (const slot of free.slice(0, amount)) spots.push({ glade: gladeId, slot, key: weighted(rng, weights) });
  };
  const mushrooms = Object.keys(FORAGE[season] || {}).filter((key) => FORAGE_KINDS[key] === "grzyb");
  if (isRainy(weather)) extra("zagajnik", mushrooms, FORAGE_WEATHER.rain);
  if (weather === "snieg") extra(GLADE_IDS[0], ["las:szyszka"], FORAGE_WEATHER.snow);
  return spots;
}

/** Miejsce z runem `slot` na polanie `glade` (dziś) albo null. */
export const spotAt = (state, glade, slot) =>
  (state.las?.spots || []).find((spot) => spot.glade === glade && spot.slot === slot) || null;

/** Chochlik, który zasłania miejsce z runem (albo null). */
export const impOnSpot = (state, glade, slot) =>
  (state.las?.imps || []).find((imp) => imp.glade === glade && imp.spot === slot) || null;

/** Zebranie runa (stuknięcie): do plecaka; zasłonięte przez chochlika albo pełny plecak — zostaje. */
export function pickSpot(state, glade, slot) {
  const las = forestOf(state);
  const spot = spotAt(state, glade, slot);
  if (!spot) return fail("brak-przedmiotu");
  if (impOnSpot(state, glade, slot)) return fail("chochlik");
  if (!canAdd(state, spot.key, 1)) return fail("pelny");
  deliver(state, spot.key, 1);
  las.spots = las.spots.filter((entry) => entry !== spot);
  las.stats.foraged += 1;
  return { ok: true, key: spot.key, count: 1 };
}

// ---------- Chochliki Pracu Pracu ----------

// Nowy chochlik rodzaju `kind` na polanie `glade` (zasłania miejsce `spot` albo siedzi na krzaku/pniu `perch` —
// najpierw na wolnym, żeby dwa nie siedziały na jednym). Strażnik stosu maili (`pile`) ma stałe miejsce przy stosie:
// `perch` = jego numer (scena Lasu — `forest.guards`), więc po przegonieniu jednego reszta nie przeskakuje.
function addImp(las, rng, kind, glade, { spot = null, pile = false, guard = 0 } = {}) {
  const taken = las.imps.filter((imp) => imp.glade === glade && imp.spot === null && !imp.pile).map((imp) => imp.perch);
  const free = Array.from({ length: FOREST_IMPS.perches }, (_, at) => at).filter((at) => !taken.includes(at));
  const seat = free.length ? free[rng.int(0, free.length - 1)] : rng.int(0, FOREST_IMPS.perches - 1);
  const imp = { id: las.nextImp, kind, glade, spot, perch: pile ? guard : seat, pile };
  las.nextImp += 1;
  las.imps.push(imp);
  return imp;
}

// Chochlik psotnik: rodzaj, który zasłania runo, siada na wolnym pasującym miejscu odzyskanej polany; gdy takiego nie
// ma — siedzi na krzaku albo pniu (nie zasłania niczego, tylko dzwoni i gada).
function wanderImp(state, rng) {
  const las = state.las;
  const kind = rng.pick(IMP_IDS);
  const blocks = IMPS[kind].blocks;
  const free = las.spots.filter(
    (spot) =>
      blocks &&
      (blocks === "*" || FORAGE_KINDS[spot.key] === blocks) &&
      !las.imps.some((imp) => imp.glade === spot.glade && imp.spot === spot.slot),
  );
  if (free.length) {
    const spot = rng.pick(free);
    return addImp(las, rng, kind, spot.glade, { spot: spot.slot });
  }
  return addImp(las, rng, kind, rng.pick(las.glades));
}

/**
 * Rano: chochliki z wczoraj odchodzą. Póki ścieżka jest zastawiona — stos maili do następnej polany (`gap` dni po
 * otwarciu poprzedniej) pilnowany przez `guards` chochlików i 1–2 psotników na odzyskanych polanach; potem psotnicy
 * tylko czasem (szansa `after.chance`, 1–`after.max`). → { wander, guards, pile } (`pile` — polana za stosem).
 */
export function spawnImps(state, rng) {
  const las = state.las;
  las.imps = [];
  const next = nextGlade(state);
  if (next && !las.pile && state.day >= las.openedDay + FOREST_IMPS.gap) las.pile = { glade: next.id, hits: 0 };
  let guards = 0;
  if (las.pile) {
    const glade = gladeById(las.pile.glade);
    guards = rng.int(glade.guards[0], glade.guards[1]);
    for (let index = 0; index < guards; index += 1)
      addImp(las, rng, rng.pick(IMP_IDS), pathFrom(glade.id), { pile: true, guard: index });
  }
  let wander = 0;
  if (next) wander = rng.int(FOREST_IMPS.wander[0], FOREST_IMPS.wander[1]);
  else if (rng.next() < FOREST_IMPS.after.chance) wander = rng.int(1, FOREST_IMPS.after.max);
  for (let index = 0; index < wander; index += 1) wanderImp(state, rng);
  return { wander, guards, pile: las.pile?.glade || null };
}

/**
 * „Hu-hu!” na chochlika `id` (Analiza 13, rozdz. 3.3): ucieka z dymkiem i zostawia przyklejone runo. Ulepszenia hu-hu
 * z Warsztatu (zasięg > 0) przeganiają też chochliki dookoła — `near(imp, target)` (scena Lasu liczy odległość
 * kafelków; bez sceny — ta sama polana), tęczowe hu-hu — wszystkie naraz. Bez walki, bez serduszek, bez przegranej.
 * → { ok, imps: [przegonione], freed, line, flees } albo { ok: false, reason }.
 */
export function shooImp(state, id, { level = state.levels?.huhu || 0, near = null } = {}) {
  const las = forestOf(state);
  const target = las.imps.find((imp) => imp.id === id);
  if (!target) return fail("nie-ma-szkodnika");
  const { range } = hootOf(level);
  const close = near || ((imp) => imp.glade === target.glade);
  const gone = las.imps.filter(
    (imp) => imp === target || range === Infinity || (range > 0 && close(imp, target, range)),
  );
  las.imps = las.imps.filter((imp) => !gone.includes(imp));
  las.stats.imps += gone.length;
  return {
    ok: true,
    imps: gone,
    freed: gone.filter((imp) => imp.spot !== null).length,
    line: HOOT_LINE,
    flees: IMPS[target.kind]?.flees || "",
  };
}

/** Chochliki pilnujące stosu maili (dziś). */
export const pileGuards = (state) => (state.las?.imps || []).filter((imp) => imp.pile);

/**
 * Huknięcie w stos maili (gdy nie pilnuje go już żaden chochlik): kartki fruwają jak liście; po `hits` huknięciach
 * polana za stosem jest odzyskana na zawsze i od razu dostaje swoje runo. → { ok, hits, need, opened } albo powód.
 */
export function hitPile(state) {
  const las = forestOf(state);
  if (!las.pile) return fail("brak-stosu");
  if (pileGuards(state).length) return fail("stos-pilnowany");
  las.pile.hits += 1;
  const need = FOREST_IMPS.hits;
  if (las.pile.hits < need) return { ok: true, hits: las.pile.hits, need, opened: null };
  const opened = openGlade(state, las.pile.glade);
  return { ok: true, hits: need, need, opened };
}

// Odzyskanie polany `id`: zapis, dzień otwarcia i dzisiejsze runo na nowej polanie (osobne ziarno).
function openGlade(state, id) {
  const las = state.las;
  if (!las.glades.includes(id)) las.glades.push(id);
  las.glades = GLADE_IDS.filter((glade) => las.glades.includes(glade));
  las.pile = null;
  las.openedDay = state.day;
  const rng = createRng(`farma:${state.seed}:${state.day}:las:${id}`);
  las.spots.push(...gladeForage(rng, seasonOf(state.day), gladeById(id)));
  return id;
}

// ---------- Dziczy zakątek ----------

/** Żołędzie Sówki: plecak + skrzynia w domu. */
const acornsOf = (state) => countOf(state.bag, BOAR_FEED.key) + countOf(state.chest, BOAR_FEED.key);

/** Czy dziki są dziś nakarmione. */
export const boarsFed = (state) => count(state.las?.boars?.fedDay) === state.day;

/**
 * Korytko w Dziczym zakątku: `acorns` żołędzi (najpierw z plecaka, potem ze skrzyni), raz dziennie. Rano — szansa na
 * truflę, a tej nocy dziki nie przyjdą na farmę (sim/pests.js, `boarsArrive` z `fed`). → { ok } albo powód.
 */
export function feedBoars(state) {
  const las = forestOf(state);
  if (!gladeOpen(state, "zakatek")) return fail("polana-zamknieta");
  if (boarsFed(state)) return fail("juz-nakarmione");
  if (acornsOf(state) < BOAR_FEED.acorns) return fail("brak-zoledzi");
  const fromBag = Math.min(countOf(state.bag, BOAR_FEED.key), BOAR_FEED.acorns);
  takeFrom(state.bag, BOAR_FEED.key, fromBag);
  takeFrom(state.chest, BOAR_FEED.key, BOAR_FEED.acorns - fromBag);
  las.boars.fedDay = state.day;
  return { ok: true, acorns: BOAR_FEED.acorns };
}

/** Czy dziki jadły wczoraj wieczorem (rano po karmieniu: trufla i noc bez dzików na farmie). */
export const fedLastNight = (state) => forestOpen(state) && count(state.las.boars?.fedDay) === state.day - 1;

/** Rano po karmieniu: trufla z szansą `chance`, najpóźniej przy co `pity`. karmieniu. → czy jest trufla. */
function truffleMorning(state, rng) {
  const boars = state.las.boars;
  const lucky = boars.pity + 1 >= BOAR_FEED.pity || rng.next() < BOAR_FEED.chance;
  if (lucky) {
    boars.pity = 0;
    state.las.truffles += 1;
  } else boars.pity += 1;
  return lucky;
}

/** Zebranie trufli z Dziczego zakątka (pełny plecak — zostaje). */
export function pickTruffle(state) {
  const las = forestOf(state);
  if (!las.truffles) return fail("brak-przedmiotu");
  if (!canAdd(state, BOAR_FEED.truffle, 1)) return fail("pelny");
  deliver(state, BOAR_FEED.truffle, 1);
  las.truffles -= 1;
  las.stats.truffles += 1;
  return { ok: true, key: BOAR_FEED.truffle, count: 1 };
}

// ---------- Ćmia latarenka ----------

/** Czy latarenka wisi dziś na gałęzi. */
export const lanternHung = (state) => count(state.las?.lantern?.hungDay) === state.day;

/** Zawieszenie latarenki na Ćmiej polance (raz dziennie). → { ok } albo powód. */
export function hangLantern(state) {
  const las = forestOf(state);
  if (!gladeOpen(state, "polanka")) return fail("polana-zamknieta");
  if (lanternHung(state)) return fail("juz-wisi");
  las.lantern.hungDay = state.day;
  return { ok: true };
}

/**
 * Ćmy, które mogą przylecieć rano dnia `day` (pora roku i pogoda poranka; Ćma Festynowa — tylko w noc po festynie,
 * czyli gdy latarenka wisiała w dzień festynu). → [[id, waga]…].
 */
export function mothChances(day, weather) {
  const season = seasonOf(day);
  const festivalNight = calendarOf(day - 1).seasonDay === FESTIVAL_DAY;
  return MOTH_IDS.filter((id) => {
    const moth = MOTHS[id];
    if (moth.seasons && !moth.seasons.includes(season)) return false;
    if (moth.weather && !moth.weather.includes(weather)) return false;
    if (moth.festival && !festivalNight) return false;
    return true;
  }).map((id) => [id, MOTHS[id].weight]);
}

/**
 * Rano po nocy z latarenką: `min`–`max` ciem (różnych). Sówka je liczy i wypuszcza — wpis do albumu; za każdy nowy
 * rodzaj `reward` Dziupaków; przy ostatniej nowej ćmie — Lampka z ćmami (`decor`). → { list, fresh, money, complete,
 * decor }.
 */
function mothsMorning(state, rng) {
  const las = state.las;
  const chances = mothChances(state.day, state.weather?.today);
  const amount = Math.min(chances.length, rng.int(LANTERN.min, LANTERN.max));
  const list = [];
  for (let index = 0; index < amount; index += 1) {
    const id = weighted(
      rng,
      chances.filter(([moth]) => !list.includes(moth)),
    );
    if (id) list.push(id);
  }
  const fresh = list.filter((id) => !las.moths[id]);
  for (const id of list) las.moths[id] = (las.moths[id] || 0) + 1;
  const money = fresh.length * LANTERN.reward;
  state.money += money;
  state.stats.earned += money;
  const complete = fresh.length > 0 && albumCount(state) === MOTH_IDS.length;
  // Cały album (etap L5): Lampka z ćmami do posiadanych ozdób — od razu stoi w chatce, gdy miejsce na lampę puste.
  if (complete) giveAlbumLamp(state);
  return { list, fresh, money, complete, decor: complete ? LANTERN.decor : null };
}

/** Nagroda za cały Album ciem: `LANTERN.decor` do posiadanych ozdób, a gdy lampy w chatce jeszcze nie ma — stoi. */
function giveAlbumLamp(state) {
  const decor = state.decor;
  if (!decor) return;
  if (!decor.owned.includes(LANTERN.decor)) decor.owned.push(LANTERN.decor);
  if (!decor.lampa) decor.lampa = LANTERN.decor;
}

/** Przy wczytaniu: pełny Album ciem, a Lampki z ćmami nie ma w posiadanych ozdobach — wraca (bez stawiania). */
export function restoreAlbumLamp(state) {
  if (state.decor && albumCount(state) === MOTH_IDS.length && !state.decor.owned.includes(LANTERN.decor))
    state.decor.owned.push(LANTERN.decor);
}

/** Ile rodzajów ciem jest w albumie. */
export const albumCount = (state) => MOTH_IDS.filter((id) => count(state.las?.moths?.[id]) > 0).length;

// ---------- Zabłąkana kózka ----------

/** Dzień pory roku, w którym kózka się gubi (z ziarnem zapisu, `from`–`to`, nigdy w festyn). */
export function goatDayOf(seed, year, season) {
  const rng = createRng(`farma:${seed}:las:kozka:${year}:${season}`);
  const day = rng.int(LOST_GOAT.from, LOST_GOAT.to - 1);
  return day >= FESTIVAL_DAY ? day + 1 : day;
}

/** Rano: czy dziś gubi się kózka (raz na porę roku, od jej dnia, nie w festyn). → zdarzenie albo null. */
function goatMorning(state, rng) {
  const las = state.las;
  const calendar = calendarOf(state.day);
  const key = `${calendar.year}:${calendar.season}`;
  if (las.lostGoat || las.goats.includes(key) || calendar.seasonDay === FESTIVAL_DAY) return null;
  if (calendar.seasonDay < goatDayOf(state.seed, calendar.year, calendar.season)) return null;
  const glade = gladeById(rng.pick(las.glades));
  las.lostGoat = {
    day: state.day,
    goat: rng.pick(LOST_GOAT.goats),
    glade: glade.id,
    bush: rng.int(0, glade.bushes - 1),
    tries: 0,
  };
  las.goats.push(key);
  return { type: "lostGoat", goat: las.lostGoat.goat };
}

/**
 * Sprawdzenie krzaka `bush` na polanie `glade`: przy właściwym — „Meee!”, kózka wraca do Sowiogrodu, płatki przyjaźni
 * z kózką i z Klementyną i `gift` rzeczy z runa tej pory roku. → { ok, found, goat, gift, friends } albo powód.
 */
export function searchBush(state, glade, bush) {
  const las = forestOf(state);
  const lost = las.lostGoat;
  if (!lost || lost.day !== state.day) return fail("brak-kozki");
  if (lost.glade !== glade || lost.bush !== bush) {
    lost.tries += 1;
    return { ok: true, found: false, goat: lost.goat };
  }
  las.lostGoat = null;
  las.stats.goats += 1;
  const rng = createRng(`farma:${state.seed}:${state.day}:las:kozka`);
  const key = weighted(rng, Object.entries(FORAGE[seasonOf(state.day)] || {}));
  if (key) deliver(state, key, LOST_GOAT.gift);
  const friends = [
    befriend(state, lost.goat, LOST_GOAT.petals, "las"),
    befriend(state, "klementyna", LOST_GOAT.petals, "las"),
  ];
  return { ok: true, found: true, goat: lost.goat, gift: key ? { key, count: LOST_GOAT.gift } : null, friends };
}

// ---------- Poranek ----------

/**
 * Poranek w Lesie (sim/day.js, po listach — także w dniu listu otwierającego Las). Kolejność: kózka z wczoraj wraca
 * sama, trufla po karmieniu dzików, Tryb Przytulny (bez chochlików; polany otwierają się same, po jednej dziennie),
 * runo na dziś, chochliki i stos maili, ćmy po nocy z latarenką, zabłąkana kózka. → lista zdarzeń do karty „Poranek”.
 */
export function forestMorning(state, { cozy = false } = {}) {
  if (!forestOpen(state)) return [];
  const las = forestOf(state);
  const rng = createRng(`farma:${state.seed}:${state.day}:las`);
  const events = [];
  if (las.lostGoat && las.lostGoat.day < state.day) {
    events.push({ type: "goatBack", goat: las.lostGoat.goat });
    las.lostGoat = null;
  }
  if (fedLastNight(state)) events.push({ type: "forestBoars", truffle: truffleMorning(state, rng) });
  if (cozy) {
    las.imps = [];
    las.pile = null;
    const next = nextGlade(state);
    if (next && las.openedDay < state.day && las.since < state.day) {
      las.glades.push(next.id);
      las.glades = GLADE_IDS.filter((glade) => las.glades.includes(glade));
      las.openedDay = state.day;
      events.push({ type: "gladeOpened", glade: next.id, cozy: true });
    }
  }
  las.spots = rollForage(state, rng);
  const imps = cozy ? { wander: 0, guards: 0, pile: null } : spawnImps(state, rng);
  events.push({ type: "forest", spots: las.spots.length, imps: imps.wander + imps.guards, pile: imps.pile });
  if (gladeOpen(state, "polanka") && count(las.lantern.hungDay) === state.day - 1) {
    events.push({ type: "moths", ...mothsMorning(state, rng) });
  }
  const goat = goatMorning(state, rng);
  if (goat) events.push(goat);
  return events;
}

/** Podsumowanie Lasu (Rekordy, Sowia Akademia — etap L6). */
export function forestSummary(state) {
  const las = state.las;
  return {
    forest: forestOpen(state),
    foraged: count(las?.stats?.foraged),
    imps: count(las?.stats?.imps),
    truffles: count(las?.stats?.truffles),
    moths: albumCount(state),
    glades: (las?.glades || []).length,
  };
}
