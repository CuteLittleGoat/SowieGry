# Sowie Eventy — dokumentacja techniczna

Eventy obejmujące gry SowieGry: „Kto liże cukierki?” z Sową Noir (wskazówki w siedmiu grach) i „Eliksir Dobrego Hu-hu”
z Sową Alchemik (zbieranie na Farmie, w nagrodę gra Sowie Fiolki), „Listy z Wysokiej Dziupli” z Sową Czarodziej (osiem
listów do ośmiu postaci), „Bunt Tostera 3000” z Sową Cyberpunk (walka na Farmie, w Neonowie) i „Ostatnia czysta skarpetka”
z Sową Postapo (zapasy i pranie na Farmie, w nagrodę nowa postać na wyprawy). Plany i decyzje:
`Analizy/ANALIZA_15_Sowie_Eventy_Sowa_Noir.md`, `Analizy/ANALIZA_16_Sowie_Fiolki_Sowa_Alchemik.md`,
`Analizy/ANALIZA_18_Listy_z_Wysokiej_Dziupli.md`, `Analizy/ANALIZA_19_Bunt_Tostera_3000.md`
i `Analizy/ANALIZA_20_Ostatnia_czysta_skarpetka.md`. Instrukcja dla gracza i admina: `README.md`.

## Pliki

```text
SowieEventy/
  package.json          {"type": "module"}
  rejestr.js            EVENTY — lista eventów, eventById(id)
  silnik/stan.js        czyste funkcje: postęp edycji, liczniki, ulga, nagrody, działający event
  sceny.js              scenyEventu(id) → { fabula, grafiki, final, style?, okno? } — dla Dziupli i okna zadań w grze
  silnik/gra.js         createTropy() — jedyne, co gry importują na starcie
  silnik/znajdzka.js    createZnajdzka() — rysunek wskazówki na płótnie gry zręcznościowej
  silnik/dziupla.js     createGosc() — okno, karta sprawy, lupy i Teczka w Dziupli
  silnik/podejrzani.js  PODEJRZANI — finał „kto jest winny”
  silnik/zbiory.js      wiersz zadania `zbior` i okno zadań w grze, dołączanie stylów
  silnik/eventy.css     wspólne style (dołącza je dziupla.js albo zbiory.js)
  silnik/panel.js       karta „Sowie Eventy” w panelu admina
  noir/event.js         event „Kto liże cukierki?”: wskazówki, progi, teksty, rysunek lupy
  noir/fabula.js        zlecenie, podejrzani, finał, napisy
  noir/grafiki.js       rysunki SVG do Dziupli
  alchemik/event.js     event „Eliksir Dobrego Hu-hu”: pięć esencji, rysunki fiolki i kociołka, zdania panelu
  alchemik/fabula.js    zlecenie, napisy Księgi receptur, finał, okno kociołka
  alchemik/grafiki.js   rysunki SVG do Dziupli i okna kociołka
  alchemik/final.js     FIOLKI — finał: sortowanie fiolek (moduły gry Sowie Fiolki)
  alchemik/alchemik.css wygląd Księgi receptur i finału
  czarodziej/event.js       event „Listy z Wysokiej Dziupli”: osiem listów, progi, odpowiedzi adresatów, rysunek koperty
  czarodziej/adresaci.js    rysunki adresatów i skrzynki — używają ich gry i Dziupla
  czarodziej/fabula.js      zlecenie, treść listów, zaklęcia, zakończenie, napisy
  czarodziej/grafiki.js     rysunki SVG do Dziupli
  czarodziej/final.js       ZAKLECIA — finał: trzy zaklęcia rysowane po gwiazdkach
  czarodziej/czarodziej.css wygląd torby z listami, czytanego listu i finału
  cyberpunk/event.js        event „Bunt Tostera 3000”: pięć zadań w Neonowie, rysunki grzanki i windy
  cyberpunk/fabula.js       zlecenie, hasło, zakończenie, napisy
  cyberpunk/grafiki.js      rysunki SVG do Dziupli i okna windy
  cyberpunk/final.js        HASLO — finał: powtórz hasło Prezesa Tostera
  cyberpunk/cyberpunk.css   neonowy wygląd arkusza, okna windy i finału
  postapo/event.js          event „Ostatnia czysta skarpetka”: sześć skrzynek i wielkie pranie, rysunki skrzynki i wanny
  postapo/fabula.js         zlecenie, napisy wanny, skarpetki, zakończenie
  postapo/ubrania.js        rysunki sześciu ubrań i skarpetek — używają ich wanna, Dziupla i finał
  postapo/wanna.js          okno wanny na Farmie: szorowanie palcem
  postapo/grafiki.js        rysunki SVG do Dziupli
  postapo/final.js          SKARPETKI — finał: skarpetki do pary
  postapo/postapo.css       piaskowy wygląd arkusza, okna wanny i finału
```

Gry i Dziupla nie znają szczegółów eventu: pytają silnik, a silnik czyta dane z `rejestr.js`.

## Edycje i zapis

Jeden event działa naraz: dopóki któryś trwa, drugiego nie da się włączyć ani powtórzyć (uwaga K23, 2026-12-29) — blokuje
to i panel, i zapis w `SowieCloud.eventy` (`inny-event`). Każde „Powtórz od nowa” to nowa **edycja** z numerem 1, 2, 3… Sterowanie jest w `sowiegry/meta`
(`shared/sowie-cloud.js`, `SowieCloud.eventy` — opis w `docs/Documentation.md`), a postęp w profilu:

```text
profil.eventy.postep.<event>.e<edycja> = {
  start,                                   czas przyjęcia sprawy (ms)
  wskazowki: { <wskazówka, esencja albo list>: czas },
  liczniki: { <wskazówka, esencja albo list>: { baza, zrobione } },   w evencie z praniem także `kosze` (dodatkowe mydło)
  proby: { <wskazówka>: liczba },          biegi bez wskazówki (ulga)
  final                                    czas rozwiązania sprawy
}
profil.eventy.nagrody = { "skorka:noir": czas, "gra:fiolki": czas, "skorka:alchemik": czas,
                          "skorka:czarodziej": czas, "skorka:cyberpunk": czas,
                          "skorka:postapo": czas, "klasa:postapo": czas }  na zawsze, poza edycjami
```

Nowa edycja zaczyna od pustego `e<N>`. Starych edycji i nagród nic nie kasuje. Zapis profilu wysyła tylko zmienione pola,
więc wskazówki z dwóch telefonów się sumują.

## `noir/event.js` — dane eventu

`NOIR = { id, nazwa, gosc, gotowy, nagrody, piorkaZaPowtorke, znajdzka: { nazwa, czeka, svg }, panel, wskazowki }` (te same pola ma
każdy event; `przedmiot` i `znajdzka.polowa` — tylko event ze zbieraniem):

- `znajdzka` — `nazwa` („Wskazówka!”) zaczyna napis po znalezieniu, `czeka` („Jest tu wskazówka!”) mówi czytnikowi ekranu,
  że coś czeka na podniesienie, `svg` to rysunek w grach i znaczek na kartach;

- `nagrody` — lista nagród na zawsze: `"skorka:<id>"` (strój), `"gra:<id>"` (gra do zdobycia) i `"klasa:<id>"` (postać na
  wyprawy Sowiej Farmy);
- `panel` — zdania panelu admina: `rozwiazal`, `czego` („wskazówek”), `nieprzyjal`, `zdobyte`, `wylaczenie`, `powtorka`;
- `wskazowki` — zadania eventu. Zadanie ma `id`, `gra` (identyfikator gry w bazie), `typ`, `tytul`, `tresc`, `podpowiedz`
  i pola typu. Dwa pola są dla chętnych: `svg` — własny rysunek zadania w grze zamiast `znajdzka.svg`, `wGrze` — nazwa
  rzeczy czekającej w grze zamiast `znajdzka.nazwa` (skrzynka na ulicy Sowiogrodu):

