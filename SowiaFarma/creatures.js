// Sowia Farma — szkodniki farmy i zdolność Sówki „Hu-hu!” (Analiza 8, rozdz. 10.5). Każde stworzenie ma opis
// zachowania: gdzie przychodzi, ile szkody może zrobić w nocy (limit), „odwagę” (ile huknięć wytrzyma — dziś zawsze 1),
// łup (piórko, trufla) i to, czy może zaszkodzić Sówce (`harmsOwl: false` — gołębie i dziki tylko się przepędza).
// Przepędzanie to ogólna „akcja Sówki” z siłą i zasięgiem (`hoot`), z której korzysta sim/pests.js. Flaga
// `FEATURES.combat` (config.js) jest wyłączona, więc na farmie nie ma walki; `canHurtOwl` zostaje furtką sprawdzaną
// w testach. Walka powstała osobno, w wyprawach (od etapu K: ćmy, pająki i obrona kózki, mikstury, Packa na muchy
// za Wypluffki — decyzje z 2026-11-29 – 2026-12-01): przeciwnicy w data/mine.js (`FOES`), zasady w sim/combat.js.
// Pauza (prośba z 2026-12-01): ruch wszystkich stworzeń — także ciem na wyprawie — liczy się tylko w kroku świata
// w `frame` (main.js) po sprawdzeniu `paused()`; w pauzie świat stoi, a zegar gry (`gameClock`) nie płynie.
import { FEATURES, PESTS } from "./config.js";
import { HUHU_RANGE } from "./data/items.js";

export const CREATURES = Object.freeze({
  pigeon: {
    name: "Gołąb",
    sound: "Gru-gru!",
    areas: Object.freeze(["pole", "ogrod"]),
    bravery: 1,
    harmsOwl: false,
    maxDamage: PESTS.pigeonDamage,
    drop: Object.freeze({ key: "piorko", chance: PESTS.featherChance }),
  },
  boar: {
    name: "Dzik z warchlakami",
    sound: "Chrum-chrum!",
    areas: Object.freeze(["pole"]),
    bravery: 1,
    harmsOwl: false,
    maxDamage: PESTS.boarDamage,
    drop: Object.freeze({ key: "trufla", chance: PESTS.truffleChance }),
  },
});

// Zdolności Sówki (zapis: `state.abilities`). Dziś tylko „Hu-hu!” — zasięg według poziomu narzędzia `huhu`.
export const ABILITIES = Object.freeze({
  hoot: { name: "Hu-hu!", power: 1, range: HUHU_RANGE },
});

/** Czy stworzenie może zaszkodzić Sówce — na farmie zawsze nie (`FEATURES.combat: false`, furtka zamknięta). */
export function canHurtOwl(kind, features = FEATURES) {
  return Boolean(features.combat) && Boolean(CREATURES[kind]?.harmsOwl);
}

/** Siła i zasięg „Hu-hu!” na poziomie `level` (0 — tylko wskazany zwierzak, Infinity — cała farma). */
export function hootOf(level) {
  return { power: ABILITIES.hoot.power, range: HUHU_RANGE[Math.max(0, Math.min(HUHU_RANGE.length - 1, level || 0))] };
}

/** Czy huknięcie o sile `power` przepędza stworzenie (dziś każde stworzenie ucieka po jednym huknięciu). */
export const scares = (kind, power = 1) => power >= (CREATURES[kind]?.bravery ?? 1);
