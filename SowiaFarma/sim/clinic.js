// Sowia Farma — Przychodnia „Anty-Bul” (2026-12-23): czyste funkcje na stanie gry (zmieniają przekazany `state`).
// Lekarze, zabiegi i sprawy pacjentów — data/clinic.js; bonusy zabiegu dnia — sim/cures.js.
//
// Zapis `state.przychodnia` (stary zapis bez tego pola — przychodnia zamknięta, wszystko puste):
//   open — otwarta (list Wujka Romana), since — dzień otwarcia, buff — zabieg { id, day } albo null,
//   case — bieżąca sprawa { id, stage } albo null, next — od którego dnia może przyjść nowy pacjent,
//   stamps — pieczątki w Karcie Pacjenta (do wydania na zabiegi), cured — wyleczeni pacjenci (łącznie),
//   done — sprawy z bieżącej kolejki (żeby się nie powtarzały), diploma — dyplom na ścianie.
// Etapy sprawy: "nowa" (lekarz czeka na składniki) → "opinia" (tylko niektóre: spytać Niekcieja) → "lek" (oddać
// lekarstwo pacjentowi). Nie ma terminów ani kar, sprawa czeka dowolnie długo.
import { createRng } from "../../shared/engine/rng.js";
import {
  CASES,
  CASE_PAUSE,
  CASE_PETALS,
  CURES,
  CURE_PRICE,
  DIPLOMA,
  DOCTORS,
  NIEKCIEJ_LINE,
  NIEKCIEJ_MOODS,
} from "../data/clinic.js";
import { FORAGE_KINDS } from "../data/forest.js";
import { MINE_ITEMS, itemInfo } from "../data/items.js";
import { plantById } from "../data/plants.js";
import { countOf, takeFrom } from "./bag.js";
import { activeCure, clinicOpen, currentCase } from "./cures.js";
import { befriend, friendMet } from "./friends.js";
import { count, isObject, strings } from "./normalize.js";

// Czy otwarta i kto teraz choruje — w małym module bez zależności (pytają też sim/friends.js i ceny).
export { clinicOpen, currentCase };

const STAGES = Object.freeze(["nowa", "opinia", "lek"]);

/** Pusta (zamknięta) przychodnia — nowa farma i stare zapisy. */
export const emptyClinic = () => ({
  open: false,
  since: 0,
  buff: null,
  case: null,
  next: 0,
  stamps: 0,
  cured: 0,
  done: [],
  diploma: false,
});

/** Przychodnia z zapisu: brakujące pola — domyślne, błędne — bezpieczne, nieznane pola z nowszej wersji zostają. */
export function normalizeClinic(raw) {
  const base = emptyClinic();
  if (!isObject(raw)) return base;
  const buff = isObject(raw.buff) && typeof raw.buff.id === "string" ? raw.buff : null;
  const current = isObject(raw.case) && typeof raw.case.id === "string" ? raw.case : null;
  return {
    ...base,
    ...raw,
    open: raw.open === true,
    since: count(raw.since),
    buff: buff ? { ...buff, day: count(buff.day) } : null,
    case: current ? { ...current, stage: STAGES.includes(current.stage) ? current.stage : STAGES[0] } : null,
    next: count(raw.next),
    stamps: count(raw.stamps),
    cured: count(raw.cured),
    done: strings(raw.done),
    diploma: raw.diploma === true,
  };
}

/** Przychodnia w stanie gry (tworzy pustą, gdy jej nie ma). */
export function clinicOf(state) {
  if (!isObject(state.przychodnia)) state.przychodnia = emptyClinic();
  return state.przychodnia;
}

/** Otwarcie przychodni (list Wujka, sim/day.js). → czy otwarta teraz. Pierwszy pacjent przychodzi od razu. */
export function openClinic(state) {
  const clinic = clinicOf(state);
  if (clinic.open) return false;
  clinic.open = true;
  clinic.since = state.day;
  clinic.next = state.day;
  return true;
}

// ---------- Składniki ----------

// Czy rzecz `key` pasuje do składnika sprawy: runo z Lasu albo plon kategorii.
function fitsNeed(selector, key) {
  if (selector === "runo") return Boolean(FORAGE_KINDS[key]);
  const info = itemInfo(key);
  return info.kind === "plon" && `kategoria:${info.plant?.category}` === selector;
}

// Najpierw rzeczy zwykłej jakości i tańsze — cenne zostają Sówce.
const worth = (key) => {
  const info = itemInfo(key);
  return (info.quality || 1) * 100000 + (info.plant?.sell || MINE_ITEMS[key]?.sell || 0);
};

