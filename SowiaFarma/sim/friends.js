// Sowia Farma — przyjaźnie z mieszkańcami Sowiogrodu (etap 3, Analiza 9, rozdz. 10; etap P1 — logika bez interfejsu).
// Czyste funkcje na stanie: płatki i kwiatki, rozmowa i prezent raz dziennie, reakcje na prezenty, urodziny, płatki
// za zamówienia z tablicy i festyn, progi nagród z identyfikatorami (nagrody „z zaległością”), listki do Sowiego
// Drzewka, kózki na ulicy (los z ziarnem dnia) i normalizacja pola zapisu `friends`.
//
// Zapis: `state.friends = { <id>: { petals, talk, gift, gifts, known, got } }` — `petals` 0–50 (nigdy nie maleją),
// `talk` / `gift` — dzień ostatniej rozmowy / ostatniego prezentu (raz dziennie), `gifts` — ile prezentów dostał(a),
// `known` — podarowane rzeczy (klucz bez jakości; księga pokazuje przy nich odkrytą reakcję), `got` — odebrane
// nagrody ("<id>:<próg>"). Osoby spoza katalogu (np. wędrowcy z nowszej wersji gry) zostają w zapisie bez zmian.
//
// Wszystkie płatki przechodzą przez jedną funkcję `befriend` — w etapie 4 tą samą drogą przyjdą płatki za kosze
// z praniem i dania (furtka, rozdz. 10.8).
import { createRng } from "../../shared/engine/rng.js";
import { SEASONS, SEASON_DAYS, YEAR_DAYS, calendarOf } from "../config.js";
import { DIALOGUES, FRIEND_LEVELS, WEATHER_LINES } from "../data/dialogues.js";
import {
  BIRTHDAY_MULTIPLIER,
  FRIENDS,
  FRIEND_IDS,
  GIFT_KINDS,
  GOATS_ON_STREET,
  GOAT_IDS,
  MAX_PETALS,
  PETALS,
  PETALS_PER_FLOWER,
  THRESHOLDS,
  UNIVERSAL,
} from "../data/friends.js";
import { MINE_ITEMS, SPECIALS } from "../data/items.js";
import { plantById } from "../data/plants.js";
import { GOAT_SPOTS, NPC_SPOTS, TOWN } from "../data/town.js";
import { countOf, takeFrom } from "./bag.js";
import { shopOpen } from "./economy.js";

const count = (value) => Math.max(0, Math.floor(Number(value) || 0));
const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const strings = (value) => [...new Set((Array.isArray(value) ? value : []).filter((item) => typeof item === "string"))];

