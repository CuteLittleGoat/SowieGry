// Sowia Farma (Analiza 8, etap F2 — podgląd bez zapisu) na telefonach: start (Poranek z listem cioci, HUD, pasek,
// kafelek ≥ 40 px, nic nie wychodzi poza ekran), stuknięcie i przeciąganie palcem po grządkach (przekop, siew,
// podlewanie), sen („Kończysz dzień?” → noc → Poranek, wzrost, deszcz podlewa pole), zbiór i miasteczko (targ, Kozi
// Sklepik, Warsztat — konewka gotowa rano), gołąb i dziki („Hu-hu!”), dom (doniczka stoi dnem na desce — uwaga D1a,
// gałąź do spania), klawiatura, licznik ?perf=1 i grafiki F3 (pole, ogród, rozbudowa domu, szklarni i płotu). Testy nie
// czekają na klatki — używają haków `window.SowiaFarma` (settle, focus, setTile…). Bramka zapisu: po nocy w bazie
// (emulator) nie ma dokumentu `farma`.
const { test, expect, waitForCloud, watchErrors, swipe } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 60_000 });

async function openFarm(page, testInfo, extra = "") {
  const project = uniqueProject(testInfo);
  await page.goto(cloudUrl("/SowiaFarma/", project, `&ziarno=f-e2e01${extra}`), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
  return project;
}

async function closeMorning(page) {
  await expect(page.getByRole("heading", { name: /^Poranek · Dzień \d+/ })).toBeVisible();
  await page.getByRole("button", { name: "Do pracy!" }).click();
  await expect(page.locator(".farma-sheet")).toHaveCount(0);
}

const farm = (page, fn, arg) => page.evaluate(fn, arg);
const tileOf = (page, areaId, index) => farm(page, ([a, i]) => window.SowiaFarma.tile(a, i), [areaId, index]);

// Środek kafelka świata (x, y) w oknie — po ustawieniu kamery na Sówce obok (hak `focus`).
async function tilePoint(page, x, y) {
  const box = await page.locator("[data-world]").boundingBox();
  const point = await farm(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  return { x: box.x + point.x, y: box.y + point.y };
}

async function clickTile(page, x, y) {
  const point = await tilePoint(page, x, y);
  await page.mouse.click(point.x, point.y);
  await farm(page, () => window.SowiaFarma.settle());
}

// Przeciągnięcie palcem po kafelkach od (x0, y) do (x1, y) — zdarzenia wskaźnika jak prawdziwy palec.
async function dragRow(page, x0, x1, y) {
  await swipe(page, await tilePoint(page, x0, y), await tilePoint(page, x1, y), 16);
  await farm(page, () => window.SowiaFarma.settle());
}

test("Sowia Farma: start — Poranek z listem cioci, HUD i pasek w oknie, kafelek ≥ 40 px, bez zapisu w bazie", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = await openFarm(page, testInfo);
  await expect(page.locator(".farma-letter h3")).toHaveText("Kochana Sówko!");
  await closeMorning(page);
  expect(await farm(page, () => window.SowiaFarma.preview())).toBe(true);
  // Notka „Podgląd…” — w pionie; telefon poziomo ma mało wysokości, więc notkę chowa.
  const portrait = page.viewportSize().height > page.viewportSize().width;
  await expect(page.locator("[data-preview]")).toBeVisible({ visible: portrait });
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
  // Bramka zapisu: noc w podglądzie nie zapisuje farmy w bazie.
  await farm(page, () => window.SowiaFarma.sleep());
  await closeMorning(page);
  expect(await readDoc(project, "sowiegry/profil/sowiegry_gry/farma")).toBeNull();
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
  expect(state.bag["nasiona:rzodkiewka"]).toBe(11);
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
  await clickTile(page, 3, 19);
  await expect(page.getByRole("heading", { name: "Dom" })).toBeVisible();
  await page.getByRole("button", { name: "Śpij (Łóżko)" }).click();
  await expect(page.getByRole("heading", { name: "Kończysz dzień?" })).toBeVisible();
  await expect(page.locator(".farma-sleep")).toContainText("Niepodlane: 2 rośliny");
  await page.locator(".farma-sheet").getByRole("button", { name: "Śpij", exact: true }).click();
  await expect(page.locator("[data-night]")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Poranek · Dzień 2 · Wiosna" })).toBeVisible({ timeout: 10_000 });
  await expect(page.locator(".farma-morning")).toContainText("Urosła 1 roślina.");
  expect((await tileOf(page, "pole", 12)).age).toBe(1);
  expect((await tileOf(page, "pole", 13)).age).toBe(0);
  expect((await tileOf(page, "pole", 13)).plant).toBe("rzodkiewka");
  await page.getByRole("button", { name: "Do pracy!" }).click();
  // Dzień 3 zawsze deszczowy (samouczek): rano całe pole mokre.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(page.locator(".farma-morning")).toContainText("Dziś: deszcz");
  expect((await tileOf(page, "pole", 13)).wet).toBe(1);
  await page.getByRole("button", { name: "Do pracy!" }).click();
  await expect(page.locator("[data-weather-icon]")).toHaveText("🌧️");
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
  await page.locator("[data-map]").click();
  await page.locator('[data-place="miasteczko"]').click();
  await expect(page.getByRole("heading", { name: "Sowiogród" })).toBeVisible();
  // Warsztat: miedziana konewka za Dziupaki i 10 dowolnych warzyw — gotowa następnego ranka.
  await page.locator('[data-shop="warsztat"]').click();
  await page.locator('[data-buy="ulepszenie:konewka"]').click();
  await expect(page.locator('[data-buy="ulepszenie:konewka"]')).toBeDisabled();
  expect(await farm(page, () => window.SowiaFarma.state().pending)).toEqual([{ id: "konewka", level: 1 }]);
  await page.getByRole("button", { name: "Wróć do Sowiogrodu" }).click();
  // Targ: „Sprzedaj wszystkie plony”.
  await page.locator('[data-shop="targ"]').click();
  const before = await farm(page, () => window.SowiaFarma.state().money);
  await page.getByRole("button", { name: "Sprzedaj wszystkie plony" }).click();
  const after = await farm(page, () => window.SowiaFarma.state());
  expect(after.money).toBeGreaterThan(before);
  expect(Object.keys(after.bag).some((key) => key.startsWith("plon:"))).toBe(false);
  await page.getByRole("button", { name: "Wróć do Sowiogrodu" }).click();
  // Kozi Sklepik: 5 nasion marchwi.
  await page.locator('[data-shop="kozy"]').click();
  await page.locator('[data-buy5="nasiona:marchew"]').click();
  expect(await farm(page, () => window.SowiaFarma.state().bag["nasiona:marchew"])).toBe(5);
  await page.getByRole("button", { name: "Wróć do Sowiogrodu" }).click();
  await page.getByRole("button", { name: "Wróć na farmę" }).click();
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
  await farm(page, () => window.SowiaFarma.focus(12, 6));
  await clickTile(page, 13, 4);
  pests = await farm(page, () => window.SowiaFarma.pests());
  expect(pests.boars).toBeNull();
  expect(pests.shooed.boars).toBe(1);
  expect(errors).toEqual([]);
});

test("Sowia Farma: dom — Monstera cioci stoi dnem doniczki na desce (D1a), podlanie, gałąź do spania z Gniazdka", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, testInfo, "&poranek=0");
  await farm(page, () => window.SowiaFarma.focus(3, 20));
  await clickTile(page, 3, 19);
  const slot = page.locator('[data-slot="dom:0"]');
  await expect(slot).toContainText("Monstera");
  // Najniższy rysowany piksel roślinki (dno doniczki) = górna krawędź deski (dolne 14 px pola) z dokładnością 1,5 px.
  const gap = await slot.evaluate((node) => {
    const canvas = node.querySelector("canvas");
    const box = canvas.getBoundingClientRect();
    const data = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
    let lowest = -1;
    for (let row = canvas.height - 1; row >= 0 && lowest < 0; row -= 1) {
      for (let column = 0; column < canvas.width; column += 1) {
        if (data[(row * canvas.width + column) * 4 + 3] > 40) {
          lowest = row;
          break;
        }
      }
    }
    const bottom = box.top + ((lowest + 1) * box.height) / canvas.height;
    return bottom - (node.getBoundingClientRect().bottom - 14);
  });
  expect(Math.abs(gap)).toBeLessThanOrEqual(1.5);
  await slot.click();
  expect((await tileOf(page, "dom", 0)).wet).toBe(3);
  await expect(page.locator('[data-slot="dom:0"]')).toContainText("💧");
  await page.getByRole("button", { name: "Zamknij" }).click();
  // Przytulne Gniazdko (od Rangi 1): gałąź do spania zamiast łóżka.
  await farm(page, () => {
    window.SowiaFarma.setHearts(3);
    window.SowiaFarma.setMoney(500);
  });
  await page.locator("[data-map]").click();
  await page.locator('[data-place="miasteczko"]').click();
  await page.locator('[data-shop="gniazdko"]').click();
  await page.locator('[data-buy="spanie:galaz"]').click();
  expect(await farm(page, () => window.SowiaFarma.state().decor.spanie)).toBe("spanie:galaz");
  await page.getByRole("button", { name: "Wróć do Sowiogrodu" }).click();
  await page.getByRole("button", { name: "Wróć na farmę" }).click();
  await clickTile(page, 3, 19);
  await expect(page.getByRole("button", { name: "Śpij (Gałąź do spania)" })).toBeVisible();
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
