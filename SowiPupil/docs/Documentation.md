# Sowi Pupil — dokumentacja

Gra o opiece nad zwierzątkiem (Analiza 17, `Analizy/ANALIZA_17_Sowi_Pupil.md`). Identyfikator w bazie i rejestrze: `pupil`
(`GAME_IDS` w `shared/sowie-cloud.js`, `GAME_REGISTRY` w `shared/sowie-platform.js`, ósma gra w menu, `demo: false`). Adres:
`SowiPupil/`. Wszystko jest rysowane kodem jako SVG; jedyne pliki z obrazkami to 11 ubranek z Garderoby
(`assets/svg/kostiumy/`), a karty menu biorą obrazki z `assets/svg/pupil/` (rozdz. „Rejestr, menu i Akademia”).

## Pliki

Zasady (czyste funkcje: dostają zwierzątko albo stan i czas w ms, zwracają nową kopię; nie znają strony, bazy ani zegara):

| Plik            | Zawartość                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------- |
| `config.js`     | wszystkie liczby i dane: potrzeby, etapy, gatunki, karma, zabawy, sztuczki, dolegliwości, pocztówki |
| `potrzeby.js`   | upływ czasu, sen, bałagan, 72 godziny i Babcia Uszatka                                              |
| `dorastanie.js` | etapy, Wielki dzień, charakter, zadbany dzień                                                       |
| `opieka.js`     | karmienie, głaskanie, zabawa, mycie, sprzątanie, sztuczki, dolegliwości                             |
| `state.js`      | zapis: nowy gracz, przygarnięcie, zamiana, Album, wczytanie, łączenie dwóch telefonów, podsumowanie |
| `package.json`  | `{ "type": "module" }` — testy Node czytają te same pliki co przeglądarka                           |

Strona:

| Plik                                             | Zawartość                                                                                         |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `index.html`, `style.css`                        | szkielet strony i wygląd                                                                          |
| `main.js`                                        | przyciski, głaskanie, pętla, zapis, dźwięki, pauza, samouczek, haki testowe                       |
| `scena.js`                                       | warstwy pokoiku, przeliczanie 400 × 440 na ekran, drobiny (serduszka, bąbelki)                    |
| `dotyk.js`                                       | droga palca → liczba głaśnięć, stuknięcie, podwójne stuknięcie, klawiatura                        |
| `zachowanie.js`                                  | co zwierzątko robi samo: spacer, ziewanie, prośby, zabawa zabawką, popis                          |
| `pokoik.js`, `rzeczy.js`, `karma.js`, `ikony.js` | rysunki: wnętrza i łóżka, rzeczy z Kramiku, karma, ikonki przycisków i drobiny                    |
| `zwierzak/kozka.js`, `sowka.js`, `humbak.js`     | rysunki trzech gatunków w czterech etapach                                                        |
| `zwierzak/rysunek.js`, `ruch.js`, `widok.js`     | narzędzia rysowania, animacje, składanie żywego i nieruchomego zwierzątka                         |
| `zwierzak/rekwizyty.js`                          | poduszka, bańka, fontanna z tęczą, bańka-serce i obręcz w popisach i sztuczkach                   |
| `ui/*.js`                                        | szuflada, koszyki, karmienie, mycie, sen, sztuczki, Kramik, Apteczka, Babcia, Wielki dzień, Album |
| `zabawy/*.js`                                    | oprawa zabaw (`index.js`), narzędzia (`rysuj.js`), obrazki wyboru i dziewięć zabaw                |

Testy: `tests/unit/pupil.test.mjs` (zasady, rysunki, animacje), `tests/unit/pupil-swiat.test.mjs` (rejestr, Akademia, menu,
obrazki), symulator gracza `tests/unit/pupil-symulator.mjs`, `tests/e2e/telefon/pupil.spec.js` (ekrany i zapis),
`tests/e2e/telefon/pupil-zabawy.spec.js` z automatycznym graczem `pupil-gracz.js` (dziewięć zabaw).

## Potrzeby

- `NEEDS`: `brzuszek` (dno 30, tempo 16 h), `humor` (30, 20 h), `czystosc` (35, 30 h). Wartości 0–100.
- `decay(id, value, hours)` = `dno + (value − dno) × e^(−hours / tempo)`; wartość nie wyższa niż dno → dno. Wynik nie zależy
  od liczby kawałków przerwy, więc gra liczy potrzeby tylko przy wejściu i co klatkę zegara, bez „nadrabiania”.
