// Event „Noc Żywych Warzyw” na telefonie, emulator Firestore: od włączenia w panelu admina, przez namiot „Anty-Bul” na
// Sowiej Farmie, noce z poduszkami, badania i lek w Sowich Fiolkach, po umowę w Dziupli, strój i Kozę Kamerdyner w domu
// na Farmie; do tego przegrana noc, pole na poziomym telefonie, sama pomoc lokatora, powtórka i wyłączenie eventu.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

// Zapis czeka na świeże dane z serwera do 8 s (FRESH_WAIT_MS w shared/sowie-cloud.js), więc sprawdzanie bazy też czeka.
const BAZA = { timeout: 15_000 };
const ZADANIA = ["noc-1", "mikroskop", "noc-2", "slina", "lek", "noc-3", "ziewniecie", "leczenie"];
const NAMIOT = [4, 22];
const KOZA_W_DOMU = [6, 6];

const profil = (project) => readDoc(project, "sowiegry/profil");
const zrobione = async (project, edycja = "e1") =>
  Object.keys((await profil(project))?.eventy?.postep?.zombie?.[edycja]?.wskazowki || {}).sort();
const pierwsze = (ile) => ZADANIA.slice(0, ile).sort();

async function otworzPanel(browser, project, options) {
  const { context } = await newDevice(browser, options, { unlocked: false });
  const page = await context.newPage();
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await waitForCloud(page);
  await expect(page.locator("[data-admin-create]")).toBeVisible();
  await page.locator("[data-events-box] summary").tap();
  const wiersz = page.locator('[data-event-wiersz="zombie"]');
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

// Dyżur przyjęty przed chwilą (edycja 1), pierwsze `ile` zadań zrobione i — opcjonalnie — nagrody.
async function dyzur(project, ile, nagrody = []) {
  const od = Date.now() - 60_000;
  await seedDoc(project, "sowiegry/meta", {
    eventy: { aktywny: "zombie", edycje: { zombie: 1 }, od: { zombie: od } },
  });
  const wpisy = (lista) => Object.fromEntries(lista.map((id) => [id, od]));
  await seedDoc(project, "sowiegry/profil", {
    eventy: {
      postep: { zombie: { e1: { start: od, wskazowki: wpisy(ZADANIA.slice(0, ile)), liczniki: {} } } },
      nagrody: wpisy(["gra:fiolki", ...nagrody]),
    },
  });
}

async function gotowaFarma(page) {
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}
async function doFarmy(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/?ziarno=f-e2e01&poranek=0", project), { waitUntil: "load" });
  await gotowaFarma(page);
}
const farma = (page, fn, arg) => page.evaluate(fn, arg);
const namiot = (page) => farma(page, () => window.SowiaFarma.portal());
// Rysunki eventu wczytują się osobno, po otwarciu Farmy.
const gotowyNamiot = (page) => expect.poll(async () => (await namiot(page)).gotowy, BAZA).toBe(true);

// Prawdziwe stuknięcie kafelka palcem; Sówka stoi obok, więc kafelek jest na ekranie.
async function stuknij(page, [x, y], [ox, oy]) {
  await farma(page, ([sx, sy]) => window.SowiaFarma.focus(sx, sy), [ox, oy]);
  const swiat = await page.locator("[data-world]").boundingBox();
  const punkt = await farma(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  await page.mouse.click(swiat.x + punkt.x, swiat.y + punkt.y);
  await farma(page, () => window.SowiaFarma.settle());
}
async function doNamiotu(page) {
  await stuknij(page, NAMIOT, [6, 20]);
  const okno = page.locator("[data-portal]");
  await expect(okno).toBeVisible();
  return okno;
}
const przespij = (page) =>
  farma(page, async () => {
    await window.SowiaFarma.sleep();
    window.SowiaFarma.closeSheet();
    window.SowiaFarma.settle();
  });
const doDomu = (page) =>
  farma(page, () => {
    window.SowiaFarma.closeSheet();
    window.SowiaFarma.enter("dom");
    window.SowiaFarma.settle();
  });
const mamyTo = (page, tekst) =>
  expect(page.locator(".sowie-toast-chip", { hasText: tekst })).toBeVisible({ timeout: 15_000 });
const akcja = (page, nazwa) => page.locator(`[data-event-akcja="${nazwa}"]`);

// Rozmowa do końca: „Dalej”, dopóki jest, a potem przycisk `nazwa`.
async function porozmawiaj(page, nazwa) {
  const cel = akcja(page, nazwa);
  for (let kwestia = 0; kwestia < 6; kwestia += 1) {
    await expect(cel.or(akcja(page, "dalej"))).toBeVisible();
    if (await cel.count()) break;
    await akcja(page, "dalej").tap();
  }
  await cel.tap();
}

// Zaspany zombiak najniżej na polu (środek na ekranie), o ile już wyszedł z mroku.
const najblizszy = (page) =>
  page.evaluate(() => {
    const gora = document.querySelector(".se-pole").getBoundingClientRect().y;
    return [...document.querySelectorAll('.se-zombiak[data-stan="zombie"]')]
      .map((node) => node.getBoundingClientRect())
      .map((box) => ({ x: box.x + box.width / 2, y: box.y + box.height * 0.55 }))
      .filter(({ y }) => y > gora + 20)
      .sort((a, b) => b.y - a.y)[0];
  });

// Cała noc prawdziwymi stuknięciami palca: poduszka w najbliższego zombiaka, a Niekciej ziewa, gdy tylko odpocznie.
async function obronPole(page, id) {
  await expect(page.locator(`[data-obrona="${id}"]`)).toBeVisible();
  const koniec = akcja(page, "dalej");
  await expect(async () => {
    const niekciej = page.locator(".se-niekciej.is-gotowy");
    if (await niekciej.count()) await niekciej.tap({ force: true, timeout: 1000 }).catch(() => {});
    const cel = await najblizszy(page);
    if (cel) await page.touchscreen.tap(cel.x, cel.y);
    expect(await koniec.count()).toBe(1);
  }).toPass({ intervals: [250], timeout: 90_000 });
  await koniec.tap();
}

async function zbadajKrople(page) {
  const odpowiedz = page.locator("[data-odpowiedz]");
  for (let kropla = 1; kropla <= 3; kropla += 1) {
    await expect(page.locator("[data-kropla]")).toHaveText(`Kropla ${kropla} z 3`);
    if (kropla === 1) {
      // W kropli jest losowy zestaw, więc stukamy w pierwszego lepszego sąsiada: mówi, kim jest.
      const pytanie = await odpowiedz.textContent();
      const sasiad = page.locator('[data-zarazek]:not([data-zarazek="muszka"])').first();
      await sasiad.tap();
      await expect(sasiad).toHaveClass(/is-niewinny/);
      await expect(odpowiedz).not.toHaveText(pytanie);
    }
    if (kropla === 3) await akcja(page, "pomoz").tap();
    await page.locator('[data-zarazek="muszka"]').tap({ force: true });
  }
  await akcja(page, "gotowe").tap();
}

async function napelnijSloik(page) {
  await page.locator('[data-proba="szczotka"]').tap();
  await expect(page.locator("[data-odpowiedz]")).toContainText("Nie polecam");
  for (const rzecz of ["salata", "znaczek", "kalafior"]) {
    await page.locator(`[data-proba="${rzecz}"]`).tap();
    if (rzecz !== "kalafior") await akcja(page, "nastepna").tap();
  }
  await expect(page.locator('[data-sloik="3"]')).toBeVisible();
  await akcja(page, "gotowe").tap();
}

// Słoik zamyka się w chwili, gdy kreska jest w złotym polu (sprawdza to strona w każdej klatce).
async function zlapZiewniecia(page) {
  await akcja(page, "pomoz").tap();
  await page.evaluate(
    () =>
      new Promise((gotowe) => {
        const klatka = () => {
          const kreska = document.querySelector(".se-ziew-kreska");
          const zlote = document.querySelector(".se-ziew-pole");
          const lap = document.querySelector('[data-event-akcja="lap"]');
          if (!lap || !kreska || !zlote) {
            gotowe();
            return;
          }
          const x = parseFloat(kreska.style.left) || 0;
          const od = parseFloat(zlote.style.left);
          if (x > od + 4 && x < od + parseFloat(zlote.style.width) - 4) lap.click();
          requestAnimationFrame(klatka);
        };
        klatka();
      }),
  );
  await expect(page.locator('[data-sloik="3"]')).toBeVisible();
  await akcja(page, "gotowe").tap();
}

test("Noc Żywych Warzyw, część pierwsza: panel admina, namiot, dwie noce, mikroskop, bank śliny i lek w Fiolkach (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await seedDoc(project, "sowiegry/profil", { eventy: { nagrody: { "gra:fiolki": 1 } } });
  const panel = await otworzPanel(browser, project, testInfo.project.use);
  await panel.akcja("wlacz", "Tak, włącz");
  await expect(panel.page.locator("[data-admin-message]")).toHaveText("Włączono „Noc Żywych Warzyw” (edycja 1).");
  await expect(panel.wiersz.locator("[data-event-opis]")).toContainText("Gracz jeszcze nie przyjął dyżuru.");

  // Dziupla: karta gościa. Gracz idzie na Farmę bez przyjmowania dyżuru.
  await page.goto(cloudUrl("/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await expect(page.locator(".se-karta")).toContainText("Sowa Zombie");

  // Pierwszego dnia namiotu jeszcze nie ma, drugiego stoi przy drodze i woła.
  await doFarmy(page, project);
  await gotowyNamiot(page);
  expect((await namiot(page)).widac).toBe(false);
  await przespij(page);
  expect(await namiot(page)).toMatchObject({ widac: true, wykrzyknik: true, zdrowi: false, koza: false });
  await mamyTo(page, "Przy drodze stoi biały namiot");
  const okno = await doNamiotu(page);
  await expect(okno).toContainText("Muuus");
  await porozmawiaj(page, "przyjmij");
  await expect(okno).toContainText("Stukaj w zombiaka");
  await expect(okno).toContainText("0 z 8");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  // Pierwsza noc od razu, potem kropla rosy pod mikroskopem.
  await akcja(page, "obrona").tap();
  await obronPole(page, "noc-1");
  await porozmawiaj(page, "nastepne");
  await expect.poll(() => zrobione(project), BAZA).toEqual(pierwsze(1));
  await akcja(page, "badanie").tap();
  await zbadajKrople(page);
  await porozmawiaj(page, "nastepne");
  await expect.poll(() => zrobione(project), BAZA).toEqual(pierwsze(2));

  // Następna noc dopiero po przespaniu dnia. Koza Kamerdyner już stoi przy namiocie.
  await expect(okno).toHaveAttribute("data-portal", "dzien");
  await akcja(page, "spij").tap();
  await expect(okno).toHaveCount(0);
  expect(await namiot(page)).toMatchObject({ wykrzyknik: false, koza: true });
  await przespij(page);
  await mamyTo(page, "Zapadła noc. Na polu ktoś ziewa");
  expect((await namiot(page)).wykrzyknik).toBe(true);
  await doNamiotu(page);
  await porozmawiaj(page, "obrona");
  await obronPole(page, "noc-2");
  await porozmawiaj(page, "nastepne");
  await akcja(page, "badanie").tap();
  await napelnijSloik(page);
  await porozmawiaj(page, "nastepne");
  await expect.poll(() => zrobione(project), BAZA).toEqual(pierwsze(4));

  // Lek: z namiotu do Sowich Fiolek i plansza z karty z receptą.
  await akcja(page, "fiolki").tap();
  await page.waitForURL(/SowieFiolki/);
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowieFiolki?.ready?.() && window.SowieFiolki.atlasReady(), null, {
    timeout: 20_000,
  });
  const karta = page.locator("[data-zlecenie]");
  await expect(karta).toContainText("Recepta z „Anty-Bulu”");
  await karta.locator('[data-eliksir="lek"]').tap();
  await page.evaluate(() => {
    const gra = window.SowieFiolki;
    for (let ruch = 0; ruch < 60 && !gra.board().done; ruch += 1) {
      const [z, dokad] = gra.nextMove().move;
      gra.tap(z);
      gra.tap(dokad);
      gra.settle();
    }
  });
  await expect(page.locator(".fiolki-wynik")).toContainText("Zanieś go lekarzom do namiotu na Farmie");
  await page.locator('[data-wynik="pracownia"]').tap();
  await expect.poll(() => zrobione(project), BAZA).toEqual(pierwsze(5));
  await panel.context.close();
  // Panel otwarty jeszcze raz widzi postęp gracza.
  const potem = await otworzPanel(browser, project, testInfo.project.use);
  await expect(potem.wiersz.locator("[data-event-opis]")).toContainText("Gracz ma 5 z 8 zadań.");
  await potem.context.close();
  expect(errors).toEqual([]);
});

test("Noc Żywych Warzyw, część druga: Wielka Dynia, ziewnięcia, leczenie, umowa w Dziupli i lokator w domu; powtórka i wyłączenie (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(240_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await dyzur(project, 5);
  const panel = await otworzPanel(browser, project, testInfo.project.use);
  await doFarmy(page, project);
  await gotowyNamiot(page);

  // Rozmowa o tańczącej marchewce, a potem trzeba się przespać.
  const okno = await doNamiotu(page);
  await expect(okno).toContainText("nie może przestać tańczyć");
  await porozmawiaj(page, "nastepne");
  await expect(okno).toHaveAttribute("data-portal", "dzien");
  await akcja(page, "spij").tap();
  await przespij(page);
  await doNamiotu(page);
  await porozmawiaj(page, "obrona");
  await expect(page.locator(".se-niekciej")).toBeVisible();
  await obronPole(page, "noc-3");
  await porozmawiaj(page, "nastepne");
  await porozmawiaj(page, "badanie");
  await zlapZiewniecia(page);
  await porozmawiaj(page, "nastepne");
  await expect.poll(() => zrobione(project), BAZA).toEqual(pierwsze(7));

  // Ostatnia noc z konewką: na końcu kolejki stoi Sowa Zombie.
  await akcja(page, "spij").tap();
  await przespij(page);
  await doNamiotu(page);
  await porozmawiaj(page, "obrona");
  await obronPole(page, "leczenie");
  await porozmawiaj(page, "nastepne");
  await expect(okno).toHaveAttribute("data-portal", "komplet");
  await expect(okno).toContainText("8 z 8");
  await expect.poll(() => zrobione(project), BAZA).toEqual(pierwsze(8));
  expect(await namiot(page)).toMatchObject({ zdrowi: true, koza: true });
  await akcja(page, "dziupla").tap();

  // Umowa: podpis dopiero po wyborze w każdym punkcie.
  await expect(page.locator(".se-karta")).toBeVisible();
  await waitForCloud(page);
  await page.locator(".se-karta").tap();
  await expect(akcja(page, "podpisz")).toBeDisabled();
  await page.locator('[data-umowa-opcja="drzewko"]').tap();
  await page.locator('[data-umowa-opcja="salata"]').tap();
  await expect(akcja(page, "podpisz")).toBeDisabled();
  await page.locator('[data-umowa-opcja="wszystko"]').tap();
  await expect(page.locator("[data-event-odpowiedz]")).toContainText("Nawet kozia");
  await akcja(page, "podpisz").tap();
  await expect(page.locator("[data-event-odpowiedz]")).toContainText("Znaczek przyklejony");
  await expect(page.getByText("Od dziś liżę tylko znaczki")).toBeVisible();
  await porozmawiaj(page, "koniec");
  await expect(page.locator(".se-nagroda")).toContainText("zamieszkała w Twoim domu na Farmie");
  await akcja(page, "zaloz").tap();
  await expect
    .poll(async () => {
      const dane = await profil(project);
      return [Object.keys(dane?.eventy?.nagrody || {}).sort(), dane?.shop?.wyglad?.skorka];
    }, BAZA)
    .toEqual([["gra:fiolki", "lokator:kamerdyner", "skorka:zombie"], "skorka:zombie"]);
  const poFinale = (await profil(project)).eventy;

  // „Do domu na Farmie”: namiotu już nie ma, a Koza Kamerdyner stoi przy drzewku.
  await akcja(page, "wyprawa").tap();
  await page.waitForURL(/SowiaFarma/);
  await gotowaFarma(page);
  expect((await namiot(page)).widac).toBe(false);
  await doDomu(page);
  await stuknij(page, KOZA_W_DOMU, [6, 8]);
  await expect(page.locator(".farma-lodger")).toContainText("Zajęłam kącik przy drzewku");
  await page.evaluate(() => window.SowieCloud.flush());

  // „Powtórz od nowa”: zadania od zera, nagrody zostają. „Wyłącz”: namiotu nie ma, lokator zostaje.
  await panel.akcja("powtorz", "Tak, powtórz");
  await expect(panel.page.locator("[data-admin-message]")).toContainText("edycja 2");
  await expect.poll(async () => (await namiot(page)).widac, BAZA).toBe(true);
  await panel.akcja("wylacz", "Tak, wyłącz");
  await expect.poll(async () => (await namiot(page)).widac, BAZA).toBe(false);
  const koniec = await profil(project);
  expect(koniec.eventy.nagrody).toEqual(poFinale.nagrody);
  expect(koniec.eventy.postep.zombie.e1).toEqual(poFinale.postep.zombie.e1);
  expect(errors).toEqual([]);
  await panel.context.close();
});

test("Noc Żywych Warzyw, przegrana noc: wszystkie grządki chrapią, nic nie przepada, a druga próba jest lżejsza; pole mieści się na ekranie (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(150_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await dyzur(project, 0);
  await doFarmy(page, project);
  await gotowyNamiot(page);
  await doNamiotu(page);
  await akcja(page, "obrona").tap();
  // Całe pole i przycisk pomocy bez przewijania, także na poziomym telefonie.
  const pole = await page.locator(".se-pole").boundingBox();
  const pomoc = await akcja(page, "pomoz").boundingBox();
  const ekran = page.viewportSize();
  for (const box of [pole, pomoc]) {
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(ekran.width + 0.5);
    expect(box.y + box.height).toBeLessThanOrEqual(ekran.height + 0.5);
  }
  expect(pole.width).toBeGreaterThan(160);
  // Nikt nie rzuca: po chwili chrapie pięć grządek.
  await expect(akcja(page, "od-nowa")).toBeVisible({ timeout: 60_000 });
  await expect(page.locator("[data-obrona-zdanie]")).toContainText("Nic się nie stało");
  await expect(page.locator(".se-grzadka.is-zajeta")).toHaveCount(5);
  await akcja(page, "od-nowa").tap();
  await expect(page.locator(".se-grzadka.is-zajeta")).toHaveCount(0);
  // Pomoc dr Klekota i Spacja zamiast palca.
  await akcja(page, "pomoz").tap();
  await expect(page.locator("[data-obrona-zdanie]")).toContainText("Dr Klekot też rzuca");
  await expect(async () => {
    await page.keyboard.press("Space");
    expect(await akcja(page, "dalej").count()).toBe(1);
  }).toPass({ intervals: [400], timeout: 90_000 });
  await expect.poll(() => zrobione(project), BAZA).toEqual(pierwsze(1));
  expect(errors).toEqual([]);
});

