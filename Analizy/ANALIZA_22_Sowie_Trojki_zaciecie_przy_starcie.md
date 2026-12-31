# Analiza 22 — Sowie Trójki: zacięcie przy pierwszej planszy po otwarciu gry

Data: 2026-12-31. Prośba właściciela: „To napisz analizę dotyczącą błędu w Sowich Trójkach. Analizę wypchnij na Main.
Poprawka będzie w osobnym zadaniu.” (`UWAGI_WLASCICIELA.md`, K41)

**Stan: sama analiza. Kod gry jest bez zmian.** Numery linii i pomiary dotyczą commita `04f0df6`.

Skąd ten błąd: gracz zgłosił zacinanie przy starcie **Sowich Torów**, a sprawdzanie zaczęło się omyłkowo od Sowich Trójek.
W Trójkach znalazł się osobny błąd, opisany tutaj. Nie wyjaśnia on zgłoszenia z Torów, bo tam kod startu jest inny.

## 1. W skrócie

- **Objaw:** po otwarciu gry pierwsze „Graj” na mapie zacina telefon. Kolejne plansze startują już płynnie. Po ponownym
  otwarciu gry zacięcie wraca.
- **Przyczyna:** gra przygotowuje wszystkie obrazki dwa razy. Najpierw na mapie, za małe. Potem drugi raz, w dużym
  rozmiarze, dokładnie wtedy, gdy gracz zaczyna planszę.
- **Drugi skutek:** kto stuknie „Graj” bardzo szybko, przez całą pierwszą planszę widzi rozmytą Sówkę, a zacięcie dostaje przy
  następnej planszy.
- **Czy da się naprawić:** tak, małą zmianą w dwóch plikach (`SowieTrojki/main.js`, `SowieTrojki/tiles.js`). Bez zmian
  w zapisie gracza, w bazie, w grafikach i w częściach wspólnych z innymi grami.
- **Efekt w pomiarach:** przerwy po „Graj” spadają z ok. 0,9–1 s do ok. 0,2 s (procesor spowolniony 4 razy), a pamięć
  na obrazki z ok. 57 MB do ok. 23 MB.
- **Ryzyko:** małe. Przed wdrożeniem zostały do zrobienia pełne testy i dokumentacja gry (rozdz. 7).

Pomiary są z Chromium udającego telefon gracza (393 × 873, ostrość 2,75, spowolniony procesor), nie z prawdziwego Redmi
Note 10 Pro. Pokazują, co się dzieje i jaka jest różnica, ale czasy na telefonie mogą być inne.

## 2. Co się dzieje po kolei

Obrazki gry (Sówka, kafelki, przeszkody) to pliki SVG. Gra zamienia je na zwykłe obrazki w pamięci, czyli **atlas**
(`shared/engine/sprites.js`). Rozmiar atlasu zależy od tego, jak duże będą obrazki na ekranie. Gdy potrzebne są wyraźnie
większe, atlas powstaje od nowa w całości: 44 rysunki SVG.

1. Gracz otwiera grę i widzi mapę. Ekran planszy jest ukryty, więc jego rozmiary wynoszą 0.
2. `resize()` liczy z tych zer potrzebną ostrość. Wychodzi najmniejsza dozwolona: 64 × 2 = **128** pikseli na jednostkę.
   Powstaje mały atlas (44 rysunki).
3. Gracz stuka „Graj”. Ekran planszy się pokazuje i ma prawdziwe rozmiary. Ten sam wzór daje teraz ok. **442**.
4. Gra uznaje, że atlas jest za mały, i **buduje go od nowa** (kolejne 44 rysunki), kiedy gracz patrzy już na planszę. To jest
   zacięcie.
5. Przy następnych planszach atlas ma dobry rozmiar, więc nic się nie dzieje.
6. Po zamknięciu i otwarciu gry pamięć jest pusta i wszystko zaczyna się od punktu 1.

## 3. Przyczyny w kodzie

### 3.1. Atlas budowany dwa razy (główna)

`SowieTrojki/main.js`, `resize()`, linie 217–234:

