// Sowia Farma — Pralnia pod Bąbelkiem (Analiza 10, rozdz. 5 i 10.2) na telefonach. PR2: budynek na ulicy Sowiogrodu
// między Kuźnią a Placem wędrowców (przed odnowieniem — „Wkrótce otwarcie”), punkt „Pralnia pod Bąbelkiem” na mapie
// (Sówka staje przed drzwiami pralni), a dłuższa ulica dalej działa: Plac wędrowców i targ w porcie. PR3: list Wujka
// Romana, odnowienie w Stolarni, wnętrze z ladą, balią i sznurkiem, kosz od lady do wydania („Dalej”), zapłata
// i płatek przyjaźni, sznurek w deszcz (nie schnie — także w nocy), muzyka pralni i wyjście na ulicę. PR4: minigra sortowania
// (bez błędu i z błędami), prasowanie przeciągnięciem żelazka, ikonki życzeń i porwana przez wiatr skarpetka. PR5:
// druga pralka i suszarka z Warsztatu, żelazko parowe z Kuźni, szpulka nici. PR6: sowa-robot Trybik z Warsztatu —
// nakręcenie stuknięciem w pralni, przenoszenie prania na sznurek, zacięcie i naprawa przyciskiem w arkuszu. Uwagi
// właściciela z 2026-12-15: ściana z drzwiami tarasowymi, Dłuższy sznurek ze Stolarni, Drugi sznurek z Sowiego Butiku
// (odbiór z portfela przy wejściu) i deszcz — pranie na sznurku nie schnie, „Dalej: Do suszarki”. PR7: Wielkie pranie
// dzień po festynie (kosz 8 obrusów od gospodarza), magiel i wydanie kosza na wózku Bartka („Bartek zawiezie!”).
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, seedDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 60_000 });

// Otwiera Sowią Farmę na emulatorze z ziarnem testu i czeka, aż gra i atlas będą gotowe.
async function openFarm(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/", project, "&ziarno=f-pral-e2e&poranek=0"), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

// Kod uruchomiony w stronie gry (haki `window.SowiaFarma`).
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

  // Plac wędrowców i port przesunęły się w prawo (od 2026-12-23 także za Przychodnię „Anty-Bul”) — targ w porcie
  // otwiera się jak dotąd.
  const stall = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "stall"));
  const kram = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "kram"));
  expect([stall.x, kram.x, await farm(page, () => window.SowiaFarma.scene().w)]).toEqual([48, 44, 55]);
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

/** Minigra sortowania (PR4): każda rzecz do swojego koszyka; `mistakes` razy najpierw zły koszyk (dymek „Ups!”). */
async function playSort(sheet, mistakes = 0) {
  const item = sheet.locator(".farma-sort-item");
  await expect(item).toBeVisible();
  let wrong = mistakes;
  while (await sheet.locator(".farma-sort").count()) {
    const wash = await item.getAttribute("data-wash");
    if (wrong > 0) {
      const bad = ["biale", "kolorowe", "delikatne"].find((bin) => bin !== wash);
      await sheet.locator(`[data-bin="${bad}"]`).click();
      await expect(sheet.locator(".farma-sort-oops")).not.toBeEmpty();
      await expect(item).toHaveAttribute("data-wash", wash);
      wrong -= 1;
    }
    await sheet.locator(`[data-bin="${wash}"]`).click();
  }
}

/** Pozycja elementu, gdy już stoi (arkusz wjeżdża z dołu jeszcze ok. 0,2 s po pokazaniu). */
async function steadyBox(page, locator) {
  let box = await locator.boundingBox();
  for (let tries = 0; tries < 40; tries += 1) {
    await page.waitForTimeout(50);
    const next = await locator.boundingBox();
    if (Math.abs(next.x - box.x) < 0.5 && Math.abs(next.y - box.y) < 0.5) return next;
    box = next;
  }
  return box;
}

