// Kopia zapasowa w panelu admina (etap W10, shared/sowie-cloud.js — `SowieCloud.backup`): zapis wartości w formacie
// REST API Firestore, suma kontrolna wspólna ze skryptem kopii, sprawdzenie pliku, plan i przywrócenie 1:1 (najpierw
// kopia obecnego stanu), znacznik przywrócenia w sowiegry/meta i zachowanie otwartej strony gry po przywróceniu
// (wstrzymane zapisy, przeładowanie, dokumenty z serwera). Test w przeglądarce: tests/e2e/telefon/admin-kopia.spec.js.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { checksum as scriptChecksum } from "../../scripts/kopia-firestore.mjs";

const require = createRequire(import.meta.url);
const {
  MemoryBackend,
  createCloud,
  PATHS,
  DEVICE_KEY,
  GAME_IDS,
  BACKUP_FORMAT,
  BACKUP_VERSION,
  RESTORE_WAIT_MS,
  backupChecksum,
  toRestFields,
  fromRestFields,
  validateBackup,
  planRestore,
  compareBackup,
  readBackupDocuments,
  buildBackup,
  describeBackup,
} = require("../../shared/sowie-cloud.js");

const platform = {
  GAME_REGISTRY: [{ id: "runner", kind: "arcade" }],
  COSMETICS: { none: {}, bow: {} },
  DEFAULT_SETTINGS: { music: true },
  DEFAULT_MISSIONS: {},
  DEFAULT_STATS: { leaves: 0 },
};

// Jeden obrót pętli zdarzeń.
const tick = () => new Promise((resolve) => setImmediate(resolve));

// Atrapa localStorage.
function fakeStorage(device) {
  const map = new Map([[DEVICE_KEY, JSON.stringify(device)]]);
  return {
    map,
    device: () => JSON.parse(map.get(DEVICE_KEY)),
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  };
}

// Zegar testu z odkładanymi zadaniami (setTimeout) i przesuwaniem czasu.
function fakeClock(start = Date.UTC(2026, 11, 20, 10, 0, 0)) {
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
        await tick();
      }
      current = end;
      await tick();
    },
  };
}

// SowieCloud na podanym zapleczu; `admin` — urządzenie zalogowane do panelu.
function makeCloud(backend, { admin = false, device = {}, clock = fakeClock(), gameId = null } = {}) {
  const storage = fakeStorage({ unlocked: true, deviceId: "d-test01", ...(admin ? { admin: true } : {}), ...device });
  const reloads = [];
  const cloud = createCloud({
    platform,
    storage,
    connect: async () => backend,
    gameId,
    gameKinds: { runner: "arcade" },
    now: clock.now,
    timers: clock.timers,
    reload: () => reloads.push(clock.now()),
    logError: (...args) => {
      throw new Error(args.map(String).join(" "));
    },
  });
  return { cloud, storage, reloads, clock };
}

// Baza z danymi gracza: meta, profil, dwie gry (jedna z historią) i portfel z wpisem historii.
async function seeded() {
  const memory = new MemoryBackend({ now: () => Date.UTC(2026, 11, 1, 9, 0, 0) });
  await memory.commit([
    { type: "set", path: PATHS.meta, data: { schemaVersion: 1, games: GAME_IDS } },
    {
      type: "set",
      path: PATHS.profile,
      data: { schemaVersion: 1, name: "Sowa", academy: { xp: 420, feathers: 3 }, stats: { leaves: 1200.5 } },
    },
    { type: "set", path: PATHS.game("runner"), data: { historyCount: 1, top10: { arcade: [{ score: 900 }] } } },
    { type: "set", path: PATHS.game("farma"), data: { rev: 7, state: '{"day":12}' } },
    { type: "set", path: `${PATHS.history("runner")}/h1`, data: { score: 900, at: 1764579600000 } },
    { type: "set", path: PATHS.wallet, data: { schemaVersion: 1, saldo: 1250, kupione: {} } },
    { type: "set", path: `${PATHS.walletHistory}/w1`, data: { zmiana: 500, rodzaj: "doladowanie" } },
  ]);
  return memory;
}

