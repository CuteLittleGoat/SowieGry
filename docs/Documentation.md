# SowieGry — dokumentacja techniczna repozytorium

## Zakres

Repozytorium zawiera menu główne i osiem samodzielnych gier przeglądarkowych (dziewiąta, Sowie Fiolki, jest nagrodą eventu) (bez etapu budowania, serwowanych przez GitHub Pages); pięć pierwszych:

| Gra             | Folder           | Identyfikator w bazie | Rodzaj                                     |
| --------------- | ---------------- | --------------------- | ------------------------------------------ |
| Sowia Ucieczka  | `SowiaUcieczka/` | `runner`              | arcade (Sowi Silnik, moduły ES)            |
| Sowa w Chmurach | `SowaWChmurach/` | `jumper`              | arcade (Sowi Silnik, moduły ES)            |
| Sowie Tory      | `SowieTory/`     | `sowa3`               | arcade (Sowi Silnik, moduły ES, pseudo-3D) |
| Sowie Ogrody    | `SowieOgrody/`   | `ogrody`              | idle (moduły ES, `ogrod/`)                 |
| Łącz i Hoduj    | `LaczIHoduj/`    | `szklarnia`           | merge / idle (moduły ES)                   |

Szósta gra to **Sowie Trójki** (folder `SowieTrojki/`, identyfikator `trojki`, gra logiczna „match-3” z Sówką — Analiza 5; `SowieTrojki/docs/Documentation.md`). Do 2026-11-23 działała jako podgląd poza menu (bez zapisu — bramka zapisu w SowieCloud, rozdział „SowieCloud”); od etapu M5 (2026-11-23, po akceptacji właściciela i opublikowaniu reguł z grą `trojki`) jest w rejestrze, w menu (karta „Las”), w `GAME_IDS` i w regułach Firestore: postęp w dokumencie `sowiegry/profil/sowiegry_gry/trojki`, zadania dnia i osiągnięcia Sowiej Akademii, zdjęcia 56–58 Galerii i „Rekordy”.

Siódma gra — **Sowia Farma** (folder `SowiaFarma/`, identyfikator `farma`, przytulna gra farmerska — Analiza 8;
`SowiaFarma/docs/Documentation.md`) — od 2026-12-01 jest w menu, a od 2026-12-02 zapisuje stan w chmurze (od 2026-11-29 powstawała jako podgląd bez
zapisu pod adresem `SowiaFarma/`; etapy F1 — logika, F2 — świat i sterowanie, F3 — docelowe grafiki farmy w `SowiaFarma/render/ground.js`
i `SowiaFarma/render/art/`, zaakceptowane 2026-11-30 na obrazku ze skryptu `scripts/farma-grafiki.cjs`; F4 — wnętrza
domu i szklarni jako sceny na płótnie, `SowiaFarma/data/scenes.js` i `SowiaFarma/render/interior.js`; F5 — ulica
miasteczka Sowiogród jako scena, `SowiaFarma/data/town.js` i `SowiaFarma/render/town.js`; F6 — ekwipunek:
rysowane ikony (`SowiaFarma/render/art/items.js`, `SowiaFarma/render/items.js`), plecak w grupach, ostrzeżenie
„Plecak pełny!”, skrzynia w obie strony, zasięg zraszaczy i strachów; F7 — gołębie i dziki w stylu F3
(`SowiaFarma/render/creatures.js`), pełna pogoda na ekranie (`SowiaFarma/render/weather.js`), rysowane ikony pogody;
F8 — pory roku, festyny, zadania od Wujka Romana (`SowiaFarma/sim/tutorial.js`), ozdoby farmy, dźwięk i trzy melodie
(`farma`, `farma-dom`, `farma-miasteczko` w `assets/audio/`), pełny podgląd do testów; Sówka ląduje
tylko na wolnych kafelkach i przy przeciąganiu okrąża budynki; roślina premium Kalafior z nasionami za Wypluffki,
o każdej porze roku — z 20% siewów wyrasta niespodzianka Kozi kalafior, o której instrukcje dla gracza milczą; opis:
`SowiaFarma/docs/Documentation.md`, rozdz. 5.1; od etapu M3 Analizy 14, 2026-12-21, także 6 kozich odmian zwykłych
roślin — Rzodkiewki, Tulipana, Truskawki, Słonecznika, Dyni i Kapusty — z 10% siewów, rozdz. 9zzr). **Od F9a (2026-12-01)** Farma jest siódmą grą w rejestrze
(`farma`, `kind: "idle"`, `demo: false` — bez karty w wersji demo), ma kartę „Farma” w Sowiej Dziupli i w menu,
`<body data-sowie-game="farma">` (Sowia Akademia, zdjęcia 59–64 Galerii — od K9 także 65–69, Rekordy, roślinki na półce Dziupli) i jest
w `firestore.rules`. **Od F9b (2026-12-02 — właściciel opublikował reguły)** `"farma"` jest
w `GAME_IDS`: stan farmy zapisuje się w dokumencie `sowiegry/profil/sowiegry_gry/farma`, podsumowanie
w `profil.records.farma`, a rzeczy Farmy za Wypluffki (W8 — zapasy) są w Sowim Butiku (szczegóły:
`SowiaFarma/docs/Documentation.md`, rozdz. 9a i 13). Od 2026-12-02 (poprawki F10): pora roku 28 dni, kalendarz
w Sowim Domu, blokada zakupu przy pełnym plecaku („Brak miejsca”), pole do 14 × 10 i szklarnia do 80 miejsc (mapa
farmy 22 × 26) — `SowiaFarma/docs/Documentation.md`, rozdz. 9b. **Drugi etap — Kopalnia** (Analiza 9, zaakceptowana
2026-12-02): etap K1 — sama logika (`SowiaFarma/data/mine.js`, `SowiaFarma/sim/mine.js`, gracz-symulator
`SowiaFarma/sim/mine-bot.js` i `scripts/farma-kopalnia-symulacja.mjs`, łupy z kopalni w `SowiaFarma/data/items.js`,
stan `adventure.mine` i `fossils` w zapisie farmy; w grze jeszcze niewidoczna) — `SowiaFarma/docs/Documentation.md`,
rozdz. 9c; etap K2 — grafiki kopalni (`SowiaFarma/render/art/mine.js`, `SowiaFarma/render/art/outfits.js`, ikony łupów
w `SowiaFarma/render/art/items.js`) na obrazku do akceptacji `Analizy/ANALIZA_9_kopalnia_grafiki_K2.png`
(`scripts/farma-kopalnia-grafiki.cjs`) — rozdz. 9d, zaakceptowane 2026-12-03; etap K3 — kopalnia w normalnej grze (od 2026-12-03;
brama do Lasu, Przedsionek, poziomy, powrót i wynik; `SowiaFarma/world/mine-scene.js`,
`SowiaFarma/render/mine.js`, `SowiaFarma/ui/mine-sheets.js`) — rozdz. 9e; etap K4 — walka (ćmy latają i atakują
z ostrzeżeniem, ataki trzech klas, umiejętności, mikstury z paska walki, omdlenie; `SowiaFarma/sim/combat.js`) — rozdz. 9f;
etap K5 — wydarzenia (boss Ćma Księżycowa z pyłkiem, wezwanymi ćmami i szarżą, obrona kózki przed pająkami, wózek
Kreta Wiesława, skrzynia-zagadka z rysunkiem na ścianie; pasek wydarzenia `[data-mine-event]`, arkusze `merchant`
i `puzzle` w `SowiaFarma/ui/mine-sheets.js`, `merchantOffers` / `buyFromMerchant` w `SowiaFarma/sim/mine.js`) — rozdz. 9i;
etap K5b — miejsca wypraw: drogowskaz w Przedsionku (`PLACES`, `choosePlace`, `placeOpen`, rekordy w `mine.places`)
i Ciemny Las (strefy, przeszkody, szkodniki „cute” — mszyca z siostrą, ślimak z muszelką i śluzem, gąsienica, ćma
bukszpanowa — boss Królowa Bielinków; grafiki `SowiaFarma/render/art/forest.js`) — rozdz. 9j.
Etap K6 (2026-12-03) — Kuźnia Kozy Bogny na ulicy Sowiogrodu (`TOWN_W = 41`, port od `PORT_X = 34`
w `SowiaFarma/data/town.js`; `SowiaFarma/sim/forge.js` — kucie od razu za Dziupaki i rudę z plecaka i skrzyni,
kilof po kolei z `PICK_COSTS`, herbatka; arkusz `SowiaFarma/ui/forge-sheets.js`; otwiera się razem z kopalnią —
`mineOpen` / `shopOpen` w `SowiaFarma/sim/economy.js`) i gablota na skamieniałości (ulepszenie `gablota` w Stolarni,
mebel `showcase` w chatce, `fossilShowcase` w `SowiaFarma/render/interior.js`) — rozdz. 9n.
Poprawki z 2026-12-06 — „Fruuu” w skrzyni w domu (każdy przedmiot da się wyrzucić po pytaniu „Czy na pewno kcesz
zrupić Fruuu [nazwa]?”; `discardFromChest` w `SowiaFarma/sim/actions.js`, `discard(key)` w `SowiaFarma/ui/sheets.js`)
i okno skrzynki sprzedaży z potwierdzeniem (stuknięcie niczego nie sprzedaje; „Do skrzynki”, „Wyjmij”, „Sprzedaj
wszystkie plony”, „Zostaw”; `boxCrops`, `shipAllToBox`, `takeFromBox`, `boxValue` w `SowiaFarma/sim/economy.js`,
`shipBox()` w `SowiaFarma/ui/sheets.js`) — rozdz. 9o.
Etap K7 (2026-12-06) — muzyka i dźwięki kopalni: 4 motywy (`farma-przedsionek`, `farma-kopalnia`, `farma-walka`,
`farma-boss` — `lobbyTheme`, `caveTheme`, `fightTheme`, `bossTheme` w `scripts/make-audio.mjs`; `stageTheme` dostał
opcje `pluck`, `harmonics`, `after`) i 19 odgłosów (kilof, kamień, kryształ, drewno, machnięcie, gwiazdka, „puf”,
szelest, tupot, „ojej”, łyk, ostrzeżenie, faza bossa, umiejętność, drabina, skrzynka, fanfara, omdlenie, powrót);
`MINE_MUSIC`, `MINE_MUSIC_CALM`, `MINE_MUSIC_FADE`, `MINE_SOUNDS` w `SowiaFarma/config.js`, `fightMood` (spokój /
walka / boss) w `SowiaFarma/sim/combat.js`, `musicName`, `mineMood`, `jingle`, `rockSounds`, `preloadMineSounds`
w `SowiaFarma/main.js` — rozdz. 9p.
Reszta etapu K8 (2026-12-06) — wygląd z Sowiego Butiku w kopalni (tylko wygląd, kupowany raz): `LOOKS`, `LOOK_IDS`,
`LOOK_BUTIK`, `ROCKET_RIDE` w `SowiaFarma/data/mine.js`; `lookOn`, `activeLook`, `toggleLook`, `claimButikLooks`
i pola `looks` / `looksOff` w `SowiaFarma/sim/mine.js`; rysunki `teapotHelmet`, `galaxyHat`, `whaleFeatherHat`,
`whaleLamp`, `rocketCart`, `paintLookIcon` w `SowiaFarma/render/art/outfits.js`; lista „Zdejmij” / „Załóż”
w Przedsionku (`looks(mine)` w `SowiaFarma/ui/mine-sheets.js`); zjazd Wagonikiem-rakietą (`ride`, `rideView`,
`rideStep` w `SowiaFarma/main.js`, `drawOwlOnMap` w `SowiaFarma/render/world.js`); pięć rzeczy `farma:lampa-humbak`,
`farma:helm-czajniczek`, `farma:kapelusz-humbak`, `farma:kapelusz-galaktyka`, `farma:wagonik-rakieta`
w `shared/meta/wypluffki.js` (półka „Sowia Farma · Kopalnia”) — rozdz. 9q.
Etap K9 (2026-12-06) — kopalnia w całym Sowim Świecie: pola `mineBest`, `mineRuns`, `bosses`, `goatsSaved`, `moths`,
`fossils` w `summaryOf` (`SowiaFarma/state.js`) i w zdarzeniu `IDLE` (`reportProgress` w `SowiaFarma/main.js`, z polem
`runDepth` bieżącej wyprawy); metryki `farmaMineDepth`, `farmaMineRuns`, `farmaBosses`, `farmaGoatsSaved`, `farmaMoths`,
`farmaFossils` (typ `max` z sum farmy — postęp sprzed K9 też się liczy) i `farmaRunDepth` w `shared/meta/academy.js`;
zadania dnia `farma-depth` i `farma-moths`, osiągnięcia `gorniczka`, `pogromczyni-ciem`, `pasterka-kozek`, `kolekcjonerka`;
pięć pól kopalni w Rekordach (`IDLE_SUMMARY` w `shared/menu/owl-tab.js`); zdjęcia 65–69 Galerii (`shared/owl-gallery.js`,
miniatury w `assets/gallery-thumbs/`); trzy ozdoby Dziupli (`okno:kopalnia`, `sufit:krysztal`, `zabawka:helm-garnek`
w `shared/dziupla/items.js`); 9. karta „Kopalnia i wyprawy” w `GUIDES.farma`; rysowana ikonka Packi na muchy w Sowim
Butiku (od 2026-12-06 razem ze wszystkimi ikonkami Butiku w `shared/dziupla/butik-icons.js` — rozdz. „Ikonki Sowiego
Butiku”); strojenie z symulatorem
(`scripts/farma-kopalnia-symulacja.mjs`) i pomiar `perf-bench` „boss i ok. 10 ciem” — rozdz. 9r.
Etap P6 (2026-12-08) — przyjaźnie Sowiej Farmy w całym Sowim Świecie: pola `town` (mieszkańcy z co najmniej 6 kwiatkami)
i `bells` (dzwoneczki kózek) w `summaryOf`, a w zdarzeniu `IDLE` — `friends`, `town`, `petals`, `gifts`, `bells`;
metryki `farmaFriends`, `farmaTown`, `farmaPetals`, `farmaGifts`, `farmaBells` (typ `max` z sum farmy) w
`shared/meta/academy.js`; zadanie dnia `farma-gifts`, osiągnięcia `dusza-towarzystwa` i `przyjaciolka-miasteczka`
z rysowanymi ikonkami (nowy `shared/meta/achievement-icons.js`, klasa `.menu-achievement-icon` w `menu.css`); Rekordy
„Przyjaciele (10 kwiatków)” i „Podarowane prezenty”; zdjęcia 70–71 Galerii; ozdoba Dziupli `sufit:dzwoneczki`; 10. karta
„Przyjaciele i prezenty” w `GUIDES.farma`; service worker v22 — `SowiaFarma/docs/Documentation.md`, rozdz. 9zg.
Etap P8 (2026-12-13) — Sowie Drzewko Sowiej Farmy: w zdarzeniu `IDLE` farmy pole `tree` (listki w drzewku —
`treeView(state).spent`), metryka `farmaTree` (typ `max`), osiągnięcie `rozlozyste-drzewko` „Rozłożyste drzewko”
z rysowaną ikonką; karta „Przyjaciele i prezenty” wspomina listek do Sowiego Drzewka — `SowiaFarma/docs/Documentation.md`,
rozdz. 9zi.
Etap P9 (2026-12-13) — ikonki Sowiej Farmy bez emoji: nowy `SowiaFarma/ui/svg-icons.js` (rysowane ikonki SVG
Poranka, mapy, kalendarza, festynu i tablicy, Przedsionka i paska kopalni), `WEATHERS` Farmy bez pola `icon`; części
wspólne bez zmian — `SowiaFarma/docs/Documentation.md`, rozdz. 9zj.
Etap R7 (2026-12-13) — nowe rośliny Sowiej Farmy w Sowim Świecie: osiągnięcia `zielnik-30` „Zielnik”, `zielnik-60`
„Pełny zielnik” i `zielnik-90` „Wielki zielnik” (metryka `farmaSpecies` — 30 / 60 / 90 gatunków) z rysowanymi
ikonkami (pomocniki `star` i `herbarium` w `shared/meta/achievement-icons.js`); 11. karta „Większa farma i rośliny
niezwykłe” w `GUIDES.farma` — `SowiaFarma/docs/Documentation.md`, rozdz. 9zr.
Etap KU5 (2026-12-14) — Kuchnia Sowiej Farmy w Sowim Świecie: zadanie dnia `farma-cook` „Ugotuj 3 dania w Sowiej
Farmie” (metryka `farmaCooked`, `delta` 3 — przyrost `gains.cooked`), osiągnięcia `kucharka` „Kucharka” i
`szefowa-kuchni` „Szefowa kuchni” (metryka `farmaDishes` — różne ugotowane dania, 10 / 25) z rysowanymi ikonkami
w `shared/meta/achievement-icons.js`, dwa wiersze Rekordów Farmy (`cooked` „Ugotowane dania”, `dishes` „Różne dania”
w `shared/menu/owl-tab.js`), 12. karta „Kuchnia i Koszyk na drogę” w `GUIDES.farma` —
`SowiaFarma/docs/Documentation.md`, rozdz. 9zw.
Etap Z4 (2026-12-14) — Zagroda Sowiej Farmy w Sowim Świecie: zadanie dnia `farma-pet` „Pogłaszcz 3 roślinki
w Zagrodzie Sowiej Farmy” (metryka `farmaPetted`, `delta` 3 — przyrost `gains.petted`), osiągnięcia
`zagroda-w-komplecie` „Zagroda w komplecie” (metryka `farmaPenSpecies` — 5 roślinek-zwierzątek ze zbiorem) i `sto-jajek`
„Sto jajek” (metryka `farmaEggs` — 100 jajek) z rysowanymi ikonkami w `shared/meta/achievement-icons.js`, dwa wiersze
Rekordów Farmy (`pen` „Składniki z Zagrody”, `petted` „Pogłaskane roślinki” w `shared/menu/owl-tab.js`), 13. karta
„Zagroda” w `GUIDES.farma` — `SowiaFarma/docs/Documentation.md`, rozdz. 9zza.
Uwagi właściciela do pralni (2026-12-15) — nowa rzecz Sowiego Butiku `farma:drugi-sznurek` „Drugi sznurek na pranie”
(599, epicki, `requires: "farma"`, kupowana raz, w `READY_IDS` — `shared/meta/wypluffki.js`) z rysowaną ikonką
w `shared/dziupla/butik-icons.js`; Farma odbiera ją z dziennika `kupione` (`claimButikLine` w
`SowiaFarma/sim/laundry.js`, pole `pralnia.secondLine`) — `SowiaFarma/docs/Documentation.md`, rozdz. 9zzh.
Etap PR7 (2026-12-15) — Pralnia pod Bąbelkiem w Sowim Świecie: zadanie dnia `farma-wash` „Wypierz 2 kosze w Sowiej
Farmie” (metryka `farmaWashed`, `delta` 2 — przyrost `gains.washed`), osiągnięcia `pralnia-pod-babelkiem` „Pralnia pod
Bąbelkiem” (metryka `farmaBaskets` — 50 wydanych koszy) i `babelkowa-mistrzyni` „Bąbelkowa mistrzyni” (metryka
`farmaGoldBaskets` — 25 koszy na ★★★) z rysowanymi ikonkami w `shared/meta/achievement-icons.js`, dwa wiersze Rekordów
Farmy (`washed` „Wyprane kosze”, `washBest` „Najwięcej koszy w jeden dzień” w `shared/menu/owl-tab.js`), 14. karta
„Pralnia pod Bąbelkiem” w `GUIDES.farma`, pięć odgłosów pralni z `scripts/make-audio.mjs` (`babelki`, `beben`, `psss`,
`tykanie`, `fiu`) — `SowiaFarma/docs/Documentation.md`, rozdz. 9zzi.
Etap L6b (2026-12-21) — Las za farmą w Sowim Świecie: zadanie dnia `farma-forage` „Zbierz 8 rzeczy w Lesie za
farmą” (metryka `farmaForaged`, `delta` 8 — stan farmy z trybem `max`), osiągnięcia `lesna-zbieraczka` „Leśna
zbieraczka” (`farmaForaged` 300), `cisza-w-lesie` „Cisza w Lesie” (`farmaImps` 100 — przegonione chochliki)
i `album-ciem` „Album ciem” (`farmaAlbum` 12 — ćmy w Albumie ciem) z rysowanymi ikonkami
w `shared/meta/achievement-icons.js`, cztery wiersze Rekordów Farmy (`foraged`, `imps`, `album`, `truffles`
w `shared/menu/owl-tab.js`), 15. karta „Las za farmą” w `GUIDES.farma` — `SowiaFarma/docs/Documentation.md`,
rozdz. 9zzo.
Etap F12 (2026-12-03) — 28 nowych ozdób z Przytulnego Gniazdka na farmie, w szklarni i w Sowiogrodzie
(`SowiaFarma/render/art/decor.js`) — rozdz. 9g. Etap F13 (2026-12-03) — balans ozdób: część za Dziupaki w Gniazdku,
część to nagrody z wypraw (boss, skrzynia-zagadka, kózka, rekord głębokości — `awardDecor`, `awardDepthDecor`
w `SowiaFarma/sim/economy.js`), część z Sowiego Butiku (8 ozdób Farmy w `shared/meta/wypluffki.js`, odbiór
z dziennika `kupione` — `claimButikDecor`); pole `source` w `DECOR` (`SowiaFarma/data/items.js`) zostawia miejsce na
ozdoby wędrownych kupców z etapu 3 — rozdz. 9h. Narzędzia Farmy za Wypluffki (Konewka-czajniczek, Konewka-humbak, Złota
motyka-łopatka, Sierp-księżyc) mają od decyzji właściciela z 2026-11-29 ograniczoną liczbę użyć
(`SowiaFarma/data/items.js`, `PREMIUM_TOOLS`; opisy w `shared/meta/wypluffki.js`; sprzedaż w Butiku — etap W8).

Identyfikatory w bazie są stałe (są wpisane w opublikowane reguły Firestore) i nie zmieniają się przy zmianie nazw gier ani folderów. **Sowie Tory** (etap E5, folder `SowieTory/`) od E5f zastąpiły dawną **Sowa3** z tym samym identyfikatorem `sowa3` — rekordy, top 10 i historia są wspólne, a dawny folder `Sowa3/` (do 2026-11-02 strona przekierowania) jest usunięty (`SowieTory/docs/Documentation.md`). **Sowa w Chmurach** (etap E6, folder `SowaWChmurach/`) od E6f zastąpiła dawną **SowaJumper** z tym samym identyfikatorem `jumper` — dawny folder `SowaJumper/` (do 2026-11-02 strona przekierowania) jest usunięty (`SowaWChmurach/docs/Documentation.md`). **Sowie Ogrody** (etap E7) przebudowano w tym samym folderze: od E7e `SowieOgrody/index.html` to nowa odsłona (moduły ES w `SowieOgrody/ogrod/`, stan w wersji 3 w polu `state` z migracją ze stanu wersji 2 i przeniesieniem zapisu z czasu podglądu — pola `preview`; `SowieOgrody/docs/Documentation.md`), dawna gra (`script.js`) została usunięta, a dawny adres podglądu `SowieOgrody/nowa.html` (do 2026-11-02 przekierowanie do `./`) jest usunięty. **Łącz i Hoduj** (etap E8, folder `LaczIHoduj/`) od E8e zastąpiła dawną **Sowią Szklarnię** z tym samym identyfikatorem `szklarnia` — gra logiczna typu merge (łączenie takich samych roślin na półkach 7 × 9; łańcuchy roślin i hybrydy, zamówienia sowich sąsiadek, odnawianie 10 pomieszczeń, przeszkody Pracu i Amic, kózki-wzmacniacze, Basen Humbaka, pakiet startowy z dawnej Szklarni); stan w wersji 2 w polu `state` dokumentu gry (zapis z czasu podglądu — pole `preview` — przenoszony), a dawny folder `SowiaSzklarnia/` (do 2026-11-02 strona przekierowania) jest usunięty (`LaczIHoduj/docs/Documentation.md`). Od E8e żadna gra nie ładowała już dawnych modułów SowieCore, a w E9a usunięto je z repozytorium (rozdział „Usunięte w E9a”). **Sowia Ucieczka** (etap E4) zastąpiła dawny **SowaRunner** z tym samym identyfikatorem `runner` — rekordy, top 10 i historia są wspólne, a dawny folder `SowaRunner/` (do 2026-11-02 strona przekierowania) jest usunięty (`SowiaUcieczka/docs/Documentation.md`). Stare adresy gier usunięto w zadaniu 9.5 (decyzja właściciela z 2026-11-02, rozdział „Dług techniczny i decyzje E9”) — gry otwiera się z menu. Wspólna warstwa w `shared/` zapewnia rejestr gier, **zapis postępu w Firestore (`SowieCloud`)**, ekran hasła, profil, kosmetyki, misje, Sowią Akademię, Galerię Sów, instrukcje, ustawienia, audio, pauzę i powiadomienia. Plan dalszych zmian: `Analizy/` — od 2026-11-24 kolejność: szybsze testy w GitHubie (T0), **Sowia Dziupla** z **Wypluffkami** (udawane mikropłatności, panel admina `Admin/`; Analizy 7 i 7b), potem **Sowia Farma** (Analiza 8) i audyt kodu z komentarzami (etap F11), od 2026-12-20 kopia zapasowa i przywracanie danych w panelu admina (W10, rozdział „Kopia zapasowa i przywracanie — `SowieCloud.backup`”); każdy etap zaczyna się na polecenie właściciela; stan prac: `Analizy/STAN_PRAC.md`, punkt 0.8.

## Struktura główna

```text
index.html                (od 2026-11-29 ekran startowy — Sowia Dziupla; treść rysuje shared/dziupla/; do 2026-11-29 podgląd dziupla.html)
menu.html                 (dawne menu główne z zakładkami — do 2026-11-29 index.html; treść rysuje shared/menu/; zostaje do etapów D6–D7)
demo.html                 (wersja demo — własne menu gier bez hasła i zapisu i plansza o Sowiej Farmie; shared/menu/demo.js, demo.css, assets/demo/)
config/
  firebase-config.js      (window.firebaseConfig — od 2026-11-23 projekt sowiegry-1e1f9; wcześniej rpg-dataslate-relay)
shared/
  sowie-platform.js       (rejestr gier, stałe, zdarzenia, ?seed= i ?testNow=)
  sowie-cloud.js          (SowieCloud — jedyny moduł z Firestore i pamięcią przeglądarki)
  password-gate.js        (ekran „Hasło sowy”, sówka ładowania, pasek offline, pytanie o nowszy postęp)
  owl-gallery.js          (Galeria Sów — dane zdjęć i odblokowania; widok w shared/menu/gallery.js)
  cute-ui.css             (zmienne kolorów, ekran hasła i nakładki chmury, ograniczenie ruchu)
  pwa.js                  (rejestracja service workera)
  engine/                 (Sowi Silnik — moduły ES: pętla, widok, kamera, gesty, sceny, powłoka telefonu, atlas grafik, automat płynności, licznik ?perf=1…)
  world/                  (Sowi Świat — tokeny kolorów, czcionka, Sówka, gatunki sów, katalog grafik postaci)
  ui/                     (wspólny interfejs gier: HUD, komunikaty, okna, menu pauzy, ekran wyników, ui.css; od W4 swatch.js — główka sowy w kolorach palety, Duszek, Sowa Noir, Sowa Alchemik, Sowa Czarodziej, Sowa Cyberpunk, Sowa Postapo, Sowiedźmin, Sowa Duszkołap, Sowa Zombie i Sowa Mistrz Gry)
  meta/                   (SowieProgress — zdarzenia; academy.js — Sowia Akademia; shop.js — Sowi Butik; wypluffki.js — Wypluffki: katalog i zasady (Analiza 7b); missions.js — misje garderoby; guides-data.js — instrukcje)
  dziupla/                (Sowia Dziupla — moduły ES (Analiza 7, od D1): items.js — miejsca i ozdoby, state.js — zapis, odblokowania, półka z roślinkami z gier; od D2: main.js — strona Dziupli (od 2026-11-29 ekran startowy index.html; wcześniej podgląd dziupla.html), art.js — rysunki pokoju, plants.js — doniczki i roślinki, doladuj.js — „Doładuj Wypluffki” (W3), dziupla.css; od D3 + W4: sheet.js — pełnoekranowe arkusze i stos Escape, butik.js — Sowi Butik i wspólna logika zakupu, szafa.js — Szafa, bank.js — „wpłynęło…” i ulotka oferty dnia; od D4: dekorator.js — Dekorator Dziupli; od 2026-12-06: butik-icons.js — rysowane ikonki Sowiego Butiku)
  menu/                   (menu — strona menu.html, od 2026-11-29 otwierana z „Więcej” w Dziupli — moduły ES: zakładki Gry, Jak grać, Galeria, Sowa; menu.css; menu wersji demo)
SowiaUcieczka/            (Sowia Ucieczka — przebudowany SowaRunner, moduły ES na Sowim Silniku; docs/)
SowieTory/                (Sowie Tory — przebudowana Sowa3 (E5), moduły ES na Sowim Silniku; docs/)
SowaWChmurach/            (Sowa w Chmurach — przebudowana SowaJumper (E6), moduły ES na Sowim Silniku; docs/)
LaczIHoduj/               (Łącz i Hoduj — przebudowana Sowia Szklarnia (merge, E8); moduły ES; docs/)
SowieTrojki/              (Sowie Trójki — gra match-3 z Sówką (Analiza 5), od M5 w menu i z zapisem; moduły ES; docs/)
SowieFiolki/              (Sowie Fiolki — przelewanie kolorów między fiolkami (Analiza 16), nagroda za event Sowa Alchemik; identyfikator `fiolki`; w rejestrze gier, ukryta do zdobycia nagrody; moduły ES; docs/)
SowiPupil/                (Sowi Pupil — opieka nad zwierzątkiem (Analiza 17); identyfikator `pupil`; od 2026-12-29 w rejestrze gier, menu i z zapisem; bez wersji demo; moduły ES; docs/)
SowiaFarma/               (Sowia Farma — gra farmerska (Analiza 8), od 2026-12-02 z zapisem w chmurze: data/, sim/, world/, render/, ui/; docs/)
Admin/                    (Sowi Bank — panel admina Wypluffków (Analiza 7b, W2): index.html, admin.js, admin.css; docs/)
SowieEventy/              (Sowie Eventy — eventy obejmujące wszystkie gry (Analiza 15): rejestr.js, silnik/, podfolder na każdy event; docs/)
lab/                      (Sowie Laboratorium — strona testowa silnika na telefonie: postacie, gesty, informacje)
assets/icons/             (ikona aplikacji SVG i PNG)
assets/svg/               (źródła SVG postaci: sowa/, garderoba/, kozki/, humbak/, pracu/, amic/, liscie/, interfejs/, trojki/)
assets/fonts/             (Fredoka 500 i 700 z polskimi literami, WOFF2, licencja OFL.txt)
assets/gallery-thumbs/    (miniatury zdjęć Galerii Sów, WebP 400 i 600 px)
assets/audio/             (dźwięki: sfx/ — 74 efekty (od 2026-12-29 także `przelanie` i `korek` Sowich Fiolek oraz 8 odgłosów Sowiego Pupila, od F8 także odgłosy Sowiej Farmy, od K7 — 19 odgłosów kopalni, od Z2 — pogłaskanie i 4 głosy roślinek-zwierzątek z Zagrody, od PR7 — 5 odgłosów Pralni pod Bąbelkiem: bąbelki, szum bębna, „psss” żelazka, tykanie robota, „fiu” porwanej skarpetki), music/ — 19 motywów: menu, pieśń humbaka, Sowia Ucieczka, Sowa w Chmurach, 4 plansze Sowich Torów, ogród, Łącz i Hoduj, Sowia Farma — farma, dom, Sowiogród, od K7 Przedsionek kopalni, kopalnia, walka i boss, od PR3 Pralnia pod Bąbelkiem, a od 2026-12-29 Sowi Pupil; audio.json, LICENSES.md)
manifest.webmanifest      (PWA)
sw.js                     (service worker — w katalogu głównym, żeby obejmował całą stronę)
scripts/make-icons.cjs    (generowanie ikon PNG z SVG)
scripts/make-fonts.py     (budowa czcionek Fredoka z polskimi literami — jednorazowo, wynik w repo)
scripts/make-audio.mjs    (syntezator efektów i muzyki → MP3 + manifest; wynik w repo)
scripts/make-thumbs.cjs   (miniatury WebP Galerii Sów 400 i 600 px → assets/gallery-thumbs/)
scripts/farma-zrzuty-demo.cjs (zrzuty z Sowiej Farmy na planszę w demo → assets/demo/farma-*.webp)
scripts/perf-bench.cjs    (pomiar płynności gier na profilu telefonu właściciela — ręcznie, nie w CI; Analiza 6, W7; także Sowie Trójki i od 2026-11-30 Sowia Farma: spokój, przeloty, przeciąganie)
scripts/trojki-strojenie.mjs (strojenie ruchów i progów gwiazdek Sowich Trójek symulatorem — ręcznie, nie w CI)
scripts/farma-symulacja.mjs (kamienie milowe ekonomii Sowiej Farmy graczem-symulatorem — ręcznie, nie w CI)
scripts/farma-grafiki.cjs (obrazek z grafikami F3 Sowiej Farmy → Uzyte_Grafiki/farma_grafiki_F3.png — Chromium z Playwrighta, pliki gry z dysku przez page.route, bez serwera i bazy; ręcznie, nie w CI)
tests/
  e2e/            (testy Playwright; telefon/ — testy na profilach telefonów)
  unit/           (testy node --test)
  rules/          (testy reguł Firestore na emulatorze)
firebase.json     (tylko emulator Firestore)
firestore.rules   (reguły Firestore — kopia reguł opublikowanych przez właściciela 2026-12-29; nie zmieniać)
playwright.config.js
SowieOgrody/      (Sowie Ogrody — nowa odsłona (E7): index.html, ogrod/ — moduły ES; docs/)
Obrazki/          (71 zdjęć Galerii Sów: sowy, kozy, humbaki, rośliny ozdobne, od F9 warchlak i gołąb, od K9 ćmy i geoda)
Analizy/          (STAN_PRAC.md — stan prac, UWAGI_WLASCICIELA.md, TESTY_NA_TELEFONIE.md, materiały na przyszłość — rozdz. „Dokumentacja planu”)
Uzyte_Grafiki/    (Atlas_Grafik.html — wszystkie grafiki gier z numerami ID i opisami; pliki pomocnicze atlasu)
docs/
.github/workflows/js-check.yml
```

## Kolejność skryptów na każdej stronie

Na początku `<head>` każdej strony (menu, gry, Laboratorium), ścieżki względne:

1. `config/firebase-config.js`
2. `shared/sowie-platform.js`
3. `shared/sowie-cloud.js`
4. `shared/password-gate.js`
5. `shared/pwa.js` (od E2a)

Dopiero potem `owl-gallery.js` z `defer` oraz moduł strony (`shared/menu/menu.js` w menu, `main.js` w grach; Sowie Ogrody — `ogrod/main.js`). Sowia Akademia od E9b jest modułem ES (`shared/meta/academy.js`), który importuje SowieProgress — tworzy się więc razem z modułem strony, gdy `window.SowieCloud` już istnieje. Od E9a nie ma już `sowie-core.js` ani innych dawnych modułów, od E9b — klasycznego `sowie-academy.js`. Test `tests/unit/architecture.test.mjs` pilnuje tej kolejności.

## Menu główne (`menu.html`, `shared/menu/`) — etap E3

**Od 2026-11-29 (decyzja właściciela)** ekranem startowym SowieGry jest **Sowia Dziupla** (`index.html` — rozdział
„Sowia Dziupla” niżej). Opisane tu menu z zakładkami to do tego dnia `index.html`; teraz jest pod adresem
**`menu.html`** (plik przeniesiony `git mv` bez zmian w treści poza tytułem „Menu — SowieGry”, komentarzem i przyciskiem
powrotu) i prowadzą do niego „Więcej” i „Galeria” w Dziupli (Akademia, Rekordy, Jak grać, Galeria, Ustawienia), dopóki
te funkcje nie przejdą do Dziupli (Analiza 7, etapy D6–D7). Zmiany w menu od 2026-11-29: w `.menu-topbar` przed logo
odnośnik `a.menu-icon-button[data-icon="home"][data-menu-home]` (`href="./"`, `aria-label` „Wróć do Sowiej Dziupli”,
ikona domku z `ICONS.home`); w ustawieniach zamiast „Wypróbuj Sowią Dziuplę” — `a.menu-button.is-primary
[data-dziupla-home]` „Wróć do Sowiej Dziupli” (`href="./"`); adres `menu.html#ustawienia` otwiera zakładkę „Sowa”
przewiniętą do ustawień (`settingsLink` w `menu.js`). W trybie demo `menu.html` też przekierowuje do `demo.html`.

Nowe menu (Analiza 2, rozdz. 4.1) zastąpiło `shared/main-menu.js`, `shared/main-menu.css` i przyciski Akademii, Galerii i instrukcji doklejane do nagłówka. Telefon w pionie najpierw, od 768 px siatka kart. Wszystkie klikalne elementy to prawdziwe `<button>` / `<a>` z widocznym fokusem (`outline: 3px solid var(--niebieski)`, odstęp 3 px); cele dotyku ≥ 48 px; układ działa od 320 × 568 bez przewijania w bok.

### `menu.html` (do 2026-11-29 `index.html`)

- `<head>`: `viewport` z `viewport-fit=cover`, `theme-color` `#bfe9ff`, opis strony, manifest i ikony PWA (jak każda strona), `preload` czcionki `assets/fonts/fredoka-700.woff2` (`crossorigin`); style w tej kolejności: `shared/cute-ui.css` (ekran hasła i okna chmury), `shared/world/tokens.css`, `shared/ui/ui.css`, `shared/menu/menu.css`; skrypty: `config/firebase-config.js`, `shared/sowie-platform.js`, `shared/sowie-cloud.js`, `shared/password-gate.js`, `shared/pwa.js`, `shared/owl-gallery.js` (`defer`) i moduł `shared/menu/menu.js` (`type="module"` — wykonuje się po skryptach `defer`, więc `window.SowieOwlGallery` już istnieje; `window.SowieAcademy` tworzy importowany przez menu `shared/meta/academy.js`). Dawnych modułów (`sowie-core.js`, `notification-manager.js`, `game-guides.js`, `owl-gallery.css`) już nie ma — usunięte w E9a.
- `<body class="menu" data-sowie-menu>` (atrybut `data-sowie-menu` — razem z `data-sowie-game` stron gier — mówi `shared/meta/academy.js`, że strona ma mieć Sowią Akademię):
  - `.menu-sky` (`aria-hidden`) z trzema chmurami `.menu-cloud.is-1/2/3`;
  - `header.menu-header`: `.menu-topbar` z `h1.menu-logo` „SowieGry”, stanem zapisu `[data-cloud-status]` (`role="status"`, `aria-live="polite"`) i przyciskiem `[data-open-settings]` (`aria-label="Ustawienia"`); `.menu-hero`: przycisk `[data-hero-owl]` z płótnem 120 × 120 (`aria-label="Sówka — dotknij, żeby się przywitała"`) i dymek `.menu-bubble` z tekstem `[data-hero-text]` („Hu-hu! W co dziś gramy?”) oraz zadaniami dnia `[data-hero-tasks]`;
  - `main.menu-main` z czterema panelami `section.menu-panel[role=tabpanel]` (`tabindex="-1"`, `aria-labelledby` = przycisk zakładki): `#gry` (`[data-game-path]`, `[data-install-slot]`), `#jak-grac` (`[data-guides]`), `#galeria` (licznik `[data-gallery-count]`, filtry stanu `[data-gallery-filters]` i od uwagi G7 rodzaju `[data-gallery-kinds]` (oba z klasą `menu-gallery-filters`) — trzy przyciski `data-filter="all|unlocked|locked"` z `aria-pressed`: „Wszystkie”, „Odblokowane”, „Do zdobycia”, siatka `[data-gallery-grid]`), `#sowa` (`[data-owl-tab]`); ukryte panele mają `hidden`;
  - `nav.menu-tabs[role=tablist]` (`aria-label="Menu SowieGry"`) z czterema `button[role=tab]` (`id="tab-<zakładka>"`, `aria-controls`, `aria-selected`, `tabindex="-1"` poza wybraną, `data-tab`): Gry, Jak grać, Galeria, Sowa — każda z ikoną `<span data-icon="games|guide|gallery|owl">` (SVG wstawia `menu.js`) i podpisem.

### `shared/menu/menu.css`

- `box-sizing: border-box` dla wszystkiego w `.menu`; `html { scroll-padding-bottom: calc(96px + safe-area) }` (przewijanie do elementu omija dolny pasek); `body.menu`: kolor `--kontur`, tło `linear-gradient(180deg, --niebo-gora 0%, --niebo-dol 70%) fixed`, Fredoka 16 px / 1,45 (`--czcionka-tekst`), bez podświetlenia dotyku, `overscroll-behavior-y: none`;
- **tło ze zdjęcia** (`body.has-photo`): `linear-gradient(rgba(255,246,227,.55) → .88 przy 60%)` na `var(--menu-photo)` `center / cover fixed` i `--niebo-dol`;
- **chmury**: 160 × 48 px, `rgba(255,255,255,.75)`, dwa „kłęby” z `box-shadow` (40 px / −18 px, 88 px / −8 px), animacja `menuCloud` (`translate: 180vw 0`, 60 s liniowo w nieskończoność; chmura 2: skala 0,7, 85 s, opóźnienie −30 s; chmura 3: skala 0,85, 70 s, −50 s), start 14% / 42% / 70% wysokości;
- **nagłówek** i **treść**: szerokość `min(100%, 560px)`, wyśrodkowane, marginesy boczne `max(16px, safe-area)`; logo 30 px pogrubione, białe z konturem 6 px `--kontur` (`-webkit-text-stroke`, `paint-order: stroke fill`), `min-width: 0`; stan zapisu — „pigułka” min. 36 px, biel 80%, 14 px pogrubione, `data-state="offline|blad"` na czerwono (`--amic-czerwony`); przycisk ikony `.menu-icon-button` — koło 48 × 48, biel 85%, cień `0 4px 12px`; `.menu-icon-button[hidden]` — ukryty;
- **sówka i dymek**: przycisk 112 × 112 (przezroczysty), dymek biały, zaokrąglenie 20 px, cień, „ogonek” z trójkąta obramowania 10 px po lewej; tekst 18 px pogrubiony; zadania: kropki `.menu-dot` 12 px (szare, zrobione — `--monstera`) i napis `.menu-hero-count` bez łamania, zawijanie całości;
- **treść**: dół `calc(96px + safe-area)` (miejsce na pasek), tytuły sekcji `.menu-section-title` 24 px; **pasek zakładek** `fixed` na dole (z-index 50), siatka 4 kolumn, zaokrąglenie 22 px u góry, biel 96%, cień w górę; przyciski min. 60 px, ikona 26 px nad podpisem 15 px pogrubionym; wybrana zakładka — kolor `--monstera-ciemna`, tło złote 35%;
- **przyciski** `.menu-button`: min. 52 px, zaokrąglenie 16 px, biel z obwódką 2 px, 17 px pogrubione; `.is-primary` — biel na `--monstera` z dolnym „cieniem” 4 px `--monstera-ciemna`, 19 px; `.is-danger` — tekst `--amic-czerwony`; wciśnięcie: `translateY(1px) scale(.98)`;
- **ścieżka kart** `.menu-path`: siatka, odstęp 28 px; `svg.menu-path-line` (absolutnie pod kartami) z krzywą: kreska biała 90%, 14 px, zaokrąglone końce, `stroke-dasharray: 2 26` (rząd „kamyków”); **karta** `.game-card`: zaokrąglenie 24 px, biel 95%, cień `0 10px 28px`; na telefonie 360–767 px karty nieparzyste mają `margin-right: 7%`, parzyste `margin-left: 7%` (zygzak); ilustracja `.game-card-art` 128 px z gradientem `--biom-gora` → `--biom-dol` i płótnem na całą powierzchnię; plakietka przystanku (lewy górny róg, „1. Łąka”) i opcjonalnie „Nowe!” (złota, prawy róg — gdy gra w rejestrze ma `rebuilt: true`); treść: nazwa 23 px, opis, rekord (pogrubiony, cyfry stałej szerokości, gwiazdka 20 px `--zloto-ciemne`) — w trakcie wczytywania **szkielet** `.is-loading` (przezroczysty tekst, przesuwający się gradient `menuSkeleton` 1,2 s); akcje: siatka `1.3fr / 1fr` („Graj”, „Jak grać?”);
- **karta instalacji** `.menu-install`: biel 92%, zaokrąglenie 20 px, obwódka 2 px `--woda`; **Jak grać** `.menu-guide`: biel 90%, zaokrąglenie 22 px, tytuł 21 px, tor kart instrukcji dosunięty do prawej krawędzi;
- **galeria**: nagłówek z licznikiem (18 px, cyfry stałej szerokości); chipy `.menu-chips button` min. 48 px, „pigułki”, wybrany — złoty i pogrubiony; od uwagi G7 dwa rzędy filtrów (`.menu-gallery-filters`) — poniżej 600 px każdy rząd bez łamania, przewijany w bok (`overflow-x: auto`, bez paska przewijania, 6 px odstępu na obrys fokusu); siatka 2 kolumny (odstęp 12 px; ≥ 768 px — 3, ≥ 1100 px — 5); kafelek `.menu-tile` (zaokrąglenie 18 px, biel 95%, cień): zdjęcie 4 : 3 (`object-fit: cover`, tło zastępcze `--sowa-brzuszek`), tytuł 16 px, znaczek „Nowe!” (złoty, lewy górny róg), serduszko ulubionego (koło 32 px, prawy górny róg, `--serce`); zablokowany: zdjęcie `blur(9px) saturate(.6)` i `scale(1.12)`, kłódka w białym kole 44 px na środku, wymaganie 15 px, pasek postępu `.menu-progress` (8 px, zielone wypełnienie `scaleX`); nowe zdjęcie: animacja odwrócenia `menuFlip` 900 ms (od `rotateY(180deg)` i przyciemnienia, przez −12°);
- **przeglądarka zdjęć** `.menu-viewer`: `fixed` na cały ekran (z-index 9500), tło `#18121f`, siatka 3 rzędów (pasek: licznik „2 / 12” i zamknięcie; scena; informacje), `touch-action: none`; zdjęcie `object-fit: contain`, `transform-origin: center`, bez zaznaczania i przeciągania; przyciski poprzednie / następne po bokach sceny (ikona „następne” odbita dla poprzedniego); pod zdjęciem tytuł 21 px, autor i link „źródło: Pexels”, przyciski „Ulubione” i „Tło menu” (wciśnięte — złote tło, serduszko wypełnione);
- **zakładka „Sowa”**: karty `.menu-card` (biel 92%, zaokrąglenie 22 px), profil (płótno 96 px + poziom 20 px), listy `.menu-list` (wiersze na tle `--niebo-dol`, zaokrąglenie 14 px, pasek postępu na całą szerokość, zrobione — `--monstera-ciemna`), garderoba `.menu-wardrobe` (siatka `auto-fill, minmax(140px, 1fr)`, chipy `.menu-chip` min. 48 px, zablokowane z kłódką 18 px i przezroczystością 0,6, podpowiedź misji 13 px pod spodem), statystyki rekordów `.menu-stats` (kafelki `auto-fit, minmax(120px, 1fr)`, wartość 20 px), lista Top 10 `.menu-top`, opisy przełączników `small` 13 px; od E9b licznik w nagłówku karty `.menu-card h3 small` (15 px, grubość 500) i opis osiągnięcia `.menu-achievement small` (blok, 13 px, grubość 500); od E9c Sowi Butik: `.menu-card h4` (17 px, margines 4 px nad), wiersz `.menu-shop .menu-shop-row` (3 kolumny: `auto minmax(0, 1fr) auto`), opis `small` 13 px, obrazek `.menu-shop-swatch` / `.menu-shop-icon` 44 × 44 (ikona 28 px), przyciski min. 88 px szerokości (nieaktywne — przezroczystość 0,6);
- **komunikaty** w menu: `.menu > .sowie-toasts` — `fixed`, nad paskiem zakładek (`bottom: calc(92px + safe-area)`, z-index 60);
- **małe telefony (≤ 374 px)**: logo 26 px, stan zapisu tylko ikoną (napis ukryty wizualnie, zostaje dla czytników), sówka 88 px, tekst dymka 16 px;
- **≥ 768 px**: nagłówek i treść do 1100 px, ścieżka jako siatka 2 kolumn (linia ścieżki ukryta), pasek zakładek wyśrodkowany (560 px); **≥ 1100 px**: 3 kolumny kart;
- **ograniczenie ruchu** (`prefers-reduced-motion` albo `html.sowie-reduced-effects`): bez chmur, odwracania kart i animacji szkieletu.

### `shared/menu/menu.js` — wejście

- **Ikony**: każdy `[data-icon]` dostaje `ICONS[nazwa]`, przycisk ustawień — `ICONS.settings`.
- **Komunikaty**: `createToasts({ root: document.body })`; jeśli strona nie ma `window.SowieNotifications`, menu ustawia adapter `toast({ title, detail, reward, kind })` → jeden napis „tytuł · szczegół · nagroda” (3,2 s; `important` i `mission` jako „nagroda”) — z niego korzystają Akademia i Galeria.
- **Atlas postaci**: `createAtlas({ catalog: SPRITES, baseUrl: SVG_BASE })` z gatunkiem sowy z Sowiego Butiku (`linkSpecies(atlas, { onChange })` z `shared/meta/shop.js` — po przebudowie atlasu karty do przerysowania, sówka w profilu na nowo, przy ograniczeniu ruchu klatka statyczna; `sowie:shop-changed` przebudowuje widoczną zakładkę „Sowa”), budowany dla `80 × min(2, devicePixelRatio)` pikseli na jednostkę; po zbudowaniu karty są rysowane od nowa, zakładka „Jak grać” dostaje obrazki (jeśli była wyrenderowana bez nich i nie jest akurat widoczna — inaczej przy następnym pokazaniu), sowa w profilu się rysuje, rusza animacja.
- **Dźwięk**: `fetch(assets/audio/audio.json)` → `createAudio({ manifest, baseUrl, preloadOnUnlock: MENU_SOUNDS })` z `MENU_SOUNDS = ["klik", "hu-hu", "zakup", "rekord"]` (po pierwszym dotknięciu wczytują się tylko te 4 efekty), `connectAudioSettings(audio, SowieCloud)` (głośności z profilu), `bindUnlock(window, { ignore: gest w odnośniku a[href] })` — stuknięcie w „Graj” nie odblokowuje dźwięku i nie zaczyna pobierania ok. 230 KB efektów i muzyki tuż przed przejściem do gry (Safari / WebKit zgłasza przerwane pobieranie jako błąd strony); `audio.onChange`: odświeża suwaki w zakładce „Sowa” i — gdy dźwięk jest odblokowany, muzyka nie gra, a głośność muzyki i ogólna są > 0 — włącza pętlę `menu` (cicha muzyka menu). `sound(nazwa)` gra efekt tylko po odblokowaniu (przy pierwszym użyciu czeka na wczytanie pliku). Każde kliknięcie przycisku (nie odnośnika) gra „klik”. Brak manifestu → `console.warn`, menu działa bez dźwięku.
- **Zakładki**: `selectTab(id, { focus, scroll })` — nieznane id → `gry`; ustawia `aria-selected` i `tabindex` przycisków, `hidden` paneli, adres (`history.replaceState`: `gry` bez `#`, pozostałe `#jak-grac`, `#galeria`, `#sowa`; zapytanie `?…` zostaje; odnośnik do instrukcji jednej gry `#jak-grac-<gra>` zostaje bez zmian), przy zmianie przewija na górę, woła `onShow`. Klawiatura na pasku: ←/→ (w kółko), Home, End — wybór i fokus. `onShow`: „Jak grać” renderuje instrukcje przy pierwszym pokazaniu (albo gdy brakowało obrazków), „Galeria” — `render()`, „Sowa” — `renderOwlTab()`, „Gry” — układ ścieżki w następnej klatce. Start: zakładka z adresu (`#galeria`, `#sowa`, `#jak-grac`, `#jak-grac-sowa3` → zakładka „Jak grać” i przewinięcie do sekcji gry).
- **Stan zapisu**: `SowieCloud.onStatus` → `[data-cloud-status]` (`data-state` = status albo `test`, ikona + krótki napis z `cloud-status.js`, `aria-label` „Zapis: <opis>”) i opis w ustawieniach.
- **Sówka w nagłówku**: animator `createOwlAnimator()`; stuknięcie: skok 0,55 s (wysokość 0,28 j., parabola), potem „radość” 1,1 s i lądowanie (`land(0.8)`), kolejne powitanie z listy (`GREETINGS`: „Hu-hu! W co dziś gramy?”, „Hu-hu! Miło Cię widzieć!”, „Pracu Pracu znowu coś kombinuje…”, „Kózki uciekły do szklarni!”, „Liście monstery same się nie zbiorą!”) i „hu-hu”; rysowanie: płótno = rozmiar CSS × DPR, jednostka = bok / 1,7, sowa w (0,85; 1,6) o rozmiarze 1,1 z dodatkiem z garderoby. Zadania dnia: kropki z `taskProgress(SowieAcademy.snapshot())` bez zadania tygodnia i „Zadania dnia: X / 3”.
- **Karty gier**: `renderGameCards(...)` (niżej); `updateRecords()` — rekordy z `profil.records`, szkielet do `SowieCloud.isReady()`; `layout()` (tylko na zakładce „Gry”): krzywa ścieżki i rozmiar płócien = rozmiar CSS × DPR (zmiana → karta do przerysowania); `ResizeObserver` na ścieżce woła `layout()`; `IntersectionObserver` zaznacza widoczne płótna. „Jak grać?” na karcie otwiera okno `openModal` „Jak grać — <tytuł>” z `renderGuide` (obrazki z atlasu) i przyciskami „Rozumiem” oraz „Graj” (przejście do gry); po zamknięciu fokus wraca na przycisk.
- **Pętla**: `createLoop({ step: 1/60 })` z rysowaniem 30 razy na sekundę (`setRenderRate(30)`): aktualizuje sówkę i animatory kart, rysuje sówkę i (tylko na zakładce „Gry”) widoczne albo oznaczone karty; `drawCard` czyści płótno, ustawia skalę DPR i woła `drawCardArt` z bieżącym dodatkiem sowy. Pętla rusza po zbudowaniu atlasu; przy ograniczeniu ruchu (`prefers-reduced-motion` albo `sowie-reduced-effects`) zatrzymana — rysowana jest jedna nieruchoma klatka (czas 0,3 s) po każdej zmianie.
- **Dane z chmury**: `refreshAll()` po `SowieCloud.ready` i `onProfileReload` — klasa `sowie-reduced-effects` z `settings.reducedEffects`, rekordy, zadania, tło, przerysowanie kart, przebudowa widocznej zakładki „Sowa” / „Galeria”, start animacji; `sowie:academy-changed` → zadania w dymku i widoczna zakładka „Sowa” / „Galeria”; `sowie:gallery-changed` → tło i galeria (gdy przeglądarka zdjęć jest zamknięta); `pageshow` z `persisted` (powrót „wstecz” z gry do strony z pamięci przeglądarki) → `location.reload()` (świeże rekordy i zadania).
- **Tło menu**: `applyBackground()` — gdy `SowieOwlGallery.snapshot().background` wskazuje zdjęcie: `body.has-photo` i `--menu-photo: url(miniatura 600 px)`.
- **Ustawienia w nagłówku**: przełącza na „Sowa”, przewija do `#ustawienia` (płynnie, chyba że ograniczenie ruchu) i ustawia na nim fokus.
- `window.SowieMenu` (testy e2e i Laboratorium): `selectTab`, `tab()`, `atlas`, `audio()`, `gallery` (API zakładki), `owl` (API zakładki „Sowa”), `frames()` (liczba narysowanych klatek), `animating()`.

### `shared/menu/games.js` — zakładka „Gry”

- `MENU_GAMES` — dane menu dla gier z rejestru: przystanek, opis, kolory biomu (`[góra, dół]` z tokenów): `runner` — „Łąka”, `[nieboGora, monsteraJasna]`; `jumper` — „Chmury”, `[niebieski, wodaJasna]`; `sowa3` — „Miasto”, `[policzki, sowaBrzuszek]` (Sowie Tory); `ogrody` — „Ogród”, `[nieboDol, monsteraJasna]`; `szklarnia` — „Szklarnia”, `[wodaJasna, monsteraJasna]`; od M5 `trojki` — „Las”, `[monsteraJasna, nieboDol]`, opis „Układaj trójki liści, humbaków i kózek — Sówka kibicuje Ci z gałęzi!” od F9 `farma` — „Farma”, `[nieboGora, zloto]`, opis „Siej, podlewaj i zbieraj plony, przepędzaj gołębie i sprzedawaj zbiory w Sowiogrodzie.” (opisy jednym zdaniem — jak na kartach); `pupil` — rozdział „Sowi Pupil w menu, Dziupli i Akademii”; `fiolki` — rozdział „Sowie Fiolki w menu, Dziupli i Akademii”;
- `formatNumber(n)` (`pl-PL`, obcięcie w dół), `recordText(gameId, records)` — rekord osobisty z `profil.records` (bez dodatkowego odczytu z bazy): najlepszy ze wszystkich poziomów (`chill`, `arcade`, `chaos`) — Sowia Ucieczka (`runner`) `bestDistance` „Rekord: N m”, Sowa w Chmurach (`jumper`) `bestHeight` „Rekord: N m”, Sowie Tory (`sowa3`) `bestScore` „Rekord: N pkt” (klucze poziomów — rekordy kampanii); Ogrody „Liście: N” (`lifetimeLeaves`), Szklarnia „Pomieszczenia: N” (`rooms`), od M5 Sowie Trójki „Poziom N · M gwiazdek” (`level` — najwyższy wygrany poziom, `stars` — suma gwiazdek; podsumowanie `summaryOf` zapisywane przez `saveGameState`), od F9 Sowia Farma „Dzień N · M Dziupaków” (`day`, `money`), Sowi Pupil „Twój Pupil: Podlotek” (jedno zwierzątko — `stageName`) albo „3 zwierzątka” (`pets`), Sowie Fiolki „Ułożone plansze: N” (`solved`); od zadania 6.12 (2026-12-21) bez emoji — dawniej „⭐ M” i „🪙 M”: liczba i słowo z polską liczbą mnogą (`countText(liczba, [1, 2–4, 5+])` — „1 gwiazdka”, „3 gwiazdki”, „12 gwiazdek”, „1 Dziupak”, „4 Dziupaki”, „25 000 Dziupaków”; reguła jak `plural` w `SowiaFarma/config.js`, tu bez importu, bo moduł menu jest w pamięci startowej PWA); brak — `null`;
- **ilustracje** (`drawCardArt(ctx, atlas, gameId, czas, szerokośćCSS, wysokośćCSS, stan)`): jednostka świata = wysokość / 2,3, szerokość sceny = szerokość / jednostka; `hop(czas, okres, wysokość)` — podskok przez 60% okresu (parabola), potem przerwa; `cloud()` — trzy białe elipsy; `ground()` — pas ziemi 10 j. od `y`; `workCloud(ctx, x, y, rozmiar, czas)` (od E4e) — Chmura Pracu: 3 elipsy `#6d6480` (0,6 × 0,36, 0,34 × 0,26 przesunięta o −0,4 / +0,06, 0,36 × 0,3 przesunięta o +0,28 / −0,16 rozmiaru), unoszenie `sin(2t) · 0,05`, dwoje białych oczu (promień 0,09) z źrenicami `--kontur` (0,045, przesunięte o 0,03) na 0,1 i 0,34 rozmiaru, groźne brwi (linie 0,05); sceny: **Łąka** — ziemia `monstera` na 2,05, Chmura Pracu przy lewej krawędzi pod etykietą (0,2; 1,35; rozmiar 0,95), biegnąca sowa (1,45; rozmiar 1,05), łuk 3 kołyszących się liści (od x = 2,5 co 0,55), dymek Pracu Pracu unoszący się przy prawej krawędzi; **Chmury** — sterowiec Amic (przezroczystość 0,75) przesuwający się u góry, dwie chmury, sowa podskakująca na chmurze (okres 1,4 s, 0,7 j.; w powietrzu „skok”, cień z `lift`), złoty liść; **Miasto** (Sowie Tory) — trzy tory w perspektywie (trapez `kozaCien` od 0,35 do 2,3 j., białe linie 0,05), nadlatujący po prawym torze telefon Magdy (`pracu-telefon-magda`, okres 2,4 s, rośnie od 0,3 do 1,0 j.), od E5f na lewym torze teczka Pracu (`pracu-teczka`, przesunięta w fazie o 1,2 s; skala 0,25 → 1, x = środek − 0,34 − 0,48 · faza, y = 0,55 + 0,9 · faza, szerokość 0,45 · skala) z łukiem trzech zielonych liści nad nią (szerokość 0,22 · skala, odstęp 0,22 · skala, wysokość 0,5 · skala nad teczką, boczne o 0,18 · skala niżej) — znak skoku z gry, przy horyzoncie humbak (meta z basenem; środek, y = 0,24 + sin(1,6 t) · 0,03, szerokość 0,75), dystrybutor Amic przy prawej krawędzi, kózka Sprężynka przeskakująca łukiem przed sową z lewego toru na prawy i z powrotem (okres 3 s: x = środek − 0,9 + 1,8 · postęp, wysokość łuku 0,45 · sin, ziemia 1,75, szerokość 0,6; w powietrzu `kozka-sprezynka-skok`, w drodze powrotnej odbita w poziomie), biegnąca sowa na środku; **Ogród** — ziemia `monsteraCiemna`, stojąca sowa, serduszko-doniczka, 3 kołyszące się liście, kózka-podwajaczka podskakująca (okres 1,6 s; odbita w poziomie); **Szklarnia** — trzy białe łuki szklarni, sowa na środku na przemian „stoi” i „radość” (co 2,2 s), tęczowy liść, podskakująca kózka-sprężynka; **Las** (Sowie Trójki, od M5) — ziemia `monstera` na 2,05, sowa z lewej (x = 0,95, rozmiar 1,0) i plansza 3 × 3 kafelków (`trojkiTile`: rozmiar 0,5 j., odstęp 0,56, lewy górny środek x = max(1,95; szerokość / 2 − 0,35), y = 0,42; przycięcie do prostokąta planszy) w rzędach `złoty, liść, humbak` / `humbak, liść, złoty` / `złoty, liść, humbak`; cykl 2,4 s: w 1,6–2,0 s środkowa kolumna (trzy Liście Monstery) „pęka” (skala 1 → 1,35, przezroczystość 1 → 0), w 2,0–2,35 s spada z góry na miejsce (łagodzenie `1 − (1 − t)²`, z wysokości 3 pól), a sowa w tym czasie ma stan „radosc” i podskakuje (`|sin((t − 1,6) · 2,5π)| · 0,22`), poza tym „stoi”; `trojkiTile(ctx, atlas, rodzaj, x, y, rozmiar, { scale, alpha })` — tło jak w grze (Liść — żółty zaokrąglony kwadrat `zloto`, połowa boku 0,92 · r, narożnik 0,3 · r; złoty liść — niebieskie koło `niebieski`; humbak — różowe serce `policzki` z dwóch krzywych Béziera; r = rozmiar / 2 · 0,86 · skala), kontur 0,035 j. `kontur`, na wierzchu obrazek z atlasu (`lisc-zielony` 0,62, `lisc-zloty` 0,62, `humbak` 0,8 rozmiaru — `TROJKI_TILES`; grafiki z katalogu menu, więc bez nowych plików w `sw.js`);
- `renderGameCards({ root, platform, onGuide, include = () => true })` — dla każdej gry z `GAME_REGISTRY` (kolejność rejestru; od F9 tylko gry, dla których `include(gra)` jest prawdą — wersja demo podaje `(gra) => gra.demo !== false`, więc bez Sowiej Farmy i Sowiego Pupila, a Dziupla i menu `(gra) => platform.gameUnlocked(gra, profil)` — bez gry do zdobycia, której gracz jeszcze nie ma) `article.game-card[data-game]` (`aria-labelledby` = nazwa, zmienne biomu) z ilustracją (płótno `aria-hidden`, przystanek „N. Nazwa”, „Nowe!” dla `rebuilt`), nazwą `h3`, opisem, rekordem `[data-record]` (szkielet „…”), odnośnikiem **Graj** `a.menu-button.is-primary[data-play=<id>]` (`href` = ścieżka gry, ikona ▶), przyciskiem **Jak grać?** `[data-guide=<id>]` (`aria-label="Jak grać w <nazwa>?"`) i — gdy gra ma w rejestrze `preview` (E4–E8) — odnośnikiem **„Wypróbuj nową wersję: <nazwa>”** `a.menu-button.is-preview[data-preview=<id>]` (`href` = `preview.path`, na całą szerokość akcji, min. 48 px, tło `--niebo-gora`, 16 px); na początku `root` — `svg.menu-path-line` z jedną ścieżką; przystanek ma numer z rejestru; zwraca `{ cards: [{ game, card, canvas, visible }], layoutPath(), updateRecords(records, gotowe), odkryj() }`; `odkryj()` sprawdza `include` jeszcze raz (po wczytaniu profilu, po finale eventu), wstawia nowe karty na ich miejsce z rejestru, dopisuje je do `cards` i zwraca — strona dokłada im `createArtState()` i śledzenie widoczności (`prepareCard`); `layoutPath()` prowadzi krzywą Béziera od środka góry przez środki kart na przemian na 28% i 72% szerokości do środka dołu; `updateRecords` zdejmuje szkielet i wpisuje „★ Rekord…” albo „Jeszcze bez rekordu — zagraj pierwszy raz!”;
- `createArtState(random)` → `{ owl: createOwlAnimator(), cosmetic: "none" }` — osobna sowa na kartę (mrugają niezależnie).

### `shared/menu/guides.js` — zakładka „Jak grać”

`renderGuidesTab({ root, atlas, include = () => true })` — dla każdego `GUIDE_ORDER` (najpierw „Poznaj Sowi Świat”, potem gry jak w rejestrze; tylko `include(id)` — menu pomija grę do zdobycia, której gracz jeszcze nie ma) sekcja `section.menu-guide#jak-grac-<id>` (`data-guide`, `aria-labelledby`) z tytułem `h3` i kartami `renderGuide(przewodnik, { atlas, sprites: SPRITES, headingLevel: 4 })` (tytuły kart jako `h4`); karta „Sterowanie” ma animowaną demonstrację gestu.

### `shared/menu/gallery.js` — zakładka „Galeria”

`createGalleryTab({ root, gallery: () => SowieOwlGallery, academy: () => SowieAcademy, onSound, onBackground })` → `{ render, openViewer(id, przycisk), viewer() }`:

- `render()`: przed wczytaniem galerii — „Wczytuję galerię…”; potem `refreshUnlocks()`, licznik „X / 71” (liczba zdjęć w katalogu), kafelki według dwóch filtrów — stanu (Wszystkie / Odblokowane / Do zdobycia, `[data-filter]`) i od uwagi G7 rodzaju zdjęcia (Wszystkie rodzaje / Sowy / Kozy / Humbaki / Rośliny / od F9 Farma, `[data-kind]`, `kindOf(zdjęcie)`); na ekranie węższym niż 600 px każdy rząd filtrów (`.menu-gallery-filters`) przewija się w bok zamiast łamać na kilka linii; **odblokowane** — `button.menu-tile[data-open-photo]` (`aria-label="Otwórz zdjęcie: <tytuł>"`, „(nowe)” dla nieobejrzanych, klasa `is-new` i znaczek „Nowe!”, serduszko dla ulubionego); **zablokowane** — `article.menu-tile.is-locked` (`aria-label="Zdjęcie N — zablokowane"`, rozmyta miniatura bez opisu, kłódka, tekst wymagania, `role="progressbar"` z `aria-valuenow` = `progressOf(…).share` w %); obrazki: miniatura 400 px, `srcset` 400w / 600w, `sizes="(max-width: 767px) 46vw, (max-width: 1099px) 30vw, 200px"`, `loading="lazy"`, `decoding="async"`, 400 × 300; pusta lista — „Wszystkie zdjęcia są już odblokowane!” albo „Jeszcze nic tu nie ma.”; gdy są nowe zdjęcia — raz na wizytę „hu-hu” (`onSound`);
- filtry: klik ustawia `aria-pressed` w swoim rzędzie i renderuje;
- **przeglądarka** (`openViewer`): `div.menu-viewer[role=dialog][aria-modal=true]` (`aria-label="Zdjęcie: <tytuł>"`) tylko z odblokowanymi zdjęciami wybranego rodzaju; najpierw miniatura 600 px, po wczytaniu pełne zdjęcie 1200 × 900 (`photoUrl`); licznik, tytuł, „Fot. <autor> · źródło: Pexels” (link w nowej karcie, `rel="noopener noreferrer"`), „Ulubione” (`setFavorite`, `aria-pressed`, „klik”) i „Tło menu” (`setBackground(id | null)`, `onBackground`); każde pokazanie — `markViewed`; przyciski poprzednie / następne ukryte przy jednym zdjęciu; **gesty** (zdarzenia wskaźnika na scenie, `setPointerCapture` w `try`): przesunięcie w bok > 60 px — następne / poprzednie (w kółko), w dół > 90 px — zamknięcie, mniejsze — powrót na miejsce; dwa palce — powiększanie 1–4× (przy 1× wyśrodkowanie); przy powiększeniu jeden palec przesuwa zdjęcie; **podwójne stuknięcie** (< 320 ms, bez ruchu) — powiększenie 2,5× w miejscu stuknięcia albo powrót do 1× (także myszką; `dblclick` tylko blokuje zaznaczanie); klawiatura: Escape zamyka, ← / → przełączają, Tab krąży w oknie (`focusableIn`); zamknięcie przebudowuje siatkę i oddaje fokus kafelkowi ostatnio oglądanego zdjęcia; `viewer().state()` → `{ index, total, scale, x, y }`.

### `shared/menu/owl-tab.js` — zakładka „Sowa”

`createOwlTab({ root, cloud, platform, academy, audio, atlas, onCosmetic, onShop })` → `{ render, drawProfileOwl, updateAudio, updateStatus(status), openRecords(gameId, przycisk), recordsOpen() }`. `render()` składa karty (każda `section.menu-card[data-owl-card]`):

1. **profil** — płótno 96 px z sową w wybranym dodatku (jednostka = bok / 1,7, sowa w (0,85; 1,55), rozmiar 1,15), „Poziom N”, „X / Y XP” z paskiem (`role="progressbar"`), „Piórka: N” (z `SowieAcademy.snapshot()`);
2. **zadania** — `taskProgress(...)`: 3 zadania dnia i zadanie tygodnia (`li[data-task]`, „X / Y” albo „Zrobione!”, pasek);
3. **osiągnięcia** (od E9b; `section[data-owl-card="osiagniecia"]`, bez Akademii — pomijana) — nagłówek „Osiągnięcia” z licznikiem `small[data-achievements-count]` „zdobyte / 43” (liczba osiągnięć w Akademii, od 2026-12-29 z 6 osiągnięciami Sowiego Pupila; ze zdobytymi Sowimi Fiolkami 47); lista `SowieAcademy.achievements()` posortowana: zdobyte na górze, potem malejąco wg postępu (`progress.share`); wiersz `li.menu-achievement[data-achievement]` (zdobyty — `.is-done`): ikona i nazwa (pogrubione), pod spodem `small` 13 px z opisem i nagrodą („+80 XP · +8 piórek”), po prawej „Zdobyte!” albo postęp („250 / 1000” dla jednego celu, „2 / 5” — liczba spełnionych celów przy kilku), pasek `role="progressbar"` (zdobyte — pełny);
4. **garderoba** — chip dla każdego `SowiePlatform.COSMETICS` (`[data-cosmetic]`, `aria-pressed` = wybrany); zablokowane (`profil.cosmetics.unlocked` bez klucza; „Bez dodatku” zawsze odblokowany) — `disabled`, kłódka i podpowiedź `cosmeticHint` („Zbierz 20 liści monster (12 / 20)” — misja z `DEFAULT_MISSIONS` o tej nagrodzie, postęp z `profil.missions`, opisy `MISSION_LABELS` z `missions.js`; dodatek bez misji — od E9c „W Sowim Butiku za N piórek” z `OUTFIT_PRICES`); wybór zapisuje `profil.cosmetics.selected` (po 1 s), przerysowuje sowę i woła `onCosmetic` (menu przerysowuje karty, sówka podskakuje);
5. **Sowi Butik** (od E9c; `section[data-owl-card="butik"]`, dopiero po wczytaniu chmury i z Akademią) — nagłówek „Sowi Butik” z saldem `small[data-shop-feathers]` „N piórek” (przed liczbą rysowane piórko `uiIcon("piorko", { inline: true })` — od 2026-12-06 zamiast 🪶), opis („Piórka zdobywasz za zadania dnia i tygodnia oraz osiągnięcia. Gatunek sowy zmienia tylko jej wygląd.”) i trzy listy `ul.menu-list.menu-shop` (nagłówki `h4` 17 px): **Gatunki sów** (7 wierszy `li.menu-shop-row[data-shop-item="species:<id>"]`: głowa sowy w kolorach gatunku — `speciesSwatch(colors)` (od W4 = `owlSwatch(colors, "menu-shop-swatch")` ze wspólnego `shared/ui/swatch.js`, którego używa też Butik w Dziupli; od 2026-12-13 w tym samym module `ghostSwatch(klasa)` — mały duszek skórki „Duszek”, SVG 44 × 44: Sówka w prześcieradle jak na dużym rysunku — poprawione tego samego dnia po uwadze „miniaturkę też zrób tak, żeby wyglądała jak sowa w prześcieradle”: paluszki `#f59e3b` spod brzegu (rysowane pierwsze), prześcieradło `#f8f9fd` (kontur 2) z dwoma miękkimi czubkami nad uszkami i falistym brzegiem z 6 falbanek (x 9 → 35, y 39,4, szczyty fal 42), cień z prawej `#e4e8f3`, trzy fałdy `#d6dbe9` (grubość 1,4) w dolnej połowie, błysk przy lewym czubku, ciemne rozcięcia na skrzydła (elipsy 1,3 × 2,8 `#7a4f34` w (10,4; 24,6) i (33,6; 24,6)), brązowe skrzydła `#8a5a3b` wystające przez rozcięcia daleko na boki (do x 1,6 i 42,4) z jaśniejszą kreską pióra `#c08a5e`, dziury na oczy r = 5,4 `#7a4f34` w (16,8; 17,6) i (27,2; 17,6) z białymi oczami r = 3,6, źrenicami r = 1,8 i błyskiem, ledwie widoczny dziobek pod materiałem `#eef1f8` / `#c9cfdc`, policzki `#ff9fb2`), inline SVG 44 × 44: uszka `dark`, głowa `body` r = 17, brzuszek `belly`, tarcza twarzy `face`, białe oczy z źrenicami, dziobek `beak`, kontur `#3b2f4a` — nazwa i opis; posiadany: chip `[data-species]` „Wybrana” / „Wybierz” z `aria-pressed`; nieposiadany: przycisk zakupu), **Stroje** (tylko jeszcze nieposiadane z cennika: ikona `shopIcon("outfit:<klucz>")` z `shared/dziupla/butik-icons.js` (od 2026-12-06; wcześniej emoji `COSMETICS[klucz].icon`) 28 px, nazwa, „Sowa nosi go we wszystkich grach.”, przycisk zakupu; wszystkie kupione — „Masz już wszystkie stroje!”) i **Kózki** (rysowana główka kózki `shopIcon("kozki")` — do 2026-12-06 🐐 — „Dłuższe działanie kózek”, `small[data-goat-level]` „W Sowiej Ucieczce, Sowich Torach i Sowie w Chmurach. Teraz: ×1,2 (poziom 1 z 3).”, przycisk następnego poziomu albo „Najwyżej!”). Przycisk zakupu `.menu-button.is-buy[data-buy="<id>"]` „cena” z rysowanym piórkiem (`aria-label` „Kup: <nazwa> za N piórek”, nieaktywny przy za małym saldzie); za niski poziom Akademii — nieaktywny przycisk z kłódką „Poziom N”. Stuknięcie → okno „Kupić w Sowim Butiku?” („<Nazwa> za N piórek (masz M).”, „Anuluj” / „Kup”) → `buy(id)` → `onShop({ ok, reason, id, label })`, przebudowa zakładki, fokus na wierszu; wybór gatunku → `selectSpecies` → `onShop({ ok: true, id: "select:<id>" })` i przebudowa;
6. **rekordy** — dla każdej gry (gra do zdobycia — dopiero z nagrodą, `platform.gameUnlocked`) nazwa, `recordText` (przed wczytaniem „…”) i przycisk „Rekordy” `[data-records]` → okno „Rekordy — <nazwa>”: gry zręcznościowe — przy grze z trybami (`GAME_REGISTRY[].modes`, od E5d2 `sowa3`) najpierw chipy trybów (`[data-mode]`, „Tryb gry”, domyślnie pierwszy — „Kampania”, potem „Nieskończony”; rekordy i top 10 z `records(gra, poziom, tryb)` / `topRuns(gra, poziom, tryb)`; od 2026-12-30 lista z telefonu jest od razu, a w tle `topRuns(…, { fresh: true })` uzupełnia ją z serwera — `showTop(wiersze)`, nagłówek „Top 10 — <tryb>, <poziom>”), chipy Chill / Arcade / Chaos (domyślnie Arcade), „Najlepszy wynik”, „Dystans” (Sowia Ucieczka) / „Wysokość” (Sowa w Chmurach), „Rozgrywki”, „Top 10 — <poziom>” z `SowieCloud.topRuns(gra, poziom)` (odczyt `sowiegry_gry/<gra>`; „Wczytuję…”, błąd — „Nie udało się wczytać wyników…”, pusto — „Brak rozgrywek na tym poziomie…”; wiersz: wynik, dystans / wysokość, data `pl-PL`); gry idle — pola podsumowania z `IDLE_SUMMARY` (Sowi Pupil: „Domownicy” `pets`, „Najstarszy domownik” `stageName`, „Wyuczone sztuczki” `tricks`, „Naklejki „Dzielny pacjent”” `stickers`; Sowie Fiolki: „Ułożone plansze” `solved`, „Najwyższy ułożony poziom” `levelName`, „Różne własne mieszanki” `mixes`; Ogrody: „Liście w całej grze”, „Wielkie Przesadzania”, „Rozdział”; Łącz i Hoduj: „Odnowione pomieszczenia”, „Zamówienia sąsiadek”, „Hybrydy”, „Rekord Basenu Humbaka”; od M5 Sowie Trójki: „Najwyższy poziom”, „Gwiazdki”, „Poziomy na 3 gwiazdki”, „Najlepsze combo”, „Wyklute pisklęta”, od 2026-12-01 „Rekord trybu bez końca” (`endlessBest`) i „Najdalszy etap bez końca” (`endlessStage`); od F9 Sowia Farma: „Dzień farmy”, „Zebrane plony”, „Sprzedane plony”, „Zarobione Dziupaki”, „Gatunki roślin”, „Zamówienia z tablicy”, „Przepędzone szkodniki”, „Ranga w Sowiogrodzie”, od K9 także „Najgłębszy poziom kopalni” (`mineBest`), „Wyprawy” (`mineRuns`), „Pokonani bossowie wypraw” (`bosses`), „Obronione kózki” (`goatsSaved`), „Skamieniałości w gablocie” (`fossils`), od P6 „Przyjaciele (10 kwiatków)” (`friends`) i „Podarowane prezenty” (`gifts`), od KU5 „Ugotowane dania” (`cooked`) i „Różne dania” (`dishes`), od Z4 „Składniki z Zagrody” (`pen`) i „Pogłaskane roślinki” (`petted`), od PR7 „Wyprane kosze” (`washed`) i „Najwięcej koszy w jeden dzień” (`washBest`), od L6 na końcu listy Farmy „Zebrane runo w Lesie” (`foraged`), „Przegonione chochliki” (`imps`), „Ćmy w Albumie ciem” (`album`), „Znalezione trufle” (`truffles`); nad polami napis „Postęp tej gry zapisuje się w chmurze…”, a dla gry spoza `GAME_IDS` (`cloud.savesGame(id) === false` — Farma przed F9b) „Tu widać podsumowanie postępu. Pełny zapis tej gry w chmurze włączy się wkrótce.”);
7. miejsce na **kartę instalacji** (`[data-install-slot="sowa"]`);
8. **ustawienia** (`#ustawienia`, `tabindex="-1"`): suwaki „Głośność ogólna”, „Muzyka”, „Efekty dźwiękowe” (`.sowie-ui-slider`, `[data-volume]`, nieaktywne do wczytania dźwięku — `updateAudio()` włącza je bez przebudowy zakładki); przełączniki `.sowie-ui-toggle[data-setting]`: „Efekty (wstrząsy, cząsteczki)” (`reducedEffects` odwrotnie + klasa `sowie-reduced-effects`), „Wibracje” (`vibration`; dopisek „Ten telefon nie obsługuje wibracji.”, gdy brak `navigator.vibrate`), „Tryb Przytulny (wolniej, bez końca gry)” (`cozy`, dopisek „Na poziomie Chill w Sowiej Ucieczce, Sowich Torach i Sowie w Chmurach.” — do E9e „Zadziała w nowych wersjach gier.”), „Komentarze sowy” (`quips`); od Analizy 6 (W6) pod przełącznikiem „Efekty” wybór **„Płynność”** (`qualityChoiceHtml(tryb, "menu-chip")`; tryb z `createQuality({ store: deviceQualityStore(cloud) })`, kliknięcie `[data-quality]` → `setMode` (zapis we wpisie urządzenia) i `markQualityChoice`; gry czytają wybór przy starcie); stan zapisu (`[data-save-state]`, długi opis); **„Powtórz samouczki we wszystkich grach”** (`[data-tutorials-reset]`, ikona `restart`; uwaga właściciela G1) → okno „Powtórzyć samouczki?” („Przy następnym wejściu do Sowiej Ucieczki, Sowich Torów, Sowy w Chmurach, nowych Sowich Ogrodów, Łącz i Hoduj i Sowich Trójek samouczek pokaże się jeszcze raz. Postęp i rekordy zostają.”) z „Anuluj” i „Powtórz” → `loadGame` dokumentów gier z `TUTORIAL_GAMES = ["runner", "sowa3", "jumper", "ogrody", "szklarnia", "trojki"]` (od M5 z `trojki`) (eksport `owl-tab.js`; najpierw wczytanie, żeby w pamięci nie został niepełny dokument), potem `updateGame(id, { tutorialDone: false })` dla każdej i `flush()`; napis przycisku „Samouczki wrócą przy następnym wejściu ✓” (gry z `tutorialDone: false` pokazują samouczek; nowe Ogrody i Łącz i Hoduj kasują wtedy `tutorialDone` w stanie i po samouczku zapisują `true`; Sowie Trójki czyszczą listę obejrzanych kart „Nowość” (`tutorial.seen`) i od razu zapisują `tutorialDone: true`; dawna Sowia Szklarnia pole ignoruje); **„Wyloguj to urządzenie”** (`[data-logout]`) → okno „Wylogować to urządzenie?” („Postęp zostaje w chmurze…”) z „Anuluj” i „Wyloguj” → `SowieCloud.lock()` (wysyła kolejkę, zapomina hasło na tym urządzeniu, przeładowuje stronę — pojawia się ekran hasła).

Zapis ustawień: `updateProfile(profil.settings ← zmiany, { delayMs: 1000 })`; suwak: `setVolume` w silniku + `volumeMaster/Music/Sfx`, a suwak muzyki / efektów ustawia też `settings.music` / `settings.sfx` na „> 0” (obecne gry czytają te przełączniki).

### `shared/menu/install.js` — karta instalacji

`renderInstallCard(miejsce, { pwa = SowiePwa, nav })` → funkcja odłączająca; `isIos(nav)` — iPhone / iPod / iPad, także iPadOS (`MacIntel` z ekranem dotykowym). Gdy strona działa jako aplikacja (`standalone()`) — nic. Android / Chrome (`canPrompt()`): „Zainstaluj SowieGry na telefonie”, „Gry otworzysz jedną ikoną, na pełnym ekranie — także bez zasięgu.”, przycisk **Zainstaluj** (`[data-install-button]`, ikona pobierania) → `SowiePwa.prompt()`; zgoda chowa kartę. iPhone: instrukcja w 3 krokach (Udostępnij z ikoną → Do ekranu początkowego → Dodaj). Inne: „W menu przeglądarki wybierz Zainstaluj aplikację albo Dodaj do ekranu głównego.”. `onInstallChange` przebudowuje kartę (np. gdy przeglądarka pozwoli instalować albo po instalacji). Karta jest pod ścieżką gier i w zakładce „Sowa”; `data-install` = `android` / `ios` / `inne`.

### `shared/menu/cloud-status.js` — stan zapisu

`CLOUD_STATUS` (`haslo` — „Hasło” / kłódka, `laczenie` — „Łączę…”, `online` — „Zapisano” / chmurka z ptaszkiem, `zapisywanie` — „Zapisuję…”, `offline` — „Offline” / przekreślona chmurka + opis „Brak połączenia — postęp zostaje na telefonie i wyśle się sam…”, `blad` — „Błąd zapisu”), `cloudStatusInfo(status, tryb)` — tryb `memory` zawsze „Tryb testowy” („postęp nie trafia do chmury”), `emulator` — dopisek „(emulator)”; `cloudStatusHtml(status, tryb)` → ikona + `<span>`.

### Budżet menu (pomiar 28.09.2026, Pixel 7 w Chromium, `?cloud=memory`)

Przy starcie menu pobiera 131 plików (w tym 48 SVG postaci): **ok. 160 KB po kompresji gzip** (tak serwuje GitHub Pages; budżet < 300 KB dotrzymany), 395 KB bez kompresji; czcionki 31 KB, grafiki SVG 44 KB (21 KB gzip), moduły menu 83 KB (27 KB gzip), `sowie-cloud.js` 42 KB (12 KB gzip), `audio.json` 24 KB. Atlas postaci gotowy po ok. 0,8 s (komputer z emulacją telefonu). Poza budżetem: miniatury galerii (tylko na zakładce „Galeria”, leniwie; 30 × ok. 18 KB), muzyka menu 206 KB (dopiero po pierwszym dotknięciu i gdy muzyka jest włączona) i SDK Firebase w trybie produkcyjnym (`firebase-app.js` + `firebase-firestore.js` — ok. 200 KB gzip, pobierane w tle i trzymane przez service worker).

## Wspólna warstwa

### `shared/sowie-platform.js` — `window.SowiePlatform`

IIFE bez zapisu danych. Udostępnia (obiekt zamrożony):

- `GAME_REGISTRY` — 8 gier i Sowie Fiolki, gra do zdobycia w evencie: `{ id, name, path, kind, dailyMetric | saveVersion, demo?, nagroda? }` (do 6.12 I5 także `icon` z emoji — nieużywane w kodzie, usunięte, ikonki gier rysuje `shared/ui/world-icons.js`):
  - `runner` — „Sowia Ucieczka”, `SowiaUcieczka/`, `kind: "arcade"`, `dailyMetric: "distance"`, `rebuilt: true` (znaczek „Nowe!” na karcie). Od E4f zastępuje SowaRunner (ten sam identyfikator i rekordy). W E4a–E4e wpis miał `path: "SowaRunner/"` i `preview: { path: "SowiaUcieczka/", name: "Sowia Ucieczka" }` — pole `preview` (nowa wersja w podglądzie przed podmianą: przycisk „Wypróbuj nową wersję” na karcie w menu, rozpoznanie strony podglądu przez `SowieCloud`) zostaje obsługiwane dla kolejnych przebudów;
  - `jumper` — „Sowa w Chmurach”, `SowaWChmurach/`, `arcade`, `dailyMetric: "height"`, `rebuilt: true` (znaczek „Nowe!”). Od E6f zastępuje SowaJumper (ten sam identyfikator i rekordy; stary adres `SowaJumper/` przekierowywał do 2026-11-02, potem usunięty). W E6a–E6e wpis miał `name: "SowaJumper"`, `path: "SowaJumper/"` i `preview: { path: "SowaWChmurach/", name: "Sowa w Chmurach" }`;
  - `sowa3` — „Sowie Tory”, `SowieTory/`, `arcade`, `dailyMetric: "score"`, `rebuilt: true` (znaczek „Nowe!”). Od E5f zastępuje Sowa3 (ten sam identyfikator i rekordy; stary adres `Sowa3/` przekierowywał do 2026-11-02, potem usunięty). W E5a–E5e wpis miał `name: "Sowa3"`, `path: "Sowa3/"` i `preview: { path: "SowieTory/", name: "Sowie Tory" }`; od E5d2 `modes: [{ id: "kampania", label: "Kampania" }, { id: "nieskonczony", label: "Nieskończony" }]` — tryby gry z osobnymi rekordami (pierwszy — domyślny, rekordy pod samym poziomem);
  - `ogrody` — „Sowie Ogrody”, `SowieOgrody/`, `kind: "idle"`, `saveVersion: 3`, `rebuilt: true` (od E7e — nowa odsłona w tym samym folderze; w E7b–E7d `saveVersion: 2` i `preview: { path: "SowieOgrody/nowa.html", name: "nowe Sowie Ogrody" }`) (nowa odsłona w podglądzie w tym samym folderze — `SowieOgrody/docs/Documentation.md`, rozdział „Nowa odsłona”; zapis w polu `preview` dokumentu `ogrody`);
  - `szklarnia` — „Łącz i Hoduj”, `LaczIHoduj/`, `idle`, `saveVersion: 2`, `rebuilt: true` (znaczek „Nowe!”). Od E8e zastępuje Sowią Szklarnię (ten sam identyfikator i dokument gry; stary adres `SowiaSzklarnia/` przekierowywał do 2026-11-02, potem usunięty). W E8a–E8d wpis miał `name: "Sowia Szklarnia"`, `path: "SowiaSzklarnia/"`, `saveVersion: 1` i `preview: { path: "LaczIHoduj/", name: "Łącz i Hoduj" }`. Od E8e żaden wpis nie ma `preview` (obsługa pola zostaje w menu i `SowieCloud.currentGame()` na przyszłe podglądy);
  - `trojki` — „Sowie Trójki”, `SowieTrojki/`, `idle`, `saveVersion: 1`, `rebuilt: true` (znaczek „Nowe!”). Od M5 (2026-11-23) — nowa gra (Analiza 5); wcześniej podgląd bez wpisu w rejestrze (strona sama sprawdza wpis: bez niego działa jako podgląd bez zapisu — `SowieTrojki/docs/Documentation.md`);
  - `farma` — „Sowia Farma”, `SowiaFarma/`, `idle`, `saveVersion: 1`, `rebuilt: true`, `demo: false` (bez karty w wersji demo — decyzja właściciela z 2026-12-01, a od 2026-12-15 ostateczna: Farmy nie będzie w demie). Od F9a (2026-12-01); stan farmy w dokumencie gry od F9b (2026-12-02, `GAME_IDS`) — `SowiaFarma/docs/Documentation.md`, rozdz. 9a;
  - `pupil` — „Sowi Pupil”, `SowiPupil/`, `idle`, `saveVersion: 1`, `rebuilt: true`, `demo: false` (decyzja właściciela
    z 2026-12-29). Stoi przed `fiolki`, żeby numery przystanków nie zdradzały, że jest jeszcze gra do zdobycia;
  - `fiolki` — „Sowie Fiolki”, `SowieFiolki/`, `idle`, `saveVersion: 1`, `rebuilt: true`,
    `nagroda: "gra:fiolki"` — nagroda eventu Sowa Alchemik; do jej zdobycia gry nigdzie nie widać poza wersją demo, w której
    od 2027-01-01 (decyzja właściciela; wcześniej `demo: false`) jest otwarta od razu;
- `hasPrize(profil, nagroda)` — czy profil ma nagrodę eventu (`eventy.nagrody[nagroda]`); `gameUnlocked(gra, profil)` —
  gra bez pola `nagroda` zawsze, gra do zdobycia dopiero z nagrodą. To jedyne miejsce tej zasady: używają jej karty
  Dziupli i menu, Rekordy, instrukcje, „Powtórz samouczki”, Akademia i sama gra;
- `COSMETICS` — 13 dodatków z `label` (do 6.12 I5 także `icon` z emoji — nieużywane, usunięte; ikonki rysuje `shopIcon("outfit:<klucz>")` z `shared/dziupla/butik-icons.js`): 9 dawnych (`none` „Bez dodatku”, `bow`, `glasses`, `flowerCrown`, `gardenerHat`, `cap`, `scarf`, `backpack`, `bubbleTrail`) i od E9c 4 z Sowiego Butiku — `crown` „Korona”, `bowTie` „Muszka”, `headphones` „Słuchawki”, `beanie` „Czapka z pomponem”;
- `DEFAULT_SETTINGS` — `{ music: true, sfx: true, quips: true, reducedEffects: false }`;
- `DEFAULT_MISSIONS` — 7 misji `{ progress, target, done, reward }`: `leaves20` (20 → `glasses`), `extraLife` (1 → `flowerCrown`), `nearMiss3` (3 → `scarf`), `chaosFinish` (1 → `gardenerHat`), `combo4` (1 → `bubbleTrail`), `runner1000` (1000 → `cap`), `jumper250` (250 → `backpack`);
- `DEFAULT_STATS` — liczniki ogólne `{ leaves: 0, nearMisses: 0, extraLives: 0, finishes: 0, maxCombo: 1 }` (dawne statystyki dublujące rekordy gier przeszły do `profil.records`);
- `?seed=…` podmienia `Math.random` na generator z ziarnem (wewnętrzne `hashSeed` — FNV-1a — i `createRng` — xorshift32, ten sam algorytm co `createRng` w `shared/engine/rng.js`), `?testNow=ms` przesuwa `Date.now()` (testy i wyzwanie dnia).

`window.SowiePlatform` udostępnia tylko powyższe (`GAME_REGISTRY`, `hasPrize`, `gameUnlocked`, `COSMETICS`, `DEFAULT_SETTINGS`, `DEFAULT_MISSIONS`,
`DEFAULT_STATS`). Audyt A1 (2026-12-15) usunął nieużywane funkcje platformy: magistralę zdarzeń `emit` / `on` (nikt nie
odbierał zdarzeń `cloud:status`, `cloud:ready` i `cloud:profile-reloaded` — status chmury i podmianę profilu dostaje się
przez `SowieCloud.onStatus` i `SowieCloud.onProfileReload`), ogranicznik `shouldRun` oraz `createRng`, `random()`
i `now()` w API (gry biorą generator z `shared/engine/rng.js`).

Etap E1 usunął z platformy migracje, kopie `sowieGryBackup:*`, eksport i import JSON oraz odczyt/zapis profilu w pamięci przeglądarki.

### `shared/sowie-cloud.js` i `shared/password-gate.js`

Opis szczegółowy: rozdziały „SowieCloud — zapis postępu w Firestore” i „Ekran „Hasło sowy” i nakładki” poniżej.

### `shared/cute-ui.css`

Definiuje zmienne `--sowie-ink` (`#2b2733`), `--sowie-cream`, `--sowie-sky`, `--sowie-mint`, `--sowie-yellow` (`#ffd65a`), `--sowie-pink`, `--sowie-green`, `--sowie-card`, wyłączanie animacji (`prefers-reduced-motion` i klasa `sowie-reduced-effects`: czas animacji i przejść 0,001 ms, jedna iteracja, przewijanie bez animacji) oraz style ekranu hasła i nakładek SowieCloud (niżej). Od E9a bez stylów dawnego paska narzędzi, stosu powiadomień, garderoby, ustawień, panelu debug i wskaźnika pauzy, od E9b bez okna dawnej Akademii (`.sowie-modal`, `.sowie-modal-backdrop`, `.sowie-modal-actions`, `.sowie-mission-card`, `.sowie-progress`) i jej toastu `.sowie-toast` (nieużywane — komunikaty są w `shared/ui/toasts.js`).

### Sowia Akademia — `window.SowieAcademy`

Od E9b moduł ES `shared/meta/academy.js` (opis w rozdziale „SowieProgress i instrukcje” → `academy.js`); dawny klasyczny `shared/sowie-academy.js` (okno 🎓 i misje dnia z puli 12) usunięto, a zapis w wersji 2 przechodzi do wersji 3 bez strat.

### Usunięte w E9a (Analiza 3, zadanie 9.4)

Dawny interfejs gier na klasycznych skryptach: `sowie-core.js` (SowieCore — pasek narzędzi z pauzą, garderobą, misjami i ustawieniami, dok przycisków, audio Web Audio, `registerGame`), `notification-manager.js` (kolejka powiadomień `.sowie-notification-stack`), `game-guides.js` (dok z przyciskiem ❓ i okno instrukcji), `gameplay-expansion.js` (panele „✨ Rozszerzenia”: serie, precyzja, combo, wyzwanie dnia, kontrakty, album cech), `records.js` (okno „🏆 Rekordy” w grze), `modal-accessibility.js`, `sowie-runtime.js`, `sowie-smoke-hook.js`, `game-enhancements.css` i `owl-gallery.css` (okno Galerii w grze) oraz okno i przycisk Galerii w `owl-gallery.js`. Od E8e nie ładowała ich żadna strona: przebudowane gry mają HUD, pauzę i komunikaty z `shared/ui/`, instrukcje z `shared/meta/guides-data.js`, zadania i kontrakty w grach, a rekordy, garderobę, ustawienia i Galerię — w menu głównym. Test `architecture.test.mjs` pilnuje, że pliki nie istnieją i nic ich nie ładuje (także `sw.js`).

### `shared/owl-gallery.js` — `window.SowieOwlGallery`

71 fotografii z `Obrazki/` (od P6, 2026-12-08; od K9 — 69, od F9a — 64, od M5 — 58, wcześniej 55 (uwaga G7), 40, a przed uwagą G4 30; `id`, od G7 `kind`, `file`, tytuł, opis `alt`, autor, link Pexels, tekst wymagania `requirement` i **cele `goals`**). **Rodzaje** (`KINDS`, `kindOf(zdjęcie)`; zdjęcie bez `kind` to sowa): `sowa` (1–43, 56, 59, 65, 70 i 71), `koza` (44–47, 58, 62 i 69), `humbak` (48–51), `roslina` (52–55, 57, 63 i 64), od F9 `farma` „Farma” (60 i 61 — warchlak i gołąb, od K9 także 66–68 — dwie ćmy i geoda ametystu; przycisk filtru `data-kind="farma"` w `menu.html`). Zdjęcia 70–71 (P6, przyjaźnie Sowiej Farmy, Pexels, „Twórca w serwisie Pexels”): `owl-70` „Przytulone sóweczki” (`sowa-70-przytulone-soweczki.jpg`, Pexels 5880971 — dwie nakrapiane sóweczki przytulone na gałęzi) — `farmaFriends` 1 („Zaprzyjaźnij się z kimś na 10 kwiatków w Sowiej Farmie.”), `owl-71` „Sąsiadki z dziupli” (`sowa-71-sasiadki-z-dziupli.jpg`, Pexels 19405034 — dwie sóweczki w dziupli) — `farmaGifts` 30 („Daj 30 prezentów przyjaciołom w Sowiej Farmie.”). Zdjęcia 59–64 (F9a, za Sowią Farmę — metryki z zdarzenia `IDLE` gry, Pexels, autorzy „Twórca w serwisie Pexels”): `owl-59` sowa jarzębata na płocie (`sowa-59-na-plocie.jpg`, Pexels 18714247) — `farmaHarvest` 15, `owl-60` warchlak na grzbiecie mamy (`warchlak-60-na-grzbiecie-mamy.jpg`, 7449050) — `farmaShooed` 10, `owl-61` gołąb o pomarańczowym oku (`golab-61-pomaranczowe-oko.jpg`, 757182) — `farmaShooed` 30, `owl-62` dwie kózki z farmy (`koza-62-dwie-kozki-na-lace.jpg`, 933648) — `farmaOrders` 10, `owl-63` świeże rzodkiewki (`roslina-63-rzodkiewki.jpg`, 12612096) — `farmaSpecies` 15, `owl-64` pole słoneczników o świcie (`roslina-64-pole-slonecznikow.jpg`, 17843985) — `farmaDays` 113 („Przeżyj na farmie cały rok — dojdź do 113. dnia w Sowiej Farmie.”; do 2026-12-02 — 57, gdy pora roku miała 14 dni). Zdjęcia 65–69 (K9, 2026-12-06, za kopalnię Sowiej Farmy — metryki `farmaMineDepth`, `farmaBosses`, `farmaMoths`, `farmaGoatsSaved` z zdarzenia `IDLE` gry, Pexels, autorzy „Twórca w serwisie Pexels”; komentarz w kodzie wskazuje Analizę 9 rozdz. 12): `owl-65` „Puchacz w dziupli” (bez `kind` — sowa; `sowa-65-puchacz-w-dziupli.jpg`, Pexels 3890, autor ClickerHappy; od 2026-12-24 — wcześniej ta sama fotografia co `owl-26`; „Zejdź na 5. poziom kopalni w Sowiej Farmie.”) — `farmaMineDepth` 5, `owl-66` „Ćma księżycowa” (`kind: "farma"`, `cma-66-ksiezycowa.jpg`, 34064610; „Pokonaj bossa na wyprawie w Sowiej Farmie.”) — `farmaBosses` 1, `owl-67` „Ćma atlas” (`farma`, `cma-67-atlas.jpg`, 920596; „Przepędź 100 ciem i szkodników na wyprawach w Sowiej Farmie.”) — `farmaMoths` 100, `owl-68` „Geoda ametystu” (`farma`, `krysztaly-68-geoda-ametystu.jpg`, 34703308; „Zejdź na 20. poziom kopalni w Sowiej Farmie.”) — `farmaMineDepth` 20, `owl-69` „Kózka na skale” (`kind: "koza"`, `koza-69-na-skale.jpg`, 20171503; „Obroń 3 kózki przed pająkami w kopalni Sowiej Farmy.”) — `farmaGoatsSaved` 3. Zdjęcia 41–55 (uwaga G7): `owl-41` puszczak mszarny — 12. poziom Akademii, `owl-42` syczek — 12 osiągnięć, `owl-43` śnieżna z bliska — 11 rozdziałów Ogrodów (do Ogrodu zimowego), `owl-44` koźlątko — 40 złapanych kózek, `owl-45` mała wspinaczka — 2500 m w Sowie w Chmurach, `owl-46` kozia rodzina — 15 kózek w Łącz i Hoduj (`szklarniaGoats`), `owl-47` łaciata — 80 kózek, `owl-48` humbak w skoku — 15 rejsów z humbakiem (`whaleRides`), `owl-49` „Kto tu pływa?” — 3 ukończone kampanie Sowich Torów, `owl-50` mama i maluch — 30 rejsów, `owl-51` ogon nad oceanem — 50 rejsów, `owl-52` Monstera albo — 18 rozdziałów Ogrodów (do Smoczej doliny), `owl-53` Monstera w wazonie — 8 hybryd w Łącz i Hoduj, `owl-54` różowy storczyk — 20 rozdziałów (do Łąki wróżek), `owl-55` bukiet storczyków — 22 rozdziały Ogrodów (do Drzewa świata; od uwagi K8 bez słowa „wszystkie”) i 16 pomieszczeń Łącz i Hoduj. Zdjęcia 56–58 (M5, 2026-11-23 — za Sowie Trójki, metryki z zdarzenia `IDLE` gry): `owl-56` pisklę puszczyka (`sowa-56-piskle-puszczyka.jpg`, Andrew Patrick Photo, Pexels 23897177) — 10 wyklutych piskląt (`trojkiOwlets` 10), `owl-57` fioletowy storczyk (`roslina-57-fioletowy-storczyk.jpg`, Giovana Spiller, 13617457) — 60 gwiazdek (`trojkiStars` 60), `owl-58` kozioł z profilu (`koza-58-koziol-z-profilu.jpg`, Michelle Chadwick, 30672371) — ukończony poziom 45 (`trojkiLevels` 45; od 2026-12-01 opis „Ukończ poziom 45 Sowich Trójek (trzy pierwsze rozdziały).” — gra ma 90 poziomów, warunek bez zmian). Od E3 warunki odblokowania są danymi: `goals` to lista `[źródło, próg]`, gdzie źródło to `level` (poziom Akademii), od E9d `achievements` (liczba zdobytych osiągnięć — `Object.keys(migawka.achievements)`), `feathers` (saldo piórek — od E9d nieużywane, bo piórka wydaje się w Sowim Butiku) albo nazwa metryki Akademii (np. `runnerDistance`, `ogrodyBuys`, `szklarniaRooms`, `runnerVisits`, od E9d także `leaves`, `goatsCaught`, `nearMisses`, `whaleRides`); zdjęcie odblokowuje się, gdy wszystkie cele są osiągnięte (`owl-01` ma pustą listę — prezent powitalny). Od uwagi G4 `load()` zostawia w `unlocked` i `viewed` także identyfikatory nieznane tej wersji (np. zdjęcia z nowszej wersji otwartej na innym urządzeniu — zapis ich nie gubi; licznik i lista Galerii — `snapshot()` — biorą tylko znane zdjęcia), a nagroda „Kompletna Galeria Sów” przychodzi, gdy obejrzane są wszystkie znane zdjęcia (`PHOTOS.every`). Wymagania (Analiza 3, zadanie 9.3; od E9d): `owl-01` prezent, `owl-02` 2. poziom, `owl-03` 1000 m w Sowiej Ucieczce, `owl-04` 250 m w Sowie w Chmurach, `owl-05` combo 8 w Sowich Torach, `owl-06` 20 zakupów w Ogrodach, `owl-07` 4 pomieszczenia w Łącz i Hoduj, `owl-08` 3 osiągnięcia, `owl-09` 3. poziom, `owl-10` 300 liści w grach zręcznościowych, `owl-11` 1800 pkt w Ucieczce, `owl-12` 5 liści z rzędu bez trafienia, `owl-13` 1200 pkt w Chmurach, `owl-14` 4 idealne lądowania z rzędu, `owl-15` 1500 pkt w Torach, `owl-16` ukończona kampania Torów, `owl-17` 75 ręcznych zbiorów w Ogrodach, `owl-18` 18 roślin, `owl-19` 8 podlań, `owl-20` 5000 liści w Ogrodach, `owl-21` 6 roślin na półkach Łącz i Hoduj, `owl-22` 3 kózki-pomocnice, `owl-23` pierwsza hybryda, `owl-24` 5. poziom, `owl-25` 10 złapanych kózek, `owl-26` wizyta w każdej z 5 gier (od M5 — z 6 gier, także `trojkiVisits`; od F9 — z 7 gier, także `farmaVisits`; od 2026-12-29 — z 8 gier, także `pupilVisits`, opis „Odwiedź każdą z ośmiu gier przynajmniej raz.”; kto zdjęcie już ma, zachowuje je), `owl-27` 20 uników „O włos!” i 3 przygody z humbakiem, `owl-28` 2500 m w Ucieczce i 400 m w Chmurach, `owl-29` combo 12 w Torach i Wielkie Przesadzanie, `owl-30` 8 osiągnięć i 8. poziom; od uwagi G4 (2026-11-02, dopisane na końcu listy): `owl-31` 1900 m w Sowie w Chmurach (Mgławica), `owl-32` 3100 m (Olimp), `owl-33` 5100 m (Sowie Zaświaty), `owl-34` 6 ukończonych rozdziałów Sowich Ogrodów (metryka `ogrodyChapters`), `owl-35` 9 rozdziałów, `owl-36` 14 rozdziałów (od uwagi O9, 2026-11-15, rozdziałów jest 22 — wymaganie i próg bez zmian, tylko opis: „Ukończ 14 rozdziałów Sowich Ogrodów — do Księżycowego ogrodu włącznie.”, wcześniej „Ukończ wszystkie 14 rozdziałów Sowich Ogrodów.”), `owl-37` diamentowa roślina w Łącz i Hoduj (metryka `szklarniaBest` 6), `owl-38` tęczowa (`szklarniaBest` 7), `owl-39` 12 odnowionych pomieszczeń, `owl-40` 16 pomieszczeń i 10. poziom Akademii. Zmienione w E9d: `owl-08` (było: 5. poziom i 30 piórek), `owl-10` (12 piórek), `owl-25` (40 piórek), `owl-27` (6. poziom i 50 piórek), `owl-30` (8. poziom, 80 piórek i 5 pomieszczeń), `owl-28` — tylko nowe nazwy gier w opisie. Odblokowane zdjęcia zostają odblokowane (`unlocked` tylko rośnie). Od uwagi G5 (2026-11-01) zdjęcia `owl-02`, `owl-12`, `owl-22`, `owl-25` i `owl-26` mają nowe fotografie (wcześniej podobne ujęcia tej samej sowy co inne zdjęcia — `owl-02` to była ta sama fotografia co `owl-01`, przybliżona): ten sam identyfikator i wymaganie, nowy plik (nowa nazwa — zdjęcia i miniatury są w service workerze „najpierw z pamięci”), tytuł, opis, autor i źródło; stare pliki i ich miniatury usunięte. Stan (`unlocked`, `viewed`, `favorite`, od E3 `background`) jest w `profil.gallery`; wczytywany po `SowieCloud.ready`, zapisywany przez `updateProfile`. Przed wczytaniem `refreshUnlocks()` nic nie robi (nie nadpisze stanu z chmury). Odblokowania sprawdza `refreshUnlocks({ notify: true })` po wczytaniu stanu (`SowieCloud.ready`, `SowieCloud.onProfileReload`) i po każdym zdarzeniu `sowie:academy-changed`; nowe zdjęcia pokazują komunikat `window.SowieNotifications.toast({ title: "Nowa fotografia w Galerii Sów!", detail: <tytuł> albo "Odblokowano N fotografie", reward: "Zobacz w zakładce Galeria", kind: "important" })` — każda strona ustawia własne `window.SowieNotifications` (menu w `shared/menu/menu.js`, gry w swoim `main.js`; gry zręcznościowe pokazują takie komunikaty na ekranie wyników). Obejrzenie wszystkich zdjęć (dziś 64; do F9 — 58, do M5 — 55, do uwagi G7 — 40, do uwagi G4 — 30) daje nagrodę Akademii `gallery:complete` (przyznawaną raz — kto dostał ją za 30 zdjęć, nie dostanie jej drugi raz) (100 XP, 10 piórek, „Kompletna Galeria Sów”). Galerię ogląda się tylko w menu głównym — zakładka „Galeria” (`shared/menu/gallery.js`); gry ładują `owl-gallery.js` tylko po to, żeby zdjęcia odblokowywały się także w trakcie gry (od E9a nie ma okna Galerii w grach, przycisku w doku ani `attachButton()`). W wersji demo (E10) skrypt kończy działanie na starcie (`if (cloud?.demo) return;`) i `window.SowieOwlGallery` nie powstaje.

API (`window.SowieOwlGallery`): `PHOTOS`, `KINDS` (`[{ id, label }]`), `kindOf(zdjęcie)`, `refreshUnlocks()`, `snapshot()`, `progressOf(zdjęcie | id, migawkaAkademii)` → `{ share (0–1, średnia z celów), goals: [{ source, target, value (obcięta do progu), done }], done }` (do paska postępu zablokowanego zdjęcia), `markViewed(id)`, `setFavorite(id)` (jedno ulubione; ponowny wybór zdejmuje), `setBackground(id | null)` (tło menu — tylko odblokowane), `photoUrl(zdjęcie)` (pełne 1200 × 900), `thumbUrl(zdjęcie, 400 | 600)` (miniatura WebP), `isLoaded()`. Miniatury w siatce zakładki „Galeria” (`src` 400 px, `srcset` 400w/600w) opisuje rozdział `shared/menu/gallery.js`.

**Miniatury** (`assets/gallery-thumbs/<plik>-400.webp` i `-600.webp`, 142 pliki — dwa na każde z 71 zdjęć, od P6; od K9 — 138): `node scripts/make-thumbs.cjs` (od G7 z listą plików — tylko podane zdjęcia, bez przepisywania starych miniatur; `SOWIE_CHROMIUM` — Chromium spoza Playwrighta) — Chromium z Playwright rysuje każde zdjęcie na płótnie 400 × 300 (jakość WebP 0,78) i 600 × 450 (0,72) z `imageSmoothingQuality = "high"`; razem ok. 1,31 MB (400 px) i ok. 2,23 MB (600 px, dla ekranów 3×) zamiast ok. 11,5 MB pełnych zdjęć (stan po P6).

## Sowi Silnik (`shared/engine/`) — etap E2a

Moduły ES (`<script type="module">`, bez etapu budowania) dla przebudowanych gier i „Sowiego Laboratorium” (Analiza 2, rozdz. 2.5–2.6). `shared/engine/package.json` zawiera `{ "type": "module" }`, żeby Node (testy jednostkowe, `node --check`) traktował pliki jako moduły; przeglądarka go ignoruje. `index.js` eksportuje wszystko.

### `rng.js`

- `hashSeed(value)` — FNV-1a (start `2166136261`, mnożnik `16777619`, wynik `>>> 0`, zero → 1);
- `createRng(seed)` — xorshift32 (`<<13`, `>>>17`, `<<5`), **ten sam algorytm co generator `?seed=` w `shared/sowie-platform.js`**, więc `?seed=` i wyzwanie dnia dają identyczny układ; metody `next()` [0, 1), `range(min, max)`, `int(min, max)` (włącznie), `chance(p)`, `pick(lista)`, `shuffle(lista)` (Fisher–Yates), `getState()`, `setState(n)`.

### `loop.js`

`STEP = 1/120` s. `createLoop({ update, render, step, maxFrame = 0.25, maxSteps = 30, raf, caf })`:

- każda klatka przeglądarki: `delta` = czas od poprzedniej (max 0,25 s — po powrocie karty nie ma skoku), akumulator; `update(STEP)` tyle razy, ile mieści się kroków — od Analizy 6 (W5, przyczyna P7) **najwyżej 30** (dawniej 12): 30 × 1/120 s = 0,25 s, czyli całe `maxFrame`, więc nawet bardzo wolna klatka nie gubi czasu gry (dawniej Sowie Tory przy CPU ×6 przejeżdżały ok. 12% mniej); logika jest lekka (22–36% wątku bez rysowania), więc nie grozi „spirala śmierci”;
- **ogranicznik klatek** (`createFrameLimiter` z `quality.js`): `render(alpha)` (z `alpha = akumulator / STEP` do interpolacji) tylko wtedy, gdy `limiter.tick(delta)` pozwala — na ekranach 90/120 Hz gra rysuje najwyżej 60 razy na sekundę (przy 120 Hz co drugą klatkę), w „Oszczędzaniu baterii” 30; logika liczy się zawsze; po `resume()` ogranicznik jest zerowany (pierwsza klatka zawsze rysowana);
- `pause()` zatrzymuje symulację (rysowanie trwa, `alpha = 0`), `resume()` zeruje akumulator;
- `fps()` — średnia wykładnicza (0,9 / 0,1) z klatek przeglądarki; `setRenderRate(n)` — limit rysowania (najwyżej 60; `30` — „Oszczędzanie baterii”), `renderRate()` — obecny limit;
- `onFrame(listener)` — `{ delta, fps, steps, rendered }` po każdej klatce (monitor płynności; `rendered` — czy klatka była narysowana); `tick(time)` — jedna klatka (testy).

### `pool.js`, `collide.js`, `tween.js`, `particles.js`

- `createPool(factory, reset, { size })` — `acquire()`, `release(obj)` (zamiana z ostatnim, indeks w `obj.poolIndex`), `forEachActive(fn)` (od końca — można zwalniać w trakcie), `releaseAll()`, `activeCount()`, `freeCount()`;
- kolizje: `aabb(a, b)`, `circles(ax, ay, ar, bx, by, br)`, `circleRect(cx, cy, r, rect)`, `hitbox(box, factor = 0.8, out)` — pole kolizji 80% wokół środka (gra wybaczająca), `landsOn(poprzedniSpód, obecnySpód, platforma, lewo, prawo)` — lądowanie tylko z góry;
- `ease` (linear, quadIn/Out/InOut, cubicOut, sineInOut, backOut, elasticOut) i `createTweens()` — `to(cel, pola, czas, { easing, delay, onDone })`, `cancel`, `cancelFor(cel)`, `update(dt)` (animacja, której opóźnienie kończy się w tej klatce, przesuwa się tylko o resztę klatki; pozostałe — o całe `dt`; od audytu A1b — wcześniej nadpisane `dt` skracało klatkę innym animacjom). Dziś z `createTweens` i `createScenes` korzystają tylko testy silnika — to części silnika na przyszłe gry;
- `createParticles({ max = 300, random })` — dane w `Float32Array` (bez alokacji), `emit(x, y, { count, speed, spread, angle, lifetime, radius, fall, tint })`, `update(dt)` (grawitacja, usuwanie przez zamianę z ostatnim), `render(ctx)` (koła, przezroczystość = pozostałe życie), `setDensity(0–1)` (ograniczone efekty / oszczędzanie baterii).

### `view.js` i `camera.js` — świat w jednostkach logicznych

- `computeLayout({ cssWidth, cssHeight, minWorld, dpr, maxDpr = 2, lockedScale, tolerance = 0.15 })` — skala = `min(szerokość / minWorld.width, wysokość / minWorld.height)`, więc zawsze widać co najmniej `minWorld` (np. 9 × 16 jednostek); rozdzielczość płótna = CSS × min(DPR, 2). Z `lockedScale` skala się nie zmienia (np. chowanie paska adresu), chyba że widoczny świat skurczyłby się o ponad 15% (obrót telefonu);
- `worldToScreen` / `screenToWorld` (kamera wskazuje punkt świata na środku ekranu, z `zoom` i wstrząsem);
- `createView({ canvas, minWorld, maxDpr, getSize, getDpr })` — `resize()`, `layout()`, `apply(ctx, kamera)` (dalej rysujemy w jednostkach świata), `applyScreen(ctx)` (piksele CSS), `lockScale(true)` na czas rozgrywki, `onResize`;
- `createCamera({ x, y, zoom })` — `follow(x, y, dt, sztywność = 8)` (wykładniczo, niezależnie od liczby klatek), `clamp(granice)`, `shake(0–1)` i `update(dt, { reducedMotion })` — wstrząs z „traumy” (`trauma²·0,35`), zerowy przy ograniczeniu ruchu.

### `input.js` — gesty w dowolnym miejscu planszy

`DEFAULTS`: przytrzymanie po 180 ms, tolerancja ruchu 12 px, swipe ≥ 24 px w ≤ 200 ms, martwe strefy: lewo 18 px, prawo 18 px, dół 20 px (+ bezpieczny obszar dolny).

- `inDeadZone(x, y, szer, wys, strefy, dółBezpieczny)`, `swipeDirection(dx, dy)` (dominująca oś);
- `createGestureRecognizer({ width, height, onGesture, … })` — jeden aktywny wskaźnik; zdarzenia: `press` (od razu po dotknięciu), `tap`, `holdstart`/`holdend`, `swipe` (`direction`: up/down/left/right), `dragstart`/`drag`/`dragend` (powolny ruch albo ruch po przytrzymaniu), `release`, `ignored` (dotknięcie w martwej strefie — np. systemowy gest „cofnij” od krawędzi ekranu nie działa w grze); `update(czas)` wykrywa przytrzymanie; drugi palec jest ignorowany;
- `KEY_MAP` — Spacja/↑/W = akcja (`press`/`release`), ↓/S, ←/A, →/D = `swipe` w danym kierunku, P = `pause`, Esc = `menu`;
- `bindInput(element, onGesture, opcje)` — zdarzenia wskaźnika (`pointerdown/move/up/cancel`, przechwycenie wskaźnika `setPointerCapture` w `try/catch` — dla nieaktywnego albo syntetycznego wskaźnika przeglądarka rzuca wyjątek, a gest działa i bez przechwycenia), zegar co 30 ms do wykrywania przytrzymania, blokada menu kontekstowego, klawiatura (poza polami formularzy; `blur` okna zwalnia wszystkie trzymane klawisze, bo ich puszczenie trafia już do innego okna — uwaga K16, 2026-12-29); zwraca `{ recognizer, isKeyDown(akcja), unbind() }`. Od E4 dotknięcie elementu `INTERACTIVE` (`button, a[href], input, select, textarea, label, [data-no-gesture]`) nie jest gestem — przechwycenie wskaźnika przez planszę zabierałoby przyciskom na planszy (HUD, ekran tytułowy) zdarzenie `click`.

### `scene.js`, `safe-area.js`

- `createScenes({ transition = 0.25 })` — `add(nazwa, { enter, exit, update, render, gesture })`, `go(nazwa, parametry)` (ściemnienie: połowa czasu → zmiana sceny → rozjaśnienie), `fade()` (0–1 do rysowania zasłony), `current()`;
- `measureSafeAreas()` — bezpieczne obszary (wycięcie, Dynamic Island, pasek domowy) w pikselach: ukryty element z `padding: env(safe-area-inset-*)` i `getComputedStyle` (zmiennych `env()` nie da się odczytać wprost).

### `shell.js` i `shell.css` — powłoka telefonu

- `createPerfMonitor({ threshold = 45, windowSeconds = 5, onSlow })` — gdy przez 5 s gra działa poniżej 45 kl./s, wywołuje `onSlow` raz (do `reset()`);
- `createPauseController({ loop, countdownFrom = 3, tickMs = 1000, schedule, cancel, onChange })` — stany `running` → `paused` → `countdown` (3, 2, 1) → `running`; przerwy liczą się tylko w aktywnej rozgrywce (`setActive(true)`); kolejna przerwa w trakcie odliczania je anuluje;
- `SLOW_BANNER_TEXT` = `{ slow: "Gra trochę zwalnia. Włączyć tryb „Oszczędzanie baterii”?", enable: "Włącz", dismiss: "Nie teraz" }`;
- `createSlowBanner({ stage, strings, onEnable, page = false })` (od Analizy 6, W6 — wspólny dla powłoki, Sowich Ogrodów i Łącz i Hoduj) → `{ show(), hide(), visible() }`: `show()` dokłada do `stage` pasek `div.sowie-slow-banner` (`role="status"`; z `page: true` także klasa `is-page` — pasek przypięty do ekranu w grach bez planszy `.sowie-stage`) z akapitem `text.slow` i dwoma przyciskami `[data-shell-saver]` „Włącz” (woła `onEnable()` i chowa pasek) i `[data-shell-dismiss]` „Nie teraz” (chowa); `pointerdown` na pasku nie trafia do planszy; drugi `show()` przy widocznym pasku nic nie robi;
- `createShell({ stage, loop, quality = null, onBatterySaver, overlay = true, strings })`:
  - auto-pauza: `visibilitychange → hidden` i `pagehide` (inna aplikacja, blokada ekranu), `blur` (powiadomienie, połączenie), zmiana orientacji (`matchMedia("(orientation: portrait)")`);
  - okno pauzy `.sowie-pause-overlay` (`role="dialog"`, `aria-label="Pauza"`): tytuł „Pauza”, powód (tło: „Witaj z powrotem!” (do zadania 6.12 — „Witaj z powrotem 🦉”), fokus: „Gra czeka na Ciebie”, obrót: „Ekran się obrócił”, gracz: „Odpocznij chwilę”), przycisk „Graj dalej” (52 px, przy dolnej krawędzi); potem wielkie cyfry odliczania `.sowie-countdown` (animacja `sowieCountdownPop`, wyłączona przy ograniczeniu ruchu);
  - monitor płynności (klatki z `loop.onFrame` w aktywnej, niewstrzymanej rozgrywce) → pasek `createSlowBanner` („Włącz” = `setBatterySaver(true)`); **z automatem płynności** (`quality`, gry zręcznościowe od Analizy 6) pasek pojawia się dopiero wtedy, gdy automat nie może już zejść niżej (`quality.canLower() === false`) — wcześniej monitor jest zerowany i najpierw działa automat; w oszczędzaniu baterii pasek się nie pojawia;
  - `setBatterySaver(on, { save = true })` — z automatem: tryb `saver` (włączenie) albo powrót z `saver` do `auto` (wyłączenie); `loop.setRenderRate(quality ? quality.fps() : on ? 30 : 60)`, wywołanie `onBatterySaver(on)` (np. mniej cząsteczek) i — dla zgodności — zapis dawnego `profil.settings.batterySaver` przez `SowieCloud.updateProfile` (po 1 s; urządzenie bez własnego wyboru „Płynności” bierze z niego tryb); bez automatu po `SowieCloud.ready` odczyt zapisanego ustawienia; zmiana trybu automatu z zewnątrz (ustawienie „Płynność” w menu pauzy) → `loop.setRenderRate(fps)` i stan oszczędzania (słuchacze `onChange` dostają `{ state, batterySaver }`);
  - blokada `gesturestart` (szczypanie na iOS) i `dblclick` na planszy;
  - zwraca `{ pause, resume, setActive, state, setBatterySaver(on), batterySaver(), quality() (automat albo null), showSlowBanner, monitor, onChange, destroy }`;
- `shell.css`: `html.sowie-shell` (bez przewijania, `overscroll-behavior: none` — bez „pociągnij, aby odświeżyć”), `.sowie-stage` (`position: fixed`, `height: 100dvh`, `touch-action: none`, `user-select: none`, `-webkit-touch-callout: none`), przyciski i linki `touch-action: manipulation`, style okna pauzy (karta `#fff6e3`, zaokrąglenie 24 px, przycisk `.sowie-pause-resume` 52 px, `#f4c542`, zaokrąglenie 16 px, Fredoka-zastępczy `800 18px system-ui`) i odliczania (biały, `min(40vw, 180px)`, cień `#3b2f4a`). Style paska oszczędzania `.sowie-slow-banner` są od Analizy 6 (W6) w `shared/ui/ui.css` (Sowie Ogrody i Łącz i Hoduj nie wczytują `shell.css`).

### `quality.js` — automat płynności (Analiza 6, W1 i W6)

Wspólny dla wszystkich gier i menu; zastąpił dawne „automaty ostrości” gier zręcznościowych (`dprCap`).

- `QUALITY_LEVELS` (zamrożone): poziom 0 — ostrość płótna (DPR) 2, cząsteczki ×1, 60 kl./s; 1 — 1,5 / ×1 / 60; 2 — 1 / ×0,5 / 60; 3 — 1 / ×0,5 / **30** („Oszczędzanie baterii”). `AUTO_MAX_LEVEL = 2` — automat sam schodzi najwyżej do poziomu 2;
- `QUALITY_MODES = ["auto", "sharp", "saver"]`, nazwy `QUALITY_LABELS` („Automatyczna”, „Zawsze ostro”, „Oszczędzanie baterii”) i opisy `QUALITY_NOTES` („Gdy telefon nie nadąża, gra sama trochę zmniejsza ostrość, żeby była płynna.” / „Zawsze najostrzejszy obraz — na słabszym telefonie gra może się ciąć.” / „30 klatek na sekundę i mniej efektów — telefon mniej się grzeje i dłużej działa na baterii.”);
- `qualityChoiceHtml(tryb, klasaPrzycisku)` → `div.sowie-quality` (`role="radiogroup"`, `aria-label="Płynność"`): `span.sowie-quality-title` „Płynność”, `div.sowie-quality-options` z trzema przyciskami (`role="radio"`, `aria-checked`, `aria-pressed`, `data-quality`, klasa z argumentu — `menu-chip` w menu, `sowie-ui-chip` w menu pauzy) i `small[data-quality-note]` z opisem wybranego trybu; `markQualityChoice(root, tryb)` — zaznacza wybrany przycisk i podmienia opis;
- `createFrameLimiter(rate = 60)` → `{ tick(dt) → bool, setRate, rate, reset }`: każda klatka dokłada „budżet” `rate·dt` (najwyżej 1,5), rysujemy, gdy budżet ≥ 0,9 (tolerancja drgań czasu klatki), potem budżet −1 (najniżej −0,5); przy 60 Hz rysuje każdą klatkę, przy 120 Hz co drugą, przy 90 Hz dwie z trzech;
- `deviceQualityStore(cloud = SowieCloud, game = "")` → `{ get, set, legacySaver }`: tryb i poziom w **ustawieniach urządzenia** (`SowieCloud.devicePrefs().quality` / `setDevicePrefs({ quality })` — wpis urządzenia w `localStorage`, nigdy w Firestore), bez SowieCloud — w pamięci strony; `legacySaver()` — dawne `profil.settings.batterySaver`. **Własny poziom gry** (od 2026-12-31, `game` = identyfikator, na razie tylko Sowie Tory `sowa3`): tryb zostaje wspólny w `quality.mode`, a poziom i granica gry są w `qualityGames[game]` = `{ level, limit, limitAt }`; `get()` nakłada je na wspólny wybór (pierwszy raz — poziom wspólny), a `set()` nie rusza wspólnego `quality.level`;
- `createQuality({ store, mode, level, downFps = 50, downAfter = 3, upFps = 58, upAfter = 20, upCooldown = 60, struggleFps = 45, struggleAfter = 5, limitMs = 0, limitWindow = 60, now })`: tryb startowy — argument, zapisany na urządzeniu, `saver` przy dawnym ustawieniu profilu, inaczej `auto`; poziom automatu — zapisany (najwyżej 2). Metody: `level()` (`sharp` → 0, `saver` → 3, `auto` → poziom automatu), `mode()`, `settings()`, `autoLevel()`, `dpr(urządzenie)` = `max(1, min(DPR ekranu, DPR poziomu))`, `particleScale()`, `fps()`, `canLower()`, `setMode(tryb)` (zapis na urządzeniu, słuchacze `onChange` dostają `{ level, dpr, particles, fps, mode, reason: "mode" }`), `setAutoLevel(n)` (testy, Laboratorium), `onChange(fn)`, `onStruggle(fn)`;
- `sample(dt, cel = 60)` — gra woła przy każdej **narysowanej** klatce (dt — czas od poprzedniej narysowanej, cel — zamierzona liczba klatek, np. 30 w spokoju); przerwy > 0,5 s się nie liczą; w oknach 1 s liczy klatki/s w przeliczeniu na cel 60 (30 z 30 → 60, 20 z 30 → 40). W trybie `auto`: 3 kolejne sekundy < 50 → poziom niżej (`reason: "slow"`), 20 kolejnych ≥ 58 i minuta od ostatniej zmiany → poziom wyżej (`"fast"`); zmiana zapisywana na urządzeniu. **Propozycja oszczędzania** (W6): gdy automat jest już na poziomie 2 (albo tryb `sharp`) i przez 5 kolejnych sekund gra ma < 45 kl./s, słuchacze `onStruggle` dostają `{ fps, mode, level }` — raz, do zmiany trybu; w trybie `saver` nic się nie liczy;
- **granica powrotu** (`limitMs` > 0, od 2026-12-31; domyślnie 0 — wyłączona, gry bez tej opcji działają jak dotąd): gdy po powrocie poziom wyżej (`"fast"`) gra w ciągu `limitWindow` = 60 s grania znów zwolni i automat zejdzie, `limit` = poziom po zejściu, `limitAt` = teraz. Przez `limitMs` automat nie wraca powyżej `limit`; potem próbuje znowu. Granica z przyszłości (cofnięty zegar) nie obowiązuje. Bez granicy telefon, który ma np. 40 kl./s na ostrości 2 i 60 na 1,5, co ok. minutę wracał do ostrości 2 i przez 3 s zwalniał.

### `perf-meter.js` — licznik `?perf=1` (Analiza 6, W0)

- `PERF_PARAM = "perf"`, `perfEnabled(search)` — `?perf=1` w adresie;
- `createPerfMeter({ enabled = perfEnabled(), quality, canvas, now, raf, caf, root })` — bez parametru zwraca nic nierobiący obiekt (`{ enabled: false, frame() {}, … }`); z parametrem dokłada do `body` `div.sowie-perf-meter` (`aria-hidden`, `position: fixed`, lewy dolny róg z bezpiecznym obszarem, `z-index: 2147483000`, bez dotyku, tło `rgba(59,47,74,.82)`, biały tekst `600 11px/1.35 system-ui`, `white-space: pre`) i co 0,5 s pokazuje trzy wiersze: „N kl./s · najdł. X ms” (klatki narysowane przez grę — gra woła `meter.frame()` przy każdym rysowaniu — i najdłuższa przerwa z ostatnich 5 s), „ekran R/s · ostrość D” (ile razy na sekundę przeglądarka woła klatki — odświeżanie ekranu 60/90/120 — i stosunek szerokości płótna do szerokości na stronie), „automat L (tryb) · M MB” (poziom automatu i pamięć skryptów, tylko Chrome); `stats()` → `{ fps, rafRate, longestMs }`, `destroy()`.

### `assets.js` i `sprites.js` — atlas grafik (E2b)

Grafiki postaci powstają w SVG (`assets/svg/`), a przy starcie są rasteryzowane do atlasu w rozdzielczości urządzenia. W trakcie gry każda postać to jedno `drawImage` z wycinka atlasu.

`assets.js`:

- `loadText(url, { fetchImpl })` — pobiera plik tekstowy raz na sesję strony (pamięć `Map`, po błędzie wpis jest usuwany);
- `viewBoxOf(svg)` — `[x, y, szerokość, wysokość]` z atrybutu `viewBox` głównego `<svg>` (błąd, gdy go brak lub jest niepoprawny);
- `sizeSvg(svg, width, height)` — usuwa `width`/`height` z głównego `<svg>` i wstawia zaokrąglone nowe (`<svg width="…" height="…" …>`); dzięki temu przeglądarka rysuje wektor ostro w docelowym rozmiarze (Safari skalowałby już zrasteryzowany obrazek);
- `svgToImage(svg, width, height, { createImage })` — `Blob` (`image/svg+xml`) → `URL.createObjectURL` → `Image` (`decoding = "async"`, `await image.decode()` albo `onload`), adres zwalniany w `finally`;
- `loadFonts(opisy = ['500 16px "Fredoka"', '700 16px "Fredoka"'], { timeoutMs = 3000, fonts })` — `document.fonts.load(opis, "AaĄąŻż0123")` dla każdej odmiany; po 3 s albo przy błędzie zwraca `false` (napisy rysują się wtedy czcionką zapasową).

`sprites.js`:

- `packShelves(items, { maxSize = 2048, padding = 2 })` — czysta funkcja: prostokąty `{ name, w, h }` (piksele, zaokrąglane w górę) sortowane od najwyższych (potem najszerszych, potem po nazwie) i układane w półkach od lewej; gdy wiersz się nie mieści — nowa półka, gdy półka nie mieści się w wysokości — nowa strona; wynik `{ pages: [{ width, height }], placements: { nazwa: { page, x, y, w, h } } }` (strony przycięte do zajętego obszaru + margines); grafika większa niż strona → błąd „nie mieści się na stronie”;
- `cellSize(sprite, ppu)` — rozmiar komórki `ceil(size × ppu)` (min. 1 px);
- `svgFiles(catalog)` — lista plików SVG użytych w katalogu, bez powtórzeń;
- `createAtlas({ catalog, baseUrl, maxSize, padding, createCanvas, fontFor, load, rasterize, fonts, transform })`:
  - `catalog` — `{ nazwa: { box: [szer, wys] (jednostki SVG), size: [szer, wys] (jednostki świata), anchor: [ax, ay] (0–1), layers: [...] } }`; warstwa SVG: `{ svg, dx, dy, rotate (stopnie), pivot: [x, y], scale, alpha }` (przekształcenia w jednostkach pudełka: przesunięcie, potem obrót i skala wokół `pivot`); warstwa napisu: `{ text, x, y, size, weight = 700, color, align = "center", maxWidth, stroke, strokeWidth }` (linia bazowa `middle`);
  - `build(ppu)` — czeka na czcionki, wczytuje wszystkie pliki SVG, układa komórki `packShelves`, rasteryzuje każdy plik raz na rozmiar (pamięć `plik@szer×wys`), a potem dla każdej grafiki: przycięcie do komórki, skala `komórka / box`, warstwy po kolei (`drawImage` obrazka w rozmiarze jego `viewBox` albo `fillText`/`strokeText` czcionką `fontFor(size, weight)` = `"<waga> <rozmiar>px "Fredoka", system-ui, sans-serif"`); kolejne wywołanie unieważnia wcześniejszą, niedokończoną budowę; zwraca `true` po podmianie stron;
  - `transform` (od E9c) — `(plik, tekst SVG) → tekst SVG` stosowane do każdego wczytanego pliku przed rasteryzacją (gatunek sowy); `setTransform(fn | null)` zmienia je i — gdy atlas był już budowany — przebudowuje go w ostatniej gęstości (do końca przebudowy rysowane są dotychczasowe grafiki) → obietnica `true`, gdy ta przebudowa podmieniła strony; przed pierwszą budową tylko zapamiętuje zmianę. Obietnica budowy zwalnia znacznik „w budowie” tylko wtedy, gdy jest wciąż ostatnią (kolejne `build` jej nie gubią);
  - `ensure(ppu, tolerance = 0.15)` — buduje tylko przy pierwszym razie albo zmianie gęstości o ponad 15% (np. obrót tabletu); w przeciwnym razie `false`;
  - `ready()`, `pixelsPerUnit()`, `has(nazwa)`, `names()`, `pages()` (płótna stron), `sprite(nazwa)`, `frame(nazwa)` (wycinek);
  - `draw(ctx, nazwa, x, y, { width, height, anchor, scaleX, scaleY, rotation, alpha, flipX })` — rysuje w bieżących jednostkach kontekstu (zwykle świata); `(x, y)` to punkt kotwicy; domyślny rozmiar = `size` z katalogu (sama `width` zachowuje proporcje); bez obrotu, skali i przezroczystości — jedno `drawImage(strona, sx, sy, sw, sh, x − w·ax, y − h·ay, w, h)`, w pozostałych przypadkach `save → translate → rotate → scale → drawImage → restore`; nieznana nazwa → `false`;
  - gęstość `ppu` = piksele urządzenia na jednostkę świata (`skala widoku × DPR`, DPR max 2), więc grafika w grze trafia na ekran 1:1;
- `drawShadow(ctx, x, y, szerokość, { lift = 0, color = "#3b2f4a", alpha = 0.18 })` — miękki cień-elipsa (promienie `szerokość/2` i `szerokość/8`); `lift` 0–1 (wysokość nad ziemią) zmniejsza cień do 40% i rozjaśnia do połowy.

`shared/engine/index.js` eksportuje także `assets.js`, `sprites.js` i `audio.js`.

### `audio.js` — dźwięk (E2c)

Web Audio z trzema szynami: efekty → `sfx` → `master`, muzyka → `music` → `duck` (ściszanie) → `master` → wyjście.

- stałe: `DEFAULT_VOLUMES = { master: 80, music: 60, sfx: 80 }`, `MAX_VOICES = 16`, `PITCH_VARIATION = 0.05`;
- `volumeToGain(0–100)` — krzywa kwadratowa (`(v/100)²`, obcięcie do 0–100); `volumesFromSettings(settings)` — suwaki z profilu `volumeMaster`, `volumeMusic`, `volumeSfx` (domyślne wartości przy braku), a stare przełączniki `music: false` / `sfx: false` (obecne gry) wyciszają szynę do 0;
- `findOnset(dane, próg, limit)` — pierwsza próbka o |x| > progu; `loopPoints({ decodedOnset, onset, duration, bufferDuration })` → `{ offset, loopStart, loopEnd }` (przesunięcie = początek w buforze − początek w oryginale, obcięte do 0–0,2 s; koniec pętli nie dalej niż koniec bufora); `trimToLoop(bufor, start, próbki, createBuffer)` — jedno okrążenie pętli jako nowy bufor (`próbki` od próbki `start`, zaokrąglone, obcięte do końca bufora; kopia każdego kanału przez `getChannelData().set(subarray)`); zwraca oryginał, gdy nie ma czego przycinać (początek 0 i cała długość) albo okrążenie ma mniej niż 2 próbki;
- `decodeFingerprint(base64)` → `Int8Array`; `alignByFingerprint(dane, sampleRate, odcisk, 44100, maxLag = 0,1 s)` — znormalizowana korelacja odcisku (co druga próbka, indeksy przeskalowane przy innej częstotliwości kontekstu, np. 48 kHz) z początkiem zdekodowanego bufora; zwraca przesunięcie w sekundach. Dekodery MP3 różnie traktują opóźnienie kodera (lamejs: 1105 próbek mono, 1524 stereo), a odcisk pozwala znaleźć je dokładnie — pętle muzyki nie mają szwu;
- `variedRate(pitch, random)` — `pitch × (1 ± 5%)`;
- `createAudio({ manifest, baseUrl, createContext, fetchImpl, random, doc, nav, preloadOnUnlock })` (test: pominięty gest nie odblokowuje ani nie pobiera, zwykły odblokowuje i wczytuje tylko wskazane efekty):
  - kontekst `AudioContext` (albo `webkitAudioContext`, `latencyHint: "interactive"`) powstaje dopiero przy odblokowaniu; wcześniej `navigator.audioSession.type = "ambient"` (Safari 17+: dźwięk gry nie przerywa muzyki z innych aplikacji i respektuje przełącznik wyciszenia);
  - `unlock()` — w geście użytkownika: kontekst, cichy bufor 1 próbki (iOS), `resume()`, potem `preload(preloadOnUnlock)` (lista efektów; domyślnie — `null` — wszystkie; menu wczytuje tylko 4); zwraca `true`, gdy kontekst działa; `bindUnlock(window, { ignore })` — na `pointerdown`, `pointerup`, `touchend`, `click`, `keydown` (faza przechwytywania) woła `unlock()`, a nasłuch zdejmuje dopiero, gdy kontekst naprawdę gra (`running()` albo `unlock()` → `true`; zwraca funkcję zdejmującą) — palcem przeglądarki, zwłaszcza Safari na iPhonie, pozwalają wznowić dźwięk dopiero w geście zakończonym (`pointerup` / `touchend` / `click`), a samo `pointerdown` nie wystarcza; do poprawki O1 nasłuch znikał po pierwszym `pointerdown` i np. nowe Ogrody (muzyka zamówiona przed pierwszym dotknięciem) zostawały bez dźwięku; `ignore(zdarzenie)` → `true` pomija dany gest (menu: stuknięcie w odnośnik do gry — strona zaraz się zmieni, więc nie ma sensu zaczynać pobierania);
  - wczytywanie: `fetch` → `decodeAudioData` (także starsza wersja z wywołaniami zwrotnymi) → wyznaczenie przesunięcia (pętle — odcisk, efekty — pierwsza głośna próbka) → pamięć `sfx:nazwa` / `music:nazwa` jako `{ buffer, offset, item }`: pętle (muzyka, efekt `szybowanie`) dostają bufor z jednym okrążeniem — `trimToLoop` od `offset × częstotliwość` przez `item.samples × częstotliwość kontekstu / manifest.sampleRate` próbek (bez `samples`: `(loopEnd − offset) × częstotliwość`) — i `offset = 0`; efekty — cały bufor i `offset` z pierwszej głośnej próbki; błąd = `console.warn` i licznik `failed` (bez przerywania gry); `preload(nazwy = wszystkie efekty)`, `loaded(nazwa)`;
  - `play(nazwa, { pitch = 1, volume = 1, pan = 0, variation = true })` — cisza (i licznik `skipped`), gdy dźwięk nie jest odblokowany, szyna ma głośność 0 albo efekt nie jest jeszcze wczytany (wtedy zaczyna się wczytywanie); odstęp `minGap` między tym samym efektem; ponad `maxVoices` tego efektu albo `MAX_VOICES` łącznie — wygaszenie najstarszego głosu (30 ms); źródło: `AudioBufferSourceNode` (`playbackRate` = wariacja, `loop = true` dla efektów `loop` — bufor to jedno okrążenie, więc bez `loopStart`/`loopEnd`) → wzmocnienie `volume × głośność z manifestu` → opcjonalny `StereoPanner` → szyna; start `start(teraz, offset)` od przesunięcia (bez ciszy dekodera), a przy `offset = 0` — `start(teraz)`; zwraca `{ stop(fade), rate }`; nieznana nazwa → błąd;
  - `playMusic(nazwa, { fade = 0.8 })` — muzyka wczytywana przy pierwszym użyciu, pętla całego bufora z jednym okrążeniem (`loop = true`, bez punktów pętli i bez przesunięcia startu — najprostsza, jednakowa we wszystkich przeglądarkach ścieżka Web Audio; wcześniej `loopStart`/`loopEnd` i start z przesunięciem, przy których w WebKit w CI strona gry zawieszała się tuż po starcie muzyki), narastanie do głośności z manifestu i wygaszenie poprzedniego utworu (przenikanie); `stopMusic({ fade = 0.6 })`, `currentMusic()`;
  - `duck(0.35, { attack = 0.25 })` / `unduck({ release = 0.6 })` — ściszenie muzyki (np. na czas pieśni humbaka);
  - `setVolume(szyna, 0–100)` (zaokrąglenie, płynna zmiana 50 ms), `volume(szyna)`, `applySettings(settings)` (suwaki, przełączniki, `vibration`), `setVibration(bool)`, `vibrate(wzór)` (tylko gdy włączone i jest `navigator.vibrate` — Android), `canVibrate()`;
  - przejście strony w tło → `context.suspend()`, powrót → `resume()` (gdy odblokowany);
  - `state()` → `{ unlocked, context (stan albo "brak"), session, loaded, voices, music, ducked, volumes, vibration }`, `stats()` → `{ played, skipped, failed }`, `onChange(listener)`, `context()`;
- `connectAudioSettings(audio, cloud = window.SowieCloud)` — po `cloud.ready` i przy przeładowaniu profilu stosuje `profil.settings`; zwraca `save(zmiany)` = `cloud.updateProfile(p => Object.assign(p.settings, zmiany), { delayMs: 1000 })`.

## Sowi Świat (`shared/world/`, `assets/svg/`, `assets/fonts/`) — etap E2b

Biblia wyglądu wspólna dla wszystkich przebudowanych gier (Analiza 2, rozdz. 2.2–2.3). Moduły ES (`shared/world/package.json` z `"type": "module"`), `shared/world/index.js` eksportuje `tokens.js`, `owl.js` i `catalog.js`.

### Tokeny (`tokens.css` i `tokens.js`)

Te same kolory w CSS (`:root`, nazwy z myślnikami) i JS (`COLORS`, nazwy camelCase; `cssName("nieboGora")` → `--niebo-gora`). Test jednostkowy pilnuje zgodności obu list.

| Token                                                           | Kolor                                         | Użycie                                                                              |
| --------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------- |
| `--niebo-gora` / `--niebo-dol`                                  | `#bfe9ff` / `#fff6e3`                         | tła                                                                                 |
| `--monstera` / `--monstera-ciemna` / `--monstera-jasna`         | `#3fae6a` / `#2e8b57` / `#8fdcaa`             | liście, sukces, nerwy i odblaski liści                                              |
| `--zloto` / `--zloto-ciemne`                                    | `#f4c542` / `#d99a1e`                         | złote liście, rekordy, słomkowy kapelusz                                            |
| `--policzki`                                                    | `#ff9fb2`                                     | policzki postaci                                                                    |
| `--kontur`                                                      | `#3b2f4a`                                     | kontury i tekst (nigdy czysta czerń)                                                |
| `--pracu`                                                       | `#e8465a`                                     | Pracu Pracu, zagrożenie                                                             |
| `--amic-zielony` / `--amic-czerwony`                            | `#2fa84f` / `#d9303e`                         | Amic                                                                                |
| `--woda` / `--woda-ciemna` / `--woda-jasna`                     | `#5cc8e8` / `#3a86b8` / `#dff5fb`             | woda, humbak, bąbelki, szyby                                                        |
| `--sowa` / `--sowa-ciemna` / `--sowa-twarz` / `--sowa-brzuszek` | `#b07a52` / `#8a5a3b` / `#e2b98f` / `#f3e3c8` | Sówka (tułów, skrzydła i uszka, tarcza twarzy, brzuszek); ziemia w doniczce, drewno |
| `--dziobek`                                                     | `#f59e3b`                                     | dziobek i stopy                                                                     |
| `--bialy`                                                       | `#ffffff`                                     | białka oczu, odblaski, papier                                                       |
| `--pomaranczowy`, `--fiolet`, `--niebieski`, `--serce`          | `#ff9d4d`, `#9b6ddb`, `#4d9de0`, `#ff6f91`    | chustki kózek, garderoba, serduszko                                                 |
| `--koza` / `--koza-cien` / `--rogi`                             | `#fffaf2` / `#eadcc6` / `#c9a47e`             | kózki                                                                               |
| `--szary` / `--szary-ciemny`                                    | `#c9c3d3` / `#7d7590`                         | metal, koła, utracone życie                                                         |
| `--doniczka`                                                    | `#e57a5c`                                     | brzeg ziemi w doniczce                                                              |

Poza kolorami: `--kontur-grubosc: 3px`, `--czcionka-sowia: "Fredoka", system-ui, -apple-system, "Segoe UI", sans-serif`, `--czcionka-tekst: 500`, `--czcionka-pogrubiona: 700`. W JS: `OUTLINE = 4` (grubość konturu w pliku 128 × 128 ≈ 3 px przy sowie wysokiej na 96 px), `FONT_FAMILY`, `FONT_WEIGHTS = { tekst: 500, pogrubiony: 700 }`, `font(rozmiar, waga = 700)` → napis do `ctx.font`.

### Czcionka Fredoka (`assets/fonts/`)

Fredoka z Google Fonts **nie ma gotowych polskich liter** z ogonkami i kreskami (ą ć ę ń ś ź ż i wielkie; ma tylko ł, ó), ma natomiast znaki łączące (U+0301, U+0307, U+0328 i ich wersje `.case` dla wielkich liter) z kotwicami GPOS. `scripts/make-fonts.py` (Python + `fonttools`, `brotli`; licencja SIL OFL 1.1 bez zastrzeżonej nazwy pozwala na modyfikację):

1. z czcionki zmiennej `Fredoka[wdth,wght].ttf` (repozytorium google/fonts) tworzy statyczne odmiany **500** i **700** przy szerokości 100 (`instantiateVariableFont`, nazwy „Fredoka Medium” / „Fredoka Bold”);
2. dokłada 14 liter jako glify złożone: litera bazowa (flagi `ROUND_XY_TO_GRID | USE_MY_METRICS`) + znak łączący w miejscu wyliczonym z kotwic mark-to-base (`kotwica bazy − kotwica znaku`), szerokość jak litera bazowa, wpis w `cmap`: `aogonek, cacute, eogonek, nacute, sacute, zacute, zdotaccent` (`uni0328`, `acutecomb`, `uni0307`) i wielkie `Aogonek, Eogonek` (`uni0328`), `Cacute, Nacute, Sacute, Zacute` (`acutecomb.case`), `Zdotaccent` (`uni0307.case`);
3. zostawia tylko potrzebne znaki (ASCII, Latin-1, polskie litery, Łł, – — ‘ ’ ‚ “ ” „ • … € −) i funkcje `kern, liga, mark, mkmk, ccmp`, zapisuje WOFF2: `fredoka-500.woff2` (~15 KB), `fredoka-700.woff2` (~15 KB).

`tokens.css` deklaruje `@font-face` „Fredoka” 500 i 700 (`font-display: swap`, ścieżki `../../assets/fonts/…`). Licencja: `assets/fonts/OFL.txt`.

### Zasady plików SVG (`assets/svg/`)

- główny element dokładnie `<svg xmlns="http://www.w3.org/2000/svg" viewBox="…" width="…" height="…">`; postacie w pudełku **128 × 128** (humbak, cysterna, sterowiec 256 × 128; znak z cenami 128 × 256; bąbelek 32 × 32);
- kolory **wyłącznie z palety** tokenów, bez czystej czerni; kontur `#3b2f4a`, zwykle `stroke-width="4"` (detale 2–3,5), `stroke-linejoin="round"`, `stroke-linecap="round"`; zaokrąglone kształty, odblaski białe;
- bez `<text>`, `<image>`, `<script>`, `<style>`, `<foreignObject>` i adresów zewnętrznych — napisy (np. „Pracu pracu!”, „Amic”, ceny) dokłada atlas czcionką Fredoka (obrazek SVG nie widzi czcionek strony); dozwolone `<defs>`, `<use href="#…">`, `<clipPath>`, `<linearGradient>` (identyfikatory są lokalne dla pliku);
- komentarz na początku pliku opisuje grafikę po polsku.

Pliki (wszystkie w repozytorium; opis wyglądu):

| Plik                                                                                                                                                                                                | Wygląd                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sowa/cialo.svg`                                                                                                                                                                                    | tułów: uszka `--sowa-ciemna` (trójkąty), owal `--sowa` 84 × 92, brzuszek `--sowa-brzuszek` z trzema „v” piórek, tarcza twarzy `--sowa-twarz` (dwa połączone koła), policzki `--policzki` (44, 79) i (84, 79), dziobek `--dziobek` (57–71, 66–80)                                                                                                                                                                                                                                                                                                                          |
| `sowa/oczy.svg`, `sowa/zrenice.svg`                                                                                                                                                                 | białka r = 14 w (46, 57) i (82, 57) z konturem 4; źrenice r = 9 w (47, 58)/(83, 58) z odblaskami r = 3,4 i 1,6 (osobna warstwa — przesuwana, gdy sowa patrzy w bok)                                                                                                                                                                                                                                                                                                                                                                                                       |
| `sowa/oczy-zamkniete.svg`, `oczy-radosc.svg`, `oczy-oszolomione.svg`                                                                                                                                | mrugnięcie (łuki w dół), radość „^ ^”, spirale w białkach                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `sowa/skrzydlo-lewe.svg`, `skrzydlo-prawe.svg`                                                                                                                                                      | skrzydła-łezki `--sowa-ciemna` z dwoma piórkami, obrót wokół barków (34, 68) i (94, 68)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `sowa/stopa-lewa.svg`, `stopa-prawa.svg`                                                                                                                                                            | stopy z trzema paluszkami w (50, 117) i (78, 117)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `sowa/gwiazdki.svg`                                                                                                                                                                                 | trzy złote gwiazdki nad głową                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `garderoba/kokardka.svg`, `okulary.svg`, `wianek.svg`, `kapelusz-ogrodnika.svg`, `czapka.svg`, `szalik.svg`, `plecak.svg` (za sową), `plecak-szelki.svg` (przed sową), `babelki.svg`, `babelek.svg` | 9 dawnych pozycji garderoby jako nakładki w układzie sowy: różowa kokardka przy prawym uszku, okrągłe okulary z niebieskawymi szkłami, wianek z 5 kwiatkami (`<use>`), słomkowy kapelusz z zieloną wstążką i listkiem, niebieska czapka z daszkiem w prawo, różowy szalik w białe paski, fioletowy plecak z szelkami, bąbelki przy lewym boku; pojedynczy bąbelek to cząsteczka śladu                                                                                                                                                                                     |
| `garderoba/korona.svg`, `muszka.svg`, `sluchawki.svg`, `czapka-zimowa.svg` (E9c, Sowi Butik)                                                                                                        | korona: złota (`#f4c542`, opaska `#d99a1e`) między uszkami, 3 zęby (wierzchołki 42,11 / 64,5 / 86,11), różowe oczko na środku i niebieskie / zielone na opasce, kontur 3,5; muszka: fioletowa (`#9b6ddb`) pod dziobkiem (środek 64,88), złoty węzeł 11 × 11 i 4 złote kropki; słuchawki: pałąk (kontur 11 px `#3b2f4a` + niebieski 5 px `#4d9de0`, łuk od 24,64 do 104,64 przez y≈14) i różowe nauszniki 17 × 27 (`rx` 8) po bokach głowy; czapka z pomponem: zielona kopuła (`#3fae6a`) z ciemniejszymi prążkami, kremowe wywinięcie (`#fffaf2`) i pompon r = 8 na 64,11 |
| `kozki/koza.svg`, `koza-skok.svg`                                                                                                                                                                   | biała kózka z profilu (w prawo): rogi, uszko, bródka, ogonek, łatka; stoi (oko z odblaskiem) albo leci z podkulonymi nóżkami (oko zmrużone, języczek)                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `kozki/koza-sprezynka.svg`, `-tarcza`, `-magnes`, `-turbo`, `-podwajaczka`                                                                                                                          | nakładki: chustka na szyi w kolorze kózki (żółta, niebieska, fioletowa, pomarańczowa, zielona) i biała plakietka z ikoną (sprężyna, bańka, magnes, błyskawica, „×2” narysowane ścieżkami)                                                                                                                                                                                                                                                                                                                                                                                 |
| `humbak/humbak.svg`                                                                                                                                                                                 | niebieski humbak płynący w prawo: płetwa ogonowa, długa płetwa piersiowa, jasny brzuch z bruzdami, guzki na głowie, oko z odblaskiem, policzek, uśmiech                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `humbak/plusk.svg`                                                                                                                                                                                  | korona wody z okrągłymi czubkami, krople-łezki, fala u dołu                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `pracu/dymek.svg`, `telefon.svg`, `teczka.svg`, `mail.svg`, `tablica.svg`, `budzik.svg`                                                                                                             | czerwono-białe „chochliki obowiązków” z groźnymi brewkami i oczkami: dymek z ogonkiem (napis „Pracu / pracu!”), wibrujący telefon ze słuchawką (wariant z napisem „Magda”), stos papierów z czerwoną teczką, koperta ze skrzydełkami, tablica na nóżkach („Przyjmiesz / zmianę?”), budzik z dzwonkami                                                                                                                                                                                                                                                                     |
| `amic/dystrybutor.svg`, `cysterna.svg`, `znak-cen.svg`, `wozek.svg`, `barierka.svg`, `kanister.svg`, `sterowiec.svg`                                                                                | ciężka infrastruktura stacji w bieli, czerwieni i zielonym pasie, **bez twarzy** i bez logotypu marki (nazwa „Amic” pisana Fredoką): dystrybutor z wężem, cysterna jadąca w lewo, wysoki znak z cenami na dwóch słupkach (pod tablicą da się przejść ślizgiem), wózek z trzema kanistrami, barierka w pasy, kanister, sterowiec                                                                                                                                                                                                                                           |
| `liscie/zielony.svg`, `zloty.svg`, `teczowy.svg`                                                                                                                                                    | liść monstery z sześcioma nacięciami, nerwami i ogonkiem; złoty z błyskami; tęczowy z gradientem (czerwony → pomarańczowy → złoty → zielony → woda → fiolet)                                                                                                                                                                                                                                                                                                                                                                                                              |
| `interfejs/serduszko-doniczka.svg`, `serduszko-puste.svg`                                                                                                                                           | życie w HUD: doniczka-serce z ziemią (`clipPath`), kiełkiem monstery, oczkami i uśmiechem; utracone życie — szare, puste, smutne                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `fiolki/gotowa.svg`, `przelewanie.svg`, `mieszanka.svg`                                                                                                                                             | obrazki instrukcji Sowich Fiolek (128 × 128): gotowa fiolka z korkiem, przelewanie, trzy pomieszane fiolki; w katalogu `fiolki-gotowa`, `fiolki-przelewanie`, `fiolki-mieszanka` (pełny kod: `SowieFiolki/docs/Documentation.md`, dodatek A)                                                                                                                                                                                                                                                                                                                              |
| `pupil/koza.svg`, `sowa.svg`, `humbak.svg`, `dorastanie.svg`, `karma.svg`, `kramik.svg`                                                                                                             | obrazki Sowiego Pupila (128 × 128) dla karty gry i instrukcji: trzy Maluszki w koszykach, trzy etapy Kózki, dwie miseczki, wieszak z piłką, czapką i Guzikiem; w katalogu `pupil-koza`, `pupil-sowa`, `pupil-humbak` (kotwica `[0,5; 118/128]`, szerokość 1,2) oraz `pupil-dorastanie`, `pupil-karma`, `pupil-kramik` (szerokość 1). Składa je z rysunków gry `node scripts/make-pupil-svg.mjs [folder]` — nie poprawiać ręcznie; kolory pochodzą z palety gry (`SowiPupil/config.js`), dlatego test palety `tests/unit/world.test.mjs` pomija folder `pupil/`            |

### Sówka (`owl.js`)

- `OWL_BOX = 128`, `OWL_ANCHOR = [0.5, 122/128]` (ziemia pod stopami), `OWL_SIZE = 1.2` jednostki świata;
- `OWL_POSES` — pozy składane z części: `body` (przesunięcie tułowia, oczu i skrzydeł w pionie), `wings` (obrót skrzydeł w stopniach; lewe `+`, prawe `−` = uniesione), `feet` (`[dx, dy, obrót]` dla każdej stopy wokół (50, 117) i (78, 117)), `eyes` (plik oczu), `pupils` (przesunięcie źrenic albo `null`):
  - `stoi` (0, 0, oczy, źrenice 0/0), `mruga` (oczy zamknięte),
  - `bieg-1…6`: tułów `[0, −3, −5, 0, −3, −5]`, skrzydła `[15, 35, 20, 5, 30, 15]`, stopy na przemian unoszone (np. klatka 1: lewa `[−2, 0, −10]`, prawa `[2, −6, 15]`), źrenice `[3, 0]` (patrzy w prawo),
  - `skok` (tułów −2, skrzydła 60, stopy podkulone `[2, −6, −25]`/`[−2, −6, 25]`, źrenice `[2, −3]`), `szybuje` (skrzydła 95, stopy `[±2, −5, ∓30]`, źrenice `[3, 1]`), `oszolomiona` (skrzydła −12, oczy-spirale), `radosc` (tułów −2, skrzydła 70, oczy „^ ^”);
- `owlLayers(poza)` — warstwy: stopa lewa, stopa prawa, tułów, skrzydło lewe, skrzydło prawe, oczy, (źrenice); wartości 0 pomijane;
- `COSMETIC_SPRITES` — klucze jak `SowiePlatform.COSMETICS` → nakładki: `bow` → `garderoba-kokardka`, `glasses` → `garderoba-okulary`, `flowerCrown` → `garderoba-wianek`, `gardenerHat` → `garderoba-kapelusz-ogrodnika`, `cap` → `garderoba-czapka`, `scarf` → `garderoba-szalik`, `backpack` → za sową `garderoba-plecak` + przed sową `garderoba-plecak-szelki`, `bubbleTrail` → `garderoba-babelki`, od E9c `crown` → `garderoba-korona`, `bowTie` → `garderoba-muszka`, `headphones` → `garderoba-sluchawki`, `beanie` → `garderoba-czapka-zimowa`, `none` → brak;
- `OWL_ACTIONS = ["stoi", "bieg", "skok", "szybowanie", "oszolomienie", "radosc"]`;
- `createOwlAnimator({ random, runFps = 12 })`:
  - `set(akcja)` (nieznana → błąd; zmiana zeruje czas akcji), `action()`, `land(siła 0–1)` (spłaszczenie), `blink()`;
  - `update(dt, { vy })` — mrugnięcie na 0,12 s co `3 + random()·2` s; spłaszczenie wygasa w 0,18 s; w skoku rozciągnięcie `clamp(−vy·0,02, −0,08, 0,16)` (vy w jednostkach świata na sekundę, ujemne = w górę);
  - `state()` → `{ sprite, scaleX, scaleY, rotation, offsetY, body, stars, time }`: stoi — `sowa-stoi`/`sowa-mruga` i „oddech” (±1,5% w pionie); bieg — `sowa-bieg-N` (12 kl./s), pochylenie 0,08 rad; skok — `sowa-skok`, skala `1 + s` / `1 − 0,6·s`; szybowanie — kołysanie ±3 jednostki pudełka i ±0,04 rad; oszołomienie — gwiazdki i chwianie ±0,06 rad; radość — podskoki do 8 jednostek; spłaszczenie po lądowaniu: `scaleY × (1 − 0,22·squash)`, `scaleX × (1 + 0,22·squash)`;
- `drawOwl(ctx, atlas, x, y, { state, size = 1.2, cosmetic = "none", flipX, alpha, lift = 0, shadow = true })` — cień (`drawShadow`, szerokość 0,7 × rozmiar), potem w przekształceniu stanu (przesunięcie, obrót, skala, odbicie): nakładka „za”, klatka sowy, nakładka „przed” (przesunięte o `body`, żeby dodatek poruszał się z głową), gwiazdki (`sowa-gwiazdki` nad głową z kołysaniem ±0,2 rad).

### Katalog grafik (`catalog.js`)

- `SVG_BASE` — adres `assets/svg/` liczony z `import.meta.url` (działa z każdej strony i w Node);
- `SPRITES` — 58 grafik (nazwy małymi literami z myślnikami; od E9c 4 nowe stroje):
  - `sowa-stoi`, `sowa-mruga`, `sowa-bieg-1…6`, `sowa-skok`, `sowa-szybuje`, `sowa-oszolomiona`, `sowa-radosc` (1,2 × 1,2, kotwica stóp), `sowa-gwiazdki` (kotwica (0,5, 14/128));
  - `garderoba-*` (13 plików; 1,2 × 1,2, kotwica jak sowa), `babelek` (0,3 × 0,3);
  - `kozka-<rodzaj>` i `kozka-<rodzaj>-skok` dla `sprezynka, tarcza, magnes, turbo, podwajaczka` (kózka + nakładka; 1,2 × 1,2, kotwica (0,5, 116/128));
  - `humbak` (3,2 × 1,6), `plusk` (1,6 × 1,6, kotwica u dołu);
  - `pracu-dymek` (1,2; napisy „Pracu” (64, 56) i „pracu!” (64, 74), 21 px, `--pracu`), `pracu-telefon` (1,2), `pracu-telefon-magda` („Magda” (64, 31), 12 px), `pracu-teczka` (1,2, kotwica u dołu), `pracu-mail` (0,9), `pracu-tablica` (1,4; „Przyjmiesz” (64, 52) i „zmianę?” (64, 69), 17 px, szer. max 94), `pracu-budzik` (1,1);
  - `amic-dystrybutor` (1,6; „Amic” biały (61, 22), 17 px), `amic-cysterna` (4 × 2; „Amic” `--amic-czerwony` (170, 47), 26 px), `amic-znak-cen` (1,6 × 3,2; „Amic” (64, 27) 24 px, „95”/„ON” 11 px białe w zielonych polach, ceny „6,19” i „6,49” 24 px `--kontur`), `amic-wozek` (1,3), `amic-barierka` (1,4), `amic-kanister` (0,9), `amic-sterowiec` (4 × 2; „Amic” (124, 54), 34 px);
  - `lisc-zielony`, `lisc-zloty`, `lisc-teczowy` (0,6), `zycie`, `zycie-puste` (0,6);
- `GOAT_KINDS` (etykieta, kolor chustki, efekt), `PRACU_VARIANTS`, `AMIC_VARIANTS`. Punkty i liczba liści za liść (`zielony` 10 pkt / 1 liść, `zloty` 50 / 5, `teczowy` 100 / 1 + gorączka) są w konfiguracji każdej gry (np. `SowiaUcieczka/config.js`: `leaf`, `leafCount`) — dawna nieużywana kopia `LEAF_KINDS` w katalogu usunięta w audycie A1b (2026-12-15).

### Gatunki sów (`species.js`, E9c)

Tylko wygląd (Analiza 2, rozdz. 2.2): ten sam rysunek Sówki w innych kolorach. Atlas podmienia kolory w plikach `sowa/*.svg` przed rasteryzacją (`atlas.setTransform`), więc gatunek widać wszędzie, gdzie gra rysuje sowę z atlasu (menu, Sowia Ucieczka, Sowie Tory, Sowa w Chmurach, Sowie Ogrody, instrukcje). Łącz i Hoduj rysuje własne sówki-sąsiadki i gatunku nie używa.

- `OWL_PALETTE` — kolory Sówki: `dark` `#8a5a3b` (uszka, lotki), `body` `#b07a52` (tułów, skrzydła), `face` `#e2b98f` (tarcza twarzy, wzorek brzuszka), `belly` `#f3e3c8`, `beak` `#f59e3b` (dziobek, stopy); kontur `#3b2f4a`, oczy i policzki `#ff9fb2` zostają;
- `SPECIES` (7; `{ id, label, text, colors }`): `sowka` Sówka (`OWL_PALETTE`), `puszczyk` Puszczyk („Szarobrązowy mieszkaniec parków i lasów.”: `#5f5144`, `#8c7b6b`, `#d3c2a8`, `#eee4d2`, `#e9b44c`), `pojdzka` Pójdźka („Mała sówka w białe kropeczki, lubi stare sady.”: `#6a5644`, `#937b60`, `#e2d6c0`, `#f6efe2`, `#e8d36a`), `uszatka` Uszatka („Pomarańczowa, z długimi uszkami z piór.”: `#7a4626`, `#c4773a`, `#f2ab62`, `#f7dcb6`, `#7d5a3c`), `plomykowka` Płomykówka („Złocista, z białą twarzą w kształcie serca.”: `#b47c3e`, `#deb06c`, `#fffaf2`, `#fffaf2`, `#e9c7a1`), `sniezna` Śnieżna („Biała jak śnieg, z szarymi plamkami.”: `#aab3c2`, `#eef1f6`, `#ffffff`, `#dfe5ee`, `#6f6a80`), `puchacz` Puchacz („Największa sowa w Polsce — dumny i puszysty.”: `#5a3820`, `#9c642c`, `#d99e62`, `#ebc48e`, `#4f4033`) — kolejność kolorów: dark, body, face, belly, beak;
- `DEFAULT_SPECIES = "sowka"`, `speciesById(id)`;
- `recolorOwl(tekst, gatunek)` — jedno przejście wyrażeniem regularnym po pięciu kolorach `OWL_PALETTE` (wielkość liter bez znaczenia), więc podmieniony kolor nie jest zamieniany drugi raz; Sówka i nieznany gatunek → tekst bez zmian;
- `speciesTransform(gatunek)` → `null` dla Sówki i nieznanego, inaczej funkcja dla atlasu przekolorowująca tylko pliki zaczynające się od `sowa/`;
- od W4 (2026-11-29, skórki za Wypluffki): `recolorWith(tekst, paleta)` — to samo przejście dla dowolnej palety o kluczach `OWL_PALETTE` (brakujący klucz zostawia kolor oryginalny; `recolorOwl` korzysta z niej z paletą gatunku), `paletteTransform(paleta)` — `null` dla `OWL_PALETTE` i braku palety, inaczej funkcja dla atlasu (tylko `sowa/…`).
- od 2026-12-13 (uwaga właściciela: „Sowa Duch zbyt przypomina Sowę Śnieżną”): **`GHOST_SHEET_SVG`** — prześcieradło skórki „Duszek” w kwadracie 128 × 128 (jak `sowa/cialo.svg`, które zastępuje): kopułka z dwoma czubkami uszek (`M20 112 C16 96 16 78 20 64 … Q29 13 36 18 C45 25 53 27 64 27 … Q99 13 101 22 …`), falisty brzeg z sześciu łuków `Q` od x = 108 do 20 (dolne punkty y = 112, wierzchołki łuków y = 120 — spod brzegu wystają pomarańczowe paluszki stóp), wypełnienie `#f8f9fd`, kontur `#3b2f4a` 4; cień z prawej `#e4e8f3`; trzy fałdy `#d6dbe9` (2,6, zaokrąglone) na dole; biały błysk (elipsa 6 × 3,2 obrócona o −55° w (40, 34)); **dziury na oczy** — dwa zaokrąglone kształty 32 × 34 wokół oczu Sówki (środki (46, 57) i (82, 57)) i **szczeliny na skrzydła** — elipsy 5,5 × 9 przy barkach (33, 73) i (95, 73), obrócone o ±14°, wszystkie `#7a4f34` z konturem 3 (przez nie widać Sówkę); zarys dziobka pod materiałem (`#eef1f8`, kontur `#c9cfdc` 2,2) i różowe policzki `#ff9fb2` (0,85) w (40, 83) i (88, 83). **`ghostTransform()`** — zmiana wyglądu dla atlasu: `sowa/cialo.svg` → `GHOST_SHEET_SVG`, pozostałe pliki bez zmian (skrzydła, stopy, oczy i źrenice zostają w kolorach Sówki — oczy patrzą przez dziury, skrzydła wychodzą przez szczeliny i machają jak zwykle, stroje z Garderoby leżą na wierzchu).
- od 2026-12-28 (nagroda za Sowi Event, Analiza 15): **`NOIR_PALETTE`** (`dark #565161`, `body #87828f`, `face #dcd9e1`, `belly #f4f2f6`, `beak #b3afbb`), **`NOIR_BODY_SVG`** — tułów Sówki 128 × 128 w szarościach: uszka, tułów i twarz jak w `sowa/cialo.svg`, na nich biała koszula, dwie poły prochowca (`#a7a2b0`, `#b5b1bd`) z postawionym kołnierzem `#cbc7d2`, pasek `#6b6675` z klamrą, szare policzki i kapelusz detektywa (rondo `#7a7584`, główka `#6b6675`, wstążka `#2f2b38`), kontur `#3b2f4a`; **`noirTransform()`** — `sowa/cialo.svg` → `NOIR_BODY_SVG`, pozostałe `sowa/*.svg` w `NOIR_PALETTE` (oczy bez zmian). Rysunek jest w kodzie, bo pliki w `assets/svg/` używają tylko kolorów z `tokens.js`.
- od 2026-12-29 (event Sowa Alchemik, Analiza 16): **`ALCHEMIK_PALETTE`** (`dark #54479b`, `body #b59ad6`, `face #ece2f8`, `belly #fff6e3`, `beak #f59e3b`), **`ALCHEMIK_BODY_SVG`** — liliowa Sówka 128 × 128 w granatowej pelerynie w złote gwiazdki, z mosiężnymi goglami na czole i kolorowymi plamami na brzuszku; **`alchemikTransform()`** — jak `noirTransform`, w `ALCHEMIK_PALETTE`.
- od 2026-12-30 (event Listy z Wysokiej Dziupli, Analiza 18): **`CZARODZIEJ_PALETTE`** (`dark #3a4279`, `body #c98f5c`, `face #f6dfba`, `belly #fff3dc`, `beak #f59e3b`), **`CZARODZIEJ_BODY_SVG`** — karmelowa Sówka 128 × 128 w granatowej szacie z gwiazdkami, w szaliku w bordowo‑kremowe paski, okrągłych złotych okularach (koła o promieniu 18 wokół oczu, więc wystają zza nich) i spiczastej granatowej czapce z gwiazdką, spod której widać czubki uszu; **`czarodziejTransform()`** — jak `noirTransform`, w `CZARODZIEJ_PALETTE`.
- od 2026-12-30 (event Bunt Tostera 3000, Analiza 19): **`CYBERPUNK_PALETTE`** (`dark #3a3566`, `body #8f7fe0`, `face #e8e0ff`, `belly #fff6fb`, `beak #ffb347`), **`CYBERPUNK_BODY_SVG`** — fioletowa Sówka 128 × 128 z różowo-błękitnym irokezem, świecącą opaską na oczach (prostokąt 86 × 36, zaokrąglenie 18, `#28213f` z linią `#6ff2e4`), w kurtce `#3a3566` z kołnierzem `#4c4680` i neonowymi lampasami, z grzanką na brzuszku; **`cyberpunkTransform()`** — jak `noirTransform`, w `CYBERPUNK_PALETTE`.
- od 2026-12-30 (event Ostatnia czysta skarpetka, Analiza 20): **`POSTAPO_PALETTE`** (`dark #5a4653`, `body #c99a68`, `face #f7e4c2`, `belly #fff1d6`, `beak #f59e3b`), **`POSTAPO_WING`** `#a97848`, **`POSTAPO_BODY_SVG`** — zakurzona Sówka 128 × 128 z rozczochranym czubem i plastrem, w skórzanej kurtce `#5a4653` z postrzępioną dziurą po prawym rękawie, czerwonej chuście w kropki `#e0574a`, z pasem zwiniętych skarpetek na skos i naramiennikiem z opony `#6d6676`; **`postapoTransform()`** — reszta części w `POSTAPO_PALETTE`, ale prawe skrzydło (bez rękawa) w kolorze piór `POSTAPO_WING`.
- od 2026-12-30 (event Sowiedźmin i Potwór z Grządek, Analiza 21): **`SOWIEDZMIN_PALETTE`** (`dark #6b4a3a`, `body #c9a582`, `face #fbeedb`, `belly #fff4e0`, `beak #f59e3b`), **`SOWIEDZMIN_MIECZE`** — rękojeści `srebrny` i `stalowy` jako osobne kawałki SVG (w evencie Sowiedźmin odzyskuje miecze po kolei), **`SOWIEDZMIN_BODY_SVG`** — Sówka 128 × 128 z białą kitką związaną wstążką `#a3324e`, plasterkiem na policzku, w kubraczku `#5b4038` z naramiennikami `#7d5a48`, szalikiem `#a3324e` i srebrnymi ćwiekami, z amuletem z głową sowy `#dfe6f5` i dwoma mieczami na plecach; **`sowiedzminTransform()`** — reszta części w `SOWIEDZMIN_PALETTE`.
- od 2026-12-30 (event Pogotowie Duszkowe): **`DUSZKOLAP_PALETTE`** (`dark #cfb070` — rękawy, `body #9cb9d3`, `face #f1f7ff`, `belly #fffdf4`, `beak #f59e3b`), **`DUSZKOLAP_ODKURZACZ`** — turkusowy odkurzacz babci `#4dbdb4` w kwiatki, widoczny zza prawego ramienia, **`DUSZKOLAP_NASZYWKA`** — bordowe kółko `#a3324e` z duszkiem w żółtej szlafmycy (środek w 0, 0), **`DUSZKOLAP_BODY_SVG`** — błękitna Sówka 128 × 128 w kombinezonie `#dcc084` z zamkiem, brązowym pasem z żółtą klamrą i naszywką, w czołówce (czerwona opaska `#e8604a`, lampka `#fff3b0`), z szarą karbowaną rurą przez brzuszek zakończoną czerwoną ssawką; **`duszkolapTransform()`** — reszta części w `DUSZKOLAP_PALETTE`.
- od 2026-12-30 (event Noc Żywych Warzyw): **`ZOMBIE_PALETTE`** (`dark #7fa9c9` — rękawy piżamy, `body #a3c48b`, `face #eef6dc`, `belly #fffdf4`, `beak #f0a94a`), **`ZOMBIE_KIELEK`** — dwa zielone listki na głowie (środek dołu w 0, 0), **`zombieBody({ piora, uszy, twarz })`** — Sówka 128 × 128 w błękitnej piżamie w białe paski z guzikami i pomarańczową łatą, z fioletową opaską do spania na czole i plastrem; kolory piór zmienia event, gdy Sowa Zombie zdrowieje. **`ZOMBIE_BODY_SVG`** — z kolorami domyślnymi (zielonkawa), **`zombieTransform()`** — reszta części w `ZOMBIE_PALETTE`.
- od 2026-12-31 (event Krytyczne Hu-hu): **`MISTRZ_PALETTE`** (`dark #8a2c46` — rękawy płaszcza, `body #d9a1ad`, `face #fdeef0`, `belly #fff8ef`, `beak #f59e3b`), **`MISTRZ_ZAPINKA`** — złota k20 (środek w 0, 0), **`MISTRZ_BODY_SVG`** — Sówka 128 × 128 w bordowym płaszczu `#8a2c46` z kapturem (uszy `#6f2038`, poły `#a43a56`, lamówki `#ffc933`), z zapinką pod szyją, ołówkiem za uchem i woreczkiem na kostki, **`mistrzTransform()`** — reszta części w `MISTRZ_PALETTE`.

### Styl ulubiony przez gracza: mrugająca sówka jako kwiat (2026-11-22)

**Wskazówka na kolejne aktualizacje.** Użytkownikowi bardzo podoba się pomysł z **mrugającą sówką jako kwiatem** —
roślina **Sowi storczyk** w Sowich Ogrodach (rozdział Podniebny ogród; rysunek `owlOrchid` w
`SowieOgrody/ogrod/plants.js`). Właściciel: pasuje to do „cute” stylu gier; **kolejne kwiatki i ilustracje można
robić w tym samym stylu** (np. liście w kształcie kózki albo humbaka). Przepis na ten styl:

1. **Prawdziwa roślina jako podstawa** — rozpoznawalne liście, łodyga albo pęd i kwiat (tu: liście i łukowaty pęd
   storczyka).
2. **Postać Sowiego Świata zbudowana z części rośliny** — w Sowim storczyku kwiat jest sowią główką: płatki to
   uszka, środek kwiatu to głowa z jasnymi tarczami wokół oczu, okrągłe oczy z żółtą tęczówką, mały pomarańczowy
   dziobek i jasny „brzuszek”. Postać ma być od razu widoczna, ale roślina dalej wygląda jak roślina.
3. **Delikatne życie** — oczy mrugają i rozglądają się (każda sówka w innej chwili), pęd się kołysze; z etapem
   wzrostu przybywa sówek. Ruch mały i spokojny (bez skakania), żeby ogród był przytulny, a nie męczący.
4. **Kolory z palety rośliny** — główny kolor kwiatu (Sowi storczyk: różowo-fioletowy `#c98ad8`), jaśniejsze tarcze
   twarzy i brzuszek, ciemniejsze uszka-płatki, zielone liście; oczy i dziobek jak u Sówki (żółty, pomarańczowy).
   Zasady Sowiego Świata bez zmian: bez czystej czerni, zaokrąglone kształty; w plikach SVG kontur `#3b2f4a`.
5. **Pomysły na kolejne rośliny i ilustracje w tym stylu:** „Kozi liść” — liście jak główki kózek z profilu
   (zawinięte różki u nasady liścia, oklapnięte uszko, oko z odblaskiem, bródka na czubku; liście „skubią” powietrze);
   „Humbakowiec” — wodna roślina z liśćmi jak małe humbaki (płetwa ogonowa na czubku, płetwy piersiowe jako płaty
   liścia, bruzdy brzucha jako nerwy) i pąkiem, z którego czasem tryska fontanna kropelek; „Pisklęce pąki” — pąki jak
   pisklęta wyglądające ze skorupek; dzwonki z sowimi buziami. Tak samo mogą wyglądać ikony i ozdoby w nowych grach
   i funkcjach (np. kafelek Storczyka w Sowich Trójkach — Analiza 5, ozdoby Sowiej Dziupli — Analiza 7).

## Wspólny interfejs gier (`shared/ui/`) — etap E2d

Moduły ES (`shared/ui/package.json` z `"type": "module"`, `index.js` eksportuje wszystko) i style `shared/ui/ui.css` (wymaga `shared/world/tokens.css` i `shared/engine/shell.css`; od Analizy 6 zawiera też pasek „Gra trochę zwalnia…” `.sowie-slow-banner` — absolutnie u dołu planszy, 16 px od krawędzi z bezpiecznym obszarem, `z-index: 40`, padding 14 px, zaokrąglenie 18 px, tło `rgba(255,246,227,.97)`, cień `0 12px 30px rgba(20,22,30,.25)`, `600 16px/1.35 system-ui`; wariant `.is-page` — `position: fixed`, `z-index: 60`, `max-width: 520px`, wyśrodkowany; przyciski w siatce 2 kolumn z odstępem 8 px, 52 px, `#f4c542`, zaokrąglenie 16 px, `800 18px/1 system-ui`; „Nie teraz” białe z obwódką `inset 0 0 0 2px rgba(59,47,74,.18)` — i wybór „Płynność” `.sowie-quality`: siatka z odstępem 6 px, tytuł pogrubiony, przyciski w rzędzie z zawijaniem, odstęp 8 px, opis `small` 14 px `--szary-ciemny`). Wszystkie elementy liczą rozmiar z `box-sizing: border-box`, czcionka Fredoka, cele dotyku ≥ 48 px, fokus `outline: 3px solid var(--niebieski)`; animacje wyłączane przy `prefers-reduced-motion` i klasie `sowie-reduced-effects`.

### `icons.js`

`ICONS` — ikony SVG 24 × 24 w kolorze tekstu (`currentColor`, kontur 2,4, zaokrąglone): `pause`, `play`, `restart`, `help`, `settings` (od E3 koło zębate: pierścień r = 6, oś r = 2,2 i 8 grubych zębów — kreski 3,8 px), `wardrobe` (kokardka), `home`, `close`, `back`, `star`, a od E3 dla menu: `games` (pad), `guide` (otwarta książka), `gallery` (obrazek z górami), `owl` (głowa sowy), `cloud`, `cloudOk` (chmurka z ptaszkiem), `cloudOff` (przekreślona), `heart`, `lock` (kłódka), `next` (strzałka w prawo; „poprzednie” = odbicie CSS), `image`, `download`, `share` (Udostępnij na iPhonie). Bez emoji (wyglądają różnie na każdym telefonie).

### `world-icons.js` — rysowane ikonki Sowiego Świata (zadanie 6.12, od 2026-12-21)

Ikonki zamiast emoji w grach, menu i Dziupli (emoji wyglądają inaczej na każdym telefonie): tekst SVG 40 × 40 bez
plików, w stylu Sowiego Świata — kontur `#3b2f4a`, zaokrąglone łączenia, pastelowe kolory (tokeny jak w
`shared/dziupla/butik-icons.js`: `gold` `#f4c542`, `pink` `#ff6f91`, `pinkL` `#ffc2d1`, `blue` `#4d9de0`, `sky`
`#bfe9ff`, `violet` `#9b6ddb`, `lavender` `#c9a7f0`; od części I3 także `goldD` `#d99a1e`, `green` `#3fae6a`, `greenL`
`#8fdcaa`, `wood` `#c98a4f`, `woodD` `#a8743f`, `soil` `#8a5a3b`, `clay` `#e98a5b`, `clayD` `#c96a3f`, `whale`
`#3e5f8a`, `whaleL` `#c9d9ea`, `silver` `#d5dde6`; od części I4 także `amic` `#d9303e`, `amicG` `#2fa84f`, `grey`
`#7d7590`, `greyL` `#c9c3d3`, `glass` `#dff5fb`, `seed` `#b07a4a`, `seedL` `#e0b07a`) i biały błysk. Pomocniki: `r1` —
zaokrąglenie do 0,01;
`starPath(cx, cy, r, wewnętrzny = 0.45)` — ścieżka gwiazdki pięcioramiennej (10 wierzchołków od góry, jak w Sowim
Butiku); `shine(x, y, rx = 2.4, ry = 1.2, kąt = −25)` — biała elipsa (krycie 0,85); `rod(d, kolor, grubość = 2.6)` —
ścieżka bez wypełnienia dwa razy: kontur o grubości `grubość + 2,4` i kolor na wierzchu; od części I4
`goatHead({ fill, horn, ear, inner, muzzle })` — główka kózki z przodu jak `goatHead` Sowiego Butiku (rogi, uszy
z wnętrzem, bródka, głowa, pyszczek, oczka z błyskami, nozdrza, błysk 15,5;12) i `sparkle(x, y, r, fill = "#fff")` —
czteroramienna iskierka (cztery łuki `Q` przez punkty 0,18r od środka, obrys 1,2).
`worldIcon(nazwa, { inline = false } = {})` → znacznik `<svg>` z atrybutami `class="sowie-world-icon"`,
`viewBox="0 0 40 40"`, `aria-hidden="true"`, `focusable="false"`, `stroke-linejoin="round"` i `stroke-linecap="round"`
(z `inline` klasa `sowie-world-icon is-inline`), nieznana nazwa → pusty tekst; `WORLD_ICON_IDS` — nazwy (testy, Atlas
grafik). Od części I3 eksportuje też `worldSvg(rysunek, { inline = false } = {})` — to samo opakowanie dla rysunków gier
(np. `LaczIHoduj/icons.js`), i `worldDrawing(nazwa)` — sam rysunek bez `<svg>` (do złożenia w większy; nieznana nazwa →
`""`). Ikonka nie ma własnego opisu — obok stoi napis albo opis ma przycisk. Ikonki:

- `glosnik` — głośnik: skrzynka `#c9a7f0` (`rect` 4,6;14,6 9 × 10,8, zaokr. 2,4, obrys 2), lejek `#9b6ddb`
  (`M13.4 15 L22 8.2 Q24.4 6.8 24.4 9.6 V30.4 Q24.4 33.2 22 31.8 L13.4 25 Z`, obrys 2), błysk (18,4;13,6 2,4 × 1,1,
  −40°) i dwie fale `rod`: `M28.6 14.6 Q31.8 20 28.6 25.4` `#bfe9ff` oraz `M32.6 10.2 Q38.4 20 32.6 29.8` `#4d9de0`
  (2,4) — przycisk muzyki dema, muzyka włączona;
- `glosnik-cichy` — ten sam głośnik i różowy krzyżyk `rod("M28.6 15.4 L36.4 24.6 M36.4 15.4 L28.6 24.6", "#ff6f91")` —
  muzyka wyłączona;
- `sowka` (od części I2) — główka Sówki z przodu, ta sama co `owlHead` Sowiego Butiku: rysunek w siatce 44 × 44
  w `<g transform="scale(.909)">`, kolory `OWL_PALETTE` z `shared/world/species.js`. Uszka
  `M9 15 L6 4 Q12 6 16 11 Z M35 15 L38 4 Q32 6 28 11 Z` `#8a5a3b` (obrys 2,4); głowa — koło 22;24 r 17 `#b07a52`
  (obrys 2,8); brzuszek — elipsa 22;35 9 × 5,5 `#f3e3c8`; tarcza twarzy `#e2b98f`
  `M22 17 C17 12 9 13 9 21 C9 28 17 30 22 26 C27 30 35 28 35 21 C35 13 27 12 22 17 Z`; oczy — białe koła 16;21
  i 28;21 r 3,6 (obrys 1,6) i źrenice 16,6;21,4 i 28,6;21,4 r 1,7; dziobek `M20 26 L24 26 L22 30 Z` `#f59e3b`
  (obrys 1,3); policzki 12,5;27 i 31,5;27 r 2,2 `#ff9fb2` (krycie 0,7); poza grupą błysk (14,2;9,6 2,6 × 1,2, −30°) —
  ekran „Hasło sowy”, sówka „Wczytuję postęp…”, okno „Nowszy postęp”;
- `oko` (I2) — oczko otwarte: rzęsy `M12.4 12 L10.6 8.2 M20 10 V5.8 M27.6 12 L29.4 8.2` (kontur, 2,2), białe oko
  `M3.4 21 Q20 6 36.6 21 Q20 34 3.4 21 Z` (obrys 2,2), tęczówka 20;20,6 r 7 `#4d9de0` (obrys 2), źrenica r 3,2
  w kolorze konturu, błysk (17,4;17,8 1,9 × 1,3, −30°) — przycisk „Pokaż hasło”;
- `oko-zamkniete` (I2) — oczko zamknięte: rzęsy w dół `M11.7 24 L9.6 28.2 M20 25 V29.8 M28.3 24 L30.4 28.2` (2,2),
  lawendowa kopułka powieki `M3.4 21 Q20 3.6 36.6 21 Q20 29 3.4 21 Z` `#c9a7f0` (obrys 2,2), błysk (13,6;14,2 3 × 1,3,
  −32°) — przycisk „Ukryj hasło” (hasło widać);
- `lisc` (I3) — zielony liść `M7.6 33.4 Q5 17 19 9 Q29 3.6 34.6 5.4 Q36.4 11 31 21 Q23 35.6 7.6 33.4 Z` `#3fae6a` (obrys
  2,2), żyłki `#8fdcaa` (1,8) `M8.6 32.4 Q18 22 30.6 9.4 M15.4 25.4 Q14.6 20.4 15.8 16.6 M21.4 19.4 Q26 19.4 29.4 17.4`,
  ogonek `M8.6 32.4 L4.4 36.6` (2,4), błysk (22;11,6 3 × 1,2, −32°) — portfel liści i ceny w Łącz i Hoduj;
- `gwiazdka` (I3) — złota gwiazdka `starPath(20, 21.4, 17.4)` (obrys 2,2), jaśniejszy środek `starPath(20, 22.4, 7.6)`
  `#ffe08a`, błysk (15,6;14,6 2,4 × 1,2, −30°) — portfel gwiazdek odnowy, Kram;
- `klodka` (I3) — pałąk `M12.6 19 V13.4 Q12.6 5.4 20 5.4 Q27.4 5.4 27.4 13.4 V19` dwa razy (kontur 6,2, `#d5dde6` 2,6),
  korpus `#f4c542` (7,6;17,6 24,8 × 18,4, zaokr. 4,4, obrys 2,2), dziurka — koło 20;25 r 2,8 i
  `M18.8 26 L18 31 H22 L21.2 26 Z` w kolorze konturu, błysk (12,6;21,4) — zamknięte pomieszczenie;
- `humbak` (I3) — fontanna `M11.6 14.6 Q10 9.8 6.8 8.8 M11.6 14.6 Q13 9.6 16.6 8.4 M11.6 14.6 V7.8` (kontur 4, `#bfe9ff`
  1,8) i humbak z Sowiego Butiku (rysunek 44 × 26 w `translate(1 13) scale(.86)`: ciało `#3e5f8a`, prążki i płetwa
  `#c9d9ea`, oko, błysk) — przycisk Basenu Humbaka;
- `kram` (I3) — słupki (9 i 31; 18–36), lada `#c98a4f` (5,6;27,4 28,8 × 8,6) z deską `#a8743f`, dwie doniczki `#e98a5b`
  z listkami, daszek `awning` — pięć pasków szerokości 6,24 od x = 4,4 (`M x0 6.4 H x1 V12.4 Q xm 16.6 x0 12.4 Z`, na
  zmianę `#ff6f91` i biały, obrys 1,6), błysk (8,6;8,4) — przed zdaniem o liściach na górze okna Kramu ogrodnika (przycisk okna ma sam napis);
- `doniczka` (I3) — Sowia doniczka (`owlPot`): kiełek (listki `#8fdcaa` i `#3fae6a`, łodyżka), doniczka `#e98a5b`
  `M8.4 21.6 H31.6 L28.8 36 Q28.4 37.6 26.6 37.6 H13.4 Q11.6 37.6 11.2 36 Z`, rant `#c96a3f` (6,6;18,4 26,8 × 5,4),
  sowie oczka (białe r 2,8 w 16,2;29 i 23,8;29, źrenice r 1,3) i złoty dziobek `M18.6 32 H21.4 L20 34.4 Z`, błysk —
  przycisk Sowiej doniczki i „Pełna doniczka” w Kramie;
- `kompost` (I3) — dwa listki `#3fae6a`, kopczyk ziemi `#8a5a3b`, drewniana skrzynka `#c98a4f` (6;16 28 × 20,4, zaokr.
  2,4) z dwiema deskami (y 22,8 i 29,6) i słojami `#a8743f`, błysk — przycisk kompostu;
- `telefon-cichy` (I4) — telefon `#c9a7f0` (8,6;3,4 17 × 31,2, zaokr. 4,4) z białym ekranem (11,4;8,4 11,4 × 19,4),
  głośniczkiem `M14.6 5.8 H19.6` i przyciskiem (17,1;31,2 r 1,5), błysk, a w rogu znak zakazu — białe koło
  28,4;27,6 r 9 (obrys 2), ukośna kreska `rod("M22.6 21.8 L34.2 33.4", "#ff6f91", 2.8)` i różowy pierścień r 6,4
  (2,8) — przycisk „Odrzuć” telefon Pracu Pracu w Sowich Ogrodach;
- `ciezarowka` (I4) — cysterna Amic jak `amic/cysterna.svg`: rama `#7d7590` (11,4;24 27 × 3,4), biały zbiornik
  (12,6;11,4 25,8 × 13, zaokr. 6,5) z czerwonymi końcami `#d9303e` i zielonym paskiem `#2fa84f` (y 20,6), przegrody
  (x 17 i 34,8), kabina `#d9303e` `M2.4 28.4 V18.6 Q2.4 13.4 7.4 13 L9.8 12.8 Q12.4 12.8 12.4 15.4 V28.4 Z` z szybą
  `#dff5fb`, zderzak `#c9c3d3`, trzy koła `#7d7590` r 3,7 (x 7,4, 24,4 i 33; y 30,2) z piastami `#c9c3d3`, błysk na
  zbiorniku — przycisk „Przegoń”;
- `kozka-zlota` (I4) — `goatHead` w złocie (sierść `#ffe08a`, rogi i wnętrze uszu `#d99a1e`, uszy `#f4c542`, pyszczek
  `#fff1c2`) z białą iskierką (34,4;5,6 r 3,6) — przycisk „Złap kózkę!”;
- `kozka` (I5) — `goatHead` biały jak Kózka w Sowim Butiku (sierść `#fffaf2`, rogi `#d9c7a0`, uszy `#f3e3c8`, wnętrze
  uszu i pyszczek `#ffc2d1`) — panel admina Sowiego Banku: obrazek nad hasłem i komunikat „To nie to hasło”;
- `nasionko` (I4) — dwa listki kiełka (`#8fdcaa` i `#3fae6a`), nasionko `#b07a4a`
  `M20 38 Q11.4 31.4 12 22.6 Q12.6 14.4 20 12.4 Q27.4 14.4 28 22.6 Q28.6 31.4 20 38 Z` (obrys 2,2) z jasnym paskiem
  `#e0b07a` (x 20) i dwoma rowkami `#8a5a3b`, błysk — nasiona Wielkiego Przesadzania w Sowich Ogrodach;
- `sen` (I4) — trzy literki „z” `rod`: `M5.4 22.4 H17.4 L5.4 34.4 H17.4` `#9b6ddb` (3),
  `M20.6 12.4 H28.6 L20.6 20.8 H28.6` `#c9a7f0` (2,6) i `M30.8 4.4 H35.8 L30.8 9.8 H35.8` `#bfe9ff` (2,2), błysk —
  humbak odpoczywa po rejsie w Sowiej Ucieczce.

W części I4 gry używają też ikonek z wcześniejszych części: Sowie Ogrody — `humbak` (przycisk Zatoki Humbaka)
i `klodka` (zamknięty węzeł drzewka Prestiżu). Sowie Trójki rysują serduszka na płótnie własnym `drawHeart`
(`SowieTrojki/tiles.js`), a w Sowie w Chmurach i w przewodniku Sowiej Ucieczki (`guides-data.js`, karta „Kózki
i humbak”: „… a potem humbak chwilę odpoczywa (Plusk-o-metr jest wtedy przygaszony, z literkami „z”).”) emoji
zastąpiły słowa.

W części I5 panel admina Sowiego Banku (`Admin/`) nad tytułem ma `sowka`, puchatą Wypluffkę (`WYPLUFFKA_SVG`
z `shared/dziupla/art.js`) i `kozka`, w przycisku pokazania hasła `oko` / `oko-zamkniete`, a przy złym haśle małą
`kozka`; stan prośby w „Załatwione” to plakietka ze słowem (`Admin/docs/Documentation.md`). Panel nie wczytuje
`ui.css`, więc reguły `.sowie-world-icon` ma kopią w `Admin/admin.css`. Z `GAME_REGISTRY` i `COSMETICS`
(`shared/sowie-platform.js`) zniknęły nieużywane pola `icon` z emoji. Od I5 w kodzie gier (poza komentarzami
i dokumentacją) nie ma już żadnego emoji.

Sówka i oczka mają **kopie** w `shared/password-gate.js` (`GATE_ICONS` — klasyczny skrypt ekranu hasła nie importuje
modułów); test `ikonki-swiata.test.mjs` porównuje je z rysunkami tego modułu.

W `ui.css`: `.sowie-world-icon` — `display: inline-block`, 1,25 em × 1,25 em, `flex: none`, `vertical-align: -0.28em`;
`.sowie-world-icon.is-inline` (w wierszu tekstu) — 1,1 em × 1,1 em, `vertical-align: -0.2em`. Moduł jest w `SHELL`
service workera (od `sowiegry-v25`), bo importuje go `shared/menu/demo.js`.

### `hud.js` — HUD

`createHud({ root, onPause, maxLives = 3 })` → `.sowie-hud` (absolutnie u góry planszy, siatka 3 kolumn, margines = bezpieczne obszary, `pointer-events: none` poza przyciskiem):

- lewy róg: przycisk pauzy 48 × 48 (`aria-label="Pauza"`, białe koło 85%, cień);
- środek: wynik `[data-hud-score]` (30 px, biały z konturem 5 px `--kontur` — `-webkit-text-stroke` + `paint-order`, cyfry o stałej szerokości, format `pl-PL`) i liście `[data-hud-leaves]` (ikona zielonego liścia 22 px + liczba w białej „pigułce”);
- prawy róg: życia `[data-hud-lives]` (serduszka-doniczki 28 px: pełne / puste, `aria-label="Życia: X z Y"`, utracone życie drga) i liczniki power-upów `.sowie-hud-powerup` (ramka w kolorze kózki `POWERUP_STYLE`: Sprężynka — złoty, Tarcza — niebieski, Magnes — fiolet, Turbo — pomarańcz, „×2” — monstera, od E4c także `goraczka` — „Gorączka”, `--policzki` (licznik Gorączki Monster w Sowiej Ucieczce); pasek pozostałego czasu `scaleX`, miganie w ostatnich 2 s, `aria-label="Tarcza: 5 s"`);
- API: `setScore(n, { animate })` — od Analizy 6 (W5) tekst wyniku zmieniany **najwyżej 10 razy na sekundę** (`SCORE_TEXT_MS = 100`; wynik biegu rośnie prawie co klatkę): zmiana szybciej niż 100 ms po poprzednim zapisie czeka w zaległym zapisie (`setTimeout` na resztę ze 100 ms — ostatnia wartość zawsze trafia na ekran), `animate: false` (np. zerowanie przy nowym biegu) zapisuje od razu; `state().score` zawsze ma bieżącą wartość; podskok przy wzroście — najwyżej raz na 250 ms na element (`WeakMap` czasu ostatniego podskoku), od Analizy 6 przez Web Animations: `node.animate(BUMP_FRAMES, { duration: 220 })` z klatkami `scale(1)` → `scale(1.18)` (przy 40%) → `scale(1)`, łagodzenie `ease-out` na odcinkach — jak `@keyframes sowieBump`, ale bez wymuszania przeliczenia układu strony (dawniej `offsetWidth` przy restarcie klasy); bez animacji przy `prefers-reduced-motion` i klasie `sowie-reduced-effects` na `<html>`; przeglądarka bez `animate()` — dawny restart klasy `.is-bump`), `setLeaves(n)`, `setLives(obecne, max)`, `setPowerups([{ kind, remaining, total, label? }])` (węzły używane ponownie, np. 10 razy na sekundę; opcjonalne `label` zastępuje nazwę z `POWERUP_STYLE` na chipie i w `aria-label` — Sowie Tory: Turbo jako „Kózia jazda”), `show()`, `hide()`, `state()`, `destroy()` (także anuluje zaległy zapis wyniku); `formatNumber(n)` — `Math.floor`, potem jeden wspólny `Intl.NumberFormat("pl-PL")` tworzony raz (dawniej `toLocaleString` przy każdej liczbie; wynik ten sam: „12 345” z twardą spacją, „1234” bez spacji), bez `Intl` — `toLocaleString("pl-PL")`.

### `toasts.js` — komunikaty

`createToasts({ root, isInGame, now, maxInGame = 1, maxOutside = 3, maxQueue = 3, duration = 2200, mergeMs = 1800, overflow = "newest" })` (wartości domyślne w eksportowanym `TOAST_DEFAULTS`; `now` — zegar do scalania powtórzeń, domyślnie `performance.now()`) → kontener `.sowie-toasts` (`role="status"`, `aria-live="polite"`):

- **w trakcie gry (`isInGame()`) najwyżej 1 komunikat**, u góry planszy pod HUD (`top: safe-area + 84px`, szerokość `min(72vw, 300px)`); poza grą do 3 przy dolnej krawędzi;
- `show(tekst, { kind: "info" | "success" | "warn" | "reward", duration, key, priority })` — ten sam `key` w ciągu 1,8 s zwiększa licznik („×2”) i przedłuża czas; nadmiar trafia do kolejki (max 3, sortowanie po priorytecie malejąco, przy równym — najstarsze pierwsze); przy pełnej kolejce odpada komunikat o najniższym priorytecie — domyślnie (`overflow: "newest"`) najnowszy z nich, a od 2026-12-06 z `overflow: "oldest"` najstarszy z nich (używa tego Sowia Farma: najnowszy komunikat to odpowiedź na ruch gracza; `SowiaFarma/docs/Documentation.md`, rozdz. 9r.10a);
- `defer(tekst)` / `takeDeferred()` — komunikaty odłożone do ekranu wyników (np. postęp zadań w trakcie biegu); `refresh()` (po zmianie stanu gry — przy wejściu do gry nadmiar znika), `clear()`, `state()` → `{ visible, queued, inGame }`, `destroy()`;
- w menu głównym kontener jest `fixed` nad dolnym paskiem zakładek (`shared/menu/menu.css`);
- wygląd: biała „pigułka” 16 px Fredoka 700, zaokrąglenie 16 px, ramka wewnętrzna 2 px: sukces — monstera, ostrzeżenie — `--pracu`, nagroda — złota na tle `--niebo-dol`; wejście 180 ms, wyjście 200 ms.

### `modal.js` — okna

`openModal({ title, content (Node albo tekst), actions: [{ label, primary, disabled, data, onClick(close) }], onClose, root = document.body, className })` (od 2026-12-03: `disabled` — przycisk nieaktywny, `data` — atrybuty `data-*` przycisku; pierwsze użycie — Przedsionek kopalni w Sowiej Farmie) → `{ element, body, close }`: tło `.sowie-ui-backdrop` (fixed, `rgba(59,47,74,.45)`, z-index 9000), arkusz `.sowie-ui-sheet` wysuwany od dołu (zaokrąglenie 24 px u góry, max. 88 dvh, przewijana treść, przyciski akcji na dole obok siebie — kolumny równej szerokości, od E3 — z marginesem na pasek domowy; na ekranach ≥ 700 px — okno na środku), `role="dialog"`, `aria-modal`, tytuł w `aria-labelledby`, przycisk zamknięcia 48 px; fokus na przycisku głównym (albo „Zamknij”), pułapka Tab, Escape i dotknięcie tła zamykają, po zamknięciu fokus wraca; dotknięcia nie trafiają do planszy (`pointerdown` → `stopPropagation`). `focusableIn(element)`.

### `guide-view.js` — karty instrukcji

`renderGuide(przewodnik, { atlas, sprites, headingLevel = 3 })` → opis + karty przewijane w bok (`scroll-snap`, szerokość `min(78%, 300px)`): obrazek postaci (z atlasu, gdy gra go ma — płótno 96 px w DPR; bez atlasu tylko grafiki z jednego pliku SVG jako `<img>`), tytuł (`h3`, a w zakładce „Jak grać” menu `h4`), tekst, przy karcie z gestem **animowana demonstracja** i nazwa gestu (np. „Stuknij”), wskazówka i numer „1 / 7”.

Demonstracja gestu (od E3): `span.sowie-gesture-demo[data-gesture]` (`aria-hidden`) — „ekran” 96 × 56 px (tło `--niebo-gora`, zaokrąglenie 14 px) z kropką palca `.sowie-gesture-finger` (22 px, `rgba(59,47,74,.55)`, biała obwódka 4 px): `tap` — wciśnięcie `scale(.7)` z falą (1,2 s), `hold` — powolne wciśnięcie z rosnącą falą (1,8 s), `swipe-left/right` — przesunięcie ±30 px z pojawianiem się i znikaniem (1,4 s; w lewo — animacja odwrócona), `swipe-up/down` — ±16 px w pionie, `drag` — ukośnie tam i z powrotem (2 s); przy `prefers-reduced-motion` i `sowie-reduced-effects` kropka stoi.

### `pause-menu.js` — menu pauzy

`createPauseMenu({ root, shell, gameId, audio (obiekt albo funkcja), atlas, sprites, cloud = SowieCloud, platform = SowiePlatform, onResume, onRestart, onExit = → "../", endAction = null, guide = null })`:

- nakładka `.sowie-pause-overlay.sowie-ui-pause` (`role="dialog"`, `aria-label="Pauza"`, karta przy dolnej krawędzi — zasięg kciuka) z tytułem „Pauza”, powodem (tło: „Witaj z powrotem!” (do zadania 6.12 — „Witaj z powrotem 🦉”), fokus: „Gra czeka na Ciebie”, obrót: „Ekran się obrócił”, gracz: „Odpocznij chwilę”) i przyciskami: **Wznów** (główny, 60 px, ikona ▶), siatka 2 × 2: **Zacznij od nowa**, **Jak grać**, **Ustawienia**, **Garderoba**, oraz **Wyjdź do menu**;
- **Ustawienia**: suwaki Głośność ogólna / Muzyka / Efekty dźwiękowe (silnik audio + `settings.volumeMaster/Music/Sfx`; od E3 suwak muzyki / efektów ustawia też `settings.music` / `settings.sfx` = wartość > 0 — przełączniki obecnych gier; suwak min. 48 px wysokości), przełączniki (przyciski `aria-pressed` z „suwakiem” 48 × 28 px): „Efekty (wstrząsy, cząsteczki)” (`settings.reducedEffects` odwrotnie + klasa `sowie-reduced-effects`), „Wibracje” (`settings.vibration`), „Tryb Przytulny (wolniej, bez końca gry)” (`settings.cozy` — gry E4+ czytają to ustawienie); od Analizy 6 (W6) pod przełącznikiem „Efekty” wybór **„Płynność”** (`qualityChoiceHtml(tryb, "sowie-ui-chip")` z `quality.js`): kliknięcie `[data-quality]` → `quality().setMode(tryb)` i `markQualityChoice` — `quality()` to automat gry z powłoki (`shell.quality()`; zmiana działa od razu: ostrość, cząsteczki, 30/60 kl./s) albo, bez powłoki, własny automat z pamięcią urządzenia; wybór zostaje **na tym urządzeniu** (nie w profilu); „Gotowe” / strzałka wraca do menu; zapis ustawień profilu po 1 s;
- **Garderoba**: przyciski dodatków z `SowiePlatform.COSMETICS` (zablokowane wyszarzone z dopiskiem „· zablokowane”), wybór zapisuje `profil.cosmetics.selected`;
- **Jak grać**: okno z kartami instrukcji — własnej z opcji `guide` (gra spoza `guides-data.js` — do M5 podgląd Sowich Trójek z plikiem `SowieTrojki/guide.js`; dziś każda gra bierze instrukcję z katalogu), inaczej `guideFor(gameId)` (albo „Poznaj Sowi Świat”);
- z powłoką (`createShell({ overlay: false })`): auto-pauza (`paused`) otwiera menu z powodem, „Wznów” uruchamia `shell.resume()`, a w stanie `countdown` menu pokazuje cyfry `.sowie-countdown` na środku; `running` zamyka i woła `onResume`; bez powłoki „Wznów” zamyka menu i woła `onResume`;
- opcjonalnie `endAction: { label = "Zakończ bieg", visible(), onClick }` — dodatkowy przycisk (np. Tryb Przytulny bez końca gry w Sowiej Ucieczce), widoczny, gdy `visible()` nie zwraca `false`; kliknięcie zamyka menu i woła `onClick`;
- opcjonalnie `extraToggles: [{ key, label, get(), set(włączone) }]` — dodatkowe przełączniki jednej gry na końcu Ustawień (Sowie Fiolki: „Wzorki na kolorach”); wygląd i `aria-pressed` jak pozostałe, a wartość trzyma gra, nie profil;
- Escape: z podwidoku wraca do menu, w menu wznawia; API: `open(powód)`, `countdown(n)`, `close()`, `resume()`, `isOpen()`, `view()` (`menu` / `settings` / `wardrobe` / `countdown` / `null`), `destroy()`.

### `results.js` — ekran wyników

`createResults({ root, onAgain, onMenu = → "../" })` → `show({ title = "Koniec gry!", score, best, isRecord, leaves, rank, tasks: [{ label, progress, target, done, newlyDone }], photo: { title, src }, extra: [{ label, value }], messages: [{ text }], note })`: karta przy dolnej krawędzi (`role="dialog"`, tytuł w `aria-labelledby`): odznaka „Nowy rekord!” (złota, animacja 0,9 s: obrót i powiększenie) albo „Rekord: N”, wynik 54 px (liczenie w górę 0,8 s, `ease-out`; bez animacji przy ograniczeniu ruchu), `note` — tekst w złotej ramce `.sowie-ui-note` (3 px `--zloto`, promień 14 px, białe tło; treść wskazówki Sowiego Eventu), kafelki: liście (ikona), „Twoje top 10 — N. miejsce”, dodatkowe; lista „Zadania” z paskami postępu (ukończone — „Gotowe!”, nowo ukończone — złota ramka), odłożone komunikaty, nowe zdjęcie Galerii; przyciski **„Jeszcze raz”** (główny, 60 px) i „Menu” — od E4 przyklejone do dołu karty (`position: sticky`, tło z gradientem), więc są w zasięgu kciuka także przy długiej liście zadań; `hide()`, `isOpen()`, `destroy()`.

## SowieProgress i instrukcje (`shared/meta/`) — etap E2d

### `progress.js` — `window.SowieProgress`

- `EVENTS` (od E4f w osobnym module `progress-events.js`, eksportowane dalej z `progress.js`): `run:started`, `run:ended`, `leaf:collected` (`kind`: zielony / zloty / teczowy, `count`, `points`), `goat:caught` (`kind`), `hit` (`by`: pracu / amic), `near-miss`, `combo` (`value`), `fever:start`, `whale:bonus`, `life:gained` (od E4f: odzyskane życie — w Sowiej Ucieczce Chmura Pracu się oddala), `idle:progress`, `game:visit`, `award` (`id`, `xp`, `feathers`, `label`);
- `academyCalls(typ, szczegóły)` (z `academy.js`, eksportowane dalej; do E9b jako `bridgeCalls` — „most” okresu przejściowego E4–E8) — zdarzenie → wywołania `SowieAcademy.record(gra, metryka, wartość, tryb)`: koniec biegu → `runnerScore`/`runnerDistance`/`runnerLeafChain`, `jumperScore`/`jumperHeight`/`jumperStreak`, `sowa3Score`/`sowa3Combo`/`sowa3Finishes` (+1 przy `finished`); postęp idle → `ogrodyLeaves`/`Clicks`/`Buys`/`Watering`/`Prestiges`/`Plants`/`Chapters` (od P7 `chapters` — ukończone rozdziały), `szklarniaRooms`/`Plants`/`Goats`/`Hybrids`/`Best` (od P7 `best` — najwyższy wyhodowany poziom), od M5 Sowie Trójki → `trojkiLevels` (najwyższy wygrany poziom), `trojkiStars` (suma gwiazdek), `trojkiThree` (poziomy na 3 gwiazdki), `trojkiWins` (wygrane), `trojkiOwlets` (wyklute pisklęta) — tryb `max` — i `trojkiCombo` (najlepsze combo ostatniego poziomu, tylko gdy > 0), Sowie Fiolki → `fiolkiSolved`, `fiolkiLevel`, `fiolkiMixes` i — tylko po ułożeniu planszy — `fiolkiColors` (tryby `max` / `set` / `add` jak dawniej w `gameplay-expansion.js`, usuniętym w E9a; od E8d3 raportuje je też Łącz i Hoduj — odnowione pomieszczenia, rośliny na półkach, użyte kózki, hybrydy); wizyta → `<gra>Visits` +1; od E9b koniec biegu gry zręcznościowej (`runner`, `jumper`, `sowa3` — `ARCADE_GAMES`) ze szczegółem `run` dodaje też `runs` +1 oraz (gdy > 0) `leaves`, `goatsCaught`, `nearMisses`, `whaleRides`, `fevers` (tryb `add`); brak wartości albo nieznana gra (np. `laboratorium`) → brak wywołań. Zadania dnia i tygodnia, osiągnięcia oraz odblokowywanie zdjęć Galerii (wymagania oparte na metrykach Akademii) działają więc na metrykach zebranych także przez dawne gry;
- `taskProgress(migawka Akademii)` (z `academy.js`, eksportowane dalej) → `[{ id, label, progress, target, done }]` — misje dnia (`max`: metryka dnia, `delta`: metryka − `baseline`, obcięte do celu) i misja tygodnia („Zagraj w 3 różne gry w tym tygodniu”);
- `createProgress({ getAcademy = () => window.SowieAcademy, now })` → `emit(typ, szczegóły)` (nieznany typ → błąd; bez `gameId` bierze grę bieżącego biegu; liczniki biegu; most; `award` → `SowieAcademy.award`), `on(typ | "*", słuchacz)` → odłączenie, `beginRun(gra, { difficulty, daily })` (liczniki od zera, migawka zadań „przed”), `endRun(wynik)` (zdarzenie `run:ended` ze szczegółami `{ bestCombo, difficulty, …wynik, gameId, run: { leaves: liście razem, goats: suma złapanych kózek, nearMisses, whales, fevers } }` — od E5f także poziom z `beginRun`, potrzebny misji `chaosFinish`; od E9b liczniki `run` dla Akademii) → podsumowanie `{ gameId, difficulty, daily, startedAt, leaves: { zielony, zloty, teczowy, total }, leafPoints, goats, hits, nearMisses, fevers, whales, bestCombo, …wynik, durationMs, tasks: [{ …, advanced, newlyDone }] }` (bez `beginRun` → błąd), `current()`, `tasks()`;
- `linkProfile({ getCloud = () => window.SowieCloud, getPlatform = () => window.SowiePlatform, onMission })` (od E4f) — gra (nie Laboratorium) włącza zapis **misji garderoby i statystyk profilu**: każde zdarzenie przechodzi przez `profileUpdates` i `applyProfileUpdates` (`missions.js`, niżej) z `COSMETICS` platformy; ukończona misja → `onMission({ key, label, reward, rewardLabel })`;
- `progress` — wspólna instancja strony, także `window.SowieProgress`.

### `academy.js` — Sowia Akademia (E9b, Analiza 3 zadanie 9.1)

Jeden system postępu wszystkich gier: 3 zadania dnia i zadanie tygodnia → XP i piórka, trwałe osiągnięcia, poziom gracza. Stan w `profil.academy` (wersja 3): `{ version: 3, xp, feathers, metrics: { metryka: wartość }, daily: { day, metrics, missions: [...] }, weekly: { week, games, target, complete, rewarded }, awards: { identyfikator: czas }, achievements: { id: czas }, updatedAt }`.

- `VERSION = 3`; `TASK_POOL` (33 zadania; od 2026-12-29 2 do Sowiego Pupila — `pupil-care`, `pupil-play`, z polem `po`, opis w rozdziale „Sowi Pupil w menu, Dziupli i Akademii”; 2 do Sowich Fiolek z polem `nagroda`: `fiolki-boards` „Ułóż 2 plansze w Sowich Fiolkach” (`fiolkiSolved`, `delta` 2) i `fiolki-colors` „Ułóż w Sowich Fiolkach planszę z co najmniej 6 kolorami” (`fiolkiColors`, `max` 6), po `farma-forage`; pozostałe 29 — od L6 `farma-forage` „Zbierz 8 rzeczy w Lesie za farmą” (`farmaForaged` — rzeczy z runa zebrane w Lesie za farmą, stan farmy `detail.foraged` z trybem `max`, `delta` 8; po `farma-pet`); od PR7 `farma-wash` „Wypierz 2 kosze w Sowiej Farmie” (`farmaWashed` — kosze z praniem wydane w Pralni pod Bąbelkiem, przyrost `gains.washed` z trybem `add`, `delta` 2); od Z4 `farma-pet` „Pogłaszcz 3 roślinki w Zagrodzie Sowiej Farmy” (`farmaPetted` — pogłaskane roślinki-zwierzątka, przyrost `gains.petted` z trybem `add`, `delta` 3); od KU5 `farma-cook` „Ugotuj 3 dania w Sowiej Farmie” (`farmaCooked` — ugotowane dania, przyrost `gains.cooked` z trybem `add`, `delta` 3); od P6 `farma-gifts` „Daj prezent dwóm przyjaciołom w Sowiej Farmie” (`farmaGifts` — prezenty podarowane na farmie, `delta` 2; każdej osobie raz dziennie, więc dwie osoby); od K9 2 z kopalni Sowiej Farmy: `farma-depth` „Zejdź na 10. poziom wyprawy w Sowiej Farmie” (`farmaRunDepth` — najgłębszy poziom bieżącej wyprawy, `max` 10), `farma-moths` „Przepędź 15 ciem albo szkodników na wyprawach w Sowiej Farmie” (`farmaMoths`, `delta` 15); od F9a 3 z Sowiej Farmy: `farma-harvest` „Zbierz 15 plonów w Sowiej Farmie” (`farmaHarvest`, `delta` 15), `farma-shoo` „Przepędź 3 gołębie albo dziki w Sowiej Farmie” (`farmaShooed`, `delta` 3), `farma-order` „Zrealizuj zamówienie z tablicy w Sowiej Farmie” (`farmaOrders`, `delta` 1); wcześniej 19 zadań: 12 dawnych — `runner-distance` 500 m, `runner-score` 1200 pkt, `jumper-height` 120 m, `jumper-streak` 5 idealnych lądowań, `sowa3-score` 900 pkt, `sowa3-combo` 6, `ogrody-clicks` 30, `ogrody-buys` 8, `ogrody-watering` 3, `szklarnia-rooms` 4, `szklarnia-goats` 2, `szklarnia-hybrid` 1 —, od M5 3 z Sowich Trójek — `trojki-wins` „Wygraj 2 poziomy w Sowich Trójkach” (`trojkiWins`, `delta` 2), `trojki-combo` „Zrób combo ×4 w Sowich Trójkach” (`trojkiCombo`, `max` 4), `trojki-owlet` „Sprowadź jajko do gniazda w Sowich Trójkach” (`trojkiOwlets`, `delta` 1) — i 4 „z dowolnej gry” (`game: "any"`, typ `delta`): `any-leaves` 150 liści, `any-goats` 3 kózki, `any-near` 5 uników „O włos!”, `any-whale` 1 przygoda z humbakiem); `type: "max"` — najlepszy wynik dnia (`daily.metrics`), `"delta"` — przyrost metryki od początku dnia (`baseline`);
- `DAILY_REWARD` 50 XP + 5 piórek; `WEEKLY` — cel 3 różne gry, 140 XP + 15 piórek, opis „Zagraj w 3 różne gry w tym tygodniu”;
- `ACHIEVEMENTS` (47 — 6 do Sowiego Pupila i 4 do Sowich Fiolek z polem `nagroda`, przed `prymuska`, opis w rozdziałach „Sowi Pupil…” i „Sowie Fiolki w menu, Dziupli i Akademii”; 37 pozostałych — od L6 `lesna-zbieraczka` „Leśna zbieraczka” („Zbierz 300 rzeczy z runa w Lesie za farmą Sowiej Farmy.” — `farmaForaged` 300; 120 / 12), `cisza-w-lesie` „Cisza w Lesie” („Przegoń 100 chochlików Pracu Pracu z Lasu za farmą Sowiej Farmy.” — `farmaImps` 100; 120 / 12) i `album-ciem` „Album ciem” („Zbierz w Albumie ciem wszystkie 12 ciem z Lasu za farmą Sowiej Farmy.” — `farmaAlbum` 12; 150 / 15), wszystkie z rysowaną ikonką, po `babelkowa-mistrzyni`, przed `prymuska`; 34 od PR7 — `pralnia-pod-babelkiem` „Pralnia pod Bąbelkiem” („Wydaj 50 koszy z praniem w Pralni pod Bąbelkiem Sowiej Farmy.” — `farmaBaskets` 50; 120 XP / 12 piórek) i `babelkowa-mistrzyni` „Bąbelkowa mistrzyni” („Wydaj 25 koszy na trzy gwiazdki w Pralni pod Bąbelkiem Sowiej Farmy.” — `farmaGoldBaskets` 25; 150 / 15), obie z rysowaną ikonką, przed `prymuska`; 32 od Z4, 30 od KU5, 28 od R7, 25 od P8, 24 od P6, 22 od K9, 18 od F9a, 15 od M5; `{ id, icon, label, text, goals: [[źródło, próg]], xp, feathers }`, źródło jak w Galerii: metryka albo `level`): `pierwsze-kroki` 🗺️ („Zagraj w każdą z ośmiu gier.” — wizyty we wszystkich 8 grach, od M5 także `trojkiVisits`, od F9 `farmaVisits`, od 2026-12-29 `pupilVisits`; zdobyte wcześniej zostaje; 100 XP / 10 piórek), `zbieraczka` 🍃 (1000 liści), `kozia-przyjaciolka` 🐐 (25 kózek), `mistrzyni-unikow` 💨 (50 uników), `przyjaciolka-humbaka` 🐋 (10 przygód z humbakiem) — te cztery po 80 / 8; `maratonka` 🏃 (`runnerDistance` 3000), `mistrzyni-torow` 🛣️ (`sowa3Finishes` 1), `podniebna` 🪶 (`jumperHeight` 1000), `ogrodniczka` 🌿 (`ogrodyPrestiges` 1) — po 100 / 10; `architektka` 🏡 (`szklarniaRooms` 10; 120 / 12), `hodowczyni` 🧬 (`szklarniaHybrids` 5; 80 / 8), `wytrwala` 🎮 (`runs` 50; 80 / 8), od M5 `trojkowa-sowka` ⭐ „Trójkowa sówka” (`trojkiThree` 15 — 3 gwiazdki na 15 poziomach; 100 / 10) i `sowie-gniazdo` 🥚 „Sowie gniazdo” (`trojkiOwlets` 10; 80 / 8), od F9a `zielona-lapka` 🌱 „Zielona łapka” (`farmaSpecies` 25; 100 / 10), `sowi-straznik` 🐦 „Sowi strażnik” (`farmaShooed` 50; 80 / 8), `przyjaciolka-sowiogrodu` 🏘️ „Przyjaciółka Sowiogrodu” (`farmaRank` 5; 120 / 12), od K9 `gorniczka` ⛏️ „Górniczka” („Zejdź na 25. poziom kopalni w Sowiej Farmie.” — `farmaMineDepth` 25; 120 / 12), `pogromczyni-ciem` 🌙 „Pogromczyni Ciem” („Pokonaj 5 bossów na wyprawach w Sowiej Farmie (Ćma Księżycowa, królowe i olbrzymy).” — `farmaBosses` 5; 120 / 12), `pasterka-kozek` 🐐 „Pasterka kózek” („Obroń 5 kózek przed pająkami w kopalni Sowiej Farmy.” — `farmaGoatsSaved` 5; 100 / 10), `kolekcjonerka` 🐚 „Kolekcjonerka” („Znajdź wszystkie 8 skamieniałości do gabloty w Sowiej Farmie.” — `farmaFossils` 8; 120 / 12), od P6 (ikonki rysowane, bez emoji) `dusza-towarzystwa` „Dusza towarzystwa” („Zaprzyjaźnij się na 10 kwiatków z 3 osobami w Sowiej Farmie.” — `farmaFriends` 3; 120 / 12) i `przyjaciolka-miasteczka` „Przyjaciółka całego miasteczka” („Zbierz co najmniej 6 kwiatków przyjaźni u każdego z 12 mieszkańców Sowiogrodu (Sowia Farma).” — `farmaTown` 12 = `FRIEND_IDS.length` Farmy; 150 / 15), od P8 `rozlozyste-drzewko` „Rozłożyste drzewko” („Rozwiń pąki za 20 listków w Sowim Drzewku (Sowia Farma).” — `farmaTree` 20; 120 / 12), od R7 `zielnik-30` „Zielnik” („Wyhoduj 30 różnych gatunków roślin w Sowiej Farmie.” — `farmaSpecies` 30; 100 / 10), `zielnik-60` „Pełny zielnik” (`farmaSpecies` 60; 150 / 15) i `zielnik-90` „Wielki zielnik” („Wyhoduj 90 różnych gatunków roślin w Sowiej Farmie — także tych niezwykłych.” — `farmaSpecies` 90; 200 / 20), od KU5 `kucharka` „Kucharka” („Ugotuj 10 różnych dań w Kuchni Sowiej Farmy.” — `farmaDishes` 10; 100 / 10) i `szefowa-kuchni` „Szefowa kuchni” („Ugotuj 25 różnych dań w Kuchni Sowiej Farmy.” — `farmaDishes` 25; 150 / 15), od Z4 `zagroda-w-komplecie` „Zagroda w komplecie” („Zbierz składnik od każdej z 5 roślinek-zwierzątek w Zagrodzie Sowiej Farmy.” — `farmaPenSpecies` 5; 120 / 12) i `sto-jajek` „Sto jajek” („Zbierz 100 jajek w Zagrodzie Sowiej Farmy (kurze i kacze).” — `farmaEggs` 100; 120 / 12), `prymuska` 🎓 (poziom 10; 150 / 15);
- **Ikonki osiągnięć rysowane** (od P6, 2026-12-08; `shared/meta/achievement-icons.js`): `ACHIEVEMENT_ICONS` — tekst SVG `<svg class="menu-achievement-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">`, w stylu Sowiego Świata (kontur `#3b2f4a`, pastelowe kolory, biały błysk); `ACHIEVEMENT_ICON_IDS` — ich identyfikatory (Atlas grafik; od P8 grupa „Osiągnięcia Sowiej Akademii — ikonki” w `Uzyte_Grafiki/sekcje/dziupla.js` pokazuje tylko ikonki z opisem w `ACHIEVEMENT_WHAT` — nowa ikonka trafia do atlasu z opisem i numerem ID w osobnym, ostatnim commicie, zasada 13). Pomocnik `flower(x, y, r, kolor)` — kwiatek przyjaźni: 5 płatków (koła promienia `r` w odległości `1,15·r` od środka, od góry co 72°, obrys 1,2), środek `#ffe27a` (promień `0,85·r`, obrys 1,1) i biały owalny błysk (`0,32·r × 0,22·r`, krycie 0,9) przesunięty o `0,3·r` w lewo i w górę. **Dusza towarzystwa** — trzy zielone łodyżki `#3fae6a` (grubość 2, zaokrąglone końce: `M8.5 14 Q9.5 23 15 29.5`, `M23.5 14 Q22.5 23 17 29.5`, `M16 21 V30`), listek `#8fdcaa` z obrysem 1 (`M16 26.5 q4 -3.6 6.6 -1.4 q-3 3.4 -6.6 1.4 Z`), kwiatki: lawendowy `#c9a7f0` (8,5; 9,5; r 2,9), błękitny `#8fd3ff` (23,5; 9,5; r 2,9) i z przodu różowy `#ff9fb2` (16; 16,5; r 3,3). **Przyjaciółka całego miasteczka** — dach (łamana 4,15 → 14,6 → 24,15) `#ff8f8f` z obrysem 1,6, ściana `rect` 6,5;14 15 × 13,5 (zaokr. 1,5) `#fff3d6`, ponownie obrys dachu (1,8, zaokrąglony), drzwi `rect` 11;19 6 × 8,5 (zaokr. 3) `#c98a4f`, na drzwiach różowe serduszko `#ff9fb2` (obrys 0,8), okienko 8,2;16 2,6 × 2,6 `#8fd3ff`, biały błysk na dachu (linia 9,9,5 → 12,7), obok łodyżka `#3fae6a` (26, 29 → 22) i różowy kwiatek (26, 20, r 2,3). **Rozłożyste drzewko** (od P8) — pień `#a8724a` (trapez 14,4–17,6 na y 26 do 15–17 na y 17, obrys 1,4), dwie boczne kule korony `#5cb85f` (7,6 i 24,4; 13,4; r 5; obrys 1,4), środek korony `#7cc96a` (elipsa 16; 11; 9,2 × 7,4; obrys 1,6), biały błysk (11,6; 6,8; 2,4 × 1,2, obrót −25°), trzy kwiatki `flower` r 1,25: różowy `#ff9fb2` (12,4; 11,6), złoty `#f4c542` (19,6; 8,6), błękitny `#8fd3ff` (19,2; 14,6), doniczka `#e08a5a` (trapez 9–23 na y 23,6 do 10,6–21,4 na y 30,4, obrys 1,6) z rantem `#f0a77c` (`rect` 7,8;22 16,4 × 3,4, zaokr. 1,2). W wierszu osiągnięcia (`owl-tab.js` wstawia `icon` w `<span aria-hidden="true">`) klasa `.menu-achievement-icon`: `display: inline-block`, `width`/`height` 1.35em, `vertical-align: -0.3em`. **Zielnik** (od R7, `zielnik-30` / `-60` / `-90`) — pomocnik `star(x, y, r)`: złota gwiazdka `#ffd54a` (`polygon` z 10 punktów — ramiona `r`, wcięcia `0,45·r`, od góry co 36°, obrys 0,9, łączenia zaokrąglone) i `herbarium(okładka, kwiatek, gwiazdki)`: okładka (`M1 11.5 V29 Q9 26.8 16 30.8 Q23 26.8 31 29 V11.5 Z`, obrys 1,5), dwie strony `#fff8e6` (lewa `M16 10.5 Q10 7.6 4.4 9.2 V25 Q10 23.4 16 26.2 Z`, prawa lustrzana do x 27,6; obrys 1,3), zasuszony listek `#7cc96a` (`M6.4 22.6 Q5.6 14.6 12.6 12.4 Q13.8 19.8 6.4 22.6 Z`, obrys 1) z żyłkami 0,7 (`M6.8 22 L12.2 13.2 M8.4 19.4 L10.6 19.6 M9.6 17.2 L8.6 15.8`) i białym błyskiem (`M7.6 14.6 Q8.6 13.4 10 13`, 0,9, krycie 0,9), łodyżka `#3fae6a` (1,4: `M22.4 18 V24 M22.4 21.6 q2.2 -1.6 3.4 -.4`), kwiatek `flower(22.4, 15.6, 1.9, kolor)`, zakładka `#ff8f8f` (`M14.2 25.2 h3.6 v3.6 l-1.8 -1.2 -1.8 1.2 Z`, obrys 0,8), gwiazdki r 3 na y 4,4 w odstępach 7,4 (środkowane na x 16); przy 3 gwiazdkach pod kwiatkiem poświata (koło 22,4; 15,6 r 5,4 `#fff3a8`) i dwie kropki-świetliki `#ffe58a` (26; 11,2 r 1 oraz 18,6; 11,6 r 0,8; obrys 0,5). Kolory: `zielnik-30` — okładka `#5cb85f`, kwiatek `#ff9fb2`, 1 gwiazdka; `zielnik-60` — `#b394e6`, `#8fd3ff`, 2; `zielnik-90` — `#f4c542`, `#ffe066`, 3. **Kucharka** (od KU5) — trzy smużki pary `#c9c3d3` (1,5, zaokrąglone: `M10.4 9.4 q-1.6 -2 0 -4 q1.6 -2 0 -4`, to samo od x 16 i 21,6), trzonek chochli `#a0683f` (2: 24,2;4,8 → 19,6;15,4) z cienką kreską konturu (0,6, krycie 0,6), czerpak `#c98a4f` (elipsa 25;3,6 2 × 1,4, obrót −25°, obrys 1), rączki garnka (kreski konturu 2,4: 3–6 i 26–29 na y 15,4), garnek `#e08a4f` (`M5.4 12.6 H26.6 L25 26.4 Q24.6 29.6 21 29.6 H11 Q7.4 29.6 7 26.4 Z`, obrys 1,6), zupa `#ffb347` (elipsa 16;12,8 10,6 × 2,6, obrys 1,4) z kawałkiem marchewki `#ff8f4f` (12,6;12,6 r 0,9) i zieleniny `#7cc96a` (18,6;13,2 r 0,8), biały połysk boku (`M8.8 17 Q9 23.4 11.4 26.6`, 1,4, krycie 0,85) i brzegu (elipsa 10,4;11,9 1,8 × 0,7, krycie 0,9), pasek `#b8643a` (7,4–24,6 na y 21, krycie 0,7). **Szefowa kuchni** (od KU5) — czapka `#fffaf2` z trzech bufek (koła 9,4;12 i 22,6;12 r 5,6 oraz 16;9 r 6,6; obrys 1,5) i korpusu (`M7.2 15.6 H24.8 L23.6 23.6 H8.4 Z`), fałdki `#e5dff0` (1,2: 12,4;16,4 → 12,8;23 i 19,6;16,4 → 19,2;23), opaska `#b394e6` (`rect` 7,6;23 16,8 × 5,4, zaokr. 1,6) ze złotą gwiazdką `star(16, 25.7, 2.6)`, biały błysk na bufce (elipsa 13,2;5,6 2,2 × 1,1, obrót −25°, krycie 0,95), listek pietruszki `#7cc96a` (`M26.4 29.4 q2.6 -2.4 2.4 -5.4 q-2.8 .8 -2.4 5.4 Z`, obrys 1). **Zagroda w komplecie** (od Z4) — różowe serduszko `#ff8fab` (`M10.6 9.6 C8.4 6.6 4.6 8.4 6.4 11.4 L10.6 15.4 L14.8 11.4 C16.6 8.4 12.8 6.6 10.6 9.6 Z` przesunięte o 5,4;−6,6, obrys 1,3) z białym błyskiem (elipsa 13,6;4,2 1,2 × 0,7, obrót −30°), pas trawy `#9ad66f` (`rect` 2;25,4 28 × 4,6, zaokr. 2,2, obrys 1,3), dwie poprzeczki płotka `#e8d8c4` (`rect` 3,4;13,8 i 3,4;19,6 — 25,2 × 2,6, zaokr. 1, obrys 1,1), cztery sztachety `#fff6e3` ze spiczastym czubkiem (x 5–9, 11,6–15,6, 18,2–22,2, 24,8–28,8; od y 26 do czubka 10,2 / 9,4; obrys 1,2), pięć główek r 2,3 (obrys 1,1): krówka `#fffaf2` z łatką-kropką konturu (5,6;26,4), kurka `#ff6b6b` (10,8;27), Boczkowiec `#ffb3c7` (16;26,4), owieczka `#ece6f7` (21,2;27), Kaczeńczyk `#ffe066` (26,4;26,4) z dzióbkiem `#ff9d4d`; białe błyski na dwóch sztachetach (0,9, krycie 0,9). **Sto jajek** (od Z4) — pałąk koszyka (`M5.6 15.2 Q16 -6 26.4 15.2`: kontur 3,4, na nim złoty `#d9a441` 1,8), trzy jajka: kremowe `#fff6e3` (elipsa 10,8;10,8 3,4 × 4,2, obrót −14°), kacze `#d6f0ea` (21,2;10,8, obrót 14°) i środkowe `#fffaf2` (16;9 3,6 × 4,5), białe błyski na jajkach, koszyk `#e0a24a` (`M4.2 15 H27.8 L25.4 27.2 Q25 29.4 22.6 29.4 H9.4 Q7 29.4 6.6 27.2 Z`, obrys 1,5) z plecionką `#b9773f` (1,1), brzeg `#f2c46a` (`rect` 3,4;13,8 25,2 × 3, zaokr. 1,5, obrys 1,2) i złota gwiazdka `star(16, 22.8, 3.2)`. **Pralnia pod Bąbelkiem** (od PR7) — miętowa pralka `#d8f3e6` (`rect` 5,4;7,4 19,6 × 22, zaokr. 3, obrys 1,6) z panelem (linia y 12,4), różowym pokrętłem `#ff8fab` (9,4; 9,9; r 1,3) i białym wyświetlaczem (`rect` 13,4;8,9 8,6 × 2), okrągłe drzwiczki `#e3e8f2` (15,2; 20,8; r 6,4) z błękitną wodą `#8fd3ff` (r 4,6), białą falką i różową skarpetką `#ffb3c7`, błysk na szybce, nóżki, biały połysk boku (linia x 7,6) i trzy bąbelki `#e8f7ff` (26,4; 5,4; r 3 — z błyskiem; 29; 11,6; r 1,8; 20,6; 3,2; r 1,6). **Bąbelkowa mistrzyni** (od PR7) — trzy złote gwiazdki `star` w łuku (7,6; 7 — r 3,2; 16; 4,6 — r 3,8; 24,4; 7 — r 3,2), stosik złożonego prania: kremowe `#fffaf2`, lawendowe `#c9b6f2` i miętowe `#a8e6cf` (`rect` z zaokr. 1,5) z różową kokardką `#ff6f91`, wiklinowy kosz `#e2b679` z plecionką `#b8864e` i brzegiem `#d49a5c`, błysk na praniu i dwa bąbelki po bokach. **Leśna zbieraczka** (od L6) — rączka koszyka (`M7.4 16.6 Q16 1.4 24.6 16.6`: kontur 3,4, na nim `#d49a5c` 1,8, zaokrąglone końce), miętowy listek `#8fdcaa` (`M7.6 13.4 q-2.6 -2.6 .2 -4.8 q2.2 2.6 -.2 4.8 Z`, obrys 0,9), grzybek: nóżka `#fff6e3` (`rect` 18,6;10 2,8 × 6, zaokr. 1,2, obrys 1) i czerwony kapelusz `#ff6f6f` (`M14.8 11.2 Q20 4.6 25.2 11.2 Z`, obrys 1,1) z trzema białymi kropkami (18,4;9 r 0,8; 21,6;8,2 r 0,7; 23;10 r 0,6), trzy jagody `#5b5fc7` / `#6f73d8` / `#5b5fc7` (10,6;13,4 r 2; 13,6;12,2 r 1,9; 13,4;14,8 r 1,7; obrys 0,9) z dwoma białymi błyskami r 0,5 (krycie 0,9), kosz `#e2b679` (`M4.6 16.4 H27.4 L25.2 27.6 Q24.8 29.6 22.8 29.6 H9.2 Q7.2 29.6 6.8 27.6 Z`, obrys 1,5) z plecionką `#b8864e` (1: `M6 21 H26 M6.8 25.2 H25.2 M11 17 L11.8 29.4 M16 17 V29.6 M21 17 L20.2 29.4`), brzeg `#d49a5c` (`rect` 3,6;15,2 24,8 × 2,8, zaokr. 1,4, obrys 1,2) i biały błysk (elipsa 8,6;19,6 1,6 × 0,7, obrót −20°, krycie 0,7). **Cisza w Lesie** (od L6) — choinka `#8fdcaa` (`M16 2.6 L22.4 12.4 H19 L24.2 20.2 H7.8 L13 12.4 H9.6 Z`, obrys 1,4) z pniem `#b8864e` (`rect` 14,6;20 2,8 × 3,2, obrys 1) i białym błyskiem (elipsa 13;9,6 1,2 × 0,6, obrót −30°, krycie 0,8), śpiąca koperta-chochlik `#fffaf2` (`rect` 3,4;20,6 14,2 × 9,6, zaokr. 1,6, obrys 1,4) z klapką (`M3.8 21.2 L10.5 26 L17.2 21.2`, 1,1), zamkniętymi oczkami (`M7 27.6 q1 .8 2 0 M11.6 27.6 q1 .8 2 0`, 0,9) i różowymi policzkami `#ffb3c7` (6,6;28,8 i 14,4;28,8, r 0,8), lawendowe „Zzz” `#9b8fd8` (1,3: `M21 22.6 h3.4 l-3.4 3.4 h3.4 M24.8 18.4 h2.6 l-2.6 2.6 h2.6`) i złoty księżyc `#ffe27a` (`M27.6 4.4 a4 4 0 1 0 1.6 6.8 a3.2 3.2 0 1 1 -1.6 -6.8 Z`, obrys 1,1). **Album ciem** (od L6) — pomocnik `moth(x, y, skrzydła, dolne, tułowik, kontur)`: górne skrzydła — elipsy 2,5 × 2 w (x ∓ 2,3; y − 1,8) obrócone o ∓25°, dolne — 1,7 × 1,4 w (x ∓ 1,7; y + 1,5) obrócone o ±25° (obrys 0,8), tułowik — elipsa 0,9 × 2,6 w (x; y) (obrys 0,7), czułki (`M x−0,4 y−2,4 q-.6 -1.6 -1.8 -2` i lustrzane, 0,6), współrzędne `toFixed(2)`; okładka `#c9b6f2` (`M3 9 Q9.4 7 16 9.6 Q22.6 7 29 9 V27.6 Q22.6 25.6 16 28.2 Q9.4 25.6 3 27.6 Z`, obrys 1,5), strony `#fffaf2` (lewa `M4.6 10.4 Q9.6 8.8 15.2 11 V26.4 Q9.6 24.4 4.6 25.8 Z`, prawa lustrzana do x 27,4; obrys 1), na lewej szara sylwetka `moth(9.9, 17.8, "#d9d2e6", "#cfc7dc", "#e4dff0", "#9b93ad")`, na prawej błękitna ćma `moth(22.1, 17.8, "#bcd4ff", "#a9c4f7", "#e8eeff", "#3b2f4a")` z białym błyskiem (elipsa 19,2;15,4 1 × 0,55, obrót −25°, krycie 0,9), grzbiet (`M16 11 V28`, 1) i złota gwiazdka `star(26.2, 5, 3.2)`. **Od zadania 6.12 (2026-12-21) wszystkie 37 osiągnięć mają rysunek** — 22 dawne emoji (🗺️ 🍃 🐐 💨 🐋 🏃 🛣️ 🪶 🌿 🏡 🧬 🎮 ⭐ 🥚 🌱 🐦 🏘️ ⛏️ 🌙 🐐 🐚 🎓) zastąpiło `icon: ACHIEVEMENT_ICONS[id]` w `shared/meta/academy.js`. Nowe pomocniki: `gloss(x, y, rx = 1.8, ry = 0.8, kąt = −25)` — biała elipsa błysku (krycie 0,9); `rod(d, kolor, grubość = 2.2)` — ścieżka dwa razy: kontur `#3b2f4a` o grubości `grubość + 2` i na wierzchu kolor (zaokrąglone końce i łączenia); `heart(x, y, s = 1, kolor = "#ff8fab")` — serduszko `M0 -1 C-1.2 -2.8 -3.4 -1.8 -2.6 .2 L0 2.6 L2.6 .2 C3.4 -1.8 1.2 -2.8 0 -1 Z` przesunięte do (x; y) i przeskalowane `s` (obrys `0,9 / s`); `goatHead(transform)` — kózka Sowiego Butiku (`goatHead` z `shared/dziupla/butik-icons.js`, siatka 40 → `scale(.8)`): rogi `#d9c7a0` (`M14.5 11 Q10 3.5 15 1.6 Q14.6 6 17.6 9.6 Z` i lustrzany), uszka `#f3e3c8` (elipsy 8,6;16 i 31,4;16 5,6 × 2,8, obrót ±18°) z różowym środkiem `#ffc2d1` (3 × 1,1), bródka `#fffaf2` (`M18.4 32 L20 38 L21.6 32 Z`), pyszczek `#fffaf2` (`M12 13.5 Q12 8.6 20 8.6 Q28 8.6 28 13.5 L27.2 26 Q26.4 33.4 20 33.4 Q13.6 33.4 12.8 26 Z`), nosek `#ffc2d1` (elipsa 20;28,2 5 × 3,6, obrys 1,5), oczka (r 1,8 z białą kropką r 0,6), dziurki nosa (r 0,8) i błysk `gloss(15.5, 12, 2.2, 1)` — obrys 2 w siatce 40; `ammoniteRibs()` — 11 krótkich prążków `#d99a1e` (0,9) w poprzek zewnętrznego zwoju amonitu: górne pod kątami 200–325° co 25° wokół (16,5; 17,6) od promienia 4,9 do 7,1, dolne pod kątami 25–145° co 30° wokół (15; 17,6) od 6,4 do 8,6 (współrzędne `toFixed(2)`). Rysunki (siatka 32 × 32): **Pierwsze kroki** — składana mapa z trzech części (`M3 8 L11 5 L21 8 L29 5 V24 L21 27 L11 24 L3 27 Z`, `#fff6e3`, obrys 1,5; środkowa część `#d8f3e6`, zagięcia `M11 5 V24 M21 8 V27` 1,1), drzewko (pień `#a8724a` 7;14,4 → 17, korona `#7cc96a` 7;12,4 r 2,4), różowa przerywana ścieżka `#ff6f91` (1,5, kreski 2 / 1,7: `M6.4 22 Q9 15.6 14 18 T22.4 13.6 Q24.4 12.4 25 11.6`), fioletowa kropka startu `#9b6ddb` (6,2;22,4 r 1,4), `star(25.4, 9.6, 3.4)`, `gloss(5.6, 9.6, 1.6, 0.7, −20)`. **Zbieraczka liści** — duży liść `#7cc96a` (`M4.6 27.4 C3.6 15.4 11.6 6 24.6 5 C25.6 18 17.6 27.4 4.6 27.4 Z`, obrys 1,5) z żyłkami `#3f8f4a` (0,9), mniejszy `#a6e07f` (`M17 29.4 C18 22.4 23 19.4 29.4 19.8 C28.6 26.2 24 29.8 17 29.4 Z`, obrys 1,3) z nerwem, błysk (9,4;12,8 2,4 × 1, −50°), `star(27, 8.6, 3.2)`. **Kozia przyjaciółka** — `goatHead("translate(3.4 -0.4) scale(.82)")`, dwa łuki podskoku `#9b8fd8` (1,5: `M7 29 q3 -2.4 6 0 M19 29 q3 -2.4 6 0`), `heart(27, 5)`. **Mistrzyni uników** — trzy podmuchy `rod`: `M3 11.4 H17.6 A3.6 3.6 0 1 0 14.2 6.6` `#bfe9ff`, `M3 17.4 H23.4 A3.6 3.6 0 1 1 20 22.2` `#8fd3ff`, `M6.4 23.8 H14` `#bfe9ff`; `star(26.6, 8.6, 3.4)` i różowa iskierka `#ff9fb2` (czteroramienna, środek 28,5;26,9). **Przyjaciółka humbaka** — fontanna `#8fd3ff` (1,6: `M11.6 10 V6.6`, łuki `M11.6 6.8 q-2.4 -3.2 -5 -1.6` i lustrzany) z kropelkami `#bfe9ff` (r 0,9), humbak `#4d9de0` (`M3.4 18.4 Q4 10 14 10 Q23 10 25 16.4 L29.4 12 Q30.8 14 29 17.4 Q30.8 20.8 29.4 22.8 L25 20 Q21.6 26.8 13 26.8 Q3 26.8 3.4 18.4 Z`, obrys 1,6), brzuch `#c9d9ea` z trzema prążkami (0,7), oko (9,4;16,6 r 1,2), policzek `#ff9fb2` (12;19,2 r 1,1, krycie 0,8), błysk, `heart(25.4, 6, 1.1)`. **Maratonka** — kreski pędu `#9b8fd8` (1,4) po lewej, języczek `#ffc2d1`, but `#ff6f91` (`M5.4 22.8 L6.6 13.4 Q7 11.4 9 11.8 L13 12.8 Q15 16.4 19.4 16.8 L26.6 18.4 Q30.4 19.4 30.6 22.8 Z`, obrys 1,5), trzy białe sznurówki (1,3), złoty pasek `#f4c542` (1,6: `M8 20.2 Q16 21.6 24 19.8`), podeszwa `#fffaf2` (`M5 22.6 H29.2 Q31.4 22.6 31.2 25.2 Q31 27.2 28.8 27.2 H6.6 Q5 27.2 5 25.6 Z`, obrys 1,4), błysk, `star(25.6, 8.4, 3.6)`. **Mistrzyni Torów** — trawa `#9ad66f` (krycie 0,55: `M1.6 30.4 L12.6 8.6 H19.4 L30.4 30.4 Z`), droga `#d9d2e6` (`M4.6 30.4 L13.4 8.6 H18.6 L27.4 30.4 Z`, obrys 1,5) z dwiema białymi przerywanymi liniami torów (1,4, kreski 2,6 / 2,2), meta: biały pasek `M12.7 10.6 H19.3 L18.6 8.6 H13.4 Z` (obrys 1) z czterema czarnymi polami kratki, maszt (11;11 → 3,4, 1,3) z różową flagą `#ff6f91` (`M11 3.6 L6.4 5.4 L11 7.2 Z`), liść monstery `#3fae6a` z białymi nacięciami, błysk, `star(22.4, 4.6, 3.4)`. **Podniebna** — biała chmurka (`M4 26.4 Q2 21.4 7 20.8 Q8 16 13 17 Q16 13.4 20 16.8 Q25 15.8 25.6 20.4 Q30 20.8 28.6 25.4 Q28 27.8 25 27.8 H7 Q4.6 27.8 4 26.4 Z`, obrys 1,4) z cieniem `#dff5fb`, lawendowe piórko `#c9a7f0` (`M10.4 17.6 C10 10.4 16.4 4.2 25.8 3.2 C25.4 11.4 19.4 17.4 10.4 17.6 Z`, obrys 1,4) z dutką (`M8.4 19.6 L23.6 4.8`, 1,1) i białymi nacięciami (0,9), `star(27.6, 13.4, 2.8)`. **Wielka ogrodniczka** — łodyga `#3fae6a` (1,8), trzy liście (`#7cc96a`, `#a6e07f`, `#8fdcaa`), doniczka `#e08a5a` (`M8 21.4 H22 L20.4 29.8 H9.6 Z`, obrys 1,5) z rantem `#f0a77c` (`rect` 6,8;19,4 16,4 × 3,2) i białym połyskiem, łopatka `#d5dde6` (`M24.6 22.4 Q22.6 17 23.6 13 Q26 10.4 28.4 13 Q29.4 17 27.4 22.4 Z`, obrys 1,2) na trzonku `#c98a4f` (`rect` 24,8;22 2,4 × 7,6), błyski. **Architektka szklarni** — szklarnia `#dff5fb` (`rect` 4;14,6 24 × 13,8, obrys 1,5), cztery krzaczki `#7cc96a`, drzwiczki `#fff6e3` (`rect` 13,4;20,4 5,2 × 8) z klamką, dach `#bfe9ff` (`M2.6 15.4 L16 4.8 L29.4 15.4 Z`), ramy (1: `M16 4.8 V15.4 M9.4 10 V15.4 M22.6 10 V15.4 M10 14.6 V20.4 M22 14.6 V20.4 M4 20.4 H28`), białe odblaski na szybach (1,1), `star(27, 5.4, 3)`. **Hodowczyni hybryd** — cztery szczebelki `rod` `#fff6e3` (1,4) na y 5,6, 13,2, 18,8, 26,4, dwie nici `rod` grubości 2: różowa `#ff9fb2` (`M10 3 C10 9 22 10 22 16 C22 22 10 23 10 29`) i miętowa `#8fdcaa` (lustrzana), listek `#7cc96a` i złota iskierka `#f4c542`. **Wytrwała sówka** — pad `#c9a7f0` (`M9 10 H23 Q30 10 30.4 19 Q31 27 26.4 27 Q23.6 27 21.6 22.6 H10.4 Q8.4 27 5.6 27 Q1 27 1.6 19 Q2 10 9 10 Z`, obrys 1,6), kremowy krzyżyk `#fffaf2`, cztery przyciski r 1,4 (różowy, złoty, błękitny, miętowy) wokół (22,4; 18,6), błysk, `heart(16, 5.4, 1.1)`. **Trójkowa sówka** — gwiazdki `star(7.4, 14.4, 4.6)`, `star(24.6, 14.4, 4.6)`, `star(16, 9.6, 6.2)` z błyskiem, różowa wstęga `#ff9fb2` (`M3 21.6 H29 L26.8 25 L29 28.4 H3 L5.2 25 Z`, obrys 1,3) z trzema białymi kropkami. **Sowie gniazdo** — jajko `#fff6e3` (elipsa 10,6;15,6 3,8 × 4,8, −10°) w błękitne kropki `#8fd3ff`, pisklę `#ffe27a` (20,8;13,4 r 4,8) z czubkiem, oczkami i dzióbkiem `#ff9d4d`, pęknięta skorupka `#fff6e3` (zygzak `M15.6 17 L17.4 15 L19 17.4 L20.8 15 L22.6 17.4 L24.4 15 L25.8 17 Q25.8 22 20.8 22 Q15.6 22 15.6 17 Z`), gniazdo `#c98a4f` (`M3 18.6 Q16 23 29 18.6 Q28.6 28.6 16 28.6 Q3.4 28.6 3 18.6 Z`, obrys 1,5) z gałązkami `#a8743f` (1,1) i błyskiem. **Zielona łapka** — kiełek (łodyga `#3fae6a` 1,8, liście `#7cc96a` i `#a6e07f`), kopczyk `#c98d5e` (`M3.4 28.4 Q16 18.4 28.6 28.4 Z`, obrys 1,4) z zielonym śladem łapki `#3fae6a` (poduszeczka 22,4;26,6 1,6 × 1,2 i trzy palce r 0,7), `star(26, 5.2, 2.6)`. **Sowi strażnik** — tarcza `#9b6ddb` (`M16 3 L27 7 V15 Q27 25 16 29.6 Q5 25 5 15 V7 Z`, obrys 1,6) z lawendowym środkiem `#c9a7f0`, oczy `#fffaf2` (12,4 i 19,6; 15; r 3,2) ze źrenicami (r 1,4) i błyskami, brewki (1,2), dziobek `#f4c542`, biały odblask, szare piórko `#d5dde6` w prawym górnym rogu. **Przyjaciółka Sowiogrodu** — tylny domek (ściana `#fff6e3` `rect` 16,4;11,4 12,4 × 16,4, dach `#8fd3ff`, okienko `#ffe27a`), przedni domek (ściana `#fffaf2` `rect` 3,6;14,6 14 × 13,4, dach `#ff8f8f`, drzwi `#c98a4f`, okienko `#8fd3ff`, błysk), trawa `#9ad66f` (`rect` 1,6;27,4 28,8 × 2,8), `star(24, 22.4, 4.4)`. **Górniczka** — trzonek `rod("M6.6 28.6 L20.4 9.4", "#c98a4f", 2.4)`, ostrze kilofa `#d5dde6` (`M12.6 3 Q24.6 2.4 30 14.4 Q28 13.8 26.4 12.2 Q22.4 6.8 14.8 5.8 Q13 5 12.6 3 Z`, obrys 1,4) z białym odblaskiem, oprawa `#a8743f` (20,6;8,6 r 2), kryształ `#c9a7f0` (`M20.4 22.4 L24 19 H28 L30.8 22.4 L25.8 29.6 Z`, obrys 1,3) ze szlifami (0,8) i błyskiem. **Pogromczyni Ciem** — księżyc `#ffe27a` (`M19.4 2.8 A13 13 0 1 0 30 21.6 A10.4 10.4 0 0 1 19.4 2.8 Z`, obrys 1,5) z błyskiem, ćma `moth(0, 0, "#c9a7f0", "#b394e6", "#e4dff0", K)` w `translate(19.6 21.4) scale(1.7)`, kremowa iskierka i `star(28.4, 13.6, 2.2)`. **Pasterka kózek** — laska `rod("M6.6 30 V10.4 Q6.6 3.6 12 3.6 Q17 3.6 17 8.6", "#c98a4f")`, `goatHead("translate(11.4 8.8) scale(.7)")`, `heart(27.2, 5, 1.1)`. **Kolekcjonerka** — amonit `#f2d48a` (`M9 17.6 A7.5 7.5 0 0 1 24 17.6 A9 9 0 0 1 6 17.6 Z`, obrys 1,5), jasny środek `#fff6e3` (15,6;17,6 r 5,2), linia zwojów (1,1: `M15 17.6 a1.5 1.5 0 0 1 3 0 a3 3 0 0 1 -6 0 a4.5 4.5 0 0 1 9 0 a6 6 0 0 1 -12 0`), `ammoniteRibs()`, błysk, `star(26.6, 6, 3.2)`. **Prymuska Akademii** — biret: spód `#9b6ddb` (`M8 14.6 V20.6 Q16 25.2 24 20.6 V14.6 L16 18 Z`), deska `#5b3f8f` (`M16 5.2 L30 11.6 L16 18 L2 11.6 Z`, obrys 1,5) z białym odblaskiem, złoty chwost `#f4c542` (1,4: `M16 11.6 L26.4 13.8 V21.2`, frędzel `M25 21 H27.8 L28.4 25.2 H24.4 Z`), guziczek (16;11,6 r 1,3), `star(6, 25, 3.4)`.
- `ARCADE_GAMES` = `runner`, `jumper`, `sowa3`; `dayKey(ms)` (`RRRR-MM-DD` UTC), `weekKey(ms)` (poniedziałek tygodnia UTC); `levelInfo(xp)` → `{ level, current, needed }` (100 XP na 2. poziom, każdy kolejny o 35 XP więcej; poziom 10 od 2160 XP);
- `defaultAcademy(now)`, `normalizeAcademy(surowy, now)` — kopia robocza w wersji 3 (zapis wersji 2 przechodzi bez strat: XP, piórka, metryki, nagrody, okresy; nowe `achievements: {}`);
- `createDaily(stan, now, hasPrize = () => false)` — 3 zadania z puli (zadanie z polem `nagroda` jest w niej dopiero, gdy `hasPrize(nagroda)`; bez niego losowanie jest dokładnie takie samo jak przed dodaniem Sowich Fiolek), deterministycznie z daty (skrót FNV-1a dnia, potem mieszanie `Math.imul(c ^ (c >>> 15), 2246822519)`), z różnych gier (grupa `any` liczy się jak jedna gra; powtórzenie tylko, gdy w puli zostały same powtórzenia); klucz `dzień:id`, `baseline` dla `delta`; `createWeekly(now)`;
- `goalValue(stan, źródło)` (`level`, `feathers`, od E9d `achievements` — liczba zdobytych osiągnięć, albo metryka), `achievementProgress(osiągnięcie, stan)` → `{ share (średnia z celów 0–1), goals: [{ source, target, value (obcięta do progu), done }], done }`;
- `academyCalls(typ, szczegóły)` — opis wyżej przy `progress.js`; `taskProgress(migawka)` — 3 zadania dnia i zadanie tygodnia;
- `createAcademyState({ state, now, notify, hasPrize })` — logika bez chmury (testy jednostkowe): `record(gra, metryka, wartość = 1, tryb = "max" | "add" | "set")` (metryka ogólna i dnia, gra do listy tygodnia, ocena) → czy stan się zmienił; `award(id, xp = 25, piórka = 3, tytuł, opis?)` (raz na identyfikator; `opis` w komunikacie, domyślnie „Cel ukończony!”); `spend(piórka)` → `false` przy zbyt małym saldzie (Sowi Butik, E9c); `evaluate()` — nowe okresy, ukończenie zadań dnia (`daily:<dzień>:<id>`, komunikat „Zadanie dnia” z opisem zadania), tygodnia (`weekly:<tydzień>`, „Zadanie tygodnia”) i osiągnięć (`achievement:<id>`, „Osiągnięcie: <nazwa>” z opisem; dwa przebiegi, bo XP z nagrody może od razu dać „Prymuskę”); komunikat `notify(tytuł, opis, "+X XP · +Y piórek")`; `state()`, `replace(stan)`, `snapshot()` (kopia z `level`, `levelXp`, `nextLevelXp`);
- `createAcademy({ getCloud, now, notify })` — Akademia strony (`hasPrize` bierze z `SowiePlatform.hasPrize` i profilu): po `SowieCloud.ready` (i `onProfileReload`) wczytuje `profil.academy`, ocenia i w razie zmian zapisuje; `record`/`award` przed wczytaniem są odkładane do `ready`; zapis: wersja, `updatedAt`, przycięcie nagród dziennych starszych niż 30 dni (`SowieCloud.helpers.trimAwards` — `weekly:`, `achievement:`, `gallery:` zostają), `updateProfile(profil.academy = kopia)`, potem słuchacze `onChange` i zdarzenie okna `sowie:academy-changed` (`detail` = migawka). Komunikaty domyślnie przez `window.SowieNotifications.toast({ title, detail, reward, kind: "mission" })` (menu ma adapter, gry — `shared/ui/toasts.js`). API: `record`, `award`, `spend`, `snapshot()` (zdarzenia gier przekazuje Akademii `SowieProgress.emit` — dawna nieużywana kopia `handle` usunięta w audycie A1c), `achievements()` → lista osiągnięć z `unlockedAt` i `progress` (z polem `nagroda` — dopiero po zdobyciu nagrody albo gdy osiągnięcie jest już zdobyte), `isLoaded()`, `onChange(słuchacz)` → odłączenie, `load()`;
- `academy` — jedna instancja strony (`window.SowieAcademy`, zamrożona), tworzona tylko w przeglądarce z `window.SowieCloud` na stronie z `[data-sowie-menu]` albo `[data-sowie-game]`; Laboratorium i testy jednostkowe jej nie mają.

### `missions.js` — misje garderoby i statystyki profilu (od E4f)

Gry posuwają misje profilu przez zdarzenia SowieProgress (do E9a dawne gry robiły to przez `SowieCore.progressMission` / `recordStat`). Moduł zamienia je na te same zmiany profilu (dawny SowaRunner robił to przez SowieCore — po podmianie Sowia Ucieczka robi to tutaj, więc np. „Czapka z daszkiem” za 1000 m nadal jest do zdobycia).

- `MISSION_LABELS` — opisy misji (`leaves20` „Zbierz 20 liści monster”, `extraLife` „Zdobądź dodatkowe życie”, `nearMiss3` „Wykonaj 3 uniki „O włos!””, `chaosFinish` „Ukończ kampanię Sowich Torów na poziomie Chaos” (do E5f: „Ukończ etap na poziomie Chaos” — meta dawnej Sowa3), `combo4` „Osiągnij combo ×4”, `runner1000` „Przebiegnij 1000 m w Sowiej Ucieczce”, `jumper250` „Osiągnij 250 m w Sowie w Chmurach” (do E6f: „…w SowaJumper”)); zakładka „Sowa” (`shared/menu/owl-tab.js`) importuje je stąd;
- `profileUpdates(typ, szczegóły)` → `{ missions: [[klucz, wartość, "add" | "max"]], stats: [[…]] }`: `leaf:collected` → `leaves20` i `stats.leaves` + `count`; `near-miss` → `nearMiss3` i `stats.nearMisses` + 1; `combo` → `stats.maxCombo` (maksimum), od ×4 `combo4` + 1; `life:gained` → `extraLife` i `stats.extraLives` + 1; `run:ended` gry `runner` → `runner1000` = maksimum z dystansu, gry `jumper` → `jumper250` = maksimum z wysokości; `run:ended` z `finished: true` (ukończona kampania Sowich Torów; od E5f) → `stats.finishes` + 1, a przy `difficulty: "chaos"` także `chaosFinish` + 1 (dawniej Sowa3 przez SowieCore przy dotarciu do mety); inne zdarzenia — nic;
- `applyProfileUpdates(cloud, zmiany, { cosmetics })` — bez gotowej chmury nic; statystyki: `add` → `cloud.increment("stats.<klucz>")`, `max` → `updateProfile` tylko przy poprawie; misje (pomijane nieznane i ukończone): nowy postęp (suma albo maksimum, obcięty do celu) w `updateProfile`, przy osiągnięciu celu `done: true` i nagroda dopisana raz do `cosmetics.unlocked`; zwraca ukończone właśnie teraz `[{ key, label, reward, rewardLabel }]`.

### `shop.js` — Sowi Butik (E9c, Analiza 3 zadanie 9.2)

Piórka z Akademii wydaje się na stroje, gatunki sów i dłuższe działanie kózek. Stroje trafiają do `profil.cosmetics.unlocked` (jak nagrody misji garderoby), reszta do nowego pola profilu `profil.shop` (dokument profilu ma dziś 13 pól — reguły pozwalają na 30): `{ version: 1, species: { owned: ["sowka", …], selected }, goatLevel: 0–3, purchases: { "<id>": czas } }` (`version` = eksportowane `SHOP_VERSION`).

- `OUTFIT_PRICES` (piórka): `glasses` 30, `flowerCrown` 30, `scarf` 30, `cap` 35, `backpack` 35, `gardenerHat` 40, `bubbleTrail` 40 (dawne — nadal też za misje), `bowTie` 30, `beanie` 40, `headphones` 50, `crown` 80 (nowe); `bow` jest od początku;
- `SPECIES_PRICES` (`{ price, level }` — cena i najniższy poziom Akademii): `puszczyk` 40 / 1, `pojdzka` 50 / 2, `uszatka` 60 / 3, `plomykowka` 70 / 4, `sniezna` 90 / 5, `puchacz` 120 / 6;
- `GOAT_LEVELS`: poziom 1 — ×1,2 za 30, poziom 2 — ×1,4 za 60, poziom 3 — ×1,6 za 100 (kupowane po kolei);
- `shopState(profil)` — stan odporny na złe dane: Sówka zawsze posiadana, tylko znane gatunki, wybrany spoza posiadanych → Sówka, `goatLevel` obcięty do 0–3; od poprawki uwagi G3 (2026-11-01) posiadane gatunki to **suma** `species.owned` i wpisów `species:<id>` z dziennika `purchases`, a `goatLevel` — największy z zapisanego i z wpisów `goat:<poziom>` (dziennik jest mapą zapisywaną po jednym kluczu, więc nie gubi zakupów; tablica `owned` zapisuje się w całości i zapis ze strony ze starszym profilem mógł z niej usunąć gatunek);
- `goatTimeFactor(profil)` → mnożnik czasu kózek (1 bez ulepszenia); `selectedSpecies(profil)`;
- `shopOffer(profil, migawkaAkademii, COSMETICS)` → `{ feathers, level, outfits, species, goat: { level, max, factor, next } }`; pozycja `{ id ("outfit:<klucz>" | "species:<id>" | "goat:<poziom>"), key, label, price, owned, level (wymagany), locked (za niski poziom), affordable }`, gatunek także `text`, `colors`, `selected`;
- `buy(id, { cloud, academy, cosmetics, now })` → `{ ok: true }` albo `{ ok: false, reason }`: `offline` (chmura niegotowa / brak Akademii), `unknown` (np. poziom kózek nie po kolei), `owned`, `level`, `feathers` (`academy.spend(cena)` → `false`, nic nie zabiera); udany zakup — jedna zmiana profilu (strój do `cosmetics.unlocked`; gatunek do posiadanych i od razu wybrany; `goatLevel`; wpis w `purchases`) zapisywana po `SAVE_DELAY_MS` = 300 ms (a nie po 30 s jak zwykłe zmiany profilu — uwaga G3) i zdarzenie okna `sowie:shop-changed`;
- `selectSpecies(id, { cloud })` → `true`, gdy wybrano inny posiadany gatunek (zapis `shop.species.selected` po `SAVE_DELAY_MS`, `sowie:shop-changed`);
- od W4 `shopState` zwraca też **wszystkie pozostałe pola `profil.shop` bez zmian** (`{ ...raw, version, species, goatLevel, purchases }`) — zakup za piórka nie kasuje `shop.wyglad` (wygląd za Wypluffki) ani `shop.bank` (ostatnio pokazane doładowanie); nieznane pola z nowszej wersji też zostają;
- **wygląd za Wypluffki (W4, Analiza 7b rozdz. 12.3):** `lookState(profil)` → `{ skorka, slad, glos, taniec }` z `profil.shop.wyglad` — identyfikator z katalogu Wypluffków tylko, gdy jest znany i jego rodzaj (`itemById(id).kind`) zgadza się z kluczem, inaczej `null` (zapis się nie zmienia); `selectLook(rodzaj, id | null, { cloud })` → `true` przy zmianie (zapis `shop.wyglad.<rodzaj>` po `SAVE_DELAY_MS`, `sowie:shop-changed`; rzecz innego rodzaju albo nieznany rodzaj → `false`); `reconcileLooks({ cloud, wallet })` — tylko przy znanym portfelu (`cloud.bank.known()`): wybrany wygląd, którego nie ma w `ownedIds(portfel)` (zwrot w panelu admina), wraca do `null`; zwraca listę cofniętych rodzajów. Gry czytają tylko profil, bez portfela;
- `skinTransform(skórka, dzień = "")` (od 2026-12-13) — zmiana wyglądu atlasu dla skórki za Wypluffki: `pattern: "duszek"` → `ghostTransform()` (prześcieradło zamiast tułowia), inne — `paletteTransform(skinColors(skórka, dzień))`;
- `owlLook(profil, nowMs)` → `{ key, transform }` — wygląd Sówki dla atlasu: założona skórka (`skinTransform(skórka, dzień)`; klucz `skorka:<id>:<dzień>` — dzień RRRR-MM-DD w UTC tylko dla Mitycznego Puchu, inaczej pusty) **przykrywa gatunek**; bez skórki — `speciesTransform(gatunek)` z kluczem `species:<id>`;
- przeprosiny za błąd zapisu zakupów (uwaga G3): `APOLOGY` (`id` „przeprosiny:butik-2026-11”, 50 piórek, `before` = 2026-11-01 18:35 UTC — chwila wdrożenia poprawki, tytuł „Przeprosiny za Sowi Butik”, opis „Zakupy w Butiku zapisują się już od razu”), `apologyDue(profil)` — w dzienniku jest zakup gatunku sprzed `before`, `grantApology({ cloud, academy })` — raz przyznaje nagrodę Akademii `award(APOLOGY.id, 0, 50, tytuł, opis)` (klucz bez daty dnia — `trimAwards` go nie przycina); menu woła je po `SowieCloud.ready`;
- `linkSpecies(atlas, { getCloud, onChange })` — po `SowieCloud.ready`, `onProfileReload` i `sowie:shop-changed` porównuje klucz `owlLook(profil).key` z ostatnio ustawionym (na start `species:sowka`) i przy zmianie woła `atlas.setTransform(owlLook(…).transform)`; `onChange(klucz)` po przebudowie, która podmieniła grafiki; zwraca funkcję odłączającą. Od W4 przez to samo wywołanie **skórka za Wypluffki jest widoczna we wszystkich grach** z sową z atlasu. Wołają go menu i 4 gry z sową z atlasu (Sowia Ucieczka, Sowie Tory, Sowa w Chmurach, Sowie Ogrody — zaraz po `createAtlas`).

Gry zręcznościowe przekazują `goatTime: goatTimeFactor(SowieCloud.profile())` do `createRun` (opis w dokumentacji gier): czas power-upów kózek (i Kóziej jazdy / Rakietki) jest mnożony, a pasek w HUD liczy się od wydłużonego czasu.

### `wypluffki.js` — Wypluffki: katalog i zasady (Analiza 7b, etap W1)

Udawana waluta premium (parodia mikropłatności z gier na telefon): nikt nic nie płaci, saldo zmienia admin
(`SowieCloud.bank`), „ceną” doładowania jest hu-hu na kozę. Za Wypluffki kupuje się **tylko wygląd** — z dwoma
wyjątkami z decyzji właściciela: miejsca 4 i 5 na półce Sowiej Dziupli (także za granie) i — dopiero z Sowią Farmą —
nawóz jakości (Analiza 7b, rozdz. 10). Moduł ES bez zapisu w bazie (importuje tylko `createRng` z `shared/engine/rng.js`).
Od W4 importuje go też `shop.js`, więc razem z `rng.js` jest na liście `SHELL` service workera (menu działa bez zasięgu).

- `WYPLUFFKI_VERSION = 1`; `RARITY` — `rzadki` (`#4f8fe8`), `epicki` (`#9b5de5`), `legendarny` (`#f4b400`), `mityczny` („Mityczny Puch”, `rainbow`); `KINDS` — `skorka`, `stroj`, `slad`, `glos`, `taniec` (grupa `sowka`), `dziupla` (grupa `dziupla`), `trojki`, `farma` (grupa `gry`).
- **`CATALOG`** (od 2026-12-15 95 rzeczy, w tym 33 Sowiej Farmy — od 2026-12-06 pięć rzeczy wyglądu kopalni, od 2026-12-15 `farma:drugi-sznurek` „Drugi sznurek na pranie” (599, epicki, kupowany raz, w `READY_IDS`; Farma odbiera go do `pralnia.secondLine` — `SowiaFarma/docs/Documentation.md`, rozdz. 9zzh); od 2026-12-03 89 rzeczy, w tym 27 Sowiej Farmy; zamrożone obiekty `{ id, kind, label, cena, rarity, text, … }`, `kind` = część `id` przed dwukropkiem): 9 skórek z paletą `colors` (`dark`, `body`, `face`, `belly`, `beak` — jak `OWL_PALETTE`) i wzorem `pattern` (`szron`, `poswiata`, `gwiazdki`, `duszek`, `tecza`, `iskierki`, `mityczny`; od 2026-12-13 `duszek` zmienia kształt — skórka „Duszek” „Sówka w prześcieradle z dziurkami na oczy i skrzydła. Bu-hu!” to prześcieradło `GHOST_SHEET_SVG` zamiast tułowia, nie biała paleta jak Śnieżna — `skinTransform`, `ghostSwatch`; jej `colors` zostały w katalogu, ale nie rysują Sówki), 9 kostiumów (w tym `stroj:nowicjusz` za 0 z `pakiet: "startowy"`), 6 śladów, 5 głosów, 4 tańce, 24 ozdoby Dziupli z `slot` (miejsce z Analizy 7, rozdz. 6.1; `dziupla:polka-4` i `polka-5` z `wyjatek: "polka"`, `dziupla:humbak-vip` za 0 z `vip: "humbak"`), 3 rzeczy do Sowich Trójek, 11 do Sowiej Farmy z `requires: "farma"` (od 2026-11-30 także `farma:nasiona-kalafior` — 10 nasion rośliny premium Kalafior, 199 Wypluffków, z `powtarzalny:
true`; opis celowo nie wspomina o niespodziance — Kozim kalafiorze; od W8, 2026-12-02, narzędzia Farmy z `powtarzalny: true, paczka: 50` i nowy `farma:nawoz-wypluffkowy` „Wypluffkowy nawóz jakości” — 199, `paczka: 10`; sześć rzeczy Farmy działających w grze w `READY_IDS`; w sprzedaży dopiero, gdy Dziupla poda Butikowi grę `farma` — `createStore({ games })` z gier, dla których `cloud.savesGame(id)`, czyli od F9b; Farma odbiera zapasy sama — `SowiaFarma/docs/Documentation.md`, rozdz. 13; od 2026-12-03 dziesięć rzeczy kopalni Farmy z `powtarzalny: true` i nowym polem **`section: "kopalnia"`** (półka Butiku): `farma:mikstura-serduszek` „Mikstura serduszek ×3” (149, rzadki, `paczka: 3`), `farma:mikstura-wielka` „Wielka mikstura ×3” (299, epicki, 3), `farma:packa` „Packa na muchy” (249, epicki, 10 uderzeń), `farma:kapec` „Kapeć” (199, rzadki, 10 rzutów), `farma:miecz-swietlika` „Miecz Świetlika”, `farma:rozdzka-kometa` „Różdżka z kometą”, `farma:bicz-kometa` „Bicz z kometą” (399, epicki, 5 wypraw), `farma:klasa-astronautka` „Wyprawa: Sowa-Astronautka”, `farma:klasa-piratka` „Wyprawa: Sowa-Piratka”, `farma:klasa-ogrodniczka` „Wyprawa: Sowa-Ogrodniczka-Ninja” (149, legendarny, 1 wyprawa) — wszystkie w `READY_IDS`; Farma odbiera je do `adventure.mine` — `SowiaFarma/docs/Documentation.md`, rozdz. 9k). Ceny 149–2499 (Załącznik A analizy). `itemById(id)`.
- **`PACKAGES`** — pakiety „Doładuj Wypluffki”: `startowy` (300 + `bonus: ["stroj:nowicjusz"]`, `raz: true`, „TYLKO RAZ!”, ~~3 × Hu-hu~~ 1 × Hu-hu), `garstka` 100, `kieszen` 550 („NAJPOPULARNIEJSZE”), `worek` 1200, `skrzynia` 2600 („NAJLEPSZA OFERTA”), `humbak` 6500 („DLA WIELORYBÓW” i `naklejkaIkona: "wieloryb"` — rysowany humbak przy naklejce, od 2026-12-06 zamiast 🐋); pola `label`, `kwota`, `cena` (tekst z „Hu-hu”), `gratis`, `naklejka`, opcjonalnie `naklejkaIkona` (nazwa ikonki `uiIcon` z `butik-icons.js`, którą `doladuj.js` dopisuje za tekstem naklejki). `packageById(id)`, `MAX_PENDING = 3` (najwyżej tyle próśb czeka naraz).
- **`TOPUP_SCENES`** (od 2026-11-29, uwaga W1f) — warianty obrazka „Sówka robi hu-hu na kozę” według kwoty prośby: `cichy` od 1 („Hu Hu”, skrzydła w dół, koza „Mee?”, łąka), `glosny` od 500 („HU HU!”, skrzydła poziomo, koza „MEEE?!”), `humbak` od 5000 („HU HU HU!”, zatoka, koza „MEEE!?”); `sceneFor(kwota)` → wariant (Garstka i Pakiet Startowy — cichy, Kieszeń, Worek, Skrzynia — głośny, Humbaczy Ładunek — z humbakiem). `KOZI_ADMIN` — `{ kto: "Kozi Admin", kogo: "Koziego Admina", komu: "Koziemu Adminowi" }`: w widoku gracza admin to zawsze „Kozi Admin”.
- **`VIP_LEVELS`** — Sowi Klub `{ id, label, min, rewards }`: `plotka` Płotka (0), `sledz` Śledź (1000), `delfin` Delfin (5000), `humbak` Humbak (15 000 wydanych; nagroda `dziupla:humbak-vip`). Do 2026-11-29 poziomy miały pole `emoji` (🐟 🐠 🐬 🐋) — usunięte po uwadze właściciela („🐠” przypominało ozdobną rybę tropikalną, a nie śledzia); rysunki poziomów są w `shared/dziupla/art.js` (`VIP_ICONS`), a panel admina pisze sam tekst „VIP: Śledź”. `vipLevel(wydano)` → poziom z `index`, `next`, `brakuje`. `ownedIds(portfel)` → `Set` z kluczy `kupione` i nagród VIP osiągniętych poziomów.
- **Nagrody Sowich Eventów (od 2026-12-28):** skórka `skorka:noir` „Sowa Noir” (cena 0, `legendarny`, `colors: NOIR_PALETTE`, `pattern: "noir"`, `event: "noir"`; moduł importuje w tym celu `shared/world/species.js`). `eventRewards(profil)` → identyfikatory z `profil.eventy.nagrody` z czasem > 0, ale tylko rzeczy katalogu z polem `event`. **`ownedIds(portfel, profil)`** z podanym profilem dolicza te nagrody. Profil podają `reconcileLooks`, `shopTiles` i `unlockContext`; bez tego Dziupla uznałaby strój z eventu za zwrócony i zdjęła go Sówce. Rzecz z ceną 0 nigdy nie jest w sprzedaży, więc kafelek „Sowa Noir” widać dopiero po zdobyciu. Od 2026-12-29 tak samo działa `skorka:alchemik` „Sowa Alchemik” (`ALCHEMIK_PALETTE`, `pattern: "alchemik"`, `event: "alchemik"`), a od 2026-12-30 `skorka:czarodziej` „Sowa Czarodziej” (`CZARODZIEJ_PALETTE`, `pattern: "czarodziej"`, `event: "czarodziej"`), `skorka:cyberpunk` „Sowa Cyberpunk” (`CYBERPUNK_PALETTE`, `pattern` i `event` `"cyberpunk"`) i `skorka:postapo` „Sowa Postapo” (`POSTAPO_PALETTE`, `pattern` i `event` `"postapo"`) oraz `skorka:sowiedzmin` „Sowiedźmin” (`SOWIEDZMIN_PALETTE`, `pattern` i `event` `"sowiedzmin"`) i `skorka:duszkolap` „Sowa Duszkołap” (`DUSZKOLAP_PALETTE`, `pattern: "duszkolap"`, `event: "duszki"`), i `skorka:zombie` „Sowa Zombie” (`ZOMBIE_PALETTE`, `pattern` i `event` `"zombie"`), a od 2026-12-31 `skorka:mistrz` „Sowa Mistrz Gry” (`MISTRZ_PALETTE`, `pattern` i `event` `"mistrz"`). Nagrody `klasa:postapo` (postać na wyprawy Sowiej Farmy), `strach:leszy` (strach na wróble „Leszy”) i `lokator:kamerdyner` (Koza Kamerdyner w domu na Farmie) nie są rzeczami katalogu — czyta je sama Farma z `profil.eventy.nagrody`. Nagrody `ozdoba:sufit:duszki` (Lampka z duszkami) i `ozdoba:zabawka:zlota-k20` (Złota k20) oraz za dodatek do „Krytycznego Hu-hu” `ozdoba:miejsce:kapec` (Kapeć Kapciulhu) czyta Dziupla — `isUnlocked` w `shared/dziupla/state.js`.
- `isForSale(rzecz, gry)` — cena > 0, nie z pakietu ani VIP, a rzecz z `requires` tylko, gdy gra jest na liście `gry`; `forSale(gry)`.
- **Gotowy wygląd (W4, 2026-11-29):** `READY_KINDS = ["skorka"]`, `READY_IDS = ["dziupla:polka-4", "dziupla:polka-5", "dziupla:doniczki-zlote"]`, `isReady(rzecz)` — rodzaj z `READY_KINDS` albo id z `READY_IDS`; `canBuy(rzecz, gry)` = `isForSale && isReady`. Rzeczy bez gotowej grafiki (kostiumy, ślady, głosy, tańce, pozostałe ozdoby premium, rzeczy do Trójek) są w Butiku z naklejką „Wkrótce” i nie da się ich kupić — listy tylko rosną (D5, W5–W7).
- `LOOK_KINDS = ["skorka", "slad", "glos", "taniec"]` — rodzaje wybierane w `profil.shop.wyglad`. `MYTHIC_PALETTES` (7 palet: róż `#c2577f/#f08cb4/#ffd6e6/#fff2f7/#f5a623`, mięta `#2f8f7a/#5fd0b5/#c8f5ea/#effdf9/#f2c14e`, lawenda `#6a4fb3/#a58ef0/#e4dcff/#f6f2ff/#f59e3b`, brzoskwinia `#c96a2b/#f5a66a/#ffe0c4/#fff4ea/#7d5a3c`, błękit `#2f6fb3/#68aef0/#d2e9ff/#f1f8ff/#f4c542`, cytryna `#a39a1f/#e8dc4f/#fff8c2/#fffde9/#e8465a`, koral `#b8413a/#f2766d/#ffd0cc/#fff0ee/#3fae6a` — kolejność dark, body, face, belly, beak); `skinColors(rzecz, RRRR-MM-DD)` → paleta skórki (`colors`), dla Mitycznego Puchu `MYTHIC_PALETTES[dzień od 1970 mod 7]` (kolejne dni zawsze różne), dla innych rodzajów `null`.
- **Oferta dnia:** `dailyOfferId(RRRR-MM-DD, posiadane, gry)` — z rzeczy w sprzedaży z gotowym wyglądem (od W4 — `isReady`), których gracz nie ma (posortowane id), `createRng("oferta:" + data).pick(…)` — ta sama na każdym telefonie; `null`, gdy gracz ma wszystko. `DAILY_DISCOUNT = 20`.
- `activePromo(portfel, nowMs)` — promocja admina, gdy `do > nowMs`. **`priceFor(rzecz, { wallet, dayKey, nowMs, games })`** → `{ cena, bazowa, rabat }`: lepszy z rabatów (oferta dnia −20% albo promocja), nigdy oba; `cena = max(1, floor(bazowa × (100 − procent) / 100))`.
- **Kod prośby:** `CODE_ALPHABET` (32 znaki bez 0/O i 1/I), `CODE_PATTERN` (= `WALLET_CODE` z SowieCloud i wzór z reguł), `generateCode(random)` → `HU-XXXX-XX`.
- **Sowie jajko-niespodzianka:** `EGG` (`cena: 399`, rodzaje Sówki, szanse `rzadki` 0,6 / `epicki` 0,35 / `legendarny` 0,05); `eggPool(posiadane)` — rzeczy Sówki do kupienia (od W4 `canBuy` — dziś 8 skórek), bez posiadanych i bez Mitycznego Puchu; `drawEgg(posiadane, random)` — rzadkość według szans spośród rzadkości obecnych w puli (gdy np. zostały tylko legendarne — wypada legendarna), potem rzecz; pusta pula → `null`.
- **Zakupy wielokrotne (zapasy, od 2026-12-01 — Analiza 7b, rozdz. 12.5):** rzecz z `powtarzalny: true` i `paczka: N` (sztuki na zakup), opcjonalnie `zapas: "<klucz>"` (wspólny zapas kilku paczek; domyślnie id rzeczy). `isRepeatable(rzecz)`, `stockKey(rzecz)`, `packSize(rzecz)` (≥ 1), `stockOf(portfel, klucz)`, `stockItems(klucz)` (paczki zapasu od najmniejszej), `STOCK_LABELS` / `stockLabel(klucz)` („Ruchy w trybie bez końca (Sowie Trójki)”; inaczej nazwa pierwszej paczki), `useStock(klucz, ile, { cloud })` → `cloud.bank.useStock`. Rzeczy: `trojki:ruchy-5` „Garść ruchów” (99, rzadki, `paczka: 5`) i `trojki:ruchy-15` „Worek ruchów” (249, epicki, `paczka: 15`) — `zapas: "trojki:ruchy"`, `wyjatek: "ruchy"` (wyjątek od „tylko wygląd”: tylko tryb bez końca), w `READY_IDS`; `farma:nasiona-kalafior` ma `paczka: 10`. Oferta dnia (`dailyOfferId`) pomija rzeczy wielokrotne (dotychczasowe oferty dni bez zmian); `ownedIds` ich nie zawiera.
- Operacje z chmurą: `buyItem(id, { cloud, dayKey, nowMs, games, use })` (nieznana → `"unknown"`, nie w sprzedaży → `"niedostepne"`, wygląd niegotowy → `"wkrotce"` (od W4), posiadana → `"owned"` (tylko rzeczy jednorazowe), potem `cloud.bank.buy` z ceną z `priceFor`; rzecz wielokrotna → `cloud.bank.buyStock({ id, price, key: stockKey, amount: packSize, use })`, a strona bez `bank.buyStock` (stara wersja z pamięci PWA) → `"offline"`), `buyEgg({ cloud, random })` (`"pusto"` albo zakup wylosowanej rzeczy za cenę jajka, wynik z `item`), `requestTopUp(pakiet, { cloud, random })` (3 czekające → `"kolejka"`, Pakiet Startowy już wzięty albo jego bonus posiadany → `"raz"`, potem `cloud.bank.requestTopUp` z nowym kodem).

### `guides-data.js` — instrukcje

Struktura przewodnika `{ id, title, summary, cards: [{ id, title, text, sprite?, gesture?, tip? }] }`; `GESTURES` (tap „Stuknij”, hold „Przytrzymaj”, swipe-up/down/left/right „Przesuń w …”, drag „Przeciągnij”); `GUIDES.swiat` — „Poznaj Sowi Świat” (7 kart: Sówka, Liście monstery, Pracu Pracu, Amic, Skaczące kózki, Humbak, Serduszka-doniczki); `validateGuide(przewodnik, { sprites })` → lista błędów (brak pól, puste karty, powtórzone id, nieznany gest, brak grafiki w katalogu); `guideFor(id)`; `GUIDE_ORDER = ["swiat", "runner", "jumper", "sowa3", "ogrody", "szklarnia", "trojki", "farma"]` (kolejność w zakładce „Jak grać”; od F9 z `farma` — przewodnik `GUIDES.farma` „Sowia Farma”, 16 kart (od 2026-12-23; od L6 — 15, od PR7 — 14, od Z4 — 13, od KU5 — 12, od R7 — 11, od P6 — 10, od K9 — 9): Cel gry, Stuknij i zrób (`tap`), Przeciągnij po grządkach (`drag`), Dzień, sen i pogoda, Dom i szklarnia (`tap`), Plecak i skrzynia (`tap`), Gołębie i dziki (`tap`), Sowiogród i ulepszenia, od K9 Kopalnia i wyprawy (`id: "kopalnia"`, grafika `kozka-tarcza-skok`, `tap`; tekst o otwarciu kopalni po pierwszej porze roku albo z Rangą 2, bramie do Lasu, Skrzyni górniczej, drogowskazie miejsc, przepędzaniu ciem, ostrzeżeniu, kopaniu i jednej wyprawie dziennie; wskazówka „Drabina na farmę w Przedsionku albo ↑ w nagłówku kończy wyprawę — łupy zostają w plecaku.”), od P6 — 10. karta Przyjaciele i prezenty (`id: "przyjaciele"`, grafika `sowa-radosc`, `tap`; rozmowa daje płatek raz dziennie, 5 płatków = kwiatek, 10 kwiatków, prezent raz dziennie, ulubione rzeczy i urodziny, listy przy 2–10 kwiatkach (od P8 — z listkiem do Sowiego Drzewka w chatce, za który rozwija się pąki pomagające w kopalni i na farmie), wędrowni goście na Placu wędrowców; wskazówka „Mapa → „Przyjaciele”: księga z kwiatkami, urodzinami i tym, co kto lubi. Tydzień bez prezentu — i płatków zaczyna ubywać; prezent zatrzyma spadek.”), od R7 Większa farma i rośliny niezwykłe (`id: "rozbudowa"`, grafika `sowa-radosc`, `tap`; tabliczka „Powiększ” między ogrodem a polem i w szklarni przy drzwiach, zamówienie u Bartka, dwa największe pola i szklarnie po zadaniu z „Oddaj”, nasiona roślin niezwykłych od Rangi 3 — świecą, migoczą, nasionka-sówki; wskazówka o torebce nasion niezwykłych u Aurory), od KU5 Kuchnia i Koszyk na drogę (`id: "kuchnia"`, grafika `sowa-radosc`, `tap`; Kuchnia z trzecią rozbudową domu, Zeszyt od Wujka, „Gotuj”, składniki z plecaka i skrzyni, jakość dania, przepisy w sklepach i na kramach, mąka i cukier, sprzedaż, prezenty i Koszyk na drogę w kopalni; wskazówka „Od Rangi 3 na tablicy ogłoszeń bywa zamówienie na danie, a przyjaciele czasem proszą o swoje ulubione.”), od Z4 Zagroda (`id: "zagroda"`, grafika `sowa-radosc`, `tap`; budowa w Stolarni przy Kuchni, sadzonki u Klementyny, cztery roślinki i ich składniki, sadzenie raz, podlewanie, zbiór i głaskanie stuknięciem, korytko i ciepła wiata, dania z dwoma bonusami, sprzedaż Heniowi; wskazówka „Kózki z tablicy ogłoszeń przy 4 kwiatkach przyjaźni przysyłają swoje rodzinne przepisy — gdy stoi Zagroda.”), od PR7 Pralnia pod Bąbelkiem (`id: "pralnia"`, grafika `sowa-radosc`, `tap`; list Wujka od Rangi 2, odnowienie w Stolarni, kosze rano, „Dalej”: sortowanie do trzech koszyków, balia albo pralka, sznurek (w deszcz i śnieg nie schnie — do suszarki albo czekać na pogodę) albo suszarka, prasowanie, wydanie, wózek Bartka, gwiazdki i Dziupaki, ulepszenia w Warsztacie, Stolarni i Kuźni; wskazówka „Dzień po festynie gospodarz przynosi Wielkie pranie — 8 obrusów za podwójną zapłatę.”), od L6 Las za farmą (`id: "las"`, grafika `pracu-telefon`, `tap`; list Wujka 3. dnia, brama do Lasu i kopalnia na pierwszej polanie, chochliki Pracu Pracu i „Hu-hu! Jestem na urlopie!”, strażnicy i stos zaległych maili (3 stuknięcia — polana na zawsze), runo w każdej porze roku (stuknięcie albo przeciągnięcie), żołędzie w korytku, latarenka i Album ciem, leśne przysmaki z listów Wujka; wskazówka „W Trybie Przytulnym w Lesie nie ma chochlików — polany otwierają się same, jedna co rano.”), od 2026-12-23 Przychodnia „Anty-Bul” (`id: "przychodnia"`, grafika `sowa-radosc`, `tap`; list Wujka od 10. dnia i Rangi 1, sześciu lekarzy, pacjent co kilka dni: składniki → czasem druga opinia Niekcieja → lekarstwo, nagrody i pieczątka, zabieg dnia za Dziupaki albo pieczątkę; wskazówka „Zabieg działa do końca dnia, więc najlepiej wziąć go rano…”) — wcześniej `SowiaFarma/guide.js`, usunięty; menu pauzy Farmy bierze `guideFor("farma")`; od M5 z `trojki` — przewodnik `GUIDES.trojki` „Sowie Trójki”, 7 kart: Cel gry, Ruch (gest `swipe-right`), Moce (gest `tap`), Pracu Pracu i Amic, Jajka i gniazda, Sówka i Sowia pomoc (gest `tap`), Gwiazdki i Humbaczy Finał — treść w `SowieTrojki/docs/Documentation.md`).

Przewodnik **`sowa3`** to od E5f **Sowie Tory** (w E5e był osobnym przewodnikiem `sowietory` poza `GUIDE_ORDER`, a `sowa3` opisywał dawną Sowa3 — 5 kart): tytuł „Sowie Tory”, opis „Sowa biegnie w głąb ekranu po trzech torach przez sklep Biedronka, festiwal roślin, blokowisko PRL i stację Amic. Na mecie każdej planszy wskakuje do basenu i zmienia się w humbaka.”; 8 kart: „Cel gry” (`sowa-bieg-2`, wskazówka: plansza ok. 75 s), „Zmiana toru” (`swipe-left`, `amic-dystrybutor`, cysterna), „Skok” (`swipe-up`, `pracu-teczka`, łuk liści), „Ślizg” (`swipe-down`, `pracu-dymek`, szybkie lądowanie), „Dziki na blokowisku” (`amic-barierka`, unik +30 pkt), „Kózki i Gorączka” (`kozka-turbo-skok`, serduszko-doniczka), „Basen i Humbacze Tory” (`humbak`, gwiazdki), „Tryb Nieskończony” (`lisc-teczowy`). Okno „Jak grać?” Sowich Torów ma przycisk „Zagraj samouczek”.

Przewodnik **`ogrody`** to od E7e nowa odsłona **Sowich Ogrodów** (w E7d2–E7d3 był osobnym przewodnikiem `ogrod` poza `GUIDE_ORDER`, a `ogrody` opisywał dawną grę — 5 kart): tytuł „Sowie Ogrody”, opis o sowie ogrodniczce od parapetu aż po Ogród post-apo (od uwagi K22, 2026-12-29; od uwagi K8, 2026-12-24 — „…aż po Sowi gaj”; od uwagi O9, 2026-11-15 — „…aż po Drzewo świata”; od uwagi O3, 2026-11-01 — „…aż po Księżycowy ogród”, wcześniej „od parapetu po arboretum”); 7 kart: „Cel gry” (`sowa-stoi`, tekst o 33 rozdziałach — od Parapetu przez Szklarnię i Księżycowy ogród, krainy fantazji (Smocza dolina, Drzewo świata) po dalekie krainy: Podwodny ogród, Dolinę dinozaurów, Kosmiczny ogród, Sowi gaj i Ogród post-apo — do uwagi K22 o 32, do uwagi K8 o 22, do uwagi O9 o 14, wskazówka: rozdział otwiera nowe rośliny — każda wygląda inaczej — i ulepszenia, a tło ukończonego rozdziału wybierzesz w Kolekcji), „Liście” (`tap`, `lisc-zielony`), „Rośliny i kamienie milowe” (`lisc-zloty`; od uwagi O8, 2026-11-11, wskazówka: wszystkie rośliny stoją w jednej linii — przesuń ją palcem w bok albo strzałkami po bokach ogrodu), „Konewka i Plusk-o-metr” (`plusk`), „Pracu Pracu i Amic” (`pracu-telefon`, wskazówka: Tryb samolotowy i Kozi kurier), „Złota kózka i Zatoka Humbaka” (`kozka-sprezynka`), „Wielkie Przesadzanie” (`sowa-mruga`, nasiona na stałe ulepszenia w sześciu gałęziach drzewka — od uwagi O12 także Magia i Przyjaciele —, offline do 4 h). Okno „Jak grać?” podglądu ma przycisk „Zagraj samouczek”.

Przewodnik **`szklarnia`** to od E8e **Łącz i Hoduj** (w E8d1–E8d3 był osobnym przewodnikiem `lacz` poza `GUIDE_ORDER`, a `szklarnia` opisywał dawną Sowią Szklarnię — 5 kart): tytuł „Łącz i Hoduj”, opis o spokojnej grze logicznej na półkach szklarni; 7 kart: „Łączenie” (`swipe-right`, `lisc-zielony`), „Sowia doniczka i kompost” (`tap`, `lisc-zloty`), „Łańcuchy i hybrydy” (`lisc-teczowy`; od P5: 7 poziomów — 5. złoty, 6. diamentowy, 7. tęczowy, krzyżowanie złotych; wskazówka o Storczyku, Słoneczniku, Truskawce, Lotosie i Baobabie), „Zamówienia i pomieszczenia” (`sowa-radosc`; od P5: 16 pomieszczeń i Kram ogrodnika za liście), „Pracu Pracu i Amic” (`pracu-telefon`), „Kózki-pomocnice” (`kozka-sprezynka`), „Basen Humbaka” (`humbak`, od P5 „złota roślina robi plusk”; wskazówka: gwiazdki i kózki z basenu trafiają do szklarni). Otwiera go okno pomieszczeń gry („Jak grać?”), z przyciskiem „Zagraj samouczek”.

Przewodnik **`jumper`** to od E6f **Sowa w Chmurach** (w E6e był osobnym przewodnikiem `chmury` poza `GUIDE_ORDER`, a `jumper` opisywał dawną SowaJumper — 5 kart): tytuł „Sowa w Chmurach”, opis „Sowa wspina się coraz wyżej — sama odbija się od gałązek, a Ty prowadzisz ją w bok. Od ogródka przez blok, chmury, zorzę i kosmos aż po krainy z mitologii świata i Sowie Zaświaty.” (od uwagi C2, 2026-11-01); 7 kart: „Cel gry” (`sowa-skok`, wskazówka: strefy z wysokościami — od 1900 m co 400 m nowa kraina, aż do Sowich Zaświatów na 5100 m), „Sterowanie” (`swipe-right`, `sowa-szybuje`, kciuk nisko i przechylanie), „Platformy” (`lisc-zielony`, zawsze da się dolecieć), „Pracu Pracu i Amic” (`pracu-dymek`, pomarańczowy znacznik kanistra), „Kózki i Gorączka” (`kozka-turbo-skok`, serduszko-doniczka), „Niebiański Ocean” (`humbak`, wybicie po oceanie), „Upadek” (`kozka-sprezynka-skok`, poziomy Chill / Chaos). Okno „Jak grać?” Sowy w Chmurach ma przycisk „Zagraj samouczek”.

Przewodnik **`runner`** to od E4f **Sowia Ucieczka** (w E4a–E4e był osobnym przewodnikiem `ucieczka`, a `runner` opisywał dawny SowaRunner): tytuł „Sowia Ucieczka”, opis „Sówka ucieka przed Chmurą Pracu przez coraz bardziej zwariowane okolice. Skacz, szybuj i ślizgaj się, zbieraj liście monstery i nie daj się dogonić.”; 6 kart: „Cel gry” (Chmura Pracu, wskazówka: 400 m bez trafienia), „Skok” (`tap`), „Szybowanie” (`hold`), „Ślizg” (`swipe-down`), „Pracu i Amic” (rodziny przeszkód, znak „!”), „Kózki i humbak” (grafika `kozka-magnes-skok`: 5 kózek, Plusk-o-metr — 150 liści albo 3 bąbelki, 20 s rejsu, potem przerwa humbaka 💤; wskazówka o zadaniach biegu i Sowim mnożniku). Okno „Jak grać?” na ekranie tytułowym Sowiej Ucieczki ma też przycisk „Zagraj samouczek”; menu pauzy gry pokazuje ten sam przewodnik.

Przewodnik **`pupil`** (2026-12-29) — **Sowi Pupil**: 8 kart — Cel gry (`pupil-koza`, gest `tap`), Cztery ikonki u góry (`pupil-sowa`), Karmienie (`tap`, `pupil-karma`), Głaskanie, mycie i sen (`drag`, `pupil-humbak`), Zabawy i Guziki (`pupil-sowa`), Dorastanie (`pupil-dorastanie`), Kramik (`tap`, `pupil-kramik`), Gdy Cię nie ma (`pupil-koza`). Jest w `GUIDE_ORDER` po `farma`.

Przewodnik **`fiolki`** (2026-12-29) — **Sowie Fiolki**, nagroda za event Sowa Alchemik: 6 kart — Cel gry (`fiolki-gotowa`), Przelewanie (gest `tap`, `fiolki-przelewanie`), Cofnij i Podpowiedź (`sowa-stoi`), Pięć poziomów i Własna mieszanka (`fiolki-mieszanka`), Wzorki na kolorach (`sowa-radosc`). Nie ma go w `GUIDE_ORDER` — zakładka „Jak grać” nie zdradza gry przed zdobyciem.

Od E3 do E8e w pliku były też przewodniki **dawnych gier** (treść przeniesiona z `shared/game-guides.js`); każda podmiana (E4f–E8e) zastąpiła przewodnik gry przewodnikiem nowej wersji pod tym samym kluczem, więc dziś wszystkie przewodniki z `GUIDE_ORDER` opisują przebudowane gry.

## Sowia Dziupla (`shared/dziupla/`, Analiza 7 — od etapu D1)

Nowy ekran główny SowieGry (Analiza 7) budowany razem z Wypluffkami (Analiza 7b). Etap D1 to dane i zasady (czyste
moduły ES, `shared/dziupla/package.json` z `"type": "module"`); pokój, tablica z grami, Szafa i Dekorator — kolejne
etapy. Do przełączenia (D7) obecne menu zostaje ekranem startowym.

### `items.js` — miejsca i ozdoby

- `DZIUPLA_VERSION = 1`.
- **`SLOTS`** — miejsca w pokoju `{ id, label, default, empty }`: `wyglad` (Jasne drewno, bez „pusto”), `okno` (Łąka),
  `sufit` (Żarówka), `obrazek` (zdjęcie Galerii, domyślnie `owl-01`, `photo: true`), `ramka` (Drewniana), `tablica`
  (Korek), `pinezki` (Kolorowe), `doniczki` (Gliniane — wygląd doniczek na półce), `szafa` (Drewniana), `miejsce`
  (Poduszka — gdzie siedzi Sówka), `dywan` (Różowy), `roslina` (duża roślina — Monstera w donicy), `zabawka` (brak).
  `empty: true` — wolno wybrać „pusto” (`null`). Względem Analizy 7 (rozdz. 9 — „zdjęcie|ramka”, „korek|serduszka”)
  obrazek i ramka oraz tablica i pinezki to osobne miejsca. `slotById(id)`.
- **`SHELF`** — półka z roślinkami z gier: `base: 3`, `max: 5`, `extra` — `polka-4` (warunek `[["level", 5]]` albo
  Wypluffki `dziupla:polka-4`), `polka-5` (`[["ogrodyChapters", 14]]` albo `dziupla:polka-5`); `default` —
  `{ "polka-1": "ogrody:monstera" }`.
- **`FREE_DECOR`** — ozdoby za granie i piórka (Analiza 7, Załącznik A), identyfikator „miejsce:nazwa”: `start: true`
  (od początku), `goals` (warunki w formacie zdjęć Galerii — liczniki Sowiej Akademii: `level`, `achievements`,
  `jumperHeight`, `whaleRides`, `ogrodyChapters`, `szklarniaRooms`, `sowa3Finishes`, `trojkiLevels`, `trojkiOwlets`,
  `leaves`, `goatsCaught`, `ogrodyLeaves`) z opisem `text`, `feathers` (cena w piórkach: Ramka kwiatowa 40, Pinezki
  serduszka 20 i gwiazdki 30, Szafa w kwiatki 30, Storczykowa 100 — także za granie). Wygląd dziupli: Jasne drewno,
  Brzozowa (poziom 3), Wiśniowa (9 rozdziałów Ogrodów), Zimowa (1000 m), Morska (10 humbaków), Nocna (1900 m),
  Szklarniana (10 pomieszczeń), Storczykowa (21 rozdziałów albo 100 piórek), Drzewo świata (22 rozdziały — od uwagi K8 bez słowa „wszystkie”, bo rozdziałów jest więcej (od K22 — 33); próg bez zmian). Okno:
  Łąka, Automatyczny, Ocean (3 humbaki), Chmury (500 m), Nocne niebo (1500 m), Miasto (kampania Torów), Ogród
  (6 rozdziałów), Staw (rozdział „Staw Humbaka” Trójek — 30 poziomów), od F9 Farma (`farmaDays` 29 — „Dotrwaj do lata
  w Sowiej Farmie”; do 2026-12-02 — 15). Od F9 także Lampa-dynia `sufit:dynia` (`farmaDays` 57; wcześniej 29), dywan „W marchewki” `dywan:marchewki`
  (`farmaHarvest` 200) i Pluszowy warchlak `zabawka:warchlak` (`farmaShooed` 20), od K9 okno „Kopalnia” `okno:kopalnia`
  (`farmaMineDepth` 10 — „Zejdź na 10. poziom kopalni w Sowiej Farmie”), Lampa-kryształ `sufit:krysztal` (`farmaBosses` 3)
  i Hełm-garnek `zabawka:helm-garnek` (`farmaMineRuns` 10), od P6 „Zawieszka z dzwoneczkami kózek” `sufit:dzwoneczki`
  (`farmaBells` 1 — „Zaprzyjaźnij się z kózką na 10 kwiatków w Sowiej Farmie”) — bez rysunków do etapu D5
  („Wkrótce”). Sufit, ramki, tablica, pinezki, szafa, miejsce Sówki, dywan, duża roślina i zabawki — jak w kodzie
  (Analiza 7, Załącznik A; liczby do strojenia).
- **`PREMIUM_DECOR`** — ozdoby za Wypluffki: rzeczy `dziupla:*` z katalogu Wypluffków poza miejscami półki
  (`{ id, slot, label, premium: id, text }`); identyfikator w zapisie = identyfikator z katalogu Wypluffków.
- **Ozdoby z Sowich Eventów** (od 2026-12-30): `nagroda(id, nazwa, opis)` → `{ id, slot, label, nagroda: "ozdoba:<id>", text }`:
  `sufit:duszki` „Lampka z duszkami” i od 2026-12-31 `zabawka:zlota-k20` „Złota k20” (rozdz. „Złota k20 i rzut dnia”) oraz
  `miejsce:kapec` „Kapeć Kapciulhu” (nagroda za dodatek do „Krytycznego Hu-hu”). Nie mają ceny
  ani warunku: gracz ma je, gdy jest `profil.eventy.nagrody["ozdoba:<id>"]`.
- `DECOR` (wszystkie), `decorById(id)`, `decorForSlot(miejsce)`.

### `state.js` — zapis, odblokowania, półka

- **Zapis** w profilu: `profil.dziupla = { version: 1, placed: { miejsce → id | null, "polka-1…5" → roślinka },
seen: { "miejsce:ozdoba" → czas } }` — jedno nowe pole najwyższego poziomu (profil ma ich ≤ 30 — test), reguły
  Firestore bez zmian. `defaultDziupla()`; `normalizeDziupla(raw)` — brak albo uszkodzone → domyślne, `placed` tylko
  tekst albo `null`, `seen` tylko liczby, nieznane miejsca, ozdoby i pola zostają (nic nie ginie).
- **`unlockContext({ profile, wallet })`** → `{ academy: normalizeAcademy(profil.academy), feathers: Set ozdób
kupionych za piórka (klucze „decor:<id>” z `profil.shop.purchases`—`decorPurchaseKey(id)`), premium:
ownedIds(portfel, profil), nagrody: Set wszystkich kluczy z profil.eventy.nagrody, photos: Set odblokowanych zdjęć Galerii, records:
profil.records }`.
- `goalProgress(goals, kontekst)` — `achievementProgress` z Akademii (`{ done, share, goals }`); `isUnlocked(ozdoba,
kontekst)` — od początku, premium tylko z portfela, nagroda eventu tylko z profilu, warunek spełniony albo kupiona za piórka.
- `shelfSlots(kontekst)` — 3 + dodatkowe miejsca (warunek albo Wypluffki), najwyżej 5.
- **`shelfPlants(kontekst)`** — wszystkie roślinki na półkę `{ id, game, label, available, text }`: 65 gatunków (od uwagi K22, 2026-12-29; od K8, 2026-12-24, 63; wcześniej 43) Sowich
  Ogrodów (`ogrody:<id>`, z `SowieOgrody/ogrod/config.js` — dostępny, gdy indeks rozdziału ≤ `ogrodyChapters`),
  Łącz i Hoduj — 9 łańcuchów doniczki × poziomy `LACZ_LEVELS` 4–7 (`lacz:<łańcuch>:<poziom>`, nazwy poziomów z
  `CHAINS`; łańcuch odblokowany, gdy `records.szklarnia.merges ≥ unlock` z `POT.chains`; poziomy 5–7, gdy
  `szklarniaBest` ≥ poziom), Sowie Trójki — `TROJKI_PLANTS` (`trojki:truskawka` po pierwszej wygranej,
  `trojki:storczyk` po 15 poziomach), od F9 Sowia Farma — `FARMA_PLANTS` (`farma:rzodkiewka` — `farmaHarvest` 1,
  `farma:truskawka` „Truskawka z Farmy” — `farmaHarvest` 50, `farma:slonecznik` — `farmaSpecies` 10, `farma:lawenda` —
  `farmaRank` 3, `farma:sowiSlonecznik` „Sowi słonecznik” — `farmaSpecies` 25); razem 108 roślinek (od uwagi K22, 2026-12-29; od K8, 2026-12-24, 106; wcześniej 86). Rysunek roślinki
  Farmy (`plants.js`, `plantLook` → `{ kind: "farma", plant }` z `SowiaFarma/data/plants.js`): `paintPlant` z
  `SowiaFarma/render/crops.js` — dojrzała roślina (etap 4), kafelek `FARMA_TILE = 50` × skala, linia ziemi 2 × skala
  pod górną krawędzią doniczki (mieści się w `PLANT_EXTENT`).
- **`resolvePlaced(dziupla, kontekst)`** — co stoi w pokoju: wybrana ozdoba musi istnieć, być z tego miejsca
  i odblokowana, inaczej domyślna (zapis się nie zmienia); `null` tylko w miejscu z `empty`; obrazek — odblokowane
  zdjęcie; półka — tylko dostępne miejsca i dostępne roślinki (reszta `null`).
- `placeDecor(profil, miejsce, id)` — zmiana jednego miejsca (do `updateProfile`; zapis klucz po kluczu), nieznane
  miejsce odrzucone; `markSeen(profil, klucz, czas)` — „Nowe!” obejrzane.

### Podgląd `dziupla.html` (etap D2) i „Doładuj Wypluffki” (etap W3)

Od 2026-11-29 Dziupla jest **ekranem startowym** — plik `index.html` (przeniesiony `git mv` z `dziupla.html`;
do tego dnia osobna strona podglądu `dziupla.html` z przyciskiem „Wypróbuj Sowią Dziuplę” w menu, Sowa → Ustawienia).
Dawne menu z zakładkami jest pod `menu.html`; adres `dziupla.html` nie istnieje (bez strony przekierowania — jak przy
zadaniu 9.5). W trybie demo `index.html` przekierowuje do `demo.html` (`shared/sowie-cloud.js`) — Dziupli w demo nie
ma (decyzja właściciela). Nagłówek rozdziału i opis niżej zachowują nazwy etapów D2/W3.

- **`index.html`** (do 2026-11-29 `dziupla.html`) — `<head>` od 2026-11-29 jak każda strona PWA: `theme-color`
  `#e0b47c`, opis „SowieGry — Sowia Dziupla: osiem gier z Sówką na tablicy korkowej, Szafa i Sowi Butik.” (do F9 —
  „sześć gier”), manifest, ikony (`icon.svg`, `apple-touch-icon`), `mobile-web-app-capable`,
  `apple-mobile-web-app-capable`, `apple-mobile-web-app-title` „SowieGry”, tytuł „SowieGry”, skrypt `shared/pwa.js` po
  `password-gate.js`; `<body class="dziupla" data-sowie-menu data-dziupla>` (atrybut `data-sowie-menu` tworzy na stronie
  Sowią Akademię); style `shared/cute-ui.css`, `shared/world/tokens.css`, `shared/ui/ui.css`,
  `shared/dziupla/dziupla.css`; skrypty jak w menu (`config/firebase-config.js`, `sowie-platform.js`, `sowie-cloud.js`,
  `password-gate.js`, `owl-gallery.js` z `defer`) i moduł `shared/dziupla/main.js`. Układ `div.dz-app` (siatka 5
  wierszy): `header.dz-top` (logo, pigułka piórek `[data-dz-feathers]` — rysowane piórko `span[data-dz-feather-icon]`
  (`main.js`: `uiIcon("piorko", { inline: true })` z `butik-icons.js`; do zadania 6.12 emoji 🪶) i liczba, pigułka
  Wypluffków `span.dz-pill-wypluffki [data-dz-wallet][data-vip]` — od W4 dwa przyciski:
  `button.dz-pill-main[data-dz-wypluffki]` z ikonką i saldem `[data-dz-saldo]` (→ Sowi Butik) i zielony „+”
  `button.dz-plus[data-dz-topup]` (→ Doładuj; w D2–W3 cała pigułka była jednym przyciskiem „Doładuj”), ustawienia
  `[data-dz-more]`), `section.dz-wall` (lampa `[data-dz-ceiling]`, obrazek `[data-dz-picture]` → Galeria, półka
  `[data-dz-shelf]` z miejscami `[data-dz-shelf-slots]` i deską `[data-dz-shelf-board]`, okno `[data-dz-window]`),
  `section.dz-board` (tablica korkowa; przewija się tylko `[data-dz-board]`: karteczka zadań `[data-dz-tasks]`, karty
  gier `[data-dz-cards]`, od W4 ulotka oferty dnia `button.dz-flyer[data-dz-flyer]` (ukryta bez oferty), karta
  instalacji `[data-dz-install]`), `section.dz-floor` (dywan, szafa `button.dz-wardrobe[data-dz-wardrobe]` — od D3
  otwiera Szafę (wcześniej odnośnik `index.html#sowa`, do 2026-11-29 nazwa pliku menu), Wypluffkomat
  `[data-dz-vending]`, poduszka i Sówka `[data-dz-owl]` z płótnem, dymek `[data-dz-bubble]`, duża roślina
  `[data-dz-plant]`, od 2026-12-31 zabawka `button.dz-toy[data-dz-toy]`, ukryta, dopóki nie ma rysunku), `nav.dz-nav` (Gry, Szafa — od D3 przycisk `[data-dz-nav="szafa"]` otwierający Szafę, Dekoruj,
  Galeria → `menu.html#galeria` (do 2026-11-29 `index.html#galeria`), Więcej); obrazek na ścianie → `menu.html#galeria`.
- **`main.js`** — ikony (`ICONS` i `NAV_ICONS`), komunikaty `window.SowieNotifications`, dźwięk (`klik`, `hu-hu`,
  `zakup`, `rekord` jak w menu), atlas postaci (`linkSpecies` — gatunek z Butiku). `renderRoom()` — `resolvePlaced(
profil.dziupla, unlockContext({ profile, wallet }))`: lampa, okno, szafa, Wypluffkomat, poduszka, dywan (rysunki
  z `art.js`), obrazek (miniatura `SowieOwlGallery.thumbUrl(zdjęcie, 400)`), półka — tyle miejsc, ile `shelfSlots`,
  każde `div.dz-slot` (`data-slot`, `data-plant`, puste `is-empty` z „+”) z płótnem. Roślinki na półce i duża roślina
  (`BIG_PLANTS`: Monstera, Sowi storczyk) — `drawPotPlant` z `plants.js` na płótnie, którego **dół = górna krawędź
  deski**, doniczka rysowana z `bottom` = wysokość płótna (uwaga D1a — nic nie „lewituje”); od 2026-11-29 skala
  `fitPlantScale(szerokość, wysokość płótna)`, a płótno na półce jest szersze od miejsca i wyższe (CSS niżej) — liście
  nie są ucinane. Hak testów: `shelf()[i].touchesEdge` i `plantTouchesEdge()` — `canvasTouchesEdge(płótno)` sprawdza
  nieprzezroczyste piksele w skrajnych kolumnach i górnym wierszu. Tablica — `renderGameCards`
  z `shared/menu/games.js` (te same karty co w menu, bez krętej ścieżki), `drawCardArt` tylko dla widocznych kart
  (`IntersectionObserver` z korzeniem tablicy), „?” → okno „Jak grać” (`renderGuide`). Sówka (`createOwlAnimator`,
  `drawOwl` w stroju z Garderoby) — stuknięcie: podskok, radość, „hu-hu” i kolejne powitanie (`GREETINGS`). Piórka
  z `SowieAcademy.snapshot().feathers`, saldo z `cloud.bank.onWallet` („–”, gdy portfel nieznany). W D2–W3 „+”
  i Wypluffkomat otwierały `openTopUp`; od W4 — rozdział „Szafa i Sowi Butik” niżej. „Dekoruj” — okno „Dekorator
  Dziupli” (w D2–D7a zapowiedź „wkrótce”; od D4 Dekorator — rozdział „Dekorator Dziupli” niżej), „Więcej” i ustawienia — okno z listą (od W4: przyciski `[data-more="shop"]` „Sowi
  Butik” i `[data-more="wardrobe"]` „Szafa”, potem odnośniki do zwykłego menu: Akademia i Rekordy, Jak grać,
  Ustawienia, „Dawne menu z zakładkami” (`menu.html`; do 2026-11-29 „Wróć do zwykłego menu”)). Pętla `createLoop` 30 kl./s: Sówka, widoczne karty, roślinki co trzecią klatkę; przy ograniczeniu ruchu
  jedna nieruchoma klatka. Hak `window.SowiaDziupla` (`placed`, `shelf` — geometria płócien i doniczek, `board`,
  `atlas`, `frames`, `animating`, `topUp`; od W4 także `shop(opcje)`, `wardrobe(zakładka)`, `store`).
- **`art.js`** — rysunki SVG jako tekst (bez dodatkowych pobrań): `WYPLUFFKA_SVG` (ikonka Wypluffki — puchata kulka
  z błyskiem i złotą gwiazdką), `windowSvg` (okrągłe okno z widokiem „Łąka”), `ceilingSvg(id)` (lampa: `CEILINGS` — żarówka i słoik z czterema duszkami `sufit:duszki`; bez rysunku — żarówka), `wardrobeSvg`
  (szafa z serduszkami), `vendingSvg` (Wypluffkomat — automat z kulkami), `cushionSvg`, `rugSvg`, od 2026-12-31 `toySvg(id, wynik)` (Złota k20), `NAV_ICONS`
  (`brush`, `more`). To rysunki ozdób domyślnych; pozostałe ozdoby — etap D5 (najpierw obrazek do akceptacji).
  Przez chwilę (K9, 2026-12-06) także `PACKA_SVG` — ikonka Packi na muchy w Sowim Butiku; jeszcze tego samego dnia
  przeniesiona do `butik-icons.js` (`ITEMS["farma:packa"]`) razem ze wszystkimi ikonkami Butiku — rozdz. „Ikonki Sowiego
  Butiku”.
- **`plants.js`** — `POT` (26 × 20 jednostek, jak w Sowich Ogrodach), od 2026-11-29 `PLANT_EXTENT = { side: 48, top:
106 }` (zasięg roślinki z doniczką w jednostkach skali — zmierzony dla wszystkich wtedy 81 roślinek półki w etapie 5
  z kołysaniem: najszersza Strelicja 45/44 od środka doniczki, najwyższa Palma 101 nad dnem; z zapasem — 20 roślin
  z uwagi K8 (2026-12-24) też się mieści: najszersza Kometnik 44, najwyższa Sowie drzewo 101) i
  `fitPlantScale(szerokość, wysokość)` = `min(szer / (2 × side), wys / top)` — skala, przy której każda roślinka mieści
  się w płótnie w całości (uwaga właściciela z 2026-11-29: liście były ucięte krawędzią płótna — wcześniej skala
  `min(szer / 34, wys / 74)` na półce i `min(szer / 30, wys / 70)` na podłodze), `plantLook(id)` (Ogrody — gatunek z
  `SowieOgrody/ogrod/config.js`; Łącz i Hoduj i Trójki — liście w kolorze rośliny z kwiatkiem: złotym, diamentowym albo
  tęczowym od poziomu 5), `drawPotPlant(context, shapes, id, { x, bottom, scale, stage, time, pot })` — doniczka
  (trapez z cieniem brzegu, kolor z ozdoby „Doniczki”) **stoi dolną krawędzią na `bottom`**, roślina z
  `createPlantShapes` nad doniczką (Ogrody) albo liście; zwraca `{ top, bottom }`; `plantShapesFor(context)` — rysunki
  roślin Sowich Ogrodów związane z płótnem (Dziupla i Dekorator tworzą je raz na płótno). Od audytu A1d bez
  nieużywanego `gardenChapterName` (nazwę rozdziału Ogrodów liczy `state.js`).
- **`dziupla.css`** — zmienne `--dz-wall` `clamp(84px, 15dvh, 124px)` i `--dz-floor` `clamp(112px, 21dvh, 168px)`,
  siatka `grid-template-columns: minmax(0, 1fr)` (nic nie rozpycha strony w bok); motyw „Jasne drewno” (słoje —
  `repeating-radial-gradient`); pigułki z obramowaniem, „+” pulsuje (`dz-pulse`, bez ruchu przy ograniczeniu ruchu; od W4
  świecącą obwódką `box-shadow` 0 → 5 px `rgba(63,174,106,…)`, a nie powiększaniem `scale(1.12)` — przycisk stoi
  w miejscu, łatwo go trafić palcem);
  tablica: rama 8 px `#a8743f`, korek `#c99a63` w kropki, karty jak przypięte zdjęcia (biała ramka, przechylenie
  ±1,2°, pinezka `::before` w 6 kolorach), rekord na żółtej karteczce w rogu (bez rekordu — bez karteczki), „Jak grać?”
  jako „?”; płótno roślinki na półce `.dz-slot canvas` (od 2026-11-29): wyśrodkowane (`left: 50%`,
  `translateX(-50%)`), `bottom: 0`, szerokość 170% i wysokość 145% miejsca, `pointer-events: none` — sąsiednie
  roślinki mogą lekko na siebie zachodzić; duża roślina `.dz-plant` — `right: 0`, `bottom: 8px`, 0,86 × 0,92
  `--dz-floor`, `pointer-events: none` (wcześniej 0,5 × 0,86 i `right: 6px`); podłoga z elementami w procentach wysokości `--dz-floor`; dolny pasek 5 kolumn (min. 52 px); do 360 px
  szerokości mniejsze logo i pigułki; telefon poziomo — dziupla po lewej, tablica po prawej na całą wysokość.
- **`doladuj.js`** (Analiza 7b, rozdz. 7 — W3) — `openTopUp({ cloud, sound, cosmetic, trigger, onClose })`: pełny
  ekran `div.dz-topup` (`role="dialog"`, ✕ zamyka; Escape — od W4 przez wspólny stos `onEscape` z `sheet.js`, więc
  zamyka tylko Doładuj otwarte nad Butikiem; `onClose()` po zamknięciu — Butik się odświeża): (1) **pakiety** — saldo, karty `[data-pack]` z naklejkami,
  kwotą, gratisem i „ceną” w hu-hu (Pakiet Startowy znika, gdy już wzięty albo jego bonus jest w portfelu), kolejka
  czekających próśb „(N/3)”, „Regulamin Sowiego Banku” (`REGULAMIN` — „§3 Kozi Admin ma zawsze rację.”); (2) **metoda
  płatności** — `METHODS`: tylko „Hu-hu na kozę”, karta i BLIK wyszarzone z napisem „Banki nie akceptują wypluffków”,
  „Szyszki — wkrótce”; (3) **„Przetwarzanie płatności…”** — wirująca sówka (`uiIcon("sowa")`, od 2026-12-06 zamiast 🦉) i napisy `PROCESSING` co 650 ms (stuknięcie
  pomija), w tym czasie `requestTopUp` z `wypluffki.js`; odmowa → `TOPUP_REASONS` (np. „Sowi Bank przetwarza Twoje
  poprzednie hu-hu. Koza musi odpocząć.”); (4) **dowód wpłaty** `[data-topup-proof]` (`data-scene`) — obrazek
  `sceneSvg(sceneFor(kwota), url, { cosmetic })` (pliki warstw z `sceneFiles(cosmetic)` — części sowy, koza w dwóch
  pozach, humbak i strój z Garderoby; warstwy w kolorach gatunku gracza — `partUrl` pobiera SVG,
  `recolorOwl`, data URL — strój z Garderoby, dorysowany otwarty dziobek; wariant cichy: „Hu Hu”, skrzydła w dół,
  koza mruga; głośny: „HU HU!”, skrzydła poziomo, fale, koza podskakuje; z humbakiem: zatoka, mokra koza), dane
  (pakiet, kwota, zapłacono, kod `[data-topup-code]`, data, status „czeka na Koziego Admina” z rysowaną klepsydrą (`uiIcon("klepsydra", { inline: true })`) albo bez internetu
  „zapisze się po powrocie internetu”), „Zrób zrzut ekranu i wyślij go Koziemu Adminowi” z rysowanym aparatem (`uiIcon("aparat", { inline: true })`), „Udostępnij obrazek”
  (`proofSvg` — cały dowód 600 × 760 → płótno 1200 × 1520 → PNG → `navigator.share` z plikiem, bez obsługi —
  pobranie pliku `sowi-bank-<kod>.png`) i „Gotowe”; dźwięk „hu-hu”. Cały dowód mieści się na ekranie 320 × 568.

### Szafa i Sowi Butik (etapy D3 i W4, 2026-11-29)

Jeden sklep z dwiema walutami (Analiza 7b, rozdz. 5) i Szafa (Analiza 7, rozdz. 5) — **jedna logika** kafelków,
zakupu i zakładania (`createStore` w `butik.js`). Każda rzecz ma dokładnie jedną walutę: piórka (gatunki, stroje
z Garderoby, dłuższe kózki — `shared/meta/shop.js`, bez zmian zasad) albo Wypluffki (katalog `wypluffki.js`, zapis
w banku). Wszystko to tylko wygląd; rzeczy bez gotowej grafiki mają naklejkę „Wkrótce” i nie da się ich kupić.
Parodia bez natręctwa — żadnych okienek w grach, Butik otwiera tylko gracz.

- **`sheet.js`** — `openSheet({ title, name, className, trigger, onClose })` → `{ root, body, close(), closed() }`:
  `div.dz-overlay[data-sheet=<name>]` (`role="dialog"`, `aria-modal`, tytuł `h2` w `header.dz-topup-head`, ✕
  `[data-sheet-close]`, wnętrze `div.dz-sheet-body[data-sheet-body]`; wygląd jak Doładuj — klasy `dz-topup-*`), po
  zamknięciu fokus wraca na `trigger`. `onEscape(close)` — wspólny stos: jeden nasłuch `keydown` na dokumencie,
  Escape zamyka tylko ostatnio otwarty arkusz (Butik → Doładuj); zwraca funkcję wyrejestrowującą.
- **`butik.js`**:
  - stałe: `SHOP_TABS` (Sówka, Dziupla, Gry, Wypluffki), `SHOP_FILTERS` (Wszystko, Za piórka — z rysowanym piórkiem, pole `icon: "piorko"`, Premium),
    `SECTIONS` — działy `{ id, tab, wardrobe, label }`: `gatunki`, `skorki`, `stroje`, `kostiumy`, `slady`, `glosy`,
    `tance` (zakładka Sówka; w Szafie — zakładki `gatunki`, `skorki`, `stroje` (stroje i kostiumy), `slad`, `glos`,
    `taniec`), `ozdoby`, `polka` (Dziupla), `kozki`, `trojki`, `farma`, od 2026-12-03 `kopalnia` „Sowia Farma · Kopalnia” (Gry; rzeczy z polem `section` katalogu trafiają na swoją półkę — `entry.section`, inaczej półka z rodzaju rzeczy; ); ikonki kafelków — od 2026-12-06 rysunki SVG `shopIcon(id, slot)` z `butik-icons.js` (rozdz. „Ikonki Sowiego
    Butiku”; do 2026-12-06 emoji z map `ICONS` i `SLOT_ICONS`, usuniętych), `tileArt` wstawia je do `.dz-tile-icon`; `BUY_REASONS`
    (komunikaty odmów, np. `offline` „Sowi Bank jest offline — spróbuj, gdy wróci zasięg.” (do 2026-12-06 z 📶), `brak-portfela`
    „…Poproś Koziego Admina o założenie konta.”, `wkrotce`); `KANTOR` („Kantor Sowiego Banku: Wypluffki → piórka —
    nieczynne. Piórka → Wypluffki — nieczynne. Sowa ma zasady.”); `HISTORY_KINDS` (Doładowanie, Korekta, Zwrot, Zakup);
  - `offerCountdown(nowMs)` → „GG:MM:SS” do północy UTC (dzień jak w zadaniach dnia Akademii);
  - **`shopTiles({ profile, academy, wallet, cosmetics, dayKey, nowMs, games })`** (czysta funkcja) → kafelki
    `{ id, section, currency ("piorka" | "wypluffki"), label, text, price, base, rabat, rarity, owned, selected,
wearable, ready, locked, level, affordable, missing, colors, icon, slot, key, kind }`: gatunki z `shopOffer`
    (paleta do główki), wszystkie stroje z `COSMETICS` (cena z `OUTFIT_PRICES`; bez ceny i nieposiadany — kłódka „Za
    misję”), następny poziom kózek („Dłuższe kózki ×1,4”), rzeczy z `CATALOG` w sprzedaży (`isForSale`) albo
    posiadane (rzeczy z pakietu i VIP tylko posiadane): cena z `priceFor` (oferta dnia, promocja), `ready` z
    `isReady`, skórka z paletą `skinColors`, ozdoba premium z miejscem `slot` (założona, gdy stoi w
    `profil.dziupla.placed`), skórka założona, gdy jest w `lookState`; od 2026-12-01 rzecz wielokrotna (`isRepeatable`)
    nigdy nie jest `owned` (nawet z wpisem w `kupione`) i ma dodatkowo `repeatable: true`, `pack` (sztuki na zakup),
    `stockKey`, `stock` (sztuki w zapasie z `stockOf`); ikonki ruchów: `trojki:ruchy-5` — sakiewka, `trojki:ruchy-15` — worek (rysunki; do 2026-12-06 ✋ i 🎒);
  - `tileArt(kafelek)` — skórka „Duszek” (kafelek ma `pattern` skórki, od 2026-12-13) → `ghostSwatch("dz-tile-swatch")`, inne z paletą → główka sowy `owlSwatch(colors, "dz-tile-swatch")`, reszta — ikonka; **`tileButton(kafelek,
Skórka „Sowa Noir” (`pattern: "noir"`, od 2026-12-28) → `noirSwatch("dz-tile-swatch")` (`shared/ui/swatch.js`): szara główka w kapeluszu detektywa z postawionym kołnierzem, SVG 44 × 44. „Sowa Alchemik” (`pattern: "alchemik"`, od 2026-12-29) → `alchemikSwatch("dz-tile-swatch")`: liliowa główka w goglach i pelerynie. „Sowa Czarodziej” (`pattern: "czarodziej"`, od 2026-12-30) → `czarodziejSwatch("dz-tile-swatch")`: karmelowa główka w czapce z gwiazdką, okularach i szaliku. „Sowa Cyberpunk” (`pattern: "cyberpunk"`) → `cyberpunkSwatch("dz-tile-swatch")`: fioletowa główka z irokezem i świecącą opaską. „Sowa Postapo” (`pattern: "postapo"`) → `postapoSwatch("dz-tile-swatch")`: rozczochrana główka z plastrem i czerwoną chustą. „Sowiedźmin” (`pattern: "sowiedzmin"`) → `sowiedzminSwatch("dz-tile-swatch")`: główka z białą kitką, plasterkiem i rękojeściami dwóch mieczy. „Sowa Duszkołap” (`pattern: "duszkolap"`) → `duszkolapSwatch("dz-tile-swatch")`: błękitna główka z czołówką, w kombinezonie z naszywką, z rurą i turkusowym odkurzaczem za plecami. „Sowa Zombie” (`pattern: "zombie"`) → `zombieSwatch("dz-tile-swatch")`: zielonkawa, niewyspana główka z kiełkiem, opaską do spania, plastrem i piżamą w paski. „Sowa Mistrz Gry” (`pattern: "mistrz"`, od 2026-12-31) → `mistrzSwatch("dz-tile-swatch")`: główka w bordowym kapturze ze złotą lamówką, z zapinką z k20 i ołówkiem za uchem.
{ bankOnline })`** — „Założone” (`[data-wear]`, `aria-pressed="true"`, klasa `is-on`) / „Załóż” / „Masz ✓” /
    „Wkrótce” (wyłączony) / „Poziom N” albo „Za misję” z rysowaną kłódką `uiIcon("klodka", { inline: true })` / cena z ikonką waluty `[data-buy]` (`aria-label` „Kup:
    <nazwa> za <cena> piórek|Wypluffków”; za piórka bez pokrycia — wyłączony z „Brakuje N”; za Wypluffki wyłączony
    tylko przy banku offline — przy braku salda stuknięcie otwiera „Brakuje Ci…”); `tileHtml` — `article.dz-tile`
    (`is-rzadki|is-epicki|is-legendarny|is-mityczny` albo `is-piorka`, `is-owned`, `is-soon`, `data-tile`,
    `data-currency`), naklejki `−N%` i „Wkrótce”, nazwa, rzadkość, „było <s>cena</s>” przy rabacie, przy rzeczy
    wielokrotnej `small.dz-tile-stock[data-tile-stock]` „W zapasie: N” (12 px, pogrubione, `--zloto-ciemne`), przycisk;
  - `receiptHtml({ numer, tile, saldo, zapas })` — paragon: „Sowi Bank — Paragon nr 0042”, rzecz ×1, rabat („Oferta dnia
    −20%” / „Promocja Sowiego Banku”, „było …”), „VAT (Wypluffkowa Akcyza Tymczasowa) 0”, Razem, saldo po zakupie
    `[data-receipt-saldo]`, przy rzeczy wielokrotnej wiersz „<stockLabel> — w zapasie” `[data-receipt-stock]`,
    „Dziękujemy! Hu-hu!”, dopisek „To tylko wygląd…” (rzecz wielokrotna — jej opis z katalogu);
  - **`createStore({ cloud, academy, platform, sound, topUp, now, games, onChange })`** → `{ tiles(), tile(id),
wallet(), bankOnline(), offerId(), purchase(id, trigger, { onDone }), wear(id), today(), message(), onChange }`:
    `purchase` — za piórka: okno „Kupić w Sowim Butiku?” → `buy()` z `shop.js` → dźwięk „zakup” → okno „Kupione
    w Sowim Butiku!”; za Wypluffki: bank offline → komunikat, brak portfela → komunikat, saldo < cena → „Za mało
    Wypluffków”: „Brakuje Ci N Wypluffków. Może hu-hu na kozę?” [Nie teraz] [Doładuj → `topUp`], inaczej „Kupić za
    Wypluffki?” („…To tylko wygląd — w grach nic nie zmienia.”; rzecz wielokrotna — jej opis i „W zapasie masz: N.”)
    → nakładka `div.dz-buying` „Przetwarzanie… hu-hu”
    (co najmniej 0,5 s, równolegle `buyItem`) → `bank.load()` → okno „Kupione!” z paragonem (do 2026-12-06 tytuły okien kończyło 🎉) (numer = liczba
    rzeczy w `kupione` przed zakupem + 1); w oknie po zakupie rzecz do założenia ma [Później] [Załóż teraz] (ozdoba —
    „Postaw teraz”); `wear(id)` — gatunek `selectSpecies`, strój `cosmetics.selected`, skórka `selectLook` (ponowne
    stuknięcie założonej zdejmuje), ozdoba premium `placeDecor(profil, slot, id)` (zapis po 300 ms);
  - `historyHtml(wiersze)` — wyciąg z konta `ol.dz-history` (`[data-history=<rodzaj>]`: data, rodzaj, notka albo nazwa
    kupionej rzeczy — przy zakupie wielokrotnym z liczbą sztuk, np. „Garść ruchów (+5)” — zmiana `+`/`−`);
    `BUY_REASONS.zapas` — „W zapasie nie ma już tylu sztuk.”; stopka Butiku: „…Wszystko w Butiku to tylko wygląd —
    poza ruchami do trybu bez końca w Sowich Trójkach (poziomy z gwiazdkami bez zmian).”; `vipHtml(portfel)` — karta `[data-vip-card]`: rysunek i nazwa poziomu (Humbak —
    „Sowi Wieloryb”), wydano, „do poziomu X brakuje N”, pasek, lista poziomów, dopisek „Poziomy dają tylko wygląd…”;
  - **`openShop({ store, cloud, topUp, tab, offer, trigger, now })`** — arkusz „Sowi Butik” (`data-sheet="butik"`):
    pasek (piórka `[data-shop-feathers]`, saldo `[data-shop-saldo]` z „+” `[data-shop-topup]`, plakietka VIP),
    ogłoszenie admina `[data-shop-announce]` (tekst z rysowaną tubą `uiIcon("ogloszenie", { inline: true })`), aktywna promocja `[data-shop-promo]`, przy banku offline
    `.dz-shop-offline`, **oferta dnia** `section.dz-offer[data-shop-offer]` („OFERTA DNIA −N%” — N = rabat kafelka,
    odliczanie `[data-offer-timer]` co 1 s; po północy nowa oferta i „Oferta przedłużona! (jak zawsze)”), zakładki
    `[data-shop-tab]` (`role="tab"`, `aria-selected`), filtr waluty `[data-shop-filter]` (`aria-pressed`), działy
    z kafelkami (w zakładce Dziupla dopisek `DZIUPLA_TAB_NOTE`: „Ozdoby za granie i za piórka wybierzesz w Dekoratorze
    Dziupli (przycisk „Dekoruj” na dolnym pasku).” — do 2026-12-20 omyłkowo „(wkrótce).”, choć Dekorator działa od D4),
    zakładka **Wypluffki**: karta VIP, „Doładuj Wypluffki”, „Wyciąg z konta” `[data-shop-history]`
    (okno z `cloud.bank.history(30)`), kolejka hu-hu `[data-shop-queue]` („…— czeka na Koziego Admina”), „Na deser”:
    Sowie jajko-niespodzianka (399, szanse) i „Obejrzyj reklamę” za 0 — oba „Wkrótce” (W7); stopka: Regulamin
    (`REGULAMIN` z `doladuj.js`), Kantor (`KANTOR`), Program VIP (okno z `vipHtml`), „*Wypluffki nie są prawdziwe…”.
    Odświeża się po zmianie portfela (`bank.onWallet`), piórek (`sowie:academy-changed`) i po zakupie, z zachowaniem
    przewinięcia i fokusu kafelka.
- **`szafa.js`** — `WARDROBE_TABS` (Gatunki, Stroje, Skórki, Ślad, Głos, Taniec); `lookCaption(kafelki, profil)` →
  „Skórka: <nazwa>” albo gatunek, „ · ” strój; **`openWardrobe({ store, cloud, atlas, tab, trigger })`** — arkusz
  „Szafa” (`data-sheet="szafa"`): podgląd `div.dz-wardrobe-preview` z płótnem `[data-wardrobe-owl]` (132 × 132 px, przy
  wysokości ≤ 600 px — 96; `drawOwl` z atlasem strony, `size: 1.2`, strój gracza) i podpisem `[data-wardrobe-look]`,
  zakładki `[data-wardrobe-tab]` (`.dz-shop-tabs.is-six` — 3 × 2), kafelki działów z `SECTIONS.wardrobe`; w Skórkach
  „Bez skórki” `[data-wear-none="skorka"]` (`aria-pressed`), w Gatunkach przy założonej skórce dopisek „Sówka ma
  skórkę „…” — gatunek zobaczysz po jej zdjęciu.” z „Zdejmij skórkę”. Zakup i zakładanie — `store`. `redraw()` woła
  Dziupla po przebudowie atlasu (`linkSpecies.onChange`).
- **`bank.js`** — `topUpNotice(portfel, profil)` → `portfel.ostatnieDoladowanie` (`{ kwota, notka, kod, at }`), gdy
  `kwota > 0`, `at > 0` i `at > profil.shop.bank.widziane`, inaczej `null`; `markNoticeSeen(cloud, at)` — zapis
  `shop.bank.widziane = max(dotychczasowe, at)` po `SAVE_DELAY_MS` (reszta `profil.shop` bez zmian); `noticeTitle` →
  „Sowi Bank: wpłynęło 550 Wypluffków!” (do zadania 6.12 z 🎉 na końcu); `flyerFor(id)` →
  `{ id, label, text: "OFERTA DNIA −20%" }` albo `null`.
- **`art.js`** — od 2026-11-29 także `VIP_ICONS` i `vipIcon(id)`: rysunki poziomów VIP 44 × 26 (`svg.dz-vip-icon
[data-vip-icon]`, `role="img"`, `aria-label` z nazwą, kontur `#3b2f4a`, ryby i ssaki patrzą w lewo) zamiast emoji —
  uwaga właściciela: „🐠” przypominało ozdobną rybę tropikalną, nie śledzia (właściciel wybrał rysunek śledzia
  i nazwę „Śledź”). **Płotka** — krępa (elipsa 13,5 × 7,8), srebrzysta `#d9e2d6` z zielonkawym grzbietem `#6f8f6a`,
  czerwone płetwy i ogon `#e8553f`, czerwone oko; **Śledź** — smukły i długi, srebrny bok `#e3eaf1`, granatowy grzbiet
  `#35577f`, jasna linia boczna `#a9bccd`, wcięty szaroniebieski ogon `#8fa3b8`, pokrywa skrzelowa, bez kolorowych
  płetw; **Delfin** — `#7fa8c9` z dziobem, płetwą `#5f8fb5` i jasnym brzuchem `#dcebf5`; **Humbak** — `#3e5f8a`,
  bruzdy i długa płetwa `#c9d9ea`, guzki na głowie `#2c4568`.
- **`main.js`** (od W4): `createStore({ cloud, platform, sound, topUp, onChange })` (`onChange` — przerysowanie kart,
  pokoju, ulotki i podglądu Szafy); stuknięcie salda `[data-dz-wypluffki]` i Wypluffkomatu → `openShop({ tab:
"sowka" })`, „+” `[data-dz-topup]` → Doładuj, szafa w pokoju, „Szafa” na dolnym pasku i „Więcej → Szafa” →
  `openWardrobe`, „Więcej → Sowi Butik” → Butik; ulotka `[data-dz-flyer]` („OFERTA DNIA −20%”, nazwa rzeczy, „Sowi
  Butik — stuknij”) → Butik z ofertą (zakładka Dziupla dla ozdób i półki, inaczej Sówka). `renderWallet` (przy każdej
  zmianie portfela): saldo, `data-vip` pigułki (`vipLevel(wydano).id`), `reconcileLooks` (zwrot w panelu cofa
  skórkę), ulotka, pokój i **okienko „wpłynęło…”** — `topUpNotice`: zapis `markNoticeSeen` od razu przy pokazaniu,
  dymek Sówki „Hu-hu! Wpłynęły Wypluffki!”, dźwięk „rekord”, okno „Sowi Bank: wpłynęło N Wypluffków!” z treścią
  „Kozi Admin pisze: „<notka>”” albo „Kozi Admin zatwierdził Twoje hu-hu. Hu-hu!” [Hu-hu!]. Adresy: `dziupla.html#butik`,
  `#szafa`, `#doladuj` otwierają odpowiedni arkusz po starcie chmury (od 2026-11-29 — `./#butik`, `./#szafa`, `./#doladuj`).
  „Więcej” od 2026-11-29: Sowi Butik, Szafa, a potem odnośniki `menu.html#sowa` („Sowia Akademia, zadania
  i Rekordy”), `menu.html#jak-grac`, `menu.html#ustawienia` i `menu.html` („Dawne menu z zakładkami”; do 2026-11-29
  „Wróć do zwykłego menu” → `index.html`).
- **`dziupla.css`** (od W4): `.dz-overlay` jak `.dz-topup`; `.dz-pill-main` (przycisk salda bez tła), `.dz-plus`
  28 × 28 jako przycisk; poziom VIP przy liczniku — `[data-vip="sledz"]` srebrna ramka (`#9aa3b5` + cień `#dfe3ea`),
  `delfin` i `humbak` złota (`--zloto-ciemne` + `--zloto`), `humbak` — złoty „+”; do 360 px węższa pigułka (żeby
  „SowieGry” się mieściło); `.dz-flyer` (karteczka 260 px, `#fffbe8`, obrót −2°, napis `#c2185b`); Butik i Szafa:
  `.dz-sheet-body` (siatka, odstęp 12 px), `.dz-shop-bar`, `.dz-vip-badge`, `.dz-shop-announce` (złota ramka,
  `#fff3c4`), `.dz-shop-offline`, `.dz-shop-note`, `.dz-shop-empty` (przerywana ramka), `.dz-offer` (ramka 3 px,
  gradient `#fff3c4` → `#ffd6e6`), **zakładki** `.dz-shop-tabs` — siatka 4 równych kolumn (Szafa `.is-six` — 3),
  przycisk 40 px, wybrana zakładka i filtr — tło `--kontur`, biały tekst, do 360 px 12,5 px; filtr `.dz-chip` (34 px,
  zawija się); **kafelki** `.dz-tiles` — 2 kolumny, od 400 px 3 (`.is-one` — 1); `.dz-tile` — ramka 3 px w kolorze
  rzadkości (`#4f8fe8`, `#9b5de5`, `#f4b400`, Mityczny Puch — tęczowy gradient `border-box`), za piórka
  `rgba(59,47,74,.35)`, `is-soon` — przezroczystość 0,72; obrazek 52 px (główka 48 px, ikonka 32 px), przycisk
  `.dz-tile-button` 36 px (`is-buy` złoty, `is-on` zielony `--monstera`, wyłączony 0,55), naklejki `.dz-tile-sale`
  (czerwona `#e8465a`) i `.dz-tile-soon` (kremowa) obrócone o 6°; `.dz-vip-icon` 30 × 18 (w karcie VIP 40 × 24);
  `.dz-vip` (`#eaf6ff`, pasek postępu złoty), `.dz-history`, `.dz-receipt` (przerywana ramka, `#fffdf2`, „Razem”
  z kreską), `.dz-buying` (pełny ekran `z-index: 9500`), `.dz-wardrobe-preview` (radialny gradient `#fff6e3` →
  `#f3d7a8`); przy „Efektach” wyłączonych bez obrotów i wirowania.
- **Zakupy a portfel:** posiadanie rzeczy za Wypluffki jest tylko w portfelu (`kupione`) — zwrot w panelu admina
  działa; wybór w profilu (`shop.wyglad`, `cosmetics.selected`, `dziupla.placed`) gry czytają bez portfela, a Dziupla
  cofa wybór zwróconej rzeczy (`reconcileLooks`; ozdoby — `resolvePlaced` i tak pokazuje domyślną).

### Ikonki Sowiego Butiku (2026-12-06)

Uwaga właściciela: „Popraw wszystkie ikony w butiku, żeby to nie były zwykłe emoji tylko ikony SVG w stylu Sowiego
Świata.” Od 2026-12-06 Sowi Butik (kafelki, filtry, pasek, przyciski, okna), Szafa (te same kafelki), Doładuj Wypluffki,
Dekorator Dziupli (zakup ozdób za piórka, kłódki, „Premium”) i karta „Sowi Butik” w zakładce Sowa menu
(`shared/menu/owl-tab.js`) nie mają już żadnego emoji — każda ikonka jest
rysunkiem SVG wstawianym jako tekst (bez plików i bez pobrań). Rysunki są w jednym module
**`shared/dziupla/butik-icons.js`** (ES, importuje tylko `OWL_PALETTE` z `shared/world/species.js`: `dark #8a5a3b`,
`body #b07a52`, `face #e2b98f`, `belly #f3e3c8`, `beak #f59e3b`). Moduł jest w `SHELL` service workera (v21).

**Styl wspólny.** Każda ikonka to `<svg class="dz-icon-svg" viewBox="0 0 40 40" aria-hidden="true" focusable="false"
stroke-linejoin="round" stroke-linecap="round">` (funkcja `iconSvg(body, { inline })`; przy `inline: true` klasa
`dz-icon-svg is-inline`). Kontur zawsze `K = "#3b2f4a"` (funkcja `line(grubość = 2)` → `stroke="#3b2f4a"
stroke-width="…"`), wypełnienia z palety, biały błysk na wypukłościach. Ikonka nie ma opisu (`aria-hidden`) — obok
zawsze stoi nazwa rzeczy albo tekst przycisku. Liczby zaokrągla `r1(x) = Math.round(x × 100) / 100`. „Gruba kreska
z kolorem” (gałązki, rączki, łuki) to zawsze dwie ścieżki o tym samym `d`: najpierw kontur `#3b2f4a` grubszy o ok. 2,
potem kolor węższy.

**`ICON_COLORS`** (eksport, zamrożony; w kodzie skrót `C`): `gold #f4c542`, `goldD #d99a1e`, `pink #ff6f91`, `pinkL
#ffc2d1`, `rose #ff9fb2`, `red #e8465a`, `orange #ff9d4d`, `blue #4d9de0`, `sky #bfe9ff`, `ice #dff5fb`, `navy #2b2f5a`,
`whale #3e5f8a`, `whaleL #c9d9ea`, `green #3fae6a`, `greenL #8fdcaa`, `violet #9b6ddb`, `violetD #5b3f8f`, `wood
#c98a4f`, `woodD #a8743f`, `cream #fff6e3`, `straw #f2d48a`, `silver #d5dde6`, `silverD #8a97a6`, `cocoa #c9a27e`, `ink
#2d2a3a`, `white #ffffff`.

**Klocki rysunków** (funkcje prywatne, poza `owlHead`):

- `shine(x, y, rx = 2,6, ry = 1,3, kąt = −25)` — biała elipsa obrócona `rotate(kąt x y)`, przezroczystość 0,8;
- `starPath(cx, cy, r, inner = 0,45)` — gwiazdka: 10 wierzchołków co 36°, od −90°, na przemian promień r i r × 0,45;
  `star(cx, cy, r, fill = gold, grubość = 1,3)` — ścieżka z konturem;
- `sparkle(cx, cy, r, fill = gold, grubość = 1,1)` — błysk czteroramienny (jak ✨): cztery krzywe `Q` przez środek do
  punktów góra–prawo–dół–lewo w odległości r;
- `heart(cx, cy, s, fill = pink, grubość = 1,6)` — serduszko: od (cx, cy + 0,95 s) krzywą `C` przez (cx − 1,5 s,
  cy − 0,05 s) i (cx − 0,85 s, cy − 1,25 s) do (cx, cy − 0,4 s), symetrycznie z prawej (szerokość ok. 2,6 s);
- `note(x, y, fill = violet, skala = 1)` — nutka w `translate(x y) scale(skala)`: laseczka `M2.2 0 V-11` z chorągiewką
  `Q6 -9 7.6 -5.6 Q5.4 -7.4 2.2 -7.6` (kontur 1,8, bez wypełnienia), główka — elipsa (0; 0,4) 3 × 2,3 obrócona −20°,
  kontur 1,6;
- `cloud(cx, cy, s = 1)` — biała chmurka (środek dołu w (cx, cy)), kontur 1,6 / s, żeby po skali miał zawsze 1,6;
- `tile(x, y, rozmiar, fill, kąt = 0)` — kafelek z Sowich Trójek: kwadrat z `rx` = 0,28 rozmiaru, kontur 1,5, biały
  błysk (elipsa w 0,33 / 0,3 rozmiaru, 0,16 × 0,09 rozmiaru, 0,8), cały obrócony wokół środka;
- `flower(cx, cy, r, fill, środek = gold, płatki = 5)` — kółka-płatki r × 0,5 w odległości r × 0,62 (od −90°, co
  360° / płatki; kontur 1,1) i środek r × 0,36 (kontur 1);
- `fluffBall(cx, cy, r, fill = cocoa)` — puchata kulka Wypluffki (jak `WYPLUFFKA_SVG`): pięć kłębków r × 0,32
  w odległości r × 0,95 pod kątami −90°, −30°, 30°, 150°, 210° (kontur 1,2), na nich kulka r (kontur 1,6) i biały błysk
  (elipsa w (cx − 0,35 r, cy − 0,35 r), 0,3 r × 0,18 r, 0,85);
- `feather(fill, prążki)` — piórko: chorągiewka `M9 33 Q7 21 16 13 Q24 6 35 4 Q34 13 28 20 Q24 25 19 26 L21 28 Q15 32
9 33 Z` (kontur 2), trzy prążki w kolorze `prążki` (grubość 2): `M15 17 Q19 19 21 23`, `M20 12 Q24 15 25 19`,
  `M26 8 Q29 10 30 14`, stosina `M5 37 Q14 24 33 6` (kontur 1,8) i błysk (20; 10,5, 3 × 1,2, −35°);
- **`owlHead(cx, cy, rozmiar, kolory = OWL_PALETTE)`** (eksport) — główka sowy jak `owlSwatch` (rysunek 44 × 44
  przesunięty do kwadratu `rozmiar` o środku (cx, cy), skala `rozmiar / 44` zaokrąglona do 0,001): uszka `M9 15 L6 4
Q12 6 16 11 Z` i lustrzane (kolor `dark`, kontur 2,4), głowa — koło (22, 24) r 17 `body` (kontur 2,8), brzuszek —
  elipsa (22, 35) 9 × 5,5 `belly`, tarcza twarzy `M22 17 C17 12 9 13 9 21 C9 28 17 30 22 26 C27 30 35 28 35 21 C35 13
27 12 22 17 Z` w kolorze `face`, oczy — białe koła (16, 21) i (28, 21) r 3,6 (kontur 1,6) ze źrenicami (16,6; 21,4)
  i (28,6; 21,4) r 1,7, dziobek `M20 26 L24 26 L22 30 Z` `beak` (kontur 1,3), policzki — koła (12,5; 27) i (31,5; 27)
  r 2,2 `#ff9fb2` (0,7);
- `goatHead({ fill = "#fffaf2", horn = "#d9c7a0", ear = "#f3e3c8", inner = pinkL, muzzle = pinkL })` — główka kózki
  z przodu: rogi (`M14.5 11 Q10 3.5 15 1.6 Q14.6 6 17.6 9.6 Z` i lustrzany), uszy — elipsy (8,6; 16) i (31,4; 16)
  5,6 × 2,8 obrócone ±18°, bródka `M18.4 32 L20 38 L21.6 32 Z`, głowa `M12 13.5 Q12 8.6 20 8.6 Q28 8.6 28 13.5 L27.2 26
Q26.4 33.4 20 33.4 Q13.6 33.4 12.8 26 Z`, pyszczek — elipsa (20; 28,2) 5 × 3,6 (kontur 1,5) — wszystko z konturem 2;
  wnętrza uszu 3 × 1,1 w kolorze `inner`, oczka (16,2; 18,6) i (23,8; 18,6) r 1,8 z białymi blikami r 0,6, nozdrza
  (18,4; 28) i (21,6; 28) r 0,8, błysk (15,5; 12, 2,2 × 1);
- `whale(x, y, skala = 0,86, { body = whale, belly = whaleL })` — humbak z boku (jak poziom VIP „Humbak”, patrzy
  w lewo; rysunek 44 × 26 w `translate(x y) scale(skala)`): ciało z ogonem `M2.6 13 Q3.6 5.8 16 5.4 Q30 5 36 11 L42.4
6.4 Q42.8 12 40.2 14 Q42.8 16 42.4 21.4 L36 16.6 Q31 21 18 21 Q4.6 20.6 2.6 13 Z` (kontur 2,2), dwie bruzdy na
  brzuchu (kolor `belly`, 1,3), długa płetwa `M17 16.8 Q16 23.4 9 24.6 Q12.2 21.2 13 16.8 Z` (`belly`, kontur 1,8),
  oko — białe r 1,6 ze źrenicą r 0,9, odblask na grzbiecie (16; 8,4, 3,6 × 1,2, biały 0,55);
- `pirateHat` — trójgraniasty kapelusz pirata w kwadracie 40 × 40: korona `M9.5 21 Q11 7 20 7 Q29 7 30.5 21 Z` i rondo
  `M2 20 Q11 17 20 23 Q29 17 38 20 Q35 30 20 30.5 Q5 30 2 20 Z` (oba `ink`, kontur 2), złota lamówka (1,6), czaszka —
  biały krzyż piszczeli (1,8) i biała główka (20, 14) r 3,6 z oczodołami r 0,9;
- `roundWindow(widok)` — okrągłe okno Dziupli: niebo `sky` r 14, widok, szczeble `M20 6 V34 M6 20 H34` (`woodD`,
  2,6), rama — okrąg r 15,6 `woodD` grubości 4 i dwa kontury r 17,8 (1,8) i r 13,6 (1,4);
- `hollow(pień, otwór, dodatki)` — dziupla w pniu: pień `M5 38 Q9 30 9 18 Q9 5 20 4.5 Q31 5 31 18 Q31 30 35 38 Z`,
  otwór — elipsa (20, 19) 7 × 9, dodatki, dwie kreski kory (1,2, przezroczystość 0,5);
- `wardrobe(korpus, drzwi, dodatki)` — szafa: prostokąt 7, 4, 26 × 33, `rx` 4 i dwoje drzwi 9,4 × 27 (`rx` 2,4,
  kontur 1,5) od x 10 i 20,6;
- `frame(rama, obrazek)` — rama 4,5, 4,5, 31 × 31, `rx` 4 i niebo 10, 10, 20 × 20 (`rx` 2, kontur 1,6);
- `shelf(liczba)` — półka: deska 2, 24, 36 × 5 (`wood`), wsporniki `woodD`; `liczba` doniczek równo na szerokości 30
  od x 5 (trapezy `orange`, ostatnia `gold` — nowe miejsce) z zielonym łukiem kiełka; błysk (33, 8) r 4,4;
- `rug(kolor, wzór)` — dywan w perspektywie: elipsa (20, 24) 18 × 11 i po trzy frędzle z każdej strony;
- `teapot(kolor, kropki, dzióbek)` — czajniczek: ucho (dwie ścieżki, 5,4 i 2,8), dzióbek, korpus — elipsa (19,6; 25)
  12,4 × 10, pokrywka z gałką `gold`, cztery kropki, błysk.

**`ITEMS`** — rysunek dla każdej rzeczy (klucz = `id` z katalogu `CATALOG` w `shared/meta/wypluffki.js`, `outfit:<klucz>`
dla strojów z `SowiePlatform.COSMETICS` albo `kozki`):

- **Stroje za piórka** (kolory jak nakładki `assets/svg/garderoba/`): `outfit:none` — główka sowy (20, 21) 38;
  `outfit:bow` — różowa kokarda (dwie pętle `C…` i dwa końce, złoty węzeł r 4,4, białe połyski); `outfit:glasses` —
  dwa szkła 14,4 × 12, `rx` 5,4, `sky`, kontur 2,6, z mostkiem, zausznikami i białymi odblaskami; `outfit:flowerCrown`
  — zielony wianek (elipsa 16 × 7,4: kontur 4,6 i zieleń 2,4), dwa listki `greenL`, siedem kwiatków `flower`
  (róż, biel, pomarańcz); `outfit:gardenerHat` — słomkowy kapelusz `gold` z rondem 18 × 7, zieloną wstążką, prążkami
  `goldD` i różowym kwiatkiem; `outfit:cap` — niebieska czapka z różowym daszkiem w prawo, szwy i różowy guzik;
  `outfit:scarf` — różowy szalik z białymi paskami i frędzlami; `outfit:backpack` — plecak `rose` z szelką, klapą
  i kieszenią `violet`, złotym zapięciem; `outfit:bubbleTrail` — cztery bańki `ice` (r 10, 6,4, 4,4, 3,2) z białymi
  łukami; `outfit:crown` — złota korona z pięcioma zębami, opaską `goldD`, różowym klejnotem, kulkami na rogach,
  niebieskim i zielonym kamieniem; `outfit:bowTie` — fioletowa muszka ze złotym węzłem; `outfit:headphones` — różowy
  pałąk (kontur 6 i kolor 3) i nauszniki 9,4 × 15 z fioletowymi poduszkami; `outfit:beanie` — kremowa czapka
  `#fffaf2` z zielonym paskiem, wywinięciem `green` z prążkami `#2f8a52` i pomponem r 5,2.
- **Dłuższe kózki**: `kozki` — `goatHead()`.
- **Kostiumy**: `stroj:pizama` — szlafmyca `sky` z niebieskimi prążkami, białym pomponem i białym otokiem oraz
  fioletowe „Zz”; `stroj:pirat` — `pirateHat` przesunięty o 4 w dół; `stroj:koza` — główka sowy (20, 23) 34 w kolorach
  kózki (`dark #f3e3c8`, `body #fffaf2`) z rogami `#d9c7a0` i uszami; `stroj:rycerz` — srebrny hełm z przyłbicą
  `silverD`, szczelinami, nitami i czerwonym pióropuszem; `stroj:astronautka` — biały hełm r 15 z granatową szybą,
  odblaskiem, gwiazdkami i złotym błyskiem, srebrny kołnierz, różowa antenka; `stroj:czarodziejka` — fioletowa
  spiczasta czapka z rondem `violetD`, złotą opaską, gwiazdką i błyskami; `stroj:humbak` — `whale(1, 7,6)`;
  `stroj:disco` — srebrna kula disco r 14 (siatka `silverD`, kolorowe lusterka różowe / niebieskie / złote) na
  sznurku, błyski; `stroj:nowicjusz` — granatowy biret ze złotym chwostem.
- **Ślady**: `slad:brokat` — trzy błyski (złoty r 10, różowy 5,4, `sky` 6,4) i złote drobinki; `slad:serduszka` — trzy
  serduszka (`pink` 8,4, `rose` 5,6, `red` 3,6) z białym połyskiem; `slad:nutki` — fioletowa ósemka podwójna
  z belką, niebieska nutka i błysk; `slad:konfetti` — paski, trójkąty i kółka w pięciu kolorach oraz zielone
  serpentyny; `slad:zlote-piorka` — `feather(gold, goldD)`; `slad:tecza` — tęcza: najpierw łuk konturu `M10.2 30
A9.8 9.8 0 0 1 29.8 30` grubości 13,8, na nim cztery łuki grubości 3 (r 14 `red`, 11 `gold`, 8 `green`, 5 `blue`),
  środek `sky` i dwie chmurki `cloud` (7,4; 34) i (32,6; 34).
- **Głosy**: `glos:echo` — główka sowy (13, 21) 24 i trzy niebieskie fale (2,8 / 2,6 / 2,4; przezroczystość 1 / 0,6 /
  0,3); `glos:bas` — drewniany głośnik z dwiema granatowymi membranami i fioletowymi falami; `glos:opera` — srebrny
  mikrofon z czerwoną rączką i złotym pierścieniem (obrót 32°), nutka i błysk; `glos:8bit` — pikselowa sówka 8 × 8
  (wiersze `10000001`, `11111111`, `13311331`, `13411431`, `11155111`, `12222221`, `12222221`, `01111110`; 1 = `body`,
  2 = `belly`, 3 = biały, 4 = kontur, 5 = `beak`; kwadraty 4,5 co 4,4 od (2,4; 2,4)) na tle `violetD` 37,2 × 37,2,
  `rx` 3 (na zielonym tle wyglądała jak postać z innej gry — tło zmienione na fiolet); `glos:mee-hu` — główka kózki
  (skala 0,86) i dwie nutki (fiolet, róż).
- **Tańce**: `taniec:radosc` — główka sowy w różowej czapeczce imprezowej ze złotym pomponem i konfetti;
  `taniec:salto` — złota strzałka-okrąg (łuk r 12,4 z grotem) i mała główka sowy w środku; `taniec:klebek` — puchata
  kula `face` z siedmioma kłębkami i spiralą `body`; `taniec:moonwalk` — złoty księżyc-rogal, czarny kapelusz `ink`
  z białą wstążką i fioletowe kreski ruchu.
- **Ozdoby premium Dziupli** (szkice — rysunki w pokoju w etapie D5): `dziupla:wyglad-disco` (pień `violet`, otwór
  `navy` z kolorowymi kropkami), `dziupla:wyglad-kosmos` (pień `navy`, otwór `#1b1c3a` z planetą i gwiazdkami),
  `dziupla:wyglad-zlota` (pień `gold`, otwór `goldD`, błyski) — `hollow`; `dziupla:okno-gory` (góry `cocoa`
  z białymi czubkami i chmurką) i `dziupla:okno-wodospad` (zielone brzegi i tęczowy wodospad w czterech pasach
  z pianą) — `roundWindow`; `dziupla:sufit-neon` — granatowa tabliczka `#2b2350` na dwóch linkach z neonem „HU”
  (poświata różowa 5 px, 0,35 i jasna linia `#ffd6e1` 2,4) i serduszkiem; `dziupla:sufit-disco` — kula disco
  (lusterka fioletowe i różowe) z promieniami; `dziupla:sufit-zyrandol` — złoty żyrandol: korpus, dwa ramiona
  ze świecami `#fff3b0` i trzy kryształy `sky`; `dziupla:ramka-neon` — ciemna ramka z błękitną poświatą `#36d6f5`
  i linią `#7fe9ff` oraz różowym serduszkiem; `dziupla:ramka-barok` — `frame(gold, …)` z pejzażem, słońcem `#fff3b0`
  i ozdobami `goldD` w rogach i na bokach; `dziupla:polka-4` i `dziupla:polka-5` — `shelf(4)` / `shelf(5)`;
  `dziupla:doniczki-zlote` — złota doniczka z obręczą `goldD`, trzy liście, biały błysk; `dziupla:pinezki-zlote` —
  korkowa tablica `#d9a066` z kartką i trzema złotymi pinezkami; `dziupla:tablica-neon` — tablica z różową poświatą,
  linią `#ffd6e1` i dwiema karteczkami; `dziupla:szafa-sejf` — srebrny sejf z pokrętłem, złotą rączką i nitami;
  `dziupla:szafa-gwiazdy` — `wardrobe(navy, "#3a4078", …)` ze złotymi gwiazdkami i różowymi serduszkami-gałkami;
  `dziupla:fotel-gamingowy` — czarny fotel `ink` z różowymi pasami i kółkami; `dziupla:tron` — złoty tron z czerwonym
  oparciem i poduszką, niebieskim klejnotem; `dziupla:dywan-wypluffki` — `rug(cream, …)` z pięcioma kulkami `cocoa`
  i przerywanym obrębieniem; `dziupla:dywan-vip` — rozwinięty czerwony chodnik ze złotymi pasami i zwiniętą rolką
  (spirala `#b8323f`) oraz dwa złote słupki z fioletowym sznurem (pierwsza wersja wyglądała jak namiot);
  `dziupla:pluszowa-wypluffka` — pluszowa kulka `cocoa` z oczkami, uśmiechem, rumieńcami, szwem i złotą gwiazdką;
  `dziupla:zlota-koza` — złota główka kózki (`gold`, rogi `goldD`, pyszczek `#f8dd84`) z białym błyskiem;
  `dziupla:humbak-vip` — jasny humbak (`#6f9bd1` / `#e3eef8`) w złotej koronie.
- **Sowie Trójki**: `trojki:hustawka` — drewniana gałąź z listkami, linki i różowe siedzisko z serduszkiem;
  `trojki:zlota-galaz` — gałązka `goldD` ze złotymi listkami i błyskami; `trojki:ramka-disco` — fioletowa plansza
  z 3 × 3 kafelkami `tile` (róż, złoto, błękit, zieleń); `trojki:ruchy-5` — różowa sakiewka `rose` z fioletowym
  sznurkiem i dwoma kafelkami (zamiast ✋); `trojki:ruchy-15` — słomkowy worek `straw` z czterema kafelkami i różową
  gwiazdką (zamiast 🎒).
- **Sowia Farma**: `farma:konewka-czajniczek` — `teapot(rose, białe kropki)` ze złotą sitką i niebieskimi kroplami;
  `farma:konewka-humbak` — humbak z rurką-dzióbkiem, kroplami `sky` i uchwytem; `farma:motyka-zlota` — złote ostrze
  na drewnianym trzonku ze srebrną skuwką (obrót 38°); `farma:sierp-ksiezyc` — złoty sierp-księżyc z uśmiechem
  i rumieńcem na drewnianej rączce; `farma:nasiona-kalafior` — kremowa torebka nasion z ząbkowaną górą, kalafiorem
  i nasionami; `farma:nawoz-wypluffkowy` — worek `#e9d6b0` z zieloną tasiemką i kulką Wypluffki (`fluffBall`)
  z gwiazdką; `farma:strach-pirat` — drewniany krzyż, słoma `straw`, główka sowy w kapeluszu pirata z przepaską;
  `farma:strach-robot` — srebrna głowa robota z antenką, błękitnymi oczami `#7fe9ff` i rumieńcami; `farma:galaz-zlota`
  — gałąź ze złotymi liśćmi i fioletowymi „Zz”; `farma:kozka-maskotka` — kremowa główka kózki z różową kokardką;
  `farma:dom-grzybek` — domek z czerwonym kapeluszem w białe kropki, drzwiami i okienkiem; `farma:fontanna-sowka` —
  srebrna misa z wodą `sky`, kolumna i srebrna główka sowy, niebieskie strumienie; `farma:skrzynka-sowka` — skrzynka
  na listy w kształcie główki sowy na słupku, z listem i serduszkiem; `farma:plot-teczowy` — dwie drewniane belki
  i sześć sztachet z daszkiem (czerwień, pomarańcz, złoto, zieleń, błękit, fiolet); `farma:girlanda-swiatla` — linka
  i pięć żarówek (róż, złoto, błękit, zieleń, fiolet) z poświatą 0,3 i srebrnymi oprawkami; `farma:tapeta-galaktyka`
  — granatowa rolka z planetą, gwiazdkami i wałkiem `violetD`; `farma:dywan-teczowy` — `rug(red, …)` z czterema
  współśrodkowymi elipsami (złoto, zieleń, błękit, fiolet).
- **Sowia Farma · Kopalnia**: `farma:mikstura-serduszek` — okrągła butelka `#e8f7ff` z różowym płynem, białym
  serduszkiem i korkiem `wood`; `farma:mikstura-wielka` — kolba z czerwonym płynem, złotym korkiem, białym
  serduszkiem i gwiazdką; **`farma:packa`** — packa na muchy (uwaga z 2026-12-06: emoji 🪰 to sama mucha), cała
  w `translate(-1.8 -1.2) scale(.95)` i obrócona `rotate(-28 20 20)`: rączka — prostokąt x 17,5, y 21, 5 × 18, `rx`
  2,3, `red`, kontur 2, z dwiema białymi kreskami (y 25 i 28,5, grubość 1, 0,7); siateczka — prostokąt x 9, y 2,
  22 × 20, `rx` 4,5, `gold`, kontur 2,4, z kratką (pionowe x 14,5 / 20 / 25,5 od y 4 do 20, poziome y 7 / 12 / 17
  od x 11 do 29; grubość 1,2, 0,55) i białym błyskiem (14; 5,6, 3 × 1,5, 0,7) — kolory jak Packa w grze
  (`SowiaFarma/render/art/outfits.js`); `farma:kapec` — fioletowy kapeć z różowym przodem i białym pomponem;
  `farma:miecz-swietlika` — świecące ostrze `#f9f6c8` z poświatą `#fff27a`, złotym jelcem i głowicą (obrót 45°)
  oraz świetlik `#d8f56a`; `farma:rozdzka-kometa` — fioletowa różdżka z dużą złotą gwiazdą i ogonem komety `sky`;
  `farma:bicz-kometa` — drewniany bicz z rączką `violetD`, gwiazdką i smugami; `farma:klasa-astronautka` — główka
  sowy w przezroczystym hełmie (`sky` 0,3) ze srebrnym kołnierzem; `farma:klasa-piratka` — główka sowy w kapeluszu
  pirata z przepaską; `farma:klasa-ogrodniczka` — główka sowy z zieloną opaską ninja (białe szczeliny oczu, końce
  opaski) i listkiem; `farma:lampa-humbak` — jasny humbak-lampa z poświatą `#fff3b0` i żarówką; `farma:helm-czajniczek`
  — biały czajniczek-hełm z niebieskim wzorkiem, rondem `blue`, złotą gałką i paskiem; `farma:kapelusz-humbak` —
  kapelusz `wood` / `woodD` z czarną wstążką i ogonem humbaka; `farma:kapelusz-galaktyka` — granatowa spiczasta
  czapka z planetą i gwiazdkami; `farma:wagonik-rakieta` — srebrny wagonik z czerwoną górą, okienkiem, kołami,
  płomieniem rakiety i lotkami; `farma:drugi-sznurek` (od 2026-12-15) — dwa drewniane słupki `wood`, dwa
  zwisające sznurki (kontur z białym środkiem) z praniem — na górnym różowa koszulka `pinkL` i błękitny ręcznik `sky`,
  na dolnym kremowy ręcznik z różowym paskiem i zielona skarpetka `greenL`, klamerki — kropki `woodD` — oraz złota
  plakietka z cyfrą „2” w prawym dolnym rogu i błysk przy lewym słupku.

`SLOT_FALLBACK` — ozdoba Dziupli bez własnego rysunku (gdyby katalog urósł) dostaje rysunek swojego miejsca: `wyglad` →
`dziupla:wyglad-zlota`, `okno` → `okno-gory`, `sufit` → `sufit-zyrandol`, `ramka` → `ramka-barok`, `polka` → `polka-4`,
`doniczki` → `doniczki-zlote`, `pinezki` → `pinezki-zlote`, `tablica` → `tablica-neon`, `szafa` → `szafa-gwiazdy`,
`miejsce` → `tron`, `dywan` → `dywan-wypluffki`, `zabawka` → `pluszowa-wypluffka`.

**`UI`** — ikonki interfejsu: `piorko` — `feather(face, body)` (piórko Akademii w kolorach Sówki; waluta „piórka”),
`klodka` — złota kłódka 24,8 × 20 z srebrnym kabłąkiem (5,6 / 2,8) i dziurką, `ogloszenie` — różowa tuba z fioletowym
uchwytem, srebrną rączką i złotymi kreskami dźwięku, `klepsydra` — klepsydra z drewnianymi denkami, szkłem `#e8f7ff`
i złotym piaskiem, `jajko` — kremowe jajko-niespodzianka z fioletowym zygzakiem, kropkami, gwiazdką i błyskiem,
`reklama` — drewniany telewizor z antenkami, ekranem `sky` z różowym „play” i złotymi pokrętłami, `prezent` — różowe
pudełko z wieczkiem `rose` i złotą wstążką z kokardą (ikonka zastępcza), `sowa` — `owlHead(20, 21, 38)`, `aparat` —
fioletowy aparat z granatowym obiektywem w srebrnej oprawie i złotą lampą błyskową, `wieloryb` — `whale(1, 8)`, `blysk`
— trzy błyski `sparkle` (złoty (17, 21) r 14, różowy (32, 8) r 5,4, `sky` (32,6; 31) r 4,2) z białym połyskiem
(13,4; 15,6, 2,2 × 1, −45°) — „Premium” w Dekoratorze Dziupli.

**Eksporty**: `shopIcon(id, slot = null)` → `iconSvg(ITEMS[id] ?? (slot && SLOT_FALLBACK[slot] ?
ITEMS[SLOT_FALLBACK[slot]] : UI.prezent))` (nieznana rzecz — prezent); `uiIcon(nazwa, { inline })` → ikonka `UI` (nieznana — prezent); `hasShopIcon(id)`;
`SHOP_ICON_IDS`, `UI_ICON_IDS` (klucze, do testów i podglądu); `owlHead`, `iconSvg`, `ICON_COLORS`.

**Gdzie są ikonki** (wszystkie wcześniejsze emoji zastąpione):

- `butik.js`: filtr „Za piórka” — `SHOP_FILTERS` ma pole `icon: "piorko"`, a chip rysuje `uiIcon(icon, { inline:
true })` przed nazwą (było „🪶 Za piórka”); kafelki strojów `shopIcon("outfit:<klucz>")` (było `entry.icon` z
  `COSMETICS`), kózek `shopIcon("kozki")` (było 🐐), rzeczy z katalogu `shopIcon(entry.id, entry.slot)` (było `ICONS`
  i `SLOT_ICONS` z emoji — oba usunięte); waluta piórek przy cenie `uiIcon("piorko", { inline: true })`; zastępczy
  obrazek kafelka `uiIcon("prezent")`; przycisk „Poziom N” / „Za misję” z kłódką `uiIcon("klodka", { inline: true })`;
  nakładka „Przetwarzanie… hu-hu” z kręcącą się `uiIcon("sowa")`; piórka w pasku; ogłoszenie admina z tubą
  `ogloszenie`; kafelki „Na deser” — `jajko` i `reklama`; kolejka hu-hu z `klepsydra`; tytuły okien po zakupie
  „Kupione w Sowim Butiku!” i „Kupione!” (bez 🎉); `BUY_REASONS.offline` „Sowi Bank jest offline — spróbuj, gdy wróci
  zasięg.” (bez 📶);
- `doladuj.js`: kolejka i status „czeka na Koziego Admina” z klepsydrą (było ⏳), „Przetwarzanie płatności…” z sówką
  `uiIcon("sowa")` (było 🦉), „Zrób zrzut ekranu i wyślij go Koziemu Adminowi” z aparatem (było 📸), naklejka pakietu
  z polem `naklejkaIkona` dostaje ikonkę za tekstem (Humbaczy Ładunek: „DLA WIELORYBÓW” + `wieloryb`, było 🐋);
- `dekorator.js`: kłódki przy zablokowanych miejscach półki, przy roślinkach do zdobycia, przy zakrytych zdjęciach
  (duża `uiIcon("klodka")` zamiast 🔒) i przy ozdobach „za granie” — `uiIcon("klodka", { inline: true })`; przycisk
  „Kup” za piórka `[data-buy-decor]` z piórkiem (było 🪶); nagłówek działu „Premium” z błyskiem `uiIcon("blysk", {
inline: true })` (było „Premium ✨”);
- `shared/meta/wypluffki.js`: `PACKAGES` — `humbak.naklejka = "DLA WIELORYBÓW"`, `naklejkaIkona: "wieloryb"`;
- `shared/menu/owl-tab.js` (karta „Sowi Butik” w zakładce Sowa): saldo „N piórek” i przyciski zakupu z piórkiem
  `uiIcon("piorko", { inline: true })` (było 🪶), stroje `shopIcon("outfit:<klucz>")`, kózki `shopIcon("kozki")`.

**CSS**: `shared/dziupla/dziupla.css` — `.dz-icon-svg { display: block; width: 1.2em; height: 1.2em }` (na kafelku —
wielkość dawnych emoji, które rysowały się większe niż 1em), `.dz-icon-svg.is-inline { display: inline-block; width:
1.25em; height: 1.25em; vertical-align: -0.28em }` (w tekście), `.dz-topup-spinner .dz-icon-svg { width: 1em; height:
1em }` (kręcąca się sówka); `shared/menu/menu.css` — `.menu-shop-icon .dz-icon-svg { display: block; width: 1.2em;
height: 1.2em }` i ta sama reguła `.dz-icon-svg.is-inline`.

Rysunek Packi był przez chwilę (K9) stałą `PACKA_SVG` w `shared/dziupla/art.js` — przeniesiony tu jako
`ITEMS["farma:packa"]`, a `PACKA_SVG` usunięta.

### Gość Sowiego Eventu (Analiza 15, od 2026-12-28)

`main.js`: `loadGuest()` po `cloud.ready` i przy każdej zmianie `cloud.eventy.onZmiana` — tylko gdy `cloud.eventy.aktywny()`
coś zwraca — wczytuje `import("../../SowieEventy/silnik/dziupla.js")` (raz; błąd → wpis w konsoli i ponowna próba przy
następnej zmianie, Dziupla działa dalej) i woła `createGosc({ cloud, platform, sound, bubble, onNagroda })`, gdzie `onNagroda` rysuje od nowa karty i pokój (`renderCards()`, `renderRoom()`), bo nagrodą może być gra albo ozdoba; `bubble(tekst)` zmienia
dymek Sówki. Adres z nazwą arkusza działającego eventu (`guest.adres()`: `index.html#sledztwo` — Teczka Sowy Noir, `index.html#receptury` — Księga Sowy Alchemik, `index.html#poczta` — torba Sowy Czarodziej, `index.html#neonowo` — zadania Sowy Cyberpunk, `index.html#zapasy` — półka Sowy Postapo, `index.html#potwor` — sprawa Sowiedźmina, `index.html#duszki` — półka Sowy Duszkołap, `index.html#zombie` — dyżur Sowy Zombie, `index.html#przygody` — kampania Kozy Kamerdyner) od razu go otwiera. `sound(nazwa, opcje)` Dziupli przyjmuje głośność i wysokość (`{ volume, pitch }`, jak `play` w `shared/engine/audio.js`) — używają ich finały eventów. Bez włączonego eventu Dziupla nie pobiera żadnego pliku
z `SowieEventy/`. Okno, karta, lupy i Teczka: `SowieEventy/docs/Documentation.md`.

### Złota k20 i rzut dnia (od 2026-12-31)

Nagroda za event „Krytyczne Hu-hu”, pierwsza zabawka z rysunkiem. Stoi na podłodze przed dużą rośliną, na poduszeczce, i raz dziennie wróży.

- **`rzut-dnia.js`** (czyste funkcje): `WROZBY` — 20 zdań, numer na kostce to miejsce na liście; `piorkaZaRzut(wynik)` — 5 piórek za 20,
  1 za 1, poza tym 0; `wynikDnia(profil, dzien)` — wynik zapisany tego dnia albo 0; `rzucDzis({ cloud, academy, dzien, los })` →
  `{ wynik, nowy, tekst }`. Zapis: `profil.dziupla.rzut = { dzien, wynik }`, jedno pole nadpisywane codziennie, więc na drugim telefonie jest
  ten sam wynik. Drugi rzut tego samego dnia niczego nie zmienia, tylko przypomina („Dziś było: …”). Piórka daje
  `SowieAcademy.award("feature:rzut:<dzień>", 0, piorka, "Złota k20", "Wypadło …")` — najwyżej raz na dzień.
- **`toySvg(id, wynik)`** (`art.js`, 64 × 64): złota k20 `#f0b429` z jasną ścianką `#ffe08a` na bordowej poduszce `#a3324e`. Bez dzisiejszego
  rzutu ma „?” i dwa błyski, potem dzisiejszą liczbę. Inne zabawki nie mają rysunku (`""`).
- **`main.js`**: `renderToy()` rysuje zabawkę z miejsca `placed.zabawka` (woła ją `renderRoom()`) i chowa przycisk, gdy rysunku nie ma. Stuknięcie:
  `klik`, 11 kroków po 90 ms z losową liczbą i klasą `is-turla`, a na końcu wynik na kostce i wróżba w dymku Sówki (`is-wrozba`); przy 20
  dźwięk `rekord`. Dzień to `dayKey()` z `shared/meta/academy.js`. Przy „Mniej ruchu” i przy powtórnym stuknięciu wynik jest od razu.
- **CSS**: `.dz-toy` — `right: --dz-floor × 0,5`, `bottom: 2px`, bok 0,3 × `--dz-floor`, najmniej 44 px; `is-turla` podskakuje i obraca kostkę dwa razy
  po 0,45 s (`dz-toy-hop`, `dz-toy-roll`). `.dz-bubble.is-wrozba` jest szerszy (do 88%), żeby nie zasłaniał Sówki.

### Dekorator Dziupli (etap D4, 2026-11-29)

Analiza 7, rozdz. 6. Arkusz „Dekorator Dziupli” (`openSheet`, `data-sheet="dekorator"`) otwiera „Dekoruj” na dolnym
pasku, stuknięcie miejsca na półce w pokoju (od D4 `button.dz-slot` z `aria-label` „Miejsce N na półce — postaw
roślinkę / zmień roślinkę” — od razu wybór dla tego miejsca) i adres `./#dekorator`.

- **`dekorator.js`**: `DECOR_SAVE_MS = 1000` (zapis zmiany miejsca — `placeDecor`, klucz po kluczu), `PLANT_GROUPS`
  (Sowie Ogrody `ogrody`, Łącz i Hoduj `szklarnia`, Sowie Trójki `trojki`, od F9 Sowia Farma `farma`); `placedLabel(miejsce, id, zdjęcia)` —
  „Pusto”, tytuł zdjęcia z Galerii albo nazwa ozdoby; **`decorOptions(miejsce, kontekst, placed)`** (czysta funkcja) →
  `{ id, label, text, state, price, share, premium, drawn, selected }`, `state`: `wkrotce` (bez rysunku — `isDrawn`),
  `premium` (za Wypluffki, nieposiadana), `piorka` (za piórka, warunek niespełniony), `zablokowane` (za granie — `share`
  z `goalProgress`), `masz`, `wybrane`; nagrody eventu nie ma na liście, dopóki gracz jej nie zdobędzie (byłaby niespodzianką zdradzoną za wcześnie); **`openDecorator({ cloud, store, academy, gallery, trigger, slot, onChange })`**
  → `{ root, close(), show(miejsce) }`:
  - **lista miejsc** — „Półka z roślinkami z gier”: `button.dz-place[data-place="polka-N"]` (nazwa roślinki albo
    „Pusto — stuknij, żeby postawić roślinkę”), niedostępne miejsca 4–5 `[data-place-locked]` z kłódką, warunkiem
    i ceną w Wypluffkach (stuknięcie — wyjaśnienie: kupić w Sowim Butiku, zakładka Dziupla); „Pokój”: wszystkie
    `SLOTS` z tym, co stoi (`[data-place="<miejsce>"]`);
  - **półka** — „← Wszystkie miejsca” `[data-decor-back]`, tytuł „Półka — miejsce N” (`.dz-decor-title`), „Pusto”
    `[data-pick-empty]` (`aria-pressed`), grupy roślinek z licznikiem „(odblokowane z wszystkich)”, kafelek z miniaturą
    `canvas.dz-plant-preview[data-plant-preview]` 64 × 72 (`drawPotPlant` z `fitPlantScale`, doniczki jak na półce),
    nazwa, „Postaw” / „Stoi tu” `[data-pick]` albo kłódka z opisem, skąd roślinka (`shelfPlants().text`);
  - **obrazek** — odblokowane zdjęcia Galerii (miniatura `thumbUrl(zdjęcie, 400)`, tytuł, „Powieś” / „Wisi”), licznik
    „(odblokowane z wszystkich)”, „Pusto”, dopisek o odblokowywaniu w grach;
  - **pozostałe miejsca** — „Pusto” (tylko gdzie wolno), „Za granie i za piórka” i „Premium” z rysowanym błyskiem `uiIcon("blysk")` (do 2026-12-06 „Premium ✨”; kafelek z ramką
    legendarną): „Stoi tu” / „Postaw” `[data-pick]`, „cena” z rysowanym piórkiem (do 2026-12-06 🪶) `[data-buy-decor]` (okno `store.confirm` „Kupić
    w Dekoratorze?” → `buyDecor`), „● cena” `[data-buy-premium]` (`store.purchase` — ten sam zakup co w Sowim Butiku,
    po nim „Postaw teraz”), „Wkrótce” (wyłączony) albo pasek postępu `.dz-decor-progress` (zielony `--monstera`);
    „Przywróć domyślne” `[data-pick-default]`;
  - odświeża się po zmianie portfela i piórek (z zachowaniem przewinięcia i fokusu kafelka), sprząta nasłuchy przy
    zamknięciu (także Escape — `onClose` arkusza).
- **`art.js`**: `DRAWN_DECOR` — ozdoby z gotowym rysunkiem (ozdoby domyślne wszystkich miejsc, Sowi storczyk jako duża
  roślina, złote doniczki, od 2026-12-30 Lampka z duszkami, od 2026-12-31 Złota k20 i Kapeć Kapciulhu), `isDrawn(id)`. `cushionSvg(id)` 100 × 30 —
  poduszka albo, dla `miejsce:kapec`, fioletowy kapeć `#8f6fae` z futerkiem, w którym siedzi Sówka. Reszta — „Wkrótce” do D5.
- **`state.js`**: `buyDecor(id, { cloud, academy, now })` → `{ ok }` albo `{ ok: false, reason: "unknown" | "owned" |
"feathers" | "offline" }` — tylko ozdoby za piórka (`feathers`, bez `premium`), `academy.spend(cena)`, dziennik
  `shop.purchases["decor:<id>"]` (przez `shopState` — reszta `profil.shop` bez zmian), ozdoba od razu na swoim
  miejscu (`placeDecor`), zdarzenie `sowie:shop-changed`; zapis po `SAVE_DELAY_MS`.
- **`butik.js`** — `createStore` ma też `confirm({ title, text, trigger, confirmLabel = "Kup", onConfirm })`.
- **`main.js`** — `decorate(trigger, miejsce)` → `openDecorator({ …, onChange: renderRoom })`; hak
  `SowiaDziupla.decorate(miejsce)`.
- **`dziupla.css`** — `.dz-slot` jako przycisk bez tła i ramki; `.dz-places` (siatka 8 px), `.dz-place` (karta
  `#fff6e3` z ramką 2 px, `is-locked` — przerywana, 0,8), `.dz-decor-title` 17 px, `.dz-plant-preview` 64 × 72,
  `.dz-photo-thumb` (4:3, ramka `#a8743f`), `.dz-decor-progress` (8 px, zielony pasek).
- `sw.js` **v19** — `shared/dziupla/dekorator.js` w `SHELL` (127 plików).

## Sowi Pupil w menu, Dziupli i Akademii (Analiza 17)

Sowi Pupil (`SowiPupil/`, `SowiPupil/docs/Documentation.md`) to ósma zwykła gra: opieka nad kózką, sówką albo humbaczkiem.
Widać ją od razu wszędzie poza wersją demo (`demo: false`). Zapis: dokument gry `pupil` (`GAME_IDS`), reguły opublikowane
2026-12-29.

**Karta:** przystanek „8. Pokoik”, opis „Przygarnij kózkę, sówkę albo humbaczka: karm, głaszcz, baw się i patrz, jak rośnie.”,
biom `["#ffe3d3", "#fff4c7"]`. Rekord na karcie: `petsText` — jedno zwierzątko „Twój Pupil: <etap>”, więcej — ich liczba.
Ilustracja (`SCENES.pupil` w `shared/menu/games.js`): ziemia od 1,86 w kolorze `rogi`, trzy koszyki z Maluszkami
(`pupil-koza`, `pupil-sowa`, `pupil-humbak`, szerokość 1,28, dół na 2,12), pierwszy na `x` 1,72 (karta węższa niż 4,2) albo
2,2, odstęp `min(1,16; (szerokość − pierwszy − 0,55) / 2)`. Co 1,2 s podskakuje następny (`hop(czas, 1,2, 0,14)`), a nad nim
wznosi się i gaśnie różowe serduszko (krzywe Béziera, 0,34 w prawo od koszyka, z 1,12 na 0,62). Z lewej (0,66 albo 0,95;
2,05) cieszy się Sówka gracza.

**Zadania dnia** (`TASK_POOL`; pole `po` — nazwa metryki; zadanie wchodzi do puli dopiero, gdy jest ona większa od zera, żeby
gra nie wymuszała przygarnięcia zwierzątka): `pupil-play` „Pobaw się 2 razy ze swoim Pupilem” (`pupilPlays`, `delta` 2)
i `pupil-care` „Zadbaj o Brzuszek, Humor i Czystość swojego Pupila” (`pupilCared`, `delta` 1), oba z `po: "pupilPets"`.

**Metryki** (`normalizeEvent`, wartości ze stanu gry): `pupilVisits`, `pupilPets`, `pupilSpecies`, `pupilStage`
(1 Maluszek – 4 Dorosły), `pupilTastes` (gatunki z kompletem smaków), `pupilStickers`, `pupilPlays` (zabawy), `pupilCared` (zadbane dni).

**Osiągnięcia** (`{ id, nazwa, cel, XP / piórka }`), przed osiągnięciami Fiolek: `nowy-domownik` „Nowy domownik” (`pupilPets` 1;
60 / 6), `ale-zmiana` „Ale zmiana!” (`pupilStage` 2; 80 / 8), `smakowanie-swiata` „Smakowanie świata” (`pupilTastes` 1;
100 / 10), `dzielny-pacjent` „Dzielny pacjent” (`pupilStickers` 1; 80 / 8), `duma-opiekuna` „Duma opiekuna” (`pupilStage` 4;
150 / 15), `cala-gromadka` „Cała gromadka” (`pupilSpecies` 3; 150 / 15). Ikonki (`shared/meta/achievement-icons.js`; główka
kózki — pomocnik `goatHead(transform)`):

```js
/**
 * Kremowa główka kózki — ten sam rysunek co kózka Sowiego Butiku (shared/dziupla/butik-icons.js, siatka 40 × 40
 * zmniejszona do 32 × 32): rogi, opadające uszka z różowym środkiem, podłużny pyszczek, oczka, różowy nosek
 * z dziurkami i bródka; `transform` przesuwa i zmniejsza całość.
 */
function goatHead(transform = "") {
  return `<g transform="${transform} scale(.8)"><g stroke="${K}" stroke-width="2" stroke-linejoin="round">
    <path d="M14.5 11 Q10 3.5 15 1.6 Q14.6 6 17.6 9.6 Z M25.5 11 Q30 3.5 25 1.6 Q25.4 6 22.4 9.6 Z" fill="#d9c7a0"/>
    <ellipse cx="8.6" cy="16" rx="5.6" ry="2.8" transform="rotate(18 8.6 16)" fill="#f3e3c8"/>
    <ellipse cx="31.4" cy="16" rx="5.6" ry="2.8" transform="rotate(-18 31.4 16)" fill="#f3e3c8"/>
    <path d="M18.4 32 L20 38 L21.6 32 Z" fill="#fffaf2"/>
    <path d="M12 13.5 Q12 8.6 20 8.6 Q28 8.6 28 13.5 L27.2 26 Q26.4 33.4 20 33.4 Q13.6 33.4 12.8 26 Z" fill="#fffaf2"/>
    <ellipse cx="20" cy="28.2" rx="5" ry="3.6" fill="#ffc2d1" stroke-width="1.5"/></g>
    <ellipse cx="8.4" cy="16" rx="3" ry="1.1" transform="rotate(18 8.4 16)" fill="#ffc2d1"/>
    <ellipse cx="31.6" cy="16" rx="3" ry="1.1" transform="rotate(-18 31.6 16)" fill="#ffc2d1"/>
    <circle cx="16.2" cy="18.6" r="1.8" fill="${K}"/><circle cx="23.8" cy="18.6" r="1.8" fill="${K}"/>
    <circle cx="15.7" cy="18" r=".6" fill="#fff"/><circle cx="23.3" cy="18" r=".6" fill="#fff"/>
    <circle cx="18.4" cy="28" r=".8" fill="${K}"/><circle cx="21.6" cy="28" r=".8" fill="${K}"/>
    ${gloss(15.5, 12, 2.2, 1)}</g>`;
}

  // Nowy domownik (Sowi Pupil): wiklinowy koszyk, znad którego zagląda Kózka, i serduszko.
  "nowy-domownik": svg(`
    ${goatHead("translate(5.6 2.4) scale(.66)")}
    <path d="M3 18.6 H29 L26.4 28 Q25.8 30 23.6 30 H8.4 Q6.2 30 5.6 28 Z" fill="#e0b173" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M9 21.6 V28 M14 21.6 V28.4 M19 21.6 V28.4 M24 21.6 L23.4 28 M5.4 24.6 H26.8" stroke="#b98d5f" stroke-width="1.3" stroke-linecap="round"/>
    <rect x="1.8" y="16.4" width="28.4" height="4.6" rx="2.3" fill="#f0c98f" stroke="${K}" stroke-width="1.4"/>
    ${heart(27.4, 6.2, 1.2)}`),
  // Ale zmiana! (pierwszy Wielki dzień): miarka wzrostu z podziałką, zielona strzałka w górę i gwiazdka.
  "ale-zmiana": svg(`
    <rect x="4" y="2" width="10" height="28" rx="2.4" fill="#ffd54a" stroke="${K}" stroke-width="1.5"/>
    <path d="M14 7 H9.6 M14 11.6 H11.2 M14 16.2 H9.6 M14 20.8 H11.2 M14 25.4 H9.6" stroke="${K}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M6.4 5 V26" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
    <path d="M22.6 29 V17.6 H18.4 L25 9.4 L31 17.6 H27.2 V29 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.5" stroke-linejoin="round" transform="translate(-.6 0)"/>
    ${star(24.4, 4.8, 3.4)}`),
  // Smakowanie świata (wszystkie smaki gatunku): różowa miseczka z sianem, marchewką i listkiem, nad nią serduszko.
  "smakowanie-swiata": svg(`
    <path d="M9 17 Q8 8.6 12.6 6.4 Q15 11 12.8 17 Z" fill="#7cc96a" stroke="${K}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M17 18 L23.4 6.6 Q27 6.6 27 10.6 L21 18.6 Z" fill="#ff9a4d" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M24.6 7 L25.4 3 M26.4 8 L29.6 5.4" stroke="#3fae6a" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M6 18 Q9.6 11.6 16 13 Q22.4 11.6 26 18 Z" fill="#f4d35e" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M2.6 17.4 H29.4 Q28.6 29.4 16 29.4 Q3.4 29.4 2.6 17.4 Z" fill="#ff9fb2" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M6 20.4 Q7 24.4 10.4 26" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
    ${heart(17, 23.6, 1.2, "#fffaf2")}`),
  // Dzielny pacjent (wyleczona dolegliwość): plaster na ukos z serduszkiem i złota gwiazdka.
  "dzielny-pacjent": svg(`
    <g transform="rotate(-38 15 18)">
      <rect x="1.4" y="12" width="27.2" height="12" rx="6" fill="#ffd2b0" stroke="${K}" stroke-width="1.5"/>
      <rect x="9" y="12" width="12" height="12" fill="#fff6ec" stroke="${K}" stroke-width="1.2"/>
      <path d="M5 15.4 Q6 14.4 7 14.4" stroke="#fff" stroke-width="1.2" stroke-linecap="round" fill="none"/>
      <g fill="#e0a77f"><circle cx="5" cy="18" r=".8"/><circle cx="6.8" cy="20.6" r=".8"/><circle cx="25" cy="18" r=".8"/><circle cx="23.2" cy="15.4" r=".8"/></g>
    </g>
    ${heart(15, 18, 1.4)}
    ${star(25.6, 25.4, 3.6)}${star(6, 6, 2.2)}`),
  // Duma opiekuna (dorosłe zwierzątko): kotylion z różowych płatków z serduszkiem i dwiema wstążkami.
  "duma-opiekuna": svg(`
    <path d="M10.4 18 L7 30 L12 27.4 L15 31 L17 20 Z M21.6 18 L25 30 L20 27.4 L17 31 L15 20 Z" fill="#9b6ddb" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/>
    <g fill="#ff9fb2" stroke="${K}" stroke-width="1.2">${Array.from({ length: 10 }, (_, index) => {
      const angle = (index * Math.PI) / 5;
      return `<circle cx="${(16 + Math.cos(angle) * 8.4).toFixed(2)}" cy="${(12 + Math.sin(angle) * 8.4).toFixed(2)}" r="3"/>`;
    }).join("")}</g>
    <circle cx="16" cy="12" r="7.6" fill="#ffe08a" stroke="${K}" stroke-width="1.4"/>
    ${gloss(12.8, 8.6, 1.9, 0.9, -35)}
    ${heart(16, 12.6, 1.6)}`),
  // Cała gromadka (trzy gatunki): główki Sówki, Humbaczka i Kózki przytulone do siebie.
  "cala-gromadka": svg(`
    <g stroke="${K}" stroke-width="1.3" stroke-linejoin="round">
      <path d="M2.6 15.6 L3.4 8.8 L7.4 11 Q9.6 10.2 11.8 11 L15.8 8.8 L16.6 15.6 Q17.6 26 9.6 26 Q1.6 26 2.6 15.6 Z" fill="#a9764c"/>
      <circle cx="6.8" cy="16" r="2.9" fill="#fff"/><circle cx="12.4" cy="16" r="2.9" fill="#fff"/>
      <path d="M8.4 18.8 H10.8 L9.6 21.2 Z" fill="#f59e3b" stroke-width="1"/>
    </g>
    <circle cx="7.2" cy="16.2" r="1.3" fill="${K}"/><circle cx="12" cy="16.2" r="1.3" fill="${K}"/>
    ${goatHead("translate(14.6 -.4) scale(.54)")}
    <path d="M13 26 Q13 17.6 22 17.6 Q31 17.6 31 26 Q31 30.6 22 30.6 Q13 30.6 13 26 Z" fill="#4d8fd1" stroke="${K}" stroke-width="1.4"/>
    <path d="M15.2 27 Q22 31.6 28.8 27 Q27 30 22 30 Q17 30 15.2 27 Z" fill="#eaf7ff"/>
    <circle cx="17.8" cy="23.4" r="1.2" fill="${K}"/><circle cx="26.2" cy="23.4" r="1.2" fill="${K}"/>
    <path d="M20 25.2 Q22 26.8 24 25.2" fill="none" stroke="${K}" stroke-width="1.1" stroke-linecap="round"/>
    <circle cx="16" cy="25.6" r="1" fill="#ff9fb2"/><circle cx="28" cy="25.6" r="1" fill="#ff9fb2"/>
    ${heart(17.4, 5.4, 1)}`),
```

## Sowie Fiolki w menu, Dziupli i Akademii (Analiza 16)

Sowie Fiolki (`SowieFiolki/`, `SowieFiolki/docs/Documentation.md`) to nagroda za event Sowa Alchemik. Gra jest w rejestrze
(`nagroda: "gra:fiolki"`), ale dopóki `profil.eventy.nagrody["gra:fiolki"]` jest puste, nie ma jej w żadnym miejscu:

| Miejsce                                    | Jak jest ukryta                                        |
| ------------------------------------------ | ------------------------------------------------------ |
| karty w Dziupli i dawnym menu              | `renderGameCards({ include })`, po zdobyciu `odkryj()` |
| karty w wersji demo                        | `demo: false`                                          |
| Rekordy                                    | `recordsCard()` pomija grę                             |
| instrukcje („Jak grać”)                    | `renderGuidesTab({ include })`                         |
| zadania dnia, osiągnięcia (licznik „/ 43”) | pole `nagroda` w `TASK_POOL` i `ACHIEVEMENTS`          |
| „Powtórz samouczki”                        | `TUTORIAL_GAMES` bez gier, których gracz nie ma        |
| bezpośredni adres `SowieFiolki/`           | ekran „Ta pracownia czeka na Alchemika”                |

Karta pojawia się bez odświeżania strony: po dopisaniu nagrody `createGosc` woła `onNagroda`, a Dziupla `renderCards()`
(`odkryj()`, `prepareCard`, rekordy, `layout()`). W menu to samo robi `updateRecords()` po każdym wczytaniu profilu. „Pierwsze
kroki” i zdjęcie Galerii nie wymagają Fiolek (tylko ośmiu zwykłych gier). Opisy strony (`index.html`, `menu.html`) mówią o ośmiu grach, żeby
nie zdradzać niespodzianki.

**Karta:** przystanek „9. Pracownia” (od 2026-12-29 ósmy jest „Pokoik” Sowiego Pupila), opis „Przelewaj kolorowe eliksiry, aż każdy kolor trafi do swojej fiolki.”, biom
`["#d8c6f2", nieboDol]`. Ilustracja — cykl 4 s: lewa fiolka unosi się (0,4–1 s), przelewa złotą porcję do środkowej
(1–1,9 s), wraca (2–2,5 s), środkowa dostaje korek (2,1–2,4 s), a Sówka podskakuje. Rysunek (`shared/menu/games.js`):

```js
// Sowie Fiolki: fiolka z porcjami eliksiru od dna (`[kolor, ile z porcji]`), dno w (x, y); `tilt` — obrót wokół wylotu.
const VIAL = Object.freeze({ width: 0.46, height: 1.2, portion: 0.33 });
function vial(context, x, y, portions, { tilt = 0, cork = 0 } = {}) {
  const { width, height, portion } = VIAL;
  const r = width / 2;
  const glass = () => {
    context.beginPath();
    context.moveTo(-r, 0);
    context.lineTo(-r, height - r);
    context.arc(0, height - r, r, Math.PI, 0, true);
    context.lineTo(r, 0);
    context.closePath();
  };
  context.save();
  context.translate(x, y - height);
  context.rotate(tilt);
  context.lineJoin = "round";
  context.lineCap = "round";
  glass();
  context.fillStyle = "rgba(255, 255, 255, 0.8)";
  context.fill();
  context.save();
  context.clip();
  let bottom = height;
  for (const [color, amount] of portions) {
    context.fillStyle = color;
    context.fillRect(-r, bottom - portion * amount, width, portion * amount + 0.01);
    bottom -= portion * amount;
  }
  context.restore();
  glass();
  context.strokeStyle = COLORS.kontur;
  context.lineWidth = 0.045;
  context.stroke();
  context.strokeStyle = "rgba(255, 255, 255, 0.9)";
  context.lineWidth = 0.05;
  context.beginPath();
  context.moveTo(-r * 0.5, 0.2);
  context.lineTo(-r * 0.5, height * 0.62);
  context.stroke();
  if (cork > 0) {
    context.globalAlpha *= cork;
    context.fillStyle = COLORS.rogi;
    context.strokeStyle = COLORS.kontur;
    context.lineWidth = 0.04;
    context.beginPath();
    context.rect(-r * 0.68, -0.17 - (1 - cork) * 0.25, r * 1.36, 0.2);
    context.fill();
    context.stroke();
    context.globalAlpha /= cork;
  }
  context.fillStyle = COLORS.wodaJasna;
  context.strokeStyle = COLORS.kontur;
  context.lineWidth = 0.04;
  context.beginPath();
  context.rect(-r - 0.05, -0.04, width + 0.1, 0.1);
  context.fill();
  context.stroke();
  context.restore();
}

// Pracownia: lewa fiolka unosi się i przelewa złotą porcję do środkowej, ta się zapełnia i dostaje korek, a Sówka
// podskakuje z radości (cykl 4 s).
SCENES.fiolki = function fiolki(context, atlas, time, w, state) {
  ground(context, w, 2.05, COLORS.rogi);
  const cycle = time % 4;
  const ease = (from, to) => {
    const t = Math.min(1, Math.max(0, (cycle - from) / (to - from)));
    return t * t * (3 - 2 * t);
  };
  const lift = ease(0.4, 1) - ease(2, 2.5);
  const poured = ease(1, 1.9);
  const cork = ease(2.1, 2.4);
  const step = 0.72;
  const x0 = Math.max(2.05, w / 2 - 0.15);
  const y = 2;
  const { height, portion } = VIAL;
  const target = [x0 + step, y];
  vial(context, target[0], target[1], [[COLORS.zloto, 2 + poured]], { cork });
  vial(context, x0 + step * 2, y, [
    [COLORS.policzki, 2],
    [COLORS.niebieski, 1],
  ]);
  // Strumień wpada do środkowej fiolki, dopóki porcja się przelewa.
  if (poured > 0 && poured < 1) {
    context.strokeStyle = COLORS.zloto;
    context.lineWidth = 0.09;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(target[0], y - height - 0.12);
    context.lineTo(target[0], y - portion * (2 + poured));
    context.stroke();
  }
  // Przelewana fiolka: nad środkową, przechylona w prawo (obrót wokół wylotu).
  vial(
    context,
    x0 + (step - 0.12) * lift,
    y - 0.22 * lift,
    [
      [COLORS.niebieski, 2],
      [COLORS.zloto, 1 - poured],
    ],
    { tilt: 1.75 * lift },
  );
  const cheering = cycle > 2.3;
  state.owl.set(cheering ? "radosc" : "stoi");
  drawOwl(context, atlas, 0.95, 2.05 - (cheering ? hop(cycle - 2.3, 0.6, 0.14) : 0), {
    state: state.owl.state(),
    size: 1.0,
    cosmetic: state.cosmetic,
  });
};
```

**Osiągnięcia** (`{ id, nazwa, cel, XP / piórka }`): `pierwsza-fiolka` „Pierwsza fiolka” (`fiolkiSolved` 1; 60 / 6),
`pelny-stojak` „Pełny stojak” (`fiolkiSolved` 25; 100 / 10), `wielkie-dzielo` „Wielkie Dzieło” (`fiolkiLevel` 5; 150 / 15),
`wlasna-receptura` „Własna receptura” (`fiolkiMixes` 5; 120 / 12). Ikonki (`shared/meta/achievement-icons.js`):

```js
  // Pierwsza fiolka (Sowie Fiolki): zakorkowana fiolka z różowym eliksirem i serduszkiem.
  "pierwsza-fiolka": svg(`
    <path d="M10 8 V21.4 A6 6 0 0 0 22 21.4 V8 Z" fill="#eef8ff" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M11 13 H21 V21.4 A5 5 0 0 1 11 21.4 Z" fill="#ff9fc4"/>
    <path d="M11 13 q2.5 -1.6 5 0 t5 0 v1.6 h-10 Z" fill="#ffd0e2"/>
    <path d="M12.8 11 V20" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/>
    <rect x="8.4" y="6.4" width="15.2" height="3" rx="1.5" fill="#eef8ff" stroke="${K}" stroke-width="1.3"/>
    <rect x="11.6" y="2" width="8.8" height="5" rx="1.6" fill="#c98a4f" stroke="${K}" stroke-width="1.3"/>
    ${heart(17, 19.4, 1)}`),
  // Pełny stojak (25 plansz): drewniany stojak z trzema fiolkami — malinową, cytrynową i miętową — i gwiazdka.
  "pelny-stojak": svg(`
    ${[
      [5, "#e8465a"],
      [13, "#ffd23f"],
      [21, "#8fe8cf"],
    ]
      .map(
        ([x, color]) =>
          `<path d="M${x} 9 V21 A3 3 0 0 0 ${x + 6} 21 V9 Z" fill="${color}" stroke="${K}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${x + 1.7} 11.4 V19.6" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".85"/><rect x="${x + 0.8}" y="5.8" width="4.4" height="3.6" rx="1.1" fill="#c98a4f" stroke="${K}" stroke-width="1.1"/>`,
      )
      .join("")}
    <rect x="2" y="24.4" width="28" height="4.4" rx="2" fill="#b98d5f" stroke="${K}" stroke-width="1.4"/>
    <path d="M2.6 15.4 H29.4" stroke="${K}" stroke-width="3.6" stroke-linecap="round"/><path d="M2.6 15.4 H29.4" stroke="#b98d5f" stroke-width="1.6" stroke-linecap="round"/>
    ${star(27.4, 5.2, 3.4)}`),
  // Wielkie Dzieło (najtrudniejszy poziom): stożkowa kolba ze złotym eliksirem, z której wylatują iskierki.
  "wielkie-dzielo": svg(`
    <path d="M12.6 8 H19.4 V15 L26.4 26 Q28 29.8 24 29.8 H8 Q4 29.8 5.6 26 L12.6 15 Z" fill="#eef8ff" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M10.4 20.4 H21.6 L25.2 26.4 Q26.2 28.8 23.8 28.8 H8.2 Q5.8 28.8 6.8 26.4 Z" fill="#ffd54a"/>
    <path d="M10.4 20.4 q2.8 -1.5 5.6 0 t5.6 0 l1 1.7 H9.4 Z" fill="#fff0b3"/>
    <path d="M14.2 10.4 V15.4 L11.8 19" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>
    <rect x="10.8" y="6.6" width="10.4" height="3" rx="1.5" fill="#eef8ff" stroke="${K}" stroke-width="1.3"/>
    ${star(16, 25, 2.6)}
    ${star(16, 3, 2.4)}${star(24.4, 6.4, 2)}${star(7.6, 6.4, 2)}`),
  // Własna receptura (5 własnych mieszanek): zlewka z trzema warstwami eliksiru i drewnianą łyżką.
  "wlasna-receptura": svg(`
    ${rod("M23.6 2.6 L15.6 20", "#c98a4f", 1.8)}
    <path d="M5 9 H27 L25.4 26.4 Q25 29.6 22 29.6 H10 Q7 29.6 6.6 26.4 Z" fill="#eef8ff" fill-opacity=".72" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M6.6 16 H25.4 L25 20.2 H7 Z" fill="#ff9fc4"/>
    <path d="M7 20.2 H25 L24.6 24.4 H7.4 Z" fill="#8fe8cf"/>
    <path d="M7.4 24.4 H24.6 L24.4 26.4 Q24.1 28.6 22 28.6 H10 Q7.9 28.6 7.6 26.4 Z" fill="#9b6ddb"/>
    <path d="M9 12.4 L9.6 19" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>
    ${star(5.4, 5, 2.6)}`),
```

## Sowie Eventy (`SowieEventy/`, Analiza 15 — od 2026-12-28)

Eventy: gość w Dziupli zleca zadanie, a gracz wykonuje je w grach. „Kto liże cukierki?” z Sową Noir (`noir`) chowa po
jednej wskazówce w siedmiu grach. „Eliksir Dobrego Hu-hu” z Sową Alchemik (`alchemik`, Analiza 16) liczy zwykłą grę na Farmie,
kończy się sortowaniem fiolek i daje nową grę Sowie Fiolki. „Listy z Wysokiej Dziupli” z Sową Czarodziej (`czarodziej`, Analiza 18)
czekają w ośmiu grach na swoich adresatów, dają się czytać i kończą się trzema zaklęciami rysowanymi palcem. „Bunt Tostera
3000” z Sową Cyberpunk (`cyberpunk`, Analiza 19) otwiera na Farmie Neonowo — miejsce wypraw z własnymi przeciwnikami i bossem —
i kończy się powtarzaniem hasła. „Ostatnia czysta skarpetka” z Sową Postapo (`postapo`, Analiza 20) kładzie na Farmie skrzynki
z zapasami i mydłem, gracz pierze ubrania w wannie i paruje skarpetki, a w nagrodę dostaje strój i nową postać na wyprawy.
„Sowiedźmin i Potwór z Grządek” (`sowiedzmin`, Analiza 21) zaczyna się na Farmie przy portalu: gracz szuka zgubionego ekwipunku, miesza
trzy eliksiry w Sowich Fiolkach, bada ślady z amuletem i skreśla potwory w Księdze, a w nagrodę dostaje strój i strach na wróble „Leszy”.
„Pogotowie Duszkowe” z Sową Duszkołap (`duszki`) rozrzuca osiem duszków po ośmiu grach; wytropionego łapie się światłem na strychu,
w arkuszu Dziupli, a w nagrodę gracz dostaje strój i lampkę do pokoju.
„Noc Żywych Warzyw” z Sową Zombie (`zombie`) dzieje się w namiocie przychodni „Anty-Bul” na Farmie: nocna obrona pola, badania i lek
w Sowich Fiolkach; w nagrodę strój i Koza Kamerdyner, która zostaje w domu na Farmie i rano pomaga.
„Krytyczne Hu-hu” z Kozą Kamerdyner jako Mistrzem Gry (`mistrz`) rozrzuca podręczniki i kostki po dziewięciu grach; w Dziupli rozgrywa się
nimi cztery przygody, każdą według innych zasad kostek, a w nagrodę gracz dostaje strój i Złotą k20. Dodatek do eventu to trzy następne
przygody dla chętnych, także po zakończeniu; za nie jest Kapeć Kapciulhu do pokoju.
Dokładny opis folderu, silnika i zapisu: `SowieEventy/docs/Documentation.md`.
Wspólna warstwa ma dla eventów trzy rzeczy: sterowanie `SowieCloud.eventy` (rozdział niżej), nagrody-skórki w katalogu
`shared/meta/wypluffki.js` i ich wygląd w `shared/world/species.js`.

## Dźwięki (`assets/audio/`, `scripts/make-audio.mjs`) — etap E2c

Wszystkie dźwięki są syntezowane kodem (własna twórczość, CC0 — `assets/audio/LICENSES.md`); `node scripts/make-audio.mjs` (ok. 70 s) generuje pliki i manifest, wynik jest powtarzalny (generator losowy `mulberry32` z ziarnem zależnym od nazwy). Zależność deweloperska `@breezystack/lamejs` **1.2.7** (czysty JavaScript, LGPL-3.0) koduje MP3; nie trafia na stronę.

- **Syntezator** (44,1 kHz, `Float32Array`): obwiednia ADSR (`envelope`), oscylatory o ograniczonym paśmie (suma harmonicznych do połowy częstotliwości próbkowania, max 40: sinus, prostokąt, piła, trójkąt; albo własna lista harmonicznych), szum, `voice(wyjście, start, długość, { frequency (liczba albo funkcja czasu), wave, env, gain, vibrato { rate, depth, delay }, lowpass (liczba albo funkcja), pan, harmonics })` (mono albo stereo z panoramą równej mocy), filtry: pasmowy biquad RBJ (`bandpass` — formanty głosów), górnoprzepustowy i dolnoprzepustowy jednobiegunowy, `echo` (opóźnienie ze sprzężeniem), `reverb` (Schroeder: 4 filtry grzebieniowe 1557/1617/1491/1422 próbek × rozmiar, tłumienie 0,2, sprzężenie 0,78, 2 wszechprzepustowe 556/441), `trimSilence`, `fadeOut` (10 ms), `normalize` (szczyt 0,89 ≈ −1 dBFS, miękkie obcięcie `tanh`);
- **Efekty** (35, mono 64 kb/s; w nawiasie charakter): `skok` (prostokąt+sinus 280→720 Hz), `podwojny-skok` (dwa wznoszące „bip” + iskra), `szybowanie` (pętla 2 s: szum pasmowy 700 Hz falujący 0,5 Hz, zapętlenie przez przenikanie dwóch kopii), `slizg` (szum z opadającym filtrem + ton 300→140 Hz), `ladowanie` (tąpnięcie 190→55 Hz), `lisc` (dzwoneczek E6 + B6; w grze wyższy z combo), `lisc-zloty` (E6–B6–E7), `lisc-teczowy` (arpeggio C6–E7 + wibrujący ton), `goraczka-start` (narastający szum + akord C-dur piłą + stopa), `trafienie-pracu` (dwa piski „pra-cu!” z formantami 1300/2700 Hz), `trafienie-amic` (metaliczny „bonk”: 220/563/1130/1790/2650 Hz + tąpnięcie), `koza-meee` (piła 470→400 Hz z drżeniem 18 Hz, formanty 600/2300 Hz), `powerup-start` (arpeggio w górę), `powerup-koniec` (w dół), `humbak-plusk` (szum + tąpnięcie + 9 bąbelków), `humbak-piesn` (zawołanie wieloryba 300→520→260 Hz z echem i pogłosem), `bonus-start` (fanfara C–E–G–C), `zycie` (G5–C6–E6–G6), `rekord` (fanfara z iskrami), `klik`, `zakup` (moneta B5→E6), `polaczenie` („blup” + dzwoneczek), `odliczanie` (A5), `odliczanie-start` (E6+E5), `koniec-gry` (smutne „hu-hu” G4→F4, E4→C4), `hu-hu` (wesołe A4, C5→D5), `dzwonek` (zapowiedź Pracu: 1400+1750 Hz z drżeniem 20 Hz, dwa razy); od F8 także 8 odgłosów Sowiej Farmy — `gruchanie`, `chrumkanie`, `deszcz` (pętla), `ziewniecie`, `przekop`, `siew`, `zbior`, `kolysanka` (opis: `SowiaFarma/docs/Documentation.md`, rozdz. 8e); od Z2 (2026-12-14) jeszcze 5 odgłosów Zagrody — `glaskanie`, `muu`, `koko`, `bee`, `kwa` (opis: `SowiaFarma/docs/Documentation.md`, rozdz. 9zy.6); pohukiwanie (`hoots`) = sinus z harmonicznymi i vibrato + oddech (szum przez filtr pasmowy) + pogłos;
- **Muzyka** (stereo: menu 96 kb/s, motyw biegu 80 kb/s, pieśń humbaka 64 kb/s — od E4e lżejsza ze względu na budżet Sowiej Ucieczki; renderowanie „po okręgu” — wybrzmienie za końcem pętli trafia na jej początek): `menu` — 112 BPM, C-dur, 8 taktów (C–Am–F–G ×2): bas trójkątny (pryma i kwinta), akordy marimbą na słabe ósemki, melodia prostokątem z vibrato + dzwoneczek oktawę wyżej, perkusja (stopa, werbel, hi-hat); `humbak` — 72 BPM, D-dur, 8 taktów (Dmaj7–Bm7–Gmaj7–A): pady z rozstrojonych pił przez filtr 900 Hz, sub-bas, krople marimby, 5 zawołań wieloryba z echem, szum fal; `ucieczka` (od E4e, motyw Sowiej Ucieczki) — 125 BPM, G-dur, 8 taktów (G–e–C–D ×2), ok. 15,4 s: bas trójkątny ósemkami (pryma, na „i” oktawa wyżej, 0,3 / 0,18), akordy marimbą na słabe ósemki, skoczna melodia prostokątem (filtr 3000 Hz, vibrato 6 Hz) + dzwoneczek oktawę wyżej, perkusja z dodatkową stopą (`k...s..kk...s.k.`); normalizacja `tanh` do 0,8; od F8 trzy motywy Sowiej Farmy 48 kb/s (`farma` 92 BPM, `farma-dom` 70 BPM, `farma-miasteczko` 112 BPM — `SowiaFarma/docs/Documentation.md`, rozdz. 8e), od PR3 etapu 4 czwarty — `farma-pralnia` (104 BPM, z bąbelkami — rozdz. 9zzd.7);
- **Motywy plansz Sowich Torów** (od E5e, stereo 48 kb/s, głośność 0,5): wspólna funkcja `stageTheme({ bpm, chords, bars, lead, leadGain = 0,1, lowpass = 3000, bass = "eighths", drums: { pattern, gains } })` — długość `chords.length × 4` ćwierćnut; na każdy takt (akord `[bas, nuta, nuta, nuta]`): bas trójkątny ósemkami (`eighths`: pryma i oktawa wyżej na „i”, 0,28 / 0,17) albo półnutami (`half`: pryma na 1 i kwinta na 3, 0,3), akordy marimbą na słabe ósemki (0,075, panorama −0,4 / 0 / 0,4); melodia `bars` — takty z listą `[nuta | "-" (pauza), długość w ćwierćnutach]` (każdy takt musi mieć 4 ćwierćnuty — inaczej błąd), falą `lead` (vibrato 6 Hz, głębokość 0,01 dla sinusa, 0,006 dla pozostałych; filtr `lowpass`, `null` — bez filtra; nuta trwa 85% długości) + dzwoneczek oktawę wyżej (0,04, panorama −0,2); perkusja `drums(wzór 16 kroków, takty, głośności)`. Motywy (8 taktów, ok. 14,5–18,5 s): `tory-biedronka` — 118 BPM, F-dur (F–d–B–C ×2), melodia trójkątna 0,16, stopa na 1, 3 i „i” 3; `tory-festiwal` — 104 BPM, A-dur (A–fis–D–E ×2), flet: sinus 0,2 bez filtra, bas półnutami, lekka perkusja (`k.....s.k.....s.`, stopa 0,45); `tory-prl` — 132 BPM, a-moll (a–F–G–E ×2), prostokąt 0,09 przez 2600 Hz, gęsta perkusja (`k.k.s.k.k.k.s.kk`); `tory-amic` — 126 BPM, D-dur (D–h–G–A ×2), piła 0,08 przez 2200 Hz, perkusja `k...s..kk...s...`;
- **Motyw Sowy w Chmurach** (od E6e, `chmury`, stereo 48 kb/s, głośność 0,5): `stageTheme` — 100 BPM, G-dur (G–e–C–D ×2), 8 taktów (19,2 s), flet: sinus 0,18 bez filtra wznoszący się po akordach, bas półnutami, delikatna perkusja (`k.....s...k...s.`, stopa 0,4, werbel 0,1, hi-hat 0,05);
- **Nagrania właściciela**: `assets/audio/glosy/<nazwa>.wav` (PCM 16 bit, dowolna częstotliwość i liczba kanałów → mono, przepróbkowanie liniowe do 44,1 kHz) zastępuje efekt o tej nazwie (`"recorded": true` w manifeście);
- **Manifest** `assets/audio/audio.json`: `{ version: 1, sampleRate: 44100, onsetThreshold: 0.02, sfx: { nazwa: { file, bytes, duration, samples, onset, label, volume, loop, maxVoices (domyślnie 3; liść 4), minGap (domyślnie 0,06 s; liść, klik 0,03), recorded? } }, music: { menu|humbak|ucieczka|tory-biedronka|tory-festiwal|tory-prl|tory-amic|chmury: { …, label, bpm, volume, loop: true, fingerprint } } }` — dla pętli (`szybowanie`, muzyka) `fingerprint` to pierwsze 4096 próbek oryginału (Int8, base64);
- **Motyw Sowich Ogrodów** (od E7d1, `ogrod`, stereo 48 kb/s, głośność 0,45): `stageTheme` — 84 BPM, F-dur (F–d–B–C ×2), 8 taktów (22,9 s), prowadzenie: trójkąt 0,16 z filtrem 2400 Hz (spokojna melodia po akordach), bas półnutami, cicha perkusja (stopa na 1 i 3, werbel na 4; stopa 0,3, werbel 0,06, hi-hat 0,035) — muzyka gry idle, która nie męczy w tle.
- **Motyw Łącz i Hoduj** (uwaga właściciela L1, `szklarnia`, stereo 48 kb/s, głośność 0,4): `stageTheme` — 76 BPM, G-dur (G–e–C–D ×2), 8 taktów (25,3 s), prowadzenie: sinusoida 0,18 z filtrem 2000 Hz (melodia po akordach: B–D–B–G, E–G–B, C–E–D–C, A–F#–A, G–A–B–D–B, G–E–G, E–D–C–B–C, A–B–G), bas półnutami, ledwie słyszalna perkusja (stopa na 1, werbel na 4; stopa 0,22, werbel 0,04, hi-hat 0,02) — spokojne tło gry logicznej.
- **Dźwięki Sowiego Pupila** (od 2026-12-29): 8 efektów — `nuta`, `chrup`, `siorb`, `szczotka`, `piana`, `apsik`, `czkawka`, `fanfara` — i motyw `pupil` (`petTheme`: pozytywka, 76 BPM, G-dur, 40 kb/s, głośność 0,38); opis w `SowiPupil/docs/Documentation.md`. Wszystkie nagrania razem: efekty ok. 626 KB, muzyka ok. 2422 KB.
- do etapu L1 razem ok. 1541 KB (efekty ok. 205 KB, muzyka ok. 1336 KB: menu 202 KB, humbak 209 KB, ucieczka 150 KB, tory-biedronka 96 KB, tory-festiwal 109 KB, tory-prl 86 KB, tory-amic 90 KB, chmury 113 KB, ogrod 134 KB, szklarnia 148 KB); gra pobiera tylko swoje pliki (Sowie Tory: efekty z `GAME_SOUNDS`, 4 motywy i humbak — ok. 762 KB, budżet < 800 KB; Sowa w Chmurach: efekty z `GAME_SOUNDS`, motyw `chmury` i humbak — ok. 502 KB, budżet < 800 KB; nowe Sowie Ogrody: efekty z `GAME_SOUNDS` w `SowieOgrody/ogrod/config.js`, motyw `ogrod` i humbak — ok. 442 KB, budżet < 800 KB; Łącz i Hoduj: 15 efektów z `GAME_SOUNDS` w `LaczIHoduj/config.js`, motyw `szklarnia` i motyw `humbak` (Basen Humbaka) — ok. 470 KB, budżet < 800 KB); service worker trzyma MP3 „najpierw z pamięci”.

## PWA — instalacja na telefonie i start bez zasięgu

- `manifest.webmanifest` (katalog główny): `name`/`short_name` „SowieGry”, `lang: "pl"`, `id`/`start_url`/`scope` `"./"`, `display: "standalone"`, `orientation: "portrait"`, `background_color: #fff6e3`, `theme_color: #bfe9ff`, ikony 192 i 512 (`any`), 512 `maskable`, SVG;
- `assets/icons/icon.svg` — Sówka na niebie (gradient `#bfe9ff` → `#fff6e3`, treść w środkowym kole 80% — bezpieczna dla ikon „maskable”); PNG (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` 180 px, `favicon-32.png`) generuje `node scripts/make-icons.cjs` (Chromium z Playwright robi zrzuty SVG);
- każda strona (menu, gry, Laboratorium) ma w `<head>`: `<link rel="manifest">`, ikonę SVG, `apple-touch-icon`, `mobile-web-app-capable`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-title` „SowieGry” oraz skrypt `shared/pwa.js` po `password-gate.js`;
- `shared/pwa.js` — po `load` rejestruje `sw.js` z katalogu głównego (zakres = cała strona) na `https` i `localhost`; błąd rejestracji to tylko `console.warn`; od E3 od razu przechwytuje `beforeinstallprompt` (`preventDefault`, zdarzenie zapamiętane — może przyjść, zanim wczyta się menu) i `appinstalled`; `window.SowiePwa` (zawsze, także bez service workera): `standalone()` — czy gra działa jako zainstalowana aplikacja (`display-mode: standalone` albo `navigator.standalone`), `canPrompt()` — czy przeglądarka pozwala zainstalować przyciskiem, `prompt()` → `"accepted"` / `"dismissed"` / `null` (systemowe okno instalacji; zdarzenie jednorazowe), `onInstallChange(słuchacz)` → odłączenie (słuchacz dostaje `true` po `beforeinstallprompt`, `false` po instalacji);
- `sw.js` (katalog główny — service worker w `shared/` obejmowałby tylko ten katalog, a GitHub Pages nie pozwala ustawić nagłówka `Service-Worker-Allowed`):
  - `VERSION = "sowiegry-v36"` (v36 — 2026-12-31: dodatek do eventu „Krytyczne Hu-hu” `SowieEventy/mistrz/przygody/`, `SowieEventy/mistrz/kwestie/` i pliki rysunków; v35 — 2026-12-31: event „Krytyczne Hu-hu” `SowieEventy/mistrz/`, `shared/dziupla/rzut-dnia.js` i dźwięki `babelki`, `fanfara`, `fiu`, `kamien`, `nuta`, `powerup-start`, `tykanie`; v34 — 2026-12-30: event „Noc Żywych Warzyw” `SowieEventy/zombie/`, `SowieEventy/silnik/kamerdyner.js` i dźwięk `siorb`; v33 — 2026-12-30: event „Pogotowie Duszkowe” `SowieEventy/duszki/` i dźwięki `dzwonek`, `boss-faza`, `puf`, `apsik`, `tupot`; v32 — 2026-12-30: event „Sowiedźmin i Potwór z Grządek” `SowieEventy/sowiedzmin/` i `SowieEventy/silnik/rysunki.js`; v31 — 2026-12-30: eventy Sowa Cyberpunk `SowieEventy/cyberpunk/` i Sowa Postapo `SowieEventy/postapo/`; v30 — 2026-12-30: event Sowa Czarodziej `SowieEventy/czarodziej/` i dźwięki `szelest`, `gwiazdka`, `krysztal`; v29 — 2026-12-29: 6 obrazków Sowiego Pupila `assets/svg/pupil/` w `SHELL`; v28 — 2026-12-29: event Sowa Alchemik `SowieEventy/alchemik/`, `SowieEventy/silnik/zbiory.js`, moduły i `stojak.css` z `SowieFiolki/`, których używa jego finał, oraz dźwięki `przelanie` i `korek`; v27 — 2026-12-29: obrazki instrukcji Sowich Fiolek `assets/svg/fiolki/` w `SHELL`; v26 — 2026-12-28, Sowie Eventy: wszystkie moduły i style `SowieEventy/` są w `SHELL`; v25 — 2026-12-21, zadanie 6.12: rysowane ikonki Sowiego Świata zamiast emoji — przycisk muzyki dema `shared/menu/demo.js` importuje nowy `shared/ui/world-icons.js`, dopisany do `SHELL`; v24 — 2026-12-21: rysunek Słomianego kapturka Sowiej Farmy — mrozy, Analiza 14 M1 — `render/crops.js`, który importuje Dziupla, importuje nowy `SowiaFarma/render/art/frost.js`, dopisany do `SHELL`; v23 — 2026-12-14: Dziupla importuje rysunki roślinek-zwierzątek z Zagrody Sowiej Farmy — w `SHELL` nowy `SowiaFarma/render/art/zagroda.js`, który importuje `SowiaFarma/render/art/plants.js`; v22 — 2026-12-08: rysowane ikonki osiągnięć Sowiej Akademii — w `SHELL` nowy `shared/meta/achievement-icons.js`, który importuje `meta/academy.js`; v21 — 2026-12-06: rysowane ikonki Sowiego Butiku — w `SHELL` nowy `shared/dziupla/butik-icons.js`, który importują Butik, Doładuj, Dekorator i karta Butiku w zakładce Sowa menu; v20 — F9a, 2026-12-01: Dziupla importuje rysunki roślin Sowiej Farmy — w `SHELL` `SowiaFarma/config.js`, `SowiaFarma/data/plants.js`, `SowiaFarma/render/crops.js`, `SowiaFarma/render/art/kit.js`, `SowiaFarma/render/art/plants.js`; v19 — D4, 2026-11-29: `shared/dziupla/dekorator.js` w `SHELL`; v18 — 2026-11-29: Sowia Dziupla ekranem startowym — `index.html` to Dziupla, dawne menu `menu.html`; w `SHELL` także `menu.html`, `shared/dziupla/dziupla.css`, 10 modułów `shared/dziupla/` i to, co importują: `SowieOgrody/ogrod/config.js`, `SowieOgrody/ogrod/plants.js`, `LaczIHoduj/config.js`; v17 — W4, 2026-11-29: menu importuje `meta/wypluffki.js`, `engine/rng.js` i `ui/swatch.js`, dopisane do `SHELL`; v2 — E3a: `shared/meta/guides-data.js`; v3 — nowe menu E3; v4 — E4f: podmiana SowaRunner na Sowią Ucieczkę, nowe moduły `meta/progress-events.js` i `meta/missions.js`, a podniesienie wersji usuwa z telefonów stare pliki SowaRunner razem z `p5.js` ok. 5 MB; v5 — E5f: podmiana Sowa3 na Sowie Tory, podniesienie usuwa z pamięci telefonów stare pliki Sowa3; v6 — E6f: podmiana SowaJumper na Sowę w Chmurach; v7 — E7e: nowa odsłona Sowich Ogrodów, usunięte `SowieOgrody/script.js` i `style.css`; v8 — E8e: Łącz i Hoduj zamiast Sowiej Szklarni, usunięte `SowiaSzklarnia/script.js`, `style.css` i `shared/stable-panel.js`; v9 — E9a: usunięte dawne moduły interfejsu gier i ich pliki z listy `SHELL`; v10 — E9b: Sowia Akademia jako moduł `meta/academy.js` zamiast `sowie-academy.js`; v11 — E9c: `meta/shop.js`, `world/species.js` i 4 nowe stroje SVG; v12 — E10: wersja demo `demo.html`, `menu/demo.js`, `menu/demo.css`; v13 — Analiza 6: `engine/quality.js` i `engine/perf-meter.js` w grafie modułów menu; v14 — przeniesienie bazy do projektu `sowiegry-1e1f9` (nowy `config/firebase-config.js`); v15 — M5: Sowie Trójki w menu — zmienione moduły menu z listy `SHELL` (`menu/games.js`, `menu/owl-tab.js`, `meta/guides-data.js`, `meta/academy.js`, `owl-gallery.js`, `sowie-platform.js`, `sowie-cloud.js`) muszą trafić do telefonów od razu; v16 — Analiza 7b, W1–W2: nowy `sowie-cloud.js` z portfelem Wypluffków (`SowieCloud.bank`) i pomijanie adresów `/Admin/` — panel admina zawsze z sieci, nigdy z pamięci aplikacji) — jedna pamięć podręczna na wersję; przy aktywacji usuwane są stare `sowiegry-*`; **przy każdej zmianie listy lub strategii trzeba podnieść `VERSION`**;
  - `SHELL` (274 pliki — od v36 także dwadzieścia plików dodatku do „Krytycznego Hu-hu”; od v35 także event „Krytyczne Hu-hu”, rzut dnia i siedem dźwięków stołu; od v34 także event „Noc Żywych Warzyw” i jeden dźwięk; od v33 także event „Pogotowie Duszkowe” i pięć dźwięków strychu; od v32 także event „Sowiedźmin i Potwór z Grządek”; od v31 także eventy Sowa Cyberpunk i Sowa Postapo; od v30 także event Sowa Czarodziej i jego trzy dźwięki; od v29 także `assets/svg/pupil/`; od v28 pliki eventu Sowa Alchemik i jego finału; od v26 Sowie Eventy; od v25 także `ui/world-icons.js`; od v24 także `SowiaFarma/render/art/frost.js`; od v23 także `SowiaFarma/render/art/zagroda.js`; od v22 także `meta/achievement-icons.js`; od v21 także `dziupla/butik-icons.js`; od v20 5 modułów Sowiej Farmy dla roślinek na półce Dziupli; od v19 także `dziupla/dekorator.js`; od v18 Sowia Dziupla i `menu.html`; od W4 także `engine/rng.js`, `meta/wypluffki.js` i `ui/swatch.js`; od Analizy 6 także `engine/quality.js` i `engine/perf-meter.js`; od E9c także `meta/shop.js`, `world/species.js` i 4 nowe stroje, od E10 `demo.html`, `menu/demo.js` i `menu/demo.css`; od E9a bez dawnych modułów `game-enhancements.css`, `owl-gallery.css`, `sowie-core.js`, `notification-manager.js`, `game-guides.js`): `./`, `index.html`, `demo.html`, manifest, 6 ikon, obie czcionki Fredoka, `config/firebase-config.js`, style (`cute-ui.css`, `world/tokens.css`, `ui/ui.css`, `menu/menu.css`, `menu/demo.css`), skrypty klasyczne (`sowie-platform`, `sowie-cloud`, `password-gate`, `pwa`, `owl-gallery`; od E9b bez `sowie-academy`), **cały graf modułów ES menu i menu demo** (8 plików `shared/menu/` — od E10 także `demo.js`, `engine/assets, audio, loop, sprites, quality, perf-meter`, `meta/guides-data, academy, achievement-icons, progress, progress-events, missions, shop`, `ui/guide-view, icons, modal, toasts`, `world/catalog, owl, species, tokens`), `assets/audio/audio.json` z czterema efektami menu (`klik`, `hu-hu`, `zakup`, `rekord`) i **52 pliki SVG postaci** z katalogu (`svgFiles(SPRITES)`) — menu rysuje postacie także przy pierwszym starcie bez zasięgu; kompletność pilnuje test jednostkowy (graf `import … from "./…"` od `shared/menu/menu.js`);
  - instalacja: `SHELL` z `cache: "reload"`, w tle pliki SDK Firebase 12.19.0 z gstatic (błąd nie blokuje instalacji), `skipWaiting`, przy aktywacji `clients.claim`;
  - pobieranie (tylko `GET`): strony i kod z tej domeny — **najpierw sieć** (aktualizacje z GitHub Pages od razu), przy braku sieci lub po 4 s — pamięć, a dla nawigacji bez kopii — ekran startowy `./` (od v18 Sowia Dziupla); obrazki, czcionki i dźwięki (`png, jpg, webp, gif, svg, ico, woff/woff2, mp3, ogg, wav`) oraz SDK z gstatic — **najpierw pamięć**; zapisywane są tylko odpowiedzi `ok` typu `basic`/`cors`; żądania do Firestore nie są obsługiwane (zapis offline robi SDK w IndexedDB);
  - gry trafiają do pamięci przy pierwszej wizycie (start bez zasięgu działa dla menu i gier już otwieranych);
  - grafiki SVG i czcionki są „najpierw z pamięci”, więc **po zmianie grafiki lub czcionki trzeba podnieść `VERSION`**, żeby telefony pobrały nową wersję.

## Sowie Laboratorium (`lab/`)

Strona testowa do sprawdzania Sowiego Silnika na prawdziwym telefonie (Analiza 3, E2). `lab/index.html` (`html.sowie-shell`, `viewport-fit=cover`, od audytu A1m komentarz nagłówkowy po `<title>` z opisem działów, te same skrypty startowe co gry — hasło obowiązuje; style `cute-ui.css`, `shared/world/tokens.css`, `engine/shell.css`, `lab.css`), `lab/main.js` i `lab/characters.js` (moduły ES; `lab/package.json` z `"type": "module"`). Nie jest w rejestrze gier.

- nagłówek: „← Menu”, „Sowie Laboratorium”, licznik kl./s; przyciski działów **Postacie · Dźwięk · Interfejs · Gesty · Informacje** (`aria-pressed`, min. 48 px; pasek przewijany w bok); domyślnie otwiera się „Postacie”, a `?dzial=dzwiek` / `?dzial=interfejs` / `?dzial=gesty` / `?dzial=info` otwiera od razu inny dział; jedna pętla silnika aktualizuje i rysuje tylko widoczny dział;
- **Postacie** (punkt kontrolny właściciela przed E3, `lab/characters.js`, `createCharactersPanel({ root, getDpr })`): status atlasu („Rysuję postacie…” → „Atlas gotowy: N grafik w X ms. Postacie ruszają się same.”), przyciski garderoby (13 pozycji z `SowiePlatform.COSMETICS`, `aria-pressed`, min. 44 px) zmieniające dodatek na animowanych sowach, a pod nimi siedem działów, każdy z nagłówkiem (Fredoka 700, 18 px) i własnym płótnem (`role="img"`, opis z nazwami postaci):
  - „Sówka — animacje”: stoi i mruga, bieg, skok (łuk 0,55 j. co 1,3 s, rozciągnięcie i spłaszczenie przy lądowaniu, malejący cień), szybowanie (0,35 j. nad ziemią), oszołomienie, radość;
  - „Garderoba (N pozycji)” (liczba z `COSMETIC_SPRITES`, dziś 13): stojąca, mrugająca sowa w każdym dodatku;
  - „Skaczące kózki (power-upy)”: 5 kózek skaczących łukiem 0,6 j. (w locie wersja `-skok`), podpisy Sprężynka, Tarcza, Magnes, Turbo, Podwajaczka;
  - „Humbak (poziomy bonusowe)”: humbak kołyszący się na wodzie, plusk pulsujący co 1,6 s;
  - „Rodzina Pracu Pracu”: dymek płynie falą, telefony drżą seriami (dzwonienie), stos papierów „oddycha”, mail trzepocze, tablica się chwieje, budzik drga;
  - „Rodzina Amic”: grafiki stojące, sterowiec się kołysze, kanister spada;
  - „Liście monstery i życia”: liście obracają się (`scaleX = cos`), serduszko pełne i puste;
  - układ „jak tekst”: komórki `szerokość × wysokość` jednostek świata × 64 px CSS + 18 px na podpis (Fredoka 500, 13 px), odstęp 8 px, zawijanie do szerokości działu; tło komórki `rgba(255,255,255,0.55)` z zaokrągleniem 14 px; płótna w rozdzielczości DPR (max 2), atlas budowany dla `64 × DPR` px na jednostkę (`atlas.ensure` przy zmianie rozmiaru); rysowane są tylko działy widoczne na ekranie (`IntersectionObserver`);
- **Dźwięk** (`lab/sound.js`, `createSoundPanel({ root })`): manifest `assets/audio/audio.json` wczytywany przy starcie strony, `createAudio` + `bindUnlock(window)` + `connectAudioSettings`; status (`[data-audio-status]`): „Dotknij dowolnego przycisku…”, potem „Dźwięk: działa · efekty wczytane: N/64 · muzyka: … · sesja: ambient” (stany kontekstu: działa, wstrzymany, zamknięty, czeka na dotknięcie); trzy suwaki `input[type=range]` 0–100 (Głośność ogólna, Muzyka, Efekty; `accent-color` monstery, pole min. 44 px, wartość obok) — zmiana od razu w silniku i w profilu (`volumeMaster` / `volumeMusic` / `volumeSfx`, przesunięcie suwaka muzyki/efektów ustawia też `music`/`sfx: true`); „Wibracje (Android)” (`settings.vibration`, nieaktywny bez `navigator.vibrate`); **Muzyka**: „Motyw menu”, „Pieśń humbaka” (`aria-pressed` = gra), „Ścisz muzykę (jak w bonusie)” (przełącznik `duck(0.3)`), „Zatrzymaj muzykę”; **Efekty**: przycisk na każdy efekt z podpisem z manifestu (szybowanie włącza/wyłącza pętlę; trafienia wibrują `[40, 30, 40]`) i „Seria liści (combo)” — 8 liści co 110 ms, każdy o pół tonu wyżej; siatka przycisków `repeat(auto-fill, minmax(140px, 1fr))`, min. 48 px;
- **Interfejs** (`lab/interface.js`, `createInterfaceDemo({ root, loop, atlas, soundReady })`, tworzony przy pierwszym otwarciu): plansza `[data-ui-stage]` (wysokość `min(58dvh, 520px)`, min. 300 px) z niebem, trawą przesuwaną w rytm biegu i biegnącą Sówką (atlas z działu Postacie, 64 px na jednostkę) oraz prawdziwe moduły `shared/ui/` — HUD, komunikaty, menu pauzy (z drugą powłoką `createShell({ overlay: false })`, aktywną tylko w trakcie biegu tego działu), ekran wyników — i `SowieProgress` (gra `laboratorium`, bez Akademii, więc Laboratorium nie zmienia prawdziwych misji). Przyciski: „Liść +10”, „Złoty liść +50” (komunikat nagrody + odłożony postęp zadania), „Kózka: Tarcza” (licznik power-upu 10 s; tarcza chroni przed jednym trafieniem), „Trafienie (Pracu)” (−1 życie, oszołomienie, dźwięk i wibracja; przy 0 — koniec gry), „5 komunikatów naraz” (w grze widać 1, reszta w kolejce), „Menu pauzy”, „Koniec gry” (ekran wyników: rekord w pamięci strony, top 10, przykładowe zadania „Zbierz 20 liści w jednym biegu” i „Złap 2 złote liście”, kózki), „Okno: Poznaj Sowi Świat”; „Jeszcze raz” zaczyna nowy bieg;
- **Gesty**: pole sięgające krawędzi ekranu (`.lab-stage`, `touch-action: none`) z płótnem: różowe pasy martwych stref (18 px po bokach, 20 px + pasek domowy u dołu, podpis „martwa strefa”), zielony ślad palca, żółty błysk przy dotknięciu; nazwa ostatniego gestu (`[data-last-gesture]`: Stuknięcie, Przytrzymanie, Koniec przytrzymania, Przesunięcie w lewo/prawo/górę/dół, Przeciąganie, Koniec przeciągania, Martwa strefa (gest pominięty), Pauza (klawisz P)) i dziennik 6 ostatnich gestów z godziną; w tym dziale działa auto-pauza (jak w grze);
- **Informacje**: płynność, ekran CSS, widoczny obszar (`visualViewport`), DPR (i DPR rysowania), bezpieczne obszary, tryb (aplikacja / przeglądarka), praca bez zasięgu (czy service worker kontroluje stronę), sieć, stan zapisu w chmurze, oszczędzanie baterii; przyciski: „Test pauzy i odliczania”, „Oszczędzanie baterii” (przełącznik), „Pokaż propozycję oszczędzania”, „Pokaż bezpieczne obszary” (czerwone ramki wg `env(safe-area-inset-*)`);
- `window.SowieLab = { loop, shell, view, characters, atlas, soundReady, interface() }` — dostęp dla testów (`characters.cosmetic()`, `characters.setCosmetic(klucz)`, `atlas.has(nazwa)`, `(await soundReady).audio`, `interface()` → `{ hud, toasts, pause, results, shell, state() }`).

## Profil (Firestore: `sowiegry/profil`)

Jedyny profil gracza (Analiza 1, rozdział 4.1), wczytywany i zapisywany przez `SowieCloud`:

```text
schemaVersion: 1, name: "Sowa", createdAt, updatedAt, lastSeenAt (znaczniki czasu serwera)
settings:  { music, sfx, quips, reducedEffects,
             batterySaver (E2a), volumeMaster, volumeMusic, volumeSfx, vibration (E2c), cozy (Tryb Przytulny)
             — nowe klucze opcjonalne }
cosmetics: { unlocked: ["none", "bow", …], selected: "none" }
missions:  { leaves20: { progress, target, done, reward }, … }
stats:     { leaves, nearMisses, extraLives, finishes, maxCombo }
academy:   { xp, feathers, metrics, daily, weekly, awards, achievements (E9b), version (3 od E9b), updatedAt }
shop:      { version: 1, species: { owned, selected }, goatLevel, purchases } (E9c, Sowi Butik; brak = stan domyślny)
gallery:   { unlocked, viewed, favorite, version, updatedAt }
eventy:    { postep: { <event>: { e1: { start, wskazowki, liczniki, proby, wyniki, final }, e2: … } },
             nagrody: { "skorka:noir": czas } } (Sowie Eventy, od 2026-12-28; brak = gracz nie zaczął)
zapisy:    { <deviceId>: numer ostatniej paczki z tego urządzenia } (od 2026-12-29, tylko SowieCloud —
             rozdział „Poczekalnia zapisów”)
records:   { runner: { runs, lastPlayedAt, chill|arcade|chaos: { bestScore, bestDistance } },
             jumper: { …, bestScore, bestHeight }, sowa3: { …, bestScore; tryb Nieskończony pod kluczami
             nieskonczony-chill|nieskonczony-arcade|nieskonczony-chaos — recordKey(poziom, tryb) },
             ogrody: { lifetimeLeaves, prestiges, zone }, szklarnia: { lifetimeLeaves, rooms, hybrids },
             trojki, farma: { podsumowanie z `summaryOf` w `state.js` gry — pola w rozdziale „`owl-tab.js`”, rekordy } }
```

Dokumenty gier: `sowiegry/profil/sowiegry_gry/{runner|jumper|sowa3|ogrody|szklarnia|trojki|farma}` (`difficulty`, `finishSeen`, `top10`, `dailyBest`, `daily`, `historyCount`; Sowia Ucieczka od E4d także `tasks` — zadania biegu i Sowi mnożnik, od E4e `tutorialDone` — samouczek ukończony; gry idle: `state`, `saveVersion`, `summary`, `savedAt`, `clientSavedAt`, `rev`, `deviceId`) i historia `…/sowiegry_historia/{autoId}`. Profil ma 12–15 pól najwyższego poziomu (reguły dopuszczają 30).

## Kosmetyki

Dostępne warianty: brak, kokardka, okulary, wianek, kapelusz ogrodnika, czapka z daszkiem, szalik, plecak, ślad bąbelków oraz od E9c (tylko w Sowim Butiku) korona, muszka, słuchawki i czapka z pomponem. Na start odblokowane: brak i kokardka; pozostałe dawne — misją albo w Butiku, nowe — w Butiku. Do tego gatunek sowy (Sówka i 6 gatunków z Butiku, `shared/world/species.js`). Kosmetyki i gatunki nie wpływają na hitboxy ani parametry mechaniczne (jedyne ulepszenie rozgrywki z Butiku to dłuższe działanie kózek).

## Misje

20 liści, dodatkowe życie, 3 uniki „O włos!”, ukończenie kampanii Sowich Torów na poziomie `Chaos` (do E5f: etapu Sowa3), combo `×4`, 1000 m w Sowiej Ucieczce (`runner1000`), 250 m w Sowie w Chmurach (`jumper250`). Nagrodami są kosmetyki. Gry posuwają misje przez zdarzenia SowieProgress i `shared/meta/missions.js` (wyżej; do E9a dawne gry robiły to przez `SowieCore.progressMission` / `recordStat`).

## Audio

Dźwięk i muzyka: pliki MP3 z `assets/audio/` odtwarzane przez Sowi Silnik (`shared/engine/audio.js`) — opis w rozdziałach „Dźwięki” i „`audio.js`”. Ustawienia (głośność ogólna, muzyki i efektów, wibracje, komentarze sowy, ograniczone efekty) są w menu głównym, zakładka „Sowa”. Dawne audio Web Audio z `SowieCore.registerGame()` usunięto w E9a.

## Systemy rozgrywki

Gry zręcznościowe mają poziomy `Chill`, `Arcade`, `Chaos` (rekordy osobno dla każdego), dodatkowe życia, zabezpieczenia przed niemożliwymi układami, combo, near miss, zwykłe, złote i tęczowe liście, gorączkę monster, animacje sowy, piórka i gwiazdki, wspólny profil, pauzę, audio i debug. Każda gra startuje rozgrywkę dopiero po `SowieCloud.ready` (postęp wczytany). Szczegóły w dokumentacji poszczególnych gier.

## Sowie Tory — zasada czytelności

Dekoracje są dopuszczalne tylko po bokach ekranu, wysoko nad horyzontem i poza perspektywicznym korytarzem torów (w dawnej Sowa3 pilnowały tego warstwy `visibility-corridor.js` i `moving-obstacle-safety.js`; w Sowich Torach scenografia jest rysowana poza korytarzem trzech torów, a przejście każdego wzoru sprawdza test — `SowieTory/docs/Documentation.md`).

## Testy

### `npm test`

Pełny zestaw uruchamiany przed każdym wypchnięciem na `main` i w CI (`.github/workflows/js-check.yml`):

| Krok                    | Skrypt                                       | Co sprawdza                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| składnia                | `npm run syntax` (`scripts/check-syntax.sh`) | `node --check` dla każdego pliku `.js` poza `node_modules/`, `.git/`, `playwright-report/` (komentarz na początku skryptu)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| lint                    | `npm run lint`                               | ESLint 9 (`eslint.config.js`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| formatowanie            | `npm run format:check`                       | Prettier 3 (`.prettierrc.json`: szerokość 120, 2 spacje, średniki, cudzysłowy podwójne, przecinki końcowe) dla `package.json`, `.prettierrc.json`, `.htmlvalidate.json`, `firebase.json`, `manifest.webmanifest`, `playwright.config.js`, `eslint.config.js`, `sw.js`, `shared/engine`, `shared/world`, `shared/ui`, `shared/meta`, `shared/menu`, `shared/dziupla`, `SowiaUcieczka`, `SowieTory`, `SowaWChmurach`, `SowieOgrody/ogrod`, `LaczIHoduj`, `SowieTrojki`, `SowiaFarma`, `Admin`, `Uzyte_Grafiki`, `lab/main.js`, `lab/characters.js`, `lab/sound.js`, `lab/interface.js`, `lab/lab.css`, `scripts/make-icons.cjs`, `scripts/make-thumbs.cjs`, `scripts/make-audio.mjs`, `scripts/perf-bench.cjs`, `scripts/trojki-strojenie.mjs`, `scripts/farma-symulacja.mjs`, `scripts/farma-kopalnia-symulacja.mjs`, `scripts/farma-grafiki.cjs`, `scripts/farma-kopalnia-grafiki.cjs`, `scripts/kopia-firestore.mjs`, `scripts/atlas-id.mjs`, `scripts/audyt-kodu.mjs`, `assets/audio/audio.json`, `tests/e2e`, `tests/unit`, `tests/rules`, `.github/workflows/js-check.yml` (w folderach gier także HTML, CSS i dokumentacja `docs/*.md`; lista jak w `package.json`, stan z audytu A1p) |
| HTML                    | `npm run html`                               | `html-validate` (`.htmlvalidate.json`) dla `index.html`, `menu.html`, `demo.html`, od W2 `Admin/index.html`, stron dziewięciu gier (`SowiPupil/index.html`, `SowieFiolki/index.html`, `SowiaUcieczka/`, `SowieTory/`, `SowaWChmurach/`, `SowieOgrody/`, `LaczIHoduj/`, `SowieTrojki/`, `SowiaFarma/`), `lab/index.html`, `Uzyte_Grafiki/Atlas_Grafik.html` (do 2026-11-02 także stron przekierowań — usuniętych w zadaniu 9.5)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| jednostkowe             | `npm run test:unit`                          | `node --test tests/unit/*.test.mjs`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| reguły i przeglądarkowe | `npm run test:e2e`                           | emulator Firestore: `firebase emulators:exec --only firestore --project demo-sowiegry "npm run test:rules && playwright test"` — najpierw testy reguł (`test:rules` = `node --test tests/rules/*.test.mjs`, wymaga działającego emulatora), potem Playwright (od 2026-11-29 tylko Chromium; skrypt `test:browser` dla dawnego zadania `webkit` usunięty)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

Zależności deweloperskie są przypięte tam, gdzie wersja wpływa na przeglądarki, emulator i SDK: `@playwright/test` **1.56.1** (Chromium 141, rewizja 1194), `firebase-tools` **15.31.0**, `firebase` **12.19.0** (ta sama wersja SDK co w `shared/sowie-cloud.js`; pliki `firebase-app.js` i `firebase-firestore.js` z pakietu npm są bajt w bajt identyczne z plikami na gstatic) , `@firebase/rules-unit-testing` **5.0.2** i `@breezystack/lamejs` **1.2.7** (kodowanie MP3 w `scripts/make-audio.mjs`). Pozostałe (`eslint`, `globals`, `html-validate`, `http-server`, `prettier`) mają zakresy `^`. `package-lock.json` nie jest wersjonowany (`.gitignore`).

### Playwright (`playwright.config.js`)

- serwer: `npm run serve` (`http-server . -p 4173 -c-1`), adres bazowy `http://127.0.0.1:4173`;
- `fullyParallel: false`, w CI 2 procesy i 1 ponowienie, raport `list` + `html` (`playwright-report/`), ślad, zrzut ekranu i wideo zachowywane tylko przy błędzie;
- projekt `desktop-chromium` (`devices["Desktop Chrome"]`) uruchamia testy obecnych gier z `tests/e2e/*.spec.js` (bez katalogu `telefon/`);
- projekty telefonów uruchamiają testy z `tests/e2e/telefon/`, nazwy `telefon-<profil>-chromium`. **Od 2026-11-29 wszystkie profile biegną tylko w Chromium** (`PHONE_PROFILES.map`, `browserName: "chromium"`) — decyzja właściciela: gra nie jest optymalizowana pod iOS i Safari i nie ma osobnych testów pod urządzenia Apple (rozdział „Decyzja: bez osobnego wsparcia iOS i Safari” niżej). Profile iPhone'ów zostają jako rozmiary ekranów (najmniejszy telefon 320 × 568, telefon poziomo); z `devices[…]` biorą rozmiar okna, gęstość pikseli, `isMobile`, `hasTouch` i nagłówek przeglądarki iPhone'a, ale silnik to Chromium. Wcześniej: do 2026-11-24 każdy profil w Chromium i WebKit (10 projektów, ok. 1360 testów), od kroku T0 WebKit tylko na 3 profilach iPhone'ów (8 projektów, ok. 1090 testów); teraz 5 projektów telefonów i komputer (ok. 710 testów):

| Profil              | Źródło                                                           | Ekran CSS                     |
| ------------------- | ---------------------------------------------------------------- | ----------------------------- |
| `iphone-se`         | `devices["iPhone SE"]`                                           | 320 × 568                     |
| `iphone-13`         | `devices["iPhone 13"]`                                           | 390 × 664 (okno przeglądarki) |
| `pixel-7`           | `devices["Pixel 7"]`                                             | 412 × 839                     |
| `android-360x800`   | własny: 360 × 800, DPR 3, `isMobile`, `hasTouch`, UA Androida 14 | 360 × 800                     |
| `iphone-13-poziomo` | `devices["iPhone 13 landscape"]`                                 | 750 × 342                     |

- `serviceWorkers: "block"` — w testach service worker (PWA) nie jest rejestrowany i nie przechwytuje żądań; test PWA włącza go jawnie (`test.use({ serviceWorkers: "allow" })`);
- dawne zmienne `SOWIE_E2E_SILNIK` (wybór silnika, krok T0) i `SOWIE_E2E_BEZ_WEBKIT` (pominięcie WebKit lokalnie) usunięte 2026-11-29 razem z projektami WebKit;
- zmienna `SOWIE_CHROMIUM=<ścieżka>` (od Analizy 6, tylko lokalnie — w CI ignorowana) uruchamia projekty Chromium z podanej przeglądarki (`launchOptions.executablePath`) — np. w kontenerze, w którym są przeglądarki dla innej wersji Playwrighta niż przypięta w `package.json`.

### Wspólne fikstury (`tests/e2e/fixtures.js`)

- `test` — rozszerzony `test` Playwright z automatyczną fiksturą `productionRequests`: w każdym kontekście przeglądarki przerywa żądania do `firestore.googleapis.com`, `firebaseinstallations.googleapis.com`, `identitytoolkit.googleapis.com` i `securetoken.googleapis.com`, a po teście sprawdza, że żadne takie żądanie nie wystąpiło. To bezpiecznik: testy nigdy nie łączą się z produkcyjną bazą (współdzieloną z innym projektem);
- ta sama fikstura podaje pliki SDK `https://www.gstatic.com/firebasejs/12.19.0/*.js` z `node_modules/firebase/` (`route.fulfill`, typ `text/javascript`, nagłówek `Access-Control-Allow-Origin: *` — dynamiczny import modułu z innej domeny wymaga CORS). Pliki z pakietu npm są identyczne z gstatic, więc testy są niezależne od sieci i CDN, a produkcja nadal ładuje SDK z gstatic;
- opcja `odblokowane` (domyślnie `true`): skrypt startowy kontekstu zapisuje `sowiegry:urzadzenie = { unlocked: true, deviceId: "d-…" }` (tylko gdy klucza jeszcze nie ma), więc testy nie muszą wpisywać hasła; testy ekranu hasła ustawiają `test.use({ odblokowane: false })`;
- `blockProduction(context, lista)` — ta sama blokada (i podawanie SDK) dla dodatkowych kontekstów tworzonych w teście;
- `unlockDevice(context)` — zapamiętane odblokowanie z unikalnym `deviceId`;
- `newDevice(browser, opcje)` — nowy kontekst przeglądarki = „drugie urządzenie” (własny `localStorage` i IndexedDB), z blokadą produkcji i odblokowaniem;
- `waitForCloud(page)` — czeka, aż `SowieCloud.isReady()` zwróci `true` (do 20 s);
- `setVisibility(page, "hidden" | "visible")` — symuluje przejście telefonu do innej aplikacji i powrót (podmienia `document.visibilityState` / `document.hidden` i wysyła `visibilitychange`);
- `swipe(page, from, to, steps = 4)` — przesunięcie palcem od `from` do `to` (`{ x, y }` w px okna): w jednym `page.evaluate` wysyła do elementu pod punktem startu (`document.elementFromPoint`) `pointerdown`, `steps` × `pointermove` (równe odcinki) i `pointerup` jako `PointerEvent` (`pointerId: 9`, `pointerType: "touch"`, `isPrimary`, `bubbles`, `cancelable`). Swipe musi się zmieścić w 200 ms (`shared/engine/input.js`), a `page.mouse.move(…, { steps })` pod obciążeniem (równoległe testy) trwał nawet 250 ms — gra słusznie uznawała go wtedy za przeciąganie. Używają go testy Laboratorium, Sowiej Ucieczki (ślizg w samouczku) i Sowich Torów;
- `watchErrors(page)` — zbiera `pageerror`, błędy konsoli i odpowiedzi HTTP ≥ 400 (bez `favicon.ico`); od audytu A1o
  (2026-12-20) używają go też `smoke.spec.js`, `owl-gallery.spec.js` i `guides-and-expansion.spec.js` (wcześniej miały
  własne kopie: `watchRuntimeErrors` i lokalne `watchErrors` — działały tak samo);
- (do 2026-11-29 także automatyczna fikstura `webAudioTrace` z `traceWebAudio(context)` — zapis wywołań Web Audio w konsoli do diagnostyki zawieszeń WebKit w CI; usunięta razem z projektami WebKit).

### Pomocnicy emulatora (`tests/e2e/emulator.js`)

- `uniqueProject(testInfo)` — identyfikator projektu `demo-sowiegry-<proces>-<numer>-<czas><losowe>` dla izolacji testów;
- `cloudUrl(ścieżka, projekt)` — dopisuje `cloud=emulator&projekt=…`;
- `readDoc`, `listDocs`, `seedDoc` — odczyt, lista i zapis dokumentów przez REST emulatora (`http://127.0.0.1:8080/v1/projects/…/documents/…`, nagłówek `Authorization: Bearer owner` omija reguły), z konwersją typów Firestore ↔ JSON (znaczniki czasu → milisekundy).

### Wspólne pomocniki testów jednostkowych (`tests/unit/pomocniki.mjs`, od audytu A1o)

Plik bez `.test` w nazwie (`node --test tests/unit/*.test.mjs` go nie uruchamia). `near(actual, expected, tolerance,
message)` — `assert.ok(|actual − expected| ≤ tolerance)` z komunikatem `message: actual ≠ expected ± tolerance`
(używają go testy Sowy w Chmurach i Sowich Ogrodów — wcześniej siedem identycznych kopii); `fakeContext()` — atrapa
kontekstu płótna 2D: `calls.fill` (liczba `fill`), `calls.fills` (kolory `fill` i `fillRect`, obrysy jako `s:<kolor>`),
`calls.text` (napisy `fillText`), `calls.bad` (liczby niebędące skończonymi w argumentach), `measureText` → szerokość
0,1 na znak, gradienty z `addColorStop`, reszta metod bez działania (używają jej `farma-ozdoby`,
`farma-nagrody-10-ozdoby`, `farma-nagrody-10-rosliny` — wcześniej trzy identyczne kopie). Pozostałe testy mają własne
atrapy płótna, dopasowane do tego, co sprawdzają.

### Testy obecnych gier (desktop, `tests/e2e/*.spec.js`)

- `smoke.spec.js` — menu z 7 kartami (od F9; od M5 — 6) i 4 zakładkami (wybrana „Gry”), każda gra startuje po wczytaniu postępu (Sowia Ucieczka — po `SowiaUcieczka.ready()` Spacja, `screen() === "playing"`, bez `SowieCore`; Sowa w Chmurach — po `SowaWChmurach.ready()` przycisk „Start” (`[data-start]`), `screen() === "playing"`; Sowie Tory — po `SowieTory.ready()` przycisk „Graj” (`[data-start]`), `screen() === "playing"`, bez `SowieCore`; Sowie Ogrody — po `SowieOgrody.ready()` stuknięcie w ogród (`[data-canvas]`), `state().stats.taps ≥ 1`; Łącz i Hoduj — po `LaczIHoduj.ready()` stuknięcie Sowiej doniczki (`[data-pot]`), `state().stats.spawns ≥ 1`; od M5 Sowie Trójki — po `SowieTrojki.ready()` stuknięcie poziomu 1 na mapie (`[data-level="1"]`) otwiera kartę startu `.trojki-start-modal`), profil z `SowieCloud` (`schemaVersion: 1`); od E8e bez testu wspólnego menedżera powiadomień (żadna gra go nie ładuje);
- `guides-and-expansion.spec.js` — menu: 7 przycisków „Jak grać?” (po jednym na grę), brak starych przycisków `#academyButton` / `#galleryButton`, okno „Jak grać — Sowia Ucieczka” z kartą „Szybowanie”, Escape zamyka i oddaje fokus, okno „Jak grać — Sowie Tory” z kartą „Zmiana toru”; (do E8e także dok z instrukcją, Akademią i panelem rozszerzeń w dawnych grach — dziś przebudowane gry mają własne instrukcje, zadania i kontrakty: `ucieczka.spec.js`, `tory.spec.js`, `chmury.spec.js`, `ogrody-nowe.spec.js`, `lacz.spec.js`); idempotentne nagrody Akademii (`SowieAcademy.record` — moduł `shared/meta/academy.js` od E9b) i ich widok w zakładce „Sowa” (4 zadania, w tym tygodniowe, piórka w profilu);
- `owl-gallery.spec.js` — zakładka „Galeria”: licznik „1 / 71” (od P6; od K9 — 69, od F9 — 64, od M5 — 58, wcześniej 55 (G7), 40, a przed G4 30), 70 zablokowanych z paskiem postępu i wymaganiem, miniatura `-400.webp`, „Nowe!”, filtry (70 / 1 / 71), filtr rodzaju (Kozy 7, Rośliny 7, Farma 5 — z wymaganiem „…w Sowiej Farmie”, Sowy 48 — `owl-71` z wymaganiem „…prezentów…”, Wszystkie rodzaje 71; od P6, wcześniej 46 sów i 69 zdjęć, a przed K9 6 / 2 / 45 / 64), przeglądarka „1 / 1” z linkiem Pexels, „Ulubione” i „Tło menu” (`body.has-photo`, `profil.gallery.favorite/background/viewed`), Escape oddaje fokus kafelkowi bez „Nowe!” i z serduszkiem; profil z osiągnięciami zapisany wcześniej w emulatorze odblokowuje komplet 71 zdjęć (do K9 — 69, do M5 — 58) (metryki także `jumperHeight` 5200, `ogrodyChapters` 22, `szklarniaRooms` 16, `szklarniaBest` 7, `szklarniaHybrids` 8, `goatsCaught` 80, `whaleRides` 50, od M5 `trojkiOwlets` 10, `trojkiStars` 135, `trojkiLevels` 45, `trojkiVisits` 1, od F9 `farmaHarvest` 15, `farmaShooed` 30, `farmaOrders` 10, `farmaSpecies` 15, `farmaDays` 113, `farmaVisits` 1, od K9 `farmaMineDepth` 20, `farmaBosses` 1, `farmaMoths` 100, `farmaGoatsSaved` 3, od P6 `farmaFriends` 1, `farmaGifts` 30; licznik „71 / 71”, przeglądarka: → „2 / 71”, dwa razy „Poprzednie” → „71 / 71”, z filtrem „Humbaki” — „1 / 4”) i zapisuje je w bazie; (do E8e także okno Galerii z doku dawnych gier — dziś Galeria jest tylko w zakładce menu głównego);
- `platform.spec.js` — pierwsze uruchomienie niczego nie kasuje z `localStorage` (od zadania 9.5, 2026-11-02 — wcześniej kasowało dawne klucze SowieGry): dawne klucze SowieGry i dane innych stron zostają, dochodzi tylko `sowiegry:urzadzenie` (`unlocked: false`, bez pola `cleaned`), ustawienia w menu głównym (zakładka „Sowa”, emulator: stan zapisu „…zapisany w chmurze” / „Zapisuję postęp…”, bez eksportu i importu, „Komentarze sowy” → `settings.quips: false` w bazie, „Wyloguj to urządzenie” → „Wyloguj” → ekran hasła, `unlocked: false`), ograniczenie ruchu (chmury menu bez animacji, `SowieMenu.animating() === false` po zbudowaniu atlasu). Do E8e także zapis stanu dawnej Szklarni przy zejściu do tła, stabilny panel Szklarni i modal z fokusem w dawnej grze (dziś zapis gier idle — `ogrody-nowe.spec.js`, `lacz.spec.js`, `chmura.spec.js`).
- `atlas-grafik.spec.js` — Atlas grafik (`/Uzyte_Grafiki/Atlas_Grafik.html`): każda grafika rysuje się bez błędu, nie jest pusta i ma numer ID; spis działów (opis w rozdziale „Atlas grafik”; test jednostkowy `tests/unit/atlas-grafik.test.mjs`).

### Testy na telefonach (`tests/e2e/telefon/`)

**Adresy od 2026-11-29:** testy dawnego menu z zakładkami (`menu.spec.js`, `rekordy.spec.js`, `plynnosc.spec.js` —
„Płynność” w ustawieniach, `start.spec.js` — szerokość menu, a na komputerze `smoke.spec.js` — menu z rejestru,
`guides-and-expansion.spec.js`, `owl-gallery.spec.js`, `platform.spec.js` — ustawienia i ograniczenie ruchu) otwierają
`/menu.html` (wcześniej `/`). Pod `/` — Sowia Dziupla: `dziupla.spec.js`, `pwa.spec.js` (start bez sieci), ekran
hasła (`chmura.spec.js`), pierwsze połączenie, sprzątanie `localStorage`, `?demo=0` (`demo.spec.js`) i gracz
w `admin.spec.js`. `demo.spec.js` sprawdza też, że w demo `menu.html` przekierowuje do `demo.html`.

`ucieczka.spec.js` (E4 — Sowia Ucieczka): opis w `SowiaUcieczka/docs/Documentation.md`, rozdział „Testy”.

`tory.spec.js` (E5 — Sowie Tory, podgląd): opis w `SowieTory/docs/Documentation.md`, rozdział „Testy”.

`lacz.spec.js` (E8 — Łącz i Hoduj, od E8e gra „szklarnia”): opis w `LaczIHoduj/docs/Documentation.md`, rozdział „Testy” (tam też test jednostkowy `tests/unit/lacz-plansza.test.mjs` — m.in. to, że plansza nigdy nie blokuje się bez wyjścia).

`dziupla.spec.js` (Analiza 7 D2 i 7b W3, emulator; od 2026-11-29 Dziupla pod `/` — ekran startowy): w dawnym menu `menu.html` odnośnik z domkiem `[data-menu-home]` i w ustawieniach „Wróć do Sowiej Dziupli” `[data-dziupla-home]` (oba `href="./"`; do 2026-11-29 „Wypróbuj Sowią Dziuplę” → `dziupla.html`); Dziupla w nowej karcie — 7 kart gier na tablicy (od F9; wcześniej 6) (pierwsza „Graj” → `SowiaUcieczka/`), bez przewijania w bok, 3 miejsca na półce z Monsterą na 1., **dół płótna roślinki = górna krawędź deski (±1 px) i dół doniczki = dół płótna** (uwaga D1a), od 2026-11-29 **liście nie dotykają krawędzi płótna** (`touchesEdge` na półce, `plantTouchesEdge` na podłodze) i każda z 81 roślinek półki narysowana w płótnie o rozmiarze płótna półki ze skalą `fitPlantScale` (3 chwile kołysania) nie ma nieprzezroczystych pikseli w skrajnych kolumnach ani w górnym wierszu, stuknięcie Sówki zmienia dymek, „Dekoruj” (od D4 Dekorator: 18 miejsc na liście) i „Więcej” („Dawne menu z zakładkami” → `menu.html`, przycisk „Sowi Butik”); „Doładuj Wypluffki” z portfelem 500: 6 pakietów, karta i BLIK wyłączone z napisem „Banki nie akceptują wypluffków”, Kieszeń → dowód wpłaty w wariancie głośnym („HU HU!”), „czeka na Koziego Admina” z jedną rysowaną klepsydrą `dd .dz-icon-svg.is-inline` (od 2026-12-06 — bez ⏳), „wyślij go Koziemu Adminowi”, kod HU-XXXX-XX, cały dowód na ekranie (telefony w pionie), prośba w bazie; Garstka → wariant cichy „Hu Hu”; trzecia prośba przechodzi, czwarta — „Koza musi odpocząć”; bez błędów strony (od W4 Doładuj przez „+” `[data-dz-topup]`). **Sowi Butik (W4)** z portfelem 600 i ogłoszeniem: ulotka „OFERTA DNIA −20%” na tablicy → Butik z odliczaniem „kończy się za GG:MM:SS”, ogłoszenie z tekstem „Black Friday w Sowim Banku!” i jedną rysowaną tubą (od 2026-12-06 — bez 📣), 4 zakładki, nic nie wystaje w bok; Kapelusz Pirata „Wkrótce” (wyłączony); Cukrowa Wata (299 albo 239 w ofercie dnia) → „Kupić za Wypluffki?” („To tylko wygląd…”) → paragon „Paragon nr 0001”, VAT, saldo po zakupie → „Załóż teraz” → `profil.shop.wyglad.skorka` w bazie, saldo w portfelu i na liczniku, kafelek „Założone”; Złota → „Za mało Wypluffków” („Brakuje Ci … Może hu-hu na kozę?”) → „Nie teraz”; zakładka Wypluffki: VIP „Płotka” i rysunek śledzia (`[data-vip-icon="sledz"]`, „Śledź”), wyciąg z zakupem Cukrowej Waty, Kantor („Sowa ma zasady.”), zamknięcie ✕. **Szafa (D3) i „wpłynęło…”** z portfelem z `ostatnieDoladowanie` (550, notka): okno „Sowi Bank: wpłynęło 550 Wypluffków! 🎉” z „Kozi Admin pisze: „…”” → `profil.shop.bank.widziane` w bazie; 100 piórek z Akademii → Szafa z dolnego paska (6 zakładek) → Puszczyk za piórka („Kupić w Sowim Butiku?” → „Kupione w Sowim Butiku!”) → „Założone”, podpis „Puszczyk”; Skórki → Cukrowa Wata „Załóż” → podpis „Skórka: Cukrowa Wata” i **różowe piksele `#f6b3d1` na podglądzie** (> 5%), „Bez skórki” → brak różu, `skorka: null` w bazie; ponowne wejście w nowej karcie — saldo 550, bez okienka; bez błędów strony. **Dekorator (D4)** z portfelem 1000: stuknięcie 2. miejsca na półce → „Półka — miejsce 2”, Monstera „Postaw” (Palma z rysowaną kłódką `.dz-tile-rarity .dz-icon-svg.is-inline`, bez emoji 🔒 — od 2026-12-06) → „Stoi tu”, roślinka na 2. miejscu w pokoju i w `profil.dziupla.placed` w bazie; lista: 2. miejsce z Monsterą, 4. zablokowane („5. poziom Sowiej Akademii”); Dywan: Różowy „Stoi tu”, „W kózki” — „Wkrótce”, „Pusto” → brak dywanu, „Przywróć domyślne” → Różowy; Doniczki → Złote doniczki za Wypluffki (paragon) → „Postaw teraz” → `placed.doniczki` = `dziupla:doniczki-zlote`, „Stoi tu”; bez błędów strony.

`admin.spec.js` (Analiza 7b, W2 — panel admina Sowiego Banku na telefonie, emulator, urządzenie bez hasła gracza): opis w `Admin/docs/Documentation.md`, rozdział „PWA i testy” (hasło „KoziAdmin”, założenie portfela z prezentem, prośba z drugiego urządzenia zatwierdzona raz, doładowanie i korekta, zwrot, ogłoszenie z promocją, „Wyloguj”).

`admin-kopia.spec.js` (W10, 2026-12-20 — kopia zapasowa i przywracanie z pliku w panelu admina, emulator; od 2026-12-24 `openPanel` tu i w `admin.spec.js` czeka też na listy próśb i historii: doczytują się 80–180 ms po saldzie i spychają przycisk kopii o ok. 44 px, więc test raz na jakiś czas stukał obok): opis w `Admin/docs/Documentation.md`, rozdział „PWA i testy” (pobranie kopii z podsumowaniem, plik 1:1 z bazą, podgląd zmian, kopia sprzed przywrócenia, baza 1:1 z plikiem po przywróceniu, odrzucenie złego, obcego i zmienionego pliku, przeładowanie otwartej gry gracza).

`farma.spec.js` (Analiza 8 — Sowia Farma, podgląd F2–F8): start (Poranek, HUD i pasek w oknie, kafelek ≥ 40 px, bez dokumentu `farma` w bazie), stuknięcie i przeciąganie po grządkach, sen i Poranek, miasteczko, gołąb i dziki, dom (doniczka dnem na desce), ulica miasteczka (sklepy, zamknięta Kwiaciarnia, tablica, powrót), ekwipunek (ikony, grupy plecaka, pełny plecak, skrzynia, zasięg zraszacza), pogoda i szkodniki (9 pogód na farmie i ulicy, ikona pogody), F8 (zadania wujka, festyn, dach z Gniazdka, muzyka według miejsca, zima), klawiatura, `?perf=1`, grafiki F3, Sówka nie ląduje na ścianie i okrąża dom przy przeciąganiu — opis w `SowiaFarma/docs/Documentation.md`, rozdział „Testy” (tam też testy jednostkowe `tests/unit/farma-*.test.mjs`).

`trojki.spec.js` (Analiza 5 — Sowie Trójki, od M5 w menu): opis w `SowieTrojki/docs/Documentation.md`, rozdział „Testy” (mapa, gesty, moce, Sowia pomoc, wygrana z zapisem w chmurze i po ponownym otwarciu — od 2026-11-23 w nowej karcie zamiast przeładowania, jak w `tory.spec.js` i `rekordy.spec.js` (WebKit zgłasza przerwane przeładowaniem zapytania kanału Firestore jako błędy strony), Akademia i Galeria na stronie gry — „Pierwsze kroki”, zdjęcie 26, metryki po wygranej, komunikaty nad oknem wyniku; tam też testy jednostkowe `tests/unit/trojki-plansza.test.mjs`, `trojki-gra.test.mjs`, `trojki-sowka.test.mjs`).

`chmury.spec.js` (E6 — Sowa w Chmurach, podgląd): opis w `SowaWChmurach/docs/Documentation.md`, rozdział „Testy” (tam też testy jednostkowe `tests/unit/chmury.test.mjs`, `tests/unit/chmury-przeszkody.test.mjs`, `tests/unit/chmury-dodatki.test.mjs`, `tests/unit/chmury-ocean.test.mjs`, `tests/unit/chmury-strefy.test.mjs` i `tests/unit/chmury-samouczek.test.mjs`).

`menu.spec.js` (E3 — „Gotowe, gdy” z Analizy 3):

- zakładka „Gry”: 7 kart z nazwami z rejestru (od M5 także „Sowie Trójki”, od F9 „Sowia Farma”), szkielet rekordu znika po wczytaniu chmury („Jeszcze bez rekordu…”), karta „runner” — „Graj” do `SowiaUcieczka/`, znaczek „Nowe!”; karta „sowa3” (od E5f „Sowie Tory”) — „Graj” do `SowieTory/`, znaczek „Nowe!”, bez odnośnika podglądu; karta „jumper” (od E6f „Sowa w Chmurach”) — „Graj” do `SowaWChmurach/`, znaczek „Nowe!”; karta Sowich Ogrodów — „Graj” do `SowieOgrody/`, znaczek „Nowe!” (od E7e); karta „szklarnia” (od E8e „Łącz i Hoduj”) — „Graj” do `LaczIHoduj/`, znaczek „Nowe!” (od E8e żadna karta nie ma odnośnika podglądu `[data-preview]`); atlas gotowy i narysowane klatki; „Graj” otwiera `/SowiaUcieczka/` z planszą, a stuknięcie nie pobiera żadnych dźwięków;
- emulator: rekordy zapisane w `sowiegry/profil` pokazują się na kartach („Rekord: 1250 m”, „Rekord: 15 300 pkt”, „Liście: 4200”, bez rekordu dla Sowy w Chmurach);
- emulator, gra z trybami: karta Sowich Torów pokazuje rekord kampanii (4100 pkt), okno „Rekordy — Sowie Tory” ma chipy „Kampania” (wybrana) i „Nieskończony” — po przełączeniu najlepszy wynik 9900 pkt, „Top 10 — Nieskończony, Arcade” z jednym wierszem;
- instrukcje: „Jak grać?” na karcie → okno „Jak grać — Sowa w Chmurach” (7 kart, 1 demonstracja gestu), „Rozumiem” oddaje fokus; zakładka „Jak grać”: 8 sekcji (pierwsza „Poznaj Sowi Świat”; od M5 także Sowie Trójki, od F9 Sowia Farma), 26 demonstracji gestów (od 2026-12-23; od L6 — 25, od PR7 — 24, od Z4 — 23, od KU5 — 22, od R7 — 21, od P6 — 20, od K9 — 19; w tym po 3 w sekcjach Sowiej Ucieczki `#jak-grac-runner` i Sowich Torów `#jak-grac-sowa3`, 2 w `#jak-grac-szklarnia` i 13 w `#jak-grac-farma` — od K9 z kartą „Kopalnia i wyprawy”, od P6 z kartą „Przyjaciele i prezenty”, od R7 z kartą „Większa farma i rośliny niezwykłe”, od KU5 z kartą „Kuchnia i Koszyk na drogę”, od Z4 z kartą „Zagroda”, od PR7 z kartą „Pralnia pod Bąbelkiem”, od L6 z kartą „Las za farmą”, od 2026-12-23 z kartą „Przychodnia „Anty-Bul””; w E3 — 13);
- odnośnik `#jak-grac-sowa3` otwiera zakładkę i sekcję Sowich Torów w widoku; klawiatura na pasku zakładek (→, End, Home) z adresem `#galeria` i bez `#` dla „Gry”;
- galeria: dwa cele Akademii (1500 m, 300 m) odblokowują zdjęcia → „3 / 71” (od P6; od M5 — 58, wcześniej 55 i 40), 3 „Nowe!”, 68 zablokowanych z kłódką i paskiem; przeglądarka: przesunięcie w lewo → „2 / 3”, w prawo → „1 / 3”, podwójne stuknięcie → powiększenie 2,5×, kolejne → 1×, przesunięcie w dół zamyka; zostaje 1 „Nowe!” (gesty jako zdarzenia `PointerEvent` na scenie — tak samo w Chromium i WebKit);
- zakładka „Sowa”: przycisk ustawień w nagłówku otwiera zakładkę z fokusem na `#ustawienia`; „Kokardka” wybrana, „Okulary” zablokowane z podpowiedzią „Zbierz 20 liści monster (0 / 20)”; Tryb Przytulny, Efekty (klasa `sowie-reduced-effects`), suwak muzyki 0 → profil `{ cosmetics.selected: "bow", cozy: true, reducedEffects: true, volumeMusic: 0, music: false }`; okno „Rekordy — Sowia Ucieczka” z chipem Chaos; „Wyloguj to urządzenie” → „Anuluj” zostawia, „Wyloguj” przeładowuje stronę z ekranem hasła (`unlocked: false`); emulator: „Powtórz samouczki we wszystkich grach” → „Anuluj” zostawia, „Powtórz” — `tutorialDone: false` w dokumentach `runner`, `sowa3`, `jumper`, `ogrody`, Top 10 `runner` bez zmian;
- zakładka „Sowa”, Sowi Butik (E9c): 100 piórek z nagrody testowej → „100 piórek” (od 2026-12-06 przed liczbą rysowane piórko zamiast 🪶 — test sprawdza sam tekst), Sówka wybrana, Uszatka „Poziom 3”, w garderobie „W Sowim Butiku za 80 piórek”, sówka w profilu rudobrązowa (ponad 15% „ciepłych” pikseli płótna: czerwony − niebieski > 60); zakup Puszczyka z oknem „Kupić w Sowim Butiku?” („Puszczyk za 40 piórek (masz 100).”) → „Kupione: Puszczyk!”, chip „Wybrana”, „60 piórek”, sówka w profilu szarobrązowa (poniżej 10% „ciepłych” pikseli — miara odporna na zarządzanie kolorem w WebKit); kózki: „Anuluj” nic nie zabiera, „Kup” → „Teraz: ×1,2 (poziom 1 z 3)”, poziom 2 nieaktywny; Korona nieaktywna, Muszka kupiona (znika z Butiku, odblokowana w garderobie), „0 piórek”; powrót do Sówki (znowu ponad 15% „ciepłych” pikseli); w profilu `shop` (`goatLevel` 1, gatunki, 3 zakupy), `bowTie` w garderobie, 0 piórek;
- Sowi Butik, uwaga G3 (emulator): profil ze Śnieżną kupioną przed poprawką (wybrana), poziom 6, 200 piórek → komunikat „Przeprosiny za Sowi Butik”, „250 piórek”; zakup Płomykówki → chip „Wybrana”, „180 piórek”, w bazie po chwili `shop.species.selected` = `plomykowka` (nie po 30 s); ponowne wejście do menu w nowej karcie (ta sama pamięć bazy) — Płomykówka wybrana także po 1,5 s, Śnieżna „Wybierz”, „180 piórek” (przeprosiny tylko raz); w bazie 180 piórek, nagroda `przeprosiny:butik-2026-11`, zakup w dzienniku, `owned` = Sówka, Śnieżna, Płomykówka;
- zakładka „Sowa”, osiągnięcia (E9b): licznik „0 / 43” (od 2026-12-29, z 6 osiągnięciami Sowiego Pupila; od L6 — 37, z rysowanymi ikonkami SVG `dusza-towarzystwa`, `przyjaciolka-miasteczka`, `rozlozyste-drzewko`, `zielnik-30`, `zielnik-90`, `kucharka`, `szefowa-kuchni`, `zagroda-w-komplecie`, `sto-jajek`, `pralnia-pod-babelkiem`, `babelkowa-mistrzyni`, `lesna-zbieraczka`, `cisza-w-lesie` i `album-ciem` — 12–32 px; od PR7 — 34, od Z4 — 32, od KU5 — 30, od R7 — 28, od P8 — 25, od P6 — 24; od K9 — 22, od F9a — 18, od M5 — 15, wcześniej 13), „Zbieraczka liści” z postępem „0 / 1000”; `SowieAcademy.record("runner", "leaves", 1000, "add")` → „1 / 43”, „Zbieraczka liści” pierwsza na liście, `.is-done`, „Zdobyte!”, komunikat „Osiągnięcie: Zbieraczka liści”, w profilu `academy.version` 3, `achievements.zbieraczka`, nagroda `achievement:zbieraczka`, co najmniej 8 piórek;
- emulator, uwaga G1: dokument `sowiegry/profil/sowiegry_gry/runner` z `tutorialDone: true` i top 10 → zakładka „Sowa” → „Powtórz samouczki we wszystkich grach” → okno „Powtórzyć samouczki?”: „Anuluj” zamyka bez zmian, „Powtórz” → `[data-tutorials-reset]` „Samouczki wrócą przy następnym wejściu”; po `flush` dokumenty `runner`, `sowa3`, `jumper`, `ogrody`, `szklarnia` i od M5 `trojki` mają `tutorialDone: false`, a reszta dokumentu (top 10) zostaje; bez błędów;
- 320 × 568: w każdej zakładce brak przewijania w bok i żadnego przycisku, odnośnika, suwaka ani zakładki mniejszego niż 48 × 48 px (mierzone po zakończeniu animacji o skończonej długości — np. obrót nowego zdjęcia w Galerii trwa 0,9 s i w trakcie kafelek jest wizualnie wąski; nieskończone animacje tła są pomijane).

`start.spec.js`:

- menu główne i sześć gier (bez Sowiej Farmy — ma własne testy `farma*.spec.js`) otwiera się bez błędów (znacznik strony widoczny, brak błędów po 0,5 s; od M5 także mapa poziomów Sowich Trójek `[data-map] .trojki-level`);
- (do 2026-11-02 także cztery testy przekierowań starych adresów `SowaRunner/`, `Sowa3/`, `SowaJumper/`, `SowiaSzklarnia/` — usunięte razem z adresami w zadaniu 9.5);
- menu główne mieści się w szerokości ekranu (`scrollWidth ≤ innerWidth`).

`chmura.spec.js` (Analiza 3, zadanie 1.9):

- ekran „Hasło sowy”: atrybuty pola (`autocapitalize`, `autocorrect`, `spellcheck`, `enterkeyhint`), czcionka ≥ 16 px, przycisk „Wejdź” ≥ 48 px, w całości na ekranie i w dolnej połowie, pole, oczko i przycisk w całości w szerokości ekranu, brak przewijania w bok i powiększenia po dotknięciu pola, błąd dla „hu hu” (od 6.12 I2 napis „Hu-hu? To nie to hasło” bez emoji, w nim mała rysowana Sówka `svg.sowie-gate-mini-owl`, nad hasłem rysowana Sówka `svg.sowie-gate-owl-svg` — widoczna, a na niskim ekranie (≤ 460 px wysokości, telefon poziomo) ukryta przez `cute-ui.css`), oczko (bez tekstu, szukane po klasie `.sowie-gate-eye`; najpierw białe oko — druga ścieżka `fill="#fff"`, po stuknięciu przycisk „Ukryj hasło” z `aria-pressed="true"` i lawendową powieką `#c9a7f0`), wejście przez „ Huhu ” + Enter, w `localStorage` tylko `sowiegry:urzadzenie`, po przeładowaniu brak ekranu hasła;
- pisanie hasła (ze spacjami) na stronie Sowiej Ucieczki nie uruchamia gry (ekran hasła przykrywa przycisk Start, ekran tytułowy zostaje); po wejściu stuknięcie w „Start” zaczyna bieg;
- emulator: pierwsze połączenie tworzy `sowiegry/meta` (schemaVersion 1, 7 gier — od M5 z `trojki`, od F9b z `farma`; istniejącego dokumentu meta SowieCloud nie nadpisuje, `createdAt`) i `sowiegry/profil`; status `online`;
- emulator: koniec lotu w Sowie w Chmurach (`SowieCloud.submitRun("jumper", …)`, jak w grze) zapisuje rekord (`records.jumper.arcade`, `runs`, `top10`, historia), a **drugi kontekst przeglądarki (drugie urządzenie)** widzi ten rekord w `SowieCloud.records` i na ekranie tytułowym gry („Rekord (Arcade): …”);
- emulator: zejście do tła zapisuje stan Sowich Ogrodów (v3, pole `state`) od razu, a powrót po 10 minutach pokazuje okno „Witaj z powrotem!” (do E9a był tu też test „ekran hasła przykrywa dok przycisków gry” — doku już nie ma).

`zapis-przy-wyjsciu.spec.js` (K15, 2026-12-29, emulator):

- strój zmieniony w Szafie zaraz po powrocie z gry i szybkie wejście do kolejnej: gra od razu pokazuje nowy strój, a baza go dostaje;
- kilka szybkich stron pod rząd i wyjście w chwili zapisu: każda rozgrywka liczy się dokładnie raz (`runs`, `historyCount`, top 10);
- wyjście przed potwierdzeniem z serwera: mały pośrednik HTTP przed emulatorem połyka jedno potwierdzenie, więc baza ma
  rozgrywkę, a telefon o tym nie wie; Dziupla wysyła ją drugi raz (odmowa), a po następnej rozgrywce jest `runs` 2 i top 10
  `300, 100, 50`;
- spóźniony serwer (od 2026-12-30): odczyty z serwera stoją dłużej niż `CONFIRM_WAIT_MS` i `restoreGate`; gra startuje
  z cofniętej pamięci (`50`), następna rozgrywka czeka w szkicu, a po odpowiedzi serwera top 10 to `300, 100, 50`;
- karta ginie bez uprzedzenia (od 2026-12-30; proces karty kończy adres `chrome://kill`, bez `pagehide`): zmiana sprzed chwili
  i skończona rozgrywka dochodzą przy następnym otwarciu, każda dokładnie raz;
- tło i zamknięta karta: zmiana dochodzi przy następnym otwarciu, a postęp z drugiego telefonu się nie cofa;
- na zmianę na dwóch urządzeniach (od 2026-12-30): Sowia Ucieczka zostaje na telefonie w tle, tablet robi 900 pkt i 6 zadań
  biegu, po powrocie telefon od razu kończy rozgrywkę na 700 pkt → top 10 `900, 700, 500`, rekord 900, 3 rozgrywki, Sowi
  mnożnik ×3; okno „Rekordy” na tablecie pokazuje wszystkie trzy, a rozgrywka na tablecie od starej pamięci niczego nie kasuje.

`interfejs.spec.js` (E2d, `lab/?dzial=interfejs`):

- HUD: pauza ≥ 48 px w lewej części planszy; liście (10 + 50 pkt) → wynik „60”, liście „6”; kózka → licznik „Tarcza”; „5 komunikatów naraz” → widoczny 1 komunikat (kolejka ≤ 3), w górnych 45% planszy; tarcza chroni przed trafieniem, kolejne odbiera życie („Życia: 2 z 3”); `SowieProgress.current()` liczy liście (1 zielony + 5 ze złotego), kózkę i trafienie; brak przewijania w bok;
- menu pauzy: „Wznów” ≥ 56 px, pozostałe ≥ 48 px, powłoka w stanie `paused`; Ustawienia: suwak muzyki 40 → `settings.volumeMusic`, Tryb Przytulny → `settings.cozy`; Garderoba: „Kokardka” → `cosmetics.selected = "bow"`; „Jak grać” → okno „Jak grać — Poznaj Sowi Świat” z 7 kartami; „Wznów” → cyfra 3, potem `running`; auto-pauza po przejściu w tło otwiera menu z „Witaj z powrotem”;
- ekran wyników: wynik 50, „Nowy rekord!”, „1. miejsce”, 2 zadania, „Jeszcze raz” ≥ 56 px zaczyna nowy bieg (wynik 0).

`komunikaty.spec.js` (E2d; od E4f Sowia Ucieczka, od E5f Sowie Tory, od E6f Sowa w Chmurach zamiast SowaJumper):

- Sowa w Chmurach (od E6f zamiast dawnego testu SowaJumper na `SowieCore` — ostatniej gry zręcznościowej z menedżerem powiadomień): po „Start” kózka Magnes i Gorączka Monster naraz → widoczny 1 komunikat w górnych 45% ekranu i w całości w jego szerokości, potem „Gorączka Monster”; Sowia Ucieczka (`shared/ui/toasts.js`): po starcie kózka Tarcza, kózka Magnes i trafienie (pochłonięte przez Tarczę) → widoczny 1 komunikat („Kózka Tarcza…”), w górnych 45% ekranu i w całości w jego szerokości, kolejne pokazują się po kolei („Kózka Magnes”); Sowie Tory (`?plansza=2`): po „Graj” kózka Turbo i Gorączka Monster naraz → widoczny 1 komunikat („Kózia jazda!”) w górnych 45% ekranu i w jego szerokości, potem „Gorączka Monster!”.

`dzwiek.spec.js` (E2c, `lab/?dzial=dzwiek`):

- przed dotknięciem status „czeka na dotknięcie”; wszystkie przyciski dźwięku (co najmniej 29) mają ≥ 48 px; dotknięcie „Skok” odblokowuje dźwięk („Dźwięk: działa”), gra efekt (`stats().played ≥ 1`), wczytuje co najmniej 25 efektów bez błędów dekodowania (`failed = 0`);
- „Motyw menu” gra w pętli (`currentMusic() === "menu"`, kontekst `running`), ściszanie włącza się i wyłącza, „Pieśń humbaka” zastępuje motyw menu, „Zatrzymaj muzykę”;
- suwak muzyki na 35 → silnik `volume("music") === 35` i profil `settings.volumeMusic === 35`; „Seria liści (combo)” gra 8 efektów; brak przewijania w bok i błędów.

`postacie.spec.js` (E2b):

- Laboratorium otwiera się w dziale „Postacie”; status „Atlas gotowy”; każda nazwa z `SPRITES` jest w atlasie (co najmniej 50); `document.fonts.check('700 16px "Fredoka"', "Zażółć")`; każde z 7 płócien ma narysowane piksele; przycisk „Kokardka” (≥ 44 px) zmienia dodatek (`characters.cosmetic() === "bow"`); brak przewijania w bok i błędów.

`laboratorium.spec.js` (E2a, otwiera `lab/?dzial=gesty`):

- gesty w Laboratorium: stuknięcie, przesunięcia w 4 kierunkach, przytrzymanie, pominięcie gestu od lewej krawędzi, przy prawej krawędzi i przy pasku domowym; brak przewijania w bok;
- auto-pauza po przejściu w tło (okno „Pauza” z „Witaj z powrotem”, pętla zatrzymana), przycisk „Graj dalej” ≥ 48 px w dolnej połowie, odliczanie 3 → 2 → 1 → wznowienie (kolejne cyfry zapisuje `MutationObserver` w stronie, więc wynik nie zależy od tempa sprawdzania przez test);
- dział „Informacje”: płynność, bezpieczne obszary, tryb przeglądarki; „Oszczędzanie baterii” włącza 30 kl./s i zapisuje `settings.batterySaver` w profilu; propozycja oszczędzania i test pauzy.

`pwa.spec.js` (E2a, `serviceWorkers: "allow"`):

- po pierwszej wizycie service worker kontroluje stronę, a pamięć bieżącej wersji zawiera wszystkie pliki z listy `SHELL` (wersja i lista czytane wprost z `sw.js`);
- bez sieci (`context.setOffline(true)`) od 2026-11-29 **Sowia Dziupla** (ekran startowy `/`) ładuje się z pamięci podręcznej (7 kart gier na tablicy — od F9; wcześniej 6, atlas postaci z SVG w pamięci, Monstera na półce — moduły roślinek z Ogrodów w `SHELL`), a potem dawne menu `menu.html` (7 kart gier, 4 zakładki, atlas), bez błędów (do 2026-11-29 tylko menu pod `/`) (do 2026-11-29 na profilach WebKit test kończył się na sprawdzeniu pamięci podręcznej — Playwright w WebKit nie przeładowywał strony offline przez service worker; warunek `browserName === "chromium"` usunięty razem z WebKit);

`rekordy.spec.js`:

- emulator, Sowa w Chmurach (od E6f — dawne okno 🏆 SowaJumper zastąpiło okno „Rekordy” w menu): dwa loty na poziomie Arcade (`submitRun`, 900 pkt / 40 m i 1234 pkt / 77 m, `flush`) bez błędów strony → menu otwierane w **nowej karcie** tego samego telefonu (WebKit zgłasza przerwane przejściem zapytania kanału Firestore jako błędy strony „…due to access control checks”), zakładka „Sowa” → `[data-records="jumper"]` → okno „Rekordy — Sowa w Chmurach”: najlepszy wynik 1 234 pkt, „Wysokość”, top 10 (2 wpisy, pierwszy „1 234 pkt · 77 m”); poziom Chaos ma osobne, puste rekordy („0 pkt”, „Brak rozgrywek na tym poziomie”); bez błędów strony menu.
- (do E7e był tu też test okna 🏆 dawnych Sowich Ogrodów — podsumowanie gry idle jest dziś w tym samym oknie menu, `renderIdle`.)

`plynnosc.spec.js` (Analiza 6, W7 — płynność; liczenie klatek na maszynach CI jest zbyt nierówne, więc testy sprawdzają liczniki pracy rysowania `renderStats()` i zachowanie). Od 2026-11-23 pomiar `measure(strona, gra, ms, minFrames = 6)` trwa co najmniej `ms` **i** co najmniej 6 narysowanych klatek (dokładane kroki po 250 ms, najwyżej 20 s), a przed pomiarem w Ogrodach i Łącz i Hoduj `pinQuality` przypina automat płynności na najniższym poziomie 2 (ostrość 1 — niżej zejść nie może, w górę wraca dopiero po minucie płynnej gry), bo WebKit na maszynach GitHuba rysował w oknie 1,5 s tylko 2–3 klatki, a automat schodził poziom niżej w trakcie pomiaru (nowe „zdjęcie” Zatoki) — przebiegi 262 i 263:

- Sowie Ogrody: 10 gatunków po 150 sztuk na półce (`setPlants`, `settleShelf`), automat przypięty na poziomie 2, w oknie co najmniej 1,5 s: tło rozdziału najwyżej `ceil(s·15) + 1` razy, rośliny najwyżej 2 odświeżenia na klatkę (+ liczba widocznych) i mniej niż „klatki × widoczne”; Zatoka Humbaka (`fillSplash`, przycisk `[data-alert="bay"]`): w oknie 1 s żadnego rysowania ogrodu (`gardenDraws` 0) i żadnego nowego „zdjęcia” (jest co najmniej jedno); `setQualityLevel(2)` → ostrość płótna 1, `setQualityLevel(0)` → `min(2, DPR ekranu)`;
- Łącz i Hoduj: 63 rośliny (`place`), automat przypięty na poziomie 2 — najwyżej 3 odświeżenia obrazków na klatkę (+ 40 nowych), mniej niż „klatki × 63”, tło najwyżej `ceil(s·5) + 1` razy; poziomy 2 i 1 → ostrość 1 i `min(1,5, DPR)`;
- Sowie Tory (`?seed=plynnosc`, „Start”, `hold(true)`): w oknie 1 s rekwizytów więcej niż 5 na klatkę, ponad 80% z obrazków (`propSprites / propDraws`), najwyżej 4 obrazki rysowane od nowa na klatkę; poziom 2 → `quality().dpr` 1 i ostrość płótna 1, poziom 0 → `min(2, DPR)`; Sowia Ucieczka i Sowa w Chmurach: poziom 1 → `dpr` = `min(1,5, DPR)`;
- Sowie Tory, granice obrazków (`import("/SowieTory/props.js")` w stronie): każdy rekwizyt z `DECOR_PROPS`, `OBSTACLE_PROPS` i 4 elementy nad drogą (szerokości z `SCENERY`) narysowany dla ziaren 0–11 i chwil 0 / 0,31 / 0,77 / 1,43 / 2,9 s na płótnie 800 × 480 (40 px na metr) — **żaden piksel poza prostokątem `propBounds`** (z zapasem 1 px); rysunek różny w chwili 0 i 0,77 s ⇔ rekwizyt na liście `PROP_ANIMATED` (inaczej obrazek ruchomego rekwizytu by „zamarzł”); co najmniej 40 rekwizytów; test sprawdzony celowym błędem (zbyt niska granica regału → „592 px poza granicami”, „blok” usunięty z listy → „rusza się, a nie ma go w PROP_ANIMATED”);
- licznik `?perf=1`: w Łącz i Hoduj widoczny `.sowie-perf-meter` z „kl./s” i „automat N (auto)”, w Sowich Torach z „ostrość”; bez parametru — brak licznika;
- Sowie Tory, własny poziom (od 2026-12-31): w trzech klatkach po zmianie poziomu 0 → 1 mniej niż 35% rekwizytów rysowanych wprost (dawniej ponad 80%); potem Sowia Ucieczka ustawia wspólny poziom 0, a Tory po ponownym otwarciu startują z 1 (`prefs.quality.level` = 0, `prefs.qualityGames.sowa3.level` = 1);
- ustawienie „Płynność”: menu (`[data-open-settings]`) → grupa `radiogroup` „Płynność” („Automatyczna” zaznaczona) → „Oszczędzanie baterii” (zaznaczone, opis „30 klatek na sekundę…”) → wpis urządzenia `prefs.quality.mode === "saver"`, a profil w chmurze bez słowa „quality”; Łącz i Hoduj startuje w `saver` (poziom 3); Sowie Tory — `fps` 30, menu pauzy → Ustawienia → „Zawsze ostro” → `{ mode: "sharp", level: 0, fps: 60 }` i wpis urządzenia `sharp`;
- propozycja „Oszczędzania baterii” w Sowich Ogrodach: `simulateSlow(4)` na poziomie 0 — bez paska (automat najpierw schodzi sam); poziom 2 i `simulateSlow(6)` → pasek „Gra trochę zwalnia…”; „Włącz” → pasek znika, `{ mode: "saver", level: 3 }`, wpis urządzenia `saver`.

### Emulator Firestore

- `firebase.json` konfiguruje **wyłącznie emulator**: reguły z `firestore.rules`, emulator Firestore na `127.0.0.1:8080`, wyłączony interfejs emulatora (`ui.enabled: false`), `singleProjectMode: false`. Nie ma pliku `.firebaserc`, więc narzędzie nie ma domyślnego projektu produkcyjnego; reguły produkcyjne publikuje właściciel ręcznie w konsoli;
- `npm run emulator -- "<polecenie>"` uruchamia dowolne polecenie z działającym emulatorem projektu `demo-sowiegry` (projekty z przedrostkiem `demo-` nigdy nie łączą się z usługami Google);
- emulator stosuje reguły z `firestore.rules` do każdego identyfikatora projektu, co pozwala izolować testy osobnymi projektami `demo-sowiegry-…`;
- emulator wymaga Javy 11+ (w CI: `actions/setup-java`, Temurin 21) i przy pierwszym uruchomieniu pobiera plik JAR do `~/.cache/firebase/emulators` (w CI ten katalog jest w `actions/cache`);
- logi emulatora trafiają do `firestore-debug.log` (ignorowany przez git, dołączany do artefaktów CI przy błędzie).

### Testy płynności (`tests/unit/plynnosc.test.mjs`, Analiza 6)

- ogranicznik klatek: 60 na sekundę przy ekranach 60 (także z drganiem ±0,4 ms), 90, 120 i 144 Hz (±0,5–2 klatki na 2 s), 30 w oszczędzaniu (także przy 120 Hz), wolny telefon (20 kl./s) — każda klatka, `reset()` → następna klatka rysowana;
- automat: start na poziomie 0 (ostrość 2 na ekranie 2,75), po 3 s < 50 kl./s poziom 1 (1,5), po kolejnych 3 s poziom 2 (1, cząsteczki ×0,5), `canLower()` → `false`, sam nie schodzi do 30 kl./s, zdarzenia `slow`, zapis `{ mode: "auto", level: 2 }`; powrót po 20 s ≥ 58 kl./s, najwyżej raz na minutę; 30 z celu 30 to nie spowolnienie, 20 z 30 — tak; przerwy > 0,5 s się nie liczą;
- tryby: `saver` → poziom 3 i 30 kl./s bez automatu, `sharp` → poziom 0 bez schodzenia, nieznany tryb odrzucony, dawne `batterySaver` profilu → `saver`, własny wybór urządzenia wygrywa, ostrość nigdy poniżej 1;
- propozycja oszczędzania (W6): na poziomach 0 i 1 bez propozycji, 4 s na poziomie 2 za mało, po 5 s raz (`{ mode: "auto", level: 2 }`), 47 kl./s — bez propozycji, w `sharp` po 5 s, w `saver` nigdy, po zmianie trybu znowu, po odpięciu słuchacza cisza;
- SowieCloud: `setDevicePrefs` zapisuje we wpisie urządzenia w `localStorage` (bez zapisu do bazy), automat czyta tryb z `devicePrefs`;
- granica powrotu (od 2026-12-31): na „telefonie” z 40 kl./s na poziomie 0 i 60 na poziomie 1 pięć minut gry daje bez granicy ponad 14 s zwolnień, z granicą 5–8 s (zejście i jedna nieudana próba), a następne wejście tego samego dnia 0 s; po dobie próba powrotu, udana zostaje; granica z przyszłości nie obowiązuje; zwolnienie później niż 60 s po powrocie jej nie ustawia;
- własny poziom gry: zapis w `qualityGames.sowa3`, wspólny `quality.level` bez zmian, lekka gra nie zmienia poziomu ciężkiej, tryb wspólny w obie strony;
- licznik `?perf=1`: bez parametru nic nie robi, z parametrem liczy klatki gry i ekranu; pętla: przy 120 Hz rysuje 60 razy na sekundę, a klatka 0,25 s daje 30 kroków logiki (bez gubienia czasu).

### Testy silnika i PWA (`tests/unit/engine.test.mjs`, `tests/unit/pwa.test.mjs`)

- RNG zgodny z algorytmem `SowiePlatform` i powtarzalny; pętla: 120 kroków na sekundę przy 60 kl./s, `alpha` w [0, 1), pauza, limit 0,25 s po przerwie, brak spirali śmierci, 30 kl./s w oszczędzaniu baterii; pula; kolizje; animacje i funkcje łagodzenia; cząsteczki (limit, gęstość); widok (skala 40 dla 360 × 800 i świata 9 × 16, DPR max 2, stała skala przy pasku adresu, nowa przy obrocie, odwrotność przekształceń); kamera; gesty (stuknięcie, przytrzymanie, 4 kierunki swipe, przeciąganie, przytrzymanie → przeciąganie, martwe strefy, drugi palec, klawisze); sceny; monitor płynności; auto-pauza z odliczaniem;
- PWA: pola manifestu i rozmiary ikon PNG, manifest i rejestracja na każdej stronie, `VERSION`, istnienie plików z `SHELL`, wszystkie skrypty i style menu w `SHELL`, SDK w pamięci, brak obsługi Firestore, usuwanie starych wersji; od E3 — cały graf modułów ES od `shared/menu/menu.js`, czcionki z `tokens.css`, 52 pliki SVG z katalogu, `audio.json` i efekty `MENU_SOUNDS` w `SHELL`.

### Testy nowej odsłony Sowich Ogrodów (`tests/unit/ogrody-ekonomia.test.mjs`, `tests/unit/ogrody-zdarzenia.test.mjs`, `tests/unit/ogrody-samouczek.test.mjs`, `tests/unit/ogrody-kontrakty.test.mjs`, `tests/e2e/telefon/ogrody-nowe.spec.js`, E7)

Opis w `SowieOgrody/docs/Documentation.md`, rozdział „Nowa odsłona” → „Testy (E7a, E7b, E7c1)”: ekonomia, silnik ogrodu, migracja stanu v2 → v3, zdarzenia aktywnej gry (telefon Pracu, ciężarówka Amic, złota kózka, Plusk-o-metr, Zatoka Humbaka) i symulator tempa ze zdarzeniami (pierwsze Wielkie Przesadzanie po 2–3 h aktywnej gry); e2e strony podglądu `SowieOgrody/nowa.html` — stuknięcia, zakupy, cele, zakładki, konewka, przeniesienie stanu v2 z zapisem w polu `preview` (emulator), powrót z tła, najmniejszy telefon, zdarzenia na ekranie (telefon, ciężarówka, złota kózka, Zatoka Humbaka), muzyka, samouczek pierwszego wejścia i „Jak grać?”, kontrakty dnia (odbiór w Kolekcji, nagroda w Sowiej Akademii).

### Testy Sowiej Ucieczki (`tests/unit/ucieczka.test.mjs`, E4)

Fizyka, kamera i czas reakcji ≥ 1,1 s, przeszkody, 37 wzorów (każdy do przejścia przy 4,25 / 7 / 11,55 j./s — przeszukiwanie wszerz ruchów), generator, Chmura Pracu, combo, dotyk; od E4c kózki (rozstaw i 5 efektów), Gorączka Monster, Plusk-o-metr i „Rejs na humbaku”, 6 biomów z przenikaniem i szybszymi okrążeniami. Szczegóły: `SowiaUcieczka/docs/Documentation.md`, rozdział „Testy”. Plik biegnie ok. 30 s (przeszukiwanie wzorów).

`tests/unit/ucieczka-samouczek.test.mjs` (E4e): samouczek pierwszego uruchomienia (`SowiaUcieczka/tutorial.js`) — bot ruszający się tylko po podpowiedziach przechodzi go bez trafień na każdym poziomie.

`tests/unit/ucieczka-zadania.test.mjs` (E4d): zadania biegu i Sowi mnożnik (`SowiaUcieczka/tasks.js`) oraz punktacja z mnożnikiem, „Idealnie!” i zdarzenie mijania przeszkody dołem / górą.

### Testy menu (`tests/unit/menu.test.mjs`, E3)

- `MENU_GAMES` ma wpis dla każdej gry rejestru (przystanek, opis > 20 znaków, 2 kolory biomu);
- `recordText`: najlepszy ze wszystkich poziomów („Rekord: 1250 m”, „Rekord: 15 300 pkt”), „Liście: 123 456”, „Pomieszczenia: 4”, od M5 „Poziom 12 · 30 gwiazdek” (Sowie Trójki), od F9 „Dzień 34 · 12 500 Dziupaków” (Farma; od zadania 6.12 słowami zamiast ⭐ i 🪙 — także „1 gwiazdka”, „3 gwiazdki”, „12 gwiazdek”, „24 gwiazdki”, „1 Dziupak”, „4 Dziupaki”, „25 000 Dziupaków”), brak danych → `null`;
- `cosmeticHint`: „Zbierz 20 liści monster (12 / 20)”, pusty dla „Bez dodatku”; każda misja z `DEFAULT_MISSIONS` ma opis;
- `CLOUD_STATUS` dla 6 statusów, „Tryb testowy” w pamięci, „(emulator)”, „Zapisano”;
- `isIos`: iPhone, iPadOS jako „MacIntel” z dotykiem, Android nie;
- `menu.css`: przyciski ikon, przyciski, chipy, chipy garderoby i zakładki mają wysokość ≥ 48 px.

### Testy rysowanych ikonek zamiast emoji (`tests/unit/ikonki-swiata.test.mjs`, zadanie 6.12)

- strażnik: w plikach z listy `CLEAN_FILES` (część I1: `shared/meta/academy.js`, `achievement-icons.js`,
  `shared/menu/games.js`, `demo.js`, `shared/dziupla/bank.js`, `main.js`, `shared/ui/pause-menu.js`,
  `shared/engine/shell.js`, `shared/ui/world-icons.js`, `index.html`, `demo.html`, `menu.html`; część I2:
  `shared/password-gate.js`, `shared/cute-ui.css`) żaden wiersz poza komentarzami (`//`, `*`, `/*`, `<!--`) nie ma
  znaku `\p{Extended_Pictographic}`; lista rośnie z każdą częścią zadania;
- każde z 47 osiągnięć ma rysunek: `ACHIEVEMENTS.length` = `ACHIEVEMENT_ICON_IDS.length`, `icon` to
  `ACHIEVEMENT_ICONS[id]` — `<svg class="menu-achievement-icon" viewBox="0 0 32 32" aria-hidden="true"` z konturem
  `#3b2f4a`, bez emoji;
- `worldIcon`: każda ikonka z `WORLD_ICON_IDS` (co najmniej `glosnik` i `glosnik-cichy`) to
  `<svg class="sowie-world-icon" viewBox="0 0 40 40" aria-hidden="true" focusable="false"` z konturem `#3b2f4a` i białym
  błyskiem `fill="#fff"`, z `inline` — klasa `sowie-world-icon is-inline`; nieznana nazwa → `""`;
- I3: pliki Łącz i Hoduj w strażniku (`LaczIHoduj/config.js`, `main.js`, `icons.js`, `render.js`, `tutorial.js`,
  `index.html`, `style.css`); każde z 16 pomieszczeń ma `icon` = `id` i rysunek w `LACZ_ICON_IDS`, każdy z 6 towarów
  Kramu — SVG `sowie-world-icon`; każdy rysunek z `LaczIHoduj/icons.js` ma kontur, biały błysk i wersję `is-inline`;
  `lisc`, `gwiazdka`, `humbak`, `doniczka`, `kompost`, `klodka`, `kram` są w `WORLD_ICON_IDS`, a `laczIcon` oddaje
  dla nich `worldIcon`; `index.html` gry ma `data-lacz-icon` kolejno `lisc`, `gwiazdka`, `humbak`, `doniczka`,
  `kompost`;
- I4: w strażniku `shared/meta/guides-data.js` i całe foldery Sowich Ogrodów, Sowich Trójek, Sowy w Chmurach, Sowiej
  Ucieczki i Sowich Torów (`gameFiles(folder)` — pliki `.js`, `.html`, `.css` z podfolderami, bez `docs/`); w
  `WORLD_ICON_IDS` są `telefon-cichy`, `ciezarowka`, `kozka-zlota`, `nasionko`, `sen`; `SowieOgrody/index.html` ma
  `data-ogrod-icon` kolejno `telefon-cichy`, `ciezarowka`, `kozka-zlota`, `humbak`, a `ogrod/main.js` wstawia
  `worldIcon(node.dataset.ogrodIcon, { inline: true })`; w `ogrod/panel.js` zamknięty węzeł ma
  `aria-label="Zablokowane"` i kłódkę, otwarty — cenę z nasionkiem; `seedsText` dla 1, 2, 4, 5, 12, 14, 22, 25, 112
  i 1000 → „1 nasiono”, „2 nasiona”, „4 nasiona”, „5 nasion”, „12 nasion”, „14 nasion”, „22 nasiona”, „25 nasion”,
  „112 nasion”, „1 tys. nasion”; `SowieTrojki/owl-view.js` i `render.js` wołają `drawHeart(context, …)` i nie
  piszą emoji przez `fillText`; `SowiaUcieczka/main.js` ma `span.ucieczka-splash-rest` z
  `worldIcon("sen", { inline: true })`, a `style.css` — `.ucieczka-splash-rest` z `display: none`
  i `.ucieczka-splash.is-resting .ucieczka-splash-rest` z `display: inline-flex`;
- I5: w strażniku cały folder `Admin` i `shared/sowie-platform.js`; `kozka` jest w `WORLD_ICON_IDS` (sierść
  `#fffaf2`); `Admin/index.html` ma pusty `div.admin-gate-hero[data-admin-hero]` i „To nie to hasło” z
  `span[data-admin-goat]`; `Admin/admin.js` wstawia Sówkę, `WYPLUFFKA_SVG` i kózkę, podmienia
  `eye.innerHTML = worldIcon(visible ? "oko-zamkniete" : "oko")` i ma `STATUS_LABEL` bez emoji; `Admin/admin.css` ma
  własne `.sowie-world-icon` i `.admin-status[data-status="zatwierdzone"]`; `shared/sowie-platform.js` nie ma pól
  `icon: "…"`;
- I2: obiekt `GATE_ICONS` z `shared/password-gate.js` (wycięty z tekstu pliku i odczytany jako wyrażenie) ma klucze
  `sowka`, `oko`, `oko-zamkniete`, a każda kopia równa się rysunkowi `worldIcon(nazwa)` bez opakowania `<svg>` i bez
  odstępów między znacznikami; w pliku są napisy „Hu-hu? To nie to hasło” i „Nowszy postęp” z `${miniOwl}`, dwie
  duże Sówki `gateIcon("sowka", "sowie-gate-owl-svg")`, oczko `eyeIcon(false)` w przycisku i podmiana
  `eye.innerHTML = eyeIcon(show)`.

Test e2e dema (`tests/e2e/telefon/demo.spec.js`): po wyciszeniu muzyki w przycisku `[data-demo-sound]` jest jedna ikonka
`svg.sowie-world-icon` i żadnego tekstu (nie emoji).

Test e2e nowych Sowich Ogrodów (`tests/e2e/telefon/ogrody-nowe.spec.js`, od 6.12 I4): przyciski zdarzeń „Odrzuć”,
„Przegoń 0/3”, „Złap kózkę!” i Zatoki Humbaka mają po jednej ikonce `svg.sowie-world-icon` i napis bez emoji;
w drzewku Prestiżu zamknięty węzeł (Czar dojrzewania) ma `aria-label` „Zablokowane” i kłódkę, otwarty (Zaklęcie
wzrostu) — `aria-label` „Kup za N nasion…” i nasionko, a `.ogrod-seeds` — nasionko.

### Testy SowieProgress i instrukcji (`tests/unit/meta.test.mjs`)

- zdarzenia → Akademia (`academyCalls`): metryki dla końca biegu w Runner / Jumper / Sowie Tory (`sowa3`), postępu Ogrodów i Szklarni, wizyty, liczniki całego biegu (`run`: biegi, liście, kózki, humbak, gorączka; zera pomijane); brak wywołań bez wartości i dla nieznanej gry (także Laboratorium z `run`);
- `taskProgress`: misja `max`, misja `delta` z `baseline`, misja tygodnia, brak migawki;
- `createProgress`: błędy (bez `beginRun`, nieznane zdarzenie), liczniki biegu (liście z `count`, punkty, kózki, trafienia, uniki, combo max, gorączka, humbak), nagroda, czas biegu, liczniki `run` w podsumowaniu, wywołania Akademii (z licznikami całego biegu), zadania z `advanced` i `newlyDone`, słuchacze `*` i odłączanie;
- `guides-data`: każdy przewodnik poprawny (grafiki z katalogu), 7 kart „Poznaj Sowi Świat”, błędy dla nieznanego gestu i grafiki.
- instrukcje obecnych gier: każda gra z rejestru ma przewodnik (4–8 kart, od K9 Sowia Farma 9 — Analiza 2 zakłada 4–6, przebudowane gry mają więcej mechanik; pierwsza „Cel gry” — w Łącz i Hoduj „Łączenie”, karta z gestem), `runner` to „Sowia Ucieczka”, `sowa3` to „Sowie Tory”, `GUIDE_ORDER` = `["swiat", …identyfikatory z rejestru]`, `jumper` to „Sowa w Chmurach”, `szklarnia` to „Łącz i Hoduj”, `ogrody` ma 7 kart (treść pochodzi z dawnego `game-guides.js`, usuniętego w E9a).

### Testy instrukcji i Akademii na stronach (`tests/unit/gameplay-expansion.test.mjs`)

Nazwa pliku pochodzi od dawnego `shared/gameplay-expansion.js` (usuniętego w E9a); dziś test pilnuje tego, co go zastąpiło:

- katalog `GUIDES` z `shared/meta/guides-data.js` ma dokładnie klucze `farma` (od F9), `jumper`, `ogrody`, `runner`, `sowa3`, `swiat`, `szklarnia`, `trojki` (od M5), a każda z 7 gier ma `summary` i co najmniej 4 karty;
- menu: przycisk instrukcji przy każdej karcie (`data-guide="${game.id}"`, „Jak grać w ${game.name}?” w `shared/menu/games.js`) i zakładka „Jak grać” z `GUIDE_ORDER` (`shared/menu/guides.js`);
- `shared/meta/progress.js` importuje `./academy.js`; `index.html`, `menu.html` i strony 7 gier nie ładują `sowie-academy.js`, `game-enhancements.css`, `game-guides.js` ani `gameplay-expansion.js`, a mają `data-sowie-menu` (menu) albo `data-sowie-game="…"` (gry; od M5 `tests/unit/architecture.test.mjs` sprawdza `<body data-sowie-game="<id>">` na stronie każdej gry z rejestru — Sowie Trójki w podglądzie go nie miały, więc Akademia na ich stronie nie powstawała);
- `shared/meta/academy.js`: `export const VERSION = 3`, idempotentne nagrody (`academy.awards[id]`), identyfikatory `daily:`, `weekly:`, `achievement:`, piórka i `daily.metrics`.

### Testy misji garderoby (`tests/unit/missions.test.mjs`, E4f)

- `profileUpdates` — zdarzenia gier → misje i statystyki profilu (jak dawne `SowieCore.progressMission` / `recordStat`): liść z `count` → `leaves20` i `stats.leaves`, unik → `nearMiss3`, combo 3 → tylko `stats.maxCombo` (maksimum), combo 4 → `combo4`, życie → `extraLife` i `stats.extraLives`, koniec biegu → `runner1000` (dystans obcięty w dół, `max`) / `jumper250` (wysokość, `max`), kózka → nic; opisy `MISSION_LABELS.runner1000` i `jumper250`;
- `applyProfileUpdates` na atrapie chmury: postęp `leaves20` 18 → 19 → 20 kończy misję z nagrodą (`{ key, label, reward: "glasses", rewardLabel: "Okulary" }`, dodatek odblokowany raz, `stats.leaves`), ukończonej misji już nie zmienia (brak nowych zapisów); `runner1000` to maksimum z biegu, nie suma (postęp 400 zostaje przy biegu 300 m, bieg 1500 m → „Czapka z daszkiem”); `stats.maxCombo` — maksimum; bez gotowej chmury — nic;
- `SowieProgress.linkProfile`: bez włączenia przez grę (np. Laboratorium) profil się nie zmienia; po włączeniu ukończone misje (`extraLife` → „Wianek”, `runner1000` po biegu 1100 m) trafiają do `onMission`, `nearMiss3` ma postęp 1, a `stats.extraLives` = 1;
- Sowie Tory: ukończona kampania → `stats.finishes` + 1, na poziomie Chaos (poziom z `beginRun`) także misja `chaosFinish` (nagroda „Kapelusz ogrodnika”); nieukończony bieg nic nie zmienia.

### Testy Sowiej Akademii (`tests/unit/academy.test.mjs`, E9b)

- `dayKey` / `weekKey` (UTC, tydzień od poniedziałku), `levelInfo` (0 → 1. poziom, 100 → 2., 250 → 3. z 15 / 170);
- zapis wersji 2 → wersja 3 bez strat (XP, piórka, metryki, nagrody, tydzień; `achievements: {}`), brak zapisu → stan domyślny;
- zadania dnia przez 30 kolejnych dni: zawsze 3, z 3 różnych gier (grupa „any” jak jedna gra), deterministyczne, `baseline` dla zadań `delta`;
- gra do zdobycia: przez 366 dni żadnego zadania do Sowich Fiolek bez nagrody, z nagrodą są, zawsze 3 różne gry; każde
  zadanie i osiągnięcie z metryką Fiolek ma pole `nagroda`; `achievements()` odkrywa je po zdobyciu gry, a zdobyte zostają;
- każda metryka zadań z puli i celów osiągnięć powstaje z `academyCalls` dla zdarzeń gier (albo to `level`); unikalne identyfikatory osiągnięć;
- zadanie dnia: 50 XP + 5 piórek raz, komunikat „Zadanie dnia” z opisem zadania; zadanie tygodnia po 3 grach (140 XP + 15 piórek, nagroda `weekly:<tydzień>`); nowy dzień i tydzień zaczynają się od zera;
- osiągnięcia: postęp `share`, nagroda dopiero przy progu i tylko raz („Osiągnięcie: Zbieraczka liści”), cele wielokrotne („Pierwsze kroki” po wizytach w 6 grach — od M5 także Sowie Trójki), „Prymuska” w tym samym przeliczeniu, w którym nagroda XP daje 10. poziom (2100 + 80 XP);
- piórka: `spend` przy za małym saldzie → `false`, nagroda dodatkowa `award` tylko raz.

### Testy Sowiego Butiku (`tests/unit/shop.test.mjs`, E9c)

- gatunki: 7 sów w kolejności Sówka, Puszczyk, Pójdźka, Uszatka, Płomykówka, Śnieżna, Puchacz; pełne palety (`#rrggbb`), każdy poza Sówką ma cenę; ceny i wymagane poziomy rosną;
- przekolorowanie: w `sowa/cialo.svg` Śnieżnej nie zostaje żaden kolor Sówki, kontur i policzki zostają; Sówka i nieznany gatunek bez zmian; wielkie litery; `speciesTransform` — `null` dla Sówki, pliki spoza `sowa/` bez zmian;
- stan: domyślny, odporny na złe dane (nieznane gatunki, wybrany nieposiadany, poziom kózek > 3), `goatTimeFactor` 1 / 1,4, `selectedSpecies`;
- oferta: posiadany strój, etykieta z `COSMETICS`, za droga Korona, Puszczyk dostępny, Pójdźka za droga, Uszatka zablokowana poziomem, następny poziom kózek; każdy strój z cennika ma nakładkę w garderobie;
- zakupy: Korona (−80), drugi raz `owned`, Puchacz `level`, Uszatka kupiona i wybrana, `purchases` z czasami, poziom 2 kózek przed 1 → `unknown`, poziom 1 (×1,2), poziom 2 bez piórek → `feathers` (saldo bez zmian), chmura niegotowa → `offline`; `selectSpecies` (zmiana, już wybrany, nieposiadany); 4 zdarzenia `sowie:shop-changed`;
- uwaga G3: tablica `owned` bez Płomykówki, a dziennik z `species:plomykowka` i `goat:1` → Płomykówka posiadana, poziom kózek 1, nieznany gatunek z dziennika pominięty; wybór Płomykówki i zakup Puszczyka zapisują się z opóźnieniem `SAVE_DELAY_MS` (≤ 1 s), tablica `owned` uzupełniona przy zapisie;
- przeprosiny: zakup gatunku sprzed `APOLOGY.before` → 50 piórek raz (drugie wywołanie nic nie daje); zakup po poprawce, sam strój albo brak zakupów — nic; chmura niegotowa — nic;
- `linkSpecies`: po `ready` atlas dostaje przekolorowanie Puszczyka i `onChange("species:puszczyk")`; przeładowanie z tym samym gatunkiem — bez przebudowy; wybór Sówki → `setTransform(null)`; po odłączeniu nic;
- W4 (2026-11-29): zakup za piórka zachowuje `shop.wyglad`, `shop.bank` i nieznane pola `profil.shop`; `lookState` (tylko znane rzeczy swojego rodzaju), `selectLook` (zapis po 300 ms, bez zmiany → `false`, rzecz innego rodzaju odrzucona), `reconcileLooks` (nieznany portfel — nic, skórka w portfelu — zostaje, zwrócona — „bez skórki”); `owlLook` — skórka przykrywa gatunek, Złota daje `#e0b33a` w `sowa/cialo.svg`, inne grafiki bez zmian, Mityczny Puch w dwa kolejne dni — inne klucze i kolory; `recolorWith` (brakujący klucz — kolor oryginalny), `paletteTransform(OWL_PALETTE)` → `null`; `linkSpecies` po założeniu i zdjęciu skórki (Cukrowa Wata `#f6b3d1`, potem `null`). Od 2026-12-13 test „skórka „Duszek”: Sówka w prześcieradle”: `owlLook` ze skórką „Duszek” (także przy Śnieżnej jako gatunku) daje klucz `skorka:skorka:duszek:`, `sowa/cialo.svg` → `GHOST_SHEET_SVG`, skrzydła, stopy, oczy i źrenice bez zmian; prześcieradło 128 × 128 z konturem, dziurami na oczy w miejscu oczu Sówki i szczelinami przy barkach, bez kolorów tułowia Sówki; inne skórki — dalej paleta (Lodowa `#a8d8f0`). W teście ikonek Butiku (`dziupla.test.mjs`) kafelek „Duszek” ma `pattern: "duszek"` i rysunek duszka (nie okrągłą głowę sowy, jak Lodowa).

W testach gier zręcznościowych (`ucieczka.test.mjs`, `tory-dodatki.test.mjs`, `chmury-dodatki.test.mjs`): `createRun({ goatTime })` mnoży czas power-upów (Magnes ×1,4; Tarcza i Kózia jazda ×1,6; Magnes i Rakietka ×1,2), mnożnik w granicach 1–2, zła wartość → 1. E2e: `menu.spec.js` (Sowi Butik niżej), `ucieczka.spec.js` (profil z `goatLevel: 2` → Magnes 8 s × 1,4 i chip w HUD).

### Testy Sowich Eventów (`tests/unit/eventy.test.mjs`, Analiza 15)

Opis testów: `SowieEventy/docs/Documentation.md`, rozdz. „Testy”. Skórkę i własność nagrody sprawdzają też
`shop.test.mjs` (`reconcileLooks` nie zdejmuje stroju z eventu; wspólny test wszystkich strojów z rejestru eventów: własny tułów, kolory, oczy bez zmian; osobno `noirTransform`, `alchemikTransform`, `czarodziejTransform`), `wypluffki.test.mjs` (`eventRewards`,
`ownedIds` z profilem, brak w sprzedaży) i `dziupla.test.mjs` (kafelek każdego stroju tylko po zdobyciu, z własną główką). Zapisy eventu na obecnych
regułach — `tests/rules/firestore-rules.test.mjs`.

### Testy Wypluffków (`tests/unit/wypluffki.test.mjs`, Analiza 7b W1)

Od 2026-12-01 także zakupy wielokrotne: `normalizeWallet` z `zapasy`, `bank.buyStock` / `useStock` (złe dane, bez
portfela, zakup do zapasu bez „owned”, kup-i-użyj, wpisy wyciągu z `ilosc`, za mało sztuk, dwa telefony naraz,
offline), `buyItem` paczek ruchów do wspólnego zapasu, oferta dnia bez rzeczy wielokrotnych przez cały rok, wyjątki
katalogu `polka` i `ruchy`; kafelek, paragon i wyciąg Butiku — `tests/unit/dziupla.test.mjs`; zakup dwa razy w Butiku —
`tests/e2e/telefon/dziupla.spec.js`; zapas i zakup w grze — `tests/e2e/telefon/trojki.spec.js`.

`MemoryBackend` i `createCloud` z `shared/sowie-cloud.js` oraz `shared/meta/wypluffki.js` (w W1 — 20 testów, dziś 27): hasło admina
(„KoziAdmin” bez wielkości liter i spacji na końcach), `normalizeWallet` (liczby całkowite, nieznane pola zostają),
operacje panelu bez hasła → `"admin"`, hasło admina odblokowuje połączenie na nowym urządzeniu, założenie portfela
z prezentem (drugi raz `"istnieje"`), zatwierdzenie prośby tylko raz przy dwóch równoczesnych stuknięciach (bonus
z pakietu), odrzucenie, korekta i zwrot (saldo = doładowano − wydano, kolejność wpisów historii), ogłoszenie
i promocja, zakup gracza (za mało, sukces, `"owned"`, bez portfela, bez sieci), dwa zakupy naraz (drugi `"saldo"`),
nasłuch portfela (doładowanie z drugiego „urządzenia” widać od razu), prośba (zły kod odrzucony, dokument
w bazie), katalog (unikalne id, rodzaje, rzadkości, ceny, cena 0 tylko z pakietu albo VIP, miejsca Dziupli, palety
skórek, **brak pól działania** — tylko wygląd), Sowia Farma poza sprzedażą bez gry, pakiety, VIP, oferta dnia
i rabaty, kod (zgodny z regułami), jajko (bez powtórek, szanse = 1, legendarna, gdy tylko takie zostały),
`buyItem` / `buyEgg` / `requestTopUp` z chmurą (cena z oferty, kolejka najwyżej 3, Pakiet Startowy raz); od W4:
do kupienia tylko 9 skórek i `READY_IDS`, oferta dnia przez cały rok z rzeczy gotowych, `buyItem` kostiumu
→ `"wkrotce"`, skórki → sukces; palety skórek z kluczami `OWL_PALETTE`, Mityczny Puch w kolejne dni inny (co 7 dni ta
sama paleta); pula jajka — tylko rzeczy gotowe (dziś ≥ 8 skórek).
Reguły portfela: `tests/rules/firestore-rules.test.mjs` (4 testy „Wypluffki — …” na emulatorze); kopia z portfelem:
`tests/rules/kopia-firestore.test.mjs`.

### Testy Sowiej Dziupli (`tests/unit/dziupla.test.mjs`, Analiza 7 D1)

Katalog (unikalne id, ozdoby w znanych miejscach, domyślne od początku, 12 wyglądów dziupli), warunki odwołują się do liczników z `academy.js` (wyciąganych z kodu — `push(game, "…"`), ozdoby premium = ozdoby Dziupli z katalogu Wypluffków, `normalizeDziupla` (brak, uszkodzone, nieznane zostają), odblokowanie (od początku, licznikiem, za piórka, za Wypluffki, Storczykowa na dwa sposoby, nagroda VIP), półka 3 → 4 → 5 (poziom 5 = 610 XP, 14 rozdziałów, Wypluffki), roślinki z gier (nowy gracz: Monstera i Pilea z Ogrodów i Monstera z Łącz i Hoduj; zaawansowany: Sowi storczyk, Drzewo życia, diamentowy Storczyk bez tęczowego, Słonecznik zamknięty przy 100 połączeniach, Storczyk z Trójek; razem 63 + 36 + 2 + 5), `resolvePlaced` (zablokowana, obca i nieznana → domyślna, zapis bez zmian, „pusto” tylko gdzie wolno, zdjęcie zablokowane → `owl-01`, półka tylko dostępna), `placeDecor` i `markSeen`, profil z polem `dziupla` ≤ 30 pól. Lampkę z duszkami (nagrodę eventu) sprawdza `eventy-duszki.test.mjs`, a Złotą k20 i rzut dnia — `eventy-mistrz.test.mjs`.

Od W4 (3 testy): **kafelki Butiku** (`shopTiles`) — każdy w znanym dziale i jednej walucie (gatunki, stroje, kózki
— piórka; katalog — Wypluffki), bez Farmy, rzeczy tylko z pakietu i tylko dla VIP; posiadana i założona skórka
i strój → „Założone”, Kapelusz Pirata → „Wkrótce” (wyłączony), Korona za piórka bez pokrycia → wyłączona z „Brakuje
30”, Złota za Wypluffki bez pokrycia → `missing` 1099 i aktywne „Kup” (wyłączone przy banku offline), złote doniczki
z miejscem `doniczki`, miejsce na półce bez zakładania, dokładnie jedna rzecz z ofertą dnia; **paragon** (numer
0042, VAT, „Oferta dnia −20%”, podziękowanie), `offerCountdown` (18:47:15 UTC → „05:12:45”), wyciąg z konta
(doładowanie z notką, zakup z nazwą rzeczy, „−499”, pusty wyciąg), `HISTORY_KINDS`, `KANTOR`; **„wpłynęło…”**
(`topUpNotice` — brak portfela, czas 0, nowe doładowanie, tytuł; `markNoticeSeen` — zapis bez zmiany reszty
`profil.shop`, nigdy wstecz), `flyerFor`.

Od 2026-12-06 test „Sowi Butik: wszystkie ikonki rysowane (SVG w stylu Sowiego Świata), bez emoji”: każda rzecz
z `CATALOG` poza skórkami, każdy strój z `COSMETICS` (klucze czytane ze źródła `shared/sowie-platform.js`) i `kozki` mają
własny rysunek (`hasShopIcon`); wszystkie kafelki `shopTiles` (z Farmą i Trójkami, ponad 80) — `tileArt` bez emoji,
a bez palety sowy zaczyna się od `<span class="dz-tile-icon" aria-hidden="true"><svg class="dz-icon-svg" viewBox="0 0
40 40" aria-hidden="true"`; `tileButton` (także z kłódką „Poziom 3”) bez emoji; Packa ma kolory `#f4c542` i `#e8465a`;
każda ikonka `UI_ICON_IDS` w obu postaciach (`dz-icon-svg` i `dz-icon-svg is-inline`); etykiety `SHOP_FILTERS`
„Wszystko”, „Za piórka”, „Premium”; ozdoba spoza listy (`dziupla:nowa-lampa`, miejsce `sufit`) = rysunek
`dziupla:sufit-zyrandol`, nieznana rzecz = prezent; w kodzie (bez komentarzy) `butik.js`, `doladuj.js` i `dekorator.js`
nie ma 🪶 🔒 📣 ⏳ 🦉 🥚 📺 🎁 🐐 📸 📶 🎉 ✨, a funkcja `shopCard` z `shared/menu/owl-tab.js` nie ma żadnego emoji.
(Zastąpił test K9 samej ikonki Packi.)

### Testy galerii (`tests/unit/owl-gallery.test.mjs`, uzupełnienie E3)

- `shared/owl-gallery.js` uruchamiany w piaskownicy `node:vm` (atrapa `window`/`document`): 40 zdjęć z listą `goals` (od uwagi G4 cele zdjęć 31–40 i unikalne pliki; zapis z atrapą `SowieCloud` zachowuje identyfikatory nieznane tej wersji — `owl-99` — a liczniki biorą tylko znane) (źródła `level`, `feathers` albo metryka; progi > 0), `owl-01` bez celów, `progressOf` (jeden cel — 0,5; dwa cele — średnia 0,75 i szczegóły; 5 celów wizyt; nieznane id → `null`);
- miniatury: dla każdego zdjęcia pliki 400 i 600 px z nagłówkiem RIFF/WEBP pod adresem z `thumbUrl`, razem 80 plików, miniatury 400 px poniżej 1 MB.
- menu i wszystkie gry ładują `owl-gallery.js`, żadna strona nie ładuje `owl-gallery.css` (od E9a nie ma okna galerii w grach); menu ma zakładkę z miniaturami 400 px (`thumbUrl(photo, 400)` w `shared/menu/gallery.js`).
- od E9d: źródła celów bez salda piórek (`level`, `achievements`, metryki), postęp `owl-30` (2 z 8 osiągnięć, 5. z 8 poziomów → udział (2/8 + 5/8) / 2), `owl-08` po 3 osiągnięciach, `owl-27` bez trzeciej przygody z humbakiem — nie; każdy cel metryczny zdjęcia powstaje z `academyCalls` dla zdarzeń gier. E2e `owl-gallery.spec.js`: profil z emulatora (Akademia w wersji 2 z metrykami, także `leaves`, `goatsCaught`, `nearMisses`, `whaleRides`, `runs`) → Akademia przyznaje osiągnięcia (≥ 8 w profilu), komplet 40 / 40 (od uwagi G4; wcześniej 30 / 30).

### Testy dźwięku (`tests/unit/audio.test.mjs`)

- manifest: co najmniej 25 efektów (w tym skok, liść, trafienia, kózka, plusk, rekord, koniec gry, odliczanie, klik, połączenie, zakup), muzyka: dokładnie `chmury`, `humbak`, `menu`, `ogrod`, `szklarnia`, `tory-amic`, `tory-biedronka`, `tory-festiwal`, `tory-prl`, `ucieczka`, każdy plik istnieje, ma rozmiar z manifestu i nagłówek MP3, `samples/44100 = duration`, głośność 0–1, podpis; pętle mają odcisk 4096 próbek; razem < 3 MB; `LICENSES.md` z CC0;
- Sowie Tory: motyw każdej planszy (`tory-<id>` dla plansz z `SowieTory/stages.js`) — pętla, 8 taktów według BPM, < 120 KB, plik wymieniony w `LICENSES.md`; efekty `GAME_SOUNDS` w manifeście; efekty gry + 4 motywy + `humbak` < 800 KB;
- Sowa w Chmurach: motyw `chmury` — pętla, 100 BPM, 8 taktów, < 120 KB, plik w `LICENSES.md`; efekty `GAME_SOUNDS` w manifeście (z `humbak-plusk` i `humbak-piesn`), efekty gry + `chmury` + `humbak` < 800 KB;
- Łącz i Hoduj: motyw `szklarnia` (`GREENHOUSE_MUSIC`) — pętla, 76 BPM, 8 taktów, < 160 KB, plik w `LICENSES.md`; efekty `GAME_SOUNDS` w manifeście, bez powtórzeń; efekty + motyw < 800 KB;
- Sowie Ogrody (nowa odsłona): motyw `ogrod` (`GARDEN_MUSIC`) — pętla, 84 BPM, 8 taktów, < 150 KB, plik w `LICENSES.md`; pieśń `humbak` (`BAY_MUSIC`) w manifeście; efekty `GAME_SOUNDS` w manifeście, bez powtórzeń; efekty + `ogrod` + `humbak` < 800 KB;
- `volumeToGain`, `volumesFromSettings` (domyślne, własne, obcięcie, wyłączone szyny), `findOnset`, `loopPoints`, `trimToLoop` (2 kanały, okrążenie od próbki 2,4 → 2 przez 5,6 → 6 próbek, koniec bufora ogranicza okrążenie, oryginał gdy nie ma czego przycinać albo okrążenie jest za krótkie), `variedRate` (0,95–1,05);
- `alignByFingerprint` odnajduje przesunięcia 0, 529, 1105 i 1524 próbek co do próbki, a przy buforze 48 kHz z dokładnością 2 próbek;
- odblokowanie palcem (atrapa jak Safari na iPhonie — `resume()` działa tylko w geście zakończonym): muzyka zamówiona przed dotknięciem, `pointerdown` nie wznawia, `pointerup` wznawia (muzyka gra), potem nasłuch zdjęty (`click`, `touchend` nie wołają już `resume()`);
- silnik na atrapie Web Audio: cisza przed odblokowaniem, wczytanie wszystkich efektów, `pitch`, odstęp `minGap`, limit głosów (zatrzymanie najstarszych), błąd dla nieznanej nazwy; muzyka w pętli z przenikaniem (źródło z `loop = true`, bez `loopStart`/`loopEnd`, `start(0)` bez przesunięcia), ściszanie, suwaki, ustawienia z profilu (wyłączone efekty = cisza), wibracje, wstrzymanie w tle; `audioSession.type = "ambient"`; brak Web Audio → `unlock()` = `false`.

### Testy Sowiego Świata (`tests/unit/world.test.mjs`)

- tokeny w `tokens.css` i `tokens.js` identyczne; kolory z Analizy 2; `cssName`, `font`;
- `@font-face` wskazuje dwa istniejące pliki WOFF2 (sygnatura `wOF2`), jest `OFL.txt`;
- każdy plik SVG (co najmniej 45): wymagany początek `<svg xmlns viewBox width height>`, brak `<text>`, `<image>`, `<script>`, `<foreignObject>`, `<style>`, adresów `http(s):`/`data:` i czystej czerni, wszystkie kolory `#…` z palety;
- katalog: pliki warstw istnieją, `viewBox` każdej warstwy = `box` grafiki, proporcje `size` = proporcje `box`, kotwice w [0, 1], nazwy `[a-z0-9-]`, napisy w kolorach palety; liczby postaci (5 kózek, 7 Pracu, 7 Amic, 3 liście, humbak, plusk, życia, gwiazdki, bąbelek);
- garderoba: klucze `COSMETIC_SPRITES` = 13 kluczy `COSMETICS` z `shared/sowie-platform.js` (9 dawnych + 4 z Sowiego Butiku), każda nakładka jest w katalogu;
- animator sowy: odstępy mrugnięć 3–5 s, 6 klatek biegu, rozciągnięcie przy wybiciu i spłaszczenie po lądowaniu, gwiazdki, błąd dla nieznanej akcji, każda klatka w katalogu;
- `packShelves`: brak nakładania, granice stron, wiele stron, błąd dla zbyt dużej grafiki; `cellSize`; `sizeSvg`/`viewBoxOf`;
- `createAtlas` z atrapami płótna, wczytywania i rasteryzacji: wszystkie nazwy w atlasie, komórka sowy 96 × 96 przy 80 px/j., `draw` z właściwego wycinka i kotwicy, `false` dla nieznanej nazwy, `ensure` bez przebudowy przy zmianie < 15% i z przebudową przy większej; `setTransform` (E9c): przebudowa w tej samej gęstości, funkcja dostaje każdy plik (np. `sowa/cialo.svg`, `pracu/budzik.svg`), do rasteryzacji trafia przekolorowany tekst, `setTransform(null)` wraca do oryginału, przed pierwszą budową → `false`.

### Test architektury (`tests/unit/architecture.test.mjs`)

- rejestr ma dokładnie 9 gier (8 zwykłych i `fiolki` z polem `nagroda`; `farma` i `pupil` bez wersji demo); każda strona gry z rejestru ma `<body data-sowie-game="<id>">`; menu generowane z rejestru (`shared/menu/games.js`: `platform.GAME_REGISTRY.map` — od F9 `.filter(include).map`, `index.html` bez kart w HTML, z modułem `shared/menu/menu.js`); `shared/main-menu.js` i `.css` usunięte, menu nie ładuje `sowie-core.js` ani `game-guides.js`; każda gra ładuje platformę (od E8e żadna nie ładuje `sowie-core.js`, `notification-manager.js`, `game-guides.js` ani `records.js`); gry z `main.js` jako modułem ES (Sowie Ogrody — `ogrod/main.js`);
- **`localStorage` i `sessionStorage` występują tylko w `shared/sowie-cloud.js`** (przeszukiwane są rekursywnie wszystkie pliki `.js` w `shared/`, `config/`, `lab/`, folderach gier — od E4f `SowiaUcieczka/` zamiast `SowaRunner/`, od E5a `SowieTory/` (od E5f bez `Sowa3/`), od E6a `SowaWChmurach/` (od E6f bez `SowaJumper/`), od E8a `LaczIHoduj/` — i `sw.js`);
- `shared/progress-reset.js` i `shared/idle-save-bridge.js` nie istnieją i nie są ładowane; platforma nie ma migracji, kopii, eksportu ani importu; ustawienia mają „Wyloguj to urządzenie”;
- każda strona ładuje `config/firebase-config.js`, `sowie-platform.js`, `sowie-cloud.js`, `password-gate.js` w tej kolejności i przed pierwszym modułem `type="module"` (menu, gra, a przez SowieProgress — Akademia; w menu także `owl-gallery.js` przed `shared/menu/menu.js`); do E8e dawne gry ładowały jeszcze `sowie-core.js`, wspólny menedżer powiadomień i okno Rekordów (`records.js` po `game-guides.js`) — dziś komunikaty z `shared/ui/` i rekordy w menu;
- podmienione gry (`REPLACED_GAMES`: `SowaRunner` → `SowiaUcieczka` „Sowia Ucieczka”, od E5f `Sowa3` → `SowieTory` „Sowie Tory”, od E6f `SowaJumper` → `SowaWChmurach` „Sowa w Chmurach”, od E8e `SowiaSzklarnia` → `LaczIHoduj` „Łącz i Hoduj”): od zadania 9.5 (2026-11-02) stary folder nie istnieje, a `index.html`, `demo.html`, `sw.js`, `manifest.webmanifest` i `package.json` go nie wskazują (wcześniej: folder z samym `index.html` — `<meta http-equiv="refresh">` i `location.replace` z parametrami adresu — oraz `docs/`); rejestr ma nową nazwę ze ścieżką nowego folderu, nie ma starej ścieżki, a nowa gra nie jest już podglądem (`preview`);
- `sowie-cloud.js` nie czyści całej pamięci (`clear`) i od zadania 9.5 niczego nie kasuje z `localStorage` (brak `storage.removeItem(` / `localStorage.removeItem(`), ma hasło `huhu`, klucz `sowiegry:urzadzenie`, przypiętą wersję SDK, nazwaną aplikację i cache IndexedDB; wszystkie ścieżki w kodzie leżą w kolekcjach `sowiegry`, `sowiegry_gry`, `sowiegry_historia`, a żaden inny plik nie używa Firestore;
- gry idle ładują stan przez `loadGameState`, zapisują przez `saveGameState` — Sowie Ogrody (`ogrod/main.js`) i Łącz i Hoduj (`main.js`): `saveGameState(GAME_ID, state, { immediate, saveVersion: SAVE_VERSION, summary })`; usunięte `SowieOgrody/script.js`, `style.css`, `SowiaSzklarnia/script.js`, `style.css` i `shared/stable-panel.js`; strony obu gier bez stabilnego panelu, obsługi modali i `sowie-core.js`;
- `SowieOgrody/nowa.html` (od E7e do 2026-11-02 przekierowanie do `./`) nie istnieje, nie ma go w `sw.js` ani `package.json`; rejestr nie zna `nowa.html`, a wpis `ogrody` ma `saveVersion: 3` i `rebuilt: true`;
- dawne moduły interfejsu gier (`REMOVED_MODULES`: `sowie-core.js`, `notification-manager.js`, `game-guides.js`, `gameplay-expansion.js`, `records.js`, `modal-accessibility.js`, `sowie-runtime.js`, `sowie-smoke-hook.js`, `game-enhancements.css`, `owl-gallery.css`, `SowieOgrody/ogrody-runtime.js`; od E9b `sowie-academy.js`) nie istnieją i nie są wymienione w `index.html`, stronach gier ani `sw.js`;
- `shared/cute-ui.css` ma `prefers-reduced-motion: reduce` i klasę `sowie-reduced-effects`;
- wersja demo (E10): `demo.html` z `<html lang="pl" data-sowie-demo>`, platforma przed SowieCloud, SowieCloud przed `shared/menu/demo.js`, bez `firebase-config`, `password-gate`, `owl-gallery` i `menu/menu.js`; w `sowie-cloud.js` tryb `memory` i `demoStorage()` w demo oraz klucz `sowiegry:demo`; Akademia (`!window.SowieCloud.demo`) i Galeria (`if (cloud?.demo) return;`) nie powstają; trzy pliki demo w `sw.js`.

### Testy jednostkowe konfiguracji (`tests/unit/firestore-rules.test.mjs`)

- `firestore.rules` musi mieć odcisk SHA-256 reguł opublikowanych przez właściciela 2026-12-29 (`PUBLISHED_SHA256`; od 2026-12-07 — wcześniej test porównywał plik z blokami reguł w Analizach 1, 7b i 8 oraz w `PRZENIESIENIE_FIRESTORE.md`, usuniętych przy porządkach), nie może mieć reguły ogólnej starego projektu (`sciezka=**`), ma `"farma", "fiolki", "pupil"` na końcu listy gier i portfel `sowiegry_wypluffki/portfel`; zmiana reguł wymaga nowej publikacji przez właściciela i nowego odcisku;
- `firebase.json` ma tylko klucze `firestore` i `emulators`, emulator na `127.0.0.1:8080`;
- `test:e2e` uruchamia testy reguł i Playwright w emulatorze projektu `demo-sowiegry`.

### Test komentarzy na początku plików (`tests/unit/komentarze.test.mjs`, audyt A1p)

- lista plików z `git ls-files` (tylko pliki w repozytorium): `.js`, `.mjs`, `.cjs`, `.css`, `.html`, `.sh`; musi ich
  być ponad 300 (zabezpieczenie przed pustą listą, np. bez gita);
- pliki JS i CSS zaczynają się komentarzem `//` albo `/*` (po ewentualnym `#!`), skrypty `.sh` — komentarzem `#`
  po `#!`, strony HTML mają `<!--` w pierwszych 1500 znakach (komentarz po `<title>`, bo `<!doctype>` musi być
  pierwszy);
- błąd wypisuje wszystkie pliki bez komentarza.

### Zasady komentarzy w kodzie (audyt A1, 2026-12-15 … 2026-12-20)

- **Na początku pliku:** po polsku — do czego plik służy i z czym się łączy (kto go ładuje albo importuje, skąd bierze
  dane). W HTML komentarz nie może zawierać ścieżek skryptów startowych, których `architecture.test.mjs` szuka
  w stronie przez `indexOf` (`config/firebase-config.js`, `shared/sowie-platform.js`, `shared/sowie-cloud.js`,
  `shared/password-gate.js`) ani tekstu `type="module"`.
- **Przy funkcjach:** krótki komentarz `//` (albo JSDoc) nad każdą funkcją najwyższego poziomu i nad trudniejszymi
  miejscami. Funkcje wewnątrz opisanej już funkcji lub obiektu (metody zwracanego API, `onClick`, haki testowe,
  rysunki roślin w katalogu) opisuje wspólny komentarz grupy. Linie-separatory `// ---` nie liczą się jako opis.
- **Długość:** najwyżej 120 znaków w linii (Prettier nie zawija komentarzy — zawija się je ręcznie).
- **Narzędzie pomiaru** `scripts/audyt-kodu.mjs` (niczego nie zmienia): `node scripts/audyt-kodu.mjs komentarze
[foldery…]` — funkcje bez komentarza nad nimi (deklaracje, strzałki, metody, klasy); `eksporty` — eksporty modułów
  ES, których nazwa nie pada w innym pliku (`MART` — nieużywane nigdzie, `wewn` — tylko we własnym pliku);
  `naglowki` — pliki JS / CSS / HTML bez komentarza na początku. Bez listy folderów — wszystkie pliki znane gitowi.

### CI (`.github/workflows/js-check.yml`)

Uruchamiany przy `push` na `main` i `audit/**` oraz przy `pull_request`, na maszynie `ubuntu-24.04` (od 2026-11-02 — wcześniej `ubuntu-latest`, które GitHub przestawił na Ubuntu 26.04; Playwright 1.56.1 z `package.json` nie instaluje tam przeglądarek: „Playwright does not support chromium on ubuntu26.04-x64”, więc przebiegi 249–251 kończyły się po minucie, przed testami; powrót do `ubuntu-latest` dopiero razem z nowszym Playwrightem), **dwa rodzaje zadań: `quality` i dwie części `browser` (od 2026-12-30 — patrz uwaga niżej), limit części 75 minut**; wcześniej tak samo od 2026-11-02 (po etapach P3–P7 ok. 1200 testów przeglądarkowych trwa ok. 45 minut, a cały przebieg 252 — 48 minut; wcześniej 60 minut, od 2026-10-05, gdy ok. 1000 testów trwało ponad 35 minut, a limit 40 minut przerywał przebiegi E8c3–E8d3 tuż przed końcem). Do 2026-11-24 jedno zadanie z oboma silnikami (ok. 1360 testów przeglądarkowych, ok. 55 minut). Od kroku T0 (2026-11-24, Analiza 8 rozdz. 17.4) do 2026-11-29 dwa równoległe zadania: `quality` (Chromium) i `webkit` (3 profile iPhone'ów w WebKit, ok. 400 testów, `npm run test:browser`, `DEBUG=pw:browser`). **Od 2026-11-29 znów jedno zadanie `quality`** (limit 50 minut; zadanie `webkit` usunięte — decyzja właściciela: bez osobnych testów pod iOS i Safari): checkout, Node 22, Java 21 (Temurin), cache emulatora, `npm install`, `npx playwright install --with-deps chromium`, składnia, lint, formatowanie, HTML, testy jednostkowe, `npm run test:e2e` (testy reguł i przeglądarkowe na emulatorze — komputer i 5 profili telefonów w Chromium, ok. 710 testów), raport Playwright (zawsze; artefakt `playwright-report`) i `test-results` + `firestore-debug.log` przy błędzie (artefakt `test-results`). Przebieg trwał wtedy ok. 20 minut, a 2026-12-23 już ok. 43 (niżej).

**Uwaga o czasie testów (2026-12-24, na prośbę właściciela).** Testy na GitHubie zbliżały się do limitu czasu: przebiegi z przychodnią „Anty-Bul” (ok. 1170 testów przeglądarkowych) trwały 39 i 43 minuty przy limicie 50 minut. Każda większa funkcja dokłada testy — po przekroczeniu limitu GitHub przerywa przebieg i `main` robi się czerwony **z samego braku czasu**, choć żaden test nie znalazł błędu. Dlatego:

- razem z pakietem nowych plansz Sowich Ogrodów limit (`timeout-minutes` w `.github/workflows/js-check.yml`) wrócił z 50 do **75 minut**;
- po każdym większym etapie sprawdzamy, ile trwał przebieg na GitHubie. Gdy przekracza **ok. 60 minut** (80% limitu), przy następnym etapie dzielimy testy na równoległe części (np. `playwright test --shard=1/2` i `--shard=2/2` w dwóch zadaniach, każde z własnym emulatorem) zamiast dalej podnosić limit;
- **od 2026-12-30 testy są podzielone:** ok. 1500 testów w jednym zadaniu trwało 66 minut przy limicie 75. Zadanie `quality` robi
  szybkie sprawdzenia (składnia, ESLint, Prettier, HTML, testy jednostkowe; limit 15 minut), a zadanie `browser` biegnie w dwóch
  równoległych częściach (`matrix.part` 1 i 2), każda z własnym emulatorem Firestore, testami reguł i limitem 75 minut. Część wybiera
  zmienna `E2E_SHARD` („1/2”, „2/2”), którą `playwright.config.js` zamienia na `shard`; bez niej (`npm test` na komputerze) idą
  wszystkie testy. Raporty mają numer części: `playwright-report-1`, `test-results-2`. Gdy jedna część przekroczy ok. 60 minut —
  dołożyć trzecią (`part: [1, 2, 3]` i `/3`);
- przebieg przerwany po limicie („The job running on runner … has exceeded the maximum execution time”) to brak czasu, a nie błąd gry — nie naprawiamy go wyłączaniem ani pomijaniem testów.

### Decyzja: bez osobnego wsparcia iOS i Safari

Decyzja właściciela z 2026-11-29: **gry nie trzeba optymalizować pod iOS i przeglądarkę Safari ani przeprowadzać specjalnych testów pod urządzenia Apple**. Skutki:

- testy przeglądarkowe biegną tylko w Chromium (`playwright.config.js`), w CI nie ma zadania `webkit`; w `Analizy/TESTY_NA_TELEFONIE.md` sprawdzenia na iPhonie nie są wymagane;
- nowe funkcje nie dostają obejść tylko dla Safari i iOS;
- dotychczasowy kod związany z iOS i Safari zostaje, bo nie przeszkadza w innych przeglądarkach: prefiksy `-webkit-…` w CSS, `webkitAudioContext` i cichy bufor przy odblokowaniu dźwięku (`shared/engine/audio.js`), blokada `gesturestart` (`shared/engine/input.js`), pola o czcionce ≥ 16 px, instrukcja „Dodaj do ekranu początkowego” dla iPhone'a (`shared/menu/install.js`, `isIos`) i `apple-touch-icon`;
- komentarze w testach przeglądarkowych opisujące dawne kłopoty WebKit w CI (np. nowa karta zamiast przeładowania strony, przewijanie czasu gry krokami) zostają jako wyjaśnienie, skąd taki kształt testu — porządki w ramach audytu A1 (Analiza 8).

### Test uruchomieniowy w przeglądarce

Dawną stronę `tests/smoke.html` (gry w ukrytych ramkach, sprawdzenie `SowieCore` / `SowieIdleGame`) usunięto 2026-10-06 — po E9a nie pasowała do żadnej gry. Jej rolę pełni `tests/e2e/smoke.spec.js` (każda gra startuje po wczytaniu postępu, menu ma 6 kart).

### Tryb debug

Parametr:

```text
?debug=1
```

wyświetla dane diagnostyczne konkretnej gry.

## Firebase / Firestore — stan konfiguracji

### Od 2026-11-23: własny projekt `sowiegry-1e1f9`

SowieGry przeniesiono do własnego projektu Firebase **`sowiegry-1e1f9`** (konto właściciela, aplikacja internetowa
„SowieGry”, darmowy plan Spark). Kroki (2026-11-23): nowy projekt i reguły (właściciel), kopia zapasowa starego
projektu (tylko odczyt, 49 dokumentów), kopia 49 / 49 dokumentów z porównaniem pól 1:1, przełączenie
`config/firebase-config.js` i nowa wersja `sw.js`, test na telefonie. **Plan powrotu:** przywrócić poprzednią wersję
`config/firebase-config.js` (jeden commit) i podnieść wersję `sw.js` — stary projekt jest nietknięty. Stare dane
SowieGry w starym projekcie usuwa sam właściciel (rozdz. „Stałe zasady pracy i decyzje”, zasada 15).

- `config/firebase-config.js` — konfiguracja nowego projektu (komentarz w pliku opisuje przeniesienie).
- **Reguły** (`firestore.rules`, opublikowane przez właściciela w nowym projekcie): reguły SowieGry jak niżej (meta,
  profil, gry z listy `runner`, `jumper`, `sowa3`, `ogrody`, `szklarnia`, `trojki`, historia) **bez reguły ogólnej**
  dla kolekcji drugiej aplikacji — w nowym projekcie wszystko poza SowieGry jest zamknięte (test na emulatorze:
  „kolekcje spoza SowieGry są zamknięte”). **Od 2026-11-29** opublikowana wersja z portfelem Wypluffków
  (`sowiegry_wypluffki/portfel` z podkolekcjami `wypluffki_prosby` i `wypluffki_historia` — Analiza 7b, Załącznik B);
  właściciel wkleił opublikowane reguły i są znak w znak takie jak `firestore.rules`.
- **Dane** skopiowane 1:1 skryptem `scripts/kopia-firestore.mjs` (REST API Firestore z kluczem aplikacji — działa na
  darmowym planie; w źródle tylko odczyt, w celu tylko tworzenie brakujących dokumentów z warunkiem „nie istnieje”,
  porównanie pól po imporcie). Ten sam skrypt robi kopię zapasową w dowolnej chwili (`eksport` → plik JSON z sumą
  kontrolną SHA-256) i wgrywa ją do dowolnego projektu z regułami SowieGry (`import`, `--proba` bez zapisu).
- Stary projekt `rpg-dataslate-relay` jest nietknięty (dane SowieGry jako archiwum, druga aplikacja działa dalej);
  starych danych **nie ruszamy** — właściciel usunie je sam (decyzja z 2026-12-15, zasada 15 w rozdz. „Stałe zasady
  pracy i decyzje”).
- **Od etapu W1 (2026-11-24) `firestore.rules` = reguły z Analizy 7b, Załącznik B** (część „SowieGry” słowo w słowo jak wyżej + część „Wypluffki”: portfel `sowiegry_wypluffki/portfel` — odczyt dla każdego, zapis, gdy `schemaVersion` i `saldo` to liczby całkowite, saldo ≥ 0, bez kasowania; `wypluffki_prosby/{kod}` — odczyt i kasowanie, zapis z całkowitą `kwota`; `wypluffki_historia/{wpis}` — odczyt i kasowanie, zapis z całkowitą `zmiana`). **Właściciel publikuje je w etapie W2** (razem z panelem admina); do tego czasu produkcja nie ma części „Wypluffki” — portfel w produkcji jest niedostępny (odmowa dostępu), a gry działają bez zmian. Opublikowane 2026-11-29 (W2), a 2026-12-02 (F9b) z `"farma"` na liście gier. Test `tests/unit/firestore-rules.test.mjs` pilnuje odcisku SHA-256 opublikowanych reguł.
- `scripts/kopia-firestore.mjs` od W1 kopiuje też portfel i obie jego podkolekcje (`allowedPath`, `readAll`, `summarize` → `portfel`, `wypluffki: { prosby, historia }`); bez dostępu do portfela (403 — przed publikacją reguł) kopia powstaje bez Wypluffków.
- **Budowa `scripts/kopia-firestore.mjs`** (audyt A1m, 2026-12-20 — opis 1:1; od W10 stałe i pomocniki wspólne
  z panelem admina, wczytane z `shared/sowie-cloud.js` przez `createRequire(import.meta.url)`, żeby pliki kopii
  ze skryptu i z panelu były wymienne): stałe `FORMAT` (`BACKUP_FORMAT`, „sowiegry-kopia-firestore”), `VERSION`
  (`BACKUP_VERSION`, 1), `GAME_IDS` (jak wyżej), `BATCH` (`BACKUP_BATCH`, 200 zapisów w jednym `:commit`);
  `allowedPath(path)` (`backupAllowedPath`) — ścieżka pasuje do jednego z wzorców: `sowiegry/meta|profil`, dokument
  gry z `GAME_IDS`, jego `sowiegry_historia/<id>`, `sowiegry_wypluffki/portfel` i jego
  `wypluffki_prosby|wypluffki_historia/<id>`; `sortPaths(paths)` (`sortBackupPaths`) — kolejność zapisu meta → profil
  → gry → historia → portfel → wpisy portfela, w grupie alfabetycznie; `canonical(value)` — kopia z kluczami obiektów
  posortowanymi rekurencyjnie; `checksum(documents)` — SHA-256 (hex, `node:crypto`) z tekstu `backupDigestText`
  = `JSON.stringify(canonical({ ścieżka: fields }))`; `createClient({ project, key, emulator, owner,
fetchImpl })` — adres `https://firestore.googleapis.com` albo `http://<emulator>`, klucz `?key=` tylko poza
  emulatorem, `Authorization: Bearer owner` tylko z emulatorem i `--wlasciciel`; 404 → `null`, inny błąd →
  `Error("Firestore <status>: <message>")` z polem `status`; metody `name`, `relative`, `getDocument`,
  `listDocuments` (strony po 300, `nextPageToken`) i `commit(writes)`; `readAll(client)` — meta, profil, dokumenty
  gier, historia każdej gry z `GAME_IDS` i z bazy, portfel z podkolekcjami (403 → bez portfela) jako
  `{ ścieżka: { fields, updateTime } }`; `summarize(documents)` → `{ dokumenty, meta, profil, gry, historia, portfel,
wypluffki: { prosby, historia } }`; `exportBackup(client, { now })` → `{ format, wersja, utworzono, zrodlo:
{ projekt }, liczby, suma, dokumenty }` (dokumenty w kolejności `sortPaths`); `validateBackup(backup)` → lista
  problemów (zły format, nieznana wersja, brak dokumentów, zła suma kontrolna, brak profilu); `planImport(backup,
existing)` → `{ create, skipped, outside }`; `createWrites(client, backup, paths)` — zapisy `update` z
  `currentDocument: { exists: false }`; `compareDocuments(expected, actual)` → `{ missing, different, extra, same }`
  (pola porównywane po `canonical`); `importBackup(client, backup, { dryRun, log })` — odrzuca złą kopię, liczy plan,
  przy `dryRun` nic nie zapisuje, inaczej zapisuje paczkami po `BATCH` → `{ ...plan, written }`. Wiersz poleceń:
  `options(argv)` (`--proba` i `--wlasciciel` bez wartości, reszta `--nazwa wartość`) i `main(argv)` z poleceniami
  `eksport` (plik `--plik` albo `sowiegry-kopia-RRRR-MM-DD-GG-MM.json`), `import` / `porownaj` (po imporcie
  porównanie i raport; różnice → kod wyjścia 1, poza `--proba`) i `kopiuj` (eksport źródła do pliku, import do celu,
  porównanie); bez polecenia — krótka instrukcja użycia.
- Pamięć Firestore w przeglądarce (IndexedDB) jest osobna dla każdego projektu — telefony po przełączeniu nie mieszają
  danych; `sw.js` dostał nową wersję, żeby od razu pobrać nową konfigurację.

### Do 2026-11-23: projekt `rpg-dataslate-relay` (stan z 2026-09-27)

#### `config/firebase-config.js`

Ustawia globalny obiekt `window.firebaseConfig` (bez `export`, żeby działał także z bibliotekami `firebase-*-compat`) dla projektu Firebase `rpg-dataslate-relay`. Projekt i baza Firestore są **współdzielone z innym projektem właściciela** (kolekcje `audio`, `character_builder`, `dataslate`; projekt ma też Realtime Database z osobnymi regułami, których SowieGry nie dotykają).

Od etapu E1 plik jest ładowany na każdej stronie jako pierwszy skrypt; czyta go wyłącznie `shared/sowie-cloud.js` (Firebase JS SDK 12.19.0, nazwana aplikacja `sowiegry`). Komentarz w pliku opisuje współdzielenie projektu i to, że SowieGry używają tylko kolekcji `sowiegry` (z podkolekcjami `sowiegry_gry` i `sowiegry_historia`). Wartości konfiguracji nie są zmieniane. Kolekcja `sowiegry` powstaje przy pierwszym uruchomieniu wersji E1 na docelowej domenie po wpisaniu hasła (zapis `sowiegry/meta` i `sowiegry/profil`).

#### Reguły Firestore

2026-09-27 właściciel opublikował w konsoli Firebase poniższe reguły (wcześniej obowiązywało `allow read, write: if true` dla całej bazy):

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // 1) Drugi projekt (audio, character_builder, dataslate i każda inna kolekcja):
    //    pełny dostęp jak dotąd, także zapytania collectionGroup.
    //    Wyjątek: trzy kolekcje SowieGry.
    match /{sciezka=**}/{kolekcja}/{dokument} {
      allow read, write: if !(kolekcja in ["sowiegry", "sowiegry_gry", "sowiegry_historia"]);
    }

    // 2) SowieGry
    match /sowiegry/meta {
      allow read: if true;
      allow create, update: if request.resource.data.schemaVersion is int;
      allow delete: if false;
    }

    match /sowiegry/profil {
      allow read: if true;
      allow create, update: if request.resource.data.schemaVersion is int
                            && request.resource.data.size() <= 30;
      allow delete: if false;

      match /sowiegry_gry/{gra} {
        allow read: if true;
        allow create, update, delete: if gra in ["runner", "jumper", "sowa3", "ogrody", "szklarnia"];

        match /sowiegry_historia/{wpis} {
          allow read: if true;
          allow create: if request.resource.data.score is number;
          allow delete: if true;          // przycinanie historii do 50 wpisów
          allow update: if false;
        }
      }
    }
  }
}
```

Zasada działania:

- reguła ogólna daje pełny dostęp do każdego dokumentu, którego kolekcja nie nazywa się `sowiegry`, `sowiegry_gry` ani `sowiegry_historia`. Drugi projekt działa więc jak wcześniej, także przy zapytaniach `collectionGroup`;
- `sowiegry/meta` — odczyt dla wszystkich; zapis tylko z polem `schemaVersion` typu całkowitego; bez kasowania;
- `sowiegry/profil` — jedyny profil gracza; zapis tylko z `schemaVersion` i maksymalnie 30 polami; bez kasowania;
- `sowiegry/profil/sowiegry_gry/{gra}` — tylko identyfikatory `runner`, `jumper`, `sowa3`, `ogrody`, `szklarnia` (stałe, niezależne od nazw gier i folderów);
- `…/sowiegry_historia/{wpis}` — tworzenie tylko z liczbowym `score`, kasowanie dozwolone (przycinanie historii), bez edycji;
- każda inna ścieżka pod `sowiegry` jest odrzucana.

Dodanie nowej gry wymaga dopisania jej identyfikatora do listy w regule `sowiegry_gry/{gra}` i ponownej publikacji reguł (tak było z `trojki` w M5 i z `farma` w F9: od F9a, 2026-12-01, `firestore.rules` = Analiza 8, Załącznik B — reguły z Analizy 7b z `"farma"` dopisaną na końcu listy gier; opublikowane przez właściciela 2026-12-02, po czym `"farma"` trafiło do `GAME_IDS` — F9b). 2026-12-29 właściciel opublikował reguły z `"fiolki"` dla gry Sowie Fiolki (Analiza 16), po czym `"fiolki"` trafiło do `GAME_IDS` (osiem gier). Tego samego dnia właściciel opublikował też reguły z `"pupil"` dla gry Sowi Pupil (Analiza 17); `GAME_IDS` ma odtąd dziewięć gier. Właściciel przewiduje taką rozbudowę w przyszłości; wtedy zostanie też uporządkowany sposób nadawania identyfikatorów (opis: Analiza 1, rozdział 9.2).

Reguły sprawdzono na emulatorze Firestore (26 scenariuszy zgodnych z oczekiwaniem). Kolekcja `sowiegry` jeszcze nie istnieje w bazie; powstanie przy pierwszym uruchomieniu wersji z etapu E1. Kopia reguł jest w pliku `firestore.rules` (etap E0; test `tests/unit/firestore-rules.test.mjs` pilnuje zgodności z Analizą 1). Każda zmiana reguł wymaga edycji `firestore.rules` i ponownej publikacji w konsoli przez właściciela.

## SowieCloud — zapis postępu w Firestore (`shared/sowie-cloud.js`)

Jedyny moduł SowieGry, który rozmawia z Firestore i używa pamięci przeglądarki (`localStorage`, `sessionStorage`). Specyfikacja: dawna Analiza 1 (w historii repozytorium — rozdz. „Dokumentacja planu”). Plik jest zwykłym skryptem (nie modułem ES) opakowanym w IIFE z `"use strict"`. Na końcu:

- w Node (`typeof module === "object"`) eksportuje obiekt z funkcjami i stałymi (`module.exports`) — z tego korzystają testy jednostkowe;
- w przeglądarce uruchamia silnik i ustawia `window.SowieCloud`.

### Stałe

| Stała                                                                   | Wartość                                                                                                                | Znaczenie                                                                                                                                                                                            |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SDK_VERSION`                                                           | `"12.19.0"`                                                                                                            | przypięta wersja Firebase JS SDK (zmiana = świadoma zmiana jednej stałej)                                                                                                                            |
| `SDK_URL`                                                               | `https://www.gstatic.com/firebasejs/12.19.0`                                                                           | CDN, z którego dynamicznie importowane są `firebase-app.js` i `firebase-firestore.js`                                                                                                                |
| `APP_NAME`                                                              | `"sowiegry"`                                                                                                           | nazwana aplikacja Firebase — nie koliduje z domyślną aplikacją innego projektu na tej samej domenie                                                                                                  |
| `HASLO_GRACZA`                                                          | `"huhu"`                                                                                                               | hasło jawne w kodzie (bramka, a nie zabezpieczenie)                                                                                                                                                  |
| `SCHEMA_VERSION`                                                        | `1`                                                                                                                    | pole `schemaVersion` w `meta` i `profil` (wymagane przez reguły jako liczba całkowita)                                                                                                               |
| `DEVICE_KEY`                                                            | `"sowiegry:urzadzenie"`                                                                                                | wpis urządzenia w `localStorage`: `{ unlocked, deviceId }` i od 2026-12-29 `bezPotwierdzenia` (rozdział „Poczekalnia zapisów”) (dawne `cleaned` bez znaczenia); drugi klucz SowieGry to `OUTBOX_KEY` |
| `OUTBOX_KEY`                                                            | `"sowiegry:niewyslane"`                                                                                                | poczekalnia zapisów w `localStorage` (od 2026-12-29): lista paczek, których strona nie zdążyła wysłać (rozdział „Poczekalnia zapisów”)                                                               |
| `OUTBOX_WAIT_MS` / `OUTBOX_FRESH_MS`                                    | 8000 / 600 000                                                                                                         | najdłuższe czekanie na świeże dokumenty z serwera przed dosłaniem; wiek paczki, do którego wolno ją wysłać bez porównania z serwerem                                                                 |
| `CONFIRM_WAIT_MS`                                                       | 3000                                                                                                                   | najdłużej tyle start strony czeka na serwer, gdy poprzednia strona wyszła przed potwierdzeniem rozgrywki                                                                                             |
| `CONFIRM_RETRY_MS`                                                      | 5000                                                                                                                   | przerwa między pytaniami o niepotwierdzoną rozgrywkę, gdy serwer odpowiada błędem (od 2026-12-30)                                                                                                    |
| `DRAFT_KEY`                                                             | `"sowiegry:szkice"`                                                                                                    | szkice niewysłanych zmian otwartych stron w `localStorage` (od 2026-12-30; „Szkice”)                                                                                                                 |
| `DRAFT_GAP_MS` / `DRAFT_WAIT_MS`                                        | 1000 / 1000                                                                                                            | najkrótsza przerwa między szkicami; limit czekania na odpowiedź przeglądarki o blokadach stron                                                                                                       |
| `PAGE_LOCK`                                                             | `"sowiegry:strona:"`                                                                                                   | początek nazwy blokady Web Locks żyjącej strony (dalej jej `pageId`)                                                                                                                                 |
| `FRESH_WAIT_MS` / `FRESH_GAP_MS`                                        | 8000 / 10 000                                                                                                          | najdłużej tyle zapisy strony czekają na świeże dane z serwera po starcie i po powrocie do karty; najkrótsza przerwa między sprawdzeniami (od 2026-12-30)                                             |
| `WRITE_FIELD`                                                           | `"zapisy"`                                                                                                             | pole profilu z numerem ostatniej paczki każdego urządzenia                                                                                                                                           |
| `REFUSED`                                                               | `permission-denied`, `invalid-argument`, `not-found`, `already-exists`, `out-of-range`                                 | kody błędów, po których paczki nie ponawiamy                                                                                                                                                         |
| `MODE_KEY`                                                              | `"sowiegry:tryb-chmury"`                                                                                               | klucz `sessionStorage` z wybranym trybem (`{ mode, project }`)                                                                                                                                       |
| `GAME_IDS`                                                              | `runner`, `jumper`, `sowa3`, `ogrody`, `szklarnia`, `trojki` (od M5), `farma` (od F9b, 2026-12-02), `fiolki`, `pupil`  | stałe identyfikatory gier (są w regułach Firestore; ta sama lista w `scripts/kopia-firestore.mjs`)                                                                                                   |
| `EMULATOR`                                                              | `127.0.0.1:8080`, projekt `demo-sowiegry`                                                                              | adres emulatora                                                                                                                                                                                      |
| `PATHS`                                                                 | `sowiegry/meta`, `sowiegry/profil`, `sowiegry/profil/sowiegry_gry/{id}`, `…/{id}/sowiegry_historia`                    | ścieżki dokumentów                                                                                                                                                                                   |
| `DELAYS`                                                                | profil 30 s, ustawienia 1 s, dokument gry 1 s, gra idle 30 s, ważna akcja w grze idle 2 s                              | opóźnienia zapisów                                                                                                                                                                                   |
| `TOP_LIMIT` / `HISTORY_LIMIT` / `HISTORY_TRIM_AT`                       | 10 / 50 / 60                                                                                                           | top 10; historia przycinana do 50, gdy licznik przekroczy 60                                                                                                                                         |
| `DAILY_DAYS` / `AWARD_DAYS`                                             | 30 / 30                                                                                                                | ile dni trzymamy rekordy dnia i nagrody dzienne Akademii                                                                                                                                             |
| `PROFILE_COUNTERS`                                                      | `stats.leaves`, `stats.nearMisses`, `stats.extraLives`, `stats.finishes`, `records.{id}.runs`                          | liczniki zapisywane wyłącznie przez `increment()`                                                                                                                                                    |
| `GAME_COUNTERS`                                                         | `historyCount`                                                                                                         | licznik wpisów historii w dokumencie gry                                                                                                                                                             |
| `PATHS.wallet`, `walletRequests`, `walletRequest(kod)`, `walletHistory` | `sowiegry_wypluffki/portfel`, `…/portfel/wypluffki_prosby`, `…/wypluffki_prosby/{kod}`, `…/portfel/wypluffki_historia` | od Analizy 7b (W1, 2026-11-24): portfel Wypluffków, prośby o doładowanie, wyciąg z konta                                                                                                             |
| `HASLO_ADMINA`                                                          | `"koziadmin"`                                                                                                          | hasło panelu admina `Admin/` jawne w kodzie (decyzja właściciela 2026-11-24 — jeden gracz i jeden admin, bez zaawansowanych zabezpieczeń); porównanie jak `HASLO_GRACZA` (trim, małe litery)         |
| `WALLET_VERSION`                                                        | `1`                                                                                                                    | `schemaVersion` portfela                                                                                                                                                                             |
| `BANK_LIMITS`                                                           | `maxSaldo` 10 000 000, `maxKwota` 100 000, `maxNotka` 120 znaków, `maxPromo` 90%                                       | granice operacji Sowiego Banku                                                                                                                                                                       |
| `WALLET_CODE`                                                           | `/^HU-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{2}$/`                                                                           | kod prośby o doładowanie (bez 0/O i 1/I) — ten sam wzór co w `shared/meta/wypluffki.js`                                                                                                              |
| `WALLET_ITEM`                                                           | `/^[a-z0-9]+:[a-z0-9-]+$/`                                                                                             | identyfikator rzeczy w dzienniku zakupów (`skorka:zlota`)                                                                                                                                            |

### Znaczniki operacji

Stan w pamięci to zwykły JSON. Operacje specjalne są zapisywane jako obiekty `{ __sowieOp: … }` i dopiero backend zamienia je na operacje Firestore:

- `increment(n)` → `{ __sowieOp: "increment", n }` → `increment(n)` z SDK;
- `serverTime()` → `{ __sowieOp: "serverTime" }` → `serverTimestamp()`;
- `deleteValue()` → `{ __sowieOp: "delete" }` → `deleteField()`.

### Funkcje pomocnicze (czyste)

- `clone(v)` — kopia przez `JSON.parse(JSON.stringify(v))`;
- `isPlainObject(v)` — zwykły obiekt (nie tablica, nie znacznik);
- `sameValue(a, b)` — równość wartości liści (tablice porównywane jako JSON, `NaN` równe `NaN`);
- `normalizePassword(v)` → `String(v ?? "").trim().toLowerCase()`; `checkPassword(v)` porównuje z `HASLO_GRACZA`. Wielkość liter i spacje na początku/końcu są ignorowane, spacja w środku (`"hu hu"`) jest błędem;
- `dayKey(ms)` — data `RRRR-MM-DD` w UTC (tak samo jak w Sowiej Akademii);
- `getPath`, `setPath` — odczyt/zapis po tablicy kluczy (brakujące poziomy tworzone jako `{}`);
- `diff(before, after, isCounter)` — **różnica dwóch stanów jako zagnieżdżony obiekt do zapisu `setDoc(…, { merge: true })`**: zmienione liście mają nową wartość, usunięte klucze znacznik `delete`, tablice idą w całości, nowe obiekty są rozwijane do liści, a ścieżki liczników (`isCounter("a.b.c")`) są pomijane. Brak zmian → `null`. Dzięki temu zapisujemy tylko to, co się zmieniło: dwa urządzenia nie nadpisują sobie nawzajem pól, których nie ruszały (np. rekord zapisuje się tylko przy poprawie — Firestore nie ma operacji „max”);
- `applyPatch(target, patch, nowMs)` — zastosowanie takiego zapisu (głębokie scalanie; `increment` dodaje, `serverTime` wpisuje `nowMs`, `delete` usuwa). Używane przez `MemoryBackend`;
- `insertTop(list, entry, limit = 10)` — wstawia wynik do listy malejąco po `score`, zwraca `{ list, place }` (`place` 1–10 albo `null`);
- `trimDaily(map, today, days = 30)` — zostawia klucze `RRRR-MM-DD` z ostatnich 30 dni (włącznie z dziś);
- `trimAwards(awards, today, days = 30)` — usuwa nagrody `daily:*` i `feature:*` z datą starszą niż 30 dni; `weekly:*`, `trait:*`, `gallery:*` zostają;
- (do zadania 9.5, 2026-11-02, także `STARE_KLUCZE`, `STARE_PREFIKSY`, `isOldKey(key)` i `cleanupOldKeys(storage)` — jednorazowe kasowanie dawnych kluczy SowieGry sprzed zapisu w chmurze; usunięte, dziś SowieGry niczego nie kasuje z `localStorage` i nigdy nie woła `clear()`, bo domena jest współdzielona z innymi stronami);
- `checkAdminPassword(v)` (od W1) — `normalizePassword(v) === HASLO_ADMINA` („KoziAdmin”, „koziadmin”, „ KOZIADMIN ” — tak; „kozi admin” — nie);
- `normalizeWallet(raw)` (od W1) — portfel z bazy → stan w pamięci: `saldo`, `doladowano`, `wydano` jako liczby całkowite ≥ 0 (`Math.floor`, ujemne → 0), `kupione` jako mapa `id → { at, cena }`, `zapasy` (od 2026-12-01) jako mapa `klucz → liczba` (klucze `WALLET_ITEM`, liczby całkowite 0–100 000), `ostatnieDoladowanie` (`{ kwota, notka, kod | null, at }` albo `null`), `ogloszenie` (tekst, domyślnie `""`), `promocja` (`{ procent ≤ 90, do }` albo `null`), `zmieniono`, `schemaVersion` (domyślnie `WALLET_VERSION`); nieznane pola zostają (nic nie ginie);
- poczekalnia zapisów (od 2026-12-29; reguły w rozdziale „Poczekalnia zapisów”): `valuesBefore(base, patch)` — dawne wartości liści, które zmienia `patch` (bez liczników i znaczników czasu); `canonical(v)` — kopia z kluczami w kolejności alfabetycznej; `sameContent(a, b)` — równość treści bez względu na kolejność pól (serwer Firestore oddaje pola obiektów we własnej kolejności); `mergeConflict(path, was, value, is)`, `rebasePatch(patch, before, current)`, `rebaseWrite(op, before, current)` — dopasowanie dawnej zmiany do obecnego dokumentu; `undelivered(entries, marker)` — paczki, które jeszcze nie doszły; `storableEntry(entry)` — postać paczki do `localStorage`;
- `normalizeValue(v)` — zamienia obiekty z `toMillis()` (Timestamp Firestore) na liczby milisekund, rekurencyjnie;
- `randomId("d-")` — identyfikator urządzenia `d-` + 6 znaków `[0-9a-z]` z `crypto.getRandomValues` (niezależnie od `?seed=`, który podmienia `Math.random`);
- `defaultProfile(platform)` — profil domyślny: `schemaVersion: 1`, `name: "Sowa"`, `settings` (`DEFAULT_SETTINGS`), `cosmetics: { unlocked: ["none", "bow"], selected: "none" }`, `missions` (`DEFAULT_MISSIONS`), `stats` (`DEFAULT_STATS`), `academy: { xp: 0, feathers: 0, metrics: {}, daily: null, weekly: null, awards: {} }`, `gallery: { unlocked: ["owl-01"], viewed: [], favorite: null }`, `records: {}`;
- `normalizeProfile(raw, platform)` — uzupełnia wczytany profil wartościami domyślnymi (także każdą misję osobno), dopisuje do `cosmetics.unlocked` stroje z dziennika zakupów Sowiego Butiku (`shop.purchases`, klucze `outfit:<strój>` — uwaga G3), filtruje `cosmetics.unlocked` do znanych kosmetyków, wybrany kosmetyk musi być odblokowany, usuwa znaczniki czasu serwera (`createdAt`, `updatedAt`, `lastSeenAt`).

### Backendy

Wspólny interfejs:

| Metoda                                             | Działanie                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getDoc(path, source)`                             | `source`: `"cache"` (tylko pamięć podręczna IndexedDB), `"server"` (tylko serwer), `"default"`; zwraca obiekt albo `null` (brak dokumentu); błąd = brak danych (np. offline bez cache)                                                                                                                                                                                                                                                                                                             |
| `commit(ops)`                                      | jeden zapis zbiorczy (`writeBatch`); `ops`: `{ type: "set", path, data }` (zawsze `merge: true`), `{ type: "add", collection, data }` (dokument z automatycznym id), `{ type: "delete", path }`                                                                                                                                                                                                                                                                                                    |
| `query(collection, { orderBy, direction, limit })` | lista `{ id, path, data }`                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `subscribe(path, listener)`                        | nasłuch dokumentu; `listener(data, { fromCache, pendingWrites })`; zwraca funkcję odpinającą                                                                                                                                                                                                                                                                                                                                                                                                       |
| `transact(paths, compute)` (od W1)                 | transakcja Sowiego Banku: odczyt dokumentów `paths` (lista ścieżek), `compute(dokumenty)` (czysta funkcja, `null` = brak dokumentu) zwraca `{ ops, result }`, `ops` w formacie `commit` zapisuje się razem albo wcale; zwraca `result`. Firestore: `runTransaction(db, …)` (tylko z siecią; przy konflikcie SDK powtarza `compute`), `set` z `merge: true`, `add` jako `doc(collection(…))`. `MemoryBackend`: transakcje po kolei w łańcuchu obietnic (`txChain`), odczyt `getDoc`, zapis `commit` |

**`MemoryBackend`** (klasa): dokumenty w `Map` ścieżka → obiekt, `commits` (lista wszystkich zapisów — do testów), `writesTo(path)` (liczba zapisów zbiorczych dotykających dokumentu). `add` nadaje id `m-000001`, `m-000002`… Po `commit` powiadamia nasłuchujących dotkniętych dokumentów (`fromCache: false`, `pendingWrites: false`). Używany w testach (`?cloud=memory`), przy awarii CDN i w testach jednostkowych. Dane giną po przeładowaniu strony.

**`createFirestoreBackend({ config, emulator, sdkUrl })`**: równoległy `import()` `firebase-app.js` i `firebase-firestore.js`; aplikacja `getApps().find(name === "sowiegry") || initializeApp(config, "sowiegry")`; `initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }), ignoreUndefinedProperties: true })` — trwały cache w IndexedDB, wiele kart; przy emulatorze `connectFirestoreEmulator(db, host, port)`. Dane odczytywane z `serverTimestamps: "estimate"` i przepuszczane przez `normalizeValue`. `getDoc` używa `getDocFromCache` / `getDocFromServer` / `getDoc`. Zapisy offline trafiają najpierw do IndexedDB i są wysyłane, gdy wróci sieć (także przy następnym otwarciu strony). `saved()` (od 2026-12-29) — odczyt `getDocFromCache` dokumentu `sowiegry/meta`: SDK wykonuje operacje po kolei, więc udany odczyt (`true`) znaczy, że wcześniejsze zapisy są już bezpieczne w IndexedDB; błąd → `false`. `settled()` (od 2026-12-29) — `waitForPendingWrites`: koniec, gdy serwer rozliczył (przyjął albo odrzucił) wszystkie zapisy z kolejki SDK. Od W10 zaplecze ma też `serverSnapshots: true` i `raw: createRestRaw({ projectId, apiKey, emulator })`, a `MemoryBackend` — `raw = memoryRaw(this)` (surowy dostęp do kopii zapasowej, rozdział „Kopia zapasowa i przywracanie — `SowieCloud.backup`”).

### Silnik: `createCloud(options)`

Opcje: `platform` (stałe z `SowiePlatform`), `storage` (`localStorage`), `connect()` (Promise backendu), `gameId` (gra bieżącej strony albo `null`), `gameKinds` (`id → "arcade" | "idle"`), `now`, `timers` (`setTimeout`/`clearTimeout` — w testach zegar symulowany), `onLock()` (po wylogowaniu; w przeglądarce przeładowanie strony), `reload()` (wczytanie nowszego stanu z innego urządzenia), `isOnline()`, `logError`, od 2026-12-30 `locks` (`navigator.locks` albo `null` — wtedy bez szkiców) i `whenIdle(fn)` (`requestIdleCallback`; domyślnie `fn()` od razu).

**Przy utworzeniu (synchronicznie):** odczyt `sowiegry:urzadzenie` i zapis (uzupełnienie) klucza urządzenia `{ unlocked, deviceId }` — pozostałe pola wpisu (np. dawne `cleaned`) zostają; nic innego w `localStorage` nie jest ruszane (do zadania 9.5 tutaj odbywało się jednorazowe kasowanie dawnych kluczy). Następnie start asynchroniczny:

1. urządzenie nie jest odblokowane → status `"haslo"` i czekanie na `unlock()`;
2. status `"laczenie"`, `await connect()`; błąd → `MemoryBackend` i `offlineReason() === "sdk"` (pasek „Tryb offline”);
   Zaraz potem paczki z poczekalni zostawione przez poprzednie strony (`waiting = storedEntries()`), blokada tej strony
   i szkice stron, które zginęły (`openDrafts()`, od 2026-12-30), oraz `watchRestore()`;
3. `sowiegry/meta`: odczyt (najpierw cache, potem serwer); dokument nie istnieje → zapis `{ schemaVersion: 1, createdAt: serverTimestamp, games: [5 identyfikatorów] }` (tak powstaje kolekcja `sowiegry`);
4. `sowiegry/profil`: odczyt (cache, potem serwer). Istnieje → skreślenie paczek, które już doszły (`dropDelivered`), dołożenie czekających (`withWaiting` — zmiana z poprzedniej strony jest widoczna od razu) i `normalizeProfile`. Nie istnieje → profil domyślny + `createdAt`, `updatedAt`, `lastSeenAt` = `serverTimestamp` (w tym samym zapisie zbiorczym co `meta`). Nie da się odczytać (offline i brak cache) → profil tylko w pamięci, bez zapisów, `offlineReason() === "profil"` — nigdy nie tworzymy profilu „na ślepo”, bo nadpisałby prawdziwy postęp;
5. dokument bieżącej gry `sowiegry_gry/{gameId}` (cache, potem serwer; też z dołożonymi paczkami z poczekalni). Profil i dokument gry z listy `bezPotwierdzenia` urządzenia — najpierw z serwera (rozdział „Poczekalnia zapisów”, „Rozgrywka bez potwierdzenia”);
6. rusza sprawdzanie niepotwierdzonych rozgrywek (`confirmRuns`, od 2026-12-30) i dosyłanie poczekalni (`startDelivery`), `ready` rozwiązany, status `online` / `offline`; wykonanie zadań odłożonych przed startem (`updateProfile`, `increment`, `submitRun`, `saveGameState`, `updateGame` wywołane przed `ready` są kolejkowane i stosowane do **wczytanego** profilu, a nie do wartości domyślnych);
7. profil albo (od 2026-12-30) dokument gry zręcznościowej wczytany z cache → w tle odczyt z serwera (`refreshFromServer`: `refreshProfileFromServer` i `refreshGameFromServer`, po ewentualnym dosłaniu poczekalni; rozdział „Poczekalnia zapisów”, „Granie na zmianę na dwóch urządzeniach”). Od poprawki uwagi G3 odpowiedź jest **pomijana**, gdy w czasie zapytania strona wysłała zapis profilu (`profileWrites` — licznik zapisów profilu z `buildEntry`) albo zapis profilu wysłany wcześniej jeszcze się nie zakończył (`profileSettled` — licznik zakończonych, z `commitNow`): na wolnej sieci odpowiedź pokazywała stan sprzed zakupu w Sowim Butiku i cofała go na ekranie (zakup, wybrany gatunek i piórka). Po takim pominięciu strona czeka na koniec zapisów i pyta jeszcze raz (razem najwyżej 3 razy). Świeży profil przyjmuje `adoptProfile(fresh)`:
   - w bazie nie ma nic nowego (porównanie ze stanem bazowym bez pola `zapisy` i bez znaczników czasu, brak zerowego licznika to nie zmiana — zwykły przypadek gry na jednym telefonie) → nic się nie dzieje, moduły nie są powiadamiane;
   - jest coś nowego → stanem bazowym zostaje profil z bazy, a zmiany strony jeszcze niezapisane (`diff` + oczekujące `increment`) są na niego nakładane przez `rebasePatch`; potem wywoływani są odbiorcy `onProfileReload` (Akademia, Galeria, Butik i Dziupla przeładowują wtedy swój stan). Do 2026-12-29 każda niezapisana zmiana blokowała odświeżenie, a Akademia dopisuje odwiedziny zaraz po otwarciu strony — więc na drugim telefonie strona zostawała przy starym profilu i zapisywała go na nowszym postępie;
8. gra idle → `subscribe` dokumentu gry: nowszy `rev` z innym `deviceId` (dane z serwera, bez oczekujących zapisów) → `onConflict({ gameId, rev, decide })`; `decide(true)` przeładowuje stronę (wczytanie nowszego stanu), `decide(false)` przyjmuje `rev` zdalny, więc następny zapis nadpisuje tamten stan. **Od M5** gra może zamiast okna sama łączyć zapisy: gdy zarejestrowała `setMergeHandler(gameId, fn)` (Sowie Trójki; od F9 Sowia Farma — własne okno „Nowszy postęp z innego telefonu” z numerem dnia), SowieCloud przyjmuje `rev` zdalny (`adopt()`: `rev` w dokumencie w pamięci i w stanie bazowym, żeby następny zapis tej strony go przewyższył) i woła `fn(kopia dokumentu)` (błąd w `fn` — tylko wpis w konsoli); `onConflict` nie jest wtedy wołane. `setMergeHandler(gameId, null)` wyłącza łączenie.

**Kolejka zapisów.** Zmiany trafiają do pamięci od razu (odczyty są synchroniczne), a `schedule(delay)` ustawia jeden wspólny zegar na `min(obecny termin, teraz + delay)` — kolejne wywołania nie odsuwają zapisu (dlatego gra idle zapisująca co 5 s robi najwyżej 1 zapis na 30 s, czyli ≤ 120 na godzinę). `flush()` czeka na `restoreGate`, od 2026-12-30 na `confirmGate`, na koniec dosyłania poczekalni (zmiany z poprzedniej strony idą pierwsze) i na `freshGate` (świeże dane z serwera, najwyżej `FRESH_WAIT_MS`), potem `buildEntry()` buduje paczkę `{ id, at, kopia, baza, ops, przed }`, a `commitNow(ops, entry)` wysyła jej operacje jednym `commit`:

- profil: `diff(stan bazowy, profil, liczniki)` + oczekujące `increment` + `schemaVersion: 1`, `updatedAt` i `lastSeenAt` = `serverTimestamp`;
- każdy dokument gry: `diff` + `increment` + `updatedAt`; gdy zmieniło się `state` — także `savedAt` = `serverTimestamp`;
- odłożone operacje historii (`add`, `delete`).

**Bramka zapisu (Analiza 5, rozdz. 13.1a — praca na produkcji).** Do `commit` trafiają tylko dokumenty gier z listy `GAME_IDS` (te są w opublikowanych regułach Firestore): dokument gry spoza listy (np. nowa gra w podglądzie — tak było z **Sowimi Trójkami**, `trojki`, do M5, i z **Sowią Farmą**, `farma`, od F9a do F9b — 2026-12-01/02) zostaje w pamięci strony — `buildEntry` przepisuje go do stanu bazowego i czyści jego oczekujące `increment` — a odłożone operacje historii pod ścieżką `sowiegry/profil/sowiegry_gry/<gra>/…` gry spoza listy są odrzucane (`allowedGamePath`, wyrażenie `GAME_PATH`). Bez bramki jedna operacja odrzucona przez reguły zablokowałaby cały `writeBatch` — także zapis profilu i innych gier. Nową grę dopisuje się do `GAME_IDS` dopiero po wklejeniu nowych reguł przez właściciela (Analiza 5, Załącznik B; Sowie Trójki — 2026-11-23, reguły projektu `sowiegry-1e1f9` z `Analizy/PRZENIESIENIE_FIRESTORE.md`, rozdz. 3). Test: „bramka zapisu: gra spoza GAME_IDS…” w `tests/unit/sowie-cloud.test.mjs`.

Po zbudowaniu stan bazowy = kopia stanu w pamięci. Podczas zapisu status `"zapisywanie"`, po błędzie `"blad"` i `console.error`. `flush()` przed startem czeka na `ready`; zwracana obietnica rozwiązuje się, gdy dotrą do bazy **wszystkie** zapisy — także wysłane wcześniej (np. przez `submitRun`), a offline dopiero po powrocie sieci (dlatego zdarzenia `visibilitychange` jej nie czekają, a `lock()` czeka najwyżej 1,5 s).

**Status** (`status()`, `onStatus(listener)` — słuchacz wywoływany od razu z bieżącą wartością): `"haslo"`, `"laczenie"`, `"online"` (Firestore, profil znany, `navigator.onLine`), `"offline"` (pamięć, profil nieznany albo brak sieci), `"zapisywanie"`, `"blad"`.

#### Poczekalnia zapisów (uwaga K15, 2026-12-29)

**Po co.** Zmiana zrobiona tuż przed wyjściem ze strony potrafiła przepaść. Po każdym przejściu między stronami pierwszy
zapis czeka na `restoreGate` (zwykle 4–5 s, najwyżej `RESTORE_WAIT_MS`), a zapis zaczęty dopiero w `pagehide` nie dochodzi
do bazy, bo SDK zamyka wtedy swoją bazę IndexedDB. `localStorage` zapisuje się od razu, więc niewysłane zmiany czekają
w telefonie, a następna strona SowieGry pokazuje je od razu i dosyła. Działa tylko z Firestore (`outboxWorks()`:
`backend.kind === "firestore"` i `saved`) — nie w pamięci, w demo ani po awarii SDK. Reguły Firestore bez zmian.

**Paczka** (`buildEntry`): `id` = `"<pageId>-<numer>"` (`pageId` losowany przy otwarciu strony, `z-…`), `at` — czas,
`kopia` — ostatnie przywrócenie kopii znane urządzeniu, `baza` — id projektu Firestore, `ops` — operacje `commit`,
`przed` — dawne wartości zmienianych pól według ścieżki dokumentu (`valuesBefore`; bez dawnego `state` gry idle),
`strona` = `pageId`, dopisywane przy wysłaniu.

**Kolejki strony:** `sending` (wysłane, niepotwierdzone), `waiting` (czekające na wysłanie), `finished` (numery załatwionych),
`stored` (numery, które są albo były w `localStorage`), `delivery` (trwające dosyłanie albo `null`), od 2026-12-30 także
`confirmGate` (czekanie na potwierdzenie rozgrywki albo `null`) i `guessed` (jej dokumenty pokazane z pamięci telefonu).

- `commitNow(ops, entry)` dopisuje do operacji profilu `zapisy[deviceId] = id paczki` — w tym samym zapisie zbiorczym, więc
  numer w profilu mówi na pewno, czy paczka doszła. Paczka jest załatwiona (`finishEntries`), gdy `backend.saved()` zwróci
  `true` albo serwer potwierdzi zapis. Błąd (`returnEntry`): kod z `REFUSED` → paczka odpada, inny → wraca do `waiting`;
- `storeEntries()` zapisuje listę `[wpisy innych stron, sending, waiting]` (każdy przez `storableEntry`: paczka bez zapisu
  profilu nie ma numeru w bazie, więc zostają z niej tylko zmiany, które wolno zapisać dwa razy — bez `increment`, `add`
  i `delete`). Klucza nie usuwa — pusta poczekalnia to `[]`, a bez żadnej niewysłanej zmiany klucz w ogóle nie powstaje;
- `storedEntries()` przy starcie czyta wpisy tej bazy; wpisy sprzed przywrócenia kopii (`kopia` inna niż znana urządzeniu)
  odpadają, wpisy innej bazy zostają nietknięte, uszkodzone są pomijane;
- `dropDelivered(profil)` skreśla paczki, które doszły: tę z numerem z `profil.zapisy[deviceId]` i wcześniejsze z tej samej
  strony (`undelivered`);
- `suspend({ closing })` — strona schodzi z ekranu. Tło: zwykły `flush()`, a niepotwierdzone paczki także do `localStorage`.
  Wyjście (`closing: true`) albo zamknięta `restoreGate`, `confirmGate` lub `freshGate`: niewysłane zmiany jako nowa
  paczka tylko do poczekalni. Gdy poczekalnia się zapisała, szkic strony znika (`clearDraft`). Poza Firestore — sam
  `flush()`. `resume()` — strona wraca na ekran albo wraca sieć: `startDelivery()`, a od 2026-12-30 potem
  `refreshFromServer` („Granie na zmianę na dwóch urządzeniach”);
- `startDelivery()` → `deliver()` (jedno naraz, po `restoreGate` i `confirmGate`): `currentDocs` pobiera z serwera meta, profil i dokumenty
  z paczek (najdłużej `OUTBOX_WAIT_MS`); nieznane przywrócenie kopii → nic nie wysyła; bez serwera — dokumenty z pamięci
  telefonu i tylko paczki młodsze niż `OUTBOX_FRESH_MS` i bez pola `niepewna`, reszta czeka. Każda paczka idzie po `rebaseWrite`, po kolei,
  osobnym `commitNow`; na koniec strona przyjmuje świeży profil (`adoptProfile`).

**Szkice** (od 2026-12-30). Zmiana profilu czeka na wysłanie do 30 s, a do poczekalni trafiała dopiero przy
`visibilitychange` / `pagehide`. Mocno zajęta przeglądarka potrafi zamknąć kartę bez tych zdarzeń (tak samo awaria karty
i brak pamięci) i zmiana sprzed chwili przepadała. Dlatego niewysłane zmiany otwartej strony są od razu w `localStorage`,
pod osobnym kluczem `DRAFT_KEY`: lista paczek, najwyżej jedna na stronę, zawsze cała.

- `noteChange(soon)` — z `schedule`, czyli po każdej zmianie. Zwykła zmiana (strój, zakup, nagroda, stan gry): szkic zaraz
  po bieżącym kodzie gry (mikrozadanie). Licznik (`incrementProfile` → `soon: false`, np. liście w trakcie biegu) i każda
  zmiana wcześniej niż `DRAFT_GAP_MS` po poprzednim szkicu: zegar, a potem wolna chwila między klatkami (`whenIdle` —
  `requestIdleCallback` z limitem 1 s; bez niego od razu). „Zapisz teraz” (`flush`, np. skończona rozgrywka) przy
  zamkniętej bramie — szkic natychmiast, bez przerwy;
- `storeDraft()` — `buildEntry({ take: false })`: podgląd paczki. Zmiany dalej czekają, a numer jest ten, który dostanie
  prawdziwa paczka, więc `dropDelivered` rozpozna szkic, który jednak doszedł. Paczka przechodzi przez `storableEntry`
  jak w poczekalni. Koszt zmierzony na procesorze zwolnionym 6 razy: 5–11 ms przy profilu 25 kB, ok. 16 ms ze stanem
  Farmy 150 kB, najwyżej raz na sekundę; sam licznik nie kosztuje nic w klatce gry;
- `flush()` — paczka trafia do poczekalni w tej samej chwili, w której zaczyna się zapis (znika po `backend.saved()`),
  a szkic jest skreślany (`clearDraft`);
- `openDrafts()` przy starcie: strona bierze blokadę Web Locks `PAGE_LOCK + pageId` i trzyma ją, dopóki żyje (przeglądarka
  zwalnia ją sama, także po awarii karty). Szkice tej bazy, których strona nie ma już blokady (`navigator.locks.query()`),
  przechodzą do poczekalni i idą jak każda czekająca paczka. Szkicu żyjącej strony nikt nie rusza. Szkic sprzed
  przywrócenia kopii odpada, szkic innej bazy zostaje nietknięty;
- pełna pamięć telefonu: szkic zostaje na miejscu dla następnej strony (nigdy w obu miejscach naraz — doszedłby dwa razy),
  a zapisy tej strony idą zwykłą drogą;
- bez Web Locks (`navigator.locks`; stara przeglądarka) szkiców nie ma i wszystko działa jak do 2026-12-29.

Co jeszcze może przepaść: zmiana młodsza niż ok. 1 s (licznik — ok. 2 s), gdy karta ginie bez uprzedzenia tuż po
poprzednim szkicu. Skończona rozgrywka — nie. Gdy naraz zginie cała przeglądarka albo telefon (nie sama karta), może nie
zdążyć zapisać na dysku ostatnich zmian w `localStorage` — na to strona nie ma wpływu.

**Rozgrywka bez potwierdzenia** (`bezPotwierdzenia`). Strona może wyjść w chwili, gdy serwer już zapisał paczkę, ale
potwierdzenie jeszcze nie wróciło. SDK trzyma taką paczkę w IndexedDB i następna strona wysyła ją drugi raz. Paczka
z `submitRun` ma wpis historii, a reguły pozwalają go tylko utworzyć (`allow update: if false`), więc serwer odrzuca całą
powtórkę — i dobrze, bo `increment` nie liczy się dwa razy. SDK cofa jednak wtedy paczkę w pamięci telefonu: profil
i dokument gry są tam starsze niż w bazie. Profil i tak jest odświeżany z serwera zaraz po starcie, ale dokumentu gry
biegowej nic nie odświeżało, więc następna rozgrywka zapisywała top 10 (i zadania biegu) bez poprzedniej. Dlatego:

- `markUnconfirmed(paczka)` (z `commitNow`, przed wysłaniem) — paczka z operacją `add` dopisuje do wpisu urządzenia
  `bezPotwierdzenia: { <ścieżka dokumentu>: <id paczki> }` dla każdej swojej operacji `set` (profil i dokument gry);
- `clearUnconfirmed({ id })` — serwer potwierdził zapis (zwykle po ułamku sekundy). Zapis odrzucony zostaje na liście;
- `readDoc(ścieżka)` — dokument z listy, jest sieć i Firestore: `backend.settled()` (`waitForPendingWrites` — SDK rozliczyło
  całą kolejkę), potem odczyt z serwera i `clearUnconfirmed({ path })`. Razem najdłużej `CONFIRM_WAIT_MS` = 3 s
  (`withLimit`); bez odpowiedzi — `serverSlow = true` (ta strona już nie czeka ze startem) i zwykły odczyt z pamięci,
  a ścieżka trafia do `guessed`. Bez sieci — od razu z pamięci. Gdy lista jest pusta (zwykły przypadek), start się nie
  zmienia;
- `confirmRuns()` → `askServer(gate)` (od 2026-12-30; po starcie i po wczytaniu dokumentu gry, tylko ze szkicami): dla
  wszystkich ścieżek z listy `backend.settled()`, potem odczyt z serwera (poprawia też pamięć telefonu) i skreślenie, jeśli
  numer paczki się nie zmienił. Zwykle robi to w tle już Dziupla, więc gra zaczyna od dobrych danych;
- `confirmGate` (od 2026-12-30): strona pokazała dokumenty z pamięci (`guessed`), bo serwer się spóźnia. Gra działa, ale
  `flush` i `startDelivery` czekają, aż serwer odpowie (błąd — następna próba po `CONFIRM_RETRY_MS`); zmiany są tymczasem
  w szkicu. Potem `adoptConfirmed`: profil przez `adoptProfile`, dokument gry przez `adoptGame` — świeży dokument z bazy
  z dołożonymi zmianami strony (`rebaseWrite`: listy top 10 się łączą, liczniki się dodają; obiekt dokumentu zostaje ten
  sam). Do 2026-12-29 rozgrywka skończona przed odpowiedzią zapisywała starszą listę i jeden wynik wypadał z top 10;
- `niepewna: true` w paczce — zbudowana przy zamkniętej `confirmGate`; gdy strona wyjdzie, następna wyśle ją dopiero po
  porównaniu z serwerem. Pełna pamięć telefonu (zmiany nie mają gdzie czekać) otwiera `confirmGate` i `freshGate`
  (`stopWaiting()`).

**Granie na zmianę na dwóch urządzeniach** (od 2026-12-30). Lista top 10 idzie do bazy w całości, a `best…`
i `academy.xp` jako gotowe wartości. Strona, która zna tylko stare dane, kasowała więc postęp z drugiego urządzenia. Były
dwa takie przypadki: start gry zręcznościowej z pamięci telefonu (jej dokumentu nic nie odświeżało — ginęły wyniki z top 10) i karta zostawiona w tle (po powrocie strona niczego nie sprawdzała — ginęły też rekord i doświadczenie Akademii). Gry
idle chroni nasłuch dokumentu (`rev`). Teraz:

- `refreshFromServer(after, { profileToo })` — odczyt z serwera profilu (`refreshProfileFromServer`) i dokumentów gier
  zręcznościowych wczytanych na stronie (`arcadeGames()`: `gameKinds[id] === "arcade"`), po dosłaniu poczekalni
  (`after`). Wołają go start strony (profil albo dokument gry był z pamięci telefonu) i `resume()` — nie częściej niż co
  `FRESH_GAP_MS` (`freshAt`), tylko z siecią i z Firestore;
- `freshGate` — zamknięta, dopóki nie przyjdą odpowiedzi, najdłużej `FRESH_WAIT_MS`. Gra działa normalnie, ale `flush`
  czeka, a zmiany są tymczasem w szkicu; `suspend` odkłada je do poczekalni, a stamtąd i tak idą po porównaniu z bazą.
  Bez szkiców (bez Web Locks) i bez sieci strona nie czeka;
- `refreshGameFromServer(gameId)` → `askGame` (jeden odczyt naraz, `refreshing`) — odpowiedź pobrana w czasie zapisu
  strony (`commitCount`, `pendingCommits`) się nie liczy: po zapisie pyta jeszcze raz, razem najwyżej 3 razy. Dobrą
  odpowiedź z dołożonymi paczkami z poczekalni przyjmuje `adoptGame` (listy się łączą, ten sam obiekt dokumentu) i woła
  odbiorców `onGameReload`. Gdy w bazie nie ma nic nowego (zwykle: jedno urządzenie), nic się nie dzieje;
- `topRuns(…, { fresh: true })` — okno „Rekordy” najpierw pokazuje listę z telefonu, a w tle pobiera ją z serwera (najdłużej
  `CONFIRM_WAIT_MS`, nie częściej niż co `FRESH_GAP_MS` na grę — `freshGames`) i podmienia, jeśli jest inna.

**Czego to nie obejmuje.** (1) Rozgrywka bez sieci albo gdy serwer milczy dłużej niż `FRESH_WAIT_MS`, a w międzyczasie
grało inne urządzenie: strona zapisuje to, co zna, więc top 10, rekord, doświadczenie albo zadania biegu z tamtego
urządzenia mogą się cofnąć (historia i licznik rozgrywek zostają). (2) Paczka z samymi licznikami, bez rozgrywki: gdy
potwierdzenie zginie razem ze stroną, SDK wysyła ją drugi raz, a serwer nie ma jak odmówić, więc np. liście mogą policzyć
się dwa razy. (3) Paczka starsza niż `OUTBOX_FRESH_MS` dosyłana po dłuższej grze bez sieci: strona bez sieci pokazuje ją już
w profilu i zapisuje razem ze swoimi zmianami, a po powrocie sieci paczka idzie jeszcze raz — doświadczenie i piórka z niej
mogą się policzyć dwa razy (na korzyść gracza).

**Dopasowanie do obecnego dokumentu** (`rebaseWrite` / `rebasePatch`) — ważne, gdy w międzyczasie grał inny telefon:

| Pole                                                      | Co się dzieje                                                                                 |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| w bazie bez zmian od tamtej pory (`sameContent`)          | zapis jak w paczce                                                                            |
| `increment`, znaczniki czasu                              | zawsze zostają (sumują się same)                                                              |
| `academy.xp`, `academy.feathers`                          | baza + przyrost z paczki (nie mniej niż 0)                                                    |
| `best…` (rekordy), `dailyBest.<dzień>`                    | większa z wartości                                                                            |
| `top10.*`                                                 | listy połączone (`insertTop`, bez powtórek `at` + `score`)                                    |
| `….unlocked`, `….owned`, `….viewed`                       | suma obu list                                                                                 |
| stan gry idle (`IDLE_FIELDS`: `state`, `rev`, `savedAt`…) | w całości, gdy `rev` w bazie jest taki, od jakiego strona zaczynała; inaczej w całości odpada |
| każde inne pole zmienione w bazie                         | zostaje wartość z bazy                                                                        |

### Publiczne API `window.SowieCloud`

| Funkcja                                                            | Opis                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ready`                                                            | Promise: hasło podane, profil (i dokument bieżącej gry) wczytany                                                                                                                                                                              |
| `isReady()`                                                        | czy `ready` już się rozwiązał (gry sprawdzają to przed startem rozgrywki)                                                                                                                                                                     |
| `status()`, `onStatus(fn)`                                         | stan połączenia (jw.)                                                                                                                                                                                                                         |
| `isUnlocked()`                                                     | czy urządzenie ma zapamiętane odblokowanie                                                                                                                                                                                                    |
| `unlock(haslo)`                                                    | `true`/`false`; przy `true` zapisuje `unlocked: true` i łączy z bazą                                                                                                                                                                          |
| `lock()`                                                           | „Wyloguj to urządzenie”: `flush()` (max 1,5 s), `unlocked: false`, przeładowanie strony                                                                                                                                                       |
| `profile()`                                                        | profil w pamięci (tylko do odczytu — zmiany przez `updateProfile`)                                                                                                                                                                            |
| `updateProfile(mutator, { delayMs = 30 000 })`                     | `mutator(profil)` zmienia pola; zapis odroczony (ustawienia i kosmetyki: 1000 ms)                                                                                                                                                             |
| `increment(ścieżka, n)`                                            | licznik profilu (np. `"stats.leaves"`) — pamięć + `increment(n)` w Firestore                                                                                                                                                                  |
| `records(gameId, poziom, tryb?)`                                   | rekordy z pamięci, np. `{ bestScore, bestDistance }` (klucz `recordKey(poziom, tryb)`); bez poziomu — cały `profil.records[gameId]`                                                                                                           |
| `submitRun(gameId, wynik)`                                         | koniec rozgrywki (niżej); zwraca `{ newRecord, place, best }` albo `null` przed startem                                                                                                                                                       |
| `topRuns(gameId, poziom, tryb?, { fresh })`                        | Promise: top 10 z dokumentu gry (`top10[recordKey(poziom, tryb)]`); `fresh: true` — najpierw sprawdza dokument na serwerze (od 2026-12-30)                                                                                                    |
| `history(gameId, limit = 10)`                                      | Promise: ostatnie rozgrywki (`orderBy("at", "desc")`)                                                                                                                                                                                         |
| `game(gameId)`                                                     | dokument gry w pamięci (np. `difficulty`, `finishSeen`, `dailyBest`, `daily`)                                                                                                                                                                 |
| `loadGame(gameId)`                                                 | Promise: dokument gry (wczytuje, jeśli to nie gra bieżącej strony)                                                                                                                                                                            |
| `updateGame(gameId, mutator \| obiekt, { delayMs = 1000 })`        | zmiana pól dokumentu gry (poziom trudności, `finishSeen`, kontrakty dnia)                                                                                                                                                                     |
| `loadGameState(gameId)`                                            | Promise: stan gry idle (`JSON.parse(state)`) albo `null`                                                                                                                                                                                      |
| `saveGameState(gameId, stan, { immediate, summary, saveVersion })` | zapis stanu gry idle: `state` = JSON, `saveVersion`, `clientSavedAt`, `deviceId`, `rev + 1`; `summary` trafia do dokumentu gry i do `profil.records[gameId]`; opóźnienie 30 s, `immediate: true` — 2 s                                        |
| `flush()`                                                          | natychmiastowe wysłanie kolejki; Promise rozwiązany po potwierdzeniu wszystkich zapisów w drodze                                                                                                                                              |
| `suspend({ closing })`, `resume()`                                 | od 2026-12-29: strona schodzi z ekranu / wraca — poczekalnia zapisów (wołają je zdarzenia przeglądarki, gry nie muszą)                                                                                                                        |
| `onConflict(fn)`, `onProfileReload(fn)`                            | pytanie o nowszy stan gry idle; ponowne wczytanie profilu z serwera                                                                                                                                                                           |
| `onGameReload(fn)`                                                 | od 2026-12-30: `fn(gameId, dokument)`, gdy dokument gry zręcznościowej podmienił nowszy z serwera (gra na innym urządzeniu); zwraca funkcję odłączenia                                                                                        |
| `savesGame(gameId)`                                                | od F9a: czy stan gry trafia do bazy (`GAME_IDS.includes(gameId)` — ta sama lista co w regułach); Sowia Farma — od F9b (2026-12-02) prawda; Dziupla podaje Butikowi tylko takie gry (`requires` w katalogu Wypluffków)                         |
| `setMergeHandler(gameId, fn)`                                      | od M5: gra łączy nowszy zapis z innego urządzenia sama (`fn(dokument)`) zamiast `onConflict`; `fn = null` wyłącza                                                                                                                             |
| `offlineReason()`                                                  | `null`, `"sdk"` albo `"profil"`                                                                                                                                                                                                               |
| `backendKind()`, `mode()`, `gameId()`, `deviceId()`                | informacje diagnostyczne (tryb: `memory` / `emulator` / `firestore`)                                                                                                                                                                          |
| `devicePrefs()`, `setDevicePrefs(zmiany)`                          | ustawienia **tego urządzenia** (od Analizy 6: `quality` — tryb i poziom automatu płynności; od 2026-12-31 `qualityGames` — własny poziom Sowich Torów) we wpisie urządzenia `sowiegry:urzadzenie` w `localStorage` (pole `prefs`, kopia; `setDevicePrefs` scala zmiany); nigdy nie trafiają do Firestore |
| `bank` (od W1)                                                     | Sowi Bank — portfel Wypluffków i operacje panelu admina (rozdział niżej)                                                                                                                                                                      |
| `helpers`                                                          | `{ trimAwards, trimDaily, dayKey, recordKey }` — przycinanie nagród i rekordów dnia (używa Sowia Akademia), klucz rekordów                                                                                                                    |

**`submitRun(gameId, { score, distance?, height?, leaves?, durationMs?, difficulty = "arcade", mode?, daily?, seed? })`** — jeden zapis zbiorczy na rozgrywkę. Klucz rekordów `recordKey(poziom, tryb)`: bez trybu albo `"kampania"` — sam poziom (np. `arcade`, jak dotąd), inny tryb — `"<tryb>-<poziom>"` (np. `nieskonczony-arcade`, Sowie Tory od E5d2); wpis z trybem ma pole `mode`:

- `profil.records[gameId]`: `runs` +1 (`increment`, wspólne dla trybów), `lastPlayedAt`, w `[klucz]` pola `bestScore`, `bestDistance`, `bestHeight` — tylko przy poprawie;
- dokument gry: `top10[klucz]` (`insertTop`), przy `daily: true` `dailyBest[RRRR-MM-DD]` = max wartości metryki dnia gry (`GAME_REGISTRY[].dailyMetric`: Runner — dystans, Jumper — wysokość, Sowie Tory — wynik), przycięte do 30 dni; `historyCount` +1;
- nowy wpis `sowiegry_historia`: `{ score, distance?, height?, leaves?, durationMs?, difficulty, daily, seed, at: serverTimestamp }`;
- gdy `historyCount > 60`, najstarsze wpisy ponad 50 są kasowane (`query(orderBy("at","asc"), limit(nadmiar))` + `delete`, `historyCount` −n). Nie używamy polityk TTL, bo działają na grupę kolekcji w całej (współdzielonej) bazie.

### Sowi Bank — `SowieCloud.bank` (Analiza 7b, etap W1)

Portfel udawanej waluty premium **Wypluffki** (`sowiegry_wypluffki/portfel`). Gra tylko wydaje, saldo zmienia admin
w panelu `Admin/` (hasło „KoziAdmin”). Operacje na saldzie są **transakcjami** (`backend.transact`) i wymagają sieci;
prośba o doładowanie to zwykły zapis (`commitNow`, bez sieci czeka w kolejce SDK). Wyniki operacji: `{ ok: true, … }`
albo `{ ok: false, reason }`.

| Funkcja                                          | Opis                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `wallet()`, `known()`                            | ostatni znany portfel (`normalizeWallet`, kopia) albo `null` (brak portfela); `known()` — czy portfel już odczytano (przed publikacją reguł z portfelem — `false`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `load({ fresh })`                                | Promise: jednorazowy odczyt (`readDoc` — najpierw pamięć telefonu, potem serwer). `fresh: true` (od 2026-12-01) — najpierw serwer (`backend.getDoc(…, "server")`), bez sieci jak zwykle: strona bez nasłuchu portfela (gra po transakcji zapasu) nie dostaje z pamięci telefonu stanu sprzed transakcji (transakcja nie odświeża pamięci telefonu — robi to dopiero nasłuch)                                                                                                                                                                                                                                                              |
| `onWallet(fn)`                                   | nasłuch: `fn(portfel \| null)` od razu (gdy znany) i przy każdej zmianie (`backend.subscribe`, uruchamiany przy pierwszym odbiorcy po `ready`, z jednorazowym `load()`); migawka z pamięci telefonu bez danych jest pomijana; zwraca funkcję odpinającą                                                                                                                                                                                                                                                                                                                                                                                   |
| `available()`                                    | `"laczenie"` (przed `ready`), `"offline"` (bez sieci, awaria SDK — `offlineReason() === "sdk"` — albo backend bez `transact`), `"online"`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `buy({ id, price })`                             | zakup gracza: `id` zgodne z `WALLET_ITEM`, cena 1–100 000 (cenę liczy `shared/meta/wypluffki.js`); transakcja: brak portfela → `"brak-portfela"`, rzecz w `kupione` → `"owned"`, za mało → `"saldo"`; zapis `saldo − cena`, `wydano + cena`, `kupione[id] = { at: serverTimestamp, cena }`, `zmieniono`, wpis historii `{ zmiana: −cena, saldoPo, rodzaj: "zakup", kod: id, at }`; wynik `{ ok, saldo, id, cena }`. Bez sieci → `"offline"`, złe dane → `"unknown"`                                                                                                                                                                       |
| `buyStock({ id, price, key, amount, use = 0 })`  | **zakup wielokrotny** (od 2026-12-01, Analiza 7b, rozdz. 12.5): `id` i `key` (klucz zapasu) zgodne z `WALLET_ITEM`, cena 1–100 000, `amount` 1–`BANK_LIMITS.maxZapas` (100 000), `use` 0–`amount`; transakcja: brak portfela → `"brak-portfela"`, za mało → `"saldo"`; **bez sprawdzania `kupione`** i bez wpisu do `kupione`; zapis `saldo − cena`, `wydano + cena`, `zapasy[key] = min(maxZapas, dotychczas + amount − use)`, `zmieniono`, wpis historii `{ zmiana: −cena, saldoPo, rodzaj: "zakup", kod: id, ilosc: amount, at }`; wynik `{ ok, saldo, id, cena, key, zapas, uzyto }`. Bez sieci → `"offline"`, złe dane → `"unknown"` |
| `useStock({ key, amount })`                      | zużycie sztuk z zapasu (od 2026-12-01): transakcja — brak portfela → `"brak-portfela"`, mniej niż `amount` → `"zapas"`; zapis `zapasy[key] − amount` i `zmieniono` (saldo bez zmian, bez wpisu historii); wynik `{ ok, key, zapas, uzyto }`                                                                                                                                                                                                                                                                                                                                                                                               |
| `stock(key)`                                     | liczba sztuk zapasu w ostatnio znanym portfelu (0 bez portfela)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `requestTopUp({ kod, pakiet, kwota })`           | prośba gracza („Hu-hu w kolejce”): kod `WALLET_CODE`, `pakiet` (tekst ≤ 40 znaków), kwota 1–100 000 → dokument `wypluffki_prosby/{kod}` `{ kod, pakiet, kwota, status: "czeka", at: serverTimestamp }`; wynik od razu `{ ok, kod, pakiet, kwota, at }`                                                                                                                                                                                                                                                                                                                                                                                    |
| `requests(limit = 20)`, `history(limit = 30)`    | Promise: prośby / wpisy historii od najnowszych (`orderBy("at", "desc")`), każdy z `id`; błąd odczytu → `[]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `isAdmin()`, `unlockAdmin(haslo)`, `lockAdmin()` | panel admina: `unlockAdmin` sprawdza `checkAdminPassword`, zapisuje we wpisie urządzenia `admin: true` **i** `unlocked: true` (panel nie pyta o hasło gracza — połączenie z bazą rusza od razu); `lockAdmin` — `admin: false`                                                                                                                                                                                                                                                                                                                                                                                                             |
| `create({ prezent = 0, notka })`                 | admin: założenie portfela (istnieje → `"istnieje"`): `schemaVersion`, `saldo = doladowano = prezent`, `wydano: 0`, `kupione: {}`, `ogloszenie: ""`, `promocja: null`, `ostatnieDoladowanie` (przy prezencie), `utworzono`, `zmieniono`; przy prezencie wpis historii `doladowanie`                                                                                                                                                                                                                                                                                                                                                        |
| `topUp({ kwota, notka, kod, bonus })`            | admin: doładowanie ręczne albo z prośby — prośba musi istnieć (`"brak-prosby"`) i czekać (`"zalatwione"` — **zatwierdzenie tylko raz**, także przy podwójnym stuknięciu); `saldo` i `doladowano` + kwota (saldo ≤ 10 mln), `ostatnieDoladowanie: { kwota, notka, kod, at }` (powiadomienie u gracza), `bonus` — rzeczy z pakietu dopisane do `kupione` z ceną 0 (np. Czapeczka Nowicjusza z Pakietu Startowego), wpis historii `doladowanie`, prośba `{ status: "zatwierdzone", kwotaPrzyznana, notka, zalatwiono }`                                                                                                                      |
| `reject({ kod, notka })`                         | admin: prośba `odrzucone` (`kwotaPrzyznana: 0`) — tylko czekająca                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `correct({ kwota, notka })`                      | admin: korekta — `saldo` i `doladowano` − kwota (za mało → `"saldo"`), wpis `korekta`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `refund({ id, notka })`                          | admin: zwrot — rzecz znika z `kupione` (`deleteField`), `saldo + cena`, `wydano − cena`, wpis `zwrot` (brak rzeczy → `"brak"`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `announce({ ogloszenie, promocja })`             | admin: tekst na górze Butiku (≤ 120 znaków) i promocja `{ procent 1–90, do (ms) }` albo `null` (zła → `"promocja"`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

Bez hasła admina operacje panelu zwracają `"admin"`. Saldo zawsze równa się `doladowano − wydano` (pilnuje
aplikacja — reguły sprawdzają tylko poprawność danych). Notki są przycinane do 120 znaków. Portfel ma od 2026-12-01
pole **`zapasy`** (mapa „klucz zapasu → liczba sztuk”, `normalizeWallet` — klucze `WALLET_ITEM`, liczby całkowite
≥ 0, najwyżej `maxZapas`): zapasy rzeczy kupowanych wiele razy (pierwsze — ruchy do trybu bez końca Sowich Trójek,
`trojki:ruchy`; w W8 — nasiona i narzędzia Sowiej Farmy). Reguły Firestore bez zmian (nowe pole portfela, zapis
z łączeniem).

**Panel admina** (`Admin/`, etap W2) korzysta wyłącznie z `SowieCloud.bank` i (od W10) `SowieCloud.backup` — opis strony, modułu i stylów: `Admin/docs/Documentation.md`, instrukcja dla admina: `Admin/docs/README.md`.

### Sowie Eventy — `SowieCloud.eventy` (od 2026-12-28, Analiza 15)

Sterowanie eventem pisze tylko admin, w `sowiegry/meta`: `eventy: { aktywny: "noir" | null, edycje: { noir: 2 }, od: { noir: czas } }`.
Postęp pisze tylko gracz, w `profil.eventy` (rozdział „Profil”). Reguły Firestore bez zmian. Dokument meta strona czyta
i obserwuje od dawna, więc eventy nie dodają odczytów.

- `normalizeEvents(pole)` → `{ aktywny, edycje, od }`: identyfikator pasuje do `EVENT_ID` (`/^[a-z][a-z0-9-]{0,30}$/`),
  numer edycji to liczba całkowita ≥ 1, `aktywny` musi mieć numer edycji; reszta jest pomijana.
  `lastEventEdition(profil, id)` → najwyższy numer `e<N>` w `profil.eventy.postep.<id>` albo 0.
- Stan strony ustawia `setEvents` w trzech miejscach: `start()` (meta z pamięci telefonu, dopóki nie przyszła migawka
  z serwera), nasłuch `watchRestore()` (migawka z serwera — zmiana w panelu działa na otwartej stronie bez
  odświeżania) i nasłuch bazy w pamięci (`?cloud=memory`).
- `stan()` — kopia sterowania; `aktywny()` → `{ id, edycja }` albo `null`; `onZmiana(fn)` → funkcja odłączenia.
- Tylko zalogowany admin i tylko z internetem (`adminTransaction` na meta i profilu, zapisuje samo pole `eventy` w meta):
  `wlacz(id)` — ostatnia edycja z meta, a gdy jej brak — z postępu gracza, inaczej 1; `powtorz(id)` — największy numer
  z obu miejsc + 1; `wylacz()` — `aktywny: null`, numery zostają. Wynik `{ ok: true, id, edycja }` albo
  `{ ok: false, reason: "admin" | "offline" | "unknown" | "inny-event" | "blad" }`.
- Naraz trwa **jeden event** (uwaga K23, 2026-12-29): gdy w meta `aktywny` jest innym eventem, `wlacz` i `powtorz`
  niczego nie zapisują i zwracają `inny-event` (sprawdzenie w tej samej transakcji, więc działa też przy dwóch otwartych
  panelach). Wcześniej włączenie drugiego po cichu wyłączało pierwszy. Event, który trwa, można włączyć i powtórzyć.
- Podgląd bez bazy: `?cloud=memory&event=noir&wskazowki=3` (zapamiętany w karcie razem z trybem). Baza w pamięci dostaje
  włączony event, a `podglad()` zwraca `{ id, wskazowki }` (`wskazowki` — jedna albo dwie cyfry, inaczej `null`). W trybie `firestore`
  i `emulator` oraz w wersji demo podglądu nie ma.

### Kopia zapasowa i przywracanie — `SowieCloud.backup` (W10, 2026-12-20)

Specyfikacja: dawna Analiza 7b, rozdz. 8.3. Kopia to wszystkie dane SowieGry
w jednym pliku JSON, 1:1 z typami pól i znacznikami czasu — w tym samym formacie co `scripts/kopia-firestore.mjs`
(pliki są wymienne; skrypt bierze stałe i pomocniki z `shared/sowie-cloud.js` przez `createRequire`). Reguły
Firestore bez zmian: kasowanie gier, wpisów historii i wpisów portfela było już dozwolone; meta, profilu i portfela
nie da się usunąć, więc przy przywracaniu zostają, gdy kopia ich nie ma.

**Stałe:** `BACKUP_FORMAT` = `"sowiegry-kopia-firestore"`, `BACKUP_VERSION` = 1, `BACKUP_BATCH` = 200 (zapisów w jednym
`:commit`), `RESTORE_FIELD` = `"przywrocenie"` (pole znacznika w `sowiegry/meta`), `RESTORE_WAIT_MS` = 5000 (najdłużej
tyle pierwsze zapisy strony czekają na meta z serwera), `RESTORE_HOLD_MS` = 10 min (znacznik „trwa” starszy niż to
nie blokuje zapisów — np. przywracanie przerwane bez sieci), `BACKUP_PATHS` (wzorce ścieżek: `sowiegry/meta|profil`,
dokument gry z `GAME_IDS`, jego `sowiegry_historia/<id>`, `sowiegry_wypluffki/portfel` i jego
`wypluffki_prosby|wypluffki_historia/<id>`), `BACKUP_KEEP` = meta, profil, portfel.

**Plik kopii:** `{ format, wersja, utworzono (ISO), zrodlo: { projekt }, liczby (summarizeBackup), suma, dokumenty:
{ ścieżka: { fields, updateTime } } }` — `fields` w postaci REST API Firestore (`integerValue` jako tekst,
`doubleValue`, `timestampValue` z milisekundami, `mapValue`, `arrayValue`…), dokumenty w kolejności zapisu.

**Czyste pomocniki** (eksportowane w Node): `backupAllowedPath(path)`; `backupRank(path)` i `sortBackupPaths(paths)`
(meta → profil → gry → historia → portfel → wpisy portfela, w grupie alfabetycznie); `canonical(value)` (klucze
posortowane rekurencyjnie); `backupDigestText(documents)` = `JSON.stringify(canonical({ ścieżka: fields }))`
i `backupChecksum(documents)` — SHA-256 (hex) tego tekstu przez `crypto.subtle` (ta sama suma co w skrypcie, który
liczy ją `node:crypto`); `toRestValue` / `toRestFields` (zwykłe wartości → REST: liczby całkowite, ułamki, `null`,
tablice, mapy) i `fromRestValue` / `fromRestFields` (REST → zwykłe wartości, znacznik czasu → milisekundy);
`summarizeBackup(documents)` → `{ dokumenty, meta, profil, gry, historia: { gra: liczba }, portfel, wypluffki:
{ prosby, historia } }`; `describeBackup(documents)` → `{ dokumenty, gry, historia (suma wpisów), saldo (null — bez
portfela), xp (profil `academy.xp`) }`; `validateBackup(backup)` (async) → lista problemów po polsku: „To nie jest
kopia zapasowa SowieGry.”, „Nieznana wersja kopii: N.”, „Kopia nie ma żadnych dokumentów.”, „Dokument spoza danych
SowieGry: <ścieżka>.”, „Uszkodzony dokument: <ścieżka>.”, „Kopia nie ma profilu gracza (sowiegry/profil).”, a przy
dobrej budowie — „Suma kontrolna się nie zgadza — plik był zmieniany albo jest uszkodzony.”; `comparableFields(path,
fields)` (meta bez pola znacznika) i `sameFields(path, a, b)` (porównanie po `canonical`); `planRestore(documents,
current)` → `{ write (nowe albo inne), recreate (inne wpisy historii gier — reguły nie pozwalają ich zmieniać, więc
usunięcie i zapis), same, remove (spoza kopii), keep (spoza kopii z `BACKUP_KEEP`) }`; `compareBackup(expected,
actual)` → `{ missing, different, extra, same }`; `readBackupDocuments(raw)` (async) — meta, profil, dokumenty gier
z `GAME_IDS`, historia każdej gry, portfel z podkolekcjami (odmowa 403 przy portfelu — kopia bez Wypluffków) jako
`{ ścieżka: { fields, updateTime } }`; `buildBackup(documents, { project, nowMs })` (async) — plik kopii.

**Surowy dostęp `raw`** (każde zaplecze ma pole `raw` z metodami `projectId`, `get(path)` → `{ path, fields, updateTime }`
albo `null`, `list(collection)`, `commit(writes)`; zapisy: `{ type: "put", path, fields }` — cały dokument, pola
spoza kopii znikają; `{ type: "merge", path, fields, mask }` — tylko pola z maski; `{ type: "delete", path }`):

- `createRestRaw({ projectId, apiKey, emulator, fetchImpl })` — REST API Firestore (`fetch`): adres
  `https://firestore.googleapis.com` z kluczem `?key=` albo `http://<emulator>` (emulator ma CORS), odczyt
  `GET …/documents/<ścieżka>`, lista stronami po 300 (`nextPageToken`), zapis `POST …/documents:commit`
  (`update` z `updateMask` dla `merge`, `delete`); 404 → `null`, inny błąd → `Error("Firestore <status>: …")` z polem
  `status`. Zaplecze Firestore dostaje go razem z polem `serverSnapshots: true` (nasłuch daje migawki z serwera).
- `memoryRaw(backend)` — to samo na `MemoryBackend` (konwersja REST ↔ zwykłe wartości, powiadamia nasłuchujących).

**Znacznik przywrócenia** w `sowiegry/meta`: `przywrocenie: { id: "p-…", stan: "trwa" | "gotowe" | "przerwane", at
(znacznik czasu) }`. W `createCloud` (tylko zaplecze z `serverSnapshots`, czyli Firestore) `watchRestore()` rusza
zaraz po połączeniu, przed pierwszym odczytem:

- `restoreGate` — pierwsze zapisy strony (`flush`) czekają na pierwszą migawkę meta z serwera, najwyżej
  `RESTORE_WAIT_MS` (bez sieci zapisy idą potem jak dotąd);
- migawka ze znacznikiem „trwa” młodszym niż `RESTORE_HOLD_MS` (i nie z tego urządzenia) → `writesBlocked` — strona nic
  nie zapisuje;
- nowy skończony znacznik (`id` inny niż `device.przywrocenie`) → `writeDevice({ przywrocenie: id,
przywrocenieCzeka: restorePaths() })` (profil, portfel i dokumenty gier) i — gdy strona mogła pokazać stare dane
  (widziała już meta z serwera, miała zablokowane zapisy, czytała coś z pamięci telefonu: `cacheReads` albo pokazała zmiany z poczekalni: `waiting`) — blokada
  zapisów i `reload()` (w przeglądarce przeładowanie strony); inaczej zapisy odblokowane;
- `readDoc(path)` dla ścieżki z `device.przywrocenieCzeka` czyta tylko z serwera (pamięć telefonu może mieć stan
  sprzed przywrócenia) i usuwa ją z listy; bez sieci dokument jest nieznany, więc się nie zapisze;
- `flush()`, `suspend()` i dosyłanie poczekalni nic nie robią przy `writesBlocked` albo `restoredHere` (strona admina po
  przywróceniu); paczki sprzed przywrócenia odpadają (pole `kopia`, rozdział „Poczekalnia zapisów”).

**API `SowieCloud.backup`** (tylko z hasłem admina — inaczej `{ ok: false, reason: "admin" }`; błąd sieci → `offline`
albo `blad`, odmowa reguł 403 → `reguly`):

- `download()` → `{ ok, backup, opis }` — odczyt wszystkiego (`readBackupDocuments`) i plik kopii (`buildBackup`);
  `opis` z `describeBackup`.
- `preview(backup)` → `{ ok, utworzono, kopia, teraz, plan }` — `kopia` i `teraz` z `describeBackup`, `plan`
  z `planCounts`: `zapis` (write + recreate), `usuniecie` (tylko remove — dokumenty, których po przywróceniu nie
  będzie), `bezZmian`, `zostaja` (keep); zły plik → `{ ok: false, reason: "kopia", problems }`.
- `restore(backup, { przed })` — kolejno: sprawdzenie pliku; odczyt obecnego stanu i z niego kopia, którą dostaje
  `await przed(kopia)` (panel zapisuje plik; wyjątek → `reason: "kopia-przed"`, nic się nie zmienia); `restoredHere`
  i wpis urządzenia (`przywrocenie`, `przywrocenieCzeka`); zapis znacznika „trwa” (`merge` z maską; `schemaVersion`
  tylko, gdy meta w bazie nie ma); usunięcia (remove + recreate, od końca kolejności zapisu) paczkami po
  `BACKUP_BATCH`, potem zapisy `put` (write + recreate; meta z kopii razem ze znacznikiem „trwa”); sprawdzenie 1:1
  (`compareBackup` — jeszcze pod znacznikiem „trwa”, zanim otwarte gry się przeładują i coś zapiszą); znacznik
  „gotowe”. Błąd w trakcie → znacznik „przerwane” (jeśli się da) i `{ ok: false, reason: "przerwane", zrobione,
wszystkie }`. Sukces → `{ ok: true, zapis, usuniecie, bezZmian, zostaja, zgodne, roznice }`.

### Start w przeglądarce

- wymaga `window.SowiePlatform` (rejestr gier) — w każdej stronie kolejność skryptów: `config/firebase-config.js`, `shared/sowie-platform.js`, `shared/sowie-cloud.js`, `shared/password-gate.js`;
- **tryb** (`resolveMode()`): `?cloud=memory | emulator | firestore` (zapamiętany w `sessionStorage` tej karty, więc przejście linkiem do gry zachowuje tryb), opcjonalnie `?projekt=demo-…` dla emulatora (izolacja testów; dozwolone `demo-` + 1–50 znaków `[a-z0-9-]`). Bez parametru: na `localhost` / `127.0.0.1` / `::1` — **pamięć** (lokalne uruchomienie nigdy nie zapisuje do produkcyjnej bazy; produkcję lokalnie włącza `?cloud=firestore`), na każdej innej domenie (GitHub Pages) — Firestore z `window.firebaseConfig`;
- emulator: konfiguracja `{ apiKey: "demo-api-key", projectId: "demo-sowiegry" (albo z ?projekt=), appId: "demo-sowiegry" }` + `connectFirestoreEmulator("127.0.0.1", 8080)`;
- gra bieżącej strony: pierwszy wpis `GAME_REGISTRY`, którego `/${path}` albo `/${preview.path}` (wersja podglądowa, od E4) występuje w `location.pathname` — dla gry bieżącej strony przy starcie wczytywany jest jej dokument (top 10, rekordy dnia), więc zapis wyniku z podglądu nie nadpisuje top 10;
- import SDK startuje od razu przy ładowaniu strony (równolegle z ekranem gry i ekranem hasła);
- `window.SowieCloud.submitRun` dopisuje domyślnie `daily` (`?daily=1`) i `seed` (`?seed=`) z adresu strony, więc gry nie muszą ich przekazywać;
- zdarzenia (na iPhonie `beforeunload` często się nie wywołuje): `visibilitychange` → `suspend()` przy `hidden`, `resume()` przy powrocie; `pagehide` → `suspend({ closing: true })`; `online` → `resume()` i `flush()` (od 2026-12-30 `resume()` sprawdza też świeże dane na serwerze); `pageshow` z `persisted` (strona przywrócona przyciskiem „wstecz” prosto z pamięci przeglądarki) → `location.reload()`, bo SDK zamknął przy wyjściu swoją bazę i nic by już nie zapisał.

## Ekran „Hasło sowy” i nakładki (`shared/password-gate.js`)

Interfejs SowieCloud; logika hasła jest w `sowie-cloud.js`. Wymaga `window.SowieCloud`. Reaguje na `onStatus`:

- `"haslo"` → ekran hasła; inny status → ukrycie ekranu;
- `"laczenie"` przed `ready` → po 200 ms sówka ładowania (przy szybkim starcie z cache się nie pokazuje);
- po `ready` z `offlineReason()` → pasek „Tryb offline — postęp z tej sesji nie zostanie zapisany.”;
- `onConflict` → okno „Nowszy postęp” (od 6.12 I2 na końcu tytułu mała rysowana Sówka zamiast 🦉) — „Na innym urządzeniu zapisano nowszy postęp — wczytać?” z przyciskami „Wczytaj” (fokus) i „Zostań przy tym”.

Każda nakładka zatrzymuje propagację zdarzeń klawiatury, wskaźnika, dotyku, kliknięć, kółka i menu kontekstowego (`stopPropagation`), więc gra pod spodem (np. p5.js nasłuchujący na `window`) ich nie dostaje, a wpisywanie spacji czy Enter w polu hasła nie uruchamia gry.

**Ekran hasła** (`div.sowie-gate`, `role="dialog"`, `aria-modal="true"`, `aria-labelledby="sowieGateTitle"`):

```html
<div class="sowie-gate-hero">
  <div class="sowie-gate-owl" aria-hidden="true">${gateIcon("sowka", "sowie-gate-owl-svg")}</div>
  <h1 id="sowieGateTitle">Hasło sowy</h1>
  <p>Wpisz hasło, żeby wejść do SowieGry. Na tym urządzeniu wystarczy zrobić to raz.</p>
</div>
<form class="sowie-gate-form" novalidate>
  <label class="sowie-gate-label" for="sowieGatePassword">Hasło</label>
  <div class="sowie-gate-field">
    <input
      id="sowieGatePassword"
      name="haslo"
      type="password"
      autocomplete="off"
      autocapitalize="none"
      autocorrect="off"
      spellcheck="false"
      enterkeyhint="go"
      inputmode="text"
    />
    <button type="button" class="sowie-gate-eye" aria-label="Pokaż hasło" aria-pressed="false">
      ${eyeIcon(false)}
    </button>
  </div>
  <p class="sowie-gate-error" role="alert" hidden>Hu-hu? To nie to hasło${miniOwl}</p>
  <button type="submit" class="sowie-gate-submit">Wejdź</button>
</form>
```

- zatwierdzenie (przycisk „Wejdź” albo Enter/„Idź” na klawiaturze): `SowieCloud.unlock(wartość)`; sukces → ekran znika; błąd → komunikat, animacja potrząśnięcia pola (`is-wrong`), zaznaczenie wpisanego tekstu; bez blokady prób. Wpisywanie chowa komunikat;
- oczko przełącza `type="password"`/`"text"`, `aria-pressed`, etykietę „Pokaż hasło”/„Ukryj hasło” i rysunek
  (`eye.innerHTML = eyeIcon(show)`: oczko otwarte, gdy hasło ukryte; zamknięte, gdy hasło widać);
- **rysowane ikonki** (od 6.12 I2, 2026-12-21 — zamiast emoji 🦉 i 👁): `GATE_ICONS` (zamrożony obiekt) — kopie
  rysunków `sowka`, `oko`, `oko-zamkniete` z `shared/ui/world-icons.js` (opisane tam; klasyczny skrypt nie importuje
  modułów, zgodność sprawdza `tests/unit/ikonki-swiata.test.mjs`); `gateIcon(nazwa, klasa)` → `<svg>` z atrybutami
  `class`, `viewBox="0 0 40 40"`, `aria-hidden="true"`, `focusable="false"`, `stroke-linejoin="round"`,
  `stroke-linecap="round"`; `miniOwl` = `gateIcon("sowka", "sowie-gate-mini-owl")` (na końcu napisu o złym haśle
  i tytułu „Nowszy postęp”), `eyeIcon(widać)` = `gateIcon(widać ? "oko-zamkniete" : "oko", "sowie-gate-eye-svg")`;
  duża Sówka nad hasłem i przy wczytywaniu — `gateIcon("sowka", "sowie-gate-owl-svg")`;
- fokus zostaje w oknie (Tab krąży: pole → oczko → „Wejdź”; `focusin` poza oknem wraca do pola); przy otwarciu fokus w polu (`preventScroll`);
- klawiatura telefonu: `visualViewport` (`resize`, `scroll`) ustawia zmienne CSS `--sowie-gate-height` (wysokość widocznej części) i `--sowie-gate-top` (przesunięcie) — ekran kurczy się nad klawiaturą, a formularz zostaje przy dolnej krawędzi, widoczny;
- `html.sowie-gate-open` blokuje przewijanie strony pod spodem.

**Style** (`shared/cute-ui.css`, sekcje „SowieCloud”), zaprojektowane pod telefon w pionie od 320 px:

- `.sowie-gate`: `position: fixed`, `z-index: 20000` (ponad dokiem gier `9000` i modalami `12000`), `top: var(--sowie-gate-top, 0)`, `height: var(--sowie-gate-height, 100dvh)` (zapasowo `100vh`), kolumna flex `space-between`, odstęp 16 px, marginesy wewnętrzne z bezpiecznymi obszarami (`max(20px, env(safe-area-inset-top))`, boki `max(16px, …)`), tło `linear-gradient(180deg, #bfe9ff, #fff6e3)`, czcionka `500 16px/1.4 system-ui`, `touch-action: manipulation` (bez powiększania podwójnym tapnięciem);
- `.sowie-gate-hero`: środek ekranu, może się kurczyć (`min-height: 0`); sowa — pole `clamp(56px, 18vw, 96px)` × tyle samo (`line-height: 0`), w nim `.sowie-gate-owl-svg` (blok 100% × 100%), z animacją `sowieGateBob` (2,4 s, ±6 px); nagłówek `clamp(26px, 8vw, 34px)`; przy wysokości ≤ 460 px (otwarta klawiatura) sowa i opis są ukrywane;
- `.sowie-gate-form`: przy dolnej krawędzi (strefa kciuka), szerokość do 420 px, siatka z jedną kolumną `minmax(0, 1fr)` (bez tego kolumna rośnie do minimalnej szerokości pola i na 320 px wychodzi poza ekran); pole hasła `flex: 1 1 0%; width: 0; min-width: 0`;
- pole: wysokość min. 52 px, ramka 2 px `rgba(59,47,74,.25)`, zaokrąglenie 16 px, **czcionka 18 px** (≥ 16 px — iOS nie powiększa strony przy dotknięciu pola);
- oczko 52 × 52 px, `padding: 0`, rysunek `.sowie-gate-eye-svg` 30 × 30 px na środku (`margin: auto`), żółte tło `--sowie-yellow`, gdy hasło widoczne; mała Sówka `.sowie-gate-mini-owl` — `inline-block` 1,3 em × 1,3 em, odstęp z lewej 0,3 em, `vertical-align: -0.3em`; „Wejdź” na całą szerokość, min. 52 px wysokości, żółte, cień `0 10px 24px`; fokus: obrys 3 px `#4d8fd6`;
- komunikat błędu: tło `rgba(255,95,130,.16)`, kolor `#8f1d33`, pogrubiony, wyśrodkowany; animacja `sowieGateShake` 320 ms;
- `.sowie-cloud-loading`: `z-index: 19900`, cały ekran, tło `rgba(255,246,227,.86)` z rozmyciem 6 px, rysowana sowa 64 × 64 px (`line-height: 0`, `.sowie-gate-owl-svg`) z animacją 1,2 s i tekst „Wczytuję postęp…” (`role="status"`);
- `.sowie-cloud-offline`: `z-index: 19800`, u góry z bezpiecznym obszarem, szerokość `min(92vw, 420px)`, żółte tło, 14 px, `pointer-events: none`;
- `.sowie-cloud-dialog`: `z-index: 19950`, karta przy dolnej krawędzi (strefa kciuka), przyciski min. 52 px;
- przy `prefers-reduced-motion: reduce` animacje sowy i potrząśnięcia są wyłączone.

`window.SowiePasswordGate = { show, hide }` — ręczne pokazanie/ukrycie ekranu (diagnostyka).

### Testy SowieCloud

- `tests/unit/sowie-cloud.test.mjs` (`node --test`, `MemoryBackend`, symulowany zegar i `localStorage`): hasło (`"huhu"`, `" Huhu "` ✔; `"hu hu"` ✘), od zadania 9.5 — nic nie jest kasowane (dawne klucze SowieGry i dane innych stron zostają, wpis urządzenia sprzed 9.5 z polem `cleaned` jest tylko uzupełniany), pierwsze uruchomienie (ekran hasła, `meta`, profil, w `localStorage` dochodzi tylko `sowiegry:urzadzenie` bez pola `cleaned`), brak ponownych zapisów przy drugim starcie, `submitRun` (rekordy per poziom, top 10, historia, rekord dnia, 1 zapis na rozgrywkę), `submitRun` z trybem (`recordKey`, osobny rekord i top 10 `nieskonczony-arcade`, kampania bez zmian), przycinanie historii do 50, liczniki z dwóch urządzeń i rekordy tylko przy poprawie, ≤ 120 zapisów/h gry idle i 2 s dla ważnej akcji, `flush()`, odświeżenie z serwera (uwaga G3: spóźniona odpowiedź sprzed zapisu z tej strony nie cofa zakupu ani wyboru gatunku; nowszy profil z innego urządzenia zastępuje profil z pamięci telefonu), stroje z dziennika zakupów Butiku wracają do `cosmetics.unlocked`, zmiany sprzed startu, pytanie o nowszy stan z innego urządzenia, `lock()`, `diff`/`applyPatch`, przycinanie top 10 / rekordów dnia / nagród, zgodność wersji SDK z `package.json`;
- `tests/unit/poczekalnia-zapisow.test.mjs` (K15, 2026-12-29; sztuczny telefon z `localStorage`, serwer, który oddaje pola
  w innej kolejności, i strony ginące w dowolnej chwili zapisu): wyjście przed otwarciem `restoreGate` i przy otwartej,
  trzy szybkie strony pod rząd, kolejność zmian z dwóch stron, tło, licznik rosnący dokładnie raz, rozgrywka bez
  potwierdzenia (cofnięta pamięć telefonu, brak sieci, serwer bez odpowiedzi, zwykły start bez czekania), inny telefon
  w międzyczasie, odświeżenie profilu z niezapisanymi zmianami i bez zmian na serwerze, listy obiektów, gra idle,
  przywrócenie kopii, brak sieci, brak odpowiedzi serwera, zapis odrzucony i przerwany, nowy gracz, inna baza i uszkodzony
  wpis, funkcje pomocnicze. Od 2026-12-30 każdy z tych scenariuszy działa w dwóch odmianach (`scenario`: z Web Locks i bez),
  a doszły: strona ginąca bez uprzedzenia, częstość szkiców, szkic żyjącej strony, śmierć w chwili zapisu, szkic sprzed
  przywrócenia kopii i z innej bazy, pełna pamięć telefonu, losowe śmierci 400 stron (każda zmiana ma własny licznik: żadna
  starsza niż `DRAFT_GAP_MS` nie ginie i żadna nie liczy się dwa razy) i spóźniony serwer (odpowiedź po rozgrywce, wyjście
  albo śmierć strony przed odpowiedzią, błąd i ponowne pytanie), a potem granie na zmianę na dwóch urządzeniach: start ze
  starej pamięci, gra zostawiona w tle (top 10, rekord, doświadczenie, ten sam obiekt dokumentu, `onGameReload`), jedno
  urządzenie bez dodatkowych zapisów i powiadomień (pytania co `FRESH_GAP_MS`), milczący serwer (`FRESH_WAIT_MS`, wyjście
  i śmierć strony) i `topRuns` z `fresh`;
- `tests/unit/kopia-zapasowa.test.mjs` (W10, 8 testów, `MemoryBackend` i zaplecze „jak Firestore” z odczytami z pamięci
  telefonu i serwera): konwersja REST ↔ zwykłe wartości; suma kontrolna taka sama jak w `scripts/kopia-firestore.mjs`
  i odrzucanie złych plików (obcy format, nieznana wersja, brak dokumentów, obca ścieżka, brak profilu, zła suma);
  `planRestore` (zapis, odtworzenie wpisu historii, bez zmian, usunięcie, zostają) i znacznik w meta pomijany
  w porównaniu; `backup` tylko z hasłem admina, `download` z opisem; `restore` — najpierw kopia obecnego stanu
  (błąd przy niej niczego nie zmienia), podgląd `{ zapis: 3, usuniecie: 2, bezZmian: 4, zostaja: [] }`, po
  przywróceniu baza 1:1 z kopią, znacznik „gotowe”, zła suma odrzucona; otwarta strona z odczytami z pamięci telefonu
  po przywróceniu — przeładowanie, brak zapisów, wpis urządzenia i odczyty z serwera po przeładowaniu; „trwa”
  blokuje zapisy, potem „gotowe” → przeładowanie; brama pierwszych zapisów otwiera się po migawce meta albo po
  `RESTORE_WAIT_MS` bez sieci.
- `tests/rules/firestore-rules.test.mjs` (`@firebase/rules-unit-testing` 5.0.2 + `firebase` 12.19.0 na emulatorze, projekt `demo-sowiegry-reguly`): od przeniesienia bazy (2026-11-23) — kolekcje spoza SowieGry zamknięte (projekt tylko dla SowieGry; do przeniesienia: pełny dostęp drugiej aplikacji współdzielonego projektu), walidacja `meta` i `profil` (`schemaVersion` całkowite, max 30 pól, zakaz kasowania), odrzucanie innych ścieżek pod `sowiegry`, lista 9 gier (od M5 z `trojki`, od F9 z `farma`, od 2026-12-29 z `fiolki` i `pupil`), zasady historii (`score` liczbowe, kasowanie tak, edycja nie).

## Wersja demo (`demo.html`, E10 — uwaga właściciela G2)

Pokazowa wersja gier pod osobnym adresem (`…/SowieGry/demo.html`): **własne menu**, **dźwięk i muzyka**, **bez Galerii**, bez hasła i **bez zapisu do Firestore**. Decyzje właściciela: 2026-10-04 (G2) i 2026-10-05 (własne menu, audio, bez galerii).

**Włączanie (shared/sowie-cloud.js — jedyny moduł z pamięcią przeglądarki):** `resolveDemo()` — strona z `<html data-sowie-demo>` (demo.html) albo `?demo=1` zapisuje znacznik `sowiegry:demo` = `1` w **sessionStorage** (tylko ta karta; nic w localStorage), `?demo=0` go usuwa; bez sessionStorage działa sam adres. W demo:

- `<html>` dostaje klasę `sowie-demo`;
- wejście na ekran startowy albo dawne menu (adres katalogu strony, `index.html` — od 2026-11-29 Sowia Dziupla — albo `menu.html`; katalog liczony z adresu skryptu `shared/sowie-cloud.js`, więc działa także na GitHub Pages w podkatalogu) → `location.replace("demo.html")`; dzięki temu przyciski „Menu” w grach, ekran wyników i menu pauzy (wszystkie prowadzą do `../`) wracają do menu demo;
- `resolveMode()` zawsze zwraca tryb `memory` (także przy `?cloud=emulator` / `firestore`) — postęp jest w `MemoryBackend`, czyli w pamięci strony, i znika po jej zamknięciu albo przejściu do innej strony;
- `createCloud` dostaje zamiast `localStorage` pamięć `demoStorage()` (Map z wpisem urządzenia `{ unlocked: true, deviceId: "demo" }`): bez ekranu „Hasło sowy” i bez żadnego zapisu w localStorage;
- `SowieCloud.demo` = `true` — `shared/meta/academy.js` nie tworzy wtedy Sowiej Akademii (brak zadań dnia, osiągnięć i piórek), a `shared/owl-gallery.js` kończy się od razu (brak `window.SowieOwlGallery`);
- `shared/ui/ui.css`: `.sowie-demo [data-difficulty], [data-modes], [data-mode-note], [data-daily], [data-daily-note] { display: none !important }` — gry zręcznościowe bez wyboru poziomu (domyślny Arcade), Sowie Tory bez wyboru trybu (Kampania), Sowia Ucieczka bez wyzwania dnia. Samouczek pokazuje się przy pierwszym biegu na każdej stronie (pamięć nie ma `tutorialDone`); „Samouczek” i „Jak grać?” zostają.

**demo.html:** `<html lang="pl" data-sowie-demo>`, tytuł „SowieGry — wersja demo”, opis strony, ikony (bez manifestu PWA — instalacja dotyczy pełnej wersji), `preload` Fredoka 700, style `world/tokens.css`, `ui/ui.css`, `menu/menu.css`, `menu/demo.css`; skrypty `shared/sowie-platform.js`, `shared/sowie-cloud.js`, `shared/pwa.js` (service worker — demo działa też bez zasięgu po pierwszym wejściu) i moduł `shared/menu/demo.js` (bez `config/firebase-config.js`, `password-gate.js`, `owl-gallery.js`). `<body class="menu demo" data-sowie-demo-menu>`: niebo z trzema chmurami jak w menu, nagłówek (`.menu-topbar`: „SowieGry”, plakietka `.demo-badge` „Wersja demo”, przycisk `[data-demo-sound]` z rysowanym głośnikiem `worldIcon("glosnik")` / `worldIcon("glosnik-cichy")` — od zadania 6.12 zamiast emoji 🔊 / 🔇), Sówka w dymku („Hu-hu! To wersja pokazowa — wybierz grę i graj od razu!”), `main` z sekcją `#gry` (ukryty nagłówek „Gry”), notka `[data-demo-note]` („Bez logowania i bez zapisu: wyniki widać tylko na ekranie i znikają po zamknięciu strony. Każda gra zaczyna się od krótkiego samouczka.”) i ścieżka kart `[data-game-path]`; bez dolnych zakładek.

**Plansza o Sowiej Farmie** (od 2027-01-01, prośba właściciela) — druga sekcja `main`, `section.demo-farm[data-demo-farm]` pod kartami gier, cała w HTML: plakietka `p.demo-farm-badge` „Tylko w pełnej wersji”, `h2#demo-farma` „Jest też Sowia Farma!”, akapit (dlaczego jej nie ma w demie i o czym jest), lista `ul.demo-farm-features` z sześcioma cechami (bez pośpiechu, ponad 100 roślin, Sowiogród, Zagroda z kuchnią i pralnią, Las za farmą, Kopalnia) i pasek `.demo-farm-shots` (`role="group"`, „Zrzuty z Sowiej Farmy”) z pięcioma przyciskami `button.demo-farm-shot[data-shot="<podpis>"]`: obrazek `assets/demo/farma-<pole | miasto | zagroda | las | kopalnia>.webp` (720 × 1280, `loading="lazy"`, własny `alt`) i podpis. Nie ma na niej odnośnika do gry.

**Zrzuty** robi `node scripts/farma-zrzuty-demo.cjs [nazwa …]` (bez nazw — wszystkie; `SOWIE_CHROMIUM` jak w innych skryptach): mały serwer `startServer()` na wolnym porcie, prawdziwa Sowia Farma z `?cloud=memory&ziarno=f-zrzuty-demo&poranek=0` w oknie 360 × 640 o gęstości 2, żądania poza ten serwer przerwane. `prepareFarm()` ustawia 36. dzień, 12 500 Dziupaków, poziomy rozbudowy i pełne pole, ogród i Zagrodę (haki `window.SowiaFarma`), `SCENES[nazwa]` ustawia miejsce i Sówkę, a zrzut trafia do WebP (jakość 0,82; razem ok. 310 KB). Zrzutów nie ma w `SHELL` service workera (trafiają do pamięci przy pierwszym obejrzeniu), więc po podmianie pliku trzeba podnieść `VERSION` w `sw.js`.

**shared/menu/demo.js** (moduł ES): `demoGameUrl(ścieżka)` → `ścieżka?demo=1`; dźwięk jak w menu (`assets/audio/audio.json`, `createAudio` z `preloadOnUnlock: ["klik", "hu-hu"]`, odblokowanie pierwszym dotknięciem poza odnośnikami, muzyka `menu` po odblokowaniu, gdy włączona; „klik” przy przyciskach); przycisk muzyki przełącza `musicOn` (`updateSoundButton`: `innerHTML = worldIcon(musicOn ? "glosnik" : "glosnik-cichy")` z `shared/ui/world-icons.js`, `aria-pressed`, etykieta „Muzyka w menu: włączona / wyłączona”, `playMusic("menu")` / `stopMusic()`; tylko w tej karcie — w grach dźwięk ustawia się w menu pauzy); Sówka w dymku (`createOwlAnimator`, skok 0,55 s z radością 1,1 s po stuknięciu, 4 powitania, „hu-hu”); karty `renderGameCards` z `shared/menu/games.js` (ilustracje `drawCardArt`, osobna sowa na kartę; numer przystanku `.game-card-station` liczony od nowa — „7. Pracownia”, bo numery z rejestru przeskakiwałyby gry bez demo) z odnośnikami „Graj” `?demo=1` i oknem „Jak grać — <gra>” (`renderGuide`, przyciski „Rozumiem” i „Graj”); zrzuty z planszy o Farmie (`[data-shot]`) otwierają okno `openModal` „Sowia Farma — <podpis>” (`className: "is-demo-shot"`, kopia obrazka z miniatury), a po zamknięciu fokus wraca na miniaturę; układ ścieżki i płócien kart po zmianie rozmiaru, rysowanie tylko widocznych kart (`IntersectionObserver`), pętla 30 kl./s, przy ograniczeniu ruchu klatka statyczna; atlas `80 × min(2, DPR)`; `window.SowieDemo` (testy): `atlas`, `audio()`, `musicOn()`, `animating()`.

**shared/menu/demo.css:** `.demo-badge` (złota pigułka min. 36 px, cień `--zloto-ciemne`, 15 px pogrubione), w przycisku muzyki rysowany głośnik `.sowie-world-icon` 32 × 32 px (do zadania 6.12 emoji 22 px), `.demo .menu-main` z dolnym odstępem 24 px (bez zakładek), `.demo-note` (biel 85%, zaokrąglenie 18 px, 15 px), ukryte `.game-card-record` i `.game-card-new`. Plansza o Farmie: `.demo-farm` (biel 95%, zaokrąglenie 24 px, złota obwódka 3 px od środka i cień karty, padding 16 px, od 768 px — 24 px), `.demo-farm-badge` (złota pigułka, 15 px), `h2` 26 px, `.demo-farm-features` (siatka z odstępem 8 px, listek `liscie/zielony.svg` 24 px zamiast kropki; od 768 px dwie kolumny), `.demo-farm-shots` (pasek przewijany w bok do krawędzi planszy, `scroll-snap`; miniatura 168 px, od 1100 px wszystkie pięć obok siebie), `.demo-farm-shot` (przycisk bez tła, obrazek z zaokrągleniem 16 px, podpis 16 px, obwódka fokusu `--niebieski`), `.is-demo-shot img` (obrazek w oknie: najwyżej `88dvh − 96px`, na środku).

Service worker (v12) ma w `SHELL` także `demo.html`, `shared/menu/demo.js` i `shared/menu/demo.css`. Testy: `tests/unit/architecture.test.mjs` (demo.html bez konfiguracji Firestore, hasła i Galerii; tryb pamięci, `demoStorage`, Akademia i Galeria wyłączone, pliki w SW) i `tests/e2e/telefon/demo.spec.js` (urządzenie bez hasła: menu demo z 7 kartami (od 2027-01-01; numery przystanków 1–7), plakietką, notką i odnośnikami `?demo=1`, bez rekordów, „Nowe!” i zakładek; instrukcja Sowich Torów; plansza o Farmie — sześć cech, pięć wczytanych zrzutów, okno z dużym zrzutem, bez odnośnika do gry i bez przewijania strony w bok; wyciszenie muzyki; Sowia Ucieczka bez ekranu hasła, bez wyboru poziomu i wyzwania dnia, `SowieCloud.demo`, tryb `memory`, brak Akademii i Galerii; „Menu” → `demo.html`; localStorage pusty, znacznik w sessionStorage; `/?demo=0` → pełna wersja z ekranem „Hasło sowy”; Sowie Tory, Sowa w Chmurach, Sowie Ogrody, Łącz i Hoduj, od M5 Sowie Trójki i od 2027-01-01 Sowie Fiolki (otwarta Pracownia, plansza do zagrania) z `?demo=1&cloud=emulator` — bez hasła, tryb `memory`, bez Akademii, bez wyboru trudności / trybu, pusty localStorage).

## Dokumentacja planu (folder `Analizy/`) i atlas grafik (`Uzyte_Grafiki/`)

**Porządki (polecenia właściciela z 2026-12-07, 2026-12-23 i 2026-12-30):** analizy wdrożonych funkcji są usunięte, a ich treść
została w historii repozytorium. Wzmianki „Analiza 7b, rozdz. 10”, „Analiza 10, KU3” itp. w dokumentacji
i komentarzach kodu odsyłają właśnie tam:

- Analizy 1–8, 7b, `PRZENIESIENIE_FIRESTORE.md` i makiety PNG (usunięte 2026-12-07) — commit `3b0b010`, np.
  `git show 3b0b010:Analizy/ANALIZA_8_Nowa_gra_Sowia_Farma.md`;
- Analizy 9–14 (usunięte 2026-12-23: kopalnia i przyjaźnie, Kuchnia i Pralnia, Zagroda, nowe rośliny i rozbudowa,
  Las za farmą, mrozy i kozie odmiany) — commit `ae60796`, np.
  `git show ae60796:Analizy/ANALIZA_9_Farma_etap_2_Kopalnia_i_przyjaznie.md` (nazwy plików:
  `git ls-tree --name-only ae60796 Analizy/`);
- Analizy 15, 16 i 18–21 (usunięte 2026-12-30: Sowie Eventy i Sowa Noir, Sowie Fiolki i Sowa Alchemik, Sowa Czarodziej,
  Sowa Cyberpunk, Sowa Postapo, Sowiedźmin) — commit `44ccf38`, np.
  `git show 44ccf38:Analizy/ANALIZA_15_Sowie_Eventy_Sowa_Noir.md`;
- dawne wpisy `STAN_PRAC.md` (punkty 0–6.14) i `UWAGI_WLASCICIELA.md` (uwagi z numerami, np. N14, W8g) — też commit
  `ae60796`.

Zasady, które obowiązują dalej, są w rozdziale „Stałe zasady pracy i decyzje” niżej.

Zostają:

- `Analizy/STAN_PRAC.md` — tylko bieżące zadanie: plan, co zrobione, co dalej. Aktualizowany po każdym etapie, żeby
  dało się wznowić pracę (prośba właściciela z 2026-12-23).
- `Analizy/UWAGI_WLASCICIELA.md` — decyzje właściciela, które obowiązują dalej, i bieżące prośby.
- `Analizy/TESTY_NA_TELEFONIE.md` — testy na telefonie krok po kroku (pusty; uzupełniany tylko na polecenie
  „testy na telefonie md”).
- `Analizy/ANALIZA_17_Sowi_Pupil.md` (2026-12-29) — plan gry „Sowi Pupil”: opieka nad kózką, sówką albo humbakiem, który
  dorasta w czterech etapach; 72 godziny bez logowania bez strat. Wdrożony 2026-12-29 (`SowiPupil/`).
- `Analizy/ANALIZA_22_Sowie_Trojki_zaciecie_przy_starcie.md` (2026-12-31) — zacięcie Sowich Trójek przy pierwszej planszy po
  otwarciu gry: przyczyna, pomiary i gotowa treść poprawki. Czeka na wdrożenie w osobnym zadaniu.
- `Analizy/CRACK_Dokumentacja_minigier.md` — materiał do przyszłej funkcji (minigry; analiza jeszcze nie powstała).
- `Analizy/Mechaniki_Littlewood_Stardew_Valley_Sprout_Valley_Fields_of_Mistria.md` — atlas mechanik gier
  farmerskich, podstawa rozwoju Sowiej Farmy.
- `Uzyte_Grafiki/` (od 2026-12-07, poza `Analizy/`) — `Atlas_Grafik.html`: wszystkie grafiki gier (bez zdjęć Galerii
  i ich miniatur) z numerami ID i prostym opisem, do zlecania zmian („zmień grafikę o ID 123 tak, żeby…”), oraz pliki
  pomocnicze (obrazki ze skryptów `scripts/farma-grafiki.cjs` i `scripts/farma-kopalnia-grafiki.cjs`).
- Nieaktualne dokumenty starego układu (`docs/AUDYT_MERGE_CUTE_POLISH.md`, `docs/PLAN_ROZWOJU_CUTE_POLISH.md`,
  `docs/WDROZENIE_CUTE_POLISH.md`) usunięto po akceptacji właściciela (E0.4, porządki po E2).

## Atlas grafik (`Uzyte_Grafiki/`) — od 2026-12-07

Strona dla właściciela z **każdą grafiką gier** (poza zdjęciami Galerii Sów i ich miniaturami): podgląd, stały numer
**ID**, nazwa i prosty opis — „Co to”, „Kiedy” (gdzie i kiedy się pokazuje) i „Gra/Gry”. Służy do zlecania zmian
(„zmień grafikę o ID 123 tak, żeby…”). Atlas **nie ma własnych kopii grafik**: każdy podgląd rysuje kod gier (atlas
SVG Sowiego Świata, malarze roślin i ikon, prawdziwe renderery scen), więc po zmianie rysunku w grze atlas od razu
pokazuje nowy wygląd. Strona nie łączy się z Firebase i nic nie zapisuje.

### Pliki

```text
Uzyte_Grafiki/
  Atlas_Grafik.html   (strona: nagłówek, wyszukiwarka, spis działów, <main data-atlas>, stopka)
  atlas.css           (wygląd strony)
  atlas.js            (budowa kart, rysowanie podglądów, wyszukiwarka, hak testów window.atlasGrafik)
  atlas-id.js         (rejestr numerów ID: klucz wpisu → numer; dopisuje go scripts/atlas-id.mjs)
  kit.js              (przybory wspólne: atlasy, SVG z tekstu, wpis item(), płótna poza stroną)
  package.json        ({"type": "module"} — moduły ES także w Node: testy i skrypt ID)
  sekcje/index.js     (SECTIONS — lista działów w kolejności na stronie)
  sekcje/*.js         (po jednym module na dział; Sowia Farma — 9 działów i przybory farma-kit.js)
  *.png               (obrazki pomocnicze — tworzą je na żądanie scripts/farma-grafiki.cjs i farma-kopalnia-grafiki.cjs)
scripts/atlas-id.mjs  (nadaje numery ID nowym wpisom)
tests/unit/atlas-grafik.test.mjs, tests/e2e/atlas-grafik.spec.js
```

Folder jest na listach `npm run format` / `format:check` (Prettier; także `scripts/atlas-id.mjs`), w modułowej
części `eslint.config.js` (`Uzyte_Grafiki/**/*.js`, `sourceType: "module"`) i w `npm run html` (html-validate
`Uzyte_Grafiki/Atlas_Grafik.html`). `npm run syntax` sprawdza go razem z resztą plików `.js`.

### Wpis, dział i numer ID

- **Wpis** (`item(key, name, what, when, games, draw, extra)` z `kit.js`) — obiekt `{ key, name, what, when, games,
draw, size? }`: `key` — unikatowy klucz tekstowy (np. `farma:roslina:kalafior:4`), `name` — nazwa na karcie,
  `what` — „Co to”, `when` — „Kiedy”, `games` — tablica nazw gier, `draw(context, w, h)` — rysuje podgląd
  (może być `async`), `size` — `[w, h]` okienka w pikselach CSS (domyślnie `[220, 160]`); opcjonalnie `bg` — kolor
  tła malowany przed `draw`.
- **Dział** — `export const SECTION = { id, title, range: [od, do], note?, groups: [{ title, note?, items }] }`.
  `id` — kotwica `#dzial-<id>`, `range` — zakres numerów ID działu, grupy — nagłówki `h3` z siatką kart.
- **Numer ID** — `ATLAS_IDS[key]` z `atlas-id.js` (`Object.freeze` z parami `"klucz": numer`, posortowanymi po
  numerze). `node scripts/atlas-id.mjs` czyta `SECTIONS`, a każdemu wpisowi bez numeru daje **pierwszy wolny numer
  w zakresie jego działu** (błąd, gdy zakres się skończy) i zapisuje plik od nowa. Numery już nadane się nie zmieniają
  i nie są usuwane (właściciel zleca zmiany po numerze); klucz wpisu więc się nie zmienia. Gdy karta znika z atlasu
  (np. była kopią innej), jej klucz zostaje w `atlas-id.js` jako **numer wycofany** — skrypt nie daje go nikomu innemu.

Działy (kolejność `SECTIONS` = kolejność na stronie; 1462 grafiki w wersji z 2026-12-07 po scaleniu kopii, 1465 —
po nagrodach za 10 kwiatków w Sowiej Farmie: Wózek dostawczy Bartka 11092, Kózka-pomocnica 11093, amulet Kowadełko
14059; 1469 — po ozdobach za 10 kwiatków: Dom z dzwoneczkiem kózki 11094, Dom z girlandą dzwoneczków 11095, Złota
konewka z kwiatkiem 11096, Hamak-chmurka 12536; 1481 — po roślinach za 10 kwiatków: Kokosowa palemka 10574–10579,
Kryształowy kwiat 10580–10585; 1493 — po wędrownych gościach: portrety gości 12022–12026, wozy na Placu wędrowców
12027–12031, pusty plac 12032, ikonka wozu 14512; 1495 — po kramach gości: Słoik miodu
11572, ikonka nutek 14513; 1507 — po ozdobach wędrowców: ozdoby farmy i Sowiogrodu 11097–11102, ozdoby domu
12537–12541, ikonka obrazka w ramce 14514; 1512 — po wyjątkowych ozdobach gości za 10 kwiatków: Wózek Kreta 11103,
Złoty ul-domek 11104, Balon podróżniczki 11105, Błyszczące gniazdo sroki 11106, Pozytywka z tańczącą sówką 12542;
1514 — po przyjaźniach w Sowiej Akademii: ikonki osiągnięć Dusza towarzystwa 2176 i Przyjaciółka całego miasteczka 2177;
1515 — po skórce „Duszek” w prześcieradle (2026-12-13): nowy rysunek pod tym samym ID 2149 i kafelek duszka 2178
(miniaturka przerysowana tego samego dnia jako Sówka w prześcieradle — to samo ID); 1538 — po Sowim Drzewku (P8,
2026-12-13): ikonka osiągnięcia Rozłożyste drzewko 2179, drzewko w chatce w 5 etapach wzrostu i ze złotym listkiem
12543–12548, ikonki okna drzewka (listek, drzewko, 5 gałęzi, pąk gotowy i zamknięty, 7 rozwiniętych pąków)
14515–14530; 1581 — po ikonkach Farmy bez emoji (P9, 2026-12-13): rysowane ikonki SVG w dziale ikon Farmy — Poranek
z porami roku 11573–11590, mapa i górny pasek 11591–11595, serduszka 11596–11598, kopalnia (klejnot, kłódka, 6 klas,
4 miejsca wypraw, 5 umiejętności) 11599–11615; 1745 — po paczce roślin Sowiej Farmy (Analiza 12, R2–R5,
2026-12-13): szklarnia 10 × 10 i 12 × 10 10033–10034, 27 nowych roślin (etapy, nasiona, plony) 10586–10747 (dział
„rośliny” rozszerzony do 10200–10999); 1813 — po roślinach niezwykłych (R6): 12 roślin 10748–10815; 1827 — po
uzupełnieniu atlasu na końcu paczki (R7): farma z największym polem 18 × 10 10035, efekty roślin niezwykłych
(świecenie, iskierki, nasionka-sówki) 10816–10824, tabliczka „Powiększ” 11107, ikonki osiągnięć Zielnik, Pełny
zielnik i Wielki zielnik 2180–2182; 1861 — po Kuchni Sowiej Farmy (etap 4, KU2–KU5, 2026-12-14): nowy dział
`farma-kuchnia` 15000–15031 (28 dań, mąka i cukier, piekarnik, miedziane garnki), ikonki osiągnięć Kucharka i Szefowa
kuchni 2183–2184; 1874 — po przepisach z Zagrody (etap 4, Z3, 2026-12-14): 13 dań z Zagrody 15032–15044; 1919 — po
Zagrodzie Sowiej Farmy (etap 4, Z1–Z4, 2026-12-14): nowy dział `farma-zagroda` 15500–15543 (5 roślinek-zwierzątek —
etapy, sadzonki i składniki, kłębek wełny, Zagroda na farmie przed budową i na trzech poziomach, farma z Zagrodą,
legowisko suche i podlane, tabliczki, korytko, serduszko pogłaskanej roślinki), ikonki
osiągnięć Zagroda w komplecie i Sto jajek 2185–2186; 1996 — po Pralni pod Bąbelkiem Sowiej Farmy (etap 4, PR2–PR7
i uwagi właściciela, 2026-12-15): ikonka Drugiego sznurka w Sowim Butiku 2187, nowy dział `farma-pralnia` 16000–16073
(fasada odnowiona i z szyldem, wnętrze na start, w połowie i w pełni rozbudowane, ściana z drzwiami tarasowymi,
podwórko w słońcu, deszczu i śniegu, porwana skarpetka, 14 rzeczy do prania, mokre pranie i jedna skarpetka, 5 koszy,
balia, pralka, deski do prasowania, znaczki, sowy-roboty śpiące i zacięte, minigra prasowania, 19 ikon urządzeń
i szpulka nici, 7 ikonek SVG pralni), ikonki osiągnięć Pralnia pod Bąbelkiem i Bąbelkowa mistrzyni 2188–2189; 2010 —
po broniach na wyprawę za Dziupaki Sowiej Farmy (punkt 6.13, 2026-12-20): sześć broni w dziale `farma-stroje`
14060–14065, pociski bańki, piany, brokatu, popcornu, ziarenka i liścia-shurikena w grupie „Strzały broni”
13133–13138 oraz zamach Wałkiem i Sznurkiem od prania w grupie „Efekty walki” 13139–13140; 2049 — po Lesie za farmą
Sowiej Farmy (punkt 6.4, etapy L2–L4, 2026-12-20): nowy dział `farma-las` 16500–16528 (4 widoki sceny Lasu,
5 chochlików Pracu Pracu w spoczynku i w ucieczce, wejście do kopalni otwarte i zabite deskami, furtka, krzak w 4
porach roku i z kózką, legowisko dzików, korytko puste i z żołędziami, stos maili po 0, 1 i 2 huknięciach, mgiełka),
9 ikon runa leśnego w grupie „Łupy z wypraw i runo Lasu” 11616–11624 i ikonka Lasu na karcie „Poranek” 11625);
2068 — po Ćmiej latarence i Albumie ciem (punkt 6.4, etap L5, 2026-12-21): w dziale `farma-las` Ćmia polanka
wieczorem z latarenką 16529, 12 ciem z Albumu ciem 16530–16541, szara sylwetka ćmy spoza albumu 16542, gałąź
na latarenkę pusta, z latarenką i wieczorem z krążącymi ćmami 16543–16545; Lampka z ćmami w ozdobach domu 12549
i ikonka ćmy na karcie „Poranek” 11626); 2076 — po Lesie w reszcie gry (punkt 6.4, etap L6, 2026-12-21): pięć
leśnych przysmaków z runa w dziale `farma-kuchnia` 15045–15049 i ikonki osiągnięć Leśna zbieraczka, Cisza w Lesie
i Album ciem 2190–2192; 2081 — po mrozach Sowiej Farmy (punkt 6.3, etapy M1–M2, 2026-12-21): Słomiany kapturek na
grządce i w śniegu 11108–11109 (dział `farma-elementy`), ikona Słomianego kapturka w plecaku 11627 oraz ikonki „Mróz
w nocy” i „Słomiany kapturek” na karcie „Poranek” 11628–11629 (dział `farma-ikony`); 2099 — po kozich odmianach
roślin (punkt 6.10, etap M3, 2026-12-21 — niespodzianka): w dziale `farma-rosliny` etapy 3–4 i ikona plonu Koziej
rzodkiewki, Koziej truskawki, Koziego słonecznika, Koziej dyni, Koziej kapusty i Koziego tulipana 10825–10842
(od 2026-12-21 Kozi tulipan z kozimi różkami — opis wyglądu etapów 3–4 w `LOOK_TEXT` i plonu w `CROP_LOOK`
w `farma-rosliny.js`); 2123 — po rysowanych ikonkach zamiast emoji (zadanie 6.12, część I1, 2026-12-21): w dziale
`dziupla` nowa grupa „Ikonki Sowiego Świata (zamiast emoji)” z `shared/ui/world-icons.js` (`WORLD_NAMES`: nazwa, co
przedstawia, kiedy się wyświetla, gry — głośnik i głośnik wyciszony 2193–2194) i ikonki 22 dawnych osiągnięć
Akademii 2195–2216 (opisy w `ACHIEVEMENT_WHAT`, gry w `ACHIEVEMENT_GAMES` — bez wpisu „Sowia Akademia” i „Sowia
Farma”); piórko Butiku ma dopisek `UI_WHERE` (także przy liczniku piórek Dziupli); 2126 — po ekranie „Hasło sowy”
(zadanie 6.12, część I2, 2026-12-21): w grupie „Ikonki Sowiego Świata (zamiast emoji)” Sówka 2217, oczko 2218
i oczko zamknięte 2219 (od tej części grupa pokazuje tylko ikonki z opisem w `WORLD_NAMES` — jak osiągnięcia,
nowa ikonka trafia do atlasu w osobnym, ostatnim commicie); 2153 — po Łącz i Hoduj (zadanie 6.12, część I3,
2026-12-21): w grupie „Ikonki Sowiego Świata (zamiast emoji)” liść 2220, gwiazdka 2221, kłódka 2222, humbak 2223,
daszek Kramu 2224, Sowia doniczka 2225 i kompost 2226, a w dziale `lacz` nowa grupa „Ikonki w oknach”
(`LACZ_ICON_IDS` z `LaczIHoduj/icons.js`, rysunek `laczIcon` przez `drawSvg`, 120 × 120; opis w `ICON_WHAT`, nazwa
i miejsce z `iconPlace` — karta pomieszczenia z `ROOMS` albo towaru z `KRAM`): 16 pomieszczeń 7085–7100 i 4 towary
Kramu 7101–7104; 2159 — po Ogrodach, Trójkach, Chmurach i Ucieczce (zadanie 6.12, część I4, 2026-12-21): w grupie
„Ikonki Sowiego Świata (zamiast emoji)” telefon wyciszony 2227, ciężarówka Amic 2228, złota kózka 2229, nasionko 2230
i literki snu 2231, a w dziale `trojki` nowa grupa „Serduszko” — `trojki:serduszko` 8032 (`drawHeart` z
`SowieTrojki/tiles.js` na tle `#fdf6ff`, promień 0,3 krótszego boku, środek 4% niżej, 130 × 130); 2160 — po panelu
admina (zadanie 6.12, część I5, 2026-12-21): w grupie „Ikonki Sowiego Świata (zamiast emoji)” biała kózka 2232
(ekran hasła Sowiego Banku), a Sówka 2217, oczka 2218–2219 i Wypluffka mają w „Kiedy” także ekran hasła panelu
i w „Gra” — „Sowi Bank (panel)”; 2188 — po Przychodni „Anty-Bul” Sowiej Farmy (prośba właściciela z 2026-12-23): nowy dział
`farma-przychodnia` 17000–17027 (budynek latem i zimą, wnętrze, rejestracja, dwie ławki, znak, dyplom, sześciu lekarzy,
sześć stanowisk z tabliczką i plakatem, znaczki plasterka i lekarstwa, wykrzyknik, plaster, ikonka przychodni i lekarstwa,
pieczątka i puste miejsce na nią); fasady zabitej deskami nie ma w atlasie (tymczasowa). Ulica w dziale `farma-miasto`:
mieszkańcy od tego dnia są rysowani w każdej klatce (ruch postaci), w atlasie stoją w jednej pozie; 2298 — po dziesięciu
nowych rozdziałach Sowich Ogrodów (uwaga K8, 2026-12-24): w dziale `ogrody` 110 numerów 6242–6351 — 10 teł rozdziałów
23–32 i 20 roślin na każdym z 5 etapów (wpisy powstają same z `CHAPTERS` i `PLANTS`); 2318 — po pierwszym Sowim
Evencie „Kto liże cukierki?” (Analiza 15, 2026-12-28): nowy dział `eventy` 18000–18018 (lupa, Sowa Noir w oknie
i uśmiechnięta, pieczątka „Rozwiązane” i „×2”, 4 sceny rozmów, 3 podejrzanych, 7 dowodów) i skórka Sowa Noir 2233
w dziale `dziupla` (wpis powstaje sam z `CATALOG`); 2386 — po Sowich Fiolkach, evencie „Eliksir Dobrego Hu-hu”
(Analiza 16) i Ogrodzie post-apo (K22, 2026-12-29): nowy dział `fiolki` 9000–9031 (5 stanów fiolki — `tubeSvg`
z `SowieFiolki/render.js` na tle `#f3e8f7`, 110 × 210; 12 ułożonych kolorów z `COLORS` po cztery porcje, z korkiem;
6 ikon poziomów z `LEVEL_ICONS` na `#fff6e3`, 130 × 130; drzwi pracowni `DOOR` na `#dcd0ec`; 3 przyciski `BUTTON_ICONS`,
110 × 110, margines 26; Sówka zachwycona i zmartwiona z `FIOLKI_SPRITES`, 150 × 150; 3 obrazki instrukcji
z `assets/svg/fiolki/`), w dziale `eventy` 18019–18035 (fiolka, kociołek, Sowa Alchemik w oknie i uśmiechnięta,
pieczątka „Eliksir gotowy” i „×2”, 6 scen, 5 pełnych esencji `DOWODY[id](1)`; tło `#efe3f5`), w dziale `dziupla` skórka
Sowa Alchemik 2234, karta gry 2235 (opis w `WYGLAD_KARTY`), kafelki strojów Noir 2236 i Alchemik 2237 (`noirSwatch`,
`alchemikSwatch`) i osiągnięcia Fiolek 2238–2241; co Sówka nosi w stroju z eventu, mówi `STROJ_EVENTU`; w dziale
`ogrody` 6352–6362 — tło „Ogród post-apo” i 2 rośliny na 5 etapach (wpisy powstają same); 2758 — po Sowim Pupilu
(Analiza 17, 2026-12-29): nowy dział `pupil` 18500–18796 (kafelki 190 × 190 na tle gatunku; ruchy, popisy i sztuczki to
zatrzymana klatka prawdziwego `createPetView` w kadrze `KADR_RUCHU`, razem z rekwizytem; pokoiki z `roomSvg`, plansze
dziewięciu zabaw rysują prawdziwe moduły z `SowiPupil/zabawy/index.js` — `GAMES` — z podstawionym polem gry; ubranka
z Garderoby są wklejane do rysunku jako obraz `data:`, bo SVG narysowany na `canvas` nie wczytuje plików), a w dziale
`dziupla` karta gry 2242 i osiągnięcia Pupila 2243–2248; 2789 — po evencie „Listy z Wysokiej Dziupli”
(Analiza 18, 2026-12-30): w dziale `eventy` 18036–18064 (koperta `KOPERTA_SVG`, skrzynka Wujka Romana, Sowa Czarodziej w oknie
i uśmiechnięta, pieczątka „Listy doręczone” i „×2”, 8 adresatów na znaczkach `DOWODY`, 7 scen, dziewiąty list `koperta(0–3)`,
różdżka, 3 obrazki zaklęć `OBRAZY`; tło pergaminu `#f7e6c4`, a w finale nocy `#4a5596`), a w dziale `dziupla` skórka Sowa
Czarodziej 2249 i jej kafelek 2250 (`czarodziejSwatch`); 2878 — po eventach „Bunt Tostera 3000” i „Ostatnia czysta
skarpetka” (Analizy 19 i 20, 2026-12-30): w dziale `eventy` 18065–18089 (grzanka, winda, Sowa Cyberpunk w oknie i uśmiechnięta,
pieczątka, sceny, zadania, Prezes Toster, znaki hasła) i 18090–18123 (skrzynka, wanna, Sowa Postapo, pieczątka, sceny, zapasy,
ubrania przed praniem i po nim, skarpetki), w dziale `dziupla` skórki i kafelki 2251–2254, w dziale `farma-kopalnia` Neonowo
(strefy, przeszkody, mieszkańcy, cztery kolory Prezesa Tostera, grzanka) 13141–13158, zwinięta skarpetka, Wirowanie MAX i gwiazdki
13159–13161, w dziale `farma-ikony` 11630–11632 (Neonowo, klasa Sowa z Pustkowia, Wirowanie) i w dziale `farma-stroje` 14066
i 14067 (Sowa z Pustkowia i strzelba na skarpetki); 2932 — po evencie „Sowiedźmin i Potwór z Grządek” (Analiza 21, 2026-12-30):
w dziale `eventy` 18124–18174 (portal, Sowiedźmin w trakcie sprawy, ekwipunek, eliksiry, ślady, potwory z Księgi, zasadzka,
czarno-biały Kamerdyner, Leszy, sceny i pieczątka), w dziale `dziupla` skórka i kafelek 2255 i 2256, w dziale `farma-elementy`
strach na wróble „Leszy” 11110; 3059 — po eventach „Pogotowie Duszkowe” i „Noc Żywych Warzyw” (K36, K37, 2026-12-30): w dziale
`eventy` 18175–18203 (słoik, Sowa Duszkołap, pieczątka, osiem duszków, trzy bułeczki, kalosz, Buurmistrz, strych, sceny) i 18204–18296
(marchewka, namiot „Anty-Bul”, Sowa Zombie, zadania, sześć warzyw — zaspane, śpiące i zdrowe —, nocne pole, lekarze, Koza Kamerdyner
w sześciu pozach, zarazki, próby, sceny), w dziale `dziupla` skórki 2257 i 2258, ich kafelki 2260 i 2261 oraz Lampka z duszkami 2259; 3169 — po evencie
„Krytyczne Hu-hu” (K40, 2026-12-31): w dziale `eventy` 18297–18402 (kostka z sowimi oczami, podręczniki, kostki i cola z `rzeczy.js`,
właz, cztery karty przygód, taca nad listą, gwiazdki, Koza Kamerdyner w oknie, Sowa Mistrz Gry, pieczątka „Mamy termin” i „×2”; cztery
stoły, Koza Kamerdyner w sześciu pozach i liżąca kostki, osiem kostek z `rysunekKostki`, dwunastu bohaterów w ramce powiększonej do
`-8 -18 144 148`; dwanaście scen przygód w trzech wersjach — przed rzutem, po udanym i po nieudanym —; cztery zakończenia, Kalendarz
z liczbą zebranych osób 0–4 i dziewięć scen rozmów; tło scen `#8d4a58`), w dziale `dziupla` skórka 2262, Złota k20 przed rzutem i po
rzucie 2263 i 2264 (`toySvg("zabawka:zlota-k20", wynik)`) i kafelek stroju 2265 (`mistrzSwatch`); 3311 — po dodatku do „Krytycznego
Hu-hu” (K44–K46, 2026-12-31): nowy dział `eventy-dalej` 20000–20140 (trzy podręczniki, kostki ze smoczkiem, kapeć i barszcz, trzy karty przygód,
nagroda dodatku, trzy stoły, sześć kostek, trzydzieści postaci w ramce `-8 -30 144 160`, trzydzieści scen w trzech wersjach i trzy zakończenia), w dziale `dziupla` Kapeć
Kapciulhu 2266 (`cushionSvg("miejsce:kapec")`); 3316 — po planszy o Sowiej Farmie w demie (2027-01-01):
w dziale `dziupla` pięć zrzutów `assets/demo/farma-*.webp` 2267–2271 (grupa „Plansza o Sowiej Farmie (wersja demo)”):

| `id`                | Tytuł                                | Zakres ID   | Plik                   | Grupy                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------- | ------------------------------------ | ----------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `postacie`          | Sówka i postacie                     | 1000–1999   | `wspolne.js`           | pozy Sówki, gatunki sów (bez zwykłej Sówki — to ID 1000 „Sówka stoi”), garderoba, kózki, humbak, Pracu, Amic, liście i serduszka                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `dziupla`           | Dziupla, menu i Butik                | 2000–2999   | `dziupla.js`           | ikona aplikacji, pokój Dziupli, półka, karty gier (Sowie Fiolki — dopiero po zdobyciu gry), Wypluffki, Sowi Butik (rzeczy, ikonki), skórki (od 2026-12-13 przez `skinTransform` — Duszek w prześcieradle — i kafelki `ghostSwatch`, `noirSwatch`, `alchemikSwatch`, `czarodziejSwatch`, `cyberpunkSwatch`, `postapoSwatch`, `sowiedzminSwatch`, `duszkolapSwatch`, `zombieSwatch`, `mistrzSwatch`), ikonki interfejsu gier (`shared/ui/icons.js`), od P6 rysowane ikonki osiągnięć (`shared/meta/achievement-icons.js`), od zadania 6.12 ikonki Sowiego Świata zamiast emoji (`shared/ui/world-icons.js`)                          |
| `ucieczka`          | Sowia Ucieczka                       | 3000–3999   | `ucieczka.js`          | krainy (tła biegu), chmura Pracu                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `tory`              | Sowie Tory                           | 4000–4999   | `tory.js`              | plansze i finał, przeszkody, nad drogą, ozdoby, dziki, ogród finału                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `chmury`            | Sowa w Chmurach                      | 5000–5999   | `chmury.js`            | krainy, bonusy, platformy, przeszkody i znaki                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `ogrody`            | Sowie Ogrody                         | 6000–6999   | `ogrody.js`            | tła rozdziałów, zdarzenia, rośliny każdego rozdziału (5 etapów)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `lacz`              | Łącz i Hoduj                         | 7000–7999   | `lacz.js`              | szklarnia, od zadania 6.12 I3 ikonki w oknach (pomieszczenia i towary Kramu z `LaczIHoduj/icons.js`), przeszkody, kózki, karty zamówień, łańcuchy roślin, hybrydy                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `trojki`            | Sowie Trójki                         | 8000–8999   | `trojki.js`            | plansze, kafelki, moce, przeszkody, jajka/gniazda/taśma/dymki, od zadania 6.12 I4 serduszko (`drawHeart`), miny Sówki                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `fiolki`            | Sowie Fiolki                         | 9000–9999   | `fiolki.js`            | fiolki (stany, 12 ułożonych kolorów), ikony poziomów, drzwi pracowni, przyciski, miny Sówki, obrazki instrukcji                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `farma-miejsca`     | Sowia Farma — miejsca                | 10000–10199 | `farma-swiat.js`       | farma (start, rozbudowa, pory roku), pogoda, Sowiogród, dom, szklarnia                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `farma-rosliny`     | Sowia Farma — rośliny                | 10200–10999 | `farma-rosliny.js`     | rośliny pola, ogrodu, szklarni, palmiarni, domowe i stawu — 5 etapów (wspólne rysunki wczesnych etapów raz), ikony nasion/sadzonki i plonu; od R7 — efekty roślin niezwykłych (`farma:niezwykla:<id>`: gotowa roślina z poświatą na tle wieczoru, z iskierkami albo z nasionkami-sówkami — warstwa `createMagicLayer`, powtarzalne losowanie); od Z1 dział pomija roślinki-zwierzątka z Zagrody (kategoria `zagroda`) — dostaną własny dział                                                                                                                                                                                       |
| `farma-elementy`    | Sowia Farma — elementy farmy         | 11000–11499 | `farma-elementy.js`    | kafelki uprawy, urządzenia, obiekty, budynki, płot, drzewa, szkodniki, ozdoby z Przytulnego Gniazdka                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `farma-ikony`       | Sowia Farma — ikony przedmiotów      | 11500–11999 | `farma-ikony.js`       | narzędzia (5 poziomów), narzędzia z Butiku, plecak, nawozy, rzeczy specjalne, łupy z wypraw i runo Lasu za farmą, skamieniałości, jakość, pogoda, ikonki Poranka, mapa i górny pasek, serduszka, kopalnia (klasy, miejsca, umiejętności)                                                                                                                                                                                                                                                                                                                                                                                           |
| `farma-miasto`      | Sowia Farma — Sowiogród i mieszkańcy | 12000–12499 | `farma-miasto.js`      | mieszkańcy (portrety), wędrowni goście (portrety, wozy na Placu wędrowców, pusty plac), znaczki prezentu i urodzin, sklepy (otwarte i zamknięte), ulica i port, festyn                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `farma-wnetrza`     | Sowia Farma — wnętrza                | 12500–12999 | `farma-wnetrza.js`     | meble, kalendarz (4 pory roku), gablota, miejsca na rośliny, ozdoby domu                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `farma-wyprawy`     | Sowia Farma — wyprawy                | 13000–13999 | `farma-kopalnia.js`    | przedsionek, poziomy każdej strefy, kamienie i przeszkody, rzeczy na poziomach, znaleziska (w lesie tylko `FOREST_MUSHROOMS` — to, co gra kładzie na podłodze), przeciwnicy, bossowie, strzały, efekty walki                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `farma-stroje`      | Sowia Farma — stroje i rzeczy wypraw | 14000–14499 | `farma-stroje.js`      | Sówka w stroju każdej klasy, wygląd z Butiku na Sówce, broń, druga ręka, stroje, amulety, mikstury, ikony wyglądu                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `farma-przyjazn`    | Sowia Farma — ikonki przyjaźni       | 14500–14999 | `farma-przyjazn.js`    | kwiatki przyjaźni (pełny, w trakcie, pusty, rząd 10), ikonki przy tekstach (prezent, balonik, list, serduszko, uśmiech, chmurka, ptaszek, pytajnik, wóz wędrowca)                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `farma-kuchnia`     | Sowia Farma — kuchnia                | 15000–15499 | `farma-kuchnia.js`     | dania (46 — ikony z plecaka, okna „Kuchnia” i Koszyka na drogę; od Z3 także 13 dań z Zagrody, od L6 5 leśnych przysmaków), do kuchni (mąka, cukier), sprzęt kuchni (piekarnik, miedziane garnki)                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `farma-zagroda`     | Sowia Farma — Zagroda                | 15500–15999 | `farma-zagroda.js`     | roślinki-zwierzątka (5 etapów — wspólny kiełek czterech roślinek z Zagrody raz, kiełek Kaczeńczyka na wspólnej karcie roślin stawu w `farma-rosliny`; ikony sadzonek i składników), składnik dodatkowy (kłębek wełny), Zagroda na farmie (prawdziwy renderer: miejsce przed budową, poziomy 1–3, cała farma z Zagrodą; legowisko suche i podlane, tabliczki „Tu będzie zagroda” i „Zagroda”, korytko, serduszko pogłaskanej roślinki)                                                                                                                                                                                              |
| `farma-pralnia`     | Sowia Farma — Pralnia pod Bąbelkiem  | 16000–16499 | `farma-pralnia.js`     | pralnia na ulicy (fasada odnowiona i z szyldem — bez fasady „Wkrótce otwarcie”), wnętrze pralni (prawdziwy renderer: cała pralnia na start, sklep w połowie i w pełni rozbudowany, ściana z drzwiami tarasowymi, podwórko w słońcu z dwoma sznurkami, w deszczu i w śniegu, porwana skarpetka), rzeczy do prania (14 rzeczy, mokre pranie, jedna skarpetka), kosze (karteczki, gotowy, Wielkie pranie), urządzenia i znaczki (balia, pralka w trakcie prania, deski, „gotowe”, kółko postępu, bańka, sowy-roboty śpiące i zacięte), minigra prasowania, ikony urządzeń w sklepach (`sprzet:<id>`, szpulka nici), ikonki SVG pralni |
| `farma-las`         | Sowia Farma — Las za farmą           | 16500–16999 | `farma-las.js`         | scena Lasu (pierwszy dzień wiosną, Grzybowy zagajnik i Dziczy zakątek jesienią, Ćmia polanka, Las zimą, od L5 Ćmia polanka wieczorem z latarenką — prawdziwy renderer), chochliki Pracu Pracu (5 rodzajów w spoczynku z dymkiem i w ucieczce), od L5 ćmy z Albumu ciem (12 ciem i szara sylwetka), obiekty Lasu (od L5 gałąź na latarenkę pusta, z latarenką i wieczorem; wejście do kopalni otwarte i zabite deskami, furtka „Na farmę”, krzak w 4 porach roku i z kózką, legowisko ze śpiącymi dzikami, korytko, stos maili po 0–2 huknięciach, mgiełka)                                                                         |
| `farma-przychodnia` | Sowia Farma — Przychodnia „Anty-Bul” | 17000–17499 | `farma-przychodnia.js` | budynek i wnętrze (prawdziwy renderer), lekarze (`drawDoctor`, u Niekcieja z „z z z”), tabliczki i plakaty nad stanowiskami, znaczki i ikonki                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `eventy`            | Sowie Eventy                         | 18000–18499 | `eventy.js`            | dla każdego eventu: rysunki w grach i w oknie Dziupli, sceny rozmów, podejrzani i dowody, esencje, adresaci na znaczkach, zadania albo zapasy i pranie, potwory z Księgi (`SowieEventy/<event>/grafiki.js`, `SowieEventy/postapo/ubrania.js`, `SowieEventy/sowiedzmin/rzeczy.js`, `SowieEventy/duszki/duchy.js`, `SowieEventy/zombie/lekarze.js`, `SowieEventy/mistrz/` — `rzeczy.js`, `koza.js`, `kostki.js`, `przygody.js`); do rysunków z napisem `zCzcionka(svg)` wkłada `assets/fonts/fredoka-700.woff2` (base64 w `@font-face`), bo obrazek SVG nie widzi czcionek strony                                                    |
| `pupil`             | Sowi Pupil                           | 18500–19999 | `pupil.js`             | zwierzątka (3 gatunki, 4 etapy, 3 umaszczenia), dorosłe charaktery, ruchy, popisy, sztuczki, oczy, miejsca do spania i naczynia Humbaczka, pokoiki, karma, zabawki, ubranka i rzeczy z Kramiku, zabawy (obrazki i plansze), mycie i Apteczka, pocztówki Babci Uszatki, ikony i drobiny, obrazki karty i instrukcji                                                                                                                                                                                                                                                                                                                 |
| `eventy-dalej`      | Sowie Eventy — część druga           | 20000–20999 | `eventy-dalej.js`      | dodatek do „Krytycznego Hu-hu”: rzeczy, stoły, kostki, postacie, sceny i zakończenia trzech nowych przygód oraz nowe sceny czterech pierwszych; rysunek bez opisu zatrzymuje stronę Atlasu, więc żaden nie zginie                                                                                                                                                                                                                                                                                                                                                                                                                  |

Następny dział Farmy zaczyna się od 17500, a następna nowa gra — od 21000. Następne eventy idą do działu `eventy-dalej`, bo `eventy` ma tylko 97 wolnych numerów.

**Zasady treści:** opisy krótkie i proste, po polsku, dla właściciela (nie dla programisty). Kozie odmiany roślin
(`from` w `SowiaFarma/data/plants.js`, np. Kozi kalafior) są w atlasie z dopiskiem „Niespodzianka — nie opisujemy jej
graczom (README, teksty w grze).” — także ikona plonu; niespodzianka pokazuje tylko etapy 3–4 (wcześniej wygląda jak
roślina-matka) i nie ma ikony nasion. Te same rysunki nie dostają dwóch numerów (np. zraszacz na polu i w plecaku —
jeden wpis z opisem obu miejsc); wyjątek: czapki z Butiku na Sówce i jako ikona (różne kadry tej samej funkcji —
opis grupy mówi, że zmiana jednej zmienia obie). Dwie karty nie pokazują też tego samego obrazka:

- **Wspólne rysunki roślin** — na wczesnych etapach wiele roślin ma w grze ten sam rysunek (np. jeden kiełek dla
  ok. 25 roślin pola i ogrodu). `farma-rosliny.js` liczy dla każdego pokazywanego etapu (`shownStages` — niespodzianki
  tylko 3–4) klucz `<tło>#<cropSignature(id, etap)>`, gdzie tło to `grzadka` dla pola, ogrodu i szklarni (`ON_BED`),
  a dla innych miejsc nazwa miejsca (inny kolor tła karty). Rośliny z tym samym kluczem (mapa `SHARED`, kolejność
  `PLANTS`) dostają **jedną kartę** przy pierwszej z nich (jej klucz i numer ID): nazwa „<Etap> — wspólny rysunek”
  (`capital(STAGES[etap])`), „Co to”: „Etap N z 4: <etap>. Ten sam rysunek mają: A, B, C.” (gdy lista obejmuje kilka
  miejsc — z dopiskiem „(pole)”, „(ogród)”… z `PLACE_WORD`), „Kiedy”: miejsca z `PLACES` złączone „ i ”, „zaraz po
  posadzeniu” (etap 0) albo „w czasie wzrostu”. U pozostałych roślin ten etap nie ma karty (ich dawne klucze — numery
  wycofane). Nota działu mówi, że zmiana takiego rysunku zmienia wszystkie rośliny z listy.
- **Chmura Pracu** w Sowiej Ucieczce — sceny na 600 m (karta „daleko” na 300 m byłaby obrazkiem krainy Łąka).
- **Gatunki sów** — bez karty zwykłej Sówki (to ID 1000 „Sówka stoi”; opis tej pozy o tym mówi).
- **Złota różdżka** (14023) — w grze kute różdżki mają trzonek z metalu poziomu, więc nie wygląda już jak Różdżka
  z gałązki (14012). Wyjątków nie ma: test e2e wymaga, żeby żadne dwie karty nie miały tych samych pikseli.

### `kit.js` — przybory wspólne

- `atlasOf(name, catalog = SPRITES, transform = null)` — atlas `createAtlas({ catalog, baseUrl: SVG_BASE, transform })`
  zbudowany raz w gęstości 220 px na jednostkę (pamięć po `name`); `worldAtlas()` — wspólny atlas Sowiego Świata,
  `speciesAtlas(id)` — Sówka w kolorach gatunku: `atlasOf(\`gatunek:${id}\`, SPRITES, speciesTransform(id))`
(`speciesTransform`z`shared/world/species.js` przyjmuje **identyfikator** gatunku — podany obiekt dawał wszędzie
  zwykłą Sówkę; poprawione 2026-12-07).
- `svgImage(text)` — `Image` z `data:image/svg+xml` (pamiętany, po `decode()`); `drawSvg(context, text, w, h, { pad = 10,
color })` — SVG z kodu gry (pisany do wstawienia w stronę: bez `xmlns` i wymiarów, z klasą) dopasowany do okienka
  z marginesem: dopisuje przestrzeń nazw, `width`/`height` z `viewBox` i `color` (kolor dla `currentColor`), usuwa
  pierwszy atrybut `class`.
- `drawSprite(context, atlas, name, w, h, { pad = 10, catalog, ...options })` — grafika z atlasu jak największa na
  środku okienka (z kotwicą z katalogu); `fill(context, w, h, color)` — tło.
- `offscreenView(w, h, minWorld)` — płótno poza stroną z widokiem Sowiego Silnika (`createView`, gęstość 2) dla
  prawdziwych rendererów scen; `copy(context, canvas, w, h)` i `copyRegion(context, canvas, [x, y, w, h], w, h,
ratio)` — przeniesienie całości albo wycinka; `pageCanvas(w, h)` — płótno chwilowo wstawione do strony (poza
  ekranem) dla rendererów mierzących układ strony (Sowie Ogrody, Łącz i Hoduj), zwraca `{ canvas, remove }`.

### `sekcje/farma-kit.js` — przybory działów Sowiej Farmy

- `FARMA = ["Sowia Farma"]`, `TILE = 96`; `FARMA_SPRITES` — wycinek katalogu jak w `SowiaFarma/main.js` (Sówka,
  garderoba, humbak, stojące kózki), `farmaAtlas()`; `crops = createCropPainter()`, `items = createItemPainter({ crops })`
  — ci sami malarze z pamięci co w grze.
- `DAY = { wiosna: 14, lato: 42, jesien: 70, zima: 98 }` — dni do scen: 14. dzień pory roku, bo 10. to festyn
  (`FESTIVAL_DAY`) i miasteczko miałoby wtedy ozdoby festynu.
- `farmState(levels = {}, fill = null)` — `defaultState("atlas-grafik")`, dzień `DAY.lato`, `town.hearts = 40`
  (najwyższa Ranga Miasteczka — wszystkie sklepy otwarte), poziomy rozbudowy z `levels`, `syncAreas`, potem `fill(state)`.
- `farmaScene(context, w, h, { scene = FARM, state, at, look, minWorld = { width: 9, height: 7 }, mine, evening })` —
  scena prawdziwym `createWorldRenderer` (pogoda z `random: () => 0.5`, czas 1, animator sowy z `random: () => 0.5`):
  Sówka w `at` (kafelek; domyślnie start sceny), kamera za nią; `look` — środek kadru w jednostkach świata (wycinek
  jednej rzeczy — Sówka wtedy w (-40, -40), poza kadrem, chyba że podano `at`); `mine` — `{ light, outfit }` dla
  wypraw (ciemność liczona od Sówki, więc poziomy mają Sówkę w `level.start` i światło 7). Pora roku wynika
  z `state.day` jak w grze.
- `recordingCanvas(width, height)` — udawane płótno do odcisków (`{ width, height, log, getContext }`):
  `getContext()` zwraca `Proxy`, który każde wywołanie metody zapisuje w `log` jako `nazwa(arg,…)` (liczby zaokrąglone
  do 0,001, inne płótno z `log` jako `obraz`, pozostałe obiekty jako `obiekt`), a każde ustawienie właściwości jako
  `nazwa=(wartość)` (wartość zostaje do odczytu); `create…Gradient/Pattern` zapisuje wywołanie i zwraca obiekt, którego
  `addColorStop` zapisuje `stop(…)`; `measureText(text)` → `{ width: długość × 10 }`, `isPointInPath/Stroke` → `false`,
  `canvas` — samo płótno. `cropSignature(id,
stage)` — malarz `createCropPainter({ createCanvas: recordingCanvas, limit: 100000 })` rysuje etap w 168 px na takim
  płótnie i zwraca `log.join("|")`: ten sam tekst = ten sam obrazek (bez rysowania pikseli).
- `inTiles(context, x, y, unit, draw)` i `drawIcon(context, w, h, source, size)` — rysowanie w kafelkach i ikona
  z malarza na środku okienka. Karty rysowane wprost (bez sceny) wołają najpierw `setSeasonLook("lato")`, bo wygląd
  pory roku jest globalny i zostaje po poprzedniej scenie.

Wzorce działów Farmy: wycinek sceny (`look` + `minWorld` = `size`, karta `cardOf(size, scale)` → px), ikona
(`items.canvasFor/toolCanvas/gearCanvas/bagCanvas/weatherCanvas(…, 200)` na tle `#fff6e3`, 104 px w okienku 130 × 130),
rysunek wprost funkcją gry na tle (np. `onGrass`, `onFloor` z podłogą strefy wyprawy), Sówka w stroju
(`drawOutfit(…, layer: "behind")` → `drawOwl` → `drawOutfit(…, layer: "front")`, tło `#efe3cf`), SVG z tekstu
(`drawSvg`, tło `#fff6e3`).

### `atlas.js` — strona

- `render()` — dla każdego działu link w spisie (`<a href="#dzial-<id>">tytuł <span>(liczba)</span></a>`), sekcja
  `section.atlas-section#dzial-<id>` z `h2`, notą `p.atlas-section-note`, grupami `div.atlas-group` (`h3`, nota,
  `div.atlas-grid`). Licznik: „Grafik w atlasie: N.”
- `buildCard(entry, section)` — `article.atlas-card#id-<ID>` (bez numeru — `id` z klucza i ostrzeżenie w konsoli):
  płótno `canvas.atlas-preview` (`width/height` = rozmiar × `RATIO` = min(2, max(1, devicePixelRatio)),
  `aspect-ratio` i `max-width` z rozmiaru, `role="img"`, `aria-label` = nazwa), `p.atlas-id` „ID 1234”, `h4` nazwa,
  `dl` z „Co to”, „Kiedy”, „Gra”/„Gry” (gdy kilka gier). `data-search` — ID, nazwa, opisy, gry i tytuł działu małymi
  literami.
- `drawCard(card)` — rysuje raz (obietnica pamiętana): `setTransform(RATIO…)`, `lineJoin/lineCap = "round"`, `bg`,
  `draw` w `save/restore`; potem sprawdza co siódmy piksel, czy coś różni się od pierwszego (inaczej „pusty”).
  Wyjątek → `console.error`, klasa `is-error` i `p.atlas-error` „Błąd rysowania: …”. Wynik `{ ok, blank, error }`.
- `watch()` — `IntersectionObserver` z `rootMargin: "800px 0px"`: podgląd rysuje się, gdy karta zbliża się do ekranu.
- `filter()` — na każde `input` wyszukiwarki: sama liczba → numery ID zaczynające się od niej, inaczej szukanie
  fragmentu w `data-search`; puste grupy i działy znikają; licznik „Pasuje: X z N.”
- Po starcie `location.hash` (np. `#id-1012`, `#dzial-tory`) przewija do celu; `:target` karty ma złotą obwódkę.
- Hak testów `window.atlasGrafik = { count(), keys(), drawAll() }` — `drawAll` rysuje wszystkie karty po kolei
  i zwraca `{ drawn, errors, blank, missingIds }`.

### `atlas.css` — wygląd

Czcionka Fredoka (z `shared/world/tokens.css`, waga 500, nagłówki 700), kolor tekstu `var(--kontur)`; tło strony —
gradient `var(--niebo-gora)` → `var(--niebo-dol)` na 420 px. Nagłówek i treść max 1280 px, `h1` 30 px, wstęp 17 px
(max 760 px). Wyszukiwarka: pole min. 44 px wysokości, ramka 3 px `var(--kontur)`, zaokrąglenie 999 px, białe tło.
Spis: pigułki (min. 36 px, ramka 2 px, 15 px, liczba `#8a7f99`). Działy: `h2` 26 px (odstęp 28 px), `h3` 20 px, noty
`#6b5f7a`. Siatka `repeat(auto-fill, minmax(230px, 1fr))`, odstęp 12 px. Karta: biała, zaokrąglenie 18 px,
padding 10 px, cień `0 6px 18px rgba(59, 47, 74, 0.12)`, `scroll-margin-top: 16px`, `:target` — obwódka 4 px
`var(--zloto)`. Podgląd: pełna szerokość, zaokrąglenie 12 px, szachownica `#fbf7f0`/`#f1eadf` (20 px — widać
przezroczystość). Plakietka ID: `var(--zloto)`, 15 px, 700, zaokrąglenie 999 px. `h4` 17 px; opis 14 px, `dt` pogrubione
z „: ”, każdy `dd` kończy wiersz. Błąd: przerywana obwódka 3 px `var(--pracu)` i tekst 13 px w tym kolorze.

### Dodawanie grafiki (zasada 6 w `AGENTS.md`)

1. Dopisz wpis `item(...)` w odpowiedniej grupie działu w `Uzyte_Grafiki/sekcje/` (nowy dział: nowy moduł z własnym
   zakresem ID i jedna linijka importu oraz pozycji w `SECTIONS` w `sekcje/index.js`). Rysuj kodem gry — bez kopii
   grafiki.
2. `node scripts/atlas-id.mjs` — numer ID dla nowego wpisu (`atlas-id.js` idzie do commita).
3. Sprawdź podgląd na stronie (`npx http-server -p 4183` w katalogu głównym → `/Uzyte_Grafiki/Atlas_Grafik.html`)
   i opis z tym, co naprawdę widać.
4. Testy: `node --test tests/unit/atlas-grafik.test.mjs` i e2e `tests/e2e/atlas-grafik.spec.js`.

### Testy

- `tests/unit/atlas-grafik.test.mjs` — działy: `id` z małych liter i myślników, bez powtórzeń, tytuł, rosnące
  i rozłączne zakresy, niepuste grupy; wpisy (ponad 1400): unikatowe klucze, niepuste `name`/`what`/`when`, `games`
  jako niepusta tablica, `draw` — funkcja, rozsądny `size`, bez „undefined”/„NaN”/„[object” w tekstach; numery ID:
  bez powtórzeń, każdy wpis ma numer z zakresu swojego działu; każda kozia odmiana (`from`) ma w opisie
  „Niespodzianka”.
- `tests/e2e/atlas-grafik.spec.js` — strona bez błędów w konsoli; ponad 1400 kart z unikatowymi kluczami;
  `drawAll()` bez błędów, bez pustych podglądów i bez kart bez numeru; **żadne dwie karty nie mają tych samych
  pikseli** (`canvas.toDataURL()` po narysowaniu; lista powtórek musi być pusta); każdy dział ma link w spisie (ok. 16 s).

## Stałe zasady pracy i decyzje (przeniesione 2026-12-07 z usuniętych Analiz 3, 4 i 7b)

### Zasady przy każdej zmianie (wymagania właściciela; dawna Analiza 3, rozdz. 8.1 — stan z 2026-12-07)

1. **Baza:** własny projekt Firebase `sowiegry-1e1f9` (od 2026-11-23). Kod SowieGry czyta i pisze **wyłącznie**
   w kolekcji `sowiegry` (podkolekcje `sowiegry_gry`, `sowiegry_historia`) i w portfelu
   `sowiegry_wypluffki/portfel` (podkolekcje `wypluffki_prosby`, `wypluffki_historia`) — pilnuje tego
   `tests/unit/architecture.test.mjs`.
2. **Nic nie zapisujemy do produkcyjnej bazy** — ani ręcznie, ani uruchamiając aplikację podłączoną do produkcji.
   Testy tylko na emulatorze Firestore (projekt `demo-sowiegry`, adres `?cloud=emulator&projekt=…`) albo
   w pamięci (`?cloud=memory`). Fikstura e2e przerywa każde żądanie do `*.googleapis.com` i oblewa test.
3. **Reguły Firestore są opublikowane** (ostatnio 2026-12-29, z grami `fiolki` i `pupil`). `firestore.rules` w repo to ich dokładna
   kopia — **nie zmieniać i nie publikować**. Gdyby zmiana była konieczna (np. nowa gra na liście gier
   `sowiegry_gry/{gra}`): zatrzymać się i zapytać właściciela; publikuje on ręcznie w konsoli Firebase, potem nowy
   odcisk w `tests/unit/firestore-rules.test.mjs`. Do publikacji nowa gra zapisuje się tylko w pamięci strony
   (bramka zapisu `GAME_IDS` w `shared/sowie-cloud.js`).
4. Jeden profil, hasło **`huhu`** (bez rozróżniania wielkości liter i spacji).
5. **Nigdy `localStorage.clear()`** — domena jest współdzielona z innymi stronami właściciela. `localStorage`
   i `sessionStorage` tylko w `shared/sowie-cloud.js`.
6. Identyfikatory gier `runner`, `jumper`, `sowa3`, `ogrody`, `szklarnia`, `trojki`, `farma` są stałe.
7. **Telefon najpierw:** e2e na profilach telefonów (Playwright, tylko Chromium — decyzja z 2026-11-29). Nie
   uruchamiać `playwright install` tam, gdzie przeglądarki są już zainstalowane.
8. `AGENTS.md`: po każdej zmianie kodu gry — jej `docs/Documentation.md` (dokładny opis kodu, ma wystarczyć do
   odtworzenia 1:1) i `docs/README.md` (instrukcja dla gracza po polsku); zmiana części wspólnych — także `docs/`
   w katalogu głównym.
9. **Przed każdym wypchnięciem na `main`: pełny `npm test` na zielono** (składnia, lint, formatowanie, HTML, testy
   jednostkowe, reguły, e2e). Nie wyłączać ani nie pomijać testów. Małe kroki; **komunikaty commitów po polsku**
   ze stopką autorstwa.
10. Każdy skończony etap od razu na `main` (i na gałąź roboczą) — właściciel testuje na żywo, bez testowych
    linków. Po wypchnięciu sprawdzamy CI i nie zostawiamy czerwonego `main`. Przy okazji patrzymy, ile trwał przebieg —
    limit jednej części to 75 minut (rozdz. „CI”, „Uwaga o czasie testów”).
11. Jeżeli w trakcie prac da się normalnie grać — praca idzie dalej. Część, w której gracz mógłby coś zepsuć (np.
    zapisać błędny stan), jest zamknięta napisem „wkrótce otwarcie”. Większa przebudowa gry — najpierw jako podgląd
    (`preview` w rejestrze), podmiana po akceptacji właściciela.
12. **Ikonki rysowane jako SVG** w stylu Sowiego Świata (kontur `#3b2f4a`, pastelowe kolory, biały błysk) — bez emoji
    (od 2026-12-06).
13. **Atlas grafik:** każda nowa albo zmieniona grafika trafia do `Uzyte_Grafiki/Atlas_Grafik.html` (nowe ID,
    opis: co przedstawia, kiedy się wyświetla, w której grze) — rozdział „Atlas grafik” wyżej. **Kolejność (od
    2026-12-13, prośba właściciela):** atlas uzupełniamy **na końcu** — najpierw zmiana w grze, dokumentacja
    i wypchnięcie na `main`, dopiero potem osobny commit z atlasem (też na `main`). **Bez grafik tymczasowych
    (2026-12-14, prośba właściciela):** tymczasowych grafik typu „Wkrótce otwarcie” (np. zamknięta Pralnia pod
    Bąbelkiem z zabitymi oknami i kartką — przed odnowieniem) nie dodajemy do atlasu.
14. Kozie odmiany roślin w Sowiej Farmie (np. Kozi kalafior) to niespodzianka — tylko w Documentation i Analizach,
    nigdy w README ani w tekstach w grze. Sowia Farma nie wchodzi do wersji demo (2026-12-15, ostatecznie: „Farmy nie
    będzie w demo.”).
15. **Stare dane w dawnym projekcie Firebase** (`rpg-dataslate-relay` — archiwum po przeniesieniu bazy 2026-11-23):
    „Tego nigdy nie ruszasz. Sam to usunę.” (2026-12-15) — nie czytamy, nie kopiujemy, nie zmieniamy i nie kasujemy
    tych danych (także skryptem `scripts/kopia-firestore.mjs`); usuwa je właściciel.

### Praktyczne wskazówki techniczne (dawna Analiza 3, rozdz. 8.3)

- **Wersja Playwrighta** jest przypięta (1.56.1), a testy w GitHubie biegną na `ubuntu-24.04`. Nowsza wersja i powrót na
  najnowszy system — osobny, mały etap, gdy GitHub wycofa obecny system maszyn (decyzja z 2026-12-15).
- **Testy lokalnie:** `npm test` (ok. 40 min). Pojedynczy plik: `node --test tests/unit/<plik>.test.mjs`; e2e:
  `npx firebase emulators:exec --only firestore --project demo-sowiegry "npx playwright test tests/e2e/telefon/<plik>.spec.js"`.
- **Ręczne zrzuty:** `npx http-server . -p 4191 -c-1 -s` i skrypt Playwright (Chromium) z `?cloud=memory&seed=…`
  oraz odblokowanym urządzeniem (`localStorage["sowiegry:urzadzenie"] = {"unlocked":true,"deviceId":"d-test01","cleaned":true}`
  w skrypcie startowym kontekstu testu, nigdy w kodzie gry). Skrypt spoza repozytorium uruchamiać z
  `NODE_PATH=$PWD/node_modules`. Zatrzymanie serwera: `pkill -x http-server` (**nie** `pkill -f …` — dopasowuje
  własną powłokę).
- **Nowy folder gry** wymaga dopisania go do: `eslint.config.js` (moduły ES), `package.json` (`format`,
  `format:check`, `html`), `tests/unit/architecture.test.mjs` (`gamePages`, `projectScripts`),
  `tests/unit/pwa.test.mjs`, `tests/unit/owl-gallery.test.mjs`; folder ma `package.json` z `{"type":"module"}`.
- **Rejestr gier** (`shared/sowie-platform.js`): podgląd = `preview: { path, name }`; po podmianie: `name`, `path`,
  `rebuilt: true`, bez `preview`. `SowieCloud.currentGame()` rozpoznaje stronę po `path` albo `preview.path`.
- **Service worker** (`sw.js`): podnieś `VERSION`, gdy zmienia się lista `SHELL` albo strategia.
- **Dźwięk:** efekty i muzyka z `scripts/make-audio.mjs` (deterministycznie); budżet gry < 800 KB (gzip) — lista
  `GAME_SOUNDS` w `config.js` gry ogranicza wczytywane efekty.
- **Komunikaty w grze:** najwyżej 1 naraz (`shared/ui/toasts.js`, `maxQueue: 3`, `priority`); wskazówki sterowania
  dostają `priority: 2`.
- **Przesunięcia palcem w e2e:** tylko przez `swipe(page, from, to)` z `tests/e2e/fixtures.js` (zdarzenia wskaźnika
  w jednym kroku strony) — `page.mouse.move(…, { steps })` pod obciążeniem trwa ponad 200 ms i gra uznaje gest
  za przeciąganie.
- **Losowość poboczna:** nowa losowość w biegu, biorąca liczby z głównego `rng`, zmienia dalszy przebieg (np. trasy
  plansz). Dla elementów pobocznych osobny generator z ziarna (``createRng(`${seed}|nazwa|${plansza}`)``).
- **E2e czeka na stan gry** (`expect.poll`), a nie na `waitForTimeout`; długie fragmenty przewijają haki gier
  (np. `SowieTory.advance(s)`).

### Zasada „nic nie ginie” — jak zmieniamy gry na produkcji (dawna Analiza 4, rozdz. 2)

Gry działają na prawdziwych zapisach (Firestore). Każda zmiana spełnia:

1. **Identyfikatory zostają na zawsze.** Rozdziały, rośliny, ulepszenia, łańcuchy roślin, poziomy, pomieszczenia,
   strefy, gatunki sów, zdjęcia, przedmioty i postacie — nowe tylko dopisujemy **na końcu** list; żadnego nie
   usuwamy, nie przenumerowujemy i nie zmieniamy mu identyfikatora (nazwę widoczną dla gracza można poprawić).
   Przykład: postęp odnowy w Łącz i Hoduj to liczba wykonanych etapów liczona po kolei (`renovation()`), więc
   pomieszczenie wstawione w środek listy przesunęłoby postęp.
2. **Wersje zapisów bez zmian, nowe pola z wartościami domyślnymi.** Wczytywanie (`loadState` i podobne) zachowuje
   nieznane pola i uzupełnia brakujące.
3. **Zbiory „tylko przybywa”** (kupione gatunki, stroje, odblokowane zdjęcia, rzeczy) nie mogą się zmniejszyć przez
   zapis z innej strony, starszej wersji aplikacji albo drugiego urządzenia; zmiana postaci zapisu — przez **sumę**
   starej i nowej postaci, przez okres przejściowy zapisujemy obie.
4. **Wycofanie zmiany nie może kasować postępu:** nieznane przedmioty, rośliny i pola są przechowywane, a nie
   usuwane.
5. **Testy tylko na emulatorze i w pamięci**, nic ręcznie w produkcyjnej bazie. Naprawa zapisów — kodem gry, który
   zadziała, gdy gracz otworzy stronę.
6. **Service worker:** nowa wersja (`VERSION` w `sw.js`) przy każdej zmianie listy plików. Zdjęcia, czcionki
   i dźwięki są brane najpierw z pamięci telefonu, więc podmieniony plik musi mieć **nową nazwę**.

### Wypluffki — czego nie sprzedajemy i „Parodia, ale bez natręctwa” (dawna Analiza 7b, rozdz. 10–11)

Wypluffki kupują **wygląd**. Nie do kupienia za Wypluffki (żadnych ułatwień):

| Nie do kupienia                                                                                                              | Dlaczego                                          |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| piórka, XP, poziomy Sowiej Akademii                                                                                          | to „punkty z gier”                                |
| zdjęcia Galerii, ozdoby Dziupli za cele, roślinki z gier na półkę                                                            | to nagrody za granie                              |
| dodatkowe życia, serduszka, dłuższe kózki, tarcze, magnesy                                                                   | ułatwienia w grach zręcznościowych                |
| ulepszenia, nasiona, nawozy, przyspieszenia w Sowich Ogrodach i Łącz i Hoduj                                                 | ułatwienia w grach idle                           |
| ruchy, moce, „Sowia pomoc”, omijanie poziomów w Sowich Trójkach (poziomy z gwiazdkami)                                       | ułatwienia                                        |
| Dziupaki, nasiona, plony, pogoda, szybszy wzrost, ochrona przed szkodnikami, większy plecak, kózka-pomocnica w Sowiej Farmie | ułatwienia                                        |
| poziomy kopalni, „wskrzeszenie” po omdleniu, skróty w dół, ruda, łupy, odsłanianie drabiny                                   | ułatwienia w Kopalni                              |
| zadania i osiągnięcia Akademii za wydawanie Wypluffków; wymiana Wypluffków na piórka i odwrotnie                             | pośrednia wymiana na piórka („Kantor: nieczynne”) |

Wyjątki (decyzje właściciela): miejsca 4 i 5 na półce Dziupli (za granie albo za Wypluffki); Wypluffkowy nawóz
jakości (działa dokładnie jak Złoty nawóz, paczka po 10); narzędzia Farmy z ograniczoną liczbą użyć (50 użyć, potem
własne narzędzie — `PREMIUM_TOOLS` w `SowiaFarma/data/items.js`); w Kopalni mikstury (zapasy), Packa na muchy
(10 uderzeń), bronie klasowe na 5 wypraw i stroje klas „tylko wygląd”; w Sowich Trójkach ruchy **tylko w trybie bez
końca** (`trojki:ruchy-5`, `trojki:ruchy-15`, `wyjatek: "ruchy"`) — poziomy z gwiazdkami muszą dać się przejść na
3 gwiazdki bez dokupionych ruchów. Test katalogu (`tests/unit/wypluffki.test.mjs`) dopuszcza tylko wygląd i listę
wyjątków.

**„Parodia, ale bez natręctwa”** (zasada potwierdzona 2026-11-24): żadnych okienek w trakcie gry, przy jej starcie
ani przy wyjściu — w grach Wypluffków nie widać (wyjątek: okno „Ojej, koniec ruchów” trybu bez końca w Trójkach),
widać tylko to, co gracz założył; w Dziupli licznik, Wypluffkomat i jedna ulotka; Sówka wspomina o ofercie najwyżej
raz dziennie (do wyłączenia: „Komentarze sowy”); pulsowanie i animacje znikają przy ograniczeniu ruchu i wyłączonych
„Efektach”; język krótki, ciepły i z humorem, bez straszenia.

## Wydajność — przegląd końcowy (E9e, Analiza 3 zadanie 9.6)

Pomiar 2026-10-05 w Chromium bez GPU (kontener testowy, profil Pixel 7, `?cloud=memory`, lokalny serwer; spowolnienie procesora przez CDP `Emulation.setCPUThrottlingRate`):

| Strona          | Pliki | Rozmiar (bez zdjęć)        | Gotowe (CPU ×4) |
| --------------- | ----- | -------------------------- | --------------- |
| Menu            | 143   | 517 KB, **218 KB po gzip** | 0,65 s          |
| Sowia Ucieczka  | 162   | 623 KB                     | 1,47 s          |
| Sowie Tory      | 166   | 679 KB, 276 KB po gzip     | 1,55 s          |
| Sowa w Chmurach | 162   | 621 KB                     | 1,14 s          |
| Sowie Ogrody    | 150   | 692 KB                     | 1,17 s          |
| Łącz i Hoduj    | 38    | 606 KB                     | 1,10 s          |

Budżet menu z Analizy 2 (rozdz. 4.1: bez zdjęć < 300 KB, gotowe do dotyku < 1,5 s) jest spełniony; największe pliki to `assets/audio/audio.json` (36 KB po gzip) i dwie czcionki Fredoka (po 15 KB). Zdjęcia Galerii nie są pobierane przy starcie (miniatury WebP dopiero w zakładce „Galeria”). Kolejne wejścia obsługuje service worker z pamięci podręcznej.

Płynność w trakcie gry (4 s, klatki `requestAnimationFrame`): CPU ×1 — Sowia Ucieczka 60 kl./s, Sowie Tory 55, Sowa w Chmurach 60; CPU ×4 — 56 / 23 / 45 kl./s. Profil procesora Sowich Torów (4 s gry): kod JavaScript gry poniżej 10% czasu (najwięcej rysowanie scenografii — `props.js`), reszta to rasteryzacja płótna w programie (kontener nie ma GPU). Na telefonie płótno 2D jest przyspieszane sprzętowo, a Sowie Tory i tak obniżają rozdzielczość (DPR 2 → 1,5 → 1), gdy bieg przez 3 s ma mniej niż 50 kl./s. Wniosek: bez zmian w kodzie; w razie zgłoszeń z konkretnego telefonu — pamięć podręczna obrazów scenografii (rysowanie wektorów raz do płótna pomocniczego).

## Płynność — Analiza 6 (W0–W8, 2026-11-22)

Zgłoszenie: „jak się za dużo dzieje na ekranie to gra laguje” (zwłaszcza Sowie Ogrody; telefon właściciela Redmi Note 10 Pro, MIUI 14, Chrome). Przyczyny i plan — dawna Analiza 6 (w historii repozytorium). Zrobione:

- **automat płynności** (`shared/engine/quality.js`) we wszystkich grach: ostrość płótna 2 → 1,5 → 1 i mniej cząsteczek, gdy telefon nie nadąża, powrót po 20 s płynnej gry; ustawienie „Płynność” (Automatyczna / Zawsze ostro / Oszczędzanie baterii) w menu i w menu pauzy, zapamiętane **na urządzeniu**; propozycja „Oszczędzania baterii” dopiero, gdy automat zszedł najniżej;
- **limit 60 klatek/s** na ekranach 90/120 Hz (Redmi Note 10 Pro ma 120 Hz) i 30 w oszczędzaniu; pętla gier zręcznościowych nadrabia do 0,25 s czasu gry (30 kroków zamiast 12);
- **Sowie Ogrody i Łącz i Hoduj warstwami**: tło i rośliny z pamięci obrazków (odświeżane 10–15 razy na sekundę), rysowanie 60 klatek/s tylko w ruchu (stuknięcia, efekty, półka), w spokoju 30; Zatoka Humbaka bez rysowania ogrodu pod wodą; panel Ogrodów nie przebudowuje się w trakcie przesuwania półki;
- **Sowie Tory**: rekwizyty (regały, lodówki, szyldy, bloki) jako obrazki w pamięci (`PROP_BOUNDS`, `PROP_ANIMATED` w `props.js`); HUD — tekst wyniku najwyżej 10×/s, podskok bez przeliczania układu;
- licznik `?perf=1` (pomiar na telefonie) i skrypt `scripts/perf-bench.cjs` (pomiar w Chromium na profilu Redmi Note 10 Pro: `npm run serve`, potem `node scripts/perf-bench.cjs [--cpu 1,4,6] [--gry …] [--tryb auto|sharp|saver] [--sekundy N] [--url …]`; wynik — tabela Markdown).

Pomiar po zmianach (Chromium bez GPU w kontenerze, profil Redmi Note 10 Pro: 393 × 873 px, gęstość 2,75, CPU ×4, `node scripts/perf-bench.cjs`). „Przed” — Analiza 6, rozdz. 3 (profil 412 × 915, gęstość 2,625); w nawiasie ten sam pomiar wersji sprzed zmian na profilu Redmi. Kontener nie ma karty graficznej, więc liczby pokazują proporcje — ocenę da pomiar `?perf=1` na telefonie (`Analizy/TESTY_NA_TELEFONIE.md`, test P1):

| Gra — scenariusz                            | Przed (×4) | Po (×4)            | Uwagi                                                                                                                              |
| ------------------------------------------- | ---------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Sowie Ogrody — spokój                       | 43         | 58 (gra rysuje 30) | w spokoju gra celowo rysuje 30 klatek/s; wątek zajęty w 65%                                                                        |
| Sowie Ogrody — szybkie stukanie             | 38         | 56                 | ostrość 2 (automat nie musiał schodzić)                                                                                            |
| Sowie Ogrody — zdarzenia i konewka          | 35         | 56                 |                                                                                                                                    |
| Sowie Ogrody — przesuwanie półki            | 42–43      | 59                 |                                                                                                                                    |
| Sowie Ogrody — wszystko naraz               | 33–36      | 56                 |                                                                                                                                    |
| Sowie Ogrody — Zatoka Humbaka (+ stukanie)  | 24–28      | 59                 |                                                                                                                                    |
| Łącz i Hoduj — pełna plansza / przeciąganie | 24 / 22    | 43 / 42            | automat: ostrość 1,5                                                                                                               |
| Sowie Tory — bieg                           | 17 (21,5)  | 38–41              | ostrość 1,5 (przed: 1); przy „Zawsze ostro” (ostrość 2) 32,6; przy ×6: 12 → 16,7, dystans w 6 s 78 → 83 m — gra nie gubi już czasu |
| Sowia Ucieczka — bieg                       | 37 (44–48) | 44–49              | bez zmian w granicach rozrzutu pomiaru (miała już automat ostrości)                                                                |
| Sowa w Chmurach — lot                       | 39 (46)    | 47                 | jw.                                                                                                                                |

Wygląd bez zmian: zrzuty przed / po (Sowie Ogrody — ogród i Zatoka, Sowie Tory — 4 plansze w tej samej chwili biegu) różnią się tylko wygładzaniem krawędzi (średnio < 1 na 255) i fazą machania skrzydeł sowy.

## Dług techniczny i decyzje E9

- **9.5 (decyzja z 2026-11-02):** **b — zrobione:** kod kasujący dawne klucze `localStorage` (`SowieCloud`: `STARE_KLUCZE`, `STARE_PREFIKSY`, `isOldKey`, `cleanupOldKeys`, `removedKeys()`, znacznik `cleaned` we wpisie urządzenia; lista z Analizy 1, rozdz. 12) usunięty — SowieGry niczego nie kasuje z `localStorage` (test jednostkowy, test architektury i `platform.spec.js` to sprawdzają); na telefonie nieotwieranym od września dawne wpisy po prostu zostają, gra ich nie czyta. **a — zrobione** (prośba właściciela z tego samego dnia: „Stare adresy gier (jeżeli już nie są potrzebne) też usuń.”): usunięte foldery `SowaRunner/`, `Sowa3/`, `SowaJumper/`, `SowiaSzklarnia/` (strony-przekierowania i ich dawne `docs/`) oraz `SowieOgrody/nowa.html`. Nic z nich już nie korzystało: menu, `manifest.webmanifest` (`start_url: "./"`) i lista plików service workera wskazują tylko nowe gry; stara zakładka albo ikona z takim adresem pokazuje teraz stronę „404” GitHub Pages. Testy przekierowań usunięte, test architektury pilnuje, że stare adresy nie wrócą; testy przeniesienia zapisu z czasu podglądu (`preview`) otwierają gry pod ich adresami. Wcześniej (E9e) 9.5 było odłożone, bo od E1 (koniec września 2026) nie minęły jeszcze 1–2 miesiące.
- Klasyczne skrypty `sowie-platform.js`, `sowie-cloud.js`, `password-gate.js`, `pwa.js` i `owl-gallery.js` zostają skryptami (nie modułami ES) — wykonują się przed modułami i udostępniają `window.SowieCloud` itd.; przepisanie na moduły nie daje korzyści przy obecnym rozmiarze.
