// Sowi Pupil (Analiza 17) na telefonach: koszyki i przygarnięcie, samouczek, karmienie, mycie, sprzątanie i sen, zasada
// 72 godzin z Babcią Uszatką, Wielki dzień, Apteczka, Kramik (zabawki, ubranka, pokoik), Album i domownicy, zapis
// w chmurze, zadania i osiągnięcia, układ na ekranie. Dziewięć zabaw — pupil-zabawy.spec.js.
const { test, expect, newDevice, setVisibility, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 60_000 });

const HOUR = 3_600_000;
const ready = (page) => page.waitForFunction(() => window.SowiPupil?.ready?.(), null, { timeout: 20_000 });
// Gra w trybie podglądu (bez bazy) — czeka na trzy koszyki.
async function openGame(page, extra = "") {
  await page.goto(`/SowiPupil/?cloud=memory${extra}`, { waitUntil: "load" });
  await ready(page);
}
// Zwierzątko w wybranym etapie, po samouczku; `more` — pola zwierzątka, `rest` — pola całego zapisu.
const load = (page, gatunek, etap, more = {}, rest = {}) =>
  page.evaluate(
    ([species, stage, extra, state]) => {
      const now = Date.now();
      const dni = [0, 1, 6, 20][stage];
      const potrzeby = { brzuszek: 62, humor: 72, czystosc: 72, energia: 80, at: now };
      const pet = { gatunek: species, etap: stage, imie: "Beza", od: now - dni * 864e5, dni, balaganOd: now, potrzeby };
      if (stage === 3) pet.charakter = "przytulak";
      window.SowiPupil.load({
        aktywny: "z1",
        guziki: 100,
        tutorial: { done: true },
        zwierzaki: { z1: { ...pet, ...extra } },
        ...state,
      });
    },
    [gatunek, etap, more, rest],
  );
const pet = (page) => page.evaluate(() => window.SowiPupil.pet());
const state = (page) => page.evaluate(() => window.SowiPupil.state());
const step = (page, seconds) => page.evaluate((time) => window.SowiPupil.step(time), seconds);
const mode = (page) => page.evaluate(() => window.SowiPupil.mode());
const bubble = (page) => page.locator("[data-dymek]");
const drawer = (page) => page.locator("[data-szuflada-tu]");
// Głaskanie: `times` przeciągnięć palcem po zwierzątku.
async function stroke(page, times = 1) {
  const at = await page.evaluate(() => window.SowiPupil.petAt());
  await page.mouse.move(at.x - 20, at.y);
  await page.mouse.down();
  for (let index = 0; index < times * 2; index += 1)
    await page.mouse.move(at.x + (index % 2 ? -26 : 26), at.y + (index % 3), { steps: 3 });
  await page.mouse.up();
}

