# Sowie Fiolki — dokumentacja techniczna

Gra logiczna „water sort”: przelewanie kolorowych porcji między fiolkami, aż w każdej zostanie jeden kolor.
Identyfikator gry: **`fiolki`**, folder `SowieFiolki/`. Zaprojektowana w Analizie 16 (rozdz. 5, 6 i 8;
`git show 44ccf38:Analizy/ANALIZA_16_Sowie_Fiolki_Sowa_Alchemik.md`) jako **nagroda za event Sowa Alchemik** (`SowieEventy/`). W wersji demo
(od 2027-01-01) jest otwarta od razu.

Statyczna strona bez budowania: moduły ES, SVG w tekście i CSS. Nie ma pętli rysowania — ekran zmienia się tylko po
stuknięciu, więc gra w spoczynku nie obciąża telefonu.

## Pliki

| Plik                      | Co robi                                                                                                                                |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`              | Strona: trzy ekrany (Pracownia, plansza, zamknięte drzwi), kolejność skryptów.                                                         |
| `config.js`               | Stałe: poziomy, zakresy „Własnej mieszanki” z poprawianiem, tabela trudności, 12 kolorów, odmiana słów.                                |
| `board.js`                | Zasady: górna grupa, przelanie, wygrana, dozwolone ruchy, odtworzenie planszy, sprawdzenie zapisu.                                     |
| `solver.js`               | Rozwiązywanie plansz, podpowiedzi, liczba ruchów do cofnięcia.                                                                         |
| `generator.js`            | Losowanie planszy, która na pewno da się ułożyć.                                                                                       |
| `state.js`                | Stan zapisu: domyślny, wczytanie, łączenie, wygrana, podsumowanie.                                                                     |
| `render.js`               | Rysunek fiolki (SVG), układ rzędów i stojak z animacją przelewania. Używa go też finał eventu.                                         |
| `zlecenie.js`             | Karta zlecenia Sowiego Eventu i stałe plansze eliksirów: trzy dla Sowiedźmina, lek dla przychodni „Anty-Bul” i cola do gry „Wypad 2½”. |
| `tutorial.js`             | Samouczek: ręka i zdania przy dwóch pierwszych ruchach. Używa go też finał eventu.                                                     |
| `owl-view.js`             | Sówka na płótnie w wyglądzie gracza (gatunek, skórka, dodatek), miny i mruganie.                                                       |
| `ikony.js`                | Ikony poziomów i przycisków, rysunek zamkniętych drzwi.                                                                                |
| `main.js`                 | Strona gry: ekrany, ruchy, zapis, wygrana, pauza, klawiatura, haki testowe.                                                            |
| `stojak.css`, `style.css` | Style stojaka (wspólne z eventem) i strony gry.                                                                                        |
| `package.json`            | `{ "type": "module" }` — żeby testy Node wczytywały moduły gry.                                                                        |

Wspólne moduły: `shared/engine/audio.js`, `rng.js` i `sprites.js`, `shared/ui/` (okno, menu pauzy, komunikaty, instrukcja),
`shared/meta/` (`progress.js`, `guides-data.js` — przewodnik `GUIDES.fiolki`, `shop.js` — gatunek sowy), `shared/world/`.
Moduły `config`, `board`, `solver`, `generator` i `state` nie dotykają strony — testy uruchamiają je w Node.

## Parametry adresu

| Parametr        | Działanie                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------- |
| `?poziom=<id>`  | Od razu nowa plansza: `kropelka`, `syropek`, `mikstura`, `eliksir`, `wielkie-dzielo` albo `wlasna`. |
| `?seed=<tekst>` | Stałe ziarno plansz (kolejne plansze: `<tekst>-1`, `<tekst>-2`…). Bez niego ziarnem jest czas.      |
| `?cloud=memory` | Podgląd bez bazy: gra otwarta bez nagrody, nic się nie zapisuje na stałe.                           |

## Model planszy i zasady (`board.js`)

Fiolka to **napis od dna do góry**: `"ABBB"` — na dnie `A`, na górze trzy `B`; `""` — pusta. Litera to numer koloru
w palecie planszy (`A` — pierwszy). Plansza to tablica fiolek. Funkcje nie zmieniają danych w miejscu — ruch zwraca nową
planszę, dlatego cofanie jest dokładne.

| Funkcja                                       | Wynik                                                                   |
| --------------------------------------------- | ----------------------------------------------------------------------- |
| `topRun(fiolka)`                              | `{ color, count }` — kolor na górze i ile jednakowych porcji z rzędu.   |
| `isUniform(fiolka)`                           | Czy jest w niej jeden kolor (pusta — nie).                              |
| `isComplete(fiolka, pojemność)`               | Pełna jednego koloru — gotowa (korek).                                  |
| `pourAmount(plansza, skąd, dokąd, pojemność)` | Ile porcji się przeleje; 0 — ruch niedozwolony.                         |
| `pour(…)`                                     | Nowa plansza albo `null`.                                               |
| `isSolved(plansza, pojemność)`                | Każda fiolka pusta albo gotowa.                                         |
| `legalMoves(plansza, pojemność)`              | Wszystkie dozwolone ruchy `[skąd, dokąd]`.                              |
| `replay(początek, ruchy, pojemność)`          | Plansza po ruchach albo `null`, gdy któryś jest niedozwolony.           |
| `isValidStart(plansza, opcje)`                | Czy początek z zapisu jest prawdziwy (liczba fiolek, porcji i kolorów). |

Ruch jest dozwolony, gdy fiolka źródłowa nie jest pusta, docelowa ma miejsce i jest pusta albo ma na górze ten sam
kolor. Przelewa się cała górna grupa, najwyżej tyle, ile się zmieści. Na stronie gry gotowej fiolki (z korkiem) nie da
się podnieść.

## Poziomy i „Własna mieszanka” (`config.js`)

`LEVELS` (identyfikatory są w zapisie — nie zmieniać, tylko dopisywać):

| `id`             | Nazwa          | Opis                   | `kolory` | `puste` | `pojemnosc` |
| ---------------- | -------------- | ---------------------- | -------- | ------- | ----------- |
| `kropelka`       | Kropelka       | Na rozgrzewkę          | 3        | 2       | 3           |
| `syropek`        | Syropek        | Słodko i spokojnie     | 4        | 2       | 4           |
| `mikstura`       | Mikstura       | Trzeba chwilę pomyśleć | 6        | 2       | 4           |
| `eliksir`        | Eliksir        | Dla wprawnych skrzydeł | 8        | 2       | 4           |
| `wielkie-dzielo` | Wielkie Dzieło | Cały stół w fiolkach   | 10       | 2       | 4           |

Własna plansza ma identyfikator `CUSTOM_ID = "wlasna"`. Zakresy (`LIMITS`): kolory 3–12, puste 1–3, pojemność 3–5,
razem najwyżej 14 fiolek; na początek `DEFAULT_OPTIONS` = 4 kolory, 2 puste, 4 porcje.

**`maxColors({ puste, pojemnosc })`** — najwięcej kolorów: 12 (przy 5 porcjach 10); przy jednej pustej 7 (przy 5 porcjach
6); zawsze najwyżej 14 − puste. Tyle wynika z pomiarów: powyżej tych granic losowanie plansz, które da się ułożyć, trwa
za długo.

**`fixOptions(opcje, zmieniona)`** — wciska liczby w zakresy, a gdy zestaw jest niedozwolony, zostawia opcję właśnie
zmienioną przez gracza i poprawia sąsiednią. Zmiana kolorów: z jednej pustej robią się dwie („Przy tylu kolorach
potrzebne są co najmniej 2 puste fiolki.”), potem pojemność 5 → 4 („Przy tylu kolorach fiolka mieści najwyżej
4 porcje.”), na końcu mniej pustych („Na stojaku mieści się najwyżej 14 fiolek.”). Zmiana pustych albo pojemności: spada
liczba kolorów („Z jedną pustą fiolką da się ułożyć najwyżej N kolorów.”, „Przy 5 porcjach jest najwyżej 10 kolorów.”
albo zdanie o 14 fiolkach). Wynik: `{ kolory, puste, pojemnosc, poprawka }`.

`optionsKey` → klucz mieszanki, np. `6-2-4`; `allOptions()` → wszystkie 68 dozwolonych zestawów; `describeOptions` →
„8 fiolek: 6 pełnych i 2 puste”; `plural(liczba, 1, 2–4, 5+)` — polska odmiana.

### Trudność

`easeOf(opcje)` — ile na 100 plansz układa program grający „na wyczucie” (najlepszy ruch z oceny, bez planowania
i cofania). Pomiar z 2026-12-29: 60 plansz na zestaw, 4 gry na planszę. Wartości dla 3, 4, 5… kolorów:

| Porcje / puste | Łatwość                                  |
| -------------- | ---------------------------------------- |
| 3 / 1          | 63, 46, 35, 18, 10                       |
| 3 / 2          | 100, 100, 95, 85, 78, 57, 45, 28, 19, 13 |
| 3 / 3          | 100, 100, 100, 100, 100, 97, 94, 91, 82  |
| 4 / 1          | 60, 29, 20, 13, 11                       |
| 4 / 2          | 100, 98, 89, 71, 50, 29, 19, 11, 6, 3    |
| 4 / 3          | 100, 100, 100, 100, 98, 97, 89, 78, 59   |
| 5 / 1          | 34, 16, 11, 5                            |
| 5 / 2          | 100, 98, 88, 53, 29, 20, 8, 3            |
| 5 / 3          | 100, 100, 100, 100, 99, 91, 75, 67       |

`difficultyOf` — podpis: od 95 „bardzo łatwa”, od 80 „łatwa”, od 45 „średnia”, od 15 „trudna”, niżej „bardzo trudna”.

### Kolory

`COLORS` w kolejności użycia; `paletteFor(liczba)` → `{ A: kolor, B: kolor, … }`. Kolejność jest dobrana tak, żeby do
6 kolorów różnica między każdą parą wynosiła co najmniej 10 (CIEDE2000) także przy zaburzeniach widzenia barw; przy
większej liczbie kolory rozróżnia wzorek.

| `id`           | Nazwa        | `hex`     | `odcien` (wzorek) | `wzorek` |
| -------------- | ------------ | --------- | ----------------- | -------- |
| `malinowy`     | malinowy     | `#e8465a` | `#a81f38`         | serce    |
| `blekitny`     | błękitny     | `#4d9de0` | `#1f66a8`         | kropla   |
| `cytrynowy`    | cytrynowy    | `#ffd23f` | `#c58a06`         | gwiazdka |
| `mietowy`      | miętowy      | `#8fe8cf` | `#2f9c82`         | fala     |
| `fioletowy`    | fioletowy    | `#8a4fd0` | `#4f2388`         | ksiezyc  |
| `pomaranczowy` | pomarańczowy | `#ff8a2b` | `#b85207`         | slonce   |
| `granatowy`    | granatowy    | `#2b3a7a` | `#9fb0ff`         | piorko   |
| `rozowy`       | różowy       | `#ff9fc4` | `#c44880`         | kwiatek  |
| `zielony`      | zielony      | `#2fa84f` | `#125c28`         | lisc     |
| `brazowy`      | brązowy      | `#8a5a3b` | `#4a2a16`         | zoladz   |
| `kremowy`      | kremowy      | `#fff3da` | `#c2a266`         | chmurka  |
| `szary`        | szary        | `#8d8a99` | `#4c4959`         | oczko    |

## Rozwiązywanie i podpowiedzi (`solver.js`)

