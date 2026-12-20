// Sowia Farma — kopalnia, etap K3 (Analiza 9, rozdz. 3 i 8; od 2026-12-03 w normalnej grze) na telefonach: brama do
// Lasu (tu bez listu Wujka o Lesie — Las zamknięty, Analiza 13) prowadzi prosto do Przedsionka (arkusz: karty klas,
// zestaw ekwipunku, „Schodzę!”),
// wybór klasy zapisuje się, „Schodzę!” zaczyna wyprawę (poziom 1, pasek kopalni zamiast dnia i Dziupaków), kamienie
// pękają od uderzeń i dają łupy, ćmy da się przepędzić (do walki K4 — od razu), drabina prowadzi niżej, ↑ pyta o powrót,
// wynik wyprawy pokazuje łupy, które trafiają do plecaka; jedna wyprawa dziennie; wyprawa w toku wraca po ponownym
// otwarciu gry (ten sam poziom). Testy nie czekają na klatki — używają haków `window.SowiaFarma`.
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, uniqueProject } = require("../emulator");

test.describe.configure({ timeout: 90_000 });

// Otwiera Sowią Farmę na emulatorze z ziarnem testu i czeka, aż gra i atlas będą gotowe.
async function openFarm(page, project, extra = "") {
  await page.goto(cloudUrl("/SowiaFarma/", project, `&ziarno=f-kop-e2e&poranek=0${extra}`), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
}

// Kod uruchomiony w stronie gry (haki `window.SowiaFarma`).
const farm = (page, fn, arg) => page.evaluate(fn, arg);

// Stuknięcie kafelka świata (x, y) i koniec ruchu Sówki (`settle`).
async function clickTile(page, x, y) {
  const box = await page.locator("[data-world]").boundingBox();
  const point = await farm(page, ([tx, ty]) => window.SowiaFarma.tileCenter(tx, ty), [x, y]);
  await page.mouse.click(box.x + point.x, box.y + point.y);
  await farm(page, () => window.SowiaFarma.settle());
}

/** Brama do Lasu (rząd płotu) — Sówka obok, stuknięcie bramy palcem. */
async function tapGate(page) {
  const gate = await farm(page, () => ({ x: 9, y: 3 }));
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y + 1), [gate.x, gate.y]);
  await clickTile(page, gate.x, gate.y);
}

/** Stuknięcie kafelka hakiem (bez wskaźnika) i koniec lotu. */
const tap = (page, x, y) =>
  farm(
    page,
    ([tx, ty]) => {
      window.SowiaFarma.tap(tx, ty);
      window.SowiaFarma.settle();
    },
    [x, y],
  );

test("kopalnia K3: Przedsionek, klasa, „Schodzę!”, kamienie, ćmy, drabina, powrót i wynik wyprawy", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  // Przed 29. dniem (i bez Rangi 2) kopalnia zamknięta; bez listu Wujka o Lesie (L2) brama mówi o Lesie i kopalni.
  await farm(page, () => window.SowiaFarma.setDay(12));
  await tapGate(page);
  await expect(page.locator(".sowie-toast-chip", { hasText: "Za bramą jest Las i stara kopalnia" })).toBeVisible();
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");

  await farm(page, () => window.SowiaFarma.setDay(29));
  await tapGate(page);
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.getByRole("heading", { name: "Przedsionek · poziom 0" })).toBeVisible();
  expect(await farm(page, () => window.SowiaFarma.mineScene().kind)).toBe("przedsionek");
  // Muzyka (K7): w Przedsionku własny, ciepły motyw (przy ognisku); bez odblokowanego dźwięku — sama nazwa.
  expect(await farm(page, () => window.SowiaFarma.musicFor())).toBe("farma-przedsionek");
  await expect.poll(() => farm(page, () => window.SowiaFarma.music() ?? "farma-przedsionek")).toBe("farma-przedsionek");
  // Pasek kopalni zamiast dnia i Dziupaków.
  await expect(page.locator("[data-mine-hud]")).toBeVisible();
  await expect(page.locator(".farma-money")).toBeHidden();
  await expect(sheet.locator("[data-mine-go]")).toBeDisabled();
  await sheet.locator('[data-mine-class="poszukiwaczka"]').click();
  await expect(sheet.locator('[data-mine-class="poszukiwaczka"]')).toHaveAttribute("aria-pressed", "true");
  await expect(sheet.locator('[data-mine-slot="bron"]')).toContainText("Skórzany bicz");
  expect((await farm(page, () => window.SowiaFarma.mine())).cls).toBe("poszukiwaczka");
  // Wybór rzeczy do slotu: bicz, a patyk (Wojowniczki i Poszukiwaczki) też można założyć; różdżka — nie ma jej
  // w slocie broni Poszukiwaczki („Tylko dla Czarodziejki”).
  await sheet.locator('[data-mine-change="bron"]').click();
  await expect(sheet.getByRole("heading", { name: "Skrzynia górnicza · Broń" })).toBeVisible();
  await expect(sheet.locator('[data-mine-item="bron:rozdzka-galazka"]')).toContainText("Tylko dla Czarodziejki");
  await expect(sheet.locator('[data-mine-wear="bron:rozdzka-galazka"]')).toBeDisabled();
  await sheet.getByRole("button", { name: "Wróć" }).click();

  await sheet.locator("[data-mine-go]").click();
  await expect(sheet).toHaveCount(0);
  // Walka toczy się w czasie rzeczywistym — w teście zegar świata stoi, a kroki robi `mineStep`.
  await farm(page, () => window.SowiaFarma.hold(true));
  let mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.run.level).toBe(1);
  expect(mine.runs).toBe(1);
  expect(mine.lastRunDay).toBe(29);
  await expect(page.locator("[data-mine-level]")).toContainText("−1");
  await expect(page.locator("[data-mine-hearts]")).toHaveAttribute("aria-label", "Serduszka: 4 z 4");
  let level = await farm(page, () => window.SowiaFarma.mineScene());
  expect(level.kind).toBe("kopalnia");

  // Kamienie: uderzenia aż do rozbicia (zwykły kamień — 2), łupy w wyprawie; ćmy — przepędzone.
  const rocks = level.rocks.filter((rock) => ["kamien", "miedz", "srebro"].includes(rock.kind));
  for (const rock of rocks) for (let hit = 0; hit < 3; hit += 1) await tap(page, rock.x, rock.y);
  level = await farm(page, () => window.SowiaFarma.mineScene());
  expect(rocks.every((rock) => level.rocks.find((item) => item.x === rock.x && item.y === rock.y).done)).toBe(true);
  // Ćmy: stuknięcie = cel i atak ciągły, aż odleci (etap K4).
  for (const foe of level.foes) {
    if (foe.kind === "pajak") continue;
    await farm(page, (index) => window.SowiaFarma.mineEngage(index), level.foes.indexOf(foe));
    await farm(page, () => window.SowiaFarma.mineStep(4));
  }
  mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.run.moths).toBe(level.foes.filter((foe) => foe.kind !== "pajak").length);
  expect(mine.run.cleared.rocks.length).toBeGreaterThanOrEqual(rocks.length);

  // Drabina w dół (odsłonięta) → poziom 2.
  level = await farm(page, () => window.SowiaFarma.mineScene());
  expect(level.ladder.open).toBe(true);
  await tap(page, level.ladder.x, level.ladder.y);
  mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.run.level).toBe(2);
  await expect(page.locator("[data-mine-level]")).toContainText("−2");

  // ↑ — pytanie i powrót; wynik wyprawy; łupy w plecaku; jedna wyprawa dziennie.
  const loot = await farm(page, () => window.SowiaFarma.mine().run.loot);
  await page.locator("[data-mine-up]").click();
  await expect(sheet.getByRole("heading", { name: "Wracasz na powierzchnię?" })).toBeVisible();
  await sheet.locator("[data-mine-surface]").click();
  await expect(sheet.getByRole("heading", { name: "Wynik wyprawy" })).toBeVisible();
  await expect(sheet.locator("[data-mine-deepest]")).toHaveAttribute("data-mine-deepest", "2");
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");
  const bag = await farm(page, () => window.SowiaFarma.state().bag);
  for (const [key, count] of Object.entries(loot))
    if (key !== "dziupaki") expect(bag[key] || 0).toBeGreaterThanOrEqual(Math.ceil(count * 1.5));
  await sheet.locator("[data-mine-home]").click();
  mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.run).toBeNull();
  expect(mine.best).toBe(2);
  await expect(page.locator("[data-mine-hud]")).toBeHidden();
  await tapGate(page);
  await expect(sheet.getByText("Lampy w kopalni ładują się do rana — następna wyprawa jutro.")).toBeVisible();
  await expect(sheet.locator("[data-mine-go]")).toBeDisabled();
  await sheet.locator("[data-mine-leave]").click();
  expect(await farm(page, () => window.SowiaFarma.scene().kind)).toBe("farma");
  // Po wyjściu z kopalni wraca muzyka farmy.
  expect(await farm(page, () => window.SowiaFarma.musicFor())).toBe("farma");
  expect(errors).toEqual([]);
});

