#!/usr/bin/env bash
# Kontrola składni (`npm run syntax`): `node --check` każdego pliku .js w repozytorium (bez .git, node_modules
# i playwright-report). Pliki .mjs i .cjs sprawdza ESLint (`npm run lint`).
set -euo pipefail

while IFS= read -r -d '' file; do
  echo "Checking ${file}"
  node --check "${file}"
done < <(find . -type f -name '*.js' -not -path './.git/*' -not -path './node_modules/*' -not -path './playwright-report/*' -print0)