`solve(plansza, pojemność, limit = 60000)` → `{ solved, cut, path, visited }`. Przeszukiwanie w głąb z pamięcią
odwiedzonych ustawień; klucz ustawienia to posortowane fiolki połączone `|` (kolejność fiolek nie ma znaczenia).
`cut` — przerwane na limicie, czyli nie wiadomo (w pomiarach dozwolonych zestawów najwięcej było 6412 ustawień).

- **Ruchy warte sprawdzenia:** gotowej fiolki nie ruszamy; jednokolorowej nie przelewamy do pustej; z kilku pustych
  bierzemy pierwszą.
- **Kolejność sprawdzania** — od najwyższej oceny: +10 na niepustą fiolkę, +6 za opróżnienie źródła, +8 za ukończenie
  fiolki, +2 za przelanie całej grupy, −6 za przelanie tylko części.

`createHints(pojemność)` → `next(plansza)`: `{ move: [skąd, dokąd] }`, `{ solved: true }` albo `{ stuck: true, cut }`.
Znaleziona droga jest zapamiętana ustawienie po ustawieniu, więc kolejne podpowiedzi prowadzą dalej tą samą drogą.
`remember(plansza, droga)` podaje drogę z góry (z losowania planszy).

`stepsBack(początek, ruchy, pojemność)` — ile ruchów cofnąć, żeby plansza znów dała się ułożyć (0 — da się od razu,
`null` — nie wiadomo). Szuka połowieniem: jeśli z ustawienia da się wygrać, to z każdego wcześniejszego też.

## Losowanie plansz (`generator.js`)

`createBoard(opcje, ziarno)` → `{ start, path, attempts }`: `deal` miesza po `pojemnosc` porcji każdego koloru (`shuffle`
z `shared/engine/rng.js`), rozlewa je do `kolory` fiolek i dostawia `puste` pustych na końcu; plansza z gotową fiolką
odpada; reszta musi dać się rozwiązać. Najwyżej 400 prób (w pomiarach najwięcej 69). Zapas: stałe ziarno
`zapas:<klucz mieszanki>` — test sprawdza je dla wszystkich 68 zestawów. To samo ziarno daje zawsze tę samą planszę.

Strona losuje następną planszę zawczasu (1,2 s po rozpoczęciu bieżącej) — kliknięcie „Następna” nie czeka na obliczenia.

## Stan zapisu (`state.js`)

```js
{
  version: 1,
  savedAt: 0,                  // czas ostatniego zapisu (ms)
  poziom: "kropelka",          // ostatnio wybrany poziom albo "wlasna"
  wlasna: { kolory: 4, puste: 2, pojemnosc: 4 },
  plansza: null,               // { poziom, kolory, puste, pojemnosc, start: ["ABCA", …], ruchy: [[0, 3], …] }
  ulozone: { razem: 0, poziomy: {}, mieszanki: [] },  // poziomy: { kropelka: 3, wlasna: 1 }, mieszanki: ["6-2-4"]
  ustawienia: { wzorki: true },
  tutorial: { done: false },
  zlecenie: null,              // { id: "wzrok", ruchy: [[0, 4], …] } — przerwany eliksir Sowiego Eventu (pole może nie istnieć)
}
```

Zapisujemy początek planszy i listę ruchów, więc „Cofnij” i „Od początku” działają też po powrocie.

- `loadState(zapis)` — obiekt albo JSON; braki uzupełnia, liczby wciska w zakres, nieznane pola zostawia. Uszkodzona
  albo już ułożona plansza znika, liczniki zostają.
- `mergeStates(a, b)` — liczniki: większa z dwóch liczb, mieszanki: suma, `tutorial.done`: którykolwiek; plansza, poziom
  i ustawienia: z nowszego zapisu (`savedAt`).
- `recordSolved(stan, { poziom, …opcje })` — razem +1, poziom +1, a własna mieszanka dopisuje swój klucz; plansza → `null`.
- `summaryOf(stan)` → `{ solved, level, levelName, mixes }`: ułożone razem, numer najwyższego ułożonego poziomu (0–5)
  i jego nazwa („—”, gdy żaden), różne własne mieszanki. Liczby ruchów celowo nie ma — gra nie ocenia.
- `optionsFor(id, wlasna)` — opcje poziomu albo własnej mieszanki.

## Rysunek fiolki i stojak (`render.js`)

Fiolka ma szerokość 60 jednostek, porcja 34 wysokości, dno wnętrza na `16 + pojemność × 34`, nad brzegiem 14 na korek;
wysokość całości: `tubeHeight(pojemność)` = 14 + dno + 6. Kontur `#3b2f4a`, 3,2.

`tubeSvg(fiolka, { palette, capacity, patterns, moved, ghost, id })` — SVG w tekście, warstwy od spodu: kształt wnętrza
(`clipPath`) i mleczne szkło, porcje (prostokąt koloru, wzorek, elipsa jaśniejszej powierzchni nad najwyższą), kontur,
biały odblask z lewej, cień z prawej, kołnierz `#eef8ff`, a w gotowej fiolce korek `#c9a47e` z kropkami `#8a5a3b`. `moved`
górnych porcji trafia do grupy `fiolki-ruch` (właśnie nalewane), a `ghost` do grupy `fiolki-duch` (właśnie wylewane).

`describeTube` — opis dla czytnika ekranu: „Fiolka 3: od góry 2 razy malinowy, 1 raz zielony”, „Fiolka 4: pusta”,
„Fiolka 1: gotowa, malinowy”.

`layoutRows(liczba, szerokość, wysokość, pojemność)` — próbuje od 1 do 4 rzędów i wybiera podział z najszerszą fiolką
(najwyżej 76 px, najmniej 16; przy remisie mniej rzędów). Odstępy: 8 px między fiolkami, 24 px między rzędami, 12 px na
wystającą deskę. Krótsze rzędy są na dole. Najmniejsza fiolka na telefonie 320 × 568 ma 35 px, a jej przycisk 43 px.

`createRack({ root, onTap, onPour, reducedMotion })` — stojak w elemencie `root`:

| Metoda                                                          | Działanie                                                   |
| --------------------------------------------------------------- | ----------------------------------------------------------- |
| `setBoard(plansza, { capacity, palette, patterns })`            | Nowa plansza: tworzy przyciski fiolek (`data-fiolka="0"`…). |
| `show(plansza)`                                                 | Ustawienie bez animacji (cofnięcie).                        |
| `pour(plansza po ruchu, skąd, dokąd)`                           | Przelanie z animacją.                                       |
| `select(numer)`                                                 | Podniesiona fiolka (−1 — żadna); `aria-pressed`.            |
| `shake(numer)`                                                  | Zatrzęsienie (300 ms) przy niedozwolonym ruchu.             |
| `hint({ from, to })`                                            | Strzałki podpowiedzi i złota poświata; `null` — schowane.   |
| `hand(numer)`                                                   | Ręka samouczka na fiolce (−1 — schowana).                   |
| `setPatterns(tak)`                                              | Wzorki na kolorach.                                         |
| `settle()`                                                      | Kończy animacje od razu.                                    |
| `focus(numer)`, `busy()`, `selected()`, `layout()`, `destroy()` | Fokus, czy trwa animacja, stan, układ, sprzątanie.          |

**Animacja przelewania** (Web Animations, 520 ms). Rysunek od razu ma stan końcowy, a animacja tylko go „dogania”,
dlatego następne stuknięcie nie czeka: `settle()` kończy poprzednią. Fiolka leci nad cel i przechyla się o 68° wokół
brzegu wylewu (do 42% czasu), stoi (do 76%) i wraca; grupa `fiolki-duch` maleje (36–78%), strumyk w kolorze porcji
pojawia się od 36 do 46% i znika przy 74–80%, grupa `fiolki-ruch` rośnie (40–82%), a korek spada na końcu (od 80%).
Dźwięk (`onPour`) — w 34% czasu. Bez animacji, gdy `reducedMotion()` jest prawdą.
Lecąca fiolka ma klasę `is-leci`: jest nad innymi, ale od 2026-12-30 jej rysunek nie łapie stuknięć (`pointer-events: none`
na `.fiolki-obraz` w `stojak.css`). W telefonie trzymanym poziomo rysunek zasłania na chwilę sąsiednią fiolkę — wcześniej
szybkie stuknięcie sąsiedniej podnosiło tę lecącą. Miejsce lecącej fiolki w rzędzie (jej przycisk) nadal działa.

Zmiana rozmiaru okna (`ResizeObserver`) kończy animacje i układa rzędy od nowa; przyciski są tylko przepinane, więc
fokus klawiatury zostaje. Strzałki: w lewo i w prawo — sąsiednia fiolka, w górę i w dół — najbliższa w sąsiednim rzędzie.

## Samouczek (`tutorial.js`)

`createTutorial({ isDone, setDone, next, showHand, say, moves = 2 })` → `start`, `picked`, `dropped`, `poured`, `stop`,
`active`. Dobry ruch podaje program rozwiązujący (`next`), więc samouczek działa na każdej planszy. Kolejne zdania:

1. „Stuknij fiolkę, żeby ją podnieść.” (ręka na fiolce, z której przelać),
2. „Teraz stuknij fiolkę, do której przelać: pustą albo z tym samym kolorem na górze.” (ręka na celu),
3. „Jeszcze raz: podnieś fiolkę…”, „…i przelej ją tutaj.”,
4. „Brawo! Dalej już umiesz. Pomylić się nie da: każdy ruch można cofnąć.”

Inna fiolka niż pokazana: ręka znika, zdanie „Przelej na ten sam kolor albo do pustej fiolki.”, a po przelaniu
samouczek idzie dalej od nowego ustawienia. Cofnięcie, podpowiedź i „Od początku” kończą samouczek na tej planszy;
`tutorial.done` zapisuje się po dwóch ruchach albo po pierwszej wygranej.

## Sówka (`owl-view.js`)

`FIOLKI_SPRITES` — katalog atlasu: grafiki `sowa-*` i `garderoba-*` ze wspólnego katalogu oraz dwie miny: `sowa-zachwyt`
(poza radości, oczy-gwiazdki) i `sowa-smutek` (oczy smutne, skrzydła −16°). `createOwl({ canvas, atlas, cosmetic })` →
`draw`, `mood(mina, sekundy)`, `destroy`. Rysuje tylko przy zmianie miny; mruga co 3–6 s (0,14 s), gdy ją widać.
Miny: stuknięcie — radość 1 s i „hu-hu”; gotowa fiolka — radość 1,2 s; brak ruchu albo ślepy zaułek — smutek 2,4 s;
ułożona plansza — zachwyt 4 s.

## Strona gry (`main.js`)

### Odblokowanie i zapis

- `unlocked()` — `SowiePlatform.hasPrize(profil, "gra:fiolki")` albo gra bez bazy (`SowieCloud.mode() === "memory"`): podgląd
  `?cloud=memory` i wersja demo (`?demo=1`, od 2027-01-01; wcześniej w demo gra była zamknięta). Inaczej ekran
  „zamknięte” (rysunek `DOOR`, „Ta pracownia czeka na Alchemika”, przycisk „Do Sowiej Dziupli”); gdy nagroda dojdzie
  z chmury w trakcie, strona wczytuje się ponownie.
- `SAVE_ENABLED` — gra jest w `SowiePlatform.GAME_REGISTRY` (jest od etapu 5 Analizy 16; bez wpisu strona działa bez
  zapisu).
- Zapis: `cloud.saveGameState("fiolki", stan, { immediate, saveVersion: 1, summary })`. Po ruchu zwykły (najwyżej co 30 s),
  od razu (`immediate`) — nowa plansza, wygrana, wyjście do Pracowni albo Menu, zejście strony do tła.
