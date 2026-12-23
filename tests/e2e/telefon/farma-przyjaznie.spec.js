// Sowia Farma — przyjaźnie, etap P2 (Analiza 9, rozdz. 10.1 i 10.5; od 2026-12-07 w normalnej grze) na telefonach:
// sklepikarze stoją na bruku obok drzwi otwartych sklepów, stuknięcie postaci otwiera „Rozmowę” (portret, kwiatki,
// dymek), pierwsza rozmowa dnia daje 1 płatek przyjaźni (druga — już nie), stuknięcie fasady dalej otwiera sklep,
// Henio w wodzie ma przycisk „Targ”, kózki dnia stoją na ulicy, księga „Przyjaciele” otwiera się z mapy (osoby
// z zamkniętym sklepem — zarys i „Poznasz ją, gdy…”), płatki zapisują się w bazie i wracają po ponownym otwarciu.
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 90_000 });

// Otwiera Sowią Farmę na emulatorze z ziarnem testu i czeka, aż gra i atlas będą gotowe.
async function openFarm(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/", project, "&ziarno=f-przyj-e2e&poranek=0"), { waitUntil: "load" });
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

/** Mieszkaniec `id` na ulicy: Sówka w środkowym rzędzie pod nim, stuknięcie postaci. */
async function tapPerson(page, id) {
  const person = await farm(page, (who) => window.SowiaFarma.streetPeople().find((item) => item.id === who), id);
  expect(person, id).toBeTruthy();
  await farm(page, ([x]) => window.SowiaFarma.focus(x, 6), [person.x]);
  await clickTile(page, person.x, person.y);
  return person;
}

// Płatki przyjaźni mieszkańca `id`.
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
  // Mieszkańcy (12) w pierwszej liście, wędrowni goście (5, P5a) w osobnej części księgi.
  const cards = sheet.locator(".farma-friends > .farma-friend-list > .farma-friend");
  await expect(cards).toHaveCount(12);
  await expect(sheet.locator(".farma-friend-guests .farma-friend")).toHaveCount(5);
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
  await expect(sheet.locator(".farma-friends > .farma-friend-list > .farma-friend.is-locked")).toHaveCount(0);
  await sheet.getByText("Zamknij", { exact: true }).click();
  // Bogna w Kuźni: rozmowa ze „Sklepem”.
  await tapPerson(page, "bogna");
  await expect(sheet.getByRole("heading", { name: "Koza Bogna" })).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Sklep" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("prezenty P3: ulubiony i nielubiany prezent, raz dziennie, odkrycie w księdze, pełny plecak, nic do dania", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    const F = window.SowiaFarma;
    // Pełny plecak (12 miejsc): prezent i tak można dać (oddaje miejsce, nie zabiera).
    for (const key of [
      "salata",
      "chili",
      "marchew",
      "ziemniak",
      "rzodkiewka",
      "groszek",
      "tulipan",
      "burak",
      "kapusta",
    ])
      F.give(`plon:${key}`, 2);
    F.give("trufla", 1);
    F.give("nawoz:jakosc", 1);
    F.enter("miasto");
  });
  const slots = () =>
    farm(page, () => Object.values(window.SowiaFarma.state().bag).filter((count) => count > 0).length);
  expect(await slots()).toBe(12);
  // Nad Klementyną znaczek prezentu (dziś jeszcze nic nie dostała).
  expect(await farm(page, () => window.SowiaFarma.streetMarks().find((mark) => mark.id === "klementyna")?.mark)).toBe(
    "gift",
  );
  await tapPerson(page, "klementyna");
  const sheet = page.locator(".farma-sheet");
  await sheet.locator('[data-give-gift="klementyna"]').click();
  await expect(sheet.getByRole("heading", { name: "Prezent dla Klementyny" })).toBeVisible();
  // Na prezent: plony i trufla; nasiona i nawóz — nie.
  await expect(sheet.locator('[data-gift="plon:salata"]')).toBeVisible();
  await expect(sheet.locator('[data-gift="trufla"]')).toBeVisible();
  await expect(sheet.locator('[data-gift="nawoz:jakosc"]')).toHaveCount(0);
  await expect(sheet.locator('[data-gift^="nasiona:"]')).toHaveCount(0);
  await expect(sheet.locator(".farma-gift-taste")).toHaveCount(0);
  await sheet.locator('[data-give="plon:salata"]').click();
  await expect(sheet.locator(".farma-gift-reaction")).toHaveAttribute("data-reaction", "loved");
  await expect(sheet.locator(".farma-talk-bubble")).toContainText("Mee! To moje ulubione!");
  await expect(sheet.locator(".farma-talk-gain").first()).toContainText("+3 płatki przyjaźni");
  await expect(sheet.locator(".farma-gift-found")).toContainText("Klementyna uwielbia — Sałata");
  // Rozmowa (+1) i ulubiony prezent (+3); jedna sałata mniej, znaczek nad Klementyną znika.
  expect(await petals(page, "klementyna")).toBe(4);
  expect(await farm(page, () => window.SowiaFarma.state().bag["plon:salata"])).toBe(1);
  expect(await farm(page, () => window.SowiaFarma.streetMarks().some((mark) => mark.id === "klementyna"))).toBe(false);
  // Drugi prezent tego dnia — przycisk nieaktywny.
  await sheet.getByText("Zamknij", { exact: true }).click();
  await tapPerson(page, "klementyna");
  await expect(sheet.locator('[data-give-gift="klementyna"]')).toBeDisabled();
  await expect(sheet.locator('[data-give-gift="klementyna"]')).toHaveText("Dziś już był prezent");
  expect(await farm(page, () => window.SowiaFarma.gift("klementyna", "plon:chili"))).toBe(false);
  await expect(page.locator(".sowie-toast-chip", { hasText: "Dziś już był prezent" })).toBeVisible();
  // Księga: „Dziś: rozmowa i prezent”, sałata w ulubionych, reszta ulubionych — „?” (od etapu 4, KU1, także ulubione
  // danie — Zupa dyniowa; od Z3 — serek owczy z Zagrody).
  await sheet.getByRole("button", { name: "Przyjaciele" }).click();
  const card = sheet.locator('[data-friend="klementyna"]');
  await expect(card).toContainText("Dziś: rozmowa i prezent");
  await expect(card.locator('[data-taste="loved"] [aria-label="Sałata"]')).toBeVisible();
  await expect(card.locator('[data-taste="loved"] .farma-taste-ask')).toHaveCount(5);
  await sheet.getByText("Zamknij", { exact: true }).click();

  // Następny dzień: przy sałacie serduszko; chili — nielubiane, bez płatka, zapisane w księdze.
  await farm(page, () => window.SowiaFarma.setDay(2));
  await tapPerson(page, "klementyna");
  await sheet.locator('[data-give-gift="klementyna"]').click();
  await expect(sheet.locator('[data-gift="plon:salata"] [data-taste="loved"]')).toBeVisible();
  await sheet.locator('[data-give="plon:chili"]').click();
  await expect(sheet.locator(".farma-gift-reaction")).toHaveAttribute("data-reaction", "disliked");
  await expect(sheet.locator(".farma-talk-gain").first()).toContainText("Tym razem bez płatka");
  expect(await petals(page, "klementyna")).toBe(5);
  await sheet.getByRole("button", { name: "Przyjaciele" }).click();
  await expect(sheet.locator('[data-friend="klementyna"] [data-taste="disliked"] [aria-label="Chili"]')).toBeVisible();
  await sheet.getByText("Zamknij", { exact: true }).click();

  // Nic do dania: plecak bez plonów, łupów i trufli — wybór prezentu mówi, co można podarować.
  await farm(page, () => {
    const F = window.SowiaFarma;
    for (const [key, count] of Object.entries(F.state().bag)) if (!key.startsWith("nasiona:")) F.give(key, -count);
  });
  expect(await farm(page, () => window.SowiaFarma.giftPicker("pola"))).toBe(true);
  await expect(sheet.locator(".farma-gift-empty")).toContainText("Nie masz w plecaku nic, co nadaje się na prezent");
  await sheet.getByRole("button", { name: "Wróć" }).click();
  await expect(sheet.getByRole("heading", { name: "Pójdźka Pola" })).toBeVisible();

  // Zapis: prezenty i odkrycia w dokumencie `farma`.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).friends?.klementyna?.known : null;
    })
    .toEqual(["plon:salata", "plon:chili"]);
  const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
  expect(doc.summary).toMatchObject({ gifts: 2 });
  expect(errors).toEqual([]);
});