- `ENERGY`: dno 20, sen 15 minut od dna do pełna (`rest`), od 35 w dół zwierzątko jest zmęczone.
- `passTime(pet, now, { resting })` — potrzeby w dół, `dni` w górę o `min(przerwa, 72 h) / doba`; `resting` dolicza energię.
  Przerwa liczy się od `potrzeby.at`; cofnięty zegar daje 0, a znaczniki przechodzą na nowy czas.
- `comeBack(pet, now)` — powrót gracza: `passTime` ze snem, a po ponad 72 h (`isAtGranny`) potrzeby `GRANNY_NEEDS`
  (80, 80, 80, energia 100) i brak bałaganu. → `{ pet, granny, away }`.
- Bałagan ma jeden znacznik `balaganOd`: `messCount` = `(now − balaganOd) / 7 h` w dół, 0–3. `removeMess` przesuwa znacznik
  tak, że zostaje o jedną sztukę mniej, a następna pojawia się po pełnych 7 h.

## Dorastanie

- `STAGES` (dni): Maluszek 0, Brzdąc 1, Podlotek 6, Dorosły 20. Zapis trzyma indeks `etap` i ułamkowe `dni`.
- `readyToGrow`, `grow` (zawsze o jeden etap, nigdy wstecz), `growthShare` (0–1 do następnego etapu).
- `characterFor(liczniki)`: największy iloraz `licznik / zwykle` z `CHARACTERS` (głaskanie 10, zabawa 2, smaki 1,2,
  elegancja 1,5 na dzień); remis i brak opieki → pierwszy z listy, Przytulak.
- `markCaredDay(pet, today)`: gdy trzy potrzeby mają co najmniej 70, raz na dzień kalendarza dodaje 0,5 dnia.

## Opieka (`opieka.js`)

Każda czynność dodaje 1 do `wiez`, która nigdy nie maleje.

| Funkcja      | Działanie                                                                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `feed`       | karma +35 Brzuszka; smakołyk +25 i +10 Humoru; ulubiony smak +10 Humoru; od 95 `pelny`; trzeci smakołyk z rzędu — czkawka                    |
| `stroke`     | +5 Humoru do 85, więź zawsze; `ulubione`, `odkryte` dla ulubionego miejsca                                                                   |
| `play`       | +25 Humoru, −20 energii (nie poniżej 20), 10 Guzików (zmęczone: 5); wymaga etapu zabawy                                                      |
| `wash`       | Czystość 100                                                                                                                                 |
| `clean`      | jedna sztuka bałaganu mniej, +5 Czystości                                                                                                    |
| `practise`   | jedna próba sztuczki na dzień, po 3 dniach `umie`                                                                                            |
| `newGameDay` | raz na dzień gry: licznik dni i z szansą 35% dolegliwość (od Brzdąca, od 3. dnia, co najmniej 5 dni gry przerwy, nigdy po powrocie od Babci) |
| `heal`       | zdrowe od razu, +25 Humoru                                                                                                                   |

## Zapis (`state.js`)

`defaultState()` → `{ version, savedAt, aktywny, zwierzaki, guziki, kupione, pokoik, album: { zdjecia, pocztowki, naklejki,
dorosle }, ostatniaPocztowka, rekordy, tutorial }`. Zwierzątko: `createPet` (pola opisane w kodzie przy tworzeniu).

- `openHome(state, now)` — wejście do gry: `comeBack`, `newGameDay` i pocztówka (nowa najwyżej raz na 7 dni, 8 różnych).
- `afterCare(state, pet, now, { guziki })` — zapisuje zwierzątko po czynności, dolicza Guziki i 10 za zadbany dzień.
- `basketWaiting`: pierwszy koszyk od razu, drugi od Podlotka, trzeci przy dorosłym, następne, gdy wszystkie dorosną.
- `adopt`, `switchPet`: w pokoiku mieszka jedno; pozostałe mają `odstawiony` > 0 i czas dla nich stoi. Wracające ma
  potrzeby co najmniej 80.
