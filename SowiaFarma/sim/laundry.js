// Sowia Farma — Pralnia pod Bąbelkiem (etap 4, PR1 — Analiza 10, rozdz. 5–6): kosze z praniem rano (z ziarnem),
// kroki kosza (sortowanie → pralka → sznurek albo suszarka → prasowanie, cerowanie → wydanie), maszyny z licznikiem
// sekund gry, noc kończy wszystko, gwiazdki, zapłata, płatki przyjaźni i serduszko Rangi. Czyste funkcje na stanie
// (zmieniają przekazany `state`); losowanie tylko z ziarnem `farma:<ziarno>:<dzień>:pralnia`.
//
// Zapis: `state.pralnia = { baskets: [kosz…], machines: { pralka: [slot|null…], sznurek: [slot|null ×3],
// suszarka: [slot|null…] }, next, gold, best, earned, today: { day, count, heart }, sock: null|{ basket, x, y } }`
// (`sock` — od PR4: skarpetka porwana przez wiatr leży na podwórku pralni na kafelku (x, y); `robots` — od PR6:
// `{ trybik: { wound: dzień nakręcenia, jam: 0 | 1 | 2 } }`), gdzie kosz to
// `{ id: "k12", who, day, due, items: [rzecz…], wants: { iron, scent, mend }, sorted: null|błędy, stage,
// done: { iron, scent, mend }, big, rainbow }`, a slot maszyny `{ basket: "k12", left: sekundy | null, gust? }` (null —
// sznurek w deszcz, burzę i śnieg: nie schnie, czeka na dzień bez opadów; `gust: true` — wiatr już raz próbował porwać
// skarpetkę z tego miejsca), a `secondLine: true` — Drugi sznurek z Sowiego Butiku (uwaga właściciela z 2026-12-15;
// miejsca sznurka: najpierw pierwszy sznurek, potem drugi). Poziomy urządzeń w `state.levels` (data/laundry.js,
// LAUNDRY_LEVELS; `sznurek` — Dłuższy sznurek), `state.stats.washed` — wydane kosze. Nieznane pola, osoby i rzeczy
// z nowszej wersji zostają.
import { createRng } from "../../shared/engine/rng.js";
import { FESTIVAL_DAY, calendarOf } from "../config.js";
import { FRIEND_IDS } from "../data/friends.js";
import {
  BASKET,
  BASKET_STAGES,
  BIG_WASH,
  CLIENTS,
  COUNTER_SPOTS,
  DRYERS,
  IRONS,
  LAUNDRY_HEARTS,
  LAUNDRY_LEVELS,
  LAUNDRY_PETALS,
  LINE_LENGTHS,
  LINE_SECONDS,
  LINE_SPOTS,
  MEND_ITEMS,
  MORNING_BASKETS,
  PAY,
  ROBOT_IDS,
  ROBOT_JAM,
  SCENTS,
  SECOND_LINE,
  SOCK,
  WASHERS,
  WISHES,
} from "../data/laundry.js";
import { countAnyQuality, takeAnyQuality } from "./bag.js";
import { isUnlocked, rank } from "./economy.js";
import { befriend } from "./friends.js";
import { visitorOn } from "./visitors.js";
import { count, isObject } from "./normalize.js";

// Maszyny pralni w zapisie (`machines`; nieznane z nowszej wersji zostają nietknięte).
const MACHINES = Object.freeze(["pralka", "sznurek", "suszarka"]);
// Poziom urządzenia pralni (w granicach katalogu).
const levelOf = (state, id) => Math.min(LAUNDRY_LEVELS[id], count(state.levels?.[id]));

// ---------- Urządzenia ----------

/** Czy pralnia jest otwarta (odnowiona w Stolarni — od PR3). */
export const laundryOpen = (state) => levelOf(state, "pralnia") > 0;
/** Pralka według poziomu (balia z tarką → tęczowa pralka). */
export const washerOf = (state) => WASHERS[levelOf(state, "pralka")];
/** Ile koszy pierze się naraz (1 + Druga i Trzecia pralka). */
export const washerCount = (state) => 1 + levelOf(state, "pralki");
/** Suszarka według poziomu albo null (jeszcze jej nie ma). */
export const dryerOf = (state) => DRYERS[levelOf(state, "suszarka")];
/** Ile koszy schnie naraz w suszarce (0 — brak suszarki). */
export const dryerSpots = (state) => dryerOf(state)?.spots || 0;
/** Żelazko według poziomu (żelazko z duszą → magiel). */
export const ironOf = (state) => IRONS[levelOf(state, "zelazko")];
/** Ile przejść żelazkiem na zagniecenie w minigrze (2 — z duszą, 1 — parowe, 0 — magiel bez minigry; PR4). */
export const ironSwipes = (state) => ironOf(state).swipes;
/** Czy stoi maszyna do szycia (cerowanie). */
export const hasSewing = (state) => levelOf(state, "maszyna") > 0;
/** Ile koszy mieści lada (wszystkie kosze w pralni zajmują ladę). */
export const counterSpots = (state) => COUNTER_SPOTS[levelOf(state, "lada")];
/** Sekundy schnięcia na sznurku przy pogodzie `weather` (null — pada deszcz albo śnieg: pranie na sznurku nie schnie). */
export const lineSeconds = (weather) => (weather in LINE_SECONDS ? LINE_SECONDS[weather] : LINE_SECONDS.slonce);
/** Czy dziś pranie na sznurku schnie (nie pada deszcz, nie ma burzy ani śniegu). */
export const lineDries = (state) => lineSeconds(state.weather?.today) !== null;
/** Ile miejsc ma jeden sznurek (3, po przedłużeniu w Stolarni 4 i 5). */
export const lineLength = (state) => LINE_LENGTHS[levelOf(state, "sznurek")];
/** Ile sznurków wisi na podwórku (1, z Drugim sznurkiem z Sowiego Butiku — 2). */
export const lineCount = (state) => (state.pralnia?.secondLine === true ? 2 : 1);
/** Wszystkie miejsca na sznurkach (miejsca 0 … długość − 1 — pierwszy sznurek, dalej drugi). */
export const lineSpots = (state) => lineLength(state) * lineCount(state);

