// Poczekalnia zapisów (shared/sowie-cloud.js, 2026-12-29): zmiany, których strona nie zdążyła wysłać przed wyjściem,
// zostają w localStorage, a następna strona pokazuje je od razu i dosyła dokładnie raz — bez cofania nowszego postępu
// z innego telefonu i bez dopisywania czegokolwiek do danych przywróconych z kopii. Test w przeglądarce:
// tests/e2e/telefon/zapis-przy-wyjsciu.spec.js.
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

  // Nowa strona. `gate: false` — migawka meta z serwera nie przychodzi (brama czeka do RESTORE_WAIT_MS); `net: false`
  // — bez sieci; `commit` — co się dzieje z zapisem: "ok", "lost" (strona zginęła przed zapisem), "silent" (zapis
  // doszedł, ale strona się o tym nie dowiedziała), "unconfirmed" (jak "silent", ale zapis jest bezpieczny w pamięci
  // telefonu) albo błąd do zgłoszenia. `cache` — osobna pamięć SDK, `answers: false` — serwer nie odpowiada.
  async function open({ gate = true, net = true, commit = "ok", gameId = null, cache = null, answers = true } = {}) {
    const page = { gate, net, commit, answers, reloads: 0, errors: [], commits: [], reads: [] };
    const listeners = [];
    const stops = [];
    const backend = {
      kind: "firestore",
      serverSnapshots: true,
      raw: { projectId: "demo-test" },
      async getDoc(path, source) {
        page.reads.push(`${source}:${path}`);
        if (source === "server" && !page.net) throw new Error("unavailable");
        if (source === "server" && !page.answers) return new Promise(() => {});
        if (source === "cache" && cache) return cache.getDoc(path);
        const data = await memory.getDoc(path);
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
      settled: async () => {},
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
      storage,
      connect: async () => backend,
      gameId,
      gameKinds: { runner: "arcade", farma: "idle" },
      now: clock.now,
      timers: clock.timers,
      reload: () => (page.reloads += 1),
      isOnline: () => page.net,
      logError: (...args) => page.errors.push(args.map(String).join(" ")),
    });
    // Wyjście ze strony: od tej chwili nic już nie trafi z niej do bazy i nic do niej nie dochodzi.
    page.leave = () => {
      page.cloud.suspend({ closing: true });
      page.commit = "lost";
      stops.forEach((stop) => stop());
    };
    await page.cloud.ready;
    await settle();
    return page;
  }
  return { open, outbox, clock, map, device: () => JSON.parse(map.get(DEVICE_KEY)) };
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

test("wyjście, zanim otworzy się brama zapisów: następna strona pokazuje zmianę od razu i dosyła ją raz", async () => {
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
});

test("otwarta brama też nie wystarczy: zmiana czekająca na zapis za 30 s zostaje w poczekalni", async () => {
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

test("trzy szybkie strony pod rząd: wszystko dochodzi po kolei, wygrywa ostatni strój, liczniki raz", async () => {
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

test("zmiany nowej strony czekają, aż dojdą zmiany z poprzedniej (zdjęty strój nie wraca)", async () => {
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

test("tło: zapis idzie do bazy, a do potwierdzenia jest też w poczekalni; potem znika", async () => {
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

test("strona zginęła w trakcie zapisu: numer paczki w profilu mówi, czy doszła — licznik rośnie dokładnie raz", async () => {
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
});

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

test("rozgrywka bez potwierdzenia: następna strona czyta z serwera, a z cofniętej pamięci nie ginie wynik z top 10", async () => {
  const { memory, cache, phone, game, scores } = await unconfirmedRun();
  // Dziupla: profil od razu dobry; dokument gry poczeka na grę.
  const menu = await phone.open({ cache });
  assert.equal(menu.cloud.profile().records.runner.runs, 1);
  assert.deepEqual(Object.keys(phone.device().bezPotwierdzenia), [game]);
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
  // Zwykły start (wszystko potwierdzone): jak dawniej najpierw pamięć telefonu, bez czekania na serwer.
  const next = await phone.open({ gameId: "runner", answers: false });
  assert.equal(next.reads.includes(`server:${game}`), false);
});

test("rozgrywka bez potwierdzenia: bez sieci albo odpowiedzi strona i tak startuje, a następna pyta jeszcze raz", async () => {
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
});

test("w międzyczasie grał inny telefon: nowszy postęp się nie cofa, a piórka, rekordy i top 10 się sumują", async () => {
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
});

test("odświeżenie profilu z serwera: niezapisane zmiany strony zostają, a postęp z innego telefonu się nie cofa", async () => {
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
});

test("listy obiektów (półka w Dziupli, zadania gry): inna kolejność pól z serwera to nie cudza zmiana", async () => {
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
});

test("odświeżenie bez zmian na serwerze (jeden telefon): profil strony i jej moduły zostają nietknięte", async () => {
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
});

test("gra idle: stan farmy dochodzi po szybkim wyjściu, także po wyborze „zostaję przy swoim”", async () => {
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

test("przywrócenie kopii: zmiany sprzed przywrócenia nie trafiają do przywróconych danych", async () => {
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

test("bez sieci: świeże zmiany idą do kolejki SDK, starsze czekają na porównanie z serwerem", async () => {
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

test("serwer nie odpowiada: po czasie OUTBOX_WAIT_MS zapisy strony ruszają dalej", async () => {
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

test("nieudany zapis: odrzucony przez reguły odpada, przerwany wraca do poczekalni i dochodzi później", async () => {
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
});

test("nowy gracz: zmiany z pierwszej, zbyt krótkiej wizyty dochodzą, gdy profil jeszcze nie powstał", async () => {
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

test("poczekalnia innej bazy i uszkodzony wpis: nietknięte i bez błędu; bez zmian klucz w ogóle nie powstaje", async () => {
  const memory = await seeded();
  const phone = makePhone(memory);
  const page = await phone.open();
  // Pierwsza strona dopisuje do profilu testu wartości domyślne.
  await page.cloud.flush();
  page.leave();
  assert.equal(phone.map.has(OUTBOX_KEY), false);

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
