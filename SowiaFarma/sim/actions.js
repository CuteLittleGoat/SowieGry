// Sowia Farma — czynności na kafelkach (Analiza 8, rozdz. 6.2, 8.1, 12, 13.1): przekopanie, siew, podlanie, zbiór,
// nawóz, stawianie i zabieranie urządzeń, napełnianie konewki, „automatyczne narzędzie” i narzędzie z obszarem według
// poziomu. Czyste funkcje: zmieniają przekazany `state` i zwracają wynik { ok, type, … } albo { ok: false, reason }
// (kody powodów — config.js REASONS). Nie ma staminy: każda czynność jest darmowa i można ją powtarzać. Konewka ma
// pojemność (napełnianie przy studni nic nie kosztuje), tęczowa jest bez dna.
import { createRng } from "../../shared/engine/rng.js";
import { AREAS, PEN, QUALITY, WATERING_WEATHER, seasonOf } from "../config.js";
import {
  CAN_CAPACITY,
  FERTILIZERS,
  PREMIUM_SEEDS,
  PREMIUM_STOCKS,
  PREMIUM_TOOLS,
  PREMIUM_WARN,
  SCARECROWS,
  SICKLE_DOUBLE,
  SPRINKLERS,
  isCrop,
  isKeepsake,
  sprinklerCells,
  toolArea,
} from "../data/items.js";
import { COVER } from "../data/frost.js";
import { EGG_LAYERS, SURPRISES, cropKey, inSeason, isAnimal, plantById, seedKey } from "../data/plants.js";
import { farmBoosts } from "../data/tree.js";
import { coords, indexAt, isPlantable, penAsleep, tileAt, tilesOf } from "./areas.js";
import { addTo, canAdd, chestCapacity, countOf, deliver, fits, takeFrom } from "./bag.js";
import { todayBoosts } from "./cures.js";
import { freezes } from "./frost.js";
import { grantMineItem } from "./mine.js";
import { clearPlant, shoo } from "./pests.js";

// Wynik nieudanej czynności z kodem powodu (tekst — `reasonText` w config.js).
const fail = (reason, extra = {}) => ({ ok: false, reason, ...extra });

// ---------- Konewka ----------

/**
 * Pojemność konewki według poziomu (Infinity — tęczowa, bez dna); Sowie Drzewko (P7) — „Pojemna konewka” z Gałązki
 * Farmy: +5 porcji.
 */
export const canCapacity = (state) => {
  const base = CAN_CAPACITY[Math.min(CAN_CAPACITY.length - 1, state.levels.konewka || 0)];
  return base === Infinity ? Infinity : base + farmBoosts(state).can;
};

/** Ile wody w konewce (Infinity dla tęczowej). */
export const waterLeft = (state) => (canCapacity(state) === Infinity ? Infinity : state.can);

/** Napełnienie konewki przy studni albo beczce na deszczówkę. */
export function refill(state) {
  const capacity = canCapacity(state);
  state.can = capacity === Infinity ? 0 : capacity;
  return { ok: true, type: "refill", water: waterLeft(state) };
}

// ---------- Przekopanie ----------

/** Motyka: trawa → przekopana grządka; kamień albo pieniek → trawa (rozdz. 13.3). Tylko na polu i w ogrodzie. */
export function hoe(state, areaId, index) {
  const tile = tileAt(state, areaId, index);
  if (!tile || !AREAS[areaId]?.hoe) return fail("nic-do-przekopania");
  if (tile.obj) return fail("zajete");
  if (tile.t === "kamien" || tile.t === "pien") {
    const from = tile.t;
    tile.t = "trawa";
    state.stats.cleared += 1;
    return { ok: true, type: "hoe", areaId, index, from, to: "trawa" };
  }
  if (tile.t !== "trawa") return fail(tile.plant ? "zajete" : "nic-do-przekopania");
  tile.t = "grzadka";
  return { ok: true, type: "hoe", areaId, index, from: "trawa", to: "grzadka" };
}

// ---------- Siew ----------

/** Czy roślinę `entry` można posadzić w miejscu `areaId` teraz (miejsce i pora roku). → kod powodu albo null. */
export function sowProblem(state, areaId, entry) {
  const area = AREAS[areaId];
  if (!area || !entry) return "nie-tu";
  if (!area.accepts.includes(entry.place)) return "nie-tu";
  if (area.seasonal && !inSeason(entry, seasonOf(state.day))) return "nie-ta-pora";
  return null;
}