// ---------- Stan pralni ----------

/** Pusty stan pralni (balia, jeden sznurek z 3 miejscami, bez suszarki). */
export const emptyLaundry = () => ({
  baskets: [],
  machines: { pralka: [null], sznurek: Array(LINE_SPOTS).fill(null), suszarka: [] },
  next: 1,
  gold: 0,
  best: 0,
  earned: 0,
  today: { day: 0, count: 0, heart: false },
  sock: null,
  robots: {},
  secondLine: false,
});

/** Stan pralni w zapisie (stary zapis bez pralni dostaje pusty; liczba miejsc maszyn według poziomów). */
export function laundryOf(state) {
  if (!isObject(state.pralnia)) state.pralnia = emptyLaundry();
  syncLaundry(state);
  return state.pralnia;
}

/** Kosz o identyfikatorze `id` albo null. */
export const basketById = (state, id) => state.pralnia?.baskets?.find((basket) => basket.id === id) || null;

/** Gdzie leży kosz: { machine: "pralka" | "sznurek" | "suszarka", index } albo null (na ladzie). */
export function basketPlace(state, id) {
  for (const machine of MACHINES) {
    const slots = state.pralnia?.machines?.[machine];
    const index = (Array.isArray(slots) ? slots : []).findIndex((slot) => slot?.basket === id);
    if (index >= 0) return { machine, index };
  }
  return null;
}

/**
 * Dopasowanie miejsc maszyn do poziomów (po wczytaniu i po ulepszeniu): pralki `washerCount`, sznurki `lineSpots`,
 * suszarka `dryerSpots`. Kosz z miejsca, którego już nie ma (albo z maszyny bez kosza na liście), wraca: z pralki — na ladę
 * przed praniem (mokry zostaje mokry), z suszenia — mokry na ladę. Nic nie ginie.
 */
export function syncLaundry(state) {
  const laundry = state.pralnia;
  if (!Array.isArray(laundry.baskets)) laundry.baskets = [];
  if (!isObject(laundry.machines)) laundry.machines = {};
  const sizes = { pralka: washerCount(state), sznurek: lineSpots(state), suszarka: dryerSpots(state) };
  const ids = new Set(laundry.baskets.map((basket) => basket.id));
  const placed = new Set();
  for (const [machine, size] of Object.entries(sizes)) {
    const slots = Array.isArray(laundry.machines[machine]) ? laundry.machines[machine] : [];
    laundry.machines[machine] = Array.from({ length: size }, (_, index) => {
      const slot = slots[index];
      if (!slot || !ids.has(slot.basket) || placed.has(slot.basket)) return null;
      const basket = laundry.baskets.find((entry) => entry.id === slot.basket);
      const fits = machine === "pralka" ? ["pranie", "mokre"].includes(basket.stage) : basket.stage === "suszenie";
      if (!fits) return null;
      placed.add(slot.basket);
      return slot;
    });
  }
  for (const basket of laundry.baskets) {
    if (placed.has(basket.id)) continue;
    if (basket.stage === "pranie") basket.stage = "lada";
    else if (basket.stage === "suszenie") basket.stage = "mokre";
  }
  // Skarpetka kosza, którego już nie ma (albo zepsuty zapis) — znika.
  if (laundry.sock !== null && !(isObject(laundry.sock) && ids.has(laundry.sock.basket))) laundry.sock = null;
  return laundry;
}

// ---------- Kosze rano ----------

/** Ile nowych koszy przychodzi rano (2, +1 przy Randze 3 i 5, +1 z szyldem; najwyżej 5 i tylko na wolną ladę). */
export function morningCount(state) {
  const laundry = laundryOf(state);
  const wanted =
    MORNING_BASKETS.base +
    MORNING_BASKETS.ranks.filter((need) => rank(state) >= need).length +
    (levelOf(state, "szyld") > 0 ? MORNING_BASKETS.sign : 0);
  return Math.max(0, Math.min(MORNING_BASKETS.max, wanted, counterSpots(state) - laundry.baskets.length));
}

/** Klienci, którzy mogą dziś przynieść kosz: mieszkańcy i gość w Sowiogrodzie, bez tych, których kosz już czeka. */
export function clientsToday(state) {
  const waiting = new Set(laundryOf(state).baskets.map((basket) => basket.who));
  const visitor = visitorOn(state);
  return [...FRIEND_IDS, ...(visitor && CLIENTS[visitor] ? [visitor] : [])].filter((id) => !waiting.has(id));
}

