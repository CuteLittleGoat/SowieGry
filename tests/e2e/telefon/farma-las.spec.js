// Sowia Farma — Las za farmą (Analiza 13, etapy L2–L6) na telefonach: przed listem Wujka brama w płocie zostaje
// zamknięta, rano 3. dnia list „Las za bramą” otwiera Las; brama prowadzi do Lasu (Sówka przy furtce), chochliki Pracu
// Pracu uciekają przed „Hu-hu!”, stos zaległych maili po trzech huknięciach oddaje polanę, runo trafia do plecaka,
// kopalnia stoi na pierwszej polanie (Przedsionek, powrót do Lasu, wyprawa w toku — skrót z bramy), furtka wraca na
// farmę; Dziczy zakątek (korytko, trufla), zabłąkana kózka w krzaku i Tryb Przytulny (polany otwierają się same);
// etap L5 — latarenka na Ćmiej polance, rano ćmy na karcie „Poranek” i Album ciem (z karty i z plecaka); etap L6 —
// list Wujka z leśnym przepisem po odzyskaniu polany i leśne przysmaki w Książce kucharskiej; Las na mapie (L6b).
// Testy nie czekają na klatki — używają haków `window.SowiaFarma`.
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 90_000 });

// Otwiera Sowią Farmę na emulatorze (nowa farma — z ziarnem testu; `again` — ta z bazy) i czeka na grę i atlas.
async function openFarm(page, project, { again = false } = {}) {
  const url = again
    ? cloudUrl("/SowiaFarma/", project)
    : cloudUrl("/SowiaFarma/", project, "&ziarno=f-las-e2e&poranek=0");
  await page.goto(url, { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

// Kod uruchomiony w stronie gry (haki `window.SowiaFarma`).
const farm = (page, fn, arg) => page.evaluate(fn, arg);
// Komunikat (dymek u dołu ekranu) z tekstem `text`. Komunikaty pokazują się po kolei — następny czeka, aż poprzedni
// zniknie, więc przy kilku z rzędu test czeka dłużej.
const toastWith = (page, text) => page.locator(".sowie-toast-chip", { hasText: text }).last();
// Kafelek, na którym stoi Sówka.
const owlTile = (page) =>
  farm(page, () => {
    const owl = window.SowiaFarma.owl();
    return [owl.tx, owl.ty];
  });
// Dzisiejsze runo, chochliki i trufla z kafelkami (hak `woods`).
const woods = (page) => farm(page, () => window.SowiaFarma.woods());

// Zamyka kartę „Poranek” przyciskiem „Do pracy!”.
async function closeMorning(page) {
  await expect(page.getByRole("heading", { name: /^Poranek · Dzień \d+/ })).toBeVisible();
  await page.getByRole("button", { name: "Do pracy!" }).click();
  await expect(page.locator(".farma-sheet")).toHaveCount(0);
}

// Stuknięcie palcem kafelka świata (x, y) — Sówka najpierw obok (kamera nad nią), potem koniec ruchu (`settle`).
async function clickTile(page, x, y, { from = [x, y + 1] } = {}) {
  await farm(page, ([fx, fy]) => window.SowiaFarma.focus(fx, fy), from);
  const box = await page.locator("[data-world]").boundingBox();
  const point = await farm(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  await page.mouse.click(box.x + point.x, box.y + point.y);
  await farm(page, () => window.SowiaFarma.settle());
}

// Brama w płocie farmy (9, 3) — stuknięcie palcem, Sówka stoi pod nią.
const tapGate = (page) => clickTile(page, 9, 3);

/** Stuknięcie kafelka hakiem (bez wskaźnika) i koniec lotu. */
const tap = (page, x, y) =>
  farm(
    page,
    ([tx, ty]) => {
      window.SowiaFarma.tap(tx, ty);
      window.SowiaFarma.settle();
    },
    [x, y],
  );

test("Las L2–L3: brama przed listem, list Wujka 3. dnia, chochliki, stos maili, runo, furtka i zapis Lasu", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  // 1. dzień: Las i kopalnia jeszcze zamknięte — brama mówi, że Wujek Roman napisze.
  await tapGate(page);
  await expect(toastWith(page, "Za bramą jest Las")).toBeVisible();
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");

  // Dwie noce: rano 3. dnia list Wujka „Las za bramą” i pierwsza linijka Lasu na karcie „Poranek”.
  await farm(page, () => window.SowiaFarma.sleep());
  await closeMorning(page);
  await farm(page, () => window.SowiaFarma.sleep());
  const sheet = page.locator(".farma-sheet");
  await expect(sheet).toContainText("Poczta: Las za bramą");
  await expect(sheet).toContainText("W Lesie za farmą:");
  await closeMorning(page);
  const las = await farm(page, () => window.SowiaFarma.state().las);
  expect(las.open).toBe(true);
  expect(las.glades).toEqual(["brama"]);

  // Brama → Las: Sówka przy furtce na dole mapy.
  await tapGate(page);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("las");
  expect(await owlTile(page)).toEqual([5, 24]);

  // Chochliki: pierwszy palcem („Hu-hu! Jestem na urlopie!”), reszta hakiem — aż nikt nie pilnuje stosu.
  let today = await woods(page);
  expect(today.imps.length).toBeGreaterThan(0);
  const first = today.imps[0];
  await clickTile(page, first.tile.x, first.tile.y);
  await expect(toastWith(page, "Hu-hu! Jestem na urlopie!")).toBeVisible();
  for (let guard = 0; guard < 12; guard += 1) {
    today = await woods(page);
    if (!today.imps.length) break;
    await tap(page, today.imps[0].tile.x, today.imps[0].tile.y);
  }
  expect((await woods(page)).imps).toEqual([]);
  expect((await farm(page, () => window.SowiaFarma.state().las.stats.imps)) || 0).toBeGreaterThan(0);

  // Stos maili na ścieżce do Zagajnika (5, 18): trzy huknięcia palcem — kartki fruwają, polana wraca. Komunikaty
  // czekają w kolejce za „Hu-hu!” — sprawdzamy stan stosu, a na końcu komunikat o odzyskanej polanie.
  const hits = () => farm(page, () => window.SowiaFarma.state().las.pile?.hits ?? null);
  await clickTile(page, 5, 18);
  expect(await hits()).toBe(1);
  await clickTile(page, 5, 18);
  expect(await hits()).toBe(2);
  await clickTile(page, 5, 18);
  await expect(toastWith(page, "znowu jest Twoja")).toBeVisible({ timeout: 15_000 });
  expect(await farm(page, () => window.SowiaFarma.state().las.glades)).toEqual(["brama", "zagajnik"]);
  expect(await farm(page, () => window.SowiaFarma.state().las.pile)).toBeNull();

  // Runo palcem → plecak.
  today = await woods(page);
  expect(today.spots.length).toBeGreaterThan(0);
  const spot = today.spots[0];
  const before = await farm(page, (key) => window.SowiaFarma.state().bag[key] || 0, spot.key);
  await clickTile(page, spot.tile.x, spot.tile.y);
  await expect(toastWith(page, "Runo: +1")).toBeVisible({ timeout: 15_000 });
  expect(await farm(page, (key) => window.SowiaFarma.state().bag[key] || 0, spot.key)).toBe(before + 1);
  expect((await woods(page)).spots.length).toBe(today.spots.length - 1);

  // Wejście do kopalni na pierwszej polanie — przed 29. dniem zamknięte.
  await tap(page, 1, 19);
  await expect(toastWith(page, "Kopalnia jest jeszcze zamknięta")).toBeVisible({ timeout: 15_000 });
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("las");

  // Zapis: Las w dokumencie gry `farma` (polany, statystyki).
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      const saved = doc?.state ? JSON.parse(doc.state).las : null;
      return saved ? [saved.open, saved.glades.join(","), saved.stats.imps > 0] : null;
    })
    .toEqual([true, "brama,zagajnik", true]);

  // Furtka „Na farmę” (5, 25) → farma, Sówka pod bramą w płocie.
  await clickTile(page, 5, 25, { from: [5, 24] });
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");
  expect(await owlTile(page)).toEqual([9, 4]);
  expect(errors).toEqual([]);
});

test("Las L2: kopalnia na polanie — Przedsionek, powrót do Lasu, wyprawa w toku prosto z bramy", async ({
  page: first,
}, testInfo) => {
  let page = first;
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    window.SowiaFarma.setDay(29);
    window.SowiaFarma.forestMorning();
  });
  await tapGate(page);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("las");
  // Wejście do kopalni (1, 19) palcem → Przedsionek.
  await clickTile(page, 1, 19, { from: [1, 21] });
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.getByRole("heading", { name: "Przedsionek · poziom 0" })).toBeVisible();
  expect(await farm(page, () => window.SowiaFarma.mineScene().kind)).toBe("przedsionek");
  // Wyjście z Przedsionka — z powrotem w Lesie, pod wejściem do kopalni.
  await sheet.locator("[data-mine-leave]").click();
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("las");
  expect(await owlTile(page)).toEqual([1, 21]);

  // Wyprawa w toku: po ponownym otwarciu gry brama prowadzi prosto do kopalni (ten sam poziom).
  await farm(page, () => {
    window.SowiaFarma.enterMine();
    window.SowiaFarma.closeSheet();
  });
  await farm(page, () => window.SowiaFarma.mineStart("wojowniczka"));
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? (JSON.parse(doc.state).adventure?.mine?.run?.level ?? null) : null;
    })
    .toBe(1);
  const again = await page.context().newPage();
  const errorsAgain = watchErrors(again);
  await page.close();
  page = again;
  await openFarm(page, project, { again: true });
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");
  await tapGate(page);
  expect(await farm(page, () => window.SowiaFarma.mineScene().kind)).toBe("kopalnia");
  expect(errors).toEqual([]);
  expect(errorsAgain).toEqual([]);
});

