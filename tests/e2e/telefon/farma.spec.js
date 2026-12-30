// Sowia Farma (Analiza 8, etap F2 — podgląd bez zapisu) na telefonach: start (Poranek z listem wujka, HUD, pasek,
// kafelek ≥ 40 px, nic nie wychodzi poza ekran), stuknięcie i przeciąganie palcem po grządkach (przekop, siew,
// podlewanie), sen („Kończysz dzień?” → noc → Poranek, wzrost, deszcz podlewa pole), zbiór i miasteczko (targ, Kozi
// Sklepik, Warsztat — konewka gotowa rano), gołąb i dziki („Hu-hu!”), wnętrze domu (doniczka stoi dnem na parapecie
// — uwaga D1a, podlanie, skrzynia, gałąź do spania z Gniazdka, wyjście) i szklarni (w ruinie opis; po naprawie siew
// przeciągnięciem po stołach), klawiatura, licznik ?perf=1, grafiki F3 (pole, ogród, rozbudowa domu, szklarni i płotu)
// i lądowanie tylko na wolnych kafelkach. Testy nie czekają na klatki — używają haków `window.SowiaFarma` (settle,
// focus, setTile…). Bramka zapisu: po nocy w bazie (emulator) nie ma dokumentu `farma`.
const { test, expect, waitForCloud, watchErrors, swipe } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 60_000 });

// Otwiera Sowią Farmę na emulatorze z ziarnem testu i czeka, aż gra i atlas będą gotowe.
async function openFarm(page, testInfo, extra = "") {
  const project = uniqueProject(testInfo);
  await page.goto(cloudUrl("/SowiaFarma/", project, `&ziarno=f-e2e01${extra}`), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
  return project;
}

// Zamyka okno poranka przyciskiem „Do pracy!”.
async function closeMorning(page) {
  await expect(page.getByRole("heading", { name: /^Poranek · Dzień \d+/ })).toBeVisible();
  await page.getByRole("button", { name: "Do pracy!" }).click();
  await expect(page.locator(".farma-sheet")).toHaveCount(0);
}

// Kod uruchomiony w stronie gry (haki `window.SowiaFarma`).
const farm = (page, fn, arg) => page.evaluate(fn, arg);
// Kafelek `index` obszaru `areaId` (hak testowy gry).
const tileOf = (page, areaId, index) => farm(page, ([a, i]) => window.SowiaFarma.tile(a, i), [areaId, index]);

// Środek kafelka świata (x, y) w oknie — po ustawieniu kamery na Sówce obok (hak `focus`).
async function tilePoint(page, x, y) {
  const box = await page.locator("[data-world]").boundingBox();
  const point = await farm(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  return { x: box.x + point.x, y: box.y + point.y };
}

// Stuknięcie kafelka świata (x, y) i koniec ruchu Sówki (`settle`).
async function clickTile(page, x, y) {
  const point = await tilePoint(page, x, y);
  await page.mouse.click(point.x, point.y);
  await farm(page, () => window.SowiaFarma.settle());
}

// Ulica Sowiogrodu (F5): stuknięcie fasady sklepu (Sówka podlatuje przed drzwi) albo obiektu (tablica, stragan,
// humbak, drogowskaz) — najpierw kamera i Sówka obok, jak przy chodzeniu po ulicy.
async function tapShop(page, shopId) {
  const door = await farm(
    page,
    (id) => window.SowiaFarma.scene().buildings.find((item) => item.shop === id).door,
    shopId,
  );
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y + 1), door);
  await clickTile(page, door[0], door[1] - 1);
}

// Stuknięcie obiektu sceny rodzaju `kind` (kamera najpierw obok).
async function tapObject(page, kind) {
  const object = await farm(page, (name) => window.SowiaFarma.scene().objects.find((item) => item.kind === name), kind);
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.max(1, object.x), 6]);
  await clickTile(page, object.x, object.y);
}

// Przeciągnięcie palcem po kafelkach od (x0, y) do (x1, y) — zdarzenia wskaźnika jak prawdziwy palec.
async function dragRow(page, x0, x1, y) {
  await swipe(page, await tilePoint(page, x0, y), await tilePoint(page, x1, y), 16);
  await farm(page, () => window.SowiaFarma.settle());
}

test("Sowia Farma: start — Poranek z listem wujka, HUD i pasek w oknie, kafelek ≥ 40 px, noc zapisana w bazie", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = await openFarm(page, testInfo);
  await expect(page.locator(".farma-letter h3")).toHaveText("Kochana Sówko!");
  await closeMorning(page);
  // Od F9b (reguły z „farma” opublikowane 2026-12-02) farma zapisuje się w bazie — bez notki „Podgląd”.
  expect(await farm(page, () => window.SowiaFarma.preview())).toBe(false);
  await expect(page.locator("[data-preview]")).toBeHidden();
  await expect(page.locator("[data-day]")).toContainText("Dzień 1");
  await expect(page.locator("[data-money]")).toHaveText("50");
  // Pasek: konewka, motyka, sierp, 2 miejsca na nasiona i plecak — każde ≥ 44 px, w oknie, bez nachodzenia.
  const buttons = page.locator("[data-bar] button");
  await expect(buttons).toHaveCount(6);
  const viewport = page.viewportSize();
  const boxes = [];
  for (const locator of [
    ...(await buttons.all()),
    page.locator("[data-weather]"),
    page.locator("[data-money]").locator(".."),
    page.locator("[data-map]"),
    page.locator("[data-pause]"),
    page.locator("[data-menu-link]"),
  ]) {
    const box = await locator.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 0.5);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height + 0.5);
    for (const other of boxes) {
      const overlap =
        box.x < other.x + other.width - 0.5 &&
        other.x < box.x + box.width - 0.5 &&
        box.y < other.y + other.height - 0.5 &&
        other.y < box.y + box.height - 0.5;
      expect(overlap, "przyciski nachodzą na siebie").toBe(false);
    }
    boxes.push(box);
  }
  expect(await farm(page, () => window.SowiaFarma.tileSize())).toBeGreaterThanOrEqual(40);
  const stage = await page.locator("[data-world]").boundingBox();
  expect(stage.height).toBeGreaterThan(200);
  // Sówka startuje między domem a polem; pole i drzwi domu są na ekranie.
  const owl = await farm(page, () => window.SowiaFarma.owl());
  expect([owl.tx, owl.ty]).toEqual([5, 15]);
  for (const [x, y] of [
    [6, 13],
    [3, 16],
  ]) {
    const point = await tilePoint(page, x, y);
    expect(point.y).toBeGreaterThan(stage.y);
    expect(point.y).toBeLessThan(stage.y + stage.height);
  }
  // Po nocy stan farmy jest w dokumencie gry `farma` (zapis od razu po śnie).
  await farm(page, () => window.SowiaFarma.sleep());
  await closeMorning(page);
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).day : null;
    })
    .toBe(2);
  expect(errors).toEqual([]);
});

test("Sowia Farma w SowieGry (F9b): zapis w bazie, ta sama farma po ponownym otwarciu, profil i Akademia", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = await openFarm(page, testInfo, "&poranek=0");
  expect(await farm(page, () => window.SowiaFarma.registered())).toBe(true);
  expect(await farm(page, () => window.SowiaFarma.saving())).toBe(true);
  await farm(page, () => window.SowiaFarma.sleep());
  await closeMorning(page);
  // Przekop jednej grządki — zmiana w trakcie dnia; zapis od razu (jak przy wyjściu z aplikacji).
  await clickTile(page, 6, 13);
  await farm(page, () => window.SowiaFarma.settle());
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).day : null;
    })
    .toBe(2);
  const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
  expect(doc.saveVersion).toBe(1);
  expect(doc.summary.day).toBe(2);
  const saved = JSON.parse(doc.state);
  const profile = await readDoc(project, "sowiegry/profil");
  expect(profile.records.farma).toMatchObject({ day: 2, money: saved.money });
  expect(profile.academy.metrics.farmaVisits).toBeGreaterThanOrEqual(1);
  expect(profile.academy.metrics.farmaDays).toBe(2);
  // Ponowne otwarcie (nowa karta, jak powrót do aplikacji): ta sama farma — dzień 2, przekopana grządka, bez Poranka.
  const again = await page.context().newPage();
  const errorsAgain = watchErrors(again);
  await page.close();
  await again.goto(cloudUrl("/SowiaFarma/", project), { waitUntil: "load" });
  await waitForCloud(again);
  await again.waitForFunction(() => window.SowiaFarma?.ready?.(), null, { timeout: 20_000 });
  await expect(again.locator("[data-day]")).toContainText("Dzień 2");
  expect(await again.evaluate(() => window.SowiaFarma.state().seed)).toBe(saved.seed);
  expect(await again.evaluate(() => window.SowiaFarma.state().areas.pole.tiles[12].t)).toBe(
    saved.areas.pole.tiles[12].t,
  );
  await expect(again.getByRole("heading", { name: /^Poranek/ })).toHaveCount(0);
  expect(errors).toEqual([]);
  expect(errorsAgain).toEqual([]);
});

test("Sowia Farma (W8): rzeczy z Sowiego Butiku czekające w zapasach trafiają do farmy przy wejściu", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 100,
    doladowano: 500,
    wydano: 400,
    kupione: {},
    zapasy: { "farma:nasiona-kalafior": 10, "farma:konewka-humbak": 50, "farma:nawoz-wypluffkowy": 10 },
  });
  await page.goto(cloudUrl("/SowiaFarma/", project, "&ziarno=f-e2e01&poranek=0"), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
  // Komunikaty „Z Sowiego Butiku: …” pokazują się po kolei (narzędzie, nasiona, nawóz) — ostatni zostaje na ekranie.
  await expect(page.getByText("Z Sowiego Butiku: 10 × Wypluffkowy nawóz jakości — w plecaku.")).toBeVisible({
    timeout: 15_000,
  });
  await expect.poll(() => page.evaluate(() => window.SowiaFarma.state().bag["nasiona:kalafior"] || 0)).toBe(10);
  const state = await page.evaluate(() => window.SowiaFarma.state());
  expect(state.premium.tools["konewka-humbak"]).toBe(50);
  expect(state.bag["nawoz:wypluffkowy"]).toBe(10);
  // Zapas zdjęty z portfela (transakcja), saldo bez zmian; farma od razu zapisana z nowymi rzeczami.
  const wallet = await readDoc(project, "sowiegry_wypluffki/portfel");
  expect(wallet.saldo).toBe(100);
  expect(wallet.zapasy).toMatchObject({
    "farma:nasiona-kalafior": 0,
    "farma:konewka-humbak": 0,
    "farma:nawoz-wypluffkowy": 0,
  });
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).bag["nasiona:kalafior"] || 0 : 0;
    })
    .toBe(10);
  // Drugi odbiór niczego nie dubluje.
  await page.evaluate(() => window.SowiaFarma.claimStocks());
  expect(await page.evaluate(() => window.SowiaFarma.state().bag["nasiona:kalafior"])).toBe(10);
  expect(errors).toEqual([]);
});

