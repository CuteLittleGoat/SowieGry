# Analiza 14 — Sowia Farma: mrozy i kozie odmiany roślin

> Data: 2026-12-21 · Status: **plan według moich rekomendacji** (Twoje zasady: „Realizuj część po części według
> swoich rekomendacji, nie czekaj na moje odpowiedzi”; zgoda na mrozy z 2026-12-15 — „rośliny za Wypluffki mają być
> całoroczne”; prośba o kozie odmiany z 2026-12-03) · Gra: Sowia Farma · Zadania: `STAN_PRAC.md`, punkty 6.3 i 6.10
> (kolejność 5. w punkcie 6.14) · Wcześniejsze analizy: Analiza 8, rozdz. 5.5 (furtka „mróz” — plik usunięty
> 2026-12-07, treść w historii repozytorium), [Analiza 9](ANALIZA_9_Farma_etap_2_Kopalnia_i_przyjaznie.md), rozdz. 19.
> **Kozie odmiany to niespodzianka:** opis tylko tutaj, w `STAN_PRAC.md`, w dokumentacji technicznej i w atlasie —
> nigdy w README ani w tekstach gry.

---

## 0. Skrót

- **Mróz:** pierwszej zimowej nocy na polu i w ogrodzie marzną rośliny, które nie są w swojej porze roku i nie mają
  cechy „przetrwa zimę” (`zimuje`). Szklarnia, dom, palmiarnia, akwarium-staw i Zagroda — bez mrozu. Rośliny za
  Wypluffki (Kalafior, Kozi kalafior) rosną cały rok, więc mróz ich nigdy nie rusza.
- **Ostrzeżenia:** list Wujka Romana „Idą mrozy” (raz, 5 dni przed pierwszą zimą), co roku linijka na karcie
  „Poranek” w ostatnich dniach jesieni, ostrzeżenie w oknie „Kończysz dzień?” przed mroźną nocą, dopisek w prognozie
  i w opisie rośliny („przetrwa zimę” / „nie przetrwa zimy na polu”).
- **Ochrona:** zebrać plon; wykopać roślinę (nasiono wraca do plecaka) i posadzić w szklarni; albo założyć na nią
  **Słomiany kapturek** (nowa rzecz u Klementyny jesienią i zimą) — roślina pod kapturkiem przesypia zimę.
- **Łagodnie:** mróz działa dopiero w tej zimie, przed którą przyszedł list z ostrzeżeniem (gracz, który jest już
  w zimie albo tuż przed nią, tę zimę ma bez mrozu); Tryb Przytulny mrozy wyłącza; resztki zmarzniętych roślin
  trafiają do kompostownika.
- **Kozie odmiany:** 6 nowych roślin — Kozia rzodkiewka, Kozi tulipan, Kozia truskawka, Kozi słonecznik, Kozia dynia
  i Kozia kapusta. Każda wyrasta w około 10% siewów zwykłej rośliny (Kozi kalafior zostaje 20%), do 2. etapu wygląda
  jak zwykła, od 3. widać kózkę. Plon o 12% droższy, pory roku i „przetrwa zimę” — jak u zwykłej rośliny.

## 1. Prośby (dosłownie)

- 2026-11-24 (Analiza 8, pytanie 1): „być może wprowadzimy sezonowe rośliny i w przyszłości niektóre rośliny nie
  przetrwają zimy”.
- 2026-12-15 (zgoda na punkt 6.3): rośliny za Wypluffki mają być całoroczne (mróz ich nie rusza).
- 2026-12-03 (Analiza 9, rozdz. 19): „Dopisz też, że będę chciał więcej roślinek podobnych do kozy (jak Kozi
  Kalafior), które mają ok 10% szansy na zastąpienie zwykłej odmiany (Kalafior zostaje 20%).”
- 2026-12-03: roślinki-zwierzątka z Zagrody nie mają kozich odmian.

## 2. Co już jest (stan z 2026-12-21)

- Pory roku po 28 dni; poza swoją porą roślina na polu i w ogrodzie „zasypia” (nie rośnie, nie usycha). Siać można
  tylko w porze rośliny (`sowProblem` — „nie-ta-pora”).
- Katalog ma pole `zimuje` (21 roślin pola i ogrodu), a noc — regułę mrozu wyłączoną flagą `FEATURES.frost = false`
  (`sim/day.js`, `growNight`): roślina poza porą w zimie, bez `zimuje`, znika z grządki.