test("kopalnia K3: wyprawa w toku wraca po ponownym otwarciu gry — ten sam poziom", async ({
  page: first,
}, testInfo) => {
  let page = first;
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => window.SowiaFarma.setDay(30));
  await farm(page, () => {
    window.SowiaFarma.enterMine();
    window.SowiaFarma.closeSheet();
  });
  await farm(page, () => window.SowiaFarma.mineStart("wojowniczka"));
  const before = await farm(page, () => window.SowiaFarma.mineScene());
  const rock = before.rocks.findIndex((item) => item.kind === "kamien");
  for (let hit = 0; hit < 2; hit += 1) await tap(page, before.rocks[rock].x, before.rocks[rock].y);
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      return doc?.state ? (JSON.parse(doc.state).adventure?.mine?.run?.cleared?.rocks || []).length : 0;
    })
    .toBe(1);
  // Ponowne otwarcie (nowa karta, jak powrót do aplikacji) — farma z bazy, Sówka na farmie; brama — ten sam poziom.
  const again = await page.context().newPage();
  const errorsAgain = watchErrors(again);
  await page.close();
  page = again;
  await page.goto(cloudUrl("/SowiaFarma/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
    timeout: 20_000,
  });
  expect(await farm(page, () => window.SowiaFarma.mine().run.level)).toBe(1);
  await farm(page, () => window.SowiaFarma.enterMine());
  const after = await farm(page, () => window.SowiaFarma.mineScene());
  expect(after.kind).toBe("kopalnia");
  expect(after.rocks.map((item) => [item.x, item.y, item.kind])).toEqual(
    before.rocks.map((item) => [item.x, item.y, item.kind]),
  );
  expect(after.rocks[rock].done).toBe(true);
  expect(errors).toEqual([]);
  expect(errorsAgain).toEqual([]);
});

test("walka K4: ćma rani stojącą Sówkę, stuknięcie ćmy — atak ciągły, mikstura leczy, omdlenie kończy wyprawę", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  await farm(page, () => window.SowiaFarma.setDay(31));
  await farm(page, () => window.SowiaFarma.enterMine());
  const sheet = page.locator(".farma-sheet");
  await farm(page, () => window.SowiaFarma.mineGive("mikstura:herbatka", 2));
  await sheet.locator('[data-mine-class="wojowniczka"]').click();
  await sheet.locator('[data-mine-change="pas0"]').click();
  await sheet.locator('[data-mine-wear="mikstura:herbatka"]').click();
  await expect(sheet.locator('[data-mine-slot="pas0"]')).toContainText("Herbatka z rumianku × 2");
  await sheet.locator("[data-mine-go]").click();
  await farm(page, () => window.SowiaFarma.hold(true));
  await expect(page.locator("[data-mine-bar]")).toBeVisible();
  await expect(page.locator('[data-potion="0"]')).toContainText("2");
  await expect(page.locator('[data-potion="1"]')).toBeDisabled();
  // Umiejętność (Huragan skrzydeł) — po użyciu odnowienie na pasku (przycisk nieaktywny).
  await page.locator("[data-ability]").click();
  await farm(page, () => window.SowiaFarma.mineStep(0.3));
  await expect(page.locator("[data-ability]")).toBeDisabled();
  let fight = await farm(page, () => window.SowiaFarma.mineFight());
  const moth = fight.foes.find((foe) => foe.kind !== "pajak");
  // Sówka stoi obok ćmy i nic nie robi — ćma świeci i rani (6 serduszek Wojowniczki = 12 połówek).
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(moth.x), Math.floor(moth.y) + 1]);
  await farm(page, () => window.SowiaFarma.mineStep(5));
  let run = await farm(page, () => window.SowiaFarma.mine().run);
  expect(run.hp).toBeLessThan(12);
  // Muzyka (K7): ćma goni Sówkę — szybki motyw walki.
  expect(await farm(page, () => window.SowiaFarma.musicFor())).toBe("farma-walka");
  await expect.poll(() => farm(page, () => window.SowiaFarma.music() ?? "farma-walka")).toBe("farma-walka");
  await expect(page.locator("[data-mine-hearts]")).toHaveAttribute(
    "aria-label",
    new RegExp(`Serduszka: ${run.hp / 2} z 6`),
  );
  // Mikstura z paska walki: +1 serduszko, jedna herbatka mniej.
  await expect(page.locator('[data-potion="0"]')).toBeEnabled();
  await page.locator('[data-potion="0"]').click();
  const healed = await farm(page, () => window.SowiaFarma.mine());
  expect(healed.run.hp).toBe(Math.min(12, run.hp + 2));
  expect(healed.stash["mikstura:herbatka"]).toBe(1);
  // Stuknięcie ćmy — cel; Sówka atakuje, aż ćma odleci (atak ciągły).
  await farm(page, (index) => window.SowiaFarma.mineEngage(index), moth.index);
  await farm(page, () => window.SowiaFarma.mineStep(4));
  fight = await farm(page, () => window.SowiaFarma.mineFight());
  expect(fight.foes.find((foe) => foe.index === moth.index).gone).toBe(true);
  run = await farm(page, () => window.SowiaFarma.mine().run);
  expect(run.moths).toBeGreaterThanOrEqual(1);
  expect(run.cleared.foes).toContain(moth.index);
  // Omdlenie: pół serduszka i ćma obok — wynik wyprawy z opisem kózki-ratowniczki.
  fight = await farm(page, () => window.SowiaFarma.mineFight());
  const next = fight.foes.find((foe) => !foe.gone && foe.kind !== "pajak");
  await farm(page, () => window.SowiaFarma.mineSetHp(1));
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(next.x), Math.floor(next.y) + 1]);
  await farm(page, () => window.SowiaFarma.mineStep(8));
  await expect(sheet.getByRole("heading", { name: "Wynik wyprawy" })).toBeVisible();
  await expect(sheet).toContainText("kózka-ratowniczka");
  expect(await farm(page, () => window.SowiaFarma.mine().run)).toBeNull();
  expect(await farm(page, () => window.SowiaFarma.mine().last.reason)).toBe("faint");
  expect(errors).toEqual([]);
});

