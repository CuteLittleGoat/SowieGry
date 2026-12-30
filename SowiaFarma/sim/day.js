// Sowia Farma — noc i poranek (Analiza 8, rozdz. 5.2–5.3). `advanceDay(state)` to JEDNA CZYSTA FUNKCJA: dostaje stan
// z końca dnia, zwraca NOWY stan poranka i listę zdarzeń do karty „Poranek” (wejściowy stan się nie zmienia). Losowanie
// tylko z ziarnem `farma:<ziarno zapisu>:<dzień>:…` — ta sama noc na dwóch telefonach i w testach; symulator gra setki
// dni w sekundy. Kolejność nocy:
//   1. wzrost: podlana roślina rośnie o 1 dzień (nawóz — szybciej, upał — rośliny lata szybciej, strych — czasem
//      szybciej); niepodlana stoi (NIE usycha); poza swoją porą roku zasypia; dojrzała czeka bez końca; roślinki
//      w Zagrodzie zimą śpią bez ciepłej wiaty, a noce opieki i pogłaskania liczą się do jakości składnika (etap 4, Z1);
//   2. szkodniki, które zostały na noc: gołębie wydziobują świeże nasiona, dziki cofają warzywa korzeniowe o etap;
//   3. skrzynka sprzedaży → Dziupaki; zamówione ulepszenia gotowe; kompost dojrzewa; w pralni wszystko, co w toku,
//      jest suche na ladzie (etap 4, PR1);
//   4. nowy dzień: pogoda z prognozy (deszcz podlewa pole, ogród i Zagrodę; zraszacze, kroplówka i korytko — swoje),
//      hit dnia, nowe zamówienia na tablicy, kosze z praniem w otwartej pralni (etap 4, PR1), gołębie i dziki na rano,
//      listy wujka, poranek w Lesie za farmą (Analiza 13 — sim/forest.js), dzikie nasiona przy wietrze, „bez pułapki”.
// Mróz (Analiza 14, sim/frost.js): przed wzrostem zimowej nocy marzną na polu i w ogrodzie rośliny poza swoją porą,
// bez `zimuje` i bez kapturka (gdy mrozy obowiązują); rano — kapturki spadają wiosną, przypomnienia o mrozie.
import { createRng } from "../../shared/engine/rng.js";
import { AREAS, FEATURES, FESTIVAL_DAY, NO_TRAP, PEN, WATERING_WEATHER, calendarOf, seasonOf } from "../config.js";
import { sprinklerCells } from "../data/items.js";
import { LETTERS } from "../data/letters.js";
import { PLANTS, inSeason, isAnimal, plantById, seedKey } from "../data/plants.js";
import { farmBoosts } from "../data/tree.js";
import { SUNNY_BONUS } from "../data/upgrades.js";
import { coords, indexAt, penAsleep, syncAreas, tilesOf } from "./areas.js";
import { deliver } from "./bag.js";
import { applyPending, payBox, pickHit, refillOrders, refreshUnlocks } from "./economy.js";
import { fedLastNight, forestMorning, openForest } from "./forest.js";
import { frostMorning, frostNight, warnFrost } from "./frost.js";
import { farmVisits, friendLetters, friendsDecay, helperGoat, refreshRequest } from "./friends.js";
import { familyRecipes, grantNotebook, learnRecipe } from "./kitchen.js";
import { clinicMorning, openClinic } from "./clinic.js";
import { laundryMorning, laundryNight } from "./laundry.js";
import { lodgerMorning } from "./lodger.js";
import { boarsArrive, boarsNight, pigeonsNight, spawnPigeons } from "./pests.js";
import { nextWeather } from "./weather.js";

export const COMPOST = Object.freeze({ scraps: 5, days: 3, yield: 2 });

/** Czy kafelek jest tej nocy podlany (woda, staw, kroplówka w szklarni). */
function watered(state, areaId, tile) {
  if (AREAS[areaId].alwaysWet) return true;
  if (areaId === "szklarnia" && state.levels.kroplowka) return true;
  return (tile.wet || 0) > 0;
}

/**
 * 1. Wzrost roślin (rozdz. 5.3, 8.1). → { grew, ready, slept, frozen, frost }. Najpierw mróz (Analiza 14 — zimowa
 * noc, mrozy obowiązują: `features.frost`, bez Trybu Przytulnego, po liście z ostrzeżeniem); `frost` — szczegóły
 * (`frostNight`) albo null.
 */
