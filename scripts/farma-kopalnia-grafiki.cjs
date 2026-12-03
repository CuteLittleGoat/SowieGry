// Sowia Farma — obrazek z grafikami kopalni do akceptacji właściciela (Analiza 9, etap K2: „najpierw obrazek do
// akceptacji”). Chromium z Playwrighta rysuje na płótnie TYMI SAMYMI funkcjami co gra: strefy kopalni na poziomach
// z prawdziwego generatora (SowiaFarma/sim/mine.js), Sówka w strojach trzech klas (render/art/outfits.js na Sówce
// z atlasu Sowiego Świata), ćmy, pająk, boss w czterech kolorach, kamienie i kryształy, rzeczy na poziomie, ikony
// łupów i ekwipunku oraz Kuźnia Kozy Bogny (render/art/mine.js). Pliki gry podaje przeglądarce `page.route` prosto
// z dysku (bez serwera i bez bazy). Uruchomienie:
//   node scripts/farma-kopalnia-grafiki.cjs   → Analizy/ANALIZA_9_kopalnia_grafiki_K2.png
// SOWIE_CHROMIUM=<ścieżka> — Chromium spoza Playwrighta (jak w playwright.config.js, tylko lokalnie).
const fs = require("fs");
const path = require("path");
const { chromium } = require("@playwright/test");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "Analizy", "ANALIZA_9_kopalnia_grafiki_K2.png");
const HOST = "http://kopalnia.grafiki";
const TYPES = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

async function main() {
  const executablePath = process.env.SOWIE_CHROMIUM || undefined;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  const page = await browser.newPage();
  page.on("pageerror", (error) => console.error("Błąd strony:", error.message));
  page.on("console", (message) => message.type() === "error" && console.error("Konsola:", message.text()));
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
  const data = await page.evaluate(drawSheet);
  fs.writeFileSync(OUT, Buffer.from(data, "base64"));
  await browser.close();
  console.log(`Zapisano ${path.relative(ROOT, OUT)}`);
}