test("Sowia Farma: dwa telefony — nowsza farma z innego pyta „Wczytać?” z numerem dnia, starsza nie pyta", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  // Starszy zapis (ten sam dzień, zapisany wcześniej niż ta farma) — bez pytania.
  await farm(page, () => {
    window.SowiaFarma.saveNow();
    const older = { ...window.SowiaFarma.state(), savedAt: 1 };
    window.SowiaFarma.merge({ state: JSON.stringify(older) });
  });
  await expect(page.locator("[data-farma-merge]")).toHaveCount(0);
  // Dalszy dzień na drugim telefonie — pytanie z numerem dnia; „Wczytaj” przenosi tamtą farmę.
  await farm(page, () => {
    const newer = { ...window.SowiaFarma.state(), day: 5, money: 777, savedAt: Date.now() };
    window.SowiaFarma.merge({ state: JSON.stringify(newer) });
  });
  const question = page.locator("[data-farma-merge]");
  await expect(question).toContainText("Na drugim telefonie farma jest dalej: Dzień 5");
  await question.getByRole("button", { name: "Wczytaj" }).click();
  await expect(question).toHaveCount(0);
  await expect(page.locator("[data-day]")).toContainText("Dzień 5");
  await expect(page.locator("[data-money]")).toHaveText("777");
  // „Zostaw tę” zostawia farmę z tego telefonu.
  await farm(page, () => {
    const newer = { ...window.SowiaFarma.state(), day: 9, savedAt: Date.now() };
    window.SowiaFarma.merge({ state: JSON.stringify(newer) });
  });
  await page.locator("[data-farma-merge]").getByRole("button", { name: "Zostaw tę" }).click();
  await expect(page.locator("[data-day]")).toContainText("Dzień 5");
  expect(errors).toEqual([]);
});

test("Sowia Farma: stuknięcie przekopuje, przeciągnięcie palcem po 4 grządkach przekopuje, sieje i podlewa każdą", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  // Dolny rząd pola 4 × 4: kafelki (6–9, 13) = indeksy 12–15.
  for (let index = 12; index < 16; index += 1)
    await farm(page, (at) => window.SowiaFarma.setTile("pole", at, { t: "trawa" }), index);
  await farm(page, () => window.SowiaFarma.focus(7, 14));
  await clickTile(page, 6, 13);
  expect((await tileOf(page, "pole", 12)).t).toBe("grzadka");
  await expect(page.locator("[data-hint]")).toContainText("posiać");
  await dragRow(page, 6, 9, 13);
  for (let index = 12; index < 16; index += 1) {
    const tile = await tileOf(page, "pole", index);
    // Pierwsza grządka była przekopana — przeciągnięcie robi to samo co na niej (siew); trawa obok zostaje.
    if (index === 12) expect(tile.plant).toBe("rzodkiewka");
  }
  await dragRow(page, 7, 9, 13);
  for (let index = 13; index < 16; index += 1) expect((await tileOf(page, "pole", index)).t).toBe("grzadka");
  await dragRow(page, 7, 9, 13);
  for (let index = 13; index < 16; index += 1) expect((await tileOf(page, "pole", index)).plant).toBe("rzodkiewka");
  await dragRow(page, 6, 9, 13);
  for (let index = 12; index < 16; index += 1) expect((await tileOf(page, "pole", index)).wet).toBe(1);
  const state = await farm(page, () => window.SowiaFarma.state());
  // 15 − 4 posiane + 5 w nagrodę za zadanie od Wujka Romana „Podlej 4 grządki” (samouczek F8).
  expect(state.bag["nasiona:rzodkiewka"]).toBe(16);
  expect(state.can).toBe(6);
  await expect(page.locator("[data-bar] [data-water]")).toHaveText("6");
  expect(errors).toEqual([]);
});

test("Sowia Farma: sen w domu — „Kończysz dzień?”, noc, Poranek; podlana roślina rośnie, deszcz podlewa pole", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setTile("pole", 12, { t: "grzadka", plant: "rzodkiewka", age: 0, harvests: 0, sown: 1, wet: 1 });
    F.setTile("pole", 13, { t: "grzadka", plant: "rzodkiewka", age: 0, harvests: 0, sown: 1 });
  });
  await farm(page, () => window.SowiaFarma.focus(3, 20));
  // Drzwi domu → wnętrze (scena na płótnie), stuknięcie łóżka → „Kończysz dzień?”.
  await clickTile(page, 3, 19);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("dom");
  await clickTile(page, 0, 4);
  await expect(page.getByRole("heading", { name: "Kończysz dzień?" })).toBeVisible();
  await expect(page.locator(".farma-sleep")).toContainText("Niepodlane: 2 rośliny");
  await page.locator(".farma-sheet").getByRole("button", { name: "Śpij", exact: true }).click();
  await expect(page.locator("[data-night]")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Poranek · Dzień 2 · Wiosna" })).toBeVisible({ timeout: 10_000 });
  await expect(page.locator(".farma-morning")).toContainText("Urosła 1 roślina.");
  // Rano Sówka jest już na farmie, przed domem.
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");
  expect((await tileOf(page, "pole", 12)).age).toBe(1);
  expect((await tileOf(page, "pole", 13)).age).toBe(0);
  expect((await tileOf(page, "pole", 13)).plant).toBe("rzodkiewka");
  await page.getByRole("button", { name: "Do pracy!" }).click();
  // Dzień 3 zawsze deszczowy (samouczek): rano całe pole mokre.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(page.locator(".farma-morning")).toContainText("Dziś: deszcz");
  expect((await tileOf(page, "pole", 13)).wet).toBe(1);
  await page.getByRole("button", { name: "Do pracy!" }).click();
  await expect(page.locator("[data-weather-icon]")).toHaveAttribute("data-pogoda", "deszcz");
  await expect(page.locator("[data-weather-icon] img")).toBeVisible();
  expect(errors).toEqual([]);
});

test("Sowia Farma: zbiór do plecaka; Sowiogród — targ, Kozi Sklepik i Warsztat (lepsza konewka rano)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setTile("pole", 12, { t: "grzadka", plant: "marchew", age: 4, harvests: 0, sown: 1 });
    F.focus(6, 14);
  });
  await clickTile(page, 6, 13);
  const harvested = await farm(page, () => window.SowiaFarma.state().bag);
  expect(Object.keys(harvested).some((key) => key.startsWith("plon:marchew"))).toBe(true);
  expect((await tileOf(page, "pole", 12)).plant).toBeUndefined();
  await farm(page, () => {
    window.SowiaFarma.give("plon:ziemniak", 12);
    window.SowiaFarma.setMoney(1000);
  });
  // Drogowskaz na dole farmy → ulica Sowiogrodu (scena na płótnie).
  await farm(page, () => window.SowiaFarma.focus(10, 23));
  await clickTile(page, 10, 24);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("miasto");
  // Warsztat: miedziana konewka za Dziupaki i 10 dowolnych warzyw — gotowa następnego ranka.
  await tapShop(page, "warsztat");
  await page.locator('[data-buy="ulepszenie:konewka"]').click();
  await expect(page.locator('[data-buy="ulepszenie:konewka"]')).toBeDisabled();
  expect(await farm(page, () => window.SowiaFarma.state().pending)).toEqual([{ id: "konewka", level: 1 }]);
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  // Targ w porcie (stragan): „Sprzedaj wszystkie plony”.
  await tapObject(page, "stall");
  const before = await farm(page, () => window.SowiaFarma.state().money);
  await page.getByRole("button", { name: "Sprzedaj wszystkie plony" }).click();
  const after = await farm(page, () => window.SowiaFarma.state());
  expect(after.money).toBeGreaterThan(before);
  expect(Object.keys(after.bag).some((key) => key.startsWith("plon:"))).toBe(false);
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  // Kozi Sklepik: 5 nasion marchwi.
  await tapShop(page, "kozy");
  await page.locator('[data-buy5="nasiona:marchew"]').click();
  expect(await farm(page, () => window.SowiaFarma.state().bag["nasiona:marchew"])).toBe(5);
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  // Kwiaciarnia otwiera się przy Randze 2 — na razie tylko komunikat; tablica pokazuje Rangę Miasteczka.
  await tapShop(page, "kwiaciarnia");
  expect(await farm(page, () => window.SowiaFarma.sheetOpen())).toBe(false);
  await tapObject(page, "board");
  await expect(page.locator(".farma-board")).toContainText("Ranga Miasteczka: 0");
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  // Drogowskaz „Farma” z lewej — z powrotem przed drogowskazem na farmie.
  await tapObject(page, "farmSign");
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");
  expect(await farm(page, () => [window.SowiaFarma.owl().tx, window.SowiaFarma.owl().ty])).toEqual([10, 25]);
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(page.locator(".farma-morning")).toContainText("Gotowe: Miedziana konewka");
  await page.getByRole("button", { name: "Do pracy!" }).click();
  await expect(page.locator('[data-tool="konewka"]')).toHaveAttribute("aria-label", /^Miedziana konewka/);
  expect(await farm(page, () => window.SowiaFarma.state().levels.konewka)).toBe(1);
  expect(errors).toEqual([]);
});

test("Sowia Farma: gołąb na grządce i dziki pod płotem — stuknięcie, „Hu-hu!” i uciekają", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setTile("pole", 13, { t: "grzadka", plant: "rzodkiewka", age: 0, harvests: 0, sown: 1 });
    F.setPests({ pigeons: [{ areaId: "pole", index: 13 }], boars: { count: 2 } });
    F.focus(7, 14);
  });
  await expect(page.locator("[data-hint]")).toContainText("Gołąb");
  await clickTile(page, 7, 13);
  let pests = await farm(page, () => window.SowiaFarma.pests());
  expect(pests.pigeons).toEqual([]);
  expect(pests.shooed.pigeons).toBe(1);
  expect((await tileOf(page, "pole", 13)).plant).toBe("rzodkiewka");
  await expect(page.locator("[data-hint]")).toContainText("Dziki");
  // Dziki drzemią pod płotem (od 2026-12-02 nad ogrodem — największe pole sięga pod płot).
  const boars = await farm(page, () => window.SowiaFarma.scene().boarsAt);
  await farm(page, ([x]) => window.SowiaFarma.focus(x + 1, 6), [boars.x]);
  await clickTile(page, boars.x + 1, boars.y);
  pests = await farm(page, () => window.SowiaFarma.pests());
  expect(pests.boars).toBeNull();
  expect(pests.shooed.boars).toBe(1);
  expect(errors).toEqual([]);
});