test("urodziny P3: Poranek, balonik nad solenizantką, prezent podwójnie, kalendarz w chatce", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  // Dzień 34 → noc → 35 (7. dzień lata — urodziny Klementyny).
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setDay(34);
    F.give("plon:tulipan", 1);
    F.sleep();
  });
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.locator('.farma-birthday[data-birthday="klementyna"]')).toContainText(
    "Dziś urodziny ma Koza Klementyna (Kozi Sklepik) — prezent liczy się podwójnie!",
  );
  await page.getByRole("button", { name: "Do pracy!" }).click();
  await farm(page, () => window.SowiaFarma.enter("miasto"));
  await expect(page.locator("[data-hint]")).toContainText("Dziś urodziny ma Koza Klementyna!");
  expect(await farm(page, () => window.SowiaFarma.streetMarks().find((mark) => mark.id === "klementyna")?.mark)).toBe(
    "balloon",
  );
  await tapPerson(page, "klementyna");
  await expect(sheet.locator('.farma-talk-bubble[data-kind="birthday"]')).toContainText("Dziś moje urodziny!");
  await sheet.locator('[data-give-gift="klementyna"]').click();
  await expect(sheet.locator(".farma-gift-birthday")).toContainText("Prezent liczy się podwójnie");
  // Tulipan dla Klementyny — zwykły (+1), w urodziny ×2.
  await sheet.locator('[data-give="plon:tulipan"]').click();
  await expect(sheet.locator(".farma-talk-gain").first()).toContainText(
    "+2 płatki przyjaźni — podwójnie, bo urodziny!",
  );
  expect(await petals(page, "klementyna")).toBe(3);
  await sheet.getByText("Zamknij", { exact: true }).click();
  // Balonik zostaje do końca urodzin.
  expect(await farm(page, () => window.SowiaFarma.streetMarks().find((mark) => mark.id === "klementyna")?.mark)).toBe(
    "balloon",
  );
  // Kalendarz w chatce: baloniki na dniach urodzin i „Najbliższe urodziny”.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setDay(30);
    F.enter("dom");
    const calendar = F.scene().objects.find((object) => object.kind === "calendar");
    F.focus(calendar.x, calendar.y + 2);
    F.tap(calendar.x, calendar.y);
    F.settle();
  });
  await expect(sheet.getByRole("heading", { name: "Kalendarz · Lato" })).toBeVisible();
  await expect(sheet.locator('.farma-calendar-day.is-birthday[data-birthday="klementyna"]')).toHaveText("7");
  await expect(sheet.locator(".farma-calendar-day.is-birthday")).toHaveCount(3);
  await expect(sheet.locator(".farma-calendar-birthdays")).toContainText(
    "Najbliższe urodziny: Koza Klementyna — za 5 dni (7. dzień lata)",
  );
  expect(errors).toEqual([]);
});

test("nagrody P4a: listy od przyjaciół w Poranku, zniżka w Kozim Sklepiku, prośba przyjaciela z tablicy, zapis", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(15);
    F.setDay(40);
    F.setMoney(5000);
    // 6 kwiatków przyjaźni z Klementyną (30 płatków) — listy przyjdą jutro rano.
    F.befriend("klementyna", 30);
  });
  const sheet = page.locator(".farma-sheet");
  // Przed listem — bez zniżki.
  await farm(page, () => window.SowiaFarma.shop("kozy"));
  await expect(sheet.getByRole("heading", { name: "Kozi Sklepik" })).toBeVisible();
  await expect(sheet.locator(".farma-perk")).toHaveCount(0);
  await expect(sheet.locator(".farma-price-full")).toHaveCount(0);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Poranek: jedna linijka „Poczta: 3 listy od Klementyny!”, trzy listy (prezent, zniżka, prośby) i prośba na tablicy.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet.locator('.farma-friend-letter-line[data-who="klementyna"]')).toHaveText(
    "Poczta: 3 listy od Klementyny!",
  );
  await expect(sheet.locator(".farma-letter.is-friend")).toHaveCount(3);
  const gift = sheet.locator('.farma-letter.is-friend[data-friend-letter="klementyna:2"]');
  await expect(gift.locator("h3")).toHaveText("List od Klementyny");
  await expect(gift.locator(".farma-gift")).toHaveText("W kopercie: 3 × Nawóz jakości");
  await expect(sheet.locator('[data-friend-letter="klementyna:4"] .farma-letter-gain')).toContainText(
    "Zniżka 10% w Kozim Sklepiku",
  );
  await expect(sheet.locator('[data-friend-letter="klementyna:6"] .farma-letter-gain')).toContainText(
    "prośby przyjaciół",
  );
  await expect(sheet.locator(".farma-request-line")).toContainText("prośba od Klementyny");
  expect(await farm(page, () => window.SowiaFarma.state().bag["nawoz:jakosc"])).toBe(3);
  await sheet.getByRole("button", { name: "Do pracy!" }).click();

  // Kozi Sklepik: notka o zniżce, przekreślona cena, zakup za cenę po zniżce.
  await farm(page, () => window.SowiaFarma.shop("kozy"));
  await expect(sheet.locator('.farma-perk[data-discount="klementyna"]')).toContainText("Zniżka od Klementyny: 10%");
  const row = sheet.locator(".farma-item", { has: page.locator('[data-buy="nawoz:jakosc"]') });
  await expect(row.locator(".farma-price-full")).toHaveText("40");
  await expect(row.locator(".farma-price")).toContainText("36 Dziupaków");
  const money = await farm(page, () => window.SowiaFarma.state().money);
  await row.locator('[data-buy="nawoz:jakosc"]').click();
  expect(await farm(page, () => window.SowiaFarma.state().money)).toBe(money - 36);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Tablica ogłoszeń: wyróżniona prośba Klementyny; za mało — komunikat, po zebraniu — nagroda i +3 płatki.
  const request = await farm(page, () => window.SowiaFarma.state().town.request);
  expect(request).toMatchObject({ who: "klementyna", day: 41, until: 47, hearts: 1, petals: 3 });
  await farm(page, () => {
    window.SowiaFarma.enter("miasto");
    window.SowiaFarma.board();
  });
  const card = sheet.locator('.farma-request[data-who="klementyna"]');
  await expect(card.locator(".farma-request-title")).toContainText("Prośba od przyjaciela — Koza Klementyna");
  await expect(card).toContainText(`prosi o ${request.count} ×`);
  await card.locator("[data-request-give]").click();
  await expect(page.locator(".sowie-toast-chip", { hasText: "za mało" })).toBeVisible();
  await farm(page, ([key, count]) => window.SowiaFarma.give(key, count), [request.item, request.count]);
  const before = await farm(page, () => window.SowiaFarma.state());
  await farm(page, () => window.SowiaFarma.board());
  await sheet.locator("[data-request-give]").click();
  await expect(page.locator(".sowie-toast-chip", { hasText: "Klementyna: „Dziękuję, Sówko!”" })).toBeVisible();
  await expect(sheet.locator(".farma-request")).toHaveCount(0);
  const after = await farm(page, () => window.SowiaFarma.state());
  expect(after.money).toBe(before.money + request.reward);
  expect(after.town.hearts).toBe(before.town.hearts + 1);
  expect(after.friends.klementyna.petals).toBe(before.friends.klementyna.petals + 3);

  // Zapis: odebrane listy i dzień ostatniej prośby wracają z bazy.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).town?.requestDay : null;
    })
    .toBe(41);
  await openFarm(page, project);
  const saved = await farm(page, () => window.SowiaFarma.state());
  expect(saved.friends.klementyna.got).toEqual(["klementyna:2", "klementyna:4", "klementyna:6"]);
  expect(saved.town.request).toBeNull();
  expect(saved.stats.requests).toBe(1);
  expect(errors).toEqual([]);
});

