# Stan prac — 2026-12-21

Podsumowanie dla właściciela: co jest zrobione, co zostało, jakie są decyzje do podjęcia i na czym polegają problemy
z testami automatycznymi. Szczegóły techniczne: `docs/Documentation.md`; uwagi z testów: `UWAGI_WLASCICIELA.md`;
testy na telefonie krok po kroku: `TESTY_NA_TELEFONIE.md`; zadania na przyszłość i otwarte decyzje: punkt 6 na końcu.

**2026-12-07 — porządek w folderze `Analizy`** (Twoje polecenie): usunąłem analizy wdrożonych funkcji (Analizy 1–8,
w tym 7b, i `PRZENIESIENIE_FIRESTORE.md`) oraz wszystkie makiety PNG. Zostały: ten plik, `UWAGI_WLASCICIELA.md`,
`TESTY_NA_TELEFONIE.md`, Analiza 9 (etap 3 Farmy w budowie), szkice Analiz 10 i 11,
`CRACK_Dokumentacja_minigier.md` i `Mechaniki_Littlewood_Stardew_Valley_Sprout_Valley_Fields_of_Mistria.md`.
Nic nie przepadło: treść usuniętych plików jest w historii repozytorium (commit `3b0b010`), stałe zasady pracy
(„nic nie ginie”, czego nie sprzedajemy za Wypluffki, „Parodia, ale bez natręctwa”) są w `docs/Documentation.md`
(rozdz. „Stałe zasady pracy i decyzje”), a niezrobione zadania z tych analiz — w punkcie 6. Nazwy usuniętych plików
w starszych wpisach niżej zostały jako ślad historii.

**2026-12-07 — Atlas grafik gotowy** (Twoje polecenie, uwaga N7): strona
**https://cutelittlegoat.github.io/SowieGry/Uzyte_Grafiki/Atlas_Grafik.html** pokazuje (w pierwszej wersji) **1530 grafik** wszystkich gier
(bez zdjęć z Galerii) w 17 działach: Sówka i postacie, Dziupla i Butik, po jednym dziale na każdą grę, a Sowia Farma
— w dziewięciu (miejsca, rośliny na każdym etapie wzrostu, elementy farmy, ikony przedmiotów, Sowiogród
i mieszkańcy, wnętrza, wyprawy, stroje i rzeczy wypraw, ikonki przyjaźni). Każda grafika ma stały **numer ID**
i opis: co to jest, kiedy się pokazuje i w jakiej grze. U góry spis działów i wyszukiwarka (numer ID albo słowo).
Zmiany zlecasz po numerze, np. „zmień grafikę o ID 11043 tak, żeby…”. Podglądy rysuje kod gier, więc atlas zawsze
pokazuje aktualny wygląd; każda nowa grafika trafia do atlasu (zasada 6 w `AGENTS.md`). Kozie odmiany roślin są
w atlasie oznaczone jako niespodzianka (tylko dla Ciebie). **Uwaga na później:** w wielu miejscach ikonkami są
jeszcze emoji (najwięcej w Sowiej Farmie — np. kilof, kłódka, pogoda w tekstach, nazwy miejsc wypraw — w Łącz
i Hoduj, menu i Akademii, Sowich Trójkach i panelu admina) — to nie są rysowane grafiki, więc nie ma ich w atlasie.
Mogę je kiedyś zamienić na rysowane ikonki SVG (jak w Sowim Butiku) i dopisać do atlasu — wystarczy polecenie.

**2026-12-07 — Atlas: poprawione powtórzone podglądy** (Twoja uwaga: „Gatunki sów wyświetlają tę samą grafikę”).
Gatunki sów pokazywały wszędzie zwykłą Sówkę (błąd w samym atlasie, w grze kolory działały) — teraz każdy gatunek ma
swoje kolory. Przy okazji sprawdziłem cały atlas obrazek po obrazku i usunąłem inne kopie: wczesne etapy wielu roślin
(nasionko, kiełek) wyglądają w grze tak samo — teraz to jedna karta „wspólny rysunek” z listą roślin; karta „Chmura
Pracu — daleko” była tym samym obrazkiem co kraina Łąka; w lesie były znaleziska, których gra nie kładzie na podłodze
(szyszka, żołądź, piórko, opieńki); zwykła Sówka była dwa razy (to ID 1000). Atlas ma teraz **1462 grafiki**, a test
pilnuje, żeby dwie karty nie pokazywały tego samego. Złota różdżka (ID 14023) wyglądała w grze dokładnie
jak Różdżka z gałązki (ID 14012) — poprawione (wpis niżej).

**2026-12-07 — Sowia Farma, przyjaźnie P4c: spadek przyjaźni** (Twoja decyzja: przyjaźń maleje bez prezentów). Przez
**tydzień** po prezencie nic się nie dzieje, potem bez prezentu **co rano 1 płatek mniej** — karta „Poranek”: „Dawno
bez prezentu: Klementyna — 1 płatek przyjaźni mniej. Prezent zatrzyma spadek.” Po 5 dniach bez prezentu rozmowa
i księga mówią „Klementyna tęskni za prezentem”. Każdy prezent (nawet nielubiany) zatrzymuje spadek, codzienna rozmowa
go wyrównuje. Nic zdobytego nie ginie: listy i nagrody nie przychodzą drugi raz, listki i przyszłe osiągnięcia liczą
się z najlepszej przyjaźni. Zniżki (i +5% u Henia) oraz prośby działają przy obecnych 4 / 6 kwiatkach — po spadku
czekają (fioletowa notka w sklepie i w księdze „…wróci przy 4 kwiatkach”). Po aktualizacji tydzień spokoju liczy się od
dnia pierwszego wczytania, więc nikt nie traci płatków od razu. Następny etap: P4b (nagrody za 8 i 10 kwiatków) — P4b-1 niżej.

**2026-12-07 — Sowia Farma, przyjaźnie P4b-1: odwiedziny na farmie** (nagroda za 8 kwiatków). Przy 8 kwiatkach
przychodzi list, a potem przyjaciel co tydzień, zawsze tego samego dnia, rano przychodzi na farmę i stoi na ścieżce
pod polem (w Sowiogrodzie go wtedy nie ma, sklep działa). Można z nim porozmawiać i dać prezent. Pomaga: Klementyna —
5 nasion, Pola — przegania gołębie, Bartek — naprawia płot, Flora — podlewa ogród, Ola — doniczki w domu, Bogna —
2 herbatki, kózki — 4 nowe grządki z trawy; Henio przysyła mewę (tego dnia +10% w porcie). Karta „Poranek” mówi, kto
przyszedł i co zrobił, księga — za ile dni następne odwiedziny. W festyn nikt nie przychodzi (dni gości tak ustawione,
że nikt przez to nie traci). Po spadku przyjaźni poniżej 8 kwiatków odwiedziny czekają. Goście to te same rysunki co
na ulicy. Następny etap: P4b-2 — wyjątkowe nagrody za 10 kwiatków (kózka-pomocnica, wózek Bartka i reszta).

**2026-12-08 — Sowia Farma, przyjaźnie P6: przyjaźnie w Sowiej Akademii, Rekordach, Galerii i „Jak grać?”.** Nowe
zadanie dnia „Daj prezent dwóm przyjaciołom w Sowiej Farmie”, osiągnięcia **Dusza towarzystwa** (3 przyjaciół
z 10 kwiatkami) i **Przyjaciółka całego miasteczka** (co najmniej 6 kwiatków u każdego z 12 mieszkańców) — pierwsze
osiągnięcia z rysowanymi ikonkami zamiast emoji (trzy kwiatki przyjaźni; domek z serduszkiem). W Rekordach Farmy —
„Przyjaciele (10 kwiatków)” i „Podarowane prezenty”; w Galerii dwa zdjęcia sów razem (Przytulone sóweczki — pierwszy
przyjaciel, Sąsiadki z dziupli — 30 prezentów; razem 71 zdjęć); w Sowiej Dziupli „Zawieszka z dzwoneczkami kózek”
(sufit, za pierwszy dzwoneczek — rysunek w etapie D5, do tego czasu „Wkrótce”); w „Jak grać?” Farmy 10. karta
„Przyjaciele i prezenty”. Przyjaźnie i prezenty sprzed aktualizacji też się liczą. Nowe grafiki w atlasie: 2176–2177
(ikonki osiągnięć). Następny etap: P7 — Sowie Drzewko.

