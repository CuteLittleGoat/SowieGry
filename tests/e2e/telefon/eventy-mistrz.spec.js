// Event „Krytyczne Hu-hu” na telefonie, emulator Firestore: od włączenia w panelu admina, przez szukanie podręczników i
// kostek w ośmiu grach, cztery przygody przy stole i namawianie drużyny, po płaszcz Mistrza Gry i Złotą k20 w Dziupli,
// powtórkę i wyłączenie. Osobno: zasady kostek na ustalonych rzutach, przerwana przygoda i małe ekrany.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");
const { krokiGier } = require("../gry-eventu");

// Zapis czeka na świeże dane z serwera do 8 s (FRESH_WAIT_MS w shared/sowie-cloud.js), więc sprawdzanie bazy też czeka.
const BAZA = { timeout: 15_000 };
const RZECZY = [
  "ksiega-neurosowa",
  "kostki-k20",
  "ksiega-wypad",
  "ksiega-mlotek",
  "kostki-k10",
  "ksiega-40",
  "wiadro-k6",
];
const SESJE = ["sesja-neurosowa", "sesja-wypad", "sesja-mlotek", "sesja-mlotek40"];
const WSZYSTKO = [...RZECZY, "cola", ...SESJE, "zlota-k20"];

const profil = (project) => readDoc(project, "sowiegry/profil");
const postep = async (project, edycja = "e1") => (await profil(project))?.eventy?.postep?.mistrz?.[edycja] || {};
const zapisane = async (project) => Object.keys((await postep(project)).wskazowki || {}).sort();
const akcja = (page, nazwa) => page.locator(`[data-event-akcja="${nazwa}"]`);

