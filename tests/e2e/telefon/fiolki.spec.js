// Sowie Fiolki (Analiza 16) na telefonach: zamknięta pracownia bez nagrody eventu, Pracownia z pięcioma poziomami
// i „Własną mieszanką”, samouczek z ręką, przelewanie palcem, niedozwolony ruch, cofanie i „Od początku”, podpowiedź
// ze strzałkami, ślepy zaułek, wygrana, wzorki w Ustawieniach, układ fiolek na ekranie.
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 60_000 });

// Gra w trybie podglądu (bez bazy): otwarta od razu, plansze z podanego ziarna.
async function openGame(page, extra = "") {
  await page.goto(`/SowieFiolki/?cloud=memory&seed=test${extra}`, { waitUntil: "load" });
  await page.waitForFunction(() => window.SowieFiolki?.ready?.(), null, { timeout: 20_000 });
}

const board = (page) => page.evaluate(() => window.SowieFiolki.board());
const tube = (page, index) => page.locator(`[data-fiolka="${index}"]`);
const bubble = (page) => page.locator("[data-dymek]");
// Ruch palcem: skąd i dokąd (animacja kończy się od razu, żeby test nie czekał).
async function pour(page, from, to) {
  await tube(page, from).tap();
  await tube(page, to).tap();
  await page.evaluate(() => window.SowieFiolki.settle());
}
// Samouczek już obejrzany.
const skipTutorial = (page) =>
  page.evaluate(() => {
    for (let index = 0; index < 2; index += 1) {
      const { move } = window.SowieFiolki.nextMove();
      window.SowieFiolki.tap(move[0]);
      window.SowieFiolki.tap(move[1]);
    }
    window.SowieFiolki.settle();
  });

const EASY = { kolory: 3, puste: 2, pojemnosc: 4 };
const setBoard = (page, start, options) =>
  page.evaluate(([tubes, chosen]) => window.SowieFiolki.setBoard(tubes, chosen), [start, options]);

test("Sowie Fiolki: bez nagrody eventu pracownia jest zamknięta i prowadzi do Dziupli", async ({ page }, testInfo) => {
  const errors = watchErrors(page);
  await page.goto(cloudUrl("/SowieFiolki/", uniqueProject(testInfo)), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowieFiolki?.ready?.(), null, { timeout: 20_000 });
  expect(await page.evaluate(() => window.SowieFiolki.screen())).toBe("zamkniete");
  await expect(page.getByRole("heading", { name: "Ta pracownia czeka na Alchemika" })).toBeVisible();
  await expect(page.locator("[data-pracownia]")).toBeHidden();
  await expect(page.locator("[data-jak]")).toBeHidden();
  await expect(page.getByRole("link", { name: "Do Sowiej Dziupli" })).toHaveAttribute("href", "../");
  expect(errors).toEqual([]);
});

