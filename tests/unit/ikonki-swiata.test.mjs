// Zadanie 6.12 (2026-12-21): rysowane ikonki SVG w stylu Sowiego Świata zamiast emoji — osiągnięcia Sowiej Akademii,
// rekordy na kartach gier, przycisk muzyki w demie, piórko Dziupli i napisy bez emoji (część I1); strażnik pilnuje, żeby
// w sprawdzonych plikach (poza komentarzami) nie wróciło żadne emoji.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { ACHIEVEMENTS } from "../../shared/meta/academy.js";
import { ACHIEVEMENT_ICONS, ACHIEVEMENT_ICON_IDS } from "../../shared/meta/achievement-icons.js";
import { WORLD_ICON_IDS, worldIcon } from "../../shared/ui/world-icons.js";

const EMOJI = /\p{Extended_Pictographic}/u;

/** Wiersze pliku (od korzenia repozytorium) bez komentarzy — tylko kod i teksty widoczne dla gracza. */
function codeRows(file) {
  return readFileSync(new URL(`../../${file}`, import.meta.url), "utf8")
    .split("\n")
    .map((row, index) => ({ row, line: index + 1 }))
    .filter(({ row }) => !/^\s*(\/\/|\*|\/\*|<!--)/.test(row));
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
  "index.html",
  "demo.html",
  "menu.html",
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
