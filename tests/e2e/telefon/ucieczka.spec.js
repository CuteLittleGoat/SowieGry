// Sowia Ucieczka na telefonach (Analiza 3, E4 i rozdz. 3): start, 5 s biegu z ziarnem, skok, pauza i wznowienie,
// obrót telefonu bez resetu biegu, ukrycie karty, ekran wyników, układ 320 × 568 i zapis w chmurze (emulator).
const { test, expect, waitForCloud, setVisibility, swipe, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

// Otwiera Sowią Ucieczkę i czeka na grę i atlas; `state` — stan gry z haka testowego.
async function openGame(page, url = "/SowiaUcieczka/?seed=ucieczka-e2e") {
  await page.goto(url, { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaUcieczka?.ready?.() && window.SowiaUcieczka.atlasReady(), null, {
    timeout: 20_000,
  });
}

const state = (page) => page.evaluate(() => window.SowiaUcieczka.state());

test("start, 5 s biegu z ziarnem i skok po stuknięciu w dowolnym miejscu", async ({ page }) => {
  // Pierwszy test w WebKit w CI bywa wolny (atlas, wolne klatki — czas gry płynie wolniej niż rzeczywisty; CI 7350a96).
  test.setTimeout(60_000);
  const errors = watchErrors(page);
  await openGame(page);
  await expect(page.getByRole("heading", { name: "Sowia Ucieczka" })).toBeVisible();
  await expect(page.locator('[data-level="arcade"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator("[data-start]").click();
  await expect(page.locator("[data-title]")).toBeHidden();
  expect(await page.evaluate(() => window.SowiaUcieczka.screen())).toBe("playing");
  await expect(page.getByRole("button", { name: "Pauza" })).toBeVisible();

  const box = await page.locator("[data-stage]").boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.5);
  await expect.poll(async () => (await state(page)).owl.y).toBeLessThan(-0.5);
  // Ok. 5 s biegu: czekamy na dystans, nie na czas rzeczywisty (przy wolnych klatkach gra „biegnie” wolniej).
  await expect.poll(async () => (await state(page)).distance, { timeout: 25_000 }).toBeGreaterThan(25);
  expect((await state(page)).speed).toBeGreaterThan(6);
  expect(errors).toEqual([]);
});

test("pauza z HUD, wznowienie przez odliczanie 3-2-1; ukrycie karty też pauzuje", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await page.locator("[data-start]").click();
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: "Pauza" }).click();
  const menu = page.getByRole("dialog", { name: "Pauza" });
  await expect(menu).toBeVisible();
  const frozen = (await state(page)).distance;
  await page.waitForTimeout(600);
  expect((await state(page)).distance).toBe(frozen);
  await menu.getByRole("button", { name: "Wznów" }).click();
  await expect(page.locator(".sowie-countdown")).toHaveText("3");
  // Po odliczaniu bieg rusza dalej. W WebKit w CI klatki bywają wolne (czas gry płynie wolniej niż rzeczywisty),
  // więc czekamy na koniec odliczania i na jakikolwiek ruch naprzód, nie na konkretny dystans w 8 s (CI 5dc56b1).
  await expect(page.locator(".sowie-countdown")).toBeHidden({ timeout: 15_000 });
  await expect.poll(async () => (await state(page)).distance, { timeout: 15_000 }).toBeGreaterThan(frozen + 0.5);

  await setVisibility(page, "hidden");
  await setVisibility(page, "visible");
  await expect(menu).toBeVisible();
  await expect(menu).toContainText("Witaj z powrotem");
  expect(errors).toEqual([]);
});

test("obrót telefonu wstrzymuje bieg, ale go nie resetuje", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await page.locator("[data-start]").click();
  await page.waitForTimeout(1500);
  const before = await state(page);
  const size = page.viewportSize();
  await page.setViewportSize({ width: size.height, height: size.width });
  const menu = page.getByRole("dialog", { name: "Pauza" });
  await expect(menu).toBeVisible();
  const paused = await state(page);
  expect(paused.distance).toBeGreaterThanOrEqual(before.distance);
  expect(paused.durationMs).toBeGreaterThanOrEqual(before.durationMs);
  await menu.getByRole("button", { name: "Wznów" }).click();
  await expect.poll(async () => (await state(page)).distance, { timeout: 8000 }).toBeGreaterThan(paused.distance + 2);
  expect(await page.evaluate(() => window.SowiaUcieczka.screen())).toBe("playing");
  expect(errors).toEqual([]);
});