test("spadek P4c: tydzień bez prezentu — płatek mniej rano, zniżka czeka, księga i rozmowa przypominają, prezent zatrzymuje", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(15);
    F.setDay(40);
    F.setMoney(5000);
    // Dokładnie 4 kwiatki (20 płatków) z Klementyną — jutro list ze zniżką; ostatni prezent liczy się od dziś (40).
    F.befriend("klementyna", 20);
  });
  const sheet = page.locator(".farma-sheet");
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet.locator('[data-friend-letter="klementyna:4"]')).toBeVisible();
  await expect(sheet.locator(".farma-decay-line")).toHaveCount(0);
  await sheet.getByRole("button", { name: "Do pracy!" }).click();

  // Dzień 48 — ósmy bez prezentu: rano jeden płatek mniej (19 — trzy pełne kwiatki i cztery płatki).
  await farm(page, () => window.SowiaFarma.setDay(47));
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet.locator('.farma-decay-line[data-decay="klementyna"]')).toHaveText(
    "Dawno bez prezentu: Klementyna — 1 płatek przyjaźni mniej. Prezent zatrzyma spadek.",
  );
  expect(await petals(page, "klementyna")).toBe(19);
  await sheet.getByRole("button", { name: "Do pracy!" }).click();

  // Kozi Sklepik: zniżka czeka na 4 kwiatki — pełne ceny i notka z paczuszką.
  await farm(page, () => window.SowiaFarma.shop("kozy"));
  await expect(sheet.locator('.farma-perk.is-waiting[data-waiting="klementyna"]')).toHaveText(
    "Zniżka od Klementyny (10%) wróci przy 4 kwiatkach przyjaźni.",
  );
  await expect(sheet.locator(".farma-price-full")).toHaveCount(0);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Księga: „tęskni za prezentem” i zniżka, która czeka; nagroda za 4 kwiatki zostaje (najwyższa przyjaźń — 20).
  expect(await farm(page, () => window.SowiaFarma.friendsBook())).toBe(true);
  const card = sheet.locator('[data-friend="klementyna"]');
  await expect(card.locator(".farma-friend-miss")).toHaveText(
    "Klementyna tęskni za prezentem — bez prezentu co rano 1 płatek przyjaźni mniej.",
  );
  await expect(card.locator(".farma-friend-waiting")).toHaveText("Zniżka 10% — Kozi Sklepik wróci przy 4 kwiatkach");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Rozmowa też przypomina (i daje płatek — 20, zniżka wraca); prezent zatrzymuje spadek.
  expect(await farm(page, () => window.SowiaFarma.talkTo("klementyna"))).toBe(true);
  await expect(sheet.locator(".farma-miss")).toContainText("Klementyna tęskni za prezentem");
  expect(await petals(page, "klementyna")).toBe(20);
  await farm(page, () => window.SowiaFarma.give("plon:salata", 1));
  expect(await farm(page, () => window.SowiaFarma.gift("klementyna", "plon:salata"))).toBe(true);
  expect(await petals(page, "klementyna")).toBe(23);
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => window.SowiaFarma.shop("kozy"));
  await expect(sheet.locator('.farma-perk[data-discount="klementyna"]')).toContainText("Zniżka od Klementyny: 10%");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Następny ranek — bez spadku; dzień prezentu i najwyższa przyjaźń w zapisie.
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet.getByRole("button", { name: "Do pracy!" })).toBeVisible();
  await expect(sheet.locator(".farma-decay-line")).toHaveCount(0);
  expect(await petals(page, "klementyna")).toBe(23);
  await sheet.getByRole("button", { name: "Do pracy!" }).click();
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      const entry = doc?.state ? JSON.parse(doc.state).friends?.klementyna : null;
      return entry ? { petals: entry.petals, lastGift: entry.lastGift, best: entry.best } : null;
    })
    .toEqual({ petals: 23, lastGift: 48, best: 23 });
  expect(errors).toEqual([]);
});

test("odwiedziny P4b: list za 8 kwiatków, Pola na ścieżce farmy (rozmowa bez sklepu, prezent), Poranek, księga, ulica", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  // Dzień 46 to „dzień tygodnia” Poli (46 % 7 = 4); 8 kwiatków — list przyjdzie rano i Pola od razu odwiedzi farmę.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(15);
    F.setDay(45);
    F.befriend("pola", 40);
  });
  const sheet = page.locator(".farma-sheet");
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet.locator('[data-friend-letter="pola:8"] .farma-letter-gain')).toHaveText(
    "Od dziś: Pola co tydzień odwiedza Twoją farmę i przegania gołębie z pola.",
  );
  await expect(sheet.locator('.farma-visit-line[data-visit="pola"]')).toContainText("Odwiedziny: Pola ");
  await expect(sheet.locator('.farma-visit-line[data-visit="pola"]')).toContainText("Czeka przy ścieżce");
  await sheet.getByRole("button", { name: "Do pracy!" }).click();
  if ((await farm(page, () => window.SowiaFarma.scene().kind)) !== "farma")
    await farm(page, () => window.SowiaFarma.leave());

  // Pola stoi na ścieżce farmy (nie na ulicy); stuknięcie — rozmowa bez „Sklep”, z notką o odwiedzinach.
  const [visitor] = await farm(page, () => window.SowiaFarma.farmVisitors());
  expect(visitor).toMatchObject({ id: "pola", goat: false });
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y + 1), [visitor.x, visitor.y]);
  await clickTile(page, visitor.x, visitor.y);
  await expect(sheet.locator('.farma-talk[data-friend="pola"]')).toBeVisible();
  await expect(sheet.locator(".farma-talk-visit")).toHaveText("Pola odwiedza dziś Twoją farmę.");
  await expect(sheet.getByRole("button", { name: "Sklep" })).toHaveCount(0);
  const before = await petals(page, "pola");
  await farm(page, () => window.SowiaFarma.give("plon:salata", 1));
  expect(await farm(page, () => window.SowiaFarma.gift("pola", "plon:salata"))).toBe(true);
  expect(await petals(page, "pola")).toBeGreaterThan(before);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Księga: „Dziś: rozmowa i prezent” i kiedy odwiedziny.
  expect(await farm(page, () => window.SowiaFarma.friendsBook())).toBe(true);
  const card = sheet.locator('[data-friend="pola"]');
  await expect(card.locator(".farma-friend-today")).toContainText("Dziś: rozmowa i prezent");
  await expect(card.locator(".farma-friend-visit")).toHaveText(
    "Odwiedza Twoją farmę co tydzień — dziś jest u Ciebie na farmie!",
  );
  await expect(card.locator(".farma-friend-perks")).toContainText("Odwiedziny na farmie raz w tygodniu");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Ulica Sowiogrodu: Poli dziś nie ma przy Warsztacie.
  await farm(page, () => window.SowiaFarma.enter("miasto"));
  const street = await farm(page, () => window.SowiaFarma.streetPeople().map((person) => person.id));
  expect(street).not.toContain("pola");
  expect(street).toContain("klementyna");
  expect(errors).toEqual([]);
});

