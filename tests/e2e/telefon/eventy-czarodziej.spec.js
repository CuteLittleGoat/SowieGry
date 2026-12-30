// Event „Listy z Wysokiej Dziupli” (Analiza 18) na telefonie, emulator Firestore: od włączenia w panelu admina, przez list
// w każdej z ośmiu gier i czytanie poczty, po trzy zaklęcia rysowane palcem, strój, powtórkę i wyłączenie eventu.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

// Zapis czeka na świeże dane z serwera do 8 s (FRESH_WAIT_MS w shared/sowie-cloud.js), więc sprawdzanie bazy też czeka.
const BAZA = { timeout: 15_000 };

const profil = (project) => readDoc(project, "sowiegry/profil");
const listy = async (project, edycja = "e1") =>
  Object.keys((await profil(project))?.eventy?.postep?.czarodziej?.[edycja]?.wskazowki || {}).sort();

async function otworzPanel(browser, project, options) {
  const { context } = await newDevice(browser, options, { unlocked: false });
  const page = await context.newPage();
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await waitForCloud(page);
  await expect(page.locator("[data-admin-create]")).toBeVisible();
  await page.locator("[data-events-box] summary").tap();
  const wiersz = page.locator('[data-event-wiersz="czarodziej"]');
  await expect(wiersz).toBeVisible();
  return {
    context,
    page,
    wiersz,
    async akcja(nazwa, potwierdz) {
      await wiersz.locator(`[data-action="event-${nazwa}"]`).tap();
      await page.getByRole("button", { name: potwierdz }).tap();
    },
  };
}

// Torba przyjęta przed chwilą (edycja 1) i — opcjonalnie — doręczone listy.
async function torba(project, wskazowki = []) {
  const od = Date.now() - 60_000;
  await seedDoc(project, "sowiegry/meta", {
    eventy: { aktywny: "czarodziej", edycje: { czarodziej: 1 }, od: { czarodziej: od } },
  });
  await seedDoc(project, "sowiegry/profil", {
    eventy: {
      postep: {
        czarodziej: { e1: { start: od, wskazowki: Object.fromEntries(wskazowki.map((id) => [id, od])), liczniki: {} } },
      },
    },
  });
}