test("koniec biegu: wyniki z rekordem i top 10, „Jeszcze raz” zaczyna nowy bieg", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await page.locator("[data-start]").click();
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.SowiaUcieczka.end());
  const results = page.getByRole("dialog", { name: /Koniec biegu/ });
  await expect(results).toBeVisible();
  await expect(results).toContainText("Nowy rekord!");
  await expect(results).toContainText("1. miejsce");
  await expect(results).toContainText("Dystans");
  const again = results.getByRole("button", { name: "Jeszcze raz" });
  await expect(again).toBeInViewport();
  const recorded = await page.evaluate(() => window.SowieCloud.records("runner", "arcade"));
  expect(recorded.bestScore).toBeGreaterThan(0);
  await again.click();
  await expect(results).toBeHidden();
  expect(await page.evaluate(() => window.SowiaUcieczka.screen())).toBe("playing");
  expect((await state(page)).distance).toBeLessThan(10);
  expect(errors).toEqual([]);
});

test("kózka daje power-up w HUD, pełny Plusk-o-metr uruchamia rejs na humbaku, nowy biom ma komunikat", async ({
  page,
}) => {
  const errors = watchErrors(page);
  await openGame(page);
  // Logika stoi do odczytu wskaźnika: na obciążonej maszynie sowa zdążyłaby zebrać listki, zanim test spojrzy na 0%.
  await page.evaluate(() => window.SowiaUcieczka.hold(true));
  await page.locator("[data-start]").click();
  const splash = page.locator(".ucieczka-splash");
  await expect(splash).toBeVisible();
  await expect(splash).toHaveAttribute("aria-valuenow", "0");
  await page.evaluate(() => window.SowiaUcieczka.hold(false));
  await page.waitForTimeout(600);

  await page.evaluate(() => window.SowiaUcieczka.goat("tarcza"));
  await expect(page.locator(".sowie-hud-powerup", { hasText: "Tarcza" })).toBeVisible();
  expect((await page.evaluate(() => window.SowiaUcieczka.powerups())).tarcza).toBeGreaterThan(0);

  await page.evaluate(() => window.SowiaUcieczka.fillSplash());
  await expect.poll(() => page.evaluate(() => Boolean(window.SowiaUcieczka.bonus()))).toBe(true);
  await expect(splash).toHaveClass(/is-bonus/);
  await expect(splash).toHaveAttribute("aria-label", /Rejs na humbaku/);
  await expect(page.locator(".sowie-toast-chip", { hasText: "Rejs na humbaku!" })).toBeVisible();
  const box = await page.locator("[data-stage]").boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.5);
  await expect.poll(() => page.evaluate(() => window.SowiaUcieczka.bonus()?.y ?? 0)).toBeLessThan(-0.5);

  // W biegu widać 1 komunikat naraz: nazwa biomu może poczekać na „Humbacza premia” i zadania.
  await page.evaluate(() => window.SowiaUcieczka.warp(1000));
  await expect(page.locator(".sowie-toast-chip", { hasText: "Miasto" })).toBeVisible({ timeout: 10_000 });
  expect(errors).toEqual([]);
});

