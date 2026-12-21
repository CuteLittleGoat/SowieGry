# Analiza 11 — Sowia Farma: Zagroda z roślinami-zwierzątkami (etap 4, część 2)

> Data: 2026-12-14 · Status: **pełna analiza** (szkic z 2026-12-03 rozwinięty razem z
> [Analizą 10 — Kuchnia i Pralnia](ANALIZA_10_Farma_Pralnia_i_kuchnia.md)) · Kolejność etapu 4: **Kuchnia (KU1–KU5)
> → Zagroda (Z1–Z4, ta analiza) → Pralnia (PR1–PR7)** · Decyzje (rozdz. 12) — według moich rekomendacji; prace idą bez
> czekania (polecenie właściciela z 2026-12-14).

---

## 0. Skrót

- **Zagroda** to nowe ulepszenie farmy w **Stolarni Bartka** (3 poziomy): ogrodzony kawałek w **prawym dolnym rogu
  farmy** z płotkiem, a później z korytkiem i ciepłą wiatą. Rosną w niej **rośliny-zwierzątka** — rośliny z wesołymi
  główkami zwierząt. Nikomu nic się nie dzieje: mleko zbiera się w kwiatowym kubeczku krówki, jajka leżą w gniazdku
  z liści kurki, boczek rośnie jak strąk pod główką świnki.
- **Pięć roślinek:** Mlecz-krówka (mleko), Kurkowy krzaczek (jajka), Boczkowiec (boczek), Wełnianka-owieczka (serek
  owczy, czasem kłębek wełny) i Kaczeńczyk (kacze jajo — w akwarium-stawie w szklarni). Sadzi się je **raz**, plon wraca
  co kilka dni. **Nie mają kozich odmian** (prośba właściciela).
- **Opieka:** podlewanie (korytko robi to samo) i **pogłaskanie** raz dziennie (nieobowiązkowe — daje lepszą
  jakość, jak dobre podlewanie na polu).
- **Do czego:** przede wszystkim **kuchnia** — 13 nowych przepisów z dwoma efektami na wyprawę (naleśniki, pierogi
  z serem, jajecznica z boczkiem, budyń, biszkopt, rodzinne przepisy kózek…). Składniki można też tanio sprzedać
  u Henia; kłębki wełny przydadzą się w pralni do cerowania.
- **Zagroda wymaga Kuchni** (pokoju w domu) — bez kuchni składniki nie miałyby sensu.
- **Zapis:** nowe pole `areas.zagroda` (jak inne miejsca uprawy) i `levels.zagroda`; reguły Firestore bez zmian.

## 1. Prośba (dosłownie)

> Po wypchnięciu kuźni na main przygotuj kolejny szkic Analizy.
> Chcę mieć "Zagrodę" na farmie jako upgrade, ale zamiast krów, owiec, świń itd będą rośliny z głowami zwierząt.
> Przykładowo mogę zasadzić roślinę-świnkę i zbiorę z niej boczek. Z rośliny-krówki zbiorę mleko. Te rośliny nie
> podlegają zasadzie zmiany w kozie odmiany. Materiały z roślin-zwierząt będą używane do gotowania.

> (2026-12-14) Zamień szkice Analiz 10 i 11 w pełne analizy […] Potem realizuj etap po etapie według swoich
> rekomendacji — nie czekaj na moje odpowiedzi.

## 2. Co już jest i z czym się łączy

