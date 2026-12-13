# Analiza 12 — Sowia Farma: nowe rośliny (35) i rozbudowa pola i szklarni za zadaniem

> Data: 2026-12-13 · Status: **plan zatwierdzony odpowiedziami właściciela** (pytania w rozmowie z 2026-12-13 —
> rozdz. 1) · Gra: Sowia Farma · Wcześniejsze etapy: [Analiza 9](ANALIZA_9_Farma_etap_2_Kopalnia_i_przyjaznie.md)
> (kopalnia, przyjaźnie — gotowe) · Kolejne szkice: [Analiza 10](ANALIZA_10_szkic_Farma_Pralnia_i_kuchnia.md),
> [Analiza 11](ANALIZA_11_szkic_Farma_Zagroda.md).

---

## 0. Skrót

- **Rozbudowa ponad dzisiejsze maksimum — za zadaniem.** Pole rośnie z 14 × 10 (140 grządek) do 16 × 10 i 18 × 10
  (160 i 180), szklarnia z 10 × 8 (80 miejsc) do 10 × 10 i 12 × 10 (100 i 120). Każdy nowy poziom trzeba najpierw
  **odblokować zadaniem** („Wielka rozbudowa”): Bartek (pole) albo Pola z Bartkiem (szklarnia) proszą o materiały
  z Ciemnego Lasu i z kopalni. Potem poziom kupuje się w Stolarni jak dotąd (Dziupaki + plony).
- **Rozbudowa łatwa do znalezienia:** drewniana **tabliczka „Powiększ”** przy polu, przy ogrodzie i w szklarni
  (co da następna rozbudowa, ile kosztuje, zadanie z przyciskami „Oddaj”, „Zamów u Bartka”), **zadanie od Wujka
  Romana** „Powiększ pole w Stolarni Puchacza” i podpowiedź, gdy na polu nie ma już wolnej grządki.
- **35 nowych roślin** (dziś jest 57): 16 warzyw i owoców na pole (po 4 na każdą porę roku — najwięcej brakowało
  zimy), 5 kwiatów do ogrodu, 3 rośliny szklarni, 1 do palmiarni, 2 domowe i **8 roślin niezwykłych** (wymyślonych:
  świecące wieczorem, szronowe, tęczowe, z nasionkami-sówkami). Każda z własnym rysunkiem w stylu Farmy.
- **Etapy:** R1 pole i tabliczki → R2 szklarnia → R3 wiosna i zima → R4 lato i jesień → R5 szklarnia, palmiarnia,
  dom → R6 rośliny niezwykłe i świecenie → R7 nowe rośliny w Sowim Świecie i balans. **Atlas grafik na samym końcu**
  całej paczki (osobny commit po R7 — prośba właściciela).

## 1. Prośby (dosłownie)

> Użytkownik chce też więcej rodzajów roślin do upraw oraz opcję rozbudowy szklarni i pola, żeby móc sadzić więcej
> roślin.

Pytanie 1 (rozbudowa już jest — co z nią zrobić?): **„Jedno i drugie”** (łatwiej znaleźć + nowe poziomy ponad
maksimum), a potem: „Gracz doszedł do końca rozbudowy, ale podoba mi się pomysł, że dalsza rozbudowa wymaga
questa.”

Pytanie 2 (ile roślin?): „Użytkownik chce też jakieś "specjalnego rośliny" np takie które świecą. Możesz wymyśleć też
nowe rośliny, które nie istnieją w realnym świecie, ale pasują stylistycznie do reszty gry. Zrób dużą paczkę (25+
w kilku etapach. Atlas na końcu).”

## 2. Co już jest (stan z 2026-12-13)

- **Rozbudowa w Stolarni Puchacza** (Bartek, Sowiogród; `data/upgrades.js`): pole — 8 poziomów, od 4 × 4 do 14 × 10
  (`POLE_SIZES`, ostatni za 60 000 Dziupaków + 80 warzyw); ogród — 2 poziomy (do 4 × 6); szklarnia — naprawa
  i 6 poziomów (do 10 × 8 = 80 miejsc; `SZKLARNIA_SIZES`). Pole na mapie farmy (22 × 26) sięga już przy 14 × 10
  od kolumny 6 do 19 i pod płot (rzędy 4–13) — dalej mapa musi się poszerzyć.
