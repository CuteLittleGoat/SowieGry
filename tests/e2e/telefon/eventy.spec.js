// Sowie Eventy (Analiza 15) na telefonie, emulator Firestore: panel admina, gość w Dziupli i Teczka sprawy, wskazówki
// w każdej z siedmiu gier i całe śledztwo od włączenia w panelu do drugiej edycji.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

// Wiersz eventu w karcie „Sowie Eventy” panelu.
const wierszEventu = (panel, id = "noir") => panel.locator(`[data-event-wiersz="${id}"]`);

// Panel admina na drugim telefonie (urządzenie bez hasła gracza).
async function openPanel(browser, project, options) {
  const { context } = await newDevice(browser, options, { unlocked: false });
  const page = await context.newPage();
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await waitForCloud(page);
  // Karta portfela (tu: „jeszcze nie istnieje”) dochodzi po chwili nad kartą eventów i spycha przyciski niżej —
  // dopiero potem stukamy.
  await expect(page.locator("[data-admin-create]")).toBeVisible();
  const ile = await page.evaluate(async () => (await import("/SowieEventy/rejestr.js")).EVENTY.length);
  await expect(page.locator("[data-event-wiersz]")).toHaveCount(ile);
  // Karta eventów jest na początku zwinięta.
  await expect(wierszEventu(page)).toBeHidden();
  await page.locator("[data-events-box] summary").tap();
  await expect(wierszEventu(page)).toBeVisible();
  return { page, context };
}

// Przycisk karty eventu i potwierdzenie.
async function akcja(panel, nazwa, potwierdz, id = "noir") {
  await panel.locator(`[data-action="event-${nazwa}"][data-event="${id}"]`).tap();
  await panel.getByRole("button", { name: potwierdz }).tap();
}

// Zapis czeka na świeże dane z serwera do 8 s (FRESH_WAIT_MS w shared/sowie-cloud.js), więc sprawdzanie bazy też czeka.
const BAZA = { timeout: 15_000 };

const profil = (project) => readDoc(project, "sowiegry/profil");

