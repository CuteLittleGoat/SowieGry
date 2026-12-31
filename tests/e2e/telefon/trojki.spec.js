// Sowie Trójki (Analiza 5; od M5 w menu i z zapisem) na telefonach: mapa 90 poziomów, karta startu i „Nowość”, zamiana przesunięciem
// palca i dwoma stuknięciami, zła zamiana bez utraty ruchu, combo z Tęczowym Liściem i radość Sówki, Sowia pomoc bez
// kosztu ruchu, wygrana z Humbaczym Finałem i gwiazdkami, prezent Sówki i „Spróbuj jeszcze raz” od razu (bez żyć),
// Tryb Przytulny włączony w pauzie, układ ekranu (pole ≥ 34 px, Sówka i „Sowia pomoc” w oknie), licznik ?perf=1.
// Zapis (od M5): stan gry w dokumencie `trojki`, podsumowanie w profilu, po ponownym otwarciu postęp jest (emulator).
// Drugi etap (2026-12-01): rozdziały 4–6 (stary zapis z poziomem 45 otwiera 46), Dymek Pracu, tryb bez końca z zapasem
// ruchów za Wypluffki (portfel na emulatorze) i rekordem w zapisie.
const { test, expect, swipe, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

// WebKit na maszynach GitHuba bywa bardzo wolny (rzadkie klatki, długie rysowanie obrazków kafelków), więc testy mają
// zapas czasu: 60 s na test i do 15 s na koniec reakcji Sówki (przebiegi 262–263 z 2026-11-23).
test.describe.configure({ timeout: 60_000 });
const CALM = 15_000;

// Plansza 8 × 8 bez gotowych trójek (rodzaje: 1 Liść Monstery, 2 Złoty Liść, 3 Humbak, 4 Kózka, 5 Truskawka,
// 6 Storczyk). Zamiana pól 0 ↔ 1 (lewy górny róg) niczego nie układa.
const BASE = ["34563456", "56345634", "34563456", "56345634", "34563456", "56345634", "34563456", "56345634"];
// Zamiana 50 ↔ 58 (pionowo, 3. kolumna) układa pięć Liści w dolnym rzędzie → Tęczowy Liść.
const RAINBOW = [...BASE.slice(0, 6), "34163456", "11211634"];
// Zamiana 58 ↔ 59 (poziomo, dolny rząd) układa trzy Złote Liście — bez Liści Monstery (cel poziomu 1).
const THREE_GOLD = [...BASE.slice(0, 7), "22625634"];

// Otwiera Sowie Trójki w nowym projekcie emulatora; zwraca nazwę projektu.
async function openGame(page, testInfo, extra = "") {
  const project = uniqueProject(testInfo);
  await page.goto(cloudUrl("/SowieTrojki/", project, extra), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowieTrojki?.ready?.(), null, { timeout: 20_000 });
  return project;
}

const state = (page) => page.evaluate(() => window.SowieTrojki.state());
// Stan Sówki obok planszy (hak testowy).
const owl = (page) => page.evaluate(() => window.SowieTrojki.owl());
// Spokój planszy: animacje dokończone od razu (hak `settle` — jak przy rzadkich klatkach, gdy animacja trwałaby
// dziesiątki sekund), reakcje Sówki ustalone są już przy ruchu.
const quiet = (page) =>
  page.waitForFunction(
    () => {
      window.SowieTrojki.settle();
      return !window.SowieTrojki.busy();
    },
    null,
    { timeout: 20_000 },
  );

// Poziom od razu (bez karty startu i „Nowości”), po wczytaniu obrazków i po powitaniu Sówki (macha 1,4 s —
// słabsze reakcje nie przerywają ważniejszej, więc testy reakcji czekają na spokój).
async function startLevel(page, id, layout = null) {
  await page.evaluate((level) => window.SowieTrojki.start(level), id);
  await page.waitForFunction(() => window.SowieTrojki.screen() === "game" && window.SowieTrojki.atlasReady(), null, {
    timeout: 20_000,
  });
  if (layout) await page.evaluate((rows) => window.SowieTrojki.setLayout(rows), layout);
  await expect.poll(async () => (await owl(page)).current, { timeout: CALM }).toBeNull();
}

// Środek pola planszy w oknie (px).
async function cellPoint(page, cell) {
  const box = await page.locator("[data-board]").boundingBox();
  const center = await page.evaluate((at) => window.SowieTrojki.cellCenter(at), cell);
  return { x: box.x + center.x, y: box.y + center.y };
}

// Przesunięcie palcem z pola `a` na pole `b`; `tapCell` — stuknięcie pola.
async function swipeCells(page, a, b) {
  await swipe(page, await cellPoint(page, a), await cellPoint(page, b));
}

async function tapCell(page, cell) {
  const point = await cellPoint(page, cell);
  await page.mouse.click(point.x, point.y);
}

test("Sowie Trójki: mapa 90 poziomów (otwarty pierwszy), karta startu, „Nowość” i ruch przesunięciem palca", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openGame(page, testInfo);
  await expect(page.getByRole("heading", { name: "Sowie Trójki" })).toBeVisible();
  await expect(page.locator("[data-preview]")).toBeHidden();
  expect(await page.evaluate(() => window.SowieTrojki.preview())).toBe(false);
  // Nowy gracz: otwarty tylko poziom 1 (pozostałe z kłódką); na mapie „Menu”, bez pauzy.
  await expect(page.locator(".trojki-level")).toHaveCount(90);
  await expect(page.locator(".trojki-level:disabled")).toHaveCount(89);
  await expect(page.locator(".trojki-chapter")).toHaveCount(6);
  // Tryb bez końca — zamknięty do wygrania poziomu 15.
  await expect(page.locator("[data-endless-start]")).toBeDisabled();
  await expect(page.locator("[data-endless]")).toContainText("Odblokujesz po poziomie 15");
  await expect(page.locator("[data-menu-link]")).toBeVisible();
  await expect(page.locator(".trojki-pause")).toBeHidden();
  await expect(page.locator(".sowie-perf-meter")).toHaveCount(0);

  await page.locator(".trojki-level").first().click();
  const card = page.getByRole("dialog");
  await expect(card).toContainText("Poziom 1");
  await expect(card).toContainText("Zbierz 25 Liści Monstery");
  await card.getByRole("button", { name: "Graj" }).click();
  // „Nowość” przed pierwszym poziomem: jak zamieniać kafelki.
  await page.getByRole("dialog").getByRole("button", { name: "Rozumiem" }).click();
  await expect(page.locator("[data-level-title]")).toHaveText("Poziom 1");
  await expect(page.locator("[data-to-map]")).toBeVisible();
  await expect(page.locator("[data-menu-link]")).toBeHidden();
  await expect(page.locator(".trojki-pause")).toBeVisible();
  await expect(page.locator("[data-hand]")).toBeVisible();
  await page.waitForFunction(() => window.SowieTrojki.atlasReady(), null, { timeout: 20_000 });
  await expect.poll(async () => (await owl(page)).current, { timeout: CALM }).toBeNull();

  const before = await state(page);
  await expect(page.locator("[data-moves]")).toHaveText(String(before.moves));
  const hint = await page.evaluate(() => window.SowieTrojki.hint());
  expect(hint.type).toBe("swap");
  await swipeCells(page, hint.a, hint.b);
  await expect.poll(async () => (await state(page)).moves).toBe(before.moves - 1);
  await quiet(page);
  const after = await state(page);
  expect(after.score).toBeGreaterThan(0);
  expect(after.stats.matches).toBeGreaterThan(0);
  await expect(page.locator("[data-moves]")).toHaveText(String(before.moves - 1));
  await expect(page.locator("[data-hand]")).toBeHidden();
  // Każda trójka cieszy Sówkę (podskok albo więcej).
  expect(["hop", "wings", "double", "salto", "fly", "lean", "thumbs"]).toContain((await owl(page)).last.reaction);

  // „Mapa” wraca do poziomów.
  await page.locator("[data-to-map]").click();
  await expect(page.locator("[data-map-screen]")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sowie Trójki" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("Sowie Trójki: zła zamiana nie zabiera ruchu, dwa stuknięcia zamieniają, pięć w rzędzie — Tęczowy Liść i salto Sówki", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openGame(page, testInfo);
  await startLevel(page, 1, RAINBOW);
  const moves = (await state(page)).moves;

  await swipeCells(page, 0, 1);
  await expect.poll(async () => (await state(page)).stats.invalid).toBe(1);
  await quiet(page);
  expect((await state(page)).moves).toBe(moves);
  expect((await owl(page)).last.reaction).toBe("tilt");
  await expect.poll(async () => (await owl(page)).current, { timeout: CALM }).toBeNull();

  await tapCell(page, 50);
  await tapCell(page, 58);
  await expect.poll(async () => (await state(page)).moves).toBe(moves - 1);
  await quiet(page);
  const after = await state(page);
  expect(after.stats.created.teczowy).toBeGreaterThanOrEqual(1);
  const reaction = (await owl(page)).last;
  expect(reaction.level).toBeGreaterThanOrEqual(4);
  expect(["salto", "fly"]).toContain(reaction.reaction);
  expect(after.joy).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test("Sowie Trójki: Sowia pomoc przy pełnej Radości zrzuca Pióra, a ruch nie przepada", async ({ page }, testInfo) => {
  const errors = watchErrors(page);
  await openGame(page, testInfo);
  await startLevel(page, 3);
  await expect(page.locator("[data-help]")).toBeDisabled();
  await page.evaluate(() => window.SowieTrojki.setJoy(100));
  await expect(page.locator("[data-help]")).toBeEnabled();
  await expect(page.locator("[data-trojki]")).toHaveClass(/is-help-ready/);
  const before = await state(page);
  await page.locator("[data-help]").click();
  await expect.poll(async () => (await state(page)).stats.helps).toBe(1);
  await quiet(page);
  const after = await state(page);
  expect(after.moves).toBe(before.moves);
  expect(after.joy).toBeLessThan(100);
  expect(after.stats.fired).toBeGreaterThanOrEqual(3);
  expect((await owl(page)).last.reaction).toMatch(/fly|wings/);
  await expect(page.locator("[data-help]")).toBeDisabled();
  expect(errors).toEqual([]);
});

test("Sowie Trójki: wygrana — Humbaczy Finał, gwiazdki, „Dalej”; postęp zapisany w chmurze i po ponownym otwarciu", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = await openGame(page, testInfo);
  await startLevel(page, 1, THREE_GOLD);
  await page.evaluate(() => {
    window.SowieTrojki.setGoalDone(0, 25);
    window.SowieTrojki.setMoves(3);
  });
  await swipeCells(page, 58, 59);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText(/Brawo!|Trzy gwiazdki!/, { timeout: 20_000 });
  const result = await state(page);
  expect(result.phase).toBe("won");
  expect(result.stars).toBeGreaterThanOrEqual(1);
  // Finał: pozostałe ruchy zamieniły się w Pióra (ruchów już nie ma).
  expect(result.moves).toBe(0);
  expect((await owl(page)).last.reaction).toBe("dance");
  const progress = await page.evaluate(() => window.SowieTrojki.progress());
  expect(progress.levels["1"]).toMatchObject({ wins: 1, tries: 1, stars: result.stars });
  expect(progress.unlocked).toBe(2);

  await dialog.getByRole("button", { name: "Dalej" }).click();
  await expect(page.getByRole("dialog")).toContainText("Poziom 2");
  // Zapis w chmurze (od M5): stan gry w dokumencie `trojki`, podsumowanie w profilu (karta w menu i „Rekordy”).
  await page.evaluate(() => window.SowieCloud.flush());
  const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/trojki");
  const saved = JSON.parse(doc.state);
  expect(saved.levels["1"].stars).toBe(result.stars);
  expect(saved.unlocked).toBe(2);
  expect(doc.saveVersion).toBe(1);
  const profile = await readDoc(project, "sowiegry/profil");
  expect(profile.records.trojki).toMatchObject({ level: 1, stars: result.stars });
  expect(errors).toEqual([]);
  // Ponowne otwarcie: poziom 2 otwarty, przy poziomie 1 zdobyte gwiazdki. Nowa karta tego samego telefonu zamiast
  // przeładowania — WebKit zgłasza przerwane przeładowaniem długie zapytania kanału Firestore jako błędy strony
  // („…due to access control checks”), jak w tory.spec.js i rekordy.spec.js (przebiegi 264–265 z 2026-11-23).
  const again = await page.context().newPage();
  await page.close();
  const errorsAgain = watchErrors(again);
  await again.goto(cloudUrl("/SowieTrojki/", project), { waitUntil: "load" });
  await waitForCloud(again);
  await again.waitForFunction(() => window.SowieTrojki?.ready?.(), null, { timeout: 20_000 });
  await expect(again.locator(".trojki-level:disabled")).toHaveCount(88);
  await expect(again.locator('[data-level="1"]')).toHaveClass(/is-done/);
  expect((await again.evaluate(() => window.SowieTrojki.progress())).levels["1"].stars).toBe(result.stars);
  expect(errorsAgain).toEqual([]);
});

test("Sowie Trójki w Sowiej Akademii i Galerii: wejście kończy „Pierwsze kroki”, wygrana trafia do metryk (emulator)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  // Profil zapisany wcześniej (emulator): wizyty w sześciu pozostałych grach (od F9 także w Sowiej Farmie) — do
  // „Pierwszych kroków” i zdjęcia 26 brakuje tylko Sowich Trójek.
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry/profil", {
    schemaVersion: 1,
    academy: {
      version: 2,
      xp: 0,
      feathers: 0,
      metrics: {
        runnerVisits: 1,
        jumperVisits: 1,
        sowa3Visits: 1,
        ogrodyVisits: 1,
        szklarniaVisits: 1,
        farmaVisits: 1,
        pupilVisits: 1,
      },
      achievements: {},
      daily: null,
      weekly: null,
      awards: {},
    },
  });
  await page.goto(cloudUrl("/SowieTrojki/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowieTrojki?.ready?.(), null, { timeout: 20_000 });
  // Akademia działa na stronie gry (<body data-sowie-game="trojki">), komunikaty pokazuje gra.
  await expect(page.locator(".sowie-toast-chip", { hasText: "Osiągnięcie: Pierwsze kroki" })).toBeVisible({
    timeout: 10_000,
  });
  await expect(page.locator(".sowie-toast-chip", { hasText: "Nowa fotografia w Galerii Sów!" })).toBeVisible();

  // Wygrana poziomu 1 → metryki Trójek; komunikaty są nad oknem wyniku (arkusz od dołu).
  await startLevel(page, 1, THREE_GOLD);
  await page.evaluate(() => {
    window.SowieTrojki.setGoalDone(0, 25);
    window.SowieTrojki.setMoves(3);
  });
  await swipeCells(page, 58, 59);
  await expect(page.getByRole("dialog")).toContainText(/Brawo!|Trzy gwiazdki!/, { timeout: 20_000 });
  const toastLayer = await page.evaluate(() => {
    const style = getComputedStyle(document.querySelector(".trojki .sowie-toasts"));
    const backdrop = getComputedStyle(document.querySelector(".sowie-ui-backdrop"));
    return { position: style.position, toasts: Number(style.zIndex), backdrop: Number(backdrop.zIndex) };
  });
  expect(toastLayer.position).toBe("fixed");
  expect(toastLayer.toasts).toBeGreaterThan(toastLayer.backdrop);
  const { stars } = await state(page);

  await page.evaluate(() => window.SowieCloud.flush());
  const profile = await readDoc(project, "sowiegry/profil");
  expect(profile.academy.metrics).toMatchObject({
    trojkiVisits: 1,
    trojkiWins: 1,
    trojkiLevels: 1,
    trojkiStars: stars,
  });
  expect(profile.academy.achievements["pierwsze-kroki"]).toBeTruthy();
  expect(profile.gallery.unlocked).toContain("owl-26");
  expect(errors).toEqual([]);
});

test("Sowie Trójki: przy ¾ celu Sówka daje 3 ruchy, potem przegrana i „Spróbuj jeszcze raz” od razu", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openGame(page, testInfo);
  await startLevel(page, 1, THREE_GOLD);
  const moves = (await state(page)).moves;
  await page.evaluate(() => {
    window.SowieTrojki.setGoalDone(0, 19);
    window.SowieTrojki.setMoves(1);
  });
  await swipeCells(page, 58, 59);
  await expect.poll(async () => (await state(page)).giftUsed).toBe(true);
  await quiet(page);
  expect(await state(page)).toMatchObject({ phase: "play", moves: 3 });
  await expect(page.locator("[data-moves]")).toHaveText("3");
  expect((await owl(page)).last.reaction).toBe("gift");

  await page.evaluate((rows) => {
    window.SowieTrojki.setLayout(rows);
    window.SowieTrojki.setMoves(1);
  }, THREE_GOLD);
  await swipeCells(page, 58, 59);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Ojej, zabrakło ruchów", { timeout: 20_000 });
  await expect(dialog).toContainText("Brakowało");
  expect((await state(page)).phase).toBe("lost");
  expect((await owl(page)).last.reaction).toBe("sad");

  await dialog.getByRole("button", { name: "Spróbuj jeszcze raz" }).click();
  await expect.poll(async () => (await state(page)).phase).toBe("play");
  expect(await state(page)).toMatchObject({ moves, giftUsed: false });
  const progress = await page.evaluate(() => window.SowieTrojki.progress());
  expect(progress.levels["1"]).toMatchObject({ wins: 0, tries: 1 });
  expect(errors).toEqual([]);
});

