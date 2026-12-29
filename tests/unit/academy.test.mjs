// Testy jednostkowe Sowiej Akademii (shared/meta/academy.js, Analiza 3, E9b): zadania dnia i tygodnia, osiągnięcia,
// poziom, piórka i zgodność z zapisem dawnej Akademii (wersja 2).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ACHIEVEMENTS,
  academyCalls,
  achievementProgress,
  createAcademy,
  createAcademyState,
  createDaily,
  dayKey,
  defaultAcademy,
  levelInfo,
  normalizeAcademy,
  TASK_POOL,
  VERSION,
  weekKey,
} from "../../shared/meta/academy.js";
import { EVENTS } from "../../shared/meta/progress-events.js";

const MONDAY = Date.UTC(2026, 9, 5, 12); // poniedziałek 5.10.2026
const DAY = 24 * 60 * 60 * 1000;

test("dzień i tydzień zadań (UTC, tydzień od poniedziałku) oraz poziom z XP", () => {
  assert.equal(dayKey(MONDAY), "2026-10-05");
  assert.equal(weekKey(MONDAY), "2026-10-05");
  assert.equal(weekKey(MONDAY + 6 * DAY), "2026-10-05");
  assert.equal(weekKey(MONDAY + 7 * DAY), "2026-10-12");
  assert.deepEqual(levelInfo(0), { level: 1, current: 0, needed: 100 });
  assert.deepEqual(levelInfo(100), { level: 2, current: 0, needed: 135 });
  assert.deepEqual(levelInfo(250), { level: 3, current: 15, needed: 170 });
});

test("zapis dawnej Akademii (wersja 2) przechodzi bez strat do wersji 3", () => {
  const old = {
    version: 2,
    xp: 320,
    feathers: 17,
    metrics: { runnerDistance: 900, ogrodyClicks: 12 },
    awards: { "weekly:2026-09-28": 1 },
    daily: { day: "2026-10-05", metrics: {}, missions: [] },
    weekly: { week: "2026-10-05", games: ["runner"], target: 3, complete: false, rewarded: false },
  };
  const state = normalizeAcademy(old, MONDAY);
  assert.equal(state.version, VERSION);
  assert.equal(state.xp, 320);
  assert.equal(state.feathers, 17);
  assert.deepEqual(state.metrics, old.metrics);
  assert.deepEqual(state.awards, old.awards);
  assert.deepEqual(state.achievements, {});
  assert.deepEqual(state.weekly.games, ["runner"]);
  assert.deepEqual(normalizeAcademy(null, MONDAY), defaultAcademy(MONDAY));
});

test("zadania dnia: 3 z puli, z różnych gier, deterministyczne dla daty, z punktem startu dla przyrostów", () => {
  const state = defaultAcademy(MONDAY);
  state.metrics = { ogrodyClicks: 40, leaves: 300, goatsCaught: 9, nearMisses: 4, whaleRides: 2, szklarniaGoats: 5 };
  for (let day = 0; day < 30; day += 1) {
    const daily = createDaily(state, MONDAY + day * DAY);
    assert.equal(daily.missions.length, 3);
    assert.equal(new Set(daily.missions.map((mission) => mission.game)).size, 3, `dzień ${day}`);
    assert.deepEqual(createDaily(state, MONDAY + day * DAY), daily);
    for (const mission of daily.missions) {
      assert.ok(TASK_POOL.some((task) => task.id === mission.id));
      assert.equal(mission.baseline, mission.type === "delta" ? Number(state.metrics[mission.metric] || 0) : 0);
    }
  }
});