/** Siew nasion (w domu — sadzonki) na pustej przekopanej grządce, stole w szklarni albo w doniczce. */
export function sow(state, areaId, index, plantId) {
  const tile = tileAt(state, areaId, index);
  const entry = plantById(plantId);
  if (!tile) return fail("brak-miejsca");
  if (tile.plant || tile.obj) return fail("zajete");
  if (AREAS[areaId]?.hoe && tile.t !== "grzadka") return fail("nie-przekopane");
  if (!isPlantable(tile)) return fail("brak-miejsca");
  const problem = sowProblem(state, areaId, entry);
  if (problem) return fail(problem);
  const key = seedKey(entry);
  if (!takeFrom(state.bag, key, 1)) return fail("brak-nasion");
  // Niespodzianka (SURPRISES): z nasion Kalafiora czasem wyrasta Kozi kalafior — los z ziarnem miejsca i siewu.
  // Roślinki-zwierzątka (`noSurprise`, etap 4 — Z1) nigdy nie mają kozich odmian.
  const surprise = !entry.noSurprise && SURPRISES[entry.id];
  const roll =
    surprise && createRng(`farma:${state.seed}:${state.day}:niespodzianka:${areaId}:${index}:${state.stats.sown}`);
  tile.plant = roll && roll.next() < surprise.chance ? surprise.plant : entry.id;
  tile.age = 0;
  tile.harvests = 0;
  tile.sown = state.day;
  tile.dry = 0;
  state.stats.sown += 1;
  return { ok: true, type: "sow", areaId, index, plant: tile.plant };
}

// ---------- Podlewanie ----------

/** Na ile nocy starcza podlanie kafelka (doniczki w domu 3, z podstawkami 4; „ziemia, która trzyma wodę” — 2). */
export function wetNights(state, areaId, tile) {
  const area = AREAS[areaId];
  if (areaId === "dom") return area.waterDays + (state.levels.podstawki ? 1 : 0);
  return FERTILIZERS[tile?.fert]?.retain || area.waterDays;
}

/** Podlanie konewką. Zużywa 1 porcję wody (tęczowa konewka i konewki za Wypluffki — bez dna: `bottomless`). */
export function water(state, areaId, index, { bottomless = false } = {}) {
  const tile = tileAt(state, areaId, index);
  const area = AREAS[areaId];
  if (!tile || !area) return fail("nic-do-podlania");
  if (!["grzadka", "stol", "slot"].includes(tile.t) || tile.obj) return fail("nic-do-podlania");
  if (area.kind === "slots" && !tile.plant) return fail("nic-do-podlania");
  if (area.alwaysWet) return fail("juz-mokre");
  const nights = wetNights(state, areaId, tile);
  if ((tile.wet || 0) >= nights) return fail("juz-mokre");
  if (!bottomless && waterLeft(state) <= 0) return fail("pusta-konewka");
  tile.wet = nights;
  if (!bottomless && canCapacity(state) !== Infinity) state.can -= 1;
  state.stats.watered += 1;
  return { ok: true, type: "water", areaId, index, water: waterLeft(state) };
}

// ---------- Zbiór ----------

/**
 * Szanse na ★★ i ★★★ dla kafelka (rozdz. 8.5): codzienne podlewanie, nawóz jakości, trzmiele w szklarni; roślina
 * niezwykła „deszcz” (Chmurkowiec, Analiza 12 R6) w deszczowy dzień — większa szansa na ★★ (`magic.silver`).
 */
export function qualityChances(state, areaId, tile) {
  const perfect = !(tile.dry > 0);
  // Roślinki-zwierzątka (etap 4, Z1 — Analiza 11, rozdz. 4.2): bez nawozu i trzmieli; codzienne podlewanie daje
  // PEN.base, a pogłaskanie — dodatek PEN.pet proporcjonalny do pogłaskanych nocy wzrostu od ostatniego zbioru.
  if (isAnimal(plantById(tile.plant))) {
    const share = tile.careDays > 0 ? Math.min(1, (tile.petDays || 0) / tile.careDays) : 0;
    return {
      silver: (perfect ? PEN.base.silver : 0) + PEN.pet.silver * share,
      gold: (perfect ? PEN.base.gold : 0) + PEN.pet.gold * share,
    };
  }
  if (areaId === "dom") return { silver: 0, gold: 0 };
  const fert = FERTILIZERS[tile.fert] || {};
  const bees = areaId === "szklarnia" && state.levels.trzmiele;
  const magic = plantById(tile.plant)?.magic;
  const rain = magic?.kind === "deszcz" && WATERING_WEATHER.includes(state.weather?.today) ? magic.silver : 0;
  // Przychodnia „Anty-Bul”: kropelki do oczu (zabieg dnia) — Sówka wypatrzy lepsze plony.
  const sharp = todayBoosts(state).silver;
  return {
    silver:
      (perfect ? QUALITY.perfect.silver : 0) + (fert.silver || 0) + (bees ? QUALITY.bees.silver : 0) + rain + sharp,
    gold: (perfect ? QUALITY.perfect.gold : 0) + (fert.gold || 0) + (bees ? QUALITY.bees.gold : 0),
  };
}

