// Sowia Dziupla — ekran startowy `index.html` (Analiza 7; od D2, do 2026-11-29 podgląd `dziupla.html`), „Doładuj
// Wypluffki” (Analiza 7b, W3), Sowi Butik (W4), Szafa (D3) i Dekorator (D4) na telefonie,
// emulator Firestore. Dziupla otwierana w nowej karcie (WebKit zgłasza przerwane przejściem zapytania kanału
// Firestore jako błędy strony — jak w rekordy.spec.js).
const { test, expect, waitForCloud, watchErrors } = require("../fixtures");
const { cloudUrl, readDoc, seedDoc, uniqueProject } = require("../emulator");

// Udział pikseli płótna w kolorze bliskim `rgb` (podgląd Sówki w Szafie po założeniu skórki).
async function colorShare(page, selector, [r, g, b]) {
  return page.evaluate(
    ({ selector, r, g, b }) => {
      const canvas = document.querySelector(selector);
      if (!canvas?.width) return 0;
      const data = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
      let hit = 0;
      let count = 0;
      for (let index = 0; index < data.length; index += 4) {
        if (data[index + 3] < 200) continue;
        count += 1;
        if (Math.abs(data[index] - r) < 16 && Math.abs(data[index + 1] - g) < 16 && Math.abs(data[index + 2] - b) < 16)
          hit += 1;
      }
      return count > 300 ? (100 * hit) / count : 0;
    },
    { selector, r, g, b },
  );
}

// Nowa karta z Sowią Dziuplą na emulatorze; czeka na chmurę i atlas, zwraca stronę i błędy.
async function openDziupla(context, project) {
  const page = await context.newPage();
  const errors = watchErrors(page);
  await page.goto(cloudUrl("/", project), { waitUntil: "load" });
  await waitForCloud(page);
  await page.waitForFunction(() => window.SowiaDziupla?.atlas?.ready?.());
  return { page, errors };
}