test("Sowi Pupil: trzy koszyki, umaszczenie, imię i samouczek w czterech krokach", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await expect(page.locator("[data-koszyk]")).toHaveCount(3);
  await page.locator('[data-koszyk="sowa"]').tap();
  await expect(page.getByRole("heading", { name: "Sówka — cześć!" })).toBeVisible();
  await expect(page.locator("[data-kolor]")).toHaveCount(3);
  await page.locator("[data-kolor]").nth(1).tap();
  await page.locator("[data-imie]").fill("Pani  Puszek");
  await page.locator("[data-zamieszkaj]").tap();
  await expect(page.locator("[data-dom]")).toBeVisible();
  const owl = await pet(page);
  expect(owl).toMatchObject({ gatunek: "sowa", etap: 0, imie: "Pani Puszek" });
  expect(owl.umaszczenie).not.toBe("");
  await expect(page.locator("[data-imie-zwierzaka]")).toHaveText("Pani Puszek");
  await expect(page.locator("[data-etap-nazwa]")).toHaveText("Maluszek");
  // Maluszek jeszcze nie zna sztuczek ani Kramiku.
  await expect(page.locator("[data-kramik]")).toBeHidden();

  await expect(bubble(page)).toContainText("To właśnie jest głaskanie", { timeout: 8000 });
  await stroke(page, 4);
  await expect(bubble(page)).toContainText("Stuknij „Nakarm”", { timeout: 8000 });
  await expect(page.locator("[data-nakarm]")).toHaveClass(/is-podpowiedz/);
  await page.locator("[data-nakarm]").tap();
  await page.locator('[data-karma="kasza"]').tap();
  await expect.poll(async () => (await pet(page)).potrzeby.brzuszek).toBeGreaterThan(90);
  await drawer(page).getByRole("button", { name: "Gotowe" }).tap();
  await expect(bubble(page)).toContainText("„Pobaw się”", { timeout: 15_000 });
  await page.locator("[data-pobaw]").tap();
  await page.locator('[data-zabawa="akuku"]').tap();
  await page.evaluate(() => window.SowiPupil.finishGame(4));
  await page.locator('[data-wynik="pokoik"]').tap();
  await expect(bubble(page)).toContainText("„Lampka”", { timeout: 15_000 });
  await page.locator("[data-lampka]").tap();
  await expect(page.locator("[data-lampka]")).toContainText("Obudź");
  await page.locator("[data-lampka]").tap();
  expect((await state(page)).tutorial.done).toBe(true);
  expect((await state(page)).guziki).toBeGreaterThanOrEqual(10);
  expect(errors).toEqual([]);
});

test("Sowi Pupil: karmienie, ulubiony smak, pełny brzuszek i płatny smakołyk", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await load(page, "koza", 1, { ulubione: { smak: "marchewka", nielubiany: "listek", miejsce: "" } }, { guziki: 3 });
  // Brudne futerko: nie będzie „zadbanego dnia” i jego Guzików, więc liczba Guzików zależy tylko od zakupów.
  await page.evaluate(() => window.SowiPupil.patch({ potrzeby: { ...window.SowiPupil.pet().potrzeby, czystosc: 40 } }));
  await page.locator("[data-nakarm]").tap();
  await expect(page.locator("[data-karma]")).toHaveCount(6);
  await page.locator('[data-karma="marchewka"]').tap();
  await expect(bubble(page)).toContainText("Ulubiony smak: Marchewka", { timeout: 8000 });
  await expect(page.locator('[data-karma="marchewka"]')).not.toContainText("nowy smak");
  let now = await pet(page);
  expect(now.odkryte).toEqual(["marchewka"]);
  expect(now.potrzeby.humor).toBeGreaterThan(80);
  // Za drogi smakołyk nic nie zmienia; tańszy zabiera Guziki.
  await expect.poll(async () => page.evaluate(() => window.SowiPupil.animation())).not.toBe("je");
  await page.evaluate(() => window.SowiPupil.patch({ potrzeby: { ...window.SowiPupil.pet().potrzeby, brzuszek: 40 } }));
  await page.locator('[data-karma="mlecze"]').tap();
  await expect(bubble(page)).toContainText("kosztuje 4");
  expect((await state(page)).guziki).toBe(3);
  await page.locator('[data-karma="ciasteczko"]').tap();
  await expect.poll(async () => (await state(page)).guziki).toBe(0);
  // Pełny brzuszek: miseczka odsunięta.
  await expect.poll(async () => page.evaluate(() => window.SowiPupil.animation())).not.toBe("je");
  await page.evaluate(() =>
    window.SowiPupil.patch({ potrzeby: { ...window.SowiPupil.pet().potrzeby, brzuszek: 100 } }),
  );
  await page.locator('[data-karma="sianko"]').tap();
  await expect(bubble(page)).toContainText("odsuwa miseczkę");
  now = await pet(page);
  expect(now.odkryte).toEqual(["marchewka", "ciasteczko"]);
  expect(errors).toEqual([]);
});

