# Stan prac — dwa nowe eventy: „Pogotowie Duszkowe” i „Noc Żywych Warzyw”

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Jest tu też krótki plan obu eventów, więc nie mają osobnych plików z analizą. Poprzednie zadanie,
„Sowiedźmin i Potwór z Grządek” z większym plecakiem, jest skończone i opublikowane (`git show 3c9a498:Analizy/STAN_PRAC.md`).

- Prośby właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersze K36–K39.
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.

## Gdzie jesteśmy

| Zadanie | Co                                                                                | Stan |
| ------- | --------------------------------------------------------------------------------- | ---- |
| K36     | Duszki 1: silnik i dane, tropienie w ośmiu grach, łapanie na strychu, finał       | ✅   |
| K36     | Duszki 2: rysunki, strój, lampka do Dziupli, podgląd dla właściciela              | ✅   |
| K36     | Duszki 3: testy, dokumentacja, instrukcje, `gotowy: true`, publikacja             | ⏳   |
| K37     | Zombie 1: namiot na farmie, obrona pola, badania, lek, Niekciej                   | ⏳   |
| K37     | Zombie 2: Koza Kamerdyner w domu Sówki i pomoc co rano                            | ⏳   |
| K37     | Zombie 3: rysunki, strój, finał, podgląd dla właściciela                          | ⏳   |
| K37     | Zombie 4: testy, dokumentacja, instrukcje, `gotowy: true`, publikacja             | ⏳   |
| K38     | Na koniec: usunąć analizy wdrożonych eventów (15, 16, 18–21) i poprawić odwołania | ⏳   |
| K39     | Ostatni krok: Atlas grafik dla obu eventów razem, w osobnym commicie              | ⏳   |

## Najważniejsze: gra jest na produkcji i gracz cały czas gra

1. Zapis gracza jest najważniejszy: zdobyte stroje, Sowie Fiolki, Leszy i postęp eventów muszą zostać.
2. Nowe eventy mają `gotowy: false`, dopóki pełne testy nie są zielone. Rules bez zmian.
3. Eventy włącza tylko właściciel w panelu admina, naraz trwa jeden (K23).
4. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.

## Plan: „Pogotowie Duszkowe” (K36, event `duszki`)

- **Pomysł:** na strychu Dziupli przepaliła się nocna lampka. Osiem duszków boi się ciemności i uciekło do gier. Sowa
  Duszkołap z odkurzaczem babci prosi o pomoc. Styl jest z kina, a nazwy, teksty i rysunki są własne (strona jest publiczna).
- **Każdy duszek ma imię na „Buu”** i swoją sztuczkę:

| Gra               | Duszek     | Sztuczka na strychu                                        |
| ----------------- | ---------- | ---------------------------------------------------------- |
| Sowia Ucieczka    | Buudzik    | dzwoni i przeskakuje w nowe miejsce                        |
| Sowie Tory        | Buusola    | strzałką pokazuje zawsze w złą stronę                      |
| Sowa w Chmurach   | Buurza     | boi się własnych grzmotów i wtedy odskakuje                |
| Sowie Ogrody      | Buurak     | chowa się w skrzynkach i udaje buraka                      |
| Łącz i Hoduj      | Buukiet    | kicha na własne kwiatki, aż go odrzuca                     |
| Sowie Trójki      | Buułeczki  | trzy naraz: Kajzerka, Grahamka i Bagietka                  |
| Sowia Farma       | Buuty      | kalosze, które chodzą same; jeden trzeba złapać osobno     |
| Sowi Pupil        | Buuziak    | sam leci do światła, bo chce dać buziaka                   |
| Strych (na finał) | Buurmistrz | za duży do słoika; trzeba skrzyżować rury dwóch odkurzaczy |

- **Dwa kroki:** w grze trzeba duszka wytropić (progi jak przy listach Sowy Czarodziej), a potem złapać go na strychu Dziupli:
  palec prowadzi światło odkurzacza, a duszek ucieka po swojemu. Nie ma czasu ani przegranej, jest „Pomóż mi”.
- **Finał:** osiem duszków w słoiku świeci razem i zostaje nową lampką.
- **Nagrody na zawsze:** strój „Sowa Duszkołap” i ozdoba do Dziupli „Lampka z duszkami”.

## Plan: „Noc Żywych Warzyw” (K37, event `zombie`)

- **Pomysł:** warzywa, które polizała Koza Kamerdyner, wstały z grządek. Nie są groźne, tylko niewyspane: szukają
  wolnej grządki, żeby się położyć. Gościem jest Sowa Zombie, która zjadła polizaną rzodkiewkę. Przychodnia „Anty-Bul”
  rozstawia na farmie namiot.
- **Zadania po kolei:**
  1. pierwsza noc: obrona pola (Sówka rzuca poduszkami, trafione warzywo zasypia);
  2. mikroskop dr. Gałki: zarazek jest czarno-biały i nosi muszkę;
  3. druga noc: cebule z warstwami i groszek;
  4. próbka śliny Kozy Kamerdynera;
  5. lek uwarzony w Sowich Fiolkach. Po próbie marchewka tańczy, więc czegoś brakuje;
  6. trzecia noc: Wielka Dynia i odkrycie, że przy Niekcieju zombie zasypiają;
  7. ziewnięcie Niekcieja złapane do słoika, czyli brakujący składnik;
  8. wielkie leczenie: Sówka polewa warzywa lekiem i wracają do siebie.
- **Niekciej** mówi zawsze tylko „Nie kce mi się” (decyzja właściciela z 2026-12-23).
- **Rośliny gracza są bezpieczne:** obrona dzieje się w oknie, a na farmie zombie tylko spacerują.
- **Finał:** umowa o pracę dla Kozy Kamerdynera. Od dziś liże tylko znaczki.
- **Nagrody na zawsze:** Koza Kamerdyner mieszka w domu Sówki na farmie i codziennie pomaga (gracz wybiera w czym) oraz strój
  „Sowa Zombie”. Zostaje czarno-biała (K32).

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
