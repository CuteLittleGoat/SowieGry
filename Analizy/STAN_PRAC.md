# Stan prac — „Sowi Pupil”

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Poprzednie zadania są skończone i opublikowane: Sowie Fiolki, event „Sowa Alchemik” i mapa
„post-apo” (`git show be5498b:Analizy/STAN_PRAC.md`), „Kto liże cukierki?” (`git show 09c1cca:Analizy/STAN_PRAC.md`).

- Prośby właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersze K18–K26.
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

## Luki w zapisie

Naprawione 2026-12-30 na prośbę właściciela („Napraw luki w zapisie”, uwaga K25; opis w `docs/Documentation.md`, rozdział
„Poczekalnia zapisów”, „Szkice” i „Rozgrywka bez potwierdzenia”):

1. **Karta zamknięta przez przeglądarkę bez uprzedzenia** — zmiany otwartej strony są od razu w pamięci telefonu. Przepaść
   może tylko zmiana z ostatniej sekundy lub dwóch, a skończona rozgrywka zostaje.
2. **Top 10** — gdy serwer spóźnia się z odpowiedzią o niepotwierdzonej rozgrywce, zapisy strony czekają na porównanie
   z bazą, a listy się łączą.
3. **Granie na zmianę na dwóch urządzeniach** („Napraw top 10”, uwaga K26; w dokumentacji rozdział o tej samej nazwie) —
   po starcie i po powrocie do karty strona sprawdza na serwerze profil i dokument gry zręcznościowej, a jej zapisy czekają
   na odpowiedź najwyżej 8 s. Wcześniej ginęły wyniki z top 10, a gdy gra stała otwarta w tle — także rekord
   i doświadczenie z drugiego urządzenia. Okno „Rekordy” też uzupełnia listę z serwera. Na stronie od 2026-12-30
   (`54fa52b`).

Znane, **nienaprawiane bez zgody właściciela** (wszystkie były wcześniej):

4. **Liczniki (np. zebrane liście) policzone dwa razy.** Gdy strona zniknie między zapisem w bazie a potwierdzeniem, SDK
   Firestore wysyła zapis drugi raz. Rozgrywki są chronione wpisem historii, a sam licznik nie. Nic nie ginie.
5. **Rozgrywka bez sieci na jednym urządzeniu po grze na drugim.** Strona nie ma jak sprawdzić bazy, więc po powrocie sieci
   lista top 10 (i rekord, jeśli tamten był wyższy) może się cofnąć. Historia rozgrywek zostaje.
6. **Dłuższa gra bez sieci.** Zmiany czekające ponad 10 minut mogą doliczyć doświadczenie i piórka dwa razy, na korzyść
   gracza.

Poza zapisem: **Sowie Fiolki w telefonie trzymanym poziomo.** Przelatująca fiolka przez ok. 0,3 s zasłania sąsiednią, więc
bardzo szybkie stuknięcie sąsiedniej podnosi tę lecącą (stąd czasem powtórka testu samouczka w `fiolki.spec.js`). Pomysł:
`pointer-events: none` na obrazku lecącej fiolki (`.fiolki-fiolka.is-leci .fiolki-obraz`). Czeka na decyzję właściciela.

## Jak testować

- Szybko: `npm run syntax`, `npm run lint`, `npm run format:check`, `npm run html`, `npm run test:unit`.
- Testy w przeglądarce, wybrane pliki:
  `npx firebase emulators:exec --only firestore --project demo-sowiegry "npx playwright test --trace off tests/e2e/telefon/<plik>.spec.js"`.
  Gdy wersja Chromium się nie zgadza, ustaw `SOWIE_CHROMIUM` na ścieżkę zainstalowanej przeglądarki.
- Całość (`npm test`) trwa od 40 minut do godziny — przed każdym wypchnięciem kodu na `main`.
