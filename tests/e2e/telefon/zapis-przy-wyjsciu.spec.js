// Zapis przy szybkim wyjściu ze strony (poczekalnia zapisów w shared/sowie-cloud.js, 2026-12-29), prawdziwe SDK
// i emulator: strój założony w Szafie tuż przed wejściem do gry, kilka szybkich stron pod rząd, wyjście w chwili zapisu
// (licznik rozgrywek dokładnie raz), wyjście przed potwierdzeniem z serwera i drugi telefon, który w międzyczasie grał
// dalej. Testy jednostkowe z awariami: tests/unit/poczekalnia-zapisow.test.mjs.
const http = require("node:http");
const { test, expect, newDevice, waitForCloud } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

const profil = (project) => readDoc(project, "sowiegry/profil");
const poczekalnia = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("sowiegry:niewyslane") || "[]"));

// Przejście na inną stronę tak jak po stuknięciu linku (location.assign), a nie jak wpisanie adresu.
async function idz(page, sciezka, project) {
  const adres = cloudUrl(sciezka, project);
  if (page.url() === "about:blank") {
    await page.goto(adres, { waitUntil: "load" });
  } else {
    const gotowe = page.waitForURL((url) => url.href.endsWith(adres), { waitUntil: "load" });
    await page.evaluate((cel) => location.assign(cel), adres);
    await gotowe;
  }
  await waitForCloud(page);
}

test("Szafa: strój założony tuż po powrocie z gry i szybkie wejście do następnej — zapisany i widoczny (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 550,
    doladowano: 1050,
    wydano: 500,
    kupione: { "skorka:cukrowa-wata": { at: 1, cena: 299 } },
  });
  await idz(page, "/SowiaUcieczka/", project);
  await expect.poll(async () => Boolean(await profil(project))).toBe(true);
  await idz(page, "/", project);
  await page.locator('[data-dz-nav="szafa"]').tap();
  const szafa = page.getByRole("dialog", { name: "Szafa" });
  await szafa.getByRole("tab", { name: "Skórki" }).tap();
  await szafa.locator('[data-tile="skorka:cukrowa-wata"] [data-wear]').tap();
  await expect(szafa.locator("[data-wardrobe-look]")).toContainText("Skórka: Cukrowa Wata");

  await idz(page, "/SowieTory/", project);
  expect(await page.evaluate(() => SowieCloud.profile().shop?.wyglad?.skorka)).toBe("skorka:cukrowa-wata");
  await expect
    .poll(async () => (await profil(project))?.shop?.wyglad?.skorka, { timeout: 20_000 })
    .toBe("skorka:cukrowa-wata");
  await expect.poll(() => poczekalnia(page)).toEqual([]);
});

test("kilka szybkich stron pod rząd i wyjście w chwili zapisu: każda rozgrywka liczy się dokładnie raz (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry/meta", { schemaVersion: 1 });
  await seedDoc(project, "sowiegry/profil", { schemaVersion: 1, name: "Sowa" });
  // Rozgrywka w Ucieczce i od razu Dziupla, gdzie też coś się zmienia.
  const rozgrywka = async (wynik) => {
    await idz(page, "/SowiaUcieczka/", project);
    await page.evaluate((score) => {
      SowieCloud.submitRun("runner", { score });
    }, wynik);
    await idz(page, "/", project);
    await page.evaluate((score) => {
      SowieCloud.updateProfile((dane) => {
        dane.name = `Sowa ${score}`;
      });
    }, wynik);
  };
  const liczba = async () => (await profil(project)).records?.runner?.runs;

  // Sześć stron bez czekania: żadna nie doczeka otwarcia bramy zapisów.
  for (const wynik of [100, 300, 200]) await rozgrywka(wynik);
  expect(await page.evaluate(() => SowieCloud.profile().records.runner.runs)).toBe(3);
  await expect.poll(liczba, { timeout: 20_000 }).toBe(3);
  await expect.poll(() => poczekalnia(page)).toEqual([]);

  // Brama otwarta, a strona znika w tej samej chwili, w której zaczyna zapis.
  await idz(page, "/SowiaUcieczka/", project);
  await page.evaluate(() => SowieCloud.flush());
  await page.evaluate(
    (cel) => {
      SowieCloud.submitRun("runner", { score: 400 });
      location.assign(cel);
    },
    cloudUrl("/SowieTory/", project),
  );
  await page.waitForURL(/SowieTory/, { waitUntil: "load" });
  await waitForCloud(page);
  await expect.poll(liczba, { timeout: 20_000 }).toBe(4);
  await expect.poll(() => poczekalnia(page)).toEqual([]);

  // Jeszcze jedna strona: nic nie dochodzi drugi raz.
  await idz(page, "/", project);
  await page.evaluate(() => SowieCloud.flush());
  const zapis = await profil(project);
  expect(zapis.records.runner.runs).toBe(4);
  expect(zapis.records.runner.arcade.bestScore).toBe(400);
  expect(zapis.name).toBe("Sowa 200");
  const gra = await readDoc(project, "sowiegry/profil/sowiegry_gry/runner");
  expect(gra.historyCount).toBe(4);
  expect(gra.top10.arcade.map((wpis) => wpis.score)).toEqual([400, 300, 200, 100]);
});

