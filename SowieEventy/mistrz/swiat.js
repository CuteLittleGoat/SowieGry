// Event „Krytyczne Hu-hu” — rysunki eliksirów dla karty zlecenia w Sowich Fiolkach (pole `swiat` w event.js, wczytywane dopiero
// tam). Na Farmie event ma tylko właz i kapeć w Sowiogrodzie, a ich rysunki są w event.js.
import { obrazekRzeczy } from "./rzeczy.js";

export const SWIAT = Object.freeze({
  rzeczy: Object.freeze({ cola: obrazekRzeczy("cola"), barszcz: obrazekRzeczy("barszcz") }),
});
