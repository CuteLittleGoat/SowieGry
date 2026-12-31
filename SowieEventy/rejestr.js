// Sowie Eventy — lista eventów obejmujących wszystkie gry (Analiza 15). Nowy event: podfolder z plikiem `event.js`,
// wpis tutaj i nagrody (skórka w katalogu shared/meta/wypluffki.js, gra w shared/sowie-platform.js). Importują ją gry (przez silnik/gra.js), Dziupla
// i panel admina, dlatego plik eventu to tylko dane: identyfikatory, progi i krótkie teksty. Fabuła i rysunki są osobno.
import { ALCHEMIK } from "./alchemik/event.js";
import { CYBERPUNK } from "./cyberpunk/event.js";
import { CZARODZIEJ } from "./czarodziej/event.js";
import { DUSZKI } from "./duszki/event.js";
import { MISTRZ } from "./mistrz/event.js";
import { NOIR } from "./noir/event.js";
import { POSTAPO } from "./postapo/event.js";
import { SOWIEDZMIN } from "./sowiedzmin/event.js";
import { ZOMBIE } from "./zombie/event.js";

export const EVENTY = Object.freeze([
  NOIR,
  ALCHEMIK,
  CZARODZIEJ,
  CYBERPUNK,
  POSTAPO,
  SOWIEDZMIN,
  DUSZKI,
  ZOMBIE,
  MISTRZ,
]);

/** Event po identyfikatorze (null, gdy ta wersja strony go nie zna). */
export const eventById = (id) => EVENTY.find((event) => event.id === id) || null;