- `finishBigDay` — `grow`, zdjęcie `{ z, etap, at }` do Albumu, a dorosły także `gatunek:charakter`.
- `loadState` — uszkodzone pola wracają do domyślnych, nieznane zostają; zwierzątko nieznanego gatunku czeka w `odlozone`.
- `mergeStates` — potrzeby, Guziki i wybór z nowszego zapisu; etap, dni, więź, sztuczki, zakupy i Album — większe albo suma.
- `summaryOf` → `{ pets, species, stage (0–4), stageName, tricks, stickers, tastes, plays, cared }`; `tastes` — ile gatunków
  zna wszystkie swoje smaki, `plays` i `cared` — suma `liczniki.zabawa` i `liczniki.zadbane` wszystkich domowników.
- Dokument gry w bazie: `sowiegry/profil/sowiegry_gry/pupil`, pole `state` (JSON) i podsumowanie w `profil.records.pupil`.

## Dane gatunków (`SPECIES` w `config.js`)

|                | Kózka (`koza`)                                           | Sówka (`sowa`)                                                 | Humbaczek (`humbak`)                                     |
| -------------- | -------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------- |
| umaszczenia    | `smietanka`, `karmel`, `kakao`                           | `orzech`, `popiolek`, `sniezka`                                | `granat`, `turkus`, `lawenda`                            |
| karma darmowa  | sianko, marchewka, listek monstery                       | kasza z jagodami, żelkowa myszka, zupka żołędziowa             | zupka planktonowa, chrupki krewetkowe, wodorostowe nitki |
| smakołyki      | ciasteczko owsiane 3, bukiet mleczy 4, karton po mleku 5 | naleśnik z borówką 3, ciasteczko-świerszcz 4, kakao z pianką 5 | piernikowa rybka 3, kryl w kubeczku 4, plaster arbuza 5  |
| miejsca        | między rogami, pod bródką, po grzbiecie                  | po czubku głowy, pod dziobem, po brzuszku                      | po nosku, po grzbiecie, po brzuszku                      |
| mycie, bałagan | `szczotka`, bobki                                        | `suszarka`, piórka i okruszki                                  | `gabka`, kałuże                                          |
| dolegliwości   | przeziębienie, zadarta raciczka, brzuszek pełen kartonu  | przeziębienie, poplątane piórka, czkawka „hu-hup!”             | przeziębienie, zatkany nosek, piasek w oczku             |
| zabawy         | `siano`, `skalki`, `szalik`                              | `akuku`, `echo`, `lot`                                         | `banki`, `pilka`, `piesn`                                |
| sztuczki       | daj raciczkę, piruet, taniec na dwóch nogach             | ukłon, obrót głową, salto                                      | machnij płetwą, bańka-serce, skok przez obręcz           |

Ulubiony smak, smak ze śmieszną miną i ulubione miejsce losuje `createPet` przy przygarnięciu. `CHARACTERS`: Przytulak
(głaskanie), Łobuziak (zabawa), Smakosz (smaki), Elegancik (mycie i urządzanie pokoiku).

## Rysunek i ruch zwierzątka (`zwierzak/`)

- Pudełko rysunku 240 × 240, podłoga na `y = 222`, kontur `#3b2f4a`, grubość 5. `rysunek.js`: `shape` (z konturem), `blob`
  (bez), `line`, `oval`, `inkOval`, `createRig` (grupy `<g data-cz="id">` z osiami obrotu), `eyes` (rodzaje `EYES` naraz
  w rysunku, widać jeden), `mouths`, `cheeks`.
- `draw(etap, umaszczenie, only)` każdego gatunku → `{ svg, axes, kotwice, miejsca, tyl?, przod?, dno? }`. `kotwice`
  (`glowa, oczy, szyja, plecy`: `[x, y, szerokość]`) — gdzie i jak duże ma być ubranko; `miejsca` (`[x, y, promień]`) —
  pola głaskania; `tyl`/`przod` Humbaczka — miednica, wanna, balia albo basen z falą `data-fala`; `dno` Humbaczka
  (`204, 200, 206, 208`) — do tej wysokości widać ciało (`clipPath` w `createPetView`), więc zanurzony nie wystaje spod
  naczynia.