| `typ`      | Pola                                                      | Znaczenie                                                                                                                                                                              |
| ---------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bieg`     | `od`, `co`, `ulga: { o, min, odWyniku }`, `przypomnienie` | znajdźka w jednym biegu od `od` metrów; przegapiona wraca co `co` metrów; po biegu ≥ `odWyniku` bez wskazówki próg spada o `o`, do `min`                                               |
| `licznik`  | `cel`                                                     | wskazówka czeka po `cel` powtórzeniach od startu edycji                                                                                                                                |
| `zbior`    | `cel`, `licznik`                                          | zapisuje się samo po `cel` sztukach od startu edycji (np. 12 warzyw); w połowie i na końcu gra pokazuje napis; do napisu w połowie służy `znajdzka.polowa`                             |
| `skrzynka` | `cel`, `licznik`, `miejsce`, `kafelek`                    | leży w świecie gry, gdy licznik (noce) dojdzie do `cel` od startu edycji — przy 0 od razu — i czeka, aż gracz ją podniesie; `miejsce` (`farma`, `miasto`, `las`) i `kafelek` czyta gra |

Zadanie `zbior` z polem `pranie: true` robi się inaczej: nie liczy go gra, tylko okno wanny (`wypierz()`), a `mydlo` to
nazwa licznika gry, który daje dodatkowe mydło.

Gdy gra podaje kilka liczników naraz (Sowia Farma), pole `licznik` mówi, który z nich liczy zadanie: `paragon` ma
`licznik: "noce"`.

| Wskazówka    | Gra         | Próg                                                      |
| ------------ | ----------- | --------------------------------------------------------- |
| `papierek`   | `runner`    | bieg od 2100 m, co 300 m, ulga 250 m do 1100 m (≥ 500 m)  |
| `dziki`      | `sowa3`     | bieg od 2800 m, co 250 m, ulga 600 m do 1600 m (≥ 1200 m) |
| `rekawiczka` | `jumper`    | bieg od 450 m, co 60 m, ulga 75 m do 200 m (≥ 100 m)      |
| `siersc`     | `ogrody`    | 2 złapane złote kózki                                     |
| `mlask`      | `szklarnia` | 3 zamówienia                                              |
| `truskawka`  | `trojki`    | 2 wygrane plansze                                         |
| `paragon`    | `farma`     | 3 noce                                                    |

`gotowy` — `NOIR` ma `true` (od etapu 7): panel admina może go włączyć. Event w przygotowaniu ma `false`: na prawdziwej
bazie panel go nie włączy, a strony nie pokażą; na emulatorze i w pamięci (`?cloud=memory`) działa, żeby dało się go
testować.

`LUPA_SVG` — znajdźka 40 × 40: szkło `#f1eff4` ze złotą obwódką `#ffc933`, ciemny kontur `#3b2f4a`, szara rączka
i wykrzyknik.

## `alchemik/event.js` — „Eliksir Dobrego Hu-hu”

`ALCHEMIK` — gość „Sowa Alchemik”, `nagrody: ["gra:fiolki", "skorka:alchemik"]`, `piorkaZaPowtorke: 15`,
`gotowy: true`, `znajdzka: { nazwa: "Esencja gotowa!", polowa: "Połowa fiolki!", svg: FIOLKA_SVG }` (znaczek na karcie
Farmy i karcie eventu), `przedmiot: { nazwa: "Kociołek Sowy Alchemik", svg: KOCIOLEK_SVG }`. Wszystkie zadania są rodzaju `zbior`
i w grze `farma`; każde ma `kolor` — identyfikator koloru z `SowieFiolki/config.js`, ten sam w Księdze, kociołku i finale:

| Esencja       | Nazwa              | `licznik`  | Cel | Kolor          | Co się liczy                              |
| ------------- | ------------------ | ---------- | --- | -------------- | ----------------------------------------- |
| `zielona`     | Chrupiąca zieleń   | `plony`    | 12  | `zielony`      | zebrane warzywa i owoce                   |
| `rozowa`      | Kwiatowy rumieniec | `kwiaty`   | 5   | `rozowy`       | zebrane kwiaty (ogród i donice)           |
| `bursztynowa` | Leśny bursztyn     | `las`      | 8   | `pomaranczowy` | znalezione runo                           |
| `granatowa`   | Księżycowy pył     | `noce`     | 3   | `granatowy`    | przespane noce                            |
| `zlota`       | Brzęk Dziupaków    | `sprzedaz` | 15  | `cytrynowy`    | sprzedane sztuki (skrzynka, targ, sklepy) |

Farma niczego nie zabiera: liczy to, co gracz i tak robi. Skąd bierze liczniki, opisuje `SowiaFarma/docs/Documentation.md`,
rozdz. 9zzu.

## `czarodziej/event.js` — „Listy z Wysokiej Dziupli”

`CZARODZIEJ` — gość „Sowa Czarodziej”, `nagrody: ["skorka:czarodziej"]`, `piorkaZaPowtorke: 15`, `gotowy: true`,
`znajdzka: { nazwa: "List doręczony!", czeka: "Ktoś tu czeka na list!", polowa: "Ktoś już idzie po list!", svg: KOPERTA_SVG }`.
W każdej grze oprócz Sowich Fiolek (to nagroda innego eventu) jeden adresat czeka na jeden list:

| List       | Adresat i gra                      | Próg                                                         | W grze widać                                    |
| ---------- | ---------------------------------- | ------------------------------------------------------------ | ----------------------------------------------- |
| `dymek`    | Pan Dymek, `runner`                | bieg od 1200 m (Miasto), co 300, ulga 200 do 600 (≥ 400 m)   | dymek z twarzą na trasie                        |
| `dzik`     | Dzik z festiwalu, `sowa3`          | bieg od 1500 m (2. plansza), co 250, ulga 250 do 750 (≥ 500) | głowa dzika na torze                            |
| `chmurka`  | Chmurka Kapka, `jumper`            | bieg od 300 m, co 60, ulga 50 do 150 (≥ 80 m)                | chmurka z kroplami nad platformą                |
| `kozka`    | Złota Kózka, `ogrody`              | 1 złapana złota kózka                                        | koperta przy następnej kózce                    |
| `sasiadki` | Sąsiadki zza ściany, `szklarnia`   | 2 zamówienia                                                 | koperty na kartach zamówień                     |
| `myszka`   | Myszka spod kafelka, `trojki`      | 2 wygrane plansze                                            | Myszka wygląda spod kafelka                     |
| `roman`    | Wujek Roman, `farma` (`noce`)      | 2 noce                                                       | „Skrzynka na listy Wujka Romana” w Sowiogrodzie |
| `babcia`   | Babcia Uszatka, `pupil` (`opieka`) | `zbior`: 4 czynności opieki (karmienie, mycie, zabawa…)      | napis; list zapisuje się sam                    |

`tytul` to imię adresata, `tresc` — jego odpowiedź (napis w grze i wiersz w torbie), a sam list jest w `fabula.listy`.
`KOPERTA_SVG` 40 × 40 — kremowa koperta z lakową pieczęcią `#a3324e` i gwiazdką, w złotej obwódce `#ffc933`.

Event jest w stylu szkoły magii, ale ma własny świat: nazwy, postacie, zaklęcia i rysunki są nasze. Pilnuje tego test
(lista cudzych nazw, których nie ma w żadnym pliku folderu).

### `czarodziej/adresaci.js`

`ADRESACI` — osiem rysunków (wnętrze SVG, siatka 64 × 64, kontur `#3b2f4a`), `SKRZYNKA` — niebieska skrzynka z ogonem
humbaka, chorągiewką i listem w środku, `obrazekGry(rysunek)` — pełny SVG z przestrzenią nazw (gra zamienia go na obrazek).
Plik jest osobno, bo importuje go i `event.js` (gry), i `grafiki.js` (Dziupla).

## `cyberpunk/event.js` — „Bunt Tostera 3000”