test("Sowie Trójki: Tryb Przytulny włączony w pauzie działa od razu — zamiast przegranej 5 ruchów", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openGame(page, testInfo);
  await startLevel(page, 1, THREE_GOLD);
  const size = await page.evaluate(() => window.SowieTrojki.cellSize());
  await page.locator(".trojki-pause").click();
  const pause = page.locator(".sowie-ui-pause");
  await pause.getByRole("button", { name: "Ustawienia" }).click();
  const cozy = pause.locator('[data-setting="cozy"]');
  await cozy.click();
  await expect(cozy).toHaveAttribute("aria-pressed", "true");
  await pause.getByRole("button", { name: "Gotowe" }).click();
  await pause.getByRole("button", { name: "Wznów" }).click();
  await expect(pause).toBeHidden();
  // Plansza od razu po „Wznów” ma rozmiar sprzed pauzy (stuknięcia poniżej trafiają we właściwe pola).
  expect(await page.evaluate(() => window.SowieTrojki.cellSize())).toBe(size);

  await page.evaluate(() => {
    window.SowieTrojki.setGoalDone(0, 0);
    window.SowieTrojki.setMoves(1);
  });
  await tapCell(page, 58);
  await tapCell(page, 59);
  await expect.poll(async () => (await state(page)).moves, { timeout: 10_000 }).toBe(5);
  await quiet(page);
  expect((await state(page)).phase).toBe("play");
  expect((await owl(page)).last.reaction).toBe("gift");
  expect(errors).toEqual([]);
});

