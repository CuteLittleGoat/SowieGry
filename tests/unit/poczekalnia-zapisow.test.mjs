// Poczekalnia zapisów (shared/sowie-cloud.js, 2026-12-29): zmiany, których strona nie zdążyła wysłać przed wyjściem,
// zostają w localStorage, a następna strona pokazuje je od razu i dosyła dokładnie raz — bez cofania nowszego postępu
// z innego telefonu i bez dopisywania czegokolwiek do danych przywróconych z kopii. Test w przeglądarce:
// tests/e2e/telefon/zapis-przy-wyjsciu.spec.js. Od 2026-12-30 także strony, które giną bez uprzedzenia (szkice), i serwer
// spóźniający się z odpowiedzią o niepotwierdzonej rozgrywce. Każdy scenariusz poczekalni działa w dwóch odmianach:
// z blokadami stron (Web Locks — szkice włączone) i bez nich (stara przeglądarka).
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const {
  MemoryBackend,
  createCloud,
  PATHS,
  DEVICE_KEY,
  OUTBOX_KEY,
  OUTBOX_FRESH_MS,
  OUTBOX_WAIT_MS,
  CONFIRM_WAIT_MS,
  CONFIRM_RETRY_MS,
  DRAFT_KEY,
  DRAFT_GAP_MS,
  PAGE_LOCK,
  FRESH_GAP_MS,
  FRESH_WAIT_MS,
  RESTORE_WAIT_MS,
  WRITE_FIELD,
  rebaseWrite,
  storableEntry,
  undelivered,
} = require("../../shared/sowie-cloud.js");

const platform = {
  GAME_REGISTRY: [{ id: "runner", kind: "arcade" }],
  COSMETICS: { none: {}, bow: {} },
  DEFAULT_SETTINGS: { music: true },
  DEFAULT_MISSIONS: {},
  DEFAULT_STATS: { leaves: 0 },
};
const DEVICE = "d-test01";

// Odmiana bieżącego scenariusza: czy przeglądarka ma Web Locks.
let withLocks = true;
function scenario(name, run) {
  for (const locks of [true, false]) {
    test(`${name}${locks ? "" : " (bez Web Locks)"}`, async () => {
      withLocks = locks;
      try {
        await run();
      } finally {
        withLocks = true;
      }
    });
  }
}

const tick = () => new Promise((resolve) => setImmediate(resolve));
// Kilka obrotów pętli zdarzeń (start, migawka meta, dosyłanie, zapisy).
async function settle() {
  for (let index = 0; index < 12; index += 1) await tick();
}

// Zegar testu z odkładanymi zadaniami.
function fakeClock(start = Date.UTC(2026, 11, 29, 10, 0, 0)) {
  let current = start;
  let sequence = 0;
  const tasks = new Map();
  return {
    now: () => current,
    timers: {
      setTimeout(fn, ms) {
        sequence += 1;
        tasks.set(sequence, { at: current + Math.max(0, ms), fn });
        return sequence;
      },
      clearTimeout: (id) => tasks.delete(id),
    },
    async advance(ms) {
      const end = current + ms;
      for (;;) {
        const next = [...tasks.entries()].sort((a, b) => a[1].at - b[1].at)[0];
        if (!next || next[1].at > end) break;
        tasks.delete(next[0]);
        current = next[1].at;
        next[1].fn();
        await settle();
      }
      current = end;
      await settle();
    },
  };
}

// Telefon: jego localStorage przeżywa zmianę strony, a wspólna baza (`memory`) jest też pamięcią podręczną SDK.
function makePhone(memory, { clock = fakeClock(), deviceId = DEVICE } = {}) {
  const map = new Map([[DEVICE_KEY, JSON.stringify({ unlocked: true, deviceId })]]);
  const storage = {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
  };
  const outbox = () => JSON.parse(map.get(OUTBOX_KEY) || "[]");
  const drafts = () => JSON.parse(map.get(DRAFT_KEY) || "[]");
  // Blokady żyjących stron (navigator.locks): strona zwalnia swoje dopiero, gdy znika.
  const held = new Map();
  const state = { full: false };

  // Nowa strona. `gate: false` — migawka meta z serwera nie przychodzi (brama czeka do RESTORE_WAIT_MS); `net: false`
  // — bez sieci; `commit` — co się dzieje z zapisem: "ok", "lost" (strona zginęła przed zapisem), "silent" (zapis
  // doszedł, ale strona się o tym nie dowiedziała), "unconfirmed" (jak "silent", ale zapis jest bezpieczny w pamięci
  // telefonu) albo błąd do zgłoszenia. `cache` — osobna pamięć SDK, `answers: false` — serwer nie odpowiada.
  async function open({ gate = true, net = true, commit = "ok", gameId = null, cache = null, answers = true } = {}) {
    const page = { gate, net, commit, answers, reloads: 0, errors: [], commits: [], reads: [] };
    const listeners = [];
    const stops = [];
    let alive = true;
    let answer = () => {};
    const answered = new Promise((resolve) => (answer = resolve));
    page.answer = () => {
      page.answers = true;
      answer();
      return settle();
    };
    const pageStorage = {
      getItem: storage.getItem,
      setItem(key, value) {
        if (!alive) return;
        if (state.full && [OUTBOX_KEY, DRAFT_KEY].includes(key) && String(value).length > (map.get(key) || "").length) {
          throw new Error("QuotaExceededError");
        }
        storage.setItem(key, value);
      },
    };
    const locks = {
      request(name, callback) {
        held.set(name, page);
        return Promise.resolve(callback({ name }));
      },
      query: async () => ({ held: [...held.keys()].map((name) => ({ name })), pending: [] }),
    };
    const backend = {
      kind: "firestore",
      serverSnapshots: true,
      raw: { projectId: "demo-test" },
      async getDoc(path, source) {
        page.reads.push(`${source}:${path}`);
        if (source === "server" && !page.net) throw new Error("unavailable");
        if (source === "server" && !page.answers) await answered;
        if (source === "cache" && cache) return cache.getDoc(path);
        const data = await memory.getDoc(path);
        // Odpowiedź serwera trafia też do pamięci telefonu (jak w SDK).
        if (source === "server" && cache && data) cache.docs.set(path, structuredClone(data));
        return source === "server" ? shuffled(data) : data;
      },
      async commit(ops) {
        if (page.commit === "lost") return new Promise(() => {});
        if (typeof page.commit === "object") throw page.commit;
        page.commits.push(ops);
        await memory.commit(ops);
        return ["silent", "unconfirmed"].includes(page.commit) ? new Promise(() => {}) : undefined;
      },
      saved: () => (["ok", "unconfirmed"].includes(page.commit) ? tick().then(() => true) : new Promise(() => {})),
      settled: async () => {
        if (!page.answers) await answered;
      },
      query: (...args) => memory.query(...args),
      transact: (...args) => memory.transact(...args),
      subscribe(path, listener) {
        listeners.push([path, listener]);
        stops.push(memory.subscribe(path, listener));
        if (page.gate) page.openGate();
        return stops.at(-1);
      },
    };
    page.openGate = () => {
      setImmediate(async () => {
        for (const [path, listener] of listeners) {
          listener(await memory.getDoc(path), { fromCache: false, pendingWrites: false });
        }
      });
      return settle();
    };
    page.cloud = createCloud({
      platform,
      storage: pageStorage,
      locks: withLocks ? locks : null,
      connect: async () => backend,
      gameId,
      gameKinds: { runner: "arcade", farma: "idle" },
      now: clock.now,
      timers: { ...clock.timers, setTimeout: (fn, ms) => clock.timers.setTimeout(() => alive && fn(), ms) },
      reload: () => (page.reloads += 1),
      isOnline: () => page.net,
      logError: (...args) => page.errors.push(args.map(String).join(" ")),
    });
    // Wyjście ze strony: od tej chwili nic już nie trafi z niej do bazy i nic do niej nie dochodzi.
    page.leave = () => {
      page.cloud.suspend({ closing: true });
      page.die();
    };
    // Przeglądarka zabija stronę bez uprzedzenia: żadnego zdarzenia, tylko blokady się zwalniają.
    page.die = () => {
      alive = false;
      page.commit = "lost";
      stops.forEach((stop) => stop());
      for (const [name, owner] of held) if (owner === page) held.delete(name);
    };
    await page.cloud.ready;
    await settle();
    return page;
  }
  return { open, outbox, drafts, clock, map, state, device: () => JSON.parse(map.get(DEVICE_KEY)) };
}

