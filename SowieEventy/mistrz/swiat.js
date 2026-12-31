// Event „Krytyczne Hu-hu” — rysunek eliksiru dla karty zlecenia w Sowich Fiolkach (pole `swiat` w event.js, wczytywane dopiero
// tam). Na Farmie event ma tylko właz w Sowiogrodzie, a jego rysunek jest w event.js.
import { obrazekRzeczy } from "./rzeczy.js";

export const SWIAT = Object.freeze({
  rzeczy: Object.freeze({ cola: obrazekRzeczy("cola") }),
});
