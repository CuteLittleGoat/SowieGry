// Event „Pogotowie Duszkowe” na telefonie, emulator Firestore: od włączenia w panelu admina, przez tropienie w ośmiu
// grach i łapanie duszków palcem na strychu, po Buurmistrza, strój, lampkę, powtórkę i wyłączenie eventu.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");
const { krokiGier } = require("../gry-eventu");

// Zapis czeka na świeże dane z serwera do 8 s (FRESH_WAIT_MS w shared/sowie-cloud.js), więc sprawdzanie bazy też czeka.
const BAZA = { timeout: 15_000 };
const DUSZKI = ["budzik", "busola", "burza", "burak", "bukiet", "buleczki", "buty", "buziak"];

const profil = (project) => readDoc(project, "sowiegry/profil");
const zapisane = async (project, edycja = "e1") =>
  Object.keys((await profil(project))?.eventy?.postep?.duszki?.[edycja]?.wskazowki || {}).sort();

const KROKI = krokiGier({
  runner: { id: "budzik", linijka: "Pogotowie Duszkowe: coś dzwoni w Mieście" },
  sowa3: { id: "busola", linijka: "Pogotowie Duszkowe: ktoś zabłądził na torach" },
  jumper: { id: "burza", linijka: "Pogotowie Duszkowe: coś grzmi wysoko" },
  ogrody: { id: "burak" },
  szklarnia: { id: "bukiet", opis: "Ktoś tu buczy!" },
  trojki: { id: "buleczki" },
  farma: { id: "buty", nazwa: "Kalosze, które chodzą same" },
  pupil: { id: "buziak", napis: "Buuziak" },
});

async function otworzPanel(browser, project, options) {
  const { context } = await newDevice(browser, options, { unlocked: false });
  const page = await context.newPage();
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await waitForCloud(page);
  await expect(page.locator("[data-admin-create]")).toBeVisible();
  await page.locator("[data-events-box] summary").tap();
  const wiersz = page.locator('[data-event-wiersz="duszki"]');
  await expect(wiersz).toBeVisible();
  return {
    context,
    page,
    wiersz,
    async akcja(nazwa, potwierdz) {
      await wiersz.locator(`[data-action="event-${nazwa}"]`).tap();
      await page.getByRole("button", { name: potwierdz }).tap();
    },
  };
}

// Zgłoszenie przyjęte przed chwilą (edycja 1) i zapisane zadania.
async function zgloszenie(project, wskazowki = []) {
  const od = Date.now() - 60_000;
  await seedDoc(project, "sowiegry/meta", {
    eventy: { aktywny: "duszki", edycje: { duszki: 1 }, od: { duszki: od } },
  });
  await seedDoc(project, "sowiegry/profil", {
    eventy: {
      postep: {
        duszki: { e1: { start: od, wskazowki: Object.fromEntries(wskazowki.map((id) => [id, od])), liczniki: {} } },
      },
    },
  });
}