test("klasy premium i Kapeć: karty ze złotą ramką, wyprawa zużywa jedną, Abordaż otwiera skrzynki, Kapeć się zużywa", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  await farm(page, () => window.SowiaFarma.setDay(31));
  await farm(page, () => window.SowiaFarma.enterMine());
  const sheet = page.locator(".farma-sheet");
  // Bez wypraw z Sowiego Butiku karty klas premium są wyszarzone („W Sowim Butiku”) i nie da się ich wybrać.
  const pirate = sheet.locator('[data-mine-class="piratka"]');
  await expect(pirate).toHaveClass(/is-premium/);
  await expect(pirate).toHaveClass(/is-locked/);
  await expect(pirate).toContainText("W Sowim Butiku");
  await pirate.click();
  await expect(page.locator(".sowie-toast-chip", { hasText: "Ta klasa jest w Sowim Butiku" })).toBeVisible({
    timeout: 12_000,
  });
  expect((await farm(page, () => window.SowiaFarma.mine())).cls).toBeNull();
  // Odbiór z Banku (hak testowy): 2 wyprawy Piratką, 1 rzut Kapciem.
  await farm(page, () => {
    window.SowiaFarma.mineGive("klasa:piratka", 2);
    window.SowiaFarma.mineGive("bron:kapec", 1);
  });
  await farm(page, () => window.SowiaFarma.enterMine());
  await expect(pirate).not.toHaveClass(/is-locked/);
  await expect(pirate.locator("[data-mine-class-runs]")).toHaveText("zostało: 2 wyprawy");
  await pirate.click();
  await expect(pirate).toHaveAttribute("aria-pressed", "true");
  await expect(sheet.locator('[data-mine-slot="bron"]')).toContainText("Armatka z konfetti");
  // Klasa premium: tylko broń, amulet i pas (bez drugiej ręki i stroju).
  await expect(sheet.locator('[data-mine-slot="reka"]')).toHaveCount(0);
  await sheet.locator('[data-mine-change="bron"]').click();
  await expect(sheet.locator('[data-mine-item="bron:kapec"]')).toContainText("1 rzut");
  await expect(sheet.locator('[data-mine-item="bron:patyk"]')).toHaveCount(0);
  await sheet.locator('[data-mine-wear="bron:kapec"]').click();
  await expect(sheet.locator('[data-mine-slot="bron"]')).toContainText("Kapeć");
  await sheet.locator("[data-mine-go]").click();
  await farm(page, () => window.SowiaFarma.hold(true));
  let mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.run.cls).toBe("piratka");
  expect(mine.premium["klasa:piratka"]).toBe(1);
  // Abordaż (raz na poziom): skrzynki poziomu same się otwierają.
  const chests = await farm(page, () => window.SowiaFarma.mineScene().chests.length);
  await page.locator("[data-ability]").click();
  if (chests) {
    await farm(page, () => window.SowiaFarma.mineStep(0.2));
    const level = await farm(page, () => window.SowiaFarma.mineScene());
    expect(level.chests.every((chest) => chest.done)).toBe(true);
    await expect(page.locator("[data-ability]")).toBeDisabled();
  } else
    await expect(page.locator(".sowie-toast-chip", { hasText: "nie ma już skrzynek" })).toBeVisible({
      timeout: 12_000,
    });
  // Kapeć: rzut w ćmę zużywa ostatnią sztukę zapasu — w łapce znów armatka (także w zestawie klasy).
  const fight = await farm(page, () => window.SowiaFarma.mineFight());
  const moth = fight.foes.find((foe) => !foe.gone && foe.kind !== "pajak");
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(moth.x), Math.floor(moth.y) + 1]);
  await farm(page, (index) => window.SowiaFarma.mineEngage(index), moth.index);
  await farm(page, () => window.SowiaFarma.mineStep(1));
  mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.premium["bron:kapec"]).toBeUndefined();
  expect(mine.run.loadout.bron).toBe("bron:armatka-konfetti");
  expect(mine.loadouts.piratka.bron).toBe("bron:armatka-konfetti");
  expect(errors).toEqual([]);
});

// Bronie na wyprawę za Dziupaki (punkt 6.13): broń z licznikiem użyć w Przedsionku, pocisk-bańka w walce, po ostatnim
// użyciu — pożegnanie z żartem i zwykła broń klasy w łapce (także w zestawie klasy).
test("bronie za Dziupaki 6.13: Różdżka-bańkownica z licznikiem użyć, rzut zużywa użycie, po ostatnim — zwykła różdżka", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  await farm(page, () => window.SowiaFarma.setDay(31));
  await farm(page, () => window.SowiaFarma.mineGive("bron:bankownica", 1));
  await farm(page, () => window.SowiaFarma.enterMine());
  const sheet = page.locator(".farma-sheet");
  await sheet.locator('[data-mine-class="czarodziejka"]').click();
  await sheet.locator('[data-mine-change="bron"]').click();
  await expect(sheet.locator('[data-mine-item="bron:bankownica"]')).toContainText("1 użycie");
  await sheet.locator('[data-mine-wear="bron:bankownica"]').click();
  await expect(sheet.locator('[data-mine-slot="bron"]')).toContainText("Różdżka-bańkownica");
  await expect(sheet.locator('[data-mine-slot="bron"]')).toContainText("Broń · 1 użycie");
  await sheet.locator("[data-mine-go]").click();
  await farm(page, () => window.SowiaFarma.hold(true));
  const fight = await farm(page, () => window.SowiaFarma.mineFight());
  const moth = fight.foes.find((foe) => !foe.gone && foe.kind !== "pajak");
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(moth.x), Math.floor(moth.y) + 1]);
  await farm(page, (index) => window.SowiaFarma.mineEngage(index), moth.index);
  await farm(page, () => window.SowiaFarma.mineStep(1));
  const mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.uses["bron:bankownica"]).toBeUndefined();
  expect(mine.run.loadout.bron).toBe("bron:rozdzka-galazka");
  expect(mine.loadouts.czarodziejka.bron).toBe("bron:rozdzka-galazka");
  await expect(page.locator(".sowie-toast-chip", { hasText: "Płyn do baniek się skończył" })).toBeVisible({
    timeout: 12_000,
  });
  expect(errors).toEqual([]);
});