/** Losowanie jakości (1–3) z ziarnem zbioru. */
export function rollQuality(chances, roll) {
  if (roll < chances.gold) return 3;
  if (roll < chances.gold + chances.silver) return 2;
  return 1;
}

/** Czy roślina na kafelku jest gotowa do zbioru. */
export const isReady = (tile) => {
  const entry = plantById(tile?.plant);
  return Boolean(entry) && (tile.age || 0) >= entry.days;
};

/**
 * Zbiór gotowej rośliny do plecaka. Pełny plecak → nic się nie zmienia (roślina czeka na grządce bez końca — nic nie
 * ginie). Jednorazowa znika (grządka zostaje przekopana, nawóz się zużywa), wielokrotna odlicza do kolejnego plonu.
 * `into: "skrzynia"` — plon do skrzyni w domu (bez limitu miejsca; kózka-pomocnica, etap 3 P4b-2).
 */
export function harvest(state, areaId, index, { sickleLevel = state.levels.sierp || 0, into = "plecak" } = {}) {
  const tile = tileAt(state, areaId, index);
  const entry = plantById(tile?.plant);
  if (!entry) return fail("nic-do-zbioru");
  if (!isReady(tile)) return fail("nie-gotowa");
  const rng = createRng(`farma:${state.seed}:${state.day}:zbior:${areaId}:${index}:${tile.harvests || 0}`);
  const quality = rollQuality(qualityChances(state, areaId, tile), rng.next());
  const double = rng.next() < SICKLE_DOUBLE[Math.min(SICKLE_DOUBLE.length - 1, sickleLevel)];
  const count = entry.yield * (double ? 2 : 1);
  const key = cropKey(entry, quality);
  const toChest = into === "skrzynia";
  if (!toChest && !canAdd(state, key, count)) return fail("pelny");
  addTo(toChest ? state.chest : state.bag, key, count);
  state.stats.harvested += count;
  // Sowie Eventy (Analiza 16): warzywa i owoce osobno, kwiaty osobno.
  if (entry.category === "warzywo" || entry.category === "owoc") state.stats.greens = (state.stats.greens || 0) + count;
  if (entry.category === "kwiat") state.stats.flowers = (state.stats.flowers || 0) + count;
  // Zagroda (etap 4, Z1): zebrane składniki osobno (Rekordy, Sowia Akademia — etap Z4).
  if (isAnimal(entry)) state.stats.zagroda += count;
  // Z4: jajka kurze i kacze (osiągnięcie „Sto jajek”).
  if (EGG_LAYERS.includes(entry.id)) state.stats.eggs = (state.stats.eggs || 0) + count;
  if (!state.stats.species.includes(entry.id)) state.stats.species.push(entry.id);
  // Dodatek przy zbiorze (etap 3, P4b-2c — Kryształowy kwiat czasem daje Różowy kryształ): do plecaka, a gdy się nie
  // mieści (albo zbiór idzie do skrzyni) — do skrzyni w domu. Trzecie losowanie tego samego ziarna zbioru.
  let bonus = null;
  if (entry.bonus && rng.next() < entry.bonus.chance) {
    bonus = entry.bonus.item;
    addTo(!toChest && canAdd(state, bonus, 1) ? state.bag : state.chest, bonus, 1);
  }
  if (entry.regrow) {
    tile.age = entry.days - entry.regrow;
    tile.harvests = (tile.harvests || 0) + 1;
    tile.dry = 0;
    // Roślinka-zwierzątko po zbiorze zasypia i liczy opiekę od nowa (pogłaskanie dziś zostaje — tylko raz dziennie).
    if (isAnimal(entry)) {
      delete tile.petDays;
      delete tile.careDays;
    }
  } else {
    clearPlant(tile);
    if (state.levels.kompostownik) state.compost.scraps += 1;
  }
  return { ok: true, type: "harvest", areaId, index, plant: entry.id, key, count, quality, double, bonus };
}

// ---------- Wykopanie (przesadzenie) ----------

/**
 * „Wykop”: roślina wraca do plecaka jako nasiono (w domu — sadzonka), grządka zostaje przekopana. Tak zwalnia się
 * grządkę po roślinie, która poza swoją porą roku zasypia (np. cukinia jesienią), albo przenosi roślinę domową do innej
 * doniczki — nic nie ginie. Gra nigdy nie wybiera tej czynności sama (automatyczne narzędzie) — tylko na wyraźne
 * polecenie (przytrzymanie kafelka → „Wykop”).
 */