test.describe("najmniejszy telefon (320 × 568)", () => {
  test.use({ viewport: { width: 320, height: 568 } });

  test("ekran tytułowy i HUD mieszczą się bez nakładania i przewijania w bok", async ({ page }) => {
    const errors = watchErrors(page);
    await openGame(page);
    await expect(page.locator("[data-start]")).toBeInViewport();
    await page.locator("[data-start]").click();
    const boxes = await page.evaluate(() =>
      ["[data-hud-score]", "[data-hud-leaves]", "[data-hud-lives]", ".sowie-hud button"].map((selector) => {
        const rect = document.querySelector(selector).getBoundingClientRect();
        return { selector, left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
      }),
    );
    for (const item of boxes) {
      expect(item.left, item.selector).toBeGreaterThanOrEqual(0);
      expect(item.right, item.selector).toBeLessThanOrEqual(320);
    }
    const [score, , lives, pause] = boxes;
    for (const [a, b] of [
      [pause, score],
      [score, lives],
    ]) {
      expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
});

test("zapis w chmurze: rekord w profilu, a wcześniejsze top 10 zostaje (emulator)", async ({ page }, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry/profil", { schemaVersion: 1, records: { runner: { arcade: { bestScore: 5000 } } } });
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/runner", {
    top10: {
      arcade: [{ score: 5000, distance: 1200, difficulty: "arcade", at: 1783656000000, daily: false, seed: null }],
    },
  });
  const errors = watchErrors(page);
  await openGame(page, cloudUrl("/SowiaUcieczka/?seed=ucieczka-chmura", project));
  await expect(page.locator("[data-record]")).toContainText("5000");
  await page.locator("[data-start]").click();
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.SowiaUcieczka.end());
  await expect(page.getByRole("dialog", { name: /Koniec biegu/ })).toContainText("2. miejsce");
  await page.evaluate(() => window.SowieCloud.flush());
  const game = await readDoc(project, "sowiegry/profil/sowiegry_gry/runner");
  expect(game.top10.arcade.map((row) => row.score)[0]).toBe(5000);
  expect(game.top10.arcade).toHaveLength(2);
  const profile = await readDoc(project, "sowiegry/profil");
  expect(profile.records.runner.arcade.bestScore).toBe(5000);
  expect(profile.records.runner.runs).toBe(1);
  expect(errors).toEqual([]);
});

test("zadania biegu: ukończone w biegu, po biegu nowe zadania i wyższy Sowi mnożnik (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/runner", {
    tasks: {
      level: 1,
      completed: 2,
      active: [
        { id: "kozka-magnes", progress: 0 },
        { id: "humbak", progress: 0 },
        { id: "o-wlos", progress: 1 },
      ],
    },
  });
  const errors = watchErrors(page);
  await openGame(page, cloudUrl("/SowiaUcieczka/?seed=ucieczka-zadania", project));
  await expect(page.locator("[data-multiplier]")).toHaveText("×1");
  await page.locator("[data-tasks]").click();
  const dialog = page.getByRole("dialog", { name: "Zadania biegu" });
  await expect(dialog).toContainText("Złap Kózkę Magnes");
  await expect(dialog).toContainText("Popłyń na humbaku");
  await expect(dialog).toContainText("1 / 5");
  await dialog.getByRole("button", { name: "Do biegu!" }).click();
  await expect(dialog).toBeHidden();

  await page.locator("[data-start]").click();
  await page.waitForTimeout(500);
  await page.evaluate(() => window.SowiaUcieczka.goat("magnes"));
  await expect(page.locator(".sowie-toast-chip", { hasText: "Zadanie wykonane: Złap Kózkę Magnes" })).toBeVisible();
  await page.evaluate(() => window.SowiaUcieczka.fillSplash());
  await expect
    .poll(() => page.evaluate(() => window.SowiaUcieczka.tasks().list.filter((task) => task.done).length))
    .toBe(2);
  await page.evaluate(() => window.SowiaUcieczka.end());
  const results = page.getByRole("dialog", { name: /Koniec biegu/ });
  await expect(results).toContainText("Sowi mnożnik ×2!");
  await expect(results.locator("[data-results-tasks] li.is-new", { hasText: "Kózkę Magnes" })).toHaveCount(1);
  await expect(results.locator("[data-results-tasks] li.is-new", { hasText: "humbaku" })).toHaveCount(1);
  await expect(page.locator("[data-multiplier]")).toHaveText("×2");

  await page.evaluate(() => window.SowieCloud.flush());
  const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/runner");
  expect(doc.tasks.completed).toBe(4);
  expect(doc.tasks.level).toBe(2);
  expect(doc.tasks.active).toHaveLength(3);
  const ids = doc.tasks.active.map((task) => task.id);
  expect(ids).not.toContain("kozka-magnes");
  expect(ids).not.toContain("humbak");
  expect(doc.tasks.active.find((task) => task.id === "o-wlos").progress).toBeGreaterThanOrEqual(1);
  expect(doc.top10.arcade).toHaveLength(1);
  // Sowia Akademia (E9b): liczniki całego biegu z SowieProgress w profilu (zadania „z dowolnej gry”, osiągnięcia).
  const { academy } = await readDoc(project, "sowiegry/profil");
  expect(academy.version).toBe(3);
  expect(academy.metrics).toMatchObject({ runs: 1, goatsCaught: 1, runnerVisits: 1 });

  // Następny bieg liczy dystans z Sowim mnożnikiem ×2.
  await results.getByRole("button", { name: "Jeszcze raz" }).click();
  expect((await state(page)).multiplier).toBe(2);
  expect(errors).toEqual([]);
});

