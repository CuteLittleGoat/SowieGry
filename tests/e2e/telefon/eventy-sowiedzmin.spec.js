// Event „Sowiedźmin i Potwór z Grządek” (Analiza 21) na telefonie, emulator Firestore: od włączenia w panelu admina, przez
// portal na Sowiej Farmie, zgubiony ekwipunek, trzy eliksiry w Sowich Fiolkach, ślady i Księgę Potworów, nocną zasadzkę
// i wyrok w Dziupli, po strój i stracha na wróble „Leszy”; powtórka i wyłączenie eventu.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

// Zapis czeka na świeże dane z serwera do 8 s (FRESH_WAIT_MS w shared/sowie-cloud.js), więc sprawdzanie bazy też czeka.
const BAZA = { timeout: 15_000 };
const EKWIPUNEK = ["stalowy", "ksiega", "srebrny", "konik"];
const ELIKSIRY = ["wzrok", "krok", "czujka"];
const SLADY = ["raciczka", "lisc", "swiadek", "serwetka", "trop", "sloik"];
const CZESC_1 = [...EKWIPUNEK, ...ELIKSIRY];
const WSZYSTKO = [...CZESC_1, ...SLADY, "zasadzka"];
// Który potwór odpada po którym śladzie.
const POTWOR = {
  raciczka: "utopiec",
  lisc: "kikimora",
  swiadek: "poludnica",
  serwetka: "bies",
  trop: "leszy",
  sloik: "strzyga",
};
const TROP = [
  [5, 12],
  [5, 10],
  [5, 8],
  [5, 6],
  [5, 4],
];

const profil = (project) => readDoc(project, "sowiegry/profil");
const zrobione = async (project, edycja = "e1") =>
  Object.keys((await profil(project))?.eventy?.postep?.sowiedzmin?.[edycja]?.wskazowki || {}).sort();
const posortowane = (...listy) => listy.flat().sort();

