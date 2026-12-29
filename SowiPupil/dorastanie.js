// Sowi Pupil — dorastanie (Analiza 17, rozdz. 5): kiedy zwierzątko może urosnąć, Wielki dzień, charakter dorosłego
// i zadbany dzień. Czyste funkcje na zwierzątku z zapisu. Etap nigdy się nie cofa i nie ma etapu starości.
// Używają: main gry, opieka.js, state.js i testy.
import { ADULT, CARED_DAY_BONUS, CARE, CHARACTERS, NEED_IDS, STAGES, clamp } from "./config.js";

/** Czy zwierzątko ma już dość dni, żeby przejść do następnego etapu (Wielki dzień). */
export const readyToGrow = (pet) => pet.etap < ADULT && pet.dni >= STAGES[pet.etap + 1].od;

/**
 * Ile z drogi do następnego etapu jest za nami (0–1); dorosły — 1. Tylko dla rysunku miarki wzrostu na framudze.
 */
export function growthShare(pet) {
  if (pet.etap >= ADULT) return 1;
  const from = STAGES[pet.etap].od;
  return clamp((pet.dni - from) / (STAGES[pet.etap + 1].od - from), 0, 1);
}

/**
 * Charakter dorosłego: opieka, którą gracz dawał najchętniej — liczniki dzielone przez „zwykłą” liczbę na dzień
 * (config.js, CHARACTERS). Przy remisie wygrywa pierwszy z listy; bez żadnej opieki — Przytulak.
 */
export function characterFor(counters = {}) {
  let best = CHARACTERS[0];
  let top = -1;
  for (const character of CHARACTERS) {
    const score = (Number(counters[character.licznik]) || 0) / character.zwykle;
    if (score > top) [best, top] = [character, score];
  }
  return best.id;
}

/** Koniec Wielkiego dnia: następny etap (zawsze o jeden), a dorosły dostaje charakter. */
export function grow(pet) {
  if (!readyToGrow(pet)) return pet;
  const etap = pet.etap + 1;
  return { ...pet, etap, charakter: etap === ADULT ? pet.charakter || characterFor(pet.liczniki) : pet.charakter };
}

/** Wszystko zrobione: trzy potrzeby co najmniej na poziomie `CARE.zadbany`. */
export const isCaredFor = (pet) => NEED_IDS.every((id) => pet.potrzeby[id] >= CARE.zadbany);

/**
 * Zadbany dzień — raz na dzień kalendarza: pół dnia dorastania więcej. `today` — `dayKey(teraz)`.
 * → `{ pet, first }`; `first` — właśnie teraz (gra dodaje wtedy Guziki).
 */
export function markCaredDay(pet, today) {
  if (pet.zadbany === today || !isCaredFor(pet)) return { pet, first: false };
  const liczniki = { ...pet.liczniki, zadbane: (pet.liczniki?.zadbane || 0) + 1 };
  return { pet: { ...pet, zadbany: today, dni: pet.dni + CARED_DAY_BONUS, liczniki }, first: true };
}
