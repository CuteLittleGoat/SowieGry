// Zadanie 6.12 (2026-12-21): rysowane ikonki SVG w stylu Sowiego Świata zamiast emoji — osiągnięcia Sowiej Akademii,
// rekordy na kartach gier, przycisk muzyki w demie, piórko Dziupli i napisy bez emoji (część I1); strażnik pilnuje, żeby
// w sprawdzonych plikach (poza komentarzami) nie wróciło żadne emoji. Część I2: ekran „Hasło sowy”, sówka ładowania
// i okno „Nowszy postęp” (shared/password-gate.js) — kopie rysunków z shared/ui/world-icons.js. Część I3: Łącz i Hoduj
// (16 pomieszczeń, Kram ogrodnika, portfel, przyciski — LaczIHoduj/icons.js) i napisy słowami zamiast ⭐ i 🍃.
// Część I4: Sowie Ogrody (przyciski zdarzeń, drzewko Prestiżu), Sowie Trójki (serduszka na płótnie, napisy), Sowa
// w Chmurach i Sowia Ucieczka (komunikaty, literki snu przy Plusk-o-metrze) — całe foldery tych gier bez emoji.
// Część I5: panel admina Sowiego Banku (Sówka, Wypluffka i kózka nad hasłem, oczko, stan prośby jako plakietka)
// i rejestr gier w shared/sowie-platform.js bez nieużywanych pól `icon` z emoji.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import test from "node:test";

import { ACHIEVEMENTS } from "../../shared/meta/academy.js";
import { ACHIEVEMENT_ICONS, ACHIEVEMENT_ICON_IDS } from "../../shared/meta/achievement-icons.js";
import { WORLD_ICON_IDS, worldIcon } from "../../shared/ui/world-icons.js";
import { KRAM, ROOMS } from "../../LaczIHoduj/config.js";
import { LACZ_ICON_IDS, laczIcon } from "../../LaczIHoduj/icons.js";
import { seedsText } from "../../SowieOgrody/ogrod/panel.js";

const EMOJI = /\p{Extended_Pictographic}/u;

/** Wiersze pliku (od korzenia repozytorium) bez komentarzy — tylko kod i teksty widoczne dla gracza. */
function codeRows(file) {
  return readFileSync(new URL(`../../${file}`, import.meta.url), "utf8")
    .split("\n")
    .map((row, index) => ({ row, line: index + 1 }))
    .filter(({ row }) => !/^\s*(\/\/|\*|\/\*|<!--)/.test(row));
}

/** Pliki kodu gry (`.js`, `.html`, `.css`) w folderze `dir` i jego podfolderach, bez dokumentacji (`docs/`). */
function gameFiles(dir) {
  const base = new URL("../../", import.meta.url);
  const files = [];
  const walk = (path) => {
    for (const name of readdirSync(new URL(path, base))) {
      const child = `${path}/${name}`;
      if (statSync(new URL(child, base)).isDirectory()) {
        if (name !== "docs") walk(child);
      } else if (/\.(js|html|css)$/.test(name)) files.push(child);
    }
  };
  walk(dir);
  return files;
}

// Pliki już bez emoji (rośnie z każdą częścią zadania 6.12).
const CLEAN_FILES = [
  "shared/meta/academy.js",
  "shared/meta/achievement-icons.js",
  "shared/menu/games.js",
  "shared/menu/demo.js",
  "shared/dziupla/bank.js",
  "shared/dziupla/main.js",
  "shared/ui/pause-menu.js",
  "shared/engine/shell.js",
  "shared/ui/world-icons.js",
  "shared/password-gate.js",
  "shared/cute-ui.css",
  "LaczIHoduj/config.js",
  "LaczIHoduj/main.js",
  "LaczIHoduj/icons.js",
  "LaczIHoduj/render.js",
  "LaczIHoduj/tutorial.js",
  "LaczIHoduj/index.html",
  "LaczIHoduj/style.css",
  "index.html",
  "demo.html",
  "menu.html",
  "shared/meta/guides-data.js",
  ...gameFiles("SowieOgrody"),
  ...gameFiles("SowieTrojki"),
  ...gameFiles("SowaWChmurach"),
  ...gameFiles("SowiaUcieczka"),
  ...gameFiles("SowieTory"),
  ...gameFiles("Admin"),
  "shared/sowie-platform.js",
];

test("6.12: w sprawdzonych plikach nie ma emoji (poza komentarzami)", () => {
  for (const file of CLEAN_FILES) {
    for (const { row, line } of codeRows(file)) {
      assert.doesNotMatch(row, EMOJI, `${file}:${line}: ${row.trim().slice(0, 80)}`);
    }
  }
});

