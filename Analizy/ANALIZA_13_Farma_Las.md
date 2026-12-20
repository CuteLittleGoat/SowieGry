# Analiza 13 — Sowia Farma: Las za farmą

> Data: 2026-12-20 · Status: **plan zatwierdzony** (2026-12-20: „Zgoda na rekomendacje” — decyzje w rozdz. 8,
> `UWAGI_WLASCICIELA.md` — N15); w grze jeszcze nic nie zmieniałem · Gra: Sowia Farma · Polecenie: N13, punkt 8
> („Po audycie kodu zrób nową analizę jak wykorzystać te miejsce.”), `STAN_PRAC.md`, punkt 6.4 · Wcześniejsze
> analizy: [Analiza 9](ANALIZA_9_Farma_etap_2_Kopalnia_i_przyjaznie.md) (kopalnia i wyprawy, w tym Ciemny Las),
> [Analiza 12](ANALIZA_12_Farma_nowe_rosliny_i_rozbudowa.md).

---

## 0. Skrót

- **Las za farmą to spokojne, codzienne miejsce bez walki** — na kilka minut dziennie, jak spacer po farmie. Walka
  zostaje na wyprawach (Stara kopalnia, Ciemny Las, Górska Grota, Lochy). Las za farmą i wyprawa „Ciemny Las” to dwa
  różne miejsca: pierwsze jest tuż za płotem i jest przytulne, drugie jest głęboko w puszczy i jest przygodą.
- **Brama w płocie prowadzi do Lasu**, a wejście do starej kopalni Wujka Romana stoi na pierwszej polanie, zaraz przy
  bramie (tak, jak opowiada gra: „kopalnia za bramą w Lesie”). Wyprawa w toku — brama prowadzi od razu na jej poziom,
  jak dziś.
- **Co się robi w Lesie:**
  1. **Runo leśne** — codziennie nowe grzyby, jagody, orzechy, szyszki i zioła, inne w każdej porze roku (po deszczu
     więcej grzybów);
  2. **Chochliki Pracu Pracu** — małe psotniki ze świata pracy (maile, telefony, dymki „masz chwilkę?”) przyklejają
     karteczki do grzybów i zastawiają ścieżki stosami zaległych maili; Sówka przegania je huknięciem (jak gołębie,
     bez walki) i odzyskuje kolejne polany;
  3. **Dziczy zakątek** — dom rodzinki dzików z farmy: nakarmione żołędziami szukają trufli, a tej nocy nie ryją
     grządek;
  4. **Ćmia latarenka** — wieczorem Sówka wiesza latarenkę, w nocy zlatują się ćmy, rano Sówka je liczy i wypuszcza
     (album 12 ciem — spokojnych, nie tych zadziornych z kopalni);
  5. **Zabłąkana kózka** — raz na porę roku jedna z kózek Sowiogrodu gubi się w Lesie; słychać dzwoneczek.
- **W reszcie gry:** 5 leśnych przepisów w Kuchni, nowe ulubione prezenty, Kwiaciarnia Flory skupuje runo, zadania
  dnia i osiągnięcia Akademii, 15. karta „Jak grać?”, sprawdzenie zarobku symulatorem (Las ma dawać mało — ok. 5–8%
  zarobku farmy, mniej niż Kuchnia).
- **Etapy:** L1 logika (niewidoczna) → L2 scena Lasu i runo → L3 chochliki → L4 dziki i zabłąkana kózka → L5 ćmy →
  L6 Las w reszcie gry → **atlas grafik na końcu** (osobny commit).

## 1. Prośby (dosłownie)

> N13, punkt 8 (2026-12-15): „Po audycie kodu zrób nową analizę jak wykorzystać te miejsce.”

