# Sowi Pupil — dokumentacja

Gra o opiece nad zwierzątkiem (Analiza 17, `Analizy/ANALIZA_17_Sowi_Pupil.md`). Identyfikator w bazie: `pupil`. Bez wersji
demo. Stan prac: `Analizy/STAN_PRAC.md`. Gry nie ma jeszcze w rejestrze ani w `GAME_IDS`, więc nic nie zapisuje do bazy.

## Pliki

| Plik            | Zawartość                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------- |
| `config.js`     | wszystkie liczby i dane: potrzeby, etapy, gatunki, karma, zabawy, sztuczki, dolegliwości, pocztówki |
| `potrzeby.js`   | upływ czasu, sen, bałagan, 72 godziny i Babcia Uszatka                                              |
| `dorastanie.js` | etapy, Wielki dzień, charakter, zadbany dzień                                                       |
| `opieka.js`     | karmienie, głaskanie, zabawa, mycie, sprzątanie, sztuczki, dolegliwości                             |
| `state.js`      | zapis: nowy gracz, przygarnięcie, zamiana, Album, wczytanie, łączenie dwóch telefonów, podsumowanie |
| `package.json`  | `{ "type": "module" }` — testy Node czytają te same pliki co przeglądarka                           |

Wszystkie moduły z tabeli to czyste funkcje: dostają zwierzątko albo stan i czas w ms, zwracają nową kopię. Nie znają
strony, bazy ani zegara. Testy: `tests/unit/pupil.test.mjs` i symulator gracza `tests/unit/pupil-symulator.mjs`.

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
- `summaryOf` → `{ pets, species, stage (0–4), stageName, tricks, stickers }`.