/** Minigra prasowania (PR4): pierwsze zagniecenie — przeciągnięcie tam i z powrotem, reszta — po dwa stuknięcia. */
async function playIron(page, sheet) {
  const canvas = sheet.locator(".farma-iron-canvas");
  await expect(canvas).toBeVisible();
  const creases = JSON.parse(await canvas.getAttribute("data-creases"));
  const box = await steadyBox(page, canvas);
  const at = (x, y) => [box.x + x * box.width, box.y + y * box.width];
  const [fx, fy] = creases[0];
  await page.mouse.move(...at(fx - 0.12, fy));
  await page.mouse.down();
  await page.mouse.move(...at(fx + 0.12, fy), { steps: 6 });
  await page.mouse.move(...at(fx - 0.12, fy), { steps: 6 });
  await page.mouse.up();
  for (const [x, y] of creases.slice(1))
    for (let pass = 0; pass < 2; pass += 1) {
      if (!(await sheet.locator(".farma-iron-canvas").count())) return;
      const left = Number((await sheet.locator(".farma-iron-left").textContent()).match(/\d+/)?.[0] || 0);
      if (!left) return;
      await page.mouse.click(...at(x, y));
    }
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
  // Od uwagi z 2026-12-15 scena ma 22 kafelki (ściana z drzwiami tarasowymi, sznurki dalej na podwórku).
  expect([scene.kind, scene.w, scene.h]).toEqual(["pralnia", 22, 9]);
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
  await playSort(sheet);
  await expect(one.next).toHaveText("Dalej: Do balii");
  await one.next.click();
  await expect(one.next).toHaveText("Dalej: Czekaj");
  await expect(one.next).toBeDisabled();
  await expect(one.card.locator(".farma-basket-stage")).toContainText("W balii — jeszcze");
  // Druga balia nie istnieje — drugi kosz czeka.
  const two = await basketCard(sheet, second);
  await two.next.click();
  await playSort(sheet);
  await two.next.click();
  await expect(page.locator("[data-live]")).toContainText("Balia jest zajęta — poczekaj, aż skończy.");
  await farm(page, () => window.SowiaFarma.laundryStep(25));
  await expect(one.next).toHaveText("Dalej: Na sznurek");
  await one.next.click();
  await expect(one.card.locator(".farma-basket-stage")).toContainText("Schnie na sznurku — jeszcze");
  await farm(page, () => window.SowiaFarma.laundryStep(12));
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(["suche", "gotowe"]).toContain(laundry.baskets.find((basket) => basket.id === first).stage);
  if (await one.next.textContent().then((text) => text === "Dalej: Prasuj")) {
    await one.next.click();
    await playIron(page, sheet);
  }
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

  // Drugi kosz w deszcz: na sznurku nie schnie (uwaga właściciela z 2026-12-15) — także w nocy.
  await two.next.click();
  await farm(page, () => window.SowiaFarma.laundryStep(25));
  await farm(page, () => window.SowiaFarma.setWeather("deszcz"));
  await expect(two.next).toHaveText("Dalej: Na sznurek");
  await two.next.click();
  await expect(two.card.locator(".farma-basket-stage")).toContainText("pada deszcz, pranie nie schnie");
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

  // Noc po deszczu: pranie wisi dalej na sznurku (Poranek o tym mówi); w słońcu wysycha.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet).toContainText("pranie na sznurku w pralni (1 kosz)");
  await farm(page, () => window.SowiaFarma.closeSheet());
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(laundry.baskets.find((basket) => basket.id === second).stage).toBe("suszenie");
  await farm(page, () => window.SowiaFarma.setWeather("slonce"));
  await farm(page, () => window.SowiaFarma.laundryStep(12));
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(["suche", "gotowe"]).toContain(laundry.baskets.find((basket) => basket.id === second).stage);
  expect(errors).toEqual([]);
});