export function uproot(state, areaId, index) {
  const tile = tileAt(state, areaId, index);
  const entry = plantById(tile?.plant);
  if (!entry) return fail("nic-do-zbioru");
  // Roślina bez własnych nasion (Kozi kalafior) oddaje nasiono rośliny, z której wyrosła.
  const key = seedKey(plantById(entry.from) || entry);
  if (!canAdd(state, key, 1)) return fail("pelny");
  addTo(state.bag, key, 1);
  clearPlant(tile);
  return { ok: true, type: "uproot", areaId, index, plant: entry.id, key };
}

/** Czy roślina na kafelku śpi (poza swoją porą roku na polu albo w ogrodzie; w Zagrodzie zimą bez ciepłej wiaty). */
export function isSleeping(state, areaId, tile) {
  const entry = plantById(tile?.plant);
  if (!entry) return false;
  if (penAsleep(state, areaId)) return true;
  return Boolean(AREAS[areaId]?.seasonal) && !inSeason(entry, seasonOf(state.day));
}

// ---------- Pogłaskanie (Zagroda) ----------

/**
 * Pogłaskanie roślinki-zwierzątka (etap 4, Z1 — Analiza 11, rozdz. 4.2): raz dziennie, nieobowiązkowe. Każda noc
 * wzrostu, przed którą roślinka była pogłaskana, podnosi szansę na lepszy składnik (`qualityChances`). Działa w Zagrodzie
 * i w akwarium-stawie (Kaczeńczyk). → { ok, type: "pet", areaId, index, plant } albo powód.
 */
export function pet(state, areaId, index) {
  const tile = tileAt(state, areaId, index);
  const entry = plantById(tile?.plant);
  if (!entry) return fail("nic-tu-nie-ma");
  if (!isAnimal(entry)) return fail("nie-do-glaskania");
  if (tile.pet === state.day) return fail("juz-poglaskana");
  tile.pet = state.day;
  state.stats.petted += 1;
  return { ok: true, type: "pet", areaId, index, plant: entry.id };
}

/** Roślinki-zwierzątka (Zagroda i akwarium-staw) jeszcze dziś niepogłaskane: [{ areaId, index }]. */
export function unpetted(state) {
  const result = [];
  for (const areaId of ["zagroda", "staw"])
    tilesOf(state.areas[areaId]).forEach((tile, index) => {
      if (isAnimal(plantById(tile.plant)) && tile.pet !== state.day) result.push({ areaId, index });
    });
  return result;
}

/** „Pogłaszcz wszystkie” przy tabliczce Zagrody: każda dziś niepogłaskana roślinka. → { ok, count }. */
export function petAll(state, areas = ["zagroda", "staw"]) {
  let count = 0;
  for (const { areaId, index } of unpetted(state))
    if (areas.includes(areaId) && pet(state, areaId, index).ok) count += 1;
  return { ok: count > 0, count, reason: count ? undefined : "nic-tu-nie-ma" };
}

// ---------- Nawóz ----------

/** Nawóz na grządkę (jeden naraz): przed siewem albo zaraz po nim (roślina jeszcze nie rosła). */
export function fertilize(state, areaId, index, fertId) {
  const tile = tileAt(state, areaId, index);
  const info = FERTILIZERS[fertId];
  if (!tile || !info || AREAS[areaId]?.kind !== "grid") return fail("brak-miejsca");
  if (AREAS[areaId].pen) return fail("bez-nawozu");
  if (!["grzadka", "stol"].includes(tile.t) || tile.obj) return fail("nie-przekopane");
  if (tile.fert) return fail("jest-nawoz");
  if (tile.plant && (tile.age > 0 || tile.harvests)) return fail("za-pozno-na-nawoz");
  if (!takeFrom(state.bag, `nawoz:${fertId}`, 1)) return fail("brak-przedmiotu");
  tile.fert = fertId;
  if (info.boost) tile.boost = info.boost;
  return { ok: true, type: "fertilize", areaId, index, fert: fertId };
}

/**
 * Słomiany kapturek (Analiza 14, M1): na roślinę na polu albo w ogrodzie, która zmarzłaby zimą (poza porą zimą, bez
 * `zimuje`). Roślina pod kapturkiem przesypia zimę; kapturek spada rano 1. dnia wiosny albo z rośliną (zbiór, „Wykop”).
 */