- **Rośliny** (`data/plants.js`): 57 — 20 warzyw i owoców pola (zimą tylko jarmuż i czosnek), 9 kwiatów ogrodu
  (zimą tylko ciemiernik) i Sowi słonecznik, 7 roślin szklarni, 3 palmiarni, 13 domowych, Humbakowiec w stawie,
  Pisklęce pąki, rośliny premium i od przyjaciół. Rysunki: 33 rośliny pola i ogrodu mają własne rysunki F3
  (`render/art/plants.js`, `PLANT_ART`), pozostałe — rysunki rodzin (`render/crops.js`).
- **Zasady katalogu:** identyfikatory na zawsze, nowe rośliny tylko na końcu listy; `validatePlants` pilnuje pól.
  Zapis gry (`state.js`) przycina poziomy do `maxLevel` — nowe poziomy wystarczy dopisać (reguły Firestore nie
  sprawdzają treści zapisu Farmy).

## 3. Rozbudowa ponad maksimum — za zadaniem

### 3.1. Pole: 16 × 10 i 18 × 10

- Mapa farmy szersza o 4 kolumny z prawej (22 → **26**; tak samo jak przy uwadze z 2026-12-02, kiedy mapa urosła
  z 18 do 22). Pole dalej rośnie w prawo od kolumny 6: 16 × 10 (kolumny 6–21) i 18 × 10 (kolumny 6–23). Obiekty
  przy prawej krawędzi (beczka, dzikie nasiona, drzewa) przesuwają się o 4 kolumny w prawo.
- `POLE_SIZES` + `[16, 10]`, `[18, 10]`; `UPGRADES.pole.levels` + poziom 9 (**85 000** Dziupaków + 100 warzyw)
  i 10 (**120 000** + 120 warzyw) — każdy z warunkiem `quest` (rozdz. 3.3).

### 3.2. Szklarnia: 10 × 10 i 12 × 10

- `SZKLARNIA_SIZES` + `[10, 10]`, `[12, 10]`; wnętrze szklarni (`data/scenes.js`) rośnie razem ze stołami
  (palmiarnia i staw dalej z prawej). Poziomy 8 (**85 000** + 60 egzotycznych) i 9 (**120 000** + 80 egzotycznych)
  z warunkiem `quest`.

### 3.3. Zadania „Wielka rozbudowa”

Nowy rodzaj zadania: **zadanie rozbudowy** (`EXPANSION_QUESTS` w `data/upgrades.js`, postęp w zapisie
`state.quests.expansion`). Pojawia się, gdy poprzedni poziom jest kupiony; materiały oddaje się po trochu
(przyciski „Oddaj” przy tabliczce i w Stolarni), a gdy wszystko jest oddane — poziom można kupić w Stolarni.
Materiały wymagają kopalni i Ciemnego Lasu (gracz na końcu rozbudowy już tam bywa):

| Zadanie | Kto prosi | Co trzeba oddać | Dlaczego (tekst w grze) |
|---|---|---|---|
| Pole, poziom 9 (16 × 10) | Bartek | 30 szyszek, 20 żołędzi, 15 rud miedzi | „Nowy płot dalej, aż pod las — drewno z szyszek i żołędzi, gwoździe z miedzi od Poli.” |
| Pole, poziom 10 (18 × 10) | Bartek | 40 szyszek, 15 rud srebra, 5 Kozich kryształów | „Ostatni kawałek ziemi pod lasem — srebrne okucia do bramy i kryształy na szczęście (kózki tak mówią).” |
| Szklarnia, poziom 8 (10 × 10) | Pola i Bartek | 20 Błękitnych kryształów, 10 rud srebra | „Szkło z błękitnych kryształów i srebrne ramy — Pola je przetopi, Bartek wstawi.” |
| Szklarnia, poziom 9 (12 × 10) | Pola i Bartek | 15 Księżycowych kryształów, 10 rud złota | „Księżycowe szyby trzymają ciepło nocą, a złote zawiasy nie rdzewieją.” |

- **List od Bartka**, gdy gracz kupi ostatni dzisiejszy poziom (albo już go ma — przy pierwszym wczytaniu po
  aktualizacji): „Pole sięga płotu… ale znam sposób!” — od razu pokazuje pierwsze zadanie.