`CYBERPUNK` — gość „Sowa Cyberpunk”, `nagrody: ["skorka:cyberpunk"]`, `piorkaZaPowtorke: 15`, `gotowy: true`,
`znajdzka: { nazwa: "Zadanie gotowe!", polowa: "Półmetek!", svg: GRZANKA_SVG }` (grzanka 40 × 40 w różowym neonowym kółku),
`przedmiot: { nazwa: "Winda do Neonowa", svg: WINDA_SVG, miejsce: "neonowo" }`. `przedmiot.miejsce` mówi Farmie, które miejsce
wypraw otworzyć na czas eventu. Wszystkie zadania są rodzaju `zbior` w grze `farma`; `licznik` ma tę samą nazwę co zadanie:

| Zadanie      | Tytuł              | Cel | Co się liczy                         |
| ------------ | ------------------ | --- | ------------------------------------ |
| `reklamy`    | Pomiń reklamę      | 12  | przegonione latające reklamy         |
| `ciasteczka` | Odrzuć wszystkie   | 8   | przegonione natrętne ciasteczka      |
| `odkurzacze` | Oddaj skarpetkę!   | 6   | przegonione zbuntowane odkurzacze    |
| `drony`      | Zwrot do nadawcy   | 5   | przegonione drony z paczkami         |
| `toster`     | Rozmowa z prezesem | 1   | pokonany Prezes Toster (co 5 poziom) |

Neonowo, przeciwnicy i walka są częścią Farmy (`SowiaFarma/docs/Documentation.md`, rozdz. 9zzv). Każdy poziom ma stały
skład (dwie reklamy, ciasteczko, odkurzacz, dron), więc cel da się zrobić w dwie–trzy wyprawy, także na młodej farmie
z zamkniętą kopalnią. Żarty są o reklamach, zgodach i hasłach; nic nie ginie, wszyscy tylko wracają do domu.

`fabula.kociolek` — okno windy: tytuł „Winda do Neonowa”, zdanie wstępu, `komplet` i `zjazd` („Zjeżdżam!”), czyli napis
przycisku, który schodzi do Przedsionka z wybranym Neonowem.

## `postapo/event.js` — „Ostatnia czysta skarpetka”

`POSTAPO` — gość „Sowa Postapo”, `nagrody: ["skorka:postapo", "klasa:postapo"]`, `piorkaZaPowtorke: 15`, `gotowy: true`,
`znajdzka: { nazwa: "Mamy to!", nowa, svg: SKRZYNKA_SVG }` (`nowa` — napis po nocy, gdy spadła kolejna skrzynka),
`przedmiot: { nazwa: "Wanna na kółkach", svg: WANNA_SVG }`. Zadania są w grze `farma`:

| Zadanie   | Tytuł           | Gdzie leży (`miejsce`, `kafelek`) | Po ilu nocach (`cel`) |
| --------- | --------------- | --------------------------------- | --------------------- |
| `groszek` | puszka groszku  | `farma`, 0                        | 0 (od razu)           |
| `papier`  | Rolka papieru   | `miasto`, 0                       | 0 (od razu)           |
| `kalosz`  | Jeden kalosz    | `las`, 0                          | 1                     |
| `ogorki`  | Słoik ogórków   | `farma`, 1                        | 1                     |
| `radio`   | Radio na korbkę | `miasto`, 1                       | 2                     |
| `mapa`    | Mapa skarbów    | `las`, 1                          | 2                     |
| `pranie`  | Wielkie pranie  | wanna w Sowiogrodzie              | 6 upranych ubrań      |

Kafelki i miejsce zastępcze dla skrzynek z Lasu (gdy Las jest zamknięty) trzyma `SowiaFarma/world/event-crates.js`. W każdej
skrzynce jest jedna kostka mydła, a jedno mydło pierze jedno ubranie, więc sześć skrzynek wystarcza na całe pranie. Drugie
źródło mydła to wydane kosze w Pralni pod Bąbelkiem (`mydlo: "kosze"`, licznik Farmy `state.stats.washed` od startu edycji).

### `postapo/ubrania.js`

- `UBRANIA` — sześć ubrań w kolejności prania: `koszula`, `szalik`, `kalesony`, `kombinezon`, `peleryna`, `rekaw`. Siatka
  120 × 110; `ksztalt` to ścieżka obrysu (z niej powstaje warstwa błota), `rysunek` — czyste ubranie. Ostatnie to rękaw kurtki
  Sowy Postapo, który wszyscy biorą za skarpetkę.
- `PARY` — wzory skarpetek z parą: `paski` `#8fd3ff`, `kropki` `#ffb3d6`, `gwiazdki` `#7a6bd6`, `kratka` `#9be08a`, `serduszka`
  `#fff0c9`. `skarpetka(id)` — wnętrze SVG 60 × 72 z własnym numerem `clipPath`; `rekaw` rysuje pomniejszony rękaw.

### `postapo/wanna.js` — okno prania

- `PLAMY` — siedem plam (środek i promień w siatce ubrania), które razem zakrywają całe ubranie. `DROGA` = 90: tyle drogi palca
  czyści jedną plamę.
- `createSzorowanie(plamy)` — zasady bez strony: `brud()` (1–0 dla każdej plamy), `czysto()`, `trzyj(od, do)` — ruch palca
  dzielony na kroki po 4 jednostki, czyści plamy, nad którymi jest palec (poniżej 0,04 plama znika), `porcja()` — pół następnej
  plamy na jedno „Szoruj” (14 naciśnięć na ubranie; droga dla klawiatury). Oba ruchy zwracają numery zmienionych plam.
- `scenaPrania(ubranie, { brudne, id })` — SVG 240 × 200: ubranie w skali 1,2 w wannie z pianą; brudne ma warstwę błota
  `#c4a27c` (`data-warstwa`) i plamy `#7a5638` (`data-plama`), więc przed szorowaniem nie widać, co to jest.
- `oknoWanny({ show, tropy, play, skrzynki, fabula, event })` — okno Farmy zamiast zwykłej listy zadań. U góry kostki mydła
  (`[data-wanna-mydlo]`, najwyżej trzy rysunki i „× N”), licznik „2 z 6” i sznurek `.se-sznurek` z czystymi ubraniami. Stan
  jest w `data-wanna`:
  - `pranie` — pole `[data-wanna-pole]` (`touch-action: none`); przezroczystość plam i błota idzie za `brud()`, procent brudu
    w `data-wanna-brud`, plusk `babelki` najwyżej co 420 ms, coraz wyższy;
  - `czyste` — nazwa ubrania i żart, dźwięk `zbior`, przycisk „Następne ubranie”. Dopiero tu `tropy.wypierz()` zużywa mydło
    i zapisuje postęp, więc przerwane szorowanie nic nie kosztuje;
  - `brak` — nie ma mydła: gdzie leżą skrzynki, które już spadły (`skrzynki()` podaje prawdziwe miejsca, także zastępcze),
    albo że następne spadną po nocy, i rada o pralni;
  - `koniec` — wszystko czyste, czas wrócić do Dziupli.

## `silnik/stan.js`

- `kluczEdycji(2)` → `"e2"`; `postepEdycji(profil, id, edycja)` → postęp z wartościami domyślnymi (zły zapis = pusty).
- `stanSprawy(event, profil, edycja)` → `{ start, final, znalezione, brakuje, ile, wszystkie, komplet }`.
- `ileRozwiazanych(profil, id)`, `czasNagrody(profil, nagroda)`.
- `postepZbioru(zadanie, postep)` → `{ zrobione, cel, gotowe }`; `zrobione` nie przekracza celu.
- `postepPrania(event, postep)` → `{ mydlo, uprane, cel, gotowe }` albo `null`, gdy event nie ma prania; `mydlo` = znalezione
  skrzynki + licznik `mydlo` od startu edycji − uprane ubrania (nigdy poniżej zera).
- Zmiany profilu (tylko wewnątrz `cloud.updateProfile`): `przyjmij`, `dopiszWskazowke`, `dopiszProbe`, `zapiszLicznik`,
  `rozwiaz` (koniec edycji i wszystkie nagrody), `dopiszNagrode`. Raz zapisany czas się nie zmienia.