test("Sowie Fiolki: z nagrodą eventu gra jest w Dziupli, Rekordach i instrukcjach, a postęp zapisuje się w bazie (emulator)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  // Bez nagrody nic nie zdradza, że gra istnieje.
  await page.goto(cloudUrl("/menu.html", project, "#jak-grac"), { waitUntil: "load" });
  await waitForCloud(page);
  await expect(page.locator("[data-guide]").first()).toBeAttached();
  await expect(page.locator('.menu-guide[data-guide="farma"]')).toHaveCount(1);
  await expect(page.locator('.menu-guide[data-guide="fiolki"]')).toHaveCount(0);
  await page.locator('[data-tab="sowa"]').tap();
  await expect(page.locator("[data-achievements-count]")).toHaveText("0 / 43");
  await expect(page.locator('[data-records="farma"]')).toBeVisible();
  await expect(page.locator('[data-records="fiolki"]')).toHaveCount(0);
  await expect(page.locator(".game-card")).toHaveCount(8);

  await seedDoc(project, "sowiegry/profil", {
    schemaVersion: 1,
    name: "Sowa",
    eventy: { nagrody: { "gra:fiolki": 1 } },
  });
  await page.goto(cloudUrl("/", project), { waitUntil: "load" });
  await waitForCloud(page);
  const card = page.locator('[data-dz-cards] .game-card[data-game="fiolki"]');
  // Nagroda dopisana w bazie z zewnątrz: strona startuje z pamięci telefonu, a potem odświeża profil z serwera.
  await expect(card).toContainText("9. Pracownia", { timeout: 15_000 });
  await expect(page.locator("[data-dz-cards] .game-card").last()).toHaveAttribute("data-game", "fiolki");
  await expect(card).toContainText("Jeszcze bez rekordu");
  await card.locator('[data-play="fiolki"]').tap();
  await page.waitForFunction(() => window.SowieFiolki?.ready?.(), null, { timeout: 20_000 });
  expect(await page.evaluate(() => window.SowieFiolki.screen())).toBe("start");
  await page.evaluate(() => {
    window.SowieFiolki.start("kropelka");
    for (let step = 0; step < 60 && !window.SowieFiolki.board().done; step += 1) {
      const { move } = window.SowieFiolki.nextMove();
      window.SowieFiolki.tap(move[0]);
      window.SowieFiolki.tap(move[1]);
    }
    return window.SowieCloud.flush();
  });
  const saved = await readDoc(project, "sowiegry/profil/sowiegry_gry/fiolki");
  expect(JSON.parse(saved.state).ulozone.razem).toBe(1);
  const profile = await readDoc(project, "sowiegry/profil");
  expect(profile.records.fiolki).toMatchObject({ solved: 1, level: 1, levelName: "Kropelka", mixes: 0 });
  expect(profile.academy.achievements["pierwsza-fiolka"]).toBeTruthy();
  expect(profile.academy.metrics).toMatchObject({ fiolkiVisits: 1, fiolkiSolved: 1, fiolkiColors: 3 });

  await page.goto(cloudUrl("/menu.html", project, "#sowa"), { waitUntil: "load" });
  await waitForCloud(page);
  await expect(page.locator("[data-achievements-count]")).toHaveText("1 / 47");
  await page.locator('[data-records="fiolki"]').tap();
  await expect(page.locator(".menu-stats")).toContainText("Najwyższy ułożony poziomKropelka");
  await page.getByRole("button", { name: "Zamknij" }).last().tap();
  await page.locator('[data-tab="gry"]').tap();
  await expect(page.locator('.game-card[data-game="fiolki"]')).toContainText("Ułożone plansze: 1");
  await page.locator('[data-tab="jak-grac"]').tap();
  await expect(page.locator('.menu-guide[data-guide="fiolki"] .sowie-guide-card')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test("Sowie Fiolki: Pracownia — pięć poziomów, „Własna mieszanka” sama się poprawia i mówi dlaczego", async ({
  page,
}) => {
  const errors = watchErrors(page);
  await openGame(page);
  await expect(page.locator("[data-poziom]")).toHaveCount(5);
  await expect(page.locator('[data-poziom="mikstura"]')).toContainText("6 kolorów, 8 fiolek");
  await expect(page.locator("[data-dalej]")).toBeHidden();
  await expect(page.locator("[data-podpis]")).toHaveText("6 fiolek: 4 pełne i 2 puste. Trudność: bardzo łatwa.");
  for (let index = 0; index < 8; index += 1) await page.locator('[data-wiecej="kolory"]').tap();
  await expect(page.locator('[data-wartosc="kolory"]')).toHaveText("12");
  await expect(page.locator('[data-wiecej="kolory"]')).toBeDisabled();
  await expect(page.locator("[data-poprawka]")).toBeHidden();
  // Jedna pusta fiolka: liczba kolorów spada sama, a zdanie wyjaśnia dlaczego.
  await page.locator('[data-mniej="puste"]').tap();
  await expect(page.locator('[data-wartosc="kolory"]')).toHaveText("7");
  await expect(page.locator("[data-poprawka]")).toHaveText("Z jedną pustą fiolką da się ułożyć najwyżej 7 kolorów.");
  await expect(page.locator("[data-podglad] .fiolki-svg")).toHaveCount(8);
  await page.locator('[data-wiecej="pojemnosc"]').tap();
  await expect(page.locator('[data-wartosc="kolory"]')).toHaveText("6");
  await page.locator("[data-mieszaj]").tap();
  const now = await board(page);
  expect(now.options).toEqual({ kolory: 6, puste: 1, pojemnosc: 5 });
  expect(now.start).toHaveLength(7);
  await expect(page.locator("[data-tytul]")).toHaveText("Własna mieszanka");
  // Każda liczba w opcjach ma przyciski na palec.
  await page.locator("[data-do-pracowni]").tap();
  for (const step of await page.locator(".fiolki-krok").all()) {
    const box = await step.boundingBox();
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);
  }
  expect(errors).toEqual([]);
});

test("Sowie Fiolki: samouczek z ręką, przelanie, niedozwolony ruch, cofanie i „Od początku”", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await page.locator('[data-poziom="kropelka"]').tap();
  const hand = page.locator(".fiolki-reka");
  await expect(hand).toBeVisible();
  await expect(bubble(page)).toHaveText("Stuknij fiolkę, żeby ją podnieść.");
  const first = (await page.evaluate(() => window.SowieFiolki.nextMove())).move;
  await tube(page, first[0]).tap();
  await expect(tube(page, first[0])).toHaveAttribute("aria-pressed", "true");
  await expect(bubble(page)).toContainText("Teraz stuknij fiolkę, do której przelać");
  await tube(page, first[1]).tap();
  await expect(bubble(page)).toHaveText("Jeszcze raz: podnieś fiolkę…");
  const second = (await page.evaluate(() => window.SowieFiolki.nextMove())).move;
  await pour(page, second[0], second[1]);
  await expect(hand).toBeHidden();
  await expect(bubble(page)).toContainText("Brawo!");
  expect((await board(page)).moves).toEqual([first, second]);
  expect(await page.evaluate(() => window.SowieFiolki.progress().tutorial.done)).toBe(true);

  // Znana plansza: niedozwolony ruch zostawia fiolkę podniesioną, a drugie stuknięcie ją odkłada.
  await setBoard(page, ["ABCA", "BCAB", "CABC", "", ""], EASY);
  await expect(hand).toBeHidden();
  await expect(bubble(page)).toHaveText("Zbierz każdy kolor w osobnej fiolce.");
  await expect(tube(page, 0)).toHaveAttribute(
    "aria-label",
    "Fiolka 1: od góry 1 raz malinowy, 1 raz cytrynowy, 1 raz błękitny, 1 raz malinowy",
  );
  await tube(page, 0).tap();
  await tube(page, 1).tap();
  await expect(bubble(page)).toHaveText("Ta fiolka jest pełna.");
  await expect(tube(page, 0)).toHaveAttribute("aria-pressed", "true");
  await tube(page, 0).tap();
  await expect(tube(page, 0)).toHaveAttribute("aria-pressed", "false");
  await tube(page, 3).tap();
  await expect(bubble(page)).toContainText("Ta fiolka jest pusta.");
  expect((await board(page)).moves).toEqual([]);

  await pour(page, 0, 3);
  await pour(page, 1, 4);
  expect((await board(page)).tubes).toEqual(["ABC", "BCA", "CABC", "A", "B"]);
  await page.locator("[data-cofnij]").tap();
  expect((await board(page)).tubes).toEqual(["ABC", "BCAB", "CABC", "A", ""]);
  // „Od początku” też da się cofnąć.
  await page.locator("[data-od-poczatku]").tap();
  expect((await board(page)).tubes).toEqual(["ABCA", "BCAB", "CABC", "", ""]);
  await page.locator("[data-cofnij]").tap();
  expect((await board(page)).tubes).toEqual(["ABC", "BCAB", "CABC", "A", ""]);
  await page.locator("[data-cofnij]").tap();
  await expect(page.locator("[data-cofnij]")).toBeDisabled();
  expect(errors).toEqual([]);
});