test("Sowia Farma: dom — wnętrze: Monstera stoi dnem doniczki na parapecie (D1a), podlanie, skrzynia, gałąź z Gniazdka, wyjście", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  await farm(page, () => window.SowiaFarma.focus(3, 20));
  await clickTile(page, 3, 19);
  const scene = await farm(page, () => window.SowiaFarma.scene());
  expect(scene.kind).toBe("dom");
  // Sówka stoi przy drzwiach wyjściowych, a nie na ścianie.
  expect(
    await farm(page, () => window.SowiaFarma.walkable(window.SowiaFarma.owl().tx, window.SowiaFarma.owl().ty)),
  ).toBe(true);
  const pot = await farm(page, () => window.SowiaFarma.areaTile("dom", 0));
  expect(pot).toEqual({ x: 2, y: 2 });
  expect((await tileOf(page, "dom", 0)).plant).toBe("monstera");
  // D1a: tuż nad linią parapetu (0,8 kafelka) — terakota doniczki, tuż pod nią — drewno deski parapetu.
  const near = (color, target) => color.every((value, at) => Math.abs(value - target[at]) <= 30);
  await expect
    .poll(async () =>
      near(await farm(page, ([x, y]) => window.SowiaFarma.pixel(x, y), [pot.x + 0.5, pot.y + 0.74]), [229, 122, 92]),
    )
    .toBe(true);
  expect(
    near(await farm(page, ([x, y]) => window.SowiaFarma.pixel(x, y), [pot.x + 0.5, pot.y + 0.88]), [217, 168, 108]),
  ).toBe(true);
  // Stuknięcie doniczki: Sówka podlatuje przed parapet (na podłogę) i podlewa — starczy na 3 noce.
  await clickTile(page, pot.x, pot.y);
  expect((await tileOf(page, "dom", 0)).wet).toBe(3);
  expect(await farm(page, () => [window.SowiaFarma.owl().tx, window.SowiaFarma.owl().ty])).toEqual([2, 3]);
  // Skrzynia: arkusz z zawartością i „Odłóż plony do skrzyni”.
  await clickTile(page, 7, 3);
  await expect(page.getByRole("heading", { name: "Skrzynia" })).toBeVisible();
  await page.locator(".farma-sheet").getByRole("button", { name: "Zamknij" }).first().click();
  // Przytulne Gniazdko (od Rangi 1): gałąź do spania zamiast łóżka.
  await farm(page, () => {
    window.SowiaFarma.setHearts(3);
    window.SowiaFarma.setMoney(500);
  });
  await page.locator("[data-map]").click();
  await page.locator('[data-place="miasteczko"]').click();
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("miasto");
  await tapShop(page, "gniazdko");
  // Licznik Przytulności domu (2026-12-20): punkty i poziom; gałąź do spania (3) zamiast łóżka (1) dodaje 2 punkty.
  const cozy = page.locator(".farma-cozy");
  await expect(cozy).toContainText("Przytulność domu:");
  const cozyBefore = Number(await cozy.getAttribute("data-cozy"));
  await page.locator('[data-buy="spanie:galaz"]').click();
  expect(await farm(page, () => window.SowiaFarma.state().decor.spanie)).toBe("spanie:galaz");
  await expect(page.locator(".farma-cozy")).toHaveAttribute("data-cozy", String(cozyBefore + 2));
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  // Mapa → Dom: prosto do wnętrza; miejsce do spania pokazuje wybór (łóżko albo gałąź).
  await page.locator("[data-map]").click();
  await page.locator('[data-place="dom"]').click();
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("dom");
  await clickTile(page, 1, 4);
  await expect(page.getByRole("heading", { name: "Kończysz dzień?" })).toBeVisible();
  await expect(page.locator('[data-decor="spanie:galaz"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator('[data-decor="spanie:lozko"]').click();
  expect(await farm(page, () => window.SowiaFarma.state().decor.spanie)).toBe("spanie:lozko");
  await page.getByRole("button", { name: "Jeszcze nie" }).click();
  // Drzwi na dole — z powrotem na farmę, przed drzwiami domu (telefon poziomo: najpierw Sówka podchodzi bliżej).
  await farm(page, () => window.SowiaFarma.focus(3, 7));
  await clickTile(page, 3, 8);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");
  expect(await farm(page, () => [window.SowiaFarma.owl().tx, window.SowiaFarma.owl().ty])).toEqual([3, 20]);
  expect(errors).toEqual([]);
});

test("Sowia Farma: szklarnia — w ruinie tylko opis; po naprawie wnętrze ze stołami, siew przeciągnięciem, wyjście", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  await farm(page, () => window.SowiaFarma.focus(13, 21));
  await clickTile(page, 13, 19);
  await expect(page.getByRole("heading", { name: "Szklarnia" })).toBeVisible();
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");
  await page.locator(".farma-sheet").getByRole("button", { name: "Zamknij" }).first().click();
  await farm(page, () => window.SowiaFarma.setLevel("szklarnia", 1));
  await clickTile(page, 13, 19);
  const scene = await farm(page, () => window.SowiaFarma.scene());
  expect(scene.kind).toBe("szklarnia");
  // Stoły 4 × 2: przeciągnięcie palcem po dolnym rzędzie sieje rzodkiewkę (bez pór roku i deszczu).
  const first = await farm(page, () => window.SowiaFarma.areaTile("szklarnia", 4));
  await dragRow(page, first.x, first.x + 3, first.y);
  for (let index = 4; index < 8; index += 1) expect((await tileOf(page, "szklarnia", index)).plant).toBe("rzodkiewka");
  const exit = scene.objects.find((object) => object.kind === "exit");
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [exit.x, exit.y - 1]);
  await clickTile(page, exit.x, exit.y);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");
  expect(await farm(page, () => [window.SowiaFarma.owl().tx, window.SowiaFarma.owl().ty])).toEqual([13, 20]);
  expect(errors).toEqual([]);
});

