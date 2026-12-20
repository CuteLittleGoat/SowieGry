// Sowia Farma — gracz-symulator kopalni (Analiza 9, rozdz. 14; etap K1): wyprawy tymi samymi czystymi funkcjami co
// gra (sim/mine.js), bez strony i rysowania, z UPROSZCZONYM modelem walki (prawdziwa walka w kroku świata — etap K4,
// wtedy model zostanie zastąpiony). Wymiana ciosów z ćmą: Sówka potrzebuje ⌈zdrowie ćmy / obrażenia⌉ uderzeń
// (co 0,6 s), ćma atakuje co 2,5 s, a „gracz” unika połowy ataków (świecąca ćma ostrzega); atak z dystansu
// (bicz, gwiazdka) dodatkowo chroni. Symulator rozbija kamienie, otwiera skrzynki, przechodzi wydarzenia, pije mikstury
// i wraca na powierzchnię, gdy zostaje mu ok. ⅓ serduszek. Wynik służy do strojenia: głębokość, łupy i Dziupaki
// z kopalni na tle dochodu farmy (cel: kopalnia nie zastępuje farmy — rozdz. 7.4).
import { createRng } from "../../shared/engine/rng.js";
import { foeDamage, foeHp } from "../data/mine.js";
import {
  breakRock,
  chooseSpark,
  currentLevel,
  defeatBoss,
  deliverPigeon,
  descend,
  drinkPotion,
  drinkSpring,
  finishChamber,
  finishRun,
  goatSaved,
  hurt,
  levelKey,
  mineOf,
  openChest,
  pickUp,
  runStats,
  shooFoe,
  solvePuzzle,
  startRun,
} from "./mine.js";

const HIT_EVERY = 0.6;
const FOE_EVERY = 2.5;
const SPARK_ORDER = ["serduszko", "sila", "tarcza", "odbicie", "lasso", "mikstura", "ruda", "odnowienie", "skrzynki"];

/** Rany z wymiany ciosów z przeciwnikiem `kind` (w połówkach serduszka) — uproszczony model. */
function exchange(rng, stats, kind, level, { cozy, dodge }) {
  const hits = Math.ceil(foeHp(kind, level, { cozy }) / Math.max(0.5, stats.damage));
  const attacks = Math.max(1, Math.round((hits * HIT_EVERY) / FOE_EVERY + (stats.range >= 2 ? 0 : 0.5)));
  const guard = stats.range >= 4 ? 0.45 : stats.range >= 2 ? 0.25 : 0;
  let damage = 0;
  for (let index = 0; index < attacks; index += 1) {
    if (rng.chance(dodge) || rng.chance(guard)) continue;
    damage += foeDamage(kind, level, { cozy });
  }
  return damage;
}

// Symulator: pije mikstury z pasa, gdy zdrowie spadło do połowy.
function heal(state) {
  const run = mineOf(state).run;
  for (let slot = 0; slot < 3; slot += 1) {
    if (run.hp > runStats(state).maxHp * 0.5) break;
    if (!drinkPotion(state, slot).ok) continue;
  }
}

// Symulator: rana Sówki; omdlenie kończy wyprawę (→ true), inaczej leczenie.
function take(state, damage, options) {
  if (!damage) return false;
  const result = hurt(state, damage, { front: true });
  if (result.fainted) {
    finishRun(state, { reason: "faint", cozy: options.cozy });
    return true;
  }
  heal(state);
  return false;
}

/**
 * Jedna wyprawa klasą `cls` (dziś — `state.day`). → wynik wyprawy (`mine.last`) albo null, gdy nie można zejść.
 * `retreat` — przy jakiej części serduszek wraca na powierzchnię, `dodge` — jak dobrze „gracz” unika, `fight` — jaką
 * część ciem przepędza (resztę omija).
 */
export function botRun(state, cls, { cozy = false, retreat = 0.35, dodge = 0.5, fight = 0.7, maxLevel = 200 } = {}) {
  if (!startRun(state, cls).ok) return null;
  const mine = mineOf(state);
  const options = { cozy, dodge };
  while (mine.run) {
    const run = mine.run;
    const rng = createRng(`${levelKey(state, run)}:symulator`);
    const level = currentLevel(state);
    const stats = runStats(state);
    const kind = run.event?.kind;
    if (kind === "boss") {
      if (take(state, exchange(rng, stats, "boss", run.level, options), options)) break;
      defeatBoss(state);
    }
    for (const [index, foe] of level.foes.entries()) {
      // Część ciem „gracz” omija (leci prosto do drabiny); gdy drabina jest ukryta — przepędza wszystkie.
      if (foe.done || foe.kind === "pajak" || (!level.ladder.hidden && !rng.chance(fight))) continue;
      if (take(state, exchange(rng, runStats(state), foe.kind, run.level, options), options)) break;
      shooFoe(state, index);
    }
    if (!mine.run) break;
    if (kind === "kozka") {
      if (rng.chance(0.75)) goatSaved(state);
    }
    level.rocks.forEach((_, index) => breakRock(state, index));
    level.chests.forEach((_, index) => openChest(state, index));
    level.pickups.forEach((_, index) => pickUp(state, index));
    if (kind === "zrodelko") drinkSpring(state);
    if (kind === "komnata") finishChamber(state);
    if (kind === "golab") deliverPigeon(state);
    if (kind === "zagadka") solvePuzzle(state, run.event.order);
    if (run.offer) chooseSpark(state, SPARK_ORDER.find((id) => run.offer.choices.includes(id)) || run.offer.choices[0]);
    if (run.hp <= runStats(state).maxHp * retreat || run.level >= maxLevel) {
      finishRun(state, { reason: "surface", cozy });
      break;
    }
    descend(state);
  }
  return mine.last;
}