test("Sowia Dziupla — ekran startowy: tablica z grami, roślinki na półce w całości, Więcej i dawne menu (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  // Dawne menu (menu.html) prowadzi z powrotem do Dziupli: przycisk w nagłówku i w ustawieniach.
  await page.goto(cloudUrl("/menu.html", project), { waitUntil: "load" });
  await waitForCloud(page);
  await expect(page.locator("[data-menu-home]")).toHaveAttribute("href", "./");
  await page.getByRole("tab", { name: "Sowa" }).tap();
  await expect(page.locator("[data-dziupla-home]")).toHaveAttribute("href", "./");
  await expect(page.locator("[data-dziupla-home]")).toHaveText("Wróć do Sowiej Dziupli");

  const { page: dziupla, errors } = await openDziupla(page.context(), project);
  await page.close();
  await expect(dziupla.locator("[data-dz-cards] .game-card")).toHaveCount(7);
  await expect(dziupla.locator('[data-dz-cards] [data-play="farma"]')).toHaveAttribute("href", "SowiaFarma/");
  const first = dziupla.locator("[data-dz-cards] .game-card").first();
  await expect(first.locator("[data-play]")).toHaveAttribute("href", "SowiaUcieczka/");
  // Nic nie wystaje poza szerokość telefonu.
  expect(await dziupla.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  // Półka: 3 miejsca, Monstera z Sowich Ogrodów na 1.; doniczka stoi dolną krawędzią na desce (uwaga D1a).
  await expect(dziupla.locator("[data-dz-shelf-slots] .dz-slot")).toHaveCount(3);
  const shelf = await dziupla.evaluate(() => ({
    slots: window.SowiaDziupla.shelf(),
    board: window.SowiaDziupla.board(),
  }));
  expect(shelf.slots[0].id).toBe("ogrody:monstera");
  expect(Math.abs(shelf.slots[0].canvas.bottom - shelf.board.top)).toBeLessThanOrEqual(1);
  expect(Math.abs(shelf.slots[0].pot.bottom - shelf.slots[0].canvasHeight)).toBeLessThanOrEqual(0.5);
  expect(shelf.slots[1].id).toBe(null);
  // Liście nie są ucinane krawędzią płótna (uwaga z 2026-11-29) — na półce i duża roślina na podłodze.
  expect(shelf.slots[0].touchesEdge).toBe(false);
  expect(await dziupla.evaluate(() => window.SowiaDziupla.plantTouchesEdge())).toBe(false);
  // Każda ze 106 roślinek półki (Ogrody, Łącz i Hoduj, Trójki, od F9 Farma) mieści się w płótnie o proporcjach miejsca
  // na półce.
  const clipped = await dziupla.evaluate(async () => {
    const plants = await import("./shared/dziupla/plants.js");
    const state = await import("./shared/dziupla/state.js");
    const context = {
      academy: { metrics: {} },
      feathers: new Set(),
      premium: new Set(),
      photos: new Set(),
      records: {},
    };
    const canvas = document.createElement("canvas");
    const box = document.querySelector("[data-dz-shelf-slots] canvas").getBoundingClientRect();
    canvas.width = Math.round(box.width);
    canvas.height = Math.round(box.height);
    const draw = canvas.getContext("2d", { willReadFrequently: true });
    const shapes = plants.plantShapesFor(draw);
    const bad = [];
    for (const { id } of state.shelfPlants(context)) {
      for (const time of [0, 1.3, 2.7]) {
        draw.clearRect(0, 0, canvas.width, canvas.height);
        plants.drawPotPlant(draw, shapes, id, {
          x: canvas.width / 2,
          bottom: canvas.height,
          scale: plants.fitPlantScale(canvas.width, canvas.height),
          stage: 5,
          time,
        });
        const data = draw.getImageData(0, 0, canvas.width, canvas.height).data;
        const opaque = (x, y) => data[(y * canvas.width + x) * 4 + 3] > 8;
        let edge = false;
        for (let y = 0; y < canvas.height && !edge; y += 1) edge = opaque(0, y) || opaque(canvas.width - 1, y);
        for (let x = 0; x < canvas.width && !edge; x += 1) edge = opaque(x, 0);
        if (edge && !bad.includes(id)) bad.push(id);
      }
    }
    return { count: state.shelfPlants(context).length, bad };
  });
  expect(clipped.count).toBe(106);
  expect(clipped.bad).toEqual([]);

  // Sówka: stuknięcie zmienia dymek; „Dekoruj” — zapowiedź; „Więcej” — powrót do zwykłego menu.
  const bubble = dziupla.locator("[data-dz-bubble]");
  const before = await bubble.textContent();
  await dziupla.locator("[data-dz-owl]").tap();
  await expect(bubble).not.toHaveText(before);
  // „Dekoruj” — Dekorator Dziupli (od D4): lista miejsc (5 na półce i 13 w pokoju).
  await dziupla.locator('[data-dz-nav="dekoruj"]').tap();
  const decor = dziupla.getByRole("dialog", { name: "Dekorator Dziupli" });
  await expect(decor).toBeVisible();
  await expect(decor.locator("[data-place], [data-place-locked]")).toHaveCount(18);
  await decor.locator("[data-sheet-close]").tap();
  await dziupla.locator('[data-dz-nav="wiecej"]').tap();
  const more = dziupla.getByRole("dialog", { name: "Więcej" });
  await expect(more.getByRole("link", { name: "Dawne menu z zakładkami" })).toHaveAttribute("href", "menu.html");
  await expect(more.getByRole("button", { name: "Sowi Butik" })).toBeVisible();
  await more.getByRole("button", { name: "Zamknij" }).last().tap();
  expect(errors).toEqual([]);
});

