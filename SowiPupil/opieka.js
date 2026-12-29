// Sowi Pupil — czynności opieki (Analiza 17, rozdz. 3): karmienie, głaskanie, zabawa, mycie, sprzątanie, sztuczki
// i Apteczka. Czyste funkcje: dostają zwierzątko z zapisu (po `passTime`), zwracają nowe zwierzątko i to, co pokazać
// graczowi. Żadna czynność nie może zwierzątku zaszkodzić ani niczego zabrać. Używają: main gry i testy.
import {
  BUTTONS,
  CARE,
  ENERGY,
  HEALTH,
  TRICK_TRIES,
  ailmentOf,
  clamp,
  foodOf,
  gameOf,
  speciesOf,
  trickOf,
} from "./config.js";
import { messCount, removeMess } from "./potrzeby.js";

const add = (value, amount) => clamp(value + amount, 0, 100);

// Zwierzątko po opiece: nowe potrzeby, licznik (do charakteru) i więź, która tylko rośnie.
function cared(pet, needs, counter = "", extra = {}) {
  const counters = counter ? { ...pet.liczniki, [counter]: (pet.liczniki[counter] || 0) + 1 } : pet.liczniki;
  return { ...pet, ...extra, liczniki: counters, wiez: pet.wiez + 1, potrzeby: { ...pet.potrzeby, ...needs } };
}

/**
 * Karmienie. Pełny brzuszek: `{ ok: false, reason: "pelny" }` — zwierzątko odsuwa miseczkę, nic nie tracimy.
 * `smak`: "ulubiony" (dodatkowy Humor), "mina" (nielubiany — karmi tak samo, to tylko żart) albo "zwykly"; `nowy` —
 * odkryty pierwszy raz; `czkawka` — trzeci smakołyk z rzędu.
 */
export function feed(pet, foodId) {
  const food = foodOf(pet.gatunek, foodId);
  if (!food) return { ok: false, reason: "nieznana", pet };
  if (pet.potrzeby.brzuszek >= CARE.pelny) return { ok: false, reason: "pelny", pet };
  const treat = food.cena > 0;
  const smak = foodId === pet.ulubione.smak ? "ulubiony" : foodId === pet.ulubione.nielubiany ? "mina" : "zwykly";
  const joy = (treat ? CARE.smakolyk.humor : 0) + (smak === "ulubiony" ? CARE.ulubiony : 0);
  const streak = treat ? pet.smakolyki + 1 : 0;
  const nowy = !pet.odkryte.includes(foodId);
  const next = cared(
    pet,
    {
      brzuszek: add(pet.potrzeby.brzuszek, treat ? CARE.smakolyk.brzuszek : CARE.karma),
      humor: add(pet.potrzeby.humor, joy),
    },
    // Smakosz: liczy się karmienie innym smakiem niż poprzednio.
    pet.ostatniaKarma && pet.ostatniaKarma !== foodId ? "smaki" : "",
    {
      ostatniaKarma: foodId,
      smakolyki: streak >= CARE.czkawka ? 0 : streak,
      odkryte: nowy ? [...pet.odkryte, foodId] : pet.odkryte,
    },
  );
  return { ok: true, pet: next, food, smak, nowy, czkawka: streak >= CARE.czkawka };
}

/**
 * Głaskanie: działa zawsze. Humor rośnie do 85 (reszta wymaga zabawy), więź zawsze. `ulubione` — trafione ulubione
 * miejsce, `odkryte` — pierwszy raz.
 */
export function stroke(pet, placeId) {
  const known = speciesOf(pet.gatunek).miejsca.some((place) => place.id === placeId);
  const ulubione = known && placeId === pet.ulubione.miejsce;
  const { humor } = pet.potrzeby;
  const limit = Math.max(humor, CARE.glaskanie.limit);
  const next = cared(pet, { humor: Math.min(limit, humor + CARE.glaskanie.humor) }, "glaskanie");
  const odkryte = ulubione && !pet.znaneMiejsce;
  return { pet: odkryte ? { ...next, znaneMiejsce: true } : next, ulubione, odkryte };
}