- `setMergeHandler` → `mergeRemote`: łączy liczniki, a gdy gracz właśnie układa planszę — zostaje jego plansza.
- „Powtórz samouczki” (`cloud.game("fiolki").tutorialDone === false`) włącza samouczek od nowa.
- `progress.emit(EVENTS.VISIT)` przy wejściu i `EVENTS.IDLE` z podsumowaniem (`solved`, `level`, `mixes`) po wczytaniu
  i po wygranej (wtedy też `colors` — liczba kolorów ułożonej planszy).

### Ekrany

**Pracownia** (`screen() === "start"`): Sówka z jednym z czterech powitań (zmienia się z liczbą plansz i dniem),
„Graj dalej” z podpisem „Mikstura — gotowe kolory: 2 z 6”, pięć przycisków poziomów (ikona, nazwa, opis, liczba kolorów
i fiolek, licznik ułożonych) i „Własna mieszanka”: trzy liczniki, podgląd stojaka (`tubeSvg` bez wzorków), podpis
i zdanie o poprawce. Nowa plansza zamiast zaczętej pyta („Zostawić zaczętą planszę?”) tylko wtedy, gdy był już ruch.

**Zlecenie Sowiego Eventu** (`[data-zlecenie]`, nad poziomami, ukryte bez eventu z eliksirami): karta `zlecenieHtml(dane)` — tytuł
`event.karta` ze znaczkiem i eliksiry z `tropy.zadania("eliksir")` (`createTropy({ gameId: "fiolki", … })`). Otwarty eliksir jest przyciskiem
`[data-eliksir]` z podpisem „4 kolory, 6 fiolek” (zaczęty: „Zaczęty. Wróć do mieszania.”), zamknięty mówi, skąd wziąć przepis, a gotowy
jest „Gotowy i zakorkowany.” (`[data-eliksir-stan]`). Rysunki eliksirów przychodzą z eventu (`event.swiat()`), wczytane dopiero w trakcie eventu; do tego czasu ich miejsce trzyma pusty SVG.
Karta odświeża się po każdej zmianie eventu (`tropy.onZmiana`).

`ZLECENIA` — stałe plansze, po 4 porcje w fiolce i dwie puste:

| Eliksir   | Kolory | Początek                        |
| --------- | ------ | ------------------------------- |
| `wzrok`   | 4      | `AADC BBDC ADDC BABC`           |
| `krok`    | 5      | `ECBA AEAC DDBE DADE BBCC`      |
| `czujka`  | 6      | `ACDE FEFC EEDC BFBD BBAD AAFC` |
| `lek`     | 5      | `DBAC DCBE EBEC CDAD BAAE`      |
| `cola`    | 5      | `DDBE EBAA CBBC ACDA EECD`      |
| `barszcz` | 5      | `ABED DABA EEBD CACC BCDE`      |

Pierwsze trzy są ze „Sowiedźmina i Potwora z Grządek”, `lek` — z „Nocy Żywych Warzyw”, a `cola` i `barszcz` — z „Krytycznego Hu-hu”
(barszcz z dodatku). Kartę rysuje `renderOrder()`, gdy `tropy.zadania("eliksir")` ma coś do zrobienia; event bierze z `tropy.event()`, więc eliksir
z dodatku czeka także po zakończeniu eventu.

`startOrder(id)` otwiera planszę z `run.zlecenie = { id, tytul }`, od miejsca przerwania (`ruchyZlecenia(state.zlecenie, id)` — zły zapis albo inny
eliksir zaczyna od nowa). Taka plansza niczego nie zmienia w zwykłej grze: `state.plansza`, `state.poziom`, liczniki ułożonych, Rekordy
i zadania dnia zostają bez zmian, a w menu pauzy nie ma „Innej planszy”. Wygrana woła `tropy.zrobione(id, { pelny: false })`; w oknie
„Eliksir gotowy!” zamiast liczby plansz jest opis eliksiru i zdanie, co dalej, a zamiast „Następnej” — następny otwarty eliksir (`[data-wynik="eliksir"]`)
albo powrót na Farmę. Event może podać inne miejsce w polu `poEliksirze: { tekst, adres }`: cola prowadzi „Do Dziupli” (`../index.html#przygody`).

**Plansza** (`"gra"`): u góry „Pracownia”, nazwa poziomu, „?” i pauza; stojak na całe wolne miejsce; Sówka z dymkiem; na
dole „Cofnij”, „Podpowiedź” i „Od początku”. Stan w `run`: `{ poziom, options, start, moves, boards, before, done }`
(i `zlecenie` przy eliksirze) — `boards` to ustawienie po każdym ruchu, `before` to ruchy sprzed „Od początku” (dlatego da się je cofnąć).

Zdania w dymku: „Zbierz każdy kolor w osobnej fiolce.” (początek), „Gotowe kolory: 2 z 6”, „Ta fiolka jest pusta.
Najpierw podnieś taką z kolorem.”, „Ten kolor jest już gotowy.”, „Ta fiolka jest pełna.”, „Przelejesz tylko na ten sam
kolor albo do pustej fiolki.”, „Nie ma już ruchu. Cofnij?” (z przyciskiem), „Przelej z fiolki 3 do fiolki 5.”, „Stąd się
nie uda. Cofnij 4 ruchy?” (z przyciskiem), „Wszystko na swoim miejscu!”.

**Wygrana:** licznik, zapis od razu, po 1,05 s (0,25 s bez animacji) okno „Eliksir gotowy!”: Sówka przez 2,6 s mieni
się kolorami, wokół niej 9 bąbelków w kolorach planszy, liczba ułożonych plansz i przyciski „Pracownia”, „Trudniejsza”
(następny poziom, jeśli jest) i „Następna”. Zamknięcie okna → Pracownia.

**Pauza** (`createPauseMenu`): instrukcja, dźwięk i ustawienia jak w innych grach, dodatkowy przełącznik „Wzorki na
kolorach” (parametr `extraToggles` w `shared/ui/pause-menu.js`), „Inna plansza” (nowe losowanie z tymi samymi opcjami).
Warstwa pauzy (`.fiolki > .sowie-pause-overlay` w `style.css`) zakrywa cały ekran, a plansza pod nią zostaje bez zmian.
Poprawka 2027-01-01: gra nie wczytuje `shared/engine/shell.css`, więc warstwa nie miała stylu — stała pod grą, stojak się
zmniejszał i na telefonie zasłaniał przyciski menu i ustawień.

**Klawiatura:** `Z` cofnij, `R` od początku, `P` podpowiedź, `Esc` odłóż fiolkę; strzałki i Enter — w stojaku.

### Dźwięk

Muzyka `szklarnia` (od wejścia na planszę). Efekty `GAME_SOUNDS`: `klik` (podniesienie, przyciski), `przelanie` (nowy: szum
i sześć bąbelków w górę), `korek` (nowy: „pyk” i dzwoneczek E7–H7), `rekord` (wygrana), `hu-hu` (stuknięcie Sówki).
Nowe efekty generuje `scripts/make-audio.mjs`; każdy ma własne ziarno, więc pozostałe pliki się nie zmieniły.

### Haki testowe `window.SowieFiolki`

`ready`, `atlasReady`, `screen`, `board`, `progress`, `start(id, opcje)`, `setBoard(plansza, opcje)`, `tap(numer)`, `undo(ile)`,
`hint()` (→ pokazany ruch), `nextMove()` (→ wynik podpowiedzi bez pokazywania), `selected`, `settle`, `busy`, `layout`,
`bubble`, `result`, `mood`, `music`, `maxColors`, `settings`.

## Wygląd

Czcionka Fredoka (`--czcionka-sowia`), kolory ze `shared/world/tokens.css`, tło: gradient `#e9dcff` → `#ffeede` →
`--niebo-dol`. Pracownia ma szerokość do 620 px i przewija się wewnątrz strony; plansza nigdy się nie przewija (`100dvh`).

- **Niskie telefony** (do 640 px, pionowo): mniejsza Sówka (44 px) i przyciski (48 px).
- **Telefon poziomo** (do 560 px wysokości): stojak z lewej, w kolumnie 176 px z prawej Sówka, dymek i przyciski.
- **Komputer** (od 760 px): większa Sówka (84 px).
- Ograniczone efekty (`prefers-reduced-motion` albo `.sowie-reduced-effects`): bez animacji.

## Testy

- `tests/unit/fiolki.test.mjs` — zasady, 68 zestawów opcji, rozwiązywanie, podpowiedzi, losowanie i ziarna, stan
  i łączenie zapisów, zgodność dodatku A z plikami.
- `tests/e2e/telefon/fiolki.spec.js` — na pięciu profilach telefonów: zamknięta pracownia, „Własna mieszanka”, samouczek
  i ruchy, stuknięcie w czasie przelewania (lot zatrzymany co 5% drogi: pod środkiem każdej fiolki jest ona sama),
  podpowiedź i ślepy zaułek, wygrana, „Graj dalej”, wzorki, menu pauzy i ustawienia na całym ekranie (stojak tej samej
  wielkości, nic nie zasłania przycisków), układ fiolek na ekranie.
- Eliksiry Sowiego Eventu: `tests/unit/eventy-sowiedzmin.test.mjs` i `tests/e2e/telefon/eventy-sowiedzmin.spec.js`.

## Dodatek A — kod grafik i stylów

Pliki przepisane w całości (test `fiolki.test.mjs` pilnuje, żeby dodatek zgadzał się z plikami).

### `SowieFiolki/index.html`

