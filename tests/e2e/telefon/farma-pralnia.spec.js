// Sowia Farma — Pralnia pod Bąbelkiem (Analiza 10, rozdz. 5 i 10.2) na telefonach. PR2: budynek na ulicy Sowiogrodu
// między Kuźnią a Placem wędrowców (przed odnowieniem — „Wkrótce otwarcie”), punkt „Pralnia pod Bąbelkiem” na mapie
// (Sówka staje przed drzwiami pralni), a dłuższa ulica dalej działa: Plac wędrowców i targ w porcie. PR3: list Wujka
// Romana, odnowienie w Stolarni, wnętrze z ladą, balią i sznurkiem, kosz od lady do wydania („Dalej”), zapłata
// i płatek przyjaźni, sznurek w deszcz (wyschnie w nocy), muzyka pralni i wyjście na ulicę.
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 60_000 });

async function openFarm(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/", project, "&ziarno=f-pral-e2e&poranek=0"), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

const farm = (page, fn, arg) => page.evaluate(fn, arg);

/** Stuknięcie kafelka prawdziwym palcem (zdarzenia wskaźnika) i koniec lotu Sówki — kamera najpierw obok. */
async function clickTile(page, x, y) {
  await farm(page, ([tx, ty]) => window.SowiaFarma.focus(tx, ty + 1), [x, y]);
  const box = await page.locator("[data-world]").boundingBox();
  const point = await farm(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  await page.mouse.click(box.x + point.x, box.y + point.y);
  await farm(page, () => window.SowiaFarma.settle());
}

test("Pralnia PR2: punkt na mapie, budynek na ulicy z „Wkrótce otwarcie”, Plac wędrowców i targ w porcie dalej działają", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  const sheet = page.locator(".farma-sheet");

  // Mapa: piąte miejsce „Pralnia pod Bąbelkiem” z rysowaną ikonką pralki i opisem „Wkrótce otwarcie”.
  await page.locator("[data-map]").click();
  const place = sheet.locator('[data-place="pralnia"]');
  await expect(place).toHaveText("Pralnia pod Bąbelkiem");
  await expect(place.locator("svg.farma-icon-svg")).toBeVisible();
  await expect(sheet.locator(".farma-places")).toContainText(
    "Wkrótce otwarcie — stoi w Sowiogrodzie między Kuźnią a Placem wędrowców.",
  );
  await place.click();
  await expect(sheet).toHaveCount(0);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("miasto");
  const building = await farm(page, () => window.SowiaFarma.scene().buildings.find((item) => item.kind === "laundry"));
  expect([building.id, building.x, building.w, building.door]).toEqual(["pralnia", 33, 5, [35, 4]]);
  const owl = await farm(page, () => window.SowiaFarma.owl());
  expect([owl.tx, owl.ty]).toEqual([35, 5]);

  // Stuknięcie fasady: Sówka podlatuje do drzwi, pralnia jeszcze zamknięta.
  await clickTile(page, building.x + 1, 2);
  await expect(
    page.locator(".sowie-toast-chip", { hasText: "Pralnia pod Bąbelkiem — wkrótce otwarcie!" }),
  ).toBeVisible();
  await expect(sheet).toHaveCount(0);
  const front = await farm(page, () => window.SowiaFarma.owl());
  expect([front.tx, front.ty]).toEqual([35, 5]);

  // Plac wędrowców i port przesunęły się w prawo — targ w porcie otwiera się jak dotąd.
  const stall = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "stall"));
  const kram = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "kram"));
  expect([stall.x, kram.x, await farm(page, () => window.SowiaFarma.scene().w)]).toEqual([43, 39, 50]);
  await clickTile(page, stall.x, stall.y);
  await expect(sheet.getByRole("button", { name: "Sprzedaj wszystkie plony" })).toBeVisible();
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  await expect(sheet).toHaveCount(0);
  expect(errors).toEqual([]);
});

/** Kosz z arkusza pralni: krok „Dalej” (dane przycisku) i etap. */
async function basketCard(sheet, id) {
  const card = sheet.locator(`[data-basket="${id}"]`);
  return { card, next: card.locator(`[data-next="${id}"]`) };
}