**2026-12-21 — Rysowane ikonki zamiast emoji: plan zadania 6.12 i część I1 (Akademia, menu, demo, Dziupla).**
W kodzie było ok. 120 emoji w 23 plikach. Dorysowuję je w stylu Sowiego Świata (kontur #3b2f4a, pastele, biały błysk),
korzystając z gotowych zestawów (osiągnięcia, Butik, Farma), a nowe wspólne ikonki trafiają do jednego pliku
`shared/ui/world-icons.js`. Emoji w napisach z komunikatów (np. „+1 ⭐”) zamieniam na słowa albo usuwam, bo komunikat
to sam tekst. Kolejność (każda część: kod z testem → atlas osobnym commitem → pełny test → main):

- **I1 (zrobione):** Sowia Akademia, menu, demo i Dziupla — szczegóły niżej;
- **I2 (zrobione):** ekran hasła i wczytywania (`shared/password-gate.js`: sówka nad hasłem, „Hu-hu? To nie to
  hasło”, sówka „Wczytuję postęp…”, okno „Nowszy postęp”, oko „Pokaż hasło”) — decyzja z 2026-12-20 (A1a, A1j);
  szczegóły niżej;
- **I3 (zrobione):** Łącz i Hoduj — 16 pomieszczeń szklarni, 6 towarów Kramu ogrodnika, portfel liści i gwiazdek,
  Basen Humbaka, Kram, kłódka, kompost, Sowia doniczka, samouczek (największa część) — szczegóły niżej;
- **I4 (zrobione):** Sowie Ogrody (przyciski zdarzeń, ceny w drzewku), Sowie Trójki (📶 i 🎉 z napisów, serduszka na
  planszy), Sowa w Chmurach (☕ i 🌿 z napisów), Sowia Ucieczka (💤 przy humbaku) i „Jak grać?” Ucieczki — szczegóły
  niżej;
- **I5 (zrobione):** panel admina (sówka, worek i kózka nad hasłem, oko, stany próśb — dawniej klepsydra, ptaszek
  i krzyżyk z emoji) — szczegóły niżej;
- na końcu strażnik-test obejmie wszystkie gry (od I4 pilnuje całych folderów Ogrodów, Trójek, Chmur, Ucieczki
  i Torów oraz plików z I1–I3, od I5 także panelu admina i rejestru gier).

**Część I1 — co się zmieniło dla gracza:**

- **Osiągnięcia Sowiej Akademii:** wszystkie 37 mają teraz rysunek (22 dawne emoji zastąpione): mapa z gwiazdką,
  liście, kózka w podskoku, podmuchy wiatru, humbak z fontanną, różowy but do biegania, tory z metą w kratkę, piórko
  nad chmurką, roślina z łopatką, szklarnia, podwójna spirala hybryd, pad do gier, trzy gwiazdki na wstędze, gniazdo
  z pisklęciem, kiełek ze śladem łapki, tarcza z sowią twarzą, dwa domki z gwiazdką Rangi, kilof z kryształem, księżyc
  z ćmą, laska pasterska z kózką, amonit i biret. Kózki mają tę samą główkę co w Sowim Butiku.
- **Rekordy na kartach gier:** Sowie Trójki „Poziom 12 · 30 gwiazdek”, Farma „Dzień 34 · 12 500 Dziupaków” (dawniej ⭐
  i 🪙), z poprawną polską odmianą (1 gwiazdka, 3 gwiazdki, 12 gwiazdek).
- **Demo:** przycisk muzyki ma rysowany głośnik z falami, a wyciszony — z różowym krzyżykiem (dawniej 🔊 / 🔇).
- **Dziupla:** przy liczniku piórek jest rysowane piórko z Sowiego Butiku (dawniej 🪶); okienko „Sowi Bank: wpłynęło
  … Wypluffków!” bez 🎉.
- **Pauza po powrocie do gry:** „Witaj z powrotem!” (dawniej z 🦉).

Zapis gracza bez zmian (nic nowego w zapisie). Aplikacja w telefonie pobierze nowy plik ikonek przy następnym wejściu
(pamięć aplikacji `sowiegry-v25`). Test: `tests/unit/ikonki-swiata.test.mjs` (strażnik bez emoji, rysunki osiągnięć,
ikonki `worldIcon`) i sprawdzenie głośnika w teście dema. W atlasie (osobny commit): nowa grupa „Ikonki Sowiego
Świata (zamiast emoji)” z głośnikami (ID 2193–2194) i ikonki 22 osiągnięć (2195–2216). Atlas ma teraz **2123 grafiki**.

**Część I2 — ekran „Hasło sowy” (2026-12-21):** nad hasłem i przy „Wczytuję postęp…” jest teraz rysowana główka
Sówki (ta sama co Sówka w Sowim Butiku), a nie emoji 🦉. Komunikat „Hu-hu? To nie to hasło” i tytuł okna „Nowszy
postęp” kończą się małą rysowaną Sówką. Przycisk „Pokaż hasło” ma rysowane oczko z niebieską tęczówką; gdy hasło widać,
oczko się zamyka (lawendowa powieka z rzęsami, przycisk „Ukryj hasło”). Rysunki są w `shared/ui/world-icons.js`, a ekran
hasła ma ich kopie, bo ładuje się jako zwykły skrypt przed modułami (test pilnuje, żeby kopie były takie same). Zapis
gracza bez zmian. Testy: `tests/unit/ikonki-swiata.test.mjs` (kopie rysunków, ekran hasła bez emoji) i test ekranu hasła
na telefonie (`chmura.spec.js`: napis bez emoji, Sówki, oczko otwarte i zamknięte). W atlasie (osobny commit): Sówka
2217, oczko 2218 i oczko zamknięte 2219 w grupie „Ikonki Sowiego Świata (zamiast emoji)”. Atlas ma teraz
**2126 grafik**.

**Część I3 — Łącz i Hoduj (2026-12-21):** każde z 16 pomieszczeń szklarni ma teraz rysowaną ikonkę zamiast emoji
(doniczka z rośliną, lampa nad ziołami, konewka, skrzynka z kiełkami, dżdżownica, podwójna spirala, kózka z kokardką,
mikroskop, śpiący księżyc, Sówka z odznaką, palma, pszczółka, filiżanka mięty, teleskop, motyl, domek z ogródkiem na
dachu), a zamknięte pomieszczenia — rysowaną kłódkę. W Kramie ogrodnika towary też są narysowane (Sowia doniczka,
gwiazdka, kózki w czerwonej i fioletowej chustce, girlanda żaróweczek, dwa motylki), przy cenie stoi zielony listek, a
przycisk mówi „Kup za 200 liści”; na górze okna Kramu jest rysowany daszek straganu. W portfelu w rogu są rysowany
listek i złota gwiazdka, na przyciskach — Sowia doniczka z sowimi oczkami, skrzynka kompostu i humbak z fontanną. W
napisach zamiast emoji gwiazdki są słowa z poprawną odmianą („+1 gwiazdka”, „Odnów: Napraw półki — 2 gwiazdki”, „Masz 12
gwiazdek”), a nad kompostem w Pasiece unosi się „+1” z rysowaną gwiazdką. Zapis gracza bez zmian. Ikonki są w nowym
pliku `LaczIHoduj/icons.js` (ogólne — liść, gwiazdka, kłódka, humbak, Kram, Sowia doniczka, kompost — w
`shared/ui/world-icons.js`, przydadzą się w kolejnych grach). Testy: `ikonki-swiata.test.mjs` (pliki gry bez emoji,
każde pomieszczenie i towar z rysunkiem) i test Łącz i Hoduj na telefonie (ikonki w oknach, nowe napisy). W atlasie
(osobny commit): liść 2220, gwiazdka 2221, kłódka 2222, humbak 2223, daszek Kramu 2224, Sowia doniczka 2225 i kompost
2226 w grupie „Ikonki Sowiego Świata (zamiast emoji)”, a w dziale „Łącz i Hoduj” nowa grupa „Ikonki w oknach”:
16 pomieszczeń 7085–7100 i 4 towary Kramu 7101–7104. Atlas ma teraz **2153 grafiki**.

**Część I4 — Sowie Ogrody, Trójki, Chmury i Ucieczka (2026-12-21):** w Sowich Ogrodach przyciski wydarzeń mają
rysowane ikonki zamiast emoji: „Odrzuć” — lawendowy telefon ze znakiem zakazu, „Przegoń” — ciężarówka Amic
(cysterna jak w ogrodzie), „Złap kózkę!” — złota kózka z iskierką, „Zatoka Humbaka!” — humbak z fontanną. W drzewku
Prestiżu cena węzła to liczba z brązowym nasionkiem (czytnik ekranu mówi „Kup za 5 nasion”), a zamknięty węzeł ma
rysowaną kłódkę; nasionko stoi też przy „Nasiona:”. W Sowich Trójkach serduszka nad Sówką i nad pisklęciem są
rysowane (różowe z konturem i błyskiem), a napisy „Nowy rekord!” i „Sowi Bank jest offline…” są bez emoji. W Sowie
w Chmurach komunikaty „Balkon — chwila oddechu” i „Tęczowa monstera! Gorączka Monster — liście ×2” są bez emoji.
W Sowiej Ucieczce, gdy humbak odpoczywa po rejsie, przy Plusk-o-metrze widać rysowane literki „z z z”; tak samo
opisuje to „Jak grać?”. Zapis gracza bez zmian. Testy: strażnik w `ikonki-swiata.test.mjs` pilnuje teraz całych
folderów pięciu gier, sprawdza kolejność ikonek w przyciskach Ogrodów, odmianę „nasiono / nasiona / nasion”,
serduszka Trójek i literki snu; test Ogrodów na telefonie sprawdza ikonki przycisków i drzewka. W atlasie (osobny
commit): telefon wyciszony 2227, ciężarówka Amic 2228, złota kózka 2229, nasionko 2230 i literki snu 2231 w grupie
„Ikonki Sowiego Świata (zamiast emoji)”, a w dziale „Sowie Trójki” nowa grupa „Serduszko” (8032). Atlas ma teraz
**2159 grafik**.

**Część I5 — panel admina Sowiego Banku (2026-12-21):** nad tytułem „Sowi Bank” stoją teraz w rzędzie rysowane:
Sówka, puchata Wypluffka (ta sama co w Dziupli) i biała kózka (jak Kózka w Sowim Butiku) — dawniej emoji sowy, worka
i kozy. Przycisk pokazania hasła ma rysowane oczko (po stuknięciu zamknięte, przycisk robi się złoty, „Ukryj hasło”
— jak na ekranie „Hasło sowy”), a przy złym haśle napis „To nie to hasło” kończy się małą kózką. W liście
„Załatwione” stan prośby to kolorowa plakietka ze słowem: zielona „zatwierdzone”, różowa „odrzucone”. Przy okazji
z rejestru gier i listy dodatków Sówki (`shared/sowie-platform.js`) zniknęły nieużywane emoji. Od tej części w kodzie
gier nie ma już żadnego emoji (zostały tylko w komentarzach i dokumentacji) — punkt 6.12 skończony. Zapis gracza bez
zmian. Testy: strażnik w `ikonki-swiata.test.mjs` pilnuje teraz także folderu `Admin` i `shared/sowie-platform.js`,
a test panelu admina na telefonie sprawdza trzy rysunki nad tytułem, oczko, kózkę przy błędzie i plakietkę stanu.
W atlasie (osobny commit): biała kózka 2232 w grupie „Ikonki Sowiego Świata (zamiast emoji)”, a przy Sówce,
oczkach i Wypluffce dopisany panel Sowiego Banku. Atlas ma teraz **2160 grafik**.

**2026-12-21 — Kozi Tulipan z kozimi różkami (Twoja uwaga).** „Do Koziego Tulipana dorysuj kozie rogi w ostatniej
fazie rozwoju” i „W plonie koziego tulipana też mają być kozie rogi” — zrobione: zza płatków dojrzałego kwiatu i
bukietu-plonu wystają dwa kozie różki (te same co u innych kozich odmian). Wcześniejsze etapy bez zmian, więc do
2. etapu kozia odmiana dalej wygląda jak zwykły tulipan. Podgląd wysłałem Ci w rozmowie; w atlasie dopisany opis
wyglądu (karty etapów 3–4 i plonu Koziego Tulipana, te same ID 10840–10842).

**2026-12-21 — Kozie odmiany roślin gotowe (punkt 6.10, etap M3 z Analizy 14) — punkty 6.3 i 6.10 skończone.**
Według Twojej decyzji „Wstępnie przyjmuję wszystkie rekomendacje” (Analiza 14). **To niespodzianka** — README i teksty
w grze nic o tym nie mówią (opis tylko tutaj, w Analizie 14, w dokumentacji technicznej i w atlasie). Co działa:

- **6 nowych roślin:** Kozia rzodkiewka, Kozi tulipan, Kozia truskawka, Kozi słonecznik, Kozia dynia i Kozia kapusta.
  Każda wyrasta w około 10% siewów zwykłej rośliny (Kozi kalafior zostaje 20%). Los jest stały: ten sam siew na tej
  samej farmie daje zawsze ten sam wynik.
- **Do 2. etapu** wygląda i nazywa się jak zwykła roślina (także w opisie grządki i na liście „Tej nocy mróz…”).
  **Od 3. etapu** widać kózkę: najpierw śpi, gotowa mruga. „Wykop” oddaje nasiono zwykłej rośliny.
- **Jak zwykła roślina:** ta sama pora roku, czas wzrostu, odrastanie i „przetrwa zimę” — mróz traktuje ją tak samo.
  **Plon jest o 12% droższy** (32, 72, 39, 196, 392 i 235 Dziupaków). Nie ma jej w sklepie, w zamówieniach ani w hicie
  dnia. Każda odmiana to nowy gatunek w zielniku (Sowia Akademia).
- **Sekretne prezenty:** Klementyna i Bogna uwielbiają każdą kozią roślinę i każda ma własny dymek, np. „Ojej, kózka
  w kapuścianej chustce — zupełnie jak moja babcia!”.
- **Zapis:** nic nowego w zapisie (kozia roślina to po prostu inna roślina na grządce), nic nie ginie.

Rysunki pokazałem Ci najpierw na podglądzie; poprawiłem tylko różki Koziego słonecznika (były słabo widoczne na
żółtych płatkach — teraz są większe i ciemniejsze). Gracz-symulator (224 dni, średnia z 6 farm): zarobek o 0,4–2,6%
wyższy, zmarzniętych roślin 0. **Ceny innych rzeczy bez zmian.** Przy okazji symulator przed mrozem sprzedaje plony,
gdy plecak jest pełny (bez tego zostawiał rośliny na mróz). W atlasie są nowe grafiki: etapy 3–4 i plony 6 kozich
odmian (ID 10825–10842, z dopiskiem „Niespodzianka”). Atlas ma teraz **2099 grafik**. **Mrozy i kozie odmiany (punkty
6.3 i 6.10) są skończone.** Następne zadanie (punkt 6.14) to **6.9 — Sowie Trójki**, ale okazało się, że jest
zrobione już od 2026-12-01 (90 poziomów, tryb bez końca, ruchy za Wypluffki tylko do niego), więc dalej **6.12 —
rysowane ikonki SVG zamiast emoji**.

**2026-12-21 — Mrozy i Słomiany kapturek gotowe (punkt 6.3, etapy M1–M2 z Analizy 14).** Według Twojej decyzji
„Wstępnie przyjmuję wszystkie rekomendacje” (Analiza 14). Kapturek zrobiłem od razu razem z mrozem (M1 i M2 w jednym
etapie): list Wujka i przypomnienia mówią o nim od pierwszego dnia. Co działa:

- **List Wujka „Idą mrozy”:** rano 24. dnia jesieni (albo następnego ranka tej jesieni), w kopercie 2 Słomiane
  kapturki.
- **Mróz:** w noc po pierwszym dniu zimy na polu i w ogrodzie marzną rośliny poza swoją porą roku, także dojrzałe.
  Przetrwają rośliny zimujące (płatek śniegu przy nasionach w sklepie i w plecaku), rośliny zimowe, rośliny za
  Wypluffki i rośliny pod kapturkiem. W szklarni, w domu i w Zagrodzie mrozu nie ma. Resztki zmarzniętych roślin idą
  do kompostownika (gdy stoi).
- **Słomiany kapturek:** w Kozim Sklepiku jesienią i zimą (15 Dziupaków, grupa „Na mróz”), po liście. Bierze się go
  na pasek i stuka roślinę. Roślina przesypia pod nim zimę, a 1. dnia wiosny kapturek spada.
- **Przypomnienia:** prognoza pogody od 22. dnia jesieni, karta „Poranek” od 26. dnia jesieni i 1. dnia zimy,
  opis rośliny, okno „Kończysz dzień?” przed mroźną nocą; rano karta „Poranek” mówi, co zmarzło.
- **Łagodny start:** mróz przychodzi dopiero w zimie co najmniej 3 dni po liście. Kto po aktualizacji jest już
  w zimie albo w ostatnich dniach jesieni, tę zimę ma po staremu. **Tryb Przytulny** wyłącza mrozy całkiem.
- **Zapis:** nowe pole tylko dopisane, nic nie ginie.

Dwie drobne zmiany względem Analizy 14: kapturki mają w sklepie i w plecaku własną grupę „Na mróz” (zamiast razem
z nawozami — łatwiej znaleźć), a zdjęty wiosną kapturek po prostu znika. Gracz-symulator (224 dni) przed mrozem
wykopuje zagrożone rośliny: zarobek bez zmian (z Lasem nawet o 1% wyżej), zmarzniętych roślin 0. **Ceny bez zmian.**
W atlasie są nowe grafiki: kapturek na grządce i w śniegu (ID 11108–11109), ikona kapturka w plecaku (11627),
ikonki „Mróz w nocy” i „Słomiany kapturek” na karcie „Poranek” (11628–11629). Atlas ma teraz **2081 grafik**.
Jak grać: `SowiaFarma/docs/README.md`, punkt „Mróz” w rozdziale „Uprawy”. Następny etap: **M3 — kozie odmiany**
(najpierw podgląd rysunków dla Ciebie).

**2026-12-21 — Las za farmą: etap L6 i atlas gotowe — cały Las skończony (punkt 6.4).** Według Twojej decyzji
„Zgoda na rekomendacje” (Analiza 13). Co działa:

- **Leśne przysmaki w Kuchni:** nowa grupa 5 przepisów z runa. Trzy przysyła Wujek Roman w listach po odzyskaniu
  polan (Jagodzianki, Pesto z czosnku niedźwiedziego, Herbatka z dzikiej róży), dwa są w sklepach, gdy Las jest
  otwarty (Konfitura z poziomek u Flory, Ciasteczka orzechowe u Klementyny). Każde daje jeden bonus na wyprawę.
- **Prezenty z Lasu:** Flora uwielbia gałązkę jemioły, Pola — maliny leśne, Bartek — orzechy laskowe, a Ola —
  Herbatkę z dzikiej róży.
- **Sowia Akademia:** zadanie dnia „Zbierz 8 rzeczy w Lesie za farmą” i trzy osiągnięcia z rysowanymi ikonkami:
  **Leśna zbieraczka** (300 rzeczy z runa), **Cisza w Lesie** (100 przegonionych chochlików) i **Album ciem**
  (wszystkie 12 ciem). Osiągnięć jest teraz 37.
- **Rekordy Farmy:** zebrane runo, przegonione chochliki, ćmy w Albumie ciem i znalezione trufle.
- **„Jak grać?”:** 15. karta Farmy „Las za farmą”, ze wskazówką o Trybie Przytulnym.
- **Mapa:** szósty przycisk „Las za farmą”. Przed listem Wujka mówi, że Wujek napisze; potem przenosi Sówkę do furtki
  w Lesie.
- **Zapis:** nowe pola są tylko dopisane, nic nie ginie. Runo, chochliki i ćmy sprzed aktualizacji liczą się od razu
  w Rekordach i osiągnięciach.

**Balans — do Twojej oceny (bez pytania, gra działa i tak).** Gracz-symulator (224 dni, 8 farm) pokazał, że Las daje
w pierwszych 8 tygodniach 5–9% przychodu farmy, a potem 1–3%. W 1.–2. tygodniu to dużo więcej, bo farma dopiero
rusza (około 45 Dziupaków dziennie z Lasu). Trufle to latem i jesienią około 35–55% przychodu z Lasu. Dzięki Lasowi
pierwsze ulepszenia przychodzą wcześniej: lepsza konewka i telewizor 16. dnia zamiast 20., pole 6 × 4 19. dnia
zamiast 26., pełne pole 82. dnia zamiast 85. — czyli bliżej celów z Analizy 9 (konewka 8.–12., telewizor 10.–15.,
pełne pole 60.–80. dnia). **Ceny zostawiłem bez zmian** — Las to miły dodatek, a nie obowiązek. Jeśli początek gry
wyda Ci się za szybki, mogę obniżyć ceny runa — wystarczy polecenie.

W atlasie są nowe grafiki: 5 leśnych przysmaków (ID 15045–15049) i ikonki osiągnięć Leśna zbieraczka, Cisza w Lesie
i Album ciem (2190–2192); ikonka Lasu z karty „Poranek” (11625) jest też na mapie. Atlas ma teraz **2076 grafik**.
Jak grać: `SowiaFarma/docs/README.md`, rozdział „Las za farmą”. **Las za farmą (punkt 6.4) jest skończony.** Następne
zadanie (punkt 6.14): **6.3 — mrozy i rośliny sezonowe razem z 6.10 — kozie odmiany**.

**2026-12-21 — Las za farmą: etap L5 gotowy — Ćmia latarenka i Album ciem (punkt 6.4).** Według Twojej decyzji
„Zgoda na rekomendacje” (Analiza 13). Co działa:

- **Latarenka:** na górze Ćmiej polanki rośnie gałąź. Stuknięcie wiesza na niej latarenkę (raz dziennie, wisi do
  rana). Wieczorem wokół latarenki krążą dwie małe ćmy.
- **Ćmy rano:** po nocy z latarenką karta „Poranek” pokazuje 1–3 ćmy z rysunkami. Nowe mają naklejkę „Nowa
  w albumie!” i dają po 20 Dziupaków.
- **Album ciem:** 12 ciem. Część przylatuje tylko w swojej porze roku, Mgiełka tylko w mgłę, Brokatowa po deszczu,
  Festynowa w noc po festynie, a Kawowa i Księżycowa Mała zdarzają się rzadko. Nieznane ćmy są szarymi cieniami
  z podpowiedzią, kiedy przylatują. Album otwiera się z gałęzi (gdy latarenka już wisi), z karty „Poranek” i z plecaka.
- **Nagroda:** za cały album ozdoba domu **Lampka z ćmami** (Przytulność 3, jak Lampa-dynia). Jeśli w domu nie ma
  jeszcze lampy, zapala się od razu. W Przytulnym Gniazdku ma podpis „Nagroda z Lasu za farmą”.
- **Zapis:** nowe pola są tylko dopisane. Gdyby po wczytaniu pełnego albumu lampki brakowało, sama wraca do
  posiadanych ozdób.

Rysunki ciem wysłałem Ci wcześniej do podglądu (bez czekania na odpowiedź). Potem sam poprawiłem czułki i puszyste
kołnierzyki, zdjąłem frędzle z Poduszkowej i Kocykowej (wyglądały jak dodatkowe czułki i pazurki) i powiększyłem
gałąź w Lesie. Poprawki możesz zgłosić po numerze ID.
W atlasie są nowe grafiki: Ćmia polanka wieczorem z latarenką, 12 ciem i szara sylwetka, gałąź pusta, z latarenką
i wieczorem (ID 16529–16545), Lampka z ćmami (12549) i ikonka ćmy na karcie „Poranek” (11626). Atlas ma teraz
**2068 grafik**. Jak grać: `SowiaFarma/docs/README.md`, rozdział „Las za farmą”. Następny etap: **L6** — leśne
przepisy w Kuchni, prezenty z runa, Las w Sowiej Akademii, Rekordach i „Jak grać?”.

**2026-12-20 — Las za farmą: etapy L1–L4 i atlas gotowe (punkt 6.4).** Według Twojej decyzji „Zgoda na rekomendacje”
(Analiza 13). Las jest spokojny, bez walki, i ma cztery polany połączone ścieżką: Polana przy bramie (z wejściem do
kopalni), Grzybowy zagajnik, Dziczy zakątek i Ćmia polanka. Co działa:

- **Wejście:** rano 3. dnia przychodzi list od Wujka Romana „Las za bramą”. Od wtedy brama w płocie prowadzi do Lasu,
  a furtka „Na farmę” na dole — z powrotem. Wcześniej brama mówi tylko, że Wujek napisze. Z Przedsionka kopalni
  wychodzi się teraz do Lasu (przycisk „Do Lasu”).
- **Runo:** co rano na odzyskanych polanach leżą leśne skarby, inne w każdej porze roku (np. wiosną smardze, jesienią
  grzyby i żołędzie). Zbiera się stuknięciem albo przeciągnięciem palca; sprzedaje się je Florze w Kwiaciarni.
- **Chochliki Pracu Pracu:** Mail, Telefon, Dymek („Masz chwilkę?”), Kalendarz i Tabelka. Stuknięty chochlik ucieka
  z wymówką po „Hu-hu! Jestem na urlopie!”. Na ścieżce do kolejnej polany leży stos maili „PILNE!!!”: trzeba przegonić
  strażników i stuknąć stos 3 razy — mgiełka znika i polana jest Twoja na zawsze. Cały Las odzyskuje się w około
  tydzień.
- **Dziki:** 3 żołędzie w korytku w Dziczym zakątku i tej nocy dziki nie ryją na farmie, a rano może być trufla.
- **Zabłąkana kózka:** raz na porę roku kózka Klementyny chowa się w trzęsącym się krzaku.
- **Tryb Przytulny:** w Lesie nie ma chochlików ani stosów — polany otwierają się same, jedna co rano.
- **Zapis:** nowe pola Lasu są tylko dopisane, stare zapisy wczytują się bez zmian.

Rysunki chochlików wysłałem Ci do podglądu (bez czekania na odpowiedź — możesz zgłosić poprawki po numerze ID).
W atlasie jest nowy dział **„Las za farmą”** (ID 16500–16528: scena Lasu, 10 rysunków chochlików, obiekty: wejście do
kopalni, furtka, krzaki, legowisko i korytko dzików, stos maili, mgiełka), a do tego runo leśne i ikonka Lasu na karcie
„Poranek” (ID 11616–11625). Atlas ma teraz **2049 grafik**. Jak grać: `SowiaFarma/docs/README.md`, rozdział „Las za
farmą”. Następny etap: **L5 — latarenka dla ciem i album ciem** (najpierw podgląd rysunków ciem dla Ciebie), potem
**L6** — leśne przepisy, prezenty, Las w Sowiej Akademii, Rekordach i „Jak grać?”.

**2026-12-20 — Poprawka Kuźni Kozy Bogny na ulicy.** Twoja uwaga: „Popraw też budynek kuźni. Komin rysuje się poza
dachem. Jest za wysoko. Dym też jest źle ustawiony względem komina.” Komin stoi teraz na prawej połaci dachu (dół
chowa się pod dachem, wierzch jest tuż nad szczytem i ma daszek), a dymek leci ze środka jego wierzchu, w górę i lekko
w prawo. Zamknięta Kuźnia (przed otwarciem kopalni) ma wygaszone palenisko, więc z komina nie leci dym. W atlasie: ID
12014 i 12016.

**2026-12-20 — Klasa premium za Wypluffki (punkt 6.11) była już zrobiona.** Sprawdziłem przed pracą: Twoja prośba
N4t („klasa postaci premium za Wypluffki, do użycia na jedną wyprawę”) działa od 3 grudnia 2026. W grze są wszystkie
trzy klasy premium z Analizy 9: Sowa-Astronautka, Sowa-Piratka i Sowa-Ogrodniczka-Ninja. Wyprawy nimi kupuje się
w Sowim Butiku, a każde zejście w dół zużywa jedną. W kolejności zadań (punkt 6.14) pomyłkowo zapisałem to jako
niezrobione — poprawiłem tabelę i `UWAGI_WLASCICIELA.md` (N4t). Jeśli chcesz **czwartą** klasę premium, napisz —
przygotuję propozycje. Następne zadanie: **6.4 — Las za farmą** (Analiza 13, etapy L1–L6).

**2026-12-20 — Bronie na wyprawę za Dziupaki gotowe (punkt 6.13).** Twoja decyzja: „Bronie akceptuję w ciemno.
Najwyżej potem będziemy modyfikować.” — więc bez obrazka do akceptacji, od razu w grze. W **Kuźni Kozy Bogny** jest
nowa półka **„Bronie na wyprawę”**. Pojawia się, gdy wykujesz u Bogny pierwszą broń; wcześniej jest tylko notka.
Każda klasa ma swoją broń:

| Klasa                  | Broń                       | Jak trafia                                                   |
| ---------------------- | -------------------------- | ------------------------------------------------------------ |
| Wojowniczka            | Wałek do ciasta Klementyny | zamach łukiem — dostają też ćmy tuż obok celu, przed Sówką   |
| Czarodziejka           | Różdżka-bańkownica         | bańka pęka i pianą ochlapuje najbliższą ćmę                  |
| Poszukiwaczka skarbów  | Sznurek od prania          | smaga cel i najbliższą ćmę obok, obie przyciąga bliżej Sówki |
| Sowa-Astronautka       | Pistolet na brokat         | kulka brokatu wybucha małym kółkiem wokół celu               |
| Sowa-Piratka           | Armatka na popcorn         | kula w cel, dwa ziarenka w dwie najbliższe ćmy               |
| Sowa-Ogrodniczka-Ninja | Shuriken z liścia Monstery | liść leci dalej do najbliższej ćmy; bez niej wraca do Sówki  |

- Paczka to **40 użyć za 200 Dziupaków**. „Dokup” dolicza kolejne 40, najwięcej 400 użyć jednej broni.
- Jedno użycie to jeden cios albo strzał. Przy 3 użyciach gra przypomni. Po ostatnim broń żegna się żartem (np.
  „Wałek wrócił do Klementyny — akurat na pieczenie.”), a Sówka bierze swoją najlepszą zwykłą broń.
- Broń jest o 20–30% mocniejsza od Twojej najlepszej broni z Kuźni, ale wyraźnie słabsza od Kapcia i Packi za
  Wypluffki.
- Bronie klas premium Bogna sprzeda, gdy masz wyprawy tą klasą z Sowiego Butiku.
- Liczby ustawiłem symulatorem: 40 użyć to mniej więcej pół wyprawy, a 200 Dziupaków to tyle, ile przynosi jedna
  wyprawa. Proponowałem 25 użyć, ale to tylko ⅓ wyprawy, więc dałem 40.
- Zapis: nowe pole z licznikami użyć jest tylko dopisane — stare zapisy wczytują się bez zmian.

Rysunki broni, pocisków (bańka, brokat, popcorn, liść) i zamachu (łuk, sznurek z klamerkami) są w stylu Sowiego
Świata i są w atlasie: bronie — ID 14060–14065, pociski — 13133–13138, zamach Wałkiem i Sznurkiem — 13139–13140
(razem 2010 grafik). Jak grać: `SowiaFarma/docs/README.md` (Kuźnia i „Bronie na wyprawę za
Dziupaki”). Następne zadanie (punkt 6.14): **6.11 — klasa premium za Wypluffki** (okazało się już zrobione — wpis
wyżej), więc **6.4 — Las za farmą**.

**2026-12-20 — Kopia zapasowa w panelu admina gotowa (W10, punkt 6.2).** W Sowim Banku
(**https://cutelittlegoat.github.io/SowieGry/Admin/**) na dole jest nowa karta **Kopia zapasowa**:

- **„Pobierz kopię zapasową”** pokazuje podsumowanie (data, liczba dokumentów, gry, saldo, poziom Akademii) i zapisuje
  wszystkie dane SowieGry w jednym pliku. W pliku jest profil, gry z historią wyników i Wypluffki z prośbami
  i historią, 1:1 z datami.
- **„Przywróć z pliku”**:
  1. Panel sprawdza plik. Zły, obcy albo ręcznie zmieniony plik jest odrzucany z wyjaśnieniem.
  2. Pokazuje, co się zmieni.
  3. Pyta „Przywrócić? Obecne dane zostaną zastąpione”.
  4. **Najpierw pobiera plik z kopią obecnego stanu**, dopiero potem zapisuje dane z kopii. Dokumenty, których
     w kopii nie ma, usuwa. Na koniec sam sprawdza, czy baza zgadza się z plikiem 1:1.
- Otwarta w tym czasie gra nic nie zapisuje, a potem sama się przeładowuje z przywróconymi danymi.
- Plik ma ten sam format co dotychczasowy skrypt kopii, więc oba rodzaje kopii są wymienne.
- Reguły Firestore bez zmian, bez nowych uprawnień.
- Testy na emulatorze: kopia → zmiany → przywrócenie 1:1, odrzucenie złych plików, przeładowanie otwartej gry.

Instrukcja: `Admin/docs/README.md`, rozdział „Kopia zapasowa i przywracanie”. Następne zadanie (punkt 6.14):
**6.13 — bronie premium za Dziupaki**, najpierw obrazek broni do Twojej akceptacji.

**2026-12-20 — Twoja decyzja: „Zgoda na rekomendacje”** (Analiza 13 i punkt 6.14; `UWAGI_WLASCICIELA.md` — N15).
Las za farmą — wszystkie 8 decyzji według moich rekomendacji (spokojny Las, otwarcie 3. dnia, brama do Lasu z wejściem
do kopalni na polanie, chochliki tylko w Lesie, trufle i noc bez dzików, album ciem, zabłąkana kózka, leśne
przepisy). Kolejność zadań przyjęta — zaczynam od pierwszego: **kopia zapasowa i przywracanie w panelu admina (W10,
punkt 6.2)**.

**2026-12-20 — Analiza 13 „Las za farmą” gotowa i propozycja kolejności zadań** (Twoje polecenie N13, punkt 8:
„Po audycie kodu zrób nową analizę jak wykorzystać te miejsce.”). W `ANALIZA_13_Farma_Las.md` proponuję **spokojny
Las bez walki** tuż za bramą (wejście do kopalni stoi na pierwszej polanie): codzienne runo leśne według pór roku,
chochliki Pracu Pracu przeganiane huknięciem (odzyskuje się nimi kolejne polany), Dziczy zakątek z truflami, Ćmią
latarenkę z albumem ciem i zabłąkaną kózkę; do tego leśne przepisy, prezenty i Akademia. Na końcu analizy jest
**8 pytań do Ciebie** z moimi rekomendacjami. W punkcie 6.14 — **proponowana kolejność dalszych zadań** (kopia
zapasowa → bronie premium → klasa premium → Las → mrozy z kozimi odmianami → Sowie Trójki → ikonki SVG). Nic z tego
nie zaczynam bez Twojego polecenia.

**2026-12-20 — Audyt kodu A1 skończony** (Twoje polecenie N13: „Zgodnie z rekomendacją zrób audyt kodu.”).
Przejrzałem wszystkie pliki — wspólne części, strony główne, siedem gier, panel admina, Laboratorium, skrypty, atlas
i testy. Każdy plik ma na początku opis, do czego służy i z czym się łączy, a przy funkcjach są komentarze po polsku
(ponad 1600 nowych). Usunąłem martwy kod i powtórzenia — tylko tam, gdzie wyszukiwanie i testy potwierdziły, że nic
z nich nie korzysta. **Gry działają tak samo i nic nie zginęło z zapisu.** Przy okazji poprawione trzy błędy (z
testami): animacje silnika, stary dopisek „(wkrótce)” w Butiku i Przytulność w Farmie (po Twojej decyzji — licznik
w Przytulnym Gniazdku). Nowy test pilnuje, żeby każdy nowy plik też miał opis. Raport i sprawy do Twojej decyzji
(głównie emoji do zamiany na rysowane ikonki w zadaniu 6.12): punkt 6.8. Dalej — według Twojej kolejności — analiza
„Las za farmą” (punkt 6.4).

**2026-12-15 — Twoje decyzje: co dalej** (odpowiedź na „A co jest jeszcze do zrobienia?”, w
`UWAGI_WLASCICIELA.md` — N13). Kolejność: (1) **audyt kodu** (A1) — teraz, w nowym oknie rozmowy, bez zmian w działaniu
gier; (2) po audycie **nowa analiza Lasu za farmą** (punkt 6.4); (3) potem zadania, które „będziemy robić”:
aktualizacja Sowich Trójek (N3a, N3b), więcej kozich odmian roślin (N4s), klasa premium za Wypluffki (N4t), kopia
zapasowa w panelu admina (W10, punkt 6.2) i rysowane ikonki SVG zamiast emoji w pozostałych grach — kolejność
zaproponuję po audycie; (4) **mrozy i rośliny sezonowe** (punkt 6.3) — zgoda, przy czym rośliny za Wypluffki są
całoroczne. Pozostałe: **stare dane w dawnym projekcie Firebase** (`rpg-dataslate-relay`) — nigdy ich nie ruszam,
usuniesz je sam; decyzje etapu 4 (Analizy 10 i 11) — wstępnie przyjęte według rekomendacji, poprawki dopiszesz;
**Farmy nie będzie w wersji demo**; wersję Playwrighta zostawiłeś mnie — zostaje obecna (punkt 6.6).

**2026-12-15 — Sowia Farma, etap 4: Pralnia pod Bąbelkiem gotowa (PR1–PR7) — etap 4 skończony.** Od 2. Rangi
Miasteczka i 40. dnia Wujek Roman pisze list o starej pralni na ulicy Sowiogrodu (między Kuźnią a Placem wędrowców),
a Puchacz Bartek odnawia ją w Stolarni (4000 Dziupaków i 20 kwiatów). Co rano mieszkańcy i goście zostawiają na
ladzie **kosze z praniem** (termin 1–3 dni, czasem życzenie: prasowanie, zapach kwiatu, cerowanie). Przycisk „Dalej”
prowadzi kosz krok po kroku: sortowanie do trzech koszyków (białe, kolorowe, delikatne — z zabawnym dymkiem przy
pomyłce), pranie w balii albo pralce, suszenie na sznurku na podwórku albo w suszarce, prasowanie (przeciąganie
żelazka) i wydanie — zapłata w Dziupakach, gwiazdki, płatki przyjaźni i serduszka Rangi. W wietrzny dzień wiatr może
porwać skarpetkę — trzeba ją złapać na podwórku. Ulepszenia: pralki (Szybka, Bąbelkowa, Tęczowa — nie farbuje), druga
i trzecia pralka, Suszarka bębnowa i Szafa suszarnicza, maszyna do szycia (Warsztat Pójdźki), większa lada, szyld
z bąbelkiem (+1 kosz dziennie) i Dłuższy sznurek (Stolarnia), żelazko parowe i magiel (Kuźnia Bogny), a do tego trzy
**sowy-roboty** od Poli (Trybik, Zębatka, Śrubka) — rano trzeba je nakręcić, czasem się zacinają. Twoje uwagi
z 15 grudnia: między sklepem a podwórkiem stoi **ściana z drzwiami tarasowymi**, **Dłuższy sznurek** kupisz za
Dziupaki w Stolarni (3 → 4 → 5 koszy), **Drugi sznurek** za Wypluffki w Sowim Butiku, a w deszcz, burzę i śnieg pranie
na sznurku **nie schnie** (nad podwórkiem pada — przełóż je do suszarki albo poczekaj na pogodę). Na koniec (PR7):
dzień po festynie gospodarz festynu przynosi **Wielkie pranie** (8 obrusów, termin 2 dni, zapłata podwójna), gotowe
kosze może zawieźć klientom **wózek Bartka** (przy 10 kwiatkach przyjaźni), a pralnia ma własne odgłosy (bąbelki,
bęben, para, tykanie robota, „fiu” porwanej skarpetki). W Sowiej Akademii — zadanie dnia „Wypierz 2 kosze”
i osiągnięcia **Pralnia pod Bąbelkiem** (50 koszy) i **Bąbelkowa mistrzyni** (25 koszy na trzy gwiazdki); w Rekordach
— wyprane kosze i najwięcej koszy w jeden dzień; w „Jak grać?” — 14. karta. Balans (symulator): pralnia otwiera się
ok. 80. dnia i w drugim roku daje ok. 20–25% przychodu farmy. Atlas: nowy dział „Sowia Farma — Pralnia pod Bąbelkiem”
(16000–16073: fasada, wnętrze na trzech etapach rozbudowy, drzwi tarasowe, podwórko w słońcu, deszczu i śniegu, rzeczy
do prania, kosze, urządzenia, sowy-roboty, minigra prasowania, ikony urządzeń i ikonki), ikonka Drugiego sznurka 2187,
ikonki osiągnięć 2188–2189; razem 1996 grafik (bez zamkniętej fasady „Wkrótce otwarcie”). Dalej czekam na Twoje
polecenie (lista „na później” — punkt 6).

**2026-12-14 — Sowia Farma, etap 4: Zagroda gotowa (Z1–Z4).** Gdy w domu jest Kuchnia, Puchacz Bartek buduje
w Stolarni **Zagrodę** w prawym dolnym rogu farmy (wcześniej stoją tam paliki i tabliczka „Tu będzie zagroda”). Trzy
poziomy: płotek (4 miejsca), **korytko** — samo podlewa (8), **ciepła wiata** — roślinki rosną także zimą (12).
Sadzonki **roślinek-zwierzątek** są u Klementyny: Mlecz-krówka (mleko), Kurkowy krzaczek (jajka), Boczkowiec
(boczek), Wełnianka-owieczka (serek owczy i czasem kłębek wełny), a w akwarium-stawie Kaczeńczyk (kacze jajo).
Sadzi się je raz, składnik odrasta co kilka dni; roślinkę można raz dziennie **pogłaskać** (serduszko, częściej lepsza
jakość), a tabliczka „Zagroda” ma „Pogłaszcz wszystkie”. Roślinki-zwierzątka nie mają kozich odmian. W sklepach jest
13 przepisów na **dania z Zagrody** z dwoma bonusami w Koszyku na drogę, a kózki z tablicy przy 4 kwiatkach przyjaźni
przysyłają swoje **rodzinne przepisy**. Składniki z Zagrody to ulubione prezenty kilku mieszkańców. W Sowiej Akademii
— zadanie dnia „Pogłaszcz 3 roślinki” i osiągnięcia **Zagroda w komplecie** i **Sto jajek**; w Rekordach — składniki
z Zagrody i pogłaskane roślinki; w „Jak grać?” — 13. karta. Balans (symulator): pełna Zagroda daje 4–8% przychodu
farmy i zwraca się po ok. 200 dniach — to dodatek do kuchni, nie sposób na Dziupaki (ceny bez zmian). Atlas: nowy dział
„Sowia Farma — Zagroda” (15500–15543), dania z Zagrody 15032–15044, ikonki osiągnięć 2185–2186; razem 1919 grafik.
Następna część etapu 4: **Pralnia pod Bąbelkiem** (PR1–PR7).

**2026-12-14 — Sowia Farma, etap 4: Kuchnia gotowa (KU1–KU5).** Z trzecią rozbudową domu w Stolarni dostajesz
**Kuchnię**, a rano list od Wujka Romana z Zeszytem z przepisami (Zupa jarzynowa, Sałatka wiosenna). Stuknięcie
kuchenki (albo stołu, albo piekarnika) otwiera okno „Kuchnia”: karty przepisów ze znaczkami składników, „Gotuj”, „×5”,
„Ile się da”, przełącznik „Najlepsze składniki” i Książka kucharska (wszystkie 28 przepisów — też te nieznane,
z podpowiedzią, u kogo je kupić). Składniki idą z plecaka, a czego brak — ze skrzyni; jakość dania to średnia jakości
plonów. Mąka i cukier — w Kozim Sklepiku; nowe przepisy — w sklepach mieszkańców i na kramach gości; **piekarnik**
(Warsztat Pójdźki) pozwala piec, **miedziane garnki** (Kuźnia Bogny) podnoszą jakość. Dania sprzedasz Heniowi, dasz
w prezencie (niektórzy mają ulubione), a w Przedsionku kopalni weźmiesz jedno w **„Koszyku na drogę”** — Sówka zje je
przy zejściu i ma mały bonus do końca wyprawy (9 rodzajów: serduszko, szybkość, siła, odnowienie, skrzynki, łupy,
sowie oczy, bogata żyła, odpoczynek; ikonka dania na dolnym pasku walki). Od 3. Rangi na tablicy ogłoszeń bywa
**zamówienie na danie**, przyjaciele proszą czasem o swoje **ulubione danie**, ostatnie zadanie Wujka to „Ugotuj
pierwsze danie”, a w Sowiej Akademii jest zadanie dnia „Ugotuj 3 dania” i osiągnięcia **Kucharka** (10 różnych dań)
i **Szefowa kuchni** (25) z rysowanymi ikonkami; w Rekordach — ugotowane i różne dania; w „Jak grać?” — 12. karta.
Balans: symulator kopalni — danie ★★★ pomaga o 0–1 poziom (odpoczynek osłabiony z „co 2 poziomy” na „co 5”);
symulator ekonomii — kuchnia daje +1–3% zarobku (mniej niż szacowane +5–7%, ceny bez zmian; kuchnia nie przebija
farmy). Atlas: nowy dział „Sowia Farma — kuchnia” (15000–15031: 28 dań, mąka, cukier, piekarnik, garnki) i ikonki
osiągnięć 2183–2184; razem 1861 grafik. Następna część etapu 4: **Zagroda** (Z1–Z4).

**2026-12-14 — Sowia Farma: pełny plan etapu 4 (Analizy 10 i 11).** Szkice zamieniłem w pełne analizy:
[`ANALIZA_10_Farma_Pralnia_i_kuchnia.md`](ANALIZA_10_Farma_Pralnia_i_kuchnia.md) (Kuchnia i Pralnia pod Bąbelkiem)
i [`ANALIZA_11_Farma_Zagroda.md`](ANALIZA_11_Farma_Zagroda.md) (Zagroda z roślinami-zwierzątkami). Kolejność:
**Kuchnia (KU1–KU5) → Zagroda (Z1–Z4) → Pralnia (PR1–PR7)**, atlas po każdej części. **Kuchnia** — kuchenka w pokoju
Kuchnia, przepisy kupowane u mieszkańców i na kramach gości (28, na start 2 od Wujka Romana), gotowanie od razu,
jakość dania z jakości plonów, mąka i cukier u Klementyny, sprzedaż u Henia, dania jako prezenty, a w Przedsionku
„Koszyk na drogę” — jedno danie na wyprawę, bonus do jej końca (mniejszy niż Iskierki). **Zagroda** — w prawym dolnym
rogu farmy, 3 poziomy w Stolarni, Mlecz-krówka, Kurkowy krzaczek, Boczkowiec, Wełnianka-owieczka i Kaczeńczyk
w stawie (bez kozich odmian), pogłaskanie dla lepszej jakości, 13 przepisów z dwoma efektami. **Pralnia** — nowy
budynek na ulicy między Kuźnią a Placem wędrowców, kosze z praniem od mieszkańców i gości, sortowanie, pralki,
sznurek zależny od pogody, prasowanie, życzenia i gwiazdki, ulepszenia i trzy sowy-roboty (Trybik, Zębatka,
Śrubka). Balans sprawdzony symulatorem: pralnia ok. 15–25% zarobku farmy, kuchnia +5–7%. Decyzje (16 + 10) przyjąłem
według rekomendacji i od razu zaczynam KU1 — zmienisz którąś, poprawię.

**2026-12-13 — Atlas grafik: koniec paczki roślin.** W atlasie są wszystkie nowe rysunki paczki: 39 roślin (etapy,
nasiona, plony — numery nadane razem z etapami R3–R6), szklarnie 10 × 10 i 12 × 10, a teraz także efekty roślin
niezwykłych (świecenie wieczorem, iskierki, nasionka-sówki) 10816–10824, farma z polem 18 × 10 (10035), tabliczka
„Powiększ” (11107) i ikonki osiągnięć Zielnik, Pełny zielnik i Wielki zielnik (2180–2182). Razem 1827 grafik.

**2026-12-13 — Sowia Farma, R7: nowe rośliny w całym Sowim Świecie.** Mieszkańcy polubili nowe rośliny: Henio —
Humbaczą tykwę, Lilię humbaczkę i Melona (oraz wszystkie owoce i egzotyczne), Ola — Sowie oczka, Flora — Szronową różę
i Świetlikowy dzwonek, Bogna — Księżycową dynię (i aloes na oparzenia w kuźni), Klementyna — Kozirożka, Pola —
Lampionowiec, Bartek — Drzewko szczęścia, kózki Tarcza i Turbo — Tęczową marchew i Gwiezdną fasolę; każda z 39 nowych
roślin komuś smakuje. Sowia Akademia: osiągnięcia **Zielnik** (30 gatunków), **Pełny zielnik** (60) i **Wielki
zielnik** (90) z rysowanymi ikonkami (księga z listkiem i 1–3 gwiazdkami); razem 28 osiągnięć. „Jak grać?” Farmy — 11. karta „Większa farma i rośliny niezwykłe”. Symulator: tempo gry bez zmian (Dziupaki po 224 dniach jak przed
paczką, więcej gatunków, pełne pole wcześniej); cztery rośliny R6 trochę tańsze w skupie (Tęczowa marchew 200,
Świetlikowy dzwonek 260, Sowi puchowiec 190, Sowie oczka 225), żeby nie przebijały roślin o wyższej Randze. Następny
krok: atlas grafik całej paczki (rośliny, tabliczki, poświata, ikonki „Zielnika”).

**2026-12-13 — Sowia Farma, R6: 12 roślin niezwykłych i fantazyjnych.** Świecą (wieczorem, w deszcz i burzę, a w
szklarni zawsze): **Świetlikowy dzwonek** (w dzwonkach siedzą świetliki), **Gwiezdna fasola** (strąki-gwiazdki),
**Księżycowa dynia** (srebrzysta z sierpem księżyca), **Sowie oczka** (spomiędzy liści mrugają sowie oczka),
**Lampionowiec** (owoce-lampiony) i **Lilia humbaczka** (z lilii wynurza się ogon humbaka). Migoczą: **Tęczowa
marchew** i **Szronowa róża**. **Sowi puchowiec** — dmuchawiec z buźką sówki, przy zbiorze odlatują nasionka-sówki.
**Chmurkowiec** — w deszczowy dzień częściej daje plon ★★. Fantazyjne: **Kozirożek** (strąki jak kozie rogi, na
czubku mruga kózka) i **Humbacza tykwa** (tykwa-humbak z fontanną). Odblokowanie Rangą 3–4 (szklarniowe — poziomem
szklarni, Lilia — akwarium), a wcześniej czasem u Sowy-podróżniczki Aurory: na jej kramie zawsze jedna torebka nasion
niezwykłych. Następny etap: R7 — ulubione prezenty, Akademia „Zielnik”, „Jak grać?”; na końcu atlas.

**2026-12-13 — Sowia Farma, R5: 6 nowych roślin szklarni, palmiarni i domu.** Do szklarni: **Marakuja** (gdy
szklarnia ma 6 × 4 — pnącze z kwiatem-zegarem i fioletowymi owocami), **Kiwi** (od 6 × 6, co 4 dni 3 owoce) i **Mango**
(od 8 × 6, drzewko z czerwono-żółtymi owocami). Do palmiarni: **Awokado** (co 5 dni 3 owoce). Do domu: **Aloes** (od
Rangi 2) i **Drzewko szczęścia** (od Rangi 3) — sadzonki w Kwiaciarni, w doniczce dają nowe sadzonki. To pierwsze
rośliny wnętrz z rysunkami w nowym stylu Farmy (rośliny domowe — w doniczce). Następny etap: R6 — rośliny niezwykłe
(świecące). Nowe rysunki trafią do atlasu na końcu całej paczki.

**2026-12-13 — Sowia Farma, R4: 10 nowych roślin lata i jesieni.** Latem na pole: **Fasolka szparagowa** od
początku (żółte strąki, odrasta co 2 dni), **Bakłażan** (po 40 sprzedanych plonach, odrasta), **Melon** w siateczkę
(od Rangi 2) i **Borówki** (od Rangi 3, co 3 dni 3 garście). Jesienią: **Pasternak** i **Kalarepa** od początku,
**Seler** po 60 plonach. Latem i jesienią **Winogrona** na palikach (od Rangi 3, co 3 dni 3 kiście). Do ogrodu:
**Malwa** (lato, po 60 plonach — wysoka łodyga z różowymi kwiatami) i **Aster** (jesień, od początku). Każda roślina ma
własny rysunek na każdym etapie i obrazek plonu. Następny etap: R5 — rośliny do szklarni, palmiarni i domu. Nowe
rysunki trafią do atlasu na końcu całej paczki.

**2026-12-13 — Sowia Farma, R3: 11 nowych roślin wiosny i zimy.** Na pole: **Szpinak** (najszybszy — 3 dni)
i **Cebula** od początku wiosny, **Rabarbar** (wiosna i lato, po 50 sprzedanych plonach, odrasta) i **Szparagi** (od
Rangi 2, odrastają); zimą od początku **Roszponka** i **Rzodkiew zimowa**, **Por** (jesień i zima, po 60 plonach)
i **Brukselka** (od Rangi 2, co 3 dni 3 główki). Do ogrodu: **Krokus** i **Przebiśnieg** od początku, **Hiacynt** po 40
plonach. Każda roślina ma własny rysunek na każdym etapie wzrostu i obrazek plonu (styl Farmy: kontur, pastelowe
kolory, połysk; roszponka zimą z iskierkami szronu). Zima ma teraz od pierwszego dnia 6 roślin zamiast 3. W Kozim
Sklepiku nasiona są w grupach „Na pole”, „Do ogrodu”, „Do szklarni”… i „Nawozy” — nowe rośliny stoją obok dawnych.
W istniejących farmach nowe rośliny pojawią się następnego ranka („Nowe rośliny: …” w Poranku). Następny etap: R4 —
rośliny lata i jesieni. Nowe rysunki trafią do atlasu na końcu całej paczki.

**2026-12-13 — Sowia Farma, R2: większa szklarnia za zadaniem Bartka.** W szklarni, na przedniej ścianie obok
drzwi, stoi druga **tabliczka „Powiększ”** (to samo okno, ale tylko ze szklarnią). Szklarnia rośnie teraz do
**12 × 10 (120 miejsc)**: 10 × 10 — 20 Błękitnych kryształów i 10 rud srebra; 12 × 10 — 15 Księżycowych kryształów
i 10 rud złota (potem Dziupaki i rośliny szklarniowe jak zwykle). Nowe stoły dochodzą na dole, stare rośliny zostają na
miejscu. Przy szklarni 10 × 8 przychodzi list od Bartka, a gdy wszystkie stoły są zajęte i podlane — podpowiedź
wskazuje tabliczkę. Następny etap: R3 — pierwsze nowe rośliny.

**2026-12-13 — Sowia Farma, R1: większe pole za zadaniem Bartka.** Między ogrodem a polem, tuż nad ścieżką, stoi
**tabliczka „Powiększ”** (deska z zielonym plusem i strzałkami). Stuknij ją: okno pokazuje pole i ogród — teraz i po
rozbudowie, koszt i przycisk **„Zamów u Bartka”**. Pole rośnie teraz do **18 × 10 (180 grządek)**, ale dwa nowe
poziomy (16 × 10 i 18 × 10) Bartek zbuduje dopiero po **zadaniu**: 16 × 10 — 30 szyszek, 20 żołędzi i 15 rud miedzi;
18 × 10 — 40 szyszek, 15 rud srebra i 5 Kozich kryształów (potem jeszcze Dziupaki i warzywa jak zwykle). Rzeczy oddaje
się po trochu przyciskiem „Oddaj” (z plecaka, a czego brak — ze skrzyni w domu), postęp się zapisuje. W Stolarni przy
takim poziomie jest „Najpierw zadanie od Bartka” i przycisk „Zadanie”. Przy polu 14 × 10 rano przychodzi list od
Bartka, Wujek Roman ma nowe zadanie „Powiększ pole”, a gdy całe pole jest zajęte — podpowiedź na dole wskazuje
tabliczkę. Mapa farmy jest szersza o 4 kolumny (beczka i dzikie nasiona przesunięte w prawo, trzy nowe drzewa).
Następny etap: R2 — szklarnia za zadaniem. Nowe grafiki (tabliczka) trafią do atlasu na końcu całej paczki.

**2026-12-13 — Sowia Farma: plan nowych roślin i dalszej rozbudowy (Analiza 12).** Na Twoją prośbę: pole urośnie do
18 × 10 (180 grządek), a szklarnia do 120 miejsc — każdy nowy poziom odblokowuje zadanie „Wielka rozbudowa” od Bartka
(i Poli przy szklarni): materiały z Ciemnego Lasu i z kopalni. Przy polu, ogrodzie i w szklarni staną tabliczki
„Powiększ” z kosztem następnej rozbudowy i przyciskiem „Zamów u Bartka”. Do tego 35 nowych roślin — najwięcej na
zimę, a 8 z nich to rośliny niezwykłe (świecące wieczorem, szronowa róża, tęczowa marchew, sowi puchowiec…). Etapy
R1–R7, atlas grafik na samym końcu paczki. Teraz: R1 (pole).

**2026-12-13 — Sowia Farma: przestawianie zraszaczy i strachów (Twoja uwaga).** Stuknij zraszacz albo stracha,
który stoi na polu — otworzy się okno z opisem (ile pól podlewa / jak daleko pilnuje) i przyciskami **„Przestaw”**
(potem stuknij nowe miejsce; nad paskiem widać „Przestawiasz: …”) oraz **„Zabierz do plecaka”**. Działa z każdym
narzędziem w ręku i przy pełnym plecaku (przestawianie nie zabiera miejsca w plecaku). Dotąd dało się to zrobić tylko
przytrzymaniem kafelka, o czym gra nie mówiła. Bez nowych grafik.

**2026-12-13 — Sowia Farma, P9: ikonki bez emoji.** Wszystkie ikonki w Farmie są teraz rysowane w stylu Sowiego
Świata (kontur, pastelowe kolory, biały błysk), więc na każdym telefonie wyglądają tak samo: w Poranku (kiełek,
księżyc dla śpiących roślin, gołąb, strach-sowa, dzik, skrzynka z monetą, młotek, worek kompostu, iskierka,
karteczka z pinezką, wiatr z listkami, kózka Klementyna, namiot festynu, pora roku — tulipan, słońce, liść albo
śnieżynka; pogoda — ten sam rysunek co w nagłówku), przed snem (prognoza Humbaka z obrazkiem pogody), na mapie
(kłos, domek, szklarnia, domki Sowiogrodu; zadania Wujka Romana z tarczą i ptaszkiem), w kalendarzu (namiot
w dniu festynu), w festynie i na tablicy zamówień (rysowane serduszka Rangi), w Przedsionku kopalni (klasy: tarcza,
różdżka, kompas, rakieta, piracka flaga, maska ninja; miejsca wypraw: kilof, choinka, góra z grotą, zamek; kłódki;
iskierka wyprawy) i w kopalni (serduszka zdrowia — pełne, połówki i puste, błękitny klejnot łupów, przyciski
umiejętności, serduszka kózki). Przycisk mapy w nagłówku to rysunek złożonej mapy. Etap 3 Farmy (P1–P9) jest gotowy
— można go testować na telefonie (gdy zechcesz, napisz „testy na telefonie md”). Nowe ikonki są w atlasie grafik
(dopisane osobno, po wypchnięciu): 11573–11590 (Poranek i pory roku), 11591–11595 (mapa), 11596–11598 (serduszka),
11599–11615 (kopalnia: klejnot, kłódka, klasy, miejsca, umiejętności). Zostały jeszcze emoji w innych miejscach Sowiego Świata (ikonki osiągnięć w Akademii, menu,
Łącz i Hoduj, Trójki, panel admina) — mogę je zamienić osobnym etapem.

**2026-12-13 — Sowia Farma, przyjaźnie P8: Sowie Drzewko w grze.** W prawym kącie chatki stoi Sowie Drzewko
w doniczce — rośnie razem z listkami (od sadzonki do rozłożystego drzewa), rozwinięte pąki to kolorowe kwiatki na
koronie, a złoty listek nad koroną znaczy, że można rozwinąć nowy pąk. Stuknięcie otwiera okno drzewka: wolne listki,
zakładki gałęzi (Korzenie, Pień, Konary, Korona, Farma) z dymkami opiekunów, pąki z przyciskiem „Rozwiń” i powodem,
gdy pąk jest zamknięty („Najpierw: …”, „Otworzy go przyjaźń: …”), oraz „Przesadź” (za darmo, poza wyprawą).
W Przedsionku kopalni jest przycisk „Sowie Drzewko” (ile pąków działa wybraną klasą, wolne listki), a w opisie
zestawu klasy widać premię, np. pół serduszka. Listy przyjaciół za progi przyjaźni mają dopisek z listkiem.
W Sowiej Akademii nowe osiągnięcie „Rozłożyste drzewko” (pąki za 20 listków, rysowana ikonka). Nowe grafiki
w atlasie (dopisane osobno, po wypchnięciu): 2179 (ikonka osiągnięcia), 12543–12548 (drzewko w chatce: 5 etapów
i złoty listek), 14515–14530 (ikonki okna drzewka). Następny etap: P9 — ikonki Farmy bez emoji. Przy okazji: listek w liście
przyjaciela ma własny styl (zielony, pogrubiony) — nie myli się z linijką „W kopercie: …”.

**2026-12-08 — Sowia Farma, przyjaźnie P7: Sowie Drzewko — logika** (bez widocznej zmiany w grze — drzewko stanie
w Sowim Domu w P8). Gotowe „pod spodem”: 7 gałęzi i 28 pąków (Korzenie — Klementyna, Pień — Bogna, konary trzech
klas, Korona — Henio, Gałązka Farmy — Flora), listki za każdy próg przyjaźni 2 / 4 / 6 / 8 / 10 kwiatków u każdej
z 17 osób (najwyżej 85 listków, całe drzewko kosztuje 62), rozwijanie pąków po kolei, pąki specjalne za przyjaźń
(„Lekcja Bogny” — 6 kwiatków u Bogny, „Kozi spryt” — 10 kwiatków u Tarczy), przesadzenie za darmo poza wyprawą
i wzmocnienia: na wyprawie (pół serduszka, +10% obrażeń, mikstury, łupy po omdleniu 65%, Kret Wiesław −20%, czwarta
Iskierka, Nosek dwa razy na poziom, szerszy Huragan…) i na farmie (konewka +5, skrzynka +3%, nasiono więcej przy
wietrze). Konary klas działają tylko swoją klasą. Symulator: bez drzewka kopalnia przechodzi się jak dotąd,
z całym drzewkiem — o 2–5 poziomów głębiej. Listki zbierają się od początku przyjaźni, więc nic nie przepada.
Następny etap: P8 — Sowie Drzewko w grze (doniczka w domu, arkusz, przycisk w Przedsionku).

**2026-12-13 — skórka „Duszek” w prześcieradle** (zgłoszenie użytkownika: „Sowa Duch zbyt przypomina Sowę Śnieżną”).
Skórka nie jest już białą Sówką: Sówka ma na sobie białe prześcieradło z dwoma czubkami uszek, falistym brzegiem,
dziurami na oczy i szczelinami, przez które wystają jej brązowe skrzydła (dalej machają); spod brzegu widać paluszki.
Tak wygląda we wszystkich grach z Sówką, w Szafie i na kafelku w Sowim Butiku — miniaturka na kafelku też jest Sówką
w prześcieradle (fałdy, falisty brzeg, dziury na oczy, skrzydła wystające przez rozcięcia po bokach; Twoja druga
uwaga). Od teraz atlas grafik uzupełniam na końcu — po wypchnięciu zmiany na main osobnym commitem (Twoja prośba).

**2026-12-08 — Sowia Farma, przyjaźnie P5c-2: wyjątkowe ozdoby gości za 10 kwiatków.** Za pełną przyjaźń każdy
wędrowny gość przysyła list z ozdobą, której nie da się kupić — od razu stoi w nowym miejscu, a w Przytulnym Gniazdku
można ją schować: Kret Wiesław — Wózek Kreta z kryształami (dół farmy, między drzewami), Borsuk Bazyli — Złoty
ul-domek z pszczołami (pod płotem w prawym rogu), Aurora — Balon podróżniczki nad farmą (nad lasem), Świerszcz
Fryderyk — Pozytywka z tańczącą sówką (parapet w chatce, +3 Przytulności), Sroka Gabrysia — Błyszczące gniazdo sroki
(na drzewie przy szklarni). Nowe grafiki w atlasie: 11103–11106 (farma), 12542 (chatka). Wędrowni goście (P5) są
gotowi. Następny etap: P6 — przyjaźnie w Sowiej Akademii.

**2026-12-07 — Sowia Farma, przyjaźnie P5c-1: nagrody gości za 4 / 6 / 8 kwiatków.** Wędrowni goście przysyłają
rano listy jak mieszkańcy: za **4 kwiatki** — zniżka 10% na ich kramie (towar, koncert i ozdoby; przy cenie
„(zamiast …)”), a Sroka Gabrysia płaci za kryształy i zamkowe skarby 10% więcej; za **6 kwiatków** gość odkłada dla
Sówki ozdobę ze swojego kramu (pierwszą, której jeszcze nie ma — od razu stoi na swoim miejscu; gdy ma wszystkie —
prezent w kopercie); za **8 kwiatków** gość przyjeżdża częściej — w dłuższej przerwie między wizytami wpada na Plac
wędrowców na jeden dzień („tylko dziś, specjalnie dla Ciebie” w Poranku, wóz w kalendarzu, ten sam kalendarz na
dwóch telefonach). Za 10 kwiatków — czeka (P5c-2). Następny etap: P5c-2 — wyjątkowe ozdoby gości za 10 kwiatków.

**2026-12-07 — Sowia Farma, przyjaźnie P5b-2: ozdoby wędrowców.** Pod towarem na kramie każdy wędrowny gość ma
swoje **unikatowe ozdoby** (11 sztuk, tylko za Dziupaki): Kret Wiesław — Kryształowa ławka i Stara latarnia górnicza,
Borsuk Bazyli — Rabatka lawendy z pszczołami i Słoiki miodu na parapecie, Aurora — Tapeta z mapą świata, Globus na
skrzyni i Ławka z parasolem z dalekiego portu, Świerszcz Fryderyk — Wiatrowskaz-skrzypce na dachu i Chorągiewki
z nutkami, Sroka Gabrysia — Papierowe lampiony i Dywan w orientalne wzory, a do tego co wizytę 2 ozdoby innych gości
(„ozdoby na zmianę”). Kupiona ozdoba od razu stoi na swoim miejscu; w Przytulnym Gniazdku widać wszystkie ozdoby
wędrowców z podpowiedzią, u kogo ich szukać, a kupione można schować i postawić z powrotem. Nowe grafiki w atlasie:
11097–11102 (farma i port), 12537–12541 (dom), ikonka obrazka w ramce 14514. Następny etap: P5c — nagrody za 4 / 6 /
8 / 10 kwiatków przyjaźni z gośćmi.

**2026-12-07 — Sowia Farma, przyjaźnie P5b-1: kramy wędrownych gości.** Wóz gościa na Placu wędrowców ma towar
(stuknij wóz albo „Kram” w rozmowie): **Kret Wiesław** sprzedaje rudę do Kuźni i kryształy, **Borsuk Bazyli** — nowy
przedmiot **Słoik miodu** (prezent, który lubią wszyscy; na targu też się sprzedaje) i nasiona kwiatów tej pory roku,
**Aurora** — rzadkie nasiona do szklarni (najpierw te, których Kozi Sklepik jeszcze nie ma), **Świerszcz Fryderyk** gra
raz na wizytę **koncert na polu** (do 8 rosnących roślin pola i ogrodu urośnie najbliższej podlanej nocy o dzień
szybciej), a **Sroka Gabrysia** skupuje kryształy i zamkowe skarby półtora raza drożej niż Flora i targ. Towaru jest
po kilka sztuk na wizytę; w każdej wizycie trochę inny, a na dwóch telefonach ten sam. Ceny tylko w Dziupakach. Nowe
grafiki w atlasie: Słoik miodu (ID 11572), nutki przy koncercie (ID 14513). Następny etap: P5b-2 — ozdoby wędrowców.

**2026-12-07 — Sowia Farma, przyjaźnie P5a: wędrowni goście — Plac wędrowców.** Ulica Sowiogrodu wydłużyła się:
za Kuźnią jest **Plac wędrowców** (tabliczka, latarenki na sznurku, parasol ze stolikiem), a port przesunął się w prawo.
Co 3–5 dni na plac przyjeżdża na **2 dni** jeden z pięciorga gości — **Kret Wiesław** (ten z kopalni), **Borsuk Bazyli**
(pszczelarz), **Sowa-podróżniczka Aurora**, **Świerszcz Fryderyk** (grajek) i **Sroka Gabrysia** (błyskotki). Gość
stoi przy swoim kolorowym wozie z szyldem; nigdy nie przyjeżdża w festyn. Kalendarz wizyt jest losowany z ziarnem
farmy — na dwóch telefonach ten sam. Z gościem rozmawia się i daje prezenty jak z mieszkańcami (płatki, ulubione,
nielubiane), ale tylko w dniach wizyty; przyjaźń z gośćmi **nie maleje** i nie mają urodzin. Przy 2 kwiatkach gość
przysyła list z prezentem; nagrody za 4–10 kwiatków czekają (przyjdą w P5c). Poranek zapowiada przyjazd i wyjazd,
kalendarz w domu ma wóz na dniach wizyt i „Wędrowni goście: … — za N dni”, a księga „Przyjaciele” — osobną część
„Wędrowni goście”. **Kram** (stuknięcie wozu albo „Kram” w rozmowie) mówi na razie „Wkrótce otwarcie!” — towar gości
(miód, ozdoby wędrowców) w P5b. Nowe grafiki w atlasie: portrety gości (ID 12022–12026), wozy na placu (12027–12031),
pusty Plac wędrowców (12032), ikonka wozu (14512). Następny etap: P5b — kramy gości.

**2026-12-07 — Sowia Farma, przyjaźnie P4b-2c: rośliny za 10 kwiatków — komplet wyjątkowych nagród.**
**Henio — Rejs po zatoce:** zamiast listu przychodzi błękitna pocztówka z Wysepki Humbaków, a w niej 3 nasiona nowej
rośliny **Kokosowa palemka** (rośnie tylko w palmiarni, dojrzewa 22 dni, potem co 6 dni daje 3 kokosy).
**Flora — Kryształowy kwiat:** sadzonka nowego kwiatu domowego o przezroczystych, tęczowych płatkach-kryształkach
(doniczka w domu, 14 dni, potem co 6 dni kwiat — najdroższy z kwiatów domowych; przy co czwartym zbiorze średnio
dorzuca Różowy kryształ). Obie rośliny są tylko z listów — nie ma ich w sklepach, zamówieniach, prośbach ani w hicie
dnia; „Wykop” oddaje nasionko / sadzonkę. Nie ma osobnej sceny rejsu — jest pocztówka w Poranku. Od teraz każdy
przyjaciel ma swoją nagrodę za 10 kwiatków w grze, więc przy 10. kwiatku zawsze pojawia się „Jutro rano list od …”.
Nowe grafiki w atlasie (dział roślin): Kokosowa palemka — etapy 1–4, nasiona, kokos (ID 10574–10579), Kryształowy
kwiat — etapy 1–4, sadzonka, kwiat (ID 10580–10585). Następny etap: P5 — wędrowni goście.

**2026-12-07 — Złota różdżka (ID 14023) ma złoty trzonek** (Twoja decyzja: „Popraw”). Wyglądała jak Różdżka
z gałązki (ID 14012), bo obie miały brązowy patyczek i złotą gwiazdkę. Teraz kute różdżki z Kuźni mają trzonek
z metalu swojego poziomu z białym błyskiem: miedziana — miedziany, srebrna — srebrny, złota — złoty, tęczowa —
tęczowy (gwiazdki bez zmian). Różdżka z gałązki i Różdżka z kometą zostały brązowe. Atlas nie ma już żadnych dwóch
jednakowych obrazków, a test tego pilnuje bez wyjątków.

**2026-12-07 — Sowia Farma, przyjaźnie P4b-2b: ozdoby za 10 kwiatków.** Kolejne listy przy 10 kwiatkach:
**Pola — Złota konewka z kwiatkiem** (od razu stoi na trawie przy studni; w Przytulnym Gniazdku można ją schować
i znów postawić), **Ola — Hamak-chmurka** (puchata liliowa chmurka na sznurkach w chatce, +5 Przytulności; wybiera
się ją przy łóżku w okienku „Kończysz dzień?”), **kózki — dzwoneczki** w kolorach kózek (Sprężynka żółty, Tarcza
niebieski, Magnes fioletowy, Turbo pomarańczowy, Podwajaczka zielony), wiszące na czerwonym sznurku pod okapem domu —
girlanda rośnie z każdym dzwoneczkiem. Ozdoby zostają na zawsze, także po spadku przyjaźni. Zawieszka z dzwoneczkami
w Sowiej Dziupli przyjdzie z etapem P6 (Akademia). Hamak-chmurka nie ma osobnej animacji zasypiania — noc jest
wspólna dla wszystkich miejsc do spania. Czekają jeszcze nagrody Henia i Flory (P4b-2c). Nowe grafiki w atlasie:
Dom z dzwoneczkiem kózki (ID 11094), Dom z girlandą dzwoneczków (ID 11095), Złota konewka z kwiatkiem (ID 11096),
Hamak-chmurka (ID 12536).

**2026-12-07 — Sowia Farma, przyjaźnie P4b-2a: pierwsze wyjątkowe nagrody za 10 kwiatków.** Przy 10 kwiatkach rano
przychodzi list. Gotowe trzy nagrody: **Klementyna — kózka-pomocnica** (mała biała kózka w zielonej chustce przy
skrzynce sprzedaży; co rano zbiera dojrzałe plony z najwyżej 6 grządek pola do skrzyni w domu — nie sprzedaje;
Poranek mówi, ile zebrała), **Bartek — Wózek dostawczy** (drewniany wózek z wyrzeźbioną sową obok skrzynki
sprzedaży; stuknięcie otwiera zamówienia i prośbę z tablicy — „Bartek zawiezie!” oddaje je prosto z farmy),
**Bogna — amulet „Kowadełko”** (+1 do obrażeń dla każdej klasy, czeka w Skrzyni górniczej; nie ma go w Kuźni). Po
spadku przyjaźni poniżej 10 kwiatków kózka i wózek stoją, ale czekają; Kowadełko zostaje. Pozostałe nagrody za
10 kwiatków czekają (nie przepadną): następne etapy — P4b-2b (złota konewka Poli, Hamak-chmurka Oli, dzwoneczki kózek)
i P4b-2c (Kokosowa palemka z rejsu Henia, Kryształowy kwiat Flory). Nowe grafiki w atlasie: Wózek dostawczy Bartka
(ID 11092), Kózka-pomocnica (ID 11093), Kowadełko (ID 14059). Przy okazji: w księdze „Dzwoneczek Magnes” (było
„Magnesu” — Magnes to kózka).

**W skrócie (2026-11-02):** wszystkie 15 uwag z testów z 1 listopada są zrobione (etapy P1–P7) i są na stronie
(https://cutelittlegoat.github.io/SowieGry/). Teraz: Twoje testy na telefonie według
[`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md). Zadanie 9.5 zamknięte według Twoich decyzji (punkt 3.1): sprzątanie
starej pamięci telefonu (b) i stare adresy gier (a) usunięte — gry otwiera się z menu.
Testy automatyczne w GitHubie od rana 2 listopada nie mogły wystartować, bo GitHub zmienił system na swoich
maszynach — poprawione (punkt 4.5); gry nie miały z tym nic wspólnego.

**2026-11-11:** uwaga O8 (Sowie Ogrody — „rośliny były duże i przesuwały się w linii…”) zrobiona według Twojej
propozycji: wszystkie rośliny w jednej linii, duże i bez zmniejszania, strzałki po bokach ogrodu i przesuwanie palcem
(punkt 0.1) — jest już na stronie (po aktualizacji odśwież ją dwa razy). Do sprawdzenia na telefonie: test O5
w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md).

**2026-11-15:** uwagi O9–O12 (Sowie Ogrody) zrobione (punkt 0.2): 8 nowych rozdziałów — krainy fantazji od Ogrodu
czarownicy po Drzewo świata — z 16 roślinami (m.in. belladonna i mandragora), każda z 43 roślin wygląda inaczej
(także Monstera … Drzewko złotych liści), każdy nowy rozdział ma trzy ulepszenia i nawozy, a w drzewku prestiżu są
dwie nowe gałęzie ulepszeń za nasiona: „Magia” i „Przyjaciele”. Jest na `main` i na stronie (po aktualizacji odśwież
ją dwa razy). Do sprawdzenia na telefonie: test O6 w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md).

**2026-11-22:** dwie nowe analizy — `ANALIZA_5_Nowa_gra_Sowie_Trojki_match3.md`
(nowa gra „match 3” Sowie Trójki z Sówką kibicującą z boku planszy) i `ANALIZA_6_Wydajnosc_lagi.md`
(dlaczego gry „lagują”, gdy dużo się dzieje). **Tego samego dnia przyszły Twoje decyzje** (wszystko według
rekomendacji; telefon użytkownika: Redmi Note 10 Pro, MIUI Global 14.0.7, Chrome) i kolejność prac:

1. dokumentacja, 2) analiza Sowiej Dziupli, 3) poprawki wydajności, 4) nowa gra jako podgląd — w jednym zadaniu
   i jednym PR na `main` (punkt 0.3). **Dla Ciebie teraz:** nowe reguły Firestore do skopiowania są w Analizie 5,
   Załącznik B — możesz je opublikować od razu (to bezpieczne), potem napisz „reguły opublikowane”.

**2026-11-23:** krok 4 zrobiony (punkt 0.5): nowa gra **Sowie Trójki jako podgląd** — 45 poziomów w trzech
rozdziałach, Sówka na gałęzi obok planszy cieszy się z każdego combo (aż do salta i lotu nad planszą), moce, przeszkody
Pracu i Amic, jajka, Sowia pomoc, Humbaczy Finał, bez żyć. Otwierasz ją adresem **`SowieTrojki/`**
(https://cutelittlegoat.github.io/SowieGry/SowieTrojki/ — po włączeniu zmian na `main`); w menu jeszcze jej nie ma,
wszystkie poziomy są otwarte, a postęp **nie zapisuje się w bazie** (Twoje zapisy z innych gier są bezpieczne).
**Galeria (G7):** 15 nowych zdjęć — sowy, kozy, humbaki i rośliny ozdobne — i filtr rodzaju zdjęć. Wszystko idzie
jednym PR na `main`. **Dla Ciebie:** testy T1–T6 i G3 w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md), a gdy podgląd
Ci się spodoba — „akceptuję podgląd” i (jeśli jeszcze nie) „reguły opublikowane”; wtedy dodam kartę gry w menu i zapis
postępu (etap M5).

**2026-11-23 (później):** testy T1–T6 i G3 zrobione — wszystko działa, reguły z grą `trojki` opublikowane, podgląd
Sowich Trójek zaakceptowany. **Przeniesienie do nowego projektu Firebase `sowiegry-1e1f9`** (Twoja prośba, darmowy
plan): skrypt kopii `scripts/kopia-firestore.mjs` (kopia zapasowa i przeniesienie przez REST API — w starej bazie tylko
odczyt, w nowej tylko tworzenie brakujących dokumentów), reguły nowego projektu (tylko SowieGry), kopia 49 / 49
dokumentów zgodna 1:1, aplikacja przełączona na nowy projekt (`main`). **Stara baza nietknięta** do Twojej decyzji.
Plan i kroki: `PRZENIESIENIE_FIRESTORE.md`. **Dla Ciebie:** test M1
w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md). Następnie: Sowie Trójki w menu i z zapisem (etap M5 — w toku).
Test M1 zaliczony tego samego dnia (nowe urządzenie z hasłem, stary postęp widoczny, bieg i zmiana stroju zapisane
w nowej bazie; stara baza bez zmian).

**2026-11-23 (M5):** **Sowie Trójki są w menu i zapisują postęp** (punkt 0.6) — szósta karta „Las”, zapis w bazie
(otwarte poziomy, gwiazdki; zapisy z dwóch telefonów łączą się — nic się nie cofa), „Jak grać?” w menu, zadania
dnia i osiągnięcia Sowiej Akademii, „Rekordy”, zdjęcia Galerii 56–58. Jest na `main` i na stronie (odśwież ją dwa
razy). **Dla Ciebie:** testy T7–T9 w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md).

**2026-11-23 (Sowia Farma i testy w GitHubie):** nowa analiza
`ANALIZA_8_Nowa_gra_Sowia_Farma.md` z makietą
(`ANALIZA_8_farma_makieta.png`) — duża, przytulna gra farmerska po Sowiej Dziupli:
pole, ogród, szklarnia i rośliny ozdobne w domu, dzień bez zegara i bez staminy (kończy go sen — także na gałęzi),
pogoda z prognozą w telewizorze, miasteczko z kozami, humbakiem i sowami, ekwipunek, ulepszenia, gołębie i dziki
do przepędzania bez walki; plan F0–F10 (ok. 44–50 dni pracy) i **16 pytań** w rozdz. 20. **Testy w GitHubie** nie
były zawieszone (punkt 0.7): przebieg 265 doszedł do testu 1351 z 1364, gdy został anulowany — trwa po prostu ok.
55 minut; czerwony wynik dawał **jeden test Sowich Trójek w WebKit** (przeładowanie strony) — poprawiony w teście,
gry bez zmian. **Dla Ciebie:** odpowiedzi na pytania Analizy 8 (w wolnej chwili — budowa i tak po Dziupli).

**2026-11-24 (Wypluffki i decyzje):** nowa analiza `ANALIZA_7b_Mikroplatnosci.md` —
**Wypluffki**, czyli udawane mikropłatności jako parodia: wspólny Sowi Butik (piórka za granie, Wypluffki od admina —
tylko wygląd), „Doładuj Wypluffki” z obrazkiem Sówki robiącej „HU HU!” na kozę i panel admina z hasłem `KoziAdmin`.
Twoje odpowiedzi do Analiz 7, 7b i 8 są wpisane w ich rozdziały z pytaniami. **Kolejność:** testy w GitHubie w dwóch
częściach → **Sowia Dziupla z Wypluffkami** → Sowia Farma → audyt kodu (punkt 0.8). **Budowę zaczynam dopiero na Twoje
polecenie** („Czekaj na moje polecenie”). Jeden gracz i jeden admin — bez zaawansowanych zabezpieczeń. W przyszłości
w panelu admina: kopia zapasowa z Firestore i przywracanie z pliku (W10).

**2026-11-24 (start budowy Dziupli z Wypluffkami — punkt 0.8):**

- **Testy w GitHubie** w dwóch równoległych częściach, z WebKitem tylko na iPhone'ach — przebieg trwa ok. 26 minut
  zamiast prawie godziny (T0).
- **Sowi Bank:** portfel Wypluffków w bazie, katalog rzeczy, pakiety, VIP i oferta dnia (W1) oraz **panel admina**
  https://cutelittlegoat.github.io/SowieGry/Admin/ z hasłem `KoziAdmin` (W2).
- **Dane Sowiej Dziupli:** miejsca, ozdoby z warunkami, półka z roślinkami z gier (D1).
- Gracz jeszcze niczego nowego nie widzi.

**Dla Ciebie:**

1. Opublikuj reguły Firestore z Analizy 7b, Załącznik B (= plik `firestore.rules`).
2. Zrób test **SB1** w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md) — założenie portfela z prezentem.
3. Obejrzyj makietę obrazka „Sówka robi HU HU! na kozę”
   (`ANALIZA_7b_huhu_makieta.png`) — napisz, czy może tak być.

**2026-11-29 (podgląd Sowiej Dziupli i „Doładuj Wypluffki” — punkt 0.8):**

- Twoje uwagi do makiety (W1f) są wprowadzone: „Hu Hu” w najtańszym wariancie, w grze „Kozi Admin”, bez podpowiedzi
  o zrzucie. Wariant obrazka zależy od kwoty: do 499, od 500 do 4999 i od 5000 Wypluffków.
- **Podgląd Sowiej Dziupli** (D2): Menu → Sowa → Ustawienia → **Wypróbuj Sowią Dziuplę**. Obecne menu działa bez zmian.
- **„Doładuj Wypluffki”** (W3): zielony „+” w Dziupli → pakiet → hu-hu na kozę → dowód wpłaty dla Koziego Admina.
- **Bez osobnych testów pod iPhone'a i Safari** (Twoja decyzja T1): testy w GitHubie biegną tylko w Chromium, jedno
  zadanie zamiast dwóch (przebieg 274 zielony w ok. 18 min). Przy okazji znika błąd z przebiegu 272 — test „Wyloguj”
  w panelu admina nie przechodził tylko w WebKit (Safari zgłaszał przerwane przeładowaniem połączenia z bazą jako
  błędy strony).
- **Szafa (D3) i Sowi Butik (W4)** w podglądzie Dziupli: stuknięcie liczby Wypluffków, automat z kulkami, ulotka
  „OFERTA DNIA” albo Więcej → **Sowi Butik** (piórka i Wypluffki w jednym sklepie, oferta dnia, paragon, „Brakuje
  Ci…”, wyciąg z konta, regulamin, kantor, Sowi Klub); szafa na podłodze albo „Szafa” na dole → **Szafa** (gatunki,
  stroje, skórki). Za Wypluffki da się dziś kupić skórki Sówki (widać je we wszystkich grach), 4. i 5. miejsce na
  półce i złote doniczki — reszta ma naklejkę „Wkrótce”, dopóki nie powstanie jej wygląd. Po zatwierdzeniu hu-hu
  w panelu w Dziupli wyskakuje raz „Sowi Bank: wpłynęło… 🎉”.
- **Śledź** w Sowim Klubie ma własny rysunek: smukły, srebrny, z granatowym grzbietem (Twoja uwaga V1 — wybrałeś
  „Śledź”); pozostałe poziomy też są rysunkami w stylu gry.

- Przebieg 275 w GitHubie (Szafa i Butik) — zielony; lokalnie 719 testów przeglądarkowych zielonych.

**2026-11-29, później (Twoje uwagi D7a, D1b, R1, TN1):**

- **Reguły Firestore opublikowane** — wklejone przez Ciebie reguły są znak w znak takie jak `firestore.rules`.
- **Sowia Dziupla jest ekranem głównym** (`index.html`): adres SowieGry i aplikacja z ekranu telefonu otwierają od razu
  Dziuplę, „Menu” w grach wraca do Dziupli. Dawne menu z zakładkami jest pod `menu.html` (Galeria i „Więcej” w Dziupli:
  Akademia, Rekordy, Jak grać, Ustawienia) z przyciskiem powrotu do Dziupli — zostaje, dopóki te funkcje nie przejdą
  do Dziupli (D6–D7). Demo bez zmian (bez Dziupli). Dziupla działa też bez zasięgu (PWA v18).
- **Liście roślin już nie są ucięte** — płótno roślinki jest większe od miejsca na półce, a skala liczona z zasięgu
  najszerszej i najwyższej z 81 roślinek (test pilnuje wszystkich).
- `TESTY_NA_TELEFONIE.md` — zostały tylko testy, które czekają: D1, D2, SB1, SB3, SB2, SB5.

- **Dekorator Dziupli (D4)**: „Dekoruj” albo stuknięcie miejsca na półce — roślinki wyhodowane w grach na każde miejsce
  półki (rysunki z gier, zablokowane z opisem), obrazek z Galerii, doniczki (gliniane / złote za Wypluffki), dywan
  i inne miejsca: ozdoby za granie (kłódka i pasek postępu), za piórka i „Premium ✨”; ozdoby bez rysunku — „Wkrótce”
  do D5 (grafiki — najpierw obrazek do Twojej akceptacji).

**Dla Ciebie:** testy D1 → D2 → D3 → SB1 → SB3 → SB2 → SB5 w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md)
(wszystko jest już na `main`).

**2026-11-29/30 (Sowia Farma — start budowy, etapy F1 i F2; Twoje polecenie: „Zajmij się wdrażaniem nowej gry zgodnie
z analizą”, „Wszystkie zmiany wypychaj na main”):**

- **F1 — logika gry** (bez ekranu): 53 rośliny (pole, ogród, szklarnia, palmiarnia, staw, dom — rośliny domowe z rysunków
  Sowich Ogrodów), narzędzia w 5 poziomach, zraszacze, strachy-sowy, nawozy i meble, ulepszenia w Warsztacie, Stolarni
  i Przytulnym Gniazdku, noc (wzrost, szkodniki, skrzynka sprzedaży, gotowe ulepszenia, pogoda, zamówienia, listy Cioci
  Uli), pogoda z prognozą, gołębie i dziki z limitami szkód, ceny i hit dnia, Ranga Miasteczka, gracz-symulator.
- **F2 — podgląd do zagrania**: adres **`SowiaFarma/`** (https://cutelittlegoat.github.io/SowieGry/SowiaFarma/) —
  farma 18 × 26 kafelków, Sówka lata po stuknięciu i leci za palcem przy przeciąganiu po grządkach, automatyczne narzędzie,
  pasek w strefie kciuka, HUD, sen i karta „Poranek”, gołębie i dziki do przepędzenia, a dom, szklarnia i miasteczko (Kozi
  Sklepik, targ u Henia, Warsztat, Stolarnia, tablica zamówień, Gniazdko, Kwiaciarnia) na razie jako **arkusze z listą**.
  Grafiki są **zastępcze** (do sprawdzenia sterowania) — prawdziwe w F3, najpierw obrazek do Twojej akceptacji.
- **Bez zapisu w bazie** (jak podgląd Sowich Trójek): po odświeżeniu strony — nowa farma; Twoje zapisy są bezpieczne.
- **Twoja decyzja W8a** (narzędzia Farmy za Wypluffki z ograniczoną liczbą użyć, w drugim etapie mikstury HP) — wpisana
  do Analiz 7b i 8 i od razu przygotowana w logice Farmy (50 użyć, potem wraca własne narzędzie — nic nie ginie);
  w Sowim Butiku pojawią się z Farmą (etap W8). W Dziupli nic się nie zmienia.
- **Wnioski z symulatora** (zmiany względem analizy, opis w `SowiaFarma/docs/Documentation.md`, rozdział 12): ceny plonów
  pola i ogrodu × 1,6; koszty ulepszeń w „dowolnych warzywach / kwiatach” zamiast konkretnych roślin (pora roku nie
  blokuje rozbudowy); nowa czynność **„Wykop”** (roślina poza swoją porą roku wraca jako nasiono — można ją posadzić
  w szklarni); pole i ogród rosną w górę od ścieżki (startowe grządki widać razem z domem). Mediana z 6 farm:
  szklarnia 10., telewizor 16., lepsza konewka 18. dzień — dokładne strojenie w F8.
- Testy: 464 jednostkowe (w tym 46 Farmy), 40 przeglądarkowych Farmy (5 telefonów); pełny zestaw 764 testów
  przeglądarkowych zielony (20,6 min) przed wypchnięciem na `main`.
- **Płynność** (pomiar w kontenerze bez karty graficznej, profil Twojego Redmi, procesor 4× wolniejszy): przeloty
  i przeciąganie po grządkach ok. 48 kl./s przy pełnej ostrości (bez deszczu i szkodników ok. 51), w spokoju gra rysuje
  tylko wtedy, gdy coś się rusza; dla porównania Sowie Trójki 54. Tło farmy rysuje się raz do pamięci („podłoże
  z pamięci” z analizy). Na telefonie sprawdzisz licznikiem: adres z `?perf=1`.

**Dla Ciebie (w wolnej chwili, po testach Dziupli):** test **F1** w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md) —
czy sterowanie kciukiem jest wygodne (stuknięcie, przeciąganie po grządkach), czy wszystko jest zrozumiałe.
→ **Zaliczony 2026-11-30** („Do Farmy nie mam uwag. Wszystko działa”).

**2026-11-30 (panel admina — Twoje uwagi AP1–AP3; decyzja o walce):**

- **„Hu-hu w kolejce”** i **„Załatwione”** pokazują tylko prośby z **ostatnich 30 dni** (przy „Załatwione” licznik).
  **„Historia”** też liczy teraz 30 dni (wcześniej było to 30 ostatnich wpisów, nie dni).
- **„Ostatnie zakupy gracza”** — karta zwijana jak „Załatwione” (domyślnie zwinięta, w nagłówku liczba zakupów), tylko
  zakupy z ostatnich 30 dni. Zwrot działa jak dotąd — po rozwinięciu karty.
- **„Ogłoszenie i promocja”** — obok „Zapisz ogłoszenie i promocję” jest przycisk **„Reset”**: po potwierdzeniu
  („Tak, usuń”) usuwa ogłoszenie i promocję z Sowiego Butiku i czyści pola.
- **Walka w Farmie (drugi etap):** przeciwnikami będą **ćmy** — zapisane w Analizie 8 (rozdz. 10.5), w uwagach (N2b)
  i w kodzie Farmy (furtka walki w `SowiaFarma/creatures.js`). Gołębie i dziki zostają szkodnikami do przepędzania.
- **Dla Ciebie (w wolnej chwili):** test **AP** w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md).
- Dalej: **F3 — grafiki Farmy**, najpierw obrazek do Twojej akceptacji.

**2026-11-30 (Sowia Farma — etap F3: grafiki, ruch Sówki, rośliny premium):**

- **Grafiki F3 zaakceptowane** („Akceptuję grafiki…”) i **włączone na stałe** — bez dopisku w adresie. Obrazek:
  `ANALIZA_8_farma_grafiki_F3.png` (farma na start i po rozbudowie, rośliny pola
  i ogrodu na każdym etapie z plonem, podłoże, płoty, dom, szklarnia, obiekty, zraszacze, strachy-sowy) — po akceptacji
  dopisana roślina premium.
- **Sówka nie ląduje na ścianie** (Twoja prośba F3b): ląduje tylko na grządkach, trawie i ścieżkach. Nie na domu
  i szklarni (przed drzwiami staje), na studni, poczcie, skrzynce sprzedaży, kompostowniku, beczce, drogowskazie,
  drzewach, w lesie i na płocie. Stuknięcie w ścianę domu — Sówka siada na najbliższym wolnym kafelku od swojej strony.
  **Przeciągnięcie palcem przez dom** — Sówka okrąża dom najkrótszą drogą (kilka lotów po prostej, bez ścinania rogów)
  i dolatuje pod palec; nad ścianą czeka, aż palec zjedzie na wolny kafelek.
- **Roślina premium Kalafior** (W8b–W8h): w Sowim Butiku jedna pozycja — **nasiona Kalafiora** (10 sztuk za 199
  Wypluffków, zakup można powtarzać); Kalafior rośnie **o każdej porze roku** (6 dni, 230 Dziupaków) i nie ma go
  w Kozim Sklepiku, zamówieniach ani hicie dnia. **Niespodzianka:** z 20% siewów wyrasta **Kozi kalafior** (główka
  kózki z kalafiorową czupryną, mruga; pyszczek poprawiony po Twojej uwadze o „świńskim ryjku”; 260 Dziupaków) — do
  etapu 2 wygląda i nazywa się jak zwykły Kalafior. Zgodnie z Twoją prośbą opis jest **tylko w dokumentacji
  technicznej** (`SowiaFarma/docs/Documentation.md`, rozdz. 5.1) — README, „Jak grać?” w grze i opis w Butiku o nim
  milczą. W Butiku nasiona pojawią się z Farmą (etap W8).
- Płynność z nowymi grafikami (kontener bez karty graficznej, profil Redmi, CPU ×4): przeloty 43, przeciąganie 44 kl./s
  (rysunki zastępcze: 48 i 46) — grządki rysują się raz do pamięci, jak rośliny.
- **Dla Ciebie:** test **F3** w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md) — lądowanie i omijanie domu palcem.
  Dalej: **F4 — wnętrza domu i szklarni** (najpierw obrazek do akceptacji).

**2026-12-01 (Sowia Farma — etap F4: wnętrza domu i szklarni; Twoje polecenie: „Kontynuuj pracę… Testy zrobię raz
jak już wdrożymy całość… wstępnie akceptuję wszystkie grafiki”):**

- **Dom w środku**: drzwi (albo mapa → Dom) prowadzą do wnętrza — Sówka chodzi i lata po pokoju jak po farmie.
  Chatka: okno z widokiem na dzisiejszą pogodę, **parapet z doniczkami** (Monstera cioci), łóżko, skrzynia, drzwi na
  dole. Rozbudowa domu dokłada pokoje obok: **Duży pokój** (półka na 4 doniczki, telewizor z prognozą — stuknij go,
  fotel, obrazek z sówką), **Kuchnia** (parapet na 3 doniczki, kuchenka, stół), **Strych** (półka na 6 doniczek pod
  oknem w dachu), **Oranżeria** (8 donic na podstawkach, szklana ściana). Meble z Gniazdka (tapeta, dywan, lampa-dynia,
  gałąź / hamak / gniazdo / poduszka-chmurka do spania) widać w środku.
- **Sen**: stuknij łóżko (albo gałąź…) → „Kończysz dzień?” — tam też wybierasz miejsce do spania. Rano Sówka jest
  przed domem. Doniczki podlewasz stuknięciem (Sówka podlatuje przed parapet); dno doniczki stoi na desce (D1a).
- **Szklarnia w środku** (po naprawie): drewniane **stoły uprawne** działają jak grządki — także przeciąganie palcem;
  z rozbudową więcej stołów, **palmiarnia** (drzewka w donicach) i **akwarium-staw**. W ruinie — jak dotąd opis naprawy.
- Zgodnie z Twoją decyzją bez osobnych obrazków do akceptacji — grafiki od razu w grze, w tym samym stylu; korekty
  zbierzemy przy jednym teście na końcu.
- Testy: 479 jednostkowych (nowe: wnętrza), Farma na 5 telefonach — 55 przeglądarkowych (wnętrze domu z testem D1a
  na pikselach, szklarnia).
- Dalej: **F5 — ulica Sowiogrodu z mieszkańcami** (zamiast arkusza z listą sklepów).

**2026-12-01 (Sowia Farma — etap F5: ulica Sowiogrodu; Twoje polecenie: „Kontynuuj pracę.”):**

- **Miasteczko jako ulica**: drogowskaz „Do Sowiogrodu” na farmie (albo mapa → Miasteczko) prowadzi na ulicę —
  Sówka lata po bruku jak po farmie, a ulica przewija się w bok. Z lewej drogowskaz „Na farmę”, potem pięć sklepów
  z mieszkańcami w drzwiach: **Kozi Sklepik** (kózka), **Warsztat Pójdźki**, **Stolarnia Puchacza**,
  **Kwiaciarnia Płomykówki**, **Przytulne Gniazdko** (sowy), tablica ogłoszeń z kartkami zamówień, a na końcu
  **port**: pomost, stragan targu z hitem dnia i humbak **Henio** w wodzie.
- Stuknięcie sklepu — Sówka podlatuje do drzwi i otwiera arkusz sklepu. Sklep jeszcze zamknięty (Ranga Miasteczka)
  ma deski i złotą kłódkę z numerem rangi, a stuknięcie mówi, przy której randze się otworzy. Tablica pokazuje
  Rangę Miasteczka i serduszka; stragan i Henio otwierają targ. Wejście i wyjście z wnętrz i ulicy ma krótkie
  przyciemnienie.
- Testy: 482 jednostkowe (nowe: ulica), Farma na 5 telefonach — 55 przeglądarkowych (przejście farma → ulica →
  sklepy, zamknięta Kwiaciarnia, tablica z rangą, powrót drogowskazem).
- Dalej: **F6 — ekwipunek** (plony z rysunkami w plecaku i skrzyni, ikony narzędzi, urządzenia na mapie).

**2026-12-01 (Sowia Farma — etap F6: ekwipunek; Twoje polecenie: „Kontynuuj pracę.”):**

- **Rysowane ikony** w tym samym stylu co rośliny: narzędzia na pasku zmieniają kolor z poziomem (zwykłe, miedziane,
  srebrne, złote, tęczowe), narzędzia za Wypluffki mają własne rysunki (konewka-czajniczek, konewka-humbak, złota
  łopatka, sierp-księżyc), a w plecaku, skrzyni, sklepach, na targu i na tablicy są obrazki plonów (z gwiazdkami
  jakości), torebki nasion, worki nawozów, zraszacze, strachy, piórko i trufla.
- **Plecak w grupach** (nasiona i sadzonki, plony, kwiaty, nawozy, urządzenia, specjalne) z kreską zapełnienia.
  Na przycisku plecaka liczba wolnych miejsc, gdy zostały 1–2, i czerwony „!”, gdy jest pełny; przy pełnym — nad
  paskiem **„Plecak pełny!”** z przyciskiem **„Otwórz plecak”** (roślina czeka na grządce, nic nie ginie).
- **Skrzynia w obie strony**: „Do plecaka” i „Do skrzyni” dla każdego stosu oraz „Odłóż wszystkie plony”.
- **Zasięg urządzeń**: z zraszaczem w ręku grządki, które już podlewa inny zraszacz, są niebieskie, ze strachem —
  pilnowane grządki są fioletowe; podpowiedź mówi, co znaczy kolor.
- W „Jak grać?” nowa karta „Plecak i skrzynia”.
- Testy: 487 jednostkowych (nowe: ekwipunek), Farma na 5 telefonach — 60 przeglądarkowych (nowy: ekwipunek —
  ikony, grupy, pełny plecak z przyciskiem, skrzynia, niebieski zasięg zraszacza sprawdzony na pikselach).
- Dalej: **F7 — gołębie i dziki w docelowych grafikach, pełna pogoda**.

**2026-12-01 (Sowia Farma — etap F7: gołębie, dziki i pogoda; Twoje polecenie: „Kontynuuj pracę.”):**

- **Gołębie i dziki** w tym samym stylu co reszta farmy: gołąb drepcze, dziobie, mruga i czasem gruchnie „Gru!”
  (dymek), a po „Hu-hu!” podskakuje z uniesionymi skrzydłami i odlatuje; mama-dzik ma grzywkę szczeciny, małe kły
  i różowy ryjek, warchlaki — kremowe paski; śpią z „Zzz”, a przepędzone truchtają do lasu, przebierając nóżkami.
- **Pogoda na ekranie** — każda inna: motyle w słońce, cienie chmur w pochmurny dzień, rozbryzgi kółek w deszcz,
  błyskawica w oddali w burzę, pasma mgły, listki na wietrze, drgające powietrze w upał, iskierki przy tęczy, płatki
  śniegu. Przy ograniczonym ruchu obraz stoi.
- Ikona pogody w górnym pasku i w prognozie jest teraz rysowana (ta sama co w oknie domu i w telewizorze).
- Testy: 492 jednostkowe (nowe: pogoda i szkodniki), Farma na 5 telefonach — 65 przeglądarkowych (nowy: 9 pogód na
  farmie i na ulicy z gołębiem i dzikami, ikona w HUD i prognozie).
- Dalej: **F8 — personalizacja, listy cioci (samouczek), dźwięk, pierwszy festyn, strojenie**.

**2026-12-01 (Sowia Farma — etap F8: pełny podgląd; Twoje polecenia: „Kontynuuj pracę.” i trzy prośby na przyszłość):**

- **Pory roku** widać na farmie i na ulicy: wiosną kwitną drzewa, latem jabłuszka, jesienią rude drzewa i liście na
  trawie, zimą śnieg (także na dachach domu, szklarni i sklepów); w miasteczku zmieniają się kwiaty w skrzynkach.
- **Festyn** raz na porę roku (10. dnia): Święto Kwiatów, Festyn Humbaka, Festyn Dyni, Zimowy Jarmark — girlandy
  i lampiony na ulicy, stragan w porcie zamienia się w stoisko festynu: gospodarz prosi o kilka plonów i raz daje
  nagrodę (Dziupaki, serduszka, rzadki nawóz); karta „Poranek” zapowiada festyn.
- **Zadania od Cioci Uli** (samouczek): przekop, siew, podlewanie, sen, zbiór, sprzedaż, zamówienie, pierwsze
  ulepszenie — po kolei, z małą nagrodą i komunikatem, co dalej; lista w mapie.
- **Ozdoby farmy** w Przytulnym Gniazdku: kolor dachu domu, ścieżka z kamyków albo desek, latarenki, wiatraczki na
  płocie, budka dla ptaków.
- **Dźwięk**: trzy melodie (farma, dom, Sowiogród) i odgłosy — przekop, szelest nasion, „pop” zbioru, deszcz, gruchanie
  gołębi, chrumkanie warchlaków, ziewnięcie Sówki, kołysanka nocy.
- **Płynność**: gołębie i dziki rysują się z pamięci, ikony paska są obrazkami — pomiar (bez karty graficznej, CPU ×4):
  przeloty i przeciąganie 35–37 kl./s, jak przed F6. Symulator 120 dni: kamienie milowe bez zmian (bez zmian cen).
- **Zapisane na przyszłość** (bez zmian w grach): w etapach z walką poziom „Obroń kozę przed pająkami” (N2c) i „Packa
  na muchy” za Wypluffki — mocniejsza, na kilka użyć (N2d); przy aktualizacji Sowich Trójek — tryb bez końca
  i dodatkowe ruchy / życia w sklepie (N3a) — doprecyzowane (N3b): nowe poziomy do przejścia na 3 gwiazdki bez
  dodatkowych ruchów, losowany tryb bez końca bez gwiazdek, ruchy za Wypluffki tylko w nim.
- Testy: 497 jednostkowych, Farma na 5 telefonach — 70 przeglądarkowych (nowy: zadania cioci, festyn, dach z Gniazdka,
  muzyka według miejsca, zima).
- **Dla Ciebie:** jeden test całego podglądu — **F8** w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md). Twoje uwagi
  wprowadzę w F10; po akceptacji podglądu — zapis i karta w Dziupli (F9, z publikacją reguł).

**2026-12-01 (Sowia Farma — Wujek Roman; Twoja korekta: „"Ciocia Ula" zmień na "Wujek Roman"… żeby "Wujek Roman" był
humbakiem”):**

- Farma należy teraz do **Wujka Romana — humbaka**, który płynie dookoła świata: listy („Ściskam płetwą — Wujek
  Roman”), pocztówki z podróży, **zadania od Wujka Romana**, komunikaty i „Jak grać?”; w chatce wisi jego **portret**
  (humbak w słomkowym kapeluszu, z wąsami). Humbak Henio z targu zostaje osobną postacią.
- Przy okazji dwie poprawki: karta „Poranek” znów ma ikonę obok tekstu (wcześniej tekst ściskał się w wąską kolumnę)
  i we wnętrzach nie latają motyle z pogody.
- Testy: 498 jednostkowych, Farma — 70 przeglądarkowych. Test **F8** w `TESTY_NA_TELEFONIE.md` już mówi o Wujku
  Romanie.

**2026-12-01 (Sowia Farma — „laguje przy przewijaniu”; Twoje zgłoszenie w trakcie testów):**

- Przyczyna: gdy Sówka wylądowała, kamera jeszcze przez ok. 0,8 s dojeżdżała do niej, a gra uznawała to za „spokój”
  i rysowała wtedy tylko 4–12 klatek na sekundę — ekran dociągał skokami (na telefonie i na komputerze).
- Poprawka: jadąca kamera liczy się jako ruch — pełna płynność do końca przewijania; w spoczynku gra dalej rysuje mało
  (bateria). Pomiar: w sekundzie po wylądowaniu 10 → 51 klatek. Nowy test przeglądarkowy pilnuje, że tak zostanie.
- Po odświeżeniu strony (dwa razy) przewijanie powinno być płynne — test F8 można robić dalej.

**2026-12-01 (Sowia Farma — pauza; Twoje zgłoszenie: w pauzie dało się klikać Sówką u góry ekranu):**

- Przyczyna: warstwa pauzy w Farmie nie zakrywała całego ekranu, a gra nie sprawdzała pauzy przy stuknięciach.
- Teraz w pauzie: warstwa zakrywa cały ekran, stuknięcia, przeciąganie i klawiatura nic nie robią, a świat stoi —
  Sówka (także w locie), gołębie, dziki, cząsteczki, pogoda, kamera i zegar gry. Po „Wróć do gry” wszystko rusza
  dalej od tego samego miejsca. Przyszli wrogowie (walka) będą się ruszać w tym samym kroku świata, więc pauza
  zatrzyma ich tak samo — zapisane w kodzie i dokumentacji.
- Nowy test przeglądarkowy (5 telefonów) pilnuje pauzy w locie.

**2026-12-01 (Sowia Farma — przed W8: mechanizm „zapasów” z Sowich Trójek; Twoja informacja: „Zapoznaj się z nim przed
etapem W8”):**

- Przeczytane: Analiza 8, rozdz. 15.3 (i Analiza 7b, rozdz. 12.5). W W8 Farma użyje tego samego mechanizmu: nasiona
  Kalafiora (już `powtarzalny`, paczka 10), narzędzia za Wypluffki (paczki po 50 użyć) i Wypluffkowy nawóz (paczka 10)
  trafiają do zapasu w portfelu, a Farma odbiera je przy wejściu (`useStock`, potem dodanie do gry i natychmiastowy
  zapis). Plan zapisany w `SowiaFarma/docs/Documentation.md` (rozdz. 13). Zmiany z Trójek niczego w Farmie nie psują —
  testy Farmy przechodzą na najnowszym `main`.

**2026-12-01 (Sowia Farma — dwie uwagi testera):**

- **Wykopywanie** — realny problem z obsługą: „Wykop” był tylko po przytrzymaniu kafelka. Teraz także: motyka wybrana
  na pasku + stuknięcie rośliny → opis rośliny z przyciskiem „Wykop” (podpowiedź i „Jak grać?” to mówią).
- **Zakup „×5”** — zakup działał (nasiona trafiały do plecaka), ale gra nic nie mówiła; teraz komunikat „Kupione: 5 ×
  … — w plecaku.”, przy towarze „w plecaku: N”, a kupione nasiona są od razu wybrane na pasku. Przypomnienie: podgląd
  nie zapisuje farmy — po przeładowaniu karty (także samoczynnym w tle) farma zaczyna się od nowa.
- Testy: Farma — 85 przeglądarkowych (nowy test obu uwag).

**2026-12-01 (Sowie Trójki — drugi etap; Twoje polecenie: „Zajmij się dodaniem nowych plansz, wprowadzeniem trybu
endless oraz dodaniem do zakupu Ruchu za Wypluffki.”):**

- **90 poziomów zamiast 45** — trzy nowe rozdziały: **Sowi Las** (46–60) z nową przeszkodą **Dymek Pracu** (szara
  chmurka z „?” zasłania kafelek; trójka obok go rozwiewa), **Kozie Góry** (61–75, plansze-góry i doliny) i **Nocne
  Niebo** (76–90, wszystko razem). **Każdy nowy poziom da się przejść na trzy gwiazdki bez dodatkowych ruchów** —
  sprawdza to test z komputerowym graczem. Kto ukończył poziom 45, ma od razu otwarty 46.
- **Tryb bez końca** — karta „∞ Bez końca” na górze mapy (otwiera się po poziomie 15): losowe etapy jeden po drugim,
  ruchy przechodzą na następny etap i dochodzą nowe (coraz mniej), coraz trudniejsze cele i przeszkody, **bez
  gwiazdek — liczy się rekord punktów** (widać go na mapie i w „Rekordach”). Komputerowy gracz bez kupowania kończy
  wędrówkę zwykle na 9–16 etapie.
- **Ruchy za Wypluffki — tylko w trybie bez końca:** w Sowim Butiku (Gry → Sowie Trójki) „Garść ruchów” (+5, 99 ●)
  i „Worek ruchów” (+15, 249 ●) — **można kupować wiele razy**, ruchy czekają w zapasie; gdy w wędrówce skończą się
  ruchy, okno „Ojej, koniec ruchów” pozwala wziąć 5 z zapasu, kupić 5 od razu albo zakończyć wędrówkę. Żyć nie ma.
- **Zakupy wielokrotne** (Twoja uwaga: „nasiona i narzędzia mają być kupowane wielokrotnie”) — wspólny mechanizm
  „zapasów” w Sowim Banku, gotowy także dla nasion i narzędzi Farmy; opis dla Farmy: Analiza 8, rozdz. 15.3
  (i Analiza 7b, rozdz. 12.5), żeby nikt nie budował drugiego.
- **Bezpieczeństwo bazy:** reguły Firestore **bez zmian** (nic nie musisz publikować); nowe pola tylko dochodzą
  (rekord trybu bez końca w zapisie gry, zapas ruchów w portfelu); nic nie jest kasowane; testy tylko na emulatorze.
- Przy okazji poprawiony błąd: gra po zużyciu ruchów z zapasu widziała stary stan portfela (z pamięci telefonu) —
  teraz w oknie końca ruchów czyta portfel świeżo z serwera.
- Testy: 513 jednostkowych, 12 reguł Firestore (emulator) i 819 przeglądarkowych (5 telefonów) — wszystkie zielone
  przed wypchnięciem na `main`. **Dla Ciebie:** testy T10–T12
  w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md).

## 0. Poprawki po testach z 2026-11-01 (etapy P1–P8)

Diagnoza i plan: `ANALIZA_4_Uwagi_z_testow_poprawki_i_rozbudowa.md`;
uwagi w tabeli „Uwagi z testów — 2026-11-01” w `UWAGI_WLASCICIELA.md` — wszystkie 15 mają stan ✅ z numerem commita.
Kolejność według Twojej odpowiedzi: P1 → P2 → P3 → P4 → P6 → P5 → P7 → P8.

| Etap | Co                                                                                                                                                                                                                                                                                          | Uwagi          | Commit na `main`                   |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ---------------------------------- |
| P1   | Sowi Butik: zakup i wybór koloru sowy się nie cofają, zapis od razu, 50 piórek przeprosin                                                                                                                                                                                                   | G3             | c38cbef, 1e9771c                   |
| P2   | duże liczby w Ogrodach („150 mln” zamiast „15 mln”), podpowiedzi w Łącz i Hoduj w dwóch wierszach, humbak mniej więcej raz na krainę, nowe zdjęcia zamiast podobnych                                                                                                                        | O5, L4, U1, G5 | ecf6e36, c25dafb, 8583f63, aad4394 |
| P3   | Sowie Ogrody: lista roślin do samego końca, „Rozwiń listę”, wybór tła ogrodu                                                                                                                                                                                                                | O4, O7         | 8ba7f5c                            |
| P4   | Sowie Ogrody: 8 nowych rozdziałów (7–14), 16 roślin, 24 ulepszenia, 26 nawozów, gałąź „Słońce”                                                                                                                                                                                              | O2, O3, O6     | 57baf87                            |
| P6   | Sowa w Chmurach: od 1900 m Mgławica, 7 krain z mitów świata i Sowie Zaświaty                                                                                                                                                                                                                | C2             | 803ab38                            |
| P5   | Łącz i Hoduj: bezpiecznik zapisu, poziomy 6–7 (diamentowy, tęczowy), 5 nowych roślin z Baobabem, 4 hybrydy, 6 pomieszczeń, Kram ogrodnika                                                                                                                                                   | L2, L3, L5     | 822c60d, 8f351ef                   |
| P7   | Galeria: 10 nowych zdjęć (nr 31–40) za nowe krainy, rozdziały, rośliny i pomieszczenia                                                                                                                                                                                                      | G4             | a549fdb, 651d539                   |
| —    | testy w GitHubie na maszynie z Ubuntu 24.04 (punkt 4.5)                                                                                                                                                                                                                                     | —              | f7dbb86                            |
| P8   | zamknięcie: ten plik, stan uwag, pytanie o zadanie 9.5 (punkt 3.1)                                                                                                                                                                                                                          | —              | commit „P8: …” z 2026-11-02        |
| 9.5  | Twoje decyzje: „b — usuń” — SowieGry niczego nie kasuje z pamięci przeglądarki (usunięte jednorazowe sprzątanie dawnych zapisów); „stare adresy gier (jeżeli już nie są potrzebne) też usuń” — usunięte `SowaRunner/`, `Sowa3/`, `SowaJumper/`, `SowiaSzklarnia/` i `SowieOgrody/nowa.html` | —              | 1711584, 4bb58ca                   |

**Zmiany niczego nie kasują z postępu.** Każda zmiana tylko dopisuje: nowe pola zapisu dostają wartości domyślne,
identyfikatory roślin, rozdziałów, pomieszczeń i zdjęć są tylko dopisywane na końcu (żadnego nie usunąłem ani nie
zmieniłem), a gra, która trafi na zapis z nowszej wersji (np. z drugiego telefonu ze świeższą wersją), nie kasuje
nieznanych rzeczy, tylko je odkłada (Łącz i Hoduj — schowek, Galeria — nieznane zdjęcia zostają w zapisie). Do
produkcyjnej bazy nic nie zapisywałem ręcznie ani testami — testy działają na emulatorze (`demo-sowiegry`) albo
w pamięci.

Każdy etap przed wypchnięciem przeszedł u mnie pełny `npm test` (składnia, ESLint, Prettier, HTML, testy jednostkowe
— dziś 320, reguły Firestore i testy przeglądarkowe w Chromium na emulatorze — dziś ok. 600).

### 0.1. Uwaga z 2026-11-11 (O8)

| Uwaga | Co                                                                                                                                                                                                                                                                                                                                                         | Commit na `main` |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| O8    | Sowie Ogrody: wszystkie posiadane rośliny w jednej linii (wcześniej najwyżej 12 w dwóch rzędach), o 20% większe i nigdy nie maleją; strzałki ‹ › po bokach ogrodu, przesuwanie palcem z rozpędem (na komputerze także mysz, klawisze ← → i kółko); nowa roślina i roślina pod ciężarówką Amic same wjeżdżają w widok; przesunięcie palcem nie zbiera liści | 8db8ec1          |

Zapis gry bez zmian — położenie półki nie jest zapisywane (po wejściu zawsze koniec linii), postęp zostaje.
Zmiana jest na `main` (2026-11-11, na Twoją prośbę „Wrzuć zmiany na Main”), więc też na stronie. Przed
wypchnięciem sprawdzone u mnie: składnia, ESLint, Prettier, HTML, testy jednostkowe, reguły Firestore i testy
przeglądarkowe w Chromium (5 profili telefonów i komputer, emulator Firestore); WebKit (Safari) sprawdzą testy
w GitHubie.

### 0.2. Uwagi z 2026-11-15 (O9–O12)

Uwagi od użytkownika (dosłownie w [`UWAGI_WLASCICIELA.md`](UWAGI_WLASCICIELA.md), tabela „Uwagi — 2026-11-15”),
zrobione od razu na Twoją prośbę („Zmiany wrzuć na gałąź Main. Kontynuuj pracę.”).

| Uwaga | Co                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Commit na `main` |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| O9    | 8 nowych rozdziałów 15–22 — krainy fantazji: Ogród czarownicy, Nawiedzony ogród, Zaczarowany las, Smocza dolina, Kryształowa grota, Łąka wróżek, Podniebny ogród, Drzewo świata — każdy z własnym, ruchomym tłem (np. chatka czarownicy z kociołkiem, duszki i nagrobki, wulkan i smok, latające wyspy); 16 roślin: rośliny czarownic i z legend (Belladonna, Mandragora, Tojad, Kwiat paproci, Naparstnica, Muchomor) i zmyślone (Upiorna dynia, Smocze drzewo, Ognisty kwiat, Kryształowa róża, Świecący dzwonek, Tęczowy tulipan, Chmurnik, Sowi storczyk, Feniksowy kwiat, Drzewo życia); dłuższe skróty liczb (do „decyld”) | cafc20d          |
| O10   | każda z 43 roślin ma własny rysunek (nowy plik `SowieOgrody/ogrod/plants.js`), żaden się nie powtarza — 11 pierwszych roślin (wcześniej ta sama roślinka w innych kolorach) i rośliny, które dzieliły kształt (Palma / Daktylowiec, Bambus / Lawenda, Sakura / Klon / Ostrokrzew, Grzybienie / Wiktoria); rośliny rosną i bujnieją przy 10, 25, 50 i 100 sztukach; część się rusza (kołysanie, migotanie, mruganie, spadające liście)                                                                                                                                                                                            | cafc20d          |
| O11   | po trzy ulepszenia w każdym nowym rozdziale (rośliny rozdziału ×2, wszystkie rośliny, efekt specjalny) i nawozy nowych roślin; nowe rodzaje efektów: więcej nasion (Eliksir obfitości), rzadsza ciężarówka Amic (Upiorny strach na wróble), częstsze złote kózki (Czterolistna koniczyna), dłuższa Zatoka Humbaka (Echo groty)                                                                                                                                                                                                                                                                                                   | cafc20d          |
| O12   | nowe ulepszenia za nasiona — dwie gałęzie drzewka prestiżu: „Magia” (Zaklęcie wzrostu — rośliny krain fantazji szybciej, Kocioł nasion — więcej nasion, Czar dojrzewania — produkcja ×2 także przy 50 i 10 sztukach) i „Przyjaciele” (Złota obroża — mocniejsze premie złotej kózki, Latarnia humbaka — dłuższa Zatoka, Bystra sowa zakupowa — Sowa zakupowa kupuje szybciej)                                                                                                                                                                                                                                                    | cafc20d          |

**Tempo gry:** ceny nowych roślin dobrałem symulatorem długiej gry (bot gra aktywnie, bez przerw): każdy z rozdziałów
15–22 to ok. 5–7 h, razem ok. 42–51 h po Księżycowym ogrodzie (rozdziały 7–14 z gałęzią „Magia” — ok. 30–35 h,
wcześniej ok. 43 h). Przy prawdziwej grze z przerwami potrwa to dłużej, ale ogród rośnie też, gdy gra jest
zamknięta. Jeśli tempo będzie za wolne albo za szybkie — wystarczy napisać.

**Nic nie ginie:** zapis bez zmian (`saveVersion` 3) — rozdziały, rośliny, ulepszenia i węzły drzewka tylko dopisane
na końcu list. Kto ukończył Księżycowy ogród, przy następnym wejściu ma rozdział 15 (Ogród czarownicy). Zdjęcie
Galerii nr 36 dalej za 14 rozdziałów (opis zmieniony na „Ukończ 14 rozdziałów Sowich Ogrodów — do Księżycowego
ogrodu włącznie”) — kto je ma, zachowuje je.

**Sprawdzone u mnie przed wypchnięciem:** składnia, ESLint, Prettier, HTML, testy jednostkowe (333, w tym nowe:
dane i rysunki 43 roślin, nowe ulepszenia, drzewko „Magia” i „Przyjaciele”, symulator 22 rozdziałów), reguły
Firestore i testy przeglądarkowe w Chromium na 5 profilach telefonów i komputerze (emulator Firestore), w tym nowy
test: ogród po 14 rozdziałach przechodzi do Ogrodu czarownicy bez strat. WebKit (Safari) sprawdzą testy w GitHubie.
Rysunki roślin i tła obejrzałem na zrzutach ekranu i zmierzyłem: najdroższa roślina rysuje się w ok. 0,1 ms.

**Testy w GitHubie — przebieg 258 (6844d4f): ✅** 1179 testów w Chromium i WebKit (44,8 min). Wszystkie testy Sowich
Ogrodów — także nowe (Ogród czarownicy po 14 rozdziałach, półka z 43 gatunkami) — przeszły od razu, również w WebKit
(silnik Safari z iPhone'a). Cztery testy przeszły dopiero w powtórce — to znane niestabilne testy WebKit z innych gier
(punkt 4.3 d), niezwiązane z tą zmianą: Sowia Ucieczka — start i skok (iPhone 13 pionowo i poziomo) oraz wyzwanie
dnia (iPhone 13), Łącz i Hoduj — Kram ogrodnika (iPhone 13 poziomo; przycisk Kramu nie pojawił się w 30 s).

### 0.3. Zadanie z 2026-11-22 (N1, G6, D1, G7) — decyzje i kolejność prac

Prośba i zgłoszenie dosłownie: [`UWAGI_WLASCICIELA.md`](UWAGI_WLASCICIELA.md), tabela „Prośby i uwagi — 2026-11-22”.

| #   | Co                                                                                                                                                                                                      | Wynik analizy                                                                                                                                                                                                                                                                                                                                                                                                                 | Stan                                                                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| G6  | „jak się za dużo dzieje na ekranie to gra laguje” (zwłaszcza Sowie Ogrody; „zawiesza się przesuwanie roślin”)                                                                                           | przyczyną jest rysowanie całego obrazu od nowa co klatkę w podwójnej ostrości (logika i panel są lekkie — bez rysowania gra ma 60 kl./s nawet na „wolnym telefonie”); Ogrody na symulowanym średnim telefonie: 43 kl./s w spokoju, 24–28 w Zatoce Humbaka; Łącz i Hoduj z pełną planszą 18–24; Sowie Tory 17 (na słabszym telefonie gra zwalnia o ok. 12%); próbne poprawki dają w Ogrodach 55–60 kl./s, w Łącz i Hoduj 49–55 | ✅ odpowiedzi 2026-11-22 (rozdz. 10 Analizy 6) — ⏳ wdrożenie W0–W8 (krok 3)                                                          |
| N1  | nowa gra „match 3” z sową z boku ekranu, reagującą na postępy (radośniej przy combo); kafelki z istniejących grafik, każdy rodzaj z własnym tłem (kolor + kształt)                                      | projekt „Sowie Trójki”: 6 rodzajów kafelków (liście, humbak, kózka, truskawka, storczyk) na tłach różnych kształtów i kolorów, 4 moce i ich połączenia, przeszkody Pracu i Amic, jajka i pisklęta, skala radości Sówki 0–5, Sowia pomoc, 45 poziomów na start, bez żyć i płatności; plan M0–M7 (ok. 3–4 tygodnie)                                                                                                             | ✅ decyzje 2026-11-22 (rozdz. 19 Analizy 5) — ⏳ budowa podglądu (krok 4); reguły Firestore do skopiowania: Załącznik B               |
| D1  | Sowia Dziupla zamiast menu głównego (tablica korkowa z grami, szafa, Dekorator Dziupli, przedmioty odblokowywane w grach; roślinki z gier na półce w co najmniej 3 miejscach; wygląd dziupli do wyboru) | projekt: Dziupla jako ekran startowy (podgląd, potem przełączenie), ozdoby z postępu w grach i za piórka, zapis w profilu bez zmiany reguł, plan D0–D7 (ok. 10–14 dni)                                                                                                                                                                                                                                                        | ✅ analiza 2026-11-22 (`ANALIZA_7_Sowia_Dziupla.md`) — czeka na odpowiedzi (rozdz. 16); budowa jako osobne zadanie po Sowich Trójkach |
| G7  | Galeria: nowe zdjęcia sów, kóz, wielorybów i roślin ozdobnych z Pexels                                                                                                                                  | —                                                                                                                                                                                                                                                                                                                                                                                                                             | ✅ 2026-11-23 — 15 zdjęć (nr 41–55) i filtr rodzaju w Galerii (punkt 0.5)                                                             |

**Kolejność prac (Twoja decyzja) i miejsce wznowienia** — aktualizuję po każdym kroku:

| Krok | Co                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Stan                                                                                                      |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| 1    | dokumentacja: telefon użytkownika i odpowiedzi w Analizie 6 (rozdz. 10, limit 60 kl./s dla ekranu 120 Hz), decyzje w Analizie 5 (rozdz. 19, rozdz. 14.4 zgodny z Analizą 6, pełne reguły w Załączniku B, bramka zapisu 13.1a), styl „mrugająca sówka jako kwiat” (`docs/Documentation.md`, dokumentacja Sowich Ogrodów, Analiza 5 rozdz. 12), `UWAGI_WLASCICIELA.md`, ten plik                                                                     | ✅ 2026-11-22                                                                                             |
| 2    | analiza Sowiej Dziupli (`ANALIZA_7_Sowia_Dziupla.md`) z makietą (`ANALIZA_7_dziupla_makieta.png`): tablica korkowa z grami, Szafa, Dekorator, półka z co najmniej 3 roślinkami z gier, wygląd dziupli do wyboru; 8 pytań w rozdz. 16                                                                                                                                                                                                               | ✅ 2026-11-22                                                                                             |
| 3    | poprawki wydajności W0–W8 (Analiza 6): automat płynności i limit 60 kl./s we wszystkich grach, Ogrody i Łącz i Hoduj warstwami z obrazkami roślin, Zatoka bez ogrodu pod wodą, rekwizyty Torów z obrazków, HUD 10×/s, ustawienie „Płynność” (menu i pauza, zapamiętane na urządzeniu), propozycja oszczędzania baterii, licznik `?perf=1`, skrypt `scripts/perf-bench.cjs`, testy `plynnosc` (jednostkowe i e2e), dokumentacja; pomiar niżej (0.4) | ✅ 2026-11-22 (8dbc30f, 79eb786, dokumentacja)                                                            |
| 4    | nowa gra Sowie Trójki jako podgląd (Analiza 5, M1–M6), nowe zdjęcia Galerii                                                                                                                                                                                                                                                                                                                                                                        | ✅ 2026-11-23 (punkt 0.5)                                                                                 |
| —    | jeden PR na `main` z całością (pełny `npm test` u mnie, testy w GitHubie zielone)                                                                                                                                                                                                                                                                                                                                                                  | ✅ 2026-11-23 ([CuteLittleGoat/SowieGry#14](https://github.com/CuteLittleGoat/SowieGry/pull/14), 0c7292f) |
| M5   | Sowie Trójki w menu i z zapisem, po akceptacji podglądu i publikacji reguł (punkt 0.6)                                                                                                                                                                                                                                                                                                                                                             | ✅ 2026-11-23                                                                                             |

**Bezpieczeństwo produkcji** (Twoja prośba z 2026-11-22): testy tylko na emulatorze i w pamięci; zapis postępu
i jego format bez zmian w krokach 1–3; nowa gra niczego nie zapisuje do bazy, dopóki nie potwierdzisz publikacji
reguł (bramka zapisu — Analiza 5, rozdz. 13.1a).

### 0.4. Krok 3 — poprawki wydajności (W0–W8) — wynik

Co zrobione: `ANALIZA_6_Wydajnosc_lagi.md`, rozdział 11; opis techniczny:
`docs/Documentation.md` („Płynność — Analiza 6”) i dokumentacje gier. **Zapis postępu bez zmian** — nowe ustawienie
„Płynność” leży tylko w pamięci telefonu (wpis urządzenia), nie w bazie.

Pomiar w Chromium bez karty graficznej (profil Twojego telefonu: 393 × 873 px, gęstość 2,75; procesor spowolniony
4 razy — „średni telefon”), `node scripts/perf-bench.cjs`, klatki na sekundę (60 = płynnie):

| Gra — scenariusz                                     | Przed   | Po                                               |
| ---------------------------------------------------- | ------- | ------------------------------------------------ |
| Sowie Ogrody — stukanie / zdarzenia / wszystko naraz | 33–38   | 56–57                                            |
| Sowie Ogrody — przesuwanie półki                     | 42–43   | 59                                               |
| Sowie Ogrody — Zatoka Humbaka                        | 24–28   | 59                                               |
| Łącz i Hoduj — pełna plansza / przeciąganie          | 24 / 22 | 43 / 42                                          |
| Sowie Tory — bieg                                    | 17–21   | 38–41 (przy ×6: 12 → 17, gra nie gubi już czasu) |
| Sowia Ucieczka, Sowa w Chmurach                      | 37–48   | 44–49 (bez zmian w granicach rozrzutu)           |

Wygląd bez zmian (porównanie zrzutów przed / po). Testy u mnie: składnia, ESLint, Prettier, HTML, 341 testów
jednostkowych, reguły Firestore, 598 testów przeglądarkowych w Chromium (5 profili telefonów i komputer, emulator)
przed rekwizytami Torów i 195 po nich (gry, menu, laboratorium) + 14 nowych testów `plynnosc` — wszystkie zielone;
WebKit (Safari) sprawdzą testy w GitHubie. **Dla Ciebie:** testy P1–P3 w [`TESTY_NA_TELEFONIE.md`](TESTY_NA_TELEFONIE.md)
(pomiar licznikiem `?perf=1` na Twoim Redmi — przyślij zrzut ekranu z licznikiem).

### 0.5. Krok 4 — Sowie Trójki (podgląd) i Galeria (G7) — wynik

**Sowie Trójki** — według `ANALIZA_5_Nowa_gra_Sowie_Trojki_match3.md`
(etapy M1–M6 jako podgląd); instrukcja dla gracza: [`SowieTrojki/docs/README.md`](../SowieTrojki/docs/README.md),
opis kodu: `SowieTrojki/docs/Documentation.md`.

- **Gra:** zamiana sąsiednich kafelków (przesunięcie palcem albo dwa stuknięcia, także klawiatura), 6 rodzajów
  kafelków na tłach różnych kształtów i kolorów (Liść Monstery, złoty liść, humbak, kózka, truskawka i mrugający
  Sowi storczyk), moce Pióro / Pisklę / Bąbel / Tęczowy liść i 7 połączeń dwóch mocy, przeszkody Pracu i Amic
  (karteczki, skrzynie, kanister, telefon, taśma), jajka do gniazd, dziury w planszy, samo mieszanie bez ruchów.
- **45 poziomów** w 3 rozdziałach (Sowia Łąka, Ogródek Sówki, Staw Humbaka), „piła” trudności; liczba ruchów
  i progi gwiazdek ustawione symulatorem (gracz „rozsądny, nie idealny”); karty „Nowość” przed nowymi rzeczami
  i ręka z podpowiedzią na pierwszych poziomach.
- **Sówka** na gałęzi pod planszą (poziomo — z lewej): 5 stopni radości (podskok → skrzydła → podwójny skok → salto
  z gwiazdkami w oczach → lot nad planszą), dymki (najwyżej raz na 2 s), „hu-hu”, przytulanie pisklęcia, smutek
  tylko na chwilę, sen po 40 s; **Radość Sówki** → **Sowia pomoc** (3 Pióra bez zabierania ruchu).
- **Koniec poziomu:** Humbaczy Finał (pozostałe ruchy → Pióra) i 1–3 gwiazdki; przy ¾ celu prezent +3 ruchy;
  bez żyć — „Spróbuj jeszcze raz” od razu; **Tryb Przytulny** (pauza → Ustawienia) — nie da się przegrać.
- **Ekran:** telefon w pionie (pole planszy ≥ 34 px nawet na 320 × 568), poziomo (Sówka z lewej, cele z prawej),
  pauza i ustawienia wspólne z innymi grami, licznik `?perf=1`. Pomiar płynności (profil Twojego Redmi, procesor
  ×4): ruch za ruchem 54 kl./s, w spoczynku plansza się nie przerysowuje (wątek 56% zamiast 86%).
- **Bezpieczeństwo:** gry nie ma w rejestrze ani w `GAME_IDS`, więc niczego nie zapisuje w bazie; dodatkowo bramka
  zapisu w SowieCloud odrzuca dokumenty gier spoza listy (Analiza 5, rozdz. 13.1a). Test e2e sprawdza na emulatorze,
  że po wygranej w bazie nie ma dokumentu `trojki`.

**Galeria (G7):** zdjęcia nr 41–55 z Pexels (autorzy w `Obrazki/README.md`): 3 sowy gatunków, których w Galerii nie
było (puszczak mszarny, syczek, śnieżna z bliska), 4 kozy, 4 humbaki, 4 rośliny ozdobne (Monstery i storczyki).
Wymagania: 12. poziom Akademii, 12 osiągnięć, rozdziały Sowich Ogrodów (11, 18, 20, wszystkie 22), 40 i 80 złapanych
kózek, 2500 m w Sowie w Chmurach, 15 kózek i 8 hybryd w Łącz i Hoduj, 15 / 30 / 50 rejsów z humbakiem, 3 ukończone
kampanie Sowich Torów (opis każdego w `docs/Documentation.md`). W zakładce „Galeria” drugi rząd filtrów: **Sowy, Kozy,
Humbaki, Rośliny**. Zdjęcia za Sowie Trójki dojdą z kartą gry w menu (M5) — ✅ nr 56–58 (punkt 0.6).

Testy u mnie: ESLint, Prettier, HTML, 369 testów jednostkowych (w tym nowe: plansza, poziomy i symulator, Sówka
i zapis), testy przeglądarkowe Sowich Trójek (8 scenariuszy × 5 profili telefonów), Galerii i menu na emulatorze —
zielone; pełny `npm test` przed PR.

### 0.6. Etap M5 — Sowie Trójki w menu i z zapisem — wynik (2026-11-23)

Po Twojej wiadomości („wszystkie testy z pliku zrobione i wszystko działa. Rules opublikowałem. Wygląd
zaakceptowany.”) i po przeniesieniu bazy do projektu `sowiegry-1e1f9` (reguły nowego projektu mają już grę `trojki`):

- **Menu:** szósta karta **Sowie Trójki** („6. Las”, „Nowe!”) z ruchomym obrazkiem (Sówka i plansza 3 × 3, w której
  znika i spada kolumna liści), rekord „Poziom N · ⭐ M”, „Jak grać?” (7 kart — także w zakładce „Jak grać”),
  „Rekordy” w zakładce „Sowa” (najwyższy poziom, gwiazdki, poziomy na 3 gwiazdki, najlepsze combo, wyklute pisklęta),
  „Powtórz samouczki” obejmuje też karty „Nowość” w Trójkach; wersja demo też ma kartę Trójek (bez zapisu).
- **Zapis:** dokument gry `sowiegry/profil/sowiegry_gry/trojki` (po końcu poziomu i przy przejściu do innej
  aplikacji; tylko gdy coś się zmieniło); na starcie otwarty poziom 1, każda wygrana otwiera następny. **Dwa
  telefony:** gdy drugi telefon zapisze nowszy stan, gra łączy oba (więcej gwiazdek, dalszy poziom, większe liczniki)
  zamiast pytać „Nowszy postęp?” — nic się nie cofa.
- **Sowia Akademia:** zadania dnia „Wygraj 2 poziomy w Sowich Trójkach”, „Zrób combo ×4…”, „Sprowadź jajko do
  gniazda…”; osiągnięcia **Trójkowa sówka** (3 gwiazdki na 15 poziomach) i **Sowie gniazdo** (10 piskląt) — razem 15;
  „Pierwsze kroki” i zdjęcie 26 („Odwiedź każdą z sześciu gier”) liczą też Trójki — kto je już ma, zachowuje je
  (zdobyte osiągnięcia i zdjęcia nigdy się nie cofają).
- **Galeria:** 58 zdjęć — nowe nr 56 pisklę puszczyka (10 wyklutych piskląt), 57 fioletowy storczyk (60 gwiazdek),
  58 kozioł z profilu (wszystkie 45 poziomów); autorzy w `Obrazki/README.md`.
- **Znalezione i poprawione przy M5:** strona gry nie miała znacznika `data-sowie-game`, bez którego Sowia Akademia
  na stronie w ogóle nie powstaje — wizyty i wyniki z Trójek nie liczyłyby się do zadań, osiągnięć ani Galerii.
  Dodane, a test architektury pilnuje znacznika na stronach wszystkich gier; komunikaty Akademii i Galerii są
  w grze widoczne (także nad oknem wygranej).
- **Bezpieczeństwo produkcji:** wszystkie testy tylko na emulatorze i w pamięci (bezpiecznik w testach przerywa każde
  połączenie z prawdziwą bazą); istniejący dokument `sowiegry/meta` nie jest nadpisywany; dzisiejsze zadania dnia
  zostają (są zapisane w profilu), nowa pula zadań działa od następnego dnia.

Testy u mnie: pełny `npm test` — składnia, ESLint, Prettier, HTML, 376 testów jednostkowych, 8 testów reguł i kopii
bazy na emulatorze, 689 testów przeglądarkowych (Chromium: 5 profili telefonów i komputer, emulator Firestore) —
wszystkie zielone. WebKit (Safari) sprawdzą testy w GitHubie po wypchnięciu na `main`.

**Testy w GitHubie (WebKit):** przebiegi 262 (krok 4) i 263 (przeniesienie bazy) skończyły się błędem — nie przez gry,
tylko przez testy zależne od tempa klatek, a WebKit na maszynie GitHuba rysuje czasem 2–3 klatki na sekundę: pomiar
płynności Ogrodów i Łącz i Hoduj (za mało klatek w oknie 1,5 s; automat płynności zmieniał ostrość w trakcie pomiaru),
oczekiwanie 5 s na koniec powitania Sówki w Trójkach, zgubione pierwsze kliknięcie portfela w Łącz i Hoduj. Poprawione
w testach (gry bez zmian): pomiar do co najmniej 6 klatek z przypiętym poziomem automatu, w Trójkach 60 s na test,
15 s na spokój Sówki i dokańczanie animacji hakiem `settle`, w Łącz i Hoduj ponowne stuknięcie portfela, gdy okno nie
pojawi się w 3 s. Opis: `docs/Documentation.md` (`plynnosc.spec.js`), dokumentacje Trójek i Łącz i Hoduj (Testy).

### 0.7. 2026-11-23: Analiza 8 (Sowia Farma) i „zacięte” testy w GitHubie

**Analiza 8 — Sowia Farma (N2):** `ANALIZA_8_Nowa_gra_Sowia_Farma.md` — projekt
gry na podstawie Twojej prośby, atlasu mechanik czterech gier i krótkiego przeglądu w internecie (sterowanie na
telefonie, gry „cozy” bez staminy, sowy-straszaki na gołębie). Makieta (telefon w pionie): farma z podlewaniem
przeciągnięciem palca, dom z gałęzią do spania i telewizorem, miasteczko ze sklepem kóz i targiem humbaka. Bez zmian
w kodzie gier. Plan F0–F10 (ok. 44–50 dni pracy), budowa po Sowiej Dziupli; pytania — rozdz. 20 analizy.

**Testy w GitHubie — co się stało z przebiegiem 265:**

| Przebieg | Commit                            | Wynik               | Co pokazuje log                                                                                                                                                                                              |
| -------- | --------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 263      | 8c178d5 (przeniesienie bazy)      | ❌                  | testy płynności i Trójek w WebKit (poprawione w 3bb01ca)                                                                                                                                                     |
| 264      | cd42d97 (stan prac M5)            | ❌ po 54 min        | 1346 przeszło, 12 niestabilnych przeszło w powtórce, **6 nie przeszło**: 5 × „Sowie Trójki: wygrana … po ponownym otwarciu” (wszystkie telefony WebKit) i 1 × pomiar płynności Ogrodów (Pixel 7, WebKit)     |
| 265      | 3bb01ca (poprawki testów WebKit)  | anulowany po 55 min | **nie był zawieszony** — doszedł do testu 1351 z 1364 (ok. 1 minuta do końca); pomiar płynności już przechodził, ale „Sowie Trójki: wygrana …” znowu nie przeszedł na 5 telefonach WebKit (także w powtórce) |
| 266      | 7a1678a (Twój plik z mechanikami) | ❌ po 48 min        | 1354 przeszło (44,7 min testów), 5 niestabilnych przeszło w powtórce, **nie przeszedł tylko** „Sowie Trójki: wygrana …” na 5 telefonach WebKit — potwierdzenie przyczyny                                     |

- **Dlaczego to trwa prawie godzinę:** ok. 1360 testów w Chromium i WebKit na 5 profilach telefonów i komputerze,
  na dwóch procesach — same testy ok. 45–47 minut, instalacja przeglądarek 5–10 minut. Limit to 75 minut, więc
  przebieg, który „kręci się” 55 minut, zwykle jest tuż przed końcem.
- **Przyczyna czerwonego wyniku:** test wygranej w Sowich Trójkach na końcu **przeładowywał stronę**
  (`page.reload`). WebKit zgłasza wtedy przerwane długie zapytania do bazy (emulatora Firestore) jako błędy strony
  („…due to access control checks”), a test wymaga zera błędów. To ten sam znany problem co wcześniej w Sowich Torach
  i w rekordach (punkt 4.3 a) — **gra działa dobrze**.
- **Poprawka (tylko test):** ponowne otwarcie gry w **nowej karcie** tego samego telefonu zamiast przeładowania
  (`tests/e2e/telefon/trojki.spec.js`), jak w `tory.spec.js` i `rekordy.spec.js`. U mnie w Chromium: wszystkie testy
  Trójek przechodzą (18 / 18, iPhone SE i Pixel 7, emulator); WebKit sprawdzi GitHub po wypchnięciu na `main`.
- **Propozycja:** rozdzielić testy w GitHubie na dwie równoległe części (Chromium i WebKit) — ok. 30 minut zamiast
  prawie godziny (Analiza 8, pytanie 16). Nie zmieniam tego bez Twojej zgody. → **2026-11-24: „zostawiam Tobie”** —
  krok T0 przed Dziuplą, z WebKitem tylko na profilach iPhone (punkt 0.8).

### 0.8. 2026-11-24: Wypluffki (Analiza 7b), decyzje do Analiz 7, 7b i 8 i kolejność prac

**Analiza 7b — Wypluffki (W1):** `ANALIZA_7b_Mikroplatnosci.md` — udawane
mikropłatności jako parodia „bez natręctwa”:

- wspólny Sowi Butik: piórka za granie, Wypluffki od admina, a za Wypluffki tylko wygląd;
- „Doładuj Wypluffki” z obrazkiem Sówki robiącej „HU HU!” na kozę (dowód wpłaty do zrzutu ekranu);
- panel admina https://cutelittlegoat.github.io/SowieGry/Admin/ z hasłem `KoziAdmin` w kodzie;
- portfel w nowej kolekcji `sowiegry_wypluffki` z prostymi regułami (jeden gracz i jeden admin — bez zaawansowanych
  zabezpieczeń; sprawdzone na emulatorze);
- w przyszłości w panelu: kopia zapasowa danych z Firestore do pliku i przywracanie z pliku (etap W10).

Bez zmian w kodzie gier.

**Twoje decyzje** (dosłownie w [`UWAGI_WLASCICIELA.md`](UWAGI_WLASCICIELA.md), tabela „Prośby, uwagi i decyzje —
2026-11-24”):

| Analiza           | Najważniejsze decyzje                                                                                                                                                                                                                                                                                                                           | Gdzie     |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| 7 — Sowia Dziupla | Dziupla zastępuje menu (bez „Prostego widoku”); tablica w pionie; półka 3 + 2 miejsca (także za Wypluffki); ozdoby za granie, piórka i Wypluffki; automatyczny widok za oknem; demo tylko z grami; budowa na Twoje polecenie; doniczki stoją na półce (D1a)                                                                                     | rozdz. 16 |
| 7b — Wypluffki    | hasło panelu `KoziAdmin` w kodzie (bez maili); „Banki nie akceptują wypluffków”; „Parodia, ale bez natręctwa”; kolejka hu-hu, pakiety i ceny, jajko-niespodzianka, „Udostępnij obrazek”, VIP — tak; rzeczy do Farmy dopiero po Farmie; prezent powitalny; bez zaawansowanych zabezpieczeń; w przyszłości kopia zapasowa i przywracanie w panelu | rozdz. 19 |
| 8 — Sowia Farma   | waluta „Dziupaki”; pory roku z furtką (rośliny sezonowe, mrozy); pełny plecak — ostrzeżenie i opróżnianie przez gracza; jakość plonów i nawozy jakości (u kozy i za Wypluffki); przyjaźnie w drugim etapie; etapy i testy według mnie; po pierwszej wersji audyt kodu (A1 → etap F11)                                                           | rozdz. 20 |

**Kolejność prac** (Twoja decyzja: „Proponuję zacząć od wdrożenia mikropłatności i dziupli. Farmę dodamy później.”)
— start na Twoje polecenie („Pracę nad wdrożeniem sklepu i butiku zaczniemy potem. Czekaj na moje polecenie.”) —
**polecenie przyszło 2026-11-24: „Ok. Rozpoczynamy pracę nad rozbudową gier.”**; aktualizuję po każdym kroku:

| Krok         | Co                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Stan                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T0           | testy w GitHubie w dwóch równoległych częściach (jakość + Chromium, WebKit), WebKit tylko na profilach iPhone — ok. 25 min zamiast 55 (Analiza 8, rozdz. 17.4)                                                                                                                                                                                                                                                                                                                                                                                    | ✅ 2026-11-24 — `playwright.config.js` (`SOWIE_E2E_SILNIK`, `WEBKIT_PROFILES`), `.github/workflows/js-check.yml` (zadania `quality` i `webkit`), `npm run test:browser`; testów przeglądarkowych 1094 zamiast 1364 (Chromium 689, WebKit 405); przebieg 271 w GitHubie zielony w **26,5 min** (zadanie `quality` 18,5 min, `webkit` 26 min) zamiast ok. 47–55 min — **2026-11-29 zadanie `webkit` usunięte** (decyzja T1: bez osobnych testów pod iOS i Safari), zostaje jedno zadanie `quality` w Chromium |
| W1           | logika Wypluffków: `shared/meta/wypluffki.js` (katalog 69 rzeczy, pakiety, VIP, oferta dnia, kod HU, jajko), portfel w SowieCloud (`SowieCloud.bank`: odczyt i nasłuch, transakcje zakupu i operacji panelu, prośby, hasło „KoziAdmin”), `firestore.rules` z częścią „Wypluffki” (do publikacji w W2), kopia bazy z portfelem, testy (20 jednostkowych, 4 reguł, kopia na emulatorze), dokumentacja                                                                                                                                               | ✅ 2026-11-24 — gracz niczego jeszcze nie widzi (Butik i Dziupla w kolejnych etapach)                                                                                                                                                                                                                                                                                                                                                                                                                       |
| W2           | **panel admina** https://cutelittlegoat.github.io/SowieGry/Admin/ (hasło „KoziAdmin”): założenie portfela z prezentem, „Hu-hu w kolejce” (zatwierdź / inna kwota / odrzuć — każda prośba tylko raz), doładowanie ręczne i korekta, zwroty zakupów, ogłoszenie i promocja, historia; `sw.js` v16 (panel zawsze z sieci), instrukcja `Admin/docs/README.md`, test e2e na telefonach                                                                                                                                                                 | ✅ 2026-11-24 — **dla Ciebie:** opublikuj reguły z Analizy 7b, Załącznik B (= `firestore.rules`), wejdź do panelu, załóż portfel z prezentem i zrób test SB1 (`TESTY_NA_TELEFONIE.md`)                                                                                                                                                                                                                                                                                                                      |
| D1           | Sowia Dziupla — dane i zasady: `shared/dziupla/items.js` (13 miejsc, 53 ozdoby za granie i piórka + 22 za Wypluffki, półka 3–5 miejsc), `state.js` (`profil.dziupla`, odblokowania z liczników Akademii, piórek, Wypluffków i Galerii, 81 roślinek z gier na półkę, co stoi w pokoju), Łącz i Hoduj zapisuje liczbę połączeń w podsumowaniu, 10 testów jednostkowych                                                                                                                                                                              | ✅ 2026-11-24 — gracz jeszcze nic nie widzi                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| W3 (makieta) | obrazek „Sówka robi HU HU! na kozę” — dowód wpłaty w trzech wariantach pakietów: `ANALIZA_7b_huhu_makieta.png` (Analiza 7b, rozdz. 7.5)                                                                                                                                                                                                                                                                                                                                                                                                           | ✅ zaakceptowana z poprawkami 2026-11-29 (W1f: „Hu Hu” w wariancie cichym, skrzydła, „Kozi Admin”, bez podpowiedzi o zrzucie; warianty według kwoty: do 499, 500–4999, od 5000)                                                                                                                                                                                                                                                                                                                             |
| D2           | **podgląd Sowiej Dziupli** `dziupla.html` (Ustawienia → „Wypróbuj Sowią Dziuplę”): górny pasek z piórkami i Wypluffkami, ściana z lampą, obrazkiem z Galerii, półką (doniczki stoją na desce — D1a) i oknem, tablica korkowa z kartami gier, podłoga z szafą, Wypluffkomatem, Sówką i rośliną, dolny pasek; mieści się od 320 px, poziomo — dwie kolumny                                                                                                                                                                                          | ✅ 2026-11-29 — Szafa i Więcej prowadzą na razie do zwykłego menu, Dekorator — etap D4                                                                                                                                                                                                                                                                                                                                                                                                                      |
| W3           | **„Doładuj Wypluffki”**: pakiety, metoda płatności (karta i BLIK — „Banki nie akceptują wypluffków”), „Przetwarzanie płatności…”, dowód wpłaty z obrazkiem hu-hu na kozę w trzech wariantach według kwoty, „wyślij go Koziemu Adminowi”, „Udostępnij obrazek”, kolejka najwyżej 3 próśb                                                                                                                                                                                                                                                           | ✅ 2026-11-29 — **dla Ciebie:** test SB3 (po publikacji reguł)                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| D3 + W4      | **Szafa** (gatunki, stroje, skórki; ślad, głos i taniec — „Wkrótce”) i **wspólny Sowi Butik** w Dziupli: dwie waluty, zakładki Sówka / Dziupla / Gry / Wypluffki, filtr waluty, oferta dnia z odliczaniem, ogłoszenie i promocja admina, paragon, „Brakuje Ci… Może hu-hu na kozę?”, wyciąg z konta, regulamin, kantor, Sowi Klub (rysunki ryb, Śledź — uwaga V1), „wpłynęło…”, ulotka oferty dnia na tablicy, skórki widoczne we wszystkich grach (`linkSpecies`), zwrot w panelu cofa skórkę; tylko rzeczy z gotowym wyglądem do kupienia (W4a) | ✅ 2026-11-29 — **dla Ciebie:** testy SB5, D2, SB2                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| D4           | **Dekorator Dziupli**: lista miejsc, wybór roślinek z gier na półkę (także stuknięciem miejsca), obrazek z Galerii, ozdoby za granie / piórka / „Premium ✨”, „Pusto” i „Przywróć domyślne”; bez rysunku — „Wkrótce”                                                                                                                                                                                                                                                                                                                              | ✅ 2026-11-29 — **dla Ciebie:** test D3                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| D7a          | **Sowia Dziupla ekranem głównym** (Twoja decyzja z 2026-11-29): `index.html` = Dziupla, dawne menu → `menu.html` (Galeria i „Więcej”), demo bez Dziupli, PWA v18; poprawka uciętych liści (D1b)                                                                                                                                                                                                                                                                                                                                                   | ✅ 2026-11-29 — usunięcie dawnego menu w D7, gdy Akademia, Rekordy, Jak grać, Galeria i Ustawienia będą w Dziupli (D6)                                                                                                                                                                                                                                                                                                                                                                                      |
| D + W        | Sowia Dziupla z Wypluffkami — etapy D1–D7 i W1–W9 przeplatane (Analiza 7b, rozdz. 17.2): logika i reguły → panel admina (Ty publikujesz reguły) → scena Dziupli → „Doładuj Wypluffki” → Szafa, Dekorator i Butik → grafiki do akceptacji → wygląd w grach → przełączenie menu po Twoich testach                                                                                                                                                                                                                                                   | ⏳                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| W10          | kopia zapasowa danych z Firestore do pliku i przywracanie z pliku w panelu admina (Analiza 7b, rozdz. 8.3)                                                                                                                                                                                                                                                                                                                                                                                                                                        | ✅ zrobione 2026-12-20 (punkt 6.2)                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| F1           | Sowia Farma — logika: katalogi (53 rośliny, narzędzia, urządzenia, nawozy, ulepszenia, miasteczko, listy), czynności, noc `advanceDay`, pogoda, szkodniki, ekonomia, zapis (normalizacja), gracz-symulator i `scripts/farma-symulacja.mjs`, testy jednostkowe; narzędzia za Wypluffki z ograniczoną liczbą użyć (W8a)                                                                                                                                                                                                                             | ✅ 2026-11-29 — na `main`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| F2           | Sowia Farma — podgląd `SowiaFarma/`: mapa farmy, Sówka (przelot, przeciąganie, klawiatura), kamera, pasek, HUD, sen i Poranek, arkusze domu, szklarni i miasteczka, rysunki zastępcze, testy e2e (5 telefonów)                                                                                                                                                                                                                                                                                                                                    | ✅ 2026-11-30 — na `main`; test F1 zaliczony 2026-11-30                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| AP1–AP3      | panel admina: kolejka, „Załatwione”, zakupy i historia — ostatnie 30 dni; zwijane „Ostatnie zakupy gracza”; przycisk „Reset” ogłoszenia i promocji                                                                                                                                                                                                                                                                                                                                                                                                | ✅ 2026-11-30 — na `main`; **dla Ciebie:** test AP (`TESTY_NA_TELEFONIE.md`)                                                                                                                                                                                                                                                                                                                                                                                                                                |
| F3           | Sowia Farma — grafiki farmy (rośliny pola i ogrodu z etapami i plonami, podłoże, płoty, dom, szklarnia, obiekty, urządzenia; `ANALIZA_8_farma_grafiki_F3.png`), Sówka ląduje tylko na wolnych kafelkach i okrąża budynki przy przeciąganiu, roślina premium Kalafior (nasiona za Wypluffki, z niespodzianką)                                                                                                                                                                                                                                      | ✅ 2026-11-30 — grafiki zaakceptowane; **dla Ciebie:** test F3 (`TESTY_NA_TELEFONIE.md`)                                                                                                                                                                                                                                                                                                                                                                                                                    |
| F4           | Sowia Farma — wnętrza domu (pokoje według rozbudowy, doniczki na parapetach i półkach, meble, telewizor, skrzynia, miejsce do spania) i szklarni (stoły jak grządki, palmiarnia, staw) jako sceny na płótnie                                                                                                                                                                                                                                                                                                                                      | ✅ 2026-12-01 — na `main`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| F5           | Sowia Farma — ulica Sowiogrodu na płótnie: drogowskaz z farmy, pięć sklepów z mieszkańcami (zamknięte z kłódką rangi), tablica ogłoszeń, port z pomostem, straganem targu i humbakiem Heniem                                                                                                                                                                                                                                                                                                                                                      | ✅ 2026-12-01 — na `main`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| F6           | Sowia Farma — ekwipunek: rysowane ikony narzędzi (kolor poziomu, narzędzia za Wypluffki) i rzeczy, plecak w grupach z kreską zapełnienia, „Plecak pełny!” z przyciskiem „Otwórz plecak”, skrzynia w obie strony, zasięg zraszaczy i strachów na mapie                                                                                                                                                                                                                                                                                             | ✅ 2026-12-01 — na `main`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| F7           | Sowia Farma — gołębie i dziki w stylu F3 (gruchanie, „Zzz”, trucht), pełna pogoda na ekranie (motyle, cienie chmur, rozbryzgi, błyskawica, mgła, liście, upał, tęcza, śnieg), rysowane ikony pogody                                                                                                                                                                                                                                                                                                                                               | ✅ 2026-12-01 — na `main`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| F8           | Sowia Farma — pory roku na farmie i ulicy, festyn raz na porę roku, zadania od Cioci Uli, ozdoby farmy z Gniazdka, dźwięk i 3 melodie, płynność (szkodniki z pamięci, ikony-obrazki), strojenie symulatorem — **pełny podgląd**                                                                                                                                                                                                                                                                                                                   | ✅ 2026-12-01 — na `main`; **dla Ciebie:** test F8 (`TESTY_NA_TELEFONIE.md`)                                                                                                                                                                                                                                                                                                                                                                                                                                |
| F9–F10       | Sowia Farma — zapis i karta w Dziupli (F9, po akceptacji podglądu i Twojej publikacji reguł), poprawki po testach (Analiza 8, rozdz. 19), z rzeczami za Wypluffki (W8)                                                                                                                                                                                                                                                                                                                                                                            | ⏳                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| A1           | audyt wszystkich plików i komentarze w kodzie (Analiza 8, etap F11)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | ✅ 2026-12-20 (punkt 6.8, raport końcowy)                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

**Dla Ciebie teraz:** reguły z portfelem są opublikowane (2026-11-29); testy D1, D2, SB1, SB3, SB2, SB5 w
`TESTY_NA_TELEFONIE.md`.

## 1. Co jest zrobione — plan E0–E10 (stan z 2026-10-06)

Wszystkie etapy planu E0–E10 są na gałęzi `main`, więc są też na stronie
(https://cutelittlegoat.github.io/SowieGry/). Zadanie 9.5 było odłożone do listopada; zamknięte 2026-11-02 (punkt 3.1). Od 6 do
31 października w kodzie gier nic się nie zmieniało (tylko porządki w dokumentacji, 18b09d7) — trwały Twoje
testy; poprawki po nich są w rozdziale 0.

| Etap | Co                                                                                                                                    | Commit na `main`                                         |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| E5f  | Sowie Tory zastępują Sowa3 (stary adres przekierowuje)                                                                                | a3c6b09                                                  |
| E6f  | Sowa w Chmurach zastępuje SowaJumper                                                                                                  | e2d8d68                                                  |
| E7e  | nowa odsłona Sowich Ogrodów zastępuje dawną grę (`nowa.html` przekierowuje)                                                           | 5c30411                                                  |
| E8e  | Łącz i Hoduj zastępuje Sowią Szklarnię                                                                                                | f66fb24                                                  |
| E9a  | usunięcie dawnego interfejsu gier (SowieCore i moduły pomocnicze)                                                                     | 2437199                                                  |
| E9b  | Sowia Akademia na zdarzeniach gier: zadania dnia (także „z dowolnej gry”), zadanie tygodnia, 13 osiągnięć                             | 821cb70                                                  |
| E9c  | Sowi Butik: 6 gatunków sów, 4 nowe stroje, dłuższe działanie kózek                                                                    | 7015597                                                  |
| E9d  | nowe wymagania 5 zdjęć Galerii (osiągnięcia zamiast salda piórek)                                                                     | 37e9b36                                                  |
| E9e  | przegląd wydajności, dokumentacja, decyzja o 9.5                                                                                      | 50e17ae                                                  |
| E10  | wersja demo `demo.html` (własne menu z muzyką, bez hasła, bez zapisu, bez Galerii)                                                    | 6e58876                                                  |
| —    | poprawki testów: Sowa w Chmurach (ratunek kózki), rekordy (WebKit), Sowi Butik (WebKit, dwa kroki), pauza w Sowie w Chmurach (WebKit) | 40decd2, 61c4c50, 25dd4cd, e7ab64a, b4fae30              |
| —    | porządki w dokumentacji i usunięcie `tests/smoke.html` (punkt 1.1)                                                                    | commit „Dokumentacja: porządki po E9–E10 …” z 2026-10-06 |

Każdy z tych commitów przed wypchnięciem przeszedł u mnie pełny `npm test` (składnia, ESLint, Prettier, HTML,
testy jednostkowe, reguły Firestore i ok. 500 testów przeglądarkowych w Chromium na emulatorze). Nic nie było
zapisywane do produkcyjnej bazy — testy działają na emulatorze (`demo-sowiegry`) albo w pamięci.

### 1.1. Porządki 2026-10-06 (bez zmian w grach)

Przegląd całej dokumentacji pod kątem stanu po E9–E10. Poprawione nieaktualne opisy:

- **instrukcja obsługi** (`docs/README.md`): rekordy ogląda się w menu (zakładka „Sowa” → „Rekordy”), a nie
  przyciskiem 🏆 w grze; ustawienia w grach są w menu pauzy, a nie pod przyciskiem ⚙; w Laboratorium sowa ma
  12 dodatków z garderoby (było 9);
- **dokumentacja techniczna** (`docs/Documentation.md` i `docs/Documentation.md` gier): strony gier nie ładują już
  `sowie-academy.js` (Akademia przychodzi z modułem gry), Galeria nie ma okna w grach, wersja service workera to v12
  (106 plików), opis profilu w bazie (Tryb Przytulny, rekordy trybu Nieskończonego), opisy testów (rekordy,
  przekierowania, powtórzenie samouczków, testy misji i instrukcji), tabela „Czynności właściciela”
  w planie prac;
- **usunięty przestarzały plik** `tests/smoke.html` — ręczna strona testowa sprawdzała moduły usunięte w E9a
  (`SowieCore`, `SowieIdleGame`), więc pokazywała błąd dla każdej gry. Jej rolę od dawna pełni automatyczny test
  `tests/e2e/smoke.spec.js` (każda gra startuje, menu ma 5 kart);
- poza repozytorium (tylko w moim kontenerze) usunąłem pliki robocze: drugą kopię roboczą repozytorium ze skryptami
  pomiarowymi, logi emulatora i raporty z testów.

W repozytorium nie ma innych plików tymczasowych. Na GitHubie została stara gałąź `claude/loving-fermat-76mtxr`
(z wcześniejszej sesji, w całości włączona do `main`) — można ją usunąć; nie robię tego bez Twojej zgody.

## 2. Jak testować

- Po każdej aktualizacji **odśwież stronę dwa razy** — telefon trzyma poprzednią wersję w pamięci (service worker),
  pierwsze odświeżenie pobiera nową, drugie ją pokazuje.
- Wersja demo: `https://cutelittlegoat.github.io/SowieGry/demo.html` — najlepiej w osobnej karcie. Tryb demo trzyma
  się karty przeglądarki; w tej samej karcie do pełnej wersji wraca adres z `?demo=0`.
- Twoje testy w pełnej wersji zapisują postęp w produkcyjnej bazie — to w porządku (decyzja z 2026-10-04: dane
  z okresu testów są testowe).
- Uwagi i błędy najlepiej zbierać jak dotąd (gra, co się stało, na jakim telefonie) i zgłosić w nowym oknie —
  trafią do `UWAGI_WLASCICIELA.md`.

## 3. Co zostało do zrobienia i decyzje

| #   | Sprawa                                                                                                                                                                                                                                                    | Stan                                                                                                                                                                                                                                                                                                                                                                          |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Twoje testy na telefonie** po poprawkach P1–P7 i uwagach O8–O12 — krok po kroku w `TESTY_NA_TELEFONIE.md` (B1–B4, G1–G2, O1–O6, L1–L2, U1, C1)                                                                                                          | do zrobienia; uwagi w nowym oknie                                                                                                                                                                                                                                                                                                                                             |
| 2   | **Wymagania zdjęć Galerii** — zmienione w E9d zdjęcia nr 8, 10, 25, 27, 30 (opis w `UWAGI_WLASCICIELA.md`, tabela „Decyzje”, 2026-10-05) i nowe zdjęcia nr 31–40 (test G2 w `TESTY_NA_TELEFONIE.md`)                                                      | do przejrzenia — inne progi wystarczy napisać                                                                                                                                                                                                                                                                                                                                 |
| 3   | **Zadanie 9.5** — usunięcie kodu kasującego stare klucze `localStorage` i stron-przekierowań (`SowaRunner/`, `Sowa3/`, `SowaJumper/`, `SowiaSzklarnia/`, `SowieOgrody/nowa.html`)                                                                         | ✅ 2026-11-02: b — usunięte (1711584), a — stare adresy usunięte (4bb58ca) (punkt 3.1)                                                                                                                                                                                                                                                                                        |
| 4   | **Ceny w Sowim Butiku i progi osiągnięć** — ustawione tak, żeby za zadania (ok. 15 piórek dziennie + 15 tygodniowo + osiągnięcia) pierwszy gatunek był po 2–3 dniach gry, a Puchacz po kilku tygodniach                                                   | do oceny przy testach                                                                                                                                                                                                                                                                                                                                                         |
| 5   | **Testy automatyczne WebKit w GitHubie** — punkt 4 niżej                                                                                                                                                                                                  | ✅ zielone od b4fae30 do f22ac7a (przebieg 248); przebiegi 249–251 nie wystartowały przez zmianę po stronie GitHuba — poprawione w f7dbb86 (4.5); przebieg 252 (d58f7ed, wszystkie etapy P1–P8) ✅; przebieg 258 (6844d4f, uwagi O9–O12) ✅ — 1179 testów, 4 znane niestabilne testy WebKit przeszły w powtórce; obserwuję testy, które przechodzą dopiero w powtórce (4.3 d) |
| 6   | **Do sprawdzenia przy testach (spostrzeżenie z przeglądu):** na ekranie tytułowym Sowich Torów w pionie górna część ekranu jest jasnym, pustym tłem (tak samo przed zmianami E9)                                                                          | do oceny — jeśli przeszkadza, dodam niebo/sufit sklepu                                                                                                                                                                                                                                                                                                                        |
| 7   | **Wydajność:** w kontenerze bez karty graficznej przy spowolnionym procesorze (×4) Sowie Tory mają ok. 23 kl./s, pozostałe gry 45–56 kl./s; na telefonie płótno jest przyspieszane sprzętowo, a Tory same obniżają rozdzielczość, gdy klatek jest za mało | bez zmian; jeśli na którymś telefonie Tory się „tną”, napisz który                                                                                                                                                                                                                                                                                                            |
| 8   | **Stara gałąź `claude/loving-fermat-76mtxr`** na GitHubie (włączona do `main`)                                                                                                                                                                            | do decyzji — mogę usunąć, jeśli chcesz                                                                                                                                                                                                                                                                                                                                        |
| 9   | **Wydajność (G6, 2026-11-22)** — Analiza 6: plan W0–W8, pytania w rozdz. 9 (m.in. model telefonu, w której grze zawiesza się przesuwanie roślin, zgoda na automatyczne obniżanie ostrości)                                                                | ✅ odpowiedzi 2026-11-22 (Redmi Note 10 Pro, MIUI Global 14.0.7, Chrome; automat + przełącznik „Płynność”; pomiar `?perf=1` — zgoda); wdrożenie w kroku 3 (punkt 0.3); punkt 7 wyżej zastąpiony przez tę analizę                                                                                                                                                              |
| 10  | **Nowa gra „match 3” (N1, 2026-11-22)** — Analiza 5 „Sowie Trójki”: pytania w rozdz. 18 (nazwa, miejsce Sówki, kafelki, liczba poziomów, reguły Firestore)                                                                                                | ✅ decyzje 2026-11-22 (wszystko według rekomendacji); budowa podglądu w kroku 4; **reguły Firestore do skopiowania: Analiza 5, Załącznik B**                                                                                                                                                                                                                                  |
| 11  | **Sowia Dziupla zamiast menu głównego (D1, 2026-11-22)** — `ANALIZA_7_Sowia_Dziupla.md`, 8 pytań w rozdz. 16                                                                                                                                              | ✅ analiza; budowa — osobne zadanie po Sowich Trójkach                                                                                                                                                                                                                                                                                                                        |
| 12  | **Galeria: zdjęcia sów, kóz, wielorybów i roślin ozdobnych (G7, 2026-11-22)**                                                                                                                                                                             | ✅ 2026-11-23 — zdjęcia 41–55 i filtr rodzaju (punkt 0.5); wymagania do przejrzenia przy teście G3                                                                                                                                                                                                                                                                            |
| 13  | **Sowie Trójki — akceptacja podglądu (2026-11-23)** — testy T1–T6; po akceptacji i publikacji reguł: karta w menu, zapis postępu, „Jak grać?”, Akademia, Rekordy, zdjęcia za Sowie Trójki (etap M5)                                                       | ✅ testy T1–T6 zaliczone, reguły opublikowane, podgląd zaakceptowany (2026-11-23); M5 zrobiony (punkt 0.6) — testy T7–T9                                                                                                                                                                                                                                                      |
| 14  | **Sowia Farma — nowa duża gra farmerska (N2, 2026-11-23)** — `ANALIZA_8_Nowa_gra_Sowia_Farma.md` z makietą, 16 pytań w rozdz. 20                                                                                                                          | ✅ analiza (punkt 0.7); budowa po Sowiej Dziupli, po Twoich odpowiedziach                                                                                                                                                                                                                                                                                                     |
| 15  | **Testy w GitHubie „zacięte” (2026-11-23)** — przebiegi 264–266                                                                                                                                                                                           | ✅ nie zawieszone (ok. 55 min); jedyny stały błąd — test Trójek w WebKit (przeładowanie) poprawiony w teście (punkt 0.7); propozycja szybszych testów — Analiza 8, pytanie 16                                                                                                                                                                                                 |

### 3.1. Zadanie 9.5 — stare adresy gier i sprzątanie starej pamięci (decyzja z 2026-11-02)

**Twoja decyzja: „b-usuń (i zaktualizuj dokumentację w repo).”** Zrobione w 1711584: SowieGry **niczego nie kasuje**
z pamięci przeglądarki (pilnują tego testy). **a) — też usunięte** na Twoją prośbę z tego samego dnia („Stare adresy
gier (jeżeli już nie są potrzebne) też usuń.”) w 4bb58ca: nic z nich już nie korzystało (menu, aplikacja na telefonie
i pamięć aplikacji wskazują tylko nowe gry). Stara zakładka albo ikona z takim adresem pokazuje teraz „nie znaleziono
strony” (404) — gry otwiera się z menu, a zakładkę wystarczy zapisać na nowo.

Opis z pytania (dla porządku):

Od pierwszego zapisu w chmurze (koniec września) minął ponad miesiąc, więc według planu można posprzątać dwie
rzeczy z okresu przejściowego. **Żadna z nich nie dotyka postępu w chmurze** — ani rekordów, ani zakupów, ani roślin.

**a) Stare adresy gier.** Pod dawnymi adresami (`…/SowaRunner/`, `…/Sowa3/`, `…/SowaJumper/`, `…/SowiaSzklarnia/`
i `…/SowieOgrody/nowa.html`) są malutkie strony (razem ok. 4 KB), które od razu przenoszą do nowych gier. Jeśli je
usunę, zakładka, ikona na ekranie telefonu albo link wysłany komuś z takim starym adresem pokaże „nie znaleziono
strony” (404). Aplikacja zainstalowana z menu („Zainstaluj SowieGry na telefonie”) działa dalej, bo otwiera menu.

**b) Sprzątanie starej pamięci telefonu.** Przy pierwszym wejściu po wrześniowej zmianie gra raz kasuje z pamięci
przeglądarki stare zapisy sprzed chmury (już nieużywane, tylko klucze SowieGry z listy — dane innych stron zostają).
Jeśli usunę ten kod, na telefonie, którego nikt nie otwierał od września, stare zapisy po prostu zostaną w pamięci
przeglądarki (nic nie ważą, gra ich nie czyta). Na telefonach, które już raz otworzyły SowieGry po wrześniu,
niczego to nie zmienia — tam stare zapisy są już skasowane.

**Moja rada była:** a) **zostawić** — strony nic nie kosztują, a chronią stare zakładki i ikony; b) **usunąć** — to
tylko porządek w kodzie, bez żadnego wpływu na grę.