test("wydarzenia K5: boss z paskiem sił, obrona kózki, wózek Kreta Wiesława, skrzynia-zagadka z rysunkiem", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  await farm(page, () => window.SowiaFarma.setDay(31));
  await farm(page, () => window.SowiaFarma.enterMine());
  const sheet = page.locator(".farma-sheet");
  await sheet.locator('[data-mine-class="czarodziejka"]').click();
  await sheet.locator("[data-mine-go]").click();
  await farm(page, () => window.SowiaFarma.hold(true));
  const toastChip = (text) => page.locator(".sowie-toast-chip", { hasText: text }).first();
  // Komunikaty w grze idą po jednym (kolejka) — ważny napis może pojawić się dopiero po 2–3 wcześniejszych.
  const TOAST_WAIT = 12000;

  // Boss Ćma Księżycowa: pasek sił z imieniem; ostatni cios — skrzynia bossa, ozdoba z wypraw i Iskierka.
  await farm(page, () => window.SowiaFarma.mineEvent("boss"));
  const bar = page.locator("[data-mine-event]");
  await expect(bar).toBeVisible();
  await expect(bar).toHaveAttribute("data-kind", "boss");
  await expect(bar.locator("[data-mine-event-name]")).toHaveText("Ćma Księżycowa");
  // Muzyka (K7): poziom z bossem — motyw bossa od wejścia.
  expect(await farm(page, () => window.SowiaFarma.musicFor())).toBe("farma-boss");
  await farm(page, () => window.SowiaFarma.mineBossHp(1));
  let fight = await farm(page, () => window.SowiaFarma.mineFight());
  const boss = fight.foes.find((foe) => foe.kind === "boss");
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(boss.x), Math.floor(boss.y) + 2]);
  await farm(page, (index) => window.SowiaFarma.mineEngage(index), boss.index);
  await farm(page, () => window.SowiaFarma.mineStep(1.5));
  await expect(toastChip("odlatuje do księżyca")).toBeVisible({ timeout: TOAST_WAIT });
  await expect(bar).toBeHidden();
  await expect(sheet.getByRole("heading", { name: "Iskierka wyprawy" })).toBeVisible();
  await sheet.locator("[data-spark-take]").first().click();
  let run = await farm(page, () => window.SowiaFarma.mine().run);
  expect(run.bosses).toBe(1);
  expect(run.event.done).toBe(true);

  // Obrona kózki: pasek serduszek kózki; po czasie — kózka bezpieczna.
  await farm(page, () => window.SowiaFarma.mineEvent("kozka"));
  await expect(bar).toBeVisible();
  await expect(bar).toHaveAttribute("data-kind", "kozka");
  await farm(page, () => window.SowiaFarma.mineStep(3));
  fight = await farm(page, () => window.SowiaFarma.mineFight());
  expect(fight.goat.hp).toBe(fight.goat.max);
  expect(fight.foes.some((foe) => foe.kind === "pajak" && !foe.gone)).toBe(true);
  await farm(page, () => window.SowiaFarma.mineGoatLeft(0.4));
  await farm(page, () => window.SowiaFarma.mineStep(1));
  await expect(toastChip("Kózka bezpieczna")).toBeVisible({ timeout: TOAST_WAIT });
  await expect(bar).toBeHidden();
  run = await farm(page, () => window.SowiaFarma.mine().run);
  expect(run.goats).toBe(1);

  // Kret Wiesław: herbatka od razu na pasie, latarka od razu w łapce, potem „już masz”.
  await farm(page, () => window.SowiaFarma.mineEvent("kupiec"));
  await farm(page, () => window.SowiaFarma.setMoney(500));
  let spot = (await farm(page, () => window.SowiaFarma.mineScene())).event.spot;
  await tap(page, spot.x, spot.y);
  await expect(sheet.getByRole("heading", { name: "Kret Wiesław" })).toBeVisible();
  await sheet.locator('[data-merchant-buy="herbatka"]').click();
  await expect(toastChip("na pasie")).toBeVisible({ timeout: TOAST_WAIT });
  await expect(page.locator('[data-potion="0"]')).toContainText("1");
  await sheet.locator('[data-merchant-buy="latarka"]').click();
  await expect(toastChip("od razu w łapce")).toBeVisible({ timeout: TOAST_WAIT });
  await expect(sheet.locator('[data-merchant="latarka"]')).toContainText("już masz");
  await expect(sheet.locator('[data-merchant-buy="latarka"]')).toBeDisabled();
  expect(await farm(page, () => window.SowiaFarma.state().money)).toBe(80);
  await sheet.locator("[data-merchant-close]").click();
  await expect(sheet).toBeHidden();

  // Skrzynia-zagadka: rysunek, „Pamiętam!”, zła kolejność — bez kary i rysunek znowu; dobra — skrzynia otwarta.
  const order = ["lisc", "gwiazda", "ksiezyc", "krysztal"];
  await farm(page, (list) => window.SowiaFarma.mineEvent("zagadka", { order: list }), order);
  spot = (await farm(page, () => window.SowiaFarma.mineScene())).event.spot;
  await tap(page, spot.x, spot.y);
  await expect(sheet.getByRole("heading", { name: "Skrzynia-zagadka" })).toBeVisible();
  const shown = sheet.locator("[data-puzzle-show]");
  await expect(shown).toHaveCount(4);
  expect(await shown.evaluateAll((nodes) => nodes.map((node) => node.dataset.puzzleShow))).toEqual(order);
  await sheet.locator("[data-puzzle-ready]").click();
  await expect(shown).toHaveCount(0);
  for (const symbol of ["gwiazda", "lisc", "ksiezyc", "krysztal"])
    await sheet.locator(`[data-puzzle-symbol="${symbol}"]`).click();
  await expect(toastChip("Nie ta kolejność")).toBeVisible({ timeout: TOAST_WAIT });
  await expect(shown).toHaveCount(4);
  await sheet.locator("[data-puzzle-ready]").click();
  for (const symbol of order) await sheet.locator(`[data-puzzle-symbol="${symbol}"]`).click();
  await expect(toastChip("Skrzynia-zagadka otwarta")).toBeVisible({ timeout: TOAST_WAIT });
  await expect(sheet).toBeHidden();
  run = await farm(page, () => window.SowiaFarma.mine().run);
  expect(run.event.done).toBe(true);
  expect(errors).toEqual([]);
});