// Baza gracza: meta, profil i farma.
async function seeded(profile = {}) {
  const memory = new MemoryBackend();
  await memory.commit([
    { type: "set", path: PATHS.meta, data: { schemaVersion: 1 } },
    {
      type: "set",
      path: PATHS.profile,
      data: { schemaVersion: 1, name: "Sowa", academy: { xp: 100, feathers: 10 }, stats: { leaves: 5 }, ...profile },
    },
    { type: "set", path: PATHS.game("farma"), data: { rev: 7, state: '{"dzien":12}', deviceId: DEVICE } },
  ]);
  return memory;
}

// Serwer Firestore oddaje pola obiektów w innej kolejności, niż zapisała je strona — tu zawsze odwrotnie.
function shuffled(value) {
  if (Array.isArray(value)) return value.map(shuffled);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .reverse()
      .map(([key, entry]) => [key, shuffled(entry)]),
  );
}

const wear = (page, skin) =>
  page.cloud.updateProfile((profile) => {
    profile.shop = { ...(profile.shop || {}), wyglad: { skorka: skin } };
  });
const profileOf = (memory) => memory.getDoc(PATHS.profile);

scenario(
  "wyjście, zanim otworzy się brama zapisów: następna strona pokazuje zmianę od razu i dosyła ją raz",
  async () => {
    const memory = await seeded();
    const phone = makePhone(memory);
    const first = await phone.open({ gate: false });
    wear(first, "skorka:noir");
    first.cloud.submitRun("runner", { score: 900, leaves: 3 });
    first.cloud.increment("stats.leaves", 3);
    first.leave();
    assert.equal((await profileOf(memory)).shop, undefined, "do bazy nic nie zdążyło trafić");
    assert.equal(phone.outbox().length, 1);

    const second = await phone.open({ gate: false, gameId: "runner" });
    assert.equal(second.cloud.profile().shop.wyglad.skorka, "skorka:noir");
    assert.equal(second.cloud.profile().stats.leaves, 8);
    assert.equal(second.cloud.game("runner").top10.arcade[0].score, 900);
    assert.equal((await profileOf(memory)).shop, undefined, "dosyłanie też czeka na bramę");
    await second.openGate();
    const saved = await profileOf(memory);
    assert.equal(saved.shop.wyglad.skorka, "skorka:noir");
    assert.equal(saved.stats.leaves, 8);
    assert.equal(saved.records.runner.runs, 1);
    assert.equal(saved.records.runner.arcade.bestScore, 900);
    assert.equal((await memory.query(PATHS.history("runner"))).length, 1);
    assert.deepEqual(phone.outbox(), []);

    const third = await phone.open();
    assert.equal(third.commits.length, 0, "dosłanej paczki nikt nie wysyła drugi raz");
    assert.equal(third.cloud.profile().stats.leaves, 8);
    assert.deepEqual([...first.errors, ...second.errors, ...third.errors], []);
  },
);

scenario("otwarta brama też nie wystarczy: zmiana czekająca na zapis za 30 s zostaje w poczekalni", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const first = await phone.open();
  wear(first, "skorka:noir");
  await phone.clock.advance(7000);
  first.leave();
  assert.equal((await profileOf(memory)).shop, undefined);
  await phone.open();
  assert.equal((await profileOf(memory)).shop.wyglad.skorka, "skorka:noir");
});

scenario("trzy szybkie strony pod rząd: wszystko dochodzi po kolei, wygrywa ostatni strój, liczniki raz", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  for (const skin of ["skorka:zlota", null, "skorka:noir"]) {
    const page = await phone.open({ gate: false });
    wear(page, skin);
    page.cloud.submitRun("runner", { score: 100 });
    page.leave();
  }
  assert.equal(phone.outbox().length, 3);
  const last = await phone.open();
  const saved = await profileOf(memory);
  assert.equal(saved.shop.wyglad.skorka, "skorka:noir");
  assert.equal(saved.records.runner.runs, 3);
  assert.equal((await memory.getDoc(PATHS.game("runner"))).historyCount, 3);
  assert.equal(last.commits.length, 3);
  assert.deepEqual(phone.outbox(), []);
});

scenario("zmiany nowej strony czekają, aż dojdą zmiany z poprzedniej (zdjęty strój nie wraca)", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const first = await phone.open({ gate: false });
  wear(first, "skorka:noir");
  first.leave();
  const second = await phone.open({ gate: false });
  wear(second, null);
  let done = false;
  second.cloud.flush().then(() => (done = true));
  await settle();
  assert.equal(done, false);
  await second.openGate();
  assert.equal(done, true);
  assert.equal((await profileOf(memory)).shop.wyglad.skorka, null);
});

scenario("tło: zapis idzie do bazy, a do potwierdzenia jest też w poczekalni; potem znika", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const page = await phone.open();
  page.cloud.submitRun("runner", { score: 50 });
  await settle();
  wear(page, "skorka:noir");
  page.cloud.suspend();
  assert.equal(phone.outbox().length, 1, "od razu, zanim baza odpowie");
  await settle();
  assert.equal((await profileOf(memory)).shop.wyglad.skorka, "skorka:noir");
  assert.deepEqual(phone.outbox(), []);
});

scenario(
  "strona zginęła w trakcie zapisu: numer paczki w profilu mówi, czy doszła — licznik rośnie dokładnie raz",
  async () => {
    for (const commit of ["silent", "lost"]) {
      const memory = await seeded();
      const phone = makePhone(memory);
      const page = await phone.open({ commit });
      page.cloud.submitRun("runner", { score: 50 });
      page.cloud.suspend();
      await settle();
      page.leave();
      assert.equal(phone.outbox().length, 1, commit);
      assert.equal((await profileOf(memory)).records?.runner?.runs, commit === "silent" ? 1 : undefined);
      const next = await phone.open();
      const saved = await profileOf(memory);
      assert.equal(saved.records.runner.runs, 1, commit);
      assert.equal((await memory.query(PATHS.history("runner"))).length, 1, commit);
      assert.equal(next.cloud.profile().records.runner.runs, 1, commit);
      assert.deepEqual(phone.outbox(), [], commit);
      assert.match(saved[WRITE_FIELD][DEVICE], /^z-/);
    }
  },
);