test("Pralnia PR4: sortowanie bez błędu i z błędami, prasowanie przeciągnięciem żelazka i porwana skarpetka", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  const sheet = page.locator(".farma-sheet");

  // Otwarta pralnia (bez listu — od razu), rano kosze na ladzie (dzień 45 z ziarnem testu: kosz Henia z prasowaniem
  // i skarpetkami oraz drugi kosz).
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(8);
    F.setDay(44);
    F.setLevel("pralnia", 1);
  });
  await farm(page, () => window.SowiaFarma.sleep());
  await farm(page, () => window.SowiaFarma.closeSheet());
  let laundry = await farm(page, () => window.SowiaFarma.laundry());
  const ironed = laundry.baskets.find((basket) => basket.wants.iron && basket.items.includes("skarpetki"));
  const other = laundry.baskets.find((basket) => basket.id !== ironed?.id);
  expect(ironed).toBeTruthy();
  expect(other).toBeTruthy();
  await farm(page, () => window.SowiaFarma.enter("pralnia"));
  await farm(page, () => window.SowiaFarma.setWeather("slonce"));
  await farm(page, () => window.SowiaFarma.openLaundry());

  // Kosz z prasowaniem: rysowana ikonka żelazka przy życzeniu.
  const one = await basketCard(sheet, ironed.id);
  await expect(one.card.locator('.farma-wish[data-wish="iron"] svg.farma-icon-svg')).toBeVisible();

  // Sortowanie bez błędu: trzy duże koszyki, rzecz po rzeczy.
  await expect(one.next).toHaveText("Dalej: Sortuj");
  await one.next.click();
  await expect(sheet.getByRole("heading", { name: /^Sortowanie — kosz / })).toBeVisible();
  await expect(sheet.locator(".farma-sort-bin")).toHaveCount(3);
  for (const bin of ["biale", "kolorowe", "delikatne"]) {
    const box = await sheet.locator(`[data-bin="${bin}"]`).boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(56);
  }
  await playSort(sheet);
  await expect(page.locator("[data-live]")).toContainText("Posortowane bez błędu — gwiazdka za sortowanie!");
  await expect(one.next).toHaveText("Dalej: Do balii");
  await expect(one.card.locator(".farma-item-name")).toHaveText(/★★$/);

  // Drugi kosz — dwa razy zły koszyk: dymki „Ups!”, bez gwiazdki za sortowanie.
  const two = await basketCard(sheet, other.id);
  await two.next.click();
  await playSort(sheet, 2);
  await expect(page.locator("[data-live]")).toContainText("2 błędy, tym razem bez gwiazdki za sortowanie");
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(laundry.baskets.find((basket) => basket.id === ironed.id).sorted).toBe(0);
  expect(laundry.baskets.find((basket) => basket.id === other.id).sorted).toBe(2);

  // Pranie i sznurek; wiatr porywa skarpetkę (jak w wietrzny dzień), pranie schnie dalej.
  await one.next.click();
  await farm(page, () => window.SowiaFarma.laundryStep(25));
  await expect(one.next).toHaveText("Dalej: Na sznurek");
  await one.next.click();
  const sock = await farm(page, (id) => window.SowiaFarma.windSock(id), ironed.id);
  expect(sock?.basket).toBe(ironed.id);
  await expect(one.card.locator(".farma-basket-stage")).toContainText("Wiatr porwał skarpetkę");
  await farm(page, () => window.SowiaFarma.laundryStep(12));

  // Prasowanie: żelazko z duszą — każde zagniecenie po dwóch przejściach.
  await expect(one.next).toHaveText("Dalej: Prasuj");
  await one.next.click();
  await expect(sheet.getByRole("heading", { name: /^Prasowanie — kosz / })).toBeVisible();
  await expect(sheet.locator(".farma-iron-left")).toContainText("Zostało zagnieceń:");
  await playIron(page, sheet);
  await expect(page.locator("[data-live]")).toContainText("gładkie jak kartka");
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(laundry.baskets.find((basket) => basket.id === ironed.id).done.iron).toBe(true);

  // Bez skarpetki kosz czeka; Sówka łapie ją na podwórku.
  await expect(one.next).toHaveText("Dalej: Złap skarpetkę");
  await expect(one.next).toBeDisabled();
  await expect(one.card.locator(".farma-basket-stage")).toContainText("brakuje tylko skarpetki");
  await farm(page, () => window.SowiaFarma.closeSheet());
  expect(await farm(page, () => window.SowiaFarma.hint())).toContain("Wiatr porwał skarpetkę!");
  await clickTile(page, sock.x, sock.y);
  // Dymki pokazują się po kolei (jeden naraz) — tekst ostatniego od razu w linijce [data-live].
  await expect(page.locator("[data-live]")).toContainText("Złapana! Skarpetka wraca do kosza");
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(laundry.sock).toBeNull();

  // Wydanie: trzy gwiazdki (sortowanie bez błędu i prasowanie).
  await farm(page, () => window.SowiaFarma.openLaundry());
  await expect(one.next).toHaveText("Dalej: Wydaj");
  await one.next.click();
  await expect(page.locator("[data-live]")).toContainText("★★★");
  expect(errors).toEqual([]);
});