test("Ciemny Las K5b: drogowskaz w Przedsionku, wyprawa do lasu, szkodniki, Królowa Bielinków, rekord lasu", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  await farm(page, () => window.SowiaFarma.setDay(31));
  await farm(page, () => window.SowiaFarma.enterMine());
  const sheet = page.locator(".farma-sheet");
  const toastChip = (text) => page.locator(".sowie-toast-chip", { hasText: text }).first();
  const TOAST_WAIT = 12000;
  // Drogowskaz: las zamknięty (rekord −10 w kopalni), Grota — rekord −20, Lochy — rekord −30.
  const forest = sheet.locator('[data-mine-place="las"]');
  await expect(sheet.locator(".farma-mine-places")).toContainText("Dokąd dziś?");
  await expect(forest).toHaveClass(/is-locked/);
  await expect(forest).toContainText("rekord −10 w kopalni");
  await expect(sheet.locator('[data-mine-place="grota"]')).toContainText("rekord −20 w kopalni");
  await expect(sheet.locator('[data-mine-place="lochy"]')).toContainText("rekord −30 w kopalni");
  await forest.click();
  await expect(toastChip("otworzy się przy rekordzie −10")).toBeVisible({ timeout: TOAST_WAIT });
  const lobby = await farm(page, () => window.SowiaFarma.mineScene());
  expect(lobby.open).toEqual(["kopalnia"]);
  expect(lobby.sign).toEqual({ x: 2, y: 7 });

  // Rekord −10 w kopalni: las otwarty, „Idę do lasu!”.
  await farm(page, () => window.SowiaFarma.mineSetBest(10));
  await farm(page, () => window.SowiaFarma.enterMine());
  await expect(forest).not.toHaveClass(/is-locked/);
  await forest.click();
  await expect(forest).toHaveAttribute("aria-pressed", "true");
  await sheet.locator('[data-mine-class="wojowniczka"]').click();
  await expect(sheet.locator("[data-mine-go]")).toHaveText("Idę do lasu! ↓");
  await sheet.locator("[data-mine-go]").click();
  await expect(sheet).toHaveCount(0);
  await farm(page, () => window.SowiaFarma.hold(true));
  const level = await farm(page, () => window.SowiaFarma.mineScene());
  expect(level.place).toBe("las");
  expect(level.zone.id).toBe("paprocie");
  const pests = ["mszyca", "slimak", "gasienica", "cma-bukszpanowa"];
  for (const foe of level.foes) expect(pests).toContain(foe.kind);
  for (const rock of level.rocks)
    expect(["krzak", "pniak", "swierczyna", "dziupla", "pniak-opienki"]).toContain(rock.kind);
  await expect(page.locator("[data-mine-hud]")).toBeVisible();
  await expect(page.locator(".farma-hint")).toContainText("Stuknij szkodnika");

  // Szkodnik: stuknięcie — atak ciągły; przepędzony liczy się do wyprawy.
  let fight = await farm(page, () => window.SowiaFarma.mineFight());
  const pest = fight.foes[0];
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(pest.x) - 1, Math.floor(pest.y)]);
  await farm(page, (index) => window.SowiaFarma.mineEngage(index), pest.index);
  await farm(page, () => window.SowiaFarma.mineStep(8));
  fight = await farm(page, () => window.SowiaFarma.mineFight());
  expect(fight.foes.find((foe) => foe.index === pest.index).gone).toBe(true);
  expect((await farm(page, () => window.SowiaFarma.mine())).run.moths).toBeGreaterThanOrEqual(1);

  // Królowa Bielinków: pasek sił z imieniem, wygrana — skrzynia bossa z leśnymi łupami.
  await farm(page, () => window.SowiaFarma.mineEvent("boss"));
  const bar = page.locator("[data-mine-event]");
  await expect(bar.locator("[data-mine-event-name]")).toHaveText("Królowa Bielinków");
  await farm(page, () => window.SowiaFarma.mineBossHp(1));
  fight = await farm(page, () => window.SowiaFarma.mineFight());
  const boss = fight.foes.find((foe) => foe.kind === "boss");
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(boss.x), Math.floor(boss.y) + 2]);
  await farm(page, (index) => window.SowiaFarma.mineEngage(index), boss.index);
  await farm(page, () => window.SowiaFarma.mineStep(1.5));
  await expect(toastChip("odfruwa w korony drzew")).toBeVisible({ timeout: TOAST_WAIT });
  await expect(sheet.getByRole("heading", { name: "Iskierka wyprawy" })).toBeVisible();
  await sheet.locator("[data-spark-take]").first().click();
  const run = (await farm(page, () => window.SowiaFarma.mine())).run;
  expect(run.bosses).toBe(1);
  expect(run.loot["las:piorko"]).toBeGreaterThanOrEqual(2);

  // Powrót: wynik z nazwą miejsca, rekord lasu osobno, rekord kopalni bez zmian.
  await farm(page, () => window.SowiaFarma.mineSurface());
  await expect(sheet.getByRole("heading", { name: "Wynik wyprawy" })).toBeVisible();
  await expect(sheet).toContainText("Ciemny Las");
  const mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.best).toBe(10);
  expect(mine.places.las.runs).toBe(1);
  expect(mine.places.las.bosses).toBe(1);
  expect(mine.last.place).toBe("las");
  expect(errors).toEqual([]);
});

test("Górska Grota K5b: wyprawa do groty, szkodniki (turkuć pod ziemią), Turkuć Olbrzym z małymi turkuciami, rekord groty", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  await farm(page, () => window.SowiaFarma.setDay(31));
  await farm(page, () => window.SowiaFarma.mineSetBest(20));
  await farm(page, () => window.SowiaFarma.enterMine());
  const sheet = page.locator(".farma-sheet");
  const toastChip = (text) => page.locator(".sowie-toast-chip", { hasText: text }).first();
  const TOAST_WAIT = 12000;
  // Rekord −20 w kopalni: Grota otwarta, „Idę do groty!”.
  const grotto = sheet.locator('[data-mine-place="grota"]');
  await expect(grotto).not.toHaveClass(/is-locked/);
  await grotto.click();
  await expect(grotto).toHaveAttribute("aria-pressed", "true");
  await sheet.locator('[data-mine-class="wojowniczka"]').click();
  await expect(sheet.locator("[data-mine-go]")).toHaveText("Idę do groty! ↓");
  await sheet.locator("[data-mine-go]").click();
  await expect(sheet).toHaveCount(0);
  await farm(page, () => window.SowiaFarma.hold(true));
  const level = await farm(page, () => window.SowiaFarma.mineScene());
  expect(level.place).toBe("grota");
  expect(level.name).toBe("Górska Grota");
  expect(level.zone.id).toBe("polki");
  for (const foe of level.foes) expect(["turkuc", "opuchlak", "chrabaszcz"]).toContain(foe.kind);
  for (const item of level.pickups) expect(item.key).toMatch(/^ziele:/);
  await expect(page.locator(".farma-hint")).toContainText("Kopczyk to turkuć");

  // Turkuć ryje pod ziemią (kopczyk) — dopiero gdy wyskoczy, da się go przepędzić.
  let fight = await farm(page, () => window.SowiaFarma.mineFight());
  for (const foe of fight.foes) expect(foe.under).toBe(foe.kind === "turkuc");
  let pest = fight.foes.find((foe) => !foe.under && !foe.gone);
  if (!pest) {
    const mole = fight.foes[0];
    await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(mole.x) - 1, Math.floor(mole.y)]);
    await farm(page, () => window.SowiaFarma.mineStep(3));
    fight = await farm(page, () => window.SowiaFarma.mineFight());
    pest = fight.foes.find((foe) => !foe.under && !foe.gone);
  }
  expect(pest).toBeTruthy();
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(pest.x) - 1, Math.floor(pest.y)]);
  await farm(page, (index) => window.SowiaFarma.mineEngage(index), pest.index);
  await farm(page, () => window.SowiaFarma.mineStep(8));
  expect((await farm(page, () => window.SowiaFarma.mine())).run.moths).toBeGreaterThanOrEqual(1);

  // Turkuć Olbrzym: pasek sił z imieniem; z małą ilością sił woła małe turkucie (pod ziemią); wygrana — zakopuje się.
  await farm(page, () => window.SowiaFarma.mineEvent("boss"));
  await expect(page.locator("[data-mine-event] [data-mine-event-name]")).toHaveText("Turkuć Olbrzym");
  await farm(page, () => window.SowiaFarma.mineBossHp(1));
  fight = await farm(page, () => window.SowiaFarma.mineFight());
  const boss = fight.foes.find((foe) => foe.kind === "boss");
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(boss.x), Math.floor(boss.y) + 2]);
  await farm(page, () => window.SowiaFarma.mineStep(0.2));
  fight = await farm(page, () => window.SowiaFarma.mineFight());
  const helpers = fight.foes.filter((foe) => foe.kind === "turkuc" && foe.index >= 1000);
  expect(helpers.length).toBeGreaterThanOrEqual(3);
  await farm(page, (index) => window.SowiaFarma.mineEngage(index), boss.index);
  await farm(page, () => window.SowiaFarma.mineStep(1.5));
  await expect(toastChip("zakopuje się głęboko pod górą")).toBeVisible({ timeout: TOAST_WAIT });
  await expect(sheet.getByRole("heading", { name: "Iskierka wyprawy" })).toBeVisible();
  await sheet.locator("[data-spark-take]").first().click();
  expect((await farm(page, () => window.SowiaFarma.mine())).run.bosses).toBe(1);

  // Powrót: wynik z nazwą miejsca, rekord groty osobno, rekord kopalni bez zmian.
  await farm(page, () => window.SowiaFarma.mineSurface());
  await expect(sheet.getByRole("heading", { name: "Wynik wyprawy" })).toBeVisible();
  await expect(sheet).toContainText("Górska Grota");
  const mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.best).toBe(20);
  expect(mine.places.grota.runs).toBe(1);
  expect(mine.places.grota.bosses).toBe(1);
  expect(mine.last.place).toBe("grota");
  expect(errors).toEqual([]);
});