```js
const cell = renderer.cellSize();
const owl = owlCanvas.getBoundingClientRect().height * 0.78;
const ratio = getDpr();
const needed = Math.max(64, cell * 0.8, owl / 1.2) * ratio;
if (!atlas.ready() || needed > atlas.pixelsPerUnit() * 1.15) {
  atlas.ensure(needed) // …
```

Na mapie sekcja gry jest ukryta, więc `cell` i `owl` nie mówią nic o prawdziwej planszy. Zostaje dolna granica 64.

### 3.2. Atlas większy, niż trzeba

Wzór bierze **wysokość** płótna Sówki (`height * 0.78`, na telefonie gracza ok. 342 px). Sówka jest jednak rysowana
w rozmiarze `min(height * 0.78, width * 0.9)` (`SowieTrojki/owl-view.js`, `restPose()`, linia 58), czyli ok. 170 px. Obrazki
powstają ok. 1,56 raza większe w każdą stronę i zajmują ok. 2,4 raza więcej pamięci. Na ekranie tego nie widać, a druga
budowa trwa dłużej.

### 3.3. Szybkie stuknięcie: rozmyta Sówka

Gdy atlas jest już w budowie, `ensure()` oddaje obietnicę tej trwającej budowy (`shared/engine/sprites.js`, linia 190) i nie
patrzy, że teraz potrzebny jest większy. Kto stuknie „Graj”, zanim mały atlas będzie gotowy, gra na małym. Sówka jest rozmyta
aż do następnego przeliczenia układu, zwykle do kolejnej planszy. Dopiero wtedy przychodzi druga budowa i zacięcie.
Sprawdzone: na pierwszej planszy 44 rysunki i rozmyta Sówka, po starcie następnej 88 rysunków i Sówka ostra.

### 3.4. Obrazki kafelków rysowane w każdej klatce

`SowieTrojki/tiles.js`, `createTilePainter`, `sprite()`, linie 151–166: dopóki atlasu nie ma, obrazek kafelka nie trafia do
pamięci. Plansza ma 64 pola, więc w **każdej klatce** powstaje kilkadziesiąt nowych płócien. Przez 1,5 s bez atlasu naliczyło
się ich 4674, a po poprawce 10. Dotyczy to tylko gracza, który stuka od razu po wejściu, i to akurat wtedy, gdy telefon ma
najwięcej pracy.

### 3.5. Muzyka (mniejszy składnik, bez poprawki)

Po pierwszym stuknięciu przeglądarka rozpakowuje muzykę planszy, a `alignByFingerprint` (`shared/engine/audio.js`) szuka
w niej początku pętli. To jedno zadanie ok. 100–110 ms przy procesorze spowolnionym 4 razy, 0,3–1 s po „Graj”. Proponowana
poprawka tego nie rusza, bo `audio.js` jest wspólny dla wszystkich gier.

## 4. Pomiary

Suma przerw między klatkami dłuższych niż 40 ms, liczona po „Graj”:

| Warunki                                         | Teraz                            | Z poprawką                  |
| ----------------------------------------------- | -------------------------------- | --------------------------- |
| Procesor ×4 wolniejszy, 3 s na mapie            | 918–1034 ms (najdłuższa 400–617) | 183 ms (najdłuższa 100)     |
| Procesor ×4 wolniejszy, „Graj” od razu          | 867 ms (najdłuższa 617)          | 383 ms (najdłuższa 183)     |
| Procesor ×6 wolniejszy, „Graj” od razu          | 1750 ms (najdłuższa 883)         | 333 ms (najdłuższa 183)     |
| Druga plansza bez zamykania gry, ×4             | 50–117 ms                        | 117 ms                      |
| Rysunki SVG zamieniane po „Graj” (3 s na mapie) | 44                               | 0                           |
| Rysunki SVG razem: mapa i plansza               | 88                               | 44                          |
| Pamięć na atlas na planszy                      | ok. 57 MB (14,3 mln pikseli)     | ok. 23 MB (5,8 mln pikseli) |

**Koszt poprawki:** duży atlas powstaje na mapie, więc wejście na mapę trwa dłużej (×4: przerwy 517 → 717 ms, ×6:
733 → 1233 ms). To praca przeniesiona z chwili „Graj”, a razem i tak jest jej mniej (×6, mapa i start: 2483 → 1566 ms).

