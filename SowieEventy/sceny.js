// Sowie Eventy — część widoczna tylko w Dziupli: fabuła i rysunki każdego eventu. Gry tego pliku nie wczytują (potrzebują
// tylko rejestr.js), dlatego teksty finału i duże rysunki nie obciążają ich startu.
// Nowy event: jeden wpis z tymi samymi nazwami — FABULA oraz oknoGoscia, scena, portret, PODEJRZANI, DOWODY, pieczatka.
import { FABULA as fabulaNoir } from "./noir/fabula.js";
import * as grafikiNoir from "./noir/grafiki.js";

const SCENY = Object.freeze({
  noir: Object.freeze({ fabula: fabulaNoir, grafiki: grafikiNoir }),
});

/** { fabula, grafiki } eventu albo null. */
export const scenyEventu = (id) => (Object.hasOwn(SCENY, id) ? SCENY[id] : null);