test("Lochy K5b: wyprawa do lochów, szkodniki zamku, dawne monety, Królowa Mszyc z mszycami-dworzankami, rekord lochów", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  await farm(page, () => window.SowiaFarma.setDay(31));
  await farm(page, () => window.SowiaFarma.mineSetBest(30));
  await farm(page, () => window.SowiaFarma.enterMine());
  const sheet = page.locator(".farma-sheet");
  const toastChip = (text) => page.locator(".sowie-toast-chip", { hasText: text }).first();
  const TOAST_WAIT = 12000;
  // Rekord −30 w kopalni: Lochy otwarte, „Schodzę do lochów!”.
  const dungeon = sheet.locator('[data-mine-place="lochy"]');
  await expect(dungeon).not.toHaveClass(/is-locked/);
  await expect(dungeon).toContainText("rekord: brak");
  await dungeon.click();
  await expect(dungeon).toHaveAttribute("aria-pressed", "true");
  await sheet.locator('[data-mine-class="wojowniczka"]').click();
  await expect(sheet.locator("[data-mine-go]")).toHaveText("Schodzę do lochów! ↓");
  await sheet.locator("[data-mine-go]").click();
  await expect(sheet).toHaveCount(0);
  await farm(page, () => window.SowiaFarma.hold(true));
  const level = await farm(page, () => window.SowiaFarma.mineScene());
  expect(level.place).toBe("lochy");
  expect(level.name).toBe("Lochy pod starym zamkiem");
  expect(level.zone.id).toBe("piwnice");
  for (const foe of level.foes) expect(["stonka", "przedziorek", "maczlik", "wciornastek"]).toContain(foe.kind);
  for (const item of level.pickups) expect(item.key).toBe("zamek:moneta");
  await expect(page.locator(".farma-hint")).toContainText("Strzałka stonki");

  // Szkodnik zamku — przepędzony.
  const fight = await farm(page, () => window.SowiaFarma.mineFight());
  const pest = fight.foes.find((foe) => !foe.gone);
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(pest.x) - 1, Math.floor(pest.y)]);
  await farm(page, (index) => window.SowiaFarma.mineEngage(index), pest.index);
  await farm(page, () => window.SowiaFarma.mineStep(8));
  expect((await farm(page, () => window.SowiaFarma.mine())).run.moths).toBeGreaterThanOrEqual(1);

  // Królowa Mszyc: pasek sił z imieniem; z małą ilością sił woła mszyce-dworzanki; wygrana — wraca na tron.
  await farm(page, () => window.SowiaFarma.mineEvent("boss"));
  await expect(page.locator("[data-mine-event] [data-mine-event-name]")).toHaveText("Królowa Mszyc");
  await farm(page, () => window.SowiaFarma.mineBossHp(1));
  let arena = await farm(page, () => window.SowiaFarma.mineFight());
  const boss = arena.foes.find((foe) => foe.kind === "boss");
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(boss.x), Math.floor(boss.y) + 2]);
  await farm(page, () => window.SowiaFarma.mineStep(0.2));
  arena = await farm(page, () => window.SowiaFarma.mineFight());
  const helpers = arena.foes.filter((foe) => foe.kind === "mszyca" && foe.index >= 1000);
  expect(helpers.length).toBeGreaterThanOrEqual(3);
  await farm(page, (index) => window.SowiaFarma.mineEngage(index), boss.index);
  await farm(page, () => window.SowiaFarma.mineStep(1.5));
  await expect(toastChip("wraca na tron w zamkowej wieży")).toBeVisible({ timeout: TOAST_WAIT });
  await expect(sheet.getByRole("heading", { name: "Iskierka wyprawy" })).toBeVisible();
  await sheet.locator("[data-spark-take]").first().click();
  expect((await farm(page, () => window.SowiaFarma.mine())).run.bosses).toBe(1);

  // Powrót: wynik z nazwą miejsca, rekord lochów osobno, rekord kopalni bez zmian.
  await farm(page, () => window.SowiaFarma.mineSurface());
  await expect(sheet.getByRole("heading", { name: "Wynik wyprawy" })).toBeVisible();
  await expect(sheet).toContainText("Lochy pod starym zamkiem");
  const mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.best).toBe(30);
  expect(mine.places.lochy.runs).toBe(1);
  expect(mine.places.lochy.bosses).toBe(1);
  expect(mine.last.place).toBe("lochy");
  expect(errors).toEqual([]);
});

/** Ulica Sowiogrodu: Sówka przed drzwiami sklepu, stuknięcie fasady palcem. */
async function tapShop(page, shopId) {
  const door = await farm(
    page,
    (id) => window.SowiaFarma.scene().buildings.find((item) => item.shop === id).door,
    shopId,
  );
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y + 1), door);
  await clickTile(page, door[0], door[1] - 1);
}

