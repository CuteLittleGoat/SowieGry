// Sowia Farma — Zagroda, etap Z2 (Analiza 11, rozdz. 4, 8 i 9; od 2026-12-14 w normalnej grze) na telefonach:
// tabliczka „Tu będzie zagroda” przed budową, zamówienie w Stolarni Bartka (warunek — Kuchnia w domu), rano płotek
// i miejsca na roślinki, sadzonki „Do Zagrody” w Kozim Sklepiku, sadzenie, podlewanie, pogłaskanie i zbiór stuknięciem,
// arkusz Zagrody z „Pogłaszcz wszystkie”, składniki w grupie „Z Zagrody” u Henia, Kaczeńczyk w akwarium-stawie
// w szklarni. Zagroda zapisuje się w bazie (emulator). Etap Z3: przepisy z Zagrody w sklepie dopiero przy stojącej
// Zagrodzie, rodzinny przepis kózki listem w Poranku, naleśniki z mlekiem i jajkami — dwa bonusy w Koszyku na drogę.
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 90_000 });

// Otwiera Sowią Farmę na emulatorze z ziarnem testu i czeka, aż gra i atlas będą gotowe.
async function openFarm(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/", project, "&ziarno=f-zagr-e2e&poranek=0"), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

// Kod uruchomiony w stronie gry (haki `window.SowiaFarma`).
const farm = (page, fn, arg) => page.evaluate(fn, arg);
// Kafelek `index` obszaru `areaId` (hak testowy gry).
const tileOf = (page, areaId, index) => farm(page, ([a, i]) => window.SowiaFarma.tile(a, i), [areaId, index]);

/** Stuknięcie kafelka prawdziwym palcem (zdarzenia wskaźnika) i koniec lotu Sówki — kamera najpierw obok. */
async function clickTile(page, x, y) {
  await farm(page, ([tx, ty]) => window.SowiaFarma.focus(tx, ty + 1), [x, y]);
  const box = await page.locator("[data-world]").boundingBox();
  const point = await farm(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  await page.mouse.click(box.x + point.x, box.y + point.y);
  await farm(page, () => window.SowiaFarma.settle());
}

test("Zagroda Z2: tabliczka, budowa w Stolarni, rano płotek, sadzonki, sadzenie, podlewanie, pogłaskanie, zbiór, „Pogłaszcz wszystkie”, targ, Kaczeńczyk w stawie", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  const sheet = page.locator(".farma-sheet");

  // Przed budową: tabliczka „Tu będzie zagroda” — najpierw Kuchnia w domu.
  const sign = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "penSign"));
  expect([sign.x, sign.y]).toEqual([18, 17]);
  await clickTile(page, sign.x, sign.y);
  await expect(sheet.getByRole("heading", { name: "Tu będzie zagroda" })).toBeVisible();
  await expect(sheet.locator('[data-pen="plan"]')).toContainText("Najpierw potrzebna Kuchnia w domu");
  await sheet.getByRole("button", { name: "Zamknij" }).last().click();
  await expect(sheet).toHaveCount(0);

  // Kuchnia jest — Bartek buduje Zagrodę (5000 Dziupaków + 20 dowolnych warzyw).
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setLevel("dom", 2);
    F.setMoney(50000);
    F.give("plon:marchew", 25);
  });
  await clickTile(page, sign.x, sign.y);
  await expect(sheet.locator('[data-pen="plan"]')).toContainText(
    "Zamówisz ją w Stolarni Bartka w Sowiogrodzie: 5000 Dziupaków + 20 dowolnych warzyw.",
  );
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => window.SowiaFarma.shop("stolarnia"));
  const order = sheet.locator('[data-buy="ulepszenie:zagroda"]');
  await expect(order).toBeEnabled();
  await order.click();
  await expect(page.locator("[data-live]")).toContainText("Zamówione — gotowe jutro rano!");
  let saved = await farm(page, () => window.SowiaFarma.state());
  expect(saved.pending).toEqual([{ id: "zagroda", level: 1 }]);
  expect([saved.money, saved.bag["plon:marchew"]]).toEqual([45000, 5]);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Rano: „Gotowe: Zagroda z płotkiem (4 miejsca).” i podpowiedź o sadzonkach; siatka 2 × 2.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet).toContainText("Gotowe: Zagroda z płotkiem (4 miejsca).");
  await expect(sheet).toContainText("u Klementyny w Kozim Sklepiku (grupa „Do Zagrody”)");
  await farm(page, () => window.SowiaFarma.closeSheet());
  saved = await farm(page, () => window.SowiaFarma.state());
  expect([saved.levels.zagroda, saved.areas.zagroda.w, saved.areas.zagroda.h]).toEqual([1, 2, 2]);

  // Kozi Sklepik: grupa „Do Zagrody” z sadzonkami (ikona — młoda roślinka).
  await farm(page, () => window.SowiaFarma.shop("kozy"));
  await expect(sheet.locator('[data-seed-group="zagroda"]')).toHaveText("Do Zagrody");
  await sheet.locator('[data-buy="nasiona:krowka"]').click();
  await sheet.locator('[data-buy="nasiona:kurka"]').click();
  saved = await farm(page, () => window.SowiaFarma.state());
  expect([saved.bag["nasiona:krowka"], saved.bag["nasiona:kurka"]]).toEqual([1, 1]);
  await farm(page, () => window.SowiaFarma.closeSheet());
  await expect(sheet).toHaveCount(0);

  // Sadzenie stuknięciem (sadzonka w ręku), potem podlanie i pogłaskanie — kolejne stuknięcia.
  const first = await farm(page, () => window.SowiaFarma.areaTile("zagroda", 0));
  expect(first).toEqual({ x: 19, y: 18 });
  await farm(page, () => window.SowiaFarma.pick("nasiona:krowka"));
  await clickTile(page, first.x, first.y);
  expect((await tileOf(page, "zagroda", 0)).plant).toBe("krowka");
  await clickTile(page, first.x, first.y);
  expect((await tileOf(page, "zagroda", 0)).wet).toBeGreaterThan(0);
  await clickTile(page, first.x, first.y);
  const day = (await farm(page, () => window.SowiaFarma.state())).day;
  expect((await tileOf(page, "zagroda", 0)).pet).toBe(day);
  expect((await farm(page, () => window.SowiaFarma.state())).stats.petted).toBe(1);

  // Druga roślinka (kurka) i arkusz Zagrody: stan roślinek, „Pogłaszcz wszystkie” — pogłaszcze tylko kurkę.
  await farm(page, () => window.SowiaFarma.pick("nasiona:kurka"));
  await clickTile(page, 20, 18);
  expect((await tileOf(page, "zagroda", 1)).plant).toBe("kurka");
  await clickTile(page, sign.x, sign.y);
  await expect(sheet.getByRole("heading", { name: "Zagroda z płotkiem (4 miejsca)" })).toBeVisible();
  await expect(sheet.locator('[data-pen-tile="0"]')).toContainText("Mlecz-krówka");
  await expect(sheet.locator('[data-pen-tile="0"]')).toContainText("Pogłaskana dziś.");
  await expect(sheet.locator('[data-pen-tile="1"]')).toContainText("Czeka na pogłaskanie.");
  await expect(sheet).toContainText("Wolne miejsca: 2.");
  await sheet.getByRole("button", { name: "Pogłaszcz wszystkie" }).click();
  await expect(page.locator("[data-live]")).toContainText("Pogłaskane: 1 roślinka");
  expect((await tileOf(page, "zagroda", 1)).pet).toBe(day);
  await expect(sheet.getByRole("button", { name: "Pogłaszcz wszystkie" })).toBeDisabled();
  await farm(page, () => window.SowiaFarma.closeSheet());
  await expect(sheet).toHaveCount(0);

  // Zbiór stuknięciem: Mleko do plecaka (grupa „Do kuchni”), krówka odrasta.
  await farm(page, () => window.SowiaFarma.setTile("zagroda", 0, { age: 7 }));
  await clickTile(page, first.x, first.y);
  saved = await farm(page, () => window.SowiaFarma.state());
  const milk = Object.keys(saved.bag).find((key) => key.startsWith("plon:krowka"));
  expect(milk).toBeTruthy();
  expect(saved.stats.zagroda).toBe(1);
  expect(saved.areas.zagroda.tiles[0]).toMatchObject({ plant: "krowka", age: 5, harvests: 1 });

  // Targ u Henia: składniki w grupie „Z Zagrody” (pojedynczo), „Sprzedaj wszystkie plony” ich nie rusza.
  await farm(page, () => window.SowiaFarma.shop("targ"));
  await expect(sheet.locator('[data-sell-group="zagroda"]')).toHaveText("Z Zagrody");
  await expect(sheet.locator(`[data-sell="${milk}"]`)).toBeVisible();
  await sheet.getByRole("button", { name: "Sprzedaj wszystkie plony" }).click();
  expect((await farm(page, () => window.SowiaFarma.state())).bag[milk]).toBe(1);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Kaczeńczyk w akwarium-stawie w szklarni: sadzenie stuknięciem i pogłaskanie (staw zawsze mokry).
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setLevel("szklarnia", 2);
    F.setLevel("akwarium", 1);
    F.give("nasiona:kaczuszka", 1);
    F.enter("szklarnia");
  });
  const pond = await farm(page, () => window.SowiaFarma.scene().slots.find((slot) => slot.areaId === "staw"));
  await farm(page, () => window.SowiaFarma.pick("nasiona:kaczuszka"));
  await clickTile(page, pond.x, pond.y);
  expect((await tileOf(page, "staw", 0)).plant).toBe("kaczuszka");
  await clickTile(page, pond.x, pond.y);
  expect((await tileOf(page, "staw", 0)).pet).toBe(day);
  await farm(page, () => window.SowiaFarma.leave());

  // Zapis w bazie: Zagroda z krówką i kurką, liczniki, Kaczeńczyk w stawie. Czekamy na zapis z pogłaskanym
  // Kaczeńczykiem (wcześniejszy zapis automatyczny po samym posadzeniu ma już Kaczeńczyka, ale 2 pogłaskania).
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      const saved = doc?.state ? JSON.parse(doc.state) : null;
      return saved ? [saved.areas.staw?.slots?.[0]?.plant ?? null, saved.stats.petted] : null;
    })
    .toEqual(["kaczuszka", 3]);
  const doc = JSON.parse((await readDoc(project, "sowiegry/profil/sowiegry_gry/farma")).state);
  expect(doc.levels.zagroda).toBe(1);
  expect(doc.areas.zagroda.tiles.map((tile) => tile.plant || null)).toEqual(["krowka", "kurka", null, null]);
  expect([doc.stats.zagroda, doc.stats.petted]).toEqual([1, 3]);
  expect(errors).toEqual([]);
});