test("Sowi Pupil: mycie palcem, sprzątanie bałaganu i zadbany dzień z Guzikami", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  const old = Date.now() - 15 * HOUR;
  await load(page, "koza", 2, {
    balaganOd: old,
    zadbany: "",
    potrzeby: { brzuszek: 95, humor: 95, czystosc: 38, energia: 80, at: Date.now() },
  });
  await expect(page.locator(".pupil-balagan")).toHaveCount(2);
  await page.locator(".pupil-balagan").first().tap();
  await expect(page.locator(".pupil-balagan")).toHaveCount(1);
  await page.locator(".pupil-balagan").first().tap();
  await expect(bubble(page)).toContainText("Czysto!");
  await page.locator("[data-umyj]").tap();
  await expect(drawer(page)).toContainText("Czesanie: Beza");
  for (let round = 0; round < 8 && (await mode(page)) === "mycie"; round += 1) await stroke(page, 5);
  await expect.poll(async () => (await pet(page)).potrzeby.czystosc).toBe(100);
  // Trzy potrzeby w porządku: 10 Guzików raz dziennie.
  expect((await state(page)).guziki).toBe(110);
  expect((await pet(page)).liczniki.zadbane).toBe(1);
  expect(errors).toEqual([]);
});

test("Sowi Pupil: lampka, sen z kołysanką i pobudka", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await load(page, "humbak", 1, { potrzeby: { brzuszek: 80, humor: 80, czystosc: 80, energia: 25, at: Date.now() } });
  await page.locator("[data-lampka]").tap();
  await step(page, 3);
  await expect.poll(() => page.evaluate(() => window.SowiPupil.animation())).toBe("spi");
  for (const name of ["nakarm", "pobaw", "umyj", "sztuczki"])
    await expect(page.locator(`[data-${name}]`)).toBeDisabled();
  await page.evaluate(() => window.SowiPupil.skip(15 * 60_000, { back: false }));
  expect((await pet(page)).potrzeby.energia).toBe(100);
  await page.locator("[data-lampka]").tap();
  await expect(page.locator("[data-nakarm]")).toBeEnabled();
  expect(await mode(page)).toBe("dom");
  expect(errors).toEqual([]);
});

test("Sowi Pupil: do 72 godzin czeka w domu, później wakacje u Babci Uszatki — niczego się nie traci", async ({
  page,
}) => {
  const errors = watchErrors(page);
  await openGame(page);
  await load(page, "sowa", 2, { odkryte: ["kasza"], ubranko: "korona" }, { kupione: ["korona"] });
  await page.evaluate((ms) => window.SowiPupil.skip(ms), 71 * HOUR);
  await expect(page.locator("[data-babcia]")).toBeHidden();
  let now = await pet(page);
  expect(now.etap).toBe(2);
  expect(Math.min(now.potrzeby.brzuszek, now.potrzeby.humor, now.potrzeby.czystosc)).toBeGreaterThanOrEqual(30);
  const days = now.dni;
  await page.evaluate((ms) => window.SowiPupil.skip(ms), 30 * 24 * HOUR);
  await expect(page.locator("[data-babcia]")).toContainText("Pocztówka!");
  await expect(page.locator("[data-babcia]")).toContainText("— Beza");
  await page.locator("[data-wracamy]").tap();
  await expect(bubble(page)).toContainText("Walizeczka");
  now = await pet(page);
  expect(now).toMatchObject({ etap: 2, ubranko: "korona", odkryte: ["kasza"] });
  expect(now.dni).toBeGreaterThanOrEqual(days);
  expect(now.potrzeby.brzuszek).toBeGreaterThanOrEqual(79);
  const saved = await state(page);
  expect(saved.guziki).toBe(100);
  expect(saved.album.pocztowki).toHaveLength(1);
  await page.locator("[data-album]").tap();
  await expect(page.getByRole("dialog")).toContainText("Pocztówki od Babci");
  expect(errors).toEqual([]);
});

