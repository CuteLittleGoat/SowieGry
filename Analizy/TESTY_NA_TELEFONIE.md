# Testy na telefonie — co kliknąć i co powinno się stać

Ten plik jest dla osoby, która testuje gry na telefonie. Każdy test to kilka kroków i opis, co **powinno być**.
Po każdej poprawce dopisuję tu nowy test (najnowsze są na górze listy w rozdziale „Spis”).

**Jeśli coś wygląda inaczej niż w opisie:** zapisz numer testu i kroku (np. „B2, krok 4”), co się stało, na jakim
telefonie — i jeśli się da, zrób zrzut ekranu.

## Zanim zaczniesz

1. Telefon trzyma w pamięci poprzednią wersję gier. Po każdej poprawce **odśwież stronę dwa razy** (w Safari:
   strzałka w kółko obok adresu) albo **zamknij aplikację i otwórz ją ponownie dwa razy**.
2. Testy robimy w pełnej wersji (zwykły adres SowieGry albo aplikacja na ekranie głównym), nie w wersji demo.
3. Postęp w grach jest prawdziwy i się zapisuje — testy niczego nie kasują.
4. Testujemy na telefonie z Androidem (Chrome). Od 2026-11-29 sprawdzenia na iPhonie (Safari) **nie są wymagane** —
   gry nie są optymalizowane pod iOS i Safari (decyzja właściciela). Wzmianki o Safari w starszych testach są tylko
   wskazówką dla kogoś, kto akurat ma iPhone'a.

## Spis

| Test | Co sprawdza                                                                                                 | Od kiedy   |
| ---- | ----------------------------------------------------------------------------------------------------------- | ---------- |
| K3   | Sowia Farma — **podgląd kopalni** (`?kopalnia=1`): brama do Lasu, Przedsionek, klasy i stroje Sówki, poziomy, kamienie, ćmy, drabina, powrót i wynik wyprawy | 2026-12-03 |
| F10  | Sowia Farma — poprawki: kalendarz w domu, pory roku po 28 dni, „Brak miejsca” przy pełnym plecaku, większe pole i szklarnia | 2026-12-02 |
| F9   | Sowia Farma w SowieGry: karta w Dziupli, „Jak grać?”, Rekordy, Akademia, Galeria, roślinki na półce, zapis w chmurze, zakupy z Butiku, demo bez Farmy | 2026-12-02 |
| T10  | Sowie Trójki: rozdziały 4–6 (poziom 46 otwarty po 45), Dymek Pracu                                          | 2026-12-01 |
| T11  | Sowie Trójki: tryb bez końca — etapy, rekord, koniec wędrówki                                               | 2026-12-01 |
| T12  | Ruchy za Wypluffki: Sowi Butik (kilka zakupów) i „Koniec ruchów” w trybie bez końca                          | 2026-12-01 |
| F8   | Sowia Farma — **pełny podgląd** (F2–F8): wnętrza, ulica, ekwipunek, szkodniki i pogoda, pory roku, festyn, zadania wujka, ozdoby, dźwięk | 2026-12-01 |
| F3   | Sowia Farma: Sówka nie ląduje na ścianie, stuknięcie w dom, przeciąganie palcem przez dom (okrąża)       | 2026-11-30 |
| AP   | Panel admina: kolejka i zakupy z 30 dni, zwijane „Ostatnie zakupy gracza”, przycisk „Reset” ogłoszenia      | 2026-11-30 |
| F1   | ✅ zaliczony 2026-11-30 — Sowia Farma (podgląd): sterowanie kciukiem, przeciąganie, sen, miasteczko          | 2026-11-30 |
| D1   | Sowia Dziupla jako ekran startowy: tablica z grami, Sówka, półka (roślinki w całości), Więcej, dawne menu    | 2026-11-29 |
| D2   | Szafa: gatunek za piórka, skórka na Sówce w Dziupli i w grach, „Bez skórki”, strój                          | 2026-11-29 |
| D3   | Dekorator: roślinki z gier na półce, obrazek z Galerii, dywan pusto i z powrotem, kłódki i „Wkrótce”        | 2026-11-29 |
| SB1  | Sowi Bank: panel admina — hasło, portfel z prezentem, doładowanie, korekta, historia                        | 2026-11-24 |
| SB3  | Doładuj Wypluffki: pakiet → hu-hu na kozę → dowód wpłaty na jednym ekranie → zrzut dla Koziego Admina         | 2026-11-29 |
| SB2  | „Sowi Bank: wpłynęło… 🎉” po zatwierdzeniu hu-hu przez Koziego Admina (raz)                                   | 2026-11-29 |
| SB5  | Sowi Butik w Dziupli: dwie waluty, oferta dnia, skórka za Wypluffki z paragonem, „za mało”, wyciąg, VIP      | 2026-11-29 |

Kolejność: najlepiej od góry (D1 → D2 → D3 → SB1 → SB3 → SB2 → SB5) — SB1 zakłada portfel, a SB2 i SB5 potrzebują
Wypluffków na koncie. Reguły Firestore z portfelem są już opublikowane (2026-11-29).

**Testy sprawdzone wcześniej** (Sowie Trójki T1–T9, przeniesienie bazy M1, Galeria G1–G3, płynność P1–P3, Sowie Ogrody
O1–O6, Łącz i Hoduj L1–L2, Sowa w Chmurach C1, Sowia Ucieczka U1, porządki Z1, Sowi Butik w menu B1–B4) usunięte
z tej listy 2026-11-29 na prośbę właściciela — są w historii repozytorium.