// Rysowanie arkusza — działa w przeglądarce (funkcja przekazana do page.evaluate).
async function drawSheet() {
  await document.fonts.load("700 40px Fredoka");
  await document.fonts.load("500 20px Fredoka");
  const { createAtlas } = await import("/shared/engine/sprites.js");
  const { SPRITES, SVG_BASE } = await import("/shared/world/catalog.js");
  const { drawOwl } = await import("/shared/world/owl.js");
  const { generateLevel } = await import("/SowiaFarma/sim/mine.js");
  const { CLASSES, ROCKS, zoneOf } = await import("/SowiaFarma/data/mine.js");
  const { itemInfo } = await import("/SowiaFarma/data/items.js");
  const art = await import("/SowiaFarma/render/art/mine.js");
  const outfits = await import("/SowiaFarma/render/art/outfits.js");
  const { paintItemIcon } = await import("/SowiaFarma/render/art/items.js");
  const { drawPigeon } = await import("/SowiaFarma/render/creatures.js");
  const { npcGoat } = await import("/SowiaFarma/render/town.js");
  const atlas = createAtlas({ catalog: SPRITES, baseUrl: SVG_BASE });
  await atlas.ensure(240);

  const W = 2400;
  const INK = "#3b2f4a";
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = 7600;
  const c = canvas.getContext("2d");
  c.fillStyle = "#fdf3e1";
  c.fillRect(0, 0, canvas.width, canvas.height);

  function text(value, x, y, size = 22, weight = 500, color = INK, align = "left") {
    c.fillStyle = color;
    c.font = `${weight} ${size}px Fredoka, sans-serif`;
    c.textAlign = align;
    c.textBaseline = "alphabetic";
    c.fillText(value, x, y);
  }
  function label(value, x, y, size, weight, width, color = INK) {
    c.font = `${weight} ${size}px Fredoka, sans-serif`;
    const words = value.split(" ");
    if (words.length > 1 && c.measureText(value).width > width) {
      const half = Math.ceil(words.length / 2);
      text(words.slice(0, half).join(" "), x, y, size, weight, color, "center");
      text(words.slice(half).join(" "), x, y + size * 1.1, size, weight, color, "center");
      return;
    }
    text(value, x, y, size, weight, color, "center");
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
  function inTiles(x, y, unit, draw) {
    c.save();
    c.setTransform(unit, 0, 0, unit, x, y);
    draw();
    c.restore();
  }
  function owlWith(x, y, cls, loadout = {}, size = 1.2, pose = "stoi", flipX = false) {
    const state = { sprite: `sowa-${pose}`, scaleX: 1, scaleY: 1, rotation: 0, offsetY: 0, body: 0 };
    outfits.drawOutfit(c, x, y, { cls, layer: "behind", loadout, size, state, flipX });
    drawOwl(c, atlas, x, y, { size, state, flipX });
    outfits.drawOutfit(c, x, y, { cls, layer: "front", loadout, size, state, flipX });
  }
  function darkness(cx, cy, radius, w, h) {
    const gradient = c.createRadialGradient(cx, cy, radius * 0.55, cx, cy, radius * 1.7);
    gradient.addColorStop(0, "rgba(20, 14, 28, 0)");
    gradient.addColorStop(1, "rgba(20, 14, 28, 0.62)");
    c.fillStyle = gradient;
    c.fillRect(0, 0, w, h);
  }
  /** Poziom z generatora: jaskinia, kamienie, drabiny, skrzynki, grzyby, ćmy i Sówka na starcie. */
  function paintLevel(level, { cls = "wojowniczka", loadout = {}, time = 0, warn = -1, dark = false } = {}) {
    art.paintCave(c, level);
    for (const web of level.webs) art.drawWeb(c, web.x + 0.5, web.y + 0.5);
    if (level.event?.cracks) for (const crack of level.event.cracks) art.drawCrack(c, crack.x + 0.5, crack.y + 0.5);
    art.drawLadderUp(c, level.start.x + 0.5, level.start.y + 0.2);
    if (!level.ladder.hidden) art.drawLadderDown(c, level.ladder.x + 0.5, level.ladder.y + 0.5);
    const things = [
      ...level.rocks.map((rock) => ({
        y: rock.y,
        draw: () => art.drawRock(c, rock.x + 0.5, rock.y + 0.5, rock.kind, { zone: level.zone.id }),
      })),
      ...level.chests.map((chest) => ({ y: chest.y, draw: () => art.drawChest(c, chest.x + 0.5, chest.y + 0.5) })),
      ...level.pickups.map((item) => ({
        y: item.y,
        draw: () => art.drawMushroomPickup(c, item.x + 0.5, item.y + 0.5, item.key),
      })),
      ...level.foes.map((foe, index) => ({
        y: foe.y + 0.5,
        draw: () =>
          foe.kind === "pajak"
            ? art.drawSpider(c, foe.x + 0.5, foe.y + 0.85, { time })
            : art.drawMoth(c, foe.x + 0.5, foe.y + 0.85, foe.kind, {
                time: time + index,
                warn: index === warn,
                flip: index % 2 === 1,
              }),
      })),
      {
        y: level.start.y + 0.6,
        draw: () => owlWith(level.start.x + 0.5, level.start.y + 0.85, cls, loadout, 1.1, "stoi"),
      },
    ];
    if (level.event?.goat) {
      const goat = level.event.goat;
      things.push({
        y: goat.y + 0.5,
        draw: () => atlas.draw(c, "kozka-tarcza", goat.x + 0.5, goat.y + 0.9, { width: 1.1 }),
      });
    }
    if (level.event?.boss) {
      const boss = level.event.boss;
      things.push({ y: boss.y + 3, draw: () => art.drawBossMoth(c, boss.x + 0.5, boss.y + 2.2, { time, size: 2.6 }) });
    }
    things.sort((a, b) => a.y - b.y).forEach((thing) => thing.draw());
    if (dark) {
      const owl = level.start;
      const g = c.createRadialGradient(owl.x + 0.5, owl.y, 3, owl.x + 0.5, owl.y, 8);
      g.addColorStop(0, "rgba(20,14,28,0)");
      g.addColorStop(1, "rgba(20,14,28,0.5)");
      c.fillStyle = g;
      c.fillRect(0, 0, level.w, level.h);
    }
  }

  text("Sowia Farma — Kopalnia: grafiki etapu K2 (do akceptacji)", 50, 72, 54, 700);
  text(
    "Rysunki z kodu gry (te same funkcje co w grze), w stylu naklejek Farmy: ciemny kontur, pastelowe kolory, białe połyski. Liczby i układy poziomów — z prawdziwego generatora (etap K1).",
    50,
    112,
    22,
    500,
    "#6b5f7a",
  );
  let y = 190;

  // ---------- A. Strefy ----------
  heading(
    "A",
    "Strefy kopalni co 10 poziomów",
    "Każdy poziom losowany z ziarna wyprawy; drabina w dół zawsze osiągalna. Sówka na starcie pod drabiną z góry.",
    y,
  );
  y += 70;
  const classes = ["wojowniczka", "czarodziejka", "poszukiwaczka"];
  const zoneLevels = [3, 13, 23, 33, 43, 53];
  zoneLevels.forEach((levelNo, index) => {
    const level = generateLevel(`farma:f-k2:kopalnia:${index + 4}:${levelNo}`, levelNo, null, { chest: 1.5 });
    const x = 50 + index * 385;
    const zoneUnit = Math.min(320 / level.w, 400 / level.h);
    card(x, y, 360, 510);
    inTiles(x + (360 - level.w * zoneUnit) / 2, y + 20 + (400 - level.h * zoneUnit) / 2, zoneUnit, () => {
      c.save();
      c.beginPath();
      c.roundRect(0, 0, level.w, level.h, 0.4);
      c.clip();
      paintLevel(level, { cls: classes[index % 3], time: index * 0.7, warn: 0 });
      c.restore();
    });
    label(
      `${zoneOf(levelNo).name} (poziom ${levelNo}${level.w > 11 ? ", duża jaskinia" : ""})`,
      x + 180,
      y + 470,
      22,
      700,
      340,
    );
  });
  y += 590;

  // ---------- B. Sówka w strojach klas ----------
  heading(
    "B",
    "Sówka po wyborze klasy (zmienia wygląd od razu na poziomie 0)",
    "U góry — strój podstawowy klasy; na dole — z lepszym ekwipunkiem z Kuźni i za Wypluffki (kolor broni według poziomu).",
    y,
  );
  y += 70;
  const looks = [
    ["wojowniczka", {}, "Wojowniczka: hełm-garnek z piórkiem, tarcza z liścia, patyk"],
    ["czarodziejka", {}, "Czarodziejka: czapka z gwiazdką i księżycem, peleryna, różdżka"],
    ["poszukiwaczka", {}, "Poszukiwaczka skarbów: kapelusz poszukiwacza przygód, torba, bicz"],
    [
      "wojowniczka",
      { bron: "bron:miecz-zloty", reka: "reka:tarcza-krysztal", stroj: "stroj:zbroja-krysztalowa" },
      "Złoty miecz, tarcza z kryształu, zbroja kryształowa",
    ],
    [
      "czarodziejka",
      { bron: "bron:rozdzka-kometa", reka: "reka:ksiega", stroj: "stroj:szata-gwiezdna" },
      "Różdżka z kometą, księga zaklęć, szata gwiezdna",
    ],
    [
      "poszukiwaczka",
      { bron: "bron:bicz-teczowy", reka: "reka:latarka", stroj: "stroj:kamizelka-kieszonki" },
      "Tęczowy bicz, latarka, kamizelka z kieszonkami",
    ],
  ];
  looks.forEach(([cls, loadout, name], index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const x = 50 + col * 770;
    const top = y + row * 420;
    card(x, top, 740, 390, row ? "#fff8ec" : "#ffffff");
    inTiles(x + 20, top + 20, 230, () => {
      c.fillStyle = "#a08c78";
      c.beginPath();
      c.ellipse(0.75, 1.42, 0.62, 0.12, 0, 0, Math.PI * 2);
      c.fill();
      owlWith(0.75, 1.42, cls, loadout, 1.2);
    });
    text(CLASSES[cls].name, x + 390, top + 80, 32, 700);
    const lines = name.split(": ");
    const parts = lines[lines.length - 1].split(", ");
    parts.forEach((part, line) => text(`• ${part}`, x + 390, top + 140 + line * 34, 22, 500));
    if (row === 0)
      text(`${CLASSES[cls].hearts} serduszek · ${CLASSES[cls].short}`, x + 390, top + 300, 20, 500, "#6b5f7a");
  });
  y += 860;

  // ---------- C. Ćmy i pająk ----------
  heading(
    "C",
    "Przeciwnicy: ćmy i pająki",
    "Nikt nie ginie — przepędzona ćma odlatuje w chmurce pyłku. Ćma przed atakiem świeci i ma wykrzyknik.",
    y,
  );
  y += 70;
  const foes = [
    ["pylek", "Ćma-pyłek", {}],
    ["lampion", "Ćma lampionowa", {}],
    ["pancerna", "Ćma pancerna (od poz. 10)", {}],
    ["usypiajaca", "Ćma usypiająca (od poz. 20)", {}],
    ["cienia", "Ćma cienia (od poz. 30)", {}],
    ["zlota-cma", "Złota ćma (wydarzenie)", {}],
    ["lampion", "Świeci przed atakiem", { warn: true }],
    ["pylek", "Przepędzona (odlatuje)", { scared: 0.45 }],
    ["pajak", "Pająk", {}],
  ];
  foes.forEach(([kind, name, options], index) => {
    const x = 50 + index * 258;
    card(x, y, 236, 300);
    inTiles(x + 118, y + 30, 150, () => {
      c.fillStyle = "#a08c78";
      c.beginPath();
      c.ellipse(0, 1.15, 0.62, 0.13, 0, 0, Math.PI * 2);
      c.fill();
      if (kind === "pajak") art.drawSpider(c, 0, 1.15, { size: 0.9 });
      else
        art.drawMoth(c, 0, 1.15, kind, {
          time: 0.3 + index,
          ...options,
          size: (art.MOTH_ART[kind]?.size || 0.8) * 1.25,
        });
    });
    label(name, x + 118, y + 260, 20, 700, 220);
  });
  y += 380;

  // ---------- D. Boss ----------
  heading(
    "D",
    "Boss — Ćma Księżycowa (co 3. pokonanie nowy kolor)",
    "Pasek zdrowia u góry ekranu; faza 3 — szarża: świeci, a na podłodze strzałka, w którą stronę poleci.",
    y,
  );
  y += 70;
  const bosses = ["Ćma Księżycowa", "Ćma Słoneczna", "Ćma Tęczowa", "Ćma Gwiezdna"];
  bosses.forEach((name, index) => {
    const x = 50 + index * 580;
    card(x, y, 556, 460, index % 2 ? "#f6f0ff" : "#ffffff");
    inTiles(x + 278, y + 20, 80, () => {
      c.fillStyle = "#8a84ad";
      c.beginPath();
      c.ellipse(0, 3.75, 2.6, 0.45, 0, 0, Math.PI * 2);
      c.fill();
      if (index === 3) art.drawChargeWarning(c, 0, 3.4, 0, 4.0);
      art.drawBossMoth(c, 0, 3.7, {
        variant: index,
        time: 0.5,
        phase: index === 3 ? 3 : 1,
        charge: index === 3 ? 0.8 : 0,
        size: 3.6,
      });
    });
    label(index === 3 ? `${name} — faza 3 (szarża)` : name, x + 278, y + 430, 24, 700, 520);
  });
  y += 540;

  // ---------- E. Kamienie ----------
  heading(
    "E",
    "Kamienie, rudy i kryształy (rozbija je kilof)",
    "Złoto i kozi / księżycowy kryształ — od miedzianego kilofa, tęczowy kamień — od srebrnego. Pęknięcia po uderzeniach.",
    y,
  );
  y += 70;
  const rocks = Object.keys(ROCKS);
  const rockItems = [
    ...rocks.map((kind) => [kind, ROCKS[kind].name, 0]),
    ["kamien", "1. uderzenie", 0.34],
    ["miedz", "2. uderzenie", 0.67],
  ];
  rockItems.forEach(([kind, name, crack], index) => {
    const x = 50 + index * 210;
    card(x, y, 192, 240);
    inTiles(x + 21, y + 20, 150, () => {
      art.paintFloorTile(c, 0, 0, "kamienna");
      art.drawRock(c, 0.5, 0.5, kind, { zone: "kamienna", crack });
    });
    label(name, x + 96, y + 205, 18, 700, 180);
  });
  y += 320;

  // ---------- F. Rzeczy na poziomie ----------
  heading(
    "F",
    "Na poziomie i w wydarzeniach",
    "Drabiny, skrzynki, źródełko, grzyby, pajęczyna i szczelina pająków, skrzynia-zagadka, Kret Wiesław, gołąb pocztowy, kózka.",
    y,
  );
  y += 70;
  const props = [
    ["Drabina w dół", (u) => art.drawLadderDown(c, 0.5, 0.55)],
    ["Drabina odsłonięta", () => art.drawLadderDown(c, 0.5, 0.55, { glow: 1 })],
    ["Drabina w górę (start)", () => art.drawLadderUp(c, 0.5, 0.72)],
    ["Skrzynka", () => art.drawChest(c, 0.5, 0.55)],
    ["Skrzynka otwarta", () => art.drawChest(c, 0.5, 0.6, { open: true })],
    ["Skrzynia bossa", () => art.drawChest(c, 0.5, 0.55, { boss: true })],
    ["Źródełko", () => art.drawSpring(c, 0.5, 0.55, { time: 0.2 })],
    ["Kurka-lampka", () => art.drawMushroomPickup(c, 0.5, 0.5, "grzyb:kurka-lampka")],
    ["Boczniak-świetlik", () => art.drawMushroomPickup(c, 0.5, 0.5, "grzyb:boczniak-swietlik")],
    ["Podgrzybek", () => art.drawMushroomPickup(c, 0.5, 0.5, "grzyb:podgrzybek")],
    ["Pajęczyna (spowalnia)", () => art.drawWeb(c, 0.5, 0.5)],
    ["Szczelina pająków", () => art.drawCrack(c, 0.5, 0.45)],
  ];
  props.forEach(([name, draw], index) => {
    const x = 50 + (index % 12) * 192;
    card(x, y, 176, 230);
    inTiles(x + 18, y + 20, 140, () => {
      art.paintFloorTile(c, 0, 0, "kamienna");
      draw();
    });
    label(name, x + 88, y + 196, 17, 700, 168);
  });
  y += 260;
  const wide = [
    [
      "Skrzynia-zagadka: znaki na ścianie",
      560,
      () => {
        for (let tx = 0; tx < 4; tx += 1) art.paintWallTile(c, tx, 0, "kamienna", { floorBelow: true });
        for (let tx = 0; tx < 4; tx += 1) art.paintFloorTile(c, tx, 1, "kamienna");
        art.drawMural(c, 2, 0.4, ["lisc", "gwiazda", "ksiezyc", "krysztal"]);
        art.drawChest(c, 2, 1.45);
      },
    ],
    [
      "Wędrowny kupiec — Kret Wiesław z wózkiem",
      560,
      () => {
        for (let tx = 0; tx < 4; tx += 1) for (let ty = 0; ty < 2; ty += 1) art.paintFloorTile(c, tx, ty, "kamienna");
        art.drawMole(c, 1.2, 1.7, { size: 1.3 });
      },
    ],
    [
      "Zgubiony gołąb pocztowy z listem",
      400,
      () => {
        for (let tx = 0; tx < 3; tx += 1) for (let ty = 0; ty < 2; ty += 1) art.paintFloorTile(c, tx, ty, "kamienna");
        drawPigeon(c, 1.4, 1.6, { size: 0.9, coo: false });
        art.drawLetter(c, 1.95, 1.0, 0.32);
      },
    ],
    [
      "Obroń kózkę przed pająkami",
      700,
      () => {
        for (let tx = 0; tx < 5; tx += 1) for (let ty = 0; ty < 2; ty += 1) art.paintFloorTile(c, tx, ty, "kamienna");
        art.drawCrack(c, 0.5, 1.4);
        c.fillStyle = "rgba(255,159,178,0.25)";
        c.beginPath();
        c.ellipse(2.5, 1.3, 0.9, 0.55, 0, 0, Math.PI * 2);
        c.fill();
        atlas.draw(c, "kozka-tarcza", 2.5, 1.75, { width: 1.3 });
        art.drawSpider(c, 1.2, 1.8, { size: 0.7, time: 1 });
        art.drawSpider(c, 4.1, 1.6, { size: 0.7, time: 2, flip: true });
        owlWith(3.6, 1.85, "poszukiwaczka", {}, 1.1, "stoi", true);
      },
    ],
  ];
  let wx = 50;
  for (const [name, width, draw] of wide) {
    card(wx, y, width - 20, 330);
    inTiles(wx + 20, y + 20, 130, draw);
    label(name, wx + (width - 20) / 2, y + 300, 20, 700, width - 40);
    wx += width + 10;
  }
  y += 410;

  // ---------- G. Ikony ----------
  heading("G", "Ikony: łupy (plecak — grupa „Z kopalni”) i ekwipunek (Skrzynia górnicza, Kuźnia, Sowi Butik)", null, y);
  y += 40;
  const loot = [
    "ruda:miedz",
    "ruda:srebro",
    "ruda:zloto",
    "ruda:teczowa",
    "krysztal:rozowy",
    "krysztal:blekitny",
    "krysztal:kozi",
    "krysztal:ksiezycowy",
    "grzyb:kurka-lampka",
    "grzyb:boczniak-swietlik",
    "grzyb:podgrzybek",
    "pylek:zloty",
    "skamienialosc:slimak-amonit",
    "skamienialosc:prakoza-w-bursztynie",
  ];
  const gear = [
    "bron:patyk",
    "bron:miecz-miedziany",
    "bron:miecz-srebrny",
    "bron:miecz-zloty",
    "bron:miecz-teczowy",
    "bron:miecz-swietlika",
    "bron:packa",
    "bron:rozdzka-galazka",
    "bron:rozdzka-miedziany",
    "bron:rozdzka-zloty",
    "bron:rozdzka-kometa",
    "bron:bicz-skorzany",
    "bron:bicz-srebrny",
    "bron:bicz-teczowy",
    "bron:bicz-kometa",
    "reka:tarcza-lisc",
    "reka:tarcza-kora",
    "reka:tarcza-krysztal",
    "reka:ksiega",
    "reka:latarka",
    "reka:kompas",
    "stroj:pancerz-kora",
    "stroj:kolczuga",
    "stroj:zbroja-krysztalowa",
    "stroj:szata-mech",
    "stroj:szata-pajeczyna",
    "stroj:szata-gwiezdna",
    "stroj:kamizelka",
    "stroj:kamizelka-kieszonki",
    "amulet:kawowe-ziarenko",
    "amulet:piorko",
    "amulet:kozi-dzwoneczek",
    "mikstura:herbatka",
    "mikstura:serduszek",
    "mikstura:wielka",
  ];
  const { GEAR, POTIONS } = await import("/SowiaFarma/data/mine.js");
  const icon = 104;
  const perRow = 16;
  const all = [...loot.map((key) => ["loot", key]), ...gear.map((id) => ["gear", id])];
  all.forEach(([type, key], index) => {
    const x = 50 + (index % perRow) * 143;
    const top = y + Math.floor(index / perRow) * 196;
    card(x, top, 132, 180, type === "loot" ? "#ffffff" : "#f6f0ff");
    if (type === "loot") inTiles(x + 14, top + 10, icon, () => paintItemIcon(c, itemInfo(key)));
    else
      inTiles(x + 14, top + 10, icon / 128, () => {
        outfits.paintGearIcon(c, key);
      });
    const name = type === "loot" ? itemInfo(key).name : GEAR[key]?.name || POTIONS[key]?.name || key;
    label(name, x + 66, top + 140, 15, 700, 124);
  });
  y += Math.ceil(all.length / perRow) * 196 + 50;

  // ---------- H. Kuźnia i poziom w grze ----------
  heading("H", "Kuźnia Kozy Bogny na ulicy Sowiogrodu i poziom w grze (sowie oczy w ciemności)", null, y);
  y += 40;
  card(50, y, 900, 760, "#cdeefa");
  inTiles(110, y + 30, 120, () => {
    c.fillStyle = "#d8c9b4";
    c.fillRect(-0.5, 5.0, 7, 0.9);
    art.drawForge(c, 0.4, 5.0, 4.8, 3.3, { time: 0.4 });
    npcGoat(c, 5.8, 5.5);
    art.forgeApron(c, 5.8, 5.5);
  });
  label(
    "Kuźnia Kozy Bogny (koza w skórzanym fartuchu): bronie, tarcze, stroje, amulety, kilof, herbatka",
    500,
    y + 740,
    20,
    700,
    860,
  );
  const big = generateLevel("farma:f-k2:kopalnia:12:7", 7, null, { chest: 1.5 });
  const bigUnit = 50;
  card(980, y, big.w * bigUnit + 40, big.h * bigUnit + 40, "#2a2238");
  inTiles(1000, y + 20, bigUnit, () => {
    c.save();
    c.beginPath();
    c.roundRect(0, 0, big.w, big.h, 0.3);
    c.clip();
    paintLevel(big, { cls: "czarodziejka", time: 1.2, warn: 1, dark: true });
    c.restore();
  });
  text("Poziom 7, Czarodziejka", 1000 + big.w * bigUnit + 70, y + 60, 28, 700);
  [
    "Poza „sowimi oczami” jest półmrok.",
    "Ćma z wykrzyknikiem zaraz zaatakuje —",
    "odskocz przeciągnięciem palca.",
    "Stuknięcie ćmy — gwiazdka z różdżki.",
    "Kamienie rozbija kilof (stuknięcie).",
    "Drabina w dół — następny poziom.",
  ].forEach((line, index) => text(line, 1000 + big.w * bigUnit + 70, y + 110 + index * 36, 22, 500, "#6b5f7a"));
  y += Math.max(760, big.h * bigUnit + 40) + 60;

  text(
    "Kolejne etapy: K3 — wejście, poziom 0 i ekran poziomu; K4 — walka; K5 — boss i wydarzenia; K6 — Kuźnia.",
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