- `brakujaceNagrody(profil, event)` — nagrody, których gracz jeszcze nie ma; `czyPowtorka(profil, event, final)` — `true`,
  gdy wszystkie nagrody są starsze niż koniec tej edycji.
- `progBiegu(wskazowka, proby)` = `max(min, od − o × proby)`.
- `przelicz(licznik, wartosc)` — licznik od startu edycji: pierwszy raz `baza = wartosc`, potem `zrobione = wartosc − baza`.
  Gdy gra się cofnęła („Zacznij od nowa” na Farmie), `baza = wartosc − zrobione`, więc `zrobione` nigdy nie maleje.
- `dzialajacyEvent(cloud)` → `{ event, edycja }` albo `null`; `moznaWlaczyc(event, cloud)`; `zastosujPodglad(cloud)` —
  podgląd z adresu (`&wskazowki=3`: sprawa przyjęta, 3 pierwsze wskazówki znalezione).

## `silnik/gra.js` — `createTropy({ gameId, cloud, toasts, play, now })`

Gdy event nie działa, sprawa nie jest przyjęta albo wskazówka tej gry jest znaleziona, metody zwracają `null` albo `false`.

- Biegi: `nowyBieg({ samouczek })` → `{ od, co }` (w samouczku `null`); `zlapana()` — zapis od razu (`delayMs: 0`), dźwięk `rekord`, napis „Wskazówka!” (priorytet 2);
  `koniecBiegu(wynik)` → tekst na ekran wyników albo `null` (i jedna próba więcej do ulgi). Bieg pamięta edycję,
  w której się zaczął.
- Liczniki: `licznik(wartosc)` — przy wejściu i po każdej zmianie. `wartosc` to liczba albo obiekt liczników
  (`{ noce: 12, plony: 340 }`) — wtedy zadanie bierze swój z pola `licznik`, a brakujące liczniki są pomijane. `czeka()`;
  `podnies()` — zapis i pełna treść w napisie.
- Zbiory (`typ: "zbior"`) zapisuje samo `licznik()`: przy przekroczeniu połowy (zaokrąglonej w górę) napis
  „`znajdzka.polowa` tytuł: 6 z 12.” (3,2 s, priorytet 1), po osiągnięciu celu zapis jak przy wskazówce, z pełną treścią.
  Pierwszy stan licznika (baza) idzie do bazy po 1 s, dalszy postęp ze zwykłym opóźnieniem profilu, bo i tak wynika
  z liczników samej gry. `zbiory()` → `{ event, zadania: [{ …zadanie, zrobione, cel, gotowe }] }` albo `null`.
- `przedmiot()` → `event.przedmiot` (`{ nazwa, svg, miejsce? }`), dopóki event ze zbieraniem jest przyjęty i nieskończony,
  inaczej `null` — rzecz, którą gra stawia w swoim świecie (kociołek, winda albo wanna w Sowiogrodzie). `miejsce` to miejsce
  wypraw Farmy otwarte na czas eventu.
- Skrzynki (`typ: "skrzynka"`): `skrzynki()` → te, które już spadły i czekają: `[{ id, miejsce, kafelek, tytul }]`; `znajdz(id)` —
  zapis od razu, dźwięk i napis „`znajdzka.nazwa`” z treścią. Gdy po nocy spadła kolejna, `licznik()` pokazuje jeden napis
  `znajdzka.nowa` (4,2 s, priorytet 1), nawet gdy spadło kilka.
- Pranie: `pranie()` → `postepPrania` działającego eventu albo `null`; `wypierz()` — jedno uprane ubranie, zapis od razu, przy
  ostatnim koniec zadania. Bez mydła albo po komplecie zwraca `null` i nic nie zmienia. Licznik `mydlo` zapisuje się pod swoją
  nazwą (`liczniki.kosze`), a liczba upranych ubrań — pod nazwą zadania.
- `rysunek()` — SVG do pokazania w grze: własny rysunek zadania (`svg`) albo znajdźka eventu; `napisy()` → `{ nazwa, opis }`
  — nazwa rzeczy czekającej w grze (`wGrze` albo `znajdzka.nazwa`) i zdanie dla czytnika ekranu (`znajdzka.czeka`); oba
  bez eventu `null`. `przypomnienie()` — linijka na ekran startowy, `onZmiana(fn)`.

Przy ostatnim zadaniu tekst kończy się „To już wszystkie! Sowa Noir czeka w Dziupli.” (`event.gosc`). Ten napis ma
priorytet 3, więc wyprzedza inne czekające w kolejce.

## `silnik/zbiory.js` — zadania `zbior` na liście

- `STYLE` — adres `eventy.css`; `dolaczStyle(href)` dołącza arkusz raz i zwraca obietnicę (wczytany albo błąd).
- `zbiorHtml(zadanie, { zrobione, cel, gotowe }, grafiki)` — wiersz `.se-dowod.se-zbior`: rysunek `DOWODY[id](zrobione / cel)`,
  tytuł, podpowiedź (po zebraniu `tresc`) i `.se-licznik` „7 z 12”. Używa go Księga w Dziupli i okno w grze.
- `pokazZbiory(tropy.zbiory(), { show, zjazd, tropy, play, skrzynki })` — okno gry (`show` to np. `sheets.show` Farmy)
  z tytułem, zdaniem i przyciskiem z `fabula.kociolek` oraz listą zadań (`[data-event-zbiory="alchemik"]`, klasa `se-alchemik`).
  Czeka na oba arkusze stylów. `zjazd` — funkcja dodatkowego, głównego przycisku `[data-event-zjazd]` z napisem
  `fabula.kociolek.zjazd` (winda do Neonowa). Gdy event ma w `sceny.js` pole `okno`, całe okno rysuje ta funkcja i dostaje
  `{ show, tropy, play, skrzynki, fabula, event }` (wanna).
  Gra wczytuje moduł przez `import()` dopiero po stuknięciu, więc duże rysunki nie obciążają jej startu.

## `silnik/znajdzka.js` — `createZnajdzka({ rysunek, gotowe })`

`gotowe()` woła się, gdy obrazek jest wczytany — Farma, która nie rysuje bez przerwy, odświeża wtedy widok.
`rysunek()` zwraca SVG znajdźki albo `null` (`tropy.rysunek`). SVG jest raz rysowane na osobnym płótnie 192 × 192 px: złota
poświata (gradient od `rgba(255, 243, 196, 0.95)` przez `rgba(255, 201, 51, 0.5)` do przezroczystości) i na środku lupa
o boku 60% płótna. Zwraca:

- `przygotuj()` — zamienia SVG na obrazek z góry, na starcie biegu;
- `rysuj(context, x, y, bok, time)` — lupa o boku `bok` ze środkiem w (x, y), pulsuje o 6%. Dopóki obrazek się nie
  wczyta, niczego nie rysuje;
- `gotowa()` — dla testów.

Używają jej Sowia Ucieczka, Sowie Tory i Sowa w Chmurach (rozmieszczenie i zbieranie opisują ich `docs/Documentation.md`,
rozdział „Wskazówka Sowiego Eventu”).

## `silnik/dziupla.js` — `createGosc({ cloud, platform, academy, sound, bubble, onNagroda, now })`

Wczytuje ją `shared/dziupla/main.js` przez `import()`, dopiero gdy event działa. Zwraca `{ odswiez, otworz(trigger), stan,
adres }`; `adres()` to nazwa arkusza działającego eventu (`sledztwo`, `receptury`, `poczta`, `neonowo`, `zapasy`) albo pusty
tekst.
Przy starcie dołącza `eventy.css`, stosuje podgląd z adresu i rysuje stan. Potem odświeża się przy zmianie sterowania
i przy ponownym wczytaniu profilu. Po dopisaniu nagród do profilu woła `onNagroda()` — Dziupla odkrywa wtedy kartę gry,
którą gracz właśnie wygrał (`renderCards()` w `shared/dziupla/main.js`).

