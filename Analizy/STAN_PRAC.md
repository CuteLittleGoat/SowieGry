# Stan prac — „Sowie Fiolki” i event „Sowa Alchemik”

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Poprzednie zadanie (Sowie Eventy, „Kto liże cukierki?”) jest skończone; jego opis:
`git show 09c1cca:Analizy/STAN_PRAC.md`.

- Prośby właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersze K18–K20.
- Cały plan: `ANALIZA_16_Sowie_Fiolki_Sowa_Alchemik.md`.
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.

## Gdzie jesteśmy

**Gotowa jest tylko analiza (2026-12-29). Kodu gry i eventu jeszcze nie ma i nie zaczynamy bez polecenia
właściciela.** Karta „Sowie Eventy” w panelu admina jest już zwijana (K19).

Czekamy na właściciela:

1. decyzje D1–D8 (Analiza 16, rozdz. 14); brak odpowiedzi przy poleceniu wdrożenia oznacza zgodę na propozycje,
2. publikację reguł z `FIRESTORE_RULES_DO_WKLEJENIA.txt` (K20) — potrzebna przed etapem 5.

| Etap | Co                                                                   | Stan      |
| ---- | -------------------------------------------------------------------- | --------- |
| 0    | Analiza                                                              | ✅ gotowa |
| 1    | Reguły Firestore z grą `fiolki` (publikuje właściciel)               | ⏳        |
| 2    | Zasady, rozwiązywanie i losowanie plansz                             | —         |
| 3    | Strona gry (podgląd tylko z `?cloud=memory`)                         | —         |
| 4    | Uogólnienie silnika eventów, Noir bez zmian                          | —         |
| 5    | Rejestr gier, `GAME_IDS`, `firestore.rules`, ukrycie gry do zdobycia | —         |
| 6    | Farma: liczniki, napisy, kociołek                                    | —         |
| 7    | Dziupla: Sowa Alchemik, Księga receptur, finał, nagroda              | —         |
| 8    | Przejście całego eventu, dokumentacja, `gotowy: true`                | —         |
| 9    | Atlas grafik (osobny commit)                                         | —         |

## Najważniejsze: gra jest na produkcji i gracz cały czas gra

1. Trwa event „Kto liże cukierki?”. Gracz jest w trakcie śledztwa (jedno urządzenie naraz), więc każda zmiana musi
   zostawić zdobyte wskazówki. Etapy 4 i 6 najlepiej wypuścić po zakończeniu śledztwa.
2. **Gra nie może trafić do `GAME_IDS` przed publikacją reguł.** Obecne reguły odrzucają całą paczkę zapisu, razem
   z profilem gracza (sprawdzone na emulatorze).
3. Eventy włącza tylko właściciel w panelu admina.
4. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.

## Jak testować

- Szybko: `npm run syntax`, `npm run lint`, `npm run format:check`, `npm run html`, `npm run test:unit`.
- Testy w przeglądarce, wybrane pliki:
  `npx firebase emulators:exec --only firestore --project demo-sowiegry "npx playwright test --trace off tests/e2e/telefon/<plik>.spec.js"`.
  Gdy wersja Chromium się nie zgadza, ustaw `SOWIE_CHROMIUM` na ścieżkę zainstalowanej przeglądarki.
- Całość (`npm test`) trwa około 40 minut — przed każdym wypchnięciem kodu na `main`.
