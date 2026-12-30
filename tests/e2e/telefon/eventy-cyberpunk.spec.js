// Event „Bunt Tostera 3000” (Analiza 19) na telefonie, emulator Firestore: od włączenia w panelu admina, przez zjazd windą
// i walkę w Neonowie na Sowiej Farmie, po hasło tostera, strój, powtórkę i wyłączenie eventu.
const { test, expect, newDevice, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

// Zapis czeka na świeże dane z serwera do 8 s (FRESH_WAIT_MS w shared/sowie-cloud.js), więc sprawdzanie bazy też czeka.
const BAZA = { timeout: 15_000 };
const ZADANIA = ["ciasteczka", "drony", "odkurzacze", "reklamy", "toster"];

const profil = (project) => readDoc(project, "sowiegry/profil");
const zrobione = async (project, edycja = "e1") =>
  Object.keys((await profil(project))?.eventy?.postep?.cyberpunk?.[edycja]?.wskazowki || {}).sort();

async function otworzPanel(browser, project, options) {
  const { context } = await newDevice(browser, options, { unlocked: false });
  const page = await context.newPage();
  await page.goto(cloudUrl("/Admin/", project), { waitUntil: "load" });
  await page.getByLabel("Hasło admina").fill("KoziAdmin");
  await page.getByRole("button", { name: "Wejdź" }).tap();
  await waitForCloud(page);
  await expect(page.locator("[data-admin-create]")).toBeVisible();
  await page.locator("[data-events-box] summary").tap();
  const wiersz = page.locator('[data-event-wiersz="cyberpunk"]');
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

// Event przyjęty przed chwilą (edycja 1) i — opcjonalnie — zrobione zadania.
async function zlecenie(project, wskazowki = []) {
  const od = Date.now() - 60_000;
  await seedDoc(project, "sowiegry/meta", {
    eventy: { aktywny: "cyberpunk", edycje: { cyberpunk: 1 }, od: { cyberpunk: od } },
  });
  await seedDoc(project, "sowiegry/profil", {
    eventy: {
      postep: {
        cyberpunk: { e1: { start: od, wskazowki: Object.fromEntries(wskazowki.map((id) => [id, od])), liczniki: {} } },
      },
    },
  });
}

async function doDziupli(page, project, hash = "") {
  await page.goto(cloudUrl("/", project, hash), { waitUntil: "load" });
  await waitForCloud(page);
  await expect(page.locator(".se-karta")).toBeVisible();
}

async function doFarmy(page, project) {
  await page.goto(cloudUrl("/SowiaFarma/?ziarno=f-e2e01&poranek=0", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

const farma = (page, fn, arg) => page.evaluate(fn, arg);

// Stuknięcie windy na ulicy Sowiogrodu; zwraca jej okno.
async function doWindy(page) {
  await farma(page, () => {
    window.SowiaFarma.enter("miasto");
    window.SowiaFarma.settle();
    window.SowiaFarma.focus(4, 6);
  });
  const swiat = await page.locator("[data-world]").boundingBox();
  const kafelek = await farma(page, () => window.SowiaFarma.tileCenter(5, 7));
  await page.mouse.click(swiat.x + kafelek.x, swiat.y + kafelek.y);
  await farma(page, () => window.SowiaFarma.settle());
  const okno = page.locator('[data-event-zbiory="cyberpunk"]');
  await expect(okno).toBeVisible();
  return okno;
}

// Zjazd windą do Neonowa zwykłą klasą i zatrzymany zegar świata (kroki robi `mineStep`).
async function zjedz(page) {
  await page.locator("[data-event-zjazd]").tap();
  const przedsionek = page.locator(".farma-sheet");
  await expect(przedsionek.locator('[data-mine-place="neonowo"]')).toHaveAttribute("aria-pressed", "true");
  await przedsionek.locator('[data-mine-class="wojowniczka"]').tap();
  await expect(przedsionek.locator("[data-mine-go]")).toHaveText("Zjeżdżam do Neonowa! ↓");
  await przedsionek.locator("[data-mine-go]").tap();
  await expect(przedsionek).toHaveCount(0);
  await farma(page, () => window.SowiaFarma.hold(true));
}

// Przegania wszystkich zwykłych mieszkańców poziomu prawdziwą walką; zwraca, kto został.
const przegon = (page) =>
  farma(page, () => {
    const F = window.SowiaFarma;
    for (let krok = 0; krok < 60; krok += 1) {
      const cel = F.mineFight()?.foes.find((foe) => !foe.gone && foe.kind !== "boss");
      if (!cel) break;
      F.mineSetHp(6);
      F.focus(Math.max(1, Math.floor(cel.x) - 1), Math.floor(cel.y));
      F.mineEngage(cel.index);
      F.mineStep(1.5);
    }
    return F.mineFight().foes.filter((foe) => !foe.gone).length;
  });

// Powtarza hasło tostera: podgląda, które przyciski migają, i stuka je w tej samej kolejności.
async function sluchajHasla(page) {
  await page.evaluate(() => {
    window.miga = [];
    new MutationObserver((zmiany) => {
      for (const { target, oldValue } of zmiany)
        if (
          target.matches?.("[data-haslo-znak].is-swieci") &&
          !(oldValue || "").includes("is-swieci") &&
          target.closest(".se-haslo").dataset.haslo === "patrz"
        )
          window.miga.push(Number(target.dataset.hasloZnak));
    }).observe(document.body, {
      subtree: true,
      attributes: true,
      attributeOldValue: true,
      attributeFilter: ["class"],
    });
  });
}
const czekajNaRuch = (page, krok) =>
  expect(page.locator(`[data-haslo="powtorz"][data-haslo-krok="${krok}"]`)).toBeVisible({ timeout: 12_000 });
const migniecia = (page) => page.evaluate(() => window.miga.splice(0));
async function wpisz(page, znaki) {
  for (const znak of znaki) await page.locator(`[data-haslo-znak="${znak}"]`).tap();
}

test("Bunt Tostera 3000: od panelu admina, przez walkę w Neonowie i hasło, do stroju; powtórka i wyłączenie (emulator)", async ({
  page,
  browser,
}, testInfo) => {
  test.setTimeout(150_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const panel = await otworzPanel(browser, project, testInfo.project.use);
  await panel.akcja("wlacz", "Tak, włącz");
  await expect(panel.page.locator("[data-admin-message]")).toHaveText("Włączono „Bunt Tostera 3000” (edycja 1).");
  await expect(panel.wiersz.locator("[data-event-opis]")).toContainText("Gracz jeszcze nie przyjął zlecenia.");

  // Zlecenie w Dziupli.
  await doDziupli(page, project);
  await expect(page.locator(".se-karta")).toContainText("Pilna wiadomość!");
  await page.locator(".se-okno").tap();
  await expect(page.locator(".se-kwestia")).toContainText("tu rok 2099");
  for (let kwestia = 0; kwestia < 3; kwestia += 1) await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Zjeżdżam!" }).tap();
  await expect(page.locator(".se-postep")).toContainText("0 z 5");
  await expect(page.locator(".se-dowod")).toHaveCount(5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("button", { name: "Graj w Sowią Farmę" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.SowieCloud.flush());

  // Winda w Sowiogrodzie: lista zadań i zjazd prosto do Neonowa, choć kopalnia nie ma jeszcze żadnego rekordu.
  await doFarmy(page, project);
  const okno = await doWindy(page);
  await expect(okno.locator("[data-wskazowka]")).toHaveCount(5);
  await expect(okno.locator('[data-wskazowka="reklamy"] .se-licznik')).toHaveText("0 z 12");
  await zjedz(page);
  const poziom = await farma(page, () => window.SowiaFarma.mineScene());
  expect(poziom.place).toBe("neonowo");
  for (const foe of poziom.foes) expect(["reklama", "ciasteczko", "odkurzacz", "dron"]).toContain(foe.kind);
  for (const rock of poziom.rocks)
    expect(["karton", "kable", "serwer", "neon-rozowy", "neon-blekitny", "antena"]).toContain(rock.kind);

  // Walka: przegonieni mieszkańcy liczą się od razu, każdy do swojego zadania.
  let licznik = {};
  for (let numer = 0; numer < 14; numer += 1) {
    expect(await przegon(page)).toBe(0);
    licznik = (await farma(page, () => window.SowiaFarma.mine())).shooed;
    if (licznik.reklama >= 12 && licznik.ciasteczko >= 8 && licznik.odkurzacz >= 6 && licznik.dron >= 5) break;
    await farma(page, () => window.SowiaFarma.mineDescend());
    const wydarzenie = await farma(page, () => window.SowiaFarma.mineScene().event?.kind);
    // Poziom z prezesem jest w następnym kroku testu, więc tu zamieniamy go na zwykły.
    if (wydarzenie === "boss") await farma(page, () => window.SowiaFarma.mineEvent("zrodelko"));
  }
  expect(licznik.boss).toBeUndefined();
  await expect.poll(() => zrobione(project), BAZA).toEqual(["ciasteczka", "drony", "odkurzacze", "reklamy"]);

  // Prezes Toster: pasek sił z imieniem, wygrana kończy ostatnie zadanie.
  await farma(page, () => window.SowiaFarma.mineEvent("boss"));
  await expect(page.locator("[data-mine-event-name]")).toContainText("Toster");
  await farma(page, () => window.SowiaFarma.mineBossHp(1));
  const prezes = (await farma(page, () => window.SowiaFarma.mineFight())).foes.find((foe) => foe.kind === "boss");
  await farma(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(prezes.x), Math.floor(prezes.y) + 2]);
  await farma(page, (index) => window.SowiaFarma.mineEngage(index), prezes.index);
  await farma(page, () => window.SowiaFarma.mineStep(1.5));
  await expect(page.locator(".farma-sheet").getByRole("heading", { name: "Iskierka wyprawy" })).toBeVisible();
  await page.locator("[data-spark-take]").first().click();
  await expect.poll(() => zrobione(project), BAZA).toEqual(ZADANIA);

  // Koniec wyprawy: wynik z nazwą miejsca, łupy i ozdoba zostają, a Sówka wraca windą na ulicę.
  await farma(page, () => window.SowiaFarma.mineSurface());
  const wynik = page.locator(".farma-sheet");
  await expect(wynik.getByRole("heading", { name: "Wynik wyprawy" })).toBeVisible();
  await expect(wynik).toContainText("Neonowo");
  expect((await farma(page, () => window.SowiaFarma.mine())).places.neonowo.bosses).toBe(1);
  await page.evaluate(() => window.SowieCloud.flush());

  // Finał: pomyłka w haśle niczego nie zabiera, trzy hasła odwołują prezesa.
  await doDziupli(page, project);
  await expect(page.locator(".se-karta")).toContainText("Neonowo odetchnęło!");
  await page.locator(".se-karta").tap();
  await sluchajHasla(page);
  await page.getByRole("button", { name: "Wpisz hasło" }).tap();
  await expect(page.locator("[data-haslo-znak]").first()).toBeDisabled();
  await czekajNaRuch(page, 1);
  const pierwsze = await migniecia(page);
  expect(pierwsze).toHaveLength(3);
  await wpisz(page, [(pierwsze[0] + 1) % 4]);
  await expect(page.locator("[data-haslo-zdanie]")).toContainText("Hasło nie smakuje");
  await czekajNaRuch(page, 1);
  expect(await migniecia(page)).toEqual(pierwsze);
  for (const [krok, ile, napis] of [
    [1, 3, "grzanka"],
    [2, 4, "grzanka1"],
    [3, 5, "grzanka1!"],
  ]) {
    await czekajNaRuch(page, krok);
    const znaki = krok === 1 ? pierwsze : await migniecia(page);
    expect(znaki).toHaveLength(ile);
    await wpisz(page, znaki);
    await expect(page.locator("[data-haslo-ekran]")).toHaveText(napis);
  }
  await expect(page.locator(".se-kwestia")).toContainText("Mogę po prostu robić grzanki?");
  for (let kwestia = 0; kwestia < 2; kwestia += 1) await page.getByRole("button", { name: "Dalej" }).tap();
  await page.getByRole("button", { name: "Do roboty!" }).tap();
  await expect(page.locator(".se-nagroda")).toContainText("Dostajesz strój Sowy Cyberpunk!");
  await page.getByRole("button", { name: "Załóż strój" }).tap();
  await expect(page.locator("[data-event-stroj]")).toHaveText("Sówka nosi strój Sowy Cyberpunk.");
  await expect
    .poll(async () => {
      const dane = await profil(project);
      return [Object.keys(dane?.eventy?.nagrody || {}).join(), dane?.shop?.wyglad?.skorka];
    }, BAZA)
    .toEqual(["skorka:cyberpunk", "skorka:cyberpunk"]);
  const poFinale = (await profil(project)).eventy;

  // „Powtórz od nowa”: zadania od zera, strój zostaje. „Wyłącz”: winda i Neonowo znikają, rekord i łupy zostają.
  await panel.akcja("powtorz", "Tak, powtórz");
  await expect(panel.page.locator("[data-admin-message]")).toContainText("edycja 2");
  await doDziupli(page, project);
  await page.locator(".se-karta").tap();
  await expect(page.locator(".se-kwestia")).toContainText("Toster zrobił aktualizację.");
  await page.keyboard.press("Escape");
  await panel.akcja("wylacz", "Tak, wyłącz");
  await expect(page.locator(".se-okno, .se-karta")).toHaveCount(0);
  await doFarmy(page, project);
  const potem = await farma(page, () => {
    const F = window.SowiaFarma;
    F.enter("miasto");
    const winda = F.scene().objects.some((item) => item.kind === "kettle");
    F.leave();
    return { winda, neonowo: F.mine().places.neonowo };
  });
  expect(potem.winda).toBe(false);
  expect(potem.neonowo.bosses).toBe(1);
  const koniec = await profil(project);
  expect(koniec.eventy.nagrody).toEqual(poFinale.nagrody);
  expect(koniec.eventy.postep.cyberpunk.e1).toEqual(poFinale.postep.cyberpunk.e1);
  expect(koniec.shop.wyglad.skorka).toBe("skorka:cyberpunk");
  expect(errors).toEqual([]);
  await panel.context.close();
});

test("Bunt Tostera 3000, Farma: wyprawa przeżywa wyłączenie eventu, a potem windy nie ma (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await zlecenie(project, ["ciasteczka"]);
  await doFarmy(page, project);
  const okno = await doWindy(page);
  await expect(okno.locator(".is-znaleziony")).toHaveCount(1);
  await zjedz(page);
  // Właściciel wyłącza event w trakcie wyprawy: poziomy i walka działają dalej.
  await seedDoc(project, "sowiegry/meta", { eventy: { aktywny: null, edycje: { cyberpunk: 1 } } });
  await page.waitForTimeout(1500);
  expect(await przegon(page)).toBe(0);
  expect(await farma(page, () => window.SowiaFarma.mineDescend())).toBe(true);
  expect((await farma(page, () => window.SowiaFarma.mineScene())).place).toBe("neonowo");
  await farma(page, () => window.SowiaFarma.mineSurface());
  await expect(page.locator(".farma-sheet").getByRole("heading", { name: "Wynik wyprawy" })).toBeVisible();
  // Po wyprawie Sówka stoi na ulicy, a kopalnia Wujka Romana czeka na swoją porę — winda jej nie otwiera.
  const potem = await farma(page, async () => {
    const F = window.SowiaFarma;
    F.closeSheet();
    F.settle();
    const { kind, objects } = F.scene();
    F.leave();
    await F.sleep();
    F.closeSheet();
    F.enterMine();
    return { kind, winda: objects.some((item) => item.kind === "kettle"), kopalnia: F.mineScene(), stan: F.mine() };
  });
  expect(potem).toMatchObject({ kind: "miasto", winda: false, kopalnia: null });
  expect(potem.stan).toMatchObject({ run: null, unlocked: false, best: 0 });
  expect(potem.stan.places.neonowo.runs).toBe(1);
  expect(errors).toEqual([]);
});

test("Bunt Tostera 3000, hasło: wyjście w trakcie zaczyna finał od nowa, a zadania zostają; da się klawiaturą (emulator)", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const project = uniqueProject(testInfo);
  const errors = watchErrors(page);
  await zlecenie(project, ZADANIA);
  await doDziupli(page, project);
  await sluchajHasla(page);
  await page.locator(".se-karta").tap();
  await page.getByRole("button", { name: "Wpisz hasło" }).tap();
  await czekajNaRuch(page, 1);
  await migniecia(page);
  await page.keyboard.press("Escape");
  await expect(page.locator(".se-haslo")).toHaveCount(0);
  await page.locator(".se-karta").tap();
  await page.getByRole("button", { name: "Wpisz hasło" }).tap();
  await czekajNaRuch(page, 1);
  let znaki = await migniecia(page);
  expect(znaki).toHaveLength(3);
  // „Pokaż jeszcze raz” miga tym samym hasłem.
  await page.getByRole("button", { name: "Pokaż jeszcze raz" }).tap();
  await expect(page.locator('[data-haslo="patrz"]')).toBeVisible();
  await czekajNaRuch(page, 1);
  expect(await migniecia(page)).toEqual(znaki);
  for (let krok = 1; krok <= 3; krok += 1) {
    if (krok > 1) {
      await czekajNaRuch(page, krok);
      znaki = await migniecia(page);
    }
    for (const znak of znaki) {
      await page.locator(`[data-haslo-znak="${znak}"]`).focus();
      await page.keyboard.press("Enter");
    }
  }
  await expect(page.locator(".se-kwestia")).toContainText("Rezygnuję.");
  await expect
    .poll(async () => Object.keys((await profil(project)).eventy.nagrody || {}), BAZA)
    .toEqual(["skorka:cyberpunk"]);
  expect(await zrobione(project)).toEqual(ZADANIA);
  expect(errors).toEqual([]);
});
