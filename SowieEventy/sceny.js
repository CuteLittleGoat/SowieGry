// Sowie Eventy — część widoczna tylko w Dziupli: fabuła, rysunki i finał każdego eventu. Gry tego pliku nie wczytują
// (potrzebują tylko rejestr.js), dlatego teksty finału i duże rysunki nie obciążają ich startu.
// Nowy event: jeden wpis z tymi samymi nazwami — FABULA; rysunki oknoGoscia, scena, portret, DOWODY, pieczatka; finał
// { wybor, podlacz } (silnik/podejrzani.js opisuje, co ma robić); `style` — adres własnego arkusza stylów, gdy jest.
import { FABULA as fabulaNoir } from "./noir/fabula.js";
import * as grafikiNoir from "./noir/grafiki.js";
import { PODEJRZANI as finalNoir } from "./silnik/podejrzani.js";

const SCENY = Object.freeze({
  noir: Object.freeze({ fabula: fabulaNoir, grafiki: grafikiNoir, final: finalNoir }),
});

/** { fabula, grafiki, final, style? } eventu albo null. */
export const scenyEventu = (id) => (Object.hasOwn(SCENY, id) ? SCENY[id] : null);