- „Wykop” oddaje nasiono rośliny (grządka zostaje przekopana); szklarnia przyjmuje rośliny pola i ogrodu i nie ma pór
  roku. Karta „Poranek” już podpowiada przy śpiących roślinach: „można je wykopać albo przenieść do szklarni”.
- Kozi kalafior: `SURPRISES.kalafior` (20%), roślina z `from: "kalafior"`, `shownPlant` pokazuje Kalafior do etapu 2,
  sekretny prezent Klementyny i Bogny (`secret`), rysunek rodziny `koziLisc`.

## 3. Mróz — projekt

### 3.1. Kiedy i co marznie

- **Noc po 1. dniu zimy** (reguła liczy porę dnia, który się kończy — więc pierwszego zimowego ranka rośliny jeszcze
  stoją i gracz ma cały dzień, żeby je ratować). Każdej kolejnej zimowej nocy reguła działa tak samo, ale w praktyce
  nie ma już czego mrozić (poza porą nie da się siać).
- Marznie roślina **na polu i w ogrodzie**, **poza swoją porą roku**, **bez `zimuje`**, **bez kapturka**, a także
  dojrzała, której nikt nie zebrał. Nigdy: rośliny za Wypluffki (`unlock.premium` — dziś Kalafior i Kozi kalafior,
  i tak całoroczne), szklarnia, dom, palmiarnia, akwarium-staw, Zagroda.
- Po mrozie grządka zostaje przekopana (nawóz znika razem z rośliną, jak przy „Wykop”); jeśli stoi kompostownik,
  każda zmarznięta roślina to +1 resztka do kompostu.
- Karta „Poranek”: „Mróz w nocy: zmarzły 3 rośliny (Pomidor × 2, Dalia) — resztki trafiły do kompostownika.”

### 3.2. Ostrzeżenia

- **List Wujka Romana „Idą mrozy”** — raz, rano 24. dnia jesieni (5 dni przed zimą; jeśli gracz ma już ten dzień za
  sobą, list przychodzi następnego ranka jesieni). Treść: zimę na polu i w ogrodzie przetrwają tylko rośliny
  zimujące (płatek śniegu przy nasionach), resztę trzeba zebrać, wykopać (nasiono wraca) albo przykryć kapturkiem;
  w szklarni i w domu mróz nie straszny. W kopercie: 2 Słomiane kapturki.
- **Co roku:** od 26. dnia jesieni karta „Poranek” przypomina „Za N dni zima — X roślin na polu i w ogrodzie nie
  przetrwa mrozu.”; 1. dnia zimy: „Dziś w nocy pierwszy mróz!”.
- **„Kończysz dzień?”** przed mroźną nocą: „Tej nocy mróz: 3 rośliny nie przetrwają (Pomidor × 2, Dalia).”
- **Prognoza** (arkusz „Pogoda”): w ostatnim tygodniu jesieni dopisek „Pierwszy mróz: za N dni”.
- **Opis rośliny** (przytrzymanie kafelka) jesienią i zimą na polu i w ogrodzie: „Przetrwa zimę.” albo „Nie przetrwa
  zimy na polu — zbierz ją, wykop albo przykryj kapturkiem.”; nasiona w sklepie i w plecaku — ikonka płatka śniegu
  przy roślinach zimujących (rysowana, styl Sowiego Świata).

### 3.3. Słomiany kapturek

- Nowa rzecz w Kozim Sklepiku (grupa z nawozami) jesienią i zimą, **15 Dziupaków**; 2 sztuki w liście Wujka.
- Na pasku jak nawóz: stuknięcie rośliny na polu albo w ogrodzie zakłada kapturek (`tile.cover`). Roślina pod
  kapturkiem nie marznie i śpi dalej; rośnie normalnie w swojej porze. Kapturek spada (do kompostu albo znika)
  rano 1. dnia wiosny albo przy zbiorze lub wykopaniu.
- Rysunek: słomiany dzwonek z wiązanym czubkiem nałożony na roślinę; zimą z czapką śniegu. Ikonka w plecaku.

### 3.4. Łagodny start („nic nie ginie”)