Test **F1** (Sowia Farma) — zaliczony 2026-11-30 („Do Farmy nie mam uwag. Wszystko działa”). Testy **F3** (ruch
Sówki w Farmie) i **AP** (panel admina) są niezależne od pozostałych — można je zrobić w dowolnej chwili. Test **F8**
to jedna runda testów całego podglądu Farmy (Twoja decyzja: „Testy zrobię raz jak już wdrożymy całość”) — zawiera też
kroki z F3.

Test **F9** (Farma w SowieGry, od 2026-12-02 z zapisem w chmurze i zakupami z Butiku) można zrobić razem z F8.

Testy **T10–T12** (Sowie Trójki, 2026-12-01) najlepiej po kolei; T12 potrzebuje Wypluffków na koncie (co najmniej
ok. 350 — doładuj w panelu admina, jeśli trzeba).

---

## K3 — Sowia Farma: podgląd kopalni (od 2026-12-03)

Kopalnia jest jeszcze w budowie — widać ją tylko pod adresem z dopiskiem **`?kopalnia=1`**:
**https://cutelittlegoat.github.io/SowieGry/SowiaFarma/?kopalnia=1**. Odśwież dwa razy. Walki jeszcze nie ma (etap
K4) — ćmy znikają po jednym stuknięciu, a Sówka nie traci serduszek. Łupy z wypraw trafiają do Twojego prawdziwego
plecaka.

1. **Brama do Lasu** (w płocie u góry farmy): przed 29. dniem farmy (i przed Rangą 2) — „Kopalnia jest jeszcze
   zamknięta…”. Od 29. dnia — komunikat o kluczu i kilofie Wujka Romana i **Przedsionek**: komnata z ogniskiem,
   Skrzynią górniczą, tablicą z gwiazdką, drabiną w dół (u góry) i drabiną na farmę (na dole).
2. **Nagłówek** w kopalni: ↑, (w wyprawie) serduszka, numer poziomu i 💎 z liczbą łupów — zamiast dnia, Dziupaków i mapy.
   Pasek narzędzi znika, zostaje podpowiedź.
3. **Arkusz Przedsionka:** trzy karty klas. Stuknij kartę — złota ramka, a Sówka **od razu zmienia strój**
   (hełm-garnek z piórkiem i tarcza z liścia / fioletowa czapka z gwiazdką i peleryna / kapelusz poszukiwaczki
   przygód, torba i bicz). Niżej sloty: broń, druga ręka, strój, amulet i 3 miejsca pasa. „Zmień” przy broni —
   rzeczy innych klas są wyszarzone, np. „Tylko dla Czarodziejki”.
4. **„Schodzę! ↓”** — poziom 1: jaskinia, kamienie (zwykłe szare, z kolorowymi grudkami rudy, kryształy), ćmy,
   czasem skrzynka; poza „sowimi oczami” jest półmrok. Nagłówek: „−1”.
5. Stuknij **kamień** — Sówka podlatuje i uderza (pęknięcia); po 2–3 uderzeniach kamień znika, a komunikat mówi, co
   wypadło (np. „+1 Ruda miedzi”). Stuknij **ćmę** — odlatuje w chmurce pyłku. **Skrzynka** — otwiera się (łupy).
6. **Drabina w dół** — następny poziom („−2”…). Od poziomu 5 drabina bywa ukryta pod kamieniem — rozbij kamienie
   albo przepędź wszystkie ćmy.
7. **↑** — „Wracasz na powierzchnię?” → „Wracam ↑” → **Wynik wyprawy** (najgłębszy poziom, łupy z obrazkami) →
   „Do domu”: Sówka stoi przed bramą, łupy są w plecaku w grupie **„Z kopalni”**.
8. Brama jeszcze raz tego samego dnia: w Przedsionku „Lampy w kopalni ładują się do rana — następna wyprawa jutro.”,
   „Schodzę!” nieaktywne. Następnego dnia (po śnie) — znowu można.
9. **Zamknij aplikację w trakcie wyprawy** i otwórz ponownie (z `?kopalnia=1`): Sówka jest na farmie; brama do Lasu
   prowadzi z powrotem na ten sam poziom (rozbite kamienie zostają rozbite).

---

## F10 — Sowia Farma: poprawki po uwagach (od 2026-12-02)

Odśwież SowieGry dwa razy.

1. **Kalendarz:** w domu, na ścianie z lewej strony okna, wisi kalendarz z numerem dnia pory roku. Stuknij go —
   „Kalendarz · Wiosna”: dzień, „Lato za N dni — od dnia X”, najbliższy festyn i 28 kratek (dziś — złota ramka).
2. **Pory roku:** pora roku trwa teraz 28 dni (kalendarz pokazuje „z 28”). Po śnie numer w kalendarzu rośnie o 1.
3. **Pełny plecak w sklepie:** zapełnij plecak (12 miejsc) i wejdź do Koziego Sklepiku — nad listą „Plecak pełny…”,
   przy nowych nasionach nieaktywne „Brak miejsca”, Dziupaki się nie zmieniają. Nasiona, które już masz w plecaku,
   da się dokupić.
4. **Rozbudowy:** w Stolarni Puchacza po polu 10 × 8 są kolejne poziomy (10 × 10, 12 × 10, 14 × 10), a po szklarni
   na 48 miejsc — 64 i 80 (to drogie poziomy — do sprawdzenia, czy są na liście i ile kosztują).
