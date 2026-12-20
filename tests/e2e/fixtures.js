// Wspólne fikstury testów e2e.
// Bezpiecznik: żaden test nie może połączyć się z produkcyjnym Firestore (projekt współdzielony).
// Każde żądanie do usług Google Firebase jest przerywane, a test kończy się błędem.
// SDK Firebase 12.19.0 jest podawane z node_modules/firebase (pliki identyczne z gstatic),
// więc testy nie zależą od sieci ani CDN.
const path = require("node:path");
const base = require("@playwright/test");

const SDK_ROUTE = "https://www.gstatic.com/firebasejs/12.19.0/*.js";
const SDK_DIR = path.join(__dirname, "..", "..", "node_modules", "firebase");
const DEVICE_KEY = "sowiegry:urzadzenie";

// SDK Firebase z node_modules zamiast z gstatic, a każde żądanie do produkcyjnych usług Google przerwane i zapisane.
async function blockProduction(context, blocked) {
  await context.route(SDK_ROUTE, (route) =>
    route.fulfill({
      path: path.join(SDK_DIR, path.basename(new URL(route.request().url()).pathname)),
      contentType: "text/javascript; charset=utf-8",
      headers: { "Access-Control-Allow-Origin": "*" },
    }),
  );
  await context.route(
    (url) => PRODUCTION_HOSTS.test(url.hostname),
    (route) => {
      blocked.push(route.request().url());
      return route.abort();
    },
  );
}

const PRODUCTION_HOSTS = /(^|\.)(firestore|firebaseinstallations|identitytoolkit|securetoken)\.googleapis\.com$/;

// Zapamiętane odblokowanie urządzenia (jak po wpisaniu hasła) z unikalnym identyfikatorem urządzenia.
async function unlockDevice(context) {
  await context.addInitScript((key) => {
    if (localStorage.getItem(key)) return;
    const id = `d-${Math.random().toString(36).slice(2, 8).padEnd(6, "0")}`;
    localStorage.setItem(key, JSON.stringify({ unlocked: true, deviceId: id }));
  }, DEVICE_KEY);
}

// Nowy kontekst przeglądarki = „drugie urządzenie” (własny localStorage i IndexedDB).
async function newDevice(browser, contextOptions = {}, { unlocked = true } = {}) {
  const context = await browser.newContext(contextOptions);
  const blocked = [];
  await blockProduction(context, blocked);
  if (unlocked) await unlockDevice(context);
  return { context, blocked };
}

// Czeka, aż SowieCloud na stronie będzie gotowe (do 20 s).
async function waitForCloud(page) {
  await page.waitForFunction(() => window.SowieCloud?.isReady?.() === true, null, { timeout: 20_000 });
}

// Telefon: przejście do innej aplikacji / blokada ekranu i powrót (visibilitychange).
async function setVisibility(page, state) {
  await page.evaluate((next) => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => next });
    Object.defineProperty(document, "hidden", { configurable: true, get: () => next === "hidden" });
    document.dispatchEvent(new Event("visibilitychange"));
  }, state);
}

// Przesunięcie palcem od `from` do `to` (px w oknie): zdarzenia wskaźnika wysłane w jednym kroku strony do elementu
// pod punktem startu — jak prawdziwy palec. Swipe musi się zmieścić w 200 ms (shared/engine/input.js), a ruch myszy
// Playwrighta krok po kroku trwa pod obciążeniem (równoległe testy) nawet 250 ms — gra słusznie uznaje go wtedy
// za przeciąganie, a nie przesunięcie.
async function swipe(page, from, to, steps = 4) {
  await page.evaluate(
    ({ start, end, count }) => {
      const target = document.elementFromPoint(start.x, start.y);
      const send = (type, x, y) =>
        target.dispatchEvent(
          new PointerEvent(type, {
            pointerId: 9,
            pointerType: "touch",
            isPrimary: true,
            bubbles: true,
            cancelable: true,
            clientX: x,
            clientY: y,
          }),
        );
      send("pointerdown", start.x, start.y);
      for (let step = 1; step <= count; step += 1) {
        send("pointermove", start.x + ((end.x - start.x) * step) / count, start.y + ((end.y - start.y) * step) / count);
      }
      send("pointerup", end.x, end.y);
    },
    { start: from, end: to, count: steps },
  );
}

// Zbiera błędy strony: wyjątki, błędy konsoli i odpowiedzi HTTP ≥ 400 (bez favicon.ico) — test sprawdza pustą listę.
function watchErrors(page) {
  const errors = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const text = message.text();
    if (!text.includes("favicon.ico")) errors.push(`console: ${text}`);
  });
  page.on("response", (response) => {
    if (response.status() < 400 || response.url().includes("favicon.ico")) return;
    errors.push(`http ${response.status()}: ${response.url()}`);
  });
  return errors;
}

const test = base.test.extend({
  // false = urządzenie bez zapamiętanego hasła (testy ekranu „Hasło sowy”).
  odblokowane: [true, { option: true }],
  productionRequests: [
    async ({ context, odblokowane }, use) => {
      const blocked = [];
      await blockProduction(context, blocked);
      if (odblokowane) await unlockDevice(context);
      await use(blocked);
      base.expect(blocked, "test próbował połączyć się z produkcyjnym Firestore").toEqual([]);
    },
    { auto: true },
  ],
});

module.exports = {
  test,
  expect: base.expect,
  blockProduction,
  unlockDevice,
  newDevice,
  waitForCloud,
  setVisibility,
  swipe,
  watchErrors,
  DEVICE_KEY,
};