test("gra do zdobycia w evencie: przez cały rok żadnego zadania do niej, dopóki gracz jej nie ma", () => {
  const state = defaultAcademy(MONDAY);
  const games = (hasPrize) => {
    const found = [];
    for (let day = 0; day < 366; day += 1) {
      const { missions } = createDaily(state, MONDAY + day * DAY, hasPrize);
      assert.equal(new Set(missions.map((mission) => mission.game)).size, 3, `dzień ${day}`);
      found.push(...missions.map((mission) => mission.game));
    }
    return found;
  };
  assert.ok(!games(undefined).includes("fiolki"));
  assert.ok(!games(() => false).includes("fiolki"));
  assert.ok(games((prize) => prize === "gra:fiolki").filter((game) => game === "fiolki").length > 10);
  // Każde zadanie i osiągnięcie z metryką Fiolek ma warunek nagrody.
  for (const task of TASK_POOL) assert.equal(task.nagroda, task.game === "fiolki" ? "gra:fiolki" : undefined, task.id);
  for (const { id, goals, nagroda } of ACHIEVEMENTS)
    assert.equal(nagroda, goals.some(([metric]) => metric.startsWith("fiolki")) ? "gra:fiolki" : undefined, id);
});

test("zadania z Sowim Pupilem losują się dopiero po przygarnięciu zwierzątka, a bez niego dzień wygląda jak dawniej", () => {
  const tasks = TASK_POOL.filter((task) => task.game === "pupil");
  assert.equal(tasks.length, 2);
  for (const task of TASK_POOL) assert.equal(task.po, task.game === "pupil" ? "pupilPets" : undefined, task.id);
  const games = (metrics) => {
    const found = [];
    for (let day = 0; day < 366; day += 1)
      found.push(
        ...createDaily({ ...defaultAcademy(MONDAY), metrics }, MONDAY + day * DAY).missions.map(({ game }) => game),
      );
    return found.filter((game) => game === "pupil").length;
  };
  assert.equal(games({}), 0);
  assert.equal(games({ pupilPets: 0 }), 0);
  assert.ok(games({ pupilPets: 1 }) > 10);
});

test("Akademia strony: nagroda z profilu odkrywa osiągnięcia Sowich Fiolek, zdobyte widać zawsze", async () => {
  const profile = { eventy: { nagrody: {} }, academy: {} };
  const cloud = {
    ready: Promise.resolve(),
    profile: () => profile,
    updateProfile: (change) => change(profile),
  };
  globalThis.SowiePlatform = { hasPrize: (current, prize) => Boolean(current?.eventy?.nagrody?.[prize]) };
  try {
    const academy = createAcademy({ getCloud: () => cloud, now: () => MONDAY, notify: () => {} });
    await cloud.ready;
    const fiolki = () =>
      academy
        .achievements()
        .filter((entry) => entry.nagroda)
        .map((entry) => entry.id);
    assert.equal(academy.achievements().length, ACHIEVEMENTS.length - 4);
    assert.deepEqual(fiolki(), []);
    profile.eventy.nagrody["gra:fiolki"] = 5;
    assert.deepEqual(fiolki(), ["pierwsza-fiolka", "pelny-stojak", "wielkie-dzielo", "wlasna-receptura"]);
    academy.record("fiolki", "fiolkiSolved", 1);
    delete profile.eventy.nagrody["gra:fiolki"];
    assert.deepEqual(fiolki(), ["pierwsza-fiolka"]);
  } finally {
    delete globalThis.SowiePlatform;
  }
});

