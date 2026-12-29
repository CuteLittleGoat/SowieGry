# Stan prac — Sowie Eventy: „Kto liże cukierki?” (Sowa Noir)

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Poprzednie zadanie (Sowie Ogrody: 10 nowych plansz, rozdziały 23–32) jest skończone; jego
opis: `git show ecf8cbd:Analizy/STAN_PRAC.md`.

- Prośby właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersze K10–K17.
- Cały plan: `ANALIZA_15_Sowie_Eventy_Sowa_Noir.md`.
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.

## Gdzie jesteśmy

**Event trwa (2026-12-29).** Właściciel przyjął wszystkie propozycje (D1–D6), kazał wdrażać i sam włączył event. Gracz jest
w trakcie śledztwa (jedno urządzenie naraz), więc każda poprawka musi zostawić zdobyte wskazówki. Wszystkie etapy są
zrobione. Po nich: poczekalnia zapisów (K15; zmiany sprzed szybkiego wyjścia ze strony nie przepadają, a wynik
biegu zostaje w top 10 także wtedy, gdy strona wyjdzie przed potwierdzeniem z serwera —
`../docs/Documentation.md`, rozdz. „Poczekalnia zapisów”), przechylanie telefonu w Sowie w Chmurach (K16) i starsze
rośliny z powrotem w losowaniu nasion w Łącz i Hoduj (K17).

| Etap | Co                                                                                | Stan      |
| ---- | --------------------------------------------------------------------------------- | --------- |
| 0    | Analiza                                                                           | ✅ gotowa |
| 1    | Folder `SowieEventy/`, rejestr, silnik, `cloud.eventy`, testy jednostkowe i reguł | ✅        |
| 2    | Skórka Sowa Noir i „posiadane = portfel + eventy” (jeden commit)                  | ✅        |
| 3    | Dziupla: Sowa Noir w oknie, karta sprawy, Teczka, finał                           | ✅        |
| 4    | Panel admina: karta „Sowie Eventy”                                                | ✅        |
| 5    | Wskazówki w Ucieczce, Torach i Chmurach                                           | ✅        |
| 6    | Wskazówki w Trójkach, Łącz i Hoduj, Ogrodach i na Farmie                          | ✅        |
| 7    | Przejście całego śledztwa, dokumentacja, `gotowy: true`                           | ✅        |
| 8    | Atlas grafik (osobny commit)                                                      | ✅        |

## Najważniejsze przy wdrożeniu: gra jest na produkcji i gracz cały czas gra

1. Od etapu 7 event ma `gotowy: true`: panel pozwala go włączyć, ale robi to tylko właściciel. My go nie włączamy.
2. Etap 2 w jednym commicie: bez poprawki `reconcileLooks()` Szafa zdejmie strój zdobyty w evencie (Analiza 15,
   rozdz. 5).
3. `firestore.rules` bez zmian — plan sprawdzony na emulatorze z obecnymi regułami (Analiza 15, rozdz. 7.4). Gdyby zmiana
   okazała się potrzebna: osobny plik z całą treścią do wklejenia, a kod dopiero po publikacji reguł (K11).
4. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.

## Jak wznowić

1. `git fetch origin main && git log --oneline -5` — ostatni commit etapu mówi, co już jest na `main`.
2. W tabeli wyżej znajdź pierwszy etap z ⏳ i przeczytaj jego rozdziały w Analizie 15.
3. `npm install`, potem testy (niżej).
4. Gałąź robocza bieżącej sesji; po zielonych testach to samo na `main`. Bez pull requestów.

## Jak testować

- Szybko: `npm run syntax`, `npm run lint`, `npm run format:check`, `npm run html`, `npm run test:unit`.
- Testy w przeglądarce, wybrane pliki:
  `npx firebase emulators:exec --only firestore --project demo-sowiegry "npx playwright test --trace off tests/e2e/telefon/<plik>.spec.js"`.
  Gdy wersja Chromium się nie zgadza, ustaw `SOWIE_CHROMIUM` na ścieżkę zainstalowanej przeglądarki.
- Całość (`npm test`) trwa około 40 minut — przed każdym wypchnięciem kodu na `main`.