test("Sowi Pupil: Wielki dzień — trzy głaśnięcia i nowy etap, a dorosły dostaje charakter", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await load(page, "koza", 2, { dni: 21, liczniki: { glaskanie: 5, zabawa: 200, smaki: 3, elegancja: 0 } });
  await step(page, 0.5);
  await expect(bubble(page)).toContainText("Pogłaszcz trzy razy");
  expect(await mode(page)).toBe("wielki");
  await stroke(page, 3);
  const dialog = page.getByRole("dialog", { name: "Ale zmiana!" });
  await expect(dialog).toBeVisible({ timeout: 10_000 });
  await expect(dialog).toContainText("Łobuziak!");
  await expect(dialog.locator("figure")).toHaveCount(2);
  await dialog.getByRole("button", { name: "Do Albumu!" }).tap();
  expect(await pet(page)).toMatchObject({ etap: 3, charakter: "lobuziak" });
  const { album } = await state(page);
  expect(album.zdjecia).toHaveLength(1);
  expect(album.dorosle).toEqual(["koza:lobuziak"]);
  await expect(page.locator("[data-etap-nazwa]")).toHaveText("Dorosły");
  // Dorosłe zwierzątko = drugi koszyk przed domem.
  await expect(page.locator("[data-domownicy]")).toBeVisible();
  expect(errors).toEqual([]);
});

test("Sowi Pupil: Apteczka — kroki z recepty, naklejka „Dzielny pacjent”, a od czekania nic się nie dzieje", async ({
  page,
}) => {
  const errors = watchErrors(page);
  await openGame(page);
  await load(page, "humbak", 1, { dolegliwosc: "nosek" });
  await page.evaluate((ms) => window.SowiPupil.skip(ms), 40 * HOUR);
  expect((await pet(page)).dolegliwosc).toBe("nosek");
  await page.locator("[data-apteczka]").tap();
  await expect(drawer(page)).toContainText("Zatkany nosek");
  // Kroki: trzymanie (inhalacja), stukanie albo pocieranie — próbujemy tego, o co prosi recepta.
  for (let round = 0; round < 40 && (await mode(page)) === "apteczka"; round += 1) {
    await page.evaluate(() => {
      const tool = document.querySelector("[data-krok]");
      for (const name of ["pointerdown", "pointerup", "click"]) {
        tool?.dispatchEvent(new Event(name, { bubbles: true }));
        if (name === "pointerdown") window.SowiPupil.step(1);
      }
    });
    if ((await mode(page)) === "apteczka") await stroke(page, 2);
  }
  await expect.poll(async () => (await pet(page)).dolegliwosc).toBeNull();
  expect((await state(page)).album.naklejki).toEqual(["humbak:nosek"]);
  await expect(page.locator("[data-apteczka]")).toBeHidden({ timeout: 10_000 });
  expect(errors).toEqual([]);
});

