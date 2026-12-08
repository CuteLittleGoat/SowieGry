const { test, expect, waitForCloud } = require("./fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("./emulator");

function watchRuntimeErrors(page) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("favicon.ico"))
      errors.push(`console: ${message.text()}`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && !response.url().includes("favicon.ico")) {
      errors.push(`http ${response.status()}: ${response.url()}`);
    }
  });
  return errors;
}

test("Galeria Sów w menu: odblokowane i zablokowane zdjęcia, przeglądarka, ulubione i tło menu", async ({ page }) => {
  const errors = watchRuntimeErrors(page);
  await page.goto("/menu.html?seed=owl-gallery&testNow=1783656000000", { waitUntil: "load" });
  await waitForCloud(page);

  await page.getByRole("tab", { name: "Galeria" }).click();
  const panel = page.locator("#galeria");
  await expect(panel.locator("[data-gallery-count]")).toHaveText("1 / 71");
  await expect(panel.locator(".menu-tile")).toHaveCount(71);
  await expect(panel.locator(".menu-tile.is-locked")).toHaveCount(70);
  // Zablokowane: wymaganie i pasek postępu; siatka używa miniatur WebP zamiast pełnych zdjęć.
  await expect(panel.locator(".menu-tile.is-locked [role=progressbar]")).toHaveCount(70);
  await expect(panel.locator('[data-photo="owl-02"] .menu-tile-need')).not.toBeEmpty();
  await expect(panel.locator('[data-photo="owl-01"] img')).toHaveAttribute("src", /gallery-thumbs\/.+-400\.webp$/);
  await expect(panel.locator('[data-open-photo="owl-01"]')).toHaveClass(/is-new/);

  await panel.getByRole("button", { name: "Do zdobycia" }).click();
  await expect(panel.locator(".menu-tile")).toHaveCount(70);
  await panel.getByRole("button", { name: "Odblokowane" }).click();
  await expect(panel.locator(".menu-tile")).toHaveCount(1);
  await panel.getByRole("button", { name: "Wszystkie", exact: true }).click();
  // Rodzaj zdjęć (uwaga G7): sowy, kozy, humbaki, rośliny ozdobne; od F9 — „Farma” (warchlak i gołąb, od K9 także
  // ćmy i geoda z kopalni).
  await panel.getByRole("button", { name: "Kozy" }).click();
  await expect(panel.locator(".menu-tile")).toHaveCount(7);
  await expect(panel.locator('[data-photo="owl-44"] .menu-tile-need')).toContainText("kózek");
  await panel.getByRole("button", { name: "Rośliny" }).click();
  await expect(panel.locator(".menu-tile")).toHaveCount(7);
  await panel.getByRole("button", { name: "Farma" }).click();
  await expect(panel.locator(".menu-tile")).toHaveCount(5);
  await expect(panel.locator('[data-photo="owl-60"] .menu-tile-need')).toContainText("Sowiej Farmie");
  await panel.getByRole("button", { name: "Sowy" }).click();
  // Od P6 (przyjaźnie Sowiej Farmy) — 48 sów: przytulone sóweczki i sąsiadki z dziupli.
  await expect(panel.locator(".menu-tile")).toHaveCount(48);
  await expect(panel.locator('[data-photo="owl-71"] .menu-tile-need')).toContainText("prezentów");
  await panel.getByRole("button", { name: "Wszystkie rodzaje" }).click();
  await expect(panel.locator(".menu-tile")).toHaveCount(71);

  const tile = panel.locator('[data-open-photo="owl-01"]');
  await tile.click();
  const viewer = page.getByRole("dialog", { name: /^Zdjęcie: / });
  await expect(viewer).toBeVisible();
  await expect(viewer.locator("[data-viewer-count]")).toHaveText("1 / 1");
  await expect(viewer.getByRole("link", { name: "źródło: Pexels" })).toHaveAttribute(
    "href",
    /pexels\.com\/photo\/13681325/,
  );
  await viewer.getByRole("button", { name: "Ulubione" }).click();
  await expect(viewer.getByRole("button", { name: "Ulubione" })).toHaveAttribute("aria-pressed", "true");
  await viewer.getByRole("button", { name: "Tło menu" }).click();
  await expect(page.locator("body")).toHaveClass(/has-photo/);

  // Stan galerii jest w profilu SowieCloud (profil.gallery).
  const saved = await page.evaluate(() => window.SowieCloud.profile().gallery);
  expect(saved.favorite).toBe("owl-01");
  expect(saved.background).toBe("owl-01");
  expect(saved.viewed).toContain("owl-01");

  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(tile).toBeFocused();
  await expect(tile).not.toHaveClass(/is-new/);
  await expect(tile.locator(".menu-tile-heart")).toBeVisible();
  expect(errors).toEqual([]);
});