- Zadanie rozbudowy nie znika i nie ma terminu; oddane materiały zostają zapisane.

### 3.4. Rozbudowa łatwa do znalezienia

- **Tabliczki „Powiększ”** (obiekty na mapie): przy prawym dolnym rogu pola (na ścieżce), przy ogrodzie i w szklarni
  przy drzwiach. Stuknięcie — okno: dziś „Pole 8 × 6 (48 grządek)”, następna rozbudowa „10 × 8 (80 grządek)”, koszt,
  zadanie rozbudowy (jeśli jest) z przyciskami „Oddaj” i przycisk **„Zamów u Bartka”** (to samo zamówienie co
  w Stolarni). Gdy rozbudowy już nie ma — „Największe pole w Sowiogrodzie!”.
- **Zadanie od Wujka Romana** (samouczek, `GOALS`): na końcu listy „Powiększ pole w Stolarni Puchacza” (nagroda
  jak inne zadania). Gracze, którzy już powiększyli pole, dostaną je od razu jako zrobione.
- **Podpowiedź** nad paskiem, gdy na polu nie ma wolnej grządki: „Brak miejsca? Tabliczka przy polu — Bartek
  powiększy pole.”

## 4. Nowe rośliny (35)

Ceny dobrane do dzisiejszych (`profitPerDay`: rośliny na start 8–12 Dziupaków na dzień z grządki, średnie 13–20,
późne 22–32, palmiarnia 36–45). „Odblokowanie” — jak dziś: sprzedaż N plonów (`sold`), Ranga Miasteczka (`rank`),
poziom szklarni (`greenhouse`), palmiarnia (`palm`).

### 4.1. Pole — wiosna i zima (etap R3)

| id | Nazwa | Pory | Dni / odrasta | Nasiona → plon | Odblokowanie | Wygląd |
|---|---|---|---|---|---|---|
| `szpinak` | Szpinak | wiosna | 3 | 12 → 36 | start | rozeta ciemnozielonych liści |
| `cebula` | Cebula | wiosna | 5 | 20 → 75 | start | szczypior, złota cebulka w ziemi (korzeniowa) |
| `rabarbar` | Rabarbar | wiosna, lato | 8 / 4 | 70 → 46 | 50 sprzedanych | wielkie liście, różowe łodygi |
| `szparagi` | Szparagi | wiosna | 9 / 3 | 90 → 52 | Ranga 2 | zielone pędy z fioletowymi czubkami |
| `roszponka` | Roszponka | zima | 4 | 15 → 52 | start | małe łyżeczkowe listki, szron na brzegach |
| `rzodkiewZimowa` | Rzodkiew zimowa | zima | 5 | 25 → 95 | start | czarna rzodkiew z białym środkiem (korzeniowa) |
| `por` | Por | jesień, zima | 8 | 45 → 190 | 60 sprzedanych | wysoka biało-zielona łodyga |
| `brukselka` | Brukselka | zima | 9 / 3 (× 3) | 80 → 20 | Ranga 2 | łodyga obsypana małymi główkami |

### 4.2. Ogród — wiosna i zima (etap R3)

| id | Nazwa | Pory | Dni | Nasiona → kwiat | Odblokowanie | Wygląd |
|---|---|---|---|---|---|---|
| `krokus` | Krokus | wiosna | 3 | 15 → 48 | start | fioletowy kielich z pomarańczowym środkiem |
| `hiacynt` | Hiacynt | wiosna | 6 | 35 → 125 | 40 sprzedanych | gęsty niebieski kłos kwiatków |
| `przebisnieg` | Przebiśnieg | zima | 5 | 25 → 90 | start | biały zwieszony dzwoneczek |

### 4.3. Pole i ogród — lato i jesień (etap R4)

