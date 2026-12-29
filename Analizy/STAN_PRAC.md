# Stan prac — „Sowie Fiolki” i event „Sowa Alchemik”

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Poprzednie zadanie (Sowie Eventy, „Kto liże cukierki?”) jest skończone; jego opis:
`git show 09c1cca:Analizy/STAN_PRAC.md`.

- Prośby właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersze K18–K24.
- Cały plan: `ANALIZA_16_Sowie_Fiolki_Sowa_Alchemik.md`.
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.

## Gdzie jesteśmy

**Trwa wdrażanie (polecenie właściciela z 2026-12-29, K21).** Decyzje D1–D8 z Analizy 16 są przyjęte według propozycji.
Gracz skończył śledztwo Sowy Noir, więc zmiany w silniku eventów i na Farmie mogą iść na `main` od razu po testach.
Reguły z grą `fiolki` są opublikowane (K20). Po evencie, a przed Atlasem, dochodzi nowa mapa w Sowich Ogrodach (K22).

| Etap | Co                                                      | Stan      |
| ---- | ------------------------------------------------------- | --------- |
| 0    | Analiza                                                 | ✅ gotowa |
| 1    | Reguły Firestore z grą `fiolki` (publikuje właściciel)  | ✅        |
| 2    | Zasady, rozwiązywanie i losowanie plansz                | ✅        |
| 3    | Strona gry (podgląd tylko z `?cloud=memory`)            | ✅        |
| 4    | Uogólnienie silnika eventów, Noir bez zmian             | ✅        |
| 5    | Rejestr gier, `GAME_IDS`, ukrycie gry do zdobycia       | ✅        |
| 6    | Farma: liczniki, napisy, kociołek                       | ✅        |
| 7    | Dziupla: Sowa Alchemik, Księga receptur, finał, nagroda | ✅        |
| 8    | Przejście całego eventu, dokumentacja, `gotowy: true`   | ✅        |
| 8a   | Sowie Ogrody: mapa „post-apo” (K22)                     | ✅        |
| 9    | Atlas grafik (osobny commit)                            | ✅        |

Etapy 2–8a idą na `main` razem, po pełnych testach. Atlas grafik (etap 9) idzie zaraz po nich, w osobnym commicie.

## Następne zadanie: „Sowi Pupil” (K24)

Plan: `ANALIZA_17_Sowi_Pupil.md`, decyzje D1–D10 przyjęte według propozycji, bez wersji demo; w Kramiku także zabawki i ubranka (prośba z 2026-12-29). Praca na gałęzi roboczej,
w osobnych commitach, dopiero po publikacji etapów 2–9 z tabeli wyżej.

| Etap | Co                                                                     | Stan |
| ---- | ---------------------------------------------------------------------- | ---- |
| 1    | Reguły z `pupil` (publikuje właściciel)                                | ✅   |
| 2    | Zasady bez grafiki: potrzeby, 72 godziny, dorastanie, zapis, symulator | ✅   |
| 3    | 12 postaci i ich animacje (przyjęte z góry, bez czekania na oglądanie) |      |
| 4–10 | Reszta według rozdz. 14 analizy                                        |      |

## Najważniejsze: gra jest na produkcji i gracz cały czas gra

1. Zapis gracza jest najważniejszy: zdobyty strój Sowy Noir i ślad po skończonym śledztwie muszą zostać.
2. Reguły znają grę `fiolki`, a od etapu 5 jest ona w `GAME_IDS` (`shared/sowie-cloud.js`) i w rejestrze, ukryta do zdobycia nagrody.
3. Eventy włącza tylko właściciel w panelu admina.
4. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.

## Jak testować

- Szybko: `npm run syntax`, `npm run lint`, `npm run format:check`, `npm run html`, `npm run test:unit`.
- Testy w przeglądarce, wybrane pliki:
  `npx firebase emulators:exec --only firestore --project demo-sowiegry "npx playwright test --trace off tests/e2e/telefon/<plik>.spec.js"`.
  Gdy wersja Chromium się nie zgadza, ustaw `SOWIE_CHROMIUM` na ścieżkę zainstalowanej przeglądarki.
- Całość (`npm test`) trwa około 40 minut — przed każdym wypchnięciem kodu na `main`.