5. **Dom zimą** (od 2026-12-03; zima — od 85. dnia farmy): dach domu przykrywa gruba czapa śniegu od szczytu w dół
   (z falistym brzegiem — bez białej krzywej przez środek dachu), okienko strychu z sowią buzią wygląda spod śniegu,
   na kominie leży śnieg, pod okapem wiszą sople. W Sowiogrodzie dachy sklepów wyglądają tak samo.

---

## F9 — Sowia Farma w SowieGry (od 2026-12-01, etap F9a)

Odśwież SowieGry dwa razy (nowa wersja aplikacji).

1. **Sowia Dziupla:** na tablicy jest 7 kart — ostatnia **Sowia Farma** (znaczek „Nowe!”): Sówka, grządki, na których
   rosną rzodkiewki (dojrzałe — Sówka podskakuje), czerwona stodoła, co kilka sekund przelatuje gołąb. **?** otwiera
   „Jak grać — Sowia Farma” (8 kart), **Graj** — Farmę. Po pierwszej grze w rogu karty jest żółta karteczka, np.
   „Dzień 2 · 🪙 50” (dłuższy napis w dwóch linijkach, bez „…”).
2. **W Farmie:** nie ma już notki „Podgląd”. Pauza → „Jak grać?” — te same 8 kart. Zagraj chwilę: przekop, posiej,
   połóż Sówkę spać, zbierz plony, przepędź gołębia.
3. **Rekordy:** Dziupla → Więcej → Sowia Akademia i Rekordy (dawne menu) → zakładka **Sowa** → **Rekordy** → Sowia
   Farma: dzień farmy, zebrane i sprzedane plony, Dziupaki, gatunki, zamówienia, szkodniki, Ranga — z Twojej gry.
   Nad nimi: „Postęp tej gry zapisuje się w chmurze i jest taki sam na każdym urządzeniu.”
4. **Sowia Akademia** (zakładka Sowa): w osiągnięciach są **Zielona łapka**, **Sowi strażnik** i **Przyjaciółka
   Sowiogrodu** (18 osiągnięć); „Pierwsze kroki” mówi o siedmiu grach (kto je ma — zostaje). W niektóre dni zadanie dnia
   z Farmy (np. „Zbierz 15 plonów w Sowiej Farmie”) — po zebraniu 15 plonów pasek się zapełnia.
5. **Galeria:** licznik „… / 64”, w filtrach nowy przycisk **Farma** (2 zdjęcia: warchlak i gołąb, z opisem „…w Sowiej
   Farmie”). Po zebraniu 15 plonów w Farmie odblokuje się zdjęcie „Sowa na płocie”.
6. **Dekorator** (Dziupla → Dekoruj → miejsce na półce): grupa **Sowia Farma** — Rzodkiewka (po pierwszym plonie)
   i kłódki przy pozostałych (Truskawka z Farmy, Słonecznik, Lawenda, Sowi słonecznik). Postaw Rzodkiewkę — na półce
   stoi w doniczce cała.
7. **Wersja demo** (`…/SowieGry/demo.html`): dalej 6 kart, **bez** Sowiej Farmy (dojdzie na samym końcu).
8. **Zapis:** zagraj, połóż Sówkę spać, odśwież stronę (dwa razy) — farma jest w tym samym miejscu (ten sam dzień
   i plecak, bez ponownego „Poranka”). Na drugim telefonie (albo w drugiej karcie) przejdź dalej o dzień i wróć do
   pierwszego — pojawi się pytanie „Na drugim telefonie farma jest dalej: Dzień N… Wczytać ją tutaj?”.
9. **Zakupy z Butiku (W8):** Dziupla → Wypluffki → zakładka „Gry” → Sowia Farma: są narzędzia, nasiona Kalafiora
   i Wypluffkowy nawóz (rzeczy „tylko wygląd” — „Wkrótce”). Kup nasiona Kalafiora (można kilka razy — „W zapasie: 10,
   20…”), wejdź do Farmy — komunikat „Z Sowiego Butiku: 10 × Nasiona Kalafiora — w plecaku.” i nasiona na pasku.
   Konewka-humbak po zakupie jest na pasku z fioletową liczbą 50.

---

## T10 — Sowie Trójki: rozdziały 4–6 i Dymek Pracu (od 2026-12-01)

1. Otwórz Sowie Trójki (karta „Las” w Dziupli). Odśwież dwa razy.
2. Na mapie przewiń w dół: **sześć rozdziałów** — 4. Sowi Las (zielony), 5. Kozie Góry (szaroniebieski), 6. Nocne
   Niebo (granatowy z jasnym tytułem). **Powinno być:** jeśli wcześniej był ukończony poziom 45, **poziom 46 jest
   otwarty i pulsuje**, a 47 ma kłódkę.
3. Stuknij poziom 46 → „Graj”. **Powinno być:** karta „Nowość: Dymek Pracu” i cel „Rozwiej 10 dymków Pracu” (u góry
   ikonka czerwonego dymku z liczbą 10). Na planszy szare chmurki z „?” — nie widać, jaki kafelek jest pod spodem.
4. Ułóż trójkę tuż obok chmurki. **Powinno być:** chmurka znika z szarymi drobinkami, a pod nią jest zwykły kafelek;
   liczba przy celu maleje.
