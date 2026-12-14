// Sowia Farma — Zagroda, etap Z2 (Analiza 11, rozdz. 4, 8 i 9; od 2026-12-14 w normalnej grze) na telefonach:
// tabliczka „Tu będzie zagroda” przed budową, zamówienie w Stolarni Bartka (warunek — Kuchnia w domu), rano płotek
// i miejsca na roślinki, sadzonki „Do Zagrody” w Kozim Sklepiku, sadzenie, podlewanie, pogłaskanie i zbiór stuknięciem,
// arkusz Zagrody z „Pogłaszcz wszystkie”, składniki w grupie „Z Zagrody” u Henia, Kaczeńczyk w akwarium-stawie
// w szklarni. Zagroda zapisuje się w bazie (emulator).
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 90_000 });

async function openFarm(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/", project, "&ziarno=f-zagr-e2e&poranek=0"), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

const farm = (page, fn, arg) => page.evaluate(fn, arg);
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

  // Zapis w bazie: Zagroda z krówką i kurką, liczniki, Kaczeńczyk w stawie.
  await farm(page, () => window.SowiaFarma.saveNow());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? (JSON.parse(doc.state).areas.staw?.slots?.[0]?.plant ?? null) : null;
    })
    .toBe("kaczuszka");
  const doc = JSON.parse((await readDoc(project, "sowiegry/profil/sowiegry_gry/farma")).state);
  expect(doc.levels.zagroda).toBe(1);
  expect(doc.areas.zagroda.tiles.map((tile) => tile.plant || null)).toEqual(["krowka", "kurka", null, null]);
  expect([doc.stats.zagroda, doc.stats.petted]).toEqual([1, 3]);
  expect(errors).toEqual([]);
});