test("nagrody za 10 kwiatków P4b-2: listy, kózka-pomocnica zbiera do skrzyni, wózek Bartka oddaje zamówienie z farmy, Kowadełko", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  // Dzień 42 (dzień tygodnia 0 — Klementyna, Bartek i Bogna nie mają odwiedzin); dwa dojrzałe pomidory na dole pola.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(15);
    F.setDay(41);
    for (const id of ["klementyna", "bartek", "bogna"]) F.befriend(id, 50);
    F.setPests({ pigeons: [], boars: null });
    for (const index of [12, 13]) F.setTile("pole", index, { t: "grzadka", plant: "pomidor", age: 8, wet: 2 });
  });
  const sheet = page.locator(".farma-sheet");
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet.locator('[data-friend-letter="bartek:10"] .farma-letter-gain')).toContainText(
    "Wózek dostawczy Bartka przy skrzynce sprzedaży",
  );
  await expect(sheet.locator('[data-friend-letter="bogna:10"]')).toContainText(
    "W kopercie: 1 × Kowadełko — czeka w Skrzyni górniczej",
  );
  await expect(sheet.locator('[data-friend-letter="klementyna:10"] .farma-letter-gain')).toContainText(
    "kózka-pomocnica co rano zbiera dojrzałe plony",
  );
  await expect(sheet.locator(".farma-helper-line")).toContainText("Kózka-pomocnica zebrała plony z 2 grządek");
  await sheet.getByRole("button", { name: "Do pracy!" }).click();
  if ((await farm(page, () => window.SowiaFarma.scene().kind)) !== "farma")
    await farm(page, () => window.SowiaFarma.leave());
  const after = await farm(page, () => window.SowiaFarma.state());
  const tomatoes = Object.entries(after.chest)
    .filter(([key]) => key.startsWith("plon:pomidor"))
    .reduce((sum, [, count]) => sum + count, 0);
  expect(tomatoes).toBeGreaterThanOrEqual(2);
  expect((await farm(page, () => window.SowiaFarma.mine())).stash["amulet:kowadelko"]).toBe(1);

  // Kózka-pomocnica przy skrzynce sprzedaży: stuknięcie — co dziś zebrała.
  await farm(page, () => window.SowiaFarma.focus(10, 22));
  await clickTile(page, 10, 21);
  await expect(page.locator(".sowie-toast-chip", { hasText: "Dziś rano zebrałam plony z 2 grządek" })).toBeVisible();

  // Wózek Bartka: zamówienie z tablicy oddane prosto z farmy.
  const order = after.town.orders[0];
  expect(order).toBeTruthy();
  await farm(page, ([key, count]) => window.SowiaFarma.give(key, count), [order.item, order.count]);
  await clickTile(page, 12, 21);
  const board = sheet.locator('.farma-board[data-wagon="1"]');
  await expect(board).toBeVisible();
  await expect(sheet).toContainText("Wózek dostawczy Bartka");
  await expect(board.locator(".farma-wagon-note")).toContainText("zawiozę prosto do Sowiogrodu");
  const money = after.money;
  await board.locator(`[data-order="${order.id}"]`).click();
  await expect(board.locator(`[data-order="${order.id}"]`)).toHaveCount(0);
  const done = await farm(page, () => window.SowiaFarma.state());
  expect(done.money).toBe(money + order.reward);
  await sheet.getByRole("button", { name: "Wróć na farmę" }).click();

  // Księga: nagrody za 10 kwiatków w „Masz”.
  expect(await farm(page, () => window.SowiaFarma.friendsBook())).toBe(true);
  await expect(sheet.locator('[data-friend="bartek"] .farma-friend-perks')).toContainText("Wózek dostawczy Bartka");
  await expect(sheet.locator('[data-friend="bogna"] .farma-friend-perks')).toContainText("Kowadełko");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Zapis w bazie: nagrody odebrane, Kowadełko w Skrzyni górniczej.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).friends?.bartek?.got?.includes("bartek:10") : null;
    })
    .toBe(true);
  const saved = JSON.parse((await readDoc(project, "sowiegry/profil/sowiegry_gry/farma")).state);
  expect(saved.adventure.mine.stash["amulet:kowadelko"]).toBe(1);
  expect(errors).toEqual([]);
});

test("nagrody za 10 kwiatków P4b-2b: złota konewka przy studni, Hamak-chmurka do wyboru przy łóżku, dzwoneczek kózki", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(15);
    F.setDay(41);
    for (const id of ["pola", "ola", "sprezynka"]) F.befriend(id, 50);
    F.setPests({ pigeons: [], boars: null });
  });
  const sheet = page.locator(".farma-sheet");
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet.locator('[data-friend-letter="pola:10"] .farma-letter-gain')).toContainText(
    "Złota konewka z kwiatkiem stoi przy studni",
  );
  await expect(sheet.locator('[data-friend-letter="ola:10"] .farma-letter-gain')).toContainText(
    "Hamak-chmurka w chatce",
  );
  await expect(sheet.locator('[data-friend-letter="sprezynka:10"] .farma-letter-gain')).toContainText(
    "Dzwoneczek Sprężynki (żółty) wisi w girlandzie pod okapem",
  );
  await sheet.getByRole("button", { name: "Do pracy!" }).click();
  if ((await farm(page, () => window.SowiaFarma.scene().kind)) !== "farma")
    await farm(page, () => window.SowiaFarma.leave());
  const after = await farm(page, () => window.SowiaFarma.state());
  expect(after.decor.konewka).toBe("konewka:zlota");
  expect(after.decor.owned).toContain("spanie:hamak-chmurka");
  expect(after.decor.spanie).toBe("spanie:lozko");

  // Dom: przy łóżku wybór miejsca do spania — Hamak-chmurka.
  await page.locator("[data-map]").click();
  await page.locator('[data-place="dom"]').click();
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("dom");
  await clickTile(page, 1, 4);
  await expect(page.getByRole("heading", { name: "Kończysz dzień?" })).toBeVisible();
  await page.locator('[data-decor="spanie:hamak-chmurka"]').click();
  await expect(page.locator('[data-decor="spanie:hamak-chmurka"]')).toHaveAttribute("aria-pressed", "true");
  expect(await farm(page, () => window.SowiaFarma.state().decor.spanie)).toBe("spanie:hamak-chmurka");
  await page.getByRole("button", { name: "Jeszcze nie" }).click();

  // Gniazdko: ozdoby za przyjaźń — „Masz · nagroda za przyjaźń”.
  expect(await farm(page, () => window.SowiaFarma.shop("gniazdko"))).toBe(true);
  const can = sheet.locator('.farma-item:has([data-buy="konewka:zlota"])');
  await expect(can).toContainText("Masz · nagroda za przyjaźń");
  await expect(can.locator('[data-buy="konewka:zlota"]')).toHaveText("Zdejmij");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Księga: „Masz” z ozdobami; zapis w bazie.
  expect(await farm(page, () => window.SowiaFarma.friendsBook())).toBe(true);
  await expect(sheet.locator('[data-friend="pola"] .farma-friend-perks')).toContainText("Złota konewka z kwiatkiem");
  await expect(sheet.locator('[data-friend="sprezynka"] .farma-friend-perks')).toContainText("Dzwoneczek Sprężynki");
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).decor?.spanie : null;
    })
    .toBe("spanie:hamak-chmurka");
  const saved = JSON.parse((await readDoc(project, "sowiegry/profil/sowiegry_gry/farma")).state);
  expect(saved.decor.konewka).toBe("konewka:zlota");
  expect(saved.friends.sprezynka.got).toContain("sprezynka:10");
  expect(errors).toEqual([]);
});