test("wyzwanie dnia: ziarno z daty, poziom Arcade, rekord dnia w dokumencie gry (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await openGame(page, cloudUrl("/SowiaUcieczka/?daily=1", project));
  const today = await page.evaluate(() => window.SowieCloud.helpers.dayKey(Date.now()));
  expect(await page.evaluate(() => window.SowiaUcieczka.seed())).toBe(`daily-${today}-runner`);
  await expect(page.locator("[data-daily-note]")).toContainText("Dziś jeszcze bez wyniku");
  await expect(page.locator('[data-level="arcade"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-level="chaos"]')).toBeDisabled();
  const back = page.locator("[data-daily]");
  await expect(back).toHaveText("Zwykły bieg");
  expect(await back.getAttribute("href")).not.toContain("daily=1");
  expect(await back.getAttribute("href")).toContain("cloud=emulator");

  await page.locator("[data-start]").click();
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.SowiaUcieczka.end());
  const results = page.getByRole("dialog", { name: /Koniec biegu/ });
  await expect(results).toContainText("Wyzwanie dnia zapisane");
  const { distance } = await state(page);
  await page.evaluate(() => window.SowieCloud.flush());
  const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/runner");
  expect(doc.dailyBest[today]).toBe(distance);
  expect(doc.top10.arcade[0]).toMatchObject({ daily: true, seed: `daily-${today}-runner` });
  await expect(page.locator("[data-daily-note]")).toContainText(
    `Dzisiaj najdalej: ${distance.toLocaleString("pl-PL")} m`,
  );
  expect(errors).toEqual([]);
});

// Machnięcie palcem w dół (80 px).
const swipeDown = (page, x, y) => swipe(page, { x, y }, { x, y: y + 80 });

