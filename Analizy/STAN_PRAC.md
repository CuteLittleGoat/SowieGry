# Stan prac — „Sowi Pupil”

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Poprzednie zadania są skończone i opublikowane: Sowie Fiolki, event „Sowa Alchemik” i mapa
„post-apo” (`git show be5498b:Analizy/STAN_PRAC.md`), „Kto liże cukierki?” (`git show 09c1cca:Analizy/STAN_PRAC.md`).

- Prośby właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersze K18–K24.
- Plan i różnice względem planu: `ANALIZA_17_Sowi_Pupil.md` (rozdz. 14 i 20).
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.

## Gdzie jesteśmy

**Na stronie od 2026-12-29 (`be5498b`):** Sowie Fiolki (ukryte do zdobycia nagrody), event „Eliksir Dobrego Hu-hu” (włącza go
właściciel w panelu admina), mapa „post-apo” w Sowich Ogrodach, blokada dwóch eventów naraz (K23) i Atlas grafik.

**Sowi Pupil (K24):** decyzje D1–D10 przyjęte według propozycji, bez wersji demo, w Kramiku także zabawki i ubranka.

| Etap | Co                                                                     | Stan              |
| ---- | ---------------------------------------------------------------------- | ----------------- |
| 1    | Reguły z `pupil` (publikuje właściciel)                                | ✅                |
| 2    | Zasady bez grafiki: potrzeby, 72 godziny, dorastanie, zapis, symulator | ✅                |
| 3    | 12 postaci i ich animacje (przyjęte z góry, bez czekania na oglądanie) | ✅                |
| 4–7  | Koszyki, pokoik, opieka, 9 zabaw, Wielki dzień, Babcia, Kramik, Album  | ✅                |
| 8    | Karta gry, zadania, osiągnięcia, „Jak grać?”, Rekordy, dokumentacja    | ✅                |
| 9    | Pełne testy i publikacja na `main`                                     | trwa              |
| 10   | Atlas grafik (osobny commit, ID od 18500)                              | po publikacji gry |

## Najważniejsze: gra jest na produkcji i gracz cały czas gra

1. Zapis gracza jest najważniejszy: zdobyty strój Sowy Noir i ślad po skończonym śledztwie muszą zostać.
2. Reguły znają gry `fiolki` i `pupil`; obie są w `GAME_IDS` (`shared/sowie-cloud.js`) i w rejestrze. Fiolki są ukryte do
   zdobycia nagrody.
3. Eventy włącza tylko właściciel w panelu admina.
4. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.

## Jak testować

- Szybko: `npm run syntax`, `npm run lint`, `npm run format:check`, `npm run html`, `npm run test:unit`.
- Testy w przeglądarce, wybrane pliki:
  `npx firebase emulators:exec --only firestore --project demo-sowiegry "npx playwright test --trace off tests/e2e/telefon/<plik>.spec.js"`.
  Gdy wersja Chromium się nie zgadza, ustaw `SOWIE_CHROMIUM` na ścieżkę zainstalowanej przeglądarki.
- Całość (`npm test`) trwa około 40 minut — przed każdym wypchnięciem kodu na `main`.
