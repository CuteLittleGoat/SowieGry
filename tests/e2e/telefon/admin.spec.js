// Panel admina Sowiego Banku `Admin/` (Analiza 7b, rozdz. 8 — etap W2) na telefonie, emulator Firestore.
// Nowe urządzenie bez hasła gracza: hasło „KoziAdmin” odblokowuje panel i połączenie z bazą.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

test.use({ odblokowane: false });

// Otwiera panel Sowiego Banku na emulatorze i loguje się hasłem admina.
async function openPanel(page, project) {
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await expect(page.getByRole("heading", { name: "Sowi Bank" })).toBeVisible();
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await expect(page.locator("[data-admin-panel]")).toBeVisible();
  await waitForCloud(page);
  // Listy próśb i historii doczytują się chwilę po saldzie i spychają przyciski niżej — dopiero potem stukamy.
  await expect(page.locator("[data-admin-queue] li").first()).toBeVisible();
  await expect(page.locator("[data-admin-history] li").first()).toBeVisible();
}

test("Panel admina: hasło, portfel z prezentem, prośba ze zrzutu zatwierdzona raz, doładowanie i korekta (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await expect(page.getByRole("heading", { name: "Sowi Bank" })).toBeVisible();
  await expect(page.locator("[data-admin-panel]")).toBeHidden();

  // Rysowane ikonki zamiast emoji (6.12 I5): Sówka, Wypluffka i kózka nad tytułem, oczko zmienia rysunek.
  await expect(page.locator(".admin-gate-hero svg")).toHaveCount(3);
  const eye = page.locator("[data-admin-eye]");
  const eyeDrawing = () => eye.locator("svg").innerHTML();
  const hiddenDrawing = await eyeDrawing();
  await eye.tap();
  await expect(eye).toHaveAttribute("aria-pressed", "true");
  await expect(eye).toHaveAccessibleName("Ukryj hasło");
  expect(await eyeDrawing()).not.toBe(hiddenDrawing);
  await eye.tap();
  await expect(eye).toHaveAttribute("aria-pressed", "false");
  expect(await eyeDrawing()).toBe(hiddenDrawing);

  // Złe hasło (hasło gracza) — komunikat z kózką; „KoziAdmin” — panel.
  await page.getByLabel("Hasło admina").fill("huhu");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await expect(page.getByRole("alert")).toHaveText("To nie to hasło");
  await expect(page.getByRole("alert").locator("svg.sowie-world-icon")).toHaveCount(1);
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await waitForCloud(page);
  await expect(page.getByRole("heading", { name: "Portfel gracza jeszcze nie istnieje" })).toBeVisible();

  // Założenie portfela z prezentem powitalnym 500.
  await page.getByRole("button", { name: "Załóż portfel gracza" }).tap();
  await expect(page.locator("[data-admin-message]")).toHaveText("Portfel założony — prezent 500 Wypluffków.");
  await expect(page.locator("[data-admin-saldo]")).toHaveText("500");
  await expect(page.locator("[data-admin-stats]")).toContainText("VIP: Płotka");

  // Gracz (drugie urządzenie) prosi o doładowanie — „Kieszeń Wypluffków”, kod ze zrzutu ekranu.
  const { context: player } = await newDevice(browser, testInfo.project.use);
  const playerPage = await player.newPage();
  await playerPage.goto(cloudUrl("/", project), { waitUntil: "load" });
  await waitForCloud(playerPage);
  const request = await playerPage.evaluate(async () => {
    const result = await window.SowieCloud.bank.requestTopUp({ kod: "HU-7F3K-2Q", pakiet: "kieszen", kwota: 550 });
    await window.SowieCloud.flush();
    return result;
  });
  expect(request.ok).toBe(true);

  await page.getByRole("button", { name: "Odśwież" }).tap();
  const queued = page.locator('[data-request="HU-7F3K-2Q"]');
  await expect(queued).toContainText("Kieszeń Wypluffków");
  await expect(page.locator("[data-admin-pending]")).toHaveText("1");
  await expect(page).toHaveTitle("(1) Sowi Bank");
  await queued.getByRole("button", { name: "Zatwierdź 550" }).tap();
  const confirm = page.locator("[data-admin-confirm]");
  await expect(confirm).toContainText("Zatwierdzić HU-7F3K-2Q: +550 Wypluffków (Kieszeń Wypluffków)?");
  await confirm.getByRole("button", { name: "Zatwierdź" }).tap();
  await expect(page.locator("[data-admin-message]")).toHaveText("Zatwierdzono HU-7F3K-2Q: +550 Wypluffków.");
  await expect(page.locator("[data-admin-saldo]")).toHaveText("1050");
  await expect(page.locator("[data-admin-pending]")).toHaveText("0");
  await expect(page).toHaveTitle("Sowi Bank");
  await expect(page.locator("[data-admin-done]")).toContainText("HU-7F3K-2Q · Kieszeń Wypluffków · zatwierdzone +550");
  await expect(page.locator('[data-admin-done] .admin-status[data-status="zatwierdzone"]')).toHaveText("zatwierdzone");
  await expect(page.locator("[data-admin-done-count]")).toHaveText("1");

  // Gracz widzi doładowanie z notką (powiadomienie „wpłynęło…” w Dziupli korzysta z tego pola).
  const seen = await playerPage.evaluate(async () => window.SowieCloud.bank.load());
  expect(seen.saldo).toBe(1050);
  expect(seen.ostatnieDoladowanie).toMatchObject({ kwota: 550, notka: "Za piękne hu-hu!", kod: "HU-7F3K-2Q" });
  await player.close();

  // Doładowanie ręczne (+100 z notką) i korekta (−50).
  await page.getByRole("button", { name: "+100", exact: true }).tap();
  await page.locator("[data-manual-note]").fill("Prezent od admina");
  await page.getByRole("button", { name: "Doładuj", exact: true }).tap();
  await expect(confirm).toContainText("Doładować konto gracza?");
  await confirm.getByRole("button", { name: "Tak, doładuj" }).tap();
  await expect(page.locator("[data-admin-saldo]")).toHaveText("1150");
  await page.getByRole("button", { name: "+50", exact: true }).tap();
  await page.getByRole("button", { name: "Odejmij (korekta)" }).tap();
  await confirm.getByRole("button", { name: "Tak, odejmij" }).tap();
  await expect(page.locator("[data-admin-message]")).toHaveText("Odjęto 50 Wypluffków.");
  await expect(page.locator("[data-admin-saldo]")).toHaveText("1100");
  await expect(page.locator("[data-admin-history] li")).toHaveCount(4);
  await expect(page.locator("[data-admin-history] li").first()).toContainText("−50 · Korekta");

  const wallet = await readDoc(project, "sowiegry_wypluffki/portfel");
  expect(wallet).toMatchObject({ saldo: 1100, doladowano: 1100, wydano: 0 });
  expect((await readDoc(project, "sowiegry_wypluffki/portfel/wypluffki_prosby/HU-7F3K-2Q")).status).toBe(
    "zatwierdzone",
  );
  expect(errors).toEqual([]);
});

