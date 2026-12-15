// Audyt kodu A1 (Analizy/STAN_PRAC.md, punkt 6.8) — narzędzie pomiaru, niczego nie zmienia w plikach.
// Użycie: node scripts/audyt-kodu.mjs [komentarze|eksporty|naglowki] [folder-lub-plik …]
//   komentarze — funkcje (deklaracje, strzałki z blokiem, metody, klasy) bez komentarza tuż nad nimi;
//   eksporty   — eksporty modułów ES, których nazwa nie pada w żadnym innym pliku repozytorium
//                („MART” — nieużywane także we własnym pliku, „wewn” — używane tylko we własnym pliku);
//   naglowki   — pliki JS / CSS / HTML bez komentarza na początku (w HTML — komentarz w pierwszych 1500 znakach).
// Bez listy folderów — całe repozytorium (pliki znane gitowi). Linie-separatory „// ---” nie liczą się jako komentarz.
import fs from "node:fs";
import { execSync } from "node:child_process";

const [mode = "komentarze", ...only] = process.argv.slice(2);
const files = execSync("git ls-files", { encoding: "utf8" })
  .split("\n")
  .filter((file) => /\.(js|mjs|cjs|html|css)$/.test(file));
const selected = files.filter((file) => !only.length || only.some((prefix) => file.startsWith(prefix)));

const KEYWORDS = new Set(["if", "for", "while", "switch", "catch", "function", "return", "else", "do", "try", "with"]);
const FUNCTION_PATTERNS = [
  /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z0-9_$]+)\s*\(/,
  /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z0-9_$]+)\s*=\s*(?:async\s*)?(?:\([^)]*\)?|[A-Za-z0-9_$]+)\s*=>/,
  /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z0-9_$]+)\s*=\s*(?:async\s+)?function\b/,
  /^\s*(?:static\s+)?(?:async\s+)?(?:get\s+|set\s+)?\*?([A-Za-z0-9_$]+)\s*\([^)]*\)\s*\{\s*$/,
  /^\s*([A-Za-z0-9_$]+)\s*:\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z0-9_$]+)\s*=>\s*\{\s*$/,
  /^\s*([A-Za-z0-9_$]+)\s*:\s*(?:async\s+)?function\b/,
  /^\s*(?:export\s+)?class\s+([A-Za-z0-9_$]+)/,
];

// Czy linia (po obcięciu spacji) jest komentarzem opisującym — separator „// ----” się nie liczy.
function isComment(line) {
  if (line.endsWith("*/")) return true;
  return line.startsWith("//") && !/^\/\/ ?(-{3,}|={3,})/.test(line);
}

// Funkcje bez komentarza nad nimi: wypisuje „plik (liczba)” i linie, na końcu podsumowanie.
function reportComments() {
  let total = 0;
  let missing = 0;
  for (const file of selected.filter((name) => /\.(js|mjs|cjs)$/.test(name))) {
    const lines = fs.readFileSync(file, "utf8").split("\n");
    const out = [];
    lines.forEach((line, index) => {
      const name = FUNCTION_PATTERNS.map((pattern) => line.match(pattern)?.[1]).find(Boolean);
      if (!name || KEYWORDS.has(name)) return;
      total += 1;
      let previous = index - 1;
      while (previous >= 0 && lines[previous].trim() === "") previous -= 1;
      if (isComment((lines[previous] || "").trim())) return;
      missing += 1;
      out.push(`${index + 1}: ${line.trim().slice(0, 110)}`);
    });
    if (out.length) console.log(`## ${file} (${out.length})\n${out.join("\n")}`);
  }
  console.log(`funkcji ${total}, bez komentarza ${missing}`);
}

// Eksporty, których nazwy nie ma w innych plikach (pliki importowane w całości — `import * as` — są pomijane).
function reportExports() {
  const texts = new Map(files.map((file) => [file, fs.readFileSync(file, "utf8")]));
  const namespaced = new Set();
  for (const [file, text] of texts) {
    for (const match of text.matchAll(/import\s+\*\s+as\s+\w+\s+from\s+"([^"]+)"/g)) {
      namespaced.add(new URL(match[1], `file:///${file}`).pathname.slice(1));
    }
  }
  for (const file of selected.filter((name) => /\.(js|mjs)$/.test(name) && !namespaced.has(name))) {
    const source = texts.get(file);
    const names = new Set();
    for (const match of source.matchAll(
      /^export\s+(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z0-9_$]+)/gm,
    )) {
      names.add(match[1]);
    }
    for (const match of source.matchAll(/^export\s*\{([^}]+)\}/gm)) {
      for (const part of match[1].split(",")) {
        const name = part
          .trim()
          .split(/\s+as\s+/)
          .pop();
        if (name) names.add(name);
      }
    }
    for (const name of names) {
      const word = new RegExp(`\\b${name.replace(/\$/g, "\\$")}\\b`, "g");
      const elsewhere = [...texts].some(([other, text]) => other !== file && text.search(word) !== -1);
      if (elsewhere) continue;
      const inside = (source.match(word) || []).length;
      console.log(`${inside > 1 ? "wewn" : "MART"} ${file} ${name} (${inside}×)`);
    }
  }
}

// Pliki bez komentarza na początku.
function reportHeaders() {
  let count = 0;
  for (const file of selected) {
    const source = fs.readFileSync(file, "utf8");
    const first = source.replace(/^#!.*\n/, "").trimStart();
    const ok = file.endsWith(".html") ? source.slice(0, 1500).includes("<!--") : /^(\/\/|\/\*)/.test(first);
    if (!ok) {
      count += 1;
      console.log(file);
    }
  }
  console.log(`plików ${selected.length}, bez komentarza na początku ${count}`);
}

if (mode === "eksporty") reportExports();
else if (mode === "naglowki") reportHeaders();
else reportComments();