- `ruch.js`: `poseAt(gatunek, etap, animacja, czas, numer)` → `{ część: [dx, dy, obrót, skala X, skala Y], mina }`. 16
  animacji `ANIMATIONS` (0 = trwa, aż gra ją zmieni): `stoi 0, chodzi 0, je 2,6 s, glaskane 0, radosc 1,8, ziewa 2,4,
spi 0, mycie 0, zabawa 0, kicha 1,6, chore 0, niesmaczne 1,8, witaj 2,4, prosi 2,2, sztuczka 2,4, popis 3,2`. Ruch jest
  w kodzie wspólny (`COMMON`) albo własny gatunku (`OWN`). `TEMPER` — temperament etapu (tempo, zasięg, miękkość,
  chwiejność): 1,35/0,7/1,7/1,2; 1,1/1/1,25/1,5; 1,15/1,3/0,9/0,6; 0,8/0,9/0,65/0,25. Osie ciała i główki leżą nisko
  (podłoga, szyja), dlatego pełne obroty liczy `turnAround(x, y, obrót, środek)`: przesuwa część tak, żeby kręciła się
  wokół własnego środka. Wysokości środka nad osią dla czterech etapów: ciało Sówki `63, 74, 85, 88` (salto), główka
  Sówki `59, 32, 36, 40` (obrót głową, popis Brzdąca), ciało Humbaczka `58, 66, 75, 81` (skok przez obręcz).
- `rekwizyty.js`: `propsFor(gatunek, etap, animacja, numer, art)` → `null` albo `{ tyl, przod, at(t) }`; `at` daje
  `{ część: [x, y, obrót, skala, widoczność] }`, a `placeProps` zamienia to na atrybuty SVG. Na początku i na końcu
  animacji widoczność jest 0. `widok.js` ma na to dwie grupy: `data-rekwizyty="tyl"` (przed resztą rysunku) i `"przod"`
  (na samym końcu); rysuje je raz przy `play`, potem tylko przesuwa.
  - Kózka, popis Podlotka: fioletowa (`#bfa8ee`) poduszka w kropki po lewej (`x −42, y 192`), odskakuje przy uderzeniach
    w 0,8 i 1,9 s; po drugim lecą cztery białe piórka.
  - Humbaczek, popis Maluszka: bańka rośnie na nosku 0,4–1,3 s, wznosi się i pęka w 2,3 s.
  - Humbaczek, popis Dorosłego: fontanna z czubka głowy 0,8–2,8 s, za nim tęcza z czterech łuków
    (`#ff9fb2`, `#ffd86b`, `#9be3b0`, `#8fc8f5`; promień od 104 co 11).
  - Humbaczek, `serce`: różowa bańka-serce rośnie przy pyszczku od 0,45 s i odlatuje w prawo do góry do 2,4 s.
  - Humbaczek, `obrecz`: złota obręcz w różowe paski (elipsa 118 × 26) na wysokości najwyższego punktu skoku; tylna
    połowa za nim, przednia przed nim, widać ją 0,05–2,35 s.
- `widok.js`: `createPetView(host)` → `show({ species, stage, colors, outfit })`, `play(id, { trick, then, onEnd,
restart })` (miękkie przejście; przerwana animacja też woła swoje `onEnd`), `update(dt)`, `lookAt`, `leanTo`, `placeAt`
  (punkt strony → miejsce głaskania, `""` — zwierzątko obok miejsca, `null` — poza nim), `animation`, `art`. Mrugnięcie co
  1,6–5 s. `stillPet({ species, stage, colors, outfit, eyes, mouth })` → nieruchomy SVG z tego samego rysunku.

## Pokoik (`pokoik.js`, `scena.js`)

- Układ 400 × 440 jednostek (`ROOM`), podłoga od `y = 300`, stopy zwierzątka na `y = 398`. Wnętrza (`roomSvg`): stodółka
  z cegiełek (ściana `#f7dcae`, podłoga `#d9a86c`, listwa `#c98a4b`), dziupla (`#e3c3a0`, `#b98d5f`, `#8a5a3b`), łazienka
  z kafelków (`#cdeef6`, `#e6f6fb`, `#8fd3ee`). Rysunek jest szerszy niż pokoik (od −500 do 900), żeby w poziomie nie było
  widać brzegu; resztę ekranu wypełniają te same kolory w CSS (`--sciana`, `--podloga-kolor`, `--listwa`).