Pomysły zapisane wcześniej (dawna Analiza 8, rozdz. 10.5 — w historii repozytorium, commit `3b0b010`): Las za farmą
jako dom dzików i „obszar przygód, np. przeganianie **chochlików Pracu Pracu** (znani „wrogowie” z innych gier —
pasują stylem), zbieranie grzybów, ewentualnie walka”; ćmy „nocą w Lesie za farmą, zwabione latarenkami”; „Obroń
kozę przed pająkami”.

Co z tych pomysłów już jest w grze: walka z ćmami i „Obroń kózkę przed pająkami” są na wyprawach (od etapów K4–K5),
a grzyby leśne zbiera się w wyprawie „Ciemny Las” (K5b). Ta analiza bierze z listy to, czego jeszcze nie ma:
chochliki, grzybobranie na co dzień, dom dzików i ćmy przy latarence — wszystko w przytulnej wersji.

## 2. Co już jest (stan z 2026-12-20)

- **Mapa farmy** (`SowiaFarma/data/maps.js`, 26 × 26 kafelków): rzędy 0–2 to las (tylko rysunek — drzewa, świerki,
  grzybki pod lasem; `render/ground.js`, `drawForest`), rząd 3 to płot z bramą (kolumna 9). Sówka nie może wejść
  w las ani na płot.
- **Brama do Lasu prowadzi do kopalni** (od 2026-12-03, N4k): stuknięcie w bramę → Przedsionek (wybór klasy,
  ekwipunek, drogowskaz miejsc wypraw), a gdy wyprawa jest w toku — od razu jej poziom. Przed otwarciem kopalni
  (29. dzień albo Ranga 2) brama mówi: „Kopalnia jest jeszcze zamknięta — Wujek Roman napisze, kiedy można…”.
  Z kopalni Sówka wraca na farmę przed bramę. Komentarze w kodzie wciąż nazywają bramę „zamkniętą furtką na przyszłe
  przygody” — poprawię je w etapie L2.
- **Wyprawa „Ciemny Las”** (`data/mine.js`, `PLACES.las`; od rekordu 10. poziomu w kopalni): walka, krzaki, pniaki,
  świerczki, łupy `las:szyszka`, `las:zoladz`, `las:piorko`, grzyby `grzyb:prawdziwek`, `grzyb:maslak`, `grzyb:kurka`,
  `grzyb:opienka`, boss Królowa Bielinków. Runo sprzedaje się u Flory w Kwiaciarni (3–9 Dziupaków).
- **Dziki** (`sim/pests.js`): rodzinka przychodzi nocą z lasu, gdy płot jest słaby (kamienny murek — nigdy), drzemie
  rano nad ogrodem, Sówka przegania ją huknięciem; czasem zostaje **trufla** (sprzedaż 250 Dziupaków, lubiana przez
  wszystkich). Tryb Przytulny wyłącza szkodniki.
- **Dzikie nasiona** po wietrznej nocy leżą na skraju farmy (`state.forage`) — to jedyne „zbieranie” na farmie.
- **Pora dnia** jest tylko dekoracją: wieczór przychodzi w miarę zrobionych czynności, bez limitu (decyzja z Analizy 8,
  rozdz. 5.1). Nie ma energii ani zegara — w Lesie też nie będzie.
- **Pracu Pracu** w Sowim Świecie to przeszkody ze świata pracy: dymki, telefony i maile, zapowiadane „!” i dzwonkiem
  (`shared/meta/guides-data.js`, karta „Pracu Pracu”). W Farmie jeszcze ich nie ma.
- **Zapis Farmy** to jeden dokument gry `farma` z polem `state` (tekst JSON); reguły Firestore nie sprawdzają jego
  treści, więc Las nie wymaga zmian w `firestore.rules`.

## 3. Las za farmą — projekt

### 3.1. Wejście i mapa

- **Brama** prowadzi do nowej sceny „Las za farmą” (jak wnętrza i Sowiogród). Sówka staje na **Polanie przy bramie**,
  obok wejścia do kopalni (drewniana rama szybu z tabliczką „Stara kopalnia Wujka Romana”). Stuknięcie w wejście →
  Przedsionek, jak dziś. Kopalnia zamknięta → ten sam komunikat co dziś, a wejście jest zabite deskami.