## 4. Problemy z testami automatycznymi — na czym polegają

### 4.1. Dwa miejsca testów

- **U mnie (kontener):** pełny `npm test`, przeglądarka **Chromium** na 5 profilach telefonów i komputerze. WebKit
  (silnik Safari z iPhone'a) nie jest tu zainstalowany, a zasady środowiska nie pozwalają go pobierać.
- **W GitHubie (CI, „Quality and browser tests”):** te same testy w **Chromium i WebKit** (ok. 1100 testów, 35–45
  minut), po każdym wypchnięciu na `main`. Test, który w CI nie przejdzie, jest powtarzany raz.

Skutek: błąd widoczny tylko w WebKit wychodzi dopiero w GitHubie, po wypchnięciu. Same gry działają — chodziło
o testy, które w WebKit zachowują się inaczej niż w Chromium.

### 4.2. Stan CI dla commitów z 5 października

| Commit                                                                    | Wynik CI | Przyczyna                                                                     |
| ------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------- |
| 40decd2 (poprawka testu ratunku kózki, rano)                              | ❌       | test pauzy w Sowie w Chmurach na 1 telefonie WebKit (4.3 c)                   |
| a3c6b09 (E5f)                                                             | ✅       | —                                                                             |
| e2d8d68 (E6f), 5c30411 (E7e), f66fb24 (E8e), 2437199 (E9a), 821cb70 (E9b) | ❌       | tylko test rekordów Sowy w Chmurach na 5 telefonach WebKit (4.3 a)            |
| 61c4c50 (poprawka testu rekordów)                                         | ✅       | —                                                                             |
| 7015597 (E9c), 37e9b36 (E9d)                                              | ❌       | tylko nowy test Sowiego Butiku na 4–5 telefonach WebKit (4.3 b)               |
| 50e17ae (E9e), 6e58876 (E10)                                              | ❌       | ten sam test Butiku (poprawka weszła później)                                 |
| 25dd4cd (pierwsza poprawka testu Butiku)                                  | ❌       | test Butiku na ostatnim kroku (powrót do Sówki)                               |
| e7ab64a (pierwsza wersja tego pliku, test pauzy)                          | ❌       | tylko test Butiku na 5 telefonach WebKit; poprawiony test pauzy już przeszedł |
| **b4fae30 (druga poprawka testu Butiku)**                                 | **✅**   | 1099 testów przeszło (43,9 min); 4 przeszły dopiero w powtórce (4.3 d)        |

Żaden z tych czerwonych przebiegów nie wynikał z błędu w grach — za każdym razem nie przechodził test, który
w WebKit sprawdzał coś zbyt dosłownie albo za szybko. Commity z 6 października zmieniają tylko dokumentację
(i usuwają nieużywaną stronę `tests/smoke.html`), więc nie zmieniają wyniku testów.

### 4.3. Przyczyny i poprawki

**a) Rekordy Sowy w Chmurach (naprawione w 61c4c50).** Od E6f test zapisuje loty w grze, a potem w tej samej karcie
przechodzi do menu, przy połączeniu z emulatorem Firestore. WebKit zgłasza przerwane przy zmianie strony połączenia
Firestore jako błędy strony („…due to access control checks”), a test wymaga zera błędów. Ten sam problem był
wcześniej w Sowich Torach — rozwiązanie identyczne: menu otwiera się w nowej karcie tego samego „telefonu”.

