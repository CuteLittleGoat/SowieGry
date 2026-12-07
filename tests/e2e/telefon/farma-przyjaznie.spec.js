// Sowia Farma — przyjaźnie, etap P2 (Analiza 9, rozdz. 10.1 i 10.5; od 2026-12-07 w normalnej grze) na telefonach:
// sklepikarze stoją na bruku obok drzwi otwartych sklepów, stuknięcie postaci otwiera „Rozmowę” (portret, kwiatki,
// dymek), pierwsza rozmowa dnia daje 1 płatek przyjaźni (druga — już nie), stuknięcie fasady dalej otwiera sklep,
// Henio w wodzie ma przycisk „Targ”, kózki dnia stoją na ulicy, księga „Przyjaciele” otwiera się z mapy (osoby
// z zamkniętym sklepem — zarys i „Poznasz ją, gdy…”), płatki zapisują się w bazie i wracają po ponownym otwarciu.
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 90_000 });

async function openFarm(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/", project, "&ziarno=f-przyj-e2e&poranek=0"), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

const farm = (page, fn, arg) => page.evaluate(fn, arg);

/** Stuknięcie kafelka prawdziwym palcem (zdarzenia wskaźnika) i koniec lotu Sówki. */
async function clickTile(page, x, y) {
  const box = await page.locator("[data-world]").boundingBox();
  const point = await farm(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  await page.mouse.click(box.x + point.x, box.y + point.y);
  await farm(page, () => window.SowiaFarma.settle());
}

/** Mieszkaniec `id` na ulicy: Sówka w środkowym rzędzie pod nim, stuknięcie postaci. */
async function tapPerson(page, id) {
  const person = await farm(page, (who) => window.SowiaFarma.streetPeople().find((item) => item.id === who), id);
  expect(person, id).toBeTruthy();
  await farm(page, ([x]) => window.SowiaFarma.focus(x, 6), [person.x]);
  await clickTile(page, person.x, person.y);
  return person;
}

const petals = (page, id) => farm(page, (who) => window.SowiaFarma.state().friends[who]?.petals ?? 0, id);

test("przyjaźnie P2: rozmowa z mieszkańcem (+1 płatek raz dziennie), sklep z fasady, Targ u Henia, księga z mapy, zapis", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => window.SowiaFarma.enter("miasto"));
  await expect(page.locator("[data-hint]")).toContainText("stuknij mieszkańca — rozmowa");
  // Na początku na ulicy: Klementyna, Pola i Bartek przy swoich sklepach; Kwiaciarni i Gniazdka jeszcze nie ma.
  const people = await farm(page, () => window.SowiaFarma.streetPeople().map((person) => person.id));
  expect(people).toEqual(expect.arrayContaining(["klementyna", "pola", "bartek"]));
  expect(people).not.toContain("flora");

  // Rozmowa z Klementyną: portret, kwiatki, dymek, „+1 płatek przyjaźni za rozmowę”.
  await tapPerson(page, "klementyna");
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.getByRole("heading", { name: "Koza Klementyna" })).toBeVisible();
  await expect(sheet.locator(".farma-talk-bubble")).not.toBeEmpty();
  await expect(sheet.locator(".farma-talk .farma-flowers")).toHaveAttribute("aria-label", "0 z 10 kwiatków");
  await expect(sheet.locator(".farma-talk-gain")).toContainText("+1 płatek przyjaźni za rozmowę");
  await expect(sheet.locator(".farma-portrait-img")).toBeVisible();
  expect(await petals(page, "klementyna")).toBe(1);
  await sheet.getByText("Zamknij", { exact: true }).click();
  expect(await farm(page, () => window.SowiaFarma.sheetOpen())).toBe(false);
  // Druga rozmowa tego dnia — dymek bez płatka.
  await tapPerson(page, "klementyna");
  await expect(sheet.getByRole("heading", { name: "Koza Klementyna" })).toBeVisible();
  await expect(sheet.locator(".farma-talk-gain")).toHaveCount(0);
  expect(await petals(page, "klementyna")).toBe(1);
  // „Sklep” z rozmowy prowadzi do Koziego Sklepiku.
  await sheet.getByRole("button", { name: "Sklep" }).click();
  await expect(sheet.getByRole("heading", { name: "Kozi Sklepik" })).toBeVisible();
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();

  // Fasada sklepu dalej otwiera sklep (sklepikarka stoi obok drzwi, kafelek przed drzwiami wolny).
  const door = await farm(page, () => window.SowiaFarma.scene().buildings.find((item) => item.shop === "kozy").door);
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y + 1), door);
  await clickTile(page, door[0], door[1] - 1);
  await expect(page.locator('[data-buy5="nasiona:marchew"]')).toBeVisible();
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();

  // Henio w wodzie: rozmowa z przyciskiem „Targ” (targ w porcie), płatek za rozmowę.
  const whale = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "whale"));
  await farm(page, ([x]) => window.SowiaFarma.focus(x - 1, 6), [whale.x]);
  await clickTile(page, whale.x, whale.y);
  await expect(sheet.getByRole("heading", { name: "Humbak Henio" })).toBeVisible();
  expect(await petals(page, "henio")).toBe(1);
  await sheet.getByRole("button", { name: "Targ" }).click();
  await expect(page.getByRole("button", { name: "Sprzedaj wszystkie plony" })).toBeVisible();
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();

  // Księga „Przyjaciele” z mapy: Klementyna — „Dziś: rozmowa”, Flora — zarys i „Poznasz ją, gdy…”.
  await page.locator("[data-map]").click();
  await expect(sheet.getByRole("heading", { name: "Mapa" })).toBeVisible();
  await sheet.locator("[data-friends]").click();
  await expect(sheet.getByRole("heading", { name: "Przyjaciele" })).toBeVisible();
  const cards = sheet.locator(".farma-friend");
  await expect(cards).toHaveCount(12);
  await expect(sheet.locator('[data-friend="klementyna"]')).toContainText("Dziś: rozmowa");
  await expect(sheet.locator('[data-friend="klementyna"]')).toContainText("Urodziny: 7. dzień lata");
  await expect(sheet.locator('[data-friend="klementyna"]')).toContainText("Przy 2 kwiatkach:");
  await expect(sheet.locator('[data-friend="pola"]')).toContainText("Dziś: Warsztat Pójdźki — porozmawiaj!");
  await expect(sheet.locator('[data-friend="flora"]')).toHaveClass(/is-locked/);
  await expect(sheet.locator('[data-friend="flora"]')).toContainText("Poznasz ją, gdy otworzy się");
  await sheet.getByText("Zamknij", { exact: true }).click();

  // Zapis w bazie: płatki w dokumencie gry `farma`; po ponownym otwarciu — te same płatki.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).friends?.klementyna?.petals : null;
    })
    .toBe(1);
  const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
  // Podsumowanie: 2 płatki, jeszcze żadna pełna przyjaźń (10 kwiatków).
  expect(doc.summary).toMatchObject({ friends: 0, petals: 2, leaves: 0, gifts: 0 });
  await openFarm(page, project);
  expect(await petals(page, "klementyna")).toBe(1);
  expect(await petals(page, "henio")).toBe(1);
  expect(errors).toEqual([]);
});