test("nagrody za 10 kwiatków P4b-2c: pocztówka Henia z nasionami palemki, Kryształowy kwiat od Flory rośnie w doniczce", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(40);
    F.setDay(41);
    for (const id of ["henio", "flora"]) F.befriend(id, 50);
    F.setPests({ pigeons: [], boars: null });
  });
  const sheet = page.locator(".farma-sheet");
  await farm(page, () => window.SowiaFarma.sleep());
  const postcard = sheet.locator('.farma-letter.is-postcard[data-friend-letter="henio:10"]');
  await expect(postcard.locator(".farma-letter-title")).toHaveText("Pocztówka od Henia — Wysepka Humbaków");
  await expect(postcard).toContainText("W kopercie: 3 ×");
  await expect(postcard.locator(".farma-letter-gain")).toContainText("Kokosowa palemka — rośnie w palmiarni");
  await expect(sheet.locator('[data-friend-letter="flora:10"] .farma-letter-gain')).toContainText(
    "Kryształowy kwiat — w doniczce w domu co 6 dni daje kwiat",
  );
  await expect(sheet.locator('.farma-letter.is-postcard[data-friend-letter="flora:10"]')).toHaveCount(0);
  await sheet.getByRole("button", { name: "Do pracy!" }).click();
  const after = await farm(page, () => window.SowiaFarma.state());
  expect(after.bag["nasiona:kokosowaPalemka"]).toBe(3);
  expect(after.bag["sadzonka:krysztalowyKwiat"]).toBe(1);

  // Dom: sadzonka na pasku, stuknięcie wolnej doniczki — Kryształowy kwiat rośnie; dojrzały — zbiór kwiatu.
  await farm(page, () => window.SowiaFarma.enter("dom"));
  const pot = await farm(page, () => {
    const F = window.SowiaFarma;
    F.pick("sadzonka:krysztalowyKwiat");
    const tile = F.areaTile("dom", 1);
    F.focus(tile.x, tile.y + 1);
    return tile;
  });
  await clickTile(page, pot.x, pot.y);
  await expect
    .poll(() => farm(page, () => window.SowiaFarma.state().areas.dom.slots[1].plant))
    .toBe("krysztalowyKwiat");
  await farm(page, () => window.SowiaFarma.setTile("dom", 1, { age: 14 }));
  await clickTile(page, pot.x, pot.y);
  await expect
    .poll(() => farm(page, () => window.SowiaFarma.state().bag["plon:krysztalowyKwiat"] || 0))
    .toBeGreaterThan(0);

  // Księga i zapis w bazie.
  expect(await farm(page, () => window.SowiaFarma.friendsBook())).toBe(true);
  await expect(sheet.locator('[data-friend="henio"] .farma-friend-perks')).toContainText(
    "Rejs po zatoce i Kokosowa palemka",
  );
  await expect(sheet.locator('[data-friend="flora"] .farma-friend-perks')).toContainText(
    "Kryształowy kwiat w doniczce",
  );
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).areas?.dom?.slots?.[1]?.plant : null;
    })
    .toBe("krysztalowyKwiat");
  const saved = JSON.parse((await readDoc(project, "sowiegry/profil/sowiegry_gry/farma")).state);
  expect(saved.bag["nasiona:kokosowaPalemka"]).toBe(3);
  expect(saved.friends.henio.got).toContain("henio:10");
  expect(errors).toEqual([]);
});

test("wędrowni goście P5a: Plac wędrowców — gość i wóz w dniach wizyty, rozmowa, prezent, kram, Poranek, kalendarz, księga", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  // Ulubiony prezent każdego gościa (data/visitors.js).
  const LOVED = {
    wieslaw: "plon:ziemniak",
    bazyli: "plon:lawenda",
    aurora: "plon:ananas",
    fryderyk: "plon:groszek",
    gabrysia: "krysztal:rozowy",
  };
  // Pierwsza wizyta zaczynająca się po dniu 20 (kalendarz z ziarna farmy) — Sówka śpi w przeddzień przyjazdu.
  const visit = await farm(page, () => window.SowiaFarma.visits(20, 60).find((item) => item.from > 20));
  expect(visit.to - visit.from).toBe(1);
  await farm(
    page,
    (day) => {
      const F = window.SowiaFarma;
      F.setDay(day);
      F.sleep();
    },
    visit.from - 1,
  );
  const sheet = page.locator(".farma-sheet");
  const morning = sheet.locator(`.farma-wanderer-line[data-wanderer="${visit.who}"]`);
  await expect(morning).toHaveAttribute("data-when", "przyjazd");
  await expect(morning).toContainText("— zostaje do jutra. Porozmawiaj i daj prezent!");
  await sheet.getByRole("button", { name: "Do pracy!" }).click();

  // Ulica: gość stoi na Placu wędrowców obok wozu; stuknięcie — rozmowa (+1 płatek) z przyciskiem „Kram”.
  await farm(page, () => window.SowiaFarma.enter("miasto"));
  expect(await farm(page, () => window.SowiaFarma.wanderer())).toBe(visit.who);
  const guest = await tapPerson(page, visit.who);
  // Plac wędrowców stoi za Przychodnią „Anty-Bul” (od 2026-12-23 o 5 kolumn dalej).
  expect(guest).toMatchObject({ x: 47, y: 5, visitor: true });
  const talk = sheet.locator(`.farma-talk[data-friend="${visit.who}"]`);
  await expect(talk).toBeVisible();
  await expect(talk.locator(".farma-talk-gain")).toContainText("+1 płatek przyjaźni za rozmowę");
  await expect(talk.locator(".farma-talk-visit")).toHaveText("Na Placu wędrowców: dziś i jutro.");
  expect(await petals(page, visit.who)).toBe(1);
  // Ulubiony prezent: +3 płatki.
  await farm(page, (key) => window.SowiaFarma.give(key, 1), LOVED[visit.who]);
  await sheet.locator(`[data-give-gift="${visit.who}"]`).click();
  await sheet.locator(`[data-give="${LOVED[visit.who]}"]`).click();
  await expect.poll(() => petals(page, visit.who)).toBe(4);
  await farm(page, () => window.SowiaFarma.closeSheet());
  // Wóz na placu: stuknięcie — kram gościa (towar — P5b-1) i powrót do rozmowy.
  const kram = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "kram"));
  await farm(page, ([x]) => window.SowiaFarma.focus(x, 6), [kram.x + 1]);
  await clickTile(page, kram.x + 1, kram.y + 1);
  const stall = sheet.locator(`.farma-kram[data-kram="${visit.who}"]`);
  await expect(stall).toBeVisible();
  await expect(stall.locator(".farma-kram-list")).toBeVisible();
  await expect(stall.locator(".farma-kram-stay")).toHaveText("Na Placu wędrowców: dziś i jutro.");
  await sheet.getByRole("button", { name: "Porozmawiaj" }).click();
  await expect(talk).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Kram" })).toBeVisible();
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Kalendarz w chatce: wóz na dniach wizyty, „Wędrowni goście: … — dziś i jutro”.
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.enter("dom");
    const calendar = F.scene().objects.find((object) => object.kind === "calendar");
    F.focus(calendar.x, calendar.y + 2);
    F.tap(calendar.x, calendar.y);
    F.settle();
  });
  await expect(sheet.locator(`.farma-calendar-day.is-visitor[data-visitor="${visit.who}"]`).first()).toBeVisible();
  await expect(sheet.locator(".farma-calendar-visitors")).toContainText("— dziś i jutro");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Księga: osobna część „Wędrowni goście” — gość poznany (rozmowa i prezent), pozostali jeszcze w drodze.
  expect(await farm(page, () => window.SowiaFarma.friendsBook())).toBe(true);
  const guests = sheet.locator(".farma-friend-guests");
  await expect(guests.getByRole("heading", { name: "Wędrowni goście" })).toBeVisible();
  const card = guests.locator(`[data-friend="${visit.who}"]`);
  await expect(card).not.toHaveClass(/is-locked/);
  await expect(card).toContainText("Na Placu wędrowców: dziś i jutro.");
  await expect(card.locator(".farma-friend-today")).toContainText("Dziś: rozmowa i prezent");
  // Pozostali goście: jeszcze nie poznani („Wędrowny gość.”) albo poznani wcześniej i dziś w podróży.
  const others = guests.locator(`.farma-friend:not([data-friend="${visit.who}"])`);
  await expect(others).toHaveCount(4);
  for (let at = 0; at < 4; at += 1)
    await expect(others.nth(at)).toContainText(/Wędrowny gość\. Przyjedzie|Dziś w podróży\./);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Po wyjeździe: placu nie zajmuje wóz ani gość, kramu nie ma.
  await farm(page, (day) => window.SowiaFarma.setDay(day), visit.to + 1);
  await farm(page, () => window.SowiaFarma.enter("miasto"));
  expect(await farm(page, () => window.SowiaFarma.wanderer())).toBe(null);
  expect(await farm(page, () => window.SowiaFarma.streetPeople().some((person) => person.visitor))).toBe(false);
  expect(await farm(page, () => window.SowiaFarma.kram())).toBe(false);

  // Zapis: płatki gościa w dokumencie gry `farma`.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).friends?.[visit.who]?.petals : null;
    })
    .toBe(4);
  expect(errors).toEqual([]);
});