**b) Sowi Butik (naprawione w dwóch krokach: 25dd4cd i b4fae30).** Test sprawdzał gatunek sowy po dokładnym
kolorze jednego piksela sówki w profilu, i to raz, bez czekania na narysowanie. WebKit inaczej przelicza kolory
obrazków SVG na płótnie, więc kolor nie pasował. Pierwsza poprawka (25dd4cd) porównywała cały obrazek — zakup
Puszczyka przechodził, ale po powrocie do Sówki WebKit rysował minimalnie inne piksele niż na początku. Od b4fae30
test liczy odsetek „ciepłych” pikseli (czerwony − niebieski > 60): rudobrązowa Sówka ma ich ok. 30%, szarobrązowy
Puszczyk ok. 3% — test wymaga ponad 15% dla Sówki i poniżej 10% dla Puszczyka, więc drobne różnice rysowania nie
mają znaczenia. W CI przeszło na wszystkich telefonach.

**c) Pauza w Sowie w Chmurach (naprawione w e7ab64a).** Rano (40decd2) po „Wznów” sowa nie ruszyła w ciągu
8 sekund od odliczania — WebKit w CI liczył czas gry wolniej niż rzeczywisty; przy powtórce przeglądarka na maszynie
GitHuba się zawiesiła („Target crashed”). Test czeka teraz na koniec odliczania (do 15 s), a ruch sowy sprawdza,
przewijając logikę gry o 0,5 s, zamiast czekać na klatki. W CI (e7ab64a i b4fae30) przeszło.