/** Klucze pasujące do składnika w plecaku i skrzyni, w kolejności brania. */
function keysFor(state, selector) {
  const keys = new Set([...Object.keys(state.bag || {}), ...Object.keys(state.chest || {})]);
  return [...keys]
    .filter((key) => fitsNeed(selector, key))
    .sort((a, b) => worth(a) - worth(b) || a.localeCompare(b, "en"));
}

/** Ile sztuk składnika `selector` ma Sówka (plecak i skrzynia razem). */
export const haveNeed = (state, selector) =>
  keysFor(state, selector).reduce((sum, key) => sum + countOf(state.bag, key) + countOf(state.chest, key), 0);

/** Składniki sprawy `entry`: [{ selector, need, have, ok }] i czy są wszystkie. */
export function needsOf(state, entry) {
  const list = Object.entries(entry?.needs || {}).map(([selector, need]) => {
    const have = haveNeed(state, selector);
    return { selector, need, have, ok: have >= need };
  });
  return { list, ok: list.length > 0 && list.every((item) => item.ok) };
}

/**
 * Co lekarz weźmie za sprawę `entry` (najpierw z plecaka, potem ze skrzyni; najpierw zwykłe i tańsze):
 * [{ where: "bag" | "chest", key, count }] albo null, gdy czegoś brakuje.
 */
export function planNeeds(state, entry) {
  const plan = [];
  for (const [selector, need] of Object.entries(entry?.needs || {})) {
    let left = need;
    for (const key of keysFor(state, selector))
      for (const where of ["bag", "chest"]) {
        const amount = Math.min(left, countOf(state[where], key));
        if (amount <= 0) continue;
        plan.push({ where, key, count: amount });
        left -= amount;
      }
    if (left > 0) return null;
  }
  return plan;
}

// Czy Sówka umie zdobyć składniki sprawy: warzywo i kwiat — gdy już kiedyś takie zebrała, runo — gdy Las jest otwarty.
function reachable(state, entry) {
  const categories = new Set((state.stats?.species || []).map((id) => plantById(id)?.category));
  return Object.keys(entry.needs).every((selector) =>
    selector === "runo" ? state.las?.open === true : categories.has(selector.slice("kategoria:".length)),
  );
}

// ---------- Sprawy pacjentów ----------

/** Lekarz, do którego trzeba teraz iść z bieżącą sprawą (null — do pacjenta albo nie ma sprawy). */
export function caseDoctor(state) {
  const entry = currentCase(state);
  if (!entry || entry.stage === "lek") return null;
  return entry.stage === "opinia" ? "niekciej" : entry.doctor;
}

/** Sprawy, które mogą dziś przyjść: pacjent ma otwarty sklep, a składniki są w zasięgu Sówki. */
const casesFor = (state) => CASES.filter((entry) => friendMet(state, entry.who) && reachable(state, entry));

/**
 * Poranek w przychodni: nowy pacjent, gdy nie ma sprawy i minęła przerwa (ziarno dnia — ten sam zapis daje tego samego
 * pacjenta). Sprawy nie powtarzają się, dopóki nie przejdą wszystkie możliwe. → [{ type: "clinicCase", id, who }] albo [].
 */
export function clinicMorning(state) {
  if (!clinicOpen(state)) return [];
  const clinic = clinicOf(state);
  // Sprawa spoza katalogu (zapis z nowszej wersji) — zostaje, nie nadpisujemy jej.
  if (clinic.case || state.day < clinic.next) return [];
  const possible = casesFor(state);
  if (!possible.length) return [];
  let fresh = possible.filter((entry) => !clinic.done.includes(entry.id));
  if (!fresh.length) {
    // Nowa kolejka — bez ostatniej sprawy, żeby nie trafiła się dwa razy z rzędu.
    const last = clinic.done[clinic.done.length - 1];
    clinic.done = [];
    fresh = possible.filter((entry) => entry.id !== last);
    if (!fresh.length) fresh = possible;
  }
  const entry = createRng(`farma:${state.seed}:${state.day}:przychodnia`).pick(fresh);
  clinic.case = { id: entry.id, stage: "nowa" };
  return [{ type: "clinicCase", id: entry.id, who: entry.who }];
}

/**
 * Oddanie składników lekarzowi `doctorId` (najpierw z plecaka, potem ze skrzyni; najpierw zwykłe i tańsze).
 * → { ok, taken (jak `planNeeds`), stage } albo { ok: false, reason }.
 */
