// Event „Eliksir Dobrego Hu-hu” (Analiza 16) na telefonie, emulator Firestore: od włączenia w panelu admina, przez
// zbieranie na Farmie i kociołek w Sowiogrodzie, po sortowanie fiolek, nową grę, strój, powtórkę i wyłączenie eventu.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

// Zapis czeka na świeże dane z serwera do 8 s (FRESH_WAIT_MS w shared/sowie-cloud.js), więc sprawdzanie bazy też czeka.
const BAZA = { timeout: 15_000 };

const profil = (project) => readDoc(project, "sowiegry/profil");

async function otworzPanel(browser, project, options) {
  const { context } = await newDevice(browser, options, { unlocked: false });
  const page = await context.newPage();
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await waitForCloud(page);
  await expect(page.locator("[data-admin-create]")).toBeVisible();
  await page.locator("[data-events-box] summary").tap();
  const wiersz = page.locator('[data-event-wiersz="alchemik"]');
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

// Event przyjęty przed chwilą (edycja 1) i — opcjonalnie — zebrane esencje.
async function zlecenie(project, wskazowki = []) {
  const od = Date.now() - 60_000;
  await seedDoc(project, "sowiegry/meta", {
    eventy: { aktywny: "alchemik", edycje: { alchemik: 1 }, od: { alchemik: od } },
  });
  await seedDoc(project, "sowiegry/profil", {
    eventy: {
      postep: {
        alchemik: { e1: { start: od, wskazowki: Object.fromEntries(wskazowki.map((id) => [id, od])), liczniki: {} } },
      },
    },
  });
}

async function doDziupli(page, project, hash = "") {
  await page.goto(cloudUrl("/", project, hash), { waitUntil: "load" });
  await waitForCloud(page);
  await expect(page.locator(".se-karta")).toBeVisible();
}

async function doFarmy(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/?ziarno=f-e2e01&poranek=0", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

const farma = (page, fn, arg) => page.evaluate(fn, arg);

// Zbiór dojrzałych roślin sierpem: `sztuki` razy na kafelku `index` obszaru.
const zbierz = (page, obszar, index, roslina, sztuki) =>
  farma(
    page,
    ([area, tile, plant, count]) => {
      const F = window.SowiaFarma;
      for (let sztuka = 0; sztuka < count; sztuka += 1) {
        F.setTile(area, tile, { t: "grzadka", plant, age: 40, harvests: 0, sown: 1, wet: 1 });
        F.act(area, tile);
      }
    },
    [obszar, index, roslina, sztuki],
  );

const esencje = async (project, edycja = "e1") =>
  Object.keys((await profil(project))?.eventy?.postep?.alchemik?.[edycja]?.wskazowki || {}).sort();

// Układa planszę finału palcem, idąc za „Pomóż mi”.
async function uloz(page) {
  const pomoz = page.locator('[data-event-akcja="pomoz"]');
  for (let ruch = 0; ruch < 40; ruch += 1) {
    if (!(await pomoz.count()) || (await pomoz.isDisabled())) return ruch;
    await pomoz.tap();
    const dokad = await page.locator(".fiolki-fiolka.is-dokad").getAttribute("data-fiolka");
    await page.locator(".fiolki-fiolka.is-skad").tap();
    await page.locator(`[data-fiolka="${dokad}"]`).tap();
  }
  throw new Error("plansza nieułożona po 40 ruchach");
}

test("Eliksir Dobrego Hu-hu: od panelu admina do nowej gry; powtórka zostawia grę i strój (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(150_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const panel = await otworzPanel(browser, project, testInfo.project.use);
  await panel.akcja("wlacz", "Tak, włącz");
  await expect(panel.page.locator("[data-admin-message]")).toHaveText("Włączono „Eliksir Dobrego Hu-hu” (edycja 1).");
  await expect(panel.wiersz.locator("[data-event-opis]")).toContainText("Gracz jeszcze nie przyjął zlecenia.");
  await expect(panel.page.locator('[data-event-wiersz="noir"] [data-event-status]')).toHaveText("wyłączony");

  // Zlecenie w Dziupli; nowej gry jeszcze nigdzie nie widać.
  await doDziupli(page, project);
  await expect(page.locator(".se-karta")).toContainText("Nowy przepis!");
  await expect(page.locator('[data-dz-cards] [data-play="fiolki"]')).toHaveCount(0);
  await page.locator(".se-okno").tap();
  await expect(page.locator(".se-kwestia")).toContainText("A-psik!");
  for (let kwestia = 0; kwestia < 3; kwestia += 1) await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Pomogę!" }).tap();
  await expect(page.locator(".se-postep")).toContainText("0 z 5");
  await expect(page.locator(".se-dowod")).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("button", { name: "Graj w Sowią Farmę" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-dz-cards] .se-znaczek")).toHaveCount(1);
  await page.evaluate(() => window.SowieCloud.flush());

  // Farma: noce, zbiory, Las i targ — zwykłą grą.
  await doFarmy(page, project);
  await farma(page, async () => {
    for (let noc = 0; noc < 3; noc += 1) {
      await window.SowiaFarma.sleep();
      window.SowiaFarma.closeSheet();
    }
  });
  await expect.poll(() => esencje(project), BAZA).toEqual(["granatowa"]);
  await zbierz(page, "pole", 12, "rzodkiewka", 6);
  await zbierz(page, "pole", 13, "marchew", 9);
  await zbierz(page, "ogrod", 0, "tulipan", 5);
  await expect.poll(() => esencje(project), BAZA).toEqual(["granatowa", "rozowa", "zielona"]);

  // Kociołek w Sowiogrodzie pokazuje, czego brakuje.
  await farma(page, () => {
    window.SowiaFarma.enter("miasto");
    window.SowiaFarma.settle();
    window.SowiaFarma.focus(4, 6);
  });
  const swiat = await page.locator("[data-world]").boundingBox();
  const kafelek = await farma(page, () => window.SowiaFarma.tileCenter(5, 7));
  await page.mouse.click(swiat.x + kafelek.x, swiat.y + kafelek.y);
  await farma(page, () => window.SowiaFarma.settle());
  const okno = page.locator('[data-event-zbiory="alchemik"]');
  await expect(okno.locator(".is-znaleziony")).toHaveCount(3);
  await expect(okno.locator('[data-wskazowka="bursztynowa"] .se-licznik')).toHaveText("0 z 8");
  await page.locator(".farma-sheet").getByRole("button", { name: "Zamknij" }).last().tap();

  // Targ: sprzedaż wszystkich plonów.
  const stragan = await farma(page, () => {
    const F = window.SowiaFarma;
    const { x, y, w = 1 } = F.scene().objects.find((item) => item.kind === "stall");
    F.focus(x, y + 1);
    return [x + Math.floor(w / 2), y];
  });
  const punkt = await farma(page, ([x, y]) => window.SowiaFarma.tileCenter(x, y), stragan);
  await page.mouse.click(swiat.x + punkt.x, swiat.y + punkt.y);
  await farma(page, () => window.SowiaFarma.settle());
  await page.getByRole("button", { name: "Sprzedaj wszystkie plony" }).tap();
  await expect.poll(() => esencje(project), BAZA).toEqual(["granatowa", "rozowa", "zielona", "zlota"]);
  await farma(page, () => {
    window.SowiaFarma.closeSheet();
    window.SowiaFarma.leave();
  });

  // Las: osiem sztuk runa.
  const znalezione = await farma(page, () => {
    const F = window.SowiaFarma;
    F.forestMorning();
    F.setForest({ glades: ["brama", "zagajnik", "zakatek"], pile: null, imps: [] });
    for (let ranek = 0; ranek < 12 && F.state().las.stats.foraged < 8; ranek += 1) {
      F.forestMorning();
      F.setForest({ pile: null, imps: [], truffle: null });
      F.enter("las");
      for (const { tile } of F.woods().spots) {
        F.tap(tile.x, tile.y);
        F.settle();
      }
      F.leave();
    }
    return F.state().las.stats.foraged;
  });
  expect(znalezione).toBeGreaterThanOrEqual(8);
  await expect(page.getByText("Sowa Alchemik czeka w Dziupli.").first()).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => esencje(project), BAZA).toEqual(["bursztynowa", "granatowa", "rozowa", "zielona", "zlota"]);

  // Finał: próba, cofanie, eliksir.
  await doDziupli(page, project);
  await expect(page.locator(".se-karta")).toContainText("Mamy wszystkie składniki!");
  await page.locator(".se-karta").tap();
  await page.getByRole("button", { name: "Posortuj kolory" }).tap();
  await expect(page.locator('[data-fiolki-plansza="proba"] .fiolki-fiolka')).toHaveCount(5);
  await expect(page.locator("[data-fiolki-zdanie]")).toHaveText("Stuknij fiolkę, żeby ją podnieść.");
  await uloz(page);
  await page.getByRole("button", { name: "Do dzieła!" }).tap();
  await expect(page.locator('[data-fiolki-plansza="eliksir"] .fiolki-fiolka')).toHaveCount(7);
  const cofnij = page.locator('[data-event-akcja="cofnij"]');
  await expect(cofnij).toBeDisabled();
  await page.locator('[data-fiolka="0"]').tap();
  await page.locator('[data-fiolka="5"]').tap();
  await expect(cofnij).toBeEnabled();
  await cofnij.tap();
  await expect(cofnij).toBeDisabled();
  await uloz(page);
  await expect(page.locator(".se-kwestia")).toContainText("Każdy kolor na swoim miejscu.");
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Dziękuję!" }).tap();
  await expect(page.locator(".se-nagroda")).toContainText("Dostajesz nową grę: Sowie Fiolki!");
  await page.getByRole("button", { name: "Załóż strój" }).tap();
  await expect(page.locator("[data-event-stroj]")).toHaveText("Sówka nosi strój Sowy Alchemik.");
  await expect
    .poll(async () => {
      const dane = await profil(project);
      return [
        Object.keys(dane?.eventy?.nagrody || {})
          .sort()
          .join(),
        dane?.shop?.wyglad?.skorka,
      ];
    })
    .toEqual(["gra:fiolki,skorka:alchemik", "skorka:alchemik"]);
  const poFinale = (await profil(project)).eventy;

  // „Zagraj teraz” prowadzi do nowej gry, a gra się otwiera.
  await page.getByRole("button", { name: "Zagraj teraz" }).tap();
  await page.waitForURL("**/SowieFiolki/**");
  await page.goto(cloudUrl("/SowieFiolki/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowieFiolki?.ready?.(), null, { timeout: 20_000 });

  // „Powtórz od nowa”: składniki od zera, gra i strój zostają. Potem „Wyłącz”.
  await panel.akcja("powtorz", "Tak, powtórz");
  await expect(panel.page.locator("[data-admin-message]")).toContainText("edycja 2");
  await doDziupli(page, project);
  await expect(page.locator(".se-karta")).toContainText("Nowy przepis!");
  await expect(page.locator('[data-dz-cards] [data-play="fiolki"]')).toHaveCount(1);
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Pamiętasz mnie? Kichnęłam.");
  await page.keyboard.press("Escape");
  await panel.akcja("wylacz", "Tak, wyłącz");
  await expect(page.locator(".se-okno, .se-karta")).toHaveCount(0);
  await expect(page.locator('[data-dz-cards] [data-play="fiolki"]')).toHaveCount(1);
  const koniec = await profil(project);
  expect(koniec.eventy.nagrody).toEqual(poFinale.nagrody);
  expect(koniec.eventy.postep.alchemik.e1).toEqual(poFinale.postep.alchemik.e1);
  expect(koniec.shop.wyglad.skorka).toBe("skorka:alchemik");
  expect(errors).toEqual([]);
  await panel.context.close();
});

test("Eliksir Dobrego Hu-hu: kto wyjdzie w trakcie sortowania, zaczyna finał od nowa, a składniki zostają (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await zlecenie(project, ["zielona", "rozowa", "bursztynowa", "granatowa", "zlota"]);
  await doDziupli(page, project, "#receptury");
  // Adres z nazwą arkusza otwiera Księgę receptur od razu.
  await page.getByRole("button", { name: "Posortuj kolory" }).tap();
  const stojak = page.locator('[data-fiolki-plansza="proba"]');
  await expect(stojak).toBeVisible();
  // Fiolki są w całości na ekranie i da się w nie trafić palcem.
  const pola = await page.evaluate(() =>
    [...document.querySelectorAll(".se-fiolki .fiolki-fiolka")].map((node) => {
      const { left, right, top, bottom, width, height } = node.getBoundingClientRect();
      return { ekran: left >= 0 && right <= innerWidth && top >= 0 && bottom <= innerHeight, width, height };
    }),
  );
  expect(pola).toHaveLength(5);
  for (const pole of pola) {
    expect(pole.ekran).toBe(true);
    expect(pole.width).toBeGreaterThanOrEqual(40);
    expect(pole.height).toBeGreaterThanOrEqual(88);
  }
  await page.locator('[data-event-akcja="pomoz"]').tap();
  await expect(page.locator(".fiolki-fiolka.is-skad")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(stojak).toHaveCount(0);
  await expect(page.locator(".se-karta")).toContainText("Mamy wszystkie składniki!");
  await page.locator(".se-karta").tap();
  await expect(page.getByRole("button", { name: "Posortuj kolory" })).toBeVisible();
  expect(await esencje(project)).toHaveLength(5);
  expect((await profil(project)).eventy.nagrody).toBeUndefined();
  expect(errors).toEqual([]);
});

test("Eliksir Dobrego Hu-hu, Farma: połowa fiolki i gotowa esencja mówią raz, bez eventu kociołka nie ma (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await zlecenie(project);
  await doFarmy(page, project);
  const kociolek = () =>
    farma(page, () => {
      window.SowiaFarma.enter("miasto");
      const jest = window.SowiaFarma.scene().objects.some((item) => item.kind === "kettle");
      window.SowiaFarma.leave();
      return jest;
    });
  expect(await kociolek()).toBe(true);
  await zbierz(page, "ogrod", 0, "tulipan", 3);
  await expect(page.getByText("Połowa fiolki! Kwiatowy rumieniec: 3 z 5.")).toBeVisible({ timeout: 10_000 });
  await zbierz(page, "ogrod", 0, "tulipan", 2);
  await expect(page.getByText(/^Esencja gotowa! Kwiatowy rumieniec\./)).toBeVisible({ timeout: 10_000 });
  await expect.poll(() => esencje(project), BAZA).toEqual(["rozowa"]);
  await seedDoc(project, "sowiegry/meta", { eventy: { aktywny: null, edycje: { alchemik: 1 } } });
  await expect.poll(kociolek, { timeout: 15_000 }).toBe(false);
  expect(errors).toEqual([]);
});