test("każda metryka zadań i osiągnięć pochodzi ze zdarzeń gier (academyCalls) albo z poziomu", () => {
  const run = { leaves: 1, goats: 1, nearMisses: 1, whales: 1, fevers: 1 };
  const events = [
    [EVENTS.RUN_ENDED, { gameId: "runner", score: 1, distance: 1, bestChain: 1, run }],
    [EVENTS.RUN_ENDED, { gameId: "jumper", score: 1, height: 1, bestStreak: 1, run }],
    [EVENTS.RUN_ENDED, { gameId: "sowa3", score: 1, bestCombo: 1, finished: true, run }],
    [EVENTS.IDLE, { gameId: "ogrody", lifetimeLeaves: 1, clicks: 1, buys: 1, watering: 1, prestiges: 1, plants: 1 }],
    [EVENTS.IDLE, { gameId: "szklarnia", rooms: 1, plants: 1, goats: 1, hybrids: 1 }],
    [EVENTS.IDLE, { gameId: "trojki", levels: 1, stars: 1, three: 1, wins: 1, owlets: 1, combo: 1 }],
    [
      EVENTS.IDLE,
      {
        gameId: "farma",
        days: 1,
        species: 1,
        rank: 1,
        mineBest: 1,
        mineRuns: 1,
        bosses: 1,
        goatsSaved: 1,
        moths: 1,
        fossils: 1,
        runDepth: 1,
        friends: 1,
        town: 1,
        petals: 1,
        gifts: 1,
        bells: 1,
        tree: 1,
        dishes: 1,
        penSpecies: 1,
        eggs: 1,
        baskets: 1,
        goldBaskets: 1,
        foraged: 1,
        imps: 1,
        album: 1,
        gains: { harvested: 1, sold: 1, shooed: 1, orders: 1, cooked: 1, petted: 1, washed: 1 },
      },
    ],
    [EVENTS.IDLE, { gameId: "fiolki", solved: 1, level: 1, mixes: 1, colors: 3 }],
    [
      EVENTS.IDLE,
      { gameId: "pupil", pets: 1, species: 1, stage: 1, tastes: 0, stickers: 0, tricks: 0, plays: 0, cared: 0 },
    ],
    ...["runner", "jumper", "sowa3", "ogrody", "szklarnia", "trojki", "farma", "fiolki", "pupil"].map((gameId) => [
      EVENTS.VISIT,
      { gameId },
    ]),
  ];
  const metrics = new Set(events.flatMap(([type, detail]) => academyCalls(type, detail).map((call) => call[1])));
  for (const task of TASK_POOL) assert.ok(metrics.has(task.metric), task.id);
  for (const achievement of ACHIEVEMENTS) {
    for (const [source] of achievement.goals) assert.ok(source === "level" || metrics.has(source), achievement.id);
  }
  assert.equal(new Set(ACHIEVEMENTS.map((achievement) => achievement.id)).size, ACHIEVEMENTS.length);
});

test("zadanie dnia daje 50 XP i 5 piórek raz; zadanie tygodnia — 3 różne gry", () => {
  let clock = MONDAY;
  const toasts = [];
  const academy = createAcademyState({ now: () => clock, notify: (...args) => toasts.push(args) });
  // Pierwszy dzień tego tygodnia, którego pula ma zadanie typu max (pula losuje się z daty, więc zależy od liczby zadań
  // w TASK_POOL — od P6 Sowiej Farmy poniedziałek ma same zadania „delta”).
  const maxMission = () => academy.snapshot().daily.missions.find((item) => item.type === "max");
  while (!maxMission() && clock < MONDAY + 6 * DAY) clock += DAY;
  const mission = maxMission();
  assert.ok(mission, "w puli dnia jest zadanie typu max");
  assert.equal(academy.record(mission.game, mission.metric, mission.target - 1), true);
  assert.equal(academy.state().xp, 0);
  academy.record(mission.game, mission.metric, mission.target);
  assert.equal(academy.state().xp, 50);
  assert.equal(academy.state().feathers, 5);
  assert.deepEqual(toasts[0], ["Zadanie dnia", mission.label, "+50 XP · +5 piórek"]);
  assert.equal(academy.record(mission.game, mission.metric, mission.target), false, "bez zmiany — bez zapisu");
  assert.equal(academy.state().xp, 50);

  const games = ["runner", "jumper", "sowa3", "ogrody", "szklarnia"].filter((game) => game !== mission.game);
  academy.record(games[0], "test", 1);
  academy.record(games[1], "test", 1);
  const weekly = academy.snapshot().weekly;
  assert.equal(weekly.complete, true);
  assert.equal(academy.state().awards[`weekly:${weekKey(MONDAY)}`], clock);
  assert.equal(academy.state().xp, 50 + 140);
  assert.equal(academy.state().feathers, 5 + 15);

  // Nowy dzień: nowe zadania; nowy tydzień: lista gier od zera.
  clock = MONDAY + 7 * DAY;
  const next = academy.snapshot();
  assert.equal(next.daily.day, "2026-10-12");
  assert.deepEqual(next.weekly.games, []);
});