test("wartości REST: liczby całkowite i ułamkowe, teksty, mapy, listy i znaczniki czasu wracają bez zmian", () => {
  const value = { a: 1, b: 2.5, c: "x", d: true, e: null, f: [1, "y"], g: [], h: { i: { j: 3 } } };
  const fields = toRestFields(value);
  assert.deepEqual(fields.a, { integerValue: "1" });
  assert.deepEqual(fields.b, { doubleValue: 2.5 });
  assert.deepEqual(fields.g, { arrayValue: {} });
  assert.deepEqual(fromRestFields(fields), value);
  assert.equal(fromRestFields({ t: { timestampValue: "2026-12-01T09:00:00.000Z" } }).t, Date.UTC(2026, 11, 1, 9));
});

test("suma kontrolna jak w skrypcie kopii; plik obcy, zmieniony, bez profilu albo spoza SowieGry jest odrzucany", async () => {
  const documents = await readBackupDocuments((await seeded()).raw);
  assert.equal(await backupChecksum(documents), scriptChecksum(documents));
  const backup = await buildBackup(documents, { project: "pamiec", nowMs: Date.UTC(2026, 11, 1, 10) });
  assert.equal(backup.format, BACKUP_FORMAT);
  assert.equal(backup.wersja, BACKUP_VERSION);
  assert.equal(backup.liczby.dokumenty, 7);
  assert.deepEqual(await validateBackup(backup), []);

  const problem = async (change) => {
    const copy = JSON.parse(JSON.stringify(backup));
    change(copy);
    return (await validateBackup(copy)).join(" ");
  };
  assert.match(await problem((copy) => (copy.format = "inny")), /To nie jest kopia/);
  assert.match(await problem((copy) => (copy.wersja = 2)), /Nieznana wersja/);
  assert.match(await problem((copy) => (copy.dokumenty = {})), /nie ma żadnych dokumentów/);
  assert.match(
    await problem((copy) => (copy.dokumenty["sowiegry/profil"].fields.name.stringValue = "Inna")),
    /Suma kontrolna/,
  );
  assert.match(await problem((copy) => delete copy.dokumenty["sowiegry/profil"]), /nie ma profilu/);
  assert.match(await problem((copy) => (copy.dokumenty["inne/dane"] = { fields: {} })), /spoza danych SowieGry/);
  assert.match(await problem((copy) => (copy.dokumenty[PATHS.game("runner")] = "x")), /Uszkodzony dokument/);
  assert.deepEqual(describeBackup(backup.dokumenty), {
    dokumenty: 7,
    gry: ["farma", "runner"],
    historia: 1,
    saldo: 1250,
    xp: 420,
  });
});

test("plan przywrócenia: nowe i zmienione do zapisu, historia od nowa, bez zmian, nadmiarowe usuwane, meta zostaje", () => {
  const doc = (value) => ({ fields: toRestFields(value) });
  const backup = {
    [PATHS.profile]: doc({ schemaVersion: 1, name: "Sowa" }),
    [PATHS.game("runner")]: doc({ historyCount: 1 }),
    [PATHS.game("farma")]: doc({ rev: 7 }),
    [`${PATHS.history("runner")}/h1`]: doc({ score: 900 }),
  };
  const current = {
    [PATHS.meta]: doc({ schemaVersion: 1 }),
    [PATHS.profile]: doc({ name: "Sowa", schemaVersion: 1 }),
    [PATHS.game("runner")]: doc({ historyCount: 2 }),
    [`${PATHS.history("runner")}/h1`]: doc({ score: 800 }),
    [`${PATHS.history("runner")}/h2`]: doc({ score: 50 }),
  };
  assert.deepEqual(planRestore(backup, current), {
    write: [PATHS.game("farma"), PATHS.game("runner")],
    recreate: [`${PATHS.history("runner")}/h1`],
    same: [PATHS.profile],
    remove: [`${PATHS.history("runner")}/h2`],
    keep: [PATHS.meta],
  });
  // Znacznik przywrócenia w meta nie liczy się jako różnica.
  const meta = { [PATHS.meta]: doc({ schemaVersion: 1 }) };
  const marked = { [PATHS.meta]: doc({ schemaVersion: 1, przywrocenie: { id: "p-1", stan: "gotowe" } }) };
  assert.equal(compareBackup(meta, marked).same, true);
});