- Okno: `skyAt(data)` — świt 5–8, dzień 8–18, wieczór 18–21, noc; `rainOn` — deszcz, gdy `(dzień × 7 + miesiąc × 3) mod 4 = 0`.
- `bedSvg(gatunek, etap)` → `{ tyl, przod }` — kocyk, posłanie albo łóżko; w pokoiku widać je tylko podczas snu, a w koszykach
  na starcie jest ich przednia część.
- `createScene(root, { onToy, onMess, reducedMotion })`: warstwy `tlo, lozko, rzeczy, gra-tyl, gospodarz (zwierzątko),
lozko-przod, balagan, gra-przod, efekty` i noc. `layout` — jednostka = min(szerokość / 384, wysokość / 440), scena stoi na
  dole. `place({ x, y, scale, turn })`, `showRoom`, `showBed`, `showToys`, `showMess` (warstwa zmienia się tylko, gdy jest
  inna), `bit(rodzaj, x, y, opcje)` i `burst` — drobiny (najwyżej 26 naraz, Web Animations; przy „Mniej ruchu” tylko się
  pojawiają), `toRoom` — punkt ekranu → jednostki, `setPlaying`, `setNight`.
- Zabawki i bałagan to przyciski (`pupil-zabawka`, `pupil-balagan`); poza spokojnym pokoikiem ich warstwy mają `inert`.
- `zachowanie.js`: gdy nikt nie dotyka, co 5–11 s jedna z rzeczy: ziewnięcie (energia ≤ 35), prośba (najniższa potrzeba
  < 55, dymek `NEED_HINTS`), spacer w zakresie 128–272 (nie Humbaczek, nie przy „Mniej ruchu”; 26/44/74/40 jednostek na
  sekundę), zabawa zabawką, popis albo spojrzenie w bok. Chore zwierzątko odpoczywa.

## Strona (`main.js`)

- `mode`: `dom` (spokój), `karmienie`, `mycie`, `sen`, `sztuczki`, `kramik`, `apteczka`, `wybor`, `zabawa`, `wielki`, `babcia`.
  Atrybut `data-tryb` i klasa `is-poza-domem` dla CSS. Przyciski działają tylko w trybie `dom`.
- Obiekt `dom` — wspólny dla modułów `ui/` i `zabawy/`: `state`, `pet`, `species`, `setPet`, `care(pet, { guziki })`
  (zapis po czynności + zadbany dzień), `goTo`, `backHome`, `say`, `sound`, `voice`, `later`, `portrait`, `tryOn`, `adopt`,
  `switchTo`, `report`…
- Dymek `say(tekst, { sticky, time })`: znika po `2,4 + 0,055 × długość` s; po zwykłym dymku wraca wskazówka samouczka.
- Samouczek (`TUTORIAL`): głaskanie, karmienie, zabawa, sen; krok znika po wykonaniu, a przycisk kroku ma klasę
  `is-podpowiedz`. Powtórka z menu: `tutorialDone: false` w dokumencie gry.
- Głaskanie (`dotyk.js`): 46 jednostek drogi palca = jedno głaśnięcie (`STROKE`), stuknięcie krótsze niż 350 ms też się
  liczy, dwa szybkie → `popis`. `dom.onStroke` przejmuje palec podczas mycia, Apteczki i Wielkiego dnia.
- Pętla `frame`: w spokoju 30 klatek/s, przy dotyku i zabawie pełna częstotliwość ekranu. `tick` co 10 s — `passTime`
  i nowy dzień; po powrocie z tła `comeHome` (`openHome`, ewentualnie Babcia). `greet` — powitanie po przerwie.
- Zapis: `save(true)` po 2 s od ważnej chwili, zwykły co 30 s, `saveNow` przy ukryciu strony i wyjściu;
  `cloud.saveGameState("pupil", state, { immediate, saveVersion: 1, summary })`. `mergeRemote` — zapis z innego telefonu,
  `mergeStates`, a w pokoiku zostaje to samo zwierzątko. Bez zwierzątka nic nie jest zapisywane.
- Dźwięki: `GAME_SOUNDS` w pamięci od pierwszego dotknięcia, muzyka `pupil`. Głosy gatunków `VOICES` z wysokością etapu
  `VOICE_PITCH` 1,5 / 1,28 / 1,12 / 1.