| id | Nazwa | Miejsce, pory | Dni / odrasta | Nasiona → plon | Odblokowanie | Wygląd |
|---|---|---|---|---|---|---|
| `fasolka` | Fasolka szparagowa | pole, lato | 6 / 2 | 45 → 22 | start | pnącze z żółtymi strąkami |
| `baklazan` | Bakłażan | pole, lato | 8 / 3 | 60 → 40 | 40 sprzedanych | fioletowy błyszczący owoc z zielonym kapelusikiem |
| `melon` | Melon | pole, lato | 11 | 90 → 400 | Ranga 2 | żółty melon w siateczkę |
| `borowki` | Borówki | pole, lato | 9 / 3 (× 3) | 80 → 22 | Ranga 3 | krzaczek z granatowymi kuleczkami |
| `pasternak` | Pasternak | pole, jesień | 6 | 30 → 120 | start | kremowy korzeń (korzeniowa) |
| `kalarepa` | Kalarepa | pole, jesień | 5 | 25 → 90 | start | jasnozielona kulka z listkami na łodyżkach |
| `seler` | Seler | pole, jesień | 8 | 45 → 185 | 60 sprzedanych | bulwa z pióropuszem liści (korzeniowa) |
| `winogrona` | Winogrona | pole, lato i jesień | 10 / 3 (× 3) | 100 → 26 | Ranga 3 | winorośl na palikach, fioletowe grona |
| `malwa` | Malwa | ogród, lato | 7 | 40 → 150 | 60 sprzedanych | wysoka łodyga z różowymi kwiatami jeden nad drugim |
| `aster` | Aster | ogród, jesień | 6 | 35 → 128 | start | fioletowa gwiazdka z żółtym środkiem |

### 4.4. Szklarnia, palmiarnia i dom (etap R5)

| id | Nazwa | Miejsce | Dni / odrasta | Nasiona (sadzonka) → plon | Odblokowanie | Wygląd |
|---|---|---|---|---|---|---|
| `marakuja` | Marakuja | szklarnia | 9 / 4 | 120 → 90 | szklarnia 3 | pnącze z fioletowymi owocami i kwiatem-zegarem |
| `kiwi` | Kiwi | szklarnia | 10 / 4 (× 3) | 140 → 34 | szklarnia 4 | pnącze z włochatymi brązowymi owocami |
| `mango` | Mango | szklarnia | 14 / 5 | 200 → 130 | szklarnia 5 | drzewko z czerwono-żółtymi owocami |
| `awokado` | Awokado | palmiarnia | 20 / 5 (× 3) | 320 → 62 | palmiarnia | drzewo z ciemnozielonymi gruszkami |
| `aloes` | Aloes | dom | 9 / 5 | 110 → 55 (sadzonka) | Ranga 2 | rozeta grubych, ząbkowanych liści |
| `grubosz` | Drzewko szczęścia | dom | 12 / 6 | 160 → 95 (sadzonka) | Ranga 3 | drzewko z okrągłymi błyszczącymi listkami |

### 4.5. Rośliny niezwykłe (etap R6)

Wymyślone, w stylu Sowiego Świata (pastelowe, z konturem, z białym błyskiem). Kategorie zostają te same co dziś
(warzywo, kwiat, egzotyczna — działają w zamówieniach, prośbach i festynach), a nowe pole `magic` mówi, co roślina
robi niezwykłego:

| id | Nazwa | Miejsce, pory | Dni / odrasta | Nasiona → plon | Odblokowanie | Co niezwykłego |
|---|---|---|---|---|---|---|
| `swietlikowyDzwonek` | Świetlikowy dzwonek | ogród, lato i jesień | 8 | 70 → 260 | Ranga 3 | **świeci wieczorem** — w dzwonkach mrugają żółte świetliki |
| `gwiezdnaFasola` | Gwiezdna fasola | pole, lato | 8 / 3 | 110 → 80 | Ranga 3 | pnącze ze strąkami-gwiazdkami, **świecą wieczorem** |
| `sowiPuchowiec` | Sowi puchowiec | ogród, wiosna | 6 | 50 → 190 | Ranga 3 | dmuchawiec; przy zbiorze **odlatują nasionka-sówki** |
| `teczowaMarchew` | Tęczowa marchew | pole, wiosna i lato | 6 | 60 → 200 | Ranga 4 | korzeń w tęczowe paski; plon mieni się kolorami |
| `ksiezycowaDynia` | Księżycowa dynia | pole, jesień | 12 | 120 → 520 | Ranga 4 | srebrzystobłękitna dynia z sierpem księżyca, **świeci nocą** |
| `szronowaRoza` | Szronowa róża | ogród, zima | 9 | 80 → 330 | Ranga 4 | lodowe płatki **migoczą** (iskierki szronu) |
| `chmurkowiec` | Chmurkowiec | szklarnia | 10 / 4 | 180 → 105 | szklarnia 5 | krzaczek z puchatymi chmurkami-owocami; w deszczowy dzień plon ★★ częściej |
| `lampionowiec` | Lampionowiec | szklarnia | 12 / 4 | 220 → 120 | szklarnia 6 | owoce-lampiony, **świecą** pomarańczowo (szklarnia nocą) |