- **Na skróty dla wypraw:** gdy wyprawa jest w toku, brama prowadzi od razu na jej poziom (bez zmian). Z Przedsionka
  i z wyprawy Sówka wraca **na Polanę przy bramie** (to bliżej niż na farmę), a w nagłówku jest przycisk „Na farmę”
  (jak „↑” w kopalni) — jedno stuknięcie i Sówka stoi przed bramą na farmie.
- **Mapa Lasu**: ok. 12 × 24 kafelków (na telefonie w pionie widać szerokość całego lasu, w górę przewija się jak
  farma). Cztery polany od dołu do góry, połączone ścieżką:

| Polana             | Co tam jest                                                                | Kiedy dostępna                                     |
| ------------------ | -------------------------------------------------------------------------- | -------------------------------------------------- |
| Polana przy bramie | wejście do kopalni, tablica Wujka (lista leśnych zadań), 2 miejsca z runem | od otwarcia Lasu                                   |
| Grzybowy zagajnik  | 3–4 miejsca z runem (najwięcej grzybów), omszałe pniaki                    | po przegonieniu chochlików ze ścieżki (rozdz. 3.3) |
| Dziczy zakątek     | legowisko dzików pod korzeniami starego dębu, korytko, 2 miejsca z runem   | jak wyżej, kolejna polana                          |
| Ćmia polanka       | gałąź na latarenkę, strumyk, 2 miejsca z runem (zioła, jagody)             | jak wyżej, ostatnia polana                         |

- **Otwarcie Lasu** (rekomendacja — pytanie 2): **3. dzień gry, list od Wujka Romana.** Propozycja treści: „Kochana
  Sówko! Za bramą jest nie tylko moja stara kopalnia, ale i cały Las. Zalęgły się w nim chochliki Pracu Pracu —
  dzwonią, piszą i pytają „masz chwilkę?”. Ja jestem humbakiem, między drzewami się nie mieszczę, ale Ty masz
  skrzydła i gromkie hu-hu. Przegoń je, a Las Ci się odwdzięczy: grzyby, jagody, orzechy… Ściskam płetwą — Wujek
  Roman”. Gracze, którzy są dalej niż 3. dzień, dostają ten list następnego ranka po aktualizacji.

### 3.2. Runo leśne

- Co rano na odblokowanych polanach pojawia się **6–10 rzeczy** (2–4 na polanę), losowanych według pory roku; po
  deszczowej nocy +2 grzyby, w śnieg — mniej grzybów, więcej szyszek. Stuknięcie → Sówka podlatuje i zbiera do plecaka
  (pełny plecak — komunikat, rzecz zostaje do wieczora). Niezebrane znika rano.
- **Rzeczy:** dzisiejsze `las:szyszka`, `las:zoladz`, `las:piorko`, `grzyb:prawdziwek`, `grzyb:maslak`, `grzyb:kurka`,
  `grzyb:podgrzybek`, `grzyb:opienka` i **nowe** (z rysowanymi ikonkami):

| Pora roku | Nowe rzeczy                         | Dzisiejsze rzeczy                                  |
| --------- | ----------------------------------- | -------------------------------------------------- |
| wiosna    | Czosnek niedźwiedzi, Smardz         | szyszki, piórka                                    |
| lato      | Poziomki, Jagody, Maliny leśne      | kurki, piórka                                      |
| jesień    | Orzechy laskowe, Jeżyny             | prawdziwki, maślaki, podgrzybki, opieńki, żołędzie |
| zima      | Owoce dzikiej róży, Gałązka jemioły | szyszki, piórka                                    |

- Grzyby świecące (Kurka-lampka, Boczniak-świetlik) i rzadkie łupy zostają **tylko na wyprawach** — wyprawa
  „Ciemny Las” nie traci sensu.