export function coverPlant(state, areaId, index, key = COVER.key) {
  const tile = tileAt(state, areaId, index);
  const entry = plantById(tile?.plant);
  if (!entry || !AREAS[areaId]?.seasonal) return fail("kapturek-gdzie");
  if (tile.cover) return fail("jest-kapturek");
  if (!freezes(areaId, tile, entry)) return fail("kapturek-zbedny");
  if (!takeFrom(state.bag, key, 1)) return fail("brak-przedmiotu");
  tile.cover = 1;
  return { ok: true, type: "cover", areaId, index, plant: entry.id };
}

// ---------- Urządzenia ----------

/**
 * Czy urządzenie `key` może stanąć na kafelku: powód odmowy ("brak-miejsca", "nie-tu", "zajete") albo null. Zraszacze
 * tylko tam, gdzie miejsce uprawy ma `sprinklers`, strachy tylko tam, gdzie są szkodniki (pole i ogród); kafelek bez
 * rośliny, bez innego urządzenia, bez kamienia i pieńka.
 */
function placeProblem(state, areaId, index, key) {
  const tile = tileAt(state, areaId, index);
  const [kind, level] = String(key).split(":");
  const area = AREAS[areaId];
  if (!tile || !area || area.kind !== "grid") return "brak-miejsca";
  if (
    kind === "zraszacz"
      ? !SPRINKLERS[level] || !area.sprinklers
      : !(kind === "strach" && SCARECROWS[level] && area.pests.length)
  ) {
    return "nie-tu";
  }
  if (tile.plant || tile.obj || ["kamien", "pien"].includes(tile.t)) return "zajete";
  return null;
}

/** Postawienie zraszacza albo stracha na kafelku bez rośliny (strachy tylko na polu i w ogrodzie). */
export function place(state, areaId, index, key) {
  const problem = placeProblem(state, areaId, index, key);
  if (problem) return fail(problem);
  if (!takeFrom(state.bag, key, 1)) return fail("brak-przedmiotu");
  tileAt(state, areaId, index).obj = key;
  return { ok: true, type: "place", areaId, index, key };
}

/**
 * Przestawienie urządzenia z kafelka na inny (uwaga użytkownika z 2026-12-13: „stracha i zraszacza nie da się potem
 * usunąć ani przesunąć”): bez plecaka, więc działa też przy pełnym plecaku. Nowe miejsce — te same zasady co
 * przy stawianiu (`place`); można przestawić do innego miejsca uprawy, jeśli urządzenie może tam stać.
 */
export function moveDevice(state, areaId, index, toAreaId, toIndex) {
  const from = tileAt(state, areaId, index);
  if (!from?.obj) return fail("brak-przedmiotu");
  const key = from.obj;
  const problem = placeProblem(state, toAreaId, toIndex, key);
  if (problem) return fail(problem);
  delete from.obj;
  tileAt(state, toAreaId, toIndex).obj = key;
  return { ok: true, type: "moveDevice", areaId, index, toAreaId, toIndex, key };
}

/**
 * Zasięg urządzeń `kind` ("zraszacz" — kafelki podlewane rano, jak w sim/day.js; "strach" — kafelki, które gołębie
 * omijają, jak w sim/pests.js) w każdym miejscu uprawy: { areaId: Set(indeksów kafelków) } — bez kafelków samych
 * urządzeń. Do podglądu na mapie, gdy w ręku jest zraszacz albo strach (etap F6). `skip` — { areaId, index }
 * urządzenia, które gracz właśnie przestawia (jego zasięg nie liczy się na starym miejscu).
 */
export function deviceCoverage(state, kind, { skip = null } = {}) {
  const result = {};
  for (const [areaId, area] of Object.entries(state.areas)) {
    if (!area?.w) continue;
    const tiles = tilesOf(area);
    const covered = new Set();
    tiles.forEach((tile, index) => {
      const [objKind, level] = String(tile.obj || "").split(":");
      if (objKind !== kind || (skip?.areaId === areaId && skip.index === index)) return;
      const { x, y } = coords(area, index);
      if (kind === "zraszacz") {
        for (const [cx, cy] of sprinklerCells(Number(level), x, y)) {
          const target = indexAt(area, cx, cy);
          if (target >= 0) covered.add(target);
        }
      } else if (kind === "strach" && SCARECROWS[level]) {
        tiles.forEach((_, other) => {
          const at = coords(area, other);
          if (other !== index && Math.hypot(at.x - x, at.y - y) <= SCARECROWS[level].radius) covered.add(other);
        });
      }
    });
    for (const [index, tile] of tiles.entries())
      if (String(tile.obj || "").startsWith(`${kind}:`)) covered.delete(index);
    if (covered.size) result[areaId] = covered;
  }
  return result;
}