**Dopisane w trakcie etapu R6 (2026-12-13)** — prośba właściciela, dosłownie: „Pamiętaj, żeby wśród nowych roślin były jakieś fantazyjne. Świecące albo przypominające kozy, sowy i humbaki.” Do 8 roślin
niezwykłych dochodzą 4 fantazyjne w stylu mieszkańców Sowiego Świata (razem w R6 — 12, w całej paczce — 39):

| id | Nazwa | Miejsce, pory | Dni / odrasta | Nasiona → plon | Odblokowanie | Co niezwykłego |
|---|---|---|---|---|---|---|
| `kozirozek` | Kozirożek | pole, lato i jesień | 9 / 3 | 100 → 75 | Ranga 3 | **kozi**: strąki zawinięte jak kozie rogi, na czubku kwiatek z mrugającą główką kózki |
| `sowieOczka` | Sowie oczka | ogród, jesień i zima | 7 | 60 → 225 | Ranga 3 | **sowi**: spomiędzy liści patrzą pary żółtych sowich oczek z dzióbkiem (mrugają), **świecą wieczorem** |
| `humbaczaTykwa` | Humbacza tykwa | pole, lato | 11 | 100 → 420 | Ranga 4 | **humbaczy**: tykwa w kształcie humbaka z ogonem, płetwą i fontanną |
| `liliaHumbaczka` | Lilia humbaczka | staw (akwarium) | 12 / 5 | 260 → 140 | akwarium | **humbaczy**: z różowej lilii wynurza się ogon humbaka, **świeci** błękitnie |

Kozirożek to zwykła roślina ze sklepu (jak Kozi liść), a nie kozia odmiana-niespodzianka — może być w README.

- **Świecenie** (`magic: "glow"`, kolor poświaty): wieczorem (pora dnia z `eveningShare`), w deszcz i burzę oraz
  w szklarni rośliny gotowe do zbioru dostają miękką poświatę i kilka mrugających iskierek nad sobą (warstwa nad
  przyciemnieniem wieczoru — rysowanie z pamięci jak rośliny; przy „Mniej ruchu” iskierki stoją).
- **Nasiona niezwykłych roślin** — w Kozim Sklepiku i Kwiaciarni po odblokowaniu Rangą, a wcześniej czasem na kramie
  **Sowy-podróżniczki Aurory** („nasiona z dalekich stron” — Aurora sprzedaje najpierw te, których sklepy jeszcze nie
  mają).

## 5. Nowe rośliny w reszcie gry (etap R7)

- Zamówienia na tablicy, prośby przyjaciół, festyny, hit dnia u Henia — działają przez kategorie, więc nowe rośliny
  wchodzą same; do sprawdzenia testem (żadna niezwykła nie trafia do „premium”).
- **Ulubione prezenty** — kilku mieszkańcom dopisać po nowej roślinie (np. Flora — Szronowa róża, Henio — Melon,
  Bogna — Księżycowa dynia) (`data/friends.js`).
- **Sowia Akademia** — osiągnięcie „Zielnik” (posadzone N różnych roślin: 30 / 60 / 90) — osobne ikonki SVG.
- **„Jak grać?”** Farmy — karta o tabliczkach rozbudowy i roślinach niezwykłych.
- **Symulator** (`scripts/farma-symulacja.mjs`) — sprawdzić, czy nowe rośliny nie psują tempa gry (zarobek na dzień
  w każdej porze roku).