5. Zagraj poziom do końca (wygrana albo przegrana — bez znaczenia). Napisz, czy dymki są czytelne i czy poziom nie
   jest za trudny.

## T11 — Sowie Trójki: tryb bez końca (od 2026-12-01)

1. Na samej górze mapy karta **„∞ Bez końca”**. **Powinno być:** przycisk „Graj” (jeśli poziom 15 jest ukończony;
   inaczej kłódka „Poziom 15”).
2. Stuknij „Graj”. **Powinno być:** napis u góry „Bez końca · etap 1”, 20 ruchów, **bez paska gwiazdek** przy
   punktach; Sówka mówi „Wędrujemy bez końca!”.
3. Zrób cel etapu. **Powinno być:** napis „Etap 1 ✓ +9 ruchów”, Sówka tańczy, po chwili **nowa plansza** („etap 2”),
   ruchy, które zostały, dodane do nowych. Na etapie 2 pojawią się karteczki Pracu (jeśli karta „Nowość” o nich była
   już kiedyś — nie pokaże się drugi raz).
4. Graj, aż skończą się ruchy. **Powinno być:** raz może się zdarzyć „Prawie! Masz ode mnie 3 ruchy!”; potem okno
   **„Ojej, koniec ruchów”** z etapem, punktami i rekordem.
5. Stuknij **„Zakończ wędrówkę”**. **Powinno być:** okno „Nowy rekord!” (za pierwszym razem) z punktami i etapem,
   przyciski „Mapa” i „Jeszcze raz”. Po „Mapa” na karcie „∞ Bez końca” jest „Rekord: … · etap …”.
6. Zacznij jeszcze raz i w trakcie wędrówki stuknij **„Mapa”** u góry. **Powinno być:** wynik się liczy (rekord
   zostaje albo rośnie).
7. Menu → Rekordy → Sowie Trójki: **„Rekord trybu bez końca”** i **„Najdalszy etap bez końca”**.

## T12 — Ruchy za Wypluffki: Butik i „Koniec ruchów” (od 2026-12-01)

1. W Sowiej Dziupli stuknij liczbę Wypluffków → Sowi Butik → zakładka **Gry** → **Sowie Trójki**. **Powinno być:**
   kafelki „Garść ruchów” (99) i „Worek ruchów” (249) z napisem „W zapasie: 0” (huśtawka, złota gałąź i ramka Disco —
   „Wkrótce”).
2. Kup „Garść ruchów”. **Powinno być:** w oknie potwierdzenia opis „+5 ruchów do trybu bez końca…” (bez „To tylko
   wygląd”), paragon z wierszem „Ruchy w trybie bez końca (Sowie Trójki) — w zapasie: 5”, po zamknięciu kafelek
   „W zapasie: 5” i przycisk **dalej aktywny** (nie „Masz ✓”).
3. Kup ją **drugi raz**. **Powinno być:** „W zapasie: 10”. Wyciąg z konta (zakładka Wypluffki): dwa wpisy „Zakup ·
   Garść ruchów (+5)”.
4. Otwórz Sowie Trójki → „∞ Bez końca” → graj, aż skończą się ruchy. **Powinno być:** w oknie „Ojej, koniec ruchów”
   napis „Zapas ruchów: 10…” i przycisk **„Weź 5 ruchów z zapasu”** — po stuknięciu napis „+5 ruchów”, gra toczy się
   dalej, a na dole komunikat „Z zapasu: +5 ruchów. W zapasie: 5.”.
5. Zużyj zapas do zera (powtórz krok 4). Przy kolejnym końcu ruchów **powinno być:** „Zapas ruchów: 0…” i przycisk
   **„Kup 5 ruchów · 99 Wypluffków”** — po stuknięciu gra toczy się dalej, a saldo w Dziupli jest mniejsze o 99.
6. W panelu admina (`Admin/`) przy saldzie widać zapas („Zapasy — Ruchy w trybie bez końca (Sowie Trójki): …”),
   gdy nie jest pusty, a w historii — zakupy.
7. Na zwykłym poziomie (np. 46) przy końcu ruchów **nie ma** żadnego kupowania — tylko „Spróbuj jeszcze raz”.

---

## F8 — Sowia Farma: pełny podgląd do testów (od 2026-12-01)

Adres: **https://cutelittlegoat.github.io/SowieGry/SowiaFarma/** (od 2026-12-01 także karta w Sowiej Dziupli; odśwież
dwa razy). Farma **nie zapisuje się** — po odświeżeniu zaczynasz od nowa (to celowe; zapis włączę w F9b, po publikacji
reguł). Włącz dźwięk w telefonie. Kolejność kroków jest
dowolna; przy każdym napisz, co się nie podoba (wygląd, wygoda, teksty).

**A. Pierwszy dzień i zadania od Wujka Romana**

1. Karta „Poranek”: list wujka i **🎯 zadanie od Wujka Romana** („Przekop motyką 4 grządki…”). Stuknij „Do pracy!”.
2. Przekop 4 grządki (stuknięcie albo przeciągnięcie palcem) — u góry komunikat „Zadanie od Wujka Romana zrobione… +10
   Dziupaków” i następne zadanie. Posiej i podlej — kolejne zadania i nagrody (za podlewanie 5 nasion).
3. Stuknij **mapę** (🗺️) — lista zadań: zrobione z ✓, bieżące w złotej ramce.
4. Słuchaj: spokojna melodia farmy, „puk” motyki, szelest nasion, plusk konewki.