- **Okno** `.se-okno` — przycisk w `.dz-wall`, dokładnie na oknie Dziupli (`top: 18px`, `right: 12px`, szerokość
  `--dz-wall × 0,8`). Rysunek `oknoGoscia()` zasłania widok z Dekoratora, ale wyboru gracza nie zmienia. Przed przyjęciem
  sprawy ma złotą obwódkę (`is-nowa`), a Sówka mówi `fabula.dymek` (raz na edycję).
- **Karta** `.se-karta` pod zadaniami dnia: „Nowa sprawa!” → „Śledztwo: 3 z 7” → „Mamy wszystkie wskazówki!” → „Sprawa
  rozwiązana”. Napisy z `fabula.slowa`: `nowa`, `czeka`, `postepKarty`, `komplet` (dwie linijki), `rozwiazane`.
- **Lupy** `.se-znaczek` (32 px, rysunek `znajdzka.svg`) w rogu kart gier, w których brakuje wskazówki.
- **Style**: `eventy.css` zawsze, a gdy event ma w `sceny.js` pole `style` — także jego własny arkusz stylów. Arkusz
  eventu ma klasę `se-<id eventu>`.
- **Teczka** — arkusz `openSheet` o nazwie z `fabula.slowa.arkusz` (Noir: `sledztwo`, czyli `index.html#sledztwo`). Widoki
  na przykładzie Noir:
  1. zlecenie — scena i kwestie po kolei („Dalej”), na końcu „Przyjmuję sprawę” (`przyjmij`, zapis od razu) i „Może
     później”; od edycji 2 pierwsza kwestia to `fabula.powrot`;
  2. dowody — 7 wierszy: znaleziony z rysunkiem i treścią albo „?” z nazwą gry, podpowiedzią i „Graj”; przy komplecie nad
     nimi trzech podejrzanych. Zły odpowiada żartem i blednie, właściwy kończy sprawę: `rozwiaz()` zapisuje koniec
     i nagrody **przed** sceną finału, więc zamknięcie strony niczego nie traci. Zadanie `zbior` ma zamiast „?” rysunek
     napełniony według postępu (`DOWODY[id](0–1)` to funkcja), a po prawej `.se-licznik` („7 z 12”). Gdy event ma
     `fabula.slowa.graj`, zamiast „Graj” przy zadaniach jest jeden przycisk pod listą;
  3. finał — trzy kwestie i „Zamknij sprawę”;
  4. rozwiązana — pieczątka (od drugiego razu „×2”), „Zagraj teraz” (`fabula.zagraj`, gdy nagrodą jest gra), „Załóż
     teraz” (`selectLook("skorka", …)`) i „Finał jeszcze raz”.
- Rozliczenie nagród przy każdym odświeżeniu: brakujące nagrody są dopisywane, a gdy wszystkie są starsze niż `final`
  tej edycji, `SowieAcademy.award("event:noir:e2", 0, 15, …)` daje piórka (raz na edycję).
- Nowa edycja albo wskazówka z drugiego telefonu odświeża otwartą Teczkę; wyłączenie eventu ją zamyka.

**Event z listami** (`fabula.listy`): wiersz zadania od początku pokazuje adresata (rysunek `DOWODY[id]`, imię, pod nim mała
nazwa gry), a po doręczeniu dostaje przycisk „Czytaj” (`[data-event-list]`). `przeczytaj(id)` otwiera widok `list`: papier
`.se-list` z nagłówkiem, treścią i podpisem, pod nim odpowiedź adresata (`.se-list-odpowiedz`) i „Wróć do torby”
(`fabula.slowa.wroc`) — fokus wraca na „Czytaj” tego listu. Listy da się czytać także po rozwiązaniu eventu. Zadanie `zbior`
w evencie na kilka gier (bez `fabula.slowa.graj`) ma zwykły wiersz z „Graj”, a postęp („2 z 4”, `.se-ile`) jest za
podpowiedzią.

**Event ze skrzynkami**: wiersz skrzynki, której gracz jeszcze nie znalazł, ma rysunek zamkniętej skrzynki, napis
`fabula.slowa.skrzynka` i podpowiedź, bo zawartość jest niespodzianką. Po znalezieniu pokazuje rzecz i żart. Gdy nagrodą jest
`klasa:…`, widok rozwiązanej sprawy ma przycisk `[data-event-akcja="wyprawa"]` („Zobacz postać na Farmie”), który otwiera Farmę.

Deszcz (`.se-deszcz`) spada animacją CSS 1,1 s. Przy `sowie-reduced-effects` i ograniczeniu ruchu w systemie stoi.

### Finał eventu (`final` w `sceny.js`)

- `wybor(dane)` → HTML nad listą zadań, gdy gracz ma komplet; `dane` to `{ event, edycja, sprawa, postep, fabula, grafiki }`.
- `podlacz(body, dane, narzedzia)` — klikanie. Narzędzia: `sound(nazwa)`, `rozmowa(kwestie, przyciski)`,
  `pokaz(nazwaWidoku, { html, przyciski })`, `zakoncz()` (zapis rozwiązania z nagrodami i ostatnia rozmowa) oraz
  `poWidoku(akcja)` — sprzątanie, gdy arkusz pokaże coś innego albo się zamknie.

`silnik/podejrzani.js` — `PODEJRZANI`: pytanie, podejrzani z `fabula.podejrzani` i rysunki `grafiki.PODEJRZANI`.

### `alchemik/final.js` — `FIOLKI`

Zasady, stojak, ręka samouczka i podpowiedzi są z gry (`SowieFiolki/board.js`, `render.js`, `tutorial.js`, `solver.js`,
`config.js`; style `SowieFiolki/stojak.css`). Pojemność fiolki to 4. `PLANSZE` (od dna do góry, `""` — pusta fiolka):

| Plansza   | Fiolki                                             | Co robi                                       |
| --------- | -------------------------------------------------- | --------------------------------------------- |
| `proba`   | `ABCA`, `BCAB`, `CABC`, `""`, `""`                 | trzy kolory; ręka pokazuje dwa pierwsze ruchy |
| `eliksir` | `EDBC`, `CBAD`, `BECA`, `DADE`, `CBEA`, `""`, `""` | pięć zebranych esencji, bez samouczka         |

`PALETA` — litery A–E to kolory zadań w kolejności z `event.js`.

1. `wybor` — nad listą esencji scena `kichniecie` i kwestia `fabula.fiolki.wstep`; `podlacz` dokłada przycisk „Posortuj
   kolory” (`[data-event-akcja="sortuj"]`).
2. `graj(korzen, nazwa, { sound, koniec })` — plansza w widoku `fiolki`: nagłówek, stół `.se-fiolki-stol`
   (`clamp(250px, 50dvh, 430px)`), zdanie `[data-fiolki-zdanie]` i dwa przyciski. Stuknięcie podnosi fiolkę, drugie przelewa;
   ruch niedozwolony potrząsa fiolką i mówi dlaczego. „Cofnij” cofa jeden ruch. „Pomóż mi” podświetla fiolki następnego
   ruchu, a gdy stąd nie da się już ułożyć, przycisk zmienia się w „Cofnij N” (`stepsBack`). Zdanie pokazuje „Gotowe kolory: 2 z 5”.
3. Po próbie pochwała i „Do dzieła!”, po eliksirze (1,1 s; bez animacji 0,3 s) `zakoncz()` — zapis nagród i ostatnia rozmowa.

Dźwięki: `przelanie` przy strumyku, `korek` przy pełnej fiolce, `rekord` po próbie. Plansze są stałe i nie zapisują się:
kto wyjdzie w trakcie, zaczyna finał od nowa, a esencje zostają.

### `czarodziej/final.js` — `ZAKLECIA`

Po ośmiu listach w torbie zostaje dziewiąty, bez adresu. Gracz rzuca trzy zaklęcia: łączy gwiazdki na nocnym niebie.

