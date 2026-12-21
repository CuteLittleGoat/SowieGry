# Analiza 10 — Sowia Farma: etap 4 — Sowia Kuchnia i Pralnia pod Bąbelkiem

> Data: 2026-12-14 · Status: **pełna analiza** (szkic z 2026-12-03 rozwinięty po etapie 3 — przyjaźnie są gotowe,
> P1–P9) · Gra: Sowia Farma · Wcześniejsze etapy: [Analiza 9](ANALIZA_9_Farma_etap_2_Kopalnia_i_przyjaznie.md)
> (kopalnia, przyjaźnie), [Analiza 12](ANALIZA_12_Farma_nowe_rosliny_i_rozbudowa.md) (rośliny i rozbudowa) · Razem
> z nią: [Analiza 11 — Zagroda z roślinami-zwierzątkami](ANALIZA_11_Farma_Zagroda.md) (składniki do kuchni) ·
> Decyzje (rozdz. 12) — według moich rekomendacji; prace idą bez czekania (polecenie właściciela z 2026-12-14:
> „realizuj etap po etapie według swoich rekomendacji — nie czekaj na moje odpowiedzi”).

---

## 0. Skrót

- **Etap 4 ma trzy części, w tej kolejności:** **Kuchnia** (KU1–KU5) → **Zagroda** (Z1–Z4, Analiza 11) →
  **Pralnia** (PR1–PR7). Kuchnia korzysta z gotowego pokoju w domu i od razu łączy farmę z kopalnią, Zagroda daje
  jej składniki (mleko, jajka, boczek, serek), a Pralnia to największa, nowa „mała firma” Sówki.
- **Kuchnia:** kuchenka w pokoju Kuchnia (trzecia rozbudowa domu) otwiera arkusz „Kuchnia”. Sówka kupuje **przepisy
  u mieszkańców** (Klementyna, Flora, Bartek, Ola, Henio, Bogna) i u wędrownych gości, a z plonów, grzybów, ziół,
  miodu i dwóch składników ze sklepu (mąka, cukier) gotuje **dania** — od razu, z krótką animacją garnka. Jakość
  plonów daje jakość dania (★–★★★). Danie można **sprzedać** u Henia, **dać w prezencie** albo **zjeść przed wyprawą**:
  „Koszyk na drogę” w Przedsionku — **jedno danie na wyprawę, bonus do jej końca** (mniejszy niż Iskierki).
  28 przepisów w części Kuchnia + 13 z Zagrody.
- **Pralnia pod Bąbelkiem:** nowy budynek na ulicy Sowiogrodu (między Kuźnią a Placem wędrowców). Wujek Roman
  pisze, że ją kupił, Bartek ją odnawia. Rano na ladzie czekają **kosze z praniem** od mieszkańców (i wędrownych
  gości): Sówka je **sortuje** (krótka minigra), **pierze** w pralce, **suszy** na sznurku (pogoda!) albo
  w suszarce, **prasuje** (minigra), czasem **ceruje** albo dodaje **zapach** (kwiat z ogrodu) i **wydaje** —
  za Dziupaki, płatki przyjaźni i czasem serduszko Rangi. Urządzenia pracują kilka sekund (nie do rana), a wszystko,
  co w toku, kończy się w nocy. Ulepszenia w Warsztacie, Kuźni i Stolarni, a na końcu **trzy sowy-roboty**
  (Trybik, Zębatka, Śrubka) — nakręcane rano kluczykiem.
- **Balans (rozdz. 9):** pralnia ok. **15–25% zarobku farmy** w tym samym czasie gry, kuchnia **+5–7%** (dania są
  przede wszystkim na wyprawy) — farma zostaje najważniejsza.
- **Zapis:** nowe pola `kitchen`, `pralnia`, `stats.cooked`, `stats.washed`, `adventure.mine.meal` (tylko
  dopisywane; stare zapisy dostają wartości domyślne) — reguły Firestore bez zmian.

## 1. Prośby (dosłownie)

> Dopisz nowy etap. Chcę, żeby sowa prowadziła też pralnię. Dla NPC z miasta. Sowa będzie kupować pralki, suszarki,
> prasować itd. Może potem będzie zatrudniać pomocników. Nie pisz jeszcze pełnej Analizy tylko szkic. Pełna analiza
> będzie po realizacji etapu z przyjaźnią npc.

> W etapie z pralnią ma też być "kuchnia". Sowa będzie mogła kupować u NPC przepisy a potem wykorzystywać plony z pola
> do gotowania jedzenia. Jedzenie będzie można sprzedawać albo używać do zyskiwania czasowych bonusów w kopalni.

> (2026-12-07) W analizie dotyczącej pralni jest info, że Sowa będzie mogła zatrudniać pomocników. Chcę, żeby ci
> pomocnicy to były małe mechaniczne sowy-roboty.

> (2026-12-14) Zamień szkice Analiz 10 i 11 w pełne analizy […] Potem realizuj etap po etapie według swoich
> rekomendacji — nie czekaj na moje odpowiedzi. Jeśli zmienię którąś decyzję, poprawisz to później.

## 2. Co już jest i z czym się łączy (stan z 2026-12-14)

| Co jest w grze | Gdzie w kodzie | Jak się przyda w etapie 4 |
|---|---|---|
| Pokój **Kuchnia** (3. rozbudowa domu w Stolarni) z kuchenką i stołem — dziś stuknięcie daje tylko dymek | `data/scenes.js` (`stove`, `table`), `render/interior.js`, `main.js` | kuchenka otwiera arkusz „Kuchnia” |
| **Plecak i skrzynia** — stosy do 99, jakość plonów w kluczu (`plon:dynia:3`), `deliver` (pełny plecak → skrzynia) | `sim/bag.js`, `data/items.js` (`itemInfo`) | dania z jakością `danie:zupaDyniowa:2`, nowa grupa „Dania” i „Do kuchni” |
| **Przyjaciele** (12 mieszkańców + 5 gości), prezenty (`GIFT_KINDS`), jedna funkcja na płatki `befriend`, nagrody za progi z identyfikatorami „z zaległością” | `data/friends.js`, `sim/friends.js` | dania jako prezenty (ulubione dania), płatki za kosze z praniem, przepisy kózek za 4 kwiatki (Z3) |
| **Ranga Miasteczka** (serduszka za zamówienia, 0–5), tablica zamówień, prośby przyjaciół | `sim/economy.js`, `config.js` (`RANK_HEARTS`) | więcej koszy z praniem przy Randze 3 i 5, serduszko za kosz ★★★, zamówienia na dania od Rangi 3 |
| **Stolarnia Bartka** (rozbudowy, gotowe rano), **Warsztat Pójdźki**, **Kuźnia Bogny** (Dziupaki + ruda) | `data/upgrades.js`, `sim/forge.js` | odnowienie pralni, lada, pralki, suszarki, żelazka, maszyna do szycia, piekarnik, miedziane garnki, sowy-roboty |
| **Kopalnia i wyprawy** — Przedsionek, Iskierki wyprawy, cechy Sówki `heroStats` (serduszka, obrażenia, szybkość, odnowienie, skrzynki, łupy, światło, ruda) | `sim/mine.js`, `data/mine.js`, `ui/mine-sheets.js` | „Koszyk na drogę” — danie dodaje do `heroStats` czasowy bonus na całą wyprawę |
| **Pogoda** z prognozą | `sim/weather.js` | sznurek z praniem schnie szybciej w słońce i wiatr, w deszcz — wcale |
| **Wózek dostawczy Bartka** (nagroda za 10 kwiatków) | `sim/friends.js` | zawiezie gotowe kosze z praniem i dania na zamówienie |
| **Festyny** raz na porę roku | `data/npcs.js` (`FESTIVAL_TASKS`) | dzień po festynie — „Wielkie pranie obrusów” od gospodarza |
| **Sowia Akademia, Rekordy, Galeria, „Jak grać?”** | `shared/meta/academy.js`, `shared/menu/owl-tab.js`, `shared/meta/guides-data.js` | osiągnięcia kuchni i pralni, zadania dnia, wiersze Rekordów, karty „Jak grać?” |
| **Ikonki SVG** bez emoji, rysunki w stylu Farmy | `ui/svg-icons.js`, `render/art/*` | ikonki bonusów, ikony dań, urządzeń, rzeczy w koszach, sów-robotów |
| **Dźwięk** z `scripts/make-audio.mjs` | `config.js` (`GAME_SOUNDS`) | bulgotanie garnka, szum bębna, bąbelki, „psss” żelazka, tykanie robota; motyw muzyczny pralni |

