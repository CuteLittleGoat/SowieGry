// Sowie Ogrody — silnik ogrodu (czysta logika, bez DOM; ten sam kod w grze i w symulatorze ekonomii).
// Czas: `now()` w ms (gra — Date.now, symulator — własny zegar); premie na czas trzymamy jako „do kiedy”.
import { CHAPTERS, GARDEN_EVENTS, PLANTS, PRESTIGE_TREE, UPGRADES } from "./config.js";
import {
  hasUpgrade,
  maxAffordable,
  milestoneBoosts,
  milestoneMultiplier,
  offlineStats,
  plantById,
  plantCost,
  prestigeById,
  prestigeCost,
  prestigeLevel,
  prestigeSeeds,
  production,
  upgradeById,
  waterStats,
} from "./economy.js";
import { defaultState } from "./state.js";
import { createEvents } from "./events.js";

// Sowa zakupowa: zakup co tyle s (z Bystrą sową zakupową — krócej).
const AUTOBUY_EVERY = 0.5;

/** Indeks bieżącego rozdziału: pierwszy nieukończony (po ostatnim — ostatni). */
export function chapterIndex(state) {
  const index = CHAPTERS.findIndex((chapter) => !state.chapters?.[chapter.id]);
  return index < 0 ? CHAPTERS.length - 1 : index;
}

/**
 * Tło ogrodu (uwaga O7): rozdział wybrany w Kolekcji (`state.scene`), jeśli jest ukończony; inaczej — „auto” —
 * bieżący rozdział (po ukończeniu wszystkich zostawało na zawsze tło ostatniego).
 */
export function sceneId(state) {
  const chosen = state.scene;
  if (chosen && chosen !== "auto" && state.chapters?.[chosen] && CHAPTERS.some((chapter) => chapter.id === chosen)) {
    return chosen;
  }
  return CHAPTERS[chapterIndex(state)].id;
}

// Numer rozdziału (0, 1, 2…) po identyfikatorze.
const CHAPTER_ORDER = new Map(CHAPTERS.map((chapter, index) => [chapter.id, index]));

/** Czy rozdział `id` jest dostępny (bieżący albo wcześniejszy; `current` — indeks bieżącego, gdy już policzony). */
export function chapterOpen(state, id, current = chapterIndex(state)) {
  return (CHAPTER_ORDER.get(id) ?? -1) <= current;
}

/** Postęp celu: { value, target, done }. */
export function goalProgress(state, goal, lps = production(state).base) {
  const value =
    goal.kind === "plant"
      ? state.plants?.[goal.plant] || 0
      : goal.kind === "upgrade"
        ? Number(hasUpgrade(state, goal.upgrade))
        : goal.kind === "taps"
          ? state.stats.taps
          : goal.kind === "water"
            ? state.stats.waterings
            : goal.kind === "lps"
              ? lps
              : goal.kind === "runLeaves"
                ? state.runLeaves
                : goal.kind === "prestige"
                  ? state.stats.prestiges
                  : 0;
  return { value, target: goal.target, done: value >= goal.target };
}

/**
 * createGarden({ state, now, random, events = true }) → silnik (`events: false` — bez zdarzeń aktywnej gry): `update(dt)`, `tap()`, `buyPlant(id, ile | "max")`, `buyUpgrade(id)`,
 * `water()`, `prestige()`, `buyPrestige(id)`, `applyOffline(s)`, `goals()`, `bestPlant()`, `takeEvents()`; zdarzenia
 * aktywnej gry (events.js): `hangUp()`, `shooTruck()`, `catchGoat()`, `startBay()`, `catchLeaf(x, y, rx, ry)`,
 * `trigger(rodzaj, opcja)` (zdarzenie od razu — testy e2e).
 * Zdarzenia: tap { gain }, harvest { gain } (kozi szał), plant { id, amount, cost, owned, stage? }, milestone { id,
 * owned }, upgrade { id }, water { until }, chapter { id, next }, prestige { seeds }, prestigeNode { id, level },
 * offline { seconds, leaves }; pracu, pracuEnd { auto }, truck { plant }, truckTap { taps, need }, truckEnd { plant },
 * goat { reward }, goatGone, goatCaught { reward, leaves }, bayReady, bay, bayCatch { gain, combo, x, y },
 * bayEnd { caught, missed, reward, bestCombo }.
 */