test("Sowie Fiolki: stuknięcie w czasie przelewania trafia w sąsiednią fiolkę, a nie w lecącą nad nią", async ({
  page,
}) => {
  await openGame(page);
  await page.locator('[data-poziom="kropelka"]').tap();
  await skipTutorial(page);
  await setBoard(page, ["ABCA", "BCAB", "CABC", "", ""], EASY);
  await tube(page, 0).tap();
  await tube(page, 3).tap();
  // Lot zatrzymany co 5% drogi: pod środkiem każdej fiolki jest zawsze ona sama.
  const covered = await page.evaluate(() => {
    const flight = document.getAnimations().filter((animation) => animation.playState === "running");
    const tubes = [...document.querySelectorAll("[data-fiolka]")].map((node) => {
      const box = node.getBoundingClientRect();
      return { id: node.dataset.fiolka, x: box.left + box.width / 2, y: box.top + box.height / 2 };
    });
    const found = [];
    for (const animation of flight) animation.pause();
    for (let part = 0; part < 1; part += 0.05) {
      for (const animation of flight) animation.currentTime = animation.effect.getComputedTiming().duration * part;
      for (const { id, x, y } of tubes) {
        const hit = document.elementFromPoint(x, y)?.closest("[data-fiolka]")?.dataset.fiolka;
        if (hit !== id) found.push(`${Math.round(part * 100)}%: ${id} pod ${hit}`);
      }
    }
    for (const animation of flight) animation.currentTime = animation.effect.getComputedTiming().duration * 0.4;
    return { moving: flight.length > 0 && window.SowieFiolki.board().moves.length === 1, found };
  });
  expect(covered).toEqual({ moving: true, found: [] });
  await tube(page, 1).tap();
  expect(await page.evaluate(() => window.SowieFiolki.selected())).toBe(1);
});