/** Nowy kosz klienta `who` (losowanie z `rng`): 4–8 rzeczy z jego szafy, termin za 1–3 dni, życzenia. */
export function newBasket(state, rng, who, { big = false } = {}) {
  const laundry = laundryOf(state);
  const wardrobe = CLIENTS[who]?.wardrobe || ["skarpetki"];
  const items = Array.from({ length: rng.int(BASKET.items[0], BASKET.items[1]) }, () => rng.pick(wardrobe));
  const scents = SCENTS.filter((id) => isUnlocked(state, id));
  const iron = rng.chance(WISHES.iron);
  const scentRoll = rng.chance(WISHES.scent);
  const mendRoll = rng.chance(WISHES.mend);
  // Zapach — tylko kwiat, który Sówka już może uprawiać (odblokowany); losowanie zawsze tyle samo razy.
  const scentPick = rng.next();
  const scent = scentRoll && scents.length ? scents[Math.floor(scentPick * scents.length)] : null;
  const basket = {
    id: `k${laundry.next}`,
    who,
    day: state.day,
    due: state.day + rng.int(BASKET.due[0], BASKET.due[1]),
    items,
    wants: { iron, scent, mend: mendRoll && hasSewing(state) },
    sorted: null,
    stage: "lada",
    done: { iron: false, scent: false, mend: false },
    big,
    rainbow: false,
  };
  laundry.next += 1;
  return basket;
}

/** Rano: nowe kosze na ladzie (tylko w otwartej pralni). → zdarzenia do karty „Poranek”. */
export function laundryMorning(state) {
  if (!laundryOpen(state)) return [];
  const laundry = laundryOf(state);
  const events = [];
  // PR7: Wielkie pranie — dzień po festynie najpierw kosz gospodarza (gdy jest miejsce na ladzie), potem zwykłe kosze.
  const host = bigWashHost(state);
  if (
    host &&
    laundry.baskets.length < counterSpots(state) &&
    !laundry.baskets.some((basket) => basket.big && basket.day === state.day)
  ) {
    laundry.baskets.push(bigBasket(state, host));
    events.push({ type: "laundryBig", who: host });
  }
  const rng = createRng(`farma:${state.seed}:${state.day}:pralnia`);
  const who = rng.shuffle(clientsToday(state)).slice(0, morningCount(state));
  for (const id of who) laundry.baskets.push(newBasket(state, rng, id));
  if (who.length) events.push({ type: "laundry", count: who.length, who });
  // Pranie, które w deszcz albo śnieg zostało na noc na sznurku: dziś bez opadów — schnie od rana; dalej pada — wisi.
  const hanging = laundry.machines.sznurek.filter(Boolean).length;
  if (hanging)
    events.push({
      type: "laundryLine",
      count: hanging,
      dries: resumeLine(state),
      weather: state.weather?.today || null,
    });
  return events;
}

/**
 * Sznurek w dzień bez opadów: miejsca czekające na pogodę (`left: null`) dostają sekundy schnięcia tej pogody.
 * → czy dziś pranie na sznurku schnie.
 */
export function resumeLine(state) {
  const seconds = lineSeconds(state.weather?.today);
  if (seconds === null || !isObject(state.pralnia)) return seconds !== null;
  for (const slot of state.pralnia.machines?.sznurek || []) if (slot && slot.left === null) slot.left = seconds;
  return true;
}

/** Wielkie pranie dziś (PR7): dzień po festynie pory roku — gospodarz festynu (id klienta), inaczej null. */
export function bigWashHost(state) {
  const { season, seasonDay } = calendarOf(state.day);
  return seasonDay === FESTIVAL_DAY + 1 ? BIG_WASH.hosts[season] || null : null;
}

/**
 * Kosz Wielkiego prania od `who` (PR7): 8 obrusów (rodzaj z ziarnem `farma:<ziarno>:<dzień>:wielkie-pranie`), termin
 * za 2 dni, życzenie — prasowanie; `big` — zapłata × PAY.big.
 */
export function bigBasket(state, who) {
  const laundry = laundryOf(state);
  const rng = createRng(`farma:${state.seed}:${state.day}:wielkie-pranie`);
  const basket = {
    id: `k${laundry.next}`,
    who,
    day: state.day,
    due: state.day + BIG_WASH.due,
    items: Array.from({ length: BIG_WASH.items }, () => rng.pick(BIG_WASH.clothes)),
    wants: { iron: true, scent: null, mend: false },
    sorted: null,
    stage: "lada",
    done: { iron: false, scent: false, mend: false },
    big: true,
    rainbow: false,
  };
  laundry.next += 1;
  return basket;
}

// ---------- Kroki kosza ----------

/** Życzenia kosza: lista "iron" | "scent" | "mend" (w tej kolejności). */
export const wishesOf = (basket) =>
  [basket.wants?.iron && "iron", basket.wants?.scent && "scent", basket.wants?.mend && "mend"].filter(Boolean);

/** Życzenia, które da się jeszcze spełnić po suszeniu: prasowanie i (z maszyną do szycia) cerowanie. */
export function pendingWishes(state, basket) {
  const pending = [];
  if (basket.wants?.iron && !basket.done?.iron) pending.push("iron");
  if (basket.wants?.mend && !basket.done?.mend && hasSewing(state)) pending.push("mend");
  return pending;
}

/** Suchy kosz: „gotowe”, gdy nie ma już życzeń do spełnienia, inaczej „suche”. */
function refreshDry(state, basket) {
  if (["suche", "gotowe"].includes(basket.stage))
    basket.stage = pendingWishes(state, basket).length ? "suche" : "gotowe";
}

/**
 * Następny krok kosza (przycisk „Dalej”): "sort" | "wash" | "hang" | "move" | "wait" | "iron" | "mend" | "deliver".
 * "wait" — kosz w pralce, na sznurku albo w suszarce; "move" — mokre pranie na sznurku w deszcz, a suszarka wolna.
 */