test("SowieCloud.backup: tylko panel admina; pobranie kopii z podsumowaniem", async () => {
  const memory = await seeded();
  const player = makeCloud(memory);
  await player.cloud.ready;
  assert.deepEqual(await player.cloud.backup.download(), { ok: false, reason: "admin" });
  assert.equal((await player.cloud.backup.restore({})).reason, "admin");

  const { cloud } = makeCloud(memory, { admin: true });
  await cloud.ready;
  const result = await cloud.backup.download();
  assert.equal(result.ok, true);
  assert.deepEqual(await validateBackup(result.backup), []);
  assert.equal(result.opis.saldo, 1250);
  assert.equal(result.backup.zrodlo.projekt, "pamiec");
  assert.equal(result.backup.dokumenty[PATHS.profile].fields.stats.mapValue.fields.leaves.doubleValue, 1200.5);
});

test("przywrócenie: najpierw kopia obecnego stanu, potem dane dokładnie jak w pliku i znacznik „gotowe” w meta", async () => {
  const memory = await seeded();
  const { cloud } = makeCloud(memory, { admin: true });
  await cloud.ready;
  const saved = (await cloud.backup.download()).backup;

  // Po kopii gracz gra dalej: profil, nowa gra i wpis historii, saldo i usunięty dokument gry.
  await memory.commit([
    { type: "set", path: PATHS.profile, data: { academy: { xp: 999 } } },
    { type: "set", path: PATHS.game("trojki"), data: { rev: 1 } },
    { type: "set", path: `${PATHS.history("runner")}/h2`, data: { score: 10, at: 1 } },
    { type: "set", path: PATHS.wallet, data: { saldo: 10 } },
    { type: "delete", path: PATHS.game("farma") },
  ]);
  const changed = await readBackupDocuments(memory.raw);

  // Kopia sprzed przywrócenia powstaje, zanim cokolwiek się zmieni; błąd przy jej zapisie przerywa przywracanie.
  const refused = await cloud.backup.restore(saved, {
    przed: () => {
      throw new Error("brak miejsca");
    },
  });
  assert.equal(refused.reason, "kopia-przed");
  assert.equal(compareBackup(changed, await readBackupDocuments(memory.raw)).same, true);

  const previews = await cloud.backup.preview(saved);
  assert.equal(previews.ok, true);
  assert.deepEqual(previews.plan, { zapis: 3, usuniecie: 2, bezZmian: 4, zostaja: [] });
  assert.equal(previews.teraz.saldo, 10);
  assert.equal(previews.kopia.saldo, 1250);

  let before = null;
  const result = await cloud.backup.restore(saved, {
    przed: async (copy) => {
      before = copy;
      assert.equal(compareBackup(changed, await readBackupDocuments(memory.raw)).same, true, "jeszcze bez zmian");
    },
  });
  assert.equal(result.ok, true);
  assert.equal(result.zgodne, true);
  assert.deepEqual(result.roznice, []);
  assert.deepEqual(await validateBackup(before), []);
  assert.equal(before.dokumenty[PATHS.wallet].fields.saldo.integerValue, "10");
  const after = await readBackupDocuments(memory.raw);
  assert.equal(compareBackup(saved.dokumenty, after).same, true);
  assert.equal((await memory.getDoc(PATHS.profile)).academy.xp, 420);
  assert.equal(await memory.getDoc(PATHS.game("trojki")), null);
  assert.equal((await memory.getDoc(PATHS.game("farma"))).rev, 7);
  const marker = (await memory.getDoc(PATHS.meta)).przywrocenie;
  assert.equal(marker.stan, "gotowe");
  assert.match(marker.id, /^p-/);

  // Zły plik — niczego nie zmienia.
  const bad = await cloud.backup.restore({ ...saved, suma: "0" });
  assert.equal(bad.reason, "kopia");
  assert.match(bad.problems.join(" "), /Suma kontrolna/);
});

// Zaplecze jak Firestore: odczyty z pamięci telefonu (`cache`) i z serwera (zapisane w `reads`), nasłuch z migawką
// z serwera zaraz po podłączeniu (`silent` — bez migawek: brak sieci).
function firestoreLike(memory, { silent = false } = {}) {
  const reads = [];
  return {
    reads,
    backend: {
      kind: "firestore",
      serverSnapshots: true,
      raw: memory.raw,
      async getDoc(path, source = "default") {
        reads.push(`${source}:${path}`);
        return memory.getDoc(path);
      },
      commit: (ops) => memory.commit(ops),
      query: (...args) => memory.query(...args),
      transact: (...args) => memory.transact(...args),
      subscribe(path, listener) {
        if (silent) return () => {};
        const stop = memory.subscribe(path, listener);
        setImmediate(async () => listener(await memory.getDoc(path), { fromCache: false, pendingWrites: false }));
        return stop;
      },
    },
  };
}

