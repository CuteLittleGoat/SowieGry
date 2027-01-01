// Wersja demo (E10, uwaga właściciela G2): demo.html z własnym menu, bez hasła, bez zapisu (pamięć strony, nic
// w localStorage), bez Akademii i Galerii, bez wyboru poziomu trudności; „Menu” w grze wraca do demo.
const { test, expect, newDevice, watchErrors } = require("../fixtures");

// Urządzenie bez wpisanego hasła — w pełnej wersji pokazałby się ekran „Hasło sowy”.
async function lockedDevice(browser, testInfo) {
  const { context, blocked } = await newDevice(browser, testInfo.project.use, { unlocked: false });
  return { context, blocked, page: await context.newPage() };
}

test("demo.html: własne menu bez hasła, karty z „?demo=1”, instrukcja, muzyka; „Menu” w grze wraca do demo", async ({
  browser,
}, testInfo) => {
  const { context, blocked, page } = await lockedDevice(browser, testInfo);
  const errors = watchErrors(page);
  await page.goto("/demo.html", { waitUntil: "load" });
  // Siedem gier, od 2027-01-01 z Sowimi Fiolkami; Sowiej Farmy i Sowiego Pupila w demie nie ma.
  await expect(page.locator(".game-card")).toHaveCount(7);
  await expect(page.locator('[data-play="fiolki"]')).toHaveAttribute("href", "SowieFiolki/?demo=1");
  await expect(page.locator('[data-game="pupil"]')).toHaveCount(0);
  // Przystanki ponumerowane po kolei, bez dziur po grach spoza dema.
  const stations = await page.locator(".game-card-station").allTextContents();
  expect(stations.map((text) => Number.parseInt(text, 10))).toEqual([1, 2, 3, 4, 5, 6, 7]);
  await expect(page.locator('[data-game="farma"]')).toHaveCount(0);
  await expect(page.locator(".demo-badge")).toHaveText("Wersja demo");
  await expect(page.getByRole("dialog", { name: "Hasło sowy" })).toHaveCount(0);
  await expect(page.locator("[data-demo-note]")).toContainText("Bez logowania i bez zapisu");
  await expect(page.locator('[data-play="runner"]')).toHaveAttribute("href", "SowiaUcieczka/?demo=1");
  await expect(page.locator('[data-play="szklarnia"]')).toHaveAttribute("href", "LaczIHoduj/?demo=1");
  await expect(page.locator(".game-card-record").first()).toBeHidden();
  await expect(page.locator(".game-card-new").first()).toBeHidden();
  await expect(page.locator(".menu-tabs")).toHaveCount(0);
  await page.waitForFunction(() => window.SowieDemo?.atlas?.ready?.());

  // Instrukcja gry jak w menu głównym.
  await page.locator('[data-guide="sowa3"]').click();
  const guide = page.getByRole("dialog", { name: "Jak grać — Sowie Tory" });
  await expect(guide).toBeVisible();
  await guide.getByRole("button", { name: "Rozumiem" }).click();
  await expect(guide).toBeHidden();

  // Plansza o Sowiej Farmie: opis, pięć zrzutów, duży zrzut w oknie; gry nie da się z niej otworzyć.
  const farm = page.locator("[data-demo-farm]");
  await expect(farm.getByRole("heading", { name: "Jest też Sowia Farma!" })).toBeVisible();
  await expect(farm).toContainText("Nie ma jej w wersji demo");
  await expect(farm.locator("li")).toHaveCount(6);
  await expect(farm.locator("a")).toHaveCount(0);
  const shots = farm.locator("[data-shot]");
  await expect(shots).toHaveCount(5);
  for (const shot of await shots.all()) {
    await shot.scrollIntoViewIfNeeded();
    await expect.poll(() => shot.locator("img").evaluate((image) => image.naturalWidth)).toBe(720);
  }
  await shots.first().click();
  const big = page.getByRole("dialog", { name: "Sowia Farma — Pole" });
  await expect(big.locator("img")).toBeInViewport({ ratio: 0.95 });
  await big.getByRole("button", { name: "Zamknij" }).click();
  await expect(big).toBeHidden();
  await expect(shots.first()).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

  // Wyciszenie muzyki menu.
  const sound = page.locator("[data-demo-sound]");
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await expect(sound).toHaveAccessibleName("Muzyka w menu: wyłączona");
  // Rysowany głośnik (zadanie 6.12), nie emoji.
  await expect(sound.locator("svg.sowie-world-icon")).toHaveCount(1);
  await expect(sound).toHaveText("");

  // Gra w demo: bez hasła, bez wyboru poziomu trudności i wyzwania dnia, bez Akademii i Galerii.
  await page.locator('[data-play="runner"]').click();
  await expect(page).toHaveURL(/\/SowiaUcieczka\/\?demo=1$/);
  await page.waitForFunction(() => window.SowiaUcieczka?.ready?.(), null, { timeout: 20_000 });
  await expect(page.getByRole("dialog", { name: "Hasło sowy" })).toHaveCount(0);
  await expect(page.locator("[data-difficulty]")).toBeHidden();
  await expect(page.locator("[data-daily]")).toBeHidden();
  await expect(page.locator("[data-start]")).toBeVisible();
  expect(
    await page.evaluate(() => ({
      demo: window.SowieCloud.demo,
      mode: window.SowieCloud.mode(),
      academy: typeof window.SowieAcademy,
      gallery: typeof window.SowieOwlGallery,
      demoClass: document.documentElement.classList.contains("sowie-demo"),
    })),
  ).toEqual({ demo: true, mode: "memory", academy: "undefined", gallery: "undefined", demoClass: true });

  // „Menu” (odnośnik do ekranu startowego — od 2026-11-29 Sowiej Dziupli) w karcie demo prowadzi do demo.html:
  // Dziupli w demo nie ma.
  await page.getByRole("link", { name: "Menu" }).click();
  await expect(page).toHaveURL(/\/demo\.html$/);
  await expect(page.locator(".game-card")).toHaveCount(7);
  // Dawne menu z zakładkami (menu.html) w demo — też menu demo.
  await page.goto("/menu.html", { waitUntil: "load" });
  await expect(page).toHaveURL(/\/demo\.html$/);
  await expect(page.locator(".game-card")).toHaveCount(7);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  expect(await page.evaluate(() => sessionStorage.getItem("sowiegry:demo"))).toBe("1");

  // ?demo=0 wyłącza demo w tej karcie: pełna wersja z ekranem hasła.
  await page.goto("/?demo=0", { waitUntil: "load" });
  await expect(page.getByRole("dialog", { name: "Hasło sowy" })).toBeVisible();
  expect(blocked).toEqual([]);
  expect(errors).toEqual([]);
  await context.close();
});