Każda wartość pochodzi z jednego do kilku przebiegów, więc różnice rzędu 50 ms są przypadkowe.

## 5. Proponowana poprawka

1. **Zmierzyć planszę już na mapie.** Nowa funkcja `plannedDensity()` w `main.js` w jednym kroku skryptu pokazuje ekran gry,
   mierzy planszę 8 × 8 i Sówkę, po czym go chowa i przywraca przewinięcie mapy. Przeglądarka nie zdąży tego narysować, więc
   gracz niczego nie widzi. Wynik jest pamiętany dla danego rozmiaru okna. Atlas powstaje raz, od razu w dobrym rozmiarze.
2. **Liczyć ostrość z prawdziwego rozmiaru Sówki** (`owlView.head().size`), a nie z wysokości jej płótna.
3. **Pamiętać także obrazki sprzed atlasu**, pod osobnym kluczem. Gdy atlas jest gotowy, stare nie są używane.

Punkt 1 usuwa też rozmytą Sówkę z rozdz. 3.3, bo pierwsza budowa jest od razu właściwa.

Dlaczego plansza 8 × 8: w grze są tylko plansze 8 × 8 i 9 × 8. Niższa zostawia Sówce najwięcej miejsca, więc atlas z niej
policzony wystarcza na każdy poziom. **Gdyby doszły plansze o innych wymiarach, trzeba zmienić `LOWEST_BOARD`.**

Dlaczego bez nowych eksportów między plikami: telefon może przez chwilę mieć część plików starych i część nowych (praca bez
sieci, `sw.js`). Brakujący eksport zatrzymałby wtedy grę. Tu każda mieszanka działa.

Czego nie robić:

- Nie podnosić dolnej granicy 64 na sztywno. Ekrany są różne, więc na jednych atlas byłby za duży, a na innych za mały.
- Nie zmieniać `ensure()` w `shared/engine/sprites.js`. Korzystają z niego wszystkie gry, a ten błąd da się naprawić
  w samych Trójkach.

### Treść poprawki

Do nałożenia na commit `04f0df6` (`git apply`). Zawiera komentarze do kodu, bez dokumentacji.

