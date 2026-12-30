// Event „Sowiedźmin i Potwór z Grządek” — to, czego Farma potrzebuje na płótnie, dopóki trwa event (pole `swiat` w
// event.js): rysunki rzeczy, portal, Sowiedźmin, Leszy przy płocie i napisy. Okna są w portal.js.
import { FABULA } from "./fabula.js";
import { WYPADA, przyPortalu } from "./grafiki.js";
import { LESZY_SVG, RZECZY, WIR_SVG } from "./rzeczy.js";

export const SWIAT = Object.freeze({
  napisy: FABULA.farma,
  rzeczy: RZECZY,
  wir: WIR_SVG,
  leszy: LESZY_SVG,
  wypada: WYPADA,
  /** Sowiedźmin przy portalu z ekwipunkiem, który gracz już znalazł (`sprawa` — silnik/stan.js, stanSprawy). */
  gosc: przyPortalu,
});