test("Las L3–L4: korytko dzików i trufla, zabłąkana kózka w krzaku, Tryb Przytulny przy mgiełce", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  await farm(page, () => {
    window.SowiaFarma.setDay(4);
    window.SowiaFarma.forestMorning();
    window.SowiaFarma.setForest({ glades: ["brama", "zagajnik", "zakatek"], pile: null, imps: [] });
    window.SowiaFarma.give("las:zoladz", 3);
  });
  await tapGate(page);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("las");
  // Korytko (4, 8): trzy żołędzie z plecaka; drugi raz tego dnia — „najedzone”.
  await clickTile(page, 4, 8);
  await expect(toastWith(page, "Do korytka: 3 żołędzie")).toBeVisible();
  expect(await farm(page, () => window.SowiaFarma.state().bag["las:zoladz"] || 0)).toBe(0);
  await tap(page, 4, 8);
  await expect(toastWith(page, "Dziki są już dziś najedzone")).toBeVisible({ timeout: 15_000 });
  // Noc: rano linijka o dzikach na karcie „Poranek”.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(page.locator(".farma-sheet")).toContainText("Dziki zjadły w nocy żołędzie z korytka");
  await closeMorning(page);

  // Trufla przy legowisku (3, 7) → plecak.
  await farm(page, () => window.SowiaFarma.setForest({ truffles: 1, imps: [] }));
  await tapGate(page);
  const truffle = (await woods(page)).truffle;
  expect(truffle).toEqual({ x: 3, y: 7 });
  const truffles = await farm(page, () => window.SowiaFarma.state().bag.trufla || 0);
  await clickTile(page, truffle.x, truffle.y);
  await expect(toastWith(page, "Trufla!")).toBeVisible();
  expect(await farm(page, () => window.SowiaFarma.state().bag.trufla || 0)).toBe(truffles + 1);
  expect((await woods(page)).truffle).toBeNull();

  // Zabłąkana kózka w krzaku na Polanie przy bramie: zły krzak (1, 23) — szyszki; dobry (10, 20) — „Meee!”.
  await farm(page, () =>
    window.SowiaFarma.setForest({
      lostGoat: { day: window.SowiaFarma.state().day, goat: "sprezynka", glade: "brama", bush: 0, tries: 0 },
    }),
  );
  await clickTile(page, 1, 23, { from: [2, 23] });
  await expect(toastWith(page, "Tu tylko szyszki i liście")).toBeVisible({ timeout: 15_000 });
  await clickTile(page, 10, 20, { from: [9, 20] });
  await expect(toastWith(page, "kózka Sprężynka się znalazła")).toBeVisible({ timeout: 15_000 });
  const las = await farm(page, () => window.SowiaFarma.state().las);
  expect(las.lostGoat).toBeNull();
  expect(las.stats.goats).toBe(1);

  // Tryb Przytulny (Pauza → Ustawienia): mgiełka nad zamkniętą polaną mówi, że polany otwierają się same.
  await page.locator(".farma-pause").click();
  const dialog = page.getByRole("dialog", { name: "Pauza" });
  await dialog.getByRole("button", { name: "Ustawienia" }).click();
  const cozy = dialog.getByRole("button", { name: /Tryb Przytulny/ });
  await cozy.click();
  await expect(cozy).toHaveAttribute("aria-pressed", "true");
  await dialog.getByRole("button", { name: "Gotowe" }).click();
  await dialog.getByRole("button", { name: "Wznów" }).click();
  await expect(dialog).toBeHidden();
  await tap(page, 3, 2);
  await expect(toastWith(page, "W Trybie Przytulnym polany otwierają się same")).toBeVisible();
  // Przytulny poranek: bez chochlików, jedna polana otwiera się sama.
  const events = await farm(page, () => window.SowiaFarma.forestMorning({ cozy: true }));
  expect(events.map((event) => event.type)).toContain("gladeOpened");
  expect((await woods(page)).imps).toEqual([]);
  expect(await farm(page, () => window.SowiaFarma.state().las.glades)).toContain("polanka");
  expect(errors).toEqual([]);
});