```diff
diff --git a/SowieTrojki/main.js b/SowieTrojki/main.js
index f104afb..5ad0a62 100644
--- a/SowieTrojki/main.js
+++ b/SowieTrojki/main.js
@@ -193,17 +193,47 @@ function announce(text) {
 // Pion: wiersz planszy ma dokładnie jej wysokość (--board-h), resztę zajmuje Sówka; kolumna Sówki rośnie
 // z wysokością jej pola (--owl-w). Dymek stoi obok głowy Sówki (--bubble-x/--bubble-y). W poziomie te zmienne
 // nie są używane (style.css ma własną siatkę kolumn).
-function fitLayout() {
-  if (run) {
-    const cols = run.board.cols;
-    const cell = Math.floor(boardWrap.clientWidth / cols);
-    gameNode.style.setProperty("--board-h", `${cell * run.board.rows + 12}px`);
+function fitLayout(board = run?.board) {
+  if (board) {
+    const cell = Math.floor(boardWrap.clientWidth / board.cols);
+    gameNode.style.setProperty("--board-h", `${cell * board.rows + 12}px`);
   }
   const area = owlArea.getBoundingClientRect();
   const owlWidth = Math.round(Math.max(96, Math.min(area.height * 0.8, area.width * 0.5)));
   owlArea.style.setProperty("--owl-w", `${owlWidth}px`);
 }

+// Ostrość atlasu (px CSS na jednostkę świata): pole planszy i Sówka tak duża, jak naprawdę jest rysowana (1,2 jednostki).
+const drawnDensity = () => Math.max(64, renderer.cellSize() * 0.8, owlView.head().size / 1.2);
+
+// Niższa z plansz (8 × 8) — zostawia Sówce najwięcej miejsca, więc atlas z niej policzony wystarcza na każdy poziom.
+const LOWEST_BOARD = Object.freeze({ cols: 8, rows: 8 });
+let planned = { key: "", density: 64 };
+
+/**
+ * Ostrość atlasu potrzebna na planszy, policzona już na mapie: ekran gry pokazuje się na chwilę do zmierzenia (w jednym
+ * kroku skryptu — gracz tego nie widzi). Dzięki temu atlas powstaje raz, na mapie, a „Graj” nie przebudowuje go
+ * na oczach gracza (zacięcie telefonu przy pierwszej planszy po otwarciu gry). Pomiar raz na rozmiar okna.
+ */
+function plannedDensity() {
+  const key = `${window.innerWidth}x${window.innerHeight}`;
+  if (planned.key === key) return planned.density;
+  const scroll = mapScreen.scrollTop;
+  gameNode.hidden = false;
+  mapScreen.hidden = true;
+  fitLayout(LOWEST_BOARD);
+  renderer.resize();
+  owlView.resize();
+  const density = drawnDensity();
+  const visible = boardWrap.clientWidth > 0;
+  gameNode.hidden = true;
+  mapScreen.hidden = false;
+  mapScreen.scrollTop = scroll;
+  // Strona niewidoczna (np. zasłonięta przy starcie) — pomiar do powtórzenia przy następnej okazji.
+  if (visible) planned = { key, density };
+  return density;
+}
+
 // Dymek Sówki obok jej głowy (zmienne --bubble-x / --bubble-y).
 function placeBubble() {
   const area = owlArea.getBoundingClientRect();
@@ -215,14 +245,12 @@ function placeBubble() {

 // Nowy układ: wysokość planszy, płótna planszy i Sówki, dymek, atlas w potrzebnej ostrości, ręka samouczka.
 function resize() {
+  const onMap = screen === "map" ? plannedDensity() : 0;
   fitLayout();
   renderer.resize();
   owlView.resize();
   placeBubble();
-  const cell = renderer.cellSize();
-  const owl = owlCanvas.getBoundingClientRect().height * 0.78;
-  const ratio = getDpr();
-  const needed = Math.max(64, cell * 0.8, owl / 1.2) * ratio;
+  const needed = (onMap || drawnDensity()) * getDpr();
   if (!atlas.ready() || needed > atlas.pixelsPerUnit() * 1.15) {
     atlas
       .ensure(needed)
diff --git a/SowieTrojki/tiles.js b/SowieTrojki/tiles.js
index aa90c67..eff4d36 100644
--- a/SowieTrojki/tiles.js
+++ b/SowieTrojki/tiles.js
@@ -147,9 +147,10 @@ const ICON_WIDTH = Object.freeze({ lisc: 0.6, zloty: 0.6, humbak: 0.78, kozka: 0
 export function createTilePainter({ atlas }) {
   const cache = new Map();

-  // Gotowy obrazek z pamięci albo nowy (rysowany raz przez `paint`); zapamiętywany dopiero przy wczytanym atlasie.
+  // Gotowy obrazek z pamięci albo nowy (rysowany raz przez `paint`). Obrazek sprzed wczytania atlasu (sam kształt, bez
+  // grafiki) ma w pamięci osobny klucz: nie rysuje się od nowa w każdej klatce, a po wczytaniu atlasu nie jest używany.
   function sprite(key, size, ratio, paint) {
-    const full = `${key}|${size}|${ratio}`;
+    const full = `${key}|${size}|${ratio}|${atlas.ready() ? 1 : 0}`;
     let canvas = cache.get(full);
     if (canvas) return canvas;
     canvas = globalThis.document.createElement("canvas");
@@ -160,8 +161,7 @@ export function createTilePainter({ atlas }) {
     context.lineJoin = "round";
     context.lineCap = "round";
     paint(context, size);
-    // Grafiki atlasu mogą się jeszcze wczytywać — obrazka bez atlasu nie zapamiętujemy.
-    if (atlas.ready()) cache.set(full, canvas);
+    cache.set(full, canvas);
     return canvas;
   }

```

## 6. Co jest sprawdzone

