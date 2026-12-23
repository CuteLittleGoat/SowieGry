// Sowia Farma — etap 3, P9 (Analiza 9, rozdz. 10.9, decyzja 9): ikonki Farmy rysowane SVG zamiast emoji. W kodzie
// Farmy (arkusze, Poranek, mapa, kalendarz, tablica, kopalnia, nagłówek, pogoda) nie ma emoji; każda ikonka ma kontur
// Sowiego Świata, każda klasa, miejsce wyprawy, umiejętność i pora roku — własny rysunek; linijki Poranka mają klucze
// rysowanych ikonek; serduszka zdrowia i Rangi — pełne, połówki i puste.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { SEASONS } from "../../SowiaFarma/config.js";
import { ABILITIES, CLASSES, PLACE_IDS } from "../../SowiaFarma/data/mine.js";
import { WEATHERS } from "../../SowiaFarma/sim/weather.js";
import {
  ABILITY_ICON_IDS,
  CLASS_ICON_IDS,
  FARM_ICONS,
  MAP_ICONS,
  MORNING_ICONS,
  PLACE_ICON_IDS,
  SEASON_ICON_IDS,
  abilityIcon,
  classIcon,
  forestIcon,
  heartsRow,
  hpHeartIcon,
  morningIcon,
  placeIcon,
  seasonIcon,
  starPath,
} from "../../SowiaFarma/ui/svg-icons.js";
import { morningLines } from "../../SowiaFarma/ui/texts.js";

const EMOJI = /\p{Extended_Pictographic}/u;
const ROOT = new URL("../../SowiaFarma/", import.meta.url).pathname;

/** Pliki kodu Farmy (bez dokumentacji). */
function codeFiles(dir = ROOT) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name !== "docs") files.push(...codeFiles(path));
    } else if (/\.(js|html|css)$/.test(name)) files.push(path);
  }
  return files;
}

test("P9: w kodzie Farmy nie ma emoji (komentarze się nie liczą)", () => {
  const found = [];
  const files = codeFiles();
  assert.ok(files.length > 40, "pliki Farmy");
  for (const path of files)
    readFileSync(path, "utf8")
      .split("\n")
      .forEach((line, index) => {
        const text = line.trim();
        if (text.startsWith("//") || text.startsWith("*") || text.startsWith("/*")) return;
        if (EMOJI.test(line)) found.push(`${path.slice(ROOT.length)}:${index + 1}: ${text.slice(0, 80)}`);
      });
  assert.deepEqual(found, []);
  for (const weather of Object.values(WEATHERS)) assert.equal(weather.icon, undefined, "pogoda bez emoji");
});

/** Wszystkie rysunki: pojedyncze ikonki i ikonki z identyfikatorem (pory roku, klasy, miejsca, umiejętności). */
function allIcons(options) {
  return [
    ...Object.entries(FARM_ICONS).map(([id, icon]) => [id, icon(options)]),
    ...SEASON_ICON_IDS.map((id) => [`pora:${id}`, seasonIcon(id, options)]),
    ...CLASS_ICON_IDS.map((id) => [`klasa:${id}`, classIcon(id, options)]),
    ...PLACE_ICON_IDS.map((id) => [`miejsce:${id}`, placeIcon(id, options)]),
    ...ABILITY_ICON_IDS.map((id) => [`umiejetnosc:${id}`, abilityIcon(id, options)]),
  ];
}

test("P9: ikonki Farmy — SVG 40 × 40 z konturem Sowiego Świata, bez emoji i błędów liczb", () => {
  const icons = allIcons();
  assert.ok(icons.length >= 45, `ikonek: ${icons.length}`);
  for (const [id, svg] of icons) {
    assert.match(svg, /^<svg class="farma-icon-svg" viewBox="0 0 40 40" aria-hidden="true"/, id);
    assert.ok(svg.includes('stroke="#3b2f4a"'), `${id}: kontur`);
    assert.ok(!EMOJI.test(svg) && !/NaN|undefined|\n/.test(svg), `${id}: czysty rysunek`);
    assert.ok(svg.endsWith("</svg>"), id);
  }
  for (const [id, svg] of allIcons({ big: true })) assert.match(svg, /^<svg class="farma-icon-svg is-big"/, id);
  // Biały błysk — na każdej ikonce poza listem (ikonka przyjaźni), śnieżynką (biały środek) i pustym serduszkiem.
  const dull = icons
    .filter(([, svg]) => !/fill="#fff" opacity="\.85"/.test(svg) && !/stroke="#fff"/.test(svg))
    .map(([id]) => id);
  assert.deepEqual(dull, ["letter", "heartEmpty", "pora:zima"]);
  assert.equal(starPath(20, 20, 10, 4).split("L").length, 10, "gwiazdka 5 ramion = 10 wierzchołków");
});