test("Zagroda Z3: przepis na naleśniki u Klementyny dopiero przy Zagrodzie, list kózki z rodzinnym przepisem, gotowanie, Koszyk na drogę z dwoma bonusami", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  const sheet = page.locator(".farma-sheet");
  const toastChip = (text) => page.locator(".sowie-toast-chip", { hasText: text }).first();
  // Kuchnia w domu, 4 kwiatki przyjaźni ze Sprężynką — bez Zagrody przepisów z Zagrody jeszcze nie ma.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setLevel("dom", 2);
    F.setMoney(50000);
    F.befriend("sprezynka", 20);
  });
  await farm(page, () => window.SowiaFarma.shop("kozy"));
  await expect(sheet.locator('[data-recipe-offer="zupaDyniowa"]')).toBeVisible();
  await expect(sheet.locator('[data-recipe-offer="nalesniki"]')).toHaveCount(0);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Zagroda stoi — Naleśniki (600) i Pierogi z serem (800) w Kozim Sklepiku.
  await farm(page, () => window.SowiaFarma.setLevel("zagroda", 1));
  await farm(page, () => window.SowiaFarma.shop("kozy"));
  const offer = sheet.locator('[data-recipe-offer="nalesniki"]');
  await expect(offer).toContainText("Przepis: Naleśniki");
  await expect(offer).toContainText("Na wyprawę: Serduszko, Szybkość");
  await expect(offer).toContainText("600 Dziupaków");
  await expect(sheet.locator('[data-recipe-offer="pierogiZSerem"]')).toContainText("800 Dziupaków");
  await offer.locator('[data-buy-recipe="nalesniki"]').click();
  await expect(toastChip("Nowy przepis: Naleśniki")).toBeVisible({ timeout: 12000 });
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Rano: list od Sprężynki z rodzinnym przepisem (obok listów za progi przyjaźni).
  await farm(page, () => window.SowiaFarma.sleep());
  const card = sheet.locator('[data-friend-letter="przepis:skocznePlacuszki"]');
  await expect(card.locator(".farma-letter-title")).toHaveText("List od Sprężynki");
  await expect(card).toContainText("Skoczne placuszki");
  await expect(card).toContainText("W kopercie: rodzinny przepis — Skoczne placuszki (już w Książce kucharskiej).");
  await expect(card.locator(".farma-letter-leaf")).toHaveCount(0);
  await expect(sheet.locator('.farma-friend-letter-line[data-who="sprezynka"]')).toBeVisible();
  await sheet.getByRole("button", { name: "Do pracy!" }).click();
  await expect(sheet).toHaveCount(0);
  let state = await farm(page, () => window.SowiaFarma.state());
  expect(state.kitchen.recipes).toEqual(expect.arrayContaining(["nalesniki", "skocznePlacuszki"]));

  // Gotowanie: mleko ★★★ i 2 jajka ★★ → Naleśniki ★★ z dwoma bonusami.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.give("plon:krowka:3", 1);
    F.give("plon:kurka:2", 2);
    F.give("kuchnia:maka", 1);
    F.enter("dom");
  });
  const stove = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "stove"));
  await clickTile(page, stove.x, stove.y);
  await expect(sheet.getByRole("heading", { name: "Kuchnia", exact: true })).toBeVisible();
  const recipe = sheet.locator('[data-recipe="nalesniki"]');
  await expect(recipe).toHaveAttribute("data-can", "1");
  await expect(recipe).toContainText("Na wyprawę — Serduszko: +½ serduszka · Szybkość: +10% szybkości");
  await recipe.locator("[data-cook]").click();
  await expect(toastChip("Ugotowane: Naleśniki")).toBeVisible({ timeout: 12000 });
  state = await farm(page, () => window.SowiaFarma.state());
  expect(state.bag["danie:nalesniki:2"]).toBe(1);
  // Książka kucharska: grupa „Dania z Zagrody”, rodzinny przepis kózki z podpowiedzią.
  await sheet.locator("[data-cookbook]").click();
  await expect(sheet.locator('[data-recipe-group="zagroda"]')).toHaveText("Dania z Zagrody");
  await expect(sheet.locator('[data-book="skocznePlacuszki"]')).toHaveAttribute("data-known", "1");
  await expect(sheet.locator('[data-book="turboKoktajl"]')).toContainText(
    "Rodzinny przepis Turbo — list za 4 kwiatki przyjaźni, gdy stoi Zagroda",
  );
  await farm(page, () => {
    window.SowiaFarma.closeSheet();
    window.SowiaFarma.leave();
  });

  // Koszyk na drogę w Przedsionku: Naleśniki ★★ — oba bonusy.
  await farm(page, () => {
    window.SowiaFarma.setDay(31);
    window.SowiaFarma.enterMine();
  });
  await sheet.locator('[data-mine-class="wojowniczka"]').click();
  await sheet.locator('[data-mine-change="meal"]').click();
  await expect(sheet.getByRole("heading", { name: "Koszyk na drogę" })).toBeVisible();
  const meal = sheet.locator('[data-meal-option="danie:nalesniki:2"]');
  await expect(meal).toContainText("Serduszko: +½ serduszka · Szybkość: +10% szybkości");
  await sheet.locator('[data-meal-pick="danie:nalesniki:2"]').click();
  await expect(sheet.locator("[data-mine-meal]")).toContainText("Koszyk na drogę: Naleśniki");
  expect((await farm(page, () => window.SowiaFarma.mine())).meal).toBe("danie:nalesniki:2");

  // Zapis w bazie (emulator): oba przepisy i danie.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).kitchen?.recipes?.includes("skocznePlacuszki") : false;
    })
    .toBe(true);
  expect(errors).toEqual([]);
});