test("Sowie Trójki: menu pauzy zakrywa cały ekran, a plansza zostaje tej samej wielkości", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openGame(page, testInfo);
  await startLevel(page, 1);
  const board = page.locator("[data-board]");
  const before = { box: await board.boundingBox(), cell: await page.evaluate(() => window.SowieTrojki.cellSize()) };
  await page.locator(".trojki-pause").click();
  const pause = page.locator(".sowie-ui-pause");
  const viewport = page.viewportSize();
  // Menu pauzy, potem ustawienia (najwyższa karta): warstwa na całym ekranie, przyciski w oknie, plansza bez zmian.
  for (const button of ["Wznów", "Gotowe"]) {
    if (button === "Gotowe") await pause.getByRole("button", { name: "Ustawienia" }).click();
    await expect(pause.getByRole("button", { name: button })).toBeVisible();
    await page.waitForTimeout(200);
    expect(await pause.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
    const card = await pause.locator(".sowie-ui-pause-card").boundingBox();
    expect(card.y).toBeGreaterThanOrEqual(0);
    expect(card.y + card.height).toBeLessThanOrEqual(viewport.height);
    expect(await board.boundingBox()).toEqual(before.box);
    expect(await page.evaluate(() => window.SowieTrojki.cellSize())).toBe(before.cell);
  }
  await pause.getByRole("button", { name: "Gotowe" }).click();
  // Stuknięcie w „Mapa” u góry trafia w warstwę pauzy, nie w grę pod spodem.
  const map = await page.locator("[data-to-map]").boundingBox();
  await page.mouse.click(map.x + map.width / 2, map.y + map.height / 2);
  expect(await page.evaluate(() => window.SowieTrojki.screen())).toBe("game");
  await pause.getByRole("button", { name: "Wznów" }).click();
  await expect(pause).toBeHidden();
  expect(await board.boundingBox()).toEqual(before.box);
  expect(errors).toEqual([]);
});