test("Pralnia PR3: list Wujka, odnowienie w Stolarni, kosz od lady do wydania, sznurek w deszcz i wyjście na ulicę", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  const sheet = page.locator(".farma-sheet");

  // Przed listem: w Stolarni nie ma odnowienia pralni.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(8);
    F.setDay(39);
    F.setMoney(50000);
    F.give("plon:roza", 25);
  });
  await farm(page, () => window.SowiaFarma.shop("stolarnia"));
  await expect(sheet.locator('[data-buy="ulepszenie:pralnia"]')).toHaveCount(0);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Rano 40. dnia (Ranga 2): list „Pralnia dla Ciebie!”.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet).toContainText("Poczta: Pralnia dla Ciebie!");
  await farm(page, () => window.SowiaFarma.closeSheet());
  let saved = await farm(page, () => window.SowiaFarma.state());
  expect(saved.tutorial.letters).toContain("list-pralnia");

  // Fasada po liście: gdzie zamówić odnowienie.
  await page.locator("[data-map]").click();
  await sheet.locator('[data-place="pralnia"]').click();
  await clickTile(page, 34, 2);
  await expect(
    page.locator(".sowie-toast-chip", { hasText: "zamów odnowienie w Stolarni (4000 Dziupaków i 20 kwiatów)" }),
  ).toBeVisible();

  // Odnowienie w Stolarni: 4000 Dziupaków + 20 dowolnych kwiatów, gotowe jutro rano.
  await farm(page, () => window.SowiaFarma.shop("stolarnia"));
  const order = sheet.locator('[data-buy="ulepszenie:pralnia"]');
  await expect(order).toBeEnabled();
  await order.click();
  await expect(page.locator("[data-live]")).toContainText("Zamówione — gotowe jutro rano!");
  saved = await farm(page, () => window.SowiaFarma.state());
  expect(saved.pending).toEqual([{ id: "pralnia", level: 1 }]);
  expect([saved.money, saved.bag["plon:roza"]]).toEqual([46000, 5]);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Rano: odnowiona pralnia i pierwsze kosze na ladzie.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet).toContainText("Gotowe: Odnowienie Pralni pod Bąbelkiem.");
  await expect(sheet).toContainText("Pralnia pod Bąbelkiem otwarta!");
  await expect(sheet).toContainText("Pralnia pod Bąbelkiem: 2 nowe kosze z praniem");
  await farm(page, () => window.SowiaFarma.closeSheet());
  let laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(laundry.baskets.map((basket) => basket.stage)).toEqual(["lada", "lada"]);
  const [first, second] = laundry.baskets.map((basket) => basket.id);

  // Mapa → do środka; Sówka przy drzwiach, muzyka pralni.
  await page.locator("[data-map]").click();
  await expect(sheet.locator(".farma-places")).toContainText("Kosze z praniem od mieszkańców.");
  await sheet.locator('[data-place="pralnia"]').click();
  await expect(sheet).toHaveCount(0);
  const scene = await farm(page, () => window.SowiaFarma.scene());
  expect([scene.kind, scene.w, scene.h]).toEqual(["pralnia", 20, 9]);
  const owl = await farm(page, () => window.SowiaFarma.owl());
  expect([owl.tx, owl.ty]).toEqual([2, 7]);
  expect(await farm(page, () => window.SowiaFarma.musicFor())).toBe("farma-pralnia");

  // Lada → arkusz z koszami; pierwszy kosz krok po kroku („Dalej”).
  await farm(page, () => window.SowiaFarma.setWeather("slonce"));
  const counter = scene.objects.find((item) => item.kind === "counter");
  await clickTile(page, counter.x + 1, counter.y);
  await expect(sheet.getByRole("heading", { name: "Pralnia pod Bąbelkiem" })).toBeVisible();
  await expect(sheet.locator("[data-basket]")).toHaveCount(2);
  const one = await basketCard(sheet, first);
  await expect(one.card.locator("[data-clothes]").first()).toBeVisible();
  await expect(one.next).toHaveText("Dalej: Sortuj");
  await one.next.click();
  await expect(one.next).toHaveText("Dalej: Do balii");
  await one.next.click();
  await expect(one.next).toHaveText("Dalej: Czekaj");
  await expect(one.next).toBeDisabled();
  await expect(one.card.locator(".farma-basket-stage")).toContainText("W balii — jeszcze");
  // Druga balia nie istnieje — drugi kosz czeka.
  const two = await basketCard(sheet, second);
  await two.next.click();
  await two.next.click();
  await expect(page.locator("[data-live]")).toContainText("Balia jest zajęta — poczekaj, aż skończy.");
  await farm(page, () => window.SowiaFarma.laundryStep(25));
  await expect(one.next).toHaveText("Dalej: Na sznurek");
  await one.next.click();
  await expect(one.card.locator(".farma-basket-stage")).toContainText("Schnie na sznurku — jeszcze");
  await farm(page, () => window.SowiaFarma.laundryStep(12));
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(["suche", "gotowe"]).toContain(laundry.baskets.find((basket) => basket.id === first).stage);
  if (await one.next.textContent().then((text) => text === "Dalej: Prasuj")) await one.next.click();
  await expect(one.next).toHaveText("Dalej: Wydaj");
  const before = await farm(page, () => window.SowiaFarma.state());
  await one.next.click();
  await expect(page.locator("[data-live]")).toContainText("„Dziękuję, Sówko!”");
  const after = await farm(page, () => window.SowiaFarma.state());
  expect(after.money).toBeGreaterThan(before.money);
  expect(after.stats.washed).toBe(1);
  expect(after.pralnia.baskets.map((basket) => basket.id)).toEqual([second]);
  const who = before.pralnia.baskets.find((basket) => basket.id === first).who;
  expect(after.friends[who]?.petals || 0).toBeGreaterThan(before.friends[who]?.petals || 0);

  // Drugi kosz w deszcz: na sznurku nie schnie — rano suchy na ladzie.
  await two.next.click();
  await farm(page, () => window.SowiaFarma.laundryStep(25));
  await farm(page, () => window.SowiaFarma.setWeather("deszcz"));
  await expect(two.next).toHaveText("Dalej: Na sznurek");
  await two.next.click();
  await expect(two.card.locator(".farma-basket-stage")).toContainText("pada, wyschnie w nocy");
  await farm(page, () => window.SowiaFarma.laundryStep(120));
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(laundry.baskets[0].stage).toBe("suszenie");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Wyjście drzwiami na ulicę — Sówka przed pralnią.
  const exit = scene.objects.find((item) => item.kind === "exit");
  await clickTile(page, exit.x, exit.y);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("miasto");
  const street = await farm(page, () => window.SowiaFarma.owl());
  expect([street.tx, street.ty]).toEqual([35, 5]);

  // Noc: pranie z deszczu suche na ladzie.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet).toContainText("W nocy wyschło pranie z 1 kosza");
  await farm(page, () => window.SowiaFarma.closeSheet());
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(["suche", "gotowe"]).toContain(laundry.baskets.find((basket) => basket.id === second).stage);
  expect(errors).toEqual([]);
});