export function nextStep(state, basket) {
  if (!basket) return null;
  if (basket.stage === "lada") return basket.sorted === null ? "sort" : "wash";
  if (basket.stage === "mokre") return "hang";
  if (basket.stage === "suszenie" && lineWaiting(state, basket.id) && dryerFree(state)) return "move";
  if (["pranie", "suszenie"].includes(basket.stage)) return "wait";
  // PR4: porwana skarpetka — kosz czeka z wydaniem, aż Sówka ją złapie na podwórku (życzenia da się spełnić).
  return pendingWishes(state, basket)[0] || (sockOf(state)?.basket === basket.id ? "sock" : "deliver");
}

/** Sortowanie (wynik minigry — liczba błędów). → { ok, errors } albo { ok: false, reason }. */
export function sortBasket(state, id, errors = 0) {
  const basket = basketById(state, id);
  if (!basket) return { ok: false, reason: "nieznany-kosz" };
  if (basket.stage !== "lada" || basket.sorted !== null) return { ok: false, reason: "juz-posortowany" };
  basket.sorted = Math.min(basket.items.length, count(errors));
  return { ok: true, errors: basket.sorted };
}

/** Bierze 1 sztukę (dowolnej jakości) z plecaka, a gdy jej tam nie ma — ze skrzyni. → czy się udało. */
function takeOne(state, key) {
  if (countAnyQuality(state.bag, key) > 0) return takeAnyQuality(state.bag, key, 1);
  if (countAnyQuality(state.chest, key) > 0) return takeAnyQuality(state.chest, key, 1);
  return false;
}

/** Czy Sówka ma kwiat na zapach dla kosza (plecak albo skrzynia, dowolna jakość). */
export const hasScent = (state, basket) =>
  Boolean(basket?.wants?.scent) &&
  countAnyQuality(state.bag, `plon:${basket.wants.scent}`) +
    countAnyQuality(state.chest, `plon:${basket.wants.scent}`) >
    0;

/**
 * Posortowany kosz do wolnej pralki. Gdy klient prosi o zapach, a Sówka ma ten kwiat — 1 kwiat idzie do pralki
 * (`scent: false` — pierze bez zapachu). → { ok, slot, seconds, scent } albo { ok: false, reason }.
 */
export function washBasket(state, id, { scent = true } = {}) {
  const laundry = laundryOf(state);
  const basket = basketById(state, id);
  if (!basket) return { ok: false, reason: "nieznany-kosz" };
  if (basket.stage !== "lada") return { ok: false, reason: "nie-na-ladzie" };
  if (basket.sorted === null) return { ok: false, reason: "nieposortowany" };
  const slot = laundry.machines.pralka.findIndex((entry) => !entry);
  if (slot < 0) return { ok: false, reason: "pralki-zajete" };
  let scented = false;
  if (scent && basket.wants.scent && !basket.done.scent) scented = takeOne(state, `plon:${basket.wants.scent}`);
  if (scented) basket.done.scent = true;
  const washer = washerOf(state);
  basket.rainbow = Boolean(washer.rainbow);
  basket.stage = "pranie";
  laundry.machines.pralka[slot] = { basket: id, left: washer.seconds };
  return { ok: true, slot, seconds: washer.seconds, scent: scented };
}

/**
 * Mokre pranie na sznurek (`where` "sznurek") albo do suszarki ("suszarka"); zwalnia pralkę. Sznurek w deszcz, burzę
 * i śnieg — pranie wisi mokre (`seconds: null`), aż przestanie padać. Pranie ze sznurka można też przełożyć do wolnej
 * suszarki (uwaga właściciela z 2026-12-15 — np. gdy pada). → { ok, slot, seconds, from } albo { ok: false, reason }.
 */
export function hangBasket(state, id, where = "sznurek") {
  const laundry = laundryOf(state);
  const basket = basketById(state, id);
  if (!basket) return { ok: false, reason: "nieznany-kosz" };
  const fromLine = basket.stage === "suszenie" && where === "suszarka" && basketPlace(state, id)?.machine === "sznurek";
  if (basket.stage !== "mokre" && !fromLine) return { ok: false, reason: "nie-mokre" };
  if (!["sznurek", "suszarka"].includes(where)) return { ok: false, reason: "nieznane-miejsce" };
  if (where === "suszarka" && !dryerSpots(state)) return { ok: false, reason: "brak-suszarki" };
  const slot = laundry.machines[where].findIndex((entry) => !entry);
  if (slot < 0) return { ok: false, reason: where === "sznurek" ? "sznurek-pelny" : "suszarka-zajeta" };
  const place = basketPlace(state, id);
  if (place) laundry.machines[place.machine][place.index] = null;
  const seconds = where === "suszarka" ? dryerOf(state).seconds : lineSeconds(state.weather?.today);
  basket.stage = "suszenie";
  laundry.machines[where][slot] = { basket: id, left: seconds };
  return { ok: true, slot, seconds, from: place?.machine || null };
}

/** Czy kosz `id` wisi na sznurku, który dziś nie schnie (deszcz, burza, śnieg). */
export const lineWaiting = (state, id) => !lineDries(state) && basketPlace(state, id)?.machine === "sznurek";

/** Czy w suszarce jest wolne miejsce. */
export const dryerFree = (state) =>
  dryerSpots(state) > 0 && (state.pralnia?.machines?.suszarka || []).slice(0, dryerSpots(state)).some((slot) => !slot);