// Pośrednik przed emulatorem: przepuszcza odpowiedzi serwera, a gdy `polyka()` — bajty nie docierają do strony.
async function posrednik(polyka) {
  const serwer = http.createServer((zapytanie, odpowiedz) => {
    const dalej = http.request(
      {
        host: "127.0.0.1",
        port: 8080,
        path: zapytanie.url,
        method: zapytanie.method,
        headers: { ...zapytanie.headers, host: "127.0.0.1:8080" },
      },
      (wynik) => {
        odpowiedz.writeHead(wynik.statusCode, wynik.headers);
        odpowiedz.flushHeaders();
        wynik.on("data", (bajty) => polyka() || odpowiedz.write(bajty));
        wynik.on("end", () => odpowiedz.end());
        wynik.on("error", () => odpowiedz.destroy());
      },
    );
    dalej.on("error", () => odpowiedz.destroy());
    odpowiedz.on("close", () => dalej.destroy());
    zapytanie.pipe(dalej);
  });
  await new Promise((gotowe) => serwer.listen(0, "127.0.0.1", gotowe));
  return serwer;
}

test("wyjście przed potwierdzeniem z serwera: rozgrywka liczy się raz, a wynik nie ginie z top 10 (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry/meta", { schemaVersion: 1 });
  await seedDoc(project, "sowiegry/profil", { schemaVersion: 1, name: "Sowa" });
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/runner", {
    top10: { arcade: [{ score: 50, at: 1, difficulty: "arcade" }] },
    historyCount: 1,
  });
  // Kanał potwierdzeń idzie przez pośrednika; `gluchy` — od wysłania rozgrywki potwierdzenia nie wracają.
  let gluchy = false;
  let wyslane = 0;
  const serwer = await posrednik(() => gluchy);
  await page.route(/Firestore\/Write\/channel/, async (route) => {
    const zapytanie = route.request();
    if (zapytanie.method() === "GET") {
      await route.continue({ url: zapytanie.url().replace(":8080/", `:${serwer.address().port}/`) });
      return;
    }
    if ((zapytanie.postData() || "").includes("records.runner.runs")) {
      wyslane += 1;
      gluchy = wyslane === 1;
    }
    await route.continue();
  });
  // Strona czeka na serwer najwyżej 3 s (`CONFIRM_WAIT_MS` — to, co dzieje się potem, sprawdza poczekalnia-zapisow.test.mjs).
  // Na obciążonym komputerze sam start SDK trwa dłużej, dlatego tutaj limit jest większy.
  await page.route("**/shared/sowie-cloud.js*", async (route) => {
    const odpowiedz = await route.fetch();
    const kod = await odpowiedz.text();
    expect(kod).toContain("const CONFIRM_WAIT_MS = 3000;");
    await route.fulfill({
      response: odpowiedz,
      body: kod.replace("const CONFIRM_WAIT_MS = 3000;", "const CONFIRM_WAIT_MS = 30000;"),
    });
  });
  const wyniki = () =>
    page.evaluate(async () => (await SowieCloud.topRuns("runner")).map((rozgrywka) => rozgrywka.score));

  // Dokument gry trafia do pamięci telefonu, potem rozgrywka: baza ją ma, a telefon o tym nie wie.
  await idz(page, "/SowiaUcieczka/", project);
  expect(await wyniki()).toEqual([50]);
  await page.evaluate(() => {
    SowieCloud.submitRun("runner", { score: 100 });
  });
  const liczba = async () => (await profil(project)).records?.runner?.runs;
  await expect.poll(liczba, { timeout: 20_000 }).toBe(1);
  expect(gluchy).toBe(true);

  // Dziupla: telefon wysyła rozgrywkę drugi raz, a serwer odmawia. Potem znów gra i następna rozgrywka.
  gluchy = false;
  await idz(page, "/", project);
  await expect.poll(() => wyslane, { timeout: 15_000 }).toBe(2);
  expect(await page.evaluate(() => SowieCloud.profile().records.runner.runs)).toBe(1);
  await page.evaluate(() => SowieCloud.flush());
  await idz(page, "/SowiaUcieczka/", project);
  expect(await wyniki()).toEqual([100, 50]);
  await page.evaluate(() => {
    SowieCloud.submitRun("runner", { score: 300 });
    return SowieCloud.flush();
  });
  expect(await liczba()).toBe(2);
  const gra = await readDoc(project, "sowiegry/profil/sowiegry_gry/runner");
  expect(gra.top10.arcade.map((wpis) => wpis.score)).toEqual([300, 100, 50]);
  expect(gra.historyCount).toBe(3);
  await page.unrouteAll({ behavior: "ignoreErrors" });
  serwer.closeAllConnections();
  serwer.close();
});