Poprawka była wypróbowana na kopii gry, poza repozytorium. Dane gracza trzymane były tylko w pamięci strony
(`?cloud=memory`), bez połączenia z produkcyjną bazą.

| Sprawdzenie                                                                | Wynik                                                         |
| -------------------------------------------------------------------------- | ------------------------------------------------------------- |
| ESLint, Prettier                                                           | bez uwag                                                      |
| Testy jednostkowe Trójek, silnika, płynności, dźwięku, PWA, architektury   | 103 na 103                                                    |
| 7 ekranów (telefony, telefon poziomo, tablet, komputer), poziomy 1, 7 i 30 | rysunki SVG 88 → 44, rozmiary pól i Sówki identyczne          |
| Zrzuty przed i po                                                          | mapa bez różnic; na planszy tylko ruch Sówki i ręki samouczka |
| Złota Sowa (inna skórka)                                                   | jedna budowa na mapie, na planszy żadnej                      |
| Przewinięta mapa i zmiana rozmiaru okna                                    | przewinięcie zostaje, ekran gry nie wyskakuje                 |
| Obrót telefonu na mapie i powrót                                           | bez dodatkowej budowy                                         |
| Poziom 30 → mapa → poziom 1 → mapa → „Bez końca” → mapa → poziom 7         | jedna budowa na całość, bez błędów                            |
| Wejście od razu na poziom (`?poziom=5`)                                    | jedna budowa, bez błędów                                      |
| Wolna sieć: plansza przed obrazkami                                        | gra działa, po wczytaniu obrazki się pojawiają                |
| Zmiana ostrości przez automat płynności (niska → pełna)                    | rysunki SVG 132 → 44, bez błędów                              |

**Nie jest sprawdzone:**

- testy przeglądarkowe Trójek: przerwane po ok. 12 z 55, do tego miejsca bez błędu;
- pełny `npm test`;
- prawdziwy telefon.

## 7. Plan osobnego zadania

**Stan (2026-12-31):** poprawka z rozdz. 5 nałożona na kod gry w osobnym zadaniu (K43), z testami i dokumentacją.

1. Nałożyć poprawkę z rozdz. 5 i sprawdzić, czy `SowieTrojki/main.js` i `tiles.js` nie zmieniły się od `04f0df6`.
2. Dopisać test, który pilnuje błędu: po otwarciu gry i „Graj” atlas nie powstaje drugi raz (liczba zamian SVG na planszy = 0).
   Drugi test: szybkie „Graj” w trakcie budowy daje od razu ostrą Sówkę.
3. Uzupełnić dokumentację:
   - `SowieTrojki/docs/Documentation.md`: opis `createTilePainter` (pamięć i klucz), „Układ” (zdanie „Atlas dociągany do
     ostrości…”), rozdz. „Wydajność”;
   - `SowieTrojki/docs/README.md`: krótka wzmianka dla gracza.
   - Atlas grafik bez zmian, bo żadna grafika się nie zmienia.
4. Pełny `npm test` na zielono, wypchnięcie na `main`, sprawdzenie testów na GitHubie.
5. Sprawdzenie na telefonie gracza: zamknąć grę, otworzyć, poczekać chwilę na mapie i stuknąć „Graj”. Potem to samo, ale „Graj”
   od razu.

**Gdyby coś poszło źle:** wystarczy cofnąć jeden commit. Poprawka niczego nie zapisuje, więc postęp gracza jest bezpieczny
w obu kierunkach.

## 8. Do sprawdzenia przy okazji

Nie są to potwierdzone błędy, tylko miejsca o podobnej budowie:

- **Sowie Ogrody** (`SowieOgrody/ogrod/main.js`, linia 885) i **Sowia Farma** (`SowiaFarma/main.js`, linia 3288) też powiększają
  atlas, gdy układ ekranu tego wymaga. Warto policzyć, ile razy powstaje on tam po otwarciu gry.
- **`scripts/perf-bench.cjs`** wstawia dane gracza, szukając w `shared/sowie-cloud.js` tekstu
  `Promise.resolve(new MemoryBackend())`. Tego tekstu już tam nie ma (jest `memoryBackend()`), więc pomiary po cichu idą bez
  tych danych.
