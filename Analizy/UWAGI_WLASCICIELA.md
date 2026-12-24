# Uwagi i decyzje właściciela

Plik wyczyszczony 2026-12-23: zniknęły uwagi już zrobione i decyzje, które dotyczą skończonych etapów. Pełna dawna
treść jest w historii repozytorium: `git show ae60796:Analizy/UWAGI_WLASCICIELA.md`. Numery uwag (np. N14, W8g)
w dokumentacji i w komentarzach kodu odsyłają właśnie tam.

Nowe uwagi dopisujemy do tabeli „Prośby bieżące”: ⏳ czeka → ✅ zrobione. Postęp prac: `STAN_PRAC.md`.

## Decyzje, które obowiązują dalej

Techniczne zasady pracy (baza, testy, zapis, `main`) są w `docs/Documentation.md`, rozdz. „Stałe zasady pracy
i decyzje”. Tu są życzenia właściciela, o których trzeba pamiętać przy każdej nowej rzeczy.

| Temat                   | Decyzja                                                                                                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gdzie trafiają zmiany   | „Wszystkie zmiany wypychaj na main”, „Nie rób testowych linków. Wrzucaj od razu do normalnej gry na Main. Będę testować na żywo.”                                            |
| Zapisy gracza           | Gra działa na produkcji, więc postęp gracza nie może zginąć. Stare zapisy muszą się wczytywać po każdej zmianie.                                                             |
| Atlas grafik            | „Atlas aktualizuj jako ostatni etap”: najpierw zmiana, dokumentacja i `main`, potem atlas osobnym commitem (też na `main`). Bez grafik tymczasowych typu „wkrótce otwarcie”. |
| `TESTY_NA_TELEFONIE.md` | „Nie aktualizuj bez wyraźnego polecenia” — plik jest celowo pusty.                                                                                                           |
| Styl                    | Graczowi podoba się „mrugająca sówka jako kwiat” i cały „cute” styl. Nowi przeciwnicy i postacie też mają być „cute”.                                                        |
| Ikonki                  | Rysowane SVG albo na płótnie w stylu Sowiego Świata, bez emoji.                                                                                                              |
| Wypluffki               | „Parodia, ale bez natręctwa”. Gracz niczego naprawdę nie kupuje. Przedmioty do gier mają ograniczoną liczbę użyć.                                                            |
| Balans ozdób            | Część za walkę, część za Dziupaki, część za Wypluffki, część od wędrownych gości.                                                                                            |
| Kozie odmiany roślin    | Niespodzianka dla gracza: opis tylko w `Documentation.md`, nigdy w README ani w tekstach gry.                                                                                |
| Rośliny za Wypluffki    | Całoroczne — mróz ich nie rusza.                                                                                                                                             |
| Wersja demo             | Własne menu, dźwięk, bez Galerii i bez Sowiej Farmy.                                                                                                                         |
| Telefon gracza          | Redmi Note 10 Pro, MIUI Global 14.0.7, Chrome. Bez optymalizacji i osobnych testów pod iOS i Safari.                                                                         |
| Stare dane w Firebase   | Dawny projekt `rpg-dataslate-relay`: „Tego nigdy nie ruszasz. Sam to usunę.”                                                                                                 |
| Pieniądze               | „Nie interesują mnie płatne plany Firebase — wszystko robimy na darmowych.”                                                                                                  |
| Wspólne żarty z graczem | „klep” zamiast „chleb” i przychodnia „Anty-Bul” z celowymi błędami (2026-12-23). To nie są literówki — nie poprawiać.                                                        |

## Prośby bieżące — od 2026-12-23

| #   | Miejsce                  | Prośba (dosłownie, skrócona)                                                                                                                                                                                                                                                                                                                                                                               | Stan |
| --- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| K1  | folder `Analizy`         | „skasuj stare analizy z folderu Analizy/ […] które dotyczą już wdrożonych funkcjonalności”, „STAN_PRAC.md, TESTY_NA_TELEFONIE.md, UWAGI_WLASCICIELA.md wyczyść z nieaktualnych informacji”. Potem: „Możesz przygotować całkiem nową treść pliku Analizy/STAN_PRAC.md, żeby odzwierciedlał tylko obecne zadanie. Plik ten musi być aktualizowany, żeby można było wznawiać pracę.”                          | ✅   |
| K2  | Sowia Farma              | „Wszystkie pojawiające się w grze nazwy "chleb" zmień na "klep". Jest to taki inside joke dla gracza.”                                                                                                                                                                                                                                                                                                     | ✅   |
| K3  | Sowia Farma — Sowiogród  | „Dodaj nowy budynek w mieście. Ma to być przychodnia lekarska o nazwie "Anty-Bul"”. Lekarze: Bulolog ogólny (internista), Dzupolog (od dzioba), Piórkolog (od piór), Szponobul (od nóg i pazurów), Niekciej („Nikt nie wie. Zaczepiony ma odpowiadać "Nie kce mi się"”), Oczolog (okulista). „Mogą mieć jakieś questy dla gracza, być powiązani z questami NPC z miasta i ewentualnie dawać jakieś buffy”. | ✅   |
| K4  | Sowia Farma — mieszkańcy | „DODATKOWO zrób tak, żeby NPC nie stali statycznie tylko mieli jakieś animacje ruchu.”                                                                                                                                                                                                                                                                                                                     | ✅   |
| K5  | Kolejność                | „Zmiany wrzuć na Main. Atlas zaktualizuj na końcu.”                                                                                                                                                                                                                                                                                                                                                        | ✅   |
| K6  | Produkcja                | „Zaznaczam, że pracujesz na wersji produkcyjnej. Gracz cały czas gra. Więc póki nie skończysz niech budynek w grze będzie zamknięty i niedostępny - tak, żeby nic nie popsuć. Zwłaszcza w Firestore nic się błędnego nie zapisało.”                                                                                                                                                                        | ✅   |
| K7  | Testy na GitHubie        | „Zapisz gdzieś w dokumentacji tę uwagę o testach.” (przebieg trwa coraz dłużej i zbliżał się do limitu czasu) — `docs/Documentation.md`, rozdz. „CI”, „Uwaga o czasie testów”                                                                                                                                                                                                                              | ✅   |
| K8  | Sowie Ogrody             | „Użytkownik chce więcej plansz w grze "SowieOgrody". Przygotuj jakiś duży pakiet nowych plansz i wypchnij na Main.”                                                                                                                                                                                                                                                                                        | ⏳   |
