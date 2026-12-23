// Sowia Farma — Kuchnia, etap KU2 (Analiza 10, rozdz. 4 i 7.1; od 2026-12-14 w normalnej grze) na telefonach: po
// zbudowaniu Kuchni rano przychodzi list od Wujka Romana z Zeszytem z przepisami, stuknięcie kuchenki w domu otwiera
// arkusz „Kuchnia” (karty przepisów, znaczki składników, „Gotuj”, „×5”, „Ile się da”, przełącznik „Najlepsze
// składniki”, Książka kucharska), składniki idą z plecaka, a czego brak — ze skrzyni, dania lądują w plecaku, Henio
// je kupuje, a mąka i cukier są w Kozim Sklepiku. Kuchnia zapisuje się w bazie (emulator). KU3 — przepisy w sklepach,
// piekarnik i garnki; KU4 — Koszyk na drogę (danie z plecaka zjedzone przy zejściu do kopalni); KU5 — zamówienia
// na dania na tablicy ogłoszeń, zadanie od Wujka Romana i karta „Jak grać?” o kuchni.
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 90_000 });

// Otwiera Sowią Farmę na emulatorze z ziarnem testu i czeka, aż gra i atlas będą gotowe.
async function openFarm(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/", project, "&ziarno=f-kuch-e2e&poranek=0"), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

// Kod uruchomiony w stronie gry (haki `window.SowiaFarma`).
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
  await expect(salad.locator(".farma-ingredient.is-missing")).toHaveCount(2);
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
  // Książka kucharska: 46 przepisów (od Z3 — także dania z Zagrody, od L6 — leśne przysmaki), 2 znane, nieznane
  // z podpowiedzią „skąd”.
  await sheet.locator("[data-cookbook]").click();
  await expect(sheet.getByRole("heading", { name: "Książka kucharska" })).toBeVisible();
  await expect(sheet.locator("[data-book]")).toHaveCount(46);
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

test("Kuchnia KU3: przepis u Klementyny, piekarnik z Warsztatu (rano w Kuchni, wypieki), miedziane garnki w Kuźni, przepis na kramie gościa", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  const sheet = page.locator(".farma-sheet");
  const toastChip = (text) => page.locator(".sowie-toast-chip", { hasText: text }).first();
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setLevel("dom", 2);
    F.setDay(30);
    F.setMoney(20000);
  });
  // Przed Kuchnią w sklepach nie ma przepisów.
  await farm(page, () => window.SowiaFarma.setLevel("dom", 1));
  await farm(page, () => window.SowiaFarma.shop("kozy"));
  await expect(sheet.getByRole("heading", { name: "Kozi Sklepik" })).toBeVisible();
  await expect(sheet.locator("[data-recipe-shop]")).toHaveCount(0);
  await farm(page, () => {
    window.SowiaFarma.closeSheet();
    window.SowiaFarma.setLevel("dom", 2);
  });

  // Kozi Sklepik: „Przepisy do kuchni” — Zupa dyniowa za 300 Dziupaków; po zakupie „Znasz”.
  await farm(page, () => window.SowiaFarma.shop("kozy"));
  const offer = sheet.locator('[data-recipe-offer="zupaDyniowa"]');
  await expect(offer).toContainText("Przepis: Zupa dyniowa");
  await expect(offer).toContainText("300 Dziupaków");
  await offer.locator('[data-buy-recipe="zupaDyniowa"]').click();
  await expect(toastChip("Nowy przepis: Zupa dyniowa")).toBeVisible({ timeout: 12000 });
  await expect(sheet.locator('[data-buy-recipe="zupaDyniowa"]')).toBeDisabled();
  await expect(sheet.locator('[data-recipe-offer="zupaDyniowa"]')).toContainText("Znasz ten przepis");
  let state = await farm(page, () => window.SowiaFarma.state());
  expect(state.money).toBe(19700);
  expect(state.kitchen.recipes).toContain("zupaDyniowa");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Stolarnia Bartka: klep kukurydziany (wypiek — potrzebny piekarnik).
  await farm(page, () => window.SowiaFarma.shop("stolarnia"));
  await sheet.locator('[data-buy-recipe="chlebKukurydziany"]').click();
  await expect(sheet.locator('[data-buy-recipe="chlebKukurydziany"]')).toBeDisabled();
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.give("kuchnia:maka", 2);
    F.give("plon:marchew", 10);
  });
  expect(await farm(page, () => window.SowiaFarma.openKitchen())).toBe(true);
  const bread = sheet.locator('[data-recipe="chlebKukurydziany"]');
  await expect(bread.locator(".farma-recipe-oven")).toContainText("Potrzebny piekarnik");
  await expect(bread.locator("[data-cook]")).toBeDisabled();
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Warsztat Pójdźki: piekarnik (3000 Dziupaków + 10 warzyw) — gotowy rano, stoi w Kuchni obok kuchenki.
  await farm(page, () => window.SowiaFarma.shop("warsztat"));
  await sheet.locator('[data-buy="ulepszenie:piekarnik"]').click();
  await expect(toastChip("Zamówione")).toBeVisible({ timeout: 12000 });
  await farm(page, () => window.SowiaFarma.closeSheet());
  expect((await farm(page, () => window.SowiaFarma.state())).levels.piekarnik).toBe(0);
  // Noc: piekarnik gotowy (rano przychodzi też list z Zeszytem — dwa przepisy na start).
  await farm(page, () => window.SowiaFarma.sleep());
  await farm(page, () => window.SowiaFarma.closeSheet());
  expect((await farm(page, () => window.SowiaFarma.state())).levels.piekarnik).toBe(1);
  await farm(page, () => window.SowiaFarma.give("plon:kukurydza", 1));
  await farm(page, () => window.SowiaFarma.enter("dom"));
  const oven = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "oven"));
  expect([oven.x, oven.y]).toEqual([23, 3]);
  // Stuknięcie piekarnika — arkusz „Kuchnia”, klep da się upiec.
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y + 1), [oven.x, oven.y]);
  await clickTile(page, oven.x, oven.y);
  await expect(sheet.getByRole("heading", { name: "Kuchnia", exact: true })).toBeVisible();
  await expect(sheet.locator('[data-recipe="chlebKukurydziany"] .farma-recipe-oven')).toHaveCount(0);
  await sheet.locator('[data-cook="chlebKukurydziany"]').click();
  await expect(toastChip("Ugotowane: Klep kukurydziany")).toBeVisible({ timeout: 12000 });
  expect((await farm(page, () => window.SowiaFarma.state())).bag["danie:chlebKukurydziany"]).toBe(1);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Kuźnia Bogny: miedziane garnki (2500 Dziupaków + 8 rudy miedzi) — od razu.
  await farm(page, () => window.SowiaFarma.give("ruda:miedz", 8));
  await farm(page, () => window.SowiaFarma.shop("kuznia"));
  await expect(sheet.locator('[data-forge-group="kuchnia"]')).toHaveText("Do kuchni");
  await sheet.locator('[data-forge-buy="garnki"]').click();
  await expect(toastChip("Miedziane garnki wiszą już nad kuchenką")).toBeVisible({ timeout: 12000 });
  await expect(sheet.locator('[data-forge-buy="garnki"]')).toBeDisabled();
  // Przepisy Bogny pod towarem Kuźni.
  await expect(sheet.locator('[data-recipe-offer="gulaszGornika"]')).toBeVisible();
  state = await farm(page, () => window.SowiaFarma.state());
  expect(state.levels.garnki).toBe(1);
  expect(state.bag["ruda:miedz"]).toBeUndefined();
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Kram wędrownego gościa: jego rzadki przepis.
  const visit = await farm(page, () => window.SowiaFarma.visits(32, 90).find((item) => item.from > 31));
  await farm(page, (day) => window.SowiaFarma.setDay(day), visit.from);
  expect(await farm(page, () => window.SowiaFarma.kram())).toBe(true);
  await expect(sheet.locator('[data-recipe-shop="kram"] [data-buy-recipe]')).toHaveCount(1);
  await sheet.locator('[data-recipe-shop="kram"] [data-buy-recipe]').click();
  await expect(toastChip("Nowy przepis")).toBeVisible({ timeout: 12000 });
  // Zupa dyniowa, klep, dwa przepisy z Zeszytu i przepis z kramu.
  expect((await farm(page, () => window.SowiaFarma.kitchen())).recipes.length).toBe(5);
  expect(errors).toEqual([]);
});

