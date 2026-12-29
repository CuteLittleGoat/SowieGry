// Instrukcje gier i Sowia Akademia: katalog „Jak grać” dla siedmiu gier, przyciski w menu i Akademia przez
// SowieProgress (bez dawnego doku rozszerzeń), wersjonowany zapis i jednorazowe nagrody.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
// Plik z repozytorium jako tekst.
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

// Strony wszystkich gier z rejestru — od E8e żadna nie ładuje dawnych modułów (dok, rozszerzenia, style).
const gameIndexes = [
  "SowiaUcieczka/index.html",
  "SowieTory/index.html",
  "SowaWChmurach/index.html",
  "SowieOgrody/index.html",
  "LaczIHoduj/index.html",
];

test("katalog instrukcji (shared/meta/guides-data.js) obejmuje dziewięć gier i „Poznaj Sowi Świat”", async () => {
  const { GUIDES } = await import("../../shared/meta/guides-data.js");
  // Klucze = identyfikatory gier: `sowa3` to Sowie Tory (E5f), `jumper` — Sowa w Chmurach (E6f), `ogrody` — nowa
  // odsłona Sowich Ogrodów (E7e), `szklarnia` — Łącz i Hoduj (E8e), `trojki` — Sowie Trójki (M5), `farma` — Sowia
  // Farma (F9), `fiolki` — Sowie Fiolki (nagroda za event Sowa Alchemik), `pupil` — Sowi Pupil.
  assert.deepEqual(Object.keys(GUIDES).sort(), [
    "farma",
    "fiolki",
    "jumper",
    "ogrody",
    "pupil",
    "runner",
    "sowa3",
    "swiat",
    "szklarnia",
    "trojki",
  ]);
  for (const id of ["runner", "jumper", "sowa3", "ogrody", "szklarnia", "trojki", "farma", "fiolki", "pupil"]) {
    assert.ok(GUIDES[id].summary && GUIDES[id].cards.length >= 4, id);
  }
});

test("menu główne ma przycisk instrukcji przy każdej karcie i zakładkę „Jak grać”", () => {
  const games = read("shared/menu/games.js");
  assert.match(games, /data-guide="\$\{game\.id\}"/);
  assert.match(games, /Jak grać w \$\{game\.name\}\?/);
  assert.match(read("shared/menu/guides.js"), /GUIDE_ORDER/);
});

test("każda gra dostaje Akademię przez SowieProgress, a nie dawny dok z instrukcją i rozszerzeniami", () => {
  assert.match(read("shared/meta/progress.js"), /from "\.\/academy\.js"/);
  for (const file of ["index.html", "menu.html", ...gameIndexes]) {
    const html = read(file);
    assert.doesNotMatch(html, /sowie-academy\.js|game-enhancements\.css|game-guides\.js|gameplay-expansion\.js/, file);
    assert.match(html, file.endsWith("/index.html") ? /data-sowie-game="/ : /data-sowie-menu/, file);
  }
});

test("Akademia ma wersjonowany zapis i idempotentne nagrody", () => {
  const source = read("shared/meta/academy.js");
  assert.match(source, /export const VERSION = 3/);
  assert.match(source, /academy\.awards\[id\]/);
  assert.match(source, /daily:/);
  assert.match(source, /weekly:/);
  assert.match(source, /achievement:/);
  assert.match(source, /feathers/);
  assert.match(source, /daily\.metrics/);
});