const GAMES = [
  ["Sowie Tory", "/SowieTory/", "SowieTory"],
  ["Sowa w Chmurach", "/SowaWChmurach/", "SowaWChmurach"],
  ["Sowie Ogrody", "/SowieOgrody/", "SowieOgrody"],
  ["Łącz i Hoduj", "/LaczIHoduj/", "LaczIHoduj"],
  // Od M5 karta Sowich Trójek jest też w menu demo.
  ["Sowie Trójki", "/SowieTrojki/", "SowieTrojki"],
  // Od 2027-01-01 — otwarte bez nagrody eventu.
  ["Sowie Fiolki", "/SowieFiolki/", "SowieFiolki"],
];

for (const [name, path, api] of GAMES) {
  test(`${name} w wersji demo: bez hasła, tylko pamięć (także przy ?cloud=emulator), nic w localStorage`, async ({
    browser,
  }, testInfo) => {
    const { context, blocked, page } = await lockedDevice(browser, testInfo);
    const errors = watchErrors(page);
    await page.goto(`${path}?demo=1&cloud=emulator`, { waitUntil: "load" });
    await page.waitForFunction((key) => window[key]?.ready?.(), api, { timeout: 20_000 });
    await expect(page.getByRole("dialog", { name: "Hasło sowy" })).toHaveCount(0);
    for (const node of await page.locator("[data-difficulty], [data-modes]").all()) await expect(node).toBeHidden();
    expect(
      await page.evaluate(() => ({
        demo: window.SowieCloud.demo,
        mode: window.SowieCloud.mode(),
        academy: typeof window.SowieAcademy,
        storage: Object.keys(localStorage),
      })),
    ).toEqual({ demo: true, mode: "memory", academy: "undefined", storage: [] });
    expect(blocked).toEqual([]);
    expect(errors).toEqual([]);
    await context.close();
  });
}

test("Sowie Fiolki w wersji demo: z menu do otwartej Pracowni, plansza do ułożenia, „Menu” wraca do demo", async ({
  browser,
}, testInfo) => {
  const { context, blocked, page } = await lockedDevice(browser, testInfo);
  const errors = watchErrors(page);
  await page.goto("/demo.html", { waitUntil: "load" });
  await page.locator('[data-play="fiolki"]').click();
  await expect(page).toHaveURL(/\/SowieFiolki\/\?demo=1$/);
  await page.waitForFunction(() => window.SowieFiolki?.ready?.(), null, { timeout: 20_000 });
  await expect(page.locator("[data-pracownia]")).toBeVisible();
  await expect(page.locator("[data-zamkniete]")).toBeHidden();
  await page.locator('[data-poziom="kropelka"]').click();
  expect(await page.evaluate(() => window.SowieFiolki.screen())).toBe("gra");
  // Cała plansza ruchami z podpowiedzi — wygrana pokazuje okno wyniku.
  await page.evaluate(() => {
    const game = window.SowieFiolki;
    for (let step = 0; step < 60 && !game.board().done; step += 1) {
      const [from, to] = game.nextMove().move;
      if (game.selected() >= 0) game.tap(game.selected());
      game.tap(from);
      game.tap(to);
    }
  });
  const result = page.getByRole("dialog", { name: "Eliksir gotowy!" });
  await expect(result).toBeVisible();
  await result.getByRole("button", { name: "Pracownia" }).click();
  await page.getByRole("link", { name: "Menu" }).click();
  await expect(page).toHaveURL(/\/demo\.html$/);
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
  expect(blocked).toEqual([]);
  expect(errors).toEqual([]);
  await context.close();
});