- Pauza: `createPauseMenu` (instrukcja, ustawienia, wyjście); „Zakończ zabawę” tylko w zabawie, garderoba ukryta w CSS.
  Warstwa pauzy zakrywa cały ekran, pokoik pod nią zostaje bez zmian (styl w rozdziale „Wygląd”).
- Klawiatura: Esc zamyka szufladę, w zabawie — kończy ją.
- Haki testowe `window.SowiPupil`: `ready, screen, mode, state, pet, animation, bubble, adopt, load, patch, setState,
skip(ms), step(s), petAt, game, finishGame, clinicStep, washing, stars, tutorial, freeze, settings, music, params`.
  Podgląd bez bazy: `SowiPupil/?cloud=memory`.

### Sowie Eventy (Analiza 18)

`tropy = createTropy({ gameId: GAME_ID, cloud, toasts, play })` (`SowieEventy/silnik/gra.js`). `countForEvents()` podaje licznik
`opieka` = suma `wiez − liczniki.glaskanie` wszystkich zwierzątek, czyli każda czynność opieki poza głaskaniem (karmienie, mycie,
zabawa, zabawka, sztuczka, bałagan, Apteczka). Wołane po wczytaniu zapisu, po każdej czynności (`dom.care`) i przy każdej
zmianie eventu (`tropy.onZmiana`). Event „Listy z Wysokiej Dziupli” liczy cztery takie czynności od przyjęcia torby: po dwóch napis
„Ktoś już idzie po list! Babcia Uszatka: 2 z 4.”, po czterech „List doręczony! …”. Zapis gry się nie zmienia, a bez eventu gra
działa i wygląda jak zwykle.

## Ekrany (`ui/`)

- `szuflada.js`: `createDrawer({ root, buttons })` → `open({ id, title, content, tall, done, onClose })`, `close`, `id`;
  zastępuje pięć przycisków, otwarta najwyżej jedna. `card({ picture, name, note, data, disabled, selected, onClick })`.
- `koszyki.js`: trzy koszyki → umaszczenie, imię (propozycje albo własne, 12 znaków, `cleanName`), „Zamieszkaj ze mną!”.
- `karmienie.js`: sześć kart; za drogi smakołyk i pełny brzuszek tylko mówią dlaczego. Miska `gra-przod`, animacja `je`,
  potem reakcja: ulubiony, śmieszna mina, zwykły tekst z `reakcja` albo czkawka.
- `mycie.js`: `WASHING` — `szczotka`, `suszarka`, `gabka`; jedno głaśnięcie = 0,075 paska, narzędzie można też stukać.
- `sen.js`: noc (`is-noc`), siedem gwiazdek z nutami i `kolysanka` po komplecie; budzi się samo przy energii 100.
- `sztuczki.js`: `trickSvg` — obrazek z zatrzymanej animacji (1,2; 1,1; 1,1 s) razem z rekwizytem; trzy kropki prób.
- `kramik.js`: półki `zabawki`, `ubranka`, `pokoik`, `smakolyki`; `pick` = darmowa przymiarka (`dom.tryOn`), `Kup`, potem
  Załóż/Zdejmij, Postaw/Schowaj, Pobaw się. Mebel trafia do `pokoik[gatunek][miejsce]`.
- `apteczka.js`: `STEPS` — `stuk` (stuknięcia), `pocieranie` (palcem albo stukaniem w narzędzie), `trzymanie` (sekundy);
  po ostatnim kroku `heal`, naklejka `gatunek:dolegliwosc`. Przycisk „Później” niczego nie zmienia.
- `babcia.js`: karteczka po ponad 72 h, osiem pocztówek (`postcardSvg`, 160 × 100), „Wracamy do domu!”.
- `wielki-dzien.js`: startuje sam, gdy `readyToGrow` i w pokoiku spokój; trzy głaśnięcia (zwierzątko rośnie o 6% za każde),
  błysk, `finishBigDay`, okno „Ale zmiana!” z dwoma zdjęciami i nowościami etapu.
- `album.js`: Album (zdjęcia rysowane z danych, smaki, sztuczki, naklejki, pocztówki, 12 dorosłych wersji) i Domownicy.

## Rzeczy z Kramiku (`rzeczy.js`)