- **Ceny** jak dzisiejsze runo: 3–9 Dziupaków u Flory w Kwiaciarni; dokładnie — symulatorem (rozdz. 6).

### 3.3. Chochliki Pracu Pracu

- **Kto to:** pięć rodzajów małych psotników ze świata pracy, w stylu Pracu Pracu z innych gier (kontur #3b2f4a,
  pastele, biały połysk, buźki jak u gołębi i dzików — zabawne, nie straszne):

| Chochlik           | Wygląd                        | Psota                                                                     | Mówi (dymek)            |
| ------------------ | ----------------------------- | ------------------------------------------------------------------------- | ----------------------- |
| Chochlik-Mail      | koperta z łapkami             | przykleja kopertę „PILNE!!!” na grzyb — dopóki jest, grzyba nie zbierzesz | „Re: Re: Fwd: pilne!!!” |
| Chochlik-Telefon   | słuchawka na sprężynce        | dzwoni z krzaka — „drrr!” (tylko dźwięk i dymek)                          | „Masz chwilkę?”         |
| Chochlik-Dymek     | dymek z kropkami „…”          | siada na ścieżce i zasłania przejście na kolejną polanę                   | „Szybkie pytanie…”      |
| Chochlik-Kalendarz | kartka z kalendarza z łapkami | przypina „spotkanie” do pniaka z runem                                    | „Spotkanie o 7:00!”     |
| Chochlik-Tabelka   | kratkowana kartka             | rozkłada tabelkę na jagodach                                              | „Uzupełnij do jutra”    |

- **Przeganianie:** stuknięcie w chochlika — Sówka hucha („Hu-hu! Jestem na urlopie!”), chochlik ucieka z dymkiem
  („Odpiszę jutro…”) i zostawia przyklejoną rzecz do zebrania. Jak gołębie: bez walki, bez serduszek, bez przegranej.
  Narzędzie hu-hu z farmy działa tak samo: jego ulepszenia z Warsztatu (Głośne, Gromkie, Wielkie hu-hu) przeganiają
  chochliki w większym zasięgu, a Tęczowe hu-hu — wszystkie naraz.
- **Odzyskiwanie polan:** ścieżkę na kolejną polanę zastawia **stos zaległych maili** pilnowany przez 3–5 chochlików.
  Przegonienie wszystkich i 3 huknięcia w stos (kartki fruwają jak liście) otwierają polanę na zawsze. Najwyżej jedna
  polana dziennie — cały Las odzyskany po ok. tygodniu gry w Lesie.
- **Potem:** chochliki wracają rzadko — 1–3 dziennie, nie każdego dnia; nigdy nie zabierają rzeczy z plecaka ani
  z farmy (szkoda tylko „do przegonienia”, jak w zasadach przytulnych z Analizy 8, rozdz. 10.1).
- **Tryb Przytulny:** chochlików nie ma, a polany otwierają się same, po jednej dziennie (gracz z Trybem Przytulnym
  niczego nie traci).
- Rekomendacja (pytanie 4): chochliki **tylko w Lesie** — na farmie zostają gołębie i dziki.

### 3.4. Dziczy zakątek

- Pod korzeniami starego dębu mieszka rodzinka dzików z farmy (mama i warchlaki — te same rysunki). W dzień śpią
  (stuknięcie — „Chrrr…” i serduszko nad warchlakiem).
- **Korytko:** Sówka może wsypać **3 żołędzie** (raz dziennie). Następnego ranka:
  - z szansą ok. 1 na 3 w zakątku leży **trufla** (najpóźniej przy co 4. karmieniu — licznik pecha jak przy bossach;
    najwyżej jedna dziennie);
  - **tej nocy dziki nie przyjdą na farmę** (odliczanie do ich wizyty przesuwa się o jeden dzień) — gracz ze słabym
    płotem ma sposób na dziki bez huczenia; z kamiennym murkiem karmienie daje tylko trufle.
