// Event „Ostatnia czysta skarpetka” (Analiza 20) na telefonie, emulator Firestore: od włączenia w panelu admina, przez
// skrzynki z zapasami i pranie w wannie na Sowiej Farmie, po parowanie skarpetek, strój i nową postać na wyprawy (Sowa
// z Pustkowia), powtórkę i wyłączenie eventu.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

// Zapis czeka na świeże dane z serwera do 8 s (FRESH_WAIT_MS w shared/sowie-cloud.js), więc sprawdzanie bazy też czeka.
const BAZA = { timeout: 15_000 };
const SKRZYNKI = ["groszek", "kalosz", "mapa", "ogorki", "papier", "radio"];
const ZADANIA = [...SKRZYNKI, "pranie"].sort();
const PARY = ["paski", "kropki", "gwiazdki", "kratka", "serduszka"];

const profil = (project) => readDoc(project, "sowiegry/profil");
const zrobione = async (project, edycja = "e1") =>
  Object.keys((await profil(project))?.eventy?.postep?.postapo?.[edycja]?.wskazowki || {}).sort();

async function otworzPanel(browser, project, options) {
  const { context } = await newDevice(browser, options, { unlocked: false });
  const page = await context.newPage();
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await waitForCloud(page);
  await expect(page.locator("[data-admin-create]")).toBeVisible();
  await page.locator("[data-events-box] summary").tap();
  const wiersz = page.locator('[data-event-wiersz="postapo"]');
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

// Event przyjęty przed chwilą (edycja 1) i — opcjonalnie — zrobione zadania oraz nagrody.
async function zlecenie(project, { wskazowki = [], nagrody = [] } = {}) {
  const od = Date.now() - 60_000;
  await seedDoc(project, "sowiegry/meta", {
    eventy: { aktywny: "postapo", edycje: { postapo: 1 }, od: { postapo: od } },
  });
  await seedDoc(project, "sowiegry/profil", {
    eventy: {
      postep: {
        postapo: { e1: { start: od, wskazowki: Object.fromEntries(wskazowki.map((id) => [id, od])), liczniki: {} } },
      },
      ...(nagrody.length ? { nagrody: Object.fromEntries(nagrody.map((id) => [id, od])) } : {}),
    },
  });
}

async function doDziupli(page, project) {
  await page.goto(cloudUrl("/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await expect(page.locator(".se-karta")).toBeVisible();
}

async function doFarmy(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/?ziarno=f-e2e01&poranek=0", project), { waitUntil: "load" });
  await gotowaFarma(page);
}
async function gotowaFarma(page) {
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

const farma = (page, fn, arg) => page.evaluate(fn, arg);

// Prawdziwe stuknięcie kafelka palcem; Sówka stoi obok, więc kafelek jest na ekranie.
async function stuknij(page, [x, y], [ox, oy] = [x, y - 1]) {
  await farma(page, ([sx, sy]) => window.SowiaFarma.focus(sx, sy), [ox, oy]);
  const swiat = await page.locator("[data-world]").boundingBox();
  const punkt = await farma(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  await page.mouse.click(swiat.x + punkt.x, swiat.y + punkt.y);
  await farma(page, () => window.SowiaFarma.settle());
}

// Napis o znalezionej rzeczy; w grze widać jeden naraz, więc następny czeka w kolejce.
const mamyTo = (page, tekst) =>
  expect(page.locator(".sowie-toast-chip", { hasText: tekst })).toBeVisible({ timeout: 15_000 });
const naUlice = (page) =>
  farma(page, () => {
    window.SowiaFarma.enter("miasto");
    window.SowiaFarma.settle();
  });
const doLasu = (page) =>
  farma(page, () => {
    window.SowiaFarma.enter("las");
    window.SowiaFarma.settle();
  });
const przespij = (page) =>
  farma(page, async () => {
    await window.SowiaFarma.sleep();
    window.SowiaFarma.closeSheet();
    window.SowiaFarma.settle();
  });
const naFarme = (page) =>
  farma(page, () => {
    window.SowiaFarma.leave();
    window.SowiaFarma.settle();
  });

// Wanna na ulicy: stuknięcie i okno prania.
async function doWanny(page) {
  await stuknij(page, [5, 7], [4, 6]);
  const okno = page.locator("[data-wanna]");
  await expect(okno).toBeVisible();
  return okno;
}

// Szorowanie palcem: zygzak po całym ubraniu, aż zejdzie błoto.
async function szoruj(page, okno) {
  const box = await okno.locator("[data-wanna-pole] svg").boundingBox();
  const srodek = box.x + box.width / 2;
  await page.mouse.move(srodek, box.y + box.height * 0.2);
  await page.mouse.down();
  for (let ruch = 0; ruch < 60 && (await okno.getAttribute("data-wanna")) === "pranie"; ruch += 1) {
    const y = box.y + box.height * (0.08 + ((ruch * 0.07) % 0.6));
    await page.mouse.move(srodek + (ruch % 2 ? 1 : -1) * box.height * 0.3, y, { steps: 8 });
  }
  await page.mouse.up();
  await expect(okno).toHaveAttribute("data-wanna", "czyste");
}

// Jedno ubranie przyciskiem „Szoruj” (bez pocierania).
async function wypierzPrzyciskiem(okno) {
  const szoruj = okno.getByRole("button", { name: "Szoruj" });
  for (let porcja = 0; porcja < 14; porcja += 1) await szoruj.tap();
  await expect(okno).toHaveAttribute("data-wanna", "czyste");
}

const skarpetka = (page, wzor, numer = 0) => page.locator(`[data-skarpetka="${wzor}"]`).nth(numer);

test("Ostatnia czysta skarpetka: od panelu admina, przez skrzynki, pranie i skarpetki, do stroju i nowej postaci; powtórka i wyłączenie (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(150_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const panel = await otworzPanel(browser, project, testInfo.project.use);
  await panel.akcja("wlacz", "Tak, włącz");
  await expect(panel.page.locator("[data-admin-message]")).toHaveText(
    "Włączono „Ostatnia czysta skarpetka” (edycja 1).",
  );
  await expect(panel.wiersz.locator("[data-event-opis]")).toContainText("Gracz jeszcze nie przyjął zlecenia.");

  // Zlecenie w Dziupli i lista: sześć skrzynek z podpowiedzią i pranie.
  await doDziupli(page, project);
  await expect(page.locator(".se-karta")).toContainText("Koniec świata!");
  await page.locator(".se-okno").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Przetrwaliśmy");
  for (let kwestia = 0; kwestia < 3; kwestia += 1) await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Ruszam po mydło!" }).tap();
  await expect(page.locator(".se-postep")).toContainText("0 z 7");
  await expect(page.locator(".se-dowod")).toHaveCount(7);
  await expect(page.locator(".se-dowod", { hasText: "w trawę pod domem" })).toContainText("Skrzynka z zapasami");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("button", { name: "Graj w Sowią Farmę" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.SowieCloud.flush());

  // Pierwszy dzień: skrzynka pod domem i skrzynka na ulicy, dwie kostki mydła.
  await doFarmy(page, project);
  await stuknij(page, [4, 22]);
  await mamyTo(page, "Puszka groszku");
  await naUlice(page);
  await stuknij(page, [7, 7]);
  await mamyTo(page, "Rolka papieru");
  let okno = await doWanny(page);
  await expect(okno.locator("[data-wanna-mydlo]")).toHaveAttribute("data-wanna-mydlo", "2");
  await expect(okno).toContainText("Potrzyj plamy palcem");
  await szoruj(page, okno);
  await expect(okno).toContainText("Biała koszula!");
  await expect(okno.locator(".is-czyste")).toHaveCount(1);
  await okno.getByRole("button", { name: "Następne ubranie" }).tap();
  await wypierzPrzyciskiem(okno);
  await expect(okno).toContainText("Bardzo długi szalik!");
  await okno.getByRole("button", { name: "Następne ubranie" }).tap();
  // Mydło się skończyło: okno mówi, co dalej.
  await expect(okno).toHaveAttribute("data-wanna", "brak");
  await expect(okno).toContainText("Reszta spadnie po nocy");
  await page.locator(".farma-sheet").getByRole("button", { name: "Zamknij", exact: true }).last().tap();
  await expect(okno).toHaveCount(0);
  await naFarme(page);

  // Pierwsza noc: dwie skrzynki na farmie, także ta z Lasu, bo Las jest jeszcze zamknięty.
  await przespij(page);
  await naUlice(page);
  okno = await doWanny(page);
  await expect(okno).toContainText("Skrzynki, które już spadły: na farmie.");
  await page.keyboard.press("Escape");
  await naFarme(page);
  await stuknij(page, [9, 23]);
  await stuknij(page, [14, 20]);
  await expect.poll(() => zrobione(project), BAZA).toEqual(["groszek", "kalosz", "ogorki", "papier"]);
  // Druga noc: rano przychodzi list o Lesie, więc ostatnie skrzynki leżą w Lesie i na ulicy.
  await przespij(page);
  await naUlice(page);
  okno = await doWanny(page);
  await expect(okno.locator("[data-wanna-mydlo]")).toHaveAttribute("data-wanna-mydlo", "2");
  await page.keyboard.press("Escape");
  await stuknij(page, [25, 7]);
  await naFarme(page);
  await doLasu(page);
  await stuknij(page, [9, 19], [8, 19]);
  await naFarme(page);
  await expect.poll(() => zrobione(project), BAZA).toEqual(SKRZYNKI);
  await naUlice(page);
  okno = await doWanny(page);
  await expect(okno.locator("[data-wanna-mydlo]")).toHaveAttribute("data-wanna-mydlo", "4");
  for (let ubranie = 0; ubranie < 4; ubranie += 1) {
    if (ubranie) await okno.getByRole("button", { name: "Następne ubranie" }).tap();
    await wypierzPrzyciskiem(okno);
  }
  await expect(okno).toContainText("Wszystko czyste! Sowa Postapo czeka w Dziupli.");
  await expect.poll(() => zrobione(project), BAZA).toEqual(ZADANIA);
  await page.evaluate(() => window.SowieCloud.flush());

  // Finał: pomyłka niczego nie zabiera, pięć par, a szósta „skarpetka” to rękaw.
  await doDziupli(page, project);
  await expect(page.locator(".se-karta")).toContainText("Wszystko czyste!");
  await page.locator(".se-karta").tap();
  await page.getByRole("button", { name: "Paruj skarpetki" }).tap();
  await expect(page.locator("[data-skarpetka]")).toHaveCount(11);
  await skarpetka(page, "paski").tap();
  await skarpetka(page, "kropki").tap();
  await expect(page.locator("[data-skarpetki-zdanie]")).toHaveText("Prawie. Ale jednak nie.");
  await expect(page.locator("[data-skarpetki]")).toHaveAttribute("data-skarpetki", "0");
  for (const wzor of PARY) {
    await skarpetka(page, wzor, 0).tap();
    await skarpetka(page, wzor, 1).tap();
  }
  await expect(page.locator("[data-skarpetki]")).toHaveAttribute("data-skarpetki", "ostatnia");
  await page.getByRole("button", { name: "To nie skarpetka!" }).tap();
  await expect(page.locator(".se-kwestia")).toContainText("To rękaw mojej kurtki!");
  for (let kwestia = 0; kwestia < 2; kwestia += 1) await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Ruszam dalej!" }).tap();
  await expect(page.locator(".se-nagroda")).toContainText("nową postać do walki");
  await page.getByRole("button", { name: "Załóż strój" }).tap();
  await expect
    .poll(async () => {
      const dane = await profil(project);
      return [Object.keys(dane?.eventy?.nagrody || {}).sort(), dane?.shop?.wyglad?.skorka];
    }, BAZA)
    .toEqual([["klasa:postapo", "skorka:postapo"], "skorka:postapo"]);
  const poFinale = (await profil(project)).eventy;

  // „Zobacz postać na Farmie” prowadzi do gry, a postać czeka w Przedsionku.
  await page.getByRole("button", { name: "Zobacz postać na Farmie" }).tap();
  await page.waitForURL(/SowiaFarma/);
  await gotowaFarma(page);
  await farma(page, () => {
    window.SowiaFarma.setDay(29);
    window.SowiaFarma.enterMine();
  });
  await expect(page.locator('[data-mine-class="postapo"]')).toContainText("Sowa z Pustkowia");

  // „Powtórz od nowa”: skrzynki od zera, nagrody zostają. „Wyłącz”: ani skrzynek, ani wanny, postać zostaje.
  await panel.akcja("powtorz", "Tak, powtórz");
  await expect(panel.page.locator("[data-admin-message]")).toContainText("edycja 2");
  await doDziupli(page, project);
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Ktoś znowu kręcił pokrętłem.");
  await page.keyboard.press("Escape");
  await panel.akcja("wylacz", "Tak, wyłącz");
  await expect(page.locator(".se-okno, .se-karta")).toHaveCount(0);
  await doFarmy(page, project);
  const potem = await farma(page, () => {
    const F = window.SowiaFarma;
    F.enter("miasto");
    const wanna = F.scene().objects.some((item) => item.kind === "kettle");
    F.leave();
    F.enterMine();
    return wanna;
  });
  expect(potem).toBe(false);
  await expect(page.locator('[data-mine-class="postapo"]')).toBeVisible();
  const koniec = await profil(project);
  expect(koniec.eventy.nagrody).toEqual(poFinale.nagrody);
  expect(koniec.eventy.postep.postapo.e1).toEqual(poFinale.postep.postapo.e1);
  expect(errors).toEqual([]);
  await panel.context.close();
});

test("Ostatnia czysta skarpetka, Farma: skrzynki w otwartym Lesie, mydło z Pralni i postęp po powrocie (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await zlecenie(project, { wskazowki: ["groszek"] });
  await doFarmy(page, project);
  await farma(page, () => window.SowiaFarma.forestMorning());
  // Skrzynek z Lasu nie ma przed pierwszą nocą.
  await doLasu(page);
  expect(await farma(page, () => window.SowiaFarma.scene().kind)).toBe("las");
  await stuknij(page, [4, 23], [4, 22]);
  expect(await zrobione(project)).toEqual(["groszek"]);
  await naFarme(page);
  for (let noc = 0; noc < 2; noc += 1) await przespij(page);
  await doLasu(page);
  await stuknij(page, [4, 23], [4, 22]);
  await mamyTo(page, "Jeden kalosz");
  await stuknij(page, [9, 19], [8, 19]);
  await expect.poll(() => zrobione(project), BAZA).toEqual(["groszek", "kalosz", "mapa"]);
  await naFarme(page);
  // Jedno pranie, a potem strona otwarta od nowa: ubranie wisi, mydło się zgadza.
  await naUlice(page);
  let okno = await doWanny(page);
  await expect(okno.locator("[data-wanna-mydlo]")).toHaveAttribute("data-wanna-mydlo", "3");
  await wypierzPrzyciskiem(okno);
  await expect
    .poll(async () => (await profil(project)).eventy.postep.postapo.e1.liczniki?.pranie?.zrobione, BAZA)
    .toBe(1);
  await page.evaluate(() => window.SowieCloud.flush());
  await doFarmy(page, project);
  await naUlice(page);
  okno = await doWanny(page);
  await expect(okno.locator("[data-wanna-mydlo]")).toHaveAttribute("data-wanna-mydlo", "2");
  await expect(okno.locator(".is-czyste")).toHaveCount(1);
  // Zamknięcie w połowie szorowania nie zabiera mydła.
  await okno.getByRole("button", { name: "Szoruj" }).tap();
  await page.keyboard.press("Escape");
  okno = await doWanny(page);
  await expect(okno.locator("[data-wanna-mydlo]")).toHaveAttribute("data-wanna-mydlo", "2");
  expect(errors).toEqual([]);
});

test("Sowa z Pustkowia: wyprawa ze strzelbą na skarpetki i Wirowaniem MAX; bez nagrody karty nie ma (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  // Nagroda zdobyta kiedyś, żaden event nie trwa.
  await seedDoc(project, "sowiegry/profil", { eventy: { nagrody: { "klasa:postapo": 1, "skorka:postapo": 1 } } });
  await doFarmy(page, project);
  await farma(page, () => {
    window.SowiaFarma.setDay(29);
    window.SowiaFarma.enterMine();
  });
  const przedsionek = page.locator(".farma-sheet");
  const karta = przedsionek.locator('[data-mine-class="postapo"]');
  await expect(przedsionek).toContainText("Nagroda z Sowiego Eventu · na zawsze");
  await karta.tap();
  await expect(karta).toHaveAttribute("aria-pressed", "true");
  await expect(przedsionek.locator('[data-mine-slot="bron"]')).toContainText("Strzelba na skarpetki");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await przedsionek.locator("[data-mine-go]").tap();
  await expect(przedsionek).toHaveCount(0);
  await farma(page, () => window.SowiaFarma.hold(true));
  const walka = await farma(page, () => {
    const F = window.SowiaFarma;
    // Poziom z przynajmniej jednym przeciwnikiem.
    for (let poziom = 0; poziom < 6 && !F.mineFight().foes.some((foe) => !foe.gone); poziom += 1) F.mineDescend();
    let najwiecej = 0;
    for (let krok = 0; krok < 400; krok += 1) {
      const cel = F.mineFight().foes.find((foe) => !foe.gone);
      if (!cel) break;
      F.mineSetHp(5);
      F.mineEngage(cel.index);
      F.mineStep(0.1);
      najwiecej = Math.max(najwiecej, F.mineFight().stars);
    }
    return { najwiecej, zostalo: F.mineFight().foes.filter((foe) => !foe.gone).length, klasa: F.mine().run.cls };
  });
  expect(walka).toMatchObject({ zostalo: 0, klasa: "postapo" });
  expect(walka.najwiecej).toBeGreaterThanOrEqual(3);
  await expect(page.locator("[data-ability]")).toBeVisible();
  await page.locator("[data-ability]").click();
  expect((await farma(page, () => window.SowiaFarma.mineFight())).abilityCd).toBeGreaterThan(10);
  await farma(page, () => window.SowiaFarma.mineSurface());
  await expect(page.locator(".farma-sheet").getByRole("heading", { name: "Wynik wyprawy" })).toBeVisible();
  // Klasa-nagroda nie zużywa wypraw i nie trafia do zapisu Farmy.
  expect((await farma(page, () => window.SowiaFarma.mine())).premium).toEqual({});
  expect(errors).toEqual([]);

  // Gracz bez nagrody nie widzi ani karty, ani podpowiedzi.
  const { context, page: bez } = await otworzBezNagrody(page, testInfo);
  await expect(bez.locator('[data-mine-class="wojowniczka"]')).toBeVisible();
  await expect(bez.locator('[data-mine-class="postapo"]')).toHaveCount(0);
  await context.close();
});

async function otworzBezNagrody(page, testInfo) {
  const { context } = await newDevice(page.context().browser(), testInfo.project.use);
  const bez = await context.newPage();
  await doFarmy(bez, `${uniqueProject(testInfo)}-bez`);
  await farma(bez, () => {
    window.SowiaFarma.setDay(29);
    window.SowiaFarma.enterMine();
  });
  return { context, page: bez };
}

test("Ostatnia czysta skarpetka, skarpetki: wyjście w trakcie zaczyna finał od nowa, zadania zostają; da się klawiaturą (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await zlecenie(project, { wskazowki: ZADANIA });
  await doDziupli(page, project);
  await page.locator(".se-karta").tap();
  await page.getByRole("button", { name: "Paruj skarpetki" }).tap();
  await skarpetka(page, "paski", 0).tap();
  await skarpetka(page, "paski", 1).tap();
  await expect(page.locator("[data-skarpetki]")).toHaveAttribute("data-skarpetki", "1");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-skarpetki]")).toHaveCount(0);
  await page.locator(".se-karta").tap();
  await page.getByRole("button", { name: "Paruj skarpetki" }).tap();
  await expect(page.locator("[data-skarpetki]")).toHaveAttribute("data-skarpetki", "0");
  // Skórzana „skarpetka” nie ma pary; drugie stuknięcie ją odkłada.
  await skarpetka(page, "rekaw").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-skarpetki-zdanie]")).toContainText("Skórzana");
  await page.keyboard.press("Enter");
  await expect(skarpetka(page, "rekaw")).toHaveAttribute("aria-pressed", "false");
  for (const wzor of PARY)
    for (const numer of [0, 1]) {
      await skarpetka(page, wzor, numer).focus();
      await page.keyboard.press("Enter");
    }
  await page.getByRole("button", { name: "To nie skarpetka!" }).press("Enter");
  await expect(page.locator(".se-kwestia")).toContainText("To rękaw mojej kurtki!");
  await expect
    .poll(async () => Object.keys((await profil(project)).eventy.nagrody || {}).sort(), BAZA)
    .toEqual(["klasa:postapo", "skorka:postapo"]);
  expect(await zrobione(project)).toEqual(ZADANIA);
  expect(errors).toEqual([]);
});
