// Zadanie eventu w każdej z ośmiu gier, od jej pierwszego uruchomienia — wspólne dla testów eventów, które prowadzą przez
// wszystkie gry (Listy z Wysokiej Dziupli, Pogotowie Duszkowe). Gry muszą być otwarte na emulatorze z włączonym eventem.
const { expect } = require("./fixtures");

// Zapis czeka na świeże dane z serwera do 8 s, więc napisy po zapisie też mogą przyjść później.
const BAZA = { timeout: 15_000 };

// Bieg w grze zręcznościowej tuż przed próg; `podstaw` ustawia sowie rzecz z trasy pod nos.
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

/**
 * krokiGier(zadania) → lista kroków { id, gra (nazwa okna testowego), adres, linijka, dorecz(page) } w stałej kolejności gier.
 * `zadania` — dla każdej gry: `id` zadania z event.js, `linijka` na ekranie startowym (gry zręcznościowe), `opis` czekającej
 * rzeczy (Łącz i Hoduj), `nazwa` rzeczy na ulicy Sowiogrodu (Farma), `napis` w okienku po zebraniu (Pupil).
 */
const krokiGier = ({ runner, sowa3, jumper, ogrody, szklarnia, trojki, farma: naFarmie, pupil }) => [
  {
    gra: "SowiaUcieczka",
    adres: "/SowiaUcieczka/?seed=lupa",
    id: runner.id,
    linijka: runner.linijka,
    dorecz: bieg("SowiaUcieczka", 1195, () => {
      const { clues, state } = window.SowiaUcieczka;
      Object.assign(clues().list[0], { x: state().owl.x, y: state().owl.y - 0.4 });
    }),
  },
  {
    gra: "SowieTory",
    adres: "/SowieTory/?seed=lupa&plansza=2",
    id: sowa3.id,
    linijka: sowa3.linijka,
    dorecz: bieg("SowieTory", 290, () => {
      const { clues, state } = window.SowieTory;
      Object.assign(clues().list[0], { at: state().stageDistance, lane: 0 });
    }),
  },
  {
    gra: "SowaWChmurach",
    adres: "/SowaWChmurach/?seed=lupa",
    id: jumper.id,
    linijka: jumper.linijka,
    dorecz: bieg("SowaWChmurach", 295, () => {
      const { clues, state } = window.SowaWChmurach;
      Object.assign(clues().list[0], { x: state().owl.x, y: state().owl.y + 0.5 });
    }),
  },
  {
    gra: "SowieOgrody",
    adres: "/SowieOgrody/",
    id: ogrody.id,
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
    id: szklarnia.id,
    async dorecz(page) {
      for (let zamowienie = 1; zamowienie <= 3; zamowienie += 1) {
        await page.evaluate(() => {
          window.LaczIHoduj.place(38, 2);
          window.LaczIHoduj.setOrder(0, "monstera", 2, 1);
        });
        if (zamowienie === 3)
          await expect(page.locator('[data-order="0"]')).toHaveAttribute("aria-label", new RegExp(szklarnia.opis));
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
    id: trojki.id,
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
      // Pióro odpalone na polu, pod którym czeka zadanie.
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
    id: naFarmie.id,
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
      expect(await nazwa()).toBe(naFarmie.nazwa);
      const swiat = await page.locator("[data-world]").boundingBox();
      const kafelek = await page.evaluate(() => window.SowiaFarma.tileCenter(5, 7));
      await page.mouse.click(swiat.x + kafelek.x, swiat.y + kafelek.y);
      await page.evaluate(() => window.SowiaFarma.settle());
      // Rzecz zebrana; na ulicy może już leżeć następna (dodatek „Krytycznego Hu-hu”).
      expect(await nazwa()).not.toBe(naFarmie.nazwa);
    },
  },
  {
    gra: "SowiPupil",
    adres: "/SowiPupil/",
    id: pupil.id,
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
      await expect(page.locator(".sowie-toast-chip", { hasText: pupil.napis })).toBeVisible(BAZA);
    },
  },
];

module.exports = { krokiGier };