// Rozgrywka doszła do bazy, ale strona wyszła przed potwierdzeniem. SDK wysyła ją drugi raz, reguły odmawiają (wpis
// historii wolno tylko utworzyć) i SDK cofa paczkę w pamięci telefonu: `cache` ma stan sprzed rozgrywki.
async function unconfirmedRun() {
  const game = PATHS.game("runner");
  const old = { score: 50, at: 1, difficulty: "arcade" };
  const memory = await seeded();
  await memory.commit([{ type: "set", path: game, data: { top10: { arcade: [old] }, historyCount: 1 } }]);
  const cache = new MemoryBackend();
  for (const path of [PATHS.meta, PATHS.profile, game]) {
    await cache.commit([{ type: "set", path, data: await memory.getDoc(path) }]);
  }
  const phone = makePhone(memory);
  const page = await phone.open({ gameId: "runner", commit: "unconfirmed" });
  page.cloud.submitRun("runner", { score: 100 });
  await settle();
  page.leave();
  assert.deepEqual(phone.outbox(), [], "paczka jest już bezpieczna w pamięci SDK");
  assert.deepEqual(Object.keys(phone.device().bezPotwierdzenia).sort(), [PATHS.profile, game].sort());
  const scores = async () => (await memory.getDoc(game)).top10.arcade.map((row) => row.score);
  return { memory, cache, phone, game, scores };
}

scenario(
  "rozgrywka bez potwierdzenia: następna strona czyta z serwera, a z cofniętej pamięci nie ginie wynik z top 10",
  async () => {
    const { memory, cache, phone, game, scores } = await unconfirmedRun();
    // Dziupla: profil od razu dobry, a dokument gry sprawdzony w tle (bez Web Locks poczeka na grę).
    const menu = await phone.open({ cache });
    assert.equal(menu.cloud.profile().records.runner.runs, 1);
    assert.deepEqual(Object.keys(phone.device().bezPotwierdzenia), withLocks ? [] : [game]);
    menu.leave();
    const page = await phone.open({ cache, gameId: "runner" });
    assert.deepEqual(
      (await page.cloud.topRuns("runner")).map((row) => row.score),
      [100, 50],
    );
    assert.deepEqual(phone.device().bezPotwierdzenia, {});
    page.cloud.submitRun("runner", { score: 300 });
    await settle();
    assert.deepEqual(await scores(), [300, 100, 50]);
    assert.equal((await profileOf(memory)).records.runner.runs, 2);
    assert.deepEqual(phone.device().bezPotwierdzenia, {}, "potwierdzona rozgrywka od razu znika z listy");
    // Zwykły start (wszystko potwierdzone): jak dawniej z pamięci telefonu, bez czekania na serwer (ten nie odpowiada).
    const next = await phone.open({ gameId: "runner", answers: false });
    assert.equal(next.cloud.isReady(), true);
    assert.equal(
      next.reads.find((read) => read.endsWith(game)),
      `cache:${game}`,
    );
  },
);

scenario(
  "rozgrywka bez potwierdzenia: bez sieci albo odpowiedzi strona i tak startuje, a następna pyta jeszcze raz",
  async () => {
    const { cache, phone, game } = await unconfirmedRun();
    const offline = await phone.open({ cache, net: false, gameId: "runner" });
    assert.equal(offline.cloud.isReady(), true);
    offline.leave();
    // Serwer milczy: jedno czekanie (profil), dokument gry już bez czekania.
    let slow = null;
    const opening = phone.open({ cache, answers: false, gameId: "runner" }).then((page) => (slow = page));
    await settle();
    assert.equal(slow, null, "strona czeka na serwer");
    await phone.clock.advance(CONFIRM_WAIT_MS);
    await opening;
    assert.equal(slow.cloud.isReady(), true);
    assert.equal(slow.reads.includes(`server:${game}`), false);
    slow.leave();
    assert.deepEqual(Object.keys(phone.device().bezPotwierdzenia).sort(), [PATHS.profile, game].sort());
    const page = await phone.open({ cache, gameId: "runner" });
    assert.equal(page.cloud.profile().records.runner.runs, 1);
    assert.deepEqual(phone.device().bezPotwierdzenia, {});
  },
);

scenario(
  "w międzyczasie grał inny telefon: nowszy postęp się nie cofa, a piórka, rekordy i top 10 się sumują",
  async () => {
    const memory = await seeded({ shop: { wyglad: { skorka: "skorka:zlota" } }, gallery: { favorite: "owl-01" } });
    const phone = makePhone(memory);
    const page = await phone.open({ gate: false, gameId: "farma" });
    wear(page, "skorka:noir");
    page.cloud.updateProfile((profile) => {
      profile.academy.xp += 15;
      profile.academy.feathers += 5;
      profile.gallery = { ...profile.gallery, favorite: "owl-07" };
    });
    page.cloud.submitRun("runner", { score: 700 });
    page.cloud.saveGameState("farma", { dzien: 12, stare: true }, { immediate: true });
    page.leave();

    const other = await makePhone(memory, { deviceId: "d-drugi1" }).open({ gameId: "farma" });
    wear(other, "skorka:burza");
    other.cloud.updateProfile((profile) => {
      profile.academy.xp += 400;
      profile.academy.feathers -= 8;
    });
    other.cloud.submitRun("runner", { score: 950 });
    other.cloud.saveGameState("farma", { dzien: 20 }, { immediate: true });
    await other.cloud.flush();

    await phone.clock.advance(3 * 24 * 60 * 60_000);
    await phone.open();
    const saved = await profileOf(memory);
    assert.equal(saved.academy.xp, 515);
    assert.equal(saved.academy.feathers, 7);
    assert.equal(saved.shop.wyglad.skorka, "skorka:burza", "wybór z innego telefonu jest nowszy");
    assert.equal(saved.gallery.favorite, "owl-07", "pola, którego nikt inny nie ruszył, dochodzi");
    assert.equal(saved.records.runner.arcade.bestScore, 950);
    assert.equal(saved.records.runner.runs, 2);
    const runner = await memory.getDoc(PATHS.game("runner"));
    assert.deepEqual(
      runner.top10.arcade.map((row) => row.score),
      [950, 700],
    );
    assert.equal(runner.historyCount, 2);
    assert.equal((await memory.getDoc(PATHS.game("farma"))).state, '{"dzien":20}');
    assert.deepEqual(phone.outbox(), []);
  },
);

