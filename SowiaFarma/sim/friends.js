// Sowia Farma — przyjaźnie z mieszkańcami Sowiogrodu (etap 3, Analiza 9, rozdz. 10; etap P1 — logika bez interfejsu).
// Czyste funkcje na stanie: płatki i kwiatki, rozmowa i prezent raz dziennie, reakcje na prezenty, urodziny, płatki
// za zamówienia z tablicy i festyn, progi nagród z identyfikatorami (nagrody „z zaległością”), listki do Sowiego
// Drzewka, kózki na ulicy (los z ziarnem dnia) i normalizacja pola zapisu `friends`. Od P5a — także wędrowni goście
// (data/visitors.js; kalendarz wizyt — sim/visitors.js): ta sama przyjaźń, ale tylko gdy gość jest w mieście, bez urodzin
// i bez spadku.
//
// Zapis: `state.friends = { <id>: { petals, talk, gift, gifts, known, got, lastGift, best } }` — `petals` 0–50
// (od P4c maleją bez prezentów — `friendsDecay`), `talk` / `gift` — dzień ostatniej rozmowy / ostatniego prezentu
// (raz dziennie), `gifts` — ile prezentów dostał(a), `known` — podarowane rzeczy (klucz bez jakości; księga pokazuje
// przy nich odkrytą reakcję), `got` — odebrane nagrody ("<id>:<próg>"), `lastGift` — dzień, od którego liczy się
// tydzień spokoju (ostatni prezent; przed pierwszym — dzień pierwszych płatków albo pierwszego wczytania wersji z P4c),
// `best` — najwięcej płatków kiedykolwiek (z niego listki, nagrody jednorazowe i osiągnięcia). Osoby spoza katalogu
// (np. wędrowcy z nowszej wersji gry) zostają w zapisie bez zmian.
//
// Wszystkie płatki przechodzą przez jedną funkcję `befriend` — w etapie 4 tą samą drogą przyjdą płatki za kosze
// z praniem i dania (furtka, rozdz. 10.8).
import { createRng } from "../../shared/engine/rng.js";
import { FESTIVAL_DAY, SEASONS, SEASON_DAYS, YEAR_DAYS, calendarOf, seasonOf } from "../config.js";
import { DIALOGUES, FRIEND_LEVELS, WEATHER_LINES } from "../data/dialogues.js";
import {
  BIRTHDAY_MULTIPLIER,
  DECAY,
  FRIENDS,
  FRIEND_IDS,
  GIFT_KINDS,
  GOATS_ON_STREET,
  GOAT_BELLS,
  GOAT_IDS,
  MAX_PETALS,
  PETALS,
  PETALS_PER_FLOWER,
  PEOPLE_IDS,
  REQUEST,
  REQUEST_VALUE,
  HELPER_GOAT,
  THRESHOLDS,
  UNIQUE_DECOR,
  UNIQUE_ITEMS,
  UNIQUE_PLANTS,
  UNIQUE_READY,
  UNIVERSAL,
  VISIT,
  VISIT_WEEKDAY,
} from "../data/friends.js";
import { DECOR, MINE_ITEMS, SPECIALS, hasQuality, isDish, itemInfo } from "../data/items.js";
import { ROCKS, ZONES, ZONE_LEVELS } from "../data/mine.js";
import { FARM } from "../data/maps.js";
import { PLANTS, inSeason, plantById, seedKey } from "../data/plants.js";
import { dishKey, recipeById } from "../data/recipes.js";
import { GOAT_SPOTS, NPC_SPOTS, TOWN, VISITOR_SPOT } from "../data/town.js";
import { harvest, isReady, wetNights } from "./actions.js";
import { currentCase } from "./cures.js";
import { coords, tilesOf } from "./areas.js";
import { countAnyQuality, countOf, deliver, takeAnyQuality, takeFrom } from "./bag.js";
import { mineOpen, orderablePlants, rank, refreshUnlocks, shopOpen } from "./economy.js";
import { TEA_MAX } from "./forge.js";
import { mineOf } from "./mine.js";
import { firstVisitOf, visitorOn } from "./visitors.js";
import { count, isObject, strings } from "./normalize.js";

// P6: tyle kwiatków (najlepsza przyjaźń) u każdego mieszkańca Sowiogrodu daje osiągnięcie „Przyjaciółka całego miasteczka”.
export const TOWN_FRIEND_FLOWERS = 6;

// Pusty wpis przyjaźni.
const blank = () => ({ petals: 0, talk: 0, gift: 0, gifts: 0, known: [], got: [], lastGift: 0, best: 0 });

/** Wpis przyjaźni osoby (tworzy pusty, gdy go nie ma). Tylko dla osób z katalogu. */
export function friendState(state, id) {
  if (!isObject(state.friends)) state.friends = {};
  if (!isObject(state.friends[id])) state.friends[id] = blank();
  return state.friends[id];
}

/** Płatki osoby (0 — jeszcze się nie znacie). */
export const petalsOf = (state, id) => count(state.friends?.[id]?.petals);
/** Pełne kwiatki z liczby płatków (0–10). */
export const flowersFrom = (petals) => Math.floor(Math.min(MAX_PETALS, count(petals)) / PETALS_PER_FLOWER);
/** Pełne kwiatki osoby (0–10). */
export const flowersOf = (state, id) => flowersFrom(petalsOf(state, id));
/** Najwięcej płatków osoby kiedykolwiek (spadek go nie zmniejsza; stare zapisy — co najmniej obecne płatki). */
export const bestPetalsOf = (state, id) =>
  Math.min(MAX_PETALS, Math.max(count(state.friends?.[id]?.best), petalsOf(state, id)));
/** Najwięcej pełnych kwiatków osoby kiedykolwiek — listki, nagrody jednorazowe, osiągnięcia (P4c). */
export const bestFlowersOf = (state, id) => flowersFrom(bestPetalsOf(state, id));
/** Osoba po nazwie skróconej („Flora”) — gospodarze festynów w data/npcs.js mają imiona, nie identyfikatory. */
export const friendByName = (name) => FRIEND_IDS.find((id) => FRIENDS[id].short === name) || null;

/**
 * Jedyna droga płatków: dodaje `petals` (ucięte do pełnej przyjaźni — 50). `why` — skąd („rozmowa”, „prezent”,
 * „zamowienie”, „festyn”; do testów i listów). → { id, why, added, before, after, flowers, newFlowers, thresholds }
 * albo null (osoba spoza katalogu). `thresholds` — progi nagród przekroczone teraz (każdy raz w całej grze).
 */