test("Doładuj Wypluffki: pakiety, karta i BLIK wyszarzone, dowód wpłaty dla Koziego Admina, warianty według kwoty, kolejka (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 500,
    doladowano: 500,
    wydano: 0,
    kupione: {},
  });
  const { page: dziupla, errors } = await openDziupla(page.context(), project);
  await page.close();
  await expect(dziupla.locator("[data-dz-saldo]")).toHaveText("500");

  async function pay(pack) {
    await dziupla.locator("[data-dz-topup]").tap();
    await dziupla.locator(`[data-pack="${pack}"]`).tap();
    await dziupla.locator("[data-topup-pay]").tap();
    // „Przetwarzanie płatności…” — stuknięcie pomija animację.
    await dziupla
      .locator("[data-topup-processing]")
      .tap()
      .catch(() => {});
  }

  // Kieszeń (550) — wariant głośny „HU HU!”. „+” przy liczniku — Doładuj (stuknięcie liczby otwiera Sowi Butik).
  await dziupla.locator("[data-dz-topup]").tap();
  const dialog = dziupla.getByRole("dialog", { name: "Doładuj Wypluffki" });
  await expect(dialog.locator("[data-pack]")).toHaveCount(6);
  await expect(dialog.locator('[data-pack="kieszen"]')).toContainText("NAJPOPULARNIEJSZE");
  await dialog.locator('[data-pack="kieszen"]').tap();
  await expect(dziupla.getByLabel(/Karta kredytowa/)).toBeDisabled();
  await expect(dziupla.getByLabel(/BLIK/)).toBeDisabled();
  await expect(dziupla.locator(".dz-method.is-disabled").first()).toContainText("Banki nie akceptują wypluffków");
  await expect(dziupla.getByLabel(/Hu-hu na kozę/)).toBeChecked();
  await dziupla.locator("[data-topup-pay]").tap();
  await dziupla
    .locator("[data-topup-processing]")
    .tap()
    .catch(() => {});
  const proof = dziupla.locator("[data-topup-proof]");
  await expect(proof).toBeVisible();
  await expect(proof).toHaveAttribute("data-scene", "glosny");
  await expect(proof.locator(".dz-topup-scene")).toContainText("HU HU!");
  // Od 2026-12-06 klepsydra przy statusie to rysowana ikonka (SVG), nie emoji ⏳.
  await expect(proof).toContainText("czeka na Koziego Admina");
  await expect(proof.locator("dd .dz-icon-svg.is-inline")).toHaveCount(1);
  await expect(proof).toContainText("Zrób zrzut ekranu i wyślij go Koziemu Adminowi");
  await expect(proof).not.toContainText("Koziego admin ");
  const code = (await proof.locator("[data-topup-code]").textContent()).trim();
  expect(code).toMatch(/^HU-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{2}$/);
  // Cały dowód wpłaty mieści się na ekranie telefonu w pionie (do zrzutu ekranu).
  const fits = await dziupla.evaluate(() =>
    innerHeight < 560 ? true : document.querySelector(".dz-topup").scrollHeight <= innerHeight + 1,
  );
  expect(fits).toBe(true);
  await expect
    .poll(() => readDoc(project, `sowiegry_wypluffki/portfel/wypluffki_prosby/${code}`))
    .toMatchObject({ kod: code, pakiet: "kieszen", kwota: 550, status: "czeka" });
  await proof.getByRole("button", { name: "Gotowe" }).tap();
  await expect(dziupla.locator(".dz-topup")).toHaveCount(0);

  // Garstka (100) — wariant cichy „Hu Hu” (uwaga W1f).
  await pay("garstka");
  await expect(proof).toHaveAttribute("data-scene", "cichy");
  await expect(proof.locator(".dz-topup-scene")).toContainText("Hu Hu");
  await expect(proof.locator(".dz-topup-scene")).not.toContainText("HU HU");
  await proof.getByRole("button", { name: "Gotowe" }).tap();

  // Trzecia prośba przechodzi, czwarta — kolejka pełna („Koza musi odpocząć”).
  await pay("worek");
  await expect(proof).toHaveAttribute("data-scene", "glosny");
  await proof.getByRole("button", { name: "Gotowe" }).tap();
  await dziupla.locator("[data-dz-topup]").tap();
  await expect(dziupla.locator(".dz-topup-queue")).toContainText("(3/3)");
  await dziupla.locator('[data-pack="humbak"]').tap();
  await dziupla.locator("[data-topup-pay]").tap();
  await expect(dziupla.getByRole("alert")).toHaveText(
    "Sowi Bank przetwarza Twoje poprzednie hu-hu. Koza musi odpocząć.",
  );
  await dziupla.getByRole("button", { name: "Zamknij" }).tap();
  expect(errors).toEqual([]);
});

