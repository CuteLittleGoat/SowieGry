// Sowia Farma — kalendarz wędrownych gości (etap 3, P5a; Analiza 9, rozdz. 10.7). Czyste funkcje od ziarna zapisu
// (`state.seed`) i dnia — ten sam kalendarz na dwóch telefonach, niezależny od tego, co robi gracz.
//
// Zasady: pierwszy gość przyjeżdża w dniu VISITORS_FROM + 0…2; każda wizyta trwa VISITOR_STAY (2) dni; następna
// zaczyna się 3–5 dni po początku poprzedniej (VISITOR_GAP — zawsze co najmniej dzień przerwy); wizyta nigdy nie
// obejmuje dnia festynu (przesuwa się na dzień po festynie). Goście przyjeżdżają „rundami”: w każdej rundzie pięciu
// gości w kolejności losowanej z ziarnem, a pierwszy gość rundy nie jest ostatnim z poprzedniej (nikt nie przyjeżdża
// dwa razy z rzędu).
import { createRng } from "../../shared/engine/rng.js";
import { FESTIVAL_DAY, calendarOf } from "../config.js";
import { VISITORS_FROM, VISITOR_GAP, VISITOR_IDS, VISITOR_STAY } from "../data/visitors.js";

const plans = new Map();

/** Czy wizyta od dnia `from` obejmuje dzień festynu. */
const coversFestival = (from) => {
  for (let day = from; day < from + VISITOR_STAY; day += 1) if (calendarOf(day).seasonDay === FESTIVAL_DAY) return true;
  return false;
};

/** Plan wizyt ziarna `seed` do dnia `until` (włącznie). → [{ who, from, to }] w kolejności dni (z pamięci). */
function planUntil(seed, until) {
  const key = String(seed);
  let plan = plans.get(key);
  if (!plan) {
    if (plans.size > 16) plans.clear();
    const rng = createRng(`farma:${key}:wedrowcy`);
    plan = { rng, visits: [], next: VISITORS_FROM + rng.int(0, 2), cycle: [], last: null };
    plans.set(key, plan);
  }
  while (plan.next <= until) {
    let from = plan.next;
    while (coversFestival(from)) from += 1;
    if (!plan.cycle.length) {
      plan.cycle = plan.rng.shuffle([...VISITOR_IDS]);
      if (plan.cycle[0] === plan.last) plan.cycle.push(plan.cycle.shift());
    }
    const who = plan.cycle.shift();
    plan.visits.push(Object.freeze({ who, from, to: from + VISITOR_STAY - 1 }));
    plan.last = who;
    plan.next = from + plan.rng.int(VISITOR_GAP.min, VISITOR_GAP.max);
  }
  return plan.visits;
}

/** Wizyty, które choć jednym dniem wypadają w dniach `fromDay` … `toDay`. → [{ who, from, to }]. */
export function visitsBetween(seed, fromDay, toDay) {
  return planUntil(seed, toDay).filter((visit) => visit.to >= fromDay && visit.from <= toDay);
}

let todayMemo = { key: "", visit: null };

/** Wizyta trwająca w dniu `day` albo null (najwyżej jedna naraz). */
export function visitOn(seed, day) {
  const key = `${seed}:${day}`;
  if (todayMemo.key === key) return todayMemo.visit;
  const visit = planUntil(seed, day).find((item) => item.from <= day && item.to >= day) || null;
  todayMemo = { key, visit };
  return visit;
}

/** Gość w Sowiogrodzie w dniu `day` (dziś — bez `day`) albo null. */
export const visitorOn = (state, day = state.day) => visitOn(state.seed, day)?.who || null;

/** Pierwszy dzień pierwszej wizyty gościa `who` (do księgi — kiedy Sówka go pozna). */
export function firstVisitOf(seed, who) {
  for (let until = 30; until < 5000; until += 30) {
    const found = planUntil(seed, until).find((visit) => visit.who === who);
    if (found) return found;
  }
  return null;
}

/** Najbliższa wizyta gościa `who` trwająca w dniu `day` albo późniejsza. → { who, from, to } | null. */
export function nextVisitOf(seed, who, day) {
  for (let until = day + 30; until < day + 5000; until += 30) {
    const found = planUntil(seed, until).find((visit) => visit.who === who && visit.to >= day);
    if (found) return found;
  }
  return null;
}

/** Najbliższe wizyty od dnia `day` (trwająca dziś też), najwyżej `limit`. → [{ who, from, to }]. */
export function upcomingVisits(seed, day, limit = 3) {
  for (let until = day + 30; until < day + 5000; until += 30) {
    const found = planUntil(seed, until).filter((visit) => visit.to >= day);
    if (found.length >= limit) return found.slice(0, limit);
  }
  return [];
}