| Co jest w grze | Jak się przyda |
|---|---|
| **Miejsca uprawy** (`AREAS`: pole, ogród, szklarnia, palmiarnia, akwarium-staw, dom) — siatka kafelków, flagi (pory roku, deszcz, motyka, podlewanie), rośliny wielokrotne (`regrow`), jakość plonów | Zagroda to nowe miejsce `zagroda` na tej samej zasadzie — sadzenie, podlewanie, zbiór, jakość działają jak dziś |
| **Akwarium-staw** w szklarni (4 miejsca, zawsze mokro; humbakowiec, lilia humbaczka) | tu rośnie Kaczeńczyk |
| **Kozie odmiany** (`SURPRISES` przy sadzeniu) | rośliny-zwierzątka są z nich wyłączone (test pilnuje) |
| **Stolarnia Bartka** — rozbudowy z kosztem w Dziupakach i plonach, gotowe rano | trzy poziomy Zagrody |
| **Koza Klementyna** — nasiona i sadzonki w Kozim Sklepiku | sadzonki roślin-zwierzątek |
| **Kuchnia** (Analiza 10, KU1–KU5) — przepisy, jakość dania ze średniej jakości składników, Koszyk na drogę | 13 przepisów z Zagrody, dania z dwoma efektami |
| **Przyjaźnie** — prezenty, ulubione, nagrody za 4 kwiatki „z zaległością” | rodzinne przepisy kózek za 4 kwiatki, produkty Zagrody i dania jako prezenty |
| **Pralnia** (Analiza 10, PR4) — cerowanie | kłębki wełny z Wełnianki |
| **Szkodniki** (gołębie, dziki, kret…) i **zima** (pole śpi) | Zagroda jest ogrodzona — bez szkodników; zimą śpi, dopóki nie ma ciepłej wiaty |
| **Sowia Akademia, Rekordy, Zielnik** (osiągnięcie za różne gatunki) | zadanie dnia, 2 osiągnięcia, wiersz Rekordów; roślinki liczą się do Zielnika |

## 3. Rośliny-zwierzątka

| id | Roślina | Wygląd | Gdzie | Pierwszy plon | Potem co | Plon (sztuk) | Sadzonka | Cena składnika u Henia |
|---|---|---|---|---|---|---|---|---|
| `krowka` | **Mlecz-krówka** | łodyga z liśćmi, na czubku główka krówki w łaty z dzwoneczkiem, białe płatki-uszy, kwiatowy kubeczek | Zagroda | 7 dni | 2 dni | 1 **Mleko** | 400 | 45 |
| `kurka` | **Kurkowy krzaczek** | krzaczek z czerwonym grzebykiem i dzióbkiem, gniazdko z liści | Zagroda | 5 dni | 2 dni | 2 **Jajka** | 350 | 20 |
| `swinka` | **Boczkowiec** | różowa główka z ryjkiem, kręcony wąs-ogonek, liście w paski, strąk-plasterek | Zagroda | 9 dni | 4 dni | 1 **Boczek** | 600 | 90 |
| `owieczka` | **Wełnianka-owieczka** | puchata biała kula-kwiat z główką owieczki | Zagroda | 8 dni | 3 dni | 1 **Serek owczy** (+35% szans na **Kłębek wełny**) | 500 | 60 (wełna 35) |
| `kaczuszka` | **Kaczeńczyk** | żółta główka kaczuszki na liściu lilii | akwarium-staw w szklarni | 6 dni | 2 dni | 1 **Kacze jajo** | 450 | 35 |

- Sadzonki u **Klementyny** (Kozi Sklepik, nowa grupa „Do Zagrody”) — gdy Zagroda stoi (Kaczeńczyk — gdy stoi też
  akwarium-staw). Zniżka przyjaciela działa.
- Roślinka po zbiorze **zasypia** (zamknięte oczka, „Zzz”) i znów daje plon za kilka dni — jak rośliny wielokrotne;
  rośnie, dopóki Sówka jej nie wykopie (motyka nie działa w Zagrodzie, roślinkę usuwa się jak w szklarni — z potwierdzeniem).
- **Bez kozich odmian:** przy sadzeniu nie losuje się `SURPRISES` (pole `noSurprise` w katalogu; test sprawdza każdą
  roślinkę). Koza Bogna ani kózki nie „podmieniają” roślinek.