export function growNight(state, rng, { features = FEATURES, cozy = false } = {}) {
  const season = seasonOf(state.day);
  const frost = frostNight(state, { features, cozy });
  const result = { grew: 0, ready: 0, slept: 0, frozen: frost?.count || 0, frost };
  for (const [areaId, area] of Object.entries(state.areas)) {
    const rules = AREAS[areaId];
    if (!rules) continue;
    // Zagroda (etap 4, Z1): zimą bez ciepłej wiaty roślinki śpią — nie rosną, nie dają plonu, ale nie więdną.
    const asleep = penAsleep(state, areaId);
    tilesOf(area).forEach((tile) => {
      const entry = plantById(tile.plant);
      const wet = watered(state, areaId, tile);
      if (entry) {
        const ripe = (tile.age || 0) >= entry.days;
        // Roślinka-zwierzątko: noc opieki (rosnąca, nie śpi) — i czy była przed nią pogłaskana (jakość składnika).
        if (isAnimal(entry) && !ripe && !asleep) {
          tile.careDays = (tile.careDays || 0) + 1;
          if (tile.pet === state.day) tile.petDays = (tile.petDays || 0) + 1;
        }
        if (asleep) result.slept += 1;
        // Poza swoją porą roślina zasypia (te, które zmarzły, zniknęły już wyżej — `frostNight`).
        else if (rules.seasonal && !inSeason(entry, season)) result.slept += 1;
        else if (!ripe && wet) {
          let step = 1;
          if (tile.boost > 0) {
            step += 1;
            tile.boost -= 1;
          }
          if (rules.seasonal && state.weather.today === "upal" && entry.seasons.includes("lato")) step += 1;
          if (areaId === "dom" && String(tile.id).startsWith("strych") && rng.next() < SUNNY_BONUS) step += 1;
          tile.age = Math.min(entry.days, (tile.age || 0) + step);
          result.grew += 1;
          if (tile.age >= entry.days) result.ready += 1;
        } else if (!ripe) tile.dry = (tile.dry || 0) + 1;
      }
      if (!rules.alwaysWet && tile.wet > 0) tile.wet -= 1;
      if (!tile.wet) delete tile.wet;
    });
  }
  return result;
}

/** Rano: deszcz (i śnieg) podlewa pole i ogród, zraszacze — swoje kafelki. → liczba podlanych kafelków. */
export function morningWater(state) {
  let count = 0;
  const raining = WATERING_WEATHER.includes(state.weather.today);
  for (const [areaId, area] of Object.entries(state.areas)) {
    const rules = AREAS[areaId];
    if (rules?.kind !== "grid") continue;
    const tiles = tilesOf(area);
    const wetTile = (tile) => {
      if (!["grzadka", "stol"].includes(tile.t) || tile.obj) return;
      const nights = tile.fert === "ziemia" ? 2 : 1;
      if ((tile.wet || 0) < nights) {
        tile.wet = nights;
        count += 1;
      }
    };
    if (raining && rules.rain) tiles.forEach(wetTile);
    // Korytko w Zagrodzie (etap 4, Z1 — poziom PEN.trough): co rano podlewa wszystkie roślinki.
    if (rules.pen && (state.levels.zagroda || 0) >= PEN.trough) tiles.forEach(wetTile);
    tiles.forEach((tile, index) => {
      const [kind, level] = String(tile.obj || "").split(":");
      if (kind !== "zraszacz") return;
      const { x, y } = coords(area, index);
      for (const [cx, cy] of sprinklerCells(Number(level), x, y)) {
        const target = indexAt(area, cx, cy);
        if (target >= 0) wetTile(tiles[target]);
      }
    });
  }
  return count;
}

/** Kompostownik: resztki po zbiorze → kompost po 3 dniach (rozdz. 8.7). → gotowe sztuki. */
function compostNight(state) {
  if (!state.levels.kompostownik) return 0;
  while (state.compost.scraps >= COMPOST.scraps) {
    state.compost.scraps -= COMPOST.scraps;
    state.compost.batches.push(state.day + COMPOST.days);
  }
  const ready = state.compost.batches.filter((day) => day <= state.day + 1).length;
  state.compost.batches = state.compost.batches.filter((day) => day > state.day + 1);
  state.compost.ready += ready * COMPOST.yield;
  return ready * COMPOST.yield;
}

