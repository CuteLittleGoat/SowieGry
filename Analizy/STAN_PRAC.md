# Stan prac — event „Listy z Wysokiej Dziupli” (Sowa Czarodziej)

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Poprzednie zadania są skończone i opublikowane: „Sowi Pupil” i poprawki zapisu
(`git show c478dc1:Analizy/STAN_PRAC.md`), Sowie Fiolki, event „Sowa Alchemik” i mapa „post-apo”
(`git show be5498b:Analizy/STAN_PRAC.md`), „Kto liże cukierki?” (`git show 09c1cca:Analizy/STAN_PRAC.md`).

- Prośba właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersz K28.
- Plan: `ANALIZA_18_Listy_z_Wysokiej_Dziupli.md`.
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.

## Gdzie jesteśmy

| Etap | Co                                                   | Stan |
| ---- | ---------------------------------------------------- | ---- |
| 1    | Plan                                                 | ✅   |
| 2    | Silnik i dane eventu (`gotowy: false`)               | ✅   |
| 3    | Rysunki, strój „Sowa Czarodziej”, finał z zaklęciami | ✅   |
| 4    | Testy i dokumentacja                                 | ✅   |
| 5    | Pełne testy, `gotowy: true`, publikacja na `main`    | 🔶   |
| 6    | Atlas grafik (razem z eventem, test go wymaga)       | ✅   |

Etap 5 — zostało: pełne testy, wypchnięcie na `main`, sprawdzenie strony z `?cloud=memory` i wynik testów na GitHubie.

## Najważniejsze: gra jest na produkcji i gracz cały czas gra

1. Zapis gracza jest najważniejszy: zdobyte stroje (Noir, Alchemik), Sowie Fiolki i postęp eventów muszą zostać.
2. Event ma `gotowy: true`, ale nic się nie dzieje, dopóki właściciel go nie włączy. Rules bez zmian.
3. Eventy włącza tylko właściciel w panelu admina, naraz trwa jeden (K23).
4. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.

## Znane luki w zapisie

Znane, **nienaprawiane bez zgody właściciela** (wszystkie były wcześniej):

1. **Liczniki (np. zebrane liście) policzone dwa razy.** Gdy strona zniknie między zapisem w bazie a potwierdzeniem, SDK
   Firestore wysyła zapis drugi raz. Rozgrywki są chronione wpisem historii, a sam licznik nie. Nic nie ginie.
2. **Rozgrywka bez sieci na jednym urządzeniu po grze na drugim.** Strona nie ma jak sprawdzić bazy, więc po powrocie sieci
   lista top 10 (i rekord, jeśli tamten był wyższy) może się cofnąć. Historia rozgrywek zostaje.
3. **Dłuższa gra bez sieci.** Zmiany czekające ponad 10 minut mogą doliczyć doświadczenie i piórka dwa razy, na korzyść
   gracza.

## Jak testować

- Szybko: `npm run syntax`, `npm run lint`, `npm run format:check`, `npm run html`, `npm run test:unit`.
- Testy w przeglądarce, wybrane pliki:
  `npx firebase emulators:exec --only firestore --project demo-sowiegry "npx playwright test --trace off tests/e2e/telefon/<plik>.spec.js"`.
  Gdy wersja Chromium się nie zgadza, ustaw `SOWIE_CHROMIUM` na ścieżkę zainstalowanej przeglądarki.
- Całość (`npm test`) trwa od 40 minut do godziny — przed każdym wypchnięciem kodu na `main`.