**B. Ruch Sówki** (jak w F3)

5. Stuknij ścianę domu — Sówka siada obok, nie na ścianie. Przeciągnij palcem przez dom — Sówka obleci go bokiem.

**C. Dom, sen i szklarnia**

6. Wejdź do domu (drzwi): pokój z oknem (za oknem dzisiejsza pogoda), parapet z Monsterą, łóżko, skrzynia. Melodia
   zmienia się na cichą, domową.
7. Stuknij **skrzynię** — u góry „W skrzyni”, niżej „Możesz odłożyć” (przyciski „Do skrzyni” / „Do plecaka”).
8. Stuknij **łóżko** → „Śpij” — krótka kołysanka, noc, rano „Poranek” z tym, co urosło. Sówka stoi przed domem.

**D. Plecak i narzędzia**

9. Pasek: konewka, motyka i sierp są rysowane (kolor zmienia się z poziomem narzędzia), na plecaku pojawia się
   pomarańczowa liczba, gdy zostają 2 wolne miejsca, a czerwony „!”, gdy jest pełny.
10. Otwórz **plecak** — rzeczy w grupach (nasiona, plony, kwiaty, nawozy…), na górze kreska zapełnienia.
11. Napełnij plecak (np. zbierając różne plony) — przy pełnym zbiór się nie udaje, a nad paskiem jest „Plecak pełny!”
    z przyciskiem „Otwórz plecak”.

**E. Sowiogród, festyn i ozdoby**

12. Drogowskaz na dole farmy → **ulica Sowiogrodu** (wesoła melodia): sklepy z mieszkańcami, tablica, port z Heniem.
    Kup nasiona w Kozim Sklepiku, sprzedaj plony na targu, oddaj zamówienie z tablicy.
13. **Festyn:** śpij do **10. dnia** (wiosna) — rano „Dziś Święto Kwiatów…”, na ulicy girlandy i lampiony. Przynieś
    3 kwiaty (np. tulipany z ogrodu) i stuknij stragan → „Oddaj” → nagroda (raz na festyn).
14. Gdy otworzy się **Przytulne Gniazdko** (Ranga 1): kup np. niebieski dach albo ścieżkę z kamyków — od razu widać
    je na farmie.

**F. Gołębie, dziki, pogoda i pory roku**

15. Gołąb na świeżych nasionach (dziobie, czasem „Gru!”) — stuknij: „Hu-hu!”, podskakuje i odlatuje. Dziki pod płotem
    śpią z „Zzz” — po „Hu-hu!” truchtają do lasu.
16. Pogoda: w deszcz krople i kółka na ziemi (i szum deszczu), w słońce motyle, w wiatr liście. Ikona pogody u góry
    jest rysowana; stuknij ją — prognoza.
17. (Dłuższa gra) Po 14 dniach zaczyna się lato, potem jesień (rude drzewa, liście na trawie) i zima (śnieg, także
    na dachach).

**Wynik:** napisz, co działa, co poprawić (z numerem kroku) — zbiorę uwagi i wprowadzę je w etapie F10. Po
akceptacji podglądu przygotuję zapis w chmurze i kartę Farmy w Sowiej Dziupli (F9 — wtedy poproszę o publikację
reguł Firestore).

---

## F3 — Sowia Farma: Sówka nie ląduje na ścianie i okrąża dom (od 2026-11-30)

Adres: **https://cutelittlegoat.github.io/SowieGry/SowiaFarma/** (odśwież dwa razy). Grafiki są już nowe
(zaakceptowane).

1. Stuknij **ścianę albo dach domu** — Sówka siada obok domu (na trawie albo ścieżce), nie na ścianie. To samo ze
   szklarnią, studnią, drzewem i płotem przy lesie.
2. Stuknij **drzwi domu** — Sówka staje przed drzwiami i otwiera dom (jak dotąd).
3. Postaw Sówkę z lewej strony domu i **przeciągnij palcem przez dom** na jego prawą stronę (palec może jechać po
   dachu) — Sówka obleci dom bokiem i wyląduje tam, gdzie puścisz palec. Sprawdź, czy ruch jest wygodny i zrozumiały.
4. Przeciągnij palcem po grządkach jak zwykle — podlewanie / sianie rzędu działa jak dotąd.

**Wynik:** napisz, czy Sówka nigdzie nie siada na ścianach i czy omijanie domu jest wygodne (albo co zmienić).

---

## AP — Panel admina: ostatnie 30 dni i „Reset” ogłoszenia (od 2026-11-30)

Adres: **https://cutelittlegoat.github.io/SowieGry/Admin/** (hasło `KoziAdmin`; odśwież dwa razy, żeby wczytać nową
wersję).

1. Karta **„Hu-hu w kolejce”**: pod tytułem jest napis „Pokazuję prośby z ostatnich 30 dni.”. Rozwiń **„Załatwione
   (ostatnie 30 dni)”** — liczba w kółku zgadza się z liczbą próśb na liście, a starszych niż 30 dni nie ma.
2. Karta **„Ostatnie zakupy gracza (30 dni)”** jest **zwinięta**, w nagłówku jest liczba zakupów. Stuknij nagłówek —
   lista się rozwija (stuknij jeszcze raz — zwija). Na liście są tylko zakupy z ostatnich 30 dni, „Zwróć” działa jak
   dotąd.
