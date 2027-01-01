// Zrzuty z Sowiej Farmy na planszę w wersji demo (demo.html): prawdziwa gra w Chromium z Playwrighta, ekran telefonu
// 360 × 640 w podwójnej gęstości → assets/demo/farma-<nazwa>.webp (720 × 1280). Gra działa w pamięci strony
// (`?cloud=memory`), więc nic nie trafia do bazy; pliki podaje mały serwer z tego skryptu. Uruchomienie:
//   node scripts/farma-zrzuty-demo.cjs              — wszystkie zrzuty
//   node scripts/farma-zrzuty-demo.cjs pole las     — tylko podane
// Pliki o tej samej nazwie zostają w pamięci PWA, więc po podmianie zrzutu podnieś VERSION w sw.js.
// SOWIE_CHROMIUM=<ścieżka> — Chromium spoza Playwrighta (jak w playwright.config.js, tylko lokalnie).
const fs = require("fs");
const http = require("http");
const path = require("path");
const { chromium } = require("@playwright/test");

const ROOT = path.join(__dirname, "..");
const TARGET = path.join(ROOT, "assets", "demo");
const VIEWPORT = { width: 360, height: 640 };
const QUALITY = 0.82;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
};

// Ustawienie farmy przed zdjęciem — funkcje działają w przeglądarce, na hakach testowych `window.SowiaFarma`.
const SCENES = {
  // Pole pełne dojrzałych roślin, Sówka na ścieżce.
  pole() {
    const F = window.SowiaFarma;
    F.focus(8, 14);
  },
  // Ulica Sowiogrodu z mieszkańcami.
  miasto() {
    const F = window.SowiaFarma;
    F.enter("miasto");
    F.focus(12, 6);
  },
  // Zagroda z roślinkami-zwierzątkami.
  zagroda() {
    const F = window.SowiaFarma;
    F.focus(21, 20);
  },
  // Las za farmą z runem.
  las() {
    const F = window.SowiaFarma;
    F.forestMorning();
    F.enter("las");
  },
  // Wyprawa do kopalni.
  kopalnia() {
    const F = window.SowiaFarma;
    F.enterMine();
    F.closeSheet();
    F.mineStart("poszukiwaczka");
    F.hold(true);
  },
};

// Rozbudowana farma z lata: duże pole, ogród i Zagroda pełne roślin (wspólny początek każdego zdjęcia).
async function prepareFarm() {
  const { PLANTS } = await import("/SowiaFarma/data/plants.js");
  const F = window.SowiaFarma;
  F.closeSheet();
  F.setDay(36);
  F.setMoney(12500);
  for (const [id, level] of [
    ["pole", 2],
    ["ogrod", 2],
    ["dom", 3],
    ["szklarnia", 1],
    ["plot", 2],
    ["zagroda", 3],
  ])
    F.setLevel(id, level);
  const { areas } = F.state();
  for (const [areaId, place] of [
    ["pole", "pole"],
    ["ogrod", "ogrod"],
    ["zagroda", "zagroda"],
  ]) {
    const plants = PLANTS.filter((plant) => plant.place === place);
    const { w, tiles } = areas[areaId];
    tiles.forEach((tile, index) => {
      // Rzędami: w jednym rzędzie jedna roślina, większość dojrzała.
      const plant = plants[(areaId === "zagroda" ? index : Math.floor(index / w)) % plants.length];
      F.setTile(areaId, index, {
        t: areaId === "zagroda" ? tile.t : "grzadka",
        plant: plant.id,
        age: index % 5 === 3 ? Math.ceil(plant.days / 2) : plant.days,
        wet: 1,
      });
    });
  }
}

const startServer = () =>
  new Promise((resolve) => {
    const server = http.createServer((request, response) => {
      const name = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
      const file = path.join(ROOT, name.endsWith("/") ? `${name}index.html` : name);
      if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file)) return response.writeHead(404).end();
      response.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
      return response.end(fs.readFileSync(file));
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });

(async () => {
  const wanted = process.argv.slice(2);
  const names = Object.keys(SCENES).filter((name) => !wanted.length || wanted.includes(name));
  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  const executablePath = process.env.SOWIE_CHROMIUM || undefined;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  fs.mkdirSync(TARGET, { recursive: true });
  // Każde zdjęcie to osobna, świeża farma — wszystkie naraz.
  await Promise.all(
    names.map(async (name) => {
      const context = await browser.newContext({
        viewport: VIEWPORT,
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        serviceWorkers: "block",
      });
      // Gra w pamięci nie potrzebuje sieci — nic poza plikami gry się nie wczytuje.
      await context.route(
        (url) => url.origin !== base && url.protocol.startsWith("http"),
        (route) => route.abort(),
      );
      await context.addInitScript(() =>
        localStorage.setItem("sowiegry:urzadzenie", JSON.stringify({ unlocked: true, deviceId: "d-zrzuty" })),
      );
      const page = await context.newPage();
      page.on("pageerror", (error) => console.error(`${name}: błąd strony:`, error.message));
      await page.goto(`${base}/SowiaFarma/?cloud=memory&ziarno=f-zrzuty-demo&poranek=0`);
      await page.waitForFunction(() => window.SowiaFarma?.ready?.() && window.SowiaFarma.atlasReady(), null, {
        timeout: 60_000,
      });
      await page.evaluate(prepareFarm);
      await page.evaluate(SCENES[name]);
      await page.evaluate(() => window.SowiaFarma.settle());
      // Dymki gry znikają same; zdjęcie ma pokazać samą grę.
      await page.waitForTimeout(1500);
      await page.addStyleTag({ content: ".sowie-toast-chip, .sowie-slow-banner { display: none !important; }" });
      const shot = (await page.screenshot()).toString("base64");
      const webp = await page.evaluate(
        async ({ shot, quality }) => {
          const image = new Image();
          image.src = `data:image/png;base64,${shot}`;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = image.width;
          canvas.height = image.height;
          canvas.getContext("2d").drawImage(image, 0, 0);
          return canvas.toDataURL("image/webp", quality).split(",")[1];
        },
        { shot, quality: QUALITY },
      );
      const data = Buffer.from(webp, "base64");
      fs.writeFileSync(path.join(TARGET, `farma-${name}.webp`), data);
      console.log(`farma-${name}.webp: ${(data.length / 1024).toFixed(0)} KB`);
      await context.close();
    }),
  );
  await browser.close();
  server.close();
})();