test("6.12 I1: każde osiągnięcie Sowiej Akademii ma rysowaną ikonkę SVG (bez emoji)", () => {
  assert.equal(ACHIEVEMENTS.length, ACHIEVEMENT_ICON_IDS.length);
  for (const achievement of ACHIEVEMENTS) {
    assert.ok(ACHIEVEMENT_ICONS[achievement.id], `${achievement.id}: brak rysunku`);
    assert.equal(achievement.icon, ACHIEVEMENT_ICONS[achievement.id], achievement.id);
    assert.match(achievement.icon, /^<svg class="menu-achievement-icon" viewBox="0 0 32 32" aria-hidden="true"/);
    assert.match(achievement.icon, /#3b2f4a/, `${achievement.id}: kontur Sowiego Świata`);
    assert.doesNotMatch(achievement.icon, EMOJI, achievement.id);
  }
});

test("6.12: worldIcon — SVG 40 × 40 w klasie sowie-world-icon, w tekście is-inline, nieznana nazwa — pusty tekst", () => {
  assert.ok(WORLD_ICON_IDS.includes("glosnik") && WORLD_ICON_IDS.includes("glosnik-cichy"));
  for (const id of WORLD_ICON_IDS) {
    const svg = worldIcon(id);
    assert.match(svg, /^<svg class="sowie-world-icon" viewBox="0 0 40 40" aria-hidden="true" focusable="false"/, id);
    assert.match(svg, /stroke="#3b2f4a"/, `${id}: kontur Sowiego Świata`);
    assert.match(svg, /fill="#fff"/, `${id}: biały błysk`);
    assert.doesNotMatch(svg, EMOJI, id);
    assert.match(worldIcon(id, { inline: true }), /^<svg class="sowie-world-icon is-inline"/, id);
  }
  assert.equal(worldIcon("nie-ma-takiej"), "");
});

/** Rysunek ikonki bez opakowania `<svg>` i bez odstępów między znacznikami (do porównania kopii). */
const drawing = (svg) =>
  svg
    .replace(/^<svg[^>]*>/, "")
    .replace(/<\/svg>$/, "")
    .replace(/>\s+</g, "><")
    .trim();

test("6.12 I2: ekran hasła ma kopie Sówki i oczek z world-icons.js (klasyczny skrypt nie importuje modułów)", () => {
  const source = readFileSync(new URL("../../shared/password-gate.js", import.meta.url), "utf8");
  const start = source.indexOf("const GATE_ICONS = Object.freeze(");
  const end = source.indexOf("});", start);
  assert.ok(start > 0 && end > start, "brak GATE_ICONS w password-gate.js");
  const literal = source.slice(start + "const GATE_ICONS = Object.freeze(".length, end + 1);
  const copies = new Function(`return (${literal});`)();
  assert.deepEqual(Object.keys(copies), ["sowka", "oko", "oko-zamkniete"]);
  for (const [name, body] of Object.entries(copies)) {
    assert.ok(WORLD_ICON_IDS.includes(name), name);
    assert.equal(body, drawing(worldIcon(name)), `${name}: kopia różni się od rysunku w world-icons.js`);
  }
  // Sówka nad hasłem, w napisie o złym haśle, przy wczytywaniu i w oknie „Nowszy postęp”; oczko w przycisku.
  assert.match(source, /Hu-hu\? To nie to hasło\$\{miniOwl\}<\/p>/);
  assert.match(source, /Nowszy postęp\$\{miniOwl\}<\/h2>/);
  assert.equal(source.match(/gateIcon\("sowka", "sowie-gate-owl-svg"\)/g)?.length, 2);
  assert.match(source, /aria-pressed="false">\$\{eyeIcon\(false\)\}<\/button>/);
  assert.match(source, /eye\.innerHTML = eyeIcon\(show\);/);
});

test("6.12 I3: Łącz i Hoduj — każde pomieszczenie i towar Kramu ma rysowaną ikonkę, portfel i przyciski też", () => {
  assert.equal(ROOMS.length, 16);
  for (const room of ROOMS) {
    assert.equal(room.icon, room.id, `${room.id}: nazwa ikonki = id pomieszczenia`);
    assert.ok(LACZ_ICON_IDS.includes(room.icon), `${room.id}: brak rysunku`);
  }
  assert.equal(KRAM.length, 6);
  for (const offer of KRAM) {
    const svg = laczIcon(offer.icon);
    assert.match(svg, /^<svg class="sowie-world-icon" viewBox="0 0 40 40" aria-hidden="true"/, offer.id);
    assert.match(svg, /stroke="#3b2f4a"/, `${offer.id}: kontur Sowiego Świata`);
  }
  for (const id of LACZ_ICON_IDS) {
    const svg = laczIcon(id);
    assert.match(svg, /stroke="#3b2f4a"/, `${id}: kontur Sowiego Świata`);
    assert.match(svg, /fill="#fff"/, `${id}: biały błysk albo biała plamka`);
    assert.doesNotMatch(svg, EMOJI, id);
    assert.match(laczIcon(id, { inline: true }), /^<svg class="sowie-world-icon is-inline"/, id);
  }
  // Nazwy spoza LaczIHoduj/icons.js rysuje worldIcon (portfel, Basen Humbaka, doniczka, kompost, kłódka).
  for (const id of ["lisc", "gwiazdka", "humbak", "doniczka", "kompost", "klodka", "kram"]) {
    assert.ok(WORLD_ICON_IDS.includes(id), id);
    assert.equal(laczIcon(id), worldIcon(id), id);
  }
  assert.equal(laczIcon("nie-ma-takiej"), "");
  const html = readFileSync(new URL("../../LaczIHoduj/index.html", import.meta.url), "utf8");
  const names = [...html.matchAll(/data-lacz-icon="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(names, ["lisc", "gwiazdka", "humbak", "doniczka", "kompost"]);
});

test("6.12 I4: Ogrody, Trójki, Chmury i Ucieczka — rysowane ikonki przycisków, serduszka i literki snu", () => {
  for (const id of ["telefon-cichy", "ciezarowka", "kozka-zlota", "nasionko", "sen"]) {
    assert.ok(WORLD_ICON_IDS.includes(id), id);
  }
  // Sowie Ogrody: przyciski zdarzeń w kolejności telefon, ciężarówka, kózka, Zatoka; ikonki wstawia main.js.
  const html = readFileSync(new URL("../../SowieOgrody/index.html", import.meta.url), "utf8");
  const names = [...html.matchAll(/data-ogrod-icon="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(names, ["telefon-cichy", "ciezarowka", "kozka-zlota", "humbak"]);
  const ogrod = readFileSync(new URL("../../SowieOgrody/ogrod/main.js", import.meta.url), "utf8");
  assert.match(ogrod, /node\.innerHTML = worldIcon\(node\.dataset\.ogrodIcon, \{ inline: true \}\);/);
  // Drzewko Prestiżu: kłódka albo cena z nasionkiem, opis przycisku z polską odmianą.
  const panel = readFileSync(new URL("../../SowieOgrody/ogrod/panel.js", import.meta.url), "utf8");
  assert.match(panel, /aria-label="Zablokowane" disabled>\$\{worldIcon\("klodka", \{ inline: true \}\)\}/);
  assert.match(
    panel,
    /\$\{formatNumber\(prestigeCost\(state, node\)\)\} \$\{worldIcon\("nasionko", \{ inline: true \}\)\}/,
  );
  assert.deepEqual([1, 2, 4, 5, 12, 14, 22, 25, 112, 1000].map(seedsText), [
    "1 nasiono",
    "2 nasiona",
    "4 nasiona",
    "5 nasion",
    "12 nasion",
    "14 nasion",
    "22 nasiona",
    "25 nasion",
    "112 nasion",
    "1 tys. nasion",
  ]);
  // Sowie Trójki: serduszka rysowane (drawHeart), bez znaku serca pisanego czcionką.
  for (const file of ["SowieTrojki/owl-view.js", "SowieTrojki/render.js"]) {
    const source = readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
    assert.match(source, /drawHeart\(context, /, file);
    assert.doesNotMatch(source, /fillText\("[^"]*\p{Extended_Pictographic}/u, file);
  }
  // Sowia Ucieczka: literki snu w Plusk-o-metrze, widoczne tylko przy odpoczynku humbaka.
  const ucieczka = readFileSync(new URL("../../SowiaUcieczka/main.js", import.meta.url), "utf8");
  assert.match(
    ucieczka,
    /<span class="ucieczka-splash-rest" aria-hidden="true">\$\{worldIcon\("sen", \{ inline: true \}\)\}<\/span>/,
  );
  const css = readFileSync(new URL("../../SowiaUcieczka/style.css", import.meta.url), "utf8");
  assert.match(css, /\.ucieczka-splash-rest \{\n  display: none;/);
  assert.match(css, /\.ucieczka-splash\.is-resting \.ucieczka-splash-rest \{\n  display: inline-flex;/);
});

test("6.12 I5: panel admina — rysowane ikonki ekranu hasła, plakietka stanu prośby; rejestr gier bez pól icon", () => {
  assert.ok(WORLD_ICON_IDS.includes("kozka"));
  assert.match(worldIcon("kozka"), /fill="#fffaf2"/);
  const html = readFileSync(new URL("../../Admin/index.html", import.meta.url), "utf8");
  assert.match(html, /<div class="admin-gate-hero" aria-hidden="true" data-admin-hero><\/div>/);
  assert.match(html, /To nie to hasło <span data-admin-goat aria-hidden="true"><\/span>/);
  const admin = readFileSync(new URL("../../Admin/admin.js", import.meta.url), "utf8");
  assert.match(
    admin,
    /\$\("\[data-admin-hero\]"\)\.innerHTML = `\$\{worldIcon\("sowka"\)\}\$\{WYPLUFFKA_SVG\}\$\{worldIcon\("kozka"\)\}`;/,
  );
  assert.match(admin, /eye\.innerHTML = worldIcon\(visible \? "oko-zamkniete" : "oko"\);/);
  assert.match(admin, /zatwierdzone: "zatwierdzone",/);
  // Panel nie wczytuje shared/ui/ui.css — wielkość ikonek ma we własnym arkuszu.
  const css = readFileSync(new URL("../../Admin/admin.css", import.meta.url), "utf8");
  assert.match(css, /\.sowie-world-icon \{\n  display: inline-block;/);
  assert.match(css, /\.admin-status\[data-status="zatwierdzone"\]/);
  const platform = readFileSync(new URL("../../shared/sowie-platform.js", import.meta.url), "utf8");
  assert.doesNotMatch(platform, /\bicon: "/);
});