test("Panel admina: zwrot zakupu, ogłoszenie z promocją, „Wyloguj” wraca do hasła (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 501,
    doladowano: 1000,
    wydano: 499,
    kupione: {
      "skorka:zlota": { at: Date.now(), cena: 499 },
      // Zakup sprzed 31 dni — lista pokazuje tylko ostatnie 30 dni (uwaga właściciela z 2026-11-30).
      "skorka:czekoladowa": { at: Date.now() - 31 * 24 * 3600 * 1000, cena: 399 },
    },
  });
  const errors = watchErrors(page);
  await openPanel(page, project);
  await expect(page.locator("[data-admin-saldo]")).toHaveText("501");

  // „Ostatnie zakupy gracza” — domyślnie zwinięte, rozwijane stuknięciem; licznik widać bez rozwijania.
  await expect(page.locator("[data-admin-bought-count]")).toHaveText("1");
  await expect(page.locator("[data-admin-bought]")).toBeHidden();
  await page.locator("[data-admin-bought-box] summary").tap();
  await expect(page.locator("[data-admin-bought] li")).toHaveCount(1);
  await expect(page.locator('[data-item="skorka:czekoladowa"]')).toHaveCount(0);
  const bought = page.locator('[data-item="skorka:zlota"]');
  await expect(bought).toContainText("Złota · 499");
  await bought.getByRole("button", { name: "Zwrot" }).tap();
  await expect(page.locator("[data-admin-confirm]")).toContainText("Zwrócić „Złota”? Gracz odzyska 499 Wypluffków.");
  await page.getByRole("button", { name: "Tak, zwróć" }).tap();
  await expect(page.locator("[data-admin-message]")).toHaveText("Zwrócono „Złota” (+499).");
  await expect(page.locator("[data-admin-saldo]")).toHaveText("1000");
  await expect(page.locator("[data-admin-bought]")).toHaveText("W ostatnich 30 dniach gracz nic nie kupił.");

  const until = new Date(Date.now() + 7 * 24 * 3600 * 1000).toLocaleDateString("sv-SE");
  await page.getByLabel("Ogłoszenie na górze Butiku").fill("Black Friday w Sowim Banku!");
  await page.getByLabel("Promocja (%)").fill("30");
  await page.getByLabel("do dnia").fill(until);
  await page.getByRole("button", { name: "Zapisz ogłoszenie i promocję" }).tap();
  await expect(page.locator("[data-admin-message]")).toHaveText("Zapisano ogłoszenie i promocję.");
  const wallet = await readDoc(project, "sowiegry_wypluffki/portfel");
  expect(wallet.ogloszenie).toBe("Black Friday w Sowim Banku!");
  expect(wallet.promocja.procent).toBe(30);
  expect(wallet.promocja.do).toBeGreaterThan(Date.now());
  expect(wallet).toMatchObject({ saldo: 1000, wydano: 0 });

  // „Reset” usuwa ogłoszenie i promocję (bez czyszczenia pól ręcznie).
  await page.getByRole("button", { name: "Reset", exact: true }).tap();
  await expect(page.locator("[data-admin-confirm]")).toContainText("Usunąć ogłoszenie i promocję z Sowiego Butiku?");
  await page.getByRole("button", { name: "Tak, usuń" }).tap();
  await expect(page.locator("[data-admin-message]")).toHaveText("Usunięto ogłoszenie i promocję.");
  await expect(page.getByLabel("Ogłoszenie na górze Butiku")).toHaveValue("");
  await expect(page.getByLabel("Promocja (%)")).toHaveValue("");
  const cleared = await readDoc(project, "sowiegry_wypluffki/portfel");
  expect(cleared.ogloszenie).toBe("");
  expect(cleared.promocja ?? null).toBeNull();

  await page.getByRole("button", { name: "Wyloguj" }).tap();
  await expect(page.getByLabel("Hasło admina")).toBeVisible();
  expect(errors).toEqual([]);
});