/** Prasowanie (wynik minigry albo magiel): życzenie spełnione. → { ok } albo { ok: false, reason }. */
export function ironBasket(state, id) {
  const basket = basketById(state, id);
  if (!basket) return { ok: false, reason: "nieznany-kosz" };
  if (!["suche", "gotowe"].includes(basket.stage)) return { ok: false, reason: "nie-suche" };
  if (!basket.wants.iron || basket.done.iron) return { ok: false, reason: "bez-prasowania" };
  basket.done.iron = true;
  refreshDry(state, basket);
  return { ok: true };
}

/** Cerowanie maszyną do szycia: 1 szpulka nici albo kłębek wełny. → { ok, used } albo { ok: false, reason }. */
export function mendBasket(state, id) {
  const basket = basketById(state, id);
  if (!basket) return { ok: false, reason: "nieznany-kosz" };
  if (!["suche", "gotowe"].includes(basket.stage)) return { ok: false, reason: "nie-suche" };
  if (!basket.wants.mend || basket.done.mend) return { ok: false, reason: "bez-cerowania" };
  if (!hasSewing(state)) return { ok: false, reason: "brak-maszyny" };
  const used = MEND_ITEMS.find((key) => takeOne(state, key));
  if (!used) return { ok: false, reason: "brak-nici" };
  basket.done.mend = true;
  refreshDry(state, basket);
  return { ok: true, used };
}

// ---------- Czas ----------

/**
 * Upływ `seconds` sekund gry (licznik idzie także poza pralnią; po zamknięciu gry stoi). Skończone pranie zostaje
 * w pralce jako mokre; wysuszone wraca na ladę (suche albo gotowe). → zdarzenia [{ type: "washed" | "dried", id }].
 */
export function laundryTick(state, seconds) {
  if (!isObject(state.pralnia)) return [];
  const laundry = laundryOf(state);
  const step = Math.max(0, Number(seconds) || 0);
  const events = [];
  for (const slot of laundry.machines.pralka) {
    if (!slot) continue;
    slot.left = Math.max(0, (Number(slot.left) || 0) - step);
    const basket = basketById(state, slot.basket);
    if (slot.left <= 0 && basket?.stage === "pranie") {
      basket.stage = "mokre";
      events.push({ type: "washed", id: basket.id });
    }
  }
  const weather = state.weather?.today;
  // Sznurek w deszcz, burzę i śnieg nie schnie (licznik stoi); bez opadów miejsca czekające na pogodę ruszają.
  const lineDry = resumeLine(state);
  for (const machine of ["sznurek", "suszarka"]) {
    laundry.machines[machine].forEach((slot, index) => {
      if (!slot || slot.left === null || (machine === "sznurek" && !lineDry)) return;
      slot.left = Math.max(0, (Number(slot.left) || 0) - step);
      // PR4: wiatr porywa skarpetkę z prania na sznurku, gdy przeschnie do połowy (raz na miejsce, z ziarnem).
      if (machine === "sznurek" && weather === "wiatr" && !slot.gust) {
        const basket = basketById(state, slot.basket);
        if (basket?.items.includes("skarpetki") && slot.left <= (lineSeconds(weather) || 0) * SOCK.after) {
          slot.gust = true;
          const gust = createRng(`farma:${state.seed}:${state.day}:wiatr:${basket.id}`).chance(SOCK.chance);
          if (gust && blowSock(state, basket.id)) events.push({ type: "sock", id: basket.id });
        }
      }
      if (slot.left > 0) return;
      const basket = basketById(state, slot.basket);
      laundry.machines[machine][index] = null;
      if (!basket) return;
      basket.stage = "suche";
      refreshDry(state, basket);
      events.push({ type: "dried", id: basket.id, machine });
    });
  }
  // PR6: nakręcone sowy-roboty robą swoje (po pralkach i suszeniu — od razu biorą to, co się skończyło).
  events.push(...robotsWork(state));
  return events;
}

/**
 * Noc: wszystko, co w toku (w pralce, mokre, na sznurku, w suszarce), jest rano suche na ladzie — oprócz prania na
 * sznurku w dzień deszczu, burzy albo śniegu: to wisi dalej mokre (uwaga właściciela z 2026-12-15) i schnie dopiero
 * w dzień bez opadów (albo w suszarce). → ile koszy wyschło.
 */
export function laundryNight(state) {
  if (!isObject(state.pralnia)) return 0;
  const laundry = laundryOf(state);
  const wet = lineDries(state) ? [] : laundry.machines.sznurek.map((slot) => (slot ? { ...slot, left: null } : null));
  const staying = new Set(wet.filter(Boolean).map((slot) => slot.basket));
  let finished = 0;
  for (const basket of laundry.baskets) {
    if (!["pranie", "mokre", "suszenie"].includes(basket.stage) || staying.has(basket.id)) continue;
    basket.stage = "suche";
    refreshDry(state, basket);
    finished += 1;
  }
  for (const machine of MACHINES) laundry.machines[machine] = laundry.machines[machine].map(() => null);
  if (wet.length) laundry.machines.sznurek = wet;
  // PR4: porwana skarpetka wraca w nocy do swojego kosza (nic nie ginie).
  laundry.sock = null;
  return finished;
}

// ---------- Porwana skarpetka (PR4) ----------

/** Skarpetka porwana przez wiatr: { basket, x, y } (kafelek na podwórku pralni) albo null. */
export const sockOf = (state) => (isObject(state.pralnia?.sock) ? state.pralnia.sock : null);

/** Czy na kafelku (x, y) podwórka leży porwana skarpetka. */
export function sockAt(state, x, y) {
  const sock = sockOf(state);
  return Boolean(sock) && sock.x === x && sock.y === y;
}