export function giveNeeds(state, doctorId) {
  const entry = currentCase(state);
  if (!entry || entry.stage !== "nowa" || entry.doctor !== doctorId) return { ok: false, reason: "bez-sprawy" };
  const plan = planNeeds(state, entry);
  if (!plan) return { ok: false, reason: "brak-skladnikow" };
  for (const { where, key, count: amount } of plan) takeFrom(state[where], key, amount);
  const stage = entry.opinion ? "opinia" : "lek";
  clinicOf(state).case.stage = stage;
  return { ok: true, taken: plan, stage };
}

/** Druga opinia u Niekcieja (zawsze „Nie kce mi się” — i to wystarcza). → { ok } — czy sprawa ruszyła dalej. */
export function askOpinion(state) {
  const entry = currentCase(state);
  if (!entry || entry.stage !== "opinia") return { ok: false, reason: "bez-sprawy" };
  clinicOf(state).case.stage = "lek";
  return { ok: true, stage: "lek" };
}

/** Lekarstwo dla mieszkańca `who` do oddania teraz (sprawa z etapem "lek") albo null. */
export function medicineFor(state, who) {
  const entry = currentCase(state);
  return entry && entry.who === who && entry.stage === "lek" ? entry : null;
}

/**
 * Oddanie lekarstwa pacjentowi `who`: Dziupaki, płatki przyjaźni, pieczątka; po DIPLOMA.cured pacjentach — dyplom
 * i nagroda. → { ok, entry, money, friend (wynik `befriend`), stamps, diploma } albo { ok: false, reason }.
 */
export function giveMedicine(state, who) {
  const entry = medicineFor(state, who);
  if (!entry) return { ok: false, reason: "bez-sprawy" };
  const clinic = clinicOf(state);
  const friend = befriend(state, who, CASE_PETALS, "przychodnia");
  clinic.case = null;
  clinic.cured += 1;
  clinic.stamps += 1;
  clinic.done = strings([...clinic.done.filter((id) => id !== entry.id), entry.id]);
  const [from, to] = CASE_PAUSE;
  clinic.next = state.day + createRng(`farma:${state.seed}:${state.day}:przychodnia-przerwa`).int(from, to);
  const diploma = !clinic.diploma && clinic.cured >= DIPLOMA.cured;
  if (diploma) clinic.diploma = true;
  const money = entry.pay + (diploma ? DIPLOMA.money : 0);
  state.money += money;
  if (state.stats) state.stats.earned = (state.stats.earned || 0) + money;
  return { ok: true, entry, money, friend, stamps: clinic.stamps, diploma };
}

// ---------- Zabieg dnia ----------

/** Czy można dziś kupić zabieg lekarza `doctorId` (`pay`: "dziupaki" | "pieczatka"). → { ok } albo { ok: false, reason }. */
export function cureCheck(state, doctorId, pay = "dziupaki") {
  if (!clinicOpen(state)) return { ok: false, reason: "zamknieta" };
  if (!DOCTORS[doctorId]?.cure) return { ok: false, reason: "bez-zabiegu" };
  if (activeCure(state)) return { ok: false, reason: "juz-dzis" };
  if (pay === "pieczatka") return clinicOf(state).stamps > 0 ? { ok: true } : { ok: false, reason: "bez-pieczatek" };
  return state.money >= CURE_PRICE ? { ok: true } : { ok: false, reason: "za-malo-dziupakow" };
}

/** Zabieg dnia u lekarza `doctorId` — działa do końca dnia gry, najwyżej jeden na dzień. → { ok, cure, id }. */
export function takeCure(state, doctorId, pay = "dziupaki") {
  const check = cureCheck(state, doctorId, pay);
  if (!check.ok) return check;
  const clinic = clinicOf(state);
  const id = DOCTORS[doctorId].cure;
  if (pay === "pieczatka") clinic.stamps -= 1;
  else state.money -= CURE_PRICE;
  clinic.buff = { id, day: state.day };
  return { ok: true, id, cure: CURES[id] };
}

// ---------- Dymki ----------

/** Dymek dnia lekarza `doctorId`: { text, mood } (ziarno dnia; Niekciej — zawsze „Nie kce mi się” i co wtedy robi). */
export function doctorLine(state, doctorId) {
  const doctor = DOCTORS[doctorId];
  if (!doctor) return { text: "", mood: "" };
  const rng = createRng(`farma:${state.seed}:${state.day}:${doctorId}:dymek`);
  if (doctorId === "niekciej") return { text: NIEKCIEJ_LINE, mood: rng.pick(NIEKCIEJ_MOODS) };
  return { text: rng.pick(doctor.lines), mood: "" };
}