/** Zabranie urządzenia z kafelka do plecaka. */
export function pickUp(state, areaId, index) {
  const tile = tileAt(state, areaId, index);
  if (!tile?.obj) return fail("brak-przedmiotu");
  if (!canAdd(state, tile.obj, 1)) return fail("pelny");
  addTo(state.bag, tile.obj, 1);
  const key = tile.obj;
  delete tile.obj;
  return { ok: true, type: "pickUp", areaId, index, key };
}

// ---------- Automatyczne narzędzie (rozdz. 6.2) ----------

/** Gołąb na kafelku? */
export const pigeonAt = (state, areaId, index) =>
  state.pests.pigeons.some((pigeon) => pigeon.areaId === areaId && pigeon.index === index);

/**
 * Narzędzie dla stukniętego kafelka: gołąb → „Hu-hu!”, gotowa roślina → sierp, trawa / kamień / pieniek → motyka,
 * pusta przekopana grządka + wybrane nasiona → siew, sucha grządka → konewka. `seed` — wybrane na pasku nasiona
 * (identyfikator rośliny). → nazwa narzędzia albo null (nic do zrobienia).
 */
export function autoTool(state, areaId, index, { seed = null } = {}) {
  const tile = tileAt(state, areaId, index);
  const area = AREAS[areaId];
  if (!tile || !area) return null;
  if (pigeonAt(state, areaId, index)) return "huhu";
  if (tile.obj) return null;
  if (tile.plant) {
    if (isReady(tile)) return "sierp";
    if (!area.alwaysWet && (tile.wet || 0) <= 0) return "konewka";
    // Roślinka-zwierzątko (etap 4, Z1): stuknięcie bez narzędzia głaszcze („dłoń”), raz dziennie.
    if (isAnimal(plantById(tile.plant)) && tile.pet !== state.day) return "dlon";
    return null;
  }
  if (area.hoe && ["trawa", "kamien", "pien"].includes(tile.t)) return "motyka";
  if (isPlantable(tile) && seed && countOf(state.bag, seedKey(plantById(seed) || {})) > 0) return "worek";
  if (area.kind === "grid" && isPlantable(tile) && (tile.wet || 0) <= 0 && !area.alwaysWet) return "konewka";
  return null;
}

const TOOL_ACTIONS = {
  motyka: (state, areaId, index) => hoe(state, areaId, index),
  konewka: (state, areaId, index, options) => water(state, areaId, index, { bottomless: options.bottomless }),
  sierp: (state, areaId, index, options) => harvest(state, areaId, index, { sickleLevel: options.level }),
  worek: (state, areaId, index, options) => sow(state, areaId, index, options.seed),
  dlon: (state, areaId, index) => pet(state, areaId, index),
};

// ---------- Narzędzia za Wypluffki (ograniczona liczba użyć) ----------

/**
 * Narzędzie za Wypluffki, którego Sówka teraz używa zamiast `tool`: najmocniejsze z użyciami, silniejsze od własnego
 * (inaczej szkoda użyć) i niewyłączone przez gracza. → { id, ...opis, left } albo null.
 */
export function premiumFor(state, tool) {
  const own = state.levels[tool] || 0;
  let best = null;
  for (const [id, info] of Object.entries(PREMIUM_TOOLS)) {
    const left = state.premium?.tools?.[id] || 0;
    if (info.tool !== tool || left <= 0 || state.premium.off.includes(id)) continue;
    const stronger = info.level > own || (info.bottomless && canCapacity(state) !== Infinity);
    if (stronger && (!best || info.level > best.level)) best = { id, ...info, left };
  }
  return best;
}

/** Dodanie użyć narzędzia za Wypluffki (zakup w Sowim Butiku — etap W8; w podglądzie — hak testowy). */
export function grantPremium(state, id, uses = PREMIUM_TOOLS[id]?.uses) {
  if (!PREMIUM_TOOLS[id] || !(uses > 0)) return fail("zablokowane");
  state.premium.tools[id] = (state.premium.tools[id] || 0) + Math.floor(uses);
  state.premium.off = state.premium.off.filter((entry) => entry !== id);
  return { ok: true, id, left: state.premium.tools[id] };
}

/** Nasiona premium za Wypluffki (zakup w Sowim Butiku — etap W8; w podglądzie — hak testowy): do plecaka albo skrzyni. */
export function grantPremiumSeeds(state, id) {
  const info = PREMIUM_SEEDS[id];
  if (!info) return fail("zablokowane");
  const key = `nasiona:${info.plant}`;
  return { ok: true, id, key, count: info.count, where: deliver(state, key, info.count) };
}