test("Panel admina (uwaga K23): dopóki trwa jeden event, drugiego nie da się włączyć — także z drugiego panelu (emulator)", async ({
  browser,
}, testInfo) => {
  test.setTimeout(60_000);
  const project = uniqueProject(testInfo);
  const pierwszy = await openPanel(browser, project, testInfo.project.use);
  const drugi = await openPanel(browser, project, testInfo.project.use);
  const [a, b] = [pierwszy.page, drugi.page];
  const errors = [watchErrors(a), watchErrors(b)];
  const przycisk = (panel, nazwa, id) => panel.locator(`[data-action="event-${nazwa}"][data-event="${id}"]`);
  const aktywny = async () => (await readDoc(project, "sowiegry/meta"))?.eventy?.aktywny;

  // Pierwszy panel ma już otwarte pytanie o Sowę Alchemik, a drugi włącza w tym czasie Sowę Noir.
  await przycisk(a, "wlacz", "alchemik").tap();
  await akcja(b, "wlacz", "Tak, włącz");
  await expect(wierszEventu(b).locator("[data-event-status]")).toHaveText("włączony");
  await a.getByRole("button", { name: "Tak, włącz" }).tap();
  await expect(a.locator("[data-admin-message]")).toHaveText(
    "Naraz może trwać tylko jeden event — najpierw wyłącz ten, który trwa.",
  );
  expect(await aktywny()).toBe("noir");

  // W obu panelach drugi event ma zablokowany przycisk i zdanie, co zrobić.
  for (const panel of [a, b]) {
    await expect(przycisk(panel, "wlacz", "alchemik")).toBeDisabled();
    await expect(wierszEventu(panel, "alchemik").locator("[data-event-blokada]")).toHaveText(
      "Najpierw wyłącz „Kto liże cukierki?”.",
    );
    await expect(przycisk(panel, "wylacz", "noir")).toBeEnabled();
  }

  // Po wyłączeniu pierwszego drugi włącza się od razu, a blokada przechodzi na pierwszy (obie akcje).
  await akcja(a, "wylacz", "Tak, wyłącz");
  await expect(a.locator("[data-event-blokada]")).toHaveCount(0);
  await akcja(a, "wlacz", "Tak, włącz", "alchemik");
  await expect(a.locator("[data-admin-message]")).toHaveText("Włączono „Eliksir Dobrego Hu-hu” (edycja 1).");
  await expect(przycisk(a, "wlacz", "noir")).toBeDisabled();
  await expect(przycisk(a, "powtorz", "noir")).toBeDisabled();
  expect(await aktywny()).toBe("alchemik");
  expect(await a.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([[], []]);
  await pierwszy.context.close();
  await drugi.context.close();
});

test("Sowie Eventy: panel włącza sprawę, Dziupla prowadzi od zlecenia do stroju, powtórka od zera zostawia strój (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  // Najdłuższy scenariusz: trzy strony i panel admina (na obciążonym komputerze nie mieścił się w 30 s).
  test.setTimeout(60_000);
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
  await expect(wierszEventu(panel).locator("[data-event-status]")).toHaveText("wyłączony");
  await expect(panel.locator("[data-events-on]")).toBeHidden();
  await akcja(panel, "wlacz", "Tak, włącz");
  await expect(panel.locator("[data-admin-message]")).toHaveText("Włączono „Kto liże cukierki?” (edycja 1).");
  await expect(wierszEventu(panel).locator("[data-event-status]")).toHaveText("włączony");
  // Rozwinięta karta zostaje rozwinięta po zmianie, a po zwinięciu o włączonym evencie mówi plakietka w nagłówku.
  await panel.locator("[data-events-box] summary").tap();
  await expect(wierszEventu(panel)).toBeHidden();
  await expect(panel.locator("[data-events-on]")).toHaveText("włączony");
  await panel.locator("[data-events-box] summary").tap();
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
  await expect.poll(async () => (await profil(project))?.eventy?.postep?.noir?.e1?.start || 0, BAZA).toBeGreaterThan(0);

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
  await expect.poll(async () => (await profil(project))?.shop?.wyglad?.skorka, BAZA).toBe("skorka:noir");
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
  await expect.poll(async () => (await profil(project))?.eventy?.postep?.noir?.e2?.start || 0, BAZA).toBeGreaterThan(0);
  const poPowtorce = await profil(project);
  expect(poPowtorce.eventy.nagrody).toEqual(poFinale.nagrody);
  expect(poPowtorce.eventy.postep.noir.e1).toEqual(poFinale.postep.noir.e1);
  expect(poPowtorce.shop.wyglad.skorka).toBe("skorka:noir");

  // „Wyłącz”: gość i karta znikają, strój zostaje.
  await akcja(panel, "wylacz", "Tak, wyłącz");
  await expect(page.locator(".se-okno, .se-karta, .se-znaczek")).toHaveCount(0);
  await expect(panel.locator("[data-events-on]")).toBeHidden();
  expect(await page.evaluate(() => window.SowieCloud.profile().shop.wyglad.skorka)).toBe("skorka:noir");
  expect(errors).toEqual([]);
  await context.close();
});

// ---------- Wskazówki w grach ----------

