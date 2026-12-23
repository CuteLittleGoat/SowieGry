// Sowia Farma — Przychodnia „Anty-Bul” (prośba właściciela z 2026-12-23) na telefonach: przed listem Wujka budynek jest
// zabity deskami i nic się w nim nie zapisuje, po liście — wejście z ulicy, rozmowy z lekarzami (Niekciej: „Nie kce mi
// się”), cała droga pacjenta do lekarstwa z zapisem w bazie (emulator), zabieg dnia i Karta Pacjenta.
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 60_000 });

async function openFarm(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/", project, "&ziarno=f-klin-e2e&poranek=0"), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

const farm = (page, fn, arg) => page.evaluate(fn, arg);

/** Stuknięcie kafelka prawdziwym palcem i koniec lotu Sówki — kamera najpierw obok. */
async function clickTile(page, x, y) {
  await farm(page, ([tx, ty]) => window.SowiaFarma.focus(tx, ty + 1), [x, y]);
  const box = await page.locator("[data-world]").boundingBox();
  const point = await farm(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  await page.mouse.click(box.x + point.x, box.y + point.y);
  await farm(page, () => window.SowiaFarma.settle());
}

test("Przychodnia: przed listem Wujka zabita deskami — komunikat, mapa stawia Sówkę przed drzwiami, zapis bez zmian", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  const sheet = page.locator(".farma-sheet");
  const before = await farm(page, () => window.SowiaFarma.clinic());
  expect(before.open).toBe(false);

  await page.locator("[data-map]").click();
  const place = sheet.locator('[data-place="przychodnia"]');
  await expect(place).toHaveText("Przychodnia „Anty-Bul”");
  await expect(place.locator("svg.farma-icon-svg")).toBeVisible();
  await expect(sheet.locator(".farma-places")).toContainText(
    "Wkrótce otwarcie — stoi w Sowiogrodzie zaraz za Pralnią.",
  );
  await place.click();
  await expect(sheet).toHaveCount(0);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("miasto");
  const building = await farm(page, () => window.SowiaFarma.scene().buildings.find((item) => item.kind === "clinic"));
  const owl = await farm(page, () => window.SowiaFarma.owl());
  expect([owl.tx, owl.ty]).toEqual([building.door[0], building.door[1] + 1]);

  // Stuknięcie drzwi: tylko komunikat — Sówka zostaje na ulicy, a przychodnia w zapisie jest dalej pusta.
  await clickTile(page, building.door[0], building.door[1]);
  await expect(page.locator(".sowie-toast-chip", { hasText: "wkrótce otwarcie!" })).toBeVisible();
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("miasto");
  await farm(page, () => window.SowiaFarma.enter("przychodnia"));
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("miasto");
  expect(await farm(page, () => window.SowiaFarma.clinic())).toEqual(before);
  expect(errors).toEqual([]);
});

test("Przychodnia: pacjent od składników przez drugą opinię Niekcieja do lekarstwa, zabieg za pieczątkę, zapis w bazie", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  const sheet = page.locator(".farma-sheet");
  await farm(page, () => {
    window.SowiaFarma.clinicStart("klementyna-be");
    window.SowiaFarma.enter("miasto");
  });
  const building = await farm(page, () => window.SowiaFarma.scene().buildings.find((item) => item.kind === "clinic"));
  await clickTile(page, building.door[0], building.door[1]);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("przychodnia");
  await expect(page.locator("[data-hint]")).toContainText("Dzupologa");
  const doctorAt = (id) =>
    farm(page, (who) => window.SowiaFarma.scene().objects.find((item) => item.doctor === who), id);

  // Dzupolog: czego potrzeba — brakuje kwiatów, przycisk nieczynny; po dołożeniu — oddanie składników.
  const beak = await doctorAt("dzupolog");
  await clickTile(page, beak.x, beak.y + 1);
  await expect(sheet.locator('[data-doctor="dzupolog"]')).toContainText("dr Stukpuk");
  await expect(sheet.locator('[data-clinic-give="klementyna-be"]')).toBeDisabled();
  await sheet.getByRole("button", { name: "Zamknij", exact: true }).last().click();
  await expect(sheet).toHaveCount(0);
  await farm(page, () => window.SowiaFarma.give("plon:tulipan:1", 4));
  await clickTile(page, beak.x, beak.y + 1);
  await expect(sheet.locator(".farma-case-plan")).toContainText("3 × Tulipan");
  await sheet.locator('[data-clinic-give="klementyna-be"]').click();
  await expect(sheet.locator('[data-case="klementyna-be"]')).toHaveAttribute("data-stage", "opinia");
  expect(await farm(page, () => window.SowiaFarma.state().bag["plon:tulipan:1"])).toBe(1);
  await sheet.getByRole("button", { name: "Zamknij", exact: true }).last().click();

  // Niekciej: zawsze to samo — i druga opinia gotowa.
  const lazy = await doctorAt("niekciej");
  await clickTile(page, lazy.x, lazy.y + 1);
  await expect(sheet.locator(".farma-talk-bubble")).toHaveText("Nie kce mi się");
  await expect(sheet.locator(".is-opinion")).toContainText("Klementynie");
  await sheet.getByRole("button", { name: "Zamknij", exact: true }).last().click();

  // Klementyna na ulicy: „Daj lekarstwo” — podziękowanie, Dziupaki, płatki i pieczątka.
  await farm(page, () => {
    window.SowiaFarma.enter("miasto");
    window.SowiaFarma.talkTo("klementyna");
  });
  const money = await farm(page, () => window.SowiaFarma.state().money);
  await sheet.locator('[data-give-medicine="klementyna"]').click();
  await expect(sheet.locator('[data-cured="klementyna-be"]')).toContainText("+1 pieczątka");
  expect(await farm(page, () => window.SowiaFarma.state().money)).toBe(money + 220);
  await sheet.getByRole("button", { name: "Zamknij", exact: true }).last().click();

  // Zabieg dnia za pieczątkę: działa od razu, drugiego dziś nie ma.
  await farm(page, () => {
    window.SowiaFarma.enter("przychodnia");
    window.SowiaFarma.openDoctor("piorkolog");
  });
  await sheet.locator('[data-cure-buy="pieczatka"]').click();
  await expect(sheet.locator('[data-cure="puszenie"]')).toContainText("Działa dziś!");
  await expect(sheet.locator("[data-cure-buy]")).toHaveCount(0);

  // Karta Pacjenta: pieczątka wydana, jeden wyleczony, sześciu lekarzy na liście.
  await sheet.locator('[data-clinic-card="1"]').click();
  await expect(sheet.locator("[data-stamps]")).toHaveAttribute("data-stamps", "0");
  await expect(sheet.locator(".farma-clinic")).toContainText("Wyleczeni pacjenci: 1.");
  await expect(sheet.locator(".farma-doctors li")).toHaveCount(6);
  await sheet.locator('[data-talk-doctor="oczolog"]').click();
  await expect(sheet.locator('[data-doctor="oczolog"]')).toContainText("dr Gałka");

  // Zapis w bazie (emulator): przychodnia jak w grze.
  const saved = await farm(page, () => window.SowiaFarma.clinic());
  expect([saved.open, saved.case, saved.cured, saved.stamps, saved.buff.id]).toEqual([true, null, 1, 0, "puszenie"]);
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).przychodnia : null;
    })
    .toEqual(saved);
  expect(errors).toEqual([]);
});
