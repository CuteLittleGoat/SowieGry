// Sowia Farma — obrazek z grafikami etapu F3 (Analiza 8, rozdz. 19: „najpierw obrazek do akceptacji”; zaakceptowany
// przez właściciela 2026-11-30, potem dopisany Kalafior — roślina premium). Chromium z Playwrighta rysuje na płótnie TYMI SAMYMI funkcjami co gra (SowiaFarma/render/ground.js, render/art/*.js):
// całą mapę farmy (na start i po rozbudowie), wszystkie rośliny pola i ogrodu na etapach 0–4 z obrazkiem plonu,
// podłoże i grządki, płoty, dom, szklarnię, obiekty i urządzenia. Pliki gry podaje przeglądarce `page.route` prosto
// z dysku (bez serwera i bez bazy). Uruchomienie:
//   node scripts/farma-grafiki.cjs [zrzut-telefonu.png …]   → Uzyte_Grafiki/farma_grafiki_F3.png
// Zrzuty z telefonu (opcjonalne) trafiają do części „W grze”. Grafiki zaakceptowane przez właściciela 2026-11-30.
// SOWIE_CHROMIUM=<ścieżka> — Chromium spoza Playwrighta (jak w playwright.config.js, tylko lokalnie).
const fs = require("fs");
const path = require("path");
const { chromium } = require("@playwright/test");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "Uzyte_Grafiki", "farma_grafiki_F3.png");
const HOST = "http://farma.grafiki";
const TYPES = { ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png" };

// Rysuje obrazek pomocniczy grafik Farmy (PNG) w przeglądarce Playwright.
async function main() {
  const shots = process.argv.slice(2).map((file) => fs.readFileSync(file).toString("base64"));
  const executablePath = process.env.SOWIE_CHROMIUM || undefined;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  const page = await browser.newPage();
  page.on("pageerror", (error) => console.error("Błąd strony:", error.message));
  await page.route(`${HOST}/**`, (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === "/") {
      return route.fulfill({
        contentType: "text/html",
        body: `<!doctype html><meta charset="utf-8"><style>
          @font-face { font-family: Fredoka; font-weight: 500; src: url(/assets/fonts/fredoka-500.woff2); }
          @font-face { font-family: Fredoka; font-weight: 700; src: url(/assets/fonts/fredoka-700.woff2); }
          body { margin: 0; font-family: Fredoka; }</style><body>.</body>`,
      });
    }
    const file = path.join(ROOT, decodeURIComponent(url.pathname));
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({
      contentType: TYPES[path.extname(file)] || "application/octet-stream",
      body: fs.readFileSync(file),
    });
  });
  await page.goto(`${HOST}/`);
  const data = await page.evaluate(drawSheet, { shots });
  fs.writeFileSync(OUT, Buffer.from(data, "base64"));
  await browser.close();
  console.log(`Zapisano ${path.relative(ROOT, OUT)}`);
}