**d) Testy „niestabilne” (flaky).** W każdym przebiegu CI 1–6 testów WebKit nie przechodzi za pierwszym razem, a przy
powtórce przechodzi (CI ma jedną powtórkę). Za każdym razem są to inne testy. W ostatnich przebiegach:

- e7ab64a: Łącz i Hoduj — okno pomieszczeń (iPhone SE, WebKit);
- d58f7ed (przebieg 252, 2026-11-02): Łącz i Hoduj — okno pomieszczeń (iPhone 13 poziomo, WebKit);
- 954a9c5–e5a1983 (przebieg 253): Łącz i Hoduj — okno pomieszczeń (iPhone SE, WebKit; trzeci raz ten sam test — okno
  nie pojawia się po kliknięciu portfela; przyczyny bez nagrania z CI nie widać, a na prawdziwym iPhonie warto
  sprawdzić, czy okno otwiera się za każdym stuknięciem — test L2, krok 5), nowy test L2 — komunikat „Szczyt łańcucha”
  przyszedł po ponad 5 s, bo komunikaty idą po jednym z kolejki (od tej poprawki test czeka do 15 s i sprawdza od razu
  podpowiedź), Sowia Ucieczka — wyzwanie dnia (Android, WebKit, „Target crashed”);
- b4fae30: Łącz i Hoduj — przeciąganie roślin (iPhone SE, zawieszenie przeglądarki „Target crashed”), Łącz i Hoduj —
  samouczek (iPhone 13, przeglądarka zamknięta w trakcie), Sowia Ucieczka — komunikat „Rejs na humbaku!” nie pojawił
  się w ciągu 5 s (iPhone SE), Sowia Ucieczka — wyzwanie dnia (iPhone 13, „Target crashed”).

Przyczyna: WebKit na maszynie GitHuba jest wolny i nierówno odmierza klatki, a część testów czeka na komunikat albo
zdarzenie „w czasie rzeczywistym” (np. 5 s), podczas gdy gra w tym czasie liczy klatki wolniej albo pokazuje inny
komunikat (w grze jest jeden komunikat naraz). Gry są w porządku — to kwestia odporności testów. Sposób naprawy jest
sprawdzony (używałem go już w kilku testach): zatrzymać logikę gry w teście (`hold`) i przewijać czas porcjami
(`advance`) zamiast czekać na klatki, a komunikaty sprawdzać w stanie gry. Plan: poprawiać test, który nie przejdzie
także przy powtórce (wtedy CI jest czerwone); pierwszy kandydat to test „Rejs na humbaku!” w Sowiej Ucieczce.
Zawieszenia samej przeglądarki WebKit na maszynie GitHuba („Target crashed”, „browser has been closed”) nie da się
naprawić w testach — powtórka zwykle przechodzi.

### 4.4. Inne utrudnienia (dla porządku)