Furtki zostawione w etapie 3 (Analiza 9, rozdz. 10.8) zostają wykorzystane: rodzaj `danie` w `GIFT_KINDS`, ulubione
dania w listach przyjaciół, płatki za kosze przez `befriend`, przepisy jako nagrody „z zaległością”, wózek Bartka.

## 3. Kolejność etapu 4

1. **Kuchnia (KU1–KU5)** — pokój już stoi, przepisy i dania korzystają z plonów, a „Koszyk na drogę” od razu łączy
   farmę z wyprawami. Najmniej nowych rysunków dużych (ikony dań), najszybciej daje graczowi coś nowego.
2. **Zagroda (Z1–Z4, Analiza 11)** — rośliny-zwierzątka i 13 przepisów z mlekiem, jajkami, boczkiem i serkiem.
3. **Pralnia (PR1–PR7)** — nowy budynek, wnętrze, urządzenia, minigry, ulepszenia i sowy-roboty.
4. **Atlas grafik — po każdej części** (osobny commit po wypchnięciu ostatniego etapu części na `main`).

## 4. Kuchnia — zasady

### 4.1. Gdzie i od kiedy

- Gotuje się **przy kuchence w pokoju Kuchnia** (trzecia rozbudowa domu, `levels.dom ≥ 2`). Gracz bez Kuchni widzi
  w Stolarni przy rozbudowie domu dopisek „Kuchnia: gotowanie dań”. Bez kuchenki polowej w chatce (decyzja 3) —
  gotowanie to zabawa środka gry (w symulatorze Kuchnia jest ok. 55.–70. dnia).
- **List od Wujka Romana z „Zeszytem z przepisami”** przychodzi rano po zbudowaniu Kuchni (gracze, którzy już ją mają,
  dostaną go pierwszego ranka po aktualizacji): dwa przepisy na start — Zupa jarzynowa i Sałatka wiosenna.

### 4.2. Przepisy — skąd

- **W sklepach mieszkańców** (nowa część „Przepisy” w arkuszu sklepu, za Dziupaki; zniżka przyjaciela 10% działa):
  Klementyna — zupy i sałatki, Flora — herbatki, konfitury, Bartek — placki, chleb, zapiekanki, Ola — ciasta
  i ciasteczka, Henio (targ) — owocowe przysmaki z portu, Bogna (Kuźnia) — dania górnicze.
- **Na kramach wędrownych gości** — jeden rzadki przepis u każdego (Kret Wiesław, Borsuk Bazyli, Aurora, Świerszcz
  Fryderyk, Sroka Gabrysia); kram ma go zawsze, gdy gość jest w mieście, dopóki Sówka go nie kupi.
- **Od kózek za 4 kwiatki przyjaźni** (część Zagroda, Z3) — rodzinne przepisy kózek z mlekiem i jajkami; nagroda
  „z zaległością” (gracze z 4 kwiatkami dostaną list następnego ranka).
- **Książka kucharska** w arkuszu kuchni pokazuje wszystkie przepisy: znane — z przyciskiem „Gotuj”, nieznane —
  wyszarzone z podpowiedzią „U Klementyny · 300 Dziupaków”, „Na kramie Aurory”, „Od Kózki Tarczy za 4 kwiatki”.

### 4.3. Gotowanie

- Przepis mówi, ile czego trzeba: konkretna roślina (`plon:dynia`), **dowolna rzecz z grupy** (`kategoria:warzywo`,
  `grzyb:*`) albo składnik ze sklepu (`kuchnia:maka`, `kuchnia:cukier` — w Kozim Sklepiku, nowa grupa „Do kuchni”,
  po 8 Dziupaków). Składniki z kopalni i lasu (grzyby, zioła), miód z kramu Bazylego i (od Z2) produkty Zagrody.
- **Kuchnia bierze z plecaka, a czego brak — ze skrzyni w domu** (kuchnia stoi obok skrzyni, jak przy zadaniach
  Bartka).
- **Od razu, z krótką animacją** (garnek bulgocze ok. 0,6 s w arkuszu, dźwięk) — bez czekania do rana (decyzja 2).
  Przyciski „Gotuj”, „×5” i „Ile się da”. Danie trafia do plecaka, a gdy się nie mieści — do skrzyni (nic nie ginie).
- **Jakość dania** = zaokrąglona średnia jakości składników, które ją mają (plony i produkty Zagrody; mąka, cukier,
  grzyby i zioła się nie liczą; same takie — ★). Z **miedzianymi garnkami** (Kuźnia) — zaokrąglona w górę.
- Przełącznik **„Najlepsze składniki”** (zapisany w `prefs`, domyślnie włączony): Sówka bierze najpierw plony ★★★,
  potem ★★; wyłączony — najpierw zwykłe (żeby złote plony zostały na zamówienia i sprzedaż).
- Niektóre przepisy wymagają **piekarnika** (Warsztat Pójdźki) — do tego czasu karta mówi „Potrzebny piekarnik”.

### 4.4. Przepisy części Kuchnia (28)

Cena dania u Henia ≈ 1,3 × wartość składników (zaokrąglona do 5; przepisy z „dowolną rzeczą z grupy” liczone od
najtańszej możliwej — są tanie, za to wygodne na wyprawy). Efekty — rozdz. 4.6.