3. Karta **„Ogłoszenie i promocja”**: wpisz ogłoszenie i promocję, stuknij „Zapisz ogłoszenie i promocję”, a w grze
   (Sowia Dziupla → Sowi Butik) sprawdź, że są widoczne. Wróć do panelu i stuknij **„Reset”** → „Usunąć ogłoszenie
   i promocję z Sowiego Butiku?” → **„Tak, usuń”**. Pola są puste, a w Butiku (po odświeżeniu) nie ma ani ogłoszenia,
   ani promocji.
4. **„Historia (ostatnie 30 dni)”** — tylko operacje z ostatnich 30 dni.

**Wynik:** napisz, czy wszystko się zgadza, albo co wyglądało inaczej.

---

## F1 — Sowia Farma: sterowanie kciukiem (podgląd, od 2026-11-30)

Adres: **https://cutelittlegoat.github.io/SowieGry/SowiaFarma/** (karty w Dziupli jeszcze nie ma; odśwież dwa razy).
Grafiki są **zastępcze** — oceniamy wygodę sterowania, nie wygląd. Farma się **nie zapisuje** (po odświeżeniu — nowa).

1. Otwórz adres. **Powinno być:** karta „Poranek · Dzień 1 · Wiosna” z listem „Kochana Sówko!” od Wujka Romana. Stuknij
   **Do pracy!**. Widać: u góry domek, „Dzień 1 / Wiosna” z ikoną słońca, Dziupaki (50), mapę i pauzę; na środku farmę
   z Sówką na ścieżce, nad nią pole (trawa, kilka kamieni) i ogród, pod nią dom; na dole podpowiedź i pasek (konewka
   z liczbą 10, motyka, sierp, nasiona rzodkiewki 15, puste miejsce, plecak).
2. Stuknij kępkę trawy na polu. **Powinno być:** Sówka podlatuje i przekopuje (brązowa grządka). Stuknij kamień —
   znika (zostaje trawa).
3. **Przeciągnij palcem** po kilku kafelkach trawy w jednym rzędzie. **Powinno być:** Sówka leci za palcem (białe
   kropki pokazują drogę) i przekopuje każdy kafelek. Przeciągnij jeszcze raz po tych grządkach — Sówka sieje
   rzodkiewki, i jeszcze raz — podlewa (ciemna ziemia z kropelką, liczba na konewce maleje).
4. Gdy konewka pokaże 0, stuknij **studnię** obok domu. **Powinno być:** „Konewka pełna!”.
5. Przytrzymaj palec na grządce. **Powinno być:** opis (np. „Rzodkiewka — jeszcze 3 dni wzrostu. Mokra ziemia.”)
   i przycisk „Wykop”.
6. Stuknij **drzwi domu** → arkusz „Dom” (Monstera wujka na parapecie — doniczka stoi na desce). Stuknij Monsterę —
   podlana (💧). Stuknij **Śpij (Łóżko)** → „Kończysz dzień?” → **Śpij**. **Powinno być:** krótka noc z gwiazdami,
   potem „Poranek · Dzień 2” z „Urosły … rośliny”. Dzień 3 jest deszczowy — pole podlewa się samo.
7. Po 3–4 nocach rzodkiewki mają iskierki — przeciągnij po nich palcem (zbiór). Potem **mapa → Sowiogród → Targ
   w porcie → Sprzedaj wszystkie plony** (Dziupaki rosną) i **Kozi Sklepik** (kup nasiona).
8. Jeśli na grządce pojawi się gołąb — stuknij go („Hu-hu!”, odlatuje).
9. Obróć telefon poziomo. **Powinno być:** więcej farmy, pasek z prawej strony.

**Co mi napisać:** czy stuknięcie i przeciąganie robią to, czego się spodziewasz; czy coś jest za małe albo za blisko
krawędzi; czy Sówka lata za szybko / za wolno; czy podpowiedzi są zrozumiałe.

---

## D1 — Sowia Dziupla: ekran startowy (od 2026-11-29)

1. Otwórz SowieGry (aplikację z ekranu głównego albo zwykły adres; odśwież dwa razy). **Powinno być:** od razu
   **Sowia Dziupla** — wnętrze dziupli z drewna: u góry „SowieGry”, piórka i Wypluffki z zielonym „+”; lampa, obrazek
   z Galerii, półka z Monsterą i dwoma pustymi miejscami („+”), okrągłe okno; tablica korkowa z kartami gier; na dole
   szafa, automat z kulkami, Sówka na poduszce z dymkiem i duża Monstera; pasek Gry, Szafa, Dekoruj, Galeria, Więcej.
2. Przyjrzyj się roślinkom na półce i na podłodze. **Powinno być:** doniczka stoi na desce, a **liście są całe** —
   nigdzie nie ma prostych, „uciętych” krawędzi (uwaga z 2026-11-29).
3. Przewiń tablicę palcem w górę i w dół. **Powinno być:** 6 kart gier w dwóch kolumnach (jak przypięte zdjęcia),
   reszta dziupli stoi w miejscu; na końcu tablicy ulotka „OFERTA DNIA”; nic nie wystaje poza ekran.
4. Stuknij **Graj** na dowolnej karcie, a w grze **Menu**. **Powinno być:** gra się otwiera, a „Menu” wraca do Dziupli.
   Stuknij **?** na karcie — instrukcja gry.