/** Czy farma „utknęła”: mało Dziupaków, nic nie rośnie, nie ma nasion ani plonów do sprzedania (rozdz. 14). */
export function isStuck(state) {
  if (state.money >= NO_TRAP.money) return false;
  const growing = Object.entries(state.areas).some(
    ([areaId, area]) => areaId !== "dom" && tilesOf(area).some((tile) => tile.plant),
  );
  const items = [state.bag, state.chest, state.box].some((items) =>
    Object.keys(items).some((key) => key.startsWith("nasiona:") || key.startsWith("plon:")),
  );
  return !growing && !items;
}

/** Najtańsze odblokowane nasiona pola na tę porę roku (prezent Klementyny „na koszt firmy”). */
function giftSeed(state) {
  const season = seasonOf(state.day);
  const options = PLANTS.filter(
    (entry) => entry.place === "pole" && entry.unlock.start && inSeason(entry, season),
  ).sort((a, b) => a.seed - b.seed);
  return options[0] || null;
}

/** Poranek nowego dnia (część nocy po zmianie dnia; też start nowej farmy). → lista zdarzeń. */
export function morning(state, { cozy = false, first = false } = {}) {
  const events = [];
  const rng = createRng(`farma:${state.seed}:${state.day}:poranek`);
  const calendar = calendarOf(state.day);
  if (!first && calendar.seasonDay === 1) events.push({ type: "season", season: calendar.season });
  // Mrozy (Analiza 14): kapturki spadają 1. dnia wiosny; przypomnienia o mrozie (koniec jesieni, 1. dzień zimy).
  if (!first) events.push(...frostMorning(state, { cozy, features: state.features || FEATURES }));
  const wateredTiles = morningWater(state);
  events.push({ type: "weather", weather: state.weather.today, watered: wateredTiles });
  // Festyn w Sowiogrodzie (raz na porę roku, etap F8) — zapowiedź na karcie „Poranek”.
  if (calendar.seasonDay === FESTIVAL_DAY) events.push({ type: "festival", season: calendar.season });
  if (WATERING_WEATHER.includes(state.weather.today)) state.stats.rainDays += 1;
  state.market.hit = pickHit(state);
  // Nowe rośliny w karcie „Poranek” — nie na starcie farmy (wtedy odblokowują się wszystkie rośliny startowe roku).
  const unlocked = refreshUnlocks(state);
  if (unlocked.length && !first) events.push({ type: "unlocked", plants: unlocked });
  const orders = refillOrders(state);
  if (orders) events.push({ type: "orders", count: orders });
  // Pralnia pod Bąbelkiem (etap 4, PR1): nowe kosze z praniem na ladzie (tylko w otwartej pralni; osobne ziarno).
  events.push(...laundryMorning(state));
  const pigeons = spawnPigeons(state, rng, { cozy });
  if (pigeons.came) events.push({ type: "pigeons", came: pigeons.came, scared: pigeons.scared });
  // Las za farmą (etap L1): dziki nakarmione wczoraj w Dziczym zakątku tej nocy nie przyszły.
  if (boarsArrive(state, rng, { cozy, fed: fedLastNight(state) }))
    events.push({ type: "boars", count: state.pests.boars.count });
  state.forage = state.weather.today === "wiatr" ? windSeeds(state, rng) : [];
  if (state.forage.length) events.push({ type: "forage", count: state.forage.length });
  for (const letter of LETTERS) {
    if (
      letter.day <= state.day &&
      !state.tutorial.letters.includes(letter.id) &&
      (!letter.when || letter.when(state)) &&
      !(letter.frost && cozy)
    ) {
      state.tutorial.letters.push(letter.id);
      for (const [key, count] of Object.entries(letter.gift)) deliver(state, key, count);
      // Etap 4 (KU2): Zeszyt z przepisami od Wujka — przepisy na start.
      if (letter.notebook) grantNotebook(state);
      // Las za farmą (Analiza 13, etap L2): list Wujka otwiera Las.
      if (letter.forest) openForest(state);
      // Przychodnia „Anty-Bul” (2026-12-23): list Wujka otwiera przychodnię.
      if (letter.clinic) openClinic(state);
      // Las za farmą (L6): w kopercie leśny przepis.
      if (letter.recipe) learnRecipe(state, letter.recipe);
      // Mrozy (Analiza 14): list z ostrzeżeniem — od niego liczy się, od której zimy działa mróz.
      if (letter.frost) warnFrost(state);
      events.push({ type: "letter", id: letter.id });
    }
  }
  // Las za farmą (etap L1): runo, chochliki, trufla, ćmy, zabłąkana kózka — także w dniu listu, który otwiera Las.
  if (!first) events.push(...forestMorning(state, { cozy }));
  // Przychodnia „Anty-Bul”: nowy pacjent (osobne ziarno) — także w dniu listu, który ją otwiera.
  events.push(...clinicMorning(state));
  // Etap 3 (P4c): spadek przyjaźni — tydzień bez prezentu, potem co rano 1 płatek mniej (przed prośbą na tablicy,
  // bo prośby i zniżki liczą się z obecnych kwiatków). Nie na starcie farmy.
  const decay = first ? null : friendsDecay(state);
  if (decay) events.push(decay);
  // Etap 3 (P4a): listy od przyjaciół za 2 / 4 / 6 kwiatków (prezent, zniżka, prośby), potem prośba na tablicy.
  events.push(...friendLetters(state));
  // Etap 4 (Z3): rodzinne przepisy kózek za 4 kwiatki, gdy stoi Zagroda (także z zaległością).
  events.push(...familyRecipes(state));
  // Etap 3 (P4b): odwiedziny przyjaciół z 8 kwiatkami (ich dzień tygodnia) — pomoc rano, gość stoi przy ścieżce.
  if (!first) events.push(...farmVisits(state));
  // Etap 3 (P4b-2): kózka-pomocnica od Klementyny zbiera dojrzałe plony z pola do skrzyni w domu.
  const helper = first ? null : helperGoat(state);
  if (helper) events.push(helper);
  // Koza Kamerdyner z eventu „Noc Żywych Warzyw” (gdy mieszka w domu): podlewa, nakleja znaczki albo przynosi nasiona.
  const lodger = first ? null : lodgerMorning(state);
  if (lodger) events.push(lodger);
  const request = refreshRequest(state);
  if (request.added) events.push({ type: "request", id: request.added.id, who: request.added.who });
  if (isStuck(state)) {
    const entry = giftSeed(state);
    if (entry) {
      deliver(state, seedKey(entry), NO_TRAP.seeds);
      events.push({ type: "gift", key: seedKey(entry), count: NO_TRAP.seeds });
    }
  }
  return events;
}

