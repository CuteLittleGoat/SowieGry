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

**Sowi Pupil (K24) jest na stronie od 2026-12-29 (`3a8c86a`)** razem z działem w Atlasie. Zadanie skończone. Decyzje D1–D10 przyjęte według propozycji, bez wersji demo, w Kramiku także zabawki i ubranka.

| Etap | Co                                                                     | Stan |
| ---- | ---------------------------------------------------------------------- | ---- |
| 1    | Reguły z `pupil` (publikuje właściciel)                                | ✅   |
| 2    | Zasady bez grafiki: potrzeby, 72 godziny, dorastanie, zapis, symulator | ✅   |
| 3    | 12 postaci i ich animacje (przyjęte z góry, bez czekania na oglądanie) | ✅   |
| 4–7  | Koszyki, pokoik, opieka, 9 zabaw, Wielki dzień, Babcia, Kramik, Album  | ✅   |
| 8    | Karta gry, zadania, osiągnięcia, „Jak grać?”, Rekordy, dokumentacja    | ✅   |
| 9    | Pełne testy i publikacja na `main` (`3a8c86a`, `sowiegry-v29`)         | ✅   |
| 10   | Atlas grafik (osobny commit, ID 18500–18796 i 2242–2248)               | ✅   |

## Najważniejsze: gra jest na produkcji i gracz cały czas gra

1. Zapis gracza jest najważniejszy: zdobyty strój Sowy Noir i ślad po skończonym śledztwie muszą zostać.
2. Reguły znają gry `fiolki` i `pupil`; obie są w `GAME_IDS` (`shared/sowie-cloud.js`) i w rejestrze. Fiolki są ukryte do
   zdobycia nagrody.
3. Eventy włącza tylko właściciel w panelu admina.
4. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.

## Dwie znane, rzadkie luki w zapisie (nienaprawiane bez zgody właściciela)

1. **Karta zamknięta przez przeglądarkę bez uprzedzenia.** Zmiana profilu czeka na wysłanie do 30 sekund, a do pamięci
   telefonu trafia dopiero przy `visibilitychange`/`pagehide`. Gdy telefon jest bardzo zajęty, przeglądarka może zamknąć
   kartę bez tych zdarzeń i zmiana sprzed chwili przepada. Sprawdzone 2026-12-29 na mocno obciążonym komputerze: gdy
   zdarzenie przyszło, zmiana była bezpieczna 20 razy na 20; bez zdarzenia przepadła. Przez to test „tło i zamknięta
   karta” (`tests/e2e/telefon/zapis-przy-wyjsciu.spec.js`) przy dużym obciążeniu czasem przechodzi dopiero za drugim
   razem. Pomysł: odkładać zmiany w pamięci telefonu od razu, a nie dopiero przy wyjściu.
2. **Top 10.** Zgubione potwierdzenie, odpowiedź serwera po ponad 3 sekundach i kolejna rozgrywka na tej samej stronie
   naraz: jeden starszy wynik może wypaść z listy top 10. Rekord i historia zostają.

## Jak testować

- Szybko: `npm run syntax`, `npm run lint`, `npm run format:check`, `npm run html`, `npm run test:unit`.
- Testy w przeglądarce, wybrane pliki:
  `npx firebase emulators:exec --only firestore --project demo-sowiegry "npx playwright test --trace off tests/e2e/telefon/<plik>.spec.js"`.
  Gdy wersja Chromium się nie zgadza, ustaw `SOWIE_CHROMIUM` na ścieżkę zainstalowanej przeglądarki.
- Całość (`npm test`) trwa od 40 minut do godziny — przed każdym wypchnięciem kodu na `main`.