test("Sowie Fiolki: podpowiedź ze strzałkami, ślepy zaułek z liczbą ruchów do cofnięcia, brak ruchu", async ({
  page,
}) => {
  const errors = watchErrors(page);
  await openGame(page, "&poziom=mikstura");
  await skipTutorial(page);
  await page.locator("[data-podpowiedz]").tap();
  await expect(bubble(page)).toHaveText(/^Przelej z fiolki \d+ do fiolki \d+\.$/);
  await expect(page.locator(".fiolki-fiolka.is-skad")).toHaveCount(1);
  await expect(page.locator(".fiolki-fiolka.is-dokad")).toHaveCount(1);
  // Ruch chowa strzałki.
  const { move } = await page.evaluate(() => window.SowieFiolki.nextMove());
  await pour(page, move[0], move[1]);
  await expect(page.locator(".fiolki-fiolka.is-skad")).toHaveCount(0);

  // Plansza z jedną pustą fiolką: błądzimy, aż program stwierdzi, że stąd się nie uda.
  await page.evaluate(() => window.SowieFiolki.start("wlasna", { kolory: 6, puste: 1, pojemnosc: 4 }));
  const lost = await page.evaluate(() => {
    const game = window.SowieFiolki;
    for (let step = 0; step < 60 && !game.nextMove().stuck; step += 1) {
      const { tubes } = game.board();
      const moves = [];
      tubes.forEach((source, from) =>
        tubes.forEach((target, to) => {
          if (from !== to && source && target.length < 4 && (!target || target.at(-1) === source.at(-1)))
            moves.push([from, to]);
        }),
      );
      if (!moves.length) break;
      const [from, to] = moves[(step * 5 + 1) % moves.length];
      game.tap(from);
      game.tap(to);
    }
    return Boolean(game.nextMove().stuck);
  });
  expect(lost).toBe(true);
  await page.locator("[data-podpowiedz]").tap();
  await expect(bubble(page)).toHaveText(/^Stąd się nie uda\. Cofnij \d+ (ruch|ruchy|ruchów)\?$/);
  await page.locator("[data-dymek-przycisk]").tap();
  expect(await page.evaluate(() => Boolean(window.SowieFiolki.nextMove().move))).toBe(true);

  // Po tym ruchu nie ma już żadnego: Sówka sama proponuje cofnięcie.
  await setBoard(page, ["CBA", "ABC", "BAC", ""], { kolory: 3, puste: 1, pojemnosc: 3 });
  await pour(page, 0, 3);
  await expect(bubble(page)).toHaveText("Nie ma już ruchu. Cofnij?");
  await page.locator("[data-dymek-przycisk]").tap();
  expect((await board(page)).tubes).toEqual(["CBA", "ABC", "BAC", ""]);
  await expect(page.locator("[data-dymek-przycisk]")).toBeHidden();
  expect(errors).toEqual([]);
});

