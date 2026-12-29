// Konfiguracja ESLint (npm run lint): podstawowe reguły błędów dla całego repozytorium. Pliki .js są domyślnie
// klasycznymi skryptami, a foldery z package.json {"type": "module"} — modułami ES (lista niżej; nowy folder gry
// trzeba tu dopisać). sw.js dostaje zmienne service workera, pliki .mjs (testy, skrypty) — zmienne Node.js.
const globals = require("globals");

module.exports = [
  {
    ignores: ["node_modules/**", "playwright-report/**", "test-results/**"],
  },
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "script",
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      "no-dupe-args": "error",
      "no-dupe-keys": "error",
      "no-duplicate-case": "error",
      "no-unreachable": "error",
      "no-unexpected-multiline": "error",
      "valid-typeof": "error",
    },
  },
  {
    // Moduły ES Sowiego Silnika i stron na nim opartych (katalogi z package.json "type": "module").
    files: [
      "shared/engine/**/*.js",
      "shared/world/**/*.js",
      "shared/ui/**/*.js",
      "shared/meta/**/*.js",
      "shared/menu/**/*.js",
      "shared/dziupla/**/*.js",
      "lab/**/*.js",
      "SowiaUcieczka/**/*.js",
      "SowieTory/**/*.js",
      "SowaWChmurach/**/*.js",
      "LaczIHoduj/**/*.js",
      "SowieOgrody/ogrod/**/*.js",
      "SowieTrojki/**/*.js",
      "SowieFiolki/**/*.js",
      "SowiPupil/**/*.js",
      "SowiaFarma/**/*.js",
      "SowieEventy/**/*.js",
      "Admin/**/*.js",
      "Uzyte_Grafiki/**/*.js",
    ],
    languageOptions: {
      sourceType: "module",
    },
  },
  {
    files: ["sw.js"],
    languageOptions: {
      globals: globals.serviceworker,
    },
  },
  {
    files: ["**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.node,
    },
  },
];
