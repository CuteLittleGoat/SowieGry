// Sowia Farma — Kuchnia, etap KU2 (Analiza 10, rozdz. 4 i 7.1; od 2026-12-14 w normalnej grze) na telefonach: po
// zbudowaniu Kuchni rano przychodzi list od Wujka Romana z Zeszytem z przepisami, stuknięcie kuchenki w domu otwiera
// arkusz „Kuchnia” (karty przepisów, znaczki składników, „Gotuj”, „×5”, „Ile się da”, przełącznik „Najlepsze
// składniki”, Książka kucharska), składniki idą z plecaka, a czego brak — ze skrzyni, dania lądują w plecaku, Henio
// je kupuje, a mąka i cukier są w Kozim Sklepiku. Kuchnia zapisuje się w bazie (emulator).
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 90_000 });

async function openFarm(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/", project, "&ziarno=f-kuch-e2e&poranek=0"), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

const farm = (page, fn, arg) => page.evaluate(fn, arg);

/** Stuknięcie kafelka prawdziwym palcem (zdarzenia wskaźnika) i koniec lotu Sówki. */
async function clickTile(page, x, y) {
  const box = await page.locator("[data-world]").boundingBox();
  const point = await farm(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  await page.mouse.click(box.x + point.x, box.y + point.y);
  await farm(page, () => window.SowiaFarma.settle());
}

test("Kuchnia KU2: list z Zeszytem, kuchenka w domu, gotowanie z plecaka i skrzyni, ×5, Ile się da, Książka kucharska, sprzedaż u Henia, mąka w Kozim Sklepiku", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  const sheet = page.locator(".farma-sheet");
  const toastChip = (text) => page.locator(".sowie-toast-chip", { hasText: text }).first();

  // Kuchnia w domu (trzecia rozbudowa) — rano list od Wujka z Zeszytem: dwa przepisy na start.
  await farm(page, () => window.SowiaFarma.setLevel("dom", 2));
  expect((await farm(page, () => window.SowiaFarma.kitchen())).notebook).toBe(false);
  await farm(page, () => window.SowiaFarma.sleep());
  const letter = sheet.locator('[data-letter="list-zeszyt"]');
  await expect(letter.locator("h3")).toHaveText("Zeszyt z przepisami");
  await expect(letter.locator(".farma-gift")).toHaveText(
    "W kopercie: Zeszyt z przepisami — Zupa jarzynowa i Sałatka wiosenna",
  );
  await sheet.getByRole("button", { name: "Do pracy!" }).click();
  await expect(sheet).toHaveCount(0);
  const kitchen = await farm(page, () => window.SowiaFarma.kitchen());
  expect(kitchen.notebook).toBe(true);
  expect(kitchen.recipes).toEqual(["zupaJarzynowa", "salatkaWiosenna"]);

  // Składniki: 2 marchewki w plecaku, 22 w skrzyni (razem 8 zup po 3 warzywa).
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.give("plon:marchew", 2);
    F.giveChest("plon:marchew", 22);
    F.enter("dom");
  });
  // Stuknięcie kuchenki w pokoju Kuchnia — arkusz „Kuchnia”.
  const stove = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "stove"));
  expect([stove.x, stove.y]).toEqual([22, 3]);
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y + 1), [stove.x, stove.y]);
  await clickTile(page, stove.x, stove.y);
  await expect(sheet.getByRole("heading", { name: "Kuchnia", exact: true })).toBeVisible();
  await expect(sheet.locator("[data-recipe]")).toHaveCount(2);
  const soup = sheet.locator('[data-recipe="zupaJarzynowa"]');
  await expect(soup).toHaveAttribute("data-can", "8");
  await expect(soup.locator('[data-ingredient="kategoria:warzywo"]')).toContainText("dowolne warzywo 3/3");
  await expect(soup).toContainText("Na wyprawę — Serduszko: +½ serduszka");
  await expect(soup).toContainText("Henio płaci: 75 Dziupaków");
  // Sałatka wiosenna — brak sałaty i rzodkiewek: szare znaczki, „Gotuj” wyłączone.
  const salad = sheet.locator('[data-recipe="salatkaWiosenna"]');
  await expect(salad.locator(".farma-chip.is-missing")).toHaveCount(2);
  await expect(salad.locator("[data-cook]")).toBeDisabled();

  // „Gotuj”: 2 marchewki z plecaka i 1 ze skrzyni — zupa w plecaku, karta podskakuje.
  await soup.locator("[data-cook]").click();
  await expect(toastChip("Ugotowane: Zupa jarzynowa")).toBeVisible({ timeout: 12000 });
  await expect(sheet.locator('[data-recipe="zupaJarzynowa"]')).toHaveClass(/is-cooked/);
  let state = await farm(page, () => window.SowiaFarma.state());
  expect(state.bag["danie:zupaJarzynowa"]).toBe(1);
  expect(state.bag["plon:marchew"]).toBeUndefined();
  expect(state.chest["plon:marchew"]).toBe(21);
  // „×5” i „Ile się da” (zostały 2 zupy).
  await sheet.locator('[data-cook5="zupaJarzynowa"]').click();
  await expect(sheet.locator('[data-recipe="zupaJarzynowa"]')).toHaveAttribute("data-can", "2");
  await sheet.locator('[data-cook-all="zupaJarzynowa"]').click();
  await expect(sheet.locator('[data-recipe="zupaJarzynowa"]')).toHaveAttribute("data-can", "0");
  state = await farm(page, () => window.SowiaFarma.state());
  expect(state.bag["danie:zupaJarzynowa"]).toBe(8);
  expect(state.chest["plon:marchew"]).toBeUndefined();
  expect(state.kitchen.cooked.zupaJarzynowa).toBe(8);
  expect(state.stats.cooked).toBe(8);

  // Przełącznik „Najlepsze składniki” — zapisany w ustawieniach Farmy.
  await sheet.locator("[data-best-first]").click();
  await expect(sheet.locator("[data-best-first]")).toHaveAttribute("data-best-first", "0");
  expect((await farm(page, () => window.SowiaFarma.state())).prefs.bestFirst).toBe(false);
  // Książka kucharska: 28 przepisów, 2 znane, nieznane z podpowiedzią „skąd”.
  await sheet.locator("[data-cookbook]").click();
  await expect(sheet.getByRole("heading", { name: "Książka kucharska" })).toBeVisible();
  await expect(sheet.locator("[data-book]")).toHaveCount(28);
  await expect(sheet.locator('[data-known="1"]')).toHaveCount(2);
  await expect(sheet.locator('[data-book="barszcz"]')).toContainText("Klementyna (Kozi Sklepik) · 400 Dziupaków");
  await sheet.getByRole("button", { name: "Wróć do kuchni" }).click();
  await expect(sheet.getByRole("heading", { name: "Kuchnia", exact: true })).toBeVisible();
  await sheet.locator("[data-modal-actions]").getByRole("button", { name: "Zamknij" }).click();
  await expect(sheet).toHaveCount(0);

  // Henio kupuje dania (75 Dziupaków za zupę ★); „Sprzedaj wszystko” dań nie rusza.
  const money = await farm(page, () => window.SowiaFarma.state().money);
  await farm(page, () => window.SowiaFarma.shop("targ"));
  await sheet.locator('[data-sell="danie:zupaJarzynowa"]').click();
  state = await farm(page, () => window.SowiaFarma.state());
  expect(state.money).toBe(money + 75);
  expect(state.bag["danie:zupaJarzynowa"]).toBe(7);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Kozi Sklepik: grupa „Do kuchni” — mąka i cukier po 8 Dziupaków.
  await farm(page, () => window.SowiaFarma.shop("kozy"));
  await expect(sheet.locator('[data-seed-group="kuchnia"]')).toHaveText("Do kuchni");
  await sheet.locator('[data-buy="kuchnia:maka"]').click();
  state = await farm(page, () => window.SowiaFarma.state());
  expect(state.bag["kuchnia:maka"]).toBe(1);
  expect(state.money).toBe(money + 75 - 8);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Zapis w bazie (emulator): kuchnia, przełącznik i dania w plecaku.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).kitchen?.cooked?.zupaJarzynowa : null;
    })
    .toBe(8);
  const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
  const saved = JSON.parse(doc.state);
  expect(saved.kitchen.recipes).toEqual(["zupaJarzynowa", "salatkaWiosenna"]);
  expect(saved.prefs.bestFirst).toBe(false);
  expect(saved.bag["danie:zupaJarzynowa"]).toBe(7);
  expect(errors).toEqual([]);
});