5. Stuknij Sówkę. **Powinno być:** podskok i nowy tekst w dymku.
6. **Więcej** — Sowi Butik, Szafa, Sowia Akademia i Rekordy, Jak grać, Ustawienia i „Dawne menu z zakładkami”.
   **Powinno być:** Akademia, Jak grać, Ustawienia i Galeria (na dolnym pasku) otwierają dawne menu na właściwej
   zakładce; w dawnym menu przycisk z domkiem w lewym górnym rogu (i „Wróć do Sowiej Dziupli” w ustawieniach) wraca
   do Dziupli.
7. **Dekoruj** — Dekorator Dziupli (szczegóły w teście D3).
8. Obróć telefon poziomo. **Powinno być:** dziupla po lewej, tablica po prawej.
9. Wersja demo (`…/SowieGry/demo.html`): **powinno być** dawne menu demo, bez Dziupli; „Menu” w grze wraca do demo.

## D2 — Szafa: wygląd Sówki (etap D3)

1. Stuknij szafę na podłodze albo **Szafa** na dolnym pasku. **Powinno być:** duża Sówka, pod nią podpis (gatunek
   i strój) i zakładki Gatunki, Stroje, Skórki, Ślad, Głos, Taniec (dwa rzędy po trzy).
2. **Gatunki:** posiadany gatunek → **Załóż** (podpis i Sówka zmieniają kolor). Nieposiadany — cena w piórkach albo
   kłódka „Poziom N”.
3. **Stroje:** **Załóż** inny strój — Sówka w Szafie i w Dziupli od razu go nosi.
4. **Skórki:** załóż kupioną skórkę. **Powinno być:** podpis „Skórka: …”, Sówka w nowych kolorach; w Gatunkach
   dopisek, że gatunek zobaczysz po zdjęciu skórki. **Bez skórki** przywraca gatunek.
5. Otwórz dowolną grę z Sówką (np. Sowią Ucieczkę). **Powinno być:** Sówka w kolorach skórki (bez skórki — gatunku).
6. **Ślad**, **Głos**, **Taniec** — na razie rzeczy z naklejką „Wkrótce”.

## D3 — Dekorator Dziupli (etap D4)

1. Stuknij **Dekoruj** na dolnym pasku. **Powinno być:** „Dekorator Dziupli” — półka (miejsca 1–3, a 4. i 5. z kłódką
   i opisem, jak je zdobyć) i lista miejsc w pokoju z tym, co tam stoi.
2. Zamknij ✕ i stuknij **puste miejsce na półce** (z „+”). **Powinno być:** „Półka — miejsce 2” (albo 3), roślinki
   z rysunkami w trzech grupach: Sowie Ogrody, Łącz i Hoduj, Sowie Trójki; te, które już masz z gier, mają **Postaw**,
   reszta — kłódkę i opis (np. „Sowie Ogrody — rozdział 9 (Ogród japoński)”).
3. Postaw roślinkę. **Powinno być:** od razu stoi na półce w dziupli, doniczką na desce, z całymi liśćmi.
4. **← Wszystkie miejsca** → **Obrazek**: wybierz inne odblokowane zdjęcie z Galerii (**Powieś**) — zmienia się obrazek
   na ścianie.
5. **Dywan**: **Pusto** — dywan znika; **Przywróć domyślne** — wraca różowy. Ozdoby bez rysunku mają „Wkrótce”.
6. Zamknij aplikację i otwórz ją jeszcze raz. **Powinno być:** roślinki, obrazek i dywan tak, jak je ustawiono.

## SB1 — Sowi Bank: panel admina Wypluffków (etap W2)

Dla admina (właściciela). Wypluffki to udawana waluta — nikt nic nie płaci. Reguły Firestore z portfelem są już
opublikowane (2026-11-29 — znak w znak jak `firestore.rules`).

1. Otwórz **https://cutelittlegoat.github.io/SowieGry/Admin/** (odśwież dwa razy). **Powinno być:** ekran „Sowi Bank”
   z polem „Hasło admina”.
2. Wpisz `huhu` i stuknij „Wejdź”. **Powinno być:** „To nie to hasło 🐐”.
3. Wpisz `KoziAdmin` i „Wejdź”. **Powinno być:** panel, u góry „połączono”, karta „Portfel gracza jeszcze nie
   istnieje”. (Jeśli po kilku sekundach jest podpowiedź o regułach — reguły nie są jeszcze opublikowane.)
4. Zostaw prezent 500 i notkę „Witamy w Sowim Banku!”, stuknij „Załóż portfel gracza”. **Powinno być:** „Portfel
   założony — prezent 500 Wypluffków.”, saldo 500, „VIP: Płotka”.
5. „Doładuj ręcznie”: stuknij „+100”, notka „Test”, „Doładuj” → „Tak, doładuj”. **Powinno być:** saldo 600.
6. Stuknij „+50” i „Odejmij (korekta)” → „Tak, odejmij”. **Powinno być:** saldo 550, w historii 3 wpisy (najnowszy
   „−50 · Korekta”).
7. „Ogłoszenie i promocja”: wpisz „Test ogłoszenia”, „Zapisz ogłoszenie i promocję”. **Powinno być:** „Zapisano
   ogłoszenie i promocję.”
8. Zamknij kartę i otwórz panel jeszcze raz. **Powinno być:** od razu panel (bez hasła) i to samo saldo. „Wyloguj” —
   wraca ekran hasła.

