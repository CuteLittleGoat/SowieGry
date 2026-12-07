const { test, expect } = require("./fixtures");

// Atlas grafik (Uzyte_Grafiki/Atlas_Grafik.html): strona otwiera się bez błędów, każda grafika rysuje się prawdziwym
// kodem gry (bez wyjątku i bez pustego okienka) i ma numer ID, a spis działów prowadzi do każdego działu.
test("Atlas grafik rysuje wszystkie grafiki z numerami ID", async ({ page }) => {
  test.setTimeout(180_000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("favicon.ico")) errors.push(message.text());
  });
  await page.goto("/Uzyte_Grafiki/Atlas_Grafik.html", { waitUntil: "load" });
  await page.waitForFunction(() => window.atlasGrafik?.count() > 0);

  const count = await page.evaluate(() => window.atlasGrafik.count());
  expect(count).toBeGreaterThan(1400);
  const keys = await page.evaluate(() => window.atlasGrafik.keys());
  expect(new Set(keys).size).toBe(count);

  const result = await page.evaluate(() => window.atlasGrafik.drawAll());
  expect(result.errors).toEqual([]);
  expect(result.blank).toEqual([]);
  expect(result.missingIds).toEqual([]);
  expect(result.drawn).toBe(count);

  // Każdy dział ma kotwicę w spisie treści.
  const sections = page.locator("section[id^='dzial-']");
  expect(await sections.count()).toBeGreaterThanOrEqual(17);
  for (const id of await sections.evaluateAll((nodes) => nodes.map((node) => node.id)))
    await expect(page.locator(`a[href="#${id}"]`).first()).toBeAttached();
  expect(errors).toEqual([]);
});