test("Las L5: latarenka na Ćmiej polance, ćmy na karcie „Poranek”, Album ciem z karty i z plecaka, zapis albumu", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    window.SowiaFarma.setDay(4);
    window.SowiaFarma.forestMorning();
    window.SowiaFarma.setForest({ glades: ["brama", "zagajnik", "zakatek", "polanka"], pile: null, imps: [] });
  });
  await tapGate(page);
  // Gałąź (7, 1): pierwsze stuknięcie — latarenka wisi; drugie — Album ciem (jeszcze pusty).
  await clickTile(page, 7, 1, { from: [7, 2] });
  await expect(toastWith(page, "Latarenka wisi na gałęzi")).toBeVisible();
  expect(await farm(page, () => window.SowiaFarma.state().las.lantern.hungDay)).toBe(4);
  await tap(page, 7, 1);
  const album = page.locator(".farma-sheet.is-album");
  await expect(album.getByRole("heading", { name: "Album ciem" })).toBeVisible();
  await expect(album).toContainText("W albumie: 0 z 12 ciem. Latarenka wisi");
  await expect(album.locator("[data-moth][data-found='0']")).toHaveCount(12);
  await album.locator("[data-modal-actions]").getByRole("button", { name: "Zamknij" }).click();
  await expect(page.locator(".farma-sheet")).toHaveCount(0);

  // Noc: rano blok „W nocy przyleciały:” z rysunkami ciem, „Nowa w albumie!” i Dziupakami za nowe.
  const money = await farm(page, () => window.SowiaFarma.state().money);
  await farm(page, () => window.SowiaFarma.sleep());
  const card = page.locator(".farma-moths");
  await expect(card).toContainText("W nocy przyleciały:");
  const list = (await card.getAttribute("data-moths")).split(" ");
  expect(list.length).toBeGreaterThanOrEqual(1);
  await expect(card.locator(".farma-moth-new")).toHaveCount(list.length);
  await expect(card.locator("img.farma-moth-pic")).toHaveCount(list.length);
  await expect(card).toContainText(`+${list.length * 20} Dziupaków`);
  expect(await farm(page, () => window.SowiaFarma.state().money)).toBeGreaterThanOrEqual(money + list.length * 20);
  // „Album ciem” z karty — znane ćmy z nazwą; „Wróć” — z powrotem do karty „Poranek”.
  await card.getByRole("button", { name: "Album ciem" }).click();
  await expect(album).toContainText(`W albumie: ${list.length} z 12 ciem`);
  await expect(album.locator("[data-moth][data-found='1']")).toHaveCount(list.length);
  await album.getByRole("button", { name: "Wróć" }).click();
  await closeMorning(page);

  // Album z plecaka.
  await page.locator("[data-bag]").click();
  await expect(page.getByRole("heading", { name: "Plecak" })).toBeVisible();
  await expect(page.locator(".farma-album-row")).toContainText(`Album ciem: ${list.length} z 12`);
  await page.locator(".farma-album-row").getByRole("button", { name: "Otwórz" }).click();
  await expect(album.getByRole("heading", { name: "Album ciem" })).toBeVisible();
  await album.getByRole("button", { name: "Wróć" }).click();
  await expect(page.getByRole("heading", { name: "Plecak" })).toBeVisible();
  await page.locator(".farma-sheet [data-modal-actions]").getByRole("button", { name: "Zamknij" }).click();

  // Zapis: album w dokumencie gry `farma`.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      const saved = doc?.state ? JSON.parse(doc.state).las : null;
      return saved ? Object.keys(saved.moths).sort().join(",") : null;
    })
    .toBe([...list].sort().join(","));
  expect(errors).toEqual([]);
});