- **Raporty z CI** (zrzuty ekranu, nagrania, `trace`) są w artefaktach GitHuba, których nie mogę pobrać z kontenera
  (blokada hosta z plikami). Treść błędów czytam z logów zadania przez narzędzie GitHub — to wystarcza do diagnozy.
- **Pełny `npm test` lokalnie trwa 14–17 minut**, a każdy commit przed wypchnięciem przechodzi go osobno (zgodnie
  z zasadą „małe kroki, każdy z zielonymi testami”). Dlatego wypychanie 10 commitów 5 października trwało kilka godzin.
- **Dwa przestoje 5 października:** restart kontenera przerwał testy E5f (powtórzone od nowa) oraz mój błąd
  w skrypcie kolejki — proces obserwujący kolejkę blokował ją (ok. 40 minut). Naprawione, bez wpływu na kod gier.

### 4.5. 2026-11-02: GitHub zmienił system na maszynach testów (naprawione w f7dbb86)

Od rana 2 listopada GitHub uruchamia testy („ubuntu-latest”) na nowym systemie Ubuntu 26.04. Narzędzie do testów
w przeglądarkach (Playwright 1.56.1, przypięte w projekcie) nie umie zainstalować tam przeglądarek: „Playwright does
not support chromium on ubuntu26.04-x64”. Dlatego przebiegi 249–251 (commity 0fca752, 82e325b, 822c60d) kończyły
się po minucie, **zanim jakikolwiek test ruszył** — czerwony znaczek nie oznaczał błędu w grach (u mnie te same
testy przechodziły w całości). Poprawka: testy w GitHubie biegną na stałe na Ubuntu 24.04 (na nim przeszedł ostatni
przebieg 248, f22ac7a). Na Ubuntu 26.04 wrócimy razem z nowszą wersją Playwrighta — to osobna, większa zmiana
(inne wersje przeglądarek mogą zmienić zachowanie części testów WebKit).

Pierwszy przebieg po poprawce — **252 (d58f7ed, wszystkie etapy P1–P8): ✅ 1182 testy w Chromium i WebKit**
(45,1 min testów, cały przebieg 48 min). Jeden test przeszedł dopiero w powtórce: okno pomieszczeń w Łącz i Hoduj
(iPhone 13 poziomo, WebKit) — ten sam test był niestabilny w e7ab64a (4.3 d); kliknięcie trafia w przycisk, ale okno
w WebKit czasem nie pojawia się w ciągu 5 s. Jeśli nie przejdzie także w powtórce, poprawię test. Ponieważ testów
przybyło (P3–P7) i przebieg zbliżył się do limitu 60 minut, limit czasu CI jest teraz 75 minut.

### 4.6. 2026-11-11: przebieg 256 po uwadze O8 (testy półki poprawione)

- **Próba 1:** przerwana przy instalacji przeglądarek — serwer pakietów Ubuntu (`azure.archive.ubuntu.com`) przestał
  odpowiadać po 27 minutach pobierania; żaden test nie ruszył (nic wspólnego z grami). Uruchomiłem ją ponownie.
- **Próba 2:** 1163 testy przeszły, ale nowe testy półki Sowich Ogrodów zawodziły — 2 także w powtórce (WebKit),
  6 dopiero w powtórce (WebKit i Chromium); do tego dwa znane niestabilne testy WebKit z 4.3 d (Sowia Ucieczka —
  „Target crashed”, Sowa w Chmurach — klawiatura), które przeszły w powtórce. **Gra działała dobrze** — winne były
  testy: podjazd półki do nowej rośliny albo do ciężarówki rusza dopiero w najbliższej klatce, a test sprawdzał
  półkę wcześniej; w WebKit na maszynie GitHuba klatki są rzadkie, więc test widział półkę przed ruszeniem albo
  w połowie drogi. Odtworzyłem to u siebie (klatki co 250 ms): stara wersja testu zawodziła tak samo, poprawiona
  przechodzi.
- **Poprawka:** testy nie czekają już na animację — hak testowy `settleShelf` od razu kończy ruch półki (tak jak
  `hold` i `advance` w innych testach), a stan „w ruchu” obejmuje też podjazd zaplanowany na najbliższą klatkę.
  Sama gra bez zmian w działaniu.

## 5. Co dalej

0. Zadanie z 2026-11-22 (punkt 0.3): dokumentacja ✅ → analiza Sowiej Dziupli ✅ → poprawki wydajności W0–W8 ✅ →
   nowa gra „Sowie Trójki” jako podgląd i nowe zdjęcia Galerii ✅ → jeden PR na `main` ✅ → przeniesienie bazy ✅ →
   etap M5 (Trójki w menu i z zapisem) ✅. Twoje czynności: testy T7–T9; decyzja, czy i kiedy usunąć stare dane
   SowieGry ze starego projektu (`PRZENIESIENIE_FIRESTORE.md`, krok 7 — do tego czasu nic nie kasujemy). Kolejne
   zadania (decyzje z 2026-11-24, punkt 0.8) — **dopiero na Twoje polecenie**: **T0** — szybsze testy w GitHubie, potem **Sowia Dziupla z Wypluffkami**
   (Analizy 7 i 7b), później **Sowia Farma** (Analiza 8), a po jej pierwszej wersji **audyt kodu** (A1, etap F11). W przyszłości: kopia zapasowa i przywracanie w panelu
   admina (W10).
1. Twoje testy na telefonie (`TESTY_NA_TELEFONIE.md`) i uwagi (w nowym oknie) → wpis w `UWAGI_WLASCICIELA.md` →
   poprawki małymi commitami, każdy z zielonym `npm test`, z aktualizacją dokumentacji gry i tego pliku.
2. Ewentualnie inne wymagania zdjęć Galerii (punkt 3, wiersz 2) i ceny w Butiku albo w Kramie ogrodnika.
3. Jeśli któryś test WebKit w CI nie przejdzie także przy powtórce — poprawić go tak jak w 4.3 c i d.
4. Kiedyś: nowsza wersja Playwrighta i powrót testów w GitHubie na najnowszy system (punkt 4.5).

**2026-12-01 (Sowia Farma — etap F9a: Farma w SowieGry; Twoje polecenia: „Załóżmy, że nie ma więcej błędów… Kontynuuj
pracę.” i „Sowiej Farmy nie musi być w demie… na samym końcu dodamy.”):**

- **Sowia Farma jest siódmą grą SowieGry**: karta „Farma” na tablicy w Sowiej Dziupli i w menu (ruchomy obrazek —
  Sówka, grządki z rosnącymi rzodkiewkami, stodoła, gołąb; karteczka „Dzień 34 · 🪙 12 500”), „Jak grać?” w menu,
  **Rekordy** (dzień, plony, sprzedaż, Dziupaki, gatunki, zamówienia, szkodniki, Ranga), **Sowia Akademia** (zadania
  dnia: 15 plonów, 3 przepędzone szkodniki, zamówienie z tablicy; osiągnięcia: Zielona łapka, Sowi strażnik,
  Przyjaciółka Sowiogrodu; „Pierwsze kroki” — 7 gier, kto je ma — zostaje), **Galeria** (zdjęcia 59–64 z Pexels: sowa
  na płocie, warchlak, gołąb, kózki, rzodkiewki, pole słoneczników; nowy filtr „Farma”), **półka w Dziupli** (5
  roślinek z Farmy rysowanych jak w grze) i 4 ozdoby z Farmy (rysunki razem z innymi ozdobami w D5). Opisy „siedem
  gier”. **Wersji demo nie zmieniam** — Farma dojdzie tam na samym końcu (decyzja F9c).
- **Zapis w chmurze — kod gotowy, włączę go po publikacji reguł:** farma zapisze się po każdym śnie, przy wyjściu
  z aplikacji i w trakcie dnia co ok. 30 s; gdy na drugim telefonie farma jest dalej, gra zapyta „Na drugim telefonie
  farma jest dalej: Dzień 36 · Lato. Wczytać ją tutaj?”. Do publikacji reguł działa bramka zapisu: stan farmy żyje
  w pamięci strony (notka „Podgląd: zapis farmy włączy się wkrótce”), a Rekordy, Akademia i Galeria liczą się już teraz.
- Testy: 513 jednostkowych, 12 reguł na emulatorze (siedem gier), 834 przeglądarkowe (5 telefonów i komputer) — nowe: podsumowanie
  Farmy w profilu i Akademia, pytanie o nowszą farmę z drugiego telefonu; zaktualizowane: 7 kart w Dziupli i menu,
  6 w demo, 64 zdjęcia, 8 przewodników „Jak grać”, 18 osiągnięć.
- **Dla Ciebie — publikacja reguł (F9b):** treść w Analizie 8, **Załącznik B** (cały plik `firestore.rules` — reguły
  SowieGry i Wypluffków bez zmian, `"farma"` dopisana na końcu listy gier). Firebase Console → projekt
  `sowiegry-1e1f9` → Firestore Database → Reguły → zastąp całą treść → Opublikuj. Daj znać — wtedy jedną linijką
  włączę zapis stanu farmy (F9b). Potem W8 (rzeczy Farmy za Wypluffki), F10 (poprawki po testach), F11 (audyt), a na
  końcu Farma w demie.

**2026-12-02 (Sowia Farma — etap W8 przygotowany: rzeczy Farmy za Wypluffki; Twoje polecenie: „Kontynuuj pracę.”):**

- Użyłem gotowego mechanizmu „zapasów” z Sowich Trójek (Analiza 8, rozdz. 15.3): **narzędzia Farmy** (Konewka-czajniczek,
  Konewka-humbak, Złota motyka-łopatka, Sierp-księżyc — paczka 50 użyć), **nasiona Kalafiora** (10) i nowy
  **Wypluffkowy nawóz jakości** (10 porcji, 199 Wypluffków) można kupować wiele razy; kupione czekają w Sowim Banku
  i **same trafiają do Farmy** przy wejściu do gry (komunikat „Z Sowiego Butiku: …”), potem farma zapisuje się od razu.
- **Włączy się samo razem z zapisem farmy (F9b)** — do tego czasu rzeczy Farmy nie są w Butiku, bo odebrane narzędzia
  i nasiona zniknęłyby po odświeżeniu strony. Rzeczy „tylko wygląd” (strachy, dom, Kózka-maskotka, gałąź) — „Wkrótce”
  do czasu grafik.
- Testy: 514 jednostkowych (nowy: paczki zgodne z Farmą, sprzedaż dopiero z zapisem Farmy, odbiór zapasu).

**2026-12-02 (Sowia Farma — etap F9b: zapis farmy w chmurze; Twoja publikacja reguł):**

- Wklejone reguły sprawdziłem — są słowo w słowo takie jak plik `firestore.rules`. `"farma"` jest teraz na liście gier
  z zapisem: **farma zapisuje się w chmurze** (po każdym śnie, przy wyjściu, co ok. 30 s) i wczytuje przy wejściu,
  także na drugim telefonie (pytanie „Wczytać?” z numerem dnia). Notka „Podgląd” zniknęła.
- **Rzeczy Farmy w Sowim Butiku** (W8) są w sprzedaży: narzędzia, nasiona Kalafiora, Wypluffkowy nawóz — kupione
  trafiają do Farmy przy wejściu do gry.
- **Poprawka znaleziona testem:** bez notki „Podgląd” układ ekranu Farmy się rozjeżdżał (mała plansza, wielka
  podpowiedź) — wiersze siatki są teraz podane wprost.
- Testy: 515 jednostkowych, 12 reguł na emulatorze, 844 przeglądarkowe (5 telefonów i komputer) — nowe: zapis i ta
  sama farma po ponownym otwarciu, odbiór rzeczy z Butiku w Farmie, zakup nasion Kalafiora dwa razy w Butiku.

**2026-12-02 (Sowia Farma — dokumentacja etapu walk: Kopalnia; Twoje prośby — tylko dokumentacja, bez zmian w kodzie):**

- Nowa analiza [`ANALIZA_9_Farma_etap_2_Kopalnia_i_przyjaznie.md`](ANALIZA_9_Farma_etap_2_Kopalnia_i_przyjaznie.md)
  z makietą (`ANALIZA_9_kopalnia_makieta.png`): **Kopalnia** — poziom 0 z wyborem klasy i ekwipunku (Skrzynia górnicza
  — tam czeka to, co kupisz w Kuźni i w Butiku), losowane poziomy bez dna z drabiną, strefy co 10 poziomów, powrót
  na powierzchnię w każdej chwili, boss **Ćma Księżycowa** (40% na co piątym poziomie z „licznikiem pecha”), **„Obroń
  kózkę przed pająkami”** i 9 innych wydarzeń, nagrody (rudy, kryształy, rzadkie nasiona, skamieniałości, ozdoby),
  **trzy klasy** z tabelą „kto czego używa”, **zmiana wyglądu Sówki po wyborze klasy** (czapka Czarodziejki, hełm
  Wojowniczki, kapelusz z latarką), Kuźnia w Sowiogrodzie, rzeczy za Wypluffki, sterowanie walką na telefonie, **własna
  muzyka** kopalni, walki i bossa, zapis, testy, plan **K1–K9 (ok. 25–30 dni)**.
- **Etap 3 — przyjaźnie i prezenty** (Twoja decyzja: „Teraz walka.”) — projekt zapisany w rozdz. 10 tej analizy.
- **Do Twojej decyzji** (rozdz. 17): m.in. nazwa trzeciej klasy — mechanikę „więcej nagród” zostawiam, ale nazwy „Żyd”
  nie proponuję (w grze dla rodziny bez kontekstu satyry South Park powtórzyłaby stereotyp „Żydzi i pieniądze”);
  propozycja: **Poszukiwaczka skarbów** (albo Złodziejaszka — nawiązanie do klasy „Złodziej” z tej samej gry).
- Dopiski: Analiza 8 (rozdz. 10.5 i 11.2), Analiza 7b (rozdz. 10 — ekwipunek za Wypluffki zależny od klasy),
  `SowiaFarma/docs/Documentation.md` (rozdz. 13), `UWAGI_WLASCICIELA.md` (N4a–N4f).

**2026-12-02 (Sowia Farma — poprawki po uwagach użytkownika, F10 — pierwsza runda):**

- **Pory roku 2× dłuższe:** 28 dni (rok — 112 dni). Pocztówki wujka przychodzą pierwszego dnia każdej pory roku
  (29, 57, 85), festyn dalej 10. dnia. Cele zależne od dnia przeliczone (zdjęcie „Pole słoneczników” — dzień 113,
  ozdoby Dziupli — 29 i 57). Uwaga: istniejąca farma liczy dalej ten sam dzień, więc po zmianie pora roku może być
  inna niż wczoraj (np. dzień 20 to teraz wiosna) — rośliny poza porą roku tylko śpią, nic nie ginie.
- **Kalendarz w Sowim Domu:** na ścianie chatki (z lewej strony okna) — duży numer dnia pory roku w kolorze pory roku;
  stuknięcie: dzień, „Lato za N dni — od dnia X”, najbliższy festyn i siatka 28 dni z dzisiejszym dniem.
- **Zakup przy pełnym plecaku:** nie udało mi się odtworzyć utraty Dziupaków (gra już odmawiała zakupu), ale dodałem
  wyraźną blokadę: zamiast „Kup” — nieaktywne „Brak miejsca”, nad listą ostrzeżenie „Plecak pełny…”, a zakup liczy się
  zawsze na aktualnym stanie gry. Nasiona, które są już w plecaku, można dokupić do stosu.
- **Większe pole i szklarnia:** pole do **14 × 10 (140 grządek)**, szklarnia do **80 miejsc** (dwa i trzy nowe
  poziomy w Stolarni). Mapa farmy szersza o 4 kolumny (22 × 26), drzemiące dziki przeniesione nad ogród.
- **Trzecia klasa kopalni:** klasy „Żyd” z mycką, pejsami i workiem pieniędzy nie zrobię (stereotyp „Żydzi i
  pieniądze”) — mechanika „więcej nagród” zostaje. **Twoja decyzja: Poszukiwaczka skarbów** — Analiza 9 uzupełniona:
  brązowy kapelusz poszukiwacza przygód w stylu Indiany Jonesa, broń **bicz** (zasięg 2 kafelki, przyciąga łupy i małe
  skrzynki z 3 kafelków), w Kuźni bicze od skórzanego do tęczowego, za Wypluffki „Bicz z kometą”; makieta D
  przerysowana (Pytanie 1 rozstrzygnięte).
- Testy: 515 jednostkowych, Farma w przeglądarce — nowe: blokada zakupu przy pełnym plecaku, kalendarz w domu.

**2026-12-02 (Analiza 9 — kopalnia jako rogue-lite i drzewko rozwoju Sówki; tylko dokumentacja):**

- **Rozdz. 3.6 — założenie: tryb w stylu gier rogue-lite.** Wyprawy zawsze od poziomu 0, losowe poziomy i wydarzenia,
  wybór klasy na starcie, coraz trudniej z głębokością, a między wyprawami zostaje stały postęp (łupy, Skrzynia
  górnicza, Kuźnia, rekord). Propozycja typowa dla gatunku: **„Iskierki wyprawy”** — po bossie, w kryształowej komnacie
  i przy źródełku wybór 1 z 3 wzmocnień działających tylko do końca wyprawy (Pytanie 9).
- **Rozdz. 10.6 — drzewko rozwoju Sówki (w przyszłości):** „Sowie Drzewko” w Sowim Domu i w Przedsionku; punkty —
  **listki przyjaźni**: propozycja 1 listek za każdy próg 2 / 4 / 6 / 8 / 10 kwiatków u mieszkańca (60 razem);
  gałęzie z opiekunami z Sowiogrodu (Wytrwałość — Klementyna, Walka — Bogna, Skarby — Henio, konary klas, Gałązka
  Farmy do decyzji), pąki otwierane przyjaźnią z konkretną osobą, przesadzenie za darmo, umiarkowane premie.
  Furtka już w etapie 2: walka i łupy liczone z listy modyfikatorów (dziś pustej).
- Dopisane też: skrót, zapis (`run.sparks`, `tree.spent`), technika, testy, plan (K5 + Iskierki; etap 3: P4–P5
  drzewko, ok. 4–5 dni), ryzyka, pytania 9–11, lista „nie sprzedajemy” (Iskierki i listki), przykład wyprawy.

**2026-12-02 / 2026-12-03 (Sowia Farma — Kopalnia: Twoja decyzja „Zgadzam się ze wszystkimi Twoimi rekomendacjami.
Zacznij pracę nad wdrożeniem etapu z walkami w kopalni.”):**

- **Decyzje** zapisane w Analizie 9 (rozdz. 17 — wszystkie pytania rozstrzygnięte zgodnie z moimi radami).
- **K1 — logika kopalni (gotowe):** katalog (`SowiaFarma/data/mine.js`: strefy, kamienie i kilof, ćmy, pająki, boss,
  wydarzenia, klasy, ekwipunek Kuźni i za Wypluffki, mikstury, Iskierki), wyprawy (`SowiaFarma/sim/mine.js`: poziom 0
  → losowane poziomy bez dna z gwarancją dojścia do drabiny, boss 40% z licznikiem pecha, łupy, omdlenie — połowa,
  jedna wyprawa dziennie, zapis wyprawy w toku), łupy w plecaku (grupa „Z kopalni”, kryształy i grzyby kupuje Flora).
  Gracz-symulator: po 30 dniach najgłębiej ok. 16–19. poziom, kopalnia ok. 17–19% dochodu farmy (do dostrojenia po
  prawdziwej walce w K4). W grze jeszcze niewidoczne.
- **K2 — grafiki do Twojej akceptacji:** obrazek [`ANALIZA_9_kopalnia_grafiki_K2.png`](ANALIZA_9_kopalnia_grafiki_K2.png)
  — sześć stref na poziomach z generatora, Sówka w strojach trzech klas (podstawowy strój i z lepszym ekwipunkiem),
  pięć rodzajów ciem i złota ćma (także świecąca przed atakiem i przepędzona), pająk, boss w czterech kolorach
  z ostrzeżeniem przed szarżą, kamienie, rudy i kryształy z pęknięciami, drabiny, skrzynki, źródełko, grzyby,
  pajęczyna, skrzynia-zagadka, Kret Wiesław, gołąb pocztowy, obrona kózki, ikony łupów i ekwipunku, Kuźnia Kozy Bogny
  i poziom w ciemności. Rysunki to kod gry (te same funkcje trafią do gry w K3).
- Testy: 531 jednostkowych (nowe: logika kopalni i jej grafiki).

**2026-12-03 (Twoja akceptacja grafik kopalni i poprawka domu zimą):**

- **Grafiki kopalni (K2) zaakceptowane** („Akceptuję.”) — dalej etap K3: wejście do kopalni, poziom 0 z wyborem klasy
  i ekwipunku, ekran poziomu.
- **Dom zimą** („…na dachu jest krzywa linia/pół okrąg biały. Dziwnie to wygląda. Zrób tak, żeby śnieg przykrywał też
  część dachu powyżej tej linii.”): zamiast białej krzywej — gruba czapa śniegu od szczytu dachu do ⅔ wysokości, z falistym
  brzegiem i cieniem; okienko strychu z sowią buzią wygląda spod śniegu, śnieg na kominie i oknie dachowym, sople pod
  okapem. Ten sam błąd był na dachach sklepów w Sowiogrodzie — poprawiony tak samo. Do sprawdzenia na telefonie:
  `TESTY_NA_TELEFONIE.md`, F10 pkt 5.

**2026-12-03 (Sowia Farma — Kopalnia, etap K3: kopalnia w grze):**

- **Twoje zasady (stałe):** „Nie rób testowych linków. Wrzucaj od razu do normalnej gry na Main. Będę testować na
  żywo.” i „Nie aktualizuj też bez wyraźnego polecenia "testy na telefonie md". Wyczyść zawartość tego pliku.” —
  kopalnia jest w normalnej grze (bez `?kopalnia=1`), `TESTY_NA_TELEFONIE.md` wyczyszczony; dopisuję do niego tylko
  na polecenie „testy na telefonie md”.
- **Jak wejść:** brama do Lasu w płocie u góry farmy (od 29. dnia farmy albo od Rangi 2).
- **Przedsionek (poziom 0):** komnata z ogniskiem, Skrzynią górniczą, tablicą i drabinami; arkusz z trzema klasami
  (Sówka od razu zmienia strój), slotami ekwipunku (rzeczy innych klas wyszarzone — „Tylko dla …”) i „Schodzę!”.
- **Poziomy:** jaskinie z generatora (K1) narysowane grafikami K2, ćmy, kamienie (2–4 uderzenia kilofem, pęknięcia,
  łupy), skrzynki, grzyby, źródełko, gołąb pocztowy, półmrok poza „sowimi oczami”; drabina w dół (czasem pod kamieniem
  — albo po przepędzeniu wszystkich ciem); pasek kopalni w nagłówku (↑, serduszka, poziom, łupy).
- **Powrót:** ↑ → pytanie → wynik wyprawy z obrazkami łupów; łupy w plecaku (grupa „Z kopalni”); jedna wyprawa dziennie;
  wyprawa w toku wraca po ponownym otwarciu gry.
- **Jeszcze bez walki** (K4): ćma odlatuje po jednym stuknięciu, Sówka nie traci serduszek; boss, kózka z pająkami,
  kupiec i zagadka — pełne wydarzenia w K5.
- Testy: 532 jednostkowe, w przeglądarce testy kopalni na 5 telefonach.

**2026-12-03 (Sowia Farma — Kopalnia, etap K4: walka — w grze):**

- Twoja zasada: „Jeżeli użytkownik może normalnie grać w trakcie Twoich prac i testów to nie zatrzymuj się.” — kopalnia
  została otwarta (zapis kopalni jest normalizowany, kolejne etapy tylko dopisują pola — nic się nie psuje).
- **Walka:** ćmy krążą przy swoich miejscach, a gdy zauważą Sówkę (ok. 4,5 kafelka), lecą zygzakiem; przed atakiem
  **świecą z wykrzyknikiem** (0,85 s — czas na unik), potem rana (½ serduszka, głębiej więcej) i przerwa; po ranie Sówka
  chwilę miga (bez ran). **Stuknięcie ćmy** — cel i atak ciągły: Wojowniczka podlatuje i uderza, Poszukiwaczka smaga
  biczem z 2 kafelków, Czarodziejka strzela gwiazdką z 4 (gwiazdka leci, ściana ją zatrzymuje). Ćma pancerna od gwiazdek
  dostaje połowę, usypiająca spowalnia, cienia przeskakuje, złota ucieka.
- **Pasek walki:** 3 mikstury z pasa i przycisk umiejętności z pierścieniem odnowienia (Huragan skrzydeł, Gwiezdny deszcz,
  Nosek do skarbów). Omdlenie — kózka-ratowniczka i połowa łupów (Tryb Przytulny — wszystkie, ćmy zadają połowę obrażeń).
- Dalej: K5 — boss Ćma Księżycowa, obrona kózki przed pająkami, Kret Wiesław, skrzynia-zagadka.

**2026-12-03 (Sowia Farma — ozdoby F12 i Twoje nowe uwagi):**

- **Walka (K4) jest w grze** (na `main` po zielonych testach).
- **Ozdoby (F12):** w Przytulnym Gniazdku 28 nowych ozdób w grupach „W domu”, „Na farmie”, „W szklarni”, „W Sowiogrodzie”
  i przycisk „Zdejmij”: płotki w kolorach, skrzynka-sówka, ławka, karmnik, fontanna albo posąg sowy, huśtawka, girlanda
  świateł, rabatka, wycieraczka, chorągiewki; rama, lampki, podłoga, tabliczka i zegar w szklarni; kwiaty w donicach,
  chorągiewki, ławka w porcie i latarnie z koszami kwiatów w Sowiogrodzie.
- **Zapisane na dalej** (Analiza 9): wyprawy nie tylko w kopalni — Ciemny Las, Górska Grota, Lochy (rozdz. 3.7, etap K5b);
  przeciwnicy-szkodniki „cute” — mszyce, ślimaki, stonki, gąsienice bielinka, przędziorki, mączliki, turkucie i inni
  (rozdz. 4.8); wędrowni NPC co kilka dni w etapie przyjaźni (rozdz. 10.7).

**2026-12-03 (Sowia Farma — balans ozdób F13):**

- **Ozdoby mają trzy źródła** (Twoja uwaga): w Przytulnym Gniazdku widać wszystkie; **za Dziupaki** kupisz większość,
  **nagrody z wypraw** zdobywa się w kopalni (Latarenki-ćmy, Księżycowy dywan i Posąg sowy za kolejne zwycięstwa nad
  Ćmą Księżycową; Kryształowa lampa, Tapeta w kryształki i Złota rama za skrzynie-zagadki; Wagonik z kryształami za
  uratowaną kózkę; Kryształowy płotek za 10. poziom, Kryształy w donicach Sowiogrodu za 20.), a **w Sowim Butiku** są
  Gałąź ze złotymi liśćmi, Dach-grzybek, Tapeta-galaktyka, Tęczowy dywan, Tęczowy płotek, Skrzynka-sówka, Fontanna
  z sówką i Girlanda świateł (Farma odbiera je sama przy wejściu). Ozdoby F12 trafiły na Main razem z tym balansem.
- **Zapisane na dalej:** unikatowe ozdoby od wędrownych kupców (Analiza 9, rozdz. 10.7) i więcej kozich odmian roślin
  (ok. 10%, Kalafior zostaje 20% — Analiza 9, rozdz. 19; tylko w dokumentacji technicznej, nie w instrukcji dla gracza);
  klasa postaci premium za Wypluffki na jedną wyprawę (Analiza 9, rozdz. 6.5).

**2026-12-03 (Sowia Farma — wydarzenia w kopalni K5):**

- **Ćma Księżycowa naprawdę walczy:** pasek sił u góry ekranu; z daleka sypie liliowym pyłkiem (pół serduszka, da się
  odlecieć), przy ⅔ sił woła 3–5 ćm-pyłków, przy ⅓ szarżuje — najpierw świeci i pokazuje świecącą strzałkę. Pokonana
  zostawia skrzynię bossa, ozdobę z wypraw, drabinę i Iskierkę. Siły bossa zmniejszone (40 zamiast 60 na poziomie 5) —
  po symulacji każda klasa wygrywa z rzeczami startowymi (ok. 25–40 s).
- **Obrona kózki:** pająki wychodzą ze szczelin i idą do kózki (pasek: serduszka kózki i sekundy). Kózka cała po 45 s —
  prezent; podgryziona — ucieka na powierzchnię bez kary. Pająki nie atakują Sówki. Od 5 uratowanych kózek co druga
  wyprawa (mniej więcej) idzie z **kózką-górniczką** — przy omdleniu zostają ¾ łupów zamiast połowy.
- **Kret Wiesław** (nowe imię kupca — Twoja uwaga): wózek z Herbatką z rumianku (60 Dziupaków, do 3, od razu na pas)
  i Latarką (360 Dziupaków, od razu w łapce Czarodziejki i Poszukiwaczki); rzadkie nasiona dojdą razem z roślinami
  z kopalni.
- **Skrzynia-zagadka:** rysunek z czterema znakami na ścianie nad skrzynią; w okienku zapamiętujesz kolejność,
  „Pamiętam!” i układasz znaki — pomyłka bez kary.
- Dalej: K5b — wyprawy w nowe miejsca (Ciemny Las, Górska Grota, Lochy) i szkodniki „cute”, potem K6 — Kuźnia.

**2026-12-03 (Sowia Farma — miejsca wypraw i Ciemny Las, K5b):**

- **Drogowskaz w Przedsionku:** pod Skrzynią górniczą stoi drogowskaz; w arkuszu Przedsionka „Dokąd dziś?” — karty
  Starej kopalni, Ciemnego Lasu, Górskiej Groty i Lochów z rekordem każdego miejsca. Ciemny Las otwiera rekord −10
  w kopalni; Grota i Lochy mają kłódkę i napis „wkrótce”. Jedna wyprawa dziennie — do wybranego miejsca.
- **Ciemny Las:** ściółka z liśćmi, ściany z koron drzew, pni i krzaków; strefy Paprociowy gąszcz, Polana świetlików
  i Mglisty bór; zamiast kamieni krzaki, pniaki z żołędziami, świerczki z szyszkami, pnie z dziuplą (piórka) i pniaki
  z opieńkami; grzyby leśne na ściółce. Łupy (szyszki, żołędzie, piórka, prawdziwki, maślaki, kurki, opieńki) kupuje
  Flora. Własny rekord lasu (kopalni nie zmienia), bez Kryształowej komnaty, leśne nazwy wydarzeń.
- **Szkodniki „cute”** (nikt nie ginie): mszyca przyprowadza siostrę, gdy długo jej nie przepędzisz; ślimak chowa się
  w muszelkę (słabsze ciosy) i zostawia śluz, który spowalnia Sówkę; gąsienica bielinka pełznie falami; ćma
  bukszpanowa. **Królowa Bielinków** — wielka gąsienica w koronie: rzuca listkami, woła gąsieniczki, w fazie 3
  zamienia się w motyla i szarżuje; cztery kolory (Bielinków, Cytrynków, Modraszków, Pawików).
- Kopalnia była otwarta przez cały czas prac (zmiany nie psują zapisów — stare wyprawy to kopalnia).
- Dalej: Górska Grota i Lochy (reszta K5b), potem K6 — Kuźnia.

**2026-12-03 (Sowia Farma — klasy premium, Kapeć i rzeczy kopalni za Wypluffki, część K8):**

- **Klasy premium** (Analiza 9, rozdz. 6.5 — wszystkie trzy): Sowa-Astronautka (Orbita), Sowa-Piratka (Abordaż)
  i Sowa-Ogrodniczka-Ninja (Deszczyk usypia szkodniki). W Przedsionku rząd złotych kart „Klasy premium · na jedną
  wyprawę”; wyprawy kupuje się w Sowim Butiku, zejście w dół zużywa jedną. Własne stroje, bronie z dystansu
  (gwiezdny pył, armatka z konfetti, konewka-wyrzutnia — siła jak najlepsza broń z Kuźni) i Iskierki.
- **Kapeć** (prośba z 2026-12-03): broń do rzucania dla każdej klasy, 10 rzutów, przypomnienie przy 3, potem Sówka
  bierze najlepszą zwykłą broń. **Packa na muchy** też zużywa teraz uderzenia (10).
- **Sowi Butik:** półka „Sowia Farma · Kopalnia” (zakładka „Gry”) — mikstury ×3, Wielka mikstura ×3, Packa, Kapeć,
  Miecz Świetlika, Różdżka z kometą, Bicz z kometą (na 5 wypraw) i wyprawy trzema klasami premium. Kupione trafiają
  do Skrzyni górniczej przy wejściu do Farmy („Z Sowiego Butiku do kopalni: …”).
- Kopalnia była otwarta przez cały czas prac (nowe pola zapisu są dopisywane — stare zapisy działają).
- Dalej: Górska Grota i Lochy (reszta K5b), potem K6 — Kuźnia, K7 — muzyka, reszta K8 (wygląd), K9.

**2026-12-03 (Sowia Farma — Górska Grota, K5b):**

- **Górska Grota** na drogowskazie otwiera się przy rekordzie −20 w kopalni. Strefy: Skalne półki (mech), Grota
  wodospadów (kałuże, strużki wody), Sala stalaktytów (sople, kryształki). Kamienie, rudy i kryształy jak w kopalni
  oraz skałki z górskimi ziołami (szarotka, arnika, macierzanka) i zioła na podłodze — kupuje je Flora.
- **Szkodniki groty:** turkuć podjadek ryje pod ziemią (widać kopczyk, nic go nie trafi), wyskakuje obok Sówki i po
  chwili znów się zakopuje; opuchlak — połowa obrażeń z pocisków; chrabąszcz majowy rozpędza się w pościgu.
- **Turkuć Olbrzym** (boss, w kasku górnika z lampką; 4 kolory): grudki ziemi, małe turkucie w fazie 2, w fazie 3 ryje
  i szarżuje. Własny rekord groty; Kryształowa komnata jest też w grocie.
- Kopalnia była otwarta przez cały czas prac.
- Dalej: Lochy pod starym zamkiem (reszta K5b), potem K6 — Kuźnia, K7 — muzyka, reszta K8 (wygląd), K9.

**2026-12-03 (Sowia Farma — Lochy pod starym zamkiem, K5b):**

- **Lochy pod starym zamkiem** na drogowskazie otwierają się przy rekordzie −30 w kopalni. Strefy: Zamkowe piwnice
  (pochodnie, kraty, słoma), Zbrojownia (chorągwie), Skarbiec (tarcze herbowe, monety na posadzce). Zamiast kamieni —
  gruz, beczki (dawne monety), stare kufry (srebrne kielichy) i stare zbroje (tarcze z herbem); dawne monety leżą też
  na posadzce, skrzynek jest o połowę więcej. Zamkowe skarby kupują na targu.
- **Szkodniki lochów:** stonka z kilku kratek celuje (świecąca strzałka) i biegnie prosto — unik w bok; przędziorek
  zostawia pajęczynki (spowalniają jak śluz); mączliki krążą wokół Sówki; wciornastek po ataku ucieka.
- **Królowa Mszyc** (boss w koronie i gronostajowym płaszczyku; 4 kolory): krople spadzi, mszyce-dworzanki w fazie 2,
  w fazie 3 rozkłada skrzydełka i szarżuje. Własny rekord lochów.
- Kopalnia była otwarta przez cały czas prac. K5b (miejsca wypraw) jest skończony.
- Dalej: K6 — Kuźnia, K7 — muzyka, reszta K8 (wygląd), K9.

**2026-12-03 (Sowia Farma — szkic nowego etapu: Sowia Pralnia i Kuchnia):**

- Twoje prośby: Sówka prowadzi też **pralnię dla mieszkańców Sowiogrodu** — kupuje pralki i suszarki, pierze, suszy,
  prasuje, a później może zatrudniać pomocników; w tym samym etapie **kuchnia** — przepisy kupowane u mieszkańców,
  gotowanie z plonów, dania na sprzedaż albo na czasowe bonusy w kopalni. Na razie **szkic** (bez zmian w grze):
  [`ANALIZA_10_Farma_Pralnia_i_kuchnia.md`](ANALIZA_10_Farma_Pralnia_i_kuchnia.md).
- Kolejność: etap 2 (kopalnia, teraz K6–K9) → etap 3 (przyjaźnie) → **etap 4 (pralnia i kuchnia)**; pełna Analiza 10 —
  po etapie 3, bo kosze z praniem, przepisy i ulubione dania są związane z przyjaźnią z mieszkańcami.

**2026-12-03 (Sowia Farma — Kuźnia Kozy Bogny i gablota, K6):**

- **Kuźnia Kozy Bogny** stoi na ulicy Sowiogrodu tuż przed portem (port przesunął się w prawo). Otwiera się razem
  z kopalnią (list Wujka Romana w 29. dniu albo Ranga 2) — wcześniej deski na drzwiach i kłódka.
- Bogna kuje **od razu** za Dziupaki i rudę (bierze z plecaka, potem ze skrzyni w domu): broń, drugą rękę, stroje
  trzech klas i amulety (do Skrzyni górniczej), **kilof** po kolei — miedziany, srebrny, złoty, tęczowy (złoty
  i tęczowy czasem dają jedną rudę albo kryształ więcej) — i herbatkę z rumianku. Braki na czerwono, komunikat mówi,
  czego brakuje.
- **Gablota na skamieniałości** — ulepszenie w Stolarni Puchacza (1500 Dziupaków + 10 dowolnych warzyw, gdy kopalnia
  jest otwarta), gotowa rano; stoi w chatce pod oknem, osiem dołków, arkusz „Gablota” („Zebrane: N z 8”, brakujące
  „???”). Nagroda przyjaźni Bartka z rozdz. 10.4 Analizy 9 zmieni się w etapie 3.
- Kopalnia była otwarta przez cały czas prac (Kuźnia korzysta z pól zapisu, które już były).
- Dalej: K7 — muzyka, reszta K8 (wygląd), K9.

**2026-12-03 (Sowia Farma — szkic: Zagroda z roślinami-zwierzątkami):**