```html
<!doctype html>
<html lang="pl" class="sowie-shell">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#e9dcff" />
    <meta
      name="description"
      content="Sowie Fiolki — przelewaj kolorowe esencje, aż w każdej fiolce zostanie jeden kolor. Bez czasu i bez przegranej."
    />
    <title>Sowie Fiolki — SowieGry</title>
    <!-- Sowie Fiolki (identyfikator „fiolki”, Analiza 16) — nagroda za event Sowa Alchemik: przelewanie kolorów między
         fiolkami, pięć poziomów i „Własna mieszanka”. Kolejność skryptów: konfiguracja Firebase, platforma, chmura
         zapisu, ekran hasła i PWA (klasyczne skrypty), potem Galeria (defer) i moduł gry main.js. Opis kodu:
         docs/Documentation.md, instrukcja dla gracza: docs/README.md. -->
    <link rel="manifest" href="../manifest.webmanifest" />
    <link rel="icon" href="../assets/icons/icon.svg" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="../assets/icons/apple-touch-icon.png" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="SowieGry" />
    <script src="../config/firebase-config.js"></script>
    <script src="../shared/sowie-platform.js"></script>
    <script src="../shared/sowie-cloud.js"></script>
    <script src="../shared/password-gate.js"></script>
    <script src="../shared/pwa.js"></script>
    <link rel="preload" href="../assets/fonts/fredoka-700.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="../shared/cute-ui.css" />
    <link rel="stylesheet" href="../shared/world/tokens.css" />
    <link rel="stylesheet" href="../shared/ui/ui.css" />
    <link rel="stylesheet" href="stojak.css" />
    <link rel="stylesheet" href="style.css" />
    <script src="../shared/owl-gallery.js" defer></script>
    <script type="module" src="main.js"></script>
  </head>
  <body data-sowie-game="fiolki">
    <main class="fiolki" data-fiolki aria-label="Sowie Fiolki">
      <header class="fiolki-gora">
        <a class="sowie-ui-button is-quiet" href="../" data-menu-link>Menu</a>
        <button type="button" class="sowie-ui-button is-quiet" data-do-pracowni hidden>Pracownia</button>
        <h1 class="fiolki-tytul" data-tytul>Sowie Fiolki</h1>
        <button type="button" class="sowie-ui-button is-quiet fiolki-jak" data-jak aria-label="Jak grać?">?</button>
        <button type="button" class="fiolki-pauza" data-pauza aria-label="Pauza" hidden></button>
      </header>

      <section class="fiolki-pracownia" data-pracownia aria-label="Pracownia" hidden>
        <div class="fiolki-polka">
          <button type="button" class="fiolki-sowa-przycisk" data-sowa-polka aria-label="Sówka — stuknij">
            <canvas class="fiolki-sowa" aria-hidden="true"></canvas>
          </button>
          <p class="fiolki-powitanie" data-powitanie></p>
        </div>
        <section class="fiolki-zlecenie" data-zlecenie aria-label="Zlecenie" hidden></section>
        <button type="button" class="sowie-ui-button is-primary is-big fiolki-dalej" data-dalej hidden></button>
        <ul class="fiolki-poziomy" data-poziomy aria-label="Poziomy"></ul>
        <section class="fiolki-wlasna" aria-label="Własna mieszanka">
          <h2>Własna mieszanka</h2>
          <div data-opcje></div>
          <div class="fiolki-podglad" data-podglad aria-hidden="true"></div>
          <p class="fiolki-podpis" data-podpis role="status"></p>
          <p class="fiolki-poprawka" data-poprawka role="status" hidden></p>
          <button type="button" class="sowie-ui-button is-primary fiolki-mieszaj" data-mieszaj>Wymieszaj!</button>
        </section>
      </section>

      <section class="fiolki-gra" data-gra aria-label="Plansza" hidden>
        <div class="fiolki-stol" data-stojak></div>
        <div class="fiolki-mowa">
          <button type="button" class="fiolki-sowa-przycisk" data-sowa-gra aria-label="Sówka — stuknij">
            <canvas class="fiolki-sowa" aria-hidden="true"></canvas>
          </button>
          <div class="fiolki-dymek">
            <p data-dymek role="status"></p>
            <button type="button" class="sowie-ui-button" data-dymek-przycisk hidden></button>
          </div>
        </div>
        <div class="fiolki-przyciski">
          <button type="button" class="sowie-ui-button" data-cofnij></button>
          <button type="button" class="sowie-ui-button" data-podpowiedz></button>
          <button type="button" class="sowie-ui-button" data-od-poczatku></button>
        </div>
      </section>

      <section class="fiolki-zamkniete" data-zamkniete aria-label="Pracownia zamknięta" hidden>
        <div data-zamkniete-obraz></div>
        <h2>Ta pracownia czeka na Alchemika</h2>
        <p>Drzwi otworzą się same, gdy przyjdzie pora. Zajrzyj do Dziupli.</p>
        <a class="sowie-ui-button is-primary" href="../">Do Sowiej Dziupli</a>
      </section>
      <p class="fiolki-live" data-live aria-live="polite"></p>
    </main>
  </body>
</html>
```

### `SowieFiolki/ikony.js`

```js
// Sowie Fiolki — rysunki strony gry (SVG w tekście, kontur #3b2f4a, bez emoji): ikony poziomów, przyciski pod planszą
// i zamknięte drzwi pracowni (gra jest nagrodą za event Sowa Alchemik).

const LINE = 'stroke="#3b2f4a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const picture = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${body}</svg>`;
const shine = (d) =>
  `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity=".75"/>`;
const bubbles = '<g fill="#ffffff" opacity=".8"><circle cx="29" cy="44" r="2.4"/><circle cx="37" cy="39" r="1.8"/></g>';

// Ikony poziomów: kropelka, butelka syropu, okrągła kolba, stożkowa kolba z eliksirem, alembik Wielkiego Dzieła
// i zlewka z łyżką „Własnej mieszanki”.
export const LEVEL_ICONS = Object.freeze({
  kropelka: picture(
    `<path d="M32 7C41 20 51 29 51 41A19 17 0 0 1 13 41C13 29 23 20 32 7Z" fill="#4d9de0" ${LINE}/>${shine("M21 41c0 5 3 8 6 9")}<circle cx="26" cy="38" r="2.4" fill="#3b2f4a"/><circle cx="38" cy="38" r="2.4" fill="#3b2f4a"/><path d="M28 44q4 4 8 0" fill="none" ${LINE}/>`,
  ),
  syropek: picture(
    `<path d="M24 6h16v9H24Z" fill="#c9a47e" ${LINE}/><path d="M22 15h20v7c7 3 9 7 9 13v17q0 6-6 6H19q-6 0-6-6V35c0-6 2-10 9-13Z" fill="#fff6e3" ${LINE}/><path d="M14.6 38h34.8v14q0 4.4-4.4 4.4H19q-4.4 0-4.4-4.4Z" fill="#e8465a"/><rect x="19" y="33" width="26" height="15" rx="4" fill="#ffffff" ${LINE}/><path d="M32 45c-7-4.4-5-8.6-2.4-8.6 1.6 0 2.4 1.2 2.4 2 0-.8.8-2 2.4-2 2.6 0 4.6 4.2-2.4 8.6Z" fill="#ff6f91"/>`,
  ),
  mikstura: picture(
    `<path d="M26 6h12v17a18 18 0 1 1-12 0Z" fill="#eef8ff" ${LINE}/><path d="M15.6 40H48.4A16.4 16.4 0 0 1 15.6 40Z" fill="#8a4fd0"/><path d="M15.4 38q8-5 16.6 0t16.6 0v3H15.4Z" fill="#b58ae8"/>${bubbles}${shine("M20 36c1-4 3-6 6-8")}<rect x="22" y="4" width="20" height="7" rx="3.5" fill="#c9a47e" ${LINE}/>`,
  ),
  eliksir: picture(
    `<path d="M25 6h14v17l14 27q4 8-5 8H16q-9 0-5-8l14-27Z" fill="#eef8ff" ${LINE}/><path d="M19 38h26l6.4 12.4q2.8 5.8-3.4 5.8H16q-6.2 0-3.4-5.8Z" fill="#ffd23f"/><path d="M17.6 41 19 38h26l1.4 3Z" fill="#fff0b3"/><path d="m32 43 1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6Z" fill="#c58a06"/>${shine("M28 14v10l-4 8")}<rect x="21" y="4" width="22" height="7" rx="3.5" fill="#c9a47e" ${LINE}/>`,
  ),
  "wielkie-dzielo": picture(
    `<path d="M39 14q12-3 14 8v12" fill="none" stroke="#3b2f4a" stroke-width="9" stroke-linecap="round"/><path d="M39 14q12-3 14 8v12" fill="none" stroke="#eef8ff" stroke-width="4" stroke-linecap="round"/><path d="M18 8h16v9a15 15 0 1 1-16 0Z" fill="#eef8ff" ${LINE}/><path d="M12.4 30h27.2a13.6 13.6 0 0 1-27.2 0Z" fill="#2fa84f"/><path d="M12.4 30q7-4.5 13.6 0t13.6 0v2.6H12.4Z" fill="#8fdcaa"/><path d="M14 58q-2-10 12-10t12 10Z" fill="#ff8a2b" ${LINE}/><path d="M21 57q0-5 5-6 5 1 5 6Z" fill="#ffd23f"/><path d="M46 38h14v13q0 7-7 7t-7-7Z" fill="#eef8ff" ${LINE}/><path d="M47.6 46h10.8v5q0 5.4-5.4 5.4T47.6 51Z" fill="#ff9fc4"/><rect x="15" y="4" width="22" height="7" rx="3.5" fill="#c9a47e" ${LINE}/>`,
  ),
  wlasna: picture(
    `<path d="M44 6 30 40" fill="none" stroke="#3b2f4a" stroke-width="8" stroke-linecap="round"/><path d="M44 6 30 40" fill="none" stroke="#c9a47e" stroke-width="3" stroke-linecap="round"/><path d="M10 18h44l-4 34q-.7 6-7 6H21q-6.3 0-7-6Z" fill="#eef8ff" fill-opacity=".7" ${LINE}/><path d="M13.6 34h36.8l-.8 7H14.4Z" fill="#ff9fc4"/><path d="M14.4 41h35.2l-.8 7H15.2Z" fill="#8fe8cf"/><path d="M15.2 48h33.6l-.6 4q-.5 4.4-5 4.4H20.8q-4.5 0-5-4.4Z" fill="#8a4fd0"/>${shine("M20 26l1.5 14")}`,
  ),
});

// Przyciski pod planszą (kolor tekstu).
const icon = (body) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
export const BUTTON_ICONS = Object.freeze({
  cofnij: icon('<path d="M9 5 4 10l5 5"/><path d="M4.5 10H14a5.5 5.5 0 0 1 0 11h-3"/>'),
  podpowiedz: icon(
    '<path d="M8.5 15.5A6.5 6.5 0 1 1 15.5 15.5V18h-7Z"/><path d="M9.5 21h5"/><path d="M12 14v-3.5M10 9.5l2 1.5 2-1.5"/>',
  ),
  odPoczatku: icon('<path d="M5.5 12a6.5 6.5 0 1 0 2-4.7"/><path d="M4.5 4.5v4.5H9"/>'),
});

// Zamknięte drzwi pracowni ze świecącym oknem i kłódką w kształcie fiolki.
export const DOOR = `<svg viewBox="0 0 200 190" aria-hidden="true" focusable="false">
  <path d="M30 182V78Q30 14 100 14T170 78V182Z" fill="#7a5a86" stroke="#3b2f4a" stroke-width="6" stroke-linejoin="round"/>
  <path d="M46 182V80Q46 30 100 30T154 80V182Z" fill="#b98d5f" stroke="#3b2f4a" stroke-width="5" stroke-linejoin="round"/>
  <path d="M73 40V182M100 30V182M127 40V182" fill="none" stroke="#8a5a3b" stroke-width="4"/>
  <circle cx="100" cy="76" r="25" fill="#ffe9a6" stroke="#3b2f4a" stroke-width="5"/>
  <path d="M100 51V101M75 76H125" fill="none" stroke="#3b2f4a" stroke-width="4"/>
  <path d="M88 122v-8a12 12 0 0 1 24 0v8" fill="none" stroke="#3b2f4a" stroke-width="6" stroke-linecap="round"/>
  <path d="M80 122h40v18a20 18 0 0 1-40 0Z" fill="#ffd23f" stroke="#3b2f4a" stroke-width="5" stroke-linejoin="round"/>
  <path d="M100 132v10" stroke="#3b2f4a" stroke-width="6" stroke-linecap="round"/>
  <path d="M14 182H186" stroke="#3b2f4a" stroke-width="7" stroke-linecap="round"/>
  <g fill="#ffffff" opacity=".85"><circle cx="150" cy="24" r="6"/><circle cx="164" cy="9" r="4"/><circle cx="174" cy="30" r="3"/></g>
</svg>`;
```

### `SowieFiolki/render.js`

```js
// Sowie Fiolki — stojak z fiolkami (Analiza 16, rozdz. 5.6–5.8): fiolka to przycisk z rysunkiem SVG, porcje mają kolor
// i wzorek, ukończona fiolka dostaje korek. Układ rzędów dobiera się do miejsca na ekranie, a przelanie to krótka
// animacja (ok. 0,5 s), na którą kolejne stuknięcie nie musi czekać. Moduł nie zna zasad gry ani zapisu — używają go
// strona gry (main.js) i finał eventu Sowa Alchemik w Dziupli. Style: stojak.css.
import { isComplete, topRun } from "./board.js";
import { colorName, plural } from "./config.js";