// Śledztwo w toku (edycja 1, sprawa przyjęta) zapisane w bazie i otwarta gra.
async function graWSledztwie(page, project, adres, { proby = {}, liczniki = {}, gra } = {}) {
  const od = Date.now() - 60_000;
  await seedDoc(project, "sowiegry/meta", { eventy: { aktywny: "noir", edycje: { noir: 1 }, od: { noir: od } } });
  await seedDoc(project, "sowiegry/profil", {
    eventy: { postep: { noir: { e1: { start: od, wskazowki: {}, liczniki, proby } } } },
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
    await expect.poll(() => wskazowkiGracza(project), BAZA).toEqual([bieg.id]);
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

// Gry bez końca: licznik „od startu edycji” z bazy ma już o jedno mniej niż trzeba (`zrobione`).
const licznikGracza = async (project, id) =>
  (await profil(project))?.eventy?.postep?.noir?.e1?.liczniki?.[id]?.zrobione ?? 0;
const napis = (page, tekst) => page.locator(".sowie-toast-chip", { hasText: tekst });

// Trójki: wszystkie cele zrobione, dowolny ruch wygrywa, a z mapy od razu następna gra.
async function wygrajPlansze(page) {
  await page.evaluate(() => {
    const game = window.SowieTrojki;
    game.state().goals.forEach((goal, at) => game.setGoalDone(at, goal.count));
    const { a, b } = game.hint();
    game.swap(a, b ?? a);
  });
  const okno = page.getByRole("dialog");
  await expect
    .poll(async () => {
      await page.evaluate(() => window.SowieTrojki.settle());
      return okno.isVisible();
    })
    .toBe(true);
  await okno.getByRole("button", { name: "Mapa" }).click();
  await page.evaluate(() => window.SowieTrojki.start(5));
}

// Trójki: Pióro odpalone na polu z lupą.
const zbijLupe = (page) =>
  page.evaluate(() => {
    const game = window.SowieTrojki;
    const cell = game.clue();
    const rows = Array.from({ length: Math.floor(cell / 8) + 1 }, () => "........");
    rows[rows.length - 1] = ".".repeat(cell % 8) + "h" + ".".repeat(7 - (cell % 8));
    game.setLayout(rows);
    game.tap(cell);
  });

// Farma: stuknięcie lupy na ulicy Sowiogrodu (kamera już obok).
async function stuknijLupeFarmy(page) {
  const swiat = await page.locator("[data-world]").boundingBox();
  const kafelek = await page.evaluate(() => window.SowiaFarma.tileCenter(5, 7));
  await page.mouse.click(swiat.x + kafelek.x, swiat.y + kafelek.y);
  await page.evaluate(() => window.SowiaFarma.settle());
}

test("Sowie Eventy, Sowie Trójki: druga wygrana kładzie lupę pod kafelkiem następnej planszy, zbicie go daje wskazówkę (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await graWSledztwie(page, project, "/SowieTrojki/?poziom=5", {
    gra: "SowieTrojki",
    liczniki: { truskawka: { baza: 0, zrobione: 1 } },
  });
  await page.waitForFunction(() => window.SowieTrojki.screen() === "game" && window.SowieTrojki.atlasReady());
  const lupa = page.locator("[data-clue]");
  await expect(lupa).toBeHidden();

  await wygrajPlansze(page);

  // Lupa leży na planszy; pudło obok niej nic nie daje, moc na jej polu — tak.
  await expect(lupa).toBeVisible();
  const pole = await page.evaluate(() => window.SowieTrojki.clue());
  expect(pole).toBeGreaterThanOrEqual(0);
  const plansza = await page.locator("[data-board]").boundingBox();
  const znak = await lupa.boundingBox();
  expect(znak.x + znak.width / 2).toBeGreaterThan(plansza.x);
  expect(znak.x + znak.width / 2).toBeLessThan(plansza.x + plansza.width);
  await zbijLupe(page);
  await expect(lupa).toBeHidden();
  await expect.poll(() => wskazowkiGracza(project), BAZA).toEqual(["truskawka"]);
  await expect(napis(page, "Ślad języka jest długi i szorstki")).toBeVisible({ timeout: 10_000 });
  await page.evaluate(() => {
    window.SowieTrojki.settle();
    window.SowieTrojki.start(5);
  });
  expect(await page.evaluate(() => window.SowieTrojki.clue())).toBe(-1);
  expect(errors).toEqual([]);
});

test("Sowie Eventy, Sowie Trójki bez końca: ukończony etap się liczy, a niezebrana lupa na każdej nowej planszy ma pole ze zwykłym kafelkiem (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await graWSledztwie(page, project, "/SowieTrojki/", {
    gra: "SowieTrojki",
    liczniki: { truskawka: { baza: 0, zrobione: 1 } },
  });
  // Losowanie pola lupy zawsze bierze pierwsze: lewa krawędź środka planszy, daleko od ruchów z podpowiedzi.
  await page.evaluate(() => {
    Math.random = () => 0;
    window.SowieTrojki.startEndless();
  });
  await page.waitForFunction(() => window.SowieTrojki.atlasReady() && window.SowieTrojki.endless());
  expect(await page.evaluate(() => window.SowieTrojki.clue())).toBe(-1);
  for (const etap of [2, 3, 4]) {
    await page.evaluate(() => {
      const game = window.SowieTrojki;
      game.state().goals.forEach((goal, at) => game.setGoalDone(at, goal.count));
      const { a, b } = game.hint();
      game.swap(a, b ?? a);
    });
    await expect
      .poll(() => page.evaluate(() => (window.SowieTrojki.settle(), window.SowieTrojki.endless().stage)), {
        timeout: 15_000,
      })
      .toBe(etap);
    if (etap === 2) await expect.poll(() => licznikGracza(project, "truskawka"), BAZA).toBe(2);
    const zebrana = (await wskazowkiGracza(project)).includes("truskawka");
    const { pole, znak } = await page.evaluate(() => {
      const game = window.SowieTrojki;
      const pole = game.clue();
      const rows = game.board();
      return { pole, znak: rows[Math.floor(pole / rows[0].length)]?.[pole % rows[0].length] };
    });
    if (zebrana) expect(pole).toBe(-1);
    else expect(znak, `etap ${etap}, pole ${pole}`).toMatch(/[1-6]/);
    // Karta „Nowość” nowego etapu.
    const nowosc = page.getByRole("dialog").getByRole("button", { name: "Rozumiem" });
    await page.waitForTimeout(400);
    if (await nowosc.isVisible()) await nowosc.click();
    await expect.poll(() => page.evaluate(() => window.SowieTrojki.busy())).toBe(false);
  }
  expect(errors).toEqual([]);
});

