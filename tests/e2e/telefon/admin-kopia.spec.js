// Kopia zapasowa i przywracanie z pliku w panelu admina (W10, STAN_PRAC 6.2) na telefonie — tylko emulator Firestore.
// Kopia → gracz gra dalej → przywrócenie: dane w bazie 1:1 jak w pliku (ze znacznikami czasu), a otwarta gra sama się
// przeładowuje. Zły albo obcy plik jest odrzucany i niczego nie zmienia.
const fs = require("node:fs/promises");
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.use({ odblokowane: false });

const EMULATOR = "http://127.0.0.1:8080";
const OWNER = { Authorization: "Bearer owner" };
const docUrl = (project, path) => `${EMULATOR}/v1/projects/${project}/databases/(default)/documents/${path}`;

const META = "sowiegry/meta";
const PROFILE = "sowiegry/profil";
const RUNNER = "sowiegry/profil/sowiegry_gry/runner";
const SOWA3 = "sowiegry/profil/sowiegry_gry/sowa3";
const RUN = (id) => `${RUNNER}/sowiegry_historia/${id}`;
const WALLET = "sowiegry_wypluffki/portfel";
const WALLET_ENTRY = (id) => `${WALLET}/wypluffki_historia/${id}`;
const REQUEST = (kod) => `${WALLET}/wypluffki_prosby/${kod}`;