export function createGarden({
  state = defaultState(),
  now = () => Date.now(),
  random = Math.random,
  events: withEvents = true,
} = {}) {
  const events = [];
  // Zdarzenie dla main.js — odbierane przez takeEvents().
  const emit = (type, data = {}) => events.push({ type, ...data });
  let autobuyTimer = 0;

  // Liście na konto, do bieżącego przebiegu i do sumy z całej gry.
  function addLeaves(amount) {
    state.leaves += amount;
    state.runLeaves += amount;
    state.lifetimeLeaves += amount;
  }

  // Zbiór jak stuknięcie, ale bez licznika stuknięć (kozi szał).
  function harvest() {
    const gain = production(state, now()).tap;
    addLeaves(gain);
    emit("harvest", { gain });
  }

  const happenings = createEvents({
    state,
    now,
    random,
    emit,
    isOpen: (id) => chapterOpen(state, id),
    addLeaves,
    harvest,
  });

  // Rozdziały: kolejno, dopóki cele bieżącego są wykonane.
  function checkChapters() {
    const lps = production(state, now()).base;
    for (;;) {
      const index = chapterIndex(state);
      const chapter = CHAPTERS[index];
      if (state.chapters[chapter.id]) return;
      if (!chapter.goals.every((goal) => goalProgress(state, goal, lps).done)) return;
      state.chapters[chapter.id] = true;
      emit("chapter", { id: chapter.id, next: CHAPTERS[index + 1]?.id || null });
    }
  }

  // Najopłacalniejsza roślina (przyrost produkcji / cena) wśród dostępnych; kamienie milowe z Czarem dojrzewania.
  function bestPlant() {
    let best = null;
    const prod = production(state, now());
    const boosts = milestoneBoosts(state);
    const milestone = (owned) => milestoneMultiplier(owned, boosts);
    const current = chapterIndex(state);
    for (const plant of PLANTS) {
      if (!chapterOpen(state, plant.chapter, current)) continue;
      const owned = state.plants[plant.id] || 0;
      const cost = plantCost(plant, owned, 1);
      const per = owned ? prod.perPlant[plant.id] / prod.boost / owned / milestone(owned) : null;
      const unit = per ?? plant.prod * prod.global;
      const gain = unit * milestone(owned + 1) * (owned + 1) - unit * milestone(owned) * owned;
      const value = gain / cost;
      if (!best || value > best.value) best = { plant, cost, value };
    }
    return best;
  }

  // Zakup rośliny (sztuki albo „max”, w otwartym rozdziale): koszt, zdarzenia zakupu i kamieni milowych (10, 25, 50,
  // 100), rozdziały.
  function buyPlant(id, amount = 1) {
    const plant = plantById(id);
    if (!plant || !chapterOpen(state, plant.chapter)) return false;
    const owned = state.plants[id] || 0;
    const count = amount === "max" ? maxAffordable(plant, owned, state.leaves).amount : Math.floor(amount);
    if (count <= 0) return false;
    const cost = plantCost(plant, owned, count);
    if (cost > state.leaves) return false;
    state.leaves -= cost;
    state.plants[id] = owned + count;
    state.stats.buys += count;
    emit("plant", { id, amount: count, cost, owned: state.plants[id] });
    const passed = [10, 25, 50, 100].filter((step) => owned < step && state.plants[id] >= step);
    for (const step of passed) emit("milestone", { id, owned: step });
    checkChapters();
    return true;
  }

  // Zakup ulepszenia (raz, w otwartym rozdziale); Konewka od razu z pełnymi ładunkami.
  function buyUpgrade(id) {
    const upgrade = upgradeById(id);
    if (!upgrade || hasUpgrade(state, id) || !chapterOpen(state, upgrade.chapter)) return false;
    if (upgrade.cost > state.leaves) return false;
    state.leaves -= upgrade.cost;
    state.upgrades[id] = 1;
    if (id === "konewka") state.can.charges = waterStats(state).charges;
    emit("upgrade", { id });
    checkChapters();
    return true;
  }

  // Podlanie konewką: ładunek mniej, podlewanie wydłużone, Plusk-o-metr rośnie.
  function water() {
    if (!hasUpgrade(state, "konewka") || state.can.charges < 1) return false;
    const stats = waterStats(state);
    state.can.charges -= 1;
    const start = Math.max(now(), state.effects.watered || 0);
    state.effects.watered = start + stats.duration * 1000;
    state.stats.waterings += 1;
    emit("water", { until: state.effects.watered });
    happenings.addSplash(GARDEN_EVENTS.splash.water);
    checkChapters();
    return true;
  }

  // Stuknięcie w ogród: liście za stuknięcie i licznik stuknięć; zwraca zysk.
  function tap() {
    const gain = production(state, now()).tap;
    addLeaves(gain);
    state.stats.taps += 1;
    emit("tap", { gain });
    checkChapters();
    return gain;
  }

  // Wielkie Przesadzanie: nasiona za przebieg, ogród od nowa (zostają nasiona, prestiż, rozdziały, statystyki,
  // osiągnięcia, Plusk-o-metr…), premie startowe z drzewka; zwraca liczbę nasion.
  function prestige() {
    const seeds = prestigeSeeds(state);
    if (seeds <= 0) return 0;
    const keep = {
      seeds: state.seeds + seeds,
      prestige: { ...state.prestige },
      chapters: { ...state.chapters },
      lifetimeLeaves: state.lifetimeLeaves,
      stats: { ...state.stats, prestiges: state.stats.prestiges + 1, seedsEarned: state.stats.seedsEarned + seeds },
      achievements: { ...state.achievements },
      tutorialDone: state.tutorialDone,
      daily: state.daily,
      createdAt: state.createdAt,
      splash: state.splash,
      scene: state.scene,
    };
    const fresh = defaultState(now());
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, fresh, keep);
    const start = prestigeLevel(state, "szybkiStart") * 25;
    if (start) state.plants.monstera = start;
    // Poranny start: ulepszenia Parapetu i Balkonu (poziom 1), Działki (2), Basenu (3) od razu kupione.
    const morning = prestigeLevel(state, "porannyStart");
    const early = ["parapet", "balkon", "dzialka", "basen"].slice(0, morning ? morning + 1 : 0);
    for (const upgrade of UPGRADES) if (early.includes(upgrade.chapter)) state.upgrades[upgrade.id] = 1;
    if (state.upgrades.konewka) state.can.charges = waterStats(state).charges;
    emit("prestige", { seeds });
    checkChapters();
    return seeds;
  }

  // Poziom węzła drzewka prestiżu za nasiona (z wymaganym węzłem); Studnia od razu dokłada ładunek konewki.
  function buyPrestige(id) {
    const node = prestigeById(id);
    if (!node || prestigeLevel(state, id) >= node.max) return false;
    if (node.req && prestigeLevel(state, node.req) <= 0) return false;
    const cost = prestigeCost(state, node);
    if (cost > state.seeds) return false;
    state.seeds -= cost;
    state.prestige[id] = prestigeLevel(state, id) + 1;
    if (id === "studnia" && hasUpgrade(state, "konewka")) state.can.charges += 1;
    emit("prestigeNode", { id, level: state.prestige[id] });
    return true;
  }

  /**
   * Postęp offline za `seconds` s nieobecności (bez premii na czas): liście = produkcja × czas × skuteczność.
   * Nieobecność nie jest karana: telefon i ciężarówka znikają, zanim policzymy produkcję.
   */
  function applyOffline(seconds) {
    const stats = offlineStats(state);
    const used = Math.min(Math.max(0, seconds), stats.cap);
    if (used < 60) return { seconds: 0, leaves: 0 };
    happenings.clear();
    const leaves = production(state, 0).base * used * stats.efficiency;
    addLeaves(leaves);
    state.stats.offlineLeaves += leaves;
    // Konewka ładuje się także w czasie nieobecności.
    if (hasUpgrade(state, "konewka")) {
      const water = waterStats(state);
      state.can.charges = Math.min(water.charges, state.can.charges + Math.floor(used / water.regen));
    }
    emit("offline", { seconds: used, leaves });
    checkChapters();
    return { seconds: used, leaves };
  }

  // Krok ogrodu: produkcja liści, zdarzenia, rekord produkcji, ładowanie konewki, Sowa zakupowa i rozdziały.
  function update(dt) {
    const prod = production(state, now());
    addLeaves(prod.lps * dt);
    if (withEvents) happenings.update(dt);
    state.stats.bestLps = Math.max(state.stats.bestLps, prod.lps);
    if (hasUpgrade(state, "konewka")) {
      const water = waterStats(state);
      if (state.can.charges < water.charges) {
        state.can.progress += dt / water.regen;
        while (state.can.progress >= 1 && state.can.charges < water.charges) {
          state.can.progress -= 1;
          state.can.charges += 1;
        }
      } else state.can.progress = 0;
    }
    // Sowa zakupowa: co 0,5 s najopłacalniejsza roślina; Bystra sowa zakupowa (uwaga O12) — 2 razy szybciej za poziom
    // (w jednym kroku najwyżej 2^poziom zakupów, reszta czasu przepada — jak dawniej przy jednym zakupie na krok).
    if (hasUpgrade(state, "zakupy")) {
      const speed = 2 ** prestigeLevel(state, "bystraSowa");
      const every = AUTOBUY_EVERY / speed;
      autobuyTimer += dt;
      for (let purchase = 0; purchase < speed && autobuyTimer >= every; purchase += 1) {
        autobuyTimer -= every;
        const best = bestPlant();
        if (best && best.cost <= state.leaves) buyPlant(best.plant.id, 1);
      }
      if (autobuyTimer >= every) autobuyTimer = 0;
    }
    checkChapters();
  }

  return {
    state,
    update,
    tap,
    buyPlant,
    buyUpgrade,
    water,
    prestige,
    buyPrestige,
    applyOffline,
    bestPlant,
    hangUp: () => happenings.hangUp(),
    shooTruck: () => happenings.shooTruck(),
    catchGoat: () => happenings.catchGoat(),
    startBay: () => happenings.startBay(),
    catchLeaf: (x, y, rx, ry) => happenings.catchLeaf(x, y, rx, ry),
    trigger: (type, option) => happenings.trigger(type, option),
    // Cele bieżącego rozdziału z postępem (okno „Rozdział”).
    goals: () => {
      const chapter = CHAPTERS[chapterIndex(state)];
      const lps = production(state, now()).base;
      return {
        chapter,
        done: Boolean(state.chapters[chapter.id]),
        goals: chapter.goals.map((goal) => ({ ...goal, ...goalProgress(state, goal, lps) })),
      };
    },
    upgrades: () => UPGRADES.filter((upgrade) => chapterOpen(state, upgrade.chapter)),
    prestigeTree: () => PRESTIGE_TREE,
    takeEvents: () => events.splice(0, events.length),
  };
}