export function befriend(state, id, petals, why = "") {
  if (!FRIENDS[id]) return null;
  const entry = friendState(state, id);
  const before = Math.min(MAX_PETALS, count(entry.petals));
  const after = Math.min(MAX_PETALS, before + count(petals));
  const bestBefore = Math.min(MAX_PETALS, Math.max(count(entry.best), before));
  entry.petals = after;
  entry.best = Math.max(bestBefore, after);
  // Tydzień spokoju (P4c) liczy się od pierwszych płatków, gdy jeszcze nie było prezentu.
  if (!count(entry.lastGift)) entry.lastGift = count(state.day) || 1;
  const flowersBefore = flowersFrom(before);
  const flowers = flowersFrom(after);
  // Progi nagród — tylko nowe w całej grze (ponad najlepszą przyjaźń); po spadku odrobione kwiatki nie dają ich drugi raz.
  const bestFlowers = flowersFrom(bestBefore);
  return {
    id,
    why,
    added: after - before,
    before,
    after,
    flowers,
    newFlowers: flowers - flowersBefore,
    thresholds: THRESHOLDS.filter((need) => need > bestFlowers && need <= flowers),
  };
}

// ---------- Urodziny ----------

/** Czy dzień `day` to urodziny osoby `id`. */
export function isBirthday(id, day) {
  const birthday = FRIENDS[id]?.birthday;
  if (!birthday) return false;
  const calendar = calendarOf(day);
  return calendar.season === birthday.season && calendar.seasonDay === birthday.day;
}

/** Kto ma urodziny w dniu `day` (kolejność katalogu). */
export const birthdaysOn = (day) => FRIEND_IDS.filter((id) => isBirthday(id, day));

// ---------- Kto jest dziś w Sowiogrodzie ----------

/**
 * Czy Sówka już zna osobę: sklepikarze — gdy ich sklep jest otwarty (Kuźnia — razem z kopalnią); kózki — od początku;
 * wędrowni goście (P5a) — od pierwszego dnia pierwszej wizyty (albo gdy mają już płatki).
 */
export function friendMet(state, id) {
  const friend = FRIENDS[id];
  if (!friend) return false;
  if (friend.visitor)
    return bestPetalsOf(state, id) > 0 || (firstVisitOf(state.seed, id)?.from ?? Infinity) <= state.day;
  return friend.shop ? shopOpen(state, friend.shop) : true;
}

// Ostatnio policzone kózki dnia (spotAt pyta o nie wiele razy przy szukaniu drogi Sówki po ulicy).
let goatsMemo = { key: "", goats: [] };

/** Kózki na ulicy w dniu `day`: dwie z pięciu (los z ziarnem dnia — ten sam na dwóch telefonach), solenizantka zawsze. */
export function streetGoats(state, day = state.day) {
  // Kózki z odwiedzinami na farmie (P4b) są tego dnia na farmie, nie na ulicy.
  const away = day === state.day ? visitorIds(state) : [];
  const key = `${state.seed}:${day}:${away.join(",")}`;
  if (goatsMemo.key === key) return [...goatsMemo.goats];
  const rng = createRng(`farma:${state.seed}:${day}:kozki`);
  const order = rng.shuffle([...GOAT_IDS]).filter((id) => !away.includes(id));
  const birthday = GOAT_IDS.filter((id) => isBirthday(id, day) && !away.includes(id));
  const goats = [...new Set([...birthday, ...order])].slice(0, Math.max(GOATS_ON_STREET, birthday.length));
  goatsMemo = { key, goats };
  return [...goats];
}

/**
 * Przyjaciele stojący dziś na ulicy (etap P2): sklepikarze otwartych sklepów na swoich miejscach obok drzwi
 * (data/town.js, NPC_SPOTS), kózki dnia na miejscach GOAT_SPOTS i wędrowny gość przy swoim wozie na Placu wędrowców
 * (P5a, VISITOR_SPOT). → [{ id, x, y, goat, visitor }] (Henio jest w wodzie — obiekt `whale`, nie ma go na tej liście).
 */
export function streetPeople(state) {
  const people = [];
  const away = visitorIds(state);
  for (const [id, [x, y]] of Object.entries(NPC_SPOTS))
    if (friendMet(state, id) && !away.includes(id)) people.push({ id, x, y, goat: false });
  streetGoats(state).forEach((id, at) => {
    const [x, y] = GOAT_SPOTS[at % GOAT_SPOTS.length];
    people.push({ id, x, y, goat: true });
  });
  const guest = visitorOn(state);
  if (guest) people.push({ id: guest, x: VISITOR_SPOT[0], y: VISITOR_SPOT[1], goat: false, visitor: true });
  return people;
}

/**
 * Znaczki nad przyjaciółmi na ulicy (etap P3): w urodziny — balonik (cały dzień), inaczej — prezent, dopóki osoba nie
 * dostała dziś prezentu. Sklepikarze i kózki ze `streetPeople`, Henio — w wodzie (obiekt `whale`, `whale: true`).
 * → [{ id, x, y, mark: "medicine" | "balloon" | "gift" | "plaster", whale }]
 * (x, y — kafelek postaci; przesunięcie nad głowę — render/town.js).
 */
export function streetMarks(state) {
  const people = streetPeople(state).map((person) => ({ ...person, whale: false }));
  const whale = TOWN.objects.find((object) => object.kind === "whale");
  if (whale && friendHere(state, "henio"))
    people.push({ id: "henio", x: whale.x, y: whale.y, goat: false, whale: true });
  return marksOf(state, people);
}

/** Znaczki nad gośćmi na farmie (P4b) — jak na ulicy: balonik w urodziny, prezent, dopóki dziś go nie było. */
export const farmMarks = (state) => marksOf(state, farmVisitors(state));

// Znaczki nad osobami na ulicy: lekarstwo — gdy jest gotowe dla pacjenta Przychodni „Anty-Bul” (2026-12-23), balonik
// w urodziny, prezent — gdy dziś jeszcze nic nie dostała, a potem plasterek — gdy osoba choruje.
function marksOf(state, people) {
  const marks = [];
  const patient = currentCase(state);
  for (const person of people) {
    const ill = patient?.who === person.id ? patient : null;
    const mark =
      ill?.stage === "lek"
        ? "medicine"
        : isBirthday(person.id, state.day)
          ? "balloon"
          : !giftedToday(state, person.id)
            ? "gift"
            : ill
              ? "plaster"
              : null;
    if (mark) marks.push({ id: person.id, x: person.x, y: person.y, mark, whale: Boolean(person.whale) });
  }
  return marks;
}

/** Przyjaciel na kafelku ulicy (x, y) albo null. */
export const personAt = (state, x, y) => streetPeople(state).find((person) => person.x === x && person.y === y) || null;

/**
 * Czy z osobą można dziś porozmawiać i dać jej prezent: jest w Sowiogrodzie (sklepikarze otwartych sklepów, Henio,
 * kózki dnia, gość na Placu wędrowców — P5a) albo odwiedza dziś farmę (P4b).
 */
export function friendHere(state, id) {
  if (FRIENDS[id]?.visitor) return visitorOn(state) === id;
  if (!friendMet(state, id)) return false;
  if (visitorIds(state).includes(id)) return true;
  return FRIENDS[id].species === "kozka" ? streetGoats(state).includes(id) : true;
}

// ---------- Prezenty ----------

/** Klucz przedmiotu bez jakości („plon:salata:3” → „plon:salata”, „danie:barszcz:2” → „danie:barszcz”). */
export function baseKey(key) {
  const [kind, id] = String(key).split(":");
  return hasQuality(key) ? `${kind}:${id}` : String(key);
}