- Nowe pole zapisu `state.frost = { warned, frozen }` (dzień listu i licznik zmarzniętych roślin) — tylko dopisane.
- Mróz działa w zimie, która zaczyna się co najmniej 3 dni po liście z ostrzeżeniem. Zapis, który po aktualizacji
  jest w zimie albo w ostatnich dniach jesieni, tę zimę ma po staremu (rośliny śpią) — list przyjdzie przed kolejną.
- Tryb Przytulny: bez mrozu (jak dotąd rośliny tylko śpią); ostrzeżenia wtedy milczą.
- Symulator (`sim/bot.js`): przed mrozem zbiera i wykopuje zagrożone rośliny; pomiar „przed / po” na 224 dniach.

## 4. Kozie odmiany — projekt

| Odmiana          | Wyrasta z  | Gdzie, pora               | Cena plonu (zwykła +12%) | Rysunek od 3. etapu                             |
| ---------------- | ---------- | ------------------------- | ------------------------ | ----------------------------------------------- |
| Kozia rzodkiewka | Rzodkiewka | pole, wiosna              | 32 (29)                  | różowa bulwa z główką kózki, różki z natki      |
| Kozi tulipan     | Tulipan    | ogród, wiosna             | 72 (64)                  | kielich tulipana z kozią buzią i bródką         |
| Kozia truskawka  | Truskawka  | pole, wiosna–lato, zimuje | 39 (35)                  | truskawka-kózka z białymi kropkami i różkami    |
| Kozi słonecznik  | Słonecznik | pole, lato                | 196 (175)                | kozia buzia w środku kwiatu, płatki jak grzywka |
| Kozia dynia      | Dynia      | pole, jesień              | 392 (350)                | dynia z różkami, uszkami i bródką z wąsa        |
| Kozia kapusta    | Kapusta    | pole, jesień, zimuje      | 235 (210)                | główka kózki w liściach jak w chuście           |

- Szansa **10%** przy każdym siewie zwykłej rośliny (los z ziarnem miejsca i siewu — jak Kozi kalafior); Kalafior →
  Kozi kalafior zostaje **20%**. Roślinki-zwierzątka nigdy (`noSurprise`).
- Ten sam czas wzrostu, odrastanie, pory roku i `zimuje` co zwykła roślina (mróz bez ukrytych wyjątków). Do 2. etapu
  wygląda i nazywa się jak zwykła (`shownPlant`), „Wykop” oddaje nasiono zwykłej rośliny (`from`).
- Każda odmiana to nowa roślina w zielniku (osiągnięcia „Zielnik” w Sowiej Akademii) i sekretny prezent kóz
  (Klementyna i Bogna — „Ojej, …”), bez wpisów w zamówieniach, hicie dnia i sklepie.
- Rysunki: najpierw podgląd dla Ciebie (bez czekania na odpowiedź, poprawki po numerze ID), potem gra i atlas
  (oznaczone w atlasie jako niespodzianka).

## 5. Etapy

1. **M1 — mróz:** reguła nocy, `state.frost`, list Wujka, karta „Poranek”, „Kończysz dzień?”, prognoza, opis
   rośliny, Tryb Przytulny, testy; symulator.
2. **M2 — Słomiany kapturek:** rzecz, sklep, zakładanie, rysunki, testy na telefonach.
3. **M3 — kozie odmiany:** podgląd rysunków, katalog, niespodzianki przy siewie, prezenty, testy.
4. **Atlas** — osobnym commitem po każdym etapie z grafikami; na koniec wpis w `STAN_PRAC.md`.

## 6. Rekomendacje (robię tak, chyba że zmienisz)

1. Mróz tylko na polu i w ogrodzie, raz na zimę, w noc po 1. dniu zimy — **tak**.
2. Mróz dopiero po liście z ostrzeżeniem (co najmniej 3 dni przed zimą) — **tak** (nikt nie straci roślin bez
   ostrzeżenia).
3. Słomiany kapturek: 15 Dziupaków, jednorazowy, Kozi Sklepik jesienią i zimą — **tak**.
4. Resztki zmarzniętych roślin do kompostownika — **tak**.
5. Tryb Przytulny bez mrozu — **tak** (jak w Analizie 8).
6. Wszystkie 6 kozich odmian z Analizy 9 — **tak**; cena plonu +12%; pory roku i „przetrwa zimę” jak zwykła roślina.
7. Kozie odmiany jako sekretne prezenty Klementyny i Bogny — **tak**.