async function otworzPanel(browser, project, options) {
  const { context } = await newDevice(browser, options, { unlocked: false });
  const page = await context.newPage();
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await waitForCloud(page);
  await expect(page.locator("[data-admin-create]")).toBeVisible();
  await page.locator("[data-events-box] summary").tap();
  const wiersz = page.locator('[data-event-wiersz="sowiedzmin"]');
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
    eventy: { aktywny: "sowiedzmin", edycje: { sowiedzmin: 1 }, od: { sowiedzmin: od } },
  });
  const wpisy = (lista) => Object.fromEntries(lista.map((id) => [id, od]));
  await seedDoc(project, "sowiegry/profil", {
    eventy: {
      postep: { sowiedzmin: { e1: { start: od, wskazowki: wpisy(wskazowki), liczniki: {} } } },
      nagrody: wpisy(["gra:fiolki", ...nagrody]),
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
async function doFiolek(page, project) {
  await page.goto(cloudUrl("/SowieFiolki/", project), { waitUntil: "load" });
  await gotoweFiolki(page);
}
async function gotoweFiolki(page) {
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowieFiolki?.ready?.() && window.SowieFiolki.atlasReady(), null, {
    timeout: 20_000,
  });
}

const farma = (page, fn, arg) => page.evaluate(fn, arg);
const portal = (page) => farma(page, () => window.SowiaFarma.portal());
// Rysunki eventu wczytują się osobno, po otwarciu Farmy.
const gotowyPortal = (page) => expect.poll(async () => (await portal(page)).gotowy, BAZA).toBe(true);

// Prawdziwe stuknięcie kafelka palcem; Sówka stoi obok, więc kafelek jest na ekranie.
async function stuknij(page, [x, y], [ox, oy] = [x, y - 1]) {
  await farma(page, ([sx, sy]) => window.SowiaFarma.focus(sx, sy), [ox, oy]);
  const swiat = await page.locator("[data-world]").boundingBox();
  const punkt = await farma(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  await page.mouse.click(swiat.x + punkt.x, swiat.y + punkt.y);
  await farma(page, () => window.SowiaFarma.settle());
}
async function doPortalu(page) {
  await stuknij(page, [5, 22], [6, 20]);
  const okno = page.locator("[data-portal]");
  await expect(okno).toBeVisible();
  return okno;
}

const mamyTo = (page, tekst) =>
  expect(page.locator(".sowie-toast-chip", { hasText: tekst })).toBeVisible({ timeout: 15_000 });
const wejdz = (page, scena) =>
  farma(
    page,
    (cel) => {
      window.SowiaFarma.enter(cel);
      window.SowiaFarma.settle();
    },
    scena,
  );
const naFarme = (page) =>
  farma(page, () => {
    window.SowiaFarma.leave();
    window.SowiaFarma.settle();
  });
const przespij = (page) =>
  farma(page, async () => {
    await window.SowiaFarma.sleep();
    window.SowiaFarma.closeSheet();
    window.SowiaFarma.settle();
  });
const akcja = (page, nazwa) => page.locator(`[data-event-akcja="${nazwa}"]`);

// Ślad na mapie: Księga otwiera się sama, a właściwy potwór zostaje skreślony.
async function zbadaj(page, slad, kafelek, obok) {
  await stuknij(page, kafelek, obok);
  await expect(page.locator(`[data-event-slad="${slad}"]`)).toBeVisible();
  await page.locator(`button[data-potwor="${POTWOR[slad]}"]`).tap();
  await expect(page.locator('[data-portal="skreslony"]')).toContainText("skreślony");
  await akcja(page, "zapisane").tap();
}
async function przejdzTrop(page) {
  for (const [numer, kafelek] of TROP.slice(0, -1).entries()) {
    await stuknij(page, kafelek);
    expect((await portal(page)).krok).toBe(numer + 1);
  }
  await zbadaj(page, "trop", TROP.at(-1), [5, 5]);
}

// Ułożenie planszy na ekranie podpowiedziami gry.
const uloz = (page, ile = 60) =>
  page.evaluate((ruchy) => {
    const gra = window.SowieFiolki;
    for (let ruch = 0; ruch < ruchy && !gra.board().done; ruch += 1) {
      const [z, do_] = gra.nextMove().move;
      gra.tap(z);
      gra.tap(do_);
      gra.settle();
    }
    return gra.board().moves.length;
  }, ile);

test("Sowiedźmin i Potwór z Grządek: od panelu admina, przez portal, ekwipunek, eliksiry, ślady i zasadzkę, do wyroku, stroju i Leszego; powtórka i wyłączenie (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seedDoc(project, "sowiegry/profil", { eventy: { nagrody: { "gra:fiolki": 1 } } });
  const panel = await otworzPanel(browser, project, testInfo.project.use);
  await panel.akcja("wlacz", "Tak, włącz");
  await expect(panel.page.locator("[data-admin-message]")).toHaveText(
    "Włączono „Sowiedźmin i Potwór z Grządek” (edycja 1).",
  );
  await expect(panel.wiersz.locator("[data-event-opis]")).toContainText("Gracz jeszcze nie przyjął zlecenia.");

  // Dziupla: portal za oknem. Gracz idzie na Farmę bez przyjmowania zlecenia.
  await doDziupli(page, project);
  await expect(page.locator(".se-karta")).toContainText("Sowiedźmin");
  await expect(page.locator(".se-okno")).toBeVisible();

  // Pierwszego dnia portalu jeszcze nie ma, drugiego wisi pod domem i woła.
  await doFarmy(page, project);
  await gotowyPortal(page);
  expect((await portal(page)).widac).toBe(false);
  await przespij(page);
  expect(await portal(page)).toMatchObject({ widac: true, wykrzyknik: true, amulet: false });
  await mamyTo(page, "Na farmie otworzył się portal");
  let okno = await doPortalu(page);
  await expect(okno).toContainText("Nie cierpię portali");
  for (let kwestia = 0; kwestia < 3; kwestia += 1) await akcja(page, "dalej").tap();
  await akcja(page, "przyjmij").tap();
  await expect(okno).toHaveAttribute("data-portal", "ekwipunek");
  await expect(okno.locator(".se-dowod")).toHaveCount(7);
  await expect(okno.locator('[data-wskazowka="wzrok"]')).toContainText("Najpierw przepis");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await akcja(page, "szukaj").tap();
  await expect(okno).toHaveCount(0);

  // Ekwipunek: miecz i Księga od razu, reszta po nocach; konik stoi na dachu Kuźni.
  await stuknij(page, [7, 22], [7, 20]);
  await mamyTo(page, "Miecz stalowy");
  await wejdz(page, "miasto");
  await stuknij(page, [7, 7]);
  await naFarme(page);
  await expect.poll(() => zrobione(project), BAZA).toEqual(["ksiega", "stalowy"]);
  await przespij(page);
  await przespij(page);
  await wejdz(page, "miasto");
  await stuknij(page, [30, 1], [30, 5]);
  await naFarme(page);
  await wejdz(page, "las");
  await stuknij(page, [4, 23], [4, 22]);
  await naFarme(page);
  await expect.poll(() => zrobione(project), BAZA).toEqual(posortowane(EKWIPUNEK));

  // Eliksiry: z okna portalu do Sowich Fiolek, trzy plansze z karty zlecenia.
  okno = await doPortalu(page);
  await expect(okno.locator(".se-dowod")).toHaveCount(3);
  await akcja(page, "fiolki").tap();
  await page.waitForURL(/SowieFiolki/);
  await gotoweFiolki(page);
  const karta = page.locator("[data-zlecenie]");
  await expect(karta).toContainText("Zlecenie Sowiedźmina");
  for (const eliksir of ELIKSIRY) {
    await karta.locator(`[data-eliksir="${eliksir}"]`).tap();
    await uloz(page);
    await expect(page.locator(".fiolki-wynik")).toBeVisible();
    if (eliksir === "czujka") await expect(page.locator(".fiolki-wynik")).toContainText("Sowiedźmin czeka na farmie");
    await page.locator('[data-wynik="pracownia"]').tap();
  }
  await expect.poll(() => zrobione(project), BAZA).toEqual(posortowane(CZESC_1));
  expect(await page.evaluate(() => window.SowieFiolki.progress().ulozone.razem)).toBe(0);
  await page.evaluate(() => window.SowieCloud.flush());

  // Śledztwo: rozmowa o oblizanych grządkach, a rano pierwsze ślady.
  await doFarmy(page, project);
  await gotowyPortal(page);
  okno = await doPortalu(page);
  await expect(okno).toContainText("Są oblizane");
  for (let kwestia = 0; kwestia < 3; kwestia += 1) await akcja(page, "dalej").tap();
  await expect(okno).toHaveAttribute("data-portal", "sledztwo");
  await expect(okno).toContainText("0 z 6");
  await akcja(page, "ksiega").tap();
  await expect(okno.locator("[data-potwor-strona]")).toHaveCount(6);
  await akcja(page, "wroc").tap();
  await akcja(page, "szukaj").tap();
  for (let noc = 0; noc < 3; noc += 1) await przespij(page);
  expect((await portal(page)).amulet).toBe(true);
  // Pomyłka: potwór protestuje i zostaje w Księdze.
  await stuknij(page, [3, 23], [3, 21]);
  await page.locator('button[data-potwor="kikimora"]').tap();
  await expect(page.locator("[data-event-odpowiedz]")).toContainText("Wszystkimi szczypcami!");
  await page.locator('button[data-potwor="utopiec"]').tap();
  await akcja(page, "zapisane").tap();
  await zbadaj(page, "lisc", [24, 11], [23, 11]);
  await zbadaj(page, "serwetka", [24, 5], [23, 5]);
  await przejdzTrop(page);
  await wejdz(page, "miasto");
  await zbadaj(page, "swiadek", [30, 7]);
  await naFarme(page);
  await stuknij(page, [6, 23], [7, 21]);
  await page.locator('button[data-potwor="strzyga"]').tap();
  await expect(page.locator('[data-potwor-strona="pusta"]')).toBeVisible();
  await akcja(page, "zapisane").tap();

  // Zasadzka: latarka po kolei znajduje jeża, dzika, Leszego i kozę.
  okno = page.locator("[data-portal]");
  await expect(okno).toHaveAttribute("data-portal", "czatujemy");
  await akcja(page, "czatujemy").tap();
  for (const kto of ["jeż", "Dzik", "Leszy", "Koza Kamerdyner"]) {
    await akcja(page, "poswiec").tap();
    await expect(okno.locator("[data-event-odpowiedz]")).toContainText(kto);
  }
  await expect(okno.locator("[data-postac]")).toHaveCount(4);
  await expect.poll(() => zrobione(project), BAZA).toEqual(posortowane(WSZYSTKO));
  await akcja(page, "dziupla").tap();

  // Wyrok w Dziupli i nagrody.
  await expect(page.locator(".se-karta")).toBeVisible();
  await waitForCloud(page);
  await page.locator(".se-karta").tap();
  await page.locator('[data-wyrok="wieza"]').tap();
  await expect(page.locator("[data-event-odpowiedz]")).toContainText("firanka");
  await page.locator('[data-wyrok="grzadka"]').tap();
  await expect(page.locator(".se-kwestia")).toContainText("nie ma kolorów");
  for (let kwestia = 0; kwestia < 6; kwestia += 1) await page.getByRole("button", { name: "Dalej" }).tap();
  await akcja(page, "koniec").tap();
  await expect(page.locator(".se-nagroda")).toContainText("stracha na wróble „Leszy”");
  await akcja(page, "zaloz").tap();
  await expect
    .poll(async () => {
      const dane = await profil(project);
      return [Object.keys(dane?.eventy?.nagrody || {}).sort(), dane?.shop?.wyglad?.skorka];
    }, BAZA)
    .toEqual([["gra:fiolki", "skorka:sowiedzmin", "strach:leszy"], "skorka:sowiedzmin"]);
  const poFinale = (await profil(project)).eventy;

  // „Odwiedź Leszego na Farmie”: list, a w paczce strach na wróble. Portalu już nie ma.
  await akcja(page, "wyprawa").tap();
  await page.waitForURL(/SowiaFarma/);
  await gotowaFarma(page);
  await expect(page.locator('[data-reward-letter="strach:5"]')).toBeVisible();
  await page.getByRole("button", { name: "Witaj, Leszy!" }).tap();
  expect((await farma(page, () => window.SowiaFarma.state())).bag["strach:5"]).toBe(1);
  expect((await portal(page)).widac).toBe(false);
  await page.evaluate(() => window.SowieCloud.flush());

  // „Powtórz od nowa”: zadania od zera, nagrody zostają. „Wyłącz”: portalu nie ma, Leszy zostaje.
  await panel.akcja("powtorz", "Tak, powtórz");
  await expect(panel.page.locator("[data-admin-message]")).toContainText("edycja 2");
  await expect.poll(async () => (await portal(page)).widac, BAZA).toBe(true);
  await panel.akcja("wylacz", "Tak, wyłącz");
  await expect.poll(async () => (await portal(page)).widac, BAZA).toBe(false);
  expect((await farma(page, () => window.SowiaFarma.state())).bag["strach:5"]).toBe(1);
  const koniec = await profil(project);
  expect(koniec.eventy.nagrody).toEqual(poFinale.nagrody);
  expect(koniec.eventy.postep.sowiedzmin.e1).toEqual(poFinale.postep.sowiedzmin.e1);
  expect(errors).toEqual([]);
  await panel.context.close();
});

test("Sowiedźmin, Farma: pierwsza scena z portalem, amulet i postęp po powrocie (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  // Zlecenie nieprzyjęte: scena rusza sama, gdy portal jest w kadrze.
  await seedDoc(project, "sowiegry/meta", {
    eventy: { aktywny: "sowiedzmin", edycje: { sowiedzmin: 1 }, od: { sowiedzmin: Date.now() } },
  });
  await doFarmy(page, project);
  await gotowyPortal(page);
  await farma(page, () => {
    window.SowiaFarma.setDay(3);
    window.SowiaFarma.closeSheet();
    window.SowiaFarma.focus(6, 20);
  });
  await expect.poll(async () => (await portal(page)).scena, BAZA).toBeGreaterThan(0);
  await mamyTo(page, "Sowiedźmin wypadł z portalu");
  expect((await portal(page)).scena).toBeNull();
  await doPortalu(page);
  await page.keyboard.press("Escape");

  // Część pierwsza zrobiona: po nocy amulet prowadzi do śladu.
  await zlecenie(project, { wskazowki: CZESC_1 });
  await doFarmy(page, project);
  await gotowyPortal(page);
  const amulet = page.locator(".farma-amulet");
  await expect(amulet).toBeVisible();
  await amulet.tap();
  await mamyTo(page, "Potwór wróci w nocy");
  await przespij(page);
  await farma(page, () => window.SowiaFarma.focus(14, 12));
  await expect(amulet).not.toHaveAttribute("data-amulet", "0");
  await amulet.tap();
  expect((await portal(page)).swiatlo).toBeGreaterThan(0);
  await mamyTo(page, "Ślad świeci");
  await farma(page, () => window.SowiaFarma.focus(23, 11));
  await expect(amulet).toHaveAttribute("data-amulet", "3");
  // Zamknięta Księga niczego nie zalicza: ślad czeka dalej, także po otwarciu strony od nowa.
  await stuknij(page, [24, 11], [23, 11]);
  await expect(page.locator('[data-event-slad="lisc"]')).toBeVisible();
  await page.keyboard.press("Escape");
  await zbadaj(page, "lisc", [24, 11], [23, 11]);
  await expect.poll(() => zrobione(project), BAZA).toEqual(posortowane(CZESC_1, "lisc"));
  await page.evaluate(() => window.SowieCloud.flush());
  await doFarmy(page, project);
  await gotowyPortal(page);
  const okno = await doPortalu(page);
  await expect(okno).toHaveAttribute("data-portal", "sledztwo");
  await expect(okno).toContainText("1 z 6");
  await expect(okno).toContainText("Teraz coś leży: na farmie");
  expect(errors).toEqual([]);
});

test("Sowiedźmin, Sowie Fiolki: eliksir przerwany w połowie czeka, a zwykła plansza zostaje nietknięta (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await zlecenie(project, { wskazowki: ["stalowy", "ksiega"] });
  await doFiolek(page, project);
  // Zwykła plansza z jednym ruchem.
  await page.evaluate(() => window.SowieFiolki.start("kropelka"));
  await uloz(page, 1);
  await page.locator("[data-do-pracowni]").tap();
  const zwykla = (await page.evaluate(() => window.SowieFiolki.progress())).plansza;
  const karta = page.locator("[data-zlecenie]");
  await expect(karta.locator("[data-eliksir]")).toHaveCount(1);
  await expect(karta).toContainText("Najpierw przepis");
  await karta.locator('[data-eliksir="wzrok"]').tap();
  expect(await uloz(page, 2)).toBe(2);
  await page.locator("[data-do-pracowni]").tap();
  await expect(karta.locator('[data-eliksir="wzrok"]')).toContainText("Wróć do mieszania");
  await page.evaluate(() => window.SowieCloud.flush());
  await doFiolek(page, project);
  await karta.locator('[data-eliksir="wzrok"]').tap();
  expect((await page.evaluate(() => window.SowieFiolki.board())).moves).toHaveLength(2);
  await uloz(page);
  await page.locator('[data-wynik="pracownia"]').tap();
  await expect(karta).toContainText("Gotowy i zakorkowany.");
  await expect.poll(() => zrobione(project), BAZA).toEqual(["ksiega", "stalowy", "wzrok"]);
  const postep = await page.evaluate(() => window.SowieFiolki.progress());
  expect(postep.plansza).toEqual(zwykla);
  expect(postep.ulozone.razem).toBe(0);
  expect(postep.zlecenie).toBeNull();
  expect(errors).toEqual([]);
});