test("Pralnia PR5: druga pralka i suszarka z Warsztatu, żelazko parowe z Kuźni, szpulka nici — dwa prania naraz i suszarka w deszcz", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  const sheet = page.locator(".farma-sheet");
  const live = page.locator("[data-live]");

  // Odnowiona pralnia z pierwszą pralką (zamiast balii).
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(8);
    F.setDay(43);
    F.setLevel("pralnia", 1);
    F.setLevel("pralka", 1);
    F.setMoney(60000);
    F.give("ruda:miedz", 10);
  });

  // Warsztat Pójdźki: druga pralka i suszarka bębnowa — gotowe jutro rano.
  await farm(page, () => window.SowiaFarma.shop("warsztat"));
  for (const id of ["pralki", "suszarka"]) {
    const order = sheet.locator(`[data-buy="ulepszenie:${id}"]`);
    await expect(order).toBeEnabled();
    await order.click();
    await expect(live).toContainText("Zamówione — gotowe jutro rano!");
  }
  await expect(sheet.locator('[data-buy="ulepszenie:pralka"]')).toBeEnabled();
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Kuźnia Bogny: żelazko parowe od razu (Dziupaki i ruda miedzi).
  await farm(page, () => window.SowiaFarma.shop("kuznia"));
  await expect(sheet.locator('[data-forge-buy="zelazko"]')).toBeEnabled();
  await sheet.locator('[data-forge-buy="zelazko"]').click();
  await expect(live).toContainText("Żelazko parowe czeka już w Pralni pod Bąbelkiem!");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Przytulne Gniazdko: szpulka nici (grupa „Do pralni”).
  await farm(page, () => window.SowiaFarma.shop("gniazdko"));
  await expect(sheet.locator('[data-seed-group="pralnia"]')).toHaveText("Do pralni");
  await sheet.locator('[data-buy="nici"]').click();
  await expect(live).toContainText("Kupione: 1 × Szpulka nici");
  await farm(page, () => window.SowiaFarma.closeSheet());
  let saved = await farm(page, () => window.SowiaFarma.state());
  expect([saved.levels.zelazko, saved.bag.nici, saved.bag["ruda:miedz"] || 0]).toEqual([1, 1, 0]);
  expect(saved.pending.map((entry) => entry.id).sort()).toEqual(["pralki", "suszarka"]);

  // Rano: druga pralka i suszarka stoją w pralni.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet).toContainText("Gotowe: Druga pralka.");
  await expect(sheet).toContainText("Gotowe: Suszarka bębnowa.");
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => window.SowiaFarma.enter("pralnia"));
  const scene = await farm(page, () => window.SowiaFarma.scene());
  expect(scene.objects.filter((object) => object.kind === "washer")).toHaveLength(2);
  await farm(page, () => window.SowiaFarma.setWeather("deszcz"));
  let laundry = await farm(page, () => window.SowiaFarma.laundry());
  const [first, second] = laundry.baskets;
  expect(second).toBeTruthy();
  await farm(page, () => window.SowiaFarma.openLaundry());

  // Dwa kosze w dwóch pralkach naraz.
  for (const basket of [first, second]) {
    const card = await basketCard(sheet, basket.id);
    await card.next.click();
    await playSort(sheet);
    await expect(card.next).toHaveText("Dalej: Do pralki");
    await card.next.click();
    await expect(live).toContainText("Pralka: pranie");
  }
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(laundry.machines.pralka.map((slot) => slot?.basket)).toEqual([first.id, second.id]);
  await farm(page, () => window.SowiaFarma.laundryStep(12));

  // Deszcz — pierwszy kosz do suszarki (schnie mimo pogody), drugi już tylko na sznurek.
  const one = await basketCard(sheet, first.id);
  const two = await basketCard(sheet, second.id);
  await expect(one.next).toHaveText("Dalej: Do suszarki");
  await one.next.click();
  await expect(live).toContainText("Suszarka: pranie");
  await expect(two.next).toHaveText("Dalej: Na sznurek");
  await farm(page, () => window.SowiaFarma.laundryStep(8));
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(["suche", "gotowe"]).toContain(laundry.baskets.find((basket) => basket.id === first.id).stage);

  // Prasowanie parowym żelazkiem (gdy klient chce), potem wydanie.
  if ((await one.next.textContent()) === "Dalej: Prasuj") {
    await one.next.click();
    await playIron(page, sheet);
    await expect(live).toContainText("gładkie jak kartka");
  }
  await expect(one.next).toHaveText("Dalej: Wydaj");
  await one.next.click();
  await expect(live).toContainText("„Dziękuję, Sówko!”");
  expect(errors).toEqual([]);
});

