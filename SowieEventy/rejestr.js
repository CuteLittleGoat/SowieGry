// Sowie Eventy — lista eventów obejmujących wszystkie gry (Analiza 15). Nowy event: podfolder z plikiem `event.js`,
// wpis tutaj i skórka-nagroda w katalogu shared/meta/wypluffki.js. Importują ją gry (przez silnik/gra.js), Dziupla
// i panel admina, dlatego plik eventu to tylko dane: identyfikatory, progi i krótkie teksty. Fabuła i rysunki są osobno.
import { NOIR } from "./noir/event.js";

export const EVENTY = Object.freeze([NOIR]);

/** Event po identyfikatorze (null, gdy ta wersja strony go nie zna). */
export const eventById = (id) => EVENTY.find((event) => event.id === id) || null;
