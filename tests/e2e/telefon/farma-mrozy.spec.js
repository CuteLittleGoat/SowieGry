// Sowia Farma — mrozy (Analiza 14, etap M1) na telefonach: rano 24. dnia jesieni list Wujka „Idą mrozy” z dwoma
// Słomianymi kapturkami, Kozi Sklepik z grupą „Na mróz”, śnieżynka przy nasionach roślin zimujących, kapturek na
// roślinie (z paska, stuknięciem grządki), notka o mrozie w prognozie, ostrzeżenie w oknie „Kończysz dzień?”, rano
// po mroźnej nocy linijka „Mróz w nocy” na karcie „Poranek” (roślina pod kapturkiem i zimująca przetrwały) i zapis
// mrozów w dokumencie gry. Testy nie czekają na klatki — używają haków `window.SowiaFarma`.
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 90_000 });

// Otwiera Sowią Farmę na emulatorze (nowa farma z ziarnem testu, bez karty „Poranek” na starcie).
async function openFarm(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/", project, "&ziarno=f-mroz-e2e&poranek=0"), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

// Kod uruchomiony w stronie gry (haki `window.SowiaFarma`).
const farm = (page, fn, arg) => page.evaluate(fn, arg);
const tileOf = (page, areaId, index) => farm(page, ([a, i]) => window.SowiaFarma.tile(a, i), [areaId, index]);

// Stuknięcie palcem kafelka świata (x, y) — Sówka najpierw obok (kamera nad nią), potem koniec ruchu (`settle`).
async function clickTile(page, x, y, { from = [x, y + 1] } = {}) {
  await farm(page, ([fx, fy]) => window.SowiaFarma.focus(fx, fy), from);
  const box = await page.locator("[data-world]").boundingBox();
  const point = await farm(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  await page.mouse.click(box.x + point.x, box.y + point.y);
  await farm(page, () => window.SowiaFarma.settle());
}

// Zamyka kartę „Poranek” przyciskiem „Do pracy!”.
async function closeMorning(page) {
  await page.getByRole("button", { name: "Do pracy!" }).click();
  await expect(page.locator(".farma-sheet")).toHaveCount(0);
}

test("Mrozy M1: list „Idą mrozy”, kapturek w Kozim Sklepiku i na roślinie, ostrzeżenia, mróz w nocy i zapis", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  // 23. dzień jesieni → noc → rano 24. dnia list Wujka z dwoma kapturkami.
  await farm(page, () => window.SowiaFarma.setDay(79));
  await farm(page, () => window.SowiaFarma.sleep());
  const letter = page.locator('.farma-letter[data-letter="list-mroz"]');
  await expect(letter.locator("h3")).toHaveText("Idą mrozy");
  await expect(letter).toContainText("W kopercie: 2 × Słomiany kapturek");
  await closeMorning(page);
  expect(await farm(page, () => window.SowiaFarma.state().frost)).toEqual({ warned: 80, frozen: 0 });
  expect(await farm(page, () => window.SowiaFarma.state().bag["okrycie:kapturek"])).toBe(2);

  // Kozi Sklepik: grupa „Na mróz” ze Słomianym kapturkiem za 15 Dziupaków, śnieżynka przy kapuście.
  await farm(page, () => window.SowiaFarma.setMoney(500));
  expect(await farm(page, () => window.SowiaFarma.shop("kozy"))).toBe(true);
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.locator('[data-seed-group="okrycia"]')).toHaveText("Na mróz");
  const offer = (key) => sheet.locator(".farma-item", { has: page.locator(`[data-buy="${key}"]`) });
  const cover = offer("okrycie:kapturek");
  await expect(cover).toContainText("Słomiany kapturek");
  await expect(cover).toContainText("15");
  await expect(offer("nasiona:kapusta").locator("[data-winter]")).toHaveAttribute("aria-label", "przetrwa zimę");
  await expect(offer("nasiona:dynia").locator("[data-winter]")).toHaveCount(0);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Dwa pomidory i kapusta na polu; kapturek z paska na pierwszy pomidor.
  await farm(page, () => {
    const F = window.SowiaFarma;
    const grown = { t: "grzadka", age: 2, harvests: 0, sown: 60, wet: 1 };
    F.setTile("pole", 12, { ...grown, plant: "pomidor" });
    F.setTile("pole", 13, { ...grown, plant: "pomidor" });
    F.setTile("pole", 14, { ...grown, plant: "kapusta" });
    F.pick("okrycie:kapturek");
  });
  expect((await farm(page, () => window.SowiaFarma.act("pole", 14))).reason).toBe("kapturek-zbedny");
  await expect(page.locator(".sowie-toast-chip", { hasText: "przetrwa zimę bez kapturka" }).last()).toBeVisible();
  expect((await farm(page, () => window.SowiaFarma.act("pole", 12))).ok).toBe(true);
  expect((await tileOf(page, "pole", 12)).cover).toBe(1);
  expect(await farm(page, () => window.SowiaFarma.state().bag["okrycie:kapturek"])).toBe(1);

  // Ostatni dzień jesieni: prognoza mówi, kiedy mróz.
  await farm(page, () => window.SowiaFarma.setDay(84));
  await page.locator("[data-weather-icon]").click();
  await expect(page.locator("[data-frost]")).toHaveText(
    "Pierwszy mróz: zima jutro, a mróz przyjdzie w noc po jej pierwszym dniu.",
  );
  await farm(page, () => window.SowiaFarma.closeSheet());

  // 1. dzień zimy: łóżko → „Kończysz dzień?” z ostrzeżeniem o drugim pomidorze.
  await farm(page, () => window.SowiaFarma.setDay(85));
  await farm(page, () => window.SowiaFarma.focus(3, 20));
  await clickTile(page, 3, 19);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("dom");
  await clickTile(page, 0, 4);
  await expect(page.getByRole("heading", { name: "Kończysz dzień?" })).toBeVisible();
  await expect(page.locator(".farma-sleep")).toContainText("Tej nocy mróz: 1 roślina nie przetrwa (Pomidor)");
  await page.locator(".farma-sheet").getByRole("button", { name: "Śpij", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Poranek · Dzień 86 · Zima" })).toBeVisible({ timeout: 10_000 });
  await expect(page.locator(".farma-morning")).toContainText("Mróz w nocy: zmarzła 1 roślina (Pomidor).");
  expect((await tileOf(page, "pole", 13)).plant).toBeUndefined();
  expect((await tileOf(page, "pole", 12)).plant).toBe("pomidor");
  expect((await tileOf(page, "pole", 14)).plant).toBe("kapusta");
  await closeMorning(page);

  // Zapis: mrozy i kapturek w dokumencie gry `farma`.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      const saved = doc?.state ? JSON.parse(doc.state) : null;
      return saved ? [saved.frost?.warned, saved.frost?.frozen, saved.areas.pole.tiles[12]?.cover] : null;
    })
    .toEqual([80, 1, 1]);
  expect(errors).toEqual([]);
});