test("Sowia Farma: klawiatura — WASD chodzi (z kolizją), Spacja działa przed Sówką, 1–6 pasek, I plecak, M mapa", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  await farm(page, () => window.SowiaFarma.setTile("pole", 15, { t: "trawa" }));
  // Sówka (5, 15) → w prawo do (9, 15) i krok w górę na (9, 14): przed nią (w górę) grządka (9, 13) — Spacja przekopuje.
  for (let step = 0; step < 4; step += 1) {
    await page.keyboard.press("KeyD");
    await farm(page, () => window.SowiaFarma.settle());
  }
  await page.keyboard.press("KeyW");
  await farm(page, () => window.SowiaFarma.settle());
  expect(await farm(page, () => [window.SowiaFarma.owl().tx, window.SowiaFarma.owl().ty])).toEqual([9, 14]);
  await page.keyboard.press("Space");
  expect((await tileOf(page, "pole", 15)).t).toBe("grzadka");
  // Kolizja: dom nie przepuszcza.
  await farm(page, () => window.SowiaFarma.focus(3, 20));
  await page.keyboard.press("KeyW");
  await farm(page, () => window.SowiaFarma.settle());
  expect(await farm(page, () => window.SowiaFarma.owl().ty)).toBe(20);
  await page.keyboard.press("Digit2");
  await expect(page.locator('[data-tool="motyka"]')).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Digit2");
  await expect(page.locator('[data-tool="motyka"]')).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("KeyI");
  await expect(page.getByRole("heading", { name: "Plecak" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Plecak" })).toHaveCount(0);
  await page.keyboard.press("KeyM");
  await expect(page.getByRole("heading", { name: "Mapa" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("Sowia Farma: licznik ?perf=1 pokazuje klatki i ostrość", async ({ page }, testInfo) => {
  await openFarm(page, testInfo, "&poranek=0&perf=1");
  await expect(page.locator(".sowie-perf-meter")).toContainText("ostrość");
  const quality = await farm(page, () => window.SowiaFarma.quality());
  expect(quality.dpr).toBeGreaterThanOrEqual(1);
  expect(quality.canvasWidth).toBeGreaterThan(0);
});

test("Sowia Farma: grafiki F3 — pole, ogród, dom, szklarnia i urządzenia rysują się bez błędów", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const builds = await farm(page, () => window.SowiaFarma.renderStats().terrainBuilds || 0);
  await farm(page, () => {
    const game = window.SowiaFarma;
    const ids = ["rzodkiewka", "marchew", "pomidor", "kukurydza", "slonecznik", "dynia", "truskawka", "groszek"];
    game
      .state()
      .areas.pole.tiles.forEach((_, index) =>
        game.setTile("pole", index, { t: "grzadka", plant: ids[index % ids.length], age: index, wet: index % 2 }),
      );
    game
      .state()
      .areas.ogrod.tiles.forEach((_, index) =>
        game.setTile("ogrod", index, { t: "grzadka", plant: ["tulipan", "mak", "pisklecePaki"][index % 3], age: 9 }),
      );
    game.setTile("pole", 1, { plant: null, obj: "zraszacz:4" });
    game.setTile("pole", 2, { plant: null, obj: "strach:3" });
    game.setLevel("szklarnia", 1);
    game.setLevel("dom", 4);
    game.setLevel("plot", 3);
    const tile = game.areaTile("pole", 0);
    game.focus(tile.x, tile.y + 1);
    game.settle();
  });
  // Rośliny i kafelki narysowane; po rozbudowie tło (płot, dom, szklarnia) rysuje się od nowa.
  // Klatka rysuje się na żądanie (requestAnimationFrame) — statystyki odpytujemy do skutku.
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().plants)).toBeGreaterThan(0);
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().terrainBuilds || 0)).toBeGreaterThan(builds);
  await farm(page, () => {
    window.SowiaFarma.focus(4, 19);
    window.SowiaFarma.settle();
  });
  expect(errors).toEqual([]);
});

test("Sowia Farma: Sówka nie ląduje na ścianie domu — stuknięcie w ścianę i przeciąganie palcem przez dom (okrąża)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const owlTile = () => farm(page, () => [window.SowiaFarma.owl().tx, window.SowiaFarma.owl().ty]);
  const free = (tile) => farm(page, ([x, y]) => window.SowiaFarma.walkable(x, y), tile);
  // Stuknięcie w ścianę domu: Sówka ląduje obok, na wolnym kafelku (nie na ścianie).
  await farm(page, () => window.SowiaFarma.focus(3, 21));
  await clickTile(page, 2, 17);
  expect(await free(await owlTile())).toBe(true);
  expect(await owlTile()).not.toEqual([2, 17]);
  // Przeciągnięcie palcem przez dom (z lewej na prawą stronę w rzędzie 18): Sówka okrąża dom i kończy pod palcem,
  // a żadne lądowanie po drodze nie wypada na ścianie.
  await farm(page, () => window.SowiaFarma.focus(0, 18));
  await dragRow(page, 0, 6, 18);
  expect(await owlTile()).toEqual([6, 18]);
  const trail = await farm(page, () => window.SowiaFarma.trail());
  expect(trail.length).toBeGreaterThan(1);
  for (const tile of trail) expect(await free([tile.x, tile.y]), `lądowanie (${tile.x}, ${tile.y})`).toBe(true);
  expect(errors).toEqual([]);
});

test("Sowia Farma: ekwipunek (F6) — rysowane ikony, plecak w grupach, „Plecak pełny!” z przyciskiem, skrzynia w obie strony, zasięg zraszacza", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  // Pasek: narzędzia i plecak to rysunki na płótnie (z pamięci), nasiona na pasku też.
  await expect(page.locator('[data-tool="konewka"] img.farma-icon')).toBeVisible();
  await expect(page.locator("[data-bag] img.farma-icon")).toBeVisible();
  await expect(page.locator('[data-item^="nasiona:"] img.farma-icon').first()).toBeVisible();
  // Plecak w grupach z paskiem zapełnienia.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.give("plon:marchew", 3);
    F.give("nawoz:kompost", 2);
    F.give("zraszacz:1", 2);
    F.give("trufla", 1);
  });
  await page.locator("[data-bag]").click();
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.locator(".farma-capacity")).toContainText("Plecak:");
  for (const group of ["nasiona", "plony", "nawozy", "urzadzenia", "specjalne"])
    await expect(sheet.locator(`[data-group="${group}"]`)).toBeVisible();
  await expect(sheet.locator('[data-item="plon:marchew"] img.farma-icon')).toBeVisible();
  await sheet.getByRole("button", { name: "Zamknij" }).first().click();
  // Zasięg zraszacza: zraszacz na polu, w ręku drugi — sąsiednie grządki dostają niebieską nakładkę, podpowiedź mówi,
  // co znaczy kolor.
  const spot = await farm(page, () => {
    const F = window.SowiaFarma;
    // Pole 4 × 4: zraszacz na (1, 1), sprawdzamy sąsiada z prawej (2, 1).
    F.setTile("pole", 5, { t: "grzadka", plant: null, obj: "zraszacz:1" });
    F.setTile("pole", 6, { t: "grzadka", plant: null });
    const tile = F.areaTile("pole", 6);
    F.focus(tile.x, tile.y + 1);
    F.settle();
    return tile;
  });
  const before = await farm(page, ([x, y]) => window.SowiaFarma.pixel(x, y), [spot.x + 0.5, spot.y + 0.3]);
  // Urządzenia nie mają stałego miejsca na pasku — bierze się je z plecaka („Weź”), wtedy pojawiają się na pasku.
  await page.locator("[data-bag]").click();
  await sheet.locator('[data-pick="zraszacz:1"]').click();
  await expect(page.locator('[data-item="zraszacz:1"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-hint]")).toContainText("Niebieskie pola już podlewa zraszacz");
  await expect
    .poll(async () => {
      const after = await farm(page, ([x, y]) => window.SowiaFarma.pixel(x, y), [spot.x + 0.5, spot.y + 0.3]);
      return after[2] - after[0] - (before[2] - before[0]);
    })
    .toBeGreaterThan(20);
  await page.locator('[data-item="zraszacz:1"]').click();
  // Pełny plecak: zbiór się nie udaje, plon czeka na grządce, nad paskiem „Plecak pełny!” z przyciskiem.
  await farm(page, () => {
    const F = window.SowiaFarma;
    // 5 zajętych miejsc (rzodkiewka z prezentu, marchew, kompost, zraszacze, trufla) + 7 rodzajów nasion = 12 z 12.
    const ids = ["ziemniak", "pomidor", "ogorek", "salata", "groszek", "czosnek", "dynia"];
    for (const id of ids) F.give(`nasiona:${id}`, 1);
    // Dojrzała rzodkiewka — jej plonu nie ma w plecaku, więc potrzebne nowe miejsce (do stosu marchwi by weszło).
    F.setTile("pole", 12, { t: "grzadka", plant: "rzodkiewka", age: 20, harvests: 0, sown: 1 });
    const tile = F.areaTile("pole", 12);
    F.focus(tile.x, tile.y + 1);
  });
  await expect(page.locator("[data-bag]")).toHaveAttribute("data-status", "pelny");
  await expect(page.locator("[data-bag] .farma-bag-badge")).toHaveText("!");
  const ripe = await farm(page, () => window.SowiaFarma.areaTile("pole", 12));
  await clickTile(page, ripe.x, ripe.y);
  expect((await tileOf(page, "pole", 12)).plant).toBe("rzodkiewka");
  await expect(page.locator("[data-bag-alert]")).toBeVisible();
  await page.locator("[data-bag-alert]").click();
  await expect(page.getByRole("heading", { name: "Plecak" })).toBeVisible();
  await expect(sheet.locator(".farma-warn")).toBeVisible();
  await expect(sheet.locator('.farma-capacity[data-status="pelny"]')).toBeVisible();
  // Podpowiedź o większym plecaku (K35) — dopiero, gdy Przytulne Gniazdko jest otwarte (Ranga 1).
  await expect(sheet.locator("[data-bigger]")).toHaveCount(0);
  await sheet.getByRole("button", { name: "Zamknij" }).first().click();
  await farm(page, () => {
    window.SowiaFarma.setHearts(3);
    window.SowiaFarma.setMoney(5000);
  });
  // Pełny plecak pulsuje bez końca, więc Playwright nie doczekałby się „nieruchomego” przycisku — stukamy jak palcem.
  await page.locator("[data-bag]").tap({ force: true });
  await expect(sheet.locator('[data-bigger="plecak"]')).toContainText("„Plecak (18)” zamówisz w Przytulnym Gniazdku");
  // W Gniazdku plecak, pasek i skrzynia są na górze listy; po zamówieniu podpowiedź mówi, że większy będzie rano.
  expect(await farm(page, () => window.SowiaFarma.shop("gniazdko"))).toBe(true);
  await expect(sheet.locator(".farma-items > li").first()).toHaveText("Plecak, pasek i skrzynia");
  await expect(sheet.locator(".farma-items > li").nth(1)).toContainText("Plecak (18)");
  await expect(sheet.locator(".farma-items")).toContainText("Większa skrzynia (72)");
  await sheet.locator('[data-buy="ulepszenie:plecak"]').click();
  await expect(sheet.locator('[data-buy="ulepszenie:plecak"]')).toBeDisabled();
  await sheet.getByRole("button", { name: "Wróć na ulicę" }).click();
  await page.locator("[data-bag]").tap({ force: true });
  await expect(sheet.locator('[data-bigger="plecak"]')).toHaveText("„Plecak (18)” będzie jutro rano.");
  await sheet.getByRole("button", { name: "Zamknij" }).first().click();
  // Skrzynia w domu: trufla do skrzyni i z powrotem; „Odłóż wszystkie plony” robi miejsce w plecaku.
  await farm(page, () => window.SowiaFarma.enter("dom"));
  await farm(page, () => window.SowiaFarma.focus(6, 5));
  await clickTile(page, 7, 3);
  await expect(page.getByRole("heading", { name: "Skrzynia" })).toBeVisible();
  await sheet.locator('[data-move="do-skrzyni:trufla"]').click();
  expect(await farm(page, () => window.SowiaFarma.state().chest.trufla)).toBe(1);
  await sheet.locator('[data-move="do-plecaka:trufla"]').click();
  expect(await farm(page, () => window.SowiaFarma.state().bag.trufla)).toBe(1);
  await sheet.getByRole("button", { name: "Odłóż wszystkie plony" }).click();
  expect(await farm(page, () => window.SowiaFarma.state().chest["plon:marchew"])).toBe(3);
  await expect(page.locator("[data-bag]")).not.toHaveAttribute("data-status", "pelny");
  expect(errors).toEqual([]);
});

test("Sowia Farma: urządzenia na polu — stuknięcie otwiera okno, „Przestaw” na nowy kafelek, „Zabierz do plecaka” (uwaga 2026-12-13)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const sheet = page.locator(".farma-sheet");
  // Pole 4 × 4: zraszacz na (1, 1) = indeks 5, wolne grządki obok; strach-sowa na (3, 3) = indeks 15.
  const [device, target, scarecrow] = await farm(page, () => {
    const F = window.SowiaFarma;
    F.setTile("pole", 5, { t: "grzadka", plant: null, obj: "zraszacz:1" });
    F.setTile("pole", 6, { t: "grzadka", plant: null });
    F.setTile("pole", 15, { t: "grzadka", plant: null, obj: "strach:2" });
    const tiles = [F.areaTile("pole", 5), F.areaTile("pole", 6), F.areaTile("pole", 15)];
    F.focus(tiles[0].x, tiles[0].y + 1);
    F.settle();
    return tiles;
  });
  // Stuknięcie zraszacza (automatyczne narzędzie nic tu nie robi) — okno urządzenia.
  await clickTile(page, device.x, device.y);
  await expect(sheet.getByRole("heading", { name: "Zraszacz" })).toBeVisible();
  await expect(sheet).toContainText("Co rano podlewa 4 pola dookoła siebie.");
  await sheet.getByRole("button", { name: "Przestaw" }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.locator("[data-hint]")).toContainText("Przestawiasz: Zraszacz");
  // Nowe miejsce: sąsiednia grządka.
  await clickTile(page, target.x, target.y);
  expect((await tileOf(page, "pole", 6)).obj).toBe("zraszacz:1");
  expect((await tileOf(page, "pole", 5)).obj).toBeUndefined();
  await expect(page.locator("[data-hint]")).not.toContainText("Przestawiasz");
  // Z wybraną motyką stuknięcie urządzenia też otwiera okno; „Zabierz do plecaka”.
  await page.locator('[data-tool="motyka"]').click();
  await clickTile(page, target.x, target.y);
  await expect(sheet.getByRole("heading", { name: "Zraszacz" })).toBeVisible();
  await sheet.getByRole("button", { name: "Zabierz do plecaka" }).click();
  expect((await tileOf(page, "pole", 6)).obj).toBeUndefined();
  expect(await farm(page, () => window.SowiaFarma.state().bag["zraszacz:1"])).toBe(1);
  await page.locator('[data-tool="motyka"]').click();
  // Strach-sowa: „Przestaw”, ale stuknięcie tego samego miejsca — zostaje, gdzie stoi; na zajęty kafelek — odmowa.
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [scarecrow.x, scarecrow.y - 1]);
  await clickTile(page, scarecrow.x, scarecrow.y);
  await expect(sheet.getByRole("heading", { name: "Strach-sowa" })).toBeVisible();
  await expect(sheet).toContainText("Pilnuje pól do 3 kafelków dookoła");
  await sheet.getByRole("button", { name: "Przestaw" }).click();
  await clickTile(page, scarecrow.x, scarecrow.y);
  await expect(page.locator("[data-hint]")).not.toContainText("Przestawiasz");
  expect((await tileOf(page, "pole", 15)).obj).toBe("strach:2");
  expect(errors).toEqual([]);
});