test("lokator: Koza Kamerdyner w domu pomaga rano, wybór zostaje w zapisie; bez nagrody jej nie ma (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  // Bez nagrody: przy drzewku jest zwykła podłoga, a rano nic nowego.
  await doFarmy(page, project);
  await przespij(page);
  expect((await farma(page, () => window.SowiaFarma.state())).lokator).toEqual({ pomoc: "podlewanie", od: 0 });
  await doDomu(page);
  await stuknij(page, KOZA_W_DOMU, [6, 8]);
  await expect(page.locator(".farma-lodger")).toHaveCount(0);
  await page.evaluate(() => window.SowieCloud.flush());

  // Nagroda zdobyta kiedyś, żaden event nie trwa.
  await seedDoc(project, "sowiegry/profil", { eventy: { nagrody: { "lokator:kamerdyner": 1 } } });
  await doFarmy(page, project);
  await mamyTo(page, "Koza Kamerdyner");
  await doDomu(page);
  await stuknij(page, KOZA_W_DOMU, [6, 8]);
  const rozmowa = page.locator(".farma-lodger");
  await expect(rozmowa).toBeVisible();
  await expect(rozmowa.locator("[data-lodger-help]")).toHaveCount(3);
  await rozmowa.locator('[data-lodger-help="znaczki"]').tap();
  const { money, lokator, day } = await farma(page, () => window.SowiaFarma.state());
  expect(lokator).toEqual({ pomoc: "znaczki", od: day });
  await farma(page, async () => {
    window.SowiaFarma.closeSheet();
    await window.SowiaFarma.sleep();
  });
  await expect(page.locator(".farma-lodger-line")).toContainText("nakleiła znaczki na pocztę: 60");
  expect((await farma(page, () => window.SowiaFarma.state())).money).toBe(money + 60);
  await page.evaluate(() => window.SowieCloud.flush());
  await doFarmy(page, project);
  expect((await farma(page, () => window.SowiaFarma.state())).lokator.pomoc).toBe("znaczki");
  expect(errors).toEqual([]);
});
