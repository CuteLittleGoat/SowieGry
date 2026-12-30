# Stan prac — eventy „Bunt Tostera 3000” i „Ostatnia czysta skarpetka”

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Poprzednie zadania są skończone i opublikowane: „Listy z Wysokiej Dziupli” (commit `abb328e`,
`git show abb328e:Analizy/STAN_PRAC.md`), „Sowi Pupil” i poprawki zapisu (`git show c478dc1:Analizy/STAN_PRAC.md`), Sowie Fiolki,
event „Sowa Alchemik” i mapa „post-apo” (`git show be5498b:Analizy/STAN_PRAC.md`), „Kto liże cukierki?”
(`git show 09c1cca:Analizy/STAN_PRAC.md`).

- Prośby właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersze K29 i K30.
- Plany: `ANALIZA_19_Bunt_Tostera_3000.md` i `ANALIZA_20_Ostatnia_czysta_skarpetka.md`.
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.

Następne zadanie (K31, „Sowiedźmin i Potwór z Grządek”): plan `ANALIZA_21_Sowiedzmin_i_Potwor_z_Grzadek.md` przyjęty
2026-12-30, wdrożenie idzie na gałęzi roboczej z `gotowy: false`. Na `main` nie trafia przed pełnymi testami.

## Gdzie jesteśmy

| Etap | Co                                                                    | Stan |
| ---- | --------------------------------------------------------------------- | ---- |
| 1    | Plany obu eventów                                                     | ✅   |
| 2    | Cyberpunk: Neonowo na Farmie, Prezes Toster, hasło, strój             | ✅   |
| 3    | Post-apo: skrzynki, wanna, skarpetki, strój                           | ✅   |
| 4    | Sowa z Pustkowia — nowa postać na wyprawy (K30)                       | ✅   |
| 5    | Testy, dokumentacja, instrukcje, Atlas grafik                         | ✅   |
| 6    | Pełne testy, `gotowy: true`, publikacja na `main`, sprawdzenie strony | 🔶   |

Etap 6 — zostało: pełne testy, wypchnięcie na `main`, sprawdzenie strony z `?cloud=memory` i wynik testów na GitHubie.

## Najważniejsze: gra jest na produkcji i gracz cały czas gra

1. Zapis gracza jest najważniejszy: zdobyte stroje, Sowie Fiolki i postęp eventów muszą zostać.
2. Eventy mają `gotowy: true`, ale nic się nie dzieje, dopóki właściciel ich nie włączy. Rules bez zmian.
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