test("Sowie Fiolki: wygrana — korki, okno „Eliksir gotowy!”, licznik i następna plansza", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await setBoard(page, ["AAB", "BBA", ""], { kolory: 2, puste: 1, pojemnosc: 3 });
  await page.evaluate(() => {
    for (let step = 0; step < 20 && !window.SowieFiolki.board().done; step += 1) {
      const { move } = window.SowieFiolki.nextMove();
      window.SowieFiolki.tap(move[0]);
      window.SowieFiolki.tap(move[1]);
    }
  });
  await expect(page.locator(".fiolki-fiolka.is-gotowa")).toHaveCount(2);
  const result = page.getByRole("dialog", { name: "Eliksir gotowy!" });
  await expect(result).toBeVisible();
  await expect(result).toContainText("Ułożone plansze: 1");
  expect(await page.evaluate(() => window.SowieFiolki.progress().plansza)).toBeNull();
  // Zamknięcie okna → Pracownia.
  await result.locator('[data-wynik="pracownia"]').tap();
  await expect(page.locator("[data-pracownia]")).toBeVisible();

  // Zwykły poziom: „Trudniejsza” i „Następna”.
  await page.evaluate(() => window.SowieFiolki.start("kropelka"));
  const before = await board(page);
  await page.evaluate(() => {
    for (let step = 0; step < 60 && !window.SowieFiolki.board().done; step += 1) {
      const { move } = window.SowieFiolki.nextMove();
      window.SowieFiolki.tap(move[0]);
      window.SowieFiolki.tap(move[1]);
    }
  });
  await expect(result).toBeVisible();
  await expect(result.locator('[data-wynik="trudniejsza"]')).toBeVisible();
  await result.locator('[data-wynik="nastepna"]').tap();
  await expect(result).toBeHidden();
  const next = await board(page);
  expect(next.poziom).toBe("kropelka");
  expect(next.done).toBe(false);
  expect(next.start).not.toEqual(before.start);
  expect(errors).toEqual([]);
});

test("Sowie Fiolki: „Graj dalej” wraca do planszy, a nowa plansza pyta tylko po ruchu", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page, "&poziom=syropek");
  await page.locator("[data-do-pracowni]").tap();
  // Bez ruchu — nowy poziom od razu.
  await expect(page.locator("[data-dalej]")).toContainText("Syropek — gotowe kolory: 0 z 4");
  await page.locator('[data-poziom="kropelka"]').tap();
  expect((await board(page)).poziom).toBe("kropelka");
  await skipTutorial(page);
  const mid = await board(page);
  await page.locator("[data-do-pracowni]").tap();
  await page.locator('[data-poziom="syropek"]').tap();
  const ask = page.getByRole("dialog", { name: "Zostawić zaczętą planszę?" });
  await ask.getByRole("button", { name: "Wróć" }).tap();
  await expect(ask).toBeHidden();
  await page.locator("[data-dalej]").tap();
  const back = await board(page);
  expect(back.tubes).toEqual(mid.tubes);
  expect(back.moves).toEqual(mid.moves);
  // Menu pauzy: „Inna plansza” też pyta.
  await page.locator("[data-pauza]").tap();
  await page.getByRole("button", { name: "Inna plansza" }).tap();
  await ask.getByRole("button", { name: "Nowa plansza" }).tap();
  expect((await board(page)).moves).toEqual([]);
  expect(errors).toEqual([]);
});