test("strach „Leszy”: jeden list i jeden strach, na polu przegania gołębie, nie da się go wyrzucić; bez nagrody go nie ma (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  // Nagroda zdobyta kiedyś, żaden event nie trwa.
  await seedDoc(project, "sowiegry/profil", { eventy: { nagrody: { "strach:leszy": 1, "skorka:sowiedzmin": 1 } } });
  await doFarmy(page, project);
  const list = page.locator('[data-reward-letter="strach:5"]');
  await expect(list).toContainText("Leszy");
  await page.getByRole("button", { name: "Witaj, Leszy!" }).tap();
  // Postawiony na grządce, a po otwarciu strony od nowa drugi już nie przychodzi.
  await farma(page, () => {
    window.SowiaFarma.setTile("pole", 5, { t: "grzadka", obj: "strach:5" });
    const { bag } = window.SowiaFarma.state();
    window.SowiaFarma.give("strach:5", -bag["strach:5"]);
    window.SowiaFarma.saveNow();
  });
  await page.evaluate(() => window.SowieCloud.flush());
  await doFarmy(page, project);
  await page.waitForTimeout(800);
  await expect(list).toHaveCount(0);
  const stan = await farma(page, () => window.SowiaFarma.state());
  expect(stan.bag["strach:5"] || 0).toBe(0);
  expect(stan.areas.pole.tiles[5].obj).toBe("strach:5");
  expect(errors).toEqual([]);

  const { context } = await newDevice(page.context().browser(), testInfo.project.use);
  const bez = await context.newPage();
  await doFarmy(bez, `${project}-bez`);
  expect((await farma(bez, () => window.SowiaFarma.state())).bag["strach:5"] || 0).toBe(0);
  await context.close();
});
