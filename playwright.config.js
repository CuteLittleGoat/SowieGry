// Konfiguracja testów przeglądarkowych (Playwright, tylko Chromium): projekt „desktop-chromium” dla testów
// w tests/e2e/ i pięć profili telefonów dla tests/e2e/telefon/. Serwer stron: npm run serve (port 4173); testy
// biegną na emulatorze Firestore (npm run test:e2e), nigdy na produkcyjnej bazie.
const { defineConfig, devices } = require("@playwright/test");

// Profile telefonów (Analiza 3, E0.2) — wszystkie w Chromium. Decyzja właściciela 2026-11-29: bez optymalizacji
// i osobnych testów pod iOS i Safari (silnik WebKit). Profile iPhone'ów zostają jako rozmiary ekranów: najmniejszy
// telefon (320×568), średni i telefon obrócony poziomo.
const PHONE_PROFILES = [
  { id: "iphone-se", device: devices["iPhone SE"] },
  { id: "iphone-13", device: devices["iPhone 13"] },
  { id: "pixel-7", device: devices["Pixel 7"] },
  {
    id: "android-360x800",
    device: {
      userAgent:
        "Mozilla/5.0 (Linux; Android 14; SM-A145R) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36",
      viewport: { width: 360, height: 800 },
      screen: { width: 360, height: 800 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    },
  },
  { id: "iphone-13-poziomo", device: devices["iPhone 13 landscape"] },
];

// Chromium z innego miejsca niż pobrane przez Playwrighta — tylko lokalnie i tylko jawnie (kontener, w którym są
// przeglądarki dla innej wersji Playwrighta niż przypięta w package.json). W CI zmienna nie jest ustawiana.
const chromiumPath = process.env.CI ? "" : process.env.SOWIE_CHROMIUM || "";
const chromiumLaunch = chromiumPath ? { launchOptions: { executablePath: chromiumPath } } : {};

// Część testów, np. „1/2” (CI dzieli je na dwa równoległe zadania); bez zmiennej — wszystkie.
const [part, parts] = (process.env.E2E_SHARD || "").split("/").map(Number);
const shard = part && parts ? { current: part, total: parts } : null;

const phoneProjects = PHONE_PROFILES.map((profile) => ({
  name: `telefon-${profile.id}-chromium`,
  testDir: "./tests/e2e/telefon",
  use: { ...profile.device, browserName: "chromium", ...chromiumLaunch },
}));

module.exports = defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  shard,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    // Service worker (PWA) wyłączony w testach — nie przechwytuje żądań; testy PWA włączają go jawnie.
    serviceWorkers: "block",
  },
  projects: [
    // Testy obecnych (starych) gier zostają na desktopowym Chromium.
    {
      name: "desktop-chromium",
      testIgnore: "**/telefon/**",
      use: { ...devices["Desktop Chrome"], ...chromiumLaunch },
    },
    // Nowe testy biegną od początku na profilach telefonów.
    ...phoneProjects,
  ],
  webServer: {
    command: "npm run serve",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