test("Sowie Eventy, Łącz i Hoduj: po trzecim zamówieniu lupa na kartach, czwarte daje zeznanie sąsiadki (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/szklarnia", { tutorialDone: true });
  await graWSledztwie(page, project, "/LaczIHoduj/", {
    gra: "LaczIHoduj",
    liczniki: { mlask: { baza: 0, zrobione: 2 } },
  });
  const oddaj = async () => {
    await page.evaluate(() => {
      const game = window.LaczIHoduj;
      game.place(38, 2);
      game.setOrder(0, "monstera", 2, 1);
    });
    await page.locator('[data-order="0"]').click();
  };
  await expect(page.locator(".lacz-order-clue")).toHaveCount(0);
  await oddaj();
  await expect(page.locator(".lacz-order-clue svg")).toHaveCount(3);
  await expect(page.locator('[data-order="0"]')).toHaveAttribute("aria-label", /Jest tu wskazówka!/);
  await expect.poll(() => licznikGracza(project, "mlask"), BAZA).toBe(3);
  await oddaj();
  await expect(page.locator(".lacz-order-clue")).toHaveCount(0);
  await expect.poll(() => wskazowkiGracza(project), BAZA).toEqual(["mlask"]);
  await expect(napis(page, "Wskazówka!")).toBeVisible({ timeout: 10_000 });
  expect(errors).toEqual([]);
});

test("Sowie Eventy, Sowie Ogrody: trzecia złota kózka niesie lupę, a uciekająca oddaje ją następnej (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await graWSledztwie(page, project, "/SowieOgrody/", {
    gra: "SowieOgrody",
    liczniki: { siersc: { baza: 0, zrobione: 1 } },
  });
  const kozka = page.locator('[data-alert="goat"]');
  const wypusc = () => page.evaluate(() => window.SowieOgrody.trigger("goat", "boost"));
  await page.evaluate(() => window.SowieOgrody.hold(true));
  expect(await page.evaluate(() => window.SowieOgrody.clue())).toBe(false);
  await wypusc();
  await kozka.click();
  expect(await page.evaluate(() => window.SowieOgrody.clue())).toBe(true);
  await expect.poll(() => licznikGracza(project, "siersc"), BAZA).toBe(2);
  expect(await wskazowkiGracza(project)).toEqual([]);
  // Uciekła — nic nie przepada.
  await wypusc();
  await page.evaluate(() => window.SowieOgrody.advance(8));
  expect(await page.evaluate(() => window.SowieOgrody.clue())).toBe(true);
  await wypusc();
  await kozka.click();
  await expect.poll(() => wskazowkiGracza(project), BAZA).toEqual(["siersc"]);
  expect(await page.evaluate(() => window.SowieOgrody.clue())).toBe(false);
  await expect(napis(page, "Moja jest złota.")).toBeVisible({ timeout: 10_000 });
  expect(errors).toEqual([]);
});