test("kramy P5b-1: miód u Bazylego (zakup, limit, prezent), koncert Fryderyka, skup kryształów u Gabrysi, zapis", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  const sheet = page.locator(".farma-sheet");
  const visits = await farm(page, () => window.SowiaFarma.visits(3, 80));
  const at = (who) => visits.find((visit) => visit.who === who).from;

  // Bazyli: stuknięcie wozu — kram z miodem i nasionami kwiatów; „Kup” — słoik do plecaka, „zostało” mniej.
  await farm(
    page,
    (day) => {
      const F = window.SowiaFarma;
      F.setDay(day);
      F.setMoney(1000);
      F.enter("miasto");
    },
    at("bazyli"),
  );
  const kram = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "kram"));
  await farm(page, ([x]) => window.SowiaFarma.focus(x, 6), [kram.x + 1]);
  await clickTile(page, kram.x + 1, kram.y + 1);
  const stall = sheet.locator('.farma-kram[data-kram="bazyli"]');
  await expect(stall.locator(".farma-talk-bubble")).toContainText("Świeży miód od moich pszczół");
  await expect(stall.locator(".farma-kram-money")).toHaveText("Masz: 1000 Dziupaków");
  await expect(stall.locator('[data-kram-offer="miod"]')).toContainText("70 Dziupaków · zostało: 5");
  await expect(stall.locator('[data-kram-offer^="nasiona:"]').first()).toBeVisible();
  await stall.locator('[data-kram-buy="miod"]').click();
  await expect(sheet.locator('.farma-kram [data-kram-offer="miod"]')).toContainText("zostało: 4 · w plecaku: 1");
  expect(await farm(page, () => window.SowiaFarma.state().money)).toBe(930);
  // Miód w prezencie (z rozmowy): lubiany — płatki.
  await sheet.getByRole("button", { name: "Porozmawiaj" }).click();
  await expect(sheet.locator('.farma-talk[data-friend="bazyli"]')).toBeVisible();
  await sheet.locator('[data-give-gift="bazyli"]').click();
  await sheet.locator('[data-give="miod"]').click();
  await expect.poll(() => petals(page, "bazyli")).toBe(3);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Fryderyk: koncert dla dwóch rosnących rzodkiewek — raz na wizytę, rośliny dostają „muzykę” (boost).
  await farm(
    page,
    (day) => {
      const F = window.SowiaFarma;
      F.setDay(day);
      for (const index of [0, 1]) F.setTile("pole", index, { t: "grzadka", plant: "rzodkiewka", age: 1, boost: 0 });
    },
    at("fryderyk"),
  );
  expect(await farm(page, () => window.SowiaFarma.kram())).toBe(true);
  const concert = sheet.locator('[data-kram-offer="koncert"]');
  await expect(concert).toContainText("120 Dziupaków · raz na wizytę · zagra 2 rosnącym roślinom");
  await sheet.locator('[data-concert="fryderyk"]').click();
  await expect(sheet.locator('[data-kram-offer="koncert"]')).toContainText("Już było");
  await expect(sheet.locator('[data-concert="fryderyk"]')).toBeDisabled();
  expect(
    await farm(page, () =>
      window.SowiaFarma.state()
        .areas.pole.tiles.slice(0, 2)
        .map((tile) => tile.boost),
    ),
  ).toEqual([1, 1]);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Gabrysia: skupuje kryształy drożej niż Flora — „Wszystkie”.
  await farm(
    page,
    (day) => {
      const F = window.SowiaFarma;
      F.setDay(day);
      F.setMoney(100);
      F.give("krysztal:rozowy", 3);
    },
    at("gabrysia"),
  );
  expect(await farm(page, () => window.SowiaFarma.kram())).toBe(true);
  await expect(sheet.locator('[data-kram-offer="krysztal:rozowy"]')).toContainText("8 Dziupaków za sztukę · masz: 3");
  await sheet.locator('[data-kram-sell-all="krysztal:rozowy"]').click();
  await expect(sheet.locator(".farma-kram-list .farma-empty")).toHaveText(
    "Nie masz w plecaku kryształów ani zamkowych skarbów.",
  );
  expect(await farm(page, () => window.SowiaFarma.state().money)).toBe(124);

  // Zapis: kram bieżącej wizyty i miód w bazie.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).kram?.who : null;
    })
    .toBe("gabrysia");
  expect(errors).toEqual([]);
});

test("ozdoby wędrowców P5b-2: kryształowa ławka z kramu Wiesława stoi od razu, „Masz”, Gniazdko z podpowiedzią, zapis", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  const sheet = page.locator(".farma-sheet");
  const visits = await farm(page, () => window.SowiaFarma.visits(3, 80));
  const wieslaw = visits.find((visit) => visit.who === "wieslaw").from;
  await farm(
    page,
    (day) => {
      const F = window.SowiaFarma;
      F.setHearts(15);
      F.setDay(day);
      F.setMoney(1000);
    },
    wieslaw,
  );
  expect(await farm(page, () => window.SowiaFarma.kram())).toBe(true);
  const stall = sheet.locator('.farma-kram[data-kram="wieslaw"]');
  await expect(stall.locator('[data-kram-decor="wieslaw"]')).toHaveText("Ozdoby — od razu stoją na swoim miejscu");
  const bench = stall.locator('[data-kram-offer="lawka:krysztalowa"]');
  await expect(bench).toContainText("Kryształowa ławka");
  await expect(bench).toContainText("900 Dziupaków · na farmie");
  await expect(stall.locator('[data-kram-offer="lampa:gornicza"]')).toContainText("700 Dziupaków · w domu");
  await bench.locator('[data-kram-decor="lawka:krysztalowa"]').click();
  await expect(page.locator("[data-live]")).toContainText("Kryształowa ławka — na farmie!");
  const bought = sheet.locator('.farma-kram [data-kram-offer="lawka:krysztalowa"]');
  await expect(bought).toContainText("Masz · na farmie");
  await expect(bought.locator("button")).toHaveText("Masz");
  await expect(bought.locator("button")).toBeDisabled();
  // Na latarnię górniczą (700) już nie starcza — 100 Dziupaków.
  await expect(sheet.locator('.farma-kram [data-kram-decor="lampa:gornicza"]')).toBeDisabled();
  const state = await farm(page, () => window.SowiaFarma.state());
  expect(state.money).toBe(100);
  expect(state.decor.lawka).toBe("lawka:krysztalowa");
  expect(state.decor.owned).toContain("lawka:krysztalowa");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Gniazdko: kupiona — „Masz · od wędrownych kupców” i „Zdejmij”; inne ozdoby wędrowców — podpowiedź, bez „Kup”.
  expect(await farm(page, () => window.SowiaFarma.shop("gniazdko"))).toBe(true);
  const owned = sheet.locator('.farma-item:has([data-buy="lawka:krysztalowa"])');
  await expect(owned).toContainText("Masz · od wędrownych kupców");
  await expect(owned.locator('[data-buy="lawka:krysztalowa"]')).toHaveText("Zdejmij");
  const globe = sheet.locator('.farma-item[data-decor-source="wedrowiec"]', { hasText: "Globus na skrzyni" });
  await expect(globe).toContainText("Od wędrownych kupców: na kramie Sowy-podróżniczki Aurory");
  await expect(globe.locator("button")).toHaveCount(0);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Zapis w bazie.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).decor?.lawka : null;
    })
    .toBe("lawka:krysztalowa");
  expect(errors).toEqual([]);
});