test("Sowia Farma: tabliczka „Powiększ” — zadanie Bartka (Oddaj po trochu), zamówienie pola 16 × 10, „Zadanie” w Stolarni (Analiza 12, R1)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const sheet = page.locator(".farma-sheet");
  const sign = await farm(page, () => {
    const F = window.SowiaFarma;
    F.setLevel("pole", 8);
    F.setMoney(300000);
    F.give("plon:ziemniak", 99);
    F.give("plon:marchew", 20);
    F.give("las:szyszka", 30);
    F.give("las:zoladz", 10);
    F.give("ruda:miedz", 15);
    const object = F.scene().objects.find((item) => item.kind === "expandSign");
    F.focus(object.x, object.y + 1);
    F.settle();
    return object;
  });
  expect([sign.x, sign.y]).toEqual([5, 13]);
  await clickTile(page, sign.x, sign.y);
  await expect(sheet.getByRole("heading", { name: "Powiększ" })).toBeVisible();
  const pole = sheet.locator('[data-expand="pole"]');
  await expect(pole).toContainText("Pole: 14 × 10 — 140 grządek");
  await expect(pole).toContainText("Po rozbudowie: 16 × 10 — 160 grządek");
  await expect(pole).toContainText("Zadanie: Nowy płot dalej");
  await expect(sheet.locator('[data-expand="ogrod"]')).toContainText("Ogród kwiatowy: 2 × 4");
  await expect(sheet.locator('[data-expand-order="pole"]')).toBeDisabled();
  // Oddawanie po trochu: szyszki (całe), żołędzie (10 z 20), miedź (całe).
  await sheet.locator('[data-quest-give="las:szyszka"]').click();
  await expect(sheet.locator('[data-quest-need="las:szyszka"]')).toContainText("Oddane 30 / 30");
  await sheet.locator('[data-quest-give="las:zoladz"]').click();
  await expect(sheet.locator('[data-quest-need="las:zoladz"]')).toContainText("Oddane 10 / 20 · masz 0");
  await expect(sheet.locator('[data-quest-give="las:zoladz"]')).toBeDisabled();
  await sheet.locator('[data-quest-give="ruda:miedz"]').click();
  await expect(sheet.locator('[data-quest="pole:9"]')).toHaveAttribute("data-done", "0");
  expect(await farm(page, () => window.SowiaFarma.state().quests.expansion["pole:9"])).toEqual({
    "las:szyszka": 30,
    "las:zoladz": 10,
    "ruda:miedz": 15,
  });
  // Reszta żołędzi — zadanie zrobione, „Zamów u Bartka” działa.
  await farm(page, () => window.SowiaFarma.give("las:zoladz", 12));
  // Dwa „Zamknij”: krzyżyk w nagłówku i przycisk na dole okna.
  await sheet.getByRole("button", { name: "Zamknij" }).last().click();
  await expect(sheet).toHaveCount(0);
  await clickTile(page, sign.x, sign.y);
  await sheet.locator('[data-quest-give="las:zoladz"]').click();
  await expect(sheet.locator('[data-quest="pole:9"]')).toHaveAttribute("data-done", "1");
  await expect(sheet).toContainText("Zadanie zrobione");
  await sheet.locator('[data-expand-order="pole"]').click();
  await expect(pole).toContainText("Bartek już buduje: Pole 16 × 10 (160) — gotowe jutro rano.");
  const after = await farm(page, () => window.SowiaFarma.state());
  expect(after.pending).toEqual([{ id: "pole", level: 9 }]);
  expect(after.bag["las:zoladz"]).toBe(2);
  // Po „Zamów” okno rysuje się od nowa (stare jeszcze znika) — zamykamy hakiem.
  await farm(page, () => window.SowiaFarma.closeSheet());
  await expect(sheet).toHaveCount(0);
  // Rano pole 16 × 10 i list od Bartka; w Stolarni przed 18 × 10 — „Zadanie” zamiast „Zamów”.
  await farm(page, () => window.SowiaFarma.sleep());
  // Dzień 2: list Wujka Romana i list od Bartka.
  await expect(sheet.locator(".farma-letter h3", { hasText: "Pole sięga płotu" })).toBeVisible();
  await farm(page, () => window.SowiaFarma.closeSheet());
  const morning = await farm(page, () => window.SowiaFarma.state());
  expect([morning.levels.pole, morning.areas.pole.w, morning.areas.pole.h]).toEqual([9, 16, 10]);
  await farm(page, () => window.SowiaFarma.shop("stolarnia"));
  await expect(sheet.locator('[data-quest-note="pole:10"]')).toHaveText("Najpierw zadanie od Bartka");
  await sheet.locator('[data-quest="pole:10"]').click();
  await expect(sheet.getByRole("heading", { name: "Powiększ" })).toBeVisible();
  await expect(sheet.locator('[data-expand="ogrod"]')).toHaveCount(0);
  await expect(sheet).toContainText("Zadanie: Pole aż po horyzont");
  await sheet.getByRole("button", { name: "Wróć" }).click();
  await expect(sheet.getByRole("heading", { name: "Stolarnia Puchacza" })).toBeVisible();
  // Nic nie wychodzi poza okno w poziomie.
  await sheet.locator('[data-quest="pole:10"]').click();
  const overflow = await sheet.evaluate((node) => {
    const body = node.querySelector("[data-modal-body]");
    return body.scrollWidth - body.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});

test("Sowia Farma: tabliczka „Powiększ” w szklarni — zadanie Bartka i zamówienie szklarni 10 × 10 (Analiza 12, R2)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const sheet = page.locator(".farma-sheet");
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setLevel("szklarnia", 7);
    F.setMoney(300000);
    F.give("plon:ananas", 70);
    F.give("krysztal:blekitny", 20);
    F.give("ruda:srebro", 10);
    F.enter("szklarnia");
  });
  const sign = await farm(page, () => {
    const F = window.SowiaFarma;
    const object = F.scene().objects.find((item) => item.kind === "expandSign");
    F.focus(object.x, object.y - 1);
    F.settle();
    return object;
  });
  expect(sign.only).toBe("szklarnia");
  await clickTile(page, sign.x, sign.y);
  await expect(sheet.getByRole("heading", { name: "Powiększ" })).toBeVisible();
  await expect(sheet).toContainText("Puchacz Bartek ze Stolarni powiększa szklarnię.");
  await expect(sheet.locator('[data-expand="pole"]')).toHaveCount(0);
  const glass = sheet.locator('[data-expand="szklarnia"]');
  await expect(glass).toContainText("Szklarnia: 10 × 8 — 80 miejsc");
  await expect(glass).toContainText("Po rozbudowie: 10 × 10 — 100 miejsc");
  await expect(glass).toContainText("Zadanie: Dwa rzędy stołów więcej");
  await sheet.locator('[data-quest-give="krysztal:blekitny"]').click();
  await sheet.locator('[data-quest-give="ruda:srebro"]').click();
  await expect(sheet.locator('[data-quest="szklarnia:8"]')).toHaveAttribute("data-done", "1");
  await sheet.locator('[data-expand-order="szklarnia"]').click();
  await expect(glass).toContainText("Bartek już buduje: Szklarnia 10 × 10 (100) — gotowe jutro rano.");
  expect(await farm(page, () => window.SowiaFarma.state().pending)).toEqual([{ id: "szklarnia", level: 8 }]);
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet.locator(".farma-letter h3", { hasText: "Szklarnia pełna?" })).toBeVisible();
  await farm(page, () => window.SowiaFarma.closeSheet());
  const morning = await farm(page, () => window.SowiaFarma.state().areas.szklarnia);
  expect([morning.w, morning.h]).toEqual([10, 10]);
  expect(errors).toEqual([]);
});

test("Sowia Farma: nowe rośliny wiosny i zimy (Analiza 12, R3) — rysunki na polu i w ogrodzie, ikonki plonów, Kozi Sklepik w grupach", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const sheet = page.locator(".farma-sheet");
  // Wszystkie 11 nowych roślin na polu i w ogrodzie, na różnych etapach wzrostu (od nasionka do gotowej).
  await farm(page, () => {
    const F = window.SowiaFarma;
    const field = ["szpinak", "cebula", "rabarbar", "szparagi", "roszponka", "rzodkiewZimowa", "por", "brukselka"];
    F.state().areas.pole.tiles.forEach((_, index) =>
      F.setTile("pole", index, { t: "grzadka", plant: field[index % field.length], age: index, wet: 1 }),
    );
    F.state().areas.ogrod.tiles.forEach((_, index) =>
      F.setTile("ogrod", index, {
        t: "grzadka",
        plant: ["krokus", "hiacynt", "przebisnieg"][index % 3],
        age: index * 2,
      }),
    );
    const tile = F.areaTile("pole", 0);
    F.focus(tile.x, tile.y + 1);
    F.settle();
  });
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().plants)).toBeGreaterThan(0);
  expect(await farm(page, () => window.SowiaFarma.plantName("rzodkiewZimowa"))).toBe("Rzodkiew zimowa");
  // Plony nowych roślin w plecaku — rysowane ikonki (obrazki plonu z rysunków roślin).
  const crops = ["szpinak", "cebula", "brukselka", "przebisnieg"];
  await farm(page, (ids) => ids.forEach((id) => window.SowiaFarma.give(`plon:${id}`, 2)), crops);
  await page.locator("[data-bag]").click();
  for (const id of crops) await expect(sheet.locator(`[data-item="plon:${id}"] .farma-pic img`)).toBeVisible();
  await expect(sheet.locator('[data-item="plon:brukselka"]')).toContainText("Brukselka");
  await sheet.getByRole("button", { name: "Zamknij" }).first().click();
  // Kozi Sklepik wiosną: nasiona w grupach „Na pole” i „Do ogrodu”, potem nawozy; nowe rośliny obok dawnych.
  await farm(page, () => {
    window.SowiaFarma.setMoney(500);
    window.SowiaFarma.focus(10, 23);
  });
  await clickTile(page, 10, 24);
  await tapShop(page, "kozy");
  await expect(sheet.locator("[data-seed-group]")).toHaveText(["Na pole", "Do ogrodu", "Nawozy"]);
  const order = await sheet
    .locator("[data-buy]")
    .evaluateAll((buttons) => buttons.map((button) => button.dataset.buy).filter((key) => key.startsWith("nasiona:")));
  expect(order).toEqual([
    "nasiona:rzodkiewka",
    "nasiona:salata",
    "nasiona:marchew",
    "nasiona:ziemniak",
    "nasiona:szpinak",
    "nasiona:cebula",
    "nasiona:tulipan",
    "nasiona:krokus",
  ]);
  await page.locator('[data-buy5="nasiona:szpinak"]').click();
  expect(await farm(page, () => window.SowiaFarma.state().bag["nasiona:szpinak"])).toBe(5);
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  // Zimą od startu: Roszponka, Rzodkiew zimowa i Przebiśnieg (obok Jarmużu, Czosnku i Ciemiernika).
  await farm(page, () => window.SowiaFarma.setDay(85));
  await tapShop(page, "kozy");
  for (const id of ["roszponka", "rzodkiewZimowa", "jarmuz", "czosnek", "przebisnieg", "ciemiernik"])
    await expect(sheet.locator(`[data-buy="nasiona:${id}"]`)).toBeVisible();
  await expect(sheet.locator('[data-buy="nasiona:szpinak"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  expect(errors).toEqual([]);
});

test("Sowia Farma: nowe rośliny lata i jesieni (Analiza 12, R4) — rysunki na polu i w ogrodzie, ikonki plonów, nowe nasiona latem i jesienią", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const sheet = page.locator(".farma-sheet");
  // 10 nowych roślin na polu i w ogrodzie, na różnych etapach wzrostu.
  await farm(page, () => {
    const F = window.SowiaFarma;
    const field = ["fasolka", "baklazan", "melon", "borowki", "pasternak", "kalarepa", "seler", "winogrona"];
    F.state().areas.pole.tiles.forEach((_, index) =>
      F.setTile("pole", index, { t: "grzadka", plant: field[index % field.length], age: index, wet: 1 }),
    );
    F.state().areas.ogrod.tiles.forEach((_, index) =>
      F.setTile("ogrod", index, { t: "grzadka", plant: ["malwa", "aster"][index % 2], age: index * 2 }),
    );
    const tile = F.areaTile("pole", 0);
    F.focus(tile.x, tile.y + 1);
    F.settle();
  });
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().plants)).toBeGreaterThan(0);
  const crops = ["melon", "winogrona", "kalarepa", "aster"];
  await farm(page, (ids) => ids.forEach((id) => window.SowiaFarma.give(`plon:${id}`, 2)), crops);
  await page.locator("[data-bag]").click();
  for (const id of crops) await expect(sheet.locator(`[data-item="plon:${id}"] .farma-pic img`)).toBeVisible();
  await expect(sheet.locator('[data-item="plon:winogrona"]')).toContainText("Winogrona");
  await sheet.getByRole("button", { name: "Zamknij" }).first().click();
  // Latem od startu Fasolka szparagowa (na polu za Cukinią), jesienią Pasternak, Kalarepa i Aster.
  await farm(page, () => {
    window.SowiaFarma.setDay(29);
    window.SowiaFarma.focus(10, 23);
  });
  await clickTile(page, 10, 24);
  await tapShop(page, "kozy");
  const summer = await sheet
    .locator("[data-buy]")
    .evaluateAll((buttons) => buttons.map((button) => button.dataset.buy).filter((key) => key.startsWith("nasiona:")));
  expect(summer).toEqual(["nasiona:pomidor", "nasiona:ogorek", "nasiona:cukinia", "nasiona:fasolka", "nasiona:mak"]);
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  await farm(page, () => window.SowiaFarma.setDay(57));
  await tapShop(page, "kozy");
  for (const id of ["pasternak", "kalarepa", "aster"])
    await expect(sheet.locator(`[data-buy="nasiona:${id}"]`)).toBeVisible();
  await expect(sheet.locator('[data-buy="nasiona:seler"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  expect(errors).toEqual([]);
});