- `PLANSZE` — trzy plansze według `id` z `fabula.zaklecia.lista`: `gwiazdki` (miejsca w procentach nieba), `droga` (kolejne
  gwiazdki, na końcu znowu pierwsza) i `czeka` (po ilu sekundach bez ruchu mruga następna; 0 — od razu):

| Zaklęcie | Nazwa      | Gwiazdek | Kształt i obrazek   | Koperta po zaklęciu       |
| -------- | ---------- | -------- | ------------------- | ------------------------- |
| `swiec`  | Świeć-hu!  | 5        | gwiazda jedną linią | świeci                    |
| `pokaz`  | Pokaż-hu!  | 6        | oko                 | widać „Do: Sówki”         |
| `otworz` | Otwórz-hu! | 9        | głowa sowy          | pęknięta pieczęć, otwarta |

- `createZaklecie(plansza)` — postęp bez strony: `cel()`, `zrobione()`, `gotowe()`, `dalej()` i `ruch(a, b)`, które łapie po
  kolei gwiazdki leżące nie dalej niż `ZASIEG` (9% nieba) od odcinka, który przebył palec (`odOdcinka`). Szybki ruch nic więc
  nie gubi, a dotknięcie w miejscu łapie najwyżej jedną.
- `rysuj(niebo, plansza, …)` — niebo `.se-niebo`: SVG z linią (blask, linia, kropki do palca), gwiazdki jako przyciski
  `.se-gwiazdka` z numerami i różdżka, której czubek jest pod palcem. Oderwanie palca nic nie kasuje. Stuknięcie innej
  gwiazdki potrząsa nią i mówi „Teraz gwiazdka 3.”. Zdanie `[data-zaklecie-zdanie]` (`role="status"`) liczy „Gwiazdki: 3 z 5”,
  a po ostatniej prosi o powrót do pierwszej. Klawiatura: kliknięcie przycisku bez wskaźnika (`event.detail === 0`).
  `touchstart` ma `preventDefault()`, bo po szybko oderwanym palcu Chrome „rozpędza” przewijanie i połyka następne
  stuknięcie.
- „Pomóż mi” dorysowuje jedną linię. Po komplecie linie bledną, na niebie zostaje obrazek `OBRAZY[id]`, koperta się zmienia,
  zdanie pokazuje `po`, a przycisk zamienia się w „Następne zaklęcie”. Po trzecim `zakoncz()` woła się samo po 1,8 s (przy
  „Mniej ruchu” 0,6 s).

Dźwięki: `hu-hu` na początku, `gwiazdka` przy każdej gwiazdce, `krysztal` po zaklęciu; `szelest` przy otwieraniu listu.
Zaklęcia nie zapisują się: kto wyjdzie w trakcie, zaczyna finał od nowa, a listy zostają.

### `cyberpunk/final.js` — `HASLO`

Prezes Toster jest pokonany, ale żeby go wyłączyć, trzeba podać hasło. Toster je wyświetla, a gracz powtarza.

- `fabula.haslo.kroki` — trzy hasła: „grzanka” (3 znaki), „grzanka1” (4) i „grzanka1!” (5).
- `losujHaslo(ile, los)` — numery przycisków 0–3; nigdy ten sam dwa razy pod rząd, bo dwa takie same błyski zlewają się w jeden.
- `wyswietl(napis, trafione, ile)` — napis hasła odsłaniany literka po literce razem z trafionymi znakami.
- `wybor` — scena z Prezesem i kwestia; `podlacz` dokłada przycisk startu. Widok `haslo`: brzuch tostera z ekranem
  (`[data-haslo-ekran]`), zdanie (`[data-haslo-zdanie]`, `role="status"`), twarz Prezesa (`[data-haslo-prezes]`: zły, dumny,
  smutny) i cztery przyciski `[data-haslo-znak]`: grzanka, serduszko, piorun, gwiazdka. Każdy ma swój kolor, kształt i ton
  (`klik`, `pitch` 0,8 + 0,25 × numer), więc hasło da się powtórzyć także bez rozróżniania barw albo bez dźwięku.
- Pokaz: start po 700 ms, znak świeci 420 ms, przerwa 200 ms. Stan jest w `data-haslo` (`patrz`, `powtorz`, `blad`, `dobrze`,
  `koniec`), numer hasła w `data-haslo-krok`. Pomyłka: „Ding! Hasło nie smakuje”, dźwięk `hu-hu` i po 1300 ms to samo hasło
  jeszcze raz. „Pokaż jeszcze raz” nic nie kosztuje. Po dobrym haśle następne przychodzi po 2000 ms, a po trzecim `zakoncz()`
  po 1900 ms (przy „Mniej ruchu” 1200 ms), z dźwiękiem `rekord`.

Hasła nie zapisują się: kto wyjdzie w trakcie, zaczyna finał od nowa, a zadania zostają.

### `postapo/final.js` — `SKARPETKI`

- `losujKosz(los)` — jedenaście skarpetek w losowej kolejności: każdy wzór z `PARY` dwa razy i `rekaw` raz.
- `wybor` — scena `skarpetki` i kwestia `fabula.skarpetki.wstep`; `podlacz` dokłada przycisk `[data-event-akcja="skarpetki"]`.
- Widok `skarpetki`: sznurek z gotowymi parami (`[data-skarpetki-pary]`), zdanie (`[data-skarpetki-zdanie]`, `role="status"`)
  i kosz 4 kolumny `.se-skarpetka` (`data-skarpetka`, `aria-pressed`, nazwa wzoru dla czytnika). Pierwsze stuknięcie wybiera,
  drugie sprawdza: takie same idą na sznurek (`is-para`, dźwięk `zakup` coraz wyższy), inne — „Prawie. Ale jednak nie.”
  i nic się nie traci. Stuknięcie wybranej odkłada ją z powrotem. Liczba par jest w `data-skarpetki`.
- Po piątej parze zostaje jedna, długa i skórzana (`is-ostatnia`, `data-skarpetki="ostatnia"`), i przycisk
  `[data-event-akcja="odkryj"]` „To nie skarpetka!” → `zakoncz()`. Kto wyjdzie w trakcie, paruje od nowa; zapasy i pranie zostają.

## `noir/grafiki.js`

Same szarości narysowane w SVG (bez filtrów), kontur `#3b2f4a`; złoto `#ffc933` tylko na pieczątce, wieczku słoika
i na przyciskach w Teczce. Paleta `S`: `noc #2f2b38`, `ciemny #4a4554`, `grafit #565161`, `sredni #87828f`, `jasny
#b5b1bd`, `mgla #dcd9e1`, `papier #f4f2f6`.

- `oknoGoscia()` 100 × 100 — noc, księżyc, dachy, deszcz, żaluzja, rama, parapet i Sowa Noir w skali 0,62.
- `portret(mina)` 128 × 128 — Sowa Noir: tułów `NOIR_BODY_SVG` ze skórki, skrzydła i stopy Sówki w szarościach; miny
  `zwykla` (przymknięte powieki), `zdziwiona`, `zadowolona`.
- `scena(nazwa)` 320 × 168 — gabinet z oknem i smugami światła: `zlecenie` (biurko, lampa, mokre cukierki), `przylapana`
  (reflektor, Koza z lizakiem przy języku), `werdykt`, `zgoda` (słoik „K.K.”).
- `PODEJRZANI` 128 × 128 — `dzik`, `dymek`, `kamerdyner` (muszka, jedna rękawiczka, taca z cukiernicą).
- `DOWODY` 64 × 64 — po jednym na wskazówkę. `pieczatka(ile)` — „ROZWIĄZANE”, od 2 z „×N”.

Identyfikatory `clipPath` mają licznik, więc kilka scen naraz się nie miesza.

## `alchemik/grafiki.js` i `alchemik.css`

