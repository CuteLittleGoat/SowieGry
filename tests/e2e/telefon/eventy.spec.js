// Sowie Eventy (Analiza 15) na telefonie, emulator Firestore: panel admina, gość w Dziupli i Teczka sprawy. Wskazówki
// w grach mają osobne testy niżej.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

// Panel admina na drugim telefonie (urządzenie bez hasła gracza).
async function openPanel(browser, project, options) {
  const { context } = await newDevice(browser, options, { unlocked: false });
  const page = await context.newPage();
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await waitForCloud(page);
  await expect(page.locator("[data-event-wiersz]")).toHaveCount(1);
  return { page, context };
}

// Przycisk karty eventu i potwierdzenie.
async function akcja(panel, nazwa, potwierdz) {
  await panel.locator(`[data-action="event-${nazwa}"]`).tap();
  await panel.getByRole("button", { name: potwierdz }).tap();
}

const profil = (project) => readDoc(project, "sowiegry/profil");

test("Sowie Eventy: panel włącza sprawę, Dziupla prowadzi od zlecenia do stroju, powtórka od zera zostawia strój (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  const pliki = [];
  page.on("request", (request) => request.url().includes("/SowieEventy/") && pliki.push(request.url()));

  // Bez eventu Dziupla nie wczytuje niczego z folderu SowieEventy/.
  await page.goto(cloudUrl("/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await expect(page.locator("[data-dz-tasks]")).toContainText("Zadania dnia");
  await expect(page.locator(".se-okno, .se-karta")).toHaveCount(0);
  expect(pliki).toEqual([]);

  // Panel: „Włącz” — gość siada w oknie otwartej Dziupli bez odświeżania.
  const { page: panel, context } = await openPanel(browser, project, testInfo.project.use);
  await expect(panel.locator("[data-event-status]")).toHaveText("wyłączony");
  await akcja(panel, "wlacz", "Tak, włącz");
  await expect(panel.locator("[data-admin-message]")).toHaveText("Włączono „Kto liże cukierki?” (edycja 1).");
  await expect(panel.locator("[data-event-status]")).toHaveText("włączony");
  await expect(page.locator(".se-karta")).toContainText("Nowa sprawa!");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  // Zlecenie i przyjęcie sprawy.
  await page.locator(".se-okno").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Padał deszcz.");
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Przyjmuję sprawę" }).tap();
  await expect(page.locator(".se-postep")).toContainText("0 z 7");
  await expect(page.locator(".se-dowod .se-graj")).toHaveCount(7);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-dz-cards] .se-znaczek")).toHaveCount(7);
  await expect.poll(async () => (await profil(project))?.eventy?.postep?.noir?.e1?.start || 0).toBeGreaterThan(0);

  // Komplet wskazówek (gry mają osobne testy) i wejście prosto do Teczki.
  await page.evaluate(async () => {
    const { dopiszWskazowke } = await import("/SowieEventy/silnik/stan.js");
    const { NOIR } = await import("/SowieEventy/noir/event.js");
    window.SowieCloud.updateProfile((profile) => {
      for (const { id } of NOIR.wskazowki) dopiszWskazowke(profile, "noir", 1, id, Date.now());
    });
    await window.SowieCloud.flush();
  });
  await page.goto(cloudUrl("/", project, "#sledztwo"), { waitUntil: "load" });
  await page.reload({ waitUntil: "load" });
  await expect(page.locator(".se-dowod.is-znaleziony")).toHaveCount(7);
  await expect(page.locator("[data-dz-cards] .se-znaczek")).toHaveCount(0);

  // Zły podejrzany żartuje, właściwy kończy sprawę.
  await page.locator('[data-podejrzany="dymek"]').tap();
  await expect(page.locator("[data-event-odpowiedz]")).toContainText("Nie mam nawet języka!");
  await page.locator('[data-podejrzany="kamerdyner"]').tap();
  await expect(page.locator(".se-kwestia")).toContainText("Były takie słodkie");
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Zamknij sprawę" }).tap();
  await expect(page.getByRole("img", { name: "Sprawa rozwiązana" })).toContainText("ROZWIĄZANE");
  await page.getByRole("button", { name: "Załóż teraz" }).tap();
  await expect(page.locator("[data-event-stroj]")).toHaveText("Sówka nosi strój Sowy Noir.");
  await expect.poll(async () => (await profil(project))?.shop?.wyglad?.skorka).toBe("skorka:noir");
  const poFinale = (await profil(project)).eventy;
  expect(poFinale.nagrody["skorka:noir"]).toBeGreaterThan(0);
  await page.keyboard.press("Escape");

  // „Powtórz od nowa”: nowa edycja bez wskazówek, strój i stara edycja zostają.
  await akcja(panel, "powtorz", "Tak, powtórz");
  await expect(panel.locator("[data-admin-message]")).toHaveText(
    "„Kto liże cukierki?” zaczyna się od nowa (edycja 2).",
  );
  await expect(page.locator(".se-karta")).toContainText("Nowa sprawa!");
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Myślałam, że to koniec.");
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Przyjmuję sprawę" }).tap();
  await expect(page.locator(".se-dowod.is-znaleziony")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await profil(project))?.eventy?.postep?.noir?.e2?.start || 0).toBeGreaterThan(0);
  const poPowtorce = await profil(project);
  expect(poPowtorce.eventy.nagrody).toEqual(poFinale.nagrody);
  expect(poPowtorce.eventy.postep.noir.e1).toEqual(poFinale.postep.noir.e1);
  expect(poPowtorce.shop.wyglad.skorka).toBe("skorka:noir");

  // „Wyłącz”: gość i karta znikają, strój zostaje.
  await akcja(panel, "wylacz", "Tak, wyłącz");
  await expect(page.locator(".se-okno, .se-karta, .se-znaczek")).toHaveCount(0);
  expect(await page.evaluate(() => window.SowieCloud.profile().shop.wyglad.skorka)).toBe("skorka:noir");
  expect(errors).toEqual([]);
  await context.close();
});