- Twoja prośba (po wypchnięciu Kuźni): **Zagroda** na farmie jako ulepszenie, a w niej zamiast krów, owiec i świń
  **rośliny z główkami zwierząt** — roślina-krówka daje mleko, roślina-świnka boczek, roślina-kurka jajka,
  roślina-owieczka serek (i wełnę do pralni); składniki do gotowania. Rośliny-zwierzątka **nie mają kozich odmian**.
  Na razie **szkic** (bez zmian w grze): [`ANALIZA_11_Farma_Zagroda.md`](ANALIZA_11_Farma_Zagroda.md).
- Propozycja kolejności: w etapie 4 najpierw Kuchnia + Zagroda, potem Pralnia; pełna analiza razem z Analizą 10.

**2026-12-06 (Sowia Farma — poprawki: „Fruuu” w skrzyni i okno skrzynki sprzedaży):**

- **Skrzynia w domu:** przy każdej rzeczy w skrzyni jest przycisk **„Fruuu”**. Najpierw pytanie (tekst dokładnie
  z Twojej uwagi): „Czy na pewno kcesz zrupić Fruuu [nazwa]?” — „Nie, zostaw” albo „Fruuu!” (cały stos odlatuje
  i zwalnia miejsce). Działa dla każdej rzeczy, także tych, które dojdą do gry później.
- **Skrzynka sprzedaży na podwórku:** stuknięcie niczego już nie sprzedaje — otwiera okno z plonami z plecaka (cena za
  sztukę, „Do skrzynki”), z tym, co już leży w skrzynce (ile Dziupaków przyjdzie rano, „Wyjmij” — do wieczora można
  się rozmyślić) i z przyciskami „Sprzedaj wszystkie plony” i „Zostaw”.
- Gra działała normalnie przez cały czas prac (zmiany nie dotykają zapisu — te same pola `chest` i `box`).
- Dalej: K7 — muzyka kopalni, reszta K8 (wygląd), K9.

**2026-12-06 (Sowia Farma — K7: muzyka i dźwięki kopalni):**

- **Muzyka kopalni** (wygenerowana kodem, tak jak melodie Farmy — bez cudzych nagrań): w Przedsionku ciepła melodia przy ognisku
  (słychać trzaskanie), na poziomach spokojna i tajemnicza (dzwoneczki z echem, ksylofon, kapiąca woda). Gdy szkodnik
  zauważy Sówkę, świeci przed ciosem, szarżuje albo celuje — i przy obronie kózki — muzyka płynnie przechodzi
  w szybką melodię walki (ta sama tonacja), a po 3 s spokoju wraca do zwiedzania. Poziom z bossem ma własną, „wielką”,
  ale wesołą melodię z organkami i chórkiem „hu-hu”. Ta sama muzyka gra w kopalni, Ciemnym Lesie, Górskiej Grocie
  i Lochach.
- **19 nowych odgłosów** zamiast tymczasowych dźwięków farmy: kilof (inaczej kamień, kryształ, drewno, zbroja, krzaki
  i zioła), machnięcie skrzydłem, gwiazdka, „puf” przy trafieniu, szelest odlatujących szkodników, tupot pajączków,
  „ojej”, gdy Sówka oberwie, gwizdek ostrzeżenia, łyk mikstury, faza bossa, umiejętność klasy, drabina, skrzynka,
  fanfara po bossie (muzyka na chwilę cichnie), omdlenie i melodyjka powrotu na powierzchnię. Odgłosy kopalni
  wczytują się dopiero przy pierwszym wejściu do kopalni (farma startuje tak samo szybko jak dotąd).
- Gra działała normalnie przez cały czas prac (zmiany nie dotykają zapisu).
- Dalej: reszta K8 (wygląd: Lampa-humbak, hełmy, Wagonik-rakieta), K9.

**2026-12-06 (Sowia Farma — reszta K8: wygląd z Sowiego Butiku w kopalni):**

- Na półce Sowiego Butiku „Sowia Farma · Kopalnia” jest pięć rzeczy „tylko wygląd” (kupowanych raz): **Lampa-humbak**
  (499 — mały niebieski humbak-lampion przy Sówce, każda klasa), **Hełm-czajniczek** (299 — Wojowniczka),
  **Kapelusz poszukiwaczki z piórem humbaka** (399 — Poszukiwaczka), **Kapelusz-galaktyka** (599 — Czarodziejka)
  i **Wagonik-rakieta** (699 — po „Schodzę!” Sówka zjeżdża na pierwszy poziom w wagoniku z silnikami; szkodniki czekają,
  aż wysiądzie).
- Kupione rzeczy Farma odbiera przy wejściu (komunikat „Z Sowiego Butiku do kopalni: …”) i od razu je zakłada;
  w Przedsionku (Skrzynia górnicza) jest lista „Wygląd z Sowiego Butiku · tylko wygląd” z przyciskami „Zdejmij”
  i „Załóż”. Czapka pasuje tylko do swojej klasy; nic nie zmienia walki.
- Gra działała normalnie przez cały czas prac (nowe pola zapisu są puste, dopóki nic nie kupisz).
- Dalej: K9 (Akademia, Rekordy, Galeria, Dziupla, strojenie, testy, „Jak grać?”).

**2026-12-06 (Sowia Farma — K9: kopalnia w całym Sowim Świecie; koniec etapu 2 — kopalni z walką):**

- **Sowia Akademia:** dwa nowe zadania dnia („Zejdź na 10. poziom wyprawy w Sowiej Farmie”, „Przepędź 15 ciem albo
  szkodników na wyprawach”) i cztery osiągnięcia: **Górniczka** (25. poziom kopalni), **Pogromczyni Ciem** (5 bossów
  wypraw), **Pasterka kózek** (5 obronionych kózek), **Kolekcjonerka** (wszystkie 8 skamieniałości w gablocie).
  Wyprawy rozegrane wcześniej liczą się od razu.
- **Rekordy Farmy:** najgłębszy poziom kopalni, wyprawy, pokonani bossowie wypraw, obronione kózki, skamieniałości.
- **Galeria:** 5 nowych zdjęć (65–69) — sowa w dziupli (5. poziom), ćma księżycowa (pierwszy boss), ćma atlas
  (100 ciem i szkodników), geoda ametystu (20. poziom), kózka na skale (3 obronione kózki); razem 69 zdjęć.
- **Sowia Dziupla:** ozdoby za kopalnię — okno „Kopalnia” (10. poziom), Lampa-kryształ (3 bossów), Hełm-garnek
  (10 wypraw); rysunki w etapie D5 („Wkrótce”).
- **„Jak grać?”:** 9. karta Farmy „Kopalnia i wyprawy”.
- **Sowi Butik (uwaga właściciela):** Packa na muchy ma rysunek prawdziwej packi (żółta siateczka, czerwona rączka)
  zamiast emoji muchy.
- **Strojenie i płynność:** symulator — Dziupaki z kopalni to 8–12% dochodu farmy (cel: do ok. 15%), razem
  z kryształami 16–26%, a Kuźnia i herbatki kosztują więcej; liczby walki bez zmian do testów na telefonie. Kopalnia
  z bossem i 12 ćmami — ok. 34 kl./s na słabszym telefonie (tak jak przeciąganie po grządkach).
- **Komunikaty w Farmie:** gdy naraz przychodzi dużo komunikatów (nagrody Akademii i Galerii, łupy), ważne napisy
  wyprawy — „Boss odlatuje… Skrzynia bossa”, „Kózka bezpieczna!”, „Skrzynia-zagadka otwarta” — pokazują się pierwsze,
  a odpowiedź na ostatni ruch gracza (np. zakup u Kreta) nie znika; przy nadmiarze odpadają najstarsze.
- Gra działała normalnie przez cały czas prac (zmiany tylko dopisują podsumowanie do Akademii i Rekordów).
- Etap 2 (kopalnia z walką, K1–K9) gotowy — czas na testy na telefonie. Dalej (w nowym oknie rozmowy): etap 3 —
  przyjaźnie i mieszkańcy Sowiogrodu.

**2026-12-06 (Sowi Butik — wszystkie ikonki rysowane, uwaga właściciela):**

- „Popraw wszystkie ikony w butiku, żeby to nie były zwykłe emoji tylko ikony SVG w stylu Sowiego Świata.” — każda
  rzecz w Butiku ma własny rysunek w stylu Sowiego Świata (ciemny kontur, pastelowe kolory, biały błysk): 13 strojów
  za piórka, dłuższe kózki, 9 kostiumów, 6 śladów, 5 głosów, 4 tańce, 24 ozdoby premium Dziupli, 5 rzeczy z Sowich
  Trójek, 17 rzeczy z Farmy i 15 z kopalni (razem 99 rysunków) oraz ikonki Butiku: piórko (waluta), kłódka, tuba
  ogłoszenia, klepsydra, jajko-niespodzianka, telewizor z reklamą, prezent, sówka, aparat, humbak i błysk „Premium”.
- To samo w Szafie, w „Doładuj Wypluffki”, w Dekoratorze Dziupli i w Sowim Butiku w zakładce **Sowa** dawnego menu —
  nigdzie w sklepie nie ma już emoji.
- Nowy moduł `shared/dziupla/butik-icons.js` (service worker v21 — telefony pobiorą go same).
- Gra działała normalnie przez cały czas prac (zmienia się tylko wygląd ikonek).

**2026-12-07 (Sowia Farma — etap 3: plan przyjaźni i prezentów):**

- Twoje polecenie: etap 3 — przyjaźnie i prezenty dla mieszkańców Sowiogrodu. **Rozdział 10 Analizy 9 przepisany**:
  12 przyjaciół (7 mieszkańców i 5 kózek z tablicy — kózki przychodzą na ulicę, po dwie dziennie), **kwiatki
  z płatkami** (5 płatków = 1 kwiatek; rozmowa +1, prezent ulubiony +3, lubiany +2, zwykły +1, nielubiany 0, urodziny
  ×2), co kto lubi, nagrody przy 2 / 4 / 6 / 8 / 10 kwiatkach, mieszkańcy na bruku przed sklepami (stuknięcie budynku —
  sklep jak dziś, stuknięcie postaci — rozmowa i prezent), księga „Przyjaciele”, wędrowni goście, Sowie Drzewko,
  furtki na pralnię, kuchnię i Zagrodę.
- **Nowa nagroda Bartka (propozycja):** **Wózek dostawczy** — zamówienia z tablicy oddaje się prosto z farmy, a w etapie
  4 wózek zawiezie kosze z praniem i dania (inne możliwości: półka na kryształy, podświetlana gablota). Zapisane też
  w `UWAGI_WLASCICIELA.md` (N5c).
- **Plan P1–P9** (ok. 22–28 dni): P1 logika, P2 rozmowa i księga, P3 prezenty i urodziny, P4a nagrody 2 / 4 / 6, P4b
  nagrody 8 / 10, P5 wędrowni goście, P6 Akademia i Rekordy, P7–P8 Sowie Drzewko, P9 ikonki Farmy bez emoji.
  **10 decyzji do potwierdzenia** — Analiza 9, rozdz. 10.10; zaczynam według rekomendacji, każdą można zmienić.

**2026-12-07 (Sowia Farma — etap 3, P1: logika przyjaźni):**

- W grze przybyła „pamięć przyjaźni” — bez nowych ekranów. Gra wie już, kto jest przyjacielem (12 osób: Klementyna,
  Henio, Pola, Bartek, Flora, Ola, Bogna i 5 kózek z tablicy), kiedy ma urodziny, co lubi, czego nie lubi i jakie
  nagrody da przy 2 / 4 / 6 / 8 / 10 kwiatkach.
- **Już teraz liczą się płatki:** każde zamówienie z tablicy daje +1 płatek osobie, która prosiła, a festyn +3 płatki
  gospodarzowi (Flora, Henio, Klementyna, Bartek). Gdy w kolejnych etapach przyjdą rozmowy, prezenty i księga
  „Przyjaciele”, te płatki już będą — nic nie przepada.
- Rozmowa (+1 raz dziennie) i prezent (raz dziennie, ulubiony +3, lubiany +2, zwykły +1, nielubiany 0, lepsza jakość
  +1, urodziny ×2) są gotowe w logice — na ekranie pojawią się w P2–P3.
- Tempo sprawdzone graczem-symulatorem: rozmowa i ulubiony prezent codziennie — pełna przyjaźń po 13 dniach, pierwszy
  list (2 kwiatki) po 3 dniach; same rozmowy — 50 dni.
- Urodziny w Poranku i listy z nagrodami — razem z rozmową i prezentami (P3, P4a), żeby zapowiedź nie wisiała bez
  możliwości dania prezentu.
- Gra działała normalnie przez cały czas prac (stary zapis wczytuje się bez zmian, nowe pole `friends` dopisuje się
  samo).

**2026-12-07 (Sowia Farma — etap 3, P2: mieszkańcy na ulicy i rozmowa):**

- Mieszkańcy wyszli ze sklepów: stoją na bruku tuż obok drzwi (na drzwiach — tabliczka „Otwarte”), a co dzień na ulicę
  przychodzą **dwie kózki z tablicy ogłoszeń** (każdego dnia inne). Henio dalej pływa w porcie.
- **Stuknięcie mieszkańca = rozmowa:** portret, 10 kwiatków przyjaźni, dymek dnia (pogoda, pora roku, podpowiedź, co
  lubi, a im większa przyjaźń — tym milsze słowa; w urodziny — dymek urodzinowy). Pierwsza rozmowa dnia daje
  **+1 płatek**. Z rozmowy: „Sklep” (u Henia „Targ”) i „Przyjaciele”. Stuknięcie budynku dalej otwiera sklep.
- **Księga „Przyjaciele”** (mapa → „Przyjaciele”): kafelek każdej osoby — kwiatki, urodziny („za 12 dni” / „dziś!”),
  dzisiejsza rozmowa, następna nagroda; osoby jeszcze nieznane (zamknięty sklep) — ciemny zarys i kiedy je poznasz.
- Ikonki przyjaźni (kwiatek z płatkami, balonik, znaczek, a na zapas prezent, list, serce, buźka, chmurka) rysowane
  jako SVG w stylu Sowiego Świata — bez emoji.
- Poprawka przy okazji: kózka-górniczka w kopalni (pomocniczka z K5) nie rysowała się — teraz ją widać.
- Prezenty, urodziny w Poranku i listy z nagrodami — następne etapy (P3, P4a). Zapis bez nowych pól (płatki i dzień
  rozmowy w polu `friends` z P1).

**2026-12-07 (Sowia Farma — etap 3, P3: prezenty i urodziny):**

- W rozmowie przybył przycisk **„Daj prezent”** (raz dziennie każdej osobie). Wybór prezentu pokazuje rzeczy
  z plecaka, które można podarować (plony, kwiaty, sadzonki, łupy z wypraw, trufla, piórko), w grupach jak w plecaku.
  „Daj” oddaje jedną sztukę: dymek reakcji, **+3 / +2 / +1 / 0 płatków** (ulubione / lubiane / zwykłe / nielubiane),
  +1 za lepszą jakość, **×2 w urodziny**, a nad postacią wylatują kolorowe płatki.
- **Gusta odkrywa się prezentami:** każda podarowana rzecz zapisuje się w księdze „Przyjaciele” (serduszko —
  uwielbia, uśmiech — lubi, szara chmurka — nie lubi; „?” — jeszcze nieodkryte), a w wyborze prezentu stoją te same
  znaczki.
- **Na ulicy:** nad tymi, którzy dziś nie dostali prezentu, podskakuje paczuszka; w urodziny — czerwony balonik
  (cały dzień).
- **Urodziny:** karta „Poranek” mówi „Jutro urodziny ma … — przygotuj prezent!” i „Dziś urodziny ma …”, podpowiedź
  na ulicy przypomina o prezencie, a **kalendarz w chatce** ma baloniki na dniach urodzin i „Najbliższe urodziny: …”.
- Następny etap: P4a — listy z nagrodami za 2 / 4 / 6 kwiatków (prezenty, zniżki, prośby przyjaciół).

**2026-12-07 (Sowia Farma — etap 3, P4a: nagrody za 2 / 4 / 6 kwiatków):**

- **Listy od przyjaciół:** za 2, 4 i 6 kwiatków przyjaciel przysyła rano list (karta „Poranek”: „Poczta: list od
  Klementyny!”, pod nią list z podpisem; dzisiejsze listy — też w skrzynce na listy). Za 2 kwiatki — prezent (np.
  Klementyna 3 × Nawóz jakości, Pola — Zraszacz, Bogna — 2 herbatki do Skrzyni górniczej). Po nowym kwiatku rozmowa
  i prezent zapowiadają: „Jutro rano list od …!”.
- **Zniżki (4 kwiatki):** 10% mniej Dziupaków w sklepie tej osoby (Kozi Sklepik, Warsztat, Stolarnia, Kwiaciarnia,
  Przytulne Gniazdko, Kuźnia; plony i ruda w cenie bez zmian) — w sklepie różowa notka z serduszkiem i przekreślona
  stara cena. **Henio płaci 5% więcej za plony w porcie.** Kózki przysyłają drugi list z Tęczowym nawozem.
- **Prośby przyjaciół (6 kwiatków):** na tablicy ogłoszeń różowa karteczka „Prośba od przyjaciela” — 1–3 sztuki
  czegoś, co ta osoba lubi i co da się teraz zdobyć (plon tej pory roku, ruda albo kryształ z odwiedzonych stref
  kopalni); wisi tydzień, najwyżej jedna naraz, nowa najwcześniej po tygodniu. Nagroda: Dziupaki, serduszko Rangi
  i +3 płatki.
- Księga „Przyjaciele” pokazuje, co już masz („Masz: …”). Nagrody za 8 i 10 kwiatków czekają (P4b) — nic nie ginie.
- Następny etap: P4b — odwiedziny na farmie i wyjątkowe nagrody (w tym Wózek dostawczy Bartka).

## 6. Zadania na przyszłość i otwarte decyzje (przeniesione 2026-12-07 z usuniętych analiz)