scenario(
  "odświeżenie profilu z serwera: niezapisane zmiany strony zostają, a postęp z innego telefonu się nie cofa",
  async () => {
    const memory = await seeded({ gallery: { unlocked: ["owl-01"] } });
    const phone = makePhone(memory);
    await (await phone.open()).cloud.flush();
    // Pamięć telefonu z tej chwili; potem gra inny telefon.
    const cache = new MemoryBackend();
    for (const path of [PATHS.meta, PATHS.profile]) {
      await cache.commit([{ type: "set", path, data: await memory.getDoc(path) }]);
    }
    const before = memory.commits.length;
    await memory.commit([
      {
        type: "set",
        path: PATHS.profile,
        data: { academy: { xp: 500, feathers: 2 }, stats: { leaves: 50 }, gallery: { unlocked: ["owl-01", "owl-09"] } },
      },
    ]);
    // Serwer odpowiada dopiero, gdy strona ma już własne zmiany (Akademia dopisuje je zaraz po otwarciu).
    const real = memory.getDoc.bind(memory);
    let answer = null;
    const wait = new Promise((resolve) => (answer = resolve));
    memory.getDoc = async (path) => {
      if (path === PATHS.profile) await wait;
      return real(path);
    };
    const page = await phone.open({ cache });
    const reloaded = [];
    page.cloud.onProfileReload((profile) => reloaded.push(profile.academy.xp));
    assert.equal(page.cloud.profile().academy.xp, 100);
    page.cloud.updateProfile((profile) => {
      profile.academy.xp += 10;
      profile.academy.metrics = { ...profile.academy.metrics, wizyty: 1 };
      profile.gallery.unlocked = [...profile.gallery.unlocked, "owl-05"];
    });
    page.cloud.increment("stats.leaves", 4);
    answer();
    await settle();
    assert.deepEqual(reloaded, [510]);
    assert.equal(page.cloud.profile().stats.leaves, 54);
    await page.cloud.flush();
    const saved = await real(PATHS.profile);
    assert.equal(saved.academy.xp, 510);
    assert.equal(saved.academy.feathers, 2);
    assert.equal(saved.academy.metrics.wizyty, 1);
    assert.equal(saved.stats.leaves, 54);
    assert.deepEqual(saved.gallery.unlocked, ["owl-01", "owl-09", "owl-05"]);
    assert.equal(memory.commits.length, before + 2);
  },
);

scenario(
  "listy obiektów (półka w Dziupli, zadania gry): inna kolejność pól z serwera to nie cudza zmiana",
  async () => {
    const memory = await seeded({
      dziupla: { polka: [{ id: "roslinka", miejsce: 1 }] },
      gallery: { lista: [{ a: 1, b: 2 }] },
    });
    const phone = makePhone(memory);
    await (await phone.open()).cloud.flush();
    const page = await phone.open({ gate: false });
    page.cloud.updateProfile((profile) => {
      profile.dziupla.polka = [
        { id: "roslinka", miejsce: 2 },
        { id: "lampka", miejsce: 1 },
      ];
    });
    page.leave();
    const next = await phone.open();
    let reloads = 0;
    next.cloud.onProfileReload(() => (reloads += 1));
    await settle();
    assert.deepEqual((await profileOf(memory)).dziupla.polka, [
      { id: "roslinka", miejsce: 2 },
      { id: "lampka", miejsce: 1 },
    ]);
    assert.equal(reloads, 0);
  },
);

scenario(
  "odświeżenie bez zmian na serwerze (jeden telefon): profil strony i jej moduły zostają nietknięte",
  async () => {
    const memory = await seeded();
    const phone = makePhone(memory);
    await (await phone.open()).cloud.flush();
    const page = await phone.open();
    const profile = page.cloud.profile();
    let reloads = 0;
    page.cloud.onProfileReload(() => (reloads += 1));
    await settle();
    assert.equal(page.cloud.profile(), profile);
    assert.equal(reloads, 0);
  },
);

scenario("gra idle: stan farmy dochodzi po szybkim wyjściu, także po wyborze „zostaję przy swoim”", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const page = await phone.open({ gate: false, gameId: "farma" });
  page.cloud.saveGameState("farma", { dzien: 13 }, { summary: { dzien: 13 } });
  page.leave();
  const next = await phone.open({ gate: false, gameId: "farma" });
  assert.deepEqual(await next.cloud.loadGameState("farma"), { dzien: 13 });
  await next.openGate();
  let farm = await memory.getDoc(PATHS.game("farma"));
  assert.equal(farm.state, '{"dzien":13}');
  assert.equal(farm.rev, 8);
  assert.equal((await profileOf(memory)).records.farma.dzien, 13);

  // Inny telefon zapisał dzień 30; gracz zostaje przy swojej farmie i szybko wychodzi.
  next.cloud.onConflict(({ decide }) => decide(false));
  await memory.commit([
    { type: "set", path: PATHS.game("farma"), data: { rev: 40, state: '{"dzien":30}', deviceId: "d-drugi1" } },
  ]);
  await settle();
  next.cloud.saveGameState("farma", { dzien: 14 });
  next.leave();
  await phone.open();
  farm = await memory.getDoc(PATHS.game("farma"));
  assert.equal(farm.state, '{"dzien":14}');
  assert.equal(farm.rev, 41);
});

scenario("przywrócenie kopii: zmiany sprzed przywrócenia nie trafiają do przywróconych danych", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const page = await phone.open({ gate: false });
  wear(page, "skorka:noir");
  page.leave();
  await memory.commit([
    { type: "set", path: PATHS.meta, data: { przywrocenie: { id: "p-abc", stan: "gotowe", at: 1 } } },
  ]);
  const next = await phone.open();
  assert.equal(next.reloads, 1);
  assert.equal(next.commits.length, 0);
  const again = await phone.open();
  assert.equal(again.cloud.profile().shop, undefined);
  assert.equal((await profileOf(memory)).shop, undefined);
  assert.deepEqual(phone.outbox(), []);

  // Brama otwarta po czasie (migawka meta jeszcze nie przyszła): serwer pokazuje nowe przywrócenie → nic nie idzie.
  wear(again, "skorka:zlota");
  again.leave();
  await memory.commit([
    { type: "set", path: PATHS.meta, data: { przywrocenie: { id: "p-def", stan: "trwa", at: phone.clock.now() } } },
  ]);
  const late = await phone.open({ gate: false });
  await phone.clock.advance(RESTORE_WAIT_MS);
  assert.equal(late.commits.length, 0);
  assert.equal((await profileOf(memory)).shop, undefined);
});

scenario("bez sieci: świeże zmiany idą do kolejki SDK, starsze czekają na porównanie z serwerem", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const page = await phone.open({ gate: false, net: false });
  wear(page, "skorka:noir");
  page.leave();
  const next = await phone.open({ gate: false, net: false });
  await phone.clock.advance(RESTORE_WAIT_MS);
  assert.equal((await profileOf(memory)).shop.wyglad.skorka, "skorka:noir");
  wear(next, "skorka:zlota");
  next.leave();

  await phone.clock.advance(OUTBOX_FRESH_MS + 60_000);
  const old = await phone.open({ gate: false, net: false });
  await phone.clock.advance(RESTORE_WAIT_MS);
  assert.equal(old.cloud.profile().shop.wyglad.skorka, "skorka:zlota", "strona i tak pokazuje zmianę");
  assert.equal((await profileOf(memory)).shop.wyglad.skorka, "skorka:noir");
  assert.equal(phone.outbox().length, 1);
  // Zapisy tej strony nie czekają na sieć.
  old.cloud.increment("stats.leaves", 2, { delayMs: 0 });
  await phone.clock.advance(1);
  assert.equal((await profileOf(memory)).stats.leaves, 7);
  // Wraca sieć.
  old.net = true;
  old.cloud.resume();
  await settle();
  assert.equal((await profileOf(memory)).shop.wyglad.skorka, "skorka:zlota");
  assert.deepEqual(phone.outbox(), []);
});