Identyfikatory trafiają do zapisu: nie zmieniać, tylko dopisywać. Ubranko ma punkt zaczepienia `skad: [x, y, szerokość]`,
a `outfitFor(id, kotwice)` skaluje je i przesuwa do kotwicy warstwy (`glowa`, `oczy`, `szyja`, `plecy`), dlatego pasuje do
każdego gatunku i etapu. 11 pierwszych bierze rysunek z Garderoby Sówki (`<image>`), dziewięć jest rysowanych w kodzie.

- **Ubranka (20):** kokardka 20, muszka 20, szalik 25, okulary 25, czapka 30, wianek 35, czapka-zimowa 35,
  kapelusz-ogrodnika 40, sluchawki 45, plecak 45, babelki 50, korona 80, kwiatek 20, chustka 25, dzwoneczek 30, berecik 35,
  uszka 40, okulary-gwiazdki 45, czapeczka 50, peleryna 60.
- **Zabawki (12):** wspólne — pilka 25, klocki 35, balonik 40; Kózka — poduszka 40, dzwonek 45, konik 60; Sówka — myszka 40,
  klebek 30, grzechotka 45; Humbaczek — kaczka 40, stateczek 50, rybka-nakrecana 55. `playToy` dodaje Humor bez Guzików.
- **Do pokoiku (24), miejsca `SLOTS`** (girlanda, obraz, polka, okno, lampa, kat1, kat2, dywan): wspólne — dywanik-chmurka 30,
  girlanda-choragiewki 35, roslinka 45, obraz-babcia 50, lampka-ksiezyc 60, pufa 70; Kózka — dywanik-trawka 35, obraz-gory 45,
  okiennice 55, dzwonki 60, stog 75, drapak 110; Sówka — dywanik-liscie 35, obraz-noc 45, zaslonki-gwiazdki 55, swiatelka 65,
  gniazdo 80, kukulka 120; Humbaczek — dywanik-fala 35, kolo 45, rozgwiazdy 55, okienko 70, muszla 80, latarnia 120.
- `markFor` — znak charakteru dorosłego (serduszko, czerwona czapka z daszkiem, serwetka, granatowa mucha);
  `wornBy` pokazuje go tylko, gdy ubranko nie zajmuje tego samego miejsca.

## Zabawy (`zabawy/`)

`index.js` (`createPlayroom`) otwiera wybór, przygotowuje pole i pokazuje wynik. Każda zabawa to `create(pole)` →
`{ update(dt), pointer("down" | "move" | "hover" | "up", x, y), key?(klawisz), test() }`; `pole` ma dwie grupy SVG
(`tyl`, `przod`) po dwóch stronach zwierzątka, `zwierzak`, `etap`, `losuj`, dźwięki, drobiny, `wynik(tekst)`
i `koniec({ punkty, tekst })`. Współrzędne to jednostki pokoiku. Nagroda zawsze ta sama (`BUTTONS`): 10 Guzików, zmęczone 5;
rekord w `state.rekordy[id]`. „Dość” i Esc kończą bez nagrody. Palec trzymany do końca poprzedniej zabawy jest zapominany
przy starcie następnej. Klawiatura: strzałki prowadzą wskaźnik `pupil-wskaznik` (260 jednostek/s), spacja = palec, chyba że
zabawa ma własne `key`. `GAMES` (eksport) — `{ id: { create, tlo } }`; z niego także Atlas grafik rysuje plansze.

| Zabawa   | Zasady                                                                                                                           | Wynik                 |
| -------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `siano`  | 132 źdźbła, palec odsuwa je w promieniu 27; pięć skarbów pod spodem, zbiera się odsłonięte                                       | `1000 − sekundy`      |
| `skalki` | 40 s; następna półka z lewej albo z prawej, zła strona = zachwianie                                                              | skałki                |
| `szalik` | 20 uderzeń co 1,25 s, okno ±0,2 s; na końcu i tak wygrywa Kózka                                                                  | równe pociągnięcia    |
| `akuku`  | sześć liści, sześć rund, podgląd 2,2/1,9/1,6/1,4 s według etapu; od trzeciej rundy liście się przesiadają                        | trafienia za 1. razem |
| `echo`   | cztery pola (kolor, kształt, nuta), co rundę nuta więcej, do dziewięciu; trzecia pomyłka kończy                                  | najdłuższa melodia    |
| `lot`    | przytrzymanie unosi (−430), puszczenie opuszcza (+330); 16 kółek z chmurek co 210, prędkość 110–128, trafienie do 50 od środka   | kółka                 |
| `banki`  | 35 s; bańki stuka się albo przeciąga palcem, w niektórych prezenty                                                               | punkty                |
| `pilka`  | 40 s; Humbaczek za palcem, fontanna podbija piłkę w pasie ±50, gwiazdki zawsze na wysokości, na której piłka się unosi (`hover`) | gwiazdki              |
| `piesn`  | cztery zwrotki po 15 nutek na fali, palec od lewej do prawej (zasięg 30), wyżej = wyższy dźwięk                                  | nutki                 |