// ---------- Wskazówki w grach ----------

// Śledztwo w toku (edycja 1, sprawa przyjęta) zapisane w bazie i otwarta gra.
async function graWSledztwie(page, project, adres, { proby = {}, gra } = {}) {
  const od = Date.now() - 60_000;
  await seedDoc(project, "sowiegry/meta", { eventy: { aktywny: "noir", edycje: { noir: 1 }, od: { noir: od } } });
  await seedDoc(project, "sowiegry/profil", {
    eventy: { postep: { noir: { e1: { start: od, wskazowki: {}, liczniki: {}, proby } } } },
  });
  await page.goto(cloudUrl(adres, project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction((nazwa) => window[nazwa]?.ready?.(), gra, { timeout: 20_000 });
}

const wskazowkiGracza = async (project) =>
  Object.keys((await profil(project))?.eventy?.postep?.noir?.e1?.wskazowki || {});

// `przeskok` — metry tuż przed próg; `podstaw` — ustawia sowie wskazówkę z trasy pod nos.
const BIEGI = [
  {
    gra: "SowiaUcieczka",
    adres: "/SowiaUcieczka/?seed=lupa",
    id: "papierek",
    prog: 2100,
    przeskok: 2095,
    slaby: 700,
    poUldze: 1850,
    linijka: "Śledztwo: coś leży na Osiedlu PRL",
    tresc: "odcisk raciczki",
    podstaw: () => {
      const { clues, state } = window.SowiaUcieczka;
      Object.assign(clues().list[0], { x: state().owl.x, y: state().owl.y - 0.4 });
    },
  },
  {
    gra: "SowieTory",
    adres: "/SowieTory/?seed=lupa&plansza=3",
    id: "dziki",
    prog: 2800,
    przeskok: 390,
    linijka: "Śledztwo: dziki z Blokowiska coś widziały",
    tresc: "Kto by je lizał?",
    podstaw: () => {
      const { clues, state } = window.SowieTory;
      Object.assign(clues().list[0], { at: state().stageDistance, lane: 0 });
    },
  },
  {
    gra: "SowaWChmurach",
    adres: "/SowaWChmurach/?seed=lupa",
    id: "rekawiczka",
    prog: 450,
    przeskok: 445,
    linijka: "Śledztwo: coś białego wisi na chmurach",
    tresc: "klei się od lukru",
    podstaw: () => {
      const { clues, state } = window.SowaWChmurach;
      Object.assign(clues().list[0], { x: state().owl.x, y: state().owl.y + 0.5 });
    },
  },
];

for (const bieg of BIEGI) {
  test(`Sowie Eventy, ${bieg.gra}: linijka na starcie, wskazówka na trasie, zapis od razu i treść na wynikach (emulator)`, async ({
    page,
  }, testInfo) => {
    const project = uniqueProject(testInfo);
    const errors = watchErrors(page);
    await graWSledztwie(page, project, bieg.adres, bieg);
    const linijka = page.locator("[data-clue-note]");
    await expect(linijka).toHaveText(bieg.linijka);
    await expect(page.locator("[data-start]")).toBeInViewport();
    const gra = (fn, wartosc) =>
      page.evaluate(
        ([nazwa, kod, liczba]) => new Function("g", "x", `return (${kod})(g, x)`)(window[nazwa], liczba),
        [bieg.gra, fn.toString(), wartosc],
      );

    // Bieg bez wskazówki, ale niezły: następnym razem jest bliżej.
    let prog = bieg.prog;
    await page.locator("[data-start]").click();
    expect(await gra((g) => g.clues().next)).toBe(prog);
    if (bieg.slaby) {
      await gra((g, metry) => {
        g.hold(true);
        g.warp(metry);
        g.advance(0.05);
        g.end();
        g.hold(false);
      }, bieg.slaby);
      await expect(page.locator("[data-results-score]")).toBeVisible();
      await expect(page.locator("[data-results-note]")).toHaveCount(0);
      await page.getByRole("button", { name: "Jeszcze raz" }).click();
      prog = bieg.poUldze;
      expect(await gra((g) => g.clues().next)).toBe(prog);
    }

    // Za progiem wisi lupa; dotknięta zapisuje się od razu, jeszcze w trakcie biegu.
    await gra((g, metry) => {
      g.hold(true);
      g.warp(metry);
      for (let krok = 0; krok < 100 && !g.clues().list.length; krok += 1) g.advance(0.05);
    }, bieg.przeskok);
    expect(await gra((g) => g.clues().list.length)).toBe(1);
    await page.evaluate(bieg.podstaw);
    await gra((g) => g.advance(0.05));
    await expect.poll(() => wskazowkiGracza(project)).toEqual([bieg.id]);
    expect(await gra((g) => g.screen())).toBe("playing");
    await expect(page.locator(".sowie-toast-chip", { hasText: "Wskazówka!" })).toBeVisible({ timeout: 10_000 });
    await gra((g) => {
      g.hold(false);
      g.end();
    });
    await expect(page.locator("[data-results-note]")).toContainText(bieg.tresc);
    await expect(page.locator("[data-results-note]")).toBeInViewport();

    // Znaleziona już się nie pojawia, a linijka znika.
    await page.getByRole("button", { name: "Jeszcze raz" }).click();
    expect(await gra((g) => g.clues())).toEqual({ next: Infinity, list: [] });
    await expect(linijka).toBeHidden();
    expect(errors).toEqual([]);
  });
}