// Jakość rzeczy z klucza (1–3; bez jakości — 1).
const qualityOf = (key) => {
  const [, , level] = String(key).split(":");
  return hasQuality(key) ? Math.max(1, Math.min(3, Number(level) || 1)) : 1;
};

/** Czy rzecz można dać w prezencie: rodzaj z GIFT_KINDS i rzecz istnieje w grze. */
export function giftable(key) {
  const [kind, id] = String(key).split(":");
  if (!GIFT_KINDS.includes(kind)) return false;
  if (kind === "plon" || kind === "sadzonka") return Boolean(plantById(id));
  // Etap 4 (KU1): danie z kuchni — przepis z katalogu (data/recipes.js).
  if (kind === "danie") return Boolean(recipeById(id));
  if (SPECIALS[kind]) return !id;
  return Boolean(MINE_ITEMS[String(key)]);
}

/** Czy wybieracz z listy osoby pasuje do rzeczy (data/friends.js — opis wybieraczy). */
export function matches(selector, key) {
  const base = baseKey(key);
  const [kind, id] = base.split(":");
  if (selector.endsWith(":*")) return kind === selector.slice(0, -2);
  if (selector.startsWith("kategoria:")) return kind === "plon" && plantById(id)?.category === selector.slice(10);
  if (selector.startsWith("miejsce:")) return kind === "plon" && plantById(id)?.place === selector.slice(8);
  return selector === base;
}

// Czy rzecz pasuje do któregoś „wybieracza” z listy gustów.
const anyMatch = (list, key) => (list || []).some((selector) => matches(selector, key));

/**
 * Reakcja osoby na rzecz: "secret" (niespodzianka — tylko w dokumentacji), "loved", "disliked", "liked", "neutral".
 * Kolejność: niespodzianka → ulubione → nielubiane → lubiane → wspólne dla wszystkich (trufla, gołębie piórko) → zwykła.
 */
export function reactionOf(id, key) {
  const friend = FRIENDS[id];
  if (!friend) return "neutral";
  if (anyMatch(friend.secret, key)) return "secret";
  if (anyMatch(friend.loved, key)) return "loved";
  if (anyMatch(friend.disliked, key)) return "disliked";
  if (anyMatch(friend.liked, key)) return "liked";
  if (anyMatch(UNIVERSAL.liked, key)) return "liked";
  if (anyMatch(UNIVERSAL.disliked, key)) return "disliked";
  return "neutral";
}

/** Płatki za prezent: reakcja (+3 / +2 / +1 / 0), jakość ★★ / ★★★ +1 (poza nielubianym), urodziny ×2. */
export function giftPetals(id, key, { birthday = false } = {}) {
  const reaction = reactionOf(id, key);
  const kind = reaction === "secret" ? "loved" : reaction;
  if (kind === "disliked") return PETALS.disliked;
  const petals = PETALS[kind] + (qualityOf(key) > 1 ? PETALS.quality : 0);
  return birthday ? petals * BIRTHDAY_MULTIPLIER : petals;
}

/** Dymek reakcji na prezent (niespodzianka ma własny — osobny dla każdej kozie rośliny `key`, Analiza 14, M3). */
export function giftLine(id, reaction, key = "") {
  const friend = FRIENDS[id];
  if (!friend) return "";
  if (reaction === "secret") return friend.secretLines?.[baseKey(key)] || friend.secretLine || friend.lines.loved;
  return friend.lines[reaction] || friend.lines.neutral;
}

/** Czy osoba dostała już dziś prezent / rozmawiała już dziś z Sówką. */
export const giftedToday = (state, id) => count(state.friends?.[id]?.gift) === state.day;
export const talkedToday = (state, id) => count(state.friends?.[id]?.talk) === state.day;

/**
 * Rozmowa (pierwsze stuknięcie osoby danego dnia daje +1 płatek). → { ok, first, ...befriend } albo
 * { ok: false, reason: "nieznany" | "nie-ma" }.
 */
export function talk(state, id) {
  if (!FRIENDS[id]) return { ok: false, reason: "nieznany" };
  if (!friendHere(state, id)) return { ok: false, reason: "nie-ma" };
  if (talkedToday(state, id))
    return { ok: true, first: false, added: 0, flowers: flowersOf(state, id), thresholds: [] };
  friendState(state, id).talk = state.day;
  return { ok: true, first: true, ...befriend(state, id, PETALS.talk, "rozmowa") };
}

/**
 * Prezent: jedna sztuka rzeczy `key` z plecaka dla osoby `id` (raz dziennie na osobę). Pierwszy prezent danej rzeczy
 * zapisuje ją w `known` (księga pokaże reakcję). → { ok, reaction, line, birthday, petals, ...befriend } albo
 * { ok: false, reason: "nieznany" | "nie-ma" | "juz-dzis" | "nie-na-prezent" | "brak" }.
 */
export function giveGift(state, id, key) {
  if (!FRIENDS[id]) return { ok: false, reason: "nieznany" };
  if (!friendHere(state, id)) return { ok: false, reason: "nie-ma" };
  if (giftedToday(state, id)) return { ok: false, reason: "juz-dzis" };
  if (!giftable(key)) return { ok: false, reason: "nie-na-prezent" };
  if (countOf(state.bag, key) < 1) return { ok: false, reason: "brak" };
  takeFrom(state.bag, key, 1);
  const birthday = isBirthday(id, state.day);
  const reaction = reactionOf(id, key);
  const petals = giftPetals(id, key, { birthday });
  const entry = friendState(state, id);
  entry.gift = state.day;
  entry.lastGift = state.day;
  entry.gifts = count(entry.gifts) + 1;
  entry.known = strings([...(entry.known || []), baseKey(key)]);
  return {
    ok: true,
    reaction,
    line: giftLine(id, reaction, key),
    birthday,
    petals,
    ...befriend(state, id, petals, "prezent"),
  };
}

// ---------- Spadek przyjaźni (etap P4c, rozdz. 10.2a) ----------

/** Ile dni minęło od dnia, od którego liczy się tydzień spokoju (0 — bez płatków albo bez daty). */
export function daysWithoutGift(state, id) {
  const entry = state.friends?.[id];
  const since = count(entry?.lastGift);
  if (!since || !petalsOf(state, id)) return 0;
  return Math.max(0, count(state.day) - since);
}

/** Czy osoba „tęskni za prezentem”: ma płatki i od `DECAY.warn` dni nie dostała prezentu (księga, rozmowa). */
export const missesGift = (state, id) =>
  Boolean(FRIENDS[id]) && !FRIENDS[id].visitor && daysWithoutGift(state, id) >= DECAY.warn;

/** Czy przyjaźń osoby już maleje (od 8. dnia bez prezentu — co rano 1 płatek mniej). */
export const fading = (state, id) =>
  Boolean(FRIENDS[id]) && !FRIENDS[id].visitor && daysWithoutGift(state, id) > DECAY.calm;