- **Zielnik:** roślinki liczą się do gatunków (101 w katalogu zamiast 96); progi Zielnika (30/60/90) bez zmian.
- **Ulubione:** Mleko — Ola, Jajka — Bartek, Boczek — Bogna, Serek — Klementyna, Kacze jajo — Henio (prezenty).

## 4. Jak działa Zagroda

### 4.1. Budowa — trzy poziomy (Stolarnia Bartka)

| Poziom | Co jest | Miejsca | Koszt | Warunek |
|---|---|---|---|---|
| 1 | płotek, furtka, tabliczka „Zagroda” | 4 (2 × 2) | 5 000 Dziupaków + 20 dowolnych warzyw | pokój Kuchnia w domu |
| 2 | **korytko** — roślinki są podlane same co rano | 8 (4 × 2) | 14 000 + 20 dowolnych kwiatów | poziom 1 |
| 3 | **ciepła wiata** — roślinki rosną także zimą | 12 (6 × 2) | 30 000 + 20 egzotycznych | poziom 2 |

Gotowe następnego ranka (jak inne rozbudowy). Przed budową w tym miejscu stoi tabliczka **„Tu będzie zagroda”**
(stuknięcie — co trzeba i gdzie). Zniżka przyjaciela u Bartka działa.

### 4.2. Opieka

1. **Podlewanie** — jak na polu (konewka, zraszacz; deszcz podlewa — Zagroda jest pod gołym niebem). Od poziomu 2
   korytko podlewa wszystko rano.
2. **Pogłaskanie** — stuknięcie roślinki raz dziennie (Sówka ją przytula, serduszko nad główką, cichy dźwięk).
   **Nieobowiązkowe**: roślinka rośnie i bez tego, ale pogłaskana częściej daje lepszy składnik.
3. **Jakość składnika** (jak plony; bez nawozu i pszczół — to roślinki-zwierzątka):

| Opieka od ostatniego zbioru | ★★ (srebro) | ★★★ (złoto) |
|---|---|---|
| podlewana, nigdy niepogłaskana | 10% | 2% |
| podlewana i pogłaskana każdego dnia | 30% | 10% |
| pomiędzy | proporcjonalnie do pogłaskanych dni | |

4. **Zbiór** — znaczek plonu nad główką (kubek mleka, jajko, plasterek boczku, serek, kacze jajo); stuknięcie albo
   sierp. Składnik trafia do plecaka (grupa **„Do kuchni”**, razem z mąką i cukrem), gdy pełny — do skrzyni.
5. **Szkodniki** — nie wchodzą do Zagrody (płotek; gołębie boją się krówki). **Zima** — bez ciepłej wiaty roślinki
   **śpią** (nie rosną i nie dają plonu, ale nie więdną); od poziomu 3 rosną cały rok.
6. Bez lisa i bez innych gości w Zagrodzie (decyzja 7) — Zagroda ma być spokojna.

### 4.3. Gdzie na farmie

- **Prawy dolny róg farmy** (dziś trawa i kilka drzewek): płotek ok. kolumn 18–25 i rzędów 17–21; miejsca na
  roślinki w dwóch rzędach (poziom 1 — 2 kolumny, poziom 2 — 4, poziom 3 — 6), korytko pod nimi, wiata nad nimi. Trzy
  drzewka w tym miejscu przesuną się obok (dekoracja, nic nie ginie). Zagroda jest widoczna po wyjściu z domu, a dom,
  pole i droga do Sowiogrodu zostają, gdzie są.
- Kaczeńczyk — w akwarium-stawie w szklarni (4 miejsca, razem z humbakowcem i lilią humbaczką).

### 4.4. Sprzedaż i zamówienia

- Składniki z Zagrody **można sprzedać** u Henia na targu (nowa grupa „Z Zagrody”) i w skrzynce — **po niskiej cenie**
  (tabela w rozdz. 3; bez hitu dnia i wahań, cena × jakość). Zagroda ma się opłacać przez kuchnię, nie zamiast pola:
  Mlecz-krówka daje ok. 22 Dziupaków dziennie z miejsca — mniej niż dobre warzywo na polu.