- Żołędzie są w runie jesienią i z wypraw do Ciemnego Lasu (zapas w plecaku i skrzyni).

### 3.5. Ćmia latarenka

- Na Ćmiej polance wisi gałąź. Sówka wiesza na niej **latarenkę** (raz dziennie, stuknięcie). W nocy zlatują się
  ćmy, a rano Sówka **liczy je i wypuszcza** (tak naprawdę robią przyrodnicy) — krótkie okienko „W nocy przyleciały:
  …” z rysunkami. Nic nie ginie i nikt nie walczy: „Te ćmy są z Lasu — spokojne. Zadziorne mieszkają w kopalni.”
- **Album ciem** — 12 rodzajów (wymyślonych, z żartem w opisie), niektóre tylko w jednej porze roku albo w mgłę,
  deszcz, śnieg czy po festynie, np.: Ćma Kocykowa („przylatuje, gdy jest zimno, i otula latarenkę”), Ćma
  Piżamowa (w paski, „najchętniej spałaby do południa”), Ćma Herbaciana („pachnie lipą”), Ćma Mgiełka (tylko w mgłę),
  Ćma Śnieżynka (zima), Ćma Festynowa (noc po festynie, w konfetti), Ćma Poduszkowa, Ćma Kawowa („przylatuje tylko
  do tych, którzy wstają za wcześnie”), Ćma Lawendowa, Ćma Kropeczka, Ćma Brokatowa, Ćma Księżycowa Mała („daleka
  kuzynka bossa z kopalni — ale grzeczna”).
- Za każdy nowy rodzaj — mała nagroda (Dziupaki i wpis do albumu); za cały album — ozdoba do chatki „Lampka
  z ćmami” (rysunek, Przytulność jak inne ozdoby). Album otwiera się z latarenki i z plecaka.

### 3.6. Zabłąkana kózka

- Raz na porę roku (nie w festyn) rano Klementyna pisze: „Sprężynka znowu poszła na grzyby i nie wróciła!” (jedna
  z pięciu kózek-przyjaciółek: Sprężynka, Tarcza, Magnes, Turbo, Podwajaczka).
- W Lesie słychać **dzwoneczek**, a jeden z krzaków się trzęsie; Sówka sprawdza krzaki (3–4 stuknięcia, przy
  właściwym — „Meee!”). Kózka wraca do Sowiogrodu, a Sówka dostaje **2 płatki przyjaźni** z kózką i z Klementyną
  i drobny prezent (rzecz, którą kózka lubi).
- Jeśli Sówka nie zdąży tego dnia — kózka wraca sama wieczorem („Znalazła drogę po zapachu kalafiora”), bez kary.

### 3.7. Las w reszcie gry

- **Kuchnia:** 5 nowych przepisów (do strojenia): Jagodzianki (jagody, mąka, cukier), Konfitura z poziomek
  (poziomki, cukier), Pesto z czosnku niedźwiedziego, Ciasteczka orzechowe (orzechy, mąka, miód), Herbatka z dzikiej
  róży — każdy z bonusem do Koszyka na drogę jak dzisiejsze dania. Przepisy: list Wujka po odzyskaniu polan, kram
  wędrownego gościa, Klementyna.
- **Prezenty:** nowe rzeczy w ulubionych kilku osób (np. Flora — jemioła, Pola — maliny, Bartek — orzechy).
- **Sowia Akademia:** zadanie dnia „Zbierz 8 rzeczy w Lesie za farmą”, osiągnięcia „Leśna zbieraczka” (300 rzeczy
  z runa), „Cisza w Lesie” (przegoń 100 chochlików) i „Album ciem” (wszystkie 12) — z rysowanymi ikonkami SVG.
- **Rekordy** Farmy: zebrane runo, przegonione chochliki, ćmy w albumie, znalezione trufle.
- **„Jak grać?”:** 15. karta „Las za farmą”.
- **Mapa Farmy** (drogowskaz): nowe miejsce „Las za farmą”.