test("Kuchnia KU4: Koszyk na drogę — danie z plecaka w Przedsionku, zjedzone przy zejściu, więcej serduszek, ikonka na pasku walki, danie w wyniku wyprawy", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    window.SowiaFarma.setDay(31);
    window.SowiaFarma.setLevel("dom", 2);
  });
  await farm(page, () => window.SowiaFarma.enterMine());
  const sheet = page.locator(".farma-sheet");
  const toastChip = (text) => page.locator(".sowie-toast-chip", { hasText: text }).first();
  await sheet.locator('[data-mine-class="wojowniczka"]').click();
  // Kuchnia stoi, ale w plecaku nie ma dań — pusty Koszyk z podpowiedzią.
  const row = sheet.locator("[data-mine-meal]");
  await expect(row).toContainText("Koszyk na drogę: pusty");
  await expect(row).toContainText("Ugotuj danie w Kuchni");
  await farm(page, () => {
    window.SowiaFarma.give("danie:zupaDyniowa:3", 2);
    window.SowiaFarma.give("danie:salatkaWiosenna", 1);
  });
  await sheet.locator('[data-mine-change="meal"]').click();
  await expect(sheet.getByRole("heading", { name: "Koszyk na drogę" })).toBeVisible();
  await expect(sheet.locator("[data-meal-option]")).toHaveCount(2);
  const soup = sheet.locator('[data-meal-option="danie:zupaDyniowa:3"]');
  await expect(soup).toContainText("× 2");
  await expect(soup).toContainText("Serduszko: +1 serduszko");
  await expect(sheet.locator('[data-meal-option="danie:salatkaWiosenna"]')).toContainText("Szybkość: +6% szybkości");
  await sheet.locator('[data-meal-pick="danie:zupaDyniowa:3"]').click();
  await expect(sheet.getByRole("heading", { name: "Przedsionek · poziom 0" })).toBeVisible();
  await expect(row).toHaveAttribute("data-mine-meal", "danie:zupaDyniowa:3");
  await expect(row).toContainText("Koszyk na drogę: Zupa dyniowa");
  await expect(row).toContainText("Sówka zje je przy zejściu");
  expect((await farm(page, () => window.SowiaFarma.mine())).meal).toBe("danie:zupaDyniowa:3");
  // Ikonka dania w pasku kopalni dopiero w wyprawie.
  await expect(page.locator("[data-mine-food]")).toBeHidden();

  // „Schodzę!” — Sówka zjada jedno danie: 6 serduszek Wojowniczki + 1 z dania ★★★.
  await sheet.locator("[data-mine-go]").click();
  await farm(page, () => window.SowiaFarma.hold(true));
  await expect(toastChip("Sówka zjada: Zupa dyniowa")).toBeVisible();
  const food = page.locator("[data-mine-food]");
  await expect(food).toBeVisible();
  await expect(food).toHaveAttribute("data-food", "danie:zupaDyniowa:3");
  await expect(food.locator("img.farma-icon")).toHaveCount(1);
  await expect(page.locator("[data-mine-hearts]")).toHaveAttribute("aria-label", "Serduszka: 7 z 7");
  // Ikonka dania na pasku walki (obok mikstur) mieści się na ekranie i ma co najmniej 44 px do stuknięcia.
  const box = await food.boundingBox();
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
  expect(box.width).toBeGreaterThanOrEqual(43.5);
  await food.click();
  await expect(toastChip("Danie na wyprawę: Zupa dyniowa")).toBeVisible();
  expect((await farm(page, () => window.SowiaFarma.state().bag))["danie:zupaDyniowa:3"]).toBe(1);

  // Powrót — w wyniku wyprawy linijka „Danie: …”.
  await page.locator("[data-mine-up]").click();
  await sheet.locator("[data-mine-surface]").click();
  await expect(sheet.getByRole("heading", { name: "Wynik wyprawy" })).toBeVisible();
  await expect(sheet.locator("[data-mine-result-meal]")).toContainText("Danie: Zupa dyniowa");
  await expect(sheet.locator("[data-mine-result-meal]")).toContainText("Serduszko: +1 serduszko");
  await sheet.locator("[data-mine-home]").click();
  await expect(page.locator("[data-mine-food]")).toBeHidden();
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).adventure?.mine?.last?.meal : null;
    })
    .toBe("danie:zupaDyniowa:3");
  const saved = JSON.parse((await readDoc(project, "sowiegry/profil/sowiegry_gry/farma")).state);
  expect(saved.bag["danie:zupaDyniowa:3"]).toBe(1);
  expect(saved.adventure.mine.meal).toBe("danie:zupaDyniowa:3");
  expect(errors).toEqual([]);
});