test("osiągnięcia Akademii z Firestore trwale odblokowują komplet 71 fotografii", async ({ page }, testInfo) => {
  // Profil zapisany wcześniej w bazie (emulator) — jak postęp z innego urządzenia.
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry/profil", {
    schemaVersion: 1,
    academy: {
      version: 2,
      xp: 6000,
      feathers: 150,
      metrics: {
        runnerDistance: 6000,
        runnerScore: 6000,
        runnerLeafChain: 20,
        runnerVisits: 1,
        jumperHeight: 5200,
        jumperScore: 5000,
        jumperStreak: 20,
        jumperVisits: 1,
        sowa3Score: 6000,
        sowa3Combo: 20,
        sowa3Finishes: 3,
        sowa3Visits: 1,
        ogrodyLeaves: 50000,
        ogrodyClicks: 500,
        ogrodyBuys: 100,
        ogrodyWatering: 50,
        ogrodyPlants: 100,
        ogrodyPrestiges: 2,
        ogrodyChapters: 22,
        ogrodyVisits: 1,
        szklarniaRooms: 16,
        szklarniaBest: 7,
        szklarniaPlants: 30,
        szklarniaGoats: 20,
        szklarniaHybrids: 8,
        szklarniaVisits: 1,
        // Od M5 Sowie Trójki: zdjęcia 56–58 (pisklęta, gwiazdki, wszystkie poziomy).
        trojkiOwlets: 10,
        trojkiStars: 135,
        trojkiLevels: 45,
        trojkiVisits: 1,
        // Od F9 Sowia Farma: zdjęcia 59–64 (plony, szkodniki, zamówienia, gatunki, cały rok).
        farmaHarvest: 15,
        farmaShooed: 30,
        farmaOrders: 10,
        farmaSpecies: 15,
        farmaDays: 113,
        farmaVisits: 1,
        // Od K9 kopalnia Sowiej Farmy: zdjęcia 65–69 (rekord kopalni, boss, ćmy, kózki).
        farmaMineDepth: 20,
        farmaBosses: 1,
        farmaMoths: 100,
        farmaGoatsSaved: 3,
        // Od P6 przyjaźnie Sowiej Farmy: zdjęcia 70–71 (przyjaciel z 10 kwiatkami, 30 prezentów).
        farmaFriends: 1,
        farmaGifts: 30,
        // Od E9d: liczniki z całych biegów (Akademia przyzna z nich osiągnięcia — zdjęcia 8 i 30 wymagają ich liczby).
        leaves: 1000,
        goatsCaught: 80,
        nearMisses: 60,
        whaleRides: 50,
        runs: 50,
      },
      daily: null,
      weekly: null,
      awards: {},
    },
  });

  const errors = watchRuntimeErrors(page);
  await page.goto(cloudUrl("/menu.html?seed=owl-unlocks&testNow=1783656000000", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.getByRole("tab", { name: "Galeria" }).click();
  const panel = page.locator("#galeria");

  await expect(panel.locator("[data-gallery-count]")).toHaveText("71 / 71");
  await expect(panel.locator(".menu-tile.is-locked")).toHaveCount(0);
  await expect(panel.locator("[data-open-photo] img")).toHaveCount(71);

  // Przeglądarka przechodzi między odblokowanymi zdjęciami (strzałki na klawiaturze, przyciski).
  await panel.locator('[data-open-photo="owl-01"]').click();
  const viewer = page.getByRole("dialog", { name: /^Zdjęcie: / });
  await expect(viewer.locator("[data-viewer-count]")).toHaveText("1 / 71");
  await page.keyboard.press("ArrowRight");
  await expect(viewer.locator("[data-viewer-count]")).toHaveText("2 / 71");
  await viewer.getByRole("button", { name: "Poprzednie zdjęcie" }).click();
  await viewer.getByRole("button", { name: "Poprzednie zdjęcie" }).click();
  await expect(viewer.locator("[data-viewer-count]")).toHaveText("71 / 71");
  await viewer.getByRole("button", { name: "Zamknij zdjęcie" }).click();
  await expect(viewer).toBeHidden();
  // Z filtrem „Humbaki” przeglądarka przechodzi tylko między humbakami.
  await panel.getByRole("button", { name: "Humbaki" }).click();
  await panel.locator('[data-open-photo="owl-48"]').click();
  await expect(viewer.locator("[data-viewer-count]")).toHaveText("1 / 4");
  await viewer.getByRole("button", { name: "Zamknij zdjęcie" }).click();

  await page.evaluate(() => window.SowieCloud.flush());
  const profile = await readDoc(project, "sowiegry/profil");
  expect(profile.gallery.unlocked).toHaveLength(71);
  expect(profile.academy.xp).toBeGreaterThanOrEqual(6000);
  expect(Object.keys(profile.academy.achievements).length).toBeGreaterThanOrEqual(8);
  expect(errors).toEqual([]);
});