/**
 * Wiatr porywa skarpetkę z kosza `id` (musi mieć skarpetki; naraz najwyżej jedna): ląduje na jednym z kafelków
 * `SOCK.spots` (z ziarnem farmy, dnia i kosza). → skarpetka albo null.
 */
export function blowSock(state, id) {
  // Bez `laundryOf` — wołane w trakcie `laundryTick` (nie przebudowuje miejsc maszyn w pół pętli).
  const laundry = state.pralnia;
  const basket = basketById(state, id);
  if (!isObject(laundry) || !basket || !basket.items.includes("skarpetki") || sockOf(state)) return null;
  const [x, y] = createRng(`farma:${state.seed}:${state.day}:skarpetka:${id}`).pick(SOCK.spots);
  laundry.sock = { basket: id, x, y };
  return laundry.sock;
}

/** Sówka łapie porwaną skarpetkę — wraca do kosza. → { ok, id } albo { ok: false, reason }. */
export function catchSock(state) {
  const laundry = laundryOf(state);
  const sock = laundry.sock;
  if (!sock) return { ok: false, reason: "brak-skarpetki" };
  laundry.sock = null;
  return { ok: true, id: sock.basket };
}

// ---------- Sowy-roboty (PR6) ----------

/** Czy Sówka ma sowę-robota `id` (kupioną w Warsztacie Pójdźki). */
export const hasRobot = (state, id) => ROBOT_IDS.includes(id) && levelOf(state, id) > 0;

/**
 * Stan robota dziś: "brak" (nie kupiony), "spi" (rano, czeka na nakręcenie), "pracuje" (nakręcony dziś) albo "zaciety"
 * (stoi z iskierką nad głową — stuknięcie i pracuje dalej).
 */
export function robotState(state, id) {
  if (!hasRobot(state, id)) return "brak";
  const robot = state.pralnia?.robots?.[id];
  if (!isObject(robot) || robot.wound !== state.day) return "spi";
  return robot.jam === 1 ? "zaciety" : "pracuje";
}

/** Czy jakiś robot dziś pracuje albo stoi zacięty (pralnia rysowana wtedy kilka razy na sekundę). */
export const robotsBusy = (state) => ROBOT_IDS.some((id) => ["pracuje", "zaciety"].includes(robotState(state, id)));

/**
 * Stuknięcie robota: śpiący — Sówka go nakręca (raz dziennie, pracuje do wieczora), zacięty — naprawia; od razu robi,
 * co jest do zrobienia. → { ok, id, action: "wind" | "fix", events } albo { ok: false, reason: "brak-robota" |
 * "juz-pracuje" }.
 */
export function tapRobot(state, id) {
  const laundry = laundryOf(state);
  const now = robotState(state, id);
  if (now === "brak") return { ok: false, reason: "brak-robota" };
  if (now === "pracuje") return { ok: false, reason: "juz-pracuje" };
  if (!isObject(laundry.robots)) laundry.robots = {};
  if (now === "spi") laundry.robots[id] = { ...(laundry.robots[id] || {}), wound: state.day, jam: 0 };
  else laundry.robots[id].jam = 2;
  return { ok: true, id, action: now === "spi" ? "wind" : "fix", events: robotsWork(state) };
}

/**
 * Czy robot `id` może teraz pracować: nakręcony i niezacięty. Przy pierwszej pracy dnia (`jam` 0) rzut z ziarnem
 * `farma:<ziarno>:<dzień>:robot:<id>` — z szansą ROBOT_JAM robot się zacina (`jam` 1, wydarzenie „jam”), inaczej
 * pracuje do wieczora bez zacięcia (`jam` 2).
 */
function robotReady(state, id, events) {
  if (robotState(state, id) !== "pracuje") return false;
  const robot = state.pralnia.robots[id];
  if (robot.jam === 2) return true;
  const jammed = createRng(`farma:${state.seed}:${state.day}:robot:${id}`).chance(ROBOT_JAM);
  robot.jam = jammed ? 1 : 2;
  if (jammed) events.push({ type: "jam", robot: id });
  return !jammed;
}

/** Gdzie Trybik powiesi mokre pranie: wolna suszarka, a bez niej sznurek (w deszcz — nie; czeka na suszarkę). */
function robotDryPlace(state) {
  const machines = state.pralnia.machines;
  if ((machines.suszarka || []).some((slot) => !slot) && dryerSpots(state)) return "suszarka";
  if (lineSeconds(state.weather?.today) !== null && (machines.sznurek || []).some((slot) => !slot)) return "sznurek";
  return null;
}

/**
 * Praca nakręconych robotów (wołane w `laundryTick` i po stuknięciu robota): Trybik przenosi mokre pranie z pralek do
 * suszarki albo na sznurek, Zębatka prasuje suche kosze z życzeniem prasowania (bez minigry), Śrubka sortuje kosze na
 * ladzie (bez błędu) i wkłada posortowane do wolnych pralek (zapach — jak u Sówki, gdy ma kwiat). Zapach, cerowanie,
 * skarpetka i wydanie zostają dla Sówki. → zdarzenia [{ type: "robot", robot, id, action } | { type: "jam", robot }].
 */
