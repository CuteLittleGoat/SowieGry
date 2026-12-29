// Sowi Pupil — stan zapisu (Analiza 17, rozdz. 8, 9 i 11.3): nowy gracz, przygarnięcie i zamiana zwierzątek, Guziki,
// Album, wczytanie (uszkodzone pola wracają do wartości domyślnych, nieznane zostają), łączenie zapisów z dwóch
// telefonów i podsumowanie do Rekordów. Zasada: żadna funkcja nie zabiera zwierzątka, etapu, więzi ani pamiątki.
import {
  ADULT,
  BUTTONS,
  CHARACTERS,
  GRANNY_NEEDS,
  NEED_IDS,
  ENERGY,
  POSTCARDS,
  POSTCARD_EVERY,
  SAVE_VERSION,
  SPECIES,
  SPECIES_IDS,
  STAGES,
  START_NEEDS,
  TRICK_TRIES,
  ailmentOf,
  clamp,
  dayKey,
  foodOf,
  trickOf,
} from "./config.js";
import { grow, markCaredDay } from "./dorastanie.js";
import { newGameDay } from "./opieka.js";
import { comeBack, passTime } from "./potrzeby.js";

const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const objectOr = (value) => (isObject(value) ? value : {});
const number = (value, fallback = 0) => (Number.isFinite(Number(value)) && value !== null ? Number(value) : fallback);
const count = (value) => Math.max(0, Math.floor(number(value)));
const texts = (value) => [...new Set((Array.isArray(value) ? value : []).filter((item) => typeof item === "string"))];
const union = (first, second) => [...new Set([...first, ...second])];
const maxCounts = (first, second) =>
  Object.fromEntries(
    union(Object.keys(first), Object.keys(second)).map((id) => [id, Math.max(count(first[id]), count(second[id]))]),
  );

export const NAME_LIMIT = 12;

// Imię: bez zbędnych odstępów, najwyżej 12 znaków; puste → pierwsza propozycja gatunku.
export function cleanName(name, species) {
  const text = [
    ...String(name ?? "")
      .replace(/\s+/g, " ")
      .trim(),
  ]
    .slice(0, NAME_LIMIT)
    .join("")
    .trim();
  return text || SPECIES[species]?.imiona[0] || "Pupil";
}

// Stan nowego gracza: trzy koszyki przed drzwiami, żadnego zwierzątka.
export function defaultState() {
  return {
    version: SAVE_VERSION,
    savedAt: 0,
    aktywny: "",
    zwierzaki: {},
    guziki: 0,
    kupione: [],
    pokoik: {},
    // Pamiątki (rozdz. 9): zdjęcia etapów, pocztówki, naklejki „Dzielny pacjent” i dorosłe wersje „gatunek:charakter”.
    album: { zdjecia: [], pocztowki: [], naklejki: [], dorosle: [] },
    ostatniaPocztowka: 0,
    rekordy: {},
    tutorial: { done: false },
  };
}

const pick = (list, random) => list[Math.min(list.length - 1, Math.floor(random() * list.length))].id;

/** Nowy domownik: Maluszek z losowym ulubionym smakiem i miejscem oraz jednym smakiem, przy którym robi minę. */
export function createPet({ gatunek, umaszczenie, imie }, now, random = Math.random) {
  const species = SPECIES[gatunek];
  if (!species) throw new Error(`Sowi Pupil: nieznany gatunek „${gatunek}”`);
  const smak = pick(species.karma, random);
  return {
    gatunek,
    umaszczenie: species.umaszczenia.some(({ id }) => id === umaszczenie) ? umaszczenie : species.umaszczenia[0].id,
    imie: cleanName(imie, gatunek),
    od: now,
    dni: 0,
    etap: 0,
    charakter: "",
    potrzeby: { ...START_NEEDS, at: now },
    balaganOd: now,
    wiez: 0,
    zadbany: "",
    dzienGry: dayKey(now),
    dniGry: 1,
    ulubione: {
      smak,
      nielubiany: pick(
        species.karma.filter(({ id }) => id !== smak),
        random,
      ),
      miejsce: pick(species.miejsca, random),
    },
    odkryte: [],
    znaneMiejsce: false,
    ostatniaKarma: "",
    smakolyki: 0,
    sztuczki: {},
    ubranko: "",
    dolegliwosc: null,
    odDolegliwosci: 0,
    chorowalo: 0,
    // `zadbane` — zadbane dni (zadanie dnia); pozostałe decydują o charakterze dorosłego.
    liczniki: { glaskanie: 0, zabawa: 0, smaki: 0, elegancja: 0, zadbane: 0 },
    // Kiedy pojechało na wakacje do Babci, bo w pokoiku jest inne zwierzątko (0 — mieszka w pokoiku).
    odstawiony: 0,
  };
}