test("Sowi Butik (2026-12-01): ruchy do trybu bez końca — zakup wielokrotny do zapasu, paragon z zapasem (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 300,
    doladowano: 300,
    wydano: 0,
    kupione: {},
  });
  const { page: dziupla, errors } = await openDziupla(page.context(), project);
  await page.close();
  await expect(dziupla.locator("[data-dz-saldo]")).toHaveText("300");
  await dziupla.locator("[data-dz-wypluffki]").tap();
  const shop = dziupla.getByRole("dialog", { name: "Sowi Butik" });
  await shop.getByRole("tab", { name: "Gry" }).tap();
  const tile = shop.locator('[data-tile="trojki:ruchy-5"]').last();
  await expect(tile.locator("[data-tile-stock]")).toHaveText("W zapasie: 0");
  for (const round of [1, 2]) {
    await tile.locator("[data-buy]").tap();
    const confirm = dziupla.getByRole("dialog", { name: "Kupić za Wypluffki?" });
    await expect(confirm).toContainText("+5 ruchów do trybu bez końca w Sowich Trójkach");
    await expect(confirm).not.toContainText("To tylko wygląd");
    await confirm.getByRole("button", { name: "Kup" }).tap();
    const receipt = dziupla.getByRole("dialog", { name: "Kupione!" });
    await expect(receipt.locator("[data-receipt-stock]")).toHaveText(String(round * 5));
    await receipt.getByRole("button", { name: "Hu-hu!" }).tap();
    // Zakup wielokrotny: przycisk „Kup” zostaje, zapas rośnie.
    await expect(tile.locator("[data-tile-stock]")).toHaveText(`W zapasie: ${round * 5}`);
    await expect(tile.locator("[data-buy]")).toBeEnabled();
  }
  await expect
    .poll(async () => readDoc(project, "sowiegry_wypluffki/portfel"))
    .toMatchObject({ saldo: 102, wydano: 198, zapasy: { "trojki:ruchy": 10 }, kupione: {} });
  expect(errors).toEqual([]);
});

test("Sowi Butik (W8): rzeczy Sowiej Farmy w zakładce „Gry” — nasiona Kalafiora kupowane wiele razy do zapasu (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 500,
    doladowano: 500,
    wydano: 0,
    kupione: {},
  });
  const { page: dziupla, errors } = await openDziupla(page.context(), project);
  await page.close();
  await dziupla.locator("[data-dz-wypluffki]").tap();
  const shop = dziupla.getByRole("dialog", { name: "Sowi Butik" });
  await shop.getByRole("tab", { name: "Gry" }).tap();
  // Od F9b (Farma zapisuje się w bazie) rzeczy Farmy są w sprzedaży: narzędzia, nasiona i nawóz.
  for (const id of ["farma:konewka-humbak", "farma:motyka-zlota", "farma:nawoz-wypluffkowy"]) {
    await expect(shop.locator(`[data-tile="${id}"]`).last()).toBeVisible();
  }
  // Osobna półka „Sowia Farma · Kopalnia” (K8 i klasy premium): mikstury, Packa obok Kapcia, bronie na wyprawy,
  // wyprawy klasami premium.
  const mineShelf = shop.locator('[data-shop-section="kopalnia"]');
  await expect(mineShelf.getByRole("heading", { name: "Sowia Farma · Kopalnia" })).toBeVisible();
  for (const id of ["farma:packa", "farma:kapec", "farma:mikstura-serduszek", "farma:klasa-astronautka"])
    await expect(mineShelf.locator(`[data-tile="${id}"]`)).toHaveCount(1);
  const tile = shop.locator('[data-tile="farma:nasiona-kalafior"]').last();
  await expect(tile.locator("[data-tile-stock]")).toHaveText("W zapasie: 0");
  for (const round of [1, 2]) {
    await tile.locator("[data-buy]").tap();
    const confirm = dziupla.getByRole("dialog", { name: "Kupić za Wypluffki?" });
    await confirm.getByRole("button", { name: "Kup" }).tap();
    const receipt = dziupla.getByRole("dialog", { name: "Kupione!" });
    await expect(receipt.locator("[data-receipt-stock]")).toHaveText(String(round * 10));
    await receipt.getByRole("button", { name: "Hu-hu!" }).tap();
    await expect(tile.locator("[data-tile-stock]")).toHaveText(`W zapasie: ${round * 10}`);
  }
  await expect
    .poll(async () => readDoc(project, "sowiegry_wypluffki/portfel"))
    .toMatchObject({ saldo: 102, zapasy: { "farma:nasiona-kalafior": 20 }, kupione: {} });
  expect(errors).toEqual([]);
});

