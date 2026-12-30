# Stan prac — dwa nowe eventy: „Pogotowie Duszkowe” i „Noc Żywych Warzyw”

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. **To zadanie jest skończone i opublikowane
(2026-12-30)**; przy następnym plik zaczynamy od nowa. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Poprzednie zadanie, „Sowiedźmin i Potwór z Grządek” z większym plecakiem, jest skończone
i opublikowane (`git show 3c9a498:Analizy/STAN_PRAC.md`).

- Prośby właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersze K36–K39.
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.

## Gdzie jesteśmy

| Zadanie | Co                                                                                | Stan |
| ------- | --------------------------------------------------------------------------------- | ---- |
| K36     | Duszki 1: silnik i dane, tropienie w ośmiu grach, łapanie na strychu, finał       | ✅   |
| K36     | Duszki 2: rysunki, strój, lampka do Dziupli, podgląd dla właściciela              | ✅   |
| K36     | Duszki 3: testy, dokumentacja, instrukcje, `gotowy: true`, publikacja             | ✅   |
| K37     | Zombie 1: namiot na farmie, obrona pola, badania, lek, Niekciej                   | ✅   |
| K37     | Zombie 2: Koza Kamerdyner w domu Sówki i pomoc co rano                            | ✅   |
| K37     | Zombie 3: rysunki, strój, finał, podgląd dla właściciela                          | ✅   |
| K37     | Zombie 4: testy, dokumentacja, instrukcje, `gotowy: true`, publikacja             | ✅   |
| K38     | Na koniec: usunąć analizy wdrożonych eventów (15, 16, 18–21) i poprawić odwołania | ✅   |
| K39     | Ostatni krok: Atlas grafik dla obu eventów razem, w osobnym commicie              | ✅   |

## Najważniejsze: gra jest na produkcji i gracz cały czas gra

1. Zapis gracza jest najważniejszy: zdobyte stroje, Sowie Fiolki, Leszy i postęp eventów muszą zostać.
2. Oba nowe eventy przeszły pełne testy i są opublikowane. Rules bez zmian.
3. Eventy włącza tylko właściciel w panelu admina, naraz trwa jeden (K23).
4. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.

## Plany eventów

Oba eventy są wdrożone, więc ich plany są już tylko w historii: `git show 44ccf38:Analizy/STAN_PRAC.md`. Dokładny opis tego, co
powstało: `SowieEventy/docs/Documentation.md`, `SowiaFarma/docs/Documentation.md` i `SowieFiolki/docs/Documentation.md`.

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