scenario("serwer nie odpowiada: po czasie OUTBOX_WAIT_MS zapisy strony ruszają dalej", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const first = await phone.open({ gate: false });
  wear(first, "skorka:noir");
  first.leave();
  const second = await phone.open({ gate: false });
  // Odczyt z serwera wisi bez końca, pamięć telefonu działa.
  const real = memory.getDoc.bind(memory);
  let hang = true;
  memory.getDoc = (path) => (hang ? new Promise(() => {}) : real(path));
  let done = false;
  second.cloud.flush().then(() => (done = true));
  await phone.clock.advance(RESTORE_WAIT_MS);
  assert.equal(done, false);
  hang = false;
  await phone.clock.advance(OUTBOX_WAIT_MS);
  assert.equal(done, true);
  assert.equal((await profileOf(memory)).shop.wyglad.skorka, "skorka:noir");
});

scenario(
  "nieudany zapis: odrzucony przez reguły odpada, przerwany wraca do poczekalni i dochodzi później",
  async () => {
    for (const [code, expected] of [
      ["permission-denied", undefined],
      ["unavailable", "skorka:noir"],
    ]) {
      const memory = await seeded();
      const phone = makePhone(memory);
      const page = await phone.open({ commit: Object.assign(new Error(code), { code }) });
      wear(page, "skorka:noir");
      await page.cloud.flush();
      assert.equal(page.cloud.status(), "blad");
      assert.equal(page.errors.length, 1);
      page.leave();
      const next = await phone.open();
      assert.equal((await profileOf(memory)).shop?.wyglad?.skorka, expected, code);
      assert.deepEqual(next.errors, []);
      assert.deepEqual(phone.outbox(), []);
    }
  },
);

scenario("nowy gracz: zmiany z pierwszej, zbyt krótkiej wizyty dochodzą, gdy profil jeszcze nie powstał", async () => {
  const memory = new MemoryBackend();
  const phone = makePhone(memory);
  const page = await phone.open({ gate: false, commit: "lost" });
  wear(page, "skorka:noir");
  page.cloud.increment("stats.leaves", 4);
  page.leave();
  const next = await phone.open();
  assert.equal(next.cloud.profile().stats.leaves, 4);
  const saved = await profileOf(memory);
  assert.equal(saved.shop.wyglad.skorka, "skorka:noir");
  assert.equal(saved.stats.leaves, 4);
  assert.equal(saved.name, "Sowa");
});

scenario(
  "poczekalnia innej bazy i uszkodzony wpis: nietknięte i bez błędu; bez zmian klucz w ogóle nie powstaje",
  async () => {
    const memory = await seeded();
    const phone = makePhone(memory);
    const page = await phone.open();
    // Pierwsza strona dopisuje do profilu testu wartości domyślne.
    await page.cloud.flush();
    page.leave();
    assert.deepEqual(phone.outbox(), []);
    if (!withLocks) assert.equal(phone.map.has(OUTBOX_KEY), false);
    assert.equal(phone.map.has(DRAFT_KEY), false);

    const foreign = { id: "z-obca-1", at: 1, kopia: "", baza: "demo-inna", ops: [], przed: {} };
    phone.map.set(OUTBOX_KEY, JSON.stringify([foreign, null, { id: 5 }]));
    const next = await phone.open();
    assert.equal(next.commits.length, 0);
    wear(next, "skorka:noir");
    next.leave();
    assert.deepEqual(
      phone.outbox().map((entry) => entry.baza),
      ["demo-inna", "demo-test"],
    );
    await phone.open();
    assert.deepEqual(phone.outbox(), [foreign]);

    phone.map.set(OUTBOX_KEY, "{zepsute");
    const broken = await phone.open();
    assert.deepEqual(broken.errors, []);
  },
);

// --- 2026-12-30: strony, które giną bez uprzedzenia (szkice) ---------------------------------------------

test("strona ginie bez uprzedzenia zaraz po zmianie: następna pokazuje ją i dosyła raz", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const first = await phone.open({ gameId: "farma" });
  wear(first, "skorka:noir");
  first.cloud.increment("stats.leaves", 3);
  first.cloud.saveGameState("farma", { dzien: 13 });
  await tick();
  first.die();
  assert.equal(phone.outbox().length, 0);
  assert.equal(phone.drafts().length, 1, "zmiany są w szkicu, choć strona nic nie zdążyła zrobić przy wyjściu");
  assert.equal((await profileOf(memory)).shop, undefined);

  const second = await phone.open({ gate: false });
  assert.equal(second.cloud.profile().shop.wyglad.skorka, "skorka:noir");
  assert.equal(second.cloud.profile().stats.leaves, 8);
  assert.deepEqual([phone.drafts().length, phone.outbox().length], [0, 1], "szkic trafił do poczekalni");
  second.die();
  const third = await phone.open();
  const saved = await profileOf(memory);
  assert.equal(saved.shop.wyglad.skorka, "skorka:noir");
  assert.equal(saved.stats.leaves, 8);
  assert.equal((await memory.getDoc(PATHS.game("farma"))).state, '{"dzien":13}');
  assert.deepEqual([phone.drafts(), phone.outbox()], [[], []]);
  const fourth = await phone.open();
  assert.equal(fourth.commits.length, 0);
  assert.equal((await profileOf(memory)).stats.leaves, 8);
  assert.deepEqual(
    [first, second, third, fourth].flatMap((page) => page.errors),
    [],
  );
});

test("szkic: pierwsza zmiana od razu, kolejne najwyżej raz na DRAFT_GAP_MS i zawsze w całości", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const page = await phone.open();
  let writes = 0;
  const set = phone.map.set.bind(phone.map);
  phone.map.set = (key, value) => {
    if (key === DRAFT_KEY) writes += 1;
    return set(key, value);
  };
  const leaves = () => phone.drafts()[0]?.ops[0].data.stats.leaves.n;
  page.cloud.increment("stats.leaves", 1);
  await tick();
  assert.equal(leaves(), undefined, "sam licznik czeka na wolną chwilę");
  await phone.clock.advance(1);
  assert.equal(leaves(), 1);
  for (let index = 0; index < 20; index += 1) page.cloud.increment("stats.leaves", 1);
  await tick();
  assert.equal(leaves(), 1, "świeży szkic czeka");
  await phone.clock.advance(DRAFT_GAP_MS);
  assert.equal(leaves(), 21);
  assert.equal(writes, 2);
  await phone.clock.advance(5 * DRAFT_GAP_MS);
  assert.equal(writes, 2, "bez zmian szkic się nie zapisuje");
  // Zwykły zapis po 30 s: szkic znika, a w bazie wszystko jest raz.
  await phone.clock.advance(30_000);
  assert.deepEqual([phone.drafts(), phone.outbox()], [[], []]);
  assert.equal((await profileOf(memory)).stats.leaves, 26);
});