test("Sowia Farma: nowe rośliny szklarni, palmiarni i domu (Analiza 12, R5) — rysunki we wnętrzach, doniczki, Kwiaciarnia i Kozi Sklepik", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const sheet = page.locator(".farma-sheet");
  // Szklarnia na poziomie 5 (Marakuja, Kiwi, Mango) z palmiarnią (Awokado); Ranga 3 (15 serduszek) — Aloes i Drzewko szczęścia.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setLevel("szklarnia", 5);
    F.setLevel("palmiarnia", 1);
    F.setHearts(15);
    F.setMoney(5000);
    const glass = ["marakuja", "kiwi", "mango"];
    F.state().areas.szklarnia.tiles.forEach((_, index) =>
      F.setTile("szklarnia", index, { t: "stol", plant: glass[index % 3], age: index, wet: 1 }),
    );
    F.state().areas.palmiarnia.slots.forEach((_, index) =>
      F.setTile("palmiarnia", index, { plant: "awokado", age: index * 8, wet: 1 }),
    );
    F.state().areas.dom.slots.forEach((_, index) =>
      F.setTile("dom", index, { plant: ["aloes", "grubosz"][index % 2], age: index * 4, wet: 1 }),
    );
    F.enter("szklarnia");
    F.settle();
  });
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("szklarnia");
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().plants)).toBeGreaterThan(0);
  await farm(page, () => window.SowiaFarma.enter("dom"));
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().plants)).toBeGreaterThan(0);
  expect(await farm(page, () => window.SowiaFarma.plantName("grubosz"))).toBe("Drzewko szczęścia");
  // Ikonki w plecaku: plony szklarni i palmiarni, sadzonki z doniczek.
  const items = ["plon:marakuja", "plon:kiwi", "plon:mango", "plon:awokado", "sadzonka:aloes", "sadzonka:grubosz"];
  await farm(page, (keys) => keys.forEach((key) => window.SowiaFarma.give(key, 2)), items);
  await page.locator("[data-bag]").click();
  for (const key of items) await expect(sheet.locator(`[data-item="${key}"] .farma-pic img`)).toBeVisible();
  await expect(sheet.locator('[data-item="plon:marakuja"]')).toContainText("Marakuja");
  await sheet.getByRole("button", { name: "Zamknij" }).first().click();
  // Rano wszystkie sześć roślin jest odblokowanych.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect
    .poll(() => farm(page, () => window.SowiaFarma.state().town.unlocked))
    .toEqual(expect.arrayContaining(["marakuja", "kiwi", "mango", "awokado", "aloes", "grubosz"]));
  await farm(page, () => window.SowiaFarma.closeSheet());
  // Kwiaciarnia: sadzonki Aloesu i Drzewka szczęścia; Kozi Sklepik: nasiona do szklarni i palmiarni w swoich grupach.
  await page.locator("[data-map]").click();
  await page.locator('[data-place="miasteczko"]').click();
  await tapShop(page, "kwiaciarnia");
  await expect(sheet.locator('[data-buy="sadzonka:aloes"]')).toBeVisible();
  await expect(sheet.locator('[data-buy="sadzonka:grubosz"]')).toBeVisible();
  await expect(sheet).toContainText("Drzewko szczęścia");
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  await tapShop(page, "kozy");
  for (const id of ["marakuja", "kiwi", "mango", "awokado"])
    await expect(sheet.locator(`[data-buy="nasiona:${id}"]`)).toBeVisible();
  const groups = await sheet
    .locator("[data-seed-group]")
    .evaluateAll((nodes) => nodes.map((node) => node.dataset.seedGroup));
  expect(groups).toEqual(expect.arrayContaining(["szklarnia", "palma"]));
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  expect(errors).toEqual([]);
});

test("Sowia Farma: rośliny niezwykłe i fantazyjne (Analiza 12, R6) — iskierki, świecenie w deszcz i w szklarni, nasionka-sówki, kram Aurory", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const sheet = page.locator(".farma-sheet");
  // Gotowe do zbioru: 5 roślin pola i 4 ogrodu (Ranga 4, szklarnia 6 i akwarium — odblokowane).
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(40);
    F.setLevel("szklarnia", 6);
    F.setLevel("akwarium", 1);
    F.setWeather("slonce");
    const field = ["gwiezdnaFasola", "teczowaMarchew", "ksiezycowaDynia", "kozirozek", "humbaczaTykwa"];
    const garden = ["sowiPuchowiec", "swietlikowyDzwonek", "szronowaRoza", "sowieOczka"];
    const ready = (id) => ({ t: "grzadka", plant: id, age: 20, harvests: 0, sown: 1, wet: 1 });
    F.state().areas.pole.tiles.forEach((_, index) => F.setTile("pole", index, ready(field[index % field.length])));
    F.state().areas.ogrod.tiles.forEach((_, index) => F.setTile("ogrod", index, ready(garden[index % garden.length])));
    const tile = F.areaTile("ogrod", 0);
    F.focus(tile.x, tile.y + 1);
    F.settle();
  });
  // W słońcu migoczą tylko rośliny „sparkle” (Tęczowa marchew, Szronowa róża); w deszcz świecą też „glow”.
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().magic)).toBeGreaterThan(0);
  const sunny = await farm(page, () => window.SowiaFarma.renderStats().magic);
  await farm(page, () => window.SowiaFarma.setWeather("deszcz"));
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().magic)).toBeGreaterThan(sunny);
  // Zbiór Sowiego puchowca: plon w plecaku i odlatujące nasionka-sówki.
  const puff = await farm(page, () => window.SowiaFarma.areaTile("ogrod", 0));
  await clickTile(page, puff.x, puff.y);
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().fluffs)).toBeGreaterThan(0);
  // Plon może mieć gwiazdki (klucz „plon:sowiPuchowiec:2”) — liczy się każda jakość.
  const picked = await farm(page, () =>
    Object.entries(window.SowiaFarma.state().bag)
      .filter(([key]) => key.startsWith("plon:sowiPuchowiec"))
      .reduce((sum, [, count]) => sum + count, 0),
  );
  expect(picked).toBeGreaterThan(0);
  // Szklarnia z Chmurkowcem i Lampionowcem, w stawie Lilia humbaczka — we wnętrzu świecą zawsze.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.state().areas.szklarnia.tiles.forEach((_, index) =>
      F.setTile("szklarnia", index, { t: "stol", plant: index % 2 ? "chmurkowiec" : "lampionowiec", age: 20, wet: 1 }),
    );
    F.state().areas.staw.slots.forEach((_, index) => F.setTile("staw", index, { plant: "liliaHumbaczka", age: 20 }));
    F.setWeather("slonce");
    F.enter("szklarnia");
    F.settle();
  });
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().magic)).toBeGreaterThan(0);
  // Ikonki plonów w plecaku.
  const crops = ["teczowaMarchew", "ksiezycowaDynia", "kozirozek", "sowieOczka", "humbaczaTykwa", "liliaHumbaczka"];
  await farm(page, (ids) => ids.forEach((id) => window.SowiaFarma.give(`plon:${id}`, 1)), crops);
  await page.locator("[data-bag]").click();
  for (const id of crops) await expect(sheet.locator(`[data-item="plon:${id}"] .farma-pic img`)).toBeVisible();
  await sheet.getByRole("button", { name: "Zamknij" }).first().click();
  // Kram Aurory: dwie torebki nasion szklarni i jedna torebka nasion niezwykłych.
  const visits = await farm(page, () => window.SowiaFarma.visits(3, 120));
  const aurora = visits.find((visit) => visit.who === "aurora");
  expect(aurora).toBeTruthy();
  await farm(
    page,
    (day) => {
      const F = window.SowiaFarma;
      F.setDay(day);
      F.enter("miasto");
    },
    aurora.from,
  );
  const kram = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "kram"));
  await farm(page, ([x]) => window.SowiaFarma.focus(x, 6), [kram.x + 1]);
  await clickTile(page, kram.x + 1, kram.y + 1);
  const stall = sheet.locator('.farma-kram[data-kram="aurora"]');
  await expect(stall.locator(".farma-talk-bubble")).toContainText("to nasiona niezwykłe!");
  const seeds = await stall
    .locator('[data-kram-offer^="nasiona:"]')
    .evaluateAll((nodes) => nodes.map((node) => node.dataset.kramOffer.split(":")[1]));
  expect(seeds).toHaveLength(3);
  expect([
    "swietlikowyDzwonek",
    "gwiezdnaFasola",
    "sowiPuchowiec",
    "teczowaMarchew",
    "ksiezycowaDynia",
    "szronowaRoza",
    "chmurkowiec",
    "lampionowiec",
    "kozirozek",
    "sowieOczka",
    "humbaczaTykwa",
    "liliaHumbaczka",
  ]).toContain(seeds[2]);
  expect(errors).toEqual([]);
});

test("Sowia Farma: pogoda i szkodniki (F7) — każda pogoda rysuje się na farmie i na ulicy, ikona pogody w HUD i prognozie", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const weathers = ["slonce", "pochmurno", "deszcz", "burza", "mgla", "wiatr", "upal", "tecza", "snieg"];
  // Gołąb i dziki na ekranie razem z pogodą (gruchanie, „Zzz”, cienie chmur, liście, motyle…).
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setTile("pole", 13, { t: "grzadka", plant: "rzodkiewka", age: 0, harvests: 0, sown: 1 });
    F.setPests({ pigeons: [{ areaId: "pole", index: 13 }], boars: { count: 3 } });
    F.focus(9, 10);
  });
  for (const place of ["farma", "miasto"]) {
    if (place === "miasto") await farm(page, () => window.SowiaFarma.enter("miasto"));
    for (const weather of weathers) {
      const before = await farm(page, () => window.SowiaFarma.renderStats().frames);
      await farm(page, (id) => window.SowiaFarma.setWeather(id), weather);
      await expect(page.locator("[data-weather-icon]")).toHaveAttribute("data-pogoda", weather);
      await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().frames)).toBeGreaterThan(before);
    }
  }
  await expect(page.locator("[data-weather-icon] img")).toBeVisible();
  // Prognoza: dzień z rysowaną ikoną pogody.
  await page.locator("[data-weather]").click();
  await expect(page.getByRole("heading", { name: "Pogoda" })).toBeVisible();
  await expect(page.locator('.farma-day-icon[data-pogoda="snieg"] img')).toBeVisible();
  await page.locator(".farma-sheet").getByRole("button", { name: "Zamknij" }).first().click();
  expect(errors).toEqual([]);
});