async function doDziupli(page, project) {
  await page.goto(cloudUrl("/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await expect(page.locator(".se-karta")).toBeVisible();
}

const wStronie = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

// Bieg w grze zręcznościowej tuż przed próg; `podstaw` ustawia sowie adresata z trasy pod nos.
const bieg = (gra, przeskok, podstaw) => async (page) => {
  await page.locator("[data-start]").click();
  await page.evaluate(
    ([nazwa, metry]) => {
      const g = window[nazwa];
      g.hold(true);
      g.warp(metry);
      for (let krok = 0; krok < 100 && !g.clues().list.length; krok += 1) g.advance(0.05);
    },
    [gra, przeskok],
  );
  await page.evaluate(podstaw);
  await page.evaluate((nazwa) => window[nazwa].advance(0.05), gra);
};

// List w każdej grze, od jej pierwszego uruchomienia. Kolejność jak w torbie.
const KROKI = [
  {
    gra: "SowiaUcieczka",
    adres: "/SowiaUcieczka/?seed=lupa",
    id: "dymek",
    linijka: "Poczta: Pan Dymek czeka w Mieście",
    dorecz: bieg("SowiaUcieczka", 1195, () => {
      const { clues, state } = window.SowiaUcieczka;
      Object.assign(clues().list[0], { x: state().owl.x, y: state().owl.y - 0.4 });
    }),
  },
  {
    gra: "SowieTory",
    adres: "/SowieTory/?seed=lupa&plansza=2",
    id: "dzik",
    linijka: "Poczta: dzik czeka na festiwalu roślin",
    dorecz: bieg("SowieTory", 290, () => {
      const { clues, state } = window.SowieTory;
      Object.assign(clues().list[0], { at: state().stageDistance, lane: 0 });
    }),
  },
  {
    gra: "SowaWChmurach",
    adres: "/SowaWChmurach/?seed=lupa",
    id: "chmurka",
    linijka: "Poczta: Chmurka Kapka czeka wysoko",
    dorecz: bieg("SowaWChmurach", 295, () => {
      const { clues, state } = window.SowaWChmurach;
      Object.assign(clues().list[0], { x: state().owl.x, y: state().owl.y + 0.5 });
    }),
  },
  {
    gra: "SowieOgrody",
    adres: "/SowieOgrody/",
    id: "kozka",
    async dorecz(page) {
      await page.evaluate(() => window.SowieOgrody.hold(true));
      for (let kozka = 0; kozka < 2; kozka += 1) {
        expect(await page.evaluate(() => window.SowieOgrody.clue())).toBe(kozka === 1);
        await page.evaluate(() => window.SowieOgrody.trigger("goat", "boost"));
        await page.locator('[data-alert="goat"]').click();
        await expect(page.locator('[data-alert="goat"]')).toBeHidden();
      }
    },
  },
  {
    gra: "LaczIHoduj",
    adres: "/LaczIHoduj/",
    id: "sasiadki",
    async dorecz(page) {
      for (let zamowienie = 1; zamowienie <= 3; zamowienie += 1) {
        await page.evaluate(() => {
          window.LaczIHoduj.place(38, 2);
          window.LaczIHoduj.setOrder(0, "monstera", 2, 1);
        });
        if (zamowienie === 3)
          await expect(page.locator('[data-order="0"]')).toHaveAttribute("aria-label", /Ktoś tu czeka na list!/);
        await page.locator('[data-order="0"]').click();
        await expect
          .poll(() => page.evaluate(() => window.LaczIHoduj.state().stats.orders))
          .toBeGreaterThanOrEqual(zamowienie);
      }
    },
  },
  {
    gra: "SowieTrojki",
    adres: "/SowieTrojki/?poziom=5",
    id: "myszka",
    async dorecz(page) {
      await page.waitForFunction(() => window.SowieTrojki.screen() === "game" && window.SowieTrojki.atlasReady());
      // Dwie wygrane: wszystkie cele zrobione i dowolny ruch.
      for (let wygrana = 0; wygrana < 2; wygrana += 1) {
        expect(await page.evaluate(() => window.SowieTrojki.clue())).toBe(-1);
        await page.evaluate(() => {
          const game = window.SowieTrojki;
          game.state().goals.forEach((goal, at) => game.setGoalDone(at, goal.count));
          const { a, b } = game.hint();
          game.swap(a, b ?? a);
        });
        const okno = page.getByRole("dialog");
        await expect
          .poll(async () => {
            await page.evaluate(() => window.SowieTrojki.settle());
            return okno.isVisible();
          })
          .toBe(true);
        await okno.getByRole("button", { name: "Mapa" }).click();
        await page.evaluate(() => window.SowieTrojki.start(5));
      }
      await expect(page.locator("[data-clue] svg")).toBeVisible();
      // Pióro odpalone na polu Myszki.
      await page.evaluate(() => {
        const game = window.SowieTrojki;
        const cell = game.clue();
        const rows = Array.from({ length: Math.floor(cell / 8) + 1 }, () => "........");
        rows[rows.length - 1] = ".".repeat(cell % 8) + "h" + ".".repeat(7 - (cell % 8));
        game.setLayout(rows);
        game.tap(cell);
      });
    },
  },
  {
    gra: "SowiaFarma",
    adres: "/SowiaFarma/?ziarno=f-e2e01&poranek=0",
    id: "roman",
    async dorecz(page) {
      await page.waitForFunction(() => window.SowiaFarma.atlasReady());
      await page.evaluate(async () => {
        const farma = window.SowiaFarma;
        for (let noc = 0; noc < 2; noc += 1) {
          await farma.sleep();
          farma.closeSheet();
        }
        farma.enter("miasto");
        farma.settle();
        farma.focus(4, 6);
      });
      const nazwa = () =>
        page.evaluate(() => window.SowiaFarma.scene().objects.find((item) => item.kind === "clue")?.name);
      expect(await nazwa()).toBe("Skrzynka na listy Wujka Romana");
      const swiat = await page.locator("[data-world]").boundingBox();
      const kafelek = await page.evaluate(() => window.SowiaFarma.tileCenter(5, 7));
      await page.mouse.click(swiat.x + kafelek.x, swiat.y + kafelek.y);
      await page.evaluate(() => window.SowiaFarma.settle());
      expect(await nazwa()).toBeUndefined();
    },
  },
  {
    gra: "SowiPupil",
    adres: "/SowiPupil/",
    id: "babcia",
    // Nowy pupil i zwykła opieka: trzy karmienia i zabawa. Głaskanie się nie liczy.
    async dorecz(page) {
      await page.locator('[data-koszyk="koza"]').tap();
      await page.locator("[data-imie]").fill("Beza");
      await page.locator("[data-zamieszkaj]").tap();
      await expect(page.locator("[data-dom]")).toBeVisible();
      await page.evaluate(() => window.SowiPupil.setState({ tutorial: { done: true } }));
      for (let raz = 0; raz < 3; raz += 1) {
        const przed = (await page.evaluate(() => window.SowiPupil.pet())).wiez;
        await page.evaluate(() => {
          const { potrzeby } = window.SowiPupil.pet();
          window.SowiPupil.patch({ potrzeby: { ...potrzeby, brzuszek: 40, energia: 80 } });
        });
        await page.locator("[data-nakarm]").tap();
        await page.locator("[data-karma]").first().tap();
        await expect.poll(() => page.evaluate(() => window.SowiPupil.pet().wiez)).toBeGreaterThan(przed);
        await page.locator("[data-szuflada-tu]").getByRole("button", { name: "Gotowe" }).tap();
      }
      await page.locator("[data-pobaw]").tap();
      await page.locator("[data-zabawa]").first().tap();
      await page.evaluate(() => window.SowiPupil.finishGame(4));
      await expect(page.locator(".sowie-toast-chip", { hasText: "Babcia Uszatka" })).toBeVisible(BAZA);
    },
  },
];

// Zaklęcie palcem: od gwiazdki do gwiazdki; `przerwa` — po ilu gwiazdkach palec się odrywa.
async function rysuj(page, id, przerwa = 0) {
  await expect(page.locator(`[data-zaklecie="${id}"]`)).toBeVisible();
  const punkty = await page.evaluate(async (zaklecie) => {
    const { PLANSZE } = await import("/SowieEventy/czarodziej/final.js");
    const { gwiazdki, droga } = PLANSZE[zaklecie];
    const box = document.querySelector("[data-zaklecie-niebo]").getBoundingClientRect();
    return droga.map((index) => ({
      x: box.left + (gwiazdki[index][0] / 100) * box.width,
      y: box.top + (gwiazdki[index][1] / 100) * box.height,
    }));
  }, id);
  const palec = await page.context().newCDPSession(page);
  const dotyk = (type, punkt) =>
    palec.send("Input.dispatchTouchEvent", { type, touchPoints: punkt ? [{ x: punkt.x, y: punkt.y }] : [] });
  await dotyk("touchStart", punkty[0]);
  for (let krok = 1; krok < punkty.length; krok += 1) {
    if (krok === przerwa) {
      await dotyk("touchEnd");
      // Oderwany palec nic nie psuje: linia zostaje, a rysuje się dalej od ostatniej gwiazdki.
      await expect(page.locator(".se-gwiazdka.is-zapalona")).toHaveCount(przerwa);
      await dotyk("touchStart", punkty[krok - 1]);
    }
    const [a, b] = [punkty[krok - 1], punkty[krok]];
    for (let cz = 1; cz <= 3; cz += 1)
      await dotyk("touchMove", { x: a.x + ((b.x - a.x) * cz) / 3, y: a.y + ((b.y - a.y) * cz) / 3 });
  }
  await dotyk("touchEnd");
  await expect(page.locator(".se-niebo")).toHaveClass(/is-gotowe/);
}

// Trzy zaklęcia, ostatnia rozmowa i ekran z nagrodą.
async function czaruj(page) {
  await page.getByRole("button", { name: "Weź różdżkę" }).tap();
  await rysuj(page, "swiec", 3);
  await expect(page.locator("[data-zaklecie-zdanie]")).toContainText("Koperta się świeci!");
  await page.getByRole("button", { name: "Następne zaklęcie" }).tap();
  await rysuj(page, "pokaz");
  await page.getByRole("button", { name: "Następne zaklęcie" }).tap();
  await rysuj(page, "otworz");
  await zakonczenie(page);
}
async function zakonczenie(page) {
  await expect(page.locator(".se-kwestia")).toContainText("Kto umie doręczyć list chmurze", { timeout: 10_000 });
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Dziękuję!" }).tap();
  await expect(page.getByRole("img", { name: "Listy doręczone" })).toBeVisible();
}

test("Listy z Wysokiej Dziupli: od panelu admina, przez list w ośmiu grach, do stroju; powtórka i wyłączenie (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(180_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seedDoc(project, "sowiegry/profil/sowiegry_gry/szklarnia", { tutorialDone: true });
  const panel = await otworzPanel(browser, project, testInfo.project.use);
  await panel.akcja("wlacz", "Tak, włącz");
  await expect(panel.page.locator("[data-admin-message]")).toHaveText(
    "Włączono „Listy z Wysokiej Dziupli” (edycja 1).",
  );
  await expect(panel.wiersz.locator("[data-event-opis]")).toContainText("Gracz jeszcze nie wziął torby z listami.");

  // Gość przy oknie i torba z listami.
  await doDziupli(page, project);
  await expect(page.locator(".se-karta")).toContainText("Magiczna poczta!");
  await page.locator(".se-okno").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Przyszłam pieszo.");
  for (let kwestia = 0; kwestia < 3; kwestia += 1) await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Rozniosę listy!" }).tap();
  await expect(page.locator(".se-postep")).toContainText("0 z 8");
  await expect(page.locator(".se-dowod")).toHaveCount(8);
  await expect(page.locator("[data-event-list]")).toHaveCount(0);
  await expect(page.locator('[data-wskazowka="chmurka"]')).toContainText("Chmurka Kapka");
  await expect(page.locator('[data-wskazowka="chmurka"]')).toContainText("Sowa w Chmurach");
  expect(await wStronie(page)).toBe(true);
  // „Graj” prowadzi do gry adresata (parametry emulatora dopisuje sam test).
  for (const { id, adres } of KROKI) {
    const link = await page.locator(`[data-wskazowka="${id}"] .se-graj`).getAttribute("href");
    expect(new URL(link, "http://x/").pathname).toBe(adres.split("?")[0]);
  }
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-dz-cards] .se-znaczek")).toHaveCount(8);
  await page.evaluate(() => window.SowieCloud.flush());

  for (const krok of KROKI) {
    await page.goto(cloudUrl(krok.adres, project), { waitUntil: "load" });
    await waitForCloud(page);
    await page.waitForFunction((nazwa) => window[nazwa]?.ready?.(), krok.gra, { timeout: 20_000 });
    if (krok.linijka) await expect(page.locator("[data-clue-note]")).toHaveText(krok.linijka);
    await krok.dorecz(page);
    // Wyjście od razu po „List doręczony!”: strona nie zdąży nic zapisać, dośle to następna (poczekalnia zapisów).
  }
  await doDziupli(page, project);
  await expect.poll(() => listy(project), BAZA).toEqual(KROKI.map((krok) => krok.id).sort());

  // Komplet: listy do przeczytania i zaklęcia palcem.
  await expect(page.locator(".se-karta")).toContainText("Wszystkie listy doręczone!");
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-dowod.is-znaleziony")).toHaveCount(8);
  await page.getByRole("button", { name: "Czytaj — Babcia Uszatka" }).tap();
  await expect(page.locator(".se-list")).toContainText("Dziękujemy za trzysta par skarpet.");
  await expect(page.locator(".se-list-odpowiedz")).toContainText("Takie z pomponem.");
  expect(await wStronie(page)).toBe(true);
  await page.getByRole("button", { name: "Wróć do torby" }).tap();
  await expect(page.getByRole("button", { name: "Czytaj — Babcia Uszatka" })).toBeFocused();
  const piorka = () => page.evaluate(() => window.SowieAcademy.snapshot().feathers);
  const przedFinalem = await piorka();
  await czaruj(page);
  await expect(page.getByRole("img", { name: "Listy doręczone" })).not.toContainText("×");
  await page.getByRole("button", { name: "Załóż strój" }).tap();
  await expect(page.locator("[data-event-stroj]")).toHaveText("Sówka nosi strój Sowy Czarodziej.");
  await expect.poll(async () => (await profil(project))?.shop?.wyglad?.skorka, BAZA).toBe("skorka:czarodziej");
  const poFinale = (await profil(project)).eventy;
  expect(poFinale.nagrody["skorka:czarodziej"]).toBeGreaterThan(0);
  expect(await piorka()).toBe(przedFinalem);
  // Rozwiązany event: listy zostają do czytania.
  await page.getByRole("button", { name: "Czytaj — Pan Dymek" }).tap();
  await expect(page.locator(".se-list")).toContainText("Prosimy o przerwę na herbatę.");
  await page.keyboard.press("Escape");

  // „Powtórz od nowa”: pusta torba od nowa, strój i stara edycja zostają.
  await panel.akcja("powtorz", "Tak, powtórz");
  await expect(panel.page.locator("[data-admin-message]")).toContainText("edycja 2");
  await expect(page.locator(".se-karta")).toContainText("Magiczna poczta!");
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Naprawiłam miotłę!");
  for (let kwestia = 0; kwestia < 3; kwestia += 1) await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Rozniosę listy!" }).tap();
  await expect(page.locator(".se-dowod.is-znaleziony")).toHaveCount(0);
  await expect
    .poll(async () => (await profil(project))?.eventy?.postep?.czarodziej?.e2?.start || 0, BAZA)
    .toBeGreaterThan(0);
  const poPowtorce = await profil(project);
  expect(poPowtorce.eventy.nagrody).toEqual(poFinale.nagrody);
  expect(poPowtorce.eventy.postep.czarodziej.e1).toEqual(poFinale.postep.czarodziej.e1);
  await page.keyboard.press("Escape");

  // „Wyłącz”: gość, karta i koperty znikają, strój zostaje.
  await panel.akcja("wylacz", "Tak, wyłącz");
  await expect(page.locator(".se-okno, .se-karta, .se-znaczek")).toHaveCount(0);
  expect(await page.evaluate(() => window.SowieCloud.profile().shop.wyglad.skorka)).toBe("skorka:czarodziej");
  expect(errors).toEqual([]);
  await panel.context.close();
});

