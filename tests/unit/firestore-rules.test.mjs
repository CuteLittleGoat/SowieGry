import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const read = (path) => readFile(path, "utf8");

// Kopia reguł w repo = reguły do publikacji z Analizy 8 (Załącznik B, Sowia Farma — F9, 2026-12-01): reguły z Analizy 7b
// (Załącznik B, Wypluffki — 2026-11-24) z dopisanym „farma” na liście gier. Część „SowieGry” jest słowo w słowo taka
// jak reguły nowego projektu z Analizy PRZENIESIENIE_FIRESTORE.md (rozdz. 3).
const appendixBlock = async (file) => {
  const analysis = await read(file);
  const appendix = analysis.slice(analysis.indexOf("## Załącznik B."), analysis.indexOf("## Załącznik C."));
  const block = appendix.match(/```\n([\s\S]*?)```/);
  assert.ok(block, `Brak bloku reguł w Załączniku B (${file})`);
  return block[1];
};

test("firestore.rules jest dokładną kopią reguł z Analizy 8 (Załącznik B) = Analiza 7b + „farma”", async () => {
  const rules = await read("firestore.rules");
  assert.equal(rules, await appendixBlock("Analizy/ANALIZA_8_Nowa_gra_Sowia_Farma.md"));
  // Jedyna zmiana względem Analizy 7b: „farma” dopisana na końcu listy gier.
  const before = rules.replace(', "trojki", "farma"]', ', "trojki"]');
  assert.equal(before, await appendixBlock("Analizy/ANALIZA_7b_Mikroplatnosci.md"));

  const plan = await read("Analizy/PRZENIESIENIE_FIRESTORE.md");
  const section = plan.slice(plan.indexOf("## 3."), plan.indexOf("## 4."));
  const original = section.match(/```\n([\s\S]*?)```/)[1];
  // Reguły nowego projektu bez dwóch ostatnich nawiasów (koniec bloku dokumentów i usługi) — początek nowych reguł.
  const sowiegry = original.slice(0, original.lastIndexOf("  }\n}"));
  assert.ok(before.startsWith(sowiegry), "część SowieGry bez zmian (poza „farma” na liście gier)");
  assert.doesNotMatch(rules, /sciezka=\*\*/, "bez reguły ogólnej starego projektu");
  assert.match(rules, /"szklarnia", "trojki", "farma"\]/);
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