export function robotsWork(state) {
  if (!isObject(state.pralnia) || !laundryOpen(state)) return [];
  const laundry = state.pralnia;
  const events = [];
  const machines = laundry.machines || {};
  // Trybik — mokre pranie w pralkach.
  const wet = (machines.pralka || [])
    .map((slot) => (slot ? basketById(state, slot.basket) : null))
    .filter((basket) => basket?.stage === "mokre");
  if (wet.length && robotDryPlace(state) && robotReady(state, "trybik", events))
    for (const basket of wet) {
      const where = robotDryPlace(state);
      if (!where || !hangBasket(state, basket.id, where).ok) break;
      events.push({ type: "robot", robot: "trybik", id: basket.id, action: where });
    }
  // Trybik — w deszcz i śnieg zdejmuje mokre pranie ze sznurka do wolnej suszarki.
  const rained = lineDries(state) ? [] : (machines.sznurek || []).filter(Boolean).map((slot) => slot.basket);
  if (rained.length && dryerFree(state) && robotReady(state, "trybik", events))
    for (const id of rained) {
      if (!dryerFree(state) || !hangBasket(state, id, "suszarka").ok) break;
      events.push({ type: "robot", robot: "trybik", id, action: "zdjal" });
    }
  // Zębatka — prasowanie suchych koszy.
  const creased = laundry.baskets.filter(
    (basket) => ["suche", "gotowe"].includes(basket.stage) && basket.wants?.iron && !basket.done?.iron,
  );
  if (creased.length && robotReady(state, "zebatka", events))
    for (const basket of creased)
      if (ironBasket(state, basket.id).ok)
        events.push({ type: "robot", robot: "zebatka", id: basket.id, action: "iron" });
  // Śrubka — sortowanie i pralki.
  const freeWasher = () => (laundry.machines.pralka || []).some((slot) => !slot);
  const waiting = laundry.baskets.filter((basket) => basket.stage === "lada");
  const work = waiting.some((basket) => basket.sorted === null) || (waiting.length && freeWasher());
  if (work && robotReady(state, "srubka", events))
    for (const basket of waiting) {
      if (basket.sorted === null && sortBasket(state, basket.id, 0).ok)
        events.push({ type: "robot", robot: "srubka", id: basket.id, action: "sort" });
      if (freeWasher() && washBasket(state, basket.id).ok)
        events.push({ type: "robot", robot: "srubka", id: basket.id, action: "wash" });
    }
  return events;
}

// ---------- Wydanie i zapłata ----------

/** Gwiazdki kosza (1–3): ★ zawsze, ★ za sortowanie bez błędu (tęczowa pralka — zawsze), ★ za wszystkie życzenia. */
export function basketStars(basket) {
  const sortStar = basket.sorted === 0 || (basket.sorted !== null && basket.rainbow === true);
  const wishStar = wishesOf(basket).every((wish) => basket.done?.[wish]);
  return 1 + (sortStar ? 1 : 0) + (wishStar ? 1 : 0);
}

/** Czy kosz wydany dziś zdąży na termin. */
export const onTime = (state, basket) => state.day <= basket.due;

/**
 * Zapłata za kosz wydany dziś: (25 + 10 × rzeczy) × (1 + 0,05 × Ranga) × gwiazdki × (1 + 0,25 × spełnione życzenia),
 * napiwek +20% za ★★★ na czas, po terminie × 0,8, Wielkie pranie × 2; pełne piątki. → { pay, stars, onTime, tip, met }.
 */
export function basketPay(state, basket) {
  const stars = basketStars(basket);
  const met = wishesOf(basket).filter((wish) => basket.done?.[wish]).length;
  const inTime = onTime(state, basket);
  const tip = stars === 3 && inTime;
  let pay =
    (PAY.base + PAY.perItem * basket.items.length) *
    (1 + PAY.perRank * rank(state)) *
    PAY.stars[stars] *
    (1 + PAY.perWish * met);
  if (tip) pay *= PAY.tip;
  if (!inTime) pay *= PAY.late;
  if (basket.big) pay *= PAY.big;
  return { pay: Math.max(PAY.round, Math.round(pay / PAY.round) * PAY.round), stars, onTime: inTime, tip, met };
}

/**
 * Wydanie suchego kosza klientowi: Dziupaki od razu, płatki przyjaźni (na czas +1, ★★★ +2), pierwszy kosz ★★★ na czas
 * dnia — serduszko Rangi. → { ok, pay, stars, onTime, tip, met, friend, heart, rankUp } albo { ok: false, reason }.
 */
export function deliverBasket(state, id) {
  const laundry = laundryOf(state);
  const basket = basketById(state, id);
  if (!basket) return { ok: false, reason: "nieznany-kosz" };
  if (!["suche", "gotowe"].includes(basket.stage)) return { ok: false, reason: "nie-suche" };
  if (laundry.sock?.basket === id) return { ok: false, reason: "skarpetka" };
  const result = basketPay(state, basket);
  state.money += result.pay;
  state.stats.earned += result.pay;
  state.stats.washed = count(state.stats.washed) + 1;
  laundry.earned += result.pay;
  if (result.stars === 3) laundry.gold += 1;
  if (laundry.today.day !== state.day) laundry.today = { day: state.day, count: 0, heart: false };
  laundry.today.count += 1;
  laundry.best = Math.max(laundry.best, laundry.today.count);
  const petals = result.onTime ? (result.stars === 3 ? LAUNDRY_PETALS.gold : LAUNDRY_PETALS.onTime) : 0;
  const friend = petals ? befriend(state, basket.who, petals, "pranie") : null;
  const before = rank(state);
  const heart = result.stars === 3 && result.onTime && !laundry.today.heart;
  if (heart) {
    laundry.today.heart = true;
    state.town.hearts += LAUNDRY_HEARTS;
  }
  const after = rank(state);
  laundry.baskets = laundry.baskets.filter((entry) => entry.id !== id);
  return { ok: true, ...result, friend, heart, rankUp: after > before ? after : null };
}