test("samouczek pierwszego biegu: gra czeka na pokazany ruch, 4 kroki bez trafień, potem zapis w dokumencie gry (emulator)", async ({
  page,
}, testInfo) => {
  // Kroki samouczka zależą od czasu gry: logika wstrzymana w klatkach (`hold`) i przewijana porcjami (`advance`) —
  // w WebKit w CI klatki bywają wolniejsze niż czas rzeczywisty (wcześniej podpowiedź potrafiła nie pojawić się w 30 s).
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await openGame(page, cloudUrl("/SowiaUcieczka/", project));
  await page.locator("[data-start]").click();
  await page.evaluate(() => window.SowiaUcieczka.hold(true));
  const prompt = page.locator(".ucieczka-tutorial");
  const box = await page.locator("[data-stage]").boundingBox();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  // Logika porcjami po 0,05 s, aż samouczek zatrzyma grę przed przeszkodą albo się skończy (najwyżej `seconds` s).
  const advanceToPrompt = (seconds = 20) =>
    page.evaluate((limit) => {
      const run = window.SowiaUcieczka;
      for (let time = 0; time < limit; time += 0.05) {
        run.advance(0.05);
        const now = run.tutorial();
        if (!now || now.frozen) return now;
      }
      return run.tutorial();
    }, seconds);
  // Ruch przyjęty: krótki krok logiki (podpowiedź znika, gra rusza).
  const resume = () => page.evaluate(() => window.SowiaUcieczka.advance(0.05));

  // 1. Skok: gra stoi, dopóki gracz nie stuknie (także w zwykłych klatkach — bez `hold`).
  expect((await advanceToPrompt()).frozen).toBe(true);
  await expect(prompt).toContainText("Stuknij ekran — skok nad telefonem!");
  await expect(prompt).toContainText("krok 1 z 4");
  await expect(prompt.locator(".sowie-gesture-demo")).toHaveAttribute("data-gesture", "tap");
  await page.evaluate(() => window.SowiaUcieczka.hold(false));
  const frozen = (await state(page)).distance;
  await page.waitForTimeout(400);
  expect((await state(page)).distance).toBe(frozen);
  await page.evaluate(() => window.SowiaUcieczka.hold(true));
  await page.mouse.click(cx, cy);
  await resume();
  await expect(prompt).toBeHidden();

  // 2. Ślizg: stuknięcie nie wznawia gry, przesunięcie w dół — tak.
  expect((await advanceToPrompt()).frozen).toBe(true);
  await expect(prompt).toContainText("Przesuń palcem w dół");
  await expect(prompt.locator(".sowie-gesture-demo")).toHaveAttribute("data-gesture", "swipe-down");
  await page.mouse.click(cx, cy);
  await resume();
  await expect(prompt).toBeVisible();
  expect((await page.evaluate(() => window.SowiaUcieczka.tutorial())).frozen).toBe(true);
  await swipeDown(page, cx, cy - 60);
  await resume();
  await expect(prompt).toBeHidden();

  // 3. Podwójny skok na wysoką platformę.
  expect((await advanceToPrompt()).frozen).toBe(true);
  await expect(prompt).toContainText("Liście na wysokiej platformie");
  await page.mouse.click(cx, cy);
  await resume();
  expect((await advanceToPrompt()).frozen).toBe(true);
  await expect(prompt).toContainText("podwójny skok");
  await page.mouse.click(cx, cy);
  await resume();
  await expect(prompt).toBeHidden();

  // 4. Szybowanie: palec trzymany do lądowania za dziurą.
  expect((await advanceToPrompt()).frozen).toBe(true);
  await expect(prompt).toContainText("szybowanie");
  await expect(prompt.locator(".sowie-gesture-demo")).toHaveAttribute("data-gesture", "hold");
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  const glide = await page.evaluate(() => {
    const run = window.SowiaUcieczka;
    let flew = false;
    for (let time = 0; time < 8; time += 0.05) {
      run.advance(0.05);
      const { grounded } = run.state().owl;
      if (!grounded) flew = true;
      else if (flew) return true;
    }
    return false;
  });
  expect(glide).toBe(true);
  await page.mouse.up();

  expect(await advanceToPrompt(10)).toBeNull();
  await expect(
    page.locator(".sowie-toast-chip", { hasText: "Świetnie! Teraz uciekaj przed Chmurą Pracu!" }),
  ).toBeVisible({ timeout: 10_000 });
  expect(await page.evaluate(() => window.SowiaUcieczka.tutorial())).toBeNull();
  expect((await state(page)).hits).toBe(0);
  await page.evaluate(() => window.SowieCloud.flush());
  const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/runner");
  expect(doc.tutorialDone).toBe(true);

  // Kolejny bieg już bez samouczka (logika znowu w klatkach — koniec biegu i wyniki obsługuje pętla).
  await page.evaluate(() => {
    window.SowiaUcieczka.hold(false);
    window.SowiaUcieczka.end();
  });
  await page
    .getByRole("dialog", { name: /Koniec biegu/ })
    .getByRole("button", { name: "Jeszcze raz" })
    .click();
  expect(await page.evaluate(() => window.SowiaUcieczka.tutorial())).toBeNull();
  expect(errors).toEqual([]);
});