// Liczniki od otwarcia strony: rysunki SVG zamienione na obrazki (praca przy budowie atlasu) i nowe płótna.
async function countDrawings(page) {
  await page.addInitScript(() => {
    window.__counts = { svg: 0, canvas: 0 };
    const decode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = function () {
      window.__counts.svg += 1;
      return decode.call(this);
    };
    const create = Document.prototype.createElement;
    Document.prototype.createElement = function (name, ...rest) {
      if (String(name).toLowerCase() === "canvas") window.__counts.canvas += 1;
      return create.call(this, name, ...rest);
    };
  });
  return () => page.evaluate(() => ({ ...window.__counts }));
}
const atlasReady = (page) => page.waitForFunction(() => window.SowieTrojki.atlasReady(), null, { timeout: 20_000 });

test("Sowie Trójki: atlas powstaje raz, na mapie — „Graj” go nie przebudowuje, a mapa zostaje na swoim miejscu (Analiza 22)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const counts = await countDrawings(page);
  await openGame(page, testInfo);
  await atlasReady(page);
  const { svg } = await counts();
  expect(svg).toBeGreaterThan(20);
  // Pomiar planszy na mapie (inny rozmiar okna) nie pokazuje ekranu gry i nie rusza przewinięcia mapy.
  const map = page.locator("[data-map-screen]");
  const scroll = await map.evaluate((node) => {
    node.scrollTop = 300;
    return node.scrollTop;
  });
  const viewport = page.viewportSize();
  await page.setViewportSize({ width: viewport.width, height: viewport.height - 12 });
  await page.waitForTimeout(300);
  await expect(map).toBeVisible();
  await expect(page.locator("[data-game]")).toBeHidden();
  expect(await map.evaluate((node) => node.scrollTop)).toBe(scroll);
  await page.setViewportSize(viewport);
  // Obie wielkości plansz (8 × 8 i 9 × 8) i powrót na mapę: ani jednego nowego rysunku.
  for (const level of [1, 90]) {
    await page.evaluate((id) => window.SowieTrojki.start(id), level);
    await page.waitForTimeout(500);
    await page.evaluate(() => window.SowieTrojki.map());
  }
  expect((await counts()).svg).toBe(svg);
  expect(errors).toEqual([]);
});