const blank = () => ({ petals: 0, talk: 0, gift: 0, gifts: 0, known: [], got: [] });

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
  entry.petals = after;
  const flowersBefore = flowersFrom(before);
  const flowers = flowersFrom(after);
  return {
    id,
    why,
    added: after - before,
    before,
    after,
    flowers,
    newFlowers: flowers - flowersBefore,
    thresholds: THRESHOLDS.filter((need) => need > flowersBefore && need <= flowers),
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

/** Czy Sówka już zna osobę: sklepikarze — gdy ich sklep jest otwarty (Kuźnia — razem z kopalnią); kózki — od początku. */
export function friendMet(state, id) {
  const friend = FRIENDS[id];
  if (!friend) return false;
  return friend.shop ? shopOpen(state, friend.shop) : true;
}

// Ostatnio policzone kózki dnia (spotAt pyta o nie wiele razy przy szukaniu drogi Sówki po ulicy).
let goatsMemo = { key: "", goats: [] };

/** Kózki na ulicy w dniu `day`: dwie z pięciu (los z ziarnem dnia — ten sam na dwóch telefonach), solenizantka zawsze. */
export function streetGoats(state, day = state.day) {
  const key = `${state.seed}:${day}`;
  if (goatsMemo.key === key) return [...goatsMemo.goats];
  const rng = createRng(`farma:${state.seed}:${day}:kozki`);
  const order = rng.shuffle([...GOAT_IDS]);
  const birthday = GOAT_IDS.filter((id) => isBirthday(id, day));
  const goats = [...new Set([...birthday, ...order])].slice(0, Math.max(GOATS_ON_STREET, birthday.length));
  goatsMemo = { key, goats };
  return [...goats];
}

/**
 * Przyjaciele stojący dziś na ulicy (etap P2): sklepikarze otwartych sklepów na swoich miejscach obok drzwi
 * (data/town.js, NPC_SPOTS) i kózki dnia na miejscach GOAT_SPOTS. → [{ id, x, y, goat }] (Henio jest w wodzie — obiekt
 * `whale`, nie ma go na tej liście).
 */
export function streetPeople(state) {
  const people = [];
  for (const [id, [x, y]] of Object.entries(NPC_SPOTS))
    if (friendMet(state, id)) people.push({ id, x, y, goat: false });
  streetGoats(state).forEach((id, at) => {
    const [x, y] = GOAT_SPOTS[at % GOAT_SPOTS.length];
    people.push({ id, x, y, goat: true });
  });
  return people;
}

/**
 * Znaczki nad przyjaciółmi na ulicy (etap P3): w urodziny — balonik (cały dzień), inaczej — prezent, dopóki osoba nie
 * dostała dziś prezentu. Sklepikarze i kózki ze `streetPeople`, Henio — w wodzie (obiekt `whale`, `whale: true`).
 * → [{ id, x, y, mark: "balloon" | "gift", whale }] (x, y — kafelek postaci; przesunięcie nad głowę — render/town.js).
 */
export function streetMarks(state) {
  const people = streetPeople(state).map((person) => ({ ...person, whale: false }));
  const whale = TOWN.objects.find((object) => object.kind === "whale");
  if (whale && friendHere(state, "henio"))
    people.push({ id: "henio", x: whale.x, y: whale.y, goat: false, whale: true });
  const marks = [];
  for (const person of people) {
    const mark = isBirthday(person.id, state.day) ? "balloon" : giftedToday(state, person.id) ? null : "gift";
    if (mark) marks.push({ id: person.id, x: person.x, y: person.y, mark, whale: person.whale });
  }
  return marks;
}

/** Przyjaciel na kafelku ulicy (x, y) albo null. */
export const personAt = (state, x, y) => streetPeople(state).find((person) => person.x === x && person.y === y) || null;

/** Czy osoba jest dziś w Sowiogrodzie (można z nią porozmawiać i dać prezent). */
export function friendHere(state, id) {
  if (!friendMet(state, id)) return false;
  return FRIENDS[id].species === "kozka" ? streetGoats(state).includes(id) : true;
}

// ---------- Prezenty ----------

/** Klucz przedmiotu bez jakości („plon:salata:3” → „plon:salata”). */
export function baseKey(key) {
  const [kind, id] = String(key).split(":");
  return kind === "plon" ? `plon:${id}` : String(key);
}

const qualityOf = (key) => {
  const [kind, , level] = String(key).split(":");
  return kind === "plon" ? Math.max(1, Math.min(3, Number(level) || 1)) : 1;
};

/** Czy rzecz można dać w prezencie: rodzaj z GIFT_KINDS i rzecz istnieje w grze. */
export function giftable(key) {
  const [kind, id] = String(key).split(":");
  if (!GIFT_KINDS.includes(kind)) return false;
  if (kind === "plon" || kind === "sadzonka") return Boolean(plantById(id));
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

/** Dymek reakcji na prezent (niespodzianka ma własny). */
export function giftLine(id, reaction) {
  const friend = FRIENDS[id];
  if (!friend) return "";
  if (reaction === "secret") return friend.secretLine || friend.lines.loved;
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
  entry.gifts = count(entry.gifts) + 1;
  entry.known = strings([...(entry.known || []), baseKey(key)]);
  return {
    ok: true,
    reaction,
    line: giftLine(id, reaction),
    birthday,
    petals,
    ...befriend(state, id, petals, "prezent"),
  };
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
 * Nagrody do odebrania: każdy osiągnięty próg, którego nagrody nie ma jeszcze w `got` — także progi osiągnięte przed
 * dopisaniem nagrody w nowszej wersji gry („z zaległością”). → [{ id, who, threshold, reward }] (kolejność katalogu).
 */
export function rewardsDue(state) {
  const due = [];
  for (const who of FRIEND_IDS) {
    const flowers = flowersOf(state, who);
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

/** Listki do Sowiego Drzewka: 1 za każdy osiągnięty próg (2 / 4 / 6 / 8 / 10 kwiatków) u każdego przyjaciela. */
export const leavesOf = (state) =>
  FRIEND_IDS.reduce((sum, id) => sum + THRESHOLDS.filter((need) => flowersOf(state, id) >= need).length, 0);

/** Następny próg nagrody osoby (albo null przy pełnej przyjaźni). */
export const nextThreshold = (state, id) => THRESHOLDS.find((need) => flowersOf(state, id) < need) ?? null;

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

/** Podsumowanie przyjaźni do profilu (karta w Dziupli, Rekordy, Akademia — etap P6). */
export function friendsSummary(state) {
  const ids = FRIEND_IDS.filter((id) => petalsOf(state, id) > 0);
  return {
    friends: FRIEND_IDS.filter((id) => flowersOf(state, id) >= THRESHOLDS[THRESHOLDS.length - 1]).length,
    known: ids.length,
    leaves: leavesOf(state),
    petals: FRIEND_IDS.reduce((sum, id) => sum + petalsOf(state, id), 0),
    gifts: FRIEND_IDS.reduce((sum, id) => sum + count(state.friends?.[id]?.gifts), 0),
  };
}

/**
 * Normalizacja pola zapisu `friends`: osoby z katalogu — liczby w granicach (płatki 0–50), listy napisów bez
 * powtórzeń, nagrody tylko tej osoby; osoby spoza katalogu i nieznane pola wpisów — bez zmian („nic nie ginie”).
 */
export function normalizeFriends(raw) {
  const input = isObject(raw) ? raw : {};
  const friends = {};
  for (const [id, value] of Object.entries(input)) {
    if (!FRIENDS[id]) {
      friends[id] = value;
      continue;
    }
    if (!isObject(value)) continue;
    friends[id] = {
      ...value,
      petals: Math.min(MAX_PETALS, count(value.petals)),
      talk: count(value.talk),
      gift: count(value.gift),
      gifts: count(value.gifts),
      known: strings(value.known),
      got: strings(value.got).filter((reward) => reward.startsWith(`${id}:`)),
    };
  }
  return friends;
}
