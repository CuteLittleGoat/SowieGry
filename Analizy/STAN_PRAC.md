# Stan prac — rozbudowa eventu „Krytyczne Hu-hu” (K44–K48)

Ten plik opisuje **tylko obecne zadanie** i służy do wznowienia pracy po przerwie. Aktualizujemy go po każdym etapie
(razem z commitem etapu). Jest tu też krótki plan. Poprzednie zadanie, sam event „Krytyczne Hu-hu” (K40), jest skończone
i opublikowane (`git show 3e98db8:Analizy/STAN_PRAC.md`).

- Prośba właściciela słowo w słowo: `UWAGI_WLASCICIELA.md`, tabela „Prośby bieżące”, wiersze K44–K48.
- Stałe zasady pracy, testy i baza: `../docs/Documentation.md`, rozdz. „Stałe zasady pracy i decyzje”.

## Gdzie jesteśmy

**Skończone i opublikowane 2026-12-31** (`079c0eb`, `sw.js` v36), działająca strona sprawdzona z `?cloud=memory`.

| Etap | Co                                                                                     | Stan |
| ---- | -------------------------------------------------------------------------------------- | ---- |
| 1    | Silnik: zadania dodatku, zapis w połowie przygody, nagroda za dodatek                  | ✅   |
| 2    | Teksty: trzy nowe przygody, nowe sceny z rozdrożem, nowi bohaterowie, talenty, rozmowy | ✅   |
| 2b   | K46: własny pomysł i własna kwestia każdej postaci w każdej scenie, różne szanse       | ✅   |
| 3    | Rysunki; podgląd dla właściciela                                                       | ✅   |
| 4    | Testy (całość na zielono dla `ab4dc85`), dokumentacja, instrukcje                      | ✅   |
| 5    | Atlas grafik w osobnym commicie (nowy dział `eventy-dalej`, numery od 20000)           | ✅   |
| 6    | Publikacja na `main`: dopiero po zgodzie właściciela, gdy gracz ma wyłączoną grę       | ✅   |

## Najważniejsze: gracz jest w połowie tego eventu

1. Nic, co gracz ma, nie może zniknąć ani się zablokować: znalezione rzeczy, gwiazdki, 13 zadań i droga do finału zostają
   takie same. Nowe przygody to **dodatek**: nie liczą się do 13 i nie zatrzymują Złotej k20 ani Kalendarza.
2. **Na `main` dopiero po zgodzie właściciela** (K46): całość czeka na gałęzi roboczej, a właściciel zadba, żeby gracz miał w
   chwili publikacji wyłączoną grę. Wcześniej pełne testy na zielono. Rules bez zmian.
3. Równolegle inna sesja poprawia wydajność (Sowie Trójki, Sowie Tory): nie ruszamy tych plików, a przed wypchnięciem
   łączymy najnowszy `main`.
4. Sprawdzanie tylko na emulatorze Firestore (`demo-sowiegry`) albo z `?cloud=memory`. Nigdy na bazie produkcyjnej.

## Plan

- **Trzy nowe przygody** (razem siedem), z własnymi zasadami kostek i nazwami:

| Przygoda               | Świat                                                                      | Rzeczy do znalezienia (gra)                       | Zasada                                                         | Gość           |
| ---------------------- | -------------------------------------------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------- | -------------- |
| Lochy i Smoczki        | klasyczne lochy; mała smoczyca zgubiła smoczek                             | podręcznik (Tory), dwie k20 (Pupil)               | dwie k20, liczy się wyższa, plus premia; bard może dorzucić k6 | Sowa Alchemik  |
| Zew Kapciulhu          | mgliste miasteczko i ktoś, kto śpi na dnie bez kapcia                      | podręcznik (Ucieczka), wielki mokry kapeć (Farma) | k100 z drugą kostką dziesiątek, rzut można „forsować”          | Babcia Uszatka |
| Sowampir: Przebieranki | nocne miasto, w którym nikt nie może się dowiedzieć, że sowampiry istnieją | podręcznik (Chmury), barszcz (Fiolki)             | garść k10, sukces od 6; siła woli przerzuca trzy kostki        | dr Pawcio      |

- **Nowe sceny i rozdroże:** każda przygoda ma sześć scen: początek, cztery w środku i finał. Jedna sesja to początek, dwie sceny
  wybrane na rozdrożu i finał. Najpierw pokazują się miejsca, których gracz nie widział.
- **Więcej postaci:** sześć w każdej przygodzie (było trzy), a każda ma talent do użycia raz na przygodę.
- **Więcej rozmów:** cztery pomysły w scenie (było trzy), „Zagadaj” z trzema odpowiedziami, które podnoszą cechę, odpowiedzi na
  powitanie gościa i większa pula argumentów w Kalendarzu.
- **Każda postać gra inaczej (K46):** w każdej scenie bohater ma własny pomysł (zamiast wspólnego na tę samą cechę) i własną
  kwestię w rozmowie, która zawsze się udaje. Wspólne odpowiedzi mogą się nie udać. Szansa jest na przycisku: cecha 1 to około
  30%, 3 — około 65%, 5 — około 90%, więc silnemu łatwo iść siłą, a trudno coś wyprosić.
- **Młotek Fantasy (K48):** profesję nadal się losuje, ale po trzecim losowaniu można ją też wybrać.
- **Zapis w połowie przygody:** po każdej scenie; wrócić można do tego samego miejsca.
- **Nagroda za dodatek:** kapeć Kapciulhu jako miejsce Sówki w Dziupli, na zawsze.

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