test("tło i zamknięta karta: zmiana z telefonu dochodzi przy następnym otwarciu, a postęp z drugiego telefonu się nie cofa (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry/meta", { schemaVersion: 1 });
  await seedDoc(project, "sowiegry/profil", {
    schemaVersion: 1,
    name: "Sowa",
    academy: { xp: 100, feathers: 10 },
    shop: { wyglad: { skorka: "skorka:zlota" } },
  });
  const zmiana = (strona, xp, skorka) =>
    strona.evaluate(
      (dane) =>
        SowieCloud.updateProfile((stan) => {
          stan.academy.xp += dane.xp;
          stan.shop.wyglad = { ...stan.shop.wyglad, skorka: dane.skorka };
        }),
      { xp, skorka },
    );
  await idz(page, "/", project);
  await idz(page, "/SowieTory/", project);
  await zmiana(page, 15, "skorka:noir");
  // Karta zamknięta od razu po zmianie.
  const kontekst = page.context();
  await page.close({ runBeforeUnload: true });
  await expect.poll(() => kontekst.pages().length).toBe(0);
  expect((await profil(project)).academy.xp).toBe(100);

  // Drugi telefon gra dalej.
  const { context } = await newDevice(browser, testInfo.project.use);
  const drugi = await context.newPage();
  await idz(drugi, "/", project);
  await zmiana(drugi, 400, "skorka:burza");
  await drugi.evaluate(() => SowieCloud.flush());
  await context.close();
  expect((await profil(project)).academy.xp).toBe(500);

  const powrot = await kontekst.newPage();
  await idz(powrot, "/SowieTory/", project);
  await expect.poll(async () => (await profil(project)).academy.xp, { timeout: 20_000 }).toBe(515);
  expect((await profil(project)).shop.wyglad.skorka).toBe("skorka:burza");
  await expect.poll(() => poczekalnia(powrot)).toEqual([]);
  await expect.poll(() => powrot.evaluate(() => SowieCloud.profile().academy.xp)).toBe(515);
});