/**
 * Rano (sim/day.js, przed listami): każdy przyjaciel z płatkami, który od ponad `DECAY.calm` dni nie dostał
 * prezentu, traci `DECAY.petals` płatek (najniżej 0). `best`, listy i nagrody zostają. Wpis bez daty (zapis sprzed
 * P4c) dostaje dzisiejszy dzień i nic nie traci. → zdarzenie { type: "friendDecay", who: [id…], petals } albo null.
 */
export function friendsDecay(state) {
  const who = [];
  for (const id of FRIEND_IDS) {
    const entry = state.friends?.[id];
    if (!isObject(entry) || !count(entry.petals)) continue;
    entry.best = Math.min(MAX_PETALS, Math.max(count(entry.best), count(entry.petals)));
    if (!count(entry.lastGift)) {
      entry.lastGift = count(state.day) || 1;
      continue;
    }
    if (count(state.day) - count(entry.lastGift) <= DECAY.calm) continue;
    entry.petals = Math.max(0, count(entry.petals) - DECAY.petals);
    who.push(id);
  }
  return who.length ? { type: "friendDecay", who, petals: DECAY.petals } : null;
}

/** Płatki za zamówienie z tablicy od tej osoby (sim/economy.js, `deliverOrder`). */
export const orderPetals = (state, who) => befriend(state, who, PETALS.order, "zamowienie");

/** Płatki dla gospodarza festynu za oddane plony (sim/economy.js, `joinFestival`). */
export function festivalPetals(state, hostName) {
  const id = friendByName(hostName);
  return id ? befriend(state, id, PETALS.festival, "festyn") : null;
}

// ---------- Nagrody i listki ----------

/** Identyfikator nagrody za próg. */
export const rewardId = (id, threshold) => `${id}:${threshold}`;

/**
 * Nagrody do odebrania: każdy osiągnięty próg (najlepszej przyjaźni — `best`, P4c), którego nagrody nie ma jeszcze
 * w `got` — także progi osiągnięte przed dopisaniem nagrody w nowszej wersji gry („z zaległością”).
 * → [{ id, who, threshold, reward }] (kolejność katalogu).
 */
export function rewardsDue(state) {
  const due = [];
  for (const who of PEOPLE_IDS) {
    const flowers = bestFlowersOf(state, who);
    const got = state.friends?.[who]?.got || [];
    for (const threshold of THRESHOLDS) {
      const reward = FRIENDS[who].rewards?.[threshold];
      const id = rewardId(who, threshold);
      if (reward && flowers >= threshold && !got.includes(id)) due.push({ id, who, threshold, reward });
    }
  }
  return due;
}

/** Zaznacza nagrodę jako odebraną (raz). → true, gdy to pierwszy raz. */
export function claimReward(state, id) {
  const [who, threshold] = String(id).split(":");
  if (!FRIENDS[who] || !THRESHOLDS.includes(Number(threshold))) return false;
  const entry = friendState(state, who);
  if (entry.got.includes(id)) return false;
  entry.got = [...entry.got, id];
  return true;
}

/** Czy nagroda za próg jest już odebrana (list przyszedł rano). */
export const hasReward = (state, who, threshold) =>
  (state.friends?.[who]?.got || []).includes(rewardId(who, threshold));

// ---------- Nagrody 2 / 4 / 6 (etap P4a): listy, zniżki, prośby ----------

/**
 * Nagrody, które przychodzą listem od P4a (od P4b także odwiedziny za 8 kwiatków; od P5c-1 nagrody gości: zniżka na
 * kramie, odłożona ozdoba i częstsze wizyty).
 */
export const LETTER_KINDS = Object.freeze([
  "list",
  "znizka",
  "prosby",
  "odwiedziny",
  "znizka-kram",
  "odklada",
  "czesciej",
]);

/**
 * Czy nagroda przychodzi listem: rodzaje z `LETTER_KINDS` i wyjątkowe nagrody za 10 kwiatków już dopisane do gry
 * (`UNIQUE_READY`, P4b-2) — pozostałe wyjątkowe czekają w `rewardsDue` „z zaległością”.
 */
export const byLetter = (reward) =>
  LETTER_KINDS.includes(reward?.kind) || (reward?.kind === "wyjatkowa" && UNIQUE_READY.includes(reward.unique));

/** Rzeczy z listu: do Skrzyni górniczej (`chest: "gornicza"`) albo do plecaka (pełny — do skrzyni w domu). → gdzie. */
function letterItems(state, reward) {
  let where = "plecak";
  for (const [key, amount] of Object.entries(reward.items || {})) {
    if (reward.chest === "gornicza") {
      const stash = mineOf(state).stash;
      stash[key] = Math.min(TEA_MAX, (stash[key] || 0) + amount);
      where = "gornicza";
    } else if (deliver(state, key, amount) === "skrzynia") where = "skrzynia";
  }
  return where;
}

/**
 * Rano (sim/day.js): listy od przyjaciół za osiągnięte progi 2 / 4 / 6 / 8 kwiatków i za 10 kwiatków (wyjątkowe
 * nagrody z `UNIQUE_READY`, P4b-2) — każdy raz w całej grze (`got`), w kolejności katalogu. → zdarzenia
 * { type: "friendLetter", id, who, threshold, kind, unique?, items?, where? } do Poranka.
 */
export function friendLetters(state) {
  const events = [];
  for (const due of rewardsDue(state)) {
    if (!byLetter(due.reward) || !claimReward(state, due.id)) continue;
    const event = { type: "friendLetter", id: due.id, who: due.who, threshold: due.threshold, kind: due.reward.kind };
    if (due.reward.kind === "list") {
      event.items = { ...due.reward.items };
      event.where = letterItems(state, due.reward);
    }
    // P5c-1: gość odkłada dla Sówki ozdobę ze swojego kramu (pierwszą, której nie ma); gdy ma już wszystkie —
    // w kopercie prezent jak za 2 kwiatki.
    if (due.reward.kind === "odklada") {
      const decor = Object.keys(DECOR).find(
        (key) =>
          DECOR[key].source === "wedrowiec" && DECOR[key].visitor === due.who && !state.decor.owned.includes(key),
      );
      if (decor) {
        giveUniqueDecor(state, decor);
        event.decor = decor;
      } else {
        const items = FRIENDS[due.who].rewards?.[2]?.items || {};
        event.items = { ...items };
        event.where = letterItems(state, { items });
      }
    }
    if (due.reward.kind === "wyjatkowa") {
      event.unique = due.reward.unique;
      // Rzecz z nagrody (Kowadełko) — do Skrzyni górniczej, jak herbatki Bogny.
      const items = UNIQUE_ITEMS[due.reward.unique];
      if (items) {
        const stash = mineOf(state).stash;
        for (const [key, amount] of Object.entries(items)) stash[key] = (stash[key] || 0) + amount;
        event.items = { ...items };
        event.where = "gornicza";
      }
      // Rośliny z nagrody (P4b-2c) — nasiona albo sadzonka do plecaka (pełny — do skrzyni w domu).
      const plants = UNIQUE_PLANTS[due.reward.unique];
      if (plants) {
        event.items = { ...plants };
        event.where = letterItems(state, { items: plants });
      }
      // Ozdoba z nagrody (P4b-2b) — do posiadanych; złota konewka od razu stoi przy studni, gdy miejsce jest puste.
      const decor = UNIQUE_DECOR[due.reward.unique];
      if (decor) {
        giveUniqueDecor(state, decor);
        event.decor = decor;
      }
    }
    events.push(event);
  }
  return events;
}