/**
 * Odbiór zapasu z Sowiego Banku (etap W8): `count` sztuk zapasu `key` (PREMIUM_STOCKS) → użycia narzędzia
 * (`grantPremium`), rzeczy kopalni (`mine` — mikstury, Packa, Kapeć, bronie na wyprawy, wyprawy klas premium;
 * sim/mine.js `grantMineItem`) albo przedmioty do plecaka (pełny — do skrzyni).
 * → { ok, key, count, tool?, mine?, item?, where? }
 */
export function claimStock(state, key, count) {
  const stock = PREMIUM_STOCKS[key];
  const amount = Math.floor(Number(count) || 0);
  if (!stock || amount <= 0) return fail("zablokowane");
  if (stock.tool) {
    const result = grantPremium(state, stock.tool, amount);
    return result.ok ? { ok: true, key, count: amount, tool: stock.tool, left: result.left } : result;
  }
  if (stock.mine) {
    const result = grantMineItem(state, stock.mine, amount);
    return result.ok ? { ok: true, key, count: amount, mine: stock.mine, left: result.left } : result;
  }
  return { ok: true, key, count: amount, item: stock.item, where: deliver(state, stock.item, amount) };
}

/** Włączenie / wyłączenie narzędzia za Wypluffki (gracz może oszczędzać użycia). */
export function setPremium(state, id, on) {
  if (!PREMIUM_TOOLS[id]) return fail("zablokowane");
  state.premium.off = state.premium.off.filter((entry) => entry !== id);
  if (!on) state.premium.off.push(id);
  return { ok: true, id, on: Boolean(on) };
}

/** Kafelki obszaru narzędzia: w siatce według poziomu (środek pierwszy), w miejscach nazwanych — tylko wskazany. */
export function areaTargets(state, areaId, index, level) {
  const area = state.areas[areaId];
  if (!area?.w) return [index];
  const { x, y } = coords(area, index);
  return toolArea(level, x, y)
    .map(([cx, cy]) => indexAt(area, cx, cy))
    .filter((target) => target >= 0);
}

/**
 * Użycie narzędzia na kafelku z obszarem według poziomu narzędzia (rozdz. 13.1). „Hu-hu!” przepędza gołębia
 * z kafelka (zasięg — pests.js). Zbiór zatrzymuje się na pierwszym „plecak pełny”, podlewanie — na „pusta konewka”.
 * → { ok, tool, results: [wynik…], reason } (ok — gdy cokolwiek się udało; reason — pierwszy powód porażki).
 */
export function useTool(state, tool, areaId, index, options = {}) {
  if (tool === "huhu") {
    const result = shoo(state, { kind: "pigeon", areaId, index });
    return { ok: result.ok, tool, results: [result], reason: result.reason };
  }
  const action = TOOL_ACTIONS[tool];
  if (!action) return { ok: false, tool, results: [], reason: "brak-przedmiotu" };
  const premium = premiumFor(state, tool);
  const level = Math.max(state.levels[tool] || 0, premium?.level || 0);
  const settings = { ...options, level, bottomless: Boolean(premium?.bottomless) };
  const results = [];
  let reason;
  // Obszar: na sąsiednich kafelkach czynność udaje się tylko tam, gdzie jest coś do zrobienia (np. siew tylko na
  // pustych grządkach) — porażka sąsiada nie jest błędem. Przerywają: pełny plecak, pusta konewka, koniec nasion.
  for (const target of areaTargets(state, areaId, index, level)) {
    const result = action(state, areaId, target, settings);
    if (result.ok) {
      results.push(result);
      continue;
    }
    if (STOPS.has(result.reason)) {
      reason = result.reason;
      break;
    }
    if (target === index) reason = result.reason;
  }
  if (results.length && !STOPS.has(reason)) reason = undefined;
  const done = { ok: results.length > 0, tool, results, reason };
  // Narzędzie za Wypluffki: jedno użycie na stuknięcie albo krok przeciągnięcia, w którym coś się udało.
  if (premium && done.ok) {
    const left = (state.premium.tools[premium.id] -= 1);
    done.premium = { id: premium.id, left, warn: left === PREMIUM_WARN, usedUp: left <= 0 };
    if (left <= 0) delete state.premium.tools[premium.id];
  }
  return done;
}

const STOPS = new Set(["pelny", "pusta-konewka", "brak-nasion"]);

/** Automatyczne narzędzie + jego użycie (stuknięcie albo krok przeciągnięcia). */
export function autoAct(state, areaId, index, options = {}) {
  const tool = options.tool && options.tool !== "auto" ? options.tool : autoTool(state, areaId, index, options);
  if (!tool)
    return {
      ok: false,
      tool: null,
      results: [],
      reason: tileAt(state, areaId, index)?.plant ? "nie-gotowa" : "brak-miejsca",
    };
  return useTool(state, tool, areaId, index, options);
}