test("Sowia Farma: F8 — zadania od Wujka Romana, festyn w Sowiogrodzie, dach z Gniazdka, zima i muzyka według miejsca", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  // Zadania od Wujka Romana: w mapie bieżące zadanie; przekop 4 grządek je kończy (nagroda) i pokazuje następne.
  await page.locator("[data-map]").click();
  await expect(page.locator('.farma-goals [data-goal="kopanie"].is-current')).toBeVisible();
  await page.locator(".farma-sheet").getByRole("button", { name: "Zamknij" }).first().click();
  const money = await farm(page, () => window.SowiaFarma.state().money);
  await farm(page, () => {
    for (const index of [12, 13, 14, 15]) window.SowiaFarma.setTile("pole", index, { t: "grzadka" });
  });
  expect(await farm(page, () => window.SowiaFarma.state().tutorial.goals)).toEqual(["kopanie"]);
  expect(await farm(page, () => window.SowiaFarma.state().money)).toBe(money + 10);
  // Festyn (10. dzień wiosny): girlandy na ulicy, stragan otwiera arkusz festynu, kwiaty → nagroda raz.
  const builds = await farm(page, () => window.SowiaFarma.renderStats().terrainBuilds || 0);
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setDay(10);
    F.give("plon:tulipan", 3);
    F.enter("miasto");
  });
  await expect(page.locator("[data-hint]")).toContainText("Święto Kwiatów");
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().terrainBuilds || 0)).toBeGreaterThan(builds);
  await tapObject(page, "stall");
  await expect(page.getByRole("heading", { name: "Święto Kwiatów" })).toBeVisible();
  await page.locator('[data-join="1:wiosna"]').click();
  expect(await farm(page, () => window.SowiaFarma.state().town.festivals)).toEqual({ "1:wiosna": true });
  await expect(page.locator('[data-join="1:wiosna"]')).toBeDisabled();
  await page.getByRole("button", { name: "Targ w porcie" }).click();
  await expect(page.getByRole("heading", { name: "Targ w porcie" })).toBeVisible();
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  // Muzyka ulicy (gdy manifest dźwięków jest wczytany).
  await expect.poll(() => farm(page, () => window.SowiaFarma.music() ?? "farma-miasteczko")).toBe("farma-miasteczko");
  // Przytulne Gniazdko: niebieski dach domu — ustawiony od razu, farma rysuje się od nowa.
  await farm(page, () => {
    window.SowiaFarma.setHearts(3);
    window.SowiaFarma.setMoney(2000);
  });
  await tapShop(page, "gniazdko");
  await page.locator('[data-buy="dach:niebieski"]').click();
  expect(await farm(page, () => window.SowiaFarma.state().decor.dach)).toBe("dach:niebieski");
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  await farm(page, () => window.SowiaFarma.leave());
  await expect.poll(() => farm(page, () => window.SowiaFarma.music() ?? "farma")).toBe("farma");
  // Zima: farma rysuje się w śniegu (nowe tło), bez błędów.
  const before = await farm(page, () => window.SowiaFarma.renderStats().terrainBuilds || 0);
  await farm(page, () => {
    window.SowiaFarma.setDay(87); // zima (od 2026-12-02 pora roku ma 28 dni)
    window.SowiaFarma.focus(3, 21);
  });
  await expect.poll(() => farm(page, () => window.SowiaFarma.renderStats().terrainBuilds || 0)).toBeGreaterThan(before);
  expect(errors).toEqual([]);
});

test("Sowia Farma: kamera dojeżdża za Sówką płynnie — po wylądowaniu gra rysuje pełną płynnością, potem się uspokaja", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const result = await farm(page, async () => {
    const F = window.SowiaFarma;
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    F.focus(1, 22);
    F.settle();
    F.tap(17, 5);
    while (F.busy()) await frame();
    // Sówka już stoi, a kamera jeszcze dojeżdża — to też „ruch” (pełna płynność, nie 4–12 klatek na sekundę).
    await frame();
    const settling = F.quality().busy;
    const started = performance.now();
    while (F.quality().busy && performance.now() - started < 4000) await frame();
    return { settling, settledIn: performance.now() - started, still: F.quality().busy };
  });
  expect(result.settling).toBe(true);
  expect(result.still).toBe(false);
  expect(result.settledIn).toBeLessThan(4000);
  expect(errors).toEqual([]);
});

test("Sowia Farma: pauza zatrzymuje świat — warstwa zakrywa ekran, stuknięcia i klawiatura nic nie robią, Sówka stoi w locie", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const owlAt = () => farm(page, () => ({ ...window.SowiaFarma.owl() }));
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setPests({ pigeons: [{ areaId: "pole", index: 1 }], boars: { count: 2 } });
    F.focus(1, 22);
    F.settle();
    F.tap(17, 5);
  });
  // Pauza w locie: Sówka zatrzymuje się w powietrzu, świat się nie rysuje.
  await page.locator("[data-pause]").click();
  await expect(page.locator(".sowie-pause-overlay")).toBeVisible();
  const frozen = await owlAt();
  const frames = await farm(page, () => window.SowiaFarma.renderStats().frames);
  // Warstwa pauzy zakrywa cały świat — także górną część ekranu (tam stuknięcie trafiało w świat).
  const box = await page.locator("[data-world]").boundingBox();
  for (const y of [box.y + 20, box.y + box.height / 2]) {
    const hit = await farm(
      page,
      ([x, at]) => document.elementFromPoint(x, at)?.closest(".sowie-pause-overlay") !== null,
      [box.x + box.width / 2, y],
    );
    expect(hit).toBe(true);
  }
  await page.mouse.click(box.x + box.width / 2, box.y + 20);
  await farm(page, () => window.SowiaFarma.tap(3, 12));
  await page.keyboard.press("KeyW");
  await page.waitForTimeout(700);
  const still = await owlAt();
  expect([still.x, still.y]).toEqual([frozen.x, frozen.y]);
  expect(await farm(page, () => window.SowiaFarma.renderStats().frames)).toBe(frames);
  // Wznowienie: Sówka leci dalej do celu z przed pauzy (a nie tam, gdzie stukano w pauzie).
  await page.locator('[data-pause="resume"]').click();
  await expect(page.locator(".sowie-pause-overlay")).toBeHidden();
  await expect.poll(async () => [(await owlAt()).tx, (await owlAt()).ty], { timeout: 10_000 }).toEqual([17, 5]);
  expect(errors).toEqual([]);
});

test("Sowia Farma: uwagi testera — motyka na roślinie: „Wykop”; zakup „×5” z komunikatem, nasiona w plecaku i na pasku", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  // Wykopywanie: motyka na pasku i stuknięcie rośliny → opis z „Wykop” → nasiono wraca do plecaka.
  const plot = await farm(page, () => {
    const F = window.SowiaFarma;
    F.setTile("pole", 12, { t: "grzadka", plant: "marchew", age: 1, harvests: 0, sown: 1 });
    const tile = F.areaTile("pole", 12);
    F.focus(tile.x, tile.y + 1);
    return tile;
  });
  await page.locator('[data-tool="motyka"]').click();
  await expect(page.locator("[data-hint]")).toContainText("stuknij roślinę — wykop");
  await clickTile(page, plot.x, plot.y);
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.getByRole("button", { name: "Wykop" })).toBeVisible();
  await sheet.getByRole("button", { name: "Wykop" }).click();
  expect((await tileOf(page, "pole", 12)).plant).toBeUndefined();
  expect(await farm(page, () => window.SowiaFarma.state().bag["nasiona:marchew"])).toBe(1);
  await page.locator('[data-tool="motyka"]').click();
  // Zakup „×5” w Kozim Sklepiku: Dziupaki w dół, 5 nasion w plecaku, komunikat i nasiona wybrane na pasku.
  await farm(page, () => {
    window.SowiaFarma.setMoney(500);
    window.SowiaFarma.enter("miasto");
  });
  await tapShop(page, "kozy");
  await page.locator('[data-buy5="nasiona:salata"]').click();
  const after = await farm(page, () => ({ ...window.SowiaFarma.state() }));
  expect(after.bag["nasiona:salata"]).toBe(5);
  expect(after.money).toBeLessThan(500);
  await expect(page.locator("[data-live]")).toContainText("Kupione: 5 × Nasiona: Sałata — w plecaku.");
  await expect(sheet.locator('[data-buy5="nasiona:salata"]').locator("xpath=ancestor::li")).toContainText(
    "w plecaku: 5",
  );
  await expect(page.locator('[data-item="nasiona:salata"]')).toHaveAttribute("aria-pressed", "true");
  expect(errors).toEqual([]);
});

test("Sowia Farma: pełny plecak blokuje zakup w sklepie — „Brak miejsca”, Dziupaki zostają (uwaga 2026-12-02)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  // Plecak 12/12: stos nasion rzodkiewki i 11 różnych plonów.
  await farm(page, () => {
    const keys = ["marchew", "salata", "groszek", "ziemniak", "truskawka", "pomidor", "ogorek", "papryka", "cukinia"];
    for (const key of [...keys, "kukurydza", "arbuz"]) window.SowiaFarma.give(`plon:${key}`, 3);
    window.SowiaFarma.setMoney(500);
    window.SowiaFarma.enter("miasto");
  });
  await tapShop(page, "kozy");
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.locator("[data-shop-full]")).toContainText("Plecak pełny");
  // Nowe nasiona się nie zmieszczą — przyciski nieaktywne; nasiona rzodkiewki (stos w plecaku) — można dokupić.
  await expect(sheet.locator('[data-buy="nasiona:salata"]')).toBeDisabled();
  await expect(sheet.locator('[data-buy="nasiona:salata"]')).toHaveText("Brak miejsca");
  await expect(sheet.locator('[data-buy5="nasiona:salata"]')).toBeDisabled();
  await sheet.locator('[data-buy="nasiona:salata"]').click({ force: true });
  let state = await farm(page, () => window.SowiaFarma.state());
  expect(state.money).toBe(500);
  expect(state.bag["nasiona:salata"]).toBeUndefined();
  await expect(sheet.locator('[data-buy5="nasiona:rzodkiewka"]')).toBeEnabled();
  await sheet.locator('[data-buy5="nasiona:rzodkiewka"]').click();
  state = await farm(page, () => window.SowiaFarma.state());
  expect(state.bag["nasiona:rzodkiewka"]).toBe(20);
  expect(state.money).toBeLessThan(500);
  expect(errors).toEqual([]);
});