/** Czy przed domem stoi koszyk: pierwszy od razu, drugi przy Podlotku, trzeci i następne — gdy wszystkie dorosną. */
export function basketWaiting(state) {
  const pets = Object.values(state.zwierzaki);
  if (!pets.length) return true;
  if (pets.length === 1) return pets[0].etap >= 2;
  if (pets.length === 2) return pets.some((pet) => pet.etap >= ADULT);
  return pets.every((pet) => pet.etap >= ADULT);
}

/** Przygarnięcie: nowe zwierzątko mieszka w pokoiku, dotychczasowe jedzie na wakacje. */
export function adopt(state, choice, now, random = Math.random) {
  if (!basketWaiting(state)) return { ok: false, reason: "bez-koszyka", state };
  let id = `z${Math.floor(now).toString(36)}`;
  while (state.zwierzaki[id]) id += "a";
  const pet = createPet(choice, now, random);
  const away = sendAway(state, now);
  return { ok: true, id, state: { ...away, aktywny: id, zwierzaki: { ...away.zwierzaki, [id]: pet } } };
}

// Aktywne zwierzątko jedzie na wakacje: czas policzony do teraz, a potem stoi.
function sendAway(state, now) {
  const pet = state.zwierzaki[state.aktywny];
  if (!pet) return state;
  const packed = { ...passTime(pet, now), odstawiony: now };
  return { ...state, zwierzaki: { ...state.zwierzaki, [state.aktywny]: packed } };
}

/** Zamiana zwierzątka w pokoiku (darmowa). Wracające jest najedzone i umyte — u Babci nikt nie chodzi głodny. */
export function switchPet(state, id, now) {
  const target = state.zwierzaki[id];
  if (!target || id === state.aktywny) return state;
  const away = sendAway(state, now);
  const needs = { ...target.potrzeby, at: now, energia: 100 };
  for (const need of NEED_IDS) needs[need] = Math.max(needs[need], GRANNY_NEEDS[need]);
  const back = { ...target, potrzeby: needs, balaganOd: now, odstawiony: 0 };
  return { ...away, aktywny: id, zwierzaki: { ...away.zwierzaki, [id]: back } };
}

export const activePet = (state) => state.zwierzaki[state.aktywny] || null;
const withPet = (state, pet) => ({ ...state, zwierzaki: { ...state.zwierzaki, [state.aktywny]: pet } });

/**
 * Wejście do gry (albo powrót z tła): upływ czasu albo powrót od Babci z pocztówką i ewentualna dolegliwość.
 * → `{ state, granny, away, postcard }`; `postcard` — nowa pocztówka do pokazania albo null.
 */
export function openHome(state, now, { random = Math.random } = {}) {
  const pet = activePet(state);
  if (!pet) return { state, granny: false, away: 0, postcard: null };
  const back = comeBack(pet, now);
  const next = withPet(state, newGameDay(back.pet, dayKey(now), { granny: back.granny, random }));
  if (!back.granny) return { state: next, granny: false, away: back.away, postcard: null };
  const got = next.album.pocztowki;
  const card = POSTCARDS.find(({ id }) => !got.includes(id)) || null;
  // Zegar cofnięty (znacznik w przyszłości) nie blokuje pocztówek.
  const since = now - next.ostatniaPocztowka;
  if (!card || (since >= 0 && since < POSTCARD_EVERY))
    return { state: next, granny: true, away: back.away, postcard: null };
  const album = { ...next.album, pocztowki: [...got, card.id] };
  return { state: { ...next, album, ostatniaPocztowka: now }, granny: true, away: back.away, postcard: card };
}