test("nagrody gości P5c-1: listy za 4 / 6 / 8 kwiatków, odłożona ozdoba, zniżka na kramie, wizyta na dodatek", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(40);
    F.setDay(10);
    F.befriend("wieslaw", 40);
    F.setPests({ pigeons: [], boars: null });
  });
  const sheet = page.locator(".farma-sheet");
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet.locator('[data-friend-letter="wieslaw:4"] .farma-letter-gain')).toHaveText(
    "Od dziś: 10% taniej na kramie Kreta Wiesława (ruda, kryształy i ozdoby).",
  );
  await expect(sheet.locator('[data-friend-letter="wieslaw:6"] .farma-letter-gain')).toHaveText(
    "Kryształowa ławka — na farmie! Zmienisz to w Przytulnym Gniazdku.",
  );
  await expect(sheet.locator('[data-friend-letter="wieslaw:8"] .farma-letter-gain')).toContainText(
    "Kret Wiesław czasem wpada na Plac wędrowców na dodatkowy dzień",
  );
  await expect(sheet.locator('[data-friend-letter="wieslaw:10"]')).toHaveCount(0);
  await sheet.getByRole("button", { name: "Do pracy!" }).click();
  const after = await farm(page, () => window.SowiaFarma.state());
  expect(after.decor.lawka).toBe("lawka:krysztalowa");
  expect(after.friends.wieslaw.got).toEqual(expect.arrayContaining(["wieslaw:4", "wieslaw:6", "wieslaw:8"]));

  // Wizyta na dodatek: jeden dzień w dłuższej przerwie — Poranek „tylko dziś”, gość na placu, kram ze zniżką.
  const extra = await farm(page, () => window.SowiaFarma.visits(12, 300).find((visit) => visit.extra));
  expect(extra).toMatchObject({ who: "wieslaw", extra: true });
  expect(extra.to).toBe(extra.from);
  await farm(
    page,
    (day) => {
      const F = window.SowiaFarma;
      F.setDay(day);
      F.sleep();
    },
    extra.from - 1,
  );
  const morning = sheet.locator('.farma-wanderer-line[data-wanderer="wieslaw"]');
  await expect(morning).toHaveAttribute("data-when", "dodatek");
  await expect(morning).toContainText("— tylko dziś, specjalnie dla Ciebie!");
  await sheet.getByRole("button", { name: "Do pracy!" }).click();
  expect(await farm(page, () => window.SowiaFarma.wanderer())).toBe("wieslaw");
  await farm(page, () => window.SowiaFarma.setMoney(1000));
  expect(await farm(page, () => window.SowiaFarma.kram())).toBe(true);
  const stall = sheet.locator('.farma-kram[data-kram="wieslaw"]');
  await expect(stall.locator(".farma-kram-stay")).toHaveText("Na Placu wędrowców: tylko dziś — specjalnie dla Ciebie.");
  await expect(stall.locator(".farma-kram-perk")).toContainText("Dla przyjaciół: wszystko 10% taniej.");
  await expect(stall.locator('[data-kram-offer="lawka:krysztalowa"]')).toContainText("Masz · na farmie");
  const lamp = stall.locator('[data-kram-offer="lampa:gornicza"]');
  await expect(lamp).toContainText("630 Dziupaków (zamiast 700) · w domu");
  await lamp.locator('[data-kram-decor="lampa:gornicza"]').click();
  await expect(page.locator("[data-live]")).toContainText("Stara latarnia górnicza — w domu!");
  const state = await farm(page, () => window.SowiaFarma.state());
  expect(state.money).toBe(370);
  expect(state.decor.lampa).toBe("lampa:gornicza");
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Zapis w bazie.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).decor?.lampa : null;
    })
    .toBe("lampa:gornicza");
  const saved = JSON.parse((await readDoc(project, "sowiegry/profil/sowiegry_gry/farma")).state);
  expect(saved.friends.wieslaw.got).toContain("wieslaw:8");
  expect(saved.decor.lawka).toBe("lawka:krysztalowa");
  expect(errors).toEqual([]);
});

test("wyjątkowe ozdoby gości P5c-2: listy za 10 kwiatków — pozytywka w chatce i złoty ul na farmie, Gniazdko, księga, zapis", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setHearts(40);
    F.setDay(10);
    for (const id of ["fryderyk", "bazyli"]) F.befriend(id, 50);
    F.setPests({ pigeons: [], boars: null });
  });
  const sheet = page.locator(".farma-sheet");
  await farm(page, () => window.SowiaFarma.sleep());
  await expect(sheet.locator('[data-friend-letter="fryderyk:10"] .farma-letter-gain')).toHaveText(
    "Pozytywka z tańczącą sówką stoi na parapecie w chatce (+3 Przytulności; zmienisz ją w Przytulnym Gniazdku).",
  );
  await expect(sheet.locator('[data-friend-letter="bazyli:10"] .farma-letter-gain')).toContainText(
    "Złoty ul-domek z pszczołami stoi przy płocie na farmie",
  );
  await sheet.getByRole("button", { name: "Do pracy!" }).click();
  const after = await farm(page, () => window.SowiaFarma.state());
  expect(after.decor.pozytywka).toBe("pozytywka:sowka");
  expect(after.decor.ul).toBe("ul:zloty");
  expect(after.decor.owned).toEqual(expect.arrayContaining(["pozytywka:sowka", "ul:zloty"]));

  // Gniazdko: „Masz · nagroda za przyjaźń” i „Zdejmij”; ozdoba Aurory — podpowiedź, bez przycisku.
  expect(await farm(page, () => window.SowiaFarma.shop("gniazdko"))).toBe(true);
  const box = sheet.locator('.farma-item:has([data-buy="pozytywka:sowka"])');
  await expect(box).toContainText("Masz · nagroda za przyjaźń");
  await expect(box.locator('[data-buy="pozytywka:sowka"]')).toHaveText("Zdejmij");
  const balloon = sheet.locator(".farma-item", { hasText: "Balon podróżniczki nad farmą" });
  await expect(balloon).toContainText("10 kwiatków przyjaźni z Sową-podróżniczką Aurorą");
  await expect(balloon.locator("button")).toHaveCount(0);
  await farm(page, () => window.SowiaFarma.closeSheet());

  // Księga i zapis w bazie.
  expect(await farm(page, () => window.SowiaFarma.friendsBook())).toBe(true);
  await expect(sheet.locator('[data-friend="fryderyk"] .farma-friend-perks')).toContainText(
    "Pozytywka z tańczącą sówką",
  );
  await farm(page, () => window.SowiaFarma.closeSheet());
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).decor?.pozytywka : null;
    })
    .toBe("pozytywka:sowka");
  const saved = JSON.parse((await readDoc(project, "sowiegry/profil/sowiegry_gry/farma")).state);
  expect(saved.decor.ul).toBe("ul:zloty");
  expect(saved.friends.bazyli.got).toContain("bazyli:10");
  expect(errors).toEqual([]);
});

test("Akademia i Rekordy P6: przyjaciele z 10 kwiatkami, prezenty i dzwoneczek → metryki, osiągnięcie, Rekordy, zapis", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setDay(10);
    F.setPests({ pigeons: [], boars: null });
    for (const id of ["klementyna", "pola", "bartek"]) F.befriend(id, 50);
    F.befriend("sprezynka", 50);
    F.give("plon:salata", 3);
  });
  // Dwa prezenty (zadanie dnia „Daj prezent dwóm przyjaciołom”).
  expect(await farm(page, () => window.SowiaFarma.gift("pola", "plon:salata"))).toBe(true);
  expect(await farm(page, () => window.SowiaFarma.gift("bartek", "plon:salata"))).toBe(true);
  // Rano list od Sprężynki z dzwoneczkiem (zawieszka w Dziupli liczy dzwoneczki).
  await farm(page, () => window.SowiaFarma.sleep());
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.locator('[data-friend-letter="sprezynka:10"]')).toBeVisible();
  await sheet.getByRole("button", { name: "Do pracy!" }).click();
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  // Profil: podsumowanie Farmy (Rekordy) i metryki Akademii z P6; Dusza towarzystwa (3 przyjaciół) zdobyta.
  await expect
    .poll(async () => {
      const profile = await readDoc(project, "sowiegry/profil");
      const record = profile?.records?.farma || {};
      const metrics = profile?.academy?.metrics || {};
      return [
        record.friends,
        record.gifts,
        record.town,
        record.bells,
        metrics.farmaFriends,
        metrics.farmaGifts,
        metrics.farmaTown,
        metrics.farmaBells,
        Boolean(profile?.academy?.achievements?.["dusza-towarzystwa"]),
      ];
    })
    .toEqual([4, 2, 4, 1, 4, 2, 4, 1, true]);
  expect(errors).toEqual([]);
});