test("„Jak grać?” na ekranie tytułowym uruchamia samouczek od nowa", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await page.locator("[data-guide]").click();
  const guide = page.getByRole("dialog", { name: /Jak grać/ });
  await guide.getByRole("button", { name: "Zagraj samouczek" }).click();
  await expect(guide).toBeHidden();
  expect(await page.evaluate(() => window.SowiaUcieczka.screen())).toBe("playing");
  // Pierwsze zatrzymanie po ok. 1–2 s biegu czasu gry — logika przewijana krokami (`hold`, `advance`), bo w WebKit
  // w CI klatki bywają wolniejsze od czasu rzeczywistego.
  const first = await page.evaluate(() => {
    const run = window.SowiaUcieczka;
    run.hold(true);
    for (let time = 0; time < 10 && !run.tutorial()?.frozen; time += 0.05) run.advance(0.05);
    return run.tutorial();
  });
  expect(first.frozen).toBe(true);
  await expect(page.locator(".ucieczka-tutorial")).toContainText("krok 1 z 4");
  expect(errors).toEqual([]);
});

test("przycisk „Samouczek” na ekranie tytułowym uruchamia samouczek od nowa (uwaga G1)", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await page.locator("[data-tutorial-replay]").click();
  expect(await page.evaluate(() => window.SowiaUcieczka.screen())).toBe("playing");
  const first = await page.evaluate(() => {
    const run = window.SowiaUcieczka;
    run.hold(true);
    for (let time = 0; time < 10 && !run.tutorial()?.frozen; time += 0.05) run.advance(0.05);
    return run.tutorial();
  });
  expect(first.frozen).toBe(true);
  await expect(page.locator(".ucieczka-tutorial")).toContainText("krok 1 z 4");
  expect(errors).toEqual([]);
});

test("tryb diagnostyczny ?debug=1: panel z klatkami na sekundę, prędkością i bieżącym wzorem", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page, "/SowiaUcieczka/?seed=ucieczka-debug&debug=1");
  await page.locator("[data-start]").click();
  const panel = page.locator(".ucieczka-debug");
  await expect(panel).toContainText("kl./s");
  await expect(panel).toContainText(/wzór r0-/);
  await expect(panel).toContainText("biom Łąka");
  const box = await panel.boundingBox();
  const viewport = page.viewportSize();
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
  expect(errors).toEqual([]);
});

test("misje garderoby: 1000 m w biegu kończy misję i odblokowuje Czapkę z daszkiem (jak w dawnym SowaRunner)", async ({
  page,
}) => {
  const errors = watchErrors(page);
  await openGame(page);
  expect(await page.evaluate(() => window.SowieCloud.profile().missions.runner1000.done)).toBe(false);
  await page.locator("[data-start]").click();
  await page.waitForTimeout(300);
  await page.evaluate(() => window.SowiaUcieczka.warp(1100));
  await expect.poll(async () => (await state(page)).distance).toBeGreaterThan(1000);
  await page.evaluate(() => window.SowiaUcieczka.end());
  const results = page.getByRole("dialog", { name: /Koniec biegu/ });
  await expect(results).toContainText("Misja ukończona");
  await expect(results).toContainText("Nagroda: Czapka z daszkiem");
  const profile = await page.evaluate(() => window.SowieCloud.profile());
  expect(profile.missions.runner1000).toMatchObject({ progress: 1000, done: true });
  expect(profile.cosmetics.unlocked).toContain("cap");
  expect(errors).toEqual([]);
});

test("Sowi Butik (E9c): ulepszenie kózek z profilu — power-up działa dłużej (×1,4), także w HUD", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await page.evaluate(() =>
    window.SowieCloud.updateProfile((profile) => {
      profile.shop = { goatLevel: 2, species: { owned: ["sowka", "sniezna"], selected: "sniezna" } };
    }),
  );
  await page.locator("[data-start]").click();
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    window.SowiaUcieczka.hold(true);
    window.SowiaUcieczka.goat("magnes");
  });
  expect((await page.evaluate(() => window.SowiaUcieczka.powerups())).magnes).toBeCloseTo(8 * 1.4, 5);
  await expect(page.locator(".sowie-hud-powerup", { hasText: "Magnes" })).toBeVisible();
  expect(errors).toEqual([]);
});