test("Pralnia PR6: sowa-robot Trybik z Warsztatu — nakręcony stuknięciem wiesza pranie, zacięty naprawiony w arkuszu", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  const sheet = page.locator(".farma-sheet");
  const live = page.locator("[data-live]");

  // Odnowiona pralnia; Dziupaki i ruda miedzi na Trybika.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(8);
    F.setDay(43);
    F.setLevel("pralnia", 1);
    F.setMoney(20000);
    F.give("ruda:miedz", 10);
  });

  // Warsztat Pójdźki: Sowa-robot Trybik — gotowy jutro rano.
  await farm(page, () => window.SowiaFarma.shop("warsztat"));
  const order = sheet.locator('[data-buy="ulepszenie:trybik"]');
  await expect(order).toBeEnabled();
  await order.click();
  await expect(live).toContainText("Zamówione — gotowe jutro rano!");
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet).toContainText("Gotowe: Sowa-robot Trybik.");
  await expect(sheet).toContainText("Trybik czeka w pralni");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Rano w pralni Trybik śpi z kluczykiem — podpowiedź; stuknięcie robota palcem go nakręca (dzień 44 — bez zacięcia).
  await farm(page, () => window.SowiaFarma.enter("pralnia"));
  await farm(page, () => window.SowiaFarma.setWeather("slonce"));
  expect(await farm(page, () => window.SowiaFarma.hint())).toContain("Trybik śpi z kluczykiem");
  const scene = await farm(page, () => window.SowiaFarma.scene());
  const robot = scene.objects.find((object) => object.id === "robot-trybik");
  expect(robot).toBeTruthy();
  await clickTile(page, robot.x, robot.y);
  await expect(live).toContainText("Trybik nakręcony! Tik-tak");
  let saved = await farm(page, () => window.SowiaFarma.state());
  expect(saved.pralnia.robots.trybik).toEqual({ wound: 44, jam: 0 });

  // Arkusz pralni: Trybik pracuje (przycisk wyłączony); kosz do balii — uprane pranie Trybik wiesza na sznurku.
  await farm(page, () => window.SowiaFarma.openLaundry());
  const row = sheet.locator('.farma-robot[data-robot="trybik"]');
  const tap = row.locator("[data-robot-tap]");
  await expect(row).toHaveAttribute("data-robot-state", "pracuje");
  await expect(tap).toHaveText("Pracuje");
  await expect(tap).toBeDisabled();
  let laundry = await farm(page, () => window.SowiaFarma.laundry());
  const [first, second] = laundry.baskets;
  expect(second).toBeTruthy();
  const one = await basketCard(sheet, first.id);
  await one.next.click();
  await playSort(sheet);
  await expect(one.next).toHaveText("Dalej: Do balii");
  await one.next.click();
  await farm(page, () => window.SowiaFarma.laundryStep(25));
  await expect(live).toContainText("Trybik powiesił pranie");
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(laundry.machines.sznurek.some((slot) => slot?.basket === first.id)).toBe(true);
  expect(laundry.machines.pralka).toEqual([null]);

  // Dzień 47 (z ziarnem testu Trybik się wtedy zacina): nakręcenie przyciskiem „Nakręć”, przy pierwszej pracy
  // iskierka — „Napraw” w arkuszu i Trybik od razu wiesza pranie.
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => window.SowiaFarma.setDay(47));
  await farm(page, () => window.SowiaFarma.openLaundry());
  await expect(row).toHaveAttribute("data-robot-state", "spi");
  await expect(tap).toHaveText("Nakręć");
  await tap.click();
  await expect(live).toContainText("Trybik nakręcony!");
  await expect(row).toHaveAttribute("data-robot-state", "pracuje");
  const two = await basketCard(sheet, second.id);
  await two.next.click();
  await playSort(sheet);
  await expect(two.next).toHaveText("Dalej: Do balii");
  await two.next.click();
  await farm(page, () => window.SowiaFarma.laundryStep(25));
  await expect(live).toContainText("Trybik się zaciął!");
  await expect(row).toHaveAttribute("data-robot-state", "zaciety");
  await expect(tap).toHaveText("Napraw");
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(laundry.baskets.find((basket) => basket.id === second.id).stage).toBe("mokre");
  await tap.click();
  await expect(live).toContainText("Trybik powiesił pranie");
  await expect(row).toHaveAttribute("data-robot-state", "pracuje");
  saved = await farm(page, () => window.SowiaFarma.state());
  expect(saved.pralnia.robots.trybik).toEqual({ wound: 47, jam: 2 });
  expect(saved.pralnia.machines.sznurek.some((slot) => slot?.basket === second.id)).toBe(true);
  expect(errors).toEqual([]);
});

