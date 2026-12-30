// Zapis przy szybkim wyjściu ze strony (poczekalnia zapisów w shared/sowie-cloud.js, 2026-12-29), prawdziwe SDK
// i emulator: strój założony w Szafie tuż przed wejściem do gry, kilka szybkich stron pod rząd, wyjście w chwili zapisu
// (licznik rozgrywek dokładnie raz), wyjście przed potwierdzeniem z serwera i drugi telefon, który w międzyczasie grał
// dalej. Od 2026-12-30: karta, która ginie bez uprzedzenia (szkice zmian), i serwer spóźniający się z odpowiedzią
// o niepotwierdzonej rozgrywce, oraz granie na zmianę na dwóch urządzeniach (top 10, rekord, zadania biegu, Rekordy).
// Testy jednostkowe z awariami: tests/unit/poczekalnia-zapisow.test.mjs.
const http = require("node:http");
const { test, expect, newDevice, setVisibility, waitForCloud } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

const profil = (project) => readDoc(project, "sowiegry/profil");
const lista = (page, klucz) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || "[]"), klucz);
const poczekalnia = (page) => lista(page, "sowiegry:niewyslane");
const szkice = (page) => lista(page, "sowiegry:szkice");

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

// Rozgrywka (100 pkt) doszła do bazy, ale potwierdzenie nie wróciło na stronę. `kanal.gluchy = false` — od teraz
// potwierdzenia znów wracają; `kanal.wyslane` — ile razy telefon wysłał rozgrywkę.
async function bezPotwierdzenia(page, project) {
  await seedDoc(project, "sowiegry/meta", { schemaVersion: 1 });
  await seedDoc(project, "sowiegry/profil", { schemaVersion: 1, name: "Sowa" });
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/runner", {
    top10: { arcade: [{ score: 50, at: 1, difficulty: "arcade" }] },
    historyCount: 1,
  });
  // Kanał potwierdzeń idzie przez pośrednika; `gluchy` — od wysłania rozgrywki potwierdzenia nie wracają.
  const kanal = { gluchy: false, wyslane: 0 };
  const serwer = await posrednik(() => kanal.gluchy);
  kanal.koniec = async () => {
    await page.unrouteAll({ behavior: "ignoreErrors" });
    serwer.closeAllConnections();
    serwer.close();
  };
  await page.route(/Firestore\/Write\/channel/, async (route) => {
    const zapytanie = route.request();
    if (zapytanie.method() === "GET") {
      await route.continue({ url: zapytanie.url().replace(":8080/", `:${serwer.address().port}/`) });
      return;
    }
    if ((zapytanie.postData() || "").includes("records.runner.runs")) {
      kanal.wyslane += 1;
      kanal.gluchy = kanal.wyslane === 1;
    }
    await route.continue();
  });
  // Dokument gry trafia do pamięci telefonu, potem rozgrywka: baza ją ma, a telefon o tym nie wie.
  await idz(page, "/SowiaUcieczka/", project);
  expect(await wyniki(page)).toEqual([50]);
  await page.evaluate(() => {
    SowieCloud.submitRun("runner", { score: 100 });
  });
  await expect.poll(() => rozgrywki(project), { timeout: 20_000 }).toBe(1);
  expect(kanal.gluchy).toBe(true);
  return kanal;
}

const rozgrywki = async (project) => (await profil(project)).records?.runner?.runs;
const wyniki = (page) =>
  page.evaluate(async () => (await SowieCloud.topRuns("runner")).map((rozgrywka) => rozgrywka.score));

test("wyjście przed potwierdzeniem z serwera: rozgrywka liczy się raz, a wynik nie ginie z top 10 (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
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
  const kanal = await bezPotwierdzenia(page, project);

  // Dziupla: telefon wysyła rozgrywkę drugi raz, a serwer odmawia. Potem znów gra i następna rozgrywka.
  kanal.gluchy = false;
  await idz(page, "/", project);
  await expect.poll(() => kanal.wyslane, { timeout: 15_000 }).toBe(2);
  expect(await page.evaluate(() => SowieCloud.profile().records.runner.runs)).toBe(1);
  await page.evaluate(() => SowieCloud.flush());
  await idz(page, "/SowiaUcieczka/", project);
  expect(await wyniki(page)).toEqual([100, 50]);
  await page.evaluate(() => {
    SowieCloud.submitRun("runner", { score: 300 });
    return SowieCloud.flush();
  });
  expect(await rozgrywki(project)).toBe(2);
  const gra = await readDoc(project, "sowiegry/profil/sowiegry_gry/runner");
  expect(gra.top10.arcade.map((wpis) => wpis.score)).toEqual([300, 100, 50]);
  expect(gra.historyCount).toBe(3);
  await kanal.koniec();
});

