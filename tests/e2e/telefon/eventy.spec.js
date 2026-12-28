// Sowie Eventy (Analiza 15) na telefonie, emulator Firestore: panel admina, gość w Dziupli i Teczka sprawy. Wskazówki
// w grach mają osobne testy niżej.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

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
