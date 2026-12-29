// Reguły Firestore: plik w repozytorium jest kopią opublikowanych reguł, a testy biegną tylko na emulatorze.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

// Plik z repozytorium jako tekst.
const read = (path) => readFile(path, "utf8");

// Kopia reguł w repo = reguły opublikowane przez właściciela w projekcie `sowiegry-1e1f9` (2026-12-29:
// część SowieGry z przeniesienia bazy 2026-11-23, portfel Wypluffków z etapu W2, „farma” od 2026-12-02 i „fiolki” —
// miejsce dla przyszłej gry Sowie Fiolki, Analiza 16).
// Dawniej test porównywał plik z blokami reguł w Analizach 7b i 8 i w PRZENIESIENIE_FIRESTORE.md — te analizy
// usunięto 2026-12-07 (wszystko wdrożone), więc wzorcem jest odcisk SHA-256 opublikowanych reguł. Każda zmiana
// `firestore.rules` oblewa ten test: najpierw nowa publikacja przez właściciela, potem nowy odcisk w tym miejscu.
const PUBLISHED_SHA256 = "3cad2ed145e7b62f4b520a1771af400d8b242441c1e4005ef09712cb944bad10";

test("firestore.rules jest dokładną kopią reguł opublikowanych 2026-12-29 (odcisk SHA-256)", async () => {
  const rules = await read("firestore.rules");
  assert.equal(createHash("sha256").update(rules, "utf8").digest("hex"), PUBLISHED_SHA256);
  assert.doesNotMatch(rules, /sciezka=\*\*/, "bez reguły ogólnej starego projektu");
  assert.match(rules, /"szklarnia", "trojki", "farma", "fiolki"\]/);
  assert.match(rules, /match \/sowiegry_wypluffki\/portfel/);
});

test("firebase.json konfiguruje tylko emulator Firestore z plikiem reguł", async () => {
  const config = JSON.parse(await read("firebase.json"));
  assert.deepEqual(Object.keys(config).sort(), ["emulators", "firestore"]);
  assert.equal(config.firestore.rules, "firestore.rules");
  assert.equal(config.emulators.firestore.host, "127.0.0.1");
  assert.equal(config.emulators.firestore.port, 8080);
});

test("testy przeglądarkowe biegną na emulatorze projektu demonstracyjnego", async () => {
  const pkg = JSON.parse(await read("package.json"));
  assert.match(pkg.scripts["test:e2e"], /emulators:exec --only firestore --project demo-sowiegry/);
});
