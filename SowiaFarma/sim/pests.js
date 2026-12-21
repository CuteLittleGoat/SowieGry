// Sowia Farma — gołębie i dziki bez walki (Analiza 8, rozdz. 10). Zasady przytulne: szkoda jest mała i ma limit,
// zawsze można przepędzić szkodniki przed snem (liczy się tylko to, co zostanie na noc), przepędzone zwierzaki uciekają
// i czasem coś zostawiają (piórko, trufla), strachy i płot zmniejszają odwiedziny, a Tryb Przytulny wyłącza szkodniki.
//
// Stan: `state.pests = { pigeons: [{ areaId, index }], boars: null | { count }, boarIn, shooed: { pigeons, boars } }`.
// `boarIn` — za ile dni przyjdą dziki (null — nigdy: kamienny murek).
import { createRng } from "../../shared/engine/rng.js";
import { PESTS } from "../config.js";
import { CREATURES, hootOf, scares } from "../creatures.js";
import { SCARECROWS } from "../data/items.js";
import { plantById, stageLength } from "../data/plants.js";
import { FENCE_VISITS } from "../data/upgrades.js";
import { coords, tilesOf } from "./areas.js";
import { deliver } from "./bag.js";

const PIGEON_AREAS = CREATURES.pigeon.areas;

/** Strachy stojące w miejscu `areaId`: [{ x, y, level }]. */
export function scarecrowsIn(state, areaId) {
  const area = state.areas[areaId];
  const result = [];
  tilesOf(area).forEach((tile, index) => {
    const [kind, level] = String(tile.obj || "").split(":");
    if (kind === "strach" && SCARECROWS[level]) result.push({ ...coords(area, index), level: Number(level) });
  });
  return result;
}

/** Jak bardzo kafelek jest chroniony strachem: szansa, że gołąb go ominie (0 — bez ochrony, 1 — zawsze omija). */
export function protection(state, areaId, index) {
  const area = state.areas[areaId];
  if (!area?.w) return 0;
  const { x, y } = coords(area, index);
  let best = 0;
  for (const scarecrow of scarecrowsIn(state, areaId)) {
    const info = SCARECROWS[scarecrow.level];
    if (Math.hypot(scarecrow.x - x, scarecrow.y - y) <= info.radius) best = Math.max(best, info.avoid);
  }
  return best;
}

/** Świeżo zasiane grządki (wczoraj albo dziś, jeszcze bez zbioru) — tam przylatują gołębie (rozdz. 10.2). */
export function freshTiles(state, day = state.day) {
  const result = [];
  for (const areaId of PIGEON_AREAS) {
    tilesOf(state.areas[areaId]).forEach((tile, index) => {
      if (tile.plant && !tile.harvests && tile.sown >= day - 1) result.push({ areaId, index });
    });
  }
  return result;
}

/**
 * Rano: 0–3 gołębie na świeżo zasianych grządkach (nie w deszcz, burzę i śnieg, nie przed 3. dniem, nie w Trybie
 * Przytulnym). Gołąb, którego grządkę chroni strach, odlatuje od razu („Strach-sowa przegonił…”).
 * → { came, scared }.
 */
export function spawnPigeons(state, rng, { cozy = false } = {}) {
  state.pests.pigeons = [];
  if (cozy || state.day < PESTS.pigeonsFromDay || ["deszcz", "burza", "snieg"].includes(state.weather.today)) {
    return { came: 0, scared: 0 };
  }
  const fresh = rng.shuffle(freshTiles(state));
  const count = Math.min(fresh.length, rng.int(0, PESTS.pigeonsPerDay));
  let scared = 0;
  for (const target of fresh.slice(0, count)) {
    if (rng.next() < protection(state, target.areaId, target.index)) scared += 1;
    else state.pests.pigeons.push(target);
  }
  return { came: count, scared };
}

/**
 * Noc: gołębie, które zostały na polu, wydziobują nasiona ze swojej grządki — rano jest znowu pusta i przekopana
 * (tracisz jedno nasiono). Najwyżej `PESTS.pigeonDamage` grządek na noc; potem gołębie odlatują. → liczba grządek.
 */
export function pigeonsNight(state) {
  let eaten = 0;
  for (const pigeon of state.pests.pigeons) {
    if (eaten >= PESTS.pigeonDamage) break;
    const tile = tilesOf(state.areas[pigeon.areaId])[pigeon.index];
    if (!tile?.plant || tile.harvests) continue;
    clearPlant(tile);
    eaten += 1;
  }
  state.pests.pigeons = [];
  return eaten;
}

/** Usuwa roślinę z kafelka (grządka zostaje przekopana, woda i urządzenie zostają). */
export function clearPlant(tile) {
  delete tile.plant;
  delete tile.age;
  delete tile.harvests;
  delete tile.sown;
  delete tile.dry;
  delete tile.fert;
  delete tile.boost;
  // Roślinki-zwierzątka (etap 4, Z1): pogłaskania.
  delete tile.pet;
  delete tile.petDays;
  delete tile.careDays;
  // Mrozy (Analiza 14): Słomiany kapturek odchodzi razem z rośliną.
  delete tile.cover;
  return tile;
}