test("Pralnia 2026-12-15: ściana z drzwiami tarasowymi, Dłuższy sznurek ze Stolarni, Drugi sznurek z Sowiego Butiku, w deszcz do suszarki", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  // Drugi sznurek kupiony w Sowim Butiku (dziennik „kupione”) — Farma odbiera go przy wejściu, jeszcze przed pralnią.
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 0,
    doladowano: 599,
    wydano: 599,
    kupione: { "farma:drugi-sznurek": { at: 1, cena: 599 } },
    zapasy: {},
  });
  await openFarm(page, project);
  const sheet = page.locator(".farma-sheet");
  const live = page.locator("[data-live]");
  await expect
    .poll(() => farm(page, () => window.SowiaFarma.state().pralnia?.secondLine), { timeout: 15_000 })
    .toBe(true);
  await expect(
    page.locator(".sowie-toast-chip", {
      hasText: "Z Sowiego Butiku: Drugi sznurek — zawiśnie na podwórku Pralni pod Bąbelkiem",
    }),
  ).toBeVisible({ timeout: 15_000 });

  // Odnowiona pralnia bez suszarki; Stolarnia Bartka: Dłuższy sznurek — gotowy jutro rano.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(8);
    F.setDay(43);
    F.setLevel("pralnia", 1);
    F.setMoney(20000);
  });
  await farm(page, () => window.SowiaFarma.shop("stolarnia"));
  await expect(sheet).toContainText("Dłuższy sznurek (4 kosze)");
  const order = sheet.locator('[data-buy="ulepszenie:sznurek"]');
  await expect(order).toBeEnabled();
  await order.click();
  await expect(live).toContainText("Zamówione — gotowe jutro rano!");
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet).toContainText("Gotowe: Dłuższy sznurek (4 kosze).");
  await expect(sheet).toContainText("na sznurku zmieści się 4 kosze");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Pralnia: 22 kafelki, dwa sznurki po 4 miejsca na podwórku, ściana z drzwiami tarasowymi (szyby zajęte).
  await farm(page, () => window.SowiaFarma.enter("pralnia"));
  await farm(page, () => window.SowiaFarma.setWeather("deszcz"));
  const scene = await farm(page, () => window.SowiaFarma.scene());
  expect([scene.w, scene.lineW, scene.lines, scene.patio, scene.blocked]).toEqual([
    22,
    4,
    2,
    [4, 7],
    [
      [14, 3],
      [14, 7],
    ],
  ]);
  expect(
    scene.objects.filter((object) => object.kind === "line").map((object) => [object.id, object.x, object.y, object.w]),
  ).toEqual([
    ["sznurek", 16, 4, 4],
    ["sznurek-2", 16, 6, 4],
  ]);
  // Sówka przechodzi drzwiami tarasowymi na podwórko, a na szybie nie staje.
  await clickTile(page, 15, 5);
  let owl = await farm(page, () => window.SowiaFarma.owl());
  expect([owl.tx, owl.ty]).toEqual([15, 5]);
  await clickTile(page, 14, 3);
  owl = await farm(page, () => window.SowiaFarma.owl());
  expect([owl.tx, owl.ty]).not.toEqual([14, 3]);
  expect(await farm(page, () => window.SowiaFarma.hint())).not.toContain("undefined");

  // Deszcz: kosz do balii i na sznurek — nie schnie; podpowiedź mówi, że poczeka.
  await farm(page, () => window.SowiaFarma.openLaundry());
  let laundry = await farm(page, () => window.SowiaFarma.laundry());
  const [first] = laundry.baskets;
  const one = await basketCard(sheet, first.id);
  await one.next.click();
  await playSort(sheet);
  await one.next.click();
  await farm(page, () => window.SowiaFarma.laundryStep(25));
  await expect(one.next).toHaveText("Dalej: Na sznurek");
  await one.next.click();
  await expect(live).toContainText("pada deszcz, więc nie schnie");
  await expect(one.card.locator(".farma-basket-stage")).toContainText(
    "Na sznurku — pada deszcz, pranie nie schnie. Poczeka, aż przestanie padać.",
  );
  await expect(one.next).toHaveText("Dalej: Czekaj");
  await farm(page, () => window.SowiaFarma.laundryStep(300));
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(laundry.baskets.find((basket) => basket.id === first.id).stage).toBe("suszenie");
  await farm(page, () => window.SowiaFarma.closeSheet());
  expect(await farm(page, () => window.SowiaFarma.hint())).toContain("pranie na sznurku nie schnie, poczeka");

  // Noc w deszcz: pranie zostaje na sznurku (Poranek), a z suszarką — „Dalej: Do suszarki” i schnie mimo deszczu.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet).toContainText("pranie na sznurku w pralni (1 kosz)");
  await farm(page, () => window.SowiaFarma.closeSheet());
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(laundry.baskets.find((basket) => basket.id === first.id).stage).toBe("suszenie");
  await farm(page, () => {
    window.SowiaFarma.setWeather("snieg");
    window.SowiaFarma.setLevel("suszarka", 1);
  });
  await farm(page, () => window.SowiaFarma.openLaundry());
  await expect(one.next).toHaveText("Dalej: Do suszarki");
  await expect(one.card.locator(".farma-basket-stage")).toContainText(
    "sypie śnieg, pranie nie schnie. Przełóż je do suszarki",
  );
  await one.next.click();
  await expect(live).toContainText("Ze sznurka do suszarki: pranie");
  await farm(page, () => window.SowiaFarma.laundryStep(10));
  laundry = await farm(page, () => window.SowiaFarma.laundry());
  expect(["suche", "gotowe"]).toContain(laundry.baskets.find((basket) => basket.id === first.id).stage);
  expect(laundry.machines.sznurek.filter(Boolean)).toEqual([]);
  expect(errors).toEqual([]);
});