test("spóźniony serwer: gra startuje z pamięci telefonu, a następna rozgrywka nie kasuje wyniku z top 10 (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  const project = uniqueProject(testInfo);
  const kanal = await bezPotwierdzenia(page, project);

  // Od teraz odczyty z serwera stoją. Telefon wysyła rozgrywkę drugi raz, serwer odmawia i SDK cofa ją w pamięci.
  kanal.gluchy = false;
  let otworz = () => {};
  const odczyty = new Promise((gotowe) => (otworz = gotowe));
  await page.route(/Firestore\/Listen\/channel/, async (route) => {
    await odczyty;
    await route.continue().catch(() => {});
  });
  await idz(page, "/", project);
  await expect.poll(() => kanal.wyslane, { timeout: 15_000 }).toBe(2);
  await expect.poll(() => page.evaluate(() => SowieCloud.profile().name)).toBe("Sowa");

  await idz(page, "/SowiaUcieczka/", project);
  expect(await wyniki(page)).toEqual([50]);
  await page.evaluate(() => {
    SowieCloud.submitRun("runner", { score: 300 });
  });
  expect(await wyniki(page)).toEqual([300, 50]);
  // Dłużej niż brama kopii (5 s): zapis dalej czeka, a rozgrywka jest bezpieczna w szkicu.
  await page.waitForTimeout(6500);
  expect(await rozgrywki(project)).toBe(1);
  expect((await szkice(page)).length).toBe(1);

  otworz();
  await expect.poll(() => rozgrywki(project), { timeout: 45_000 }).toBe(2);
  await expect.poll(() => szkice(page)).toEqual([]);
  expect(await wyniki(page)).toEqual([300, 100, 50]);
  const gra = await readDoc(project, "sowiegry/profil/sowiegry_gry/runner");
  expect(gra.top10.arcade.map((wpis) => wpis.score)).toEqual([300, 100, 50]);
  expect(gra.historyCount).toBe(3);
  await kanal.koniec();
});

test("karta ginie bez uprzedzenia: zmiana sprzed chwili i rozgrywka dochodzą przy następnym otwarciu, każda raz (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry/meta", { schemaVersion: 1 });
  await seedDoc(project, "sowiegry/profil", { schemaVersion: 1, name: "Sowa", stats: { leaves: 5 } });
  const kontekst = page.context();
  // Koniec karty jak przy braku pamięci: przeglądarka zabija jej proces, bez `pagehide` i `visibilitychange`.
  // (`Page.crash` przez CDP na maszynach GitHuba nie dawał sygnału `crash` nawet po 90 s).
  const zabij = async (strona) => {
    const padla = strona.waitForEvent("crash", { timeout: 15_000 });
    strona.goto("chrome://kill").catch(() => {});
    await padla;
    await strona.close();
  };
  await idz(page, "/SowieTory/", project);
  await page.evaluate(() => SowieCloud.flush());
  // Szkic powstaje od razu po zmianie, ale najwyżej raz na sekundę — tu ostatnia zmiana strony była dawno.
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    SowieCloud.increment("stats.leaves", 3);
    SowieCloud.updateProfile((dane) => {
      dane.name = "Sowa po awarii";
    });
  });
  await zabij(page);
  expect((await profil(project)).name).toBe("Sowa");

  const druga = await kontekst.newPage();
  await idz(druga, "/", project);
  expect(await druga.evaluate(() => SowieCloud.profile().name)).toBe("Sowa po awarii");
  await expect.poll(async () => (await profil(project)).stats.leaves, { timeout: 20_000 }).toBe(8);
  await expect.poll(() => poczekalnia(druga)).toEqual([]);
  expect(await szkice(druga)).toEqual([]);
  // Koniec rozgrywki i awaria w tej samej chwili. Najpierw potwierdzenie poprzedniego zapisu: SDK wysłałoby go drugi
  // raz, a samego licznika (bez rozgrywki) serwer przed tym nie broni.
  await druga.evaluate(() => SowieCloud.flush());
  await druga.evaluate(() => {
    SowieCloud.submitRun("runner", { score: 700 });
  });
  await zabij(druga);

  const trzecia = await kontekst.newPage();
  await idz(trzecia, "/", project);
  expect(await trzecia.evaluate(() => SowieCloud.profile().records.runner.runs)).toBe(1);
  await expect.poll(() => rozgrywki(project), { timeout: 20_000 }).toBe(1);
  await expect.poll(() => poczekalnia(trzecia)).toEqual([]);
  await trzecia.evaluate(() => SowieCloud.flush());
  const zapis = await profil(project);
  expect([zapis.name, zapis.stats.leaves, zapis.records.runner.runs]).toEqual(["Sowa po awarii", 8, 1]);
  expect((await readDoc(project, "sowiegry/profil/sowiegry_gry/runner")).historyCount).toBe(1);
  expect(await szkice(trzecia)).toEqual([]);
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
  // Karta zamknięta od razu po zmianie. Pod obciążeniem przeglądarka nie wysyła wtedy żadnego zdarzenia i zmianę ratuje
  // szkic — a ten powstaje najwyżej raz na sekundę (tuż po starcie strona zapisuje w nim własne zmiany).
  await page.waitForTimeout(1200);
  await zmiana(page, 15, "skorka:noir");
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