test("szkicu żyjącej strony nikt nie rusza; gdy zniknie, przejmuje go następna", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const first = await phone.open();
  first.cloud.increment("stats.leaves", 3);
  await phone.clock.advance(1);
  const second = await phone.open();
  second.cloud.increment("stats.leaves", 10);
  await phone.clock.advance(1);
  assert.equal(phone.drafts().length, 2);
  assert.equal(second.cloud.profile().stats.leaves, 15);
  await second.cloud.flush();
  assert.equal((await profileOf(memory)).stats.leaves, 15);
  assert.equal(phone.drafts().length, 1, "druga karta skreśla tylko swój szkic");
  await first.cloud.flush();
  assert.equal((await profileOf(memory)).stats.leaves, 18);
  first.cloud.increment("stats.leaves", 2);
  await phone.clock.advance(DRAFT_GAP_MS);
  first.die();
  await phone.open();
  assert.equal((await profileOf(memory)).stats.leaves, 20);
  assert.deepEqual([phone.drafts(), phone.outbox()], [[], []]);
});

test("strona ginie w chwili zapisu: paczka jest już w poczekalni, a rozgrywka liczy się raz", async () => {
  for (const commit of ["lost", "silent"]) {
    const memory = await seeded();
    const phone = makePhone(memory);
    const page = await phone.open({ commit });
    page.cloud.submitRun("runner", { score: 900, leaves: 3 });
    await settle();
    page.die();
    assert.deepEqual([phone.drafts().length, phone.outbox().length], [0, 1], commit);
    const next = await phone.open();
    const saved = await profileOf(memory);
    assert.equal(saved.records.runner.runs, 1, commit);
    assert.equal((await memory.query(PATHS.history("runner"))).length, 1, commit);
    assert.equal(next.cloud.profile().records.runner.runs, 1, commit);
    assert.deepEqual([phone.drafts(), phone.outbox()], [[], []], commit);
  }
});

test("szkic sprzed przywrócenia kopii odpada, a szkic innej bazy zostaje nietknięty", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const page = await phone.open();
  wear(page, "skorka:noir");
  await tick();
  page.die();
  const foreign = { id: "z-obca-1", at: 1, kopia: "", baza: "demo-inna", ops: [], przed: {} };
  phone.map.set(DRAFT_KEY, JSON.stringify([foreign, null, { id: 5 }, ...phone.drafts()]));
  phone.map.set(DEVICE_KEY, JSON.stringify({ ...phone.device(), przywrocenie: "p-abc" }));
  await memory.commit([
    { type: "set", path: PATHS.meta, data: { przywrocenie: { id: "p-abc", stan: "gotowe", at: 1 } } },
  ]);
  const next = await phone.open();
  assert.equal(next.cloud.profile().shop, undefined);
  assert.equal((await profileOf(memory)).shop, undefined);
  assert.deepEqual([phone.drafts(), phone.outbox()], [[foreign], []]);

  phone.map.set(DRAFT_KEY, "{zepsute");
  assert.deepEqual((await phone.open()).errors, []);
});

test("pełna pamięć telefonu: zapis idzie zwykłą drogą, a szkic, którego nie da się przenieść, nie dochodzi dwa razy", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const first = await phone.open();
  first.cloud.increment("stats.leaves", 3);
  await phone.clock.advance(1);
  first.die();
  phone.state.full = true;
  const second = await phone.open();
  second.cloud.increment("stats.leaves", 10);
  await phone.clock.advance(1);
  await second.cloud.flush();
  assert.equal((await profileOf(memory)).stats.leaves, 15);
  assert.equal(phone.drafts().length, 1, "szkic poprzedniej strony czeka na miejsce");
  second.leave();
  phone.state.full = false;
  await phone.open();
  assert.equal((await profileOf(memory)).stats.leaves, 18);
  await phone.open();
  assert.equal((await profileOf(memory)).stats.leaves, 18);
});

test("bez Web Locks albo z zepsutymi: strona działa jak dawniej, szkiców nie ma", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  withLocks = false;
  const page = await phone.open();
  withLocks = true;
  wear(page, "skorka:noir");
  await phone.clock.advance(DRAFT_GAP_MS);
  assert.equal(phone.map.has(DRAFT_KEY), false);
  await phone.clock.advance(30_000);
  assert.equal((await profileOf(memory)).shop.wyglad.skorka, "skorka:noir");
  assert.equal(PAGE_LOCK, "sowiegry:strona:");
});

// Losowe życie telefonu: strony giną w dowolnej chwili, wychodzą zwyczajnie albo żyją obok siebie. Każda zmiana ma własny
// licznik: po wszystkim musi mieć wartość 1 (0 tylko wtedy, gdy strona zginęła przed upływem DRAFT_GAP_MS od zmiany).
test("losowe śmierci stron: żadna zmiana starsza niż DRAFT_GAP_MS nie ginie i żadna nie liczy się dwa razy", async () => {
  let seed = 20261230;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const pick = (list) => list[Math.floor(random() * list.length)];
  let fresh = 0;
  let total = 0;
  for (let round = 0; round < 40; round += 1) {
    const memory = await seeded();
    const phone = makePhone(memory);
    const changes = [];
    let runs = 0;
    for (let index = 0; index < 10; index += 1) {
      const page = await phone.open({ gate: random() < 0.7, commit: pick(["ok", "ok", "lost", "silent"]) });
      const mine = [];
      for (let step = Math.floor(random() * 6); step > 0; step -= 1) {
        const key = `z${changes.length + mine.length}`;
        mine.push({ key, at: phone.clock.now() });
        page.cloud.increment(`stats.${key}`, 1);
        if (random() < 0.15) {
          page.cloud.submitRun("runner", { score: 1 + runs });
          runs += 1;
        }
        if (random() < 0.2) page.cloud.flush();
        if (random() < 0.7) await phone.clock.advance(Math.floor(random() * 2500));
      }
      await settle();
      const dies = random() < 0.7;
      if (dies) page.die();
      else page.leave();
      for (const change of mine) change.safe = !dies || phone.clock.now() - change.at >= DRAFT_GAP_MS;
      changes.push(...mine);
      assert.deepEqual(page.errors, []);
    }
    const last = await phone.open();
    await last.cloud.flush();
    const { stats, records } = await profileOf(memory);
    for (const { key, safe } of changes) {
      const value = stats[key] || 0;
      assert.ok(value === 1 || (value === 0 && !safe), `runda ${round}, ${key}: ${value}, bezpieczna: ${safe}`);
      if (!value) fresh += 1;
    }
    total += changes.length;
    assert.equal(records?.runner?.runs || 0, runs, `runda ${round}: rozgrywki`);
    assert.equal((await memory.query(PATHS.history("runner"), { limit: 99 })).length, runs);
    assert.deepEqual([phone.drafts(), phone.outbox()], [[], []]);
  }
  assert.ok(total > 700 && fresh < total * 0.15, `${fresh} z ${total}`);
});

