// Atlas grafik — nadaje numery ID nowym grafikom (Uzyte_Grafiki/atlas-id.js). Numery już nadane się nie zmieniają;
// nowa grafika dostaje pierwszy wolny numer w zakresie swojego działu (np. Sowia Farma — rośliny 10000–10999).
// Uruchomienie po dopisaniu grafiki do działu w Uzyte_Grafiki/sekcje/:  node scripts/atlas-id.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ATLAS_IDS } from "../Uzyte_Grafiki/atlas-id.js";
import { SECTIONS } from "../Uzyte_Grafiki/sekcje/index.js";

const target = fileURLToPath(new URL("../Uzyte_Grafiki/atlas-id.js", import.meta.url));
const ids = { ...ATLAS_IDS };
const used = new Set(Object.values(ids));
let added = 0;
for (const section of SECTIONS) {
  const [start, end] = section.range;
  for (const group of section.groups) {
    for (const entry of group.items) {
      if (ids[entry.key]) continue;
      let next = start;
      while (used.has(next)) next += 1;
      if (next > end) throw new Error(`Dział ${section.id}: brak wolnych numerów w zakresie ${start}–${end}`);
      ids[entry.key] = next;
      used.add(next);
      added += 1;
    }
  }
}
const lines = Object.entries(ids)
  .sort((a, b) => a[1] - b[1])
  .map(([key, id]) => `  ${JSON.stringify(key)}: ${id},`);
writeFileSync(
  target,
  [
    "// Atlas grafik — stałe numery ID grafik (klucz wpisu → numer). Plik dopisuje `node scripts/atlas-id.mjs`:",
    "// numerów nie zmieniamy i nie usuwamy (właściciel zleca zmiany „grafika o ID …”), nowe tylko dochodzą.",
    "export const ATLAS_IDS = Object.freeze({",
    ...lines,
    "});",
    "",
  ].join("\n"),
);
console.log(`Atlas grafik: ${Object.keys(ids).length} numerów ID (nowych: ${added}).`);