async function doDziupli(page, project) {
  await page.goto(cloudUrl("/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await expect(page.locator(".se-karta")).toBeVisible();
}

const wStronie = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

// Łapanie palcem: palec idzie tam, gdzie teraz jest duszek (`cel` — selektor), a światło jest nad palcem.
async function lapPalcem(page, cel, koniec) {
  const palec = await page.context().newCDPSession(page);
  const dotyk = (type, punkt) =>
    palec.send("Input.dispatchTouchEvent", { type, touchPoints: punkt ? [{ x: punkt.x, y: punkt.y }] : [] });
  const miejsce = () =>
    page.evaluate((selektor) => {
      const strych = document.querySelector(".se-strych");
      const node = strych && document.querySelector(selektor);
      if (!node) return null;
      const box = node.getBoundingClientRect();
      // 54 jednostki strychu (NAD_PALCEM w strych.js) niżej.
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 + (54 * strych.clientWidth) / 320 };
    }, cel);
  let punkt = null;
  for (let proba = 0; proba < 50 && !punkt; proba += 1) punkt = await miejsce();
  await dotyk("touchStart", punkt);
  await expect
    .poll(
      async () => {
        const teraz = await miejsce();
        if (teraz) await dotyk("touchMove", teraz);
        return page.locator(koniec).count();
      },
      { timeout: 45_000, intervals: [40] },
    )
    .toBeGreaterThan(0);
  await dotyk("touchEnd");
}

// Łapanie z „Pomóż mi” dwa razy: Sowa Duszkołap prowadzi rurę sama.
async function zPomoca(page) {
  await page.getByRole("button", { name: "Pomóż mi", exact: true }).tap();
  await page.getByRole("button", { name: "Pomóż mi bardziej" }).tap();
  await expect(page.locator('[data-event-akcja="pomoz"]')).toBeDisabled();
}

async function buurmistrz(page, lap) {
  await page.getByRole("button", { name: "Kto tam?" }).tap();
  await expect(page.locator(".se-kwestia")).toContainText("Kto wydał zgodę na odkurzanie?");
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Krzyżujemy rury!" }).tap();
  await expect(page.locator("[data-lowy-zdanie]")).toHaveText("Jestem urzędem. Urzędów się nie wciąga!");
  await lap();
  await expect(page.locator(".se-kwestia")).toContainText("Ja też się bałem ciemności", { timeout: 30_000 });
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Dobranoc, duszki!" }).tap();
  await expect(page.getByRole("img", { name: "Strych świeci" })).toBeVisible();
}

test("Pogotowie Duszkowe: od panelu admina, przez osiem gier i strych, do stroju; powtórka i wyłączenie (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/szklarnia", { tutorialDone: true });
  const panel = await otworzPanel(browser, project, testInfo.project.use);
  await panel.akcja("wlacz", "Tak, włącz");
  await expect(panel.page.locator("[data-admin-message]")).toHaveText("Włączono „Pogotowie Duszkowe” (edycja 1).");
  await expect(panel.wiersz.locator("[data-event-opis]")).toContainText("Gracz jeszcze nie odebrał zgłoszenia.");

  await doDziupli(page, project);
  await expect(page.locator(".se-karta")).toContainText("Coś buczy na strychu!");
  await page.locator(".se-okno").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Kto tu zahukał po pomoc?");
  for (let kwestia = 0; kwestia < 3; kwestia += 1) await page.getByRole("button", { name: "Dalej" }).tap();
  await expect(page.locator(".se-kwestia")).toContainText("nigdy nie krzyżujemy rur");
  await page.getByRole("button", { name: "Łapmy duszki!" }).tap();
  await expect(page.locator(".se-postep")).toContainText("0 z 8");
  await expect(page.locator(".se-dowod")).toHaveCount(8);
  await expect(page.locator("[data-event-lowy]")).toHaveCount(0);
  expect(await wStronie(page)).toBe(true);
  for (const { id, adres } of KROKI) {
    const link = await page.locator(`[data-wskazowka="${id}"] .se-graj`).getAttribute("href");
    expect(new URL(link, "http://x/").pathname).toBe(adres.split("?")[0]);
  }
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-dz-cards] .se-znaczek")).toHaveCount(8);
  await page.evaluate(() => window.SowieCloud.flush());

  for (const krok of KROKI) {
    await page.goto(cloudUrl(krok.adres, project), { waitUntil: "load" });
    await waitForCloud(page);
    await page.waitForFunction((nazwa) => window[nazwa]?.ready?.(), krok.gra, { timeout: 20_000 });
    if (krok.linijka) await expect(page.locator("[data-clue-note]")).toHaveText(krok.linijka);
    await krok.dorecz(page);
  }
  await doDziupli(page, project);
  await expect.poll(() => zapisane(project), BAZA).toEqual([...DUSZKI].sort());

  // Wytropione duszki czekają na strychu, ale jeszcze się nie liczą.
  await expect(page.locator(".se-karta")).toContainText("Duszki: 0 z 8");
  await expect(page.locator("[data-dz-cards] .se-znaczek")).toHaveCount(0);
  await page.locator(".se-karta").tap();
  await expect(page.locator("[data-event-lowy]")).toHaveCount(8);
  for (const [numer, id] of DUSZKI.entries()) {
    await page.locator(`[data-event-lowy="lowy-${id}"]`).tap();
    await expect(page.locator(`[data-strych="${id}"]`)).toBeInViewport({ ratio: 0.99 });
    await expect(page.locator('[data-event-akcja="pomoz"]')).toBeInViewport({ ratio: 0.99 });
    await zPomoca(page);
    await expect(page.locator(`[data-lowy-zlapany="${id}"]`)).toBeVisible({ timeout: 45_000 });
    await page.getByRole("button", { name: "Odstaw słoik na półkę" }).tap();
    if (numer < 7) await expect(page.locator(".se-postep")).toContainText(`${numer + 1} z 8`);
  }
  await expect(page.locator(".se-dowod.is-znaleziony")).toHaveCount(8);
  await expect.poll(async () => (await zapisane(project)).length, BAZA).toBe(16);

  const piorka = () => page.evaluate(() => window.SowieAcademy.snapshot().feathers);
  const przedFinalem = await piorka();
  await buurmistrz(page, () => zPomoca(page));
  await page.getByRole("button", { name: "Załóż strój" }).tap();
  await expect(page.locator("[data-event-stroj]")).toHaveText("Sówka nosi strój Sowy Duszkołap.");
  await page.getByRole("button", { name: "Zawieś lampkę z duszkami" }).tap();
  await expect(page.getByRole("button", { name: "Zawieś lampkę z duszkami" })).toHaveCount(0);
  await expect.poll(async () => (await profil(project))?.dziupla?.placed?.sufit, BAZA).toBe("sufit:duszki");
  await expect.poll(async () => (await profil(project))?.shop?.wyglad?.skorka, BAZA).toBe("skorka:duszkolap");
  const poFinale = (await profil(project)).eventy;
  expect(Object.keys(poFinale.nagrody).sort()).toEqual(["ozdoba:sufit:duszki", "skorka:duszkolap"]);
  expect(await piorka()).toBe(przedFinalem);
  await page.keyboard.press("Escape");
  // Lampka wisi od razu, bez odświeżania strony.
  await expect(page.locator("[data-dz-ceiling] svg circle")).not.toHaveCount(1);

  // „Powtórz od nowa”: puste słoiki, a strój i lampka zostają.
  await panel.akcja("powtorz", "Tak, powtórz");
  await expect(panel.page.locator("[data-admin-message]")).toContainText("edycja 2");
  await expect(page.locator(".se-karta")).toContainText("Coś buczy na strychu!");
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Połowa duszków była z kurzu.");
  for (let kwestia = 0; kwestia < 3; kwestia += 1) await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Łapmy duszki!" }).tap();
  await expect(page.locator(".se-dowod.is-znaleziony")).toHaveCount(0);
  await expect
    .poll(async () => (await profil(project))?.eventy?.postep?.duszki?.e2?.start || 0, BAZA)
    .toBeGreaterThan(0);
  const poPowtorce = await profil(project);
  expect(poPowtorce.eventy.nagrody).toEqual(poFinale.nagrody);
  expect(poPowtorce.eventy.postep.duszki.e1).toEqual(poFinale.postep.duszki.e1);
  await page.keyboard.press("Escape");

  await panel.akcja("wylacz", "Tak, wyłącz");
  await expect(page.locator(".se-okno, .se-karta, .se-znaczek")).toHaveCount(0);
  const zostalo = await page.evaluate(() => window.SowieCloud.profile());
  expect(zostalo.shop.wyglad.skorka).toBe("skorka:duszkolap");
  expect(zostalo.dziupla.placed.sufit).toBe("sufit:duszki");
  expect(errors).toEqual([]);
  await panel.context.close();
});