// --- 2026-12-30: serwer spóźnia się z odpowiedzią o niepotwierdzonej rozgrywce ------------------------------

// Gra otwarta z cofniętej pamięci, bo serwer milczy dłużej niż CONFIRM_WAIT_MS; gracz kończy następną rozgrywkę.
async function slowServerRun() {
  const run = await unconfirmedRun();
  const opening = run.phone.open({ cache: run.cache, answers: false, gameId: "runner" });
  await settle();
  await run.phone.clock.advance(CONFIRM_WAIT_MS);
  const page = await opening;
  assert.deepEqual(
    (await page.cloud.topRuns("runner")).map((row) => row.score),
    [50],
    "strona pokazuje na razie pamięć telefonu",
  );
  page.cloud.submitRun("runner", { score: 300 });
  await settle();
  assert.equal(page.commits.length, 0, "zapis czeka na odpowiedź serwera");
  return { ...run, page };
}

test("spóźniony serwer: następna rozgrywka czeka na odpowiedź i nie kasuje wyniku z top 10", async () => {
  const { memory, phone, scores, page } = await slowServerRun();
  assert.equal(phone.drafts().length, 1, "czekająca rozgrywka jest bezpieczna");
  await page.answer();
  assert.deepEqual(await scores(), [300, 100, 50]);
  assert.deepEqual(
    (await page.cloud.topRuns("runner")).map((row) => row.score),
    [300, 100, 50],
  );
  const saved = await profileOf(memory);
  assert.equal(saved.records.runner.runs, 2);
  assert.equal(saved.records.runner.arcade.bestScore, 300);
  assert.equal(page.cloud.profile().records.runner.runs, 2);
  assert.equal((await memory.getDoc(PATHS.game("runner"))).historyCount, 3);
  assert.deepEqual([phone.drafts(), phone.outbox(), phone.device().bezPotwierdzenia], [[], [], {}]);
  assert.deepEqual(page.errors, []);
});

test("spóźniony serwer, a strona wychodzi albo ginie: następne strony dosyłają rozgrywkę dopiero po porównaniu", async () => {
  for (const end of ["leave", "die"]) {
    const { memory, cache, phone, scores, page } = await slowServerRun();
    page[end]();
    assert.equal(phone.drafts().length + phone.outbox().length, 1, end);
    const offline = await phone.open({ cache, net: false });
    assert.equal(offline.cloud.profile().records.runner.runs, 1, "cofnięty profil i czekająca rozgrywka");
    assert.deepEqual(await scores(), [100, 50], end);
    offline.leave();
    await phone.open({ cache });
    assert.deepEqual(await scores(), [300, 100, 50], end);
    assert.equal((await profileOf(memory)).records.runner.runs, 2, end);
    assert.deepEqual([phone.drafts(), phone.outbox()], [[], []], end);
  }
});

test("spóźniony serwer i pełna pamięć telefonu: zapis nie czeka, idzie jak dawniej", async () => {
  const run = await unconfirmedRun();
  run.phone.state.full = true;
  const opening = run.phone.open({ cache: run.cache, answers: false, gameId: "runner" });
  await settle();
  await run.phone.clock.advance(CONFIRM_WAIT_MS);
  const page = await opening;
  page.cloud.submitRun("runner", { score: 300 });
  await run.phone.clock.advance(DRAFT_GAP_MS);
  assert.equal((await profileOf(run.memory)).records.runner.runs, 2);
});

test("spóźniony serwer: odpowiedź z błędem nie otwiera zapisów, strona pyta znowu po CONFIRM_RETRY_MS", async () => {
  const { phone, scores, page } = await slowServerRun();
  page.net = false;
  await page.answer();
  assert.deepEqual(await scores(), [100, 50]);
  page.net = true;
  await phone.clock.advance(CONFIRM_RETRY_MS);
  assert.deepEqual(await scores(), [300, 100, 50]);
});

// --- 2026-12-30: granie na zmianę na dwóch urządzeniach -----------------------------------------------------

const addXp = (page, xp) =>
  page.cloud.updateProfile((profile) => {
    profile.academy.xp += xp;
  });
const top = async (memory, gameId = "runner") =>
  (await memory.getDoc(PATHS.game(gameId))).top10.arcade.map((row) => row.score);

// Telefon grał dawno (`cache` — jego pamięć SDK), a tablet w międzyczasie: rozgrywka 900 i 100 pkt doświadczenia.
async function phoneAndTablet() {
  const memory = await seeded();
  const phone = makePhone(memory);
  const old = await phone.open({ gameId: "runner" });
  old.cloud.submitRun("runner", { score: 500 });
  await settle();
  old.leave();
  const cache = new MemoryBackend();
  for (const path of [PATHS.meta, PATHS.profile, PATHS.game("runner")]) {
    await cache.commit([{ type: "set", path, data: await memory.getDoc(path) }]);
  }
  const playTablet = async () => {
    const tablet = await makePhone(memory, { deviceId: "d-tablet", clock: phone.clock }).open({ gameId: "runner" });
    addXp(tablet, 100);
    tablet.cloud.submitRun("runner", { score: 900 });
    await tablet.cloud.flush();
    tablet.leave();
  };
  return { memory, phone, cache, playTablet };
}

scenario("dwa urządzenia: po grze na tablecie rozgrywka na telefonie nie kasuje jego wyników", async () => {
  const { memory, phone, cache, playTablet } = await phoneAndTablet();
  await playTablet();
  const page = await phone.open({ cache, gameId: "runner" });
  assert.equal(
    page.reads.find((read) => read.endsWith(PATHS.game("runner"))),
    `cache:${PATHS.game("runner")}`,
  );
  addXp(page, 10);
  const run = page.cloud.submitRun("runner", { score: 700 });
  assert.deepEqual([run.newRecord, run.place, run.best.bestScore], [false, 2, 900]);
  await page.cloud.flush();
  assert.deepEqual(await top(memory), [900, 700, 500]);
  const saved = await profileOf(memory);
  assert.equal(saved.records.runner.arcade.bestScore, 900);
  assert.equal(saved.records.runner.runs, 3);
  assert.equal(saved.academy.xp, 210);
  assert.equal((await memory.getDoc(PATHS.game("runner"))).historyCount, 3);
  assert.deepEqual(page.errors, []);
});

