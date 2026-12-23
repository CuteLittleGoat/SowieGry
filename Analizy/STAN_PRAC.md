# Stan prac — Sowia Farma: „klep”, przychodnia „Anty-Bul”, ruch mieszkańców

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Dawna treść (wszystkie skończone etapy gier) jest w historii:
`git show ae60796:Analizy/STAN_PRAC.md`.

- Prośby właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące — 2026-12-23” (K1–K6).
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.
- Dokładny opis gry: `../SowiaFarma/docs/Documentation.md`.

## Najważniejsze: gra jest na produkcji i gracz cały czas gra

> „Więc póki nie skończysz niech budynek w grze będzie zamknięty i niedostępny — tak, żeby nic nie popsuć. Zwłaszcza
> w Firestore nic się błędnego nie zapisało.”

1. Budynek trafił na `main` dopiero cały gotowy i sprawdzony. W grze stoi zabity deskami, dopóki Wujek Roman nie
   przyśle listu (10. dzień i Ranga 1); do listu nic się w nim nie zapisuje.
2. Na `main` trafiają tylko etapy skończone i sprawdzone pełnym `npm test`.
3. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.
4. `firestore.rules` bez zmian. Identyfikatory w zapisie bez zmian (np. `chlebKukurydziany` zostaje — zmienia się
   tylko nazwa na ekranie).

## Plan i postęp

| Etap | Co                                                                                      | Stan        |
| ---- | --------------------------------------------------------------------------------------- | ----------- |
| 1    | Porządek w `Analizy/`, nowy `STAN_PRAC.md`                                              | ✅ zrobione |
| 2    | „chleb” → „klep” w grze, README i dokumentacji                                          | ✅ zrobione |
| 3    | Ruch mieszkańców Sowiogrodu, kózek, gości i Henia                                       | ✅ zrobione |
| 4    | Przychodnia „Anty-Bul”: budynek, wnętrze, lekarze, pacjenci, zabiegi, testy, instrukcja | ✅ zrobione |
| 5    | Pełne testy całości i wypchnięcie etapów 1–4 na `main`                                  | ✅ zrobione |
| 6    | Atlas grafik — na samym końcu, osobny commit                                            | ✅ zrobione |

### Etap 4 — gdzie co jest

`data/clinic.js` (lekarze, zabiegi, sprawy), `sim/clinic.js` i `sim/cures.js` (zasady i zapis `state.przychodnia`),
`render/art/clinic.js` (rysunki), `ui/clinic.js` (okna). Opis: `../SowiaFarma/docs/Documentation.md`, rozdz. 9zzt. Testy:
`tests/unit/farma-przychodnia.test.mjs`, `tests/e2e/telefon/farma-przychodnia.spec.js`.

### Zadanie skończone (2026-12-23)

Wszystkie etapy są na `main`: 1–2 w `f4c858c`, 3–6 w `1aa76ab`. Pełny `npm test` na zielono (956 testów jednostkowych,
12 reguł, 1170 w przeglądarce), testy na GitHubie też. Nic nie czeka — następne zadanie zaczyna się od nowej treści tego
pliku i nowych wierszy w `UWAGI_WLASCICIELA.md`.

### Etap 6 — atlas

Nowy dział `Uzyte_Grafiki/sekcje/farma-przychodnia.js` (ID 17000–17027), „klep” w opisach dań. Commit z atlasem jest ostatni.

## Jak wznowić

1. `git fetch origin main && git log --oneline -5` — ostatni commit etapu mówi, co już jest na `main`.
2. W tabeli wyżej znajdź pierwszy etap z ⏳ i jego opis niżej. Nie ma takiego — zadanie jest skończone.
3. `npm install`, potem testy (niżej).
4. Gałąź robocza: `claude/nice-feynman-gyuirg`; po zielonych testach to samo na `main`. Bez pull requestów.

## Jak testować

- Szybko: `npm run syntax`, `npm run lint`, `npm run format:check`, `npm run html`, `npm run test:unit`.
- Testy w przeglądarce, wybrane pliki:
  `npx firebase emulators:exec --only firestore --project demo-sowiegry "npx playwright test --trace off tests/e2e/telefon/<plik>.spec.js"`.
  Gdy wersja Chromium się nie zgadza, ustaw `SOWIE_CHROMIUM` na ścieżkę zainstalowanej przeglądarki.
- Całość (`npm test`) trwa około 40 minut — przed każdym wypchnięciem na `main`.