test("przyjaźnie P2: przy Randze 2 (8 serc) i otwartej kopalni sześcioro sklepikarzy i dwie kózki dnia — rozmowa z kózką", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(8);
    F.setDay(31);
    F.enter("miasto");
  });
  const people = await farm(page, () => window.SowiaFarma.streetPeople());
  expect(people.filter((person) => !person.goat).map((person) => person.id)).toEqual([
    "klementyna",
    "pola",
    "bartek",
    "flora",
    "ola",
    "bogna",
  ]);
  const goats = people.filter((person) => person.goat);
  expect(goats).toHaveLength(2);
  // Kózka: rozmowa bez sklepu (tylko „Przyjaciele” i „Zamknij”), płatek za rozmowę.
  await tapPerson(page, goats[0].id);
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.locator(`.farma-talk[data-friend="${goats[0].id}"]`)).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Sklep" })).toHaveCount(0);
  await expect(sheet.locator(".farma-talk-gain")).toContainText("+1 płatek");
  expect(await petals(page, goats[0].id)).toBe(1);
  // „Przyjaciele” z rozmowy: kózka dnia jest dziś w Sowiogrodzie, pozostałe — poza nim.
  await sheet.getByRole("button", { name: "Przyjaciele" }).click();
  await expect(sheet.getByRole("heading", { name: "Przyjaciele" })).toBeVisible();
  await expect(sheet.locator(`[data-friend="${goats[0].id}"]`)).toContainText("Dziś: rozmowa");
  await expect(sheet.locator(`[data-friend="${goats[1].id}"]`)).toContainText("Dziś w Sowiogrodzie — porozmawiaj!");
  await expect(sheet.locator(".farma-friend.is-locked")).toHaveCount(0);
  await sheet.getByText("Zamknij", { exact: true }).click();
  // Bogna w Kuźni: rozmowa ze „Sklepem”.
  await tapPerson(page, "bogna");
  await expect(sheet.getByRole("heading", { name: "Koza Bogna" })).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Sklep" })).toBeVisible();
  expect(errors).toEqual([]);
});