scenario(
  "dwa urządzenia: gra otwarta w tle na telefonie po powrocie dogania tablet (top 10, rekord, Akademia)",
  async () => {
    const { memory, phone, playTablet } = await phoneAndTablet();
    const page = await phone.open({ gameId: "runner" });
    const seen = [];
    page.cloud.onGameReload((gameId, doc) => seen.push([gameId, doc.top10.arcade.length]));
    addXp(page, 1);
    page.cloud.suspend();
    await phone.clock.advance(60_000);
    await playTablet();
    await phone.clock.advance(60_000);
    const doc = page.cloud.game("runner");
    page.cloud.resume();
    // Z Web Locks: rozgrywka skończona, zanim przyszła odpowiedź serwera, czeka na nią w szkicu.
    if (!withLocks) await settle();
    addXp(page, 10);
    page.cloud.submitRun("runner", { score: 700 });
    assert.equal(phone.drafts().length, withLocks ? 1 : 0);
    await settle();
    assert.deepEqual(await top(memory), [900, 700, 500]);
    const saved = await profileOf(memory);
    assert.equal(saved.records.runner.arcade.bestScore, 900);
    assert.equal(saved.records.runner.runs, 3);
    assert.equal(saved.academy.xp, 211);
    assert.equal(page.cloud.profile().academy.xp, 211);
    assert.equal(page.cloud.game("runner"), doc, "gra trzyma ten sam obiekt dokumentu");
    assert.deepEqual(
      (await page.cloud.topRuns("runner")).map((row) => row.score),
      [900, 700, 500],
    );
    assert.deepEqual(seen, [["runner", withLocks ? 3 : 2]]);
    assert.deepEqual([phone.drafts(), phone.outbox()], [[], []]);
  },
);

test("jedno urządzenie: powrót do karty niczego nie zmienia i nie pyta serwera częściej niż co FRESH_GAP_MS", async () => {
  const { memory, phone } = await phoneAndTablet();
  const page = await phone.open({ gameId: "runner" });
  await page.cloud.flush();
  let reloads = 0;
  page.cloud.onProfileReload(() => (reloads += 1));
  page.cloud.onGameReload(() => (reloads += 1));
  const asked = () => page.reads.filter((read) => read === `server:${PATHS.profile}`).length;
  const before = asked();
  const commits = page.commits.length;
  page.cloud.suspend();
  page.cloud.resume();
  await settle();
  assert.equal(asked(), before, "szybki powrót bez pytania");
  await phone.clock.advance(FRESH_GAP_MS);
  page.cloud.suspend();
  page.cloud.resume();
  await settle();
  assert.equal(asked(), before + 1);
  assert.equal(reloads, 0);
  assert.equal(page.commits.length, commits);
  assert.deepEqual(await top(memory), [500]);
  // Bez sieci: żadnych pytań i zwykły zapis do kolejki SDK.
  page.net = false;
  await phone.clock.advance(FRESH_GAP_MS);
  page.cloud.resume();
  page.cloud.submitRun("runner", { score: 100 });
  await settle();
  assert.equal(asked(), before + 1);
  assert.deepEqual(await top(memory), [500, 100]);
});

test("serwer milczy po starcie: zapis czeka najwyżej FRESH_WAIT_MS, a przy wyjściu niczego nie gubi", async () => {
  const { memory, phone, cache, playTablet } = await phoneAndTablet();
  const slow = await phone.open({ cache, gameId: "runner", answers: false });
  slow.cloud.submitRun("runner", { score: 700 });
  await phone.clock.advance(FRESH_WAIT_MS - 1);
  assert.deepEqual(await top(memory), [500]);
  await phone.clock.advance(1);
  assert.deepEqual(await top(memory), [700, 500], "dłużej nie czeka");
  slow.leave();

  await playTablet();
  for (const end of ["leave", "die"]) {
    const page = await phone.open({ cache, gameId: "runner", answers: false });
    page.cloud.submitRun("runner", { score: end === "die" ? 800 : 750 });
    page[end]();
  }
  await phone.open();
  assert.deepEqual(await top(memory), [900, 800, 750, 700, 500]);
  assert.equal((await profileOf(memory)).records.runner.runs, 5);
});

test("Rekordy: `fresh` uzupełnia listę o rozgrywki z drugiego urządzenia, a bez serwera zostaje ta z telefonu", async () => {
  const { phone, cache, playTablet } = await phoneAndTablet();
  await playTablet();
  const scores = async (page, options) =>
    (await page.cloud.topRuns("runner", "arcade", undefined, options)).map((row) => row.score);
  const menu = await phone.open({ cache });
  assert.deepEqual(await scores(menu), [500]);
  assert.deepEqual(await scores(menu, { fresh: true }), [900, 500]);
  const reads = menu.reads.length;
  assert.deepEqual(await scores(menu, { fresh: true }), [900, 500]);
  assert.equal(menu.reads.length, reads, "świeżej listy nie pobiera drugi raz");
  menu.leave();
  const offline = await phone.open({ cache, net: false });
  assert.deepEqual(await scores(offline, { fresh: true }), [900, 500]);
});

test("baza w pamięci strony (testy, demo, awaria SDK): poczekalnia nie działa", async () => {
  const map = new Map([[DEVICE_KEY, JSON.stringify({ unlocked: true, deviceId: DEVICE })]]);
  const memory = await seeded();
  const cloud = createCloud({
    platform,
    storage: { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) },
    connect: async () => memory,
  });
  await cloud.ready;
  cloud.updateProfile((profile) => {
    profile.name = "Zmieniona";
  });
  cloud.suspend({ closing: true });
  await settle();
  assert.equal((await profileOf(memory)).name, "Zmieniona");
  assert.equal((await profileOf(memory))[WRITE_FIELD], undefined);
  assert.deepEqual([...map.keys()], [DEVICE_KEY]);
});

test("pomocnicze: undelivered, storableEntry i rebaseWrite", () => {
  const entry = (id, strona) => ({ id, strona });
  const list = [entry("a-1", "a"), entry("b-1"), entry("a-2", "a"), entry("a-3", "a")];
  const ids = (marker) => undelivered(list, marker).map((item) => item.id);
  assert.deepEqual(ids("a-2"), ["b-1", "a-3"], "doszła a-2 i wcześniejsze z tej samej strony");
  assert.deepEqual(ids("b-1"), ["a-1", "a-2", "a-3"]);
  assert.deepEqual(ids("inna"), ["a-1", "b-1", "a-2", "a-3"]);
  assert.deepEqual(ids(undefined), ["a-1", "b-1", "a-2", "a-3"]);

  // Bez profilu nie ma numeru paczki: licznik i przycinanie historii nie mogą pójść drugi raz.
  const game = PATHS.game("runner");
  const plus = { __sowieOp: "increment", n: -5 };
  const time = { __sowieOp: "serverTime" };
  assert.equal(
    storableEntry({
      id: "x",
      ops: [
        { type: "set", path: game, data: { historyCount: plus, updatedAt: time } },
        { type: "delete", path: `${game}/sowiegry_historia/1` },
      ],
    }),
    null,
  );
  const kept = storableEntry({
    id: "x",
    ops: [{ type: "set", path: game, data: { historyCount: plus, difficulty: "chill" } }],
  });
  assert.deepEqual(kept.ops, [{ type: "set", path: game, data: { difficulty: "chill" } }]);

  // Usunięcie pola dochodzi tylko wtedy, gdy nikt go w międzyczasie nie zmienił.
  const remove = {
    type: "set",
    path: game,
    data: { preview: { __sowieOp: "delete" }, dailyBest: { "2026-12-29": 5 } },
  };
  assert.deepEqual(rebaseWrite(remove, { preview: 1 }, { preview: 1 }).preview, { __sowieOp: "delete" });
  const later = rebaseWrite(remove, { preview: 1 }, { preview: 2, dailyBest: { "2026-12-29": 9 } });
  assert.deepEqual(later, { dailyBest: { "2026-12-29": 9 } });
});