| id | Danie | Składniki | Skąd (cena przepisu) | Efekt na wyprawie | Cena dania |
|---|---|---|---|---|---|
| `zupaJarzynowa` | Zupa jarzynowa | 3 dowolne warzywa | Zeszyt Wujka (start) | serduszko | 75 |
| `salatkaWiosenna` | Sałatka wiosenna | 1 sałata, 2 rzodkiewki | Zeszyt Wujka (start) | szybkość | 140 |
| `zupaDyniowa` | Zupa dyniowa | 1 dynia, 1 marchew, 1 cebula | Klementyna (300) | serduszko | 625 |
| `kapusniak` | Kapuśniak | 1 kapusta, 1 ziemniak, 1 marchew | Klementyna (350) | odpoczynek | 470 |
| `barszcz` | Barszcz | 2 buraki, 1 czosnek | Klementyna (400) | odnowienie | 500 |
| `salatkaZimowa` | Sałatka zimowa | 1 roszponka, 1 rzodkiew zimowa, 1 jarmuż | Klementyna (450) | szybkość | 385 |
| `kremPorowy` | Krem z pora | 1 por, 1 ziemniak, 1 seler | Klementyna (500) | łupy | 610 |
| `herbatkaLawendowa` | Herbatka lawendowa | 2 lawendy, 1 słoik miodu | Flora (400) | odnowienie | 440 |
| `herbatkaGorska` | Herbatka górska | 1 arnika, 1 macierzanka, 1 szarotka | Flora (500) | odpoczynek | 30 |
| `konfituraTruskawkowa` | Konfitura truskawkowa | 4 truskawki, 1 cukier | Flora (450) | szybkość | 190 |
| `konfituraRozana` | Konfitura różana | 3 róże, 1 cukier | Flora (600) | skrzynki | 210 |
| `plackiZiemniaczane` | Placki ziemniaczane | 3 ziemniaki, 1 cebula | Bartek (400) | siła | 470 |
| `plackiZCukinii` | Placki z cukinii | 3 cukinie, 1 mąka | Bartek (300) | serduszko | 85 |
| `chlebKukurydziany` | Chleb kukurydziany | 1 kukurydza, 2 mąki — piekarnik | Bartek (600) | serduszko | 370 |
| `zapiekankaWarzywna` | Zapiekanka warzywna | 2 pomidory, 1 papryka, 1 bakłażan, 1 cebula — piekarnik | Bartek (700) | siła | 270 |
| `ciastoMarchewkowe` | Ciasto marchewkowe | 3 marchewki, 1 mąka, 1 cukier — piekarnik | Ola (500) | sowie oczy | 240 |
| `ciastoDyniowe` | Ciasto dyniowe | 1 dynia, 1 mąka, 1 cukier — piekarnik | Ola (700) | łupy | 475 |
| `ciasteczkaWaniliowe` | Ciasteczka waniliowe | 1 wanilia, 2 mąki, 1 cukier — piekarnik | Ola (800) | skrzynki | 240 |
| `salatkaOwocowa` | Sałatka owocowa | 1 melon, 2 truskawki, 3 borówki | Henio (700) | szybkość | 695 |
| `koktajlTropikalny` | Koktajl tropikalny | 1 ananas, 1 mango, 1 banan | Henio (900) | odnowienie | 795 |
| `lemoniadaArbuzowa` | Lemoniada arbuzowa | 1 arbuz, 1 cytryna, 1 cukier | Henio (800) | odpoczynek | 710 |
| `gulaszGornika` | Gulasz górnika | 2 ziemniaki, 1 cebula, 1 papryka, 1 podgrzybek | Bogna (800) | bogata żyła | 400 |
| `zupaZLampek` | Zupa z grzybów-lampek | 2 kurki-lampki, 1 boczniak-świetlik, 1 cebula | Bogna (600) | sowie oczy | 120 |
| `grzybowaZapiekanka` | Grzybowa zapiekanka | 1 prawdziwek, 1 maślak, 1 kurka, 1 ziemniak, 1 mąka — piekarnik | kram Kreta Wiesława (900) | łupy | 160 |
| `miodownik` | Miodownik | 2 słoiki miodu, 2 mąki, 1 cukier — piekarnik | kram Borsuka Bazylego (700) | odpoczynek | 135 |
| `curryZDalekichStron` | Curry z dalekich stron | 2 chili, 1 bazylia, 1 pomidor, 1 cebula | kram Aurory (1000) | siła | 265 |
| `pralinkiKakaowe` | Pralinki kakaowe | 2 kakao, 1 cukier | kram Świerszcza Fryderyka (900) | odnowienie | 295 |
| `kandyzowanaZurawina` | Kandyzowana żurawina | 3 żurawiny, 1 cukier | kram Sroki Gabrysi (800) | skrzynki | 200 |