// Rysowanie arkusza — działa w przeglądarce (funkcja przekazana do page.evaluate).
async function drawSheet({ shots }) {
  await document.fonts.load("700 40px Fredoka");
  await document.fonts.load("500 20px Fredoka");
  const { FARM } = await import("/SowiaFarma/data/maps.js");
  const { PLANTS, plantById, stageOf } = await import("/SowiaFarma/data/plants.js");
  const { defaultState } = await import("/SowiaFarma/state.js");
  const { syncAreas, tilesOf } = await import("/SowiaFarma/sim/areas.js");
  const { isReady } = await import("/SowiaFarma/sim/actions.js");
  const { areaTop } = await import("/SowiaFarma/world/tilemap.js");
  const { createCropPainter } = await import("/SowiaFarma/render/crops.js");
  const art = await import("/SowiaFarma/render/art/plants.js");
  const g = await import("/SowiaFarma/render/ground.js");

  const W = 2400;
  const INK = "#3b2f4a";
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = 5200;
  const c = canvas.getContext("2d");
  c.fillStyle = "#fdf3e1";
  c.fillRect(0, 0, canvas.width, canvas.height);
  const crops = createCropPainter();

  function text(value, x, y, size = 22, weight = 500, color = INK, align = "left") {
    c.fillStyle = color;
    c.font = `${weight} ${size}px Fredoka, sans-serif`;
    c.textAlign = align;
    c.textBaseline = "alphabetic";
    c.fillText(value, x, y);
  }
  /** Napis w jednej albo dwóch linijkach (dzieli na spacji, gdy nie mieści się w `width`). */
  function label(value, x, y, size, weight, width, align = "center", color = INK) {
    c.font = `${weight} ${size}px Fredoka, sans-serif`;
    const words = value.split(" ");
    if (words.length > 1 && c.measureText(value).width > width) {
      const half = Math.ceil(words.length / 2);
      text(words.slice(0, half).join(" "), x, y, size, weight, color, align);
      text(words.slice(half).join(" "), x, y + size * 1.1, size, weight, color, align);
      return;
    }
    text(value, x, y, size, weight, color, align);
  }
  function heading(letter, title, note, y) {
    text(`${letter} — ${title}`, 50, y, 40, 700);
    if (note) text(note, 50, y + 36, 22, 500, "#6b5f7a");
  }
  function card(x, y, w, h, fill = "#ffffff") {
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, 24);
    c.fillStyle = fill;
    c.shadowColor = "rgba(59, 47, 74, 0.12)";
    c.shadowBlur = 18;
    c.shadowOffsetY = 6;
    c.fill();
    c.restore();
  }
  /** Rysuje w jednostkach kafelka: (x, y) — lewy górny róg kafelka (0, 0) w pikselach, `unit` — px na kafelek. */
  function inTiles(x, y, unit, draw) {
    c.save();
    c.setTransform(unit, 0, 0, unit, x, y);
    draw();
    c.restore();
  }

  // ---------- Stan farmy do map: na start i po rozbudowie ----------
  function farmState(levels, fill) {
    const state = defaultState("grafiki-f3");
    Object.assign(state.levels, levels);
    syncAreas(state);
    fill(state);
    return state;
  }
  const fieldPlants = PLANTS.filter((plant) => plant.place === "pole");
  const gardenPlants = PLANTS.filter((plant) => plant.place === "ogrod");
  const startState = farmState({}, (state) => {
    tilesOf(state.areas.pole).forEach((tile, index) => {
      if (tile.t !== "trawa") return;
      if (index % 5 === 4) return;
      Object.assign(tile, { t: "grzadka", plant: "rzodkiewka", age: index % 4, wet: index % 3 ? 1 : 0 });
    });
  });
  const bigState = farmState(
    { pole: 3, ogrod: 2, szklarnia: 3, dom: 4, antena: 1, plot: 3, skrzynka: 1, kompostownik: 1, beczka: 1 },
    (state) => {
      tilesOf(state.areas.pole).forEach((tile, index) => {
        const plant = fieldPlants[index % fieldPlants.length];
        Object.assign(tile, {
          t: "grzadka",
          plant: plant.id,
          age: 1 + ((index * 7) % (plant.days + 1)),
          wet: index % 4 ? 1 : 0,
        });
        if (index % 13 === 6) Object.assign(tile, { plant: null, obj: `zraszacz:${1 + (index % 4)}` });
        if (index % 17 === 9) Object.assign(tile, { plant: null, obj: `strach:${1 + (index % 4)}` });
      });
      tilesOf(state.areas.ogrod).forEach((tile, index) => {
        const plant = gardenPlants[index % gardenPlants.length];
        Object.assign(tile, { t: "grzadka", plant: plant.id, age: plant.days, wet: 1 });
      });
    },
  );

  function drawMap(x, y, unit, state, title) {
    card(x - 16, y - 16, FARM.w * unit + 32, FARM.h * unit + 70);
    c.save();
    c.beginPath();
    c.roundRect(x, y, FARM.w * unit, FARM.h * unit, 14);
    c.clip();
    inTiles(x, y, unit, () => {
      g.drawTerrain(c, FARM, state, 0, 0, FARM.w - 1, FARM.h - 1, 0);
      for (const building of FARM.buildings) g.drawBuilding(c, building, state);
      for (const object of FARM.objects.filter((item) => !item.requires || state.levels[item.requires]))
        g.drawObject(c, object, { mail: object.kind === "mailbox" });
      for (const [tx, ty] of FARM.trees) g.drawTree(c, tx, ty);
      const rows = [];
      for (const [areaId, origin] of Object.entries(FARM.areas)) {
        const area = state.areas[areaId];
        const top = areaTop(FARM, state, areaId);
        tilesOf(area).forEach((tile, index) =>
          rows.push({ areaId, tile, x: origin.x + (index % area.w), y: top + Math.floor(index / area.w) }),
        );
      }
      rows.sort((a, b) => a.y - b.y || a.x - b.x);
      for (const item of rows) g.drawAreaTile(c, item.x, item.y, item.tile);
      for (const { tile, x: tx, y: ty, areaId } of rows) {
        if (tile.obj) g.drawDevice(c, tx, ty, tile.obj, 0.35);
        if (tile.plant) {
          crops.draw(c, tile.plant, stageOf(plantById(tile.plant), tile.age || 0), tx, ty, unit, 1);
          g.drawPlantBadges(c, state, areaId, tile, tx, ty, 0, isReady(tile));
        }
      }
    });
    c.restore();
    text(title, x + (FARM.w * unit) / 2, y + FARM.h * unit + 42, 24, 700, INK, "center");
  }

  // ---------- Nagłówek ----------
  text("Sowia Farma — grafiki F3 (zaakceptowane 2026-11-30)", 50, 80, 56, 700);
  text(
    "Rysunki z kodu gry (te same funkcje, którymi gra rysuje farmę) · styl makiety A: zaokrąglone kształty, ciemny kontur, połysk",
    52,
    122,
    24,
    500,
    "#6b5f7a",
  );

  // ---------- A — mapa i zrzuty z telefonu ----------
  let y = 200;
  heading(
    "A",
    "Farma w grze",
    shots.length
      ? "Z lewej zrzuty z telefonu, z prawej cała mapa 18 × 26 kafelków: na start i po rozbudowie"
      : "Cała mapa 18 × 26 kafelków: na start (zarośnięta szklarnia, stary płotek) i po rozbudowie",
    y,
  );
  y += 80;
  let x = 66;
  const phoneW = 400;
  for (const shot of shots.slice(0, 2)) {
    const image = new Image();
    image.src = `data:image/png;base64,${shot}`;
    await image.decode();
    const phoneH = Math.round((phoneW * image.height) / image.width);
    c.save();
    c.beginPath();
    c.roundRect(x - 10, y - 10, phoneW + 20, phoneH + 20, 40);
    c.fillStyle = INK;
    c.fill();
    c.beginPath();
    c.roundRect(x, y, phoneW, phoneH, 30);
    c.clip();
    c.drawImage(image, x, y, phoneW, phoneH);
    c.restore();
    x += phoneW + 40;
  }
  const unit = 36;
  drawMap(x + 16, y + 16, unit, startState, "Na start");
  drawMap(x + FARM.w * unit + 80, y + 16, unit, bigState, "Po rozbudowie (pole 10 × 8, murek, oranżeria)");
  y += FARM.h * unit + 130;

  // ---------- B — rośliny ----------
  heading(
    "B",
    "Rośliny pola i ogrodu",
    "Etapy: nasionko · kiełek · młoda · prawie gotowa (pąki, zielone owoce) · gotowa — i plon (plecak, targ)",
    y,
  );
  y += 90;
  const list = PLANTS.filter((plant) => art.hasArt(plant.id));
  const columns = 3;
  const perColumn = Math.ceil(list.length / columns);
  const tile = 66;
  const cell = 96;
  const rowH = 112;
  const columnW = 150 + cell * 6 + 20;
  for (let column = 0; column < columns; column += 1) {
    const cx = 40 + column * (columnW + 18);
    card(cx, y, columnW, perColumn * rowH + 20);
  }
  list.forEach((plant, index) => {
    const column = Math.floor(index / perColumn);
    const row = index % perColumn;
    const cx = 40 + column * (columnW + 18);
    const cy = y + 10 + row * rowH;
    label(plant.name, cx + 20, cy + rowH / 2 - (plant.name.length > 13 ? 8 : 0), 21, 700, 125, "left");
    text(
      `${plant.place === "pole" ? "pole" : "ogród"}${plant.unlock.premium ? " · premium" : ""}`,
      cx + 20,
      cy + rowH / 2 + (plant.name.length > 13 ? 40 : 28),
      16,
      plant.unlock.premium ? 700 : 500,
      plant.unlock.premium ? "#9b6ddb" : "#8a7f99",
    );
    for (let stage = 0; stage <= 4; stage += 1) {
      const tx = cx + 150 + stage * cell + (cell - tile) / 2;
      const ty = cy + rowH - tile - 12;
      inTiles(tx, ty, tile, () => g.drawAreaTile(c, 0, 0, { t: "grzadka", wet: stage === 1 ? 1 : 0 }));
      art.paintFarmPlant(c, plant, stage, tx + tile / 2, ty + tile * 0.8, tile, false);
    }
    const px = cx + 150 + 5 * cell + cell / 2;
    const py = cy + rowH / 2 + 4;
    c.beginPath();
    c.arc(px, py, 40, 0, Math.PI * 2);
    c.fillStyle = "#fff6e3";
    c.fill();
    art.paintProduce(c, plant.id, px, py, 76);
  });
  y += perColumn * rowH + 70;

  // ---------- C — podłoże, płoty ----------
  heading(
    "C",
    "Podłoże, grządki i płoty",
    "Trawa z kępkami i kwiatkami, ścieżka, kamień i pieniek (usuwa motyka), grządka sucha, mokra i z nawozami",
    y,
  );
  y += 80;
  card(40, y, W - 80, 300);
  const groundTiles = [
    ["trawa", { t: "trawa" }],
    ["kamień", { t: "kamien" }],
    ["pieniek", { t: "pien" }],
    ["sucha", { t: "grzadka" }],
    ["mokra", { t: "grzadka", wet: 1 }],
    ["kompost", { t: "grzadka", fert: "kompost" }],
    ["trzyma wodę", { t: "grzadka", fert: "wodny", wet: 2 }],
    ["Złoty nawóz", { t: "grzadka", fert: "zloty" }],
  ];
  const groundUnit = 110;
  groundTiles.forEach(([name, tileData], index) => {
    const tx = 70 + index * (groundUnit + 26);
    inTiles(tx, y + 40, groundUnit, () => {
      c.fillStyle = g.COLORS.grass;
      c.fillRect(0, 0, 1, 1);
      g.drawAreaTile(c, 0, 0, tileData);
    });
    text(name, tx + groundUnit / 2, y + 40 + groundUnit + 34, 20, 500, INK, "center");
  });
  // Płoty — cztery poziomy (kawałek 3 kafelków z bramą do Lasu na pierwszym).
  const fenceUnit = 62;
  ["Stary płotek", "Płot z patyków", "Wiklina z dzwonkami", "Kamienny murek"].forEach((name, level) => {
    const fx = 1180 + (level % 2) * 590;
    const fy = y + 20 + Math.floor(level / 2) * 135;
    inTiles(fx, fy, fenceUnit, () => {
      c.beginPath();
      c.roundRect(0, 0, 6, 1.15, 0.2);
      c.fillStyle = g.COLORS.grass;
      c.fill();
      c.clip();
      g.drawFence(c, { fenceY: 0.1, gateX: level === 0 ? 2 : -5 }, { levels: { plot: level } }, 0, 5);
    });
    text(name, fx + 6 * fenceUnit + 16, fy + 44, 20, 700);
  });
  y += 340;

  // ---------- D — budynki ----------
  heading(
    "D",
    "Dom i szklarnia",
    "Dom rośnie z rozbudową (antena, zioła kuchni, okno strychu, oranżeria) · szklarnia: ruina → naprawiona → z wiatrowskazem",
    y,
  );
  y += 80;
  card(40, y, W - 80, 380);
  const buildingUnit = 62;
  const house = FARM.buildings.find((item) => item.id === "dom");
  const greenhouse = FARM.buildings.find((item) => item.id === "szklarnia");
  const buildings = [
    [house, { dom: 0 }, "Chatka (na start)"],
    [house, { dom: 4, antena: 1 }, "Po rozbudowie"],
    [greenhouse, { szklarnia: 0 }, "Szklarnia do naprawy"],
    [greenhouse, { szklarnia: 1 }, "Naprawiona"],
    [greenhouse, { szklarnia: 3 }, "Duża, z wiatrowskazem"],
  ];
  let bx = 70;
  for (const [building, levels, name] of buildings) {
    const local = {
      ...building,
      x: 0.5,
      y: 0.6,
      door: [building.door[0] - building.x + 0.5, building.door[1] - building.y + 0.6],
    };
    const width = (building.w + 1) * buildingUnit;
    inTiles(bx, y + 20, buildingUnit, () => {
      c.fillStyle = g.COLORS.grass;
      c.beginPath();
      c.roundRect(0, 0, building.w + 1, building.h + 1.1, 0.3);
      c.fill();
      g.drawBuilding(c, local, { levels });
    });
    text(name, bx + width / 2, y + 20 + (building.h + 1.1) * buildingUnit + 34, 21, 700, INK, "center");
    bx += width + 30;
  }
  y += 420;

  // ---------- E — obiekty i urządzenia ----------
  heading(
    "E",
    "Obiekty i urządzenia",
    "Studnia (pełna konewka), poczta (chorągiewka — nowy list), skrzynka sprzedaży, kompostownik, beczka, drogowskaz · zraszacze i strachy-sowy 1–4",
    y,
  );
  y += 80;
  card(40, y, W - 80, 300);
  const objectUnit = 96;
  const objects = [
    ["Studnia", { kind: "well" }],
    ["Poczta: pusto", { kind: "mailbox" }],
    ["Poczta: list!", { kind: "mailbox", mail: true }],
    ["Skrzynka sprzedaży", { kind: "shipbox" }],
    ["Kompostownik", { kind: "composter" }],
    ["Beczka", { kind: "barrel" }],
    ["Drogowskaz", { kind: "townSign" }],
    ["Drzewo", { kind: "tree" }],
  ];
  objects.forEach(([name, object], index) => {
    const ox = 70 + index * (objectUnit + 30);
    inTiles(ox, y + 50, objectUnit, () => {
      c.fillStyle = g.COLORS.grass;
      c.beginPath();
      c.roundRect(-0.1, -0.45, 1.2, 1.55, 0.2);
      c.fill();
      if (object.kind === "tree") g.drawTree(c, 0, 0);
      else g.drawObject(c, { ...object, x: 0, y: 0 }, { mail: object.mail });
    });
    label(name, ox + objectUnit / 2, y + 50 + objectUnit * 1.1 + 36, 18, 700, objectUnit + 20);
  });
  const devices = [
    ["zraszacz:1", "Zraszacz"],
    ["zraszacz:2", "Miedziany"],
    ["zraszacz:3", "Złoty (obraca się)"],
    ["zraszacz:4", "Fontanna-humbak"],
    ["strach:1", "Słomiany strach"],
    ["strach:2", "Drewniana sowa"],
    ["strach:3", "Sowa mrugająca"],
    ["strach:4", "Puchacz"],
  ];
  const deviceUnit = 96;
  devices.forEach(([key, name], index) => {
    const dx = 1130 + (index % 4) * 300;
    const dy = y + 18 + Math.floor(index / 4) * 140;
    inTiles(dx, dy, deviceUnit, () => {
      c.fillStyle = g.COLORS.grass;
      c.beginPath();
      c.roundRect(-0.05, -0.05, 1.1, 1.1, 0.2);
      c.fill();
      g.drawAreaTile(c, 0, 0, { t: "grzadka", wet: 1 });
      g.drawDevice(c, 0, 0, key, 0.35);
    });
    text(name, dx + deviceUnit + 16, dy + deviceUnit / 2 + 8, 20, 700);
  });
  y += 340;

  text(
    "Gołębie i dziki (etap F7), wnętrza domu i szklarni (F4) oraz ulica Sowiogrodu (F5) — osobne obrazki do akceptacji.",
    52,
    y,
    22,
    500,
    "#6b5f7a",
  );
  y += 40;

  const out = document.createElement("canvas");
  out.width = W;
  out.height = y;
  out.getContext("2d").drawImage(canvas, 0, 0);
  return out.toDataURL("image/png").split(",")[1];
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