/**
 * Noc: dziki, których Sówka nie przepędziła, ryją 1–2 grządki z warzywami korzeniowymi — roślina cofa się o 1 etap
 * (nie znika), grządka zostaje przekopana. Potem rodzinka wraca do lasu. → liczba grządek.
 */
export function boarsNight(state, rng) {
  if (!state.pests.boars) return 0;
  state.pests.boars = null;
  const roots = [];
  tilesOf(state.areas.pole).forEach((tile) => {
    const entry = plantById(tile.plant);
    if (entry?.root && tile.age > 0) roots.push({ tile, entry });
  });
  const limit = Math.min(roots.length, rng.int(1, PESTS.boarDamage));
  rng.shuffle(roots);
  for (const { tile, entry } of roots.slice(0, limit)) tile.age = Math.max(0, tile.age - stageLength(entry));
  return limit;
}

/** Odstęp do następnej wizyty dzików według poziomu płotu (null — nigdy). */
export function boarInterval(state, rng) {
  const range = FENCE_VISITS[Math.min(FENCE_VISITS.length - 1, state.levels.plot || 0)];
  return range ? rng.int(range[0], range[1]) : null;
}

/**
 * Nowy dzień: odliczanie do wizyty dzików (mgła — dwa dni naraz); gdy dojdzie do zera, rano rodzinka drzemie na skraju
 * pola (w burzę — dzień później). Kamienny murek — dziki nie przychodzą. `fed` — wczoraj wieczorem Sówka nakarmiła
 * dziki w Dziczym zakątku (Las za farmą, sim/forest.js): tej nocy nie przyszły, odliczanie stoi w miejscu o dzień.
 * → true, gdy przyszły.
 */
export function boarsArrive(state, rng, { cozy = false, fed = false } = {}) {
  if (cozy) return false;
  if (state.pests.boarIn === null || state.pests.boarIn === undefined) {
    state.pests.boarIn = boarInterval(state, rng);
    if (state.pests.boarIn === null) return false;
  }
  if (fed) return false;
  state.pests.boarIn -= state.weather.today === "mgla" ? 2 : 1;
  if (state.pests.boarIn > 0 || state.weather.today === "burza") {
    state.pests.boarIn = Math.max(0, state.pests.boarIn);
    return false;
  }
  state.pests.boars = { count: rng.int(2, 3) };
  state.pests.boarIn = boarInterval(state, rng);
  return true;
}

/**
 * „Hu-hu!” — przepędzenie (rozdz. 10.2–10.3). `target`: { kind: "pigeon", areaId, index } albo { kind: "boar" }.
 * Zasięg według poziomu „Hu-hu!” (`level`): 0 — tylko wskazany zwierzak, 2–4 kafelki — gołębie dookoła w tym samym
 * miejscu, tęczowe — wszystkie szkodniki naraz. Zostaje czasem gołębie piórko albo trufla (do plecaka, a gdy pełny —
 * do skrzyni). → { ok, pigeons, boars, drops: [klucz…] } albo { ok: false, reason }.
 */
export function shoo(state, target, { level = state.levels?.huhu || 0 } = {}) {
  const hoot = hootOf(level);
  const result = { ok: false, pigeons: 0, boars: 0, drops: [] };
  const pests = state.pests;
  const rng = createRng(`farma:${state.seed}:${state.day}:hu:${pests.shooed.pigeons + pests.shooed.boars}`);
  const everything = hoot.range === Infinity;
  if (target?.kind === "pigeon" || everything) {
    const keep = [];
    const area = target?.areaId ? state.areas[target.areaId] : null;
    const center = area?.w && target.index >= 0 ? coords(area, target.index) : null;
    for (const pigeon of pests.pigeons) {
      const same = target?.kind === "pigeon" && pigeon.areaId === target.areaId && pigeon.index === target.index;
      let near = false;
      if (!same && center && pigeon.areaId === target.areaId && hoot.range > 0) {
        const at = coords(area, pigeon.index);
        near = Math.max(Math.abs(at.x - center.x), Math.abs(at.y - center.y)) <= hoot.range;
      }
      if ((same || near || everything) && scares("pigeon", hoot.power)) result.pigeons += 1;
      else keep.push(pigeon);
    }
    pests.pigeons = keep;
  }
  if ((target?.kind === "boar" || everything) && pests.boars && scares("boar", hoot.power)) {
    result.boars = 1;
    pests.boars = null;
  }
  if (!result.pigeons && !result.boars) return { ok: false, reason: "nie-ma-szkodnika", ...result };
  for (let count = 0; count < result.pigeons; count += 1) {
    if (rng.next() < CREATURES.pigeon.drop.chance) result.drops.push(CREATURES.pigeon.drop.key);
  }
  if (result.boars && rng.next() < CREATURES.boar.drop.chance) result.drops.push(CREATURES.boar.drop.key);
  for (const key of result.drops) deliver(state, key, 1);
  pests.shooed.pigeons += result.pigeons;
  pests.shooed.boars += result.boars;
  result.ok = true;
  return result;
}