// ---------- Zapis ----------

// Normalizacja: tylko prawdziwe `true`; miejsce maszyny — z koszem (czas `left` ≥ 0 albo null), inaczej puste.
const bool = (value) => value === true;
const slotOf = (value) =>
  isObject(value) && typeof value.basket === "string"
    ? { ...value, left: value.left === null ? null : Math.max(0, Number(value.left) || 0) }
    : null;

/**
 * Normalizacja zapisu pralni: zły kosz znika tylko bez osoby albo bez rzeczy (reszta — poprawka granic), identyfikatory
 * bez powtórzeń, maszyny z koszem, którego nie ma — puste (miejsca maszyn dopasowuje `syncLaundry` po poziomach).
 * Nieznane pola, osoby i rzeczy z nowszej wersji zostają.
 */
export function normalizeLaundry(input) {
  const raw = isObject(input) ? input : {};
  const base = emptyLaundry();
  const used = new Set();
  const idNumber = (id) => (/^k\d+$/.test(id) ? Number(id.slice(1)) : 0);
  const baskets = [];
  for (const entry of Array.isArray(raw.baskets) ? raw.baskets : []) {
    if (!isObject(entry) || typeof entry.who !== "string" || !entry.who) continue;
    const items = (Array.isArray(entry.items) ? entry.items : []).filter((item) => typeof item === "string" && item);
    if (!items.length) continue;
    const wants = isObject(entry.wants) ? entry.wants : {};
    const done = isObject(entry.done) ? entry.done : {};
    const day = Math.max(1, count(entry.day) || 1);
    const stage = BASKET_STAGES.includes(entry.stage) ? entry.stage : "lada";
    const basket = {
      ...entry,
      id: typeof entry.id === "string" && entry.id && !used.has(entry.id) ? entry.id : null,
      who: entry.who,
      day,
      due: Math.max(day, count(entry.due)),
      items,
      wants: {
        ...wants,
        iron: bool(wants.iron),
        scent: typeof wants.scent === "string" && wants.scent ? wants.scent : null,
        mend: bool(wants.mend),
      },
      // Wynik sortowania — liczba błędów; bez niego kosz na ladzie czeka na sortowanie, a dalej liczy się bez błędów.
      sorted:
        Number.isFinite(entry.sorted) && entry.sorted >= 0 ? Math.floor(entry.sorted) : stage === "lada" ? null : 0,
      stage,
      done: { ...done, iron: bool(done.iron), scent: bool(done.scent), mend: bool(done.mend) },
      big: bool(entry.big),
      rainbow: bool(entry.rainbow),
    };
    if (basket.id) used.add(basket.id);
    baskets.push(basket);
  }
  let next = Math.max(1, count(raw.next), ...baskets.map((basket) => idNumber(basket.id || "") + 1));
  for (const basket of baskets) {
    if (basket.id) continue;
    while (used.has(`k${next}`)) next += 1;
    basket.id = `k${next}`;
    used.add(basket.id);
    next += 1;
  }
  const machinesIn = isObject(raw.machines) ? raw.machines : {};
  const machines = { ...machinesIn };
  for (const machine of MACHINES) {
    machines[machine] = (Array.isArray(machinesIn[machine]) ? machinesIn[machine] : base.machines[machine]).map(slotOf);
  }
  const today = isObject(raw.today) ? raw.today : {};
  return {
    ...raw,
    baskets,
    machines,
    next,
    gold: count(raw.gold),
    best: count(raw.best),
    earned: count(raw.earned),
    today: { ...today, day: count(today.day), count: count(today.count), heart: bool(today.heart) },
    // PR4: porwana skarpetka — tylko z koszem, który jest, i na całym kafelku.
    sock:
      isObject(raw.sock) &&
      baskets.some((basket) => basket.id === raw.sock.basket) &&
      Number.isInteger(raw.sock.x) &&
      Number.isInteger(raw.sock.y)
        ? { ...raw.sock }
        : null,
    // PR6: sowy-roboty — dzień nakręcenia i zacięcie (0 — jeszcze nie losowane, 1 — zacięty, 2 — pracuje bez
    // zacięcia); nieznane roboty z nowszej wersji zostają.
    robots: normalizeRobots(raw.robots),
    // Drugi sznurek z Sowiego Butiku (2026-12-15) — raz odebrany zostaje.
    secondLine: raw.secondLine === true,
  };
}

// ---------- Drugi sznurek z Sowiego Butiku ----------

/**
 * Odbiór Drugiego sznurka z dziennika `kupione` portfela (`ids` — kupione rzeczy; dziennik jest „na zawsze”, więc
 * odbiór można powtarzać): gdy jest na liście, a farma go jeszcze nie ma — zawiśnie na podwórku pralni. → czy dopisany.
 */
export function claimButikLine(state, ids) {
  if (!(ids || []).includes(SECOND_LINE)) return false;
  const laundry = laundryOf(state);
  if (laundry.secondLine === true) return false;
  laundry.secondLine = true;
  syncLaundry(state);
  return true;
}

// Sowy-roboty z zapisu: wpis znanej sowy poprawiony (nakręcenie ≥ 0, zacięcie 0–2), zły — usunięty; reszta zostaje.
function normalizeRobots(input) {
  const robots = isObject(input) ? { ...input } : {};
  for (const id of ROBOT_IDS) {
    const robot = robots[id];
    if (!isObject(robot)) delete robots[id];
    else robots[id] = { ...robot, wound: count(robot.wound), jam: [0, 1, 2].includes(robot.jam) ? robot.jam : 0 };
  }
  return robots;
}
