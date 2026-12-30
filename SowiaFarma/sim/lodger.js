// Sowia Farma — zasady lokatora (data/lodger.js): kto mieszka w domu, co rano robi i co z tego jest w zapisie. O tym, czy
// Koza Kamerdyner już się wprowadziła, mówi nagroda w profilu (`eventy.nagrody`), a nie zapis Farmy — ustawia to main.js
// (`setLodger`), tak jak klasy-nagrody w sim/mine.js. W zapisie jest tylko `state.lokator`: { pomoc, od } — wybrana pomoc
// i dzień powitania (0 — Sówka jeszcze z nią nie rozmawiała). Bez nagrody Farma działa dokładnie tak jak wcześniej.
import { LODGER, LODGER_HELP, LODGER_HELP_IDS, LODGER_LINES } from "../data/lodger.js";
import { seedKey } from "../data/plants.js";
import { deliver } from "./bag.js";
import { ownedUniques, visitSeeds, waterArea } from "./friends.js";

let lives = false;

/** Czy Koza Kamerdyner mieszka w domu (nagroda w profilu). */
export function setLodger(value) {
  lives = value === true;
}
export const hasLodger = () => lives;

/** Zdobyte nagrody, które stoją na farmie albo w domu (obiekty z polem `reward`): od przyjaciół i z eventu. */
export const ownedRewards = (state) => (lives ? [...ownedUniques(state), LODGER.reward] : ownedUniques(state));

/** Pusty wpis w zapisie: domyślna pomoc, bez powitania. */
export const emptyLodger = () => ({ pomoc: LODGER_HELP_IDS[0], od: 0 });

/** Wpis z zapisu: nieznana pomoc — domyślna, zły dzień — 0. */
export function normalizeLodger(raw) {
  const { pomoc, od } = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  return {
    pomoc: Object.hasOwn(LODGER_HELP, pomoc) ? pomoc : LODGER_HELP_IDS[0],
    od: Number.isInteger(od) && od > 0 ? od : 0,
  };
}

/** Wybór pomocy (działa od następnego ranka). → czy coś się zmieniło. */
export function chooseHelp(state, id) {
  if (!Object.hasOwn(LODGER_HELP, id) || state.lokator.pomoc === id) return false;
  state.lokator.pomoc = id;
  return true;
}

/** Dymek dnia; przy pierwszej rozmowie (`od` = 0) — powitanie. */
export const lodgerLine = (state) =>
  state.lokator.od ? LODGER_LINES[state.day % LODGER_LINES.length] : LODGER.welcome;

/** Pierwsza rozmowa zapisuje dzień powitania. → czy była pierwsza. */
export function greetLodger(state) {
  if (state.lokator.od) return false;
  state.lokator.od = state.day;
  return true;
}

/**
 * Ranek (sim/day.js, po kózce-pomocnicy): pomoc, którą wybrał gracz. → zdarzenie { type: "lodger", help, count } —
 * podlewanie, { …, money } — znaczki, { …, items, where } — taca; null, gdy nikt nie mieszka.
 */
export function lodgerMorning(state) {
  if (!lives) return null;
  const help = state.lokator.pomoc;
  const { beds, money, seeds } = LODGER_HELP[help];
  if (beds) return { type: "lodger", help, count: waterArea(state, "pole", beds) };
  if (money) {
    state.money += money;
    state.stats.earned += money;
    return { type: "lodger", help, money };
  }
  const entry = visitSeeds(state, "lokator:taca");
  if (!entry) return { type: "lodger", help };
  const key = seedKey(entry);
  return { type: "lodger", help, items: { [key]: seeds }, where: deliver(state, key, seeds) };
}