const OUTLINE = "#3b2f4a";

// ---------- Rysunek fiolki ----------

// Wymiary rysunku: szerokość 60, porcja 34 wysokości, nad brzegiem 14 na korek. `floor` — dno wnętrza.
const WIDTH = 60;
const PORTION = 34;
const CORK_SPACE = 14;
const floorOf = (capacity) => 16 + capacity * PORTION;

// Wysokość rysunku fiolki (w jednostkach, w których szerokość to 60).
export const tubeHeight = (capacity) => CORK_SPACE + floorOf(capacity) + 6;

// Pięcioramienna gwiazdka jako ścieżka.
const starPath = Array.from({ length: 10 }, (_, index) => {
  const radius = index % 2 ? 4 : 10;
  const angle = (Math.PI / 5) * index - Math.PI / 2;
  return `${index ? "L" : "M"}${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
}).join("");

// Wzorki porcji (środek w 0, 0, ok. 20 × 20). `odcien` — kolor wzorka, `tlo` — kolor porcji (przerwy we wzorku).
const PATTERNS = Object.freeze({
  serce: (c) => `<path fill="${c.odcien}" d="M0 9C-10 2-10-8-4.6-8-1.8-8 0-6 0-4 0-6 1.8-8 4.6-8 10-8 10 2 0 9Z"/>`,
  kropla: (c) => `<path fill="${c.odcien}" d="M0-10C4-3.6 7.4-.4 7.4 3.2A7.4 7 0 0 1-7.4 3.2C-7.4-.4-4-3.6 0-10Z"/>`,
  gwiazdka: (c) => `<path fill="${c.odcien}" stroke="${c.odcien}" stroke-width="1.5" d="${starPath}Z"/>`,
  fala: (c) =>
    `<path fill="none" stroke="${c.odcien}" stroke-width="3" d="M-11-4q2.8-4 5.5 0t5.5 0 5.5 0 5.5 0M-11 4q2.8-4 5.5 0t5.5 0 5.5 0 5.5 0"/>`,
  ksiezyc: (c) => `<path fill="${c.odcien}" d="M2-9.6A9.6 9.6 0 1 0 9.6 3 8 8 0 0 1 2-9.6Z"/>`,
  slonce: (c) =>
    `<circle r="4.6" fill="${c.odcien}"/><path fill="none" stroke="${c.odcien}" stroke-width="2.6" d="M0-10v2M0 8v2M-10 0h2M8 0h2M-7-7l1.4 1.4M5.6 5.6 7 7M-7 7l1.4-1.4M5.6-5.6 7-7"/>`,
  piorko: (c) =>
    `<path fill="${c.odcien}" d="M-6 6C-8-2-1-9 9-9 9 0 3 7-6 6Z"/><path fill="none" stroke="${c.hex}" stroke-width="1.8" d="M-6 6 4-4M-2 6V2M2 3v-5"/><path fill="none" stroke="${c.odcien}" stroke-width="2.4" d="M-5 5-9.5 9.5"/>`,
  kwiatek: (c) =>
    `<g fill="${c.odcien}"><circle cy="-5.6" r="4.2"/><circle cx="5.3" cy="-1.7" r="4.2"/><circle cx="3.3" cy="4.5" r="4.2"/><circle cx="-3.3" cy="4.5" r="4.2"/><circle cx="-5.3" cy="-1.7" r="4.2"/></g><circle r="3" fill="${c.hex}"/>`,
  lisc: (c) =>
    `<path fill="${c.odcien}" d="M-7 7C-11-4-1-10 9.4-9.4 10 1 4 11-7 7Z"/><path fill="none" stroke="${c.hex}" stroke-width="1.8" d="M-6 6 5-5M-2 2v-5M1-1h5"/>`,
  zoladz: (c) =>
    `<path fill="${c.odcien}" d="M-8-2.4C-8-7-4-8.6 0-8.6S8-7 8-2.4ZM-6.4-.6H6.4C6.4 5 3 8 0 10-3 8-6.4 5-6.4-.6Z"/><path fill="none" stroke="${c.odcien}" stroke-width="2.4" d="M0-8.6V-11"/>`,
  chmurka: (c) => `<path fill="${c.odcien}" d="M-6 6.4a4.6 4.6 0 0 1-.8-9A6 6 0 0 1 4.6-4.6 5.4 5.4 0 0 1 6 6.4Z"/>`,
  oczko: (c) =>
    `<circle r="7.6" fill="none" stroke="${c.odcien}" stroke-width="2.8"/><circle r="3.6" fill="${c.odcien}"/><circle cx="1.4" cy="-1.4" r="1.2" fill="${c.hex}"/>`,
});

// Jaśniejszy odcień koloru (powierzchnia płynu).
function lighter(hex, part = 0.38) {
  const value = Number.parseInt(hex.slice(1), 16);
  const mix = (shift) => {
    const channel = (value >> shift) & 255;
    return Math.round(channel + (255 - channel) * part);
  };
  return `rgb(${mix(16)} ${mix(8)} ${mix(0)})`;
}

// Porcje od `from` do `to` (numery od dna) jako SVG; nad najwyższą — powierzchnia płynu.
function portions(tube, from, to, { palette, capacity, patterns }) {
  const floor = floorOf(capacity);
  let html = "";
  for (let index = from; index < to; index += 1) {
    const color = palette[tube[index]];
    const top = floor - (index + 1) * PORTION;
    html += `<rect x="6" y="${top - 0.4}" width="48" height="${PORTION + 0.8}" fill="${color.hex}"/>`;
    if (patterns) {
      const y = top + PORTION / 2 - (index === 0 ? 2 : 0) + 1;
      html += `<g class="fiolki-wzorek" transform="translate(30 ${y})" stroke-linecap="round" stroke-linejoin="round">${PATTERNS[color.wzorek](color)}</g>`;
    }
  }
  if (to > from) {
    const top = floor - to * PORTION;
    html += `<ellipse cx="30" cy="${top}" rx="22.5" ry="3.6" fill="${lighter(palette[tube[to - 1]].hex)}"/>`;
  }
  return html;
}

const CORK = `<g class="fiolki-korek"><path d="M14.5-11.5Q30-15 45.5-11.5L43 7H17Z" fill="#c9a47e" stroke="${OUTLINE}" stroke-width="3" stroke-linejoin="round"/><path d="M22-5h.1M30-1h.1M37-6h.1M27 3h.1" fill="none" stroke="#8a5a3b" stroke-width="3" stroke-linecap="round"/></g>`;

let clipCounter = 0;

/**
 * Rysunek fiolki (SVG w tekście). `moved` — ile górnych porcji trafia do osobnej grupy `fiolki-ruch` (animacja
 * nalewania), `ghost` — porcje, które właśnie wylatują (rysowane nad zawartością, grupa `fiolki-duch`).
 */
export function tubeSvg(tube, { palette, capacity, patterns = true, moved = 0, ghost = "", id = "" }) {
  const clip = id || `fiolka-${(clipCounter += 1)}`;
  const floor = floorOf(capacity);
  const options = { palette, capacity, patterns };
  const still = tube.length - moved;
  const wave = floor - 20;
  return `<svg class="fiolki-svg" viewBox="0 ${-CORK_SPACE} ${WIDTH} ${tubeHeight(capacity)}" aria-hidden="true" focusable="false">
    <clipPath id="${clip}"><path d="M8 4V${wave}A22 20 0 0 0 52 ${wave}V4Z"/></clipPath>
    <path d="M8 6V${wave}A22 20 0 0 0 52 ${wave}V6Z" fill="#ffffff" fill-opacity=".55"/>
    <g clip-path="url(#${clip})">${portions(tube, 0, still, options)}${moved ? `<g class="fiolki-ruch">${portions(tube, still, tube.length, options)}</g>` : ""}${ghost ? `<g class="fiolki-duch">${portions(tube + ghost, tube.length, tube.length + ghost.length, options)}</g>` : ""}</g>
    <path d="M8 6V${wave}A22 20 0 0 0 52 ${wave}V6" fill="none" stroke="${OUTLINE}" stroke-width="3.2"/>
    <path d="M15.5 18V${floor - 26}" fill="none" stroke="#ffffff" stroke-opacity=".6" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M47 20V${floor - 30}" fill="none" stroke="${OUTLINE}" stroke-opacity=".08" stroke-width="5" stroke-linecap="round"/>
    <rect x="3.4" y="1" width="53.2" height="8.4" rx="4.2" fill="#eef8ff" stroke="${OUTLINE}" stroke-width="3"/>
    ${isComplete(tube, capacity) ? CORK : ""}
  </svg>`;
}

// Opis fiolki dla czytnika ekranu: „Fiolka 3: od góry 2 razy malinowy, 1 raz zielony”.
export function describeTube(tube, index, { palette, capacity }) {
  const name = `Fiolka ${index + 1}`;
  if (!tube) return `${name}: pusta`;
  if (isComplete(tube, capacity)) return `${name}: gotowa, ${colorName(palette[tube[0]])}`;
  const parts = [];
  let rest = tube;
  while (rest) {
    const { color, count } = topRun(rest);
    parts.push(`${count} ${plural(count, "raz", "razy", "razy")} ${colorName(palette[color])}`);
    rest = rest.slice(0, rest.length - count);
  }
  return `${name}: od góry ${parts.join(", ")}`;
}

// ---------- Układ ----------

const MAX_TUBE = 76;
const GAP_X = 8;
// Deska stojaka wystaje po 6 px z każdej strony rzędu.
const SHELF = 12;
// Między rzędami: deska stojaka i miejsce na podniesioną fiolkę.
const GAP_Y = 24;

/**
 * Najlepszy podział na rzędy dla miejsca `width` × `height` (px): fiolki jak najszersze (najwyżej 76 px), przy remisie
 * mniej rzędów. → `{ rows: [5, 5, 4], tube: szerokość fiolki }`.
 */
export function layoutRows(count, width, height, capacity) {
  const ratio = tubeHeight(capacity) / WIDTH;
  let best = null;
  for (let rows = 1; rows <= Math.min(4, count); rows += 1) {
    const columns = Math.ceil(count / rows);
    const byWidth = (width - SHELF - GAP_X * columns) / columns;
    const byHeight = (height / rows - GAP_Y) / ratio;
    const tube = Math.max(16, Math.floor(Math.min(MAX_TUBE, byWidth, byHeight)));
    if (!best || tube > best.tube) {
      const short = columns * rows - count;
      best = { tube, rows: Array.from({ length: rows }, (_, row) => (row < rows - short ? columns : columns - 1)) };
    }
  }
  return best;
}

// ---------- Stojak ----------

const POUR_MS = 520;
const ARROW = {
  from: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V6M5 12l7-8 7 8"/></svg>',
  to: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v15M5 12l7 8 7-8"/></svg>',
};

/**
 * Stojak w elemencie `root` (zajmuje całe jego miejsce). `onTap(numer)` — stuknięcie fiolki, `reducedMotion()` — bez
 * animacji, `onPour()` — chwila, w której płyn zaczyna lecieć (dźwięk).
 *
 * → `setBoard(plansza, { capacity, palette, patterns })`, `show(plansza)` (bez animacji), `pour(plansza, skąd, dokąd)`,
 * `select(numer | -1)`, `shake(numer)`, `hint(null | { from, to })`, `hand(numer | -1)`, `setPatterns(tak)`,
 * `settle()` (koniec animacji od razu), `focus(numer)`, `busy()`, `layout()`, `destroy()`.
 */
export function createRack({ root, onTap = () => {}, onPour = () => {}, reducedMotion = () => false }) {
  root.classList.add("fiolki-stojak");
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Stojak z fiolkami");
  let view = { capacity: 4, palette: {}, patterns: true };
  let tubes = [];
  let buttons = [];
  let selected = -1;
  let handAt = -1;
  let shape = "";
  let placed = { rows: [], tube: 0 };
  let running = [];
  let cleanup = [];
  const hand = document.createElement("div");
  hand.className = "fiolki-reka";
  hand.hidden = true;
  hand.setAttribute("aria-hidden", "true");

  const drawing = (index) => buttons[index]?.querySelector(".fiolki-svg");

  // Rysuje jedną fiolkę od nowa (przycisk zostaje ten sam, więc fokus klawiatury też).
  function draw(index, extra = {}) {
    const button = buttons[index];
    const label = describeTube(tubes[index], index, view);
    button.querySelector(".fiolki-obraz").innerHTML = tubeSvg(tubes[index], { ...view, ...extra });
    button.setAttribute("aria-label", label);
    button.classList.toggle("is-gotowa", isComplete(tubes[index], view.capacity));
  }

  // Rzędy i rozmiar fiolek do miejsca na ekranie. Przyciski przepinamy tylko, gdy zmienia się podział.
  function fit() {
    if (!tubes.length) return;
    const width = root.clientWidth;
    const height = root.clientHeight;
    if (!width || !height) return;
    placed = layoutRows(tubes.length, width, height, view.capacity);
    root.style.setProperty("--fiolka", `${placed.tube}px`);
    root.style.setProperty("--fiolka-h", `${Math.round((placed.tube * tubeHeight(view.capacity)) / WIDTH)}px`);
    const next = placed.rows.join("-");
    if (next !== shape) {
      shape = next;
      const focused = buttons.indexOf(document.activeElement);
      let at = 0;
      const rows = placed.rows.map((size) => {
        const row = document.createElement("div");
        row.className = "fiolki-rzad";
        row.append(...buttons.slice(at, at + size));
        at += size;
        return row;
      });
      root.replaceChildren(...rows, hand);
      if (focused >= 0) buttons[focused].focus({ preventScroll: true });
    }
    placeHand();
  }

  // Koniec wszystkich trwających animacji: od razu stan końcowy.
  function settle() {
    for (const animation of running) animation.cancel();
    for (const action of cleanup) action();
    running = [];
    cleanup = [];
  }

  function show(next) {
    settle();
    tubes = next.slice();
    tubes.forEach((_, index) => draw(index));
    select(-1);
    hint(null);
  }

  function setBoard(next, { capacity, palette, patterns = true }) {
    settle();
    view = { capacity, palette, patterns };
    selected = -1;
    shape = "";
    tubes = next.slice();
    buttons = tubes.map((_, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "fiolki-fiolka";
      button.dataset.fiolka = String(index);
      button.setAttribute("aria-pressed", "false");
      button.innerHTML = '<span class="fiolki-obraz"></span><span class="fiolki-strzalka" aria-hidden="true"></span>';
      button.addEventListener("click", () => onTap(index));
      return button;
    });
    tubes.forEach((_, index) => draw(index));
    root.replaceChildren(hand);
    hint(null);
    showHand(-1);
    fit();
  }

  function select(index) {
    selected = index;
    buttons.forEach((button, at) => {
      button.classList.toggle("is-wybrana", at === index);
      button.setAttribute("aria-pressed", String(at === index));
    });
  }

  // Podpowiedź: strzałka w górę nad fiolką, z której przelać, i w dół nad tą, do której.
  function hint(move) {
    buttons.forEach((button, index) => {
      const role = move?.from === index ? "from" : move?.to === index ? "to" : "";
      button.classList.toggle("is-skad", role === "from");
      button.classList.toggle("is-dokad", role === "to");
      button.querySelector(".fiolki-strzalka").innerHTML = role ? ARROW[role] : "";
    });
  }

  function placeHand() {
    if (handAt < 0 || !buttons[handAt]) return;
    const box = buttons[handAt].getBoundingClientRect();
    const base = root.getBoundingClientRect();
    hand.style.left = `${box.left - base.left + box.width / 2}px`;
    hand.style.top = `${box.top - base.top + box.height * 0.62}px`;
  }

  // Ręka samouczka stuka fiolkę o tym numerze (−1 — chowa się).
  function showHand(index) {
    handAt = index;
    hand.hidden = index < 0;
    placeHand();
  }

  // Animacja z zapamiętaniem, żeby `settle()` mogło ją skończyć.
  function animate(element, frames, options) {
    if (!element?.animate) return null;
    const animation = element.animate(frames, { duration: POUR_MS, easing: "ease-in-out", ...options });
    running.push(animation);
    return animation;
  }

  function shake(index) {
    if (reducedMotion()) return;
    animate(
      drawing(index),
      [0, -5, 5, -4, 3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 300 },
    );
  }

  /** Przelanie: `next` — plansza po ruchu. Rysunek od razu pokazuje stan końcowy, a animacja tylko go „dogania”. */
  function pour(next, from, to) {
    settle();
    const before = tubes;
    tubes = next.slice();
    const amount = before[from].length - tubes[from].length;
    const color = view.palette[before[from].at(-1)];
    hint(null);
    if (reducedMotion() || !root.animate) {
      select(-1);
      draw(from);
      draw(to);
      onPour();
      return;
    }
    draw(from, { ghost: before[from].slice(-amount) });
    draw(to, { moved: amount });
    select(-1);
    const source = buttons[from].getBoundingClientRect();
    const target = buttons[to].getBoundingClientRect();
    const base = root.getBoundingClientRect();
    const right = target.left + target.width / 2 >= source.left + source.width / 2;
    const picture = drawing(from);
    const box = { width: placed.tube, height: (placed.tube * tubeHeight(view.capacity)) / WIDTH };
    const scale = placed.tube / WIDTH;
    // Punkt obrotu — brzeg wylewu; ma się znaleźć tuż nad środkiem fiolki, do której przelewamy.
    const lipX = right ? 0.92 : 0.08;
    const lipY = (CORK_SPACE + 4) / tubeHeight(view.capacity);
    const gap = 10 * scale + 6;
    const targetTop = target.bottom - box.height + CORK_SPACE * scale;
    const dx = target.left + target.width / 2 - (source.left + source.width / 2 + (lipX - 0.5) * box.width);
    const dy = targetTop - gap - (source.bottom - box.height + lipY * box.height);
    const turn = (right ? 1 : -1) * 68;
    picture.style.transformOrigin = `${lipX * 100}% ${lipY * 100}%`;
    buttons[from].classList.add("is-leci");
    const over = `translate(${dx}px, ${dy}px) rotate(${turn}deg)`;
    animate(picture, [
      { transform: "translateY(-12%)" },
      { transform: `translate(${dx}px, ${dy}px) rotate(${turn * 0.55}deg)`, offset: 0.3 },
      { transform: over, offset: 0.42 },
      { transform: over, offset: 0.76 },
      { transform: "none" },
    ]);
    animate(picture.querySelector(".fiolki-duch"), [
      { transform: "scaleY(1)" },
      { transform: "scaleY(1)", offset: 0.36 },
      { transform: "scaleY(0)", offset: 0.78 },
      { transform: "scaleY(0)" },
    ]);
    animate(drawing(to).querySelector(".fiolki-ruch"), [
      { transform: "scaleY(0)" },
      { transform: "scaleY(0)", offset: 0.4 },
      { transform: "scaleY(1)", offset: 0.82 },
      { transform: "scaleY(1)" },
    ]);
    const cork = drawing(to).querySelector(".fiolki-korek");
    if (cork)
      animate(cork, [
        { transform: "translateY(-26px)", opacity: 0 },
        { transform: "translateY(-26px)", opacity: 0, offset: 0.8 },
        { transform: "translateY(0)", opacity: 1 },
      ]);
    // Strumyk od wylewu do powierzchni płynu w fiolce docelowej.
    const stream = document.createElement("i");
    stream.className = "fiolki-strumyk";
    stream.style.cssText = `left:${target.left - base.left + target.width / 2}px;top:${targetTop - gap - base.top}px;height:${
      gap + (floorOf(view.capacity) - before[to].length * PORTION) * scale
    }px;width:${Math.max(4, 7 * scale)}px;background:${color.hex}`;
    root.append(stream);
    animate(stream, [
      { transform: "translateX(-50%) scaleY(0)", opacity: 1 },
      { transform: "translateX(-50%) scaleY(0)", opacity: 1, offset: 0.36 },
      { transform: "translateX(-50%) scaleY(1)", opacity: 1, offset: 0.46 },
      { transform: "translateX(-50%) scaleY(1)", opacity: 1, offset: 0.74 },
      { transform: "translateX(-50%) scaleY(1)", opacity: 0, offset: 0.8 },
      { transform: "translateX(-50%) scaleY(1)", opacity: 0 },
    ]);
    const sound = setTimeout(onPour, POUR_MS * 0.34);
    cleanup.push(() => {
      clearTimeout(sound);
      stream.remove();
      buttons[from]?.classList.remove("is-leci");
      const drawn = drawing(from);
      if (drawn) drawn.style.transformOrigin = "";
      drawn?.querySelector(".fiolki-duch")?.remove();
    });
    const last = running.at(-1);
    last.onfinish = () => settle();
  }

  // Klawiatura: strzałki przenoszą fokus między fiolkami (w górę i w dół — do najbliższej w sąsiednim rzędzie).
  root.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    const at = buttons.indexOf(document.activeElement);
    if (!step || at < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (step[0]) buttons[(at + step[0] + buttons.length) % buttons.length].focus();
    else {
      const here = buttons[at].getBoundingClientRect();
      const middle = here.left + here.width / 2;
      const row = buttons[at].parentElement;
      const other = step[1] < 0 ? row.previousElementSibling : row.nextElementSibling;
      const options = [...(other?.querySelectorAll?.(".fiolki-fiolka") || [])];
      const distance = (button) => {
        const box = button.getBoundingClientRect();
        return Math.abs(box.left + box.width / 2 - middle);
      };
      options.sort((first, second) => distance(first) - distance(second))[0]?.focus();
    }
  });

  const observer = new ResizeObserver(() => {
    settle();
    fit();
  });
  observer.observe(root);

  return {
    setBoard,
    show,
    pour,
    select,
    shake,
    hint,
    hand: showHand,
    settle,
    setPatterns(on) {
      view.patterns = Boolean(on);
      settle();
      tubes.forEach((_, index) => draw(index));
    },
    focus: (index) => buttons[index]?.focus({ preventScroll: true }),
    busy: () => running.some((animation) => animation.playState === "running"),
    selected: () => selected,
    layout: () => ({ rows: [...placed.rows], tube: placed.tube }),
    destroy() {
      settle();
      observer.disconnect();
      root.replaceChildren();
      root.classList.remove("fiolki-stojak");
    },
  };
}
```

### `SowieFiolki/stojak.css`

```css
/* Sowie Fiolki — stojak z fiolkami (render.js): strona gry i finał eventu Sowa Alchemik w Dziupli. Zmienne `--fiolka`
   i `--fiolka-h` (szerokość i wysokość rysunku fiolki) ustawia createRack. */

.fiolki-stojak {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  min-width: 0;
  min-height: 0;
}

/* Rząd fiolek stoi na desce stojaka. */
.fiolki-rzad {
  position: relative;
  display: flex;
  align-self: center;
  align-items: flex-end;
  max-width: 100%;
  padding: 0 6px 7px;
  box-sizing: border-box;
}

.fiolki-rzad::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 10px;
  border: 3px solid var(--kontur, #3b2f4a);
  border-radius: 7px;
  background: linear-gradient(180deg, #d8b48a, #b98d5f);
  box-sizing: border-box;
}

.fiolki-fiolka {
  position: relative;
  z-index: 1;
  flex: none;
  width: calc(var(--fiolka) + 8px);
  display: grid;
  justify-items: center;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 14px;
  color: var(--kontur, #3b2f4a);
  background: none;
  font: inherit;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.fiolki-fiolka:focus-visible {
  outline: 3px solid var(--niebieski, #4d9de0);
  outline-offset: 1px;
}

.fiolki-obraz,
.fiolki-svg {
  display: block;
  width: var(--fiolka);
  height: var(--fiolka-h);
}

.fiolki-svg {
  overflow: visible;
  transition: transform 0.12s ease-out;
}

/* Podniesiona fiolka i złota poświata (też przy podpowiedzi). */
.fiolki-fiolka.is-wybrana .fiolki-svg {
  transform: translateY(-12%);
  filter: drop-shadow(0 0 5px var(--zloto, #f4c542)) drop-shadow(0 5px 3px rgba(59, 47, 74, 0.3));
}

/* Lecąca fiolka jest nad innymi, ale stuknięcie przechodzi przez nią do tej, którą na chwilę zasłania. */
.fiolki-fiolka.is-leci {
  z-index: 5;
}

.fiolki-fiolka.is-leci .fiolki-obraz {
  pointer-events: none;
}

.fiolki-fiolka.is-skad .fiolki-svg,
.fiolki-fiolka.is-dokad .fiolki-svg {
  filter: drop-shadow(0 0 3px var(--zloto, #f4c542)) drop-shadow(0 0 6px var(--zloto, #f4c542));
}

/* Strzałka podpowiedzi nad fiolką. */
.fiolki-strzalka {
  position: absolute;
  z-index: 6;
  left: 50%;
  top: 4%;
  width: clamp(22px, calc(var(--fiolka) * 0.62), 34px);
  transform: translateX(-50%);
  pointer-events: none;
}

.fiolki-strzalka svg {
  display: block;
  width: 100%;
  overflow: visible;
  fill: none;
  stroke: var(--zloto, #f4c542);
  stroke-width: 5;
  stroke-linecap: round;
  stroke-linejoin: round;
  paint-order: stroke;
  filter: drop-shadow(0 0 0 var(--kontur, #3b2f4a)) drop-shadow(0 1px 1px var(--kontur, #3b2f4a))
    drop-shadow(0 -1px 0 var(--kontur, #3b2f4a));
  animation: fiolkiStrzalka 0.9s ease-in-out infinite;
}

@keyframes fiolkiStrzalka {
  50% {
    transform: translateY(5px);
  }
}

/* Grupy porcji w ruchu rosną i maleją od swojego dołu. */
.fiolki-ruch,
.fiolki-duch,
.fiolki-korek {
  transform-box: fill-box;
  transform-origin: 50% 100%;
}

.fiolki-strumyk {
  position: absolute;
  z-index: 4;
  border-radius: 4px;
  transform: translateX(-50%);
  transform-origin: 50% 0;
  pointer-events: none;
}

/* Ręka samouczka: palec stuka fiolkę. */
.fiolki-reka {
  position: absolute;
  z-index: 7;
  width: 34px;
  height: 34px;
  margin: -17px 0 0 -17px;
  border: 4px solid #ffffff;
  border-radius: 50%;
  background: rgba(59, 47, 74, 0.55);
  box-sizing: border-box;
  pointer-events: none;
  animation: fiolkiReka 1.2s ease-in-out infinite;
}

.fiolki-reka[hidden] {
  display: none;
}

@keyframes fiolkiReka {
  0%,
  100% {
    transform: scale(1);
  }
  45% {
    transform: scale(0.72);
    background: rgba(59, 47, 74, 0.8);
  }
}

@media (prefers-reduced-motion: reduce) {
  .fiolki-svg {
    transition: none;
  }

  .fiolki-strzalka svg,
  .fiolki-reka {
    animation: none;
  }
}

.sowie-reduced-effects .fiolki-svg {
  transition: none;
}

.sowie-reduced-effects .fiolki-strzalka svg,
.sowie-reduced-effects .fiolki-reka {
  animation: none;
}
```

### `SowieFiolki/style.css`

```css
/* Sowie Fiolki — strona gry (Analiza 16, rozdz. 5.7 i 5.8). Ekran „Pracownia”: Sówka na półce, „Graj dalej”, pięć
   poziomów i „Własna mieszanka”. Ekran planszy: u góry powrót, nazwa i pauza, na środku stojak na całe wolne miejsce
   (stojak.css), pod nim Sówka z dymkiem, na dole Cofnij, Podpowiedź i Od początku. W poziomie przyciski są z boku. */

html,
body {
  height: 100%;
  margin: 0;
}

/* Klasy z `display` nie mogą przebić atrybutu `hidden`. */
.fiolki [hidden] {
  display: none !important;
}

body {
  background: linear-gradient(180deg, #e9dcff 0%, #ffeede 62%, var(--niebo-dol) 100%) fixed;
  font-family: var(--czcionka-sowia);
  color: var(--kontur);
}

.fiolki {
  position: relative;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-columns: minmax(0, 1fr);
  gap: 6px;
  height: 100dvh;
  max-width: 1000px;
  margin: 0 auto;
  padding: max(6px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) max(6px, env(safe-area-inset-bottom))
    max(8px, env(safe-area-inset-left));
  box-sizing: border-box;
}

.fiolki-gora {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 6px;
}

.fiolki-tytul {
  margin: 0;
  font-size: clamp(16px, 5vw, 20px);
  line-height: 1.1;
  text-align: center;
}

.fiolki-jak {
  min-width: 48px;
  min-height: 48px;
  font-size: 22px;
  font-weight: var(--czcionka-pogrubiona);
}

.fiolki-pauza {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border: 0;
  border-radius: 50%;
  color: var(--kontur);
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 4px 10px rgba(59, 47, 74, 0.18);
  cursor: pointer;
}

.fiolki-pauza svg {
  width: 24px;
  height: 24px;
}

.fiolki-pauza:focus-visible,
.fiolki-poziom:focus-visible,
.fiolki-krok:focus-visible,
.fiolki-sowa-przycisk:focus-visible {
  outline: 3px solid var(--niebieski);
  outline-offset: 3px;
}

/* ---------- Pracownia ---------- */

.fiolki-pracownia {
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 2px 2px 12px;
}

.fiolki-pracownia > * {
  max-width: 620px;
  margin: 0 auto 12px;
}

/* Półka: Sówka, dymek i kolorowe buteleczki. */
.fiolki-polka {
  position: relative;
  display: grid;
  grid-template-columns: 104px minmax(0, 1fr);
  align-items: end;
  gap: 4px;
  padding: 0 10px 12px;
}

.fiolki-polka::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 13px;
  border: 3px solid var(--kontur);
  border-radius: 8px;
  background: linear-gradient(180deg, #d8b48a, #b98d5f);
  box-sizing: border-box;
}

.fiolki-sowa-przycisk {
  position: relative;
  z-index: 1;
  display: block;
  width: 104px;
  height: 104px;
  padding: 0;
  border: 0;
  border-radius: 24px;
  background: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.fiolki-sowa {
  display: block;
  width: 100%;
  height: 100%;
}

.fiolki-powitanie {
  position: relative;
  align-self: center;
  margin: 8px 0 14px;
  padding: 10px 14px;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 4px 12px rgba(59, 47, 74, 0.14);
  font-size: 16px;
  line-height: 1.3;
}

.fiolki-powitanie::before {
  content: "";
  position: absolute;
  left: -8px;
  bottom: 16px;
  width: 16px;
  height: 16px;
  background: #ffffff;
  transform: rotate(45deg);
}

.fiolki-dalej {
  display: block;
  width: 100%;
}

.fiolki-dalej small {
  display: block;
  font-weight: var(--czcionka-tekst);
  font-size: 14px;
}

/* Zlecenie Sowiego Eventu: eliksiry w ramce, zamknięte przygaszone. */
.fiolki-zlecenie {
  padding: 10px;
  border: 3px solid var(--kontur);
  border-radius: 24px;
  background: linear-gradient(180deg, #cdb4ff, #e9dcff);
}

.fiolki-zlecenie h2 {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 0 0 8px;
  font-size: 18px;
}

.fiolki-zlecenie h2 svg {
  width: 34px;
  height: 34px;
}

.fiolki-zlecenie .fiolki-poziomy {
  margin: 0;
}

.fiolki-zlecenie div.fiolki-poziom {
  box-sizing: border-box;
  background: rgba(255, 255, 255, 0.55);
  box-shadow: none;
  cursor: default;
}

.fiolki-zlecenie .is-zamkniety svg {
  opacity: 0.35;
  filter: grayscale(1);
}

.fiolki-poziomy {
  display: grid;
  gap: 8px;
  padding: 0;
  list-style: none;
}

.fiolki-poziom {
  display: grid;
  grid-template-columns: 58px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 72px;
  padding: 7px 14px 7px 8px;
  border: 0;
  border-radius: 20px;
  color: var(--kontur);
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(59, 47, 74, 0.12);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.fiolki-poziom:active {
  transform: translateY(2px);
}

.fiolki-poziom svg {
  display: block;
  width: 58px;
  height: 58px;
}

.fiolki-poziom strong {
  display: block;
  font-size: 18px;
}

.fiolki-poziom small {
  display: block;
  font-size: 14px;
  line-height: 1.25;
}

.fiolki-licznik {
  display: grid;
  justify-items: center;
  font-size: 12px;
  line-height: 1.1;
}

.fiolki-licznik b {
  font-size: 20px;
}

/* „Własna mieszanka”: trzy liczniki z „−” i „+”, podgląd stojaka i podpis trudności. */
.fiolki-wlasna {
  padding: 12px;
  border-radius: 22px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.94), rgba(255, 236, 246, 0.94));
  box-shadow: 0 4px 12px rgba(59, 47, 74, 0.12);
}

.fiolki-wlasna h2 {
  margin: 0 0 8px;
  font-size: 19px;
}

.fiolki-opcja {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 48px 44px 48px;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}

.fiolki-opcja output {
  font-size: 22px;
  font-weight: var(--czcionka-pogrubiona);
  text-align: center;
}

.fiolki-krok {
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  color: var(--kontur);
  background: var(--niebo-gora);
  box-shadow: 0 3px 0 rgba(59, 47, 74, 0.2);
  font: inherit;
  font-size: 26px;
  font-weight: var(--czcionka-pogrubiona);
  line-height: 1;
  cursor: pointer;
}

.fiolki-krok:disabled {
  opacity: 0.4;
  cursor: default;
}

.fiolki-podglad {
  --fiolka: 20px;

  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 3px;
  min-height: 60px;
  margin: 8px 0 4px;
}

.fiolki-podglad .fiolki-svg {
  width: 20px;
  height: auto;
}

.fiolki-podpis,
.fiolki-poprawka {
  margin: 0 0 6px;
  font-size: 15px;
  text-align: center;
}

.fiolki-poprawka {
  font-weight: var(--czcionka-pogrubiona);
  color: #a04a00;
}

.fiolki-mieszaj {
  display: block;
  width: 100%;
}

/* ---------- Plansza ---------- */

.fiolki-gra {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto auto;
  gap: 8px;
  min-height: 0;
}

.fiolki-stol {
  min-height: 0;
}

.fiolki-mowa {
  display: grid;
  grid-template-columns: 58px minmax(0, 1fr);
  align-items: center;
  gap: 8px;
  max-width: 560px;
  width: 100%;
  margin: 0 auto;
}

.fiolki-mowa .fiolki-sowa-przycisk {
  width: 58px;
  height: 58px;
}

.fiolki-dymek {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 44px;
  padding: 4px 6px 4px 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 3px 10px rgba(59, 47, 74, 0.12);
  font-size: 15px;
  line-height: 1.2;
}

.fiolki-dymek p {
  margin: 0;
}

.fiolki-dymek .sowie-ui-button {
  flex: none;
  min-height: 44px;
  padding: 6px 12px;
  font-size: 15px;
}

.fiolki-przyciski {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  max-width: 560px;
  width: 100%;
  margin: 0 auto;
}

.fiolki-przyciski button {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 1px;
  min-height: 56px;
  padding: 4px 2px;
  font-size: 14px;
  line-height: 1.1;
}

.fiolki-przyciski svg {
  width: 24px;
  height: 24px;
}

.fiolki-przyciski button:disabled {
  opacity: 0.5;
  cursor: default;
}

/* Najniższe telefony: mniejsza Sówka i przyciski, żeby stojak miał miejsce. */
@media (max-height: 640px) and (orientation: portrait) {
  .fiolki-gra {
    gap: 5px;
  }

  .fiolki-mowa {
    grid-template-columns: 44px minmax(0, 1fr);
  }

  .fiolki-mowa .fiolki-sowa-przycisk {
    width: 44px;
    height: 44px;
  }

  .fiolki-przyciski button {
    min-height: 48px;
  }
}

/* Telefon poziomo: stojak z lewej na całą wysokość, Sówka i przyciski w kolumnie z prawej. */
@media (max-height: 560px) and (orientation: landscape) {
  .fiolki-gra {
    grid-template-columns: minmax(0, 1fr) 176px;
    grid-template-rows: minmax(0, 1fr) auto;
  }

  .fiolki-stol {
    grid-row: 1 / span 2;
  }

  .fiolki-mowa {
    grid-template-columns: minmax(0, 1fr);
    align-content: end;
    justify-items: center;
    gap: 4px;
  }

  .fiolki-dymek {
    width: 100%;
    flex-wrap: wrap;
    justify-content: center;
    padding: 6px 8px;
    font-size: 14px;
    text-align: center;
    box-sizing: border-box;
  }

  .fiolki-przyciski {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .fiolki-przyciski button:first-child {
    grid-column: 1 / -1;
  }

  .fiolki-przyciski button {
    min-height: 46px;
  }
}

/* Komputer i tablet: większa Sówka obok planszy. */
@media (min-width: 760px) and (min-height: 561px) {
  .fiolki-mowa {
    grid-template-columns: 84px minmax(0, 1fr);
  }

  .fiolki-mowa .fiolki-sowa-przycisk {
    width: 84px;
    height: 84px;
  }
}

/* ---------- Wygrana ---------- */

.fiolki-wygrana {
  display: grid;
  justify-items: center;
  gap: 4px;
  text-align: center;
}

.fiolki-wygrana p {
  margin: 0;
  font-size: 17px;
}

.fiolki-wygrana-sowa {
  position: relative;
  width: 150px;
  height: 150px;
}

/* Po łyku eliksiru Sówka przez chwilę mieni się kolorami. */
.fiolki-wygrana-sowa.is-mieni .fiolki-sowa {
  animation: fiolkiMieni 2.6s ease-in-out 0.5s both;
}

@keyframes fiolkiMieni {
  0%,
  100% {
    filter: none;
  }
  15% {
    filter: sepia(0.5) saturate(3) hue-rotate(60deg);
  }
  45% {
    filter: sepia(0.5) saturate(3) hue-rotate(190deg);
  }
  80% {
    filter: sepia(0.5) saturate(3) hue-rotate(330deg);
  }
}

.fiolki-babelek {
  position: absolute;
  bottom: 30%;
  left: var(--x);
  width: var(--r);
  height: var(--r);
  border: 2px solid var(--kontur);
  border-radius: 50%;
  background: var(--kolor);
  opacity: 0;
  animation: fiolkiBabelek 1.8s ease-out var(--po) 2;
}

@keyframes fiolkiBabelek {
  0% {
    transform: translateY(20px) scale(0.4);
    opacity: 0;
  }
  20% {
    opacity: 0.9;
  }
  100% {
    transform: translateY(-105px) scale(1);
    opacity: 0;
  }
}

/* ---------- Zamknięta pracownia ---------- */

.fiolki-zamkniete {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 12px;
  text-align: center;
}

.fiolki-zamkniete svg {
  width: min(56vw, 220px);
  height: auto;
}

.fiolki-zamkniete h2,
.fiolki-zamkniete p {
  max-width: 420px;
  margin: 0;
}

/* ---------- Pauza ---------- */

/* Warstwa pauzy (shared/ui/pause-menu.js). Fiolki nie wczytują shared/engine/shell.css, więc jej styl jest tutaj (jak
   w Sowiej Farmie i Sowich Trójkach): zakrywa cały ekran, karta na dole. Bez tego menu stoi pod grą jak zwykły element
   siatki, a stojak zmniejsza się i zasłania jego przyciski. */
.fiolki > .sowie-pause-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right))
    max(24px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
  background: rgba(59, 47, 74, 0.45);
  touch-action: manipulation;
}

.fiolki-live {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

@media (prefers-reduced-motion: reduce) {
  .fiolki-wygrana-sowa.is-mieni .fiolki-sowa,
  .fiolki-babelek {
    animation: none;
  }
}

.sowie-reduced-effects .fiolki-wygrana-sowa.is-mieni .fiolki-sowa,
.sowie-reduced-effects .fiolki-babelek {
  animation: none;
}
```

### `assets/svg/fiolki/gotowa.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <!-- Sowie Fiolki: gotowa fiolka — jeden kolor, korek i iskierki (karta „Cel gry”). -->
  <path d="M46 34V100.0A18.0 18.0 0 0 0 82 100.0V34Z" fill="#dff5fb"/>
  <path d="M46 50V100.0A18.0 18.0 0 0 0 82 100.0V50Z" fill="#e8465a"/>
  <path d="M46 34V100.0A18.0 18.0 0 0 0 82 100.0V34" fill="none" stroke="#3b2f4a" stroke-width="4"/>
  <path d="M55.0 46V94.0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
  <rect x="41" y="28" width="46" height="9" rx="4.5" fill="#dff5fb" stroke="#3b2f4a" stroke-width="4"/>
  <path d="M50 15Q64.0 11 78 15L75 34H53Z" fill="#c9a47e" stroke="#3b2f4a" stroke-width="4" stroke-linejoin="round"/>
  <path d="M64 92C50 83 54 73 59.5 73 62.5 73 64 75.5 64 77.5 64 75.5 65.5 73 68.5 73 74 73 78 83 64 92Z" fill="#ff9fb2"/>
  <g fill="#f4c542" stroke="#3b2f4a" stroke-width="2.5" stroke-linejoin="round"><path d="m24 44 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/><path d="m104 62 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/></g>
</svg>
```

### `assets/svg/fiolki/przelewanie.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <!-- Sowie Fiolki: przelewanie — przechylona fiolka nalewa niebieski płyn do drugiej (karta „Przelewanie”). -->
  <g transform="rotate(66 60 22)">
  <path d="M29 28V86.0A14.0 14.0 0 0 0 57 86.0V28Z" fill="#dff5fb"/>
  <path d="M29 80V86.0A14.0 14.0 0 0 0 57 86.0V80Z" fill="#f4c542"/>
  <rect x="29" y="62" width="28" height="18.5" fill="#4d9de0"/>
  <path d="M29 28V86.0A14.0 14.0 0 0 0 57 86.0V28" fill="none" stroke="#3b2f4a" stroke-width="4"/>
  <path d="M36.0 40V80.0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
  <rect x="24" y="22" width="38" height="9" rx="4.5" fill="#dff5fb" stroke="#3b2f4a" stroke-width="4"/>
  </g>
  <path d="M77 36V92" fill="none" stroke="#4d9de0" stroke-width="6" stroke-linecap="round"/>
  <path d="M63 58V105.0A15.0 15.0 0 0 0 93 105.0V58Z" fill="#dff5fb"/>
  <path d="M63 102V105.0A15.0 15.0 0 0 0 93 105.0V102Z" fill="#e8465a"/>
  <rect x="63" y="86" width="30" height="16.5" fill="#4d9de0"/>
  <path d="M63 58V105.0A15.0 15.0 0 0 0 93 105.0V58" fill="none" stroke="#3b2f4a" stroke-width="4"/>
  <path d="M70.5 70V99.0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
  <rect x="58" y="52" width="40" height="9" rx="4.5" fill="#dff5fb" stroke="#3b2f4a" stroke-width="4"/>
</svg>
```

### `assets/svg/fiolki/mieszanka.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">
  <!-- Sowie Fiolki: trzy fiolki z pomieszanymi kolorami na desce stojaka (karty „Plansza” i „Własna mieszanka”). -->
  <path d="M13 30V97.0A13.0 13.0 0 0 0 39 97.0V30Z" fill="#dff5fb"/>
  <path d="M13 90V97.0A13.0 13.0 0 0 0 39 97.0V90Z" fill="#e8465a"/>
  <rect x="13" y="70" width="26" height="20.5" fill="#f4c542"/>
  <rect x="13" y="50" width="26" height="20.5" fill="#4d9de0"/>
  <path d="M13 30V97.0A13.0 13.0 0 0 0 39 97.0V30" fill="none" stroke="#3b2f4a" stroke-width="4"/>
  <path d="M19.5 42V91.0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
  <rect x="8" y="24" width="36" height="9" rx="4.5" fill="#dff5fb" stroke="#3b2f4a" stroke-width="4"/>
  <path d="M51 30V97.0A13.0 13.0 0 0 0 77 97.0V30Z" fill="#dff5fb"/>
  <path d="M51 90V97.0A13.0 13.0 0 0 0 77 97.0V90Z" fill="#3fae6a"/>
  <rect x="51" y="70" width="26" height="20.5" fill="#e8465a"/>
  <rect x="51" y="50" width="26" height="20.5" fill="#9b6ddb"/>
  <path d="M51 30V97.0A13.0 13.0 0 0 0 77 97.0V30" fill="none" stroke="#3b2f4a" stroke-width="4"/>
  <path d="M57.5 42V91.0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
  <rect x="46" y="24" width="36" height="9" rx="4.5" fill="#dff5fb" stroke="#3b2f4a" stroke-width="4"/>
  <path d="M89 30V97.0A13.0 13.0 0 0 0 115 97.0V30Z" fill="#dff5fb"/>
  <path d="M89 90V97.0A13.0 13.0 0 0 0 115 97.0V90Z" fill="#4d9de0"/>
  <rect x="89" y="70" width="26" height="20.5" fill="#9b6ddb"/>
  <path d="M89 30V97.0A13.0 13.0 0 0 0 115 97.0V30" fill="none" stroke="#3b2f4a" stroke-width="4"/>
  <path d="M95.5 42V91.0" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
  <rect x="84" y="24" width="36" height="9" rx="4.5" fill="#dff5fb" stroke="#3b2f4a" stroke-width="4"/>
  <rect x="4" y="108" width="120" height="13" rx="6" fill="#c9a47e" stroke="#3b2f4a" stroke-width="4"/>
</svg>
```