test("na zmianę na dwóch urządzeniach: top 10, rekord i Sowi mnożnik się nie cofają, a Rekordy pokazują obie listy (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(120_000);
  const project = uniqueProject(testInfo);
  const zadania = [
    { id: "x", progress: 0 },
    { id: "y", progress: 0 },
  ];
  await seedDoc(project, "sowiegry/meta", { schemaVersion: 1 });
  await seedDoc(project, "sowiegry/profil", { schemaVersion: 1, name: "Sowa", academy: { xp: 100, feathers: 10 } });
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/runner", { tasks: { level: 1, completed: 0, active: zadania } });
  const rozgrywka = (strona, score) =>
    strona.evaluate((wynik) => {
      SowieCloud.submitRun("runner", { score: wynik });
      return SowieCloud.flush();
    }, score);
  const baza = async () => {
    const zapis = await profil(project);
    const gra = await readDoc(project, "sowiegry/profil/sowiegry_gry/runner");
    return [
      gra.top10.arcade.map((wpis) => wpis.score),
      zapis.records.runner.arcade.bestScore,
      zapis.records.runner.runs,
    ];
  };

  // Telefon gra, a potem gra zostaje na nim otwarta w tle.
  await idz(page, "/SowiaUcieczka/", project);
  await rozgrywka(page, 500);
  await page.evaluate(() => SowieCloud.flush());
  await setVisibility(page, "hidden");
  await page.waitForTimeout(10_500);

  // Tablet: lepsza rozgrywka i 6 ukończonych zadań biegu.
  const { context } = await newDevice(browser, testInfo.project.use);
  const tablet = await context.newPage();
  await idz(tablet, "/SowiaUcieczka/", project);
  await tablet.evaluate(() =>
    SowieCloud.updateGame("runner", (dokument) => {
      dokument.tasks = { ...dokument.tasks, level: 3, completed: 6 };
    }),
  );
  await rozgrywka(tablet, 900);
  expect(await baza()).toEqual([[900, 500], 900, 2]);

  // Powrót do gry na telefonie i od razu koniec następnej rozgrywki.
  await setVisibility(page, "visible");
  await rozgrywka(page, 700);
  expect(await baza()).toEqual([[900, 700, 500], 900, 3]);
  expect(await page.evaluate(() => SowiaUcieczka.tasks().level)).toBe(3);
  await expect(page.locator("[data-multiplier]").first()).toHaveText("×3");

  // Tablet zna tylko dwie rozgrywki, ale okno Rekordów dociąga z serwera wszystkie trzy. Potem gra od nowa.
  await idz(tablet, "/menu.html", project);
  await tablet.getByRole("tab", { name: "Sowa" }).tap();
  await tablet.locator('[data-records="runner"]').tap();
  const okno = tablet.getByRole("dialog", { name: /Rekordy — Sowia Ucieczka/ });
  await expect(okno.locator(".menu-top li strong")).toHaveText(["900 pkt", "700 pkt", "500 pkt"]);
  await rozgrywka(page, 800);
  await idz(tablet, "/SowiaUcieczka/", project);
  await rozgrywka(tablet, 600);
  expect(await baza()).toEqual([[900, 800, 700, 600, 500], 900, 5]);
  await context.close();
});