test("Sowia Farma: kalendarz w Sowim Domu — dzień, zmiana pory roku i festyn (uwaga 2026-12-02)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  await farm(page, () => window.SowiaFarma.enter("dom"));
  const calendar = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "calendar"));
  expect(calendar).toMatchObject({ x: 0, y: 0, h: 2 });
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [calendar.x, 4]);
  await clickTile(page, calendar.x, calendar.y + 1);
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.getByRole("heading", { name: "Kalendarz · Wiosna" })).toBeVisible();
  await expect(sheet.locator("[data-calendar-today]")).toHaveText("1");
  await expect(sheet.locator("[data-calendar-change]")).toHaveText("Lato za 28 dni — od dnia 29.");
  await expect(sheet.locator(".farma-calendar-day")).toHaveCount(28);
  await expect(sheet).toContainText("Święto Kwiatów: za 9 dni");
  await sheet.locator(".sowie-ui-sheet-actions").getByRole("button", { name: "Zamknij" }).click();
  await expect(sheet).toHaveCount(0);
  // Ostatni dzień wiosny: jutro lato.
  await farm(page, () => window.SowiaFarma.setDay(28));
  await clickTile(page, calendar.x, calendar.y + 1);
  await expect(sheet.locator("[data-calendar-change]")).toHaveText("Jutro zaczyna się lato (dzień 29)!");
  await expect(sheet.locator("[data-calendar-today]")).toHaveText("28");
  expect(errors).toEqual([]);
});

test("Sowia Farma P9: rysowane ikonki zamiast emoji — nagłówek, Poranek, sen, mapa, kalendarz, Przedsionek, kopalnia", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  const sheet = page.locator(".farma-sheet");
  const emojiIn = async (locator) => (await locator.innerText()).match(/\p{Extended_Pictographic}/gu) || [];
  // Nagłówek: mapa — rysunek SVG, pogoda — obrazek z płótna, bez emoji.
  await expect(page.locator("[data-map] svg.farma-icon-svg")).toBeVisible();
  await expect(page.locator("[data-weather-icon] img")).toBeVisible();
  expect(await emojiIn(page.locator(".farma-hud"))).toEqual([]);
  // Sen w domu: prognoza Humbaka z obrazkiem pogody (prognoza jest od anteny albo Domu 1); Poranek — każda linijka
  // z rysowaną ikonką.
  await farm(page, () => window.SowiaFarma.setLevel("antena", 1));
  await farm(page, () => window.SowiaFarma.enter("dom"));
  await tapObject(page, "sleep");
  await expect(page.getByRole("heading", { name: "Kończysz dzień?" })).toBeVisible();
  await expect(sheet.locator(".farma-forecast-line img")).toBeVisible();
  await expect(sheet.locator(".farma-forecast-line")).toContainText("Humbak w telewizorze: „Jutro");
  expect(await emojiIn(sheet)).toEqual([]);
  await sheet.getByRole("button", { name: "Śpij", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Poranek · Dzień 2 · Wiosna" })).toBeVisible({ timeout: 10_000 });
  const lines = page.locator(".farma-morning .farma-lines > li");
  expect(await lines.count()).toBeGreaterThan(1);
  for (const line of await lines.all())
    await expect(line.locator(".farma-line-icon").locator("svg, img").first()).toBeVisible();
  await expect(page.locator('.farma-morning li[data-icon="weather"] img')).toBeVisible();
  await expect(page.locator(".farma-morning .farma-goal svg.farma-icon-svg")).toBeVisible();
  expect(await emojiIn(sheet)).toEqual([]);
  await page.getByRole("button", { name: "Do pracy!" }).click();
  // Mapa: miejsca z rysunkami, zadania Wujka Romana z tarczą (bieżące) i ptaszkiem (zrobione).
  await page.locator("[data-map]").click();
  for (const place of ["farma", "dom", "szklarnia", "miasteczko"])
    await expect(sheet.locator(`[data-place="${place}"] svg.farma-icon-svg`)).toBeVisible();
  await expect(sheet.locator('[data-place="dom"]')).toHaveText("Dom");
  await expect(sheet.locator(".farma-goals .is-current svg.farma-icon-svg")).toBeVisible();
  expect(await emojiIn(sheet)).toEqual([]);
  await farm(page, () => window.SowiaFarma.closeSheet());
  // Kalendarz: namiot festynu w 10. dniu i przy notce o festynie.
  await farm(page, () => window.SowiaFarma.enter("dom"));
  await farm(page, () => window.SowiaFarma.focus(0, 4));
  await clickTile(page, 0, 1);
  await expect(sheet.getByRole("heading", { name: "Kalendarz · Wiosna" })).toBeVisible();
  await expect(sheet.locator(".farma-calendar-day.is-festival .farma-calendar-tent svg")).toBeVisible();
  await expect(sheet.locator(".farma-calendar-festival svg.farma-icon-svg")).toBeVisible();
  expect(await emojiIn(sheet)).toEqual([]);
  await farm(page, () => window.SowiaFarma.closeSheet());
  // Przedsionek: klasy i miejsca wypraw z rysunkami, serduszka i kłódki SVG.
  await farm(page, () => window.SowiaFarma.setDay(30));
  await farm(page, () => window.SowiaFarma.enterMine());
  await expect(sheet.getByRole("heading", { name: "Przedsionek · poziom 0" })).toBeVisible();
  await expect(sheet.locator('[data-mine-class="wojowniczka"] .farma-mine-class-icon svg')).toBeVisible();
  await expect(sheet.locator('[data-mine-class="wojowniczka"] .farma-hearts')).toHaveAttribute("data-halves", /^\d+$/);
  await expect(sheet.locator('[data-mine-place="kopalnia"] .farma-mine-class-icon svg')).toBeVisible();
  await expect(sheet.locator('[data-mine-place="grota"] .farma-mine-place-note svg')).toBeVisible();
  await expect(sheet.locator('[data-mine-place="grota"]')).toContainText("rekord −20 w kopalni");
  expect(await emojiIn(sheet)).toEqual([]);
  // Wyprawa: serduszka zdrowia, klejnot łupów i umiejętność — rysunki; nagłówek kopalni bez emoji.
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => window.SowiaFarma.mineStart("wojowniczka"));
  await expect(page.locator("[data-mine-hearts] .farma-hearts svg").first()).toBeVisible();
  await expect(page.locator("[data-mine-hearts] .farma-hearts")).toHaveAttribute("aria-label", /^Serduszka: \d/);
  await expect(page.locator("[data-mine-loot] svg.farma-icon-svg")).toBeVisible();
  await expect(page.locator("[data-mine-loot]")).toHaveText("0");
  await expect(page.locator("[data-ability] svg.farma-icon-svg")).toBeVisible();
  expect(await emojiIn(page.locator(".farma-hud"))).toEqual([]);
  expect(errors).toEqual([]);
});

test("Sowia Farma: skrzynka sprzedaży pyta przed sprzedażą, a w skrzyni w domu „Fruuu” wyrzuca stos po pytaniu (uwagi 2026-12-06)", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setLevel("skrzynka", 1);
    F.give("plon:marchew", 4);
    F.give("plon:dynia", 2);
  });
  const sheet = page.locator(".farma-sheet");
  const shipbox = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "shipbox"));
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [shipbox.x - 1, shipbox.y]);
  // Stuknięcie skrzynki nic nie sprzedaje — otwiera okno z plonami i ceną.
  await clickTile(page, shipbox.x, shipbox.y);
  await expect(sheet.getByRole("heading", { name: "Skrzynka sprzedaży" })).toBeVisible();
  let state = await farm(page, () => window.SowiaFarma.state());
  expect(state.bag["plon:marchew"]).toBe(4);
  expect(state.box).toEqual({});
  await expect(sheet.locator('[data-ship="plon:marchew"]')).toBeVisible();
  await expect(sheet.locator('[data-side="skrzynka"]')).toContainText("Skrzynka jest pusta.");
  // Jeden stos do skrzynki i z powrotem („Wyjmij” — do nocy można się rozmyślić).
  await sheet.locator('[data-ship="plon:marchew"]').click();
  await expect(sheet.locator('[data-unship="plon:marchew"]')).toBeVisible();
  await expect(sheet.locator('[data-side="skrzynka"] h3')).toContainText("rano:");
  expect((await farm(page, () => window.SowiaFarma.state())).box["plon:marchew"]).toBe(4);
  await sheet.locator('[data-unship="plon:marchew"]').click();
  state = await farm(page, () => window.SowiaFarma.state());
  expect(state.bag["plon:marchew"]).toBe(4);
  expect(state.box).toEqual({});
  // „Zostaw” zamyka okno bez sprzedaży.
  await sheet.locator("[data-ship-cancel]").click();
  await expect(sheet).toHaveCount(0);
  expect((await farm(page, () => window.SowiaFarma.state())).box).toEqual({});
  // „Sprzedaj wszystkie plony” — oba stosy w skrzynce, przycisk nieaktywny (nie ma już plonów).
  await clickTile(page, shipbox.x, shipbox.y);
  await sheet.locator("[data-ship-all]").click();
  state = await farm(page, () => window.SowiaFarma.state());
  expect(state.box).toEqual({ "plon:dynia": 2, "plon:marchew": 4 });
  expect(state.bag["plon:marchew"]).toBeUndefined();
  await expect(sheet.locator("[data-ship-all]")).toBeDisabled();
  await sheet.locator("[data-ship-cancel]").click();
  // Skrzynia w domu: nasiona do skrzyni, „Fruuu” → pytanie; „Nie, zostaw” — zostają, „Fruuu!” — odlatują.
  await farm(page, () => window.SowiaFarma.enter("dom"));
  await farm(page, () => window.SowiaFarma.focus(6, 5));
  await clickTile(page, 7, 3);
  await expect(sheet.getByRole("heading", { name: "Skrzynia" })).toBeVisible();
  const seeds = (await farm(page, () => window.SowiaFarma.state())).bag["nasiona:rzodkiewka"];
  expect(seeds).toBeGreaterThan(0);
  await sheet.locator('[data-move="do-skrzyni:nasiona:rzodkiewka"]').click();
  await sheet.locator('[data-discard="nasiona:rzodkiewka"]').click();
  await expect(sheet.getByRole("heading", { name: "Fruuu?" })).toBeVisible();
  await expect(sheet.locator(".farma-discard-question")).toHaveText(
    "Czy na pewno kcesz zrupić Fruuu Nasiona: Rzodkiewka?",
  );
  await sheet.locator('[data-discard-cancel="nasiona:rzodkiewka"]').click();
  await expect(sheet.getByRole("heading", { name: "Skrzynia" })).toBeVisible();
  expect((await farm(page, () => window.SowiaFarma.state())).chest["nasiona:rzodkiewka"]).toBe(seeds);
  await sheet.locator('[data-discard="nasiona:rzodkiewka"]').click();
  await sheet.locator('[data-discard-confirm="nasiona:rzodkiewka"]').click();
  await expect(sheet.getByRole("heading", { name: "Skrzynia" })).toBeVisible();
  await expect(sheet.locator('[data-discard="nasiona:rzodkiewka"]')).toHaveCount(0);
  state = await farm(page, () => window.SowiaFarma.state());
  expect(state.chest["nasiona:rzodkiewka"]).toBeUndefined();
  expect(state.bag["nasiona:rzodkiewka"]).toBeUndefined();
  expect(errors).toEqual([]);
});