// ---------- Skrzynia, kompost, dzikie nasiona ----------

/**
 * „Odłóż wszystkie plony” przy skrzyni w domu (rozdz. 12). → { ok, moved (odłożone sztuki), left (zostały w plecaku, bo
 * skrzynia jest pełna), reason }.
 */
export function storeAllCrops(state) {
  let moved = 0;
  let left = 0;
  for (const key of Object.keys(state.bag).sort()) {
    if (!isCrop(key)) continue;
    const count = state.bag[key];
    if (!fits(state.chest, chestCapacity(state), key, count)) {
      left += count;
      continue;
    }
    takeFrom(state.bag, key, count);
    addTo(state.chest, key, count);
    moved += count;
  }
  return { ok: moved > 0, moved, left, reason: moved ? undefined : left ? "skrzynia-pelna" : "brak-przedmiotu" };
}

/** Odłożenie do skrzyni albo wyjęcie ze skrzyni. */
export function moveChest(state, key, count, direction = "do-skrzyni") {
  const from = direction === "do-skrzyni" ? state.bag : state.chest;
  const to = direction === "do-skrzyni" ? state.chest : state.bag;
  const amount = Math.min(count, countOf(from, key));
  if (amount <= 0) return fail("brak-przedmiotu");
  const capacity = direction === "do-skrzyni" ? chestCapacity(state) : null;
  if (direction === "do-skrzyni" ? !fits(to, capacity, key, amount) : !canAdd(state, key, amount)) {
    return fail(direction === "do-skrzyni" ? "skrzynia-pelna" : "pelny");
  }
  takeFrom(from, key, amount);
  addTo(to, key, amount);
  return { ok: true, key, count: amount };
}

/**
 * „Fruuu” — wyrzucenie całego stosu ze skrzyni w domu (uwaga użytkownika z 2026-12-06: nasiona, których nie da się
 * sprzedać, zajmowały miejsce w skrzyni). Działa dla każdego przedmiotu, także takiego, który dojdzie do gry później —
 * nie trzeba pamiętać o sprzedaży każdej nowej rzeczy. Wyjątek: nagroda eventu (`isKeepsake`) zostaje na zawsze.
 * Potwierdzenie („Czy na pewno…?”) pokazuje arkusz skrzyni. → { ok, key, count } albo „brak-przedmiotu”, „nagroda”.
 */
export function discardFromChest(state, key) {
  const count = countOf(state.chest, key);
  if (count <= 0) return fail("brak-przedmiotu");
  if (isKeepsake(key)) return fail("nagroda");
  takeFrom(state.chest, key, count);
  return { ok: true, key, count };
}

/** Odbiór gotowego kompostu z kompostownika. */
export function collectCompost(state) {
  const count = state.compost.ready;
  if (!count) return fail("brak-przedmiotu");
  if (!canAdd(state, "nawoz:kompost", count)) return fail("pelny");
  addTo(state.bag, "nawoz:kompost", count);
  state.compost.ready = 0;
  return { ok: true, key: "nawoz:kompost", count };
}

/** Zebranie dzikich nasion przywianych przez wiatr (`state.forage`). */
export function pickForage(state, at) {
  const item = state.forage[at];
  if (!item) return fail("brak-przedmiotu");
  if (!canAdd(state, item.key, item.count)) return fail("pelny");
  deliver(state, item.key, item.count);
  state.forage.splice(at, 1);
  return { ok: true, key: item.key, count: item.count };
}

/** Rośliny na kafelkach w stanie gotowym do zbioru (do podpowiedzi i HUD). */
export function readyCount(state) {
  let ready = 0;
  for (const area of Object.values(state.areas)) for (const tile of tilesOf(area)) if (isReady(tile)) ready += 1;
  return ready;
}

/** Niepodlane rośliny (do arkusza „Kończysz dzień?”): rosnące, suche, nie w stawie i nie poza swoją porą roku. */
export function thirstyCount(state) {
  let thirsty = 0;
  const season = seasonOf(state.day);
  for (const [areaId, area] of Object.entries(state.areas)) {
    if (AREAS[areaId]?.alwaysWet) continue;
    for (const tile of tilesOf(area)) {
      const entry = plantById(tile.plant);
      if (!entry || isReady(tile) || (tile.wet || 0) > 0) continue;
      if (AREAS[areaId].seasonal && !inSeason(entry, season)) continue;
      if (areaId === "szklarnia" && state.levels.kroplowka) continue;
      if (penAsleep(state, areaId)) continue;
      thirsty += 1;
    }
  }
  return thirsty;
}
