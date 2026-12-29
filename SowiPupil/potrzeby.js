// Sowi Pupil — czas i potrzeby (Analiza 17, rozdz. 3.2 i 4): spadek potrzeb, sen, bałagan i powrót po przerwie razem
// z wyjazdem do Babci Uszatki. Czyste funkcje: dostają zwierzątko z zapisu i czas, zwracają nowe zwierzątko. Nic nie
// liczy się w tle — wystarczy znacznik ostatniego przeliczenia (`potrzeby.at`). Używają: main gry, opieka.js, testy.
import { ENERGY, GRANNY_NEEDS, HOUR, DAY, MAX_AWAY, MESS, NEEDS, NEED_IDS, clamp } from "./config.js";

/** Wartość potrzeby po `hours` godzinach. Powyżej dna maleje coraz wolniej; niższa (dawny zapis) wraca do dna. */
export function decay(id, value, hours) {
  const { dno, tempo } = NEEDS[id];
  if (value <= dno) return dno;
  return dno + (value - dno) * Math.exp(-Math.max(0, hours) / tempo);
}

/** Energia po odpoczynku trwającym `ms` (sen albo zamknięta gra). */
export function rest(energy, ms) {
  const rate = (100 - ENERGY.dno) / ENERGY.sen;
  return clamp(energy + Math.max(0, ms) * rate, ENERGY.dno, 100);
}

// Czas od ostatniego przeliczenia; cofnięty zegar telefonu liczy się jako 0.
export const elapsed = (pet, now) => Math.max(0, now - pet.potrzeby.at);

/**
 * Upływ czasu: potrzeby w dół, dni dorastania w górę (najwyżej 72 godziny jednej przerwy). `resting` — zwierzątko śpi
 * albo gra była zamknięta, więc rośnie energia. Wynik nie zależy od liczby kawałków, na które podzieli się przerwę.
 */
export function passTime(pet, now, { resting = false } = {}) {
  const ms = elapsed(pet, now);
  const needs = { ...pet.potrzeby, at: now };
  for (const id of NEED_IDS) needs[id] = decay(id, pet.potrzeby[id], ms / HOUR);
  if (resting) needs.energia = rest(pet.potrzeby.energia, ms);
  // Zegar cofnięty: znacznik bałaganu też nie może zostać w przyszłości.
  return {
    ...pet,
    dni: pet.dni + Math.min(ms, MAX_AWAY) / DAY,
    balaganOd: Math.min(pet.balaganOd, now),
    potrzeby: needs,
  };
}

/** Czy po tak długiej przerwie zwierzątko jest już u Babci Uszatki. */
export const isAtGranny = (pet, now) => elapsed(pet, now) > MAX_AWAY;

/**
 * Powrót gracza do gry. Do 72 godzin: zwykły upływ czasu. Dłużej: zwierzątko było u Babci — wraca najedzone, umyte
 * i wyspane, bez bałaganu; dorastanie dolicza 72 godziny i na tym się zatrzymuje. → `{ pet, granny, away }`
 */
export function comeBack(pet, now) {
  const away = elapsed(pet, now);
  const granny = isAtGranny(pet, now);
  const next = passTime(pet, now, { resting: true });
  if (granny) {
    next.potrzeby = { ...next.potrzeby, ...GRANNY_NEEDS };
    next.balaganOd = now;
  }
  return { pet: next, granny, away };
}

/** Ile sztuk bałaganu leży w pokoiku (0–3). */
export const messCount = (pet, now) => clamp(Math.floor((now - pet.balaganOd) / MESS.co), 0, MESS.max);

/** Posprzątanie jednej sztuki: następna pojawi się dopiero po pełnych 7 godzinach. */
export function removeMess(pet, now) {
  const left = messCount(pet, now) - 1;
  return left < 0 ? pet : { ...pet, balaganOd: now - left * MESS.co };
}