test("Sowie Eventy, Sowia Farma: po trzeciej nocy lupa leży na ulicy i czeka, stuknięta daje wskazówkę (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await graWSledztwie(page, project, "/SowiaFarma/?ziarno=f-e2e01&poranek=0", {
    gra: "SowiaFarma",
    liczniki: { paragon: { baza: 0, zrobione: 2 } },
  });
  await page.waitForFunction(() => window.SowiaFarma.atlasReady());
  const lupa = () => page.evaluate(() => window.SowiaFarma.scene().objects.some((item) => item.kind === "clue"));
  await page.evaluate(() => window.SowiaFarma.enter("miasto"));
  expect(await lupa()).toBe(false);
  await page.evaluate(async () => {
    window.SowiaFarma.leave();
    await window.SowiaFarma.sleep();
    window.SowiaFarma.closeSheet();
    window.SowiaFarma.enter("miasto");
    window.SowiaFarma.settle();
  });
  expect(await lupa()).toBe(true);
  await expect.poll(() => licznikGracza(project, "paragon"), BAZA).toBe(3);
  await page.evaluate(() => window.SowiaFarma.focus(4, 6));
  await stuknijLupeFarmy(page);
  await expect.poll(() => wskazowkiGracza(project), BAZA).toEqual(["paragon"]);
  expect(await lupa()).toBe(false);
  await expect(napis(page, "K.K.")).toBeVisible({ timeout: 10_000 });
  expect(errors).toEqual([]);
});

// ---------- Całe śledztwo ----------

// Zdobycie wskazówki w każdej grze od pierwszego uruchomienia, bez skracania liczników. Kolejność jak w Teczce.
const KROKI = [
  ...BIEGI.map((bieg) => ({
    ...bieg,
    async zdobadz(page) {
      await page.locator("[data-start]").click();
      await page.evaluate(
        ([gra, metry]) => {
          const g = window[gra];
          g.hold(true);
          g.warp(metry);
          for (let krok = 0; krok < 100 && !g.clues().list.length; krok += 1) g.advance(0.05);
        },
        [bieg.gra, bieg.przeskok],
      );
      await page.evaluate(bieg.podstaw);
      await page.evaluate((gra) => window[gra].advance(0.05), bieg.gra);
    },
  })),
  {
    gra: "SowieOgrody",
    adres: "/SowieOgrody/",
    id: "siersc",
    async zdobadz(page) {
      await page.evaluate(() => window.SowieOgrody.hold(true));
      for (let kozka = 0; kozka < 3; kozka += 1) {
        expect(await page.evaluate(() => window.SowieOgrody.clue())).toBe(kozka === 2);
        await page.evaluate(() => window.SowieOgrody.trigger("goat", "boost"));
        await page.locator('[data-alert="goat"]').click();
        await expect(page.locator('[data-alert="goat"]')).toBeHidden();
      }
    },
  },
  {
    gra: "LaczIHoduj",
    adres: "/LaczIHoduj/",
    id: "mlask",
    async zdobadz(page) {
      for (let zamowienie = 1; zamowienie <= 4; zamowienie += 1) {
        await page.evaluate(() => {
          window.LaczIHoduj.place(38, 2);
          window.LaczIHoduj.setOrder(0, "monstera", 2, 1);
        });
        await page.locator('[data-order="0"]').click();
        await expect
          .poll(() => page.evaluate(() => window.LaczIHoduj.state().stats.orders))
          .toBeGreaterThanOrEqual(zamowienie);
      }
    },
  },
  {
    gra: "SowieTrojki",
    adres: "/SowieTrojki/?poziom=5",
    id: "truskawka",
    async zdobadz(page) {
      await page.waitForFunction(() => window.SowieTrojki.screen() === "game" && window.SowieTrojki.atlasReady());
      for (let wygrana = 0; wygrana < 2; wygrana += 1) {
        expect(await page.evaluate(() => window.SowieTrojki.clue())).toBe(-1);
        await wygrajPlansze(page);
      }
      await zbijLupe(page);
    },
  },
  {
    gra: "SowiaFarma",
    adres: "/SowiaFarma/?ziarno=f-e2e01&poranek=0",
    id: "paragon",
    async zdobadz(page) {
      await page.waitForFunction(() => window.SowiaFarma.atlasReady());
      await page.evaluate(async () => {
        const farma = window.SowiaFarma;
        for (let noc = 0; noc < 3; noc += 1) {
          await farma.sleep();
          farma.closeSheet();
        }
        farma.enter("miasto");
        farma.settle();
        farma.focus(4, 6);
      });
      await stuknijLupeFarmy(page);
    },
  },
];