test("Kuźnia K6: zamknięta przed kopalnią, kucie za Dziupaki i rudę, kilof, herbatka; gablota ze skamieniałościami w chatce", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  await openFarm(page, uniqueProject(testInfo));
  const sheet = page.locator(".farma-sheet");
  const toastChip = (text) => page.locator(".sowie-toast-chip", { hasText: text }).first();
  await farm(page, () => window.SowiaFarma.enter("miasto"));
  // Przed listem Wujka (dzień 29) Kuźnia zamknięta — kłódka i komunikat, bez arkusza.
  await tapShop(page, "kuznia");
  expect(await farm(page, () => window.SowiaFarma.sheetOpen())).toBe(false);
  await expect(toastChip("otworzy się razem z kopalnią")).toBeVisible({ timeout: 12000 });
  await farm(page, () => {
    window.SowiaFarma.setDay(30);
    window.SowiaFarma.setMoney(2000);
    window.SowiaFarma.give("ruda:miedz", 5);
  });
  await tapShop(page, "kuznia");
  await expect(sheet.getByRole("heading", { name: "Kuźnia Kozy Bogny" })).toBeVisible();
  await expect(sheet.locator("[data-forge-group]")).toHaveCount(7);
  // Bronie na wyprawę za Dziupaki (punkt 6.13) — przed pierwszą wykutą bronią tylko notka.
  await expect(sheet.locator('[data-forge-packs="zamkniete"]')).toContainText("pierwszą broń");
  await expect(sheet.locator("[data-forge-pack]")).toHaveCount(0);
  await expect(sheet.locator("[data-forge-ores]")).toHaveAttribute("data-forge-ores", "1");
  await expect(sheet.locator("[data-forge-ores]")).toContainText("Ruda miedzi 5");
  // Miedziany miecz: 300 Dziupaków + 5 rudy miedzi — od razu w Skrzyni górniczej.
  await sheet.locator('[data-forge-buy="bron:miecz-miedziany"]').click();
  await expect(toastChip("Miedziany miecz — czeka w Skrzyni górniczej")).toBeVisible({ timeout: 12000 });
  await expect(sheet.locator('[data-forge-buy="bron:miecz-miedziany"]')).toBeDisabled();
  await expect(sheet.locator("[data-forge-pack]")).toHaveCount(6);
  let mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.stash["bron:miecz-miedziany"]).toBe(1);
  let saved = await farm(page, () => window.SowiaFarma.state());
  expect(saved.money).toBe(1700);
  expect(saved.bag["ruda:miedz"]).toBeUndefined();
  // Kilof: bez rudy — co brakuje; z rudą — miedziany kilof, w wierszu następny (srebrny, na czerwono).
  await sheet.locator('[data-forge-buy="kilof"]').click();
  await expect(toastChip("Brakuje: 5 × Ruda miedzi")).toBeVisible({ timeout: 12000 });
  await farm(page, () => window.SowiaFarma.give("ruda:miedz", 5));
  await sheet.locator('[data-forge-buy="kilof"]').click();
  await expect(toastChip("Miedziany kilof gotowy")).toBeVisible({ timeout: 12000 });
  expect((await farm(page, () => window.SowiaFarma.mine())).pick).toBe(1);
  await expect(sheet.locator('[data-forge-item="kilof"]')).toContainText("Srebrny kilof");
  await expect(sheet.locator('[data-forge-item="kilof"] .farma-forge-cost')).toHaveClass(/is-short/);
  // Herbatka z rumianku ×5 — za same Dziupaki.
  await sheet.locator('[data-forge-tea="5"]').click();
  mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.stash["mikstura:herbatka"]).toBe(5);
  saved = await farm(page, () => window.SowiaFarma.state());
  expect(saved.money).toBe(1700 - 400 - 300);
  // Bronie na wyprawę (punkt 6.13): Różdżka-bańkownica — paczka 40 użyć za 200 Dziupaków; dokupienie dolicza.
  // Broń klasy premium bez wypraw z Sowiego Butiku — przycisk wyłączony.
  const bubbles = sheet.locator('[data-forge-item="bron:bankownica"]');
  await expect(bubbles).toContainText("Tylko dla Czarodziejki");
  await expect(bubbles).toContainText("bańka pęka i ochlapuje najbliższą ćmę");
  await expect(bubbles).toContainText("200 Dziupaków · 40 użyć");
  await sheet.locator('[data-forge-pack="bron:bankownica"]').click();
  await expect(toastChip("Różdżka-bańkownica: 40 użyć")).toBeVisible({ timeout: 12000 });
  await expect(sheet.locator('[data-forge-item="bron:bankownica"]')).toContainText("masz 40 użyć");
  await expect(sheet.locator('[data-forge-pack="bron:bankownica"]')).toHaveText("Dokup");
  await expect(sheet.locator('[data-forge-pack="bron:brokat"]')).toBeDisabled();
  await expect(sheet.locator('[data-forge-item="bron:brokat"]')).toContainText("w Sowim Butiku");
  mine = await farm(page, () => window.SowiaFarma.mine());
  expect(mine.uses["bron:bankownica"]).toBe(40);
  expect(mine.stash["bron:bankownica"]).toBeUndefined();
  saved = await farm(page, () => window.SowiaFarma.state());
  expect(saved.money).toBe(1700 - 400 - 300 - 200);
  await page.getByRole("button", { name: "Wróć na ulicę" }).click();
  await expect(sheet).toHaveCount(0);

  // Gablota (ulepszenie ze Stolarni) w chatce: stuknięcie — kolekcja skamieniałości, brakujące „???”.
  await farm(page, () => {
    window.SowiaFarma.setLevel("gablota", 1);
    window.SowiaFarma.mineSetFossils(["muszla-humbaka", "slimak-amonit"]);
    window.SowiaFarma.enter("dom");
  });
  const showcase = await farm(page, () => window.SowiaFarma.scene().objects.find((item) => item.kind === "showcase"));
  expect([showcase.x, showcase.y]).toEqual([5, 3]);
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y + 1), [showcase.x, showcase.y]);
  await clickTile(page, showcase.x, showcase.y);
  await expect(sheet.getByRole("heading", { name: "Gablota" })).toBeVisible();
  await expect(sheet).toContainText("Zebrane: 2 z 8");
  await expect(sheet.locator('[data-found="1"]')).toHaveCount(2);
  await expect(sheet.locator('[data-found="0"]').first()).toContainText("???");
  await sheet.locator("[data-modal-actions]").getByRole("button", { name: "Zamknij" }).click();
  await expect(sheet).toHaveCount(0);
  expect(errors).toEqual([]);
});