test("osiągnięcia: postęp z metryk, nagroda raz, a XP z nagrody może od razu dać „Prymuskę”", () => {
  const toasts = [];
  const academy = createAcademyState({ now: () => MONDAY, notify: (...args) => toasts.push(args) });
  const collector = ACHIEVEMENTS.find((item) => item.id === "zbieraczka");
  assert.deepEqual(achievementProgress(collector, { metrics: { leaves: 250 } }).share, 0.25);
  academy.record("runner", "leaves", 999, "add");
  assert.equal(academy.state().achievements.zbieraczka, undefined);
  academy.record("runner", "leaves", 1, "add");
  assert.equal(academy.state().achievements.zbieraczka, MONDAY);
  assert.equal(academy.state().awards["achievement:zbieraczka"], MONDAY);
  assert.ok(toasts.some(([title]) => title === "Osiągnięcie: Zbieraczka liści"));
  const xp = academy.state().xp;
  academy.record("runner", "leaves", 5000, "add");
  assert.equal(academy.state().xp, xp, "nagroda za osiągnięcie tylko raz");

  // Wiele celów („Pierwsze kroki”: wizyty we wszystkich grach).
  for (const game of ["runner", "jumper", "sowa3", "ogrody", "szklarnia"]) {
    academy.record(game, `${game}Visits`, 1, "add");
  }
  assert.equal(academy.state().achievements["pierwsze-kroki"], undefined, "od M5 także Sowie Trójki");
  academy.record("trojki", "trojkiVisits", 1, "add");
  assert.equal(academy.state().achievements["pierwsze-kroki"], undefined, "od F9 także Sowia Farma");
  academy.record("farma", "farmaVisits", 1, "add");
  assert.equal(academy.state().achievements["pierwsze-kroki"], undefined, "od 2026-12-29 także Sowi Pupil");
  academy.record("pupil", "pupilVisits", 1, "add");
  assert.equal(academy.state().achievements["pierwsze-kroki"], MONDAY);
  // Zdobyte przed dodaniem nowej gry zostaje, choć brakuje w niej wizyty.
  const earlier = createAcademyState({
    state: { achievements: { "pierwsze-kroki": 5 }, metrics: { farmaVisits: 1 } },
    now: () => MONDAY,
  });
  earlier.record("runner", "runnerVisits", 1, "add");
  assert.equal(earlier.state().achievements["pierwsze-kroki"], 5);

  // Poziom 10 od 2160 XP: 2100 XP + 80 XP za „Zbieraczkę” → „Prymuska” w tym samym przeliczeniu.
  const near = createAcademyState({ state: { xp: 2100, metrics: {} }, now: () => MONDAY });
  assert.equal(near.snapshot().level, 9);
  near.record("runner", "leaves", 1000, "add");
  assert.equal(near.snapshot().level, 10);
  assert.equal(near.state().achievements.prymuska, MONDAY);
});

test("piórka: wydatek tylko przy wystarczającym saldzie, nagroda dodatkowa raz", () => {
  const academy = createAcademyState({ state: { feathers: 12 }, now: () => MONDAY });
  assert.equal(academy.spend(20), false);
  assert.equal(academy.spend(10), true);
  assert.equal(academy.state().feathers, 2);
  assert.equal(academy.award("gallery:complete", 100, 10, "Kompletna Galeria Sów"), true);
  assert.equal(academy.award("gallery:complete", 100, 10, "Kompletna Galeria Sów"), false);
  assert.equal(academy.state().feathers, 12);
});