/** Po każdej czynności: zapisuje zwierzątko i raz dziennie nalicza zadbany dzień z Guzikami. */
export function afterCare(state, pet, now, { guziki = 0 } = {}) {
  const day = markCaredDay(pet, dayKey(now));
  const buttons = guziki + (day.first ? BUTTONS.zadbanyDzien : 0);
  return { state: { ...withPet(state, day.pet), guziki: state.guziki + buttons }, zadbany: day.first, guziki: buttons };
}

/** Wydanie Guzików; za mało — nic się nie zmienia. */
export const spend = (state, price) =>
  state.guziki < price ? { ok: false, state } : { ok: true, state: { ...state, guziki: state.guziki - price } };

/** Koniec Wielkiego dnia: nowy etap, zdjęcie do Albumu, a dorosły — także wpis „gatunek:charakter”. */
export function finishBigDay(state, now) {
  const before = activePet(state);
  if (!before) return state;
  const pet = grow(before);
  if (pet === before) return state;
  const photo = { z: state.aktywny, etap: pet.etap, at: now };
  const album = { ...state.album, zdjecia: [...state.album.zdjecia, photo] };
  if (pet.etap === ADULT) album.dorosle = union(album.dorosle, [`${pet.gatunek}:${pet.charakter}`]);
  return { ...withPet(state, pet), album };
}

/** Naklejka „Dzielny pacjent” za wyleczoną dolegliwość (każda raz). */
export const addSticker = (state, species, ailment) => ({
  ...state,
  album: { ...state.album, naklejki: union(state.album.naklejki, [`${species}:${ailment}`]) },
});

// ---------- Wczytanie ----------

// Zwierzątko z zapisu; nieznany gatunek → null (nie da się go narysować — wpis zostaje w `odlozone`).
function normalizePet(raw) {
  if (!isObject(raw) || !SPECIES[raw.gatunek]) return null;
  const species = SPECIES[raw.gatunek];
  const base = createPet(
    { gatunek: raw.gatunek, umaszczenie: raw.umaszczenie, imie: raw.imie },
    count(raw.od),
    () => 0,
  );
  const needs = objectOr(raw.potrzeby);
  const etap = clamp(count(raw.etap), 0, ADULT);
  const liked = objectOr(raw.ulubione);
  const oneOf = (list, id, fallback) => (list.some((item) => item.id === id) ? id : fallback);
  const known = CHARACTERS.some(({ id }) => id === raw.charakter);
  return {
    ...base,
    ...raw,
    umaszczenie: base.umaszczenie,
    imie: base.imie,
    od: base.od,
    // Etap jest ważniejszy niż licznik dni: zapis z etapem nigdy nie wygląda na młodszy.
    dni: Math.max(number(raw.dni), STAGES[etap].od),
    etap,
    charakter: known ? raw.charakter : "",
    potrzeby: {
      ...needs,
      ...Object.fromEntries(NEED_IDS.map((id) => [id, clamp(number(needs[id], START_NEEDS[id]), 0, 100)])),
      energia: clamp(number(needs.energia, 100), ENERGY.dno, 100),
      at: count(needs.at),
    },
    balaganOd: count(raw.balaganOd),
    wiez: count(raw.wiez),
    zadbany: typeof raw.zadbany === "string" ? raw.zadbany : "",
    dzienGry: typeof raw.dzienGry === "string" ? raw.dzienGry : "",
    dniGry: count(raw.dniGry),
    ulubione: {
      smak: oneOf(species.karma, liked.smak, base.ulubione.smak),
      nielubiany: oneOf(species.karma, liked.nielubiany, base.ulubione.nielubiany),
      miejsce: oneOf(species.miejsca, liked.miejsce, base.ulubione.miejsce),
    },
    odkryte: texts(raw.odkryte).filter((id) => foodOf(raw.gatunek, id)),
    znaneMiejsce: Boolean(raw.znaneMiejsce),
    ostatniaKarma: foodOf(raw.gatunek, raw.ostatniaKarma) ? raw.ostatniaKarma : "",
    smakolyki: count(raw.smakolyki),
    sztuczki: Object.fromEntries(
      Object.entries(objectOr(raw.sztuczki))
        .filter(([id, value]) => trickOf(raw.gatunek, id) && isObject(value))
        .map(([id, value]) => [id, { ...value, proby: Math.min(TRICK_TRIES, count(value.proby)) }]),
    ),
    ubranko: typeof raw.ubranko === "string" ? raw.ubranko : "",
    dolegliwosc: ailmentOf(raw.gatunek, raw.dolegliwosc) ? raw.dolegliwosc : null,
    odDolegliwosci: count(raw.odDolegliwosci),
    chorowalo: count(raw.chorowalo),
    liczniki: { ...base.liczniki, ...maxCounts(objectOr(raw.liczniki), {}) },
    odstawiony: count(raw.odstawiony),
  };
}