test("Kuchnia KU5: zamówienie na danie na tablicy (od Rangi 3), oddanie dania, zadanie Wujka i karta „Jak grać?” o kuchni", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  const sheet = page.locator(".farma-sheet");
  const toastChip = (text) => page.locator(".sowie-toast-chip", { hasText: text }).first();
  // Kuchnia i Zeszyt z przepisami (list rano), Ranga 3.
  await farm(page, () => {
    window.SowiaFarma.setLevel("dom", 2);
    window.SowiaFarma.setHearts(15);
  });
  await farm(page, () => window.SowiaFarma.sleep());
  await page.getByRole("button", { name: "Do pracy!" }).click();
  expect((await farm(page, () => window.SowiaFarma.kitchen())).recipes).toEqual(["zupaJarzynowa", "salatkaWiosenna"]);
  // Tablica od nowa w kolejnych dniach, aż pojawi się zamówienie na danie (najwyżej jedno).
  let order = null;
  for (let day = 2; day <= 40 && !order; day += 1) {
    const orders = await farm(
      page,
      (next) => {
        window.SowiaFarma.setDay(next);
        return window.SowiaFarma.freshBoard();
      },
      day,
    );
    expect(orders.filter((entry) => entry.item.startsWith("danie:")).length).toBeLessThanOrEqual(1);
    order = orders.find((entry) => entry.item.startsWith("danie:")) || null;
  }
  expect(order, "zamówienie na danie").toBeTruthy();
  expect(order.count).toBe(1);
  await farm(page, () => window.SowiaFarma.board());
  const row = sheet.locator(`[data-dish-order="${order.item}"]`);
  await expect(row).toBeVisible();
  const name = order.item === "danie:zupaJarzynowa" ? "Zupa jarzynowa" : "Sałatka wiosenna";
  await expect(row).toContainText(`prosi o 1 × ${name}`);
  await expect(row.locator("img.farma-icon")).toHaveCount(1);
  // Bez dania w plecaku — podpowiedź; z daniem (dowolnej jakości) — nagroda.
  await sheet.locator(`[data-order="${order.id}"]`).click();
  await expect(toastChip("Brakuje dania w plecaku")).toBeVisible();
  await farm(page, (key) => window.SowiaFarma.give(`${key}:2`, 1), order.item);
  const money = (await farm(page, () => window.SowiaFarma.state())).money;
  await sheet.locator(`[data-order="${order.id}"]`).click();
  await expect(sheet.locator(`[data-order="${order.id}"]`)).toHaveCount(0);
  const after = await farm(page, () => window.SowiaFarma.state());
  expect(after.money).toBe(money + order.reward);
  expect(after.bag[`${order.item}:2`]).toBeUndefined();
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Zadanie od Wujka Romana: ostatnie — „Ugotuj pierwsze danie” (pozostałe zrobione); kuchenka → zadanie zrobione.
  await farm(page, () => {
    window.SowiaFarma.give("plon:marchew", 3);
    window.SowiaFarma.doneGoalsBut("kuchnia");
  });
  expect(await farm(page, () => window.SowiaFarma.openKitchen())).toBe(true);
  await sheet.locator('[data-recipe="zupaJarzynowa"] [data-cook]').click();
  // Komunikat czeka w kolejce za „Ugotowane: …” (w grze widać jeden naraz) — od razu jest w polu na czytnik ekranu.
  await expect(page.locator("[data-live]")).toContainText("Zadanie od Wujka Romana zrobione: Ugotuj pierwsze danie");
  const done = await farm(page, () => window.SowiaFarma.state());
  expect(done.tutorial.goals).toContain("kuchnia");
  expect(done.bag["kuchnia:maka"]).toBe(3);
  // W trakcie dnia gra zapisuje co 30 s — test wymusza zapis od razu (jak w innych testach Farmy).
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).tutorial?.goals?.includes("kuchnia") : false;
    })
    .toBe(true);

  // „Jak grać?” w menu: 12. karta Sowiej Farmy — kuchnia i Koszyk na drogę.
  await page.goto(cloudUrl("/menu.html?seed=menu-ku5", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.locator('[data-guide="farma"]').click();
  const dialog = page.getByRole("dialog", { name: "Jak grać — Sowia Farma" });
  await expect(dialog).toBeVisible();
  // Od Z4 po niej jest jeszcze 13. karta — „Zagroda”, od PR7 — 14. „Pralnia pod Bąbelkiem”, od L6 — 15. „Las za farmą”,
  // od 2026-12-23 — 16. „Przychodnia „Anty-Bul””.
  await expect(dialog.locator(".sowie-guide-card")).toHaveCount(16);
  await expect(dialog.locator(".sowie-guide-card").nth(11)).toContainText("Kuchnia i Koszyk na drogę");
  await expect(dialog.locator(".sowie-guide-card").nth(11)).toContainText("Koszyku na drogę");
  expect(errors).toEqual([]);
});