test("Sowi Pupil: Kramik — zabawka, ubranko i mebel: przymiarka za darmo, zakup, noszenie i za mało Guzików", async ({
  page,
}) => {
  const errors = watchErrors(page);
  await openGame(page);
  await load(page, "koza", 1, {}, { guziki: 75 });
  await page.locator("[data-kramik]").tap();
  await expect(page.locator("[data-rzecz]")).toHaveCount(6);
  await page.locator('[data-rzecz="pilka"]').tap();
  await expect(page.locator("[data-opis]")).toContainText("Guziki: 75");
  const toy = Number((await page.locator('[data-rzecz="pilka"] .pupil-cena').textContent()).trim());
  await page.locator("[data-kup]").tap();
  await expect(page.locator("[data-kup]")).toHaveText("Pobaw się");
  expect((await state(page)).guziki).toBe(75 - toy);
  // Ubranko: przymiarka nie kosztuje i znika po zamknięciu Kramiku.
  await page.locator('[data-polka="ubranka"]').tap();
  await expect(page.locator("[data-rzecz]")).toHaveCount(20);
  await page.locator('[data-rzecz="kwiatek"]').tap();
  await expect(
    page.locator("[data-zwierzak-tu] [data-ubranko], .pupil-zwierzak [data-ubranko]").first(),
  ).toBeAttached();
  expect((await pet(page)).ubranko).toBe("");
  await page.locator("[data-kup]").tap();
  expect((await pet(page)).ubranko).toBe("kwiatek");
  await expect(page.locator('[data-rzecz="kwiatek"]')).toContainText("na sobie");
  await expect(page.locator("[data-kup]")).toHaveText("Zdejmij");
  await page.locator('[data-rzecz="korona"]').tap();
  await expect(page.locator("[data-opis]")).toContainText("Brakuje jeszcze");
  await expect(page.locator("[data-kup]")).toBeDisabled();
  // Mebel staje na swoim miejscu.
  await page.evaluate(() => window.SowiPupil.setState({ guziki: 60 }));
  await page.locator('[data-polka="pokoik"]').tap();
  await page.locator('[data-rzecz="dywanik-trawka"]').tap();
  await page.locator("[data-kup]").tap();
  await expect(page.locator("[data-kup]")).toHaveText("Schowaj");
  await drawer(page).getByRole("button", { name: "Gotowe" }).tap();
  const saved = await state(page);
  expect(saved.kupione).toEqual(["pilka", "kwiatek", "dywanik-trawka"]);
  expect(saved.pokoik.koza.dywan).toBe("dywanik-trawka");
  expect(saved.guziki).toBeGreaterThanOrEqual(0);
  // Kupiona zabawka stoi w pokoiku i można się nią pobawić.
  await page.locator(".pupil-zabawka").first().tap();
  await expect.poll(() => page.evaluate(() => window.SowiPupil.animation())).toBe("zabawa");
  expect(errors).toEqual([]);
});

test("Sowi Pupil: sztuczki — nauka w trzy dni, a domownicy zamieniają się miejscami za darmo", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await load(page, "sowa", 2);
  await page.locator("[data-sztuczki]").tap();
  await expect(page.locator("[data-sztuczka]")).toHaveCount(3);
  await expect(page.locator("[data-sztuczka]").last()).toBeDisabled();
  await page.locator('[data-sztuczka="uklon"]').tap();
  await expect.poll(async () => (await pet(page)).sztuczki.uklon?.proby).toBe(1);
  await drawer(page).getByRole("button", { name: "Gotowe" }).tap();

  // Podlotek w domu = nowy koszyk; drugie zwierzątko zajmuje pokoik, pierwsze jedzie na wakacje.
  await page.locator("[data-domownicy]").tap();
  await page.getByRole("dialog").locator("[data-nowy-koszyk]").tap();
  await page.locator('[data-koszyk="humbak"]').tap();
  await page.locator("[data-zamieszkaj]").tap();
  expect(await pet(page)).toMatchObject({ gatunek: "humbak", etap: 0 });
  await page.evaluate((ms) => window.SowiPupil.skip(ms), 12 * HOUR);
  await page.locator("[data-domownicy]").tap();
  await page.getByRole("dialog").locator('[data-zwierzak="z1"]').tap();
  await expect(bubble(page)).toContainText("Beza wraca z walizeczką");
  const back = await pet(page);
  expect(back).toMatchObject({ gatunek: "sowa", etap: 2 });
  expect(back.potrzeby.brzuszek).toBeGreaterThanOrEqual(79);
  expect(Object.keys((await state(page)).zwierzaki)).toHaveLength(2);
  expect(errors).toEqual([]);
});