## SB3 — Doładuj Wypluffki: hu-hu na kozę (etap W3)

Najpierw załóż portfel (test SB1). Na telefonie gracza:

1. W Sowiej Dziupli stuknij zielony **+** przy Wypluffkach (od W4 automat z kulkami otwiera Sowi Butik — tam też
   jest „+” i „Doładuj Wypluffki”). **Powinno być:** „Doładuj
   Wypluffki” — pakiety z naklejkami (TYLKO RAZ!, NAJPOPULARNIEJSZE, NAJLEPSZA OFERTA, DLA WIELORYBÓW 🐋).
2. Wybierz **Garstka Wypluffków**. **Powinno być:** „Metoda płatności” — zaznaczone „Hu-hu na kozę”; karta i BLIK
   szare z napisem „Banki nie akceptują wypluffków”. Stuknij **Zapłać hu-hu**.
3. **Powinno być:** wirująca sówka i „Łączenie z Sowim Bankiem…”, „Weryfikacja kozy…”, a potem **dowód wpłaty**:
   Sówka mówi „Hu Hu” ze skrzydłami w dół, koza „Mee?”; pakiet, kwota 100, kod HU-…, data, „czeka na Koziego Admina
   ⏳” i „📸 Zrób zrzut ekranu i wyślij go Koziemu Adminowi”. Cały ekran mieści się bez przewijania.
4. Zrób zrzut ekranu i wyślij go adminowi (albo **Udostępnij obrazek**). **Gotowe** zamyka ekran.
5. Powtórz z **Kieszenią Wypluffków**. **Powinno być:** „HU HU!”, skrzydła poziomo, koza podskakuje „MEEE?!”.
6. W panelu admina (**Odśwież**) **powinny być** oba kody w „Hu-hu w kolejce”; zatwierdź jeden. W Dziupli **powinno
   być:** nowe saldo przy Wypluffkach i okienko „wpłynęło…” (test SB2).

## SB2 — „Sowi Bank: wpłynęło…” (etap W4)

1. Na telefonie gracza zrób hu-hu na kozę (test SB3), a w panelu admina **zatwierdź** prośbę z notką (np. „Najgłośniejsze
   hu-hu w tym tygodniu!”).
2. Na telefonie gracza (Dziupla otwarta albo po jej otwarciu). **Powinno być:** okienko „Sowi Bank: wpłynęło N
   Wypluffków! 🎉” z tekstem „Kozi Admin pisze: „…””, nowe saldo, a Sówka mówi „Hu-hu! Wpłynęły Wypluffki!”.
3. Zamknij i otwórz Dziuplę jeszcze raz. **Powinno być:** okienko się **nie** powtarza (także na drugim telefonie).

## SB5 — Sowi Butik w Dziupli: jeden sklep, dwie waluty (etap W4)

Najpierw załóż portfel (test SB1); przyda się kilkaset Wypluffków na koncie.

1. W Dziupli stuknij **liczbę Wypluffków** (nie „+”). **Powinno być:** „Sowi Butik” — u góry piórka, Wypluffki z „+”
   i Twój poziom VIP (np. rybka i „Płotka”); jeśli w panelu jest ogłoszenie — żółta karteczka „📣 …”.
2. **Powinno być:** ramka **OFERTA DNIA** z odliczaniem „kończy się za GG:MM:SS” (sekundy lecą) i jedną rzeczą
   tańszą o 20% (naklejka „−20%”, „było …”).
3. Zakładki **Sówka**, **Dziupla**, **Gry**, **Wypluffki** — wszystkie mieszczą się w jednym rzędzie. Filtr
   **Za piórka** / **Premium** zostawia tylko rzeczy w tej walucie.
4. Sówka → **Kostiumy**: **powinno być:** kafelki z naklejką **Wkrótce** i szarym przyciskiem (tych rzeczy jeszcze nie
   da się kupić — nie mają wyglądu). **Skórki** mają ceny w Wypluffkach i kolorowe główki sowy.
5. Kup **Cukrową Watę** (albo inną tanią skórkę): „Kupić za Wypluffki? … To tylko wygląd — w grach nic nie
   zmienia.” → **Kup**. **Powinno być:** „Przetwarzanie… hu-hu”, potem **paragon** (numer, VAT „Wypluffkowa Akcyza
   Tymczasowa” 0, saldo po zakupie, „Dziękujemy! Hu-hu!”). Stuknij **Załóż teraz** — Sówka w Dziupli robi się różowa.
6. Stuknij cenę czegoś za drogiego (np. **Złota**). **Powinno być:** „Brakuje Ci N Wypluffków. Może hu-hu na
   kozę?” — **Doładuj** otwiera doładowanie, **Nie teraz** zamyka.
7. Kup coś **za piórka** (zakładka Sówka → Gatunki albo Stroje). **Powinno być:** okno „Kupić w Sowim Butiku?”,
   piórka maleją, a rzecz ma przycisk **Załóż**.
8. Zakładka **Wypluffki**: Sowi Klub (rybki i humbak — **Śledź ma być srebrny i smukły**), **Wyciąg z konta** (doładowania
   z notkami i zakupy z datami), kolejka hu-hu. Na dole **Regulamin**, **Kantor** („…nieczynne. Sowa ma zasady.”),
   **Program VIP**.
9. Ulotka **OFERTA DNIA** na samym końcu tablicy z grami (pod kartami gier) otwiera Butik z ofertą dnia.