Kolory: noc `#2b3a7a`, `#54479b`, liliowy `#b59ad6`, `#ece2f8`, papier `#fff6e3`, mosiądz `#ffc933`, drewno `#a5774a`, kontur
`#3b2f4a`; plamy i esencje w kolorach z `SowieFiolki/config.js`. Tułów postaci to `ALCHEMIK_BODY_SVG` ze skórki
(`shared/world/species.js`).

- `oknoGoscia()` 100 × 100 — Sowa Alchemik w oknie, fiolka na parapecie i kolorowe dymki (`.se-dymek`, 3,6 s, stoją przy
  „Mniej ruchu”).
- `portret(mina)` 128 × 128; `scena(nazwa)` 320 × 168: `kichniecie` (kolorowa chmura), `sciana` (plamy i puste fiolki), `kozka`
  (z bukiecikiem fiołków), `farma` (esencje jako krople), `gotowe` (pełny stojak), `prezent` (stojak i kociołek).
- `DOWODY[id](udzial)` 64 × 64 — fiolka napełniona w części 0–1, pełna ma korek; `pieczatka(ile)` — „ELIKSIR GOTOWY”, od 2
  z „×N”.

`alchemik.css` zaczyna się od `@import` stylów stojaka. Karta eventu jest liliowa (`#ece2f8`), arkusz `.se-alchemik` —
fioletowy (gradient `#54479b` → `#8f73bd`) z kremowymi kartkami (`#fff6e3`), niezebrana esencja ma papier w linie, główny
przycisk jest żółty (`#ffd23f`).

## `czarodziej/grafiki.js` i `czarodziej.css`

Kolory: noc `#28305f`, `#4a5596`, szata `#3a4279`, papier `#fff6e3`, `#ecd5a8`, lak `#a3324e`, złoto `#ffc933`, światło okien
`#ffdc7a`, mur `#8f88bd`, `#aca5d4`, drewno `#a5774a`, `#c99a68`, kontur `#3b2f4a`. Tułów postaci to `CZARODZIEJ_BODY_SVG` ze skórki
(`shared/world/species.js`); skrzydła `dol`, `gest` (prawe w górze) i `gora`.

- `oknoGoscia()` 100 × 100 — noc, księżyc, zamek w oddali, dwa krążące listy (`.se-listek`, 4,2 s, stoją przy „Mniej ruchu”),
  Sowa Czarodziej i torba na parapecie.
- `portret(mina)` 128 × 128 (`zwykla`, `zdziwiona`, `zadowolona`); `scena(nazwa)` 320 × 168: `torba` (parapet z pełną torbą),
  `miotla` (miotła odlatuje bez Sowy), `zamek` (szkoła w kształcie sowy), `listy` (osiem krążących kopert), `zaproszenie` (pergamin
  „Droga Sówko!”), `powrotMiotly` (miotła w słomkowym kapeluszu i pocztówka), `prezent` (szata, szalik, okulary i czapka).
- `DOWODY` 64 × 64 — adresaci na znaczkach pocztowych; `koperta(etap)` 120 × 84 — dziewiąty list po 0–3 zaklęciach; `rozdzka()`
  64 × 64 — iskra w lewym górnym rogu; `OBRAZY` — wnętrza SVG 100 × 100 na niebo; `pieczatka(ile)` — „LISTY DORĘCZONE”, od 2
  z „×N”.

`czarodziej.css`: karta eventu ma kolor pergaminu (`#fff0d2`), arkusz `.se-czarodziej` — nocny gradient `#28305f` → `#4a5596`
z kremowymi kartkami, list bez doręczenia ma ciemniejszy papier (`#ecd5a8`), nazwa gry i nagłówki są bordowe (`#8c2a43`),
główny przycisk żółty (`#ffc933`). Niebo to kwadrat o boku najwyżej 52% wysokości ekranu, gwiazdki mają pole dotyku 52 px,
`touch-action: none`. W telefonie trzymanym poziomo (wysokość do 560 px) arkusz w widoku `zaklecie` ma do 780 px i dwie
kolumny: opis i przycisk po lewej, niebo po prawej (`100dvh − 84px`), więc nic nie trzeba przewijać. Miganie następnej
gwiazdki (`se-cel`, 1,1 s), listki i pojawianie się obrazka stoją przy „Mniej ruchu”.

## `cyberpunk/grafiki.js` i `cyberpunk.css`

Kolory: noc `#2a2450`, `#5a4a9c`, kurtka `#3a3566`, róż `#ff7cc4`, mięta `#6ff2e4`, złoto `#ffe066`, blacha `#d5deec`, `#a9b6cc`,
grzanka `#f0c27b`, skórka `#b9793c`, kontur `#3b2f4a`. Tułów postaci to `CYBERPUNK_BODY_SVG` ze skórki
(`shared/world/species.js`); skrzydła `dol`, `gest`, `gora`.

- `oknoGoscia()` 100 × 100 — nocne miasto z neonami i Sowa Cyberpunk; `portret(mina)` 128 × 128 (`zwykla`, `spiaca`, `zadowolona`).
- `scena(nazwa)` 320 × 168: `pobudka` (dzwoniący budzik), `toster` (Prezes Toster na podwyższeniu), `przemowa` (zły Prezes w reflektorze, latają grzanki),
  `winda`, `odlaczony` (wtyczka wyjęta), `spokoj` (ranek, budzik śpi), `prezent` (strój w pudełku).
- `DOWODY[id](udzial)` 64 × 64 — rysunek zadania w neonowym pierścieniu, który domyka się z postępem 0–1; `prezes(mina)` — `zly`,
  `dumny`, `smutny`; `ZNAKI`, `znak(index)` 40 × 40 — grzanka, serduszko, piorun, gwiazdka; `pieczatka(ile)` — „TOSTER ODŁĄCZONY”,
  od 2 z „×N”.

`cyberpunk.css`: karta eventu `#e4defb`, arkusz `.se-cyberpunk` — gradient `#2a2450` → `#5a4a9c` z jasnymi kartkami (`#f6f2ff`,
niezrobione zadanie `#e4defb`), główny przycisk miętowy (`#6ff2e4`). Neony `.se-neon` lekko przygasają (3,2 s), budzik `.se-budzik`
drży (0,24 s); przy „Mniej ruchu” i ograniczeniu ruchu w systemie stoją. Przyciski hasła mają co najmniej 56 px i kolory `#ffe066`,
`#ff7cc4`, `#7cb8ff`, `#6fe8a4`.

## `postapo/grafiki.js` i `postapo.css`

Kolory: niebo `#ffc27a`, `#ffe9b8`, piasek `#eac083`, `#d3a263`, skała `#c77f4e`, kurtka `#5a4653`, pióra `#a97848`, chusta `#e0574a`,
złoto `#ffe066`, woda `#8fd3ff`, kontur `#3b2f4a`. Tułów postaci to `POSTAPO_BODY_SVG` ze skórki; jedno skrzydło ma rękaw kurtki,
drugie jest bez rękawa.

- `oknoGoscia()` 100 × 100 — pustkowie i Sowa Postapo w goglach; `portret(mina)` 128 × 128 (`zwykla`, `grozna`, `zdziwiona`,
  `zadowolona`).
- `scena(nazwa)` 320 × 168: `pustkowie`, `pralka` (wielka pralka na MAX), `wichura` (lecące skrzynki i skarpetki), `wanna`,
  `skarpetki` (góra skarpetek), `rekaw` (odnaleziony rękaw), `noga` (rękaw na nodze), `prezent` (kurtka i strzelba na skarpetki).
- `DOWODY` 64 × 64 — sześć zapasów i `pranie(udzial)` (sznurek z kolejnymi ubraniami); `pieczatka(ile)` — „WSZYSTKO CZYSTE”, od 2
  z „×N”.

`postapo.css`: karta eventu `#ffe3b0`, arkusz `.se-postapo` — gradient `#a5613a` → `#d99a5b` z kremowymi kartkami (`#fff6e3`,
nieznaleziona skrzynka `#f6dcae`), główny przycisk `#ffe066`. Rzeczy na wietrze `.se-wiatr` (2,4 s) i bęben `.se-beben` (2,6 s)
stoją przy „Mniej ruchu”. Kosz ma cztery kolumny, skarpetka co najmniej 84 px wysokości; pole wanny do 44% wysokości ekranu,
najwyżej 260 px.