Przepisy z Zagrody (13 — z mlekiem, jajkami, boczkiem, serkiem i kaczym jajem; dwa efekty naraz) —
[Analiza 11, rozdz. 6](ANALIZA_11_Farma_Zagroda.md#6-przepisy-z-zagrody-13).

### 4.5. Co z daniem

1. **Sprzedaż** — u Henia na targu (nowa grupa „Dania” w arkuszu targu) i w skrzynce sprzedaży (noc). Cena × jakość
   (★ 1, ★★ 1,25, ★★★ 1,5), premia przyjaźni u Henia +5% działa. Dań nie ma w „hicie dnia” i nie wahają się co
   dzień (stała cena — łatwiej liczyć). „Sprzedaj wszystkie plony” nie sprzedaje dań. Bez osobnego „Bistro”
   (decyzja 8).
2. **Prezent** — `danie` dochodzi do `GIFT_KINDS`. Każdy mieszkaniec ma ulubione danie (np. Henio — sałatka owocowa,
   Bogna — gulasz górnika, Bartek — placki ziemniaczane, Ola — ciasteczka waniliowe, Flora — herbatka lawendowa,
   Klementyna — zupa dyniowa, Pola — chleb kukurydziany; kózki — od Z3 naleśniki i placuszki); pozostałe dania są
   „lubiane” przez wszystkich (+2 płatki), ★★/★★★ jak przy plonach +1.
3. **Zamówienie** — od Rangi 3 jedno z zamówień na tablicy może prosić o danie, którego przepis Sówka zna
   (nagroda jak zwykle 1,6 × wartość, serduszko Rangi; wózek Bartka też je zawiezie). Prośby przyjaciół — o ulubione
   danie, gdy Sówka zna przepis.
4. **Koszyk na drogę** — rozdz. 4.6.

### 4.6. Koszyk na drogę — bonusy w kopalni

- W Przedsionku (poziom 0) nowy rząd **„Koszyk na drogę”**: stuknięcie → wybór dania z plecaka (dania pogrupowane,
  przy każdym ikonka i opis bonusu dla jego jakości). Wybrane danie Sówka **zjada przy „Schodzę!”** (znika z plecaka)
  — działa **do końca tej wyprawy** (decyzja 4), także po omdleniu do powrotu. Jedno danie na wyprawę.
- W pasku kopalni obok serduszek mała ikonka dania (stuknięcie — opis), w wyniku wyprawy linijka „Danie: …”.
  **KU4 (2026-12-14):** ikonka stoi na dolnym pasku walki, obok mikstur — w nagłówku iPhone'a SE zasłaniała połowę
  serduszek.
- Bonusy są **mniejsze niż Iskierki** (przy ★★★ najwyżej tyle co jedna Iskierka) i **łączą się z Iskierkami
  i Sowim Drzewkiem** (dodają się do `heroStats`):

| Efekt | ★ | ★★ | ★★★ | Dla porównania — Iskierka |
|---|---|---|---|---|
| **serduszko** — więcej zdrowia | +½ serduszka | +½ serduszka | +1 serduszko | +1 serduszko |
| **szybkość** — szybszy lot | +6% | +10% | +15% | +20% |
| **siła** — obrażenia | +6% | +10% | +15% | +20% |
| **odnowienie** — umiejętność szybciej | +6% | +10% | +15% | +20% |
| **skrzynki** — częściej skrzynki | +6% | +10% | +15% | +25% |
| **łupy** — więcej łupów | +6% | +10% | +15% | — |
| **sowie oczy** — widać dalej | +1 kafelek | +1 kafelek | +2 kafelki | +2 kafelki |
| **bogata żyła** — szansa na +1 rudy z kamienia | 25% | 40% | 60% | +1 zawsze |
| **odpoczynek** — ½ serduszka przy zejściu na nowy poziom | co 8 poziomów | co 6 | co 5 | — |

- Dania z Zagrody (Analiza 11) mają **dwa efekty** z tej tabeli (np. Naleśniki — serduszko i szybkość) — „mocniejsze,
  ale wciąż małe”.
- Dania i przepisy tylko za Dziupaki, plony i przyjaźń — **nie za Wypluffki** (bez „płać, żeby wygrać”).

### 4.7. Ulepszenia kuchni

| Ulepszenie | Gdzie | Koszt | Co daje |
|---|---|---|---|
| **Piekarnik** | Warsztat Pójdźki (po Kuchni) | 3 000 Dziupaków + 10 dowolnych warzyw | wypieki: chleb, zapiekanki, ciasta, ciasteczka; staje w Kuchni obok kuchenki |
| **Miedziane garnki** | Kuźnia Bogny (gdy kopalnia otwarta) | 2 500 Dziupaków + 8 rud miedzi | jakość dania zaokrąglana w górę; garnki wiszą nad kuchenką |

Ozdoby kuchni (fartuszek z sówką, półka z przyprawami) — później, jeśli zechcesz (decyzja 13).

### 4.8. Kuchnia w Sowim Świecie

- **Sowia Akademia:** zadanie dnia „Ugotuj 3 dania w Sowiej Farmie”, osiągnięcia **Kucharka** (10 różnych dań)
  i **Szefowa kuchni** (25 różnych dań) z rysowanymi ikonkami (garnek, czapka kucharska).
- **Rekordy Farmy:** „Ugotowane dania”, „Różne dania”.
- **„Jak grać?”** — karta „Kuchnia i Koszyk na drogę”; README Farmy — rozdział „Kuchnia”.
- **Wujek Roman** — zadanie „Ugotuj pierwsze danie” na końcu listy zadań.

## 5. Pralnia pod Bąbelkiem — zasady

### 5.1. Gdzie i od kiedy

- **Budynek na ulicy Sowiogrodu** między Kuźnią a Placem wędrowców (kolumny 33–37 — 5 kafelków; Plac wędrowców i port
  przesuwają się o 5 kolumn w prawo, ulica ma 50 kolumn). Fasada: miętowe ściany, okrągłe okna jak bęben pralki, szyld
  „Pralnia pod Bąbelkiem” z bańkami. Przed otwarciem okna zabite deskami i kartka „Wkrótce otwarcie”.
- **List od Wujka Romana** („kupiłem starą pralnię dla Ciebie — Bartek ją odnowi”) przychodzi rano, gdy Sówka ma
  **Rangę Miasteczka 2 i co najmniej 40. dzień** (gracze, którzy to już mają — pierwszego ranka po etapie PR3).
- **Odnowienie pralni** w Stolarni Bartka: **4 000 Dziupaków + 20 dowolnych kwiatów** (kwiaty — „żeby pachniało”),
  gotowe następnego ranka, jak inne rozbudowy. Zniżka przyjaciela u Bartka działa.
- Po odnowieniu: wejście drzwiami z ulicy (Sówka wchodzi do środka jak do domu) i z mapy (punkt „Pralnia”).

### 5.2. Dzień w pralni

1. **Rano** — na ladzie nowe kosze (2 na start; +1 przy Randze 3, +1 przy Randze 5, +1 z „Szyldem z bąbelkiem” —
   najwyżej 5 dziennie), ale tylko na wolne miejsca lady (4 → 6 → 8). Pełna lada = nikt nowy nie przychodzi
   (bez kar — kosze czekają).
2. **Sortowanie** — minigra (rozdz. 7.3): rzeczy z kosza po kolei do trzech koszyków: **białe / kolorowe /
   delikatne**. Bez błędu — gwiazdka więcej; błąd — śmieszny komunikat („Ups! Różowa koszula Bartka…”), mniej gwiazdek.
3. **Pranie** — kosz do wolnej pralki (zapach z kwiatu, jeśli klient prosi). Pralka pracuje kilka sekund (animacja
   bębna, bańki).
4. **Suszenie** — na **sznurku na podwórku** (3 miejsca; czas zależy od pogody — rozdz. 5.4; wiatr czasem porywa
   skarpetkę — stuknij, żeby złapać) albo w **suszarce** (niezależnie od pogody).
5. **Prasowanie** (gdy klient prosi) — minigra żelazkiem (rozdz. 7.3); **cerowanie** (gdy prosi i jest maszyna do
   szycia) — jedno stuknięcie i 1 kłębek wełny (Zagroda) albo szpulka nici (Gniazdko).
6. **Wydanie** — gotowy, złożony kosz na ladzie → „Wydaj”: klient płaci od razu (Dziupaki, płatki, czasem serduszko
   Rangi), dymek z podziękowaniem. Kosz po terminie — 80% zapłaty, bez płatków (bez kar poza tym).

Każdy kosz ma jeden duży przycisk **„Dalej”** z następnym krokiem („Sortuj”, „Do pralki”, „Na sznurek”,
„Do suszarki”, „Prasuj”, „Ceruj”, „Wydaj”) — żeby na telefonie wystarczało stukać w kosz.

### 5.3. Kosz z praniem

- **Kto:** 12 mieszkańców i wędrowny gość, który jest w mieście (losowo z ziarnem farmy; ta sama osoba najwyżej raz
  na poranek). Każdy ma swoje rzeczy: Henio — czapka marynarska i ręczniki plażowe, Bogna — fartuch kowalski,
  Flora — obrusy w kwiaty, Bartek — flanelowe koszule, Klementyna — fartuszki ze sklepiku, Pola — kombinezon roboczy,
  Ola — poszewki i narzuty, kózki — chusty i mnóstwo skarpetek; goście — szal podróżny Aurory, kurtka Kreta,
  kapelusz pszczelarza Bazylego, frak Fryderyka, błyszcząca peleryna Gabrysi.
- **Rzeczy:** 4–8 sztuk z 14 rodzajów (koszula, podkoszulek, skarpetki, ręcznik, obrus, obrus w kwiaty, fartuch,
  czapka, sweterek, szalik, poszewka, chusta, sukienka, kombinezon), każda ma **kolor prania**: białe, kolorowe albo
  delikatne.
- **Życzenia:** prasowanie (ok. 40% koszy), zapach — konkretny kwiat z ogrodu: lawenda, róża, wrzos albo hiacynt
  (ok. 25%; 1 kwiat do pralki), cerowanie (ok. 20%, dopiero gdy jest maszyna do szycia).
- **Termin:** „na jutro”, „na pojutrze”, „za 3 dni”; dzień po festynie — **Wielkie pranie** od gospodarza festynu
  (8 obrusów, termin 2 dni, podwójna zapłata).

### 5.4. Urządzenia i czasy

Urządzenia pracują **sekundy gry** (licznik idzie także, gdy Sówka wyjdzie na ulicę albo na farmę), a **wszystko,
co w toku, kończy się w nocy** (nic nie ginie, nic nie utknie). Po zamknięciu gry licznik stoi.

| Urządzenie | Poziomy | Czas | Co jeszcze |
|---|---|---|---|
| **Pranie** | Balia z tarką (start) → Pralka → Szybka pralka → Bąbelkowa pralka → Tęczowa pralka | 20 → 12 → 8 → 6 → 4 s | tęczowa: kolory nigdy nie farbują (błąd sortowania nie odbiera gwiazdki); **Druga** i **Trzecia pralka** — więcej koszy naraz |
| **Sznurek** (start, podwórko) | 3 miejsca | słońce, upał, wiatr 10 s · pochmurno, tęcza 16 s · mgła 25 s · deszcz, burza, śnieg — nie schnie (do rana) | wiatr porywa czasem skarpetkę (stuknij — wraca) |
| **Suszarka** | Suszarka bębnowa → Szafa suszarnicza | 8 → 5 s | szafa — 2 kosze naraz; pogoda bez znaczenia |
| **Prasowanie** | Żelazko z duszą (start) → Żelazko parowe → Magiel | minigra: 2 → 1 przeciągnięcie na zagniecenie; magiel — bez minigry | |
| **Maszyna do szycia** | jedna | od razu | cerowanie (kłębek wełny albo nici) |
| **Lada** | 4 → 6 → 8 miejsc | — | więcej koszy czeka naraz |

### 5.5. Gwiazdki i zapłata

- **Gwiazdki kosza:** ★ zawsze + ★ za sortowanie bez błędu + ★ za spełnione wszystkie życzenia (kosz bez życzeń ma
  je spełnione).
- **Zapłata:** (25 + 10 × liczba rzeczy) × (1 + 0,05 × Ranga) × gwiazdki (1 / 1,25 / 1,5) × (1 + 0,25 × spełnione
  życzenia), pełne piątki; **napiwek +20%** za ★★★ na czas. Po terminie × 0,8.
- **Przyjaźń:** kosz na czas +1 płatek, ★★★ — +2 (przez `befriend`, jak prezenty). **Ranga:** pierwszy kosz ★★★ na czas
  każdego dnia — +1 serduszko.

### 5.6. Ulepszenia pralni

| Ulepszenie | Gdzie | Koszt (do strojenia) |
|---|---|---|
| Odnowienie pralni | Stolarnia | 4 000 + 20 kwiatów |
| Pralka / Szybka / Bąbelkowa / Tęczowa | Warsztat Pójdźki | 3 000 / 8 000 / 18 000 + 10 rud srebra / 35 000 + 10 rud złota |
| Druga pralka / Trzecia pralka | Warsztat Pójdźki | 5 000 / 12 000 |
| Suszarka bębnowa / Szafa suszarnicza | Warsztat Pójdźki | 4 000 / 14 000 |
| Żelazko parowe / Magiel | Kuźnia Bogny | 3 500 + 10 rud miedzi / 16 000 + 10 rud srebra |
| Maszyna do szycia | Warsztat Pójdźki (od Rangi 3) | 6 000 |
| Większa lada (6) / Lada z półkami (8) | Stolarnia | 3 000 / 9 000 |
| Szyld z bąbelkiem (+1 kosz dziennie) | Stolarnia | 7 000 + 15 kwiatów |
| Sowy-roboty | Warsztat Pójdźki | rozdz. 5.7 |

Wszystko gotowe następnego ranka (jak inne ulepszenia). Szpulka nici — w Przytulnym Gniazdku (20 Dziupaków).

### 5.7. Sowy-roboty (decyzja właściciela z 2026-12-07)

Małe okrągłe sówki z blachy w pastelowych kolorach (kontur `#3b2f4a`, biały błysk), nity, kluczyk do nakręcania na
plecach, oczy-lampki, sprężynka zamiast czubka. Przy pracy cicho tykają i puszczają parę. Buduje je **Pola
w Warsztacie** (części z kopalni od Bogny — ruda):

| Sowa-robot | Kolor | Co robi sama | Koszt |
|---|---|---|---|
| **Trybik** | miętowy | przenosi uprane pranie z pralki na sznurek albo do suszarki | 8 000 + 10 rud miedzi |
| **Zębatka** | różowa | prasuje za Sówkę (życzenie spełnione, bez minigry) | 12 000 + 10 rud srebra |
| **Śrubka** | lawendowa | rano sortuje nowe kosze (bez błędu) i wkłada je do wolnych pralek | 18 000 + 10 rud złota |

- **Nakręcanie zamiast pensji:** rano robot śpi z kluczykiem („Zzz”), stuknięcie — Sówka nakręca, robot pracuje do
  wieczora. Raz na kilka dni robot „się zacina” (iskierka nad głową) — stuknięcie i pracuje dalej (z ziarnem dnia).
- Pralnia nigdy nie gra sama: zapach, cerowanie, wydawanie i (bez Śrubki) sortowanie zostają dla Sówki.
- Sowy-roboty **nie pomagają w kuchni** (gotowanie trwa chwilę — nie ma czego przyspieszać).

### 5.8. Powiązania

- **Przyjaźnie:** płatki za kosze; dymek przy wydaniu zależy od przyjaźni; kosze od wędrownych gości tylko w dniach
  wizyty. Pola — robi sowy-roboty (zniżka 10% przy 4 kwiatkach), Bartek — odnowienie i lada (zniżka).
- **Wózek Bartka** (10 kwiatków u Bartka): przy wózku na farmie „Bartek zawiezie” także gotowe kosze z pralni
  (zapłata jak przy wydaniu).
- **Farma:** kwiaty na zapach (lawenda, róża, wrzos, hiacynt), 20 kwiatów na odnowienie; **Zagroda:** kłębki wełny do
  cerowania.
- **Pogoda:** sznurek; **festyn:** Wielkie pranie; **Ranga:** więcej koszy.

### 5.9. Pralnia w Sowim Świecie

- **Sowia Akademia:** zadanie dnia „Wypierz 2 kosze w Sowiej Farmie”, osiągnięcia **Pralnia pod Bąbelkiem**
  (50 koszy) i **Bąbelkowa mistrzyni** (25 koszy ★★★).
- **Rekordy:** „Wyprane kosze”, „Najwięcej koszy w jeden dzień”.
- **„Jak grać?”** — karta „Pralnia pod Bąbelkiem”; README — rozdział „Pralnia”.
- **Muzyka:** motyw `farma-pralnia` (wesoły, z „bąbelkowymi” dźwiękami); odgłosy: szum bębna, bąbelki, „psss”
  żelazka, dzyń kasy, tykanie robota, „fiu” porwanej skarpetki.
- **Wypluffki:** nic w tym etapie (decyzja 13; najwyżej później sam wygląd, np. pralka-humbak).

## 6. Zapis w stanie Farmy

Zasada „nic nie ginie”: tylko dopisujemy pola; `loadState` nadaje wartości domyślne i poprawia granice, nieznane
pola z nowszej wersji zostają. Reguły Firestore bez zmian (to dalej pole `state` dokumentu gry `farma`).

```js
{
  kitchen: {                      // KU1
    recipes: ["zupaJarzynowa", "salatkaWiosenna", "zupaDyniowa"],   // znane przepisy (tylko z katalogu)
    cooked: { zupaDyniowa: 12, salatkaWiosenna: 3 },                // ugotowane dania (Akademia, Rekordy)
    notebook: true,                                                  // list z Zeszytem już przyszedł
  },
  prefs: { …, bestFirst: true },   // „Najlepsze składniki”
  bag: { "danie:zupaDyniowa:2": 3, "kuchnia:maka": 10, … },          // dania z jakością jak plony
  adventure: { mine: { …, meal: "danie:zupaDyniowa:2",              // KU4 — danie w Koszyku na drogę (wybrane)
                       run: { …, meal: { id: "zupaDyniowa", quality: 2 } } } },   // zjedzone na tę wyprawę
  stats: { …, cooked: 15, washed: 40 },
  pralnia: {                      // PR1
    baskets: [ { id: "k12", who: "henio", day: 41, due: 43, items: ["czapka", "recznik", …],
                 wants: { iron: true, scent: "lawenda", mend: 0 }, sorted: 0 /* błędy, null — nie */,
                 stage: "lada" | "pranie" | "mokre" | "suszenie" | "suche" | "gotowe",
                 done: { iron: false, scent: false, mend: false }, big: false } ],
    machines: { pralka: [ { basket: "k12", left: 6.5 } ], sznurek: [null, null, null], suszarka: [null] },
    next: 13, washed: 40, gold: 9, today: { day: 41, count: 2, heart: true }, best: 5,
    robots: { trybik: 41 /* dzień nakręcenia */ }, sock: null,
  },
  levels: { …, pralnia: 1, pralka: 2, pralki: 1, suszarka: 0, zelazko: 0, maszyna: 0, lada: 0, szyld: 0,
            trybik: 0, zebatka: 0, srubka: 0, piekarnik: 1, garnki: 0 },
}
```

- Kosze i maszyny sprawdzane przy wczytaniu: zły kosz znika tylko wtedy, gdy nie ma osoby ani rzeczy (inaczej
  poprawka granic); maszyna z koszem, którego nie ma — pusta; kosz „w pralce” bez maszyny wraca na ladę.
- Czas maszyn (`left`) zapisuje się przy każdym zapisie; po wczytaniu liczy dalej.

## 7. Interfejs na telefon

### 7.1. Kuchnia

- **Arkusz „Kuchnia”** (od dołu, jak inne): u góry przełącznik „Najlepsze składniki” i przycisk „Książka kucharska”;
  niżej karty przepisów w grupach (Zupy i sałatki, Placki i chleb, Ciasta i ciasteczka, Herbatki i konfitury,
  Przysmaki z portu, Dania górnicze, Z Zagrody). Karta: ikona dania (64 px), nazwa, jakość, którą da się teraz
  ugotować (★★), składniki jako znaczki z liczbą „2/3” (brakujący — szary), efekt na wyprawie (ikonka i tekst dla tej
  jakości), cena u Henia, przyciski „Gotuj”, „×5”, „Ile się da” (przyciski ≥ 44 px).
- **Książka kucharska** — wszystkie przepisy z podpowiedzią „skąd”.
- **Przepisy w sklepach** — w arkuszu sklepu nowa grupa „Przepisy” (karta: ikona, składniki, efekt, cena, „Kup”;
  kupiony — „Znasz”).
- **Przedsionek** — rząd „Koszyk na drogę” z ikoną dania i opisem, wybór dania w małym arkuszu.

### 7.2. Pralnia

- **Scena wnętrza** (jak dom, 20 × 9 kafelków, przewijana w bok): z lewej **lada** z koszami (kolorowe kosze
  z karteczką: portret klienta, termin, gwiazdki), drzwi na ulicę; w środku **pralki** pod tylną ścianą, suszarka,
  deska do prasowania, maszyna do szycia; z prawej **podwórko** z trawą i sznurkiem (pogoda jak na farmie).
- Nad urządzeniami **kółko postępu** (zielone, wypełnia się); gotowe — podskakujący znaczek.
- **Arkusz kosza:** kto (portret), rzeczy (ikonki z kolorem prania), życzenia (ikonki: żelazko, kwiat, igła),
  termin, gwiazdki, krok i duży przycisk „Dalej”.
- **Minigry** w arkuszu na całą szerokość, przyciski ≥ 56 px, bez limitu czasu, „Mniej ruchu” — bez potrząsania.

### 7.3. Minigry

- **Sortowanie:** na dole trzy koszyki (biały, kolorowy w paski, delikatny z kokardką), u góry rzecz po rzeczy (ikonka
  i nazwa „Biała koszula”). Stuknięcie koszyka (albo przeciągnięcie rzeczy) — rzecz wskakuje; zły koszyk — rzecz
  wraca z dymkiem, liczy się 1 błąd. 4–8 rzeczy, ok. 10 sekund.
- **Prasowanie:** płótno z rzeczą i 4–6 zagnieceniami (falki); Sówka przeciąga palcem żelazko — zagniecenie znika po
  1–2 przejściach (żelazko z duszą — 2, parowe — 1, z obłoczkiem pary). Bez porażki.

## 8. Grafika i dźwięk

- **Od razu w grze** (jak w etapie 3 — decyzja 15), styl Farmy: kontur `#3b2f4a`, pastelowe kolory, biały błysk,
  okrągłe kształty; ikonki interfejsu jako SVG, rysunki świata i ikony przedmiotów na płótnie z pamięci (jak dziś).
- **Kuchnia:** 28 ikon dań (+13 w Zagrodzie) rysowanych jednym „przepisem rysunku” (naczynie: miska, talerz,
  kubek, słoik, blacha, talerzyk; kolor zawartości, dodatki — listki, plasterki, kropki, kruszonka; para) — każda
  inna; mąka (worek) i cukier (słoik z kostkami); piekarnik i miedziane garnki w Kuchni; ikonki SVG 9 efektów.
- **Pralnia:** fasada (zabita i odnowiona), wnętrze (lada, kosze, 5 rodzajów pralek, sznurek, 2 suszarki, 3 żelazka,
  maszyna), 14 rzeczy do prania, 3 koszyki sortowania, 3 sowy-roboty (śpi / pracuje / zacina się), ikonki życzeń.
- **Atlas grafik** — po każdej części (decyzja 14).

## 9. Balans (symulator)

Sprawdzone 2026-12-14 graczem-symulatorem Farmy (`sim/bot.js`, 4 farmy, 224 dni) z modelem pralni i kuchni
(skrypt w notatkach etapu; w PR7 i KU5 trafi do `scripts/farma-symulacja.mjs`): pralnia otwiera się w symulatorze
41.–67. dnia, zapłata według rozdz. 5.5, średnio ★★.

| Okres | Farma (Dziupaki na dzień) | Pralnia | Udział pralni | Kuchnia (25% plonów w daniach) |
|---|---|---|---|---|
| dni 1–56 | 640–800 | 0–150 | 0–20% | +45–55 |
| dni 57–112 | 1 780–2 720 | 325–610 | 14–24% | +120–185 |
| dni 113–168 | 2 790–3 330 | 600–665 | 20–24% | +190–225 |
| dni 169–224 | 2 200–4 130 | 660–700 | 16–32% | +150–280 |

- Pierwsza próba (zapłata 30 + 12 za rzecz, +10% za każdą Rangę) dawała 20–44% — za dużo, stąd dzisiejsze liczby.
- **Kuchnia** sprzedawana daje ok. +5–7% — dania są przede wszystkim na wyprawy i prezenty.
  **Wynik KU5 (2026-12-14, `node scripts/farma-symulacja.mjs 224 4 kuchnia` — prawdziwy gracz-symulator, nie model):**
  symulator buduje Kuchnię 55.–76. dnia, kupuje przepisy (ok. 6150 Dziupaków), co czwarty kafelek sieje pod przepis,
  gotuje do 25% zebranych plonów i oddaje zamówienia na dania — 78–128 dań na farmę. Zysk kuchni ponad cenę składników
  na targu: dni 57–112 **−5 do −3%** (spłata przepisów), dni 113–168 **+2–3%**, dni 169–224 **+1–2%**; Dziupaki na
  koniec o 2–8% niższe niż bez kuchni (tańsze plony pod przepisy). Kuchnia **nie przebija farmy** (ryzyko z rozdz. 11:
  „+30%”) — daje mniej niż szacowane +5–7%, więc ceny dań zostają bez zmian (dania są na wyprawy, prezenty, zamówienia
  i prośby). Przy okazji symulator dostał odkładanie nasion do skrzyni, gdy plecak zapchają nasiona wykopanych roślin
  (wcześniej po ok. 170 dniach przestawał zbierać).
  **Wynik PR7 (2026-12-15, `node scripts/farma-symulacja.mjs 224 4 pralnia` — prawdziwy gracz-symulator z pralnią):**
  symulator odnawia pralnię zaraz po Kuchni (gdy przyjdzie list Wujka) — **76.–101. dnia** (mediana 82; model z
  2026-12-14 otwierał ją 41.–67. dnia, bo nie czekał na Kuchnię w kolejce), potem kupuje pralkę, suszarkę, większą
  ladę, dłuższy sznurek i szyld; co dzień ok. 150 s gry w pralni (co trzeci kosz z błędem sortowania). Zapłata za kosze
  na tle farmy z samą kuchnią: dni 57–112 **6–18%** (1–2 kosze dziennie), dni 113–168 **19–27%** (4–5), dni 169–224
  **21–24%** (5); ok. połowa koszy na ★★★. Cel „15–25% po otwarciu” spełniony — liczby zapłaty bez zmian.
- **Koszyk na drogę:** w KU4 symulator kopalni (`scripts/farma-kopalnia-symulacja.mjs`) dostaje tryb `danie` — cel:
  danie ★★★ pomaga mniej niż jeden poziom broni z Kuźni (ok. 0,5–1 poziomu kopalni głębiej).
  **Wynik (2026-12-14, 30 dni × 6 farm, mediana wyprawy):** bez dania 11–14 poziomów; Zupa dyniowa ★★★ (+1 serduszko)
  — +0–1; siła, szybkość i bogata żyła — bez zmian głębokości. Pierwsze wartości odpoczynku (co 4 / 3 / 2 poziomy)
  dawały +2–3 poziomy wyprawy (★★★ — „najgłębiej” nawet +5), więc odpoczynek jest teraz **co 8 / 6 / 5 poziomów**
  (★★★: +0–1 — tyle co serduszko ★★★).

## 10. Plan etapów

Każdy etap: kod → testy (jednostkowe + e2e na telefonach) → `SowiaFarma/docs/Documentation.md` i `README.md` (a gdy
zmiana dotyczy wspólnych części — główne `docs/`) → **pełny `npm test` na zielono** → `main` (i gałąź robocza) →
sprawdzenie CI. Testy tylko na emulatorze Firestore. Część, której gracz nie może jeszcze bezpiecznie używać, ma
napis „Wkrótce otwarcie”.

### 10.1. Kuchnia (KU1–KU5)

| Etap | Zakres | Pliki | Testy | Rozmiar |
|---|---|---|---|---|
| **KU1** | **logika kuchni** (bez widocznej zmiany): katalog 28 przepisów i 9 efektów, mąka i cukier, klucze dań z jakością, gotowanie (składniki z plecaka i skrzyni, jakość, „najlepsze najpierw”, miedziane garnki, piekarnik), cena dania, sprzedaż u Henia i w skrzynce, dania w plecaku (grupy „Dania”, „Do kuchni”), prezent `danie`, zapis `kitchen` z normalizacją | `data/recipes.js` (nowy), `sim/kitchen.js` (nowy), `data/items.js`, `sim/bag.js`, `sim/economy.js`, `sim/friends.js`, `data/friends.js`, `state.js` | `tests/unit/farma-kuchnia.test.mjs`: katalog (składniki istnieją, cena ≈ 1,1–1,5 × składników, każdy efekt w tabeli), gotowanie (brak składników, skrzynia, jakość, garnki, piekarnik, pełny plecak → skrzynia), sprzedaż, prezent, normalizacja | M (2 dni) |
| **KU2** | **kuchenka w grze:** list z Zeszytem (2 przepisy), arkusz „Kuchnia” i Książka kucharska, ikony dań, mąki i cukru, mąka i cukier w Kozim Sklepiku, dania w plecaku, skrzyni i na targu | `ui/kitchen.js` (nowy), `render/art/dishes.js` (nowy), `render/items.js`, `ui/sheets.js`, `sim/day.js`, `data/letters.js`, `main.js`, `style.css` | jednostkowe: ikony dań różne i bez błędów; e2e (telefony): list, gotowanie z plecaka i skrzyni, „×5”, sprzedaż dania u Henia | M (2–3 dni) |
| **KU3** | **przepisy w sklepach i kramach**, **piekarnik** (Warsztat) i **miedziane garnki** (Kuźnia) w Kuchni, ulubione dania przyjaciół | `ui/sheets.js`, `ui/forge-sheets.js`, `ui/friends.js` (kram), `sim/kram.js`, `data/upgrades.js`, `render/interior.js`, `data/friends.js` | jednostkowe: zakup przepisu (zniżka, raz), kram; e2e: kup przepis u Klementyny, piekarnik odblokowuje wypieki | M (2 dni) |
| **KU4** | **Koszyk na drogę:** wybór dania w Przedsionku, zjedzenie przy zejściu, 9 efektów w `heroStats` (z odpoczynkiem przy zejściu i szansą na rudę), ikonka w pasku kopalni, wynik wyprawy; tryb `danie` symulatora kopalni | `sim/mine.js`, `ui/mine-sheets.js`, `main.js`, `ui/svg-icons.js`, `scripts/farma-kopalnia-symulacja.mjs` | jednostkowe: każdy efekt × jakość, jedno danie, zjedzone przy zejściu, brak dania w plecaku; e2e: danie w Koszyku → większe zdrowie na wyprawie | M (2 dni) |
| **KU5** | **Kuchnia w Sowim Świecie:** zamówienia na dania (od Rangi 3) i prośby, zadanie Wujka, Akademia (zadanie dnia, 2 osiągnięcia z ikonkami SVG), Rekordy, „Jak grać?”, README; symulator ekonomii z kuchnią | `sim/economy.js`, `sim/friends.js`, `sim/tutorial.js`, `state.js` (`summaryOf`), `shared/meta/academy.js`, `shared/menu/owl-tab.js`, `shared/meta/guides-data.js`, `scripts/farma-symulacja.mjs`, główne `docs/` | `farma-akademia`, e2e „Jak grać?”, symulator | S–M (1–2 dni) |
| — | **Atlas grafik kuchni** (osobny commit) | `Uzyte_Grafiki/` | testy atlasu | S |

### 10.2. Pralnia (PR1–PR7)

| Etap | Zakres | Pliki | Testy | Rozmiar |
|---|---|---|---|---|
| **PR1** | **logika pralni** (bez widocznej zmiany): katalog (klienci i ich rzeczy, 14 rzeczy z kolorem prania, życzenia, urządzenia i czasy, zapłata), kosze rano z ziarnem, kroki kosza, maszyny z licznikiem sekund, noc kończy wszystko, sortowanie i prasowanie jako wynik (błędy, gotowe), wydanie, zapłata, płatki, serduszko, zapis `pralnia` z normalizacją | `data/laundry.js` (nowy), `sim/laundry.js` (nowy), `sim/day.js`, `state.js`, `config.js` | `tests/unit/farma-pralnia.test.mjs`: kosze (ile, kto, termin, lada), kroki, czasy i pogoda, noc, zapłata i gwiazdki, po terminie, płatki, serduszko raz dziennie, normalizacja złych zapisów, determinizm | M–L (2–3 dni) |
| **PR2** | **budynek na ulicy** (ulica 50 kolumn, Plac i port przesunięte), fasada zabita deskami z kartką „Wkrótce otwarcie”, punkt na mapie | `data/town.js`, `render/town.js`, `render/art/laundry.js` (nowy), `world/tilemap.js`, `ui/sheets.js` (mapa) | jednostkowe: ulica (miejsca przyjaciół i gości bez kolizji); e2e: stuknięcie pralni — „Wkrótce otwarcie”, port i plac działają | S–M (1–2 dni) |
| **PR3** | **pralnia działa:** list Wujka, odnowienie w Stolarni, scena wnętrza (lada, balia, sznurek, żelazko z duszą), kosze rano, arkusz kosza z „Dalej”, sortowanie i prasowanie na razie jednym stuknięciem, liczniki nad urządzeniami, wydanie i zapłata, muzyka pralni | `data/scenes.js`, `render/interior.js` / `render/laundry.js` (nowy), `ui/laundry.js` (nowy), `main.js`, `sim/day.js`, `data/letters.js`, `data/upgrades.js`, `scripts/make-audio.mjs`, `style.css` | e2e: odnowienie → rano kosze → cały kosz od lady do wydania → Dziupaki i płatek; sznurek w deszcz | L (3 dni) |
| **PR4** | **minigry i życzenia:** sortowanie, prasowanie, zapach z kwiatu, cerowanie (kłębek z Zagrody / nici z Gniazdka), gwiazdki, porwana skarpetka | `ui/laundry-games.js` (nowy), `ui/laundry.js`, `sim/laundry.js` | jednostkowe: gwiazdki; e2e: sortowanie bez błędu i z błędem, prasowanie przeciągnięciem | M (2 dni) |
| **PR5** | **ulepszenia:** pralki (poziomy i liczba), suszarki, żelazko parowe i magiel (Kuźnia), maszyna do szycia, lada, szyld; rysunki urządzeń | `data/upgrades.js`, `sim/forge.js`, `render/art/laundry.js`, `ui/sheets.js`, `ui/forge-sheets.js` | jednostkowe: czasy i miejsca według poziomów; e2e: druga pralka, suszarka w deszcz | M (2 dni) |
| **PR6** | **sowy-roboty:** Trybik, Zębatka, Śrubka — zakup, nakręcanie rano, praca, zacinanie się; rysunki i tykanie | `data/laundry.js`, `sim/laundry.js`, `render/art/laundry.js`, `ui/laundry.js` | jednostkowe: co robi każdy robot, nakręcenie raz dziennie, zacięcie z ziarnem; e2e: nakręcony Trybik przenosi pranie | M (2 dni) |
| **PR7** | **Pralnia w Sowim Świecie:** Wielkie pranie po festynie, wózek Bartka, Akademia (zadanie dnia, 2 osiągnięcia), Rekordy, „Jak grać?”, README, odgłosy; gracz-symulator z pralnią | `sim/laundry.js`, `sim/friends.js`, `shared/meta/*`, `shared/menu/owl-tab.js`, `scripts/farma-symulacja.mjs`, `sim/bot.js`, główne `docs/` | `farma-akademia`, symulator (udział pralni 15–25%) | M (2 dni) |
| — | **Atlas grafik pralni** (osobny commit) | `Uzyte_Grafiki/` | testy atlasu | S–M |

**Razem:** Kuchnia ok. 9–11 dni pracy, Pralnia ok. 14–17 (z rysunkami, muzyką, testami i dokumentacją), Zagroda —
Analiza 11. **Testy na telefonie** — na Twoje polecenie („testy na telefonie md”), np. po każdej części.

## 11. Ryzyka

| Ryzyko | Co robimy |
|---|---|
| Kuchnia przebija farmę (gotowanie wszystkiego = +30%) | cena ≈ 1,3 × składników, przepisy z „dowolną rzeczą z grupy” tanie; symulator w KU5 |
| Liczniki sekund w pralni i dwa telefony | czas zapisany w stanie, noc kończy wszystko — najgorzej pranie skończy się o noc wcześniej |
| Zbyt dużo stukania w pralni | przycisk „Dalej” w koszu, sowy-roboty, magiel, Śrubka |
| Ulica za długa na telefon | pralnia ma punkt na mapie (jak sklepy), wejście z mapy |
| Wiele nowych ikon (41 dań) | jeden „przepis rysunku” z naczyniem i dodatkami; test, że wszystkie są różne (atlas) |
| Stary zapis z nowszej wersji | normalizacja w `loadState`, nieznane pola zostają |

## 12. Decyzje (przyjęte według rekomendacji — zmienisz którąś, poprawię)

**Twoja decyzja (2026-12-21): „Wszystkie zostają”** — po przeglądzie wszystkich decyzji etapu 4 (Analiza 10 — 16,
Analiza 11 — 10) żadna się nie zmienia; tak działa gra (punkt 6.7 w `STAN_PRAC.md` zamknięty).

| # | Pytanie (ze szkicu) | Rekomendacja — tak budujemy | Decyzja |
|---|---|---|---|
| 1 | Kolejność w etapie 4 | **Kuchnia → Zagroda → Pralnia** | ✅ zostaje (2026-12-21) |
| 2 | Pranie i gotowanie — chwila czy „gotowe rano”? | **Gotowanie od razu** (animacja garnka); **pranie — krótkie cykle w sekundach**, wszystko w toku kończy się w nocy | ✅ zostaje (2026-12-21) |
| 3 | Kuchnia w chatce czy po rozbudowie? | **Dopiero w pokoju Kuchnia** (bez kuchenki polowej) | ✅ zostaje (2026-12-21) |
| 4 | Bonus z dania — cała wyprawa czy kilka poziomów? | **Cała wyprawa**, jedno danie, zjedzone przy zejściu, mniejsze niż Iskierki | ✅ zostaje (2026-12-21) |
| 5 | Ile przepisów i skąd | **28** (sklepy 6 mieszkańców, kramy 5 gości, Zeszyt Wujka) + **13** z Zagrody (7 w sklepach, 5 od kózek, 1 u Bogny) | ✅ zostaje (2026-12-21) |
| 6 | Składniki „ze sklepu” | **Tylko mąka i cukier** w Kozim Sklepiku (8 Dziupaków) — reszta z farmy, lasu, kopalni i Zagrody | ✅ zostaje (2026-12-21) |
| 7 | Jakość dania | średnia jakości plonów; przełącznik „Najlepsze składniki” (domyślnie włączony); miedziane garnki — w górę | ✅ zostaje (2026-12-21) |
| 8 | Sprzedaż dań i „Bistro” | **u Henia i w skrzynce**, ≈ 1,3 × składników, **bez Bistro** | ✅ zostaje (2026-12-21) |
| 9 | Pralnia — miasteczko czy farma; nazwa | **Sowiogród**, między Kuźnią a Placem wędrowców; **„Pralnia pod Bąbelkiem”** | ✅ zostaje (2026-12-21) |
| 10 | Sortowanie i prasowanie — minigry czy stuknięcia? | **Krótkie minigry bez przegrywania** (błąd = mniej gwiazdek); magiel i Zębatka zastępują prasowanie | ✅ zostaje (2026-12-21) |
| 11 | Pomocnicy — sowy-roboty: ilu, za co, czy w kuchni | **3 roboty** (Trybik, Zębatka, Śrubka) od Poli, Dziupaki + ruda, **nakręcanie rano**; **nie w kuchni** | ✅ zostaje (2026-12-21) |
| 12 | Ile zarabia pralnia i kuchnia | **Pralnia ok. 15–25% farmy, kuchnia +5–7%** (symulator, rozdz. 9) | ✅ zostaje (2026-12-21) |
| 13 | Co za Wypluffki | **Nic w etapie 4** (później najwyżej wygląd) | ✅ zostaje (2026-12-21) |
| 14 | Atlas grafik | **po każdej części** (Kuchnia, Zagroda, Pralnia), osobnym commitem | ✅ zostaje (2026-12-21) |
| 15 | Grafiki — do akceptacji czy od razu? | **od razu w grze** (jak etap 3), poprawki po Twoich testach | ✅ zostaje (2026-12-21) |
| 16 | Kiedy list o pralni | **Ranga 2 i co najmniej 40. dzień** | ✅ zostaje (2026-12-21) |
