# CRACK — dokumentacja projektowa minigier labCAPTCHA

**Typ dokumentu:** Game Design Document (GDD) + specyfikacja funkcjonalna i techniczna  
**Wersja dokumentu:** 1.0  
**Data weryfikacji źródeł:** 5 grudnia 2026 r.  
**Przeznaczenie:** samodzielna implementacja czterech krótkich gier logicznych inspirowanych terminalami w CRACK, jako niezależne moduły lub część większej gry.

## 0. Zakres i wiarygodność

CRACK (Rafoli, Steam App ID 4312190, premiera 26.10.2026) zawiera interaktywne zagadki terminalowe nazywane labCAPTCHA. Niniejszy dokument opisuje mechaniki rozpoznane w publicznych poradnikach i proponuje kompletną, niezależną implementację ich odpowiedników. Nie jest dokumentacją kodu źródłowego CRACK ani wynikiem dekompilacji.

Oznaczenia stosowane w dokumencie:

- **[P] Potwierdzone:** ogólna mechanika lub zachowanie opisane w źródłach wymienionych w rozdziale 10.
- **[Z] Założenie projektowe:** konkretna decyzja dla tworzonego odpowiednika, np. rozmiar planszy, interfejs, algorytm, czas animacji, punktacja. Wszystkie normatywne wymagania, tabele trudności, schematy, pseudokod i przykłady w rozdziałach 2–9 są [Z], chyba że oznaczono inaczej.
- **[N] Nieustalone:** szczegóły oryginału, których dostępne źródła nie pozwalają wiarygodnie określić.

Nie zweryfikowano bezpośrednio działającej kopii gry ani nagrań klatka po klatce. Poradniki z okresu premiery często przedstawiają podobne informacje, więc nie należy traktować ich jako niezależnych testów. Oficjalne ogłoszenie aktualizacji 2.0 z 23.11.2026 potwierdza nowy tryb Incremental Mode, ale nie zawiera kompletnego katalogu minigier ani ich reguł. Cztery opisane rodzaje są zatem katalogiem udokumentowanym, nie gwarancją kompletności aktualnej wersji gry.

## Spis treści