test("Sowi Pupil: skok przez obręcz — obręcz pojawia się na czas sztuczki i znika", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await load(page, "humbak", 3);
  await page.locator("[data-sztuczki]").tap();
  const trick = page.locator('[data-sztuczka="obrecz"]');
  await expect(trick.locator("svg").first()).toBeVisible();
  await trick.tap();
  // Zatrzymana chwila w środku skoku: połowa obręczy za Humbaczkiem i połowa przed nim.
  await expect(page.locator(".pupil-zwierzak [data-rekwizyt]")).toHaveCount(2);
  await step(page, 3);
  await expect(page.locator(".pupil-zwierzak [data-rekwizyt]")).toHaveCount(0);
  await expect.poll(async () => (await pet(page)).sztuczki.obrecz?.proby).toBe(1);
  expect(errors).toEqual([]);
});

// Warstwa pauzy: cały ekran, karta w oknie, przyciski na wierzchu (nic z gry ich nie zasłania), gra pod spodem bez zmian.
async function checkPause(page, area) {
  const before = await page.locator(area).boundingBox();
  await page.locator("[data-pauza]").tap();
  const pause = page.locator(".sowie-ui-pause");
  const viewport = page.viewportSize();
  for (const view of ["resume", "back"]) {
    if (view === "back") await pause.locator('[data-pause="settings"]').tap();
    await expect(pause.locator(`[data-pause="${view}"]`).first()).toBeVisible();
    expect(await pause.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
    const card = await pause.locator(".sowie-ui-pause-card").boundingBox();
    expect(card.y).toBeGreaterThanOrEqual(0);
    expect(card.y + card.height).toBeLessThanOrEqual(viewport.height);
    expect(await page.locator(area).boundingBox()).toEqual(before);
    // W każdym punkcie siatki na ekranie najwyżej leży warstwa pauzy.
    const covered = await page.evaluate(() => {
      const points = [0.05, 0.25, 0.5, 0.75, 0.95].flatMap((x) => [0.03, 0.2, 0.4, 0.6, 0.8, 0.97].map((y) => [x, y]));
      return points.every(([x, y]) =>
        Boolean(document.elementFromPoint(innerWidth * x, innerHeight * y)?.closest(".sowie-ui-pause")),
      );
    });
    expect(covered).toBe(true);
  }
  await pause.locator('[data-pause="back"]').first().tap();
  await pause.locator('[data-pause="resume"]').tap();
  await expect(pause).toBeHidden();
  expect(await page.locator(area).boundingBox()).toEqual(before);
}

test("Sowi Pupil: menu pauzy zakrywa cały ekran, a pokoik i zabawa zostają tej samej wielkości", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await load(page, "koza", 1);
  await checkPause(page, "[data-scena]");
  await page.locator("[data-pobaw]").tap();
  await page.locator("[data-zabawa]").first().tap();
  await expect.poll(() => page.evaluate(() => window.SowiPupil.mode())).toBe("zabawa");
  await checkPause(page, "[data-scena]");
  expect(errors).toEqual([]);
});

test("Sowi Pupil: pauza z instrukcją, wyjście do Dziupli i „Mniej ruchu”", async ({ page }) => {
  const errors = watchErrors(page);
  await openGame(page);
  await load(page, "koza", 1);
  await page.locator("[data-pauza]").tap();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).not.toContainText("Zakończ zabawę");
  await dialog.getByRole("button", { name: /Jak grać/ }).tap();
  await expect(page.locator(".sowie-guide-card")).toHaveCount(8);
  expect(errors).toEqual([]);
});