/**
 * Czy nagroda „na co dzień” za próg (4 — zniżka, 6 — prośby; od P4b 8 — odwiedziny) działa: odebrana listem i osoba
 * ma teraz co najmniej tyle kwiatków (po spadku czeka, aż przyjaźń znów urośnie — P4c).
 */
export const perkActive = (state, who, threshold) =>
  hasReward(state, who, threshold) && flowersOf(state, who) >= threshold;

/** Czy nagroda „na co dzień” za próg czeka po spadku przyjaźni (odebrana, ale kwiatków teraz za mało). */
export const perkPaused = (state, who, threshold) =>
  hasReward(state, who, threshold) && flowersOf(state, who) < threshold;

/**
 * Zniżka za 4 kwiatki spełniająca warunek, już odebrana listem. → { who, percent, active } albo null; `active` —
 * działa teraz (inaczej czeka, aż przyjaźń znów urośnie do 4 kwiatków).
 */
function perkOf(state, test) {
  for (const who of FRIEND_IDS) {
    const reward = FRIENDS[who].rewards?.[4];
    if (reward?.kind === "znizka" && test(reward) && hasReward(state, who, 4))
      return { who, percent: reward.percent, active: perkActive(state, who, 4) };
  }
  return null;
}
// Wybór nagród-zniżek: w sklepie, przy sprzedaży w miejscu; tylko działające.
const shopTest = (shopId) => (reward) => !reward.sells && reward.shop === shopId;
const sellTest = (place) => (reward) => Boolean(reward.sells) && reward.shop === place;
const activeOnly = (found) => (found?.active ? { who: found.who, percent: found.percent } : null);

/** Zniżka w sklepie przyjaciela (10% za Dziupaki — plony i ruda w koszcie bez zmian). → { who, percent } albo null. */
export const shopDiscount = (state, shopId) => activeOnly(perkOf(state, shopTest(shopId)));

/**
 * Lepsza cena za plony u przyjaciela (Henio w porcie: +5%; w dzień mewy od Henia — P4b — `VISIT.gull`%, także bez
 * nagrody za 4 kwiatki). → { who, percent, gull? } albo null.
 */
export function sellBonus(state, place) {
  const bonus = activeOnly(perkOf(state, sellTest(place)));
  if (place === "targ" && visitsOn(state).includes("henio"))
    return { who: "henio", percent: Math.max(bonus?.percent || 0, VISIT.gull), gull: true };
  return bonus;
}

/** Zniżka albo lepsza cena, która czeka po spadku przyjaźni (notka w sklepie). → { who, percent, need: 4 } albo null. */
export function perkWaiting(state, shopId, { sells = false } = {}) {
  const found = perkOf(state, sells ? sellTest(shopId) : shopTest(shopId));
  return found && !found.active ? { who: found.who, percent: found.percent, need: 4 } : null;
}

/** Cena po zniżce: pełne Dziupaki (zaokrąglenie), co najmniej 1; bez zniżki — bez zmian. */
export const discounted = (price, discount) =>
  discount && price > 0 ? Math.max(1, Math.round((price * (100 - discount.percent)) / 100)) : price;

/**
 * Rudy i kryształy w zasięgu Sówki: ze stref kopalni do rekordu głębokości (strefa co 10 poziomów), które rozbije jej
 * kilof. Przed pierwszą wyprawą (rekord 0) albo przed otwarciem kopalni — nic. → klucze (posortowane).
 */
export function mineReach(state) {
  const mine = state.adventure?.mine;
  if (!mineOpen(state) || !(mine?.best > 0)) return [];
  const zones = ZONES.slice(0, Math.min(ZONES.length, Math.floor(mine.best / ZONE_LEVELS) + 1));
  const keys = new Set();
  for (const zone of zones) {
    for (const rock of Object.keys(zone.rocks)) {
      const info = ROCKS[rock];
      if (info?.drop && REQUEST_VALUE[info.drop] && (info.pick || 0) <= (mine.pick || 0)) keys.add(info.drop);
    }
  }
  return [...keys].sort();
}

/**
 * Ulubione dania osoby, które Sówka umie ugotować (KU5): przepis znany, wypiek — tylko z piekarnikiem.
 * → klucze `danie:<przepis>`.
 */
export function requestDishes(state, who) {
  const known = state.kitchen?.recipes || [];
  return known
    .map(recipeById)
    .filter((entry) => entry && (!entry.oven || (state.levels?.piekarnik || 0) > 0))
    .map((entry) => dishKey(entry.id))
    .filter((key) => reactionOf(who, key) === "loved");
}

/**
 * O co osoba może teraz poprosić: rzeczy z jej ulubionych i lubianych (nigdy niespodzianka ani nielubiane), które
 * da się zdobyć — plony z tablicy zamówień (pole i ogród tej pory roku, szklarnia po naprawie), rudy / kryształy
 * w zasięgu, a od etapu 4 (KU5) — ulubione danie, gdy Sówka zna przepis (inne dania tylko „lubiane” — bez próśb).
 * → klucze (posortowane).
 */
export function requestOptions(state, who) {
  if (!FRIENDS[who]) return [];
  const pool = [...orderablePlants(state).map((entry) => `plon:${entry.id}`), ...mineReach(state)];
  const items = pool.filter((key) => ["loved", "liked"].includes(reactionOf(who, key)));
  return [...items, ...requestDishes(state, who)].sort();
}

/**
 * Wartość jednej sztuki do nagrody za prośbę: plon — cena bazowa, ruda i kryształ — `REQUEST_VALUE`, danie (KU5) —
 * cena u Henia.
 */
export const requestValue = (key) =>
  REQUEST_VALUE[key] ?? (isDish(key) ? itemInfo(key).recipe?.price : plantById(String(key).split(":")[1])?.sell) ?? 0;

/**
 * Kto może poprosić: osoby po liście za 6 kwiatków, które mają teraz co najmniej 6 kwiatków (P4c) i dziś o co
 * (kolejność katalogu).
 */
export const requestFriends = (state) =>
  FRIEND_IDS.filter((who) => perkActive(state, who, 6) && requestOptions(state, who).length > 0);

/**
 * Nowa prośba z ziarnem: osoba, rzecz, 1–3 sztuki (danie — jedno), nagroda 2,5 × wartość (co najmniej 30, pełne
 * piątki).
 */
export function makeRequest(state, rng) {
  const people = requestFriends(state);
  if (!people.length) return null;
  const who = rng.pick(people);
  const item = rng.pick(requestOptions(state, who));
  const amount = isDish(item) ? 1 : rng.int(REQUEST.min, REQUEST.max);
  const reward = Math.max(REQUEST.minReward, Math.round((requestValue(item) * amount * REQUEST.multiplier) / 5) * 5);
  return {
    id: `p${state.day}`,
    who,
    item,
    count: amount,
    reward,
    hearts: REQUEST.hearts,
    petals: REQUEST.petals,
    day: state.day,
    until: state.day + REQUEST.days - 1,
  };
}