## 4. Zapis („nic nie ginie”)

- Nowe pole w stanie Farmy, **tylko dopisane**: `state.las = { version: 1, open, glades, spots, imps, pile, boars:
{ fedDay, pity }, lantern: { hungDay }, moths: { [id]: liczba }, lostGoat, stats: { foraged, imps, truffles } }`.
- Stary zapis bez `las` wczytuje się z wartościami domyślnymi (Las zamknięty do listu, polany zamknięte, album
  pusty); nic nie jest usuwane ani przemianowywane. Nowe rzeczy (`las:jagody`…) trafiają na koniec katalogu — stare
  identyfikatory zostają na zawsze.
- Wyprawa w toku i Przedsionek działają jak dziś; zmienia się tylko scena, na którą prowadzi brama, i miejsce
  powrotu. Jeśli w którymś etapie coś mogłoby zepsuć zapis gracza, Las zostaje za tabliczką „wkrótce otwarcie”
  (bez dopisywania tej tabliczki do atlasu), a brama prowadzi do kopalni jak dziś.
- Bez zmian w `firestore.rules` (treść zapisu Farmy nie jest sprawdzana przez reguły).

## 5. Interfejs na telefonie

- Scena Lasu tymi samymi gestami co farma: stuknięcie — lot i czynność, przeciąganie — przelot ścieżką. Wszystkie
  rzeczy, chochliki i krzaki mają co najmniej 44 px do stuknięcia.
- Nagłówek: „Las za farmą”, przycisk „Na farmę”; pasek narzędzi jak na farmie (plecak, mapa, menu).
- Okienka: „W nocy przyleciały…” (rano, po latarence), Album ciem, tablica Wujka z leśnymi zadaniami — w tym samym
  stylu co okna Farmy (`ui/sheets.js`). Komunikaty o chochlikach i znaleziskach — także w polu dla czytnika ekranu.
- Dźwięki: dzwonek telefonu chochlika (cichy), szelest kartek przy stosie maili, „Meee!” kózki — z dzisiejszych
  dźwięków, bez nowych plików, jeśli się da.

## 6. Balans i symulator

- Cel: Las daje **ok. 5–8% dziennego zarobku farmy** (dla porównania: Kuchnia +5–7%, Pralnia 15–25%), z czego trufle
  najwyżej połowę. Dzięki temu Las jest miłym dodatkiem na początek dnia, a nie obowiązkiem.
- Nowy tryb symulatora ekonomii `las` (`scripts/`): runo według pór roku i pogody, karmienie dzików, trufle z licznikiem
  pecha, sprzedaż u Flory, dania leśne. Ceny i liczby z rozdz. 3 ustawię według wyników (w dokumentacji tabela
  „przed / po”).

## 7. Etapy

Każdy etap: kod → testy (jednostkowe + na telefonach w emulatorze Firestore) → `SowiaFarma/docs/Documentation.md`
i `README.md` (po polsku, dla gracza) → pełny `npm test` → `main`. Atlas grafik raz, na końcu (osobny commit).