test("Listy z Wysokiej Dziupli, zaklęcia: całe niebo na ekranie, pomyłka podpowiada, wyjście nic nie gubi, da się klawiaturą i z pomocą; druga edycja daje 15 piórek (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const ids = KROKI.map((krok) => krok.id);
  await torba(project, ids);
  await doDziupli(page, project);
  await page.locator(".se-karta").tap();
  await page.getByRole("button", { name: "Weź różdżkę" }).tap();

  // Cała plansza i przycisk są na ekranie bez przewijania; gwiazdki mają pole dotyku co najmniej 48 px.
  await expect(page.locator(".se-niebo")).toBeInViewport({ ratio: 0.99 });
  await expect(page.getByRole("button", { name: "Pomóż mi" })).toBeInViewport({ ratio: 0.99 });
  const pole = await page.locator(".se-gwiazdka").first().boundingBox();
  expect(Math.min(pole.width, pole.height)).toBeGreaterThanOrEqual(48);
  expect(await wStronie(page)).toBe(true);

  // Zła gwiazdka mówi, która teraz; dobra stuknięta się zapala.
  const zdanie = page.locator("[data-zaklecie-zdanie]");
  const gwiazdka = (numer) => page.getByRole("button", { name: `Gwiazdka ${numer}` });
  await gwiazdka(3).tap();
  await expect(zdanie).toHaveText("Teraz gwiazdka 1.");
  await expect(page.locator(".se-gwiazdka.is-zapalona")).toHaveCount(0);
  await gwiazdka(1).tap();
  await gwiazdka(2).tap();
  await expect(zdanie).toHaveText("Gwiazdki: 2 z 5");

  // Wyjście w połowie: listy zostają, finał zaczyna się od początku.
  await page.keyboard.press("Escape");
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-dowod.is-znaleziony")).toHaveCount(8);
  await page.getByRole("button", { name: "Weź różdżkę" }).tap();
  await expect(page.locator(".se-gwiazdka.is-zapalona")).toHaveCount(0);

  // Klawiatura: gwiazdki to przyciski; na końcu wraca się do pierwszej.
  for (const numer of [1, 2, 3, 4, 5]) await gwiazdka(numer).press("Enter");
  await expect(zdanie).toHaveText("A teraz wróć do gwiazdki 1.");
  await gwiazdka(1).press("Enter");
  await page.getByRole("button", { name: "Następne zaklęcie" }).press("Enter");
  // „Pomóż mi” prowadzi do końca każdego zaklęcia.
  for (let krok = 0; krok < 7; krok += 1) await page.getByRole("button", { name: "Pomóż mi" }).tap();
  await expect(zdanie).toContainText("„Do: Sówki”");
  await page.getByRole("button", { name: "Następne zaklęcie" }).tap();
  for (let krok = 0; krok < 10; krok += 1) await page.getByRole("button", { name: "Pomóż mi" }).tap();
  await zakonczenie(page);
  await expect
    .poll(async () => (await profil(project)).eventy.nagrody?.["skorka:czarodziej"] || 0, BAZA)
    .toBeGreaterThan(0);

  // Druga edycja z kompletem listów: pieczątka ×2 i 15 piórek, tylko raz.
  const meta = await readDoc(project, "sowiegry/meta");
  await seedDoc(project, "sowiegry/meta", {
    ...meta,
    eventy: { aktywny: "czarodziej", edycje: { czarodziej: 2 }, od: { czarodziej: Date.now() } },
  });
  await doDziupli(page, project);
  await page.evaluate(async (wszystkie) => {
    const { dopiszWskazowke, przyjmij } = await import("/SowieEventy/silnik/stan.js");
    window.SowieCloud.updateProfile((profile) => {
      przyjmij(profile, "czarodziej", 2, Date.now());
      for (const id of wszystkie) dopiszWskazowke(profile, "czarodziej", 2, id, Date.now());
    });
    await window.SowieCloud.flush();
  }, ids);
  await page.reload({ waitUntil: "load" });
  await waitForCloud(page);
  await page.locator(".se-karta").tap();
  const piorka = () => page.evaluate(() => window.SowieAcademy.snapshot().feathers);
  const przed = await piorka();
  await czaruj(page);
  await expect(page.getByRole("img", { name: "Listy doręczone" })).toContainText("×2");
  await expect(page.locator(".se-nagroda")).toContainText("Szalik już masz.");
  await expect.poll(piorka).toBe(przed + 15);
  expect(errors).toEqual([]);
});
