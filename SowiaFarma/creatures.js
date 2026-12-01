// Sowia Farma — stworzenia i zdolności Sówki (Analiza 8, rozdz. 10.5 — furtka na przyszłą walkę, bez walki w pierwszej
// wersji). Każde stworzenie ma opis zachowania: gdzie przychodzi, ile szkody może zrobić w nocy (limit), „odwagę” (ile
// huknięć wytrzyma — dziś zawsze 1) i to, czy może zaszkodzić Sówce (dziś NIGDY — `harmsOwl: false`). Przepędzanie to
// ogólna „akcja Sówki” z siłą i zasięgiem (`hoot`). Walka w przyszłości = kolejne akcje (np. machnięcie skrzydłem),
// „zdrowie” stworzeń i flaga `features.combat` — ten sam mechanizm, bez przerabiania. Decyzja właściciela
// z 2026-11-29: w drugim etapie (z walką) w Sowim Butiku za Wypluffki będą też mikstury do regeneracji HP — miejsce na
// nie: zdolność / przedmiot „mikstura” obok serduszek Sówki (Analiza 8, rozdz. 10.5; Analiza 7b, rozdz. 10). Decyzja
// z 2026-11-30: przeciwnikami w walce będą ĆMY (nowe stworzenie w CREATURES, np. `moth`, z `harmsOwl` przy włączonej
// walce); gołębie i dziki zostają szkodnikami do przepędzania. Decyzja z 2026-12-01: w etapach z walką jednym
// z zadań (np. poziomem) będzie OBRONA KOZY PRZED PAJĄKAMI — pająki jako kolejne stworzenie (np. `spider`), kózka jako
// postać do ochrony; zadanie udaje się, gdy kózka jest cała do końca poziomu. Decyzja z 2026-12-01: w Sowim Butiku
// za Wypluffki „Packa na muchy” — broń mocniejsza od zwykłych, ale tylko na kilka użyć (jak PREMIUM_TOOLS).
// Pauza (prośba z 2026-12-01): ruch wszystkich stworzeń — także przyszłych wrogów — liczy się tylko w kroku świata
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

/** Czy stworzenie może zaszkodzić Sówce — w pierwszej wersji zawsze nie (furtka walki zamknięta). */
export function canHurtOwl(kind, features = FEATURES) {
  return Boolean(features.combat) && Boolean(CREATURES[kind]?.harmsOwl);
}

/** Siła i zasięg „Hu-hu!” na poziomie `level` (0 — tylko wskazany zwierzak, Infinity — cała farma). */
export function hootOf(level) {
  return { power: ABILITIES.hoot.power, range: HUHU_RANGE[Math.max(0, Math.min(HUHU_RANGE.length - 1, level || 0))] };
}

/** Czy huknięcie o sile `power` przepędza stworzenie (dziś każde stworzenie ucieka po jednym huknięciu). */
export const scares = (kind, power = 1) => power >= (CREATURES[kind]?.bravery ?? 1);