/** Koniec zabawy: Humor w górę, energia w dół (nie poniżej dna) i Guziki — zmęczone zwierzątko daje połowę. */
export function play(pet, gameId) {
  const game = gameOf(pet.gatunek, gameId);
  if (!game || pet.etap < game.etap) return { ok: false, reason: "za-wczesnie", pet, guziki: 0 };
  const { humor, energia } = pet.potrzeby;
  const tired = energia <= ENERGY.zmeczenie;
  const needs = {
    humor: add(humor, CARE.zabawa.humor),
    energia: Math.max(ENERGY.dno, energia - CARE.zabawa.energia),
  };
  return {
    ok: true,
    pet: cared(pet, needs, "zabawa"),
    zmeczone: tired,
    guziki: tired ? BUTTONS.zabawaZmeczone : BUTTONS.zabawa,
  };
}

/** Chwila z zabawką z Kramiku: bez zasad i punktów, trochę Humoru (do 85, jak głaskanie). */
export function playToy(pet) {
  const { humor } = pet.potrzeby;
  const limit = Math.max(humor, CARE.glaskanie.limit);
  return cared(pet, { humor: Math.min(limit, humor + CARE.glaskanie.humor) });
}

/** Kąpiel, szczotka albo gąbka: Czystość do pełna. */
export const wash = (pet) => cared(pet, { czystosc: 100 }, "elegancja");

/** Sprzątnięcie jednej sztuki bałaganu (nic się nie dzieje, gdy jest czysto). */
export function clean(pet, now) {
  if (!messCount(pet, now)) return pet;
  return cared(removeMess(pet, now), { czystosc: add(pet.potrzeby.czystosc, CARE.sprzatanie) });
}

/**
 * Próba sztuczki. Liczy się jedna próba na dzień; po trzech dniach sztuczka jest umiana. Umianą można pokazywać bez
 * końca. → `{ ok, pet, umie, liczySie }`
 */
export function practise(pet, trickId, today) {
  const trick = trickOf(pet.gatunek, trickId);
  if (!trick || pet.etap < trick.etap) return { ok: false, reason: "za-wczesnie", pet };
  const before = pet.sztuczki[trickId] || { proby: 0, dzien: "" };
  const liczySie = before.proby < TRICK_TRIES && before.dzien !== today;
  const now = liczySie ? { ...before, proby: before.proby + 1, dzien: today } : before;
  const next = liczySie ? cared(pet, {}, "", { sztuczki: { ...pet.sztuczki, [trickId]: now } }) : pet;
  return { ok: true, pet: next, umie: now.proby >= TRICK_TRIES, liczySie };
}

/**
 * Pierwsze wejście w nowym dniu gry: licznik dni i — rzadko — drobna dolegliwość. Nigdy z powodu nieobecności:
 * liczą się tylko dni, w których gracz był w grze, i nigdy zaraz po powrocie od Babci (`granny`).
 */
export function newGameDay(pet, today, { granny = false, random = Math.random } = {}) {
  if (pet.dzienGry === today) return pet;
  const next = { ...pet, dzienGry: today, dniGry: pet.dniGry + 1, odDolegliwosci: pet.odDolegliwosci + 1 };
  const allowed =
    !granny &&
    !pet.dolegliwosc &&
    pet.etap >= HEALTH.etap &&
    next.dniGry >= HEALTH.pierwszy &&
    (pet.chorowalo === 0 || next.odDolegliwosci >= HEALTH.przerwa);
  if (!allowed || random() >= HEALTH.szansa) return next;
  const list = speciesOf(pet.gatunek).dolegliwosci;
  const pick = list[Math.min(list.length - 1, Math.floor(random() * list.length))];
  return { ...next, dolegliwosc: pick.id, odDolegliwosci: 0, chorowalo: pet.chorowalo + 1 };
}

/** Wyleczone (po wszystkich krokach w Apteczce): zdrowe od razu, z odrobiną Humoru. → `{ pet, dolegliwosc }` */
export function heal(pet) {
  const dolegliwosc = ailmentOf(pet.gatunek, pet.dolegliwosc);
  if (!dolegliwosc) return { pet: { ...pet, dolegliwosc: null }, dolegliwosc: null };
  const needs = { humor: add(pet.potrzeby.humor, CARE.zabawa.humor) };
  return { pet: cared(pet, needs, "", { dolegliwosc: null, odDolegliwosci: 0 }), dolegliwosc };
}