const KROKI = krokiGier({
  runner: { id: "ksiega-neurosowa", linijka: "Krytyczne Hu-hu: po Mieście lata podręcznik" },
  sowa3: { id: "kostki-k20", linijka: "Krytyczne Hu-hu: coś się turla po torach" },
  jumper: { id: "ksiega-40", linijka: "Krytyczne Hu-hu: wysoko lata coś mrocznego" },
  ogrody: { id: "ksiega-mlotek" },
  szklarnia: { id: "kostki-k10", opis: "Coś się tu turla!" },
  trojki: { id: "wiadro-k6" },
  farma: { id: "ksiega-wypad", nazwa: "Właz do schronu" },
  pupil: { id: "zlota-k20", napis: "Złota k20" },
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
  const wiersz = page.locator('[data-event-wiersz="mistrz"]');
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

// Zaproszenie przyjęte przed chwilą (edycja 1) i zapisane zadania.
async function kampania(project, wskazowki = []) {
  const od = Date.now() - 60_000;
  await seedDoc(project, "sowiegry/meta", {
    eventy: { aktywny: "mistrz", edycje: { mistrz: 1 }, od: { mistrz: od } },
  });
  await seedDoc(project, "sowiegry/profil", {
    eventy: {
      nagrody: { "gra:fiolki": 1 },
      postep: {
        mistrz: { e1: { start: od, wskazowki: Object.fromEntries(wskazowki.map((id) => [id, od])), liczniki: {} } },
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

// Przygoda od „Zagraj!”. `rzuty` — liczby 0–1 po kolei dla kostek (pierwszą zabiera wybór zdania Kozy Kamerdyner), a gdy
// się skończą — `potem`. Stół bierze generator tylko przy otwarciu, więc turlanie kostek zostaje losowe.
async function siadaj(page, gra, rzuty = [], potem = 0) {
  await page.evaluate(
    ([lista, dalej]) => {
      window.prawdziweLosy ||= Math.random;
      const kolejka = [0, ...lista];
      Math.random = () => kolejka.shift() ?? dalej;
    },
    [rzuty, potem],
  );
  await page.locator(`[data-event-sesja="sesja-${gra}"]`).tap();
  await page.evaluate(() => {
    Math.random = window.prawdziweLosy;
  });
  await akcja(page, "dalej").tap();
  await akcja(page, "siadamy").tap();
}

// Gra do końca tym, co wypadnie: pierwszy pomysł, liźnięcia i zamiany, gdy są. Przegrać się nie da.
async function dograj(page) {
  for (let ruch = 0; ruch < 60; ruch += 1) {
    if (await page.locator("[data-sesja-wynik]").count()) return;
    if (await page.locator("[data-pomysl]").count()) await page.locator("[data-pomysl]").first().tap();
    else await page.locator(".se-przycisk.is-glowny[data-event-akcja]").first().tap();
    await page.waitForTimeout(20);
  }
  throw new Error("Przygoda nie doszła do końca");
}

// Kalendarz: złota k20 zawsze pokazuje 20, więc wystarcza pierwszy argument.
async function kalendarz(page) {
  await akcja(page, "kalendarz").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Jestem KALENDARZ!");
  await akcja(page, "dalej").tap();
  await akcja(page, "dalej").tap();
  await akcja(page, "boj").tap();
  await page.evaluate(() => {
    window.prawdziweLosy ||= Math.random;
    Math.random = () => 0.999;
  });
  for (const kto of ["Sowiedźmin", "Sowa Postapo", "Sowa Duszkołap", "Niekciej"]) {
    await expect(page.locator(".se-kwestia")).toContainText(kto);
    await page.locator('[data-argument="0"]').tap();
    await akcja(page, "rzuc").tap();
    await expect(page.locator("[data-stan]")).toContainText(kto);
    await akcja(page, "dalej").tap();
  }
  await page.evaluate(() => {
    Math.random = window.prawdziweLosy;
  });
  await akcja(page, "dzis").tap();
  await akcja(page, "rzuc").tap();
  await expect(page.locator("[data-stan]")).toContainText("Krytyczna wpadka");
  await akcja(page, "poliz").tap();
  await expect(page.locator("[data-stan]")).toContainText("Pod spodem jest DWADZIEŚCIA!");
  await akcja(page, "termin").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Czy ja też mogę zagrać?");
  await akcja(page, "dalej").tap();
  await akcja(page, "dalej").tap();
  await akcja(page, "koniec").tap();
  await expect(page.getByRole("img", { name: "Mamy termin" })).toBeVisible();
}

test("Krytyczne Hu-hu: od panelu admina, przez osiem gier, cztery przygody i Kalendarz, do płaszcza i Złotej k20; powtórka i wyłączenie (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/szklarnia", { tutorialDone: true });
  await seedDoc(project, "sowiegry/profil", { eventy: { nagrody: { "gra:fiolki": 1 } } });
  const panel = await otworzPanel(browser, project, testInfo.project.use);
  await panel.akcja("wlacz", "Tak, włącz");
  await expect(panel.page.locator("[data-admin-message]")).toHaveText("Włączono „Krytyczne Hu-hu” (edycja 1).");
  await expect(panel.wiersz.locator("[data-event-opis]")).toContainText("Gracz jeszcze nie rzucił na inicjatywę.");

  await doDziupli(page, project);
  await expect(page.locator(".se-karta")).toContainText("Podano przygodę!");
  await page.locator(".se-okno").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Stoisz przed drzwiami.");
  for (let numer = 0; numer < 3; numer += 1) await akcja(page, "dalej").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Wtedy przyszedł przeciąg.");
  await akcja(page, "przyjmij").tap();
  await expect(page.locator(".se-postep")).toContainText("0 z 13");
  await expect(page.locator(".se-rozdzial")).toHaveCount(5);
  await expect(page.locator("[data-event-sesja]")).toHaveCount(0);
  await expect(page.locator('[data-rozdzial="zlota-k20"]')).toContainText("Jednej kostki brakuje na tacy.");
  expect(await wStronie(page)).toBe(true);
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.SowieCloud.flush());

  const wGrze = async (krok) => {
    await page.goto(cloudUrl(krok.adres, project), { waitUntil: "load" });
    await waitForCloud(page);
    await page.waitForFunction((nazwa) => window[nazwa]?.ready?.(), krok.gra, { timeout: 20_000 });
    if (krok.linijka) await expect(page.locator("[data-clue-note]")).toHaveText(krok.linijka);
    await krok.dorecz(page);
  };
  for (const krok of KROKI.filter(({ id }) => id !== "zlota-k20")) await wGrze(krok);
  await page.evaluate(() => window.SowieCloud.flush());

  // Cola: karta z przepisem w Sowich Fiolkach otwiera się dopiero po znalezieniu podręcznika.
  await page.goto(cloudUrl("/SowieFiolki/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowieFiolki?.ready?.() && window.SowieFiolki.atlasReady(), null, {
    timeout: 20_000,
  });
  const karta = page.locator("[data-zlecenie]");
  await expect(karta).toContainText("Przepis z podręcznika");
  await karta.locator('[data-eliksir="cola"]').tap();
  await page.evaluate(() => {
    const gra = window.SowieFiolki;
    for (let ruch = 0; ruch < 60 && !gra.board().done; ruch += 1) {
      const [z, do_] = gra.nextMove().move;
      gra.tap(z);
      gra.tap(do_);
      gra.settle();
    }
  });
  await expect(page.locator(".fiolki-wynik")).toContainText("Komplet! Siadamy do stołu w Dziupli.");
  await page.getByRole("button", { name: "Do Dziupli" }).tap();
  await page.waitForURL(/#przygody$/);
  await waitForCloud(page);
  await expect.poll(() => zapisane(project), BAZA).toEqual([...RZECZY, "cola"].sort());

  // Cztery przygody; złota kostka czeka, aż wszystkie będą rozegrane.
  await expect(page.locator("[data-event-sesja]")).toHaveCount(4);
  await page.locator('[data-event-list="ksiega-mlotek"]').tap();
  await expect(page.locator(".se-list")).toContainText("Tabela profesji");
  await akcja(page, "wroc").tap();
  for (const [numer, id] of SESJE.entries()) {
    await siadaj(page, id.slice(6));
    if (id === "sesja-mlotek") {
      await akcja(page, "losuj").tap();
      await akcja(page, "gram").tap();
    } else await page.locator("[data-bohater]").first().tap();
    await dograj(page);
    await akcja(page, "wroc").tap();
    await expect(page.locator(".se-postep")).toContainText(`${9 + numer} z 13`);
  }
  await expect.poll(async () => Object.keys((await postep(project)).wyniki || {}).length, BAZA).toBe(4);
  await expect(page.locator('[data-wskazowka="zlota-k20"] .se-graj')).toBeVisible();
  await page.evaluate(() => window.SowieCloud.flush());
  await wGrze(KROKI.find(({ id }) => id === "zlota-k20"));

  await doDziupli(page, project);
  await expect.poll(() => zapisane(project), BAZA).toEqual([...WSZYSTKO].sort());
  await page.locator(".se-karta").tap();
  const piorka = () => page.evaluate(() => window.SowieAcademy.snapshot().feathers);
  const przedFinalem = await piorka();
  await kalendarz(page);
  await page.getByRole("button", { name: "Załóż płaszcz" }).tap();
  await expect(page.locator("[data-event-stroj]")).toHaveText("Sówka nosi strój Sowy Mistrza Gry.");
  await page.getByRole("button", { name: "Postaw Złotą k20" }).tap();
  await expect(page.getByRole("button", { name: "Postaw Złotą k20" })).toHaveCount(0);
  await expect.poll(async () => (await profil(project))?.dziupla?.placed?.zabawka, BAZA).toBe("zabawka:zlota-k20");
  await expect.poll(async () => (await profil(project))?.shop?.wyglad?.skorka, BAZA).toBe("skorka:mistrz");
  const poFinale = (await profil(project)).eventy;
  expect(Object.keys(poFinale.nagrody).sort()).toEqual(["gra:fiolki", "ozdoba:zabawka:zlota-k20", "skorka:mistrz"]);
  expect(await piorka()).toBe(przedFinalem);
  await page.keyboard.press("Escape");

  // Złota k20 stoi od razu na podłodze: raz dziennie wróży, a drugi rzut tylko przypomina wróżbę.
  const kostka = page.locator("[data-dz-toy]");
  const dymek = page.locator("[data-dz-bubble]");
  await expect(kostka).toBeInViewport({ ratio: 0.99 });
  await page.evaluate(() => {
    Math.random = () => 0.999;
  });
  await kostka.tap();
  await expect(dymek).toHaveText("DWADZIEŚCIA! Krytyczne hu-hu! Dziś wychodzi wszystko. Łap 5 piórek!");
  await page.evaluate(() => {
    Math.random = window.prawdziweLosy;
  });
  await expect.poll(piorka).toBe(przedFinalem + 5);
  await kostka.tap();
  await expect(dymek).toContainText("Dziś było: DWADZIEŚCIA!");
  expect(await piorka()).toBe(przedFinalem + 5);
  await expect.poll(async () => (await profil(project))?.dziupla?.rzut?.wynik, BAZA).toBe(20);

  // „Powtórz od nowa”: puste miejsca na stole, a płaszcz i kostka zostają.
  await panel.akcja("powtorz", "Tak, powtórz");
  await expect(panel.page.locator("[data-admin-message]")).toContainText("edycja 2");
  await expect(page.locator(".se-karta")).toContainText("Podano przygodę!");
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Znowu umyłam kostki.");
  for (let numer = 0; numer < 3; numer += 1) await akcja(page, "dalej").tap();
  await akcja(page, "przyjmij").tap();
  await expect(page.locator(".se-dowod.is-znaleziony")).toHaveCount(0);
  await expect.poll(async () => (await postep(project, "e2")).start || 0, BAZA).toBeGreaterThan(0);
  const poPowtorce = await profil(project);
  expect(poPowtorce.eventy.nagrody).toEqual(poFinale.nagrody);
  expect(poPowtorce.eventy.postep.mistrz.e1).toEqual(poFinale.postep.mistrz.e1);
  await page.keyboard.press("Escape");

  await panel.akcja("wylacz", "Tak, wyłącz");
  await expect(page.locator(".se-okno, .se-karta, .se-znaczek")).toHaveCount(0);
  await expect(kostka).toBeVisible();
  const zostalo = await page.evaluate(() => window.SowieCloud.profile());
  expect(zostalo.shop.wyglad.skorka).toBe("skorka:mistrz");
  expect(zostalo.dziupla.placed.zabawka).toBe("zabawka:zlota-k20");
  expect(errors).toEqual([]);
  await panel.context.close();
});

test("Krytyczne Hu-hu, stół: cztery zasady kostek na ustalonych rzutach, przerwana przygoda, lepszy wynik zostaje; druga edycja daje 15 piórek (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(150_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await kampania(project, [...RZECZY, "cola"]);
  await doDziupli(page, project);
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-postep")).toContainText("8 z 13");
  const stan = page.locator("[data-stan]");
  const wartosc = (scianki, w) => (w - 0.5) / scianki;
  const kostka = (numer) => page.locator(`[data-kostka="${numer}"]`);

  // Neurosowa: Kurierka ma Siłę 2, czyli próg 10 i dwa punkty wprawy. 12 schodzi do 10 po dwóch stuknięciach.
  await siadaj(page, "neurosowa", [wartosc(20, 4), wartosc(20, 12), wartosc(20, 19)], 0.999);
  await page.locator('[data-bohater="kurierka"]').tap();
  await expect(page.locator('[data-pomysl="0"] small')).toHaveText("duża szansa");
  await page.locator('[data-pomysl="0"]').tap();
  await akcja(page, "rzuc").tap();
  await expect(stan).toContainText("Próg: 10 · Dobre kostki: 1 z 2 · Punkty wprawy: 2");
  await expect(stan).toContainText("Stuknij złą kostkę");
  await kostka(1).tap();
  await kostka(1).tap();
  await expect(stan).toContainText("Dobre kostki: 2 z 2 · Punkty wprawy: 0");
  await expect(kostka(1)).toHaveAttribute("aria-label", "k20: 10, dobra");
  await akcja(page, "wynik").tap();
  await expect(page.locator(".se-kwestia.is-udany")).toContainText("Przenosisz ich razem z oponą.");
  // Wyjście w połowie: nic się nie zapisuje, a przygoda czeka od nowa.
  await page.keyboard.press("Escape");
  await expect(page.locator(".se-karta")).toContainText("Kampania: 8 z 13");
  await page.locator(".se-karta").tap();

  // Wypad 2½: Handlarka ma Siłę 1 (36%). Liźnięcie wymazuje ekran, a drugi punkt akcji pozwala spróbować inaczej.
  await siadaj(page, "wypad", [wartosc(100, 90), wartosc(100, 50), wartosc(100, 1)], 0.999);
  await page.locator('[data-bohater="handlarka"]').tap();
  await expect(page.locator('[data-pomysl="0"] small')).toHaveText("36%");
  await page.locator('[data-pomysl="0"]').tap();
  await akcja(page, "rzuc").tap();
  await expect(page.locator("[data-sowboy]")).toHaveText("90");
  await akcja(page, "poliz").tap();
  await expect(page.locator("[data-sowboy]")).toHaveText("50");
  await expect(akcja(page, "poliz")).toHaveText("Poproszę o liźnięcie (1)");
  await akcja(page, "druga").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Został jeden punkt akcji.");
  await page.locator('[data-pomysl="1"]').tap();
  await akcja(page, "rzuc").tap();
  await expect(stan).toContainText("Trafienie krytyczne!");
  await akcja(page, "wynik").tap();
  await akcja(page, "dalej").tap();
  // Dalej same setki: pudło za pudłem, a przygoda i tak ma zakończenie.
  await dograj(page);
  await expect(page.locator('[data-sesja-wynik="1"]')).toContainText("Punkty doświadczenia: 250");
  await expect.poll(async () => (await postep(project)).wyniki?.["sesja-wypad"], BAZA).toBe(1);
  await akcja(page, "jeszcze-raz").tap();
  await page.keyboard.press("Escape");
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-postep")).toContainText("9 z 13");

  // Lepszy wynik poprawia gwiazdki, gorszy ich nie zabiera.
  for (const [los, gwiazdki] of [
    [0, 3],
    [0.999, 3],
  ]) {
    await siadaj(page, "wypad", [], los);
    await page.locator('[data-bohater="osilek"]').tap();
    await dograj(page);
    await expect(page.locator(`[data-sesja-wynik="${los ? 0 : 3}"]`)).toBeVisible();
    await expect.poll(async () => (await postep(project)).wyniki?.["sesja-wypad"], BAZA).toBe(gwiazdki);
    await akcja(page, "wroc").tap();
  }

  // Młotek Fantasy: bohatera losuje k10, a 82 po zamianie kostek to 28.
  await siadaj(page, "mlotek", [wartosc(10, 2), wartosc(10, 9), wartosc(10, 3)], 0.35);
  await akcja(page, "losuj").tap();
  await expect(page.locator('[data-bohater="pogromca"]')).toBeVisible();
  await akcja(page, "gram").tap();
  await page.locator('[data-pomysl="0"]').tap();
  await akcja(page, "rzuc").tap();
  await expect(stan).toContainText("Próg: 40 · Wypadło: 82");
  await expect(stan).toContainText("Zamień kostki miejscami.");
  await akcja(page, "zamien").tap();
  await expect(stan).toContainText("Wypadło: 28");
  await akcja(page, "wynik").tap();
  await akcja(page, "dalej").tap();
  // Dwie trójki: dublet.
  await page.locator('[data-pomysl="0"]').tap();
  await akcja(page, "rzuc").tap();
  await expect(stan).toContainText("Furia Miednicy!");
  await dograj(page);
  await akcja(page, "wroc").tap();

  // Młotek 40 000: Zielony ma czerwone kostki, więc zostają już trójki. Drugi rzut tylko tym, co zostało.
  const garsc = [3, 3, 4, 1, 1, 2, 2, 2, 2, 2].map((w) => wartosc(6, w));
  await siadaj(page, "mlotek40", [...garsc, wartosc(6, 6), wartosc(6, 5), wartosc(6, 1)], 0.999);
  await page.locator('[data-bohater="zielony"]').tap();
  await page.locator('[data-pomysl="1"]').tap();
  await expect(page.locator("[data-kostka]")).toHaveCount(10);
  await akcja(page, "rzuc").tap();
  await expect(stan).toContainText("Rzut 1 z 2 · Dobre kostki: 3");
  await akcja(page, "rzuc").tap();
  await expect(stan).toContainText("Rzut 2 z 2 · Dobre kostki: 2");
  await expect(page.locator(".se-kostka.is-odlozona")).toHaveCount(7);
  await dograj(page);
  await expect(page.locator('[data-sesja-wynik="3"]')).toBeVisible();
  await akcja(page, "wroc").tap();
  await expect(page.locator(".se-postep")).toContainText("11 z 13");

  // Druga edycja z kompletem: pieczątka ×2 i 15 piórek.
  const meta = await readDoc(project, "sowiegry/meta");
  await page.evaluate(async () => {
    const { przyjmij, rozwiaz } = await import("/SowieEventy/silnik/stan.js");
    const { eventById } = await import("/SowieEventy/rejestr.js");
    window.SowieCloud.updateProfile((profile) => {
      przyjmij(profile, "mistrz", 1, Date.now());
      rozwiaz(profile, eventById("mistrz"), 1, Date.now());
    });
    await window.SowieCloud.flush();
  });
  await seedDoc(project, "sowiegry/meta", {
    ...meta,
    eventy: { aktywny: "mistrz", edycje: { mistrz: 2 }, od: { mistrz: Date.now() } },
  });
  await doDziupli(page, project);
  await page.evaluate(async (wszystkie) => {
    const { dopiszWskazowke, przyjmij } = await import("/SowieEventy/silnik/stan.js");
    window.SowieCloud.updateProfile((profile) => {
      przyjmij(profile, "mistrz", 2, Date.now());
      for (const id of wszystkie) dopiszWskazowke(profile, "mistrz", 2, id, Date.now());
    });
    await window.SowieCloud.flush();
  }, WSZYSTKO);
  await page.reload({ waitUntil: "load" });
  await waitForCloud(page);
  await page.locator(".se-karta").tap();
  const piorka = () => page.evaluate(() => window.SowieAcademy.snapshot().feathers);
  const przed = await piorka();
  await kalendarz(page);
  await expect(page.getByRole("img", { name: "Mamy termin" })).toContainText("×2");
  await expect(page.locator(".se-nagroda")).toContainText("Płaszcz już masz");
  await expect.poll(piorka).toBe(przed + 15);
  expect(errors).toEqual([]);
});

test("Krytyczne Hu-hu: stół, rzut i Kalendarz mieszczą się na małym telefonie i poziomo; kostki turlają się i Koza Kamerdyner liże (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(150_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await kampania(project, WSZYSTKO);
  const widac = async (wybor) => {
    for (const przycisk of await page.locator(wybor).all()) await expect(przycisk).toBeInViewport({ ratio: 0.99 });
    expect(await wStronie(page)).toBe(true);
  };
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [750, 342],
  ]) {
    await page.setViewportSize({ width, height });
    await doDziupli(page, project);
    await page.locator(".se-karta").tap();
    // Cztery przegrane rzuty pod rząd: najwięcej przycisków naraz.
    await siadaj(page, "mlotek", [0.95, 0.95, 0.85], 0.95);
    await akcja(page, "losuj").tap();
    await expect(akcja(page, "gram")).toBeVisible();
    await widac(".se-ruchy button");
    await akcja(page, "gram").tap();
    await widac("[data-pomysl]");
    await page.locator('[data-pomysl="2"]').tap();
    await widac(".se-ruchy button");
    await akcja(page, "rzuc").tap();
    await expect(akcja(page, "trudno")).toBeVisible();
    await expect(page.locator(".se-ruchy button")).toHaveCount(3);
    await widac(".se-ruchy button");
    await akcja(page, "poliz").tap();
    await expect(page.locator(".se-lizawka")).toBeVisible();
    await expect(page.locator(".se-kostka.is-polizana")).toHaveCount(1);
    await akcja(page, "trudno").tap();
    await widac('[data-event-akcja="dalej"]');
    await page.keyboard.press("Escape");
    await page.locator(".se-karta").tap();
    await akcja(page, "kalendarz").tap();
    await akcja(page, "dalej").tap();
    await akcja(page, "dalej").tap();
    await akcja(page, "boj").tap();
    await widac("[data-argument]");
    await page.locator('[data-argument="1"]').tap();
    await widac(".se-ruchy button");
    await page.keyboard.press("Escape");
  }
  expect(errors).toEqual([]);
});
