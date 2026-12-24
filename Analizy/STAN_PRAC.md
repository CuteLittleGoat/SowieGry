# Stan prac — Sowie Ogrody: 10 nowych plansz (rozdziały 23–32)

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Poprzednie zadanie (Sowia Farma: „klep”, przychodnia „Anty-Bul”, ruch mieszkańców) jest
skończone; jego opis: `git show aa51dbf:Analizy/STAN_PRAC.md`.

- Prośby właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersze K7, K8 i K9.
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.
- Dokładny opis gry: `../SowieOgrody/docs/Documentation.md` (szukaj „uwaga K8”).

## Najważniejsze: gra jest na produkcji i gracz cały czas gra

1. Na `main` trafia tylko całość: nowe plansze są od razu grywalne do końca, więc nic nie musi być zamknięte.
2. Zapis gracza się nie zmienia (`saveVersion` 3). Rozdziały, rośliny i ulepszenia są tylko dopisane na końcu list.
   Sprawdza to test „zapis po 22 rozdziałach”.
3. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.
4. `firestore.rules` bez zmian.

## Co powstało

Rozdziały 23–32: Podwodny ogród, Cukierkowa kraina, Kozia hala, Herbaciany ogród, Ogród czasu, Dolina dinozaurów,
Muzyczny ogród, Kraina zorzy, Kosmiczny ogród, Sowi gaj. Każdy ma animowane tło, dwie nowe rośliny i trzy ulepszenia.

| Etap | Co                                                                         | Stan        |
| ---- | -------------------------------------------------------------------------- | ----------- |
| 1    | Uwaga o czasie testów w dokumentacji, limit testów na GitHubie 50 → 75 min | ✅ zrobione |
| 2    | Dane: rozdziały, cele, rośliny, ulepszenia, ceny z symulatora              | ✅ zrobione |
| 3    | Rysunki 20 roślin (`plants.js`) i 10 teł (`decor.js`)                      | ✅ zrobione |
| 4    | Testy jednostkowe i w przeglądarce, instrukcja i dokumentacja              | ✅ zrobione |
| 5    | Pełny `npm test`, `main`                                                   | ✅ zrobione |
| 6    | Atlas grafik (110 nowych numerów ID) — osobny commit                       | ✅ zrobione |
| 7    | „Problemy i rozwiązania” w dokumentacji gry (K9)                           | ✅ zrobione |

### Zadanie skończone (2026-12-24)

Pełny `npm test` na zielono: 960 testów jednostkowych, 12 reguł, 1175 w przeglądarce. Wszystko trafiło na `main` razem
z tym wpisem. Do sprawdzenia na telefonie gracza: czy tło Krainy zorzy (rozdział 30) nie przycina — jest najcięższe.
Przed następnym pakietem plansz przeczytać rozdz. „Problemy i rozwiązania” w `../SowieOgrody/docs/Documentation.md`.

## Gdzie co jest

- `SowieOgrody/ogrod/config.js` — koniec list `CHAPTERS`, `PLANT_LIST` i `UPGRADES`.
- `SowieOgrody/ogrod/plants.js` — kształty pod nagłówkiem „Rozdziały 23–32 — dalekie krainy”.
- `SowieOgrody/ogrod/decor.js` — tła i pomocnicze pod nagłówkami „Rozdziały 23–32”.
- `SowieOgrody/ogrod/render.js` — `PLANT_BOUNDS` (zmierzone zasięgi roślin).
- Testy: `tests/unit/ogrody-krainy.test.mjs`, `tests/unit/ogrody-symulator.mjs` (wspólny symulator),
  `tests/unit/ogrody-po-22.json` (zapis gracza po 22 rozdziałach), `tests/e2e/telefon/ogrody-nowe.spec.js`.

## Jak wznowić

1. `git fetch origin main && git log --oneline -5` — ostatni commit etapu mówi, co już jest na `main`.
2. W tabeli wyżej znajdź pierwszy etap z ⏳. Nie ma takiego — zadanie jest skończone.
3. `npm install`, potem testy (niżej).
4. Gałąź robocza: `claude/nice-feynman-gyuirg`; po zielonych testach to samo na `main`. Bez pull requestów.

## Jak testować

- Szybko: `npm run syntax`, `npm run lint`, `npm run format:check`, `npm run html`, `npm run test:unit`.
- Testy w przeglądarce, wybrane pliki:
  `npx firebase emulators:exec --only firestore --project demo-sowiegry "npx playwright test --trace off tests/e2e/telefon/<plik>.spec.js"`.
  Gdy wersja Chromium się nie zgadza, ustaw `SOWIE_CHROMIUM` na ścieżkę zainstalowanej przeglądarki.
- Całość (`npm test`) trwa około 40 minut — przed każdym wypchnięciem na `main`.