- „Sprzedaj wszystkie plony” **nie sprzedaje** składników z Zagrody (zostają na gotowanie).
- Zamówienia na tablicy nie proszą o składniki z Zagrody (ewentualnie później o dania z nich — KU5).

## 5. Powiązania

- **Kuchnia:** 13 przepisów (rozdz. 6), Koszyk na drogę — dania z dwoma efektami.
- **Pralnia:** kłębek wełny do cerowania (zamiennie z nićmi z Gniazdka); bez pralni — tylko na sprzedaż i prezent.
- **Przyjaźnie:** ulubione składniki i dania; kózki za 4 kwiatki przysyłają **rodzinne przepisy** (nagroda „z zaległością”
  — kto ma już 4 kwiatki, dostaje list rano, gdy stoi Zagroda).
- **Sowie Drzewko / kopalnia:** bez zmian (dania z Zagrody działają przez Koszyk na drogę).
- **Wypluffki:** nic w tym etapie (decyzja 6). Później, jeśli zechcesz, najwyżej wygląd (kokardki, malowany płotek).

## 6. Przepisy z Zagrody (13)

Każde danie z Zagrody ma **dwa efekty** z tabeli Koszyka na drogę ([Analiza 10, rozdz. 4.6](ANALIZA_10_Farma_Pralnia_i_kuchnia.md#46-koszyk-na-drogę--bonusy-w-kopalni)).
Cena dania u Henia ≈ 1,3 × wartość składników.

| id | Danie | Składniki | Skąd (cena przepisu) | Efekty |
|---|---|---|---|---|
| `nalesniki` | Naleśniki | 1 mleko, 2 jajka, 1 mąka | Klementyna (600) | serduszko + szybkość |
| `pierogiZSerem` | Pierogi z serem | 1 serek owczy, 2 mąki, 1 cebula | Klementyna (800) | serduszko + łupy |
| `jajecznicaZBoczkiem` | Jajecznica z boczkiem | 3 jajka, 1 boczek | Bartek (700) | siła + serduszko |
| `zapiekankaZSerem` | Zapiekanka z serem | 1 serek owczy, 2 ziemniaki, 1 boczek — piekarnik | Bartek (900) | siła + bogata żyła |
| `budynWaniliowy` | Budyń waniliowy | 2 mleka, 1 wanilia, 1 cukier | Ola (800) | odnowienie + odpoczynek |
| `biszkoptKaczy` | Kaczy biszkopt | 2 kacze jaja, 1 mąka, 1 cukier — piekarnik | Ola (1000) | skrzynki + szybkość |
| `kakaoNaDobranoc` | Kakao na dobranoc | 1 mleko, 1 kakao, 1 cukier | Flora (700) | odpoczynek + odnowienie |
| `kanapkiGornika` | Kanapki górnika | 1 boczek, 1 mąka, 1 serek owczy | Bogna (900) | bogata żyła + serduszko |
| `skocznePlacuszki` | Skoczne placuszki | 2 jajka, 1 mąka, 1 słoik miodu | Kózka Sprężynka (4 kwiatki) | szybkość + odnowienie |
| `tarczowaTarta` | Tarczowa tarta | 2 jajka, 1 serek owczy, 2 szpinaki — piekarnik | Kózka Tarcza (4 kwiatki) | serduszko + odpoczynek |
| `magnesoweMuffinki` | Magnesowe muffinki | 1 jajko, 1 mąka, 3 borówki, 1 cukier — piekarnik | Kózka Magnes (4 kwiatki) | skrzynki + łupy |
| `turboKoktajl` | Turbo-koktajl | 1 mleko, 2 truskawki, 1 słoik miodu | Kózka Turbo (4 kwiatki) | szybkość + siła |
| `podwojnyOmlet` | Podwójny omlet | 2 jajka, 1 kacze jajo, 1 papryka | Kózka Podwajaczka (4 kwiatki) | bogata żyła + łupy |

Ulubione dania kózek: Sprężynka — skoczne placuszki, Tarcza — tarczowa tarta, Magnes — magnesowe muffinki, Turbo —
turbo-koktajl, Podwajaczka — podwójny omlet.

## 7. Zapis w stanie Farmy

```js
{
  areas: {
    zagroda: { tiles: [ { plant: "krowka", age: 5, watered: true, pet: 41 /* dzień pogłaskania */,
                          petDays: 4, careDays: 5, ready: false, … } ] },   // jak inne miejsca uprawy
    staw: { … "kaczuszka" … },
  },
  levels: { …, zagroda: 2 },
  bag: { "plon:krowka:2": 3, "plon:kurka": 8, "welna": 2 },          // składniki jak plony (z jakością), wełna osobno
  stats: { …, zagroda: 57 },                                          // zebrane składniki (Rekordy, Akademia)
}
```

- `loadState`: brak `areas.zagroda` → pusta siatka według poziomu; za mało kafelków (stary zapis) → dopisane; zła
  roślina w Zagrodzie (nie z Zagrody) → wraca do plecaka jako sadzonka (nic nie ginie). `pet`, `petDays`, `careDays`
  — liczby z granicami.
- Składniki to klucze `plon:<id>` z kategorią `zagroda` — działa jakość i „najlepsze najpierw”, ale wybory
  „dowolne warzywo/kwiat/owoc” ich nie łapią, a „Sprzedaj wszystkie plony” je pomija.
- Reguły Firestore bez zmian.

## 8. Interfejs na telefon

- **Zagroda na farmie** jak inne miejsca uprawy: stuknięcie pustego miejsca z sadzonką w ręku — sadzi; roślinki —
  podlewa (konewka w ręku), głaszcze (pusta ręka / „dłoń” — nowe narzędzie nie jest potrzebne: stuknięcie bez
  narzędzia głaszcze, gdy roślinka nie jest gotowa, a zbiera, gdy jest).
- Dymek nad roślinką: serduszko po pogłaskaniu, „Zzz” po zbiorze, znaczek plonu, gdy gotowa.
- **Tabliczka „Zagroda”** przy furtce: arkusz z listą roślinek (ile dni do plonu, pogłaskana dziś?, jakość szans)
  i przyciskiem „Pogłaszcz wszystkie” (tylko gdy Sówka stoi przy Zagrodzie — żeby to była czynność, nie menu).
- Automatyczne narzędzie (`prefs.autoTool`) wybiera konewkę dla niepodlanej roślinki, sierp/dłoń dla gotowej.

## 9. Grafika i dźwięk

- **Od razu w grze** (decyzja 9, jak etap 3 i Analiza 10): Zagroda — 3 poziomy (płotek z furtką, korytko z wodą,
  wiata z daszkiem w paski), tabliczka „Tu będzie zagroda”; 5 roślinek w etapach wzrostu (sadzonka → łodyga → główka
  z zamkniętymi oczkami → otwarte oczka z uśmiechem i znaczkiem plonu → śpiąca po zbiorze), serduszko po pogłaskaniu;
  ikony składników (mleko, jajka, boczek, serek owczy, kacze jajo, kłębek wełny) i 13 dań.
- Styl Farmy: kontur `#3b2f4a`, pastelowe kolory, biały błysk, policzki, wesołe miny.
- Dźwięki: cichy „muu-dzyń” krówki przy zbiorze, „ko-ko” kurki, chrumknięcie, „bee”, „kwa” (krótkie, z
  `scripts/make-audio.mjs`).
- **Atlas grafik** — po części Zagroda (osobny commit).

## 10. Balans (symulator)

- Zagroda nie dodaje dużo pieniędzy: 12 miejsc × ok. 20 Dziupaków dziennie = ok. 240 dziennie na poziomie 3 przy
  sprzedaży surowych składników (przy zarobku farmy 2 000–4 000 dziennie w tym czasie — 6–12%). W kuchni dania
  z Zagrody są warte ok. 1,3 × składników, więc razem z kuchnią Zagroda daje ok. +8–10% (cena 50 000 Dziupaków za trzy
  poziomy zwraca się po ok. 1,5 sezonu).
- W Z4 symulator Farmy (`scripts/farma-symulacja.mjs`, `sim/bot.js`) buduje Zagrodę, sadzi roślinki i gotuje z nich
  (sprawdzenie: brak zablokowanych dni, udział Zagrody 5–12%).
- **Wynik symulatora (Z4, 2026-12-14, 8 farm, 336 dni — `node scripts/farma-symulacja.mjs 336 8 zagroda`):** Zagroda
  w 65.–83. dniu (zaraz po Kuchni), trzeci poziom ok. 150. dnia; brak zablokowanych dni i długów. Przychód z Zagrody
  (składniki na surowo i dania z Zagrody): przy 1. poziomie 0–1%, przy 2.–3. poziomie 1–3%, a przy pełnej Zagrodzie
  **4–8%** zarobku farmy (118–335 Dziupaków dziennie przy 3 600–4 450) — dolna połowa celu 5–12%. Szacunek „zwrot po
  ok. 1,5 sezonu” był za optymistyczny: trzy poziomy i sadzonki (ok. 55 000) zwracają się po ok. 200 dniach, a wczesna
  budowa opóźnia rozbudowę pola (po dwóch latach o 5–19% mniej Dziupaków niż z samą kuchnią). Zgodnie z zasadą
  „Zagroda ma się opłacać przez kuchnię, nie zamiast pola” ceny i koszty zostają bez zmian — Zagroda daje składniki do
  dań z dwoma bonusami, prezenty i osiągnięcia. (Błąd znaleziony przy strojeniu: zapas składników z Zagrody zapychał
  plecak symulatora — teraz, jak gracz, odkłada je do skrzyni.)

## 11. Plan etapów (Z1–Z4)

| Etap | Zakres | Pliki | Testy | Rozmiar |
|---|---|---|---|---|
| **Z1** | **logika Zagrody** (ukryta): miejsce `zagroda` w `AREAS` (bez motyki, deszcz tak, bez szkodników, sen zimą bez wiaty), 5 roślinek w katalogu (`noSurprise`, `product`), Kaczeńczyk w stawie, pogłaskanie i jakość, korytko, kłębek wełny, ulepszenie `zagroda` (3 poziomy, warunek Kuchni), sadzonki u Klementyny, składniki w plecaku i na targu, zapis z normalizacją | `config.js`, `data/plants.js`, `data/items.js`, `data/upgrades.js`, `sim/actions.js`, `sim/day.js`, `sim/bag.js`, `sim/economy.js`, `state.js` | `tests/unit/farma-zagroda.test.mjs`: brak kozich odmian, wzrost i regrow, sen zimą, korytko, pogłaskanie → jakość, wełna, koszty i warunki, sprzedaż (nie w „Sprzedaj wszystkie”), normalizacja | M (2 dni) |
| **Z2** | **Zagroda na farmie:** tabliczka „Tu będzie zagroda”, płotek/korytko/wiata, przesunięte drzewka, rysunki 5 roślinek i składników, sadzonki w sklepie, głaskanie i zbiór stuknięciem, tabliczka z arkuszem, dźwięki | `data/maps.js`, `render/farm.js`, `render/art/zagroda.js` (nowy), `render/items.js`, `main.js`, `ui/sheets.js`, `scripts/make-audio.mjs` | e2e: budowa w Stolarni → rano Zagroda → sadzenie, podlewanie, głaskanie, zbiór; Kaczeńczyk w stawie | M–L (2–3 dni) |
| **Z3** | **przepisy z Zagrody:** 13 przepisów (sklepy, Bogna), rodzinne przepisy kózek za 4 kwiatki (z zaległością), ulubione składniki i dania, kłębek wełny jako prezent | `data/recipes.js`, `data/friends.js`, `sim/friends.js`, `render/art/dishes.js` | jednostkowe: przepisy (dwa efekty), nagrody kózek z zaległością; e2e: ugotuj naleśniki → Koszyk na drogę z dwoma efektami | M (1–2 dni) |
| **Z4** | **Zagroda w Sowim Świecie:** Akademia (zadanie dnia „Pogłaszcz 3 roślinki”, osiągnięcia **Zagroda w komplecie** — wszystkie 5 roślinek zebrane, **Sto jajek**), Rekordy, „Jak grać?”, README; symulator z Zagrodą | `shared/meta/academy.js`, `shared/meta/achievement-icons.js`, `shared/menu/owl-tab.js`, `shared/meta/guides-data.js`, `state.js` (`summaryOf`), `sim/bot.js`, `scripts/farma-symulacja.mjs`, główne `docs/` | `farma-akademia`, e2e „Jak grać?”, symulator | S–M (1–2 dni) |
| — | **Atlas grafik Zagrody** (osobny commit) | `Uzyte_Grafiki/` | testy atlasu | S |

**Razem ok. 6–9 dni.** Każdy etap: testy → dokumentacja Farmy (i główna, gdy trzeba) → pełny `npm test` → `main` →
CI. Przed Z2 Zagroda nie jest widoczna (Z1 to sama logika), więc nie potrzeba napisu „Wkrótce otwarcie”.

## 12. Decyzje (przyjęte według rekomendacji — zmienisz którąś, poprawię)

**Twoja decyzja (2026-12-21): „Wszystkie zostają”** — po przeglądzie wszystkich decyzji etapu 4 (Analiza 10 — 16,
Analiza 11 — 10) żadna się nie zmienia; tak działa gra (punkt 6.7 w `STAN_PRAC.md` zamknięty).

| # | Pytanie (ze szkicu) | Rekomendacja — tak budujemy | Decyzja |
|---|---|---|---|
| 1 | Zagroda razem z kuchnią czy osobno? | **Osobna część etapu 4, zaraz po Kuchni**, przed Pralnią | ✅ zostaje (2026-12-21) |
| 2 | Lista roślinek | **krówka, kurka, świnka, owieczka + kaczuszka w stawie** (bez indyczki i pszczółki — miód już jest u Bazylego) | ✅ zostaje (2026-12-21) |
| 3 | Czy głaskanie jest potrzebne? | **Nieobowiązkowe** — daje tylko lepszą jakość; „Pogłaszcz wszystkie” przy tabliczce | ✅ zostaje (2026-12-21) |
| 4 | Sprzedaż składników | **Tak, tanio** u Henia i w skrzynce; bez hitu dnia, nie w „Sprzedaj wszystkie plony” | ✅ zostaje (2026-12-21) |
| 5 | Gdzie na farmie | **Prawy dolny róg** (trawa z drzewkami; farma nie rośnie, dom, pole i droga zostają, gdzie są) | ✅ zostaje (2026-12-21) |
| 6 | Wypluffki | **Nic w etapie 4** (bez „Złotej kurki”); później najwyżej wygląd | ✅ zostaje (2026-12-21) |
| 7 | Lis po jajka | **Bez lisa** — Zagroda spokojna i ogrodzona | ✅ zostaje (2026-12-21) |
| 8 | Nazwy | **Mlecz-krówka, Kurkowy krzaczek, Boczkowiec, Wełnianka-owieczka, Kaczeńczyk** | ✅ zostaje (2026-12-21) |
| 9 | Grafika | **Od razu w grze** (bez obrazka do akceptacji), poprawki po Twoich testach | ✅ zostaje (2026-12-21) |
| 10 | Warunek budowy | **Pokój Kuchnia w domu** (Zagroda daje składniki do kuchni) | ✅ zostaje (2026-12-21) |
