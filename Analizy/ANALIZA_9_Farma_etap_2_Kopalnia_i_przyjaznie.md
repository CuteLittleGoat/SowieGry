# Analiza 9 — Sowia Farma: etap 2 — Kopalnia (walka, klasy, ekwipunek); etap 3 — przyjaźnie i prezenty

> Data: 2026-12-02 · Podstawa: prośby właściciela z 2026-12-02 (dosłownie w [rozdziale 1](#1-prośby-dosłownie)) i wcześniejsze
> decyzje o walce zapisane w [Analizie 8, rozdz. 10.5](ANALIZA_8_Nowa_gra_Sowia_Farma.md#105-furtka-na-przyszłą-walkę-bez-walki-w-pierwszej-wersji)
> (przeciwnicy to ćmy, poziom „Obroń kózkę przed pająkami”, „Packa na muchy” i mikstury HP za Wypluffki, pauza zatrzymuje
> świat) · Kod na `main` po etapach F1–F9 i W8 (Sowia Farma w SowieGry, zapis w chmurze, zapasy Sowiego Banku) ·
> **Kolejność (decyzja z 2026-12-02: „mechanikę przyjaźni zrobimy potem (etap 3). Teraz walka.”): etap 2 — kopalnia
> i walka (rozdz. 3–9), etap 3 — przyjaźnie i prezenty (rozdz. 10, projekt zapisany na później)** · **Założenie
> kopalni: tryb w stylu gier rogue-lite; w przyszłości drzewko rozwoju Sówki z punktami z przyjaźni (decyzja
> z 2026-12-02, rozdz. 3.6 i 10.6)** ·
> Status: **zaakceptowany 2026-12-02** („Zgadzam się ze wszystkimi Twoimi rekomendacjami. Zacznij pracę nad wdrożeniem
> etapu z walkami w kopalni.”) — **wdrażanie etapu 2 rozpoczęte (K1)**; wcześniej projekt bez zmian w kodzie
> (polecenie z 2026-12-02: „Przygotuj tylko dokumentacje - nie zmieniaj nic w kodzie gry.”) · Zasady pracy bez zmian: [`ANALIZA_3`, rozdz. 8.1](ANALIZA_3_Plan_prac.md);
> „nic nie ginie”: [`ANALIZA_4`, rozdz. 2](ANALIZA_4_Uwagi_z_testow_poprawki_i_rozbudowa.md); płynność:
> [`ANALIZA_6`](ANALIZA_6_Wydajnosc_lagi.md); Wypluffki — „Parodia, ale bez natręctwa” i lista „czego nie sprzedajemy”:
> [`ANALIZA_7b`, rozdz. 10–11](ANALIZA_7b_Mikroplatnosci.md).

Makieta to **rysunek poglądowy**: Sówka i kózka z atlasu Sowiego Świata (te same co w grach), a ćmy, pająki, boss,
kamienie, kryształy, drabina i stroje klas narysowane na nowo — tylko na potrzeby makiety (docelowe grafiki — obrazek do
akceptacji w etapie K2).

![Makieta (rysunek poglądowy): A — Poziom 0 kopalni: wybór klasy (Sówka od razu w czapce Czarodziejki) i ekwipunek ze Skrzyni górniczej, miecz z Butiku wyszarzony „Tylko dla Wojowniczki”; B — poziom kopalni: ćmy (świecąca ostrzega przed atakiem), gwiazdka z różdżki, kamienie z rudą, kryształy, drabina w dół, pasek walki w strefie kciuka; C — walka z bossem Ćmą Księżycową (Wojowniczka w hełmie, ostrzeżenie przed szarżą); D — „Obroń kózkę przed pająkami” (Poszukiwaczka skarbów w kapeluszu poszukiwacza przygód, z biczem)](ANALIZA_9_kopalnia_makieta.png)

---

## 0. W skrócie (dla właściciela)

- **Kopalnia pod Sowiogrodem** — drugi etap Farmy. Wejście jest na farmie, za bramą w Lesie (dziś zamkniętą: „Wujek
  Roman prosił, żeby na razie tam nie chodzić”). List od wujka otwiera ją po pierwszej porze roku.
- **Wyprawa** zaczyna się zawsze na **poziomie 0** („Przedsionek”): wybór **klasy** i **ekwipunku** ze **Skrzyni
  górniczej** (tam czeka wszystko, co kupisz w mieście albo w Sowim Butiku). Potem **drabina w dół** — każdy poziom ma
  **losowy układ**, a kopalnia **nie ma dna**. Co kilka poziomów zmienia się wygląd (kamienna, kryształowa, grzybowa,
  bursztynowa, lodowa…), a przeciwnicy są coraz silniejsi.
- **W każdej chwili** można **wrócić na powierzchnię** (łupy zostają), ale kolejna wyprawa zaczyna się od poziomu 0.
- **Tryb jak w grach rogue-lite** (decyzja z 2026-12-02, rozdz. 3.6): krótkie wyprawy zawsze od poziomu 0, losowe
  poziomy i wydarzenia, wzmocnienia tylko na jedną wyprawę (propozycja: **„Iskierki wyprawy”** — wybór 1 z 3), a między
  wyprawami zostaje **stały postęp**: łupy, ekwipunek z Kuźni, rekord i — w przyszłości — **drzewko rozwoju Sówki**.
- **Wydarzenia na poziomach:** **boss — Ćma Księżycowa** (szansa na co piątym poziomie), **„Obroń kózkę przed
  pająkami”**, kryształowa komnata, wędrowny kupiec, zgubiona kózka-górniczka, źródełko, skrzynia-zagadka i inne.
- **Trzy klasy:** **Wojowniczka** (więcej serduszek, broń do walki wręcz, tarcze), **Czarodziejka** (większe
  obrażenia, atak z dystansu, mniej serduszek) i **Poszukiwaczka skarbów** (więcej nagród; kapelusz w stylu Indiany
  Jonesa i **bicz** — decyzja z 2026-12-02, rozdz. 6.3). Klasa decyduje o ekwipunku: miecz kupiony za
  Wypluffki nie zadziała u Czarodziejki.
- **Po wyborze klasy zmienia się wygląd Sówki** (decyzja z 2026-12-02): Czarodziejka dostaje czarodziejską czapkę
  z gwiazdką i różdżkę, Wojowniczka — hełm-garnek z piórkiem i tarczę z liścia, Poszukiwaczka — brązowy kapelusz
  poszukiwacza przygód (w stylu Indiany Jonesa), bicz i torbę. Strój widać od razu na poziomie 0 i przez całą
  wyprawę (rozdz. 6.4).
- **Nagrody:** rudy i kryształy (do Kuźni), rzadkie nasiona roślin, które rosną tylko z kopalni, skamieniałości do
  gabloty w domu, ozdoby domu i farmy, skrzynie bossa, Dziupaki. Klasa „nagród” zbiera ich więcej.
- **Walka na telefonie:** stuknięcie ćmy = atak (Sówka podlatuje albo — Czarodziejka — strzela gwiazdką z różdżki),
  przeciągnięcie = ruch i unik, duży przycisk umiejętności i mikstury w strefie kciuka. Wrogowie **nie giną** — zmęczona
  ćma odlatuje w chmurce iskierek. Pauza zatrzymuje wszystko (tak już działa Farma).
- **Muzyka:** kopalnia dostaje **własne melodie** — spokojną do zwiedzania, szybszą do walki i osobną na bossa (zrobię je
  tym samym generatorem co melodie Farmy).
- **Etap 3 (później — decyzja z 2026-12-02) — przyjaźnie i prezenty:** każdy mieszkaniec Sowiogrodu (i kózki) ma **kwiatki przyjaźni 0–10**. Prezent raz dziennie
  (ulubiony — 3 kwiatki, lubiany — 2, zwykły — 1, nielubiany — 0, nigdy na minus), urodziny podwajają. Za kolejne
  kwiatki: listy z podziękowaniem i prezentami, zniżki, specjalne zamówienia, odwiedziny na farmie, a przy 10 —
  wyjątkowa nagroda (np. kózka-pomocnica na farmie). Księga **„Przyjaciele”** pokazuje odkryte ulubione rzeczy i urodziny.
- **Drzewko rozwoju Sówki (w przyszłości — decyzja z 2026-12-02, rozdz. 10.6):** punkty do drzewka pochodzą
  z **przyjaźni z mieszkańcami Sowiogrodu** (propozycja: 1 „listek” za każdy próg 2 / 4 / 6 / 8 / 10 kwiatków); pąki
  drzewka dają stałe, umiarkowane premie w kopalni (serduszka, obrażenia, łupy, pąki klas). Przesadzenie drzewka — za
  darmo.
- **Wypluffki** (zgodnie z wcześniejszymi decyzjami): mikstury HP, „Packa na muchy” (bardzo mocna, kilka uderzeń),
  bronie klasowe na kilka wypraw i rzeczy „tylko wygląd”. Wszystko kupione czeka w Skrzyni górniczej. Zwykły
  ekwipunek — w **Kuźni** w Sowiogrodzie za Dziupaki i rudę.
- **Rozmiar:** etap 2 — kopalnia z walką ok. **25–30 dni pracy** (K1–K9); etap 3 — przyjaźnie ok. **8–10 dni**
  (P1–P3) i drzewko rozwoju ok. **4–5 dni** (P4–P5), później. Pytania w [rozdziale 17](#17-pytania-do-właściciela-prostym-językiem).

---

## 1. Prośby (dosłownie)

**2026-12-02:**

> Dopisz do dokumentacji, że etap walk ma mieć inną muzykę (sam ją zrobisz).
> Dopisz też do dokumentacji, że etap walk wyobrażam sobie jako kopalnie. Sowa wchodzi do kopalni i ma losowo generowany layout jednego poziomu. W nim jest drabina na dół. Sowa schodzi na dół i kolejny poziom itd bez końca.
> Na każdym poziomie może być specjalny event np. walka z bossem Ćmą (np. szansa na co piątym poziomie), ochrona kózki przed pająkami i inne.
> W każdym momencie sowa może wrócić na powierzchnię, ale potem zaczna kopalnie od początku.
> W kopalni mają być jakieś ciekawe nagrody.
> Przy wejści do kopalni sowa zaczyna na poziomie 0. Na tym poziomie wybiera klasę postaci oraz ekwipunek. Ekwipunek ma zależeć od klasy postaci. Jeżeli sowa kupi np. miecz za Wypluffki a wybierze Czarodzieja to nie może użyć tego miecza. Ekwipunek można też kupić w mieście i będzie czekać w kopalni.
> Do wyboru klasy postaci Wojownik (Sowa ma więcej HP), Czarodzej (Sowa zadaje większe obrażenia i ma atak dystansowy), Żyd (Sowa zdobywa więcej nagród) - jest to nawiązanie do South Park.
> Detale co jaka klasa może używać, jakie przedmioty dodać za Wypluffki a jakie do zwykłego sklepu z ekwipunkiem oraz zaprojektowanie UI, żeby było wygodne do tego modułu zostawiam Tobie.
>
> Ponieważ projekt się rozrasta przygotuj może nową analizę dotyczącą drugiego etapu Farmy (czyli kopalnie i walki) oraz mechanika przyjaźni i prezentów dla NPC.

> Przygotuj tylko dokumentacje - nie zmieniaj nic w kodzie gry.

> Dopisz, że po wyborze klasy ma się zmienić wygląd Sówki (np. ma mieć czarodziejską czapkę jako Czarodziej)

> mechanikę przyjaźni zrobimy potem (etap 3). Teraz walka.

> Odnośnie klasy: "Poszukiwaczka skarbów" - dodaj kapelusz w stylu Indiana Jones i bicz jako broń.

> Dopisz do analizy, że założeniem kopalni jest tryb podobny do gier Rouge-lite.
> W przyszłości dodamy jakieś drzewko rozwoju sowy.
> Punkty do drzewka rozwoju będą powiązane z przyjaźnią z NPC z miasteczka.

**Wcześniejsze decyzje o walce** (zapisane w Analizie 8, rozdz. 10.5, i Analizie 7b, rozdz. 10 — tu tylko przypomnienie):

| Data | Decyzja (dosłownie) | Gdzie w tej analizie |
| --- | --- | --- |
| 2026-11-29 | „W przyszłości (drugi etap jak dodamy walkę) w sklepie z mikropłatnościami będą też np misktrury do regeneracji HP.” | rozdz. 7.3 |
| 2026-11-30 | „Zapisz też na przyszłość, że jak dojdzie do projektowania walk to przeciwnikami mają być ćmy.” | rozdz. 4.3 |
| 2026-12-01 | „Dopisz też, że jak będziemy robić etapy z walką to jednym z zadań dla sowy (np. jeden z poziomów) będzie polegać na ochronie kozy przed pająkami.” | rozdz. 5.2 |
| 2026-12-01 | „Dopisz też, że jak będziemy robić etap walk to w sklepie za mikropłatności ma być do kupienia "packa na muchy" (większe obrażenia niż zwykłe bronie), ale ma tylko kilka użyć.” | rozdz. 7.3 |
| 2026-12-01 | „Zrób tak, żeby w menu pauzy nie można było poruszać sową, wykonywać akcji i żeby przyszli NPC (wrogowie) też nie mogli się poruszać.” (wdrożone w F8) | rozdz. 4.6 |
| 2026-11-24 | przyjaźnie z mieszkańcami — drugi etap (Analiza 8, decyzja 14) | rozdz. 10 |

---

## 2. Co już mamy (i co się przyda)

| Co | Gdzie | Do czego w drugim etapie |
| --- | --- | --- |
| **Furtka walki** — stworzenia z opisem zachowania i „odwagą”, akcja Sówki `hoot` z siłą i zasięgiem, lista zdolności, `features.combat = false`, pole `adventure: null` w zapisie | `SowiaFarma/creatures.js`, `state.js` | walka to kolejne akcje i „zdrowie” stworzeń; `adventure` — stan kopalni (rozdz. 11) |
| **Pauza zatrzymuje świat** (Sówka, stworzenia, cząsteczki, kamera, zegar gry) | `SowiaFarma/main.js` (`paused()`, `gameTime`) | wrogowie poruszają się w tym samym kroku świata — pauza zatrzyma ich bez dodatkowej pracy |
| **Sceny na płótnie** z kafelków (farma, dom, szklarnia, ulica), lądowanie tylko na wolnych kafelkach, omijanie przeszkód, kamera | `world/`, `render/world.js`, `data/scenes.js` | poziom kopalni to kolejna scena z tymi samymi zasadami ruchu |
| **Gesty** (stuknięcie, przytrzymanie, przeciąganie), pasek w strefie kciuka, arkusze od dołu | `world/gestures.js`, `ui/` | sterowanie walką i ekran poziomu 0 |
| **Zapasy Sowiego Banku** (zakupy wielokrotne, odbiór przy wejściu, natychmiastowy zapis) | `shared/meta/wypluffki.js`, `SowiaFarma/main.js` (`claimStocks`) — W8 | mikstury, Packa, bronie na wyprawy — ten sam mechanizm, nic nowego w banku |
| **Rysowanie z pamięci** (sprite'y póz, ikony-obrazki, automat płynności) | `render/creatures.js`, `ui/icons.js`, `shared/engine/quality.js` | ćmy, pająki i boss rysowane raz do płócien |
| **Generator muzyki i dźwięków** | `scripts/make-audio.mjs` (motywy `farma`, `farma-dom`, `farma-miasteczko`) | nowe motywy kopalni, walki i bossa (rozdz. 9) |
| **Mieszkańcy z imionami, dymki, Ranga Miasteczka (serduszka za zamówienia)** | `data/npcs.js`, `sim/economy.js`, `render/town.js` | przyjaźnie (rozdz. 10) — osobne „kwiatki”, żeby nie mylić z serduszkami Rangi |
| **Atlas Sowiego Świata**: Sówka w 12 dodatkach i gatunkach, kózki, humbak | `shared/world/` | Sówka w kopalni (strój klasy na wierzchu), kózka w wydarzeniu z pająkami |
| **Sowia Akademia, Galeria, Rekordy, Dziupla** | `shared/meta/academy.js`, `shared/owl-gallery.js`, `shared/menu/owl-tab.js`, `shared/dziupla/` | rekord głębokości, nowe zadania, osiągnięcia, zdjęcia i ozdoby (rozdz. 12) |

---

## 3. Kopalnia — zasady

Założenie całej kopalni (decyzja z 2026-12-02): **tryb podobny do gier rogue-lite** — co to znaczy dla zasad poniżej,
opisuje [rozdział 3.6](#36-założenie-tryb-w-stylu-gier-rogue-lite-decyzja-z-2026-12-02).

### 3.1. Gdzie i od kiedy

- **Wejście:** na mapie farmy, za bramą w Lesie (dziś zamkniętą). Za bramą — ścieżka do skały z drewnianym wejściem
  i wagonikiem: **„Stara kopalnia Wujka Romana”**.
- **Otwarcie:** list od wujka po pierwszej porze roku (dzień 29 — od 2026-12-02 pora roku trwa 28 dni) albo od
  Rangi 2 — co pierwsze. Wujek pisze, że
  w kopalni zamieszkały ćmy, które „pożerają światło latarenek”, i zostawia Sówce klucz oraz stary kilof.
- **Kilof** (pierwsze narzędzie kopalni) — rozbija kamienie i kryształy; ulepsza się w Kuźni (rozdz. 7.2).

### 3.2. Poziom 0 — „Przedsionek”

Każda wyprawa zaczyna się tutaj (makieta A). To spokojna komnata bez wrogów, z latarnią, tablicą rekordów i **Skrzynią
górniczą**.

1. **Wybór klasy** — trzy duże karty (Wojowniczka, Czarodziejka, Poszukiwaczka skarbów — rozdz. 6) z Sówką w stroju klasy,
   liczbą serduszek i jednym zdaniem. **Po stuknięciu karty Sówka w Przedsionku od razu zmienia wygląd** — zakłada
   strój klasy (np. czarodziejską czapkę), z krótką chmurką iskierek. Wybrana klasa obowiązuje do końca wyprawy; przy
   następnej można wybrać inną.
2. **Ekwipunek** — sloty: **broń**, **druga ręka** (tarcza / księga zaklęć / latarka albo kompas), **strój**,
   **amulet** i **pas z miksturami** (3 miejsca). Stuknięcie slotu otwiera arkusz z rzeczami ze Skrzyni górniczej:
   rzeczy tej klasy na górze, rzeczy innych klas wyszarzone z dopiskiem „Tylko dla Wojowniczki” (nie da się ich
   założyć). Ostatni zestaw każdej klasy gra pamięta — przy kolejnej wyprawie wystarczy „Schodzę!”.
3. **„Schodzę!”** — duży przycisk na dole; Sówka zjeżdża drabiną na poziom 1.

Skrzynia górnicza to zwykła skrzynia z grupami jak plecak (bronie, stroje, amulety, mikstury), ale tylko na rzeczy
kopalni. Rzeczy kupione w **Kuźni** w Sowiogrodzie i w **Sowim Butiku** trafiają do niej same („Czeka w Skrzyni
górniczej”), więc nie trzeba ich nosić w plecaku farmy.

### 3.3. Poziomy

- **Losowy układ jednego poziomu** — z ziarna `farma:<ziarno zapisu>:kopalnia:<nr wyprawy>:<poziom>` (`createRng`, jak
  pogoda i noc): ten sam poziom wygląda tak samo po wczytaniu zapisu i w testach, a każda wyprawa jest inna.
- **Wielkość:** ok. 11 × 15 kafelków (cały poziom mieści się na telefonie w pionie, kamera lekko przewija); od poziomu
  20 czasem większe jaskinie (15 × 21).
- **Na poziomie:** ściany skalne, podłoga, **kamienie** (zwykłe, z rudą, kryształy), skrzynki, grzyby, kałuże, tory
  z wagonikiem (ozdoba), ćmy i — w wydarzeniach — pająki, kózka, kupiec, źródełko.
- **Drabina w dół:** na poziomach 1–4 zawsze widoczna (nauka). Od poziomu 5 w połowie poziomów drabina jest **ukryta pod
  kamieniem** — trzeba rozbijać kamienie albo przepędzić wszystkie ćmy (wtedy drabina „wysuwa się” z ziemi). Generator
  zawsze sprawdza, że do drabiny da się dojść (test).
- **Bez dna:** poziomy idą bez końca. Co 10 poziomów zmienia się **strefa** (wygląd, ćmy, rudy, muzyka w tej samej
  tonacji): 1–9 **Kamienna**, 10–19 **Kryształowa**, 20–29 **Grzybowa**, 30–39 **Bursztynowa**, 40–49 **Lodowa**,
  50+ **Gwiezdna** (potem strefy wracają z większą trudnością: „Kamienna II” itd.).
- **Trudność rośnie łagodnie:** zdrowie ciem `bazowe × (1 + 0,12 × poziom)`, obrażenia +½ serduszka co 10 poziomów,
  więcej ciem od strefy do strefy. Strojenie — graczem-symulatorem (jak ekonomia Farmy).
- **Ciemność i sowie oczy:** kopalnia jest ciemna, ale sowy widzą w ciemności — Sówka widzi wyraźnie w promieniu kilku
  kafelków, dalej jest półmrok. Latarka (druga ręka Czarodziejki albo Poszukiwaczki) i kryształy rozjaśniają. Rysowane tanio: jedna
  warstwa cienia z „dziurą” wokół Sówki (Analiza 6).

### 3.4. Powrót na powierzchnię i koniec wyprawy

- **„Na powierzchnię”** — przycisk ze strzałką w górę w HUD (stały, zawsze widoczny) → okno „Wracasz na powierzchnię?
  Łupy z wyprawy zostają. Następna wyprawa zacznie się od poziomu 0.” → „Wracam” / „Zostaję”.
- **Wynik wyprawy** (arkusz po powrocie): najgłębszy poziom (i rekord), przepędzone ćmy, bossy, uratowane kózki,
  zebrane łupy z obrazkami. Łupy trafiają do plecaka farmy (pełny — do skrzyni w domu), rzeczy kopalni — do Skrzyni
  górniczej.
- **Omdlenie** (serduszka spadły do zera): Sówka mdleje, a **kózka-ratowniczka** wynosi ją na powierzchnię (krótka
  scenka z wagonikiem). Propozycja: **zostaje połowa łupów z tej wyprawy** (zaokrąglona w górę; ekwipunek i wszystko
  sprzed wyprawy — bez zmian; mikstury zużyte w wyprawie są zużyte). W **Trybie Przytulnym** omdlenie nic nie zabiera.
  (Pytanie 3 — przyjęte 2026-12-02.)
- **Zamknięcie aplikacji w trakcie wyprawy:** stan wyprawy zapisuje się przy wejściu na każdy poziom (rozdz. 11), więc
  po powrocie do gry Sówka jest na początku tego samego poziomu (ten sam układ — bez „losowania od nowa” przez
  odświeżenie strony).
- **Ile wypraw dziennie:** propozycja — **jedna wyprawa na dzień gry** („Lampy w kopalni ładują się do rana”), bez
  ograniczenia długości wyprawy. Dzięki temu farma zostaje głównym zajęciem, a łupy z kopalni nie psują ekonomii
  Dziupaków. (Pytanie 4 — przyjęte 2026-12-02.)

### 3.5. Rekord

**Najgłębszy poziom** (rekord wszech czasów i rekord bieżącej wyprawy) — w HUD kopalni, w Rekordach SowieGry
(„Najgłębszy poziom kopalni”) i w Akademii (rozdz. 12).

### 3.6. Założenie: tryb w stylu gier rogue-lite (decyzja z 2026-12-02)

Właściciel: „Dopisz do analizy, że założeniem kopalni jest tryb podobny do gier Rouge-lite.”

Gry **rogue-lite** to gry z krótkimi, powtarzanymi podejściami („runami”) przez losowo budowany świat: każde podejście
zaczyna się od początku, ale **część postępu zostaje** i następne podejście jest trochę łatwiejsze (to odróżnia je od
surowszych rogue-like, w których po porażce nie zostaje nic). Kopalnia jest zbudowana właśnie tak:

| Cecha gier rogue-lite | W kopalni |
| --- | --- |
| **krótkie, powtarzane podejścia** | **wyprawa** — zawsze od poziomu 0; kończy się powrotem na powierzchnię albo omdleniem (rozdz. 3.4); następna znów od poziomu 0, **bez skrótów** z poprzedniej (Twoja decyzja: „ale potem zaczna kopalnie od początku”) |
| **losowy świat** | każdy poziom losowany z ziarna (rozdz. 3.3), losowe wydarzenia (rozdz. 5) — żadne dwie wyprawy nie są takie same |
| **wybór na starcie** | klasa i ekwipunek na poziomie 0 (rozdz. 3.2 i 6) — każda klasa gra się inaczej |
| **wzmocnienia tylko na jedno podejście** | **„Iskierki wyprawy”** (przyjęte 2026-12-02) — po pokonaniu bossa, w kryształowej komnacie i przy źródełku Sówka wybiera **1 z 3** losowych wzmocnień, które działają **do końca wyprawy** (np. „+1 serduszko”, „gwiazdka odbija się raz od ściany”, „bicz przyciąga z 4 kafelków”, „kamienie dają więcej rudy”, „mikstura leczy więcej”); po powrocie znikają. Pokazane jako małe ikonki iskierek pod serduszkami w HUD. (Pytanie 9 — przyjęte 2026-12-02.) |
| **coraz trudniej** | strefy co 10 poziomów, rosnące zdrowie i liczba ciem (rozdz. 3.3) — o długości wyprawy decyduje gracz: „jeszcze jeden poziom czy wracam z łupami?” |
| **stały postęp między podejściami** | łupy, rzeczy w Skrzyni górniczej, ulepszenia z Kuźni (rozdz. 7), rekord, gablota, a **w przyszłości drzewko rozwoju Sówki z punktami z przyjaźni** z mieszkańcami Sowiogrodu (rozdz. 10.6) |

- **Przytulnie, nie karząco** (zasada „nic nie ginie”): koniec wyprawy nigdy nie zabiera ekwipunku ani niczego sprzed
  wyprawy; omdlenie zabiera najwyżej część łupów z bieżącej wyprawy (Pytanie 3 — przyjęte 2026-12-02), w Trybie Przytulnym — nic.
- **Iskierki i drzewko się sumują:** Iskierki to „szczęście tej wyprawy”, drzewko — „to, czego Sówka nauczyła się na
  zawsze”. Iskierki losuje `createRng` z ziarnem wyprawy (jak poziomy), więc wczytanie zapisu ich nie zmienia.
- **Nie na sprzedaż:** Iskierek wyprawy ani punktów drzewka nie można kupić za Wypluffki ani za Dziupaki (rozdz. 7.3).

---

### 3.7. Nie tylko kopalnia — miejsca wypraw (uwaga z 2026-12-03)

Właściciel: „Walki mogą być nie tylko w kopalniach. Tła mogą być stylizowane na ciemny las, lochy, górskie groty
itd.”

Projekt: **Przedsionek Wujka Romana** (poziom 0) zostaje wspólnym miejscem startu, ale ma kilka wyjść — Sówka
wybiera, **dokąd idzie dziś** (dalej jedna wyprawa dziennie, ta sama klasa, ekwipunek i Iskierki). Ten sam silnik
(generator poziomów bez dna, wydarzenia, walka, łupy), a każde miejsce ma własny wygląd, przeciwników, łupy, bossa
i **własny rekord głębokości**:

| Miejsce | Wygląd (tło) | Przeciwnicy (rozdz. 4.8) | Łupy | Boss | Otwarcie |
| --- | --- | --- | --- | --- | --- |
| **Stara kopalnia** (jest) | strefy: kamienna, kryształowa, grzybowa, bursztynowa, lodowa, gwiezdna | ćmy (5 rodzajów), mszyce, wciornastki | rudy, kryształy, skamieniałości | Ćma Księżycowa | od razu |
| **Ciemny Las** | ściany z pni i krzaków, ściółka z liśćmi, polanki, świetliki, mgiełka | gąsienice bielinka, ślimaki, mszyce, ćma bukszpanowa | szyszki, żołędzie, grzyby leśne, leśne nasiona, piórka | Królowa Bielinków (wielka gąsienica, która w fazie 3 zamienia się w motyla) | rekord 10 w kopalni |
| **Górska Grota** | skalne półki, stalaktyty, wodospadziki, mech, kryształki w ścianach | turkucie podjadki (wyskakują spod ziemi), opuchlaki, chrabąszcze | kryształy, rudy, skamieniałości, górskie zioła | Turkuć Olbrzym | rekord 20 |
| **Lochy pod starym zamkiem** | ceglane mury, pochodnie, kraty, beczki, pajęczyny | stonki (szarża), mączliki (roje), przędziorki (sieci), wciornastki | dawne monety (Dziupaki), skrzynie, ozdoby z zamku | Królowa Mszyc (z „dworem” mszyc) | rekord 30 |

- W Przedsionku: drogowskaz z miejscami (zamknięte — kłódka i warunek), rekordy każdego miejsca na tablicy.
- Zapis: `adventure.mine.best` zostaje rekordem kopalni; nowe miejsca — `adventure.places[id] = { best, runs,
  bosses }`, wyprawa w toku ma `place` (stare zapisy — kopalnia). W kodzie (K5b): `adventure.mine.places[id]` — cały
  stan wypraw w jednym obiekcie `mine` (`SowiaFarma/docs/Documentation.md`, rozdz. 9j.7).
- Plan: **K5b** (po K5 — boss i wydarzenia): Ciemny Las z pierwszymi szkodnikami; potem Grota i Lochy. **Stan
  2026-12-03:** wszystkie trzy nowe miejsca są w grze (Ciemny Las, Górska Grota, Lochy pod starym zamkiem —
  `SowiaFarma/docs/Documentation.md`, rozdz. 9j, 9l i 9m).

## 4. Walka

### 4.1. Zasady przytulne

- Walka jest **spokojna i czytelna**: ćmy latają powoli zygzakiem, przed atakiem **świecą na chwilę** (ostrzeżenie),
  a Sówka zdąży odskoczyć. Bez krwi i bez „śmierci” — przepędzona ćma zamienia się w chmurkę pyłku i **odlatuje do
  domu**, zostawiając łupy.
- **Serduszka** (zdrowie) Sówki — te same serduszka-doniczki co w innych grach (`zycie`), z połówkami.
- **Leczenie:** mikstury (rozdz. 7), źródełko (wydarzenie), herbatka z rumianku z Kuźni (zwykły sklep, mniejsza), a po
  wyprawie serduszka wracają same — nie trzeba niczego kupować, żeby grać dalej.

### 4.2. Sterowanie na telefonie (makieta B)

| Gest / przycisk | Co robi |
| --- | --- |
| **stuknięcie podłogi** | Sówka leci tam (jak na farmie), omija ściany i kamienie |
| **przeciągnięcie** | Sówka leci za palcem — także **unik** w bok przed świecącą ćmą |
| **stuknięcie ćmy** | atak: Wojowniczka podlatuje i uderza (zasięg 1 kafelka), Poszukiwaczka **smaga biczem** (zasięg 2 kafelki, bez podlatywania na sąsiedni kafelek), Czarodziejka **strzela gwiazdką** z różdżki (zasięg 4 kafelki) |
| **stuknięcie łupu albo skrzynki daleko** (Poszukiwaczka) | bicz przyciąga łup lub małą skrzynkę z odległości do 3 kafelków (jak lasso) |
| **stuknięcie kamienia / kryształu** | Sówka podlatuje i rozbija go kilofem (2–4 uderzenia, zależnie od kamienia i kilofa) |
| **przycisk umiejętności** (duży, okrągły, w strefie kciuka) | umiejętność klasy z czasem odnowienia (pierścień dookoła przycisku) |
| **3 przyciski mikstur** (pas) | wypicie mikstury (liczba na przycisku) |
| **„Na powierzchnię” ↑** (HUD) | okno powrotu (rozdz. 3.4) |
| **pauza** (HUD) | jak w Farmie: świat stoi, wrogowie też |
| **komputer** | WASD / strzałki — ruch, klik — atak / kopanie, Spacja — umiejętność, 1–3 — mikstury, Esc — pauza |

**Celowanie bez celowania:** stuknięcie w pobliżu ćmy (do pół kafelka obok) liczy się jako stuknięcie ćmy — palec na
telefonie jest gruby. Przytrzymanie palca na ćmie = **atak ciągły** (Sówka atakuje, dopóki ćma jest w zasięgu).

### 4.3. Przeciwnicy — ćmy (decyzja z 2026-11-30) i pająki

| Kto | Strefa | Zachowanie | Uwagi |
| --- | --- | --- | --- |
| **Ćma-pyłek** | od 1 | mała, szybka, słaba, lata w gromadkach | uczy unikania |
| **Ćma lampionowa** | od 1 | świeci; „gasi” światło kryształów wokół siebie | przepędzona — kryształy wokół wracają do blasku |
| **Ćma pancerna** | od 10 | wolna, twarda, odporna na gwiazdki z przodu | lepiej z boku albo umiejętnością |
| **Ćma usypiająca** | od 20 | sypie pyłek — Sówka zwalnia na 3 s | latarka i amulet „Kawowe ziarenko” chronią |
| **Ćma cienia** | od 30 | znika w ciemności i pojawia się obok | widać ją tylko w blasku — atak dystansowy pomaga |
| **Pająki** (tylko w wydarzeniu z kózką i w strefie Grzybowej) | od 1 / 20 | idą do celu (kózka), nie do Sówki | pajęczyna spowalnia; przepędzony pająk ucieka do szczeliny |

Wszystkie w stylu „cute”, jak gołębie i dziki (duże oczy, kontur `#3b2f4a`), z pozami rysowanymi raz do płócien.

### 4.4. Boss — **Ćma Księżycowa** (wydarzenie, rozdz. 5.1)

Duża, srebrzysto-fioletowa ćma z sierpem księżyca na skrzydłach (makieta C). Pasek zdrowia u góry ekranu z jej imieniem.
Trzy fazy (zmiana przy 66% i 33% zdrowia): **1. pyłek** (rzuca obłoczki — unikaj), **2. wezwanie** (przylatuje 3–5
ćm-pyłków), **3. szarża** (świeci i leci prosto — odskocz). Przepędzona odlatuje „do księżyca” i zostawia **skrzynię
bossa** (rozdz. 7.4). Co 3. pokonanie — nowy wariant kolorystyczny (Ćma Słoneczna, Ćma Tęczowa…), żeby było co zbierać.

### 4.5. Liczby na start (do strojenia symulatorem)

| | Wojowniczka | Czarodziejka | Poszukiwaczka skarbów |
| --- | --- | --- | --- |
| serduszka | **6** | 3 | 4 |
| obrażenia (bazowe ×) | 1,0 | **1,5** | 0,8 |
| zasięg ataku | 1 kafelek | **4 kafelki** (gwiazdka) | **2 kafelki** (bicz) |
| łupy | ×1 | ×1 | **×1,5** + częstsze skrzynie |
| umiejętność (odnowienie) | **Huragan skrzydeł** — atak dookoła (12 s) | **Gwiezdny deszcz** — 6 gwiazdek w ćmy na ekranie (15 s) | **Nosek do skarbów** — pokazuje drabinę i skrzynie na poziomie (raz na poziom) |

Obrażenia broni: Patyk 1 · Miedziany miecz 2 · Srebrny 3 · Złoty 4 · Tęczowy 5 (analogicznie różdżki i bicze).
Ćma-pyłek 2 HP, ćma lampionowa 4, pancerna 8, Ćma Księżycowa 60 (na poziomie 5; dalej rośnie).

### 4.6. Pauza i płynność

- Ruch ciem, pocisków i pająków liczy się w **tym samym kroku świata** co Sówka (`gameTime`) — pauza zatrzymuje
  wszystko (decyzja z 2026-12-01, wdrożone w F8).
- Najwyżej ~12 stworzeń naraz na ekranie, cząsteczki z puli, poziom rysowany z pamięci (tło przebudowywane tylko po
  rozbiciu kamienia). Automat płynności z Analizy 6 obejmuje kopalnię od pierwszego dnia; pomiar `perf-bench` dostanie
  scenariusz „walka z bossem”.

### 4.7. Tryb Przytulny

Ćmy zadają połowę obrażeń, omdlenie nic nie zabiera, a boss ma mniej zdrowia. (Szkodników na farmie w Trybie
Przytulnym nie ma — kopalnia zostaje, bo to wybór gracza, ale łagodniejsza.)

---

### 4.8. Więcej przeciwników — szkodniki roślin w stylu „cute” (uwagi z 2026-12-03)

Właściciel: „Możesz też dodać więcej rodzajów wrogów, ale wszystkie mają być w "cute" stylu.” i „Fajnie by było gdyby
przeciwnicy byli stylizowani na powszechne znane szkodniki roślin uprawnych i ozdobnych.”

Wszystkie w stylu naklejek Farmy (duże błyszczące oczka, różowe policzki, kontur `#3b2f4a`, pastelowe kolory, czasem
drobny dodatek — czapeczka, listek w buzi). Nikt nie ginie: przepędzony szkodnik ucieka do swojej norki / liścia.
Ćmy zostają (to też szkodniki — np. ćma bukszpanowa), a pająki — tylko w wydarzeniu z kózką.

| Szkodnik | Na czym żeruje (prawdziwy) | Zachowanie w walce | Wygląd „cute” |
| --- | --- | --- | --- |
| **Mszyca** | róże, warzywa | mała, szybka, słaba, gromadkami; nieprzepędzona po chwili przyprowadza siostrę | zielona kropelka z czułkami i rumieńcami |
| **Ślimak** | sałata, kapusta, hosty | wolny, twardy; zostawia śluz, który spowalnia Sówkę; od przodu chowa się w muszelkę | muszelka w różowe zawijasy, oczka na czułkach |
| **Stonka ziemniaczana** | ziemniaki | pancerna w paski, **szarżuje** po prostej (ostrzeżenie — strzałka) | żółta kopułka w czarne paski, uśmiech |
| **Gąsienica bielinka** | kapusta | pełznie falami, przepędzona zwija się w kłębek i ucieka | zielona w żółte kropki, czapeczka z listka |
| **Ćma bukszpanowa** | bukszpan | jak ćmy; jej gąsieniczki chodzą stadkiem | biało-brązowe skrzydełka z falbanką |
| **Przędziorek** | ogórki, rośliny w szklarni | malutki, tka sieci (spowalniają), ucieka | czerwony pajączek z kropeczką na grzbiecie |
| **Mączlik** | pomidory, szklarnie | rój białych muszek krążących wokół Sówki | białe puszyste muszki ze skrzydełkami jak płatki |
| **Turkuć podjadek** | korzenie | ryje pod ziemią — kopczyk ziemi ostrzega, gdzie wyskoczy | brązowy „kret-świerszcz” z łopatkami jak rękawiczki |
| **Opuchlak** | truskawki, rododendrony | ryjkowiec — wolny, odporny, uderza z bliska | czarny guziczek z długim noskiem |
| **Chrabąszcz majowy (pędrak)** | korzenie, liście drzew | lata ciężko, uderza z rozpędu | brązowy „miś” z wachlarzykami czułków |
| **Wciornastek** | kwiaty, ogórki | maleńki, bardzo szybki, w rojach | cienki jak kreseczka, frędzelkowe skrzydełka |
| **Nornica** | korzenie, cebulki | wyskakuje z norek, ucieka i wraca | pulchna myszka z krótkim ogonkiem |

Bossowie miejsc: Ćma Księżycowa (kopalnia), Królowa Bielinków (las), Turkuć Olbrzym (grota), Królowa Mszyc (lochy).
Najpierw rysunki w grze (bez osobnego obrazka do akceptacji — decyzja „Wrzucaj od razu do normalnej gry”), uwagi
właściciela — na żywo.

## 5. Wydarzenia na poziomach

Na każdym poziomie od 3. może być **jedno** wydarzenie. Szansa ok. **1 na 3 poziomy** (bez wydarzeń dwa razy pod rząd
tego samego rodzaju). Wydarzenie zapowiada krótki napis u góry („Słychać szelest… pająki!”).

### 5.1. Boss — Ćma Księżycowa

- **Kiedy:** na poziomach 5, 10, 15… szansa **40%**; jeśli boss nie pojawił się na dwóch takich poziomach z rzędu, na
  trzecim jest na pewno („licznik pecha” — żeby każda dłuższa wyprawa miała bossa). (Pytanie 5 — przyjęte 2026-12-02.)
- **Jak:** poziom-arena (okrągła komnata, bez kamieni), drabina pojawia się po przepędzeniu bossa. Ucieczka na
  powierzchnię możliwa zawsze.

### 5.2. „Obroń kózkę przed pająkami” (decyzja z 2026-12-01)

- Kózka-górniczka zgubiła się w kopalni i stoi na środku poziomu (makieta D). Z 3–4 szczelin wychodzą pająki i idą do
  niej; Sówka je przepędza (pająki nie atakują Sówki — tylko kózkę). Kózka ma własne serduszka (3).
- **Wygrana:** kózka cała po 45 s (fale pająków) → kózka daje **prezent** (rzadka ruda albo kozi przysmak) i +1 do
  licznika „Uratowane kózki”; od 5 uratowanych kózek przy wyprawie może się pojawić **kózka-górniczka**, która niesie
  część łupów.
- **Przegrana:** kózka „ucieka” na powierzchnię (nic się jej nie dzieje), poziom idzie dalej — bez kary dla Sówki.

### 5.3. Pozostałe wydarzenia

| Wydarzenie | Co się dzieje | Nagroda |
| --- | --- | --- |
| **Kryształowa komnata** | poziom bez ciem, pełen kryształów | dużo kryształów i rudy |
| **Wędrowny kupiec — Kret Wiesław** | kret z wózkiem sprzedaje za Dziupaki herbatkę z rumianku, latarki, rzadkie nasiona | zakupy w środku wyprawy |
| **Źródełko** | ciepłe źródło na poziomie | jedno picie leczy wszystkie serduszka |
| **Zgubiony gołąb pocztowy** | gołąb z listem do kogoś z Sowiogrodu | oddany list: Dziupaki i serduszko Rangi; od etapu 3 także +2 kwiatki przyjaźni u adresata (rozdz. 10) |
| **Skrzynia-zagadka** | ułóż 4 symbole w kolejności z rysunku na ścianie | skrzynia z łupem (bez kary za błąd) |
| **Złota ćma** | ucieka po poziomie i znika po 20 s | złoty pyłek — rzadki składnik do Kuźni |
| **Grzybowy deszcz** (strefa Grzybowa) | z sufitu spadają świecące grzyby | grzyby do gotowania i prezentów |
| **Zawalony tunel** | drabina za kamieniami do rozbicia | skrót: zejście **o dwa poziomy** w dół |
| **Ciemny poziom** | widać tylko w promieniu sowich oczu | podwójne łupy z kamieni |

Nowe wydarzenia łatwo dopisywać (katalog `data/mine.js` — rozdz. 13); ich identyfikatory tylko dopisujemy.

---

## 6. Klasy postaci

### 6.1. Zasada

- Klasę wybiera się **na poziomie 0, na całą wyprawę**. Każda klasa ma własny zestaw ekwipunku (zapamiętany).
- **Ekwipunek zależy od klasy:** każda rzecz ma listę klas, które mogą jej używać. Rzecz innej klasy jest w Skrzyni
  górniczej wyszarzona z dopiskiem, dla kogo jest — dotyczy też rzeczy za Wypluffki (miecz z Butiku nie zadziała
  u Czarodziejki — Twój przykład).
- Formy żeńskie (Wojowniczka, Czarodziejka), bo Sówka jest „nią” w całym SowieGry (Przyjaciółka Sowiogrodu,
  Zbieraczka liści…).

### 6.2. Kto czego używa

| Rzecz | Wojowniczka | Czarodziejka | Poszukiwaczka skarbów |
| --- | :---: | :---: | :---: |
| **Miecze, młoty** | ✅ | — | — |
| **„Packa na muchy”** (Wypluffki) | ✅ | — | ✅ |
| **Różdżki, kostury** | — | ✅ | — |
| **Bicze** (zasięg 2, przyciąganie łupów) | — | — | ✅ |
| **Sztylet-łopatka** (krótka broń) | ✅ | — | ✅ |
| **Tarcze** (druga ręka) | ✅ | — | — |
| **Księgi zaklęć** (druga ręka: +1 gwiazdka w umiejętności) | — | ✅ | — |
| **Latarka, kompas** (druga ręka) | — | ✅ (latarka) | ✅ |
| **Pancerze** (strój: +serduszko) | ✅ | — | — |
| **Szaty** (strój: krótsze odnowienie umiejętności) | — | ✅ | — |
| **Kamizelka z kieszeniami** (strój: +łupy) | — | — | ✅ |
| **Amulety** | ✅ | ✅ | ✅ |
| **Mikstury, herbatka** | ✅ | ✅ | ✅ |
| **Kilof** (zawsze, nie zajmuje slotu) | ✅ | ✅ | ✅ |

### 6.3. Trzecia klasa — Poszukiwaczka skarbów (decyzja z 2026-12-02)

**Decyzja właściciela:** „Odnośnie klasy: "Poszukiwaczka skarbów" - dodaj kapelusz w stylu Indiana Jones i bicz jako
broń.”

- **Mechanika:** ta klasa **zdobywa więcej nagród** — łupy ×1,5 (zaokrąglone w górę), +25% szansy na skrzynię na
  poziomie, umiejętność **„Nosek do skarbów”** (raz na poziom pokazuje drabinę i skrzynie).
- **Wygląd:** brązowy kapelusz poszukiwacza przygód z ciemną opaską (fedora w stylu Indiany Jonesa — nasz własny,
  „sowi” rysunek, bez postaci z filmu), skórzana torba przez ramię, zwinięty bicz przy skrzydle.
- **Broń — bicz:** atak z zasięgiem **2 kafelków** (dalej niż miecz, bliżej niż gwiazdka Czarodziejki), a do tego
  **przyciąganie** — stuknięcie łupu albo małej skrzynki do 3 kafelków dalej przyciąga ją do Sówki (jak lasso). Bicze
  w Kuźni od skórzanego do tęczowego (rozdz. 7.2), za Wypluffki — Bicz z kometą (rozdz. 7.3).
- Wcześniejsze propozycje nazw (Złodziejaszka, Kupczyni) — nieaktualne.

**Prośba właściciela z 2026-12-02** (dosłownie): „Rozwińmy punkt 6.3. Trzecia klasa — „więcej nagród” (propozycja
nazwy) analizy. Gra jest tworzona dla jednego użytkownika. Ten użytkownik doskonale rozumie satyrę i od razu skojarzy te
klasy postaci z odcinkiem South Park. Dlatego chciałbym klasę "Żyd" i sówkę z mycką i pejsami. Jako broni może używać
worka z pieniędzmi. Jeżeli nie możesz tego zrobić z uwagi na jakieś wewnętrzne ograniczenia to napisz wprost - zrobimy
inną klasę.”

**Odpowiedź (wprost):** tej wersji nie zrobię — klasa, w której żydowski wygląd (mycka, pejsy) idzie w parze z workiem
pieniędzy i premią do łupów, sama w sobie jest stereotypem „Żydzi i pieniądze”, niezależnie od tego, kto będzie grał
i jak dobrze zna South Park. **Rozstrzygnięte tego samego dnia:** Poszukiwaczka skarbów z kapeluszem w stylu Indiany
Jonesa i biczem (wyżej).

### 6.4. Wygląd Sówki po wyborze klasy (decyzja z 2026-12-02)

Właściciel: „Dopisz, że po wyborze klasy ma się zmienić wygląd Sówki (np. ma mieć czarodziejską czapkę jako
Czarodziej)”.

| Klasa | Strój podstawowy (zawsze po wyborze klasy) | Zmienia się z ekwipunkiem |
| --- | --- | --- |
| **Wojowniczka** | hełm-garnek z piórkiem, tarcza z liścia na skrzydle | miecz w skrzydle (miedziany → tęczowy), pancerz z kory / kolczuga / zbroja kryształowa, kolor tarczy |
| **Czarodziejka** | **czarodziejska czapka** (szpiczasta, z gwiazdką i księżycem), mała peleryna | różdżka / kostur z kryształem w kolorze poziomu, szata z mchu / pajęczyny / gwiezdna, świecąca księga |
| **Poszukiwaczka skarbów** | brązowy kapelusz poszukiwacza przygód z ciemną opaską (w stylu Indiany Jonesa), skórzana torba przez ramię | bicz przy skrzydle (skórzany → tęczowy), kamizelka z kieszeniami, kompas na szyi albo latarka |

- **Kiedy:** od razu po stuknięciu karty klasy na poziomie 0 (iskierki, dźwięk „pyk”), przez całą wyprawę, także
  w HUD-zie (mała ikonka Sówki przy serduszkach) i na ekranie wyniku. Po powrocie na powierzchnię Sówka zdejmuje strój
  klasy i wraca do swojego wyglądu z Garderoby (dodatek, gatunek, skórka).
- **Jak rysujemy:** strój klasy to warstwy na wierzchu Sówki — jak dodatki z Garderoby (`cosmetic` w `drawOwl`),
  w kolorach z gatunku Sówki tam, gdzie pasuje; broń i druga ręka — osobne małe rysunki przy skrzydłach, które poruszają
  się z pozą (atak, lot, radość). Dodatek z Garderoby, który koliduje z czapką klasy (np. korona, kapelusz ogrodnika),
  na czas wyprawy jest schowany; okulary, szalik i plecak zostają.
- **Za Wypluffki** (tylko wygląd — rozdz. 7.3): inne wersje stroju klasy (hełm-czajniczek, kapelusz-galaktyka,
  torba-kózka) — zmieniają rysunek, nie działanie.
- Rysunki strojów będą na obrazku do akceptacji w etapie K2 (makieta tej analizy to tylko rysunek poglądowy).

### 6.5. Klasa premium za Wypluffki — na jedną wyprawę (w przyszłości; zapowiedź z 2026-12-03)

Właściciel: „W przyszłości dodamy za Wypluffki też klasę postaci premium. Będzie do użycia na jedną wyprawę.”

Propozycja (do potwierdzenia przy wdrożeniu — osobny mały etap po K8):

- **Jak działa:** w Sowim Butiku „Wyprawa z klasą premium” — zakup można powtarzać (zapas Sowiego Banku, paczka = 1
  wyprawa, jak bronie na wyprawy — rozdz. 7.3). Na poziomie 0 karta klasy premium jest czwarta, ze złotą ramką
  i licznikiem „zostało: N wypraw”; **zejście z poziomu 0 zużywa jedną wyprawę** (powrót z poziomu 0 — nie). Gdy zapas
  się skończy, karta jest wyszarzona z dopiskiem „W Sowim Butiku”.
- **Moc jak zwykłe klasy, inna zabawa** (zasada z Analizy 7b, rozdz. 10–11 — bez przewagi za pieniądze, jak Packa:
  ciekawiej, nie dużo mocniej): podobne serduszka i obrażenia jak trzy klasy z rozdz. 6.2, własna umiejętność,
  własny strój i własne Iskierki; rekordy i nagrody liczą się normalnie. Klasa premium **nie** daje Iskierek, listków
  drzewka ani ochrony przed omdleniem (lista „nie sprzedajemy” z rozdz. 7.3 zostaje).
- **Propozycje postaci** (styl „cute”, do wyboru): **Sowa-Astronautka** (hełm-bańka, plecak odrzutowy — krótki
  „podskok” nad ćmami, strzela gwiezdnym pyłem; umiejętność „Orbita” — Sówka okrąża pole walki, odpychając ćmy),
  **Sowa-Piratka** (kapelusz z piórem humbaka, lunetka; armatka z konfetti na 3 kafelki; umiejętność „Abordaż” —
  przyciąga skrzynki na poziomie), **Sowa-Ogrodniczka-Ninja** (opaska z liścia, konewka-wyrzutnia; umiejętność
  „Deszczyk” — usypia szkodniki na chwilę). Rekomendacja: Sowa-Astronautka (najłatwiej odróżnić od trzech klas).
- **W kodzie** (gotowe mechanizmy): `CLASSES` w `SowiaFarma/data/mine.js` z polem `premium: true`, zapas
  w `shared/meta/wypluffki.js` (`powtarzalny`, `paczka: 1`), odbiór przy wejściu do Farmy jak zapasy W8
  (`mine.premium` z licznikiem wypraw), sprawdzenie w `startRun`.

**Wdrożone 2026-12-03** (prośba właściciela: „Wprowadź wszystkie trzy klasy premium z analizy …”) — wszystkie trzy
postaci, w normalnej grze; opis techniczny: `SowiaFarma/docs/Documentation.md`, rozdz. 9k. Jak to wyszło:

- W Przedsionku pod trzema klasami jest rząd „Klasy premium · na jedną wyprawę” — trzy złote karty z plakietką
  „zostało: N wypraw” albo wyszarzone z „W Sowim Butiku”. Zejście w dół zużywa jedną wyprawę; klasa działa do końca
  tej wyprawy.
- **Sowa-Astronautka** (4 serduszka, obrażenia ×1,2): hełm-bańka z antenką, skafander, plecak odrzutowy; pistolet na
  gwiezdny pył (4 kafelki); **Orbita** (co 14 s) — gwiazdki dookoła ranią ćmy w promieniu 2,5 i odpychają je o 2
  kafelki, Sówka przez 1,2 s bez ran; Iskierka „Gęsty pył” (pył przelatuje przez dwie ćmy). Zamiast osobnego
  „podskoku” — chwila bez ran w Orbicie.
- **Sowa-Piratka** (5 serduszek, skrzynki ×1,1): kapelusz z piórem humbaka, chusta w kropki, lunetka; armatka
  z konfetti (3 kafelki); **Abordaż** (raz na poziom) — wszystkie nieotwarte skrzynki poziomu otwierają się od razu
  (zamiast przyciągania — mniej stukania na telefonie); Iskierka „Większa armatka” (+1 zasięgu).
- **Sowa-Ogrodniczka-Ninja** (4 serduszka, obrażenia ×1,1): opaska z liści, pas ninja; konewka-wyrzutnia
  (3 kafelki); **Deszczyk** (co 15 s) — chmurka nad Sówką usypia przeciwników w promieniu 3,5 na 4 s („zzz”; boss
  1,5 s i traci szarżę); Iskierka „Ulewa” (+2 s snu).
- Bronie klas premium są tak silne jak najlepsza broń z Kuźni (dowolnej klasy) — „moc jak zwykłe klasy”. Klasy
  premium noszą swoją broń, Kapeć, amulety i mikstury (bez drugiej ręki i stroju z Kuźni).

---

## 7. Ekwipunek, sklepy i nagrody

### 7.1. Skrzynia górnicza (poziom 0)

- Jedno miejsce na wszystkie rzeczy kopalni: kupione w Kuźni, odebrane z Sowiego Banku (mechanizm zapasów z W8 — odbiór
  przy wejściu do Farmy albo kopalni), zdobyte w skrzyniach bossa.
- Na powierzchni Skrzynię górniczą można podejrzeć z mapy („Kopalnia → Skrzynia górnicza”), ale zakładać rzeczy można
  tylko na poziomie 0.

### 7.2. Kuźnia w Sowiogrodzie (zwykły sklep — Dziupaki i ruda)

Nowy sklep na ulicy: **Kuźnia Kozy Bogny** (koza z atlasu w skórzanym fartuchu, ognisko kuźni). Otwiera się razem
z kopalnią. Wszystko na stałe (bez liczby użyć).

| Rzecz | Klasy | Cena | Działanie |
| --- | --- | --- | --- |
| Patyk z gałęzi (start) | W, P | — | obrażenia 1 |
| Różdżka z gałązki (start) | C | — | obrażenia 1, zasięg 4 |
| Skórzany bicz (start) | P | — | obrażenia 1, zasięg 2, przyciąga łupy z 3 kafelków |
| Miedziany / srebrny / złoty / tęczowy miecz | W | 300 / 900 / 2500 / 6000 Dziupaków + 5 / 8 / 10 / 12 rud danego rodzaju | obrażenia 2 / 3 / 4 / 5 |
| Różdżki i bicze tych samych poziomów (miedziany, srebrny, złoty, tęczowy) | C / P | jak miecze | jak miecze |
| Tarcza z liścia → z kory → z kryształu | W | 400 / 1200 / 3000 + ruda | blok części obrażeń z przodu |
| Pancerz z kory → kolczuga z łusek → zbroja kryształowa | W | 500 / 1500 / 4000 + ruda | +1 / +2 / +3 serduszka |
| Szata z mchu → z pajęczyny → gwiezdna | C | jak wyżej | odnowienie umiejętności −10% / −20% / −30% |
| Kamizelka z kieszeniami → z kieszonkami w kieszeniach | P | jak wyżej | łupy +10% / +20% |
| Amulety: „Kawowe ziarenko” (bez usypiania), „Piórko” (szybszy lot), „Kozi dzwoneczek” (kózka w wydarzeniu ma +1 serduszko) | wszystkie | 800 każdy | jedna cecha |
| Herbatka z rumianku | wszystkie | 60 Dziupaków | leczy 1 serduszko (mniej niż mikstura) |
| Kilof: miedziany → srebrny → złoty → tęczowy | wszystkie | jak narzędzia w Warsztacie + ruda | szybsze rozbijanie, rzadkie kamienie |

Ruda i kryształy pochodzą tylko z kopalni — to łączy kopalnię z resztą Farmy.

### 7.3. Sowi Butik — Wypluffki (decyzje z 2026-11-29 i 2026-12-01)

Zasady z Analizy 7b (rozdz. 10–11) zostają: **bez okienek w grze**, rzeczy na użycia jak narzędzia Farmy, a te same
poziomy mocy da się zdobyć bez Wypluffków (wyjątek: „Packa na muchy” — Twoja decyzja: mocniejsza, ale na kilka użyć).
Wszystko przez **zapasy Sowiego Banku** (W8) i Skrzynię górniczą; zakładka Butiku „Gry → Sowia Farma → Kopalnia”.

| Rzecz | Klasy | Cena | Działanie |
| --- | --- | --- | --- |
| **Mikstura serduszek** ×3 (zapas) | wszystkie | 149 | leczy 2 serduszka (decyzja 2026-11-29) |
| **Wielka mikstura** ×3 (zapas) | wszystkie | 299 | leczy wszystkie serduszka |
| **„Packa na muchy”** (zapas: 10 uderzeń) | W, P | 249 | obrażenia ×3 względem najlepszej broni z Kuźni (decyzja 2026-12-01); po zużyciu — zwykła broń |
| **Kapeć** (zapas: 10 rzutów; prośba z 2026-12-03: „Obok Packi za Wypluffki dodaj też przedmiot "Kapeć". Też ma służyć do walk i być zużywalny.”) | wszystkie (także klasy premium) | 199 | rzut z 3 kafelków, obrażenia ×2,5 względem najlepszej broni z Kuźni; ostrzeżenie przy 3 rzutach, po zużyciu — najlepsza zwykła broń |
| **Wyprawa klasą premium** (zapas: 1 wyprawa) — Sowa-Astronautka, Sowa-Piratka, Sowa-Ogrodniczka-Ninja | — | 149 | rozdz. 6.5 |
| **Miecz Świetlika** (zapas: 5 wypraw) | W | 399 | jak złoty miecz + świeci w ciemności (większe pole widzenia) |
| **Różdżka z kometą** (zapas: 5 wypraw) | C | 399 | jak złota różdżka + gwiazdka przebija dwie ćmy |
| **Bicz z kometą** (zapas: 5 wypraw) | P | 399 | jak złoty bicz + iskierki: smagnięcie trafia dwie ćmy w linii |
| **Lampa-humbak** (wygląd) | wszystkie | 499 | latarka w kształcie humbaka — tylko wygląd |
| **Hełm-czajniczek, kapelusz-galaktyka, kapelusz poszukiwacza z piórem humbaka** (wygląd) | W / C / P | 299–599 | tylko wygląd stroju klasy |
| **Wagonik-rakieta** (wygląd) | — | 699 | animacja zjazdu na poziom 1 — tylko wygląd |

- „Wyprawa” zużywa się, gdy Sówka zejdzie z poziomu 0 z tą bronią (jedna wyprawa = jedno użycie, niezależnie od
  długości). Zostawione w Skrzyni — nie zużywa się.
- **Nie sprzedajemy** (dopisujemy do listy w Analizie 7b): poziomów, „wskrzeszenia” po omdleniu, skrótów w dół,
  rudy, kryształów, łupów, ochrony kózki, odsłaniania drabiny, miejsc w Skrzyni górniczej, **Iskierek wyprawy**
  i **punktów (listków) drzewka rozwoju** (rozdz. 3.6 i 10.6).

> **Zrobione w K8 — wygląd (2026-12-06):** pięć rzeczy „tylko wygląd” na półce Butiku „Sowia Farma · Kopalnia”, kupowanych
> raz (jak ozdoby — z dziennika `kupione`): Lampa-humbak (499, epicki — humbak-lampion przy głowie Sówki, każda klasa),
> Hełm-czajniczek (299, rzadki — Wojowniczka), Kapelusz poszukiwaczki z piórem humbaka (399, rzadki — Poszukiwaczka;
> „poszukiwaczki”, bo tak nazywa się klasa, a Sowa-Piratka ma już swój kapelusz z piórem humbaka), Kapelusz-galaktyka
> (599, epicki — Czarodziejka) i Wagonik-rakieta (699, legendarny — zjazd z góry na miejsce startu 1. poziomu w 1,6 s;
> walka czeka, aż Sówka wysiądzie). Od razu założone; w Przedsionku lista „Wygląd z Sowiego Butiku · tylko wygląd”
> z „Zdejmij” / „Załóż”. Czapki tylko dla swoich klas (klasy premium mają własny strój). Torba-kózka z rozdz. 6.4 —
> jeszcze nie (nie było jej w tabeli). Szczegóły: `SowiaFarma/docs/Documentation.md`, rozdz. 9q.

### 7.4. Nagrody w kopalni („ciekawe nagrody”)

| Nagroda | Skąd | Do czego |
| --- | --- | --- |
| **Ruda**: miedź, srebro, złoto, tęczowy kryształ | kamienie z rudą (coraz rzadsze rudy w głębszych strefach) | Kuźnia; ulepszenia kilofa; w etapie 3 — prezenty dla Poli i Bogny |
| **Kryształy** (różowy, błękitny, kozi, księżycowy) | kryształy na ścianach | Kuźnia, sprzedaż u Flory; w etapie 3 — prezenty |
| **Rzadkie nasiona z kopalni**: Grzyb-lampka, Kryształowy kwiat, Księżycowa paproć, Sowia rzodkiewka (mruga!) | kamienie i skrzynie, kupiec | rośliny, które rosną tylko w szklarni / domu — nowe gatunki do „Zielonej łapki” i półki w Dziupli |
| **Skamieniałości** (muszla humbaka, odcisk sowiej łapki, prakoza w bursztynie…) | kamienie (rzadko) | **gablota w domu** (kolekcja — nowe ulepszenie w Stolarni; podgląd w arkuszu „Gablota”) |
| **Skrzynia bossa** | Ćma Księżycowa | rzecz kopalni (amulet, strój), duża ruda, ozdoba farmy (np. Lampa-ćma, latarenki-ćmy), czasem skamieniałość |
| **Ozdoby domu i farmy** | skrzynie, wydarzenia | wagonik przed domem, kryształowa lampa, tor kolejki na podwórzu |
| **Dziupaki** | bryłki w kamieniach | niewiele — kopalnia nie zastępuje farmy (strojenie symulatorem) |
| **Grzyby** | strefa Grzybowa | sprzedaż u Flory, zamówienia z tablicy; w etapie 3 — prezenty, w przyszłości gotowanie |

Poszukiwaczka skarbów dostaje **×1,5** ilości (zaokrąglone w górę) i +25% szansy na skrzynię na poziomie.

---

## 8. Interfejs (telefon najpierw — makieta)

### 8.1. Poziom 0 — wybór klasy i ekwipunku (makieta A)

```
┌──────────────────────────────┐
│ ⌂  Kopalnia · Poziom 0   ❚❚   │  HUD: dom (na powierzchnię), nazwa, pauza
│ Rekord: −23   Wyprawa nr 12   │
├──────────────────────────────┤
│ ┌────────┐┌────────┐┌────────┐│  3 karty klas: obrazek Sówki w stroju,
│ │Wojow-  ││Czaro-  ││Poszuki-││  serduszka, jedno zdanie;
│ │niczka  ││dziejka ││waczka  ││  wybrana — złota ramka
│ │❤❤❤❤❤❤ ││❤❤❤     ││❤❤❤❤    ││
│ └────────┘└────────┘└────────┘│
│  Broń [🗡 Srebrny miecz]       │  sloty ekwipunku (≥ 56 px);
│  Ręka [🛡 Tarcza z kory]       │  stuknięcie → arkusz ze Skrzyni
│  Strój [🦺 Pancerz z kory]     │  górniczej (rzeczy innych klas
│  Amulet [🪶 Piórko]            │  wyszarzone: „Tylko dla …”)
│  Pas [🧪3][🧪2][  ]            │
├──────────────────────────────┤
│        [  SCHODZĘ! ↓  ]        │  duży przycisk w strefie kciuka
└──────────────────────────────┘
```

### 8.2. Poziom kopalni (makieta B)

```
┌──────────────────────────────┐
│ ↑  ❤❤❤❤❤♡   −7   💎 23  ❚❚   │  ↑ na powierzchnię, serduszka, poziom,
├──────────────────────────────┤  licznik łupów, pauza
│  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  │
│  ▓   🪨   🦋        💎   ▓▓▓▓  │  ćmy, kamienie, kryształy;
│  ▓  🦉        🪨       🪜  ▓▓  │  drabina; półmrok poza
│  ▓▓▓     🦋     🍄        ▓▓▓  │  „sowimi oczami”
│  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  │
├──────────────────────────────┤
│ Stuknij ćmę — Sówka ją przepędzi│ podpowiedź (jak na farmie)
│ [🧪3][🧪2][  ]   ( 🌪 )  [🎒] │ mikstury, DUŻY przycisk umiejętności
└──────────────────────────────┘  (pierścień odnowienia), łupy
```

### 8.3. Boss (makieta C)

Pasek zdrowia bossa u góry („Ćma Księżycowa — faza 2”), arena bez kamieni, ostrzeżenie przed szarżą (świecący kontur
i strzałka na podłodze). Po wygranej: skrzynia bossa na środku i drabina.

### 8.4. Wynik wyprawy

Arkusz od dołu: „Wyprawa nr 12 · najgłębiej: −23 (rekord!)”, ikony łupów w siatce (jak plecak), przepędzone ćmy,
bossy, kózki; przycisk „Do domu” (Sówka ląduje przed wejściem do kopalni na farmie).

### 8.5. Dostępność i wygoda

- Cele dotyku ≥ 48 px, przyciski walki w dolnej ⅓ ekranu, nic ważnego w rogach przy wcięciu ekranu.
- Ostrzeżenia nie tylko kolorem: świecąca ćma ma też **wykrzyknik**, a pajęczyna — wzór.
- „Ograniczenie ruchu” — bez wstrząsów ekranu, krótsze błyski; tryb „Efekty” wyłącza cząsteczki pyłku.
- Telefon poziomo i komputer — przyciski walki w kolumnie z prawej (jak pasek Farmy).

---

## 9. Muzyka i dźwięk (decyzja z 2026-12-02: „etap walk ma mieć inną muzykę (sam ją zrobisz)”)

Nowe motywy zrobię tym samym generatorem co melodie Farmy (`scripts/make-audio.mjs` — syntezator w kodzie, bez
cudzych nagrań), w tej samej „przytulnej” palecie instrumentów, ale w innym nastroju:

| Motyw | Kiedy | Nastrój |
| --- | --- | --- |
| `farma-kopalnia` | zwiedzanie poziomów (bez walki) | tajemniczy, spokojny: ksylofon i dzwoneczki z echem, kapiąca woda, tonacja molowa, ok. 80 bpm, pętla ~60 s |
| `farma-walka` | gdy ćmy są blisko (płynne przejście z `farma-kopalnia` — ta sama tonacja) | szybszy: bębenki, pizzicato, ok. 132 bpm, pętla ~40 s |
| `farma-boss` | Ćma Księżycowa | „wielki” ale wesoły: organy-zabawki, chór „hu-hu”, ok. 120 bpm |
| `farma-poziom-0` | Przedsionek | ciepły, przy ognisku (krótka pętla) |
| dżingle | drabina w dół, skrzynia, wygrana z bossem, omdlenie, powrót na powierzchnię | 1–3 s |

Odgłosy: machnięcie skrzydłem, „pyk” gwiazdki, uderzenie kilofem w kamień / kryształ, szelest ćmy, tupot pająków,
„mee!” kózki, łyk mikstury. Budżet audio Farmy pilnuje test (dziś < 800 KB) — nowe motywy dostaną własny limit.

> **Zrobione w K7 (2026-12-06):** motywy `farma-przedsionek` (zamiast roboczej nazwy `farma-poziom-0`; 76 bpm,
> F-dur, trzaskanie ogniska), `farma-kopalnia` (80 bpm, a-moll, dzwoneczki z echem, ksylofon, krople), `farma-walka`
> (132 bpm, ta sama tonacja, pizzicato i bębenki) i `farma-boss` (120 bpm, d-moll, organy-zabawki, chór „hu-hu”) —
> każdy 8 taktów (pętle 14–25 s zamiast ~40–60 s: mieszczą się w budżecie i nie nudzą, bo zmieniają się z nastrojem).
> Walka zaczyna się, gdy szkodnik goni Sówkę, świeci przed ciosem, szarżuje albo celuje, i przy obronie kózki;
> do zwiedzania muzyka wraca po 3 s spokoju. Dżingle: drabina, skrzynka (także skrzynia-zagadka), fanfara po bossie,
> omdlenie, powrót. Odgłosy: kilof (kamień, kryształ, drewno), machnięcie, gwiazdka, „puf”, szelest, tupot, „ojej”,
> łyk, gwizdek ostrzeżenia, faza bossa, umiejętność; „meee” kózki z istniejącego efektu. Własny limit kopalni:
> < 800 KB (dziś 653 KB). Ta sama muzyka w lesie, grocie i lochach.

---

## 10. Etap 3 (później): przyjaźnie i prezenty dla mieszkańców

> **Decyzja z 2026-12-02: „mechanikę przyjaźni zrobimy potem (etap 3). Teraz walka.”** Ten rozdział to projekt zapisany
> na później — budowa po etapie 2 (kopalni). Do tego czasu kopalnia nie zależy od przyjaźni (rozdz. 5.3 i 7.4).
> **Decyzja z 2026-12-02:** przyjaźń z mieszkańcami da w przyszłości **punkty do drzewka rozwoju Sówki**
> (rozdz. 10.6).

### 10.1. Kto

Właściciele sklepów — **Klementyna** (Kozi Sklepik), **Henio** (Targ w porcie), **Pola** (Warsztat), **Bartek**
(Stolarnia), **Flora** (Kwiaciarnia), **Ola** (Przytulne Gniazdko), od drugiego etapu **Bogna** (Kuźnia) — i kózki
z tablicy zamówień: **Sprężynka, Tarcza, Magnes, Turbo, Podwajaczka**. Razem 12 przyjaciół (lista tylko rośnie).

### 10.2. Kwiatki przyjaźni

- Każdy mieszkaniec ma **przyjaźń 0–10**, pokazaną jako **kwiatki** 🌸 (nie serduszka — serduszka to Ranga Miasteczka,
  żeby się nie myliło). Kwiatki rosną, **nigdy nie maleją** (zasada „nic nie ginie”; bez „zaniedbania”).
- **Rozmowa** (stuknięcie mieszkańca na ulicy) raz dziennie: dymek zależny od pory roku, pogody i przyjaźni + ¼ kwiatka.
- **Prezent** raz dziennie dla każdego mieszkańca:

| Reakcja | Kwiatki | Dymek (przykład) |
| --- | --- | --- |
| **ulubiony** | +3 | „Och! Skąd wiedziałaś? Uwielbiam truskawki!” |
| **lubiany** | +2 | „Jaki ładny! Dziękuję, Sówko.” |
| **zwykły** | +1 | „Dziękuję!” |
| **nielubiany** | 0 (bez kary) | „Hmm… dziękuję. Może dam go kózkom.” |

- **Urodziny** (każdy ma jeden dzień w kalendarzu Farmy — widać je w kalendarzu w Sowim Domu, np. Klementyna — 7. dzień
  lata): prezent ×2 i baloniki przed
  sklepem; poranek przypomina „Dziś urodziny Klementyny!”.
- **Zamówienia z tablicy** od tej osoby: +1 kwiatek (obok serduszka Rangi).
- **Jakość** prezentu (srebrny / złoty plon): +1 kwiatek do reakcji.

### 10.3. Co kto lubi (propozycja — do dopracowania przy pisaniu dymków)

| Kto | Ulubione | Nielubiane |
| --- | --- | --- |
| Klementyna (koza) | Kozi liść, sałata, jarmuż | kaktus |
| Henio (humbak) | arbuz, ogórek, kryształ błękitny | papryka chili |
| Pola (Pójdźka, Warsztat) | ruda miedzi i srebra, słonecznik | grzyby |
| Bartek (Puchacz, Stolarnia) | dynia, kukurydza, skamieniałości | kwiaty cięte |
| Flora (Płomykówka, Kwiaciarnia) | tulipan, lawenda, storczyk, Kryształowy kwiat | ruda |
| Ola (Uszatka, Gniazdko) | wrzos, Monstera, Grzyb-lampka | czosnek |
| Bogna (koza, Kuźnia) | złota ruda, kryształ kozi, pomidor | sałata |
| Kózki (Sprężynka, Tarcza, Magnes, Turbo, Podwajaczka) | każda co innego: truskawka, marchew, rzodkiewka, groszek, kozi przysmak | — |

Ulubione **odkrywa się**: pierwszy prezent danej rzeczy zapisuje reakcję w księdze; do tego podpowiedzi w dymkach
(„Marzy mi się coś słodkiego i czerwonego…”) i w listach Wujka Romana.

### 10.4. Nagrody za przyjaźń

| Kwiatki | Nagroda (przykłady) |
| --- | --- |
| 2 | list z podziękowaniem i małym prezentem (nasiona, nawóz, ruda) |
| 4 | **zniżka 10%** w sklepie tej osoby (kózki — nagroda w liście) |
| 6 | **specjalne zamówienia** tylko od tej osoby (wyżej płatne, z ulubionych rzeczy) |
| 8 | **odwiedziny na farmie** raz w tygodniu (np. Flora podlewa ogród, Pola dokręca zraszacze, Bogna ostrzy kilof) |
| 10 | wyjątkowa nagroda: Klementyna — **kózka-pomocnica na farmie** (niesie plony do skrzynki sprzedaży — „drugi etap” z Analizy 8; inna niż kózka-górniczka z kopalni), Henio — rejs po zatoce (pocztówka z wysepki z nową rośliną), Flora — Kryształowy kwiat w doniczce, Ola — hamak-chmurka, Bartek — gablota na skamieniałości (od etapu K6 gablota jest już ulepszeniem w Stolarni — w etapie 3 nagroda Bartka zmieni się, np. na podświetlaną gablotę z wieczkiem albo półkę na kryształy), Pola — złota konewka-ozdoba, Bogna — amulet „Kowadełko” (+1 obrażenia), kózka — jej dzwoneczek do Dziupli |

### 10.5. Interfejs przyjaźni

- **Stuknięcie mieszkańca** (w drzwiach sklepu na ulicy): dymek z rozmową + dwa przyciski: **„Daj prezent”**
  i **„Sklep”** (dziś stuknięcie otwiera od razu sklep — zostaje szybki dostęp: stuknięcie budynku = sklep, stuknięcie
  postaci = rozmowa).
- **„Daj prezent”** → plecak w trybie prezentu: rzeczy pogrupowane jak w plecaku, **znane ulubione** z serduszkiem
  🩷, nielubiane z szarą ikonką; stuknięcie rzeczy → reakcja z animacją kwiatków.
- **Księga „Przyjaciele”** (mapa → „Przyjaciele”): kafelki mieszkańców z kwiatkami 0–10, odkryte ulubione rzeczy
  (ikony; nieodkryte „?”), urodziny, następna nagroda („Przy 6 kwiatkach: specjalne zamówienia”).
- **Na ulicy:** nad mieszkańcem, który dziś nie dostał prezentu, mała ikonka prezentu; w dniu urodzin — balonik.

### 10.6. Drzewko rozwoju Sówki — punkty z przyjaźni (w przyszłości; decyzja z 2026-12-02)

Właściciel: „W przyszłości dodamy jakieś drzewko rozwoju sowy. Punkty do drzewka rozwoju będą powiązane z przyjaźnią
z NPC z miasteczka.”

Drzewko to **stały postęp między wyprawami** z rozdz. 3.6 — dzięki niemu każda kolejna wyprawa jest trochę łatwiejsza,
nawet po nieudanej. Wstępny projekt (szczegóły przy budowie — etapy P4–P5, rozdz. 15):

- **Nazwa i miejsce:** **„Sowie Drzewko”** — drzewko w doniczce w Sowim Domu (stuknięcie otwiera arkusz drzewka)
  i przycisk 🌳 w Przedsionku kopalni (poziom 0), żeby przed wyprawą sprawdzić ustawienie. Węzły drzewka to **pąki** —
  wydany punkt rozwija pąk w liść albo kwiat (drzewko na rysunku rośnie razem z Sówką).
- **Punkty — „listki przyjaźni”:** propozycja — **1 listek za każdy próg przyjaźni 2 / 4 / 6 / 8 / 10 kwiatków**
  u każdego mieszkańca (te same progi co nagrody z rozdz. 10.4), czyli 5 listków od jednej osoby i **60 listków** od
  12 przyjaciół (nowi mieszkańcy — nowe listki). Kwiatki nigdy nie maleją, więc listki nigdy nie przepadają. Listek
  przychodzi z listem od tej osoby („Za naszą przyjaźń — listek do Twojego drzewka!”). (Pytanie 11 — przyjęte 2026-12-02.)
- **Gałęzie (propozycja)** — każda ma **opiekuna** z Sowiogrodu (podpowiada w dymkach, a jego przyjaźń otwiera
  specjalne pąki):

| Gałąź | Opiekun | Przykładowe pąki |
| --- | --- | --- |
| **Korzenie — Wytrwałość** | Klementyna | +1 serduszko (3 stopnie), mikstura leczy o ½ serduszka więcej, przy omdleniu zostaje więcej łupów |
| **Pień — Walka** | Bogna (Kuźnia) | +10% obrażeń (3 stopnie), krótsze odnowienie umiejętności, dłuższy unik |
| **Konary klas** | — | po 3–4 pąki tylko dla jednej klasy: tarcza Wojowniczki zatrzymuje pierwszy cios na poziomie; gwiazdka Czarodziejki odbija się raz od ściany; bicz Poszukiwaczki przyciąga z 4 kafelków, „Nosek do skarbów” dwa razy na poziom |
| **Korona — Skarby** | Henio | więcej rudy z kamieni, częściej skrzynie, Kret Wiesław taniej, **czwarta Iskierka wyprawy do wyboru** |
| **Gałązka Farmy** (przyjęte 2026-12-02) | Flora | drobne ułatwienia na farmie |

- **Pąki od przyjaciół:** część pąków otwiera się dopiero przy przyjaźni z konkretną osobą (np. „Lekcja Bogny” —
  6 kwiatków u Bogny; „Kozi spryt” — 10 kwiatków u kózki Tarczy: kózka w wydarzeniu z pająkami ma +1 serduszko).
- **Przesadzenie drzewka** (zwrot wszystkich listków) — **za darmo**, w każdej chwili poza wyprawą: można próbować
  różnych ustawień pod różne klasy.
- **Umiarkowanie:** całe drzewko daje mniej więcej tyle, co jeden–dwa poziomy ekwipunku z Kuźni (strojenie
  symulatorem); kopalnia musi dać się przechodzić także bez drzewka.
- **Furtka już w etapie 2:** obliczenia walki i łupów (K1, K4) przyjmują listę **modyfikatorów** — dziś pustą — więc
  drzewko i Iskierki wyprawy tylko ją wypełnią, bez przerabiania walki.

---

### 10.7. Wędrowni NPC (w przyszłości, etap 3 — uwaga z 2026-12-03)

Właściciel: „W przyszłości (na etapie przyjaźni z NPC) będę chciał też, żebyś dodał wędrownych NPC, którzy będą
pojawiać się co kilka dni.”

Projekt (do rozwinięcia w etapie 3): co 3–5 dni na 1–2 dni w Sowiogrodzie (albo na farmie) pojawia się wędrowny gość —
np. **Kret Wiesław** z wózkiem (ten z kopalni), **Pszczelarz** z miodem i rojem w kapeluszu, **Sowa-podróżniczka**
z nasionami z dalekich krajów, **Grajek-świerszcz**, **Handlarka ozdób**. Każdy ma przyjaźń (kwiatki, prezenty, ulubione
rzeczy) i coś wyjątkowego: rzadkie nasiona, ozdoby, zadania, plotki o skarbach w kopalni. Kalendarz w domu pokazuje,
kiedy ktoś przyjdzie. Listki drzewka rozwoju (rozdz. 10.6) — także od wędrownych gości.

**Unikatowe ozdoby od wędrowców** (uwaga z 2026-12-03: „Wędrowni NPC (którzy mają być dodani później) też mogą
sprzedawać unikatowe przedmioty kosmetyczne.”). Każdy wędrowiec ma 2–3 ozdoby, których nie ma nigdzie indziej
(czwarte źródło ozdób — rozdz. 18.1; w kodzie już jest miejsce: `source: "wedrowiec"` w katalogu ozdób). Propozycje:
Pszczelarz — ul-domek przy płocie i słoiki miodu na parapecie; Sowa-podróżniczka — globus w chatce, mapa świata na
ścianie, parasol z dalekiego portu nad ławką; Grajek-świerszcz — pozytywka i wiatrowskaz-skrzypce; Handlarka ozdób —
lampiony z papieru, dywan w orientalne wzory; Kret Wiesław — kryształowa ławka i stara latarnia górnicza. Płaci się
Dziupakami albo rzadkimi łupami (ruda, kryształy); wybór zmienia się z każdą wizytą, więc warto zaglądać.

## 11. Zapis (stan Farmy, `SAVE_VERSION` 2)

Nowe pola w stanie Farmy (zasada „nic nie ginie”: tylko dopisujemy; normalizacja jak dziś w `loadState`):

```js
{
  adventure: {                      // dziś null (furtka walki) — od drugiego etapu obiekt kopalni
    mine: {
      unlocked: true,
      best: 23, runs: 12, bosses: 4, goatsSaved: 6, mothsShooed: 380,
      lastRunDay: 41,               // jedna wyprawa na dzień gry (pytanie 4)
      stash: { "bron:miecz-srebrny": 1, "stroj:pancerz-kora": 1, … },   // Skrzynia górnicza
      loadouts: { wojowniczka: { bron, reka, stroj, amulet, pas: [...] }, czarodziejka: {…}, poszukiwaczka: {…} },
      premium: { "kopalnia:packa": 7, "kopalnia:miecz-swietlika": 3 },  // uderzenia / wyprawy (jak premium.tools)
      run: null | { no: 12, cls: "wojowniczka", level: 7, hearts: 9, loot: {…}, boss: { misses: 1 },
                    sparks: ["serduszko", "ruda+"] },   // Iskierki wyprawy (rozdz. 3.6) — znikają z końcem wyprawy
    },
  },
  friends: {                        // dopiero w etapie 3 (przyjaźnie)
    klementyna: { points: 6.25, lastGift: 41, lastTalk: 41, known: ["kozi-lisc", "kaktus"], rewards: [2, 4, 6] },
    …
  },
  tree: {                           // w przyszłości (drzewko rozwoju, rozdz. 10.6)
    spent: { "korzenie:serduszko": 2, "konar-poszukiwaczka:bicz": 1, … },   // wydane listki na pąki
  },                                // zdobyte listki liczone z progów przyjaźni (friends), nie zapisywane osobno
  fossils: ["muszla-humbaka", …],   // gablota
}
```

- **Wyprawa w toku** (`run`) zapisuje się przy wejściu na każdy poziom (natychmiastowy zapis), układ poziomu wynika
  z ziarna — po wczytaniu Sówka jest na początku tego samego poziomu.
- **Dwa telefony:** jak dziś — nowszy zapis (dalszy dzień, potem później zapisany) z pytaniem „Wczytać?”.
- **Reguły Firestore bez zmian** (to wciąż dokument gry `farma`); rozmiar dokumentu rośnie o kilka KB.

---

## 12. Sowia Akademia, Galeria, Rekordy, Dziupla

| Co | Propozycja |
| --- | --- |
| **Metryki Akademii** | `farmaMineDepth` (najgłębiej — najwyższa wartość), `farmaMineRuns`, `farmaBosses`, `farmaGoatsSaved`, `farmaMoths` (przyrosty); w etapie 3 `farmaFriends` (mieszkańcy z 10 kwiatkami) |
| **Zadania dnia** | „Zejdź na poziom 10 kopalni”, „Przepędź 15 ciem”; w etapie 3 „Daj prezent dwóm mieszkańcom Sowiogrodu” |
| **Osiągnięcia** | **Górniczka** (poziom 25), **Pogromczyni Ciem** (5 bossów), **Pasterka kózek** (5 uratowanych kózek), **Kolekcjonerka** (10 skamieniałości); w etapie 3 **Dusza towarzystwa** (3 przyjaciół z 10 kwiatkami) i **Rozłożyste drzewko** (20 listków w drzewku) |
| **Rekordy** | „Najgłębszy poziom kopalni”, „Wyprawy”, „Pokonane Ćmy Księżycowe”; w etapie 3 „Przyjaciele” |
| **Galeria** | 4–6 zdjęć z Pexels: ćmy (np. ćma atlas, ćma księżycowa — *Actias luna*), kryształy, sowa w jaskini/dziupli nocą, kózka na skałach |
| **Dziupla** | ozdoby: lampa-kryształ (sufit), hełm-garnek (zabawka), widok „Kopalnia” (okno), roślinka z kopalni na półkę (Grzyb-lampka) |

> **Zrobione w K9 (2026-12-06):** metryki `farmaMineDepth`, `farmaMineRuns`, `farmaBosses`, `farmaGoatsSaved`, `farmaMoths`,
> `farmaFossils` (stan farmy — najwyższa wartość, więc wyprawy sprzed K9 też się liczą) i `farmaRunDepth` (najgłębiej
> na dzisiejszej wyprawie); zadania dnia „Zejdź na 10. poziom wyprawy” i „Przepędź 15 ciem albo szkodników”; osiągnięcia
> Górniczka (25), Pogromczyni Ciem (5 bossów), Pasterka kózek (5), Kolekcjonerka (**8** skamieniałości — tyle jest
> w grze); w Rekordach „Najgłębszy poziom kopalni”, „Wyprawy”, „Pokonani bossowie wypraw” (wszystkie miejsca),
> „Obronione kózki”, „Skamieniałości w gablocie”; w Galerii 5 zdjęć (65–69: sowa w dziupli, ćma księżycowa, ćma atlas,
> geoda ametystu, kózka na skale); w Dziupli okno „Kopalnia” (10. poziom), Lampa-kryształ (3 bossów), Hełm-garnek
> (10 wypraw) — rysunki w etapie D5; Grzyb-lampka na półce — później (rośliny z nasion kopalni nie są jeszcze
> w katalogu roślin). W „Jak grać?” Farmy 9. karta „Kopalnia i wyprawy”. Szczegóły: `SowiaFarma/docs/Documentation.md`,
> rozdz. 9r.

---

## 13. Technika (propozycja)

| Plik | Rola |
| --- | --- |
| `SowiaFarma/data/mine.js` | strefy, kamienie, rudy, ćmy i pająki (statystyki), boss, wydarzenia, klasy, przedmioty kopalni (klasy, sloty, działanie) |
| `SowiaFarma/sim/mine.js` | czysta logika: generator poziomu z ziarna (z gwarancją dojścia do drabiny), wydarzenia, licznik pecha bossa, łupy (z mnożnikiem klasy), wynik wyprawy, omdlenie |
| `SowiaFarma/sim/combat.js` | czysty krok walki: ruch i ataki stworzeń, obrażenia, odnowienia umiejętności, mikstury — w kroku świata (`gameTime`, pauza); obrażenia, serduszka i łupy liczone z listy **modyfikatorów** (Iskierki wyprawy; w przyszłości drzewko) |
| `SowiaFarma/sim/friends.js` (etap 3) | rozmowy, prezenty (reakcje, urodziny, raz dziennie), progi nagród |
| `SowiaFarma/data/friends.js` (etap 3) | ulubione / nielubiane, urodziny, nagrody, dymki |
| `SowiaFarma/data/tree.js`, `sim/tree.js`, `ui/tree.js` (drzewko, później) | pąki i gałęzie, listki z progów przyjaźni, przesadzenie, modyfikatory dla walki; arkusz drzewka w Sowim Domu i w Przedsionku |
| `SowiaFarma/render/mine.js` | ściany i podłoga stref z pamięci, kamienie, kryształy, cień „sowich oczu” |
| `SowiaFarma/render/creatures.js` | + ćmy, pająki, boss (pozy z pamięci — jak gołębie i dziki) |
| `SowiaFarma/ui/mine.js` | poziom 0, HUD kopalni, przyciski walki, wynik wyprawy |
| `SowiaFarma/ui/friends.js` (etap 3) | księga „Przyjaciele”, tryb prezentu w plecaku |
| `SowiaFarma/render/owl-outfits.js` | stroje klas na Sówce (czapka, hełm, kapelusz, broń przy skrzydle) — warstwy jak dodatki z Garderoby |
| `shared/meta/wypluffki.js` | rzeczy kopalni (`requires: "farma"`, zapasy, `wyjatek: "kopalnia"`), lista „nie sprzedajemy” w teście katalogu |
| `scripts/make-audio.mjs` | motywy `farma-kopalnia`, `farma-walka`, `farma-boss`, `farma-poziom-0`, dżingle i odgłosy |

- **Deterministycznie** (rozdz. 16.2 Analizy 8): losowanie tylko `createRng` z ziarnem — generator i walka dają te same
  wyniki w testach i na dwóch telefonach.
- `features.combat` przełącza kopalnię (do testów i stopniowego wdrażania).
- Furtka walki z Analizy 8 (`creatures.js`, `abilities`, `adventure`) zostaje — kopalnia ją wypełnia, nie przerabia.

---

## 14. Testy

- **Jednostkowe:** generator (1000 poziomów × kilka ziaren — drabina zawsze osiągalna, brak zamkniętych kieszeni, rozmiar,
  strefy co 10 poziomów, wydarzenia ~1/3 i nie dwa razy pod rząd, boss na poziomach podzielnych przez 5 z licznikiem
  pecha), walka (obrażenia klas i broni, zasięg Czarodziejki, odnowienia, mikstury, omdlenie i połowa łupów, Tryb
  Przytulny), ekwipunek (rzeczy innych klas nie dają się założyć — także za Wypluffki; Packa zużywa uderzenia, bronie
  premium — wyprawy), łupy (×1,5 dla Poszukiwaczki), zapis i normalizacja (wyprawa w toku, nieznane pola zostają),
  wygląd (po wyborze klasy Sówka ma strój klasy, po powrocie — swój wygląd z Garderoby), katalog Wypluffków (lista
  „nie sprzedajemy”), Iskierki wyprawy (1 z 3, te same po wczytaniu, znikają z końcem wyprawy); w etapie 3 — przyjaźnie
  (raz dziennie, bez kar, urodziny ×2, progi nagród raz) i drzewko (listki = progi przyjaźni, przesadzenie zwraca
  wszystko, pąki klas działają tylko w swojej klasie, premie z sufitem).
- **Gracz-symulator:** wyprawy różnymi klasami na kilka ziaren — głębokość po 30 dniach, ile Dziupaków z kopalni
  (nie więcej niż ok. 15% dochodu farmy), czy każda klasa dochodzi do strefy Grzybowej.
- **W przeglądarce (5 telefonów):** wejście do kopalni, wybór klasy i rzeczy (rzecz innej klasy wyszarzona), zejście
  drabiną, przepędzenie ćmy stuknięciem, mikstura, pauza w walce (wrogowie stoją), powrót na powierzchnię z łupami,
  wznowienie wyprawy po ponownym otwarciu, zmiana wyglądu Sówki po wyborze klasy (piksele czapki na płótnie); w etapie 3
  — prezent dla mieszkańca i księga „Przyjaciele”.
- **Płynność:** `perf-bench` — scenariusz „boss i 10 ciem” (cel jak Farma: płynnie na telefonie z Analizy 6).

---

## 15. Plan prac

**Etap 2 — kopalnia i walka (teraz; decyzja z 2026-12-02: „Teraz walka.”):**

| Etap | Co | Rozmiar |
| --- | --- | --- |
| **K1** | logika kopalni: generator poziomów, strefy, wydarzenia, łupy, wyprawa, zapis `adventure` + testy i symulator — **gotowe 2026-12-02** (`SowiaFarma/docs/Documentation.md`, rozdz. 9c) | L (5 dni) |
| **K2** | grafika: obrazek do akceptacji (strefy, kamienie, kryształy, ćmy, pająki, boss, **Sówka w strojach trzech klas**, Kuźnia) — **obrazek [`ANALIZA_9_kopalnia_grafiki_K2.png`](ANALIZA_9_kopalnia_grafiki_K2.png) zaakceptowany 2026-12-03 („Akceptuję.”)** | M–L (4 dni) |
| **K3** | wejście z farmy, poziom 0 (klasy ze zmianą wyglądu Sówki, ekwipunek, Skrzynia górnicza), zejście drabiną, powrót, wynik wyprawy — **gotowe 2026-12-03, w normalnej grze** (decyzja właściciela: bez linków testowych, kolejne etapy od razu na `main`; bez walki: ćma odlatuje po stuknięciu do K4) | M–L (4 dni) |
| **K4** | walka: sterowanie, ataki, umiejętności, mikstury, omdlenie, pauza, Tryb Przytulny — **gotowe 2026-12-03, w grze** (`SowiaFarma/sim/combat.js`; boss — K5) | L (5 dni) |
| **K5** | boss Ćma Księżycowa i wydarzenia (kózka i pająki, kupiec, źródełko, zagadka, …), Iskierki wyprawy (wybór 1 z 3) — **gotowe 2026-12-03, w grze** (kupiec to Kret Wiesław; `SowiaFarma/docs/Documentation.md`, rozdz. 9i) | M–L (4–5 dni) |
| **K6** | Kuźnia w Sowiogrodzie, ruda, ulepszenia kilofa i broni, gablota — **gotowe 2026-12-03, w grze** (Kuźnia Kozy Bogny na ulicy przed portem, otwiera się razem z kopalnią; kucie od razu za Dziupaki i rudę z plecaka i skrzyni; kilof po kolei do tęczowego — złoty i tęczowy czasem dają rudę więcej; herbatka; gablota na skamieniałości — ulepszenie w Stolarni, mebel w chatce; rozdz. 9n dokumentacji technicznej) | M (3 dni) |
| **K7** | muzyka i dźwięki kopalni, walki i bossa — **gotowe 2026-12-06, w grze** (4 motywy: Przedsionek przy ognisku, zwiedzanie, walka, boss — przenikanie według tego, czy szkodniki gonią Sówkę; 19 nowych odgłosów i dżingle; ta sama muzyka w kopalni, lesie, grocie i lochach; rozdz. 9p dokumentacji technicznej) | S–M (2 dni) |
| **K8** | Wypluffki: mikstury, Packa, bronie na wyprawy, wygląd — przez zapasy (W8); test katalogu — **mikstury, Packa, Kapeć, bronie na wyprawy i klasy premium (rozdz. 6.5) gotowe 2026-12-03, w grze** (półka Butiku „Sowia Farma · Kopalnia”; rozdz. 9k dokumentacji technicznej); **wygląd (Lampa-humbak, hełm-czajniczek, kapelusz-galaktyka, kapelusz poszukiwaczki z piórem humbaka, Wagonik-rakieta) — gotowe 2026-12-06, w grze** (kupowane raz, zakładane i zdejmowane w Przedsionku; rozdz. 9q) | S–M (1–2 dni) |
| **K5b** | miejsca wypraw (rozdz. 3.7): Ciemny Las, potem Górska Grota i Lochy — tła, szkodniki „cute” (rozdz. 4.8), łupy, bossowie, rekordy miejsc — **drogowskaz i Ciemny Las gotowe 2026-12-03, w grze** (mszyce z siostrami, ślimaki z muszelką i śluzem, gąsienice, ćma bukszpanowa, Królowa Bielinków; rozdz. 9j dokumentacji technicznej); **Górska Grota gotowa 2026-12-03, w grze** (rekord −20; turkucie ryjące pod ziemią, opuchlaki odporne na pociski, rozpędzone chrabąszcze, skałki z górskimi ziołami, Turkuć Olbrzym w kasku górnika; rozdz. 9l); **Lochy pod starym zamkiem gotowe 2026-12-03, w grze** (rekord −30; gruz, beczki, kufry i zbroje z zamkowymi skarbami na targ, dawne monety na posadzce, więcej skrzynek; stonki celujące i szarżujące, przędziorki z pajęczynkami, mączliki krążące wokół Sówki, uciekające wciornastki, Królowa Mszyc z mszycami-dworzankami; rozdz. 9m) | L (6–8 dni) |
| **K9** | Akademia, Rekordy, Galeria, Dziupla, strojenie symulatorem, testy e2e i płynności, dokumentacja → **podgląd do Twoich testów** — **gotowe 2026-12-06, w grze** (rozdz. 12 — „Zrobione w K9”; strojenie: Dziupaki z kopalni 8–12% dochodu farmy, płynność z bossem i 12 ćmami jak przeciąganie po grządkach; liczby walki bez zmian do testów na telefonie; Packa w Sowim Butiku ma rysunek packi; rozdz. 9r dokumentacji technicznej) | M (3 dni) |

**Razem ok. 25–30 dni** (5–6 tygodni roboczych). Kolejność: po F10 (poprawki po Twoich testach F8/F9) i F11 (audyt),
potem K1–K9. Jak przy Farmie: grafiki najpierw na obrazku do akceptacji (K2), testy na telefonie w jednej rundzie po
K9.

**Etap 3 — przyjaźnie, prezenty i drzewko rozwoju Sówki (później):**

| Etap | Co | Rozmiar |
| --- | --- | --- |
| **P1** | logika (kwiatki, prezenty raz dziennie, urodziny, progi), dane ulubionych, testy | S–M (2–3 dni) |
| **P2** | rozmowa i „Daj prezent” na ulicy, tryb prezentu w plecaku, księga „Przyjaciele”, dymki | M (3 dni) |
| **P3** | nagrody za przyjaźń (listy, zniżki, specjalne zamówienia, odwiedziny na farmie), Akademia, dokumentacja | M (2–3 dni) |
| **P4** | drzewko rozwoju — logika: listki z progów przyjaźni, pąki i gałęzie, przesadzenie, modyfikatory w walce i łupach, testy, strojenie symulatorem | M (2–3 dni) |
| **P5** | drzewko w Sowim Domu i w Przedsionku: rysunek rosnącego drzewka, arkusz z gałęziami, listy z listkami, dokumentacja | S–M (2 dni) |

**Etap 4 — Sowia Pralnia i Kuchnia (prośby z 2026-12-03; na razie szkic, pełna analiza po etapie 3):**
Sówka prowadzi pralnię dla mieszkańców — kupuje pralki i suszarki, pierze, suszy i prasuje kosze z praniem za Dziupaki,
serduszka Rangi i kwiatki przyjaźni, później zatrudnia pomocników; w kuchni gotuje z plonów według przepisów kupionych
u mieszkańców — dania sprzedaje albo zjada przed wyprawą (czasowy bonus w kopalni). Szkic:
[`ANALIZA_10_szkic_Farma_Pralnia_i_kuchnia.md`](ANALIZA_10_szkic_Farma_Pralnia_i_kuchnia.md) (pralnia ok. 12–16 dni,
kuchnia ok. 8–10 dni).

**Zagroda z roślinami-zwierzątkami (prośba z 2026-12-03; szkic, pełna analiza razem z Analizą 10):** ulepszenie
farmy w Stolarni — ogrodzona Zagroda, w której zamiast zwierząt rosną rośliny z główkami zwierząt (roślina-krówka —
mleko, roślina-świnka — boczek, roślina-kurka — jajka, roślina-owieczka — serek i wełna); plon co kilka dni, **bez
kozich odmian**; składniki do gotowania w kuchni z etapu 4. Szkic:
[`ANALIZA_11_szkic_Farma_Zagroda.md`](ANALIZA_11_szkic_Farma_Zagroda.md) (ok. 6–8 dni; propozycja: razem z kuchnią).

Farma w wersji demo — na samym końcu (Twoja decyzja z 2026-12-01).

---

## 16. Ryzyka

| Ryzyko | Jak ograniczamy |
| --- | --- |
| walka na małym ekranie jest nieczytelna albo za trudna | wolne ćmy z ostrzeżeniem, celowanie „obok się liczy”, atak ciągły przytrzymaniem, Tryb Przytulny, strojenie symulatorem |
| kopalnia „zjada” farmę (lepiej kopać niż siać) | jedna wyprawa dziennie, mało Dziupaków z kopalni, ruda potrzebna farmie tylko na rzeczy dodatkowe |
| „płać, żeby wygrać” | bronie premium = poziom złotych z Kuźni (poza Packą — kilka uderzeń), test katalogu z listą „nie sprzedajemy” |
| płynność przy wielu ćmach | limit stworzeń, rysowanie z pamięci, scenariusz `perf-bench` |
| zapis w trakcie wyprawy (dwa telefony, zamknięcie aplikacji) | zapis przy każdym poziomie, poziom z ziarna, istniejące pytanie „Wczytać?” |
| rozrost zapisu | dane kopalni — kilka KB; normalizacja i testy jak w Farmie |
| drzewko rozwoju robi kopalnię za łatwą (albo bez przyjaciół — za trudną) | umiarkowane premie z sufitem, kopalnia przechodnia bez drzewka, symulator z pustym i pełnym drzewkiem |

---

## 17. Pytania do właściciela (prostym językiem)

**Wszystkie rozstrzygnięte 2026-12-02** — właściciel: „Zgadzam się ze wszystkimi Twoimi rekomendacjami. Zacznij pracę
nad wdrożeniem etapu z walkami w kopalni.”

| # | Pytanie | Decyzja (2026-12-02) |
| --- | --- | --- |
| 1 | Trzecia klasa | **Poszukiwaczka skarbów**, kapelusz w stylu Indiany Jonesa, bicz (rozdz. 6.3) |
| 2 | Formy klas: żeńskie czy męskie? | **żeńskie** (Wojowniczka, Czarodziejka, Poszukiwaczka skarbów) |
| 3 | Co przy **omdleniu**? | **zostaje połowa łupów z wyprawy** (zaokrąglona w górę); w Trybie Przytulnym — wszystkie |
| 4 | Jedna wyprawa dziennie czy bez limitu? | **jedna wyprawa na dzień gry** |
| 5 | Boss | **40% na co piątym poziomie z „licznikiem pecha”** (na trzecim takim poziomie bez bossa — na pewno) |
| 6 | Gdzie wejście? | **za bramą w Lesie na farmie** |
| 7 | Bronie za Wypluffki | **na 5 wypraw**, Packa — **10 uderzeń** |
| 8 | Dodatek z Garderoby kolidujący z czapką klasy | **chowany na czas wyprawy** (okulary, szalik i plecak zostają) |
| 9 | „Iskierki wyprawy” | **tak** — wybór 1 z 3 wzmocnień na jedną wyprawę (rozdz. 3.6) |
| 10 | Drzewko rozwoju — gdzie działa? | **głównie kopalnia + mała Gałązka Farmy** (rozdz. 10.6) |
| 11 | Listki do drzewka | **1 listek za każdy próg 2 / 4 / 6 / 8 / 10 kwiatków** (60 razem), **przesadzenie za darmo** |
| — | Kolejność przyjaźnie / kopalnia | najpierw walka (etap 2), przyjaźnie i drzewko w etapie 3 |

---

## 18. Personalizacja farmy, szklarni i miasta (uwaga z 2026-12-03)

Właściciel: „Dodaj więcej elementów customizacyjnych na farmie, szklarni i w mieście.”

Etap **F12** — **zrobione 2026-12-03** (`SowiaFarma/docs/Documentation.md`, rozdz. 9g; Przytulne Gniazdko Oli ma
nowe ozdoby w grupach, wszystko widać od razu w grze):

- **Farma:** kolor i styl płotu, skrzynka na listy, ławka, karmnik dla ptaków, fontanna albo posąg sowy, huśtawka na
  drzewie, girlanda świetlna, kwietniki przy domu, wycieraczka, chorągiewki.
- **Szklarnia:** kolor ramy, girlanda lampek, podłoga (kafelki / deski), tabliczka z nazwą, dekoracyjne doniczki,
  zegar.
- **Sowiogród:** ozdoby, którymi Sówka „dziękuje” miastu (widać je na ulicy): kwiaty w donicach w wybranym kolorze,
  girlanda chorągiewek nad ulicą, ławka Sówki w porcie, fontanna na placyku, ozdobne latarnie.

### 18.1. Balans ozdób — skąd są (uwaga z 2026-12-03; etap F13 — zrobione 2026-12-03)

Właściciel: „Zrób tak, żeby był balans w ozdobach. Część jako nagrody za walkę, część za Dziupaki a część za
Wypluffki. Wędrowni NPC (którzy mają być dodani później) też mogą sprzedawać unikatowe przedmioty kosmetyczne.”

Zasada: **Dziupaki** — podstawa (kolory, meble, codzienne ozdoby); **wyprawy** — trofea w klimacie kopalni (kryształy,
ćmy, wagonik), których nie da się kupić; **Wypluffki** — ozdoby „luksusowe” i zabawne (tęcza, galaktyka, złoto,
grzybek), tylko wygląd — tyle samo Przytulności co podobne za Dziupaki; **wędrowcy** (etap 3) — unikaty z wizyt.
Ozdoby F12 nie były jeszcze w grze, więc część od razu przeniesiona do wypraw i Butiku (nikt ich nie kupił).

| Źródło | Teraz (F13) | Po K5b i etapie 3 (plan) |
|---|---|---|
| **Za Dziupaki** (Gniazdko) | 41 (+ łóżko) — m.in. dachy, ścieżki, płotki, tapety, dywany, ławki, donice | ok. 41–45 |
| **Nagrody z wypraw** | 9: Latarenki-ćmy, Księżycowy dywan, Posąg sowy (1., 2., 3. boss); Kryształowa lampa, Tapeta w kryształki, Złota rama szklarni (skrzynie-zagadki); Wagonik z kryształami (kózka); Kryształowy płotek (10. poziom), Kryształy w donicach (20. poziom) | ok. 18 — każde miejsce wypraw (Ciemny Las, Grota, Lochy) i jego boss dorzucą 2–3 trofea (np. lampiony-świetliki, kryształowe sople, herb z zamku) |
| **Sowi Butik (Wypluffki)** | 8: Gałąź ze złotymi liśćmi, Dach-grzybek, Tapeta-galaktyka, Tęczowy dywan, Tęczowy płotek, Skrzynka-sówka, Fontanna z sówką, Girlanda świateł | ok. 11 — z rysunkami Strachów (pirat, robot) i Kózki-maskotki |
| **Wędrowni kupcy** (etap 3) | — | ok. 8–12 unikatów (rozdz. 10.7) |

W grze: w Przytulnym Gniazdku widać wszystkie ozdoby; za Dziupaki — „Kup”; z wypraw — podpis, za co je dostać; z Butiku
— „Z Sowiego Butiku (Wypluffki)”; zdobyta — „Masz” i „Ustaw”. Nagrody z wypraw trafiają do Sówki od razu (nie
przepadają przy omdleniu). Szczegóły — `SowiaFarma/docs/Documentation.md`, rozdz. 9h.

## 19. Kozie odmiany roślin (plan — prośba z 2026-12-03)

Właściciel: „Dopisz też, że będę chciał więcej roślinek podobnych do kozy (jak Kozi Kalafior), które mają ok 10% szansy
na zastąpienie zwykłej odmiany (Kalafior zostaje 20%).”

- **Zasada:** przy siewie zwykłej rośliny z szansą **ok. 10%** wyrasta jej **kozia odmiana** (ten sam mechanizm co
  Kozi kalafior — „niespodzianka przy siewie”, los z ziarnem, ten sam czas wzrostu; do etapu 2 wygląda i nazywa się jak
  zwykła roślina, od etapu 3 wychodzi główka kózki). **Kalafior → Kozi kalafior zostaje 20%.**
- **Propozycje** (do wyboru przy wdrożeniu): Kozia dynia (dynia z rogami i bródką), Kozi słonecznik (kozia buzia
  w środku kwiatu), Kozia kapusta (główka w liściach jak w chuście), Kozia truskawka, Kozia rzodkiewka, Kozi tulipan.
- **Nagroda:** plon ok. 10–15% droższy od zwykłego; każda kozia odmiana — nowa roślina w kolekcji (Galeria, Akademia).
- **Wyjątek:** rośliny-zwierzątka z Zagrody ([szkic Analizy 11](ANALIZA_11_szkic_Farma_Zagroda.md)) **nie mają kozich
  odmian** (prośba z 2026-12-03).
- **Tajemnica:** jak przy Kozim kalafiorze (decyzja z 2026-11-30) — opis tylko w dokumentacji technicznej i w Analizach;
  **nie** w README ani w „Jak grać?” w grze. Gracz odkrywa kozie odmiany sam na grządce.
- **Kiedy:** osobny mały etap po kopalni (propozycja: razem z etapem 3 albo jako przerwa między K-etapami); każda
  odmiana potrzebuje rysunku (obrazek do akceptacji jak przy F3/K2).

---

## Załącznik A. Przykładowa wyprawa

1. **Dzień 41, lato.** Sówka podlewa pole, potem leci za bramę w Lesie. Wejście do kopalni: „Wyprawa nr 12”.
2. **Poziom 0.** Wybiera **Wojowniczkę** (6 serduszek) — Sówka od razu ma hełm-garnek z piórkiem i tarczę z liścia;
   zakłada srebrny miecz (pojawia się w skrzydle), tarczę z kory, amulet „Piórko”, na pas
   2 mikstury (z Sowiego Banku — odebrane rano). Miecz Świetlika z Butiku zostaje w Skrzyni (oszczędza wyprawy).
   „Schodzę!”.
3. **Poziomy 1–4.** Ćmy-pyłki, kamienie z miedzią. Na poziomie 3 — **kózka Tarcza i pająki**: 45 s obrony, kózka cała,
   prezent: srebrna ruda.
4. **Poziom 5 — boss!** Ćma Księżycowa, trzy fazy. Jedna mikstura. Wygrana — skrzynia bossa: amulet „Kawowe ziarenko”
   i Lampa-ćma (ozdoba farmy) — oraz **Iskierka wyprawy** do wyboru z trzech: Sówka bierze „+1 serduszko” (do końca
   tej wyprawy).
5. **Poziomy 6–9.** Kryształowa komnata na 7 (dużo kryształów), na 9 drabina ukryta — rozbija kamienie.
6. **Poziom 10 — Kryształowa strefa**, nowa muzyka, ćmy pancerne. Serduszka: 2. Sówka stuka **↑ Na powierzchnię** →
   „Wracam”.
7. **Wynik:** najgłębiej −10, 34 ćmy, 1 boss, 1 kózka, łupy: 18 miedzi, 6 srebra, 9 kryształów, Grzyb-lampka (nasiona),
   skamieniałość „odcisk sowiej łapki”. Sówka zdejmuje hełm-garnek i wraca do swojego wyglądu. Nazajutrz: Kuźnia
   (złoty miecz? brakuje jeszcze 4 złotych rud…). W etapie 3 kryształ błękitny będzie świetnym prezentem dla Henia.