// Warstwa pauzy: cały ekran, karta w oknie, przyciski na wierzchu (nic z gry ich nie zasłania), gra pod spodem bez zmian.
async function checkPause(page, area) {
  const before = await page.locator(area).boundingBox();
  await page.locator("[data-pauza]").tap();
  const pause = page.locator(".sowie-ui-pause");
  const viewport = page.viewportSize();
  for (const view of ["resume", "back"]) {
    if (view === "back") await pause.locator('[data-pause="settings"]').tap();
    await expect(pause.locator(`[data-pause="${view}"]`).first()).toBeVisible();
    expect(await pause.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
    const card = await pause.locator(".sowie-ui-pause-card").boundingBox();
    expect(card.y).toBeGreaterThanOrEqual(0);
    expect(card.y + card.height).toBeLessThanOrEqual(viewport.height);
    expect(await page.locator(area).boundingBox()).toEqual(before);
    // W każdym punkcie siatki na ekranie najwyżej leży warstwa pauzy.
    const covered = await page.evaluate(() => {
      const points = [0.05, 0.25, 0.5, 0.75, 0.95].flatMap((x) => [0.03, 0.2, 0.4, 0.6, 0.8, 0.97].map((y) => [x, y]));
      return points.every(([x, y]) =>
        Boolean(document.elementFromPoint(innerWidth * x, innerHeight * y)?.closest(".sowie-ui-pause")),
      );
    });
    expect(covered).toBe(true);
  }
  await pause.locator('[data-pause="back"]').first().tap();
  await pause.locator('[data-pause="resume"]').tap();
  await expect(pause).toBeHidden();
  expect(await page.locator(area).boundingBox()).toEqual(before);
}

test("Sowie Fiolki: menu pauzy zakrywa cały ekran, a stojak zostaje tej samej wielkości", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page, "&poziom=mikstura");
  await checkPause(page, "[data-stojak]");
  expect(errors).toEqual([]);
});

test("Sowie Fiolki: wzorki wyłączysz w Ustawieniach pauzy", async ({ page }) => {
  await openGame(page, "&poziom=mikstura");
  await expect(page.locator(".fiolki-wzorek").first()).toBeAttached();
  await page.locator("[data-pauza]").tap();
  await page.locator('[data-pause="settings"]').tap();
  const toggle = page.locator('[data-setting="wzorki"]');
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await toggle.tap();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".fiolki-stojak .fiolki-wzorek")).toHaveCount(0);
  expect(await page.evaluate(() => window.SowieFiolki.progress().ustawienia.wzorki)).toBe(false);
});

test("Sowie Fiolki: na każdym ekranie wszystkie fiolki są widoczne i da się w nie trafić palcem", async ({ page }) => {
  await openGame(page);
  for (const options of [
    { kolory: 6, puste: 2, pojemnosc: 4 },
    { kolory: 10, puste: 2, pojemnosc: 4 },
    { kolory: 12, puste: 2, pojemnosc: 4 },
    { kolory: 10, puste: 3, pojemnosc: 5 },
  ]) {
    await page.evaluate((chosen) => window.SowieFiolki.start("wlasna", chosen), options);
    const info = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll(".fiolki-fiolka")].map((node) => node.getBoundingClientRect());
      const area = document.querySelector("[data-stojak]").getBoundingClientRect();
      return {
        count: boxes.length,
        inside: boxes.every(
          (box) =>
            box.left >= -0.5 &&
            box.right <= innerWidth + 0.5 &&
            box.top >= area.top - 0.5 &&
            box.bottom <= area.bottom + 0.5,
        ),
        width: Math.min(...boxes.map((box) => box.width)),
        height: Math.min(...boxes.map((box) => box.height)),
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });
    expect(info.count).toBe(options.kolory + options.puste);
    expect(info.inside, JSON.stringify(options)).toBe(true);
    expect(info.width).toBeGreaterThanOrEqual(40);
    expect(info.height).toBeGreaterThanOrEqual(88);
    expect(info.overflow).toBeLessThanOrEqual(0);
  }
});