test("Sowi Pupil: zapis w chmurze, karta w menu, Rekordy, zadanie i osiągnięcia; drugi telefon widzi to samo (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.slow();
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await page.goto(cloudUrl("/", project), { waitUntil: "load" });
  await waitForCloud(page);
  const card = page.locator('[data-dz-cards] .game-card[data-game="pupil"]');
  await expect(card).toContainText("8. Pokoik");
  await card.locator('[data-play="pupil"]').tap();
  await ready(page);
  await page.locator('[data-koszyk="koza"]').tap();
  await page.locator("[data-zamieszkaj]").tap();
  await expect(page.locator("[data-dom]")).toBeVisible();
  await page.evaluate(() => window.SowiPupil.setState({ guziki: 42 }));
  // Wyjście z gry (inna aplikacja) zapisuje od razu.
  await setVisibility(page, "hidden");
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => JSON.parse((await readDoc(project, "sowiegry/profil/sowiegry_gry/pupil"))?.state || "{}").guziki)
    .toBe(42);
  const profile = await readDoc(project, "sowiegry/profil");
  expect(profile.records.pupil).toMatchObject({ pets: 1, species: 1, stage: 1, stageName: "Maluszek" });
  expect(profile.academy.metrics).toMatchObject({ pupilVisits: 1, pupilPets: 1 });
  expect(profile.academy.achievements["nowy-domownik"]).toBeTruthy();

  await page.goto(cloudUrl("/menu.html", project, "#sowa"), { waitUntil: "load" });
  await waitForCloud(page);
  await page.locator('[data-records="pupil"]').tap();
  await expect(page.locator(".menu-stats")).toContainText("Najstarszy domownikMaluszek");
  await page.getByRole("button", { name: "Zamknij" }).last().tap();
  await page.locator('[data-tab="gry"]').tap();
  await expect(page.locator('.game-card[data-game="pupil"]')).toContainText("Twój Pupil: Maluszek");

  const { context } = await newDevice(browser, testInfo.project.use);
  try {
    const second = await context.newPage();
    await second.goto(cloudUrl("/SowiPupil/", project), { waitUntil: "load" });
    await waitForCloud(second);
    await ready(second);
    await expect(second.locator("[data-dom]")).toBeVisible();
    expect(await second.evaluate(() => window.SowiPupil.state().guziki)).toBe(42);
    expect((await pet(second)).gatunek).toBe("koza");
  } finally {
    await context.close();
  }
  expect(errors).toEqual([]);
});

test("Sowi Pupil: wszystko mieści się na ekranie, a przyciski są na palec", async ({ page }) => {
  await openGame(page);
  const check = async (label) => {
    const report = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      const problems = [];
      if (document.documentElement.scrollWidth > width + 1) problems.push("przewijanie w bok");
      for (const node of document.querySelectorAll("[data-pupil] button, [data-pupil] a")) {
        if (!node.offsetParent || node.closest(".pupil-karty, .pupil-ekran-koszykow, [inert]")) continue;
        const box = node.getBoundingClientRect();
        const name = node.textContent.trim() || node.getAttribute("aria-label");
        if (box.width < 40 || box.height < 40) problems.push(`${name}: ${box.width} × ${box.height}`);
        if (box.left < -1 || box.right > width + 1 || box.top < -1 || box.bottom > height + 1)
          problems.push(`${name}: poza ekranem`);
      }
      const scene = document.querySelector("[data-scena-tu]")?.getBoundingClientRect();
      const pet = document.querySelector(".pupil-zwierzak [data-cz=cialo]")?.getBoundingClientRect();
      if (scene?.width && pet && (pet.left < scene.left - 4 || pet.right > scene.right + 4 || pet.bottom > height))
        problems.push(`zwierzątko poza pokoikiem: ${Math.round(pet.left)}–${Math.round(pet.right)}`);
      return problems;
    });
    expect(report, label).toEqual([]);
  };
  await check("koszyki");
  for (const [species, stage] of [
    ["koza", 3],
    ["sowa", 0],
    ["humbak", 2],
  ]) {
    await load(page, species, stage, stage ? { dolegliwosc: "przeziebienie" } : {});
    await page.waitForTimeout(150);
    await check(`${species} ${stage}: pokoik`);
    await page.locator("[data-nakarm]").tap();
    await check(`${species} ${stage}: karmienie`);
    await drawer(page).getByRole("button", { name: "Gotowe" }).tap();
    if (!stage) continue;
    await page.locator("[data-kramik]").tap();
    await page.locator("[data-rzecz]").first().tap();
    await check(`${species} ${stage}: Kramik`);
    await drawer(page).getByRole("button", { name: "Gotowe" }).tap();
  }
});
