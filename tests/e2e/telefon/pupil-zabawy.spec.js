// Sowi Pupil — dziewięć zabaw (Analiza 17, rozdz. 6) grane do końca prawdziwymi dotknięciami przez automatycznego gracza
// (pupil-gracz.js): każda się kończy, dobra gra daje wynik, zła też nie zabiera niczego, a Guziki są zawsze.
const { test, expect, watchErrors } = require("../fixtures");
const { playToEnd } = require("./pupil-gracz");

test.describe.configure({ timeout: 60_000 });

const GAMES = {
  koza: [
    ["siano", 0, 900],
    ["skalki", 1, 30],
    ["szalik", 2, 15],
  ],
  sowa: [
    ["akuku", 0, 5],
    ["echo", 1, 6],
    ["lot", 2, 12],
  ],
  humbak: [
    ["banki", 0, 30],
    ["pilka", 1, 12],
    ["piesn", 2, 50],
  ],
};
const load = (page, gatunek, etap, extra = {}) =>
  page.evaluate(
    ([species, stage, more]) =>
      window.SowiPupil.load({
        aktywny: "z1",
        tutorial: { done: true },
        zwierzaki: {
          z1: {
            gatunek: species,
            etap: stage,
            imie: "Beza",
            od: Date.now(),
            dni: [0, 1, 6, 20][stage],
            potrzeby: { brzuszek: 60, humor: 50, czystosc: 60, energia: 100, at: Date.now(), ...more },
          },
        },
      }),
    [gatunek, etap, extra],
  );

for (const [species, games] of Object.entries(GAMES))
  test(`Sowi Pupil: zabawy (${species}) kończą się i dają Guziki, dobrze i źle grane`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/SowiPupil/?cloud=memory", { waitUntil: "load" });
    await page.waitForFunction(() => window.SowiPupil?.ready?.(), null, { timeout: 20_000 });
    for (const [id, stage, good] of games)
      for (const miss of [false, true]) {
        await load(page, species, stage);
        const result = await page.evaluate(playToEnd, { id, miss });
        expect(result.utknela, `${id}, źle: ${miss} — ${JSON.stringify(result)}`).toBeUndefined();
        if (!miss) expect(result.punkty, id).toBeGreaterThanOrEqual(good);
        // Od pierwszego dotknięcia do wyniku najwyżej półtorej minuty.
        expect(result.sekundy, id).toBeLessThanOrEqual(90);
        await page.evaluate(() => window.SowiPupil.freeze(false));
        await page.locator('[data-wynik="pokoik"]').tap();
        const state = await page.evaluate(() => window.SowiPupil.state());
        expect(state.guziki, `${id}: Guziki`).toBeGreaterThanOrEqual(10);
        expect(state.zwierzaki.z1.potrzeby.humor, id).toBeGreaterThan(60);
        expect(state.zwierzaki.z1.liczniki.zabawa, id).toBe(1);
      }
    expect(errors).toEqual([]);
  });

test("Sowi Pupil: zmęczone zwierzątko też się bawi (za pół), a przerwana zabawa niczego nie zabiera", async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.goto("/SowiPupil/?cloud=memory", { waitUntil: "load" });
  await page.waitForFunction(() => window.SowiPupil?.ready?.(), null, { timeout: 20_000 });
  await load(page, "humbak", 0, { energia: 25 });
  await page.locator("[data-pobaw]").tap();
  await expect(page.locator("[data-zabawa]")).toHaveCount(3);
  await expect(page.locator("[data-zabawa]").last()).toBeDisabled();
  await page.locator('[data-zabawa="banki"]').tap();
  await page.evaluate(() => window.SowiPupil.step(2));
  // „Zakończ zabawę” w pauzie: wracamy do pokoiku bez Guzików, ale i bez strat.
  await page.locator("[data-pauza]").tap();
  await page.getByRole("dialog").getByRole("button", { name: "Zakończ zabawę" }).tap();
  await expect.poll(() => page.evaluate(() => window.SowiPupil.mode())).toBe("dom");
  expect(await page.evaluate(() => window.SowiPupil.state().guziki)).toBe(0);
  await page.locator("[data-pobaw]").tap();
  await page.locator('[data-zabawa="banki"]').tap();
  await page.evaluate(() => window.SowiPupil.finishGame(12));
  await expect(page.getByRole("dialog")).toContainText("Zmęczone łapki zbierają po połowie");
  expect(await page.evaluate(() => window.SowiPupil.state().guziki)).toBe(5);
  expect(errors).toEqual([]);
});

test("Sowi Pupil: klawiatura — głaskanie spacją, wskaźnik w zabawie strzałkami, skałki klawiszami, Escape kończy zabawę", async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.goto("/SowiPupil/?cloud=memory", { waitUntil: "load" });
  await page.waitForFunction(() => window.SowiPupil?.ready?.(), null, { timeout: 20_000 });
  await load(page, "koza", 1);
  await page.locator('[aria-label="Beza — pogłaszcz"]').focus();
  for (let index = 0; index < 4; index += 1) await page.keyboard.press("Space");
  await expect
    .poll(() => page.evaluate(() => window.SowiPupil.pet().liczniki.glaskanie), { message: "głaśnięcia" })
    .toBeGreaterThan(0);

  // Szuflada zamyka się klawiszem Escape.
  await page.locator("[data-nakarm]").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-szuflada-tu]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-szuflada-tu]")).toBeHidden();

  await page.locator("[data-pobaw]").focus();
  await page.keyboard.press("Enter");
  await page.locator('[data-zabawa="skalki"]').focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => window.SowiPupil.mode())).toBe("zabawa");
  const before = await page.evaluate(() => window.SowiPupil.game());
  await page.keyboard.press(before.nastepna ? "ArrowRight" : "ArrowLeft");
  await page.evaluate(() => window.SowiPupil.step(0.8));
  await expect.poll(() => page.evaluate(() => window.SowiPupil.game().poziom)).toBe(1);
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => window.SowiPupil.mode())).toBe("dom");
  expect(errors).toEqual([]);
});

test("Sowi Pupil: palec trzymany do końca zabawy nie blokuje następnej", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/SowiPupil/?cloud=memory", { waitUntil: "load" });
  await page.waitForFunction(() => window.SowiPupil?.ready?.(), null, { timeout: 20_000 });
  await load(page, "sowa", 2);
  await page.evaluate(() => window.SowiPupil.freeze(true));
  // Drugi palec stuka „Dość”, gdy pierwszy nadal unosi Sówkę; każdy nowy dotyk ma nowy numer.
  const flight = (pointerId, end) =>
    page.evaluate(
      ([id, stop]) => {
        document.querySelector("[data-pobaw]").click();
        document.querySelector('[data-zabawa="lot"]').click();
        const before = window.SowiPupil.game().y;
        document
          .querySelector(".pupil-gra-pole")
          .dispatchEvent(new PointerEvent("pointerdown", { pointerId: id, clientX: 150, clientY: 300, bubbles: true }));
        window.SowiPupil.step(0.6);
        const after = window.SowiPupil.game().y;
        if (stop) document.querySelector("[data-dosc]").click();
        return before - after;
      },
      [pointerId, end],
    );
  expect(await flight(5, true)).toBeGreaterThan(20);
  expect(await flight(6, false)).toBeGreaterThan(20);
  expect(errors).toEqual([]);
});