const photoKey = (photo) => `${photo.z}:${photo.etap}`;
const photos = (value) => {
  const seen = new Map();
  for (const item of Array.isArray(value) ? value : [])
    if (isObject(item) && typeof item.z === "string" && !seen.has(photoKey(item))) seen.set(photoKey(item), item);
  return [...seen.values()];
};

/** Wczytanie zapisu (obiekt albo JSON). Uszkodzony zapis nie przerywa gry, a nieznane pola zostają nietknięte. */
export function loadState(input) {
  let raw = input;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      raw = null;
    }
  }
  const base = defaultState();
  if (!isObject(raw)) return base;
  const pets = {};
  // Zwierzątko, którego ta wersja gry nie zna (np. nowszy gatunek z drugiego telefonu), czeka w `odlozone`.
  const unknown = { ...objectOr(raw.odlozone) };
  for (const [id, value] of [...Object.entries(objectOr(raw.zwierzaki)), ...Object.entries(unknown)]) {
    const pet = normalizePet(value);
    if (pet) {
      pets[id] = pet;
      delete unknown[id];
    } else if (isObject(value)) unknown[id] = value;
  }
  const ids = Object.keys(pets);
  const album = objectOr(raw.album);
  const state = {
    ...raw,
    version: SAVE_VERSION,
    savedAt: count(raw.savedAt),
    aktywny: pets[raw.aktywny] ? raw.aktywny : ids[0] || "",
    zwierzaki: pets,
    guziki: count(raw.guziki),
    kupione: texts(raw.kupione),
    pokoik: objectOr(raw.pokoik),
    album: {
      ...album,
      zdjecia: photos(album.zdjecia),
      pocztowki: texts(album.pocztowki),
      naklejki: texts(album.naklejki),
      dorosle: texts(album.dorosle),
    },
    ostatniaPocztowka: count(raw.ostatniaPocztowka),
    rekordy: maxCounts(objectOr(raw.rekordy), {}),
    tutorial: { ...objectOr(raw.tutorial), done: Boolean(raw.tutorial?.done) },
  };
  if (Object.keys(unknown).length) state.odlozone = unknown;
  else delete state.odlozone;
  return state;
}

// ---------- Dwa telefony ----------