test("Las L6: list Wujka z leśnym przepisem po odzyskaniu polany, leśne przysmaki w Książce kucharskiej, zapis", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  const sheet = page.locator(".farma-sheet");
  // Las otwarty, Grzybowy zagajnik odzyskany, w domu staje Kuchnia — rano list z Zeszytem i list z Jagodziankami.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setDay(4);
    F.forestMorning();
    F.setForest({ glades: ["brama", "zagajnik"], pile: null, imps: [] });
    F.setLevel("dom", 2);
  });
  await farm(page, () => window.SowiaFarma.sleep());
  const letter = sheet.locator('[data-letter="list-las-zagajnik"]');
  await expect(letter.locator("h3")).toHaveText("Jagodzianki z zagajnika");
  await expect(letter.locator(".farma-gift")).toHaveText("W kopercie: przepis — Jagodzianki (w Książce kucharskiej)");
  await expect(sheet.locator('[data-letter="list-las-zakatek"]')).toHaveCount(0);
  await closeMorning(page);
  expect((await farm(page, () => window.SowiaFarma.kitchen())).recipes).toContain("jagodzianki");

  // Kuchenka w domu → Książka kucharska: Jagodzianki znane, Pesto czeka na list po Dziczym zakątku.
  await farm(page, () => window.SowiaFarma.enter("dom"));
  const stove = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "stove"));
  await clickTile(page, stove.x, stove.y);
  await expect(sheet.getByRole("heading", { name: "Kuchnia", exact: true })).toBeVisible();
  await expect(sheet.locator('[data-recipe="jagodzianki"]')).toBeVisible();
  await sheet.locator("[data-cookbook]").click();
  await expect(sheet.getByRole("heading", { name: "Książka kucharska" })).toBeVisible();
  await expect(sheet).toContainText("Leśne przysmaki");
  await expect(sheet.locator('[data-book="jagodzianki"]')).toHaveAttribute("data-known", "1");
  await expect(sheet.locator('[data-book="pestoZCzosnku"]')).toContainText(
    "List od Wujka Romana po odzyskaniu polany „Dziczy zakątek” w Lesie",
  );
  await sheet.getByRole("button", { name: "Wróć do kuchni" }).click();
  await sheet.locator("[data-modal-actions]").getByRole("button", { name: "Zamknij" }).click();
  await expect(sheet).toHaveCount(0);

  // Zapis: przepis i list w dokumencie gry `farma`.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      const saved = doc?.state ? JSON.parse(doc.state) : null;
      return saved
        ? saved.kitchen.recipes.includes("jagodzianki") && saved.tutorial.letters.includes("list-las-zagajnik")
        : null;
    })
    .toBe(true);
  expect(errors).toEqual([]);
});