| Etap   | Zakres                                                                                                    | Pliki                                                                                                              | Testy                                                                                                         |
| ------ | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| **L1** | logika bez widocznych zmian: polany, runo według pór roku, chochliki, stos maili, dziki, latarenka, kózka | `data/forest.js`, `sim/forest.js`, `state.js` (`state.las`), `sim/day.js` (poranek), `data/items.js` (nowe rzeczy) | jednostkowe: losowanie runa, pogoda, odzyskiwanie polan, licznik pecha trufli, ćmy, stary zapis bez `las`     |
| **L2** | scena Lasu, brama → Las, wejście do kopalni na polanie, powrót, „Na farmę”, list Wujka, zbieranie runa    | `data/maps.js` lub `world/forest-scene.js`, `render/forest.js`, `main.js`, `data/letters.js`, `ui/texts.js`        | na telefonach: brama → Las → runo → kopalnia z Lasu → powrót → zapis w emulatorze; wyprawa w toku — na skróty |
| **L3** | chochliki Pracu Pracu: rysunki, huknięcie, stosy maili, odzyskiwanie polan, Tryb Przytulny                | `render/creatures.js`, `sim/forest.js`, `main.js`, `ui/texts.js`                                                   | jednostkowe + na telefonach: przegonienie, polana otwarta, Tryb Przytulny                                     |
| **L4** | Dziczy zakątek (korytko, trufle, noc bez dzików) i zabłąkana kózka                                        | `sim/forest.js`, `sim/pests.js`, `data/letters.js`, `render/forest.js`                                             | jednostkowe: wizyta dzików przesunięta; na telefonach: karmienie, trufla rano, kózka w krzaku                 |
| **L5** | Ćmia latarenka, okienko poranne, Album ciem, Lampka z ćmami                                               | `data/forest.js`, `render/art/` (ćmy), `ui/sheets.js`, `data/items.js`                                             | jednostkowe: ćmy według pory roku i pogody; na telefonach: latarenka → rano album                             |
| **L6** | Las w reszcie gry: przepisy, prezenty, Kwiaciarnia, Akademia, Rekordy, „Jak grać?”, symulator             | `data/recipes.js`, `data/friends.js`, `shared/meta/`, `scripts/`                                                   | pełny zestaw; testy Akademii i „Jak grać?”                                                                    |
| atlas  | wszystkie nowe rysunki (scena, rzeczy, chochliki, ćmy, ikonki) — ostatni, osobny commit                   | `Uzyte_Grafiki/`                                                                                                   | testy atlasu                                                                                                  |

Przed L3 i L5 — obrazek z rysunkami chochlików i ciem do Twojej akceptacji (jak broni w punkcie 6.13).

## 8. Pytania do Ciebie (z moimi rekomendacjami) — rozstrzygnięte 2026-12-20

1. **Czy Las za farmą ma być spokojny, bez walki?** Rekomendacja: **tak** — walka zostaje na wyprawach, a Las jest
   na spokojny początek dnia.
2. **Kiedy otwiera się Las?** A) **3. dzień gry, list od Wujka Romana** (rekomendacja — początek gry dostaje coś
   nowego, zanim otworzy się kopalnia); B) od razu, od 1. dnia; C) razem z kopalnią (29. dzień albo Ranga 2).
3. **Brama i kopalnia:** A) **brama prowadzi do Lasu, a wejście do kopalni stoi na pierwszej polanie** (rekomendacja;
   o jedno stuknięcie więcej przed wyprawą, wyprawa w toku — na skróty jak dziś, powrót z przyciskiem „Na farmę”);
   B) brama zostaje do kopalni, a do Lasu prowadzi nowa furtka w płocie.
4. **Chochliki Pracu Pracu** — A) **tylko w Lesie** (rekomendacja); B) czasem też na farmie (jak gołębie).
5. **Dziki:** karmienie żołędziami — A) **trufle i tej nocy dziki nie ryją** (rekomendacja); B) tylko trufle.
6. **Ćmy przy latarence i Album ciem (12 ciem):** **tak** (rekomendacja) / nie.
7. **Zabłąkana kózka raz na porę roku:** **tak** (rekomendacja) / nie.
8. **Leśne przepisy w Kuchni (5):** **tak** (rekomendacja) / nie albo inne.

**Twoja decyzja (2026-12-20): „Zgoda na rekomendacje”** — wszystkie osiem pytań rozstrzygniętych według
rekomendacji (wytłuszczone odpowiedzi wyżej; w `UWAGI_WLASCICIELA.md` — N15). Las robię w kolejności zadań
z `STAN_PRAC.md`, punkt 6.14 (czwarte zadanie, po kopii zapasowej, broniach premium i klasie premium), etap po
etapie od L1.