/**
 * Rano (sim/day.js, po listach): prośba po terminie znika, nowa przychodzi najwcześniej `REQUEST.every` dni po
 * poprzedniej (pierwsza — od razu), najwyżej jedna naraz (`state.town.request`, dzień ostatniej — `requestDay`).
 * → { added, expired } (prośby albo null).
 */
export function refreshRequest(state) {
  const town = state.town;
  let expired = null;
  if (town.request && !(town.request.until >= state.day)) {
    expired = town.request;
    town.request = null;
  }
  let added = null;
  if (!town.request && (!town.requestDay || state.day >= town.requestDay + REQUEST.every)) {
    added = makeRequest(state, createRng(`farma:${state.seed}:${state.day}:prosba`));
    if (added) {
      town.request = added;
      town.requestDay = state.day;
    }
  }
  return { added, expired };
}

// Ruda, kryształy i dania (KU5) liczą się też ze skrzyni w domu; plony — tylko z plecaka.
const alsoChest = (key) => !String(key).startsWith("plon:");

/**
 * Ile sztuk z prośby Sówka ma: plony — w plecaku (dowolna jakość), ruda, kryształy i dania — w plecaku i w skrzyni
 * w domu.
 */
export function requestHave(state, request = state.town.request) {
  if (!request) return 0;
  const bag = countAnyQuality(state.bag, request.item);
  return alsoChest(request.item) ? bag + countAnyQuality(state.chest || {}, request.item) : bag;
}

/**
 * Oddanie rzeczy z prośby (tablica ogłoszeń): Dziupaki, serduszko Rangi, płatki przyjaźni; ruda, kryształy i dania
 * najpierw z plecaka, resztę ze skrzyni w domu. → { ok, reward, hearts, friend, rankUp, unlocked } albo { ok: false, reason }.
 */
export function deliverRequest(state) {
  const request = state.town.request;
  if (!request) return { ok: false, reason: "brak-prosby" };
  if (requestHave(state, request) < request.count) return { ok: false, reason: "brak-rzeczy" };
  const before = rank(state);
  const fromBag = Math.min(request.count, countAnyQuality(state.bag, request.item));
  if (fromBag > 0) takeAnyQuality(state.bag, request.item, fromBag);
  if (request.count > fromBag) takeAnyQuality(state.chest, request.item, request.count - fromBag);
  state.money += request.reward;
  state.stats.earned += request.reward;
  state.stats.requests = count(state.stats.requests) + 1;
  state.town.hearts += request.hearts;
  state.town.request = null;
  const friend = befriend(state, request.who, request.petals, "prosba");
  const after = rank(state);
  return {
    ok: true,
    reward: request.reward,
    hearts: request.hearts,
    friend,
    rankUp: after > before ? after : null,
    unlocked: refreshUnlocks(state),
  };
}

// ---------- Odwiedziny na farmie (etap P4b, nagroda za 8 kwiatków) ----------

/** Czy dzień `day` jest dniem odwiedzin osoby `id` (jej „dzień tygodnia”, nie festyn). */
export function visitDay(id, day) {
  if (VISIT_WEEKDAY[id] === undefined || calendarOf(day).seasonDay === FESTIVAL_DAY) return false;
  return ((Math.floor(day) % 7) + 7) % 7 === VISIT_WEEKDAY[id];
}

/**
 * Kto odwiedza dziś farmę: nagroda za 8 kwiatków to `odwiedziny`, list już przyszedł i przyjaźń ma teraz co najmniej
 * 8 kwiatków (`perkActive` — po spadku odwiedziny czekają, P4c), a dziś jest dzień tej osoby (kolejność katalogu;
 * z Heniem — który tylko przysyła mewę).
 */
export const visitsOn = (state, day = state.day) =>
  FRIEND_IDS.filter(
    (id) => FRIENDS[id].rewards?.[8]?.kind === "odwiedziny" && visitDay(id, day) && perkActive(state, id, 8),
  );

/** Goście stojący dziś na farmie (bez Henia-mewy). → identyfikatory. */
export const visitorIds = (state) => visitsOn(state).filter((id) => FRIENDS[id].rewards[8].help !== "mewa");

/** Goście na farmie z kafelkami (`FARM.visitSpots`, kolejno). → [{ id, x, y, goat }] (jak `streetPeople`). */
export function farmVisitors(state) {
  return visitorIds(state)
    .slice(0, FARM.visitSpots.length)
    .map((id, at) => {
      const [x, y] = FARM.visitSpots[at];
      return { id, x, y, goat: FRIENDS[id].species === "kozka" };
    });
}

/** Gość na kafelku farmy (x, y) albo null. */
export const visitorAt = (state, x, y) =>
  farmVisitors(state).find((person) => person.x === x && person.y === y) || null;

/** Za ile dni najbliższe odwiedziny osoby (0 — dziś), licząc od `day` (pomija festyny; null — brak dnia odwiedzin). */
export function daysToVisit(id, day) {
  if (VISIT_WEEKDAY[id] === undefined) return null;
  for (let ahead = 0; ahead < 14; ahead += 1) if (visitDay(id, day + ahead)) return ahead;
  return null;
}

/** Podlewa rośliny miejsca `areaId` (grządki z roślinami albo doniczki z roślinami) jak konewka. → liczba kafelków. */
export function waterArea(state, areaId, limit = Infinity) {
  let watered = 0;
  for (const tile of tilesOf(state.areas[areaId])) {
    if (watered >= limit) break;
    if (!tile.plant || tile.obj || !["grzadka", "stol", "slot"].includes(tile.t)) continue;
    const nights = wetNights(state, areaId, tile);
    if ((tile.wet || 0) >= nights) continue;
    tile.wet = nights;
    watered += 1;
  }
  return watered;
}

/**
 * Nasiona od Klementyny (i na tacy Kozy Kamerdyner — sim/lodger.js, z własnym ziarnem `salt`): losowa odblokowana roślina
 * pola tej pory roku (bez premium i niespodzianek) albo null.
 */
export function visitSeeds(state, salt = "odwiedziny:nasiona") {
  const season = seasonOf(state.day);
  const options = PLANTS.filter(
    (entry) =>
      entry.place === "pole" &&
      !entry.from &&
      !entry.unlock?.premium &&
      inSeason(entry, season) &&
      (state.town?.unlocked || []).includes(entry.id),
  );
  if (!options.length) return null;
  return createRng(`farma:${state.seed}:${state.day}:${salt}`).pick(options);
}

/** Kózka skubie trawę: do `VISIT.grass` kafelków trawy pola staje się grządkami (od dołu, od lewej). → liczba. */
function nibbleGrass(state) {
  const area = state.areas.pole;
  const grass = tilesOf(area)
    .map((tile, index) => ({ tile, ...coords(area, index) }))
    .filter(({ tile }) => tile.t === "trawa" && !tile.obj)
    .sort((a, b) => b.y - a.y || a.x - b.x)
    .slice(0, VISIT.grass);
  for (const { tile } of grass) tile.t = "grzadka";
  return grass.length;
}