// Pola dokumentu z REST API emulatora (z typami: liczby całkowite, ułamki, znaczniki czasu) albo null.
async function rawFields(project, path) {
  const response = await fetch(docUrl(project, path), { headers: OWNER });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Emulator: ${response.status} ${await response.text()}`);
  return (await response.json()).fields || {};
}

// Zapis całego dokumentu (pola REST z typami) z pominięciem reguł.
async function rawSeed(project, path, fields) {
  const response = await fetch(docUrl(project, path), {
    method: "PATCH",
    headers: { ...OWNER, "Content-Type": "application/json" },
    body: JSON.stringify({ fields }),
  });
  if (!response.ok) throw new Error(`Emulator: ${response.status} ${await response.text()}`);
}

async function rawDelete(project, path) {
  const response = await fetch(docUrl(project, path), { method: "DELETE", headers: OWNER });
  if (!response.ok) throw new Error(`Emulator: ${response.status} ${await response.text()}`);
}

const int = (value) => ({ integerValue: String(value) });
const text = (value) => ({ stringValue: value });
const time = (ms) => ({ timestampValue: new Date(ms).toISOString() });
const map = (fields) => ({ mapValue: { fields } });

// Dane gracza: meta, profil (XP Akademii 1234 → poziom 7), Sowi Runner z dwoma wpisami historii, portfel 750
// Wypluffków z wpisem wyciągu i prośbą o doładowanie. Wpisy portfela z ostatnich dni (panel pokazuje 30 dni).
async function seedPlayer(project) {
  const day = 24 * 60 * 60 * 1000;
  const recent = Date.now() - 2 * day;
  const documents = {
    [META]: { schemaVersion: int(1), utworzono: time(Date.UTC(2026, 10, 1, 9, 30, 15, 123)) },
    [PROFILE]: {
      schemaVersion: int(1),
      academy: map({ xp: int(1234), feathers: int(7) }),
      stats: map({ leaves: { doubleValue: 1200.5 }, gry: { arrayValue: { values: [text("runner")] } } }),
      zmieniono: time(Date.UTC(2026, 11, 19, 18, 5, 0, 456)),
    },
    [RUNNER]: { rev: int(12), best: int(4200), zapisano: time(Date.UTC(2026, 11, 19, 18, 4, 0, 0)) },
    [RUN("w1")]: { score: int(4200), difficulty: text("normal"), at: time(Date.UTC(2026, 11, 18, 12, 0, 0, 7)) },
    [RUN("w2")]: { score: int(3100), difficulty: text("normal"), at: time(Date.UTC(2026, 11, 19, 12, 0, 0, 8)) },
    [WALLET]: { schemaVersion: int(1), saldo: int(750), doladowano: int(750), zmieniono: time(recent) },
    [WALLET_ENTRY("h1")]: {
      zmiana: int(750),
      saldoPo: int(750),
      rodzaj: text("doladowanie"),
      kod: text("HU-7F3K-2Q"),
      notka: text("Za piękne hu-hu!"),
      at: time(recent),
    },
    [REQUEST("HU-7F3K-2Q")]: {
      kod: text("HU-7F3K-2Q"),
      pakiet: text("kieszen"),
      kwota: int(750),
      status: text("zatwierdzone"),
      kwotaPrzyznana: int(750),
      at: time(recent - 60_000),
    },
  };
  for (const [path, fields] of Object.entries(documents)) await rawSeed(project, path, fields);
  return documents;
}

// Wszystkie pola wszystkich dokumentów z listy (do porównania 1:1).
async function snapshot(project, paths) {
  const result = {};
  for (const path of paths) result[path] = await rawFields(project, path);
  return result;
}

// Meta bez znacznika przywrócenia (dopisuje go każde przywrócenie).
function withoutMarker(fields) {
  const rest = { ...fields };
  delete rest.przywrocenie;
  return rest;
}

// Otwiera panel Sowiego Banku na emulatorze i loguje się hasłem admina.
async function openPanel(page, project) {
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await expect(page.getByRole("heading", { name: "Sowi Bank" })).toBeVisible();
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await expect(page.locator("[data-admin-panel]")).toBeVisible();
  await waitForCloud(page);
  await expect(page.locator("[data-admin-saldo]")).toHaveText("750");
  // Listy próśb i historii doczytują się chwilę po saldzie i spychają przyciski niżej — dopiero potem stukamy.
  await expect(page.locator("[data-admin-queue] li").first()).toBeVisible();
  await expect(page.locator("[data-admin-history] li").first()).toBeVisible();
}

// „Pobierz kopię zapasową” → podsumowanie → „Zapisz plik”: pobrany plik (nazwa i treść JSON).
async function downloadBackup(page) {
  await page.getByRole("button", { name: "Pobierz kopię zapasową" }).tap();
  await expect(page.locator("[data-backup-summary]")).toBeVisible();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Zapisz plik" }).tap();
  const download = await downloading;
  return { name: download.suggestedFilename(), backup: JSON.parse(await fs.readFile(await download.path(), "utf8")) };
}

// „Przywróć tę kopię” → „Tak, przywróć”: najpierw pobiera się plik z kopią obecnego stanu.
async function confirmRestore(page) {
  await page.getByRole("button", { name: "Przywróć tę kopię" }).tap();
  const confirm = page.locator("[data-admin-confirm]");
  await expect(confirm).toContainText("Przywrócić? Obecne dane zostaną zastąpione.");
  const downloading = page.waitForEvent("download");
  await confirm.getByRole("button", { name: "Tak, przywróć" }).tap();
  const download = await downloading;
  return { name: download.suggestedFilename(), backup: JSON.parse(await fs.readFile(await download.path(), "utf8")) };
}

// Plik kopii podany w „Przywróć z pliku” (ukryte pole wyboru pliku).
async function pickFile(page, name, content) {
  await page.locator("[data-backup-file]").setInputFiles({
    name,
    mimeType: "application/json",
    buffer: Buffer.from(typeof content === "string" ? content : JSON.stringify(content)),
  });
}

test("Panel admina W10: kopia zapasowa, gracz gra dalej, przywrócenie z pliku 1:1 ze znacznikami czasu (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  const seeded = await seedPlayer(project);
  await openPanel(page, project);

  // Kopia: podsumowanie przed zapisem pliku i plik w tym samym formacie co skrypt scripts/kopia-firestore.mjs.
  await page.getByRole("button", { name: "Pobierz kopię zapasową" }).tap();
  await expect(page.locator("[data-backup-summary]")).toHaveText(
    "8 dokumentów — gry: Sowia Ucieczka, 2 w historii gier; saldo 750 Wypluffków; Akademia: poziom 7",
  );
  await expect(page.locator("[data-backup-info]")).toContainText("Kopia z ");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Zapisz plik" }).tap();
  const download = await downloading;
  const name = download.suggestedFilename();
  expect(name).toMatch(/^sowiegry-kopia-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}\.json$/);
  const backup = JSON.parse(await fs.readFile(await download.path(), "utf8"));
  await expect(page.locator("[data-admin-message]")).toHaveText(`Pobrano kopię zapasową: ${name} (8 dokumentów).`);
  await expect(page.locator("[data-backup-info]")).toBeHidden();
  expect(backup).toMatchObject({ format: "sowiegry-kopia-firestore", wersja: 1 });
  expect(backup.suma).toMatch(/^[0-9a-f]{64}$/);
  expect(Object.keys(backup.dokumenty).sort()).toEqual(Object.keys(seeded).sort());
  const original = await snapshot(project, Object.keys(seeded));
  for (const [path, fields] of Object.entries(original)) {
    expect(backup.dokumenty[path].fields, path).toEqual(fields);
    expect(backup.dokumenty[path].updateTime, path).toEqual(expect.any(String));
  }
  // Znaczniki czasu 1:1 (z milisekundami), ułamki i liczby całkowite z typami.
  expect(backup.dokumenty[META].fields.utworzono).toEqual({ timestampValue: "2026-11-01T09:30:15.123Z" });
  expect(backup.dokumenty[PROFILE].fields.stats.mapValue.fields.leaves).toEqual({ doubleValue: 1200.5 });

  // Gracz gra dalej: więcej XP, inny wynik w historii (wpisów historii nie da się zmieniać — przywrócenie usuwa
  // i zapisuje je od nowa), usunięty i nowy wpis, nowa gra, wydane Wypluffki i nowa prośba o doładowanie.
  await rawSeed(project, PROFILE, { ...original[PROFILE], academy: map({ xp: int(3000), feathers: int(9) }) });
  await rawSeed(project, RUN("w1"), { ...original[RUN("w1")], score: int(9999) });
  await rawDelete(project, RUN("w2"));
  await rawSeed(project, RUN("w3"), { score: int(50), difficulty: text("normal"), at: time(Date.now()) });
  await rawSeed(project, SOWA3, { rev: int(1), best: int(300) });
  await rawSeed(project, WALLET, { ...original[WALLET], saldo: int(450) });
  await rawSeed(project, REQUEST("HU-9ZZZ-1A"), {
    kod: text("HU-9ZZZ-1A"),
    pakiet: text("garsc"),
    kwota: int(100),
    status: text("czeka"),
    at: time(Date.now()),
  });

  // Przywróć z pliku: podgląd zmian przed przywróceniem.
  await pickFile(page, name, backup);
  const info = page.locator("[data-backup-info]");
  await expect(info).toContainText("Plik: kopia z ");
  await expect(info.locator("[data-backup-copy]")).toHaveText(
    "W kopii: 8 dokumentów — gry: Sowia Ucieczka, 2 w historii gier; saldo 750 Wypluffków; Akademia: poziom 7",
  );
  await expect(info.locator("[data-backup-now]")).toHaveText(
    "Teraz w bazie: 10 dokumentów — gry: Sowia Ucieczka, Sowie Tory, 2 w historii gier; saldo 450 Wypluffków; " +
      "Akademia: poziom 11",
  );
  await expect(info.locator("[data-backup-plan]")).toHaveText(
    "Po przywróceniu: 4 dokumenty do zapisania, 3 do usunięcia, 4 bez zmian",
  );

  // „Przywrócić? Obecne dane zostaną zastąpione” → najpierw plik z kopią obecnego stanu (sprzed przywrócenia).
  const before = await confirmRestore(page);
  expect(before.name).toMatch(/^sowiegry-kopia-przed-przywroceniem-[\d-]+\.json$/);
  expect(Object.keys(before.backup.dokumenty)).toHaveLength(10);
  expect(before.backup.dokumenty[WALLET].fields.saldo).toEqual(int(450));
  expect(before.backup.dokumenty[PROFILE].fields.academy.mapValue.fields.xp).toEqual(int(3000));

  const result = page.locator("[data-admin-message]");
  await expect(result).toContainText("4 zapisanych, 3 usuniętych, 4 bez zmian. Baza jest zgodna z kopią 1:1.", {
    timeout: 20_000,
  });
  await expect(result).toContainText(`Kopia sprzed przywrócenia: ${before.name}.`);
  await expect(info).toBeHidden();
  await expect(page.locator("[data-admin-saldo]")).toHaveText("750");

  // Baza 1:1 jak w pliku (ze znacznikami czasu); dokumentów spoza kopii nie ma; znacznik „gotowe” w meta.
  const restored = await snapshot(project, Object.keys(seeded));
  for (const [path, fields] of Object.entries(original)) {
    expect(path === META ? withoutMarker(restored[path]) : restored[path], path).toEqual(fields);
  }
  expect(await rawFields(project, RUN("w3"))).toBeNull();
  expect(await rawFields(project, SOWA3)).toBeNull();
  expect(await rawFields(project, REQUEST("HU-9ZZZ-1A"))).toBeNull();
  expect((await readDoc(project, META)).przywrocenie).toMatchObject({
    stan: "gotowe",
    id: expect.stringMatching(/^p-/),
  });

  // Plik sprzed przywrócenia też jest pełną kopią — da się nim cofnąć przywrócenie (5 dokumentów do zapisania i wpis
  // historii do odtworzenia, wpis w2 do usunięcia).
  await pickFile(page, before.name, before.backup);
  await expect(info.locator("[data-backup-plan]")).toHaveText(
    "Po przywróceniu: 6 dokumentów do zapisania, 1 do usunięcia, 4 bez zmian",
  );
  await info.getByRole("button", { name: "Anuluj" }).tap();
  expect(errors).toEqual([]);
});

test("Panel admina W10: zły, obcy albo zmieniony plik odrzucony; otwarta gra po przywróceniu sama się przeładowuje (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  const seeded = await seedPlayer(project);
  await openPanel(page, project);
  const { backup } = await downloadBackup(page);
  const original = await snapshot(project, Object.keys(seeded));
  const result = page.locator("[data-admin-message]");
  const restoreButton = page.getByRole("button", { name: "Przywróć tę kopię" });

  // Nie JSON (np. zdjęcie albo urwany plik).
  await pickFile(page, "zdjecie.json", "\u0089PNG to nie jest kopia {");
  await expect(result).toHaveText("To nie jest plik kopii SowieGry — nie da się go odczytać.");
  await expect(restoreButton).toHaveCount(0);

  // Obcy plik JSON (np. zapis innej aplikacji).
  await pickFile(page, "inna-gra.json", { format: "inna-gra", dokumenty: { a: 1 } });
  await expect(result).toHaveText("Plik kopii odrzucony: To nie jest kopia zapasowa SowieGry.");
  await expect(restoreButton).toHaveCount(0);

  // Kopia SowieGry zmieniona ręcznie (inne saldo) — suma kontrolna się nie zgadza.
  const edited = structuredClone(backup);
  edited.dokumenty[WALLET].fields.saldo = int(99999);
  await pickFile(page, "sowiegry-kopia-zmieniona.json", edited);
  await expect(result).toHaveText(
    "Plik kopii odrzucony: Suma kontrolna się nie zgadza — plik był zmieniany albo jest uszkodzony.",
  );
  await expect(restoreButton).toHaveCount(0);

  // Kopia z dokumentem spoza danych SowieGry i bez profilu gracza.
  const foreign = structuredClone(backup);
  foreign.dokumenty["inne/dokument"] = { fields: {} };
  delete foreign.dokumenty[PROFILE];
  await pickFile(page, "sowiegry-kopia-obca.json", foreign);
  await expect(result).toHaveText(
    "Plik kopii odrzucony: Dokument spoza danych SowieGry: inne/dokument. Kopia nie ma profilu gracza (sowiegry/profil).",
  );
  await expect(restoreButton).toHaveCount(0);
  expect(await snapshot(project, Object.keys(seeded))).toEqual(original);
  expect((await readDoc(project, META)).przywrocenie).toBeUndefined();

  // Gracz ma grę otwartą na drugim telefonie i gra dalej (więcej XP w pamięci strony i w bazie).
  const { context: player } = await newDevice(browser, testInfo.project.use);
  const playerPage = await player.newPage();
  const playerErrors = watchErrors(playerPage);
  await playerPage.goto(cloudUrl("/", project), { waitUntil: "load" });
  await waitForCloud(playerPage);
  const xp = () => playerPage.evaluate(() => window.SowieCloud.profile().academy?.xp);
  expect(await xp()).toBe(1234);
  await playerPage.evaluate(async () => {
    window.SowieCloud.updateProfile((profile) => {
      profile.academy = { ...profile.academy, xp: 3000 };
    });
    await window.SowieCloud.flush();
    window.staraStrona = true;
  });
  await expect.poll(async () => (await readDoc(project, PROFILE)).academy.xp).toBe(3000);

  // Przywrócenie kopii → gra sama się przeładowuje i czyta przywrócone dane z serwera (nie z pamięci telefonu),
  // a jej zapisy nie nadpisują przywróconych danych.
  const reloaded = playerPage.waitForEvent("load", { timeout: 30_000 });
  await pickFile(page, "sowiegry-kopia.json", backup);
  await expect(page.locator("[data-backup-plan]")).toHaveText(
    "Po przywróceniu: 1 dokument do zapisania, 0 do usunięcia, 7 bez zmian",
  );
  await confirmRestore(page);
  await expect(result).toContainText("Baza jest zgodna z kopią 1:1.", { timeout: 20_000 });
  await reloaded;
  await waitForCloud(playerPage);
  expect(await playerPage.evaluate(() => window.staraStrona)).toBeUndefined();
  expect(await xp()).toBe(1234);
  await playerPage.evaluate(async () => {
    window.SowieCloud.increment("stats.leaves", 1);
    await window.SowieCloud.flush();
  });
  const after = await readDoc(project, PROFILE);
  expect(after.academy).toMatchObject({ xp: 1234, feathers: 7 });
  expect(after.stats.leaves).toBe(1201.5);
  expect(playerErrors).toEqual([]);
  await player.close();
  expect(errors).toEqual([]);
});
