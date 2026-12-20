// Komentarz na początku każdego pliku kodu (audyt A1, 2026-12-20): pliki JS, CSS i skrypty powłoki zaczynają się
// komentarzem z opisem pliku i jego powiązań (po ewentualnym `#!`), strony HTML mają komentarz w pierwszych 1500
// znakach (po `<!doctype>` i `<head>`). Lista plików — z gita (tylko pliki w repozytorium, bez node_modules).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const files = execFileSync("git", ["ls-files"], { encoding: "utf8" })
  .split("\n")
  .filter((file) => /\.(js|mjs|cjs|css|html|sh)$/.test(file));

// Czy plik zaczyna się komentarzem (HTML — komentarz blisko początku).
function hasHeader(file) {
  const source = readFileSync(file, "utf8");
  if (file.endsWith(".html")) return source.slice(0, 1500).includes("<!--");
  const first = source.replace(/^#!.*\n/, "").trimStart();
  if (file.endsWith(".sh")) return first.startsWith("#");
  return /^(\/\/|\/\*)/.test(first);
}

test("każdy plik kodu zaczyna się komentarzem z opisem (audyt A1)", () => {
  assert.ok(files.length > 300, `za mało plików z gita: ${files.length}`);
  const missing = files.filter((file) => !hasHeader(file));
  assert.deepEqual(missing, [], `pliki bez komentarza na początku: ${missing.join(", ")}`);
});