`rysuj.js`: `group`, `move`, `near`, `plural`, `waves` (brzeg wody szerszy niż ekran). `obrazki.js`: obrazki kart wyboru.

## Wygląd (`style.css`)

- Fonty i zmienne wspólne: Fredoka (`--czcionka-sowia`), `--kontur`, `--monstera-ciemna`; przyciski `sowie-ui-button`, okna
  `openModal`. Tło strony: gradient `#fff0dc → #ffe3e0`.
- Układ: siatka `góra / potrzeby / pokoik / dół`, wysokość `100dvh`, najwyżej 1100 px. Pokoik zajmuje całe wolne miejsce.
- W poziomie (`orientation: landscape`, do 720 px wysokości): pokoik po lewej, po prawej kolumna 40% (co najmniej 250 px)
  z potrzebami i szufladą; w Kramiku, sztuczkach i wyborze zabawy potrzeby się chowają, a pasek „Kup” przykleja się do dołu.
- Małe ekrany: do 620 px wysokości mniejsze przyciski i karty, do 350 px szerokości ciaśniejsze potrzeby.
- `prefers-reduced-motion` i `.sowie-reduced-effects`: bez animacji CSS, spacerów i lecących drobin.
- Klasy z `display` nie przebijają `hidden` (`.pupil [hidden] { display: none !important }`).
- Warstwa pauzy `.pupil > .sowie-pause-overlay`: `position: fixed; inset: 0`, z-index 50, `display: flex` z kartą na dole na
  środku, wypełnienie z `env(safe-area-inset-*)` (co najmniej 16 px, na dole 24 px), tło rgba(59, 47, 74, 0.45),
  `touch-action: manipulation`. Poprawka 2027-01-01: gra nie wczytuje `shared/engine/shell.css`, więc warstwa nie miała
  stylu — stała pod grą, pokoik kurczył się na czas pauzy (na małym telefonie prawie do zera), a dolny pasek wchodził
  na ustawienia. Test: `pupil.spec.js` („menu pauzy zakrywa cały ekran”).

## Rejestr, menu i Akademia

- Menu i Dziupla: `shared/menu/games.js` — stacja „Pokoik”, rekord `recordText`: „Twój Pupil: etap”, scena karty z trzema
  koszykami, Sówką i serduszkiem.
- Obrazki `assets/svg/pupil/{koza,sowa,humbak,dorastanie,karma,kramik}.svg` składa z rysunków gry
  `node scripts/make-pupil-svg.mjs [folder]` (uruchomić po zmianie rysunków; test porównuje pliki z wynikiem skryptu).
  Skrypt usuwa `class`, `role`, `aria-*` i `data-*` — atrybut bez wartości uszkodziłby plik SVG i całą planszę obrazków menu.
- Instrukcja „Jak grać”: `GUIDES.pupil` w `shared/meta/guides-data.js` (osiem kart).
- Akademia (`shared/meta/academy.js`): metryki `pupilVisits, pupilPets, pupilSpecies, pupilStage, pupilTastes,
pupilStickers, pupilPlays, pupilCared`; zadania dnia `pupil-play` (dwie zabawy) i `pupil-care` (zadbany dzień) — tylko dla
  kogoś, kto ma zwierzątko (`po: "pupilPets"`); osiągnięcia Nowy domownik, Ale zmiana!, Smakowanie świata, Dzielny pacjent,
  Duma opiekuna, Cała gromadka.
- Dźwięki gry w `scripts/make-audio.mjs`: `nuta, chrup, siorb, szczotka, piana, apsik, czkawka, fanfara` i muzyka `pupil`.