test("Pralnia PR7: Wielkie pranie dzień po festynie, magiel i wydanie na wózku Bartka („Bartek zawiezie!”)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  const sheet = page.locator(".farma-sheet");
  const live = page.locator("[data-live]");
  // Festyn lata (38. dzień — 10. dzień lata); Bartek z 10 kwiatkami (wózek), magiel prasuje sam.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(8);
    F.setDay(38);
    F.setLevel("pralnia", 1);
    F.setLevel("zelazko", 2);
    F.befriend("bartek", 50);
    F.setPests({ pigeons: [], boars: null });
  });
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet).toContainText(
    "Wielkie pranie! Henio po festynie przyniósł do pralni 8 obrusów — termin 2 dni, zapłata podwójna.",
  );
  await farm(page, () => window.SowiaFarma.closeSheet());
  if ((await farm(page, () => window.SowiaFarma.scene().kind)) !== "farma")
    await farm(page, () => window.SowiaFarma.leave());
  const laundry = await farm(page, () => window.SowiaFarma.laundry());
  const big = laundry.baskets.find((basket) => basket.big);
  expect([big.who, big.items.length, big.due - big.day, big.wants.iron]).toEqual(["henio", 8, 2, true]);
  expect(laundry.baskets[0].id).toBe(big.id);

  // Kosz Wielkiego prania krok po kroku: sortowanie 8 obrusów, balia, sznurek, magiel.
  await farm(page, () => window.SowiaFarma.setWeather("slonce"));
  expect(await farm(page, () => window.SowiaFarma.openLaundry())).toBe(true);
  const one = await basketCard(sheet, big.id);
  await expect(one.card.locator(".farma-item-name")).toContainText("Wielkie pranie Henia");
  await one.next.click();
  await playSort(sheet);
  await expect(one.next).toHaveText("Dalej: Do balii");
  await one.next.click();
  await farm(page, () => window.SowiaFarma.laundryStep(25));
  await expect(one.next).toHaveText("Dalej: Na sznurek");
  await one.next.click();
  await farm(page, () => window.SowiaFarma.laundryStep(12));
  await expect(one.next).toHaveText("Dalej: Prasuj");
  await one.next.click();
  await expect(live).toContainText("Magiel: wyprasowane w mig");
  await expect(one.next).toHaveText("Dalej: Wydaj");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Wózek Bartka przy skrzynce sprzedaży: gotowy kosz z pralni — „Bartek zawiezie!”.
  await farm(page, () => window.SowiaFarma.focus(10, 22));
  await clickTile(page, 12, 21);
  const board = sheet.locator('.farma-board[data-wagon="1"]');
  await expect(board).toBeVisible();
  const list = board.locator(".farma-wagon-laundry");
  await expect(list).toContainText("Gotowe kosze z Pralni pod Bąbelkiem — Bartek zawiezie je klientom.");
  await expect(list.locator("[data-wagon-row]")).toHaveCount(1);
  await expect(list.locator(`[data-wagon-row="${big.id}"]`)).toContainText("Wielkie pranie Henia");
  const before = await farm(page, () => window.SowiaFarma.state());
  await list.locator(`[data-wagon-basket="${big.id}"]`).click();
  // Dymek wydania od razu w [data-live]; chmurka komunikatu czeka w kolejce za wcześniejszymi (test klika szybciej
  // niż gracz — po jednej chmurce naraz).
  await expect(live).toContainText("Bartek zawiózł Wielkie pranie Henia");
  await expect(live).toContainText("Wielkie pranie × 2");
  await expect(board.locator(".farma-wagon-laundry [data-wagon-row]")).toHaveCount(0);
  await expect(board.locator(".farma-wagon-laundry")).toContainText("W pralni nie ma gotowych koszy");
  const after = await farm(page, () => window.SowiaFarma.state());
  expect(after.money).toBeGreaterThan(before.money);
  expect(after.stats.washed).toBe(1);
  expect(after.pralnia.baskets.some((basket) => basket.id === big.id)).toBe(false);
  expect(after.pralnia.best).toBe(1);
  await sheet.getByRole("button", { name: "Wróć na farmę" }).click();
  expect(errors).toEqual([]);
});
