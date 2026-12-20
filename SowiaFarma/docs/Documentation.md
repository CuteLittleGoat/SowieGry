# Sowia Farma — dokumentacja techniczna

Projekt gry: dawna Analiza 8 (rozdziały i etapy F0–F11; usunięta 2026-12-07 po wdrożeniu — treść w historii
repozytorium, `git show 3b0b010:Analizy/ANALIZA_8_Nowa_gra_Sowia_Farma.md`), Kopalnia i przyjaźnie:
[`Analizy/ANALIZA_9_Farma_etap_2_Kopalnia_i_przyjaznie.md`](../../Analizy/ANALIZA_9_Farma_etap_2_Kopalnia_i_przyjaznie.md), etap 4 (Kuchnia, Zagroda, Pralnia):
[`Analizy/ANALIZA_10_Farma_Pralnia_i_kuchnia.md`](../../Analizy/ANALIZA_10_Farma_Pralnia_i_kuchnia.md) i
[`Analizy/ANALIZA_11_Farma_Zagroda.md`](../../Analizy/ANALIZA_11_Farma_Zagroda.md). Instrukcja dla gracza: [`README.md`](README.md).

## 1. Stan i zasady

| Etap   | Co                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Stan                                    |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| F1     | logika: katalogi, czynności, noc (`advanceDay`), pogoda, szkodniki, ekonomia, stan i normalizacja, gracz-symulator, testy jednostkowe                                                                                                                                                                                                                                                                                                                                                                                                                | ✅ 2026-11-29                           |
| F2     | świat i sterowanie: mapa farmy z kafelków, Sówka (przelot, przeciąganie, klawiatura), kamera, pasek, HUD, sen i „Poranek”, arkusze (dom, szklarnia, miasteczko — zastępczo), rysunki zastępcze                                                                                                                                                                                                                                                                                                                                                       | ✅ 2026-11-30                           |
| F3     | grafika farmy: rośliny pola i ogrodu (etapy i plony), podłoże, płoty, dom, szklarnia, obiekty, urządzenia (obrazek ze skryptu `scripts/farma-grafiki.cjs`); Sówka ląduje tylko na wolnych kafelkach i okrąża przeszkody; rośliny premium (Kalafior, Kozi kalafior)                                                                                                                                                                                                                                                                                   | ✅ 2026-11-30 (akceptacja właściciela)  |
| F4     | wnętrza domu i szklarni jako sceny na płótnie (pokoje według rozbudowy, doniczki na parapetach i półkach, meble, telewizor, skrzynia, miejsce do spania; stoły w szklarni jak grządki, palmiarnia, staw), wejście drzwiami i z mapy                                                                                                                                                                                                                                                                                                                  | ✅ 2026-12-01                           |
| F5     | ulica Sowiogrodu jako scena na płótnie: sklepy z szyldami i mieszkańcami w drzwiach, kłódki rangi, tablica ogłoszeń, port z pomostem, straganem i humbakiem Heniem; wejście drogowskazem i z mapy                                                                                                                                                                                                                                                                                                                                                    | ✅ 2026-12-01                           |
| F6     | ekwipunek: rysowane ikony przedmiotów i narzędzi (kolor poziomu, narzędzia za Wypluffki), plecak w grupach z paskiem zapełnienia, „Plecak pełny!” z przyciskiem „Otwórz plecak”, skrzynia w obie strony, podgląd zasięgu zraszaczy i strachów                                                                                                                                                                                                                                                                                                        | ✅ 2026-12-01                           |
| F7     | gołębie i dziki w stylu F3 (gruchanie „Gru!”, „Zzz”, trucht, przestraszony gołąb), pełna pogoda na ekranie (motyle, cienie chmur, rozbryzgi, błyskawica, pasma mgły, liście, drgające powietrze, iskierki tęczy), rysowane ikony pogody w HUD i prognozie                                                                                                                                                                                                                                                                                            | ✅ 2026-12-01                           |
| F8     | pory roku na farmie i ulicy, festyn raz na porę roku (stragan → arkusz festynu, girlandy), zadania od Wujka Romana (samouczek z nagrodami), personalizacja farmy z Gniazdka (dach, ścieżka, latarenki, wiatraczki, budka), dźwięki i 3 motywy muzyczne, gołębie i dziki z pamięci, ikony-obrazki (płynność), strojenie                                                                                                                                                                                                                               | ✅ 2026-12-01 — pełny podgląd do testów |
| F9     | F9a: Farma w SowieGry — rejestr gier, karta w Sowiej Dziupli (ilustracja, karteczka „Dzień N · 🪙”), roślinki Farmy na półce i ozdoby Dziupli, Sowia Akademia (zadania, osiągnięcia), Galeria (6 zdjęć), Rekordy, „Jak grać?” w menu, PWA, reguły z `farma`; bez dema. F9b: zapis stanu farmy w bazie (reguły opublikowane), rzeczy Farmy w Butiku (W8)                                                                                                                                                                                              | ✅ F9a 2026-12-01 · ✅ F9b 2026-12-02   |
| F10    | poprawki po uwagach użytkownika (2026-12-02): pory roku 2× dłuższe (28 dni), kalendarz w Sowim Domu, blokada zakupu przy pełnym plecaku, większe pole (do 14 × 10) i szklarnia (do 80 miejsc) — mapa 22 × 26 (od R1 — 26 × 26)                                                                                                                                                                                                                                                                                                                       | ✅ 2026-12-02 (pierwsza runda)          |
| F12    | personalizacja: 28 nowych ozdób w Przytulnym Gniazdku — farma (płotki, skrzynki, ławka, karmnik, plac, huśtawka, girlanda, rabatka, wycieraczka, chorągiewki), szklarnia (rama, lampki, podłoga, tabliczka, zegar), Sowiogród (donice, chorągiewki, ławka w porcie, latarnie); grupy i „Zdejmij” (rozdz. 9g)                                                                                                                                                                                                                                         | ✅ 2026-12-03                           |
| F13    | balans ozdób: część za Dziupaki, część to nagrody z wypraw (boss, skrzynia-zagadka, kózka, rekord głębokości), część z Sowiego Butiku (Wypluffki); 17 nowych rysunków ozdób; miejsce na ozdoby wędrownych kupców (rozdz. 9h)                                                                                                                                                                                                                                                                                                                         | ✅ 2026-12-03                           |
| K7     | muzyka i dźwięki kopalni: 4 motywy (Przedsionek przy ognisku, zwiedzanie, walka, boss — przenikanie według nastroju walki) i 19 nowych odgłosów (kilof, kamień, kryształ, drewno, machnięcie, gwiazdka, „puf”, szelest, tupot, „ojej”, łyk, ostrzeżenie, faza bossa, umiejętność, drabina, skrzynka, fanfara, omdlenie, powrót) — rozdz. 9p                                                                                                                                                                                                          | ✅ 2026-12-06                           |
| F14    | poprawki po uwagach użytkownika (2026-12-06): „Fruuu” w skrzyni w domu — każdy przedmiot da się wyrzucić po pytaniu „Czy na pewno kcesz zrupić Fruuu [nazwa]?”; skrzynka sprzedaży na podwórku nie sprzedaje już od stuknięcia — otwiera okno z potwierdzeniem („Do skrzynki”, „Wyjmij”, „Sprzedaj wszystkie plony”, „Zostaw”) — rozdz. 9o                                                                                                                                                                                                           | ✅ 2026-12-06                           |
| K8     | reszta K8 — wygląd z Sowiego Butiku (tylko wygląd, kupowany raz): Lampa-humbak przy Sówce, hełm-czajniczek (Wojowniczka), kapelusz-galaktyka (Czarodziejka), kapelusz poszukiwaczki z piórem humbaka (Poszukiwaczka), Wagonik-rakieta — zjazd na 1. poziom; „Zdejmij” / „Załóż” w Przedsionku — rozdz. 9q                                                                                                                                                                                                                                            | ✅ 2026-12-06                           |
| K9     | kopalnia w Sowim Świecie: metryki, 2 zadania dnia i 4 osiągnięcia Sowiej Akademii, 5 wierszy Rekordów, 5 zdjęć w Galerii (65–69), 3 ozdoby Dziupli (okno „Kopalnia”, Lampa-kryształ, Hełm-garnek), karta „Kopalnia i wyprawy” w „Jak grać?”, strojenie symulatorem (klasy premium), pomiar płynności „boss i ok. 10 ciem”, ikonka Packi w Butiku — rozdz. 9r                                                                                                                                                                                         | ✅ 2026-12-06                           |
| P1     | przyjaźnie — logika (etap 3): katalog 12 przyjaciół (`data/friends.js`), płatki i kwiatki, rozmowa i prezent raz dziennie, reakcje, urodziny ×2, płatki za zamówienia z tablicy i festyn, nagrody i listki „z zaległością”, kózki na ulicy, pole zapisu `friends`, podsumowanie do profilu; bez interfejsu — rozdz. 9s                                                                                                                                                                                                                               | ✅ 2026-12-07                           |
| P2     | przyjaźnie — mieszkańcy na ulicy i rozmowa: sklepikarze na bruku obok drzwi, dwie kózki dnia, rozmowa (portret, kwiatki, dymek dnia, +1 płatek raz dziennie, „Sklep” / „Targ”), księga „Przyjaciele” z mapy, rysowane ikonki SVG przyjaźni, kózka-górniczka znowu widoczna w kopalni — rozdz. 9t                                                                                                                                                                                                                                                     | ✅ 2026-12-07                           |
| P3     | przyjaźnie — prezenty i urodziny: „Daj prezent” w rozmowie (raz dziennie), wybór z plecaka z odkrytymi gustami, reakcja z płatkami, paczuszka i balonik nad postaciami, płatki po prezencie, urodziny w Poranku, w kalendarzu i w podpowiedzi, gusta w księdze — rozdz. 9u                                                                                                                                                                                                                                                                           | ✅ 2026-12-07                           |
| P4a    | przyjaźnie — nagrody za 2 / 4 / 6 kwiatków: listy od przyjaciół w Poranku (prezent, zniżka, prośby), zniżki 10% w sklepach i +5% u Henia, prośby przyjaciół na tablicy, „Masz:” w księdze — rozdz. 9v                                                                                                                                                                                                                                                                                                                                                | ✅ 2026-12-07                           |
| P4c    | przyjaźnie — spadek bez prezentów: tydzień spokoju po prezencie, potem rano −1 płatek (linijka w Poranku), „tęskni za prezentem” od 5. dnia w rozmowie i księdze, zniżki i prośby czekają do odrobienia kwiatków, listki i nagrody z najlepszej przyjaźni — rozdz. 9w                                                                                                                                                                                                                                                                                | ✅ 2026-12-07                           |
| P4b-1  | przyjaźnie — odwiedziny na farmie za 8 kwiatków: list, stały „dzień tygodnia” (dzień % 7), gość na ścieżce farmy zamiast na ulicy (rozmowa bez sklepu, prezent, znaczki), pomoc rano (nasiona, gołębie, płot, ogród, doniczki, herbatki, mewa Henia +10%, trawa → grządki), linijki w Poranku, księga — rozdz. 9x                                                                                                                                                                                                                                    | ✅ 2026-12-07                           |
| P4b-2a | przyjaźnie — wyjątkowe nagrody za 10 kwiatków, część 1: list za 10 kwiatków (gotowe nagrody `UNIQUE_READY`), kózka-pomocnica Klementyny (rano plony z najwyżej 6 grządek pola do skrzyni w domu), Wózek dostawczy Bartka (zamówienia i prośba z tablicy prosto z farmy), amulet „Kowadełko” Bogny (+1 do obrażeń); pomoc czeka po spadku — rozdz. 9y                                                                                                                                                                                                 | ✅ 2026-12-07                           |
| P4b-2b | przyjaźnie — wyjątkowe nagrody za 10 kwiatków, część 2 (ozdoby): złota konewka z kwiatkiem od Poli (ozdoba farmy przy studni, od razu stoi), Hamak-chmurka od Oli (miejsce do spania, wybór przy łóżku), dzwoneczki pięciu kózek (girlanda pod okapem domu rośnie z każdym dzwoneczkiem); ozdoby zostają na zawsze — rozdz. 9z                                                                                                                                                                                                                       | ✅ 2026-12-07                           |
| P4b-2c | przyjaźnie — wyjątkowe nagrody za 10 kwiatków, część 3 (rośliny): pocztówka Henia z rejsu po zatoce i 3 nasiona Kokosowej palemki (palmiarnia, 3 kokosy co 6 dni), sadzonka Kryształowego kwiatu od Flory (doniczka w domu, kwiat co 6 dni, czasem Różowy kryształ); rośliny tylko z listów; wszystkie wyjątkowe nagrody w grze — rozdz. 9za                                                                                                                                                                                                         | ✅ 2026-12-07                           |
| P5a    | przyjaźnie — wędrowni goście, część 1: Plac wędrowców między Kuźnią a portem (ulica dłuższa o 4 kolumny), kalendarz wizyt z ziarnem (co 3–5 dni jeden z 5 gości na 2 dni, nigdy w festyn), gość i jego wóz na placu, rozmowa i prezenty tylko w dniach wizyty (bez urodzin i bez spadku), list za 2 kwiatki, kram „Wkrótce otwarcie!”, Poranek, kalendarz, księga — rozdz. 9zb                                                                                                                                                                       | ✅ 2026-12-07                           |
| P5b-1  | przyjaźnie — wędrowni goście, część 2: kramy z towarem (ziarno wizyty, limit sztuk) — rudy i kryształy u Wiesława, miód (nowy przedmiot, prezent lubiany przez wszystkich) i nasiona kwiatów u Bazylego, rzadkie nasiona szklarni u Aurory, koncert Fryderyka (rośliny rosną szybciej), skup kryształów i skarbów u Gabrysi; zapis `kram` — rozdz. 9zc                                                                                                                                                                                               | ✅ 2026-12-07                           |
| P5b-2  | przyjaźnie — wędrowni goście, część 3: 11 ozdób wędrowców (`source: "wedrowiec"`) na kramach gości — kryształowa ławka i latarnia górnicza (Wiesław), rabatka lawendy i słoiki miodu (Bazyli), tapeta-mapa, globus i parasol w porcie (Aurora), wiatrowskaz-skrzypce i chorągiewki z nutkami (Fryderyk), lampiony i dywan orientalny (Gabrysia, co wizytę też 2 ozdoby innych gości) — rozdz. 9zd                                                                                                                                                    | ✅ 2026-12-07                           |
| P5c-1  | przyjaźnie — nagrody gości za 4 / 6 / 8 kwiatków: zniżka 10% na kramie (u Gabrysi skup o 10% drożej), gość odkłada ozdobę ze swojego kramu (stoi od razu), wizyty „na dodatek” — jeden dzień w dłuższej przerwie; listy, Poranek, kalendarz, księga — rozdz. 9ze                                                                                                                                                                                                                                                                                     | ✅ 2026-12-07                           |
| P5c-2  | przyjaźnie — wyjątkowe ozdoby gości za 10 kwiatków (tylko z listu, w nowych miejscach): Wózek Kreta z kryształami, Złoty ul-domek z pszczołami, Balon podróżniczki nad farmą, Pozytywka z tańczącą sówką (chatka, +3), Błyszczące gniazdo sroki — rozdz. 9zf                                                                                                                                                                                                                                                                                         | ✅ 2026-12-08                           |
| P6     | przyjaźnie w Sowiej Akademii, Rekordach, Galerii i „Jak grać?”: metryki `farmaFriends` / `farmaTown` / `farmaPetals` / `farmaGifts` / `farmaBells`, zadanie dnia „Daj prezent dwóm przyjaciołom”, osiągnięcia Dusza towarzystwa i Przyjaciółka całego miasteczka (ikonki SVG), Rekordy, 2 zdjęcia Galerii, zawieszka z dzwoneczkami w Dziupli, 10. karta „Przyjaciele i prezenty” — rozdz. 9zg                                                                                                                                                       | ✅ 2026-12-08                           |
| P7     | Sowie Drzewko — logika: 7 gałęzi i 28 pąków (`data/tree.js`), listki z progów przyjaźni (17 osób × 5), rozwijanie w kolejności gałęzi, pąki specjalne za przyjaźń, przesadzenie za darmo, wzmocnienia wyprawy w `heroStats` (konary tylko swojej klasy) i farmy, zapis `tree`, tryb „drzewko” symulatora; bez interfejsu (P8) — rozdz. 9zh                                                                                                                                                                                                           | ✅ 2026-12-08                           |
| P8     | Sowie Drzewko w grze: drzewko w doniczce w chatce (rośnie z listkami, kwiatki rozwiniętych pąków, złoty listek), arkusz z zakładkami gałęzi, pąkami i „Przesadź”, przycisk w Przedsionku (premia w zestawie klasy), listek w listach przyjaciół, osiągnięcie Rozłożyste drzewko (ikonka SVG) — rozdz. 9zi                                                                                                                                                                                                                                            | ✅ 2026-12-13                           |
| P9     | ikonki Farmy bez emoji: rysowane ikonki SVG (`ui/svg-icons.js`) w Poranku, przed snem, na mapie, w kalendarzu, w festynie i na tablicy (serduszka Rangi), w Przedsionku (klasy, miejsca, kłódki, iskierka), w pasku kopalni (serduszka, łupy, umiejętności) i w nagłówku (mapa) — rozdz. 9zj                                                                                                                                                                                                                                                         | ✅ 2026-12-13                           |
| R1     | rozbudowa za zadaniem (Analiza 12): pole 16 × 10 i 18 × 10 dopiero po zadaniu Puchacza Bartka (szyszki, żołędzie, ruda, kryształy — „Oddaj” po trochu z plecaka i skrzyni, postęp w zapisie `quests`), mapa 26 × 26, tabliczka „Powiększ” między ogrodem a polem (okno z polem i ogrodem, kartą zadania i „Zamów u Bartka”), „Zadanie” w Stolarni, list od Bartka przy 14 × 10, zadanie Wujka „Powiększ pole”, podpowiedź przy pełnym polu — rozdz. 9zl                                                                                              | ✅ 2026-12-13                           |
| R2     | szklarnia za zadaniem (Analiza 12): 10 × 10 i 12 × 10 dopiero po zadaniu Bartka (Błękitne i Księżycowe kryształy, ruda srebra i złota), tabliczka „Powiększ” w szklarni przy drzwiach (okno tylko ze szklarnią), list od Bartka przy 10 × 8, podpowiedź w szklarni przy zajętych stołach — rozdz. 9zm                                                                                                                                                                                                                                                | ✅ 2026-12-13                           |
| R3     | 11 nowych roślin wiosny i zimy (Analiza 12): pole — Szpinak, Cebula, Rabarbar, Szparagi, Roszponka, Rzodkiew zimowa, Por, Brukselka; ogród — Krokus, Hiacynt, Przebiśnieg; rysunki F3 wszystkich etapów i plonów; nasiona w Kozim Sklepiku w grupach miejsc uprawy — rozdz. 9zn                                                                                                                                                                                                                                                                      | ✅ 2026-12-13                           |
| R4     | 10 nowych roślin lata i jesieni (Analiza 12): pole — Fasolka szparagowa, Bakłażan, Melon, Borówki, Pasternak, Kalarepa, Seler, Winogrona; ogród — Malwa, Aster; rysunki F3 wszystkich etapów i plonów — rozdz. 9zo                                                                                                                                                                                                                                                                                                                                   | ✅ 2026-12-13                           |
| R5     | 6 nowych roślin szklarni, palmiarni i domu (Analiza 12): szklarnia — Marakuja, Kiwi, Mango; palmiarnia — Awokado; dom — Aloes, Drzewko szczęścia (rysunek F3 w doniczce); rysunki F3 wszystkich etapów i plonów — rozdz. 9zp                                                                                                                                                                                                                                                                                                                         | ✅ 2026-12-13                           |
| R6     | 12 roślin niezwykłych i fantazyjnych (Analiza 12): świecące (`magic: "glow"`) — Świetlikowy dzwonek, Gwiezdna fasola, Księżycowa dynia, Sowie oczka, Lampionowiec, Lilia humbaczka; migoczące — Tęczowa marchew, Szronowa róża; Sowi puchowiec (nasionka-sówki), Chmurkowiec (★★ w deszcz); fantazyjne Kozirożek i Humbacza tykwa; warstwa `render/magic.js`, kram Aurory — rozdz. 9zq                                                                                                                                                               | ✅ 2026-12-13                           |
| R7     | Nowe rośliny w reszcie gry (Analiza 12): nowe ulubione i lubiane prezenty mieszkańców, Akademia „Zielnik” 30 / 60 / 90 (ikonki SVG), 11. karta „Jak grać?”, balans 4 cen R6 po symulacji — rozdz. 9zr                                                                                                                                                                                                                                                                                                                                                | ✅ 2026-12-13                           |
| KU1    | Kuchnia — logika (etap 4, Analiza 10): katalog 28 przepisów i 9 bonusów na wyprawę (`data/recipes.js`), mąka i cukier, dania z jakością (`danie:<id>`, `danie:<id>:2`, `danie:<id>:3`), gotowanie (`sim/kitchen.js` — plecak, potem skrzynia, „Najlepsze składniki”, piekarnik, miedziane garnki), sprzedaż dań u Henia i w skrzynce, prezent „danie” i ulubione dania, przepisy w sklepach i na kramach, Zeszyt od Wujka, zapis `kitchen` — bez zmian na ekranie (rozdz. 9zs)                                                                       | ✅ 2026-12-14                           |
| KU2    | Kuchnia w grze (etap 4, Analiza 10): list od Wujka Romana z Zeszytem z przepisami (rano po zbudowaniu Kuchni), stuknięcie kuchenki albo stołu — arkusz „Kuchnia” (`ui/kitchen.js`: karty przepisów, znaczki składników, „Gotuj” / „×5” / „Ile się da”, „Najlepsze składniki”, Książka kucharska), 28 ikon dań oraz mąki i cukru (`render/art/dishes.js`), mąka i cukier w Kozim Sklepiku (grupa „Do kuchni”), dania u Henia na targu (rozdz. 9zt)                                                                                                    | ✅ 2026-12-14                           |
| KU3    | Kuchnia — sklepy i sprzęt (etap 4, Analiza 10): lista „Przepisy do kuchni” w sklepach mieszkańców, u Henia, Flory, w Kuźni i na kramach gości (`recipeShop`), piekarnik z Warsztatu Pójdźki (rano w Kuchni obok kuchenki, wypieki), miedziane garnki z Kuźni Bogny (od razu, jakość dania w górę), rysunki sprzętu (rozdz. 9zu)                                                                                                                                                                                                                      | ✅ 2026-12-14                           |
| KU4    | Kuchnia — Koszyk na drogę (etap 4, Analiza 10): w Przedsionku kopalni rząd „Koszyk na drogę” i wybór dania z plecaka (`ui/mine-sheets.js`), Sówka zjada danie przy „Schodzę!”, 9 bonusów w `heroStats` (z odpoczynkiem i bogatą żyłą), ikonka dania na pasku walki, „Danie: …” w wyniku wyprawy, tryb `danie` symulatora kopalni (rozdz. 9zv)                                                                                                                                                                                                        | ✅ 2026-12-14                           |
| KU5    | Kuchnia w Sowim Świecie (etap 4, Analiza 10): zamówienia na dania na tablicy ogłoszeń (od Rangi 3, najwyżej jedno), prośby przyjaciół o ulubione danie, zadanie Wujka „Ugotuj pierwsze danie”, Sowia Akademia (zadanie dnia, Kucharka i Szefowa kuchni z ikonkami SVG), Rekordy, 12. karta „Jak grać?”, tryb `kuchnia` symulatora ekonomii (rozdz. 9zw)                                                                                                                                                                                              | ✅ 2026-12-14                           |
| Z1     | Zagroda — logika (etap 4, Analiza 11): miejsce `zagroda` (siatka 2 × 2 → 4 × 2 → 6 × 2, deszcz, bez motyki i szkodników), 5 roślin-zwierzątek (Mlecz-krówka, Kurkowy krzaczek, Boczkowiec, Wełnianka-owieczka, Kaczeńczyk w stawie) bez kozich odmian, pogłaskanie i jakość składnika, korytko, sen zimą bez ciepłej wiaty, kłębek wełny, ulepszenie `zagroda` w Stolarni (ukryte do Z2), sadzonki „Do Zagrody”, tania sprzedaż składników, zapis; rysunki roślinek (`render/art/zagroda.js`) — rozdz. 9zx                                           | ✅ 2026-12-14                           |
| Z2     | Zagroda na farmie (etap 4, Analiza 11): miejsca w prawym dolnym rogu (kolumny 19–24, rzędy 18–19), paliki ze sznurkiem przed budową, płotek z furtką, słomiane podwórko i legowiska z siana, korytko (poziom 2), ciepła wiata w paski (poziom 3), tabliczka „Tu będzie zagroda” / „Zagroda” z arkuszem (`ui/pen.js`: stan roślinek, „Pogłaszcz wszystkie”), Zagroda w Stolarni, głaskanie i zbiór stuknięciem (serduszko nad pogłaskaną), grupa „Z Zagrody” na targu, głosy roślinek i dźwięk pogłaskania, przesunięte drzewka i placyk — rozdz. 9zy | ✅ 2026-12-14                           |
| Z3     | Przepisy z Zagrody (etap 4, Analiza 11): 13 dań z dwoma bonusami (grupa „Dania z Zagrody”), 8 przepisów w sklepach dopiero przy stojącej Zagrodzie, 5 rodzinnych przepisów kózek listem za 4 kwiatki (`familyRecipes`, z zaległością, bez listka), ulubione składniki z Zagrody (Ola — mleko, Bartek — jajka, Bogna — boczek, Klementyna — serek, Henio — kacze jajo) i dania kózek, kłębek wełny w prezencie, 4 nowe naczynia ikon (patelnia, naleśniki, pierogi, babeczki) — rozdz. 9zz                                                            | ✅ 2026-12-14                           |
| Z4     | Zagroda w Sowim Świecie (etap 4, Analiza 11): licznik jajek (`stats.eggs`, `EGG_LAYERS`), `summaryOf` (`pen`, `petted`, `eggs`, `penSpecies`), Sowia Akademia — zadanie „Pogłaszcz 3 roślinki”, osiągnięcia Zagroda w komplecie i Sto jajek (ikonki SVG), Rekordy, 13. karta „Jak grać?”, gracz-symulator z Zagrodą (tryb `zagroda`: udział 4–8% przy pełnej Zagrodzie) — rozdz. 9zza                                                                                                                                                                | ✅ 2026-12-14                           |
| PR1    | Pralnia pod Bąbelkiem — logika (etap 4, Analiza 10): katalog 14 rzeczy z kolorem prania, klienci (12 mieszkańców i 5 gości) z szafami, życzenia, urządzenia i czasy (`data/laundry.js`), kosze rano z ziarnem, kroki kosza, maszyny z licznikiem sekund, noc kończy wszystko, gwiazdki, zapłata, płatki, serduszko (`sim/laundry.js`), zapis `pralnia` i `stats.washed` — bez zmian na ekranie (rozdz. 9zzb)                                                                                                                                         | ✅ 2026-12-14                           |
| PR2    | Pralnia pod Bąbelkiem na ulicy (etap 4, Analiza 10): budynek między Kuźnią a Placem wędrowców (`LAUNDRY`, ulica 50 kolumn, Plac i port o 5 kolumn w prawo), fasada `drawLaundry` (`render/art/laundry.js`) — zamknięta z deskami i kartką „Wkrótce otwarcie”, punkt „Pralnia pod Bąbelkiem” na mapie z ikonką SVG — rozdz. 9zzc                                                                                                                                                                                                                      | ✅ 2026-12-14                           |
| PR3    | Pralnia pod Bąbelkiem działa (etap 4, Analiza 10): list Wujka Romana od Rangi 2 i dnia 40, odnowienie w Stolarni (4000 Dziupaków i 20 kwiatów), wnętrze z ladą, balią, deską i sznurkiem na podwórku (`laundryScene`, `drawLaundryRoom`, `render/laundry.js`), arkusz z przyciskiem „Dalej” (`ui/laundry.js`), licznik prania i suszenia, Poranek, podpowiedzi, muzyka `farma-pralnia` (rozdz. 9zzd)                                                                                                                                                 | ✅ 2026-12-15                           |
| PR4    | Pralnia — minigry i życzenia (etap 4, Analiza 10): sortowanie rzecz po rzeczy do trzech koszyków z dymkami „Ups!”, prasowanie przeciągnięciem żelazka (2 / 1 przejście, magiel bez minigry), rysowane ikonki koszyków i życzeń, porwana przez wiatr skarpetka na podwórku (`ui/laundry-games.js`, `SOCK`) — rozdz. 9zze                                                                                                                                                                                                                              | ✅ 2026-12-15                           |
| PR5    | Pralnia — ulepszenia (etap 4, Analiza 10): pralki (Szybka, Bąbelkowa, Tęczowa), druga i trzecia pralka, Suszarka bębnowa i Szafa suszarnicza, maszyna do szycia (od Rangi 3) w Warsztacie; większa lada i szyld z bąbelkiem w Stolarni; żelazko parowe i magiel w Kuźni; szpulka nici w Gniazdku; rysunki urządzeń i ikony w sklepach — rozdz. 9zzf                                                                                                                                                                                                  | ✅ 2026-12-15                           |
| PR6    | Pralnia — sowy-roboty (etap 4, Analiza 10): Trybik, Zębatka i Śrubka z Warsztatu Pójdźki (Dziupaki i ruda); rano śpią z kluczykiem — stuknięcie nakręca je do wieczora; Trybik wiesza pranie, Zębatka prasuje, Śrubka sortuje bez błędu i pierze; zacięcie z ziarnem dnia i naprawa stuknięciem; rysunki, ikony, arkusz i podpowiedzi — rozdz. 9zzg                                                                                                                                                                                                  | ✅ 2026-12-15                           |
| PR-U   | Pralnia — uwagi właściciela z 2026-12-15: ściana z drzwiami tarasowymi i taras między sklepem a podwórkiem, Dłuższy sznurek w Stolarni (3 → 4 → 5 miejsc za Dziupaki), Drugi sznurek z Sowiego Butiku za Wypluffki, pranie na sznurku nie schnie w deszcz, burzę i śnieg (także w nocy), „Dalej: Do suszarki”, Trybik zdejmuje pranie ze sznurka, deszcz i śnieg nad podwórkiem (rozdz. 9zzh)                                                                                                                                                        | ✅ 2026-12-15                           |
| PR7    | Pralnia w Sowim Świecie (etap 4, Analiza 10): Wielkie pranie dzień po festynie (8 obrusów od gospodarza festynu, termin 2 dni, zapłata × 2), gotowe kosze na wózku Bartka („Bartek zawiezie!”), odgłosy pralni (bąbelki, bęben, „psss”, tykanie, „fiu”), Sowia Akademia (zadanie „Wypierz 2 kosze”, osiągnięcia „Pralnia pod Bąbelkiem” i „Bąbelkowa mistrzyni”), Rekordy, 14. karta „Jak grać?”, gracz-symulator z pralnią — rozdz. 9zzi                                                                                                            |

- **Zapis i bramka zapisu (F9, Analiza 5 rozdz. 13.1a; Analiza 8 rozdz. 15.1):** od F9a gra jest w rejestrze
  `SowiePlatform.GAME_REGISTRY` (karta w Dziupli, Rekordy, Akademia, Galeria — podsumowanie i postęp idą do profilu),
  a strona ma `<body data-sowie-game="farma">`. **Od F9b (2026-12-02 — właściciel opublikował reguły z `farma`)**
  `"farma"` jest w `GAME_IDS` SowieCloud: stan farmy trafia do dokumentu gry `sowiegry/profil/sowiegry_gry/farma`
  (pole `state`), gra wczytuje go przy starcie, a notki „Podgląd” nie ma. Bramka zapisu zostaje w kodzie: gdyby gra
  wypadła z `GAME_IDS`, stan znów żyłby tylko w pamięci strony (notka „Podgląd”, odświeżenie = nowa farma). Pamięć
  przeglądarki wolno używać tylko w `shared/sowie-cloud.js` (test architektury). Szczegóły — rozdz. 9a.
- **Logika czysta i deterministyczna (rozdz. 16.2):** wszystkie zasady to czyste funkcje bez strony i rysowania
  (`sim/`, `data/`, `state.js`, `creatures.js`), losowanie wyłącznie `createRng` z `shared/engine/rng.js` z ziarnem
  `farma:<ziarno zapisu>:<dzień>:<cel>` — ta sama pogoda, ceny i noc na dwóch telefonach i w testach.
- **Nic nie ginie:** niepodlana roślina nie usycha, dojrzała czeka bez końca, pełny plecak zatrzymuje zbiór (roślina
  zostaje), dostawy nocne przy pełnym plecaku idą do skrzyni, „Wykop” oddaje nasiono, szkodniki mają limity, nieznane
  pola i rośliny z nowszej wersji zostają w zapisie. Jedyny wyjątek to świadome „Fruuu” w skrzyni w domu (wyrzucenie
  stosu dopiero po pytaniu — rozdz. 9o).
- Wszystkie moduły to moduły ES (`SowiaFarma/package.json`: `{"type": "module"}`), bez budowania; ładowane z GitHub Pages.

## 2. Pliki

```text
SowiaFarma/
  index.html            strona gry (HUD, płótno świata, podpowiedź, pasek, noc)
  style.css             układ: pion / poziomo / komputer, pasek, arkusze, noc
  main.js               strona: stan, Sówka, gesty, klawiatura, kamera, rysowanie na żądanie, arkusze, sen, haki testowe
  config.js             stałe: kalendarz, miejsca uprawy, jakość, szkodniki, plecak, ranga, ceny, flagi, powody
  creatures.js          stworzenia i zdolności Sówki (furtka walki — zamknięta)
  state.js              stan domyślny, wczytanie z normalizacją, podsumowanie, nowszy zapis
  package.json          {"type": "module"}
  data/plants.js        53 rośliny + 2 rośliny premium + 2 rośliny od przyjaciół (P4b-2c), rośliny R3–R6 i 5 roślin-zwierzątek
                        z Zagrody (Z1) — 101 w katalogu; funkcje pomocnicze i sprawdzanie katalogu
  data/items.js         narzędzia, obszary, konewka, „Hu-hu!”, narzędzia za Wypluffki, zraszacze, strachy, nawozy, meble
  data/upgrades.js      ulepszenia i rozbudowy (koszty), rozmiary pola / ogrodu / szklarni, miejsca w domu, płot
  data/npcs.js          Sowiogród: sklepy i mieszkańcy, klienci zamówień, dymki pogody
  data/letters.js       listy i pocztówki Wujka Romana
  data/maps.js          układ farmy 26 × 26 (od 2026-12-13, R1; 22 × 26 od 2026-12-02; wcześniej 18 × 26)
  data/scenes.js        wnętrza: dom (pokoje według poziomu) i szklarnia (stoły, palmiarnia, staw) — sceny jak farma
  data/town.js          ulica Sowiogrodu: sklepy, tablica, Plac wędrowców (P5a), port z pomostem, stragan, humbak
  data/mine.js          kopalnia (K1): strefy, kamienie, kilof, skamieniałości, ćmy i pająki, boss, wydarzenia, klasy,
                        ekwipunek, mikstury, Iskierki wyprawy, skrzynki, kózka, omdlenie; miejsca wypraw i Ciemny Las (K5b)
  sim/normalize.js      wspólne pomocniki wczytywania zapisu: count, isObject, strings, ints (moduł bez importów)
  sim/bag.js            plecak i skrzynia (stosy do 99)
  sim/areas.js          miejsca uprawy w zapisie (siatki i miejsca nazwane)
  sim/actions.js        czynności na kafelkach, automatyczne narzędzie, obszar, narzędzia za Wypluffki
  sim/pests.js          gołębie i dziki, „Hu-hu!”
  sim/weather.js        pogoda z ziarnem i prognoza
  sim/economy.js        ceny, sprzedaż, sklepy, ulepszenia, zamówienia, Ranga Miasteczka, Przytulność
  sim/day.js            noc `advanceDay` i poranek
  sim/bot.js            gracz-symulator (od KU5 także z kuchnią)
  sim/tutorial.js       zadania od Wujka Romana (samouczek po kolei, z nagrodami)
  sim/mine.js           kopalnia (K1): stan, ekwipunek, wyprawa, generator poziomów, wydarzenia, łupy, Iskierki, koniec
  sim/mine-bot.js       gracz-symulator kopalni (uproszczony model walki — do strojenia)
  sim/combat.js         walka w kopalni (K4): ruch i ataki ciem, ostrzeżenie, rany, ataki klas, gwiazdki, umiejętności
  sim/forge.js          Kuźnia Kozy Bogny (K6): kucie rzeczy kopalni, ulepszenia kilofa, herbatka (Dziupaki + ruda)
  sim/expansion.js      rozbudowa za zadaniem (R1, Analiza 12): postęp zadań Bartka, „Oddaj”, normalizacja zapisu
  data/recipes.js       Kuchnia (etap 4, KU1): przepisy, mąka i cukier, bonusy dań na wyprawie, klucze dań
  sim/kitchen.js        Kuchnia (KU1): znane przepisy, gotowanie, jakość dania, przepisy w sklepach i na kramach, Zeszyt
  data/friends.js       przyjaciele (etap 3, P1): 12 mieszkańców (+ 5 gości od P5a), urodziny, ulubione rzeczy, dymki do prezentów, nagrody za progi
  data/visitors.js      wędrowni goście (P5a): 5 gości z kramami, gustami i nagrodami, stałe kalendarza wizyt
  data/dialogues.js     dymki w rozmowie (P2): urodziny, 4 poziomy przyjaźni, pory roku, pogoda; listy od przyjaciół (P4a, za 8 kwiatków — P4b, od gości — P5a)
  sim/visitors.js       kalendarz wędrownych gości (P5a): wizyty z ziarnem zapisu, kto jest dziś na Placu wędrowców;
                        wizyty „na dodatek” za 8 kwiatków (P5c-1)
  sim/kram.js           kramy gości (P5b-1): towar z ziarnem wizyty, zakupy, koncert Fryderyka, skup u Gabrysi, pole zapisu `kram`; ozdoby wędrowców (P5b-2)
  sim/friends.js        przyjaźnie (P1–P4c, P4b-1, P4b-2a–c): płatki i kwiatki, rozmowa, prezent, urodziny, nagrody (listy, zniżki, prośby, odwiedziny na farmie, kózka-pomocnica, wózek, Kowadełko, ozdoby i dzwoneczki, rośliny od Henia i Flory), spadek bez prezentów, kto stoi na ulicy, dymek dnia
  world/mine-scene.js   sceny kopalni (K3): Przedsionek i poziom wyprawy na mapie kafelków, co jest na kafelku, ćmy przy palcu
  render/mine.js        rysowanie scen kopalni (K3): tło z pamięci, stworzenia co klatkę, ciemność poza „sowimi oczami”
  ui/mine-sheets.js     arkusze kopalni (K3): Przedsionek (klasa, ekwipunek, Koszyk na drogę — KU4, „Schodzę!”), wybór rzeczy, powrót, wynik, Iskierki
  ui/forge-sheets.js    arkusze Kuźni Kozy Bogny i gabloty na skamieniałości (K6)
  ui/kitchen.js         arkusze Kuchni (KU2): „Kuchnia” (karty przepisów, gotowanie), Książka kucharska; przepisy w sklepach (KU3)
  ui/expansion.js       okno „Powiększ” (R1): pole i ogród, karta zadania Bartka z „Oddaj”, „Zamów u Bartka”
  ui/friends.js         arkusze przyjaźni (P2): „Rozmowa”, księga „Przyjaciele” (z wędrownymi gośćmi — P5a), kram gościa
  ui/friend-icons.js    rysowane ikonki SVG przyjaźni (P2): kwiatek z płatkami, prezent, balonik, list, serce, buźka, chmurka, wóz wędrowca (P5a)
  render/portraits.js   portrety przyjaciół do arkuszy (P2) — te same rysunki co na ulicy, z pamięci
  world/tilemap.js      co jest na kafelku mapy, kolizje
  world/owl-controller.js ruch Sówki
  world/gestures.js     gesty (stuknięcie, przytrzymanie, przeciąganie)
  render/ground.js      podłoże, płoty, grządki, dom, szklarnia, obiekty, urządzenia, znaczki (grafiki F3)
  render/crops.js       rysunki roślin z pamięci (pole i ogród — grafiki F3; reszta — Sowie Ogrody i rodziny Farmy)
  render/art/kit.js     zestaw do rysowania (kontur, liście, łodygi, połysk, oczka, odcienie, ziarno kafelka)
  render/art/plants.js  33 rośliny pola i ogrodu (etapy 0–4, z roślinami premium) i obrazki plonów
  render/creatures.js   gołębie i dziki z warchlakami (grafiki F7)
  render/weather.js     pogoda (wszystkie rodzaje, F7) i pora dnia na ekranie
  render/interior.js    wnętrza: ściany, okna z pogodą, parapety, półki, podłogi, meble, miejsca na rośliny
  render/town.js        ulica: fasady i szyldy, mieszkańcy na bruku (koza, sowy, humbak — P2), tablica, port, kwiaty
  render/world.js       składanie klatki świata (farma albo wnętrze), podgląd zasięgu urządzeń
  render/art/items.js   ikony ekwipunku: narzędzia (poziomy, za Wypluffki), plecak, nasiona, nawozy, urządzenia, piórko, trufla,
                        łupy z kopalni (K2)
  render/art/dishes.js  ikony dań z kuchni (KU2): naczynia, dodatki, para; mąka i cukier; piekarnik i garnki (KU3)
  ui/pen.js             arkusz Zagrody (Z2): „Tu będzie zagroda” przed budową, stan roślinek, „Pogłaszcz wszystkie”
  render/art/zagroda.js rośliny-zwierzątka z Zagrody (Z1): etapy 2–4 (pąk, śpiąca główka z „Zzz”, gotowa z plonem),
                        składniki (mleko, jajka, boczek, serek owczy, kacze jajo) i kłębek wełny
  data/laundry.js       Pralnia pod Bąbelkiem (etap 4, PR1): rzeczy z kolorem prania, klienci, życzenia, urządzenia i czasy
  sim/laundry.js        Pralnia (PR1): kosze rano, kroki kosza, urządzenia z licznikiem sekund, noc, gwiazdki i zapłata
  render/art/laundry.js fasada pralni na ulicy (PR2); rzeczy do prania, kosz, balia, pralka, deska, sznurek (PR3);
                        suszarki, maszyna do szycia, magiel, szyld z bąbelkiem, szpulka nici, ikony urządzeń (PR5);
                        sowy-roboty Trybik, Zębatka i Śrubka (PR6)
  render/laundry.js     pralnia w każdej klatce (PR3): kosze na ladzie, pranie w balii, pranie na sznurku, kółka postępu;
                        suszarka z praniem (PR5); sowy-roboty na swoich kafelkach (PR6)
  ui/laundry.js         arkusz „Pralnia pod Bąbelkiem” (PR3): kosze z przyciskiem „Dalej”; sowy-roboty — „Nakręć”,
                        „Napraw” i dymki ich pracy (PR6)
  ui/laundry-games.js   minigry pralni (PR4): sortowanie do trzech koszyków, prasowanie żelazkiem; nazwy rzeczy i klientów
  render/art/mine.js    grafiki kopalni (K2): strefy, kamienie, kryształy, drabiny, skrzynki, ćmy, pająk, boss, Kret Wiesław, Kuźnia
  render/art/forest.js  grafiki Ciemnego Lasu (K5b): ściółka i korony drzew, przeszkody, grzyby i łupy lasu, szkodniki,
                        śluz, listki, Królowa Bielinków, drogowskaz w Przedsionku
  render/art/outfits.js stroje klas na Sówce i ikony ekwipunku kopalni (K2)
  render/art/visitors.js wędrowni goście (P5a): pięcioro gości, ich wozy-kramy i Plac wędrowców
  render/art/decor.js   ozdoby z Gniazdka (F12): ławka, karmnik, fontanna, posąg, huśtawka, girlandy, rabatka, wycieraczka,
                        skrzynka-sówka, zegar, tabliczka, kosze na latarniach, wzory podłogi szklarni; F13: kryształki,
                        latarenka-ćma, wagonik, kropki dachu-grzybka, kryształowa lampa, tapety i dywany F13
  render/items.js       ikony ekwipunku z pamięci (płótna po kluczu i rozmiarze)
  ui/texts.js           teksty: Poranek, Kończysz dzień?, opis kafelka, podpowiedź, prognoza
  ui/toolbar.js         pasek narzędzi
  ui/icons.js           ikona z pamięci jako obrazek <img> (pasek, HUD, arkusze)
  ui/sheets.js          arkusze od dołu ekranu
  docs/README.md, docs/Documentation.md
scripts/farma-symulacja.mjs  strojenie ekonomii symulatorem (ręcznie; tryb `kuchnia` — KU5)
scripts/farma-kopalnia-symulacja.mjs  strojenie kopalni symulatorem (ręcznie, K1; tryby `drzewko` — P7, `danie` — KU4)
scripts/farma-kopalnia-grafiki.cjs    obrazek z grafikami kopalni → Uzyte_Grafiki/kopalnia_grafiki_K2.png (ręcznie, K2)
shared/meta/guides-data.js   „Jak grać?” Farmy (klucz `farma`, 8 kart) — od F9 w menu i w menu pauzy (wcześniej guide.js)
scripts/farma-grafiki.cjs    obrazek z grafikami F3 → Uzyte_Grafiki/farma_grafiki_F3.png (ręcznie)
tests/unit/farma-katalog|farma-czynnosci|farma-noc|farma-ekonomia|farma-swiat|farma-grafiki|farma-wnetrza|farma-miasto|farma-ekwipunek|farma-pogoda-szkodniki|farma-festyny-zadania|farma-kopalnia|farma-kopalnia-grafiki|farma-walka|farma-ozdoby|farma-las|farma-grota|farma-lochy|farma-kuznia|farma-skrzynie|farma-wyglad|farma-akademia|farma-przyjaznie|farma-przyjaznie-ulica|farma-przyjaznie-prezenty|farma-przyjaznie-nagrody|farma-rozbudowa-zadania|farma-zagroda|farma-pralnia.test.mjs
tests/e2e/telefon/farma.spec.js, tests/e2e/telefon/farma-kopalnia.spec.js, tests/e2e/telefon/farma-przyjaznie.spec.js
```

## 3. Strona (`index.html`)

Na początku `<head>` (po `<title>`) komentarz HTML z opisem gry i kolejności skryptów (audyt A1l; bez ścieżek
skryptów — test architektury szuka ich w kodzie strony). Kolejność skryptów i arkuszy jak w innych grach: `config/firebase-config.js`, `shared/sowie-platform.js`,
`shared/sowie-cloud.js`, `shared/password-gate.js` (ekran „Hasło sowy”), `shared/pwa.js`, `shared/owl-gallery.js`
(`defer`, od F9 — zdjęcia Galerii odblokowują się także w grze), czcionka Fredoka 700 (`preload`),
`shared/cute-ui.css`, `shared/world/tokens.css`, `shared/ui/ui.css`, `style.css`, moduł `main.js`. `<html
class="sowie-shell">`, `<body data-sowie-game="farma">` (od F9 — na tej stronie powstaje Sowia Akademia),
`theme-color` `#a6dc86`, manifest i ikony SowieGry.

Elementy (`<main class="farma" data-farma>`):

| Element                                  | Atrybut                              | Rola                                                                                                                                                 |
| ---------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `header.farma-hud`                       | —                                    | HUD: siatka `auto 1fr auto auto auto`                                                                                                                |
| `a.farma-chip.farma-back`                | `data-menu-link`                     | domek (`ICONS.home`) → `../` (Sowia Dziupla)                                                                                                         |
| `button.farma-chip.farma-day-button`     | `data-weather`                       | dzień i pora roku (`[data-day]`: `<strong>Dzień N</strong><span>Wiosna</span>`) z ikoną pogody (`[data-weather-icon]`); stuknięcie — arkusz prognozy |
| `p.farma-chip.farma-money`               | `[data-money]`                       | Dziupaki: ikona SVG (krążek `#c9a47e`, dziupla `#5f3d26`, listek `#3fae6a`) i liczba `pl-PL`                                                         |
| `button.farma-chip.farma-map-button`     | `data-map`                           | rysowana mapa SVG (`mapIcon`, od P9 — rozdz. 9zj) — arkusz „Mapa”                                                                                    |
| `button.farma-pause`                     | `data-pause`                         | `ICONS.pause` — menu pauzy                                                                                                                           |
| `p.farma-preview`                        | `data-preview`                       | „Podgląd: zapis farmy włączy się wkrótce (po odświeżeniu — nowa farma).” (widoczna tylko, gdy stan farmy nie trafia do bazy — od F9b ukryta)         |
| `div.farma-stage` > `canvas.farma-world` | `data-stage`, `data-world`           | świat (płótno na całe pole, `touch-action: none`)                                                                                                    |
| `p.farma-hint`                           | `data-hint`, `role="status"`         | podpowiedź w jednej linijce                                                                                                                          |
| `nav.farma-bar`                          | `data-bar`                           | pasek (rysuje `ui/toolbar.js`)                                                                                                                       |
| `div.farma-night`                        | `data-night` (+ `[data-night-text]`) | noc: gwiazdy „✦ ✧ ✦ ✧ ✦” i „Zzz… Dzień N · Pora”                                                                                                     |
| `p.farma-live`                           | `data-live`, `aria-live="polite"`    | komunikaty dla czytników ekranu                                                                                                                      |

## 4. Stałe (`config.js`)

- `GAME_ID = "farma"`, `SAVE_VERSION = 1` (nazwa gry „Sowia Farma” jest w `index.html` i w rejestrze gier).
- Kalendarz: `SEASONS = ["wiosna","lato","jesien","zima"]` (`SEASON_NAMES` z wielkiej litery), `SEASON_DAYS = 14`,
  `YEAR_DAYS = 56`. `seasonOf(day)` = `SEASONS[floor((day−1)/14) mod 4]`; `calendarOf(day)` → `{ season, seasonDay
(1–14), year (1, 2, …) }`. Festyn: `FESTIVAL_DAY = 10` (dzień pory roku), nazwy `FESTIVALS` (Święto Kwiatów, Festyn
  Humbaka, Festyn Dyni, Zimowy Jarmark) — sam festyn w F8, dziś tylko ładna pogoda.
- `AREAS` — miejsca uprawy (`AREA_IDS` — ich identyfikatory w tej kolejności):

| Id           | kind  | accepts (pole `place` rośliny) | seasonal | rain | sprinklers | pests        | hoe | waterDays | inne         |
| ------------ | ----- | ------------------------------ | -------- | ---- | ---------- | ------------ | --- | --------- | ------------ |
| `pole`       | grid  | pole                           | ✔        | ✔    | ✔          | pigeon, boar | ✔   | 1         | `grow: "up"` |
| `ogrod`      | grid  | ogrod                          | ✔        | ✔    | ✔          | pigeon       | ✔   | 1         | `grow: "up"` |
| `szklarnia`  | grid  | pole, ogrod, szklarnia         | —        | —    | ✔          | —            | —   | 1         |              |
| `palmiarnia` | slots | palma                          | —        | —    | —          | —            | —   | 1         |              |
| `staw`       | slots | staw                           | —        | —    | —          | —            | —   | 1         | `alwaysWet`  |
| `dom`        | slots | dom                            | —        | —    | —          | —            | —   | 3         |              |

- `STAGES = 5` (etapy 0–4). `QUALITY`: `names`, `multiplier = [1, 1, 1.25, 1.5]` (indeks = jakość 1–3), `perfect =
{silver 0.15, gold 0.03}` (tylko bez nocy suszy), `bees = {silver 0.05, gold 0.02}` (trzmiele w szklarni).
- `WATERING_WEATHER = ["deszcz","burza","snieg"]`.
- `PESTS`: `pigeonsPerDay 3`, `pigeonDamage 2`, `boarDamage 2`, `pigeonsFromDay 3`, `firstBoarsIn 9`, `featherChance
0.3`, `truffleChance 0.25`.
- Plecak: `STACK 99`, `BAG_SIZES [12,18,24,36]`, `CHEST_SIZES [36,72]`, `BAG_WARN_FREE 2`.
- `COZY_THRESHOLDS [10,25,45,70]`, `RANK_HEARTS [0,3,8,15,25,40]` (ranga 0–5), `ORDERS_ON_BOARD [2,3,3,3,4,4]`.
- `PRICES`: `hit 1.5`, `swing 0.1`, `rainbow 1.2`, `florist 1.2`, `order 1.6`. `NO_TRAP {money 10, seeds 5}`.
- `START`: 50 Dziupaków, prezent `{"nasiona:rzodkiewka": 15}`, Monstera na `parapet-1`.
- `FEATURES = {combat: false, frost: false}`.
- `REASONS` — kody powodów porażki → zdanie po polsku (np. `"pusta-konewka"` → „Konewka pusta! Napełnij ją przy
  studni.”, `"pelny"` → „Plecak pełny! Sprzedaj plony albo odłóż je do skrzyni.”); `reasonText(code)`. Kopalnia (K1):
  `kopalnia-zamknieta` „Kopalnia jest jeszcze zamknięta — Wujek Roman napisze, kiedy można.”, `w-wyprawie` „Najpierw
  wróć na powierzchnię.”, `juz-dzis` „Lampy w kopalni ładują się do rana — następna wyprawa jutro.”, `nie-klasa`
  „Najpierw wybierz klasę.”, `zly-slot` „To tu nie pasuje.”, `inna-klasa` „Ta klasa tego nie użyje.”, `brak-wyprawy`
  „Nie ma wyprawy w toku.”, `nic-tu-nie-ma` „Tu nic nie ma.”, `za-twardy` „Za twardy kamień — ulepsz kilof w Kuźni.”,
  `zla-kolejnosc` „Nie ta kolejność — spójrz jeszcze raz na rysunek na ścianie.”, `pelne-serduszka` „Serduszka są
  pełne.”. Kuźnia (K6): `kuznia-zamknieta` „Kuźnia otworzy się razem z kopalnią.”, `brak-rudy` „Za mało rudy albo
  kryształów — wykopiesz je w kopalni.”.
- `plural(n, [1, 2–4, 5+])` (polska liczba mnoga, 12–14 → forma 3), `DZIUPAKI_FORMS`, `dziupaki(n)` → „1 240 Dziupaków”
  (`Intl.NumberFormat("pl-PL")` — odstęp tysięcy od 5 cyfr).

## 5. Katalogi (`data/`)

### 5.1. Rośliny (`data/plants.js`)

Pola: `id`, `name`, `place` (pole, ogrod, szklarnia, palma, staw, dom), `seasons` (pole i ogród; inne — wszystkie),
`days`, `regrow` (null — jednorazowa), `seed` (cena nasion / sadzonki), `sell` (cena plonu ★), `yield`, `category`
(warzywo, owoc, kwiat, egzotyczna, ozdobna), `root` (dziki ryją), `zimuje` (furtka mrozu), `product` (dom: sadzonka /
kwiat), `unlock` (`{start}`, `{sold: N}` — suma sprzedanych plonów, `{rank: R}`, `{greenhouse: L}`, `{palm}`, `{pond}`,
`{premium}` — roślina premium: `unlockMet` zawsze fałsz, więc nigdy nie trafia do `town.unlocked`, Koziego Sklepiku,
zamówień ani hitu dnia; nasiona tylko za Wypluffki),
`forms` (biernik l.p., l.mn. 2–4, dopełniacz 5+), `look` (`shape` — kształt z `SowieOgrody/ogrod/plants.js` albo
`family` — rodzina rysunku Farmy; `color`, `accent`; `owl` — styl „mrugająca sówka jako kwiat”), `magic` (od etapu R6
— roślina niezwykła, inaczej `null`: `{ kind, colors, silver }`; `kind` z `MAGIC_KINDS = ["glow", "sparkle", "puch",
"deszcz"]` — `glow`: gotowa świeci wieczorem, w deszcz i burzę oraz we wnętrzu szklarni w kolorze `colors[0]`;
`sparkle`: gotowa migocze iskierkami w kolorach `colors`; `puch`: po zbiorze odlatują nasionka-sówki; `deszcz`: w
deszczowy dzień szansa na ★★ większa o `silver`; `validatePlants` wymaga koloru dla `glow` / `sparkle` / `puch`
i `0 < silver < 1` dla `deszcz`). Obiekty zamrożone.
Ceny plonów pola i ogrodu to ceny z Analizy 8 × 1,6 (strojenie symulatorem, rozdz. 14 — punkt 15 niżej).
**Roślina premium i niespodzianka „Kozi kalafior”** (decyzje właściciela z 2026-11-30, dosłownie: „Dodaj też do
sklepu jako nasiona rośliny premium "Kalafior"”; „W sklepie będzie tylko jedna pozycja "Kalafior". Jednak po
zasadzeniu będzie 20% szansy, że wyrośnie "Kozi Kalafior" zamiast zwykłego kalafiora.”; „"Kalafior" w sklepie ma mieć
możliwość wysiania o dowolnej porze roku. Zawsze ma 20% szansy na stanie się "Kozim Kalafiorem".”; „w pliku README
dla gracza nic nie pisz o Kozim Kalafiorze - to ma być zaskoczenie.”; „Kozi Kalafior (wraz z opisem mechaniki i faktem
ukrycia z README) ma być tylko w Documentation. Nie może być informacji w plikach Readme i instrukcji dostępnej dla
gracza z poziomu gry.”). Obie rośliny są dopisane na końcu listy i rosną o każdej porze roku (`ALL`):

- **Kalafior** (`kalafior`) — jedyna pozycja w Sowim Butiku (`PREMIUM_SEEDS`, rozdz. 5.2; opis w Butiku nie wspomina
  o kózce);
- **Kozi kalafior** (`koziKalafior`) — **nie ma własnych nasion** (`from: "kalafior"`): przy każdym siewie Kalafiora
  `sow` losuje z ziarnem `farma:<ziarno zapisu>:<dzień>:niespodzianka:<miejsce>:<kafelek>:<liczba siewów>` i z szansą
  `SURPRISES.kalafior.chance = 0,2` (o każdej porze roku, na polu i w szklarni) zapisuje na grządce `koziKalafior`.
  Ten sam czas wzrostu (6 dni), więc etapy się pokrywają; do etapu 2 rysunek (rozdz. 8a) i nazwa w opisie grządki
  i w arkuszu szklarni (`shownPlant` w `ui/texts.js`) są jak u Kalafiora — kózka „wychodzi” dopiero na etapie 3.
  Plon `plon:koziKalafior` — 260 Dziupaków (Kalafior 230); „Wykop” oddaje nasiono Kalafiora (`from`).
- **Ukrycie przed graczem:** o Kozim kalafiorze nie piszą `docs/README.md`, `SowiaFarma/docs/README.md`, „Jak grać?”
  w grze (`guide.js`) ani opis w Sowim Butiku — gracz odkrywa go sam na grządce. Ten opis jest tylko tutaj (i w
  dokumentacji technicznej repozytorium, `docs/Documentation.md`).
- **Plan — więcej kozich odmian** (prośba właściciela z 2026-12-03, dosłownie: „Dopisz też, że będę chciał więcej
  roślinek podobnych do kozy (jak Kozi Kalafior), które mają ok 10% szansy na zastąpienie zwykłej odmiany (Kalafior
  zostaje 20%).”). Jeszcze nie w grze. Ten sam mechanizm: nowy wpis w `SURPRISES` (`<zwykła roślina>: { plant:
"<kozia odmiana>", chance: 0.1 }`) i roślina z `from: "<zwykła roślina>"` (bez własnych nasion, „Wykop” oddaje
  nasiono zwykłej). Kalafior → Kozi kalafior zostaje 0,2. Propozycje (Analiza 9, rozdz. 19): Kozia dynia, Kozi
  słonecznik, Kozia kapusta, Kozia truskawka, Kozia rzodkiewka, Kozi tulipan — do etapu 2 wyglądają i nazywają się jak
  zwykła roślina, od 3 wychodzi główka kózki w stylu Koziego kalafiora; plon ok. 10–15% droższy od zwykłego. Te same
  zasady ukrycia co wyżej — tylko tu i w Analizach, nigdy w README ani w „Jak grać?”.

Cena nasion w nawiasie w tabeli jest umowna (do opłacalności i opisów) — w Kozim Sklepiku nasion nie ma.

| Id                   | Nazwa               | Miejsce   | Pory | Dni | Odrasta | Nasiona | Plon | Szt. | Kategoria               | Odblokowanie      | Wygląd                      | Zysk/dzień |
| -------------------- | ------------------- | --------- | ---- | --: | ------: | ------: | ---: | ---: | ----------------------- | ----------------- | --------------------------- | ---------: |
| `rzodkiewka`         | Rzodkiewka          | pole      | W    |   3 |       — |      10 |   29 |    1 | warzywo, korzeń         | start             | rodzina `korzen`            |        6.3 |
| `salata`             | Sałata              | pole      | W    |   4 |       — |      15 |   48 |    1 | warzywo                 | start             | rodzina `glowka`            |        8.3 |
| `marchew`            | Marchew             | pole      | W    |   4 |       — |      20 |   56 |    1 | warzywo, korzeń         | start             | rodzina `korzen`            |        9.0 |
| `groszek`            | Groszek             | pole      | W    |   6 |       3 |      40 |   24 |    1 | warzywo                 | 20 sprzedanych    | rodzina `pnacze`            |        8.0 |
| `ziemniak`           | Ziemniak            | pole      | W    |   6 |       — |      30 |   96 |    1 | warzywo, korzeń         | start             | rodzina `korzen`            |       11.0 |
| `truskawka`          | Truskawka           | pole      | WL   |   8 |       4 |      60 |   35 |    1 | owoc, zimuje            | 60 sprzedanych    | rodzina `krzak`             |        8.8 |
| `pomidor`            | Pomidor             | pole      | L    |   8 |       3 |      50 |   29 |    1 | warzywo                 | start             | rodzina `krzak`             |        9.7 |
| `ogorek`             | Ogórek              | pole      | L    |   6 |       3 |      40 |   22 |    1 | warzywo                 | start             | rodzina `pnacze`            |        7.3 |
| `papryka`            | Papryka             | pole      | L    |   7 |       3 |      60 |   35 |    1 | warzywo                 | 30 sprzedanych    | rodzina `krzak`             |       11.7 |
| `cukinia`            | Cukinia             | pole      | L    |   5 |       2 |      45 |   19 |    1 | warzywo                 | start             | rodzina `pnacze`            |        9.5 |
| `kukurydza`          | Kukurydza           | pole      | LJ   |  10 |       — |      70 |  270 |    1 | warzywo                 | 80 sprzedanych    | rodzina `kolba`             |       20.0 |
| `arbuz`              | Arbuz               | pole      | L    |  12 |       — |     100 |  480 |    1 | owoc                    | Ranga 2           | rodzina `dynia`             |       31.7 |
| `slonecznik`         | Słonecznik          | pole      | L    |   7 |       — |      45 |  175 |    1 | kwiat                   | 40 sprzedanych    | Ogrody: `sunflower`         |       18.6 |
| `dynia`              | Dynia               | pole      | J    |  10 |       — |      80 |  350 |    1 | warzywo                 | start             | Ogrody: `pumpkin`           |       27.0 |
| `kapusta`            | Kapusta             | pole      | J    |   8 |       — |      50 |  210 |    1 | warzywo, zimuje         | start             | rodzina `glowka`            |       20.0 |
| `burak`              | Burak               | pole      | J    |   5 |       — |      25 |   88 |    1 | warzywo, korzeń         | start             | rodzina `korzen`            |       12.6 |
| `brokul`             | Brokuł              | pole      | J    |   7 |       — |      45 |  185 |    1 | warzywo, zimuje         | 120 sprzedanych   | rodzina `glowka`            |       20.0 |
| `zurawina`           | Żurawina            | pole      | J    |   9 |       4 |      90 |   48 |    2 | owoc, zimuje            | Ranga 3           | rodzina `krzak`             |       24.0 |
| `jarmuz`             | Jarmuż              | pole      | Z    |   6 |       — |      40 |  150 |    1 | warzywo, zimuje         | start             | rodzina `glowka`            |       18.3 |
| `czosnek`            | Czosnek             | pole      | Z    |   8 |       — |      50 |  210 |    1 | warzywo, zimuje         | start             | rodzina `korzen`            |       20.0 |
| `tulipan`            | Tulipan             | ogrod     | W    |   4 |       — |      20 |   64 |    1 | kwiat                   | start             | rodzina `kwiat`             |       11.0 |
| `zonkil`             | Żonkil              | ogrod     | W    |   5 |       — |      25 |   80 |    1 | kwiat                   | 20 sprzedanych    | rodzina `kwiat`             |       11.0 |
| `mak`                | Mak                 | ogrod     | L    |   4 |       — |      20 |   67 |    1 | kwiat                   | start             | rodzina `kwiat`             |       11.8 |
| `chaber`             | Chaber              | ogrod     | L    |   5 |       — |      25 |   83 |    1 | kwiat                   | 50 sprzedanych    | rodzina `kwiat`             |       11.6 |
| `lawenda`            | Lawenda             | ogrod     | L    |   7 |       — |      40 |  150 |    1 | kwiat                   | Ranga 2           | Ogrody: `lavender`          |       15.7 |
| `dalia`              | Dalia               | ogrod     | J    |   6 |       — |      35 |  130 |    1 | kwiat                   | start             | rodzina `kwiat`             |       15.8 |
| `wrzos`              | Wrzos               | ogrod     | J    |   5 |       — |      30 |  105 |    1 | kwiat, zimuje           | 100 sprzedanych   | rodzina `krzak`             |       15.0 |
| `ciemiernik`         | Ciemiernik          | ogrod     | Z    |   7 |       — |      45 |  170 |    1 | kwiat, zimuje           | start             | Ogrody: `flower`            |       17.9 |
| `roza`               | Róża                | ogrod     | WLJ  |   9 |       3 |      80 |   51 |    1 | kwiat, zimuje           | Ranga 3           | rodzina `krzak`             |       17.0 |
| `ananas`             | Ananas              | szklarnia | —    |  12 |       — |     150 |  400 |    1 | egzotyczna              | szklarnia 1       | rodzina `rozeta`            |       20.8 |
| `kawa`               | Kawa                | szklarnia | —    |  10 |       4 |     120 |   75 |    1 | egzotyczna              | szklarnia 2       | rodzina `krzak`             |       18.8 |
| `kakao`              | Kakao               | szklarnia | —    |  11 |       5 |     130 |  110 |    1 | egzotyczna              | szklarnia 3       | rodzina `krzak`             |       22.0 |
| `wanilia`            | Wanilia             | szklarnia | —    |  12 |       6 |     160 |  160 |    1 | egzotyczna              | szklarnia 4       | Ogrody: `orchid`            |       26.7 |
| `pitaja`             | Pitaja              | szklarnia | —    |   9 |       4 |     110 |   80 |    1 | egzotyczna              | szklarnia 2       | Ogrody: `cactus`            |       20.0 |
| `chili`              | Chili               | szklarnia | —    |   7 |       3 |      60 |   40 |    1 | egzotyczna              | szklarnia 1       | rodzina `krzak`             |       13.3 |
| `bazylia`            | Bazylia             | szklarnia | —    |   4 |       2 |      30 |   20 |    1 | egzotyczna              | szklarnia 1       | rodzina `glowka`            |       10.0 |
| `cytryna`            | Drzewko cytrynowe   | palma     | —    |  20 |       5 |     300 |   60 |    3 | egzotyczna              | palmiarnia        | rodzina `drzewko`           |       36.0 |
| `bananowiec`         | Bananowiec          | palma     | —    |  24 |       6 |     350 |   80 |    3 | egzotyczna              | palmiarnia        | Ogrody: `palm`              |       40.0 |
| `monstera`           | Monstera            | dom       | —    |  10 |       5 |     120 |   60 |    1 | ozdobna, sadzonka       | Ranga 2           | Ogrody: `monstera`          |       12.0 |
| `pilea`              | Pilea               | dom       | —    |   8 |       4 |      90 |   40 |    1 | ozdobna, sadzonka       | Ranga 2           | Ogrody: `coins`             |       10.0 |
| `paproc`             | Paproć              | dom       | —    |   9 |       5 |     100 |   50 |    1 | ozdobna, sadzonka       | Ranga 2           | Ogrody: `fern`              |       10.0 |
| `kaktus`             | Kaktus              | dom       | —    |  12 |       6 |     110 |   55 |    1 | ozdobna, sadzonka       | Ranga 2           | Ogrody: `cactus`            |        9.2 |
| `storczyk`           | Storczyk            | dom       | —    |  14 |       6 |     200 |  110 |    1 | ozdobna, kwiat          | Ranga 3           | Ogrody: `orchid`            |       18.3 |
| `skrzydlokwiat`      | Skrzydłokwiat       | dom       | —    |  11 |       5 |     150 |   70 |    1 | ozdobna, kwiat          | Ranga 3           | Ogrody: `arrow`             |       14.0 |
| `sansewieria`        | Sansewieria         | dom       | —    |  10 |       6 |     130 |   60 |    1 | ozdobna, sadzonka       | Ranga 3           | Ogrody: `rosette`           |       10.0 |
| `bonsai`             | Bonsai              | dom       | —    |  18 |       8 |     300 |  160 |    1 | ozdobna, sadzonka       | Ranga 4           | Ogrody: `bonsai`            |       20.0 |
| `fiolek`             | Fiołek afrykański   | dom       | —    |   8 |       4 |     100 |   45 |    1 | ozdobna, kwiat          | Ranga 4           | Ogrody: `flower`            |       11.3 |
| `lotos`              | Lotos               | dom       | —    |  12 |       5 |     220 |  110 |    1 | ozdobna, kwiat          | Ranga 4           | Ogrody: `lotus`             |       22.0 |
| `sowiSlonecznik`     | Sowi słonecznik     | pole      | L    |   9 |       — |      90 |  370 |    1 | kwiat                   | Ranga 3           | rodzina `sowiSlonecznik` 🦉 |       31.1 |
| `sowiStorczyk`       | Sowi storczyk       | dom       | —    |  16 |       6 |     400 |  200 |    1 | ozdobna, kwiat          | Ranga 5           | Ogrody: `owlOrchid` 🦉      |       33.3 |
| `koziLisc`           | Kozi liść           | dom       | —    |  12 |       5 |     250 |  120 |    1 | ozdobna, sadzonka       | Ranga 4           | rodzina `koziLisc` 🦉       |       24.0 |
| `humbakowiec`        | Humbakowiec         | staw      | —    |  14 |       5 |     280 |  160 |    1 | egzotyczna              | akwarium          | rodzina `humbakowiec` 🦉    |       32.0 |
| `pisklecePaki`       | Pisklęce pąki       | ogrod     | WL   |   8 |       — |      70 |  265 |    1 | kwiat                   | Ranga 4           | rodzina `pisklecePaki` 🦉   |       24.4 |
| `kalafior`           | Kalafior            | pole      | WLJZ |   6 |       — |    (60) |  230 |    1 | warzywo                 | premium           | rodzina `glowka`            |       28.3 |
| `koziKalafior`       | Kozi kalafior       | pole      | WLJZ |   6 |       — |    (60) |  260 |    1 | warzywo                 | premium           | rodzina `koziLisc` 🦉       |       33.3 |
| `kokosowaPalemka`    | Kokosowa palemka    | palma     | —    |  22 |       6 |   (400) |   90 |    3 | egzotyczna              | od Henia (P4b-2c) | rodzina `palemka`           |       45.0 |
| `krysztalowyKwiat`   | Kryształowy kwiat   | dom       | —    |  14 |       6 |   (450) |  240 |    1 | ozdobna, kwiat          | od Flory (P4b-2c) | rodzina `krysztalowyKwiat`  |       40.0 |
| `szpinak`            | Szpinak             | pole      | W    |   3 |       — |      12 |   36 |    1 | warzywo                 | start             | rodzina `glowka`            |        8.0 |
| `cebula`             | Cebula              | pole      | W    |   5 |       — |      20 |   75 |    1 | warzywo, korzeń         | start             | rodzina `korzen`            |       11.0 |
| `rabarbar`           | Rabarbar            | pole      | WL   |   8 |       4 |      70 |   46 |    1 | warzywo, zimuje         | 50 sprzedanych    | rodzina `krzak`             |       11.5 |
| `szparagi`           | Szparagi            | pole      | W    |   9 |       3 |      90 |   52 |    1 | warzywo, zimuje         | Ranga 2           | rodzina `kolba`             |       17.3 |
| `roszponka`          | Roszponka           | pole      | Z    |   4 |       — |      15 |   52 |    1 | warzywo, zimuje         | start             | rodzina `glowka`            |        9.3 |
| `rzodkiewZimowa`     | Rzodkiew zimowa     | pole      | Z    |   5 |       — |      25 |   95 |    1 | warzywo, korzeń, zimuje | start             | rodzina `korzen`            |       14.0 |
| `por`                | Por                 | pole      | JZ   |   8 |       — |      45 |  190 |    1 | warzywo, zimuje         | 60 sprzedanych    | rodzina `kolba`             |       18.1 |
| `brukselka`          | Brukselka           | pole      | Z    |   9 |       3 |      80 |   20 |    3 | warzywo, zimuje         | Ranga 2           | rodzina `glowka`            |       20.0 |
| `krokus`             | Krokus              | ogrod     | W    |   3 |       — |      15 |   48 |    1 | kwiat                   | start             | rodzina `kwiat`             |       11.0 |
| `hiacynt`            | Hiacynt             | ogrod     | W    |   6 |       — |      35 |  125 |    1 | kwiat                   | 40 sprzedanych    | rodzina `kwiat`             |       15.0 |
| `przebisnieg`        | Przebiśnieg         | ogrod     | Z    |   5 |       — |      25 |   90 |    1 | kwiat, zimuje           | start             | rodzina `kwiat`             |       13.0 |
| `fasolka`            | Fasolka szparagowa  | pole      | L    |   6 |       2 |      45 |   22 |    1 | warzywo                 | start             | rodzina `pnacze`            |       11.0 |
| `baklazan`           | Bakłażan            | pole      | L    |   8 |       3 |      60 |   40 |    1 | warzywo                 | 40 sprzedanych    | rodzina `krzak`             |       13.3 |
| `melon`              | Melon               | pole      | L    |  11 |       — |      90 |  400 |    1 | owoc                    | Ranga 2           | rodzina `dynia`             |       28.2 |
| `borowki`            | Borówki             | pole      | L    |   9 |       3 |      80 |   22 |    3 | owoc, zimuje            | Ranga 3           | rodzina `krzak`             |       22.0 |
| `pasternak`          | Pasternak           | pole      | J    |   6 |       — |      30 |  120 |    1 | warzywo, korzeń, zimuje | start             | rodzina `korzen`            |       15.0 |
| `kalarepa`           | Kalarepa            | pole      | J    |   5 |       — |      25 |   90 |    1 | warzywo                 | start             | rodzina `glowka`            |       13.0 |
| `seler`              | Seler               | pole      | J    |   8 |       — |      45 |  185 |    1 | warzywo, korzeń         | 60 sprzedanych    | rodzina `korzen`            |       17.5 |
| `winogrona`          | Winogrona           | pole      | LJ   |  10 |       3 |     100 |   26 |    3 | owoc, zimuje            | Ranga 3           | rodzina `pnacze`            |       26.0 |
| `malwa`              | Malwa               | ogrod     | L    |   7 |       — |      40 |  150 |    1 | kwiat                   | 60 sprzedanych    | rodzina `kwiat`             |       15.7 |
| `aster`              | Aster               | ogrod     | J    |   6 |       — |      35 |  128 |    1 | kwiat                   | start             | rodzina `kwiat`             |       15.5 |
| `marakuja`           | Marakuja            | szklarnia | —    |   9 |       4 |     120 |   90 |    1 | egzotyczna              | szklarnia 3       | rodzina `pnacze`            |       22.5 |
| `kiwi`               | Kiwi                | szklarnia | —    |  10 |       4 |     140 |   34 |    3 | egzotyczna              | szklarnia 4       | rodzina `pnacze`            |       25.5 |
| `mango`              | Mango               | szklarnia | —    |  14 |       5 |     200 |  130 |    1 | egzotyczna              | szklarnia 5       | rodzina `drzewko`           |       26.0 |
| `awokado`            | Awokado             | palma     | —    |  20 |       5 |     320 |   62 |    3 | egzotyczna              | palmiarnia        | rodzina `drzewko`           |       37.2 |
| `aloes`              | Aloes               | dom       | —    |   9 |       5 |     110 |   55 |    1 | ozdobna, sadzonka       | Ranga 2           | rodzina `rozeta`            |       11.0 |
| `grubosz`            | Drzewko szczęścia   | dom       | —    |  12 |       6 |     160 |   95 |    1 | ozdobna, sadzonka       | Ranga 3           | rodzina `drzewko`           |       15.8 |
| `swietlikowyDzwonek` | Świetlikowy dzwonek | ogrod     | LJ   |   8 |       — |      70 |  260 |    1 | kwiat                   | Ranga 3           | rodzina `kwiat`, glow       |       23.8 |
| `gwiezdnaFasola`     | Gwiezdna fasola     | pole      | L    |   8 |       3 |     110 |   80 |    1 | warzywo                 | Ranga 3           | rodzina `pnacze`, glow      |       26.7 |
| `sowiPuchowiec`      | Sowi puchowiec      | ogrod     | W    |   6 |       — |      50 |  190 |    1 | kwiat                   | Ranga 3           | rodzina `kwiat`, puch       |       23.3 |
| `teczowaMarchew`     | Tęczowa marchew     | pole      | WL   |   6 |       — |      60 |  200 |    1 | warzywo, korzeń         | Ranga 4           | rodzina `korzen`, sparkle   |       23.3 |
| `ksiezycowaDynia`    | Księżycowa dynia    | pole      | J    |  12 |       — |     120 |  520 |    1 | warzywo                 | Ranga 4           | rodzina `dynia`, glow       |       33.3 |
| `szronowaRoza`       | Szronowa róża       | ogrod     | Z    |   9 |       — |      80 |  330 |    1 | kwiat, zimuje           | Ranga 4           | rodzina `krzak`, sparkle    |       27.8 |
| `chmurkowiec`        | Chmurkowiec         | szklarnia | —    |  10 |       4 |     180 |  105 |    1 | egzotyczna              | szklarnia 5       | rodzina `krzak`, deszcz     |       26.3 |
| `lampionowiec`       | Lampionowiec        | szklarnia | —    |  12 |       4 |     220 |  120 |    1 | egzotyczna              | szklarnia 6       | rodzina `drzewko`, glow     |       30.0 |
| `kozirozek`          | Kozirożek           | pole      | LJ   |   9 |       3 |     100 |   75 |    1 | warzywo                 | Ranga 3           | rodzina `pnacze` 🦉         |       25.0 |
| `sowieOczka`         | Sowie oczka         | ogrod     | JZ   |   7 |       — |      60 |  225 |    1 | kwiat, zimuje           | Ranga 3           | rodzina `krzak` 🦉, glow    |       23.6 |
| `humbaczaTykwa`      | Humbacza tykwa      | pole      | L    |  11 |       — |     100 |  420 |    1 | warzywo                 | Ranga 4           | rodzina `dynia`             |       29.1 |
| `liliaHumbaczka`     | Lilia humbaczka     | staw      | —    |  12 |       5 |     260 |  140 |    1 | egzotyczna              | akwarium          | rodzina `humbakowiec`, glow |       28.0 |

**Nowe rośliny z Analizy 12, etap R3 (2026-12-13)** — prośba właściciela, dosłownie: „Użytkownik chce też więcej
rodzajów roślin do upraw”; „Zrób dużą paczkę (25+ w kilku etapach. Atlas na końcu)”. Ostatnie 11 wierszy tabeli
(indeksy 57–67, dopisane za roślinami od przyjaciół — identyfikatory są na zawsze): 8 warzyw pola (wiosna: Szpinak,
Cebula, Rabarbar, Szparagi; zima: Roszponka, Rzodkiew zimowa, Brukselka; jesień i zima: Por) i 3 kwiaty ogrodu
(Krokus, Hiacynt, Przebiśnieg). Ceny według progów z Analizy 12, rozdz. 4: rośliny na start 8–14 Dziupaków na dzień
z grządki, odblokowane sprzedażą 11–18, od Rangi 2 — 17–20. Zima ma od startu 6 roślin (dawniej 3), więc prezent
Klementyny „na koszt firmy” (`giftSeed`, rozdz. 6) zimą to najtańsza Roszponka, a dzikie nasiona przy wietrze
(`windSeeds`) zimą to Ciemiernik albo Przebiśnieg. Żadna nowa roślina nie jest premium, od przyjaciela, „sowia”
(`owl`) ani kozią niespodzianką (`from`) — kozie odmiany nowych roślin nie wchodzą do tej paczki (Analiza 12, rozdz. 7,
decyzja 4). Rysunki — rozdz. 8a.

**Etap R4** dopisał 10 roślin lata i jesieni (indeksy 68–77, rozdz. 9zo), a **etap R5** — 6 roślin wnętrz (indeksy
78–83, rozdz. 9zp): Marakuja, Kiwi i Mango do szklarni (odblokowanie na poziomach szklarni 3, 4 i 5 — 6 × 4, 6 × 6,
8 × 6), Awokado do palmiarni i dwie rośliny domowe dające sadzonki — Aloes (Ranga 2) i Drzewko szczęścia (`grubosz`,
Ranga 3). Rodzina w kolumnie „Wygląd” to tylko zapas — wszystkie 6 mają własny rysunek F3 (rozdz. 8a). **Etap R6**
— 12 roślin niezwykłych i fantazyjnych (indeksy 84–95, rozdz. 9zq); w kolumnie „Wygląd” po rodzinie — rodzaj `magic`.

Funkcje: `plantById(id)`, `seedKey(entry)` → `nasiona:<id>` (dom: `sadzonka:<id>`), `cropKey(entry, quality)` →
`plon:<id>` / `plon:<id>:2|3` (dom-sadzonka: `sadzonka:<id>`, dom-kwiat: `plon:<id>`), `inSeason(entry, season)`,
`stageOf(entry, age)` → 0 (age ≤ 0), 1–3 (`1 + floor(age/days × 3)`, najwyżej 3), 4 (age ≥ days),
`stageLength(entry)` = `max(1, round(days/4))` (o tyle dzik cofa roślinę), `profitPerDay(entry)` (wielokrotna:
`sell × yield / regrow`, jednorazowa: `(sell × yield − seed) / days`), `validatePlants(list)` → lista błędów.
Od P4b-2c (rozdz. 9za): warunek odblokowania `{ friend: "<id>" }` (roślina od przyjaciela — `unlockMet` zawsze
`false`, jak premium) i pole `bonus` (`{ item, chance }` — dodatek przy zbiorze; `validatePlants` sprawdza `0 < chance
< 1` i `item`).

### 5.2. Przedmioty (`data/items.js`)

- Klucze w plecaku: `nasiona:<roślina>`, `sadzonka:<roślina>`, `plon:<roślina>[:2|:3]`, `nawoz:<id>`, `zraszacz:1–4`,
  `strach:1–4`, `piorko`, `trufla`. `itemInfo(key)` → `{ key, kind, id, quality, name, plant?, level? }` (nazwa:
  „Nasiona: Rzodkiewka”, „Sadzonka: Pilea”, „Marchew ★★”, „Kwiat: Storczyk”). `isCrop(key)` — tylko `plon:`.
- Narzędzia `TOOLS` (konewka, motyka, sierp, worek, huhu) z nazwami poziomów 0–4 (np. „Konewka”, „Miedziana konewka”, …,
  „Tęczowa konewka”; „Hu-hu!”, „Głośne hu-hu”, „Gromkie hu-hu”, „Wielkie hu-hu”, „Tęczowe hu-hu”), `TOOL_IDS`,
  `LEVEL_COLORS = ["#c9c3d3","#d9824b","#c9d3e0","#f4c542","rainbow"]`.
- `TOOL_AREA` (szer. × wys.): 1×1, 3×1, 3×3, 5×3, 5×5; `toolArea(level, x, y)` → lista `[x, y]`, środek pierwszy, dalej
  wierszami. `CAN_CAPACITY = [10, 20, 35, 50, Infinity]`, `HUHU_RANGE = [0, 2, 3, 4, Infinity]`, `SICKLE_DOUBLE = [0, 0,
0, 0.05, 0.1]`.
- **Narzędzia za Wypluffki** (decyzja właściciela 2026-11-29): `PREMIUM_TOOLS` — `konewka-czajniczek` (konewka, poziom
  obszaru 2, bez dna, 50 użyć), `konewka-humbak` (konewka, 4, bez dna, 50), `motyka-zlota` (motyka, 3, 50),
  `sierp-ksiezyc` (sierp, 3, 50); `PREMIUM_WARN = 5`. Identyfikatory = rzeczy `farma:<id>` w katalogu Wypluffków
  (`shared/meta/wypluffki.js` — opisy z liczbą użyć; sprzedaż w Butiku — etap W8).
- **Nasiona premium za Wypluffki** (prośba właściciela z 2026-11-30): `PREMIUM_SEEDS` — tylko `nasiona-kalafior`
  (Kalafior, 10 nasion; w Butiku 199 Wypluffków). Jeden zakup = 10 nasion `nasiona:kalafior` do plecaka (pełny — do
  skrzyni); zakup można powtarzać (`powtarzalny: true` w katalogu Wypluffków, obsługa w Butiku — etap W8). Kozi
  kalafior nie ma pozycji w Butiku — wyrasta z nasion Kalafiora (rozdz. 5.1, `SURPRISES`).
- `SPRINKLERS` 1–4: Zraszacz (plus, 250), Srebrny (kwadrat r1, 1200), Złoty (r2, 4000), Fontanna-humbak (r3, 12000);
  `sprinklerCells(level, x, y)` → 4 / 8 / 24 / 48 kafelków (bez własnego).
- `SCARECROWS` 1–4: Słomiany (r2, omija 50%, 80), Strach-sowa (r3, 100%, 350), z obracaną głową (r4, 1500), Wielki
  Puchacz-strażnik (r6, 5000).
- `FERTILIZERS`: kompost (`boost 1`, bez ceny — z kompostownika), ziemia (`retain 2`, 30), jakosc (+0.25 / +0.05, 40),
  zloty (+0.35 / +0.15, 90, od Rangi 2), wypluffkowy (jak złoty, bez ceny — za Wypluffki), teczowy (`boost 2`, z listów).
- `SPECIALS`: piorko (sprzedaż 5), trufla (250), miod (40 — od P5b-1, z kramu Bazylego). `DECOR` (Przytulne Gniazdko): `spanie:lozko|galaz|hamak|gniazdo|chmurka`
  (0 / 300 / 900 / 1500 / 3000), `tapeta:kwiatki|paski|gwiazdki`, `dywan:marchewki|okragly`, `lampa:dynia` — każdy
  z `slot`, `price`, `cozy` (punkty Przytulności); `DECOR_SLOTS = ["spanie","tapeta","dywan","lampa"]`.
- `qualityMultiplier(q)`.
- **Łupy z kopalni** (etap K1, rozdz. 9c): `MINE_ITEMS` — `ruda:miedz` „Ruda miedzi”, `ruda:srebro` „Ruda srebra”,
  `ruda:zloto` „Ruda złota”, `ruda:teczowa` „Tęczowa ruda” (nie na sprzedaż — Kuźnia), `krysztal:rozowy` „Różowy
  kryształ” (5), `krysztal:blekitny` „Błękitny kryształ” (7), `krysztal:kozi` „Kozi kryształ” (11),
  `krysztal:ksiezycowy` „Księżycowy kryształ” (18), `grzyb:kurka-lampka` „Kurka-lampka” (5), `grzyb:boczniak-swietlik`
  „Boczniak-świetlik” (7), `grzyb:podgrzybek` „Podgrzybek” (4) — ceny w Kwiaciarni (`place: "kwiaciarnia"`), `pylek:zloty`
  „Złoty pyłek” (nie na sprzedaż). `MINE_KINDS = ["ruda","krysztal","grzyb","pylek"]`, `isMineItem(key)`. `itemInfo`
  zwraca dla nich `{ …, name, mine: true }`, a dla `skamienialosc:<id>` — nazwę z `FOSSILS` (skamieniałości nie trafiają
  do plecaka — gablota).

### 5.3. Ulepszenia (`data/upgrades.js`)

Poziom w zapisie: `state.levels[id]` (0 — brak); zamówione — `state.pending` (gotowe rano). `cost(money, items,
anyCategory)` — `items`: klucze (plon dowolnej jakości, piórka, trufle), `anyCategory`: „N dowolnych plonów kategorii”
(warzywo, kwiat, egzotyczna) — **zamiast konkretnych roślin** (wniosek z symulatora: np. ziemniaki rosną tylko wiosną,
a wymóg „10 ziemniaków” blokowałby rozbudowę na cały rok).

| Ulepszenie     | Sklep     | Rodzaj    | Wymaga        | Poziomy (Dziupaki + plony)                                                                                                                                |
| -------------- | --------- | --------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `konewka`      | warsztat  | tool      | —             | 1: 400 + 10 dow. warzyw; 2: 2000 + 25 dow. warzyw; 3: 6000 + 10 dow. roślin szklarniowych; 4: 15000 + 25 dow. roślin szklarniowych                        |
| `motyka`       | warsztat  | tool      | —             | 1: 400 + 10 dow. warzyw; 2: 1800 + 20 dow. warzyw; 3: 5500 + 15 dow. kwiatów; 4: 14000 + 20 dow. roślin szklarniowych                                     |
| `sierp`        | warsztat  | tool      | —             | 1: 450 + 8 dow. kwiatów; 2: 1900 + 20 dow. warzyw; 3: 5800 + 10 dow. roślin szklarniowych; 4: 14500 + 25 dow. roślin szklarniowych                        |
| `worek`        | warsztat  | tool      | —             | 1: 400 + 8 dow. kwiatów; 2: 1700 + 15 dow. kwiatów; 3: 5000 + 30 dow. warzyw; 4: 13000 + 20 dow. roślin szklarniowych                                     |
| `huhu`         | warsztat  | tool      | —             | 1: 300 + 3 × piorko; 2: 1200 + 8 × piorko; 3: 3000 + 15 × piorko + 1 × trufla; 4: 8000 + 25 × piorko + 3 × trufla                                         |
| `plot`         | warsztat  | level     | —             | 1: 600; 2: 2500 + 15 dow. warzyw; 3: 8000 + 2 × trufla                                                                                                    |
| `skrzynka`     | warsztat  | flag      | —             | 1: 800                                                                                                                                                    |
| `kompostownik` | warsztat  | flag      | —             | 1: 600                                                                                                                                                    |
| `beczka`       | warsztat  | flag      | —             | 1: 300                                                                                                                                                    |
| `kroplowka`    | warsztat  | flag      | szklarnia ≥ 1 | 1: 3000                                                                                                                                                   |
| `pole`         | stolarnia | expansion | —             | 1: 800; 2: 2000 + 10 dow. warzyw; 3: 4500 + 20 dow. warzyw; 4: 9000 + 30 dow. warzyw; 5: 16000 + 40 dow. warzyw                                           |
| `ogrod`        | stolarnia | expansion | —             | 1: 1000 + 8 dow. kwiatów; 2: 3000 + 15 dow. kwiatów                                                                                                       |
| `szklarnia`    | stolarnia | expansion | —             | 1: 300 + 15 dow. warzyw; 2: 2500; 3: 6000 + 5 dow. roślin szklarniowych; 4: 12000 + 15 dow. roślin szklarniowych; 5: 25000 + 25 dow. roślin szklarniowych |
| `palmiarnia`   | stolarnia | flag      | szklarnia ≥ 3 | 1: 15000                                                                                                                                                  |
| `akwarium`     | stolarnia | flag      | szklarnia ≥ 2 | 1: 8000                                                                                                                                                   |
| `trzmiele`     | stolarnia | flag      | szklarnia ≥ 1 | 1: 5000                                                                                                                                                   |
| `dom`          | stolarnia | expansion | —             | 1: 1200; 2: 4000 + 10 dow. warzyw; 3: 9000 + 15 dow. kwiatów; 4: 18000 + 10 dow. roślin szklarniowych                                                     |
| `antena`       | stolarnia | flag      | dom ≥ 1       | 1: 2500                                                                                                                                                   |
| `podstawki`    | stolarnia | flag      | dom ≥ 1       | 1: 1200                                                                                                                                                   |
| `gablota`      | stolarnia | flag      | kopalnia      | 1: 1500 + 10 dow. warzyw (K6: `mine: true` — w ofercie dopiero przy otwartej kopalni)                                                                     |
| `plecak`       | gniazdko  | level     | —             | 1: 1000; 2: 3000; 3: 8000                                                                                                                                 |
| `pasek`        | gniazdko  | flag      | —             | 1: 1500                                                                                                                                                   |
| `skrzynia`     | gniazdko  | flag      | —             | 1: 2500                                                                                                                                                   |

- Rozmiary: `POLE_SIZES` 4×4, 6×4, 6×6, 8×6, 8×8, 10×8, 10×10, 12×10, 14×10, 16×10, 18×10 (dwa ostatnie od R1 —
  za zadaniem Bartka, rozdz. 9zl); `OGROD_SIZES` 2×4, 4×4, 4×6; `SZKLARNIA_SIZES` 0×0 (ruina), 4×2, 4×4, 6×4, 6×6,
  8×6, 8×8, 10×8, 10×10, 12×10 (dwa ostatnie od R2 — za zadaniem, rozdz. 9zm).
- `EXPANSION_QUESTS` (R1–R2) — zadania przed poziomami pola 9 i 10 (`"pole:9"`, `"pole:10"`) i szklarni 8 i 9
  (`"szklarnia:8"`, `"szklarnia:9"`), `questFor(id, level)`; opis w rozdz. 9zl i 9zm.
- `DOM_SLOTS` (narastająco): chatka `parapet-1..3`; duży pokój `parapet-4`, `polka-1..4` (+ telewizor); kuchnia
  `kuchnia-1..3`; strych `strych-1..6` (okno w dachu: `SUNNY_BONUS = 0.5` — szansa na dodatkowy dzień wzrostu na noc);
  oranżeria `donica-1..8`. `DOM_NAMES`. `PALM_SLOTS` `palma-1..6`, `POND_SLOTS` `staw-1..4`.
- `FENCE_VISITS = [[4,7],[8,12],[15,20],null]` (odstęp wizyt dzików w dniach; murek — nigdy), `FENCE_NAMES`.
- `maxLevel(id)`, `costOf(id, level)`, `UPGRADE_IDS`.

### 5.4. Miasteczko i listy

- `data/npcs.js`: `TOWN_NAME = "Sowiogród"`, `UNCLE = "Wujek Roman"` (właściciel farmy — humbak w podróży dookoła
  świata; decyzja 2026-12-01, wcześniej ciocia Uszatka Ula), `SHOPS` — `kozy` (Kozi Sklepik, Klementyna, ranga 0), `targ` (Targ
  w porcie, humbak Henio, 0), `warsztat` (Pójdźka Pola, 0), `stolarnia` (Puchacz Bartek, 0), `kwiaciarnia` (Płomykówka
  Flora, 2), `gniazdko` (Przytulne Gniazdko, Uszatka Ola, 1), `kuznia` (Kuźnia Kozy Bogny, Bogna, `koza`, `rank: 2`,
  **`mine: true`** — otwiera się razem z kopalnią, K6; rozdz. 9n), `tablica` (0); każdy z `species` (gatunek z
  `shared/world/species.js` — mieszkańcy bez nowych rysunków), `text`, `greetings`. `CUSTOMERS` — 11 klientów zamówień
  (kózki Sprężynka, Tarcza, Magnes, Turbo, Podwajaczka i mieszkańcy) z powodem („na urodziny”). `weatherQuip(weather)`.
- `data/letters.js`: `LETTERS` — `list-1` (dzień 1, „Kochana Sówko!”), `list-2` (2, rośliny rosną nocą), `list-3` (3,
  gołębie; prezent `strach:1`), `list-4` (5, miasteczko; 5 nasion marchwi), `list-5` (7, szklarnia), `list-6` (9, dziki),
  pocztówki `pocztowka-lato` (29; 3 nasiona Sowiego słonecznika), `pocztowka-jesien` (57; 3 Tęczowe nawozy),
  `pocztowka-zima` (85; 5 nasion jarmużu) — pierwszy dzień każdej pory roku (od 2026-12-02, gdy pora roku ma 28 dni;
  wcześniej 15, 29, 43); `list-bartek-pole` (R1: `day: 1`, `when: state.levels.pole >= 8` — list od Puchacza Bartka
  „Pole sięga płotu — ale znam sposób!”, rozdz. 9zl), `list-bartek-szklarnia` (R2: `when: state.levels.szklarnia >= 7`
  — „Szklarnia pełna? Mam pomysł!”, rozdz. 9zm); `letterById`. Pole `when(state)` (opcjonalne) — list przychodzi
  dopiero rano, gdy warunek jest spełniony.

### 5.5. Mapa farmy (`data/maps.js`)

`FARM`: 26 × 26 kafelków (1 jednostka świata = 1 kafelek; x w prawo, y w dół). Od 2026-12-02 (uwaga użytkownika:
„więcej rozwinąć wielkości pola…”) mapa jest szersza o 4 kolumny z prawej (było 18), a pole sięga pod płot; od
2026-12-13 (Analiza 12, R1) — o kolejne 4 (było 22) na pole 16 × 10 i 18 × 10. Od 2026-12-14 (etap 4, Z2) w prawym
dolnym rogu, obok szklarni, stoi Zagroda (rozdz. 9zy).

| Element        | Położenie                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| las            | rzędy 0–2 (`forestRows 3`)                                                                                                                                                                                                                                                                                                                                                                                    |
| płot           | rząd 3 (`fenceY`), brama do Lasu w kolumnie 9 (`gateX`) — zamknięta                                                                                                                                                                                                                                                                                                                                           |
| ogród          | `areas.ogrod = {x: 1, bottom: 13}` — rośnie w górę: 2×4 → rzędy 10–13, największy 4×6 → kolumny 1–4, rzędy 8–13                                                                                                                                                                                                                                                                                               |
| pole           | `areas.pole = {x: 6, bottom: 13}` — 4×4 → kolumny 6–9, rzędy 10–13; największe 18×10 → kolumny 6–23, rzędy 4–13 (do 2026-12-13: 14×10, kolumny 6–19; do 2026-12-02: 10×8, kolumny 6–15, rzędy 6–13)                                                                                                                                                                                                           |
| Zagroda        | `areas.zagroda = {x: 19, bottom: 19}` — zawsze 2 rzędy (18–19), 2 / 4 / 6 kolumn od 19 według poziomu (Z2, rozdz. 9zy); płotek dookoła, wiata nad tylnym płotkiem (rząd 17)                                                                                                                                                                                                                                   |
| ścieżka        | rzędy 14–15 (`pathRows`); droga do miasteczka — kolumny 8–9 od rzędu 16 (`roadColumns`, `roadFrom`)                                                                                                                                                                                                                                                                                                           |
| dom            | `x 1, y 16, 5 × 4`, drzwi (3, 19)                                                                                                                                                                                                                                                                                                                                                                             |
| szklarnia      | `x 11, y 16, 6 × 4`, drzwi (13, 19)                                                                                                                                                                                                                                                                                                                                                                           |
| obiekty        | studnia (7, 17), skrzynka na listy (6, 20), skrzynka sprzedaży (11, 21, po ulepszeniu), kompostownik (16, 21), beczka (25, 6; do 2026-12-13 — 21, 6; do 2026-12-02 — 16, 6), drogowskaz „Do Sowiogrodu” (10, 24), tabliczka „Powiększ” (5, 13; `kind: "expandSign"`, R1), tabliczka Zagrody (18, 17; `kind: "penSign"`, Z2), korytko (19, 20, 2 × 1, `kind: "trough"`, od poziomu 2 Zagrody — `level: 2`, Z2) |
| drzewa         | (0, 13), (17, 15), (0, 23), (16, 24), (4, 24), (13, 23), od 2026-12-02 także (20, 22), (21, 25), od 2026-12-13 (R1) także (23, 24); od 2026-12-14 (Z2) trzy drzewka spod Zagrody stoją niżej: (21, 17) → (19, 24), (24, 17) → (25, 24), (25, 21) → (24, 22) — kolejność w tablicy bez zmian                                                                                                                   |
| dziki          | drzemią od (1, 4) w prawo — mama i 2–3 warchlaki nad ogrodem (`boarsAt`; do 2026-12-02 od (12, 4) — tam sięga teraz pole)                                                                                                                                                                                                                                                                                     |
| dzikie nasiona | (25, 10), (0, 15), (15, 22), (2, 22) (`forageAt`; pierwsze miejsce do 2026-12-13 — (21, 10))                                                                                                                                                                                                                                                                                                                  |
| start Sówki    | (5, 15) — ścieżka między domem a polem (widać stąd pole, ogród i drzwi)                                                                                                                                                                                                                                                                                                                                       |

`buildingAt`, `objectAt(scene, x, y, levels)` (z `requires`), `isTree`. `objectShown(item, levels, owned)` — obiekt
z `requires` stoi od poziomu `item.level` (domyślnie 1; Z2 — korytko od poziomu 2 Zagrody), z `reward` — po wyjątkowej
nagrodzie za przyjaźń.

### 5.6. Wnętrza domu i szklarni (`data/scenes.js`, etap F4)

Wnętrza to sceny na tym samym silniku co farma (te same pola: `w`, `h`, `areas`, `objects`, `buildings: []`,
`trees: []`), więc Sówka chodzi, lata, ląduje tylko na wolnych kafelkach i okrąża przeszkody tymi samymi funkcjami
(`world/tilemap.js`). Widok „3/4”: u góry tylna ściana (oglądana z przodu), niżej podłoga, w ostatnim rzędzie przednia
ściana z drzwiami. Dodatkowe pola: `kind` (`dom` / `szklarnia`; farma ma `kind: "farma"`), `walls` (rzędy tylnej ściany),
`slots` (miejsca nazwane z zapisu: `{areaId, id, x, y, surface}`; `surface` — `parapet`, `polka`, `podloga`, `donica`,
`staw`), `rooms` (pokoje domu: `{kind, name, x}`), `pond` (staw szklarni `{x, y, w, h}`), `entry` (kafelek po wejściu),
`door` (drzwi budynku na farmie — po wyjściu Sówka staje przed nimi). Obiekty mają `w` × `h` kafelków (`objectAt`
w `data/maps.js` sprawdza prostokąt); `kind`: `sleep` (miejsce do spania, 2 × 2), `chest`, `tv` (2 × 1), `exit`,
`stove`, `table` (2 × 1), `armchair` (2 × 1).

- **Dom** — `houseScene(level)`: pokoje po `ROOM_W = 8` kafelków obok siebie (szerokość `8 × (poziom + 1)`), wysokość
  `HOUSE_H = 9` (`HOUSE_WALLS = 3` rzędy ściany, rzędy 3–7 podłoga, rząd 8 przednia ściana). Pokoje (`DOM_NAMES`):
  Chatka (x 0–7: okno z parapetem, `spanie` (0, 3) 2 × 2, `skrzynia` (7, 3), `wyjscie` (3, 8), `gablota` (5, 3) 2 × 1
  — `kind: "showcase"`, `requires: "gablota"`: stoi dopiero po ulepszeniu w Stolarni, K6), Duży pokój (x 8–15: półka,
  obrazek z sówką, `telewizor` (13, 3) 2 × 1, `fotel` (9, 5) 2 × 1), Kuchnia (x 16–23: okno z parapetem, półeczka ze
  słoikami, `kuchenka` (22, 3), `stol` (18, 5) 2 × 1, od KU3 `piekarnik` (23, 3) po zamówieniu w Warsztacie), Strych (x 24–31: skosy dachu, okno w dachu, półka), Oranżeria
  (x 32–39: szklana ściana, kamienna podłoga). `HOUSE_SLOT_TILES` — kafelki miejsc z `DOM_SLOTS`: `parapet-1…4` (2–5, 2),
  `polka-1…4` (9–12, 1), `kuchnia-1…3` (17–19, 2), `strych-1…6` (25–30, 2), `donica-1…8` (33, 34, 36, 37 × rzędy 4 i 6).
  `slotSurface(id)` → `polka` (półki i strych), `podloga` (donice), `parapet`. `entry` (3, 7), `door` (3, 19).
- **Szklarnia** — `greenhouseScene(levels)`: `GREENHOUSE_WALLS = 2`, stoły (siatka `szklarnia` z zapisu, rozmiar
  z `SZKLARNIA_SIZES`) od kolumny 1, górny rząd stołów = 2 (`areas.szklarnia = {x: 1, bottom: 2 + h − 1}`); część
  z prawej od kolumny `w_stołów + 2`: palmiarnia (`palma-1…6`, 3 × 2 w rzędach 3 i 5, `surface: donica`) i staw
  (`staw-1…4`, 2 × 2 w rzędach `h − 4`, `h − 3`, `surface: staw`; `pond` — kafelki wody, zajęte). Szerokość
  `max(8, stoły + 3)`, z palmiarnią albo stawem `stoły + 6`; wysokość `max(8, stoły + 4)`, ze stawem ≥ 10. Drzwi
  wyjściowe na środku przedniej ściany (`floor(w / 2) − 1`), `entry` nad nimi, `door` (13, 19). Po naprawie (gdy są
  stoły) na przedniej ścianie, dwa kafelki w prawo od drzwi, stoi tabliczka „Powiększ” (`kind: "expandSign"`,
  `only: "szklarnia"` — R2, rozdz. 9zm).
- `sceneFor(kind, state)` — scena z pamięci według poziomów (`dom`, `szklarnia`, `palmiarnia`, `akwarium`).

### 5.7. Ulica Sowiogrodu (`data/town.js`, etap F5)

`TOWN` — scena jak farma i wnętrza (`kind: "miasto"`), **50 × 9** kafelków (`TOWN_W = 50`, `TOWN_H = 9`; do etapu K6 —
36, do P5a — 41, do PR2 — 45), przewijana w bok (makieta C). Rzędy: 0–2 niebo i dachy (`walls: 3` — zajęte), 3–4 fasady (drzwi w rzędzie 4),
5–7 bruk (wolny), 8 skrzynki z kwiatami (zajęte — ostatni rząd). `buildings` — sklepy z pomocnika `shop(id, x, name,
doorX = x + 2)` → `{id, shop, name, x, y: 0, w: 4, h: 5, door: [doorX, 4]}`: Kozi Sklepik (x 1), Warsztat Pójdźki (9),
Stolarnia Puchacza (14), Kwiaciarnia Płomykówki (19), Przytulne Gniazdko (24), **Kuźnia Kozy Bogny (29, drzwi
w kolumnie 32 — po prawej stronie fasady)**, za nią **Pralnia pod Bąbelkiem** (od PR2: `LAUNDRY = { x: 33, w: 5 }`,
budynek `{ id: "pralnia", kind: "laundry", name: "Pralnia pod Bąbelkiem", x: 33, y: 0, w: 5, h: 5, door: [35, 4] }`
bez `shop` — rozdz. 9zzc), dalej **Plac wędrowców** (`PLAZA = { x: LAUNDRY.x + LAUNDRY.w, w: 5 }`, kolumny 38–42; do
PR2 — 33–37; gość dnia stoi w `VISITOR_SPOT = [PLAZA.x + PLAZA.w − 1, 5]` = [42, 5] — rozdz. 9zb). **`PORT_X =
PLAZA.x + PLAZA.w` = 43** (do P5a — 34, do PR2 — 38) — pierwsza kolumna nabrzeża (2 kolumny kamienia, dalej
woda); wszystko w porcie liczy się od niej. `objects`: `farmSign` „Na farmę” (0, 5), `board` tablica ogłoszeń (6, 3)
2 × 2, `kram` wóz wędrownego gościa (`PLAZA.x + 1` = 39, 3) 3 × 2 z `visitor: true` (obiektem jest tylko w dniach wizyty — P5a), `stall` stragan targu (`PORT_X`, 3) 2 × 2 na nabrzeżu, `whale` humbak Henio (`PORT_X + 5`, 5) 2 × 2 w wodzie.
`water` — prostokąty wody w porcie (zajęte; `spotAt` → `wall`): (`PORT_X + 2`, 3) 5 × 2, (`PORT_X + 2`, 7) 5 × 1,
(`PORT_X + 5`, 5) 2 × 2 — wokół `pier` — pomostu (`PORT_X + 2` … `PORT_X + 4` × 5–6, wolny). `entry` (1, 6) — Sówka po wejściu; `door` (10, 24) — drogowskaz na farmie (po
powrocie Sówka staje przed nim: (10, 25)). `shopBuilding(shopId)` — budynek sklepu, `laundryBuilding()` — budynek
pralni (PR2).

## 6. Symulacja (`sim/`, `state.js`, `creatures.js`)

### 6.1. Stan zapisu (`state.js`)

Pomocniki normalizacji wspólne dla `state.js` i modułów `sim/` (od audytu A1i — wcześniej każdy plik miał własną kopię)
są w `sim/normalize.js` (bez importów): `count(value)` — liczba całkowita ≥ 0 (`Math.max(0, Math.floor(Number(value) || 0))`),
`isObject(value)` — zwykły obiekt (nie `null`, nie tablica), `strings(value)` — lista napisów bez powtórzeń (nie-lista →
`[]`), `ints(value)` — lista liczb całkowitych bez powtórzeń. Używają ich: `state.js`, `sim/friends.js`, `sim/kitchen.js`,
`sim/kram.js`, `sim/laundry.js`, `sim/mine.js`, `sim/tree.js`, `sim/expansion.js`.

```js
{
  version: 1, day: 1, seed: "f-xxxxx",              // ziarno: "f-" + 5 znaków z "abcdefghijkmnpqrstuvwxyz23456789"
  money: 50,
  weather: { today, upcoming: [3 dni], history: [≤ 14 dni] },
  levels: { konewka, motyka, sierp, worek, huhu, plot, skrzynka, kompostownik, beczka, kroplowka, pole, ogrod,
            szklarnia, palmiarnia, akwarium, trzmiele, dom, antena, podstawki, gablota, plecak, pasek, skrzynia },
  pending: [{ id, level }],                          // zamówione ulepszenia (gotowe rano)
  areas: { pole: {w, h, tiles}, ogrod, szklarnia, palmiarnia: {slots}, staw: {slots}, dom: {slots} },
  can: 10,                                           // woda w konewce
  bag: {}, chest: {}, box: {},                       // plecak, skrzynia w domu, skrzynka sprzedaży
  decor: { spanie: "spanie:lozko", tapeta: null, dywan: null, lampa: null, owned: ["spanie:lozko"] },
  pests: { pigeons: [{areaId, index}], boars: null | {count}, boarIn: 9, shooed: {pigeons, boars} },
  market: { hit }, town: { hearts, orders: [], nextOrder: 1, unlocked: [], sold: {} },
  stats: { harvested, earned, spent, species: [], rainDays, soldTotal, ordersDone, sown, watered, cleared, sleeps },
  compost: { scraps, batches: [dzień gotowości], ready }, forage: [{ key, count }],
  prefs: { autoTool: true, outfit: true }, premium: { tools: { id: użycia }, off: [] },
  owl: { scene: "farma", x: null, y: null }, features: { combat: false, frost: false }, abilities: ["hoot"],
  adventure: null,                                   // kopalnia (K1): null do pierwszego użycia, potem { mine: {…} }
  fossils: [],                                       // gablota: skamieniałości z kopalni (każda raz)
  friends: {},                                       // przyjaźnie (P1): { id: { petals, talk, gift, gifts, known, got } }
  tutorial: { letters: [], seen: [] }, report: { day, events, seen }, savedAt: 0,
}
```

Kafelek (siatka i miejsce nazwane): `t` (trawa, kamien, pien, grzadka, stol, slot), `plant`, `age`, `harvests`, `wet`
(nocy wilgoci), `fert`, `boost`, `dry` (noce wzrostu bez wody — jakość), `sown` (dzień siewu), `obj` (urządzenie);
miejsce nazwane ma też `id` (np. `parapet-1`).

- `newSeed(random = Math.random)` — ziarno nowej farmy: „f-” + 5 znaków z `abcdefghijkmnpqrstuvwxyz23456789` (pogoda
  i ceny tej farmy).
- `defaultState(seed = newSeed())`: jak wyżej, `syncAreas`, Monstera (`age 4`) na `parapet-1`, `morning(state, {first: true})` →
  `report` (list nr 1, pogoda, zamówienia; bez listy odblokowanych roślin).
- `loadState(input)` (obiekt albo JSON): zły zapis albo brak `seed` → nowa farma; liczby `max(0, floor)`, poziomy
  w granicach `maxLevel`, `day ≥ 1`, pogoda z poprawnych identyfikatorów (brak prognozy → `forecast` z historii),
  kafelki znormalizowane (nieznany `t` → pierwszy dozwolony, nieznana roślina **zostaje**), przedmioty tylko > 0,
  `pending` tylko znanych ulepszeń, gołębie z poprawnym `areaId` i `index`, `decor` tylko posiadane meble, `unlocked`
  łączone z roślinami startowymi, nieznane pola z nowszej wersji zostają, `features.combat` zawsze `false`, `syncAreas`;
  `adventure` przez `normalizeAdventure` (`sim/mine.js` — nie-obiekt → `null`), `fossils` — tylko napisy, bez powtórek,
  `friends` przez `normalizeFriends` (`sim/friends.js`, rozdz. 9s), od P5b-1 `kram` przez `normalizeKram` (`sim/kram.js`,
  rozdz. 9zc).
- `summaryOf(state)` → `{ day, season, year, money, earned, harvested, sold, species, shooed, orders, rank,
homePlants }` (`sold` = `stats.soldTotal` — od F9; do `profil.records.farma`: karta w Dziupli, Rekordy), od K9 także
  pola kopalni (rozdz. 9r.1), od P1 — przyjaźni: `friends`, `leaves`, `petals`, `gifts` (rozdz. 9s.4), od P6 — `town`
  i `bells` (rozdz. 9zg.1), od KU5 — kuchni: `cooked`, `dishes` (rozdz. 9zw.4).
  `newerOf(local, remote)` → dalszy dzień, przy tym samym — późniejszy `savedAt`.

### 6.2. Plecak (`sim/bag.js`)

Stos do 99 sztuk = 1 miejsce. `slotsUsed`, `bagCapacity(state)` (`BAG_SIZES[levels.plecak]`), `chestCapacity`,
`fits`, `canAdd`, `addTo`, `takeFrom`, `countOf`, `countAnyQuality` (`plon:x` liczy też `:2` i `:3`), `takeAnyQuality`
(najpierw zwykłe), `bagFree`, `bagStatus` → `ok` / `prawie` (≤ 2 wolne) / `pelny`, `deliver(state, key, n)` → do plecaka,
a gdy się nie mieści — do skrzyni (ponad jej rozmiar; nic nie ginie).

Grupy plecaka (F6, rozdz. 12 — zamiast osobnego „Posortuj”): `BAG_GROUPS` — `nasiona` „Nasiona i sadzonki”, `plony`
„Plony”, `kwiaty` „Kwiaty”, `nawozy` „Nawozy”, `urzadzenia` „Urządzenia”, `kopalnia` „Z kopalni” (K1), `specjalne`
„Specjalne” (w tej kolejności).
`bagGroup(key)`: nasiona i sadzonki → `nasiona`; plon rośliny z kategorią `kwiat` albo domowej (`place: "dom"`) →
`kwiaty`, inny plon → `plony`; `nawoz:*` → `nawozy`; `zraszacz:*`, `strach:*` → `urzadzenia`; łupy z kopalni
(`itemInfo(key).mine`) → `kopalnia`; reszta (piórko, trufla,
nieznane) → `specjalne`. `groupItems(items)` → `[{ group, keys }]` tylko niepustych grup, klucze w grupie alfabetycznie
po nazwie (`localeCompare(…, "pl")`), pomija liczby ≤ 0.

### 6.3. Miejsca uprawy (`sim/areas.js`)

`emptyTile` (trawa na polu i w ogrodzie, `stol` w szklarni), `emptySlot`, `isPlantable` (grzadka / stol / slot, bez
rośliny i urządzenia), `resizeGrid(areaId, old, w, h, seed, level)` — nowa siatka z zachowaniem starych kafelków;
siatka `grow: "up"` przesuwa stare rzędy w dół siatki o przyrost wysokości (na mapie stoją w miejscu); nowe kafelki
z ziarnem `farma:<seed>:<area>:<level>:kamienie`: 10% kamień, 6% pieniek (tylko gdzie trzeba kopać).
`domSlotIds(level)`, `slotsFor(ids, old)`, `syncAreas(state)` (siatki według poziomów, dom, palmiarnia, staw),
`tilesOf`, `tileAt`, `coords`, `indexAt`, `slotIndex`.

### 6.4. Czynności (`sim/actions.js`)

Każda zmienia `state` i zwraca `{ ok: true, type, areaId, index, … }` albo `{ ok: false, reason }`.

| Funkcja                                                         | Zasada                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `canCapacity`, `waterLeft`, `refill`                            | pojemność konewki według poziomu; tęczowa — `Infinity` (w zapisie `can: 0`)                                                                                                                                                                                                                                                                                                                                                     |
| `hoe`                                                           | tylko pole i ogród: trawa → grzadka; kamień / pieniek → trawa (`stats.cleared`); na roślinie — `zajete`                                                                                                                                                                                                                                                                                                                         |
| `sowProblem`, `sow`                                             | miejsce przyjmuje roślinę (`accepts`), pora roku (gdzie obowiązuje), przekopana grządka, nasiono z plecaka; ustawia `plant, age 0, harvests 0, sown, dry 0`                                                                                                                                                                                                                                                                     |
| `wetNights`, `water`                                            | grzadka / stol / slot (dom — tylko z rośliną), staw zawsze mokry; `wet` = 1 (ziemia: 2; dom: 3, podstawki: 4); `juz-mokre` bez zużycia wody; `bottomless` (narzędzia za Wypluffki)                                                                                                                                                                                                                                              |
| `qualityChances`, `rollQuality`, `isReady`, `harvest`           | jakość: `perfect` (bez nocy suszy) + nawóz + trzmiele; los `farma:<seed>:<dzień>:zbior:<area>:<index>:<harvests>`; podwójny plon złotego / tęczowego sierpa; pełny plecak → `pelny`, nic się nie zmienia; wielokrotna: `age = days − regrow`, `harvests + 1`; jednorazowa: `clearPlant` (+ resztka do kompostownika)                                                                                                            |
| `uproot`                                                        | „Wykop”: nasiono / sadzonka do plecaka, grządka wolna (tylko na polecenie gracza)                                                                                                                                                                                                                                                                                                                                               |
| `isSleeping`                                                    | roślina poza swoją porą roku na polu / w ogrodzie                                                                                                                                                                                                                                                                                                                                                                               |
| `fertilize`                                                     | siatki; grządka bez nawozu; roślina jeszcze nie rosła; `boost` dla kompostu i Tęczowego                                                                                                                                                                                                                                                                                                                                         |
| `place`, `pickUp`, `moveDevice`                                 | zraszacz (pole, ogród, szklarnia), strach (pole, ogród); kafelek bez rośliny, bez urządzenia, nie kamień / pieniek — wspólne sprawdzenie `placeProblem` (powód albo null: `brak-miejsca`, `nie-tu`, `zajete`); `moveDevice(state, areaId, index, toAreaId, toIndex)` — przestawienie bez plecaka (`{ ok, type: "moveDevice", key, … }`; `brak-przedmiotu`, gdy na kafelku nie ma urządzenia; poprawka z 2026-12-13, rozdz. 9zk) |
| `pigeonAt`, `autoTool`                                          | gołąb → `huhu`; urządzenie → nic; roślina: gotowa → `sierp`, sucha → `konewka`; trawa / kamień / pieniek → `motyka`; pusta + wybrane nasiona w plecaku → `worek`; pusta sucha siatka → `konewka`                                                                                                                                                                                                                                |
| `areaTargets`, `useTool`                                        | obszar według poziomu (`toolArea`, przycięty do siatki; miejsca nazwane — tylko wskazane); porażki sąsiadów nie są błędem; przerywają `pelny`, `pusta-konewka`, `brak-nasion`; narzędzie za Wypluffki: poziom = max(własny, jego), 1 użycie na udane wywołanie, `premium: {id, left, warn, usedUp}`                                                                                                                             |
| `premiumFor`, `grantPremium`, `grantPremiumSeeds`, `setPremium` | wybór narzędzia za Wypluffki (najmocniejsze z użyciami, silniejsze od własnego, niewyłączone), dodanie użyć, nasiona premium (`grantPremiumSeeds(state, id)` → `{ok, id, key, count, where: plecak / skrzynia}` przez `deliver`), wyłączanie; `sow` losuje niespodziankę (`SURPRISES` — Kalafior → Kozi kalafior w 20% siewów), `uproot` oddaje nasiono rośliny `from`                                                          |
| `autoAct`                                                       | automatyczne (albo podane `tool`) narzędzie + `useTool`                                                                                                                                                                                                                                                                                                                                                                         |
| `deviceCoverage(state, kind, { skip })`                         | zasięg urządzeń do podglądu (F6): `{ areaId: Set(indeksów) }` — `zraszacz`: kafelki z `sprinklerCells` w siatce (jak noc), `strach`: kafelki w odległości ≤ `radius` (jak gołębie, `Math.hypot`); bez kafelków samych urządzeń tego rodzaju; puste miejsca pominięte; `skip` — `{ areaId, index }` przestawianego urządzenia (bez jego zasięgu)                                                                                 |
| `storeAllCrops`, `moveChest`, `discardFromChest`                | skrzynia (pojemność); „Odłóż wszystkie plony”; „Fruuu” — cały stos ze skrzyni (`{ok, key, count}`, brak stosu — `brak-przedmiotu`; rozdz. 9o)                                                                                                                                                                                                                                                                                   |
| `collectCompost`, `pickForage`                                  | odbiór kompostu i dzikich nasion                                                                                                                                                                                                                                                                                                                                                                                                |
| `readyCount`, `thirstyCount`                                    | do podpowiedzi i „Kończysz dzień?” (bez stawu, śpiących i szklarni z kroplówką)                                                                                                                                                                                                                                                                                                                                                 |

### 6.5. Szkodniki (`sim/pests.js`, `creatures.js`)

- `scarecrowsIn`, `protection(state, area, index)` — najlepsze `avoid` strachów w promieniu (odległość euklidesowa,
  w tym samym miejscu uprawy).
- `freshTiles` — rośliny bez zbioru zasiane wczoraj albo dziś (pole, ogród). `spawnPigeons(state, rng, {cozy})` — nie
  w Trybie Przytulnym, nie przed 3. dniem, nie w deszcz / burzę / śnieg; `min(świeże, int(0..3))` gołębi na losowych
  świeżych grządkach; chroniona grządka — gołąb odlatuje (`scared`). `pigeonsNight` — najwyżej 2 grządki: `clearPlant`
  (grządka przekopana), potem gołębie odlatują. `clearPlant(tile)` usuwa roślinę, wiek, zbiory, siew, suszę, nawóz.
- `boarsNight(state, rng)` — dziki z rana: 1–2 losowe rośliny `root` z `age > 0` cofnięte o `stageLength`, potem
  odchodzą. `boarInterval` — `FENCE_VISITS`. `boarsArrive` — odliczanie `boarIn` (mgła −2), przy zerze (nie w burzę)
  rodzinka `{count: 2–3}`; Tryb Przytulny — nigdy.
- `shoo(state, target, {level})` — „Hu-hu!”: gołąb wskazany + sąsiedzi w zasięgu (Czebyszew, ten sam obszar), tęczowe —
  wszystkie szkodniki; dziki — cała rodzinka; drop: piórko 30% na gołębia, trufla 25% (los
  `farma:<seed>:<dzień>:hu:<liczba przepędzeń>`), do plecaka przez `deliver`; liczniki `shooed`.
- `creatures.js`: `CREATURES` (pigeon, boar: `areas`, `bravery 1`, `harmsOwl false`, `maxDamage`, `drop`), `ABILITIES`
  (`hoot`), `canHurtOwl(kind, features)` — zawsze `false` (`FEATURES.combat: false`; walka jest tylko na wyprawach — `sim/combat.js`), `hootOf(level)`, `scares(kind, power)`.
  Furtka walki i mikstury HP w drugim etapie (decyzja 2026-11-29) — komentarz w pliku i Analiza 8, rozdz. 10.5.
  Przeciwnicy w walce to **ćmy** (decyzja 2026-11-30): nowe stworzenie w `CREATURES` (np. `moth`) z `harmsOwl: true`,
  działające tylko przy `features.combat`; gołębie i dziki zostają szkodnikami bez walki. W etapach z walką jednym
  z zadań (np. poziomem) będzie **obrona kozy przed pająkami** (decyzja 2026-12-01; Analiza 8, rozdz. 10.5) — pająki
  też jako nowe stworzenie w `CREATURES`, kózka jako postać do ochrony; dziś nic z tego nie działa (furtka zamknięta).
  W Sowim Butiku za Wypluffki — **„Packa na muchy”** (decyzja 2026-12-01): broń mocniejsza od zwykłych, tylko na kilka
  użyć (jak `PREMIUM_TOOLS`: po zużyciu zwykła broń, kolejny zakup dokłada użycia).

### 6.6. Pogoda (`sim/weather.js`)

`WEATHERS` (słońce, pochmurno, deszcz, burza, mgła, wiatr, upał, tęcza, śnieg — nazwa i opis; od P9 bez pola `icon` — ikonę pogody rysuje płótno), `CHANCES` według
pory roku (wiosna 40/20/25/10/5 — słońce/pochmurno/deszcz/wiatr/mgła; lato 40/10/15/10/15/10 — z burzą i upałem; jesień
25/25/25/15/10 — z mgłą; zima 40/25/25/10 — śnieg/słońce/pochmurno/mgła). `rollWeather(seed, day, history)`:

1. dni 1–3: `FIRST_DAYS` (słońce, słońce, deszcz — samouczek: deszcz podlewa pole);
2. dzień festynu (10. dzień pory) — słońce;
3. co najmniej 1 opad (deszcz, burza, śnieg) na 7 dni: po 6 suchych dniach — deszcz (zimą śnieg); jeśli jutro festyn —
   już po 5 suchych dniach;
4. dzień po deszczu (nie zimą) — tęcza z szansą 15%;
5. losowanie z wagami, przy 3 deszczowych dniach z rzędu bez deszczu i burzy.
   `forecast(seed, day, history, n)`, `initialWeather(seed)`, `nextWeather(seed, day, weather)` (dziś = pierwszy dzień
   prognozy, dolosowanie czwartego dnia z pełną historią — prognoza nigdy się nie zmienia). `isRainy`, `isPrecipitation`,
   `isFestival`.

### 6.7. Ekonomia (`sim/economy.js`)

- Ranga: `rankOf(hearts)`, `rank(state)`, `heartsToNext`. Odblokowania: `unlockMet`, `refreshUnlocks` (tylko dopisuje),
  `isUnlocked`.
- Ceny: `dailyFactor(seed, day, plant)` ∈ [0,9; 1,1]; `pickHit` (odblokowane plony tej pory / szklarni);
  `sellPrice(state, key, place)`: `sell × jakość × wahanie`, targ: × 1,5 hit dnia, × 1,2 tęcza; kwiaciarnia: tylko kwiaty
  i sadzonki × 1,2; skrzynka: bez hitu; nasion nikt nie kupuje; piórko / trufla tylko targ. `max(1, round(...))`.
  Łupy z kopalni (K1): stała cena `MINE_ITEMS[key].sell` tylko w miejscu `place` (Kwiaciarnia — kryształy i grzyby),
  gdzie indziej 0; rud i złotego pyłku nie kupuje nikt.
- Sprzedaż: `sell`, `sellAll` (targ — tylko `plon:*`; piórka i trufle zostają, kwiaciarnia — wszystko, co kupuje,
  poza łupami z kopalni — te tylko pojedynczo),
  `shipToBox` (wymaga skrzynki), `payBox` (noc); okno skrzynki (2026-12-06, rozdz. 9o): `boxCrops`, `shipAllToBox`,
  `takeFromBox`, `boxValue`. Liczniki `town.sold`, `stats.soldTotal`, `stats.earned` + odblokowania.
- Płacenie: `canPay(state, cost)` → `{ok, missing}`, `countCategory`, `pay` (kategorie: najpierw najniższa jakość).
- Ulepszenia: `upgradeAvailable` (sklep otwarty dla rangi, `requires`; `mine: true` — tylko przy `mineOpen`, K6; `letter` — PR3; `rank` — PR5), `nextUpgrade`, `orderUpgrade` (płatność od razu,
  `pending`; powody `w-drodze`, `zablokowane`, `juz-jest`, `za-malo-dziupakow`, `brak-plonow`), `applyPending` (noc).
- Kopalnia: `mineOpen(state)` (od K6 tutaj; `sim/mine.js` eksportuje ją dalej) — `adventure.mine.unlocked` albo
  `day ≥ MINE_OPEN.day` (29) albo ranga ≥ `MINE_OPEN.rank` (2).
- Sklepy: `shopOpen(state, shopId)` — sklep z `mine` (Kuźnia) → `mineOpen(state)`, inne → `rank(state) ≥ SHOPS[shop].rank`
  (nieznany sklep — zamknięty); `shopOffers(state, shop)` (Kuźnia — pusta lista; jej oferta jest w `sim/forge.js`) → oferty `{key, name, price, kind: item|upgrade|decor, …}` (Kozi Sklepik —
  nasiona odblokowanych roślin tej pory roku + szklarniowe — od R3 w grupach miejsc uprawy (`group`, rozdz. 9zn) —,
  nawozy z ceną i rangą (`group: "nawozy"`); Kwiaciarnia — sadzonki; Warsztat —
  zraszacze, strachy; Gniazdko — meble; każdy sklep — swoje ulepszenia z następnym poziomem i kosztem), `upgradeName`
  („Miedziana konewka”, „Pole 6 × 4 (24)”, „Naprawa szklarni (8 miejsc)”, „Duży pokój”), `buy` (przedmiot / mebel /
  ulepszenie), `setDecor`.
- Zamówienia: `makeOrder(state, rng)` — roślina możliwa do wyhodowania teraz, klient z `CUSTOMERS`, liczba `3 + ranga +
0–2`, nagroda `round(sell × liczba × 1,6 / 5) × 5` (≥ 10), serduszka 1 (≥ 6 sztuk — 2); `refillOrders` (rano do
  `ORDERS_ON_BOARD[ranga]`), `deliverOrder` (plony dowolnej jakości → Dziupaki, serduszka, `rankUp`). Od KU5 (etap 4)
  na tablicy bywa też zamówienie na danie (`orderableDishes`, `makeDishOrder`, powód `brak-dania` — rozdz. 9zw.1).
- `coziness(state)` — Przytulność domu: za każdą doniczkę domu z rośliną `1 + min(4, floor(age / days × 4))` (1–5)
  plus `DECOR[state.decor[slot]].cozy` dla **wszystkich** `DECOR_SLOTS` (poprawka z 2026-12-20 — wcześniej tylko
  `spanie`, `tapeta`, `dywan`, `lampa`; ozdoby spoza domu mają `cozy: 0`). `cozyLevel(state)` — liczba przekroczonych
  progów `COZY_THRESHOLDS` (0–4). `cozyProgress(state)` → `{ points, level, max: 4, from, next }` (`from` — próg
  obecnego poziomu, 0 przed pierwszym; `next` — próg następnego albo `null` na poziomie 4) — do licznika w Gniazdku.

### 6.8. Noc (`sim/day.js`)

`advanceDay(input, {cozy, features})` → `{ state, events }`, na kopii (`structuredClone`):

1. `growNight` — dla każdej rośliny: poza porą roku — śpi (`slept`; mróz tylko przy `features.frost` zimą dla
   nie-`zimuje`); niedojrzała i podlana (`wet > 0`, staw, kroplówka w szklarni) — `+1` dzień (+1 przy `boost`, +1 upał dla
   roślin lata na polu / w ogrodzie, +1 z szansą 50% na strychu), w granicy `days`; niedojrzała sucha — `dry + 1`;
   potem `wet − 1` (poza stawem).
2. `pigeonsNight`, `boarsNight`; 3. `payBox`; 4. `applyPending` + `syncAreas`; kompost (`COMPOST`: 5 resztek → partia
   gotowa po 3 dniach, 2 worki).
3. `day + 1`, `stats.sleeps + 1`, `nextWeather`, `morning(state, {cozy})`: zdarzenie pory roku (1. dzień pory),
   `morningWater` (deszcz / burza / śnieg — grzadki pola i ogrodu, zraszacze — swoje kafelki; `wet` 1, ziemia — 2),
   `rainDays`, hit dnia, odblokowania (bez pierwszego poranka), zamówienia, gołębie, dziki, dzikie nasiona przy wietrze
   (1–2 rodzaje kwiatów startowych tej pory, 1–3 sztuki), listy (prezenty przez `deliver`), „bez pułapki” (`isStuck`:
   < 10 Dziupaków, nic nie rośnie poza domem, brak nasion i plonów → 5 najtańszych startowych nasion pola tej pory).
4. `report = { day, events, seen: false }`.
   Zdarzenia: `growth {grew, ready, slept, frozen}`, `pigeonsAte`, `boarsDug`, `shipped`, `upgrade {id, level}`, `compost`,
   `season`, `weather {weather, watered}`, `unlocked {plants}`, `orders`, `pigeons {came, scared}`, `boars`, `forage`,
   `letter {id}`, `gift {key, count}`.

### 6.9. Gracz-symulator (`sim/bot.js`, `scripts/farma-symulacja.mjs`)

`playDay(state)` — na kopii: przepędza szkodniki, zbiera (przy pełnym plecaku sprzedaje), oddaje zamówienia, sprzedaje
nadmiar (`sellExtra` — zostawia plony na dwa najbliższe ulepszenia i zamówienia, gdy po sprzedaży reszty stać go na
ulepszenie; kwiaty i sadzonki tam, gdzie drożej), kupuje ulepszenia według `PRIORITY` (pomija te bez plonów, odkłada na
te bez Dziupaków, zostawia ≥ 60 Dziupaków), wykopuje śpiące rośliny, przekopuje, sieje (najpierw własne nasiona —
w szklarni tylko szklarniowe — potem potrzebne do ulepszeń / zamówień, potem najbardziej opłacalne, które zdążą przed
końcem pory roku), podlewa (dolewa wody), śpi. `simulate(state, days)` → `{ state, milestones: {szklarnia, konewka, tv,
plot, pole24, poleMax}, minMoney, stuckDays }`. Skrypt: `node scripts/farma-symulacja.mjs [dni] [farmy]` — mediana
kamieni milowych (2026-11-29, 6 farm, 120 dni): szklarnia 10., konewka 18., telewizor 16., płot 23., pole 6 × 4 23.,
pełne pole 108. dzień (cele z rozdz. 13.7: 6–9, 8–12, 10–15, 60–80). **Strojenie F8 (2026-12-01, 8 farm, 120 dni):**
szklarnia 11., konewka 18., telewizor 16., płot 23., pole 6 × 4 23., pełne pole 108. — bez zmian cen: symulator kupuje
ulepszenia po kolei według `PRIORITY` (gracz wybiera sam, więc zwykle wcześniej), nie bierze nagród za zadania od
Wujka Romana (ok. 120 Dziupaków, nawozy i nasiona w pierwszych dniach) ani za festyny (150–300 Dziupaków na porę roku),
a test pilnuje, że żaden kamień milowy nie wypada po 40. dniu i nikt nie zostaje bez wyjścia.

Od KU5 (etap 4, 2026-12-14): przy pełnym plecaku, gdy sprzedaż nie zwolniła miejsca, symulator odkłada wszystkie
nasiona z plecaka do skrzyni w domu (`storeSeeds` — wykopane rośliny poza porą roku oddają nasiona; bez tego plecak
zapychał się po ok. 170 dniach i symulator przestawał zbierać, a wynik pierwszych 120 dni się nie zmienia), a opcja
`kitchen` (`playDay(state, { kitchen })`, `simulate(state, days, { kitchen })`) włącza gotowanie — rozdz. 9zw.6.
`simulate` zwraca też `days` — dziennik dzień po dniu `{ day, earned, kitchen: { sales, orders, ingredients, recipes,
cooked } }`. Od Z4 opcja `pen` (`playDay(state, { pen })`, `simulate(state, days, { pen })`, zawsze z kuchnią) buduje
Zagrodę, sadzi i głaszcze roślinki-zwierzątka i gotuje dania z Zagrody; dziennik dostaje `level` i pola Zagrody —
rozdz. 9zza.5.

## 7. Świat i sterowanie (`world/`)

- `tilemap.js`: `areaTop(scene, state, area)` = `bottom − h + 1`; `areaTileWorld`, `spotAt` → `area` / `door` /
  `building` / `object` / `tree` / `forest` / `fence` / `gate` / `ground` / null; `pigeonTile`, `boarTiles` (mama
  - warchlaki w rzędzie od `boarsAt`), `pestAt`, `forageTile`.
- **Ulica** (F5): `spotAt` sprawdza też `scene.water` (prostokąty wody — `wall`).
- **Wnętrza** (F4): `spotAt` zwraca dla miejsca nazwanego `{kind: "area", areaId, index, slot}` (indeks z zapisu po
  `id`), dla ściany `{kind: "wall"}` (rzędy `< walls`, ostatni rząd, staw); `walkable` — grządki i stoły tak, miejsca
  nazwane nie (Sówka staje przed doniczką: `standTile` — pod nią albo najbliższy wolny); `areaTileWorld` znajduje też
  kafelek miejsca nazwanego; `boarTiles` i `forageTile` we wnętrzach — puste / null (szkodniki są tylko na farmie).
- **Lądowanie i omijanie przeszkód** (prośba właściciela z 2026-11-30: „zrób blokadę, żeby sowa nie mogła wchodzić na
  niektóre obiekty, np ścianę domu (czyli nie może skończyć ruchu/wylądować na ścianie)… Przy ruchu przez
  przeciąganie sowa powinna okrążyć jakoś przeszkodę”): `walkable(scene, state, x, y)` — Sówka staje i ląduje tylko na
  grządkach i trawie (ze ścieżkami); **nie** na budynkach (dom i szklarnia całe — także kafelek drzwi, przed nimi się
  staje), obiektach (studnia, poczta, skrzynka sprzedaży, kompostownik, beczka, drogowskaz), drzewach, w lesie, na płocie
  i bramie. `nearestLandable(scene, state, x, y, from)` — sam kafelek, gdy wolny; inaczej pierścienie BFS w 4 kierunkach
  (także przez przeszkody) i spośród równie bliskich wolnych — najbliższy Sówce (`from`, odległość euklidesowa), potem
  niższy (`y` większe — przed budynkiem), potem z lewej; null — brak wolnego kafelka. `standTile` — pod spotem, potem
  z prawej, z lewej, nad nim, a gdy wszystkie zajęte — `nearestLandable`. `lineClear(scene, state, a, b)` — lot po
  prostej między środkami kafelków: punkty co 0,1 kafelka, każdy sprawdzany w 4 rogach kwadratu ± 0,05 (lot nie ociera
  się o róg ściany), kafelek startowy pomijany. `findPath(scene, state, from, to)` — BFS w 8 kierunkach po wolnych
  kafelkach, po skosie tylko, gdy oba sąsiednie kafelki są wolne (bez ścinania rogów); start może być zajęty; wynik —
  kafelki od pierwszego kroku do `to`, `[]` (na miejscu) albo null (`to` zajęty / nieosiągalny). `dragRoute(scene,
state, from, to)` — `[]`, gdy `to` zajęty albo równy `from`; Sówka na zajętym kafelku (stary zapis) — najpierw
  `nearestLandable`; `[to]`, gdy `lineClear`; inaczej droga z `findPath` skrócona „po sznurku” (z każdego punktu do
  najdalszego punktu drogi widocznego po prostej) — kilka lotów zamiast kafelka po kafelku.
- `owl-controller.js`: `createOwlController({ x, y })` (kafelek startu); położenie w środku kafelka (`tile + 0,5`).
  `FLY_SPEED 9`, `DRAG_SPEED 14`, `WALK_SPEED 5` kafelków/s, przelot od `MIN_FLIGHT` 0,12 s do `MAX_FLIGHT` 0,7 s (krok ≥ 0,08 s); wygładzanie `easeInOutQuad` (krok — liniowo); wznoszenie
  `sin(π·p) × min(0,7; 0,15 + 0,12 × dystans)`. `flyTo(x, y, run)` (czyści kolejkę), `enqueue(x, y, run)` (bez
  powtórzeń), `tail()` (kafelek po wszystkich lotach: koniec kolejki, cel lotu albo obecny), `trail()` (ostatnie 64
  lądowania — testy), `walk(dx, dy, canEnter)` (kierunek zawsze), `ahead()`, `update(dt)`, `busy()`, `settle()`
  (wszystkie loty od razu, czynności po kolei), `warp`, `clear`, `queued()`, `state()` → `{x, y, tx, ty, facing, dir,
lift, mode: idle|fly|walk, queued}`.
- W `main.js`: **stuknięcie** (`tapTile`) — kafelek wolny albo ze szkodnikiem: lot prosto na niego; drzwi, obiekt,
  brama: `standTile`; ściana budynku, drzewo, las, płot: `nearestLandable` od strony Sówki (bez czynności); Sówka leci
  prosto (nad dachem też — to lot), ale ląduje tylko na wolnym kafelku. **Przeciąganie**: `dragBegin(tile)` — lot na
  kafelek pod palcem (zajęty — na najbliższy wolny, bez czynności); `dragOver(tile)` — trasa `dragRoute` od `owl.tail()`
  do kafelka pod palcem; punkty po drodze bez czynności, czynność (`dragStep`) tylko na kafelku pod palcem; palec nad
  ścianą — pusta trasa (Sówka czeka, aż palec zjedzie na wolny kafelek). Hak `dragTiles` używa tych samych funkcji.
  Kroki klawiaturą — te same kolizje (`walkable`).
- `gestures.js`: `GESTURE = {tolerance: 10 px, holdMs: 450, deadZone: 16 px}`; `createGestureCore(handlers, {width})` —
  jeden palec; stuknięcie (puszczenie przed ruchem i przytrzymaniem), przytrzymanie (`tick` po 450 ms), przeciąganie
  (`onDragStart` z punktem startu, `onDrag`, `onDragEnd`), martwe strefy 16 px przy lewej i prawej krawędzi;
  `bindGestures(element, handlers)` — zdarzenia wskaźnika, `setPointerCapture`, `tick` co 40 ms, blokada menu
  kontekstowego. (Nie używa `swipe` ze wspólnego silnika — szybkie przeciągnięcie po grządkach to też przeciąganie.)

## 8. Rysowanie (`render/`)

- Jednostki świata, `view.apply(context, camera)` (`shared/engine/view.js`); `minWorld` 7,5 × 9 kafelka (pion) albo
  7,5 × 7 (gdy pole świata jest szersze niż wyższe) — kafelek ≥ 40 px na 320 × 568 i na telefonie poziomo.
- `ground.js` — podłoże, płoty, grządki, budynki, obiekty, urządzenia i znaczki (grafiki F3) — opis w rozdziale 8a.
  Stół szklarni (`t: "stol"`): drewniana rama na dwóch nóżkach, w środku mniejsza skrzynka ziemi (sucha / mokra).
- `interior.js` (F4) — wnętrza (rozdz. 8b). `town.js` (F5) — ulica (rozdz. 8c).
- `magic.js` (etap R6) — warstwa roślin niezwykłych nad porą dnia i pogodą (rozdz. 9zq): `GLOW_WEATHER = ["deszcz",
"burza"]`, `glowStrength({evening, weather, indoor})` = `min(1, max(evening, 0,7 w deszcz / burzę, 0,6 we wnętrzu
szklarni))`, `sparkleSpots(x, y)` (3 iskierki: x + 0,18…0,82, y − 0,25…0,5, faza — `hash` kafelka),
  `createMagicLayer({createCanvas, random})` → `draw(ctx, items, {strength, time, reduced})` (zwraca, ile roślin
  dostało efekt), `puff(x, y, reduced)`, `update(dt)`, `drawFluffs(ctx)`, `active()`, `fluffCount()`.
- `crops.js` — `GROWTH = [0,15; 0,4; 0,62; 0,82; 1]`, etap rysunku Ogrodów dla etapu Farmy `[1, 1, 2, 3, 5]` (skala
  `u/82 × (0,55 + 0,45 × GROWTH)`), `CROP_BOX = {width 1,4; height 1,7; base 0,2}` (kafelka; linia ziemi 0,8 wysokości
  kafelka), `FAMILIES` (15 rodzin; od P4b-2c także `palemka` i `krysztalowyKwiat` — rozdz. 9za), `blinking(time, offset)` (co 4,2 s przez 0,15 s). `paintPot` — gliniana doniczka
  `#e57a5c` (szer. 0,46, wys. 0,32 kafelka) **dnem dokładnie na linii ziemi** (uwaga D1a), `paintPlant` (roślina
  domowa z rysunkiem F3 — od etapu R5 Aloes i Drzewko szczęścia — najpierw `paintPot`, potem `paintFarmPlant` od górnej
  krawędzi doniczki + 0,02 kafelka, w skali `POTTED = 0,72` kafelka; rośliny pola i ogrodu oraz rośliny wnętrz z rysunkiem
  F3 — `paintFarmPlant` z rozdz. 8a; pozostałe: etap 0 — kopczyk z ziarenkami; rośliny domowe w doniczce; kształt
  z Ogrodów albo rodzina — rodziny roślin pola zostają jako zapas dla nowych roślin bez rysunku F3), `isAnimated`,
  `createCropPainter({createCanvas, limit 400})` — obrazki z pamięci (klucz `roślina|etap|px|mrugnięcie`), `draw(ctx,
plant, stage, x, y, ppu, time)`, `canvasFor` (arkusze), `stats`.
- `creatures.js` (grafiki F7, zestaw `render/art/kit.js`; (x, y) — środek dolnej krawędzi, `size` — wysokość w kafelkach):
  - `PIGEON` (tułów `#a9b7d6`, brzuszek `#c3cde6`, skrzydło `#8fa0c6` z dwoma paskami `#5b6a8e`, ogon `#7d8fb3`, szyjka
    `#5fbf9a` / `#9b6ddb`, nóżki i policzek `#ff9fb2`, dziobek `#ff9d4d`), `drawPigeon(ctx, x, y, {size 0,55, time, flip,
scared 0–1, reducedMotion, coo true})`: cień, nóżki z paluszkami (`stalk` + kreska), ogon-wachlarz z ciemnym końcem,
    tułów z połyskiem, skrzydło (złożone pod kątem −0,2 rad; przestraszony — uniesione o −0,9 × `scared` i drugie
    rozłożone po drugiej stronie, podskok o 0,4 × `scared`), opalizująca szyjka (zielona elipsa, fioletowa niżej,
    połysk), główka z rumieńcem, oczkiem `eye` (mruga co 3,7 s przez 0,12 s; przestraszony — zamknięte) i dziobkiem
    z jasną woskówką `#f3f0f8`; kiwanie `sin(5t)`, dziobanie `max(0, sin(2,2t))⁸`. **„Gru!”** — dymek (biała elipsa
    z konturem, tekst Fredoka 700 0,2 kafelka) gdy faza `(0,22t + 0,37x + 0,11y) mod 1 < 0,14` (każdy gołąb w innym
    rytmie, ok. raz na 4,5 s), znika w miarę fazy; nie przy ograniczonym ruchu, nie przestraszony, nie przy
    `coo: false` (uciekający).
  - `BOAR` (mama `#8a5a3b`, warchlak `#c9935f`, szczecina `#5f3d26`, paski `#f3e3c8`, ryjek `#ff9fb2`, kły `#fffaf2`,
    kopytka `#4a3020`), `drawBoar(ctx, x, y, {size 0,75, piglet, sleeping, time, reducedMotion})` (warchlak — 0,6
    rozmiaru): cień, 4 nóżki z kopytkami (w truchcie przebierają parami — `sin(14t)`), kręcony ogonek, tułów (oddycha
    we śnie — ±1,5%), jaśniejszy brzuch i (warchlak) trzy kremowe paski przycięte do tułowia, (mama) grzywka szczeciny
    zygzakiem po grzbiecie, połysk, uszko z różowym środkiem, głowa, ryjek z dziurkami, (mama) dwa kły, rumieniec,
    oczko (we śnie zamknięte); nad śpiącą mamą dymek „Zzz” unoszący się co 2 s.
- `weather.js` (F7) — `createWeatherLayer({random, max 140})`: cząsteczki w `Float32Array` (położenie 0–1 w widoku,
  prędkość 0,6–1,2); `MOVING_WEATHER` — pogody ruchome (wszystkie poza tęczą): `animated(weather, reduced)` → gra rysuje
  12 klatek/s także w spokoju (przy ograniczonym ruchu — nigdy). `update(dt, weather)`: deszcz / burza — spadanie
  0,9 × prędkość, śnieg — 0,08 z falowaniem, wiatr — 14 listków w prawo (0,22 × prędkość) z falowaniem i powrotem
  z lewej. `draw(ctx, rect, weather, {time, density, reduced, evening})`:
  - deszcz / burza — przyciemnienie `rgba(59,47,74, 0,12 / 0,22)`, krople (60 / 110 × gęstość; kreski 0,35 kafelka),
    **rozbryzgi** (12 × gęstość kółek-elips rosnących od 0,05 do 0,21 kafelka i znikających, każde w swoim rytmie);
    burza — co 7 s błysk (biel 0,35 przez 0,12 s) i **błyskawica** (żółty zygzak `#fff3a8` z konturem) w innym miejscu
    przy każdym błysku;
  - śnieg — biel 0,16 i płatki (50 × gęstość; przy ograniczonym ruchu 12 nieruchomych);
  - mgła — gradient bieli (0,5 → 0,2 → 0,35) i 4 **sunące pasma** (elipsy 3,2 × 0,45 kafelka, biel 0,22);
  - upał — ciepły odcień `rgba(255,157,77,0.12)` i 7 **drgających smug** (falujące linie wznoszące się powoli);
  - pochmurno — lekki szary odcień i 3 **cienie chmur** (podwójne elipsy `rgba(59,47,74,0.08)`) sunące w prawo;
  - wiatr — 5 **smug** (białe łuki) i **listki** (`leaf` 0,2 × 0,08 kafelka, zielone, seledynowe, żółte, pomarańczowe,
    obracające się);
  - słońce — 3 **motyle** (`drawButterfly(ctx, x, y, r 0,16, kolor, mach)`: różowy, żółty, liliowy; po krzywych
    Lissajous w widoku, machanie skrzydłami `|sin(9t)|`);
  - tęcza — 6 łuków (krycie 0,35) i 5 białych iskierek na łuku;
  - **pora dnia**: pomarańczowy odcień do 0,16 i od 0,6 granatowy wieczór. Liczby cząsteczek × gęstość automatu
    płynności; przy ograniczonym ruchu — bez ruchu (czas 0).
- `world.js` — `createWorldRenderer`: `visibleRect`, `follow(scene, owl, dt, instant)` (kamera `stiffness 7`, w granicach
  mapy; mapa węższa od ekranu — na środku; ostatnie < 0,004 kafelka pokonuje od razu; → `true`, gdy kamera w tej klatce
  przesunęła się o > 0,001 kafelka — poprawka 2026-12-01 po zgłoszeniu „laguje przy przewijaniu”), `burst(kind, x, y)` (cząsteczki: woda, ziemia, iskierki, nasionka, piórka —
  `shared/engine/particles.js`), `update`, `animating`, **podłoże z pamięci** (rozdz. 16.3): trawa, ścieżki, las, płot, budynki, obiekty i drzewa rysują się raz do płótna całej mapy w gęstości ekranu (najwyżej 5,5 mln pikseli; większe — mniejszy obrazek, skalowany z wygładzaniem), klucz przebudowy: scena, gęstość, poziomy płotu, szklarni, domu i anteny, widoczne obiekty, chorągiewka poczty, a we
  wnętrzach także meble z Gniazdka (`decor`) i pogoda dziś / jutro (widok za oknem, telewizor), a na ulicy Ranga
  Miasteczka, liczba zamówień, hit dnia i pogoda (ulicę rysuje `drawTown`; pada na niej deszcz — warstwa pogody jak na
  farmie; tło poza mapą `#8fd27a`); wnętrze rysuje
  `drawInterior` zamiast terenu, budynków i drzew; w klatce miejsca nazwane (`scene.slots`) rysuje `drawSlot` (zamiast
  `drawAreaTile`) pod rośliną; szkodniki i dzikie nasiona tylko na farmie; tło poza mapą — `#6fae5c` na farmie, `#5a4030`
  we wnętrzu; we wnętrzu warstwa pogody dostaje „wnetrze” — pogodę bez efektów (zostaje tylko pora dnia — deszcz i słońce widać za
  oknem, motyle nie latają po pokoju) (`stats().terrainBuilds`); w klatce — jedno `drawImage` widocznego kawałka bez wygładzania, a transformacja świata ma przesunięcie zaokrąglone do pełnych pikseli płótna (kopiowanie 1:1); `draw({...})` (płótno nieprzezroczyste — `getContext("2d", {alpha: false})`, bez czyszczenia, bo klatka zawsze zamalowuje cały ekran): tło poza mapą `#6fae5c` (tylko gdy ekran wychodzi poza mapę) → teren → budynki, obiekty,
  drzewa → grządki (rzędami z góry; na kafelkach w zasięgu urządzenia z ręki — `coverage` — nakładka: zaokrąglony
  kwadrat 0,88 kafelka z promieniem 0,16, zraszacz `rgba(92, 200, 232, 0.38)`, strach `rgba(167, 123, 217, 0.32)`,
  pod urządzeniami i roślinami) z urządzeniami, roślinami i znaczkami → dzikie nasiona → gołębie, dziki i uciekające
  zwierzaki (podskok i odlot) → ramka celu (przerywana biel) → biała kropkowana ścieżka przeciągnięcia → cząsteczki →
  Sówka (`drawShadow` na ziemi, `drawOwl` wyżej o `lift`, wysokość `OWL_HEIGHT 1,05`, odbicie w lewo przy locie w lewo) →
  pogoda i pora dnia. `stats()` → klatki, kafelki, rośliny, `drawMs` i `parts` (średni czas w ms części klatki: teren, budynki, grządki, szkodniki, Sówka, pogoda — do pomiarów), statystyki pamięci roślin i cząsteczek.

## 8a. Grafiki F3 (`render/art/`, `render/ground.js`)

Etap F3 (Analiza 8, rozdz. 19): docelowe rysunki farmy w stylu makiety A — zaokrąglone pastelowe kształty z ciemnym
konturem `#3b2f4a` (jak naklejki) i białym połyskiem. Najpierw obrazek do akceptacji
(wtedy `Analizy/ANALIZA_8_farma_grafiki_F3.png`, od 2026-12-07 `Uzyte_Grafiki/farma_grafiki_F3.png` — robi go
`scripts/farma-grafiki.cjs` tymi samymi funkcjami, na żądanie; plik nie jest w repozytorium) — **zaakceptowany
przez właściciela 2026-11-30** („Akceptuję grafiki z Analizy/ANALIZA_8_farma_grafiki_F3.png”). Od tej chwili grafiki są
jedynymi rysunkami farmy: przełącznik `?grafiki=f3` i rysunki zastępcze podłoża z F2 usunięte (stary `render/ground.js`
zastąpił moduł grafik F3). Po akceptacji dopisane rośliny premium (Kalafior i niespodzianka Kozi kalafior — obrazek
odświeżony; obrazek nie trafia do instrukcji dla gracza). Wszystkie grafiki gier z numerami ID:
`Uzyte_Grafiki/Atlas_Grafik.html`.

**Podłączenie.** `render/world.js` importuje funkcje z `render/ground.js` (`drawAreaTile` dostaje piąty argument
`ppu` — grządki z pamięci); klucz przebudowy podłoża z pamięci ma też poziom anteny (`levels.antena`).
`render/crops.js`: `paintPlant` najpierw woła `paintFarmPlant` (mrugnięcie, gdy `look.owl` i `time === 0`), a dla roślin
bez rysunku F3 rysuje jak dotąd. Od etapu R6 `render/world.js` zbiera w `drawAreas` gotowe rośliny z `magic`
(`magicItems`), a po pogodzie rysuje warstwę `render/magic.js` (`timed("magia")`, `stats.magic`, `stats().fluffs`);
`burst("puch", x, y)` dodaje nasionka-sówki, `update` i `animating` uwzględniają tę warstwę. Od etapu R5 roślina domowa z rysunkiem F3 (`place === "dom"` i `hasArt(id)`) stoi
w doniczce: `paintPot` zwraca górną krawędź, rysunek F3 zaczyna się 0,02 kafelka niżej i jest zmniejszony do
`POTTED = 0,72` kafelka (żeby razem z doniczką zmieścił się w `CROP_BOX`).

**`kit.js` — zestaw do rysowania** (wszystko w jednostkach kafelka; kontekst jest wcześniej przesunięty i przeskalowany):
`INK = #3b2f4a`, `LINE = 0,034` (grubość konturu w kafelkach), `TAU`; `shade(hex, amount)` (odcień w stronę bieli dla
`amount > 0`, czerni dla `< 0`; wynik `rgb(r, g, b)`, zapamiętany; przyjmuje `#rgb` i `#rrggbb`), `rgba(hex, alpha)`,
`hash(x, y, salt)` (powtarzalna „losowość” kafelka 0…1 — mnożenia `Math.imul` i przesunięcia bitów; te same kępki
trawy przy każdym rysowaniu), `fillStroke(ctx, fill, lw)` (wypełnienie i kontur z zaokrąglonymi łączeniami; `lw = 0` —
bez konturu), `ell` (elipsa z konturem), `roundRectPath` / `roundRect` (zaokrąglony prostokąt przez `arcTo`), `poly`
(wielokąt), `star(x, y, r, ramiona, wnętrze, …)`, `leafPath` / `leaf` (liść od nasady w kierunku kąta — 0 w górę —
z dwóch krzywych kwadratowych; nerw środkowy jaśniejszy o 0,35, gdy liść dłuższy niż 0,12), `stalk` (łodyga: najpierw
ciemna linia szersza o 2 × kontur, potem kolor — wygląda jak naklejka; 2 punkty — odcinek, 3 — krzywa kwadratowa),
`stroke` (cienka linia bez konturu), `shine` (biała elipsa z przezroczystością 0,7), `shadow` (cień `rgba(59,47,74,0,18)`),
`eye(x, y, r, closed)` (biała gałka, źrenica, błysk; zamknięte — łuk), `beak` (pomarańczowy trójkącik `#f59e3b`).

**`plants.js` — rośliny pola i ogrodu.** `GREENS`: liść `#5cb85f`, ciemny `#3f9a4f`, jasny `#8fd27a`, niebieskawy
`#6fb89a`, szary `#8fb08a`, głęboki `#3d7b5b`, palik `#e3c48f`, ziemia `#9a6a45`. Kształty wspólne: `cloud(ctx, [[x, y,
r]…], fill)` — „chmurka” z kółek z jednym wspólnym konturem (najpierw obrys wszystkich kółek grubą linią 2 × kontur,
potem wypełnienie — sylwetka krzaka bez kresek w środku; eksportowana, używa jej też podłoże), `leafMarks` (jaśniejsze
łuki liści na krzaku), `frond` (pierzasty liść: łodyżka i 3 pary listków, kontur 0,65), `flower` (płatki-elipsy
i środek), `roundFruit` (owoc z gwiazdką szypułki i połyskiem), `berry`, `strawberry` (serce z pestkami `#ffe9a8`
i szypułką), `pod` (strąk z ziarnami), `stake` (palik), `tuber` (bulwa z oczkami), `tendril` (wąs-spiralka), `rosette`;
głowy kwiatów: `tulipHead` (kielich z trzema szpicami), `daffodilHead` (6-ramienna gwiazda + pomarańczowa trąbka
`#ff9d4d`), `poppyHead` (4 płatki, czarny środek), `cornflowerHead` (8 postrzępionych płatków, środek `#7b5fc4`),
`dahliaHead` (3 pierścienie płatków 12 / 9 / 6 i żółty środek), `roseHead` (kula ze spiralą), `helleboreHead` (5 płatków
i żółte pręciki), `lavenderSpike` (6 par pąków na łodyżce), `sunflowerHead` (2 warstwy płatków, środek z pestkami
w spirali 137,5° — albo **sowia buzia**: jaśniejsza maska, oczka, dzióbek, różowe policzki), `chickBud` (skorupka
z zygzakiem i pisklę `#ffd84d` z oczkami i dzióbkiem); kępki kwiatów `clumpHeads(h, n)` (środkowy najwyższy, boczne
na 0,74 i 0,66 wysokości) i `clumpStems` (łodyżki z cieńszym konturem 0,7). Owoce: `bellPepper`, `zucchini`, `cob`
(kolba z ziarnami i liśćmi okrywy), `melon` (arbuz w paski — zygzaki przycięte do elipsy), `pumpkin` (3 elipsy
i ogonek), `floret` (brokuł), `curlyLeaf` (jarmuż — liść z kółek wzdłuż nerwu), `garlicBulb`, `bouquet` (bukiecik
do obrazka plonu kwiatów — 1–3 kwiaty na łodyżkach i różowa wstążka `#ff9fb2`). Kształty roślin z etapu R3
(Analiza 12): `spinachLeaf` (ogonek o 32% długości w kolorze liścia rozjaśnionym o 0,08 i szeroka „łyżeczka” — liść
0,7 × 0,38 długości z nerwem), `chive` (szczypior: łodyga-rurka 0,042 przez 3 punkty, kontur 0,8), `onionBulb`
(kropla z czubkiem — dwie krzywe Béziera i dwie kwadratowe, 3 korzonki `#c9a47e`, 2 paski łusek o 0,22 ciemniejsze,
połysk), `rhubarbLeaf` (falowany liść: chmurka z 4 kółek wzdłuż kierunku ogonka — 0,36 / 2 × 0,3 / 0,3 rozmiaru —
i 3 jaśniejsze żyłki), `spear` (pęd szparaga: zielony `#7cc96a` zwężony ku górze, czubek w kolorze `tip` z konturem
0,6, 2 łuski `#4f9a5a`, pionowy połysk), `frost` (iskierki szronu — biała kropka 0,02 i krzyżyk 0,09), `blackRadish`
(czarna rzodkiew `#5a4a6e` w kształcie kropli z ogonkiem, 3 kreski `#8a7aa0`, połysk), `leek` (por: 4 płaskie liście
`#3f8b5b` / `#4f9e6a` z połowy wysokości i łodyga 0,56 wysokości — biała `#f4f8ea`, u góry jasnozielona `#b9dfa0`
z przejściem `#dcefcb`, kontur dorysowany na końcu), `brusselSprout` (zielona kulka `#8fd27a` z 2 łukami liści
`#5fae5a` i połyskiem), `crocusHead` (2 tylne płatki o 0,15 ciemniejsze, 3 pomarańczowe znamiona `#f08a24`, przedni
płatek z nerwem i połyskiem), `hyacinthSpike` (kłos: 6 rzędów po 3 gwiazdki o 6 ramionach, coraz mniejsze ku górze,
boczne o 0,12 ciemniejsze, jasny środek każdej; bez koloru — zielone pąki `#c9e6a0`), `snowdropHead` (dzwonek
zwieszony pod końcem łodyżki: 2 boczne płatki `#f4f1ea` i środkowy biały, zielony znaczek „v” `#6fbf5a`, zalążek
`#7cc96a` na górze). Kształty z etapu R4: `beanPod` (strąk fasolki — wygięty, szerokość 0,11 długości, jaśniejsza
kreska i zielona gwiazdka szypułki), `eggplant` (bakłażan `#6b3fa0`: kropla z ciemniejszym cieniem, zielona gwiazdka
czapeczki, ogonek, połysk), `netMelon` (owal w kolorze owocu z jaśniejszą kratką przyciętą do owalu, kontur
dorysowany na końcu), `blueberry` (borówka `#4a5fb5` z nalotem `#6f80c9`, koronką `#2f3f80` i połyskiem),
`bellFlower` (kwiatek borówki — biały dzwoneczek `#fff6f8` z różowym brzegiem `#ffc2d6`), `kohlrabi` (kalarepa
`#b9e68a` z 3 bliznami po liściach `#8fc46a`), `celeriac` (bulwa selera `#e8dcb8` — chmurka z 4 kółek, 4 korzonki,
kreski `#c9b68a`), `vineLeaf` (liść winorośli: 3 klapy-chmurka z 3 nerwami), `grapeBunch` (kiść: 4–3–2–1 kuleczek
na przemian w dwóch odcieniach, ogonek `#8a6a52`, połysk na każdej), `asterHead` (14 wąskich płatków w dwóch
odcieniach i żółty środek). Kształty z etapu R5: `passionFlower` (kwiat marakui „zegar”: 10 płatków `#f6f0ff`, fioletowy
wianek `#7b5fc4` z 16 promykami na przemian białymi i `#c9b8f0`, zielony środek `#9bd36a` z 3 fioletowymi znamionami),
`passionFruit` (fioletowa kula `#6b3f7a` z 5 kropkami `#9a6fae`, zieloną gwiazdką szypułki i połyskiem), `roundLeaf`
(okrągły liść kiwi z wcięciem u nasady i 3 nerwami), `kiwiFruit` (brązowy owal `#9a7048` z 8 kreskami-włoskami
`#c9a47e`), `mangoFruit` (owoc w kształcie nerki `#ffb347` z czerwonym rumieńcem `#ef6a5a` przyciętym do owocu,
ogonek `#6b4b3a`; `green` — niedojrzały `#9bd36a` bez rumieńca), `avocadoPath` / `avocado` (gruszka szersza u dołu,
`#3f6b3a`, ogonek i połysk), `aloeLeaf` (gruby spiczasty liść `#7fb88a` z 3 białymi kropkami i 3 parami ząbków
`#c9e6b8`), `tubeFlower` (rurkowaty kwiatek aloesu `#f08a24` z żółtym końcem `#f4c542`), `jadeLeaf` (gruby owalny
listek `#5cae6a` z czerwonawym brzegiem `rgba(201, 106, 90, 0,55)` i połyskiem). `vineLeaf` dostał opcjonalny kolor
(domyślnie `GREENS.leaf`). Kształty z etapu R6: `RAINBOW` (`#ff6b8a`, `#ffb347`, `#ffe066`, `#7fd67a`, `#6fb8f0`,
`#b48ce0`), `firefly` (żółty `#ffe58a` odwłok z białym środkiem i 2 przezroczyste skrzydełka), `glowBell` (dzwonek
zwieszony w dół, `#a9b8f0`, jasny otwór `#fff3b0` i świetlik), `starPod` (złota gwiazdka `#ffd84d` z jaśniejszym
środkiem `#fff3a8` i ogonkiem), `dandelionLeaf` (ząbkowany liść `#6fbf5a`), `owlSeed` (eksport — parasolka z 7
promyków puchu nad kremowym brzuszkiem `#fff6e3` z oczkami i dzióbkiem `#f59e3b`), `owlPuff` (puchowa kula: biel 0,92,
16 promyków `#d9cdee`, buźka sówki, 2 nasionka), `moonPumpkin` (`pumpkin` `#b8d4f0` + sierp z dwóch łuków `#fff3a8`

- gwiazdka), `cloudFruit` (chmurka z 3 kółek `#f4f8ff`, cień `#d6e6f7`, kropelki `#5cc8e8`), `lantern` (papierowa
  kula z 2 żeberkami o 0,2 ciemniejszymi, środek o 0,45 jaśniejszy, gwiazdka-czapeczka `#4f8a3c`), `hornPod`
  (zawinięty róg `#ecd29a` z 3 prążkami `#c29a5a`), `owlEyes` (2 kulki koloru, źrenice `INK` z błyskiem albo zamknięte
  łuki, `beak` pod spodem), `whaleGourd` (ogon, tułów z jasnym brzuszkiem i prążkami `#a9c8e0` przyciętymi do tułowia,
  płetwa, oczko, szypułka, fontanna z 3 kresek), `lilyPad`, `lilyFlower`, `whaleTail` (płetwa ogonowa `#4d9de0` z
  jasnymi plamkami `#dff5fb` i kropelką `#9fd8ff`).

`PLANT_ART[id] = { sprout, draw(ctx, etap 2–4, mrugnięcie), item(ctx, mrugnięcie) }` dla 72 roślin (31 + 2 premium + 11 z etapu R3 + 10 z etapu R4 + 6 roślin wnętrz z etapu R5 + 12 z etapu R6); środek linii ziemi
w (0, 0), roślina rośnie w stronę y < 0 i mieści się w `CROP_BOX` (szerokość ± 0,7, do 1,45 nad ziemią). Etap 2 — młoda
(mniejsza, zwykle bez kwiatów), 3 — prawie gotowa (pąki, kwiaty, zielone owoce), 4 — gotowa z plonem:

| Roślina                                | Wygląd                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| rzodkiewka                             | 4 liście rozetą; od 3 — czerwona bulwa `#e8465a` z białym korzonkiem                                                                                                                                                                                                                                                                                                                                                                                   |
| sałata                                 | 4 liście zewnętrzne i główka-chmurka `#8fdcaa` z łukami `#c7f0d2`                                                                                                                                                                                                                                                                                                                                                                                      |
| marchew                                | 4 pierzaste liście `#8fd27a`; od 3 — pomarańczowy „bark” marchewki `#ff9d4d`                                                                                                                                                                                                                                                                                                                                                                           |
| groszek                                | palik, wijąca się łodyżka, pary liści, wąs; 3 — białe kwiatki; 4 — trzy strąki                                                                                                                                                                                                                                                                                                                                                                         |
| ziemniak                               | krzak-chmurka; 3 — kwiatki; 4 — żółknący krzak `#a8c96a` i dwa ziemniaki `#d9b07e`                                                                                                                                                                                                                                                                                                                                                                     |
| truskawka                              | 4 łodyżki z liśćmi trójlistnymi; 3 — białe kwiaty; 4 — trzy truskawki                                                                                                                                                                                                                                                                                                                                                                                  |
| pomidor                                | palik i krzak z 6 kółek; 3 — zielony owoc i żółty kwiat; 4 — trzy czerwone pomidory                                                                                                                                                                                                                                                                                                                                                                    |
| ogórek                                 | drabinka z patyków, pnącze, 4 liście, wąs; od 3 — żółty kwiat; 4 — dwa ogórki z kropkami                                                                                                                                                                                                                                                                                                                                                               |
| papryka                                | niski krzak z 4 kółek; 3 — zielona papryka; 4 — trzy czerwone                                                                                                                                                                                                                                                                                                                                                                                          |
| cukinia                                | 5 dużych liści z jasnymi plamkami; od 3 — żółty kwiat-gwiazda; 4 — cukinia                                                                                                                                                                                                                                                                                                                                                                             |
| kukurydza                              | łodyga i łukowate liście (3 / 5); od 3 — wiecha; 4 — kolba z ziarnami                                                                                                                                                                                                                                                                                                                                                                                  |
| arbuz                                  | 4 liście przy ziemi i wąs; 3 — mały arbuz; 4 — duży arbuz w paski                                                                                                                                                                                                                                                                                                                                                                                      |
| słonecznik                             | łodyga, 2–3 liście; 3 — zielony pąk; 4 — kwiat (płatki `#f4c542`, środek `#7a4b2a`)                                                                                                                                                                                                                                                                                                                                                                    |
| dynia                                  | liście-chmurka i wąs; 3 — mała zielona dynia i kwiat; 4 — pomarańczowa dynia `#f08a24`                                                                                                                                                                                                                                                                                                                                                                 |
| kapusta                                | 4 liście `#6fb89a`; od 3 — główka `#b9eac2` z liniami liści                                                                                                                                                                                                                                                                                                                                                                                            |
| burak                                  | 4 liście na czerwonych ogonkach z czerwonym nerwem; od 3 — bulwa `#9b2d5a`                                                                                                                                                                                                                                                                                                                                                                             |
| brokuł                                 | 4 niebieskawe liście; od 3 — łodyga i różyczka (mała na 3)                                                                                                                                                                                                                                                                                                                                                                                             |
| żurawina                               | niski krzaczek `#4f8a3c` z drobnymi listkami; 3 — różowe kwiatki; 4 — 7 czerwonych jagód                                                                                                                                                                                                                                                                                                                                                               |
| jarmuż                                 | 5 kędzierzawych liści `#3d7b5b` z fioletowym nerwem; 4 — szron na brzegach                                                                                                                                                                                                                                                                                                                                                                             |
| czosnek                                | 4 szerokie źdźbła `#7fb37a` (na 4 — żółknące); od 3 — biała główka z fioletowymi paskami                                                                                                                                                                                                                                                                                                                                                               |
| Sowi słonecznik                        | jak słonecznik; 3 — brązowy pąk ze śpiącymi oczkami; 4 — kwiat z sowią buzią (mruga)                                                                                                                                                                                                                                                                                                                                                                   |
| tulipan                                | 2 niebieskawe liście, 1 / 3 łodyżki; 3 — zielone pąki; 4 — trzy tulipany                                                                                                                                                                                                                                                                                                                                                                               |
| żonkil                                 | 4 wąskie liście; od 3 — trzy łodyżki; 3 — pąki; 4 — trzy żonkile                                                                                                                                                                                                                                                                                                                                                                                       |
| mak                                    | szara rozeta; 3 — dwa zwisające pąki; 4 — trzy maki                                                                                                                                                                                                                                                                                                                                                                                                    |
| chaber                                 | 4 wąskie liście; 3 — pąki; 4 — trzy chabry `#5aa9ea`                                                                                                                                                                                                                                                                                                                                                                                                   |
| lawenda                                | szara kępka; 3 — jasne kłosy `#c9c0ec`; 4 — fioletowe `#9b8ae0`                                                                                                                                                                                                                                                                                                                                                                                        |
| dalia                                  | krzak-chmurka; 3 — dwa pąki; 4 — dwie dalie `#ff6f91` / `#ff8fa8`                                                                                                                                                                                                                                                                                                                                                                                      |
| wrzos                                  | niska kępka `#4f7a4c`; 3 — 10 jasnych dzwonków; 4 — 22 fioletowe `#b27be0`                                                                                                                                                                                                                                                                                                                                                                             |
| ciemiernik                             | 5 ciemnych liści `#2e6b4a`; 3 — pąk; 4 — dwa kwiaty (biały i różowy)                                                                                                                                                                                                                                                                                                                                                                                   |
| róża                                   | krzak-chmurka `#3f8b4f`; 3 — dwa pąki; 4 — trzy róże                                                                                                                                                                                                                                                                                                                                                                                                   |
| Pisklęce pąki                          | 3 łodyżki ze skorupkami; od 3 — pisklęta; 4 — z oczkami i dzióbkami (mrugają)                                                                                                                                                                                                                                                                                                                                                                          |
| Kalafior (premium)                     | 4 niebieskawe liście `#6fb89a`; od 3 — kremowa różyczka `#fff6e3` z guzkami `#eadcb8` (`cauliflower`: chmurka z 5 kółek, 10 guzków w spirali, połysk) między dwoma liśćmi (na 3 mniejsza); plon — różyczka na 4 liściach                                                                                                                                                                                                                               |
| Kozi kalafior (premium, niespodzianka) | do etapu 2 — dokładnie rysunek Kalafiora (`PLANT_ART.kalafior.draw`); od 3 — główka kózki (`goatHead`) wyrastająca z liści: beżowe rogi `#d9b27a`, uszka na boki (różowe w środku), podłużna kremowa głowa zwężająca się ku dołowi z małym ciemnym noskiem i uśmiechem „ω” (nie różowy owal — uwaga właściciela: „świński ryjek”), bródka, oczka i różowe policzki, a zamiast czupryny — różyczka kalafiora; 3 — mniejsza, śpi; 4 — mruga (`look.owl`) |
| szpinak                                | rozeta liści-łyżeczek `#3f8b5b` (2 — 4, od 3 — 6) i od 3 — 3 jaśniejsze `#4f9e6a` w środku; 4 — połysk; plon — 4 liście w wachlarzu z różową wstążką                                                                                                                                                                                                                                                                                                   |
| cebula                                 | 4 rurki szczypioru `#72bd68` (na 4 — żółknące `#a9c96a`); od 3 — złota cebulka `#e0a14a` (`onionBulb`, na 4 większa); plon — cebulka z dwoma rurkami                                                                                                                                                                                                                                                                                                   |
| rabarbar                               | różowe łodygi `#e88aa0` (na 4 — `#e0607e`) z falowanymi liśćmi `#4f9a5a` (`rhubarbLeaf`; 2 — trzy, od 3 — pięć); plon — 3 łodygi w wachlarzu z jasnym końcem `#f4b3c2` i wstążką                                                                                                                                                                                                                                                                       |
| szparagi                               | kopczyk ziemi; 2 — dwa krótkie pędy, od 3 — pięć (`spear`), czubki 3 — `#b9a0e8`, 4 — fioletowe `#9b6ddb`; plon — pęczek 4 pędów ze wstążką                                                                                                                                                                                                                                                                                                            |
| roszponka                              | 2 — jedna kępka 5 listków, od 3 — trzy kępki `#5cb85f` / `#6fc46a`; 4 — iskierki szronu (`frost`); plon — trzy kępki ze szronem                                                                                                                                                                                                                                                                                                                        |
| rzodkiew zimowa                        | rozeta 5 ciemnych liści; od 3 — czarna rzodkiew (`blackRadish`, na 4 większa); plon — rzodkiew z liśćmi i plasterek z białym środkiem `#fffaf2`                                                                                                                                                                                                                                                                                                        |
| por                                    | wachlarz liści i dwukolorowa łodyga (`leek`) — rośnie z etapem (0,55 / 0,85 / 1), na 4 grubsza; plon — por ukośnie z korzonkami                                                                                                                                                                                                                                                                                                                        |
| brukselka                              | łodyga `#9fd6a3` z rozetą 5 niebieskawych liści na czubku; 3 — 4 małe główki, 4 — 8 główek (`brusselSprout`) na zmianę po bokach; plon — trzy główki                                                                                                                                                                                                                                                                                                   |
| krokus                                 | 4 wąskie liście z jasnym nerwem; od 3 — trzy łodyżki `#d8ecc4`; 3 — jasne pąki `#d6c8f2`; 4 — trzy kielichy (`crocusHead`, środkowy `#a98ae6`, boczne `#c3a8f0`); plon — bukiecik z 3 krokusami                                                                                                                                                                                                                                                        |
| hiacynt                                | 4 szerokie liście; od 3 — łodyga i kłos (`hyacinthSpike`): 3 — zielone pąki, 4 — niebieskie gwiazdki `#6f8fe6`; plon — kłos z liśćmi i wstążką                                                                                                                                                                                                                                                                                                         |
| przebiśnieg                            | 4 wąskie liście `#6fb89a`; od 3 — trzy wygięte łodyżki; 3 — białe pąki; 4 — trzy zwieszone dzwonki (`snowdropHead`); plon — 3 dzwonki na łukach ze wstążką                                                                                                                                                                                                                                                                                             |
| fasolka szparagowa                     | palik i pnącze z trójlistkami (2 — dwa rzędy, od 3 — cztery), wąs; 3 — różowe kwiatki; 4 — 4 żółte strąki `#f4c542` (`beanPod`); plon — 3 strąki w wachlarzu                                                                                                                                                                                                                                                                                           |
| bakłażan                               | krzak-chmurka `#5f9a6a` z jaśniejszymi łukami; 3 — 2 fioletowe kwiaty; 4 — 2 bakłażany (`eggplant`); plon — duży i mały bakłażan                                                                                                                                                                                                                                                                                                                       |
| melon                                  | 4 ciemne liście przy ziemi i wąs; 3 — mały zielony melon `#bfe08a`; 4 — żółty melon w siateczkę `#f2d16b` (`netMelon`); plon — melon z liściem i ogonkiem                                                                                                                                                                                                                                                                                              |
| borówki                                | pieniek i krzaczek `#4f8a6c`; 3 — 5 dzwoneczków (`bellFlower`); 4 — 8 borówek (`blueberry`); plon — 6 borówek                                                                                                                                                                                                                                                                                                                                          |
| pasternak                              | 4 pierzaste liście; od 3 — kremowy wierzchołek korzenia `#f1e3c0`; plon — kremowy korzeń w paski z liśćmi                                                                                                                                                                                                                                                                                                                                              |
| kalarepa                               | kulka (`kohlrabi`, rośnie z etapem: 0,06 / 0,12 / 0,17) z 5 łodyżkami `#9fd6a3` i niebieskawymi liśćmi; plon — kulka z 3 liśćmi                                                                                                                                                                                                                                                                                                                        |
| seler                                  | 4 ciemne pierzaste liście `#3f8b5b`; od 3 — guzowata bulwa (`celeriac`); plon — bulwa z liśćmi i korzonkami                                                                                                                                                                                                                                                                                                                                            |
| winogrona                              | 2 paliki z poprzeczką, pień `#8a6a52`, od 3 — łuk pnącza nad poprzeczką; liście `vineLeaf` (2 / 5), wąs; 3 — zielone grona `#b9de8a`; 4 — 3 fioletowe grona `#8a4fb8` (`grapeBunch`); plon — kiść z liściem                                                                                                                                                                                                                                            |
| malwa                                  | rozeta 4 okrągłych liści; od 3 — wysoka łodyga (0,95 / 1,15) z 2 liśćmi; 3 — zielone pąki; 4 — 3 różowe kwiaty jeden nad drugim i 2 pąki u góry; plon — łodyga z 2 kwiatami i pąkami                                                                                                                                                                                                                                                                   |
| aster                                  | kępka-chmurka `#4f8a4c`; 3 — 5 jasnych pąków; 4 — 5 astrów (`asterHead`, środkowy jaśniejszy `#b39af0`); plon — bukiecik z 3 astrami                                                                                                                                                                                                                                                                                                                   |
| marakuja (szklarnia)                   | palik, wijąca się łodyga `#5f8a3c`, liście `vineLeaf` `#3f8b4f` (2 / 4), wąs; 3 — kwiat-zegar (`passionFlower`); 4 — 3 fioletowe owoce (`passionFruit`); plon — owoc i połówka z żółtym miąższem `#ffd84d` i 7 czarnymi pestkami                                                                                                                                                                                                                       |
| kiwi (szklarnia)                       | 2 paliki z poprzeczką (pergola), pień `#8a6a52`, okrągłe liście `roundLeaf` `#5cae5f` (2 / 5); 3 — 2 kremowe kwiaty `#fff6e3`; 4 — 3 włochate owoce (`kiwiFruit`); plon — owoc i połówka: zielony miąższ `#8fd27a`, jasny środek, wianuszek 10 czarnych pestek                                                                                                                                                                                         |
| mango (szklarnia)                      | pień `#8a6a52`, korona-chmurka `#2e8b57` z 4 długimi liśćmi `#3f9a4f` po bokach i u góry; 3 — 2 zielone owoce; 4 — 3 mango z rumieńcem (`mangoFruit`); plon — mango z liściem                                                                                                                                                                                                                                                                          |
| awokado (palmiarnia)                   | pień `#8a6a52` (grubość 0,09 × skala), ciemna korona `#2f6e4f` z 5 kółek i znaczkami `#4f9a6a`; 3 — 3 kwiatki `#f4f8d0`; 4 — 3 gruszki awokado (`avocado`, r 0,1) pod koroną; plon — owoc i połówka: miąższ `#d8eb9a`, pestka `#8a5a3b`                                                                                                                                                                                                                |
| aloes (dom, w doniczce)                | rozeta 4 (etap 2) albo 6 + 1 środkowy (od 3) liści `aloeLeaf`; 4 — łodyżka `#7fb88a` z 7 pomarańczowymi kwiatkami `tubeFlower`; plon (sadzonka) — mała rozeta 5 liści                                                                                                                                                                                                                                                                                  |
| grubosz (dom, w doniczce)              | gruby pień `#8a6a52` z 2 gałęziami; na końcach kępki po 3 listki `jadeLeaf` (3 kępki na etapie 2, 5 od 3); 4 — 3 różowe gwiazdki-kwiatki `#ffd0e0`; plon (sadzonka) — gałązka z 5 listkami                                                                                                                                                                                                                                                             |
| swietlikowyDzwonek                     | rozeta 4 liści `#5cae6a`; od 3 — 3 łukowate łodyżki; 3 — bladoniebieskie pąki; 4 — 5 dzwonków `glowBell` (`#a9b8f0`, ze świetlikiem w środku) i 2 świetliki `firefly` w powietrzu; plon — bukiecik 3 dzwonków ze świetlikiem                                                                                                                                                                                                                           |
| gwiezdnaFasola                         | palik, łodyga `#4f8a5a`, okrągłe liście `roundLeaf` `#4f9e8a` (2 / 4), wąs; 3 — 2 błękitne kwiatki `#9fc3f5`; 4 — 3 złote strąki-gwiazdki `starPod`; plon — gałązka z 3 gwiazdkami                                                                                                                                                                                                                                                                     |
| sowiPuchowiec                          | 4 ząbkowane liście `dandelionLeaf` `#6fbf5a`; 3 — 2 żółte koszyczki; 4 — 3 puchowe kule `owlPuff` (biały puch z promykami, buźka sówki, 2 nasionka-sówki `owlSeed`); plon — kula na łodyżce i lecące nasionko-sówka                                                                                                                                                                                                                                    |
| teczowaMarchew                         | 4 pierzaste liście jak marchew; od 3 — wierzchołek korzenia w 6 pasków tęczy (`RAINBOW`); plon — marchewka w tęczowe paski z liśćmi i białą gwiazdką                                                                                                                                                                                                                                                                                                   |
| ksiezycowaDynia                        | liście jak u dyni `#3f7f6a`; 3 — blada dynia i gwiazdka `#fff3a8`; 4 — `moonPumpkin` (dynia `#b8d4f0` z sierpem `#fff3a8` i białą gwiazdką); plon — ta sama dynia i gwiazdka                                                                                                                                                                                                                                                                           |
| szronowaRoza                           | krzaczek-chmurka `#4f8a86` z plamkami `#9fd0c8` i szronem `frost`; 3 — 2 lodowe pąki; 4 — 3 róże `#bfe3ff` / `#cfeaff` / `#e6f7ff` ze szronem; plon — bukiecik 3 lodowych róż ze szronem                                                                                                                                                                                                                                                               |
| chmurkowiec (szklarnia)                | pień `#8a6a52`, korona `#5cae6a`; 3 — 2 małe chmurki; 4 — 3 chmurki-owoce `cloudFruit` (`#f4f8ff`, z błękitnym cieniem i 2 kropelkami `#5cc8e8`); plon — duża chmurka z kropelkami                                                                                                                                                                                                                                                                     |
| lampionowiec (szklarnia)               | pień, korona `#4f8a3c`; 3 — 2 zielone lampiony; 4 — 3 pomarańczowe lampiony `lantern` (`#ff9d4d`, żeberka, jaśniejszy środek, zielona czapeczka); plon — lampion z liściem                                                                                                                                                                                                                                                                             |
| kozirozek                              | palik, łodyga, 2 / 3 liście, wąs; 3 — 2 małe strąki `hornPod`; 4 — 4 strąki jak kozie rogi (`#ecd29a`, prążki `#c29a5a`) i na czubku główka kózki `goatHead` (`hair: "tuft"`, mruga); plon — para rogów z główką kózki                                                                                                                                                                                                                                 |
| sowieOczka                             | ciemny krzaczek `#4f6f5a`; 3 — 2 pary zielonkawych oczek `owlEyes` (zamknięte — śpią); 4 — 3 pary żółtych oczek `#ffe066` z dzióbkiem (mrugają); plon — gałązka z parą oczek                                                                                                                                                                                                                                                                           |
| humbaczaTykwa                          | liście jak u dyni; 3 — mała zielona tykwa; 4 — `whaleGourd` (tułów `#6f8fb8`, jasny brzuszek w prążki, uniesiony ogon, płetwa, oczko, szypułka, fontanna `#5cc8e8`); plon — tykwa-humbak                                                                                                                                                                                                                                                               |
| liliaHumbaczka (staw)                  | 2 liście na wodzie `lilyPad` `#4fae7a`; 3 — różowy pąk `#ffb3cb`; 4 — lilia `lilyFlower` (8 płatków `#ffd0e0` / `#ffb3cb`, żółty środek) i ogon humbaka `whaleTail` `#4d9de0` z kropelką; plon — liść, lilia i ogon                                                                                                                                                                                                                                    |

Etap 0 (`paintSeedMound`): kopczyk ziemi `#9a6a45` (0,22 × 0,1) z dwoma nasionkami w kolorze rośliny (`look.color`).
Etap 1 (`paintSprout`): `"round"` — łodyżka i dwa okrągłe listki `#8fd27a`, `"blade"` — trzy źdźbła `#6fb89a`
(marchew, kukurydza, czosnek, tulipan, żonkil, chaber, lawenda, a z etapu R3: cebula, szparagi, por, krokus, hiacynt,
przebiśnieg; z etapu R4: pasternak; z etapu R5: aloes; z etapu R6: tęczowa marchew). `paintFarmPlant(ctx, roślina, etap, x, base, u,
mrugnięcie)` — przesuwa do (x, base), skaluje × `u` (od etapu 2 jeszcze × `GROW = 1,15`, żeby na kafelku telefonu
ok. 48 px roślina wypełniała grządkę) i rysuje; zwraca `false`, gdy roślina nie ma rysunku F3 (szklarnia, palmiarnia,
staw i dom zostają przy rysunkach Ogrodów — wnętrza to etap F4; wyjątek: 6 roślin wnętrz z etapu R5 i 3 z etapu R6). `paintProduce(ctx, id, x, y, size, mrugnięcie)` —
obrazek plonu w kwadracie `size` (np. rzodkiewka z liśćmi, marchewka, dwa strąki, bukiecik kwiatów); `hasArt(id)`.

**`render/ground.js` — podłoże, budynki, obiekty, urządzenia i znaczki.** Znaczki stanu: `drop(ctx, x, y, r, kolor)`
(kropelka z dwóch krzywych, kontur 0,25 r — mokra grządka), `sparkle(ctx, x, y, r, kolor)` (8-ramienna gwiazdka:
wierzchołki na przemian r i 0,35 r — gotowa roślina, dzikie nasiona), `drawPlantBadges(ctx, state, area, tile, x, y,
time, ready)` (gotowa — iskierka podskakująca o 0,1 i pulsująca 0,09 ± 0,03; śpiąca poza porą roku — biała litera
„z”, Fredoka 700, 0,3 kafelka). `COLORS`: trawa `#a6dc86` / `#b8e69a` / kępki `#86c76a`, ścieżka `#ecd9ad` z brzegiem
`#d9be86` i kamyczkami `#cdb07a` / `#f7ebcf`, las `#2f7d55` / tło `#256847`, drzewa `#4fae6a` / `#3a9459`, pień
`#8a5a3b`, ziemia `#c98d5a` / bruzdy `#ad7347` / brzeg `#dba274`, mokra `#87573a` / `#6b4229` / `#a06d4a`, kamień
`#c9c3d3` / `#a29bb0`, drewno `#d9a86c` / `#b07a47`, ściany `#f6dca8` z deskami `#e3c084`, dach `#e2725b` / `#c45a45`,
szkło `#d6f1f7`, woda `#5cc8e8`, złoto `#f4c542`.

- `drawTerrain` — trawa (tło), na każdym kafelku poza lasem ozdoby z `hash`: 30% — jasna plamka (biel 0,09), 45% —
  kępka z 3 źdźbeł, 10% — kwiatek łąkowy (biały, różowy albo żółty), 5% — dwa kwiatki, 30% — druga mała kępka;
  ścieżka (rzędy `pathRows` łączą się w jeden pas) i droga do miasteczka — `pathBand`: zaokrąglony pas, 3 kamyczki na
  kafelek, trawa nachodząca na brzegi; las (`drawForest`): ciemne tło i drzewa — 35% świerków (`pineTree`, 3 trójkąty),
  reszta okrągłe (`roundTree`: pień, korona-chmurka z 5 kółek, jaśniejszy łuk), grzybki pod lasem (18% kolumn); płot.
- `drawFence(ctx, scene, state, x0, x1)` (eksportowana) — poziom `levels.plot`: 0 — **stary płotek** (szary, jedna
  żerdź, co trzecia sztacheta krótsza i przekrzywiona), 1 — **płot z patyków** (nierówne patyki, dwie żerdzie, sznurek),
  2 — **wiklina** (złote sztachety ze szpicem, przeplatane pasy, dzwonki co 2 kafelki), 3 — **kamienny murek** (3 kamienie
  na kafelek, listki i kwiatki); **brama do Lasu** (`drawGate`) — dwa słupki, deski ze skośną listwą i złota kłódka
  (zamknięta — furtka na walkę z ćmami w drugim etapie).
- `drawAreaTile(ctx, x, y, tile, ppu)` — **z `ppu` z pamięci**: każdy rodzaj kafelka (klucz: rodzaj, mokra, nawóz,
  piksele) rysuje się raz do płótna o boku `ceil(px × 1,12)` z marginesem `TILE_PAD = 0,06` (kontur, cień), w klatce
  jedno `drawImage` (najwyżej 64 obrazki — potem pamięć się czyści); bez `ppu` (obrazek do akceptacji, testy) — wprost.
  Rysunki (`paintAreaTile`): **kamień** (dwa głazy z cieniem, połysk, rysa, mech), **pieniek** (kora z bruzdami, słoje,
  listek), **trawa** w miejscu uprawy (jaśniejszy zaokrąglony kwadrat z przerywaną białą ramką — widać, że tu można
  kopać), **grządka** (zaokrąglona z konturem, jaśniejszy górny brzeg, trzy wygięte bruzdy; mokra — ciemniejsza
  z odblaskiem i kropelką; nawóz — 4 kropki: kompost `#6b8f3a`, „trzyma wodę” `#5cc8e8`, jakości `#fff6e3`, złoty
  i wypluffkowy `#f4c542`).
- `drawDevice(ctx, x, y, "zraszacz:N" | "strach:N", time)` — zraszacz 1 (szary na rurce), 2 (miedziany `#d9824b`
  z krzyżykiem dysz), 3 (złoty, ramiona obracają się z czasem), 4 (**Fontanna-humbak**: niebieski grzbiet, płetwa, oko,
  fontanna z nozdrza); kropelki wody `sprinklerWater` (6 kropli po łukach, zanikają); strach-sowa na palu z poprzeczką
  i skrzydłami: 1 — **słomiany** (guziki zamiast oczu, słomkowy kapelusz z czerwoną wstążką), 2 — **drewniana sowa**
  z uszkami, 3 — **mrugająca** (głowa kołysze się, mruga co 4 s), 4 — **Puchacz** (× 1,22, duże uszy, pomarańczowe
  tęczówki).
- `drawBuilding` — **dom** (`drawHouse`): komin z trzema obłoczkami dymu, ściany z desek, kamienny cokół, dach
  z dachówkami-łuskami (`shingles` — rzędy półokręgów przycięte do dachu), okapy, okrągłe okienko w szczycie z sówką,
  dwa okna z okiennicami `#7cc96a` i skrzynkami kwiatów (`window4`), drzwi z łukiem, okienkiem i klamką, kamień przed
  drzwiami, latarenka; z rozbudową: antena (ulepszenie „Antena”), 2 — doniczki z ziołami przy drzwiach (kuchnia),
  3 — okno dachowe (strych), 4 — przeszklony wykusz z roślinami (oranżeria). **Szklarnia** (`drawGreenhouse`): ceglany
  murek, szklane ściany i łukowy dach (krzywa Béziera), szprosy co kafelek, odblaski; **ruina** (poziom 0): zakurzone
  szkło `#cfdcd6`, szare szprosy, trzy zbite szyby, bluszcz, przekrzywione drzwi i tabliczka „Do naprawy”;
  **naprawiona**: czyste szkło, rośliny z kwiatkami w środku; od poziomu 3 — wiatrowskaz ze złotą sówką.
- `drawObject` — **studnia** (daszek z dachówkami na dwóch słupkach, wałek, linka i wiaderko, kamienna cembrowina
  z wodą), **skrzynka na listy** (niebieska z serduszkiem; chorągiewka w górę i czerwona — nowy list, w dół i szara —
  pusto), **skrzynka sprzedaży** (drewniana z uchylonym wiekiem i krążkiem Dziupaka), **kompostownik** (deski
  i resztki z marchewką), **beczka** (obręcze, woda), **drogowskaz** (strzałka z domkiem i sówką). `drawTree` —
  okrągłe drzewo (40% z jabłuszkami, 20% z kwiatkami — z `hash`).

**Obrazek grafik.** `node scripts/farma-grafiki.cjs [zrzut.png …]` — Chromium z Playwrighta otwiera pustą stronę
pod adresem `http://farma.grafiki/`, pliki gry podaje `page.route` prosto z dysku (bez serwera i bez bazy), a strona
rysuje arkusz 2400 px szerokości tymi samymi modułami: A — zrzuty z telefonu (opcjonalne argumenty) i cała mapa 18 × 26
na start i po rozbudowie (pole 10 × 8, murek, oranżeria, urządzenia; 36 px na kafelek), B — 33 rośliny w trzech
kolumnach (etapy 0–4 na grządkach 66 px i plon w kółku; rośliny premium z fioletowym dopiskiem „premium”), C — podłoże i grządki, 4 płoty, D — dom (na start i po
rozbudowie) i szklarnia (ruina, naprawiona, z wiatrowskazem), E — obiekty i urządzenia. Czcionka Fredoka
z `assets/fonts/`. Plik w repozytorium jest zmniejszony do 256 kolorów (Pillow, `quantize` bez ditheringu) — ok. 0,5 MB.

## 8b. Wnętrza (`render/interior.js`, etap F4)

Styl grafik F3 (kontur `#3b2f4a`, `render/art/kit.js`). `SILL_TOP = GROUND_LINE = 0,8` (z `render/crops.js`): deski
parapetów, półek i podstawek mają górną krawędź na 0,8 kafelka miejsca — tam, gdzie obrazek rośliny ma linię ziemi, więc
doniczka stoi dnem na desce (uwaga D1a). Kolory: tapety `WALLPAPERS` (brak `#f6e7c8` z boazerią co 0,5, „w kwiatki”
`#fbe3ea` z różowymi kwiatkami, „w paski” `#e4f0da`, „w gwiazdki” `#e2e6f7` ze złotymi gwiazdkami), drewno `#d9a86c` /
`#b07a47`, niebo za oknem `SKY` według pogody (słońce `#bfe8fb`, upał `#ffe3a3`, deszcz `#a9b8c8`, burza `#8f9bb0`,
śnieg `#e8eef5`…).

- `outsideView` — widok za szybą: niebo, słońce (upał — pomarańczowe), tęcza (4 łuki), chmura (pochmurno, deszcz,
  burza, śnieg, wiatr), wzgórza, krople (deszcz, burza — 14 kresek), płatki (śnieg — 16), biała mgła.
- `weatherIcon(ctx, pogoda, x, y, r)` — ikona na ekranie telewizora (słońce z promieniami, chmura, krople, piorun,
  płatki, pasy mgły, wiatr, tęcza).
- `wallpaper`, `woodFloor` (deski 0,5 z przesuniętymi łączeniami), `tileFloor` (szachownica 0,5 — kuchnia), `stoneFloor`
  (płyty 1 × 1 z przesunięciem — oranżeria, szklarnia), `windowFrame` (rama, widok, szprosy, odblask, zasłonki
  `#ff9fb2`), `board` (deska z jaśniejszym brzegiem i dwoma wspornikami), `pillar` (słupek między pokojami).
- Meble: `sleepSpot` według `decor.spanie` — łóżko (rama, materac, poduszka, kołdra w kratkę), gałąź (na dwóch
  rozwidlonych podpórkach, z liśćmi), hamak (dwa słupki, żółta tkanina), gniazdo z mchu, poduszka-chmurka (śpiące
  oczka); `chest` (wieko, okucia, złoty zamek), `tv` (szafka, antenka, ekran z humbakiem i ikoną pogody na jutro),
  `armchair` (zielona kanapa z różową poduszką), `stove` (kuchenka z garnkiem i parą), `kitchenTable` (okrągły stół
  z obrusem i wazonikiem, dwa stołki), `fossilShowcase` (gablota na skamieniałości — rozdz. 9n.4; obiekt z `requires`
  rysuje się tylko przy `state.levels[requires]`), `exitDoor` (wycieraczka, uchylone drzwi z trawą za nimi, strzałka w dół),
  `pumpkinLamp` (lampa-dynia ze światłem), `rug` (okrągły różowy albo „w marchewki”), `owlPicture` (obrazek z sówką), `unclePortrait(ctx, x, y)` (portret Wujka Romana — decyzja 2026-12-01: ramka
  1,25 × 1,05 kafelka, tło `#cdeefa` z morzem `#7cc8e8`, humbak `#5b7fc9` z jasnym prążkowanym brzuchem, oko, uśmiech,
  rumieniec, wąsy, słomkowy kapelusz `#e8c86a` z czerwoną wstążką, mała fontanna).
- `drawInterior(ctx, scene, state)` — dom: dla każdego pokoju tylna ściana (tapeta; kuchnia — kafelki; oranżeria —
  szyby z widokiem), podłoga, listwa, wyposażenie ściany (Chatka: okno x 1,6–6,4, parapet 1,4–6,6 i portret Wujka Romana x 6,62, y 0,45; Duży pokój: półka
  0,7–5,3 od lewej krawędzi pokoju i obrazek; Kuchnia: okno i parapet, półeczka ze słoikami; Strych: skosy, okno
  w dachu, półka), słupki między pokojami, belka sufitu, przednia ściana z boazerią, dywan i lampa z Gniazdka, meble.
  Szklarnia: szklana ściana z widokiem i szprosami co kafelek, pnącza, płyty podłogi, żwir pod stołami, terakota
  w palmiarni, staw (kamienny brzeg, woda, odblaski), boczne ramy, szklana przednia ściana, drzwi.
- `drawSlot(ctx, slot, tile)` (w klatce): `podloga` — podstawka pod donicę, `donica` — drewniana donica palmiarni z ziemią,
  `staw` — liść na wodzie; pusta doniczka (parapet, półka, podstawka) — `paintPot` z ziemią; kropelka przy podlanej
  roślinie (dom: wilgoć na 3 noce).

## 8c. Ulica Sowiogrodu (`render/town.js`, etap F5)

Styl grafik F3. Wszystko rysuje się raz do płótna z pamięci (`drawTown(ctx, scene, state)`):

- **Niebo i morze** (`skyAndSea`): kolor nieba według pogody (jak za oknem we wnętrzach), słońce przy pogodzie
  słonecznej, chmurki co 7 kafelków (szare w deszcz i burzę), pas morza `#5cc8e8` i zielone wzgórza na horyzoncie.
- **Bruk** (`cobbles`): owalne kamienie w dwóch odcieniach (z ziarnem kafelka `hash`), krawężnik pod fasadami;
  pas trawy za sklepami (do `PORT_X`); **latarnie** w przerwach między sklepami (`LAMPS`: kolumny 5, 8, 13, 18, 23, 28, 33, 37 — od P5a dwie ostatnie na początku i końcu Placu wędrowców).
- **Sklepy** (`facade` według `SHOP_LOOKS`): ściana, dach (trójkąt), markiza w paski (Kozi Sklepik — zielono-biała,
  Kwiaciarnia — różowo-biała), szyld z nazwą (Fredoka 0,3 kafelka: „Kozi Sklepik”, „Warsztat”, „Stolarnia”,
  „Kwiaciarnia”, „Gniazdko”), okno wystawowe z parapetem, drzwi; otwarty sklep — klamka i tabliczka „Otwarte”
  (`openSign`, od P2 — rozdz. 9t.3), a mieszkaniec stoi na bruku obok drzwi (`streetResidents`, od P2; do P2 stał
  w drzwiach, stopami w (środek drzwi; 4,9)). Rysunki mieszkańców:
  `npcGoat(context, x, y, { apron = "#7cc96a", scarf = "#3fae6a" })` (koza Klementyna — tułów z fartuszkiem
  w kolorze `apron` (null — bez fartuszka), główka `goatHead` z białym kosmykiem, chustka w kolorze `scarf`),
  `npcOwl(kind)` w kolorach gatunków (`OWLS`: Pójdźka Pola — mała, z białymi kropkami; Puchacz Bartek — duży,
  z uszami i pomarańczowymi oczami, zielony fartuch; Płomykówka Flora — sercowata twarz, wianek; Uszatka Ola —
  długie uszy, czerwony szalik). Sklep zamknięty (`!shopOpen(state, shop)`): **`closedDoor(context, cx, need)`** —
  dwie deski `COLORS.wood` na krzyż (obrót ±0,5 rad wokół (cx; 3,95), 1,0 × 0,14) i złota kłódka (`COLORS.gold`,
  (cx − 0,25; 3,75) 0,5 × 0,42, pałąk — półokrąg r 0,16, kreska 0,06 `INK`) z numerem potrzebnej rangi (0,26).
- **Kuźnia Kozy Bogny** (K6, `forgeFacade(context, building, open, need)`, `FORGE_H = 4`): cień pod budynkiem,
  rysunek `drawForge(context, x, 4.95, w, 4, { open })` z `render/art/mine.js` (rozdz. 9d.1; zamknięta — wygaszone
  palenisko) postawiony na krawężniku jak fasady innych sklepów; zimą `roofSnowCap` na trójkącie dachu ((x − 0,2;
  okap), (x + w/2; 4,95 − 4 − 0,2), (x + w + 0,2; okap), okap = 4,95 − 4 × 0,62) i `icicles` (max(3, round(w × 1,5))).
  Środek drzwi `cx = x + w − 0,85`: otwarta — tabliczka `openSign(cx, 3.45)` (od P2; Koza Bogna w czerwonej chustce
  `npcGoat(…, { apron: null, scarf: "#e8465a" })` i skórzanym fartuchu `forgeApron` stoi na bruku obok — rozdz. 9t.3;
  do P2 stała w drzwiach); zamknięta — `closedDoor(cx, 2)`. W `drawTown`
  budynek ze sklepem `kuznia` rysuje `forgeFacade`, reszta — `facade`; `open = shopOpen(state, building.shop)`.
- **Tablica ogłoszeń** (`noticeBoard`): drewniana, z korkiem, karteczki (najwyżej 4) według liczby zamówień, napis
  „Ogłoszenia”. **Drogowskaz** „Farma” ze strzałką w lewo.
- **Port** (`quayAndPier`, `stall`, `npcWhale`): kamienne nabrzeże, woda z falami, pomost z desek z palami, stragan
  z markizą w biało-niebieskie pasy i skrzynkami plonów, tabliczka „Targ” albo „Hit dnia!”; humbak Henio w wodzie
  (czapka marynarska, fontanna, uśmiech). Ikona dzisiejszej pogody nad nabrzeżem (`weatherIcon` z `interior.js`).
- **Skrzynki z kwiatami** w ostatnim rzędzie (do portu).

## 8d. Ekwipunek (`render/art/items.js`, `render/items.js`, `ui/icons.js`, etap F6)

Ikony rysuje ten sam zestaw co rośliny (`render/art/kit.js`: kontur `INK #3b2f4a`, `LINE 0,034`, połysk, cień) w
**kwadracie jednostkowym** (0, 0)–(1, 1). Drewno trzonków `#c98d5e` (`stalk` — kontur i kolor).

- `metalFill(context, level)` — kolor metalu z `LEVEL_COLORS` (zwykłe `#c9c3d3`, miedziane `#d9824b`, srebrne
  `#c9d3e0`, złote `#f4c542`); tęczowe — gradient liniowy (0,1; 0,1) → (0,9; 0,9) przez `#ff6b6b`, `#ffd43b`, `#69db7c`,
  `#4dabf7`, `#9775fa`. `waterDrop(context, x, y, r, fill = #5cc8e8)` — kropla: czubek 1,7 r nad środkiem, dół — łuk od
  −30° do 210°. `QUALITY_COLORS` — ★★ `#c9d3e0`, ★★★ `#f4c542`.
- **Narzędzia** (`paintToolIcon(context, tool, level, premiumId)` → true; `worek` i inne → false):
  - konewka: cień, rączka-łuk nad korpusem (środek (0,4; 0,42), r 0,17, kontur + kolor 0,05), dzióbek-czworokąt do
    (0,84–0,9; 0,3–0,35) z sitkiem (elipsa 0,06 × 0,085, obrót −0,65), korpus — zaokrąglony prostokąt (0,14; 0,4) 0,52 ×
    0,46, r 0,1; poziom 0 — niebieska `#4d9de0`, wyżej — metal poziomu (pasek przyciemniony o 15% na wys. 0,52 — tylko
    jednolity kolor), połysk i kropla wody przy sitku;
  - motyka: trzonek (0,22; 0,9) → (0,66; 0,22), ostrze — czworokąt (0,54; 0,1) (0,9; 0,12) (0,84; 0,36) (0,58; 0,3)
    w kolorze metalu, tulejka-elipsa, połysk;
  - sierp: rączka (0,24; 0,62) → (0,36; 0,92), ostrze-półksiężyc — łuk zewnętrzny (0,52; 0,46) r 0,32 od 0,86π do 2,08π
    i wewnętrzny (0,56; 0,52) r 0,22 z powrotem, metal poziomu, połysk;
  - kilof (K6 — arkusz Kuźni, `pickaxe`): trzonek `WOOD` (0,26; 0,9) → (0,6; 0,28) grubości 0,07, ostrze-półksiężyc
    w kolorze metalu poziomu (`metalFill`) — krzywe kwadratowe (0,12; 0,52) → przez (0,48; 0,02) do (0,94; 0,36)
    i z powrotem przez (0,56; 0,22), obejma — elipsa (0,58; 0,26) 0,07 × 0,06 (jednolity metal przyciemniony o 15%),
    połysk; poziom 0 (stary kilof Wujka) — dwie plamki rdzy `#b5713e` (0,28; 0,36) i (0,78; 0,26);
  - za Wypluffki (z błyskiem — dwie czteroramienne gwiazdki `#fff6e3` i `#ffd43b` w lewym górnym rogu):
    `konewka-czajniczek` — różowy czajniczek `#ffb3c7` w białe kropki, pokrywka `#ff8fb1` ze złotą gałką, ucho z lewej,
    dzióbek z prawej; `konewka-humbak` — humbak `#4d9de0` z jasnym brzuchem w prążki, płetwą ogonową z lewej, okiem
    i fontanną z grzbietu `#5cc8e8`; `motyka-zlota` — złota łopatka `#f4c542` (kształt z trzech krzywych) na czerwonej
    rączce `#e8465a`; `sierp-ksiezyc` — sierp w kolorze `#ffe58a` ze śpiącą buzią (łuk oka, różowy rumieniec) i złotą
    gwiazdką.
- **Plecak** (`paintBagIcon(context, warn)`): pomarańczowy `#ff9d4d` (0,18; 0,24) 0,64 × 0,64, klapa `#f08a3a`, uchwyt
  `#e07a2c`, sprzączka i kieszonka `#f4c542`; `warn === "pelny"` — wystające plony (czerwony i pomarańczowy owoc,
  listek).
- **Przedmioty** (`paintItemIcon(context, info)` → false, gdy potrzebny obrazek rośliny z painter-a):
  - plon rośliny z rysunkiem F3 — `paintProduce(id, 0,5; 0,54, rozmiar 0,95)` + `paintQualityBadge` (★★ — srebrna
    gwiazdka 0,15 w (0,82; 0,18); ★★★ — złota i druga mniejsza obok);
  - nasiona — `paintSeedPacket(color)`: papierowa torebka `#fff6e3` (0,18; 0,12) 0,64 × 0,8 z ząbkowaną klapką w kolorze
    rośliny (`look.color`), pasek u dołu (kolor rozjaśniony o 45%) z ziarenkami `#b07a52`; w okienku plon
    (`paintProduce` 0,5; 0,56, rozmiar 0,5);
  - nawozy — `paintFertilizer(id)`: worek (krzywe kwadratowe) z przewiązką `#e8465a`, falbanką u góry i okrągłą
    etykietą: kompost (`#a0683f`, listek), ziemia trzymająca wodę (`#b07a52`, niebieska kropla), jakości (`#e8dcc4`,
    srebrna gwiazdka), złoty (`#f4c542`, złota gwiazdka), Wypluffkowy (`#b48ce0`, różowa gwiazdka `#ff8fb1`), tęczowy
    (`#fff6e3` w pięć pasków tęczy przyciętych do worka, żółta gwiazdka);
  - urządzenia — `paintDeviceIcon(key)`: rysunek z mapy (`drawDevice` z render/ground.js, czas 1 — strachy z otwartymi
    oczami) zmniejszony: strach — przesunięcie (0,14; 0,18), skala 0,72; zraszacz — (0,06; 0,14), skala 0,88;
  - `piorko` (`paintFeather`) — szaroliliowa lotka `#b9b3d6` (`leaf` od (0,3; 0,84), długość 0,74) z białą stosiną i trzema prążkami;
  - `trufla` (`paintTruffle`) — guzowata bulwa `#5a3d2b` z trzema guzkami, jaśniejszymi plamkami i listkiem.
- `createItemPainter({ crops, createCanvas, limit 300 })` (`render/items.js`): płótna `px × px` z pamięci po kluczu
  (`item:<klucz>|px`, `tool:<narzędzie>:<poziom>:<premium>|px`, `bag:ok|pelny|px`; po 300 — czyszczenie). Rysowanie:
  `context.scale(px, px)`, potem funkcja z `render/art/items.js`; gdy zwróci false — obrazek z painter-a roślin
  (`plantInto(id, etap, środek, linia ziemi, kafelek)` — płótno `crops.canvasFor` dnem z `CROP_BOX.base`): nasiona bez
  rysunku F3 — etap 4 w okienku torebki (linia 0,74, kafelek 0,3), sadzonka — etap 2 (domowa w doniczce; linia 0,94,
  kafelek 0,95 — to, co wystaje, się obcina), plon bez rysunku F3 (szklarnia, kwiaty domowe) — etap 4 (linia 0,92,
  kafelek 0,62) z gwiazdką jakości; nieznany przedmiot — szare kółko. `canvasFor(key, px)`, `toolCanvas(tool, level,
premiumId, px)`, `bagCanvas(warn, px)` (prawie pełny = zwykła ikona), `weatherCanvas(weather, px)` (F7 — `paintWeatherBadge`: kółko
  nieba `WEATHER_SKY` — słońce i tęcza `#cdeefa`, pochmurno `#b9d3e6`, deszcz `#9fb7d6`, burza `#8b93b8`, mgła
  `#aab4c4`, wiatr `#9fd0e6`, upał `#ffd9b3`, śnieg `#c3d4ea` — i `weatherIcon` z `interior.js` o promieniu 0,27),
  `clear()`, `stats()` → `{ drawn, size }`.
- `ui/icons.js`: `iconRatio()` — `min(2, devicePixelRatio)`; `iconElement(source, cssPx, className = "farma-icon")` —
  nowy `<img>` z adresem `data:` płótna z pamięci (`toDataURL` liczone raz na płótno — `WeakMap`), `alt=""`,
  `aria-hidden`, `draggable=false`, rozmiar `cssPx` × `cssPx`. Obrazki zamiast osobnych płócien (F8): kilka małych
  płócien w pasku i HUD spowalniało składanie każdej klatki gry bez karty graficznej (pomiar: przeloty 28 → 36 kl./s).

## 8e. Pory roku, festyny, zadania i personalizacja (etap F8)

- **Pory roku** (`render/ground.js`): `SEASON_LOOKS` — dla każdej pory: `path` (ścieżka; zima `#f1ebdd`, jesień
  `#e6d3a2`), `grass` / `grassDark` (wiosna `#a6dc86` / `#86c76a`, lato `#9bd47a` / `#79bd5c`, jesień `#c2cd7e` /
  `#a4b061`, zima `#e9f2f6` / `#b9cfd9`), `tree` / `treeDark` (wiosna i lato zielone, jesień `#e8a04a` / `#d9653b`,
  zima śnieżne `#f4f8fa` / `#e1ebf0`), `pine` (świerki), `forestBack`, `flowers` (kwiatki trawy; zima — brak),
  `fruit` (wiosna — kwiaty jabłoni `#ffd6e0`, lato — jabłuszka, jesień — jabłka i gruszki, zima — brak), `leaves`
  (jesień — opadłe liście na trawie), `snow` (zima). `setSeasonLook(season)` ustawia bieżący wygląd (`drawTerrain` robi to
  sam według `seasonOf(state.day)`, `drawTown` też), `seasonLook()`, `roofSnow(ctx, punkty, szerokość)` — zimą biała
  czapa (kontur, biel, niebieskawy cień) wzdłuż łukowego dachu szklarni (12 punktów krzywej Béziera). **Dachy
  dwuspadowe** (od 2026-12-03 — uwaga właściciela: biały łuk przez środek dachu „dziwnie wyglądał”, śnieg ma przykrywać
  dach także nad nim): `roofSnowCap(ctx, [lewy okap, szczyt, prawy okap], { depth = 0.62, waves = 5 })` — biała czapa od
  szczytu w dół obu połaci do `depth` wysokości dachu, uniesiona o `lift = min(0.06, 0.05 × wysokość)` nad krawędzie
  (szczyt o 1,6 × `lift`), dolny brzeg z `waves` łuków `quadraticCurveTo` (drugi i przedostatni zwisają niżej — 0,17,
  pozostałe 0,07, × min(1, wysokość / 1,6)), pod spodem cień `rgba(59, 47, 74, 0.16)` przesunięty o 0,05, kontur,
  niebieskawy pas `#dbe9f2` (0,07) tuż nad brzegiem (przycięty do czapy) i połysk przy szczycie; `icicles(ctx, x0,
x1, y, liczba)` — niebieskawe sople `#dbeff8` (długość 0,1–0,2 z ziarna) pod okapem. Dom (`drawHouse`): czapa
  `depth: 0.66` po dachówkach, a przed okapem i okienkiem strychu (sowia buzia wygląda spod śniegu), 7 sopli pod
  okapem, śnieg na kominie (biały zaokrąglony prostokąt na daszku komina), okno dachowe strychu (poziom 3+) — własna
  czapa `depth: 0.5, waves: 3`. Sklepy na ulicy (`render/town.js`): czapa na dachu i sople (`max(3, round(1,5 × szerokość))`). Zimą trawa ma zaspy i pojedyncze źdźbła, korony drzew — śnieżne z cieniem,
  świerki — śnieg na czubku i gałęziach, bez grzybków pod lasem. Ulica: trawa w kolorze pory roku, skrzynki z kwiatami
  `BOX_FLOWERS` (wiosna, lato, jesień — rude astry), zimą gałązki świerku ze śniegiem. Klucz tła z pamięci zawiera
  porę roku (przebudowa tylko przy zmianie).
- **Festyny** (`data/npcs.js` — `FESTIVAL_TASKS`, `sim/economy.js`): raz na porę roku w dniu `FESTIVAL_DAY` (10.) —
  wiosna „Święto Kwiatów” (Flora: 3 dowolne kwiaty → 150 Dziupaków, 2 serduszka, Tęczowy nawóz), lato „Festyn Humbaka”
  (Henio: 6 warzyw → 200, 2 serduszka, 2 × Złoty nawóz), jesień „Festyn Dyni” (Klementyna: 1 dynia → 250, 3 serduszka, Tęczowy
  nawóz), zima „Zimowy Jarmark” (Bartek: 4 warzywa → 300, 3 serduszka, 2 × Tęczowy nawóz). `festivalToday(state)` → `{ id
"rok:pora", season, name, host, text, wants, reward, done }` albo null; `joinFestival(state)` — `canPay` / `pay` jak
  przy ulepszeniach, nagroda (`deliver` — plecak, a gdy pełny — skrzynia), `state.town.festivals[id] = true` (raz na
  festyn; powody `nie-dzis`, `juz-jest`, `brak-plonow`), ranga w górę i odblokowania. Noc dodaje zdarzenie `festival`
  (karta „Poranek”: namiot `tentIcon` i „Dziś Święto Kwiatów w Sowiogrodzie! Flora czeka przy straganie w porcie.”), pogoda w dzień
  festynu — zawsze słońce. Na ulicy (`render/town.js` — `festivalDecor`): girlandy z chorągiewek `BUNTING` między
  latarniami `LAMPS` (krzywa kwadratowa, zwis 0,35 kafelka), lampiony na latarniach, baner z nazwą nad portem (x
  `PORT_X + 0,6` = 38,6 (do P5a — 34,6), szer. 4,6; napis w x `PORT_X + 2,9`), na straganie „Festyn!”. Stragan i Henio otwierają `sheets.festival()` (prośba gospodarza, „Przynieś: …”,
  nagroda, „Oddaj” `data-join`, przycisk „Targ w porcie”), podpowiedź na ulicy: „Dziś Święto Kwiatów! Stuknij stragan
  w porcie — Flora na Ciebie czeka.” Zapis: `town.festivals` — tylko wpisy `true`.
- **Zadania od Wujka Romana** (`sim/tutorial.js`): `GOALS` po kolei — `kopanie` (4 przekopane grządki na polu i w ogrodzie
  → 10 Dziupaków), `siew` (`stats.sown ≥ 4` → 10), `podlewanie` (`stats.watered ≥ 4` → 5 nasion rzodkiewki), `sen`
  (`stats.sleeps ≥ 1` → 20), `zbior` (`stats.harvested ≥ 5` → 20), `sprzedaz` (`stats.soldTotal ≥ 1` → 2 × Nawóz
  jakości), `zamowienie` (`stats.ordersDone ≥ 1` → 50), `ulepszenie` (jakiekolwiek ulepszenie zamówione albo gotowe →
  Tęczowy nawóz); potem `powieksz` (R1, rozdz. 9zl) i `kuchnia` (KU5, rozdz. 9zw.3). `currentGoal(state)` — pierwsze niezrobione; `checkGoals(state)` — od bieżącego, dopóki warunek
  spełniony: zapis w `state.tutorial.goals`, nagroda → lista zrobionych teraz. `main.js` woła `checkGoals` na początku
  każdego `refresh()` — komunikat „Zadanie od Wujka Romana zrobione: … +10 Dziupaków” (dźwięk `rekord`, ciszej) i
  „Następne zadanie: …”. Karta „Poranek” pokazuje bieżące zadanie (`li.farma-goal[data-goal]`, tarcza `targetIcon`), mapa — listę
  zrobionych (ptaszek `doneIcon`, `.is-done`) i bieżące (tarcza, `.is-current`, złota obwódka); następne są ukryte. Zapis: `tutorial.goals`.
- **Personalizacja farmy** (`data/items.js` — `DECOR` z `place: "farma"`, nowe miejsca w `DECOR_SLOTS`: `dach`,
  `sciezka`, `latarenki`, `wiatraczki`, `budka`): niebieski / zielony / fioletowy dach domu (400), ścieżka z kamyków
  albo z desek (600), latarenki przy ścieżce (500), wiatraczki na płocie (350), budka dla ptaków (300) — w Przytulnym
  Gniazdku, kupiona rzecz od razu „na farmie” (`setDecor` przywraca kupione). Rysunek (`render/ground.js`):
  `ROOF_COLORS`, `roofOf(state)` (dom: dach, łuski, okap i okno dachowe), `pathBand(…, style)` — deski w poprzek
  (`COLORS.wood`, co pół kafelka) albo płaskie kamienie (szare elipsy z przesunięciem z ziarna), `drawFarmDecor(ctx,
scene, state)` — `lantern` (słupek, złota szybka, daszek) co 3 kafelki po obu stronach ścieżki (bez drogi),
  `pinwheel` (4 kolorowe łopatki) co 4 kafelki na płocie, `birdhouse` (żółta budka z czerwonym daszkiem i otworkiem)
  na pierwszym drzewie z listy (obok domu). Klucz tła z pamięci zawiera personalizację farmy. Przytulności domu nie
  dodają. Normalizacja zapisu: miejsce z ozdobą, której gracz nie ma, → null.
- **Dźwięk** (`scripts/make-audio.mjs`, `assets/audio/`): efekty `gruchanie` (dwa niskie tony 330→300 i 360→280 Hz
  z drżeniem 22 Hz i formantem 500 Hz), `chrumkanie` (trzy chrząknięcia piłą 140–175 Hz z filtrem i formantem 450 Hz),
  `deszcz` (pętla 3 s: szum z filtrem górnoprzepustowym 1200 Hz i pasmowym 3500 Hz + 40 kropel „pac”, przenikanie dwóch
  kopii), `ziewniecie` (520→250 Hz z harmonicznymi przez formanty „a”, oddech), `przekop` (140→60 Hz + szum ziemi),
  `siew` (szelest górnoprzepustowy z drżeniem 45 Hz), `zbior` („pop” 380→950 Hz + kliknięcie), `kolysanka` (pozytywka
  E6–C6–A5–G5–C6 z pogłosem); muzyka 48 kb/s, 8 taktów, pętla: `farma` (92 BPM, C-dur C–a–F–G, flet-sinus, bas
  półnutami, cicha perkusja), `farma-dom` (70 BPM, F-dur, miękki trójkąt z filtrem, bez perkusji), `farma-miasteczko`
  (112 BPM, G-dur G–e–C–D, kwadratowy syntezator z filtrem, bas ósemkami, perkusja). `config.js`: `SCENE_MUSIC` (farma
  → `farma`, dom i szklarnia → `farma-dom`, miasto → `farma-miasteczko`), `GAME_SOUNDS` (wczytywane po odblokowaniu
  dźwięku). `main.js`: `syncMusic()` przy wejściu do sceny, wyjściu, mapie „Farma”, śnie i starcie dźwięku (przenikanie);
  `syncAmbience(teraz)` raz na sekundę w pętli klatek — pętla `deszcz` na farmie i ulicy w deszcz i burzę (głośność
  0,5; we wnętrzach i w nocy — stop z wyciszeniem 0,6 s), co 5–11 s `gruchanie`, gdy gołąb siedzi na grządce;
  przekop → `przekop`, siew → `siew`, zbiór → `zbior` + cichy `lisc-zloty`, przepędzenie dzików → po 0,35 s
  `chrumkanie`, ziewnięcie Sówki → `ziewniecie`, sen → `kolysanka`. Od PR3 (etap 4) czwarty motyw `farma-pralnia`
  (104 BPM, C-dur, z bąbelkami — rozdz. 9zzd.7; `SCENE_MUSIC.pralnia`). Budżet dźwięku Farmy (efekty + 4 motywy) < 800 KB
  — test `audio.test.mjs`. Kopalnia ma od K7 własne motywy i odgłosy z osobnym budżetem < 800 KB (rozdz. 9p).
- **Płynność** (F8): spokojne gołębie i dziki rysują się z pamięci — `pigeonPose` / `boarPose` (`render/creatures.js`)
  zaokrąglają pozę do kilku kroków (kiwanie 5, dziobanie 4, mrugnięcie, dymek „Gru!” 3; oddech 3, trucht 5, „Zzz” 8),
  `paintPigeon` / `paintBoar` rysują pozę, a `render/world.js` (`creatureSprite`) trzyma obrazki póz w pamięci
  (pudełko 1,7 × 1,3 kafelka od −0,7 / −1,15 względem stóp, najwyżej 240 obrazków; klucz z gotowością czcionki
  Fredoka — sprawdzanej, aż będzie gotowa) i w klatce robi jedno `drawImage`; uciekające zwierzaki — rysowane wprost.
  Ikony ekwipunku i pogody to obrazki `<img>` (rozdz. 8d). Pomiar 2026-12-01 (`perf-bench`, Chromium bez karty
  graficznej, profil Redmi, CPU ×4): spokój 46–50 kl./s ekranu, przeloty 35–37, przeciąganie 36–37 (F5 w tych samych
  warunkach: 31–39 i 38); z płótnami ikon zamiast obrazków było 26–31.

## 9. Interfejs (`ui/`, `main.js`)

- `ui/texts.js`: `dayLabel(day)` („Dzień 12 · Wiosna”, od 2. roku „· rok 2”), `morningLines(events)` (klucz ikonki `icon` + zdanie — rozdz. 9zj;
  formy „Urosła 1 roślina / Urosły 2 rośliny / Urosło 5 roślin”), `sleepSummary`, `forecastDays` (dziś; z dużym pokojem
  — jutro; z anteną — 3 dni), `tileInfo`, `hintFor(state, {seed, place})` (na ulicy — sklepy, port, drogowskaz; we wnętrzach: dom — sucha doniczka / co można stuknąć; szklarnia —
  dojrzałe na stołach, puste stoły, podlewanie; na farmie kolejność: gołąb, dziki, dojrzałe, pusta konewka,
  brak grządek, siew, podlewanie, dzikie nasiona, brak nasion → miasteczko, „połóż się spać”).
- `ui/toolbar.js`: `BAR_TOOLS` (konewka, motyka, sierp), `barKeys(state, ui, slots)` (wybrany przedmiot, wybrane nasiona,
  ostatnio używane, reszta nasion / sadzonek — tylko to, co jest w plecaku), `renderToolbar(node, state, ui, handlers,
{picture, toolIcon, bagIcon})`: ikony narzędzi na płótnie (F6 — `toolIcon(tool, poziom, id narzędzia za Wypluffki)`;
  narzędzie za Wypluffki ma własny rysunek), pasek poziomu (kolor z `LEVEL_COLORS`, tęcza — gradient), liczba wody
  (`∞` dla bez dna), fioletowa liczba użyć narzędzia za Wypluffki, `aria-pressed` wybranego, miejsca na przedmioty (2,
  z „Szerokim paskiem” 4) z ikoną przedmiotu (`picture(key)`) i liczbą, plecak (`bagIcon(status)`) z `data-status`
  (`bagStatus`: `ok` / `prawie` / `pelny`) i znaczkiem `.farma-bag-badge` — liczba wolnych miejsc przy „prawie”, „!” przy
  pełnym; `aria-label` „Plecak (wolne miejsca: N)” / „Plecak (pełny)”.
- `ui/sheets.js` (`createSheets(ctx)` na `openModal`, klasa `farma-sheet`): `morning(events)` (zdarzenia — wiersze `li` siatki ikona 28 px | tekst, bez `finishRow`; od P3 — urodziny przyjaciół, rozdz. 9u.5; od P4a — listy od przyjaciół i prośba, rozdz. 9v.5; od P4c — spadek przyjaźni, rozdz. 9w.4 — + karty listów
  z prezentem, „Do pracy!”), `sleep()` („Kończysz dzień?” + prognoza z telewizora + wybór miejsca do spania, gdy jest
  więcej niż jedno — `setDecor`; „Jeszcze nie” / „Śpij”), `bag()` (F6: pasek zapełnienia
  `capacity("Plecak", zajęte, pojemność, status)` — napis „Plecak: 7 / 12 miejsc · prawie pełny / · pełny!” i kreska
  `.farma-capacity-bar`; przy pełnym — `.farma-warn` „Plecak pełny! Sprzedaj plony albo odłóż je do skrzyni.”; notka
  o stosach; grupy `groupItems` jako `section.farma-group[data-group]` z nagłówkiem `h3`, wiersze `li[data-item]`
  z ikoną, nazwą, „× N” i „Weź” (`data-pick`) dla nasion, sadzonek, nawozów i urządzeń; narzędzia za Wypluffki
  z ikoną i „Wyłącz/Włącz”), `forecast()` (dni z rysowaną ikoną pogody 44 px — `.farma-day-icon[data-pogoda]`, F7), `map()` (Farma, Dom, Szklarnia, Sowiogród; przełączniki
  „Automatyczne narzędzie” i „Strój dnia”), `chest()` (skrzynia w domu, F6: paski zapełnienia
  skrzyni i plecaka; „W skrzyni” — wiersze z „Do plecaka” (`data-move="do-plecaka:<klucz>"`, cały stos przez
  `moveChest`) i — od 2026-12-06 — „Fruuu” (`data-discard="<klucz>"`, pytanie `discard(key)`, rozdz. 9o), „Możesz odłożyć” — zawartość plecaka z „Do skrzyni” (`data-move="do-skrzyni:<klucz>"`); obie listy
  w kolejności grup plecaka; przycisk „Odłóż wszystkie plony” — `storeAllCrops`), `discard(key)` i `shipBox()` (pytanie „Fruuu?” i okno skrzynki
  sprzedaży — rozdz. 9o), `greenhouse()` (szklarnia w ruinie — opis naprawy; po naprawie drzwi prowadzą do
  wnętrza), `store(shop)` (Kup / ×5 — po zakupie `bought()`: komunikat „Kupione: N × … — w plecaku.”, kupione nasiona i sadzonki
  od razu wybrane na pasku (`ctx.pick`), przy towarze „· w plecaku: N”; uwaga testera z 2026-12-01; Zamów — koszt
  z plonami, „Gotowe jutro rano”, meble Kup / Ustaw), `market()`
  (hit dnia, „Sprzedaj 1”, „Sprzedaj wszystkie plony”), `florist()`, `board()` (Ranga Miasteczka, serduszka i dymek pogody na górze; zamówienia, „Oddaj”, ranga w górę); w sklepach
  przycisk „Wróć na ulicę” zamyka arkusz (dawny arkusz miasteczka z listą sklepów zastąpiła ulica),
  `info(area, index)` (opis, przy roślinie notka „„Wykop” — roślina wraca do plecaka jako nasiono (to, co już urosło,
  przepada).”, „Wykop”, a przy urządzeniu „Przestaw” i „Zabierz do plecaka” (`deviceActions` — rozdz. 9zk); otwiera się po przytrzymaniu kafelka i — od 2026-12-01 — po stuknięciu rośliny
  motyką wybraną na pasku: `actOnArea` przy `ui.tool === "motyka"` i roślinie na kafelku otwiera ten arkusz zamiast
  przekopu; przy przeciąganiu palcem (`dragging`) nic się nie wykopuje). Wiersze list: obrazek | nazwa i cena | przyciski (`finishRow`);
  ikony 40 px z `ctx.items` (F6): `itemPic(key)` — plecak, skrzynia, targ, Kwiaciarnia, zamówienia na tablicy;
  `offerPic(offer)` — przedmiot w sklepie, ulepszenie konewki / motyki / sierpa — narzędzie na nowym poziomie,
  większy plecak — plecak, reszta — puste pole (`picture(null)`, równe wcięcia).
- `main.js`:
  - **Atlas** `FARMA_SPRITES` — z `SPRITES` (`shared/world/catalog.js`): pozy Sówki (`sowa-*`), Garderoba
    (`garderoba-*`), humbak (instrukcja) i od P2 wszystkie stojące kózki (`kozka-*` bez `-skok`: kózka w kopalni,
    kózka-górniczka `kozka-magnes`, kózki dnia na ulicy — rozdz. 9t.3);
    `linkSpecies` (gatunek i skórka sowy we wszystkich grach).
  - **Stan strony**: `state` (`?ziarno=` — stałe ziarno, testy), `ui = {tool: "auto"|konewka|motyka|sierp, seedKey,
item, recent}`.
  - **Sceny** (F4–F5): `scene` — bieżąca scena (`FARM`, wnętrze z `sceneFor` albo ulica `TOWN`), `indoors()` (tylko
    dom i szklarnia — ulica jest „na zewnątrz”: pada deszcz). Drogowskaz na farmie i mapa („Sowiogród”) →
    `enterScene("miasto")`; na ulicy: fasada albo drzwi sklepu → Sówka podlatuje przed drzwi i `openShop(id)` (zamknięty
    — komunikat „… otworzy się przy Randze Miasteczka N.”; Kwiaciarnia — `sheets.florist()`, reszta — `sheets.store()`),
    tablica → `sheets.board()`, stragan i humbak → `sheets.market()`, drogowskaz „Farma” → `leaveScene()` (Sówka przed
    drogowskazem na farmie). `enterScene(kind)`:
    szklarnia w ruinie → arkusz z opisem; inaczej scena wnętrza, Sówka na `entry`, `resize()` (we wnętrzu
    `minWorld.width ≥ ROOM_W` — cała szerokość pokoju na ekranie), ściemnienie `fade()` (klasa `is-fading` na scenie,
    0,32 s; bez animacji przy ograniczonym ruchu). `leaveScene()`: farma, Sówka przed drzwiami budynku
    (`standTile(FARM, door)`). Wejście: drzwi na farmie (`actAt` → `enterScene`) albo mapa (`go("dom" | "szklarnia")`);
    „Farma” na mapie i sen → farma, Sówka na starcie. `refresh()` odświeża scenę wnętrza po zmianie poziomów.
    W `ambient()` we wnętrzu liczą się tylko dojrzałe rośliny.
  - **Stuknięcie** (`tapTile`): drzwi / obiekty / miejsca nazwane (doniczki) — Sówka staje przed nimi (`standTile`), grządki i szkodniki — leci na
    kafelek; po wylądowaniu `actAt`: szkodnik → `shoo` (animacja ucieczki, piórka), dzikie nasiona → `pickForage`, grządka →
    `actOnArea` (przedmiot z paska: nawóz / urządzenie; ręczne narzędzie; automatyczne), drzwi → `enterScene`,
    studnia i beczka → `refill`, drogowskaz → miasteczko, we wnętrzu: miejsce do spania → „Kończysz
    dzień?”, skrzynia → `sheets.chest()`, telewizor → prognoza, drzwi na dole → `leaveScene()`, kuchenka i stół →
    arkusz „Kuchnia” (od KU2 — rozdz. 9zt.4; wcześniej dymek „Kuchnia czeka na przepisy…”), fotel → „Ulubiony fotel Wujka Romana…”, skrzynka na listy → listy z poranka, skrzynka sprzedaży →
    okno `sheets.shipBox()` (od 2026-12-06; gdy w plecaku nie ma plonów, a skrzynka jest pusta — komunikat „Nie masz
    plonów do odłożenia.”; rozdz. 9o), kompostownik → kompost, brama → „Wujek Roman prosił…”.
  - **Przeciąganie**: start → przelot na pierwszy kafelek, każdy nowy kafelek pod palcem → `enqueue`; czynność ustala
    pierwsza udana grządka (`drag.tool`) i jest powtarzana na kolejnych; szkodniki po drodze — „Hu-hu!”. **Kamera stoi
    w czasie przeciągania** (inaczej kafelki „uciekałyby” spod palca), potem wraca za Sówką.
  - **Przytrzymanie** → `sheets.info`. **Klawiatura**: WASD / strzałki (`walk` z `walkable`), Spacja / E (kafelek przed
    Sówką, a gdy tam nic — własny), Digit1–8 (przyciski paska), I, M, H (najbliższy szkodnik), P / Esc (pauza).
  - **Ikona pogody w HUD** (F7): `[data-weather-icon]` dostaje obrazek z `items.weatherCanvas(dziś, 26 px)` i
    `data-pogoda` (rysuje się na nowo tylko po zmianie pogody); w HTML do pierwszego odświeżenia — emoji.
  - **Ekwipunek** (F6): `items = createItemPainter({ crops })` (też w kontekście arkuszy), `ICON_PX = 34` —
    `itemPicture(key)` (`data-icon`), `toolIcon`, `bagIcon` dla paska. **Pełny plecak**: porażka `pelny` nie daje
    zwykłego komunikatu, tylko `showBagAlert()` — przycisk `.farma-bag-alert[data-bag-alert]` na dole sceny („Plecak
    pełny! Sprzedaj plony albo odłóż je do skrzyni.” + podkreślone „Otwórz plecak”), znika po 5 s, po stuknięciu
    (otwiera `sheets.bag()`) albo gdy plecak przestaje być pełny; tekst trafia do `aria-live`. `watchBag()` (w każdym
    `refresh`) mówi raz „Plecak prawie pełny — wolne miejsca: N…”, gdy stan przechodzi z `ok` w `prawie`
    (`lastBagStatus`; nowa farma zeruje). **Zasięg urządzeń**: `deviceInHand()` (`zraszacz` / `strach` z `ui.move.key`
    albo `ui.item`), `coverage()` → `{ kind, areas: deviceCoverage(state, kind, { skip: ui.move }) }` tylko na farmie —
    do `renderer.draw({ coverage })`;
    podpowiedź: „<nazwa>: stuknij grządkę. Niebieskie pola już podlewa zraszacz.” / „Fioletowych pól pilnuje strach.”;
    przy nawozie — „…żeby dać nawóz. Stuknij jeszcze raz na pasku, żeby odłożyć.”
  - **Informacja zwrotna** (`feedback`): powód porażki w komunikacie (`createToasts`, jeden naraz) i `aria-live`;
    cząsteczki; dźwięki (`humbak-plusk` podlewanie, `klik` przekop, `lisc` siew, `lisc-zloty` zbiór, `hu-hu`, `dzwonek`
    drzwi, `zakup`); radość Sówki 0,6 s (`radosc`); „Srebrny / Złoty plon”; narzędzie za Wypluffki: „zostało 5 użyć”,
    „…się zużyło — wraca Twoje własne”.
  - **Sen** (`goToSleep`): `owl.settle()`, `advanceDay(state, {cozy: settings().cozy})`, Sówka na start, noc 1,8 s
    (ograniczony ruch — 0,3 s; stuknięcie pomija), Poranek. Ziewnięcie Sówki (raz dziennie po ≥ 10 czynnościach, gdy nic
    nie jest suche, dojrzałe ani pod gołębiem). Wieczór: `(czynności − 6) / max(24, 2 × kafelki pola i ogrodu)`.
  - **Strój dnia** (`cosmetic`): wybrany dodatek z Garderoby; bez niego (i z włączonym „Strojem dnia”): śnieg — czapka
    zimowa, upał — okulary, deszcz i burza — kapelusz ogrodnika (kalosze — w F3).
  - **Pętla i płynność**: `createQuality`, `createFrameLimiter`, rysowanie na żądanie — w ruchu `quality.fps()`, w spokoju
    z animacją otoczenia (szkodniki, dzikie nasiona, ruchoma pogoda, dojrzałe rośliny) 12 klatek/s, w ciszy — tylko po
    zmianie. „Ruch” (`busy()`) to lot / chodzenie Sówki, uciekające zwierzaki, cząsteczki, radość, przeciąganie **i kamera,
    która jeszcze dojeżdża** (`cameraMoving` = wynik `renderer.follow`; poprawka 2026-12-01: wcześniej po wylądowaniu
    Sówki kamera dociągała przez ok. 0,8 s tylko 4–12 klatkami na sekundę — ekran „szarpał” przy przewijaniu, także na
    komputerze; pomiar: 10 → 51 klatek w sekundzie po wylądowaniu, w spoczynku dalej ok. 10); `createPerfMeter` (`?perf=1`), `createSlowBanner`; atlas budowany dla gęstości `max(48, skala × DPR × 1,1)`.
  - **Pauza zatrzymuje świat** (prośba 2026-12-01: „w menu pauzy nie można było poruszać sową, wykonywać akcji i żeby
    przyszli NPC (wrogowie) też nie mogli się poruszać”): `paused()` = menu pauzy otwarte; `frame` w pauzie kończy się
    od razu (`lastFrame = 0` — po wznowieniu pierwszy krok ma dt 0): bez kroku Sówki, uciekających zwierząt,
    animatora, cząsteczek, pogody, kamery, odgłosów i **zegara gry** `gameTime` (`gameClock()` — czas animacji
    rysunku, radości Sówki, gruchania; płynie tylko poza pauzą). Ruch przyszłych wrogów (furtka walki) ma być liczony
    w tym samym kroku świata. Wejście w pauzie nic nie robi: `tapTile` (stuknięcia i hak `tap`), przytrzymanie,
    przeciąganie (`onDrag` przerywa trwające), klawiatura (poza otwarciem pauzy). `openPause()` (przycisk i P / Esc)
    przerywa przeciąganie. Warstwa `.farma > .sowie-pause-overlay` (`style.css`) — `position: fixed; inset: 0`
    (Farma nie wczytuje `shared/engine/shell.css`; wcześniej warstwa stała pod grą i stuknięcia u góry ekranu
    trafiały w świat).
  - **Pauza**: `createPauseMenu` (instrukcja `GUIDE`, Garderoba, ustawienia wspólne), „Zacznij od nowa” → pytanie
    „Nowa farma?”; „Wyjdź do menu” → `../`.
  - **Dźwięk**: `audio.json`, muzyka według miejsca (`SCENE_MUSIC` — rozdz. 8e), efekty `GAME_SOUNDS` po pierwszym
    dotknięciu (`bindUnlock`), odgłosy otoczenia `syncAmbience`.
  - **Start**: `cloud.ready`, rozmiar, pasek, Poranek dnia 1 (bez niego: `?poranek=0`).
- **Haki testowe** `window.SowiaFarma` (zamrożony obiekt): `ready`, `preview`, `atlasReady`, `state`, `ui`, `scene`, `owl`,
  `areaTile`, `tileCenter(x, y)` (px płótna), `tileSize`, `focus(x, y)` (Sówka i kamera od razu), `tap`, `dragTiles`, `act`,
  `pick`, `sleep({instant})`, `settle` (loty i kamera od razu), `hold`, `busy`, `sheetOpen`, `closeSheet`, `newFarm`,
  `give`, `setMoney`, `setWeather`, `setLevel`, `grantPremium`, `grantPremiumSeeds`, `tile`, `setTile`, `pests`,
  `setPests`, `setHearts`, `hint`, `plantName`, `renderStats`, `quality`, `setQualityLevel`, `trail` (ostatnie lądowania
  Sówki), `walkable(x, y)` (czy kafelek jest wolny), `scene()` (bieżąca scena: `id`, `kind`, `w`, `h`, `areas`,
  `entry`, `slots`, `buildings`, `objects`, od uwagi z 2026-12-15 także `lineW`, `lines`, `patio`, `blocked` — w pralni długość
  i liczba sznurków, rzędy drzwi tarasowych i zajęte kafelki szyb, w innych scenach `null`), `enter(kind)` (`dom`, `szklarnia`, `miasto`), `leave()`, `pixel(x, y)` (kolor piksela płótna w punkcie świata — test
  D1a), `itemStats()` (ikony z pamięci), `bagAlert()` (czy widać „Plecak pełny!”), `setDay(dzień)` (pora roku, festyn —
  F8), `music()` (bieżąca muzyka albo null, gdy dźwięk niewczytany). `setLevel` dopasowuje też miejsca uprawy (`syncAreas`), jak rozbudowa rano. Kuchnia (KU2): `giveChest(key, count)`, `kitchen()`, `openKitchen()` (rozdz. 9zt.4); KU5: `doneGoalsBut(id)`, `freshBoard()` (rozdz. 9zw.5).

## 9a. Zapis w chmurze i połączenie z SowieGry (etap F9, `main.js`)

**Stałe na starcie strony:** `REGISTERED` — gra jest w `platform.GAME_REGISTRY` (wpis `farma`); `SAVE_ENABLED` —
`REGISTERED` i `cloud.savesGame("farma")` (nowe API SowieCloud: `GAME_IDS.includes(gameId)`, ta sama lista co
w regułach Firestore); `PREVIEW = !SAVE_ENABLED` (notka „Podgląd”, tekst okna „Nowa farma?”).

**Zapis** `save({ immediate = false, force = false })`: nic, gdy gra nie jest w rejestrze, strona jeszcze nie gotowa
(`ready`) albo brak SowieCloud. Klucz stanu `stateKey(state)` = `JSON.stringify({ ...state, savedAt: 0 })`; gdy taki
sam jak ostatnio zapisany (`savedKey`) i bez `force` — nic. Inaczej `state.savedAt = Date.now()` i
`cloud.saveGameState("farma", state, { immediate, saveVersion: SAVE_VERSION, summary: summaryOf(state) })` (SowieCloud
łączy zapisy: zwykły co ok. 30 s, `immediate` — ok. 2 s; podsumowanie trafia od razu do `profil.records.farma`, dokument
gry — tylko z `"farma"` w `GAME_IDS`), potem `reportProgress({ immediate })`. Kiedy:

| Chwila                                              | Wywołanie                                                         |
| --------------------------------------------------- | ----------------------------------------------------------------- |
| koniec każdego `refresh()` (każda czynność, arkusz) | `save()`                                                          |
| po śnie (`advanceDay` w `goToSleep`)                | `save({ immediate: true })`                                       |
| „Zacznij od nowa” (`newFarm`)                       | `adoptState(defaultState(seed))`, `save({ immediate, force })`    |
| zejście do tła (`visibilitychange` → `hidden`)      | `save({ immediate })`, `reportProgress({ immediate })`, `flush()` |

**Postęp do Akademii** `reportProgress({ immediate })`: najwyżej raz na 10 s (`performance.now()`, od razu przy
`immediate`) `progress.emit(EVENTS.IDLE, { gameId: "farma", days, harvested, sold, species, shooed, orders, rank,
gains })` (od K9 także pola kopalni — rozdz. 9r, od P6 — `friends`, `town`, `petals`, `gifts`, `bells`, rozdz. 9zg.2, od KU5 — `dishes`, rozdz. 9zw.4). `gains` — przyrosty liczników od poprzedniego zgłoszenia: `counters(state)` → `{ harvested, sold, shooed,
orders, cooked }` z `summaryOf` (`cooked` od KU5), `gains[k] = max(0, teraz − counted[k])`, potem `counted = teraz`. `counted` ustawia też
`adoptState` (nowa farma, wczytanie, „Wczytaj” z innego telefonu) — wczytane plony nie liczą się drugi raz, a po
„Zacznij od nowa” liczniki Akademii dalej rosną. Na starcie (po wczytaniu) `progress.emit(EVENTS.VISIT, { gameId })`
i `reportProgress({ immediate: true })`.

**Wczytanie** `loadFarm()` (w `start()` po `await cloud.ready`): gdy `SAVE_ENABLED` — `cloud.loadGameState("farma")`
→ `adoptState(loadState(zapis), { saved: true })` (błąd albo brak zapisu → nowa farma); potem `savedKey =
stateKey(state)` i (gdy w rejestrze) `cloud.setMergeHandler("farma", mergeRemote)`. „Poranek” na starcie pokazuje się
tylko, gdy `state.report.seen` jest fałszem (nowa farma albo noc zapisana przed zamknięciem aplikacji).

**`adoptState(next, { saved })`:** podmienia stan (`saved` — od razu `savedKey = stateKey(next)`, żeby `refresh()` nie
odesłał wczytanego stanu jako nowego zapisu tego telefonu), `counted = counters(next)`, scena — farma (po wnętrzu
`resize()`), Sówka na `FARM.start`, narzędzie „auto”, nasiona rzodkiewki na pasku (gdy są w plecaku), bez wybranego
przedmiotu, `actionsToday = 0`, bez ziewania i ostrzeżenia plecaka, kamera od razu na Sówce, `refresh()`.

**Dwa telefony** `mergeRemote(doc)` (SowieCloud woła go, gdy w bazie jest nowszy `rev` z innego urządzenia —
`watchIdleGame`): `loadState(JSON.parse(doc.state))`; poprzednie pytanie (jeśli otwarte) się zamyka. Gdy
`newerOf(state, tamten) !== "remote"` — nasza farma wygrywa: `save({ force: true })`. Inaczej okno `openModal`
(klasa `farma-sheet`, `data-farma-merge`): tytuł „Nowszy postęp z innego telefonu”, treść „Na drugim telefonie farma
jest dalej: Dzień N · Pora. Wczytać ją tutaj?”, przyciski „Zostaw tę” i „Wczytaj” (główny). „Wczytaj” →
`adoptState(tamten, { saved: true })`; „Zostaw tę”, krzyżyk i tło → `save({ force: true })` (ta farma trafi do bazy przy
najbliższym zapisie).

**Haki testowe** (dodatkowo): `registered()`, `saving()` (= `SAVE_ENABLED`), `saveNow()` (`save({ immediate, force })`).

**Połączenie z resztą SowieGry (pliki wspólne, F9a):**

| Miejsce                                                       | Co                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shared/sowie-platform.js`                                    | 7. wpis rejestru: `{ id: "farma", name: "Sowia Farma", path: "SowiaFarma/", icon: "🌾", kind: "idle", saveVersion: 1, rebuilt: true, demo: false }` (`demo: false` — bez karty w wersji demo; decyzja właściciela z 2026-12-01)                                                                                                                                                                                                                                                                |
| `shared/sowie-cloud.js`                                       | `savesGame(gameId)`; `GAME_IDS` bez `farma` do F9b; `kind: "idle"` → `watchIdleGame("farma")` (odczyt dokumentu gry jest dozwolony w regułach)                                                                                                                                                                                                                                                                                                                                                 |
| `shared/menu/games.js`                                        | `MENU_GAMES.farma` (przystanek „Farma”, opis, biom `nieboGora` → `zloto`), `recordText("farma")` → „Dzień 34 · 🪙 12 500” (`day`, `money` z podsumowania), ilustracja `SCENES.farma` (niżej), `renderGameCards({ include })` — filtr gier (demo: `game.demo !== false`)                                                                                                                                                                                                                        |
| `shared/menu/owl-tab.js`                                      | Rekordy `IDLE_SUMMARY.farma`: Dzień farmy, Zebrane plony, Sprzedane plony, Zarobione Dziupaki, Gatunki roślin, Zamówienia z tablicy, Przepędzone szkodniki, Ranga w Sowiogrodzie; gra spoza `GAME_IDS` → napis „Pełny zapis tej gry w chmurze włączy się wkrótce”                                                                                                                                                                                                                              |
| `shared/meta/academy.js`                                      | metryki `farmaDays`, `farmaSpecies`, `farmaRank` (najwyższa wartość), `farmaHarvest`, `farmaSold`, `farmaShooed`, `farmaOrders` (przyrosty `gains`, tryb `add`), `farmaVisits`; zadania dnia „Zbierz 15 plonów w Sowiej Farmie”, „Przepędź 3 gołębie albo dziki…”, „Zrealizuj zamówienie z tablicy…”; osiągnięcia „Zielona łapka” (25 gatunków, 100 XP / 10 piórek), „Sowi strażnik” (50 przepędzonych, 80 / 8), „Przyjaciółka Sowiogrodu” (Ranga 5, 120 / 12); „Pierwsze kroki” — siedem gier |
| `shared/owl-gallery.js`, `Obrazki/`, `assets/gallery-thumbs/` | zdjęcia 59–64 (Pexels, 1200 × 900, miniatury 400 / 600 WebP): sowa jarzębata na płocie (`farmaHarvest` 15), warchlak na grzbiecie mamy (`farmaShooed` 10), gołąb (`farmaShooed` 30), dwie kózki (`farmaOrders` 10), rzodkiewki (`farmaSpecies` 15), pole słoneczników (`farmaDays` 113 — od 2026-12-02, wcześniej 57); nowy rodzaj `farma` („Farma” — warchlak i gołąb); zdjęcie 26 — „każda z siedmiu gier” (`farmaVisits`)                                                                   |
| `menu.html`                                                   | przycisk filtru Galerii `data-kind="farma"` („Farma”)                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `shared/dziupla/state.js`, `plants.js`, `dekorator.js`        | roślinki na półce `FARMA_PLANTS` (grupa „Sowia Farma”): Rzodkiewka (`farmaHarvest` 1), Truskawka z Farmy (50), Słonecznik (`farmaSpecies` 10), Lawenda (`farmaRank` 3), Sowi słonecznik (`farmaSpecies` 25); rysunek: `paintPlant` z `SowiaFarma/render/crops.js` — dojrzała roślina (etap 4), kafelek `FARMA_TILE = 50` × skala, dno 2 × skala pod górną krawędzią doniczki                                                                                                                   |
| `shared/dziupla/items.js`                                     | ozdoby za granie (rysunki w etapie D5 — do tego czasu „Wkrótce”): okno „Farma” (`farmaDays` 29), Lampa-dynia (57) — od 2026-12-02 (wcześniej 15 i 29), dywan „W marchewki” (`farmaHarvest` 200), Pluszowy warchlak (`farmaShooed` 20)                                                                                                                                                                                                                                                          |
| `shared/dziupla/dziupla.css`                                  | karteczka rekordu na tablicy łamie się na 2 linijki (`-webkit-line-clamp: 2`) zamiast „…”                                                                                                                                                                                                                                                                                                                                                                                                      |
| `shared/meta/guides-data.js`                                  | `GUIDES.farma` (8 kart: Cel gry, Stuknij i zrób, Przeciągnij po grządkach, Dzień, sen i pogoda, Dom i szklarnia, Plecak i skrzynia, Gołębie i dziki, Sowiogród i ulepszenia), `GUIDE_ORDER` z `farma`; menu pauzy bierze `guideFor("farma")`                                                                                                                                                                                                                                                   |
| `sw.js`                                                       | `sowiegry-v20`: w `SHELL` moduły Farmy, które importuje Dziupla (`SowiaFarma/config.js`, `data/plants.js`, `render/crops.js`, `render/art/kit.js`, `render/art/plants.js`); reszta plików gry trafia do pamięci przy pierwszym wejściu                                                                                                                                                                                                                                                         |
| `firestore.rules`                                             | `"farma"` na liście gier `sowiegry_gry` (treść do publikacji — Analiza 8, Załącznik B)                                                                                                                                                                                                                                                                                                                                                                                                         |
| `index.html`, `menu.html`, `manifest.webmanifest`             | „siedem gier” (wersja demo dalej „sześć gier”)                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

**Ilustracja karty `SCENES.farma`** (jednostki świata, wysokość 2,3): trawa `ground(…, 2.05, monstera)`; stodoła
(`barn(x = w − 0.75)`: ściana z dachem `amicCzerwony` — wielokąt (±0,55; 0 → −0,75 → szczyt −1,2), wrota `koza`
0,4 × 0,55 z krzyżem, kontur 0,04); trzy grządki (`farmBed` — elipsa `#8a5a3b` 0,25 × 0,13 z bruzdą) co 0,62 od
x = 2,05 z rzodkiewką `radish(growth)`: dwa liście `monsteraCiemna` (wielkość 0,08 + 0,2 × wzrost), od wzrostu 0,66
czerwona bulwa `pracu`; wzrost w cyklu 4 s (`min(1, (t mod 4) / 3)`); gołąb (`pigeon` — szare ciało, skrzydło
machające `sin(14 t)`, dziób `dziobek`) przelatuje od prawej do lewej w pierwszej połowie cyklu 6 s; Sówka
(rozmiar 1,0, x = 0,95) — „radość” i podskok `hop(t, 0.5, 0.12)`, gdy rzodkiewki dojrzałe, inaczej „stoi”.

## 9b. Poprawki po uwagach użytkownika (2026-12-02)

1. **Pory roku 2× dłuższe** („Pora roku mają 2x dłużej.”): `SEASON_DAYS = 28` (było 14), rok = 112 dni
   (`YEAR_DAYS`), `calendarOf` — dzień pory roku 1–28. Festyn dalej 10. dnia pory roku (`FESTIVAL_DAY`). Pocztówki
   wujka — pierwszy dzień każdej pory roku (29, 57, 85). Gracz-symulator liczy dni do końca pory roku z `SEASON_DAYS`.
   Cele zależne od dnia: zdjęcie Galerii „Pole słoneczników” — `farmaDays` 113 (cały rok; było 57), ozdoby Dziupli
   „Farma” (okno) — 29 i „Lampa-dynia” — 57. Istniejące zapisy liczą dalej ten sam dzień farmy, więc po zmianie pora
   roku może być inna niż przed zmianą (np. dzień 20 to teraz wiosna) — rośliny poza porą roku śpią, nic nie ginie.
2. **Kalendarz w Sowim Domu** („W Sowim Domu ma być kalendarz w którym będzie widoczne jaki jest dzień i kiedy będzie
   zmiana pory roku.”): obiekt `{ id: "kalendarz", kind: "calendar", x: 0, y: 0, h: 2 }` na tylnej ścianie chatki
   (z lewej strony okna, nad miejscem do spania) — we wszystkich rozmiarach domu. Rysunek `wallCalendar(context, x, y,
day)` (`render/interior.js`): kartka 1,3 × 1,55 kafelka z paskiem w kolorze pory roku (`CALENDAR_COLORS`: wiosna
   `#7cc96a`, lato `#f4c542`, jesień `#ff9d4d`, zima `#8fc3ea`), dwa kółka zawieszki, duży numer dnia pory roku
   (Fredoka 700, 0,62), „z 28” i kreska postępu pory roku. Klucz tła wnętrza (`render/world.js`) zawiera dzień farmy
   dla domu — kalendarz zmienia się co rano (od K6: `dzień:poziom gabloty:liczba skamieniałości`). Stuknięcie → `sheets.calendar()`: tytuł „Kalendarz · Pora”, „Dzień N ·
   Pora — K. dzień pory roku”, zmiana pory roku (`data-calendar-change` = dni do zmiany): „Lato za 28 dni — od dnia 29.”
   albo „Jutro zaczyna się lato (dzień 29)!”, najbliższy festyn („Święto Kwiatów: za 9 dni (10. dzień pory roku).”,
   „dziś!” albo festyn następnej pory roku), siatka 28 dni (`ol.farma-calendar-grid`, 7 kolumn; dziś — złota ramka,
   `data-calendar-today`, `aria-current="date"`; minione — przygaszone; festyn — namiot `span.farma-calendar-tent` (od P9); ostatni dzień — „→”; od P3 —
   urodziny znanych przyjaciół: balonik w rogu i różowa ramka, rozdz. 9u.5), od P3 „Najbliższe urodziny: …” i notka
   o długości roku.
3. **Blokada zakupu przy pełnym plecaku** („jak ma pełen plecak i zakupuje ziarna to pobiera Dziupaki ale nasion nie
   ma w plecaku ani skrzyni — napraw to. Wprowadź jakąś blokadę.”): `buy` już wcześniej sprawdzał miejsce
   (`canAdd`) przed pobraniem Dziupaków — w testach (logika i przeglądarka) zakup przy pełnym plecaku nie pobierał
   Dziupaków; dodatkowo w Kozim Sklepiku, Warsztacie i Kwiaciarni (`ui/sheets.js`): przycisk przedmiotu, który się nie
   zmieści, jest nieaktywny z napisem **„Brak miejsca”** (osobno „Kup” i „×5”), nad listą stoi ostrzeżenie
   `[data-shop-full]` „Plecak pełny — nowe rzeczy się nie zmieszczą. Odłóż plony do skrzyni w domu albo sprzedaj je na
   targu.”, a każde stuknięcie liczy się na aktualnym stanie gry (`ctx.state()` w chwili stuknięcia — arkusz otwarty
   przed podmianą stanu, np. po wczytaniu nowszej farmy z innego telefonu, nie może już zmienić „starej” farmy).
   Nasiona, które dokładają się do stosu w plecaku (do 99), dalej można kupić.
4. **Większe pole i szklarnia** („Użytkownik chce więcej rozwinąć wielkości pola i stanowisk szklarni.”): `POLE_SIZES`
   - 10 × 10 (100 grządek), 12 × 10 (120) i 14 × 10 (140) — koszty 26 000 / 40 000 / 60 000 Dziupaków + 50 / 65 / 80
     dowolnych warzyw; `SZKLARNIA_SIZES` + 8 × 8 (64) i 10 × 8 (80) — 40 000 / 60 000 + 35 / 50 roślin szklarniowych.
     Mapa farmy 22 × 26 (rozdz. 5.5); scena szklarni rośnie sama (`greenhouseScene` liczy szerokość i wysokość z rozmiaru).
     Symulator 120 dni: kamienie milowe bez zmian (mediana: szklarnia 11, konewka 20, telewizor 20, płot 22, pole 6 × 4 — 22).

## 9c. Kopalnia — logika (etap K1, Analiza 9)

Właściciel 2026-12-02: „Zgadzam się ze wszystkimi Twoimi rekomendacjami. Zacznij pracę nad wdrożeniem etapu z walkami
w kopalni.” — rozstrzygnięcia z rozdz. 17 Analizy 9: formy żeńskie klas, przy omdleniu zostaje połowa łupów (Tryb
Przytulny — wszystkie), jedna wyprawa na dzień gry, boss 40% na co piątym poziomie z „licznikiem pecha”, wejście za
bramą w Lesie, bronie za Wypluffki na 5 wypraw / Packa na 10 uderzeń, Iskierki wyprawy. Etap K1 to **sama logika**
(czyste funkcje, bez strony i rysowania) — w grze kopalni jeszcze nie widać (wejście, poziom 0 i ekran poziomu — K3,
walka w kroku świata — K4). Zdrowie i obrażenia liczone są w **połówkach serduszka** (liczby całkowite; 2 = jedno
serduszko).

### 9c.1. Katalog (`data/mine.js`)

- `MINE_OPEN = { day: 29, rank: 2 }`. `LEVEL_SIZE = { w: 11, h: 15 }`, `BIG_LEVEL = { w: 15, h: 21, from: 20, chance:
0.3 }`, `ZONE_LEVELS = 10`.
- `ZONES` (kolejność = numer strefy; `rocks` — wagi kamieni): `kamienna` „Kamienna” {kamien 60, miedz 30, srebro 5,
  krysztal-rozowy 5}; `krysztalowa` „Kryształowa” {kamien 40, miedz 18, srebro 15, zloto 4, krysztal-rozowy 9,
  krysztal-blekitny 14}; `grzybowa` „Grzybowa” {kamien 45, srebro 25, miedz 10, zloto 10, krysztal-kozi 10};
  `bursztynowa` „Bursztynowa” {kamien 40, zloto 20, srebro 15, krysztal-blekitny 10, krysztal-kozi 15}; `lodowa`
  „Lodowa” {kamien 35, zloto 25, srebro 15, krysztal-ksiezycowy 15, teczowa 10}; `gwiezdna` „Gwiezdna” {kamien 30,
  zloto 20, teczowa 15, krysztal-ksiezycowy 25, krysztal-kozi 10}.
- `zoneOf(level)` → `{ ...strefa, index, round, label }`: `block = floor(max(1, level) / 10)`, strefa
  `ZONES[block % 6]`, `round = floor(block / 6) + 1`, `label` = nazwa + „ II”…„ X” (dalej — liczba). Poziomy 1–9
  Kamienna, 10–19 Kryształowa, …, 50–59 Gwiezdna, 60–69 „Kamienna II”, 120–129 „Kamienna III”.
- `ROCKS` (`hits` — uderzenia starym kilofem, `pick` — najsłabszy kilof, `drop`): `kamien` „Kamień” (2, 0, —), `miedz`
  „Kamień z miedzią” (3, 0, `ruda:miedz`), `srebro` „Kamień ze srebrem” (3, 0, `ruda:srebro`), `zloto` „Kamień ze
  złotem” (4, 1, `ruda:zloto`), `teczowa` „Tęczowy kamień” (4, 2, `ruda:teczowa`), `krysztal-rozowy` (3, 0),
  `krysztal-blekitny` (3, 0), `krysztal-kozi` (3, 1), `krysztal-ksiezycowy` (4, 1) — kryształy dają `krysztal:<kolor>`.
  `rockHits(rock, pick)` → `Infinity`, gdy `pick < rock.pick`; inaczej `max(1, hits − (pick ≥ 4 ? 2 : pick ≥ 2 ? 1 :
0))`. `PICK_NAMES` — „Stary kilof Wujka Romana”, „Miedziany kilof”, „Srebrny kilof”, „Złoty kilof”, „Tęczowy kilof”.
  Kuźnia (K6): `PICK_COSTS` (poziom 1–4; 0 — `null`): 400 + 5 × `ruda:miedz`, 1800 + 8 × `ruda:srebro`, 5500 + 10 ×
  `ruda:zloto`, 14000 + 12 × `ruda:teczowa`; `PICK_TEXTS` (opis w Kuźni; poziom 0–4): „Rozbija zwykłe kamienie, miedź,
  srebro i dwa kryształy.”, „Rozbija też kamienie ze złotem, kozie i księżycowe kryształy.”, „Rozbija tęczowe kamienie;
  o jedno uderzenie mniej.”, „Czasem jedna ruda albo kryształ więcej.”, „O dwa uderzenia mniej i czasem jedna ruda albo
  kryształ więcej.”; `PICK_LUCK = [0, 0, 0, 0.3, 0.3]` — szansa na +1 sztukę z kamienia z rudą albo kryształu.
- Zwykły kamień i skrzynki: `PLAIN_DROPS = { nugget: 0.07, fossil: 0.015, fossilAmber: 0.05, seed: 0.03 }`, `NUGGET =
{ min: 2, max: 5 }` (× numer strefy + 1). `FOSSILS` (8; `amber` — w bursztynie): muszla-humbaka, odcisk-sowiej-lapki,
  prakoza-w-bursztynie, lisc-paproci, pioro-w-bursztynie, slimak-amonit, kamienna-szyszka, cma-w-bursztynie.
  `MINE_SEEDS` — grzyb-lampka, krysztalowy-kwiat, ksiezycowa-paproc, sowia-rzodkiewka (w łupach dopiero, gdy roślina
  jest w `data/plants.js`). `MUSHROOMS` — `grzyb:kurka-lampka`, `grzyb:boczniak-swietlik`, `grzyb:podgrzybek`.
- `FOES` (`hp` na poziomie 1, `damage` w połówkach, `speed` kafelki/s, `from`, `weight`): `pylek` „Ćma-pyłek” (2, 1,
  1.6, 1, 50, `group`), `lampion` „Ćma lampionowa” (4, 1, 1, 1, 30, `dims`), `pancerna` „Ćma pancerna” (8, 2, 0.6, 10,
  20, `armor: "front"`), `usypiajaca` „Ćma usypiająca” (5, 1, 1, 20, 15, `sleep: 3`), `cienia` „Ćma cienia” (6, 2, 1.2,
  30, 15, `blink`), `pajak` „Pająk” (2, 1, 0.8, 1, 0, `goat`), `zlota-cma` „Złota ćma” (3, 0, 2.2, 3, 0, `flees: 20`).
  `MOTH_IDS` — z wagą > 0. `FOE_GROWTH = 0.1`, `DAMAGE_STEP = 15`, `MAX_FOES = 12`.
- `foeHp(kind, level, {cozy})` = `max(1, round(hp × (1 + 0.1 × (level − 1))))`; boss: `round(40 × (1 + 0.1 ×
max(0, level − 5)))`, w Trybie Przytulnym × 0,75. `foeDamage(kind, level, {cozy})` = `damage + floor(level / 15)`
  (0 dla złotej ćmy); Tryb Przytulny — `max(1, floor(d / 2))`.
- `BOSS = { name: "Ćma Księżycowa", hp: 40, damage: 2, every: 5, chance: 0.4, pity: 2, phases: [0.66, 0.33], summon:
{3–5}, variants: ["Ćma Księżycowa", "Ćma Słoneczna", "Ćma Tęczowa", "Ćma Gwiezdna"] }`.
- `EVENT_FROM = 3`, `EVENT_CHANCE = 1/3`, `EVENTS` (`EVENT_IDS` — ich identyfikatory; `weight`; `spark` — po wydarzeniu Iskierka): `boss` (0, iskierka),
  `kozka` „Obroń kózkę przed pająkami” (20, `seconds: 45`), `komnata` „Kryształowa komnata” (10, iskierka), `kupiec`
  „Wędrowny kupiec — Kret Wiesław” (10), `zrodelko` „Źródełko” (10, iskierka), `golab` „Zgubiony gołąb pocztowy” (8),
  `zagadka` „Skrzynia-zagadka” (10), `zlota-cma` „Złota ćma” (6), `grzybowy-deszcz` „Grzybowy deszcz” (12, tylko strefa
  `grzybowa`), `tunel` „Zawalony tunel” (8, `skip: 2`), `ciemny` „Ciemny poziom” (8); każde ma `text` (napis u góry
  poziomu, np. „Słychać szelest… pająki!”). `PUZZLE_SYMBOLS = ["ksiezyc", "gwiazda", "lisc", "krysztal"]`.
- `CLASSES` (`hearts`, `damage`, `loot`, `chest`, `ability`, `outfit`, `short`): `wojowniczka` „Wojowniczka” (6, 1, 1,
  1, `huragan`, `helm-garnek`, „więcej serduszek”), `czarodziejka` „Czarodziejka” (3, 1.5, 1, 1, `gwiezdny-deszcz`,
  `czapka-czarodziejki`, „mocne gwiazdki z dystansu”), `poszukiwaczka` „Poszukiwaczka skarbów” (4, 0.8, 1.5, 1.25,
  `nosek`, `kapelusz-poszukiwaczki`, „więcej nagród · bicz”); od 2026-12-03 także trzy klasy premium (rozdz. 9k).
  `ABILITIES`: `huragan` „Huragan skrzydeł” (12 s, promień 1,5), `gwiezdny-deszcz` „Gwiezdny deszcz” (15 s, 6 gwiazdek),
  `nosek` „Nosek do skarbów” (raz na poziom); Orbita, Abordaż, Deszczyk — rozdz. 9k.
- `SLOTS = ["bron", "reka", "stroj", "amulet"]`, `BELT_SIZE = 3`.
- `GEAR` (id → `{ id, slot, name, classes, … }`): bronie startowe (`start: true`) — `bron:patyk` „Patyk z gałęzi”
  (W, P; `kind: "miecz"`, moc 1, zasięg 1), `bron:rozdzka-galazka` „Różdżka z gałązki” (C; moc 1, zasięg 4),
  `bron:bicz-skorzany` „Skórzany bicz” (P; moc 1, zasięg 2, `pull: 3`). Kuźnia (`tier` 1–4: miedziany, srebrny, złoty,
  tęczowy; moc `tier + 1`; cena 300 / 900 / 2500 / 6000 Dziupaków + 5 / 8 / 10 / 12 rud tego poziomu):
  `bron:miecz-<poziom>` „Miedziany miecz”… (W, zasięg 1), `bron:rozdzka-<poziom>` „Miedziana różdżka”… (C, zasięg 4),
  `bron:bicz-<poziom>` „Miedziany bicz”… (P, zasięg 2, `pull: 3`). Za Wypluffki (`premium`): `bron:packa` „Packa na
  muchy” (W, P; `premium: "hits"`, `hits: 10`, `strength: 3`), `bron:miecz-swietlika` „Miecz Świetlika” (W; moc 4,
  `light: 2`, 5 wypraw), `bron:rozdzka-kometa` „Różdżka z kometą” (C; moc 4, `pierce: 2`, 5 wypraw),
  `bron:bicz-kometa` „Bicz z kometą” (P; moc 4, `pull: 3`, `pierce: 2`, 5 wypraw). Druga ręka: `reka:tarcza-lisc`
  (W; `block: 0.25`; 400 + 4 miedzi), `reka:tarcza-kora` (0.4; 1200 + 6 srebra), `reka:tarcza-krysztal` (0.55; 3000 +
  8 złota + 3 błękitne), `reka:ksiega` „Księga zaklęć” (C; `stars: 1`; 1200 + 5 różowych), `reka:latarka` (C, P;
  `light: 2`; 300 + 3 miedzi), `reka:kompas` (P; `compass`; 700 + 3 srebra). Strój: `stroj:pancerz-kora` (W; +1
  serduszko; 500 + 5 miedzi), `stroj:kolczuga` „Kolczuga z łusek” (+2; 1500 + 8 srebra), `stroj:zbroja-krysztalowa`
  (+3; 4000 + 10 złota + 3 kozie), `stroj:szata-mech` (C; `cooldown: 0.1`; 500 + 5 miedzi), `stroj:szata-pajeczyna`
  (0.2; 1500 + 8 srebra), `stroj:szata-gwiezdna` (0.3; 4000 + 10 złota + 3 księżycowe), `stroj:kamizelka` „Kamizelka
  z kieszeniami” (P; `loot: 0.1`; 500 + 5 miedzi), `stroj:kamizelka-kieszonki` „Kamizelka z kieszonkami w kieszeniach”
  (0.2; 1500 + 8 srebra). Amulety (wszystkie klasy, 800 + 2 kryształy, `boss: true` — mogą wypaść ze skrzyni bossa):
  `amulet:kawowe-ziarenko` (`noSleep`), `amulet:piorko` (`speed: 0.2`), `amulet:kozi-dzwoneczek` (`goat: 2`).
  `GEAR_IDS`, `START_GEAR`.
- `POTIONS`: `mikstura:herbatka` „Herbatka z rumianku” (`heal: 2`, 60 Dziupaków), `mikstura:serduszek` „Mikstura
  serduszek” (4, za Wypluffki), `mikstura:wielka` „Wielka mikstura” (`Infinity` — wszystkie, za Wypluffki).
- `SPARK_CHOICES = 3`, `SPARKS` (Iskierki wyprawy; `classes`): `serduszko` (+1 serduszko), `sila` (obrażenia +20%),
  `ruda` (+1 rudy z kamienia z rudą), `mikstura` (+½ serduszka z mikstury), `skrzydla` (szybszy lot), `odnowienie`
  (−20% odnowienia), `skrzynki` (częściej skrzynki), `oczy` (+2 kafelki widzenia) — wszystkie klasy; `tarcza`
  (pierwszy cios na poziomie nie boli — W), `odbicie` (gwiazdka odbija się raz — C), `lasso` (bicz przyciąga z 4 — P).
- `CHEST = { chance: 0.2, ore: {2–4}, crystal: 0.5, pouch: 0.2 }`, `BOSS_CHEST = { ore: {5–8}, crystals: {2–4}, pouch:
40, fossil: 0.3 }`, `GOAT = { hearts: 3, helperFrom: 5 }`, `FAINT_KEEP = 0.5`.
- `canUse(cls, id)` — mikstury: każda klasa; rzeczy: `GEAR[id].classes`. `onlyFor(id)` → `null` (wszystkie klasy) albo
  „Tylko dla Wojowniczki”, „Tylko dla Wojowniczki i Poszukiwaczki”… (dopisek w Skrzyni górniczej).

### 9c.2. Stan kopalni (`sim/mine.js`)

`state.adventure = null` aż do pierwszego użycia; `mineOf(state)` tworzy `{ mine: defaultMine() }`. `defaultMine()`:

```js
{
  unlocked: false, best: 0, runs: 0, bosses: 0, goatsSaved: 0, mothsShooed: 0, earned: 0, lastRunDay: 0,
  pick: 0,                                            // kilof 0–4
  stash: { "bron:patyk": 1, "bron:rozdzka-galazka": 1, "bron:bicz-skorzany": 1 },   // Skrzynia górnicza
  loadouts: { wojowniczka: { bron, reka, stroj, amulet, pas: [null, null, null] }, czarodziejka, poszukiwaczka },
  premium: {},                                        // rzeczy za Wypluffki: wyprawy albo uderzenia
  cls: null,                                          // ostatnio wybrana klasa
  run: null,                                          // wyprawa w toku
  last: null,                                         // wynik ostatniej wyprawy (arkusz po powrocie), `seen`
}
```

Wyprawa (`run`): `{ no, cls, level, hp, loot: { klucz: liczba }, gear: [], fossils: [], moths, bosses, goats,
deepest, bestBefore, boss: { misses }, lastEvent, event: { kind, done, order? } | null, sparks: [], offer: { level,
choices } | null, cleared: { rocks: [], foes: [], chests: [], pickups: [] }, loadout, premiumWeapon, chest, day }`.

- `startWeapon(cls)` — Patyk (W), Różdżka z gałązki (C), Skórzany bicz (P). `defaultLoadout(cls)`.
- `normalizeMine(raw)` / `normalizeAdventure(raw)`: liczby `max(0, floor)`, `pick ≤ 4`, rzeczy startowe zawsze w
  Skrzyni (≥ 1), zestawy — tylko rzeczy właściwego slotu i klasy (inaczej startowa broń / pusto), pas — tylko znane
  mikstury (3 miejsca), `run` z nieznaną klasą → `null`, wydarzenie tylko znane, Iskierki tylko znane, `cleared` —
  liczby całkowite bez powtórek, `chest` > 0 (inaczej 1); nieznane pola zostają.
- `mineOpen(state)` — `unlocked` albo `day ≥ 29` albo ranga ≥ 2 (od K6 zdefiniowana w `sim/economy.js` — razem z kopalnią
  otwiera się Kuźnia i gablota w Stolarni; `sim/mine.js` robi `export { mineOpen }`). `unlockMine(state)` → true przy
  pierwszym otwarciu.

### 9c.3. Ekwipunek i cechy Sówki

- `owns(mine, id)` — rzecz za Wypluffki: `premium[id] > 0`; inne i mikstury: `stash[id] > 0`.
- `equip(state, cls, slot, id, index)` — tylko poza wyprawą (`w-wyprawie`); `pas` z `index` 0–2 (tylko mikstury, które
  są w Skrzyni); slot musi pasować (`zly-slot`), klasa musi móc użyć (`inna-klasa` — np. Miecz Świetlika
  u Czarodziejki), rzecz musi być (`brak-przedmiotu`); `id = null` zdejmuje (broń → startowa).
- `chooseClass(state, cls)` → `{ ok, outfit }` (strój klasy — K3 rysuje go od razu na Sówce).
- Siła Packi na muchy (i Kapcia) = najlepsza moc zwykłej broni tej klasy w Skrzyni (`forgedPower`, min. 1) × `strength`
  (3; rozdz. 9k) — liczy `heroStats`.
- `heroStats(mine, cls, loadout, sparks, buds, meal)` (`buds` — pąki Sowiego Drzewka, od P7 — rozdz. 9zh.3; `meal`
  — danie z Koszyka na drogę, od KU4 — rozdz. 9zv.1) → `{ cls, weapon, maxHp: (serduszka klasy + strój + Iskierka) × 2, damage: moc
× mnożnik klasy × (Siła ? 1,2 : 1), range, pull (Długi bicz → 4), pierce, block, stars (6 + Księga), cooldown: (1 −
strój) × (Świeży oddech ? 0,8 : 1), loot: mnożnik klasy + kamizelka, chest: mnożnik klasy + (Szczęście ? 0,25 : 0),
light: 3 + broń + druga ręka + (Sowie oczy ? 2 : 0), speed: 1 + Piórko + (Lekkie skrzydła ? 0,2 : 0), noSleep, goat,
compass, potionBonus, oreBonus, firstHitFree, bounce, ability }`. Rzeczy, których Sówka nie ma albo innej klasy —
  pomijane (broń → startowa).

### 9c.4. Wyprawa

- `canStartRun(state)` → `kopalnia-zamknieta` / `w-wyprawie` / `juz-dzis` (jedna wyprawa na dzień gry:
  `lastRunDay ≥ day`) / `{ ok: true }`.
- `startRun(state, cls)` („Schodzę!”): zestaw klasy po normalizacji (rzeczy, których już nie ma → startowe), broń za
  Wypluffki na wyprawy traci jedną wyprawę (`premiumWeapon` — działa do końca tej wyprawy, także gdy to była
  ostatnia), `runs + 1`, `lastRunDay = day`, `hp = maxHp`, `bestBefore = best`, zejście na poziom 1 (`descend`).
- `levelKey(state, run, level)` = `farma:<ziarno>:kopalnia:<nr wyprawy>:<poziom>`. `runStats(state)` — `heroStats`
  wyprawy (z bronią za Wypluffki zużytą przy zejściu).
- `rollEvent(run, level, key)` — `createRng(key + ":wydarzenie")`: na poziomie podzielnym przez 5 boss, gdy
  `misses ≥ 2` albo los < 0,4 (wtedy `misses = 0`), inaczej `misses + 1`; potem od poziomu 3 z szansą ⅓ wydarzenie
  ważone wagami spośród dozwolonych w strefie i innych niż `lastEvent`; zagadka dostaje `order` (pomieszane znaki).
- `descend(state)`: z poziomu 0 → 1, inaczej +1 (Zawalony tunel → +2), `deepest`, `best` od razu, nowe wydarzenie
  (`lastEvent`), czyści `cleared` i `offer`, zapamiętuje `chest` (szansa na skrzynkę przy wejściu — Iskierka wybrana na
  poziomie nie zmienia jego układu).

### 9c.5. Generator poziomu

`generateLevel(key, level, event, { chest })` — `createRng(key)`, kolejność losowań stała (ten sam poziom z tego samego
ziarna — test):

1. Rozmiar 11 × 15; od poziomu 20 (bez bossa) z szansą 0,3 — 15 × 21. Start (miejsce pod drabiną z góry) —
   `(floor(w / 2), h − 2)`.
2. Podłoga: boss — arena (elipsa w środku, `rx = (w − 3) / 2`, `ry = (h − 3) / 2`, warunek ≤ 1,05, i korytarz od
   środka do startu); inaczej „pijany górnik”: wycięte 3 × 2 nad startem, kroki (32% w górę, 16% w dół, po 26% w bok)
   do 52% wnętrza, co 60 kroków skok na losową podłogę, potem 2–3 komnaty (±1–2 kafelki). Zostaje tylko podłoga
   osiągalna od startu (`distances` — BFS w 4 kierunkach).
3. Drabina: boss — `(start.x, round(h / 2))`, `hidden: "boss"`, boss `(start.x, max(2, round(h / 2) − 3))`; inaczej
   losowa podłoga w odległości ≥ max(3, 0,6 × najdalszej).
4. Kamienie: liczba `round(podłoga × 0.13)` (komnata — 0.18 i tylko kryształy strefy; boss — 0); od poziomu 5 bez
   wydarzenia z szansą ½ drabina pod zwykłym kamieniem (`ladder: true`, `hidden: "rock"`); Zawalony tunel — zwykłe
   kamienie (`tunnel: true`) dookoła drabiny (8 sąsiadów, poza okolicą startu). Kamienie nie stają w promieniu 1 od
   startu. Na najkrótszej drodze start → drabina (`shortestPath`, bez patrzenia na kamienie) znikają kamienie,
   których nie rozbije stary kilof (`pick > 0`) — do drabiny zawsze da się dojść, rozbijając zwykłe kamienie.
5. Ćmy (bez kózki, komnaty i bossa): `min(12 − 2 − rezerwa, 3 + floor(level / 4))` (rezerwa: 2 w strefie Grzybowej,
   1 przy złotej ćmie), rodzaj ważony z `from ≤ level`, w odległości ≥ 4 od startu; ćmy-pyłki w gromadce (+1–2 obok).
   Strefa Grzybowa (bez kózki, komnaty, bossa): 1–2 wędrujące pająki (`wander`) i 2–4 pajęczyny (`webs`). Złota ćma —
   jedna, ≥ 3 od startu.
6. Skrzynka (bez bossa): szansa `min(0.9, 0.2 × chest)`, ≥ 3 od startu. Grzyby: Grzybowy deszcz 8–12, strefa Grzybowa
   2–4.
7. Wydarzenia: kózka — najbliżej środka (`event.goat`), 3–4 szczeliny przy ścianach ≥ 4 od kózki (`event.cracks`);
   kupiec (2–5 od startu), źródełko, gołąb, zagadka (≥ 3) — `event.spot`; zagadka — `event.order`; Ciemny poziom —
   `dark: true`.

Poziom: `{ key, level, zone: { id, label, index }, w, h, tiles (0 ściana / 1 podłoga), start, ladder: { x, y, hidden
}, rocks: [{ x, y, kind, ladder?, tunnel? }], foes: [{ kind, x, y, wander? }], chests, pickups: [{ x, y, key }], webs,
event, dark }`. Wszystko na podłodze, nic na sobie (poza kamieniem nad drabiną), nic na starcie, ≤ 12 stworzeń.

- `currentLevel(state)` — poziom wyprawy z ziarna + `done` na rozbitych kamieniach, przepędzonych ćmach, otwartych
  skrzynkach i podniesionych grzybach (`run.cleared`), `event.done`, `ladder.open` (`ladderOpen`: zwykła — tak; pod
  kamieniem — po rozbiciu go albo przepędzeniu wszystkich ciem; boss — po wygranej). Po wczytaniu zapisu poziom jest
  ten sam i to, co Sówka na nim zrobiła, zostaje.

### 9c.6. Łupy i wydarzenia

Każdy łup losuje własny `createRng` (`<klucz poziomu>:kamien:<i>`, `:cma:<i>`, `:skrzynka:<i>`, `:boss`, `:zagadka`,
`:iskierki`) — wczytanie zapisu nic nie przelosowuje. Łupy idą do `run.loot` (surowe liczby), skamieniałości do
`run.fossils`, rzeczy ze skrzyni bossa do `run.gear`.

- `breakRock(state, i)` — za twardy na kilof → `za-twardy`; ruda / kryształ: 1 (+1 od strefy Grzybowej, +1 rudy
  z Iskierką „Bogata żyła”, +1 czasem ze złotym i tęczowym kilofem — `PICK_LUCK[pick]`, osobne ziarno
  `${level.key}:kilof:${index}`, więc reszta łupów się nie zmienia; K6); zwykły kamień: bryłka Dziupaków (7%, 2–5 × numer strefy + 1), skamieniałość (1,5%,
  w Bursztynowej 5% i częściej bursztynowe; każda raz — gdy wszystkie są, kryształ strefy), nasiona z kopalni (3%,
  gdy roślina istnieje); Ciemny poziom — × 2. → `{ ok, drops, ladder }` (`ladder` — drabina właśnie się odsłoniła).
- `shooFoe(state, i)` — ćma: licznik `moths`, 10% na rudę strefy; złota ćma: 1–2 `pylek:zloty` i 25 × numer strefy
  Dziupaków; pająk — bez łupu.
- `openChest` — 2–4 rudy strefy, 50% kryształ, 20% sakiewka 10–30 × numer strefy. `pickUp` — grzyb.
- `bossVariant(state)` — co 3. pokonanie następny kolor. `defeatBoss(state)` — `event.done`, skrzynia bossa: 5–8
  najlepszej rudy strefy, 2–4 kryształy, 40 × numer strefy Dziupaków, amulet, którego Sówka nie ma (`gear:`; gdy ma
  wszystkie — 2 kryształy), 30% skamieniałość; `bosses + 1`; Iskierki do wyboru.
- `goatSaved` — 2 najlepsze rudy strefy i kozi kryształ, `goats + 1`; `goatFled` — bez kary. `finishChamber` (komnata)
  i `drinkSpring` (wszystkie serduszka) — Iskierki do wyboru. `deliverPigeon` — 25 × numer strefy Dziupaków
  i serduszko Rangi od razu. `solvePuzzle(state, order)` — zła kolejność → `zla-kolejnosc` (bez kary), dobra: 3–5 rudy,
  1–2 kryształy, 30 × numer strefy Dziupaków.
- Iskierki: `sparkChoices(state)` — 3 z ziarna poziomu, bez posiadanych, tylko dla klasy; `offerSparks`;
  `chooseSpark(state, id)` (Serduszko od razu +2 do `hp`).
- Zdrowie: `hurt(state, amount, { front })` — tarcza zatrzymuje `floor(amount × block)` ciosu z przodu → `{ hp,
fainted }`; `drinkPotion(state, slot)` — zużywa miksturę ze Skrzyni, leczy `heal` (+1 z Iskierką), nie ponad
  `maxHp`; pełne serduszka → `pelne-serduszka`.

### 9c.7. Koniec wyprawy

`lootTotals(state, { keep })` — każdy łup `ceil(ceil(liczba × mnożnik łupów) × keep)` (Poszukiwaczka ×1,5, kamizelka
+0,1 / +0,2). `finishRun(state, { reason: "surface" | "faint", cozy })`: omdlenie bez Trybu Przytulnego — `keep = 0,5`;
Dziupaki → `money`, `stats.earned`, `mine.earned`; reszta → `deliver` (plecak, a gdy pełny — skrzynia w domu); rzeczy
ze skrzyni bossa → Skrzynia górnicza, skamieniałości → `state.fossils` (rzeczy i skamieniałości zostają także po
omdleniu); liczniki `mothsShooed`, `bosses`, `goatsSaved`, `best`; `mine.last = { no, cls, reason, deepest, record,
moths, bosses, goats, loot, places, money, gear, fossils, day, seen: false }`; `run = null` (Iskierki znikają).

### 9c.8. Gracz-symulator kopalni (`sim/mine-bot.js`, `scripts/farma-kopalnia-symulacja.mjs`)

`botRun(state, cls, { cozy, retreat = 0.35, dodge = 0.5, fight = 0.7, maxLevel })` — uproszczony model walki
(do K4): uderzenia `ceil(zdrowie ćmy / obrażenia)` co 0,6 s, ćma atakuje co 2,5 s (`round(uderzenia × 0,6 / 2,5) +
0,5` bez dystansu), unik z szansą `dodge`, dystans chroni (zasięg ≥ 4 — 45%, ≥ 2 — 25%); przepędza 70% ciem (gdy
drabina ukryta — wszystkie), rozbija kamienie, otwiera skrzynki, przechodzi wydarzenia (kózka — 75%), wybiera Iskierki
(`serduszko`, `sila`, `tarcza`, `odbicie`, `lasso`, `mikstura`, `ruda`, `odnowienie`, `skrzynki`), pije mikstury
poniżej połowy serduszek i wraca przy ≤ 35%. Skrypt `node scripts/farma-kopalnia-symulacja.mjs [dni = 30] [farmy = 6]`:
od 29. dnia jedna wyprawa dziennie, przed nią 3 herbatki, po niej zakupy w Kuźni (gdy starcza rudy); obok dochód farmy
z `sim/bot.js`. **Strojenie K1 (2026-12-02, 6 farm, 30 dni):** najgłębiej (mediana) Wojowniczka 16, Czarodziejka 19,
Poszukiwaczka 16; mediana wyprawy 10–12 poziomów; kopalnia ok. 17–19% dochodu farmy (bryłki, sakiewki, sprzedane
kryształy i grzyby). Zmiany względem liczb „na start” z Analizy 9: zdrowie ciem +10% na poziom (było 12%), obrażenia
+½ serduszka co 15 poziomów (było co 10), odrobina złota w strefie Kryształowej, tańsze kryształy i grzyby, mniejsze
sakiewki. Dokładne strojenie — po prawdziwej walce (K4). Strojenie K9 (klasy premium, udział samych Dziupaków) —
rozdz. 9r.8.

## 9d. Grafiki kopalni (etap K2, do akceptacji właściciela)

Obrazek `Uzyte_Grafiki/kopalnia_grafiki_K2.png` (do 2026-12-07 w `Analizy/`; na żądanie, poza repozytorium; skrypt `node scripts/farma-kopalnia-grafiki.cjs` — Chromium
z Playwrighta rysuje te same funkcje co gra; pliki podaje `page.route` z dysku, atlas Sowiego Świata z
`assets/svg/`). Grafiki jeszcze nie są w grze (ekran kopalni — K3). Styl naklejek F3 (`render/art/kit.js`).

### 9d.1. `render/art/mine.js` (jednostki kafelka)

- `ZONE_ART` — kolory stref `{ floor, floor2, wall, top, stone, accent }`: kamienna (`#a08c78`, `#937f6b`, `#5e4a39`,
  `#76604b`, `#9a8a7c`, `#c97b4a`), krysztalowa (`#8a84ad`, `#7e77a2`, `#45486e`, `#585c86`, `#8f8db0`, `#7fd8ff`),
  grzybowa (`#7f906a`, `#73845f`, `#3f4a32`, `#525f42`, `#8b9480`, `#ffb86b`), bursztynowa (`#b58856`, `#a77c4c`,
  `#5f3d26`, `#784e31`, `#a68a6c`, `#f4b942`), lodowa (`#c3dcec`, `#b4d1e4`, `#5f86a6`, `#7aa0be`, `#b9c8d6`,
  `#e8f6ff`), gwiezdna (`#4d4878`, `#443f6d`, `#24204a`, `#33305e`, `#6a6596`, `#fff6c4`). `ORE_COLORS`: miedz
  `#d9824b`, srebro `#dfe6ef`, zloto `#f4c542`, teczowa `rainbow` (gradient `RAINBOW` — `#ff6b6b`, `#ffd43b`,
  `#69db7c`, `#4dabf7`, `#9775fa`), rozowy `#ff9fc4`, blekitny `#7fd8ff`, kozi `#b8f07a`, ksiezycowy `#d9c9ff`.
- `paintFloorTile(context, x, y, zone)` — szachownica dwóch odcieni, 0–2 kamyki z ziarna kafelka (`hash`), gwiazdki
  (gwiezdna), rysy lodu (lodowa). `paintWallTile(context, x, y, zone, { floorBelow, floorAbove, floorLeft, floorRight })`
  — wierzch ściany (`top`) z rysą; nad podłogą przednia ściana (dolne 40%, `wall`, ciemniejszy pasek u stóp, kontur)
  z ozdobą strefy (kryształki, świecący grzybek, bursztyn, sople, gwiazdka); kontur na granicy z podłogą.
  `paintCave(context, level)` — cały poziom z `level.tiles`.
- `crystalCluster(context, cx, cy, size, color)` — 3 graniastosłupy (pochylone −0,35 / 0 / 0,3 rad) z jaśniejszą
  ścianką i połyskiem. `glowMushroom(context, x, y, size, cap)` — poświata, nóżka `#fff6e6`, kapelusz z kropkami.
- `drawRock(context, cx, cy, kind, { zone, crack })` — cień; kryształ: podstawa + `crystalCluster`; inny: głaz (9
  punktów z ziarna) w kolorze `stone`, połysk, przy rudzie 4 błyszczące grudki w kolorze rudy; `crack` 0–1 — 1–3
  linie pęknięć.
- `drawLadderDown(context, cx, cy, { glow })` — rama z desek `#a8743f`, ciemny otwór z gradientem, szczeble
  znikające w głębi (przezroczystość), gwoździki; `glow` — złota poświata (drabina odsłonięta).
  `drawLadderUp(context, cx, cy)` — smuga światła z góry i drabina. `drawChest(context, cx, cy, { boss, open, size })`
  — drewniana (`#c98d5e`, okucia `#8a93a0`) albo bossa (×1,2, `#8a6bd1`, złote okucia, księżyc); otwarta — blask.
  `drawMushroomPickup`, `drawWeb` (8 promieni, 3 pierścienie — wzór, nie tylko kolor), `drawCrack`, `drawSpring`
  (kamienie, woda `#7fd8ff`, para; `used` — bez pary), `drawSymbol` (księżyc, gwiazda, liść, kryształ), `drawMural`
  (tablica z 4 znakami), `drawLetter`.
- Ćmy — `MOTH_ART` (`wing`, `wing2`, `spot`, `body`, `size` + cecha): pylek (`#ffd6e0`, 0,6), lampion (`#ffc27a`,
  0,8, `glow`), pancerna (`#a3acbd`, 0,9, `armor` — płytki i nity), usypiajaca (`#c9b6f0`, 0,8, `sleepy` — zaspane
  oczka, pyłek), cienia (`#4a3a6a`, 0,85, `dark` — żółte oczy, przezroczysta), zlota-cma (`#f4c542`, 0,7, `gold`).
  `drawMoth(context, x, y, kind, { time, warn, flip, scared, reducedMotion, size })` — cień na ziemi, ćma unosi się
  `0,55 × size` (kołysanie), machanie skrzydłami `0,7–1` (bez ruchu — rozłożone), skrzydła dolne i górne z plamką,
  puchaty tułów w paski, główka z oczami (`eye`), policzki, czułki z kulkami; `warn` — poświata i `warnMark`
  (wykrzyknik); `scared` — odlatuje w górę i blednie w chmurce pyłku.
- `drawSpider(context, x, y, { time, flip, scared, reducedMotion, size })` — 8 nóżek (tupot), odwłok `#5b5270`,
  główka `#6d6480`, oczy, policzki.
- `BOSS_ART` (4 kolory): Księżycowa (`#cbbcf3`, brzeg `#9b86e0`, księżyce), Słoneczna (`#ffd27a`, `#ff9d4d`,
  słońca), Tęczowa (gradient, gwiazdki), Gwiezdna (`#3f4a8a`, `#232a5c`, gwiazdki). `drawBossMoth(context, x, y,
{ variant, phase, charge, time, reducedMotion, size = 2.4, scared })` — poświata w fazie 3 i przy `charge`,
  skrzydła z brzegiem i znakami, puszysta kryza (9 kłębków), korona z pierzastych czułków, w fazie 3 — zmarszczone
  brwi. `drawChargeWarning(context, x0, y0, x1, y1)` — przerywana świecąca strzałka na podłodze.
- `drawMole(context, x, y, { size, cart })` — Kret Wiesław (aksamitny `#6b5a6e`, różowy nosek, okularki, łapki) z
  wózkiem (koła, herbatka, latarka, torebka nasion). `drawForge(context, x, y, w, h, { time, open })` — Kuźnia: komin
  z dymkiem, dach `#8a5a3b`, kamienne ściany, szyld „Kuźnia” z kowadłem, palenisko w oknie (gradient ognia), drzwi,
  kowadło. Dach: szczyt `apex` = (x + w/2; y − h − 0,2), okapy (x − 0,2; y − 0,62 h) i (x + w + 0,2; y − 0,62 h);
  `roofAt(px)` — wysokość prawej połaci w punkcie px. **Komin na prawej połaci** (poprawka z 2026-12-20, uwaga
  właściciela: „Komin rysuje się poza dachem. Jest za wysoko. Dym też jest źle ustawiony względem komina.”; wcześniej
  prostokąt (x + 0,72 w; y − h − 0,7) 0,45 × 0,9 wisiał nad dachem): `#9a8a7c` od x + 0,64 w, szerokość 0,42,
  wierzch 0,05 nad szczytem, dół `roofAt(prawa krawędź komina) + 0,15` — rysowany **przed** dachem, więc dół chowa się
  pod połacią; daszek komina `#8a7b6e` 0,54 × 0,16 (0,06 szerszy z każdej strony, kreska `LINE × 0,8`). Dymek — trzy
  obłoczki `#e9e4ee` (alfa 0,55 × (1 − rise), rise = (time × 0,3 + i/3) mod 1) od środka wierzchu komina, 0,2 nad nim,
  w górę o 0,9 i w prawo o 0,3 — **tylko przy otwartej Kuźni** (`open`; zamknięta, z wygaszonym paleniskiem, nie
  dymi). W atlasie grafik: ID 12014 (Kuźnia Kozy Bogny) i 12016 (Kuźnia zamknięta) — opisy z dymkiem i bez niego
  (`Uzyte_Grafiki/sekcje/farma-miasto.js`, `SHOP_TEXT.kuznia`). `forgeApron(context, x, y)` — skórzany fartuch na `npcGoat` (Koza Bogna).

### 9d.2. `render/art/outfits.js` (pudełko Sówki 128 × 128)

Kontur `#3b2f4a`, grubość 4 (jak pliki SVG Sówki). `paintOutfit(context, cls, layer, loadout)`: warstwa `behind` —
peleryna Czarodziejki (`#9b7fe0` z gwiazdkami); `front` — strój z ekwipunku, torba Poszukiwaczki (pasek z prawego
ramienia, torba przy lewym boku), nakrycie głowy, druga ręka (Wojowniczka bez niej — tarcza z liścia) i broń
(domyślnie startowa klasy).

- Hełm-garnek: kopułka `#b8bfc9` (krzywa 38,40 → 90,40), rant `#8a93a0` 33–95 × 38–46, uszka garnka po bokach,
  czerwone piórko `#e8465a` (obrócone 0,45 rad). Czapka Czarodziejki: rondo `#6d4bc4` (64, 36, 44 × 9), szpiczasta
  czapka `#7b58d6` zagięta w prawo do (92, −14) z kulką, złota opaska, gwiazdka i księżyc. Kapelusz Poszukiwaczki
  (w stylu Indiany Jonesa): szerokie wygięte rondo `#8a5a3b` (16 → 112), główka `#a8743f` z wgnieceniem na środku,
  ciemna opaska `#3b2a22`.
- Broń (zaczepiona w (106, 92)): miecz — ostrze w kolorze poziomu (`LEVEL_COLORS`, tęczowy — gradient), jelec
  i rękojeść, Miecz Świetlika — jasne ostrze z poświatą; patyk — gałązka z listkiem; różdżka — patyczek
  (obrót −0,45 rad, prostokąt 5 × 42) z gwiazdką `starShape(0, −38, r 10)`: różdżka z gałązki — brązowy trzonek
  `#8a5a3b` i złota gwiazdka `#f4c542`; kute różdżki (poziom 1–4) — trzonek i gwiazdka w kolorze poziomu
  (`tierFill`, tęczowa — gradient) i biały błysk na trzonku (linia `rgba(255,255,255,0.8)` grubości 1,5 od (−0,8, 8)
  do (−0,8, −26)), więc złota różdżka różni się od różdżki z gałązki; z kometą — brązowy trzonek, różowa gwiazdka
  `#ffb6e1` ze smugą; bicz — rękojeść i rzemień zwinięty w pętle z końcówką (kolor
  poziomu, z kometą — złoty z gwiazdką); Packa — czerwona rączka i żółta siatka.
- Druga ręka (w (22, 92)): tarcza z liścia (zielony liść z nerwem), z kory (słoje), z kryształu (sześciokąt
  `#7fd8ff` z odblaskiem), księga (fioletowa ze złotą gwiazdką), latarka, kompas. Strój: pancerz z kory / kolczuga
  (łuski) / zbroja kryształowa na brzuszku, szaty (mech, pajęczyna, gwiezdna — ze złotymi gwiazdkami) na dole,
  kamizelki z kieszeniami (z kieszonkami).
- `drawOutfit(context, x, y, { cls, layer, loadout, size, state, flipX })` — przekształcenia jak `drawOwl`
  (przesunięcie `offsetY`, obrót, skala, odbicie, potem skala `size / 128` i przesunięcie o (−64, −122 + `body`)).
  Kolejność: `drawOutfit(… "behind")`, `drawOwl`, `drawOutfit(… "front")`.
- `paintGearIcon(context, id)` — ikona rzeczy kopalni w pudełku 128: broń (powiększona ×1,45 wokół (106, 77)), druga
  ręka (×2,2 wokół (22, 92)), strój (×1,5 wokół (64, 94)), amulety (kawowe ziarenko, piórko, kozi dzwoneczek na
  rzemyku), mikstury (herbatka w filiżance z parą, buteleczki z serduszkiem — wielka czerwona); nieznana → `false`.

### 9d.3. Ikony łupów (`render/art/items.js`)

`paintMineLoot(context, info)` (kwadrat jednostkowy; `paintItemIcon` przekazuje do niej `info.mine`
i `skamienialosc:*`): ruda — 3 błyszczące grudki w kolorze rudy (tęczowa — gradient); kryształ — `crystalCluster`;
grzyb — `glowMushroom` (kurka `#ffb347`, boczniak `#bfe6ff`, podgrzybek `#a8743f`); złoty pyłek — złoty woreczek
z iskierkami; skamieniałość — kamień z odciśniętą spiralą albo (bursztynowa) kropla bursztynu z cieniem w środku.

## 9e. Kopalnia w grze (etap K3)

Kopalnia jest w normalnej grze od 2026-12-03 (decyzja właściciela: „Nie rób testowych linków. Wrzucaj od razu do
normalnej gry na Main. Będę testować na żywo.” — wcześniej przez chwilę była za flagą `?kopalnia=1`, usuniętą tego
samego dnia): brama do Lasu zawsze prowadzi do kopalni. Do etapu K4 nie ma walki: stuknięta ćma odlatuje od razu (`shooFoe`), boss —
`defeatBoss`, kózka — `goatSaved`, a Sówka nie traci serduszek.

### 9e.1. Sceny (`world/mine-scene.js`)

- `LOBBY` — Przedsionek 9 × 11 (podłoga w rzędach 1–9 i kolumnach 1–7): `entry` (4, 8), drabina na powierzchnię
  `up` (4, 9), drabina w dół `ladder` (4, 2), Skrzynia górnicza `stash` (2, 4), ognisko `fire` (6, 4), tablica
  rekordów `board` (6, 7). `lobbyScene()` → `{ id: "przedsionek", kind: "przedsionek", mine: true, w, h, tiles,
entry, start: up, ladder (open), stash, fire, board, zone: kamienna, rocks/foes/chests/pickups/webs: [], event: null,
version: "przedsionek", areas: {}, slots/buildings/objects/trees: [] }`.
- `levelScene(state)` — `currentLevel` (sim/mine.js) + te same pola sceny (`kind: "kopalnia"`, `id:
"kopalnia:<klucz poziomu>"`, `entry` = start) i `version` = klucz | rozbite kamienie | przepędzone ćmy | skrzynki |
  grzyby | drabina | wydarzenie (np. `…|0110|10|0||1|0`); bez wyprawy (albo na poziomie 0) — `null`.
- `mineSpotAt(scene, x, y)` → `null` (poza mapą) | `wall` | `ladderUp` (start) | Przedsionek: `ladderDown`, `stash`,
  `fire`, `board` | poziom: `rock` (z `index`, nierozbity), `ladderDown` (otwarta drabina), `mineChest` (`index`,
  `done`), `pickup` (`index`), `goat` (kózka w wydarzeniu, póki nieuratowana), `eventSpot` (`event`) | `ground`.
  `mineWalkable(spot)` — `ground`, `pickup`, `ladderUp`. `foeAt(scene, x, y, { near })` — nieprzepędzona ćma na
  kafelku, a z `near` także na sąsiednim (najbliższa; palec jest gruby). `bossAt(scene, x, y)` — kafelki pod bossem
  (±1 w poziomie, od `boss.y` do `boss.y + 3`).
- `world/tilemap.js`: `spotAt` dla scen z `mine` oddaje `mineSpotAt`, `walkable` — `mineWalkable`, `pestAt` — `null`
  (w kopalni nie ma gołębi ani dzików). Lądowanie, `standTile`, `nearestLandable`, droga przeciągnięcia i klawiatura
  działają więc w kopalni bez zmian.

### 9e.2. Rysowanie (`render/mine.js`, `render/world.js`)

- `paintMineScene(context, scene)` — tło z pamięci: `paintCave` (strefa poziomu; Przedsionek — kamienna), pajęczyny,
  szczeliny, drabina w górę na starcie; Przedsionek: drabina w dół z poświatą 0,6, Skrzynia górnicza (×1,15),
  tablica rekordów; poziom: otwarta drabina w dół, potem (rzędami z góry) kamienie, skrzynki (otwarte / zamknięte),
  grzyby, źródełko i skrzynia zagadki.
- `drawMineActors(context, scene, { time, reducedMotion, scared, hits, atlas })` — co klatkę: Przedsionek — ognisko
  (`drawCampfire`, migotanie); poziom — kamienie z pęknięciami (`hits`: indeks → 0–1), Kret Wiesław, gołąb z listem,
  kózka (`kozka-tarcza` z atlasu — dodana do `FARMA_SPRITES`), ćmy i pająki (`scared`: indeks → 0–1 — odlatują
  i bledną), boss (`"boss"` w `scared`).
- `drawMineDarkness(context, scene, owl, rect, light)` — poza Przedsionkiem: gradient od `0,6 × r` do `2,2 × r`
  (`r = light`, Ciemny poziom — `max(1,5; light − 1,5)` i ciemniej: 0,82 zamiast 0,6).
- `render/world.js`: klucz tła z pamięci zawiera `scene.version`, tło sceny kopalni maluje `paintMineScene`; poza
  mapą — `#1d1724`; zamiast szkodników `drawMineActors`; po Sówce — `drawMineDarkness`; bez pogody (`"wnetrze"`).
  `drawOwlOnMap(owl, animator, cosmetic, outfit)` — z `outfit` rysuje strój klasy (`drawOutfit` — warstwa `behind`,
  Sówka, warstwa `front`, ta sama poza). `draw({ …, mine })` — `mine: { outfit, light, scared, hits }`.
- `render/items.js`: `gearCanvas(id, px)` — ikona rzeczy kopalni (`paintGearIcon` w skali 1/128) z pamięci.
- `render/art/mine.js` (dopisane): `drawCampfire(context, cx, cy, { time })` (poświata, krąg 7 kamieni, polana,
  płomień `#ff9d4d` z jasnym środkiem, migotanie ±6%), `drawRecordBoard(context, cx, cy)` (deska z gwiazdką).

### 9e.3. Arkusze (`ui/mine-sheets.js`)

`createMineSheets(ctx)` (okna przez `sheets.show` — jedno naraz; `ui/sheets.js` eksportuje `el`, `button`,
`finishRow`, `picture`). `shared/ui/modal.js` przyjmuje w akcjach `disabled` i `data` (atrybuty `data-*`).

- `lobby()` — „Przedsionek · poziom 0”: notka „Rekord: −N · Wypraw: N…”, trzy karty klas (`data-mine-class`,
  `aria-pressed`, ikona (od P9 — `classIcon`: tarcza / różdżka / kompas), nazwa, serduszka (`heartsRow`), opis; wybrana — złota ramka `.is-chosen`; stuknięcie →
  `chooseClass`, Sówka zakłada strój), cechy wybranej klasy (serduszka, obrażenia, zasięg, przyciąganie), sloty
  `data-mine-slot` (broń, druga ręka, strój, amulet, pas 0–2) z ikoną, nazwą i „Zmień” (`data-mine-change`); gdy
  nie można zejść — powód (np. „Lampy w kopalni ładują się do rana…”). Akcje: „Na farmę” (`data-mine-leave`),
  „Schodzę! ↓” (`data-mine-go`; bez klasy — „Najpierw wybierz klasę”, nieaktywne bez klasy albo gdy `canStartRun`
  odmawia).
- `pickFor(cls, slot, index)` — „Skrzynia górnicza · <slot>”: rzeczy ze Skrzyni dla slotu (pas — mikstury), najpierw
  tej klasy; wiersz `data-mine-item` z ikoną, nazwą i opisem (zostałe wyprawy / uderzenia, liczba mikstur albo „Tylko
  dla …” — `.is-locked`, przycisk „Nie” nieaktywny), „Załóż” (`data-mine-wear`); pusto — „W Skrzyni górniczej nie ma
  jeszcze takich rzeczy — kupisz je w Kuźni w Sowiogrodzie.”. Akcje: „Zdejmij”, „Wróć”.
- `surface()` — „Wracasz na powierzchnię?” + „Łupy z wyprawy zostają. Następna wyprawa zacznie się od poziomu 0.”;
  „Zostaję”, „Wracam ↑” (`data-mine-surface`).
- `result(last)` — „Wynik wyprawy”: „Wyprawa nr N · najgłębiej: −D (rekord!)” (`data-mine-deepest`), przy omdleniu
  zdanie o kózce-ratowniczce, wiersze: Dziupaki („do sakiewki”), łupy z ikonami (`data-mine-loot`, „do plecaka” / „do
  skrzyni w domu”), rzeczy („do Skrzyni górniczej”), skamieniałości („do gabloty”); pusto — „Tym razem bez łupów.”;
  notka z ćmami, bossami i kózkami; „Do domu” (`data-mine-home`).
- `sparks(choices)` — „Iskierka wyprawy”: 3 wiersze (`data-spark`) z iskierką (`sparkleIcon`, od P9), nazwą, opisem i „Biorę” (`data-spark-take`).

### 9e.4. Gra (`main.js`)

- Brama do Lasu (`actAt`, spot `gate`) → `enterMine()`: zamknięta (`mineOpen` — przed 29. dniem i Rangą 2) —
  komunikat „Kopalnia jest jeszcze zamknięta — Wujek Roman napisze, kiedy można (po pierwszej porze roku albo od
  Rangi 2).”; pierwsze wejście (`unlockMine`) — „Stara kopalnia Wujka Romana! Wujek zostawił Sówce klucz i swój stary
  kilof.”; wyprawa w toku — `showLevel()`; inaczej Przedsionek (Sówka na `LOBBY.entry`) i arkusz `lobby()`.
- `showLevel()` — scena poziomu, czyści uderzenia i przepędzane ćmy, Sówka na starcie, zmiana sceny (kamera,
  ściemnienie, muzyka), napis wydarzenia (`EVENTS[kind].text`), czekające Iskierki → arkusz. `rebuildLevel()` — nowa
  scena po czynności. `leaveMine()` — farma, Sówka przed bramą (`standTile(FARM, …, gateX, fenceY)`).
- `mineStart(cls)` — `startRun`, odgłos `drabina`, zapis od razu, `showLevel`. `mineSurface({ reason })` — odgłos
  `powierzchnia` (omdlenie — `omdlenie`), `finishRun` (Tryb Przytulny z ustawień), zapis od razu, `leaveMine`, arkusz
  wyniku.
- Stuknięcie (`tapTile` → `mineTap(x, y)`; Spacja — kafelek przed Sówką, gdy jest tam coś poza podłogą): ćma (na
  kafelku albo obok — tylko gdy stuknięto podłogę albo grzyb) albo boss — Sówka podlatuje obok i ją przepędza
  (`hu-hu` i `szelest`, cząsteczki, łupy, „Wszystkie ćmy przepędzone — drabina w dół wysunęła się z ziemi!”); podłoga / grzyb /
  drabina w górę — przelot na kafelek; reszta — `standTile` obok. Po wylądowaniu `mineAct`: drabina w górę —
  Przedsionek: farma, poziom: `surface()`; drabina w dół — Przedsionek: `lobby()`, poziom: `descend`, zapis od razu,
  `showLevel`; Skrzynia górnicza i tablica — `lobby()`; ognisko — „Ognisko Wujka Romana — przy nim zawsze ciepło
  i jasno.”; kamień — `hitRock`; skrzynka — `openChest`; grzyb — `pickUp`; kózka — `goatSaved`; miejsce wydarzenia —
  `eventAct` (źródełko — `drinkSpring` i Iskierki, gołąb — `deliverPigeon`, kupiec i zagadka — zapowiedź „już
  niedługo” — K5).
- `hitRock(index)` — za twardy na kilof — powód `za-twardy`; inaczej uderzenie (odgłos z `rockSounds` — rozdz. 9p.3,
  grudki): licznik
  `mineUi.hits` aż do `rockHits(kamień, kilof)`, potem `breakRock`, komunikat łupów („+1 Ruda miedzi, +12
  Dziupaków…” — `lootToast`), „Pod kamieniem była drabina w dół!”; Kryształowa komnata po rozbiciu wszystkich
  kryształów — `finishChamber` i Iskierki.
- Nagłówek kopalni (`refreshMineHud`, w `refresh`): `data-scene="kopalnia"` na `.farma` (CSS chowa dzień, Dziupaki,
  mapę), `[data-mine-hud]` z ↑ (`data-mine-up`: Przedsionek — farma, poziom — `surface()`), serduszkami
  (`aria-label` „Serduszka: X z Y”; od P9 rysowane serduszka `heartsRow` — pełne, połówka, puste), poziomem („Poziom 0” albo „−N”, `data-mine-level`) i łupami
  (klejnot `gemIcon` i `b[data-mine-loot-count]` z liczbą — suma łupów po mnożniku, bez Dziupaków); pasek narzędzi ukryty; podpowiedź: Przedsionek — „Stuknij
  Skrzynię górniczą — klasa i ekwipunek. Drabina u góry — „Schodzę!”, drabina na dole — na farmę.”, poziom — „Stuknij
  kamień — kilof. Ćmę — przepędzisz ją. Drabina w dół — następny poziom. ↑ — na powierzchnię.”.
- Klatka: przepędzane ćmy bledną przez ok. 0,7 s (`+1,5 × dt`), w kopalni zawsze animacja otoczenia (ćmy, ognisko),
  bez wieczoru (`evening` 0). Strój: `mineOutfit()` (klasa i zestaw wyprawy, w Przedsionku — wybrana klasa);
  dodatek z Garderoby w kopalni ze strojem — tylko okulary, szalik, plecak, kokardka, muszka, bąbelki (decyzja 8).
  Muzyka: od K7 własne motywy kopalni — `MINE_MUSIC` i `musicName()` (rozdz. 9p); do K7 grała tu melodia domu.
- Haki testowe (`window.SowiaFarma`): `mine()` (kopia `adventure.mine`), `mineScene()` (rodzaj, wymiary,
  start, drabina, skrzynia, kamienie, ćmy, skrzynki, grzyby, wydarzenie), `enterMine()`, `mineStart(cls)`,
  `mineSurface()`.
- Wyprawa w toku zapisuje się przy „Schodzę!”, każdej drabinie w dół i powrocie (zapis od razu) oraz zwykłym zapisem
  (co ok. 30 s, przy wyjściu); po ponownym otwarciu gry Sówka jest na farmie, a brama prowadzi na ten sam poziom.

## 9f. Walka w kopalni (etap K4)

Od K4 ćmy latają i atakują, a Sówka walczy bronią swojej klasy (Analiza 9, rozdz. 4). Przeciwnicy nie giną — ćma bez
sił odlatuje w chmurce pyłku (łupy: `shooFoe`). Boss, obrona kózki, kupiec i zagadka — rozdz. 9i (etap K5).

### 9f.1. Krok walki (`sim/combat.js`)

- `COMBAT`: `aggro` 4,5 (ćma zauważa Sówkę), `keep` 0,75 (podlatuje tak blisko), `reach` 1,05 (uderza z tej
  odległości), `windup` 0,85 s (świeci przed atakiem — czas na unik), `cooldown` 2,2 s (przerwa po ataku, / szybkość
  ćmy, min. 0,6), `invuln` 1 s (po ranie Sówka bezpieczna), `hitEvery` 0,5 s (atak Sówki), `starSpeed` 11 kafelków/s,
  `sleep` 3 s (ćma usypiająca), `blinkEvery` 4 s (ćma cienia), `armor` 0,5 (pancerna od gwiazdek), `radius` 0,45
  (trafienie gwiazdką).
- `createCombat(level, stats, { cozy })` — ćmy poziomu bez przepędzonych: `{ index, kind, x, y (środek kafelka), homeX,
homeY, hp = max = foeHp(kind, poziom, cozy), state: "idle" (złota ćma — "flee"), t, cd (0,6–1,6 s), blink, phase,
facing, gone, life (złota ćma — 20 s), wx, wy }` z `createRng(<klucz poziomu>:walka)`; walka: `{ foes, stars: [],
time, target: −1, attackCd, abilityCd, nosek (od P7 liczba użyć „raz na poziom”, start 0), invuln, slow, firstHitFree (Iskierka „Twarda skorupka”), cozy, level }`.
- `stepCombat(combat, dt, owl { x, y, facing }, { isFloor })` → zdarzenia. Każda ćma: pająk — wędruje między losowymi
  punktami (±1,5 od domu, 0,6 × szybkość); złota ćma — ucieka od Sówki (zygzak), po 20 s `escaped`; `idle` — krąży
  wokół domu (0,35 × 0,25, pół szybkości), Sówka bliżej niż `aggro` → `chase`; `chase` — ćma cienia co 4 s przeskakuje
  1,4 kafelka od Sówki (gdy dalej niż 1,5), dalej niż 1,6 × `aggro` → `idle`, zygzakiem (sin(4t + faza) × 0,6 w bok)
  do odległości `keep`; w `reach` i bez przerwy → `wind` (`warn`); `wind` — po `windup`: przerwa, a gdy Sówka dalej
  w `reach` + 0,3 i bez `invuln` → `hurt { amount: foeDamage (Twarda skorupka — 0 raz na poziom), kind, index, front
(ćma po stronie, w którą patrzy Sówka), sleep }` i `invuln`. Ćmy nie wchodzą w ściany (`isFloor` osobno w x i y).
  Gwiazdki: lot `starSpeed`, ściana — znika (Odbita gwiazdka — raz odbija), trafia ćmy w `radius` (każdą raz), `pierce`.
  Trafienie: `hit { index, amount }`, ćma bez sił → `gone`, `shooed { index, kind }`, cel czyszczony.
- `foeOf(combat, index)`, `foeNear(combat, x, y, radius = 0,8)` (odległość do ćmy i do jej cienia − 0,35), `inReach` (od
  środka do środka ≤ zasięg + 0,35).
- `owlAttack(combat, index, owl, stats)` → `brak` / `odnowienie` / `daleko` albo `{ ok, events }`: zasięg ≥ 4 —
  gwiazdka (`ranged: true`, obrażenia `stats.damage`, `pierce`, `bounce`, zasięg + 1); inaczej od razu; `pierce` > 1 —
  druga ćma do 1,5 kafelka za pierwszą. Pancerna od gwiazdek — połowa.
- `useAbility(combat, owl, stats)` — Huragan skrzydeł: obrażenia ×2 ćmom w promieniu 1,5 (+ `stats.radius` — pąk
  „Szeroki huragan”, P7); Gwiezdny deszcz: `stats.stars`
  trafień w ćmy (bez pająków) do 6 kafelków, najbliższe pierwsze (po kolei, w kółko); odnowienie `cooldown × stats.cooldown`;
  Nosek do skarbów — raz na poziom (`nosek`). `abilityLeft` — sekundy (Nosek użyty — Infinity).

### 9f.2. W grze (`main.js`, `render/`)

- Poziom: `fight = createCombat(scena, runStats, { cozy })` w `showLevel`; Przedsionek i farma — `null`.
- Klatka (nie w pauzie, nie przy otwartym arkuszu): `owl.update(dt × owlSpeed())` — `stats.speed` (Piórko, Lekkie
  skrzydła) × 0,5 po ćmie usypiającej × 0,6 na pajęczynie; `mineFightStep(dt)` — `stepCombat`, potem atak ciągły na cel
  (`tryAttack` — w zasięgu, broń gotowa, Sówka stoi; zwrot do celu `owl.face`), a cel za daleko — `approach` (co
  najmniej 0,4 s przerwy: lądowanie na wolnym kafelku na odległość `max(0,6, zasięg − 0,4)` od ćmy). Pierścień
  umiejętności odświeża się 4 razy na sekundę. W kopalni klatki zawsze w pełnej płynności (`busy`).
- Stuknięcie (`mineTap`): punkt świata palca (`lastTapWorld` z `view.toWorld`) → `foeNear` → `engage(index)` (cel,
  atak albo podlot); stuknięcie podłogi i przeciągnięcie czyszczą cel (unik). Spacja — najbliższa ćma w zasięgu + 1,2.
- `handleFight(events)`: `hurt` — `hurt(state, amount, { front })` (tarcza z przodu), odgłos, usypiająca → `slow` 3 s
  (bez Kawowego ziarenka) i komunikat, serduszka w nagłówku, omdlenie → „Sówka zemdlała… Kózka-ratowniczka wynosi ją na
  powierzchnię.” i `mineSurface({ reason: "faint" })`; 0 obrażeń — „Twarda skorupka — ten cios nie bolał!”; `hit` —
  cząsteczki; `shooed` — `shooFoe` (łupy, drabina), chmurka pyłku, nowa scena; `escaped` — „Złota ćma odleciała…”;
  `nosek` — przez 8 s złote iskierki nad drabiną (także ukrytą) i skrzynkami.
- Pasek walki `[data-mine-bar]` (zamiast paska narzędzi, tylko na poziomie): 3 przyciski mikstur `[data-potion="0–2"]`
  (ikona z pasa, liczba w Skrzyni, nieaktywny bez mikstury; `drinkPotion` — „Glug! Serduszka wracają.” albo powód),
  przycisk umiejętności `[data-ability]` (od P9 rysunek `abilityIcon`: wir / spadająca gwiazda / lupa; pierścień `--cd`, nieaktywny w odnowieniu). Klawisze: 1–3 —
  mikstury, Q — umiejętność.
- Rysowanie: `drawMineActors(…, { fight, nose })` — ćmy z położeń walki (`foe.y + 0,35` — ziemia), świecące (`wind`)
  z wykrzyknikiem, przepędzone — odlatują; gwiazdki — `drawStarShot` (złota gwiazdka ze smugą), Nosek — `warnSparkle`;
  Sówka po ranie miga (`blink` — przezroczystość 0,45 co 0,1 s).
- Haki: `mineFight()`, `mineStep(s)` (kroki 1/30 s: Sówka i walka — przy `hold(true)` świat stoi i testy liczą same),
  `mineEngage(index)`, `mineAbility()`, `minePotion(slot)`, `mineGive(id, liczba)`, `mineSetHp(hp)`. Od K7 `mineStep`
  na końcu woła `syncMusic()` (muzyka według nastroju walki bez ruszania zegara świata), a `musicFor()` podaje nazwę
  melodii wybranej dla bieżącego miejsca (rozdz. 9p.4).
- `world/owl-controller.js`: `face(direction)` — zwrot bez ruchu.

## 9g. Ozdoby z Przytulnego Gniazdka — farma, szklarnia, Sowiogród (etap F12)

Uwaga właściciela z 2026-12-03: „Dodaj więcej elementów customizacyjnych na farmie, szklarni i w mieście.”

- `DECOR` (data/items.js) — nowe ozdoby (`slot`, `name`, `price`, `cozy: 0`, `place`): farma — `plot:bialy`,
  `plot:niebieski`, `plot:rozowy` (450), `skrzynka:czerwona` (250), `skrzynka:sowa` (600), `lawka:drewniana` (500),
  `karmnik:sikorki` (350), `plac:fontanna` (2500), `plac:posag` (1800), `hustawka:drzewo` (700),
  `girlanda:swiatla` (800), `rabatka:kwiaty` (400), `wycieraczka:sowa` (150), `choragiewki:farma` (500); szklarnia —
  `rama:mietowa`, `rama:rozowa` (600), `rama:zlota` (1500), `lampki:szklarnia` (500), `podloga:deski`,
  `podloga:kafelki` (700), `tabliczka:szklarnia` (200), `zegar:szklarnia` (400); Sowiogród (`place: "miasto"`) —
  `donice:rozowe`, `donice:niebieskie`, `donice:zolte` (500), `choragiewki-miasto:kolorowe` (900), `lawka-port:sowka`
  (700), `latarnie:kwiaty` (1200). `DECOR_SLOTS` — dopisane sloty (plot, skrzynka, lawka, karmnik, plac, hustawka,
  girlanda, rabatka, wycieraczka, choragiewki, rama, lampki, podloga, tabliczka, zegar, donice, choragiewki-miasto,
  lawka-port, latarnie). `DECOR_PLACES` — `{ dom: "W domu", farma: "Na farmie", szklarnia: "W szklarni", miasto: "W
Sowiogrodzie" }`.
- Stan: `defaultState` — wszystkie sloty `null` (łóżko — `spanie:lozko`); `loadState` jak dotąd (tylko posiadane
  ozdoby właściwego slotu). `clearDecor(state, slot)` (sim/economy.js) — chowa ozdobę (`null`; łóżka nie).
- Gniazdko (`ui/sheets.js`, `store`): ozdoby w grupach z nagłówkiem `li.farma-shop-group` (`data-decor-group` — dom,
  farma, szklarnia, miasto), przycisk „Kup” / „Ustaw” / „Zdejmij” (ozdoba ustawiona; łóżko — nieaktywny), komunikat
  „<nazwa> na farmie / w szklarni / w Sowiogrodzie / w domu!” albo „<nazwa> — schowane.”.
- Rysowanie (`render/art/decor.js`): `FENCE_COLORS` (`#fffaf2`, `#8ec5f0`, `#ffc2d2` — `drawFence`, płoty drewniane),
  `FRAME_COLORS` (`#a6e8c9`, `#ffc2d2`, `#f4c542` — rama w `drawGreenhouse` na farmie; złota — gwiazdka na szczycie),
  `MAILBOX_COLORS` (czerwona `#e8465a`; sówka — `owlMailbox`: brązowa sowa na słupku, uszka, oczy, dziobek, szczelina,
  chorągiewka listu), `TOWN_BOX_COLORS` (kolory kwiatów w donicach ulicy poza zimą). `drawFarmDecor`: chorągiewki
  nad ścieżką (`bunting` 0,3 → szerokość − 0,3 na rzędzie ścieżki + 0,05), girlanda świateł na płocie (`lightString`
  co 2 kafelki, bez bramy), ławka (2,1; 20,85), wycieraczka pod drzwiami domu, karmnik na drzewie (0, 23), huśtawka
  (17,5; 16,75 — pod drzewem 17, 15), rabatka (kolumna 10, rzędy 17–19), fontanna z sówką / posąg / wagonik (od Z2 —
  17,9; 20,95, przy prawym dolnym rogu szklarni, przed Zagrodą; wcześniej 19,5; 19,95 — tam stoi teraz Zagroda),
  tabliczka „Szklarnia Sówki” przy szklarni. Rysunki ozdób farmy (wołane z `render/ground.js`): `birdFeeder` (karmnik
  na pniu), `fountain` (fontanna z sówką, `time` — krople), `owlStatue` (posąg sowy na cokole), `doorMat`
  (wycieraczka z sówką), `signBoard(context, x, y, text, width = 1,3)` (tabliczka na słupku), `goldStar` (złota
  gwiazdka na ramie szklarni). Wnętrze szklarni (`render/interior.js`): podłoga `floorPattern` (deski
  `#e0b886` w rzędach po ⅓ kafelka albo kratka `#fffaf2` / `#a6e8c9` co ½), lampki pod dachem (`lightString` co 2
  kafelki na 0,45), zegar na szybie (`wallClock`). Ulica (`render/town.js`): kosze kwiatów na latarniach (`lampBasket`),
  ławka na pomoście (`bench`), chorągiewki między latarniami (gdy nie ma festynu), kolory kwiatów w donicach.
- Klucz tła z pamięci (`render/world.js`) — wszystkie sloty `DECOR_SLOTS` (zamiast wyliczanych ręcznie).
- **Zmiana w F13 (rozdz. 9h):** `plac:fontanna`, `skrzynka:sowa` i `girlanda:swiatla` są od F13 w Sowim Butiku,
  a `plac:posag` i `rama:zlota` — nagrodami z wypraw (`price: null`); reszta ozdób F12 zostaje za Dziupaki.

## 9h. Balans ozdób — Dziupaki, nagrody z wypraw, Sowi Butik (etap F13)

Uwaga właściciela z 2026-12-03 (dosłownie): „Zrób tak, żeby był balans w ozdobach. Część jako nagrody za walkę, część
za Dziupaki a część za Wypluffki. Wędrowni NPC (którzy mają być dodani później) też mogą sprzedawać unikatowe
przedmioty kosmetyczne.”

**Dane (`data/items.js`).** Każda ozdoba `DECOR` ma źródło `source` (brak pola = `"dziupaki"`):

| Źródło      | Ozdoby                                                                                                                                                         | Liczba |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -----: |
| `dziupaki`  | meble, tapety i dywany F8, dachy, ścieżki, latarenki, wiatraczki, budka i 23 ozdoby F12 (łóżko — darmowe)                                                      |     42 |
| `walka`     | `latarenki:cmy`, `dywan:ksiezycowy`, `plac:posag`, `lampa:krysztal`, `tapeta:krysztalki`, `rama:zlota`, `plac:wagonik`, `plot:krysztalowy`, `donice:krysztaly` |      9 |
| `wypluffki` | `spanie:galaz-zlota`, `tapeta:galaktyka`, `dywan:teczowy`, `dach:grzybek`, `plot:teczowy`, `skrzynka:sowa`, `plac:fontanna`, `girlanda:swiatla`                |      8 |
| `wedrowiec` | 11 ozdób wędrownych kupców z kramów na Placu wędrowców (P5b-2, rozdz. 9zd)                                                                                     |     11 |
| `przyjazn`  | `spanie:hamak-chmurka` (od Oli), `konewka:zlota` (od Poli), od P5c-2 — 5 ozdób wędrownych gości (rozdz. 9zf); listem za 10 kwiatków                            |      7 |

- Ozdoby spoza Dziupaków mają `price: null`. Ozdoba z wypraw ma `reward` (`{ from: "boss" | "zagadka" | "kozka" }`
  albo `{ from: "rekord", depth }`), ozdoba z Butiku — `butik` (identyfikator rzeczy w `shared/meta/wypluffki.js`).
- Nowe ozdoby F13 (`name`, `cozy`, `place`): dom — `spanie:galaz-zlota` „Gałąź ze złotymi liśćmi” (3),
  `tapeta:krysztalki` „Tapeta w kryształki” (3), `tapeta:galaktyka` „Tapeta-galaktyka” (3), `dywan:ksiezycowy`
  „Księżycowy dywan z ćmą” (3), `dywan:teczowy` „Tęczowy dywan” (2), `lampa:krysztal` „Kryształowa lampa” (4);
  farma — `dach:grzybek` „Dach-grzybek”, `latarenki:cmy` „Latarenki-ćmy przy ścieżce”, `plot:krysztalowy`
  „Kryształowy płotek”, `plot:teczowy` „Tęczowy płotek”, `plac:wagonik` „Wagonik z kryształami”; Sowiogród —
  `donice:krysztaly` „Kryształy w donicach Sowiogrodu” (ozdoby poza domem — `cozy: 0`).
- **Przytulność bez przewagi:** ozdoba z Butiku ma najwyżej tyle punktów Przytulności, co najlepsza ozdoba za Dziupaki
  w tym samym slocie; nagroda z wypraw — najwyżej o 1 więcej (test `farma-ozdoby`).
- `DECOR_SOURCES` — podpisy: „Za Dziupaki”, „Nagroda z wypraw”, „Z Sowiego Butiku (Wypluffki)”, „Od wędrownych
  kupców”, od P4b-2b „Nagroda za przyjaźń”. `decorSource(key)` — źródło ozdoby. `DECOR_REWARDS` — kolejność nagród: `boss` — `latarenki:cmy`,
  `dywan:ksiezycowy`, `plac:posag` (1., 2. i 3. zwycięstwo nad bossem); `zagadka` — `lampa:krysztal`,
  `tapeta:krysztalki`, `rama:zlota`; `kozka` — `plac:wagonik`; `rekord` — `plot:krysztalowy` (10. poziom),
  `donice:krysztaly` (20.). `rewardHint(key)` — „pokonaj Ćmę Księżycową”, „otwórz skrzynię-zagadkę”, „uratuj kózkę
  przed pająkami”, „zejdź na N. poziom wypraw”. `DECOR_BUTIK` — identyfikator w Butiku → klucz ozdoby.

**Logika (`sim/economy.js`, `sim/mine.js`).**

- `shopOffers(state, "gniazdko")` — wszystkie ozdoby (bez darmowego łóżka) posortowane po miejscach w kolejności
  `DECOR_PLACES` (dom, farma, szklarnia, Sowiogród); oferta ma `source`, a `price` tylko za Dziupaki. Ozdoby
  `wedrowiec` — od P5b-2 wszystkie, bez ceny, z podpowiedzią (`rewardHint`), na czyim kramie są (wcześniej — tylko
  posiadane). `buy` ozdoby spoza Dziupaków → `{ ok: false, reason: "nie-na-sprzedaz" }`.
- `awardDecor(state, from)` — pierwsza nieposiadana ozdoba z `DECOR_REWARDS[from]` od razu do `state.decor.owned`
  (nie przepada przy omdleniu, nie jest ustawiana); gdy Sówka ma wszystkie — `null`.
- `awardDepthDecor(state, best)` — wszystkie ozdoby za rekord z `depth ≤ best`, których nie ma (lista kluczy).
- `claimButikDecor(state, ids)` — ozdoby z `butik` z listy `ids`, których farma nie ma (lista dopisanych).
- `descend` woła `awardDepthDecor(state, mine.best)` po zapisaniu rekordu i zwraca `decor` (lista; działa też dla
  rekordów sprzed F13 — przy najbliższym zejściu); `defeatBoss` zwraca `decor: awardDecor(state, "boss")`,
  `goatSaved` — `awardDecor(state, "kozka")`, `solvePuzzle` (dobra kolejność) — `awardDecor(state, "zagadka")`.

**W grze (`main.js`, `ui/sheets.js`).**

- `decorToast(key, from)` — „<from>Nowa ozdoba: <nazwa>! Ustawisz ją w Przytulnym Gniazdku w Sowiogrodzie.”; po
  bossie, uratowanej kózce i zejściu z rekordem (`from` = „Rekord głębokości! ”).
- `claimStocks` (przy wejściu do gry, z bramką zapisu — rozdz. W8): po świeżym odczycie portfela najpierw
  `claimButikDecor(state, [...ownedIds(wallet)])` (dziennik `kupione` i nagrody VIP z `shared/meta/wypluffki.js`)
  i komunikat „Z Sowiego Butiku: Nowa ozdoba: …”, potem zapasy; gdy coś odebrano — dźwięk „zakup”, odświeżenie
  i natychmiastowy zapis. Odbiór można powtarzać (dziennik zakupów jest „na zawsze”).
- Gniazdko (`store`), licznik Przytulności (decyzja właściciela z 2026-12-20): zaraz pod „Masz: …” (i notką zniżki
  przyjaciela) `cozyMeter(state)` — `div.farma-capacity.farma-cozy` z `data-cozy` (punkty) i `data-cozy-level`
  (0–4): `span` z `cozyLine(cozyProgress(state))` (`ui/texts.js`: „Przytulność domu: N punkt / punkty / punktów ·
  poziom L z 4 (następny od P)”, na poziomie 4 — „… — przytulniej się nie da!”), kreska `i.farma-capacity-bar > b`
  o szerokości `(points − from) / (next − from)` (na poziomie 4 — 100%) i `span.farma-cozy-hint` „Przytulności dodają
  ozdoby domu i rośliny w doniczkach (im większe, tym więcej).”. Styl: kreska jak pasek plecaka, kolor `#f27ba5`;
  podpowiedź 13 px, `--czcionka-tekst`, przezroczystość 0,85.
- Gniazdko (`store`): pod saldem notka „Część ozdób kupisz tu za Dziupaki. Inne to nagrody z wypraw albo rzeczy
  z Sowiego Butiku — gdy je zdobędziesz, ustawisz je tutaj.”; wiersz ozdoby ma `data-decor-source`; ozdoba spoza
  Dziupaków, której Sówka nie ma: zamiast ceny „Nagroda z wypraw: pokonaj Ćmę Księżycową” albo „Z Sowiego Butiku
  (Wypluffki)”, bez przycisku; posiadana — „Masz · nagroda z wypraw” i jak dotąd „Ustaw” / „Zdejmij”.

**Sowi Butik (`shared/meta/wypluffki.js`, `shared/dziupla/butik.js`).** Rzeczy Farmy (`requires: "farma"`,
jednorazowe, gotowe — `READY_IDS`): `farma:galaz-zlota` (699, epicki), `farma:dom-grzybek` (999, legendarny) — opisy
z dopiskiem „Ustawisz … w Przytulnym Gniazdku Farmy.”; nowe: `farma:fontanna-sowka` „Fontanna z sówką” (599,
epicki, ⛲), `farma:skrzynka-sowka` „Skrzynka na listy — sówka” (299, rzadki, 📮), `farma:plot-teczowy` „Tęczowy
płotek” (399, rzadki, 🌈), `farma:girlanda-swiatla` „Girlanda świateł” (299, rzadki, 💡), `farma:tapeta-galaktyka`
„Tapeta-galaktyka” (399, rzadki, 🌌), `farma:dywan-teczowy` „Tęczowy dywan” (299, rzadki, 🧶). Strachy (pirat, robot)
i Kózka-maskotka zostają „Wkrótce” (brak rysunku w grze).

**Rysunki (`render/art/decor.js`).** `RAINBOW` (`#ff7a8a`, `#ffb347`, `#ffe066`, `#7cd992`, `#6ec3f4`, `#b48ce0`),
`CRYSTALS` (`#8fd3ff`, `#c6a6ff`, `#a6f0e0`, `#ffc2e2`).

- `crystalShard(context, x, y, r, color, angle)` — kryształek: pięciokąt (słupek ze szpicem) z ciemniejszą prawą
  ścianką (`shade(color, -0.12)`) i połyskiem; `crystalCluster(context, x, y, size, colors)` — trzy kryształki
  (lewy 0,62 wysokości pochylony −0,35, prawy 0,55 pochylony 0,4, środkowy pełny).
- `mothLantern(context, x, y)` — słupek `#5f5870`, para skrzydełek (`#d9c8ff` górne, `#ffd6ec` dolne, złota kropka),
  szybka `#e6f6ff` z niebieskim światłem `#8fd3ff`, poświata `rgba(143, 211, 255, 0.18)` r = 0,3, czułki;
  `drawFarmDecor` rysuje ją zamiast zwykłej latarenki, gdy `decor.latarenki === "latarenki:cmy"`.
- `mineCart(context, x, y)` — tor (4 podkłady `#a8743f`, szyna `#8a93a6`), kryształy, skrzynia-trapez `#b07a52`
  z obrzeżem `#8a5a3c` i złotymi nitami, dwa kółka; plac (19,5; 19,95).
- `mushroomSpots(context, roof)` — 6 białych kropek `#fffaf2` na trójkącie dachu; `ROOF_COLORS["dach:grzybek"]`
  (`#e8465a` / `#c23a4c`, `spots: true`) — `drawHouse` rysuje kropki zamiast dachówek (`shingles`).
- `crystalLamp(context, x, y)` — podstawka, nóżka, poświata r = 0,5 i kępka kryształów; w chatce w miejscu lampy
  (2,6; 4,05).
- `wallpaperPattern(context, kind, x, w, h)` — `tapeta:krysztalki` (tło `#e8f4fb`, kryształki 0,12 co ½ kafelka,
  rzędy przesunięte) i `tapeta:galaktyka` (tło `#2e3366`, gwiazdki i kropki w siatce co ⅓, planety co 2,2 kafelka —
  pomarańczowa, błękitna, fioletowa, co druga z pierścieniem); `wallpaper` w `render/interior.js` próbuje go najpierw.
- `rugPattern(context, kind, x, y, w, h)` — `dywan:teczowy` (6 elips tęczy od zewnątrz, biały środek) i
  `dywan:ksiezycowy` (granat `#3d4a8a`, sierp księżyca, ćmuszka, 4 gwiazdki); `rug` próbuje go najpierw.
- Płot (`drawFence` w `render/ground.js`): `plot:teczowy` — każda sztacheta w kolejnym kolorze `RAINBOW`, a na
  kamiennym murku kamienie w jaśniejszych kolorach tęczy; `plot:krysztalowy` (`FENCE_COLORS` `#dff1ff`) — kryształek
  0,2 na lewej sztachecie każdego kafelka, na murku kryształek 0,26 co drugi kafelek.
- Gałąź ze złotymi liśćmi (`sleepSpot`) — kształt gałęzi, liście `#f4c542` i trzy iskierki. Ulica: `flowerBoxes`
  z `crystals` — kryształki w kolorach `TOWN_BOX_COLORS["donice:krysztaly"]` o każdej porze roku (także zimą).

## 9i. Wydarzenia w kopalni — boss, obrona kózki, Kret Wiesław, skrzynia-zagadka (etap K5)

Od K5 wydarzenia z Analizy 9 (rozdz. 4.4, 5.2, 5.3) dzieją się naprawdę: z bossem i pająkami Sówka walczy w zwykłej
walce (rozdz. 9f), u kupca kupuje, a zagadkę rozwiązuje w arkuszu. Wędrowny kupiec nazywa się **Kret Wiesław** (uwaga
właściciela N4u z 2026-12-03 — wcześniej „Kret Kazik”). `BOSS.hp` = 40 (było 60 — strojenie K5).

### 9i.1. Boss Ćma Księżycowa (`sim/combat.js`)

- Stałe w `COMBAT`: `bossRadius` 1,1 (boss jest „gruby” — dolicza się do zasięgu i stuknięć), `dustEvery` 3,2 s,
  `dustSpeed` 2,6 kafelka/s, `dustSafe` 0,45 s (świeży obłoczek jeszcze nie rani), `dustNear` 3,3 (Sówka bliżej —
  w fazach 1–2 bez pyłku), `dustLife` 3 s, `chargeWarn` 1 s, `chargeSpeed` 9 kafelków/s, `chargeTime` 0,6 s,
  `chargeRest` 1,6 s. `BOSS_INDEX = 1000` (indeks bossa w walce; wezwane ćmy — `BOSS_INDEX + liczba przeciwników`
  w chwili wezwania), pająki kózki — `2000 + numer`.
- `createCombat`: wydarzenie `boss` (niezrobione, z `event.boss`) dodaje `{ index: 1000, kind: "boss", x: boss.x + 0,5,
y: boss.y + 1,5 (home — to samo), hp = max = foeHp("boss", poziom, cozy), state: "boss", phase: 1, t: 0, cd: 2,
facing: 1, gone: false, called: false, charge: null }`; walka ma też `dust: []`.
- `stepBoss` (co krok, po ćmach): najpierw `stepDust` — obłoczki lecą `dustSpeed`, tracą życie; po `dustSafe` s
  obłoczek bliżej niż 0,45 od Sówki rani: `hurt { amount: 1 (zawsze pół serduszka), kind: "pylek-bossa", front: true }`
  i znika. Faza z udziału sił: ≤ 0,33 — 3, ≤ 0,66 — 2, inaczej 1 (zmiana → `bossPhase { phase }`). Faza ≥ 2 i jeszcze
  bez wezwania — `called = true`, 3–5 ćm-pyłków (`rng.int(BOSS.summon.min, max)`) w kole (1,2 × 0,8) wokół bossa,
  `state: "chase"`, `summoned: true`, `cd: 1 + i × 0,3` → `summon { count }`. Szarża (`charge`): `warn` przez
  `chargeWarn` s → `go`: boss leci `chargeSpeed` w zapisanym kierunku przez `chargeTime` s (ściana — koniec), Sówka
  bliżej niż 0,9 i bez `invuln` → `hurt { amount: foeDamage("boss", poziom, cozy), kind: "boss", front: true }`
  i `invuln`; potem `rest` `chargeRest` s. Bez szarży boss krąży ósemką wokół domu (`sin(0,6t) × 2,2`,
  `sin(1,2t) × 0,9`, dojście `min(1, 2dt)`), `cd` w dół; przy `cd ≤ 0`: w fazie 3 z szansą 0,6 — szarża
  (`charge { stage: "warn", t, dx, dy }` w stronę Sówki, `cd` 1, zdarzenie `charge`), inaczej `cd = dustEvery`
  (× 0,8 w fazie 3) i — gdy Sówka dalej niż `dustNear` albo faza 3 — 1 obłoczek (faza 1) lub 2 (rozrzut ±0,175 rad)
  z `(boss.x, boss.y + 0,3)` w stronę Sówki → `dust`.
- `hurtFoe` bossa bez sił: `gone`, wezwane ćmy odlatują razem z nim, pyłek znika → `bossDefeated` (zwykłe ćmy —
  `shooed { index, kind, summoned, goatSpider }`).
- Strojenie (symulator bez uników przed pyłkiem, tylko przed szarżą, sprzęt startowy, poziom 5): Wojowniczka ok. 30 s
  i 2,5 połówki serduszka ran, Czarodziejka 25 s / 3,9, Poszukiwaczka 38 s / 4,6; wygrywa każda klasa.

### 9i.2. Obrona kózki (`sim/combat.js`)

- `COMBAT`: `spiderEvery` 3,5 s, `spiderMax` 6, `biteEvery` 1,5 s, `goatDelay` 2,5 s.
- `createCombat`: wydarzenie `kozka` (niezrobione, z `event.goat`) → `combat.goat = { x, y (środek kafelka), hp = max
= (GOAT.hearts + stats.goat / 2) × 2 (3 serduszka; amulet „Kozi dzwoneczek” — więcej), left = EVENTS.kozka.seconds
(45) + goatDelay, spawn = goatDelay, cracks (szczeliny + 0,5), spiders: 0, done: false }`, inaczej `null`.
- `stepGoat`: `left` i `spawn` w dół; gdy `spawn ≤ 0`, zostało > 3 s, są szczeliny i żywych pająków < `spiderMax` —
  pająk z losowej szczeliny (`index 2000 + n`, `kind: "pajak"`, `goatSpider: true`, `hp = foeHp("pajak", poziom,
cozy)`, `state: "goat"`, `cd: biteEvery`) → `spider`. Pająk idzie do kózki (`FOES.pajak.speed` 0,8, × 0,75
  w Trybie Przytulnym), przy kózce (≤ 0,55) co `biteEvery` gryzie: `goat.hp − 1` → `goatBite { hp }`. Pająki nie
  atakują Sówki. Kózka bez serduszek — `done`, pająki znikają → `goatFled`; czas minął — `done`, pająki znikają →
  `goatSaved`.
- Symulacja (bot przegania najbliższy kózki pająk): Wojowniczka i Czarodziejka ratują kózkę prawie zawsze na
  poziomach 3–25; bez pomocy kózka ucieka (0–3 na 20).
- **Kózka-górniczka** (`GOAT = { hearts: 3, helperFrom: 5, helperChance: 0.5, helperKeep: 0.75 }`): `startRun` —
  gdy `mine.goatsSaved ≥ 5`, z ziarna `farma:<seed>:kopalnia:<nr wyprawy>:kozka-gorniczka` z szansą 0,5 →
  `run.helper = true` (zostaje w zapisie — `normalizeRun`). `finishRun` przy omdleniu (bez Trybu Przytulnego) zostawia
  `helperKeep` łupów zamiast `FAINT_KEEP`; `mine.last.helper`. W grze: komunikat przy zejściu „Kózka-górniczka idzie
  z Tobą! Gdy Sówka zemdleje, wyniesie więcej łupów.”, `helperPos` (start: `start.x − 0,3`, `start.y + 0,9`)
  dochodzi co klatkę (`stepHelper` w `mineFightStep`) do punktu 0,8 kafelka za Sówką (`x − facing × 0,8`, `y + 0,35`)
  z szybkością `max(2, odległość × 3)` kafelka/s; `drawMineActors` rysuje ją sprite’em `kozka-magnes` (szerokość 0,8,
  `flipX` przy ruchu w lewo); wynik wyprawy po omdleniu: „… a kózka-górniczka doniosła więcej: zostały trzy czwarte
  łupów.”

### 9i.3. Kret Wiesław — wędrowny kupiec (`data/mine.js`, `sim/mine.js`)

- `MERCHANT = { herbatka: { id: "mikstura:herbatka", price: 60, limit: 3 }, latarka: { id: "reka:latarka", price:
360, limit: 1 }, nasiona: { price: 120, limit: 1 } }` — ceny w Dziupakach, `limit` — sztuk na jedno spotkanie.
- `merchantOffers(state)` — bez wyprawy albo poza wydarzeniem `kupiec` → `[]`; inaczej po kolei `herbatka`,
  `latarka` i (tylko gdy rośliny z kopalni są w grze — `MINE_SEEDS` z `plantById`) `nasiona` (`nasiona:<id>`, id
  z `(run.no + run.level) % liczba`): `{ key, id, price, left = limit − event.bought[key], reason }`, `reason` —
  „juz-jest” (rzecz kopalni, którą Sówka już ma — `owns`), „wyprzedane”, „za-malo-dziupakow” albo `null`.
- `buyFromMerchant(state, key)` → `{ ok, id, equipped, belt }` albo `{ ok: false, reason }` („nic-tu-nie-ma” — brak
  oferty): `state.money −= price`, `run.event.bought[key] += 1` (zostaje w zapisie wyprawy); nasiona — do łupów
  wyprawy (`gain`); reszta — `mine.stash[id] + 1`; mikstura, której nie ma na pasie wyprawy — na pierwsze wolne
  miejsce pasa (`belt: true`); rzecz z pustym slotem klasy, która może jej używać — od razu w zestawie wyprawy
  i w zestawie klasy na następne wyprawy (`equipped: true`, latarka — od razu więcej światła).
- Powód „wyprzedane” w `REASONS` (`config.js`): „Kret Wiesław nie ma już tego na wózku.”

### 9i.4. Skrzynia-zagadka

- Kolejność znaków `event.order` (z `rollEvent` — tasowanie `PUZZLE_SYMBOLS`: księżyc, gwiazda, liść, kryształ).
  `solvePuzzle(state, order)` (K1) — zła kolejność bez kary („zla-kolejnosc”), dobra — łupy i ozdoba z wypraw
  (`awardDecor(state, "zagadka")`, rozdz. 9h).
- Rysunek na scenie (`paintMineScene`): przy skrzyni-zagadce szukamy ściany nad skrzynią (do 3 kafelków w górę) —
  tablica `drawMural(cx, y − dy + 0,62, order)`; bez ściany — tablica na dwóch słupkach za skrzynią (`drawMural(cx,
y − 0,3, order, { stand: true })` — słupki 0,1 × 0,55 `#8a6a4a` pod końcami tablicy).
- Ikona znaku: `items.symbolCanvas(symbol, px)` (`render/items.js`, pamięć `znak:<symbol>`) — `drawSymbol(0,5, 0,46,
symbol, 0,3)`, ten sam rysunek co na ścianie.

### 9i.5. Arkusze (`ui/mine-sheets.js`)

- `merchant()` — tytuł „Kret Wiesław”, `.is-mine-merchant`: notka „„Dzień dobry, Sówko! Mam coś na drogę.” W sakiewce:
  …”, lista `.farma-items` z `merchantOffers`: wiersz `[data-merchant=<key>]` — obrazek (`gearCanvas`, nasiona —
  `canvasFor`), nazwa (`nameOf`), cena „60 Dziupaków · zostało: 3” albo „już masz” / „wyprzedane” (+ „Tylko dla …”
  z `onlyFor`), przycisk „Kupuję” `[data-merchant-buy=<key>]` (główny, gdy można kupić; nieaktywny przy „już masz”
  i „wyprzedane”; przy za małej sakiewce aktywny — powód w komunikacie). Akcja „Dziękuję!” `[data-merchant-close]`.
- `puzzle()` — tytuł „Skrzynia-zagadka”, `.is-mine-puzzle`, kontener `.farma-mine-puzzle[data-puzzle-mode]`:
  tryb `look` — notka „Rysunek na ścianie: zapamiętaj kolejność znaków.”, rząd `.farma-mine-puzzle-row` z 4 polami
  `.farma-mine-puzzle-cell.is-shown[data-puzzle-show=<znak>]` (ikony znaków), przycisk „Pamiętam!” `[data-puzzle-ready]`;
  tryb `solve` — notka „Stukaj znaki po kolei — tak jak na rysunku.”, rząd 4 pól (ułożony znak albo „?”
  `.farma-mine-puzzle-empty`), pod nim 4 przyciski `.farma-mine-puzzle-key[data-puzzle-symbol]` (ikona i nazwa:
  Księżyc, Gwiazda, Liść, Kryształ; użyty — nieaktywny), „Od nowa” `[data-puzzle-reset]` i „Zerknij na rysunek”
  `[data-puzzle-look]`. Po czwartym znaku — `ctx.onPuzzle(order)`; nie wyszło — z powrotem tryb `look`. Akcja „Później”.

### 9i.6. W grze (`main.js`, `render/`, `index.html`)

- Pasek wydarzenia `[data-mine-event]` (`.farma-mine-event`, `role="status"`, nad płótnem) z nazwą
  `[data-mine-event-name]`, paskiem `[data-mine-event-fill]` i notką `[data-mine-event-note]`. `refreshMineEvent()`
  (w `showLevel`, co 0,25 s walki, po ugryzieniu, wygranej i końcu obrony): boss — `data-kind="boss"`, nazwa koloru
  (`bossVariant`), pasek = siły w %, notka „woła pomoc” (faza 2) / „szarżuje!” (faza 3); kózka — `data-kind="kozka"`,
  „Kózka” z rysowanymi serduszkami (`heartsRow`, od P9; serduszka w górę), pasek = serduszka w %, notka „45 s”; inaczej ukryty (też po wyjściu z kopalni).
- `handleFight`: `shooed` wezwanej ćmy albo pająka kózki — tylko chmurka i `szelest` (bez łupów — nie ma ich w układzie
  poziomu); `bossDefeated` → `bossWon()` (`defeatBoss`: skrzynia bossa, ozdoba z wypraw, drabina, Iskierka; komunikaty
  „… odlatuje do księżyca! Skrzynia bossa:”, łupy, ozdoba, „Drabina w dół wysunęła się na środku areny.”, zapis od
  razu); `bossPhase` — „Ćma Księżycowa woła na pomoc ćmy-pyłki!” / „… świeci coraz mocniej — gdy pokaże świecącą
  strzałkę, zaraz szarżuje. Odleć w bok!”; `charge` — dźwięk `swist`; `goatBite` — „meee” i pasek; `goatSaved` / `goatFled` →
  `goatDone(saved)` („Kózka bezpieczna! Meee — w podziękowaniu:” + łupy i ozdoba albo „Kózka uciekła na powierzchnię —
  jest cała, nic się nie stało. Tym razem bez prezentu.”).
- Stuknięcie bossa = atak (`foeNear` z `bossRadius`); `mineAct` dla kafelków bossa nic nie robi. Stuknięcie kózki —
  podpowiedź „Broń kózki! Pająki wychodzą ze szczelin w ścianach — stuknij pająka, zanim dojdzie do kózki.”
- `eventAct`: `kupiec` → `mineSheets.merchant()`; `zagadka` → arkusz zagadki (otwarta — „Skrzynia-zagadka jest już
  otwarta.”). `merchantBuy(key)` — `buyFromMerchant`; komunikat: „<nazwa> — na pasie, gotowa do wypicia.” / „— od razu
  w łapce! Jaśniej wokół Sówki.” / „— do Skrzyni górniczej.” / „— w łupach wyprawy.”, dźwięk „zakup”, HUD, zapis od
  razu, arkusz od nowa. `puzzleTry(order)` — `solvePuzzle`; dobrze: arkusz zamknięty, „Klik! Skrzynia-zagadka
  otwarta:”, łupy, ozdoba, nowa scena, zapis.
- Rysowanie (`drawMineActors`, opcja `bossVariant` — indeks koloru z `mineView`): boss z walki w `(foe.x, foe.y +
1,55)` rozmiar 2,6 (`drawBossMoth` z fazą, `charge` 1 przy ostrzeżeniu, odlot jak ćmy); przy `warn` — świecąca
  strzałka `drawChargeWarning` na drogę szarży (`chargeSpeed × chargeTime`, migotanie `0,6 + 0,4 sin(12t)`); obłoczki
  pyłku `drawDustCloud` (trzy liliowe kłębki `rgba(217, 200, 255, 0.85)` 0,14 / 0,13 / 0,16 z pulsowaniem
  `0,9 + 0,1 sin(8t + x)` i iskierką `#fff6c4`); kózka — póki ma serduszka (bez walki — póki trwa wydarzenie); boss bez
  walki (np. podgląd) — jak w K3.
- Haki testów: `mineEvent(kind, extra)` (wydarzenie na bieżącym poziomie, poziom od nowa), `mineBossHp(hp)`,
  `mineGoatLeft(s)`; `mineFight()` podaje też `dust`, `goat { hp, max, left, done }`, `phase` i `charge` przeciwników.

## 9j. Miejsca wypraw — Ciemny Las (etap K5b)

Od K5b Przedsionek jest wspólny dla kilku miejsc wypraw (Analiza 9, rozdz. 3.7 — uwaga właściciela z 2026-12-03):
Sówka wybiera na **drogowskazie**, dokąd idzie dziś (dalej jedna wyprawa dziennie). Ten sam silnik poziomów i walki;
każde miejsce ma własne strefy (tło, przeszkody), przeciwników, łupy, bossa i rekord głębokości. W grze jest
**Ciemny Las** (otwiera go rekord −10 w kopalni), od 2026-12-03 **Górska Grota** (rekord −20 — rozdz. 9l) i **Lochy pod
starym zamkiem** (rekord −30 — rozdz. 9m). Szkodniki lasu są w stylu „cute” (rozdz. 4.8) — nikt nie ginie, przepędzony szkodnik
zwija się / chowa i ucieka.

### 9j.1. Katalog (`data/mine.js`, `data/items.js`)

- `PLACES` (zamrożone): `kopalnia { name: "Stara kopalnia", short: "rudy, kryształy, skamieniałości", open: 0, boss:
"Ćma Księżycowa" }`, `las { name: "Ciemny Las", short: "szyszki, żołędzie, grzyby, piórka", open: 10, boss:
"Królowa Bielinków" }`, `grota { name: "Górska Grota", short: "kryształy, rudy, górskie zioła", open: 20, boss:
"Turkuć Olbrzym" }` (do 2026-12-03 z `soon: true` — rozdz. 9l), `lochy { name: "Lochy pod starym zamkiem", short: "dawne monety, skrzynie, ozdoby
z zamku", open: 30, boss: "Królowa Mszyc" }` (do 2026-12-03 z `soon: true` — rozdz. 9m). `open` — rekord w kopalni
  potrzebny do otwarcia, `soon` — jeszcze nie w grze (dziś żadne miejsce). `PLACE_IDS = Object.keys(PLACES)` (kolejność: kopalnia, las, grota, lochy).
- `FOREST_ZONES` — trzy strefy lasu co 10 poziomów (potem od nowa z „II”), `rocks` — wagi przeszkód: `paprocie`
  „Paprociowy gąszcz” `{ krzak: 45, pniak: 25, swierczyna: 20, dziupla: 10 }`, `swietliki` „Polana świetlików”
  `{ krzak: 35, pniak: 20, swierczyna: 20, "pniak-opienki": 15, dziupla: 10 }`, `mglisty` „Mglisty bór” `{ krzak: 30,
pniak: 25, swierczyna: 15, "pniak-opienki": 15, dziupla: 15 }`. `FOREST_MUSHROOMS = ["grzyb:prawdziwek",
"grzyb:maslak", "grzyb:kurka"]`.
- `ROCKS` — przeszkody lasu (`place: "las"`; Sówka rozgarnia je tym samym kilofem, `rockHits` liczy tak samo):
  `krzak` „Krzak” (`hits` 2, `pick` 0, `drop: null` — jak zwykły kamień), `pniak` „Pniak z żołędziami” (3, 0,
  `las:zoladz`), `swierczyna` „Świerczek z szyszkami” (3, 0, `las:szyszka`), `dziupla` „Pień z dziuplą” (3, 0,
  `las:piorko`), `pniak-opienki` „Pniak z opieńkami” (3, `pick` 1 — miedziany kilof, `grzyb:opienka`).
- `PLAIN_DROPS` — do tego `forestMushroom: 0.12` i `forestSeed: 0.06` (krzak w lesie: zamiast skamieniałości grzyb
  leśny, nasiona częściej).
- `FOES` — szkodniki lasu (`place: "las"`): `mszyca` „Mszyca” (`hp` 1, `damage` 1, `speed` 1,8, `from` 1, `weight`
  35, `group: true`, `breed: 6` — po 6 s przyprowadza siostrę), `slimak` „Ślimak” (6, 1, 0,45, 1, 20, `shell: 1.5` —
  po trafieniu 1,5 s w muszelce, `slime: true` — zostawia śluz), `gasienica` „Gąsienica bielinka” (3, 1, 1, 1, 30,
  `wave: true` — pełznie falami), `cma-bukszpanowa` „Ćma bukszpanowa” (4, 1, 1,2, `from` 5, 20 — lata jak ćmy).
  `foePlace(id)` → `FOES[id].place || "kopalnia"`. `MOTH_IDS` — tylko zwykli przeciwnicy kopalni (`weight > 0`
  i `foePlace === "kopalnia"`), `PLACE_FOES = { kopalnia: [...], las: ["mszyca", "slimak", "gasienica",
"cma-bukszpanowa"] }` (zwykli przeciwnicy z wagą > 0 każdego miejsca).
- `PLACE_BOSS` — boss każdego miejsca: `kopalnia { summon: "pylek", variants: BOSS.variants }`, `las { summon:
"gasienica", variants: ["Królowa Bielinków", "Królowa Cytrynków", "Królowa Modraszków", "Królowa Pawików"] }`.
  Walka bossa ta sama (fazy, siły z `foeHp("boss")`, szarża — rozdz. 9i.1); inny wygląd, pomocnicy i kolory.
- `EVENTS` — pole `places` (tylko w tych miejscach: `komnata` — `["kopalnia"]`, Kryształowej komnaty w lesie nie ma)
  i pole `las` (inna nazwa / napis w lesie): `boss` → „Królowa Bielinków” / „Liście szeleszczą… coś wielkiego
  pełznie!”, `zrodelko` → „Leśne źródełko” / „Leśne źródełko — łyk leczy serduszka.”, `golab` → „Gołąb z listem
  zabłądził w lesie.”, `zagadka` → „Na starym pniu są cztery znaki…”, `grzybowy-deszcz` (strefy `["grzybowa",
"swietliki"]`) → „Grzybowy wysyp” / „Pod liśćmi wyrosło mnóstwo grzybów!”, `tunel` → „Zarośnięta ścieżka” /
  „Drabina za krzakami — prowadzi niżej!”, `ciemny` → „Mroczny gąszcz” / „Tu jest bardzo ciemno… ale krzaki i pniaki
  dają więcej.”. `eventInfo(id, place = "kopalnia")` → `{ ...EVENTS[id], ...EVENTS[id][place] }` albo `null`
  (nieznane wydarzenie).
- `zoneOf(level, place = "kopalnia")` — lista `FOREST_ZONES` dla lasu, inaczej `ZONES`; wynik ma też `place`.
- `data/items.js` — `MINE_ITEMS`: `las:szyszka` „Szyszka” (3), `las:zoladz` „Żołądź” (3), `las:piorko` „Piórko” (8),
  `grzyb:prawdziwek` „Prawdziwek” (9), `grzyb:maslak` „Maślak” (5), `grzyb:kurka` „Kurka” (6), `grzyb:opienka`
  „Opieńki” (4) — wszystkie `place: "kwiaciarnia"` (Flora robi z nich wianki i bukiety); `MINE_KINDS` + `"las"`
  (łupy lasu są łupami wypraw — `isMineItem`, ×1,5 przy sprzedaży jak inne).
- `config.js` `REASONS["miejsce-zamkniete"]`: „Tam jeszcze nie można — najpierw rekord głębokości w kopalni (na
  drogowskazie).”

### 9j.2. Stan i wyprawa (`sim/mine.js`)

- `defaultMine()` — `place: "kopalnia"` (wybrane miejsce) i `places: {}` (rekordy miejsc innych niż kopalnia:
  `{ [id]: { best, runs, bosses } }`; rekord kopalni zostaje w `mine.best`, liczniki — w `mine.runs` i `mine.bosses`
  razem dla wszystkich miejsc). `normalizeMine`: `place` — tylko miejsce w grze (`playable(id)`: jest w `PLACES`
  i bez `soon`), inaczej „kopalnia”; `places` — `normalizePlaces` (tylko znane miejsca poza kopalnią, liczby ≥ 0).
  `normalizeRun`: `run.place` — tak samo (stare zapisy — kopalnia).
- `placeBest(mine, id)` — kopalnia: `mine.best`, inne: `mine.places[id].best` albo 0. `placeOpen(mine, id)` —
  `playable(id) && mine.best ≥ PLACES[id].open`. `choosePlace(state, id)` → `{ ok }` (zapisuje `mine.place`) albo
  `{ ok: false, reason }`: „nic-tu-nie-ma” (nieznane), „w-wyprawie”, „miejsce-zamkniete”.
- `levelKey` — dla kopalni bez zmian (`farma:<ziarno>:kopalnia:<nr>:<poziom>`), dla lasu
  `farma:<ziarno>:las:<nr>:<poziom>` (inne poziomy niż w kopalni).
- `startRun(state, cls, place = mine.place || "kopalnia")` — zamknięte miejsce → „miejsce-zamkniete”; zapisuje
  `mine.place`, `run.place`, a `run.bestBefore = placeBest(mine, place)` (rekord wyprawy liczy się w jej miejscu).
- `descend` — w lesie rekord `mine.places.las.best` (tworzony `{ best: 0, runs: 0, bosses: 0 }`), bez ozdób za
  głębokość (`awardDepthDecor` tylko w kopalni); w kopalni — jak było.
- `rollEvent` — strefa `zoneOf(level, run.place)`, wydarzenie musi pasować do strefy (`zones`) i miejsca (`places`).
- `generateLevel(key, levelNo, event, { chest, place })` — `level.place` i `level.zone.place`; w lesie: strefa z
  `FOREST_ZONES`, przeszkoda „krzak” zamiast zwykłego kamienia (drabina pod krzakiem, Zarośnięta ścieżka, zapas
  wag), przeciwnicy z `PLACE_FOES.las` (od `from`), grzyby leśne z `FOREST_MUSHROOMS` na każdym poziomie (0–2,
  Polana świetlików 1–3, Grzybowy wysyp 8–12, arena bossa 0). `currentLevel` podaje `run.place`.
- Łupy: `forestGoods(zone)` — łupy przeszkód strefy lasu z wagami; `bestOre` w lesie — `las:piorko` (prezenty kózki,
  skrzynia bossa), `zoneOre` — losowy łup przeszkody, `zoneCrystal` — grzyb leśny (w lesie nie ma kryształów);
  `plainDrops` w lesie — bryłka Dziupaków, grzyb leśny (`forestMushroom`), nasiona roślin z kopalni (`forestSeed`,
  gdy są w katalogu), bez skamieniałości; `defeatBoss` — skamieniałość tylko poza lasem.
- `bossVariant(state)` — warianty z `PLACE_BOSS[miejsce]`, licznik pokonanych w tym miejscu: kopalnia —
  `mine.bosses` minus bossowie innych miejsc, las — `mine.places.las.bosses` (+ bossowie bieżącej wyprawy); co 3.
  pokonanie następny kolor.
- `finishRun` — kopalnia: `mine.best`; inne miejsce: `places[id].best`, `runs + 1`, `bosses + run.bosses`;
  `mine.bosses` i `mine.runs` liczą wszystkie miejsca; `mine.last.place`.
- Strojenie (symulacja walki poziomów 1–20 lasu i kopalni, sprzęt startowy): las nieco łagodniejszy od kopalni na tej samej
  głębokości (mniej ran), Królowa Bielinków — jak Ćma Księżycowa.

### 9j.3. Walka ze szkodnikami (`sim/combat.js`)

- `COMBAT`: `slimeEvery` 0,8 s, `slimeLife` 6 s, `slimeMax` 12 plam, `slimeSlow` 0,4 s, `shellArmor` 0,5.
- `createCombat` — każdy przeciwnik ma `breedT: 0`, `bred: false`, `shellT: 0`, `slimeT: slimeEvery`; walka ma
  `place` (z `level.place`, domyślnie kopalnia) i `slime: []`.
- `hurtFoe` — ślimak (`shell`): pierwszy cios cały i `shellT = 1,5` (gdy szykował atak — wraca do pościgu), w muszelce
  obrażenia × `shellArmor`. Zdarzenie `shooed` ma też `sister`.
- `stepCombat` — gąsienica (`wave`): szybkość × `0,4 + 0,9 × max(0, sin(4t + phase))`; ślimak z `shellT > 0` stoi
  i nie atakuje (`shellT` w dół); mszyca (`breed`), gdy już nie śpi (`state !== "idle"`), po `breed` s raz
  przyprowadza siostrę: kąt losowy, 0,7 kafelka obok (ściana — w miejscu mszycy), `index = BOSS_INDEX + liczba
przeciwników`, zdrowie `foeHp`, `state: "chase"`, `cd: 1`, `summoned: true` (bez łupów), `sister: true`, `bred:
true` (bez własnych sióstr) → zdarzenie `breed { index }`; ślimak w ruchu co `slimeEvery` s zostawia plamę `{ x, y,
life: slimeLife }` (najwyżej `slimeMax` — najstarsza znika). `stepSlime` (przed bossem): plamy bledną, Sówka bliżej
  niż 0,45 × 0,35 od plamy → `combat.slow = max(slow, slimeSlow)` (szybkość Sówki × 0,5 — `owlSpeed` w `main.js`, jak po ćmie usypiającej),
  zdarzenie `slime`, gdy właśnie weszła (`slow` było 0).
- `stepBoss` — w fazie 2 wzywa pomocników `PLACE_BOSS[combat.place].summon` (las — gąsieniczki, z `bred: true`) →
  `summon { count, kind }`. Listki Królowej to te same „obłoczki” (`dust`) co pyłek Ćmy — inne tylko rysowanie.

### 9j.4. Grafiki (`render/art/forest.js`, nowy plik)

Styl naklejek z `kit.js` (kontur `#3b2f4a`, pastele, białe połyski, oczka „cute”), wszystko w jednostkach kafelka.

- `FOREST_ART` — kolory stref (`floor`, `floor2`, `litter`, `canopy`, `canopy2`, `trunk`, `bush`, `accent`):
  paprocie `#8fa86a #86a062 #c98d5e #4f7a45 #5f8c52 #7a5236 #6fa05a #a8d88a`; swietliki `#7d9a6e #759266 #d9a066
#3f6248 #4c7256 #6b4a34 #5f9060 #fff1a8`; mglisty `#8a9a92 #82928a #b39270 #435a5a #506868 #5f4a3e #6a8a7c
#e8f0f4`. Listki ściółki: `#e8a04a`, `#d9734a`, `#f2c05a`, `#b8c86a`.
- `paintForestFloor(context, x, y, zone)` — szachownica `floor`/`floor2`, 0–2 opadłe listki (`leaf` 0,14 × 0,05,
  `hash` kafelka), kępka trawy (45%: trzy kreski 0,12 w odcieniu `shade(floor, −0,22)`), na Polanie świetlików (30%)
  świetlik — poświata `#fff1a8` (promień 0,16) i kropka `#fffbe0`; w Mglistym borze (30%) — mgiełka `mist` (miękka
  smuga 0,6 × 0,16, biel 0,4 w środku → przezroczysta). `mist(context, cx, cy, rx, ry, alpha)` — eliptyczna poświata
  bez brzegów: `translate`, `scale(1, ry / rx)`, gradient kołowy o promieniu `rx` od `rgba(#fff, alpha)` do 0.
- `paintForestWall(context, x, y, zone, { floorBelow, floorAbove, floorLeft, floorRight })` — tło `canopy`, kępka
  korony `canopyClump` (trzy elipsy `canopy`/`canopy2`, czasem połysk); z ściółką poniżej — od przodu pień (0,2 ×
  0,55, `trunk`), dwa krzaki `bush` u stóp i ozdoba strefy (paprocie — 4 liście `accent`, świetliki — dwie poświaty,
  mgła — `mist` 0,65 × 0,14, krycie 0,45 u stóp); z ściółką powyżej / z boku — kontur krawędzi.
- `paintForest(context, level, zone)` — cały poziom z `level.tiles` (podłoga — ściółka, reszta — ściana z sąsiadami).
- Łupy: `forestMushroom(context, x, y, size, id)` (opieńki — kępka trzech miodowych kapeluszy `#d9a04a` na nóżkach
  `#f3e2c0`; kurka — pomarańczowy lejek `#ffb347` z falbanką `#ffc76b` i żyłkami `#e8952e`; prawdziwek — pękata nóżka
  `#f6ead2` i brązowy kapelusz `#8a5a34`; maślak — nóżka `#f2d98a` i błyszczący kapelusz `#c9873a`),
  `paintPineCone` (elipsa `#a8743f` z łuseczkami `#c98d5e` i igiełką `#6fa05a`), `paintAcorn` (orzeszek `#d9a066`,
  kapturek `#8a5a34` w kratkę `#6b4226`, ogonek), `paintJayFeather(x0, y0, x1, y1)` (liść `#6ab0e8`, trzy prążki
  `#2a3a6a`, biała stosina `#f5f2fb`), `paintForestLoot(context, key)` — ikona łupu lasu w kwadracie 1 × 1 (cień
  i rysunek; `false` — to nie łup lasu; `paintMineLoot` z `render/art/items.js` pyta ją najpierw),
  `drawForestPickup(context, cx, cy, key)` — grzyb do zebrania (0,42).
- `drawObstacle(context, cx, cy, kind, { zone, crack })` — krzak (trzy kule `bush` z czerwonymi jagódkami `#e8465a`),
  świerczek (pień i trzy trójkąty `#4f8a5a` z dwiema szyszkami), pniak (słoje `#e8c79a`/`#d4ad7a`, dwa żołędzie),
  pniak z opieńkami (kępka opieniek), pień z dziuplą (wyższy, dziupla `#2a1f2e` z piórkiem sójki); `crack` 0–1 —
  krzak gubi 1–3 listki `#8ac06a`, drewno dostaje 1–3 pęknięcia.
- Szkodniki: `drawPest(context, x, y, kind, { time, warn, flip, scared, reducedMotion, shell, sister, size })` —
  rozmiar `PEST_SIZE` (mszyca 0,55, ślimak 0,85, gąsienica 0,8); `warn` — poświata `#fff6c4` i wykrzyknik (`warnMark`
  — kółko `#fff6c4`, kreska i kropka `#e8465a`), `scared` — unosi się o 0,4 i blednie (krycie × (1 − 0,8 scared)),
  gąsienica zwija się w kłębek, ślimak chowa w muszelkę. Mszyca `aphid` — zielona kropelka `#8ed16a` (siostra
  jaśniejsza `#b8e88a`) z podskokiem `|sin 10t|`, czułkami, oczkami i rumieńcami `#ff9fb2`; ślimak `snail` —
  stópka `#f4d9b8` z oczkami na czułkach i uśmiechem, muszelka `#ffc2d2` ze spiralą `#e86f9a` (schowany — tylko
  muszelka i zamknięte oczka); gąsienica `caterpillar` — 5 segmentów `#8ed16a` (ostatni `#a3e07a`) z żółtymi
  kropkami `#ffd43b` falujących `sin(6t − 0,9 i)`, główka z czapeczką z listka `#5fa04a`.
- `drawSlime(context, x, y, life)` — plama `#bfe6ff` 0,3 × 0,12 z jaśniejszą `#d8f2ff` i połyskiem, krycie
  `life × 0,75`. `drawLeafShot(context, x, y, { time, reducedMotion })` — wirujący listek `#8ed16a` z gwiazdką
  `#fff6c4`.
- `QUEEN_ART` — 4 kolory (`body`, `dots`, `wing`, `edge`, `spot`): Bielinków `#9ad66e #ffd43b #fbf8ef #3b2f4a
#3b2f4a`, Cytrynków `#c2e06a #ffffff #fff07a #d9b82e #ff9d4d`, Modraszków `#8fd0c8 #bfe6ff #8fc3ff #4a6fd1
#ffffff`, Pawików `#d99a7a #ffd43b #e8604a #5f3d26 #4dabf7`. `drawQueen(context, x, y, { variant, phase, charge,
time, reducedMotion, size = 2,4, scared })` — fazy 1–2: wielka gąsienica (6 falujących segmentów, głowa
  z koroną `crown` — `#f4c542` z różowym oczkiem `#ff6b9a`, w fazie 2 marsowe brwi), faza 3: motyl (dwie pary
  skrzydeł `wing` z ciemnymi końcami `edge` i plamkami `spot`, machanie `0,8 + 0,2 sin 5t`, unosi się o 0,55 ×
  rozmiar); poświata przed szarżą i w fazie 3; `scared` — odlatuje w górę i blednie.
- `drawSignpost(context, cx, cy, places)` — słupek `#a8743f` z 4 deseczkami-strzałkami na przemian w prawo i w lewo
  (kolor miejsca), zamknięte — złota kłódka `#f4c542`; listek `#6fa05a` na czubku.
- `render/art/mine.js` `MOTH_ART["cma-bukszpanowa"]` — białe skrzydła `#fbf8ef` z brązową falbanką `#a07850`, plamki
  `#c9a27a`, tułów `#f0e6d6`, rozmiar 0,75.

### 9j.5. Sceny i rysowanie (`world/mine-scene.js`, `render/mine.js`)

- `LOBBY.sign = { x: 2, y: 7 }` (po lewej, pod Skrzynią górniczą). `lobbyScene(state = null)` — `open`: miejsca
  otwarte (`placeOpen`; bez stanu — tylko kopalnia), `sign`, `version: przedsionek:<otwarte po przecinku>` (otwarcie
  lasu przerysowuje tło). `base(…, place)` — nazwa sceny poziomu w lesie „Ciemny Las”. `mineSpotAt` → `{ kind:
"sign" }` na drogowskazie.
- `paintMineScene` — `scene.place === "las"`: tło `forest.paintForest`, przeszkody `forest.drawObstacle`, grzyby
  `forest.drawForestPickup`; w Przedsionku drogowskaz `forest.drawSignpost(sign.x + 0,5, sign.y + 0,45)` z kolorami
  `SIGN_COLORS` (kopalnia `#c9c3d3`, las `#8ed16a`, grota `#8fc3ff`, lochy `#e8a0a0`) i kłódkami dla nieotwartych.
- `drawMineActors` — w lesie pęknięte przeszkody `drawObstacle(…, { crack })`; śluz (`fight.slime`) pod stworzeniami
  (`drawSlime(x, y + 0,32, life / slimeLife)` — na wysokości stópki ślimaka); szkodniki z `PESTS` (mszyca, ślimak, gąsienica) — `drawPest(foe.x,
foe.y + 0,35, …, { shell: shellT > 0, sister })`, ćma bukszpanowa — `drawMoth`; boss w lesie — `drawQueen` (zamiast
  `drawBossMoth`, te same opcje), listki — `drawLeafShot` (zamiast `drawDustCloud`). Bez walki szkodniki stoją na
  kafelkach (`drawPest(x + 0,5, y + 0,85)`).

### 9j.6. Arkusz Przedsionka i gra (`ui/mine-sheets.js`, `main.js`)

- `placeCards(mine)` — `.farma-mine-places` z tytułem „Dokąd dziś?” i rzędem `.farma-mine-place-row`: dla każdego
  miejsca przycisk `.farma-mine-place[data-mine-place=<id>]` (`is-chosen` + `aria-pressed="true"` — wybrane i otwarte,
  inaczej kopalnia; `is-locked` — zamknięte): ikona (od P9 — `placeIcon`: kilof, choinka, góra z grotą, zamek), nazwa, `short`, notka
  `.farma-mine-place-note` — „rekord: −N” / „rekord: brak”, kłódka `lockIcon` i „rekord −10 w kopalni” albo „wkrótce”. Stuknięcie:
  `choosePlace` — dobrze: dźwięk „klik”, `ctx.onEquip()` (zapis), arkusz od nowa; źle: komunikat „<nazwa> — wkrótce
  otwarcie!” (`soon`) albo „<nazwa> — otworzy się przy rekordzie −10 w kopalni.”.
- `lobby()` — notka „Rekord w kopalni: … · Wypraw: N. Wybierz miejsce, klasę i ekwipunek ze Skrzyni górniczej, potem
  „Schodzę!”.”, potem drogowskaz, karty klas…; przycisk zejścia w lesie „Idę do lasu! ↓”. `result(last)` — nagłówek
  „Wyprawa nr N · Ciemny Las · najgłębiej: −N” (kopalnia — bez nazwy).
- `main.js`: `runPlace()`, `inForest()`, `placeBoss()` (`PLACE_BOSS` miejsca wyprawy — indeks koloru bossa
  w `mineView`), `ladderToast()` („Wszystkie szkodniki przepędzone — drabina w dół wysunęła się spod liści!” /
  „Wszystkie ćmy przepędzone — …”); `enterMine` — `lobbyScene(state)`; napis wydarzenia przy wejściu na poziom —
  `eventInfo(kind, run.place).text`; drogowskaz (`sign`) otwiera arkusz Przedsionka. Fazy bossa (zdarzenie `bossPhase` od razu odświeża pasek wydarzenia — `refreshMineEvent`): las — „<nazwa> woła
  na pomoc gąsieniczki!” / „<nazwa> zamienia się w motyla! Gdy pokaże świecącą strzałkę, zaraz szarżuje. Odleć
  w bok!”, kopalnia — z nazwą wariantu (`bossVariant`). Wygrana: „<nazwa> odfruwa w korony drzew! Skrzynia bossa:”.
  `tellOnce(key, text)` — podpowiedź raz na wyprawę (`<nr wyprawy>:<key>`): `breed` — dźwięk `szelest` (0,25, wysokość
  1,6) i „Mszyca przyprowadziła siostrę! Przepędzaj mszyce szybko, zanim ich przybędzie.”, `slime` — „Śluz ślimaka —
  Sówka zwalnia, póki po nim chodzi.”. Podpowiedź na dole: Przedsionek — „Stuknij Skrzynię górniczą albo drogowskaz —
  miejsce, klasa i ekwipunek. …”, las — „Stuknij szkodnika — Sówka atakuje. Świecący zaraz uderzy — odleć! Krzak,
  pniak — kilof. Drabina w dół — dalej.”.
- Haki testów: `mineScene()` podaje też `place`, `zone`, `sign`, `open`; `mineFight()` — `slime` (liczba plam),
  a przeciwnicy `sister` i `shell`; `mineSetBest(best)` (rekord w kopalni, np. 10 — otwiera las), `mineDescend()`
  (zejście poziom niżej bez szukania drabiny).

### 9j.7. Odstępstwa od Analizy 9 (rozdz. 3.7)

- Rekordy miejsc są w `adventure.mine.places[id] = { best, runs, bosses }` (Analiza: `adventure.places[id]`) — cały
  stan wypraw zostaje w jednym obiekcie `mine` (ta sama normalizacja i zapis); rekord kopalni dalej w `mine.best`.
- Rekordy miejsc pokazują karty drogowskazu w arkuszu Przedsionka („rekord: −N”), a nie tablica rekordów na scenie.
- Mszyce i wciornastki w kopalni (tabela rozdz. 3.7) — jeszcze nie: w kopalni dalej same ćmy (mszyce są w lesie).
- „Leśne nasiona” w lesie to nasiona roślin z kopalni (`MINE_SEEDS`, częściej niż w kopalni) — pojawią się w łupach,
  gdy te rośliny wejdą do katalogu Farmy (jak w kopalni).
- Grota i Lochy były na drogowskazie jako „wkrótce” (`soon`) — weszły do gry 2026-12-03 (rozdz. 9l i 9m).

## 9k. Klasy premium, Kapeć i rzeczy kopalni za Wypluffki (2026-12-03)

Prośby właściciela z 2026-12-03 (dosłownie): „Wprowadź wszystkie trzy klasy premium z analizy
Analizy/ANALIZA_9_Farma_etap_2_Kopalnia_i_przyjaznie.md” (rozdz. 6.5) oraz „Obok Packi za Wypluffki dodaj też przedmiot
"Kapeć". Też ma służyć do walk i być zużywalny.” Razem z tym weszła główna część etapu K8 (rozdz. 7.3): mikstury, Packa,
Kapeć i bronie na wyprawy w Sowim Butiku przez zapasy Sowiego Banku (W8). Wygląd za Wypluffki z rozdz. 7.3 (Lampa-humbak,
hełmy klas, Wagonik-rakieta) doszedł 2026-12-06 — rozdz. 9q.

### 9k.1. Katalog (`data/mine.js`)

- `CLASSES` — trzy klasy premium dopisane po trzech podstawowych (`premium: true`; pola jak w 9c.1):
  `astronautka` „Sowa-Astronautka” (serduszka 4, obrażenia 1.2, łupy 1, skrzynki 1, `orbita`, strój `helm-banka`,
  „gwiezdny pył · Orbita”), `piratka` „Sowa-Piratka” (5, 1, 1, 1.1, `abordaz`, `kapelusz-piratki`, „armatka z konfetti ·
  Abordaż”), `ogrodniczka` „Sowa-Ogrodniczka-Ninja” (4, 1.1, 1, 1, `deszczyk`, `opaska-ninja`, „konewka-wyrzutnia ·
  Deszczyk”). `CLASS_IDS` — wszystkie sześć; **`BASIC_CLASS_IDS`** (bez `premium`) i **`PREMIUM_CLASS_IDS`**;
  **`classKey(cls)`** → `"klasa:<cls>"` (klucz zapasu wypraw w `mine.premium`).
- `ABILITIES` (nowe): `orbita` „Orbita” (`cooldown: 14`, `radius: 2.5`, `power: 1.5`, `push: 2`, `shield: 1.2`),
  `abordaz` „Abordaż” (`perLevel: 1` — raz na poziom), `deszczyk` „Deszczyk” (`cooldown: 15`, `radius: 3.5`, `sleep: 4`,
  `bossSleep: 1.5`).
- Listy klas: `A = ["astronautka"]`, `R = ["piratka"]`, `O = ["ogrodniczka"]`; `ALL` (amulety, Kapeć) obejmuje też klasy
  premium.
- `GEAR` — nowe pole **`ranged: true`** (pocisk w locie): różdżki (startowa, z Kuźni, z kometą), bronie klas premium
  i Kapeć. Bronie startowe klas premium (`start: true`, `forged: true` — siła jak najlepsza broń z Kuźni, bez `power`):
  `bron:gwiezdny-pyl` „Pistolet na gwiezdny pył” (A; `kind: "pyl"`, zasięg 4), `bron:armatka-konfetti` „Armatka
  z konfetti” (R; `kind: "armatka"`, zasięg 3), `bron:konewka-wyrzutnia` „Konewka-wyrzutnia” (O; `kind: "konewka"`,
  zasięg 3). **`bron:kapec`** „Kapeć” (wszystkie klasy; `kind: "kapec"`, zasięg 3, `ranged`, `premium: "hits"`,
  `hits: 10`, `strength: 2.5`). Bronie startowe klas premium trafiają do Skrzyni górniczej każdej farmy (jak inne
  `START_GEAR`).
- `SPARKS` (Iskierki klas premium): `pyl` „Gęsty pył” (A — pył przelatuje przez dwie ćmy), `armata` „Większa armatka”
  (R — +1 zasięgu armatki), `ulewa` „Ulewa” (O — Deszczyk +2 s).
- `onlyFor(id)` zna też „Sowy-Astronautki”, „Sowy-Piratki”, „Sowy-Ogrodniczki-Ninja”.

### 9k.2. Logika (`sim/mine.js`)

- **`classRuns(mine, cls)`** — klasa podstawowa: `Infinity`; premium: `mine.premium["klasa:<cls>"] || 0`.
  **`classReady(mine, cls)`** — znana klasa i `classRuns > 0`.
- `chooseClass` i `startRun` — klasa premium bez wypraw → `{ ok: false, reason: "klasa-w-butiku" }` (w `startRun` po
  sprawdzeniu dnia i miejsca). `startRun` klasą premium zmniejsza zapas o 1 (0 → klucz usunięty) i zapisuje w wyprawie
  `premiumClass: true`; klasa działa do końca wyprawy (także ostatnia). Powrót z poziomu 0 niczego nie zużywa.
- **`forgedPower(mine, cls)`** — największa `power` zwykłej broni (bez `premium`) ze Skrzyni górniczej, którą klasa może
  nosić (najmniej 1); klasa premium — największa z broni wszystkich klas.
- `heroStats` — siła broni: `strength` (Packa, Kapeć) → `forgedPower × strength`; `forged` (bronie klas premium) →
  `forgedPower`; inaczej `power || 1`. Nowe pola: `ranged` (z broni), `shot` (rodzaj broni z dystansu — wygląd
  pocisku), `sleep` (sekundy Deszczyku: 4, z Iskierką „Ulewa” 6), `premium` (klasa premium). `range` +1 z Iskierką
  „Większa armatka” (tylko armatka), `pierce` co najmniej 2 z Iskierką „Gęsty pył” (tylko pył).
- **`bestWeapon(mine, cls)`** — najsilniejsza zwykła broń klasy w Skrzyni (broń klasy premium liczy się z
  `forgedPower`), inaczej startowa.
- **`HIT_WARN = 3`**. **`spendHit(state)`** — po każdym ataku bronią `premium: "hits"` (Packa, Kapeć) w wyprawie:
  zapas −1 (0 → klucz usunięty); po ostatniej sztuce `run.loadout.bron` = `bestWeapon` (i w zestawie klasy na poziomie
  0, jeśli tam była ta broń). → `{ ok, id, left, warn: left === 3, usedUp, weapon }`; bez wyprawy — `brak-wyprawy`,
  inna broń — `nic-tu-nie-ma`.
- **`grantMineItem(state, id, amount)`** (odbiór z Sowiego Banku i hak testowy `mineGive`): `klasa:<premium>` i rzeczy
  `GEAR` z `premium` → `mine.premium[id] += amount`; mikstury → `mine.stash[id] += amount` → `{ ok, id, count, left }`;
  inne (np. `klasa:wojowniczka`, broń z Kuźni) albo `amount ≤ 0` → `zablokowane`.

### 9k.3. Walka (`sim/combat.js`)

- Przeciwnicy (także boss, siostry mszyc, pomocnicy bossa, pająki kózki) mają **`sleepT`** (sekundy snu). W
  `stepCombat` śpiący zwykły przeciwnik tylko odlicza sen (stoi, nie atakuje); pająk kózki nie idzie i nie gryzie; boss
  po zmianie fazy i wezwaniu pomocników kończy krok (bez szarży i pyłku).
- Walka ma `orbit` i `rain` (sekundy efektu do narysowania), odliczane w `stepCombat`.
- `owlAttack`: z dystansu, gdy `stats.ranged` (bez tego pola — jak dawniej `range ≥ 4`); pocisk ma `look`
  (`stats.shot` albo `"rozdzka"`) i `spin` (obrót, +14 rad/s).
- **`useAbility(combat, owl, stats, { isFloor, chests })`**: `perLevel` (Nosek, Abordaż) — raz na poziom
  (`combat.nosek` — od P7 licznik użyć, do `stats.perLevel` razy, rozdz. 9zh.3), Abordaż bez skrzynek (`chests ≤ 0`) → `bez-skrzynek` (nie zużywa); zdarzenie `{ type: id }`
  („nosek” / „abordaz”). **Orbita**: `orbit = 0.9`, `invuln ≥ 1.2`; każdy przeciwnik w promieniu 2,5 (boss + 1,1) dostaje
  `damage × 1.5`; zwykli (nie boss) przerywają świecenie, `cd ≥ 1.1` i odlatują od Sówki o 2 kafelki w 8 krokach
  (zatrzymuje ich ściana — `isFloor`); zdarzenie `orbit`. **Deszczyk**: `rain = 1.4`; w promieniu 3,5 (boss + 1,1)
  `sleepT = stats.sleep` (boss — 1,5 s), świecenie przerwane (`cd = 2.2`), szarża przerwana; zdarzenie `{ type:
"rain", count }`.

### 9k.4. Rysunki

- `render/art/outfits.js`: `spaceSuit` (biały kołnierz skafandra z panelem i trzema światełkami: czerwone, żółte,
  zielone), `bubbleHelmet` (kołnierz `#e9eef5`, przezroczysta kula r 44 w (64, 38) `rgba(190, 230, 255, 0.22)` z białym
  połyskiem, antenka z gwiazdką `#f4c542`), `jetpack` (warstwa „behind”: dwa zbiorniczki `#c9d3e0` po bokach, płomyczki
  `#ffb347` z jasnym środkiem `#fff1a8`), `pirateHat` (pióro humbaka `#8fb3d9`, główka `#4a3660`, rondo `#3b2a4a`,
  złota lamówka i gwiazdka), `pirateScarf` (czerwona chusta `#e8465a` w białe kropki), `spyglass` (lunetka w lewym
  skrzydle: `#a8743f`, `#f4c542`, szkło `#bfe6ff`), `leafBand` (opaska `#3fae6a` z węzłem `#2f8f5a` i dwoma liściastymi
  końcami `#7cc96a` / `#3fae6a`), `ninjaBelt` (pas `#2f6b4a` z węzłem). `weaponArt` zna `pyl` (biały korpus, błękitny
  pierścień `#7fe3ff`, różowa gwiazdka `#ff9ccf`), `armatka` (lufa `#5b5168`, złoty rant, kółko `#a8743f`, konfetti),
  `konewka` (zielona konewka z dzióbkiem i kroplą `#6ec1ff`), `kapec` (różowy `#ff9ccf`, środek `#ffd6ec`, pompon
  `#fffaf2`). `paintOutfit`: „behind” — peleryna (C) albo plecak odrzutowy (A); „front” — strój z ekwipunku, potem
  stroje klas (A: skafander + hełm, R: chusta + kapelusz, O: pas + opaska), druga ręka (R bez niej — lunetka), broń
  (domyślne bronie startowe klas premium).
- `render/art/mine.js`: `drawStarShot(context, x, y, dx, dy, { look, spin })` — smuga w kolorze broni i pocisk:
  `pyl` (trzy iskierki: `#7fe3ff`, `#ff9ccf`, `#f4c542`), `armatka` (czerwona kulka i 5 kolorowych paseczków
  dookoła), `konewka` (kropla `#6ec1ff` z połyskiem), `kapec` (`drawSlipper`), inaczej złota gwiazdka;
  **`drawSlipper(context, x, y, size, spin)`**; **`drawOrbit(context, x, y, alpha, time)`** (elipsa 1,05 × 0,55 i 6 gwiazdek
  krążących 7 rad/s); **`drawRainCloud(context, x, y, alpha, time)`** (9 kropel w pasie 1,8 kafelka spadających 1,3
  kafelka, chmurka z trzech owali 1,05 nad Sówką); **`drawSleepMark(context, x, y, time)`** (dwie niebieskie literki „Z”).
- `render/mine.js`: „zzz” nad uśpionym przeciwnikiem (boss — wyżej), pociski z `look` i `spin` (bez ruchu przy
  ograniczonych animacjach — 0); **`drawMineEffects(context, fight, owl, { time, reducedMotion })`** — Orbita i Deszczyk
  przy Sówce (krycie `min(1, sekundy / 0.3)`), wołane w `render/world.js` po Sówce, przed ciemnością kopalni.

### 9k.5. Przedsionek (`ui/mine-sheets.js`) i gra (`main.js`)

- Arkusz Przedsionka: trzy karty klas podstawowych (`BASIC_CLASS_IDS`), potem napis „Klasy premium · na jedną wyprawę”
  i rząd `.farma-mine-classes.is-premium` (`data-mine-premium`). **`classCard(mine, id, chosen)`** — ikona
  (od P9 `classIcon`: rakieta, piracka flaga, maska ninja), nazwa w częściach po spacjach i łącznikach (`.farma-mine-class-part` — wąski telefon
  łamie „Sowa-” / „Ogrodniczka-” / „Ninja”, nie środek słowa), serduszka, opis; premium — klasa `is-premium` i plakietka
  `.farma-mine-class-runs` (`data-mine-class-runs`) „zostało: 2 wyprawy”, a bez wypraw — `is-locked` i „W Sowim
  Butiku”; stuknięcie zablokowanej — komunikat `klasa-w-butiku`. Klasa premium bez wypraw jest traktowana jak
  niewybrana. Notka klasy premium kończy się „· zostało: N wypraw (zejście zużywa jedną)”.
- `slotsOf(cls)` — klasy premium mają tylko „Broń” i „Amulet” (i pas). Lista rzeczy do slotu: rzeczy klasy, a wyszarzone
  tylko rzeczy klas podstawowych i tylko dla klas podstawowych (klasa premium nie widzi cudzych broni, klasy podstawowe
  nie widzą broni klas premium). `premiumLeft(id, n)` — „5 wypraw”, „1 rzut” / „3 rzuty” / „10 rzutów”, „10 uderzeń”
  (`plural`), `runsText(n)`.
- `main.js`: `tryAttack` po każdym ataku woła `spendHit` — przy 3 sztukach „Kapeć: zostały 3 rzuty.” („uderzenia” —
  Packa), po ostatniej „Kapeć się zużył — w łapce znów <broń>.” („zużyła” — Packa). `mineAbility` podaje `isFloor`
  i liczbę nieotwartych skrzynek; odmowy: „<nazwa> działa raz na poziom.”, „Abordaż: na tym poziomie nie ma już
  skrzynek.”, „Umiejętność jeszcze się odnawia.”; nazwa umiejętności w komunikacie — dla umiejętności bez `perLevel`.
  Zdarzenia: `abordaz` → **`boardChests()`** (każda nieotwarta skrzynka: `openChest`, chmurka w jej miejscu; dźwięk
  `skrzynka`, „Abordaż! Skrzynki poziomu przyleciały do Sówki:” i jeden komunikat z łupami zsumowanymi po kluczu), `orbit`
  → dźwięk `lisc` (0,35, ton 0,7), `rain` → `humbak-plusk` (0,3, ton 1,6) i raz na wyprawę „Deszczyk — szkodniki i ćmy
  zasnęły na chwilę (zzz).”. Ikonki umiejętności (od P9 `abilityIcon`): planeta (Orbita), piracka flaga (Abordaż), chmurka z deszczem (Deszczyk). `mineOutfit()` — klasa
  premium bez wypraw poza wyprawą: bez stroju. Hak `mineGive(id, n)` — rzeczy za Wypluffki, `klasa:<id>` i mikstury
  przez `grantMineItem`.
- `config.js` — powody `klasa-w-butiku` („Ta klasa jest w Sowim Butiku — wyprawy z nią kupisz za Wypluffki.”)
  i `bez-skrzynek`.
- Odbiór z Banku: `data/items.js` `PREMIUM_STOCKS` — klucze z `{ mine }`: `farma:mikstura-serduszek` →
  `mikstura:serduszek`, `farma:mikstura-wielka` → `mikstura:wielka`, `farma:packa` → `bron:packa`, `farma:kapec` →
  `bron:kapec`, `farma:miecz-swietlika`, `farma:rozdzka-kometa`, `farma:bicz-kometa` (bronie na wyprawy),
  `farma:klasa-astronautka` / `-piratka` / `-ogrodniczka` → `klasa:<id>`. `claimStock` dla `mine` woła
  `grantMineItem` (`{ ok, key, count, mine, left }`), a `claimStocks()` pokazuje „Z Sowiego Butiku do kopalni: …”
  (`mineStockText`: „Sowa-Piratka — +1 wyprawa”, „Kapeć — +10 rzutów”, „Packa na muchy — +10 uderzeń”, „Miecz Świetlika
  — +5 wypraw”, „3 × Mikstura serduszek (Skrzynia górnicza)”).

### 9k.6. Sowi Butik (`shared/meta/wypluffki.js`, `shared/dziupla/butik.js`)

Dziesięć rzeczy wielokrotnych z `requires: "farma"` i nowym polem **`section: "kopalnia"`** (półka Butiku „Sowia Farma
· Kopalnia”, zakładka „Gry”), wszystkie w `READY_IDS`: `farma:mikstura-serduszek` „Mikstura serduszek ×3” (149, rzadki,
paczka 3), `farma:mikstura-wielka` „Wielka mikstura ×3” (299, epicki, 3), `farma:packa` „Packa na muchy” (249, epicki,
10), `farma:kapec` „Kapeć” (199, rzadki, 10), `farma:miecz-swietlika`, `farma:rozdzka-kometa`, `farma:bicz-kometa`
(399, epicki, 5), `farma:klasa-astronautka` „Wyprawa: Sowa-Astronautka”, `farma:klasa-piratka` „Wyprawa: Sowa-Piratka”,
`farma:klasa-ogrodniczka` „Wyprawa: Sowa-Ogrodniczka-Ninja” (149, legendarny, 1). Butik: `SECTIONS` + `{ id:
"kopalnia", tab: "gry", label: "Sowia Farma · Kopalnia" }`, półka z `entry.section`, jeśli jest; ikony kafelków — od 2026-12-06 rysunki SVG
z `shared/dziupla/butik-icons.js` (mikstury, Packa, Kapeć, broń premium, klasy premium, wygląd w kopalni; wcześniej
emoji 🧪 ❤️ 🪰 🩴 🗡️ ☄️ 🪢 🚀 🏴‍☠️ 🥷 — rozdz. 9r.12).

### 9k.7. Odstępstwa od Analizy 9

- Klasy premium nie mają drugiej ręki ani stroju z Kuźni (mają własny strój); noszą swoją broń, Kapeć, amulety
  i mikstury.
- Abordaż od razu otwiera skrzynki (łupy w wyprawie) zamiast przyciągać je na środek — mniej stukania na telefonie.
- Astronautka nie ma osobnego „podskoku” nad ćmami — Orbita daje chwilę bez ran (`shield`) i odpycha ćmy.
- Siła broni klas premium = najlepsza broń z Kuźni dowolnej klasy (`forged`), żeby klasa „na jedną wyprawę” była tak
  samo przydatna na głębokich poziomach jak zwykłe (moc jak zwykłe klasy).

## 9l. Górska Grota (etap K5b, 2026-12-03)

Drugie nowe miejsce wypraw z drogowskazu (Analiza 9, rozdz. 3.7 i 4.8): skalne półki, wodospadziki, stalaktyty, mech
i kryształki w ścianach; szkodniki „cute” — turkucie podjadki (wyskakują spod ziemi), opuchlaki, chrabąszcze; łupy —
kamienie, rudy i kryształy jak w kopalni oraz górskie zioła; boss Turkuć Olbrzym. Otwiera ją rekord **−20** w kopalni.
Kopalnia była otwarta przez cały czas prac (nowe pola są dopisywane; stary zapis z miejscem „grota” — dawniej „wkrótce”
— byłby teraz poprawny).

### 9l.1. Katalog (`data/mine.js`, `data/items.js`)

- `PLACES.grota` — bez `soon` (w grze; `open: 20`).
- **`GROTTO_ZONES`** — trzy strefy co 10 poziomów (potem od nowa z „II”): `polki` „Skalne półki” `{ kamien: 40, miedz:
20, "krysztal-blekitny": 15, "ziola-szarotka": 15, srebro: 10 }`, `wodospady` „Grota wodospadów” `{ kamien: 35,
srebro: 20, "krysztal-blekitny": 15, "ziola-arnika": 15, "krysztal-kozi": 15 }`, `stalaktyty` „Sala stalaktytów”
  `{ kamien: 30, srebro: 20, zloto: 15, "ziola-macierzanka": 15, "krysztal-ksiezycowy": 10, "krysztal-kozi": 10 }`.
  **`GROTTO_HERBS`** = `["ziele:szarotka", "ziele:arnika", "ziele:macierzanka"]`. `zoneOf(level, "grota")` — z
  `GROTTO_ZONES` (mapa `PLACE_ZONES = { kopalnia: ZONES, las: FOREST_ZONES, grota: GROTTO_ZONES }`).
- `ROCKS` — skałki z ziołami (`place: "grota"`): `ziola-szarotka` „Skałka z szarotkami” (`hits` 3, `pick` 0,
  `ziele:szarotka`), `ziola-arnika` „Skałka z arniką” (3, 0, `ziele:arnika`), `ziola-macierzanka` „Skałka
  z macierzanką” (3, `pick` 1 — miedziany kilof, `ziele:macierzanka`). Pozostałe kamienie groty — kamienie kopalni.
- `PLAIN_DROPS.grottoHerb: 0.06` — zwykły kamień w grocie czasem daje górskie zioło.
- `FOES` — szkodniki groty (`place: "grota"`): `turkuc` „Turkuć podjadek” (`hp` 4, `damage` 1, `speed` 1,1, `from` 1,
  `weight` 30, **`burrow: true`**), `opuchlak` „Opuchlak” (5, 1, 0,5, 1, 30, **`tough: true`**), `chrabaszcz`
  „Chrabąszcz majowy” (4, 1, 0,7, `from` 3, 25, **`rush: true`**). `PLACE_FOES.grota = ["turkuc", "opuchlak",
"chrabaszcz"]`.
- `PLACE_BOSS.grota` = `{ summon: "turkuc", variants: ["Turkuć Olbrzym", "Turkuć Miedziany", "Turkuć Srebrny",
"Turkuć Złoty"] }`.
- `EVENTS` — pole `grota`: `boss` → „Turkuć Olbrzym” / „Ziemia drży… ktoś wielki ryje tunel!”, `zrodelko` → „Górskie
  źródełko” / „Górskie źródełko — łyk leczy serduszka.”, `golab` → „Gołąb z listem zabłądził w grocie.”, `zagadka` →
  „Na skalnej ścianie są cztery znaki…”, `ciemny` → „Ciemna grota” / „Tu jest bardzo ciemno… ale skałki dają więcej.”;
  `komnata.places` = `["kopalnia", "grota"]` (Kryształowa komnata jest też w grocie). Grzybowego deszczu w grocie nie
  ma (strefy `grzybowa`, `swietliki`).
- `data/items.js` — `MINE_ITEMS`: `ziele:szarotka` „Szarotka” (9), `ziele:arnika` „Arnika” (6), `ziele:macierzanka`
  „Macierzanka” (7) — `place: "kwiaciarnia"` (Flora suszy je do bukietów); `MINE_KINDS` + `"ziele"`.

### 9l.2. Wyprawa i łupy (`sim/mine.js`, `world/mine-scene.js`)

- `generateLevel(..., { place: "grota" })`: kamienie stref groty, zwykły kamień `kamien` (drabina pod kamieniem jak
  w kopalni), przeciwnicy z `PLACE_FOES.grota` (`PLACE_FOES[where]` dla każdego miejsca poza kopalnią), na każdym
  poziomie 0–2 zioła do zebrania (`pickups` z `GROTTO_HERBS`; boss — 0).
- Łupy: pomocnicze `zoneRocks(zone)` = kamienie strefy z miejsca poziomu (`zoneOf(index × 10 + 1, zone.place)`) —
  `bestOre`, `zoneOre` i `zoneCrystal` liczą rudy i kryształy z kamieni strefy groty (prezent kózki, skrzynka, boss).
  `plainDrops` w grocie: bryłka Dziupaków, czasem zioło (`grottoHerb`), potem jak w kopalni (skamieniałości, nasiona).
  Skrzynia bossa — ruda, kryształy, sakiewka, amulet, czasem skamieniałość (jak w kopalni).
- Rekord: `mine.places.grota` (`best`, `runs`, `bosses`), rekord kopalni (`mine.best`) bez zmian.
- `world/mine-scene.js` — nazwa sceny poziomu: `PLACES[place].name` dla miejsc innych niż kopalnia („Górska Grota”).

### 9l.3. Walka (`sim/combat.js`)

- `COMBAT` + `popReach: 1.4`, `popTime: 0.6`, `surface: 3.5`, `digSpeed: 1.3`, `rushGain: 0.6`, `rushMax: 2.2`.
  Przeciwnicy mają pola **`under`** (turkuć pod ziemią; na starcie `true` dla `burrow`, także dla małych turkuci
  bossa; siostry mszyc — `false`), **`surfaceT`** i **`rushT`**.
- **Turkuć** (`burrow`): pod ziemią (`under`) widać tylko kopczyk — `foeOf` i `foeNear` go pomijają (nie da się go
  stuknąć, cel znika), `hurtFoe` nic mu nie robi (ciosy, umiejętności), pociski przelatują nad nim, Orbita go nie
  odpycha, Gwiezdny deszcz go nie wybiera. W spokoju krąży przy domu jak ćma; w pościgu ryje do Sówki `speed × 1,3`,
  a gdy jest bliżej niż 1,4 kafelka i bez przerwy (`cd ≤ 0`) — **wyskakuje** (`under = false`, `surfaceT = 3.5`,
  `cd = 0.6`, zdarzenie `{ type: "pop", index }`); dalej niż `aggro × 1,6` — wraca do spokoju. Na wierzchu walczy
  jak ćma; po `surface` s (nie w trakcie świecenia) **znów się zakopuje** (`under`, `cd ≥ 1.1`, cel Sówki znika,
  zdarzenie `dig`).
- **Opuchlak** (`tough`): z dystansu dostaje połowę obrażeń (`COMBAT.armor` — jak ćma pancerna), z bliska całe.
- **Chrabąszcz** (`rush`): w pościgu `rushT` rośnie, szybkość × `min(2.2, 1 + rushT × 0.6)`; `rushT = 0` na początku
  świecenia (swój atak), po trafieniu przez Sówkę i w spokoju.
- Boss groty walczy jak inni bossowie (rozdz. 9i.1): „pyłek” to grudki ziemi (inny rysunek), w fazie 2 woła 3–5 małych
  turkuci (pod ziemią), w fazie 3 szarżuje (rysunek — ryje).

### 9l.4. Grafiki (`render/art/grotto.js`, nowy plik)

- `GROTTO_ART` — kolory stref (podłoga, podłoga 2, ściana, wierzch, mech, akcent): `polki` `#b9b3a6`, `#aca597`,
  `#5d6470`, `#78808c`, `#7cc96a`, `#8fc3ff`; `wodospady` `#a3c2c4`, `#97b6b8`, `#3f5f6e`, `#557888`, `#6fcf9a`,
  `#7fd8ff`; `stalaktyty` `#c2a99a`, `#b59c8d`, `#5a4258`, `#72566f`, `#a8d08a`, `#d9c9ff`. `STONE_ZONE` — kamienie
  groty rysuje `drawRock` z kopalni w kolorze skały strefy: `polki` → `kamienna`, `wodospady` → `lodowa`, `stalaktyty`
  → `krysztalowa`.
- `paintGrottoFloor(context, x, y, zone)` — szachownica dwóch odcieni, 0–2 kamyki (jak kopalnia); ozdoba z ziarna
  kafelka: półki — kępka mchu (3 owale; 20%), wodospady — kałuża (owal `accent` 0,75 z białym połyskiem; 18%),
  stalaktyty — mały stalagmit (trójkąt; 12%) albo gwiazdka-kryształek (13%).
- `paintGrottoWall(context, x, y, zone, { floorBelow, floorAbove, floorLeft, floorRight })` — wierzch z linią warstwy
  skały (półka), czasem kępka mchu; nad podłogą przednia ściana (dolne 40%, ciemniejszy pasek u dołu, kontur), kępki
  mchu zwisające z krawędzi (55%), ozdoba: wodospady — strużka wody (zaokrąglony pas `accent` 0,85, białe kreski,
  pianka; 30%), stalaktyty — trzy sople (50%) albo kryształek-gwiazdka (15%), półki — błękitny kryształek (25%);
  kontury przy podłodze jak w kopalni. `paintGrotto(context, level, zone)` — cały poziom.
- Zioła: `edelweiss` (szarotka — biała gwiazdka 7 płatków `#fbf8ef`, żółte kropki, szarozielone listki), `arnica`
  (arnika — 10 płatków `#ffc93c`, środek `#f08a24`), `thyme` (macierzanka — zielona poduszka, 7 kwiatków `#d68fd6`
  / `#b86fc8`); **`drawHerb(context, x, y, id, s)`**; **`drawGrottoRock(context, cx, cy, kind, { zone, crack })`**
  (kamień kopalni; skałka z ziołami — kamień z mchem i trzema roślinkami); **`drawGrottoPickup`** (zioło na podłodze);
  **`paintGrottoLoot(context, key)`** — ikona `ziele:*` w plecaku (render/art/items.js `paintMineLoot`).
- Szkodniki: **`drawMound(context, x, y, { time, reducedMotion, size })`** — kopczyk ziemi `#9a6a45` z grudkami
  `#7a5236`, drży i podrzuca grudki; `moleCricket` (turkuć: prążkowany odwłok `#b07a4f`, pancerzyk `#8a5a3a`, główka
  `#c08a5f`, łopatki-rękawiczki `#f4d9b8`, które kopią), `weevil` (opuchlak: czarny guziczek `#4a4258` w złote kropki,
  długi nosek z różowym końcem, czułki „w łokciu”), `cockchafer` (chrabąszcz: rudobrązowe pokrywy `#b5652e` z białymi
  ząbkami, futerko `#d9c3a8`, ciemna główka, wachlarzyki czułków, machające skrzydełka; rozpędzony — białe kreski).
  **`GROTTO_PESTS`**; **`drawGrottoPest(context, x, y, kind, { time, warn, flip, scared, reducedMotion, under, rush,
size })`** — turkuć `under` → kopczyk; świecenie i wykrzyknik jak u ciem; przepędzony: turkuć zapada się w kopczyk,
  opuchlak przewraca się na grzbiet, chrabąszcz odlatuje w górę.
- **`drawClodShot`** — grudka ziemi z listkiem i krążącymi okruszkami (zamiast pyłku bossa).
- **`GIANT_ART`** (pancerzyk, odwłok, łapki, kask): Olbrzym `#8a5a3a` / `#b07a4f` / `#f4d9b8` / `#f4c542`, Miedziany
  `#c0643a` / `#d9824b` / `#ffd9b8` / `#c9d3e0`, Srebrny `#8f99a8` / `#b9c3cf` / `#f1f5fa` / `#f4c542`, Złoty `#d9a520`
  / `#f4c542` / `#fff1c4` / `#ff9ccf`. **`drawGiantMoleCricket(context, x, y, { variant, phase, charge, time,
reducedMotion, size, scared })`** — wielki turkuć w kasku górnika ze świecącą lampką; od fazy 2 marszczy brewki,
  w fazie 3 do połowy w kopcu ziemi (ryje); świeci przed szarżą; pokonany zapada się i blednie.

### 9l.5. Gra (`render/mine.js`, `main.js`, `ui/mine-sheets.js`)

- `render/mine.js`: `scene.place === "grota"` → tło `paintGrotto`, kamienie i pęknięcia `drawGrottoRock`, zioła
  `drawGrottoPickup`, szkodniki `drawGrottoPest` (`under` z walki, `rush` = `min(1, rushT / 2)`; przed walką turkuć
  jako kopczyk), boss `drawGiantMoleCricket` (`drawBoss` — boss miejsca), grudki `drawClodShot`.
- `main.js`: `inGrotto()`; komunikaty: drabina „…wysunęła się zza skałki!”, faza 2 bossa „<imię> woła na pomoc małe
  turkucie — patrz na kopczyki!”, faza 3 „<imię> ryje coraz szybciej — gdy pokaże świecącą strzałkę, zaraz przekopie
  się do Sówki. Odleć w bok!”, wygrana „<imię> zakopuje się głęboko pod górą! Skrzynia bossa:”; podpowiedź na dole
  „Stuknij szkodnika — Sówka atakuje. Kopczyk to turkuć pod ziemią — zaraz wyskoczy. Kamień — kilof. Drabina w dół —
  dalej.”; zdarzenie `pop` — grudki (`burst("hoe")`), dźwięk `przekop` (0,3, ton 1,3) i raz na wyprawę „Turkuć
  wyskoczył spod ziemi! Gdy jest pod ziemią (kopczyk), nic go nie trafi — poczekaj.”; `dig` — grudki. Spacja / E
  pomija turkucie pod ziemią. Hak `mineFight()` podaje `under`, `mineScene()` — `name`.
- `ui/mine-sheets.js`: przycisk „Idę do groty! ↓”; karta Groty na drogowskazie — otwarta od rekordu −20 (inaczej
  kłódka i „rekord −20 w kopalni”).

### 9l.6. Testy

`tests/unit/farma-grota.test.mjs` (7 testów): otwarcie przy −20 i rekord groty (kopalnia bez zmian, nazwa sceny),
generator 300 poziomów (strefy, kamienie i skałki, szkodniki, zioła, drabina pod kamieniem, to samo ziarno), wydarzenia
(z komnatą, bez grzybowego deszczu, napisy groty), łupy (zioła u Flory, skałki z ziołami, boss — ruda i kryształy,
kolory bossa), turkuć (pod ziemią nietrafialny, wyskakuje obok Sówki, trafiony, znów się zakopuje), opuchlak (połowa
z dystansu) i chrabąszcz (rozpęd, zwolnienie po ataku), Turkuć Olbrzym (grudki, małe turkucie pod ziemią).
`farma-las.test.mjs` — drogowskaz: Grota otwarta od −20, Lochy od −30 (rozdz. 9m). E2E `farma-kopalnia.spec.js` („Górska Grota
K5b…”, 5 telefonów): Grota z rekordem −20, „Idę do groty!”, scena „Górska Grota” / „polki”, szkodniki groty i zioła,
turkuć `under`, przepędzenie szkodnika, Turkuć Olbrzym z małymi turkuciami, wygrana, wynik z nazwą miejsca i rekord
groty.

### 9l.7. Odstępstwa od Analizy 9

- Turkuć wyskakuje tuż przy Sówce i najpierw chwilę się „gramoli” (`popTime`) — kopczyk ostrzega, a nie zaskakuje
  raną; po kilku sekundach znów się zakopuje.
- Turkuć Olbrzym w fazie 3 szarżuje jak inni bossowie (ze strzałką), a rysunek pokazuje, że ryje.

## 9m. Lochy pod starym zamkiem (etap K5b, 2026-12-03)

Trzecie nowe miejsce wypraw z drogowskazu (Analiza 9, rozdz. 3.7 i 4.8): zamkowe piwnice, zbrojownia i skarbiec —
posadzka z płyt, ceglane mury z pochodniami, kratami, chorągwiami i tarczami herbowymi; zamiast kamieni gruz, beczki,
stare kufry i zbroje; szkodniki „cute” — stonki (celują i szarżują), przędziorki (pajęczynki), mączliki (krążą wokół
Sówki), wciornastki (po ataku uciekają); łupy — zamkowe skarby (dawne monety, srebrne kielichy, tarcze z herbem —
na targ) i rudy; boss **Królowa Mszyc**. Otwiera je rekord **−30** w kopalni. Kopalnia była otwarta przez cały czas
prac (nowe pola są dopisywane; zapis z miejscem „lochy” — dawniej „wkrótce” — byłby teraz poprawny).

### 9m.1. Katalog (`data/mine.js`, `data/items.js`)

- `PLACES.lochy` — bez `soon` (w grze; `open: 30`).
- **`DUNGEON_ZONES`** — trzy strefy co 10 poziomów (potem od nowa z „II”): `piwnice` „Zamkowe piwnice” `{ gruz: 45,
beczka: 30, kufer: 15, miedz: 10 }`, `zbrojownia` „Zbrojownia” `{ gruz: 40, beczka: 15, kufer: 15, zbroja: 20,
srebro: 10 }`, `skarbiec` „Skarbiec” `{ gruz: 35, beczka: 15, kufer: 20, zbroja: 15, zloto: 15 }`. `zoneOf(level,
"lochy")` — z `DUNGEON_ZONES` (`PLACE_ZONES = { kopalnia: ZONES, las: FOREST_ZONES, grota: GROTTO_ZONES, lochy:
DUNGEON_ZONES }`). **`DUNGEON_COIN`** = `"zamek:moneta"` (monety do zebrania z posadzki), **`DUNGEON_CHEST`** = `1.5`
  (mnożnik szansy na skrzynkę w lochach).
- `ROCKS` — przeszkody lochów (`place: "lochy"`): `gruz` „Gruz” (`hits` 2, `pick` 0, bez łupu — zwykła przeszkoda),
  `beczka` „Beczka” (2, 0, `zamek:moneta`), `kufer` „Stary kufer” (3, `pick` 1 — miedziany kilof, `zamek:kielich`),
  `zbroja` „Stara zbroja” (4, 1, `zamek:herb`). Rudy w lochach — kamienie kopalni (`miedz`, `srebro`, `zloto`).
- `PLAIN_DROPS.dungeonCoin: 0.12` — gruz czasem kryje dawną monetę.
- `FOES` — szkodniki lochów (`place: "lochy"`): `stonka` „Stonka” (`hp` 6, `damage` 1, `speed` 0,8, `from` 1, `weight`
  30, **`dash: true`**), `przedziorek` „Przędziorek” (2, 1, 1,3, 1, 30, **`web: true`**), `maczlik` „Mączlik” (1, 1,
  1,6, 1, 25, `group: true`, **`circle: true`**), `wciornastek` „Wciornastek” (2, 1, 2,2, `from` 3, 20, **`scurry:
true`**). `PLACE_FOES.lochy = ["stonka", "przedziorek", "maczlik", "wciornastek"]` (lista miejsc w `PLACE_FOES`:
  kopalnia, las, grota, lochy).
- `PLACE_BOSS.lochy` = `{ summon: "mszyca", variants: ["Królowa Mszyc", "Królowa Mszyc Różana", "Królowa Mszyc
Fiołkowa", "Królowa Mszyc Złota"] }` — w fazie 2 woła mszyce z lasu (mszyce-dworzanki; jako pomocnicy bossa mają
  `bred: true` — nie przyprowadzają sióstr).
- `EVENTS` — pole `lochy`: `boss` → „Królowa Mszyc” / „Z ciemnego korytarza słychać dworskie trąbki…”, `zrodelko` →
  „Zamkowa studnia” / „Zamkowa studnia — łyk leczy serduszka.”, `golab` → „Gołąb z listem zabłądził w lochach.”,
  `zagadka` → „Na zamkowym murze są cztery znaki…”, `tunel` → „Tajne przejście” / „Za gruzem jest tajne przejście —
  prowadzi niżej!”, `ciemny` → „Zgasłe pochodnie” / „Pochodnie zgasły… ale beczki i kufry dają więcej.”. Kryształowej
  komnaty (`places: ["kopalnia", "grota"]`) i grzybowego deszczu w lochach nie ma. Komentarz nad `EVENTS`: pola `las`,
  `grota`, `lochy` — nazwa / napis w tym miejscu.
- `data/items.js` — `MINE_ITEMS`: `zamek:moneta` „Dawna moneta” (12), `zamek:kielich` „Srebrny kielich” (30),
  `zamek:herb` „Tarcza z herbem” (40) — **`place: "targ"`** (kupują je na targu, nie w Kwiaciarni; `sellPrice` zwraca
  cenę tylko dla `place` przedmiotu, więc lista „Sprzedaj” na targu je pokazuje, a „Sprzedaj wszystkie plony” — nie,
  bo to nie plony); `MINE_KINDS` + `"zamek"`. Komentarz: „`sell` — cena w miejscu `place` (Kwiaciarnia; zamkowe
  skarby z lochów — targ)”.

### 9m.2. Wyprawa i łupy (`sim/mine.js`)

- `generateLevel(..., { place: "lochy" })` (`dungeon = where === "lochy"`): zwykła przeszkoda **`gruz`** (`plainRock` —
  drabina pod gruzem, tajne przejście z gruzu), przeszkody stref lochów, przeciwnicy z `PLACE_FOES.lochy`, skrzynka
  z szansą `min(0.9, CHEST.chance × chest × 1.5)`, na każdym poziomie 0–2 dawne monety do zebrania (`pickups` z kluczem
  `DUNGEON_COIN`; boss — 0).
- Łupy: **`castleGoods(zone)`** — przeszkody strefy z łupem `zamek:*` (wagi jak przeszkody); `zoneCrystal` w lochach
  zwraca zamkowy skarb z `castleGoods` (zamiast kryształu: skrzynka na poziomie, skrzynia bossa 2–4 skarby i +2 przy
  komplecie amuletów); `bestOre` / `zoneOre` — rudy stref lochów (`zoneRocks`). `plainDrops` w lochach (gruz): bryłka
  Dziupaków (jak w kopalni), moneta (`dungeonCoin` 12%), nasiona roślin z kopalni (`seed`, gdy są w katalogu) — bez
  skamieniałości. Skrzynia bossa — ruda, skarby, sakiewka, amulet, czasem skamieniałość (jak w kopalni).
- Rekord: `mine.places.lochy` (`best`, `runs`, `bosses`), rekord kopalni (`mine.best`) bez zmian. Nazwa sceny poziomu —
  „Lochy pod starym zamkiem” (`PLACES.lochy.name`).

### 9m.3. Walka (`sim/combat.js`)

- `COMBAT` + `dashReach: 2.8`, `dashWarn: 0.8`, `dashSpeed: 6`, `dashTime: 0.5`, `dashHit: 0.6`, `webEvery: 2`,
  `webLife: 7`, `circleRadius: 0.9`, `circleSpin: 1.8`, `scurry: 1.3`. Pola przeciwnika (dopisywane w biegu): `aimT`,
  `dashT`, `dx`, `dy` (stonka), `webT` (przędziorek), `scurryT` (wciornastek).
- **`strike(combat, foe, owl, events)`** — wspólny cios przeciwnika (świecenie i szarża stonki): obrażenia
  `foeDamage` (Iskierka „Twarda skorupka” — pierwszy za darmo), `invuln = 1`, zdarzenie `{ type: "hurt", amount, kind,
index, front, sleep }`.
- **Stonka** (`dash`): w pościgu, gdy `cd ≤ 0` i odległość jest między `reach` (1,05) a 2,8 — **celuje**: stan `aim`
  na 0,8 s, kierunek `dx, dy` do Sówki (zapamiętany), `facing` w tę stronę, zdarzenie `{ type: "aim", index }`; potem
  stan `dash` na 0,5 s — biegnie prosto 6 kafelków na sekundę (ściana kończy bieg); bliżej Sówki niż 0,6 (bez
  `invuln`) — `strike` i koniec biegu; po biegu `chase` i `cd = 2.2`. Z bliska bije jak inni (świecenie).
- **Przędziorek** (`web`): w ruchu (nie w spokoju) co 2 s zostawia pajęczynkę `{ x, y, life: 7, kind: "web" }`
  w `combat.slime` (razem ze śluzem; najwyżej 12 plam). `stepSlime` — Sówka na plamie (|dx| < 0,45, |dy| < 0,35)
  zwalnia jak na śluzie (`slow`), zdarzenie **`{ type: "slime", kind }`** (`"web"` albo `"slime"`).
- **Mączlik** (`circle`): w pościgu leci do punktu na okręgu wokół Sówki (promień 0,9, w pionie × 0,8; kąt `t × 1,8 +
phase` — każdy pod swoim kątem) i z krążenia uderza (świecenie, gdy `distance ≤ reach`).
- **Wciornastek** (`scurry`): po swoim ataku (koniec świecenia) `scurryT = 1.3` — przez ten czas ucieka od Sówki
  zygzakiem (cel: 2 kafelki dalej, w bok `sin(t × 9) × 0,8`).
- Orbita przerywa celowanie i bieg stonki (stany `wind`, `aim`, `dash` → `chase`).
- Boss lochów walczy jak inni bossowie (rozdz. 9i.1): „pyłek” to krople spadzi (inny rysunek), w fazie 2 woła 3–5
  mszyc-dworzanek, w fazie 3 szarżuje (rysunek — rozkłada skrzydełka).

### 9m.4. Grafiki (`render/art/dungeon.js`, nowy plik)

- `DUNGEON_ART` — kolory stref (płyty, płyty 2, fugi, mur przód, mur wierzch, cegły, płomień, chorągiew): `piwnice`
  `#c9b8a3`, `#bca992`, `#9c8a76`, `#8a6f62`, `#a3877a`, `#b39283`, `#ffb347`, `#c9605a`; `zbrojownia` `#b9c0ca`,
  `#abb3be`, `#8b94a1`, `#5f6a7d`, `#77839a`, `#8792a7`, `#ffc94d`, `#5b8bd9`; `skarbiec` `#c9b5cb`, `#bba7be`,
  `#9a869d`, `#6a4f74`, `#836690`, `#977aa3`, `#ffd45e`, `#d94d7a`. `STONE_ZONE` — rudy rysuje `drawRock` z kopalni:
  `piwnice` → `kamienna`, `zbrojownia` → `lodowa`, `skarbiec` → `krysztalowa`. Stałe: `GOLD` `#f4c542`, `WOOD`
  `#b5774b`, `IRON` `#8f99a8`.
- `paintDungeonFloor(context, x, y, zone)` — szachownica dwóch odcieni, płyty z fugami (pozioma fuga w połowie, pionowe
  co pół kafelka, co drugi rząd przesunięte o ćwierć), czasem biały połysk; ozdoba z ziarna kafelka: piwnice — garść
  słomy (4 kreski `#e8c96a`; 16%), zbrojownia — podkówka (łuk `IRON`; 12%), skarbiec — złota moneta (18%) albo
  gwiazdka-błysk (8%).
- `torch(context, x, y, flame)` — pochodnia: poświata (gradient promieniowy 0,42), kij `WOOD`, uchwyt `IRON`, płomyk
  (trójkąt w kolorze `flame`) z jasnym środkiem.
- `paintDungeonWall(context, x, y, zone, { floorBelow, floorAbove, floorLeft, floorRight })` — wierzch: trzy rzędy cegieł
  (0,16 wysokości, co drugi przesunięty, odcienie z ziarna); nad posadzką przednia ściana (dolne 40%) z dwoma rzędami
  cegieł, ciemnym paskiem u dołu i konturem; ozdoba: pochodnia (22%; każda strefa), piwnice — okienko z kratą (14%),
  zbrojownia — chorągiew z gwiazdką (20%), skarbiec — tarcza herbowa (20%); kontury przy posadzce jak w kopalni.
  `paintDungeon(context, level, zone)` — cały poziom.
- Skarby: `crest(context, x, y, r, color)` — tarcza herbowa (dwa pola w kolorze i kremowe, złota gwiazdka);
  **`drawCoin(context, x, y, r)`** — dawna moneta (złoty krążek z koroną i połyskiem); `goblet` — srebrny kielich
  `#d6dde6` z rubinkiem; **`drawDungeonPickup(context, cx, cy)`** — dwie monety z błyskiem;
  **`paintDungeonLoot(context, key)`** — ikona `zamek:moneta` / `zamek:kielich` / `zamek:herb` w plecaku (tarcza
  `#5b8bd9`; render/art/items.js `paintMineLoot`).
- Przeszkody: `rubble` (gruz — 4 cegły w kolorze `brick` strefy, 2 kamyki), `barrel` (beczka — klepki, 2 obręcze
  `IRON`, wieczko), `trunk` (stary kufer `#8a5a3a` z wiekiem, okuciami, złotą kłódką i pajęczynką w rogu), `armor`
  (zbroja na stojaku — napierśnik `#c9d3e0`, naramienniki, hełm z przyłbicą, czerwone piórko); `cracks` — pęknięcia
  (jak kamienie kopalni). **`drawDungeonRock(context, cx, cy, kind, { zone, crack })`** — przeszkoda lochów albo ruda
  (`drawRock`).
- Szkodniki (pomocnicze `legs` — trzy pary przebierających nóżek, `blush`, `warnMark`): `beetle` (stonka: kremowa
  kopułka `#fff1c4` w czarne paski, pomarańczowa główka `#ff9d4d` z kropkami, czułki), `mite` (przędziorek: czerwony
  `#e8604a` pajączek z ośmioma nóżkami i nitką do góry), `whitefly` (mączlik: białe pudrowe skrzydełka `#fbf8ef`
  machające szybko, żółtawe ciałko `#fff07a`), `thrips` (wciornastek: smukły bursztynowy `#c98d3a` z frędzlowanymi
  skrzydełkami). `PEST_SIZE` `{ stonka: 0.8, przedziorek: 0.72, maczlik: 0.8, wciornastek: 0.82 }`; **`DUNGEON_PESTS`**;
  **`drawDungeonPest(context, x, y, kind, { time, warn, aim, dash, flip, scared, reducedMotion, size })`** — mączlik
  unosi się; świecenie i wykrzyknik (`warn` albo `aim` — mocniejsza poświata); `dash` — trzy białe smugi za stonką;
  przepędzony: stonka przewraca się na grzbiet, przędziorek wspina się po nitce, mączlik odlatuje w górę, wciornastek
  ucieka w bok — i blednie.
- **`drawWebSpot(context, x, y, life)`** — pajęczynka (6 nitek i 3 spłaszczone okręgi, biel 0,85; blednie z `life`).
- **`drawHoneyShot`** — kropla spadzi `#f4b942` z połyskiem i dwiema krążącymi kropelkami (zamiast pyłku bossa).
- **`APHID_QUEEN_ART`** (ciałko, brzuszek, rurki, lamówka płaszcza): Królowa Mszyc `#9ad86a` / `#c8ef9f` / `#6fae45` /
  `#e8465a`, Różana `#ff9fb2` / `#ffd0da` / `#e8708a` / `#8f5bd9`, Fiołkowa `#b79cff` / `#dccfff` / `#8c6fe0` /
  `#f4c542`, Złota `#f4c542` / `#fff1a8` / `#d9a520` / `#5b8bd9`. **`drawAphidQueen(context, x, y, { variant, phase,
charge, time, reducedMotion, size, scared })`** — pulchna mszyca (gruszka) z jaśniejszym brzuszkiem, dwiema rurkami
  na grzbiecie, gronostajowym płaszczykiem (biały z czarnymi ogonkami, kolorowa lamówka), złotą koroną z klejnotami,
  oczkami i długimi czułkami; od fazy 2 marszczy brewki, w fazie 3 rozkłada przezroczyste skrzydełka `#e6f4ff`
  (machają) i unosi się; świeci przed szarżą; pokonana odfruwa w górę i blednie.

### 9m.5. Gra (`render/mine.js`, `main.js`, `ui/mine-sheets.js`, `render/art/items.js`)

- `render/mine.js`: `castle = scene.place === "lochy"` → tło `paintDungeon`, przeszkody i pęknięcia `drawDungeonRock`,
  monety `drawDungeonPickup`, szkodniki `drawDungeonPest` (`aim` — stan `aim`, `dash` — stan `dash`; przed szarżą
  **strzałka** `art.drawChargeWarning` od stonki do punktu `dx, dy × 6 × 0,5`, pulsuje), pajęczynki `drawWebSpot`
  (`life / webLife`; śluz dalej `forest.drawSlime`), boss `drawAphidQueen`, krople `drawHoneyShot`.
- `render/art/items.js` — `paintMineLoot` woła też `paintDungeonLoot` (ikony zamkowych skarbów).
- `main.js`: `inDungeon()`; komunikaty: drabina „Wszystkie szkodniki przepędzone — drabina w dół wysunęła się zza
  beczki!”, faza 2 bossa „<imię> woła na pomoc mszyce-dworzanki!”, faza 3 „<imię> rozkłada skrzydełka! Gdy pokaże
  świecącą strzałkę, zaraz szarżuje. Odleć w bok!”, wygrana „<imię> wraca na tron w zamkowej wieży! Skrzynia bossa:”;
  podpowiedź na dole „Stuknij szkodnika — Sówka atakuje. Strzałka stonki — zaraz szarża, odleć w bok! Gruz, beczka,
  kufer — kilof. Drabina w dół — dalej.”; zdarzenie `aim` — dźwięk `swist` (0,3, ton 1,2; do K7 — `przekop`) i raz na wyprawę
  „Stonka celuje — świecąca strzałka pokazuje, którędy zaraz pobiegnie. Odleć w bok!”; `slime` z `kind: "web"` — raz
  na wyprawę „Pajęczynka przędziorka — Sówka zwalnia, póki po niej chodzi.” (śluz — jak dotąd).
- `ui/mine-sheets.js`: przycisk „Schodzę do lochów! ↓”; karta Lochów na drogowskazie (zamek) — otwarta od rekordu −30
  (inaczej kłódka i „rekord −30 w kopalni”).

### 9m.6. Testy

`tests/unit/farma-lochy.test.mjs` (7 testów): otwarcie przy −30 i rekord lochów (kopalnia bez zmian, nazwa sceny,
cztery otwarte miejsca), generator 300 poziomów (strefy, przeszkody, szkodniki, monety, drabina pod gruzem, więcej
skrzynek niż w kopalni, tajne przejście z gruzu, to samo ziarno), wydarzenia (bez komnaty i grzybowego deszczu, zamkowe
napisy), łupy (skarby z beczek, kufrów i zbroi, monety, boss — ruda i skarby, kolory bossa, sprzedaż na targu, nie
u Flory), stonka (celuje, szarża rani stojącą Sówkę, unik w bok, ściana zatrzymuje, Orbita przerywa), przędziorek
(pajęczynki spowalniają, bledną), mączliki (krążą), wciornastek (ucieka po ataku), Królowa Mszyc (krople, mszyce bez
sióstr). E2E `farma-kopalnia.spec.js` („Lochy K5b…”, 5 telefonów): Lochy z rekordem −30, „Schodzę do lochów!”,
scena „Lochy pod starym zamkiem” / „piwnice”, szkodniki zamku i monety, podpowiedź, przepędzenie szkodnika, Królowa
Mszyc z mszycami-dworzankami, wygrana („wraca na tron w zamkowej wieży”), wynik z nazwą miejsca i rekord lochów.

### 9m.7. Odstępstwa od Analizy 9

- Stonka zamiast „twardej” walki szarżuje ze strzałką (jak bossowie) — szkodnik, który uczy uniku w bok.
- Mszyce-dworzanki Królowej to mszyce z lasu (ten sam rysunek), bez rozmnażania.
- Zamkowe skarby sprzedaje się na targu (Flora kupuje tylko kwiaty, kryształy i rośliny z lasu i groty). „Dawne
  monety (Dziupaki)” z tabeli rozdz. 3.7 to przedmiot `zamek:moneta` (12 Dziupaków na targu), a „ozdoby z zamku” —
  srebrne kielichy i tarcze z herbem na sprzedaż; zamkowe ozdoby do Przytulnego Gniazdka mogą dojść później (nagrody
  z wypraw — rozdz. F13).
- Kopalnia była otwarta przez cały czas prac — Lochy są nowym miejscem, a nowe pola zapisu się dopisują.

## 9n. Kuźnia Kozy Bogny i gablota na skamieniałości (etap K6, 2026-12-03)

Analiza 9, rozdz. 7.2 i 7.4. **Kuźnia Kozy Bogny** stoi na ulicy Sowiogrodu za Przytulnym Gniazdkiem (port przesunął się
o 5 kolumn w prawo) i otwiera się razem z kopalnią — gdy przyjdzie list Wujka Romana (dzień 29) albo przy Randze
Miasteczka 2, co pierwsze. Bogna kuje **od razu** (bez czekania do rana) za Dziupaki i rudę z kopalni: rzeczy klas
podstawowych i amulety trafiają do Skrzyni górniczej, kilof ulepsza się po kolei (stary → miedziany → srebrny → złoty →
tęczowy), herbatka z rumianku — za same Dziupaki. Rudę i kryształy bierze najpierw z plecaka, resztę ze skrzyni w domu.
**Gablota na skamieniałości** — ulepszenie w Stolarni (w ofercie dopiero przy otwartej kopalni), gotowe rano, staje
w chatce; stuknięcie pokazuje kolekcję. Kopalnia była otwarta przez cały czas prac: Kuźnia korzysta z pól zapisu, które
już były (`adventure.mine.pick`, `adventure.mine.stash`, `fossils`), a `levels.gablota` dopisuje się samo
(`UPGRADE_IDS`).

### 9n.1. Dane (`data/npcs.js`, `data/town.js`, `data/mine.js`, `data/upgrades.js`, `data/scenes.js`, `config.js`)

- `SHOPS.kuznia` (przed `tablica`): `name` „Kuźnia Kozy Bogny”, `npc` „Bogna”, `species` „koza”, `rank: 2` (numer na
  kłódce), **`mine: true`** (otwarta razem z kopalnią), `text` „Miecze, różdżki, bicze, tarcze, stroje i lepszy kilof —
  za Dziupaki i rudę z kopalni.”, `greetings`: „Brzdęk! Przyniosłaś rudę? Wykuję coś pięknego!”, „Ogień w palenisku
  gorący — co dziś kujemy?”, „Lepszy kilof rozbije nawet kamień ze złotem!”.
- `data/town.js`: `TOWN_W = 41`, `PORT_X = 34`, `shop("kuznia", 29, "Kuźnia Kozy Bogny", 32)` (drzwi po prawej stronie
  fasady — tak jest na rysunku `drawForge`), stragan, Henio, woda i pomost liczone od `PORT_X` (rozdz. 5.7).
- `data/mine.js`: `PICK_COSTS`, `PICK_TEXTS`, `PICK_LUCK` (rozdz. 9c.1). Ceny rzeczy z Kuźni (`GEAR[id].price`
  i `GEAR[id].ore`) — jak w katalogu z etapu K1 (rozdz. 9c.1, `tier` 1–4).
- `UPGRADES.gablota` (Stolarnia, za `podstawki`): `kind: "flag"`, `name` „Gablota na skamieniałości”, **`mine: true`**,
  jeden poziom `cost(1500, {}, { warzywo: 10 })`.
- `houseScene` — obiekt `{ id: "gablota", kind: "showcase", name: "Gablota", x: 5, y: 3, w: 2, requires: "gablota" }`
  (niska witryna pod oknem, obok skrzyni). `objectAt` (`data/maps.js`) pomija obiekt z `requires`, gdy
  `levels[requires]` = 0 — bez gabloty to zwykła podłoga.
- `REASONS`: `kuznia-zamknieta`, `brak-rudy` (rozdz. 4).

### 9n.2. Logika (`sim/economy.js`, `sim/forge.js` — nowy plik, `sim/mine.js`)

- `sim/economy.js`: `mineOpen` (przeniesiona z `sim/mine.js`), `upgradeAvailable` — `mine` wymaga `mineOpen`,
  `shopOpen` — sklep z `mine` według `mineOpen` (rozdz. 6.7). `shopOffers(state, "kuznia")` → `[]` (Kuźnia ma własną
  ofertę).
- `sim/forge.js` (czyste funkcje na stanie):
  - `TEA = "mikstura:herbatka"`, `TEA_MAX = 99` (najwięcej herbatek w Skrzyni górniczej).
  - `FORGE_GROUPS` — `[{ id: "wojowniczka", name: "Wojowniczka" }, { id: "czarodziejka", … }, { id: "poszukiwaczka",
… }, { id: "amulet", name: "Amulety dla każdej klasy" }]` (klasy z `BASIC_CLASS_IDS`, nazwy z `CLASSES`).
  - `FORGE_GEAR` — rzeczy z `GEAR` z ceną (`price > 0`) i bez `premium` (29 rzeczy), posortowane: grupa (klasa
    pierwsza w `classes`; amulety na końcu), slot (`bron`, `reka`, `stroj`, `amulet`), cena. `forgeGroup(id)` — grupa
    rzeczy (Latarka — Czarodziejki i Poszukiwaczki — stoi u Czarodziejki).
  - `oreCount(state, key)` — sztuki w plecaku + w skrzyni (`countAnyQuality`). `forgeCheck(state, cost)` → `{ ok,
money (czy starczy Dziupaków), missing: [{ key, need, have }] }`. `payForge` (wewnętrzna): Dziupaki
    (`state.money`, `stats.spent`), potem każda ruda — najpierw `takeAnyQuality` z plecaka, reszta ze skrzyni.
  - `gearCost(id)` → `{ money: price, ore }` albo `null` (rzecz nie z Kuźni). `nextPick(state)` → `{ level, name, cost }`
    (poziom `pick + 1`) albo `null` (tęczowy).
  - `forgeGear(state, id)` → `{ ok: true, id, name }` i `mine.stash[id] = 1`; odmowy po kolei: `kuznia-zamknieta`,
    `zablokowane` (nie z Kuźni), `juz-jest` (już w Skrzyni górniczej), `za-malo-dziupakow` (najpierw Dziupaki) albo
    `brak-rudy` (z `missing`) — przy odmowie nic nie jest zabierane.
  - `forgePick(state)` → `{ ok: true, level, name }` (`mine.pick = level`; od razu — także w trakcie wyprawy);
    `kuznia-zamknieta`, `juz-jest` (tęczowy), `za-malo-dziupakow`, `brak-rudy`.
  - `buyTea(state, count = 1)` → `{ ok: true, count, left }` (60 Dziupaków za sztukę — `POTIONS[TEA].price`;
    `count` zaokrąglony w dół, co najmniej 1); `kuznia-zamknieta`, `skrzynia-pelna` (ponad 99), `za-malo-dziupakow`.
  - `forgeOffers(state)` → `{ pick: { level, name, next: { level, name, cost, check } | null }, tea: { price, have },
gear: [{ id, group, cost, owned, check }] }` (`check` — `forgeCheck`, dla posiadanych `null`).
- `sim/mine.js` `breakRock` — szczęście złotego i tęczowego kilofa (rozdz. 9c.6).

### 9n.3. Ulica (`render/town.js`, `render/world.js`)

Kuźnia — `forgeFacade` (rozdz. 8c „Sklepy”), zamknięte drzwi — wspólne `closedDoor`, `npcGoat` z opcjami `apron`
i `scarf`, port od `PORT_X`, nowa latarnia w kolumnie 33. Klucz tła ulicy (`render/world.js`) zawiera po randze
`shopOpen(state, "kuznia") ? 1 : 0` — po otwarciu kopalni ulica rysuje się od nowa (otwarta Kuźnia z Bogną).

### 9n.4. Gablota (`render/interior.js`)

`fossilShowcase(context, x, y, fossils = [])` — `left = x + 0,1`, `top = y − 0,1`, szerokość 1,8: cień (środek x + 1,
y + 0,95; 0,85 × 0,07), dwie nóżki `WOOD_DARK` (0,1 × 0,34 od y + 0,6; w x `left + 0,12` i `left + 1,58`), skrzynka
`#e3b27a` 1,8 × 0,78 (r 0,07), granatowy aksamit `#3b3f7a` (`left + 0,08`, `top + 0,08`, 1,64 × 0,56) z ośmioma
dołkami w dwóch rzędach po 4 (kolejność `FOSSIL_IDS`; środek `left + 0,08 + (i % 4 + 0,5) × 0,41`, `top + 0,08 +
(⌊i / 4⌋ + 0,5) × 0,28`): znaleziona skamieniałość — ikona `paintMineLoot(itemInfo("skamienialosc:<id>"))` w skali
0,3 (przesunięcie −0,15; −0,17), brakująca — pusty dołek (elipsa `#2c2f60` 0,1 × 0,06). Szklana pokrywa
`rgba(205, 238, 250, 0.28)`, dwa ukośne odblaski (biel 0,7, grubość 0,035, od `top + 0,6` do `top + 0,12`, w x
`left + 0,35` i `left + 1,1`), mosiężna tabliczka `COLORS.gold` (0,6 × 0,08 na środku pod aksamitem). `drawHouse`
pomija obiekty z `requires` bez ulepszenia i rysuje `showcase` przez `fossilShowcase(…, state.fossils || [])`.

### 9n.5. Arkusze (`ui/forge-sheets.js` — nowy plik)

- `FORGE_ORES` — rudy i kryształy pokazywane na górze arkusza: `ruda:miedz`, `ruda:srebro`, `ruda:zloto`,
  `ruda:teczowa`, `krysztal:rozowy`, `krysztal:blekitny`, `krysztal:kozi`, `krysztal:ksiezycowy`.
- `gearEffect(id)` — co daje rzecz, części złączone „ · ”: `obrażenia N`, `zasięg N` (broń), `przyciąga łupy z N`,
  `zatrzymuje N% ran z przodu`, `+N serduszko/serduszka/serduszek`, `umiejętność wraca o N% szybciej`, `łupy +N%`,
  `widać o N kratki dalej`, `Gwiezdny deszcz: +N gwiazdka`, `strzałka do drabiny`, `Sówka nie zasypia`, `lot szybszy
o N%`, `kózka ma +1 serduszko` (np. Srebrny miecz — „obrażenia 3 · zasięg 1”, Kolczuga — „+2 serduszka”).
- `forgeCostText(state, cost)` — „300 Dziupaków + 5 × Ruda miedzi (masz 2)” (`dziupaki`, `itemInfo(key).name`,
  `oreCount`).
- `createForgeSheets({ sheets, state, items, toast, play, refresh })` → `{ forge, showcase }` (ikony 40 px CSS ×
  `iconRatio()`: `items.gearCanvas`, `items.canvasFor`, `items.toolCanvas("kilof", poziom)`).
  - `forge()` — tytuł „Kuźnia Kozy Bogny”, `className: "is-shop is-forge"`, akcja „Wróć na ulicę”. Treść
    (`div.farma-shop.farma-forge`): `p.farma-npc` „Bogna: „<powitanie dnia>”” (`greetings[day % 3]`), „Masz: N
    Dziupaków”, `p.farma-forge-ores` (`data-forge-ores` = liczba rodzajów) „Ruda i kryształy (plecak i skrzynia):
    Ruda miedzi 5 · …” albo „Nie masz jeszcze rudy ani kryształów — wykopiesz je w kopalni.”, notka „Bogna bierze rudę
    z plecaka i ze skrzyni w domu. Wykute rzeczy czekają w Skrzyni górniczej.” i lista `ul.farma-items` z nagłówkami
    grup `li.farma-shop-group` (`data-forge-group`): „Kilof” (`kilof`), „Na wyprawę” (`herbatka`), trzy klasy,
    „Amulety dla każdej klasy” (`amulet`).
  - Wiersz (`li.farma-item`, `data-forge-item`): ikona, nazwa, opis (`span.farma-price.farma-forge-effect`), koszt
    (`span.farma-price.farma-forge-cost`, `is-short` — Sówki nie stać), przyciski. Kilof — ikona i nazwa następnego
    poziomu, opis `PICK_TEXTS[następny]`, koszt „Teraz: <obecny>. 400 Dziupaków + 5 × Ruda miedzi (masz 3)”, przycisk
    „Wykuj” (`data-forge-buy="kilof"`); przy tęczowym — „Masz najlepszy kilof. …”, „Najwyższy poziom”, „Masz”
    (nieaktywny). Herbatka z rumianku — „leczy 1 serduszko · na pas mikstur”, „60 Dziupaków · w Skrzyni górniczej:
    N”, przyciski „Kup” (`data-forge-tea="1"`) i „×5” (`"5"`). Rzeczy klas — opis `gearEffect` (rzecz dwóch klas
    - „ · Tylko dla …” z `onlyFor`), koszt albo „Masz — w Skrzyni górniczej”, „Wykuj” / „Masz” (nieaktywny;
      `data-forge-buy="<id>"`).
  - Wynik (`settle`): udany — komunikat i dźwięk `zakup` („Miedziany miecz — czeka w Skrzyni górniczej!”, „Miedziany
    kilof gotowy! Rozbije twardsze kamienie już na następnej wyprawie.”, „Herbatka z rumianku × 5 — w Skrzyni
    górniczej.”) i arkusz od nowa w tym samym miejscu listy (`forge(true)` przenosi `scrollTop` ciała okna
    `[data-modal-body]` z poprzedniego arkusza); `brak-rudy` — „Brakuje: 5 × Ruda miedzi, 1 × Kozi kryształ. Wykopiesz je
    w kopalni.”; inne — `reasonText`. Zawsze `refresh()` (HUD i zapis).
  - `showcase()` — tytuł „Gablota”, `className: "is-showcase"`, akcja „Zamknij”; „Zebrane: N z 8. Skamieniałości
    trafiają się rzadko w zwykłych kamieniach (bursztynowe — w Bursztynowej strefie) i w skrzyniach bossów.” i osiem
    wierszy (`data-fossil`, `data-found` 1/0): znaleziona — ikona, nazwa, „w bursztynie” / „w kamieniu”; brakująca
    (`is-locked`) — pusta ikona, „???”, „jeszcze nie znaleziona”.

### 9n.6. Gra (`main.js`, `style.css`)

- `openShop`: zamknięta Kuźnia → komunikat „Kuźnia Kozy Bogny otworzy się razem z kopalnią — gdy przyjdzie list od
  Wujka Romana (po pierwszej porze roku) albo przy Randze Miasteczka 2.”; otwarta → `forgeSheets.forge()`.
- `useObject`: `showcase` → `forgeSheets.showcase()`. `const forgeSheets = createForgeSheets({ sheets, state: () =>
state, items, toast, play, refresh })`.
- Hak testów `mineSetFossils(ids)` — `state.fossils = [...ids]`.
- `style.css`: `.farma-forge-cost.is-short { color: #c2334a; opacity: 1; }`.

### 9n.7. Testy

`tests/unit/farma-kuznia.test.mjs` (9 testów): Kuźnia na ulicy (budynek 29–32, drzwi 32, port od `PORT_X`, woda
w granicach), zamknięta przed kopalnią i otwarta w dniu 29 / przy Randze 2 / po otwarciu kopalni, inne sklepy dalej
według rangi; katalog Kuźni (29 rzeczy, grupy po kolei, ruda przy każdej, miecze 300 / 900 / 2500 / 6000 + 5 / 8 / 10 /
12 rudy); kucie (najpierw plecak, potem skrzynia, `stats.spent`, „juz-jest”, lista braków, najpierw Dziupaki, rzeczy
spoza Kuźni); kilof po kolei z rudą do tęczowego; szczęście złotego kilofa (więcej rudy na tych samych poziomach);
herbatka (cena, limit 99); gablota (oferta Stolarni dopiero przy kopalni, rano, mebel tylko z ulepszeniem); rysunki
gabloty, kilofa i ulicy bez błędów; `gearEffect` i `forgeCostText`. Zmienione: `farma-katalog` (klucze `SHOPS`),
`farma-miasto` (port od `PORT_X`, `createRadialGradient` / `createLinearGradient` w atrapie płótna — `drawForge`),
`farma-wnetrza` (dom z gablotą). E2E `farma-kopalnia.spec.js` („Kuźnia K6…”, 5 telefonów): zamknięta Kuźnia —
komunikat bez arkusza; w dniu 30 arkusz z 6 grupami (od punktu 6.13 — 7, z półką „Bronie na wyprawę”, rozdz. 9zzj.8) i rudą, Miedziany miecz (300 + 5 rudy) w Skrzyni górniczej,
kilof bez rudy — „Brakuje: 5 × Ruda miedzi”, z rudą — Miedziany kilof, następny Srebrny na czerwono, herbatka ×5;
gablota w chatce (5, 3) — „Zebrane: 2 z 8”, brakujące „???”.

### 9n.8. Odstępstwa od Analizy 9

- Kucie i kilof są gotowe od razu (nie następnego ranka jak ulepszenia w Warsztacie) — po wyprawie można od razu
  wykuć coś za świeżo wykopaną rudę.
- Kuźnia otwiera się razem z kopalnią, nie przy Randze Miasteczka (kłódka pokazuje 2 — drugi sposób otwarcia).
- Koszt kilofa: Dziupaki jak motyka w Warsztacie Pójdźki + ruda danego poziomu (rozdz. 7.2 mówi tylko „jak narzędzia
  - ruda”). Złoty i tęczowy kilof dają czasem jedną rudę albo kryształ więcej (30%).
- Gablota jest ulepszeniem w Stolarni Puchacza za Dziupaki i warzywa (Analiza 9, rozdz. 10.4 wymienia gablotę też jako
  nagrodę przyjaźni z Bartkiem — w etapie 3 ta nagroda zmieni się na inną, np. podświetlaną gablotę).

## 9o. Skrzynia „Fruuu” i okno skrzynki sprzedaży (poprawki z 2026-12-06)

Dwie uwagi użytkownika: (1) w skrzyni w domu leżały nasiona, których nie da się sprzedać, i zajmowały miejsce —
każdy przedmiot ze skrzyni ma się dać usunąć z ostrzeżeniem o treści (dosłownie od właściciela) **„Czy na pewno kcesz
zrupić Fruuu [NazwaPrzedmiotu]?”**, żeby przy nowych przedmiotach nie trzeba było pamiętać o ich sprzedaży;
(2) przy przeciąganiu palcem zdarzało się przypadkiem trafić w skrzynkę sprzedaży na podwórku i sprzedać plony, które
miały zostać — potrzebne okno z potwierdzeniem sprzedaży.

### 9o.1. Logika (`sim/actions.js`, `sim/economy.js`)

- `discardFromChest(state, key)` (`sim/actions.js`, zaraz po `moveChest`): `count = countOf(state.chest, key)`;
  `count ≤ 0` → `fail("brak-przedmiotu")`; inaczej `takeFrom(state.chest, key, count)` (cały stos — klucz znika
  ze skrzyni, miejsce się zwalnia) → `{ ok: true, key, count }`. Działa dla każdego klucza (nasiona, plony, nawozy,
  urządzenia, łupy z kopalni, przedmioty, które dojdą później) — bez listy wyjątków.
- `boxCrops(state)` (`sim/economy.js`, przed `payBox`): klucze plecaka zaczynające się od `plon:` z
  `sellPrice(state, key, "skrzynka") > 0`, posortowane — to samo, co dawniej skrzynka brała hurtem przy stuknięciu
  (nasiona, trufle, piórka, łupy z kopalni zostają w plecaku).
- `shipAllToBox(state)`: dla każdego klucza z `boxCrops` — `shipToBox(state, key, state.bag[key])`; →
  `{ ok: count > 0, count (stosy), pieces (sztuki), reason: count ? undefined : "brak-przedmiotu" }`.
- `takeFromBox(state, key)`: `amount = countOf(state.box, key)`; 0 → `{ ok: false, reason: "brak-przedmiotu" }`;
  `!canAdd(state, key, amount)` → `{ ok: false, reason: "pelny" }` (stos zostaje w skrzynce); inaczej
  `takeFrom(state.box…)` + `addTo(state.bag…)` → `{ ok: true, key, count: amount }`. Do nocy (`payBox`) można się
  rozmyślić.
- `boxValue(state)`: suma `sellPrice(state, key, "skrzynka") × liczba` po `state.box` — dokładnie tyle, ile wypłaci
  `payBox` tej nocy (ceny dnia, który się kończy).

### 9o.2. Skrzynia w domu (`ui/sheets.js` — `chest()` i `discard(key)`)

- W sekcji „W skrzyni” (`direction === "do-plecaka"`) każdy wiersz ma po „Do plecaka” drugi przycisk **„Fruuu”**
  (`button("Fruuu", () => discard(key), { data: { discard: key } })`, klasa `farma-discard-button`,
  `aria-label` „Fruuu — wyrzuć <nazwa>”). Sekcja „Możesz odłożyć” (plecak) jest bez zmian.
- `discard(key)`: gdy w skrzyni już nie ma stosu — wraca do `chest()`. Inaczej arkusz `show({ title: "Fruuu?",
className: "is-discard" })`: `div.farma-discard[data-discard-item]` z wierszem `.farma-discard-row` (ikona
  `itemPic(key)` | `p.farma-discard-question` „Czy na pewno kcesz zrupić Fruuu <itemInfo(key).name>?”) i notką
  `.farma-note` „W skrzyni: × N. Cały stos odleci i już nie wróci.” Przyciski: **„Nie, zostaw”** (`primary` — fokus na
  nim, `data-discard-cancel`) → `chest()`; **„Fruuu!”** (`data-discard-confirm`, czerwony tekst) →
  `discardFromChest(ctx.state(), key)`; udane — komunikat „Fruuu! Odleciało ze skrzyni: <nazwa> × N.” i dźwięk
  `lisc` (głośność 0,5, wysokość 0,8), nieudane — `reasonText`; potem `ctx.refresh()` i `chest()`. Krzyżyk w nagłówku
  zamyka arkusz bez zmian.
- Przykład nazwy: `nasiona:rzodkiewka` → „Czy na pewno kcesz zrupić Fruuu Nasiona: Rzodkiewka?” (nazwa z `itemInfo`
  bez zmian, tekst pytania dosłownie jak w uwadze właściciela).

### 9o.3. Skrzynka sprzedaży (`ui/sheets.js` — `shipBox()`, `main.js`)

- `useObject` dla `shipbox`: gdy `boxCrops(state).length` albo coś leży w `state.box` → `sheets.shipBox()`; inaczej
  komunikat „Nie masz plonów do odłożenia.”. Samo stuknięcie (także przypadkowe przy przeciąganiu palcem) **niczego
  nie sprzedaje**. Import w `main.js`: `boxCrops` zamiast `shipToBox`.
- `shipBox()` — arkusz „Skrzynka sprzedaży” (`className: "is-shop is-shipbox"`, treść `div.farma-shop.farma-shipbox`):
  - notka „Plony w skrzynce sprzedadzą się w nocy — Dziupaki będą rano. Do wieczora możesz je jeszcze wyjąć.”;
  - `section.farma-group[data-side="plecak"]` „Plony w plecaku”: wiersze `li.farma-item[data-item]` z ikoną, nazwą,
    „<cena> / szt. · × N” (`sellPrice(…, "skrzynka")`) i **„Do skrzynki”** (`data-ship="<klucz>"` — cały stos
    `shipToBox`; udane — dźwięk `zakup`, nieudane — `reasonText`; arkusz rysuje się od nowa); pusto — „Nie masz plonów
    do sprzedania.”;
  - `section.farma-group[data-side="skrzynka"]` — nagłówek „W skrzynce — rano: <boxValue>” (pusta: „W skrzynce”),
    wiersze `li.farma-item[data-box-item]` z ikoną, nazwą, „× N · <cena × N>” i **„Wyjmij”** (`data-unship` —
    `takeFromBox`; pełny plecak — komunikat `REASONS.pelny` „Plecak pełny! Sprzedaj plony albo odłóż je do skrzyni.”); pusto — „Skrzynka jest pusta.”;
  - przyciski: **„Zostaw”** (`data-ship-cancel`, zamyka) i **„Sprzedaj wszystkie plony”** (`primary`, `data-ship-all`,
    nieaktywny bez plonów) → `shipAllToBox`; udane — komunikat „Plony w skrzynce sprzedaży (N) — Dziupaki będą rano.”
    i dźwięk `zakup`; arkusz rysuje się od nowa.
- Każda czynność bierze stan w chwili stuknięcia (`ctx.state()`), potem `ctx.refresh()` (HUD i zapis).

### 9o.4. Style

Opisane w rozdz. 10 („Fruuu” w skrzyni): `.farma-discard-button`, `.farma-discard-row`, `.farma-discard-question`,
`.farma-sheet [data-discard-confirm]`. Okno skrzynki sprzedaży używa istniejących klas (`.farma-shop`,
`.farma-group`, `.farma-item`, `.farma-price`, `.farma-empty`).

### 9o.5. Testy

- `tests/unit/farma-skrzynie.test.mjs` (3 testy): „Fruuu” — cały stos znika (nasiona, ruda), inne stosy zostają,
  drugi raz i nieznany klucz — `brak-przedmiotu`; skrzynka — `boxCrops` tylko plony (nasiona, trufla, ruda zostają),
  „Do skrzynki” i `takeFromBox` z powrotem, `shipAllToBox` (2 stosy, 7 sztuk; drugi raz — `brak-przedmiotu`),
  `boxValue` równe Dziupakom wypłaconym rano przez `advanceDay`; pełny plecak — „Wyjmij” odmawia (`pelny`), stos
  zostaje w skrzynce.
- E2E `tests/e2e/telefon/farma.spec.js` — „Sowia Farma: skrzynka sprzedaży pyta przed sprzedażą, a w skrzyni w domu
  „Fruuu” wyrzuca stos po pytaniu (uwagi 2026-12-06)”: stuknięcie skrzynki → okno, nic nie sprzedane; „Do skrzynki”
  → „Wyjmij” → plon z powrotem w plecaku; „Zostaw” zamyka bez sprzedaży; „Sprzedaj wszystkie plony” → oba stosy
  w skrzynce, przycisk nieaktywny; w domu nasiona rzodkiewki do skrzyni, „Fruuu” → arkusz „Fruuu?” z dokładnym
  pytaniem, „Nie, zostaw” → stos zostaje, „Fruuu!” → stos znika (ani w skrzyni, ani w plecaku).

## 9p. Muzyka i dźwięki kopalni (etap K7, 2026-12-06)

Od K7 kopalnia ma własną muzykę i własne odgłosy (Analiza 9, rozdz. 9). Muzyka jest wspólna dla kopalni, Ciemnego
Lasu, Górskiej Groty i Lochów pod starym zamkiem (rozdz. 9.2 analizy przewidywał to samo dla każdego miejsca). Odgłosy
zastępują tymczasowe dźwięki farmy (`przekop`, `gruchanie`, `rekord`, `humbak-plusk`), których kopalnia używała od K3.
Wszystko jest wygenerowane kodem skryptu `scripts/make-audio.mjs` (CC0, `assets/audio/LICENSES.md`); skrypt jest
deterministyczny — losowość ma stałe ziarno dla każdej nazwy, więc dopisanie nowych efektów nie zmienia istniejących
plików.

### 9p.1. Muzyka (`scripts/make-audio.mjs`)

- `stageTheme({ … })` (wspólny układ motywów Sowich Torów) dostał trzy nowe, opcjonalne parametry; bez nich motyw
  brzmi jak dawniej:
  - `pluck` (domyślnie `false`) — nuta melodii jako krótkie szarpnięcie (pizzicato): długość 0,03 s, obwiednia
    `{ a: 0,002, d: 0,12, s: 0, r: 0,1 }` zamiast `duration × beat × 0,85` i `{ a: 0,008, d: 0,15, s: 0,45, r: 0,08 }`;
  - `harmonics` (domyślnie `null`) — barwa melodii z alikwotów (`[[krotność, głośność]…]`), przekazywana do `voice`;
  - `after(channels, beat)` (domyślnie `null`) — dodatkowe głosy w tej samej pętli, wołane po perkusji.
- `barsToMelody(bars, label)` — takty `[[nuta | "-", długość w ćwierćnutach]…]` → lista `[nuta, początek, długość]`
  (każdy takt musi mieć 4 ćwierćnuty; inaczej błąd „<label>, takt N: zła długość”).
- Melodie poniżej: `nuta·długość` w ćwierćnutach, „-” — pauza, takty rozdzielone „|”.

| Plik (`music/`)         | Motyw                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Manifest                                                                                |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `farma-przedsionek.mp3` | `lobbyTheme` — `stageTheme`: 76 BPM, akordy F2/F3 A3 C4, A2/A3 C4 E4, B♭2/B♭3 D4 F4, C3/C4 E4 G4, F2/F3 A3 C4, D2/D3 F3 A3, G2/G3 B♭3 D4, C3/C4 E4 G4; melodia A4·1 C5·1 F5·2 \| E5·1,5 D5·0,5 C5·2 \| D5·1 F5·1 B♭4·2 \| G4·1 C5·1 E5·2 \| F5·1 E5·0,5 F5·0,5 A5·2 \| F5·1 D5·1 A4·2 \| B♭4·1 D5·1 G5·1 F5·1 \| E5·2 C5·2; `lead: "triangle"`, `leadGain` 0,14, `lowpass` 1600, `bass: "half"`, perkusja: tylko bęben na raz (`kick` 0,12, `snare` 0, `hat` 0); `after` — 40 trzasków ogniska: każdy w losowym miejscu pętli, szum 0,008 s (`d` 0,006, `gain` 0,25) przez filtr górnoprzepustowy 1500 Hz, głośność 0,05–0,13, w prawym kanale 0,003 s później i ×0,8                                                                                                                                                                                                                                                                                                                                                                                                                                          | „Sowia Farma — Przedsionek kopalni”, 76 BPM, głośność 0,38, 48 kb/s, 152 032 B, 25,26 s |
| `farma-kopalnia.mp3`    | `caveTheme()` — własny układ: 80 BPM, akordy A2/A3 C4 E4, F2/F3 A3 C4, G2/G3 B3 D4, E2/E3 G3 B3, A2/A3 C4 E4, F2/F3 A3 C4, D2/D3 F3 A3, E2/E3 G♯3 B3; w każdym takcie: bas trójkątem na 1 i 3 (`beat × 1,6`, `{ a: 0,01, d: 0,4, s: 0,5, r: 0,2 }`, 0,26), tło akordu — trzy sinusy przez cały takt (`{ a: 0,4, d: 1, s: 0,6, r: 0,5 }`, 0,035, panorama −0,5 / 0 / 0,5, vibrato 0,3–0,5 Hz, 0,003), ksylofon ćwierćnutami po dźwiękach akordu 1, 2, 3, 2 oktawę wyżej (0,02 s, `{ a: 0,001, d: 0,18, s: 0, r: 0,15 }`, 0,06, alikwoty [1, 1], [3,9, 0,2], [9,5, 0,05], panorama ±0,4 na zmianę); melodia dzwoneczków E5·1,5 C5·0,5 A4·2 \| -·1 F5·1 E5·1 C5·1 \| D5·2 B4·1 G4·1 \| -·1 E5·1 B4·2 \| A5·1,5 G5·0,5 E5·2 \| -·1 C6·1 A5·1 F5·1 \| F5·1 E5·1 D5·2 \| G♯5·2 B5·1 -·1 (0,03 s, `{ a: 0,001, d: 0,6, s: 0, r: 0,5 }`, 0,14, alikwoty [1, 1], [2,76, 0,25], [5,4, 0,08], panorama 0,15) na osobnych kanałach z echem `echo(…, beat × 0,75, 0,32)`; 7 kropli wody w losowych miejscach (ton 1400–2600 Hz → ×1,8 w 0,03 s, 0,12, echo 0,23 s / 0,3, losowa panorama, ×0,9); bęben na raz (`kick` 0,15) | „Sowia Farma — kopalnia (zwiedzanie)”, 80 BPM, głośność 0,4, 48 kb/s, 144 352 B, 24 s   |
| `farma-walka.mp3`       | `fightTheme` — `stageTheme`: 132 BPM, akordy jak w zwiedzaniu (a-moll, czwarty i ósmy takt E-dur: E2/E3 G♯3 B3) — przejście brzmi płynnie; melodia A4·0,5 C5·0,5 E5·0,5 A5·0,5 G5·0,5 E5·0,5 C5·1 \| F5·0,5 A5·0,5 C6·0,5 A5·0,5 F5·1 -·1 \| G5·0,5 B5·0,5 D6·0,5 B5·0,5 G5·0,5 D5·0,5 B4·1 \| E5·0,5 G♯5·0,5 B5·1 G♯5·0,5 E5·0,5 B4·1 \| A5·0,5 E5·0,5 A5·0,5 C6·0,5 B5·0,5 A5·0,5 E5·1 \| F5·0,5 C5·0,5 F5·0,5 A5·0,5 G5·0,5 F5·0,5 C5·1 \| D5·0,5 F5·0,5 A5·0,5 D6·0,5 C6·0,5 A5·0,5 F5·1 \| E5·1 G♯5·0,5 B5·0,5 E6·1 -·1; `lead: "saw"`, `leadGain` 0,16, `lowpass` 2200, `pluck: true`, `bass: "eighths"`, perkusja `k . . k s . . . k . k . s . . s` (`kick` 0,4, `snare` 0,16, `hat` 0,06)                                                                                                                                                                                                                                                                                                                                                                                                              | „Sowia Farma — walka”, 132 BPM, głośność 0,42, 48 kb/s, 87 614 B, 14,55 s               |
| `farma-boss.mp3`        | `bossTheme` — `stageTheme`: 120 BPM, d-moll: akordy D3/D4 F4 A4, B♭2/B♭3 D4 F4, C3/C4 E4 G4, A2/A3 C♯4 E4, D3/D4 F4 A4, B♭2/B♭3 D4 F4, G2/G3 B♭3 D4, A2/A3 C♯4 E4; melodia D5·1 A4·0,5 D5·0,5 F5·1 A5·1 \| B♭5·1,5 A5·0,5 F5·1 D5·1 \| E5·1 G5·0,5 E5·0,5 C5·1 E5·1 \| A5·2 C♯5·1 E5·1 \| F5·0,5 E5·0,5 D5·1 A5·1 D6·1 \| D6·1 B♭5·0,5 A5·0,5 F5·2 \| G5·1 B♭5·1 D6·0,5 C6·0,5 B♭5·1 \| A5·1,5 G5·0,5 E5·1 C♯5·1; organy-zabawki: `lead: "square"`, `leadGain` 0,09, `lowpass` 3000, `harmonics` [1, 1], [2, 0,5], [3, 0,3], [4, 0,15]; `bass: "eighths"`; perkusja marszowa `k . . . s . . k k . . . s . s .` (`kick` 0,45, `snare` 0,18, `hat` 0,05); `after` — chór „hu-hu” w taktach 2, 4, 6 i 8 (indeksy 1, 3, 5, 7; ćwierćnuty 2 i 3, w ósmym takcie 0,5 i 1,5): F4 D4, E4 A3, F4 D4, E4 A3, każda nuta dwoma głosami rozstrojonymi o ±0,6 % (panorama ±0,6), zjazd z ×1,06 w `beat × 0,3`, długość `beat × 0,7`, `{ a: 0,04, d: 0,2, s: 0,7, r: 0,15 }`, 0,07, alikwoty [1, 1], [2, 0,15], [3, 0,05], vibrato 5,5 Hz / 0,012                                                                            | „Sowia Farma — boss”, 120 BPM, głośność 0,5, 48 kb/s, 96 392 B, 16 s                    |

- Głośność w manifeście wyrównuje odczuwalną głośność (RMS pliku × `volume`): farma 0,086, dom 0,101, Sowiogród
  0,076, Przedsionek 0,080, zwiedzanie 0,084, walka 0,087, boss 0,075 (boss z 0,42 podniesiony do 0,5).
- Wszystkie cztery motywy: 8 taktów, pętla bez szwu (`circular`), stereo, odcisk początku pętli w manifeście.
- Rozmiar razem z odgłosami kopalni: 653 KB (budżet kopalni < 800 KB); cały katalog `assets/audio` — 2662 KB (< 3 MB).

### 9p.2. Odgłosy (`EFFECTS` w `scripts/make-audio.mjs`, mono 64 kb/s)

| Nazwa          | Podpis                                 | Synteza                                                                                                                                                                                                                                          | Głośność, głosy, odstęp |
| -------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- |
| `kilof`        | Kilof w kamień                         | 0,35 s: metaliczne „dzyń” 1850 Hz (0,02 s, `{ a: 0,001, d: 0,09, s: 0, r: 0,08 }`, 0,35, alikwoty [1, 1], [2,76, 0,5], [5,4, 0,25], [8,9, 0,1]) + „puk” 220 → 90 Hz w 0,05 s (0,6) + szum 0,06 s (`d` 0,04, 0,4, dolnoprzepustowy 2500 Hz)       | 0,5; 4; 0,04 s          |
| `kamien`       | Rozbity kamień                         | 0,6 s: „bum” 160 → 55 Hz (0,08 s, 0,7), pięć porcji szumu w 0 / 0,05 / 0,11 / 0,18 / 0,27 s (0,05 s, `d` 0,035, głośność 0,45 − 0,06 × i, filtr 1800 − 200 × i Hz), cztery kamyczki „tik” w 0,14 / 0,22 / 0,31 / 0,4 s (2400 + 370 × i Hz, 0,12) | 0,55                    |
| `krysztal`     | Kryształ („dzyń!”)                     | 1,2 s: E6, G♯6, B6, E7 co 0,045 s (`{ a: 0,001, d: 0,35, s: 0, r: 0,3 }`, 0,22, alikwoty [1, 1], [2,4, 0,3], [5,1, 0,1]) + iskra szumu 0,04 s (0,25, górnoprzepustowy 5000 Hz); pogłos `size` 0,9, `mix` 0,3                                     | 0,5                     |
| `drewno`       | Kilof w drewno („tok”)                 | 0,3 s: 520 Hz (0,03 s, `{ a: 0,001, d: 0,06, s: 0, r: 0,05 }`, 0,5, alikwoty [1, 1], [2,3, 0,35], [4,1, 0,12]) + szum 0,03 s (0,25, filtr 1600 Hz)                                                                                               | 0,5; 4; 0,04 s          |
| `machniecie`   | Machnięcie skrzydłem                   | 0,25 s: szum 0,1 s (`{ a: 0,03, d: 0,06, s: 0,3, r: 0,05 }`, 0,7) z filtrem dolnoprzepustowym 500 → 4000 Hz, całość przez górnoprzepustowy 350 Hz                                                                                                | 0,45; 4; 0,05 s         |
| `gwiazdka`     | Gwiazdka („pyk”)                       | 0,4 s: „pyk” 700 → 1500 Hz w 0,04 s (0,45) + błysk E7 od 0,03 s (`{ a: 0,001, d: 0,12, s: 0, r: 0,1 }`, 0,15, alikwoty [1, 1], [2,7, 0,2])                                                                                                       | 0,45; 4; 0,05 s         |
| `puf`          | Trafienie szkodnika („puf”)            | 0,25 s: 300 → 140 Hz w 0,04 s (0,5) + ciemny szum 0,07 s (`a` 0,003, `d` 0,05, 0,35, filtr 1500 Hz)                                                                                                                                              | 0,4; 4; 0,04 s          |
| `szelest`      | Szelest skrzydełek (szkodnik odlatuje) | 0,45 s szumu (`{ a: 0,02, d: 0,3, s: 0,4, r: 0,1 }`, 0,6, filtr 5000 Hz, górnoprzepustowy 900 Hz) × drżenie 24 Hz (0,5 + 0,5 sin) × wyciszanie do 0,4                                                                                            | 0,4; 3; 0,08 s          |
| `tupot`        | Tupot pajączków                        | 0,5 s: 10 „tik” co 0,04 s (co drugi +0,008 s), 900 + 260 × (i mod 3) Hz, 0,005 s, `{ a: 0,001, d: 0,012, s: 0, r: 0,01 }`, 0,3, alikwoty [1, 1], [3,1, 0,3]                                                                                      | 0,35; 2; 0,3 s          |
| `au`           | Sówka oberwała („ojej”)                | 0,5 s: piła 780 → 470 Hz w 0,22 s (`{ a: 0,01, d: 0,15, s: 0,5, r: 0,06 }`, 0,45, vibrato 14 Hz / 0,03) przez formanty 750 Hz (Q 3) + 1300 Hz (Q 5, ×0,5)                                                                                        | 0,5; odstęp 0,2 s       |
| `lyk`          | Łyk mikstury („glug”)                  | 0,8 s: dwa „glug” w 0 i 0,17 s (180 → 420 Hz w 0,08 s, krzywa 0,6, `{ a: 0,005, d: 0,07, s: 0,3, r: 0,04 }`, 0,55) + C6, E6, G6 od 0,36 s co 0,06 s (`{ a: 0,001, d: 0,2, s: 0, r: 0,15 }`, 0,16)                                                | 0,5                     |
| `swist`        | Ostrzeżenie (szkodnik zaraz uderzy)    | 0,45 s: 700 → 1600 Hz w 0,3 s (krzywa 1,5, `{ a: 0,02, d: 0,2, s: 0,6, r: 0,06 }`, 0,3, vibrato 9 Hz / 0,02)                                                                                                                                     | 0,4; odstęp 0,25 s      |
| `boss-faza`    | Boss zmienia fazę („buuu”)             | 1 s: piła G3 → D3 (196 → 147 Hz) w 0,6 s (`{ a: 0,05, d: 0,3, s: 0,7, r: 0,15 }`, 0,3, filtr 900 Hz, vibrato 6 Hz / 0,02) + kwadrat D4 → A3 (294 → 220 Hz, 0,12, filtr 1400 Hz); pogłos `size` 1, `mix` 0,25                                     | 0,5                     |
| `umiejetnosc`  | Umiejętność klasy                      | 0,9 s: A5, C♯6, E6, A6, C♯7 co 0,05 s (0,08 s, `{ a: 0,003, d: 0,2, s: 0,2, r: 0,2 }`, 0,15, alikwoty [1, 1], [2, 0,3], [3, 0,1]) + jasny szum 0,35 s (0,12, górnoprzepustowy 6000 Hz); pogłos 0,8 / 0,25                                        | 0,45                    |
| `drabina`      | Drabina w dół (dżingiel)               | 1,6 s: ksylofon E6, C6, A5, E5, A4 co 0,13 s (0,03 s, `{ a: 0,001, d: 0,25, s: 0, r: 0,2 }`, 0,3, alikwoty [1, 1], [4, 0,25], [9,2, 0,06]); pogłos 1,1 / 0,3                                                                                     | 0,5                     |
| `skrzynka`     | Skrzynka otwarta (dżingiel)            | 1,4 s: skrzypnięcie — piła 140 → 260 Hz w 0,22 s (0,18, filtr 1200 Hz, drżenie 30 Hz / 0,05) + C6, E6, G6, C7 od 0,26 s co 0,07 s (`{ a: 0,001, d: 0,3, s: 0, r: 0,25 }`, 0,2, alikwoty [1, 1], [3, 0,15]); pogłos 0,9 / 0,22                    | 0,5                     |
| `boss-wygrana` | Wygrana z bossem (fanfara)             | 2,6 s: kwadrat (filtr 3500 Hz, 0,14, vibrato 6 Hz / 0,008 po 0,15 s) G5 0 s / 0,12, G5 0,15 / 0,12, G5 0,3 / 0,12, C6 0,45 / 0,35, E6 0,85 / 0,2, G6 1,1 / 0,7 + akord trójkątem C4 E4 G4 C5 od 1,1 s (0,7 s, 0,12); pogłos 1 / 0,2              | 0,55                    |
| `omdlenie`     | Omdlenie (Sówka mdleje)                | 1,8 s: gwizdek 1200 → 300 Hz w 0,9 s (krzywa 0,8, 0,3, vibrato 7 Hz / 0,02) + E5, C5, A4 od 0,95 s co 0,18 s (`{ a: 0,002, d: 0,3, s: 0, r: 0,25 }`, 0,25, alikwoty [1, 1], [3, 0,2]); pogłos 1 / 0,25                                           | 0,5                     |
| `powierzchnia` | Powrót na powierzchnię (dżingiel)      | 1,8 s: C5, E5, G5, C6, E6 co 0,09 s (`{ a: 0,002, d: 0,3, s: 0,2, r: 0,25 }`, 0,2, alikwoty [1, 1], [2, 0,2], [3, 0,08]) + dwa ćwierknięcia 2800 → 4200 Hz w 0,6 i 0,75 s (0,12); pogłos 0,9 / 0,2                                               | 0,5                     |

### 9p.3. Konfiguracja i nastrój walki (`config.js`, `sim/combat.js`)

- `SCENE_MUSIC` — już bez `przedsionek` i `kopalnia` (do K7 grała tam `farma-dom`).
- `MINE_MUSIC = { przedsionek: "farma-przedsionek", spokoj: "farma-kopalnia", walka: "farma-walka", boss:
"farma-boss" }`, `MINE_MUSIC_CALM = 3` (sekundy spokoju po walce, zanim wróci zwiedzanie), `MINE_MUSIC_FADE = 1,2`
  (przenikanie w kopalni; poza kopalnią 0,8 s).
- `MINE_SOUNDS` — 20 odgłosów wczytywanych przy pierwszym wejściu do kopalni: 19 nowych z rozdz. 9p.2 i `koza-meee`.
- `fightMood(combat)` (`sim/combat.js`, czysta funkcja): brak walki → `"spokoj"`; boss, który jeszcze nie odleciał →
  `"boss"`; obrona kózki w toku (`combat.goat && !combat.goat.done`) → `"walka"`; jakikolwiek nieprzepędzony
  przeciwnik w stanie z `FIGHTING = new Set(["chase", "wind", "dash", "aim"])` (goni, świeci przed ciosem, szarżuje,
  celuje — także turkuć ryjący pod ziemią) → `"walka"`; inaczej `"spokoj"` (szkodniki śpią na swoich miejscach albo
  wszystkie przepędzone; złota ćma tylko ucieka).

### 9p.4. W grze (`main.js`)

- `musicName()` — Przedsionek → `MINE_MUSIC.przedsionek`; poziom (`scene.kind === "kopalnia"`, także las, grota
  i lochy) → `MINE_MUSIC[mineMood()]`; reszta → `SCENE_MUSIC[scene.kind] || SCENE_MUSIC.farma`.
- `mineMood()` — `fightMood(fight)`; `"boss"` od razu; przy `"walka"` zapamiętuje czas gry w `fightMusicAt`; zwraca
  `"walka"`, dopóki od ostatniej chwili walki minęło mniej niż `MINE_MUSIC_CALM` s (bez skakania muzyki, gdy szkodnik
  na moment zgubi Sówkę), potem `"spokoj"`. `showLevel()` zeruje `fightMusicAt` (`-Infinity`) — nowy poziom zaczyna się
  od zwiedzania (albo od razu bossa).
- `syncMusic()` — `audio.playMusic(musicName(), { fade: inMine() ? MINE_MUSIC_FADE : 0,8 })`; woła ją też co klatkę
  `mineFightStep` (silnik nie robi nic, gdy melodia się nie zmienia).
- `preloadMineSounds()` — raz na sesję, w `enterMine()`: `audio.preload(MINE_SOUNDS)` (gdy silnik ma `preload`).
- `jingle(name, seconds = 2, options)` — `play(name, options)`, ściszenie muzyki `audio.duck(0,3, { attack: 0,15 })`
  i po `seconds` s `audio.unduck({ release: 0,8 })` (jeden wspólny licznik `jingleTimer`).
- `rockSounds(kind)` → `[uderzenie, rozbicie, wysokość]`: kryształy (`krysztal…`) — `kilof` / `krysztal` / 1,3;
  pniak, świerczyna, dziupla, pniak z opieńkami — `drewno` / `drewno` / 1, beczka i kufer — 0,85; krzak i górskie zioła
  (`ziola-…`) — `siew` / `siew` / 0,7; zbroja — `kilof` / `kamien` / 1,5; reszta (kamień, rudy, tęczowa żyła, gruz)
  — `kilof` / `kamien` / 1.
  `hitRock`: uderzenie `play(uderzenie, { volume: 0,45, pitch })`, rozbicie `play(rozbicie, { volume: 0,5, pitch:
drewno ? pitch × 0,75 : 1 })`.
- Pozostałe odgłosy (głośność, wysokość): „Schodzę!” i drabina w dół — `drabina` (0,45); powrót — `powierzchnia`
  (0,5), omdlenie — `omdlenie` (0,5); przepędzenie bez walki — `hu-hu` (0,4) + `szelest` (0,4); skrzynka —
  `skrzynka` (0,5); atak z dystansu (gwiazdka, pocisk) — `gwiazdka`, z bliska — `machniecie` (0,45); rana — `au` (0,5), cios bez
  bólu (Twarda skorupka) — `kilof` (0,3, 1,6); trafienie — `puf` (0,35); przepędzony szkodnik — `szelest` (0,45),
  wezwana ćma / pająk kózki — `szelest` (0,35, pająk 1,3); faza bossa — `boss-faza` (0,5); mszyca-siostra (`breed`)
  — `szelest` (0,25, 1,6); celowanie stonki (`aim`) — `swist` (0,3, 1,2); szarża (`charge`) — `swist` (0,4, 0,8);
  ostrzeżenie (`warn`) — `swist` (0,18); pająki ze szczelin (`spider`) — `tupot` (0,35); wezwanie (`summon`) —
  `szelest` (0,35, 0,8); ugryzienie kózki (`goatBite`) — `koza-meee` (0,35, 1,2), najwyżej raz na 1,2 s czasu gry
  (`meeAt`); kózka uratowana — `koza-meee` (0,5) + `skrzynka` (0,4); Abordaż — `skrzynka` (0,5); wygrana z bossem —
  `jingle("boss-wygrana", 3, { volume: 0,55 })`; skrzynia-zagadka otwarta — `jingle("skrzynka", 1,6, { volume:
0,55 })`; umiejętność — `umiejetnosc` (0,45); mikstura — `lyk` (0,5). Bez zmian: grudki turkucia (`pop`) —
  `przekop`, Orbita — `lisc`, Deszczyk — `humbak-plusk`.
- Haki testowe: `musicFor()` — `musicName()` (nazwa melodii także bez odblokowanego dźwięku); `mineStep(s)` po krokach
  woła `syncMusic()` (w teście zegar świata stoi).

### 9p.5. Testy

- `tests/unit/audio.test.mjs`: manifest ma cztery nowe motywy; test „Sowia Farma (K7)” — `MINE_MUSIC` w kolejności
  przedsionek, spokój, walka, boss; każdy motyw w pętli, 8 taktów (`duration = 8 × 4 × 60 / bpm`), < 170 KB, plik
  w `LICENSES.md`; walka szybsza od bossa, boss szybszy od zwiedzania; każdy z `MINE_SOUNDS` w manifeście, bez
  powtórek, wśród nich `kilof`, `machniecie`, `au`, `lyk`, `boss-wygrana`, `omdlenie`; odgłosy i motywy kopalni razem
  < 800 KB.
- `tests/unit/farma-walka.test.mjs` — „nastrój muzyki (K7)”: bez walki — spokój; ćma śpi — spokój; ćma zauważyła
  Sówkę — walka; wszystkie przepędzone — spokój; poziom z bossem — boss od wejścia, po wygranej spokój; obrona kózki —
  walka, po końcu — spokój.
- E2E `tests/e2e/telefon/farma-kopalnia.spec.js`: K3 — w Przedsionku `musicFor()` = `farma-przedsionek` (i grana
  melodia, gdy dźwięk odblokowany), po wyjściu z kopalni `farma`; K4 — ćma rani Sówkę → `farma-walka`; K5 — poziom
  z bossem → `farma-boss`.

### 9p.6. Odstępstwa od Analizy 9

- Nazwa motywu poziomu 0 to `farma-przedsionek` (w analizie roboczo `farma-poziom-0`).
- Pętle mają 8 taktów jak wszystkie motywy gier (zwiedzanie 24 s, walka 14,5 s, boss 16 s, Przedsionek 25,3 s), a nie
  ok. 60 / 40 s z analizy — mieszczą się w budżecie i zmieniają się razem z nastrojem walki.
- Jedna muzyka dla wszystkich miejsc wypraw (las, grota, lochy grają motywy kopalni) — własne motywy miejsc można
  dopisać później bez zmian w logice (`MINE_MUSIC` według miejsca).

## 9q. Wygląd z Sowiego Butiku w kopalni (reszta etapu K8, 2026-12-06)

Reszta etapu K8 z Analizy 9 (rozdz. 7.3, tabela „Za Wypluffki”): pięć rzeczy „tylko wygląd” — Lampa-humbak,
hełm-czajniczek, kapelusz-galaktyka, kapelusz poszukiwaczki z piórem humbaka i Wagonik-rakieta. Kupuje się je raz
(nie są zapasem), Farma odbiera je z dziennika `kupione` Sowiego Banku (jak ozdoby z Butiku — rozdz. 9h), od razu są
założone, a w Przedsionku kopalni można je zdjąć i założyć z powrotem. Nie zmieniają działania: czapki zastępują
rysunek nakrycia głowy klasy, lampa świeci obok Sówki (zasięg „sowich oczu” bez zmian), wagonik tylko zwozi Sówkę na
pierwszy poziom wyprawy.

### 9q.1. Katalog (`data/mine.js`)

- **`LOOKS`** (zamrożony obiekt, klucze w tej kolejności; każdy wpis zamrożony i ma pole `id` równe kluczowi):

| Klucz                       | `name`                                  | `kind`   | `classes`           | `butik`                    | `note`                              |
| --------------------------- | --------------------------------------- | -------- | ------------------- | -------------------------- | ----------------------------------- |
| `wyglad:lampa-humbak`       | Lampa-humbak                            | `lampa`  | `null` (każda)      | `farma:lampa-humbak`       | „Tylko wygląd · każda klasa”        |
| `wyglad:helm-czajniczek`    | Hełm-czajniczek                         | `czapka` | `["wojowniczka"]`   | `farma:helm-czajniczek`    | „Tylko wygląd · Wojowniczka”        |
| `wyglad:kapelusz-galaktyka` | Kapelusz-galaktyka                      | `czapka` | `["czarodziejka"]`  | `farma:kapelusz-galaktyka` | „Tylko wygląd · Czarodziejka”       |
| `wyglad:kapelusz-humbak`    | Kapelusz poszukiwaczki z piórem humbaka | `czapka` | `["poszukiwaczka"]` | `farma:kapelusz-humbak`    | „Tylko wygląd · Poszukiwaczka”      |
| `wyglad:wagonik-rakieta`    | Wagonik-rakieta                         | `zjazd`  | `null`              | `farma:wagonik-rakieta`    | „Tylko wygląd · zjazd na 1. poziom” |

- **`LOOK_IDS`** — klucze `LOOKS`; **`LOOK_BUTIK`** — identyfikator rzeczy z Butiku → klucz wyglądu.
- **`ROCKET_RIDE = { seconds: 1.6, land: 0.75, height: 7 }`** — cały przejazd trwa 1,6 s, przez pierwsze 75% wagonik
  opada (z 7 kafelków nad miejscem startu), potem stoi i znika.

### 9q.2. Stan i logika (`sim/mine.js`)

- `defaultMine()` ma dwa nowe pola: **`looks: []`** (kupione rzeczy — klucze `LOOKS`) i **`looksOff: []`** (zdjęte
  w Przedsionku). `normalizeMine` zostawia w obu listach tylko napisy będące kluczami `LOOKS` (`strings(…)
.filter((id) => LOOKS[id])`).
- **`lookOn(mine, id)`** — kupione i niezdjęte (`looks` zawiera `id`, `looksOff` nie); brak list = nic nie jest
  założone.
- **`activeLook(mine, cls)`** → `{ hat, lamp, rocket }`: `hat` — klucz czapki z `kind: "czapka"`, której `classes`
  zawiera `cls`, jeśli jest założona, inaczej `null` (klasy premium nie mają czapek — noszą własny strój); `lamp` —
  `lookOn(mine, "wyglad:lampa-humbak")`; `rocket` — `lookOn(mine, "wyglad:wagonik-rakieta")`.
- **`toggleLook(state, id)`** — brakujące listy (stary zapis) tworzy jako `[]`; nieznany klucz albo niekupiony →
  `{ ok: false, reason: "brak-przedmiotu" }`; inaczej dopisuje `id` do `looksOff` albo go z niej usuwa → `{ ok: true,
id, on }` (`on` — czy po zmianie jest założony).
- **`claimButikLooks(state, ids)`** — dla każdego identyfikatora z `ids`, który jest w `LOOK_BUTIK`, dopisuje klucz do
  `mine.looks` (brakującą listę tworzy), jeśli jeszcze go nie ma → lista dopisanych kluczy. Dziennik `kupione` jest „na
  zawsze”, więc odbiór można powtarzać — drugi raz nic nie dopisuje. Nowa rzecz jest od razu założona (nie ma jej
  w `looksOff`).

### 9q.3. Sowi Butik (`shared/meta/wypluffki.js`, `shared/dziupla/butik.js`)

Pięć rzeczy jednorazowych (bez `powtarzalny` i `paczka`) z `{ requires: "farma", section: "kopalnia" }` — półka
„Sowia Farma · Kopalnia”, zaraz po wyprawach klas premium; wszystkie w `READY_IDS`:

| Id                         | Nazwa                                   | Cena | Rzadkość     | Opis                                                                                                                |
| -------------------------- | --------------------------------------- | ---- | ------------ | ------------------------------------------------------------------------------------------------------------------- |
| `farma:lampa-humbak`       | Lampa-humbak                            | 499  | `epicki`     | „Latarka w kształcie humbaka — świeci przy Sówce na każdej wyprawie. Tylko wygląd, dla każdej klasy.”               |
| `farma:helm-czajniczek`    | Hełm-czajniczek                         | 299  | `rzadki`     | „Porcelanowy czajniczek w niebieskie kwiatki zamiast hełmu-garnka. Tylko wygląd, dla Wojowniczki.”                  |
| `farma:kapelusz-humbak`    | Kapelusz poszukiwaczki z piórem humbaka | 399  | `rzadki`     | „Kapelusz poszukiwaczki z niebieskim piórem zakończonym ogonem humbaka. Tylko wygląd, dla Poszukiwaczki.”           |
| `farma:kapelusz-galaktyka` | Kapelusz-galaktyka                      | 599  | `epicki`     | „Czapka czarodziejki z całą galaktyką: gwiazdy, mgławica i planeta z pierścieniem. Tylko wygląd, dla Czarodziejki.” |
| `farma:wagonik-rakieta`    | Wagonik-rakieta                         | 699  | `legendarny` | „Sówka zjeżdża na pierwszy poziom wyprawy w wagoniku z silnikami rakietowymi. Tylko wygląd.”                        |

Ikony kafelków (`ICONS` w `butik.js`): 🐋 (lampa), 🫖 (hełm), 🤠 (kapelusz z piórem), 🌌 (galaktyka), 🚀 (wagonik).

### 9q.4. Rysunki (`render/art/outfits.js`)

Wszystkie w układzie pudełka Sówki 128 × 128 (jak stroje klas), kontur `INK` `#3b2f4a`, `W = 4` — pomocnicze `path`,
`oval`, `line`, `starShape` z tego pliku.

- **`teapotHelmet(context)`** (Wojowniczka) — ucho z lewej: krzywa Béziera (30, 26) → (16, 24) (16, 42) → (34, 42),
  najpierw kreska `INK` 7 px, na niej `#f7f3ea` 3,5 px (zaokrąglone końce); dzióbek z prawej — wielokąt (86, 32),
  (100, 22), (108, 10), (113, 12), (106, 28), (92, 40) w `#f7f3ea` (kontur 3,5) z niebieskim wylotem — owal (110,5, 11) 3,2 × 2, obrót −0,5, `#5b8fd6`; kopułka — (36, 42) → krzywa (34, 14) (94, 14) → (92, 42), `#f7f3ea`, kontur `W`;
  rant — prostokąt 32–96 × 38–46 `#5b8fd6`; pokrywka — owal (64, 19) 16 × 4,5 `#f7f3ea` (kontur 3), gałka — owal (64, 12) 5 × 4,5 `#5b8fd6`; trzy kwiatki w (48, 30, r 4), (66, 28, r 4,5), (82, 31, r 3,5): pięć płatków `#5b8fd6` (koła
  r × 0,45 w odległości r × 0,7, co 72°) i środek `#f4c542` (r × 0,35); połysk — kreska (44, 22)–(48, 18) biała 0,95,
  3 px; para nad dzióbkiem — trzy kółka `rgba(255,255,255,0.85)`: (114, 2, r 3,5), (118, −4, r 2,8), (115, −9, r 2,2).
- **`galaxyHat(context)`** (Czarodziejka) — rondo: owal (64, 36) 44 × 9 `#2a2f7a`; czapka: (40, 34) → kwadratowe
  krzywe przez (52, 8) do (70, −12), przez (80, −20) do (92, −14), przez (80, −10) do (78, 0), przez (82, 18) do
  (88, 34), przez (64, 40) z powrotem do (40, 34); wypełnienie gradientem liniowym (40, 36) → (90, −16): `#1f2a6b`
  (0), `#4b2c8f` (0,55), `#8a3fb0` (1). W przycięciu do czapki: mgławica — elipsy (58, 18) 18 × 7
  `rgba(255,120,190,0.45)` i (72, 6) 12 × 5 `rgba(120,200,255,0.4)`, obie obrócone o −0,6; białe gwiazdki (x, y, r):
  (50, 26, 1,4), (60, 10, 1,1), (70, 22, 1,6), (76, 12, 1,1), (80, 26, 1,2), (66, −2, 1,2), (54, 18, 0,9). Potem
  kontur czapki `W`, srebrna opaska — wielokąt (44, 28), (86, 28), (87, 34), (42, 34) `#cfd6e6` (kontur 3), złota
  gwiazda `starShape(62, 15, r 6, "#f4c542")`, na czubku planeta — owal (93, −15) r 5 `#ff9fcf` (kontur 2,5)
  i pierścień — elipsa 9 × 2,6, obrót −0,35, kreska `#f4c542` 2 px.
- **`whaleFeatherHat(context)`** (Poszukiwaczka) — najpierw pióro (pod kapeluszem): przesunięcie do (84, 30), obrót
  0,5; kształt (−2, 0) → kwadratowa (12, −22) do (4, −48) → kwadratowa (−10, −24) do (−2, 0), `#5b7fb8`, kontur 3;
  stosina — kreska (−1, −4)–(3, −44) `#2a3f6b` 1,6 px; jasne prążki jak u humbaka — kreski (−4, y)–(2, y − 4) dla
  y = −12, −20, −28, −36, `rgba(234,244,255,0.9)` 1,8 px; ogon humbaka na końcu — wielokąt (4, −46), (−6, −54),
  (−2, −57), (4, −51), (10, −58), (14, −54) `#5b7fb8` (kontur 2,5). Potem zwykły `explorerHat`, na nim granatowa
  opaska (40,6, 24), (87,4, 24), (88, 32), (40, 32) `#2a3f6b` (kontur 3) i złota szpilka — owal (84, 28) r 3
  `#f4c542` (kontur 2).
- **`whaleLamp(context, time)`** (Lampa-humbak) — unosi się przy głowie Sówki, z lewej: przesunięcie do (4, 34 +
  sin(time × 2,2) × 3), obrót sin(time × 1,3) × 0,06; poświata — koło r 22 w (0, 4) z gradientem promienistym r 2 → 22
  `rgba(255,226,138,0.55)` → `rgba(255,226,138,0)`; ogon w prawo w górę — wielokąt (12, −1), (20, −8), (24, −4), (19,
  0), (25, 3), (21, 6), (13, 3) `#6a8fc7` (kontur 2,5); ciało — owal (0, 2) 14 × 9 `#6a8fc7` (kontur 3); jasny
  brzuszek — w przycięciu do elipsy (0, 2) 12,5 × 7,5 prostokąt (−14, 4) 28 × 8 `#dde9fb`; okienko ze światłem —
  owal (−1, 2) 5 × 4 `#ffe28a` (kontur 2); oko — owal (−10, 0) r 1,6 `INK`; płetwa — trójkąt (−2, 9), (4, 15), (7, 9)
  `#6a8fc7` (kontur 2); uchwyt — półokrąg r 3,5 nad (0, −8), kreska `INK` 2 px.
- **`rocketCart(context, layer, time)`** (Wagonik-rakieta) — warstwa „behind”: trzy płomienie pod wagonikiem przy
  x = 38, 64, 90 (długość 22 × migotanie, środkowy × 1,25; migotanie = 1 + sin(time × 40) × 0,15): zewnętrzny — od
  (x − 7, 122) krzywą przez (x, 122 + długość × 1,2) do (x + 7, 122) `#ff9f2e`, wewnętrzny — ±3,5 i × 0,75 `#fff2a8`;
  wnętrze wagonika — prostokąt 20–108 × 82–92 `#9b2a3a`. Warstwa „front”: stateczniki — trójkąty (18, 96), (4, 122),
  (18, 118) i (110, 96), (124, 122), (110, 118) `#f4c542` (kontur 3); burta — `roundRect(16, 86, 96, 34, 8)` (bez
  `roundRect` — zwykły prostokąt) `#e8465a`, kontur `W`; biały pas — prostokąt (18, 99) 92 × 7; okienko — owal
  (64, 103) r 8 `#bfe6ff` (kontur 3) z połyskiem (60, 99)–(63, 96) biały 0,95 2 px; nity — kółka r 1,8 `INK` przy
  x = 26, 40, 88, 102 na y = 92 i 113; kółka — owale (36, 121) i (92, 121) r 6 `#5d5a66` (kontur 3).
- **`paintLookIcon(context, id)`** — ikona w pudełku 128 × 128 (arkusz Przedsionka): lampa — przesunięcie (64, 64),
  skala 2,6, przesunięcie (−6, −36), `whaleLamp(…, 0)`; wagonik — (64, 64), skala 0,95, (−64, −100), obie warstwy;
  hełm-czajniczek — (64, 64), skala 1,05, (−68, −18); kapelusz-galaktyka — (64, 64), skala 1,2, (−64, −18); kapelusz
  z piórem — (64, 64), skala 1,1, (−70, −16). **`paintGearIcon`** najpierw sprawdza `LOOKS[id]` (wtedy
  `paintLookIcon`), potem mikstury i rzeczy `GEAR`.
- **`paintOutfit(context, cls, layer, loadout = {}, look = null, time = 0)`** — `look` = `{ hat, lamp, ride }`.
  Wagonik rysuje się tylko, gdy jest `look.ride`, z kryciem `globalAlpha × (ride.fade ?? 1)`. „behind”: najpierw
  wnętrze i płomienie wagonika, potem peleryna / plecak odrzutowy. „front”: strój z ekwipunku, pasek torby
  Poszukiwaczki, **czapka z `look.hat` zamiast nakrycia głowy klasy** (hełm-czajniczek, kapelusz-galaktyka, kapelusz
  z piórem; bez czapki — dawne hełm-garnek, czapka czarodziejki, kapelusz poszukiwacza i stroje klas premium), druga
  ręka, broń, potem Lampa-humbak (`look.lamp`) i na końcu burta wagonika — Sówka siedzi w wagoniku.
- **`drawOutfit(context, x, y, { cls, layer, loadout, look = null, time = 0, size, state, flipX })`** — przekazuje
  `look` i `time` do `paintOutfit`.

### 9q.5. Przedsionek (`ui/mine-sheets.js`)

- **`looks(mine)`** — gdy Sówka nie ma żadnej rzeczy z `LOOKS`, sekcji nie ma (pusta lista). Inaczej napis
  `p.farma-mine-places-title` „Wygląd z Sowiego Butiku · tylko wygląd” i lista `ul.farma-items.farma-mine-looks`
  w kolejności `LOOK_IDS`: wiersz `li.farma-item` z `data-mine-look-item="<klucz>"`, ikona `pic(id)` (rysowana przez
  `paintGearIcon`), nazwa `.farma-item-name`, notka `.farma-price` (`note`) i przycisk „Zdejmij” (założona) albo
  „Załóż” z `data-mine-look="<klucz>"` i `aria-pressed` (`true` — założona); stuknięcie: `toggleLook`, przy odmowie —
  komunikat powodu, inaczej dźwięk `klik` (0,4); potem `ctx.onEquip()` i odświeżenie arkusza (`lobby()`). Wiersz
  kończy `finishRow` (jak wiersze ekwipunku). Bez nowych stylów — te same klasy co lista rzeczy i miejsca wypraw.
- Sekcja stoi w arkuszu Przedsionka zaraz po zestawie ekwipunku klasy (`content.append(...looks(mine))`).

### 9q.6. Gra (`main.js`, `render/world.js`)

- **`mineOutfit()`** zwraca `{ cls, loadout, look: { ...activeLook(mine, cls), ride: rideView() } }` — Sówka nosi
  wygląd w Przedsionku i na wyprawie.
- **Zjazd Wagonikiem-rakietą:** zmienna `ride` (`null` albo `{ t, landed }`). `mineStart(cls)` — gdy
  `activeLook(…, cls).rocket`, zamiast dźwięku `drabina` (0,45) gra `swist` (0,45, ton 0,6), a po `showLevel()`
  ustawia `ride = { t: 0, landed: false }`. **`rideView()`** → `null` albo `{ progress, up, fade }`: `progress =
min(1, t / 1,6)`, `fall = min(1, progress / 0,75)`, `up = (1 − fall)³ × 7` (kafelki nad miejscem startu — szybki
  zjazd, miękkie hamowanie), `fade` = 1 do lądowania, potem liniowo do 0. **`rideStep(dt)`** — `t += dt`; przy `t ≥
1,6 × 0,75` raz chmurka `renderer.burst("shoo", x − 0,5, y − 0,2)` w miejscu Sówki i dźwięk `puf` (0,5, ton 0,7); przy
  `t ≥ 1,6` — `ride = null` (Sówka wysiada); zawsze `markDirty()`. `mineFightStep(dt)` w czasie zjazdu woła tylko
  `rideStep` i kończy — ćmy, szkodniki, kózka-górniczka i odnowienia czekają; zjazd stoi przy pauzie i otwartym
  arkuszu (jak walka). `showLevel()` i `leaveMine()` zerują `ride`.
- `render/world.js` — **`drawOwlOnMap(owl, animator, cosmetic, outfit = null, time = 0)`**: `up = outfit?.look?.ride?.up
|| 0`; cień dostaje `lift: owl.lift + up` (mniejszy, gdy Sówka wysoko), a Sówka i strój rysują się `up` kafelków
  wyżej; strój dostaje `look` i `time`. Wywołanie z `reducedMotion() ? 0 : time` — przy ograniczonych animacjach
  lampa się nie kołysze, a płomienie nie migoczą.
- **Odbiór:** `claimStocks()` po ozdobach z Butiku woła `claimButikLooks(state, [...ownedIds(wallet)])` i dla każdej
  nowej rzeczy pokazuje „Z Sowiego Butiku do kopalni: <nazwa> — założysz albo zdejmiesz w Przedsionku.”
  (liczy się do `claimed`, więc farma się zapisuje).
- Haki: **`mineLook()`** → `{ hat, lamp, rocket, owned, ride }` (klasa wyprawy albo wybrana w Przedsionku);
  **`mineClaimLooks(ids)`** — odbiór jak z dziennika `kupione` (identyfikatory Butiku) → dopisane klucze, odświeża
  ekran.

### 9q.7. Testy

- `tests/unit/farma-wyglad.test.mjs` (4 testy): dane — pięć kluczy w kolejności, czapki dla W / C / P, `note` „Tylko
  wygląd…”, `LOOK_BUTIK` w obie strony, rzecz w katalogu Wypluffek o tej samej nazwie — gotowa, jednorazowa,
  `requires: "farma"`, `section: "kopalnia"`, opis z „Tylko wygląd”, kafelek w Butiku z własną ikoną, `ROCKET_RIDE`
  sensowny; odbiór — dopisuje raz, pomija inne rzeczy, normalizacja wyrzuca obce klucze; Przedsionek — czapka tylko
  swojej klasy, klasy premium bez czapek (lampa i wagonik tak), zdejmowanie i zakładanie, odmowa bez zakupu, stary
  zapis bez pól; rysunki — pięć ikon i Sówka każdej klasy z każdą czapką, lampą i wagonikiem (także znikającym) bez
  błędów i wartości nieskończonych.
- E2E `tests/e2e/telefon/farma-kopalnia.spec.js` („wygląd K8…”, 5 telefonów): bez zakupów sekcji nie ma; odbiór hakiem
  (Kapeć pomijany), sekcja z 4 rzeczami, przyciski ≥ 44 px; Czarodziejka — kapelusz-galaktyka, Wojowniczka —
  hełm-czajniczek; „Zdejmij” / „Załóż” (`aria-pressed`); zdjęta lampa; „Schodzę!” przy `hold(true)` — zjazd od
  `{ progress: 0, up: 7, fade: 1 }`, po 0,5 s niżej, a szkodniki stoją; po 1,7 s Sówka wysiadła; w zapisie 4 rzeczy
  i zdjęta lampa.

### 9q.8. Odstępstwa od Analizy 9

- Nazwa „kapelusz poszukiwaczki z piórem humbaka” (w analizie „poszukiwacza”) — jak klasa „Poszukiwaczka skarbów”;
  w grze jest też kapelusz z piórem humbaka Sowy-Piratki, więc nazwa mówi, czyj to kapelusz.
- Torba-kózka (wspomniana w rozdz. 6.4 analizy, nie ma jej w tabeli rozdz. 7.3) — jeszcze nie; można ją dopisać tak
  samo (wpis w `LOOKS` z `kind: "torba"`).
- Lampa-humbak nie powiększa pola widzenia w ciemności — „tylko wygląd”, jak w tabeli; świeci tylko jej poświata.

## 9r. Kopalnia w Sowim Świecie — Akademia, Rekordy, Galeria, Dziupla, „Jak grać?” i strojenie (etap K9, 2026-12-06)

Ostatni etap kopalni z Analizy 9 (rozdz. 12 i 14, tabela etapów — K9): postęp w kopalni trafia do Sowiej Akademii
(metryki, zadania dnia, osiągnięcia), Rekordów, Galerii i Sowiej Dziupli, a „Jak grać?” Farmy ma kartę kopalni. Do tego
strojenie graczem-symulatorem, scenariusz płynności „boss i ok. 10 ciem” i testy.

### 9r.1. Podsumowanie farmy (`state.js` — `summaryOf`)

Nowe pola podsumowania (`profil.records.farma`, karta w Dziupli, Rekordy) z `state.adventure?.mine` (bez kopalni —
zera): `mineBest` (`mine.best` — rekord Starej kopalni), `mineRuns` (`mine.runs` — wyprawy; licznik rośnie przy
„Schodzę!”), `bosses` (`mine.bosses` — bossowie ze wszystkich miejsc wypraw), `goatsSaved` (`mine.goatsSaved`), `moths`
(`mine.mothsShooed` — przepędzone ćmy i szkodniki ze wszystkich miejsc) i `fossils` (`state.fossils.length` —
skamieniałości w gablocie). `records.farma` to zagnieżdżona mapa — nowe klucze nie zwiększają liczby pól profilu
(limit 30 pól najwyższego poziomu).

### 9r.2. Zgłoszenie postępu (`main.js` — `reportProgress`)

Zdarzenie `EVENTS.IDLE` Farmy ma od K9 pola `mineBest`, `mineRuns`, `bosses`, `goatsSaved`, `moths`, `fossils` (z
podsumowania) i `runDepth` (`state.adventure?.mine?.run?.deepest || 0` — najgłębszy poziom trwającej wyprawy w dowolnym
miejscu). `counters()` i przyrosty `gains` (plony, sprzedaż, szkodniki na farmie, zamówienia) — bez zmian. Zgłoszenie idzie
przy każdym zapisie (`save` → `reportProgress`, najwyżej raz na 10 s, od razu przy `immediate`): „Schodzę!”
(`mineStart` — zapis od razu), powrót na powierzchnię (`mineSurface`), zejście na kolejny poziom i wyjście z aplikacji.

### 9r.3. Sowia Akademia (`shared/meta/academy.js`)

- `academyCalls` (gałąź `farma`): `farmaMineDepth` ← `mineBest`, `farmaMineRuns` ← `mineRuns`, `farmaBosses` ←
  `bosses`, `farmaGoatsSaved` ← `goatsSaved`, `farmaMoths` ← `moths`, `farmaFossils` ← `fossils` — wszystkie w trybie
  `"max"` (stan farmy, a nie przyrosty: wyprawy sprzed K9 liczą się od razu po aktualizacji); `farmaRunDepth` ←
  `runDepth` (`"max"`) tylko, gdy `runDepth > 0`. Pole nieobecne w zdarzeniu (starsza wersja gry) — bez wpisu
  (`push` pomija `null`).
- Zadania dnia (`TASK_POOL`, po `farma-order`): `farma-depth` — „Zejdź na 10. poziom wyprawy w Sowiej Farmie”
  (`farmaRunDepth`, `type: "max"` — najwyższa wartość dnia, cel 10) i `farma-moths` — „Przepędź 15 ciem albo szkodników
  na wyprawach w Sowiej Farmie” (`farmaMoths`, `type: "delta"` — przyrost od początku dnia, cel 15). Losowanie jak
  dotąd: jedno zadanie na grę z daty.
- Osiągnięcia (`ACHIEVEMENTS`, po „Przyjaciółka Sowiogrodu”): **Górniczka** ⛏️ — 25. poziom kopalni
  (`farmaMineDepth` 25; 120 XP, 12 piórek), **Pogromczyni Ciem** 🌙 — 5 bossów wypraw (`farmaBosses` 5; 120 / 12),
  **Pasterka kózek** 🐐 — 5 obronionych kózek (`farmaGoatsSaved` 5; 100 / 10), **Kolekcjonerka** 🐚 — wszystkie 8
  skamieniałości (`farmaFossils` 8 = `FOSSIL_IDS.length`; 120 / 12).

### 9r.4. Rekordy (`shared/menu/owl-tab.js`)

`IDLE_SUMMARY.farma` — po „Ranga w Sowiogrodzie” pięć wierszy: „Najgłębszy poziom kopalni” (`mineBest`), „Wyprawy”
(`mineRuns`), „Pokonani bossowie wypraw” (`bosses`), „Obronione kózki” (`goatsSaved`), „Skamieniałości w gablocie”
(`fossils`). Ćmy nie mają wiersza (są w Akademii i Galerii).

### 9r.5. Galeria (`shared/owl-gallery.js`, `Obrazki/`, `assets/gallery-thumbs/`)

Pięć zdjęć z Pexels (licencja Pexels; JPEG 1200 × 900, jakość 82, progresywny; miniatury 400 i 600 px WebP z
`node scripts/make-thumbs.cjs <pliki>` z `SOWIE_CHROMIUM`): `owl-65` „Sowa w dziupli” (`sowa-65-w-dziupli.jpg`, rodzaj
sowa, `farmaMineDepth` 5), `owl-66` „Ćma księżycowa” (`cma-66-ksiezycowa.jpg`, `farma`, `farmaBosses` 1), `owl-67` „Ćma
atlas” (`cma-67-atlas.jpg`, `farma`, `farmaMoths` 100), `owl-68` „Geoda ametystu” (`krysztaly-68-geoda-ametystu.jpg`,
`farma`, `farmaMineDepth` 20), `owl-69` „Kózka na skale” (`koza-69-na-skale.jpg`, `koza`, `farmaGoatsSaved` 3). Autor:
„Twórca w serwisie Pexels”, `sourceUrl` — strona zdjęcia. Razem 69 zdjęć (rodzaje: sowa 46, humbak 7, łąka 4, farma 7,
koza 5); budżet miniatur w teście podniesiony do 1,3 MB (138 plików). Tabela autorów — `Obrazki/README.md`.

### 9r.6. Sowia Dziupla (`shared/dziupla/items.js`)

Trzy ozdoby za postęp w kopalni (jak ozdoby Farmy z F9 — bez rysunku do etapu D5 Dziupli, w Dekoratorze z naklejką
„Wkrótce”): okno **„Kopalnia”** (`okno:kopalnia`, `farmaMineDepth` 10 — „Zejdź na 10. poziom kopalni w Sowiej
Farmie”), **Lampa-kryształ** (`sufit:krysztal`, `farmaBosses` 3 — „Pokonaj 3 bossów wypraw w Sowiej Farmie”)
i **Hełm-garnek** (`zabawka:helm-garnek`, `farmaMineRuns` 10 — „Wyrusz na 10 wypraw w Sowiej Farmie”). Roślinka
z kopalni na półkę (Grzyb-lampka z rozdz. 12) — gdy rośliny z nasion z kopalni (`MINE_SEEDS`) trafią do katalogu
roślin (wtedy wpis w `FARMA_PLANTS` w `shared/dziupla/state.js`, rysunek z `plantById`).

### 9r.7. „Jak grać?” (`shared/meta/guides-data.js`)

Dziewiąta karta Farmy `kopalnia` — „Kopalnia i wyprawy” (`sprite: "kozka-tarcza-skok"`, `gesture: "tap"`): otwarcie
kopalni (pierwsza pora roku albo Ranga 2, brama do Lasu), Skrzynia górnicza (klasa i rzeczy), drogowskaz (kopalnia,
Ciemny Las, Górska Grota, Lochy), stuknięcie ćmy albo szkodnika, świecąca ćma z wykrzyknikiem, kamienie, drabina, jedna
wyprawa dziennie; wskazówka (`tip`): „Drabina na farmę w Przedsionku albo ↑ w nagłówku kończy wyprawę — łupy zostają
w plecaku.”. Limit kart w `tests/unit/meta.test.mjs`: 8, dla Farmy 9.

### 9r.8. Strojenie graczem-symulatorem (`scripts/farma-kopalnia-symulacja.mjs`)

Zmiany w skrypcie: klasy premium dostają jedną wyprawę z zapasu przed każdą wyprawą (`mine.premium[classKey(cls)] = 1`
— wcześniej nie mogły zejść), w Kuźni kują bronie wszystkich klas (broń premium ma siłę najlepszej broni z Kuźni —
`forgedPower`), ale zakładają tylko swoje; podsumowanie klasy pokazuje osobno udział samych Dziupaków z kopalni (bryłki,
sakiewki, skrzynie bossów). Wyniki (6 farm, 30 dni od 29. dnia, 3 herbatki przed wyprawą):

| Klasa         | najgłębiej (mediana) | wyprawa (mediana) | strefa Grzybowa | kopalnia / dochód farmy | same Dziupaki |
| ------------- | -------------------- | ----------------- | --------------- | ----------------------- | ------------- |
| Wojowniczka   | 17                   | 12                | 1 / 6           | 21%                     | 10%           |
| Czarodziejka  | 19                   | 13                | 2 / 6           | 21%                     | 10%           |
| Poszukiwaczka | 16                   | 11                | 0 / 6           | 26%                     | 12%           |
| Astronautka   | 20                   | 14                | 4 / 6           | 24%                     | 12%           |
| Piratka       | 17                   | 12                | 1 / 6           | 20%                     | 10%           |
| Ogrodniczka   | 17                   | 11                | 0 / 6           | 16%                     | 8%            |

Wnioski: Dziupaki z kopalni mieszczą się w celu z rozdz. 14 („nie więcej niż ok. 15% dochodu farmy”); razem ze
sprzedanymi kryształami i grzybami kopalnia daje ok. 16–26%, ale Kuźnia i herbatki kosztują w tym czasie więcej
(11–13 tys. Dz), więc kopalnia nie zastępuje farmy. Po 60 dniach udział spada do ok. 15–16% (farma rośnie szybciej).
Głębokość prawie nie rośnie z czasem (60 dni: mediana 17–20), a uproszczony model walki z K1 (`sim/mine-bot.js`) mdleje
w połowie wypraw; próba wolniejszego wzrostu siły ciem (`FOE_GROWTH` 0,08 zamiast 0,1) prawie nic nie zmieniła dla
zwykłych klas — liczby walki zostają bez zmian do testów na telefonie (prawdziwa walka z K4 to uniki, dystans
i umiejętności, których symulator nie odtwarza).

### 9r.9. Płynność (`scripts/perf-bench.cjs`, hak `mineCallHelp`)

Nowy scenariusz Farmy „Sowia Farma — kopalnia: boss i ok. 10 ciem” (`action: "mineBoss"`): `setDay(31)`,
`enterMine()`, `mineStart("czarodziejka")`, `closeSheet()`, `mineEvent("boss")`, siły bossa 60% (`mineBossHp` —
faza 2, boss woła 3–5 ciem-pyłków), co 0,7 s `mineSetHp(99)` (wyprawa trwa), a przy pierwszych dwóch odstępach
`mineCallHelp()` — boss woła pomoc jeszcze raz (razem ok. 10 ciem). Hak `mineCallHelp()` (`main.js`, tylko do pomiaru):
żyjącemu bossowi zeruje `called`, więc w fazie ≥ 2 następny krok walki znowu wzywa pomocników; zwraca, czy boss jest.
Uruchomienie: `node scripts/perf-bench.cjs --gry farma` (serwer na porcie 4173). Sprawdzenie sceny: po 1 s boss i 7 ciem,
od 3 s boss i 12 ciem. **Pomiar 2026-12-06** (Chromium bez karty graficznej, profil Redmi Note 10 Pro, CPU ×4, 6 s):
kopalnia z bossem i 12 ćmami — 34,3 kl./s ekranu i 34,8 kl./s gry, p95 50 ms, najdłuższa przerwa 50 ms, automat płynności
na poziomie 2 (ostrość 1,0); w tym samym przebiegu farma: spokój 41,2 (gra 10,2 — rysowanie na żądanie), przeloty 39,0,
przeciąganie 35,8. Kopalnia z bossem jest tak płynna jak przeciąganie po grządkach (cel z rozdz. 14: „jak Farma”).

### 9r.10. Testy

- `tests/unit/farma-akademia.test.mjs` (4 testy): pola podsumowania (zera bez kopalni, wartości z `adventure.mine`
  i gabloty); `academyCalls` — siedem metryk kopalni w trybie `"max"`, bez `farmaRunDepth` poza wyprawą i bez metryk
  kopalni w starszym zdarzeniu; zadania dnia i osiągnięcia (progi, `kolekcjonerka` = `FOSSIL_IDS.length`, zadanie
  „max” rośnie z dziennym maksimum); ozdoby Dziupli — miejsce, warunek, bez rysunku, zablokowane o 1 przed progiem.
- `tests/unit/academy.test.mjs`, `tests/unit/owl-gallery.test.mjs` — zdarzenie Farmy z polami kopalni (każde zadanie
  i osiągnięcie ma metrykę); Galeria: 69 plików, rodzaje `[46, 7, 4, 7, 5]`, warunki zdjęć 65–69, 138 miniatur
  poniżej 1,3 MB. `tests/unit/meta.test.mjs` — Farma może mieć 9 kart.
- E2E `tests/e2e/telefon/farma-kopalnia.spec.js` („Akademia i Rekordy K9…”, 5 telefonów): Czarodziejka, boss z 1
  punktem sił na poziomie 1, Iskierka, dwa zejścia, powrót — w profilu `records.farma` (`mineBest` 3, `mineRuns` 1,
  `bosses` 1) i metryki Akademii (`farmaMineDepth` 3, `farmaMineRuns` 1, `farmaBosses` 1, `farmaRunDepth` ≥ 1).
  `tests/e2e/owl-gallery.spec.js` — 69 zdjęć; `tests/e2e/telefon/menu.spec.js` — „3 / 69” w Galerii, 19 animacji gestów
  w „Jak grać” (Farma — 6, z kartą „Kopalnia i wyprawy”).

### 9r.10a. Priorytety komunikatów (poprawka po pełnych testach K9)

Od K9 kopalnia zgłasza postęp do Akademii i Galerii, więc po wygranej z bossem (albo nowym rekordzie głębokości) naraz
przychodzi kilka nagród — „Zadanie dnia…”, „Nowe zdjęcie w Galerii…”. Komunikaty Farmy (`createToasts` z
`shared/ui/toasts.js`) pokazują się po jednym, a kolejka ma najwyżej 3 miejsca (sortowanie po `priority` malejąco,
potem od najstarszego). Do tej poprawki przy nadmiarze odpadał najnowszy komunikat, więc nagrody wypychały z kolejki
„<boss> odfruwa w korony drzew! Skrzynia bossa:”, a łupy bossa — „Kózka bezpieczna!” i „…— na pasie” po zakupie u Kreta
Wiesława. Dlatego:

- `createToasts({ root, isInGame: () => true, overflow: "oldest" })` — przy nadmiarze odpada **najstarszy** komunikat
  o najniższym priorytecie (najnowszy to zwykle odpowiedź na ruch gracza; starsze łupy widać i tak w plecaku); inne
  gry zostają przy domyślnym `overflow: "newest"`;
- `window.SowieNotifications.toast` (nagrody Akademii i Galerii) — `toasts.show(…, { kind: "reward", duration: 3200,
priority: -1 })`: przy nadmiarze odpadają najpierw one;
- `toast(text, options = {})` — `toasts.show(text, { duration: 2400, ...options })` (domyślnie priorytet 0);
- `HEADLINE = Object.freeze({ priority: 1 })` — nagłówki wydarzeń kopalni, zawsze pierwsze w kolejce: wygrana z bossem
  (`bossWon`: „<boss> <odlatuje…>! Skrzynia bossa:”), „Kózka bezpieczna! Meee — w podziękowaniu:” i „Kózka uciekła na
  powierzchnię…” (`goatDone`), „Klik! Skrzynia-zagadka otwarta:”.

Wykryte przez E2E „Ciemny Las K5b…”, „Górska Grota K5b…”, „Lochy K5b…” i „wydarzenia K5…” (`farma-kopalnia.spec.js`)
na wszystkich telefonach — komunikat nie pojawiał się w ciągu 12 s. Test jednostkowy: `tests/unit/engine.test.mjs`
(„komunikaty (shared/ui/toasts.js): przy pełnej kolejce…” — atrapa DOM; domyślnie odpada najniższy priorytet, a z równych
najnowszy; z `overflow: "oldest"` najpierw nagroda −1, potem najstarszy z priorytetem 0, nagłówek 1 zawsze pierwszy).

### 9r.11. Odstępstwa od Analizy 9

- Grzyb-lampka na półce Dziupli — jeszcze nie (rośliny z nasion z kopalni nie są w katalogu roślin); trzy pozostałe
  ozdoby są, ale bez rysunków do etapu D5 (jak ozdoby Farmy z F9).
- Liczniki wypraw, bossów, kózek i ciem idą do Akademii jako stan farmy (tryb `"max"`), a nie przyrosty jak plony —
  wyprawy rozegrane przed K9 liczą się od razu; po „Zacznij od nowa” nowa farma dogania poprzedni wynik.
- Kolekcjonerka — wszystkie 8 skamieniałości gabloty (`FOSSIL_IDS.length`), a nie 10: w grze jest 8 skamieniałości.
- W Rekordach „Pokonani bossowie wypraw” (wszyscy bossowie miejsc), a nie tylko „Pokonane Ćmy Księżycowe”; doszły
  „Obronione kózki” i „Skamieniałości w gablocie”.
- Strojenie walki symulatorem odłożone do testów na telefonie (rozdz. 9r.8); liczby ekonomii bez zmian.

### 9r.12. Ikonka Packi na muchy w Sowim Butiku (uwaga właściciela z 2026-12-06)

„Zmień wygląd packi na muchy w sklepie. Niech wygląda jak packa na muchy, a nie mucha.” — kafelek `farma:packa`
w Sowim Butiku miał emoji 🪰 (sama mucha; emoji packi nie ma). Teraz ma rysowaną ikonkę: żółta siateczka z kratką
i czerwona rączka, przechylona w lewo — kolory jak Packa w grze (`render/art/outfits.js`, `gear.kind === "packa"`).
Najpierw (K9) była to stała `PACKA_SVG` w `shared/dziupla/art.js`; jeszcze tego samego dnia — po drugiej uwadze
właściciela („Popraw wszystkie ikony w butiku, żeby to nie były zwykłe emoji tylko ikony SVG w stylu Sowiego Świata”)
— wszystkie ikonki Butiku, także rzeczy Farmy i kopalni, są rysunkami z `shared/dziupla/butik-icons.js`
(`shopIcon("farma:packa")` itd.; opis każdego rysunku — `docs/Documentation.md`, rozdz. „Ikonki Sowiego Butiku”).
CSS `.dz-icon-svg` (1,2 em). Test: `tests/unit/dziupla.test.mjs` („Sowi Butik: wszystkie ikonki rysowane…”).

## 9s. Przyjaźnie z mieszkańcami — logika (etap P1 etapu 3, 2026-12-07)

Pierwszy etap przyjaźni i prezentów (Analiza 9, rozdz. 10; plan P1–P9 — rozdz. 10.9): katalog 12 przyjaciół, płatki
i kwiatki, rozmowa i prezent raz dziennie, reakcje na prezenty, urodziny, płatki za zamówienia z tablicy i festyn,
progi nagród z identyfikatorami (nagrody „z zaległością”), listki do Sowiego Drzewka, kózki na ulicy i pole zapisu
`friends`. **W P1 nie ma jeszcze interfejsu** — w grze działa tylko tyle, że zamówienia z tablicy i festyn liczą płatki
(nic nie ginie, gdy w P2–P3 przyjdzie rozmowa, prezent i księga „Przyjaciele”). Poranek (urodziny, listy z nagrodami)
— od P3 / P4a: `sim/day.js` w P1 bez zmian. Interfejs (rozmowa i księga) — od P2, rozdz. 9t.

### 9s.1. Katalog (`data/friends.js` — nowy plik)

Stałe: `PETALS_PER_FLOWER = 5`, `MAX_FLOWERS = 10`, `MAX_PETALS = 50`, `THRESHOLDS = [2, 4, 6, 8, 10]` (progi nagród
w kwiatkach; każdy próg = 1 listek do drzewka), `PETALS = { talk: 1, loved: 3, liked: 2, neutral: 1, disliked: 0,
quality: 1, order: 1, festival: 3 }`, `BIRTHDAY_MULTIPLIER = 2`, `GIFT_KINDS = ["plon", "sadzonka", "ruda",
"krysztal", "grzyb", "pylek", "las", "ziele", "zamek", "trufla", "piorko"]` (pierwsza część klucza przedmiotu; **nie**
nasiona, nawozy, zraszacze, strachy, narzędzia; furtka: w etapie 4 dojdą `danie` i `zagroda`, w P5 — `miod`),
`UNIVERSAL = { liked: ["trufla"], disliked: ["piorko"] }` (gołębie piórko; od P5b-1 `liked` + `"miod"`), `GOATS_ON_STREET = 2`,
`BIRTHDAY_LINE = "Pamiętałaś o moich urodzinach!"` (tekst gotowy, gra go jeszcze nie wyświetla — decyzja właściciela,
`Analizy/STAN_PRAC.md`, A1h), `REWARD_TEXT` (`list` „List z podziękowaniem i prezentem”,
`znizka` „Zniżka 10% w sklepie”, `prosby` „Prośby przyjaciół na tablicy ogłoszeń”, `odwiedziny` „Odwiedziny na farmie
raz w tygodniu”), `UNIQUE_REWARDS` (`kozka-pomocnica` „Kózka-pomocnica na farmie”, `rejs` „Rejs po zatoce i Kokosowa
palemka”, `zlota-konewka` „Złota konewka-ozdoba”, `wozek` „Wózek dostawczy Bartka”, `krysztalowy-kwiat` „Kryształowy
kwiat w doniczce”, `hamak-chmurka` „Hamak-chmurka”, `kowadelko` „Amulet „Kowadełko””, `dzwoneczek-<kózka>`
„Dzwoneczek Sprężynki / Tarczy / Magnes / Turbo / Podwajaczki”). `FRIEND_IDS` — klucze `FRIENDS` w kolejności katalogu,
`GOAT_IDS` — osoby z `species: "kozka"`.

**Wybieracze rzeczy** (listy `loved`, `liked`, `disliked`, `secret`): klucz bez jakości (`plon:salata`,
`sadzonka:koziLisc`, `ruda:miedz`, `trufla`), cały rodzaj (`ruda:*`, `krysztal:*`, `grzyb:*`, `zamek:*`, `ziele:*`),
kategoria plonu (`kategoria:warzywo` / `owoc` / `kwiat` / `egzotyczna`) albo miejsce uprawy plonu (`miejsce:ogrod` —
kwiaty cięte, `miejsce:dom` — kwiaty roślin domowych). Kategoria i miejsce pasują **tylko do plonów** (`plon:`), nie do
sadzonek. Klucze rzeczy, których jeszcze nie ma, wolno wpisać (nigdy nie pasują).

`FRIENDS` (zamrożone obiekty; pola: `name`, `short`, `species`, `shop`, `place`, `birthday { season, day }`, `loved`,
`liked`, `disliked`, opcjonalnie `secret` i `secretLine`, `hints` (2–3), `lines { loved, liked, neutral, disliked }`,
`rewards { 2, 4, 6, 8, 10 }`):

| Id            | `name` · `short`                | `species` · `shop` · `place`                      | Urodziny  | Ulubione                                                                                                                          | Lubiane                                                                                                                                                 | Nielubiane                      |
| ------------- | ------------------------------- | ------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `klementyna`  | Koza Klementyna · Klementyna    | koza · kozy · Kozi Sklepik                        | lato 7    | `sadzonka:koziLisc`, `plon:salata`, `plon:jarmuz`, `plon:kozirozek`                                                               | `kategoria:warzywo`, `plon:truskawka`                                                                                                                   | `sadzonka:kaktus`, `plon:chili` |
| `henio`       | Humbak Henio · Henio            | humbak · targ · Targ w porcie                     | lato 21   | `plon:arbuz`, `plon:ogorek`, `krysztal:blekitny`, `plon:humbakowiec`, `plon:melon`, `plon:humbaczaTykwa`, `plon:liliaHumbaczka`   | `plon:truskawka`, `plon:zurawina`, `plon:ananas`, `plon:pitaja`, `plon:cytryna`, `plon:bananowiec`, `kategoria:owoc`, `kategoria:egzotyczna`, `zamek:*` | `plon:chili`                    |
| `pola`        | Pójdźka Pola · Pola             | pojdzka · warsztat · Warsztat Pójdźki             | wiosna 15 | `ruda:miedz`, `ruda:srebro`, `plon:slonecznik`, `plon:kawa`, `plon:lampionowiec`                                                  | `ruda:*`, `plon:kukurydza`, `plon:groszek`, `las:szyszka`                                                                                               | `grzyb:*`                       |
| `bartek`      | Puchacz Bartek · Bartek         | puchacz · stolarnia · Stolarnia Puchacza          | zima 4    | `plon:dynia`, `plon:kukurydza`, `sadzonka:bonsai`, `sadzonka:grubosz`                                                             | `plon:ziemniak`, `plon:burak`, `plon:marchew`, `plon:kapusta`, `plon:pasternak`, `plon:seler`, `plon:ksiezycowaDynia`, `las:szyszka`, `las:zoladz`      | `miejsce:ogrod`                 |
| `flora`       | Płomykówka Flora · Flora        | plomykowka · kwiaciarnia · Kwiaciarnia Płomykówki | wiosna 22 | `plon:tulipan`, `plon:lawenda`, `plon:roza`, `plon:storczyk`, `plon:sowiStorczyk`, `plon:szronowaRoza`, `plon:swietlikowyDzwonek` | `kategoria:kwiat`, `miejsce:dom`, `ziele:*`                                                                                                             | `ruda:*`                        |
| `ola`         | Uszatka Ola · Ola               | uszatka · gniazdko · Przytulne Gniazdko           | jesień 13 | `plon:wrzos`, `sadzonka:monstera`, `grzyb:kurka-lampka`, `krysztal:rozowy`, `plon:kakao`, `plon:sowieOczka`                       | `plon:wanilia`, `plon:fiolek`, `miejsce:ogrod`, `las:piorko`                                                                                            | `plon:czosnek`                  |
| `bogna`       | Koza Bogna · Bogna              | koza · kuznia · Kuźnia Kozy Bogny                 | zima 18   | `ruda:zloto`, `krysztal:kozi`, `plon:pomidor`, `plon:ksiezycowaDynia`                                                             | `ruda:*`, `krysztal:*`, `plon:papryka`, `plon:chili`, `sadzonka:aloes`                                                                                  | `plon:salata`                   |
| `sprezynka`   | Kózka Sprężynka · Sprężynka     | kozka · null · Ulica Sowiogrodu                   | wiosna 5  | `plon:truskawka`, `plon:rzodkiewka`                                                                                               | `kategoria:warzywo`, `sadzonka:koziLisc`                                                                                                                | `plon:dynia`                    |
| `tarcza`      | Kózka Tarcza · Tarcza           | kozka · null · Ulica Sowiogrodu                   | jesień 3  | `plon:marchew`, `plon:kapusta`, `plon:teczowaMarchew`                                                                             | jak wyżej                                                                                                                                               | `plon:chili`                    |
| `magnes`      | Kózka Magnes · Magnes           | kozka · null · Ulica Sowiogrodu                   | zima 25   | `plon:burak`, `plon:zurawina`                                                                                                     | jak wyżej                                                                                                                                               | `plon:czosnek`                  |
| `turbo`       | Kózka Turbo · Turbo             | kozka · null · Ulica Sowiogrodu                   | lato 14   | `plon:groszek`, `plon:ogorek`, `plon:gwiezdnaFasola`                                                                              | jak wyżej                                                                                                                                               | `plon:ziemniak`                 |
| `podwajaczka` | Kózka Podwajaczka · Podwajaczka | kozka · null · Ulica Sowiogrodu                   | jesień 24 | `plon:brokul`, `plon:kukurydza`                                                                                                   | jak wyżej                                                                                                                                               | `plon:papryka`                  |

Urodziny: 3 w każdej porze roku, każde w innym dniu, nigdy w dzień festynu (10.). **Niespodzianka** (tylko w tej
dokumentacji i w Analizach — nigdy w README ani w tekstach dla gracza): Klementyna i Bogna mają `secret:
["plon:koziKalafior"]` i `secretLine: "Ojej, ta kalafiorowa kózka wygląda zupełnie jak moja kuzynka!"`.

Podpowiedzi (`hints`) i reakcje (`lines`: ulubiony · lubiany · zwykły · nielubiany):

| Id            | Podpowiedzi                                                                                                                                                                                                                          | Reakcje                                                                                                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `klementyna`  | „Coś zielonego, chrupiącego, prosto z grządki — to jest dopiero przysmak!” · „Mam w sklepiku jedną pustą doniczkę… Kozi liść wyglądałby w niej przepięknie.” · „Zimą najbardziej tęsknię za jarmużem. Kędzierzawy jak moja grzywka!” | „Mee! To moje ulubione! Skąd wiedziałaś?” · „Pyszności! Dziękuję, Sówko!” · „Dziękuję! Postawię to na ladzie.” · „Ojej… kłuje. Ale dziękuję za pamięć!”                                     |
| `henio`       | „Marzy mi się coś zielonego, chrupiącego, co rośnie latem…” · „Kryształ w kolorze morza… plusk, ależ by błyszczał pod wodą!” · „Podobno na grządkach rośnie tykwa z płetwą jak moja… plusk, muszę ją zobaczyć!”                      | „PLUSK! Najlepszy prezent od lat!” · „Mniam! Mewy będą zazdrosne.” · „Dziękuję! Schowam to w porcie.” · „Pali! Fiu, fiu — aż para z fontanny!”                                              |
| `pola`        | „Z kawałka miedzi zrobiłabym najpiękniejszy zraszacz w Sowiogrodzie!” · „Bez filiżanki kawy żaden śrubokręt mnie nie słucha.” · „Słoneczniki zawsze patrzą w stronę słońca — jak ja w stronę warsztatu.”                             | „Stuk-puk! Właśnie tego mi brakowało!” · „Przyda się! Dziękuję!” · „Dziękuję! Położę to przy imadle.” · „Grzyby? Brr… rosną mi w kątach warsztatu.”                                         |
| `bartek`      | „Jesienią w stolarni pachnie dynią i trocinami — najlepszy zapach na świecie.” · „Małe drzewko w doniczce… jak to ktoś przyciął tak równo? Podziwiam!” · „Na Zimowy Jarmark gotuję zupę — ziemniaki, buraki, kapusta… mniam.”        | „Hu-hu! To mi się podoba! Dziękuję z całego serca!” · „Dobre, sycące! Dziękuję.” · „Dziękuję! Postawię na warsztacie.” · „Kwiaty? Kichnę od nich na całą stolarnię… a-psik!”                |
| `flora`       | „Lawenda pachnie jak letni wieczór… mogłabym ją wąchać godzinami.” · „Storczyk w domu to mały cud. Widziałaś kiedyś Sowi storczyk?” · „Wiosną czekam na tulipany i róże, a zimą — na różę oszronioną jak szyba w Kwiaciarni.”        | „Och! Piękniejszego bukietu nie widziałam!” · „Jak ładnie pachnie! Dziękuję.” · „Dziękuję! Znajdę temu miejsce w kwiaciarni.” · „Kamień? Trochę ciężki do wazonu…”                          |
| `ola`         | „Coś, co świeci w ciemności, byłoby idealną lampką do Gniazdka…” · „Jesienią wrzosy są fioletowe jak mój ulubiony kocyk.” · „Kubek gorącego kakao i ciepły koc — tak wygląda przytulność!”                                           | „Kuzynko! To jest przecudne! Postawię na honorowym miejscu.” · „Jak przytulnie! Dziękuję.” · „Dziękuję! Znajdę na to miejsce w Gniazdku.” · „Czosnek… cały sklep będzie pachniał jak zupa!” |
| `bogna`       | „Złoto w palenisku świeci jak słońce. Ech, gdybym miała choć kawałek…” · „Kryształ z kozią mordką? Podobno jest taki gdzieś w kopalni!” · „Kowalska zupa pomidorowa rozgrzewa lepiej niż ogień.”                                     | „BRZDĘK! Wspaniałe! Wykuję Ci coś w podzięce!” · „Dobre! Przyda się w kuźni.” · „Dziękuję! Odłożę na kowadło.” · „Sałata? To dla kóz z miasta… ja jestem kowalką!”                          |
| `sprezynka`   | „Coś czerwonego i słodkiego dodaje mi sprężyny w kopytkach!” · „Rzodkiewki są tak małe, że da się je jeść w podskokach.”                                                                                                             | „Hop-hop! Moje ulubione! Skaczę z radości!” · „Mniam! Dziękuję!” · „Dziękuję! Hop!” · „Dynia? Za ciężka do skakania!”                                                                       |
| `tarcza`      | „Pomarańczowe i chrupiące — na to zawsze mam ochotę!” · „Liść kapusty jest okrągły jak moja tarcza.” · „Marchewka we wszystkich kolorach tęczy? Taką bym schrupała w mig!”                                                           | „Hurra! Moje ulubione! Dziękuję!” · „Mniam! Dzięki, Sówko!” · „Dziękuję! Schowam za tarczą.” · „Pali! Nawet tarcza nie pomoże!”                                                             |
| `magnes`      | „Czerwone przyciągam! Buraki, żurawiny…” · „Jesienią wszystko jest takie czerwone i pyszne.”                                                                                                                                         | „Czerwone przyciągam! Dziękuję!” · „Mniam! Przyciąga!” · „Dziękuję! Przylgnęło!” · „Czosnek? Odpycha mnie jak magnes!”                                                                      |
| `turbo`       | „Najlepsze są przekąski, które chrupią w biegu!” · „Zielone kuleczki w strączku — szybkie jak ja!”                                                                                                                                   | „Turbo-pyszne! Zjem w biegu!” · „Mniam! Dzięki!” · „Dziękuję! Biegnę dalej!” · „Ziemniak? Za ciężki na wyścig!”                                                                             |
| `podwajaczka` | „Dwie kolby — jedna dla mnie, jedna dla siostry!” · „Brokuł wygląda jak małe drzewko. Dwa drzewka!”                                                                                                                                  | „Podwójnie dziękuję! I za siostrę też!” · „Mniam! Podzielę się z siostrą.” · „Dziękuję! Dwa razy!” · „Papryka? Siostra też nie lubi…”                                                       |

**Nagrody** (`rewards[próg]`; identyfikator nagrody `"<id>:<próg>"`; wydawanie — od P4a / P4b):

| Kto                          | 2 (`list` — `items`)                         | 4                                                | 6        | 8 (`odwiedziny` — `help`) | 10 (`wyjatkowa` — `unique`) |
| ---------------------------- | -------------------------------------------- | ------------------------------------------------ | -------- | ------------------------- | --------------------------- |
| Klementyna                   | `nawoz:jakosc` × 3                           | `znizka` `kozy` 10%                              | `prosby` | `nasiona`                 | `kozka-pomocnica`           |
| Henio                        | `nawoz:zloty` × 2                            | `znizka` `targ` 5%, `sells: true` (płaci więcej) | `prosby` | `mewa`                    | `rejs`                      |
| Pola                         | `zraszacz:1` × 1                             | `znizka` `warsztat` 10%                          | `prosby` | `golebie`                 | `zlota-konewka`             |
| Bartek                       | `nawoz:ziemia` × 5                           | `znizka` `stolarnia` 10%                         | `prosby` | `plot`                    | `wozek`                     |
| Flora                        | `sadzonka:pilea` × 1                         | `znizka` `kwiaciarnia` 10%                       | `prosby` | `ogrod`                   | `krysztalowy-kwiat`         |
| Ola                          | `nawoz:teczowy` × 2                          | `znizka` `gniazdko` 10%                          | `prosby` | `doniczki`                | `hamak-chmurka`             |
| Bogna                        | `mikstura:herbatka` × 2, `chest: "gornicza"` | `znizka` `kuznia` 10%                            | `prosby` | `herbatka`                | `kowadelko`                 |
| kózki (`GOAT_REWARDS(bell)`) | `nawoz:jakosc` × 2                           | `list` `nawoz:teczowy` × 1                       | `prosby` | `trawa`                   | `dzwoneczek-<id>`           |

### 9s.2. Logika (`sim/friends.js` — nowy plik)

Zapis osoby: `{ petals, talk, gift, gifts, known, got }` (od P4c także `lastGift` i `best` — rozdz. 9w) — `petals` 0–50 (w P1–P4a nigdy nie malały; od P4c maleją bez prezentów), `talk` / `gift` — dzień
ostatniej rozmowy / ostatniego prezentu, `gifts` — liczba prezentów, `known` — podarowane rzeczy (klucz bez jakości),
`got` — odebrane nagrody. Funkcje:

- `friendState(state, id)` — wpis osoby (tworzy pusty; tworzy też `state.friends`, gdy go nie ma).
- `petalsOf(state, id)`, `flowersFrom(petals)` (`floor(min(50, petals) / 5)`), `flowersOf(state, id)`,
  `friendByName(name)` (po `short` — gospodarze festynów w `data/npcs.js` mają imiona).
- **`befriend(state, id, petals, why)`** — jedyna droga płatków (furtka: pranie i dania w etapie 4): ujemne → 0,
  ucięte do 50; → `{ id, why, added, before, after, flowers, newFlowers, thresholds }` (progi przekroczone teraz —
  każdy raz w całej grze), `null` dla osoby spoza katalogu.
- `isBirthday(id, day)` (`calendarOf(day)` — pora roku i dzień pory roku), `birthdaysOn(day)` → identyfikatory.
- `friendMet(state, id)` — sklepikarze: `shopOpen(state, shop)` (`sim/economy.js`: Flora od Rangi 2, Ola od Rangi 1,
  Bogna razem z kopalnią — dzień 29 albo Ranga 2), kózki — zawsze. (`sim/friends.js` importuje `shopOpen`
  z `sim/economy.js`, a `sim/economy.js` — `orderPetals` i `festivalPetals` z `sim/friends.js`: cykl modułów ES jest
  bezpieczny, bo obie strony używają importów tylko wewnątrz funkcji.)
- `streetGoats(state, day = state.day)` — `createRng("farma:<seed>:<day>:kozki").shuffle([...GOAT_IDS])`, przed nimi
  kózki z urodzinami tego dnia; pierwsze `max(2, liczba solenizantek)` bez powtórek.
- `friendHere(state, id)` — poznana, a kózka — w `streetGoats` dnia (od P4b także: gość dziś na farmie — rozdz. 9x).
- `baseKey(key)` (`plon:x:3` → `plon:x`, reszta bez zmian), `giftable(key)` — rodzaj z `GIFT_KINDS` i rzecz istnieje
  (`plon` / `sadzonka` — `plantById`; `trufla` / `piorko` — bez drugiej części; łupy — `MINE_ITEMS[key]`).
- `matches(selector, key)` (opis wybieraczy wyżej), **`reactionOf(id, key)`** — kolejność: `secret` → `loved` →
  `disliked` → `liked` → `UNIVERSAL.liked` → `UNIVERSAL.disliked` → `neutral`.
- **`giftPetals(id, key, { birthday })`** — `secret` liczy się jak `loved`; nielubiany → 0 (bez jakości i mnożnika);
  inaczej `PETALS[reakcja] + (jakość > 1 ? 1 : 0)`, w urodziny × 2.
- `giftLine(id, reaction)` — `secretLine` dla niespodzianki, inaczej `lines[reaction]`.
- `giftedToday`, `talkedToday` — `gift` / `talk` równe `state.day`.
- **`talk(state, id)`** → `{ ok: false, reason: "nieznany" | "nie-ma" }`; druga rozmowa dnia →
  `{ ok: true, first: false, added: 0, flowers, thresholds: [] }`; pierwsza → `talk = day`, `befriend(+1, "rozmowa")`
  i `first: true`.
- **`giveGift(state, id, key)`** — kolejno: `nieznany`, `nie-ma`, `juz-dzis`, `nie-na-prezent`, `brak` (brak w plecaku);
  potem `takeFrom(bag, key, 1)`, reakcja, płatki, `gift = day`, `gifts + 1`, `known` + `baseKey(key)` (bez powtórek),
  `befriend(…, "prezent")` → `{ ok, reaction, line, birthday, petals, …befriend }`.
- `orderPetals(state, who)` — `befriend(who, 1, "zamowienie")`; `festivalPetals(state, hostName)` —
  `befriend(friendByName(hostName), 3, "festyn")`.
- `rewardId(id, threshold)`, **`rewardsDue(state)`** — każdy osiągnięty próg z nagrodą w katalogu, której nie ma
  w `got` (także progi osiągnięte, zanim nagrodę dopisano w nowszej wersji — „z zaległością”) →
  `[{ id, who, threshold, reward }]`; `claimReward(state, id)` — dopisuje do `got` (raz; zły próg / osoba → `false`).
- `leavesOf(state)` — liczba osiągniętych progów u wszystkich osób z katalogu (listki; od 12 osób najwyżej 60).
- `nextThreshold(state, id)` — następny próg albo `null`.
- `hintOf(state, id, day)` — `createRng("farma:<seed>:<day>:<id>:podpowiedz").pick(hints)`.
- `friendsSummary(state)` → `{ friends (osoby z 10 kwiatkami), known (osoby z płatkami), leaves, petals, gifts }`
  (od P6 także `town` i `bells` — rozdz. 9zg.1).
- **`normalizeFriends(raw)`** — nie-obiekt → `{}`; osoba z katalogu: nie-obiekt — usunięta, inaczej `...value`
  (nieznane pola zostają), `petals` 0–50, `talk` / `gift` / `gifts` — `max(0, floor)`, `known` — napisy bez
  powtórek, `got` — napisy zaczynające się od `"<id>:"`; **osoba spoza katalogu zostaje bez zmian** (wędrowcy
  z nowszej wersji).

### 9s.3. Płatki za zamówienia i festyn (`sim/economy.js`)

- `deliverOrder` — po zapłacie i serduszkach: `friend = orderPetals(state, order.who)`; wynik ma nowe pole `friend`
  (wynik `befriend` albo `null`). Wszyscy klienci z `CUSTOMERS` są w katalogu przyjaciół.
- `joinFestival` — po nagrodzie i zapisaniu festynu: `friend = festivalPetals(state, festival.host)` (Flora, Henio,
  Klementyna, Bartek — +3 płatki, raz na festyn, bo drugi udział jest zablokowany); wynik ma pole `friend`.

### 9s.4. Zapis i profil (`state.js`)

`defaultState` — `friends: {}`; `loadState` — `friends: normalizeFriends(raw.friends)`; `summaryOf` — nowe pola
`friends` (przyjaciele z 10 kwiatkami), `leaves` (listki), `petals` (płatki razem), `gifts` (prezenty razem) z
`friendsSummary` (Akademia i Rekordy — w P6).

### 9s.5. Testy (`tests/unit/farma-przyjaznie.test.mjs`, 13 testów)

Katalog (12 osób w kolejności, kózki, sklepy i sklepikarze z `SHOPS`, urodziny: 3 na porę roku, różne dni, nigdy
w festyn, co roku; klienci zamówień i gospodarze festynów to przyjaciele); wybieracze wskazują istniejące rzeczy,
2–3 podpowiedzi, reakcje i nagrody dla każdego progu; niespodzianka (Kozi kalafior tylko w `secret` Klementyny i Bogny,
ani słowa w dymkach, podpowiedziach i README); kolejność reakcji i co nadaje się na prezent; płatki i kwiatki (próg raz,
bez kar, sufit 50); rozmowa (raz dziennie, sklep zamknięty → „nie-ma”, kózki tylko z ulicy); kózki na ulicy (2 z 5, ten
sam wybór po wczytaniu zapisu, solenizantka zawsze, każda bywa w mieście, inna farma — inne kózki); prezent (+3 / +2 / +1
/ 0, jakość, raz dziennie, zabiera 1 sztukę, `known`); urodziny × 2; zamówienie +1 i festyn +3 dla gospodarza w każdej
porze roku; nagrody i listki „z zaległością”; normalizacja i zapis → wczytanie; tempo (gracz-symulator: ulubiony
prezent i rozmowa codziennie — 13 dni do 10 kwiatków, lubiany — 17, zwykły — 25, same rozmowy — 50, pierwszy list po
3 dniach).

### 9s.6. Odstępstwa od Analizy 9

- Poranek (urodziny w karcie „Poranek”, listy z nagrodami) — nie w P1, tylko razem z interfejsem (P3 — urodziny,
  P4a — listy): bez rozmowy i prezentu zapowiedź urodzin nic by graczowi nie dała.
- Wybieracz „kwiaty cięte” (Bartek nie lubi, Ola lubi) to `miejsce:ogrod` — słonecznik rośnie na polu, więc dla Bartka
  jest zwykły (a Pola go uwielbia).

## 9t. Mieszkańcy na ulicy, rozmowa i księga „Przyjaciele” (etap P2 etapu 3, 2026-12-07)

Drugi etap przyjaźni (Analiza 9, rozdz. 10.1 i 10.5; plan — rozdz. 10.9): sklepikarze wychodzą z drzwi na bruk,
na ulicę przychodzą co dzień dwie kózki z tablicy zamówień, stuknięcie postaci (albo Henia w wodzie) otwiera arkusz
„Rozmowa” (+1 płatek przy pierwszej rozmowie dnia), a mapa ma przycisk księgi „Przyjaciele”. Prezenty, urodziny
w karcie „Poranek” i listy z nagrodami — P3 / P4a (w księdze widać już urodziny i następną nagrodę). Wszystko, co
zapisuje się w bazie, to płatki i dzień rozmowy w polu `friends` z P1 (`talk`) — bez nowych pól zapisu.

### 9t.1. Miejsca na ulicy (`data/town.js`)

- **`NPC_SPOTS`** — kafelek sklepikarza: zawsze rząd 5 (pierwszy rząd bruku pod fasadami), kolumna tuż na lewo od
  drzwi (drzwi zwykłego sklepu w kolumnie `x + 2`, Kuźni — 32): `klementyna [2, 5]`, `pola [10, 5]`,
  `bartek [15, 5]`, `flora [20, 5]`, `ola [25, 5]`, `bogna [31, 5]`. Kafelek przed drzwiami (kolumna drzwi, rząd 5)
  zostaje wolny — tam Sówka staje przy otwieraniu sklepu (jak dotąd).
- **`GOAT_SPOTS`** — `[[9, 7], [22, 7], [28, 7]]`: dolny rząd bruku (7), z dala od drzwi i od tablicy ogłoszeń.
  Środkowy rząd (6) zostaje wolną drogą przez całą ulicę (od drogowskazu do portu).
- Henio zostaje w wodzie (obiekt `whale`, `x: PORT_X + 5, y: 5`, 2 × 2) — nie ma go w `NPC_SPOTS`.

### 9t.2. Logika (`sim/friends.js`) i dymki (`data/dialogues.js` — nowy plik)

- `streetGoats(state, day)` — wynik zapamiętany dla ostatniej pary `"<seed>:<day>"` (`goatsMemo`; funkcja zwraca
  kopię tablicy), bo `spotAt` pyta o kózki wiele razy przy szukaniu drogi Sówki po ulicy.
- **`streetPeople(state)`** → `[{ id, x, y, goat }]`: najpierw sklepikarze z `NPC_SPOTS` w kolejności klucza, gdy
  `friendMet` (sklep otwarty), potem kózki dnia (`streetGoats`) — `at`-ta kózka na `GOAT_SPOTS[at % 3]`, `goat: true`.
- `personAt(state, x, y)` — osoba z `streetPeople` na kafelku albo `null`.
- `daysToBirthday(id, day)` — `(cel − dziś + 112) % 112`, gdzie `cel = indeks pory roku × 28 + dzień urodzin`,
  `dziś = ((max(1, floor(day)) − 1) % 112) + 1` (rok = `YEAR_DAYS` = 112); 0 — dziś; osoba spoza katalogu — `null`.
- `friendLevel(state, id)` — poziom dymków według `FRIEND_LEVELS = [0, 2, 5, 10]` (kwiatki): 0 (0–1), 1 (2–4),
  2 (5–9), 3 (10).
- **`dialogueOf(state, id, day = state.day)`** → `{ text, kind }`: w urodziny — `{ DIALOGUES[id].birthday, "birthday" }`;
  inaczej `rng = createRng("farma:<seed>:<day>:<id>:dymek")`, `roll = rng.next()`: `< 0,3` — podpowiedź
  (`hintOf`, `"hint"`), `< 0,5` — pora roku (`seasons[calendarOf(day).season]`, `"season"`), `< 0,65` i pogoda ma dymek
  (`WEATHER_LINES[state.weather.today]`) — `"weather"`, reszta — `rng.pick(levels[friendLevel])` (`"level"`). Ten sam
  dymek przez cały dzień i na dwóch telefonach; osoba bez dymków → `{ text: "", kind: "level" }`.
- `data/dialogues.js`: `FRIEND_LEVELS`, `WEATHER_LINES` (deszcz „Ale leje! Dobrze, że Twoje grządki się napiją.”,
  burza „Grzmi! Lepiej posiedzieć dziś pod daszkiem.”, mgła „Mgła jak mleko — ledwo widzę drugi koniec ulicy!”, wiatr
  „Wieje! Trzymaj mocno piórka, Sówko.”, upał „Upał! Pamiętaj, żeby podlać grządki.”, tęcza „Widziałaś tęczę? Podobno
  w porcie dziś lepsze ceny!”, śnieg „Śnieg! Cała ulica wygląda jak polukrowana.”; słońce i pochmurno — bez dymka)
  i `DIALOGUES` — dla każdej z 12 osób: `birthday` (1 zdanie), `levels` (4 poziomy × 2 zdania) i `seasons` (wiosna,
  lato, jesień, zima). Pełne teksty — w pliku (krótkie zdania w charakterze osoby: Klementyna — nasiona i „Mee!”,
  Henio — „Plusk!” i mewy, Pola — śrubki i zraszacze, Bartek — „Hu-hu!” i deski, Flora — kwiaty, Ola — „kuzynko”
  i przytulność, Bogna — „Brzdęk!” i kuźnia, kózki — swoje moce z gier: Sprężynka skacze, Tarcza broni, Magnes
  przyciąga, Turbo biega, Podwajaczka mówi wszystko podwójnie). Bez emoji, bez niespodzianki (Kozi kalafior), każdy
  dymek ≤ 90 znaków (test).

### 9t.3. Ulica (`world/tilemap.js`, `render/town.js`, `render/world.js`)

- **`spotAt`** — po obiektach, tylko w scenie `kind: "miasto"`: `personAt` → `{ kind: "npc", id, person }`. Kafelek
  `npc` nie jest „do lądowania” (`walkable` — `false`): Sówka staje obok (`standTile`, jak przy obiektach).
- **`drawTown`** (tło z pamięci): w otwartym sklepie zamiast mieszkańca w drzwiach — klamka i **`openSign(context, cx,
3.45)`**: sznurek (łamana (cx − 0,16; y − 0,05) → (cx; y − 0,22) → (cx + 0,16; y − 0,05), `INK`, 0,025), tabliczka
  `roundRect(cx − 0,3, y − 0,06, 0,6 × 0,24, r 0,06, "#fff6e3", LINE × 0,6)` i napis „Otwarte” (0,12 kafelka,
  `#3fae6a`, środek (cx; y + 0,06)); Kuźnia — tak samo (`forgeFacade`). Po fasadach **`streetResidents(context,
state)`**: dla każdego `NPC_SPOTS` z otwartym sklepem stopy w (x + 0,5; y + 0,88) — Bogna: `npcGoat(…, { apron:
null, scarf: "#e8465a" })` + `forgeApron`, koza (Klementyna): `npcGoat`, reszta: `npcOwl(…, species)`. Pole
  `resident` zniknęło z `SHOP_LOOKS`. Klucz tła ulicy (`ensureTerrain`) już zawiera rangę i otwarcie Kuźni —
  mieszkańcy zmieniają się tylko z nimi.
- **`drawTownPeople(scene, state)`** (`render/world.js`, co klatkę, w kroku „szkodniki” po `drawPests`; tylko ulica
  i gotowy atlas): dla każdej kózki z `streetPeople` — `drawShadow(x + 0,5; y + 0,9; 0,7)` i
  `atlas.draw("kozka-<id>", x + 0,5, y + 0,92, { width: 0,95, flipX: druga kózka })` (druga patrzy w lewo).
- `main.js` — `FARMA_SPRITES` ma teraz wszystkie stojące kózki (`kozka-*` bez `-skok`). **Poprawka przy okazji:**
  wcześniej atlas miał tylko `kozka-tarcza`, więc kózka-górniczka w kopalni (`kozka-magnes`, `render/mine.js` —
  pomocniczka z K5) nie rysowała się wcale.

### 9t.4. Portrety (`render/portraits.js` — nowy plik)

- `paintPortrait(context, id, atlas)` — rysuje w jednostkach pudełka (kontekst już przeskalowany): pudełko
  `BOX = 1,45`, stopy w (0,725; `FEET = 1,32`); humbak — `npcWhale(context, WHALE_BOX / 2 + 0,05, WHALE_Y)` (`WHALE_BOX
= 2,3`, `WHALE_Y = 1,5`); kózka — `atlas.draw("kozka-<id>", 0,725, 1,34, { width: 1,25 })`, a bez gotowego atlasu
  zastępczo `npcGoat(…, { apron: null, scarf: "#f4c542" })` i wynik `false`; Bogna — koza w czerwonej chustce
  i fartuchu kuźni; koza — `npcGoat`; sowy — `npcOwl(…, species)`. → `true`, gdy to ostateczny rysunek.
- `portraitCanvas(id, px, { atlas, createCanvas })` — płótno `size × size` (`size = max(16, round(px))`),
  `setTransform(size / box)` (box — 2,3 dla humbaka, inaczej 1,45); w pamięci (`Map`, klucz `"<id>|<size>"`, czyszczona
  powyżej 64 wpisów) tylko rysunek ostateczny (kózki — dopiero z gotowym atlasem).

### 9t.5. Ikonki (`ui/friend-icons.js` — nowy plik)

Tekst SVG `viewBox="0 0 40 40"` (`iconSvg(body, { big, label })`: klasa `farma-icon-svg` (+ `is-big`), z `label` —
`role="img" aria-label`, bez — `aria-hidden="true"`; `focusable="false"`, `stroke-linejoin` / `stroke-linecap`
`round`). Kontur `K = "#3b2f4a"`, biały błysk `shine(x, y, rx, ry, kąt)` (elipsa `#fff`, przezroczystość 0,8). Kolory
`FRIEND_COLORS`: płatek `#ff9fb2`, pusty płatek `#f6eef8`, środek `#f4c542`, prezent `#9b6ddb` (wieczko `#b48ce0`),
wstążka `#ff6f91`, balonik `#e8465a`, list `#fff6e3`, serce `#ff6f91`, buźka `#f4c542`, chmurka `#d5dde6`, znaczek
`#3fae6a`, pytajnik `#bfe9ff`.

- **`flowerBody(petals)`** — 5 elips-płatków (rx 7,2, ry 5,6, kontur 1,8) na okręgu r 9,5 wokół (20; 20), od górnego
  (−90°) co 72°; pierwsze `petals` — różowe, reszta blade z przerywanym konturem (`2.4 2.2`, przezroczystość 0,8);
  środek r 5,4 `#f4c542`; błysk tylko, gdy jest choć jeden płatek. `flowerIcon(petals, options)`.
- **`flowerRow(petals)`** — płatki ucięte do 0–50; 10 kwiatków: pełne, jeden częściowy (`petals % 5`), puste;
  `<span class="farma-flowers" role="img" aria-label="N z 10 kwiatków">` (N — pełne kwiatki).
- `giftIcon` (pudełko z wieczkiem, wstążką i kokardą), `balloonIcon` (balonik na sznurku), `letterIcon` (koperta
  z serduszkiem), `heartIcon`, `smileIcon` (buźka z rumieńcami), `cloudIcon` (chmurka z kropelką), `checkIcon` (zielone
  kółko z białym ptaszkiem obrysowanym konturem), `askIcon` (znak zapytania) — w P2 używane: kwiatek, balonik, znaczek;
  reszta czeka na prezenty (P3) i listy (P4a). `FRIEND_ICONS` — wszystkie (testy).

### 9t.6. Arkusze (`ui/friends.js` — nowy plik)

`createFriendSheets(ctx)` (ctx: `sheets`, `state()`, `atlas`, `toast`, `play`, `refresh`, `onShop(shopId)`,
`onMarket()`) → `{ talkTo, book }`. Pomocnicy: `SEASON_GENITIVE` (wiosny, lata, jesieni, zimy), `birthdayText(id, day)`
(„Urodziny: 7. dzień lata · za 12 dni” / „· za 1 dzień” / „· dziś!”), `rewardText(id, próg)` (wyjątkowa —
`UNIQUE_REWARDS`; zniżka — „Zniżka 10% — <sklep>”, u Henia „Henio płaci 5% więcej za plony”; reszta — `REWARD_TEXT`),
`lockedText(id)` („Poznasz ją, gdy otworzy się <sklep> (Ranga Miasteczka N).”, Kuźnia — „… — razem z kopalnią.”,
kózki — pusty). Portret: `span.farma-portrait.is-<gatunek>` z `<img class="farma-portrait-img">` (`iconElement`,
płótno `portraitCanvas(id, rozmiar × iconRatio())`); rozmiary: rozmowa 72 px, księga 52 px.

- **`talkTo(id)`** — `talk(state, id)`; nie ma osoby → komunikat „<Imię> nie ma dziś w Sowiogrodzie.” (inny powód —
  „Nie ma takiej osoby.”) i `null`. Dźwięk: koza / kózka — `koza-meee` (głośność 0,35), humbak — `humbak-plusk` (0,4),
  sowy — `hu-hu` (0,25, wysokość 1,25). Pierwsza rozmowa dnia → `refresh()` (zapis). Treść `div.farma-talk`
  (`data-friend`): `.farma-talk-head` — portret i `.farma-talk-info` (miejsce `.farma-talk-place`, rząd kwiatków,
  „N z 10 kwiatków przyjaźni”); dymek `p.farma-talk-bubble` (`data-kind`; w urodziny z balonikiem); przy pierwszej
  rozmowie `p.farma-talk-gain` z kwiatkiem (1 płatek) i „+1 płatek przyjaźni za rozmowę” albo „+1 płatek — nowy
  kwiatek! N z 10”, a gdy przekroczony próg — notka „<Imię> ma dla Ciebie nagrodę za przyjaźń — listy od przyjaciół już
  wkrótce!”. Przyciski: „Targ” (Henio — `onMarket`) albo „Sklep” (sklepikarze — `onShop`), „Przyjaciele” (księga),
  „Zamknij” (główny). `className: "is-talk"`, tytuł — pełne imię.
- **`book()`** — tytuł „Przyjaciele”, `className: "is-friends"`, notka o płatkach, `ul.farma-friend-list` z kafelkami
  `li.farma-friend` (`data-friend`) w kolejności `FRIEND_IDS`. Nieznana osoba (`!friendMet`) — `is-locked`: portret
  (czarny zarys w CSS), imię i `lockedText`. Znana: imię, rząd kwiatków, `birthdayText` (w urodziny z balonikiem),
  wiersz dnia `.farma-friend-today` (kózka poza ulicą — „Dziś poza Sowiogrodem.”; po rozmowie — znaczek i „Dziś:
  rozmowa”; inaczej kózka — „Dziś w Sowiogrodzie — porozmawiaj!”, sklepikarz — „Dziś: <miejsce> — porozmawiaj!”)
  i następna nagroda („Przy N kwiatkach: …”, przy 10 kwiatkach — „Pełna przyjaźń — 10 kwiatków!”). Przycisk
  „Zamknij”.

### 9t.7. Gra (`main.js`, `ui/sheets.js`, `ui/texts.js`)

- `friendSheets = createFriendSheets({ sheets, state: () => state, atlas, toast, play, refresh, onShop: openShop,
onMarket: openMarket })`; nowa funkcja `openMarket()` — w dzień festynu `sheets.festival()`, inaczej
  `sheets.market()` (stragan i przycisk „Targ” u Henia).
- `actAt`: `spot.kind === "npc"` → `friendSheets.talkTo(spot.id)`; `useObject`: stragan → `openMarket()`, humbak →
  `friendSheets.talkTo("henio")` (wcześniej humbak otwierał targ). `tapTile`: dla `npc` Sówka leci na `standTile`.
- Mapa (`sheets.map()`): po liście miejsc wiersz `p.farma-map-friends` — przycisk „Przyjaciele” (`data-friends="1"`,
  z kwiatkiem `flowerIcon(5)`) zamyka mapę i woła `ctx.friends()` (→ `friendSheets.book()`) oraz notka „Kwiatki
  przyjaźni, urodziny i nagrody.”.
- Podpowiedź na ulicy (`hintFor`, poza festynem): „Stuknij sklep — zakupy, stuknij mieszkańca — rozmowa. Na końcu
  ulicy port i targ, z lewej drogowskaz na farmę.”.
- Haki testowe: `streetPeople()`, `talkTo(id)` i `friendsBook()` (→ czy otwarto arkusz).

### 9t.8. Style (`style.css`)

`.farma-icon-svg` (inline-block, 1,25em × 1,25em, `vertical-align: -0.28em`; `.is-big` — 28 × 28 px), `.farma-svg`
(inline-flex, środek), `.farma-flowers` (inline-flex z zawijaniem, odstęp 1 px; ikonki 20 × 20 px), `.farma-portrait`
(grid, środek, obramowanie 3 px `var(--kontur)`, koło, tło `radial-gradient(circle at 50% 35%, #fff6e3 0 55%, #ffe0ea
100%)`; `.is-humbak` — `radial-gradient(circle at 50% 30%, #dff5fb 0 50%, #9fd9ef 100%)`), `.farma-portrait-img`
(block), `.farma-talk-head` (flex, odstęp 12 px, margines 10 px pod spodem), `.farma-talk-info` (grid, odstęp 4 px),
`.farma-talk-place` (pogrubiony), `.farma-talk-bubble` (flex, odstęp 6 px, padding 10 / 14 px, obramowanie 2 px
`var(--kontur)`, zaokrąglenie 16 px, tło `#fffaf2`, pogrubiony; `::before` — dzióbek: kwadrat 14 px z górną i lewą
krawędzią konturu, obrócony o 45°, 9 px nad dymkiem, 28 px od lewej), `.farma-talk-gain` (flex, padding 6 / 10 px,
zaokrąglenie 12 px, tło `#ffe8ef`, pogrubiony), `.farma-friend-list` (grid, odstęp 8 px, bez kropek), `.farma-friend`
(grid `auto minmax(0, 1fr)`, odstęp 10 px, padding 8 / 10 px, zaokrąglenie 16 px, tło białe 0,8; `.is-locked` — tło
0,5, portret `filter: brightness(0) opacity(0.35)`), `.farma-friend-text` (grid, odstęp 2 px), `.farma-friend-today`
(flex, odstęp 4 px), `.farma-map-friends` (grid, odstęp 2 px; przycisk — do lewej, odstęp 8 px, min. 48 px wysokości).

### 9t.9. Testy

- `tests/unit/farma-przyjaznie-ulica.test.mjs` (7 testów): sklepikarze tylko przy otwartym sklepie, w rzędzie 5 tuż
  obok drzwi, kózki dnia na `GOAT_SPOTS`, Henio nie na bruku; kafelek postaci — `npc`, zajęty, Sówka staje tuż obok,
  przed drzwiami wolno, rząd 6 wolny na całej ulicy; dymki dla każdej osoby (wszystkie poziomy i pory roku, ≤ 90 znaków,
  bez emoji i niespodzianki), dymek każdego dnia roku (ten sam przez dzień, urodzinowy tylko w urodziny, pojawia się
  każdy rodzaj); poziomy przyjaźni i „za ile dni” urodziny; teksty nagród i „Poznasz ją, gdy…”; ikonki SVG (kontur
  `#3b2f4a`, `aria-hidden`, bez emoji; płatki w rzędzie kwiatków); ulica i portrety rysują się bez NaN, kózka
  z atlasu; podpowiedź na ulicy.
- E2E `tests/e2e/telefon/farma-przyjaznie.spec.js` (5 telefonów): rozmowa z Klementyną palcem (portret, dymek, „0 z 10
  kwiatków”, „+1 płatek…”), druga rozmowa bez płatka, „Sklep” → Kozi Sklepik, fasada dalej otwiera sklep, Henio —
  rozmowa i „Targ”, mapa → „Przyjaciele” (12 kafelków, „Dziś: rozmowa”, urodziny, następna nagroda, Flora zamknięta),
  płatki w dokumencie `farma` (`summary` — `petals: 2`) i po ponownym otwarciu; przy Randze 2 i dniu 31 — sześcioro
  sklepikarzy i dwie kózki, rozmowa z kózką (bez „Sklepu”), księga z rozmowy, Bogna ze „Sklepem”.

### 9t.10. Odstępstwa od Analizy 9

- Henio zostaje w wodzie przy pomoście (stuknięcie — rozmowa, z niej „Targ”); targ bez rozmowy — stragan na nabrzeżu.
- Kózki stoją w dolnym rzędzie bruku (rząd 7), sklepikarze — obok drzwi (rząd 5): środkowy rząd zostaje wolny,
  a kafelek przed drzwiami — dla Sówki przy otwieraniu sklepu.
- Przycisk „Daj prezent” w rozmowie — dopiero w P3 (razem z wyborem prezentu z plecaka i reakcjami) — rozdz. 9u.

## 9u. Prezenty i urodziny (etap P3 etapu 3, 2026-12-07)

Trzeci etap przyjaźni (Analiza 9, rozdz. 10.3 i 10.5; plan — rozdz. 10.9): przycisk „Daj prezent” w rozmowie, arkusz
„Prezent dla …” z rzeczami z plecaka i odkrytymi gustami, reakcja z płatkami, znaczki nad postaciami na ulicy (paczuszka
— dziś bez prezentu, balonik — urodziny), kolorowe płatki po prezencie, urodziny w karcie „Poranek”, w kalendarzu
w chatce i w podpowiedzi na ulicy, odkryte gusta w księdze „Przyjaciele”. Logika prezentu (`giveGift`, reakcje,
płatki, ×2 w urodziny) jest z P1 (rozdz. 9s.2) — P3 dodaje interfejs. Zapis bez nowych pól (`gift`, `gifts`, `known`
z P1).

### 9u.1. Logika (`sim/friends.js`)

- **`streetMarks(state)`** → `[{ id, x, y, mark, whale }]`: każdy ze `streetPeople` (`whale: false`) i Henio, gdy
  `friendHere(state, "henio")` (kafelek obiektu `whale` z `TOWN.objects`, `whale: true`); `mark` — `"balloon"`, gdy
  `isBirthday(id, state.day)` (cały dzień, także po prezencie), inaczej `"gift"`, gdy `!giftedToday`; osoby po
  prezencie (nie w urodziny) — bez wpisu. Sama rozmowa nie zdejmuje znaczka.
- `birthdayFriends(state, day = state.day)` — `birthdaysOn(day)` tylko znanych osób (`friendMet`).
- `upcomingBirthdays(state, day, limit = 2)` → `[{ id, days }]` — znane osoby posortowane po `daysToBirthday`
  (0 — dziś), przy remisie w kolejności katalogu.
- **`tastesOf(state, id)`** → `{ loved, liked, disliked }` z `known` (rzeczy już podarowane, klucze bez jakości):
  `loved` — po jednym miejscu na każdy wybieracz z listy `loved` osoby (pierwsza odkryta rzecz pasująca do wybieracza
  albo `null` — „?”), a na końcu odkryte rzeczy z reakcją `secret` (niespodzianka — pokazuje się dopiero, gdy Sówka sama
  ją podaruje); `liked` / `disliked` — odkryte rzeczy z tą reakcją w kolejności odkrycia (zwykłe — nigdzie). Osoba
  spoza katalogu — puste listy.

### 9u.2. Arkusze (`ui/friends.js`)

Nowe stałe i pomocnicy: `GENITIVE` (imiona w dopełniaczu: Klementyny, Henia, Poli, Bartka, Flory, Oli, Bogny,
Sprężynki, Tarczy, Magnes, Turbo, Podwajaczki), `ITEM_PX = { gift: 40, taste: 24 }`, **`TASTE`** — `loved`:
`heartIcon`, „uwielbia”, „Uwielbia”, dźwięk `lisc-zloty`; `liked`: `smileIcon`, „lubi”, „Lubi”, `zbior`; `neutral`:
`flowerIcon`, bez słowa, `klik`; `disliked`: `cloudIcon`, „nie lubi”, „Nie lubi”, `puf` (`secret` liczy się jak
`loved`). `REASONS` — komunikaty: `juz-dzis` „Dziś już był prezent — jutro znowu!”, `brak` „Nie masz już tego
w plecaku.”, `nie-na-prezent` „Tego nie da się podarować.”, `nie-ma` „Tej osoby nie ma dziś w Sowiogrodzie.”,
`nieznany` „Nie ma takiej osoby.”. `giftItems(bag)` — wpisy z liczbą > 0 i `giftable`. **`giftGainText(result)`** —
`petals` 0: „Tym razem bez płatka — następnym razem coś innego!”; `added` 0 (sufit 50): „Pełna przyjaźń — 10 z 10
kwiatków!”; inaczej „+N płatek / płatki / płatków przyjaźni” (`plural`), w urodziny z „ — podwójnie, bo urodziny!”.
`SEASON_GENITIVE` i `birthdayDate` przeszły do `ui/texts.js` (`SEASON_GENITIVE` dalej eksportowany z `ui/friends.js`).
ctx ma nowe pola `items` (ikony rzeczy — `render/items.js`, `canvasFor(key, px)`) i `onGift(id, result)`. Wynik
`createFriendSheets` → `{ talkTo, giftPicker, gift, book }`.

- `itemPic(key, size, className = "farma-pic")` — `span` z `<img>` (`iconElement`), `title` i `aria-label` = nazwa
  rzeczy (`itemInfo`), `role="img"`. `head(state, id)` — głowa arkusza (portret 72 px, miejsce, kwiatki, „N z 10
  kwiatków przyjaźni”) wspólna dla rozmowy i reakcji.
- **`talkTo(id)`** — przyciski: pierwszy **„Daj prezent”** (główny, `data-give-gift="<id>"`, → `giftPicker(id)`), a gdy
  `giftedToday` — nieaktywny „Dziś już był prezent” (wtedy główny jest „Zamknij”); dalej „Targ” / „Sklep”,
  „Przyjaciele”, „Zamknij”.
- **`giftPicker(id)`** — po prezencie tego dnia tylko komunikat `juz-dzis` (→ null). Arkusz „Prezent dla
  <GENITIVE>” (`className: "is-gift"`), treść `div.farma-gift` (`data-friend`): w urodziny `p.farma-talk-gain
.farma-gift-birthday` z balonikiem „Dziś urodziny! Prezent liczy się podwójnie.”; bez rzeczy na prezent —
  `p.farma-empty.farma-gift-empty` „Nie masz w plecaku nic, co nadaje się na prezent. Prezentem może być plon, kwiat,
  sadzonka, łup z wyprawy, trufla, miód albo piórko.” (miód — od P5b-1); inaczej legenda `p.farma-gift-legend` („Znaczki przy rzeczach, które
  już dałaś:” serduszko „uwielbia ·” uśmiech „lubi ·” chmurka „nie lubi”) i grupy jak w plecaku (`groupItems`,
  `section.farma-group[data-group]`, `h3`): `li.farma-item.farma-gift-item` (`data-gift=<klucz>`) — ikonka 40 px,
  `.farma-item-text` (nazwa, a przy odkrytej reakcji innej niż zwykła — znaczek `span.farma-gift-taste[data-taste]`
  z `title` „Klementyna uwielbia”; „× N”) i przycisk główny „Daj” (`data-give=<klucz>`). Przyciski arkusza: „Wróć”
  (→ `talkTo(id)` — bez nowego płatka) i „Zamknij”.
- **`gift(id, key)`** — `giveGift`; błąd → komunikat z `REASONS` (inny — „Nie udało się dać prezentu.”) i null.
  Udany: dźwięk gatunku i dźwięk reakcji (`TASTE`, głośność 0,45), `ctx.onGift(id, result)`, `ctx.refresh()` (zapis),
  arkusz reakcji (tytuł — pełne imię, `className: "is-talk"`): `div.farma-talk.farma-gift-reaction`
  (`data-reaction` — `loved` / `liked` / `neutral` / `disliked`), głowa, dymek `giftLine` (`data-kind="gift"`),
  `p.farma-talk-gain` z ikonką reakcji i `giftGainText`, przy nowym kwiatku `p.farma-talk-gain.is-flower` („Nowy
  kwiatek! N z 10”), przy pierwszym prezencie tej rzeczy (reakcja inna niż zwykła) `p.farma-gift-found` „Zapisane
  w księdze: <Imię> <słowo> — <rzecz>.”, a przy przekroczonym progu — notka o nagrodzie (listy — P4a). Przyciski:
  „Przyjaciele”, „Zamknij” (główny).
- **Księga** — wiersz dnia: „Dziś: rozmowa”, „Dziś: prezent” albo „Dziś: rozmowa i prezent” ze znaczkiem; po samej
  rozmowie dodatkowo paczuszka i „prezent czeka”. Pod nim `div.farma-friend-tastes` z trzema wierszami
  `tasteRow(reakcja, klucze)` — `div.farma-taste[data-taste]`: ikonka, `span.farma-taste-label` („Uwielbia:”,
  „Lubi:”, „Nie lubi:”), `span.farma-taste-items` — ikonki 24 px (`span.farma-taste-pic`, nazwa w `title`
  i `aria-label`) albo `span.farma-taste-ask` z `askIcon` (`aria-label` „jeszcze nie wiesz”) za każde `null`; pusta
  lista lubianych / nielubianych — jeden „?”; najwyżej 8 ikonek i „+N”.

### 9u.3. Ulica (`render/town.js`, `render/world.js`)

- **`giftMark(context, cx, cy)`** — plakietka `ell(cx, cy, 0,27, 0,27, "#fffaf2", LINE × 0,8)`, pudełko
  `roundRect(cx − 0,15, cy − 0,03, 0,3 × 0,2, r 0,03, "#9b6ddb", LINE × 0,7)`, wieczko `roundRect(cx − 0,18, cy − 0,1,
0,36 × 0,09, r 0,03, "#b48ce0", LINE × 0,7)`, wstążka `roundRect(cx − 0,03, cy − 0,1, 0,06 × 0,27, r 0,01,
"#ff6f91", LINE × 0,5)`, dwie pętelki kokardy `ell(cx ± 0,07, cy − 0,14, 0,07, 0,04, "#ff6f91", LINE × 0,6, ±0,5)`,
  błysk `shine(cx − 0,09, cy + 0,03, 0,03, 0,015, −0,4, 0,8)`.
- **`balloonMark(context, cx, cy)`** — sznurek (`quadraticCurveTo` (cx; cy + 0,24) → (cx − 0,06; cy + 0,32) → (cx +
  0,01; cy + 0,38) → (cx + 0,07; cy + 0,44) → (cx; cy + 0,5), `INK`, LINE × 0,6), węzełek (trójkąt (cx ∓ 0,04;
  cy + 0,2), (cx; cy + 0,26), `#e8465a`), balonik `ell(cx, cy, 0,17, 0,21, "#e8465a", LINE × 0,8)`, błysk
  `shine(cx − 0,06, cy − 0,09, 0,04, 0,025, −0,5, 0,85)`.
- `drawTownPeople(scene, state, time)` — kózki z atlasu tylko przy gotowym atlasie, a potem (zawsze na ulicy) znaczki
  `streetMarks`: podskok `sin(time × 2,6 + x × 0,7) × 0,06` (przy ograniczonym ruchu — 0); środek nad postacią
  (x + 0,5; y − 0,45), nad Heniem (x + 1,15; y − 0,05); balonik o 0,1 wyżej (`balloonMark(cx, cy − 0,1)`).
- **Płatki po prezencie** — `renderer.burst("petals", x, y)`: trzy wyrzuty po 6 cząsteczek (`#ff9fb2`, `#f4c542`,
  `#b48ce0`; prędkość 2,6, opadanie 2,2, promień 0,08, życie 1,4 s) z (x + 0,5; y + 0,5).

### 9u.4. Gra (`main.js`)

- `createFriendSheets` dostaje `items` i `onGift: (id) => petalsOver(id)`. **`petalsOver(id)`** — tylko na ulicy:
  osoba ze `streetPeople` → `burst("petals", x, y − 0,9)`, Henio → `burst("petals", whale.x + 0,65, whale.y − 0,4)`;
  `markDirty()`.
- Haki testowe: `giftPicker(id)`, `gift(id, key)` (→ czy otwarto arkusz reakcji), `streetMarks()`, `friends()` (kopia
  `state.friends`).

### 9u.5. Urodziny: Poranek, kalendarz, podpowiedź (`ui/texts.js`, `ui/sheets.js`)

- `ui/texts.js`: `SEASON_GENITIVE`, `birthdayDate(id)` („7. dzień lata”), **`birthdayLines(state)`** → najpierw dziś
  (`{ id, icon: "balloon", text: "Dziś urodziny ma <pełne imię> (<miejsce>) — prezent liczy się podwójnie!" }`), potem
  jutro (`icon: "gift"`, „Jutro urodziny ma <pełne imię> — przygotuj prezent!”) — tylko znane osoby
  (`birthdayFriends`). **`nextBirthdaysText(state)`** — „Najbliższe urodziny: <imię> — dziś! / jutro / za N dni
  (<data>); <imię> — …” (dwie najbliższe; pusty tekst, gdy Sówka nikogo nie zna). **`hintFor`** na ulicy (po festynie):
  urodziny znanej osoby, która nie dostała jeszcze prezentu → „Dziś urodziny ma <pełne imię>! Daj prezent — w urodziny
  liczy się podwójnie.”.
- `sheets.morning()` — po wierszach zdarzeń, przed zadaniem od Wujka Romana: `li.farma-birthday` (`data-birthday=<id>`,
  `data-when` `dzis` / `jutro`) z ikonką SVG 28 px (`balloonIcon` / `giftIcon` z `big: true`) w `.farma-line-icon`.
- `sheets.calendar()` — dzień siatki z urodzinami znanych osób (`birthdayFriends(state, state.day − dzień pory + dzień)`):
  klasa `is-birthday`, `data-birthday` (identyfikatory po spacji), `title` „Urodziny: <imiona>” (dopisany do tytułu
  ostatniego dnia), `span.farma-calendar-balloon` z `balloonIcon`; pod siatką
  `p.farma-note.farma-calendar-birthdays` (balonik + `nextBirthdaysText`).

### 9u.6. Ikonki (`ui/friend-icons.js`)

`iconSvg` usuwa z treści złamania wierszy z wcięciami (`body.replace(/\s*\n\s*/g, "")`) — bez pustych węzłów tekstu
w SVG (tekst arkuszy bez zbędnych spacji). Używane od P3: prezent, serduszko, uśmiech, chmurka, „?”.

### 9u.7. Style (`style.css`)

`.farma-gift-legend` (flex z zawijaniem, odstęp 4 px, środek), `.farma-gift-taste .farma-icon-svg` (20 × 20 px),
`.farma-talk-gain.is-flower` (tło `#fff3c4`), `.farma-friend-tastes` (grid, odstęp 2 px, margines 2 px u góry),
`.farma-taste` (flex z zawijaniem, odstęp 4 px, 14 px), `.farma-taste-label` (pogrubiony), `.farma-taste-items`
(inline-flex z zawijaniem, odstęp 2 px), `.farma-taste-pic` (inline-grid, 26 × 26 px, zaokrąglenie 8 px, tło
`#fffaf2`), `.farma-taste-ask .farma-icon-svg` (22 × 22 px), `.farma-calendar-balloon` (absolutnie: góra −6 px,
lewo −2 px; ikonka 16 × 16 px), `.farma-calendar-day.is-birthday` (wewnętrzna ramka 2 px `#ff9fb2`; dziś — złota
3 px i różowa 5 px), `.farma-calendar-birthdays` (flex, odstęp 6 px, środek).

### 9u.8. Testy

- `tests/unit/farma-przyjaznie-prezenty.test.mjs` (5 testów): znaczki na ulicy (wszyscy i Henio, balonik
  solenizantki zostaje po prezencie, paczuszka znika do następnego dnia, rozmowa jej nie zdejmuje); gusta (miejsca
  ulubionych z „?”, jakość bez znaczenia, zwykłe pominięte, niespodzianka dopiero po podarowaniu); urodziny tylko
  znanych osób (Flora przed Rangą 2 — nie), Poranek dziś / jutro bez emoji, najbliższe urodziny (kolejność, „jutro”,
  „dziś!”), podpowiedź na ulicy przed i po prezencie; `giftItems`, `giftGainText` (odmiana, urodziny, nielubiany,
  sufit), `GENITIVE` dla każdej osoby; rysunki znaczków bez NaN, ikonki SVG w jednej linii.
- E2E `farma-przyjaznie.spec.js` (+2 testy, 5 telefonów): pełny plecak (12 miejsc) — prezent i tak przechodzi; nad
  Klementyną paczuszka; palcem rozmowa → „Daj prezent” → „Prezent dla Klementyny” (plony i trufla tak, nawóz i nasiona
  nie, jeszcze bez znaczków) → sałata: „uwielbia”, „+3 płatki przyjaźni”, „Zapisane w księdze…”, 4 płatki, jedna
  sałata mniej, znaczek znika; drugi prezent — nieaktywny „Dziś już był prezent” i komunikat; księga („Dziś: rozmowa
  i prezent”, sałata w ulubionych, dwa „?”); następny dzień — serduszko przy sałacie, chili: „nie lubi”, bez płatka,
  w księdze; pusty plecak — „Nie masz w plecaku nic…”, „Wróć” do rozmowy; zapis `known` i `summary.gifts`. Urodziny:
  noc 34 → 35 — Poranek „Dziś urodziny ma Koza Klementyna…”, podpowiedź na ulicy, balonik, dymek urodzinowy, notka
  w wyborze, tulipan +2 („podwójnie, bo urodziny!”), balonik zostaje; kalendarz w dniu 30 — balonik na 7. dniu,
  3 dni urodzin w lecie, „Najbliższe urodziny: Koza Klementyna — za 5 dni (7. dzień lata)”.

### 9u.9. Odstępstwa od Analizy 9

- Poranek przypomina też o **jutrzejszych** urodzinach („przygotuj prezent!”) — dziecko ma dzień na zdobycie
  prezentu.
- Kalendarz i Poranek pokazują urodziny tylko osób, które Sówka już zna (zamknięty sklep — jeszcze nie).
- Płatki po prezencie to cząsteczki (kółka w trzech kolorach) z istniejącego systemu cząsteczek, nie rysowane płatki.

## 9v. Nagrody za 2 / 4 / 6 kwiatków: listy, zniżki, prośby (etap P4a etapu 3, 2026-12-07)

Czwarty etap przyjaźni (Analiza 9, rozdz. 10.4; plan — rozdz. 10.9): za progi **2, 4 i 6 kwiatków** przyjaciel przysyła
rano **list** (karta „Poranek”, skrzynka na listy) — 2: podziękowanie z prezentem, 4: zniżka 10% w jego sklepie (Henio
— +5% za plony w porcie; kózki — drugi list z prezentem), 6: **prośby przyjaciół** na tablicy ogłoszeń. Nagrody za 8
i 10 kwiatków (P4b) czekają w `rewardsDue` „z zaległością” — list za nie przyjdzie, gdy się otworzą. Zapis: nowe pola
`town.request`, `town.requestDay` i licznik `stats.requests`; odebrane listy — w `friends.<id>.got` z P1.

### 9v.1. Dane (`data/friends.js`, `data/dialogues.js`)

- `REQUEST` = `{ every: 7, days: 7, min: 1, max: 3, multiplier: 2.5, minReward: 30, hearts: 1, petals: 3 }` — nowa
  prośba najwcześniej 7 dni po poprzedniej, wisi 7 dni (`until = day + days − 1`), 1–3 sztuki, nagroda 2,5 × wartość
  (co najmniej 30, w pełnych piątkach), 1 serduszko Rangi, 3 płatki przyjaźni.
- `REQUEST_VALUE` — wartość sztuki rud i kryształów do nagrody (rud nikt nie kupuje): miedź 20, srebro 35, złoto 60,
  tęczowa 120; różowy 15, błękitny 20, kozi 35, księżycowy 55. Plony — `entry.sell` z katalogu roślin.
- `FRIEND_GENITIVE` — imiona w dopełniaczu (Klementyny, Henia, Poli, Bartka, Flory, Oli, Bogny, Sprężynki, Tarczy,
  Magnes, Turbo, Podwajaczki); `ui/friends.js` eksportuje je dalej jako `GENITIVE` (P3).
- `data/dialogues.js` → `FRIEND_LETTERS[id][próg]` = `{ text, gain? }` dla progów 2, 4, 6 każdej z 12 osób (pomocnik
  `letters(two, four, six, fourGain)`): `text` — treść listu bez liczby rzeczy (np. Klementyna 2: „Droga Sówko!
  Dziękuję za wszystkie rozmowy i prezenty. W kopercie trochę nawozu — niech Twoje grządki rosną dorodne. Mee!”),
  `gain` — co od dziś działa: próg 6 wszystkich — `REQUESTS_GAIN` „Od dziś: prośby przyjaciół na tablicy ogłoszeń
  w Sowiogrodzie (najwyżej jedna na tydzień).”; próg 4 sklepikarzy — „Zniżka 10% w Kozim Sklepiku — nasiona i nawozy.”,
  „Henio płaci Ci w porcie 5% więcej za plony.”, „Zniżka 10% w Warsztacie Poli — narzędzia, zraszacze, strachy
  i urządzenia.”, „Zniżka 10% w Stolarni — Dziupaki za rozbudowy (plony bez zmian).”, „Zniżka 10% w Kwiaciarni —
  sadzonki do domu.”, „Zniżka 10% w Przytulnym Gniazdku — ozdoby i meble.”, „Zniżka 10% w Kuźni — Dziupaki za kucie,
  kilof i herbatkę (ruda bez zmian).”. Kózki za 4 kwiatki — `text` bez `gain` (list z Tęczowym nawozem). Bez emoji
  i bez niespodzianek (test).

### 9v.2. Logika (`sim/friends.js`)

- `hasReward(state, who, threshold)` — czy `friends.<who>.got` ma `"<who>:<próg>"` (list przyszedł).
- `LETTER_KINDS = ["list", "znizka", "prosby"]` — rodzaje nagród, które od P4a przychodzą listem (od P4b także
  `"odwiedziny"` — rozdz. 9x).
- `friendLetters(state)` — rano (po listach Wujka): dla każdej pozycji `rewardsDue` z rodzajem z `LETTER_KINDS`
  `claimReward` i zdarzenie `{ type: "friendLetter", id, who, threshold, kind }`; przy `kind: "list"` także `items`
  (kopia) i `where` z `letterItems`: `chest: "gornicza"` (Bogna) — do `mineOf(state).stash` (do `TEA_MAX` = 99),
  „gornicza”; inaczej `deliver` (plecak; pełny — skrzynia: „skrzynia”). Kolejność — katalog i progi rosnąco.
- `perk(state, test)` — pierwsza osoba (kolejność katalogu), której nagroda za 4 kwiatki to `znizka` spełniająca
  `test` i już odebrana → `{ who, percent }` albo null. `shopDiscount(state, shopId)` — `!reward.sells && reward.shop
=== shopId` (Klementyna `kozy`, Pola `warsztat`, Bartek `stolarnia`, Flora `kwiaciarnia`, Ola `gniazdko`, Bogna
  `kuznia`); `sellBonus(state, place)` — `reward.sells && reward.shop === place` (Henio `targ`, 5%).
- `discounted(price, discount)` — `max(1, round(price × (100 − percent) / 100))`; bez zniżki albo cena ≤ 0 — bez zmian.
- `mineReach(state)` — rudy i kryształy w zasięgu: kopalnia otwarta (`mineOpen`) i rekord `adventure.mine.best > 0`;
  strefy `ZONES[0 … min(ZONES.length, floor(best / ZONE_LEVELS) + 1) − 1]`, z każdej kamienie (`zone.rocks`), których
  `ROCKS[r].drop` ma wartość w `REQUEST_VALUE` i `ROCKS[r].pick ≤ mine.pick` → klucze posortowane (rekord 5, stary
  kilof: `krysztal:rozowy`, `ruda:miedz`, `ruda:srebro`).
- `requestOptions(state, who)` — pula: `orderablePlants(state)` (plony z tablicy zamówień — teraz eksport z
  `sim/economy.js`, dawniej prywatne `orderable`) jako `plon:<id>` + `mineReach`; zostają rzeczy z reakcją `loved`
  albo `liked` (`reactionOf` — niespodzianka i nielubiane nigdy) → posortowane.
- `requestValue(key)` — `REQUEST_VALUE[key]` albo `plantById(id).sell` albo 0 (od KU5: danie — cena u Henia,
  rozdz. 9zw.2).
- `requestFriends(state)` — osoby z `hasReward(…, 6)` i niepustym `requestOptions` (kolejność katalogu).
- `makeRequest(state, rng)` — osoba `rng.pick(requestFriends)`, rzecz `rng.pick(requestOptions)`, liczba
  `rng.int(1, 3)`, nagroda `max(30, round(wartość × liczba × 2,5 / 5) × 5)` → `{ id: "p<dzień>", who, item, count,
reward, hearts: 1, petals: 3, day, until: day + 6 }` albo null.
- `refreshRequest(state)` — rano po listach: prośba z `until < day` znika (`expired`); gdy tablica jest wolna i (`!town.
requestDay` albo `day ≥ requestDay + 7`) — `makeRequest` z ziarnem `farma:<seed>:<dzień>:prosba`, zapis w
  `town.request`, `town.requestDay = day` → `{ added, expired }`. Pierwsza prośba przychodzi więc tego samego ranka co
  list za 6 kwiatków; niezrobiona — po tygodniu zastępuje ją nowa.
- `requestHave(state, request)` — plony: `countAnyQuality(bag)`; ruda i kryształy (klucz nie `plon:`): plecak +
  skrzynia (od KU5 także dania — rozdz. 9zw.2).
- `deliverRequest(state)` — brak prośby `brak-prosby`, za mało `brak-rzeczy`; inaczej zabiera najpierw z plecaka
  (`takeAnyQuality`), resztę ze skrzyni, `money` i `stats.earned` + nagroda, `stats.requests` + 1, `town.hearts` + 1,
  `town.request = null`, `befriend(…, 3, "prosba")` → `{ ok, reward, hearts, friend, rankUp, unlocked }` (jak
  `deliverOrder`).
- Importy: `sim/friends.js` ↔ `sim/economy.js` ↔ `sim/forge.js` / `sim/mine.js` tworzą cykl modułów ES — działa, bo
  nic z nich nie jest wołane przy wczytywaniu modułu (tylko w funkcjach).

### 9v.3. Ceny (`sim/economy.js`, `sim/forge.js`)

- `sellPrice` — po hicie dnia, tęczy i Kwiaciarni: `sellBonus(state, place)` mnoży cenę przez `1 + percent / 100`
  (tylko rośliny — rzeczy specjalne i łupy wychodzą z funkcji wcześniej; skrzynka sprzedaży — bez premii).
- `upgradeCost(state, id, level)` — `costOf` z `money` po `discounted` przy zniżce w sklepie ulepszenia
  (`UPGRADES[id].shop`); plony (`items`, `anyCategory`) bez zmian. Używa go `nextUpgrade` (więc `orderUpgrade` płaci
  po zniżce) i `shopOffers`.
- `shopOffers` — `discount = shopDiscount(state, shopId)`; oferty przedmiotów i ozdób z ceną > 0: `price` po zniżce,
  `full` — cena bez zniżki; ulepszenia: `cost`/`price` z `upgradeCost`, `full` = `costOf(…).money` (gdy jest zniżka, a kwota jest dodatnia). `buy` liczy z `offer.price` — bez zmian w kodzie zakupu.
- `sim/forge.js`: `withDiscount(state, cost)` (zniżka `kuznia`: `money` po zniżce, `full` — przed); `gearCost(id,
state = null)`, `teaPrice(state)` → `{ price, full? }`, `nextPick` (koszt kilofa), `forgeGear`, `buyTea`,
  `forgeOffers` (`tea: { price, full?, have }`, koszty rzeczy z `full`). Ruda w koszcie bez zmian.

### 9v.4. Poranek (`sim/day.js`)

W `morning` po pętli `LETTERS`: `events.push(...friendLetters(state))`, potem `refreshRequest(state)` — przy nowej
prośbie zdarzenie `{ type: "request", id, who }`. Przed „utknięciem” (prezent Klementyny na koszt firmy).

### 9v.5. Interfejs (`ui/texts.js`, `ui/sheets.js`, `ui/forge-sheets.js`, `ui/friends.js`, `main.js`)

- `ui/texts.js`: `countsText(items)` („3 × Nawóz jakości, 2 × Herbatka z rumianku” — nazwy mikstur z `POTIONS`);
  `friendLetterCards(events)` → lista kart `{ id, who, title, text, sign, gift, gain }` (tytuł „List od <dopełniacz>”, podpis „— <imię>”, `gift` — „W kopercie: … <miejsce>”) (miejsce: plecak — nic, skrzynia — „ — w skrzyni w domu (plecak był pełny)”, Skrzynia
  górnicza — „ — czeka w Skrzyni górniczej”; osoby spoza katalogu pominięte); `requestText(state, request)` —
  „Klementyna prosi o 3 × Cukinia (masz 1) — jeszcze 5 dni.” („jeszcze jutro.”, ostatni dzień — „ostatni dzień!”);
  `requestMorningText(state, event)` — „Na tablicy ogłoszeń w Sowiogrodzie prośba od Klementyny: 3 × Cukinia.” (tylko
  gdy prośba z zdarzenia wciąż wisi).
- `ui/sheets.js`: eksporty `svgSpan(svg, className = "farma-svg")`, `strikeFull(node, full)` (przed tekstem ceny
  `s.farma-price-full` z pełną ceną, `aria-label` „bez zniżki N”, i spacja), `perkNote(state, shopId, { sells })` —
  `p.farma-note.farma-perk` z serduszkiem SVG i tekstem „Zniżka od Klementyny: 10% mniej Dziupaków — nagroda za
  przyjaźń.” (`data-discount=<id>`) albo „Henio płaci Ci 5% więcej za plony — nagroda za przyjaźń.” (`data-bonus`).
  - `morning`: po urodzinach — jedna linijka na nadawcę `li.farma-friend-letter-line[data-who]` (ikonka listu 28 px,
    „Poczta: list od Klementyny!” albo „Poczta: 3 listy od Klementyny!” — `plural`), potem `li.farma-request-line[data-request]` (serduszko, `requestMorningText`); pod kartami listów Wujka — `article.farma-letter.is-friend` z `data-friend-letter=<id>`: `h3.farma-letter-title` (ikonka listu + tytuł), treść, `p.farma-letter-sign`,
    `p.farma-gift` („W kopercie: …”) i `p.farma-gift.farma-letter-gain`.
  - `store` (pod „Masz: …”) i `florist` (nad sadzonkami) — `perkNote`; cena — `strikeFull(price, offer.full)` (nie przy
    rzeczach posiadanych, zamówionych ani na najwyższym poziomie); `market` — `perkNote(state, "targ", { sells: true })`.
  - `board`: nad zamówieniami `div.farma-request[data-request][data-who]` — `p.farma-request-title` (serduszko +
    „Prośba od przyjaciela — Koza Klementyna”) i wiersz `li.farma-item`: obrazek rzeczy, `requestText`, `145 Dziupaków + 1 serduszko Rangi + 3 płatki przyjaźni`, przycisk główny „Oddaj” `[data-request-give]` → `deliverRequest`;
    sukces — komunikat „Klementyna: „Dziękuję, Sówko!” +145 Dziupaków · +3 płatki przyjaźni” (awans — jak przy
    zamówieniu), dźwięk „dzwonek”; błąd — `reasonText` („brak-rzeczy”: „Jeszcze masz za mało — zbierz resztę i wróć do
    tablicy.”, „brak-prosby”: „Tej prośby już nie ma na tablicy.” — `config.js`).
- `ui/forge-sheets.js`: `perkNote(state, "kuznia")` pod „Masz: …”; `row` przyjmuje `full` (przekreślone Dziupaki
  przed kosztem) i `prefix` (kilof: „Teraz: Stary kilof Wujka Romana. ” przed przekreśleniem).
- `ui/friends.js`: `thresholdNote(id, result)` (`p.farma-note.farma-threshold` w rozmowie i po prezencie, zamiast
  dawnego „listy od przyjaciół już wkrótce!”): próg z listem — „Jutro rano list od Poli — nagroda za przyjaźń!”, inaczej
  „Pola ma dla Ciebie nagrodę za przyjaźń — poczeka na Ciebie, wkrótce otwarcie!”; `perksText(state, id)` — „Masz:
  List z podziękowaniem i prezentem · Zniżka 10% — Kozi Sklepik · Prośby przyjaciół na tablicy ogłoszeń”
  (`span.farma-note.farma-friend-perks` w kafelku księgi, nad „Przy N kwiatkach: …”).
- `main.js`: skrzynka na listy otwiera Poranek także przy `friendLetter` („…Listy od Wujka Romana i od przyjaciół
  przychodzą rano.”); haki testów `befriend(id, petals)` (płatki jak z rozmów, `refresh`), `board()`, `shop(id)` (`targ`
  — `openMarket`, inne — `openShop`; → czy arkusz otwarty).

### 9v.6. Zapis (`state.js`)

`defaultState().town` ma `request: null` i `requestDay: 0`; `emptyStats` — `requests: 0`. `loadState`: `town.request`
zostaje, gdy `validRequest` (obiekt, `id`/`who`/`item` — napisy, `count`, `reward`, `hearts`, `petals`, `day`, `until`
— liczby ≥ 0), inaczej null; `requestDay` — `count`. Stare zapisy — bez prośby, `requestDay` 0.

### 9v.7. Style (`style.css`)

`.farma-letter.is-friend` (tło `#fff6fa`, wewnętrzna ramka 2 px `#ff9fb2`), `.farma-letter-title` (flex, odstęp 6 px,
środek), `.farma-letter-sign` (margines 4 px u góry, do prawej, kursywa, 0,85), `.farma-letter-gain` (`#b23a64`),
`.farma-perk` (flex, odstęp 6 px, wypełnienie 6 × 10 px, zaokrąglenie 12 px, tło `#fff0f5`, pełna widoczność,
pogrubiony), `.farma-price-full` (0,6, zwykła grubość), `.farma-request` (margines 10 px pod spodem, wypełnienie
8 / 10 / 2 px, zaokrąglenie 16 px, tło `#fff6fa`, ramka 2 px `#ff9fb2`), `.farma-request-title` (flex, odstęp 6 px,
pogrubiony, margines 4 px pod spodem), `.farma-request .farma-items` (bez marginesu).

### 9v.8. Testy

- `tests/unit/farma-przyjaznie-nagrody.test.mjs` (8 testów): listy 2 / 4 / 6 raz, prezent do plecaka / skrzyni /
  Skrzyni górniczej, 8 i 10 czekają, Poranek z nocy (Flora — Pilea, drugi raz nic); zniżka tylko od listu, tylko w tym
  sklepie, zakup po zniżce, minimum 1; ulepszenia w Stolarni (plony bez zmian), Warsztat 250 → 225, Kuźnia (kucie,
  kilof, herbatka; ruda bez zmian), Henio +5% tylko w porcie i tylko za plony; prośby (po liście 6, ulubione / lubiane,
  nigdy nielubiane, najwyżej jedna, oddanie dowolnej jakości: Dziupaki, serce, +3 płatki, licznik, tydzień przerwy,
  wygasanie i nowa tego ranka); zasięg kopalni (rekord 0 — nic, strefy, kilof), ruda z plecaka i skrzyni, determinizm;
  kolejność w Poranku; teksty (karty, listy każdego progu bez emoji i niespodzianek, `thresholdNote`, `perksText`,
  `requestText`, `requestMorningText`); zapis (`validRequest`, stare zapisy).
- E2E `farma-przyjaznie.spec.js` (+1 test, 5 telefonów): Ranga 3, dzień 40, 30 płatków u Klementyny → Kozi Sklepik
  bez zniżki; sen → „Poczta: 3 listy od Klementyny!”, 3 karty („W kopercie: 3 × Nawóz jakości”, zniżka, prośby),
  linijka prośby, 3 nawozy w plecaku; sklep — notka, „40” przekreślone, „36 Dziupaków”, zakup −36; tablica — karteczka
  Klementyny, za mało — komunikat, po zebraniu — „Dziękuję, Sówko!”, Dziupaki, serce, +3 płatki; zapis
  (`requestDay` 41 w bazie, `got`, `stats.requests` po ponownym otwarciu).

### 9v.9. Odstępstwa od Analizy 9

- Zniżka Oli obejmuje wszystko za Dziupaki w Przytulnym Gniazdku (ozdoby i meble: plecak, pasek, skrzynia), nie tylko
  ozdoby — jedna prosta zasada: „10% mniej Dziupaków u tej osoby”.
- Zniżka działa od listu (rano po progu), nie od samego progu — tak jak „nagroda przychodzi listem”.
- „Raz w tygodniu” to przerwa 7 dni od poprzedniej prośby (gra nie ma dni tygodnia); pierwsza prośba przychodzi tego
  samego ranka co list za 6 kwiatków, a niezrobiona znika po tygodniu.
- „Osiągalne” rudy i kryształy liczone są ze stref kopalni do rekordu głębokości i siły kilofa; łupy z Ciemnego Lasu,
  Górskiej Groty i Lochów — jeszcze nie (prośby o rudę i kryształy, jak w analizie).
- Kilka listów od jednej osoby tego samego ranka (np. po festynie) — jedna linijka „Poczta: 2 listy od …!”, a pod nią
  wszystkie karty.

## 9w. Spadek przyjaźni bez prezentów (etap P4c etapu 3, 2026-12-07)

Decyzja właściciela (Analiza 9, rozdz. 10.2a): przyjaźń z czasem maleje, jeśli Sówka nie daje prezentów — prezenty
mają sens przez całą grę, nie tylko do 10 kwiatków. Zasada: **tydzień spokoju** po prezencie, potem **co rano
1 płatek mniej** (do 0 albo do prezentu). Rozmowy dalej dają płatek — codzienna rozmowa równoważy spadek, ale nie
buduje przyjaźni. Nagrody już zdobyte zostają: listy, listki do Sowiego Drzewka, osiągnięcia i nagrody jednorazowe
liczą się z **najlepszej przyjaźni** (`best`), a nagrody „na co dzień” (zniżka za 4 kwiatki, prośby za 6) **czekają**,
aż przyjaźń znów urośnie do progu.

### 9w.1. Dane (`data/friends.js`)

`DECAY = Object.freeze({ calm: 7, petals: 1, warn: 5 })` (po `BIRTHDAY_MULTIPLIER`): `calm` — dni bez spadku liczone
od `lastGift`, `petals` — ile płatków ubywa rano, `warn` — od ilu dni bez prezentu osoba „tęskni za prezentem”.

### 9w.2. Logika (`sim/friends.js`)

- Wpis osoby (`blank()`): nowe pola `lastGift: 0` (dzień, od którego liczy się tydzień spokoju) i `best: 0`
  (najwięcej płatków kiedykolwiek, 0–50).
- `bestPetalsOf(state, id)` = `min(50, max(best, petals))`; `bestFlowersOf(state, id)` = `flowersFrom(bestPetalsOf)`.
- `befriend` — `bestBefore = min(50, max(best, before))`, po dodaniu `best = max(bestBefore, after)`; gdy `lastGift`
  jest 0 — `lastGift = day` (tydzień spokoju od pierwszych płatków). `thresholds` — progi `need > flowersFrom(bestBefore)
&& need ≤ flowers` (odrobione po spadku kwiatki nie zapowiadają nagrody drugi raz).
- `giveGift` — także `lastGift = state.day` (każdy prezent, nawet nielubiany z 0 płatków, zatrzymuje spadek).
- `daysWithoutGift(state, id)` — `max(0, day − lastGift)`; 0, gdy brak `lastGift` albo płatków.
  `missesGift(state, id)` — osoba z katalogu i `daysWithoutGift ≥ DECAY.warn` (od 5. dnia);
  `fading(state, id)` — `daysWithoutGift > DECAY.calm` (od 8. dnia — rano już ubywa).
- **`friendsDecay(state)`** — dla każdej osoby z katalogu (kolejność `FRIEND_IDS`) z wpisem-obiektem i płatkami > 0:
  `best = min(50, max(best, petals))`; bez `lastGift` (zapis sprzed P4c) — `lastGift = day || 1` i nic nie traci;
  gdy `day − lastGift > DECAY.calm` — `petals = max(0, petals − DECAY.petals)` i osoba trafia do listy →
  `{ type: "friendDecay", who: [id…], petals: 1 }` albo `null`. Osoby spoza katalogu (wędrowcy z P5) — bez spadku.
- `rewardsDue`, `leavesOf`, `nextThreshold` (następny próg **ponad `best`**; `null`, gdy wszystkie były)
  i `friendsSummary` (`friends` — osoby z `best` ≥ 10 kwiatków, `known` — z `best` > 0; `petals` — obecne) liczą
  z najlepszej przyjaźni.
- `perkActive(state, who, threshold)` = `hasReward(…) && flowersOf(state, who) ≥ threshold`; `perkPaused` =
  `hasReward(…) && flowersOf(…) < threshold`.
- `perkOf(state, test)` (dawne `perk`) → `{ who, percent, active }`; `shopTest(shopId)`, `sellTest(place)`;
  `shopDiscount` i `sellBonus` zwracają `{ who, percent }` tylko przy `active` (cena po zniżce tylko wtedy).
  **`perkWaiting(state, shopId, { sells })`** → `{ who, percent, need: 4 }` dla nagrody odebranej, ale wstrzymanej.
- `requestFriends` — `perkActive(state, who, 6)` zamiast `hasReward(…, 6)` (nowe prośby tylko od osób, które mają teraz
  6 kwiatków; prośba już wisząca na tablicy zostaje do końca swojego terminu).
- `normalizeFriends(raw, day = 1)` — `petals` jak dotąd; `lastGift: count(lastGift) || (petals > 0 ? max(1, day) : 0)`,
  `best: min(50, max(count(best), petals))`. `state.js`: `loadState` woła `normalizeFriends(raw.friends, day)` (dzień
  z zapisu) — po aktualizacji nikt nie traci płatków od razu, tydzień spokoju liczy się od dnia wczytania.

### 9w.3. Poranek (`sim/day.js`)

W `morning` po listach Wujka Romana, **przed** `friendLetters` i `refreshRequest` (prośby i zniżki liczą się
z obecnych kwiatków): `const decay = first ? null : friendsDecay(state); if (decay) events.push(decay);` — nie rano
pierwszego dnia farmy.

### 9w.4. Interfejs

- `ui/texts.js`: `decayMorningText(event)` — imiona (`FRIENDS[id].short`, osoby z katalogu) złączone „, ”: jedna
  osoba — „Dawno bez prezentu: Klementyna — 1 płatek przyjaźni mniej. Prezent zatrzyma spadek.”, kilka — „Dawno bez
  prezentu: Klementyna, Bogna — po 1 płatku mniej. Prezent zatrzyma spadek.” (`plural`); pusty bez osób.
- `ui/sheets.js`: `morning` — po liniach listów od przyjaciół `li.farma-decay-line` z `data-decay` (identyfikatory
  oddzielone spacją), ikonka paczuszki `giftIcon({ big: true })` (`farma-line-icon farma-svg`) i tekst.
  `perkNote(state, shopId, { sells })` — bez działającej nagrody, ale z `perkWaiting`: `p.farma-note.farma-perk.is-waiting`
  z `data-waiting=<id>`, paczuszka SVG i tekst „Zniżka od Klementyny (10%) wróci przy 4 kwiatkach przyjaźni.”
  (dopełniacz z `FRIEND_GENITIVE`) albo dla Henia „Henio znów zapłaci 5% więcej za plony, gdy przyjaźń wróci do
  4 kwiatków.”; ceny bez przekreśleń.
- `ui/friends.js`: `ONGOING = ["znizka", "prosby"]` (nagrody „na co dzień”); `perksText` pomija nagrodę „na co dzień”
  z `perkPaused`; **`waitingText(state, id)`** — „Zniżka 10% — Kozi Sklepik wróci przy 4 kwiatkach” (progi 4 i 6,
  złączone „ · ”); **`missText(state, id)`** — przy `missesGift`: „Klementyna tęskni za prezentem.”, a przy `fading`:
  „Klementyna tęskni za prezentem — bez prezentu co rano 1 płatek przyjaźni mniej.”; pusty, gdy nie tęskni.
  - Rozmowa: pod dymkiem (gdy dziś nie było prezentu) `p.farma-note.farma-miss` — paczuszka SVG + `missText`.
  - Księga: po „Dziś: …” `span.farma-note.farma-friend-miss` (ta sama treść), po „Masz: …”
    `span.farma-note.farma-friend-waiting` z `waitingText`; gdy `nextThreshold` jest `null`, a kwiatków < 10 —
    „Wszystkie nagrody już są — prezenty utrzymają przyjaźń.” (przy 10 — jak dotąd „Pełna przyjaźń — 10 kwiatków!”).
    Wstęp księgi kończy się zdaniem „Pamiętaj o prezentach: po tygodniu bez prezentu przyjaźń co rano maleje o płatek.”

### 9w.5. Style (`style.css`)

`.farma-friend-miss, .farma-miss` (flex, odstęp 6 px, środek, kolor `#7a3b5c`, pogrubiony), `.farma-miss` (margines
0 0 8 px, wypełnienie 6 × 10 px, zaokrąglenie 12 px, tło `#f3ecfb`), `.farma-friend-waiting` (`#6b5f7a`, kursywa),
`.farma-perk.is-waiting` (tło `#f3ecfb`, kolor `#6b5f7a`).

### 9w.6. Testy

- `tests/unit/farma-przyjaznie-spadek.test.mjs` (9 testów): stałe `DECAY`; tydzień spokoju, spadek od 8. dnia,
  „tęskni” od 5. dnia, prezent (także nielubiany) zeruje licznik; dno 0; codzienne rozmowy trzymają przyjaźń w miejscu;
  progi i listki z `best` (odrobione kwiatki bez drugiej nagrody); zniżka i lepsza cena czekają i wracają
  (`perkWaiting`); prośby tylko przy obecnych 6 kwiatkach; stare zapisy (`lastGift` z dnia wczytania, `best` ≥
  płatki); zdarzenie w Poranku (nie pierwszego dnia) i teksty. `farma-przyjaznie.test.mjs` — normalizacja z nowymi
  polami.
- E2E `farma-przyjaznie.spec.js` (+1 test, 5 telefonów): dzień 40, 20 płatków u Klementyny → list za 4 kwiatki;
  dzień 48 — „Dawno bez prezentu: Klementyna — 1 płatek przyjaźni mniej…”, 19 płatków; Kozi Sklepik — notka
  `is-waiting`, bez przekreśleń; księga — „tęskni za prezentem — …” i „Zniżka 10% — Kozi Sklepik wróci przy
  4 kwiatkach”; rozmowa — notka i płatek (20), sałata w prezencie (23), zniżka wraca; następny ranek bez spadku;
  zapis `{ petals: 23, lastGift: 48, best: 23 }` w bazie.

### 9w.7. Odstępstwa od Analizy 9

- Tydzień spokoju liczy się od ostatniego prezentu, a przed pierwszym — od pierwszych płatków (inaczej osoby poznane
  tylko z rozmów traciłyby płatki od razu); zapisy sprzed P4c — od dnia pierwszego wczytania nowej wersji.
- „Tęskni za prezentem” — tekst w rozmowie i księdze (bez nowego znaczka nad głową: paczuszka „prezent czeka” już tam
  jest).

## 9x. Odwiedziny przyjaciół na farmie — nagroda za 8 kwiatków (etap P4b-1 etapu 3, 2026-12-07)

Analiza 9, rozdz. 10.4: przy 8 kwiatkach przyjaciel przysyła list i od tej pory **raz w tygodniu** (stały „dzień
tygodnia”) rano przychodzi na farmę, stoi przy ścieżce (rozmowa i prezent jak w mieście) i pomaga. Henio nie wychodzi
z wody — przysyła mewę: tego dnia płaci w porcie więcej. Odwiedziny to nagroda „na co dzień” (P4c): działają przy
obecnych 8 kwiatkach, po spadku czekają. Nagrody za 10 kwiatków — etap P4b-2.

### 9x.1. Dane

- `data/friends.js`: `VISIT_WEEKDAY` — „dzień tygodnia” każdej osoby (`dzień % 7`): Ola i Sprężynka 0, Klementyna
  i Tarcza 1, Henio (mewa), Bogna i Magnes 2, Pola i Turbo 4, Bartek i Podwajaczka 5, Flora 6; **dzień 3 wolny** —
  festyn (10. dzień pory roku, pory po 28 dni) wypada zawsze w ten dzień, a w festyn nikt nie przychodzi, więc nikt
  nie traci odwiedzin. Najwyżej dwóch gości na farmie jednego dnia. `VISIT = { seeds: 5, tea: 2, grass: 4, fence: 2,
gull: 10 }`. Nagrody za 8 w katalogu (od P1): `{ kind: "odwiedziny", help }` — `help`: Klementyna `nasiona`, Henio
  `mewa`, Pola `golebie`, Bartek `plot`, Flora `ogrod`, Ola `doniczki`, Bogna `herbatka`, kózki `trawa`.
- `data/maps.js` (`FARM`): `visitSpots: [[7, 14], [11, 14], [15, 14]]` — górny rząd ścieżki pod polem, kolejno dla
  gości (dolny rząd ścieżki zostaje wolny dla Sówki).
- `data/dialogues.js`: `FRIEND_LETTERS` = `BASE_LETTERS` (listy 2 / 4 / 6) + `8: EIGHT_LETTERS[id]` — list
  o odwiedzinach `{ text, gain }`; `gain` z `visitGain(imię, co)`: „Od dziś: Pola co tydzień odwiedza Twoją farmę
  i przegania gołębie z pola.”, Klementyna — „przynosi 5 nasion na tę porę roku”, Bartek — „naprawia płot (dziki
  odchodzą albo przyjdą później)”, Flora — „podlewa ogród kwiatowy”, Ola — „podlewa doniczki w domu”, Bogna —
  „przynosi 2 herbatki z rumianku (do Skrzyni górniczej)”, kózki (`GOAT_VISIT`) — „wyskubuje trawę na polu — 4 nowe
  grządki”; Henio — „Od dziś: raz w tygodniu mewa od Henia — tego dnia płaci Ci w porcie 10% więcej za plony.”

### 9x.2. Logika (`sim/friends.js`)

- `LETTER_KINDS` + `"odwiedziny"` — list za 8 kwiatków przychodzi rano jak listy P4a (`friendLetters`).
- `visitDay(id, day)` — `VISIT_WEEKDAY[id]` jest i `((day % 7) + 7) % 7` równe mu, a dzień nie jest festynem
  (`calendarOf(day).seasonDay !== FESTIVAL_DAY`).
- **`visitsOn(state, day = state.day)`** — osoby (kolejność katalogu) z nagrodą `odwiedziny`, `visitDay` i
  `perkActive(state, id, 8)` (list odebrany i teraz ≥ 8 kwiatków). `visitorIds(state)` — bez Henia (`help: "mewa"`).
  `farmVisitors(state)` → `[{ id, x, y, goat }]` — kolejne `FARM.visitSpots` (`goat` — kózka z atlasu).
  `visitorAt(state, x, y)`; `daysToVisit(id, day)` — za ile dni (0 — dziś; szuka 14 dni naprzód; null bez dnia).
- Ulica: `streetPeople` pomija gości farmy; `streetGoats` losuje kózki dnia spośród tych, które nie są na farmie
  (pamięć `goatsMemo` po `"<seed>:<day>:<goście>"`); `friendHere` — także gość na farmie. Znaczki: `marksOf(state,
people)` (wspólne), `streetMarks` i **`farmMarks(state)`** (goście farmy).
- `sellBonus(state, place)` — dla `targ` w dzień mewy (`visitsOn` ma Henia) `{ who: "henio", percent: max(premia,
VISIT.gull), gull: true }` (także bez nagrody za 4 kwiatki), inaczej jak w P4a / P4c.
- **`farmVisits(state)`** → `visitsOn(state).map(visitHelp)` — zdarzenia `{ type: "visit", who, help, … }`:
  - `nasiona` — `visitSeeds`: `createRng("farma:<seed>:<dzień>:odwiedziny:nasiona").pick` z roślin pola tej pory roku
    w `town.unlocked` (bez `from` i `unlock.premium`); `deliver(state, seedKey, 5)` → `items`, `where` (plecak /
    skrzynia); brak roślin — bez `items`.
  - `herbatka` — `letterItems(state, { items: { "mikstura:herbatka": 2 }, chest: "gornicza" })` → `items`, `where`.
  - `golebie` — `count` = liczba gołębi, `pests.pigeons = []` (bez piórek i liczników przepędzeń).
  - `plot` — `boars`: były dziki → `pests.boars = null`; nie było → `pests.boarIn += VISIT.fence` (gdy liczba).
  - `ogrod` / `doniczki` — `waterArea(state, "ogrod" | "dom")`: kafelki z rośliną (`grzadka`, `stol`, `slot`, bez
    `obj`) suchsze niż `wetNights` (jak konewka; bez licznika `stats.watered`) → `count`.
  - `trawa` — `nibbleGrass`: do `VISIT.grass` kafelków `trawa` bez `obj` na polu (od dolnego rzędu, od lewej) →
    `grzadka`, `count`.
  - `mewa` — `percent: 10` (nic nie zmienia; premia w `sellBonus`).

### 9x.3. Poranek (`sim/day.js`)

Po `friendLetters`, przed `refreshRequest`: `if (!first) events.push(...farmVisits(state));` — po szkodnikach dnia
(Pola przegania już przybyłe gołębie, Bartek — dziki). List za 8 może przyjść tego samego ranka — gość, gdy to jego
dzień, przychodzi od razu.

### 9x.4. Świat (`world/tilemap.js`, `render/town.js`, `render/world.js`, `main.js`)

- `spotAt` na farmie (`scene.kind === "farma"`): gość → `{ kind: "npc", id, person }` (kafelek zajęty,
  `walkable` — nie; stuknięcie → `friendSheets.talkTo(id)` jak na ulicy).
- `render/town.js`: **`drawResident(context, id, x, y)`** (eksport; stopy na (x + 0,5, y + 0,88)) — Bogna (koza
  z czerwoną chustką i fartuchem kowala), kozy (`npcGoat`), sowy (`npcOwl`); `streetResidents` pomija gości farmy.
- `render/world.js`: tło z pamięci farmy rysuje gości-mieszkańców (`drawResident`) po ozdobach; klucz tła — na farmie
  `visitorIds` (nowy dzień z gośćmi = nowe tło), na ulicy — dopisane `visitorIds` (miejsce przy sklepie puste).
  `drawTownPeople` działa też na farmie: kózki-goście z atlasu (`kozka-<id>`) i znaczki `farmMarks` (prezent /
  balonik, podskakują).
- `main.js`: `petalsOver(id)` na farmie — płatki nad gościem; hak testów `farmVisitors()`.

### 9x.5. Interfejs

- `ui/texts.js`: **`visitMorningText(event)`** — „Odwiedziny: <imię> <co>. Czeka przy ścieżce — porozmawiaj!”:
  `nasiona` — „przyniosła 5 × Nasiona: Marchew” (+ miejsce jak w listach), bez nasion — „zajrzała na pole”;
  `golebie` — „przegoniła gołębie z pola (3)” / „pilnuje pola — gołębie dziś nie przylecą”; `plot` — „naprawił płot —
  dziki poszły do lasu” / „…— dziki przyjdą później”; `ogrod` — „podlała ogród kwiatowy (5 grządek)” / „zajrzała do
  ogrodu — wszystko podlane”; `doniczki` — „podlała doniczki w domu (2)” / „zajrzała do domu — doniczki podlane”;
  `herbatka` — „przyniosła 2 × Herbatka z rumianku — czeka w Skrzyni górniczej”; `trawa` — „wyskubała trawę — 4 nowe
  grządki na polu” / „skubie trawę przy ścieżce — na polu już same grządki”; `mewa` — „Mewa od Henia: dziś w porcie
  10% więcej za plony!”. Osoba spoza katalogu — pusty.
- `ui/sheets.js`: Poranek — po linijce spadku `li.farma-visit-line[data-visit=<id>]` (kwiatek przyjaźni SVG
  `flowerIcon(5, { big: true })`); `perkNote` w dzień mewy — „Mewa od Henia: dziś płaci Ci 10% więcej za plony —
  odwiedziny przyjaciela.” (`data-bonus="henio"`, `data-gull`).
- `ui/friends.js`: `ONGOING` + `odwiedziny`; `perksText` — progi 2 / 4 / 6 / 8, `waitingText` — 4 / 6 / 8;
  **`visitText(state, id)`** — „Odwiedza Twoją farmę co tydzień — dziś jest u Ciebie na farmie!” / „— następne za
  3 dni.”, Henio — „Mewa od Henia co tydzień — dziś przyleciała!” / „— następne za …”; pusty bez działającej nagrody.
  Księga: `span.farma-note.farma-friend-visit` po „Dziś: …”; gość bez rozmowy — „Dziś u Ciebie na farmie —
  porozmawiaj!”. Rozmowa z gościem: `p.farma-note.farma-talk-visit` „Pola odwiedza dziś Twoją farmę.” i **bez
  przycisku „Sklep”** (sklep w Sowiogrodzie działa dalej — fasada). `thresholdNote` — próg 8 też „Jutro rano list
  od …”; 10 — „poczeka na Ciebie, wkrótce otwarcie!” (od P4b-2a — list dla gotowych nagród, rozdz. 9y).

### 9x.6. Testy

- `tests/unit/farma-odwiedziny.test.mjs` (7 testów): dane (dzień tygodnia każdego, najwyżej 2 gości dziennie,
  miejsca na ścieżce, `VISIT`); kiedy (po liście za 8, dzień tygodnia, co 7 dni, `daysToVisit`, żaden gość w festyny
  pięciu kolejnych pór roku, po spadku — czekają i `waitingText`, list raz); gość (kafelki, `spotAt` → `npc`, nie
  `walkable`, nie na ulicy, kózki dnia bez gościa, `friendHere`, znaczki, rozmowa i prezent, następnego dnia — znów na
  ulicy); pomoc każdego rodzaju; mewa (10%, tylko w porcie, dzień później 5%); Poranek (po liście za 8 tego samego
  ranka, nie pierwszego dnia) i teksty (bez emoji i niespodzianek); księga (`visitText`, `perksText`).
  `farma-przyjaznie-nagrody.test.mjs` — list za 8 przychodzi, czeka tylko 10; `thresholdNote` dla 8 i 10.
- E2E `farma-przyjaznie.spec.js` (+1 test, 5 telefonów): dzień 45, 40 płatków u Poli → sen: list `pola:8` z „Od dziś:
  Pola co tydzień odwiedza Twoją farmę i przegania gołębie z pola.” i linijka odwiedzin; na farmie stuknięcie Poli —
  rozmowa z notką, bez „Sklep”, prezent; księga („Dziś: rozmowa i prezent”, „dziś jest u Ciebie na farmie!”, „Masz:
  … Odwiedziny…”); na ulicy Poli nie ma.

### 9x.7. Odstępstwa od Analizy 9

- „Dzień tygodnia” = dzień gry % 7 (gra nie ma nazw dni); dzień 3 (zawsze festyn) bez gości.
- Gość jest na farmie przez cały dzień (nie tylko rano), a na ulicy w tym czasie go nie ma; jego sklep działa (fasada).
- Bartek bez dzików na farmie — dziki przyjdą 2 dni później (płot naprawiony zawczasu).
- Ola „podlewa doniczki w domu” — rośliny domowe w doniczkach (`dom`), jak konewka.

## 9y. Wyjątkowe nagrody za 10 kwiatków, część 1 — kózka-pomocnica, wózek Bartka, Kowadełko (etap P4b-2a etapu 3, 2026-12-07)

Analiza 9, rozdz. 10.4 („Wyjątkowe nagrody”): przy 10 kwiatkach przyjaciel przysyła rano list z wyjątkową nagrodą.
W tej części gotowe są trzy: **Klementyna — kózka-pomocnica**, **Bartek — Wózek dostawczy**, **Bogna — amulet
„Kowadełko”**. Pozostałe (rejs i Kokosowa palemka Henia, złota konewka Poli, Kryształowy kwiat Flory, Hamak-chmurka
Oli, dzwoneczki kózek) czekają „z zaległością” w `rewardsDue` — przyjdą listem, gdy zostaną dopisane (P4b-2b, P4b-2c),
także graczom, którzy próg już mają. Pomoc (kózka, wózek) to nagroda „na co dzień” (P4c): działa przy obecnych
10 kwiatkach, po spadku czeka (kózka i wózek stoją dalej na farmie); rzecz (Kowadełko) zostaje na zawsze.

### 9y.1. Dane

- `data/friends.js`: **`UNIQUE_READY = ["kozka-pomocnica", "wozek", "kowadelko"]`** — wyjątkowe nagrody już w grze;
  **`HELPER_GOAT = { beds: 6 }`**; **`UNIQUE_ITEMS = { kowadelko: { "amulet:kowadelko": 1 } }`** — rzeczy z nagród (do
  Skrzyni górniczej). Nagrody za 10 w katalogu (od P1): `{ kind: "wyjatkowa", unique }`. `UNIQUE_REWARDS` —
  „Dzwoneczek Magnes” (Magnes to kózka — imię nieodmienne jak w `FRIEND_GENITIVE`; wcześniej było „Magnesu”).
- `data/mine.js` (`GEAR`): **`amulet:kowadelko`** `{ slot: "amulet", name: "Kowadełko", classes: ALL, damage: 1,
friend: "bogna" }` — bez `price` (nie ma go w Kuźni: `FORGE_GEAR` bierze tylko `price > 0`) i bez `boss` (nie wypada
  ze skrzyni bossa).
- `data/maps.js` (`FARM.objects`): **`{ id: "kozka-pomocnica", kind: "helperGoat", name: "Kózka-pomocnica", x: 10,
y: 21, reward: "kozka-pomocnica" }`** (na lewo od skrzynki sprzedaży (11, 21)) i **`{ id: "wozek", kind: "wagon",
name: "Wózek dostawczy Bartka", x: 12, y: 21, reward: "wozek" }`** (na prawo). Nowe pole **`reward`** — obiekt widać
  dopiero po liście z nagrodą. **`objectShown(item, levels = {}, owned = [])`** — `requires` (poziom ulepszenia
  w `levels`) i `reward` (w `owned`); `objectAt(scene, x, y, levels = {}, owned = [])` używa `objectShown`.
- `data/dialogues.js`: `TEN_LETTERS` (Klementyna, Bartek, Bogna) — `FRIEND_LETTERS[id][10] = { text, gain }`:
  - Klementyna: „Sówko! Przysyłam Ci kózkę-pomocnicę. Zamieszka przy skrzynce sprzedaży i co rano pozbiera dojrzałe
    plony z pola. Sprzedawać nie będzie — to Ty decydujesz. Mee!” — „Od dziś: kózka-pomocnica co rano zbiera dojrzałe
    plony z najwyżej 6 grządek pola i odkłada je do skrzyni w domu.”
  - Bartek: „Hu-hu, Sówko! Zbudowałem Ci wózek — z sową wyrzeźbioną z przodu. Stoi przy skrzynce sprzedaży. Zamówienia
    z tablicy oddasz prosto z farmy, a ja je rozwiozę!” — „Od dziś: Wózek dostawczy Bartka przy skrzynce sprzedaży —
    zamówienia i prośby z tablicy ogłoszeń oddajesz prosto z farmy.”
  - Bogna: „Sówko! Wykułam Ci amulet — małe kowadełko na szczęście. Z nim każde uderzenie jest mocniejsze. BRZDĘK!” —
    „Amulet „Kowadełko”: +1 do obrażeń na wyprawach, dla każdej klasy — załóż go w Skrzyni górniczej.”

### 9y.2. Logika

- `sim/friends.js`:
  - **`byLetter(reward)`** — `LETTER_KINDS` albo `kind === "wyjatkowa"` z `unique` w `UNIQUE_READY`. `friendLetters`
    wysyła list za każdą taką nagrodę (raz — `got`); dla wyjątkowej dopisuje `unique`, a gdy jest w `UNIQUE_ITEMS` —
    dodaje rzeczy do `mineOf(state).stash` (bez limitu herbatek) i ustawia `items`, `where: "gornicza"`.
  - **`uniqueOwner(unique)`** (np. `"wozek"` → `"bartek"`), **`hasUnique(state, unique)`** — list za 10 odebrany
    (`hasReward(who, 10)`), **`uniqueActive(state, unique)`** — `perkActive(state, who, 10)` (odebrany i teraz
    10 kwiatków), **`ownedUniques(state)`** — `UNIQUE_READY` z `hasUnique` (do `objectShown`), **`wagonActive(state)`**
    = `uniqueActive(state, "wozek")`.
  - **`helperGoat(state)`** — gdy `uniqueActive("kozka-pomocnica")`: kafelki pola z `isReady` (wszystkie gotowe, także
    poza porą roku — jak Sówka sierpem), posortowane od dolnego rzędu (`y` malejąco), potem od lewej, pierwsze
    `HELPER_GOAT.beds`; każdy — `harvest(state, "pole", index, { into: "skrzynia" })`. → `{ type: "helperGoat", beds,
items }` (`items` — klucz plonu z jakością → sztuki) albo null (nic nie dojrzało / kózka czeka / brak nagrody).
- `sim/actions.js`: `harvest(state, areaId, index, { sickleLevel, into = "plecak" })` — `into: "skrzynia"`: plon do
  `state.chest` bez sprawdzania miejsca (skrzynia przyjmuje ponad rozmiar); reszta bez zmian (jakość, sierp ×2,
  `stats.harvested`, gatunki, wielokrotne zbiory, kompost).
- `sim/day.js` (`morning`): po `farmVisits`, przed `refreshRequest`: `const helper = first ? null :
helperGoat(state); if (helper) events.push(helper);` — list za 10 może przyjść tego samego ranka i kózka pracuje
  od razu.
- `sim/mine.js` (`heroStats`): `damage: power * klass.damage * (Siła ? 1,2 : 1) + (amulet.damage || 0)` — Kowadełko
  dodaje 1 po wszystkich mnożnikach (każda klasa).

### 9y.3. Świat i rysunki

- `world/tilemap.js` (`spotAt`): `objectAt(scene, x, y, state.levels, ownedUniques(state))` — wózek i kózka zajmują
  kafelek dopiero po liście (wcześniej trawa, można tam stanąć). `render/world.js`: obiekty tła —
  `objectShown(object, state.levels, owned)`; klucz pamięci tła ma listę obiektów, więc po liście tło rysuje się od nowa.
- `render/ground.js` (`drawObject`, kafelek (x, y), `cx = x + 0,5`; kolory `COLORS.wood #d9a86c`, `woodDark
#b07a47`, `trunk #8a5a3b`):
  - **`wagon`** — cień (cx, y + 0,93, 0,46 × 0,07); dyszel — linia `trunk` grubości 0,06 z (x + 0,88, y + 0,56) do
    (x + 0,99, y + 0,36); na pace kapusta `ell(x + 0,32, y + 0,3, 0,13 × 0,1, #7cc96a)` i dynia `ell(x + 0,6, y + 0,3,
0,14 × 0,11, #f08a24)` z ogonkiem `#5c8f3a`; skrzynia `roundRect(x + 0,06, y + 0,36, 0,84 × 0,36, r 0,05, wood)`
    z deskami (`woodDark`, y + 0,48 i 0,6); **sowia buzia** wyrzeźbiona z przodu: krążek `woodDark` (cx − 0,02,
    y + 0,54, 0,13 × 0,12), oczka `#f6dca8` (± 0,055, r 0,04), dziobek `#f59e3b`; dwa koła `trunk` (x + 0,24 i 0,72,
    y + 0,78, r 0,13) z piastą `woodDark`; błysk `shine`.
  - **`helperGoat`** — mała biała kózka (skala `s = 0,42`, stoi w (x + 0,38, y + 0,92)): cień, nóżki `#eadcc6`,
    tułów `#fffaf2`, głowa `goatHead(…, s × 0,48, hair: "tuft")` (z `render/art/plants.js` — jak kozy z Sowiogrodu),
    **zielona chustka** `#4fbf72` (trójkąt pod brodą i węzełek z boku), **bez fartucha** (inna niż Klementyna
    i kózka-górniczka); obok wiklinowy koszyk `wood` (x + 0,64, y + 0,64, 0,3 × 0,24) z kapustą `#7cc96a`, pomidorem
    `#e8465a` i marchewką `#f08a24`.
- `render/art/outfits.js` (`amuletArt`, płótno 128 × 128, sznurek jak inne amulety): **`amulet:kowadelko`** — stalowe
  kowadełko z rogiem (wielokąt (34, 62) → (92, 62) → (92, 72) → (78, 74) → (74, 86) → (86, 96) → (42, 96) → (54, 86)
  → (50, 74) → (42, 72), `#a7b1c4`, kontur `W`), biały błysk na blacie (44 → 84, y 66, `rgba(255,255,255,0.85)`, 3)
  i złota gwiazdka `starShape(64, 82, r 6, #f4c542)`.
- Atlas grafik (`Uzyte_Grafiki`): `farma:obiekt:wozek` **11092**, `farma:obiekt:kozka-pomocnica` **11093** (dział
  „elementy farmy”, grupa „Obiekty na farmie”), `farma:wyprawa:rzecz:amulet:kowadelko` **14059** (dział „stroje
  i rzeczy wypraw”, amulety; „Kiedy” — „Nagroda od Kozy Bogny za 10 kwiatków przyjaźni (list rano) — +1 do obrażeń.”).

### 9y.4. Interfejs

- `main.js` (`useObject`): **`wagon`** — gdy `wagonActive`: dźwięk `dzwonek` (0,4, ton 0,9) i
  `sheets.board({ wagon: true })`; inaczej komunikat „Wózek Bartka czeka — Bartek znów będzie rozwozić zamówienia, gdy
  wasza przyjaźń urośnie do 10 kwiatków.”. **`helperGoat`** — dźwięk `koza-meee` (0,4, ton 1,3) i komunikat: po spadku
  „Kózka-pomocnica tęskni za Klementyną — wróci do pracy, gdy przyjaźń z Klementyną urośnie do 10 kwiatków.”; gdy dziś
  rano coś zebrała (zdarzenie `helperGoat` w `state.report` z dzisiejszego dnia) — „Mee! Dziś rano zebrałam plony
  z 2 grządek — leżą w skrzyni w domu.” (1 — „grządki”); inaczej „Mee! Jutro rano zbiorę dojrzałe plony z pola
  i zaniosę je do skrzyni w domu.”.
- `ui/sheets.js`: **`board({ wagon = false } = {})`** — z `wagon`: `div.farma-board[data-wagon="1"]`, na górze
  `p.farma-note.farma-wagon-note` „Bartek: „Hu-hu! Daj, co trzeba — zawiozę prosto do Sowiogrodu.””, przyciski
  prośby i zamówień **„Bartek zawiezie!”** (zamiast „Oddaj”; te same `data-request-give` / `data-order`, te same
  `deliverRequest` / `deliverOrder` i komunikaty), po oddaniu `ctx.refresh()` i to samo okno; tytuł „Wózek dostawczy
  Bartka”, przycisk „Wróć na farmę” (zamyka). Bez `wagon` — jak dotąd (tytuł tablicy, „Wróć na ulicę”). Poranek: po
  linijkach odwiedzin **`li.farma-helper-line`** z ikonką `checkIcon({ big: true })` i tekstem
  `helperGoatMorningText`.
- `ui/texts.js`: **`helperGoatMorningText(event)`** — „Kózka-pomocnica zebrała plony z 3 grządek: 2 × Pomidor,
  1 × Sałata ★★ — leżą w skrzyni w domu.” (`plural`: grządki / grządek / grządek); pusty bez `beds` albo `items`.
  `thingName` zna też nazwy rzeczy kopalni (`GEAR`) — „W kopercie: 1 × Kowadełko — czeka w Skrzyni górniczej”.
- `ui/friends.js`: `thresholdNote` — `byLetter`: 10. kwiatek u Klementyny, Bartka i Bogny — „Jutro rano list od …”,
  u pozostałych — „… poczeka na Ciebie, wkrótce otwarcie!”. `ONGOING_UNIQUE = ["kozka-pomocnica", "wozek"]` — pomoc
  za 10 jak nagrody „na co dzień”; `perksText` — progi 2 / 4 / 6 / 8 / 10 („Masz: … · Wózek dostawczy Bartka”),
  `waitingText` — 4 / 6 / 8 / 10 („Wózek dostawczy Bartka wróci przy 10 kwiatkach”). Kowadełko po spadku zostaje
  w „Masz”.
- `ui/forge-sheets.js` (`gearEffect`): `damage` → „+1 do obrażeń”.

### 9y.5. Testy

- `tests/unit/farma-nagrody-10.test.mjs` (7 testów): dane (gotowe nagrody — właściciel, list za 10 bez emoji
  i niespodzianek, `byLetter`; reszta bez listu; „Dzwoneczek Magnes”; Kowadełko — amulet, `damage: 1`, każda klasa,
  bez ceny i bossa, nie w Kuźni; obiekty przy skrzynce sprzedaży na własnych kafelkach); listy (trzy listy za 10, raz,
  Kowadełko w Skrzyni górniczej, Henio czeka w `rewardsDue`, karty listów, `ownedUniques`); Kowadełko +1 do obrażeń
  dla każdej klasy (bez nagrody — bez zmian); kózka-pomocnica (6 z 8 dojrzałych grządek od dołu, do skrzyni, plecak bez
  zmian, pomidor zostaje — wielokrotny, tekst Poranka; nic dojrzałego — null); Poranek (zdarzenie, nie pierwszego
  dnia, bez nagrody — nic, po spadku czeka i `waitingText`); obiekty (bez nagrody — wolne kafelki, po liście `spotAt`
  → obiekt, `walkable` — nie; wózek — zamówienie; po spadku czeka, „Masz” bez wózka, Kowadełko zostaje);
  `thresholdNote` dla 10. `farma-swiat.test.mjs` — obiekty z `reward` bez nagrody nie blokują kafelka.
- E2E `farma-przyjaznie.spec.js` (+1 test, 5 telefonów): dzień 41, 50 płatków u Klementyny, Bartka i Bogny, dwa
  dojrzałe pomidory na dole pola → sen: listy `bartek:10`, `bogna:10` („W kopercie: 1 × Kowadełko — czeka w Skrzyni
  górniczej”), `klementyna:10`, linijka kózki „…zebrała plony z 2 grządek”; pomidory w skrzyni, Kowadełko w Skrzyni
  górniczej; stuknięcie kózki — komunikat; stuknięcie wózka — okno „Wózek dostawczy Bartka”, „Bartek zawiezie!” oddaje
  zamówienie (Dziupaki); księga („Masz: … Wózek…”, „Kowadełko”); zapis w bazie (`bartek:10` w `got`, Kowadełko
  w `adventure.mine.stash`).

### 9y.6. Odstępstwa od Analizy 9

- Kózka-pomocnica zbiera dojrzałe plony z dowolnych grządek pola (także „śpiących” poza porą roku, jeśli już
  dojrzały), od dolnego rzędu — jak Sówka idąca od ścieżki.
- Wózek oddaje także **prośbę przyjaciela** (jest na tej samej tablicy).
- Wyjątkowe nagrody wchodzą do gry w trzech częściach (P4b-2a: pomoc i amulet; P4b-2b: ozdoby; P4b-2c: rośliny) —
  osiągnięty próg nie przepada.

## 9z. Wyjątkowe nagrody za 10 kwiatków, część 2 — złota konewka, Hamak-chmurka, dzwoneczki kózek (etap P4b-2b etapu 3, 2026-12-07)

Analiza 9, rozdz. 10.4: **Pola — Złota konewka-ozdoba** (ozdoba farmy przy studni, z kwiatkiem w środku, tyle
Przytulności co podobne ozdoby farmy — 0), **Ola — Hamak-chmurka** (nowe miejsce do spania w chatce), **kózki —
Dzwoneczek kózki** (każda kózka swój dzwoneczek w swoim kolorze; wiszą na ganku chatki, girlanda rośnie z każdym
dzwoneczkiem). Ozdoby to rzeczy — przychodzą listem rano i **zostają na zawsze** (także po spadku przyjaźni, P4c;
nie są w `ONGOING_UNIQUE`). Gracze, którzy próg 10 mieli już wcześniej, dostają list następnego ranka (zaległość
w `rewardsDue`). Zostają: rejs i Kokosowa palemka Henia, Kryształowy kwiat Flory (P4b-2c).

### 9z.1. Dane

- `data/friends.js`:
  - **`UNIQUE_READY`** — dopisane `"zlota-konewka"`, `"hamak-chmurka"` i pięć dzwoneczków (`"dzwoneczek-sprezynka"`,
    `"dzwoneczek-tarcza"`, `"dzwoneczek-magnes"`, `"dzwoneczek-turbo"`, `"dzwoneczek-podwajaczka"`) — 10 nagród.
  - **`UNIQUE_DECOR = { "zlota-konewka": "konewka:zlota", "hamak-chmurka": "spanie:hamak-chmurka" }`** — nagroda →
    klucz ozdoby `DECOR`.
  - **`GOAT_BELLS`** — kolor dzwoneczka = kolor dodatku kózki z Sowiego Butiku: Sprężynka `#f4c542` (żółty), Tarcza
    `#4d9de0` (niebieski), Magnes `#9b6ddb` (fioletowy), Turbo `#ff9d4d` (pomarańczowy), Podwajaczka `#3fae6a`
    (zielony).
  - `UNIQUE_REWARDS["zlota-konewka"]` = „Złota konewka z kwiatkiem” (ta sama nazwa co w Gniazdku).
- `data/items.js` (`DECOR`, źródło **`"przyjazn"`** — `price: null`, `friend` — kto daje, `hint` — podpowiedź
  w Gniazdku):
  - **`"spanie:hamak-chmurka"`** `{ slot: "spanie", name: "Hamak-chmurka", price: null, cozy: 5, source: "przyjazn",
friend: "ola", hint: "10 kwiatków przyjaźni z Uszatką Olą" }` — Przytulność między Hamakiem (4) a Poduszką-chmurką
    (6).
  - **`"konewka:zlota"`** `{ slot: "konewka", name: "Złota konewka z kwiatkiem", price: null, cozy: 0, place: "farma",
source: "przyjazn", friend: "pola", hint: "10 kwiatków przyjaźni z Pójdźką Polą" }`.
  - `DECOR_SLOTS` — nowy slot **`"konewka"`** (po `"choragiewki"`); `DECOR_SOURCES.przyjazn = { label: "Nagroda za
przyjaźń" }`; `rewardHint(key)` — dla `przyjazn` zwraca `hint`.
- `data/dialogues.js` (`TEN_LETTERS`, `FRIEND_LETTERS[id][10] = { text, gain }`):
  - Pola: „Stuk-puk, Sówko! Wypolerowałam dla Ciebie złotą konewkę i posadziłam w niej kwiatek. Postawiłam ją przy
    studni — niech wszyscy widzą, czyja to farma!” — „Złota konewka z kwiatkiem stoi przy studni na farmie (ozdobę
    zmienisz w Przytulnym Gniazdku).”
  - Ola: „Kuzynko! Uplotłam Ci hamak z puszystej chmurki — śpi się w nim jak w niebie. Zawiesiłam go w Twojej
    chatce!” — „Hamak-chmurka w chatce — wybierz go przy łóżku jako miejsce do spania (+5 Przytulności).”
  - Kózki — `GOAT_BELL(text, dopełniacz, kolor)` → `gain` „Dzwoneczek {dopełniacz} ({kolor}) wisi w girlandzie pod
    okapem Twojego domu na farmie.”; teksty: Sprężynka „Hop-hop! Mam dla Ciebie mój żółty dzwoneczek — dzyń przy
    każdym podskoku!”, Tarcza „Sówko! Oto mój niebieski dzwoneczek. Będzie pilnował Twojego domu jak ja!”, Magnes
    „Sówko! Mój fioletowy dzwoneczek sam do Ciebie przyciągnął. Powieś go!”, Turbo „Turbo-prezent: pomarańczowy
    dzwoneczek! Dzwoni szybciej niż inne!”, Podwajaczka „Sówko! Zielony dzwoneczek — jeden od nas obu, bo we dwie
    dzwoni się głośniej!”.

### 9z.2. Logika

- `sim/friends.js`:
  - `friendLetters` — dla wyjątkowej nagrody z `UNIQUE_DECOR`: `giveUniqueDecor(state, key)` i `event.decor = key`.
  - **`giveUniqueDecor(state, key)`** (wewnętrzna) — dopisuje `key` do `state.decor.owned`; gdy ozdoba ma
    `place: "farma"` i jej slot jest pusty — od razu ją ustawia (złota konewka stoi przy studni). Miejsca do spania
    nie zmienia (Hamak-chmurkę wybiera się przy łóżku albo w Gniazdku).
  - **`restoreUniqueDecor(state)`** — ozdoby z odebranych nagród (`hasUnique`), których nie ma w `owned`, wracają do
    `owned` (bez ustawiania slotu). Woła ją `loadState` (`state.js`) na końcu, po `syncAreas`.
  - **`goatBells(state)`** → `[{ id, who, color }]` — dzwoneczki kózek z odebranych nagród (`hasUnique`), w kolejności
    `GOAT_IDS` (Sprężynka, Tarcza, Magnes, Turbo, Podwajaczka); po spadku przyjaźni zostają.
- Gniazdko (`shopOffers(state, "gniazdko")`) bez zmian w kodzie: ozdoby `przyjazn` widać zawsze (jak z wypraw), bez
  ceny i bez „Kup” — podpis „Nagroda za przyjaźń: 10 kwiatków przyjaźni z …”, po liście „Masz · nagroda za przyjaźń”
  i „Ustaw” / „Zdejmij” (konewka; miejsca do spania nie da się zdjąć). `setDecor` przed listem — „brak-przedmiotu”.
- `ui/friends.js` — bez zmian: `byLetter` obejmuje nowe nagrody, więc `thresholdNote` przy 10. kwiatku u Poli, Oli
  i kózek mówi „Jutro rano list od …”; „… poczeka na Ciebie, wkrótce otwarcie!” — już tylko Henio i Flora.
  `perksText` — „Masz: … · Złota konewka z kwiatkiem” / „Hamak-chmurka” / „Dzwoneczek Sprężynki” (także po spadku).

### 9z.3. Rysunki

Wszystko w `render/art/decor.js` (styl naklejek: kontur `INK`, `LINE = 0,034`, pastelowe kolory, biały błysk
`shine`), jednostki kafelka:

- **`goldenCan(context, x, y)`** — (x, y) środek dna. Cień `shadow(x, y, 0,28 × 0,06)`; pałąk — łuk (x − 0,04,
  y − 0,3, r 0,14, od 1,05π do 1,95π): kontur `INK` szer. 0,05 + 2·LINE, potem `shade(#f4c542, −0,12)` szer. 0,05;
  kwiatek: łodyżka `#4f9a4a` 0,035 z (x − 0,08, y − 0,26) do (x − 0,1, y − 0,5), listek `leaf(x − 0,03, y − 0,4, 0,12,
0,05, −0,5, #7cc96a)`, 5 płatków `#ff9fb2` (r 0,045, co 72°, 0,055 od środka (x − 0,1, y − 0,53)), środek `#ffd43b`
  r 0,035; dziobek — wielokąt (x + 0,1, y − 0,14) → (x + 0,3, y − 0,38) → (x + 0,35, y − 0,34) → (x + 0,14, y − 0,04)
  `#f4c542`, sitko `ell(x + 0,33, y − 0,38, 0,045 × 0,06, shade(+0,15), kąt −0,65)`; brzuszek `roundRect(x − 0,22,
y − 0,3, 0,36 × 0,3, r 0,07, #f4c542)` z ciemniejszym paskiem `shade(−0,15)` (y − 0,2, wys. 0,05); błysk
  `shine(x − 0,15, y − 0,12, 0,025 × 0,07, 0, 0,75)`; iskierka `star(x + 0,2, y − 0,5, 0,05, 4 ramiona, 0,4,
#fff3a8)`.
- **`goatBell(context, x, y, color, r = 0,13)`** — (x, y) punkt zawieszenia: nitka `INK` 0,02 do y + 0,5r, uszko
  (kółko r 0,28r, sam kontur), czasza (od `top = y + 0,75r`: zaokrąglona góra, rozszerzone boki do ±1,05r na
  wysokości top + 1,4r) w kolorze `color`, złote serce dzwonka `ell(x, top + 1,5r, 0,28r × 0,24r, #f4c542)`, błysk.
- **`bellGarland(context, cx, y, colors, gap = 0,75)`** — nic bez kolorów; połowa długości `half = (n − 1)·gap/2 +
gap/2`, zwis `sag = 0,06 + 0,012·n`; sznurek — krzywa (cx − half, y) → (cx, y + 2·sag) → (cx + half, y): kontur
  `INK` 0,05, potem czerwony `#e8465a` 0,025; dzwoneczki co `gap` od cx − half + gap/2, na wysokości paraboli
  `y + sag·(1 − ((px − cx)/half)²)`. Girlanda rośnie z każdym dzwoneczkiem (dłuższy sznurek, większy zwis).
- **`cloudHammock(context, x, y, w = 2, h = 2)`** — prostokąt miejsca do spania: dwa słupki `#a8774f` (x + 0,12
  i x + w − 0,12, od y + 0,3, wys. h − 0,45), sznurki `#fff6e3` 0,04 od słupków do chmurki, chmurka `cloud`
  (`render/art/plants.js`) z sześciu kółek (x + 0,48 / 0,82 / 1,18 / 1,52 w dole, 0,72 / 1,12 u góry; r 0,24–0,32)
  w kolorze `#f3efff` (liliowobiały), różowa poduszka `ell(x + 0,6, y + 0,92, 0,2 × 0,11, #ffc2d2, kąt −0,2)`,
  błysk, dwie gwiazdki `#fff3a8` (5 ramion, r 0,06) na sznurkach.
- `render/ground.js`:
  - `drawFarmDecor` — na końcu: `decor.konewka === "konewka:zlota"` → `goldenCan(6,5, 17,92)` (trawa między domem
    (x 1–5) a studnią (7, 17)).
  - `drawHouse` — na końcu (po latarence przy drzwiach): `bellGarland(x + w/2, y + 1,8,
goatBells(state).map(color))` — pod pasem okapu (y + 1,62 … 1,78), nad oknami.
- `render/interior.js` (`sleepSpot`) — `decor === "spanie:hamak-chmurka"` → `cloudHammock(x, y, w, h)` (przed
  gniazdem). Bez osobnej animacji zasypiania (noc jak przy innych miejscach do spania).
- `render/world.js` — klucz pamięci tła farmy: `${visitorIds}:${goatBells(state).length}` (nowy dzwoneczek → tło od
  nowa); konewka jest w kluczu przez `DECOR_SLOTS`.
- Atlas grafik: `farma:budynek:dom-dzwoneczek` **11094** (dom z jednym żółtym dzwoneczkiem),
  `farma:budynek:dom-dzwoneczki` **11095** (girlanda pięciu dzwoneczków; oba — dział „elementy farmy”, grupa
  „Budynki”), `farma:ozdoba:konewka:zlota` **11096** („Ozdoby farmy”; „Kiedy” dla źródła `przyjazn` — „Na farmie po
  liście z nagrodą za …”), `farma:ozdoba:spanie:hamak-chmurka` **12536** (dział „wnętrza”, „Ozdoby domu”).

### 9z.4. Testy

- `tests/unit/farma-nagrody-10-ozdoby.test.mjs` (7 testów): dane (`UNIQUE_DECOR`, źródło `przyjazn`, `friend`
  = właściciel nagrody, bez ceny, `rewardHint`, ta sama nazwa w księdze i Gniazdku, Przytulność 0 / 5, kolory
  dzwoneczków, listy bez emoji i niespodzianek); Gniazdko (widać przed listem, bez ceny, `setDecor` odmawia); list od
  Poli (konewka w posiadanych i ustawiona, karta listu, „Masz”, schowana zostaje schowana po wczytaniu, drugi list nie
  przychodzi); list od Oli (hamak w posiadanych, łóżko zostaje, wybór zapisany); dzwoneczki (kolejność z katalogu,
  kolory, zostają po spadku przyjaźni, „Masz” bez „czeka”); zapis (zgubiona ozdoba wraca, bez nagrody — nic);
  rysunki (farma i dom bez NaN, kolory dzwoneczków i chmurki w rysunku, pojedyncze funkcje). Zmienione:
  `farma-nagrody-10.test.mjs` (lista `UNIQUE_READY`, zapowiedź listu), `farma-przyjaznie-nagrody.test.mjs` („poczeka”
  — Flora).
- E2E `farma-przyjaznie.spec.js` (+1 test, 5 telefonów): dzień 41, 50 płatków u Poli, Oli i Sprężynki → sen: listy
  `pola:10`, `ola:10`, `sprezynka:10` (teksty „Kiedy”); konewka ustawiona, hamak posiadany, łóżko zostaje; dom →
  łóżko → „Kończysz dzień?” → chip `spanie:hamak-chmurka` (`aria-pressed`); Gniazdko — „Masz · nagroda za przyjaźń”
  i „Zdejmij” przy konewce; księga („Masz”); zapis w bazie (`decor.spanie`, `decor.konewka`, `sprezynka:10`).

### 9z.5. Odstępstwa od Analizy 9

- Dzwoneczki wiszą **pod okapem domu** (dom nie ma ganku) — czerwony sznurek nad oknami.
- **Zawieszka w Sowiej Dziupli** — w etapie P6 (ozdoby Dziupli odblokowują cele Akademii — potrzebna nowa miara
  „dzwoneczki z Farmy”); dzwoneczki są już w zapisie (`got`), więc zawieszki dostaną wszyscy, którzy je mają.
  **Od P6 (2026-12-08)** — `sufit:dzwoneczki` za metrykę `farmaBells` (rozdz. 9zg.3).
- Hamak-chmurka **nie ma własnej animacji zasypiania** — noc jest wspólna dla wszystkich miejsc do spania (żadne nie
  ma osobnej).

## 9za. Wyjątkowe nagrody za 10 kwiatków, część 3 — Kokosowa palemka i Kryształowy kwiat (etap P4b-2c etapu 3, 2026-12-07)

Analiza 9, rozdz. 10.4: **Henio — Rejs po zatoce** (list-pocztówka z Wysepki Humbaków i 3 nasiona nowej rośliny
**Kokosowa palemka** — palmiarnia, tylko od Henia), **Flora — Kryształowy kwiat w doniczce** (nowa roślina domowa,
tylko od Flory: przezroczyste płatki mienią się kolorami; co 6 dni kwiat, który Flora kupuje drożej, a raz na jakiś
czas — Różowy kryształ). Od tego etapu **wszystkie** wyjątkowe nagrody są w grze (`UNIQUE_READY` ma 12 pozycji —
każda nagroda za 10 z katalogu), więc nic już nie czeka w `rewardsDue`, a `thresholdNote` przy 10. kwiatku zawsze
mówi „Jutro rano list od …” (gałąź „… poczeka na Ciebie, wkrótce otwarcie!” zostaje na przyszłe nagrody spoza gry).

### 9za.1. Dane

- `data/plants.js` (na końcu katalogu — identyfikatory są na zawsze):
  - **`kokosowaPalemka`** — `exotic("kokosowaPalemka", "Kokosowa palemka", "palma", { days: 22, regrow: 6, seed: 400,
sell: 90, yield: 3, unlock: { friend: "henio" }, forms: ["kokos", "kokosy", "kokosów"], look: { family: "palemka",
color: "#8a5a3b", accent: "#5cb85f" } })` — 45 Dziupaków dziennie z grządki (bananowiec 40, cytryna 36).
  - **`krysztalowyKwiat`** — `house("krysztalowyKwiat", "Kryształowy kwiat", { days: 14, regrow: 6, seed: 450, sell:
240, product: "kwiat", unlock: { friend: "flora" }, bonus: { item: "krysztal:rozowy", chance: 0.25 }, forms:
["Kryształowy kwiat", "Kryształowe kwiaty", "Kryształowych kwiatów"], look: { family: "krysztalowyKwiat", color:
"#d6efff", accent: "#ffc2e2" } })` — najdroższy kwiat domowy (Sowi storczyk 200; Kwiaciarnia płaci za kwiaty
    `× PRICES.florist`).
  - `plant()` — nowe pole **`bonus`** (`{ item, chance }` albo null); `validatePlants` — `unlock.friend` wśród znanych
    warunków, zły `bonus` → błąd „zły dodatek przy zbiorze”. `seed` obu roślin to cena umowna (do opłacalności) —
    nasion nie ma w żadnym sklepie.
- `data/friends.js`: `UNIQUE_READY` + `"rejs"`, `"krysztalowy-kwiat"`; **`UNIQUE_PLANTS = { rejs: {
"nasiona:kokosowaPalemka": 3 }, "krysztalowy-kwiat": { "sadzonka:krysztalowyKwiat": 1 } }`**.
- `data/dialogues.js` (`TEN_LETTERS`):
  - Henio — **pocztówka**: `{ postcard: true, title: "Pocztówka od Henia — Wysepka Humbaków", text: "Ahoj, Sówko!
Pozdrowienia z rejsu po zatoce — opłynąłem całą Wysepkę Humbaków! Na plaży rosną tam Kokosowe palemki.
Przywiozłem Ci 3 nasiona — posadź je w palmiarni. Plusk!", gain: "Od dziś: Kokosowa palemka — rośnie w palmiarni
(rozbudowa szklarni w Stolarni) i co 6 dni daje 3 kokosy." }`.
  - Flora: „Kochana Sówko! Wyhodowałam dla Ciebie coś wyjątkowego — Kryształowy kwiat. Jego przezroczyste płatki
    mienią się wszystkimi kolorami tęczy. Posadź go w doniczce w domu!” — „Od dziś: Kryształowy kwiat — w doniczce
    w domu co 6 dni daje kwiat (najdroższy z kwiatów domowych), a czasem przy zbiorze także Różowy kryształ.”

### 9za.2. Logika

- `sim/economy.js` bez zmian: `unlockMet` nie zna `friend` → `false`, więc rośliny od przyjaciół nigdy nie trafiają do
  `town.unlocked` — nie ma ich w Kozim Sklepiku ani Kwiaciarni, w zamówieniach z tablicy, w prośbach przyjaciół, w hicie
  dnia ani w nasionach od Klementyny. Siew (`sow`) nie sprawdza odblokowania — wystarczą nasiona / sadzonka w plecaku
  i miejsce, które je przyjmuje (palmiarnia — `palma`, doniczki — `dom`). „Wykop” oddaje nasiono / sadzonkę.
- `sim/friends.js` (`friendLetters`): wyjątkowa nagroda z `UNIQUE_PLANTS` → `event.items` i `event.where =
letterItems(state, { items })` (plecak; pełny — skrzynia w domu, przez `deliver`).
- `sim/actions.js` (`harvest`): po zbiorze, gdy roślina ma `bonus` — trzecie losowanie z tego samego ziarna zbioru
  (`farma:<seed>:<dzień>:zbior:<miejsce>:<kafelek>:<harvests>`, po jakości i podwójnym zbiorze): `< chance` → 1 ×
  `bonus.item` do plecaka (gdy się nie mieści albo zbiór idzie do skrzyni — do skrzyni w domu); wynik ma pole
  **`bonus`** (klucz albo null).
- `main.js` (po zbiorze): gdy któryś wynik ma `bonus` — komunikat „Przy zbiorze: +1 Różowy kryształ!” i dźwięk
  `krysztal` (0,5).

### 9za.3. Interfejs i rysunki

- `ui/texts.js` (`friendLetterCards`): `title` — `letter.title` albo „List od …”, nowe pole **`postcard`**.
  `ui/sheets.js` (Poranek): karta `article.farma-letter.is-friend` + **`.is-postcard`**. `style.css`:
  `.farma-letter.is-friend.is-postcard { background: #eef8ff; box-shadow: inset 0 0 0 2px #4d9de0, inset 0 0 0 5px
#eef8ff, inset 0 0 0 6px #9fd0f0; }` — błękitna pocztówka z podwójną ramką jak znaczek.
- `render/crops.js` (`FAMILY_DRAW`, argumenty `(context, x, base, u, g, stage, look)`, `OUTLINE #3b2f4a`):
  - **`palemka`** — `height = u × (0,3 + 0,62 g)`, przechył `lean = 0,12 u × g`, wierzchołek (x + lean, base −
    height); pień — krzywa (x, base) → (x − 0,4 lean, base − 0,55 height) → wierzchołek: kontur 0,11 u, potem
    `#c98d5e` 0,075 u; słoje `#8a5a3b` 0,018 u w 4 miejscach krzywej (kreska ±0,035 u); liście: `min(6, 2 + etap)`,
    długość `u × (0,16 + 0,36 g)`, szer. 0,08 u, `look.accent`, na przemian w lewo i w prawo pod kątem ±(0,55 +
    0,55·⌊i/2⌋) (żaden prosto w górę); od etapu 3 kokosy `look.color` (2, gotowa — 3; r 0,065 × 0,06 u, co 0,1 u,
    0,07 u pod wierzchołkiem) z białym błyskiem.
  - **`krysztalowyKwiat`** — łodyżka `#3fae6a` 0,04 u, `height = u × (0,2 + 0,55 g)`; dwa listki `#a6e8c9` (0,2 u,
    kąt ±1,1) na 0,3 wysokości; płatek-kryształek `gem` = romb (0, −r) → (0,55 r, 0) → (0, 0,7 r) → (−0,55 r, 0),
    `globalAlpha 0,85`, kontur 0,018 u, biała kreska szlifu; etap 2 — pąk `gem(r 0,09 u, look.color)`; od etapu 3 —
    5 płatków (r 0,11 u, gotowy 0,15 u) dookoła środka, kolory `CRYSTAL_PETALS = ["#d6efff", "#ffd6ec", "#e6dcff",
"#d8fff0", "#fff3c4"]`, środek — klejnot `look.accent` (0,3 r) z białym punktem; gotowy — 4-ramienna iskierka
    `#fff3a8` obok kwiatu.
  - Ikony nasion, sadzonki i plonu biorą rysunek z painter-a roślin (`render/items.js`), jak inne rośliny spoza pola.
- Atlas grafik (dział „rośliny”, ID 10574–10585): etapy 1–4 i ikony nasion / plonu palemki, etapy 1–4 i ikony
  sadzonki / plonu Kryształowego kwiatu (etap 0 — wspólny rysunek kopczyka). `Uzyte_Grafiki/sekcje/farma-rosliny.js`:
  `LOOK_TEXT` (opis wyglądu obu roślin), „Kiedy” ikon: `seedWhen` (od przyjaciela — „tylko z pocztówki od Henia / z listu
  od Flory …”, premium — „nasiona za Wypluffki z Sowiego Butiku”, dom — „w Kwiaciarni Flory”, reszta — Kozi Sklepik),
  `cropWhen` (od przyjaciela i premium — „nie ma go w zamówieniach z tablicy”).

### 9za.4. Testy

- `tests/unit/farma-nagrody-10-rosliny.test.mjs` (5 testów): dane (każda nagroda za 10 w `UNIQUE_READY`,
  `UNIQUE_PLANTS`, nazwy w księdze, katalog bez błędów, palemka lepsza niż bananowiec, Kryształowy kwiat — najdroższy
  kwiat domowy, listy bez emoji, pocztówka); rośliny tylko z listów (nie odblokowują się; nie ma ich w ofertach
  sklepów, w 80 dniach zamówień i hitów ani w prośbach); list od Henia (3 nasiona do plecaka, karta-pocztówka, „Masz”,
  nic nie czeka, siew tylko w palmiarni, zbiór po 3, odrastanie 6 dni, pełny plecak — do skrzyni); list od Flory
  (sadzonka, siew w doniczce, 200 zbiorów — kwiat zawsze, kryształ w 15–35% zbiorów, zbiór do skrzyni — kryształ też do
  skrzyni, Kwiaciarnia płaci więcej niż port); rysunki (etapy 0–4 bez NaN i z rosnącym rysunkiem, kolory kokosów
  i płatków). Zmienione: `farma-katalog` (57 roślin, 3 w palmiarni, 13 w domu, rośliny od przyjaciół na końcu),
  `farma-nagrody-10` (nic nie czeka, zapowiedź listu u każdego), `farma-przyjaznie-nagrody` (Henio — 5 listów,
  `postcard` w karcie, „poczeka” tylko dla nagrody spoza gry).
- E2E `farma-przyjaznie.spec.js` (+1 test, 5 telefonów): 50 płatków u Henia i Flory → sen: pocztówka
  `.is-postcard[data-friend-letter="henio:10"]` z tytułem, „W kopercie: 3 ×”, list Flory bez pocztówki; w plecaku
  3 nasiona i sadzonka; dom — sadzonka na pasku (`pick`), stuknięcie doniczki 1 → Kryształowy kwiat; dojrzały —
  stuknięcie → kwiat w plecaku; księga („Masz”); zapis w bazie (doniczka, nasiona, `henio:10`).

### 9za.5. Odstępstwa od Analizy 9

- „Raz na jakiś czas” = **25% zbiorów** Kryształowego kwiatu (los z ziarnem zbioru — ten sam wynik po wczytaniu).
- Nasiona palemki przychodzą także graczom **bez palmiarni** — czekają w plecaku / skrzyni, a list mówi, gdzie ją
  zbudować. Nasion i sadzonki jest tyle, ile w liście (palemka i kwiat odrastają; „Wykop” oddaje nasiono / sadzonkę).
- Rejs nie ma osobnej sceny — jest pocztówką w Poranku (błękitna karta z tytułem „Pocztówka od Henia — Wysepka
  Humbaków”).
- Rośliny od przyjaciół nie stoją na półce w Sowiej Dziupli (półka ma stałą listę roślinek Farmy).

## 9zb. Wędrowni goście, część 1 — Plac wędrowców, kalendarz wizyt, rozmowa i prezenty (etap P5a etapu 3, 2026-12-07)

Analiza 9, rozdz. 10.7 (decyzja 7): pięciu **wędrownych gości** — Kret Wiesław (wózek z kopalni), Borsuk Bazyli
(pszczelarz), Sowa-podróżniczka Aurora, Świerszcz Fryderyk (grajek) i Sroka Gabrysia (handlarka ozdób). Goście nie
mieszkają w Sowiogrodzie: co 3–5 dni na nowy **Plac wędrowców** (między Kuźnią a portem) przyjeżdża jeden gość i zostaje
2 dni. Przyjaźń z gościem działa jak z mieszkańcami (rozmowa +1 płatek i prezent raz dziennie, ulubione / lubiane /
nielubiane), ale tylko w dniach wizyty, **bez urodzin i bez spadku**. Etap P5 jest podzielony: **P5a** (ten rozdział) —
plac, kalendarz, rozmowa, prezenty, list za 2 kwiatki; **P5b** — kramy gości z ofertami (miód, ozdoby wędrowców);
**P5c** — nagrody za 4 / 6 / 8 / 10 kwiatków. Do P5b kram pokazuje „Wkrótce otwarcie!”, a nagrody 4–10 czekają
„z zaległością” (nic nie przepada).

### 9zb.1. Dane (`data/visitors.js` — nowy plik, `data/friends.js`, `data/dialogues.js`, `data/town.js`)

- `data/visitors.js`: `VISITOR_STAY = 2` (dni wizyty), `VISITOR_GAP = { min: 3, max: 5 }` (odstęp między początkami
  wizyt), `VISITORS_FROM = 3` (pierwszy gość w dniu 3 + 0…2). `visitorRewards(items, unique)` → `{ 2: { kind: "list",
items }, 4: { kind: "znizka-kram", percent: 10 }, 6: { kind: "odklada" }, 8: { kind: "czesciej" }, 10: { kind:
"wyjatkowa", unique } }`. **`VISITORS`** — wpisy w kształcie katalogu przyjaciół (rozdz. 9s.1) i dodatkowo
  `visitor: true`, `shop: null`, `place: "Plac wędrowców"`, `birthday: null`, `kram: { name, color, sign }`:

  | id         | Imię (`name`, `short`)           | `species`   | Kram (`name`, `color`, `sign`)                     | Ulubione (`loved`)                                                     | Lubiane (`liked`)                                      | Nielubiane        | List za 2             | Za 10 (`unique`)     |
  | ---------- | -------------------------------- | ----------- | -------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------ | ----------------- | --------------------- | -------------------- |
  | `wieslaw`  | Kret Wiesław, Wiesław            | `kret`      | Wózek Kreta Wiesława, `#8f88a3`, „Wiesław”         | `plon:ziemniak`, `plon:marchew`, `grzyb:prawdziwek`                    | `kategoria:warzywo`, `grzyb:*`, `ruda:*`               | `kategoria:kwiat` | `ruda:miedz` × 3      | `wieslaw-wozek`      |
  | `bazyli`   | Borsuk Bazyli, Bazyli            | `borsuk`    | Kram Pszczelarza Bazylego, `#f4c542`, „Bazyli”     | `plon:lawenda`, `plon:wrzos`, `plon:slonecznik`, `pylek:zloty`         | `kategoria:kwiat`, `kategoria:owoc`                    | `plon:czosnek`    | `nasiona:lawenda` × 3 | `bazyli-ul`          |
  | `aurora`   | Sowa-podróżniczka Aurora, Aurora | `sniezna`   | Kram Sowy-podróżniczki Aurory, `#4d9de0`, „Aurora” | `plon:ananas`, `plon:pitaja`, `krysztal:ksiezycowy`, `plon:ciemiernik` | `kategoria:egzotyczna`, `krysztal:*`, `ziele:szarotka` | `plon:chili`      | `nasiona:pitaja` × 2  | `aurora-balon`       |
  | `fryderyk` | Świerszcz Fryderyk, Fryderyk     | `swierszcz` | Scenka Świerszcza Fryderyka, `#3fae6a`, „Fryderyk” | `plon:groszek`, `plon:mak`, `plon:cukinia`                             | `kategoria:warzywo`, `miejsce:ogrod`, `las:*`          | `ruda:*`          | `nawoz:zloty` × 1     | `fryderyk-pozytywka` |
  | `gabrysia` | Sroka Gabrysia, Gabrysia         | `sroka`     | Kram Sroki Gabrysi, `#9b6ddb`, „Gabrysia”          | `krysztal:rozowy`, `krysztal:blekitny`, `zamek:moneta`, `ruda:zloto`   | `krysztal:*`, `ruda:*`, `zamek:*`                      | `grzyb:*`         | `krysztal:rozowy` × 2 | `gabrysia-gniazdo`   |

  Każdy gość ma 3–4 podpowiedzi (`hints` — dymek dnia z podpowiedzią, jak u mieszkańców — `hintOf`) i `lines` (`loved`, `liked`,
  `neutral`, `disliked` — odpowiedzi na prezent; np. Wiesław: „Ojej, ojej! Moje ulubione! Okularki mi zaparowały ze
  wzruszenia!”, Aurora `neutral`: „Dziękuję! Jakoś zmieszczę to w torbie.”). `VISITOR_IDS` (kolejność jak wyżej),
  `VISITOR_GENITIVE` (Wiesława, Bazylego, Aurory, Fryderyka, Gabrysi), `VISITOR_REWARD_TEXT` (`"znizka-kram"`: „Zniżka
  10% na kramie”, `odklada`: „Odkłada dla Ciebie wyjątkową ozdobę”, `czesciej`: „Przyjeżdża do Sowiogrodu częściej”),
  `VISITOR_UNIQUE_REWARDS` (`wieslaw-wozek` „Wózek z kryształami na farmie”, `bazyli-ul` „Złoty ul-domek
  z pszczołami”, `aurora-balon` „Balon podróżniczki nad farmą”, `fryderyk-pozytywka` „Pozytywka z tańczącą sówką”,
  `gabrysia-gniazdo` „Błyszczące gniazdo sroki”).

- `data/friends.js`: katalog mieszkańców nazywa się teraz `RESIDENTS`; **`FRIENDS = { ...RESIDENTS, ...VISITORS }`**
  (17 osób — rozmowa, prezent, reakcje, księga i normalizacja zapisu działają bez zmian), **`FRIEND_IDS`** — tylko 12
  mieszkańców (urodziny, spadek, prośby, odwiedziny na farmie, gospodarz festynu), nowe **`PEOPLE_IDS = [...FRIEND_IDS,
...VISITOR_IDS]`** (nagrody `rewardsDue`, `uniqueOwner`, listki `leavesOf`, podsumowanie `friendsSummary`).
  `FRIEND_GENITIVE`, `REWARD_TEXT` i `UNIQUE_REWARDS` dołączają wpisy gości; plik eksportuje dalej `VISITORS`
  i `VISITOR_IDS`. Wyjątkowe ozdoby gości **nie** są w `UNIQUE_READY`, a rodzaje `znizka-kram`, `odklada`, `czesciej`
  — w `LETTER_KINDS` (`sim/friends.js`), więc nagrody 4–10 gości czekają w `rewardsDue` (`thresholdNote`: „{Imię} ma dla Ciebie nagrodę
  za przyjaźń — poczeka na Ciebie, wkrótce otwarcie!”).
- `data/dialogues.js`: `DIALOGUES` gości — 4 poziomy po 2 dymki i 4 pory roku (bez urodzin; np. Fryderyk poziom 1:
  „Cyk-cyk! Świerszcz Fryderyk, grajek. Zagrać coś?”). **`VISITOR_LETTERS`** — list za 2 kwiatki każdego gościa
  (`{ 2: { text } }`, np. Bazyli: „Droga Sówko! Pszczoły przesyłają Ci brzęczące pozdrowienia. W kopercie nasiona
  lawendy — posiej je latem, a moje pszczoły na pewno przylecą w odwiedziny. Bzzz!”); `FRIEND_LETTERS = { ...listy
mieszkańców, ...VISITOR_LETTERS }`.
- `data/town.js`: **`TOWN_W = 45`** (było 41), **`PORT_X = 38`** (było 34 — port, stragan, Henio, woda i pomost
  przesunęły się o 4 kolumny w prawo), **`PLAZA = { x: 33, w: 5 }`** (kolumny 33–37 — zaraz za Kuźnią 29–32, do
  nabrzeża), **`VISITOR_SPOT = [37, 5]`** (gość stoi na bruku po prawej stronie wozu; rząd 6 zostaje wolną drogą).
  Nowy obiekt **`{ id: "kram", kind: "kram", name: "Kram wędrowca", x: 34, y: 3, w: 3, h: 2, visitor: true }`** (po
  tablicy ogłoszeń).

### 9zb.2. Kalendarz wizyt (`sim/visitors.js` — nowy plik)

Czyste funkcje od ziarna zapisu (`state.seed`) i dnia — ten sam kalendarz na dwóch telefonach, niezależny od gracza.

- `planUntil(seed, until)` (wewnętrzna): plan w pamięci `plans` (Map po `String(seed)`; powyżej 16 ziaren — czyszczona),
  losowanie `createRng("farma:<seed>:wedrowcy")`. Start: `next = VISITORS_FROM + rng.int(0, 2)`. Dopóki `next ≤ until`:
  `from = next`, a gdy wizyta obejmowałaby dzień festynu (`coversFestival(from)` — któryś z dni `from … from + 1` ma
  `calendarOf(day).seasonDay === FESTIVAL_DAY`) — `from += 1` aż do skutku (wizyta zaczyna się dzień po festynie);
  goście w **rundach**: gdy kolejka pusta — `rng.shuffle([...VISITOR_IDS])`, a gdy pierwszy z nowej rundy to ostatni gość
  — przenosi go na koniec (nikt dwa razy z rzędu); wizyta `{ who, from, to: from + 1 }` (zamrożona);
  `next = from + rng.int(3, 5)`. Plan rośnie tylko do przodu, więc wynik nie zależy od kolejności pytań.
- **`visitsBetween(seed, fromDay, toDay)`** — wizyty, które choć jednym dniem wypadają w `fromDay … toDay`.
- **`visitOn(seed, day)`** — wizyta trwająca w dniu `day` albo null (najwyżej jedna naraz; pamięć ostatniego pytania
  `todayMemo`, bo `spotAt` i rysowanie pytają wiele razy).
- **`visitorOn(state, day = state.day)`** — id gościa w Sowiogrodzie albo null.
- **`firstVisitOf(seed, who)`**, **`nextVisitOf(seed, who, day)`** (najbliższa wizyta z `to ≥ day`),
  **`upcomingVisits(seed, day, limit = 3)`** — szukają w planie co 30 dni (najwyżej 5000 dni naprzód).

### 9zb.3. Przyjaźń z gośćmi (`sim/friends.js`)

- `friendMet(state, id)` — gość jest „znany”, gdy ma kiedykolwiek płatki (`bestPetalsOf > 0`) albo minął pierwszy dzień
  jego pierwszej wizyty (`firstVisitOf(seed, id).from ≤ state.day`). Gościa rozpoznaje pole `FRIENDS[id].visitor`.
- `friendHere(state, id)` — gość: **tylko** `visitorOn(state) === id` (rozmowa i prezent — „nie-ma” poza wizytą).
- `streetPeople(state)` — na końcu listy gość dnia `{ id, x: 37, y: 5, goat: false, visitor: true }` (kafelek zajęty,
  stuknięcie — rozmowa, znaczki paczuszki jak u mieszkańców — `streetMarks`).
- `missesGift` i `fading` — zawsze false dla gości; `friendsDecay` liczy tylko `FRIEND_IDS` (goście nie tracą płatków).
  Urodziny (`birthdaysOn`) — tylko mieszkańcy.
- `rewardsDue`, `uniqueOwner`, `leavesOf`, `friendsSummary` — po `PEOPLE_IDS` (listki do Sowiego Drzewka i podsumowanie
  w profilu liczą też gości). List za 2 kwiatki gościa idzie zwykłą drogą `friendLetters` (rzeczy do plecaka, pełny —
  skrzynia; Poranek „List od Bazylego”, podpis „— Bazyli”).

### 9zb.4. Ulica i rysunki (`render/art/visitors.js` — nowy plik, `render/town.js`, `render/world.js`, `world/tilemap.js`)

Styl Sowiego Świata (`render/art/kit.js`: kontur `INK #3b2f4a`, `LINE`, `ell`, `roundRect`, `poly`, `stroke`,
`shine`, `shadow`, `eye`, `beak`, `star`, `fillStroke`, `shade`); jednostki świata (1 = kafelek). `WOOD #c98d5e`,
`WOOD_DARK #8a5a3b`, `BULBS = #f4c542, #ff9fb2, #7cc96a, #4d9de0, #ff9d4d, #b48ce0`. Napisy `label(value, x, y,
size)` — `700 {size}px Fredoka, system-ui, sans-serif`, środek, kolor `INK`.

- **`drawVisitor(context, id, x, y)`** — gość od przodu, (x, y) — środek stóp; skala `s = 0,5`:
  - `wieslaw` — `drawMole(context, x, y, { size: 1.15, cart: false })` z `render/art/mine.js` (ten sam kret co w kopalni).
  - `bazyli` (`badger`) — stopy `#4a4048`, tułów `#9d97a6` (0,6 s) z ciemnym brzuszkiem `#5f5870`, słoik miodu
    `#f4a52a` z białą nakrętką i etykietką `#fff6e3` w łapkach `#4a4048`; głowa w y − 1,38 s: uszka, biała buzia
    z czarnymi paskami przez oczy (elipsy 0,1 × 0,3 s, obrót ∓0,25), czarny nosek; słomkowy kapelusz `#f2d48a`
    (rondo 0,66 s, główka 0,6 × 0,32 s) z białą siatką pszczelarza (5 cienkich kresek `rgba(59, 47, 74, 0.35)`);
    dwie pszczółki (`bee` — żółta elipsa, czarny pasek, białe skrzydełka).
  - `aurora` (`snowyOwl`) — biała sowa `#f7f5ef` w ciemne kropki `#5f5870`, żółte stopy i oczy `#f4c542`, skrzydła
    `#ecebe4`; pasek torby przez ramię (z prawego ramienia do lewego boku: kontur 0,1 s, `#c97f32` 0,06 s),
    pomarańczowa torba `#e8a04a` z klapą `#d9893a` i naklejkami (różowe i niebieskie kółko, zielona gwiazdka, żółty
    guzik), niebieska chusta `#4d9de0` z rożkiem.
  - `fryderyk` (`cricket`) — zielony świerszcz `#7cc96a` z jasnym brzuszkiem `#c8eab0` i 3 prążkami; duże tylne nogi:
    udo (elipsa `#5a9e4b` z jaśniejszym środkiem `#8fd37a`, obrót ±0,35) i goleń od kolana (±0,62 s; y − 0,98 s) do
    stopy (±0,78 s) — kontur 0,12 s, `#5a9e4b` 0,065 s, stopa `#3a7d63`; skrzypki `#c96f3b` z gryfem `#5a3b28`
    (obrót −0,55) i smyczek `#8a5a3b`; długie czułki (krzywe kwadratowe z kulką), białe oczy, uśmiech, czerwona
    muszka `#e8465a`.
  - `gabrysia` (`magpie`) — czarno-biała sroka `#2e2a3a` / `#ffffff`, długi ogon `#2f6f8f` z połyskiem `#4fa3b8`
    (w prawo w dół), skrzydła `#355d86` z białą plamą, różowe policzki, naszyjnik z 7 koralików (różowy, niebieski,
    żółty, zielony…) i różowy kryształek `crystalShard` (z `render/art/decor.js`).
- **`drawKram(context, id, x, y)`** — wóz 3 × 2 (lewy górny róg obiektu; linia ziemi y + 1,9): cień, 2 słupki
  `WOOD_DARK` od y − 1 (daszek wystaje w niebo), skrzynia `WOOD` (x + 0,15, y + 0,85, 2,7 × 0,75) z 3 deskami, 2 koła
  (r 0,3, 4 szprychy, żółta piasta `#f4c542`), towar `goods` na skrzyni, **daszek w 7 pasów** (na przemian
  `kram.color` i biały, 0,414 × 0,5) z falbanką z 7 półkoli, szyld `#fff6e3` (1,9 × 0,42) z `kram.sign` (0,24).
  Towar: Wiesław — 3 bryłki rudy (miedź `#d9824a`, srebro `#c9d1d9`, złoto `#f4c542`) i 3 kryształki (różowy,
  błękitny, fioletowy); Bazyli — 3 słoiki miodu i ul-kopułka z 3 pierścieni (`#f4c542` / `#e0a92e`) z pszczółką;
  Aurora — globus na nóżce (`#4d9de0` z zielonymi lądami) i 3 torebki nasion; Fryderyk — futerał, czerwony bębenek
  `#e8465a` ze złotymi sznurkami i nuta; Gabrysia — złote lusterko, sznur 5 korali i fioletowy wazonik `#b48ce0`.
- **`drawPlaza(context, x, w, guest, { lights })`** — latarenki na sznurku (`plazaLights`: krzywa od (x + 0,5; 2,8)
  do (x + w − 0,5; 2,8) ze zwisem, 7 kolorowych latarenek z białym błyskiem; bez nich w festyn i przy chorągiewkach
  z Gniazdka), tabliczka `#fff6e3` na latarni w pierwszej kolumnie placu („Plac” 0,15 / „wędrowców” 0,13); bez gościa
  — parasol w pomarańczowo-białe kliny (`#ff9d4d`, r 0,95) na słupku `#5f5870` i okrągły stolik.
- `render/town.js`: `LAMPS = [5, 8, 13, 18, 23, 28, PLAZA.x, PLAZA.x + PLAZA.w − 1]` (latarnie 33 i 37 na początku
  i końcu placu — girlandy festynu i chorągiewki z Gniazdka wiszą też nad placem). W `drawTown` po budynkach:
  `drawPlaza(…, { lights: !festiwal && !chorągiewki })`, wóz (`drawKram` w miejscu obiektu `kram`, gdy jest gość),
  mieszkańcy (`streetResidents`), potem gość w `VISITOR_SPOT` (`drawResident` → gałąź `friend.visitor` →
  `drawVisitor`). Ulica i port liczą się od `PORT_X`, więc przesunęły się same.
- `render/world.js`: klucz tła ulicy zawiera też `visitorOn(state) || ""` i flagę chorągiewek z Gniazdka.
- `render/portraits.js`: gość → `drawVisitor(context, id, cx, FEET)` (portret w rozmowie i księdze).
- `world/tilemap.js` (`spotAt`): obiekt z `visitor: true` (wóz) jest obiektem tylko wtedy, gdy gość jest w mieście —
  inaczej kafelek jest zwykłym brukiem / trawą (Sówka przechodzi).

### 9zb.5. Interfejs (`ui/friends.js`, `ui/texts.js`, `ui/sheets.js`, `ui/friend-icons.js`, `main.js`, `style.css`)

- `ui/friend-icons.js`: **`wagonIcon`** (pudełko 40 × 40) — 2 słupki, daszek-kopuła `#ff9d4d` z dwoma białymi pasami,
  skrzynia `#c98d5e`, 2 koła `#8a5a3b` z żółtymi piastami `#f4c542`, biały błysk; w `FRIEND_ICONS` jako `wagon`.
- `ui/friends.js`:
  - **`wandererText(state, id)`** (eksport): „Na Placu wędrowców: dziś i jutro.” / „Na Placu wędrowców: dziś — jutro
    wyjeżdża.” / „Przyjedzie na Plac wędrowców jutro | za N dni (dzień A–B).”; pusty dla mieszkańców.
  - `lockedText(id, state)` — gość: „Wędrowny gość. {wandererText}”.
  - Rozmowa z gościem: notka `.farma-talk-visit` z `wandererText` i przycisk **„Kram”** (`data-kram`) zamiast
    „Sklep” / „Targ”.
  - Księga: po liście mieszkańców **`section.farma-friend-guests`** — `h3` „Wędrowni goście”, notka „Co kilka dni na
    Plac wędrowców (między Kuźnią a portem) przyjeżdża gość i zostaje 2 dni. Rozmawiaj z nim i dawaj prezenty, póki
    jest w mieście — przyjaźń z gośćmi nie maleje.” i lista kart gości. Karta gościa: zamiast urodzin — ikonka wozu
    i `wandererText`; gdy gościa nie ma — „Dziś w podróży.”; nieznany gość — zarys i „Wędrowny gość. Przyjedzie…”.
  - **`kram(id)`** — arkusz „{kram.name}” (`.farma-talk.farma-kram`, `data-kram`): portret i kwiatki (`head`), dymek
    „Wkrótce otwarcie! {short} dopiero rozkłada towar. Na razie możesz porozmawiać i dać prezent.”, linijka
    `.farma-kram-stay` (ikonka wozu + `wandererText`); przyciski „Porozmawiaj” (`data-talk`, rozmowa) i „Zamknij”.
- `ui/texts.js`: **`wandererLines(state)`** → `[{ id, when, text }]`: `przyjazd` — „Na Placu wędrowców jest {name} —
  zostaje do jutra. Porozmawiaj i daj prezent!”, `ostatni` — „{name} jest dziś na Placu wędrowców ostatni dzień — jutro
  wyjeżdża.”, `jutro` — „Jutro na Plac wędrowców przyjeżdża {name}.”; **`nextVisitorsText(state)`** — „Wędrowni goście:
  {name} — dziś i jutro; {name} — za N dni (dzień A–B).” (dwie najbliższe wizyty).
- `ui/sheets.js`: Poranek — `li.farma-wanderer-line` (`data-wanderer`, `data-when`, duża ikonka wozu) przed listami od
  przyjaciół; kalendarz — dni wizyt w bieżącej porze roku: klasa `is-visitor`, `data-visitor`, podpowiedź „Plac
  wędrowców: {name}”, `span.farma-calendar-wagon` z ikonką wozu; pod „Najbliższe urodziny” linijka
  `p.farma-calendar-visitors` z `nextVisitorsText`.
- `main.js`: stuknięcie wozu (`object.kind === "kram"`) → `friendSheets.kram(gość)`; haki testowe `wanderer()` (gość
  dnia albo null), `visits(od, do)` (`visitsBetween` dla ziarna farmy) i `kram()` (arkusz kramu gościa dnia).
- `style.css`: `.farma-calendar-visitors` — razem z `.farma-calendar-birthdays` (flex, odstęp 6 px, środek; osobna klasa,
  żeby linijki urodzin i gości się nie myliły), `.farma-calendar-wagon` (absolutnie, `bottom: -6px; left: -3px`, ikonka 15 × 15 px),
  `.farma-calendar-day.is-visitor { background: #fff1e0; }`, `.farma-friend-guests h3 { margin: 14px 0 4px;
font-size: 16px; }`.
- Atlas grafik (`Uzyte_Grafiki/sekcje/farma-miasto.js`, `farma-przyjazn.js`): grupa „Wędrowni goście” — portrety
  `farma:gosc:<id>` (12022–12026), wozy na placu `farma:kram:<id>` (12027–12031), pusty plac
  `farma:ulica:plac-wedrowcow` (12032), ikonka `farma:przyjazn:woz` (14512); mieszkańcy bez gości.

### 9zb.6. Testy

- `tests/unit/farma-wedrowcy.test.mjs` (8 testów): katalog (gusta istnieją, dymki, listy za 2, nagrody za każdy próg,
  ozdoby za 10 jeszcze nie w grze, bez emoji); kalendarz na 5 ziarnach i 600 dniach (2 dni, odstęp 3–5 — dłuższy tylko
  przez festyn, nigdy w festyn, rundy po 5, nikt dwa razy z rzędu, `visitOn`); ten sam kalendarz w świeżym module przy
  innej kolejności pytań; Plac (`TOWN_W` 45, `PORT_X` 38, plac za Kuźnią do nabrzeża, wóz i gość tylko w dniach wizyty,
  rząd 6 wolny, znaczek prezentu); przyjaźń (poznanie przy pierwszej wizycie, rozmowa i prezent tylko w mieście,
  30 dni bez spadku); nagrody (list za 2 do plecaka, 4–10 czekają, listki i podsumowanie); Poranek i kalendarz;
  rysunki bez NaN (goście, wozy z szyldem, plac, portrety, ikonka wozu).
- E2E `farma-przyjaznie.spec.js` (+1 test, 5 telefonów): pierwsza wizyta po dniu 20 (`visits`) → sen w przeddzień:
  linijka Poranka `przyjazd`; ulica — gość w (37, 5), stuknięcie: rozmowa (+1 płatek, „Na Placu wędrowców: dziś
  i jutro.”), ulubiony prezent (+3); stuknięcie wozu — kram „Wkrótce otwarcie!”, „Porozmawiaj”; kalendarz (`is-visitor`,
  „— dziś i jutro”); księga (część „Wędrowni goście”, karta gościa, pozostali „Wędrowny gość.”); dzień po wyjeździe —
  pusty plac; zapis płatków w bazie. Zmienione: test P2 liczy 12 kart mieszkańców i 5 kart gości, test kózek — zamknięte
  karty tylko wśród mieszkańców.

### 9zb.7. Odstępstwa od Analizy 9

- Goście przyjeżdżają **pojedynczo** (najwyżej jeden naraz, co najmniej dzień przerwy) w rundach po pięciu — każdy
  przyjeżdża mniej więcej raz na 20 dni.
- Kram w P5a nie ma towaru („Wkrótce otwarcie!”) — oferty, miód i ozdoby wędrowców w P5b; nagrody za 4–10 kwiatków
  gości czekają do P5c.
- Gość jest „znany” od pierwszego dnia pierwszej wizyty (wcześniej karta w księdze ma zarys i datę przyjazdu).

## 9zc. Wędrowni goście, część 2 — kramy z towarem, miód, koncert i skup (etap P5b-1 etapu 3, 2026-12-07)

Analiza 9, rozdz. 10.7 (kolumna „Co ma”): od P5b-1 kram gościa na Placu wędrowców ma towar zamiast „Wkrótce
otwarcie!” — Kret Wiesław sprzedaje rudy i kryształy, Borsuk Bazyli **miód** (nowy przedmiot) i nasiona kwiatów
miododajnych, Sowa-podróżniczka Aurora rzadkie nasiona roślin szklarni, Świerszcz Fryderyk gra **koncert** roślinom na
polu, a Sroka Gabrysia **skupuje** kryształy i zamkowe skarby drożej niż Flora i targ. Ceny — tylko Dziupaki (nie
Wypluffki). Towar losuje się z ziarnem wizyty: ten sam na dwóch telefonach, w każdej wizycie trochę inny. Ozdoby
wędrowców (`source: "wedrowiec"`) — w P5b-2, nagrody za 4–10 kwiatków gości (w tym zniżka na kramie) — w P5c.

### 9zc.1. Dane (`data/visitors.js`, `data/items.js`, `data/friends.js`)

- `data/visitors.js` — **`STALLS`** (kolejność jak `VISITOR_IDS`; każdy ma `kind` i `greeting` — dymek w oknie kramu):

  | Gość       | `kind`    | Pola                                                                                                                                                                                                                       | `greeting`                                                                                      |
  | ---------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
  | `wieslaw`  | `rudy`    | `pick: 4`, `goods` (`{ key, price, stock }`): `ruda:miedz` 40 / 5, `ruda:srebro` 70 / 4, `ruda:zloto` 120 / 3, `krysztal:rozowy` 30 / 4, `krysztal:blekitny` 40 / 4, `krysztal:kozi` 70 / 3, `krysztal:ksiezycowy` 110 / 2 | „Ruda prosto spod ziemi i kryształy, które same mrugają! Bierz, póki są — dużo nie mam.”        |
  | `bazyli`   | `miod`    | `honey: { key: "miod", price: 70, stock: 5 }`, `pick: 2`, `stock: 10`, `seeds`: tulipan, zonkil, mak, chaber, lawenda, slonecznik, dalia, wrzos, ciemiernik                                                                | „Świeży miód od moich pszczół i nasiona kwiatów, które pszczoły kochają najbardziej. Bzzz!”     |
  | `aurora`   | `nasiona` | `pick: 2`, `stock: 3`, `markup: 1.5`, `plants`: ananas, kawa, kakao, wanilia, pitaja, chili, bazylia                                                                                                                       | „Nasiona z dalekich krajów! W Sowiogrodzie jeszcze ich nie sprzedają — rosną w szklarni.”       |
  | `fryderyk` | `koncert` | `name: "Koncert na polu"`, `price: 120`, `tiles: 8`                                                                                                                                                                        | „Zagram Twoim roślinom koncert! Przy muzyce rosną szybciej — sprawdzone, cyk-cyk!”              |
  | `gabrysia` | `skup`    | `kinds: ["krysztal", "zamek"]`, `markup: 1.5`                                                                                                                                                                              | „Masz coś błyszczącego? Kryształy i zamkowe skarby kupię drożej niż ktokolwiek w Sowiogrodzie!” |

- `data/items.js` — `SPECIALS.miod = { name: "Słoik miodu", sell: 40 }` (klucz `miod`; plecak — grupa „Specjalne”;
  sprzedaż na targu za 40 — `sellPrice` zna `SPECIALS`).
- `data/friends.js` — `GIFT_KINDS` + `"miod"`; `UNIVERSAL.liked = ["trufla", "miod"]` (miód lubią wszyscy, chyba że
  ktoś ma go na swojej liście).

### 9zc.2. Logika (`sim/kram.js` — nowy plik, `state.js`)

- Zapis **`state.kram = { from, who, bought: { <klucz>: liczba }, concert }`** (`null` w nowej farmie) — co Sówka
  kupiła w bieżącej wizycie (`from` — jej pierwszy dzień). `normalizeKram(input)` (w `loadState`): zły zapis → null,
  `from` liczba, `who` napis, `bought` tylko dodatnie liczby całkowite, `concert === true`, nieznane pola zostają.
- `kramState(state)` — kram dzisiejszej wizyty (gdy w zapisie jest inna wizyta — `state.kram` zaczyna się od nowa);
  null, gdy nikogo nie ma. Losowanie `createRng("farma:<seed>:<from>:kram:<who>")`; `pickSome(rng, lista, n)` —
  `n` różnych pozycji (tasowanie indeksów), w kolejności listy.
- **`kramOffers(state)`** (pusta lista bez gościa):
  - `rudy` / `miod` / `nasiona` → `[{ key, name, price, stock, left, kind: "item" }]` (`left = stock − kupione w tej
wizycie`). Bazyli: miód zawsze pierwszy, potem `pick` nasion kwiatów z `seeds`, które są w porze roku pierwszego dnia
    wizyty (`inSeason`), cena = `plant.seed` (jak w Kozim Sklepiku — także kwiatów, których sklep jeszcze nie ma).
    Aurora: z `plants` najpierw te spoza `state.town.unlocked` (gdy jest ich mniej niż `pick` — wszystkie), cena
    `round(seed × 1,5 / 5) × 5`; od etapu R6 za nimi `magicPick = 1` torebka z listy `magic` (12 roślin niezwykłych
    i fantazyjnych z rozdz. 9zq) — tak samo najpierw spoza `town.unlocked` (to samo ziarno wizyty, losowane po
    nasionach szklarni, więc ich wybór się nie zmienił); powitanie kończy się „A ta jedna torebka… to nasiona
    niezwykłe!”.
  - `koncert` → `[{ key: "koncert", name, price, kind: "concert", done }]`.
  - `skup` → rzeczy z plecaka rodzajów `kinds` z ceną w `MINE_ITEMS` (`sell > 0`), posortowane:
    `[{ key, name, price: ceil(sell × 1,5), have, kind: "sell" }]`.
- **`kramBuy(state, key, n = 1)`** → `{ ok, key, count, price }`; powody: `zablokowane` (nie ma na kramie),
  `wyprzedane`, `za-malo-dziupakow`, `pelny` (plecak — `canAdd`). Odejmuje Dziupaki (`stats.spent`), dokłada do plecaka,
  zapisuje `kram.bought`.
- **`kramSell(state, key, n = 1)`** → `{ ok, key, count, money }` (najwyżej tyle, ile w plecaku; `stats.earned`).
- **`concertTiles(state, tiles = 8)`** — rosnące (niedojrzałe) rośliny pola, potem ogrodu, po kolei, najwyżej `tiles`.
  **`concert(state)`** → `{ ok, tiles, price }`; powody: `juz-dzis` (już był w tej wizycie), `nic-nie-rosnie`,
  `za-malo-dziupakow`. Każdej grządce `tile.boost += 1` (jak kompost — `growNight` w sim/day.js: podlana noc z `boost`
  daje +1 dzień wzrostu i zmniejsza `boost`), `kram.concert = true`.

### 9zc.3. Interfejs (`ui/friends.js`, `ui/friend-icons.js`, `render/art/items.js`)

- `kram(id)` — okno „{kram.name}”: głowa (portret, kwiatki), dymek `greeting` (gdy gościa nie ma — „Kram jest
  zamknięty — {short} jest w podróży.” i bez listy), linijka `.farma-kram-stay` (wóz + `wandererText`),
  `p.farma-kram-money` „Masz: N Dziupaków” i `ul.farma-items.farma-kram-list` (`kramList`); przyciski „Porozmawiaj”,
  „Zamknij”. Wiersze `li.farma-item[data-kram-offer]` (`finishRow` z ui/sheets.js):
  - rzecz: ikona 40 px, nazwa, „70 Dziupaków · zostało: 4 · w plecaku: 1” albo „Wyprzedane — wróci przy następnej
    wizycie”; przycisk „Kup” (`data-kram-buy`; „Brak miejsca”, gdy plecak pełny; nieaktywny bez towaru / Dziupaków);
  - koncert: ikonka nutek (`noteIcon`, duża), „Koncert na polu”, „120 Dziupaków · raz na wizytę · zagra N rosnącym
    roślinom na polu i w ogrodzie” (albo „… nic dziś nie rośnie”; po koncercie „Już było — rośliny dziękują za
    muzykę!”); przycisk „Posłuchaj” (`data-concert`) — komunikat „Cyk-cyk! Rośliny rosną z muzyką — najbliższej
    podlanej nocy urosną szybciej.”, dźwięk `lisc-zloty`;
  - skup: ikona, nazwa, „8 Dziupaków za sztukę · masz: 3”, przyciski „Sprzedaj” (`data-kram-sell`) i „Wszystkie”
    (`data-kram-sell-all`, od 2 sztuk); pusto — „Nie masz w plecaku kryształów ani zamkowych skarbów.”
  - Po każdej czynności `kramDone`: komunikat („Kupione: Słoik miodu — w plecaku.”, „Sprzedane: 3 × Różowy kryształ —
    +24 Dziupaki.”) albo powód (`reasonText`), dźwięk `zakup`, `refresh()` i okno od nowa.
- `ui/friend-icons.js` — **`noteIcon`**: dwie fioletowe ósemki `#9b6ddb` z belką (kontur `#3b2f4a` 5 px pod kreską
  2,4 px, główki — elipsy 5,5 × 4,2 obrócone o −20°, białe błyski); w `FRIEND_ICONS` jako `note`.
- `render/art/items.js` — **`paintHoney`** (ikona `miod`, jednostki ikony 0–1): słoik `#f4a52a` (0,27; 0,34;
  0,46 × 0,54) z jaśniejszym pasem `#ffc95c`, biała pokrywka w czerwoną kratkę `#e8465a`, sznurek `#c98d5e`, etykietka
  `#fff6e3` z pszczółką (żółta elipsa, czarny pasek, białe skrzydełka), kropla miodu na brzegu, biały błysk.
- Okno prezentu bez rzeczy: „… trufla, miód albo piórko.”
- Atlas grafik: `farma:ikona:miod` (11572 — dział ikon, „Rzeczy specjalne”), `farma:przyjazn:nuty` (14513).

### 9zc.4. Testy

- `tests/unit/farma-kramy.test.mjs` (8 testów): katalog kramów (towar istnieje, dymki bez emoji, miód — nazwa, prezent,
  `UNIVERSAL`, cena na targu niższa niż u Bazylego); towar z ziarnem wizyty (ten sam przy ponownym pytaniu i w drugim
  dniu wizyty, różny w różnych wizytach); zakupy (Dziupaki, plecak, limit, `wyprzedane`, `za-malo-dziupakow`, zapis
  i wczytanie, nowa wizyta — kram od nowa); pełny plecak i `normalizeKram`; Aurora (nasiona spoza sklepu, cena × 1,5);
  koncert (nic nie rośnie, `boost`, raz na wizytę, noc — +2 dni, limit grządek); skup u Gabrysi (tylko kryształy
  i skarby, drożej niż Flora i targ, „Wszystkie”); miód w prezencie i rysunki (słoik, nutki — bez NaN).
- E2E `farma-przyjaznie.spec.js` (+1 test, 5 telefonów): Bazyli — stuknięcie wozu, dymek, „Masz: 1000 Dziupaków”,
  „70 Dziupaków · zostało: 5”, zakup (930 Dziupaków, „zostało: 4 · w plecaku: 1”), miód w prezencie z rozmowy
  (1 + 2 płatki); Fryderyk — 2 rzodkiewki, „zagra 2 rosnącym roślinom”, „Posłuchaj” → „Już było”, `boost` 1; Gabrysia —
  3 różowe kryształy po 8, „Wszystkie” → 124 Dziupaki, pusta lista; zapis `kram` w bazie. Test P5a: zamiast „Wkrótce
  otwarcie!” — lista towaru.

### 9zc.5. Odstępstwa od Analizy 9

- Wiesław nie sprzedaje „plotek o skarbach” — w jego dymkach w rozmowie są już podpowiedzi o kopalni.
- Koncert Fryderyka kosztuje 120 Dziupaków (Analiza: „raz na wizytę”, bez ceny) i działa jak kompost (`boost`) —
  rośliny dostają dzień najbliższej **podlanej** nocy, nie koniecznie tej samej.
- Gabrysia w P5b-1 tylko skupuje; „ozdoby na zmianę” — w P5b-2 razem z ozdobami pozostałych gości (rozdz. 9zd).

## 9zd. Wędrowni goście, część 3 — ozdoby wędrowców na kramach (etap P5b-2 etapu 3, 2026-12-07)

Analiza 9, rozdz. 10.7 (kolumna „Unikatowe ozdoby”) i 18.1 (balans ozdób — czwarte źródło): każdy gość sprzedaje na
swoim kramie 2 unikatowe ozdoby (Aurora — 3), tylko za Dziupaki. Kupiona ozdoba od razu stoi na swoim miejscu (jak po
zakupie w Przytulnym Gniazdku), a w Gniazdku można ją potem zdjąć i ustawić z powrotem. Sroka Gabrysia („ozdoby na
zmianę”) ma co wizytę także 2 ozdoby innych gości — los z ziarnem wizyty, więc ten sam wybór na dwóch telefonach.
Ozdoby, które gość daje za 4–10 kwiatków (złoty ul, pozytywka…), to osobne nagrody — w P5c.

### 9zd.1. Dane (`data/items.js`, `data/visitors.js`)

- `DECOR` — 11 nowych ozdób na końcu katalogu, każda z `price: null`, `source: "wedrowiec"`, **`visitor`** (czyj
  kram), **`kram`** (cena w Dziupakach na kramie) i **`hint`** (podpowiedź w Gniazdku — `rewardHint` zwraca `hint`
  także dla `wedrowiec`): „na kramie {gościa w dopełniaczu}, czasem też u Sroki Gabrysi (Plac wędrowców)”, u ozdób
  Gabrysi — „na kramie Sroki Gabrysi (Plac wędrowców)”.

  | Klucz                  | `name`                              | `slot`        | `place`  | `cozy` | `visitor`  | `kram` |
  | ---------------------- | ----------------------------------- | ------------- | -------- | -----: | ---------- | -----: |
  | `lawka:krysztalowa`    | Kryształowa ławka                   | `lawka`       | `farma`  |      0 | `wieslaw`  |    900 |
  | `lampa:gornicza`       | Stara latarnia górnicza             | `lampa`       | (dom)    |      3 | `wieslaw`  |    700 |
  | `rabatka:lawenda`      | Rabatka lawendy z pszczołami        | `rabatka`     | `farma`  |      0 | `bazyli`   |    600 |
  | `sloiki:miod`          | Słoiki miodu na parapecie           | `sloiki`      | (dom)    |      2 | `bazyli`   |    400 |
  | `tapeta:mapa`          | Tapeta z mapą świata                | `tapeta`      | (dom)    |      3 | `aurora`   |    600 |
  | `globus:swiat`         | Globus na skrzyni                   | `globus`      | (dom)    |      2 | `aurora`   |    700 |
  | `lawka-port:parasol`   | Ławka z parasolem z dalekiego portu | `lawka-port`  | `miasto` |      0 | `aurora`   |   1000 |
  | `wiatrowskaz:skrzypce` | Wiatrowskaz-skrzypce na dachu       | `wiatrowskaz` | `farma`  |      0 | `fryderyk` |    600 |
  | `choragiewki:nutki`    | Chorągiewki z nutkami nad ścieżką   | `choragiewki` | `farma`  |      0 | `fryderyk` |    700 |
  | `latarenki:lampiony`   | Papierowe lampiony przy ścieżce     | `latarenki`   | `farma`  |      0 | `gabrysia` |    700 |
  | `dywan:orientalny`     | Dywan w orientalne wzory            | `dywan`       | (dom)    |      2 | `gabrysia` |    600 |

- `DECOR_SLOTS` — 3 nowe sloty po `"konewka"`: **`"wiatrowskaz"`** (szczyt dachu domu na farmie), **`"sloiki"`**
  (lewy koniec parapetu chatki), **`"globus"`** (wieko skrzyni w chatce). Nowa farma ma w nich `null`; zapis i klucz
  tła z pamięci (`render/world.js`) obejmują je same, bo idą po `DECOR_SLOTS`.
- Przytulność jak u podobnych ozdób za Dziupaki (lampa 3 jak Lampa-dynia, tapeta 3 jak gwiazdki, dywan 2); słoiki
  i globus — w nowych miejscach, bez odpowiednika za Dziupaki — po 2.
- `data/visitors.js` — `STALLS.gabrysia.decorPick = 2`, nowe powitanie Gabrysi: „Masz coś błyszczącego? Kryształy
  i zamkowe skarby kupię drożej niż ktokolwiek w Sowiogrodzie! A ozdoby mam co wizytę inne.”

### 9zd.2. Logika (`sim/kram.js`, `sim/economy.js`)

- **`visitorDecor(who)`** — klucze ozdób `wedrowiec` gościa `who` w kolejności katalogu.
- **`kramDecor(state, visit)`** — ozdoby na kramie wizyty: własne gościa, a gdy `STALLS[who].decorPick` (Gabrysia) —
  dodatkowo `pickSome(createRng("farma:<seed>:<from>:ozdoby:<who>"), ozdoby innych gości, decorPick)` (osobne ziarno —
  wybór towaru z P5b-1 się nie zmienia).
- **`kramOffers(state)`** — na końcu listy (za towarem, koncertem albo skupem) ozdoby: `[{ key, name, price: kram,
kind: "decor", owned, place }]` (`place` — `DECOR[key].place` albo `"dom"`). Towar bez ozdób liczy wewnętrzna
  `goodsOf(state, visit)` (dawna treść `kramOffers`).
- **`kramBuyDecor(state, key)`** → `{ ok, key, price, place }`; powody: `zablokowane` (nie ma jej na dzisiejszym
  kramie albo nikogo nie ma), `juz-jest`, `za-malo-dziupakow`. Odejmuje Dziupaki (`stats.spent`), dopisuje do
  `state.decor.owned`, ustawia `state.decor[slot] = key`, woła `kramState` (zapis `kram` bieżącej wizyty).
- `shopOffers(state, "gniazdko")` — ozdoby `wedrowiec` widać zawsze (bez ceny i bez „Kup”, z podpowiedzią), posiadane
  — „Ustaw” / „Zdejmij” jak inne.

### 9zd.3. Interfejs (`ui/friends.js`, `ui/friend-icons.js`)

- `kramList(state, id)` — „Na razie nic tu nie ma.” / „Nie masz w plecaku kryształów ani zamkowych skarbów.” tylko
  wtedy, gdy nie ma towaru (ozdoby się nie liczą). Przed pierwszą ozdobą nagłówek `li.farma-shop-group[data-kram-decor]`
  „Ozdoby — od razu stoją na swoim miejscu”. Wiersz ozdoby `li.farma-item[data-kram-offer][data-decor-source="wedrowiec"]`:
  ikonka `frameIcon` (duża), nazwa, cena „900 Dziupaków · na farmie” (miejsce z `DECOR_PLACES` małą literą) albo
  „Masz · na farmie”; przycisk „Kup” (`data-kram-decor`; nieaktywny „Masz” po zakupie, nieaktywny bez Dziupaków) —
  `kramDone` z komunikatem „{nazwa} — na farmie! Zmienisz to w Przytulnym Gniazdku.” i dźwiękiem `zakup`.
- `ui/friend-icons.js` — **`frameIcon`** (40 × 40): zawieszka (łamana 15,9 → 20,3,5 → 25,9), rama `#c98d5e`
  (5, 8, 30 × 26, zaokr. 3), obrazek `#bfe9ff` (10, 13, 20 × 16), wzgórza `#7cc96a` (ścieżka „M10 25 Q15 18 20 23
  Q25 19 30 23 L30 29 L10 29 Z”, kreska 1,6), słońce `#f4c542` (24,5; 17,5; r 2,6), biały błysk; kontur `#3b2f4a`;
  w `FRIEND_ICONS` jako `frame`.

### 9zd.4. Rysunki (`render/art/decor.js`, `render/ground.js`, `render/interior.js`, `render/town.js`)

Nowe funkcje w `render/art/decor.js` (sekcja „Etap 3 (P5b-2)”; jednostki kafelka, styl naklejek — kontur `#3b2f4a`,
`LINE` 0,034, białe połyski):

- **`crystalBench(context, x, y, w = 1,4)`** (x, y — środek, dół nóżek): cień, nóżki — kryształki `CRYSTALS[1]`
  i `CRYSTALS[0]` (wys. 0,32) przy końcach, oparcie `#c6a6ff` (y − 0,64, wys. 0,16) i `#e3d4ff` (y − 0,44), siedzisko
  `#8fd3ff` (y − 0,34, szersze o 0,08), kępki kryształów (0,22) na obu końcach oparcia, połysk, biała iskierka.
  Na farmie: `lawka === "lawka:krysztalowa"` → `crystalBench(2,1; 20,85)` zamiast `bench`.
- **`minerLamp(context, x, y)`** (x, y — podstawa stojaka): podstawka `#8a5a3b`, słupek `#a8743f` (wys. 0,78), hak
  (łamana x → x + 0,2), poświata `rgba(255, 200, 100, 0.22)` (r 0,42), latarnia (środek x + 0,2; y − 0,5): szybka
  `#fff3a8` 0,2 × 0,28 z prętami `#5f5870`, płomyk `#ff9d4d` / `#fff3a8`, mosiężny daszek i dno `#c9a14a`. W domu:
  `lampa === "lampa:gornicza"` → `minerLamp(2,5; 4,05)`.
- **`bee(context, x, y, r = 0,06)`** — skrzydełka `#e6f6ff`, tułów `#f4c542` z dwoma paskami, żądełko.
  **`lavenderBed(context, x0, x1, y)`** — skrzynka `#8a5a3b` jak `flowerBed`, co 0,2 kafelka łodyżka `#5cb85f`
  i 4 kuleczki lawendy na przemian `#9b6ddb` / `#b48ce0`, pszczółka nad środkiem. Na farmie (rzędy 17–19, x 10,05–10,95)
  zamiast `flowerBed`, gdy `rabatka === "rabatka:lawenda"`.
- **`honeyJars(context, x, y)`** (x — lewy brzeg, y — deska parapetu): dwa słoiki `#f4a52a` (wys. 0,34 i 0,26, szer.
  0,24, drugi o 0,3 w prawo), wieczka `#e8465a` z białymi kropkami, etykietka `#fffaf2` z żółtą kropką. W domu:
  `sloiki === "sloiki:miod"` → `honeyJars(1,45; 2 + SILL_TOP)` (lewy koniec parapetu chatki, przed doniczkami).
- **`globe(context, x, y)`** (x — środek, y — wieko skrzyni): podstawka `#8a5a3b`, nóżka `#a8743f`, kula `#6ec3f4`
  (r 0,24, środek y − 0,42), lądy `#7cc96a` i piaskowa wysepka `#f6e7c8` (przycięte do kuli), mosiężny półokrąg
  `#c9a14a` (r 0,3, łuk 0,6π–1,9π), połysk. W domu po meblach: `globus === "globus:swiat"` → `globe(skrzynia.x + 0,5;
skrzynia.y + 0,2)`.
- **`mapWallpaper(context, x, w, h)`** — wzór co 4 kafelki: 3 lądy `#cfe8a9` z jaśniejszym środkiem `#a6d38a`,
  czerwone przerywane trasy `#e8465a` (kreska 0,08 / 0,08), róża wiatrów (gwiazdka 4-ramienna `#fffaf2`, gdy ściana
  wyższa niż 2). `wallpaperPattern` rysuje ją dla `"tapeta:mapa"`, tło `WALLPAPERS["tapeta:mapa"] = "#cfe9f7"`.
- **`parasol(context, x, y, size = 1)`** (x — środek, y — dół drążka): drążek `#8a5a3b` (wys. 1,25 × size), kopuła
  z 6 klinów na przemian `#4d9de0` / `#fffaf2` (r 0,75 × size), falbanka z półkółek w odwrotnych kolorach, 3 złote
  frędzle, złota kulka na czubku, połysk. W Sowiogrodzie: `lawka-port === "lawka-port:parasol"` →
  `parasol(pomost.x + 1,5; pomost.y + 0,75; 0,85)` przed ławką (drążek stoi za ławką).
- **`violinVane(context, x, y)`** (x, y — szczyt dachu): pręt (wys. 0,8), krzyżyk z dwiema złotymi kulkami, smyczek
  `#8a5a3b` ze złotym grotem `#f4c542`, skrzypce — pudło z dwóch elips `#c98d5e` (0,13 × 0,1 i 0,11 × 0,085),
  otwór `#8a5a3b`, gryf `#3b2f4a`, ślimak; fioletowa nutka `#9b6ddb`. Na farmie: `wiatrowskaz === "wiatrowskaz:skrzypce"`
  → `violinVane(dom.x + dom.w / 2; dom.y + 0,14)`.
- **`noteBunting(context, x0, x1, y, sag = 0,3)`** — sznurek jak `bunting`, flagi-jaskółki (5 punktów, 0,24 × 0,22)
  na przemian `#3fae6a` / `#f4c542` z białą nutką (główka i laseczka). Na farmie zamiast `bunting`, gdy
  `choragiewki === "choragiewki:nutki"`.
- **`PAPER_LANTERNS = ["#ff7a9a", "#ff9d4d", "#b48ce0"]`**, **`paperLantern(context, x, y)`** (x, y — podstawa
  słupka): bambusowy słupek `#c9b26a` (wys. 0,62), wieszak, poświata `rgba(255, 214, 140, 0.2)`, okrągły lampion
  (środek x + 0,16; y − 0,46; 0,13 × 0,12) w kolorze `PAPER_LANTERNS[floor(x) % 3]` z dwoma żeberkami, złote denka,
  frędzel. Na farmie: latarenki `"latarenki:lampiony"` → `paperLantern` zamiast `lantern` (te same miejsca).
- **`orientalRug(context, x, y, w, h)`** — frędzle `#f6e7c8` na krótszych bokach (co 0,12), dywan `#b8434f`, wewnętrzna
  ramka i przerywana złota bordiura `#f4c542`, granatowy romb `#3d4a8a` (0,56 w × 0,6 h) ze złotym rombem w środku
  i bordową kropką, 4 kremowe gwiazdki w rogach. `rugPattern` rysuje go dla `"dywan:orientalny"`.

### 9zd.5. Atlas grafik i testy

- Atlas (`Uzyte_Grafiki`): ozdoby farmy i Sowiogrodu — dział „elementy farmy” (`farma:ozdoba:lawka:krysztalowa`
  11097, `rabatka:lawenda` 11098, `wiatrowskaz:skrzypce` 11099, `choragiewki:nutki` 11100, `latarenki:lampiony` 11101,
  `lawka-port:parasol` 11102), ozdoby domu — dział „wnętrza” (`lampa:gornicza` 12537, `sloiki:miod` 12538,
  `tapeta:mapa` 12539, `globus:swiat` 12540, `dywan:orientalny` 12541; nowe kadry `sloiki` i `globus`), ikonka
  `farma:przyjazn:obrazek` 14514. Opis „kiedy”: „Po zakupie na kramie {gościa} na Placu wędrowców (można ją schować
  w Przytulnym Gniazdku).”
- `tests/unit/farma-ozdoby-wedrowcow.test.mjs` (nowy, 6 testów): katalog (11 ozdób, gość, cena 400–1200, podpowiedź,
  nowe sloty); Gniazdko (widać bez ceny, `nie-na-sprzedaz`, potem „Ustaw” / „Zdejmij”); kram (własne ozdoby każdego
  gościa na końcu listy, Gabrysia + 2 innych — ten sam wybór w obu dniach wizyty, w kolejnych wizytach różne); zakup
  (Dziupaki, `stats.spent`, od razu stoi, `juz-jest`, `zablokowane` dla ozdoby spoza kramu, `za-malo-dziupakow`,
  zapis); każda ozdoba rysuje się bez NaN i zmienia rysunek farmy, domu albo Sowiogrodu; ikonka `frameIcon`.
- `farma-kramy.test.mjs` — towar P5b-1 sprawdzany bez ozdób (`goodsOn`); `farma-ozdoby.test.mjs` — co najmniej 10
  ozdób `wedrowiec`, Przytulność ozdób wędrowców w nowych slotach domu — najwyżej 2.
- E2E `farma-przyjaznie.spec.js` (+1 test): kram Wiesława — nagłówek ozdób, „900 Dziupaków · na farmie”, „Kup” →
  „Masz”, kryształowa ławka w zapisie (`decor.lawka`), w Gniazdku podpowiedź u ozdoby Aurory.

### 9zd.6. Odstępstwa od Analizy 9

- Ul-domek (Bazyli) i pozytywka (Fryderyk) z tabeli rozdz. 10.7 są wyjątkowymi nagrodami za 10 kwiatków (`bazyli-ul`,
  `fryderyk-pozytywka` — P5c), więc na kramach zamiast nich: Rabatka lawendy z pszczołami (Bazyli) i Chorągiewki
  z nutkami (Fryderyk). Parasol Aurory stoi nad ławką w porcie (`lawka-port:parasol`), mapa świata jest tapetą.
- Ceny tylko w Dziupakach (bez „rzadkich łupów”) — łupy kupuje się i sprzedaje na kramach Wiesława i Gabrysi.
- W Gniazdku ozdoby wędrowców widać od razu (z podpowiedzią), a nie dopiero po zakupie — jak nagrody z wypraw.

## 9ze. Nagrody za przyjaźń z gośćmi za 4 / 6 / 8 kwiatków (etap P5c-1 etapu 3, 2026-12-07)

Analiza 9, rozdz. 10.7 („Nagrody: 2 — list z prezentem, 4 — zniżka u gościa, 6 — gość odkłada dla Sówki unikatową
ozdobę, 8 — przyjeżdża częściej, 10 — wyjątkowa ozdoba tylko dla przyjaciół”). Nagrody gości (`VISITORS[who].rewards`
z P5a: `4: { kind: "znizka-kram", percent: 10 }`, `6: { kind: "odklada" }`, `8: { kind: "czesciej" }`) przychodzą
od P5c-1 listem rano, jak nagrody mieszkańców (P4a); za 10 kwiatków (`unique`) — od P5c-2 (rozdz. 9zf). Przyjaźń gości nie
maleje (P5a), więc raz dostana nagroda działa na zawsze.

### 9ze.1. Listy (`sim/friends.js`, `data/dialogues.js`, `ui/texts.js`)

- `LETTER_KINDS` = `["list", "znizka", "prosby", "odwiedziny", "znizka-kram", "odklada", "czesciej"]` — trzy nowe
  rodzaje przychodzą listem (`rewardsDue` → `friendLetters` → zdarzenie `friendLetter`, zapis `${who}:${próg}`
  w `friends[who].got`).
- `friendLetters` — rodzaj **`odklada`**: pierwsza (w kolejności `DECOR`) ozdoba `source: "wedrowiec"` gościa
  (`visitor === who`), której nie ma w `state.decor.owned` → `giveUniqueDecor(state, key)` i `event.decor = key`.
  Gdy Sówka ma już wszystkie ozdoby gościa — w kopercie prezent jak za 2 kwiatki (`FRIENDS[who].rewards[2].items`,
  przez `letterItems` → `event.items`, `event.where`).
- `giveUniqueDecor(state, key)` (od P4b-2b) — dopisuje do posiadanych i **od razu stawia ozdobę na każdym pustym
  miejscu** (wcześniej tylko na farmie); zajętego miejsca nie zmienia, miejsca do spania (`slot: "spanie"`) — nigdy.
- `data/dialogues.js`, `VISITOR_LETTERS` — dla każdego z 5 gości listy **4** (`text` + `gain`), **6** (`text`)
  i **8** (`text` + `gain`). Pomocnicze: `kramGain(dopełniacz, co)` → „Od dziś: 10% taniej na kramie {dopełniacz}
  ({co}).” (Wiesław — „ruda, kryształy i ozdoby”, Bazyli — „miód, nasiona i ozdoby”, Aurora — „nasiona i ozdoby”,
  Fryderyk — „koncert na polu i ozdoby”); Gabrysia: „Od dziś u Sroki Gabrysi: kryształy i zamkowe skarby skupuje
  o 10% drożej, a ozdoby sprzedaje 10% taniej.”; `oftenGain(imię)` → „Od dziś: {imię} czasem wpada na Plac wędrowców
  na dodatkowy dzień — wypatruj w Poranku i w kalendarzu.” Treści listów — bez emoji, w głosie gościa (np. Wiesław 6:
  „Kochana Sówko! Odłożyłem dla Ciebie coś z mojego wózka — nikomu innemu tego nie sprzedam. Przyjaciołom się nie
  odmawia!”).
- `ui/texts.js`, `friendLetterCards` — gdy list nie ma własnego `gain`, a zdarzenie ma `decor`: **`decorGain(key)`**
  → „{nazwa} — {miejsce małą literą z `DECOR_PLACES`}! Zmienisz to w Przytulnym Gniazdku.” (np. „Kryształowa ławka —
  na farmie! …”).

### 9ze.2. Zniżka na kramie (`sim/kram.js`, `ui/friends.js`)

- **`kramPerk(state, who)`** → `VISITORS[who].rewards[4].percent` (10), gdy `friends[who].got` zawiera `${who}:4`,
  inaczej 0.
- `cheaper(price, percent)` = `max(1, round(price × (100 − percent) / 100))`; `withPerk(offer, percent)` — przy
  zniżce i cenie > 0 zwraca kopię z `price` po zniżce i **`full`** (cena bez zniżki).
- `kramOffers(state)` — towar, koncert i ozdoby przez `withPerk`; oferty skupu Gabrysi (`kind: "sell"`) odwrotnie:
  `price = ceil(price × (100 + percent) / 100)` i `full`. `kramBuy`, `kramSell`, `concert` i `kramBuyDecor` biorą
  cenę z `kramOffers`, więc płaci się (i dostaje) już po zniżce.
- `ui/friends.js` — **`kramPrice(offer)`** → „630 Dziupaków (zamiast 700)” przy `full`, inaczej „700 Dziupaków”
  (towar, koncert, ozdoby); skup: „… za sztukę (więcej dla przyjaciół) · masz: …”. Pod „Masz: …” notka
  `p.farma-note.farma-kram-perk` z ikonką `flowerIcon()`: „Dla przyjaciół: wszystko 10% taniej.” albo u Gabrysi
  „Dla przyjaciół: skupuje o 10% drożej, a ozdoby sprzedaje 10% taniej.”

### 9ze.3. Wizyty „na dodatek” (`data/visitors.js`, `sim/visitors.js`)

- `VISITOR_EXTRA = { gap: 3 }` — najmniejsza liczba wolnych dni między dwiema zwykłymi wizytami, w którą wpada gość
  „na dodatek”.
- **`oftenGuests(state)`** — goście z `${who}:8` w `friends[who].got` (czyta zapis wprost — bez importu
  `sim/friends.js`, który sam importuje `sim/visitors.js`).
- **`extraVisits(seed, fromDay, toDay, often)`** — czysta funkcja: dla każdej pary kolejnych zwykłych wizyt
  (`before`, `after` z `planUntil`) dzień `before.to + 2` (drugi wolny dzień), gdy wolnych dni jest co najmniej
  `VISITOR_EXTRA.gap` (więc dzień przed i po dodatkowej wizycie jest wolny) i nie jest to festyn. Kandydaci — `often`
  bez `before.who` i `after.who` (nikt dwa dni z rzędu); wybór: kolejność `VISITOR_IDS` obrócona o
  `createRng("farma:<seed>:wedrowcy:extra:<dzień>").int(0, 4)` i pierwszy kandydat z tej kolejności (dzięki temu,
  gdy nagrodę dostaje drugi gość, dni pierwszego zostają dniami dodatkowej wizyty). → `[{ who, from: dzień, to: dzień,
extra: true }]`. Zwykły plan (`visitOn`, `visitsBetween`, `nextVisitOf`, `firstVisitOf`) się nie zmienia.
- Plan farmy (zwykłe + dodatkowe): **`visitsFor(state, from, to)`** (po kolei), **`visitFor(state, day)`** (zwykła
  albo dodatkowa trwająca w dniu), **`upcomingFor(state, day, limit = 3)`**, **`nextVisitFor(state, who, day)`**;
  `visitorOn(state, day)` idzie przez `visitFor` — gość i wóz na placu, rozmowa, prezenty i kram działają w dniu
  dodatkowej wizyty jak zwykle (kram — nowa wizyta, `kramState` z `from` = ten dzień).
- Użycia: `sim/kram.js` (`visitFor`), `ui/texts.js` (`wandererLines`, `nextVisitorsText`), `ui/sheets.js`
  (kalendarz — `visitsFor`), `ui/friends.js` (`wandererText` — `nextVisitFor`), `main.js` (`window.SowiaFarma.visits`
  — `visitsFor`, oferty z polem `extra`).
- Teksty: Poranek — `when: "dodatek"`: „Na Placu wędrowców jest {imię} — tylko dziś, specjalnie dla Ciebie!
  Porozmawiaj i zajrzyj na kram.”, dzień wcześniej „Jutro na Plac wędrowców przyjeżdża {imię} — na jeden dzień,
  specjalnie dla Ciebie.”; kalendarz — „{imię} — tylko dziś” / „za 5 dni (dzień 33)”; rozmowa, kram i księga —
  „Na Placu wędrowców: tylko dziś — specjalnie dla Ciebie.” / „Przyjedzie na Plac wędrowców za 5 dni (dzień 33, na
  jeden dzień).”

### 9ze.4. Testy

- `tests/unit/farma-wedrowcy-nagrody.test.mjs` (nowy, 5 testów): listy 4 / 6 / 8 (treść bez emoji, „Od dziś” przy 4
  i 8, za 10 — nic); odłożona ozdoba (pierwsza nieposiadana, stoi od razu, zajęte miejsce zostaje, potem prezent jak
  za 2); zniżka (towar, koncert, ozdoby 10% taniej z `full`, skup Gabrysi 10% drożej, zakup po zniżce); wizyty na
  dodatek (jeden dzień, wolne dni przed i po, bez festynu, zwykły plan bez zmian, ten sam kalendarz w świeżym module,
  z dwoma gośćmi — dni pierwszego zostają); teksty (Poranek, kalendarz, księga).
- `tests/unit/farma-wedrowcy.test.mjs` — test nagród P5a: od P5c-1 listy 2 / 4 / 6 / 8, za 10 czeka.
- E2E `farma-przyjaznie.spec.js` (+1 test): 40 płatków z Wiesławem → rano listy 4 / 6 / 8 („Od dziś: 10% taniej…”,
  „Kryształowa ławka — na farmie!…”), ławka stoi; dzień wizyty na dodatek — Poranek „tylko dziś”, kram z notką
  „Dla przyjaciół…”, „630 Dziupaków (zamiast 700)”, zakup latarni za 630, zapis w bazie.

### 9ze.5. Odstępstwa od Analizy 9

- „Zniżka u gościa” — 10% na wszystko na kramie (jak zniżki mieszkańców z P4a); u Gabrysi, która głównie skupuje —
  także wyższe ceny skupu.
- „Przyjeżdża częściej” — zwykły kalendarz zostaje (nikt nie traci wizyt innych gości), a gość z nagrodą wpada
  dodatkowo na jeden dzień w dłuższe przerwy.

## 9zf. Wyjątkowe ozdoby gości za 10 kwiatków (etap P5c-2 etapu 3, 2026-12-08)

Analiza 9, rozdz. 10.7 („10 — wyjątkowa ozdoba tylko dla przyjaciół”). Każdy wędrowny gość za 10 kwiatków przysyła
list z ozdobą, której nie da się kupić. Działa jak ozdoby z P4b-2b (złota konewka): `kind: "wyjatkowa"`, nagroda
w `UNIQUE_READY`, ozdoba w `UNIQUE_DECOR`, po liście — w `state.decor.owned` i od razu na swoim (nowym, pustym)
miejscu; zostaje na zawsze (przyjaźń gości i tak nie maleje).

### 9zf.1. Dane (`data/items.js`, `data/friends.js`, `data/visitors.js`, `data/dialogues.js`)

- `DECOR` — 5 ozdób na końcu katalogu, każda `price: null`, `source: "przyjazn"`, `friend` (gość), `hint`
  „10 kwiatków przyjaźni z {narzędnik}” („ze Świerszczem Fryderykiem”, „ze Sroką Gabrysią”):

  | Klucz                   | `name`                       | `slot`        | `place` | `cozy` | `friend`   | `unique` (nagroda)   |
  | ----------------------- | ---------------------------- | ------------- | ------- | -----: | ---------- | -------------------- |
  | `wozek-kreta:krysztaly` | Wózek Kreta z kryształami    | `wozek-kreta` | `farma` |      0 | `wieslaw`  | `wieslaw-wozek`      |
  | `ul:zloty`              | Złoty ul-domek z pszczołami  | `ul`          | `farma` |      0 | `bazyli`   | `bazyli-ul`          |
  | `balon:aurora`          | Balon podróżniczki nad farmą | `balon`       | `farma` |      0 | `aurora`   | `aurora-balon`       |
  | `pozytywka:sowka`       | Pozytywka z tańczącą sówką   | `pozytywka`   | (dom)   |      3 | `fryderyk` | `fryderyk-pozytywka` |
  | `gniazdo:sroki`         | Błyszczące gniazdo sroki     | `gniazdo`     | `farma` |      0 | `gabrysia` | `gabrysia-gniazdo`   |

- `DECOR_SLOTS` — 5 nowych miejsc po `"globus"`: `"wozek-kreta"`, `"ul"`, `"balon"`, `"pozytywka"`, `"gniazdo"`
  (nowa farma — `null`; zapis i klucz tła z pamięci obejmują je same).
- `UNIQUE_READY` — dopisane `wieslaw-wozek`, `bazyli-ul`, `aurora-balon`, `fryderyk-pozytywka`, `gabrysia-gniazdo`;
  `UNIQUE_DECOR` — nagroda → klucz ozdoby (tabela). `VISITOR_UNIQUE_REWARDS["wieslaw-wozek"]` = „Wózek Kreta
  z kryształami” (ta sama nazwa w księdze i w Gniazdku).
- `VISITOR_LETTERS[who][10]` — `text` w głosie gościa i `gain` zaczynający się nazwą ozdoby, np. „Wózek Kreta
  z kryształami stoi na dole farmy, między drzewami (ozdobę zmienisz w Przytulnym Gniazdku).”, „Pozytywka z tańczącą
  sówką stoi na parapecie w chatce (+3 Przytulności; zmienisz ją w Przytulnym Gniazdku).”

### 9zf.2. Logika

Bez nowych funkcji: `friendLetters` (rodzaj `wyjatkowa` z `UNIQUE_DECOR`) woła `giveUniqueDecor` (od P5c-1 stawia
ozdobę na każdym pustym miejscu poza `spanie`), `restoreUniqueDecor` przy wczytaniu zapisu oddaje ozdobę, gdyby
zginęła z `owned`, Gniazdko (`shopOffers`) pokazuje ją od początku bez ceny z podpowiedzią (`rewardHint` → `hint`),
a `setDecor` bez listu odmawia. Księga — `perksText` z `UNIQUE_REWARDS`.

### 9zf.3. Rysunki (`render/art/decor.js`, `render/ground.js`, `render/interior.js`)

Sekcja „Etap 3 (P5c-2)” w `render/art/decor.js` (jednostki kafelka, kontur `#3b2f4a`, `LINE` 0,034, białe połyski;
`decor.js` importuje teraz także `stalk` z `kit.js`):

- **`moleCart(context, x, y)`** (x, y — środek, dół kół): cień (0,62 × 0,09); dyszel `stalk` `#a8743f` (x − 0,42;
  y − 0,3 → x − 0,8; y − 0,18) z podpórką `#8a5a3b`; z tyłu słupek `#8a5a3b` (x + 0,36, wys. 0,62) z hakiem,
  poświata `rgba(255, 200, 100, 0.25)` (r 0,22) i latarenka (szybka `#fff3a8` 0,14 × 0,18, płomyk `#ff9d4d`, daszek
  i dno `#c9a14a`); kryształy: `crystalCluster(x − 0,16; y − 0,5; 0,36)`, `crystalShard` `CRYSTALS[3]` i `CRYSTALS[2]`;
  skrzynia `#c98d5e` (0,96 × 0,34) z listwą i okuciami `#8a93a6`; koła `#8a5a3b` (r 0,14) z piastą `#c9a14a`; kilof
  (trzonek `#a8743f`, ostrze `#c9c3d3`) oparty o prawe koło; biała iskierka.
  Na farmie: `"wozek-kreta:krysztaly"` → `moleCart(18,5; 23,88)` (dół farmy między drzewami 16,24 i 20,22).
- **`goldenHive(context, x, y)`** (x, y — środek, dół nóżek): nóżki `#8a5a3b`, podstawka `#a8743f`, korpus `#f4c542`
  (0,52 × 0,4) z dwoma paskami, daszek `#e0a92e` (trójkąt do y − 0,86) z kulką, wylot `#3b2f4a` z deseczką `#c98d5e`,
  sześciokątny plaster `#fff3a8` (r 0,07), trzy pszczółki `bee`. Na farmie: `"ul:zloty"` → `goldenHive(24,55;
fenceY + 1,92)` (pod płotem w prawym rogu, nad beczką; do 2026-12-13 — x 20,55, przesunięty o 4 razem z beczką, R1).
- **`travelBalloon(context, x, y)`** (x, y — dół kosza): powłoka z dwóch krzywych Béziera (szer. ok. 1,0, wierzch
  y − 1,55), przycięta i wypełniona 5 pionowymi pasami `#b48ce0` / `#fffaf2` / `#8fd3ff` / `#fffaf2` / `#b48ce0`,
  obrys; złota obręcz `#c9a14a`, połysk; linki; kosz `#c98d5e` (0,4 × 0,28) z wiklinowymi kreskami, dwa worki
  `#e8d2a8`, czerwona chorągiewka `#e8465a`. Na farmie: `"balon:aurora"` → `travelBalloon(16,2; 2,35)` (nad lasem,
  rysowany po drzewach lasu).
- **`musicBox(context, x, y)`** (x — środek, y — deska parapetu): skrzyneczka `#c98d5e` (0,48 × 0,24), wieczko
  `#a8743f`, złote okucia `#f4c542`, fioletowa nutka `#9b6ddb` z przodu, korbka z prawej, złota obrotowa podstawka,
  sówka-baletnica (spódniczka `#ffc2d2`, tułów `#b07a52`, brzuszek `#f6e7c8`, oczka, dziobek `#f59e3b`, skrzydełka
  w górę), dwie nutki w powietrzu. W domu: `"pozytywka:sowka"` → `musicBox(6,2; 2 + SILL_TOP)` (prawy koniec
  parapetu chatki, za doniczkami).
- **`magpieNest(context, x, y)`** (x, y — środek, dół gniazda): skarby (kryształek `CRYSTALS[0]`, złota moneta
  `#f4c542`, pierścionek — obręcz `#c6a6ff`, czerwony koralik `#e8465a`), miseczka z gałązek `#a8743f` (dwie krzywe)
  z ciemniejszymi gałązkami i dwiema wystającymi, dwie białe iskierki. Na farmie: `"gniazdo:sroki"` →
  `magpieNest(drzewo.x + 0,62; drzewo.y + 0,42)` dla drzewa (17, 15) przy szklarni (rysowane po drzewach).

### 9zf.4. Atlas grafik i testy

- Atlas: dział „elementy farmy” — `farma:ozdoba:wozek-kreta:krysztaly` 11103, `ul:zloty` 11104, `balon:aurora` 11105,
  `gniazdo:sroki` 11106 (opis „kiedy”: „Na farmie po liście z nagrodą za 10 kwiatków przyjaźni z …”); dział
  „wnętrza” — `pozytywka:sowka` 12542 (nowy kadr `pozytywka`, opis „W chatce po liście z nagrodą za …”).
- `tests/unit/farma-wedrowcy-ozdoby-10.test.mjs` (nowy, 4 testy): dane (nagroda, `UNIQUE_READY`, `UNIQUE_DECOR`,
  `friend`, bez ceny, miejsce, nazwa jak w księdze, podpowiedź, własny nowy slot, list bez emoji zaczynający się
  nazwą); Gniazdko (widać od początku, bez listu nie da się ustawić); list za 10 (ozdoba w posiadanych i od razu
  stoi, księga, karta, raz na grę, schowanie i zapis, powrót do `owned` przy wczytaniu); rysunki bez NaN, zmieniają
  farmę albo chatkę, każdy z konturem.
- Zmienione: `farma-nagrody-10` (lista `UNIQUE_READY`), `farma-nagrody-10-ozdoby` (`UNIQUE_DECOR`, podpowiedź
  „z”/„ze”, 7 ozdób za przyjaźń w Gniazdku), `farma-ozdoby` (Przytulność wyjątkowej nagrody w nowym miejscu chatki —
  najwyżej 3), `farma-wedrowcy` i `farma-wedrowcy-nagrody` (listy za 2–10, nic nie czeka).
- E2E `farma-przyjaznie.spec.js` (+1 test): 50 płatków z Fryderykiem i Bazylim → rano listy za 10, pozytywka
  i złoty ul w zapisie, księga, Gniazdko „Masz”.

## 9zg. Przyjaźnie w Sowiej Akademii, Rekordach, Galerii i „Jak grać?” (etap P6 etapu 3, 2026-12-08)

Analiza 9, rozdz. 10.9 (P6). Przyjaźnie trafiają do wspólnych części Sowiego Świata — tak jak kopalnia w K9: stan farmy
idzie w podsumowaniu (`summaryOf` → `profil.records.farma`) i w zdarzeniu postępu (`EVENTS.IDLE`) do Sowiej Akademii.

### 9zg.1. Podsumowanie (`sim/friends.js`, `state.js`)

- **`TOWN_FRIEND_FLOWERS = 6`** (eksport `sim/friends.js`) — tyle kwiatków u każdego mieszkańca daje osiągnięcie
  „Przyjaciółka całego miasteczka”.
- **`friendsSummary(state)`** ma dwa nowe pola: **`town`** — liczba mieszkańców Sowiogrodu (`FRIEND_IDS`, 12 osób —
  bez wędrownych gości) z `bestFlowersOf ≥ TOWN_FRIEND_FLOWERS` (najlepsza przyjaźń — spadek nie zabiera), oraz
  **`bells`** — `goatBells(state).length` (dzwoneczki kózek, które już przyszły listem za 10 kwiatków; P4b-2b).
  Pozostałe pola bez zmian: `friends` (osoby z 10 kwiatkami — także goście), `known`, `leaves`, `petals` (obecne),
  `gifts` (suma `friends[id].gifts` u wszystkich osób).
- **`summaryOf(state)`** (podsumowanie do profilu) dopisuje `town` i `bells` (obok `friends`, `leaves`, `petals`,
  `gifts` z P1).

### 9zg.2. Postęp do Akademii (`main.js` → `shared/meta/academy.js`)

- `reportProgress` dokłada do zdarzenia `EVENTS.IDLE` pola **`friends`, `town`, `petals`, `gifts`, `bells`**
  z `summaryOf` (stan farmy). Liczniki przyrostów (`counters` — plony, sprzedaż, szkodniki, zamówienia) bez zmian.
- `academyCalls` dla `farma` (tryb domyślny „max” — najwyższy stan, więc przyjaźnie i prezenty sprzed P6 liczą się od
  razu): `farmaFriends` ← `friends`, `farmaTown` ← `town`, `farmaPetals` ← `petals`, `farmaGifts` ← `gifts`,
  `farmaBells` ← `bells`. Starsze zdarzenie bez tych pól nie daje wpisów (`push` pomija wartości nieliczbowe).
- **Zadanie dnia** `farma-gifts`: `metric: "farmaGifts"`, `type: "delta"` (przyrost od rana — `baseline` z metryki
  przy losowaniu zadań), `target: 2`, „Daj prezent dwóm przyjaciołom w Sowiej Farmie” (każdej osobie można dać prezent
  raz dziennie, więc 2 prezenty = 2 osoby).
- **Osiągnięcia** (po „Kolekcjonerce”): **Dusza towarzystwa** (`dusza-towarzystwa`, `[["farmaFriends", 3]]`, 120 XP,
  12 piórek — „Zaprzyjaźnij się na 10 kwiatków z 3 osobami w Sowiej Farmie.”) i **Przyjaciółka całego miasteczka**
  (`przyjaciolka-miasteczka`, `[["farmaTown", 12]]` — 12 = `FRIEND_IDS.length`, pilnuje test; 150 XP, 15 piórek —
  „Zbierz co najmniej 6 kwiatków przyjaźni u każdego z 12 mieszkańców Sowiogrodu (Sowia Farma).”).
- **Ikonki osiągnięć bez emoji:** nowy moduł `shared/meta/achievement-icons.js` — `ACHIEVEMENT_ICONS` (tekst SVG,
  `viewBox="0 0 32 32"`, klasa `menu-achievement-icon`, kontur `#3b2f4a`) i `ACHIEVEMENT_ICON_IDS`; pole `icon`
  osiągnięcia to ten tekst (wstawiany do wiersza listy osiągnięć w zakładce „Sowa”). Szczegóły rysunków — główne
  `docs/Documentation.md` (Sowia Akademia).

### 9zg.3. Rekordy, Galeria, Dziupla, „Jak grać?” (wspólne części)

- **Rekordy** (`shared/menu/owl-tab.js`, `RECORDS.farma`): na końcu `["friends", "Przyjaciele (10 kwiatków)"]`
  i `["gifts", "Podarowane prezenty"]`.
- **Galeria Sów** (`shared/owl-gallery.js`): `owl-70` „Przytulone sóweczki” (`sowa-70-przytulone-soweczki.jpg`, Pexels
  5880971, `[["farmaFriends", 1]]` — „Zaprzyjaźnij się z kimś na 10 kwiatków w Sowiej Farmie.”) i `owl-71` „Sąsiadki
  z dziupli” (`sowa-71-sasiadki-z-dziupli.jpg`, Pexels 19405034, `[["farmaGifts", 30]]` — „Daj 30 prezentów
  przyjaciołom w Sowiej Farmie.”); oba `kind: "sowa"`, miniatury WebP 400 i 600 px (`scripts/make-thumbs.cjs`).
- **Sowia Dziupla** (`shared/dziupla/items.js`): ozdoba sufitu **`sufit:dzwoneczki`** „Zawieszka z dzwoneczkami kózek”
  — `goals: [["farmaBells", 1]]` („Zaprzyjaźnij się z kózką na 10 kwiatków w Sowiej Farmie”); jak inne ozdoby z gier —
  bez rysunku do etapu D5 (naklejka „Wkrótce” w Dekoratorze). To „zawieszka w Dziupli” odłożona w P4b-2b (rozdz. 9z.5).
- **„Jak grać?”** (`shared/meta/guides-data.js`): 10. karta Farmy `przyjaciele` „Przyjaciele i prezenty” (rozmowa —
  płatek raz dziennie, 5 płatków = kwiatek, 10 kwiatków, prezent raz dziennie, ulubione i urodziny, listy przy 2–10
  kwiatkach, Plac wędrowców; wskazówka: mapa → „Przyjaciele”, spadek po tygodniu bez prezentu), `sprite:
"sowa-radosc"`, `gesture: "tap"`.

### 9zg.4. Testy

- `tests/unit/farma-akademia.test.mjs` (+3 testy): podsumowanie (`friends`, `town` tylko mieszkańcy i najlepsza
  przyjaźń, `gifts`, `bells`); metryki (tryb „max”, stare zdarzenie bez wpisów), zadanie `farma-gifts`, osiągnięcia
  (progi, 12 = `FRIEND_IDS`, ikonki SVG z konturem i błyskiem, bez emoji, zdobycie w `createAcademyState`); Dziupla
  (`sufit:dzwoneczki`, „Wkrótce”, odblokowanie od 1 dzwoneczka), Rekordy, Galeria i 10. karta „Jak grać?”.
- Zmienione: `academy.test.mjs` (pola P6 w zdarzeniu; test zadania dnia szuka w tygodniu dnia z zadaniem „max” — od P6
  pula poniedziałku testu ma same zadania „delta”), `owl-gallery.test.mjs` (71 zdjęć, 48 sów, cele owl-70/71,
  142 miniatury, limit siatki wciąż 1,3 MB), `meta.test.mjs` (Farma do 10 kart).
- E2E: `farma-przyjaznie.spec.js` (+1 test — 3 przyjaciół i Sprężynka po 50 płatków, 2 prezenty, sen z listem
  dzwoneczka → profil: Rekordy `friends` 4, `gifts` 2, `town` 4, `bells` 1, metryki Akademii i „Dusza towarzystwa”);
  `menu.spec.js` (24 osiągnięcia, ikonki SVG nowych osiągnięć 12–32 px, 20 demonstracji gestów — 7 w Farmie, karta
  „Przyjaciele i prezenty”).

## 9zh. Sowie Drzewko — logika (etap P7 etapu 3, 2026-12-08)

Analiza 9, rozdz. 10.6 i 10.9 (P7). Drzewko rozwoju Sówki za **listki przyjaźni**: logika, zapis i wzmocnienia
wyprawy oraz farmy. **Bez interfejsu** — drzewko w Sowim Domu, arkusz, przycisk w Przedsionku i listy z listkami to
etap P8; do tego czasu `state.tree.buds` jest w grze zawsze puste (pąków nie da się rozwinąć), więc rozgrywka się nie
zmienia, a puste drzewko można bezpiecznie zapisywać w bazie.

### 9zh.1. Dane (`data/tree.js` — nowy plik, bez importów)

- **`BRANCHES`** (kolejność = `BRANCH_IDS`): `korzenie` „Korzenie — Wytrwałość” (`keeper: "klementyna"`), `pien`
  „Pień — Walka” (`bogna`), `wojowniczka` „Konar Wojowniczki” (`cls: "wojowniczka"`), `czarodziejka` „Konar
  Czarodziejki”, `poszukiwaczka` „Konar Poszukiwaczki skarbów”, `korona` „Korona — Skarby” (`henio`), `farma` „Gałązka
  Farmy” (`flora`). `keeper` — opiekun z Sowiogrodu (podpowiedzi w arkuszu — P8), `cls` — konar działa tylko tą klasą.
- **`BUDS`** — 28 pąków `bud(id, branch, name, text, cost, effect, extra)` → zamrożony obiekt `{ id, branch, name, text,
cost, effect, requires: null, friend: null, …extra }`. `cost` — listki (1–4), `requires` — pąk, który musi być już
  rozwinięty (zawsze z tej samej gałęzi i wcześniej w `BUD_IDS`), `friend` — `[osoba, kwiatki]` (pąk specjalny):

| id                   | gałąź         | nazwa               | listki | efekt            | warunek              | tekst                                                          |
| -------------------- | ------------- | ------------------- | ------ | ---------------- | -------------------- | -------------------------------------------------------------- |
| `korzenie-1`         | korzenie      | Mocne korzenie      | 1      | `hp 1`           | —                    | +½ serduszka na wyprawach.                                     |
| `korzenie-2`         | korzenie      | Głębokie korzenie   | 2      | `hp 1`           | po `korzenie-1`      | Jeszcze +½ serduszka.                                          |
| `korzenie-3`         | korzenie      | Najgłębsze korzenie | 3      | `hp 1`           | po `korzenie-2`      | Jeszcze +½ serduszka.                                          |
| `korzenie-mikstura`  | korzenie      | Ziołowa mikstura    | 2      | `potion 1`       | po `korzenie-1`      | Mikstury leczą o ½ serduszka więcej.                           |
| `korzenie-kieszonki` | korzenie      | Pewne kieszonki     | 3      | `keep 0.15`      | po `korzenie-2`      | Po omdleniu zostaje więcej łupów (65% zamiast połowy).         |
| `kozi-spryt`         | korzenie      | Kozi spryt          | 2      | `goat 2`         | 10 kwiatków u Tarczy | Kózka w wydarzeniu z pająkami ma +1 serduszko.                 |
| `pien-1`             | pien          | Silny pień          | 1      | `damage 0.1`     | —                    | Obrażenia +10%.                                                |
| `pien-2`             | pien          | Gruby pień          | 2      | `damage 0.1`     | po `pien-1`          | Obrażenia jeszcze +10%.                                        |
| `pien-3`             | pien          | Dębowy pień         | 3      | `damage 0.1`     | po `pien-2`          | Obrażenia jeszcze +10%.                                        |
| `pien-oddech`        | pien          | Spokojny oddech     | 2      | `cooldown 0.1`   | po `pien-1`          | Umiejętność odnawia się o 10% szybciej.                        |
| `pien-skrzydla`      | pien          | Zwinne skrzydła     | 2      | `speed 0.1`      | po `pien-1`          | Szybszy lot — łatwiej uciec przed świecącą ćmą.                |
| `lekcja-bogny`       | pien          | Lekcja Bogny        | 2      | `damage 0.1`     | 6 kwiatków u Bogny   | Obrażenia jeszcze +10% — kozie sztuczki z Kuźni.               |
| `woj-skorupka`       | wojowniczka   | Twarda skorupka     | 3      | `firstHitFree 1` | —                    | Pierwszy cios na każdym poziomie nie boli.                     |
| `woj-serce`          | wojowniczka   | Lwie serce          | 2      | `hp 1`           | —                    | +½ serduszka Wojowniczce.                                      |
| `woj-huragan`        | wojowniczka   | Szeroki huragan     | 2      | `radius 0.5`     | —                    | Huragan skrzydeł sięga o pół kafelka dalej.                    |
| `czar-odbicie`       | czarodziejka  | Odbita gwiazdka     | 3      | `bounce 1`       | —                    | Gwiazdka odbija się raz od ściany.                             |
| `czar-gwiazdki`      | czarodziejka  | Gęsty deszcz        | 2      | `stars 1`        | —                    | Gwiezdny deszcz ma o 1 gwiazdkę więcej.                        |
| `czar-zasieg`        | czarodziejka  | Daleki błysk        | 2      | `range 1`        | —                    | Różdżka sięga o 1 kafelek dalej.                               |
| `posz-bicz`          | poszukiwaczka | Długi bicz          | 3      | `pull 4`         | —                    | Bicz przyciąga łupy z 4 kafelków.                              |
| `posz-nosek`         | poszukiwaczka | Czuły nosek         | 3      | `perLevel 1`     | —                    | Nosek do skarbów działa dwa razy na poziom.                    |
| `posz-kieszen`       | poszukiwaczka | Kieszeń na skarby   | 2      | `loot 0.1`       | —                    | Łupy z wyprawy +10%.                                           |
| `korona-ruda`        | korona        | Bogate żyły         | 2      | `ore 1`          | —                    | Kamienie z rudą dają +1 rudy.                                  |
| `korona-skrzynki`    | korona        | Szczęśliwa korona   | 2      | `chest 0.15`     | po `korona-ruda`     | Częściej skrzynki na poziomach.                                |
| `korona-kret`        | korona        | Znajomy Kreta       | 2      | `merchant 0.2`   | po `korona-ruda`     | Kret Wiesław w kopalni sprzedaje o 20% taniej.                 |
| `korona-iskierka`    | korona        | Czwarta Iskierka    | 4      | `sparks 1`       | po `korona-skrzynki` | Przy Iskierkach wyprawy wybierasz z czterech zamiast z trzech. |
| `farma-konewka`      | farma         | Pojemna konewka     | 1      | `can 5`          | —                    | Konewka mieści o 5 porcji wody więcej.                         |
| `farma-skrzynka`     | farma         | Uczciwa skrzynka    | 2      | `box 0.03`       | po `farma-konewka`   | Skrzynka sprzedaży płaci o 3% więcej.                          |
| `farma-nasiona`      | farma         | Wietrzna gałązka    | 2      | `wind 1`         | po `farma-konewka`   | Przy wietrze o 1 dzikie nasiono więcej.                        |

- **`TREE_LIMITS`** — sufity wzmocnień (całe drzewko jednej klasy ich nie przekracza, a każdy osiąga któraś klasa —
  test): `hp 4` (połówki serduszka), `damage 0.4`, `potion 1`, `keep 0.15`, `goat 2`, `cooldown 0.1`, `speed 0.1`,
  `firstHitFree 1`, `bounce 1`, `radius 0.5`, `stars 1`, `range 1`, `pull 4`, `perLevel 1`, `loot 0.1`, `ore 1`,
  `chest 0.15`, `merchant 0.2`, `sparks 1`, `can 5`, `box 0.03`, `wind 1`.
- **`budWorksFor(id, cls)`** — pąk istnieje, a jego gałąź nie ma `cls` albo ma tę klasę (`cls = null` — tylko pąki
  bez konaru klasy, np. na farmie).
- **`treeBoosts(buds = [], cls = null)`** → obiekt z wszystkimi kluczami `TREE_LIMITS` (zera), do którego dodaje
  efekty pąków z listy (bez powtórek, nieznane i niedziałające tą klasą pomijane); `pull` — największy, nie suma.
- **`farmBoosts(state)`** = `treeBoosts(state?.tree?.buds, null)` — wzmocnienia farmy (z tego modułu korzystają
  `sim/actions.js`, `sim/economy.js` i `sim/day.js` — bez krążenia importów przez `sim/tree.js`).
- **`TREE_COST`** = suma kosztów wszystkich pąków = **62** listki (gałęzie: korzenie 13, pień 12, konary 7 / 7 / 8,
  korona 10, farma 5). Listków jest najwyżej **85** (17 osób — 7 mieszkańców, 5 kózek, 5 gości — × 5 progów), więc
  starcza na całe drzewko i jeszcze zostaje.

### 9zh.2. Logika (`sim/tree.js` — nowy plik)

Importy: `BUDS`, `treeBoosts` (`data/tree.js`), `bestFlowersOf`, `leavesOf` (`sim/friends.js`), `mineOf`
(`sim/mine.js`). Stan: **`state.tree = { buds: [id, …] }`** — pąki w kolejności rozwijania.

- `spentOf(buds)` — suma kosztów pąków z listy (nieznane = 0).
- **`normalizeTree(raw, leaves = Infinity)`** → `{ buds }`: tylko teksty, bez powtórek (`strings`), tylko znane pąki,
  których `requires` stoi **wcześniej** na liście; gdy `spentOf > leaves` (zapis z innego urządzenia, zmiana cen) —
  zdejmuje ostatni pąk i wszystkie pąki, które go wymagają, aż koszt się zmieści.
- `treeOf(state)` — drzewko stanu (tworzy `{ buds: [] }`, gdy brak albo `buds` nie jest tablicą).
- **`treeLeaves(state)`** → `{ total: leavesOf(state), spent, free: max(0, total − spent) }`. `leavesOf` (P1) liczy
  progi 2 / 4 / 6 / 8 / 10 z **najlepszej** przyjaźni (`bestFlowersOf`) każdej z 17 osób — spadek przyjaźni (P4c) nie
  zabiera listków.
- **`canOpenBud(state, id)`** → `{ ok: true }` albo `{ ok: false, reason }` w kolejności: `nie-ma` (nieznany pąk),
  `juz` (już rozwinięty), `w-wyprawie` (`mineOf(state).run` — drzewko zmienia się tylko poza wyprawą), `najpierw`
  (+ `requires`), `przyjazn` (+ `friend` — za mało kwiatków u osoby, `bestFlowersOf`), `malo-listkow` (`free < cost`).
- **`openBud(state, id)`** → wynik `canOpenBud` albo `{ ok: true, id, free }` (pąk dopisany na koniec listy).
- **`replantTree(state)`** — przesadzenie za darmo: w wyprawie `{ ok: false, reason: "w-wyprawie" }`, inaczej
  `buds = []` → `{ ok: true, returned: koszt zdjętych pąków, free }`.
- `classBoosts(state, cls)` = `treeBoosts(state.tree?.buds, cls)` — podgląd wzmocnień klasy (Przedsionek — P8).

### 9zh.3. Wzmocnienia wyprawy (`sim/mine.js`, `sim/combat.js`)

- `sim/mine.js` importuje `BUDS`, `budWorksFor`, `treeBoosts` z `data/tree.js`; pomocnik **`runBuds(state, cls)`** =
  pąki drzewka (znane, bez powtórek) działające klasą `cls`.
- **`heroStats(mine, cls, loadout, sparks = [], buds = [])`** — piąty argument; `tree = treeBoosts(buds, cls)`:
  `maxHp + tree.hp`; `damage = moc × klasa × (Siła ? 1,2 : 1) × (1 + tree.damage) + Kowadełko`; `range + tree.range`
  tylko przy broni `rozdzka`; `pull = max(Długi bicz ? 4 : weapon.pull, tree.pull)` (tylko broń z `pull`);
  `stars + tree.stars`; `cooldown × (1 − tree.cooldown)`; `loot + tree.loot`; `chest + tree.chest`;
  `speed + tree.speed`; `goat = amulet.goat + tree.goat`; `potionBonus + tree.potion`; `oreBonus + tree.ore`;
  `firstHitFree` / `bounce` — Iskierka **albo** pąk. Nowe pola: **`radius`** (= `tree.radius`), **`perLevel`**
  (= 1 + `tree.perLevel`), **`keep`**, **`merchant`**, **`sparkChoices`** (= `SPARK_CHOICES + tree.sparks`).
- **`startRun`**: `buds = runBuds(state, cls)`, `heroStats(…, [], buds)` (zejście z pełnymi serduszkami razem
  z pąkami), wyprawa zapisuje **`run.tree = buds`** — ustawienie z chwili zejścia (drzewka i tak nie da się zmienić
  w wyprawie). `runStats` podaje `run.tree` do `heroStats`; `normalizeRun` — `tree: strings(raw.tree)` tylko znane
  pąki.
- **`finishRun`** — omdlenie (bez Trybu Przytulnego): `keep = min(1, (kózka-pomocnica ? GOAT.helperKeep :
FAINT_KEEP) + runStats.keep)` — z „Pewnymi kieszonkami” 65% łupów zamiast połowy.
- **`merchantOffers`** — `discount = 1 − runStats.merchant`; `price = max(1, round(offer.price × discount))`;
  powód `za-malo-dziupakow` liczony najpierw od ceny katalogowej, a gdy Dziupaków starcza na cenę po zniżce — znika.
  `buyFromMerchant` pobiera `offer.price` (już po zniżce).
- **`sparkChoices`** — bez Iskierek, które już daje drzewko (`tarcza` przy `firstHitFree`, `odbicie` przy `bounce`,
  `lasso` przy `pull ≥ 4`), `slice(0, SPARK_CHOICES + tree.sparks)` — z „Czwartą Iskierką” cztery do wyboru.
- **`sim/combat.js`**: `combat.nosek` to teraz **licznik** użyć umiejętności „raz na poziom” (start `0`; starsze walki
  z `true` liczą się jak 1 — pomocnik `usedOnLevel(combat)`); `useAbility` → `juz`, gdy `usedOnLevel ≥
(stats.perLevel || 1)`; `abilityLeft` → `Infinity` w tym samym warunku. Huragan trafia ćmy w promieniu
  `ability.radius + (stats.radius || 0)` (1,5 → 2 kafelki z „Szerokim huraganem”). Abordaż klasy premium nie
  korzysta z `perLevel` (konar Poszukiwaczki działa tylko nią).
- `sim/mine-bot.js` (gracz-symulator) — bez zmian: korzysta z `runStats`, więc pąki działają same.

### 9zh.4. Wzmocnienia farmy (`sim/actions.js`, `sim/economy.js`, `sim/day.js`)

- `canCapacity(state)` = pojemność z ulepszenia konewki + `farmBoosts(state).can` (tęczowa konewka bez dna zostaje
  bez dna).
- `sellPrice(state, key, "skrzynka")` — na końcu (po premii przyjaciela) `× (1 + farmBoosts(state).box)`; targ,
  kwiaciarnia i inne miejsca bez zmian.
- `windSeeds` (rano przy wietrze) — liczba dzikich nasion `rng.int(1, 2) + farmBoosts(state).wind` (te same losy, więc
  dokładnie o 1 więcej).

### 9zh.5. Zapis (`state.js`)

- `defaultState` — **`tree: { buds: [] }`** (po `kram`). `loadState` — na końcu (po `restoreUniqueDecor`):
  `state.tree = normalizeTree(raw.tree, leavesOf(state))` (zapis bez drzewka — puste; więcej pąków niż listków —
  ostatnie wracają). `SAVE_VERSION` bez zmian.

### 9zh.6. Strojenie (`scripts/farma-kopalnia-symulacja.mjs`)

- Trzeci argument **`drzewko`** (`node scripts/farma-kopalnia-symulacja.mjs 30 6 drzewko`): przed pierwszą wyprawą
  (dzień 29) `growTree(state)` — `befriend` każdej z 17 osób na 10 kwiatków (85 listków) i `openBud` wszystkich
  28 pąków w kolejności `requires` (błąd, gdy któryś się nie da). Wiersz podsumowania klasy ma dopisek „(z całym
  drzewkiem)”. Bez trzeciego argumentu — jak dawniej (puste drzewko).
- Wyniki (2026-12-08; 30 dni, 6 farm; mediany: najgłębszy poziom / głębokość wyprawy / farmy w strefie Grzybowej /
  udział kopalni w dochodzie farmy):

| klasa         | bez drzewka           | z całym drzewkiem     |
| ------------- | --------------------- | --------------------- |
| Wojowniczka   | 17 / 12 / 1 z 6 / 21% | 20 / 15 / 3 z 6 / 28% |
| Czarodziejka  | 19 / 13 / 2 z 6 / 21% | 23 / 17 / 6 z 6 / 30% |
| Poszukiwaczka | 16 / 11 / 0 z 6 / 26% | 19 / 15 / 2 z 6 / 38% |
| Astronautka   | 20 / 14 / 4 z 6 / 24% | 25 / 17 / 6 z 6 / 31% |
| Piratka       | 17 / 12 / 1 z 6 / 20% | 21 / 15 / 4 z 6 / 29% |
| Ogrodniczka   | 17 / 11 / 0 z 6 / 16% | 19 / 15 / 2 z 6 / 26% |

- Wnioski: kopalnia jest przechodnia bez drzewka (każda klasa schodzi na 16–20 poziom w 30 dni, jak przed P7);
  całe drzewko daje +2–5 poziomów najgłębiej i +3–4 poziomy na wyprawę (cel Analizy — ≈ jeden–dwa poziomy ekwipunku
  z Kuźni — sprawdzimy w grze po P8; symulator nie mierzy osobno samej Kuźni). Symulacja zakłada całe drzewko od
  pierwszego dnia kopalni — w grze pełne drzewko wymaga 10 kwiatków u wszystkich 17 osób (wiele pór roku), więc to
  górna granica. Największy przyrost dochodu ma Poszukiwaczka
  (łupy +10%, skrzynki, ruda — konar i korona razem); sufity bez zmian — do ewentualnej korekty po testach P8.

### 9zh.7. Testy

- `tests/unit/farma-drzewko.test.mjs` (nowy, 9 testów): dane (gałęzie z opiekunem albo klasą, 28 pąków, koszty 1–4,
  `requires` z tej samej gałęzi i wcześniej, dwa pąki specjalne, teksty bez emoji i bez kozich niespodzianek, 62 / 85
  listków); umiarkowanie (sufity `TREE_LIMITS` dla każdej klasy i każdy osiągany, `budWorksFor`, powtórki raz); listki
  = progi (także goście i kózki, spadek nie zabiera, także po wczytaniu); rozwijanie (`najpierw`, `malo-listkow`,
  `przyjazn`, `juz`, `nie-ma`, `w-wyprawie`), przesadzenie zwraca wszystko, całe drzewko przy pełnych przyjaźniach;
  wzmocnienia klas w `heroStats` (konar innej klasy nic nie daje), `run.tree` tylko pąki klasy i zapis wyprawy;
  Kret −20%, omdlenie 65%, cztery Iskierki bez „Twardej skorupki”; walka (Nosek dwa razy, starsze `nosek: true`,
  Huragan 2 kafelki); farma (konewka +5, skrzynka +3%, wiatr +1); zapis i `normalizeTree`.

### 9zh.8. Odstępstwa od Analizy 9

- Korzenie: **+½ serduszka** na stopień (w Analizie „+1 serduszko (3 stopnie)”) — razem z „Lwim sercem” Wojowniczki
  najwyżej +2 serduszka, żeby całe drzewko nie przeważało nad Kuźnią (umiarkowanie, rozdz. 10.6).
- „Dłuższy unik” → **„Zwinne skrzydła”** (+10% szybkości lotu) — walka nie ma osobnego uniku; ucieczka przed
  świecącą ćmą to szybszy lot.
- Konary klas mają po **3 pąki** (Analiza: 3–4); Korona — `ore`, `chest`, `merchant`, `sparks` jak w Analizie.
- `sim/mine-bot.js` (lista plików P7 w rozdz. 10.9) bez zmian — symulator korzysta z `runStats`.

## 9zi. Sowie Drzewko w grze (etap P8 etapu 3, 2026-12-13)

Analiza 9, rozdz. 10.6 i 10.9 (P8): drzewko z P7 (rozdz. 9zh) dostaje miejsce w grze — rośnie w doniczce w chatce,
ma arkusz z gałęziami i pąkami, przycisk w Przedsionku kopalni, listy przyjaciół niosą listki, a w Sowiej Akademii
jest osiągnięcie „Rozłożyste drzewko”. Logika (`data/tree.js`, `sim/tree.js`, `heroStats`) — bez zmian poza
`treeView`.

### 9zi.1. Drzewko w chatce (`data/scenes.js`, `render/art/tree.js` — nowy plik, `render/interior.js`, `render/world.js`)

- Obiekt sceny domu (każdy poziom domu, bez `requires`): `{ id: "drzewko", kind: "tree", name: "Sowie Drzewko", x: 7,
y: 5, h: 2 }` — prawy kąt chatki, dwa kafelki wysokości (7, 5) i (7, 6); kafelki (7, 4) i (7, 7) zostają wolne
  (do skrzyni (7, 3) da się podejść z góry także przy gablocie (5–6, 3)).
- `render/art/tree.js`: `BRANCH_COLORS` (kolor kwiatka gałęzi: korzenie `#ff9fb2`, pień `#ff9d4d`, wojowniczka
  `#8fd3ff`, czarodziejka `#c9a7f0`, poszukiwaczka `#7fd8c4`, korona `#f4c542`, farma `#ffffff`), `TREE_STAGES = [0, 1,
10, 25, 45]` i `treeStage(listki)` → 0–4 (sadzonka, małe, średnie, duże, rozłożyste — z **wszystkich** listków, więc
  przesadzenie nie zmniejsza drzewka), `budFlower(ctx, x, y, r, kolor)` (5 płatków-elips r × 0,78 wokół środka
  w odległości r, żółty środek `#ffe27a` r × 0,55, kontur `LINE × 0,45`) i `sowieDrzewko(ctx, x, y, { leaves, buds,
ready })` — (x, y) to lewy górny róg obiektu 1 × 2:
  - cień (0,5; 1,9) 0,36 × 0,08;
  - etap 0 — łodyżka `#5cb85f` (grubość 0,05) od (0,5; 1,4) przez (0,53; 1,2) do (0,5; 1,02) i dwa listki `#7cc96a`
    (długość 0,2 / 0,22, kąty −0,9 i 0,85);
  - etapy 1–4 — korona `CROWNS`: środek y 0,98 / 0,84 / 0,72 / 0,62 (od góry obiektu), promień 0,26 / 0,33 / 0,39 /
    0,44, 3 / 4 / 5 / 6 kulek; pień `#a8724a` (trapez od podstawy ±(0,07 + etap × 0,012) na y 1,42 do ±55% pod koroną,
    jaśniejszy pasek `shade(+0,25)`), od etapu 2 dwie boczne gałązki (`stalk`, 0,035); kulki z tyłu `#5cb85f` (na
    okręgu 0,62 r × 0,5 r, promień 0,55 r), środek `#7cc96a` (0,86 r × 0,74 r), co druga kulka z przodu w jaśniejszym
    kolorze bez konturu, połysk w lewym górnym rogu;
  - kwiatki rozwiniętych pąków (znane pąki w kolejności rozwijania) na spirali złotego kąta (kąt i × 2,39996 + 0,5,
    odległość √((i + 0,6) / max(8, n + 0,6)) × 0,72 r / 0,56 r), promień 0,038 + etap × 0,004, kolor gałęzi;
  - doniczka `#e08a5a` (trapez 0,22–0,78 u góry na y 1,44, 0,3–0,7 na dnie y 1,9), ziemia `#7a5236`, rant
    `shade(+0,2)` (0,17; 1,36; 0,66 × 0,14), listek `#7cc96a` na boku, połysk;
  - `ready` — złoty listek `#f4c542` z iskierką `#fff6c2` nad prawym brzegiem korony („pąk czeka”).
- `render/interior.js`: w `drawHouse` obiekt `tree` → `sowieDrzewko(context, x, y, { leaves: total, buds, ready })`
  z `treeView(state)`; `render/world.js` — klucz tła domu z pamięci dostaje `treeKey(state)` = „listki:pąki:gotowy”,
  więc rysunek zmienia się od razu po rozwinięciu pąka, przesadzeniu i nowym listku.
- `sim/tree.js` — `treeView(state)` → `{ total, spent, free, buds, ready }` **bez zmiany stanu** (bez `treeOf`
  i `mineOf`): `buds` — znane pąki z zapisu, `ready` — poza wyprawą, z wolnymi listkami i z co najmniej jednym pąkiem,
  który można rozwinąć (koszt ≤ wolne, wymagany pąk rozwinięty, przyjaźń pąka specjalnego).

### 9zi.2. Arkusz drzewka (`ui/tree.js` — nowy plik)

- `TREE_TABS` — 5 zakładek: Korzenie (`korzenie`), Pień (`pien`), Konary (`wojowniczka`, `czarodziejka`,
  `poszukiwaczka`), Korona (`korona`), Farma (`farma`) — razem każdy pąk dokładnie raz; `KEEPER_TIPS` — dymki
  opiekunów: Klementyna „Mocne korzenie to podstawa — z nimi wytrzymasz w kopalni dłużej!”, Bogna „Mee! Silny pień to
  mocniejsze ciosy. Moje kowadło to potwierdza.”, Henio „Skarby lubią tych, co patrzą w górę — i w głąb kopalni!”,
  Flora „Drzewko pomaga też na grządkach: konewka, skrzynka i nasiona z wiatrem.”; `leavesText(n)` („1 listek”,
  „2 listki”, „5 listków”), `branchBuds(gałąź)`, `budState(state, id)` → `{ stan: "open" | "ready" | "locked", …powód
z canOpenBud }`, `lockText(powód, wolne)`: „Najpierw: <pąk>.”, „Otworzy go przyjaźń: N kwiatków u <osoby w
  dopełniaczu>.”, „Drzewko zmienisz po powrocie z wyprawy.”, „Za mało listków (wolne: N).”.
- `createTreeSheets(ctx)` (`ctx`: `sheets`, `state()`, `toast`, `play`, `refresh`, `onChange()` — zapis) → `{ tree({
onBack }) }`. Okno „Sowie Drzewko” (`className: "is-tree"`):
  - nagłówek `.farma-tree-head`: `treeIcon` 44 px i `p.farma-tree-count[data-tree-leaves="wolne/wszystkie"]` —
    pogrubione „Wolne listki: N” i „ · wszystkie: T · w drzewku: S”;
  - notka: „Listek dostajesz za każdy próg przyjaźni — 2, 4, 6, 8 i 10 kwiatków — u mieszkańców Sowiogrodu
    i wędrownych gości. Pąki działają na wyprawach (konary — tylko swoją klasą), a Gałązka Farmy — na farmie.”;
    w trakcie wyprawy także „Drzewko zmienisz po powrocie z wyprawy.” (`.farma-mine-why`);
  - zakładki `.farma-tree-tabs` (grupa „Gałęzie drzewka”, 5 kolumn): przycisk `.farma-tree-tab[data-tree-tab]`
    z `aria-pressed`, ikonką gałęzi, nazwą i „rozwinięte / wszystkie”; na start — pierwsza zakładka z pąkiem
    gotowym do rozwinięcia (inaczej Korzenie), potem zapamiętana;
  - sekcje gałęzi `section.farma-tree-branch[data-tree-branch]`: `h3` z nazwą gałęzi, dymek opiekuna („<Imię>: „…””)
    albo przy konarze „Działa tylko klasą <klasa>.” (z dopiskiem „ — Twoja klasa w Przedsionku.” przy wybranej) i lista
    `li.farma-tree-bud.is-<stan>[data-tree-bud][data-bud-state]`: `budIcon` 36 px, nazwa, opis, przy rozwiniętym
    „Rozwinięty” (`.farma-tree-open`), przy pozostałych koszt z listkiem (`.farma-tree-cost`), przy zamkniętym (poza
    „za mało listków”) powód (`.farma-tree-lock`) i przycisk „Rozwiń” (`[data-tree-open]`, główny i aktywny tylko
    przy stanie `ready`);
  - przyciski okna: „Przesadź” (`[data-tree-replant]`, nieaktywny w wyprawie i bez rozwiniętych pąków) i „Zamknij”
    (`[data-tree-close]`) albo z Przedsionka „Wróć” (`[data-tree-back]` → `onBack`).
- „Rozwiń” → `openBud`: dźwięk `lisc`, komunikat „Rozwinięty pąk: <nazwa>! <opis>”, `onChange`, ten sam arkusz od nowa;
  błąd — `lockText`. „Przesadź” → okno „Przesadzić drzewko?” („Wszystkie pąki znów będą zamknięte, a N listków wróci
  do rozdania. Przesadzenie jest za darmo — potem rozwiń pąki od nowa, jak chcesz.”; „Anuluj” wraca do drzewka,
  „Przesadź” `[data-tree-replant-yes]` → `replantTree`, komunikat „Drzewko przesadzone — N listków do rozdania od
  nowa.” i drzewko).

### 9zi.3. Ikonki (`ui/tree-icons.js` — nowy plik)

SVG 40 × 40 przez `iconSvg` z `ui/friend-icons.js` (kontur `#3b2f4a`, biały błysk, bez emoji): `leafIcon()` — zielony
liść `#7cc96a` z nerwem `#3fae6a` i ogonkiem; `treeIcon()` — korona z trzech kul (`#5cb85f`, środek `#7cc96a`)
z kwiatkami różowym, złotym i błękitnym, pień `#a8724a`, doniczka `#e08a5a` z rantem `#f0a77c`; `branchIcon(gałąź)`
(`BRANCH_ICON_IDS`): korzenie — ziemia `#c99a6b` z jasnymi korzonkami i trawką, pień — pień ze słojami i listkiem,
konary — rozwidlona gałąź z trzema listkami w kolorach klas, korona — korona ze złotą gwiazdką, farma — konewka
`#8fd3ff` z kiełkiem; `budIcon(stan, gałąź)` — `open`: kwiatek 5 płatków w kolorze gałęzi (`BRANCH_COLORS`) na
łodyżce, `ready`: zielony pąk `#7cc96a` z nerwem i złotą iskierką, `locked`: blady pąk `#dfe6dc` z przerywanym
konturem (`stroke-dasharray="3 2.4"`) i kłódką `#d8cfe6`.

### 9zi.4. Przedsionek, listy, osiągnięcie (`ui/mine-sheets.js`, `ui/texts.js`, `ui/sheets.js`, `main.js`)

- Przedsionek: pod kartami klas przycisk `button.farma-mine-tree[data-mine-tree="<ile pąków działa>"]` (klasa
  `is-ready`, gdy pąk czeka) — `treeIcon`, „Sowie Drzewko” i „N pąków działa tą klasą · wolne listki: M” (bez klasy —
  „N pąków ogólnych …”; przy gotowym pąku dopisek „ — rozwiń pąk!”); stuknięcie — dźwięk `lisc` i `ctx.onTree()`.
  Linijka zestawu klasy liczy `heroStats(mine, cls, undefined, [], state.tree.buds)` (to samo, co zapamięta wyprawa)
  i pokazuje serduszka z połówką (od P9 rysowane: `heartsRow(stats.maxHp)` w `p.farma-note.farma-mine-stats`).
- `main.js`: `treeSheets = createTreeSheets({ sheets, state, toast, play, refresh, onChange: markDirty })`; obiekt
  `tree` w chatce → dźwięk `lisc` i `treeSheets.tree()`; `onTree` arkuszy kopalni → `treeSheets.tree({ onBack:
() => mineSheets.lobby() })`; do postępu Akademii idzie `tree: treeView(state).spent`.
- Listy: `LETTER_LEAF` („Za naszą przyjaźń — listek do Twojego Sowiego Drzewka! (Drzewko stoi w chatce.)”) — pole
  `leaf` każdej karty `friendLetterCards` (każdy list przychodzi za próg przyjaźni, a każdy próg to listek); w Poranku
  `p.farma-letter-leaf` (bez klasy `.farma-gift` — ta zostaje tylko dla „W kopercie: …”) z `leafIcon` pod listem.
- Osiągnięcie **„Rozłożyste drzewko”** (`shared/meta/academy.js`, `id: "rozlozyste-drzewko"`): „Rozwiń pąki za 20
  listków w Sowim Drzewku (Sowia Farma).”, cel `farmaTree` 20 (tryb „max” — przesadzenie nie odbiera), 120 XP,
  12 piórek; ikonka SVG `ACHIEVEMENT_ICONS["rozlozyste-drzewko"]` (szeroka korona z trzech kul, trzy kwiatki, pień,
  doniczka). Karta „Przyjaciele i prezenty” w „Jak grać?” wspomina listek do Sowiego Drzewka.

### 9zi.5. Style (`style.css`)

`.farma-letter-leaf` (flex, odstęp 6 px, margines górny 6 px, kolor `#2f7d4a`, pogrubiony); `.farma-tree-head` (flex, 10 px), `.farma-tree-icon` 44 px,
`.farma-tree-count` 15 px (pogrubienie `#2f7d4a`); `.farma-tree-tabs` (siatka 5 kolumn, odstęp 4 px), `.farma-tree-tab`
(siatka do środka, min. 64 px wysokości, ramka 3 px przezroczysta, zaokrąglenie 14 px, tło `#f2f9ec`, 12 px;
`.is-on` — ramka `#7cc96a`, tło `#e1f4d6`), `.farma-tree-branch-title` 17 px, `.farma-tree-pic` 36 px, `.farma-tree-text`
14 px, `.farma-tree-cost` (inline-flex z listkiem), `.farma-tree-open` (`#2f7d4a`, pogrubione), `.farma-tree-bud.is-open`
(tło `#f2f9ec`), zamknięty — obrazek z przezroczystością 0,75, `.farma-tree-lock` 13 px; `.farma-mine-tree` (siatka
obrazek + tekst, pełna szerokość, ramka 3 px `#cfe9c1`, zaokrąglenie 16 px, tło `#f2f9ec`; `.is-ready` — ramka
`#f4c542`, tło `#fff8d9`).

### 9zi.6. Testy

- `tests/unit/farma-drzewko.test.mjs` (od P8 15 testów): obiekt drzewka w chatce na każdym poziomie domu (kafelki
  (7, 5)–(7, 6), wolne (7, 4) i (7, 7)); `treeView` (bez tworzenia drzewka, wolne listki, nieznane pąki, wyprawa,
  tylko pąki specjalne bez przyjaźni); arkusz (zakładki obejmują każdy pąk raz, dymki opiekunów, `leavesText`,
  `budState`, `lockText`); ikonki (SVG, kontur, błysk, bez emoji, kolory stanów); rysunek (`treeStage`, 5 etapów
  × pąki × złoty listek bez NaN, więcej kształtów przy większym drzewku i złotym listku); osiągnięcie (cel, ikonka,
  `academyCalls` → `farmaTree`, zdobycie przy 20).
- `tests/unit/farma-przyjaznie-nagrody.test.mjs` — karty listów mają `leaf`; `tests/unit/academy.test.mjs` — metryka
  `farmaTree` pochodzi ze zdarzenia farmy.
- `tests/e2e/telefon/farma-przyjaznie.spec.js` — „Sowie Drzewko P8”: listy za 2 i 4 kwiatki z listkiem, stuknięcie
  drzewka w chatce, „2/2”, zakładka Korzenie, „Najpierw: …”, rozwinięcie pąka („1/2”, „Rozwinięty”), pąk Bogny
  „Otworzy go przyjaźń: 6 kwiatków u Bogny.”, Przedsionek (przycisk „1 pąk działa tą klasą”, serduszka `data-halves="9"`), przesadzenie
  z Przedsionka („1 listek wróci do rozdania”, „2/2”, zakładka zapamiętana — Pień, potem Korzenie), „Wróć”, zapis `tree.buds` w bazie;
  `tests/e2e/telefon/menu.spec.js` — „0 / 25” osiągnięć, rysowana ikonka „Rozłożystego drzewka”.

### 9zi.7. Odstępstwa od Analizy 9

- Pąki działają od razu po rozwinięciu (na najbliższej wyprawie) — rysunek drzewka to kwiatki na koronie, nie
  osobne liście i kwiaty dla każdego pąka.
- Listek w liście to dopisek pod listem z nagrodą (nie osobny list), bo każdy list przychodzi za próg przyjaźni.
- Atlas grafik (drzewko, ikonki arkusza, ikonka osiągnięcia) — osobnym commitem po wypchnięciu P8 (zasada 13):
  dział „Sowia Farma — wnętrza”, grupa „Sowie Drzewko” (12543–12548: sadzonka, małe, średnie, duże i rozłożyste
  drzewko — wycinki prawdziwej sceny chatki z przyjaźniami 0 / 1 / 3 / 6 / 17 osób na 10 kwiatków i pąkami rozwijanymi
  po kolei, póki się da — oraz drzewko ze złotym listkiem: 3 przyjaźnie bez pąków), dział „Sowia Farma — ikonki
  przyjaźni”, grupa „Sowie Drzewko — ikonki” (14515–14530) i ikonka osiągnięcia 2179 w dziale „Dziupla, menu
  i Butik”. Grupa ikonek osiągnięć w atlasie pokazuje tylko ikonki z opisem (`ACHIEVEMENT_WHAT`).

## 9zj. Ikonki Farmy bez emoji (etap P9 etapu 3, 2026-12-13)

Analiza 9, rozdz. 10.9 (P9) i decyzja 9: emoji w arkuszach Farmy (Poranek, mapa, kalendarz, tablica, sen, prognoza)
zamienione na rysowane ikonki SVG w stylu Sowiego Świata — tak jak Sowi Butik od 2026-12-06. Przy okazji bez emoji są
też nagłówek (mapa, pogoda, łupy), Przedsionek kopalni (klasy, miejsca wypraw, kłódki, iskierki), pasek walki
(umiejętności, serduszka) i pasek wydarzenia (serduszka kózki). Test `farma-ikonki` pilnuje, że w kodzie Farmy
(`SowiaFarma/**/*.js|html|css` bez `docs/`, poza wierszami komentarzy) nie ma żadnego znaku `\p{Extended_Pictographic}`.
Zostają zwykłe znaki tekstu (nie emoji): gwiazdki jakości ★, strzałki ↑ → ↓ i gwiazdki nocy ✦ ✧.

### 9zj.1. Ikonki (`ui/svg-icons.js` — nowy plik)

Tekst SVG 40 × 40 przez `iconSvg` z `ui/friend-icons.js` (klasa `farma-icon-svg`, z `{ big: true }` — `is-big` 28 px,
`aria-hidden="true"`, `stroke-linejoin`/`stroke-linecap` round); kontur `K = #3b2f4a`, biały błysk
`shine(x, y, rx = 2.4, ry = 1.2, angle = -30)` — elipsa `#fff`, przezroczystość 0,85. Pomocnicze:

- `rod(d, color, width = 3.4)` — linia z konturem: ścieżka `K` o grubości `width + 2.6`, na niej ta sama w kolorze
  (trzonki, laski, wiatr, sznurek, promienie śnieżynki).
- `starPath(cx, cy, outer, inner, points = 5)` — ścieżka gwiazdki (`2 × points` wierzchołków, pierwsze ramię do góry,
  współrzędne zaokrąglone do 0,01).
- `HEART` — serce `M20 33 C6 24 7 11 15 11 C18 11 20 14 20 15.5 C20 14 22 11 25 11 C33 11 34 24 20 33 Z` (jak
  `heartIcon` przyjaźni), `HEART_LEFT` — jego lewa połowa (`M20 15.5 C20 14 18 11 15 11 C7 11 6 24 20 33 Z`).

Poranek (`MORNING_ICONS` — klucz `icon` linijki z `morningLines`):

| klucz       | funkcja         | rysunek                                                                                                                                                        | kiedy (zdarzenie nocy)                      |
| ----------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `sprout`    | `sproutIcon`    | kiełek: łodyżka `#5cb85f`, listki `#7cc96a` i `#a6e07f` nad kopczykiem ziemi `#c98d5e`                                                                         | `growth` — rośliny urosły                   |
| `sleep`     | `sleepIcon`     | lawendowy księżyc `#c9a7f0` (dwa łuki r 14 i 11) i dwie literki „z”                                                                                            | `growth.slept` — rośliny śpią               |
| `tent`      | `tentIcon`      | namiot festynu `#fff6e3` w różowe pasy `#ff9fb2`, drzwi `#9b6ddb`, chorągiewka `#ff6f91`                                                                       | `festival`; dzień festynu w kalendarzu      |
| `season`    | `seasonIcon(s)` | wiosna — tulipan `#ff9fb2`, lato — słońce `#f4c542` z 8 promieniami, jesień — liść `#ff9d4d` z nerwami `#c2662a`, zima — śnieżynka `#bfe9ff` z białym środkiem | `season` — nowa pora roku                   |
| `pigeon`    | `pigeonIcon`    | szary gołąb `#c3c9d6`, skrzydło `#9aa4b8`, opalizująca szyja `#7fd8c4`, nóżki `#ff9d4d`                                                                        | `pigeonsAte`, gołębie na nasionach          |
| `scarecrow` | `scarecrowIcon` | brązowa sówka `#c98d5e` z uszkami na kiju z poprzeczką `#a8724a`, dziób `#f4c542`                                                                              | strach-sowa przegonił gołębie               |
| `boar`      | `boarIcon`      | głowa dzika `#8a5a3b`, uszy `#6e4630`, ryjek `#e0a57d`, kły `#fffaf2`, grzywka                                                                                 | `boars`, `boarsDug`                         |
| `crate`     | `crateIcon`     | skrzynka `#c98d5e` z wiekiem `#e0a57d` i złotą monetą `#f4c542` (pierścień `#c99a1e`)                                                                          | `shipped` — skrzynka sprzedaży              |
| `hammer`    | `hammerIcon`    | młotek (trzonek `#c98d5e`, obuch `#b8c2d6` obrócony o 45°) i złota iskierka (4 ramiona)                                                                        | `upgrade` — ulepszenie gotowe               |
| `compost`   | `compostIcon`   | worek `#c98d5e` z czubkiem `#a8774f`, złoty sznurek, zielony listek                                                                                            | `compost`                                   |
| `sparkle`   | `sparkleIcon`   | duża i mała gwiazdka-iskierka (`#f4c542`, `#fff3a8`)                                                                                                           | `unlocked` — nowe rośliny; iskierki wyprawy |
| `pin`       | `pinIcon`       | karteczka `#fff6e3` (obrót −4°, linijki `#c9b9a6`) i czerwona pinezka `#e8465a`                                                                                | `orders` — nowe zamówienia na tablicy       |
| `wind`      | `windIcon`      | dwa podmuchy (`rod` `#bfe9ff`) i dwa listki                                                                                                                    | `forage` — wiatr przywiał nasiona           |
| `goat`      | `goatIcon`      | biała główka kózki `#fffaf2` z różkami `#e0c9a6`, uszkami, bródką i różowym noskiem `#ffc6d9`                                                                  | `gift` — Klementyna „Na koszt firmy”        |
| `letter`    | `letterIcon`    | koperta z serduszkiem (z `ui/friend-icons.js`)                                                                                                                 | `letter` — poczta                           |
| `target`    | `targetIcon`    | tarcza (pierścienie białe i `#ff6f91`) z rzutką (lotka `#8fd3ff`)                                                                                              | zadanie od Wujka Romana (Poranek, mapa)     |

`morningIcon(line, options)` — dla `icon: "season"` → `seasonIcon(line.season)`, dla klucza z `MORNING_ICONS` → jego
rysunek, inaczej pusty tekst. Pogoda (`icon: "weather"`) nie ma rysunku SVG — arkusz bierze obrazek z płótna.

Mapa i nagłówek: `wheatIcon` (kłos — 7 ziaren `#f4c542` po ±35°, listek), `houseIcon` (domek `#fff6e3`, dach
`#ff8f70`, komin, drzwi, okienko `#bfe9ff`), `greenhouseIcon` (oszklony łuk `#d8f3ee` z ramą i krzaczkiem, białe
odblaski), `townIcon` (dwa domki — fioletowy dach `#9b6ddb` i `#ff8f70` — z chorągiewką), `MAP_ICONS` = `{ farma:
wheatIcon, dom: houseIcon, szklarnia: greenhouseIcon, miasteczko: townIcon }`; `mapIcon` (złożona mapa `#fff6e3`
z środkowym pasem `#ffe9b8`, kropkowana droga i krzyżyk `#e8465a`); `doneIcon` = `checkIcon` (ptaszek przyjaźni).

Serduszka: `hpHeartIcon(kind)` — `full` (czerwone `#e8465a`, błysk), `half` (blade `#f6eef8` + czerwona lewa połowa +
kontur), `empty` (blade z konturem 1,8, przezroczystość 0,85). `heartsRow(halves, { max = 0, label = "" })` →
`<span class="farma-hearts" role="img" aria-label="2,5 serduszka" data-halves="5">` z pełnymi, połówką i pustymi
(dopełnienie do `max / 2`); opis domyślny „N serduszka” (2 połówki — „1 serduszko”, przecinek dziesiętny).

Kopalnia: `gemIcon` (błękitny klejnot `#8fd3ff`/`#bfe9ff` z fasetkami), `lockIcon` (złota kłódka `#f4c542`, pałąk
`#b8c2d6`, dziurka), `classIcon(id)` — `CLASS_ICON_IDS`: wojowniczka (tarcza `#8fd3ff` ze złotym krzyżem), czarodziejka
(różdżka `#9b6ddb` z gwiazdką i iskierką), poszukiwaczka (kompas: złota oprawa, igła czerwono-szara), astronautka
(rakieta z oknem `#8fd3ff`, płetwami i płomieniem), piratka (czarna flaga z czaszką i piszczelami na maszcie), ogrodniczka
(maska ninja `#4b3d5e` z jasnym pasem na oczy i zieloną opaską). `placeIcon(id)` — `PLACE_ICON_IDS`: kopalnia (kilof),
las (choinka `#4f9d69`), grota (góra `#a9b4c8` ze śnieżnymi czubkami i ciemnym wejściem), lochy (zamek `#c3c9d6` /
`#d5dde6` z wieżami, bramą i flagą). `abilityIcon(id)` — `ABILITY_ICON_IDS`: huragan (wir `#d5dde6`), gwiezdny-deszcz
(gwiazda ze smugami `#c9a7f0`), nosek (lupa), orbita (planeta `#c9a7f0` z pierścieniem `#f4c542` — tylna część
pierścienia pod planetą, przednia łukiem `A17 5 -20` nad nią), abordaz (ta sama flaga co klasa Piratka), deszczyk
(chmurka z trzema kroplami). Nieznany identyfikator — rysunek domyślny (poszukiwaczka / kopalnia / gwiezdny deszcz /
wiosna). `FARM_ICONS` — wszystkie pojedyncze ikonki (z `heart`, `heartHalf`, `heartEmpty`) do testów i atlasu.

### 9zj.2. Teksty i dane (`ui/texts.js`, `sim/weather.js`)

- `morningLines(events)` → `[{ icon, text, letter?, weather?, season? }]`: `icon` to klucz z tabeli wyżej; pogoda —
  `{ icon: "weather", weather }` (nieznana pogoda → `"slonce"`), nowa pora roku — `{ icon: "season", season }`.
- `WEATHERS` nie ma już pola `icon` (tylko `name` i `text`).

### 9zj.3. Arkusze (`ui/sheets.js`, `ui/mine-sheets.js`)

- Pomocnicze w `createSheets`: `weatherPic(id, cssPx)` — `iconElement(ctx.items.weatherCanvas(id, cssPx × gęstość),
cssPx, "farma-icon farma-weather-pic")`; `heartsNode(count)` — `svgSpan(heartsRow(count × 2))`;
  `priceWithHearts(text, hearts)` — `span.farma-price` „N Dziupaków + ” i serduszka.
- Poranek: każdy `li` ma `data-icon` (klucz) i `span.farma-line-icon.farma-svg` z `morningIcon(line, { big: true })`,
  a pogoda — z `weatherPic(pogoda, 28)`; zadanie Wujka Romana — `targetIcon({ big: true })`.
- „Kończysz dzień?”: `p.farma-forecast-line[data-forecast]` — obrazek pogody jutra 24 px i „ Humbak w telewizorze:
  „Jutro deszcz””.
- Kalendarz: dzień festynu dostaje `span.farma-calendar-tent` z `tentIcon()` (zamiast `::after` z emoji), notka
  festynu — `p.farma-note.farma-calendar-festival` z namiotem i tekstem.
- Mapa: przyciski miejsc mają same nazwy („Farma”, „Dom”, „Szklarnia”, „Sowiogród”) i na początku `svgSpan(MAP_ICONS
[id]())`; zadania — `doneIcon()` (zrobione) albo `targetIcon()` (bieżące) i tekst.
- Festyn: `span.farma-price` „Nagroda: N Dziupaków + ” serduszka Rangi (`heartsNode`) i „ + 2 × Złoty nawóz”;
  zamówienia na tablicy — `priceWithHearts(dziupaki(order.reward), order.hearts)`.
- Przedsionek: karta miejsca — `span.farma-svg.farma-mine-class-icon` z `placeIcon(id, { big: true })`, notka
  `span.farma-mine-place-note` (kłódka `lockIcon()` przy zamkniętym i „wkrótce”); karta klasy — `classIcon(id, { big:
true })` i `heartsSpan(info.hearts × 2)` (`span.farma-svg.farma-mine-hearts`); zestaw klasy —
  `p.farma-note.farma-mine-stats`: „Nazwa: ”, serduszka `heartsRow(stats.maxHp)`, „ · obrażenia …”; iskierka wyprawy —
  `sparkleIcon({ big: true })` w `span.farma-svg.farma-mine-spark`.

### 9zj.4. Nagłówek i kopalnia (`index.html`, `main.js`)

- `index.html`: `[data-weather-icon]` pusty (obrazek wstawia `refresh`), `[data-map]` pusty, `[data-mine-loot]` „0”.
- `main.js` przy starcie: `mapButton.innerHTML = mapIcon({ big: true })`, `mineLootNode.innerHTML =
gemIcon() + <b data-mine-loot-count>0</b>`; `refreshMineHud` wpisuje liczbę łupów do `b`.
- Serduszka zdrowia: `mineHeartsNode` dostaje `heartsRow(run.hp, { max: stats.maxHp, label: "Serduszka: X z Y" })` —
  tylko przy zmianie klucza `hp/maxHp` (`data-hp`), żeby nie przebudowywać węzła co klatkę.
- Przycisk umiejętności: `abilityIcon(stats.ability, { big: true })` przy zmianie umiejętności (`data-icon`).
- Pasek wydarzenia (obrona kózki): „Kózka ” + `heartsRow(serduszka × 2)` przy zmianie liczby (`data-hearts`).

### 9zj.5. Style (`style.css`)

`.farma-calendar-tent` (absolutnie: góra −6 px, prawa −3 px; ikonka 16 px); `.farma-line-icon .farma-weather-pic`
28 px; `.farma-forecast-line` (flex, 4 px, do środka); w mapie `.farma-places .sowie-ui-button .farma-svg` (odstęp
6 px) i ikonka 26 px; `.farma-map-button` ikonka 26 px; `.farma-hearts` (inline-flex, odstęp 1 px, wyrównanie −0,2 em;
serduszko 1,1 em; w nagłówku kopalni wyrównanie 0); `.farma-mine-loot` ikonka 20 px; `.farma-mine-class-icon`
i `.farma-mine-spark` — ikonka 30 px; `.farma-mine-place-note` — kłódka 14 px; `.farma-mine-ability` (siatka do
środka, ikonka 38 px); serduszka kózki w pasku wydarzenia 14 px.

### 9zj.6. Testy

- `tests/unit/farma-ikonki.test.mjs` — brak emoji w kodzie Farmy (i `WEATHERS` bez `icon`); każda ikonka: SVG 40 × 40,
  kontur, bez `NaN`/`undefined`/złamań wiersza, wersja `is-big`, biały błysk (poza listem, pustym serduszkiem
  i śnieżynką); każda klasa, miejsce, umiejętność i pora roku ma rysunek (różne; Abordaż = flaga Piratki); klucze ikonek
  linijek Poranka dla wszystkich zdarzeń nocy; `heartsRow` (pełne, połówka, puste, opis, `data-halves`).
- `tests/e2e/telefon/farma.spec.js` — „Sowia Farma P9”: nagłówek (mapa SVG, obrazek pogody), sen (prognoza
  z obrazkiem), Poranek (ikonka w każdej linijce, pogoda z płótna, tarcza zadania), mapa (ikonki miejsc, „Dom” bez
  emoji, tarcza zadania), kalendarz (namiot festynu), Przedsionek (ikonki klas i miejsc, serduszka, kłódka), wyprawa
  (serduszka, klejnot łupów „0”, ikonka umiejętności) — wszędzie `innerText` bez emoji.
- `farma-przyjaznie.spec.js` („Sowie Drzewko P8”) — serduszka zestawu klasy przez `data-halves` (9, po przesadzeniu 8).

### 9zj.7. Odstępstwa od Analizy 9

- Analiza mówi „`ui/friend-icons.js` → `ui/svg-icons.js`”: zamiast przenosić ikonki przyjaźni (używane w wielu plikach
  i w atlasie) powstał nowy plik `ui/svg-icons.js`, który bierze z `ui/friend-icons.js` wspólne `iconSvg`, `K`,
  `checkIcon` i `letterIcon`.
- Pogoda nie ma rysunku SVG — w Poranku i przed snem jest ten sam rysunek z płótna co w nagłówku i prognozie (jedna
  grafika pogody w całej grze).
- Atlas grafik (ikonki P9) — osobnym commitem po wypchnięciu P9 (zasada 13): dział „Sowia Farma — ikony
  przedmiotów” (`Uzyte_Grafiki/sekcje/farma-ikony.js`), karty `farma:ikonka:<nazwa>` rysowane `drawSvg` z tych samych
  funkcji co gra — grupa „Ikonki „Poranka” (rysowane, bez emoji)” 11573–11590 (kiełek, księżyc, namiot, 4 pory roku,
  gołąb, strach-sowa, dzik, skrzynka, młotek, kompost, iskierka, pinezka, wiatr, kózka, tarcza), „Mapa i górny pasek”
  11591–11595 (kłos, domek, szklarnia, domki Sowiogrodu, mapa), „Serduszka” 11596–11598 (pełne, połówka, puste),
  „Kopalnia — klasy, miejsca wypraw i umiejętności” 11599–11615 (klejnot, kłódka, 6 klas, 4 miejsca, 5 umiejętności;
  Abordaż ma rysunek klasy Piratki — bez osobnej karty). Ptaszek „zrobione” i list są już w dziale ikonek przyjaźni;
  pogoda — w grupie „Pogoda” (płótno, ten sam rysunek co w grze).

## 9zk. Przestawianie i zdejmowanie urządzeń (poprawka z 2026-12-13)

Uwaga użytkownika: „jak postawi stracha na wróble albo automatyczną podlewaczkę na polu, to nie można potem usunąć
lub przesunąć”. Dotąd zdjąć urządzenie dało się tylko przez przytrzymanie kafelka (okno opisu z „Zabierz”), a zwykłe
stuknięcie urządzenia nic nie robiło (`autoTool` przy `tile.obj` → null, wybrane narzędzie — porażka). Teraz:

- **Logika** (`sim/actions.js`): `placeProblem(state, areaId, index, key)` — wspólne sprawdzenie miejsca dla `place`
  i nowego `moveDevice`: siatka (`AREAS[areaId].kind === "grid"`, inaczej `brak-miejsca`), zraszacz tylko przy
  `area.sprinklers` (pole, ogród, szklarnia), strach tylko przy niepustym `area.pests` (pole, ogród) — inaczej
  `nie-tu`; kafelek bez rośliny, bez urządzenia, nie `kamien` / `pien` — inaczej `zajete`. `moveDevice(state, areaId,
index, toAreaId, toIndex)` — `brak-przedmiotu`, gdy na kafelku nie ma urządzenia; przy powodzeniu `delete from.obj`
  i `to.obj = key` — **bez plecaka**, więc działa i przy pełnym plecaku; można przestawić do innego miejsca uprawy
  (np. zraszacz z pola do ogrodu), jeśli urządzenie może tam stać. `deviceCoverage(state, kind, { skip })` pomija
  zasięg urządzenia `skip` (przestawianego).
- **Teksty** (`ui/texts.js`): `deviceText(key)` — zraszacz: „Co rano podlewa N pól dookoła siebie.” (N =
  `sprinklerCells(level, 0, 0).length`: 4, 8, 24, 48), strach: „Pilnuje pól do R kafelków dookoła — gołębie je
  omijają.” (`avoid` ≥ 1) albo „…— gołębie często je omijają.” (Słomiany strach, `avoid` 0,5). `tileInfo` przy
  urządzeniu: „<nazwa> — stuknij go, żeby przestawić albo zabrać do plecaka.”
- **Okno urządzenia** (`ui/sheets.js`): `device(areaId, index)` — tytuł = nazwa urządzenia, `div.farma-info-box`
  z `p.farma-info` (`deviceText`) i `p.farma-note` („„Przestaw” — potem stuknij nowe miejsce. „Zabierz do plecaka” —
  postawisz go znowu z plecaka.”), klasa `is-info is-device`. Przyciski `deviceActions(areaId, index)`: **„Przestaw”**
  (główny, `data-device-move`; zamyka okno i woła `ctx.move(areaId, index)`), **„Zabierz do plecaka”**
  (`data-device-pick`; `pickUp` — „<nazwa> w plecaku.” albo powód, np. pełny plecak), „Zamknij”. Okno opisu po
  przytrzymaniu (`info`) dostaje te same dwa pierwsze przyciski zamiast dawnego „Zabierz”.
- **Sterowanie** (`main.js`): `ui.move = { areaId, index, key }` (pole `ui`, początkowo null). `actOnArea`: (1) gdy
  `ui.move` — przeciąganie palcem nic nie robi, stuknięcie woła `moveDeviceTo`; (2) po gałęzi `ui.item` — gdy na
  kafelku stoi urządzenie, stuknięcie (bez przeciągania, z automatem albo dowolnym narzędziem wybranym na pasku)
  otwiera `sheets.device` i zwraca `{ ok: false, device: true }`. `startMove(areaId, index)` (z `ctx.move`): `ui.item =
null`, `ui.move`, dźwięk `klik`. `moveDeviceTo(areaId, index, tile)`: gdy na starym kafelku nie ma już tego
  urządzenia — koniec przestawiania; ten sam kafelek — „<nazwa> zostaje, gdzie stoi.”; inaczej `moveDevice` — przy
  powodzeniu `ui.move = null`, `actionsToday += 1`, cząsteczki `sow` na nowym kafelku, dźwięk `siew`, komunikat
  „<nazwa> stoi w nowym miejscu.”; przy porażce `deviceProblem(reason, key)` i `klik` (przestawianie trwa dalej).
  `deviceProblem`: `zajete` — „Tu jest zajęte — wybierz kafelek bez rośliny, kamienia, pieńka i innego urządzenia.”,
  `nie-tu` — strach: „<nazwa> pilnuje przed gołębiami — postaw go na polu albo w ogrodzie kwiatowym.”, zraszacz:
  „<nazwa> podlewa tylko pole, ogród kwiatowy i szklarnię.”, inne — `reasonText`. Te same komunikaty przy stawianiu
  urządzenia z ręki (`ui.item`), gdy `place` odmawia (poza `pelny`). Podpowiedź nad paskiem przy `ui.move` (jedna
  linijka — krótka, żeby się nie ucinała): „Przestawiasz: <nazwa> — stuknij nowe miejsce.”;
  podgląd zasięgu (niebieski / fioletowy) jak przy urządzeniu w ręku, bez zasięgu przestawianego urządzenia.
  `ui.move` zerują: `onTool` (narzędzie na pasku), `pickItem` (przedmiot z paska / plecaka), sen (`goToSleep` — rano
  siatki mogą urosnąć i indeksy się przesunąć) i nowa farma.
- **Testy**: `tests/unit/farma-czynnosci.test.mjs` — „Przestawianie urządzeń…” (pełny plecak, zajęte kafelki,
  kamień, inne miejsce uprawy, szklarnia bez kafelków, `brak-przedmiotu`, `skip` w `deviceCoverage`, `deviceText`,
  `tileInfo`); `tests/e2e/telefon/farma.spec.js` — „urządzenia na polu — stuknięcie otwiera okno, „Przestaw” na nowy
  kafelek, „Zabierz do plecaka””: zraszacz stuknięty automatem → okno, „Przestaw”, podpowiedź, nowy kafelek; motyka
  na pasku + stuknięcie → okno, „Zabierz do plecaka”; strach-sowa „Przestaw” + to samo miejsce → zostaje.

## 9zl. Rozbudowa za zadaniem — pole 16 × 10 i 18 × 10 (etap R1, Analiza 12, 2026-12-13)

Uwagi właściciela z 2026-12-13: „Użytkownik chce […] opcję rozbudowy szklarni i pola, żeby móc sadzić więcej roślin”,
„Jedno i drugie” (łatwiej znaleźć rozbudowę i nowe poziomy ponad dotychczasowe maksimum), „Gracz doszedł do końca
rozbudowy, ale podoba mi się pomysł, że dalsza rozbudowa wymaga questa”. Plan — `Analizy/ANALIZA_12_Farma_nowe_rosliny_i_rozbudowa.md`
(R1 — pole i tabliczka; R2 — szklarnia; R3–R6 — nowe rośliny).

### 9zl.1. Dane (`data/upgrades.js`)

- `POLE_SIZES` — dopisane `[16, 10]` i `[18, 10]` (poziomy 9 i 10); `UPGRADES.pole.levels` — dopisane
  `cost(85000, {}, { warzywo: 100 })` i `cost(120000, {}, { warzywo: 120 })`. `maxLevel("pole") = 10`.
- `EXPANSION_QUESTS` — zamrożony obiekt, klucz `"<ulepszenie>:<poziom>"`, wartość z pomocnika
  `quest(upgrade, level, giver, title, text, needs)` → `{ upgrade, level, giver, title, text, needs }`:

| Klucz       | `giver`  | `title`               | `needs`                                               |
| ----------- | -------- | --------------------- | ----------------------------------------------------- |
| `"pole:9"`  | `bartek` | „Nowy płot dalej”     | `las:szyszka` 30, `las:zoladz` 20, `ruda:miedz` 15    |
| `"pole:10"` | `bartek` | „Pole aż po horyzont” | `las:szyszka` 40, `ruda:srebro` 15, `krysztal:kozi` 5 |

Teksty (`text`, w głosie Bartka): „Pole sięga płotu, ale postawię nowy dalej! Na deski i paliki przynieś mi szyszki
i żołędzie z Ciemnego Lasu, a na gwoździe — rudę miedzi z kopalni.” oraz „Ostatni kawałek łąki! Mocny płot potrzebuje
srebrnych okuć i dużo szyszek na deski, a Kozie kryształy wprawię w nową bramkę — będzie się pięknie świecić.”

- `questFor(id, level)` → zadanie albo `null`.

### 9zl.2. Logika (`sim/expansion.js` — nowy plik, czyste funkcje)

- Postęp w zapisie: `state.quests.expansion["pole:9"] = { "las:szyszka": 12, … }` — oddane sztuki (nigdy ponad
  potrzebę). Zadanie jest zawsze przed NASTĘPNYM poziomem; zrobione zadania zostają w zapisie (nie są kasowane).
- `questKey(id, level)` → `"id:level"`; `questHave(state, key)` = `countAnyQuality(bag) + countAnyQuality(chest)`.
- `questProgress(state, id, level)` → `null` (poziom bez zadania) albo `{ key, quest, needs: [{ key, need, given, left,
have }], done }` (`given` przycięte do `need`; `done` — wszystkie `left === 0`).
- `nextQuest(state, id)` — zadanie przed poziomem `(pending ?? levels[id]) + 1` (po zamówieniu — przed kolejnym).
- `questReady(state, id, level)` — `true`, gdy poziom nie ma zadania albo zadanie zrobione.
- `giveToQuest(state, id, level, key)` — „Oddaj”: `count = min(left, have)`; najpierw z plecaka (`takeAnyQuality`),
  resztę ze skrzyni; dopisuje do `state.quests.expansion[klucz]` (tworzy obiekty, gdy ich brak). → `{ ok: true, key,
count, left, done }` albo `{ ok: false, reason }`: `"bez-zadania"` (poziom bez zadania albo zadanie nie potrzebuje
  `key`), `"juz-oddane"`, `"brak-przedmiotu"`.
- `normalizeQuests(raw)` (w `loadState`) — `{ ...raw, expansion }`: wpisy `expansion` tylko obiekty; liczby
  `Math.floor`, ≥ 0, zera wypadają; nieznane klucze zadań i rzeczy zostają (zasada „nic nie ginie”).
- `state.js`: `defaultState` ma `quests: { expansion: {} }`; `loadState` — `quests: normalizeQuests(raw.quests)`.
- `sim/economy.js`:
  - `orderUpgrade` — po `nextUpgrade`, przed sprawdzeniem kosztu: `if (!questReady(state, id, next.level)) return
{ ok: false, reason: "zadanie" }` (nic nie pobrane).
  - `shopOffers` — dla otwartego poziomu z zadaniem oferta ma dodatkowo `quest` (klucz) i `questDone`.
- `config.js`, `REASONS`: `zadanie` — „Najpierw zadanie od Puchacza Bartka — zajrzyj na tabliczkę „Powiększ” przy
  polu.”, `"juz-oddane"` — „Tego Bartek ma już dość.”, `"bez-zadania"` — „Do tego zadania to się nie przyda.”

### 9zl.3. Mapa i tabliczka (`data/maps.js`, `render/ground.js`)

- `FARM.w = 26` (było 22). Beczka `(25, 6)` (było 21, 6), pierwsze miejsce dzikich nasion `(25, 10)` (było 21, 10),
  nowe drzewa `(24, 17)`, `(25, 21)`, `(23, 24)`; złoty ul (`"ul:zloty"`) `goldenHive(24,55; fenceY + 1,92)`.
  Pole 18 × 10 zajmuje kolumny 6–23, rzędy 4–13. Pozostałe drzewa i ozdoby bez zmian.
- Obiekt `{ id: "powieksz", kind: "expandSign", name: "Powiększ", x: 5, y: 13 }` — między ogrodem (kolumny 1–4)
  a polem (od kolumny 6), tuż nad ścieżką; nie do wejścia (jak każdy obiekt), Sówka staje obok (np. na ścieżce 5, 14).
- `drawObject` → `expandSign` (jednostki kafelka; x, y — lewy górny róg, cx = x + 0,5): cień `shadow(cx, y + 0,94,
0,22, 0,05)`; palik `roundRect(cx − 0,05; y + 0,4; 0,1 × 0,54; r 0,03)` `COLORS.trunk`; deska `roundRect(x + 0,08;
y + 0,1; 0,84 × 0,44; r 0,08)` `COLORS.wood` z konturem; dolna kreska deski od (x + 0,14; y + 0,47) do
  (x + 0,86; y + 0,47) `shade(COLORS.wood, −0,12)` grubości 0,025; zielone kółko `ell(x + 0,3; y + 0,31; 0,13)`
  `#7cc96a` (kontur `LINE × 0,8`) z białym plusem (dwa prostokąty 0,12 × 0,04 i 0,04 × 0,12, r 0,015, bez konturu);
  strzałka w prawo — kreska (x + 0,5 → x + 0,76; y + 0,36) `COLORS.woodDark` grubości 0,045 i grot (x + 0,74; y + 0,29)
  – (x + 0,84; y + 0,36) – (x + 0,74; y + 0,43); strzałka w górę — kreska (x + 0,56; y + 0,36 → y + 0,21) i grot
  (x + 0,49; y + 0,23) – (x + 0,56; y + 0,14) – (x + 0,63; y + 0,23); błysk `shine(x + 0,24; y + 0,24; 0,04 × 0,02)`.
- `main.js`, `useObject`: `expandSign` → dźwięk `dzwonek` (głośność 0,3, wysokość 1,2) i `expansionSheets.open()`.

### 9zl.4. Okno „Powiększ” (`ui/expansion.js` — nowy plik)

- `createExpansionSheets(ctx)` — `ctx`: `{ sheets, state(), items, toast, play, refresh }` (tworzone w `main.js` po
  Kuźni; `refresh` zapisuje stan). Zwraca `{ open }`.
- `EXPAND_PLACES` — `pole` („Pole”, jednostki „grządka / grządki / grządek”, na maksimum „Największe pole
  w Sowiogrodzie!”) i `ogrod` („Ogród kwiatowy”, „miejsce / miejsca / miejsc”, „Największy ogród w Sowiogrodzie!”).
  `sizeText(place, level)` → „14 × 10 — 140 grządek”.
- `open({ only, onBack, keep })` — `sheets.show({ title: "Powiększ", className: "is-shop is-expand" })`; treść
  `.farma-expand`: notka „Puchacz Bartek ze Stolarni powiększa pole i ogród. Zamówiona rozbudowa jest gotowa
  następnego ranka.”, potem sekcja każdego miejsca (`only` — tylko jedno). Przycisk na dole: „Zamknij” albo „Wróć”
  (`onBack` — np. z powrotem do Stolarni). Po „Oddaj” i „Zamów” okno rysuje się od nowa z tym samym przewinięciem
  (`keep`, `shown.body.scrollTop`).
- Sekcja `section.farma-expand-place[data-expand=<id>]`: nagłówek `h3.farma-letter-title` z ikonką SVG (`wheatIcon` —
  pole, `sproutIcon` — ogród) i „Pole: 14 × 10 — 140 grządek”. Dalej jedno z:
  - zamówione (`state.pending`) — „Bartek już buduje: Pole 16 × 10 (160) — gotowe jutro rano.”;
  - maksimum — `p.farma-expand-top` z `checkIcon` i napisem z `top`;
  - inaczej „Po rozbudowie: 16 × 10 — 160 grządek.”, karta zadania (gdy poziom je ma), rząd `.farma-expand-order`
    z kosztem („Koszt: 85 000 Dziupaków + 100 dowolnych warzyw”) i przyciskiem „Zamów u Bartka”
    (`data-expand-order`, `is-primary`, gdy można; nieaktywny, gdy zadanie niezrobione — wtedy pod spodem „Najpierw
    zadanie — potem Bartek przyjmie zamówienie.”). „Zamów u Bartka” = `buy(state, "stolarnia", "ulepszenie:<id>")`
    (ta sama zniżka przyjaciela co w Stolarni); komunikat „Zamówione: Pole 16 × 10 (160) — gotowe jutro rano!” albo
    `reasonText`.
- Karta zadania `section.farma-quest[data-quest=<klucz>][data-done=0|1]`: `h3` z `hammerIcon` i „Zadanie: <tytuł>”,
  dymek `.farma-npc` „Bartek: „<tekst>””, lista `ul.farma-items` — wiersz rzeczy (`li[data-quest-need=<klucz>]`):
  ikona z `ctx.items.canvasFor`, nazwa, „Oddane 12 / 30 · masz 7” (zrobione — `checkIcon` i „Oddane 30 / 30”),
  przycisk „Oddaj N” (`data-quest-give`; N = ile odda; bez rzeczy — nieaktywny „Oddaj”; zrobione — nieaktywny „Jest”).
  Po „Oddaj”: dźwięk `zakup`, komunikat „Oddane: 12 × Szyszka.” albo — gdy to ostatnia rzecz — „Bartek ma już wszystko!
  Teraz zamów rozbudowę.”. Pod listą notka: „Rzeczy możesz oddawać po trochu — Bartek pamięta, ile już dostał. Bierze
  je z plecaka i ze skrzyni w domu.” albo „Zadanie zrobione — Bartek ma wszystko, czego potrzebował.”

### 9zl.5. Stolarnia, list, zadanie Wujka i podpowiedź

- `ui/sheets.js`, `store`: oferta ulepszenia z `quest` i `!questDone` — pod ceną `span.farma-price.farma-quest-note`
  „Najpierw zadanie od Bartka” (`data-quest-note`), zamiast „Zamów” przycisk `is-primary` „Zadanie” (`data-quest`) →
  `ctx.expansion({ only: id, onBack: () => store(shopId) })` (w `main.js` sheets dostają `expansion: (options) =>
expansionSheets.open(options)`).
- `data/letters.js`: `list-bartek-pole` — `day: 1`, `when: (state) => (state.levels?.pole || 0) >= 8`, tytuł „Pole
  sięga płotu — ale znam sposób!”, tekst „Huhu, Sówko! Twoje pole doszło do samego płotu. Mogę postawić nowy płot
  dalej, ale potrzebuję materiałów — szyszek i żołędzi z Ciemnego Lasu i rudy miedzi z kopalni. Lista wisi na tabliczce
  „Powiększ” przy polu. — Puchacz Bartek”, bez prezentu. `sim/day.js` (`morning`): list przychodzi, gdy
  `day <= state.day`, nie ma go w `tutorial.letters` i `!letter.when || letter.when(state)`.
- `sim/tutorial.js`: zadanie Wujka `powieksz` (do KU5 ostatnie; potem `kuchnia` — rozdz. 9zw.3) — „Powiększ pole —
  tabliczka „Powiększ” przy polu”, zrobione
  przy `levels.pole > 0` albo zamówionym polu; nagroda 100 Dziupaków. (Gracze, którzy mieli już wszystkie zadania
  i większe pole, dostają je od razu przy najbliższym `refresh`.)
- `ui/texts.js`, `hintFor` (farma, po dzikich nasionach): gdy każda grządka pola ma roślinę albo urządzenie, w ręku są
  nasiona na pole, pole nie jest największe i nie jest zamówione — „Brak miejsca? Tabliczka „Powiększ” przy polu —
  Bartek powiększy pole.”

### 9zl.6. Style (`style.css`)

`.farma-expand-place` (margines 0 0 12 px, padding 10 × 12 px, zaokrąglenie 16 px, tło `#fffaf2`); nagłówki
`.farma-expand-place > h3` i `.farma-quest > h3` (margines 0 0 6 px, 16 px); `.farma-quest` (margines 8 px 0, padding
8 × 10 px, ramka 2 px przerywana `#e0a57d`, zaokrąglenie 14 px, tło `#fff3df`), `.farma-quest[data-done="1"]` (ramka
ciągła `#7cc96a`, tło `#f0fbe9`), `.farma-quest .farma-npc` (tło białe); `.farma-expand-order` (flex, zawijanie,
odstęp 8 px, wyrównanie do środka, `space-between`); `.farma-quest-note` (kolor `#b0562f`, bez przygaszenia).

### 9zl.7. Testy

- `tests/unit/farma-rozbudowa-zadania.test.mjs` (nowy): katalog (pole do 18 × 10, zadania z prawdziwymi rzeczami,
  zleceniodawca Bartek), blokada zamówienia i oferta Stolarni z `quest`, „Oddaj” (plecak → skrzynia, nie ponad
  potrzebę, powody odmowy), zamówienie po zadaniu i rano 16 × 10 (stara grządka na tym samym kafelku mapy), potem
  zadanie przed 18 × 10 i 18 × 10 na mapie (beczka i dzikie nasiona poza polem), zapis i `normalizeQuests`, list od
  Bartka raz przy 14 × 10, zadanie Wujka `powieksz`, podpowiedź przy pełnym polu, tabliczka na mapie (rysunek bez
  błędów, kafelek nie do wejścia).
- `farma-swiat` — mapa 26 × 26, tabliczka na (5, 13), największe pole 18 × 10 nie nachodzi na obiekty i drzewa;
  `farma-katalog` — `maxLevel("pole") = 10`; `farma-festyny-zadania` — wszystkie zadania Wujka z zamówionym polem.
- `tests/e2e/telefon/farma.spec.js` — „tabliczka „Powiększ” — zadanie Bartka…”: stuknięcie tabliczki, okno z polem
  i ogrodem, „Oddaj” po trochu, zadanie zrobione, „Zamów u Bartka”, rano 16 × 10 i list od Bartka, w Stolarni
  „Najpierw zadanie od Bartka” i „Zadanie” → okno tylko z polem → „Wróć” do Stolarni, nic nie wychodzi poza okno.

## 9zm. Szklarnia za zadaniem — 10 × 10 i 12 × 10 (etap R2, Analiza 12, 2026-12-13)

Ciąg dalszy rozdz. 9zl — te same funkcje (`sim/expansion.js`, `ui/expansion.js`), nowe dane i tabliczka w szklarni.

- `data/upgrades.js`: `SZKLARNIA_SIZES` — dopisane `[10, 10]` i `[12, 10]` (poziomy 8 i 9); `UPGRADES.szklarnia.levels`
  — dopisane `cost(85000, {}, { egzotyczna: 60 })` i `cost(120000, {}, { egzotyczna: 80 })`; `maxLevel("szklarnia") = 9`.
  `EXPANSION_QUESTS`:

| Klucz           | `giver`  | `title`                   | `needs`                                   |
| --------------- | -------- | ------------------------- | ----------------------------------------- |
| `"szklarnia:8"` | `bartek` | „Dwa rzędy stołów więcej” | `krysztal:blekitny` 20, `ruda:srebro` 10  |
| `"szklarnia:9"` | `bartek` | „Księżycowa szklarnia”    | `krysztal:ksiezycowy` 15, `ruda:zloto` 10 |

Teksty: „Szklarnię przedłużę o dwa rzędy stołów! Pola wytopi srebrne ramy na nowe szyby — przynieś rudę srebra —
a w szkło wtopimy Błękitne kryształy, żeby rośliny miały więcej światła.” oraz „Największa szklarnia w Sowiogrodzie!
Na złote zawiasy do nowych drzwi potrzebuję rudy złota, a Księżycowe kryształy wprawię w dach — nocą będą świecić
jak lampki.”

- Stoły szklarni rosną w dół (`AREAS.szklarnia` bez `grow: "up"` — górny rząd pod tylną ścianą stoi w miejscu, nowe
  rzędy dochodzą na dole); `greenhouseScene` liczy szerokość i wysokość sceny z rozmiaru, więc 12 × 10 to scena
  18 × 14 z palmiarnią i stawem (bez nich 15 × 14).
- `data/scenes.js`, `greenhouseScene`: gdy stołów jest > 0, `objects` ma też `{ id: "powieksz", kind: "expandSign",
name: "Powiększ", x: exitX + 2, y: h − 1, w: 1, h: 1, only: "szklarnia" }` — na przedniej ścianie (obiekt jest
  sprawdzany przed ścianą w `spotAt`, Sówka staje przed nim). `render/interior.js`, `drawGreenhouse` — po drzwiach
  rysuje tabliczkę funkcją `drawObject` z `render/ground.js` (ten sam rysunek co przy polu).
- `main.js`, `useObject` → `expansionSheets.open({ only: object.only || null })` — przy polu (bez `only`) pole
  i ogród, w szklarni tylko szklarnia.
- `ui/expansion.js`: `EXPAND_PLACES` ma trzecie miejsce `szklarnia` („Szklarnia”, „miejsce / miejsca / miejsc”,
  „Największa szklarnia w Sowiogrodzie!”), ikonki nagłówków `PLACE_ICONS` (`wheatIcon`, `sproutIcon`,
  `greenhouseIcon`); bez `only` — `FARM_PLACES = ["pole", "ogrod"]`. Notka na górze: „Puchacz Bartek ze Stolarni
  powiększa <WHAT>. …” (`WHAT`: pole / ogród / szklarnię; bez `only` — „pole i ogród”). `sizeText` dla rozmiaru 0 ×
  0 — „w ruinie”. Przycisk „Zadanie” w Stolarni działa tak samo dla szklarni (`only: "szklarnia"`).
- `config.js`, `REASONS.zadanie` — „Najpierw zadanie od Puchacza Bartka — zajrzyj na tabliczkę „Powiększ” (przy polu
  albo w szklarni).”
- `data/letters.js`: `list-bartek-szklarnia` — `day: 1`, `when: (state) => (state.levels?.szklarnia || 0) >= 7`,
  tytuł „Szklarnia pełna? Mam pomysł!”, tekst „Huhu, Sówko! Twoja szklarnia jest już cała zastawiona stołami. Mogę ją
  przedłużyć — z Polą zrobimy nowe ramy i szyby, ale potrzebujemy Błękitnych kryształów i rudy srebra z kopalni. Lista
  wisi na tabliczce „Powiększ” w szklarni, przy drzwiach. — Puchacz Bartek”.
- `ui/texts.js`, `hintFor` (szklarnia, po „Stoły jak grządki…”): gdy w ręku są nasiona, szklarnia nie jest największa
  ani zamówiona i żaden stół nie jest suchy (albo jest kroplówka) — „Brak miejsca? Tabliczka „Powiększ” przy drzwiach
  — Bartek powiększy szklarnię.”
- Testy: `farma-rozbudowa-zadania.test.mjs` — R2: blokada i oferta Stolarni, tabliczka przy drzwiach (`only`),
  roślina na tym samym kafelku sceny po rozbudowie, palmiarnia i staw poza stołami, scena 12 × 10 rysuje się bez
  błędów, zrujnowana szklarnia bez tabliczki, list przy 10 × 8, podpowiedź (najpierw podlewanie);
  `farma-katalog` — `maxLevel("szklarnia") = 9`; e2e `farma.spec.js` — „tabliczka „Powiększ” w szklarni…”: okno tylko
  ze szklarnią, „Oddaj”, „Zamów u Bartka”, rano 10 × 10 i list.

## 9zn. Nowe rośliny wiosny i zimy (etap R3, Analiza 12, 2026-12-13)

Prośba właściciela z 2026-12-13: „Użytkownik chce też więcej rodzajów roślin do upraw”, „Zrób dużą paczkę (25+
w kilku etapach. Atlas na końcu)”. Etap R3 — 11 roślin z Analizy 12, rozdz. 4.1–4.2.

- `data/plants.js` — 11 wpisów dopisanych na końcu `PLANTS` (za roślinami od przyjaciół; indeksy 57–67): `veg(...)`
  dla 8 warzyw pola i `flower(...)` dla 3 kwiatów ogrodu, dane w tabeli rozdz. 5.1 (wiersze od `szpinak`). Formy nazw:
  „pęczek szpinaku / pęczki szpinaku / pęczków szpinaku”, „cebulę / cebule / cebul”, „łodygę rabarbaru / łodygi
  rabarbaru / łodyg rabarbaru”, „pęczek szparagów / pęczki szparagów / pęczków szparagów”, „garść roszponki / garście
  roszponki / garści roszponki”, „rzodkiew zimową / rzodkwie zimowe / rzodkwi zimowych”, „pora / pory / porów”, „garść
  brukselki / garście brukselki / garści brukselki”, „krokusa / krokusy / krokusów”, „hiacynta / hiacynty / hiacyntów”,
  „przebiśnieg / przebiśniegi / przebiśniegów”. `look` (rodzina rysunku zastępczego, kolor kopczyka na etapie 0,
  akcent): szpinak `glowka` `#3f8b5b` / `#2e6b4a`, cebula `korzen` `#e0a14a` / `#72bd68`, rabarbar `krzak` `#e0607e`
  / `#4f9a5a`, szparagi `kolba` `#7cc96a` / `#9b6ddb`, roszponka `glowka` `#5cb85f` / `#dff5fb`, rzodkiew zimowa
  `korzen` `#5a4a6e` / `#3fae6a`, por `kolba` `#e8f5d8` / `#3f8b5b`, brukselka `glowka` `#8fd27a` / `#3f8b5b`, krokus
  `kwiat` `#a98ae6` / `#f08a24`, hiacynt `kwiat` `#6f8fe6` / `#3fae6a`, przebiśnieg `kwiat` `#fffaf2` / `#6fb89a`.
  `root: true` — cebula i rzodkiew zimowa (dziki ryją); `zimuje: true` — rabarbar, szparagi, roszponka, rzodkiew
  zimowa, por, brukselka, przebiśnieg.
- **Zapis bez zmian:** identyfikatory są nowe, `town.unlocked` tylko rośnie — w istniejących zapisach następny
  Poranek (`refreshUnlocks`) dopisuje rośliny startowe (Szpinak, Cebula, Roszponka, Rzodkiew zimowa, Krokus,
  Przebiśnieg) i te, których warunek jest już spełniony; Poranek pokazuje wtedy wiersz „Nowe rośliny: …”.
- **Losowania zależne od listy roślin** zmieniają wynik przy tym samym ziarnie (nowe rośliny są w puli): hit dnia
  (`pickHit`), zamówienia (`makeOrder`), dzikie nasiona przy wietrze (`windSeeds` — zimą Ciemiernik albo Przebiśnieg)
  i prezent Klementyny „na koszt firmy” (`giftSeed` — najtańsze nasiona pola tej pory roku: wiosną nadal Rzodkiewka
  10, zimą Roszponka 15 zamiast Jarmużu 40). Żadne z nich nie jest zapisane jako „na zawsze” — liczy się rano.
- `render/art/plants.js` — `PLANT_ART` ma 11 nowych wpisów (`sprout` „blade” — cebula, szparagi, por, krokus,
  hiacynt, przebiśnieg; „round” — reszta) i 12 nowych kształtów (opis w rozdz. 8a), import `roundRectPath` z `kit.js`
  (kontur łodygi pora dorysowany po jasnych pasach).
- `sim/economy.js` — `SEED_GROUPS` (eksport): `{ pole: "Na pole", ogrod: "Do ogrodu", szklarnia: "Do szklarni",
palma: "Do palmiarni", staw: "Do stawu" }`; `seedOffers` sortuje nasiona po kolejności grup, a w grupie po
  kolejności w katalogu (`CATALOG_ORDER` — indeks w `PLANTS`), więc nowe rośliny stoją obok dawnych, i dodaje do oferty
  `group: entry.place`; nawozy Koziego Sklepiku mają `group: "nawozy"`.
- `ui/sheets.js`, `store` — gdy `offer.group` zmienia się względem poprzedniej oferty, przed nią nagłówek
  `li.farma-shop-group` (`data-seed-group` = grupa; tekst z `SEED_GROUPS`, dla nawozów „Nawozy”) — ten sam styl co
  grupy ozdób w Gniazdku (rozdz. 10: `margin: 8px 0 0`, `padding: 0 4px`, pogrubienie, bez kropki listy).
- Testy: `farma-katalog` — 68 roślin (pole 31, ogród 13), kolejność 11 nowych na końcu, ceny i czasy z Analizy 12,
  rośliny startowe wiosny i zimy; `farma-grafiki` — 44 rośliny z rysunkiem F3 (każdy etap 0–4 z mrugnięciem i bez,
  plon); `farma-ekonomia` — Kozi Sklepik wiosną w kolejności `rzodkiewka, salata, marchew, ziemniak, szpinak, cebula,
tulipan, krokus` i grupy `pole, ogrod, nawozy`; e2e `farma.spec.js` — „nowe rośliny wiosny i zimy…”: 11 roślin na
  polu i w ogrodzie na różnych etapach, ikonki plonów w plecaku, nagłówki „Na pole” / „Do ogrodu” / „Nawozy”,
  kolejność nasion, zakup „×5” Szpinaku, zimą (dzień 85) Roszponka, Rzodkiew zimowa i Przebiśnieg w sklepie.

## 9zo. Nowe rośliny lata i jesieni (etap R4, Analiza 12, 2026-12-13)

Ciąg dalszy rozdz. 9zn — 10 roślin z Analizy 12, rozdz. 4.3, bez nowych mechanik.

- `data/plants.js` — 10 wpisów za roślinami z R3 (indeksy 68–77): `veg(...)` — Fasolka szparagowa, Bakłażan,
  Pasternak, Kalarepa, Seler; `plant(..., { category: "owoc" })` — Melon, Borówki, Winogrona; `flower(...)` — Malwa,
  Aster (dane w tabeli rozdz. 5.1). Formy nazw: „strączek fasolki / strączki fasolki / strączków fasolki”, „bakłażana
  / bakłażany / bakłażanów”, „melona / melony / melonów”, „garść borówek / garście borówek / garści borówek”,
  „pasternak / pasternaki / pasternaków”, „kalarepę / kalarepy / kalarep”, „seler / selery / selerów”, „kiść winogron
  / kiście winogron / kiści winogron”, „malwę / malwy / malw”, „aster / astry / astrów”. `look`: fasolka `pnacze`
  `#f4d35e` / `#3fae6a`, bakłażan `krzak` `#6b3fa0` / `#3fae6a`, melon `dynia` `#f2d16b` / `#3fae6a`, borówki `krzak`
  `#4a5fb5` / `#4f8a3c`, pasternak `korzen` `#f1e3c0` / `#72bd68`, kalarepa `glowka` `#b9e68a` / `#6fb89a`, seler
  `korzen` `#e8dcb8` / `#3f8b5b`, winogrona `pnacze` `#8a4fb8` / `#4f8a3c`, malwa `kwiat` `#ff8fb8` / `#3fae6a`, aster
  `kwiat` `#9b7be0` / `#f4c542`. `root: true` — pasternak i seler; `zimuje: true` — borówki, pasternak, winogrona;
  `yield: 3` — borówki i winogrona.
- Od startu latem dochodzi Fasolka szparagowa, jesienią Pasternak, Kalarepa i Aster (zapis i losowania — jak
  w rozdz. 9zn: następny Poranek dopisuje rośliny do `town.unlocked`).
- `render/art/plants.js` — 10 wpisów `PLANT_ART` (`sprout` „blade” — pasternak; reszta „round”) i 10 kształtów
  (rozdz. 8a): `beanPod`, `eggplant`, `netMelon` (nazwa inna niż `melon` — ten rysuje arbuza), `blueberry`,
  `bellFlower`, `kohlrabi`, `celeriac`, `vineLeaf`, `grapeBunch`, `asterHead`.
- Testy: `farma-katalog` — 78 roślin (pole 39, ogród 15), 10 nowych na końcu z cenami z Analizy 12, owoce z `yield`,
  rośliny startowe lata i jesieni; `farma-grafiki` — 54 rośliny z rysunkiem F3; e2e `farma.spec.js` — „nowe rośliny
  lata i jesieni…”: 10 roślin na polu i w ogrodzie, ikonki plonów, latem (dzień 29) nasiona `pomidor, ogorek,
cukinia, fasolka, mak`, jesienią (dzień 57) Pasternak, Kalarepa i Aster, Seler jeszcze nie.

## 9zp. Nowe rośliny szklarni, palmiarni i domu (etap R5, Analiza 12, 2026-12-13)

Ciąg dalszy rozdz. 9zo — 6 roślin z Analizy 12, rozdz. 4.4; pierwsze rośliny wnętrz z rysunkiem F3.

- `data/plants.js` — 6 wpisów za roślinami z R4 (indeksy 78–83): `exotic(...)` — Marakuja, Kiwi, Mango (szklarnia),
  Awokado (palma); `house(...)` z `product: "sadzonka"` — Aloes, Drzewko szczęścia (`grubosz`); dane w tabeli rozdz. 5.1.
  Formy nazw: „marakuję / marakuje / marakui”, „kiwi” (×3), „mango” (×3), „awokado” (×3), „sadzonkę Aloesu / sadzonki
  Aloesu / sadzonek Aloesu”, „sadzonkę Drzewka szczęścia / sadzonki Drzewka szczęścia / sadzonek Drzewka szczęścia”.
  `look`: marakuja `pnacze` `#6b3f7a` / `#4f8a3c`, kiwi `pnacze` `#9a7048` / `#4f8a3c`, mango `drzewko` `#ffb347` /
  `#2e8b57`, awokado `drzewko` `#3f6b3a` / `#2e8b57`, aloes `rozeta` `#7fb88a` / `#f08a24`, grubosz `drzewko` `#5cae6a`
  / `#8a6a52`. `yield: 3` — kiwi i awokado. Odblokowanie: `{ greenhouse: 3 | 4 | 5 }`, `{ palm: true }`, `{ rank: 2 | 3 }`
  (zapis — jak w rozdz. 9zn: Poranek dopisuje rośliny do `town.unlocked`). Nasiona szklarni i palmiarni są w Kozim
  Sklepiku w grupach „Do szklarni” / „Do palmiarni” (rozdz. 9zn), sadzonki domowe — w Kwiaciarni (`shopOffers`).
- `render/art/plants.js` — 6 wpisów `PLANT_ART` (`sprout` „blade” — aloes; reszta „round”) i kształty z rozdz. 8a:
  `passionFlower`, `passionFruit`, `roundLeaf`, `kiwiFruit`, `mangoFruit`, `avocadoPath`, `avocado`, `aloeLeaf`,
  `tubeFlower`, `jadeLeaf`; `vineLeaf(context, x, y, size, angle, color = GREENS.leaf)`.
- `render/crops.js` — `POTTED = 0,72`; w `paintPlant` roślina domowa z rysunkiem F3 dostaje doniczkę i mniejszy
  rysunek F3 (rozdz. 8). Ikonka sadzonki w plecaku (`render/items.js`, etap 2 z paintera roślin) pokazuje więc roślinę
  w doniczce, jak u innych roślin domowych. Szklarnia, palmiarnia i parapet używają tego samego paintera
  (`crops.canvasFor`), więc nic więcej się nie zmienia.
- Testy: `farma-katalog` — 84 rośliny (szklarnia 10, palmiarnia 4, dom 15), 6 nowych na końcu z cenami, czasami,
  `yield` i odblokowaniem; `farma-grafiki` — 60 roślin z rysunkiem F3, Aloes przez `paintPlant` rysuje więcej niż sam
  rysunek F3 (doniczka), Marakuja przez `paintPlant` = `paintFarmPlant`; e2e `farma.spec.js` — „nowe rośliny szklarni,
  palmiarni i domu…”: szklarnia na poziomie 5 z palmiarnią, stoły z Marakują, Kiwi i Mango, Awokado w palmiarni,
  doniczki z Aloesem i Drzewkiem szczęścia, ikonki w plecaku, rano wszystkie 6 odblokowane, w Kwiaciarni sadzonki
  Aloesu i Drzewka szczęścia, w Kozim Sklepiku nasiona 4 roślin i grupy „szklarnia” / „palma”.

## 9zq. Rośliny niezwykłe i fantazyjne (etap R6, Analiza 12, 2026-12-13)

Ciąg dalszy rozdz. 9zp — 8 roślin niezwykłych z Analizy 12, rozdz. 4.5, i 4 fantazyjne dopisane na prośbę właściciela
(dosłownie: „Pamiętaj, żeby wśród nowych roślin były jakieś fantazyjne. Świecące albo przypominające kozy, sowy
i humbaki.”).

- `data/plants.js` — 12 wpisów za roślinami z R5 (indeksy 84–95; dane w tabeli rozdz. 5.1) i nowe pole `magic`
  (rozdz. 5.1, `MAGIC_KINDS`). Formy nazw: „Świetlikowy dzwonek / Świetlikowe dzwonki / Świetlikowych dzwonków”,
  „strąk Gwiezdnej fasoli / strąki … / strąków …”, „Sowi puchowiec / Sowie puchowce / Sowich puchowców”, „Tęczową
  marchew / Tęczowe marchwie / Tęczowych marchwi”, „Księżycową dynię / Księżycowe dynie / Księżycowych dyń”,
  „Szronową różę / Szronowe róże / Szronowych róż”, „chmurkę z Chmurkowca / chmurki … / chmurek …”, „lampion
  z Lampionowca / lampiony … / lampionów …”, „strąk Kozirożka / strąki … / strąków …”, „gałązkę Sowich oczek /
  gałązki … / gałązek …”, „Humbaczą tykwę / Humbacze tykwy / Humbaczych tykw”, „kwiat Lilii humbaczki / kwiaty … /
  kwiatów …”. `magic`: Świetlikowy dzwonek `glow` `#ffe58a`, Gwiezdna fasola `glow` `#fff3a8`, Sowi puchowiec `puch`
  (`#ffffff`, `#c9b8f0`), Tęczowa marchew `sparkle` (6 kolorów tęczy), Księżycowa dynia `glow` `#bfe3ff`, Szronowa
  róża `sparkle` (`#ffffff`, `#bfe3ff`, `#e6f7ff`), Chmurkowiec `deszcz` (`silver: 0.3`), Lampionowiec `glow`
  `#ffb347`, Sowie oczka `glow` `#ffe066`, Lilia humbaczka `glow` `#9fd8ff`; Kozirożek i Humbacza tykwa bez `magic`.
  `look.owl: true` — Kozirożek (główka kózki) i Sowie oczka (mrugają jak rośliny „sowie”). Kozirożek to zwykła roślina
  ze sklepu (jak Kozi liść), a nie kozia odmiana-niespodzianka (`from`) — jest w README.
- `sim/actions.js` — `qualityChances`: roślina `magic.kind === "deszcz"` w dzień z pogodą z `WATERING_WEATHER`
  (deszcz, burza, śnieg) dostaje `+ magic.silver` do szansy na ★★.
- `render/magic.js` (nowy) — poświata: obrazek 64 × 64 px z pamięci (gradient promienisty: kolor 0,8 → 0,35 w 45% →
  0), rysowany na prostokącie 1,6 × 1,6 kafelka od (x − 0,3, y − 0,55) z przezroczystością `0,85 × siła`; iskierki —
  czteroramienne gwiazdki z wklęsłymi bokami (`quadraticCurveTo` przez środek) z białym środkiem 0,28 r, promień `0,05 +
0,04 × puls`, puls `0,5 + 0,5 sin(2,6 t + faza)` (przy „Mniej ruchu” stale 0,75), przezroczystość `siła × (0,35 +
0,65 × puls)`, kolor `colors[k mod długość]`. Rośliny `sparkle` — siła 1 o każdej porze, `glow` — tylko przy sile
  > 0. Nasionka-sówki: 5 (przy „Mniej ruchu” 2), start x + 0,3…0,7, y + 0,1…0,3, prędkość w bok ±0,35, w górę
  > 0,55–1,0 kafelka/s, kołysanie `sin(2,4 t + faza) × 0,35`, życie 2,2–2,8 s (przy „Mniej ruchu” 1,2 s), znikają przez
  > ostatnie 0,6 s; najwyżej 40 naraz; rysunek `owlSeed` (r 0,1, przechył jak kołysanie).
- `render/world.js` — `magicItems` (gotowe rośliny z `magic`), warstwa po pogodzie z siłą `glowStrength({evening,
weather: pogoda tylko na farmie, indoor: scena "szklarnia"})`; `burst("puch")`; `renderStats().magic` i `fluffs`.
  Klatki: gotowe rośliny i tak włączają animację otoczenia (`ambient` — `readyCount`), nasionka — pełną płynność
  (`animating`).
- `main.js` — po zbiorze rośliny `magic.kind === "puch"` dodatkowo `renderer.burst("puch", x, y)`.
- `data/visitors.js`, `sim/kram.js` — Aurora: `magicPick: 1`, `magic` (12 identyfikatorów), nowe powitanie
  (rozdz. 9zd / `kramOffers`).
- `render/art/plants.js` — 12 wpisów `PLANT_ART` (`sprout` „blade” — Tęczowa marchew) i kształty z rozdz. 8a.
- Testy: `farma-niezwykle` (nowy) — katalog R6 i `magic`, błędne `magic` w `validatePlants`, odblokowanie (Ranga 4,
  szklarnia 6, akwarium), Chmurkowiec w deszcz i burzę (+0,3 do ★★), `glowStrength`, `sparkleSpots`, warstwa (w dzień
  tylko `sparkle`, wieczorem i `glow`, poświata z pamięci, „Mniej ruchu” bez zmian między klatkami, nasionka 5 / 2
  i znikanie), rysunki etapów 0–4 i plonów, mrugające Sowie oczka i Kozirożek; `farma-katalog` — 96 roślin (pole 44,
  ogród 19, szklarnia 12, palmiarnia 4, dom 15, staw 2), lista mrugających; `farma-grafiki` — 72 rośliny z rysunkiem
  F3; `farma-kramy` — Aurora: 2 torebki szklarni + 1 niezwykła; e2e `farma.spec.js` — „rośliny niezwykłe
  i fantazyjne…”: w słońcu migoczą rośliny `sparkle`, w deszcz efekt ma więcej roślin, zbiór Sowiego puchowca —
  nasionka-sówki i plon w plecaku, szklarnia z Chmurkowcem, Lampionowcem i Lilią humbaczką świeci, ikonki plonów,
  kram Aurory z 3 torebkami (trzecia niezwykła).

## 9zr. Nowe rośliny w reszcie Sowiego Świata (etap R7, Analiza 12, 2026-12-13)

Ostatni etap paczki roślin (Analiza 12, rozdz. 5) — bez nowych mechanik i bez zmian zapisu. Zamówienia z tablicy,
prośby przyjaciół, festyny i hit dnia u Henia biorą rośliny z `town.unlocked` (`orderablePlants`, `pickHit`), więc
nowe rośliny wchodzą tam same; test pilnuje, że żadna roślina niezwykła ani fantazyjna nie ma `unlock.premium`,
`unlock.friend` ani `from` (odblokowanie za Rangę, szklarnię albo akwarium).

**Ulubione prezenty** (`data/friends.js`, tabele w rozdz. „Przyjaciele” wyżej): `loved` — Klementyna
`plon:kozirozek`; Henio `plon:melon`, `plon:humbaczaTykwa`, `plon:liliaHumbaczka`; Pola `plon:lampionowiec`; Bartek
`sadzonka:grubosz` (Drzewko szczęścia — jak bonsai); Flora `plon:szronowaRoza`, `plon:swietlikowyDzwonek`; Ola
`plon:sowieOczka`; Bogna `plon:ksiezycowaDynia`; Tarcza `plon:teczowaMarchew`; Turbo `plon:gwiezdnaFasola`. `liked` —
Henio `kategoria:owoc` i `kategoria:egzotyczna` (dzięki temu Borówki, Winogrona i owoce szklarni oraz palmiarni komuś
smakują), Bartek `plon:pasternak`, `plon:seler`, `plon:ksiezycowaDynia`, Bogna `sadzonka:aloes` (na oparzenia
w kuźni). Podpowiedzi: Henio — trzecia zmieniona na „Podobno na grządkach rośnie tykwa z płetwą jak moja… plusk, muszę
ją zobaczyć!”, Flora — trzecia „Wiosną czekam na tulipany i róże, a zimą — na różę oszronioną jak szyba
w Kwiaciarni.”, Tarcza — nowa trzecia „Marchewka we wszystkich kolorach tęczy? Taką bym schrupała w mig!”. Księga
„Przyjaciele” ma u tych osób więcej miejsc „?” w ulubionych (jedno na każdy wybieracz `loved`, `tastesOf`).

**Sowia Akademia — „Zielnik”** (`shared/meta/academy.js`, przed `prymuska`): `zielnik-30` „Zielnik” („Wyhoduj 30
różnych gatunków roślin w Sowiej Farmie.”, 100 XP / 10 piórek), `zielnik-60` „Pełny zielnik” (60; 150 / 15),
`zielnik-90` „Wielki zielnik” („Wyhoduj 90 różnych gatunków roślin w Sowiej Farmie — także tych niezwykłych.”; 200 /
20). Metryka `farmaSpecies` (ta sama co „Zielona łapka” — gatunki z `stats.species`, dopisywane przy pierwszym
zbiorze); bez nasion premium i roślin z nagród przyjaźni da się zebrać 92 gatunki. Razem 28 osiągnięć. Ikonki
(`shared/meta/achievement-icons.js`): pomocnik `star(x, y, r)` — złota gwiazdka (`polygon` z 10 punktów, ramiona `r`,
wcięcia `0,45·r`, od góry co 36°, `#ffd54a`, obrys 0,9) i `herbarium(okładka, kwiatek, gwiazdki)` — otwarta księga:
okładka `M1 11.5 V29 Q9 26.8 16 30.8 Q23 26.8 31 29 V11.5 Z` (obrys 1,5), strony `#fff8e6` (lewa `M16 10.5 Q10 7.6
4.4 9.2 V25 Q10 23.4 16 26.2 Z`, prawa lustrzana do 27,6; obrys 1,3), na lewej zasuszony listek `#7cc96a`
(`M6.4 22.6 Q5.6 14.6 12.6 12.4 Q13.8 19.8 6.4 22.6 Z`, obrys 1) z żyłkami (0,7) i białym błyskiem, na prawej łodyżka
`#3fae6a` (22,4: 18 → 24, z listkiem-zawijasem) i kwiatek `flower(22.4, 15.6, 1.9, kolor)`, różowa zakładka `#ff8f8f`
(`M14.2 25.2 h3.6 v3.6 l-1.8 -1.2 -1.8 1.2 Z`), nad księgą gwiazdki r 3 na y 4,4 co 7,4 (środkowane). Przy 3
gwiazdkach kwiatek ma poświatę (koło r 5,4 `#fff3a8`) i dwie złote kropki-świetliki (26; 11,2 r 1 i 18,6; 11,6 r 0,8).
Warianty: `zielnik-30` — okładka `#5cb85f`, kwiatek `#ff9fb2`, 1 gwiazdka; `zielnik-60` — `#b394e6`, `#8fd3ff`, 2;
`zielnik-90` — `#f4c542`, `#ffe066`, 3. Do atlasu grafik (opis w `ACHIEVEMENT_WHAT` i numery ID) — w ostatnim commicie
paczki.

**„Jak grać?”** (`shared/meta/guides-data.js`): 11. karta Farmy `rozbudowa` „Większa farma i rośliny niezwykłe”
(sprite `sowa-radosc`, gest `tap`): tabliczka „Powiększ” między ogrodem a polem (w szklarni — przy drzwiach), zamówienie
u Bartka, dwa największe pola i szklarnie po zadaniu („Oddaj”), nasiona roślin niezwykłych od Rangi 3 — świecą
wieczorem i w deszcz, migoczą albo wypuszczają nasionka-sówki; wskazówka: Aurora zawsze ma jedną torebkę nasion
niezwykłych.

**Balans po symulacji** (`scripts/farma-symulacja.mjs`; zysk na dzień = (cena − nasiono) / dni): cztery rośliny R6
przebijały rośliny o wyższym progu albo nasiona premium — Tęczowa marchew 230 → **200** Dziupaków (wiosną 28,3/dzień
przy ~11 reszty pola i 28,3 płatnego Kalafiora; teraz 23,3), Świetlikowy dzwonek 280 → **260** (23,8), Sowi puchowiec
200 → **190** (23,3), Sowie oczka 240 → **225** (23,6) — poniżej Pisklęcych pąków (Ranga 4, 24,4). Symulator (8 farm,
120 dni; 4 farmy, 224 dni) — przed paczką / po: mediana pełnego pola 94. / 83. dzień, pole 6 × 4 22. / 26., szklarnia 11. / 11., konewka 20. / 20.; Dziupaki po 224 dniach 284–361 tys. / 261–381 tys.; gatunki 24–30 / 28–41; dni
„bez pułapki” 0.

- Testy: `farma-rosliny-swiat` (nowy) — nowe ulubione i lubiane, każda roślina R3–R6 (39) komuś smakuje (klucz
  `cropKey` — sadzonki domowych), rośliny niezwykłe w zamówieniach latem i zimą, w prośbach Henia, Poli i Flory i w hicie
  dnia w ciągu roku, bez premium; „Zielnik” (progi, XP, ikonki SVG bez emoji, 1 / 2 / 3 gwiazdki, 3 kolory okładki,
  ≥ 90 gatunków do zdobycia, zdobycie przy 30 i 60 — nie przy 90), 28 osiągnięć; 11. karta „Jak grać?”;
  `farma-przyjaznie-prezenty` — miejsca „?” w księdze liczone z listy `loved`; `farma-akademia`, `meta` — 11 kart
  Farmy; `farma-niezwykle` — nowe ceny; e2e `farma-przyjaznie.spec.js` — 3 miejsca „?” u Klementyny,
  `menu.spec.js` — „0 / 28”, ikonki „Zielnika” 30 i 90, 21 demonstracji gestów (Farma — 8), karta „Większa farma
  i rośliny niezwykłe”.
- **Atlas grafik** (osobny, ostatni commit paczki — zasada 13 w `docs/Documentation.md`): w dziale „rośliny” nowa
  grupa „Rośliny niezwykłe — świecenie, iskierki i nasionka-sówki” (`farma:niezwykla:<id>`, 10816–10824 — gotowa
  roślina; przy `glow` granatowa mgiełka `rgba(38, 30, 84, 0.42)` jak wieczór, potem `createMagicLayer().draw` z siłą 1
  i bez mrugania; przy `sparkle` same iskierki; przy `puch` — `puff` z powtarzalnym losowaniem i krok `update(0.5)` przed
  `drawFluffs`), a karta etapu 4 rośliny niezwykłej odsyła do karty efektu; nasiona roślin z kramu Aurory mają
  w „Kiedy” kram Sowy-podróżniczki. W „elementach” — tabliczka „Powiększ” 11107, w „miejscach” — farma z polem
  18 × 10 10035 (`bigFarm(lato, { pole: 10 })`), a opisy szklarni wspominają tabliczkę przy drzwiach i zadania Bartka
  (poziomy 8 i 9). Ikonki „Zielnika” 2180–2182 (opisy w `ACHIEVEMENT_WHAT`). Razem 1827 kart.

## 9zs. Kuchnia — logika (etap KU1 etapu 4, Analiza 10, 2026-12-14)

Pierwszy etap Kuchni ([Analiza 10, rozdz. 4 i 10.1](../../Analizy/ANALIZA_10_Farma_Pralnia_i_kuchnia.md)) — same
czyste funkcje, dane i zapis; na ekranie nic się jeszcze nie zmienia (kuchenka, arkusz „Kuchnia”, list z Zeszytem
i ikony dań — KU2). Zasady: gotowanie **od razu** (bez czekania do rana), jakość dania z jakości plonów, dania na
sprzedaż u Henia, na prezenty i (od KU4) do „Koszyka na drogę” w kopalni.

### 9zs.1. Przepisy i bonusy (`data/recipes.js` — nowy plik, bez importów)

- **`STAPLES`** — składniki ze sklepu (Kozi Sklepik od KU2): `"kuchnia:maka"` { name „Mąka”, price 8 },
  `"kuchnia:cukier"` { „Cukier”, 8 }. Nie na sprzedaż i nie na prezent.
- **`MEAL_EFFECTS`** — 9 bonusów dania na wyprawie, `values` dla jakości [★, ★★, ★★★]: `hp` „Serduszko” (`unit`
  "half" — połówki serduszka) [1, 1, 2]; `speed` „Szybkość”, `damage` „Siła”, `cooldown` „Odnowienie”, `chest`
  „Skrzynki”, `loot` „Łupy” ("percent") [0,06, 0,1, 0,15]; `light` „Sowie oczy” ("tiles") [1, 1, 2]; `ore` „Bogata
  żyła” ("chance" — szansa na +1 rudy z kamienia) [0,25, 0,4, 0,6]; `regen` „Odpoczynek” ("levels" — ½ serduszka co
  tyle poziomów) [8, 6, 5] (od KU4 — po strojeniu symulatorem, rozdz. 9zv.5; pierwotnie [4, 3, 2]). `MEAL_EFFECT_IDS` — klucze w tej kolejności. Przy ★★★ żaden bonus nie jest mocniejszy niż
  jedna Iskierka wyprawy (`SPARKS` w `data/mine.js`; test).
- **`effectValue(effect, quality)`** — wartość dla jakości 1–3 (poza zakresem — przycięta; nieznany bonus — 0).
  **`effectText(effect, quality)`** — opis bez emoji: „+½ serduszka” / „+1 serduszko”, „+10% szybkości”, „+10% siły”,
  „umiejętność 10% szybciej”, „+10% szans na skrzynki”, „+10% łupów”, „widać o 1 kafelek dalej” / „o 2 kafelki”,
  „40% szans na +1 rudy z kamienia”, „½ serduszka co 6 poziomów” (2–4 — „poziomy”, inaczej „poziomów”).
  **`mealEffectsText(effects, quality)`** (KU4) — wszystkie bonusy dania: „Serduszko: +½ serduszka · Szybkość: +6%
  szybkości” (nazwa z `MEAL_EFFECTS`, dwukropek, `effectText`, łączone „ · ”); używa jej Kuchnia, Przedsionek
  i pasek kopalni.
- **`RECIPE_GROUPS`** (kolejność grup w arkuszu): `zupy` „Zupy i sałatki”, `placki` „Placki, chleb i zapiekanki”,
  `ciasta` „Ciasta i słodkości”, `herbatki` „Herbatki i konfitury”, `port` „Przysmaki z portu i z daleka”,
  `gornicze` „Dania górnicze”.
- **`RECIPES`** — 28 zamrożonych wpisów `{ id, name, group, items, from, price, effects, oven }` (tabela niżej).
  `items` — wybieracze → liczba: `plon:<roślina>` (dowolna jakość), `kategoria:<kategoria>` (dowolny plon kategorii),
  `kuchnia:<id>`, klucz bez jakości (`miod`, `grzyb:…`, `ziele:…`). `from`: `{ start: true }` (Zeszyt od Wujka),
  `{ shop, price }` (sklep: `kozy` — Klementyna, `kwiaciarnia` — Flora, `stolarnia` — Bartek, `gniazdko` — Ola,
  `targ` — Henio, `kuznia` — Bogna), `{ visitor, price }` (kram gościa). `price` — cena dania ★ u Henia ≈ 1,3 ×
  wartość składników (plon — `sell` rośliny; kategoria — najtańszy plon kategorii; mąka i cukier — 8; miód 40; grzyby
  i zioła — cena u Flory), pełne piątki (test: 1,1–1,5 ×). `oven` — wypiek (potrzebny piekarnik, KU3).

| id                     | Nazwa                  | Grupa    | Składniki                                             | Skąd                | Cena | Bonus    |
| ---------------------- | ---------------------- | -------- | ----------------------------------------------------- | ------------------- | ---- | -------- |
| `zupaJarzynowa`        | Zupa jarzynowa         | zupy     | 3 × `kategoria:warzywo`                               | start               | 75   | hp       |
| `salatkaWiosenna`      | Sałatka wiosenna       | zupy     | sałata, 2 rzodkiewki                                  | start               | 140  | speed    |
| `zupaDyniowa`          | Zupa dyniowa           | zupy     | dynia, marchew, cebula                                | kozy 300            | 625  | hp       |
| `kapusniak`            | Kapuśniak              | zupy     | kapusta, ziemniak, marchew                            | kozy 350            | 470  | regen    |
| `barszcz`              | Barszcz                | zupy     | 2 buraki, czosnek                                     | kozy 400            | 500  | cooldown |
| `salatkaZimowa`        | Sałatka zimowa         | zupy     | roszponka, rzodkiew zimowa, jarmuż                    | kozy 450            | 385  | speed    |
| `kremPorowy`           | Krem z pora            | zupy     | por, ziemniak, seler                                  | kozy 500            | 610  | loot     |
| `herbatkaLawendowa`    | Herbatka lawendowa     | herbatki | 2 lawendy, miód                                       | kwiaciarnia 400     | 440  | cooldown |
| `herbatkaGorska`       | Herbatka górska        | herbatki | arnika, macierzanka, szarotka                         | kwiaciarnia 500     | 30   | regen    |
| `konfituraTruskawkowa` | Konfitura truskawkowa  | herbatki | 4 truskawki, cukier                                   | kwiaciarnia 450     | 190  | speed    |
| `konfituraRozana`      | Konfitura różana       | herbatki | 3 róże, cukier                                        | kwiaciarnia 600     | 210  | chest    |
| `plackiZiemniaczane`   | Placki ziemniaczane    | placki   | 3 ziemniaki, cebula                                   | stolarnia 400       | 470  | damage   |
| `plackiZCukinii`       | Placki z cukinii       | placki   | 3 cukinie, mąka                                       | stolarnia 300       | 85   | hp       |
| `chlebKukurydziany`    | Chleb kukurydziany     | placki   | kukurydza, 2 mąki — piekarnik                         | stolarnia 600       | 370  | hp       |
| `zapiekankaWarzywna`   | Zapiekanka warzywna    | placki   | 2 pomidory, papryka, bakłażan, cebula — piekarnik     | stolarnia 700       | 270  | damage   |
| `ciastoMarchewkowe`    | Ciasto marchewkowe     | ciasta   | 3 marchewki, mąka, cukier — piekarnik                 | gniazdko 500        | 240  | light    |
| `ciastoDyniowe`        | Ciasto dyniowe         | ciasta   | dynia, mąka, cukier — piekarnik                       | gniazdko 700        | 475  | loot     |
| `ciasteczkaWaniliowe`  | Ciasteczka waniliowe   | ciasta   | wanilia, 2 mąki, cukier — piekarnik                   | gniazdko 800        | 240  | chest    |
| `salatkaOwocowa`       | Sałatka owocowa        | port     | melon, 2 truskawki, 3 borówki                         | targ 700            | 695  | speed    |
| `koktajlTropikalny`    | Koktajl tropikalny     | port     | ananas, mango, bananowiec                             | targ 900            | 795  | cooldown |
| `lemoniadaArbuzowa`    | Lemoniada arbuzowa     | port     | arbuz, cytryna, cukier                                | targ 800            | 710  | regen    |
| `gulaszGornika`        | Gulasz górnika         | gornicze | 2 ziemniaki, cebula, papryka, podgrzybek              | kuznia 800          | 400  | ore      |
| `zupaZLampek`          | Zupa z grzybów-lampek  | gornicze | 2 kurki-lampki, boczniak-świetlik, cebula             | kuznia 600          | 120  | light    |
| `grzybowaZapiekanka`   | Grzybowa zapiekanka    | placki   | prawdziwek, maślak, kurka, ziemniak, mąka — piekarnik | kram `wieslaw` 900  | 160  | loot     |
| `miodownik`            | Miodownik              | ciasta   | 2 miody, 2 mąki, cukier — piekarnik                   | kram `bazyli` 700   | 135  | regen    |
| `curryZDalekichStron`  | Curry z dalekich stron | port     | 2 chili, bazylia, pomidor, cebula                     | kram `aurora` 1000  | 265  | damage   |
| `pralinkiKakaowe`      | Pralinki kakaowe       | ciasta   | 2 kakao, cukier                                       | kram `fryderyk` 900 | 295  | cooldown |
| `kandyzowanaZurawina`  | Kandyzowana żurawina   | herbatki | 3 żurawiny, cukier                                    | kram `gabrysia` 800 | 200  | chest    |

- `RECIPE_IDS`, **`recipeById(id)`** (mapa), **`START_RECIPES`** = `["zupaJarzynowa", "salatkaWiosenna"]`,
  **`dishKey(id, quality)`** → `"danie:<id>"` (★) albo `"danie:<id>:<2|3>"`.

### 9zs.2. Przedmioty i plecak (`data/items.js`, `sim/bag.js`)

- `itemInfo("danie:<id>[:q]")` → `{ kind: "danie", id, quality, name: "<nazwa>[ ★★| ★★★]", recipe }` (nieznany
  przepis — nazwa = klucz); `itemInfo("kuchnia:<id>")` → `{ kind: "kuchnia", name: "Mąka" | "Cukier", staple: true }`.
- Nowe: **`QUALITY_KINDS`** = `["plon", "danie"]`, **`hasQuality(key)`** (pierwsza część klucza w tej liście),
  **`isDish(key)`**. `isCrop` bez zmian (tylko `plon:`), więc „Sprzedaj wszystkie plony”, „Odłóż wszystkie plony”
  i okno skrzynki sprzedaży nie biorą dań.
- `countAnyQuality` / `takeAnyQuality` (`sim/bag.js`) liczą jakości dla każdego klucza z `hasQuality` (dania też).
- `BAG_GROUPS` — po „Kwiaty” dwie nowe grupy: `dania` „Dania” i `kuchnia` „Do kuchni”; `bagGroup`: `danie` → `dania`,
  `kuchnia` → `kuchnia`.

### 9zs.3. Gotowanie (`sim/kitchen.js` — nowy plik, czyste funkcje)

- Stałe: `KITCHEN_DOM_LEVEL = 2` (pokój „Kuchnia” — trzecia rozbudowa domu), `COOK_MAX = 99` (najwięcej dań jednym
  „Ile się da”).
- Zapis: `emptyKitchen()` → `{ recipes: [], cooked: {}, notebook: false }`; **`normalizeKitchen(input)`** — `recipes`
  jako unikalne napisy (także nieznane identyfikatory z nowszej wersji — zostają), `cooked` — liczby > 0 (całkowite),
  `notebook` — tylko `true`, pozostałe pola bez zmian; `kitchenOf(state)` dopisuje pustą kuchnię do starego stanu.
- `kitchenOpen(state)` — `levels.dom ≥ 2`; `knowsRecipe`, `knownRecipes` (kolejność katalogu); `needsOven(state,
entry)` — wypiek bez `levels.piekarnik`; `hasPots(state)` — `levels.garnki > 0` (miedziane garnki, KU3);
  `bestFirst(state)` — `prefs.bestFirst !== false`.
- **`grantNotebook(state)`** — gdy Kuchnia stoi i Zeszytu jeszcze nie było: `notebook = true`, dopisuje
  `START_RECIPES` (bez powtórzeń) → lista nowych; inaczej `null` (wywoła go poranek w KU2). **`learnRecipe(state, id)`**
  — przepis bez płacenia (Zeszyt, nagrody za przyjaźń) → `true`, gdy nowy.
- **`candidateKeys(state, selector, best)`** — kolejność brania: `plon:x` → `[x:3, x:2, x]` przy „Najlepszych
  składnikach”, inaczej `[x, x:2, x:3]`; `kategoria:c` → wszystkie klucze plonów kategorii z plecaka i skrzyni,
  posortowane: jakość (według przełącznika), potem tańsza roślina (`sell`), potem klucz; inne — sam klucz.
- **`planCook(state, id, { best, pools })`** — plan jednego dania na kopiach `{ bag, chest }` (`pools` — wspólne kopie
  przy liczeniu kilku dań): wybieracze konkretne przed `kategoria:` (kategoria nie zjada składnika potrzebnego osobno),
  dla każdego klucza najpierw plecak, potem skrzynia. → `{ ok: true, take: [{ where: "bag" | "chest", key, count }],
quality }` albo `{ ok: false, missing: [wybieracz…] }`.
- **`dishQuality(sum, pieces, pots)`** — średnia jakości sztuk z `hasQuality` (plony); bez takich sztuk — 1;
  `Math.round` (2,5 → 3), z garnkami `Math.ceil` (1,33 → 2); zawsze 1–3.
- `haveCount(state, selector)` — sztuki w plecaku i skrzyni (dowolna jakość); **`cookable(state, id)`** — ile razy da
  się ugotować teraz (najwyżej `COOK_MAX`).
- **`cookBlock(state, id)`** — powód bez patrzenia na składniki: `"nieznany-przepis"`, `"brak-kuchni"`,
  `"nie-znasz"`, `"brak-piekarnika"` albo `null`.
- **`cook(state, id, times = 1)`** (`Infinity` — „Ile się da”, przycięte do 1–99): dla każdego dania nowy `planCook`
  (jakość może się zmieniać, gdy skończą się złote plony), `takeFrom` z plecaka / skrzyni, `deliver` dania (pełny
  plecak — skrzynia), `kitchen.cooked[id] += n`, `stats.cooked += n`. → `{ ok, id, count, made: { klucz: liczba },
where: { klucz: "plecak" | "skrzynia" } }`; gdy nie wyszło ani jedno — `{ ok: false, reason: "brak-skladnikow",
missing }` (nic nie znika).
- `dishesCooked(state)` — różne ugotowane dania (znane przepisy z licznikiem > 0; Akademia i Rekordy w KU5).
- **`recipeOffers(state, shopId)`** — przepisy sklepu (gdy Kuchnia stoi i sklep otwarty — `shopOpen`): `[{ key:
"przepis:<id>", id, name, price, full?, known }]`, cena po zniżce przyjaciela (`shopDiscount` / `discounted` — ta sama
  co na towar; `full` — cena bez zniżki). **`kramRecipeOffer(state)`** — przepis gościa, który jest dziś na Placu
  wędrowców (`visitorOn`), albo `null`. **`buyRecipe(state, place, id)`** (`place` — sklep albo `"kram"`) →
  `{ ok, id, price }` albo `"zablokowane"` / `"juz-jest"` / `"za-malo-dziupakow"`; płaci (`money`, `stats.spent`)
  i uczy przepisu.

### 9zs.4. Sprzedaż i prezenty (`sim/economy.js`, `sim/friends.js`, `data/friends.js`, `data/visitors.js`)

- `sellPrice` — `danie`: tylko `targ` i `skrzynka`; `recipe.price × qualityMultiplier(jakość)` (★ 1, ★★ 1,25, ★★★ 1,5),
  bez wahania dnia, hitu i tęczy; premia przyjaciela (`sellBonus` — Henio +5%, dzień mewy) i na skrzynce „Uczciwa
  skrzynka” z Sowiego Drzewka działają; zaokrąglenie, co najmniej 1. `kuchnia:` — 0 (nikt nie kupuje). Dania nie
  liczą się do `stats.soldTotal` (`noteSold` liczy tylko przedmioty z `plant` — odblokowania nasion bez zmian).
- `GIFT_KINDS` += `"danie"`; `giftable("danie:<id>[:q]")` — przepis istnieje; `baseKey` i jakość prezentu (+1 płatek
  za ★★ / ★★★) — dla każdego klucza z `hasQuality`. `UNIVERSAL.liked` += `"danie:*"` (każde danie lubiane przez
  wszystkich, +2 płatki). Ulubione dania (`loved`): Klementyna `zupaDyniowa`, Henio `salatkaOwocowa`, Pola
  `chlebKukurydziany`, Bartek `plackiZiemniaczane`, Flora `herbatkaLawendowa`, Ola `ciasteczkaWaniliowe`, Bogna
  `gulaszGornika`; goście: Wiesław `grzybowaZapiekanka`, Bazyli `miodownik`, Aurora `curryZDalekichStron`, Fryderyk
  `pralinkiKakaowe`, Gabrysia `kandyzowanaZurawina` (kózki — w Z3). Prośby przyjaciół dalej losują tylko plony,
  rudy i kryształy (dania w nich nie wypadają).

### 9zs.5. Zapis (`state.js`)

- `defaultState`: `kitchen: emptyKitchen()`, `prefs.bestFirst: true`, `stats.cooked: 0`.
- `loadState`: `kitchen: normalizeKitchen(raw.kitchen)`; `prefs` jak dotąd (`{ ...base.prefs, ...raw.prefs }` — stary
  zapis dostaje `bestFirst: true`); `stats.cooked` w `STAT_COUNTERS` (liczba ≥ 0). Dania i składniki w plecaku,
  skrzyni i skrzynce sprzedaży to zwykłe klucze (`normalizeItems`). Reguły Firestore bez zmian.

### 9zs.6. Testy

`tests/unit/farma-kuchnia.test.mjs` (nowy, 13 testów): katalog (28 przepisów, składniki istnieją, cena 1,1–1,5 ×
wartości i pełne piątki, 6 sklepów, po jednym przepisie u każdego gościa, każdy bonus w jakimś przepisie), bonusy
(rosną z jakością, ★★★ ≤ Iskierka, opisy bez emoji), przedmioty i grupy plecaka, gotowanie (plecak → skrzynia,
licznik, brak składników bez strat), warunki (kuchnia, znany przepis, piekarnik), jakość (średnia, garnki, przełącznik
w obie strony), dowolne warzywa (najpierw tańsze, kwiaty i owoce się nie liczą), „×5” i „Ile się da” (zmienna jakość,
pełny plecak → skrzynia), sprzedaż (stała cena × jakość, kwiaciarnia — 0, „Sprzedaj wszystkie plony” bez dań,
`soldTotal` bez zmian, skrzynka), prezenty (lubiane, ulubione u 12 osób, płatki za jakość), przepisy w sklepach
(po Kuchni, Kwiaciarnia od Rangi 2, raz, zniżka Klementyny 360 / 400, kram Aurory w dniu wizyty), Zeszyt i
`learnRecipe`, zapis (nowa farma, stary zapis, nieznane przepisy i pola zostają).

## 9zt. Kuchnia w grze (etap KU2 etapu 4, Analiza 10, 2026-12-14)

Kuchnia z KU1 (rozdz. 9zs) staje się widoczna: list od Wujka Romana z Zeszytem z przepisami, arkusz „Kuchnia” przy
kuchence, Książka kucharska, ikony dań, mąka i cukier w Kozim Sklepiku, dania u Henia.

### 9zt.1. List z Zeszytem (`data/letters.js`, `sim/day.js`, `ui/sheets.js`)

- `KITCHEN_DOM_LEVEL = 2` przeniesione do `data/recipes.js` (sprawdza je też sklep — `sim/economy.js` — a
  `sim/kitchen.js` importuje sklep; bez cyklu importów). `sim/kitchen.js` eksportuje je dalej.
- Nowy list w `LETTERS` (po listach Bartka): `{ id: "list-zeszyt", day: 1, when: (state) => (state.levels?.dom || 0)
  > = KITCHEN_DOM_LEVEL, notebook: true, title: "Zeszyt z przepisami", text: "Kochana Sówko! Słyszałem, że w domu
  > stoi już kuchnia. Przesyłam mój stary zeszyt z przepisami: zupa jarzynowa i sałatka wiosenna wychodzą nawet
  > humbakowi. Gotuje się przy kuchence — składniki bierzesz z plecaka, a czego brak, ze skrzyni. Więcej przepisów
  > sprzedają mieszkańcy Sowiogrodu, a dania zabierzesz na wyprawę albo sprzedasz Heniowi. Smacznego! — Wujek Roman",
  > gift: {} }`.
- `morning()` w `sim/day.js`: przy liście z `notebook: true` woła `grantNotebook(state)` (przepisy na start:
  `START_RECIPES` = Zupa jarzynowa, Sałatka wiosenna; kupione wcześniej zostają). Rozbudowa domu wchodzi w nocy
  (`applyPending` przed `morning`), więc list przychodzi tego samego ranka co Kuchnia; gracz, który miał Kuchnię przed
  aktualizacją, dostaje go pierwszego ranka po niej. List przychodzi raz (`state.tutorial.letters`).
- Karta Poranka: każda karta listu Wujka ma `data-letter="<id>"`; list z `notebook` ma pod tekstem linijkę
  `p.farma-gift` „W kopercie: Zeszyt z przepisami — Zupa jarzynowa i Sałatka wiosenna” (nazwy z `START_RECIPES`).

### 9zt.2. Mąka i cukier w Kozim Sklepiku (`sim/economy.js`, `ui/sheets.js`)

- `shopOffers(state, "kozy")`: po nawozach, gdy `levels.dom ≥ KITCHEN_DOM_LEVEL` — oferty `STAPLES` (`kuchnia:maka`
  „Mąka”, `kuchnia:cukier` „Cukier”, po 8 Dziupaków) z `kind: "item"`, `group: "kuchnia"`. Kupuje się je jak
  nawozy (`buy` — do plecaka; zniżka Klementyny działa).
- Arkusz sklepu: nagłówek grupy `SEED_GROUPS[group] || SHOP_GROUP_NAMES[group] || "Nawozy"`, gdzie
  `SHOP_GROUP_NAMES = { nawozy: "Nawozy", kuchnia: "Do kuchni" }` (nagłówek `li.farma-shop-group[data-seed-group]`).

### 9zt.3. Ikony dań, mąki i cukru (`render/art/dishes.js` — nowy plik)

Rysowanie w kwadracie jednostkowym (0, 0)–(1, 1), jak `render/art/items.js`; pomocnicze z `render/art/kit.js`
(`ell`, `roundRect`, `poly`, `star`, `leaf`, `stalk`, `stroke`, `shine`, `shadow`, `shade`, `INK`, `LINE`).

- **Naczynia** (`VESSELS`, każde zwraca „powierzchnię” `{ x, y, rx, ry }`, na której leżą dodatki):
  - `bowl` — miska: cień, stopka `shade(miska, −0,12)`, półelipsa 0,38 × 0,32 (środek 0,5; 0,52) w kolorze `bowl`
    (domyślnie `#fff6e3`), pasek `band` (domyślnie `#8fd3ff`, y 0,62–0,67, przycięty do miski), brzeg
    `shade(miska, −0,06)`, zupa `fill` (elipsa 0,33 × 0,085), błysk z lewej;
  - `plate` — talerz: elipsa 0,43 × 0,14 w `plate` (domyślnie `#fff6e3`) i wewnętrzny rant;
  - `mug` — kubek `mug` (domyślnie `#b394e6`) 0,5 × 0,52 z uchem (łuk 0,1 × 0,13 z konturem), opcjonalne białe
    kropki `dots`, napój `fill` u góry;
  - `jar` — słoik w kolorze zawartości z jaśniejszym pasem, materiałowa przykrywka `lid` z falbanką i kropkami
    `lidDots`, sznurek `#c98d5e`, etykieta `#fff6e3` (dodatki rysują się na etykiecie);
  - `tray` — naczynie do zapiekania `dish` (domyślnie `#ff9d4d`) z uszami, wierzch `fill` z przypieczonymi plamkami;
  - `glass` — wysoka szklanka (szkło `rgba(220, 240, 255, 0.55)`), napój `fill`, dolna warstwa `layer`, słomka `straw`;
  - `goblet` — pucharek na nóżce (szkło), sałatka `fill`;
  - `slice` — kawałek ciasta: talerzyk, warstwy boku z `layers` (od góry), wierzch-klin `top` (lukier);
  - `pie` — tarta z wyciętym kawałkiem: kruchy brzeg `crust` (domyślnie `#e0a24a`) z 8 „falbankami”, nadzienie `fill`;
  - `cookies` — 3 ciasteczka `fill` na talerzyku; `pot` — garnek `pot` (domyślnie `#8f88a3`) z uszami;
    `board` — deska `#c98d5e` z dwiema kromkami `fill` (skórka `crust`); `cups` — 3 pralinki `fill` w papilotkach
    `paper`; `stack` — stos 3 placków `fill` (opcjonalne plamki `flecks`) na talerzu.
- **Dodatki** (`topping`, pozycje `at` jako ułamki promieni powierzchni, rozmiar `r`, domyślnie 0,045): `dots`
  (kulki), `slices` (plasterki z jaśniejszym środkiem `inner`), `cubes` (kostki), `shreds` (paski), `leaf` (listki,
  co drugi odwrócony), `wedge` (kawałek arbuza: zielona skórka `#7cc96a`, miąższ, pestki), `dollop` (kleks śmietany),
  `swirl` (zawijas śmietany — spirala 25 punktów), `stars` (gwiazdki), `drizzle` (polewa zygzakiem).
- **Inne**: `hot` — para (dwa faliste pasemka `#d9d2e6` nad naczyniem, nad kubkiem niżej), `glow` — trzy iskierki
  `#fff3a8` wokół (Zupa z lampek), `curry` — górka białego ryżu i sos na talerzu.
- `DISH_LOOKS` — wygląd każdego z 28 dań (od Z3 — 41, rozdz. 9zz.6; naczynie, kolory, dodatki). Przykłady: Zupa jarzynowa — miska z zielonym
  paskiem, złota zupa `#f2c46a`, kostki marchewki i groszek, para; Barszcz — biała miska, czerwony `#c2304a`, kleks
  śmietany i listek; Herbatka lawendowa — niebieski kubek, fioletowa herbata z kwiatuszkami; Konfitura truskawkowa —
  słoik `#e8465a`, biała przykrywka w czerwone kropki, truskawka na etykiecie; Placki ziemniaczane — stos złotych
  placków ze śmietaną; Chleb kukurydziany — deska z dwiema kromkami; Ciasto dyniowe — tarta z wyciętym kawałkiem;
  Lemoniada arbuzowa — różowa w szklance, kawałek arbuza na brzegu; Gulasz górnika — szary garnek z brązowym gulaszem;
  Zupa z lampek — ciemna miska `#4a4063` ze świecącymi grzybkami i iskierkami; Miodownik — kawałek ciasta w 4
  warstwach z miodową polewą; Curry z dalekich stron — ryż z sosem na niebieskim talerzu; Pralinki kakaowe — 3 pralinki
  w różowych papilotkach; Kandyzowana żurawina — słoik z różową przykrywką i czerwonymi kulkami.
- `paintDish(context, id)` → `false`, gdy nie ma wyglądu; inaczej naczynie → (curry) → dodatki → (iskierki) → (para).
- `paintStaple(context, id)`: `maka` — płócienny worek `#f3ead8` zawiązany sznurkiem z obłoczkami mąki i kłoskiem
  `#f4c542`; `cukier` — szklany słoik z 5 białymi kostkami, różowa nakrętka `#ff9fb2` i gwiazdka-błysk.
- `paintItemIcon` (`render/art/items.js`): `danie` → `paintDish` + `paintQualityBadge` (gwiazdka jakości jak przy
  plonach), `kuchnia` → `paintStaple`. Ikony trafiają do pamięci ikon (`render/items.js`) jak inne przedmioty —
  w plecaku, skrzyni, sklepie, na targu i w arkuszu kuchni.

### 9zt.4. Arkusz „Kuchnia” i Książka kucharska (`ui/kitchen.js` — nowy plik)

`createKitchenSheets(ctx)` (`ctx`: `sheets`, `state()`, `items`, `toast`, `play`, `refresh`) → `{ kitchen(keep),
cookbook() }`. W `main.js`: `kitchenSheets`; stuknięcie obiektu `stove` (kuchenka, x 22, y 3) albo `table` (stół)
w domu z Kuchnią — `play("klik", { volume: 0.4, pitch: 0.9 })` i `kitchenSheets.kitchen()` (zamiast dawnego dymka
„Kuchnia czeka na przepisy…”).

- **Eksporty pomocnicze**: `ingredientName(selector)` — „Dynia”, „Mąka”, dla `kategoria:*` — „dowolne warzywo”,
  „dowolny owoc”, „dowolny kwiat”, „dowolna roślina egzotyczna”; `recipeSource(entry)` — „Zeszyt Wujka Romana”,
  „Klementyna (Kozi Sklepik) · 400 Dziupaków” (`SHOPS[shop].npc` i `name`), „Na kramie: Sowa-podróżniczka Aurora ·
  1000 Dziupaków”; od Z3 (rozdz. 9zz.5) `recipeSource(entry, state)` — dopisek „ · gdy stoi Zagroda” i rodzinne
  przepisy kózek „Rodzinny przepis Sprężynki — list za 4 kwiatki przyjaźni, gdy stoi Zagroda”.
- **„Kuchnia”** (`sheets.show`, tytuł „Kuchnia”, klasa `is-kitchen`, przycisk „Zamknij”): notka „Składniki Sówka
  bierze z plecaka, a czego brak — ze skrzyni w domu. Danie trafia do plecaka (gdy pełny — do skrzyni). Jakość dania
  to średnia jakości plonów.”; rząd `div.farma-kitchen-tools`: przełącznik „Najlepsze składniki: tak / nie”
  (`data-best-first="1|0"`, `aria-pressed`; zmienia `state.prefs.bestFirst`, komunikat, zapis) i „Książka kucharska”
  (`data-cookbook`). Dalej lista `ul.farma-items.farma-recipes`: znane przepisy w grupach `RECIPE_GROUPS`
  (nagłówki `li.farma-shop-group[data-recipe-group]`); bez przepisów — „Nie znasz jeszcze żadnego przepisu.” albo
  (przed listem) „Wujek Roman przyśle Zeszyt z przepisami — list przyjdzie rano.”.
- **Karta przepisu** `li.farma-recipe[data-recipe=<id>][data-can=<ile razy da się ugotować>]`: ikona dania 56 px
  (`span.farma-pic.farma-recipe-pic`, jakość z `planCook`, bez składników — ★), `div.farma-recipe-text`: nazwa
  (z gwiazdkami jakości, gdy da się ugotować), znaczki składników `div.farma-ingredients` (`span.farma-ingredient[data-ingredient]`:
  ikonka 22 px — dla `kategoria:*` przykładowy plon: marchew, truskawka, słonecznik, ananas — i „Nazwa 2/3”; gdy
  brakuje — klasa `is-missing`; liczy plecak i skrzynię razem, `haveCount`), „Na wyprawę — Serduszko: +½ serduszka”
  (`MEAL_EFFECTS[...].name` i `effectText` dla tej jakości), „Henio płaci: 75 Dziupaków · ugotujesz: 8” (`sellPrice`
  na targu dla tej jakości), przy braku piekarnika — `span.farma-recipe-oven` „Potrzebny piekarnik — zamówisz go
  u Pójdźki Poli.”. Pod spodem `div.farma-recipe-actions`: „Gotuj” (`data-cook`, główny, wyłączony przy 0), „×5”
  (`data-cook5`) i „Ile się da” (`data-cook-all`) — oba wyłączone, gdy da się mniej niż 2.
- **Gotowanie**: `cook(state, id, 1 | 5 | Infinity)`; udane — `play("zbior", { volume: 0.4, pitch: 0.9 })`,
  komunikat „Ugotowane: Zupa jarzynowa × 3, Zupa jarzynowa ★★.” (+ „ — plecak pełny, część czeka w skrzyni”),
  `refresh()` (zapis), arkusz od nowa w tym samym miejscu listy, karta dostaje klasę `is-cooked` (podskok ikony).
  Nieudane — „Brakuje: dowolne warzywo.” albo tekst powodu (`reasonText`).
- **„Książka kucharska”** (tytuł „Książka kucharska”, przycisk „Wróć do kuchni”): „Znasz 2 przepisy z 28. Przepisy
  sprzedają mieszkańcy Sowiogrodu i goście na kramach.” (od Z3 — „z 41” i „…, a kózki przysyłają rodzinne przepisy.”), wszystkie przepisy w grupach — `li.farma-item[data-book][data-known]`
  (nieznane z klasą `is-locked`): ikona 40 px, nazwa, składniki „1 × Dynia, 1 × Marchew…” (+ „ · piekarnik”), trzecia
  linijka: znany — „Znasz · Serduszko” (+ „ · potrzebny piekarnik”), nieznany — `recipeSource`.
- **Haki testowe** (`window.SowiaFarma`): `giveChest(key, count)` (rzecz do skrzyni w domu), `kitchen()` (kopia
  `state.kitchen`), `openKitchen()` (arkusz „Kuchnia”).
- Dania leżą w plecaku i skrzyni w grupie „Dania”, mąka i cukier w „Do kuchni” (KU1); na targu Henio pokazuje je
  w liście „Sprzedaj 1” (lista bierze każdą rzecz z ceną na targu), „Sprzedaj wszystkie plony” ich nie rusza.

### 9zt.5. Style (`style.css`)

`.farma-kitchen-tools` (flex, zawijanie, odstęp 6 px, przyciski ≥ 44 px; `[aria-pressed="true"]` — tło `#e9f8df`);
`.farma-recipe` (siatka: ikona | tekst, odstęp 6 × 10 px, wcięcie 8 px, zaokrąglenie 14 px, tło
`rgba(255, 255, 255, 0.75)`); `.farma-recipe-text` (siatka, odstęp 3 px); `.farma-recipe-actions` (cała szerokość,
flex z zawijaniem, przyciski rosną, ≥ 44 px); `.farma-ingredients` (flex, odstęp 4 px); `.farma-ingredient` (nazwa celowo inna niż `.farma-chip` znaczków
w nagłówku gry — wspólna klasa nadpisywała ich tło i wielkość; pigułka 999 px, tło
`#e9f8df`, 13 px; `.is-missing` — tło `#eeeaf2`, tekst `#7d7590`); `.farma-recipe-oven` (czerwony `#c2334a`);
`.farma-recipe.is-cooked .farma-recipe-pic` — animacja `farma-cooked` 0,6 s (powiększenie 1,18 z obrotem −6°, potem
0,95 i 4°), wyłączona przy `.sowie-reduced-effects` i „Mniej ruchu” systemu.

### 9zt.6. Testy

- `tests/unit/farma-kuchnia-gra.test.mjs` (nowy, 4 testy): list z Zeszytem (bez Kuchni — nie ma; po rozbudowie — tego
  samego ranka, przepisy na start, raz; stary zapis z Kuchnią i kupionym przepisem), Kozi Sklepik (mąka i cukier od
  Kuchni, grupa „Do kuchni” na końcu, zakup, mąka zużyta w plackach), ikony (każde z 28 dań ma wygląd, różne zestawy
  naczynie + kolor + dodatki i różne kolory rysunku, 3 jakości bez błędów, mąka i cukier), teksty arkusza
  (`ingredientName`, `recipeSource`).
- `tests/e2e/telefon/farma-kuchnia.spec.js` (nowy, telefony): Kuchnia → sen → list z Zeszytem w Poranku, stuknięcie
  kuchenki palcem, karty i znaczki, gotowanie z plecaka i skrzyni, „×5”, „Ile się da”, przełącznik, Książka kucharska,
  sprzedaż zupy u Henia (+75), mąka w Kozim Sklepiku, zapis w bazie (emulator).

## 9zu. Kuchnia — przepisy w sklepach, piekarnik i miedziane garnki (etap KU3 etapu 4, Analiza 10, 2026-12-14)

### 9zu.1. Przepisy w sklepach i na kramach (`ui/kitchen.js` → `recipeShop`)

- `kitchenSheets.recipeShop(place, { reopen })` — lista `ul.farma-items.farma-recipe-shop[data-recipe-shop=<place>]`
  z nagłówkiem `li.farma-shop-group[data-recipe-group="sklep"]` „Przepisy do kuchni”; `place` — id sklepu
  (`recipeOffers(state, place)` z sim/kitchen.js — tylko gdy w domu jest Kuchnia i sklep jest otwarty) albo `"kram"`
  (`kramRecipeOffer` — przepis gościa, który jest dziś w mieście). Brak ofert → `null` (nic się nie dokleja).
- Wiersz `li.farma-item[data-recipe-offer=<id>]` (przez `finishRow`): ikona dania 40 px (★), „Przepis: Zupa dyniowa”,
  składniki „1 × Dynia, 1 × Marchew, 1 × Cebula” (+ „ · piekarnik”), „Na wyprawę: Serduszko · Henio płaci 625
  Dziupaków”, cena (`strikeFull` — przy zniżce przyjaciela przekreślona pełna cena; kupiony — „Znasz ten przepis”)
  i przycisk „Kup” (`data-buy-recipe`; kupiony — „Znasz”, wyłączony). Kupno: `buyRecipe(state, place, id)` →
  komunikat „Nowy przepis: Zupa dyniowa! Ugotujesz go przy kuchence w domu.”, `play("zakup")`, `refresh()`,
  `reopen()` (sklep rysuje się od nowa); błąd — `reasonText`.
- Gdzie się dokleja (pod towarem, przed przyciskami okna): `ui/sheets.js` `store(shopId)` (Kozi Sklepik, Stolarnia,
  Przytulne Gniazdko; Warsztat nie ma przepisów), `market()` (Henio — przysmaki z portu), `florist()` (Flora —
  herbatki i konfitury), `ui/forge-sheets.js` `forge()` (Bogna — dania górnicze), `ui/friends.js` `kram(id)` (kram
  gościa, tylko gdy gość jest w mieście). Wszystkie przez `ctx.recipeShop?.(…)` — w `main.js` przekazane do
  `createSheets`, `createForgeSheets` i `createFriendSheets` jako `(place, options) => kitchenSheets.recipeShop(place,
options)` (wywołanie dopiero przy rysowaniu, więc kolejność tworzenia arkuszy nie ma znaczenia).

### 9zu.2. Piekarnik (`data/upgrades.js`, `data/scenes.js`, `render/interior.js`)

- `UPGRADES.piekarnik = { shop: "warsztat", kind: "flag", name: "Piekarnik do Kuchni", requires: { dom: 2 }, levels:
[cost(3000, {}, { warzywo: 10 })] }` — w Warsztacie Pójdźki po Kuchni; zamówienie jak każde ulepszenie (płatność od
  razu, gotowe rano przez `applyPending`). Ikona w sklepie: `offerPic` → `itemPic("sprzet:piekarnik")`.
- `houseScene` (od Kuchni): obiekt `{ id: "piekarnik", kind: "oven", name: "Piekarnik", x: 23, y: 3, requires:
"piekarnik" }` — po prawej od kuchenki; bez piekarnika kafelek jest wolną podłogą (`objectAt` z `levels`).
  Stuknięcie (`main.js`: `stove`, `table`, `oven`) — arkusz „Kuchnia”.
- `render/interior.js` `kitchenOven(context, x, y)` — rysunek ikony `paintKitchenGear("piekarnik")` przesunięty
  o (−0,05; −0,2) i powiększony 1,1 ×.
- Przepisy z `oven: true` (chleb kukurydziany, zapiekanki, ciasta, ciasteczka, grzybowa zapiekanka, miodownik) do
  tego czasu mają w karcie „Potrzebny piekarnik — zamówisz go u Pójdźki Poli.” i wyłączone „Gotuj” (KU2).

### 9zu.3. Miedziane garnki (`sim/forge.js`, `ui/forge-sheets.js`, `state.js`)

- `POTS = { money: 2500, ore: { "ruda:miedz": 8 } }`, `potsCost(state)` (ze zniżką Bogny), `potsOffered(state)` (w domu
  jest Kuchnia — `levels.dom ≥ KITCHEN_DOM_LEVEL`), `forgePots(state)`: Kuźnia zamknięta → `kuznia-zamknieta`, bez
  Kuchni → `zablokowane`, już są → `juz-jest`, brak Dziupaków / rudy → jak przy kuciu (`za-malo-dziupakow`,
  `brak-rudy` z `missing`); udane — płatność (ruda z plecaka, potem ze skrzyni) i `state.levels.garnki = 1` (od razu).
- `forgeOffers(state).pots` — `{ cost, owned, check }` albo `null` (bez Kuchni).
- Arkusz Kuźni: po „Na wyprawę” grupa `[data-forge-group="kuchnia"]` „Do kuchni” z wierszem „Miedziane garnki”
  (ikona `sprzet:garnki`, „jakość dania zaokrąglana w górę · wiszą nad kuchenką”, koszt z rudą albo „Masz — wiszą
  w Kuchni”, „Wykuj” / „Masz” — `data-forge-buy="garnki"`, komunikat „Miedziane garnki wiszą już nad kuchenką!”).
  Pod listą Kuźni — przepisy Bogny (`recipeShop("kuznia")`).
- `loadState`: `levels.garnki` — 0 albo 1 (garnki są poza `UPGRADES`, więc normalizowane osobno).
- Arkusz „Kuchnia”: z garnkami notka `p.farma-kitchen-pots` „Miedziane garnki wiszą nad kuchenką — jakość dania
  w górę.”; jakość z `planCook` liczy się z zaokrągleniem w górę (`dishQuality(…, hasPots)`, KU1).
- `render/interior.js` `copperPotsOnWall(context, x, y)` — `paintKitchenGear("garnki")` w skali 2,2 × 1,8 na ścianie
  nad kuchenką (x kuchenki − 0,6; y 1,5), gdy `state.levels.garnki`.

### 9zu.4. Rysunki sprzętu (`render/art/dishes.js` → `paintKitchenGear(context, id)`)

- `piekarnik`: kremowy korpus `#fff6e3` (0,72 × 0,78, zaokrąglenie 0,1), różowy pas z pokrętłami (2 czerwone
  `#e8465a`, 1 zielone `#7cc96a`), uchwyt `#c9c3d3`, drzwiczki `#5b4a6b` z okienkiem `#ffb347` (poświata), bochenek
  `#d9963a` z trzema nacięciami, błysk.
- `garnki`: drążek `#a0683f` z dwoma szarymi uchwytami `#8f88a3`, trzy garnki `copperPot` (miedź `#e08a4f`, brzeg
  i rączka ciemniejsze — `shade`, błysk) o szerokości 0,26 / 0,32 / 0,2 na hakach.
- `paintItemIcon`: `sprzet:<id>` → `paintKitchenGear` (klucze `sprzet:` służą tylko ikonom — nie trafiają do plecaka).

### 9zu.5. Ulubione dania przyjaciół

Od KU1 (rozdz. 9zs.4): każdy lubi dania (`danie:*` w `UNIVERSAL.liked`), a 12 osób ma ulubione danie — Klementyna
(Zupa dyniowa), Henio (Sałatka owocowa), Pola (Chleb kukurydziany), Bartek (Placki ziemniaczane), Flora (Herbatka
lawendowa), Ola (Ciasteczka waniliowe), Bogna (Gulasz górnika), Kret Wiesław (Grzybowa zapiekanka), Borsuk Bazyli
(Miodownik), Aurora (Curry z dalekich stron), Fryderyk (Pralinki kakaowe), Gabrysia (Kandyzowana żurawina). W księdze
„Przyjaciele” te dania są wśród ulubionych do odkrycia („?”).

### 9zu.6. Testy

- `tests/unit/farma-kuchnia-sprzet.test.mjs` (nowy, 4 testy): piekarnik (oferta po Kuchni, koszt, brak plonów,
  zamówienie, gotowy rano, chleb się piecze, obiekt w Kuchni tylko z piekarnikiem), garnki (bez Kuchni, Kuźnia
  zamknięta, brak rudy, ruda z plecaka i skrzyni, „juz-jest”, jakość w górę, zapis 0/1), przepisy w 6 sklepach dopiero
  po Kuchni, ikony sprzętu.
- `tests/unit/farma-wnetrza.test.mjs`: dom z piekarnikiem — każdy mebel osiągalny.
- `tests/e2e/telefon/farma-kuchnia.spec.js`, drugi test (telefony): bez Kuchni — brak przepisów w sklepie; Zupa
  dyniowa u Klementyny („Znasz”), chleb u Bartka („Potrzebny piekarnik”), piekarnik w Warsztacie → rano w Kuchni
  (23, 3) → stuknięcie piekarnika → chleb upieczony; garnki w Kuźni (od razu), przepisy Bogny; przepis na kramie
  gościa.

## 9zv. Kuchnia — Koszyk na drogę (etap KU4 etapu 4, Analiza 10 rozdz. 4.6, 2026-12-14)

Danie z Kuchni pomaga w kopalni: w Przedsionku Sówka wkłada jedno danie z plecaka do „Koszyka na drogę”, zjada je przy
„Schodzę!” i ma mały bonus do końca tej wyprawy (także po omdleniu — do powrotu). Bonusy dodają się do `heroStats`
i łączą się z Iskierkami wyprawy i Sowim Drzewkiem; przy ★★★ żaden nie jest mocniejszy niż jedna Iskierka.

### 9zv.1. Logika (`sim/mine.js`)

- Importy: `itemInfo` (data/items.js), `MEAL_EFFECT_IDS`, `RECIPE_IDS`, `effectValue` (data/recipes.js), `countOf`,
  `takeFrom` (sim/bag.js).
- Zapis: `defaultMine().meal = null` — klucz dania wybranego na następną wyprawę; `normalizeMine` i `normalizeRun`
  zostawiają `meal` tylko, gdy `isMealKey` (nieznane danie, plon, liczba → `null`; stary zapis bez pola — `null`).
  Wyprawa ma własne `run.meal` (danie zjedzone przy zejściu), wynik wyprawy — `last.meal` (`finishRun`).
- **`isMealKey(key)`** — napis `danie:…` z przepisem w katalogu (`itemInfo(key).recipe`).
- **`mealBoosts(key)`** → obiekt z 9 kluczami `MEAL_EFFECT_IDS` (zera), do których dodaje się `effectValue(effect,
quality)` każdego bonusu dania (`itemInfo(key).recipe.effects`, jakość z klucza). Bez dania / nieznane — same zera.
- **`chooseMeal(state, key)`** — `key === null` → `mine.meal = null` (`{ ok: true, meal: null }`); nie-danie →
  `{ ok: false, reason: "zablokowane" }`; brak w plecaku (`countOf(state.bag, key) < 1`) → `brak-przedmiotu`; inaczej
  `mine.meal = key`. Danie zostaje w plecaku do zejścia.
- **`bagMeals(state)`** → `[{ key, count }]` dań z plecaka (`isMealKey`, liczba > 0) w kolejności `RECIPE_IDS`,
  przy tym samym przepisie najpierw lepsza jakość (`indeks × 10 − jakość`).
- **`packedMeal(state)`** — `mine.meal`, jeśli jest jeszcze w plecaku; inaczej `null`.
- **`heroStats(mine, cls, loadout, sparks, buds, meal = null)`** — szósty argument; `food = mealBoosts(meal)`:
  `maxHp + food.hp`; `damage = moc × klasa × (Siła ? 1,2 : 1) × (1 + tree.damage) × (1 + food.damage) + Kowadełko`;
  `cooldown × (1 − food.cooldown)`; `loot + food.loot`; `chest + food.chest`; `light + food.light`;
  `speed + food.speed`. Nowe pola: `meal` (klucz albo `null`), `oreChance` (= `food.ore`), `regen` (= `food.regen`,
  0 — brak).
- **`startRun`** — po pąkach drzewka: `meal = packedMeal(state)`; jest → `takeFrom(state.bag, meal, 1)` (Sówka zjada
  jedno); gdy w plecaku nie ma już takiego dania (`!packedMeal`) — `mine.meal = null` (zostało jeszcze — wybór
  zostaje na następną wyprawę). `heroStats(…, buds, meal)` (pełne zdrowie z bonusem) i `run.meal = meal`.
- **`runStats(state)`** przekazuje `run.meal` — bonus działa do końca wyprawy także po zapisie i odczycie.
- **`descend(state)`** — „odpoczynek”: `before = run.level`; po zejściu, gdy `before > 0` (nie przy pierwszym zejściu
  z Przedsionka) i `regen` > 0, a `floor(level / regen) > floor(before / regen)` (zejście minęło wielokrotność
  `regen`, także tunelem), Sówka dostaje `rest = min(1, maxHp − hp)` połówek serduszka. Wynik ma nowe pole `rest`
  (0 albo 1).
- **`breakRock(state, index)`** — „bogata żyła”: `rich = oreChance > 0 && drop zaczyna się od "ruda:" &&
createRng(`${level.key}:danie:${index}`).chance(oreChance)` → +1 do liczby rudy (osobne ziarno — reszta łupów
  i drabina bez zmian; kryształy i zwykłe kamienie bez dodatku).

### 9zv.2. Przedsionek (`ui/mine-sheets.js`)

- Importy: `bagMeals`, `chooseMeal`, `packedMeal` (sim/mine.js), `mealEffectsText` (data/recipes.js), `kitchenOpen`
  (sim/kitchen.js). Pomocnik `mealBonus(key)` = `mealEffectsText(recipe.effects, quality)` dania.
- `lobby()` — linijka zestawu klasy liczy `heroStats(mine, cls, undefined, [], state.tree?.buds || [],
packedMeal(state))` (serduszka z daniem); pod listą slotów (gdy wybrana klasa) **`mealRow(state)`**: bez Kuchni
  (`kitchenOpen`) i bez dań w plecaku — nic; inaczej `ul.farma-items.farma-mine-meal` z wierszem
  `li.farma-item[data-mine-meal=<klucz albo "">]` (przez `finishRow`): ikona dania 40 px (`lootPic`) albo pusta
  ramka, „Koszyk na drogę: Zupa dyniowa★★★” / „Koszyk na drogę: pusty”, opis: „Sówka zje je przy zejściu — <bonusy>”
  / „Wybierz danie z plecaka — Sówka zje je przy zejściu i będzie silniejsza do końca wyprawy.” / (bez dań) „Ugotuj
  danie w Kuchni i weź je w plecaku — doda sił na wyprawę.”, przycisk „Zmień” / „Wybierz”
  (`data-mine-change="meal"`) → `mealPicker()`.
- **`mealPicker()`** — arkusz „Koszyk na drogę” (`className: "is-mine-pick"`): notka „Jedno danie na wyprawę: Sówka
  zje je przy „Schodzę!”, a bonus działa do końca wyprawy (łączy się z Iskierkami i Sowim Drzewkiem).”; lista
  `bagMeals` — `li.farma-item[data-meal-option=<klucz>]` (wybrane — `.is-chosen`): ikona, „<nazwa> × N”, bonusy,
  przycisk „Weź” / „Wybrane” (wyłączony; `data-meal-pick`) → `chooseMeal`, błąd — `reasonText`, `ctx.onEquip()`
  (zapis), `lobby()`. Bez dań — `li.farma-empty` „W plecaku nie ma dań. Ugotuj coś w Kuchni w domu (albo przełóż
  danie ze skrzyni do plecaka).”. Przyciski: „Bez dania” (`data-meal-none`; `chooseMeal(null)`, zapis, `lobby()`)
  i „Wróć” (główny). Zwracany z `createMineSheets` jako `mealPicker`.
- `result(last)` — po linijce „Przepędzone ćmy…”, gdy `last.meal` to znane danie: `p.farma-note[data-mine-result-meal]`
  „Danie: Zupa dyniowa★★★ — Serduszko: +1 serduszko.”.

### 9zv.3. Ikonka dania na pasku walki (`index.html`, `main.js`, `style.css`)

- `index.html`: w `nav.farma-mine-bar` (pasek walki) przed przyciskiem umiejętności
  `button.farma-mine-potion.farma-mine-food[data-mine-food]` (`aria-label` „Danie z Koszyka na drogę”, `hidden`).
  Analiza 10 mówiła „obok serduszek”, ale w nagłówku iPhone'a SE ikonka zasłaniała połowę serduszek (6 serduszek
  Wojowniczki mieści się tam na styk), więc stoi na pasku walki — w wolnym miejscu między miksturami a umiejętnością.
- `main.js`: import `mealEffectsText`; stała `FOOD_PX = ICON_PX` (34 px); `mealLine(key)` = „<nazwa> — <bonusy>”.
  `refreshMineHud()` — gdy zmienia się `run.meal` (`dataset.food`), w przycisku ikona dania (`iconElement(
items.canvasFor(meal, 34 × iconRatio()), 34)`) i `aria-label` „Danie na wyprawę: <nazwa>”; bez dania — ukryty
  (cały pasek walki i tak jest ukryty w Przedsionku). Stuknięcie — komunikat „Danie na wyprawę: <nazwa> — <bonusy> —
  do końca wyprawy.”.
- `mineStart(cls)` — po „Schodzę!” z daniem: komunikat „Sówka zjada: <nazwa> — <bonusy>.”; zejście drabiną
  z `result.rest` — „Odpoczynek po daniu: +½ serduszka.”.
- `style.css`: `.farma-mine-food` — wygląd mikstury (`.farma-mine-potion`: 56 px wysokości, zaokrąglenie 16 px, białe
  tło), szerokość 56 px, bez odstępów, w siatce paska `grid-row: 1; grid-column: 4; justify-self: start` (w jednej
  komórce z umiejętnością, która ma teraz jawnie `grid-row: 1; grid-column: 4; justify-self: end`); `[hidden]` —
  brak.

### 9zv.4. Bonusy (tabela z `MEAL_EFFECTS`, ★ / ★★ / ★★★)

| Bonus                   | ★             | ★★   | ★★★          | W `heroStats`             |
| ----------------------- | ------------- | ---- | ------------ | ------------------------- |
| Serduszko (`hp`)        | +½            | +½   | +1 serduszko | `maxHp` + połówki         |
| Szybkość (`speed`)      | +6%           | +10% | +15%         | `speed` +                 |
| Siła (`damage`)         | +6%           | +10% | +15%         | `damage` × (1 + …)        |
| Odnowienie (`cooldown`) | 6%            | 10%  | 15%          | `cooldown` × (1 − …)      |
| Skrzynki (`chest`)      | +6%           | +10% | +15%         | `chest` +                 |
| Łupy (`loot`)           | +6%           | +10% | +15%         | `loot` +                  |
| Sowie oczy (`light`)    | +1            | +1   | +2 kafelki   | `light` +                 |
| Bogata żyła (`ore`)     | 25%           | 40%  | 60%          | `oreChance` (`breakRock`) |
| Odpoczynek (`regen`)    | co 8 poziomów | co 6 | co 5         | `regen` (`descend`)       |

### 9zv.5. Strojenie (`scripts/farma-kopalnia-symulacja.mjs`, tryb `danie`)

- Trzeci argument `danie` albo `danie:<przepis>` (`/^danie(?::(\w+))?$/`; nieznany przepis — błąd): przed każdą
  wyprawą `state.bag[<danie ★★★>] += 1` i `chooseMeal` (domyślnie `danie:zupaDyniowa:3`). Podsumowanie klasy ma
  dopisek „(z daniem danie:…:3)”. Przykład: `node scripts/farma-kopalnia-symulacja.mjs 30 6 danie:kapusniak`.
- Wynik (30 dni × 6 farm, mediana wyprawy / najgłębiej): bez dania 11–14 / 16–20; Zupa dyniowa ★★★ (+1 serduszko)
  +0–1 / +0–2; Placki ziemniaczane (siła), Sałatka wiosenna (szybkość) — bez zmian (gracz-symulator nie korzysta
  z szybkości, a siła nie zmienia, kiedy wraca). Odpoczynek z Analizy (co 4 / 3 / 2 poziomy) dawał przy ★★★ +2–3
  poziomy wyprawy i do +5 „najgłębiej” — za dużo względem celu (mniej niż poziom broni z Kuźni, ok. 0,5–1 poziomu);
  próby co 6 / 5 / 4 (+1–2) i co 8 / 6 / 5 (+0–1) — zostało **co 8 / 6 / 5** (tyle co serduszko ★★★).

### 9zv.6. Testy

- `tests/unit/farma-kuchnia-koszyk.test.mjs` (nowy, 8 testów): 9 bonusów × jakość ★–★★★ z tabeli, `heroStats`
  z daniem (każdy bonus, łączenie z Iskierką „Siła”), wybór dania (tylko danie z plecaka, kolejność `bagMeals`,
  „Bez dania”, wybór znika bez dania), zejście (jedno danie zjedzone, pełne zdrowie z bonusem, zapis i odczyt
  w trakcie wyprawy, omdlenie — `last.meal`, ostatnie danie czyści wybór, bez dania — bez bonusu), danie sprzedane
  przed zejściem, odpoczynek (★ co 8, ★★★ co 5, nie ponad pełne zdrowie), bogata żyła (+0 albo +1 rudy, ten sam
  rodzaj, nie zawsze), normalizacja zapisu.
- `tests/unit/farma-kuchnia.test.mjs`: `effectText("regen", 1)` „½ serduszka co 8 poziomów”, ★★★ — „co 5 poziomów”.
- `tests/e2e/telefon/farma-kuchnia.spec.js`, trzeci test (telefony): Kuchnia bez dań — „Koszyk na drogę: pusty”
  z podpowiedzią; dwa dania w plecaku → „Wybierz” → lista z bonusami → „Weź”; „Schodzę!” → „Sówka zjada…”, ikonka
  na pasku walki (mieści się na ekranie, ≥ 44 px), serduszka „7 z 7” u Wojowniczki, stuknięcie ikonki — opis, w plecaku
  o jedno danie mniej; powrót — „Danie: …” w wyniku; zapis w emulatorze (`adventure.mine.last.meal`, `meal`, plecak).

## 9zw. Kuchnia w Sowim Świecie (etap KU5 etapu 4, Analiza 10 rozdz. 4.5 i 4.8, 2026-12-14)

Kuchnia łączy się z resztą gry: na tablicy ogłoszeń bywa zamówienie na danie, przyjaciele proszą o ulubione danie,
Wujek Roman ma ostatnie zadanie „Ugotuj pierwsze danie”, a Sowia Akademia, Rekordy i „Jak grać?” liczą i opisują
kuchnię. Zapis bez nowych pól (dania w zamówieniach i prośbach to zwykłe klucze `danie:<przepis>`; stary zapis
działa bez zmian).

### 9zw.1. Zamówienia na dania (`data/recipes.js`, `sim/economy.js`, `ui/sheets.js`, `config.js`)

- `data/recipes.js`: **`DISH_ORDER`** (zamrożony) = `{ rank: 3, chance: 0.4, twoFrom: 5, reasons: ["na obiad",
"na kolację", "na przyjęcie", "na drogę"] }`.
- `sim/economy.js` (importy `DISH_ORDER`, `RECIPES`, `dishKey` z `data/recipes.js`, `isDish` z `data/items.js`):
  - **`orderableDishes(state)`** → przepisy (obiekty z `RECIPES`, w kolejności katalogu): ranga `< DISH_ORDER.rank`
    albo brak znanych przepisów (`state.kitchen.recipes`) — `[]`; inaczej znane przepisy, wypieki (`oven`) tylko przy
    `levels.piekarnik > 0`, i tylko takie, których każdy składnik `plon:<id>` jest wśród `orderablePlants(state)`
    (plony, które da się teraz wyhodować — jak przy zamówieniach na plony). Mąka, cukier, ruda, grzyby, zioła i miód
    nie blokują.
  - **`makeDishOrder(state, rng)`** → `null` bez przepisów; inaczej `entry = rng.pick(orderableDishes)`, klient
    `rng.pick(CUSTOMERS)`, liczba `rank ≥ DISH_ORDER.twoFrom ? rng.int(1, 2) : 1`, nagroda `max(10, round(entry.price ×
liczba × PRICES.order / 5) × 5)` (`PRICES.order` = 1,6 — jak zamówienia na plony; Zupa jarzynowa: 120 Dziupaków),
    `{ id: "z<town.nextOrder>", who, name, reason: rng.pick(DISH_ORDER.reasons), item: dishKey(entry.id) (bez jakości —
oddać można danie dowolnej jakości), count, reward, hearts: count ≥ 2 ? 2 : 1, day }`; `town.nextOrder + 1`.
  - **`refillOrders(state)`** — obok ziarna `farma:<seed>:<dzień>:zamowienia` drugie: `dishRng =
createRng("farma:<seed>:<dzień>:zamowienie-danie")`. Przy każdym wolnym miejscu: `dishWanted = brak dania wśród
zamówień na tablicy && orderableDishes(state).length > 0 && dishRng.chance(DISH_ORDER.chance)` → `makeDishOrder(state,
dishRng)`, inaczej (albo gdy zwróci `null`) `makeOrder(state, rng)`. Najwyżej jedno zamówienie na danie naraz.
    Bez znanych przepisów (albo przed Rangą 3) `dishRng` nie jest w ogóle użyty, więc zamówienia na plony są dokładnie
    takie same jak przed etapem 4 (testy z ziarnami się nie zmieniają).
  - **`deliverOrder`** — za mało (`countAnyQuality(bag, item) < count`): powód `brak-dania` dla dania, `brak-plonow`
    dla plonu. Danie dowolnej jakości (`danie:x`, `danie:x:2`, `danie:x:3`) — `takeAnyQuality` jak przy plonach;
    nagroda, serduszka Rangi i `stats.ordersDone` — bez zmian.
- `config.js`, `REASONS`: `"brak-dania": "Brakuje dania w plecaku — ugotuj je w Kuchni w domu."`.
- `ui/sheets.js` (tablica ogłoszeń, import `isDish`): nazwa w wierszu — danie: `itemInfo(order.item).name` (np. „Zupa
  jarzynowa”), plon: `plantById(…).name`; wiersz dania ma `data-dish-order="<klucz>"`. Tekst „<klient> prosi o 1 ×
  Zupa jarzynowa (na obiad)”, ikona dania ★ (`itemPic`, jak w plecaku), cena z serduszkami i przycisk „Oddaj” jak
  przy plonach; brak dania — komunikat z `brak-dania`.

### 9zw.2. Prośby przyjaciół o ulubione danie (`sim/friends.js`)

- Importy: `isDish`, `itemInfo` (`data/items.js`), `dishKey` (`data/recipes.js`).
- **`requestDishes(state, who)`** → klucze `danie:<przepis>` znanych przepisów (`state.kitchen.recipes`, przez
  `recipeById`; wypiek — tylko z piekarnikiem), dla których `reactionOf(who, klucz) === "loved"`. Dania „lubiane”
  (`liked: ["danie:*"]` u Henia) — bez próśb.
- **`requestOptions(state, who)`** = rzeczy z puli (plony z `orderablePlants` i `mineReach`) z reakcją `loved` albo
  `liked` + `requestDishes(state, who)` → posortowane.
- **`requestValue(key)`** = `REQUEST_VALUE[key] ?? (isDish(key) ? itemInfo(key).recipe?.price : plantById(…)?.sell) ??
0` — danie: cena u Henia (nagroda `max(30, round(cena × 1 × 2,5 / 5) × 5)`; Zupa dyniowa: 1565 Dziupaków).
- **`makeRequest`** — liczba: danie zawsze 1 (`isDish(item) ? 1 : rng.int(1, 3)`).
- `alsoChest(key)` (dawniej `fromMine`) — klucze inne niż `plon:` (ruda, kryształy i od KU5 dania) liczą się
  z plecaka i skrzyni w domu: `requestHave` i `deliverRequest` (najpierw plecak, potem skrzynia) bez innych zmian.
- Przykład: Kózka Bazylia kocha Zupę dyniową — gdy Sówka zna przepis (Kozi Sklepik, 300 Dziupaków), może poprosić
  o 1 × Zupa dyniowa.

### 9zw.3. Zadanie od Wujka Romana (`sim/tutorial.js`)

- Ostatni wpis `GOALS` (po `powieksz`): `{ id: "kuchnia", text: "Ugotuj pierwsze danie — Kuchnię dobudujesz
w Stolarni", done: stats.cooked ≥ 1, reward: { money: 100, items: { "kuchnia:maka": 3, "kuchnia:cukier": 3 } } }`.
  Nagroda przez `deliver` (plecak, gdy pełny — skrzynia); komunikat „Zadanie od Wujka Romana zrobione: Ugotuj pierwsze
  danie — Kuchnię dobudujesz w Stolarni! +100 Dziupaków, 3 × Mąka, 3 × Cukier”. Gracze, którzy już gotowali przed KU5,
  dostają je od razu przy najbliższym `refresh` (po zrobieniu wcześniejszych zadań).

### 9zw.4. Podsumowanie, Sowia Akademia, Rekordy, „Jak grać?”

- `state.js` (import `dishesCooked` z `sim/kitchen.js`), **`summaryOf`**: `cooked: count(stats.cooked)` (ugotowane
  dania razem) i `dishes: dishesCooked(state)` (różne dania — przepisy z licznikiem > 0).
- `main.js`: `counters(state)` ma też `cooked` (przyrosty → `gains.cooked`), `reportProgress` dokłada `dishes` do
  zdarzenia `EVENTS.IDLE`.
- `shared/meta/academy.js`:
  - `TASK_POOL` — zadanie dnia `{ id: "farma-cook", game: "farma", metric: "farmaCooked", type: "delta", target: 3,
label: "Ugotuj 3 dania w Sowiej Farmie" }` (po `farma-gifts`).
  - `ACHIEVEMENTS` (po „Zielnik 90”): **Kucharka** (`kucharka`, „Ugotuj 10 różnych dań w Kuchni Sowiej Farmy.”,
    `goals: [["farmaDishes", 10]]`, 100 PD, 10 piórek) i **Szefowa kuchni** (`szefowa-kuchni`, „Ugotuj 25 różnych
    dań…”, `[["farmaDishes", 25]]`, 150 PD, 15 piórek); ikonki `ACHIEVEMENT_ICONS.kucharka` i
    `ACHIEVEMENT_ICONS["szefowa-kuchni"]`.
  - `academyCalls(EVENTS.IDLE)` dla `farma`: `gains.cooked > 0` → `push(game, "farmaCooked", gains.cooked, "add")`;
    zawsze `push(game, "farmaDishes", detail.dishes)` (tryb „max”; starsze zdarzenie bez pola — `push` je pomija).
- `shared/meta/achievement-icons.js` — dwie nowe ikonki SVG 32 × 32 (`svg()`, kontur `K` = #3b2f4a, biały błysk):
  - `kucharka` — miedziany garnek (#e08a4f, ciemniejszy pasek #b8643a) z dwiema rączkami, w środku pomarańczowa zupa
    (#ffb347) z kawałkami marchewki i zieleniny, trzy smużki pary (#c9c3d3), drewniana chochla (#a0683f / #c98a4f),
    biały połysk na boku i na brzegu.
  - `szefowa-kuchni` — biała czapka kucharska (#fffaf2) z trzema bufkami, fałdki (#e5dff0), lawendowa opaska (#b394e6)
    ze złotą gwiazdką (`star(16, 25.7, 2.6)`), biały błysk na bufce, listek pietruszki (#7cc96a).
  - Obie są w `ACHIEVEMENT_ICON_IDS` (Atlas grafik, sekcja Dziupli).
- `shared/menu/owl-tab.js`, `IDLE_SUMMARY.farma` — dwa wiersze Rekordów: `["cooked", "Ugotowane dania"]`, `["dishes",
"Różne dania"]`.
- `shared/meta/guides-data.js` — 12. karta Sowiej Farmy: `{ id: "kuchnia", title: "Kuchnia i Koszyk na drogę", text:
"Z trzecią rozbudową domu w Stolarni dostajesz Kuchnię…", sprite: "sowa-radosc", gesture: "tap", tip: "Od Rangi 3
na tablicy ogłoszeń bywa zamówienie na danie, a przyjaciele czasem proszą o swoje ulubione." }` (bez kozich odmian).

### 9zw.5. Haki testowe (`main.js`)

- Importy: `refillOrders` (`sim/economy.js`), `GOALS` (`sim/tutorial.js`).
- `doneGoalsBut(id)` — `tutorial.goals` = wszystkie zadania Wujka oprócz `id` (bez nagród), `refresh()`.
- `freshBoard()` — `town.orders = []`, `refillOrders(state)` (jak rano tego dnia), `refresh()` → kopia zamówień.

### 9zw.6. Symulator ekonomii z kuchnią (`sim/bot.js`, `scripts/farma-symulacja.mjs`)

- `sim/bot.js` — stałe `KITCHEN_SHARE = 0.25` (część zebranych plonów, którą symulator gotuje), `RECIPE_RESERVE =
1500` (przepis kupuje, gdy po zakupie zostaje tyle Dziupaków), `KITCHEN_CREDIT_MAX = 60`. Zmienne modułu: `journal`
  (dziennik dnia w `simulate`) i `credit` (plony „do garnka” — 25% zebranych, także z poprzednich dni, najwyżej 60;
  zerowany na starcie `simulate`). Nic z tego nie trafia do stanu gry.
- `playDay(state, { cozy, kitchen })` z `kitchen: true`: po zbiorze `credit += przyrost stats.harvested × 0,25`,
  `credit = cookDishes(state, credit)`; po ulepszeniach `learnRecipes(state)`; `sellExtra` i `plantAll` dostają flagę.
  - `cookDishes` — bez Kuchni nic; najpierw dania z zamówień na tablicy (brakujące sztuki, z dokupioną mąką
    i cukrem); potem, dopóki starcza budżetu: spośród znanych przepisów (bez blokady `cookBlock`) z planem `planCook`,
    który nie bierze plonów odłożonych na ulepszenia i zamówienia (`keepsReserve` z `wanted`), wybiera ten z największym
    zyskiem `sellPrice(danie, "targ") − wartość składników na targu` (> 0) i plonami ≤ budżet; gotuje jedno
    (`cookLogged` — wartość składników i liczba dań do dziennika). Gdy nic nie pasuje, a jakiemuś przepisowi brakuje
    tylko mąki albo cukru — dokupuje je w Kozim Sklepiku (`buyStaples`, gdy zostaje ≥ 200 Dziupaków) i próbuje znów.
  - `learnRecipes` — raz dziennie najtańszy nieznany przepis z otwartych sklepów (`recipeOffers` dla sklepów z
    `RECIPES[].from.shop`), bez wypieków bez piekarnika, tylko z plonów, mąki i cukru (symulator nie chodzi do kopalni),
    gdy po zakupie zostaje `RECIPE_RESERVE`.
  - `plantAll(state, { kitchen })` — co czwarty sadzony kafelek (bez własnych nasion) to plon pod przepis:
    `kitchenRecipe(state, areaId)` wybiera znany przepis z samych plonów (i mąki, cukru), bez piekarnika, którego
    wszystkie plony są w Kozim Sklepiku, pasują do miejsca i dojrzeją przed końcem pory roku, z największym `(cena −
ceny plonów) / dni rośnięcia`; `kitchenSeed` sieje ten jego plon, którego (w plecaku + rosnącego) jest najmniej
    względem przepisu.
  - `sellExtra(state, kitchen)` — sprzedaje też dania (Heniowi; poza tymi z zamówień), a z kuchnią zostawia plony
    przepisów z `kitchenRecipe` (do dwóch dań zapasu).
- `simulate(state, days, { cozy, kitchen })` → także `days: [{ day, earned, kitchen: { sales, orders, ingredients,
recipes, cooked } }]` (zarobek `stats.earned` dnia; kuchnia: sprzedaż dań, nagrody za zamówienia na dania, wartość
  składników na targu, zakup przepisów, liczba dań).
- `scripts/farma-symulacja.mjs [dni] [farmy] kuchnia` — każda farma gra z kuchnią i drugi raz bez niej; wypisuje dania,
  sprzedaż, zamówienia, składniki, przepisy i Dziupaki bez kuchni, a na końcu tabelę okresów po 56 dni: zarobek farmy
  na dzień (bez kuchni), zysk kuchni na dzień (`sprzedaż + zamówienia − składniki − przepisy`) i udział. Nieznany tryb
  — błąd.
- **Wynik (2026-12-14, 4 farmy, 224 dni):** Kuchnia (dom poziom 2) w symulatorze od 55.–76. dnia; 78–128 dań na
  farmę.

| Okres       | Farma (Dziupaki na dzień, bez kuchni) | Kuchnia (zysk na dzień) | Udział kuchni |
| ----------- | ------------------------------------- | ----------------------- | ------------- |
| dni 1–56    | 644–856                               | −11–0                   | −1–0%         |
| dni 57–112  | 1879–2702                             | −95–−86 (przepisy)      | −5–−3%        |
| dni 113–168 | 3327–3803                             | +71–92                  | +2–3%         |
| dni 169–224 | 3720–3957                             | +27–76                  | +1–2%         |

Kuchnia nie przebija farmy (ryzyko z Analizy 10: „gotowanie wszystkiego = +30%”): po spłacie przepisów daje +1–3%,
mniej niż szacowane +5–7%, a Dziupaki na koniec są o 2–8% niższe (co czwarty kafelek pod tańsze plony przepisów) —
dania są przede wszystkim na wyprawy, prezenty, zamówienia i prośby. Ceny dań bez zmian.

### 9zw.7. Testy

- `tests/unit/farma-kuchnia-swiat.test.mjs` (nowy, 7 testów): zamówienia na dania (od Rangi 3, najwyżej jedno, nagroda
  1,6 × cena, oddanie dania dowolnej jakości, `brak-dania`), piekarnik, pory roku i powtarzalność ziarna (bez przepisów
  — te same zamówienia co przed KU5), prośby o ulubione danie (danie ze skrzyni, nagroda 2,5 × cena), zadanie Wujka
  `kuchnia` z nagrodą, `summaryOf`, Akademia (`farmaCooked`, `farmaDishes`, osiągnięcia, ikonki SVG bez emoji),
  Rekordy i 12. karta „Jak grać?”, symulator z kuchnią (do otwarcia Kuchni gra jak bez niej, dania gotowane
  i sprzedane, bez długów, bez zapchania plecaka nasionami).
- Zmienione: `farma-rozbudowa-zadania` (`powieksz` przedostatnie, potem `kuchnia`), `farma-festyny-zadania`
  (`stats.cooked = 1` przy „wszystkie zadania zrobione”), `farma-akademia` i `farma-rosliny-swiat` (12 kart,
  30 osiągnięć), `academy.test` (`dishes`, `gains.cooked`), `meta.test` (farma ≤ 12 kart).
- `tests/e2e/telefon/farma-kuchnia.spec.js`, czwarty test (telefony): Ranga 3 i Kuchnia, tablica od nowa w kolejnych
  dniach (`freshBoard`) aż do zamówienia na danie (najwyżej jedno), wiersz z ikoną i „prosi o 1 × …”, „Oddaj” bez
  dania — „Brakuje dania w plecaku”, z daniem ★★ — nagroda; zadanie Wujka po ugotowaniu Zupy jarzynowej (komunikat
  w polu `[data-live]` — w grze widać jeden komunikat naraz, ten czeka w kolejce), mąka w plecaku, zapis w emulatorze
  (od 2026-12-20 test najpierw wywołuje `saveNow()` i `SowieCloud.flush()`: w trakcie dnia gra zapisuje do 30 s,
  a odpytywanie bazy czeka tylko 5 s — bez tego test czasem nie zdążał); menu — „Jak grać — Sowia Farma”: 12 kart,
  ostatnia o kuchni.

## 9zx. Zagroda — logika (etap Z1 etapu 4, Analiza 11, 2026-12-14)

Prośba właściciela (2026-12-03): „Chcę mieć "Zagrodę" na farmie jako upgrade, ale zamiast krów, owiec, świń itd będą
rośliny z głowami zwierząt. […] Te rośliny nie podlegają zasadzie zmiany w kozie odmiany. Materiały z roślin-zwierząt
będą używane do gotowania.” Etap Z1 to **sama logika**: Zagrody nie ma jeszcze na mapie ani w ofercie Stolarni
(`hidden` — rozdz. 9zx.2), więc gracz nic nie widzi i niczego nie może zepsuć — bez napisu „Wkrótce otwarcie”.
Roślinki-zwierzątka są już w katalogu (z rysunkami), bo katalog roślin czytają ikony, Zielnik i testy.

### 9zx.1. Miejsce `zagroda` (`config.js`, `sim/areas.js`)

- `AREAS.zagroda` = `{ name: "Zagroda", kind: "grid", accepts: ["zagroda"], seasonal: false, rain: true,
sprinklers: false, pests: [], hoe: false, waterDays: 1, pen: true }` — siatka pod gołym niebem: deszcz (i śnieg)
  podlewa jak pole (`morningWater`), bez motyki (puste kafelki to `"stol"` jak w szklarni — `emptyTile`), bez
  zraszaczy, strachów i szkodników (gołębie i dziki mają swoje listy miejsc w `creatures.js`). `pen: true` włącza
  zasady Zagrody: pogłaskanie zamiast nawozu (`fertilize` → `"bez-nawozu"`), korytko i sen zimą.
- `PEN` (`config.js`) = `{ trough: 2, winter: 3, base: { silver: 0.1, gold: 0.02 }, pet: { silver: 0.2, gold: 0.08 } }`
  — poziom korytka, poziom ciepłej wiaty i szanse jakości (rozdz. 9zx.4).
- `REASONS`: `"juz-poglaskana"` („Już dziś pogłaskana — jutro znowu!”), `"nie-do-glaskania"` („Głaskanie lubią
  roślinki-zwierzątka z Zagrody.”), `"bez-nawozu"` („W Zagrodzie nawóz nie jest potrzebny — roślinki wolą
  pogłaskanie.”).
- `sim/areas.js`: `GRID_SIZES.zagroda = ZAGRODA_SIZES` (`data/upgrades.js`: `[[0, 0], [2, 2], [4, 2], [6, 2]]` — dwa
  rzędy, nowe miejsca dochodzą z prawej; `syncAreas` przechodzi teraz po `Object.keys(GRID_SIZES)`, więc stary zapis
  dostaje pustą siatkę 0 × 0, a po rozbudowie kafelki zostają na swoich współrzędnych). Nowa funkcja
  **`penAsleep(state, areaId)`** — `true`, gdy miejsce ma `pen`, jest zima (`seasonOf(state.day) === "zima"`) i poziom
  Zagrody `< PEN.winter`.
- Pola kafelka roślinki-zwierzątka (opis na początku `sim/areas.js`): `pet` — dzień ostatniego pogłaskania, `petDays`
  — ile nocy wzrostu od ostatniego zbioru roślinka była przed nimi pogłaskana, `careDays` — ile było wszystkich takich
  nocy. `clearPlant` (`sim/pests.js`) usuwa je razem z rośliną.

### 9zx.2. Ulepszenie `zagroda` (`data/upgrades.js`, `sim/economy.js`)

- `UPGRADES.zagroda` = `{ shop: "stolarnia", kind: "level", names: ZAGRODA_NAMES, requires: { dom: 2 }, hidden: true,
levels: [cost(5000, {}, { warzywo: 20 }), cost(14000, {}, { kwiat: 20 }), cost(30000, {}, { egzotyczna: 20 })] }` —
  warunek: pokój Kuchnia w domu (dom poziom 2). `ZAGRODA_NAMES` = „Zagroda”, „Zagroda z płotkiem (4 miejsca)”,
  „Korytko w Zagrodzie (8 miejsc)”, „Ciepła wiata w Zagrodzie (12 miejsc)” (indeks = poziom, jak `FENCE_NAMES`).
- **`hidden: true`** — `upgradeAvailable` zwraca `false` dla ulepszenia z `hidden`, więc Stolarnia go nie pokazuje
  i nie da się go zamówić. W etapie Z2 (Zagroda na mapie) `hidden` znika.
- `state.levels.zagroda` dochodzi samo (`UPGRADE_IDS`), w starym zapisie — 0.

### 9zx.3. Roślinki-zwierzątka w katalogu (`data/plants.js`)

Pięć roślin dopisanych na końcu `PLANTS` (identyfikatory są na zawsze) pomocnikiem
`animal(id, name, place, options)` = `plant(…, { category: "zagroda", noSurprise: true, unlock: { pen: true }, … })`:

| id          | Nazwa              | Miejsce | `days` | `regrow` | `yield` | `seed` | `sell` | `product`     | Dodatek                                  |
| ----------- | ------------------ | ------- | ------ | -------- | ------- | ------ | ------ | ------------- | ---------------------------------------- |
| `krowka`    | Mlecz-krówka       | zagroda | 7      | 2        | 1       | 400    | 45     | „Mleko”       | —                                        |
| `kurka`     | Kurkowy krzaczek   | zagroda | 5      | 2        | 2       | 350    | 20     | „Jajko”       | —                                        |
| `swinka`    | Boczkowiec         | zagroda | 9      | 4        | 1       | 600    | 90     | „Boczek”      | —                                        |
| `owieczka`  | Wełnianka-owieczka | zagroda | 8      | 3        | 1       | 500    | 60     | „Serek owczy” | `bonus: { item: "welna", chance: 0.35 }` |
| `kaczuszka` | Kaczeńczyk         | staw    | 6      | 2        | 1       | 450    | 35     | „Kacze jajo”  | —                                        |

- Formy do zdań: „butelkę / butelki / butelek mleka”, „jajko / jajka / jajek”, „plaster / plastry / plastrów
  boczku”, „serek owczy / serki owcze / serków owczych”, „kacze jajo / kacze jaja / kaczych jaj”. Wygląd:
  `look: { family: "zwierzatko", color, accent }` (kolor kopczyka z nasionkami na etapie 0: krówka `#fffaf2`, kurka
  `#fff6e3`, świnka `#ffb3c7`, owieczka `#f7f3ff`, kaczuszka `#ffe066`).
- Nowe pola rośliny: **`noSurprise`** (`Boolean(options.noSurprise)`) — `sow` nie losuje wtedy `SURPRISES` (kozie
  odmiany); `product` roślinki-zwierzątka to nazwa składnika. Nowy warunek odblokowania **`unlock: { pen: true }`**.
- `isAnimal(entry)` = `entry?.category === "zagroda"`.
- `validatePlants`: miejsce `zagroda` jest znane; roślinka-zwierzątko musi mieć `regrow`, niepusty `product`,
  `noSurprise`, nie może być w `SURPRISES` ani mieć `from`, a odblokowanie musi być `pen`; zwykła roślina z
  `place: "zagroda"` to błąd („w Zagrodzie rosną tylko roślinki-zwierzątka”). `"pen"` jest na liście znanych warunków.
- Katalog ma teraz **101 roślin** (`PLANTS.length`): Zielnik liczy roślinki jak inne gatunki (progi 30 / 60 / 90 bez
  zmian).

### 9zx.4. Przedmioty, plecak i ceny (`data/items.js`, `sim/bag.js`, `sim/economy.js`)

- Sadzonka roślinki ma klucz **`nasiona:<id>`** (siew, „Wykop”, sklep i symulator działają jak przy nasionach), ale
  `itemInfo` nazywa ją „Sadzonka: Mlecz-krówka”. Plon to `plon:<id>[:2|:3]` (jakość jak u plonów), a `itemInfo` nazywa
  go nazwą składnika z gwiazdkami („Mleko”, „Jajko ★★★”). `isAnimalGoods(key)` — plon roślinki-zwierzątka.
- `SPECIALS.welna` = `{ name: "Kłębek wełny", sell: 35 }` — klucz `welna` (jak `miod`): kupuje go tylko Henio na targu.
- `bagGroup`: składniki z Zagrody → grupa **„Do kuchni”** (`kuchnia`, razem z mąką i cukrem); sadzonki — „Nasiona
  i sadzonki”; wełna — „Specjalne”.
- `unlockMet`: `unlock.pen` → `levels.zagroda ≥ 1`, a dla rośliny ze stawu (Kaczeńczyk) także `levels.akwarium`.
  Nowe odblokowania pokazuje Poranek jak inne rośliny.
- Kozi Sklepik: `SEED_GROUPS.zagroda = "Do Zagrody"` (ostatnia grupa nasion, przed nawozami); `seedGroup(entry)` daje
  roślinkom-zwierzątkom grupę `zagroda` (także Kaczeńczykowi), innym — miejsce uprawy; sortowanie po grupie, potem po
  kolejności katalogu. Zniżka przyjaciela działa.
- `pickHit` pomija roślinki-zwierzątka; `orderablePlants` (zamówienia i prośby) i tak bierze tylko pole, ogród
  i szklarnię.
- **`sellPrice`** dla składnika z Zagrody: tylko `targ` i `skrzynka`, cena `sell × qualityMultiplier(jakość)` (bez
  wahania dnia, hitu i tęczy), premia przyjaciela (`sellBonus`) i „Uczciwa skrzynka” (`farmBoosts(state).box`) działają;
  zaokrąglenie `Math.round`, najmniej 1. Kwiaciarnia — 0.
- **„Sprzedaj wszystkie plony”**: `sellAll` (targ) i `shipAllToBox` (skrzynka) pomijają `isAnimalGoods` — składniki
  zostają na gotowanie; pojedynczo da się je sprzedać i odłożyć do skrzynki (`boxCrops` dalej je zwraca). W oknie
  skrzynki przycisk „Sprzedaj wszystkie plony” jest wyłączony, gdy w plecaku są tylko składniki z Zagrody
  (`ui/sheets.js`).

### 9zx.5. Siew, wzrost i zbiór (`sim/actions.js`, `sim/day.js`)

- `sow`: `const surprise = !entry.noSurprise && SURPRISES[entry.id]` — roślinka zawsze wyrasta sobą. Siać można tylko
  tam, gdzie `accepts` zawiera `place` (Zagroda — 4 roślinki, akwarium-staw — Kaczeńczyk), o każdej porze roku.
- `growNight`: dla każdego miejsca `asleep = penAsleep(state, areaId)`. Roślinka-zwierzątko, która nie jest dojrzała
  i nie śpi, dostaje noc opieki: `careDays += 1`, a gdy `tile.pet === state.day` — także `petDays += 1`. Gdy `asleep`,
  roślina tylko śpi (`result.slept += 1`): nie rośnie i nie wysycha (`dry` bez zmian). Reszta wzrostu jak dawniej
  (podlana rośnie o 1, sucha — `dry += 1`).
- `morningWater`: w miejscu z `pen` i `levels.zagroda ≥ PEN.trough` korytko podlewa co rano wszystkie kafelki (jak
  deszcz). Nagłówek `sim/day.js` opisuje to w kolejności nocy.
- `harvest`: składnik trafia do plecaka (pełny — „Plecak pełny!”, roślinka czeka); `stats.zagroda += count`;
  roślinka odrasta (`regrow`: `age = days − regrow`, `harvests + 1`, `dry = 0`) i kasuje `petDays` i `careDays`
  (opieka liczy się od nowa; `pet` zostaje, bo głaskać można raz dziennie). Wełnianka losuje dodatek (trzecie
  losowanie ziarna zbioru) — `welna` do plecaka albo do skrzyni.
- `isSleeping(state, areaId, tile)`: `true` także, gdy `penAsleep`; `thirstyCount` pomija śpiące roślinki z Zagrody.

### 9zx.6. Pogłaskanie i jakość (`sim/actions.js`)

- **`pet(state, areaId, index)`**: brak rośliny → `"nic-tu-nie-ma"`, roślina nie-zwierzątko → `"nie-do-glaskania"`,
  już dziś (`tile.pet === state.day`) → `"juz-poglaskana"`; inaczej `tile.pet = state.day`, `stats.petted += 1`,
  wynik `{ ok: true, type: "pet", areaId, index, plant }`. Działa w Zagrodzie i w akwarium-stawie, także na roślince
  gotowej albo śpiącej (wtedy nie liczy się do jakości, bo nie ma nocy wzrostu).
- **`unpetted(state)`** — `[{ areaId, index }]` roślinek-zwierzątek w Zagrodzie i stawie niepogłaskanych dziś;
  **`petAll(state, areas = ["zagroda", "staw"])`** — „Pogłaszcz wszystkie” (`{ ok, count, reason }`, nic do
  pogłaskania → `"nic-tu-nie-ma"`).
- **`qualityChances`** dla roślinki-zwierzątka (przed regułą domu): `share = careDays > 0 ? min(1, petDays /
careDays) : 0`; `silver = (bez suchej nocy ? 0,10 : 0) + 0,20 × share`, `gold = (bez suchej nocy ? 0,02 : 0) + 0,08
× share` — podlewana codziennie bez głaskania 10% / 2%, głaskana codziennie 30% / 10%, pomiędzy proporcjonalnie;
  bez nawozu i trzmieli.
- Automatyczne narzędzie (`autoTool`): gotowa → `sierp`, sucha → `konewka`, roślinka-zwierzątko niepogłaskana dziś →
  **`"dlon"`** (nowa czynność w `TOOL_ACTIONS`: `dlon` → `pet`; `useTool` z poziomem 0 — tylko wskazany kafelek).
- `fertilize` w miejscu z `pen` → `"bez-nawozu"`.

### 9zx.7. Zapis (`state.js`)

- `emptyStats` ma nowe liczniki **`zagroda`** (zebrane składniki) i **`petted`** (pogłaskania) — w `STAT_COUNTERS`,
  więc stary zapis dostaje 0.
- `normalizeTile`: `pet`, `petDays`, `careDays` to liczby całkowite ≥ 0, a `petDays ≤ careDays`.
- Po `syncAreas` w `loadState`: roślina znana z katalogu, ale spoza Zagrody (`entry.place !== "zagroda"`), stojąca
  w Zagrodzie (zły zapis) wraca do plecaka jako nasiono albo sadzonka (`seedKey(plantById(entry.from) || entry)`,
  pełny plecak — skrzynia; `deliver`), a kafelek jest czyszczony (`clearPlant`). Nieznane rośliny z nowszej wersji
  zostają. Reguły Firestore bez zmian (to dalej pole `state`).

### 9zx.8. Rysunki (`render/art/zagroda.js`, `render/art/plants.js`, `render/crops.js`, `render/items.js`)

- `ANIMAL_ART` (`{ krowka, kurka, swinka, owieczka, kaczuszka }`, każdy `{ sprout: "round", draw(context, stage,
blink), item(context) }`) — doklejone na końcu `PLANT_ART` (`...ANIMAL_ART`), więc `hasArt`, `paintFarmPlant`
  i `paintProduce` działają jak dla roślin pola. Plik importuje tylko `render/art/kit.js` (bez cyklu modułów).
- Etapy: 0 — kopczyk z nasionkami w kolorze `look.color`, 1 — kiełek, **2** — łodyżka z pąkiem w kolorze główki
  (`bud`), **3** — główka z zamkniętymi oczkami i „Zzz” (`zzz` — dwie literki z łamanych) — roślinka śpi, także po
  zbiorze, gdy plon odrasta, **4** — otwarte oczka (mrugają), policzki, uśmiech i plon.
- Rysunki (jednostki kafelka, (0, 0) — środek linii ziemi): krówka — liście mlecza (`baseLeaves`), łodyga, główka
  (`cowHead`: płatki-uszy, różki, biała buzia w łaty `#6a5a78`, różowy pyszczek z dziurkami nosa, dzwoneczek), na
  etapie 4 boczna gałązka z kwiatowym kubeczkiem mleka (`milkCup`); kurka — krzaczek (`blob` — kółka z jednym
  konturem) z jasnymi plamkami, główka (`chickenHead`: grzebyk z 3 kółek, korale, dzióbek, policzki), gniazdko
  z liści z dwoma jajkami (`nest`); świnka — liście w różowe paski (`stripedLeaf`), kręcony wąs-ogonek (`curl` —
  spirala z konturem), główka (`pigHead`: trójkątne uszy, ryjek), plaster boczku na gałązce (`bacon` — falisty pasek
  z kremowym tłuszczykiem); owieczka — puchata kula (`fluff` — 9 kółek), lawendowa buzia (`sheepFace`), serek na
  liściu (`cheese` — krążek z dziurkami i listkiem); Kaczeńczyk — liść lilii z wcięciem (`lilyPad`), żółta główka
  (`duckHead`: czubek, pomarańczowy dziobek), kacze jajo w kropki (`duckEgg`).
- Obrazki składników (`item`): butelka mleka z niebieską nakrętką i etykietą w łaty, dwa jajka w gniazdku, plaster
  boczku, serek owczy, kacze jajo. `paintWool(context)` — kłębek wełny w kwadracie ikony (nitki w kółku przyciętym
  `clip`, luźny koniec) — `paintItemIcon` rysuje go dla `welna`.
- `render/crops.js`: `isAnimated(entry)` — także roślinki-zwierzątka (mrugają jak rośliny „sowie”; w `paintPlant`
  `farmBlink = isAnimated(entry) && time === 0`); `FAMILIES` zawiera `"zwierzatko"` (bez rysunku rodziny — zawsze
  `ANIMAL_ART`).
- Ikony: `paintItemIcon` zwraca `false` dla `nasiona:` roślinki-zwierzątka, a `render/items.js` rysuje wtedy młodą
  roślinkę (etap 2) jak sadzonkę — bez torebki nasion.
- `sw.js`: `SowiaFarma/render/art/zagroda.js` w `SHELL` (Dziupla importuje rysunki roślin Farmy), `VERSION` —
  `sowiegry-v23`.
- Atlas: dział `farma-rosliny` pomija roślinki-zwierzątka (`CATALOG`) — od Z4 mają własny dział `farma-zagroda`
  (rozdz. 9zza.6).

### 9zx.9. Testy

- `tests/unit/farma-zagroda.test.mjs` (nowy, 10 testów): katalog (5 roślinek na końcu, kategoria, nazwy składników,
  `noSurprise`, walidator, przedmioty i grupy plecaka), miejsce i ulepszenie (`AREAS.zagroda`, `PEN`, rozmiary,
  koszty, ukryte w Stolarni, siatka rośnie z kafelkami na miejscu), sadzonki u Klementyny (warunki, grupa „Do
  Zagrody”, hit dnia i zamówienia przez cały rok bez roślinek), siew (gdzie wolno, bez motyki, zimą, „Wykop”, nawóz,
  200 siewów bez kozich odmian), wzrost i plon (każda roślinka, `regrow`, `stats.zagroda`, Zielnik, Kaczeńczyk w
  stawie), zima i woda (sen bez wiaty, wiata, korytko, deszcz), pogłaskanie (raz dziennie, `dlon`, szanse jakości,
  reset po zbiorze, śpiąca nie liczy, „Pogłaszcz wszystkie”), jakość w praktyce (150 zbiorów z głaskaniem i bez; ok.
  35% kłębków wełny), sprzedaż (ceny bez hitu i tęczy, kwiaciarnia, „Sprzedaj wszystkie” na targu i w skrzynce),
  zapis (pusta siatka, stare liczniki, granice, obca roślina wraca do plecaka, nieznana zostaje).
- Zmienione: `farma-katalog` (101 roślin, `staw: 3`, `zagroda: 4`, roślinki na końcu, `AREAS` z `zagroda`),
  `farma-grafiki` (77 roślin z rysunkiem F3), `farma-ekonomia` (`SEED_GROUPS` z „Do Zagrody”), `farma-niezwykle`
  (R6 — `PLANTS.slice(84, 96)`), `farma-rosliny-swiat` (rośliny paczki R3–R6 — do Lilii humbaczki).

## 9zy. Zagroda na farmie (etap Z2 etapu 4, Analiza 11, 2026-12-14)

Zagroda z etapu Z1 (rozdz. 9zx) jest od Z2 widoczna i dostępna w normalnej grze: stoi w prawym dolnym rogu farmy,
obok szklarni, a Puchacz Bartek buduje ją w Stolarni (warunek — Kuchnia w domu). Wszystko, co robi gracz, to czynności
z Z1 (`sow`, `water`, `pet`, `harvest`, `petAll`), więc zapis się nie zmienia.

### 9zy.1. Mapa (`data/maps.js`)

- `FARM.areas.zagroda = { x: 19, bottom: 19 }` — lewa kolumna 19, dolny rząd 19; siatka ma zawsze 2 rzędy, więc
  zajmuje rzędy 18–19, a kolumny 19–20 (poziom 1), 19–22 (2) albo 19–24 (3). `spotAt` zwraca dla tych kafelków
  `{ kind: "area", areaId: "zagroda", index }` (jak pole) — Sówka na nich staje, a stuknięcie to `actOnArea`. Przy
  poziomie 0 siatka ma 0 × 0 (`indexAt` → −1), więc tam jest trawa.
- Obiekty: `{ id: "zagroda", kind: "penSign", name: "Zagroda", x: 18, y: 17 }` — tabliczka przy lewym górnym rogu
  płotka (zawsze, także przed budową), `{ id: "korytko", kind: "trough", name: "Korytko", x: 19, y: 20, w: 2,
requires: "zagroda", level: 2 }` — korytko pod przednim płotkiem (dwa kafelki, Sówka na nim nie staje).
  `objectShown` czyta nowe pole `level` (najniższy poziom ulepszenia `requires`, domyślnie 1).
- Drzewa: trzy drzewka spod Zagrody stoją niżej — (21, 17) → (19, 24), (24, 17) → (25, 24), (25, 21) → (24, 22)
  (miejsca w tablicy `trees` bez zmian, bo atlas i ozdoby czytają `trees[0]`, `trees[1]` i drzewo (0, 23)).
- Placyk z Gniazdka (`plac:fontanna`, `plac:posag`, `plac:wagonik` — `drawFarmDecor`) stoi przy prawym dolnym rogu
  szklarni (17,9; 20,95), przed Zagrodą (wcześniej 19,5; 19,95). Atlas (`farma-elementy`, `DECOR_VIEW`) pokazuje go
  w nowym miejscu (środek 17,9; 20,2).

### 9zy.2. Rysunki (`render/ground.js`, `render/art/kit.js`, `render/world.js`)

- **`drawPen(context, scene, state)`** — w podłożu z pamięci (po `drawTerrain`, przed budynkami; klucz podłoża ma
  `levels.zagroda`):
  - poziom 0: cztery paliki (`COLORS.wood`, 0,07 × 0,26) w rogach przyszłej Zagrody 2 × 2 (19,1–20,9 × 18,15–19,85)
    i przerywany kremowy sznurek (`setLineDash([0.08, 0.06])`, `rgba(255, 246, 227, 0.9)`);
  - od poziomu 1: słomiane podwórko (`roundRect` od `x − 0,04`, `top − 0,02`, szerokość siatki + 0,08, wysokość
    2,26, kolor `#f2e2a6`) ze źdźbłami (`#dcbf72`, po 4 na kafelek, położenie z `hash`); tylny płotek — żerdź
    (`#e8d8c4`) i sztachety co 0,5 kafelka wysokie na 0,44 (`penPicket` — biała `#fff6e3` sztacheta z zaokrąglonym
    czubkiem i konturem); boczne płotki — pionowa żerdź i sztachety 0,32 co 0,5 kafelka (x = lewa krawędź − 0,08
    i prawa + 0,08); przedni niski płotek (sztachety 0,3 na linii `bottom + 0,32`) z **furtką** w ostatniej kolumnie
    (drewniana deska 0,8 × 0,28 z trzema listewkami i różowym serduszkiem `#ff9fb2`);
  - od poziomu 3: **ciepła wiata** — dwa słupki (`COLORS.woodDark`) i daszek w paski (`#ff9fb2` / `#fff3f5`, 2 paski
    na kolumnę) od `top − 1,42` do `top − 0,72`, z falbanką (półkółko pod każdym paskiem) i białym błyskiem.
- **Legowisko** (kafelek Zagrody, w zapisie `t: "stol"`): `drawAreaTile(context, x, y, tile, ppu, "pen")` — wariant
  `pen` (`world.js` podaje go dla miejsc z `AREAS[…].pen`; klucz pamięci kafelka ma wariant) rysuje `paintPenTile`:
  cień, owalny wieniec z siana `#f1d98a` (0,42 × 0,3), w środku kopczyk ziemi (`COLORS.soil`, mokry —
  `COLORS.soilWet`) z jaśniejszą górą, 9 źdźbeł `#d9b45e` dookoła; mokre — błysk i kropelka.
- **Tabliczka** (`drawObject`, `kind: "penSign"`, nowa opcja `levels`): palik i deska jak tabliczka „Powiększ”, na
  desce trzy sztachetki z żerdzią; przed budową zielone kółko z białym plusem, potem różowe serduszko (`heart`).
- **Korytko** (`kind: "trough"`): dwie nóżki, trapez z drewna z listewką, woda (`COLORS.water`, elipsa) z błyskiem,
  cień pod spodem; długość — `w` kafelków.
- **Serduszko** `heart(context, x, y, r, fill = "#ff8fab", lw)` w `render/art/kit.js` (dwie krzywe Béziera, kontur,
  błysk). `drawPlantBadges`: roślinka pogłaskana dziś (`tile.pet === state.day`) ma serduszko (r 0,09) w lewym górnym
  rogu kafelka, kołysze się (`sin(time · 3 + x) · 0,03`).
- Cząsteczki `burst("pet")`: 7 różowych kuleczek `#ff9fb2` unosi się w górę (`fall −1,2`).

### 9zy.3. Stuknięcia i dźwięki (`main.js`)

- Kafelek Zagrody działa jak grządka (`actOnArea`): sadzonka w ręku — siew; automatyczne narzędzie (`autoTool`, Z1):
  gotowa → sierp (zbiór), sucha → konewka, roślinka-zwierzątko niepogłaskana dziś → `dlon` (pogłaskanie); przeciągnięcie
  palcem powtarza pierwszą udaną czynność (np. głaskanie po kolei). Motyka na roślince — opis z „Wykop” (sadzonka wraca
  do plecaka).
- `feedback`: wynik `type: "pet"` → `burst("pet")` i dźwięk `glaskanie`; zbiór roślinki-zwierzątka — po 0,12 s jej
  głos z `ANIMAL_VOICES` (`krowka` → `muu`, `kurka` → `koko`, `swinka` → `chrumkanie`, `owieczka` → `bee`,
  `kaczuszka` → `kwa`); kłębek wełny przy zbiorze — komunikat „Przy zbiorze: +1 Kłębek wełny!” i szelest `lisc`.
- `useObject`: `penSign` → dzwonek i `penSheets.open()`.
- `penSheets = createPenSheets({ sheets, state, items, toast, play, refresh, money: dziupaki, onPetAll })` —
  `onPetAll(spots)` puszcza `burst("pet")` nad każdą pogłaskaną roślinką, dźwięk `glaskanie` i radość Sówki.

### 9zy.4. Arkusz Zagrody (`ui/pen.js`)

- `penCostText(cost, money)` — „5000 Dziupaków + 20 dowolnych warzyw”.
- `penTileText(state, areaId, tile)` → `{ status, pet, chances }`: gotowa — „Mleko gotowe do zbioru!”; śpi —
  „Śpi — zimą rośnie tylko pod ciepłą wiatą.”; inaczej „Mleko za 7 dni.” / „Mleko jutro.” (sucha: „… — podlej!”);
  `pet` — „Pogłaskana dziś.” albo „Czeka na pogłaskanie.”; `chances` — „Szansa na ★★: 30% · ★★★: 10%”
  (`qualityChances`).
- `open()`: poziom 0 — arkusz „Tu będzie zagroda” (`data-pen="plan"`): opis roślinek i składników, a pod nim jedna
  z trzech linijek: „Bartek już buduje — Zagroda będzie gotowa jutro rano.”, „Najpierw potrzebna Kuchnia w domu — to
  trzecia rozbudowa domu w Stolarni Bartka.” albo „Zamówisz ją w Stolarni Bartka w Sowiogrodzie: …”. Od poziomu 1 —
  tytuł z nazwy poziomu (`upgradeName`), notka (korytko / konewka i deszcz; wiata albo zimowy sen; jak głaskać i do ilu
  rośnie szansa), budowa w toku albo następna rozbudowa, lista roślinek (`li[data-pen-tile]`, `data-petted`; ikona
  składnika, nazwa, stan, szanse), „Wolne miejsca: N. Sadzonki … (grupa „Do Zagrody”).”, przy akwarium — linijka
  o Kaczeńczyku w akwarium-stawie w szklarni. Przyciski: „Zamknij” i **„Pogłaszcz wszystkie”** (wyłączony, gdy nie ma
  kogo; `petAll(state, ["zagroda"])`, komunikat „Pogłaskane: N roślinki — mruczą z zadowolenia.”, arkusz od nowa).
  Arkusz otwiera się tylko z tabliczki, więc Sówka stoi wtedy przy płotku.

### 9zy.5. Sklepy i teksty

- `data/upgrades.js`: ulepszenie `zagroda` bez `hidden` — Stolarnia pokazuje je od Kuchni (dom poziom 2):
  „Zagroda z płotkiem (4 miejsca)” → „Korytko w Zagrodzie (8 miejsc)” → „Ciepła wiata w Zagrodzie (12 miejsc)”.
- Targ u Henia (`sellList("targ")` w `ui/sheets.js`): składniki z Zagrody (`isAnimalGoods`) i kłębki wełny na końcu
  listy pod nagłówkiem **„Z Zagrody”** (`li.farma-shop-group[data-sell-group="zagroda"]`).
- `ui/texts.js`: Poranek po zbudowaniu poziomu 1 — „Gotowe: Zagroda z płotkiem (4 miejsca).” i druga linijka
  „Sadzonki roślinek-zwierzątek kupisz u Klementyny w Kozim Sklepiku (grupa „Do Zagrody”).”; `tileInfo` — śpiąca
  roślinka w Zagrodzie „śpi — zimą rośnie tylko pod ciepłą wiatą”, „daje składnik co N dni”, „Pogłaskana dziś.” albo
  „Stuknij ją, żeby pogłaskać — lepszy składnik.”; opis „Wykop” — „roślinka wraca do plecaka jako sadzonka”. Mapa
  miejsc: „Pole, ogród, studnia i Zagroda.” po budowie.

### 9zy.6. Dźwięki (`scripts/make-audio.mjs`, `config.js`)

Pięć nowych efektów (syntezowane, mono 64 kb/s, w `GAME_SOUNDS` — wczytywane od startu gry):

| Nazwa       | Opis                                                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------- |
| `glaskanie` | „mrrr” — trójkąt 140 → 165 Hz z drżeniem 26 Hz (filtr 600 Hz) i dwa ciche dzwoneczki E6 i B6 (alikwot 2,76), pogłos |
| `muu`       | piła 210 → 175 Hz przez 0,42 s z formantem 350 Hz, potem dzwoneczek G6 (alikwoty 2,4 i 5,4)                         |
| `koko`      | dwa gdaknięcia — kwadrat 520 i 600 Hz ze zjazdem o 25% w 0,07 s, formant 800 Hz                                     |
| `bee`       | piła 560 → 520 Hz z vibrato i tremolo 11 Hz, formanty 700 i 2500 Hz (wyższe i łagodniejsze niż kózka)               |
| `kwa`       | piła 640 → 470 Hz w 0,13 s, wąskie formanty 1200 i 2600 Hz                                                          |

Boczkowiec chrumka istniejącym `chrumkanie`. Wynik skryptu jest powtarzalny (stałe ziarno) — pozostałe pliki się nie
zmieniły.

### 9zy.7. Testy

- `tests/unit/farma-zagroda.test.mjs` — dwa nowe testy Z2: mapa (miejsca na każdym poziomie, `spotAt`, `walkable`,
  tabliczka zawsze, korytko od poziomu 2 jako przeszkoda, `standTile` tabliczki, drzewa, obiekty i dzikie nasiona poza
  kolumnami 18–25 i rzędami 16–21, 12 drzew), oferta Stolarni, `penCostText`, `penTileText` (dni, „podlej!”,
  pogłaskanie, szanse 10% / 2% → 30% / 10%, sen zimą), `tileInfo`, linijki Poranka, dźwięki w `GAME_SOUNDS`; test Z1
  „miejsce i ulepszenie” sprawdza teraz, że Stolarnia pokazuje Zagrodę od Kuchni.
- `tests/e2e/telefon/farma-zagroda.spec.js` (nowy, telefony): tabliczka „Tu będzie zagroda” (najpierw Kuchnia), koszt
  na tabliczce, „Zamów” w Stolarni (5000 Dziupaków i 20 marchewek), Poranek z „Gotowe: …” i podpowiedzią, siatka 2 × 2,
  grupa „Do Zagrody” w Kozim Sklepiku i zakup sadzonek, sadzenie, podlanie i pogłaskanie kolejnymi stuknięciami
  prawdziwym palcem, arkusz Zagrody („Pogłaskana dziś.”, „Czeka na pogłaskanie.”, „Wolne miejsca: 2.”,
  „Pogłaszcz wszystkie” — potem wyłączony), zbiór mleka (krówka odrasta, `stats.zagroda`), grupa „Z Zagrody” na targu
  i „Sprzedaj wszystkie plony” bez składników, Kaczeńczyk w akwarium-stawie w szklarni (sadzenie i pogłaskanie), zapis
  w bazie (emulator).

## 9zz. Przepisy z Zagrody (etap Z3 etapu 4, Analiza 11 rozdz. 6, 2026-12-14)

Zagroda daje składniki (mleko, jajka, boczek, serek owczy, kacze jajo — plony `plon:krowka`, `plon:kurka`,
`plon:swinka`, `plon:owieczka`, `plon:kaczuszka`), a Z3 dodaje do nich **13 dań z dwoma bonusami** na wyprawę:
8 przepisów w sklepach mieszkańców (dopiero gdy Zagroda stoi) i 5 **rodzinnych przepisów kózek**, które przychodzą
listem za 4 kwiatki przyjaźni. Do tego ulubione składniki z Zagrody u mieszkańców, ulubione dania kózek i kłębek wełny
jako prezent. Zapis się nie zmienia (przepisy w `state.kitchen.recipes`, dania `danie:<id>[:2|:3]`).

### 9zz.1. Katalog (`data/recipes.js`)

- `RECIPE_GROUPS.zagroda = "Dania z Zagrody"` — nowa grupa (ostatnia) w kuchni i w Książce kucharskiej.
- `recipe(…, options)` — nowa opcja `zagroda: true` → pole `entry.zagroda` (danie ze składników z Zagrody; przepis
  w sklepie dopiero przy stojącej Zagrodzie). Skróty: `zagroda = { zagroda: true }`, `zagrodaOven = { zagroda: true,
oven: true }`, `koza(friend) = { friend, flowers: FAMILY_FLOWERS }` (źródło „rodzinny przepis kózki”).
- `FAMILY_FLOWERS = 4`; `FAMILY_RECIPES` — `[{ id, who, flowers }]` przepisów z `from.friend` (kolejność katalogu).
- Ceny dań ≈ 1,3 × wartość składników (jak w KU1; mąka i cukier po 8, miód 40), pełne piątki:

| id                    | Danie                 | Składniki                            | Skąd (cena przepisu)          | Cena dania | Bonusy              | Piekarnik |
| --------------------- | --------------------- | ------------------------------------ | ----------------------------- | ---------- | ------------------- | --------- |
| `nalesniki`           | Naleśniki             | 1 mleko, 2 jajka, 1 mąka             | Klementyna, `kozy` (600)      | 120        | `hp`, `speed`       | —         |
| `pierogiZSerem`       | Pierogi z serem       | 1 serek owczy, 2 mąki, 1 cebula      | Klementyna, `kozy` (800)      | 195        | `hp`, `loot`        | —         |
| `jajecznicaZBoczkiem` | Jajecznica z boczkiem | 3 jajka, 1 boczek                    | Bartek, `stolarnia` (700)     | 195        | `damage`, `hp`      | —         |
| `zapiekankaZSerem`    | Zapiekanka z serem    | 1 serek owczy, 2 ziemniaki, 1 boczek | Bartek, `stolarnia` (900)     | 445        | `damage`, `ore`     | tak       |
| `budynWaniliowy`      | Budyń waniliowy       | 2 mleka, 1 wanilia, 1 cukier         | Ola, `gniazdko` (800)         | 335        | `cooldown`, `regen` | —         |
| `biszkoptKaczy`       | Kaczy biszkopt        | 2 kacze jaja, 1 mąka, 1 cukier       | Ola, `gniazdko` (1000)        | 110        | `chest`, `speed`    | tak       |
| `kakaoNaDobranoc`     | Kakao na dobranoc     | 1 mleko, 1 kakao, 1 cukier           | Flora, `kwiaciarnia` (700)    | 210        | `regen`, `cooldown` | —         |
| `kanapkiGornika`      | Kanapki górnika       | 1 boczek, 1 mąka, 1 serek owczy      | Bogna, `kuznia` (900)         | 205        | `ore`, `hp`         | —         |
| `skocznePlacuszki`    | Skoczne placuszki     | 2 jajka, 1 mąka, 1 miód              | Kózka Sprężynka (4 kwiatki)   | 115        | `speed`, `cooldown` | —         |
| `tarczowaTarta`       | Tarczowa tarta        | 2 jajka, 1 serek owczy, 2 szpinaki   | Kózka Tarcza (4 kwiatki)      | 225        | `hp`, `regen`       | tak       |
| `magnesoweMuffinki`   | Magnesowe muffinki    | 1 jajko, 1 mąka, 3 borówki, 1 cukier | Kózka Magnes (4 kwiatki)      | 135        | `chest`, `loot`     | tak       |
| `turboKoktajl`        | Turbo-koktajl         | 1 mleko, 2 truskawki, 1 miód         | Kózka Turbo (4 kwiatki)       | 200        | `speed`, `damage`   | —         |
| `podwojnyOmlet`       | Podwójny omlet        | 2 jajka, 1 kacze jajo, 1 papryka     | Kózka Podwajaczka (4 kwiatki) | 145        | `ore`, `loot`       | —         |

Składniki z Zagrody to plony z jakością, więc liczą się do jakości dania (średnia, z garnkami w górę). Koszyk na drogę
(`mealBoosts` w `sim/mine.js`) i opisy (`mealEffectsText`) od KU4 sumują wszystkie bonusy dania, więc dwa bonusy
działają bez zmian w kopalni.

### 9zz.2. Sklepy i listy kózek (`sim/kitchen.js`, `sim/day.js`)

- `penBuilt(state)` — `levels.zagroda > 0`; `recipeOffered(state, entry)` — `!entry.zagroda || penBuilt(state)`.
  `recipeOffers(state, shopId)` pomija dania z Zagrody, dopóki Zagrody nie ma (więc i `buyRecipe` → „zablokowane”).
- `familyRecipes(state)` (rano, w `morning` zaraz po `friendLetters`): gdy w domu jest Kuchnia i stoi Zagroda — dla
  każdego `FAMILY_RECIPES`: `bestFlowersOf(state, who) >= flowers` i `learnRecipe` (nowy) → zdarzenie
  `{ type: "familyRecipe", id, who }`. Liczy się najlepszy wynik przyjaźni (spadek nie zabiera przepisu), a kwiatki
  zebrane wcześniej działają „z zaległością”: kto ma już 4 kwiatki, dostaje list pierwszego ranka, gdy Zagroda stoi
  (także rano po nocy, w której Bartek ją skończył). Znany przepis — bez listu, więc każdy list przychodzi raz. Nagroda
  za 4 kwiatki z `GOAT_REWARDS` (tęczowy nawóz) zostaje bez zmian — rodzinny przepis to osobny list.

### 9zz.3. Listy w Poranku (`data/dialogues.js`, `ui/texts.js`, `ui/sheets.js`, `main.js`)

- `FAMILY_LETTERS` — treść listu każdej kózki (Sprężynka — przepis babci na Skoczne placuszki, Tarcza — tarta mamy
  „przed każdą wyprawą”, Magnes — muffinki „przyciągają jak magnes”, Turbo — „piszę w biegu”, Podwajaczka — „my zawsze
  robimy dwa”).
- `friendLetterCards(events)` zamienia `familyRecipe` na kartę listu: `id` `przepis:<id>`, tytuł „List od Sprężynki”
  (`FRIEND_GENITIVE`), treść z `FAMILY_LETTERS`, podpis „— Sprężynka”, „W kopercie: rodzinny przepis — Skoczne
  placuszki (już w Książce kucharskiej).”, dopisek „To ulubione danie Sprężynki — ugotujesz je przy kuchence w domu.”
  i **bez listka** (`leaf: ""` — listek do Sowiego Drzewka przyszedł z nagrodą za 4 kwiatki). Karta ma
  `data-friend-letter="przepis:<id>"`.
- Linijka „Poczta: list od Sprężynki!” w Poranku liczy także `familyRecipe`; skrzynka na listy (`mailbox`) pokazuje
  Poranek także, gdy jedynym listem jest rodzinny przepis.

### 9zz.4. Ulubione i prezenty (`data/friends.js`)

- `GIFT_KINDS` + `"welna"` — kłębek wełny można dać w prezencie (`giftable` — `SPECIALS.welna`).
- Ulubione (`loved`): Ola — `plon:krowka` (mleko), Bartek — `plon:kurka` (jajka; `grzyb:kurka` to inna rzecz), Bogna —
  `plon:swinka` (boczek), Klementyna — `plon:owieczka` (serek owczy), Henio — `plon:kaczuszka` (kacze jajo); kózki —
  swoje rodzinne danie (`danie:skocznePlacuszki`, `danie:tarczowaTarta`, `danie:magnesoweMuffinki`,
  `danie:turboKoktajl`, `danie:podwojnyOmlet`). Ola lubi (`liked`) kłębek wełny. Dla pozostałych dania z Zagrody są
  lubiane jak każde danie (`UNIVERSAL.liked` — `danie:*`), a składniki z Zagrody są zwykłe (kategoria `zagroda` nie
  pasuje do „dowolnego warzywa” kózek).

### 9zz.5. Książka kucharska i sklepy (`ui/kitchen.js`)

- `recipeSource(entry, state = null)`: przepis z Zagrody w sklepie, gdy Zagrody jeszcze nie ma — dopisek „ · gdy stoi
  Zagroda” („Klementyna (Kozi Sklepik) · 600 Dziupaków · gdy stoi Zagroda”); rodzinny — „Rodzinny przepis Sprężynki —
  list za 4 kwiatki przyjaźni, gdy stoi Zagroda”. Książka kucharska podaje `state`.
- Notka Książki: „Znasz N przepisów z 41. Przepisy sprzedają mieszkańcy Sowiogrodu i goście na kramach, a kózki
  przysyłają rodzinne przepisy.”
- Lista „Przepisy do kuchni” w sklepie pokazuje oba bonusy („Na wyprawę: Serduszko, Szybkość · Henio płaci …”), karta
  przepisu w kuchni — „Na wyprawę — Serduszko: +½ serduszka · Szybkość: +10% szybkości” (bez zmian w kodzie — lista
  `effects`).

### 9zz.6. Ikony dań (`render/art/dishes.js`)

Cztery nowe naczynia w `VESSELS` (rysowane w kwadracie jednostkowym, kontur `INK`, biały błysk `shine`):

- `pan` — patelnia: rączka `roundRect(0.74, 0.55, 0.22, 0.07)` w kolorze `shade(pan, 0.15)`, korpus
  `ell(0.46, 0.64, 0.36, 0.2)` w `look.pan` (domyślnie `#5b4a6b`), dno `ell(0.46, 0.62, 0.3, 0.15)` jaśniejsze o 25%.
  `fold: true` — złożony omlet: pod spodem pasek nadzienia `look.filling` (`ell(0.46, 0.66, 0.27, 0.05)`), górna
  połówka elipsy `(0.46, 0.66, 0.28, 0.17)` w `look.fill`, przypieczenie i błysk; powierzchnia `{ x 0.48, y 0.58,
rx 0.16, ry 0.06 }`. Bez `fold` — jajecznica: 4 grudki `ell` z jaśniejszym środkiem; powierzchnia `{ 0.48, 0.62,
0.2, 0.07 }`.
- `rolls` — talerz (`plate`) i dwa zwinięte naleśniki (`roundRect(0.2, y − 0.06, 0.56, 0.12, 0.06)` dla y 0,56 i 0,66)
  z zakładką i bokiem rulonu z nadzieniem `look.filling` (domyślnie `#ff6b8a`).
- `dumplings` — talerz i trzy pierogi: górne połówki elips `(x, y, 0.17, 0.14)` w (0,32; 0,74), (0,66; 0,74),
  (0,49; 0,62), przypieczony brzuszek, falbanka z 7 kółek na łuku (jaśniejsze o 25%) i błysk.
- `muffins` — dwie babeczki (x 0,32 i 0,68): papilotka-trapez `look.paper` (domyślnie `#ff8f8f`) z trzema jasnymi
  paskami i kopułka (górna połówka elipsy 0,18 × 0,15) w `look.fill`.

`DISH_LOOKS` — 13 nowych wyglądów (każdy z innym zestawem naczynia, koloru i dodatków — test KU2):

| Danie                 | Naczynie i kolory                                                 | Dodatki                                                        |
| --------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------- |
| Naleśniki             | `rolls`, `#f8dfa0`, nadzienie `#ff6b8a`, talerz `#e9f6ff`         | polewa `#ff8fab`, białe kropki cukru                           |
| Pierogi z serem       | `dumplings`, `#fbe0a8`, talerz `#d9f2e6`, para                    | kostki cebulki `#f4c542`, listki koperku `#7cc96a`             |
| Jajecznica z boczkiem | `pan`, `#ffe066`, para                                            | paski boczku `#ff8fa3`, kropki szczypiorku `#3fae6a`           |
| Zapiekanka z serem    | `tray`, `#ffd166`, naczynie `#7fb8e6`, para                       | kostki boczku `#ff9fb2`, plasterki ziemniaków `#e8b25a`        |
| Budyń waniliowy       | `goblet`, `#ffe9a8`                                               | kleks śmietany, ziarenka wanilii `#6b4a3a`, gwiazdka `#fff3a8` |
| Kaczy biszkopt        | `slice`, warstwy `#ffe27a` / `#fff6e3` / `#ffd84d`, wierzch biały | kropki `#ffb347`, żółte piórko (listek `#ffe066`)              |
| Kakao na dobranoc     | `mug` `#6f8fb8` w białe kropki, `#8a5a3c`, para                   | białe pianki (kleksy), gwiazdka `#fff3a8`                      |
| Kanapki górnika       | `board`, kromki `#f3d9a4`, skórka `#b9773f`                       | plastry serka `#fff1cf`, paski boczku `#ff8fa3`                |
| Skoczne placuszki     | `stack`, `#f5c46a`, talerz `#fff0f5`                              | miód `#ffb000` (polewa), kleks śmietany                        |
| Tarczowa tarta        | `pie`, `#8fce6a`, kruchy brzeg `#e0a24a`, para                    | plasterki serka `#fff1cf` / `#ffe27a`, listek `#3fae6a`        |
| Magnesowe muffinki    | `muffins`, `#b9a7e8`, papilotki `#e8465a`                         | borówki `#5b6fd6`, białe iskierki                              |
| Turbo-koktajl         | `glass`, `#ff9fb2`, warstwa `#ffd6e0`, słomka `#7cc96a`           | truskawki `#e8465a`, iskierka `#fff3a8`                        |
| Podwójny omlet        | `pan` `#8f88a3`, `fold`, `#ffd84d`, nadzienie `#e8465a`           | kostki papryki `#e8465a`, listek `#7cc96a`                     |

### 9zz.7. Atlas grafik

Dział `farma-kuchnia` sam bierze wszystkie dania z `RECIPES` — 13 nowych dostało numery 15032–15044 (opisy w
`DISH_WHAT`, przy daniach z Zagrody dopisek, skąd przepis).

### 9zz.8. Testy

- `tests/unit/farma-zagroda.test.mjs` — cztery testy Z3: katalog (13 dań w grupie `zagroda`, dwa bonusy, składnik
  z Zagrody w każdym, sklepy i ceny przepisów, `FAMILY_RECIPES`, wypieki, `recipeSource` z dopiskiem i bez), sklep
  dopiero przy Zagrodzie i zakup, gotowanie naleśników z mlekiem ★★★ i jajkami ★★ → ★★ i `mealBoosts` (½ serduszka
  i +10% szybkości), rodzinne przepisy (bez Zagrody i bez Kuchni — czeka, nagroda za 4 kwiatki już odebrana, raz,
  najlepszy wynik po spadku, list rano po nocy budowy Zagrody i karta Poranka bez listka), ulubione (mieszkańcy,
  kózki, `grzyb:kurka` to nie jajko, wełna — `giftable` i płatki).
- `tests/unit/farma-kuchnia.test.mjs` — katalog: 41 przepisów (28 bez Zagrody), dania z Zagrody mają dwa różne
  bonusy, rodzinne przepisy za 4 kwiatki; `tests/unit/farma-kuchnia-sprzet.test.mjs` — oferta sklepów bez dań
  z Zagrody, a z Zagrodą — pełna.
- `tests/e2e/telefon/farma-zagroda.spec.js` — test Z3 (telefony): w Kozim Sklepiku bez Zagrody nie ma Naleśników,
  z Zagrodą są Naleśniki (600, „Na wyprawę: Serduszko, Szybkość”) i Pierogi (800), zakup, rano list od Sprężynki
  (`data-friend-letter="przepis:skocznePlacuszki"`, „W kopercie: rodzinny przepis…”, bez listka, linijka „Poczta”),
  gotowanie Naleśników ★★ przy kuchence (oba bonusy na karcie), Książka kucharska (grupa „Dania z Zagrody”,
  podpowiedź do przepisu Turbo), Koszyk na drogę z Naleśnikami (oba bonusy), zapis w bazie (emulator).
  `tests/e2e/telefon/farma-kuchnia.spec.js` — Książka kucharska liczy 41 przepisów.

## 9zza. Zagroda w Sowim Świecie (etap Z4 etapu 4, Analiza 11 rozdz. 10 i 11, 2026-12-14)

Zagroda w Akademii, Rekordach i „Jak grać?” oraz gracz-symulator z Zagrodą. Zapis Farmy dostaje tylko nowy licznik
`stats.eggs` (nic nie ginie).

### 9zza.1. Licznik jajek (`data/plants.js`, `sim/actions.js`, `state.js`)

- `data/plants.js`: `export const EGG_LAYERS = Object.freeze(["kurka", "kaczuszka"])` — roślinki, których składnik to
  jajka (Kurkowy krzaczek — Jajka, Kaczeńczyk — Kacze jajo).
- `sim/actions.js` (import `EGG_LAYERS`), `harvest`: po zbiorze roślinki z `EGG_LAYERS` — `state.stats.eggs =
(state.stats.eggs || 0) + count` (liczą się sztuki, każda jakość).
- `state.js`, `emptyStats()` — nowy licznik `eggs: 0` (komentarz: zebrane jajka — kurze i kacze, osiągnięcie „Sto
  jajek”). Należy do `STAT_COUNTERS`, więc `loadState` uzupełnia go zerem w starym zapisie i poprawia wartości ujemne
  i nieliczbowe jak inne liczniki.

### 9zza.2. Podsumowanie i postęp (`state.js`, `main.js`)

- `state.js` (import `isAnimal` z `data/plants.js`), `summaryOf` — cztery nowe pola:
  - `pen: count(stats.zagroda)` — składniki zebrane w Zagrodzie i w akwarium-stawie;
  - `petted: count(stats.petted)` — pogłaskania;
  - `eggs: count(stats.eggs)`;
  - `penSpecies` — ile roślinek-zwierzątek jest w `stats.species` (gatunki ze zbiorem; `isAnimal(plantById(id))`).
- `main.js`: `counters(state)` ma też `petted: summary.petted` (przyrost → `gains.petted`), `reportProgress` dokłada
  `penSpecies` i `eggs` do zdarzenia `EVENTS.IDLE`.

### 9zza.3. Sowia Akademia (`shared/meta/academy.js`, `shared/meta/achievement-icons.js`)

- `TASK_POOL` — zadanie dnia `{ id: "farma-pet", game: "farma", metric: "farmaPetted", type: "delta", target: 3, label:
"Pogłaszcz 3 roślinki w Zagrodzie Sowiej Farmy" }` (po `farma-cook`).
- `ACHIEVEMENTS` (po „Szefowej kuchni”):
  - **Zagroda w komplecie** (`zagroda-w-komplecie`, „Zbierz składnik od każdej z 5 roślinek-zwierzątek w Zagrodzie
    Sowiej Farmy.”, `goals: [["farmaPenSpecies", 5]]`, 120 PD, 12 piórek);
  - **Sto jajek** (`sto-jajek`, „Zbierz 100 jajek w Zagrodzie Sowiej Farmy (kurze i kacze).”, `goals: [["farmaEggs",
100]]`, 120 PD, 12 piórek).
- `academyCalls(EVENTS.IDLE)` dla `farma`: `gains.petted > 0` → `push(game, "farmaPetted", gains.petted, "add")`;
  zawsze `push(game, "farmaPenSpecies", detail.penSpecies)` i `push(game, "farmaEggs", detail.eggs)` (tryb „max”;
  starsze zdarzenie bez pól — `push` je pomija).
- Dwie nowe ikonki SVG 32 × 32 (`svg()`, kontur `K` = #3b2f4a, biały błysk), obie w `ACHIEVEMENT_ICON_IDS`:
  - `zagroda-w-komplecie` — kremowy płotek (4 sztachety #fff6e3 ze spiczastym czubkiem, dwie poprzeczki #e8d8c4) na
    pasku trawy #9ad66f, nad płotkiem różowe serduszko #ff8fab z błyskiem, przed płotkiem pięć główek-kółek w kolorach
    roślinek: krówka #fffaf2 z łatką, kurka #ff6b6b, Boczkowiec #ffb3c7, owieczka #ece6f7, Kaczeńczyk #ffe066
    z pomarańczowym dzióbkiem #ff9d4d; białe błyski na sztachetach.
  - `sto-jajek` — wiklinowy koszyk #e0a24a z plecionką #b9773f i brzegiem #f2c46a, złoty pałąk #d9a441 z konturem,
    nad brzegiem trzy jajka (dwa kremowe #fff6e3 / #fffaf2 i jedno bladozielone kacze #d6f0ea) z białymi błyskami,
    na koszyku złota gwiazdka `star(16, 22.8, 3.2)`.
- Komentarz przy „Kucharce” i „Szefowej kuchni”: od Z3 przepisów jest 41.

### 9zza.4. Rekordy i „Jak grać?” (`shared/menu/owl-tab.js`, `shared/meta/guides-data.js`)

- `IDLE_SUMMARY.farma` — dwa wiersze Rekordów po kuchni: `["pen", "Składniki z Zagrody"]`, `["petted", "Pogłaskane
roślinki"]`.
- 13. karta Sowiej Farmy (po „Kuchni i Koszyku na drogę”): `{ id: "zagroda", title: "Zagroda", text: "Gdy w domu jest
Kuchnia, Puchacz Bartek zbuduje Ci w Stolarni Zagrodę w prawym dolnym rogu farmy. Sadzonki roślinek-zwierzątek kupisz
u Klementyny: Mlecz-krówka daje mleko, Kurkowy krzaczek — jajka, Boczkowiec — boczek, a Wełnianka-owieczka — serek
owczy i czasem kłębek wełny. Sadzi się je raz, a składnik wraca co kilka dni. Stuknij roślinkę: sucha — podlejesz,
gotowa — zbierzesz, a podlaną pogłaszczesz. Głaskane częściej dają lepsze składniki. Korytko (drugi poziom) samo je
podlewa, a ciepła wiata (trzeci) pozwala im rosnąć zimą. Z mleka, jajek, boczku i serka ugotujesz dania z dwoma
bonusami na wyprawę, a nadmiar sprzedasz Heniowi.", sprite: "sowa-radosc", gesture: "tap", tip: "Kózki z tablicy
ogłoszeń przy 4 kwiatkach przyjaźni przysyłają swoje rodzinne przepisy — gdy stoi Zagroda." }` (bez kozich odmian).

### 9zza.5. Symulator ekonomii z Zagrodą (`sim/bot.js`, `scripts/farma-symulacja.mjs`)

- `sim/bot.js` — nowe stałe:
  - `PEN_PRIORITY` — kolejka ulepszeń z Zagrodą: `PRIORITY` z jednym `"zagroda"` zaraz po drugim `"dom"` (Kuchnia —
    piętnasta pozycja) i dwoma `"zagroda"` na końcu (korytko, ciepła wiata);
  - `PEN_ORDER = ["kurka", "krowka", "owieczka", "swinka"]` — miejsce `index` w Zagrodzie dostaje
    `PEN_ORDER[index % 4]` (Kaczeńczyka nie — symulator nie kupuje akwarium).
- Zmienna modułu `penMode` (ustawia ją `playDay`) — `planned(state)` bierze wtedy `PEN_PRIORITY` zamiast `PRIORITY`.
- `playDay(state, { cozy, kitchen, pen })` — `pen: true` znaczy też kuchnię (`cooking = kitchen || pen`):
  1. po zbiorze `cookPen(state)`;
  2. do limitu 25% (`credit`) liczą się tylko plony z pola, ogrodu i szklarni (przyrost `stats.harvested` minus
     przyrost `stats.zagroda`);
  3. po ulepszeniach i przepisach: `storePen(state)`, `plantPen(state)`, `petAll(state)` (głaskanie co dzień), potem
     `plantAll` i `waterAll` jak wcześniej (podlewanie obejmuje Zagrodę).
- `cookPen(state)` — bez Kuchni nic; w pętli (najwyżej 60 razy) spośród znanych przepisów z `entry.zagroda` (bez
  blokady `cookBlock`, z planem `planCook`, który nie bierze plonów odłożonych na ulepszenia i zamówienia —
  `keepsReserve`) gotuje ten z największym zyskiem `sellPrice(danie, "targ") − planValue` (> 0); bez limitu 25%. Gdy
  nic nie pasuje, a przepisowi z Zagrody brakuje tylko mąki albo cukru — `buyStaples` i jeszcze raz.
- `stapleShort(state, filter)` — wspólna funkcja `cookDishes` i `cookPen`: znany przepis (z `filter`), bez blokady,
  któremu brakuje tylko mąki albo cukru.
- `plantPen(state)` — każde wolne miejsce Zagrody: sadzonka `PEN_ORDER[index % 4]` z Koziego Sklepiku (`buy`, gdy po
  zakupie zostaje ≥ 200 Dziupaków), `sow(state, "zagroda", index, id)`.
- `storePen(state)` — składniki z Zagrody (`isAnimalGoods`) i kłębki wełny przechodzą z plecaka do skrzyni (gdy się
  mieszczą — `fits(chest, chestCapacity)`), jak u gracza; kuchnia bierze składniki także ze skrzyni. Bez tego zapas
  na dania z Zagrody (każda jakość — osobne miejsce) zapychał plecak i symulator nie miał gdzie kupić nasion (pole
  stało puste przez kilka sezonów).
- `sellExtra(state, kitchen)` — w trybie Zagrody zostawia składniki z Zagrody znanych przepisów z Zagrody (do dwóch dań
  zapasu); reszta idzie do Henia (dziennik: `penSales`, a sprzedane dania z Zagrody — `penDishes`).
- `cookLogged` — dania z Zagrody liczy też w `penCooked`; `buyUpgrades` i `plantPen` zapisują wydatki na Zagrodę
  i sadzonki w `penSpent`.
- `simulate(state, days, { cozy, kitchen, pen })` — kamień milowy `zagroda` (`levels.zagroda ≥ 1`), dziennik `days[]`
  z polem `level` (poziom Zagrody po nocy) i `kitchen: { sales, orders, ingredients, recipes, cooked, penSales,
penDishes, penCooked, penSpent }`. Bez `pen` symulator gra dokładnie jak wcześniej (sprawdzone tymi samymi wynikami).
- `scripts/farma-symulacja.mjs [dni] [farmy] zagroda` — tryb `zagroda` (kuchnia + Zagroda): dla każdej farmy poziom
  Zagrody, składniki, dania z Zagrody, składniki sprzedane na surowo, wydatki, pogłaskania, jajka, Dziupaki i zarobek —
  oraz ta sama farma z samą kuchnią; na końcu tabela okresów po 56 dni: zarobek farmy na dzień, przychód z Zagrody
  na dzień (`penSales + penDishes`), udział i poziom Zagrody. Nieznany tryb — błąd (są: `kuchnia`, `zagroda`).
- **Wynik (2026-12-14, 8 farm, 336 dni):** Zagroda w 65.–83. dniu (mediana 78.), trzeci poziom w ok. 150. dniu;
  840–1010 składników i 135–253 dań z Zagrody na farmę, 340–410 jajek; 0 dni „bez pułapki”, bez długów.

| Okres       | Farma (zarobek na dzień) | Zagroda (przychód na dzień) | Udział Zagrody | Poziom Zagrody |
| ----------- | ------------------------ | --------------------------- | -------------- | -------------- |
| dni 1–56    | 561–856                  | 0                           | 0%             | 0              |
| dni 57–112  | 1687–2792                | 0–20                        | 0–1%           | 1              |
| dni 113–168 | 2716–3105                | 21–85                       | 1–3%           | 2–3            |
| dni 169–224 | 3729–4380                | 118–263                     | 3–7%           | 3              |
| dni 225–280 | 3605–4375                | 159–286                     | 4–8%           | 3              |
| dni 281–336 | 3817–4453                | 169–335                     | 4–8%           | 3              |

Pełna Zagroda daje 4–8% przychodu farmy (Analiza 11: 5–12%) — nie przebija pola. Trzy poziomy i sadzonki kosztują
ok. 55 000 Dziupaków i zwracają się po ok. 200 dniach (nie po 1,5 sezonu, jak szacowała Analiza), a wczesna budowa
opóźnia rozbudowę pola: po dwóch latach farma z Zagrodą ma o 5–19% mniej Dziupaków niż z samą kuchnią. Zagroda jest
przede wszystkim po składniki do dań z dwoma bonusami na wyprawę; ceny i koszty bez zmian.

### 9zza.6. Atlas grafik (osobny commit — `Uzyte_Grafiki/`)

- Nowy dział **`farma-zagroda`** „Sowia Farma — Zagroda” (`Uzyte_Grafiki/sekcje/farma-zagroda.js`, zakres
  15500–15999, po dziale kuchni w `SECTIONS`), numery 15500–15543:
  - „Roślinki-zwierzątka” — każda roślinka na 5 etapach (`drawStage`: legowisko `drawAreaTile(…, { t: "stol" }, 0,
"pen")` na słomianym tle `#f2e2a6`, Kaczeńczyk na wodzie `#bfe6f2`; obrazek z `crops.canvasFor`), opisy `LOOK`
    i `STAGE_TEXT` (etap 3 — śpiąca roślinka, także po zbiorze); wspólne rysunki jak w dziale roślin (`cropSignature`
    i miejsce): kiełek krówki, kurki, świnki i owieczki — jedna karta; etap identyczny z rośliną z działu roślin
    (kiełek Kaczeńczyka = kiełek roślin stawu) nie ma karty (`inPlants`), a Kaczeńczyk jest wypisany na wspólnej karcie
    w `farma-rosliny` (tam do `SHARED` dochodzą roślinki-zwierzątka o tym samym wyglądzie). Do tego ikony sadzonki
    (`nasiona:<id>` — młoda roślinka) i składnika (`plon:<id>`, opisy `GOODS_WHAT`).
  - „Składnik dodatkowy” — Kłębek wełny (`welna`).
  - „Zagroda na farmie” — sceny prawdziwym rendererem (`farmaScene`, środek 22 × 18,9, 8 × 5,6 kafelka, lato,
    `penFarm(level)`: Kuchnia, roślinki z Zagrody na zmianę dojrzałe i śpiące, pierwsza pogłaskana): miejsce przed
    budową i poziomy 1–3 (`LEVEL_TEXT`), cała farma z pełną Zagrodą, legowisko suche i podlane, tabliczka „Tu będzie
    zagroda” i „Zagroda” (`drawObject` z obiektem `penSign` z mapy i `levels`), korytko (`trough`), serduszko
    pogłaskanej roślinki (`drawPlantBadges` z `tile.pet = state.day`).
- `Uzyte_Grafiki/sekcje/dziupla.js`, `ACHIEVEMENT_WHAT` — opisy ikonek „Zagroda w komplecie” i „Sto jajek” (2185–2186).
- `Uzyte_Grafiki/sekcje/farma-swiat.js` — opisy farmy na start i po rozbudowie wspominają paliki i tabliczkę „Tu
  będzie zagroda” w prawym dolnym rogu.
- Razem w atlasie 1919 grafik.

### 9zza.7. Testy

- `tests/unit/farma-zagroda.test.mjs` — cztery testy Z4: liczniki (`EGG_LAYERS`, jajka z kurki i kaczuszki, mleko się
  nie liczy, `summaryOf` — `pen`, `petted`, `eggs`, `penSpecies` bez warzyw, stary zapis bez `eggs`), Akademia
  (`farma-pet`, `academyCalls` z polami i bez, osiągnięcia z ikonkami SVG bez emoji i kozich odmian, odblokowanie przy
  5 roślinkach i 100 jajkach), Rekordy i 13. karta „Jak grać?”, symulator z Zagrodą (kolejka `PEN_PRIORITY`,
  `PEN_ORDER`, do Kuchni gra jak z samą kuchnią, Zagroda w 30.–120. dniu, drugi poziom w 200 dni, składniki,
  pogłaskania, jajka, dania z Zagrody sprzedane, wydatki ≥ 5000, wszystkie miejsca obsadzone, zarobek do końca, bez
  długów i „pułapki”).
- Zmienione: `farma-akademia`, `farma-kuchnia-swiat` i `farma-rosliny-swiat` (13 kart, 32 osiągnięcia), `academy.test`
  (`penSpecies`, `eggs`, `gains.petted`), `meta.test` (farma ≤ 13 kart).
- `tests/e2e/telefon/menu.spec.js` — 32 osiągnięcia, ikonki `zagroda-w-komplecie` i `sto-jajek` w Dziupli, karta
  „Zagroda” w „Jak grać — Sowia Farma” (23 karty z gestami w menu, 10 w Farmie z „tap”);
  `tests/e2e/telefon/farma-kuchnia.spec.js` — „Jak grać?” Farmy ma 13 kart, karta kuchni to 12.

## 9zzb. Pralnia pod Bąbelkiem — logika (etap PR1 etapu 4, Analiza 10 rozdz. 5–6, 2026-12-14)

Pierwszy etap Pralni ([Analiza 10, rozdz. 5, 6 i 10.2](../../Analizy/ANALIZA_10_Farma_Pralnia_i_kuchnia.md)) — same
dane, czyste funkcje i zapis; na ekranie nic się nie zmienia. Pralnia jest zamknięta (`levels.pralnia` = 0 — nie da
się jej jeszcze kupić), więc poranek nie przynosi koszy, a noc nie ma czego kończyć. Budynek na ulicy — PR2, list Wujka,
odnowienie i wnętrze — PR3, minigry — PR4, ulepszenia — PR5, sowy-roboty — PR6, Sowi Świat — PR7.

### 9zzb.1. Katalog (`data/laundry.js` — nowy plik, bez importów)

Wszystkie stałe są zamrożone (`Object.freeze`, także wewnętrzne obiekty i tablice).

- **`WASH_COLORS`** — kolory prania (trzy koszyki sortowania): `biale` „Białe”, `kolorowe` „Kolorowe”, `delikatne`
  „Delikatne”; `WASH_COLOR_IDS` — klucze w tej kolejności.
- **`CLOTHES`** — 14 rzeczy `{ name, wash }`: białe — `koszula` „Koszula”, `podkoszulek` „Podkoszulek”, `recznik`
  „Ręcznik”, `obrus` „Obrus”, `poszewka` „Poszewka”; kolorowe — `skarpetki` „Skarpetki”, `obrusKwiaty` „Obrus w kwiaty”,
  `fartuch` „Fartuch”, `czapka` „Czapka”, `kombinezon` „Kombinezon”; delikatne — `sweterek` „Sweterek”, `szalik`
  „Szalik”, `chusta` „Chusta”, `sukienka` „Sukienka”. `CLOTHES_IDS` — klucze w tej kolejności.
- **`CLIENTS`** — klient → `{ wardrobe, names }` (pomocnik `client(wardrobe, names = {})`). `wardrobe` — lista, z której
  losuje się rzeczy kosza (powtórzenie = częściej), `names` — nazwa „ich” rzeczy w arkuszu kosza (kolor prania zostaje
  z `CLOTHES`). Klienci to wszyscy z `PEOPLE_IDS` (12 mieszkańców i 5 gości):

| Klient                                                            | `wardrobe`                                                   | `names`                                                        |
| ----------------------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------- |
| `klementyna`                                                      | fartuch, fartuch, obrus, koszula, sukienka, chusta           | fartuch — „Fartuszek ze sklepiku”                              |
| `henio`                                                           | czapka, recznik, recznik, podkoszulek, skarpetki             | czapka — „Czapka marynarska”, recznik — „Ręcznik kąpielowy”    |
| `pola`                                                            | kombinezon, kombinezon, koszula, skarpetki, czapka           | kombinezon — „Kombinezon roboczy”                              |
| `bartek`                                                          | sweterek, sweterek, fartuch, koszula, podkoszulek, skarpetki | sweterek — „Flanelowy sweterek”, fartuch — „Fartuch stolarski” |
| `flora`                                                           | obrusKwiaty, obrusKwiaty, sukienka, chusta, szalik           | obrusKwiaty — „Obrus w kwiaty”                                 |
| `ola`                                                             | poszewka, poszewka, sweterek, szalik, sukienka, recznik      | poszewka — „Poszewka z gwiazdkami”                             |
| `bogna`                                                           | fartuch, fartuch, kombinezon, koszula, skarpetki, recznik    | fartuch — „Fartuch kowalski”                                   |
| 5 kózek (`sprezynka`, `tarcza`, `magnes`, `turbo`, `podwajaczka`) | `GOAT_WARDROBE`: skarpetki ×3, chusta ×2, czapka, szalik     | —                                                              |
| `wieslaw`                                                         | kombinezon, kombinezon, koszula, skarpetki, czapka           | kombinezon — „Kurtka Kreta”                                    |
| `bazyli`                                                          | czapka, czapka, koszula, skarpetki, recznik                  | czapka — „Kapelusz pszczelarza”                                |
| `aurora`                                                          | szalik, szalik, sweterek, chusta, skarpetki                  | szalik — „Szal podróżny”                                       |
| `fryderyk`                                                        | sweterek, sweterek, koszula, szalik, skarpetki               | sweterek — „Frak koncertowy”                                   |
| `gabrysia`                                                        | chusta, chusta, sukienka, szalik, skarpetki                  | chusta — „Błyszcząca peleryna”                                 |

`CLIENT_IDS` — klucze w tej kolejności. Odstępstwo od Analizy 10 (rozdz. 5.3): flanelowe rzeczy Bartka to sweterek
(delikatne), nie koszula — koszula jest w katalogu biała, a kolor prania należy do rodzaju rzeczy.

- **`BASKET`** = `{ items: [4, 8], due: [1, 3] }` — liczba rzeczy i termin (dni od dziś).
- **`WISHES`** = `{ iron: 0.4, scent: 0.25, mend: 0.2 }` — szanse życzeń.
- **`SCENTS`** = `["lawenda", "roza", "wrzos", "hiacynt"]` (kwiaty z ogrodu).
- **`MEND_ITEMS`** = `["nici", "welna"]` — czym ceruje maszyna (najpierw szpulka nici, potem kłębek wełny).
- **`MORNING_BASKETS`** = `{ base: 2, ranks: [3, 5], sign: 1, max: 5 }`.
- **`BASKET_STAGES`** = `["lada", "pranie", "mokre", "suszenie", "suche", "gotowe"]`.
- **`WASHERS`** (poziom `levels.pralka` 0–4): Balia z tarką 20 s, Pralka 12 s, Szybka pralka 8 s, Bąbelkowa pralka 6 s,
  Tęczowa pralka 4 s z `rainbow: true`. **`EXTRA_WASHERS`** = 2 (Druga i Trzecia pralka, `levels.pralki`).
- **`LINE_SPOTS`** = 3; **`LINE_SECONDS`** — sekundy schnięcia na sznurku: `slonce`, `upal`, `wiatr` — 10;
  `pochmurno`, `tecza` — 16; `mgla` — 25; `deszcz`, `burza`, `snieg` — `null` (nie schnie; do 2026-12-15 — „dopiero
  w nocy”, od uwagi właściciela z 2026-12-15 także nie w nocy — rozdz. 9zzh).
- **`DRYERS`** (poziom `levels.suszarka`): `null` (brak), `{ name: "Suszarka bębnowa", seconds: 8, spots: 1 }`,
  `{ name: "Szafa suszarnicza", seconds: 5, spots: 2 }`.
- **`IRONS`** (poziom `levels.zelazko`): Żelazko z duszą `swipes: 2`, Żelazko parowe `swipes: 1`, Magiel `swipes: 0`
  (przejścia na zagniecenie w minigrze PR4; magiel — bez minigry).
- **`COUNTER_SPOTS`** = `[4, 6, 8]` (poziom `levels.lada`).
- **`LAUNDRY_LEVELS`** — najwyższe poziomy w `state.levels`: `pralnia` 1, `pralka` 4, `pralki` 2, `suszarka` 2,
  `zelazko` 2, `maszyna` 1, `lada` 2, `szyld` 1.
- **`PAY`** = `{ base: 25, perItem: 10, perRank: 0.05, stars: [0, 1, 1.25, 1.5], perWish: 0.25, tip: 1.2 }` oraz
  `late: 0.8`, `big: 2`, `round: 5`.
- **`LAUNDRY_PETALS`** = `{ onTime: 1, gold: 2 }`, **`LAUNDRY_HEARTS`** = 1.
- **`LAUNDRY_LETTER`** = `{ rank: 2, day: 40 }` — kiedy przyjdzie list od Wujka Romana (użyje go PR3).

### 9zzb.2. Logika (`sim/laundry.js` — nowy plik, czyste funkcje)

Importy: `createRng` (`shared/engine/rng.js`), `FRIEND_IDS` (`data/friends.js`), stałe z `data/laundry.js`,
`countAnyQuality` i `takeAnyQuality` (`sim/bag.js`), `isUnlocked` i `rank` (`sim/economy.js`), `befriend`
(`sim/friends.js`), `visitorOn` (`sim/visitors.js`). Pomocnicze: `count` (liczba całkowita ≥ 0), `isObject`,
`MACHINES = ["pralka", "sznurek", "suszarka"]`, `levelOf(state, id)` = `min(LAUNDRY_LEVELS[id], count(levels[id]))`.

**Urządzenia:** `laundryOpen(state)` (`levelOf("pralnia") > 0`), `washerOf(state)` (`WASHERS[poziom pralka]`),
`washerCount(state)` (1 + `pralki`), `dryerOf(state)` (`DRYERS[poziom]` albo `null`), `dryerSpots(state)` (0 bez
suszarki), `ironOf(state)`, `hasSewing(state)` (`maszyna` > 0), `counterSpots(state)` (`COUNTER_SPOTS[lada]`),
`lineSeconds(weather)` (wartość z `LINE_SECONDS`, nieznana pogoda — jak słońce).

**Stan:** `emptyLaundry()` → `{ baskets: [], machines: { pralka: [null], sznurek: [null, null, null], suszarka: [] },
next: 1, gold: 0, best: 0, earned: 0, today: { day: 0, count: 0, heart: false } }`. `laundryOf(state)` — tworzy pusty,
gdy go nie ma, i woła `syncLaundry`. `basketById(state, id)`, `basketPlace(state, id)` → `{ machine, index }` albo
`null` (kosz na ladzie). **`syncLaundry(state)`** — dopasowuje miejsca maszyn do poziomów (pralka `washerCount`,
sznurek 3, suszarka `dryerSpots`): zostaje slot z koszem, który jest na liście, nie powtarza się i pasuje do etapu
(w pralce `pranie` albo `mokre`, na sznurku i w suszarce `suszenie`); inne sloty → `null`. Kosz `pranie` bez pralki
wraca na ladę (`lada`), kosz `suszenie` bez miejsca — `mokre`. Brak tablicy `baskets` albo obiektu `machines` —
pusty.

**Kosze rano:** `morningCount(state)` = min(5, 2 + liczba progów Rangi 3 i 5 osiągniętych + 1 z szyldem, wolne miejsca
lady = `counterSpots` − liczba koszy; ≥ 0). `clientsToday(state)` — `FRIEND_IDS` i gość z `visitorOn` (gdy jest
w `CLIENTS`), bez osób, których kosz już czeka (każdy klient ma najwyżej jeden kosz naraz — ostrzej niż „raz na
poranek” z analizy). `newBasket(state, rng, who, { big = false })` — kolejność losowań stała: liczba rzeczy
`rng.int(4, 8)`, każda rzecz `rng.pick(wardrobe)` (nieznany klient — skarpetki), `rng.chance(0.4)` prasowanie,
`rng.chance(0.25)` zapach, `rng.chance(0.2)` cerowanie, `rng.next()` wybór kwiatu, `rng.int(1, 3)` termin. Zapach tylko
z kwiatów odblokowanych (`isUnlocked`) — `odblokowane[floor(los × liczba)]`, bez żadnego — bez zapachu; cerowanie
tylko z maszyną do szycia. Kosz: `{ id: "k<next>", who, day, due, items, wants: { iron, scent, mend }, sorted: null,
stage: "lada", done: { iron: false, scent: false, mend: false }, big, rainbow: false }`, `next` + 1.
**`laundryMorning(state)`** — tylko w otwartej pralni: ziarno `farma:<ziarno>:<dzień>:pralnia`, `rng.shuffle(clientsToday)`
→ pierwsi `morningCount`, każdy dostaje kosz; → `[{ type: "laundry", count, who }]` albo `[]`.

**Kroki:** `wishesOf(basket)` → `["iron", "scent", "mend"]` (tylko zamówione), `pendingWishes(state, basket)` —
prasowanie niezrobione i cerowanie niezrobione (z maszyną). Suchy kosz bez czekających życzeń ma etap `gotowe`,
z nimi — `suche`. `nextStep(state, basket)` (przycisk „Dalej”, PR3): `lada` → `sort` (bez wyniku) albo `wash`; `mokre`
→ `hang`; `pranie`, `suszenie` → `wait`; suchy → pierwsze czekające życzenie (`iron`, `mend`) albo `deliver`.

| Funkcja                                    | Warunki (`reason` przy błędzie)                                                                                                                                | Skutek                                                                                                                                              |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sortBasket(state, id, errors = 0)`        | kosz (`nieznany-kosz`), na ladzie bez wyniku (`juz-posortowany`)                                                                                               | `sorted` = min(liczba rzeczy, błędy)                                                                                                                |
| `washBasket(state, id, { scent = true })`  | `lada` (`nie-na-ladzie`), posortowany (`nieposortowany`), wolna pralka (`pralki-zajete`)                                                                       | zapach: 1 kwiat (dowolna jakość, plecak, potem skrzynia) → `done.scent`; `rainbow` z pralki; etap `pranie`; slot `{ basket, left: sekundy pralki }` |
| `hangBasket(state, id, where = "sznurek")` | `mokre` (`nie-mokre`), `where` sznurek albo suszarka (`nieznane-miejsce`), suszarka jest (`brak-suszarki`), wolne miejsce (`sznurek-pelny`, `suszarka-zajeta`) | zwalnia pralkę; etap `suszenie`; slot z sekundami suszarki albo `lineSeconds(pogoda dnia)` (deszcz — `null`)                                        |
| `ironBasket(state, id)`                    | suchy (`nie-suche`), prasowanie zamówione i niezrobione (`bez-prasowania`)                                                                                     | `done.iron`, etap od nowa (`suche` / `gotowe`)                                                                                                      |
| `mendBasket(state, id)`                    | suchy, cerowanie zamówione (`bez-cerowania`), maszyna (`brak-maszyny`), nici albo wełna (`brak-nici`)                                                          | 1 nici, a bez nich 1 wełna (plecak, potem skrzynia); `done.mend`; → `{ ok, used }`                                                                  |

`hasScent(state, basket)` — czy jest kwiat na zapach (plecak + skrzynia). Wynik: `{ ok: true, … }` albo `{ ok: false,
reason }` — przy błędzie nic się nie zmienia.

**Czas:** **`laundryTick(state, seconds)`** — sekundy gry (licznik ma liczyć `main.js` od PR3, także poza pralnią; po
zamknięciu gry stoi): w pralkach `left` maleje do 0, a kosz `pranie` z `left` 0 staje się `mokre` i **zostaje
w pralce** (zdarzenie `{ type: "washed", id }`); na sznurku i w suszarce (`left` ≠ `null`) `left` maleje, a przy 0 slot
się zwalnia, kosz jest suchy (`suche` / `gotowe`) — `{ type: "dried", id, machine }`. **`laundryNight(state)`** —
każdy kosz `pranie`, `mokre` i `suszenie` jest suchy, wszystkie sloty maszyn puste; → liczba koszy. Zapis bez pralni
— nic. (Od 2026-12-15 sznurek w deszcz, burzę i śnieg ma wyjątek — rozdz. 9zzh.)

**Wydanie:** `basketStars(basket)` = 1 + (sortowanie bez błędu albo `rainbow` przy posortowanym koszu) + (wszystkie
zamówione życzenia zrobione; kosz bez życzeń — tak). `onTime(state, basket)` — `day ≤ due`. **`basketPay(state,
basket)`** → `{ pay, stars, onTime, tip, met }`: (25 + 10 × rzeczy) × (1 + 0,05 × Ranga) × `PAY.stars[stars]` × (1 +
0,25 × spełnione życzenia) × 1,2 (napiwek: ★★★ na czas) × 0,8 (po terminie) × 2 (`big`), potem pełne piątki
(`Math.round(x / 5) × 5`, co najmniej 5). **`deliverBasket(state, id)`** — tylko suchy kosz (`nie-suche`): Dziupaki
(`money`, `stats.earned`, `pralnia.earned`), `stats.washed` + 1, `pralnia.gold` + 1 za ★★★, licznik dnia
`today` (nowy dzień — `{ day, count: 0, heart: false }`), `best` = max(best, today.count); na czas: `befriend(state,
who, 2 za ★★★ / 1, "pranie")`; pierwszy kosz ★★★ na czas dnia: `town.hearts` + 1 i `today.heart`; kosz znika z listy.
→ `{ ok, pay, stars, onTime, tip, met, friend, heart, rankUp }` (`rankUp` — nowa Ranga albo `null`). Zapłata liczy się
z Rangi sprzed serduszka.

### 9zzb.3. Noc i poranek (`sim/day.js`)

- `advanceDay`: po kompostowniku `laundryNight(state)` → zdarzenie `{ type: "laundryNight", count }` (tylko gdy
  `count` > 0).
- `morning`: po `refillOrders` — `events.push(...laundryMorning(state))` (osobne ziarno — inne losowania dnia bez
  zmian).

### 9zzb.4. Zapis (`state.js`)

- `emptyStats()` — `washed: 0` (w `STAT_COUNTERS`, stary zapis dostaje 0).
- `defaultState` — `pralnia: emptyLaundry()`.
- `loadState` — poziomy z `LAUNDRY_LEVELS` w granicach **tylko gdy są w zapisie** (nowa farma ich nie ma — kod czyta
  brak jako 0); `pralnia: normalizeLaundry(raw.pralnia)`; po `syncAreas` — `syncLaundry(state)`.
- **`normalizeLaundry(input)`** (`sim/laundry.js`): nie obiekt — pusta pralnia. Kosz znika tylko bez osoby (`who` —
  niepusty tekst) albo bez rzeczy (`items` — niepuste teksty; inne wpisy odpadają, nieznane rzeczy zostają). Reszta to
  poprawka granic: `day` ≥ 1, `due` ≥ `day`, nieznany etap → `lada`, `sorted` — liczba całkowita ≥ 0, a bez niej
  `null` na ladzie i 0 dalej, `wants` (`iron`, `mend` — `true` albo `false`, `scent` — tekst albo `null`), `done`
  (trzy `true`/`false`), `big`, `rainbow`; nieznane pola kosza i `wants`/`done` zostają. Identyfikator: zły albo
  powtórzony — nowy `k<n>` od `next` = max(zapisany `next`, 1, największy numer `k<n>` + 1). Sloty maszyn: obiekt
  z tekstowym `basket` → `{ …slot, left }` (`left` — liczba ≥ 0 albo `null`), inne → `null`; tablice maszyn spoza
  `MACHINES` i inne pola zostają. `gold`, `best`, `earned` — liczby ≥ 0; `today` — `day`, `count` (liczby),
  `heart` (`true`/`false`). Miejsca maszyn (i kosze bez maszyny) poprawia potem `syncLaundry`.
- Reguły Firestore bez zmian (to dalej pole `state` dokumentu gry `farma`).

### 9zzb.5. Testy

`tests/unit/farma-pralnia.test.mjs` (nowy, 12 testów): katalog (14 rzeczy, każdy kolor ≥ 4 rzeczy, klienci = osoby
z `PEOPLE_IDS`, szafy i nazwy z katalogu, zapachy to kwiaty z ogrodu, czasy pralek, lada, pogody sznurka), nowa farma
(pralnia zamknięta, 60 nocy bez zdarzeń pralni), liczba koszy rano (Ranga, szyld, lada, pełna lada), kosze z ziarnem
(klient raz, szafa, termin, bez cerowania bez maszyny, ten sam poranek drugi raz — te same kosze), szanse życzeń
(2000 koszy, zapach tylko z odblokowanych kwiatów), kroki kosza i „Dalej”, czasy (5 pralek, pogoda, deszcz do nocy,
suszarki, trzy pralki, pełny sznurek), noc przez `advanceDay`, gwiazdki i zapłata (wzór, napiwek, tęczowa pralka, po
terminie, Wielkie pranie), wydanie (Dziupaki, płatki, serduszko raz dziennie i znowu następnego dnia, Ranga w górę,
liczniki), zapach i cerowanie (skrzynia, bez kwiatu, nici przed wełną), zapis (złe kosze i maszyny, identyfikatory,
nieznane pola, stary zapis, kosz w pralce po wczytaniu).

## 9zzc. Pralnia pod Bąbelkiem na ulicy (etap PR2 etapu 4, Analiza 10 rozdz. 5.1, 2026-12-14)

Budynek pralni na ulicy Sowiogrodu i punkt na mapie; w środku jeszcze nic — stuknięcie pokazuje „Wkrótce otwarcie”
(list Wujka, odnowienie w Stolarni i wnętrze — PR3). Zasada od 2026-12-14 (prośba właściciela): zamkniętej fasady
z deskami i kartką „Wkrótce otwarcie” **nie dodajemy do atlasu grafik** — w atlasie Pralni (po PR7) będzie tylko
fasada otwarta; grupa „Sklepy” w `Uzyte_Grafiki/sekcje/farma-miasto.js` bierze tylko budynki z `shop`, więc pralnia
nie trafia tam sama.

### 9zzc.1. Ulica (`data/town.js`)

- **`LAUNDRY = { x: 33, w: 5 }`** (zamrożone); `PLAZA = { x: LAUNDRY.x + LAUNDRY.w, w: 5 }` (38–42),
  `PORT_X = PLAZA.x + PLAZA.w` (43), `TOWN_W = 50`, `VISITOR_SPOT = [PLAZA.x + PLAZA.w − 1, 5]` ([42, 5]), wóz gościa
  `kram` w `PLAZA.x + 1` (39). Woda, pomost, stragan i Henio liczą się od `PORT_X` — przesunęły się same.
- Budynek pralni w `TOWN.buildings` (po Kuźni): `{ id: "pralnia", kind: "laundry", name: "Pralnia pod Bąbelkiem",
x: LAUNDRY.x, y: 0, w: LAUNDRY.w, h: 5, door: [LAUNDRY.x + 2, 4] }` — **bez `shop`** (to nie sklep).
  `laundryBuilding()` — ten budynek. Komentarz nagłówka pliku opisuje zmianę (etap 4, PR2).

### 9zzc.2. Fasada (`render/art/laundry.js` — nowy plik; `render/town.js`)

- Importy z `render/art/kit.js`: `INK`, `LINE`, `TAU`, `ell`, `poly`, `roundRect`, `shine`, `stroke`.
- **`LAUNDRY_COLORS`**: `wall #bfeee0`, `tile #a6e3d1`, `roof #b9a7ee`, `foam #ffffff`, `bubble #cdeefe`,
  `ring #d9dde6`, `glass #bfe9f7`, `water #7fd0f0`, `door #7c6bb5`, `plank #d9a86c`.
- **`bubble(context, cx, cy, r, alpha = 1)`** — bańka: koło `bubble` z konturem `LINE × 0,7` i błyskiem (`shine`
  w (cx − 0,35 r, cy − 0,35 r), 0,28 r × 0,16 r, kąt −0,6, 0,9); `alpha` mnoży przezroczystość.
- `plank(context, cx, cy, length, angle)` — deska `plank` grubości 0,14 (zaokrąglenie 0,04, kontur `LINE × 0,8`)
  obrócona o `angle`, z dwoma gwoździkami `#8a5a3b` (promień 0,025, 0,1 od końców).
- `porthole(context, cx, cy, r, open, flip)` — okno jak bęben pralki: obręcz `ring` (r), szybka `glass` (0,74 r,
  kontur `LINE × 0,8`); otwarta — w szybce (przycięcie do koła) woda `water` od cy + 0,05 r z falką (9 punktów,
  `sin(krok × 1,6) × 0,06 r`), różowa skarpetka `#ff9fb2` (cholewka 0,24 r × 0,5 r i stopa 0,4 r × 0,18 r, po stronie
  `flip`) i bańka 0,14 r; błysk szybki; zawias `#b7bccb` (0,2 r × 0,36 r) po lewej (przy `flip` — po prawej);
  zamknięta — dwie deski na krzyż (długość 2,3 r, kąty ±0,55).
- **`drawLaundry(context, x, bottom, w = 5, { open = false, time = 0 })`** (`top = bottom − 3,45`, jak ściany
  sklepów): rurka-komin `#9fb7c9` (x + 0,72 w, top − 1,0, 0,36 × 0,9) z wylotem `#b7cbd9`; otwarta — 4 bańki
  wznoszące się (`rise = (time × 0,25 + i / 4) mod 1`, przesunięcie w bok `sin((rise + i) × 5) × 0,18`, promień
  0,09 + 0,025 i, przezroczystość 1 − 0,7 rise); ściany `wall` (x + 0,15 … x + w − 0,15, top … bottom) z kafelkami
  `tile` (przezroczystość 0,55; rząd r = 0…5 na top + 1,1 + 0,38 r, kolumna c = 0…7 w x + 0,3 + c (w − 0,6) / 8, w nieparzystych rzędach + 0,12; kafelek 0,3 × 0,26, zaokrąglenie 0,06; pomijany, gdy wychodzi za x + w − 0,2 albo poniżej bottom − 0,2); dach — trójkąt
  (x − 0,05, top + 0,1) → (x + w/2, top − 1,15) → (x + w + 0,05, top + 0,1) w kolorze `roof`; pianka — 9 białych elips pod okapem (x + 0,1 + i (w − 0,2) / 8, top + 0,12, promienie 0,2 + 0,04 (i mod 3) × 0,15); szyld (x + 0,45, top + 0,38, w − 0,9 × 0,62) `#fff6e3` z napisem „Pralnia pod Bąbelkiem”
  (Fredoka 700, 0,24; zamknięta — szyld `#ece6da`, napis `#7f768c`) i trzy bańki ((x + 0,5, top + 0,4, r 0,13), (x + w − 0,48, top + 0,42, r 0,11), (x + w − 0,3, top + 0,2, r 0,07)); okna-bębny w x + 1,05
  i x + w − 1,05 na wysokości bottom − 1,5, r 0,52 (prawe z `flip`); drzwi pośrodku (0,8 × 1,88, zaokrąglenie 0,38,
  otwarte `door`, zamknięte `#5e5288`) z okienkiem `glass` (r 0,2); otwarte — złota klamka `#f4c542`; zamknięte —
  dwie deski na krzyż (długość 1,0, kąty ±0,5) i kartka na sznurku (0,84 × 0,38, `#fffaf2`) z napisem „Wkrótce” /
  „otwarcie” (0,12); wiaderko `#ff9fb2` (cx + 0,55, bottom − 0,42, 0,38 × 0,42) z pianką przy drzwiach (otwarta — bańka nad nim). → `{ roof }` (trzy punkty
  dachu).
- `render/town.js`: import `drawLaundry` i `laundryOpen` (`sim/laundry.js`); w pętli budynków `kind === "laundry"` →
  **`laundryFacade(context, building, laundryOpen(state))`**: cień, `drawLaundry` na krawężniku 4,95, zimą
  `roofSnowCap(roof)` i `icicles` pod okapem (od x + 0,1 do x + w − 0,1, `max(3, round(1,5 w))` sopli).

### 9zzc.3. Stuknięcie i mapa (`main.js`, `ui/sheets.js`, `ui/svg-icons.js`, `ui/texts.js`)

- `main.js`: **`streetDoor(building)`** — `true` dla sklepów (`shop`) i pralni (`kind === "laundry"`): stuknięcie
  dowolnego miejsca fasady — Sówka podlatuje przed drzwi i „otwiera” budynek (jak sklep). Drzwi pralni →
  **`openLaundry()`** — na razie komunikat `LAUNDRY_SOON` (dzwonek jak w sklepie). Mapa → `ctx.go("pralnia")`:
  `enterScene("miasto")`, Sówka w (drzwi x, drzwi y + 1) = (35, 5), `resize()`.
- `ui/texts.js`: **`LAUNDRY_SOON`** = „Pralnia pod Bąbelkiem — wkrótce otwarcie! Okna i drzwi są jeszcze zabite
  deskami.”
- `ui/sheets.js` (`map`): piąte miejsce `["pralnia", "Pralnia pod Bąbelkiem", opis]` — przed otwarciem „Wkrótce
  otwarcie — stoi w Sowiogrodzie między Kuźnią a Placem wędrowców.”, po otwarciu (`laundryOpen`) „Kosze z praniem od
  mieszkańców.”
- `ui/svg-icons.js`: **`laundryIcon`** (40 × 40) — miętowa pralka (26 × 28, zaokrąglenie 4) z panelem (różowe
  pokrętło, kremowa szufladka), okrągłe okienko (obręcz `#d9dde6` r 7,6, szybka `#bfe9f7` r 5,4, woda `#7fd0f0`), dwie
  bańki `#cdeefe` w prawym górnym rogu, białe błyski; `MAP_ICONS.pralnia = laundryIcon`.

### 9zzc.4. Testy

- `tests/unit/farma-pralnia.test.mjs` — trzy testy PR2: ulica (budynek 33–37 bez `shop`, za Kuźnią, plac za
  pralnią, `TOWN_W` 50, `PORT_X` 43, drzwi (35, 4), fasada — `building`, przed drzwiami bruk i droga od wejścia,
  budynki się nie nakładają, rząd 6 wolny), fasada (zamknięta — napisy „Wkrótce” i „otwarcie”, otwarta — bez nich,
  bańka, ulica bez złych liczb latem i zimą, otwarta i zamknięta), mapa i teksty (ikonka SVG z konturem i błyskiem,
  bez emoji, inna niż pozostałe, `LAUNDRY_SOON`).
- Zmienione: `farma-wedrowcy` (ulica 50, port 43, plac za pralnią, wóz w `PLAZA.x + 1`), `farma-ikonki` (5 miejsc
  na mapie), e2e `farma-przyjaznie.spec.js` (gość w (42, 5)).
- `tests/e2e/telefon/farma-pralnia.spec.js` (nowy): mapa → „Pralnia pod Bąbelkiem” (ikonka, opis) → ulica, Sówka
  przed drzwiami (35, 5); stuknięcie fasady — komunikat „wkrótce otwarcie”, bez arkusza; stragan w porcie (43), wóz
  gościa (39), ulica 50 — targ otwiera się jak dotąd.

## 9zzd. Pralnia pod Bąbelkiem działa — list Wujka, odnowienie, wnętrze i kosze (etap PR3 etapu 4, Analiza 10 rozdz. 5.2, 7.2 i 8, 2026-12-15)

Pralnia otwiera się w grze: list Wujka Romana od Rangi 2 i dnia 40, odnowienie w Stolarni, wnętrze z ladą, balią,
deską i sznurkiem na podwórku, arkusz „Pralnia pod Bąbelkiem” z przyciskiem „Dalej” przy każdym koszu, licznik
sekund prania i suszenia w pętli gry, teksty Poranka, podpowiedzi i własna muzyka. Sortowanie i prasowanie to w PR3
jedno stuknięcie (zawsze bez błędu — `sortBasket(state, id, 0)`); minigry — PR4, urządzenia i ich rysunki — PR5.

### 9zzd.1. List i odnowienie (`data/letters.js`, `data/upgrades.js`, `sim/economy.js`)

- `data/letters.js`: import `RANK_HEARTS` (`config.js`) i `LAUNDRY_LETTER` (`data/laundry.js` — `{ rank: 2, day: 40 }`);
  lokalna `townRank(state)` — najwyższy indeks `RANK_HEARTS`, którego próg ≤ `state.town.hearts` (bez importu
  `sim/economy.js`, żeby nie było cyklu). Ostatni wpis `LETTERS` (13. list): **`list-pralnia`** — `day: 40`,
  `when: townRank ≥ 2`, tytuł „Pralnia dla Ciebie!”, tekst: „Kochana Sówko! Kupiłem dla Ciebie starą pralnię
  w Sowiogrodzie — tę z zabitymi oknami, między Kuźnią a Placem wędrowców. Puchacz Bartek ją odnowi: w Stolarni weźmie
  4000 Dziupaków i 20 kwiatów (żeby pachniało!). Mieszkańcy będą przynosić kosze z praniem — upierzesz je w balii,
  wysuszysz na sznurku na podwórku i wydasz za Dziupaki. Bąbelkowo pozdrawiam — Wujek Roman”, `gift: {}`. List
  przychodzi raz, rano (`morning()` w `sim/day.js` — jak inne listy), także w starym zapisie po dniu 40.
- `data/upgrades.js`: **`pralnia`** (przed `gablota`) — `{ shop: "stolarnia", kind: "flag", name: "Odnowienie Pralni
pod Bąbelkiem", letter: "list-pralnia", levels: [cost(4000, {}, { kwiat: 20 })] }` — 4000 Dziupaków i 20 dowolnych
  plonów kategorii `kwiat` (najpierw najsłabszej jakości, jak każda zapłata `anyCategory`).
- `sim/economy.js` → `upgradeAvailable`: nowy warunek **`letter`** — ulepszenie z `letter` jest w ofercie dopiero, gdy
  `state.tutorial.letters` zawiera ten list (komentarz funkcji to opisuje). Odnowienie zamówione wieczorem jest
  gotowe w nocy (`applyPending` przed `morning()`), więc **pierwsze kosze leżą na ladzie już tego samego ranka**
  (`laundryMorning` widzi `levels.pralnia = 1`), a Poranek pokazuje „Gotowe: Odnowienie Pralni pod Bąbelkiem.”,
  „Pralnia pod Bąbelkiem otwarta! …” i „Pralnia pod Bąbelkiem: 2 nowe kosze …”.

### 9zzd.2. Scena pralni (`data/scenes.js`)

- Importy: `COUNTER_SPOTS`, `EXTRA_WASHERS`, `LINE_SPOTS` (`data/laundry.js`), `LAUNDRY` (`data/town.js`). Komentarz
  nagłówka opisuje nowe rodzaje obiektów i `exitTo`.
- Stałe (od 2026-12-15 `LAUNDRY_W = 22` i `LINE_X = 16` — rozdz. 9zzh): **`LAUNDRY_W = 20`**, **`LAUNDRY_YARD = 14`**
  (od tej kolumny podwórko), **`LAUNDRY_WALLS = 3`**,
  **`COUNTER = { x: 0, y: 3, w: 4 }`**, **`WASHER_X = [6, 8, 10]`** (balia / pralki 1–3), **`LINE_X = LAUNDRY_YARD +
1`** (15).
- **`counterSpot(index)`** → `[COUNTER.x + (index mod 4) + 0,5, index ≥ 4 ? LAUNDRY_WALLS − 0,95 : COUNTER.y + 0,42]` —
  środek dna kosza: miejsca 0–3 na ladzie, 4–7 na półce nad nią.
- **`laundryScene(levels = {})`**: `washers = 1 + min(EXTRA_WASHERS, max(0, levels.pralki))`; obiekty (każdy `w: 1,
h: 1`, o ile nie podano): `wyjscie` (exit, „Drzwi na ulicę”, (2, 8)), `lada` (counter, „Lada”, (0, 3), w 4),
  `pralka-N` (washer, „Pralka” / „Pralka N”, `index`, x z `WASHER_X`, y 3), `suszarka` (dryer, (12, 3), `requires:
"suszarka"`), `deska` (ironing, „Deska do prasowania”, (7, 6), w 2), `maszyna` (sewing, „Maszyna do szycia”, (11, 6),
  `requires: "maszyna"`), `sznurek` (line, „Sznurek na pranie”, (15, 4), w `LINE_SPOTS` = 3). Scena: `id
pralnia-{washers}-{suszarka}-{maszyna ? 1 : 0}-{lada}`, `kind: "pralnia"`, `name: "Pralnia pod Bąbelkiem"`, `w: 20`,
  `h: HOUSE_H` (9), `walls: 3`, `yard: 14`, `spots: COUNTER_SPOTS[lada]` (4 / 6 / 8), puste `rooms`, `areas`, `slots`,
  `buildings`, `trees`, `entry: { x: 2, y: 7 }`, `door: [LAUNDRY.x + 2, 4]` (= (35, 4) — drzwi na ulicy), **`exitTo:
"miasto"`**. Obiekty z `requires` stoją dopiero po ulepszeniu (`objectAt` z `data/maps.js` — jak piekarnik).
- `sceneFor("pralnia", state)` — klucz pamięci `pralnia|pralki|suszarka|maszyna|lada` → `laundryScene(levels)`.

### 9zzd.3. Rysunki wnętrza (`render/art/laundry.js` — dopisane; `render/interior.js`)

- Import z `kit.js` rozszerzony o `fillStroke`, `shade`, `shadow`, `star`.
- **`CLOTHES_LOOK`** — wygląd 14 rzeczy z `CLOTHES` (`{ shape, color, trim }`): koszula (shirt, `#fffaf2`, `#cfe3f4`),
  podkoszulek (tee, `#ffffff`, `#e6e1ec`), ręcznik (towel, `#ffffff`, `#8fd0f0`), obrus (cloth, `#fffaf2`, `#e6e1ec`),
  poszewka (pillow, `#f8f7ff`, `#f4c542`), skarpetki (sock, `#ff9fb2`, `#ffffff`), obrusKwiaty (cloth, `#fff1a8`,
  `#ff6f91`), fartuch (apron, `#7cc576`, `#ffffff`), czapka (cap, `#4d9de0`, `#ffffff`), kombinezon (overalls,
  `#ff9d4d`, `#ffd166`), sweterek (sweater, `#c9b6f2`, `#a991e6`), szalik (scarf, `#ffb3c7`, `#ffffff`), chusta
  (kerchief, `#b9e3f7`, `#ffffff`), sukienka (dress, `#ffd1e3`, `#ffffff`).
- **`drawClothing(context, id, cx, cy, size = 0,6, { angle = 0, wet = false })`** — `translate(cx, cy)`,
  `rotate(angle)`, `scale(size)`, kontur `LINE / size`; kolor mokrej rzeczy `shade(color, −0,12)`. Kształty
  (współrzędne w jednostkach rzeczy, środek (0, 0), wysokość 0,9):
  - shirt / tee / sweater — wielokąt 11 punktów (−0,22, −0,42), (−0,48, −0,3), rękaw (długi: (−0,5, 0,12), (−0,32,
    0,12); krótki tee: (−0,46, −0,05), (−0,32, −0,02)), (−0,3, 0,45), (0,3, 0,45), lustrzanie, dekolt (0, −0,32);
    koszula — listwa (0, −0,32)–(0, 0,45) `INK` i 3 guziczki `trim` (0,06, −0,12 / 0,08 / 0,28, r 0,03); sweterek —
    3 paski `trim` (−0,26…0,26 na −0,1 / 0,12 / 0,34, grubość 1,6 konturu); podkoszulek — lamówka `trim` (−0,12,
    −0,38, 0,24 × 0,08);
  - towel — prostokąt (−0,32, −0,45, 0,64 × 0,9, zaokrąglenie 0,06) i dwa paski `trim` (0,08) na ±0,28;
  - cloth — prostokąt (−0,45, −0,38, 0,9 × 0,76) z wewnętrzną ramką (−0,38, −0,31, 0,76 × 0,62, pół konturu);
    obrusKwiaty — 4 gwiazdki `trim` (r 0,08, 5 ramion) w (−0,2, −0,12), (0,16, 0,12), (0,22, −0,16), (−0,12, 0,18);
  - pillow — (−0,42, −0,3, 0,84 × 0,6, zaokrąglenie 0,14) i dwie gwiazdki `trim` (r 0,09 i 0,07);
  - sock — dwie skarpetki (dx ±0,16): cholewka (dx − 0,12, −0,45, 0,24 × 0,62), stopa (dx − 0,12, 0,12, 0,34 × 0,24),
    dwa paski `trim` na −0,3 i −0,15;
  - apron — wielokąt (±0,2, −0,45), (±0,24, −0,1), (±0,38, −0,08), (±0,32, 0,45) z kieszenią `trim` (−0,16, 0,05,
    0,32 × 0,2);
  - cap — daszek-elipsa (0, 0,12, 0,46 × 0,12, `shade(color, −0,12)`), półkole r 0,34 nad (0, 0,1), pompon `trim`
    (0, −0,26, r 0,07);
  - overalls — wielokąt 11 punktów (nogawki z rozcięciem do (0, 0,08)) i kieszonka `trim` (−0,12, −0,32, 0,24 × 0,16);
  - scarf — pas (−0,14, −0,45, 0,28 × 0,9) z 3 paskami `trim` (−0,2 / 0,05 / 0,3);
  - kerchief — trójkąt (−0,45, −0,3), (0,45, −0,3), (0, 0,42) i 3 kropki `trim` r 0,04;
  - dress (domyślnie) — (±0,14, −0,45), (±0,18, −0,12), (±0,42, 0,45) i pasek `trim` (−0,2, −0,16, 0,4 × 0,08).
    Na końcu błysk `shine(−0,18, −0,24, 0,1, 0,05, −0,5, 0,5)`; mokra — kropelka `#7fd0f0` (0,3, 0,4, 0,05 × 0,07).
    Nieznana rzecz — biała szmatka (`cloth`).
- **`drawBasket(context, cx, bottom, w = 0,8, { items = [], tag = null, ready = false })`** — `h = 0,55 w`; cień;
  `ready` — trzy złożone warstwy (kremowa, kolor pierwszej rzeczy albo `#c9b6f2`, biała; `0,72 w × 0,11 w` na
  `bottom − h − w (0,08 + 0,1 i)`) z kokardką `#ff6f91`; inaczej do 3 rzeczy z `items` na wierzchu (x co `0,26 w`,
  rozmiar `0,5 w`, kąt `(i − 1) × 0,35`); wiklina — trapez `#e2b679` (góra ±0,5 w, dół ±0,4 w), dwa sploty
  `#b8864e` (grubość 0,035 w), obręcz `#d49a5c` (`1,04 w × 0,1 w`), błysk; `tag` — karteczka (`0,3 w × 0,22 w`
  z boku, na sznureczku).
- **`drawTub(context, x, y, { washing, time })`** — balia z tarką (pralka na start): tarka `#d9a86c` z blachą
  `#d9dde6` i 6 rowkami `#9aa3b5` za balią; drewniana balia `#c98f55` (trapez (cx ± 0,46, y + 0,22) → (cx ± 0,38,
  y + 0,92)) z dwiema obręczami `#8f9bb0`; woda — elipsa (cx, y + 0,22, 0,46 × 0,12): pusta `#8a5a3b`, w praniu
  `#9fdcf5` z 4 kłębkami piany (kołysanie `sin(6 t) × 0,03`) i 3 bańkami (`rise = (0,6 t + i/3) mod 1`, wznoszą się
  o 0,6 i bledną).
- **`drawWasher(context, x, y, level = 1, { washing, time })`** — pralka (do PR5 tylko rysunek): skrzynka (0,84 × 1,1)
  w kolorze poziomu `["#ffffff", "#ffffff", "#e3f6ff", "#d8f3e6", "#fff6e3"]`, panel `#e6e1ec`, pokrętło `#ff9fb2`,
  od poziomu 4 tęczowe kwadraciki; bęben — obręcz `ring` r 0,3 i szybka r 0,22 (`glass`, w praniu `water` z 3 białymi
  kłębkami krążącymi `5 t`).
- **`drawIroningBoard(context, x, y, w = 2)`** — nóżki na krzyż `#9aa3b5`, różowy blat `#ffd1e3` w białe kropki,
  żelazko z duszą (stalowe `#9aa3b5`, rozżarzone okienko `#ff9d4d`, rączka `INK`) przy prawym końcu.
- **`drawLinePosts(context, x0, x1, y)`** — dwa słupki `#b07a47` (0,14 × 1,55) i sznurek `#fffaf2` (grubość 0,05)
  wygięty `quadraticCurveTo` o 0,16 w dół.
- **`progressRing(context, cx, cy, r, share)`** — kremowe kółko i zielony wycinek `#7cc576` (r × 0,78) od góry
  zgodnie z zegarem; **`readyBadge(context, cx, cy, time)`** — zielone kółko r 0,17 z białym ptaszkiem, podskakuje
  `|sin(4 t)| × 0,08`.
- `render/interior.js`: import `LAUNDRY_COLORS`, `bubble`, `drawIroningBoard`, `drawLinePosts`; `drawInterior` —
  `kind === "pralnia"` → **`drawLaundryRoom(context, scene, state)`** (nieruchome tło, raz do płótna z pamięci):
  - tylna ściana (0 … yard, 3 rzędy) `LAUNDRY_COLORS.wall` w kafelki 0,5 (spoiny `shade(wall, −0,08)`, grubość 0,025,
    co drugi rząd przesunięty o 0,25);
  - dwa okna-bębny w x 4,5 i 12,6 (y 1,25): obręcz `ring` r 0,62, w szybce r 0,48 widok pogody `outsideView` (jak okna
    domu), kontur, błysk;
  - szyld (6,2, 0,3, 4,6 × 0,62, `#fff6e3`) z napisem „Pralnia pod Bąbelkiem” (Fredoka 700, 0,3) i trzema bańkami;
  - rura `#b7cbd9` (5,4 … 11,6 na y 1,95) z kranikami `#9fb7c9` i różowymi pokrętłami nad x 6,5 / 8,5 / 10,5;
  - półka nad ladą (`board`) tylko przy `spots > 4`;
  - podłoga `tileFloor` w kratkę `#ffffff` / `#dff5ec`, cokół `shade(wall, −0,15)`;
  - podwórko (od `yard`): niebo `outsideView`, płotek ze sztachet `#f2e3c6` i żerdzią `#e2cfa7`, trawa `#a6dc86`
    z 18 kępkami (co trzecia — kwiatek różowy / żółty), framuga przejścia `#e2cfa7` w x = yard (od 2026-12-15 zamiast
    niej ściana z drzwiami tarasowymi — rozdz. 9zzh);
  - lada: front `#c98f55` (0,1 … 3,9, wysokość 0,5) z trzema szparami `#a8723f` i blatem `WOOD` (walls + 0,36);
  - deska do prasowania i słupki sznurka z obiektów sceny (`drawLinePosts(x − 0,25, x + w + 0,25, y + 0,12)`);
  - kwiatek w doniczce w rogu (yard − 0,7, h − 1,08): 4 liście `leaf` (kąty −1, −0,35, 0,35, 1, długość 0,5)
    i `paintPot(…, 1,3)`;
  - przednia ściana: kafelki `shade(wall, −0,05)` w pralni, żywopłot `#6fae5c` z kępkami `#7cc576` na podwórku,
    drzwi `exitDoor` (z własną wycieraczką).

### 9zzd.4. Kosze, balia i sznurek w klatce (`render/laundry.js` — nowy plik; `render/world.js`, `render/items.js`)

- **`basketTag(basket, day)`** — kolor karteczki: na czas `#c8f0c0`, ostatni dzień `#fff1a8`, po terminie `#ffc2d1`.
- **`laundryAnimated(state)`** — `true`, gdy w którymś urządzeniu jest kosz albo jakiś kosz jest „gotowe” (wtedy
  `ambient()` w `main.js` rysuje pralnię kilka razy na sekundę).
- **`drawLaundryActors(context, scene, state, time = 0)`**: kosze w kolejności zapisu na `counterSpot(index)` (do
  `scene.spots`; kosz w urządzeniu zostawia puste miejsce) — `drawBasket(…, 0,78, { items, tag: basketTag, ready:
suche/gotowe })`, przy „gotowe” `readyBadge` nad koszem; balia (`levels.pralka = 0`) albo pralka (`drawWasher`) na
  `WASHER_X[i]` dla każdego miejsca `machines.pralka`: w praniu — kółko postępu (x + 0,5, `walls − 1,45`, r 0,2,
  `1 − left / seconds`), mokre — mokra pierwsza rzecz z kosza na brzegu (x + 0,3, walls + 0,05, 0,42, kąt −0,4)
  i `readyBadge`; sznurek — dla miejsca i: dwie pierwsze rzeczy kosza na (`LINE_X + i + 0,5 ± 0,21`, `rope + 0,24`)
  (`rope = 4,12 + 0,06 sin((i + 0,5)/3 π)`), kołysanie `sin(2,2 t + i + at) × 0,08` (przy `time = 0` — bez ruchu),
  klamerki `#d9a86c`, mokre do wyschnięcia; w deszcz (`left === null`) kropelka `#7fd0f0` nad sznurkiem, inaczej
  kółko postępu (r 0,18, `1 − left / lineSeconds(pogoda)`); suszarka (PR5) — kółka postępu nad nią.
- `render/world.js`: `indoor` obejmuje `pralnia` (bez pogody i szkodników); klucz tła ulicy dostaje `laundryOpen(state)
? 1 : 0` (fasada zabita / odnowiona); w pralni zamiast szkodników i mieszkańców — `drawLaundryActors(…,
reducedMotion() ? 0 : time)`.
- `render/items.js`: **`clothesCanvas(id, px)`** — znaczek rzeczy do arkusza (pamięć `ubranie:{id}`,
  `drawClothing(…, 0,5, 0,5, 0,86)`).

### 9zzd.5. Arkusz „Pralnia pod Bąbelkiem” (`ui/laundry.js` — nowy plik)

- Funkcje czyste: **`dueText(basket, day)`** — „po terminie” / „na dziś” / „na jutro” / „za N dni”;
  **`clientGenitive(id)`** — `FRIEND_GENITIVE[id]` albo „klienta”; **`clothesName(who, id)`** — nazwa z szafy klienta
  (`CLIENTS[who].names`, np. czapka marynarska Henia) albo z `CLOTHES`; **`wishTexts(basket)`** — „prasowanie”,
  „zapach: {kwiat}”, „cerowanie”; **`stepLabel(state, step)`** — sort „Sortuj”, wash „Do balii” (z pralką „Do
  pralki”), hang „Na sznurek” (z suszarką „Do suszarki”), iron „Prasuj”, mend „Ceruj”, deliver „Wydaj”, inaczej
  „Czekaj”; **`stageText(state, basket)`** — „Na ladzie — do posortowania.”, „Posortowany — czeka na pranie.”, „W balii
  (W pralce) — jeszcze N s.”, „Uprane, mokre — powieś na sznurku.”, „W suszarce — jeszcze N s.”, „Na sznurku — pada,
  wyschnie w nocy.” (od 2026-12-15 inaczej — rozdz. 9zzh), „Schnie na sznurku — jeszcze N s.”, „Suche — zostało
  życzenie klienta.”, „Gotowe do wydania!”
  (sekundy zaokrąglone w górę, co najmniej 1).
- **`createLaundrySheets(ctx)`** (`ctx`: `sheets`, `state()`, `items`, `atlas`, `toast`, `play`, `refresh`,
  `onDone(step, basket, result)`) → `{ open(keep), act(id, step), update(changed) }`:
  - **`open(keep = false)`** — arkusz „Pralnia pod Bąbelkiem” (`className: "is-kitchen is-laundry"`, przycisk
    „Zamknij”): notka „„Dalej” przy koszu: sortowanie, pranie, sznurek, prasowanie (gdy klient prosi) i wydanie.
    Kwiat na zapach Sówka bierze z plecaka albo skrzyni. Co się pierze albo schnie, rano będzie suche.”, lista
    `ul.farma-items.farma-recipes.farma-baskets` — pusta: „Lada jest pusta — mieszkańcy przyniosą kosze z praniem jutro
    rano.”; `keep` — to samo przewinięcie co przed chwilą.
  - Karta kosza `li.farma-recipe.farma-basket` (`data-basket`, `data-stage`, `data-step`, `data-spot`): portret
    klienta (`portraitCanvas`, 52 px), nazwa „Kosz {dopełniacz}” — **gwiazdki `★` dopiero po sortowaniu**, linijka
    `.farma-basket-due` „N rzeczy · {termin}” (`is-late` po terminie), znaczki rzeczy `.farma-ingredient.farma-clothes`
    (`data-clothes`, `data-wash`, ikonka 22 px, „{nazwa} · {kolor prania}”, powtórki „× N”), życzenia „Życzenia: …”
    (spełnione z „ ✓”), `.farma-basket-stage` (`stageText`) i jeden przycisk **„Dalej: {stepLabel}”** (`data-next` =
    id kosza; „Czekaj” — wyłączony).
  - **`act(id, step)`** — krok `nextStep`: sort → `sortBasket(…, 0)` i „Posortowane: białe, kolorowe i delikatne
    osobno. Kosz {kogo} czeka na pranie.”; wash → `washBasket` i „{Balia z tarką}: pranie {kogo} — N s.” (+ „Do wody
    poszedł kwiat: … — będzie pachnieć!” albo „Nie masz kwiatu „…” na zapach — pranie bez zapachu.”), zajęte — „Balia
    (Pralka) jest zajęta — poczekaj, aż skończy.”; hang → sznurek (suszarka, gdy jest i ma wolne miejsce): „Pranie
    {kogo} schnie na sznurku — N s.”, w deszcz „… wisi na sznurku — ale pada, więc wyschnie dopiero w nocy.”, pełny —
    „Na sznurku nie ma już miejsca — poczekaj, aż coś wyschnie.”; iron → „Wyprasowane — pranie {kogo} gładkie jak
    kartka.”; mend → „Zacerowane — {nici / wełna} się przydał.” (brak — gdzie kupić); deliver → `deliverBasket` i „{Imię
    Nazwisko}: „Dziękuję, Sówko!” — +N Dziupaków · ★★★ · napiwek! · po terminie · +1 serduszko Rangi” (części tylko
    gdy są), awans — „Ranga Miasteczka N!”. Po udanym kroku `onDone`, zawsze `refresh()`.
  - **`update(changed)`** — otwarty arkusz: `changed` (kosz zmienił etap) — `open(true)`; inaczej tylko odświeża teksty
    `.farma-basket-stage` (liczniki sekund), przyciski zostają pod palcem.

### 9zzd.6. Gra (`main.js`, `ui/texts.js`, `ui/svg-icons.js`, `config.js`, `style.css`)

- `main.js`: importy `clientGenitive`, `createLaundrySheets`, `laundryAnimated`, `basketById`, `laundryOpen`,
  `laundryTick`, `laundrySoonText`, `laundryBuilding`. `indoors()` obejmuje pralnię. `enterScene("pralnia")` przy
  zamkniętej pralni — tylko `toast(laundrySoonText(state))`. **`openLaundry()`** (drzwi na ulicy) — zamknięta: ten sam
  komunikat; otwarta: dzwonek (0,3, wysokość 1,2) i `enterScene("pralnia")` (Sówka na `entry` (2, 7), muzyka).
  **`leaveScene()`** — scena z `exitTo: "miasto"`: ulica `TOWN`, Sówka w (drzwi x, drzwi y + 1) = (35, 5), `resize`,
  `fade`, `refresh`, `syncMusic`. Mapa (`go("pralnia")`): otwarta — prosto do środka, zamknięta — przed drzwi na ulicy
  (PR2). `useObject`: counter / washer / line / ironing / dryer / sewing → `klik` (0,4, 1,1) i `laundrySheets.open()`.
- `laundrySheets = createLaundrySheets({ … onDone })`: po kroku `actionsToday += 1`; wydanie — `zakup` (0,45),
  płatki `renderer.burst("petals", …)` nad Sówką i `joy()`; pranie — `humbak-plusk`, inne — `klik` (0,4, 1,1).
- **`laundryStep(dt)`** w pętli klatek (w `if (!testHold)`, przed ruchem Sówki; w pauzie i przy zamkniętej grze stoi):
  przy otwartej pralni `laundryTick(state, dt)` — wydarzenia „washed” / „dried” → dymek „Pranie {kogo} uprane —
  powieś je na sznurku.” / „Pranie {kogo} wyschło — kosz czeka na ladzie.”, dzwonek (0,25, 1,4), `update(true)`,
  `markDirty()`, `save()`; bez wydarzeń co 1 s `laundrySheets.update()`. Pranie i suszenie trwają także poza pralnią.
- `ambient()`: w pralni — `laundryAnimated(state)`.
- Haki testów (`window.SowiaFarma`): **`laundry()`** (kopia `state.pralnia`), **`openLaundry()`** (arkusz),
  **`laundryStep(seconds)`** (upływ sekund i `refresh`).
- `ui/texts.js`: **`laundrySoonText(state)`** — zamówione odnowienie: „Puchacz Bartek odnawia Pralnię pod Bąbelkiem —
  będzie gotowa jutro rano.”; po liście: „Pralnię pod Bąbelkiem odnowi Puchacz Bartek — zamów odnowienie w Stolarni
  (4000 Dziupaków i 20 kwiatów).”; inaczej `LAUNDRY_SOON`. `morningLines`: po `upgrade` pralni dodatkowa linijka
  (ikonka `laundry`) „Pralnia pod Bąbelkiem otwarta! Wejdziesz drzwiami z ulicy Sowiogrodu albo z mapy.”; `laundry` —
  „Pralnia pod Bąbelkiem: N nowy kosz / nowe kosze / nowych koszy z praniem (nazwiska).”; `laundryNight` — „W nocy
  wyschło pranie z N kosza / koszy — czeka na ladzie w pralni.”. `hintFor(…, { place: "pralnia" })`: gotowy kosz —
  „Kosz gotowy! Stuknij ladę i „Dalej: Wydaj” — klient zapłaci od razu.”; mokry — „Pranie uprane — stuknij ladę
  i powieś je na sznurku na podwórku.”; pusto — „Lada pusta — mieszkańcy przyniosą kosze z praniem jutro rano. Drzwi
  na dole — ulica.”; inaczej — „Stuknij ladę, balię albo sznurek — przy każdym koszu jest przycisk „Dalej”. Drzwi
  na dole — ulica.”
- `ui/svg-icons.js`: `MORNING_ICONS.laundry = (options) => laundryIcon(options)` (leniwie — `laundryIcon` jest
  zdefiniowana niżej w pliku).
- `config.js`: `SCENE_MUSIC.pralnia = "farma-pralnia"`.
- `style.css`: `.farma-clothes` — tło `#e3f4fb`; `.farma-basket-due.is-late` — `#c2334a`, pogrubione, `opacity: 1`.

### 9zzd.7. Muzyka `farma-pralnia` (`scripts/make-audio.mjs`)

- **`laundryTheme`** — `stageTheme` 104 BPM, C-dur, 8 taktów C–a–F–G ×2 (akordy `[C3, C4, E4, G4]`, `[A2, A3, C4,
E4]`, `[F2, F3, A3, C4]`, `[G2, G3, B3, D4]`), skoczna melodia w oktawie 5–6 (8 taktów ósemek i ćwierćnut, koniec
  na C6), `lead: "triangle"`, `leadGain 0,16`, `lowpass 2600`, `pluck`, bas ósemkami, perkusja `k.h.s.h.k.hks.h.`
  (stopa 0,16, werbel 0,05, hi-hat 0,03); `after` — **bąbelki**: w każdym takcie na 1,5 / (2,5 z prawd. ½) / 3,5
  miary krótki sinus 0,07 s, częstotliwość rośnie od `520 + 420 × los` do 2,1 × (obwiednia a 0,003, d 0,06, r 0,05),
  głośność 0,06, panorama ±0,6 (los z ziarnem nazwy motywu). Wpis listy: `["farma-pralnia", laundryTheme, { label:
"Sowia Farma — Pralnia pod Bąbelkiem", bpm: 104, volume: 0.4 }, 48]` → `assets/audio/music/farma-pralnia.mp3`
  (≈ 18,5 s, 48 kb/s) i wpis w `audio.json`; `assets/audio/LICENSES.md` — nowy wiersz. Budżet Farmy (efekty + 4 motywy)
  dalej < 800 KB.

### 9zzd.8. Testy

- `tests/unit/farma-pralnia.test.mjs` — siedem testów PR3: list (za wcześnie / za niska Ranga — nie ma, dzień 40
  z Rangą 2 — jest, raz, stary zapis po dniu 70 — jest; tekst bez emoji), ulepszenie (Stolarnia, flaga, 4000 + 20
  kwiatów, dopiero po liście); odnowienie (19 kwiatów — „brak-plonow”, zapłata, „wkrótce” z Bartkiem, drugi raz nie,
  w nocy otwarta, kosze tego samego ranka, linijki Poranka); poranne teksty (odmiana „kosz / kosze / koszy”, noc);
  scena (rozmiary, obiekty, drogi od wejścia do każdego obiektu, suszarka i maszyna dopiero po ulepszeniu, pamięć
  scen, klucz poziomów, 8 miejsc z dużą ladą, najwyżej 3 pralki, `counterSpot`); rysunki (wnętrze w 9 pogodach
  i z pełnym wyposażeniem, kosze we wszystkich krokach, deszcz, „gotowe”, `laundryAnimated`, karteczki, 14 rzeczy
  suchych i mokrych, kosz, balia, pralki — bez złych liczb); arkusz (termin, dopełniacz, nazwy z szaf klientów,
  życzenia, napisy „Dalej” z balią i z pralką / suszarką, opis kosza przez wszystkie kroki i w deszcz); podpowiedzi,
  `SCENE_MUSIC.pralnia`, `LAUNDRY_SOON`.
- `tests/unit/audio.test.mjs`: muzyka zawiera `farma-pralnia`; test F8 — cztery motywy w `SCENE_MUSIC`.
- `tests/e2e/telefon/farma-pralnia.spec.js`, drugi test (telefony): Ranga 2, dzień 39 — bez oferty w Stolarni; sen —
  list; stuknięcie fasady — „zamów odnowienie w Stolarni”; zamówienie (46000 Dziupaków, 5 róż); sen — Poranek
  z otwarciem i „2 nowe kosze”; mapa → pralnia (scena 20 × 9, Sówka (2, 7), muzyka `farma-pralnia`); lada → arkusz;
  „Sortuj” → „Do balii” → „Czekaj”; drugi kosz — „Balia jest zajęta”; 25 s → „Na sznurek” → 12 s → „Wydaj” — więcej
  Dziupaków, `stats.washed` 1, płatki; drugi kosz w deszcz zostaje na sznurku; drzwi → ulica (35, 5); sen — „W nocy
  wyschło pranie z 1 kosza”.

## 9zze. Pralnia — minigry sortowania i prasowania, ikonki życzeń i porwana skarpetka (etap PR4 etapu 4, Analiza 10 rozdz. 5.2–5.4 i 7.3, 2026-12-15)

„Sortuj” i „Prasuj” w arkuszu pralni otwierają minigry (bez limitu czasu, bez porażki), życzenia przy koszu mają
rysowane ikonki SVG, a w wietrzny dzień wiatr może porwać skarpetkę z prania na sznurku — kosz czeka z wydaniem,
aż Sówka ją złapie na podwórku. Cerowanie zostaje jednym stuknięciem (maszyna do szycia — PR5).

### 9zze.1. Logika (`data/laundry.js`, `sim/laundry.js`)

- **`SOCK = { chance: 0.5, after: 0.5, spots: [[18, 6], [19, 7], [16, 7], [19, 4], [15, 6], [18, 3]] }`** (zamrożone;
  od 2026-12-15 `[[21, 6], [19, 7], [16, 7], [21, 4], [18, 5], [18, 3]]` — rozdz. 9zzh)
  — szansa, że wiatr porwie skarpetkę, część czasu schnięcia, po której próbuje, i wolne kafelki trawy podwórka pralni,
  na które spada.
- Zapis: nowe pole **`pralnia.sock`** — `null` albo `{ basket, x, y }`; `emptyLaundry()` daje `sock: null`; slot sznurka
  może mieć `gust: true` (wiatr już próbował). `normalizeLaundry` zostawia skarpetkę tylko z koszem, który jest,
  i z całkowitymi `x`, `y` (inaczej `null`; stary zapis bez pola — `null`); `syncLaundry` zeruje skarpetkę kosza,
  którego już nie ma. Komentarz nagłówka pliku opisuje oba pola.
- **`ironSwipes(state)`** — `ironOf(state).swipes`: 2 (żelazko z duszą), 1 (parowe), 0 (magiel — bez minigry).
- **`sockOf(state)`**, **`sockAt(state, x, y)`** — porwana skarpetka i czy leży na kafelku.
- **`blowSock(state, id)`** — kosz musi mieć `skarpetki`, naraz najwyżej jedna skarpetka; kafelek `pick(SOCK.spots)`
  z ziarnem `farma:{ziarno}:{dzień}:skarpetka:{id}`; bez `laundryOf` (wołane w trakcie `laundryTick` — nie przebudowuje
  miejsc maszyn w pół pętli). → skarpetka albo null.
- **`catchSock(state)`** → `{ ok: true, id }` (skarpetka wraca do kosza) albo `{ ok: false, reason: "brak-skarpetki" }`.
- `laundryTick`: na sznurku przy pogodzie `wiatr`, gdy kosz ma skarpetki, miejsce nie ma `gust`, a zostało
  `≤ lineSeconds × SOCK.after` sekund — `gust = true` i rzut `createRng("farma:{ziarno}:{dzień}:wiatr:{id}")
.chance(0,5)`; trafiony i `blowSock` się uda — wydarzenie **`{ type: "sock", id }`** (przed sprawdzeniem końca
  schnięcia, więc i przy dużym kroku czasu).
- `nextStep`: po życzeniach — **`"sock"`**, gdy skarpetka tego kosza leży na podwórku (inaczej `"deliver"`);
  `deliverBasket` → `{ ok: false, reason: "skarpetka" }`; `laundryNight` — skarpetka wraca sama (`sock = null`).

### 9zze.2. Minigry (`ui/laundry-games.js` — nowy plik)

- Tu (a nie w `ui/laundry.js`) są **`clientGenitive`** i **`clothesName`** — `ui/laundry.js` je importuje
  i eksportuje dalej (bez cyklu modułów).
- **`sortBin(id)`** — koszyk rzeczy (`CLOTHES[id].wash`, nieznana — `kolorowe`). **`sortOops(name, id, bin)`** — dymek
  po złym koszyku: delikatna rzecz — „Ups! {nazwa} to delikatne pranie — w zwykłym wszystko by się skurczyło!”, zwykła
  do delikatnych — „{nazwa}? To nie jest delikatne pranie — śmiało do zwykłego!”, do białych — „Ups! {nazwa} w białym
  praniu? Wszystkie koszule wyszłyby różowe!”, do kolorowych — „Ups! {nazwa} w kolorowym praniu? Wyszłoby szare jak
  chmurka!”. **`sortSummary(errors, who, rainbow)`** — „Posortowane bez błędu — gwiazdka za sortowanie! Kosz {kogo}
  czeka na pranie.”, „Posortowane — N błąd / błędy / błędów, tym razem bez gwiazdki za sortowanie. …”, z Tęczową pralką
  — „…, ale Tęczowa pralka nie farbuje: gwiazdka zostaje!”.
- Prasowanie: płótno **`IRON_W = 3`** × **`IRON_H = 2,1`** jednostek (jak kafelki świata — te same grubości konturów),
  **`IRON_RADIUS = 0,2`** (trafienie żelazkiem), odstęp zagnieceń co najmniej 0,34. **`ironedItem(basket)`** — rzecz
  z kosza najwyżej w kolejności koszula, obrus, obrusKwiaty, poszewka, sukienka, ręcznik, fartuch, podkoszulek, chusta,
  kombinezon, sweterek, szalik, czapka, skarpetki (nieznana — na końcu). **`creasesFor(basket, swipes)`** — 4–6
  zagnieceń z ziarnem `pranie:{id}:{dzień}:zagniecenia` (te same przy każdym otwarciu): `x = 1,5 ± 0,55`,
  `y = 1,05 ± 0,5`, `angle ±0,6`, `left = max(1, swipes)`, `inside: false` (do 200 prób, żeby zachować odstęp).
  **`ironStroke(creases, from, to, radius)`** — punkty odcinka co pół promienia; wejście żelazka nad zagniecenie
  (`inside` z fałszu na prawdę, `left > 0`) to jedno przejście (`left − 1`); → ile zagnieceń właśnie zniknęło.
  **`ironRelease(creases)`** — palec w górę (`inside = false` — następne dotknięcie to nowe przejście).
  **`ironDone(creases)`** — wszystkie `left ≤ 0`.
- **`createLaundryGames(ctx)`** (`ctx`: `sheets`, `state()`, `items`, `toast`, `play`, `reducedMotion()`,
  `done(step, basket, result)`, `back()`) → `{ sort(id), iron(id) }`:
  - **`sort(id)`** (kosz na ladzie, nieposortowany) — arkusz „Sortowanie — kosz {kogo}” (`is-kitchen is-laundry
is-laundry-game`, przycisk „Wróć” → `back()`): notka „Stuknij koszyk, do którego pasuje rzecz: białe, kolorowe albo
    delikatne.”, `.farma-sort-progress` „Rzecz N z M” (z błędami: „· N błąd / błędy / błędów”), `.farma-sort-item`
    (`data-clothes`, `data-wash`; ikonka rzeczy 72 px z `items.clothesCanvas`, nazwa `clothesName`), `.farma-sort-oops`
    (dymek), trzy przyciski **`.farma-sort-bin`** (`data-bin`, ikonka `sortBinIcon` 44 px, nazwa koloru, licznik
    wrzuconych rzeczy). Dobry koszyk — `klik` (1,3), następna rzecz; zły — `klik` (0,7), błąd, dymek, rzecz zostaje
    i podskakuje (klasa `is-wrong`). Po ostatniej rzeczy `sortBasket(state, id, błędy)`, dymek `sortSummary`,
    `done("sort", …)`. Kontener `.farma-sort` ma `data-game-basket` (nie `data-basket` — to atrybut kart koszy).
  - **`iron(id)`** (suchy kosz z niespełnionym prasowaniem) — arkusz „Prasowanie — kosz {kogo}”: notka („Przeciągnij
    żelazko po zagnieceniach — każde zniknie po dwóch przejściach (po pierwszym już blednie).” albo dla parowego „…
    każde zniknie po jednym przejściu.”), płótno `.farma-iron-canvas` (`role="img"`, `aria-label` „Prasowanie:
    {rzecz}”, `data-creases` — JSON `[[x, y]…]` jako ułamki szerokości płótna, dla testów) i `.farma-iron-left`
    („Zostało zagnieceń: N z M”, na koniec „Gładkie jak kartka — pranie {kogo} wyprasowane!”). Rysunek (po każdym
    ruchu; płótno w pikselach ekranu × `iconRatio()`, przekształcenie `szerokość / IRON_W`): różowy pokrowiec
    `#ffd1e3` w białe kropki (r 0,025 co 0,3, co drugi rząd przesunięty), rzecz `drawClothing(…, 1,5, 1,05, 1,6)`,
    zagniecenia `drawCrease(x, y, 0,36, angle, left / swipes)`, żelazko `drawIron` 0,55 przy palcu (+0,1, +0,12) albo
    w prawym dolnym rogu, para tylko przy parowym, z palcem na płótnie i bez „Mniej ruchu”. Wskaźnik:
    `pointerdown` (z `setPointerCapture`) — przejście w miejscu dotknięcia, `pointermove` z wciśniętym palcem — odcinek
    od poprzedniego punktu, `pointerup` / `pointercancel` — `ironRelease`. Wszystko wyprasowane — `ironBasket`,
    `lisc` (0,4, 1,2), „Wyprasowane — pranie {kogo} gładkie jak kartka.”, `done("iron", …)`.

### 9zze.3. Arkusz pralni (`ui/laundry.js`)

- `createLaundryGames` z kontekstem arkusza: `done` — `onDone` przy udanym kroku, `refresh()`, lista koszy
  `open(true)`; `back` — `open(true)`. Przed minigrą zapamiętuje przewinięcie listy (`lastTop`) — `open(true)` wraca
  w to samo miejsce, także gdy lista nie była otwarta.
- `act`: `sort` → minigra (`{ game: true }`); `iron` → minigra przy `ironSwipes > 0`, z maglem — `ironBasket`
  i „Magiel: wyprasowane w mig — pranie {kogo} gładkie jak kartka.” Przycisk „Dalej” odświeża listę tylko wtedy, gdy
  krok nie otworzył minigry.
- `stepLabel("sock")` — „Złap skarpetkę” (przycisk wyłączony, jak „Czekaj”). `stageText` z porwaną skarpetką: przy
  schnięciu i „Suche — zostało życzenie klienta.” dopisek „ Wiatr porwał skarpetkę — złap ją na podwórku!”, zamiast
  „Gotowe do wydania!” — „Suche — brakuje tylko skarpetki: wiatr porwał ją na podwórko, stuknij ją!”.
- Życzenia: „Życzenia: ” i znaczki **`.farma-wish`** (`data-wish`, `is-done`) — ikonka `wishIcon` i tekst (spełnione
  z „ ✓”).

### 9zze.4. Rysunki (`render/art/laundry.js`, `render/laundry.js`, `ui/svg-icons.js`)

- `drawClothing(…, { single })` — przy `single` skarpetki rysują jedną skarpetkę (dx 0) zamiast pary.
- **`drawIron(context, cx, cy, size = 0,5, { steamy, steam })`** — cień, korpus `#9aa3b5` (czworokąt (cx − 0,58 s,
  cy), (cx + 0,5 s, cy), (cx + 0,56 s, cy − 0,42 s), (cx − 0,18 s, cy − 0,5 s)), stopa `#d9dde6` (1,14 s × 0,11 s),
  okienko (0,36 s × 0,18 s) — z duszą `#ff9d4d`, parowe `LAUNDRY_COLORS.water`; rączka (łamana 4 punktów) konturem
  0,11 s i różowa `#ff9fb2` 0,06 s; błysk; `steam` — trzy białe obłoczki przy czubku (r 0,13 / 0,1 / 0,07 s).
- **`drawCrease(context, x, y, length = 0,36, angle = 0, strength = 1)`** — `strength ≤ 0` nic; obrót o `angle`,
  przezroczystość `0,3 + 0,6 × strength`, falista linia z trzech łuków (±0,06) — jasny brzeg `rgba(255,255,255,.9)`
  0,6 konturu przesunięty o 0,035 i kreska `INK` 0,8 konturu.
- `render/laundry.js`: `laundryAnimated` — także przy porwanej skarpetce; skarpetka na trawie: cień, jedna skarpetka
  `drawClothing(…, x + 0,5, y + 0,55, 0,55, { angle: 0,6 + sin(3 t) × 0,18, single: true })` i dwie migające gwiazdki
  `#fff1a8` (4 ramiona, skala `0,7 + |sin(4 t)| × 0,4`; przy `time = 0` — bez ruchu).
- `ui/svg-icons.js`: **`sortBinIcon(bin, options)`** — wiklinowy koszyk 40 × 40 (`M7 16 H33 L30 34 H10 Z`, obręcz
  `rect` 5;13 30 × 5): biały (`#ffffff`, obręcz `#f2eff7`, wystający kremowy ręcznik z błękitnym paskiem), kolorowy
  (`#fff6e3` w trzy pasy: różowy `#ff9fb2`, żółty `#ffe27a`, błękitny `#8fd3ff`; obręcz `#ffd166`; różowa skarpetka),
  delikatny (`#e9ddff`, obręcz `#c9b6f2`, różowa chusteczka i kokardka `#ff9fb2` z węzełkiem `#ff6f91`); dwa sploty,
  kontur, dwa błyski. **`wishIcon(wish, options)`** — `iron`: żelazko `#d9dde6` z rozżarzonym okienkiem `#ff9d4d`
  i różową rączką; `scent`: fioletowy kwiatek (5 płatków `#c9a7f0`, środek `#ffe27a`) na łodyżce z listkiem i różowe
  falki zapachu; `mend`: igła `#d9dde6` z uszkiem i różową nitką `#ff6f91`.

### 9zze.5. Gra (`main.js`, `ui/texts.js`, `style.css`)

- `main.js`: import `blowSock`, `catchSock`, `sockAt`; `createLaundrySheets` dostaje `reducedMotion`. `actAt` w pralni:
  `sockAt` → `catchSock`, `zbior` (0,4, 1,3), „Złapana! Skarpetka wraca do kosza {kogo}.”, `joy()`, `update(true)`,
  `markDirty()`, `save()`, `refresh()` (stuknięcie trawy ze skarpetką — Sówka podlatuje i łapie). `laundryStep`:
  wydarzenie `sock` — „Wiatr porwał skarpetkę z prania {kogo}! Leży na podwórku pralni — stuknij ją.” Hak testów
  **`windSock(id)`** — `blowSock` (jak w wietrzny dzień) i odświeżenie; → kopia skarpetki albo null.
- `ui/texts.js` → `hintFor(…, { place: "pralnia" })`: skarpetka na podwórku — najpierw „Wiatr porwał skarpetkę! Stuknij
  ją na podwórku — wróci do kosza.”
- `style.css`: `.farma-wish` (inline-flex, odstęp 2 px, margines 6 px; `is-done` — `#3f8f45`), `.farma-sort` (siatka,
  odstęp 8 px), `.farma-sort-progress`, `.farma-sort-item` (kolumna, tło `#e3f4fb`, zaokrąglenie 16 px; `is-wrong` —
  animacja `farma-sort-shake` 0,4 s: ±7 px w bok; bez niej przy `prefers-reduced-motion` i `.sowie-reduced-effects`),
  `.farma-sort-name` (17 px, pogrubiona), `.farma-sort-oops` (min. 2,6 em, `#c2334a`), `.farma-sort-bins` (3 równe
  kolumny, odstęp 8 px), `.farma-sort-bin` (kolumna, min. 92 px wysokości; ikonka 44 px), `.farma-iron-canvas`
  (blok, szerokość 100% do 420 px, `aspect-ratio: 10 / 7`, zaokrąglenie 16 px, tło `#ffd1e3`, `touch-action: none`),
  `.farma-iron-left` (pogrubiony, pośrodku). Telefon poziomo (`@media (orientation: landscape) and (max-height:
600px)`): `.farma-iron` to siatka `auto minmax(0, 1fr)` (odstęp 14 px, `align-items: center`) — płótno po lewej
  (`grid-row: 1 / span 2`, szerokość `min(420px, max(180px, calc((100dvh - 230px) * 10 / 7)))` — z `100vh` dla
  starszych przeglądarek, `max-width: none`, bez marginesu), opis (`grid-column: 2`, `align-self: end`) i licznik
  (`align-self: start`, do lewej) po prawej; całe płótno mieści się w arkuszu, przycisk „Wróć” nie zasłania zagnieceń.

### 9zze.6. Testy

- `tests/unit/farma-pralnia.test.mjs` — siedem testów PR4: porwana skarpetka (wydarzenie, kafelek z `SOCK.spots`,
  raz na miejsce, najwyżej jedna, „Złap skarpetkę”, opis i podpowiedź, wydanie wstrzymane, zapis, złapanie, noc,
  każdy kafelek lądowania — wolna trawa z drogą od wejścia); bez wiatru i bez skarpetek — nic, normalizacja pola
  `sock`; żelazko (2 / 1 / 0 przejść), gwiazdki po sortowaniu z błędem; sortowanie (koszyk każdej rzeczy, dymki bez
  emoji, odmiana „błąd / błędy / błędów”, Tęczowa pralka); prasowanie (4–6 zagnieceń z ziarnem, w granicach i z odstępem,
  dotknięcia i przeciągnięcia, trzymanie palca nie liczy się drugi raz, `ironedItem`); rysunki (żelazko, zagniecenia,
  jedna skarpetka, skarpetka na podwórku); ikonki SVG (koszyki i życzenia: kontur, błysk, bez emoji, każda inna).
- `tests/e2e/telefon/farma-pralnia.spec.js`: pomocnicze `playSort(sheet, mistakes)` i `playIron(page, sheet)` (test PR3
  przechodzi teraz przez minigry); trzeci test (telefony): ikonka życzenia, sortowanie bez błędu (koszyki ≥ 56 px,
  ★★), drugi kosz z dwoma błędami (`sorted` 2), pranie i sznurek, `windSock`, prasowanie (przeciągnięcie i stuknięcia),
  „Złap skarpetkę” wyłączone, podpowiedź, złapanie na podwórku, wydanie z ★★★. Kosze z ziarnem testu
  (`f-pral-e2e`): dzień 44 → rano 45 — kosz Henia z prasowaniem i skarpetkami oraz drugi kosz. `playIron` bierze
  pozycję płótna z `steadyBox(page, locator)` (co 50 ms, aż pozycja stoi — arkusz wjeżdża z dołu jeszcze ok. 0,2 s);
  dymek „Złapana!” — w linijce `[data-live]` (dymki pokazują się po kolei, jeden naraz).

## 9zzf. Pralnia — ulepszenia: pralki, suszarki, żelazka, maszyna do szycia, lada i szyld (etap PR5 etapu 4, Analiza 10 rozdz. 5.6, 2026-12-15)

Urządzenia pralni, które od PR1 działały w logice (`state.levels`: `pralka`, `pralki`, `suszarka`, `zelazko`,
`maszyna`, `lada`, `szyld`), da się teraz kupić: w Warsztacie Pójdźki i w Stolarni Puchacza (gotowe następnego ranka,
jak inne ulepszenia), żelazka w Kuźni Bogny (od razu, jak wszystko u Bogny), szpulkę nici w Przytulnym Gniazdku.
Każde urządzenie ma rysunek w pralni (albo na ulicy) i ikonę w sklepie.

### 9zzf.1. Ulepszenia (`data/upgrades.js`, `sim/economy.js`)

- `data/upgrades.js` importuje `DRYERS` i `WASHERS` z `data/laundry.js`. Nowe wpisy (wszystkie z
  `requires: { pralnia: 1 }` — dopiero po odnowieniu pralni):

  | Id         | Sklep     | Rodzaj                             | Nazwy (`upgradeName`)                                                                   | Koszty poziomów                                               |
  | ---------- | --------- | ---------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
  | `pralka`   | warsztat  | level                              | nazwy `WASHERS`: Balia z tarką, Pralka, Szybka pralka, Bąbelkowa pralka, Tęczowa pralka | 3000; 8000; 18000 + `ruda:srebro` 10; 35000 + `ruda:zloto` 10 |
  | `pralki`   | warsztat  | level (także `requires.pralka: 1`) | Jedna pralka, Druga pralka, Trzecia pralka                                              | 5000; 12000                                                   |
  | `suszarka` | warsztat  | level                              | Bez suszarki, Suszarka bębnowa, Szafa suszarnicza (z `DRYERS`)                          | 4000; 14000                                                   |
  | `maszyna`  | warsztat  | flag, `rank: 3`                    | Maszyna do szycia                                                                       | 6000                                                          |
  | `lada`     | stolarnia | level                              | Lada (4 kosze), Większa lada (6 koszy), Lada z półkami (8 koszy)                        | 3000; 9000                                                    |
  | `szyld`    | stolarnia | flag                               | Szyld z bąbelkiem (+1 kosz dziennie)                                                    | 7000 + 15 dowolnych kwiatów (`anyCategory.kwiat`)             |

  Rudy w `items` płaci się z plecaka, jak plony (`canPay` / `pay`); komentarz nagłówka pliku mówi o tym wyjątku.

- `upgradeAvailable`: nowe pole **`rank`** ulepszenia — dostępne od `max(SHOPS[sklep].rank, upgrade.rank)` (maszyna do
  szycia od Rangi 3). Zniżki przyjaciół działają jak dotąd (Pola — Warsztat, Bartek — Stolarnia).
- `state.js` normalizuje nowe ulepszenia jak wszystkie (`UPGRADE_IDS`, w granicach `maxLevel`) — w zapisie od razu
  z zerem; `zelazko` (Kuźnia, poza `UPGRADES`) zostaje w zapisie dopiero po zakupie i jest przycinane do
  `LAUNDRY_LEVELS.zelazko` (2).
- Kolejność nocy: `applyPending` przed porankiem pralni — nowa pralka, suszarka albo lada działają od rana (kosze rano
  liczą już większą ladę i szyld, `syncLaundry` dopasowuje miejsca maszyn).

### 9zzf.2. Żelazka w Kuźni (`sim/forge.js`, `ui/forge-sheets.js`)

- **`IRON_COSTS = [null, { money: 3500, ore: { "ruda:miedz": 10 } }, { money: 16000, ore: { "ruda:srebro": 10 } }]`**
  (zamrożone; indeks — poziom `zelazko`, na który się kupuje; nazwy z `IRONS`).
- **`ironsOffered(state)`** — `levels.pralnia > 0`. **`nextIron(state)`** → `{ level, name, cost }` (koszt po zniżce
  Bogny) albo null (jest magiel). **`forgeIron(state)`** — Kuźnia otwarta, pralnia odnowiona, jest następny poziom,
  starczy Dziupaków i rudy (plecak, potem skrzynia — jak cała Kuźnia) → `state.levels.zelazko = level`,
  `{ ok: true, level, name }`; błędy: `kuznia-zamknieta`, `zablokowane`, `juz-jest`, `za-malo-dziupakow`, `brak-rudy`.
- `forgeOffers(state).iron` — `{ level, name, next: { level, name, cost, check } | null }` albo null (pralnia
  nieodnowiona).
- Arkusz Kuźni: po „Do kuchni” grupa **„Do pralni”** (`data-forge-group="pralnia"`) z jednym wierszem: ikona
  `sprzet:zelazko` / `sprzet:zelazko-parowe` / `sprzet:magiel` (`IRON_PICS`), nazwa następnego żelaza, opis
  (`IRON_TEXTS`: „2 przejścia żelazkiem po każdym zagnieceniu”, „1 przejście po każdym zagnieceniu zamiast 2 · w pralni
  od razu”, „prasuje sam, bez przeciągania żelazka · w pralni od razu”), „Teraz: {obecne}. ”, koszt; przycisk „Wykuj”
  (`data-forge-buy="zelazko"`) → „{nazwa} czeka już w Pralni pod Bąbelkiem!”; z maglem — „Masz najlepszy. …”,
  „Najwyższy poziom”, przycisk „Masz” (wyłączony).

### 9zzf.3. Szpulka nici (`data/items.js`, `data/laundry.js`, `sim/economy.js`, `ui/sheets.js`)

- `SPECIALS.nici = { name: "Szpulka nici", sell: 5 }` (grupa plecaka „Specjalne”, nie na prezent);
  **`THREAD = { key: "nici", price: 20 }`** w `data/laundry.js`.
- `shopOffers(state, "gniazdko")`: przed ozdobami, gdy `levels.pralnia > 0` —
  `{ key: "nici", name: "Szpulka nici", price: 20, kind: "item", group: "pralnia" }` (zniżka Oli jak inne rzeczy).
  `ui/sheets.js`: `SHOP_GROUP_NAMES.pralnia = "Do pralni"` — nagłówek grupy (`data-seed-group="pralnia"`); kupno
  „Kup” / „×5” jak nawozy.
- Cerowanie (`mendBasket`) bierze najpierw szpulkę nici, potem kłębek wełny (`MEND_ITEMS`), z plecaka albo ze skrzyni.

### 9zzf.4. Rysunki (`render/art/laundry.js`, `render/interior.js`, `render/laundry.js`, `render/town.js`, `render/world.js`)

- **`drawWasher`** według poziomu: 1 — biała (`#ffffff`); 2 — błękitna `#e3f6ff` z żółtym piorunkiem `#ffd43b` na
  panelu (sześciokąt (x + 0,34, y − 0,13) … (x + 0,33, y − 0,07)); 3 — miętowa `#d8f3e6` z trzema bańkami na górze
  (`bubble` (0,26; −0,27; 0,08), (0,42; −0,3; 0,11), (0,6; −0,26; 0,07)); 4 — kremowa `#fff6e3` z czterema kolorowymi
  kwadracikami. Dalej jak w PR3 (bęben, woda i pianka w trakcie prania).
- **`drawDryer(context, x, y, level, { loads, time })`** — `loads`: rzecz na wierzchu suszonego kosza dla każdego
  miejsca (null — puste). Poziom 1 (Suszarka bębnowa): cień, skrzynka `#e9defc` 0,84 × 1,1 (od y − 0,2), panel
  `#d6c8f5`, żółte pokrętło z kreską, lampka (czerwona `#ff6b6b` przy suszeniu, inaczej `#e6e1ec`), obręcz drzwiczek
  r 0,3 i szybka r 0,22 (`#ffe9a8` przy suszeniu, inaczej szkło); przy suszeniu trzy kawałki prania w kolorze rzeczy
  (`CLOTHES_LOOK[id].color`) krążą po kole r 0,1 (kąt `3 t`) i trzy pomarańczowe falki ciepła `#ff9d4d` (alfa 0,55)
  unoszą się nad suszarką. Poziom 2 (Szafa suszarnicza): szafa `#ffe3c7` 0,92 × 1,75 (od y − 0,85), kratka
  wentylacji z czterema szczelinami, lampka, dwie szklane szybki 0,38 × 1,24 (ciepłe `#ffe9a8` z praniem) z drążkiem
  na wieszak; w każdej rzecz `drawClothing(…, 0,5, { angle: sin(3 t + miejsce) × 0,08 })`, błysk i złota gałka.
- **`drawSewingMachine(context, x, y)`** — stolik (blat `#c98f55`, dwie nogi), materiał w różowe paski `#fff1a8`,
  różowa maszyna (podstawa `#ff9fb2`, słupek, ramię i głowica `#ffb3c7`), igła, koło `#d9dde6` z boku, błękitna szpulka
  nici z drewnianymi brzegami na górze i nitka do igły; błysk.
- **`drawMangle(context, x, y, w = 2)`** — magiel: dwie nogi i belka `#c98f55`, dwa kremowe wałki `#fffaf2` z błyskiem,
  koło `#d9dde6` z czterema szprychami i korbą z różową gałką, z lewej stoliczek ze złożonym praniem (różowe
  i błękitne).
- **`drawIroningBoard(…, { steamy })`** — żelazko parowe: okienko `LAUNDRY_COLORS.water` i dwa białe obłoczki pary.
- **`drawBubbleSign(context, cx, cy, r = 0,27, { chains = true })`** — wielka bańka `LAUNDRY_COLORS.bubble`, w środku
  obręcz bębna, woda i żółta gwiazdka (5 ramion), błysk i dwie małe bańki obok (z prawej r × 0,32, z lewej r × 0,24);
  `chains` — dwa łańcuszki nad nią (ikona w Stolarni).
- **`drawLaundry(…, { sign })`** — z otwartą pralnią i szyldem: `drawBubbleSign(x + 0,62, top + 0,62, 0,4,
{ chains: false })` na lewym końcu tabliczki z nazwą (zamiast małej bańki), napis przesunięty o 0,2 w prawo.
  `render/town.js` → `laundryFacade(context, building, open, sign)` (`sign` — `laundryOpen && levels.szyld`), a klucz
  płótna ulicy w `render/world.js` zawiera `levels.szyld`.
- **`paintSpool(context)`** — ikona szpulki nici (kafelek 0–1): błękitna nitka `#4dabf7` w paski `#a5d8ff`,
  drewniane brzegi `#d9a86c`, luźna nitka i igła; `render/art/items.js` → `paintItemIcon`: rodzaj `nici`.
- **`paintLaundryGear(context, id)`** — ikony urządzeń w sklepach (`sprzet:<id>`; `paintItemIcon` próbuje najpierw
  `paintKitchenGear`, potem tę): `pralka-1` … `pralka-4` (`drawWasher` w skali 0,68 wokół środka, y 0,225), `pralki`
  (dwie pralki w skali 0,6), `suszarka-1` (skala 0,7), `suszarka-2` (szafa w skali 0,5), `maszyna` (0,8), `lada-1`
  (lada z dwoma koszami), `lada-2` (lada i półka z czterema koszami), `szyld` (`drawBubbleSign` 0,3), `zelazko`
  (`drawIron` 0,74), `zelazko-parowe` (0,66, z parą), `magiel` (`drawMangle` w skali 0,5). Pomocnicze `scaled(context,
scale, draw)` — skalowanie wokół (0,5; 0,5). Nieznane id → false.
- `render/interior.js` → `drawLaundryRoom`: półka nad ladą — przy 6 miejscach krótka (0,1–1,95, kosze 5–6), przy
  8 cała (0,1–3,9); deska do prasowania z żelazkiem z duszą (`zelazko` 0) albo parowym (1), z maglem (2) —
  `drawMangle` zamiast deski; maszyna do szycia na swoim kafelku (11, 6), gdy `levels.maszyna`. Klucz płótna wnętrza
  w `render/world.js` zawiera `levels.zelazko` (poziom żelazka nie zmienia sceny).
- `render/laundry.js` → `drawLaundryActors`: suszarka rysowana w każdej klatce (`drawDryer` z rzeczami suszonych
  koszy), kółka postępu r 0,16: bębnowa — nad środkiem na `walls − 0,75`, szafa — nad każdą szybką
  (x + 0,29 + 0,42 × miejsce) na `walls − 1,08`.

### 9zzf.5. Sklepy, arkusz i teksty (`ui/sheets.js`, `ui/laundry.js`, `ui/texts.js`)

- `ui/sheets.js` → `offerPic`: ulepszenia pralni z ikoną `sprzet:<id>` na zamawianym poziomie (`LAUNDRY_GEAR_PICS`:
  `pralka-{poziom}`, `pralki`, `suszarka-{poziom}`, `maszyna`, `lada-{poziom}`, `szyld`).
- `ui/laundry.js`: **`dryerFree(state)`** — w suszarce jest wolne miejsce; `stepLabel("hang")` — „Do suszarki” tylko
  wtedy (pełna suszarka — „Na sznurek”), i tam też idzie kosz po „Dalej”.
- `ui/texts.js` → `morningLines` (wydarzenie `upgrade`): po maszynie do szycia — „Maszyna do szycia stoi w pralni —
  klienci poproszą czasem o cerowanie. Potrzebna szpulka nici (Przytulne Gniazdko) albo kłębek wełny.”, po szyldzie —
  „Szyld z bąbelkiem wisi nad drzwiami pralni — rano przyjdzie o 1 kosz więcej.” (ikona `laundry`). `hintFor`
  w pralni: „Stuknij ladę, pralkę albo sznurek…”, gdy zamiast balii stoi pralka.

### 9zzf.6. Testy

- `tests/unit/farma-pralnia.test.mjs` — sześć testów PR5: ulepszenia w sklepach (dopiero po odnowieniu, druga
  pralka po pralce, maszyna od Rangi 3, nazwy i koszty, zamówienie gotowe po nocy, ruda srebra z plecaka); poziomy
  w działaniu (czasy pralek, trzy pralki naraz, suszarka w deszcz, szafa — 2 miejsca, lada 6 / 8, szyld +1 kosz);
  Kuźnia (żelazko parowe i magiel od razu, ruda z plecaka i skrzyni, 1 / 0 przejść, „juz-jest”, zapis przycięty do
  2); szpulka nici (oferta po odnowieniu, cena, kupno, cerowanie); rysunki (pralki 1–4, suszarki z praniem,
  maszyna, magiel, szyld, fasada z szyldem, każda ikona `sprzet:` i `nici`, wnętrze ze wszystkim przy każdym
  żelazku, suszarka w ruchu — bez złych liczb); arkusz i teksty („Do suszarki” tylko z wolnym miejscem, Poranek
  maszyny i szyldu, podpowiedź z pralką). Test zapisu PR1: `pralka` jest teraz w zapisie z zerem, `zelazko` — nie.
- `tests/e2e/telefon/farma-pralnia.spec.js` — czwarty test (telefony): w Warsztacie druga pralka i suszarka
  bębnowa, w Kuźni żelazko parowe, w Gniazdku szpulka nici (grupa „Do pralni”); rano „Gotowe: Druga pralka.”
  i „Gotowe: Suszarka bębnowa.”, w pralni dwie pralki; dwa kosze piorą się naraz, w deszcz pierwszy idzie do
  suszarki (drugi — już „Na sznurek”), po 8 s suchy, prasowanie parowym żelazkiem (gdy klient chce) i wydanie.

## 9zzg. Pralnia — sowy-roboty Trybik, Zębatka i Śrubka (etap PR6 etapu 4, Analiza 10 rozdz. 5.7, 2026-12-15)

Trzy małe blaszane sówki z Warsztatu Pójdźki pomagają w pralni. Rano śpią z kluczykiem („Zzz”); stuknięcie robota
(w pralni albo przyciskiem „Nakręć” w arkuszu) — Sówka go nakręca i robot pracuje do wieczora. Raz na kilka dni robot
przy pierwszej pracy dnia się zacina (iskierka nad głową) — stuknięcie („Napraw”) i pracuje dalej. Pralnia nigdy nie
gra sama: zapach (Śrubka bierze kwiat tylko, gdy jest), cerowanie, łapanie skarpetki i wydanie zostają dla Sówki.

### 9zzg.1. Dane (`data/laundry.js`, `data/upgrades.js`, `data/scenes.js`)

- **`ROBOTS`** (zamrożone; `name`, `accusative`, `she` — rodzaj żeński do odmiany „nakręcona / nakręcony”, „się
  zacięła / zaciął”, „ją / go”, `color` — blacha, `task` — co robi do wieczora):

  | Id        | Imię    | `she` | Kolor     | `task`                                                      |
  | --------- | ------- | ----- | --------- | ----------------------------------------------------------- |
  | `trybik`  | Trybik  | false | `#a8e6cf` | przenosi uprane pranie z pralki do suszarki albo na sznurek |
  | `zebatka` | Zębatka | true  | `#ffb3c7` | prasuje pranie za Sówkę                                     |
  | `srubka`  | Śrubka  | true  | `#c9b6f2` | sortuje kosze bez błędu i wkłada je do wolnych pralek       |

  `ROBOT_IDS` = klucze `ROBOTS`; **`ROBOT_JAM = 0.25`** (szansa zacięcia dziennie); `LAUNDRY_LEVELS` ma `trybik`,
  `zebatka`, `srubka`: 1.

- `data/upgrades.js` — trzy flagi w Warsztacie Pójdźki (`requires: { pralnia: 1 }`): „Sowa-robot Trybik” 8000 +
  `ruda:miedz` 10, „Sowa-robot Zębatka” 12000 + `ruda:srebro` 10, „Sowa-robot Śrubka” 18000 + `ruda:zloto` 10 (ruda
  z plecaka, jak w PR5; zniżka Poli działa). Zamówienie — gotowe następnego ranka; po zakupie oferta zostaje z `max`.
- `data/scenes.js` — **`ROBOT_SPOTS`** `[robot, x, y]`: Śrubka (4, 3) przy ladzie, Trybik (13, 3) przy suszarce, Zębatka
  (9, 6) przy desce do prasowania. `laundryScene` dokłada obiekty `{ id: "robot-<id>", kind: "robot", robot, name, x,
y, w: 1, h: 1, requires: <id> }` — z `requires` (jak suszarka i maszyna) robot zajmuje kafelek dopiero po zakupie,
  a identyfikator sceny się nie zmienia.

### 9zzg.2. Logika (`sim/laundry.js`)

- Zapis: `state.pralnia.robots` — `{ <id>: { wound: dzień nakręcenia, jam: 0 | 1 | 2 } }` (`emptyLaundry` — `{}`).
  `normalizeLaundry` → `normalizeRobots`: nie-obiekt → `{}`; znane roboty, które nie są obiektami — usunięte; pozostałe
  z `wound` = `count(wound)` i `jam` ∈ {0, 1, 2} (inaczej 0), dodatkowe pola zostają; nieznane roboty z nowszej
  wersji zostają bez zmian.
- **`hasRobot(state, id)`** — znany robot i `levels[id] > 0`.
- **`robotState(state, id)`** → `"brak"` (nie kupiony), `"spi"` (brak wpisu albo `wound ≠ state.day` — co rano od
  nowa), `"pracuje"` (`jam` 0 lub 2), `"zaciety"` (`jam` 1).
- **`robotsBusy(state)`** — któryś robot pracuje albo stoi zacięty (pralnia rysowana wtedy w każdej klatce).
- **`tapRobot(state, id)`** — `"brak"` → `{ ok: false, reason: "brak-robota" }`, `"pracuje"` → `"juz-pracuje"`;
  śpiący → `robots[id] = { ...stare, wound: day, jam: 0 }`, akcja `"wind"`; zacięty → `jam = 2`, akcja `"fix"`;
  potem od razu `robotsWork` → `{ ok: true, id, action, events }`.
- `robotReady(state, id, events)` (wewnętrzna) — robot pracuje; przy `jam` 0 (pierwsza praca dnia) rzut
  `createRng("farma:<ziarno>:<dzień>:robot:<id>").chance(ROBOT_JAM)`: zacięcie → `jam` 1 i wydarzenie
  `{ type: "jam", robot }` (praca stoi), inaczej `jam` 2 (do wieczora bez zacięcia). Bez pracy nie ma rzutu.
- `robotDryPlace(state)` — gdzie Trybik powiesi pranie: wolne miejsce suszarki (gdy jest suszarka), inaczej sznurek,
  gdy `lineSeconds(pogoda)` nie jest null (w deszcz i burzę pranie czeka w pralce) i jest wolne miejsce; inaczej null.
- **`robotsWork(state)`** (wołane na końcu `laundryTick` i po `tapRobot`; zamknięta pralnia — `[]`), kolejno:
  1. **Trybik** — kosze `mokre` w pralkach; gdy jest gdzie je powiesić i robot gotowy: każdy `hangBasket(…,
robotDryPlace)` → `{ type: "robot", robot: "trybik", id, action: "suszarka" | "sznurek" }`.
  2. **Zębatka** — kosze `suche` / `gotowe` z życzeniem prasowania niespełnionym: `ironBasket` (bez minigry) →
     `action: "iron"`.
  3. **Śrubka** — kosze na ladzie: praca, gdy któryś nieposortowany albo czeka posortowany i jest wolna pralka;
     każdy kosz: `sortBasket(…, 0)` (bez błędu, ★ za sortowanie) → `action: "sort"`, potem `washBasket` (z kwiatem na
     zapach, gdy jest w plecaku albo skrzyni) przy wolnej pralce → `action: "wash"`.

### 9zzg.3. Rysunek (`render/art/laundry.js`, `render/laundry.js`)

- **`drawRobot(context, x, y, look, { mode = "spi", time = 0 })`** — sówka na kafelku (x, y); `look.color` (bez —
  `#d9dde6`). Środek cx = x + 0,5, cy = y + 0,56 − podskok (przy pracy |sin 5t| × 0,04). Cień (cx, y + 0,94, 0,28 ×
  0,06). Kluczyk z boku: w (cx + 0,3, cy + 0,02), obrót `4t` przy pracy (inaczej 0,3) — trzonek 0,12 × 0,05 i dwa
  uszka (0,15; ±0,05; 0,05 × 0,035) `#f4c542`. Łapki `#9aa3b5` (cx ± 0,1, y + 0,84, 0,1 × 0,07). Ciało — elipsa
  0,3 × 0,32 w kolorze robota, brzuszek (cy + 0,1; 0,17 × 0,16) rozjaśniony `shade(kolor, 0,35)`, cztery nity
  `#d9dde6` r 0,022 ((±0,24; −0,02), (±0,16; 0,22)), skrzydełka (cx ± 0,29, cy + 0,08, 0,06 × 0,13, obrót ±0,25)
  `shade(kolor, −0,12)`. Sprężynka zamiast czubka (zygzak od cy − 0,31 do cy − 0,47, `#9aa3b5`, 0,03) z różową kulką
  `#ff9fb2` r 0,035. Oczy-lampki (cx ± 0,11, cy − 0,08): obręcz `#e6e1ec` r 0,085; śpi — zamknięte (`eye(…, true)`);
  zacięty — krzyżyki (dwie kreski ±0,04, `INK`); pracuje — lampka `#fff1a8` r 0,06 ze środkiem `#ffd166` r 0,03.
  Dziobek `beak` (0,04), błysk. Nad głową: śpi — „Z” (14/100 kafelka) i „z” (11/100) `label`; zacięty — iskierki
  `star` 4-ramienne (wewnętrzny promień 0,42 promienia): żółta `#ffe066` r 0,13 w (cx − 0,2, cy − 0,47) i pomarańczowa
  `#ff9d4d` r 0,07 w (cx − 0,04, cy − 0,6), migające (× 0,75 + |sin 6t| × 0,4); pracuje — obłoczek pary nad
  sprężynką (wznosi się o 0,3 i znika co ok. 1,4 s).
- `paintLaundryGear(context, id)` — id robota (`trybik`, `zebatka`, `srubka`) → `drawRobot` przy pracy w skali 0,9
  (ikona `sprzet:<id>` w Warsztacie i w arkuszu pralni).
- `render/laundry.js` → `drawLaundryActors` rysuje kupione roboty na ich kafelkach (stan z `robotState`, `time`)
  przed suszarką; `laundryAnimated` — także przy `robotsBusy`.
- Poprawka przy okazji: `star(…, inner)` przyjmuje ułamek promienia — gwiazdki na poszewce (0,45), kwiatki na obrusie
  (0,5), gwiazdka szyldu z bąbelkiem (0,45) i iskierki porwanej skarpetki (0,42; r 0,09 i 0,065) miały wcześniej
  wartość bezwzględną (cienkie krzyżyki).

### 9zzg.4. Interfejs (`ui/laundry.js`, `ui/sheets.js`, `ui/texts.js`, `main.js`)

- Arkusz „Pralnia pod Bąbelkiem”: pod opisem lista `ul.farma-items.farma-robots` kupionych robotów — `li.farma-item
.farma-robot` z `data-robot` i `data-robot-state`, ikona `sprzet:<id>` (40 px), imię i stan (`robotStatusText`),
  przycisk „Nakręć” (śpi) / „Napraw” (zacięty) / „Pracuje” (wyłączony) z `data-robot-tap`.
- **`robotStatusText(state, id)`**: „Śpi z kluczykiem — nakręć go/ją, a do wieczora {task}.”, „Zaciął / Zacięła się —
  iskierka nad głową! Stuknij, żeby naprawić.”, „Tik-tak — do wieczora {task}.”.
- **`robotEventText(state, event)`** (dymek): „Trybik przeniósł pranie {kogo} do suszarki.”, „Trybik powiesił pranie
  {kogo} na sznurku.”, „Zębatka wyprasowała pranie {kogo} — gładkie jak kartka.”, „Śrubka posortowała kosz {kogo} — bez
  błędu.”, „Śrubka włożyła pranie {kogo} do pralki.”; zacięcie — „{Imię} się zaciął / zacięła! Stuknij go / ją
  w pralni — iskierka nad głową.”; nieznany robot — null.
- **`robotTapText(state, id, result)`**: „{Imię} nakręcony / nakręcona! Tik-tak — do wieczora {task}.”, „Brzdęk! {Imię}
  znów działa.”, „{Imię} pracuje do wieczora — {task}.”, inaczej „{Imię} czeka w Warsztacie Pójdźki.”.
- `createLaundrySheets` → nowa **`robot(id)`**: `tapRobot`, dymek `robotTapText`, przy sukcesie dźwięk „klik”
  (głośność 0,45, wysokość 0,7 — nakręcenie, 1,4 — naprawa), dymki pracy, `ctx.onRobot`, `refresh` i arkusz od nowa.
  Zwraca `{ open, act, update, robot }`.
- `ui/sheets.js` → `LAUNDRY_GEAR_PICS`: `trybik`, `zebatka`, `srubka` — ikona robota przy ofercie w Warsztacie.
- `ui/texts.js`: `morningLines` po zakupie robota — „{Imię} czeka w pralni — co rano stuknij go / ją, żeby go / ją
  nakręcić. Do wieczora {task}.” (ikona `laundry`); `hintFor` w pralni (po skarpetce, przed koszami): zacięty robot —
  „{Imię} się zaciął / zacięła — stuknij go / ją (iskierka nad głową), a znowu ruszy.”, śpiący — „{Imię} śpi
  z kluczykiem w plecach — stuknij go / ją, żeby go / ją nakręcić na cały dzień.”.
- `main.js`: `onRobot` w kontekście arkusza (czynność dnia, `joy()`, zapis); `laundryStep` — wydarzenia `robot`
  i `jam` jako dymki `robotEventText` (z dzwonkiem i odświeżeniem arkusza, jak inne); `actAt` — obiekt `robot`
  → `laundrySheets.robot(id)`; hak testów `window.SowiaFarma.robot(id)` → wynik `tapRobot` bez `events`, z `worked`
  (ile prac robot od razu zrobił).
- Tykanie robotów przy pracy — razem z odgłosami pralni w PR7 (do PR7 „klik” przy nakręceniu i naprawie; od PR7
  nakręcenie — `tykanie`, naprawa — „klik”, rozdz. 9zzi.4).

### 9zzg.5. Testy

- `tests/unit/farma-pralnia.test.mjs` — cztery testy PR6: Warsztat (trzy roboty po odnowieniu, nazwy, ceny i ruda,
  zamówienie gotowe rano, `max` po zakupie, Poranek) i zapis `robots` (wartości złe → bezpieczne, nieznane zostają);
  nakręcanie (raz dziennie, „juz-pracuje”, „brak-robota”, rano znowu śpi), zacięcie z ziarnem dnia (dzień
  z zacięciem — iskierka, pranie czeka, naprawa i od razu praca, `jam` 2), udział zacięć ≈ `ROBOT_JAM`; praca każdego
  robota (Trybik — suszarka i sznurek, w deszcz czeka bez rzutu; Zębatka — tylko kosze z prasowaniem; Śrubka —
  sortowanie bez błędu, pralka, kwiat na zapach, następny kosz po zwolnieniu pralki, nowe kosze; zamknięta pralnia —
  nic); rysunki i teksty (każdy robot w trzech stanach bez złych liczb, ikony, wnętrze i drogi do robotów, kafelek
  zajęty tylko po zakupie, podpowiedzi, dymki). Test sceny PR3 zna trzy obiekty robotów.
- `tests/e2e/telefon/farma-pralnia.spec.js` — piąty test (telefony): Trybik w Warsztacie (ruda miedzi), rano
  „Gotowe: Sowa-robot Trybik.”, podpowiedź „Trybik śpi z kluczykiem”, stuknięcie robota palcem (dzień 44 z ziarnem
  testu — bez zacięcia), w arkuszu „Pracuje”; kosz do balii — Trybik wiesza go na sznurku; dzień 47 — „Nakręć”
  w arkuszu, zacięcie przy pierwszej pracy („Napraw”), naprawa i od razu sznurek (`jam` 2).

## 9zzh. Pralnia — ściana z drzwiami tarasowymi, Dłuższy i Drugi sznurek, pranie w deszcz (uwagi właściciela z 2026-12-15)

Uwaga właściciela z 2026-12-15 (do zrzutu wnętrza pralni): „Na granicy budynku i podwórza zrób jakaś ścianę i drzwi
tarasowe. Chcę żeby można było kupić upgrade sznurka na pranie (dłuższy sznurek = więcej prania można suszyć) za
Dziupaki a za Wypluffki drugi sznurek. Zadbaj też o to żeby pranie nie schło jako pada deszcz lub śnieg.” Trzy zmiany:
ściana z przeszklonymi drzwiami przesuwnymi (taras i wycieraczka), sznurki 3 → 4 → 5 miejsc i drugi sznurek, pranie
na sznurku w deszcz, burzę i śnieg nie schnie ani w dzień, ani w nocy (przełożenie do suszarki, Trybik robi to sam).

### 9zzh.1. Dane (`data/laundry.js`, `data/upgrades.js`, `shared/meta/wypluffki.js`)

- `data/laundry.js`: **`LINE_LENGTHS = [3, 4, 5]`** (miejsca jednego sznurka według `levels.sznurek`),
  **`SECOND_LINE = "farma:drugi-sznurek"`** (id rzeczy w Sowim Butiku), `LAUNDRY_LEVELS.sznurek = 2`; `LINE_SPOTS`
  (3) zostaje — miejsca pustej pralni. `SOCK.spots` przesunięte z drogi sznurków (najdłuższe dwa: x 16–20, rzędy
  4 i 6): **`[[21, 6], [19, 7], [16, 7], [21, 4], [18, 5], [18, 3]]`** (ta sama liczba miejsc — losowanie z ziarnem
  wybiera ten sam numer miejsca).
- `data/upgrades.js` — **`sznurek`** w Stolarni Bartka: `kind: "level"`, `names: ["Sznurek (3 kosze)", "Dłuższy
sznurek (4 kosze)", "Najdłuższy sznurek (5 koszy)"]`, `requires: { pralnia: 1 }`, poziomy `cost(2500)` i
  `cost(6000)` (same Dziupaki); jak inne ulepszenia Stolarni — gotowe następnego ranka. Ikona w sklepie `sprzet:sznurek-1`
  / `sprzet:sznurek-2` (`LAUNDRY_GEAR_PICS` w `ui/sheets.js`).
- `shared/meta/wypluffki.js` — nowa rzecz katalogu (po ozdobach Farmy): `item("farma:drugi-sznurek", "Drugi sznurek na
pranie", 599, "epicki", "Na podwórku Pralni pod Bąbelkiem Sowiej Farmy — schnie na nim drugie tyle prania.", {
requires: "farma" })` — jednorazowa (bez `powtarzalny`), w `READY_IDS` (od razu w sprzedaży, gdy jest zapis Farmy).
- `shared/dziupla/butik-icons.js` — ikonka `"farma:drugi-sznurek"` (40 × 40): dwa drewniane słupki `wood`, dwa sznurki
  (kontur 2,6 + biały środek 1,2) po łuku `Q20 15,6` / `Q20 27,6`, na górnym różowa koszulka `pinkL` i błękitna
  skarpetka `sky`, na dolnym kremowy ręcznik z paskiem `rose` i zielona skarpetka `greenL`, klamerki `woodD`, złote
  kółko z cyfrą „2” w prawym dolnym rogu, błysk przy lewym słupku.

### 9zzh.2. Logika (`sim/laundry.js`, `state.js`)

- Zapis: `state.pralnia.secondLine` — `true`, gdy farma odebrała Drugi sznurek (`emptyLaundry` — `false`;
  `normalizeLaundry` — tylko `=== true`). `levels.sznurek` przycina `loadState` do `LAUNDRY_LEVELS` (jak inne poziomy
  pralni).
- Nowe funkcje: **`lineDries(state)`** — `lineSeconds(pogoda) !== null`; **`lineLength(state)`** —
  `LINE_LENGTHS[poziom sznurka]`; **`lineCount(state)`** — 2 przy `secondLine === true`, inaczej 1; **`lineSpots(state)`**
  — długość × liczba sznurków. Miejsca sznurka w `machines.sznurek`: 0 … długość − 1 — pierwszy sznurek, dalej drugi.
  `syncLaundry` dopasowuje `sznurek` do `lineSpots` (było: 3).
- **`resumeLine(state)`** — gdy dziś nie pada: miejsca sznurka z `left: null` dostają `lineSeconds(pogoda)`; → czy
  sznurek dziś schnie. Woła ją `laundryTick` (na początku suszenia) i `laundryMorning`.
- `laundryTick`: miejsca sznurka liczą sekundy tylko przy `lineDries` (deszcz w środku dnia — np. hakiem testów —
  zatrzymuje licznik, potem schnie dalej od tego samego miejsca); suszarka jak wcześniej.
- **`laundryNight`**: gdy dzień był z opadem (`!lineDries` — noc liczy się z pogodą minionego dnia), pranie na sznurku
  zostaje (`stage: "suszenie"`, `left: null`) i nie liczy się do wyniku; reszta jak wcześniej (pralki, mokre, suszarka,
  sznurek w dzień bez opadów — suche rano).
- `laundryMorning`: po nowych koszach, gdy coś wisi na sznurku — zdarzenie **`{ type: "laundryLine", count, dries,
weather }`** (`dries` — wynik `resumeLine`).
- **`hangBasket`**: także **ze sznurka do suszarki** — kosz `suszenie` na sznurku, `where === "suszarka"` (wolne
  miejsce suszarki); wynik ma `from` (`"sznurek"`, `"pralka"` albo null). Ze sznurka na sznurek albo z suszarki — `nie-mokre`.
- **`lineWaiting(state, id)`** — kosz na sznurku w dzień z opadem; **`dryerFree(state)`** — wolne miejsce suszarki
  (przeniesione z `ui/laundry.js`).
- **`nextStep`**: nowy krok **`"move"`** — kosz `suszenie` na sznurku, dzień z opadem i wolna suszarka; inaczej
  `"wait"` jak wcześniej.
- `robotsWork` — Trybik (po wieszaniu z pralek): w dzień z opadem i przy wolnej suszarce zdejmuje kosze ze sznurka
  do suszarki → `{ type: "robot", robot: "trybik", id, action: "zdjal" }`.
- **`claimButikLine(state, ids)`** — `ids` (kupione rzeczy z dziennika `kupione`) mają `SECOND_LINE`, a farma jeszcze
  go nie ma: `laundryOf(state).secondLine = true`, `syncLaundry`; → czy dopisany. Działa też przed odnowieniem pralni
  (sznurek zawiśnie, gdy pralnia się otworzy).

### 9zzh.3. Scena (`data/scenes.js`, `world/tilemap.js`)

- **`LAUNDRY_W = 22`** (podwórko kolumny 14–21), **`LINE_X = LAUNDRY_YARD + 2`** (16 — kolumna 14 to taras),
  **`LINE_ROWS = [4, 6]`**, **`PATIO_ROWS = [LAUNDRY_WALLS + 1, LAUNDRY_WALLS + 4]`** (= [4, 7]: przejście w rzędach
  4–6).
- **`laundryScene(levels = {}, { lines = 1 } = {})`**: `lineW = LINE_LENGTHS[min(2, max(0, levels.sznurek))]`, liczba
  sznurków 2 tylko przy `lines === 2`; obiekty `sznurek` (`line: 0`, „Sznurek na pranie”, (16, 4), `w: lineW`)
  i z dwoma — `sznurek-2` (`line: 1`, „Drugi sznurek”, (16, 6)). Scena ma nowe pola: **`patio`** (`PATIO_ROWS`),
  **`blocked: [[14, 3], [14, 7]]`** (kafelki pod szybami po stronie podwórka), `lineW`, `lines`. Identyfikator:
  dawny `pralnia-{pralki}-{suszarka}-{maszyna}-{lada}` + `-{lineW}x{lines}`, gdy sznurek dłuższy albo są dwa
  (np. `pralnia-3-2-1-2-5x2`).
- `sceneFor("pralnia", state)` — klucz pamięci `pralnia|pralki|suszarka|maszyna|lada|sznurek|1 albo 2`, a scena
  z `lines` według `state.pralnia.secondLine`.
- `spotAt` (`world/tilemap.js`) — po ścianach wnętrza: kafelek z `scene.blocked` → `{ kind: "wall" }` (nie da się
  na nim stanąć ani przez niego przelecieć — `lineClear` i `findPath` same go omijają).

### 9zzh.4. Rysunki (`render/art/laundry.js`, `render/interior.js`, `render/laundry.js`)

- **`drawPatioWall(context, x, { top = 4, bottom = 7, h = 9 })`** (rysowane z góry, na wierzchu tła pralni, zamiast
  dawnej framugi), `half = 0,22`:
  1. taras: cień (x + 0,55, bottom + 0,12, 0,5 × 0,05), deski `#e6b77e` (x + 0,06 … x + 1, top − 0,1 … bottom + 0,1,
     promień 0,06) ze szparami `#c98f55` (0,03) co 0,34 od top + 0,26;
  2. wycieraczka w sklepie: `#ff9fb2` (x − 0,9, top + 0,4, 0,62 × (bottom − top − 0,8)), wewnętrzna ramka (0,5 grubości
     linii) i bąbelek `LAUNDRY_COLORS.bubble` r 0,13 z błyskiem;
  3. szyna przejścia `#d5dde6` (x ± 0,08, top … bottom) z rowkiem `#8a97a6` (0,025);
  4. mur: `LAUNDRY_COLORS.wall` (x ± half) od −0,05 do `top − 1` i od `bottom + 1` do `h + 0,05`, w kafelki —
     poziome kreski co 0,5 i pionowa w środku (`shade(wall, −0,12)`, 0,025);
  5. stałe szyby w rzędach `top − 1` i `bottom` — biała rama (x ± half) z szybą `LAUNDRY_COLORS.glass` (wcięcie
     0,06) i dwiema skośnymi kreskami błysku; na nie nasunięte otwarte skrzydła (ta sama szyba z przezroczystością
     0,85 i obrysem): górne od `top − 0,62` do `top + 0,38`, dolne od `bottom − 0,38` do `bottom + 0,62` (wystają po
     0,38 w przejście); złote uchwyty `#f4c542` (0,07 × 0,18) przy brzegu skrzydeł od strony podwórka.
     `render/interior.js` → `drawLaundryRoom` woła ją na końcu (po drzwiach na ulicę) z `scene.patio`.
- `paintLaundryGear` — **`sznurek-1`, `sznurek-2`**: w skali 0,92 dwa słupki `#b07a47` (0,07 × 0,68 od y 0,22)
  z cieniem, sznurek po łuku (0,06 → 0,94, kontrola y 0,42; kontur `INK` 0,06 i środek `#fffaf2` 0,03), na nim 4
  (wielkość 0,28) albo 5 (0,24) rzeczy: koszula, skarpetki, ręcznik, sukienka, czapka — każda na wysokości sznurka
  (0,3 + 0,24 t (1 − t)) z klamerką `#d9a86c`.
- `render/laundry.js`:
  - pranie na sznurkach: obiekt `line` dla miejsca `index` to ten z `line === floor(index / długość)`; środek x
    = `line.x + (index mod długość) + 0,5`, sznurek y = `line.y + 0,12 + 0,06 sin(((at + 0,5) / długość) π)`; w dzień
    z opadem (albo `left: null`) nad praniem kropelka, inaczej kółko postępu;
  - **`drawYardFall(context, scene, weather, time)`** — na końcu `drawLaundryActors`: `deszcz` i `burza` — 34 ukośne
    kreski `rgba(127, 208, 240, 0.85)` (0,03; długość 0,3, w lewo o 0,05) spadające 3,2–4,4 kafelka / s, `snieg` — 26
    białych płatków r 0,05 z konturem (0,55–0,85 kafelka / s, kołysanie ± 0,12); miejsca z `spread(i, k)` (ułamek
    `sin(i·12,9898 + k·78,233)·43758,5453`), x w pasie podwórka (yard + 0,15 … w − 0,15), y modulo h − 1; inna pogoda —
    nic; `time = 0` — krople stoją;
  - `laundryAnimated` — także w dzień z opadem (krople spadają).

### 9zzh.5. Interfejs (`ui/laundry.js`, `ui/texts.js`, `main.js`)

- `ui/laundry.js`: `stepLabel("move")` — „Do suszarki”; `act(id, "move")` → `hangBasket(…, "suszarka")`, dymek „Ze
  sznurka do suszarki: pranie {kogo} — N s.” (zajęta — „Suszarka jest zajęta — poczekaj, aż skończy.”); powieszenie
  w deszcz — „Pranie {kogo} wisi na sznurku — ale {opad}, więc nie schnie. Wyschnie, gdy przestanie padać.”;
  `stageText` na sznurku w dzień z opadem — „Na sznurku — {opad}, pranie nie schnie. Przełóż je do suszarki albo
  poczekaj, aż przestanie.” (bez suszarki: „… Poczeka, aż przestanie padać.”), inaczej „Schnie na sznurku — jeszcze
  N s.”; opis arkusza kończy się „… rano będzie suche — tylko pranie na sznurku w deszcz i śnieg czeka na pogodę
  (albo na suszarkę).”; `robotEventText` — akcja `zdjal`: „Pada — Trybik zdjął mokre pranie {kogo} ze sznurka i włożył
  do suszarki.”.
- `ui/texts.js`: **`fallText(weather)`** — „sypie śnieg” / „jest burza” / „pada deszcz”; `morningLines`:
  `laundryLine` — „Przestało padać — mokre pranie na sznurku w pralni (N kosz / kosze / koszy) schnie od rana.” albo
  „Mokre pranie na sznurku w pralni (N …) — {opad}, więc nie schnie. Suszarka wysuszy je w każdą pogodę.”; po zakupie
  `sznurek` — „Bartek przesunął słupek na podwórku pralni — na sznurku zmieści się 4 kosze / 5 koszy.”; `hintFor`
  w pralni (po gotowych koszach): pranie na sznurku w dzień z opadem — z wolną suszarką „Na dworze {opad} — pranie na
  sznurku nie schnie. Stuknij ladę i „Dalej: Do suszarki”.”, bez — „… nie schnie, poczeka, aż przestanie padać.”.
- `main.js`: `claimStocks` (wejście do gry z portfelem online) — po wyglądzie kopalni `claimButikLine(state,
ownedIds(wallet))` i dymek `lineClaimText()`: „Z Sowiego Butiku: Drugi sznurek wisi na podwórku Pralni pod
  Bąbelkiem — zmieści drugie tyle prania.” (pralnia otwarta) albo „Z Sowiego Butiku: Drugi sznurek — zawiśnie na
  podwórku Pralni pod Bąbelkiem, gdy Bartek ją odnowi.”; hak testów **`window.SowiaFarma.claimLine(ids)`**.

### 9zzh.6. Testy

- `tests/unit/farma-pralnia-sznurki.test.mjs` (nowy, 8 testów): Dłuższy sznurek w Stolarni (ceny, nazwy, zakup,
  gotowy rano, przycięcie poziomu, stary zapis); Drugi sznurek w Butiku (rzecz, ikonka, odbiór raz, zapis, odbiór przed
  pralnią); scena (stałe, `blocked`, przejście, lot przez ścianę zatrzymany, drogi i skarpetka przy najdłuższych dwóch
  sznurkach); deszcz, burza i śnieg — nie schnie w dzień ani w nocy, zmiana pogody w dzień, słoneczna noc; kolejne
  noce do pierwszego dnia bez opadów (karta „Poranek”); „Dalej: Do suszarki”, podpowiedzi, Trybik; rysunki bez złych
  liczb; teksty bez emoji. W `tests/unit/farma-pralnia.test.mjs` — nowe stałe sceny i teksty deszczu.
- `tests/e2e/telefon/farma-pralnia.spec.js` — test PR3: noc po deszczu (pranie wisi, Poranek, w słońcu schnie);
  nowy test (telefony): Drugi sznurek z portfela w emulatorze przy wejściu, Dłuższy sznurek w Stolarni, scena
  z dwoma sznurkami po 4 miejsca i ścianą, przejście Sówki drzwiami (szyba zajęta), deszcz — nie schnie, noc, śnieg
  i „Dalej: Do suszarki”.

## 9zzi. Pralnia w Sowim Świecie (etap 4, PR7)

Ostatnia część Pralni pod Bąbelkiem (Analiza 10, rozdz. 5.3, 5.9, 7, 9 i 10.2): Wielkie pranie dzień po festynie,
wydanie gotowych koszy z wózka Bartka, odgłosy pralni, Sowia Akademia, Rekordy, karta „Jak grać?” i gracz-symulator
z pralnią. Zapis bez nowych pól (kosz Wielkiego prania to zwykły kosz z `big: true`, liczniki `pralnia.gold`,
`pralnia.best` i `stats.washed` są od PR1).

### 9zzi.1. Wielkie pranie (`data/laundry.js`, `sim/laundry.js`)

- `BIG_WASH` (zamrożony): `items: 8` (rzeczy w koszu), `due: 2` (termin — dni od przyniesienia),
  `clothes: ["obrus", "obrusKwiaty"]` (rodzaje rzeczy), `hosts` — gospodarz festynu pory roku jako klient pralni:
  `wiosna: "flora"`, `lato: "henio"`, `jesien: "klementyna"`, `zima: "bartek"` (te same osoby co `host` w
  `FESTIVAL_TASKS`, `data/npcs.js`).
- `bigWashHost(state)` — `calendarOf(state.day)`; gdy `seasonDay === FESTIVAL_DAY + 1` (dzień po festynie, 11. dzień
  pory roku) → `BIG_WASH.hosts[season]`, inaczej `null`.
- `bigBasket(state, who)` — kosz `{ id: "k<next>", who, day, due: day + 2, items: 8 × rng.pick(clothes), wants: { iron:
true, scent: null, mend: false }, sorted: null, stage: "lada", done: { iron: false, scent: false, mend: false }, big:
true, rainbow: false }` z ziarnem `farma:<ziarno>:<dzień>:wielkie-pranie` (te same obrusy przy tym samym ziarnie);
  `laundry.next += 1`.
- `laundryMorning(state)` — w otwartej pralni najpierw Wielkie pranie: gdy `bigWashHost` zwraca osobę, na ladzie jest
  wolne miejsce (`baskets.length < counterSpots`) i dziś nie ma jeszcze kosza `big` z `day === state.day` — kosz
  `bigBasket` na początku dnia i zdarzenie `{ type: "laundryBig", who }`; potem zwykłe kosze (`laundry`) i pranie na
  sznurku po deszczu (`laundryLine`, rozdz. 9zzh). Pełna lada — Wielkiego prania nie ma (nic nie spada z lady).
- Zapłata: `basketPay` mnoży kosz `big` przez `PAY.big` (2); reszta jak w zwykłym koszu (gwiazdki, życzenia — tu
  prasowanie, napiwek, termin).

### 9zzi.2. Wydanie kosza i wózek Bartka (`ui/laundry.js`, `ui/sheets.js`, `main.js`)

- `basketTitle(basket)` → „Kosz {kogo}” albo „Wielkie pranie {kogo}” (`clientGenitive`) — nazwa kosza w arkuszu
  pralni (z gwiazdkami po sortowaniu) i na wózku.
- `deliverText(basket, result, { wagon = false })` — dymek po `deliverBasket`: części `+{Dziupaki}`, `★…`, przy koszu
  `big` „Wielkie pranie × 2”, „napiwek!”, „po terminie”, „+1 serduszko Rangi”, łączone „ · ”. Bez wózka: „{Imię
  i nazwisko klienta}: „Dziękuję, Sówko!” — …”, z wózkiem: „Bartek zawiózł {kosz | Wielkie pranie} {kogo} — {Imię}:
  „Dziękuję, Sówko!” — …”. `act("deliver")` używa `deliverText` (wcześniej ten sam tekst był w `act`).
- `wagonList(again)` (z `createLaundrySheets`) — pralnia zamknięta → `null`; inaczej `div.farma-wagon-laundry`:
  notka `p.farma-note` „Gotowe kosze z Pralni pod Bąbelkiem — Bartek zawiezie je klientom.” i lista `ul.farma-items`
  koszy, których `nextStep` to `"deliver"` (bez porwanej skarpetki i niespełnionych życzeń): wiersz
  `li.farma-item[data-wagon-row=<id>]` z portretem klienta, nazwą `basketTitle` + gwiazdkami, „N rzeczy · {termin}”
  (`dueText`) i przyciskiem głównym „Bartek zawiezie!” (`data-wagon-basket=<id>`) → `deliverBasket`, dymek
  `deliverText(…, { wagon: true })`, „Ranga Miasteczka N!” przy awansie, `ctx.onDone("deliver", basket, result)`
  (dzyń kasy, płatki, radość Sówki), `ctx.refresh()` i `again()` (tablica od nowa). Brak gotowych —
  `li.farma-empty` „W pralni nie ma gotowych koszy — Bartek zawiezie je, gdy pranie będzie gotowe.”.
- `ui/sheets.js` `board({ wagon })` — na wózku (`wagon: true`) pod zamówieniami dopina `ctx.wagonLaundry?.(again)`;
  `main.js` podaje `wagonLaundry: (again) => laundrySheets.wagonList(again)`.

### 9zzi.3. Rysunek kosza i teksty (`render/art/laundry.js`, `render/laundry.js`, `ui/texts.js`)

- `drawBasket(context, cx, bottom, w, { items, tag, ready, big })` — przy `big` na przedniej ściance różowa wstążka
  `#ff9fb2` (`roundRect` od `cx − 0,45·w`, wysokość `0,09·w`, na `bottom − 0,56·h`) i kokarda z lewej: dwie pętle
  `#ff6f91` (elipsy `0,1·w × 0,065·w`, obrót ∓0,5) i środek `#ffb3c7`. `drawLaundryActors` podaje `big: basket.big`
  dla koszy na ladzie.
- `morningLines` — `laundryBig`: „Wielkie pranie! {short} po festynie przyniosła / przyniósł do pralni 8 obrusów —
  termin 2 dni, zapłata podwójna.” (ikona `laundry`; „przyniosła” dla `FRIEND_SHE` = Flora, Klementyna).

### 9zzi.4. Odgłosy pralni (`scripts/make-audio.mjs`, `config.js`, `main.js`, `ui/laundry.js`)

Pięć nowych efektów (mono 64 kb/s, ziarno z nazwy — reszta plików bez zmian), w `GAME_SOUNDS` Farmy:

| Efekt     | Opis (`label`)                   | Głośność | Synteza                                                                                                                                          |
| --------- | -------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `babelki` | Bąbelki prania (balia i pralka)  | 0,4      | 1 s: 9 bąbelków — sinus 0,05 s z podjazdem ×2,4 (`glide`, krzywa 0,6), pierwszy od razu, reszta w 0,04–0,74 s, wysokość 380–900 Hz; pogłos 0,4   |
| `beben`   | Szum bębna suszarki              | 0,35     | 1,2 s: przyciemniony szum (filtr 1. rzędu 0,06) z wahaniem 2,5 Hz i buczenie 95 Hz, narastanie 0,12 s, wyciszenie 0,35 s, „stuk” 1400 Hz w 0,3 s |
| `psss`    | „Psss” żelazka parowego          | 0,4      | szum 0,35 s (a 0,03, d 0,25, s 0,35, r 0,15) przez górnoprzepustowy 2400 Hz i pasmo 5200 Hz (Q 0,8)                                              |
| `tykanie` | Tykanie sowy-robota (nakręcanie) | 0,45     | 6 tyknięć co 0,12 s (2900 / 2100 Hz na zmianę, harmoniczna 2,7) z kliknięciem szumu w paśmie 4200 Hz, na końcu dzyń sprężynki E7                 |
| `fiu`     | „Fiu” — wiatr porywa skarpetkę   | 0,45     | 0,8 s: gwizd sinus 900 → 2100 Hz (0,18 s) → 1300 Hz (0,27 s) i podmuch — szum w paśmie 1600 Hz (Q 1,2)                                           |

- `main.js` `laundrySound(step, basket)` → `"babelki"` (krok `wash`), `"psss"` (`iron` — minigra albo magiel),
  `"beben"` (`move` i `hang`, gdy kosz trafił do suszarki — `basketPlace(…).machine === "suszarka"`), inaczej `null`;
  `onDone` arkusza pralni: `deliver` — `zakup` (dzyń kasy), płatki i radość; inne kroki — `laundrySound` z głośnością
  0,5 albo „klik” (0,4, ton 1,1). `laundryStep`: w zdarzeniach `sock` (wiatr porwał skarpetkę) — `fiu` (0,5) zamiast
  dzwonka.
- `ui/laundry.js` `robot(id)`: nakręcenie (`action: "wind"`) — `tykanie` (0,5), naprawa — „klik” (0,45, ton 1,4).
- `assets/audio/LICENSES.md`: „64 efekty … odgłosy Pralni pod Bąbelkiem (bąbelki prania, szum bębna suszarki, „psss”
  żelazka parowego, tykanie sowy-robota, „fiu” wiatru, który porywa skarpetkę)”.

### 9zzi.5. Sowi Świat (`state.js`, `main.js`, `shared/meta/*`, `shared/menu/owl-tab.js`)

- `summaryOf(state)`: `washed` (`stats.washed` — wydane kosze), `washBest` (`pralnia.best` — najwięcej koszy w jeden
  dzień), `goldBaskets` (`pralnia.gold` — kosze na ★★★); stary zapis — zera.
- `main.js`: `counters` — `washed` (przyrost do `gains.washed`); `reportProgress` — w zdarzeniu `IDLE` pola
  `baskets: summary.washed` i `goldBaskets: summary.goldBaskets`.
- `shared/meta/academy.js`: zadanie `farma-wash` „Wypierz 2 kosze w Sowiej Farmie” (`farmaWashed`, `delta` 2);
  `academyCalls` Farmy — `farmaWashed` z `gains.washed` (`add`, tylko > 0), `farmaBaskets` i `farmaGoldBaskets`
  (`max`, tylko gdy podane); osiągnięcia `pralnia-pod-babelkiem` „Pralnia pod Bąbelkiem” (`farmaBaskets` 50; 120 XP,
  12 piórek) i `babelkowa-mistrzyni` „Bąbelkowa mistrzyni” (`farmaGoldBaskets` 25; 150 XP, 15 piórek) przed
  `prymuska`; ikonki w `shared/meta/achievement-icons.js` (opis — główne `docs/Documentation.md`).
- `shared/menu/owl-tab.js` `IDLE_SUMMARY.farma`: `["washed", "Wyprane kosze"]`, `["washBest", "Najwięcej koszy
w jeden dzień"]`.
- `shared/meta/guides-data.js` — 14. karta `GUIDES.farma`: `{ id: "pralnia", title: "Pralnia pod Bąbelkiem", sprite:
"sowa-radosc", gesture: "tap" }`, tekst: list Wujka od Rangi 2, odnowienie w Stolarni, kosze rano, „Dalej” (sortowanie
  do trzech koszyków, balia albo pralka, sznurek — „w deszcz i śnieg pranie na sznurku nie schnie — przełóż je do
  suszarki albo poczekaj na pogodę” — albo suszarka, prasowanie, wydanie), Bartek na wózku, gwiazdki i Dziupaki,
  ulepszenia w Warsztacie, Stolarni (z dłuższym sznurkiem) i Kuźni; wskazówka „Dzień po festynie gospodarz przynosi
  Wielkie pranie — 8 obrusów za podwójną zapłatę.”.

### 9zzi.6. Gracz-symulator z pralnią (`sim/bot.js`, `scripts/farma-symulacja.mjs`)

- `LAUNDRY_PRIORITY` — `PRIORITY` z pralnią: `PRIORITY[0..14]` (do Kuchni włącznie), `pralnia`, `pralka`,
  `PRIORITY[15]`, `suszarka`, `lada`, reszta `PRIORITY`, na końcu `sznurek`, `szyld`, `pralka`, `pralki`, `lada`.
  `planned` bierze ją przy `laundryMode` (opcja `laundry`).
- `LAUNDRY_SECONDS = 150` (sekundy gry dziennie w pralni), `LAUNDRY_STEP = 5`. `doLaundry(state)` — w otwartej
  pralni co 5 s każdy kosz robi swój krok `nextStep`: `sort` (z ziarnem `bot:<ziarno>:<dzień>:pralnia` — co trzeci kosz
  z jednym błędem), `wash`, `hang` (suszarka, gdy wolna, inaczej sznurek), `move`, `iron`, `mend`, `sock`
  (`catchSock`), `deliver` (do dziennika: `laundry` — zapłata, `baskets`, `gold` — ★★★); potem `laundryTick(5)`. Co
  zostanie w maszynach, kończy noc.
- `buyUpgrades` — Dziupaki wydane na `pralnia`, `pralka`, `pralki`, `suszarka`, `lada`, `szyld`, `sznurek` idą do
  `journal.laundrySpent`. `playDay(…, { laundry })` — z kuchnią; `doLaundry` po zamówieniach, przed sprzedażą.
  `simulate(…, { laundry })` — kamień milowy `pralnia` (dzień, którego rano pralnia stoi), dziennik dnia z polami
  `laundry`, `baskets`, `gold`, `laundrySpent`.
- `node scripts/farma-symulacja.mjs <dni> <farmy> pralnia` — każda farma gra z pralnią i drugi raz z samą kuchnią;
  wiersz farmy: kosze (★★★), zapłata, wydatki na pralnię, poziomy urządzeń, Dziupaki z pralnią i bez; tabela okresów
  po 56 dni: zarobek farmy na dzień (z samą kuchnią), zapłata za kosze na dzień, udział pralni, kosze na dzień.
- Wynik (2026-12-15, 224 dni, 4 farmy): pralnia otwiera się 76.–101. dnia (mediana 82; czeka na list Wujka i Kuchnię
  w kolejce), dni 57–112 — 102–365 Dziupaków dziennie (6–18%, 1–2 kosze), dni 113–168 — 762–889 (19–27%, 4–5
  koszy), dni 169–224 — 890–931 (21–24%, 5 koszy); ok. 290–350 koszy na ★★★ w 224 dni. Cel z Analizy 10 (15–25% po
  otwarciu) — spełniony.

### 9zzi.7. Testy

- `tests/unit/farma-pralnia-swiat.test.mjs` (nowy, 10 testów): gospodarze Wielkiego prania i dni po festynie, kosz
  rano (8 obrusów, termin, prasowanie, raz dziennie, te same rzeczy z ziarnem), pełna lada i zamknięta pralnia,
  zapłata × 2, `basketTitle`, `deliverText` (lada i wózek), Poranek („przyniosła / przyniósł”), `summaryOf`, Akademia
  (zadanie, metryki, osiągnięcia z ikonkami, zdobycie przy progu), Rekordy i 14. karta, odgłosy w `GAME_SOUNDS`,
  manifeście i licencjach, gracz-symulator z pralnią (kolejka, otwarcie, kosze na dzień, udział 10–35%).
- Zmienione liczby w testach: 34 osiągnięcia, 14 kart Farmy (`farma-akademia`, `farma-kuchnia-swiat`,
  `farma-rosliny-swiat`, `farma-zagroda`, `academy`, `meta`; e2e `menu.spec.js` — „0 / 34”, 24 / 11 animacji gestów,
  `farma-kuchnia.spec.js` — 14 kart).
- `tests/e2e/telefon/farma-pralnia.spec.js` — nowy test PR7: festyn lata (38. dzień), sen → Poranek „Wielkie pranie!
  Henio…”, kosz `big` pierwszy na ladzie, sortowanie 8 obrusów, balia, sznurek, magiel, wózek Bartka (10 kwiatków) —
  wiersz kosza i „Bartek zawiezie!”, dymek „Bartek zawiózł Wielkie pranie Henia … Wielkie pranie × 2”, pusta lista,
  zapłata, `stats.washed` 1, `pralnia.best` 1.

### 9zzi.8. Atlas grafik Pralni (osobny commit — `Uzyte_Grafiki/`)

- Nowy dział **`farma-pralnia`** „Sowia Farma — Pralnia pod Bąbelkiem” (`Uzyte_Grafiki/sekcje/farma-pralnia.js`,
  zakres 16000–16499, po dziale Zagrody w `SECTIONS`), numery 16000–16073. Fasady zabitej deskami z kartką „Wkrótce
  otwarcie” nie ma w atlasie (grafika tymczasowa, zasada z rozdz. 9zzc).
  - „Pralnia na ulicy” — wycinek ulicy (`farmaScene` ze sceną `TOWN`, środek `LAUNDRY.x + 2,5` × 2,7, 5,2 × 5,4
    kafelka, `farmState({ pralnia: 1 })`): fasada odnowiona i z szyldem z bąbelkiem (`szyld: 1`).
  - „Wnętrze pralni” — sceny prawdziwym rendererem (`laundryScene(levels, { lines })` ze stanu, `laundryFarm(levels,
change, { weather, day, second })`: Kuchnia, odnowiona pralnia, pusty stan `emptyLaundry()` dopasowany przez
    `laundryOf`, potem kosze `basket(id, who, items, extra)` i miejsca maszyn `put(laundry, machine, index, id, left)`
    zgodne z etapem kosza — pralka: `pranie` / `mokre`, sznurek i suszarka: `suszenie`; `left: null` — sznurek w deszcz
    i śnieg): cała pralnia na start (22 × 9, Sówka przy drzwiach; balia w trakcie prania, kosze na ladzie, pranie na
    sznurku), sam sklep (14,6 × 9) w połowie rozbudowy (Szybkie pralki, Suszarka bębnowa, Większa lada, maszyna,
    żelazko parowe; kosz po terminie, gotowy, mokre pranie) i w pełni rozbudowany (`ALL_LEVELS` — trzy Tęczowe pralki,
    Szafa suszarnicza, Lada z półkami z Wielkim praniem, magiel, trzy sowy-roboty: Trybik nakręcony, Zębatka zacięta
    `jam: 1`, Śrubka śpi), ściana z drzwiami tarasowymi (środek 14,4 × 4,9, 5,2 × 5,6 kafelka), podwórko (środek
    17,9 × 4,7, 8,2 × 6,4 kafelka; `yardFarm(weather, day, extra)`) w słońcu z dwoma najdłuższymi sznurkami, w deszczu
    i w śniegu (zima — `DAY.zima`) i porwana skarpetka (`pralnia.sock` na kafelku (19, 7), wiatr).
  - „Rzeczy do prania” — 14 rzeczy z `CLOTHES_IDS` (`drawClothing` w kafelku 100 px na tle podłogi `#eefaf5`, opisy
    `CLOTHES_WHAT` i kolor prania), mokre pranie (`wet`) i jedna skarpetka (`single`, na trawie `#a6dc86`).
  - „Kosze” — `drawBasket` z karteczką na czas `#c8f0c0`, termin dziś `#fff1a8` i po terminie `#ffc2d1`, gotowy
    (`ready` i `readyBadge`) i Wielkie pranie (`big`).
  - „Urządzenia i znaczki w pralni” — balia (`drawTub`, sucha i w trakcie prania), Bąbelkowa pralka w trakcie prania
    (`drawWasher` 3), deska z żelazkiem z duszą i parowym (`drawIroningBoard`), „gotowe”, kółko postępu (65%), bańka
    mydlana, każda sowa-robot śpiąca i zacięta (`drawRobot`, `mode`; nazwa „zacięta” dla `she`).
  - „Minigra prasowania” — płótno 3 × 2,1 jak w `ui/laundry-games.js` (różowy pokrowiec `#ffd1e3` w białe kropki,
    koszula, 5 stałych zagnieceń `drawCrease` — część po jednym przejściu, żelazko z duszą i parowe z parą).
  - „Ikony urządzeń pralni” — 19 ikon `sprzet:<id>` z malarza przedmiotów (`paintLaundryGear`: pralka 1–4, pralki,
    suszarka 1–2, maszyna, lada 1–2, szyld, sznurek 1–2, żelazko, żelazko parowe, magiel, trzy roboty; nazwy z
    `WASHERS`, `DRYERS`, `UPGRADES.lada` / `UPGRADES.sznurek`, `IRONS`, `ROBOTS`) i szpulka nici (`nici`).
  - „Ikonki pralni” — rysowane ikonki SVG (`laundryIcon` z mapy i Poranka, `sortBinIcon` — białe, kolorowe,
    delikatne, `wishIcon` — prasowanie, zapach, cerowanie).
- `Uzyte_Grafiki/sekcje/dziupla.js`, `ACHIEVEMENT_WHAT` — opisy ikonek „Pralnia pod Bąbelkiem” i „Bąbelkowa
  mistrzyni” (2188–2189); ikonka Drugiego sznurka z Sowiego Butiku (`dziupla:butik:farma:drugi-sznurek`) ma numer
  2187 od uwag z 2026-12-15.
- Razem w atlasie 1996 grafik.

## 9zzj. Bronie na wyprawę za Dziupaki (punkt 6.13, 2026-12-20)

Prośba właściciela (N14 w `Analizy/UWAGI_WLASCICIELA.md`): każda klasa ma mieć co najmniej jedną broń premium kupowaną
za **Dziupaki**, z ograniczoną liczbą użyć, nieco lepszą od zwykłej i z innym działaniem (np. trafia wskazanego wroga
i dodatkowo najbliższego albo ma niewielki atak obszarowy). Propozycja (punkt 6.13 w `Analizy/STAN_PRAC.md`) przyjęta
2026-12-20 („Akceptuję Twoje propozycje dotyczące broni premium.”), a rysunki — bez obrazka do akceptacji: „Bronie
akceptuję w ciemno. Najwyżej potem będziemy modyfikować.” To **trzeci rodzaj broni**: zużywalny jak Kapeć (licznik
użyć), ale za Dziupaki, słabszy od rzeczy za Wypluffki i z ciekawszym działaniem.

### 9zzj.1. Katalog (`data/mine.js`)

- Komentarz `GEAR` dopisuje pola `uses` i `dziupaki` (broń z półki „Bronie na wyprawę” — paczka użyć) oraz `effect`
  (drugie trafienie). Sześć wpisów stoi w `GEAR` tuż przed `reka:tarcza-lisc`; każdy ma `slot: "bron"`, `uses: 40`,
  `dziupaki: 200`, `joke` (żart w Kuźni) i `gone` (pożegnanie po ostatnim użyciu); **bez** `price`, `premium`
  i `power` (siła z `strength`):

  | id                | kind         | name                       | klasa | zasięg | inne                  | strength | effect       | side |
  | ----------------- | ------------ | -------------------------- | ----- | ------ | --------------------- | -------- | ------------ | ---- |
  | `bron:walek`      | `walek`      | Wałek do ciasta Klementyny | `W`   | 1      | —                     | 1.3      | `luk`        | 0.7  |
  | `bron:bankownica` | `bankownica` | Różdżka-bańkownica         | `C`   | 4      | `ranged`              | 1.3      | `ochlapanie` | 0.5  |
  | `bron:sznurek`    | `sznurek`    | Sznurek od prania          | `P`   | 2      | `pull: 3`             | 1.25     | `petla`      | 1    |
  | `bron:brokat`     | `brokat`     | Pistolet na brokat         | `A`   | 4      | `ranged`, `radius: 1` | 1.2      | `kolko`      | 0.6  |
  | `bron:popcorn`    | `popcorn`    | Armatka na popcorn         | `R`   | 3      | `ranged`, `extra: 2`  | 1.3      | `ziarenka`   | 0.4  |
  | `bron:shuriken`   | `shuriken`   | Shuriken z liścia Monstery | `O`   | 3      | `ranged`              | 1.25     | `bumerang`   | 0.6  |

  Żarty (`joke`): Wałek — „Klementyna pożycza, ale prosi o zwrot przed pieczeniem.”; Bańkownica — „Z Pralni pod
  Bąbelkiem. Pachnie lawendą. Ćmy — mniej.”; Sznurek — „Z Pralni pod Bąbelkiem. Klamerki policzone.”; Brokat —
  „Brokat znajdziesz w piórach jeszcze przez tydzień.”; Popcorn — „Ćmy uwielbiają popcorn — dlatego tak się dziwią.”;
  Shuriken — „Liść odrośnie. Godność ćmy — niekoniecznie.” Pożegnania (`gone`): „Wałek wrócił do Klementyny — akurat
  na pieczenie.”, „Płyn do baniek się skończył — różdżka wróciła do Pralni pod Bąbelkiem.”, „Sznurek wrócił na
  podwórko Pralni — klamerki policzone, wszystkie są.”, „Brokat się skończył. W piórach zostanie jeszcze przez
  tydzień.”, „Popcorn się skończył — ćmy liczyły na dokładkę.”, „Liść Monstery zwiędł — ale w doniczce już rośnie
  nowy.”

- Po `START_GEAR`: **`PACK_GEAR`** — `GEAR_IDS` z `uses > 0` (kolejność jak w tabeli), **`USES_MAX = 400`** (najwięcej
  użyć jednej broni) i **`EFFECT_TEXTS`** (opis drugiego trafienia do Kuźni): `luk` — „zamach łukiem — dostają też ćmy
  tuż obok celu”, `ochlapanie` — „bańka pęka i ochlapuje najbliższą ćmę”, `petla` — „smaga cel i najbliższą ćmę obok,
  przyciąga obie”, `kolko` — „brokat wybucha kółkiem wokół celu”, `ziarenka` — „kula w cel, dwa ziarenka w najbliższe
  ćmy”, `bumerang` — „liść wraca jak bumerang przez najbliższą ćmę”.
- `config.js`: **`usesText(count)`** — „1 użycie”, „3 użycia”, „40 użyć” (`plural`); powody odmowy
  `bronie-zamkniete` — „Bronie na wyprawę Bogna pokaże, gdy wykujesz u niej pierwszą broń.” i `uzycia-pelne` — „Tej
  broni masz już pełny zapas użyć — najpierw część zużyj w kopalni.”

### 9zzj.2. Zapis i logika (`sim/mine.js`)

- **Nowe pole zapisu `mine.uses`** (`{ [id]: liczba użyć }`, w `defaultMine` — `{}`), tylko dopisane: stary zapis bez
  pola wczytuje się jako `{}`. `normalizeUses(raw)` = `normalizeCounts(raw)` (dodatnie liczby całkowite), a znane
  bronie za Dziupaki — najwyżej `USES_MAX`; nieznane klucze zostają („nic nie ginie”). `normalizeMine` woła ją dla
  `uses`.
- **`owns(mine, id)`**: rzecz za Wypluffki — `mine.premium[id] > 0`; broń za Dziupaki — `usesLeft(mine, id) > 0`;
  reszta — `mine.stash[id] > 0`. **`usesLeft(mine, id)`** — `mine.uses?.[id] || 0` dla broni z `uses`, inaczej 0.
  `bestWeapon` i `forgedPower` liczą tylko `mine.stash`, więc broń za Dziupaki nigdy nie jest „zwykłą bronią” po
  zużyciu i nie podnosi siły innych broni.
- **`heroStats`** — siła `forgedPower × strength` (jak Packa i Kapeć; klasy premium — najlepsza broń z Kuźni dowolnej
  klasy); zasięg +1 z Iskierką „Większa armatka” także dla `popcorn`; nowe pola: `effect` (`weapon.effect || null`),
  `side` (`weapon.side || 0`), `burst` (`weapon.radius || 0` — promień kółka brokatu), `extra` (`weapon.extra || 0` —
  ziarenka popcornu); `shot` = `kind` broni z dystansu (wygląd pocisku), `pull` jak przy biczu.
- **`spendHit(state)`** obsługuje też bronie z `uses`: licznik `mine.uses` (dla `premium: "hits"` — dalej
  `mine.premium`) −1, przy 0 klucz usunięty, `warn` przy `HIT_WARN = 3`, po ostatnim `run.loadout.bron` =
  `bestWeapon(mine, run.cls)` (i w zestawie klasy, jeśli tam była ta broń) → `{ ok, id, left, warn, usedUp, weapon }`.
  Każdy atak (cios, strzał) to jedno użycie — drugie trafienie nic nie dolicza. `startRun` zdejmuje broń bez użyć
  (przez `owns`), `equip` bez użyć → `brak-przedmiotu`, cudza klasa → `inna-klasa`.

### 9zzj.3. Walka (`sim/combat.js`)

- Stałe w `COMBAT`: `arc: 1.25` (łuk Wałka — ćmy do 1,25 kafelka od celu), `loop: 1.6` (pętla Sznurka — najbliższa
  ćma do 1,6 od celu), `tug: 0.8` (podciągnięcie Sznurkiem), `hop: 3` (pociski-dzieci lecą do ćm do 3 kafelków od
  trafionej), `ring: 0.35` (zapas kółka brokatu ponad `stats.burst`), `swingTime: 0.3` (zamach widać przez 0,3 s).
- `createCombat` — pole **`swing: null`**: zamach Wałka albo Sznurka `{ look, left, x, y (cel), ox, oy (Sówka), x2, y2
(druga ćma Sznurka albo null) }`; `stepCombat` odlicza `left` i zeruje pole (tylko do rysowania).
- **`nearestFoes(combat, x, y, radius, count, skip)`** — przeciwnicy w walce, nie pod ziemią, bez indeksów z `skip`,
  bliżej niż `radius`, posortowani od najbliższego, najwyżej `count`.
- **`owlAttack(combat, index, owl, stats, { isFloor })`** (nowy czwarty argument — `main.js` podaje `mineFloor`):
  pocisk z dystansu ma dodatkowo `effect`, `side`, `burst`, `extra` ze `stats`; z bliska po ciosie w cel —
  **`sideHits`**:
  - `luk` (Wałek): każda ćma z `nearestFoes(cel, arc)` **przed Sówką** (iloczyn skalarny wektora Sówka→ćma i Sówka→cel
    > 0) dostaje `damage × side`; `swing` z `look: "walek"`.
  - `petla` (Sznurek): najbliższa ćma do `loop` od celu dostaje `damage × side`; `swing` z `look: "sznurek"` (i x2, y2
    drugiej ćmy); potem cel i druga ćma **podciągnięte do Sówki** — `tugToward(foe, owl, isFloor)`: krok
    `min(tug, odległość − keep)` przez `moveToward` (nie w ścianę, nie bliżej niż `keep`); boss się nie daje.
- W pętli gwiazdek `stepCombat`: pocisk z `harmless` (liść wracający do Sówki) nikogo nie trafia; po pierwszym
  trafieniu pocisku z `effect` — **`starEffect(combat, star, foe, owl, born, events)`** (raz na pocisk — `effect`
  zerowane): zdarzenie **`{ type: "burst", look, x, y }`** (`EFFECT_BURST`: `ochlapanie` → `piana`, `ziarenka` →
  `popcorn`, `kolko` → `brokat`), potem:
  - `kolko`: każda inna ćma do `burst + ring` od trafionej — `damage × side` (z dystansu — pancerz działa);
  - `ochlapanie` / `bumerang`: jeden pocisk-dziecko do najbliższej ćmy do `hop`; `ziarenka` — `extra` pocisków do
    `extra` najbliższych (`CHILD_LOOK`: `piana`, `shuriken`, `ziarenko`);
  - `bumerang` bez celu — liść wraca do Sówki: pocisk `harmless: true`, `damage: 0`, w stronę (`owl.x`, `owl.y − 0.2`).
    Pociski-dzieci robi `shot(x, y, tx, ty, damage, look, hit)`: kierunek do celu, `left` = odległość + 0,6, `pierce: 1`,
    bez odbić, `hit` — kopia listy trafionych (już trafionej ćmy nie trafią), `effect: null`. Zbierane w `born`
    i dopisywane po pętli (lecą od następnego kroku).

### 9zzj.4. Kuźnia (`sim/forge.js`, `ui/forge-sheets.js`)

- `sim/forge.js`: **`packsOpen(state)`** — Sówka ma w Skrzyni górniczej jakąkolwiek broń z `FORGE_GEAR` (bronie
  startowe się nie liczą). **`packCost(id, state)`** — `{ money: dziupaki }` ze zniżką Bogny (`withDiscount` — z `full`)
  albo null. `packLocked(mine, id)` — broń klasy premium, gdy nie ma użyć ani wypraw tą klasą (`classRuns ≤ 0`).
  **`buyPack(state, id)`**: Kuźnia zamknięta → `kuznia-zamknieta`; nie broń za Dziupaki → `zablokowane`; półka
  zamknięta → `bronie-zamkniete`; `packLocked` → `klasa-w-butiku`; `użycia + uses > USES_MAX` → `uzycia-pelne`; za mało
  Dziupaków → `za-malo-dziupakow`; inaczej `payForge` (z `stats.spent`), `mine.uses[id] += uses` → `{ ok, id, name,
count, left }`. `forgeOffers(state).packs` = `{ open, list: [{ id, cls, cost, count, left, locked, full, money }] }`
  (`full` — następna paczka przekroczy `USES_MAX`, `money` — czy starczy Dziupaków).
- `ui/forge-sheets.js`: po herbatce grupa **„Bronie na wyprawę”** (`data-forge-group="bronie-wyprawa"`, siódma grupa
  arkusza — razem z „Kilof”, „Na wyprawę”, trzema klasami i amuletami). Przed pierwszą bronią — tylko notka
  `li.farma-note.farma-forge-packs-note` z tekstem `bronie-zamkniete` (`data-forge-packs="zamkniete"`). Potem sześć
  wierszy (`row`): ikona broni, nazwa, opis „Tylko dla … · `gearEffect` · „żart”” i koszt „200 Dziupaków · 40 użyć”
  (z „ · masz N użyć” i „ (pełny zapas)”), przy zablokowanej — tekst `klasa-w-butiku`; na czerwono (`is-short`), gdy
  brakuje Dziupaków; przycisk „Kup” / „Dokup” (`data-forge-pack`, wyłączony przy `locked` albo `full`). Po zakupie:
  „<nazwa>: <usesText(left)> — broń czeka w Skrzyni górniczej.”, dźwięk `zakup`, arkusz od nowa w tym samym
  miejscu listy.
- **`gearEffect(id)`** dla broni z `uses` zaczyna od „o N% mocniejsza od najlepszej broni z Kuźni” (`strength − 1`
  jako procent) i kończy tekstem z `EFFECT_TEXTS` (np. „o 30% mocniejsza od najlepszej broni z Kuźni · zasięg 1 ·
  zamach łukiem — dostają też ćmy tuż obok celu”).

### 9zzj.5. Przedsionek i gra (`ui/mine-sheets.js`, `main.js`, `render/world.js`)

- `ui/mine-sheets.js`: `premiumLeft(id, count)` — broń za Dziupaki: `usesText`; wiersz broni w zestawie klasy:
  „Broń · <usesText>” (dla broni z `uses`); wybór broni (`pickFor`) — przy broni „N użyć” (`usesLeft`).
- `main.js` — `tryAttack` po ataku woła `spendHit`: „<nazwa>: zostały 3 użycia.” (Kapeć — „rzuty”, Packa —
  „uderzenia”), po ostatnim użyciu broni za Dziupaki — „<gone> W łapce znów <broń>.” (inne — „… się zużył(a) — w
  łapce znów …”). `handleFight`: zdarzenie `burst` → `renderer.burst(look, x − 0.5, y − 0.5)` i dźwięk `puf`
  (głośność 0,3, wysokość 1,4). Hak testowy `mineGive(id, count)` — broń za Dziupaki dolicza `mine.uses[id]`.
- `render/world.js` — presety cząsteczek: `piana` (9 sztuk `#e8f6ff`, prędkość 1,8, `fall −1` — bańki się
  unoszą, promień 0,08), `popcorn` (8 sztuk `#fff3c4`, 2,8, `fall 6`, 0,07) i `brokat` (po 5 drobinek w kolorach
  `#ff9fb2`, `#f4c542`, `#b48ce0`, `#ffffff`: prędkość 3,4, `fall 0.8`, promień 0,05, czas 1,1 s).

### 9zzj.6. Rysunki (`render/art/outfits.js`, `render/art/mine.js`, `render/mine.js`)

- `weaponArt` (układ Sówki 128 × 128, początek w (106, 92), kontur `INK #3b2f4a`, `W = 4`):
  - `walek` — obrót −0,5; dwie rączki `#a8743f` (prostokąty x ±3: y −2…12 i −52…−40, kontur 3), wałek `#f2d3a6`
    (x ±9, y −2…−40), biały połysk (kreska x −4,5, y −6…−36, `rgba(255,255,255,0.85)`, 2,5) i trzy obłoczki mąki
    `#fffaf2` (kontur 1,5) w (14, −18) r 3,5, (17, −29) r 2,5, (13, −38) r 2.
  - `bankownica` — obrót −0,45; trzonek `#b48ce0` (x ±2,5, y 12…−26, kontur 3), kółko z błonką r 11 w (0, −37)
    `rgba(200,240,255,0.6)` (kontur 3) z połyskiem (−3,5, −41) 3,5 × 2; bańki r 5,5 w (17, −48) z połyskiem i r 3,5
    w (23, −34) (kontur 2).
  - `sznurek` — te same pętle co bicz (elipsy 12 × 9 i 9 × 7, końcówka), kontur 7 `INK` i sznurek 3,5 `#f5ecd7`;
    klamerki 5 × 12 (kontur 2,5): różowa `#ff9fb2` w (6, −22) obrót 0,3 i błękitna `#7fc8f0` w (−15, −6) obrót −0,4.
  - `brokat` — obrót −0,5; rączka `#b48ce0`, korpus — owal 9 × 14 w (0, −12) `#ffd6ec`, złoty dzióbek `#f4c542`
    (−3,5…3,5 przy y −25, −2…2 przy y −34, kontur 2,5), połysk, cztery gwiazdki r 4,5 (kontur 1,5): `#f4c542`
    (−9, −42), `#ff9ccf` (6, −46), `#b48ce0` (11, −36), `#7fe3ff` (−1, −52).
  - `popcorn` — obrót −0,6; lufa `#fff6e3` (jak armatka: 7 / 9 szerokości, y 6…−30), dwa czerwone paski `#e8465a`
    (x ±3,5 → ±4,4, szer. 3), czerwony rant (owal 11 × 4 w (0, −30)), kółko `#a8743f` r 8 w (0, 10) z piastą
    `#3b2a22`, trzy ziarna popcornu `#fffaf0` 4,5 × 4 (kontur 2) w (−7, −40), (3, −45), (9, −37) ze złotym środkiem
    r 1,5.
  - `shuriken` — przesunięcie (0, −18), obrót 0,3; czteroramienna gwiazdka (8 wierzchołków co 45°, promienie 19 i 9)
    `#3fae6a`, kontur `W`; środek r 4,5 `#2f8f5a` (kontur 2,5), cztery dziurki jak w liściu Monstery `#c8f5ea`
    (2 × 1,3 w odległości 11), połysk (−6, −8) 3 × 1,6. Ikona w Skrzyni i Kuźni — `paintGearIcon` (ten sam rysunek).
- `render/art/mine.js` — `drawStarShot`: smugi `bankownica` / `piana` `#e8f6ff`, `brokat` `#ffd6ec`, `popcorn` /
  `ziarenko` `#fff3c4`, `shuriken` `#c8f5ea`; pociski: **bańka** (`bankownica` r 0,14, `piana` r 0,09):
  `rgba(#c8f0ff, 0.55)` z konturem 0,5 `LINE`, różowy łuk tęczy (r × 0,72, od 0,2 do 1,6 rad, `rgba(#ff9ccf, 0.7)`)
  i połysk; **brokat**: różowa kulka r 0,1 `#ff9fb2` z połyskiem i cztery czteroramienne drobinki r 0,05 (`#f4c542`,
  `#b48ce0`, `#ffffff`, `#7fe3ff`) krążące w odległości 0,19 (`spin`); **popcorn** — trzy kremowe kłębuszki
  `#fffaf0` 0,08 × 0,075 wokół środka (0,06) i złoty środek r 0,035; `ziarenko` — dwa, × 0,6; **shuriken** —
  czteroramienna gwiazdka r 0,18 (środek 0,38) `#3fae6a` obracana `spin`, środek r 0,045 `#2f8f5a`, cztery dziurki
  `#c8f5ea` r 0,018.
- **`drawSwing(context, swing, alpha)`** (`render/art/mine.js`): środek Sówki (`ox`, `oy − 0.2`). Wałek — łuk o
  promieniu `max(0.6, odległość do celu)` od kąta celu −0,8 do +0,8 rad: cień `rgba(INK, 0.35)` szer. 0,16, potem
  biel `#fffaf2` szer. 0,1; trzy obłoczki mąki 0,07 × 0,06 tuż za łukiem (kąty −0,6, 0, 0,6). Sznurek — krzywa
  (środek obniżony o 0,25) od Sówki do celu (i do drugiej ćmy): kontur `INK` 0,11 i sznurek `#f5ecd7` 0,06,
  na każdej klamerka 0,07 × 0,16 (`roundRect`, obrót 0,3): różowa `#ff9fb2`, druga błękitna `#7fc8f0`.
- `render/mine.js` — `drawMineEffects` rysuje najpierw `drawSwing(fight.swing, left / COMBAT.swingTime)`, potem
  Orbitę i Deszczyk.

### 9zzj.7. Strojenie (symulator)

Gracz-symulator kopalni (`scripts/farma-kopalnia-symulacja.mjs`, prosty model wymiany ciosów) robi na wyprawę ok.
30–160 ataków (mediana ok. 70), a kopalnia daje ok. 200 Dziupaków na wyprawę. Paczka **40 użyć za 200 Dziupaków**
starcza więc na mniej więcej pół wyprawy i kosztuje tyle, co jedna wyprawa przynosi — broń jest przyjemnością, nie
sposobem na zarobek. Porównanie 30 dni × 6 farm (przed każdą wyprawą 40 użyć broni swojej klasy, każde uderzenie zużywa
jedno; model nie liczy drugiego trafienia): mediana najgłębszego poziomu bez zmian (Poszukiwaczka 16 → 17), udział
kopalni w dochodzie +1 punkt procentowy w każdej klasie. Bronie są więc „nieco lepsze”, nie „wygrywają same” —
siła mieści się między najlepszą bronią z Kuźni (× 1) a Kapciem i Packą za Wypluffki (× 2,5 i × 3).

### 9zzj.8. Testy

- `tests/unit/farma-bronie-dziupaki.test.mjs` (8 testów): katalog (po jednej broni dla każdej klasy, 40 użyć za
  200 Dziupaków, siła 1–1,3, bez `price` / `premium` / `power`, nie w `FORGE_GEAR`, żarty, `EFFECT_TEXTS`, `onlyFor`,
  `usesText`, `gearEffect`, powody odmowy); zapis (`uses` w `defaultMine`, stary zapis bez pola, liczby w granicach,
  `USES_MAX`, nieznane klucze zostają); użycia (`owns`, `equip`, siła × 1,3 srebrnego miecza, pola `effect` / `side`,
  `spendHit` z ostrzeżeniem i powrotem do srebrnego miecza, `bestWeapon`, popcorn z Iskierką „Większa armatka”, brokat
  bez użyć — broń startowa); Wałek (łuk przed Sówką × 0,7, nie za Sówką, zamach gaśnie); Sznurek (cel i druga ćma,
  podciągnięcie o `tug`, nie bliżej niż `keep`, bez drugiej ćmy, boss się nie daje); brokat (kółko, chmurka, raz na
  pocisk); bańka, popcorn i shuriken (pociski-dzieci, liść wraca bez obrażeń); Kuźnia (zamknięta, półka od pierwszej
  wykutej broni — startowa się nie liczy, cena, dokupienie, klasa premium bez wypraw, `USES_MAX`, za mało Dziupaków,
  broń nie w `stash`).
- `farma-kopalnia` — lista broni z pociskiem w locie o `bankownica`, `brokat`, `popcorn`, `shuriken`.
- E2E `farma-kopalnia.spec.js`: „Kuźnia K6…” — 7 grup, notka przed pierwszą bronią, po Miedzianym mieczu sześć
  wierszy, Różdżka-bańkownica („Tylko dla Czarodziejki”, opis, „200 Dziupaków · 40 użyć”, „Kup” → „masz 40 użyć”
  i „Dokup”, −200 Dziupaków), wyłączony Pistolet na brokat z „w Sowim Butiku”; nowy „bronie za Dziupaki 6.13…” —
  1 użycie Bańkownicy w wyborze broni i w zestawie („Broń · 1 użycie”), rzut w ćmę zużywa ostatnie, w łapce
  i w zestawie znów Różdżka z gałązki, komunikat „Płyn do baniek się skończył…”.

### 9zzj.9. Odstępstwa od propozycji

- Bez obrazka do akceptacji — decyzja właściciela z 2026-12-20 („Bronie akceptuję w ciemno. Najwyżej potem będziemy
  modyfikować.”); rysunki są od razu w grze i w atlasie (rozdz. 9zzj.10).
- Paczka **40 użyć** zamiast proponowanych 25 (propozycja: „dokładne liczby ustawię symulatorem”): 25 użyć to tylko
  ok. ⅓ mediany wyprawy, więc paczka kończyłaby się zanim gracz zdąży poczuć broń.
- Drugie trafienie Sznurka ma w kodzie nazwę `petla` (nie `lasso`), bo `lasso` to już Iskierka wyprawy (przyciąganie
  łupów z 4 kafelków).
- Shuriken: liść leci od celu do najbliższej ćmy (× 0,6); bez niej wraca do Sówki bez obrażeń (rysunek bumerangu) —
  prościej niż lot „tam i z powrotem przez ćmę”, a działa tak samo.

### 9zzj.10. Atlas grafik (`Uzyte_Grafiki/sekcje/farma-stroje.js`, `Uzyte_Grafiki/sekcje/farma-kopalnia.js`)

- `farma-stroje.js`: `WEAPON_TEXT` — opisy sześciu broni (co przedstawia rysunek), `gearWhen` — dla broni z `uses`:
  „Z Kuźni Kozy Bogny, półka „Bronie na wyprawę” — 40 użyć za 200 Dziupaków. Klasa: … Ikona w Skrzyni górniczej
  i w Kuźni; ten sam rysunek Sówka nosi na wyprawie.” Karty powstają same z `GEAR` (`gearOf("bron")`): ID 14060–14065
  (`farma:wyprawa:rzecz:bron:walek` … `bron:shuriken`).
- `farma-kopalnia.js`: `SHOTS` — sześć nowych pocisków (`drawStarShot` z `look`): `bankownica` 13133, `piana` 13134,
  `brokat` 13135, `popcorn` 13136, `ziarenko` 13137, `shuriken` 13138; `EFFECTS` — `zamach-walek` 13139 i
  `zamach-sznurek` 13140 (`drawSwing` z ustawionym celem, Sówką i — dla Sznurka — drugą ćmą).
- Numery nadał `node scripts/atlas-id.mjs`. Razem w atlasie 2010 grafik.

## 10. Style (`style.css`)

- Gniazdko (F12): `.farma-shop-group` (nagłówek grupy ozdób: margines 8 px u góry, pogrubiony, bez kropki listy;
  od K6 także grupy Kuźni).
- Kuźnia (K6): `.farma-forge-cost.is-short` — koszt, na który Sówki nie stać: `#c2334a`, `opacity: 1`.
- Pralnia (PR4, rozdz. 9zze.5): `.farma-wish`, minigra sortowania (`.farma-sort…`, potrząśnięcie `farma-sort-shake`
  bez ruchu przy „Mniej ruchu”), płótno prasowania `.farma-iron-canvas` (10 : 7, `touch-action: none`).
- Pralnia (PR3, rozdz. 9zzd.6): `.farma-clothes` (znaczek rzeczy w koszu, tło `#e3f4fb`), `.farma-basket-due.is-late`
  (termin po czasie: `#c2334a`, pogrubiony, `opacity: 1`); karty koszy korzystają z klas Kuchni (`.farma-recipe`,
  `.farma-ingredient`, arkusz `is-kitchen`).
- „Fruuu” w skrzyni (2026-12-06, rozdz. 9o): `.farma-item .farma-discard-button` (`padding-inline: 8px`, tekst
  `#c2334a`), `.farma-discard-row` (siatka `auto minmax(0, 1fr)`, odstęp 10 px, środek w pionie, margines 8 px pod
  spodem), `.farma-discard-question` (18 px, pogrubiony, `overflow-wrap: anywhere`, bez marginesu),
  `.farma-sheet [data-discard-confirm]` (tekst `#c2334a`).
- Pasek walki (K4): `.farma-mine-bar` (siatka: 3 × 0–64 px i reszta min. 64 px — mieści się też w wąskiej kolumnie przy telefonie
  poziomo; `[hidden]` — brak), `.farma-mine-potion` (56 px
  wysokości, zaokrąglenie 16 px, białe tło 0,9; nieaktywny — 0,45; liczba `b` w prawym dolnym rogu, 13 px),
  `.farma-mine-ability` (64 × 64 px, koło: środek `#fff3c4`, pierścień `conic-gradient` — ciemny łuk `--cd × 360°`, reszta
  `#f4c542`; 30 px; nieaktywny — 0,6).
- Kopalnia (K3): `.farma[data-scene="kopalnia"]` chowa `.farma-day-button`, `.farma-money`, `.farma-map-button`;
  `.farma-mine-hud` (flex, `grid-column: 2 / 5`, odstęp 4 px; `[hidden]` — brak), `.farma-mine-up` (48 × 48 px, 22 px,
  pogrubione), `.farma-mine-hearts` (`#e8465a`, 15 px, odstęp liter 1 px, bez zawijania; pusty — ukryty; od P9 rysowane serduszka 1,1 em),
  `.farma-mine-level` i `.farma-mine-loot` (15 px, pogrubione). Arkusze: `.farma-mine-classes` (siatka 3 kolumn,
  odstęp 6 px), `.farma-mine-class` (min. 96 px wysokości, ramka 3 px przezroczysta, zaokrąglenie 16 px, tło
  `#fffaf2`, 13 px; `.is-chosen` — ramka `#f4c542`, tło `#fff3c4`), ikona 24 px, nazwa 14 px, `.farma-item.is-locked`
  (przezroczystość 0,55), `.farma-mine-why` (pogrubione), `.farma-mine-spark` (24 px; od P9 ikonka 30 px).
- Wydarzenia (K5): `.farma-mine-event` (absolutnie: 8 px od góry, na środku — `left: 50%` i `translateX(−50%)`; siatka
  `auto | minmax(60px, 1fr) | auto`, odstęp 8 px; szerokość `min(86%, 340px)`, wypełnienie 6 × 10 px, tekst `#fffaf2`
  14 px pogrubiony, tło `rgba(36, 26, 48, 0.82)`, zaokrąglenie 14 px, `pointer-events: none`; `[hidden]` — brak),
  `.farma-mine-event-bar` (10 px, tło `rgba(255, 255, 255, 0.2)`, zaokrąglenie 5 px) z `b` (gradient `#b48ce0 →
#fff3a8`, szerokość z JS, przejście 0,2 s; kózka `[data-kind="kozka"]` — `#7cd992 → #c9f2a6`), nazwa i notka bez
  zawijania. Zagadka: `.farma-mine-puzzle-row` i `.farma-mine-puzzle-pad` (siatka 4 kolumn, odstęp 6 px, margines
  dolny 10 px), `.farma-mine-puzzle-cell` (min. 56 px, ramka 3 px przerywana `#c4b59f`, zaokrąglenie 14 px, tło
  `#f3ecdf`; `.is-shown` — ramka ciągła `#a8916f`, tło `#d8cbb8` jak tablica na ścianie), `.farma-mine-puzzle-empty`
  („?” `#8a7a64`, 22 px, 700), `.farma-mine-puzzle-key` (min. 72 px, wypełnienie 6 × 2 px, ramka 3 px przezroczysta,
  zaokrąglenie 16 px, tło `#fff8ea`, 13 px; nieaktywny — przezroczystość 0,4), `.farma-mine-puzzle-tools` (flex,
  zawijanie, odstęp 8 px, na środku).
- Drogowskaz (K5b): `.farma-mine-places` (margines dolny 10 px), `.farma-mine-places-title` (pogrubiony, margines
  dolny 4 px), `.farma-mine-place-row` (siatka 2 kolumn `minmax(0, 1fr)`, odstęp 6 px), `.farma-mine-place` (siatka,
  na środku, odstęp 2 px, min. 84 px wysokości, wypełnienie 6 × 4 px, ramka 3 px przezroczysta, zaokrąglenie 16 px,
  kolor `--kontur`, tło `#f2f8ea`, 12 px; `strong` — 13 px z zawijaniem długich słów; `.is-chosen` — ramka `#8ed16a`,
  tło `#e4f6d4`; `.is-locked` — przezroczystość 0,6), `.farma-mine-place-note` (pogrubiona); ikona i opis — klasy kart
  klas `.farma-mine-class-icon` i `.farma-mine-class-short`.
- Klasy premium (9k): `.farma-mine-class-part` (`inline-block` — części nazwy po spacjach i łącznikach),
  `.farma-mine-class.is-premium` (wypełnienie 8 × 2 px, ramka `#f4c542`, tło gradient 160° `#fff8dc → #fde9b0`,
  wewnętrzna obwódka 1 px `#fffaf2`; nazwa 13 px, wysokość linii 1,2; `.is-chosen` — ramka `#e09b1a`, gradient
  `#fff3c4 → #f9d77a`; `.is-locked` — ramka `#d8cfc0`, tło `#f1ede6`, `grayscale(0.85)`, przezroczystość 0,7),
  `.farma-mine-class-runs` (plakietka: wypełnienie 1 × 6 px, zaokrąglenie 999 px, tło `#f4c542`, 11 px, pogrubiona).
- Czcionka: Fredoka (`var(--czcionka-sowia)`, 500 / 700 — `shared/world/tokens.css`), kolory tokenów (`--kontur`, `--zloto`,
  `--niebieski`, `--fiolet`, `--bialy`).
- `.farma`: siatka `auto auto 1fr auto` (HUD, notka podglądu, świat, dół), `100dvh`, max 1280 px, marginesy z
  `env(safe-area-inset-*)`, bez zaznaczania tekstu; tło strony `#a6dc86`. Wiersze podane wprost: `.farma-preview`
  `grid-row: 2`, `.farma-stage` `grid-row: 3`, `.farma-bottom` `grid-row: 4` (poprawka F9b, 2026-12-02 — bez
  widocznej notki świat i dół przesuwały się o wiersz wyżej: świat w wierszu `auto`, podpowiedź z paskiem w `1fr`;
  wykrył to test „start” po włączeniu zapisu).
- HUD: `.farma-chip` — 44 px, zaokrąglone białe (`rgba(255,255,255,0.88)`) z cieniem; dzień 15 px / pora 12 px.
- Pauza: `.farma > .sowie-pause-overlay` — cały ekran (`position: fixed; inset: 0`, z-index 50), tło
  `rgba(59, 47, 74, 0.45)`, karta na dole, `[hidden]` — ukryta.
- Świat: `.farma-stage` — zaokrąglenie 18 px, wewnętrzna obwódka; płótno `touch-action: none`.
- `.farma-weather` i `.farma-day-icon` (F7) — siatka wyśrodkowująca płótno ikony pogody (prognoza: min. 44 px).
- Pasek: `.farma-bar` — kolumny `minmax(44px, 1fr)`, przyciski 52 px wysokości, ikony-obrazki 34 px (najwyżej 40 × 46; `.farma-icon` — blok, bez zdarzeń wskaźnika),
  wybrany — `#fff6e3` z obwódką `--zloto`; `.farma-level` (4 px, tęcza — gradient), `.farma-water` (niebieska
  plakietka), `.farma-count` (granatowa), `.farma-uses` (fioletowa); `.farma-bag-badge` (pomarańczowa `#f08a3a`, przy
  pełnym — czerwona `#e8465a`); plecak `[data-status="pelny"]` — czerwona obwódka 3 px i pulsowanie
  `farma-bag-pulse` (1,2 s, skala 1,06; wyłączone przy `prefers-reduced-motion` i `.sowie-reduced-effects`).
- `.farma-bag-alert` — na dole sceny (8 px od brzegów, nad płótnem), ≥ 44 px, tło `#fff1e8`, czerwona obwódka
  `#e8465a`, 14 px; „Otwórz plecak” podkreślone `#c2334a`.
- Noc: `.farma-night` — `position: fixed`, gradient `#3e3a78` → `#1d1b3f`, migotanie gwiazd 1,2 s.
- Arkusze: `.farma-sheet .sowie-ui-sheet-actions` — przyciski zawijane (`auto-fit, minmax(128px, 1fr)`), `.farma-lines`,
  `.farma-letter` (obwódka złota), `.farma-item` (`auto 1fr auto`: obrazek | tekst | przyciski), `.farma-group h3`
  (16 px; pierwszy z mniejszym odstępem), `.farma-capacity` (napis pogrubiony + kreska 8 px: zielona `#3fae6a`,
  `prawie` — `#f08a3a`, `pelny` — `#e8465a`), `.farma-warn` (czerwony tekst na `#fff1e8`), `.farma-decor` (wybór miejsca do spania; wybrany — złota obwódka),
  `.farma-forecast-day`; `.farma-stage.is-fading::after` — ściemnienie przy zmianie sceny (`#3b2f4a`, krycie 0,85 → 0
  w 0,32 s, `farma-fade`).
- **Telefon poziomo** (`orientation: landscape` i wysokość ≤ 600 px): siatka 2 kolumn — świat z lewej, podpowiedź
  i pasek w kolumnie 112 px z prawej (pasek 2 × 52 px), notka podglądu ukryta. **Komputer** (≥ 900 × 601): pasek
  wyśrodkowany, najwyżej 640 px.

## 11. Testy

- `farma-kuchnia` (KU1, etap 4) — katalog przepisów i bonusów, gotowanie, jakość dań, sprzedaż, prezenty, przepisy
  w sklepach i na kramach, Zeszyt, zapis `kitchen` (rozdz. 9zs.6).
- `farma-kuchnia-sprzet` (KU3) — piekarnik, miedziane garnki, przepisy w sklepach, ikony sprzętu (rozdz. 9zu.6).
- `farma-kuchnia-koszyk` (KU4) — Koszyk na drogę: bonusy dań w kopalni, wybór i zjedzenie dania, odpoczynek, bogata
  żyła, zapis (rozdz. 9zv.6).
- `farma-kuchnia-swiat` (KU5) — zamówienia na dania, prośby o ulubione danie, zadanie Wujka, podsumowanie, Akademia,
  ikonki osiągnięć, Rekordy, karta „Jak grać?”, symulator z kuchnią (rozdz. 9zw.7).
- `farma-zagroda` (Z1, etap 4) — katalog roślin-zwierzątek, miejsce i ulepszenie, sadzonki, siew, wzrost i plon, sen
  zimą, korytko i deszcz, pogłaskanie i jakość, kłębek wełny, sprzedaż, zapis (rozdz. 9zx.9); Z2 — Zagroda na mapie,
  oferta Stolarni, teksty arkusza, opisu kafelka i Poranka, dźwięki (rozdz. 9zy.7); e2e `farma-zagroda.spec.js` —
  Zagroda na telefonach (budowa, sadzenie, pogłaskanie, zbiór, targ, Kaczeńczyk, zapis).
- `farma-pralnia` (PR1, etap 4) — katalog Pralni, kosze rano, kroki kosza, czasy urządzeń i pogoda, noc, gwiazdki
  i zapłata, wydanie (płatki, serduszko), zapach i cerowanie, zapis (rozdz. 9zzb.5); PR2 — budynek na ulicy, fasada,
  mapa (rozdz. 9zzc.4); PR3 — list i odnowienie, scena, rysunki wnętrza i koszy, arkusz, teksty, muzyka (rozdz.
  9zzd.8); PR4 — porwana skarpetka, żelazko, minigry sortowania i prasowania, rysunki i ikonki (rozdz. 9zze.6); PR5 —
  ulepszenia w sklepach, poziomy w działaniu, żelazka w Kuźni, szpulka nici, rysunki urządzeń, arkusz (rozdz. 9zzf.6);
  PR6 — sowy-roboty: Warsztat i zapis, nakręcanie i zacięcie, praca każdego robota, rysunki i teksty (rozdz. 9zzg.5); e2e
  `farma-pralnia.spec.js` — pralnia na telefonach.
- `farma-pralnia-sznurki` (uwagi właściciela z 2026-12-15) — Dłuższy sznurek, Drugi sznurek z Sowiego Butiku, ściana
  z drzwiami tarasowymi, pranie w deszcz, burzę i śnieg (rozdz. 9zzh.6).
- `farma-pralnia-swiat` (PR7) — Wielkie pranie, wydanie na wózku Bartka, Poranek, podsumowanie, Sowia Akademia,
  Rekordy, karta „Jak grać?”, odgłosy pralni i gracz-symulator z pralnią (rozdz. 9zzi.7).
- `farma-kuchnia-gra` (KU2) — list z Zeszytem, mąka i cukier w Kozim Sklepiku, ikony dań, teksty arkusza kuchni;
  e2e `farma-kuchnia.spec.js` — kuchnia na telefonach (rozdz. 9zt.6).
- `farma-kopalnia` — także sceny kopalni (K3): Przedsionek (ściany, Skrzynia, drabiny, ognisko, lądowanie, bez
  szkodników), poziom (kamień → `rock`, Sówka staje obok, po rozbiciu — podłoga i nowa `version`), ćma na kafelku
  i obok palca, przepędzona — już nie.
- E2E `farma-kopalnia.spec.js` (5 telefonów): brama zamknięta przed 29. dniem,
  Przedsionek (pasek kopalni, „Schodzę!” nieaktywne bez klasy, wybór Poszukiwaczki, bicz w slocie broni, różdżka
  „Tylko dla Czarodziejki”), wyprawa (poziom 1, serduszka 4 z 4), kamienie rozbite po uderzeniach, ćmy przepędzone,
  drabina → poziom 2, ↑ → wynik (najgłębiej 2), łupy ×1,5 w plecaku, ta sama wyprawa dziś niemożliwa; wyprawa w toku
  po ponownym otwarciu karty — ten sam poziom, rozbity kamień zostaje.
- `farma-ozdoby` (F12, F13): katalog (sloty z listy, miejsca, identyfikatory ASCII, ≥ 28 nowych poza domem), stan
  domyślny, Gniazdko pokazuje wszystkie ozdoby w kolejności grup, zakup za Dziupaki ustawia, ozdoby z wypraw i z
  Butiku — „nie-na-sprzedaz”, „Zdejmij” chowa (łóżka nie), zapis pamięta, nie kupione nie wchodzi z zapisu; każda
  ozdoba rysuje się na farmie, w szklarni, w chatce i w Sowiogrodzie bez błędów i zmienia rysunek; tabliczka z
  napisem. F13: balans (≥ 30 / 8 / 8), każda nagroda raz na liście z podpowiedzią, Przytulność bez przewagi; nagrody
  bossa po kolei (4. — `null`), rekord głębokości (9 — nic, 25 — oba), odbiór z Butiku bez dublowania, `descend` na 10. poziom daje Kryształowy płotek; ozdoby chatki F13 i dach-grzybek (białe kropki) rysują się bez błędów.
- `farma-kopalnia` (F13): `defeatBoss` → `decor: "latarenki:cmy"`, `goatSaved` → `"plac:wagonik"`, `solvePuzzle` →
  `"lampa:krysztal"`.
- `wypluffki` (F13): ozdoby Farmy z Butiku — jednorazowe, gotowe, `requires: "farma"`, każda z `DECOR_BUTIK` to
  ozdoba `source: "wypluffki"`.
- `farma-walka` (K4): ćma zauważa, podlatuje, świeci i dopiero rani (z przodu), przerwy między ranami ≥ 1 s; unik
  odlotem; daleko — wraca na miejsce; Tryb Przytulny i Twarda skorupka; miecz (2 uderzenia na ćmę-pyłek, odnowienie),
  za daleko, bicz na 2, gwiazdka w locie; pancerna od gwiazdek połowę; bicz z kometą — dwie ćmy; ściana zatrzymuje
  gwiazdkę; Huragan, Gwiezdny deszcz, Nosek raz na poziom; złota ćma ucieka i znika; ćmy nie wchodzą w ściany; stuknięcie
  obok ćmy ją wskazuje. K5: boss — zdrowie z poziomu (też w Trybie Przytulnym), pyłek z daleka rani pół serduszka,
  z bliska w fazie 1 bez pyłku; faza 2 wzywa 3–5 ćm-pyłków (tyle, ile w zdarzeniu `summon`), faza 3 — szarża rani
  dopiero po `chargeWarn` s z obrażeniami `foeDamage("boss")`; pokonany — `bossDefeated`, wezwane ćmy odlatują, pyłek
  znika. Kózka — 6 połówek serduszka (z amuletem +2), bez pomocy pająki gryzą i kózka ucieka (`goatFled`, Sówka bez
  ran, pająki znikają); przeganiane pająki (`shooed` z `goatSpider`) — po 45 s `goatSaved`, reszta znika.
- `farma-kopalnia` (K5): Kret Wiesław — bez wydarzenia brak oferty („nic-tu-nie-ma”), oferta herbatka i latarka (bez
  roślin z kopalni — bez nasion), herbatka −60 Dziupaków, do Skrzyni i na pas (druga — bez pasa), limit 3
  („wyprzedane”), wypita z pasa; latarka u Czarodziejki od razu w łapce (+2 światła, zestaw klasy), potem „juz-jest”;
  za mało Dziupaków — bez zmian; `event.bought`; Wojowniczka — latarka tylko do Skrzyni górniczej. Boss 40 na poziomie
  5, 60 na poziomie 10. Kózka-górniczka: przy 4 uratowanych — nigdy, przy 5 — czasem tak, czasem nie; po omdleniu
  z nią `ceil(8 × 0,75)` rudy i `helper` w wyniku; zapis pamięta ją w trwającej wyprawie.
- E2E wydarzenia (K5): boss — pasek z nazwą „Ćma Księżycowa”, cios gwiazdką przy 1 sile → komunikat, pasek znika,
  Iskierka, `bosses` 1; kózka — pasek `kozka`, pająki wychodzą, kózka cała → „Kózka bezpieczna”; Kret Wiesław —
  arkusz, herbatka na pasie (licznik 1), latarka w łapce, „już masz” i nieaktywny przycisk, 500 → 80 Dziupaków; zagadka —
  rysunek z 4 znakami w kolejności, „Pamiętam!”, zła kolejność → komunikat i rysunek znowu, dobra → „Skrzynia-zagadka
  otwarta”, wydarzenie zrobione.
- Górska Grota (9l): `farma-grota` (7 testów) i e2e „Górska Grota K5b…” — opis w rozdz. 9l.6.
- Lochy pod starym zamkiem (9m): `farma-lochy` (7 testów) i e2e „Lochy K5b…” — opis w rozdz. 9m.6.
- Kuźnia Kozy Bogny i gablota (9n): `farma-kuznia` (9 testów) i e2e „Kuźnia K6…” — opis w rozdz. 9n.7.
- Bronie na wyprawę za Dziupaki (9zzj): `farma-bronie-dziupaki` (8 testów) i e2e „bronie za Dziupaki 6.13…” oraz
  półka w „Kuźnia K6…” — opis w rozdz. 9zzj.8.
- Klasy premium i Kapeć (9k): `farma-kopalnia` — „klasy premium (rozdz. 6.5)…” (bez wypraw `klasa-w-butiku`, odbiór
  `grantMineItem`, cechy Astronautki, `forgedPower` z tęczową różdżką, Iskierki klas premium, zejście zużywa wyprawę,
  ostatnia działa do końca wyprawy, potem znów „w Butiku”, kto czego może używać, `onlyFor`) i „Kapeć i Packa za
  Wypluffki…” (Kapeć u Czarodziejki × 2,5 złotej różdżki × 1,5, `bestWeapon`, `spendHit` z ostrzeżeniem przy 3 i powrotem
  do złotej różdżki, Packa jednorazowa → srebrny miecz); `farma-walka` — „klasy premium: Orbita…” (obrażenia i odepchnięcie,
  ściana zatrzymuje, sen bez ataków i przebudzenie, boss śpi 1,5 s i traci szarżę, Abordaż: bez skrzynek / raz na
  poziom) i „bronie z dystansu klas premium i Kapeć…” (pocisk z `look`, broń z bliska, starsze wywołania); katalog
  `farma-kopalnia` — sześć klas, `ranged` broni; `wypluffki` — paczki rzeczy kopalni i `section`, odbiór mikstur,
  Kapcia, Packi, klasy i broni na wyprawy. E2E `farma-kopalnia.spec.js` („klasy premium i Kapeć…”, 5 telefonów):
  wyszarzona Piratka z „W Sowim Butiku” i komunikatem, po odbiorze „zostało: 2 wyprawy”, Armatka w slocie, bez slotu
  drugiej ręki, Kapeć „1 rzut” bez patyka na liście, zejście zużywa wyprawę, Abordaż otwiera skrzynki (albo komunikat
  bez skrzynek), rzut Kapciem → znów armatka; `dziupla.spec.js` („Sowi Butik (W8)…”) — półka „Sowia Farma · Kopalnia”
  z Packą, Kapciem, miksturą i wyprawą Astronautką. Zrzuty sprawdzone na iPhonie SE i Pixelu 7 (karty, stroje, pociski,
  Orbita, Deszczyk z „zzz”).
- `farma-las` (K5b, 8 testów): drogowskaz — las otwiera rekord −10 w kopalni, Grota −20, Lochy −30
  („miejsce-zamkniete”), wybór miejsca, drogowskaz na kafelku (2, 7) i lista otwartych miejsc; wyprawa do lasu —
  własne ziarno poziomów, rekord w `mine.places.las`, rekord kopalni bez zmian, wynik z miejscem, zapis pamięta
  miejsca (nieznane → kopalnia); generator (300 poziomów lasu): strefy lasu, tylko przeszkody lasu, tylko
  szkodniki, grzyby leśne, drabina czasem pod krzakiem, ten sam poziom z tego samego ziarna; wydarzenia
  w lesie bez Kryształowej komnaty, Grzybowy wysyp na Polanie świetlików, leśne napisy (`eventInfo`); łupy lasu bez rud
  i skamieniałości, w katalogu u Flory; mszyca po 6 s przyprowadza siostrę (raz, siostra bez łupów i bez sióstr);
  ślimak w muszelce (połowa obrażeń, stoi), śluz spowalnia Sówkę; gąsienica wolniejsza od ćmy tej samej szybkości;
  Królowa Bielinków woła gąsieniczki.
- `farma-kopalnia-grafiki` (K5b): ściółka i ściany trzech stref, wszystkie przeszkody z pęknięciami, cały poziom lasu
  z generatora, szkodniki w sześciu pozach, śluz, listki, Królowa Bielinków w 4 kolorach i 3 fazach, drogowskaz, ikony
  łupów lasu — bez błędów i bez wartości nieskończonych.
- E2E Ciemny Las (K5b): drogowskaz w arkuszu Przedsionka („Dokąd dziś?”, las zamknięty z „rekord −10 w kopalni”,
  Grota „rekord −20 w kopalni”, Lochy „rekord −30 w kopalni”, komunikat po stuknięciu), `open` i `sign` sceny; po rekordzie −10 las otwarty, „Idę do lasu! ↓”;
  poziom lasu (strefa „paprocie”, tylko szkodniki i przeszkody lasu, podpowiedź „Stuknij szkodnika”); szkodnik
  przepędzony atakiem ciągłym; Królowa Bielinków — pasek z imieniem, wygrana → „odfruwa w korony drzew”, Iskierka,
  piórka w łupach; wynik z „Ciemny Las”, `mine.places.las` (1 wyprawa, 1 boss), rekord kopalni bez zmian.
- E2E walka (K4): mikstura na pas w Przedsionku, pasek walki, umiejętność w odnowieniu, ćma rani stojącą Sówkę (serduszka
  w nagłówku), mikstura leczy, atak ciągły aż ćma odleci, omdlenie → wynik z kózką-ratowniczką.
- `farma-kopalnia-grafiki` (K2): każda ćma w pięciu pozach, pająk, boss w 4 kolorach i 3 fazach, wszystkie kamienie
  w każdej strefie z pęknięciami, rzeczy na poziomie, Kret Wiesław, Kuźnia, cała jaskinia każdej strefy (z kózką
  i bossem) z generatora, stroje trzech klas z każdą rzeczą obu warstw, ikony całego ekwipunku i łupów — bez błędów
  i bez wartości nieskończonych.
- `farma-kopalnia` (K1): katalog (strefy co 10 poziomów, „Kamienna II/III”, kamienie z łupami w katalogu przedmiotów,
  klasy 6/3/4 serduszka i mnożniki, bronie i ich nazwy, bicz — zasięg 2 i przyciąganie 3, premium — 5 wypraw / 10
  uderzeń); zdrowie i obrażenia ciem, boss 60 na poziomie 5, kilof; generator — 1000 poziomów (ramka ze ścian, spójna
  podłoga, drabina osiągalna przez zwykłe kamienie, nic na sobie i nic na ścianie, ≤ 12 stworzeń, wydarzenia na swoich
  miejscach, ten sam poziom z tego samego ziarna); wydarzenia (200 wypraw × 40 poziomów — udział 25–40%, nigdy dwa
  razy z rzędu, boss tylko co 5 i najwyżej 2 poziomy bez bossa, Grzybowy deszcz tylko w strefie Grzybowej); wyprawa
  (otwarcie 29. dnia albo od Rangi 2, jedna dziennie); ekwipunek (miecz za Wypluffki nie u Czarodziejki, „Tylko dla …”,
  zużycie wyprawy, ostatnia wyprawa, Packa ×3); łupy (×1,5 w górę, omdlenie — połowa, Tryb Przytulny — wszystko, pełny
  plecak — skrzynia, kamizelka); ukryta drabina (wszystkie ćmy albo kamień); wydarzenia (boss z amuletem i Iskierką,
  kózka, źródełko, zagadka); rany, tarcza i mikstury; zapis wyprawy w toku i normalizacja; łupy w plecaku i u Flory.
- Jednostkowe (`node --test`): `farma-festyny-zadania` (F8: farma i ulica w czterech porach roku — cztery różne
  kolory trawy, śnieg tylko zimą, bez błędów; festyn w każdej porze: bez plonów — nie, z plonami — nagroda raz, zapis
  pamięta, podpowiedź na ulicy, zapowiedź rano i słońce, poza festynem — nic, śmieci w zapisie znikają; zadania od
  Wujka Romana po kolei z nagrodami, kilka naraz, bez powtórek, zapis; personalizacja — wszystko w Gniazdku, zakup
  ustawia, rysunek z kolorem dachu, zapis, ozdoba bez zakupu nie wchodzi z zapisu), `audio.test.mjs` (motywy Farmy,
  odgłosy, pętla deszczu, budżet < 800 KB; od K7 — cztery motywy kopalni i `MINE_SOUNDS`, osobny budżet < 800 KB), `farma-pogoda-szkodniki` (F7: gołąb w każdej pozie, „Gru!” czasem — 6–59 razy na
  200 klatek — a bez ruchu, przestraszony i z `coo: false` nigdy; mama-dzik i warchlak we śnie i w truchcie, „Zzz”
  tylko nad śpiącą mamą; każda pogoda w ruchu i bez ruchu o różnych porach, ruchome = wszystkie poza tęczą, motyl;
  ikony pogody z kółkiem nieba), `farma-ekwipunek` (każdy przedmiot — nasiona, sadzonki, plony ×3 jakości wszystkich
  roślin, nawozy, zraszacze, strachy, piórko, trufla — rysuje się na nowym płótnie bez wartości nieskończonych; rośliny
  bez rysunku F3 i sadzonki biorą obrazek z painter-a roślin (etap 4 / 2); pamięć po kluczu i rozmiarze; narzędzia na
  poziomach 0–4 i za Wypluffki; grupy plecaka; zasięg zraszacza (plus) i strachu (koło) jak noc i gołębie),
  `farma-miasto` (każdy sklep ma budynek albo obiekt, drzwi w rzędzie fasad, Sówka staje
  przed drzwiami, wszystko osiągalne od wejścia, budynki bez nakładania; woda zajęta, pomost wolny, niebo i kwiaty
  zajęte; rysunki ulicy dla różnych rang i pogód, mieszkańcy — bez błędów; podpowiedź), `farma-wnetrza` (dom na poziomach 0–4: miejsca z zapisu = miejsca na scenie, unikalne
  kafelki, doniczka zajęta, ale da się przed nią stanąć i dojść od drzwi; meble na swoich kafelkach i osiągalne; telewizor
  od Dużego pokoju, kuchenka od Kuchni; ściany zajęte; szklarnia we wszystkich rozmiarach z palmiarnią i stawem i bez:
  stoły na podłodze i wolne, miejsca bez nakładania i osiągalne; `sceneFor` z pamięci; wnętrza bez szkodników;
  podpowiedzi; `SILL_TOP = GROUND_LINE`; rysowanie wszystkich pokoi, mebli, pogody za oknem i miejsc bez błędów),
  `farma-katalog` (53 rośliny + 2 premium o każdej porze roku, Kozi kalafior tylko z nasion Kalafiora — `from`, `SURPRISES`, w Butiku tylko Kalafior bez słowa o kózce, katalogi, kształty z Ogrodów, ulepszenia w kolejności, sklepy,
  listy, furtka walki, narzędzia i nasiona premium za Wypluffki ↔ katalog Butiku), `farma-czynnosci` (przekop → siew → podlewanie → zbiór,
  pora roku i miejsce, pojemność konewki, rośliny wielokrotne, pełny plecak, jakość i nawozy, obszar narzędzi i 5 grządek
  przeciągnięciem, automatyczne narzędzie, „Wykop”, urządzenia, skrzynia, narzędzia za Wypluffki), `farma-noc` (czysta noc,
  wzrost bez usychania, deszcz / zraszacz / kroplówka, pory roku i mróz, upał i kompost, skrzynka i ulepszenia rano,
  pogoda 224 dni × 4 ziarna, gołębie i dziki z limitami, strach, płot, Tryb Przytulny, bez pułapki), `farma-ekonomia`
  (ceny, sprzedaż i odblokowania, sklepy i rangi, płacenie plonami, zamówienia, stan domyślny, normalizacja, dwa telefony,
  bramka zapisu, symulator 120 dni, rośliny premium — nie ma ich w Kozim Sklepiku, zamówieniach ani hicie dnia, siew Kalafiora o każdej porze roku,
  Kozi kalafior w 13–27% z 400 siewów i zawsze ten sam wynik dla tego samego siewu, opis „Kalafior” do etapu 2,
  „Wykop” oddaje nasiono Kalafiora, nasiona
  do plecaka, uprawa i sprzedaż, pory roku), `farma-swiat` (mapa i nachodzenie, pole rośnie w górę, kolizje, ruch Sówki,
  gesty, teksty, rysunki 57 roślin × 5 etapów, doniczka dnem na linii ziemi, **lądowanie** — ściany domu i szklarni,
  obiekty, drzewa, las i płot zajęte, najbliższy wolny kafelek od strony Sówki, Sówka przed drzwiami i studnią,
  **omijanie** — droga dookoła domu po wolnych kafelkach bez ścinania rogów, trasa ze skrótami, palec nad ścianą,
  start na ścianie; `tail` i `trail`), `farma-grafiki` (grafiki F3: 33 rośliny z rysunkiem i plonem, etapy 0–4
  z mrugnięciem bez wartości nieskończonych, rośliny bez rysunku F3 — rysunki Ogrodów, `paintPlant` = `paintFarmPlant`,
  podłoże — mapa na 4 poziomach płotu i 5 poziomach domu / szklarni, wszystkie kafelki i urządzenia; `hash` i `shade`).
- Pomiar płynności: `node scripts/perf-bench.cjs --gry farma` (2026-11-30, Chromium bez karty graficznej, profil Redmi, CPU ×4: spokój 59 kl./s ekranu przy 10 kl./s gry — rysowanie na żądanie, przeloty 48, przeciąganie 48, przy pełnej ostrości 2,0; bez deszczu i szkodników ok. 51; dla porównania Sowie Trójki 54 przy ruchach) — scenariusze „spokój (deszcz, gołębie, dziki)”, „przeloty po polu” i „przeciąganie palcem po grządkach” (pełne pole i ogród), profil Redmi Note 10 Pro, CPU ×4.
- E2E (`tests/e2e/telefon/farma.spec.js`, 5 profili telefonów w Chromium, emulator): start (Poranek, HUD i pasek w oknie
  bez nachodzenia, ≥ 44 px, kafelek ≥ 40 px, bez dokumentu `farma` w bazie po nocy), stuknięcie i przeciąganie (przekop,
  siew, podlewanie 4 grządek), sen w domu (Kończysz dzień?, noc, Poranek, wzrost, deszcz 3. dnia), zbiór i miasteczko
  (drogowskaz → ulica Sowiogrodu: Warsztat → konewka rano, stragan targu, Kozi Sklepik, zamknięta Kwiaciarnia, Ranga na
  tablicy, drogowskaz „Farma” → (10, 25)), gołąb i dziki, **wnętrze domu** (drzwi → scena `dom`, Sówka na wolnym
  kafelku, Monstera na `dom:0` (2, 2), D1a na pikselach płótna: tuż nad linią parapetu terakota doniczki, tuż pod nią
  drewno deski — ± 30 na kanał; stuknięcie doniczki → podlana na 3 noce, Sówka na (2, 3); skrzynia; gałąź z Gniazdka
  i wybór miejsca do spania w „Kończysz dzień?”; drzwi na dole → farma, Sówka na (3, 20)), **szklarnia** (w ruinie —
  arkusz, po naprawie wnętrze: siew rzodkiewki przeciągnięciem po 4 stołach, wyjście → (13, 20)), klawiatura, `?perf=1`, grafiki F3 (pełne pole i ogród, urządzenia, rozbudowa domu, szklarni
  i płotu — rośliny narysowane, tło przebudowane, bez błędów), **Sówka nie ląduje na ścianie** (stuknięcie w ścianę domu
  — ląduje obok; prawdziwe przeciągnięcie palcem przez dom z lewej na prawą — okrąża dom, kończy pod palcem, a każde
  lądowanie po drodze wypada na wolnym kafelku), **ekwipunek F6** (ikony-obrazki na pasku, plecak w grupach z paskiem
  zapełnienia, zraszacz z plecaka („Weź”) → podpowiedź i niebieska nakładka na sąsiedniej grządce — na pikselach,
  pełny plecak: znaczek „!”, zbiór rzodkiewki się nie udaje, „Plecak pełny!” → „Otwórz plecak”, ostrzeżenie w arkuszu;
  skrzynia: trufla do skrzyni i z powrotem, „Odłóż wszystkie plony”), **uwagi testera** (motyka na pasku + stuknięcie
  marchwi → „Wykop” → nasiono w plecaku; „×5” sałaty w Kozim Sklepiku → 5 nasion, komunikat „Kupione…”, „w plecaku: 5”
  przy towarze, nasiona wybrane na pasku), **pauza zatrzymuje świat** (pauza w locie: warstwa zakrywa
  świat także u góry ekranu, stuknięcie, hak `tap` i klawisz W nic nie robią, Sówka stoi, klatki się nie rysują; po
  „Wróć do gry” Sówka doleci do celu sprzed pauzy), **kamera dojeżdża płynnie** (po wylądowaniu
  Sówki `quality().busy` jest prawdą, dopóki kamera jedzie, i wraca do fałszu w < 4 s), **pogoda i szkodniki F7** (gołąb i dziki na
  ekranie, 9 pogód po kolei na farmie i na ulicy — ikona w HUD z `data-pogoda`, nowe klatki bez błędów; prognoza
  z rysowaną ikoną); w teście snu ikona deszczu w HUD to obrazek z `data-pogoda="deszcz"`; w teście przeciągania
  rzodkiewek jest 16 (15 − 4 posiane + 5 za zadanie „Podlej 4 grządki”), **F8** (zadanie „kopanie” w mapie → przekop
  4 grządek → nagroda +10; dzień 10 → podpowiedź „Święto Kwiatów”, nowe tło ulicy, stragan → arkusz festynu, „Oddaj”
  → `town.festivals`, przycisk zablokowany, „Targ w porcie”; muzyka `farma-miasteczko` na ulicy i `farma` po powrocie;
  niebieski dach z Gniazdka; zima — nowe tło bez błędów), **skrzynki (2026-12-06)** — opis w rozdz. 9o.5.
- **F9b (2026-12-02):** `farma-ekonomia` („farma” w `GAME_IDS` SowieCloud i skryptu kopii), `sowie-cloud` (Farma
  na liście: stan i podsumowanie w bazie, `savesGame`), `kopia-firestore` (ścieżka `sowiegry_gry/farma`); e2e
  `farma.spec.js` — start bez notki „Podgląd”, po nocy dokument gry z dniem 2; „Sowia Farma w SowieGry (F9b)…” —
  noc i przekop, zapis, dokument gry (`saveVersion` 1, podsumowanie), profil (`records.farma`, `farmaVisits`,
  `farmaDays`), nowa karta → ta sama farma (dzień 2, ziarno, przekopana grządka) bez „Poranka”.
- **F9 (testy wspólne):** `architecture` (siedem gier w rejestrze, `data-sowie-game="farma"`, Farma w sprawdzaniu pamięci
  przeglądarki), `academy` (metryki Farmy ze zdarzeń, „Pierwsze kroki” dopiero z Farmą), `menu` (karteczka „Dzień 34 ·
  🪙 12 500”), `gameplay-expansion` i `meta` („Jak grać?” — 8 przewodników, Farma z kartą „Cel gry” i gestem),
  `dziupla` (5 roślinek Farmy z postępu), `owl-gallery` (64 zdjęcia, rodzaj „farma”, cele z Akademii), `pwa` (moduły
  Farmy z Dziupli w `SHELL`), `firestore-rules` (plik = Załącznik B Analizy 8 = Analiza 7b + `farma`), reguły na
  emulatorze (siedem identyfikatorów gier). E2E: menu i Dziupla — 7 kart (karta `farma` → `SowiaFarma/`, „Nowe!”),
  demo — 6 kart bez Farmy, Galeria — 64 zdjęcia i filtr „Farma”, „Jak grać” — 8 przewodników i 5 gestów Farmy,
  osiągnięcia — 18, roślinki półki — 86 w całości w płótnie.
- Pomiar płynności grafik F3 (2026-11-30, przed włączeniem na stałe, `perf-bench` z tymi samymi scenariuszami): F3 —
  spokój 58, przeloty 43, przeciąganie 44 kl./s; rysunki zastępcze F2 — 59, 48, 46 (pierwsza wersja F3 bez grządek
  z pamięci: 38 / 36 — stąd obrazki kafelków w `drawAreaTile`).

## 12. Odstępstwa od analizy i decyzje techniczne (F1–F9)

| Analiza                                                                       | Jest                                                                              | Dlaczego                                                                                    |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| ceny plonów z tabeli rozdz. 14 (np. rzodkiewka 18)                            | plony pola i ogrodu × 1,6 (rzodkiewka 29)                                         | symulator: inaczej telewizor i szklarnia dopiero ok. 25.–30. dnia                           |
| koszty ulepszeń w konkretnych plonach (np. 10 marchewek)                      | „N dowolnych warzyw / kwiatów / roślin szklarniowych”                             | pora roku nie może blokować rozbudowy na cały rok                                           |
| —                                                                             | czynność „Wykop” (roślina wraca jako nasiono)                                     | wielokrotne rośliny poza porą roku zajmowały grządki na zawsze                              |
| pole rośnie „w bok i w dół” (makieta)                                         | pole i ogród rosną **w górę** od ścieżki                                          | startowe grządki widać na ekranie razem z domem                                             |
| telewizor jako osobne ulepszenie                                              | w „Dużym pokoju” (Stolarnia, poziom domu 1)                                       | jak w tabeli rozdz. 13.5                                                                    |
| narzędzia Farmy za Wypluffki „tylko wygląd”                                   | mocniejsze, z ograniczoną liczbą użyć (50)                                        | decyzja właściciela z 2026-11-29 (W8a)                                                      |
| wnętrza domu i szklarni, ulica miasteczka                                     | sceny na płótnie (F4, F5) na tym samym silniku co farma                           | jedno sterowanie, te same zasady lądowania i omijania                                       |
| zapis w trakcie dnia co 30 s                                                  | kod zapisu od F9a; stan w bazie od F9b (po publikacji reguł)                      | bramka zapisu — reguły publikuje właściciel                                                 |
| demo: Farma w pamięci strony od dnia 1                                        | Farma bez wersji demo (`demo: false` w rejestrze)                                 | decyzja właściciela z 2026-12-01; od 2026-12-15 — Farmy nie będzie w demie                  |
| okno o nowszym postępie — wspólne okno SowieCloud                             | własne okno Farmy z numerem dnia (`mergeRemote`)                                  | pytanie 13: „z numerem dnia w treści”                                                       |
| słonecznik, dynia, lawenda, ciemiernik z rysunków Ogrodów                     | na polu i w ogrodzie własne rysunki F3 z konturem                                 | spójny styl z resztą pola (Ogrody rysują bez konturu)                                       |
| antena na dachu od „Dużego pokoju”                                            | antena po ulepszeniu „Antena” (F3)                                                | telewizor jest w domu, antena to osobne ulepszenie (rozdz. 13.5)                            |
| „sowa lata, więc bez szukania drogi” (rozdz. 6.2)                             | lot prosto, ale lądowanie tylko na wolnym kafelku; przeciąganie okrąża przeszkody | prośba właściciela z 2026-11-30 (nie na ścianie domu)                                       |
| rzeczy Farmy za Wypluffki: narzędzia i wygląd                                 | także nasiona Kalafiora (cały rok; 20% siewów — niespodzianka Kozi kalafior)      | prośby właściciela z 2026-11-30                                                             |
| operacja „Posortuj” w plecaku                                                 | plecak zawsze pogrupowany (kategorie z rozdz. 12, w grupie alfabetycznie)         | bez przycisku — porządek jest od razu                                                       |
| skrzynia: „Odłóż wszystkie plony”                                             | do tego „Do skrzyni” / „Do plecaka” dla każdego stosu                             | odłożenie nasion, nawozów i rzeczy specjalnych                                              |
| samouczek w listach wujka                                                     | listy zostają, a do tego zadania od Wujka Romana po kolei z małymi nagrodami      | listy mówią „co”, zadania prowadzą krok po kroku                                            |
| festyn — „mały festyn” bez szczegółów                                         | prośba gospodarza i nagroda raz na festyn, dekoracje ulicy                        | prosto na telefonie, bez osobnej sceny                                                      |
| ulepszenia pralni — wszystko gotowe następnego ranka (Analiza 10, rozdz. 5.6) | żelazko parowe i magiel z Kuźni od razu (Warsztat i Stolarnia — rano)             | w Kuźni Bogny wszystko jest od razu (kilof, garnki) — jedna zasada na sklep                 |
| PR6 — sowy-roboty „rysunki i tykanie” (Analiza 10, rozdz. 10.2)               | rysunki w PR6, tykanie przy pracy w PR7 razem z odgłosami pralni (bąbelki, para)  | nowe dźwięki powstają razem w `scripts/make-audio.mjs`; w PR6 nakręcenie i naprawa — „klik” |
| Wielkie pranie „od gospodarza festynu” (Analiza 10, rozdz. 5.3)               | kosz tylko, gdy na ladzie jest wolne miejsce; bez kosza po pełnej ladzie          | nic nie spada z lady (żaden zwykły kosz nie znika); następny festyn za porę roku            |
| tykanie robota „przy pracy” (Analiza 10, rozdz. 7)                            | tykanie przy nakręceniu (stuknięcie), nie w pętli przez cały dzień                | ciągły dźwięk w tle męczy przy dłuższej grze; nakręcony robot ma ruchome oczy i kluczyk     |
| sznurek w deszcz „schnie dopiero w nocy” (Analiza 10, rozdz. 5.4)             | w deszcz, burzę i śnieg nie schnie wcale — wisi do dnia bez opadów albo suszarki  | uwaga właściciela z 2026-12-15 („pranie nie schło jak pada deszcz lub śnieg”)               |
| jeden sznurek z 3 miejscami (Analiza 10, rozdz. 5.6)                          | Dłuższy sznurek (4, 5 miejsc) za Dziupaki i Drugi sznurek za Wypluffki            | uwaga właściciela z 2026-12-15                                                              |

## 13. Co dalej

F3 (grafiki zaakceptowane 2026-11-30), F4 (wnętrza), F5 (ulica Sowiogrodu), F6 (ekwipunek), F7 (gołębie i dziki,
pełna pogoda) i F8 (pory roku, festyny, zadania od Wujka Romana, personalizacja, dźwięk) zakończone — **pełny podgląd do
testów właściciela** (test „Farma — pełny podgląd” w `Analizy/TESTY_NA_TELEFONIE.md`). F9a (2026-12-01) — Farma
w SowieGry (karta, Rekordy, Akademia, Galeria, „Jak grać?”, półka i ozdoby Dziupli, PWA, reguły z `farma` w repo);
W8 (2026-12-02) — rzeczy Farmy za Wypluffki przez zapasy; **F9b (2026-12-02)** — reguły opublikowane przez
właściciela, `"farma"` w `GAME_IDS` (`shared/sowie-cloud.js` i `scripts/kopia-firestore.mjs`): stan farmy w bazie,
rzeczy Farmy w Butiku. Dalej: F10 — poprawki po testach i F11 — audyt kodu (od 2026-12-15); **Farmy nie będzie
w wersji demo** (decyzja właściciela z 2026-12-15).
**Drugi etap — Kopalnia z walką (projekt 2026-12-02, zaakceptowany tego samego dnia; K1 — logika — gotowe, rozdz.
9c; K2 — grafiki zaakceptowane, rozdz. 9d; K3 — kopalnia w grze (od 2026-12-03), rozdz. 9e; K4 — walka, rozdz. 9f;
K5 — boss, obrona kózki, Kret Wiesław i skrzynia-zagadka, rozdz. 9i; K5b — drogowskaz miejsc wypraw i Ciemny Las ze szkodnikami „cute” i Królową Bielinków, rozdz. 9j; klasy premium, Kapeć i rzeczy kopalni za Wypluffki (główna część K8), rozdz. 9k; Górska Grota, rozdz. 9l; Lochy pod starym zamkiem, rozdz. 9m; K6 — Kuźnia Kozy Bogny i gablota (2026-12-03), rozdz. 9n; K7 — muzyka i dźwięki kopalni (2026-12-06), rozdz. 9p; reszta K8 — wygląd z Sowiego Butiku: Lampa-humbak, hełmy klas i Wagonik-rakieta (2026-12-06), rozdz. 9q; K9 — Akademia, Rekordy, Galeria, ozdoby Dziupli, „Jak grać?”, strojenie symulatorem i płynność (2026-12-06), rozdz. 9r — kopalnia gotowa do testów na telefonie; K3 — wejście i poziom 0, K4 — walka, K5 — boss i wydarzenia, K6 — Kuźnia,
K7 — muzyka, K8 — Wypluffki, K9 — reszta i podgląd):** `Analizy/ANALIZA_9_Farma_etap_2_Kopalnia_i_przyjaznie.md`
— losowane poziomy bez dna z drabiną w dół, poziom 0 z wyborem klasy (Wojowniczka, Czarodziejka, Poszukiwaczka
skarbów — kapelusz w stylu Indiany Jonesa, bicz) i ekwipunku zależnego od klasy (rzeczy z Kuźni i z Sowiego Butiku czekają w Skrzyni górniczej), zmiana wyglądu
Sówki po wyborze klasy, wydarzenia (boss Ćma Księżycowa, kózka i pająki…), własna muzyka kopalni, walki i bossa; kod
zostanie dopisany do furtki walki (`creatures.js`, `abilities`, `adventure`, `features.combat`). Założenie kopalni: tryb w stylu
gier rogue-lite (rozdz. 3.6 — wyprawy od poziomu 0, stały postęp między wyprawami, propozycja „Iskierek wyprawy”).
**Etap 3** — przyjaźnie i prezenty (ta sama analiza, rozdz. 10; plan P1–P9 — rozdz. 10.9): **P1 — logika przyjaźni
(2026-12-07), rozdz. 9s; P2 — mieszkańcy na ulicy, rozmowa i księga „Przyjaciele” (2026-12-07), rozdz. 9t; P3 — prezenty i urodziny
(2026-12-07), rozdz. 9u; P4a — nagrody za 2 / 4 / 6 kwiatków (2026-12-07), rozdz. 9v; P4c — spadek przyjaźni bez
prezentów (2026-12-07), rozdz. 9w; P4b-1 — odwiedziny na farmie za 8 kwiatków (2026-12-07), rozdz. 9x; P4b-2a —
kózka-pomocnica, wózek Bartka i Kowadełko za 10 kwiatków (2026-12-07), rozdz. 9y; P4b-2b — ozdoby za 10 kwiatków:
złota konewka, Hamak-chmurka, dzwoneczki kózek (2026-12-07), rozdz. 9z; P4b-2c — rośliny za 10 kwiatków: Kokosowa
palemka z rejsu Henia i Kryształowy kwiat Flory (2026-12-07), rozdz. 9za; P5a — Plac wędrowców, kalendarz gości,
rozmowa i prezenty (2026-12-07), rozdz. 9zb; P5b-1 — kramy gości: rudy, miód, nasiona, koncert, skup (2026-12-07),
rozdz. 9zc; P5b-2 — ozdoby wędrowców na kramach (2026-12-07), rozdz. 9zd; P5c-1 — nagrody gości za 4 / 6 / 8 kwiatków (2026-12-07), rozdz. 9ze; P5c-2 — wyjątkowe ozdoby gości za 10 kwiatków (2026-12-08), rozdz. 9zf; P6 — przyjaźnie w Akademii, Rekordach, Galerii i „Jak grać?” (2026-12-08), rozdz. 9zg; P7 — Sowie Drzewko, logika (2026-12-08), rozdz. 9zh; P8 — Sowie Drzewko w grze (2026-12-13), rozdz. 9zi; P9 — ikonki Farmy bez emoji (2026-12-13), rozdz. 9zj** — etap 3
gotowy do testów na telefonie (decyzja 10: „testy na telefonie po P9”). **Etap 4** — Kuchnia, Zagroda i Pralnia
(`Analizy/ANALIZA_10_Farma_Pralnia_i_kuchnia.md`, `Analizy/ANALIZA_11_Farma_Zagroda.md`; kolejność KU1–KU5 → Z1–Z4 →
PR1–PR7, atlas po każdej części): **KU1 — logika kuchni (2026-12-14), rozdz. 9zs**, **KU2 — kuchenka w grze (2026-12-14), rozdz. 9zt**, **KU3 — przepisy w sklepach, piekarnik i garnki (2026-12-14), rozdz. 9zu**, **KU4 — Koszyk na drogę (2026-12-14), rozdz. 9zv**, **KU5 — kuchnia w Sowim Świecie (2026-12-14), rozdz. 9zw** — Kuchnia gotowa; **Z1 — logika Zagrody (2026-12-14),
rozdz. 9zx**, **Z2 — Zagroda na farmie (2026-12-14), rozdz. 9zy**, **Z3 — przepisy z Zagrody (2026-12-14), rozdz.
9zz**, **Z4 — Zagroda w Sowim Świecie (2026-12-14), rozdz. 9zza** — Zagroda gotowa; **PR1 — logika Pralni
(2026-12-14), rozdz. 9zzb**, **PR2 — Pralnia na ulicy (2026-12-14), rozdz. 9zzc**, **PR3 — Pralnia działa: list, odnowienie, wnętrze i kosze (2026-12-15), rozdz. 9zzd**, **PR4 — minigry i porwana skarpetka (2026-12-15), rozdz. 9zze**, **PR5 — ulepszenia pralni (2026-12-15), rozdz. 9zzf**, **PR6 — sowy-roboty (2026-12-15), rozdz. 9zzg**, **uwagi właściciela z 2026-12-15 — ściana z drzwiami tarasowymi, Dłuższy i Drugi sznurek, pranie w deszcz (2026-12-15), rozdz. 9zzh**, **PR7 — Pralnia w Sowim Świecie (2026-12-15), rozdz. 9zzi** — Pralnia gotowa; **atlas grafik Pralni (2026-12-15), rozdz. 9zzi.8** — etap 4 gotowy. Dawny opis „na później” (drugi etap):
walka z ćmami, poziom „Obroń kozę przed pająkami”, mikstury HP i „Packa na muchy” za Wypluffki (rozdz. 6.5).

**Rzeczy Farmy za Wypluffki (etap W8, 2026-12-02 — działa od F9b, razem z zapisem farmy w bazie)** — gotowy
mechanizm „zapasów” (Analiza 8, rozdz. 15.3; Analiza 7b, rozdz. 12.5; wdrożony 2026-12-01 przy Sowich Trójkach — nie
budujemy drugiego):

- Katalog `shared/meta/wypluffki.js`: narzędzia (`farma:konewka-czajniczek`, `farma:konewka-humbak`,
  `farma:motyka-zlota`, `farma:sierp-ksiezyc`) — `powtarzalny: true, paczka: 50` (= `PREMIUM_TOOLS[…].uses`),
  `farma:nasiona-kalafior` — `paczka: 10`, nowy **`farma:nawoz-wypluffkowy`** „Wypluffkowy nawóz jakości” (199,
  rzadki, `paczka: 10`; działa jak Złoty nawóz — `FERTILIZERS.wypluffkowy`); te sześć jest w `READY_IDS`. Rzeczy
  „tylko wygląd” (strachy, gałąź, Kózka-maskotka, dom) — jednorazowe i „Wkrótce” do czasu grafik. Wszystkie mają
  `requires: "farma"`, a Sowia Dziupla podaje Butikowi (`createStore({ games })`) tylko gry z zapisem stanu w bazie
  (`cloud.savesGame(id)`) — **rzeczy Farmy są w sprzedaży dopiero od F9b**, żeby odebrane rzeczy trafiały do zapisanej
  farmy. Ikony kafelków Butiku: 🫖 🐋 ⛏️ 🌙 🌱 ✨ (oraz 🏴‍☠️ 🤖 🌿 🐐 🍄 dla rzeczy „tylko wygląd”).
- `data/items.js` — **`PREMIUM_STOCKS`**: klucz zapasu (= id rzeczy) → `{ tool }` (jedna sztuka = jedno użycie
  narzędzia) albo `{ item }` (jedna sztuka = jeden przedmiot: `nasiona:kalafior`, `nawoz:wypluffkowy`).
  `sim/actions.js` — **`claimStock(state, key, count)`**: narzędzie → `grantPremium(state, id, count)` (`{ ok, key,
count, tool, left }`), przedmiot → `deliver` do plecaka, a gdy pełny — do skrzyni (`{ ok, key, count, item,
where }`); nieznany klucz albo `count ≤ 0` → `{ ok: false, reason: "zablokowane" }`.
- `main.js` — **`claimStocks()`** (na starcie po wczytaniu farmy, w tle; po powrocie na stronę — `visibilitychange`
  → `visible`; hak `claimStocks`): tylko gdy `SAVE_ENABLED`, nie w wersji demo (`html.sowie-demo`) i nie dwa razy
  naraz. `bank.load({ fresh: true })` (najwyżej `WALLET_WAIT_MS = 4000` ms), bez sieci albo bez portfela — nic (odbiór
  przy następnym wejściu). Dla każdego klucza z `PREMIUM_STOCKS` z `stockOf(portfel, klucz) > 0`: najpierw
  `useStock(klucz, liczba, { cloud })` (transakcja — dwa telefony nie odbiorą tej samej sztuki), po sukcesie
  `claimStock(state, klucz, uzyto)` i komunikat „Z Sowiego Butiku: Konewka-humbak — +50 użyć.” albo „Z Sowiego
  Butiku: 10 × Nasiona Kalafiora — w plecaku.” („w skrzyni”, gdy plecak pełny). Po odbiorze: dźwięk `zakup`,
  `refresh()`, `save({ immediate, force })` i `flush()`. Okno ryzyka (zamknięcie aplikacji między transakcją a zapisem)
  jest krótkie — świadomie bez identyfikatora odbioru w stanie gry.
- Nazw pól `zapasy`, `paczka`, `powtarzalny`, `zapas` i formatu wyciągu nie zmieniamy — czytają je Trójki, Butik
  i panel admina. Testy: `tests/unit/wypluffki.test.mjs` („W8: rzeczy Farmy za Wypluffki…”),
  `tests/e2e/telefon/farma.spec.js` („Sowia Farma (W8)…” — portfel w emulatorze z zapasami nasion Kalafiora,
  Konewki-humbaka i nawozu → przy wejściu 10 nasion i 10 porcji nawozu w plecaku, 50 użyć konewki, zapasy 0, saldo bez
  zmian, stan farmy z nasionami w bazie, drugi odbiór niczego nie dubluje) i `tests/e2e/telefon/dziupla.spec.js`
  („Sowi Butik (W8)…” — rzeczy Farmy w zakładce „Gry”, nasiona Kalafiora kupione dwa razy → zapas 20).