test("Las L6b: Las za farmą na mapie — przed listem komunikat, po liście Sówka przy furtce w Lesie", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  const sheet = page.locator(".farma-sheet");
  // 1. dzień: Las na mapie z rysowanym świerczkiem, ale jeszcze zamknięty — komunikat, Sówka zostaje na farmie.
  await page.locator("[data-map]").click();
  const place = sheet.locator('[data-place="las"]');
  await expect(place).toHaveText("Las za farmą");
  await expect(place.locator("svg.farma-icon-svg")).toBeVisible();
  await expect(sheet.locator(".farma-places")).toContainText("Wujek Roman napisze, kiedy można tam wejść.");
  await place.click();
  await expect(toastWith(page, "Za bramą jest Las")).toBeVisible();
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");

  // Po liście Wujka: z mapy prosto do Lasu — Sówka przy furtce na dole.
  await farm(page, () => window.SowiaFarma.setForest({ open: true, glades: ["brama"] }));
  await page.locator("[data-map]").click();
  await expect(sheet.locator(".farma-places")).toContainText("Runo, chochliki Pracu Pracu i Album ciem.");
  await sheet.locator('[data-place="las"]').click();
  await expect(sheet).toHaveCount(0);
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("las");
  expect(await owlTile(page)).toEqual([5, 24]);
  expect(errors).toEqual([]);
});