/**
 * Wiatr: 1–2 dzikie nasiona kwiatów tej pory roku na skraju farmy (do zebrania); Sowie Drzewko (P7) — „Wietrzna
 * gałązka” z Gałązki Farmy: o 1 więcej.
 */
function windSeeds(state, rng) {
  const season = seasonOf(state.day);
  const flowers = PLANTS.filter((entry) => entry.place === "ogrod" && entry.unlock.start && inSeason(entry, season));
  if (!flowers.length) return [];
  const length = rng.int(1, 2) + farmBoosts(state).wind;
  return Array.from({ length }, () => ({ key: seedKey(rng.pick(flowers)), count: rng.int(1, 3) }));
}

/**
 * Noc: zwraca { state, events } — nowy stan (dzień + 1) i zdarzenia do karty „Poranek”. `cozy` — Tryb Przytulny
 * (bez szkodników), `features` — flagi funkcji (mróz, walka).
 */
export function advanceDay(input, { cozy = false, features = input.features || FEATURES } = {}) {
  const state = structuredClone(input);
  const rng = createRng(`farma:${state.seed}:${state.day}:noc`);
  const events = [];
  const { frost, ...growth } = growNight(state, rng, { features, cozy });
  events.push({ type: "growth", ...growth });
  // Mróz (Analiza 14): co zmarzło (karta „Poranek”).
  if (frost) events.push({ type: "frost", ...frost });
  const eaten = pigeonsNight(state);
  if (eaten) events.push({ type: "pigeonsAte", count: eaten });
  const dug = boarsNight(state, rng);
  if (dug) events.push({ type: "boarsDug", count: dug });
  const boxMoney = payBox(state);
  if (boxMoney) events.push({ type: "shipped", money: boxMoney });
  const done = applyPending(state);
  if (done.length) {
    syncAreas(state);
    for (const entry of done) events.push({ type: "upgrade", id: entry.id, level: entry.level });
  }
  const compost = compostNight(state);
  if (compost) events.push({ type: "compost", count: compost });
  // Pralnia (etap 4, PR1): wszystko, co w toku, jest rano suche na ladzie.
  const laundry = laundryNight(state);
  if (laundry) events.push({ type: "laundryNight", count: laundry });
  state.day += 1;
  state.stats.sleeps += 1;
  state.weather = nextWeather(state.seed, state.day, state.weather);
  events.push(...morning(state, { cozy }));
  state.report = { day: state.day, events, seen: false };
  return { state, events };
}