test("Sowie Trójki: „Graj” przed wczytaniem grafik — bez płócien w każdej klatce i od razu ostra Sówka (Analiza 22)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const counts = await countDrawings(page);
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/assets/svg/**", async (route) => {
    await gate;
    await route.continue();
  });
  await openGame(page, testInfo);
  await page.evaluate(() => window.SowieTrojki.start(1));
  await page.waitForTimeout(300);
  const before = await counts();
  await page.waitForTimeout(1000);
  // Grafik jeszcze nie ma: same kształty kafelków, każdy narysowany raz (dawniej kilkadziesiąt płócien w klatce).
  expect(await page.evaluate(() => window.SowieTrojki.atlasReady())).toBe(false);
  expect((await counts()).canvas - before.canvas).toBeLessThan(20);
  release();
  await atlasReady(page);
  await page.waitForTimeout(300);
  const { svg } = await counts();
  // Atlas miał od razu właściwą ostrość, więc następna plansza go nie przebudowuje.
  await page.evaluate(() => window.SowieTrojki.start(2));
  await page.waitForTimeout(500);
  expect((await counts()).svg).toBe(svg);
  expect(errors).toEqual([]);
});

test("Sowie Trójki: układ ekranu — pole ≥ 34 px, Sówka i „Sowia pomoc” w oknie, poziomo Sówka z lewej i cele z prawej", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openGame(page, testInfo);
  await startLevel(page, 7);
  expect(await page.evaluate(() => window.SowieTrojki.cellSize())).toBeGreaterThanOrEqual(34);
  const viewport = page.viewportSize();
  const box = async (selector) => page.locator(selector).boundingBox();
  const board = await box("[data-board]");
  const owlBox = await box("[data-owl]");
  const help = await box("[data-help]");
  const bar = await box(".trojki-bar");
  expect(owlBox.height).toBeGreaterThan(60);
  expect(help.y + help.height).toBeLessThanOrEqual(viewport.height + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1)).toBe(true);
  if (viewport.width > viewport.height) {
    expect(owlBox.x + owlBox.width).toBeLessThanOrEqual(board.x + 1);
    expect(bar.x).toBeGreaterThanOrEqual(board.x + board.width - 1);
  } else {
    expect(bar.y + bar.height).toBeLessThanOrEqual(board.y + 1);
    expect(owlBox.y).toBeGreaterThanOrEqual(board.y + board.height - 1);
  }
  expect(errors).toEqual([]);
});

test("Sowie Trójki: licznik ?perf=1 pokazuje klatki i ostrość planszy", async ({ page }, testInfo) => {
  const errors = watchErrors(page);
  await openGame(page, testInfo, "&perf=1");
  await startLevel(page, 2);
  await expect(page.locator(".sowie-perf-meter")).toContainText("ostrość");
  const quality = await page.evaluate(() => window.SowieTrojki.quality());
  expect(quality.canvasWidth).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test("Sowie Trójki (2026-12-01): stary zapis z wygranym poziomem 45 otwiera rozdział 4; Dymek Pracu rozwiewa się trójką obok", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  // Zapis sprzed aktualizacji: 45 poziomów wygranych, `unlocked: 45` (ostatni poziom).
  const levels = Object.fromEntries(
    Array.from({ length: 45 }, (_, at) => [String(at + 1), { stars: 2, best: 9000, wins: 1, tries: 1 }]),
  );
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/trojki", {
    state: JSON.stringify({ version: 1, unlocked: 45, levels, stats: { plays: 45, wins: 45 }, attempt: 45 }),
    saveVersion: 1,
  });
  const errors = watchErrors(page);
  await page.goto(cloudUrl("/SowieTrojki/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowieTrojki?.ready?.(), null, { timeout: 20_000 });
  expect((await page.evaluate(() => window.SowieTrojki.progress())).unlocked).toBe(46);
  await expect(page.locator('[data-level="46"]')).toBeEnabled();
  await expect(page.locator('[data-level="46"]')).toHaveClass(/is-current/);
  await expect(page.locator('[data-level="47"]')).toBeDisabled();
  await expect(page.locator('[data-chapter="las"] h2')).toContainText("4. Sowi Las");
  // Tryb bez końca otwarty (poziom 15 wygrany).
  await expect(page.locator("[data-endless-start]")).toBeEnabled();

  // Poziom 46: karta „Nowość” — Dymek Pracu, cel „Rozwiej 10 dymków Pracu”.
  await page.locator('[data-level="46"]').click();
  const card = page.getByRole("dialog");
  await expect(card).toContainText("Rozwiej 10 dymków Pracu");
  await card.getByRole("button", { name: "Graj" }).click();
  const intro = page.getByRole("dialog");
  await expect(intro).toContainText("Dymek Pracu");
  await intro.getByRole("button", { name: "Rozumiem" }).click();
  await expect(page.locator("[data-level-title]")).toHaveText("Poziom 46");
  await page.waitForFunction(() => window.SowieTrojki.atlasReady(), null, { timeout: 20_000 });
  // Rząd 1: Liście 8–9, w polu 11 Złoty liść pod dymkiem; zamiana 10 ↔ 18 układa trzy Liście obok dymku.
  const rest = ["34563456", "56345634", "34563456", "56345634", "34563456", "56345634"];
  await page.evaluate((rows) => window.SowieTrojki.setLayout(rows), ["34563456", "113B5634", "56145634", ...rest]);
  await expect.poll(async () => (await owl(page)).current, { timeout: CALM }).toBeNull();
  await swipeCells(page, 10, 18);
  await expect.poll(async () => (await state(page)).goals[0].done).toBeGreaterThanOrEqual(1);
  await quiet(page);
  await expect(page.locator('[data-goal="0"]')).toHaveAttribute("aria-label", /Rozwiej 10 dymków Pracu: zostało \d/);
  expect(errors).toEqual([]);
});

test("Sowie Trójki — tryb bez końca: etap za etapem, koniec ruchów → zapas i zakup ruchów za Wypluffki, rekord w zapisie (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/trojki", {
    state: JSON.stringify({ version: 1, unlocked: 16, levels: { 15: { stars: 1, best: 9000, wins: 1, tries: 1 } } }),
    saveVersion: 1,
  });
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 300,
    doladowano: 300,
    wydano: 0,
    kupione: {},
    zapasy: { "trojki:ruchy": 5 },
  });
  const errors = watchErrors(page);
  await page.goto(cloudUrl("/SowieTrojki/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowieTrojki?.ready?.(), null, { timeout: 20_000 });
  await page.locator("[data-endless-start]").click();
  await expect(page.locator("[data-level-title]")).toHaveText("Bez końca · etap 1");
  await page.waitForFunction(() => window.SowieTrojki.atlasReady(), null, { timeout: 20_000 });
  expect(await page.evaluate(() => window.SowieTrojki.mode())).toBe("endless");
  // Bez gwiazdek: pasek gwiazdek schowany.
  await expect(page.locator(".trojki-starbar")).toBeHidden();
  const endless = () => page.evaluate(() => window.SowieTrojki.endless());
  expect((await endless()).moves).toBe(20);
  await expect.poll(async () => (await owl(page)).current, { timeout: CALM }).toBeNull();

  const playHint = async () => {
    const hint = await page.evaluate(() => window.SowieTrojki.hint());
    if (hint.type === "tap") await tapCell(page, hint.a);
    else await swipeCells(page, hint.a, hint.b);
  };
  // Etap 1: cel prawie zrobiony → ruch kończy etap → „Etap 1 ✓”, nowa plansza, ruchy przechodzą + dodatkowe.
  const first = await endless();
  await page.evaluate((count) => window.SowieTrojki.setGoalDone(0, count), first.goals[0].count);
  await playHint();
  await expect.poll(async () => (await endless()).stage, { timeout: 20_000 }).toBe(2);
  await expect(page.locator("[data-level-title]")).toHaveText("Bez końca · etap 2");
  // Etap 2 wprowadza karteczki Pracu — karta „Nowość” dla gracza, który jej jeszcze nie widział.
  const intro = page.getByRole("dialog");
  await expect(intro).toContainText("Karteczka Pracu");
  await intro.getByRole("button", { name: "Rozumiem" }).click();
  const second = await endless();
  expect(second.phase).toBe("play");
  expect(second.stagesDone).toBe(1);
  expect(second.moves).toBeGreaterThan(first.moves - 1);
  expect(second.board).not.toEqual(first.board);
  // Rekord zapisany już po etapie (zamknięta aplikacja nie zabiera wyniku).
  expect((await page.evaluate(() => window.SowieTrojki.progress())).endless.bestStage).toBe(2);

  // Koniec ruchów: cel nie do zrobienia jednym ruchem, 1 ruch (prezent Sówki niemożliwy — mniej niż ¾ celu).
  const runOut = async () => {
    await quiet(page);
    await page.evaluate(() => {
      window.SowieTrojki.setGoalCount(0, 999);
      window.SowieTrojki.setGoalDone(0, 0);
      window.SowieTrojki.setMoves(1);
    });
    await playHint();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Ojej, koniec ruchów", { timeout: 20_000 });
    return dialog;
  };
  let dialog = await runOut();
  await expect(dialog.locator(".trojki-out-stock")).toContainText("Zapas ruchów: 5");
  await dialog.getByRole("button", { name: "Weź 5 ruchów z zapasu" }).click();
  await expect.poll(async () => (await endless()).moves).toBe(5);
  expect((await endless()).phase).toBe("play");
  await expect
    .poll(async () => (await readDoc(project, "sowiegry_wypluffki/portfel")).zapasy)
    .toEqual({ "trojki:ruchy": 0 });

  // Zapas pusty → „Kup 5 ruchów · 99 Wypluffków” (zakup i od razu w grze).
  dialog = await runOut();
  await expect(dialog.locator(".trojki-out-stock")).toContainText("Zapas ruchów: 0");
  await dialog.getByRole("button", { name: /Kup 5 ruchów · 99 Wypluffków/ }).click();
  await expect.poll(async () => (await endless()).moves).toBe(5);
  await expect
    .poll(async () => readDoc(project, "sowiegry_wypluffki/portfel"))
    .toMatchObject({ saldo: 201, wydano: 99, zapasy: { "trojki:ruchy": 0 } });

  // Koniec wędrówki: „Nowy rekord!”, zapis w chmurze (rekord, etap, ruchy z zapasu).
  dialog = await runOut();
  await dialog.getByRole("button", { name: "Zakończ wędrówkę" }).click();
  const summary = page.getByRole("dialog");
  await expect(summary).toContainText("Nowy rekord!");
  await page.evaluate(() => window.SowieCloud.flush());
  const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/trojki");
  const saved = JSON.parse(doc.state);
  expect(saved.endless).toMatchObject({ bestStage: 2, runs: 1, stages: 1, bought: 10 });
  expect(saved.endless.best).toBeGreaterThan(0);
  expect(saved.levels["15"].wins).toBe(1);
  expect(doc.summary.endlessBest).toBe(saved.endless.best);
  await summary.getByRole("button", { name: "Mapa" }).click();
  await expect(page.locator("[data-endless-record]")).toContainText("etap 2");
  expect(errors).toEqual([]);
});