| #    | Co                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Skąd                                 | Kiedy                                            |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------ | ------------------------------------------------ |
| 6.1  | **Stare dane SowieGry w starym projekcie Firebase** (`rpg-dataslate-relay`, archiwum po przeniesieniu bazy 2026-11-23). **Twoja decyzja (2026-12-15): „Tego nigdy nie ruszasz. Sam to usunę.”** — nie czytam, nie kopiuję i nie kasuję tych danych; usuwasz je sam.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `PRZENIESIENIE_FIRESTORE.md`, krok 7 | zamknięte — robisz to sam                        |
| 6.2  | **W10 — kopia zapasowa i przywracanie z pliku w panelu admina** (Sowi Bank): „Pobierz kopię zapasową” — wszystkie dane SowieGry (`sowiegry/meta`, profil, dokumenty gier z historią, portfel Wypluffków z prośbami i historią) w jednym pliku JSON 1:1 ze znacznikami czasu, przed pobraniem podsumowanie (data, liczba dokumentów, saldo, poziom Akademii); „Przywróć z pliku” — wybór pliku, sprawdzenie, że to cała kopia SowieGry, podgląd zmian, okno „Przywrócić? Obecne dane zostaną zastąpione”, **najpierw automatyczna kopia obecnego stanu**, potem zapis (dokumenty spoza kopii usuwane); znacznik w `sowiegry/meta`, po którym otwarta gra wczytuje dane od nowa. Bez nowych uprawnień (obecne reguły na to pozwalają). Testy: kopia → przywrócenie na emulatorze 1:1, plik uszkodzony albo obcy odrzucany. **2026-12-15: „będziemy robić”** — kolejność zaproponuję po audycie. **2026-12-20: zrobione** — karta „Kopia zapasowa” w Sowim Banku, `SowieCloud.backup` (opis: `docs/Documentation.md`, `Admin/docs/`).                                 | Analiza 7b, rozdz. 8.3               | ✅ zrobione 2026-12-20                           |
| 6.3  | **Sowia Farma — mrozy i rośliny sezonowe** („być może wprowadzimy sezonowe rośliny i w przyszłości niektóre rośliny nie przetrwają zimy”): katalog ma już pole `zimuje`, a noc — wyłączoną regułę `features.frost`. Ostrzeżenie kilka dni przed zimą (prognoza, list Wujka), okrycie albo przeniesienie rośliny do szklarni lub domu. **Zgoda (2026-12-15), przy czym rośliny za Wypluffki mają być całoroczne** (mróz ich nie rusza). **Plan (2026-12-21): [`ANALIZA_14_Farma_mrozy_i_kozie_odmiany.md`](ANALIZA_14_Farma_mrozy_i_kozie_odmiany.md)** — mróz pierwszej zimowej nocy na polu i w ogrodzie, ostrzeżenia (list Wujka, Poranek, „Kończysz dzień?”, prognoza), Słomiany kapturek, łagodny start po liście; robię według moich rekomendacji (rozdz. 6). **Zrobione (2026-12-21): M1–M2 i atlas** — mróz, list Wujka, przypomnienia i Słomiany kapturek (wpis z 2026-12-21). **Zrobione (2026-12-21): M3 i atlas** — kozie odmiany (punkt 6.10). **Punkt skończony.**                                                                                                                                                                             | Analiza 8, rozdz. 5.5                | kolejność: 5. (punkt 6.14) — na Twoje polecenie  |
| 6.4  | **Sowia Farma — Las za farmą** (rzędy lasu nad płotem są dziś tylko rysunkiem, a brama prowadzi do Przedsionka kopalni): **Twoje polecenie (2026-12-15): po audycie kodu nowa analiza, jak wykorzystać to miejsce.** **Analiza gotowa (2026-12-20): [`ANALIZA_13_Farma_Las.md`](ANALIZA_13_Farma_Las.md)** — spokojny Las bez walki tuż za bramą (wejście do kopalni na pierwszej polanie): runo leśne według pór roku, chochliki Pracu Pracu przeganiane huknięciem (odzyskiwanie polan), Dziczy zakątek z truflami, Ćmia latarenka z albumem 12 ciem, zabłąkana kózka, leśne przepisy; etapy L1–L6 i atlas. **Twoja decyzja (2026-12-20): „Zgoda na rekomendacje”** — wszystkie 8 pytań według rekomendacji (N15). **Zrobione (2026-12-20): L1–L4 i atlas** — polany, runo, chochliki i stosy maili, dziki, zabłąkana kózka (wpis z 2026-12-20); **(2026-12-21): L5 i atlas** — Ćmia latarenka, Album ciem i Lampka z ćmami; **L6 i atlas** — leśne przysmaki, prezenty, Las w Akademii, Rekordach, „Jak grać?” i na mapie (wpisy z 2026-12-21). **Las gotowy.** | Analiza 8, rozdz. 10.5               | kolejność: 4. (punkt 6.14) — ✅ zrobione (L1–L6) |
| 6.5  | **Sowia Farma w wersji demo** — **Twoja decyzja (2026-12-15): „Farmy nie będzie w demo.”** (wcześniej, F9c: „na samym końcu”). Wersja demo zostaje bez Farmy (`demo: false`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Analiza 8                            | zamknięte — bez Farmy                            |
| 6.6  | **Nowsza wersja Playwrighta** i powrót testów w GitHubie na najnowszy system (dziś `ubuntu-24.04`). Zostawiłeś to mnie (2026-12-15): **na razie zostaje obecna wersja** (działa w GitHubie i z przeglądarką w środowisku pracy); zmienię ją osobnym, małym etapem, gdy GitHub wycofa obecny system maszyn albo nowsza wersja będzie potrzebna.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | punkt 4.5                            | gdy będzie potrzebne (moja decyzja)              |
| 6.7  | **Sowia Farma — decyzje etapu 4** (Analiza 10, rozdz. 12 — 16 decyzji; Analiza 11, rozdz. 12 — 10 decyzji): przyjęte według moich rekomendacji i wdrożone (etap 4 skończony). **Twoja decyzja (2026-12-15): wstępnie zgoda na wszystkie** — poprawki i uzupełnienia dopiszesz, wtedy je zrobię.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Analizy 10 i 11                      | gdy zechcesz                                     |
| 6.8  | **A1 — audyt kodu** (dawna Analiza 8, etap F11): przegląd wszystkich plików, komentarze po polsku w kodzie, porządki bez zmian w działaniu gier (testy zielone przed `main`). **Twoje polecenie (2026-12-15): „zrób audyt kodu”** — w nowym oknie rozmowy.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `UWAGI_WLASCICIELA.md` — A1, N13     | ✅ zrobione 2026-12-20 (raport niżej)            |
| 6.9  | **Sowie Trójki — aktualizacja** (N3a, N3b): kilka–kilkanaście nowych poziomów (każdy na 3 gwiazdki bez dodatkowych ruchów), tryb bez końca (losowana plansza, bez gwiazdek), ruchy do trybu bez końca za Wypluffki. Zrobione już 2026-12-01 (drugi etap Trójek): 90 poziomów zamiast 45 (Sowi Las, Kozie Góry, Nocne Niebo — każdy na 3 gwiazdki bez dodatkowych ruchów, sprawdza to test), tryb bez końca (`SowieTrojki/endless.js`, rekord punktów, bez gwiazdek) i „Garść ruchów” / „Worek ruchów” za Wypluffki tylko do niego — `SowieTrojki/docs/Documentation.md`, „Drugi etap”.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `UWAGI_WLASCICIELA.md` — N3a, N3b    | ✅ zrobione 2026-12-01                           |
| 6.10 | **Sowia Farma — więcej kozich odmian roślin** (N4s): ok. 10% szansy na zastąpienie zwykłej odmiany (Kozi kalafior zostaje 20%); niespodzianka — tylko w Documentation i Analizach. **Plan (2026-12-21): Analiza 14, rozdz. 4** — 6 odmian (rzodkiewka, tulipan, truskawka, słonecznik, dynia, kapusta), 10%, plon +12%. **Zrobione (2026-12-21): M3 i atlas** — 6 kozich odmian w grze (wpis z 2026-12-21). **Punkt skończony.**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Analiza 9, rozdz. 19                 | kolejność: 5. (punkt 6.14) — na Twoje polecenie  |
| 6.11 | **Wyprawy — klasa premium za Wypluffki** (N4t): do użycia na jedną wyprawę. Zrobione już 2026-12-03 razem z Kapciem: trzy klasy premium z Analizy 9, rozdz. 6.5 (Sowa-Astronautka, Sowa-Piratka, Sowa-Ogrodniczka-Ninja), wyprawy nimi w Sowim Butiku — `SowiaFarma/docs/Documentation.md`, rozdz. 9k.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Analiza 9, rozdz. 6.5                | ✅ zrobione 2026-12-03                           |
| 6.12 | **Rysowane ikonki SVG zamiast emoji w pozostałych grach** (Łącz i Hoduj, menu i Akademia, Sowie Trójki, panel admina; ekran hasła i wczytywania — `shared/password-gate.js`, decyzja z 2026-12-20) — w stylu Sowiego Świata, z dopisaniem do atlasu.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | wpis z 2026-12-07 (atlas)            | zrobione 2026-12-21 (I1–I5)                      |
| 6.13 | **Sowia Farma — bronie premium za Dziupaki** (N14, prośba z 2026-12-20): każda z sześciu klas wypraw dostaje co najmniej jedną broń premium kupowaną za Dziupaki — z ograniczoną liczbą użyć, nieco lepszą od zwykłej i z innym działaniem (np. trafia wskazanego wroga i dodatkowo najbliższego albo ma mały atak obszarowy), w stylu i humorze Sowiego Świata. Propozycja broni zaakceptowana 2026-12-20 — niżej, punkt 6.13; rysunki „w ciemno” (bez obrazka do akceptacji).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `UWAGI_WLASCICIELA.md` — N14, N16    | ✅ zrobione 2026-12-20                           |

### 6.8. Audyt kodu A1 — plan części i postęp (od 2026-12-15)

Zakres (Twoje polecenie z 2026-12-15): wszystkie pliki — `shared/`, strony główne (`index.html`, `menu.html`,
`demo.html`), każda gra, `SowiaFarma/`, `Admin/`, `lab/`, `scripts/`, `sw.js`, `Uzyte_Grafiki/` i `tests/`
(ok. 130 tys. linii kodu i 42 tys. linii testów). W każdym pliku: komentarz na początku (po co jest plik i z czym się
łączy) i komentarze po polsku przy funkcjach i trudniejszych miejscach; poprawa nieaktualnych komentarzy; martwy kod,
powtórzenia, nieużywane eksporty i pliki — usuwane tylko, gdy grep i testy potwierdzą, że nic z nich nie korzysta.
**Audyt nie zmienia działania gier ani zapisu.** Oczywiste błędy — osobny commit z testem; to, co zmieniłoby
rozgrywkę, balans albo wygląd — tylko wpis niżej (do Twojej decyzji). Każda część: `npm run lint`,
`npm run format:check`, testy jednostkowe, pełny `npm test` na zielono, potem `main` i gałąź robocza, potem CI.

Jak mierzę (żeby kolejne okno rozmowy mogło kontynuować): **`node scripts/audyt-kodu.mjs komentarze|eksporty|naglowki
[folder …]`** (skrypt dodany w A1a, tylko czyta pliki): (1) nagłówek pliku i komentarz nad każdą funkcją (deklaracje,
strzałki z blokiem, metody, klasy; separator `// ---` się nie liczy);
(2) nieużywane eksporty — nazwa eksportu szukana we wszystkich innych plikach (pliki importowane w całości przez
`import * as` są pomijane); dodatkowo ESLint z regułami `no-unused-vars` i `no-undef` w tymczasowej konfiguracji (nie
w repozytorium) — cały kod przed audytem: 15 nieużywanych zmiennych, 0 niezdefiniowanych nazw;
(3) zgodność z `AGENTS.md` — każdy plik i każda eksportowana funkcja gry wymienione w jej `docs/Documentation.md`,
README po polsku dla gracza, każda grafika w atlasie.

| Część | Zakres                                                                                                                                                                                                                                    | Stan          |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| A1a   | skrypty klasyczne `shared/` (`sowie-platform.js`, `sowie-cloud.js`, `password-gate.js`, `pwa.js`, `owl-gallery.js`, `cute-ui.css`), strony główne, `sw.js`, `config/`, `manifest.webmanifest`, `eslint.config.js`, `playwright.config.js` | ✅ 2026-12-15 |
| A1b   | `shared/engine/`, `shared/ui/`, `shared/world/`                                                                                                                                                                                           | ✅ 2026-12-15 |
| A1c   | `shared/menu/`, `shared/meta/`                                                                                                                                                                                                            | ✅ 2026-12-15 |
| A1d   | `shared/dziupla/` (Sowia Dziupla, Butik, Wypluffkomat)                                                                                                                                                                                    | ✅ 2026-12-20 |
| A1e   | Sowia Ucieczka, Sowie Tory, Sowa w Chmurach (kod i `docs/`)                                                                                                                                                                               | ✅ 2026-12-20 |
| A1f   | Sowie Ogrody, Łącz i Hoduj (kod i `docs/`)                                                                                                                                                                                                | ✅ 2026-12-20 |
| A1g   | Sowie Trójki (kod i `docs/`)                                                                                                                                                                                                              | ✅ 2026-12-20 |
| A1h   | Sowia Farma — `config.js`, `state.js`, `data/`                                                                                                                                                                                            | ✅ 2026-12-20 |
| A1i   | Sowia Farma — `sim/`                                                                                                                                                                                                                      | ✅ 2026-12-20 |
| A1j   | Sowia Farma — `render/` (bez `render/art/`), `world/`, `creatures.js`                                                                                                                                                                     | ✅ 2026-12-20 |
| A1k   | Sowia Farma — `render/art/` (rysunki)                                                                                                                                                                                                     | ✅ 2026-12-20 |
| A1l   | Sowia Farma — `ui/`, `main.js`, `style.css`, `index.html`, zgodność `SowiaFarma/docs/`                                                                                                                                                    | ✅ 2026-12-20 |
| A1m   | `Admin/`, `lab/`, `scripts/`                                                                                                                                                                                                              | ✅ 2026-12-20 |
| A1n   | `Uzyte_Grafiki/` (kod atlasu i to, czy ma wszystkie grafiki)                                                                                                                                                                              | ✅ 2026-12-20 |
| A1o   | `tests/` (jednostkowe, reguły, e2e — nagłówki, pomocnicze funkcje, martwe testy)                                                                                                                                                          | ✅ 2026-12-20 |
| A1p   | główny `docs/`, test pilnujący komentarza na początku pliku, raport końcowy, A1 → ✅ w `UWAGI_WLASCICIELA.md`                                                                                                                             | ✅ 2026-12-20 |

Stan przed audytem (pomiar 2026-12-15): 302 pliki kodu poza `tests/` — 15 bez komentarza na początku, 3700 funkcji
najwyższego poziomu, z tego 1351 bez komentarza; `tests/` — 127 plików, 10 bez komentarza na początku, 494 funkcje,
330 bez komentarza.

Wyniki części:

- **A1a (2026-12-15):** komentarze na początku i przy funkcjach w `sowie-platform.js`, `sowie-cloud.js` (77 funkcji),
  `password-gate.js`, `pwa.js`, `owl-gallery.js`, `sw.js`, `cute-ui.css`, `demo.html`, `eslint.config.js`,
  `playwright.config.js`, `config/firebase-config.js`. Nieaktualne komentarze poprawione: Farma w demie (teraz: „Farmy nie
  będzie w demo.”), `savesGame` („Sowia Farma przed publikacją reguł” — Farma zapisuje się w bazie od F9b) i pomieszany
  opis `setMergeHandler`, liczba zdjęć Galerii (64 → 71), rozmiary miniatur (800 → 600 px), wzmianka o bibliotece p5
  (już jej nie ma). Usunięty martwy kod: w `SowiePlatform` magistrala zdarzeń `emit` / `on` (zdarzeń `cloud:status`,
  `cloud:ready`, `cloud:profile-reloaded` nikt nie odbierał — dokumentacja wymieniała też zdarzenia, których kod od dawna
  nie wysyła), `shouldRun`, `random()`, `now()` i `createRng` w API (generator dalej działa dla `?seed=`). Publiczne,
  opisane funkcje diagnostyczne (`SowieCloud.backendKind()`, `SowiePasswordGate`) zostają. Dokumentacja: `docs/Documentation.md`
  (SowiePlatform, opcje `createCloud`). Nowy skrypt `scripts/audyt-kodu.mjs`.
- **A1b (2026-12-15):** 35 plików `shared/engine/`, `shared/ui/`, `shared/world/` — wszystkie mają komentarz na początku
  (`input.js` dostał go nad importem, z listą gier, które go używają); ok. 170 komentarzy przy funkcjach (pętla,
  limiter klatek, automat płynności, powłoka telefonu, atlas, dźwięk, gesty, HUD, menu pauzy, komunikaty, wyniki,
  animator sowy). Bez komentarza zostały tylko krótkie jednolinijkowe strzałki opisane zbiorczo nad nimi. Usunięty
  martwy kod: `LEAF_KINDS` w `shared/world/catalog.js` (kopia punktów za liście — każda gra ma je we własnym
  `config.js`, nikt jej nie czytał). Zostawione celowo: moduły silnika używane dziś tylko przez testy
  (`createTweens`, `ease`, `createScenes`, `aabb`, `circleRect`, `hitbox`) — to opisana biblioteka Sowiego Silnika dla
  kolejnych gier, i stałe eksportowane opisane w dokumentacji jako API (`SCORE_TEXT_MS`, `QUALITY_MODES`,
  `SLOW_BANNER_TEXT`, `TOAST_DEFAULTS` itd.). Znaleziony i poprawiony błąd w `tween.js` (niżej). Dokumentacja:
  `docs/Documentation.md` (`TOAST_DEFAULTS`, opcja `now` komunikatów, poprawka animacji, katalog bez `LEAF_KINDS`).
- **A1c (2026-12-15):** 18 plików `shared/menu/` i `shared/meta/` — ok. 130 komentarzy przy funkcjach (menu, wersja
  demo, Galeria, karty gier i ich ilustracje, zakładka „Sowa”, Akademia, SowieProgress, Butik, Wypluffki). Nieaktualne
  komentarze poprawione: Farma w demie (`shared/menu/demo.js` — teraz „Farmy nie będzie w demo.”), liczba zdjęć
  Galerii (55 → 71, `gallery.js`), menu jako ekran startowy (`menu.js` — od 2026-11-29 startem jest Dziupla, menu to
  `menu.html`), opisy ilustracji kart (`games.js` — zgodne z tym, co rysują), „Farma przed publikacją reguł”
  (`owl-tab.js`). Usunięty martwy kod: `SowieAcademy.handle` (kopia tego, co robi `SowieProgress.emit` — nikt jej nie
  wołał). Zostawione celowo: `formatNumber` w `games.js` (ten sam wynik co w `shared/ui/hud.js`, ale import z `hud.js`
  wymagałby dopisania pliku do pamięci startowej PWA i nowej wersji `sw.js` — nie warto dla jednej linijki),
  `WYPLUFFKI_VERSION` (wersja danych katalogu na przyszłe zmiany). Dokumentacja: `docs/Documentation.md` (Akademia bez
  `handle`, `SHOP_VERSION`).
- **A1d (2026-12-20):** 13 plików `shared/dziupla/` — ok. 140 komentarzy przy funkcjach (pokój, półka i roślinki,
  Sówka, tablica korkowa, Sowi Butik i wspólna logika zakupu, Szafa, Dekorator, „Doładuj Wypluffki”, arkusze, ikonki).
  Nieaktualne komentarze poprawione: rysunki roślinek Łącz i Hoduj i Sowich Trójek „do etapu D4” (D4 jest zrobiony,
  rysunki zostały proste), adresy z zakładką (`dziupla.html#…` → `index.html#…`, z `#dekorator`). Usunięty martwy kod:
  `gardenChapterName` w `plants.js` (nazwę rozdziału Ogrodów liczy `state.js`). Dokumentacja: `docs/Documentation.md`
  (`sceneFiles`, `plantShapesFor`, opis folderów `dziupla/` i `menu/` — Dziupla jest stroną startową).
- **A1e (2026-12-20):** Sowia Ucieczka, Sowie Tory i Sowa w Chmurach — komentarz na początku w `index.html` każdej
  z gier (nazwa i identyfikator gry, kolejność skryptów) i ok. 280 komentarzy przy funkcjach (logika biegu i lotu,
  wzory tras, kamera, rysowanie, finał z basenem, rejs i Niebiański Ocean, krainy ponad Kosmosem, samouczki, strony
  gier). Bez komentarza zostały tylko jednolinijkowe pomocnicze strzałki opisane zbiorczo nad nimi i funkcje rysujące
  wewnątrz opisanych funkcji. Nieaktualne komentarze poprawione: „życia” w Sowiej Ucieczce to kroki Chmury Pracu
  (`hit`), ostrzeżenia „!” rysuje osobna funkcja, Tory włączają muzykę planszy przy zdarzeniu „stage”, w nagłówku
  Dziupli Dekorator „wkrótce” (działa od D4). Powtórzenia usunięte: `hash` (pseudolosowość dekoracji) była w Ucieczce
  w dwóch plikach, a w Sowie w Chmurach w trzech (z `wrap` w dwóch) — teraz po jednej, eksportowanej
  (`SowiaUcieczka/backgrounds.js`, `SowaWChmurach/realms.js`). Martwy kod: `PATTERN_BY_ID` w Sowiej Ucieczce (nikt go
  nie czytał; w Torach jest używany i zostaje) i nieużywana zmienna `pause` w trzech grach (menu pauzy samo słucha
  powłoki). Eksporty używane tylko we własnym pliku (np. `aheadDistance`, `SHOP_ZONES`, funkcje krain) zostają — są
  opisane w dokumentacji jako części modułu. Dokumentacja: każdy eksport wymieniony w `docs/Documentation.md` gry
  (dopisane `PLATFORM_THICKNESS`, `DIFFICULTY_ORDER`, `OBSTACLES`, `TASK_BY_ID`, `createRenderer` Torów i Chmur,
  wspólne `hash` / `wrap`). README trzech gier poprawione: gry otwiera się z Sowiej Dziupli (nie z „menu głównego”),
  **Menu** w grze wraca do Dziupli, a Ustawienia, Sowi Butik i zakładka **Sowa** są w dawnym menu z zakładkami
  (w Dziupli przycisk **Więcej**).
- **A1f (2026-12-20):** Sowie Ogrody (`index.html` i `ogrod/`) oraz Łącz i Hoduj — komentarz na początku w `index.html`
  obu gier (nazwa i identyfikator gry, kolejność skryptów) i ok. 160 komentarzy przy funkcjach (ekonomia, rozdziały
  i cele, zdarzenia Pracu, Amic i kózki, Zatoka i Basen Humbaka, półka i jej przesuwanie, panel z zakładkami, rysowanie
  roślin i tła, plansza, zamówienia, pomieszczenia, kram, samouczki, pętla gry i zapis). Bez komentarza zostały tylko
  jednolinijkowe pomocnicze strzałki opisane zbiorczo nad nimi, funkcje zwrotne w oknach i dostęp dla testów.
  Istniejące komentarze w obu grach były aktualne (nic do poprawy). Martwego kodu i powtórzeń w obrębie gier nie było (dwie
  jednolinijkowe funkcje o tej samej treści w obu grach — `number`, `defaultDpr` — zostają, bo gry są od siebie
  niezależne). Eksporty używane tylko we własnym pliku (`knownItem`, `isFree`, `chargePot`, `ITEM_*`, `boardLayout`,
  `boardFrame`, `SUFFIXES`, `PLANT_*`, `goalProgress`, `TABS`, `BLOCKS`) zostają — są opisane w dokumentacji jako
  części modułu (`PLANT_BOX` i `PLANT_BOUNDS` czyta też atlas grafik). Dokumentacja: każdy plik i eksport obu gier
  jest w `docs/Documentation.md`. README obu gier poprawione jak w A1e: gry otwiera się z Sowiej Dziupli (tablica
  korkowa, **Graj**), **Menu** w grze wraca do Dziupli, a Ustawienia, Rekordy i zakładka **Sowa** są w dawnym menu
  z zakładkami (w Dziupli przycisk **Więcej**).
- **A1g (2026-12-20):** Sowie Trójki — komentarz na początku `index.html` (identyfikator, 90 poziomów w sześciu
  rozdziałach, kolejność skryptów) i ok. 110 komentarzy przy funkcjach (plansza i dopasowania, moce, grawitacja
  i jajka, rysowanie kafelków, fazy animacji, Sówka i jej reakcje, mapa, stan zapisu, tryb bez końca, HUD, ruchy,
  okna wygranej i przegranej, pętla). Bez komentarza zostały tylko kroki faz animacji (`start` / `update` / `end`)
  i metody obrazków kafelków opisane w komentarzu nad `createTilePainter`. Nieaktualne komentarze poprawione: „Menu”
  na mapie wraca do Sowiej Dziupli (nie do „menu głównego”). Martwy kod: stała `MAX_ROWS` (nikt jej nie czytał;
  liczbę rzędów sprawdza `validateLevel`). Powtórzenia usunięte: `formatPl` była w trzech plikach — teraz jedna
  w `config.js`; odmiana „ruch / ruchy / ruchów” była napisana dwa razy obok gotowej `plural` — teraz `movesWord`
  korzysta z `plural` (te same wyniki, sprawdzone dla 0–1000). Eksporty używane tylko we własnym pliku (`BLOCKS`,
  `BLOCK_INFO`, `GOAL_VERBS`, `EGG_FORMS`, `FOG_FORMS`, `COMBO_WORDS`, `goalHints`, `TIMING`, `shapePath`) zostają —
  są opisane w dokumentacji. Dokumentacja: dopisane `formatPl` i `createOwlDirector`, link „Menu” do Dziupli. README:
  grę otwiera się z Sowiej Dziupli, **Menu** na mapie wraca do Dziupli, „Komentarze sowy” są w dawnym menu.
- **A1h (2026-12-20):** Sowia Farma — `config.js`, `state.js` i 15 plików `data/`. Pliki miały już komentarze na
  początku i przy prawie wszystkich funkcjach; dopisane ok. 20 przy pomocniczych funkcjach (listy i nagrody
  przyjaciół, katalog broni, wpisy roślin, przepisów, sklepów i pąków, normalizacja kafelków i przedmiotów z zapisu).
  Nieaktualne komentarze poprawione: liczba roślin niezwykłych w nagłówku katalogu (R6 — 12, nie 8), klasy Sówki
  w katalogu kopalni (trzy podstawowe i trzy premium, nie „trzy klasy”), samouczek z podpowiedziami jest gotowy
  (`sim/tutorial.js`, nie „etap F8” na przyszłość), opis sprawdzenia katalogu roślin stał nad złą stałą. Martwy kod
  (nikt go nie czytał — sprawdzone w całym repozytorium): `GAME_NAME`, `BAR_SIZES` (szerokość paska liczy
  `ui/toolbar.js` z ulepszenia „Szeroki pasek”), `TOOL_LEVELS`, `PLANT_COUNT`, `ROCK_IDS`, `POTION_IDS`, `SPARK_IDS`,
  `SHOP_IDS`, `SLOT_AREAS` i dwa nieużywane już importy. Dokumentacja: dopisane `AREA_IDS`, `newSeed`, `EVENT_IDS`,
  usunięte opisy martwych stałych. Zostaje `BIRTHDAY_LINE` — decyzja niżej.
- **A1i (2026-12-20):** Sowia Farma — 20 plików `sim/` (logika gry bez rysowania). Pliki miały już komentarze na
  początku i przy prawie wszystkich eksportach; dopisane ok. 45 przy pomocniczych funkcjach (symulator gracza, walka,
  ceny i zapłata, znaczki nad przyjaciółmi, wczytywanie zapisu kopalni i pralni, drążenie jaskiń, łupy z kamieni).
  Istniejące komentarze były aktualne. Martwy kod (nikt go nie wywoływał — sprawdzone w całym repozytorium i testach):
  `toolLevel` (`useTool` liczy to samo u siebie), `gridFor`, `allTiles`, `bestPlants`, `plantedCount`, `seedsOf`,
  `isVisitor`, `packaPower` (siłę Packi liczy `heroStats`), `goalById` i trzy nieużywane importy. Powtórzenia
  usunięte: te same cztery pomocniki wczytywania zapisu (`count`, `isObject`, `strings`, `ints`) były skopiowane
  w `state.js` i siedmiu plikach `sim/` — teraz są raz, w nowym pliku `sim/normalize.js` (działają tak samo).
  Dokumentacja: dopisany `sim/normalize.js`, usunięte opisy martwych funkcji. Zostaje Przytulność — decyzja niżej.
- **A1j (2026-12-20):** Sowia Farma — 12 plików `render/` (bez `render/art/`), 4 pliki `world/` i `creatures.js`.
  Nagłówki były we wszystkich plikach; dopisane ok. 75 komentarzy przy funkcjach rysujących (rodziny roślin, las,
  dom i szklarnia na farmie i w środku, meble, fasady i port w Sowiogrodzie, warstwy pogody i roślin niezwykłych,
  kroki rysowania świata, sterowanie Sówką). Nieaktualny komentarz poprawiony: nagłówek `creatures.js` opisywał walkę
  jako „furtkę na przyszłość” — teraz mówi, że na farmie walki nie ma (`FEATURES.combat: false`), a walka z ćmami,
  pająkami i obrona kózki są na wyprawach (`data/mine.js`, `sim/combat.js`). Martwego kodu brak poza jednym
  nieużywanym importem (`DECOR` w `render/interior.js`). Dokumentacja: dopisane `createOwlController`, `MIN_FLIGHT`,
  `MAX_FLIGHT`, poprawiony opis `canHurtOwl`.
- **A1k (2026-12-20):** Sowia Farma — 14 plików `render/art/` (rysunki: rośliny, Zagroda, ozdoby, dania, ikony,
  stroje, kopalnia, las, grota, lochy, pralnia, goście, Sowie Drzewko). Nagłówki były we wszystkich plikach;
  dopisane ok. 55 komentarzy przy funkcjach rysujących (narzędzia i ikony, czapki i ekwipunek klas, główki kwiatów
  i zwierzątek z Zagrody, pomocniki stref). Rysunki poszczególnych roślin (`draw` / `item` w `PLANT_ART`) opisuje
  wspólny komentarz nad katalogiem — nie dopisywałem ich po kolei. Nieaktualne komentarze poprawione: grafiki
  kopalni i stroje klas to już nie „obrazek do akceptacji” (zaakceptowane 2026-12-03). Martwego kodu brak poza jedną
  nieużywaną zmienną w rysunku pierogów (`dishes.js`). Dokumentacja: dopisane `birdFeeder`, `fountain`, `owlStatue`,
  `doorMat`, `signBoard`, `goldStar`, `paintFeather`, `paintTruffle`.
- **A1l (2026-12-20):** Sowia Farma — 16 plików `ui/`, `main.js`, `style.css`, `index.html` i dokumentacja.
  Dopisane ok. 70 komentarzy (arkusze: poranek, sen, plecak, mapa, sklepy, targ, kwiaciarnia, dymki kafelków; Sowie
  Drzewko, pralnia, kuchnia, Kuźnia, Zagroda; w `main.js` dźwięki, odświeżanie, czynności, gesty, kopalnia, klatka
  i haki testowe) i komentarz na początku `index.html`. Nieaktualne komentarze poprawione: pauza w `main.js` mówiła
  o „przyszłych wrogach z furtki walki” — teraz o ćmach i walce na wyprawie. Martwy kod (sprawdzony w całym
  repozytorium): `offerTitle`, `tileStage`, `seasonName` i ponowny eksport `isReady` w `ui/texts.js`, nieużywane
  `clock` i zmienna `gestures` w `main.js` (gesty działają jak dotąd), import `shopOpen` w `ui/sheets.js`. README:
  „Jak grać” i Rekordy są w dawnym menu (przycisk **Więcej** w Dziupli). W kodzie Farmy nie ma emoji — gwiazdki
  jakości ★, ✓ i ✦ ✧ to znaki pisma.
- **A1m (2026-12-20):** `Admin/`, `lab/` i `scripts/` (21 plików). Dopisane ok. 65 komentarzy: panel Sowiego Banku
  (logowanie, portfel, prośby, historia, okno potwierdzenia, akcje przycisków), działy Laboratorium (Postacie,
  Interfejs, Gesty, Dźwięk, Informacje), kopia Firestore, pomiar wydajności, symulacje Farmy i strojenie Trójek oraz
  pomocniki generatora dźwięków (filtry, perkusja, zapis MP3). Komentarz na początku `lab/index.html`
  i `scripts/check-syntax.sh`. Martwy kod: nieużywana funkcja `darkness` w `scripts/farma-kopalnia-grafiki.cjs`
  (ciemne poziomy rysują własny gradient — obrazek pomocniczy bez zmian). Dokumentacja: w głównym
  `docs/Documentation.md` pełny opis funkcji `scripts/kopia-firestore.mjs` (wcześniej tylko ogólnie) i wzmianki
  o nowych komentarzach. Bez nieużywanych zmiennych i eksportów (`isRecent` i `canonical` — opisane, używane w pliku).
- **A1n (2026-12-20):** `Uzyte_Grafiki/` (27 plików). Dopisane ok. 60 komentarzy: strona atlasu (karty,
  wyszukiwarka, rysowanie przy ekranie) i pomocniki działów (karty ikon, etapy roślin i roślinek-zwierzątek, wspólne
  rysunki, kamienie i przeciwnicy z wypraw, rzeczy z Kuźni, Pralnia, miasteczko, Łącz i Hoduj, Tory, Trójki). Martwy
  kod: `inUnits` w `kit.js` i `SPRITE_NAMES` w `sekcje/wspolne.js` (nigdzie nieużywane; `inUnits` usunięty też
  z dokumentacji), nieużywane importy `SPRITES` i `tilesOf`. Uproszczenia bez zmiany wyniku w
  `sekcje/farma-kopalnia.js`: `FOE_PLACE` miał warunek, który w obu gałęziach dawał „kopalnia”, a `drawFoe` pytał
  o nieistniejący `forest.FOREST_PESTS` (lista pełzających szkodników jest teraz wprost, jak w `render/mine.js`).
  Atlas ma wszystkie grafiki: 1996 kart; sprawdzone jednorazowo — wszystkie 101 roślin, 77 ozdób, 41 rzeczy z Kuźni,
  5 wyglądów, 3 mikstury, 18 przeciwników i każdy rysunek z `shared/world/catalog.js` (szelki plecaka rysują się na
  karcie plecaka).
- **A1o (2026-12-20):** `tests/` (127 plików). Komentarz na początku dziesięciu plików, które go nie miały (testy
  dymne, platforma, Galeria Sów, instrukcje, architektura, reguły, SowieCloud), i ok. 160 komentarzy przy
  pomocnikach: emulator Firestore, fikstury, otwieranie gier, haki testowe, atrapy płótna, dźwięku, pamięci i zegara,
  krótkie symulacje. Duplikaty: `near` (7 identycznych kopii) i jedna z atrap płótna (3 kopie) są teraz we wspólnym
  `tests/unit/pomocniki.mjs`, a trzy kopie łapania błędów strony w testach e2e zastąpił `watchErrors` z fikstur
  (działał tak samo). Pomocniki jednej gry (np. poziomy wypraw i krok walki w testach lasu, groty i lochów) zostają
  w swoich plikach — każdy plik testu da się czytać osobno. Nieużywane: import `setVisibility` (`platform.spec.js`),
  `createOwlBody` (`chmury-przeszkody`), zmienna `info` (`farma-ozdoby`), `SIX` i `item` (`trojki-plansza`). Martwych
  testów nie ma: żaden nie jest pominięty (`skip`, `fixme`, `only`), wszystkie sprawdzają istniejący kod.
- **A1p (2026-12-20):** główny `docs/Documentation.md` — zasady komentarzy w kodzie i opis narzędzia
  `scripts/audyt-kodu.mjs`, aktualna lista plików sprawdzanych przez Prettier (była sprzed Trójek, Farmy i Admina),
  opis nowego testu. Nowy test `tests/unit/komentarze.test.mjs` pilnuje, żeby każdy plik kodu w repozytorium (JS, CSS,
  HTML, skrypty `.sh`) zaczynał się komentarzem — nowy plik bez opisu obleje `npm test`.

**Raport końcowy audytu A1 (2026-12-20).**

- **Zakres:** wszystkie pliki kodu w repozytorium — 432 pliki JS, CSS i HTML (do tego skrypt `.sh`), w 16 częściach
  A1a–A1p. Każdy plik ma komentarz na początku (brakujące dopisane); dopisanych komentarzy przy funkcjach i trudniejszych miejscach jest ponad 1600. Funkcje bez
  własnego komentarza (ok. 800 w kodzie gier i ok. 230 w testach) to prawie wyłącznie małe funkcje wewnątrz już
  opisanych funkcji i obiektów — metody zwracanego API, obsługa kliknięć, haki testowe, rysunki w katalogach — opisane
  wspólnym komentarzem grupy (zasada w `docs/Documentation.md`, „Zasady komentarzy w kodzie”).
- **Działanie gier i zapis — bez zmian** (poza poprawionymi błędami niżej). Pełny `npm test` na zielono przed każdym
  wypchnięciem na `main`, CI zielone.
- **Martwy kod usunięty po sprawdzeniu w całym repozytorium:** nieużywane funkcje, stałe, eksporty i importy w każdej
  części (np. magistrala zdarzeń platformy w A1a, dziewięć funkcji pomocniczych Farmy w A1i, `offerTitle` /
  `tileStage` / `seasonName` w A1l, `darkness` w A1m, `inUnits` i `SPRITE_NAMES` w A1n). Powtórzenia: osiem kopii
  normalizacji stanu Farmy → `SowiaFarma/sim/normalize.js` (A1i), siedem kopii `near` i trzy atrapy płótna →
  `tests/unit/pomocniki.mjs`, trzy kopie łapania błędów w e2e → `watchErrors` z fikstur (A1o). Zostały celowo: dwa
  eksporty na przyszłość (`WYPLUFFKI_VERSION` — wersja danych katalogu; `BIRTHDAY_LINE` — czeka na Twoją decyzję
  A1h) i 23 nazwy `_error` w `catch` (zwyczaj: błąd celowo pomijany).
- **Poprawione błędy (z testem):** czas klatki w animacjach `shared/engine/tween.js` (A1b), nieaktualny dopisek
  „(wkrótce)” w Sowim Butiku (A1d), Przytulność liczona tylko z czterech ozdób domu (A1i — po Twojej decyzji, z
  licznikiem w Przytulnym Gniazdku).
- **Zgodność z `AGENTS.md`:** każda eksportowana funkcja, stała i klasa gry jest opisana w jej
  `docs/Documentation.md` (sprawdzane w każdej części pętlą po eksportach; brakujące opisy dopisane), README każdej gry
  jest po polsku dla gracza (poprawione nieaktualne miejsca, np. „Jak grać” i Rekordy w dawnym menu), atlas
  `Uzyte_Grafiki/Atlas_Grafik.html` ma wszystkie grafiki (1996 kart, A1n). Kozie odmiany nie pojawiają się w README
  ani w tekstach w grze.
- **Do Twojej decyzji** zostają punkty A1a–A1h i A1j niżej (emoji do zadania 6.12 i dymek urodzinowy Farmy); żaden
  nie psuje gry.
- **Następny krok (według Twojej kolejności z N13):** nowa analiza „Las za farmą” (`Analizy/ANALIZA_13_Farma_Las.md`,
  punkt 6.4), potem propozycja kolejności zadań 6.2, 6.3 i 6.9–6.13 — do Twojej akceptacji, nic z tego nie zaczynam
  bez polecenia.

**Do Twojej decyzji (znalezione w audycie, nic nie zmieniałem):**

- (A1a) Sówka ładowania i okno „Nowszy postęp” (`shared/password-gate.js`) używają emoji 🦉 — do zamiany na rysowaną
  ikonkę w zadaniu 6.12 (ikonki SVG zamiast emoji). Rekomendacja: przy 6.12. **Twoja decyzja (2026-12-20): tak — rysowana
  ikonka SVG zamiast 🦉, w zadaniu 6.12.** Cztery miejsca w `shared/password-gate.js`: sówka nad polem hasła, napis
  „Hu-hu? To nie to hasło 🦉”, sówka „Wczytuję postęp…” i tytuł okna „Nowszy postęp 🦉”. Uwaga do wykonania:
  `password-gate.js` to klasyczny skrypt ładowany przed modułami, więc ikonka musi być wpisana w nim samym (nie
  z `shared/ui/icons.js`); nowa grafika trafi do atlasu (osobny, ostatni commit).
- (A1b) Emoji 🦉 jest też w napisie pauzy po powrocie do gry („Witaj z powrotem 🦉” — `shared/ui/pause-menu.js`,
  `shared/engine/shell.js`). Rekomendacja: przy 6.12 — sam napis bez emoji albo rysowana sówka obok.
- (A1c) Emoji widoczne w menu (`menu.html`) i demie: 22 z 34 ikonek osiągnięć w zakładce „Sowa”
  (`shared/meta/academy.js`, np. 🗺️ 🍃 🐐 — pozostałe 12 są już rysowane w `achievement-icons.js`), rekordy na kartach gier
  (⭐ przy Sowich Trójkach, 🪙 przy Farmie — `shared/menu/games.js`) i przycisk muzyki w demie (🔊/🔇 —
  `shared/menu/demo.js`). Ikonki gier i dodatków w `SowiePlatform` (🏃, 🎀…) nie są dziś nigdzie wyświetlane.
  Rekomendacja: przy 6.12 — rysowane ikonki dla osiągnięć, rekordów i przycisku muzyki; nieużywane pola `icon`
  w rejestrze zostawić (nic nie psują) albo usunąć w tym samym zadaniu.
- (A1e) Emoji w trzech grach: 💤 przy odpoczywającym humbaku w Plusk-o-metrze Sowiej Ucieczki
  (`SowiaUcieczka/style.css`), ☕ i 🌿 w komunikatach Sowy w Chmurach („Balkon — chwila oddechu”, „Tęczowa monstera!”).
  Gwiazdki ★ / ☆ w podsumowaniu planszy Sowich Torów to zwykłe znaki pisma (nie emoji). Rekomendacja: przy 6.12 —
  rysowana ikonka zamiast 💤, a ☕ i 🌿 po prostu usunąć z tekstu.
- (A1f) Emoji w Sowich Ogrodach: przyciski zdarzeń nad ogrodem (📵 Odrzuć, 🚚 Przegoń, 🐐 Złap kózkę!, 🐋 Zatoka
  Humbaka! — `SowieOgrody/index.html`) i przyciski drzewka prestiżu (🌰 przy cenie, 🔒 przy zablokowanym węźle —
  `ogrod/panel.js`). W Łącz i Hoduj emoji jest dużo więcej: ikonki 16 pomieszczeń szklarni i 6 towarów Kramu ogrodnika
  (`LaczIHoduj/config.js`, np. 🪴 🧬 🔭), portfel 🍃 / ⭐ (`index.html` i `main.js`), Basen Humbaka (🐋 w podpowiedzi,
  🏆 i ⭐ w wyniku), przycisk 🛒 „Kram ogrodnika”, 🔒 przy zablokowanym pomieszczeniu, ♻ przy komposcie i 🌱 / ⭐
  w samouczku. Znaki ✓ ✕ ★ ⤢ ⤡ to zwykłe znaki pisma (nie emoji). Rekomendacja: przy 6.12 — rysowane ikonki
  (pomieszczenia, towary Kramu, portfel, Basen), a w Ogrodach małe ikonki przy przyciskach zdarzeń i przy cenie
  w nasionach; to największa część zadania 6.12.
- (A1g) Emoji w Sowich Trójkach: 📶 w dwóch tekstach „Sowi Bank jest offline” (okno końca ruchów i okno końca
  wędrówki) i 🎉 przy „Nowy rekord!” trybu bez końca (`SowieTrojki/main.js`). Serduszka ♥ rysowane na płótnie przy
  Sówce i pisklęciu oraz gwiazdki ★ / ☆ to znaki pisma. Rekomendacja: przy 6.12 — 📶 i 🎉 usunąć z tekstu (napis
  wystarczy) albo zastąpić małą rysowaną ikonką.
- (A1h) W Sowiej Farmie jest gotowy dymek urodzinowy „Pamiętałaś o moich urodzinach!” (`BIRTHDAY_LINE`
  w `SowiaFarma/data/friends.js`, opisany jako „dymek przed reakcją na prezent”), ale gra go nigdzie nie pokazuje:
  w urodziny przyjaciel odpowiada zwykłym zdaniem o prezencie, a pod spodem jest tylko „— podwójnie, bo urodziny!”.
  Rekomendacja: w urodziny pokazać ten dymek przed zdaniem o prezencie (mała zmiana tekstu w oknie prezentu, z testem).
  Druga możliwość — usunąć stałą. Do czasu decyzji stała zostaje bez zmian.
- (A1i) Sowia Farma liczy **Przytulność** domu (`coziness` w `sim/economy.js`: etapy roślin domowych + punkty mebli
  z Gniazdka) i ma progi `COZY_THRESHOLDS` (10, 25, 45, 70) z poziomem `cozyLevel`, ale gra nigdzie tego nie pokazuje
  ani nie używa — liczy to tylko test. README obiecuje graczowi punkty Przytulności („+5 Przytulności” przy Hamaku-chmurce,
  „+3 Przytulności” przy Pozytywce, „tyle samo Przytulności co podobne za Dziupaki” przy ozdobach z wypraw).
  Rekomendacja: pokazać Przytulność w Przytulnym Gniazdku (np. licznik serduszek z poziomem 0–4) — mała zmiana wyglądu,
  z testem. Druga możliwość — usunąć wzmianki z README i martwy `cozyLevel` (punkty mebli zostają w katalogu, nic nie
  psują). **Twoja decyzja (2026-12-20): „Co do Przytulności to popraw
  zgodnie z własną rekomendacją.” — zrobione:** w Przytulnym Gniazdku pod liczbą Dziupaków jest licznik „Przytulność
  domu: N punktów · poziom L z 4 (następny od P)” z różową kreską do następnego progu i podpowiedzią, skąd punkty
  (`cozyMeter` w `ui/sheets.js`, `cozyLine` w `ui/texts.js`, `cozyProgress` w `sim/economy.js`; bez nowych grafik
  i bez nowych pól zapisu). Przy okazji poprawiony błąd: Przytulność liczyła tylko spanie, tapetę, dywan i lampę —
  pozytywka (README: „+3 Przytulności”), słoiki miodu i globus nic nie dawały; teraz liczą się wszystkie ozdoby domu.
  Testy: `tests/unit/farma-ekonomia.test.mjs` („Przytulność domu: …”) i sprawdzenie licznika w teście Gniazdka
  (`tests/e2e/telefon/farma.spec.js`). README i dokumentacja Farmy uzupełnione.
- (A1j) Emoji widoczne dla gracza, których nie było w punktach wyżej (znalezione w przeglądzie końcowym A1p): piórko
  🪶 przy liczniku piórek na górnym pasku Sowiej Dziupli (`index.html`), 🎉 w okienku „Sowi Bank: wpłynęło…
  Wypluffków!” (`shared/dziupla/bank.js`), oko 👁 na przycisku „Pokaż hasło” w ekranie hasła
  (`shared/password-gate.js`), 💤 w instrukcji Sowiej Ucieczki (`shared/meta/guides-data.js`) i w panelu admina
  (tylko dla Ciebie): 🦉💰🐐 nad hasłem, 👁, „To nie to hasło 🐐” i stany próśb ⏳ ✅ ❌ (`Admin/`). Rekomendacja: przy
  6.12 — piórko, oko i 💤 jako rysowane ikonki (piórko już jest w stylu Sowiego Świata w Butiku), 🎉 usunąć z tekstu;
  panel admina może zostać z emoji (nie jest częścią gry) albo dostać te same ikonki.

**Poprawione błędy (osobne commity z testem):**

- (A1b) `shared/engine/tween.js`: gdy jedna animacja kończyła opóźnienie (`delay`), nadpisywała czas klatki `dt` dla
  wszystkich animacji przetwarzanych po niej — te przesuwały się w tej klatce za mało. Teraz każda animacja liczy swój
  czas osobno. Test: `tests/unit/engine.test.mjs` („koniec opóźnienia jednej animacji nie zmienia czasu klatki
  innych”). Gry nie używają dziś `createTweens`, więc w grach nic się nie zmienia.
- (A1d) `shared/dziupla/butik.js`: w zakładce „Dziupla” Sowiego Butiku dopisek obiecywał Dekorator „(wkrótce)”, choć
  działa od etapu D4. Teraz: „Ozdoby za granie i za piórka wybierzesz w Dekoratorze Dziupli (przycisk „Dekoruj” na
  dolnym pasku).” (stała `DZIUPLA_TAB_NOTE`). Test: `tests/unit/dziupla.test.mjs` („dopisek w zakładce Dziupla
  prowadzi do Dekoratora”). README Dziupli uzupełnione.

### 6.13. Bronie premium za Dziupaki — propozycja z 2026-12-20 (zaakceptowana)

Twoja prośba (N14, dosłownie w `UWAGI_WLASCICIELA.md`): każda klasa postaci ma mieć co najmniej jedną broń premium
kupowaną za **Dziupaki**; bronie nadal mają **ograniczoną liczbę użyć**, są **nieco lepsze od zwykłych** i mają
**trochę inne działanie** (np. trafiają wskazanego wroga i dodatkowo najbliższego albo mają niewielki atak obszarowy);
wszystko ma pasować stylem i humorem do reszty gry. **Nic jeszcze nie zmieniałem** — zrobię to po audycie, z pełnym
planem etapu (pliki, testy, symulator) i obrazkiem broni do Twojej akceptacji przed rysowaniem w grze.

Jak to się łączy z tym, co już jest (`SowiaFarma/data/mine.js`, `sim/mine.js`): zwykłe bronie z Kuźni Kozy Bogny
(Dziupaki + ruda, poziomy Miedziany → Tęczowy) i bronie klas premium (`forged` — siła jak najlepsza broń z Kuźni) to
broń „na stałe”; bronie za Wypluffki są zużywalne (Packa i Kapeć — `hits`, 10 uderzeń, × 3 i × 2,5 najlepszej broni
z Kuźni; Miecz Świetlika, Różdżka i Bicz z kometą — `runs`, 5 wypraw). Nowe bronie za Dziupaki byłyby **trzecim
rodzajem**: zużywalne jak Kapeć (licznik użyć), ale słabsze od rzeczy za Wypluffki i za to z ciekawszym działaniem.

| Klasa                  | Broń (robocza nazwa)                        | Działanie                                                                  | Siła (× najlepszej broni z Kuźni tej klasy) | Żart w opisie                                             |
| ---------------------- | ------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------- |
| Wojowniczka            | Wałek do ciasta Klementyny                  | zamach łukiem: wskazana ćma i wszystko na sąsiednich kafelkach przed Sówką | × 1,3 (łuk × 0,7)                           | „Klementyna pożycza, ale prosi o zwrot przed pieczeniem.” |
| Czarodziejka           | Różdżka-bańkownica (z Pralni pod Bąbelkiem) | bańka trafia wskazaną ćmę, pęka i ochlapuje najbliższą inną                | × 1,3 (ochlapanie × 0,5)                    | „Pachnie lawendą. Ćmy — mniej.”                           |
| Poszukiwaczka skarbów  | Sznurek od prania (lasso)                   | smaga wskazaną ćmę i najbliższą obok, przyciąga obie                       | × 1,25 obie                                 | „Z Pralni pod Bąbelkiem. Klamerki policzone.”             |
| Sowa-Astronautka       | Pistolet na brokat                          | pocisk wybucha małym kółkiem (promień 1 kafelka) wokół celu                | × 1,2 cel, × 0,6 kółko                      | „Brokat znajdziesz w piórach jeszcze przez tydzień.”      |
| Sowa-Piratka           | Armatka na popcorn                          | kula w cel i dwa ziarenka w dwie najbliższe ćmy                            | × 1,3 cel, × 0,4 ziarenka                   | „Ćmy uwielbiają popcorn — dlatego tak się dziwią.”        |
| Sowa-Ogrodniczka-Ninja | Shuriken z liścia Monstery                  | leci do celu i wraca jak bumerang przez najbliższą ćmę                     | × 1,25 tam, × 0,6 z powrotem                | „Liść odrośnie. Godność ćmy — niekoniecznie.”             |

Moje rekomendacje do Twojej decyzji:

1. **Gdzie kupić:** Kuźnia Kozy Bogny, nowa półka „Bronie na wyprawę” (Koza Bogna to kowalka; wspólny sklep z bronią).
   Każda klasa widzi swoją broń, cudze są wyszarzone jak dziś w Skrzyni górniczej.
2. **Ile użyć i za ile:** paczka **25 użyć** (jedno użycie = jedno uderzenie, rzut albo czar; bumerang, łuk i
   ochlapanie liczą się jako jedno), cena ok. **200 Dziupaków** na start; dokupienie dolicza użycia. Dokładne liczby
   ustawię symulatorem tak, żeby wyprawa z bronią za Dziupaki była trochę krótsza i bezpieczniejsza, ale nie
   „wygrywała sama”.
3. **Siła względem innych broni:** zawsze nieco ponad najlepszą broń z Kuźni (mnożniki z tabeli), zawsze poniżej
   Packi i Kapcia za Wypluffki (× 3 i × 2,5) — rzeczy za Wypluffki zostają „ciekawiej, nie dużo mocniej” (Analiza 7b),
   a broń za Dziupaki nie odbiera im sensu.
4. **Od kiedy:** po wykuciu pierwszej broni w Kuźni (Miedzianej) — wtedy gracz zna już zwykłą walkę.
5. **Koniec użyć:** jak przy Kapciu — Sówka wraca do zwykłej broni, krótki komunikat z żartem („Wałek wrócił do
   Klementyny”).
6. **Zapis:** nowe pole w zapisie kopalni tylko dopisane (liczniki użyć broni za Dziupaki); stare zapisy wczytują się
   bez zmian („nic nie ginie”).
7. **Grafika:** rysunki broni w stylu Sowiego Świata (kontur #3b2f4a, pastele, biały połysk), najpierw obrazek do
   Twojej akceptacji, potem w grze, w Skrzyni górniczej i w atlasie (ostatnim commitem).

**Twoja decyzja (2026-12-20): „Akceptuję Twoje propozycje dotyczące broni premium.”** — sześć broni z tabeli i
rekomendacje 1–7 przyjęte. Robię to po audycie A1 (w kolejności zadań, którą zaproponuję po Analizie 13); najpierw
obrazek broni do Twojej akceptacji, liczby użyć i cen — z symulatora.

**Druga decyzja (2026-12-20): „Bronie akceptuję w ciemno. Najwyżej potem będziemy modyfikować.”** — bez obrazka do
akceptacji (rekomendacja 7 zmieniona: rysunki od razu w grze, potem w atlasie).

**✅ Zrobione 2026-12-20.** Sześć broni z tabeli działa w grze (opis we wpisie z 2026-12-20 na górze tego pliku):

- półka „Bronie na wyprawę” w Kuźni od pierwszej wykutej broni;
- paczka **40 użyć** za 200 Dziupaków (zamiast 25 — z symulatora: 25 to tylko ⅓ mediany wyprawy);
- siła × 1,2–1,3 najlepszej broni z Kuźni, drugie trafienie jak w tabeli;
- komunikat z żartem po ostatnim użyciu;
- nowe pole zapisu tylko dopisane.

Szczegóły: `SowiaFarma/docs/Documentation.md`, rozdz. 9zzj.

### 6.14. Kolejność dalszych zadań (propozycja z 2026-12-20 — zaakceptowana)

Po audycie (6.8) i Analizie 13 (6.4) zaproponowałem taką kolejność. **Twoja decyzja (2026-12-20): „Zgoda na
rekomendacje”** — robię zadania po kolei, od 6.2. Jeśli zmienisz kolejność, zrobię w Twojej.

| Kolejność | Zadanie                                                             | Dlaczego tu                                                                                                                                                                                               | Wielkość (orientacyjnie) |
| --------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| 1 ✅      | **6.2 — kopia zapasowa i przywracanie w panelu admina (W10)**       | najpierw bezpieczeństwo zapisu: zanim Las i mrozy zmienią zapis Farmy, będzie można pobrać całą kopię danych SowieGry i w razie kłopotu ją przywrócić                                                     | mała–średnia (1–2 dni)   |
| 2 ✅      | **6.13 — bronie premium za Dziupaki**                               | propozycja już zaakceptowana; najpierw obrazek broni do Twojej akceptacji, potem broń w grze                                                                                                              | średnia                  |
| 3 ✅      | **6.11 — klasa premium za Wypluffki**                               | okazało się już zrobione (2026-12-03, rozdz. 9k w dokumentacji Farmy) — trzy klasy premium z Analizy 9 są w grze, a wyprawy nimi w Sowim Butiku; w tej kolejności pomyłkowo zapisałem je jako niezrobione | średnia                  |
| 4 ✅      | **6.4 — Las za farmą** (Analiza 13, etapy L1–L6 i atlas)            | Twoja odpowiedź na 8 pytań z Analizy 13 (rozdz. 8): „Zgoda na rekomendacje”; największa nowa część Farmy; L1–L6 i atlas zrobione                                                                          | duża (kilka etapów)      |
| 5 ✅      | **6.3 — mrozy i rośliny sezonowe** razem z **6.10 — kozie odmiany** | obie zmiany dotyczą katalogu roślin i nocy na farmie — robione razem nie psują się nawzajem; mrozy najlepiej po kopii zapasowej (zmieniają to, co dzieje się z roślinami gracza)                          | średnia                  |
| 6 ✅      | **6.9 — Sowie Trójki: nowe poziomy i tryb bez końca**               | okazało się już zrobione (2026-12-01, drugi etap Trójek): 45 nowych poziomów (46–90) na trzy gwiazdki bez dodatkowych ruchów, tryb bez końca i ruchy za Wypluffki tylko do niego; w tej kolejności pomyłkowo zapisałem je jako niezrobione | średnia                  |
| 7         | **6.12 — rysowane ikonki SVG zamiast emoji**                        | na końcu, bo dotyka wszystkich gier, menu, panelu admina i ekranu hasła (w tym emoji z audytu A1a i A1j); robione raz, z jednym dużym dopisaniem do atlasu                                                | średnia–duża             |