test("Sowie Drzewko P8: list z listkiem, drzewko w chatce, rozwinięcie pąka, premia w Przedsionku, przesadzenie, zapis", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => {
    const F = window.SowiaFarma;
    F.setDay(29);
    F.setPests({ pigeons: [], boars: null });
    // Klementyna na 4 kwiatki — dwa progi, dwa listki.
    F.befriend("klementyna", 20);
  });
  const sheet = page.locator(".farma-sheet");
  // Rano listy za 2 i 4 kwiatki — każdy z listkiem do drzewka.
  await farm(page, () => window.SowiaFarma.sleep());
  for (const id of ["klementyna:2", "klementyna:4"])
    await expect(sheet.locator(`[data-friend-letter="${id}"] .farma-letter-leaf`)).toHaveText(
      "Za naszą przyjaźń — listek do Twojego Sowiego Drzewka! (Drzewko stoi w chatce.)",
    );
  await expect(sheet.locator(".farma-letter-leaf svg.farma-icon-svg").first()).toBeVisible();
  await sheet.getByRole("button", { name: "Do pracy!" }).click();

  // Drzewko w doniczce w chatce: stuknięcie otwiera arkusz.
  await farm(page, () => window.SowiaFarma.enter("dom"));
  await farm(page, () => window.SowiaFarma.focus(7, 7));
  await clickTile(page, 7, 6);
  await expect(sheet.getByRole("heading", { name: "Sowie Drzewko" })).toBeVisible();
  await expect(sheet.locator("[data-tree-leaves]")).toHaveAttribute("data-tree-leaves", "2/2");
  await expect(sheet.locator("[data-tree-leaves]")).toContainText("Wolne listki: 2");
  await expect(sheet.locator('[data-tree-tab="korzenie"]')).toHaveAttribute("aria-pressed", "true");
  await expect(sheet.locator(".farma-tree-keeper")).toContainText("Klementyna:");
  const first = sheet.locator('[data-tree-bud="korzenie-1"]');
  await expect(first).toHaveAttribute("data-bud-state", "ready");
  await expect(sheet.locator('[data-tree-bud="korzenie-2"] .farma-tree-lock')).toHaveText("Najpierw: Mocne korzenie.");
  await expect(sheet.locator('[data-tree-open="korzenie-2"]')).toBeDisabled();
  // „Przesadź” — nieaktywne, póki nic nie rozwinięte.
  await expect(sheet.locator("[data-tree-replant]")).toBeDisabled();
  await sheet.locator('[data-tree-open="korzenie-1"]').click();
  await expect(page.locator(".sowie-toast-chip", { hasText: "Rozwinięty pąk: Mocne korzenie!" })).toBeVisible();
  await expect(sheet.locator("[data-tree-leaves]")).toHaveAttribute("data-tree-leaves", "1/2");
  await expect(sheet.locator('[data-tree-bud="korzenie-1"]')).toHaveAttribute("data-bud-state", "open");
  await expect(sheet.locator('[data-tree-bud="korzenie-1"] .farma-tree-open')).toHaveText("Rozwinięty");
  // Pąk specjalny Bogny — otwiera go przyjaźń.
  await sheet.locator('[data-tree-tab="pien"]').click();
  await expect(sheet.locator('[data-tree-bud="lekcja-bogny"] .farma-tree-lock')).toHaveText(
    "Otworzy go przyjaźń: 6 kwiatków u Bogny.",
  );
  await expect(sheet.locator('[data-tree-branch="pien"] .farma-tree-keeper')).toContainText("Bogna:");
  await sheet.locator("[data-tree-close]").click();
  expect(await farm(page, () => window.SowiaFarma.state().tree.buds)).toEqual(["korzenie-1"]);

  // Przedsionek: przycisk drzewka i premia (+½ serduszka) w zestawie klasy.
  await farm(page, () => window.SowiaFarma.leave());
  await farm(page, () => window.SowiaFarma.enterMine());
  await expect(sheet.getByRole("heading", { name: "Przedsionek · poziom 0" })).toBeVisible();
  await sheet.locator('[data-mine-class="poszukiwaczka"]').click();
  const treeButton = sheet.locator("[data-mine-tree]");
  await expect(treeButton).toHaveAttribute("data-mine-tree", "1");
  await expect(treeButton).toContainText("1 pąk działa tą klasą · wolne listki: 1");
  await expect(treeButton.locator("svg.farma-icon-svg")).toBeVisible();
  // Serduszka — rysowane SVG (P9): 4½ = 9 połówek.
  await expect(
    sheet.locator(".farma-mine-stats", { hasText: "Poszukiwaczka skarbów:" }).locator(".farma-hearts"),
  ).toHaveAttribute("data-halves", "9");
  // Arkusz drzewka z Przedsionka: przesadzenie (za darmo) i „Wróć” do Przedsionka.
  await treeButton.click();
  await expect(sheet.getByRole("heading", { name: "Sowie Drzewko" })).toBeVisible();
  await sheet.locator("[data-tree-replant]").click();
  await expect(sheet.getByRole("heading", { name: "Przesadzić drzewko?" })).toBeVisible();
  await expect(sheet).toContainText("1 listek wróci do rozdania");
  await sheet.locator("[data-tree-replant-yes]").click();
  await expect(page.locator(".sowie-toast-chip", { hasText: "Drzewko przesadzone" })).toBeVisible();
  await expect(sheet.locator("[data-tree-leaves]")).toHaveAttribute("data-tree-leaves", "2/2");
  // Arkusz pamięta ostatnią zakładkę (Pień) — Korzenie trzeba wybrać.
  await expect(sheet.locator('[data-tree-tab="pien"]')).toHaveAttribute("aria-pressed", "true");
  await sheet.locator('[data-tree-tab="korzenie"]').click();
  await expect(sheet.locator('[data-tree-bud="korzenie-1"]')).toHaveAttribute("data-bud-state", "ready");
  await sheet.locator("[data-tree-back]").click();
  await expect(sheet.getByRole("heading", { name: "Przedsionek · poziom 0" })).toBeVisible();
  await expect(
    sheet.locator(".farma-mine-stats", { hasText: "Poszukiwaczka skarbów:" }).locator(".farma-hearts"),
  ).toHaveAttribute("data-halves", "8");
  await expect(sheet.locator("[data-mine-tree]")).toHaveAttribute("data-mine-tree", "0");
  await expect(sheet.locator("[data-mine-tree]")).toHaveClass(/is-ready/);
  // Jeszcze raz pąk — i zapis w bazie.
  await sheet.locator("[data-mine-tree]").click();
  await sheet.locator('[data-tree-open="korzenie-1"]').click();
  await sheet.locator("[data-tree-back]").click();
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? JSON.parse(doc.state).tree?.buds : null;
    })
    .toEqual(["korzenie-1"]);
  expect(errors).toEqual([]);
});

test("ruch mieszkańców (2026-12-23): na ulicy zmieniają pozy sami, przy ograniczonym ruchu stoją", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  // Obrazki póz przybywają, gdy ktoś się rusza (każda poza rysuje się raz do pamięci).
  const poses = () => farm(page, () => window.SowiaFarma.renderStats().creaturesDrawn || 0);
  await openFarm(page, uniqueProject(testInfo));
  await farm(page, () => {
    window.SowiaFarma.enter("miasto");
    window.SowiaFarma.focus(12, 6);
  });
  const first = await poses();
  await expect.poll(poses, { timeout: 15_000 }).toBeGreaterThan(first + 3);
  // Ograniczony ruch: po ustaleniu obrazka spoczynku nic nowego nie przybywa.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(600);
  const still = await poses();
  await page.waitForTimeout(1500);
  expect(await poses()).toBe(still);
  expect(errors).toEqual([]);
});