## `silnik/panel.js`

- `eventyHtml(cloud)` — wiersz `[data-event-wiersz]` na event: nazwa, plakietka „włączony”, „wyłączony” albo „w
  przygotowaniu”, edycja, postęp gracza (profil z chwili otwarcia panelu), przyciski. Gdy trwa inny event (K23), przyciski
  „Włącz” i „Powtórz od nowa” mają `disabled`, a nad nimi jest zdanie `span.admin-hint[data-event-blokada]` „Najpierw
  wyłącz „<nazwa eventu, który trwa>”.”; bez przycisków (event w przygotowaniu) nie ma też zdania.
- `akcjeEventow({ cloud, askConfirm })` — `event-wlacz`, `event-wylacz`, `event-powtorz`; każda pyta o potwierdzenie i woła
  `cloud.eventy`. Zdania o wskazówkach i nagrodzie pochodzą z `event.panel`; „Powtórz od nowa” w Noir: „Gracz zacznie
  zbierać wskazówki od zera. Zdobyty strój zostaje. Na pewno?”

## Testy

`tests/unit/eventy.test.mjs`: dane eventu (7 gier, progi, teksty nie zdradzają winnego), pusty i uszkodzony zapis, kilka
nagród (brakująca się dopisuje, powtórka dopiero przy komplecie), postęp zbioru,
powtórka od zera z zachowanym strojem, liczniki po cofnięciu, ulga, sterowanie z meta, przyciski admina i numer edycji po
przywróceniu starszej kopii, jeden event naraz (odmowa zapisu bez zmiany meta, zablokowane przyciski), sceny (rysunek do każdej wskazówki i podejrzanego, jeden winny), karta panelu, event niegotowy, gra bez eventu, bieg, bieg przerwany powtórką, dwa telefony i podgląd.

`tests/unit/eventy-alchemik.test.mjs`: dane pięciu esencji, rysunki w każdym napełnieniu, Farma bez zlecenia, liczenie od
przyjęcia zlecenia, połowa i całość z jednym napisem, komplet, „Zacznij od nowa” w trakcie, Noir na Farmie liczy tylko
noce, nagrody po powtórce i wyłączeniu, zdania panelu, obie plansze finału (poprawne, rozwiązywalne, „Pomóż mi” prowadzi do
końca), liczniki Farmy (`greens`, `flowers`) i kafelek kociołka.

`tests/unit/eventy-czarodziej.test.mjs`: osiem listów w ośmiu grach (bez Fiolek), treść listów i plansze zaklęć pasujące do
danych, rysunki bez błędów i każdy inny, żadnych cudzych nazw, własny rysunek adresata w każdej grze i nazwa skrzynki, licznik
opieki nad Pupilem, strój po powtórce, zdania panelu, zaklęcia (palec prowadzony po linii, pomyłka, szybki ruch).
Progi biegów (Miasto, festiwal roślin na drugiej planszy) sprawdza `tests/unit/eventy-biegi.test.mjs`.

`tests/unit/eventy-cyberpunk.test.mjs`: dane pięciu zadań, rysunki w każdym postępie, Neonowo otwarte tylko w trakcie eventu (także
przed otwarciem kopalni) i wyprawa, która przeżywa wyłączenie, stały skład poziomu, fontanna przed Prezesem i Prezes na każdym
piątym poziomie, liczniki przegonionych, hasła (długości, bez powtórzeń pod rząd), nagroda po powtórce, brak cudzych nazw.

`tests/unit/eventy-postapo.test.mjs`: dane skrzynek i prania, kafelki skrzynek wolne na nowej i w pełni ulepszonej farmie, ulicy
i w Lesie, miejsce zastępcze przy zamkniętym Lesie, spadanie po nocach, mydło ze skrzynek i z pralni, pranie bez mydła, szorowanie
palcem i przyciskiem, rysunki, kosz skarpetek, klasa-nagroda (tylko dla tego, kto ją zdobył), wachlarz strzelby z Iskierką „Druga
para” i Wirowanie MAX.

`tests/e2e/telefon/eventy-cyberpunk.spec.js` i `tests/e2e/telefon/eventy-postapo.spec.js` (emulator): oba eventy od „Włącz” w panelu
do nagrody, powtórki i wyłączenia; winda, Neonowo, walka i hasło z pomyłką; skrzynki na farmie, w Sowiogrodzie i w otwartym Lesie,
mydło po odświeżeniu strony, szorowanie palcem i klawiaturą, skarpetki z wyjściem w trakcie; wyprawa nową klasą i brak jej karty
bez nagrody.

`tests/e2e/telefon/eventy-czarodziej.spec.js` (emulator): cały event od „Włącz” w panelu, przez list w ośmiu grach
uruchomionych pierwszy raz, czytanie listu, trzy zaklęcia prawdziwym dotykiem (z oderwaniem palca), strój, „Powtórz” i „Wyłącz”;
zaklęcia: całe niebo i przycisk na ekranie bez przewijania (pionowo i poziomo), pomyłka, wyjście w połowie, klawiatura,
„Pomóż mi” do końca, druga edycja z pieczątką „×2” i 15 piórkami.

`tests/e2e/telefon/eventy-alchemik.spec.js` (emulator): cały event od „Włącz” w panelu, przez zlecenie, noce, zbiory, targ
i Las na Farmie, kociołek z postępem, próbę i eliksir palcem, strój i „Zagraj teraz”, po „Powtórz” i „Wyłącz” (gra i strój
zostają); wyjście w trakcie sortowania; napisy o połowie i całości, kociołek znika po wyłączeniu eventu.

`tests/e2e/telefon/eventy.spec.js` (emulator, 5 profili telefonów): dwa otwarte panele — drugi event odrzucony mimo otwartego
pytania, zablokowane przyciski, po wyłączeniu pierwszego można włączyć drugi (K23); bez eventu żadnych plików z `SowieEventy/`; panel włącza
sprawę, a otwarta Dziupla pokazuje gościa bez odświeżania; zlecenie, 7 lup na kartach gier, `#sledztwo`, zły i właściwy
podejrzany, finał, „Załóż teraz”; „Powtórz od nowa” (edycja 2 pusta, strój i edycja 1 bez zmian); „Wyłącz”; wskazówka
w każdej z siedmiu gier (zapis od razu, treść, druga się nie pojawia); całe śledztwo od „Włącz” przez siedem gier
uruchomionych pierwszy raz, bez skracania liczników, do finału i drugiej edycji (pieczątka „×2”, 15 piórek, tylko raz).
Test wychodzi z każdej gry od razu po „Wskazówka!”, zanim strona zdąży cokolwiek zapisać — zmianę dosyła następna strona
(`docs/Documentation.md`, „Poczekalnia zapisów”), a na końcu w bazie jest komplet siedmiu wskazówek. Zanim stuknie „Włącz”,
czeka na kartę portfela, która spycha przyciski niżej.

## Nowy event

1. Podfolder z `event.js`, `fabula.js` i `grafiki.js` (te same nazwy eksportów), wpisy w `rejestr.js` i `sceny.js` (tam też
   finał, ewentualny `style` i `okno` — własne okno w grze), na czas prac `gotowy: false`. Nowe pliki także w `SHELL` w `sw.js`, razem z modułami gier,
   których używa finał.
2. Skórka-nagroda w `CATALOG` (`shared/meta/wypluffki.js`, `cena: 0`, `event: "<id>"`) i jej wygląd
   w `shared/world/species.js` i `shared/ui/swatch.js`. Klasa-nagroda na wyprawy: wpis w `CLASSES` z `nagroda: true`
   (`SowiaFarma/data/mine.js`) i `"klasa:<id>"` w `nagrody`.
3. Dokumentacja, testy, atlas grafik.
