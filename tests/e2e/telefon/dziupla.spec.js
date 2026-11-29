// Sowia Dziupla — podgląd `dziupla.html` (Analiza 7, D2) i „Doładuj Wypluffki” (Analiza 7b, W3) na telefonie,
// emulator Firestore. Dziupla otwierana w nowej karcie (WebKit zgłasza przerwane przejściem zapytania kanału
// Firestore jako błędy strony — jak w rekordy.spec.js).
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

async function openDziupla(context, project) {
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(cloudUrl("/dziupla.html", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaDziupla?.atlas?.ready?.());
  return { page, errors };
}

test("Sowia Dziupla (podgląd): przycisk w ustawieniach, tablica z grami, doniczka stoi na półce, Więcej (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await page.goto(cloudUrl("/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.getByRole("tab", { name: "Sowa" }).tap();
  await expect(page.locator("[data-dziupla-preview]")).toHaveAttribute("href", "dziupla.html");
  await expect(page.locator("[data-dziupla-preview]")).toHaveText("Wypróbuj Sowią Dziuplę");

  const { page: dziupla, errors } = await openDziupla(page.context(), project);
  await page.close();
  await expect(dziupla.locator("[data-dz-cards] .game-card")).toHaveCount(6);
  const first = dziupla.locator("[data-dz-cards] .game-card").first();
  await expect(first.locator("[data-play]")).toHaveAttribute("href", "SowiaUcieczka/");
  // Nic nie wystaje poza szerokość telefonu.
  expect(await dziupla.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // Półka: 3 miejsca, Monstera z Sowich Ogrodów na 1.; doniczka stoi dolną krawędzią na desce (uwaga D1a).
  await expect(dziupla.locator("[data-dz-shelf-slots] .dz-slot")).toHaveCount(3);
  const shelf = await dziupla.evaluate(() => ({
    slots: window.SowiaDziupla.shelf(),
    board: window.SowiaDziupla.board(),
  }));
  expect(shelf.slots[0].id).toBe("ogrody:monstera");
  expect(Math.abs(shelf.slots[0].canvas.bottom - shelf.board.top)).toBeLessThanOrEqual(1);
  expect(Math.abs(shelf.slots[0].pot.bottom - shelf.slots[0].canvasHeight)).toBeLessThanOrEqual(0.5);
  expect(shelf.slots[1].id).toBe(null);

  // Sówka: stuknięcie zmienia dymek; „Dekoruj” — zapowiedź; „Więcej” — powrót do zwykłego menu.
  const bubble = dziupla.locator("[data-dz-bubble]");
  const before = await bubble.textContent();
  await dziupla.locator("[data-dz-owl]").tap();
  await expect(bubble).not.toHaveText(before);
  await dziupla.locator('[data-dz-nav="dekoruj"]').tap();
  await expect(dziupla.getByRole("dialog", { name: "Dekorator Dziupli" })).toBeVisible();
  await dziupla.getByRole("button", { name: "Hu-hu!" }).tap();
  await dziupla.locator('[data-dz-nav="wiecej"]').tap();
  const more = dziupla.getByRole("dialog", { name: "Więcej" });
  await expect(more.getByRole("link", { name: "Wróć do zwykłego menu" })).toHaveAttribute("href", "index.html");
  await more.getByRole("button", { name: "Zamknij" }).last().tap();
  expect(errors).toEqual([]);
});

test("Doładuj Wypluffki: pakiety, karta i BLIK wyszarzone, dowód wpłaty dla Koziego Admina, warianty według kwoty, kolejka (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 500,
    doladowano: 500,
    wydano: 0,
    kupione: {},
  });
  const { page: dziupla, errors } = await openDziupla(page.context(), project);
  await page.close();
  await expect(dziupla.locator("[data-dz-saldo]")).toHaveText("500");

  async function pay(pack) {
    await dziupla.locator("[data-dz-wypluffki]").tap();
    await dziupla.locator(`[data-pack="${pack}"]`).tap();
    await dziupla.locator("[data-topup-pay]").tap();
    // „Przetwarzanie płatności…” — stuknięcie pomija animację.
    await dziupla
      .locator("[data-topup-processing]")
      .tap()
      .catch(() => {});
  }

  // Kieszeń (550) — wariant głośny „HU HU!”.
  await dziupla.locator("[data-dz-wypluffki]").tap();
  const dialog = dziupla.getByRole("dialog", { name: "Doładuj Wypluffki" });
  await expect(dialog.locator("[data-pack]")).toHaveCount(6);
  await expect(dialog.locator('[data-pack="kieszen"]')).toContainText("NAJPOPULARNIEJSZE");
  await dialog.locator('[data-pack="kieszen"]').tap();
  await expect(dziupla.getByLabel(/Karta kredytowa/)).toBeDisabled();
  await expect(dziupla.getByLabel(/BLIK/)).toBeDisabled();
  await expect(dziupla.locator(".dz-method.is-disabled").first()).toContainText("Banki nie akceptują wypluffków");
  await expect(dziupla.getByLabel(/Hu-hu na kozę/)).toBeChecked();
  await dziupla.locator("[data-topup-pay]").tap();
  await dziupla
    .locator("[data-topup-processing]")
    .tap()
    .catch(() => {});
  const proof = dziupla.locator("[data-topup-proof]");
  await expect(proof).toBeVisible();
  await expect(proof).toHaveAttribute("data-scene", "glosny");
  await expect(proof.locator(".dz-topup-scene")).toContainText("HU HU!");
  await expect(proof).toContainText("czeka na Koziego Admina ⏳");
  await expect(proof).toContainText("📸 Zrób zrzut ekranu i wyślij go Koziemu Adminowi");
  await expect(proof).not.toContainText("admina ⏳".replace("admina", "admin"));
  const code = (await proof.locator("[data-topup-code]").textContent()).trim();
  expect(code).toMatch(/^HU-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{2}$/);
  // Cały dowód wpłaty mieści się na ekranie telefonu w pionie (do zrzutu ekranu).
  const fits = await dziupla.evaluate(() =>
    innerHeight < 560 ? true : document.querySelector(".dz-topup").scrollHeight <= innerHeight + 1,
  );
  expect(fits).toBe(true);
  await expect
    .poll(() => readDoc(project, `sowiegry_wypluffki/portfel/wypluffki_prosby/${code}`))
    .toMatchObject({ kod: code, pakiet: "kieszen", kwota: 550, status: "czeka" });
  await proof.getByRole("button", { name: "Gotowe" }).tap();
  await expect(dziupla.locator(".dz-topup")).toHaveCount(0);

  // Garstka (100) — wariant cichy „Hu Hu” (uwaga W1f).
  await pay("garstka");
  await expect(proof).toHaveAttribute("data-scene", "cichy");
  await expect(proof.locator(".dz-topup-scene")).toContainText("Hu Hu");
  await expect(proof.locator(".dz-topup-scene")).not.toContainText("HU HU");
  await proof.getByRole("button", { name: "Gotowe" }).tap();

  // Trzecia prośba przechodzi, czwarta — kolejka pełna („Koza musi odpocząć”).
  await pay("worek");
  await expect(proof).toHaveAttribute("data-scene", "glosny");
  await proof.getByRole("button", { name: "Gotowe" }).tap();
  await dziupla.locator("[data-dz-wypluffki]").tap();
  await expect(dziupla.locator(".dz-topup-queue")).toContainText("(3/3)");
  await dziupla.locator('[data-pack="humbak"]').tap();
  await dziupla.locator("[data-topup-pay]").tap();
  await expect(dziupla.getByRole("alert")).toHaveText(
    "Sowi Bank przetwarza Twoje poprzednie hu-hu. Koza musi odpocząć.",
  );
  await dziupla.getByRole("button", { name: "Zamknij" }).tap();
  expect(errors).toEqual([]);
});