1. [Katalog i rola minigier](#1-katalog-i-rola-minigier)
2. [Wspólny model rozgrywki](#2-wspólny-model-rozgrywki)
3. [Pipe Rotation — obracanie rur](#3-pipe-rotation--obracanie-rur)
4. [Waveform Matching — dopasowywanie fal](#4-waveform-matching--dopasowywanie-fal)
5. [Sliding Tiles — przesuwanka](#5-sliding-tiles--przesuwanka)
6. [Memory Cards — odkrywanie par](#6-memory-cards--odkrywanie-par)
7. [Architektura aplikacji](#7-architektura-aplikacji)
8. [Integracja z terminalami](#8-integracja-z-terminalami)
9. [Testy, balans i kryteria odbioru](#9-testy-balans-i-kryteria-odbioru)
10. [Źródła i ograniczenia](#10-źródła-i-ograniczenia)

## 1. Katalog i rola minigier

| ID       | Nazwa angielska                | Nazwa polska      | Gatunek / mechanika dominująca                               | Zadanie                                             |
| -------- | ------------------------------ | ----------------- | ------------------------------------------------------------ | --------------------------------------------------- |
| `pipes`  | Pipe Rotation / Rotate Pipes   | Obracanie rur     | Network connection puzzle, łamigłówka przestrzenna i grafowa | Połączyć dwa końce instalacji przez obrót elementów |
| `wave`   | Waveform Matching              | Dopasowywanie fal | Łamigłówka ciągła, dopasowanie wzorca                        | Uzgodnić przebieg regulowany z referencyjnym        |
| `slide`  | Sliding Tiles / Sliding Puzzle | Przesuwanka       | Łamigłówka permutacyjna z pustym polem                       | Ustawić kafelki w odpowiadających im miejscach      |
| `memory` | Memory Cards / Concentration   | Odkrywanie par    | Gra pamięciowa, dopasowywanie wzorców                        | Odnaleźć wszystkie pary kart                        |

**[P] Kontekst w CRACK:** zagadki służą m.in. do interakcji z systemem uspokajania okazu. W premierowej wersji zakupy mogły wymagać zagadki. Wersja 1.1.0 usunęła ten obowiązek, a wersja 1.1.3 (29.10.2026) wprowadziła opcjonalną zagadkę dającą 20% zniżki w wybranych terminalach zakupowych. Tryb Chill oferuje łatwiejsze zagadki. Źródła: [S1–S5].

**[N]** Nie ustalono dokładnego rozkładu czterech typów pomiędzy terminalami, zwłaszcza w Incremental Mode. Nie należy zakładać, że każdy terminal losuje wszystkie cztery typy.

Cel projektowy odpowiedników: krótka, zrozumiała bez rozbudowanego samouczka interakcja, która urozmaica obsługę terminala, nie zmieniając zasadniczej gry w długą sesję rozwiązywania łamigłówek. Każda zagadka powinna być możliwa do uruchomienia jako niezależny ekran, bez potrzeby poruszania się po świecie gry.

## 2. Wspólny model rozgrywki

### 2.1. Pętla rozgrywki

1. Gracz wybiera terminal lub uruchamia minigrę z menu.
2. Aplikacja ustala typ zagadki, poziom trudności oraz ziarno generatora (`seed`).
3. Generator tworzy poprawną, rozwiązywalną konfigurację początkową.
4. Ekran pokazuje instrukcję, planszę, potrzebne narzędzia i opcję anulowania.
5. Gracz wykonuje dozwolone akcje; aplikacja aktualizuje stan i sprawdza cel.
6. Po sukcesie blokuje dalsze ruchy, odtwarza krótki efekt i zwraca wynik do terminala. W trybie samodzielnym wyświetla podsumowanie i przycisk nowej gry.
7. Anulowanie kończy próbę bez nagrody. Restart tej samej próby przywraca konfigurację z tego samego ziarna; nowa gra tworzy nowe ziarno.

### 2.2. Stany

```text
IDLE -> GENERATING -> READY -> PLAYING -> SOLVED -> CLOSED
                          |       |----> CANCELLED -> CLOSED
                          |       |----> FAILED -> CLOSED (tylko opcjonalny limit)
                          |       |----> PAUSED -> PLAYING (tryb samodzielny)
                          |------> CANCELLED -> CLOSED
```

Błąd generatora nie jest przegraną gracza: po ograniczonej liczbie ponowień należy użyć wcześniej zweryfikowanej planszy awaryjnej. `SOLVED`, `CANCELLED`, `FAILED` są stanami końcowymi próby. Zamknięcie ekranu po sukcesie nie może cofnąć zatwierdzonej nagrody.

### 2.3. Interfejs wspólny

- Nagłówek: własna nazwa minigry, krótki cel, opcjonalna nazwa terminala.
- Centralna strefa: plansza lub wykres oraz kontrolki specyficzne dla typu.
- Dolny pasek: restart, wyjście, opcjonalna podpowiedź.
- Opcjonalne statystyki: czas aktywnej rozgrywki, liczba ruchów lub prób, postęp.
- Po sukcesie: tekst „ZADANIE WYKONANE”, ikona potwierdzenia, krótki sygnał audio, zamknięcie lub przycisk kontynuacji.
- Domyślnie brak limitu czasu, kary za błędy i punktów niezbędnych do zwycięstwa. Są to dodatki konfigurowalne, nie warunki podstawowej mechaniki.

Sterowanie: kliknięcie lub dotknięcie elementu; klawiatura (Tab i Enter/Spacja, strzałki dla suwaków i opcjonalnie planszy); bez zależności od przeciągania wymagającego precyzyjnego kursora. Wszystkie istotne informacje kolorystyczne mają również symbol, wzór, obrys lub etykietę. Minimalny cel dotykowy: ok. 44 × 44 piksele CSS.

### 2.4. Czas, statystyki i podpowiedzi

Czas liczony zegarem monotonicznym od rozpoczęcia interakcji. Animacje wejścia i pauza trybu samodzielnego nie wchodzą do czasu aktywnego. Niepoprawne kliknięcie, które nie zmienia stanu, nie zwiększa licznika ruchów. W grze pamięciowej osobno liczyć odkrycia kart i próby par; w falach liczyć zakończone gesty zmiany parametrów, nie zdarzenia `pointermove`.

Podpowiedź pokazuje jedną użyteczną akcję, a nie kończy gry. W trybie zakupowym nie musi odbierać rabatu; taką karę należy uzależnić od decyzji projektowej. Tryb dostępności może zmniejszać trudność niezależnie od fabularnej klasy terminala.

## 3. Pipe Rotation — obracanie rur

### 3.1. Charakterystyka i cel

**[P]** Gracz obraca odcinki rur, by uzyskać połączenie między dwiema oznaczonymi końcówkami. [S1, S2, S6]

**[N]** Dokładny zestaw kształtów, liczba pól, kierunek obrotu i sposób oceny nieużywanych rur w oryginale.

Gatunek: łamigłówka połączeń sieciowych (network / pipe connection puzzle), pokrewna Pipe Mania, ale bez obowiązkowego wyścigu z narastającym przepływem. Rozgrywka jest statyczna i dyskretna: wszystkie elementy znajdują się na planszy od początku, a gracz zmienia ich orientacje, nie położenie.

### 3.2. Plansza i elementy

Prostokątna siatka `rows × cols`, współrzędne `(r,c)` od zera, oś wierszy w dół. Każdy kafelek ma zero lub więcej portów na bokach N, E, S, W. Podstawowa wersja korzysta z prostych rur oraz kolanek. Wariant rozszerzony może dodać rozgałęzienia, zaślepki i puste pola. Skrzyżowania dwóch niezależnych obiegów nie należą do MVP; wymagają modelowania połączeń wewnątrz kafelka.

| Element                         | Symbol przykładowy | Porty początkowe | Unikalne orientacje |
| ------------------------------- | ------------------ | ---------------- | ------------------: |
| Prosta                          | │                  | N, S             |                   2 |
| Kolanko                         | └                  | N, E             |                   4 |
| Trójnik (opcjonalny)            | ├                  | N, E, S          |                   4 |
| Węzeł czterodrożny (opcjonalny) | ┼                  | N, E, S, W       |                   1 |
| Zaślepka (opcjonalna)           | ╵                  | N                |                   4 |
| Puste pole                      | ·                  | brak             |                   1 |

Wejście i wyjście to nieruchome porty na granicy planszy, z jednoznacznymi strzałkami. W modelu zalecanym są to osobne przyłącza zewnętrzne, nie dodatkowe ruchome kafelki. Rury przy granicy mogą się obracać, ale połączenie z przyłączem istnieje tylko przy prawidłowej orientacji.

### 3.3. Sterowanie i reguły

- Kliknięcie ruchomej rury: obrót o 90° zgodnie z ruchem wskazówek zegara.
- Opcjonalnie prawy przycisk lub Shift+Enter: obrót przeciwny.
- Kafelki nie zmieniają pozycji; nie da się ich zamieniać ani dociągać nowych.
- Rura prosta po obrocie o 180° jest geometrycznie identyczna. Kafelki puste i nieruchome ignorują kliknięcia.
- Po każdej zmianie przeliczany jest przepływ; wzajemnie połączone elementy dostępne od wejścia zostają podświetlone. Nie ma potrzeby osobnego przycisku „Sprawdź”.

Połączenie dwóch sąsiadów istnieje, gdy port pierwszego kafelka wskazuje drugi i drugi posiada port skierowany z powrotem. Dotknięcie boków bez obu portów nie oznacza połączenia. Połączenia diagonalne nie istnieją.

### 3.4. Przykład planszy

Poniżej ilustracja poprawnego rozwiązania na 3 × 3. To schemat autorski, nie zrzut ekranu. `·` oznacza pole puste lub nieistotne dla rozwiązania.

```text
 wejście -> ─ ┐ ·
            · │ ·
            · └ ─ -> wyjście
```

Rura w lewym górnym rogu ma porty W/E; kolanko obok W/S; pionowa rura N/S; dolne kolanko N/E; ostatnia prosta W/E. Obrócenie któregokolwiek z pięciu elementów o 90° przerwie trasę. Gracz śledzi strzałkę wejściową, obraca pierwszy element, następnie następne w logicznej kolejności.

### 3.5. Zwycięstwo i warianty walidacji

**Tryb podstawowy:** istnieje spójna droga od portu wejściowego do wyjściowego. Dopuszczalne są niepołączone rury poza tą drogą. W przypadku kilku poprawnych tras każda jest akceptowana. Nie porównywać orientacji kafelków z jednym zapisanym rozwiązaniem.

**Tryb szczelny (opcjonalny):** droga istnieje, a wszystkie porty należące do komponentu dostępnego od wejścia kończą się prawidłowym połączeniem albo wyznaczonym przyłączem. Luźny otwarty port jest przeciekiem. Odłączone elementy nie muszą być rozwiązane.

**Tryb pełnej sieci (opcjonalny):** dodatkowo każdy aktywny kafelek należy do połączonej sieci. Wymaga osobnego generatora zapewniającego spełnienie reguł. Nie mieszać tych trzech kryteriów w obrębie jednej zagadki.

### 3.6. Reprezentacja i algorytm

Maski bitowe: N=1, E=2, S=4, W=8. Obrót zgodny z ruchem wskazówek: `((mask << 1) & 15) | (mask >> 3)`. Kierunek przeciwny: `opposite(d) = (d + 2) % 4`, gdzie indeksy 0..3 odpowiadają N,E,S,W. Wektory przesunięć: `(-1,0),(0,1),(1,0),(0,-1)`.

```text
validatePipes(board, entry, exit, mode):
    if entry.cell nie ma portu entry.side: return false
    queue = [entry.cell]
    visited = {entry.cell}
    exitReached = false
    leak = false
    while queue niepusta:
        v = queue.popFront()
        for d in porty(v):
            u = neighbor(v, d)
            if pozaPlanszą(u):
                if (v,d) == exit: exitReached = true
                else if (v,d) != entry: leak = true
            else if nie ma portu opposite(d) w u:
                leak = true
            else if u nie należy do visited:
                visited.add(u); queue.push(u)
    if not exitReached: return false
    if mode == 'path': return true
    if leak: return false
    if mode == 'sealed': return true
    return visited zawiera wszystkie aktywne kafelki
```

BFS (breadth-first search) lub DFS z `visited` zapobiega zapętleniu na cyklach. Złożoność O(rows × cols) czasu i pamięci. Algorytm zakłada, że wszystkie porty jednego kafelka są wewnętrznie połączone.

### 3.7. Generator rozwiązywalnych plansz

1. Wybierz dwa różne przyłącza na krawędzi (najlepiej różnych komórek, możliwie odległych).
2. Znajdź losową prostą ścieżkę bez powtórzeń komórek pomiędzy nimi, np. przez DFS z losową kolejnością sąsiadów i cofaniem. Ogranicz liczbę prób i długość, aby nie blokować aplikacji.
3. Dla każdej komórki ścieżki wyznacz dwa wymagane porty: do poprzednika i następnika; na końcach użyj portów przyłączy.
4. Pozostałe komórki wypełnij pustymi polami i/lub losowymi rurami prostymi i kolankami. Dla trybu szczelnego rury spoza ścieżki nie mogą tworzyć otwartych odgałęzień aktywnej trasy w zapisanym rozwiązaniu. Dla pełnej sieci użyj zamiast tego generatora połączonego grafu obejmującego wszystkie aktywne pola.
5. Zapisz poprawną konfigurację i sprawdź ją walidatorem.
6. Obróć ruchome rury losowo o jedną z ich unikalnych orientacji. Niektóre mogą przypadkowo zostać poprawne.
7. Jeżeli plansza już spełnia warunek wygranej lub zbyt mało rur zmieniono na zapisanej trasie, ponów mieszanie. Odrzuć konfigurację o przypadkowej łatwej alternatywie, jeśli solver potwierdzi zbyt niski koszt rozwiązania.
8. Po limicie prób użyj przetestowanej planszy zapasowej dla danego poziomu.

Trasa zapisana przez generator jest gwarancją rozwiązywalności, nie jedyną akceptowaną odpowiedzią. Liczba zmienionych elementów zapisanej trasy jest wskaźnikiem trudności, a nie ścisłym minimum ruchów przy alternatywnych trasach. Dla niewielkich plansz można użyć ograniczonego solvera CSP/backtracking; nie wymagać pełnego przeszukiwania dużej planszy podczas każdej sesji.

### 3.8. Proponowane poziomy trudności

| Poziom   | Plansza | Długość głównej drogi | Udział pól poza trasą wypełnionych rurami | Zmienione rury na zapisanej trasie |
| -------- | ------- | --------------------: | ----------------------------------------: | ---------------------------------: |
| Łatwy    | 3 × 3   |                   4–6 |                                     0–30% |                             min. 2 |
| Normalny | 4 × 4   |                  7–10 |                                       50% |                             min. 4 |
| Trudny   | 5 × 5   |                 10–16 |                                   75–100% |                             min. 7 |

Zakresy dotyczą komórek, nie portów. Generator może wylosować nowe przyłącza, jeśli żądana długość nie jest osiągalna. Proponowane czasy medianowe: 10–25 s, 20–45 s, 40–90 s. Wymagają testów z graczami.

### 3.9. Interfejs, feedback i przypadki brzegowe

Podświetlenie przepływu musi wynikać z bieżącego grafu, nie z zapisanej odpowiedzi. Animacja obrotu 80–150 ms; model logiczny aktualizowany raz na akcję. Przy szybkim klikaniu albo kolejkować obroty, albo zablokować konkretny kafelek do końca animacji. Nie blokować całej planszy bez potrzeby.

Testy szczególne: brak portu na wejściu, brak portu na wyjściu, dwie rury z jednostronnym połączeniem, pętla bez wyjścia, poprawna alternatywna droga, ścieżka z przeciekiem w obu trybach, obrót cztery razy przywracający maskę, zamknięcie terminala podczas efektu sukcesu.

## 4. Waveform Matching — dopasowywanie fal

### 4.1. Charakterystyka i cel

**[P]** Na ekranie przedstawione są przebiegi falowe. Gracz reguluje fazę, amplitudę i częstotliwość, by żółty przebieg dopasować do zielonego wzorca. Aktualizacja 1.1.0 zmieniła ocenę w kierunku zgodności widocznych przebiegów. [S1–S3, S6]

**[N]** Dokładny wzór przebiegu, zakresy, krok suwaków, tolerancja, liczba próbek, czas utrzymania dopasowania i sposób potwierdzenia w oryginale.

Gatunek: łamigłówka regulacyjna (analog parameter matching / signal alignment puzzle). Gracz nie wybiera odpowiedzi z listy, lecz manipuluje trzema parametrami i obserwuje natychmiastowy skutek. Proponowany odpowiednik wykorzystuje sinusoidy, dzięki czemu jest jednoznaczny matematycznie i łatwy do renderowania.

### 4.2. Parametry i model matematyczny

Znormalizowana oś pozioma `x ∈ [0,1]`, stała oś pionowa `y ∈ [-1.2,1.2]`. Dla przebiegu o amplitudzie `A`, częstotliwości `f` (liczba cykli na szerokość wykresu) i fazie `φ` (radiany):

```text
y(x) = A × sin(2π × f × x + φ)
```

| Parametr        | Efekt wizualny                        | Zalecany zakres                | Krok  |
| --------------- | ------------------------------------- | ------------------------------ | ----- |
| Amplituda A     | Wysokość szczytów i głębokość dolin   | 0,25–1,00                      | 0,025 |
| Częstotliwość f | Liczba oscylacji na szerokość wykresu | 1,00–4,00                      | 0,05  |
| Faza φ          | Położenie przebiegu w cyklu           | 0–355° (przeliczyć na radiany) | 5°    |

Nie dopuścić do zerowej amplitudy ani zerowej częstotliwości, ponieważ czyni to niektóre parametry nieobserwowalnymi lub trudnymi do rozróżnienia. Wartości trzymać jako indeksy całkowite siatki suwaka; konwersję na liczby zmiennoprzecinkowe wykonywać przy obliczaniu przebiegu. 0° i 360° oznaczają ten sam stan — faza powinna być cykliczna.

Faza przy stałej częstotliwości odpowiada przesunięciu poziomemu o `-φ/(2πf)` jednostek x. Przy zmianie częstotliwości zmienia się też szerokość pojedynczej oscylacji. Amplituda nie zmienia liczby cykli ani fazy.

### 4.3. Interfejs i gameplay

W centralnej części ekranu znajduje się wykres z dwiema krzywymi na wspólnych osiach. Wzorzec nieruchomy, przebieg gracza aktualizowany w trakcie przesuwania suwaków. Kolory np. turkusowy i bursztynowy, dodatkowo wzorzec linią ciągłą, przebieg gracza przerywaną, z legendą. Można zachować zielony/żółty układ nawiązujący do funkcji, ale stworzyć własny styl graficzny.

Pod wykresem: trzy suwaki lub pokrętła, opis parametrów i opcjonalny wskaźnik podobieństwa. Wzorzec nie ujawnia wartości liczbowych. Gracz może widzieć aktualne własne wartości lub tylko podziałkę; wariant treningowy pokazuje oba zestawy.

Strategia typowego rozwiązania:

1. Porównać liczbę szczytów i ustawić zbliżoną częstotliwość.
2. Dopasować wysokość szczytów amplitudą.
3. Dopasować poziome położenie szczytów fazą.
4. Drobne korekty, zwłaszcza częstotliwości i fazy, aż przebiegi się pokryją.

Przykład: wzorzec ma A=0,75, f=2,00, φ=90°. Start gracza: A=0,45, f=3,00, φ=0°. Gracz zmniejsza częstotliwość, zwiększa amplitudę i przesuwa fazę do uzyskania dopasowania. Przykładowe wartości są autorskie.

### 4.4. Walidacja zwycięstwa

Preferowana ocena podobieństwa **samych przebiegów**, nie wymaganie dokładnej zgodności trzech liczb. Próbkuj obie krzywe w jednakowych punktach i oblicz znormalizowany błąd RMS (root mean square error). Dodatkowy limit błędu maksymalnego zabezpiecza przed znaczną lokalną różnicą przy niskiej średniej.

```text
N = 256
x_i = i / (N - 1), i = 0 ... N-1
error_i = target(x_i) - player(x_i)
rmse = sqrt(sum(error_i^2) / N)
relativeRMS = rmse / target.amplitude
relativePeak = max(abs(error_i)) / target.amplitude
solved = relativeRMS <= rmsTolerance AND relativePeak <= peakTolerance
```

Normalizacja względem amplitudy wzorca zapobiega zaliczaniu małej fali tylko dlatego, że bezwzględne różnice są niewielkie. Dolna granica amplitudy gwarantuje brak dzielenia przez zero. Przykładowe progi:

| Poziom   | `rmsTolerance` | `peakTolerance` | Parametry regulowane                         |
| -------- | -------------: | --------------: | -------------------------------------------- |
| Łatwy    |           0,12 |            0,30 | 2 (trzeci ustawiony poprawnie i zablokowany) |
| Normalny |           0,08 |            0,20 | 3                                            |
| Trudny   |          0,045 |            0,12 | 3                                            |

Wartości są propozycją i wymagają kalibracji UX. Sukces automatyczny po utrzymaniu obu warunków przez 250 ms, mierzony monotonicznym zegarem. Zmiana prowadząca poza tolerancję zeruje licznik. Na końcu ponownie sprawdzić warunek. Przy pauzie odliczanie zatrzymać lub zresetować, nigdy zaliczać zagadki w tle. Dopuszczalny wariant: przycisk „Zatwierdź” zamiast automatycznego sukcesu.

Wskaźnik dopasowania (opcjonalny): `round(100 × clamp(1 - relativeRMS, 0, 1))`. Może wyświetlić wysokie podobieństwo bez sukcesu, dlatego warunek ukończenia musi mieć odrębne oznaczenie; nie nazywać wartości 100% gwarancją zwycięstwa, jeśli występuje zaokrąglenie lub limit szczytowy.

### 4.5. Generator

1. Wylosuj parametry wzorca wyłącznie z wartości osiągalnych suwakami na danym poziomie.
2. Wylosuj parametry gracza z tej samej siatki, uwzględniając ewentualne zablokowane kontrolki.
3. Oblicz błąd i odrzuć stan, który już spełnia warunek zwycięstwa. Dla normalnej trudności wymagaj różnicy co najmniej kilku kroków dla minimum dwóch parametrów (dla fazy odległość kołowa).
4. W razie wyczerpania limitu prób użyj zapisanych, różniących się parametrów, uprzednio przetestowanych.
5. Nie animuj wzorca niezależnie od przebiegu gracza. Jeżeli stosuje się wizualne przesuwanie fal, oba przebiegi muszą mieć identyczną bazę czasową, a walidator mierzyć ich rzeczywistą zgodność.

Każda zagadka ma osiągalne rozwiązanie dokładne, ponieważ wzorzec jest generowany z tej samej siatki co kontrolki. Przy renderowaniu użyj SVG, Canvas lub odpowiednika silnika. Wykres może mieć więcej próbek niż walidator; nie uzależniać wyniku od szerokości ekranu, FPS ani DPI.

### 4.6. Poziomy i feedback

Łatwy: 1–2,5 cyklu, dwa aktywne parametry; normalny: 1–4 cykle; trudny: do 4 cykli, mniejsza tolerancja. Czasy docelowe: 8–20 s, 15–40 s, 30–60 s. Opcjonalne rozszerzenia: składowa stała (offset), druga harmoniczna, dopasowanie dwóch kanałów — jako nowe typy zagadki, nie domyślny odpowiednik CRACK.

Testy: identyczne parametry; 0° i 360°; faza różniąca się o 180°; tylko amplituda niezgodna; tylko częstotliwość niezgodna; błąd na granicy tolerancji; chwilowe przejście suwaka przez rozwiązanie; zmiana rozdzielczości; generator produkujący wyłącznie osiągalne wzorce; wielokrotne zdarzenia sukcesu.

## 5. Sliding Tiles — przesuwanka

### 5.1. Charakterystyka i cel

**[P]** Kafelki przesuwa się z wykorzystaniem wolnego miejsca w celu dopasowania ich do właściwych kolorowych pozycji. [S1, S6, S7]

**[N]** Dokładna geometria, liczba kafelków, reguły dotyczące przesuwania dwóch elementów, powtarzalność kolorów i ułożenie pola pustego w oryginale. Poradniki nie są w pełni jednoznaczne, dlatego przyjęto klasyczny, jednoelementowy ruch do sąsiedniego wolnego pola.

Gatunek: sliding puzzle, łamigłówka permutacyjna pokrewna 8-puzzle i 15-puzzle. Jedynym zasobem umożliwiającym zmianę układu jest puste pole. Gracz musi czasem czasowo popsuć poprawny fragment, by móc ustawić pozostałe kafelki.

### 5.2. Plansza i cel

Siatka prostokątna, w MVP 3 × 3, z ośmioma kafelkami i jednym pustym miejscem. Każdy kafelek ma unikalny `id`. Wariant kolorystyczny: kafelki mają kolor oraz znak (np. A–H), a pola pod nimi przedstawiają docelowy kolor/znak. Odrębny mały podgląd pokazuje rozwiązanie. Kafelki tego samego koloru mogą być wymienne w wariancie uproszczonym; wtedy walidacja porównuje klasy kolorów, nie ID. MVP ma unikalne znaki, więc nie ma tej niejednoznaczności.

```text
Przykład startowy:       Układ docelowy:
+---+---+---+            +---+---+---+
| A | B | C |            | A | B | C |
+---+---+---+            +---+---+---+
| D | _ | F |            | D | E | F |
+---+---+---+            +---+---+---+
| G | E | H |            | G | H | _ |
+---+---+---+            +---+---+---+
```

Przykład rozwiązania: kliknij E (przesunie się w górę), następnie H (przesunie się w lewo). Puste pole znajdzie się w dolnym prawym rogu. Po drugim ruchu wszystkie pozycje są zgodne z celem.

### 5.3. Sterowanie

- Kliknięcie kafelka bezpośrednio sąsiadującego z pustym polem przesuwa go na puste miejsce.
- Dozwolone wyłącznie sąsiedztwo ortogonalne (góra, dół, lewo, prawo).
- Kliknięcie dalszego kafelka, pola pustego lub kafelka po przekątnej nie robi nic.
- Nie wolno dowolnie zamieniać dwóch pełnych pól, obracać kafelków ani przeciągać ich ponad innymi.
- Klawiatura: strzałki przesuwają puste pole w wskazanym kierunku, przez zamianę z sąsiadem; interfejs powinien jasno określić tę konwencję. Alternatywnie fokus i Enter.

Opcja szybkiego przesuwania całej linii (kilka kolejnych legalnych zamian) może zostać dodana później, ale nie jest potrzebna do MVP. W tym wariancie licznik ruchów zwiększa się o liczbę zamian, nie kliknięć.

### 5.4. Walidacja i model danych

Przechowywać `board` jako płaską tablicę długości `rows × cols`; `0` to puste pole. `goal` analogicznie. Indeks `i` odpowiada `(floor(i / cols), i % cols)`. Dla unikalnych ID wygrana zachodzi wtedy i tylko wtedy, gdy tablice są identyczne. W wersji z powtarzalnymi kolorami wszystkie pola muszą zgadzać się według klasy kolorystycznej, łącznie z pozycją pustego pola.

```text
slide(i):
    if status != PLAYING: return
    if i poza tablicą: return
    b = blankIndex
    distance = abs(row(i)-row(b)) + abs(col(i)-col(b))
    if distance != 1: return
    swap(board[i], board[b])
    blankIndex = i
    moves += 1
    if board == goal: finishSuccess()
```

Sprawdzenie odległości Manhattan zabezpiecza przed błędem zawijania wierszy przy prostym porównaniu różnicy indeksów. Koszt ruchu O(1), sprawdzenia celu O(n).

### 5.5. Generator gwarantujący rozwiązywalność

Nie wystarczy wymieszać kafelków dowolną permutacją. Klasyczna przesuwanka z unikalnymi elementami ma nieosiągalne konfiguracje; losowe tasowanie może dać niemożliwą zagadkę.

Najprostszy bezpieczny generator:

```text
generateSlide(goal, K, rng):
    board = copy(goal)
    blank = indexOf(0)
    previousBlank = none
    repeat K times:
        choices = orthogonalNeighbors(blank)
        if liczba choices > 1: usuń previousBlank z choices
        next = losowy element choices
        swap(board[blank], board[next])
        previousBlank = blank
        blank = next
    return board
```

Po zakończeniu odrzuć stan rozwiązany lub zbyt łatwy. Każdy wykonany ruch można odwrócić, więc powrót do celu zawsze istnieje. `K` nie jest minimalną liczbą ruchów, ponieważ mimo zakazu natychmiastowego cofnięcia ścieżka może zawierać dłuższe cykle. Dla małych plansz można zachowywać zbiór odwiedzonych stanów podczas mieszania lub mierzyć trudność solverem.

Dodatkowa walidacja przy imporcie zewnętrznych plansz o unikalnych ID: przelicz kolejność niepustych kafelków na rangi wg celu. Przy nieparzystej szerokości parzystość liczby inwersji musi być taka sama jak w celu. Przy parzystej szerokości porównaj parzystość `(liczba inwersji + numer wiersza pustego pola liczony od dołu, od 1)` dla obu układów. Reguła dotyczy prostokątnej siatki o obu wymiarach co najmniej 2, bez przeszkód i jednego pustego pola. Warianty z powtarzalnymi kafelkami wymagają osobnego potraktowania permutacji.

### 5.6. Solver i trudność

Dla planszy 3 × 3 użyj A* z heurystyką sumy odległości Manhattan kafelków od ich docelowych pozycji (bez pustego pola). Dla 2 × 3 wystarcza BFS. A* przy poprawnym zarządzaniu kolejką i kosztami zwraca najkrótszą drogę; podpowiedź to pierwszy ruch znalezionej ścieżki. Dla 4 × 4 można użyć ograniczonego IDA* lub odłożyć solver, by nie blokować głównego wątku. Jeżeli solver nie znajdzie rozwiązania w budżecie, nie oznacza to, że plansza jest nierozwiązywalna. Nie oferować losowej podpowiedzi udającej optymalny ruch.

| Poziom                | Plansza | Mieszanie K | Docelowa minimalna długość rozwiązania (jeśli sprawdzana solverem) |
| --------------------- | ------- | ----------: | -----------------------------------------------------------------: |
| Łatwy                 | 2 × 3   |         3–7 |                                                                3–7 |
| Normalny              | 3 × 3   |        8–14 |                                                               6–12 |
| Trudny                | 3 × 3   |       15–24 |                                                              12–20 |
| Ekspercki, opcjonalny | 4 × 4   |       25–45 |                              Nie wymagać dokładnego optimum online |

Wybór `K` oraz zakresu optimum powinien respektować parzystość i dostępność stanów. Odrzucenie poza zakresem powtarzać do ustalonego limitu, potem korzystać z planszy rezerwowej. Poziomu 4 × 4 nie używać jako częstej, obowiązkowej zagadki terminalowej — jego czas może być znacząco dłuższy.

### 5.7. Feedback i technika rozwiązywania

Animacja przesunięcia 100–180 ms, logiczna zamiana następuje raz. Blokada nowych ruchów do końca krótkiej animacji lub kolejka z ponowną walidacją względem aktualnej planszy. Poprawnie ustawione pola mogą mieć delikatne obramowanie, ale nie blokować możliwości ich późniejszego przesunięcia. Gracz powinien mieć możliwość sprawdzenia celu w każdej chwili.

W małej planszy warto ustawiać fragmenty docelowego układu kolejno i planować przesunięcie pustego miejsca. Przy większych układać całe wiersze lub kolumny, zachowując obszar manewrowy; nie próbować przesuwać ostatnich dwóch kafelków bezpośrednio na krzyż.

Testy: przykładowy układ z dwoma ruchami, nielegalny ruch po przekątnej, zawijanie wiersza, kliknięcie pustego pola, dwa szybkie kliknięcia, stan już rozwiązany, import konfiguracji z zamienionymi tylko dwoma kafelkami, odwracanie historii generatora, zgodność celu z powtarzalnymi kolorami w wariancie opcjonalnym.

## 6. Memory Cards — odkrywanie par

### 6.1. Charakterystyka i cel

**[P]** Gracz odsłania karty i wyszukuje pary o identycznym wzorze. Rozwiązanie polega na odnalezieniu wszystkich par. Poradniki wiążą ten typ również z wysokim poziomem pobudzenia okazu. [S1, S6]

**[N]** Liczba kart, grafiki, długość wyświetlania niepasujących kart, limit prób lub czasu w oryginale.

Gatunek: klasyczne Memory (Concentration, Pairs), gra pamięciowa oparta na pamięci wzrokowej i przestrzennej. To nie jest łamigłówka dedukcyjna o wszystkich informacjach widocznych od początku. Gracz stopniowo poznaje ukryty układ, zapamiętuje położenia symboli, a potem wykorzystuje te informacje.

### 6.2. Plansza i karty

Parzysta liczba pól. Każdy symbol występuje dokładnie dwa razy. Każda karta ma unikalny `cardId` (tożsamość obiektu) oraz `pairId` (tożsamość symbolu). Dwa różne obiekty o tym samym `pairId` tworzą parę. Trzy stany: `HIDDEN` (zakryta), `REVEALED` (odkryta tymczasowo), `MATCHED` (dopasowana na stałe).

Przykładowy ukryty układ 2 × 3 (widok dokumentacyjny, niedostępny graczowi):

```text
+-----+-----+-----+
|  A  |  C  |  B  |
+-----+-----+-----+
|  C  |  B  |  A  |
+-----+-----+-----+
```

Gracz początkowo widzi sześć identycznych rewersów. Jeśli kliknie A w lewym górnym rogu i C w górnym środku, odkryje niepasującą parę i obie karty ponownie się zakryją. Następnie może odkryć A w prawym dolnym rogu i A w lewym górnym; te zostaną odkryte na stałe. Po analogicznym dopasowaniu C i B wygrywa.

### 6.3. Reguły i przebieg pojedynczej próby

1. Gracz klika pierwszą zakrytą kartę. Karta zostaje odsłonięta, a aplikacja oczekuje na drugi wybór.
2. Gracz klika inną zakrytą kartę. Druga karta zostaje odsłonięta.
3. Jeżeli `pairId` jest taki sam, obie karty otrzymują stan `MATCHED`. Zwiększa się licznik znalezionych par. Karty pozostają widoczne i nieinteraktywne.
4. Jeżeli identyfikatory są różne, obie karty pozostają chwilowo widoczne (np. 900 ms), następnie ponownie się zakrywają. W czasie oczekiwania wszystkie wybory są blokowane.
5. Gracz może rozpocząć nową próbę. Zwycięstwo następuje, gdy liczba dopasowanych par jest równa całkowitej liczbie par.

Nie można dopasować karty do samej siebie, odkryć trzeciej karty podczas rozstrzygania ani ponownie wybrać karty dopasowanej. W podstawowej wersji pomyłka nie powoduje przegranej. Koszt pomyłki to dodatkowy czas i próba.

### 6.4. Model stanów i pseudokod

```text
WAIT_FIRST -> WAIT_SECOND -> RESOLVING -> WAIT_FIRST
                                 |----> SOLVED (ostatnia para)
```

```text
onCardClick(i):
    if status != PLAYING or phase == RESOLVING: return
    if i poza tablicą or cards[i].state != HIDDEN: return
    cards[i].state = REVEALED
    flips += 1
    if phase == WAIT_FIRST:
        first = i; phase = WAIT_SECOND; return
    second = i
    phase = RESOLVING
    attempts += 1
    if cards[first].pairId == cards[second].pairId:
        cards[first].state = MATCHED
        cards[second].state = MATCHED
        matchedPairs += 1
        first = second = none
        if matchedPairs == totalPairs: finishSuccess()
        else: phase = WAIT_FIRST
    else:
        mistakes += 1
        scheduleHide(first, second, currentSessionToken, 900ms)

onHideTimeout(a, b, token):
    if token != currentSessionToken or status != PLAYING: return
    if phase != RESOLVING: return
    cards[a].state = HIDDEN; cards[b].state = HIDDEN
    first = second = none; phase = WAIT_FIRST
```

`first` i `second` przechowują indeksy dwóch różnych kart. Timer musi być anulowany na restarcie i przy zamknięciu ekranu; dodatkowo weryfikacja tokena chroni nową sesję przed starym callbackiem. Pauza zatrzymuje timer lub zapamiętuje pozostały czas. Przy szybkich kliknięciach zmienić fazę synchronicznie, zanim rozpocznie się animacja.

### 6.5. Generator

1. Dobierz `P` różnych symboli z biblioteki (bez powtórzeń i bez myląco podobnych ikon na najniższych poziomach).
2. Utwórz dwa obiekty kart dla każdego symbolu i przydziel odrębne ID.
3. Wymieszaj `2P` kart algorytmem Fishera–Yatesa z deterministycznym RNG.
4. Rozmieść w siatce; wszystkie karty mają stan `HIDDEN`.
5. Sprawdź, czy każda para ma dokładnie dwa wystąpienia oraz czy wymiary siatki są zgodne z liczbą kart.

Sąsiadujące karty tej samej pary są dopuszczalne w uczciwie losowanej wersji; wymuszanie rozdzielenia nie jest warunkiem rozwiązywalności i zmienia rozkład losowania. Można dodać taki wariant wyższej trudności, z wyraźnie ograniczoną liczbą ponowień.

### 6.6. Poziomy trudności

| Poziom                 | Plansza | Liczba par | Czas ekspozycji niedopasowanej pary | Wstępny pokaz   |
| ---------------------- | ------- | ---------: | ----------------------------------: | --------------- |
| Łatwy                  | 2 × 3   |          3 |                             1300 ms | Opcjonalnie 2 s |
| Normalny               | 3 × 4   |          6 |                              900 ms | Brak            |
| Trudny                 | 4 × 4   |          8 |                              700 ms | Brak            |
| Ekspercki (opcjonalny) | 4 × 5   |         10 |                              700 ms | Brak            |

Wstępny pokaz, jeśli aktywny, występuje w stanie `READY`, a karty są wtedy nieinteraktywne. Czas gry zaczyna się po zakryciu. Dostępność: wydłużenie ekspozycji bez konieczności redukcji liczby kart, ikony geometryczne z wysokim kontrastem, opcja zastąpienia animacji natychmiastową zmianą rewersu.

Przewidywane mediany do weryfikacji: 8–20 s, 20–50 s, 35–80 s. Minimum prób to `P`, lecz w praktyce przypadkowe odkrycia wymagają więcej. Wariant treningowy może podawać liczbę błędów; nie zmienia to warunku zwycięstwa.

### 6.7. Feedback i przypadki brzegowe

Animacja odkrycia 120–180 ms. Dźwięk pierwszej karty, odmienny dźwięk dopasowania i neutralny dźwięk niedopasowania. Dopasowane karty pozostają na swoich miejscach; nie rearanżować pozostałych, ponieważ zniszczyłoby to informację przestrzenną zapamiętaną przez gracza. Opcjonalne podpowiedzi: krótkie odsłonięcie jednej jeszcze niedopasowanej pary bez zaliczania jej.

Testy: kliknięcie tej samej karty dwa razy, trzecie kliknięcie podczas oczekiwania, karta już dopasowana, ostatnia para wyzwalająca pojedyncze zdarzenie sukcesu, restart przed upływem timera, anulowanie, pauza, wszystkie symbole występujące parami, przypadkowe identyczne grafiki z różnymi `pairId` (błąd konfiguracji zasobów).

## 7. Architektura aplikacji

### 7.1. Podział na moduły

Architektura niezależna od języka programowania i silnika. Do wersji przeglądarkowej wystarczy HTML, CSS i JavaScript/TypeScript bez zewnętrznych bibliotek; wykres i rury można renderować w SVG. W Unity, Godot lub Unreal należy zachować ten sam podział na logikę, prezentację i integrację.

```text
src/
  core/
    puzzle-session          # stany, czas, restart, zdarzenia końcowe
    random                  # deterministyczny generator liczb
    difficulty              # konfiguracje
  puzzles/
    pipes/                  # generator, model, walidator grafu, widok
    wave/                   # generator, model, metryka, widok
    slide/                  # generator, model, solver, widok
    memory/                 # generator, model, kontroler par, widok
  ui/
    terminal-shell          # wspólny ekran i kontrolki
    accessibility           # ustawienia dostępności
  integration/
    terminal-adapter        # reguły nagrody i operacji docelowej
  tests/
    unit/
    generation/
    integration/
```

Reguły nie mogą zależeć od animacji, klas CSS, koloru piksela, FPS czy stanu widoczności okna. Dane renderowane powinny być projekcją stanu modelu. Logika walidacji musi nadawać się do uruchomienia bez interfejsu graficznego. Wspólny kontroler sesji odpowiada za zdarzenia końcowe i odrzucanie akcji po zakończeniu.

### 7.2. Kontrakt modułu

Przykładowy pseudokod w stylu TypeScript (interfejs, nie gotowa biblioteka):

```typescript
type PuzzleType = "pipes" | "wave" | "slide" | "memory";
type Difficulty = "easy" | "normal" | "hard" | "expert";
type ResultStatus = "solved" | "cancelled" | "failed";

interface PuzzleRequest {
  sessionId: string;
  type: PuzzleType;
  difficulty: Difficulty;
  seed: string;
  configVersion: number;
  timeLimitMs?: number;
}

interface PuzzleResult {
  sessionId: string;
  type: PuzzleType;
  status: ResultStatus;
  elapsedMs: number;
  moves: number;
  hintsUsed: number;
  attempts?: number;
  mistakes?: number;
}

interface PuzzleModule<State, Action> {
  generate(request: PuzzleRequest): State;
  reduce(state: State, action: Action): State;
  isSolved(state: State): boolean;
  getHint?(state: State): Action | null;
}
```

`reduce` przyjmuje wyłącznie dozwolone akcje i zwraca nowy stan lub ten sam stan dla odrzuconej akcji. Dla fal i Memory akcje czasu (`tick`, `resolveMismatch`) powinny być przekazywane z kontrolera sesji, aby testy mogły symulować upływ czasu. Wymaga to również przechowywania fazy gry i znaczników czasu w stanie.

### 7.3. Modele danych poszczególnych gier

| Typ      | Niezmienna konfiguracja sesji                                               | Zmienny stan                                                              |
| -------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `pipes`  | Wymiary, typy kafelków, przyłącza, tryb walidacji, stan początkowy          | Maski portów, licznik obrotów, wynik grafu                                |
| `wave`   | Wzorzec, zakresy, kroki, tolerancje, zablokowane parametry, stan początkowy | Bieżące indeksy suwaków, błąd RMS i szczytowy, czas rozpoczęcia zgodności |
| `slide`  | Wymiary, docelowa i początkowa permutacja                                   | Bieżąca permutacja, indeks pustego pola, ruchy                            |
| `memory` | Wymiary, kolejność i tożsamość kart, czas ekspozycji                        | Stany kart, faza, first/second, licznik par i prób, czas odkrycia         |

Przykład konfiguracji (JSON):

```json
{
  "sessionId": "terminal-07:attempt-0042",
  "type": "wave",
  "difficulty": "normal",
  "seed": "785913",
  "configVersion": 1,
  "settings": {
    "rmsTolerance": 0.08,
    "peakTolerance": 0.2,
    "holdMs": 250,
    "samples": 256
  }
}
```

Wybór generatora pseudolosowego pozostaje decyzją implementacyjną. Do celów testowych wystarczy wersjonowany PRNG z deterministycznym mapowaniem ziarna na stan; nie korzystać z niezainicjalizowanego globalnego RNG, gdy identyczne ziarno ma odtwarzać planszę. Przy zmianie algorytmu lub konfiguracji podnieść `configVersion`.

### 7.4. Sterowanie zdarzeniami i zakończenie

```text
handleAction(action):
    if session.status != PLAYING: return
    newState = module.reduce(session.state, action)
    if newState == session.state: return
    session.state = newState
    render(newState)
    if module.isSolved(newState): finish('solved')

finish(status):
    if session.status nie jest aktywny: return
    session.status = status
    stopTimers()
    disableInputs()
    result = buildResult()
    emitOnce(session.id, result)
```

Zdarzenia upływu czasu muszą dochodzić także bez ruchu gracza, np. aby schować niepasujące karty i zaliczyć stabilne dopasowanie fal. Przy wznowieniu z pauzy nie przeliczać czasu na podstawie liczby klatek. Po zniszczeniu modułu wszystkie timery i subskrypcje powinny zostać usunięte.

## 8. Integracja z terminalami

### 8.1. Możliwe zastosowania

| Typ terminala      | Cel operacji                           | Proponowana konsekwencja sukcesu         | Konsekwencja anulowania                |
| ------------------ | -------------------------------------- | ---------------------------------------- | -------------------------------------- |
| Zakup              | Nabycie wyposażenia                    | Rabat lub zatwierdzenie zakupu           | Powrót do koszyka, bez pobrania opłaty |
| Ulepszenie         | Modyfikacja urządzenia                 | Odblokowanie lub zastosowanie ulepszenia | Brak modyfikacji                       |
| Kontrola ciśnienia | Przywrócenie działania instalacji      | Zmiana stanu urządzenia                  | Awaria pozostaje aktywna               |
| Kalibracja         | Dostosowanie sensora lub skanera       | Sensor skalibrowany                      | Bez zmian                              |
| Dostęp             | Otwarcie zamka w fikcyjnym świecie gry | Odblokowanie dostępu                     | Dostęp pozostaje zamknięty             |
| Trening            | Ćwiczenie zagadki                      | Podsumowanie, następna plansza           | Powrót do menu                         |

Poza ogólnym zastosowaniem terminali w CRACK powyższe powiązania są przykładowym projektem. Nie stanowią kompletnej listy terminali oryginalnej gry.

### 8.2. Transakcje i nagrody

Zagadka powinna zwracać wynik, a nie samodzielnie modyfikować zasoby gracza. Terminal zapamiętuje `transactionId`, konkretną operację, cenę i zasady nagrody. W trybie rabatowym gracz ma dwie drogi: zakup bez minigry za pełną cenę albo sukces minigry otwierający zakup z rabatem. Dla odpowiednika z rabatem 20%:

```text
priceAfterDiscount = roundToCurrency(basePrice × 0.80)
```

Ustalić jednolitą regułę zaokrąglania w najmniejszej jednostce waluty; dla obliczeń pieniężnych unikać liczb zmiennoprzecinkowych. Po sukcesie ponownie sprawdzić dostępność przedmiotu, aktualność transakcji i wystarczające środki. Odejmowanie waluty, przyznanie przedmiotu oraz zapis wykorzystania uprawnienia do rabatu mają stanowić jedną operację atomową. Dwa wywołania tego samego `transactionId` nie mogą podwójnie przyznać przedmiotu ani podwójnie obciążyć konta.

Jeżeli zakup nie może dojść do skutku, pokazać komunikat i zakończyć lub wznowić transakcję według spójnej reguły. Sukces zagadki nie powinien automatycznie oznaczać, że zakup się udał.

### 8.3. Kooperacja (opcjonalna)

Wybierz jeden model:

- **Prywatna sesja:** każdy gracz ma własny ekran i stan minigry; terminal wiąże nagrodę z graczem lub jego operacją. Najprostszy wariant.
- **Wspólna sesja:** jeden terminal i jedna plansza dostępne drużynie. Host/serwer przyjmuje akcje w kolejności, weryfikuje je na autorytatywnym stanie i rozsyła stan wraz z numerem rewizji. Równoczesne ruchy nie mogą być walidowane względem różnych stanów bez ponownego sprawdzenia.

W obu modelach host jest odpowiedzialny za walidację operacji gospodarczych. Jeżeli zależy nam na ochronie przed podglądem kart Memory, serwer nie przesyła klientowi `pairId` zakrytych kart, tylko dane tych, które właśnie odkryto. W grze lokalnej nie jest potrzebna ochrona przed edycją pamięci procesu. LabCAPTCHA to fikcyjna mechanika rozgrywki, nie system ochrony rzeczywistych usług.

Rozłączenie: anulowanie sesji lub przekazanie kontroli następnemu graczowi; nie pozostawiać zablokowanego na stałe terminala. Dla wspólnego ekranu ustalić timeout rezerwacji i zwalnianie blokady po anulowaniu.

## 9. Testy, balans i kryteria odbioru

### 9.1. Testy automatyczne i właściwości generatorów

Dla każdego typu i poziomu trudności wygenerować co najmniej 1000 różnych ziaren w testach automatycznych. To proponowany próg QA, nie statystyka CRACK. Sprawdzić deterministyczność, poprawność danych, rozwiązywalność, brak natychmiastowej wygranej na starcie (oprócz celowych samouczków), ograniczenie czasu generatora i ścieżkę awaryjną.

| Test                                           | Oczekiwany rezultat                                      |
| ---------------------------------------------- | -------------------------------------------------------- |
| Rury: poprawna zapisana orientacja             | Walidator zwraca sukces                                  |
| Rury: brak portu na wejściu                    | Brak sukcesu niezależnie od reszty planszy               |
| Rury: alternatywna prawidłowa trasa            | Sukces w trybie `path`                                   |
| Fale: identyczne parametry                     | RMS oraz błąd maksymalny równe zero w granicach precyzji |
| Fale: zgodność faz 0°/360°                     | Identyczny przebieg w granicach precyzji                 |
| Fale: poprawny stan krótszy niż 250 ms         | Brak sukcesu w wariancie stabilizacji                    |
| Przesuwanka: odwrócenie ruchów mieszających    | Powrót do celu                                           |
| Przesuwanka: ruch po przekątnej                | Brak zmiany stanu                                        |
| Memory: niepasująca para                       | Obie karty ponownie zakryte po ekspozycji                |
| Memory: ponowne kliknięcie pierwszej karty     | Bez zmian; brak możliwości samodopasowania               |
| Memory: ostatnia para                          | Dokładnie jedno zdarzenie sukcesu                        |
| Wszystkie: restart podczas animacji lub timera | Poprawny stan początkowy, brak starych callbacków        |
| Wszystkie: anulowanie                          | Brak nagrody i zwolnienie zasobów                        |
| Integracja: powtórzenie zdarzenia sukcesu      | Brak podwójnej nagrody                                   |
| Dostępność: wyłączone kolory lub animacje      | Możliwość rozwiązania każdego typu                       |

Dla rur zapisana orientacja i dla przesuwanki odwrócona historia są świadkami rozwiązywalności. Nie ma potrzeby wymagać optymalnego rozwiązania w każdym teście. Dla fal dokładny wzorzec powinien być osiągalny wszystkimi właściwymi kontrolkami, a dla Memory każda para występować dokładnie dwa razy.

### 9.2. Balans i testy z użytkownikami

| Typ         | Cel mediany na poziomie normalnym | Główna dźwignia trudności               | Typowy powód frustracji                         |
| ----------- | --------------------------------: | --------------------------------------- | ----------------------------------------------- |
| Rury        |                           20–45 s | Długość drogi, liczba dystraktorów      | Nieczytelne przyłącza lub warunek szczelności   |
| Fale        |                           15–40 s | Tolerancja, liczba aktywnych parametrów | Zbyt wąski próg lub za mała precyzja suwaków    |
| Przesuwanka |                           20–60 s | Minimalna długość rozwiązania, wymiary  | Niemożliwa konfiguracja lub za długie manewry   |
| Memory      |                           20–50 s | Liczba par, czas ekspozycji             | Nieodróżnialne grafiki, zbyt szybkie zakrywanie |

Cele czasowe są założeniami do pomiaru, nie wynikami przeprowadzonych testów. W badaniu użyteczności zebrać czas pierwszego i kolejnych ukończeń, wskaźnik anulowań, liczbę ruchów, użycie podpowiedzi oraz subiektywną trudność. W przypadku często powtarzanych terminali zmierzyć również znużenie po kilkunastu sesjach. Unikać kary czasowej, jeśli minigra jest już osadzona w stresującej sytuacji w świecie gry.

### 9.3. Kryteria akceptacji MVP

- [ ] Dostępne są cztery niezależne moduły uruchamiane z menu.
- [ ] Każdy moduł ma instrukcję, poprawne sterowanie oraz automatyczne rozpoznanie sukcesu.
- [ ] Każdy moduł ma co najmniej trzy skonfigurowane poziomy trudności.
- [ ] Generator tworzy wyłącznie rozwiązywalne zagadki; istnieje sprawdzony fallback.
- [ ] Te same ziarno, typ, konfiguracja i wersja odtwarzają ten sam stan początkowy.
- [ ] Reset, ponowne uruchomienie i anulowanie działają również podczas animacji i oczekujących timerów.
- [ ] Każda gra jest obsługiwalna myszą, dotykiem i klawiaturą.
- [ ] Kolor nie jest jedynym nośnikiem informacji.
- [ ] Integracja terminala potrafi przyjąć wynik i przyznać nagrodę dokładnie raz.
- [ ] Testy jednostkowe, generatorów i podstawowych interakcji przechodzą.

### 9.4. Kolejność implementacji

1. Wspólny kontroler sesji i prosty ekran testowy.
2. Memory: test maszyny stanów i obsługi timerów.
3. Przesuwanka: ruchy dyskretne i gwarantowane generowanie.
4. Rury: reprezentacja bitowa i walidacja grafowa.
5. Fale: wykres, kontrolki, metryka i stabilizacja sukcesu.
6. Poziomy trudności, dostępność, statystyki, testy i integracja z terminalem.
7. Dopiero po ustabilizowaniu mechanik: autorski styl graficzny, animacje i dźwięk.

Nie kopiować materiałów graficznych, dźwięków, nazw przedsiębiorstw ani kodu CRACK. Dokument opisuje ogólne typy rozgrywki i niezależny sposób ich implementacji. Interfejs można dostosować do stylistyki własnego projektu.

## 10. Źródła i ograniczenia

Źródła zweryfikowane podczas opracowania dokumentu. Przy opisach poszczególnych mechanik użyto identyfikatorów `[S#]`. Linki służą do samodzielnego sprawdzenia faktów dotyczących oryginału, nie jako źródło autorskich algorytmów.

| ID  | Źródło                                                                                                                                               | Zakres wykorzystania                                                                                  |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| S1  | [VGKami — CRACK Beginner’s Guide](https://vgkami.com/crack-beginners-guide-egg-cracking-controls-work-orders-puzzles-and-endings/) (30.10.2026)      | Cztery typy zagadek, podstawowe zasady i zastosowanie                                                 |
| S2  | [CRACK Wiki — Egg agitation, sedation, and reactions](https://crackegg.wiki/gameplay/egg-agitation/) (aktualizacja 09.11.2026)                       | Uspokajanie okazu, rury i fale; dostępny opis indeksowany, pełna strona nie otworzyła się w narzędziu |
| S3  | [CRACK Wiki — Patch notes through 1.1.29](https://crackegg.wiki/updates/patch-notes/) (aktualizacja 11.11.2026)                                      | Zmiany w zakupach i ocenie fal, tryb Chill, poprawki zaliczania zagadek                               |
| S4  | [CRACK Wiki — Tools and shop catalogs](https://crackegg.wiki/gameplay/tools-and-catalogs/)                                                           | Kontekst rabatu zakupowego i rozróżnienie terminali                                                   |
| S5  | [Steam — CRACK 2.0: Incremental Mode Is Out Now](https://store.steampowered.com/news/app/4312190/view/681893370842317838) (23.11.2026)               | Oficjalny opis aktualizacji 2.0; brak pełnej specyfikacji minigier                                    |
| S6  | [Sekin — CRACK Beginner’s Guide](https://sekin.in/how-to-play-crack-a-beginners-guide-to-the-indie-egg-excavation-game/)                             | Ogólny przebieg czterech mechanik                                                                     |
| S7  | [MacMyths — CRACK Steam beginner guide](https://macmyths.com/crack-steam-beginner-guide-controls-work-orders-puzzles-and-both-endings/) (30.10.2026) | Dodatkowy opis przesuwanki i pozostałych zagadek                                                      |
| S8  | [Steam — CRACK](https://store.steampowered.com/app/4312190/CRACK/)                                                                                   | Identyfikacja gry, twórca, premiera                                                                   |
| S9  | [GamerHub — recenzja CRACK](https://gamerhub.pl/crack-recenzja/)                                                                                     | Dodatkowe potwierdzenie obecności labCAPTCHA, rur i dopasowania fal                                   |

### Czego nie udało się potwierdzić

- Kompletnego katalogu minigier w aktualnym Incremental Mode i ich przypisania do konkretnych ulepszeń.
- Dokładnego wyglądu wszystkich ekranów i liczby elementów w rzeczywistych poziomach trudności.
- Wewnętrznych algorytmów generowania i walidacji zagadek, w tym tolerancji dopasowania fal.
- Faktycznych czasów animacji, limitów, zasad punktacji i szczegółowego sterowania każdą minigrą w bieżącym buildzie.

Wszelkie proponowane wartości należy zatem traktować jako punkt wyjścia dla nowej implementacji. Dokument nie obejmuje automatów arcade (np. Snake), innych gier losowych, zagadek fabularnych, kodów drzwi ani budowania rusztowań — zakres dotyczy czterech rozpoznanych zagadek labCAPTCHA.

---

**Koniec dokumentacji.**