// Wygląd z Sowiego Butiku (K8, tylko wygląd): odbiór z dziennika `kupione` (hak), sekcja w Przedsionku z „Zdejmij” /
// „Załóż”, czapka tylko swojej klasy, Lampa-humbak, a Wagonik-rakieta zwozi Sówkę na 1. poziom (walka czeka).
test("wygląd K8: rzeczy z Sowiego Butiku w Przedsionku, czapka klasy, Lampa-humbak i zjazd Wagonikiem-rakietą", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => window.SowiaFarma.setDay(31));
  await farm(page, () => window.SowiaFarma.enterMine());
  const sheet = page.locator(".farma-sheet");
  await expect(sheet.locator("[data-mine-go]")).toBeVisible();
  // Bez zakupów sekcji wyglądu nie ma.
  await expect(sheet.locator("[data-mine-look-item]")).toHaveCount(0);
  const added = await farm(page, () =>
    window.SowiaFarma.mineClaimLooks([
      "farma:helm-czajniczek",
      "farma:kapelusz-galaktyka",
      "farma:lampa-humbak",
      "farma:wagonik-rakieta",
      "farma:kapec",
    ]),
  );
  expect(added).toEqual([
    "wyglad:helm-czajniczek",
    "wyglad:kapelusz-galaktyka",
    "wyglad:lampa-humbak",
    "wyglad:wagonik-rakieta",
  ]);
  await farm(page, () => window.SowiaFarma.enterMine());
  await expect(sheet.getByText("Wygląd z Sowiego Butiku · tylko wygląd")).toBeVisible();
  await expect(sheet.locator("[data-mine-look-item]")).toHaveCount(4);
  for (const height of await sheet
    .locator("[data-mine-look]")
    .evaluateAll((nodes) => nodes.map((node) => node.offsetHeight)))
    expect(height).toBeGreaterThanOrEqual(44);
  // Czapka tylko dla swojej klasy: Wojowniczka — hełm-czajniczek, Czarodziejka — kapelusz-galaktyka.
  await sheet.locator('[data-mine-class="czarodziejka"]').click();
  expect((await farm(page, () => window.SowiaFarma.mineLook())).hat).toBe("wyglad:kapelusz-galaktyka");
  await sheet.locator('[data-mine-class="wojowniczka"]').click();
  expect(await farm(page, () => window.SowiaFarma.mineLook())).toMatchObject({
    hat: "wyglad:helm-czajniczek",
    lamp: true,
    rocket: true,
    ride: null,
  });
  const teapot = sheet.locator('[data-mine-look="wyglad:helm-czajniczek"]');
  await expect(teapot).toHaveText("Zdejmij");
  await expect(teapot).toHaveAttribute("aria-pressed", "true");
  await teapot.click();
  await expect(teapot).toHaveText("Załóż");
  await expect(teapot).toHaveAttribute("aria-pressed", "false");
  expect((await farm(page, () => window.SowiaFarma.mineLook())).hat).toBeNull();
  await teapot.click();
  await expect(teapot).toHaveText("Zdejmij");
  // Lampa-humbak zdjęta — zostaje zdjęta także po zapisie.
  await sheet.locator('[data-mine-look="wyglad:lampa-humbak"]').click();
  await expect(sheet.locator('[data-mine-look="wyglad:lampa-humbak"]')).toHaveText("Załóż");
  expect((await farm(page, () => window.SowiaFarma.mineLook())).lamp).toBe(false);
  // „Schodzę!” z Wagonikiem-rakietą: Sówka zjeżdża z góry; walka czeka, aż wysiądzie.
  await farm(page, () => window.SowiaFarma.hold(true));
  await sheet.locator("[data-mine-go]").click();
  let look = await farm(page, () => window.SowiaFarma.mineLook());
  expect(look).toMatchObject({ hat: "wyglad:helm-czajniczek", lamp: false, rocket: true });
  expect(look.ride).toEqual({ progress: 0, up: 7, fade: 1 });
  const foes = async () =>
    (await farm(page, () => window.SowiaFarma.mineFight())).foes.map((foe) => [foe.x, foe.y, foe.gone]);
  const before = await foes();
  await farm(page, () => window.SowiaFarma.mineStep(0.5));
  look = await farm(page, () => window.SowiaFarma.mineLook());
  expect(look.ride.progress).toBeGreaterThan(0.25);
  expect(look.ride.up).toBeLessThan(7);
  expect(await foes()).toEqual(before);
  await farm(page, () => window.SowiaFarma.mineStep(1.2));
  expect((await farm(page, () => window.SowiaFarma.mineLook())).ride).toBeNull();
  // Zapis: kupione rzeczy i zdjęta lampa w dokumencie Farmy.
  await farm(page, () => window.SowiaFarma.saveNow());
  await page.evaluate(() => window.SowieCloud.flush());
  await expect
    .poll(async () => {
      const doc = await readDoc(project, "sowiegry/profil/sowiegry_gry/farma");
      const mine = doc?.state ? JSON.parse(doc.state).adventure?.mine : null;
      return mine ? [mine.looks.length, mine.looksOff] : null;
    })
    .toEqual([4, ["wyglad:lampa-humbak"]]);
  expect(errors).toEqual([]);
});

test("Akademia i Rekordy K9: wyprawa z bossem → metryki kopalni w Akademii i rekord kopalni w Rekordach", async ({
  page,
}, testInfo) => {
  const errors = watchErrors(page);
  const project = uniqueProject(testInfo);
  await openFarm(page, project);
  await farm(page, () => window.SowiaFarma.setDay(31));
  await farm(page, () => window.SowiaFarma.enterMine());
  const sheet = page.locator(".farma-sheet");
  await sheet.locator('[data-mine-class="czarodziejka"]').click();
  await sheet.locator("[data-mine-go]").click();
  await farm(page, () => window.SowiaFarma.hold(true));
  // Boss na pierwszym poziomie — jeden cios kończy walkę; Iskierka po bossie.
  await farm(page, () => window.SowiaFarma.mineEvent("boss"));
  await farm(page, () => window.SowiaFarma.mineBossHp(1));
  const fight = await farm(page, () => window.SowiaFarma.mineFight());
  const boss = fight.foes.find((foe) => foe.kind === "boss");
  await farm(page, ([x, y]) => window.SowiaFarma.focus(x, y), [Math.floor(boss.x), Math.floor(boss.y) + 2]);
  await farm(page, (index) => window.SowiaFarma.mineEngage(index), boss.index);
  await farm(page, () => window.SowiaFarma.mineStep(1.5));
  await expect(sheet.getByRole("heading", { name: "Iskierka wyprawy" })).toBeVisible();
  await sheet.locator("[data-spark-take]").first().click();
  expect((await farm(page, () => window.SowiaFarma.mine())).run.bosses).toBe(1);
  // Dwa poziomy niżej (poziom 3) i powrót na powierzchnię — wynik wyprawy i zapis od razu.
  await farm(page, () => window.SowiaFarma.mineDescend());
  await farm(page, () => window.SowiaFarma.mineDescend());
  await farm(page, () => window.SowiaFarma.mineSurface());
  await page.evaluate(() => window.SowieCloud.flush());
  // Profil: rekord kopalni w Rekordach (podsumowanie Farmy) i metryki Akademii z K9.
  await expect
    .poll(async () => {
      const profile = await readDoc(project, "sowiegry/profil");
      const record = profile?.records?.farma || {};
      const metrics = profile?.academy?.metrics || {};
      return [
        record.mineBest,
        record.mineRuns,
        record.bosses,
        metrics.farmaMineDepth,
        metrics.farmaMineRuns,
        metrics.farmaBosses,
      ];
    })
    .toEqual([3, 1, 1, 3, 1, 1]);
  const profile = await readDoc(project, "sowiegry/profil");
  expect(profile.records.farma.fossils).toBeGreaterThanOrEqual(0);
  expect(profile.records.farma.moths).toBeGreaterThanOrEqual(0);
  // Poziom trwającej wyprawy (do zadania dnia „Zejdź na 10. poziom wyprawy”) — z zapisu przy „Schodzę!”.
  expect(profile.academy.metrics.farmaRunDepth).toBeGreaterThanOrEqual(1);
  expect(errors).toEqual([]);
});