test("Pogotowie Duszkowe, strych: łapanie palcem i strzałkami, wyjście nic nie psuje, złapany od razu zapisany; druga edycja daje 15 piórek (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(150_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await zgloszenie(project, [...DUSZKI, ...DUSZKI.slice(0, 5).map((id) => `lowy-${id}`)]);
  await doDziupli(page, project);
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-postep")).toContainText("5 z 8");

  // Wyjście w trakcie: duszek dalej czeka, nic się nie zapisało.
  await page.locator('[data-event-lowy="lowy-buty"]').tap();
  await expect(page.locator("[data-lowy-zdanie]")).toContainText("Złap oba.");
  expect(await wStronie(page)).toBe(true);
  await page.keyboard.press("Escape");
  await page.locator(".se-karta").tap();
  await expect(page.locator("[data-event-lowy]")).toHaveCount(3);

  // Palec: światło jest nad palcem, a strona się nie przewija.
  await page.locator('[data-event-lowy="lowy-buziak"]').tap();
  await lapPalcem(page, '[data-duch="buziak"]', '[data-lowy-zlapany="buziak"]');
  await expect.poll(async () => (await zapisane(project)).includes("lowy-buziak"), BAZA).toBe(true);
  // Zamknięcie arkusza przed odstawieniem słoika niczego nie gubi.
  await page.keyboard.press("Escape");
  await expect(page.locator(".se-karta")).toContainText("Duszki: 6 z 8");
  await page.locator(".se-karta").tap();

  // Klawiatura: strzałki prowadzą światło.
  await page.locator('[data-event-lowy="lowy-buleczki"]').tap();
  const strych = page.locator(".se-strych");
  await strych.focus();
  const krag = () => page.locator(".se-krag:not(.is-drugi)").evaluate((node) => Number(node.getAttribute("cx")));
  await page.keyboard.down("ArrowLeft");
  await expect.poll(krag).toBeLessThan(120);
  await page.keyboard.up("ArrowLeft");
  const stoi = await krag();
  await page.waitForTimeout(200);
  expect(Math.abs((await krag()) - stoi)).toBeLessThan(1);
  await zPomoca(page);
  await expect(page.locator('[data-lowy-zlapany="buleczki"]')).toBeVisible({ timeout: 45_000 });
  await page.getByRole("button", { name: "Odstaw słoik na półkę" }).tap();
  await page.locator('[data-event-lowy="lowy-buty"]').tap();
  await zPomoca(page);
  await expect(page.locator('[data-lowy-zlapany="buty"]')).toBeVisible({ timeout: 45_000 });
  await page.getByRole("button", { name: "Odstaw słoik na półkę" }).tap();

  // Buurmistrz palcem: światło gracza na świetle Sowy Duszkołap.
  await buurmistrz(page, () => lapPalcem(page, ".se-krag.is-drugi", ".se-strych.is-jasno"));
  await expect
    .poll(async () => (await profil(project)).eventy.nagrody?.["skorka:duszkolap"] || 0, BAZA)
    .toBeGreaterThan(0);

  // Druga edycja z kompletem duszków: pieczątka ×2 i 15 piórek, tylko raz.
  const meta = await readDoc(project, "sowiegry/meta");
  await seedDoc(project, "sowiegry/meta", {
    ...meta,
    eventy: { aktywny: "duszki", edycje: { duszki: 2 }, od: { duszki: Date.now() } },
  });
  await doDziupli(page, project);
  await page.evaluate(
    async (wszystkie) => {
      const { dopiszWskazowke, przyjmij } = await import("/SowieEventy/silnik/stan.js");
      window.SowieCloud.updateProfile((profile) => {
        przyjmij(profile, "duszki", 2, Date.now());
        for (const id of wszystkie) dopiszWskazowke(profile, "duszki", 2, id, Date.now());
      });
      await window.SowieCloud.flush();
    },
    [...DUSZKI, ...DUSZKI.map((id) => `lowy-${id}`)],
  );
  await page.reload({ waitUntil: "load" });
  await waitForCloud(page);
  await page.locator(".se-karta").tap();
  const piorka = () => page.evaluate(() => window.SowieAcademy.snapshot().feathers);
  const przed = await piorka();
  await buurmistrz(page, () => zPomoca(page));
  await expect(page.getByRole("img", { name: "Strych świeci" })).toContainText("×2");
  await expect(page.locator(".se-nagroda")).toContainText("Kombinezon już masz");
  await expect.poll(piorka).toBe(przed + 15);
  expect(errors).toEqual([]);
});