test("Sowi Butik (W4): oferta dnia na tablicy, skórka za Wypluffki z paragonem, „Brakuje Ci…”, wyciąg, kantor i VIP (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 600,
    doladowano: 600,
    wydano: 0,
    kupione: {},
    ogloszenie: "Black Friday w Sowim Banku!",
  });
  const { page: dziupla, errors } = await openDziupla(page.context(), project);
  await page.close();
  await expect(dziupla.locator("[data-dz-saldo]")).toHaveText("600");

  // Ulotka oferty dnia na końcu tablicy (po kartach gier) → Butik z ofertą.
  const flyer = dziupla.locator("[data-dz-flyer]");
  await expect(flyer).toContainText("OFERTA DNIA −20%");
  await flyer.scrollIntoViewIfNeeded();
  await flyer.tap();
  const shop = dziupla.getByRole("dialog", { name: "Sowi Butik" });
  await expect(shop).toBeVisible();
  await expect(shop.locator("[data-shop-offer]")).toContainText(/kończy się za \d\d:\d\d:\d\d/);
  // Megafon przed ogłoszeniem — rysowana ikonka (od 2026-12-06 zamiast emoji 📣).
  await expect(shop.locator("[data-shop-announce]")).toHaveText("Black Friday w Sowim Banku!");
  await expect(shop.locator("[data-shop-announce] svg.dz-icon-svg")).toHaveCount(1);
  await expect(shop.getByRole("tab")).toHaveCount(4);
  expect(await dziupla.evaluate(() => document.querySelector(".dz-overlay").scrollWidth <= innerWidth)).toBe(true);

  // Kostium bez grafiki — „Wkrótce” (nie da się kupić rzeczy, której nie widać).
  await shop.getByRole("tab", { name: "Sówka" }).tap();
  await expect(shop.locator('[data-tile="stroj:pirat"] button')).toHaveText("Wkrótce");
  await expect(shop.locator('[data-tile="stroj:pirat"] button')).toBeDisabled();

  // Skórka Cukrowa Wata za Wypluffki: potwierdzenie → przetwarzanie → paragon → „Załóż teraz”.
  const tile = shop.locator('[data-tile="skorka:cukrowa-wata"]').last();
  const price = Number((await tile.locator("[data-buy]").textContent()).replace(/\D/g, ""));
  expect([239, 299]).toContain(price);
  await tile.locator("[data-buy]").tap();
  const confirm = dziupla.getByRole("dialog", { name: "Kupić za Wypluffki?" });
  await expect(confirm).toContainText("To tylko wygląd — w grach nic nie zmienia.");
  await confirm.getByRole("button", { name: "Kup" }).tap();
  const receipt = dziupla.getByRole("dialog", { name: "Kupione!" });
  await expect(receipt.locator("[data-receipt]")).toContainText("Paragon nr 0001");
  await expect(receipt).toContainText("VAT (Wypluffkowa Akcyza Tymczasowa)");
  await expect(receipt.locator("[data-receipt-saldo]")).toContainText(String(600 - price));
  await receipt.getByRole("button", { name: "Załóż teraz" }).tap();
  await expect
    .poll(async () => (await readDoc(project, "sowiegry/profil"))?.shop?.wyglad?.skorka)
    .toBe("skorka:cukrowa-wata");
  await expect.poll(async () => (await readDoc(project, "sowiegry_wypluffki/portfel")).saldo).toBe(600 - price);
  await expect(dziupla.locator("[data-dz-saldo]")).toHaveText(String(600 - price));
  await expect(shop.locator('[data-tile="skorka:cukrowa-wata"] [data-wear]').first()).toHaveText("Założone");

  // Za mało Wypluffków na Złotą skórkę → „Brakuje Ci … Może hu-hu na kozę?” → Nie teraz.
  await shop.locator('[data-tile="skorka:zlota"] [data-buy]').last().tap();
  const short = dziupla.getByRole("dialog", { name: "Za mało Wypluffków" });
  await expect(short).toContainText(/Brakuje Ci [\d\s ]+ Wypluffków\. Może hu-hu na kozę\?/);
  await short.getByRole("button", { name: "Nie teraz" }).tap();

  // Zakładka Wypluffki: VIP i wyciąg z konta (zakup skórki).
  await shop.getByRole("tab", { name: "Wypluffki" }).tap();
  await expect(shop.locator("[data-vip-card]")).toContainText("Płotka");
  // Rysunki poziomów VIP zamiast emoji (śledź — smukły i srebrny, nie ryba tropikalna).
  await expect(shop.locator('[data-vip-card] [data-vip-icon="sledz"]')).toHaveAttribute("aria-label", "Śledź");
  await shop.locator("[data-shop-history]").tap();
  const history = dziupla.getByRole("dialog", { name: "Wyciąg z konta" });
  await expect(history.locator('[data-history="zakup"]')).toContainText("Cukrowa Wata");
  await history.getByRole("button", { name: "Zamknij" }).last().tap();
  await shop.locator("[data-shop-kantor]").tap();
  await expect(dziupla.getByRole("dialog", { name: "Kantor Sowiego Banku" })).toContainText("Sowa ma zasady.");
  await dziupla.getByRole("button", { name: "Rozumiem" }).tap();
  await shop.locator("[data-sheet-close]").tap();
  await expect(shop).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Szafa (D3): gatunek za piórka, skórka widoczna na Sówce, „Bez skórki”; okienko „wpłynęło…” raz (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 550,
    doladowano: 1050,
    wydano: 500,
    kupione: { "skorka:cukrowa-wata": { at: 1, cena: 299 } },
    ostatnieDoladowanie: {
      kwota: 550,
      notka: "Najgłośniejsze hu-hu w tym tygodniu!",
      kod: "HU-AAAA-AA",
      at: 1_800_000_000_000,
    },
  });
  const { page: dziupla, errors } = await openDziupla(page.context(), project);
  await page.close();

  // „Sowi Bank: wpłynęło 550 Wypluffków!” z notką Koziego Admina — zapamiętane w profilu (od zadania 6.12 bez 🎉).
  const notice = dziupla.getByRole("dialog", { name: "Sowi Bank: wpłynęło 550 Wypluffków!" });
  await expect(notice).toContainText("Kozi Admin pisze: „Najgłośniejsze hu-hu w tym tygodniu!”");
  await notice.getByRole("button", { name: "Hu-hu!" }).tap();
  await expect
    .poll(async () => (await readDoc(project, "sowiegry/profil"))?.shop?.bank?.widziane)
    .toBe(1_800_000_000_000);

  await dziupla.evaluate(() => window.SowieAcademy.award("test:piorka", 0, 100, "Piórka do testu"));
  await dziupla.locator('[data-dz-nav="szafa"]').tap();
  const wardrobe = dziupla.getByRole("dialog", { name: "Szafa" });
  await expect(wardrobe.getByRole("tab")).toHaveCount(6);
  await wardrobe.locator('[data-tile="species:puszczyk"] [data-buy]').tap();
  await dziupla.getByRole("dialog", { name: "Kupić w Sowim Butiku?" }).getByRole("button", { name: "Kup" }).tap();
  await dziupla.getByRole("dialog", { name: "Kupione w Sowim Butiku!" }).getByRole("button", { name: "Hu-hu!" }).tap();
  await expect(wardrobe.locator('[data-tile="species:puszczyk"] [data-wear]')).toHaveText("Założone");
  await expect(wardrobe.locator("[data-wardrobe-look]")).toContainText("Puszczyk");

  // Skórka przykrywa gatunek: Cukrowa Wata (różowa) na podglądzie, potem „Bez skórki”.
  await wardrobe.getByRole("tab", { name: "Skórki" }).tap();
  await wardrobe.locator('[data-tile="skorka:cukrowa-wata"] [data-wear]').tap();
  await expect(wardrobe.locator("[data-wardrobe-look]")).toContainText("Skórka: Cukrowa Wata");
  await expect.poll(() => colorShare(dziupla, "[data-wardrobe-owl]", [246, 179, 209])).toBeGreaterThan(5);
  await wardrobe.locator('[data-wear-none="skorka"]').tap();
  await expect(wardrobe.locator('[data-wear-none="skorka"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => colorShare(dziupla, "[data-wardrobe-owl]", [246, 179, 209])).toBeLessThan(1);
  await expect
    .poll(async () => (await readDoc(project, "sowiegry/profil"))?.shop?.wyglad?.skorka, { timeout: 10_000 })
    .toBe(null);
  await wardrobe.locator("[data-sheet-close]").tap();

  // Ponowne wejście: okienko „wpłynęło…” już się nie pokazuje.
  const again = await openDziupla(dziupla.context(), project);
  await dziupla.close();
  await expect(again.page.locator("[data-dz-saldo]")).toHaveText("550");
  await again.page.waitForTimeout(500);
  await expect(again.page.getByRole("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
  expect(again.errors).toEqual([]);
});

test("Dekorator (D4): roślinka na 2. miejscu półki, dywan pusto i z powrotem, złote doniczki za Wypluffki (emulator)", async ({
  page,
}, testInfo) => {
  const project = uniqueProject(testInfo);
  await seedDoc(project, "sowiegry_wypluffki/portfel", {
    schemaVersion: 1,
    saldo: 1000,
    doladowano: 1000,
    wydano: 0,
    kupione: {},
  });
  const { page: dziupla, errors } = await openDziupla(page.context(), project);
  await page.close();
  await expect(dziupla.locator("[data-dz-saldo]")).toHaveText("1000");

  // Stuknięcie pustego miejsca na półce → wybór roślinki dla tego miejsca.
  await dziupla.locator('[data-dz-shelf-slots] [data-slot="polka-2"]').tap();
  const decor = dziupla.getByRole("dialog", { name: "Dekorator Dziupli" });
  await expect(decor.locator(".dz-decor-title")).toHaveText("Półka — miejsce 2");
  await expect(decor.locator('[data-tile="ogrody:monstera"] [data-pick]')).toHaveText("Postaw");
  // Kłódka rysowana (od 2026-12-06 — jak w Sowim Butiku, bez emoji).
  await expect(decor.locator('[data-tile="ogrody:palma"] .dz-tile-rarity .dz-icon-svg.is-inline')).toHaveCount(1);
  await expect(decor.locator('[data-tile="ogrody:palma"]')).not.toContainText("🔒");
  await decor.locator('[data-tile="ogrody:monstera"] [data-pick]').tap();
  await expect(decor.locator('[data-tile="ogrody:monstera"] [data-pick]')).toHaveText("Stoi tu");
  await expect.poll(() => dziupla.evaluate(() => window.SowiaDziupla.shelf()[1].id)).toBe("ogrody:monstera");
  await expect
    .poll(async () => (await readDoc(project, "sowiegry/profil"))?.dziupla?.placed?.["polka-2"])
    .toBe("ogrody:monstera");

  // Lista miejsc: 2. miejsce z Monsterą, 4. i 5. zablokowane; Dywan → Pusto → Przywróć domyślne; „W kózki” — Wkrótce.
  await decor.locator("[data-decor-back]").tap();
  await expect(decor.locator('[data-place="polka-2"]')).toContainText("Monstera");
  await expect(decor.locator('[data-place-locked="polka-4"]')).toContainText("5. poziom Sowiej Akademii");
  await decor.locator('[data-place="dywan"]').tap();
  await expect(decor.locator('[data-tile="dywan:rozowy"] [data-pick]')).toHaveText("Stoi tu");
  await expect(decor.locator('[data-tile="dywan:kozki"] button')).toHaveText("Wkrótce");
  await decor.locator("[data-pick-empty]").tap();
  await expect.poll(() => dziupla.evaluate(() => window.SowiaDziupla.placed().dywan)).toBe(null);
  await expect(dziupla.locator("[data-dz-rug]")).toBeEmpty();
  await decor.locator("[data-pick-default]").tap();
  await expect.poll(() => dziupla.evaluate(() => window.SowiaDziupla.placed().dywan)).toBe("dywan:rozowy");

  // Złote doniczki — Premium: zakup jak w Sowim Butiku → „Postaw teraz”.
  await decor.locator("[data-decor-back]").tap();
  await decor.locator('[data-place="doniczki"]').tap();
  await expect(decor.locator(".dz-shop-section h3", { hasText: "Premium" }).locator(".dz-icon-svg")).toHaveCount(1);
  await decor.locator('[data-tile="dziupla:doniczki-zlote"] [data-buy-premium]').tap();
  await dziupla.getByRole("dialog", { name: "Kupić za Wypluffki?" }).getByRole("button", { name: "Kup" }).tap();
  const receipt = dziupla.getByRole("dialog", { name: "Kupione!" });
  await expect(receipt.locator("[data-receipt]")).toContainText("Złote doniczki");
  await receipt.getByRole("button", { name: "Postaw teraz" }).tap();
  await expect.poll(() => dziupla.evaluate(() => window.SowiaDziupla.placed().doniczki)).toBe("dziupla:doniczki-zlote");
  await expect(decor.locator('[data-tile="dziupla:doniczki-zlote"] [data-pick]')).toHaveText("Stoi tu");
  await decor.locator("[data-sheet-close]").tap();
  await expect(decor).toHaveCount(0);
  expect(errors).toEqual([]);
});