/** Pomoc jednej osoby (`help` z nagrody za 8). → zdarzenie { type: "visit", who, help, … }. */
function visitHelp(state, who) {
  const help = FRIENDS[who].rewards[8].help;
  const event = { type: "visit", who, help };
  if (help === "nasiona") {
    const entry = visitSeeds(state);
    if (entry) {
      event.items = { [seedKey(entry)]: VISIT.seeds };
      event.where = deliver(state, seedKey(entry), VISIT.seeds);
    }
  } else if (help === "herbatka") {
    event.items = { "mikstura:herbatka": VISIT.tea };
    event.where = letterItems(state, { items: event.items, chest: "gornicza" });
  } else if (help === "golebie") {
    event.count = state.pests.pigeons.length;
    state.pests.pigeons = [];
  } else if (help === "plot") {
    event.boars = Boolean(state.pests.boars);
    if (event.boars) state.pests.boars = null;
    else if (Number.isInteger(state.pests.boarIn)) state.pests.boarIn += VISIT.fence;
  } else if (help === "ogrod") event.count = waterArea(state, "ogrod");
  else if (help === "doniczki") event.count = waterArea(state, "dom");
  else if (help === "trawa") event.count = nibbleGrass(state);
  else if (help === "mewa") event.percent = VISIT.gull;
  return event;
}

/**
 * Rano (sim/day.js, po listach od przyjaciół — list za 8 kwiatków może przyjść tego samego ranka i gość, gdy to jego
 * dzień, przychodzi od razu): pomoc każdego dzisiejszego gościa. Po szkodnikach (Pola przegania gołębie, Bartek —
 * dziki). → zdarzenia { type: "visit", who, help, … }.
 */
export const farmVisits = (state) => visitsOn(state).map((who) => visitHelp(state, who));

// ---------- Wyjątkowe nagrody za 10 kwiatków (etap P4b-2) ----------

/** Kto daje wyjątkową nagrodę `unique` (np. "wozek" → "bartek") albo null. */
export const uniqueOwner = (unique) => PEOPLE_IDS.find((id) => FRIENDS[id].rewards?.[10]?.unique === unique) || null;

/** Czy wyjątkowa nagroda przyszła już listem (rzeczy i ozdoby zostają na zawsze — także po spadku przyjaźni). */
export const hasUnique = (state, unique) => {
  const who = uniqueOwner(unique);
  return Boolean(who) && hasReward(state, who, 10);
};

/** Czy pomoc z wyjątkowej nagrody działa: list przyszedł i przyjaciel ma teraz 10 kwiatków (po spadku — czeka, P4c). */
export const uniqueActive = (state, unique) => {
  const who = uniqueOwner(unique);
  return Boolean(who) && perkActive(state, who, 10);
};

/** Wyjątkowe nagrody, które już przyszły (do obiektów farmy z polem `reward` — wózek, kózka-pomocnica). */
export const ownedUniques = (state) => UNIQUE_READY.filter((unique) => hasUnique(state, unique));

/**
 * Kózka-pomocnica (nagroda Klementyny): rano zbiera dojrzałe plony z najwyżej `HELPER_GOAT.beds` grządek pola
 * (od dołu, od lewej — jak Sówka idąc od ścieżki) i odkłada je do skrzyni w domu (nie sprzedaje). Działa, póki
 * Klementyna ma 10 kwiatków. → zdarzenie { type: "helperGoat", beds, items } albo null (nic nie dojrzało albo czeka).
 */
export function helperGoat(state) {
  if (!uniqueActive(state, "kozka-pomocnica")) return null;
  const area = state.areas.pole;
  const ready = tilesOf(area)
    .map((tile, index) => ({ tile, index, ...coords(area, index) }))
    .filter(({ tile }) => isReady(tile))
    .sort((a, b) => b.y - a.y || a.x - b.x)
    .slice(0, HELPER_GOAT.beds);
  const items = {};
  let beds = 0;
  for (const { index } of ready) {
    const result = harvest(state, "pole", index, { into: "skrzynia" });
    if (!result.ok) continue;
    items[result.key] = (items[result.key] || 0) + result.count;
    beds += 1;
  }
  return beds ? { type: "helperGoat", beds, items } : null;
}

/** Czy wózek Bartka dziś rozwozi zamówienia (list przyszedł i Bartek ma 10 kwiatków). */
export const wagonActive = (state) => uniqueActive(state, "wozek");

/**
 * Ozdoba z nagrody za przyjaźń (P4b-2b; od P5c-1 też odłożona przez gościa): dopisuje `key` do posiadanych ozdób
 * i od razu ją stawia, gdy jej miejsce jest puste. Miejsca do spania (Hamak-chmurka) nie zmienia — Sówka wybiera je
 * przy łóżku.
 */
function giveUniqueDecor(state, key) {
  if (!state.decor.owned.includes(key)) state.decor.owned.push(key);
  const item = DECOR[key];
  if (item && item.slot !== "spanie" && !state.decor[item.slot]) state.decor[item.slot] = key;
}

/**
 * Ozdoby z wyjątkowych nagród, które już przyszły, a zginęły z posiadanych (np. zapis sprzed P4b-2b albo z innego
 * urządzenia) — przy wejściu do gry wracają (`state.js`). Bez skutków ubocznych poza dopisaniem do `owned`.
 */
export function restoreUniqueDecor(state) {
  for (const [unique, key] of Object.entries(UNIQUE_DECOR))
    if (hasUnique(state, unique) && !state.decor.owned.includes(key)) state.decor.owned.push(key);
}

/**
 * Dzwoneczki kózek, które już przyszły (P4b-2b) — w kolejności kózek z katalogu. → [{ id, who, color }]. Wiszą
 * w girlandzie pod okapem domu na farmie (render/ground.js) i zostają na zawsze (także po spadku przyjaźni).
 */
export const goatBells = (state) =>
  GOAT_IDS.map((who) => FRIENDS[who].rewards?.[10]?.unique)
    .filter((id) => GOAT_BELLS[id] && hasUnique(state, id))
    .map((id) => ({ id, who: uniqueOwner(id), color: GOAT_BELLS[id] }));

/**
 * Listki do Sowiego Drzewka: 1 za każdy osiągnięty próg (2 / 4 / 6 / 8 / 10 kwiatków) u każdego przyjaciela — z najlepszej
 * przyjaźni (`best`), więc spadek nie zabiera listków (P4c).
 */
export const leavesOf = (state) =>
  PEOPLE_IDS.reduce((sum, id) => sum + THRESHOLDS.filter((need) => bestFlowersOf(state, id) >= need).length, 0);

/** Następny próg z nową nagrodą (ponad najlepszą przyjaźń) albo null, gdy wszystkie już były. */
export const nextThreshold = (state, id) => THRESHOLDS.find((need) => bestFlowersOf(state, id) < need) ?? null;