- **Wykonanie R7 (2026-12-13):** ulubione — Henio (Humbacza tykwa, Lilia humbaczka, Melon; lubi owoce i egzotyczne),
  Ola (Sowie oczka), Flora (Szronowa róża, Świetlikowy dzwonek), Bogna (Księżycowa dynia; lubi aloes), Klementyna
  (Kozirożek), Pola (Lampionowiec), Bartek (Drzewko szczęścia; lubi Pasternak, Seler, Księżycową dynię), Tarcza
  (Tęczowa marchew), Turbo (Gwiezdna fasola) — test pilnuje, że każda nowa roślina komuś smakuje. „Zielnik” 30 / 60 / 90
  (metryka `farmaSpecies`; 92 gatunki do zdobycia bez premium i nagród przyjaźni). 11. karta „Jak grać?”. Symulator
  (przed / po): pełne pole 94. / 83. dzień, Dziupaki po 224 dniach bez zmian, gatunki 24–30 / 28–41. Balans: Tęczowa
  marchew 230 → 200 (wiosną przebijała całe pole i dorównywała Kalafiorowi premium), Świetlikowy dzwonek 280 → 260,
  Sowi puchowiec 200 → 190, Sowie oczka 240 → 225 (poniżej Pisklęcych pąków z Rangi 4).
- **Atlas grafik** (`Uzyte_Grafiki/Atlas_Grafik.html`) — wszystkie nowe rysunki (rośliny w etapach i plony,
  tabliczki, ikonki) — **osobnym commitem na samym końcu paczki**.

## 6. Etapy

Każdy etap: kod → testy (unit + e2e na telefonach) → `SowiaFarma/docs/Documentation.md` i `README.md` →
pełny `npm test` → main. Bez atlasu w trakcie (rozdz. 5).

| Etap | Zakres | Pliki | Testy |
|---|---|---|---|
| **R1** | pole 16 × 10 i 18 × 10 za zadaniem Bartka, mapa 26 kolumn, tabliczki „Powiększ” przy polu i ogrodzie (okno z zadaniem i „Zamów u Bartka”), list od Bartka, zadanie Wujka Romana, podpowiedź przy pełnym polu | `data/upgrades.js` (`POLE_SIZES`, `EXPANSION_QUESTS`), `data/maps.js`, `sim/` (postęp zadania, oddawanie, warunek zakupu), `state.js` (`quests.expansion`), `ui/sheets.js` (okno tabliczki, Stolarnia), `render/ground.js` (tabliczka), `sim/tutorial.js`, `ui/texts.js` | unit: zadania, warunek zakupu, zapis; e2e: tabliczka, „Oddaj”, zakup, większe pole na mapie |
| **R2** | szklarnia 10 × 10 i 12 × 10 za zadaniem Poli i Bartka, tabliczka w szklarni | `data/upgrades.js`, `data/scenes.js`, `render/interior.js` | unit + e2e: wnętrze 120 miejsc, tabliczka |
| **R3** | 11 roślin wiosny i zimy (4.1–4.2) z rysunkami F3 | `data/plants.js`, `render/art/plants.js` | unit: katalog, ceny; e2e: rysunki wszystkich etapów, sklep |
| **R4** | 10 roślin lata i jesieni (4.3) | jak R3 | jak R3 |
| **R5** | 6 roślin szklarni, palmiarni i domu (4.4) | jak R3 (+ doniczki) | jak R3 |
| **R6** | 8 roślin niezwykłych (4.5), świecenie, nasionka-sówki, kram Aurory | `data/plants.js`, `render/art/plants.js`, `render/world.js`, `render/interior.js`, `data/visitors.js` | unit + e2e: poświata wieczorem, kram |
| **R7** | rozdz. 5: ulubione prezenty, Akademia „Zielnik”, „Jak grać?”, symulacja; **na końcu atlas** | `data/friends.js`, `shared/meta`, `scripts/`, `Uzyte_Grafiki/` | pełny zestaw + testy atlasu |

## 7. Decyzje (przyjęte według rekomendacji — „nie zatrzymuj się”)

1. Nowe poziomy: pole +2, szklarnia +2 (ogród bez nowych poziomów — o ogród nikt nie prosił; tabliczka przy ogrodzie
   pokazuje dzisiejsze 2 rozbudowy).
2. Zadanie rozbudowy wymaga materiałów z lasu i kopalni (tabela 3.3) — gracz na końcu rozbudowy już tam bywa; ceny
   w Dziupakach rosną jak dotąd (85 000, 120 000).
3. 35 roślin w 4 etapach roślin (R3–R6), niezwykłe na końcu, bo potrzebują nowego rysowania (poświata).
4. Kozie odmiany (niespodzianki) nowych roślin — **nie** w tej paczce.
5. Atlas grafik raz, na końcu paczki (prośba właściciela).
