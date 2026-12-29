// Sowi Pupil — symulator gracza (Analiza 17, rozdz. 5.1, 7 i 19): wchodzi o podanych godzinach i robi to, o co prosi
// zwierzątko, a przynajmniej raz się z nim bawi. Używa: tests/unit/pupil.test.mjs. Czysta logika gry, bez strony; losowość z ziarna.
import { CARE, DAY, HOUR, NEED_IDS, SPECIES, STAGES } from "../../SowiPupil/config.js";
import { readyToGrow } from "../../SowiPupil/dorastanie.js";
import { clean, feed, heal, play, stroke, wash } from "../../SowiPupil/opieka.js";
import { messCount } from "../../SowiPupil/potrzeby.js";
import { activePet, adopt, afterCare, defaultState, finishBigDay, openHome } from "../../SowiPupil/state.js";
import { createRng } from "../../shared/engine/rng.js";

// Poniedziałek 5 stycznia 2026, 8:00 czasu komputera — początek każdej symulacji.
export const START = new Date(2026, 0, 5, 8).getTime();

// Godziny wizyt (od przygarnięcia) dla pięciu graczy z analizy.
export const PLAYERS = Object.freeze({
  "3 razy dziennie": (n) => Math.floor(n / 3) * 24 + [0, 5, 11][n % 3],
  codziennie: (n) => n * 24,
  "co 2 dni": (n) => n * 48,
  "co 3 dni": (n) => n * 72,
  "raz w tygodniu": (n) => n * 168,
});

/**
 * Gra gatunkiem `species` do `days` dni. → `{ state, stages: { id: dzień }, lowest, actions, perWeek, granny, ill }`;
 * `lowest` — najniższa potrzeba zastana przy wejściu, `actions` — średnio czynności na wizytę.
 */
export function simulate(species, hoursOf, { days = 60, seed = 1 } = {}) {
  const random = createRng(seed).next;
  let { state } = adopt(defaultState(), { gatunek: species }, START, random);
  const result = { stages: { maluszek: 0 }, lowest: 100, granny: 0, ill: 0 };
  let actions = 0;
  let visits = 0;
  for (let n = 0; hoursOf(n) <= days * 24; n += 1) {
    const now = START + hoursOf(n) * HOUR;
    const home = openHome(state, now, { random });
    state = home.state;
    visits += 1;
    if (home.granny) result.granny += 1;
    if (n) result.lowest = Math.min(result.lowest, ...NEED_IDS.map((id) => activePet(state).potrzeby[id]));
    const act = (outcome) => {
      actions += 1;
      state = afterCare(state, outcome.pet, now, { guziki: outcome.guziki }).state;
    };
    if (readyToGrow(activePet(state))) {
      state = finishBigDay(state, now);
      result.stages[STAGES[activePet(state).etap].id] = (now - START) / DAY;
    }
    if (activePet(state).dolegliwosc) {
      result.ill += 1;
      act(heal(activePet(state)));
    }
    for (let bite = 0; activePet(state).potrzeby.brzuszek < 85; bite += 1)
      act(feed(activePet(state), SPECIES[species].karma[bite % 3].id));
    act(stroke(activePet(state), SPECIES[species].miejsca[0].id));
    do act(play(activePet(state), SPECIES[species].zabawy[0].id));
    while (activePet(state).potrzeby.humor < CARE.glaskanie.limit);
    while (messCount(activePet(state), now)) act({ pet: clean(activePet(state), now) });
    if (activePet(state).potrzeby.czystosc < 75) act({ pet: wash(activePet(state)) });
  }
  return { ...result, state, actions: actions / visits, perWeek: (state.guziki / days) * 7 };
}
