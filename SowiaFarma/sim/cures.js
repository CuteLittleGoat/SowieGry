// Sowia Farma — Przychodnia „Anty-Bul” (2026-12-23): czy jest otwarta, kto teraz choruje, czy dziś działa zabieg dnia
// i co daje. Mały moduł bez zależności od reszty symulacji, bo pytają go znaczki na ulicy (sim/friends.js), ceny
// (sim/economy.js), zbiory (sim/actions.js), wyprawy (sim/mine.js) i lot Sówki (main.js). Zabiegi — data/clinic.js,
// kupowanie — sim/clinic.js.
import { CURES, caseById } from "../data/clinic.js";

// Wszystkie bonusy zabiegów (bez zabiegu — same zera).
export const CURE_BOOSTS = Object.freeze({
  hp: 0,
  sell: 0,
  fly: 0,
  speed: 0,
  damage: 0,
  ore: 0,
  light: 0,
  silver: 0,
});

/** Czy przychodnia jest otwarta (po liście Wujka Romana). */
export const clinicOpen = (state) => state?.przychodnia?.open === true;

/** Bieżąca sprawa pacjenta: { ...sprawa z katalogu, stage } albo null. */
export function currentCase(state) {
  const current = state?.przychodnia?.case;
  const entry = current && clinicOpen(state) ? caseById(current.id) : null;
  return entry ? { ...entry, stage: current.stage } : null;
}

/** Zabieg działający dzisiaj (identyfikator z CURES) albo null — zabieg z wczoraj już nie działa. */
export function activeCure(state) {
  const buff = state?.przychodnia?.buff;
  return buff && CURES[buff.id] && buff.day === state.day ? buff.id : null;
}

/** Bonusy zabiegu `id` (null albo nieznany — zera). */
export const cureBoosts = (id) => ({ ...CURE_BOOSTS, ...(CURES[id]?.effect || {}) });

/** Bonusy dzisiejszego zabiegu ze stanu gry. */
export const todayBoosts = (state) => cureBoosts(activeCure(state));