/** Za ile dni urodziny osoby (0 — dziś), licząc od dnia `day`. */
export function daysToBirthday(id, day) {
  const birthday = FRIENDS[id]?.birthday;
  if (!birthday) return null;
  const target = SEASONS.indexOf(birthday.season) * SEASON_DAYS + birthday.day;
  const today = ((Math.max(1, Math.floor(day)) - 1) % YEAR_DAYS) + 1;
  return (target - today + YEAR_DAYS) % YEAR_DAYS;
}

/** Znane Sówce osoby z urodzinami w dniu `day` (Poranek, podpowiedź na ulicy — etap P3). */
export const birthdayFriends = (state, day = state.day) => birthdaysOn(day).filter((id) => friendMet(state, id));

/**
 * Najbliższe urodziny znanych osób, licząc od dnia `day` (0 — dziś): [{ id, days }] od najbliższych (przy remisie —
 * kolejność katalogu), najwyżej `limit` (kalendarz w chatce — etap P3).
 */
export function upcomingBirthdays(state, day = state.day, limit = 2) {
  return FRIEND_IDS.filter((id) => friendMet(state, id))
    .map((id, at) => ({ id, days: daysToBirthday(id, day), at }))
    .sort((a, b) => a.days - b.days || a.at - b.at)
    .slice(0, limit)
    .map(({ id, days }) => ({ id, days }));
}

/**
 * Odkryte gusta osoby do księgi „Przyjaciele” (etap P3) — tylko z rzeczy, które Sówka już jej podarowała (`known`):
 * `loved` — po jednym miejscu na każdą pozycję listy ulubionych (klucz odkrytej rzeczy albo null — „?”), a na końcu
 * odkryte niespodzianki; `liked` i `disliked` — odkryte rzeczy w kolejności odkrycia. → { loved, liked, disliked }.
 */
export function tastesOf(state, id) {
  const friend = FRIENDS[id];
  if (!friend) return { loved: [], liked: [], disliked: [] };
  const known = state.friends?.[id]?.known || [];
  const by = (reaction) => known.filter((key) => reactionOf(id, key) === reaction);
  const lovedKnown = by("loved");
  const loved = friend.loved.map((selector) => lovedKnown.find((key) => matches(selector, key)) ?? null);
  return { loved: [...loved, ...by("secret")], liked: by("liked"), disliked: by("disliked") };
}

/** Poziom przyjaźni do dymków: 0 (0–1 kwiatek), 1 (2–4), 2 (5–9), 3 (10 kwiatków). */
export const friendLevel = (state, id) =>
  FRIEND_LEVELS.reduce((level, need, at) => (flowersOf(state, id) >= need ? at : level), 0);

/**
 * Dymek dnia w rozmowie (etap P2): w urodziny — dymek urodzinowy; inaczej los z ziarnem dnia (ten sam przez cały dzień
 * i na dwóch telefonach): 30% — podpowiedź o ulubionych, 20% — pora roku, 15% — pogoda (gdy jest o czym mówić),
 * reszta — dymek zależny od przyjaźni. → { text, kind: "birthday" | "hint" | "season" | "weather" | "level" }.
 */
export function dialogueOf(state, id, day = state.day) {
  const lines = DIALOGUES[id];
  if (!lines) return { text: "", kind: "level" };
  if (isBirthday(id, day)) return { text: lines.birthday, kind: "birthday" };
  const rng = createRng(`farma:${state.seed}:${day}:${id}:dymek`);
  const roll = rng.next();
  const weather = WEATHER_LINES[state.weather?.today];
  if (roll < 0.3) return { text: hintOf(state, id, day), kind: "hint" };
  if (roll < 0.5) return { text: lines.seasons[calendarOf(day).season], kind: "season" };
  if (roll < 0.65 && weather) return { text: weather, kind: "weather" };
  return { text: rng.pick(lines.levels[friendLevel(state, id)]), kind: "level" };
}

/** Podpowiedź dnia (jedna z 2–3 osoby, los z ziarnem dnia — na dwóch telefonach ta sama). */
export function hintOf(state, id, day = state.day) {
  const hints = FRIENDS[id]?.hints || [];
  if (!hints.length) return "";
  return createRng(`farma:${state.seed}:${day}:${id}:podpowiedz`).pick(hints);
}

/**
 * Podsumowanie przyjaźni do profilu (karta w Dziupli, Rekordy, Akademia — etap P6): pełne przyjaźnie i poznani —
 * z najlepszej przyjaźni (`best`), więc spadek nie zabiera osiągnięć; płatki — obecne; `town` — mieszkańcy (bez gości)
 * z co najmniej {@link TOWN_FRIEND_FLOWERS} kwiatkami; `bells` — dzwoneczki kózek, które już przyszły.
 */
export function friendsSummary(state) {
  const ids = PEOPLE_IDS.filter((id) => bestPetalsOf(state, id) > 0);
  return {
    friends: PEOPLE_IDS.filter((id) => bestFlowersOf(state, id) >= THRESHOLDS[THRESHOLDS.length - 1]).length,
    known: ids.length,
    leaves: leavesOf(state),
    petals: PEOPLE_IDS.reduce((sum, id) => sum + petalsOf(state, id), 0),
    gifts: PEOPLE_IDS.reduce((sum, id) => sum + count(state.friends?.[id]?.gifts), 0),
    // P6: mieszkańcy Sowiogrodu (bez gości) z co najmniej 6 kwiatkami (najlepsza przyjaźń) — osiągnięcie
    // „Przyjaciółka całego miasteczka”.
    town: FRIEND_IDS.filter((id) => bestFlowersOf(state, id) >= TOWN_FRIEND_FLOWERS).length,
    // Dzwoneczki kózek (P4b-2b) — zawieszka w Sowiej Dziupli (P6).
    bells: goatBells(state).length,
  };
}

/**
 * Normalizacja pola zapisu `friends`: osoby z katalogu — liczby w granicach (płatki 0–50), listy napisów bez
 * powtórzeń, nagrody tylko tej osoby; osoby spoza katalogu i nieznane pola wpisów — bez zmian („nic nie ginie”).
 * P4c: `best` — co najmniej obecne płatki; `lastGift` — zapis sprzed P4c z płatkami dostaje dzień `day` (dzień
 * wczytania), więc nikt nie traci płatków od razu po aktualizacji.
 */
export function normalizeFriends(raw, day = 1) {
  const input = isObject(raw) ? raw : {};
  const friends = {};
  for (const [id, value] of Object.entries(input)) {
    if (!FRIENDS[id]) {
      friends[id] = value;
      continue;
    }
    if (!isObject(value)) continue;
    const petals = Math.min(MAX_PETALS, count(value.petals));
    friends[id] = {
      ...value,
      petals,
      talk: count(value.talk),
      gift: count(value.gift),
      gifts: count(value.gifts),
      known: strings(value.known),
      got: strings(value.got).filter((reward) => reward.startsWith(`${id}:`)),
      lastGift: count(value.lastGift) || (petals > 0 ? Math.max(1, count(day)) : 0),
      best: Math.min(MAX_PETALS, Math.max(count(value.best), petals)),
    };
  }
  return friends;
}
