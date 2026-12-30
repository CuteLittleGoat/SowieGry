// Event „Noc Żywych Warzyw” — to, czego Farma i Sowie Fiolki potrzebują na płótnie, dopóki trwa event (pole `swiat` w
// event.js): namiot, Sowa Zombie, dr Bulisław, Koza Kamerdyner, spacerujące warzywa, rysunek leku i napisy. Okno jest
// w namiot.js.
import { FABULA } from "./fabula.js";
import { LEK_SVG, NAMIOT_SVG, kamerdyner, przyNamiocie } from "./grafiki.js";
import { LEKARZE } from "./lekarze.js";
import { RODZAJE, obrazekWarzywa } from "./warzywa.js";

const obrazki = (stan) => Object.freeze(RODZAJE.map((rodzaj) => obrazekWarzywa(rodzaj, stan)));

export const SWIAT = Object.freeze({
  napisy: FABULA.farma,
  // Rysunki zadań rodzaju `eliksir` na karcie w Sowich Fiolkach.
  rzeczy: Object.freeze({ lek: LEK_SVG }),
  namiot: NAMIOT_SVG,
  lekarz: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">${LEKARZE.bulolog}</svg>`,
  /** Koza Kamerdyner przy namiocie, a po wyleczeniu warzyw — z walizką. */
  koza: ({ komplet }) => kamerdyner(komplet ? "walizka" : "stoi"),
  /** Spacerujące warzywa: zaspane, a po wyleczeniu zdrowe (ta sama kolejność). */
  zombie: obrazki("zombie"),
  zdrowe: obrazki("zdrowe"),
  /** Sowa Zombie przy namiocie, z każdym etapem mniej zielona (`sprawa` — silnik/stan.js, stanSprawy). */
  gosc: przyNamiocie,
});