test("P9: każda klasa, miejsce wyprawy, umiejętność, pora roku i miejsce na mapie ma własny rysunek", () => {
  for (const id of Object.keys(CLASSES)) assert.ok(CLASS_ICON_IDS.includes(id), `klasa ${id}`);
  for (const id of PLACE_IDS) assert.ok(PLACE_ICON_IDS.includes(id), `miejsce ${id}`);
  for (const id of Object.keys(ABILITIES)) assert.ok(ABILITY_ICON_IDS.includes(id), `umiejętność ${id}`);
  for (const id of SEASONS) assert.ok(SEASON_ICON_IDS.includes(id), `pora roku ${id}`);
  // Etap 4 (PR2): Pralnia pod Bąbelkiem — piąte miejsce na mapie; Las za farmą (L6); Przychodnia „Anty-Bul” (2026-12-23).
  assert.deepEqual(Object.keys(MAP_ICONS), [
    "farma",
    "dom",
    "szklarnia",
    "miasteczko",
    "pralnia",
    "przychodnia",
    "las",
  ]);
  assert.equal(MAP_ICONS.las(), forestIcon());
  const unique = (list) => new Set(list).size === list.length;
  assert.ok(unique(CLASS_ICON_IDS.map((id) => classIcon(id))), "klasy — różne rysunki");
  assert.ok(unique(PLACE_ICON_IDS.map((id) => placeIcon(id))), "miejsca — różne rysunki");
  assert.ok(unique(SEASON_ICON_IDS.map((id) => seasonIcon(id))), "pory roku — różne rysunki");
  // Abordaż piratki — ta sama flaga co klasa Piratka; pozostałe umiejętności — własne rysunki.
  assert.equal(abilityIcon("abordaz"), classIcon("piratka"));
  assert.ok(unique(ABILITY_ICON_IDS.filter((id) => id !== "abordaz").map((id) => abilityIcon(id))));
});

test("P9: linijki Poranka mają klucze rysowanych ikonek (pogoda — rysunek z płótna)", () => {
  const lines = morningLines([
    { type: "growth", grew: 3, ready: 1, slept: 2 },
    { type: "weather", weather: "burza" },
    { type: "weather", weather: "nieznana" },
    { type: "festival", season: "lato" },
    { type: "season", season: "jesien" },
    { type: "pigeonsAte", count: 2 },
    { type: "pigeons", came: 3, scared: 1 },
    { type: "boars" },
    { type: "boarsDug", count: 2 },
    { type: "shipped", money: 120 },
    { type: "upgrade", id: "konewka", level: 1 },
    { type: "compost", count: 2 },
    { type: "unlocked", plants: ["salata"] },
    { type: "orders", count: 2 },
    { type: "forage" },
    { type: "gift", count: 2, key: "nawoz:jakosci" },
    { type: "letter", id: "list-1" },
  ]);
  assert.deepEqual(
    lines.map((line) => line.icon),
    [
      "sprout",
      "sleep",
      "weather",
      "weather",
      "tent",
      "season",
      "pigeon",
      "scarecrow",
      "pigeon",
      "boar",
      "boar",
      "crate",
      "hammer",
      "compost",
      "sparkle",
      "pin",
      "wind",
      "goat",
      "letter",
    ],
  );
  assert.equal(lines[2].weather, "burza");
  assert.equal(lines[3].weather, "slonce", "nieznana pogoda — słońce");
  assert.equal(lines[5].season, "jesien");
  for (const line of lines) {
    assert.ok(!EMOJI.test(line.text), line.text);
    if (line.icon === "weather") assert.ok(WEATHERS[line.weather]);
    else assert.match(morningIcon(line), /^<svg class="farma-icon-svg"/, line.icon);
  }
  assert.equal(morningIcon(lines[5]), seasonIcon("jesien"));
  assert.equal(morningIcon({ icon: "brak" }), "");
  for (const key of Object.keys(MORNING_ICONS)) assert.ok(FARM_ICONS[key], key);
});

test("P9: serduszka zdrowia i Rangi — pełne, połówka, puste; opis i liczba połówek", () => {
  const row = heartsRow(5, { max: 8 });
  assert.match(row, /^<span class="farma-hearts" role="img" aria-label="2,5 serduszka" data-halves="5">/);
  assert.equal(row.split("<svg").length - 1, 4, "2 pełne + połówka + 1 puste");
  assert.equal(row.split('fill="#e8465a"').length - 1, 3, "czerwone: 2 pełne i lewa połowa");
  assert.equal(row.split('fill="#f6eef8"').length - 1, 2, "blade: tło połówki i puste");
  assert.match(heartsRow(2), /aria-label="1 serduszko" data-halves="2"/);
  assert.equal(heartsRow(6).split("<svg").length - 1, 3);
  assert.match(heartsRow(3, { label: "Serduszka: 1.5 z 2" }), /aria-label="Serduszka: 1.5 z 2"/);
  assert.equal(heartsRow(0).split("<svg").length - 1, 0);
  assert.ok(hpHeartIcon("half").includes("M20 15.5 C20 14 18 11 15 11"), "lewa połowa");
});