// Kilka obrotów pętli zdarzeń (start, migawka meta, zapisy).
async function settle() {
  for (let index = 0; index < 6; index += 1) await tick();
}

test("otwarta gra po przywróceniu: nic nie zapisuje i się przeładowuje; potem czyta dokumenty z serwera", async () => {
  const memory = await seeded();
  await memory.commit([
    { type: "set", path: PATHS.meta, data: { przywrocenie: { id: "p-abc", stan: "gotowe", at: 1 } } },
  ]);
  const first = firestoreLike(memory);
  const page = makeCloud(first.backend, { gameId: "runner" });
  await page.cloud.ready;
  await settle();
  assert.equal(page.reloads.length, 1, "strona pokazała dane z pamięci telefonu — przeładowanie");
  const writes = memory.commits.length;
  page.cloud.updateProfile((profile) => {
    profile.name = "Stara";
  });
  await page.cloud.flush();
  assert.equal(memory.commits.length, writes, "przed przeładowaniem nic nie trafia do bazy");
  const device = page.storage.device();
  assert.equal(device.przywrocenie, "p-abc");
  assert.ok(device.przywrocenieCzeka.includes(PATHS.profile));
  assert.ok(device.przywrocenieCzeka.includes(PATHS.game("runner")));

  // Po przeładowaniu: profil i gra prosto z serwera, bez kolejnego przeładowania; zapisy znów działają.
  const second = firestoreLike(memory);
  const again = makeCloud(second.backend, { gameId: "runner", device });
  await again.cloud.ready;
  await settle();
  assert.ok(second.reads.includes(`server:${PATHS.profile}`));
  assert.ok(second.reads.includes(`server:${PATHS.game("runner")}`));
  assert.ok(!second.reads.includes(`cache:${PATHS.profile}`));
  assert.equal(again.reloads.length, 0);
  assert.ok(!again.storage.device().przywrocenieCzeka.includes(PATHS.profile));
  again.cloud.updateProfile((profile) => {
    profile.name = "Nowa";
  });
  await again.cloud.flush();
  assert.equal((await memory.getDoc(PATHS.profile)).name, "Nowa");
});

test("przywracanie trwa: zapisy wstrzymane bez przeładowania; po „gotowe” strona się przeładowuje", async () => {
  const memory = await seeded();
  const clock = fakeClock();
  await memory.commit([
    { type: "set", path: PATHS.meta, data: { przywrocenie: { id: "p-1", stan: "trwa", at: clock.now() } } },
  ]);
  const page = makeCloud(firestoreLike(memory).backend, { clock });
  await page.cloud.ready;
  await settle();
  const writes = memory.commits.length;
  page.cloud.updateProfile((profile) => {
    profile.name = "W trakcie";
  });
  await clock.advance(RESTORE_WAIT_MS + 30_000);
  await page.cloud.flush();
  assert.equal(memory.commits.length, writes);
  assert.equal(page.reloads.length, 0);
  await memory.commit([
    { type: "set", path: PATHS.meta, data: { przywrocenie: { id: "p-1", stan: "gotowe", at: clock.now() } } },
  ]);
  await settle();
  assert.equal(page.reloads.length, 1);
  assert.equal(page.storage.device().przywrocenie, "p-1");
});

test("bez znacznika zapisy idą po migawce meta; bez sieci — po czasie RESTORE_WAIT_MS", async () => {
  const memory = await seeded();
  const page = makeCloud(firestoreLike(memory).backend);
  await page.cloud.ready;
  await settle();
  page.cloud.updateProfile((profile) => {
    profile.name = "Zwykły zapis";
  });
  await page.cloud.flush();
  assert.equal((await memory.getDoc(PATHS.profile)).name, "Zwykły zapis");
  assert.equal(page.reloads.length, 0);

  const clock = fakeClock();
  const offline = makeCloud(firestoreLike(memory, { silent: true }).backend, { clock });
  await offline.cloud.ready;
  offline.cloud.updateProfile((profile) => {
    profile.name = "Po czasie";
  });
  let done = false;
  offline.cloud.flush().then(() => (done = true));
  await settle();
  assert.equal(done, false, "zapis czeka na meta z serwera");
  await clock.advance(RESTORE_WAIT_MS);
  await settle();
  assert.equal(done, true);
  assert.equal((await memory.getDoc(PATHS.profile)).name, "Po czasie");
});