// Jedno zwierzątko z dwóch zapisów: potrzeby z nowszego, a wszystko, co się zbiera — większe albo suma.
function mergePets(newer, older) {
  if (!newer || !older) return newer || older;
  const tricks = Object.fromEntries(
    union(Object.keys(older.sztuczki), Object.keys(newer.sztuczki)).map((id) => {
      const [a, b] = [newer.sztuczki[id], older.sztuczki[id]];
      return [id, !b || (a && a.proby >= b.proby) ? a : b];
    }),
  );
  return {
    ...older,
    ...newer,
    dni: Math.max(newer.dni, older.dni),
    etap: Math.max(newer.etap, older.etap),
    charakter: newer.charakter || older.charakter,
    wiez: Math.max(newer.wiez, older.wiez),
    dniGry: Math.max(newer.dniGry, older.dniGry),
    chorowalo: Math.max(newer.chorowalo, older.chorowalo),
    odkryte: union(older.odkryte, newer.odkryte),
    znaneMiejsce: newer.znaneMiejsce || older.znaneMiejsce,
    sztuczki: tricks,
    liczniki: maxCounts(newer.liczniki, older.liczniki),
  };
}

/** Zapisy z dwóch telefonów: nikt nie młodnieje, nic nie znika, a gracz o nic nie jest pytany. */
export function mergeStates(first, second) {
  const a = loadState(first);
  const b = loadState(second);
  const [newer, older] = a.savedAt >= b.savedAt ? [a, b] : [b, a];
  const pets = Object.fromEntries(
    union(Object.keys(older.zwierzaki), Object.keys(newer.zwierzaki)).map((id) => [
      id,
      mergePets(newer.zwierzaki[id], older.zwierzaki[id]),
    ]),
  );
  const merged = {
    ...older,
    ...newer,
    aktywny: newer.aktywny || older.aktywny,
    zwierzaki: pets,
    kupione: union(older.kupione, newer.kupione),
    pokoik: { ...older.pokoik, ...newer.pokoik },
    album: {
      ...older.album,
      ...newer.album,
      zdjecia: photos([...older.album.zdjecia, ...newer.album.zdjecia]),
      pocztowki: union(older.album.pocztowki, newer.album.pocztowki),
      naklejki: union(older.album.naklejki, newer.album.naklejki),
      dorosle: union(older.album.dorosle, newer.album.dorosle),
    },
    ostatniaPocztowka: Math.max(a.ostatniaPocztowka, b.ostatniaPocztowka),
    rekordy: maxCounts(newer.rekordy, older.rekordy),
    tutorial: { ...older.tutorial, ...newer.tutorial, done: a.tutorial.done || b.tutorial.done },
  };
  const unknown = { ...objectOr(older.odlozone), ...objectOr(newer.odlozone) };
  if (Object.keys(unknown).length) merged.odlozone = unknown;
  return merged;
}

/**
 * Podsumowanie do profilu (karta gry i „Rekordy”) i Akademii. `stage` — 0 bez zwierzątka, 1–4 jak STAGES; `tastes` —
 * ile gatunków zna już wszystkie swoje smaki; `plays` i `cared` — zabawy i zadbane dni wszystkich domowników.
 */
export function summaryOf(state) {
  const pets = Object.values(state.zwierzaki);
  const stage = pets.reduce((best, pet) => Math.max(best, pet.etap + 1), 0);
  const tricks = pets.reduce(
    (sum, pet) => sum + Object.values(pet.sztuczki).filter(({ proby }) => proby >= TRICK_TRIES).length,
    0,
  );
  const counted = (key) => pets.reduce((sum, pet) => sum + count(pet.liczniki[key]), 0);
  const tasted = (id) => new Set(pets.filter((pet) => pet.gatunek === id).flatMap((pet) => pet.odkryte)).size;
  return {
    pets: pets.length,
    species: SPECIES_IDS.filter((id) => pets.some((pet) => pet.gatunek === id)).length,
    stage,
    stageName: STAGES[stage - 1]?.nazwa || "—",
    tricks,
    stickers: state.album.naklejki.length,
    tastes: SPECIES_IDS.filter((id) => tasted(id) >= SPECIES[id].karma.length).length,
    plays: counted("zabawa"),
    cared: counted("zadbane"),
  };
}