test("Sowie Eventy: całe śledztwo — sprawa z Dziupli, siedem gier od pierwszego uruchomienia, finał; druga edycja daje piórka (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(180_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/szklarnia", { tutorialDone: true });
  const { page: panel, context } = await openPanel(browser, project, testInfo.project.use);
  await akcja(panel, "wlacz", "Tak, włącz");
  await expect(wierszEventu(panel).locator("[data-event-status]")).toHaveText("włączony");

  const doDziupli = async () => {
    await page.goto(cloudUrl("/", project), { waitUntil: "load" });
    await waitForCloud(page);
    await expect(page.locator(".se-karta")).toBeVisible();
  };
  const przyjmij = async () => {
    await page.locator(".se-karta").tap();
    await page.getByRole("button", { name: "Dalej" }).tap();
    await page.getByRole("button", { name: "Dalej" }).tap();
    await page.getByRole("button", { name: "Przyjmuję sprawę" }).tap();
    await page.evaluate(() => window.SowieCloud.flush());
  };
  await doDziupli();
  await przyjmij();

  // „Graj” w Teczce prowadzi do właściwych gier (parametry emulatora dopisuje już sam test).
  await expect(page.locator(".se-dowod .se-graj")).toHaveCount(7);
  for (const { id, adres } of KROKI) {
    const link = await page.locator(`[data-wskazowka="${id}"] .se-graj`).getAttribute("href");
    expect(new URL(link, "http://x/").pathname).toBe(adres.split("?")[0]);
  }
  for (const krok of KROKI) {
    await page.goto(cloudUrl(krok.adres, project), { waitUntil: "load" });
    await waitForCloud(page);
    await page.waitForFunction((nazwa) => window[nazwa]?.ready?.(), krok.gra, { timeout: 20_000 });
    await krok.zdobadz(page);
    // Wyjście od razu po „Wskazówka!”: strona nie zdąży nic zapisać, dośle to następna (poczekalnia zapisów).
  }
  await doDziupli();
  await page.locator(".se-karta").tap();

  // Komplet: wskazanie Kozy Kamerdynera, strój w Szafie.
  await expect(page.locator(".se-dowod.is-znaleziony")).toHaveCount(7);
  await expect
    .poll(async () => (await wskazowkiGracza(project)).sort(), { timeout: 15_000 })
    .toEqual(KROKI.map((krok) => krok.id).sort());
  const rozwiaz = async () => {
    await page.locator('[data-podejrzany="kamerdyner"]').tap();
    await page.getByRole("button", { name: "Dalej" }).tap();
    await page.getByRole("button", { name: "Dalej" }).tap();
    await page.getByRole("button", { name: "Zamknij sprawę" }).tap();
  };
  const piorka = () => page.evaluate(() => window.SowieAcademy.snapshot().feathers);
  const przedFinalem = await piorka();
  await rozwiaz();
  await expect(page.getByRole("img", { name: "Sprawa rozwiązana" })).toHaveText("ROZWIĄZANE");
  await expect
    .poll(async () => (await profil(project)).eventy.nagrody?.["skorka:noir"] || 0, { timeout: 15_000 })
    .toBeGreaterThan(0);
  expect(await piorka()).toBe(przedFinalem);

  // Druga edycja (wskazówki dopisane od razu): pieczątka ×2 i 15 piórek, tylko raz.
  await akcja(panel, "powtorz", "Tak, powtórz");
  await expect(panel.locator("[data-admin-message]")).toContainText("edycja 2");
  await doDziupli();
  await przyjmij();
  await expect(page.locator(".se-dowod.is-znaleziony")).toHaveCount(0);
  await page.evaluate(async () => {
    const { dopiszWskazowke } = await import("/SowieEventy/silnik/stan.js");
    const { NOIR } = await import("/SowieEventy/noir/event.js");
    window.SowieCloud.updateProfile((profile) => {
      for (const { id } of NOIR.wskazowki) dopiszWskazowke(profile, "noir", 2, id, Date.now());
    });
    await window.SowieCloud.flush();
  });
  await doDziupli();
  await page.locator(".se-karta").tap();
  const przedPowtorka = await piorka();
  await rozwiaz();
  await expect(page.getByRole("img", { name: "Sprawa rozwiązana" })).toContainText("×2");
  await expect.poll(piorka).toBe(przedPowtorka + 15);
  await expect
    .poll(async () => (await profil(project)).eventy.postep.noir.e2.final || 0, { timeout: 15_000 })
    .toBeGreaterThan(0);
  await doDziupli();
  await page.locator(".se-karta").tap();
  await expect(page.getByRole("img", { name: "Sprawa rozwiązana" })).toContainText("×2");
  expect(await piorka()).toBe(przedPowtorka + 15);
  expect(errors).toEqual([]);
  await context.close();
});
