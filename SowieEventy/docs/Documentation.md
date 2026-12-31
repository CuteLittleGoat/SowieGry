# Sowie Eventy — dokumentacja techniczna

Eventy obejmujące gry SowieGry: „Kto liże cukierki?” z Sową Noir (wskazówki w siedmiu grach) i „Eliksir Dobrego Hu-hu”
z Sową Alchemik (zbieranie na Farmie, w nagrodę gra Sowie Fiolki), „Listy z Wysokiej Dziupli” z Sową Czarodziej (osiem
listów do ośmiu postaci), „Bunt Tostera 3000” z Sową Cyberpunk (walka na Farmie, w Neonowie), „Ostatnia czysta skarpetka”
z Sową Postapo (zapasy i pranie na Farmie, w nagrodę nowa postać na wyprawy) i „Sowiedźmin i Potwór z Grządek” (portal, zgubiony
ekwipunek i śledztwo na Farmie, trzy eliksiry w Sowich Fiolkach, w nagrodę strój i strach na wróble „Leszy”), „Pogotowie Duszkowe”
z Sową Duszkołap (osiem duszków: tropienie w ośmiu grach i łapanie światłem na strychu Dziupli, w nagrodę strój i lampka
do Dziupli) i „Noc Żywych Warzyw” z Sową Zombie (nocna obrona pola na Farmie i lek z lekarzami z przychodni „Anty-Bul”,
w nagrodę strój i Koza Kamerdyner, która zostaje w domu na Farmie), a także „Krytyczne Hu-hu” z Kozą Kamerdyner jako Mistrzem Gry
(kostki i podręczniki w dziewięciu grach, cztery przygody przy stole w Dziupli, w nagrodę strój i Złota k20, a do tego dodatek:
trzy następne przygody i Kapeć Kapciulhu). Plany pierwszych sześciu
eventów (Analizy 15, 16 i 18–21) są w historii repozytorium: `git show 44ccf38:Analizy/…` (`docs/Documentation.md`, rozdz. „Dokumentacja
planu”). Instrukcja dla gracza i admina: `README.md`.

## Pliki

```text
SowieEventy/
  package.json          {"type": "module"}
  rejestr.js            EVENTY — lista eventów, eventById(id)
  silnik/stan.js        czyste funkcje: postęp edycji, liczniki, ulga, nagrody, działający event
  sceny.js              scenyEventu(id) → { fabula, grafiki, final, style?, okno?, lowy?, sesja? } — dla Dziupli i okna zadań w grze
  silnik/gra.js         createTropy() — jedyne, co gry importują na starcie
  silnik/znajdzka.js    createZnajdzka() — rysunek wskazówki na płótnie gry zręcznościowej
  silnik/rysunki.js     createRysunki() — wiele różnych rysunków eventu na płótnie gry (Farma)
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
  sowiedzmin/event.js       event „Sowiedźmin i Potwór z Grządek”: 14 zadań w dwóch częściach, rysunek amuletu
  sowiedzmin/fabula.js      zlecenie, rozmowy przy portalu, napisy Farmy, Księga Potworów, zasadzka, wyrok, zakończenie
  sowiedzmin/rzeczy.js      rysunki rzeczy i śladów, portal (`WIR_SVG`) i Leszy — używają ich Farma, Fiolki i Dziupla
  sowiedzmin/grafiki.js     Sowiedźmin, potwory, Koza Kamerdyner, sceny, okno Dziupli, wyroki, pieczątka
  sowiedzmin/swiat.js       SWIAT — to, czego Farma i Fiolki potrzebują do rysowania; wczytywane dopiero w trakcie eventu
  sowiedzmin/portal.js      okno przy portalu na Farmie: zlecenie, ekwipunek, śledztwo, zasadzka
  sowiedzmin/ksiega.js      Księga Potworów: skreślanie potwora śladem
  sowiedzmin/zasadzka.js    nocna zasadzka z latarką
  sowiedzmin/final.js       WYROK — finał: co zrobić z Kozą Kamerdynerem
  sowiedzmin/sowiedzmin.css wygląd arkusza, okna portalu, Księgi i zasadzki
  duszki/event.js           event „Pogotowie Duszkowe”: osiem duszków (krok w grze i łowy), rysunek słoika
  duszki/duchy.js           rysunki ośmiu duszków, bułeczek, kalosza i Buurmistrza — używają ich gry i Dziupla
  duszki/lowy.js            łapanie na strychu: czyste zasady (jak ucieka każdy duszek, światło, postęp)
  duszki/strych.js          widok strychu: światło pod palcem, myszą i strzałkami, „Pomóż mi”, słoik
  duszki/final.js           BUURMISTRZ — finał: skrzyżowane rury
  duszki/fabula.js          zgłoszenie, zdania przy łapaniu, Buurmistrz, zakończenie, napisy
  duszki/grafiki.js         Sowa Duszkołap, sceny, strych, półka ze słoikami, pieczątka
  duszki/duszki.css         wygląd arkusza, strychu i światła
  silnik/kamerdyner.js      części czarno-białej Kozy Kamerdyner, wspólne dla Sowiedźmina, Nocy Żywych Warzyw i Krytycznego Hu-hu
  zombie/event.js           event „Noc Żywych Warzyw”: osiem zadań jedno po drugim, rysunek marchewki
  zombie/fabula.js          dyżur, rozmowy przed zadaniami i po nich, badania, umowa, zakończenie, napisy Farmy
  zombie/namiot.js          okno w namiocie „Anty-Bul” na Farmie: co teraz robią lekarze
  zombie/obrona.js          nocna obrona pola: czyste zasady (zombiaki, poduszki, lek, ziewnięcie Niekcieja)
  zombie/pole.js            widok obrony: rzut palcem i Spacją, „Pomóż mi”, wynik nocy
  zombie/badania.js         mikroskop, bank śliny i ziewnięcie do słoika
  zombie/final.js           UMOWA — finał: umowa o pracę z Kozą Kamerdyner
  zombie/warzywa.js         sześć warzyw w trzech stanach — używają ich Farma, obrona i sceny
  zombie/lekarze.js         sześcioro lekarzy z Farmy jako SVG
  zombie/lokator.js         pozy Kozy Kamerdyner — używa ich także dom na Farmie po evencie
  zombie/grafiki.js         Sowa Zombie, sceny, nocne pole, zarazki, rzeczy z badań, pieczątka
  zombie/swiat.js           SWIAT — namiot, goście i spacerujące warzywa na Farmie, lek w Fiolkach
  zombie/zombie.css         wygląd arkusza, okna namiotu, pola, badań i umowy
  mistrz/event.js           event „Krytyczne Hu-hu”: 13 zadań kampanii i 9 zadań dodatku, rysunek k20 z oczami
  mistrz/fabula.js          zaproszenie, strony podręczników, słowa stołu, Kalendarz, zakończenie, nagroda dodatku
  mistrz/przygody.js        PRZYGODY i KWESTIE razem, pomysły i odpowiedzi postaci, rozdroża, gwiazdki, odczyt zapisu
  mistrz/przygody/*.js      siedem przygód (neurosowa, wypad, mlotek, mlotek40, lochy, kapciulhu, sowampir): postacie, sceny, rozmowy,
                            zakończenia; budowa.js — skróty do ich pisania
  mistrz/kwestie/*.js       własny pomysł i własna kwestia każdej postaci w każdej scenie jej przygody (252 zestawy) i 42 gafy
  mistrz/zasady.js          kostki siedmiu gier: czyste zasady, szanse, rozmowa i liźnięcie
  mistrz/kostki.js          taca: rysunki kostek, turlanie, Sów-Boy, język Kozy Kamerdyner
  mistrz/stol.js            sesja w arkuszu Dziupli od „Siadamy!” do karty postaci, z zapisem w połowie
  mistrz/final.js           KALENDARZ — finał: namówić drużynę na jeden termin
  mistrz/rzeczy.js          podręczniki, kostki, cola, właz, kapeć, barszcz — używają ich gry i Dziupla
  mistrz/koza.js            pozy Kozy Kamerdyner jako Mistrza Gry i język do lizania
  mistrz/sowa.js            sowa w przebraniu: wspólny rysunek postaci
  mistrz/bohaterowie.js     42 postacie do wyboru (stroje dwunastu pierwszych)
  mistrz/bohaterowie-dodatku.js  stroje trzydziestu postaci z rozbudowy
  mistrz/sceny-klocki.js    wspólne klocki scen: tła, dymki, napisy, świece
  mistrz/sceny-przygod.js   dwanaście pierwszych scen, cztery zakończenia i wejście do wszystkich scen
  mistrz/sceny-dodatku.js   dwanaście scen dołożonych do czterech pierwszych przygód
  mistrz/sceny-nowych-gier.js  osiemnaście scen, trzy zakończenia i drobiazgi na stół trzech nowych gier
  mistrz/grafiki.js         okno, stół, goście, Kalendarz, sceny rozmów, tace nad listą, nagroda dodatku, pieczątka
  mistrz/swiat.js           SWIAT — butelka coli i barszcz dla Sowich Fiolek
  mistrz/mistrz.css         wygląd arkusza, tacy, Sów-Boya, kart postaci, scen, rozdroży i Kalendarza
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
  wyniki: { <sesja>: 0–3 },                najlepszy wynik przygody przy stole („Krytyczne Hu-hu”)
  stoly: { <sesja>: { poznane: { <scena>: czas }, gra } },   poznane sceny i przerwana przygoda (`gra` — JSON jako tekst albo "")
  final                                    czas rozwiązania sprawy
}
profil.eventy.nagrody = { "skorka:noir": czas, "gra:fiolki": czas, "skorka:alchemik": czas,
                          "skorka:czarodziej": czas, "skorka:cyberpunk": czas,
                          "skorka:postapo": czas, "klasa:postapo": czas,
                          "skorka:sowiedzmin": czas, "strach:leszy": czas,
                          "skorka:duszkolap": czas, "ozdoba:sufit:duszki": czas,
                          "skorka:zombie": czas, "lokator:kamerdyner": czas,
                          "skorka:mistrz": czas, "ozdoba:zabawka:zlota-k20": czas,
                          "ozdoba:miejsce:kapec": czas }  na zawsze, poza edycjami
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

## `sowiedzmin/event.js` — „Sowiedźmin i Potwór z Grządek”

`SOWIEDZMIN` — gość „Sowiedźmin” (ze Szkoły Sowy), `nagrody: ["strach:leszy", "skorka:sowiedzmin"]`, `piorkaZaPowtorke: 15`,
`portal: true` (portal stoi w świecie Farmy od włączenia eventu, zlecenie można przyjąć też tam), `karta: "Zlecenie Sowiedźmina"`
(tytuł karty w Sowich Fiolkach), `swiat: () => import("./swiat.js")` (rysunki i napisy dla gier). `AMULET_SVG` 40 × 40 — znaczek
eventu. Zadania idą po kolei: pole `po` wylicza te, które trzeba skończyć wcześniej (`czyOtwarte` w `silnik/stan.js`), a licznik
nocy zadania rusza dopiero po jego otwarciu.

| Zadanie    | Typ        | Kiedy i gdzie                                                       |
| ---------- | ---------- | ------------------------------------------------------------------- |
| `stalowy`  | `skrzynka` | od razu, farma, kafelek 2                                           |
| `ksiega`   | `skrzynka` | od razu, Sowiogród, kafelek 0                                       |
| `srebrny`  | `skrzynka` | po 1 nocy, Las, kafelek 0 (Las zamknięty: farma, miejsce zastępcze) |
| `konik`    | `skrzynka` | po 2 nocach, Sowiogród, kafelek 2 — na dachu Kuźni                  |
| `wzrok`    | `eliksir`  | Sowie Fiolki, po znalezieniu `ksiega`                               |
| `krok`     | `eliksir`  | Sowie Fiolki, po znalezieniu `srebrny`                              |
| `czujka`   | `eliksir`  | Sowie Fiolki, po znalezieniu `konik`                                |
| `raciczka` | `slad`     | po całej części 1 i 1 nocy, farma, kafelek 3                        |
| `lisc`     | `slad`     | po 1 nocy, farma, kafelek 4                                         |
| `swiadek`  | `slad`     | po 2 nocach, Sowiogród, kafelek 3                                   |
| `serwetka` | `slad`     | po 2 nocach, farma, kafelek 5                                       |
| `trop`     | `slad`     | po 3 nocach, farma, pięć odcisków po kolei (`kafelek: "trop"`)      |
| `sloik`    | `slad`     | po 3 nocach, farma, kafelek 6                                       |
| `zasadzka` | `zasadzka` | po wszystkich śladach, okno przy portalu                            |

Kafelki: `SowiaFarma/world/event-crates.js`; plansze eliksirów: `SowieFiolki/zlecenie.js`. Eliksir ma dodatkowe zdanie `najpierw`
(gdy nie ma jeszcze przepisu), a `okrzyk` zastępuje w napisie „Znalezione!” („Eliksir gotowy!”, „Ślad zbadany!”, „Mamy go!”).
`etapy: [{ po, tekst }]` — zdanie po skończeniu części („Ekwipunek w komplecie! …”). `znajdzka.nowa` i `znajdzka.nowySlad` — napisy
po nocy. Najszybsze przejście to 5 nocy na Farmie (2 + 3).

### `sowiedzmin/portal.js` — `oknoPortalu(dane)`

Okno Farmy po stuknięciu portalu albo śladu (`okno` w `sceny.js`, otwiera je `pokazOkno`). `dane`: `show` (okno Farmy), `tropy`, `play`,
`slad` (identyfikator znalezionego śladu — wtedy od razu Księga — albo `null`), `skrzynki()` (co już leży: `[{ id, miejsce, slad }]`),
`przejdz("dziupla" | "fiolki")`, `fabula`, `grafiki`. Widok jest w `data-portal`, przyciski mają `data-event-akcja`:

- `rozmowa` — zlecenie krok po kroku (od edycji 2 pierwsza kwestia to `fabula.powrot`), na końcu „Pomagam!” (`przyjmij` →
  `tropy.przyjmij()`) i „Później”; tak samo trzy kwestie o oblizanych grządkach na początku części 2 (raz na otwarcie strony,
  dopóki nie ma żadnego śladu);
- `ekwipunek` — Sowiedźmin (`grafiki.przyPortalu(sprawa)`) z mruknięciem zależnym od liczby znalezionych rzeczy (`fabula.portal.mruczy`)
  i lista brakujących; gdy da się warzyć, głównym przyciskiem jest „Do Sowich Fiolek” (`fiolki`);
- `sledztwo` — sześć kratek `.se-slady` (`data-slad`), „Zbadane ślady: 2 z 6”, gdzie teraz coś leży, „Szukam dalej” i „Księga Potworów”;
- `ksiega`, `skreslony` — opisane niżej; `czatujemy` → `zasadzka`; `komplet` — zaproszenie do Dziupli (`dziupla`).

### `sowiedzmin/ksiega.js`

Sześć potworów z `fabula.ksiega.potwory`: Utopiec, Kikimora, Południca, Bies, Leszy, Strzyga (`id`, `nazwa`, `nogi`, `opis`, `protest`).
`fabula.ksiega.slady[<ślad>]` = `{ opis, pytanie, potwor, po }` — każdy ślad skreśla dokładnie jednego.
`skresleni(ksiega, zbadane)` → zbiór skreślonych; nic nie jest zapisywane osobno, bo wynika to ze zbadanych śladów.
`ksiegaHtml({ fabula, grafiki, zbadane, slad, nowy, odpowiedz })`: bez śladu strony do czytania (`[data-potwor-strona]`), ze śladem na
górze ślad z pytaniem (`[data-event-slad]`), a nieskreślone strony są przyciskami (`button[data-potwor]`); z `nowy` tylko strona
skreślona przed chwilą. Gdy skreślone są wszystkie, dochodzi pusta strona (`data-potwor-strona="pusta"`): potwór, którego nie ma
w Księdze. `podlaczKsiege(content, { fabula, slad, play, dobrze })`: zły wybór to żartobliwy protest (`.is-protest`, dźwięk `hu-hu`)
i nic nie kosztuje, dobry woła `dobrze(dane)` — okno zapisuje wtedy ślad (`tropy.znajdz`). Zamknięcie Księgi bez wyboru zostawia
ślad na mapie.

### `sowiedzmin/zasadzka.js`

Ciemne pole SVG 320 × 250 (maska `#se-noc`, krycie 0,97) i kółko światła o promieniu 44, które idzie za palcem albo myszą.
`MIEJSCA`: jeż (62, 190), dzik (252, 176), Leszy (86, 84), koza (196, 104) — z mroku widać tylko oczy (`.se-oczy`, mrugają co 3,4 s).
`createZasadzka()` → `{ widoczni, oswietleni, nastepny, koniec, swiec(x, y) }`: światło trafia postać w promieniu 34, a koza wychodzi
dopiero, gdy trzy pozostałe są sprawdzone. Przycisk `[data-event-akcja="poswiec"]` „Poświeć dalej” prowadzi latarkę bez palca.
Dźwięki: `chrumkanie`, `lisc`, `tupot`, a na końcu `koza-meee`. Nie ma czasu ani przegranej.

## `duszki/event.js` — „Pogotowie Duszkowe”

`DUSZKI` — gość „Sowa Duszkołap”, `nagrody: ["skorka:duszkolap", "ozdoba:sufit:duszki"]`, `piorkaZaPowtorke: 15`, `gotowy: true`,
`znajdzka: { nazwa: "Duszek!", czeka: "Ktoś tu buczy!", polowa: "Coś tu buczy coraz bliżej!", svg: SLOIK_SVG }`. Na strychu
Dziupli zgasła lampka i osiem duszków, które boją się ciemności, uciekło do ośmiu gier (bez Sowich Fiolek).

Każdy duszek to **dwa zadania** (`duszek(id, …)` w kodzie):

1. `<id>` — `krok: true`, duszek do wytropienia w grze, z własnym rysunkiem `svg` i rodzajem jak przy listach. Po wytropieniu
   gra pokazuje „Duszek! <imię>. <jak uciekł> Złap go na strychu Dziupli!”;
2. `lowy-<id>` — `typ: "lowy"`, `gra: ""`, `po: [<id>]`, `duszek: <id>`: łapanie na strychu, w arkuszu Dziupli.

Zadania `krok` nie liczą się do postępu, więc komplet to osiem duszków w słoikach („3 z 8”), a w profilu jest 16 wpisów.

| Duszek     | Imię i gra              | Próg w grze                                                  | Jak ucieka na strychu                                        |
| ---------- | ----------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| `budzik`   | Buudzik, `runner`       | bieg od 1200 m (Miasto), co 300, ulga 200 do 600 (≥ 400 m)   | siedzi 2,5 s, dzwoni i przeskakuje w inne z 6 miejsc         |
| `busola`   | Buusola, `sowa3`        | bieg od 1500 m (2. plansza), co 250, ulga 250 do 750 (≥ 500) | leci (62/s) dokładnie odwrotnie, niż pokazuje jej strzałka   |
| `burza`    | Buurza, `jumper`        | bieg od 300 m, co 60, ulga 50 do 150 (≥ 80 m)                | co 2,7 s grzmi i odskakuje o 110                             |
| `burak`    | Buurak, `ogrody`        | 1 złapana złota kózka                                        | wygląda na 2,1 s z jednej z 3 skrzynek, 0,75 s jest schowany |
| `bukiet`   | Buukiet, `szklarnia`    | 2 zamówienia                                                 | lata powoli (30/s), co 2,6 s kicha i odrzuca go o 84         |
| `buleczki` | Buułeczki, `trojki`     | 2 wygrane plansze                                            | trzy krążą razem; złapana wypada, a reszta zwalnia           |
| `buty`     | Buuty, `farma` (`noce`) | 2 noce; w grze „Kalosze, które chodzą same”                  | dwa kalosze podskakują po podłodze, każdy w swoją stronę     |
| `buziak`   | Buuziak, `pupil`        | `zbior`: 4 czynności opieki                                  | sam leci do światła (88/s), bo chce dać buziaka              |

`SLOIK_SVG` 40 × 40 — duszek w słoiku z żółtym wieczkiem. Nazwy, postacie i rysunki są nasze; test pilnuje listy cudzych
nazw i strasznych słów, których nie ma w żadnym pliku folderu.

### `duszki/duchy.js`

Wnętrza SVG, siatka 64 × 64, kontur `#3b2f4a` 2,8: `DUCHY[id]` (osiem postaci; prześcieradełko z łapkami i falbanką, oczy
z odblaskiem, rumieńce), `BUULECZKI` (`kajzerka`, `grahamka`, `bagietka`), `KALOSZ`, `BUURMISTRZ` (128 × 128: cylinder, monokl,
wąsy, szarfa „STRYCH”) i `serce`. `obrazekDuszka(id)` — pełny SVG z przestrzenią nazw (gra zamienia go na obrazek).

### `duszki/lowy.js` — zasady łapania

`createLowy(id, { losuj })` → `{ stan, swiec(x, y), zgas(), pomoz(), krok(dt), wSwietle(duch), promien(), postep() }`; `id` to duszek
albo `burmistrz` (`NA_STRYCHU`). Bez strony i zegara. Strych `STRYCH` ma 320 × 330 jednostek, podłoga jest na 292.

- `stan.duchy` — `{ id, x, y, schowany, zlapany, lapany, postep 0–1, czas, znak, strzalka? }`; `stan.rura` — światło gracza
  `{ x, y, wlaczona }`; `stan.druga` — światło Sowy Duszkołap (tylko przy Buurmistrzu).
- **Światło** ma promień `SWIATLO.zwykle` 35, po „Pomóż mi” `SWIATLO.pomoc` 60, a duszek rusza się wtedy `SENNOSC` 0,45 raza wolniej.
- Duszek, którego środek jest w kręgu, usypia: `postep` rośnie o `dt / czas` (pojedyncze 5 s, bułeczki po 2,2 s, kalosze po
  2,8 s, Buuziak 4 s, Buurmistrz 9 s). Poza światłem postęp stoi w miejscu i nigdy nie spada. Schowanego nie da się świecić.
- `krok(dt)` zwraca zdarzenia: `dzwoni`, `grzmi`, `wyglada`, `kicha`, `tupie`, `zlapany:<id>` i na końcu `koniec`.
- **Buurmistrz** buja się wokół środka, a światło Duszkołapa krąży koło niego. Liczy się tylko to, czy krąg gracza jest
  nad kręgiem Duszkołapa (środki bliżej niż promień).

### `duszki/strych.js` — widok

- `pokazStrych(miejsce, { id, tlo, skrzynki, opis, zdarzenie, ruch, sound })` → `{ pomoz(), destroy() }`. Rysuje `.se-strych[data-strych]`
  (`role="application"`, fokus): tło, snopy światła (`polygon.se-snop`, `circle.se-krag`; Duszkołap ma klasę `is-drugi`), postacie
  `.se-duch[data-duch]` z pierścieniem postępu `.se-miernik`, strzałkę Buusoli i — przy Buuraku — skrzynki przed nim. Rura
  gracza wychodzi z (160, 330), Duszkołapa z (316, 322).
- **Sterowanie:** palec i mysz przez zdarzenia wskaźnika z przechwyceniem; na dotyku światło jest 54 jednostki **nad** palcem,
  żeby go nie zasłaniał. Mysz prowadzi światło także bez wciskania. Strzałki przesuwają je 230 jednostek na sekundę. Oderwany
  palec zostawia światło tam, gdzie było. `touchstart` ma `preventDefault()`, więc arkusz się nie przewija.
- Pętla `requestAnimationFrame` (krok najwyżej 0,05 s — po powrocie do karty nic nie przeskakuje) stoi po złapaniu i po
  zamknięciu widoku. Dźwięki zdarzeń: `DZWIEKI` (`dzwonek`, `boss-faza`, `puf`, `apsik`, `tupot`, `gwiazdka`), głośność 0,5.
- `przyciskPomocy(slowa, pomoz, mow)` — „Pomóż mi” powiększa światło i zmienia się w „Pomóż mi bardziej”; druga prośba oddaje
  rurę Sowie Duszkołap, która sama prowadzi światło na duszka, a przycisk gaśnie.
- `lowyNaStrychu(body, dane, wskazowka, narzedzia)` — zadanie `lowy` dla Dziupli: imię i zdanie `[data-lowy-zdanie]`, strych
  i pomoc. Po `koniec` od razu `zlapane()` (zapis w profilu), `krysztal`, a po 0,7 s (przy „Mniej ruchu” zaraz) duży słoik
  z duszkiem `[data-lowy-zlapany]` i „Odstaw słoik na półkę”. Kto wyjdzie wcześniej, łapie tego duszka od początku.

## `zombie/event.js` — „Noc Żywych Warzyw”

`ZOMBIE` — gość „Sowa Zombie”, `nagrody: ["lokator:kamerdyner", "skorka:zombie"]`, `piorkaZaPowtorke: 15`, `gotowy: true`,
`karta: "Recepta z „Anty-Bulu”"` (tytuł karty w Sowich Fiolkach), `portal: "namiot"` (namiot stoi na Farmie od włączenia eventu
aż do finału, dyżur można przyjąć też tam), `swiat: () => import("./swiat.js")`, `znajdzka: { nazwa: "Mamy to!", nowaWarta: "Zapadła
noc. Na polu ktoś ziewa… Zajrzyj do namiotu!", svg: MARCHEWKA_SVG }`. `MARCHEWKA_SVG` 40 × 40 — zaspana marchewka z plastrem.

Zaraza wzięła się z lizania: wszystko, co polizała Koza Kamerdyner (Potwór z Grządek ze śledztwa Sowiedźmina), wstało
o północy. Zombiaki nie gryzą, tylko szukają wolnej grządki, żeby się wyspać. Kluczem do leku jest jej ślina, a brakującym
składnikiem — ziewnięcie Niekcieja.

| Zadanie      | Typ       | Gdzie i co                                                            |
| ------------ | --------- | --------------------------------------------------------------------- |
| `noc-1`      | `warta`   | namiot, od razu po przyjęciu dyżuru: marchewki i ziemniaki, 8 warzyw  |
| `mikroskop`  | `badanie` | namiot: trzy krople, w każdej jeden zarazek w muszce                  |
| `noc-2`      | `warta`   | namiot, po przespanej nocy: cebule w trzech piżamach, rządek groszków |
| `slina`      | `badanie` | namiot: od czego pocieknie ślinka Kozie Kamerdyner                    |
| `lek`        | `eliksir` | Sowie Fiolki, plansza `lek` (5 kolorów) w `SowieFiolki/zlecenie.js`   |
| `noc-3`      | `warta`   | namiot, po przespanej nocy: Wielka Dynia i Niekciej na skraju pola    |
| `ziewniecie` | `badanie` | namiot: trzy ziewnięcia Niekcieja do słoika                           |
| `leczenie`   | `warta`   | namiot, po przespanej nocy: konewka z lekiem, na końcu Sowa Zombie    |

Każde zadanie ma `po` z poprzednim, więc otwarte jest zawsze jedno. `warta` ma `licznik: "noce"` i `cel` 0 (pierwsza) albo 1:
licznik nocy rusza po otwarciu zadania, a `tropy.pora(id)` mówi, czy już pora. Najszybsze przejście to 3 noce na Farmie. `okrzyk`
zastępuje „Mamy to!”: „Pole obronione!”, „Lekarze klaszczą!”, „Lek zmieszany!”, „Wszyscy zdrowi!”. `etapy` ma jedno zdanie, po
zmieszaniu leku. Nazwy i postacie są nasze; test pilnuje listy cudzych nazw i strasznych słów w całym folderze.

### `zombie/namiot.js` — `oknoNamiotu({ show, tropy, play, przejdz, fabula, grafiki })`

Okno Farmy po stuknięciu namiotu (`okno` w `sceny.js`, otwiera je `pokazOkno`). Widok jest w `data-portal`, przyciski mają
`data-event-akcja`. `widok()` pokazuje zawsze to, co jest teraz do zrobienia:

- `rozmowa` — kwestie po kolei („Dalej”, `dalej`), na końcu przyciski. Przed przyjęciem dyżuru to `fabula.zlecenie` (od edycji 2
  z `fabula.powrot` na początku) z „Biorę dyżur!” (`przyjmij`) i „Może później”. Przed zadaniem `zadania[id].przed` z „Na pole!”
  (`obrona`), „Do pracy!” (`badanie`) albo „Do Sowich Fiolek” (`fiolki`) i „Wracam na Farmę”, a pod nimi `dyzur()`: „Dyżur: 3 z 8”
  i osiem kratek `.se-dyzur` (zrobione z rysunkiem, reszta „?”). Po zadaniu `zadania[id].po` i „Dalej” (`nastepne`);
- `dzien` — na wartę jeszcze nie pora: `zadania[id].noc` i „Idę spać” (`spij`, zamyka okno);
- `obrona`, `badanie` — opisane niżej; `komplet` — Koza Kamerdyner z walizką i „Do Dziupli” (`dziupla`).

Rozmowa o marchewce, która po próbie leku nie może przestać tańczyć (`zadania["noc-3"].proba`), jest raz na otwarcie strony.
Zadanie zapisuje się zaraz po wygranej, przed rozmową, więc zamknięcie okna niczego nie cofa.

### `zombie/obrona.js` — zasady obrony pola

`createObrona(id, { proba })` → `{ stan, najblizszy(), rzuc(x, y), ziewnij(), pomoz(), postep(), krok(dt) }`; bez strony i zegara. Pole
`POLE` ma 320 × 380 jednostek: zombiaki wychodzą na wysokości 46, pięć grządek jest na 308 (x: 36, 98, 160, 222, 284),
a Sówka rzuca z (160, 356).

| Warzywo (`WARZYWA`) | Poduszek do snu | Szybkość | Promień | Osobliwość                                         |
| ------------------- | --------------- | -------- | ------- | -------------------------------------------------- |
| `marchewka`         | 1               | 27       | 20      | —                                                  |
| `ziemniak`          | 2               | 19       | 22      | —                                                  |
| `groszek`           | 1               | 35       | 13      | idzie rządkiem (`rzadek`, co 0,55 s)               |
| `cebula`            | 3               | 20       | 22      | po każdej poduszce zdejmuje jedną piżamę           |
| `kalafior`          | 2               | 23       | 21      | mocno się kiwa                                     |
| `dynia`             | 3 ziewnięcia    | 8        | 46      | `duza`: poduszka się odbija; siada przed grządkami |
| `sowa`              | 1 (lek)         | 20       | 26      | Sowa Zombie, ostatnia w `leczenie`                 |

- `NOCE[id].zombiaki` — `{ po, rodzaj, x }`, kto i w której sekundzie wychodzi (8, 15, 12 i 17 postaci). Każdy idzie do najbliższej
  wolnej grządki i skręca dopiero w dolnej połowie pola.
- **Rzut** (`PODUSZKA`): leci 0,26 s, trafia w promieniu 34 + pół promienia warzywa, potem 0,22 s przerwy. Kto dojdzie, śpi na
  grządce; zwalniają ją dwie poduszki (`POBUDKA`).
- **Niekciej** (tylko `noc-3`, `ZIEWNIECIE`): fala idzie w górę 260 jednostek na sekundę, każdemu odejmuje jedną siłę i na 3,2 s
  zwalnia do 0,45; potem Niekciej odpoczywa 7 s.
- **Lek** (`leczenie`, `LEK`): zasięg 44, jedna porcja leczy każdego, Wielka Dynia pije trzy. Kto dojdzie do grządki, wraca na
  środek pola, więc tej nocy nie da się przegrać.
- **Przegrana** (`wynik: "chrapanie"`) dopiero, gdy wszystkie pięć grządek jest zajętych naraz. Nic nie przepada: ta sama noc
  zaczyna się od nowa z `proba + 1`, a tempo spada o 15% na próbę (najmniej 0,55).
- „Pomóż mi” (`pomoz()`): dr Klekot rzuca sam co 1,7 s (`RZUT_KLEKOTA`) i szturcha Niekcieja; druga prośba zwalnia zombiaki
  do 0,65. Kto tylko poprosi dwa razy o pomoc, też wygra każdą noc.
- `krok(dt)` zwraca zdarzenia: `rzut`, `puch`, `trafiony:<rodzaj>`, `odbita`, `spi:<rodzaj>`, `zdrowy:<rodzaj>`, `zajeta`, `wolna`,
  `ziew`, `koniec`, `chrapanie`.

### `zombie/pole.js` — `pokazPole(miejsce, { fabula, grafiki, id, play, wygrana, proba })`

`.se-obrona[data-obrona]`: zdanie `[data-obrona-zdanie]`, pole `.se-pole` (`role="application"`, fokus) i przycisk. Na polu tło
`grafiki.pole()`, grządki `.se-grzadka` (`is-zajeta` ze śpiochem), warzywa `.se-zombiak[data-zombiak][data-stan]` (`zombie`, `spi`,
`zdrowe`), rzuty `.se-rzut`, obłoczki `.se-puch`, Sówka i — trzeciej nocy — Niekciej (`niekciej`). Licznik „Uśpione 3 / 8”.

- Rzuca stuknięcie (`pointerdown`) w miejsce stuknięcia; rzut w przerwie czeka i leci, gdy tylko może. Spacja i Enter rzucają
  w najbliższego. `touchstart` ma `preventDefault()`, więc okno się nie przewija.
- Pętla `requestAnimationFrame` (krok najwyżej 0,05 s) kończy się z wynikiem albo z zamknięciem okna. Pozycje to `transform` ze
  skalą z szerokości pola (`ResizeObserver`).
- Po `koniec` pole robi się jasne (`is-swit`), `wygrana()` zapisuje zadanie, a przycisk zmienia się w „Do namiotu” (`dalej`, zdarzenie
  `se-pole-dalej`). Po `chrapanie` (`is-chrapie`) jest „Jeszcze raz” (`od-nowa`).
- `DZWIEKI` — dźwięk, głośność i wysokość do każdego zdarzenia: `swist`, `puf`, `skok`, `lisc-zloty`, `szelest`, `ziewniecie`, `krysztal`,
  `kolysanka`.

### `zombie/badania.js`

Każde badanie rysuje się w `content` (`[data-badanie]`) i po zrobieniu woła `gotowe(pasek)`. Nie ma czasu ani przegranej.

- `mikroskop` — `KROPLE`: 6 zarazków w kolorze, 8 szarych, 9 szarych i krążących. `losujKrople` daje dokładnie jeden `muszka`, nigdy
  w środku; `miejscaWKropli` — jeden w środku, reszta na okręgu. Zły zarazek (`[data-zarazek]`) przedstawia się i blednie
  (`is-niewinny`), właściwy ucieka do następnej kropli po 1,1 s. „Pomóż mi” podświetla go (`is-swieci`).
- `bankSliny` — trzy próby po trzy rzeczy (`[data-proba]`): sałata, znaczek i kalafior na srebrnej tacy napełniają słoik
  (`[data-sloik]` 0–3), inne kończą się żartem.
- `ziewniecie` — `createZiewanie()`: kreska idzie od 0 do 1 przez 2,2 s, między ziewnięciami 0,9 s przerwy, złote pole wokół 0,58 ma
  szerokość 0,3, 0,25 i 0,2. `lap()` → `dobrze`, `wczesnie`, `pozno` albo pusty tekst. „Pomóż mi”: 1,7 raza wolniej i pole 1,6 raza
  szersze. Dźwięki badań: `apsik`, `babelki`, `gwiazdka`, `koza-meee`, `siorb`, `ziewniecie`, `psss`, `korek`.

## `mistrz/event.js` — „Krytyczne Hu-hu”

`MISTRZ` — gość „Koza Kamerdyner” (jako Mistrz Gry), `nagrody: ["skorka:mistrz", "ozdoba:zabawka:zlota-k20"]`, `nagrodyDodatku:
["ozdoba:miejsce:kapec"]`, `piorkaZaPowtorke: 15`, `gotowy: true`, `portal: "dziupla"`, `znajdzka: { nazwa: "Krytyczny sukces!", czeka: "Coś się tu
turla!", polowa: "Coś błyszczy pod ogonem!", svg: KOSTKA_SVG }`. Kostki i podręczniki do gier fabularnych schły na parapecie przy
otwartym oknie i porwał je przeciąg.

**Kampania** to 13 zadań: dziewięć rzeczy w dziewięciu grach i cztery **sesje** przy stole w Dziupli (`typ: "sesja"`, `gra: ""`, `przygoda` —
wpis w `przygody.js`). Sesja otwiera się, gdy leżą na stole jej podręcznik i kostki (`po`). Kolejność przygód wybiera gracz.

| Przygoda (`przygoda`)             | Podręcznik                                                | Kostki                                            | Sesja                        |
| --------------------------------- | --------------------------------------------------------- | ------------------------------------------------- | ---------------------------- |
| Neurosowa, edycja 1,5 `neurosowa` | `ksiega-neurosowa`, `runner`: bieg od 1200 m, co 300      | `kostki-k20`, `sowa3`: bieg od 1500 m, co 250     | Molokawa nie śpi             |
| Wypad 2½ `wypad`                  | `ksiega-wypad`, `farma`: 2 noce, właz na ulicy Sowiogrodu | `cola`, `fiolki`: eliksir, dopiero po podręczniku | Pranie nigdy się nie zmienia |
| Młotek Fantasy `mlotek`           | `ksiega-mlotek`, `ogrody`: 1 złota kózka                  | `kostki-k10`, `szklarnia`: 2 zamówienia           | Cień nad Miednicheimem       |
| Młotek 40 000 `mlotek40`          | `ksiega-40`, `jumper`: bieg od 300 m, co 60               | `wiadro-k6`, `trojki`: 2 wygrane plansze          | Kocyk dla Imperatora         |

Trzynaste zadanie, `zlota-k20`, otwiera się po czterech sesjach: `pupil`, `zbior`, 4 czynności opieki (Sowi Pupil wysiaduje kostkę, bo
myśli, że to jajko). Ulgi w biegach są takie jak u Duszkołapa. `etapy` — po parze rzeczy z jednej przygody gra mówi „Komplet!
Siadamy do stołu w Dziupli.”. `karta: "Przepis z podręcznika"` i `poEliksirze: { tekst: "Do Dziupli", adres: "../index.html#przygody" }` —
tytuł karty w Sowich Fiolkach i przycisk po ułożeniu coli. `swiat.js` daje Fiolkom rysunek butelki i barszczu (`SWIAT.rzeczy`), a na Farmie
event nie stawia niczego poza włazem i kapciem (`wGrze: "Właz do schronu"`, `"Ogromny mokry kapeć"`, własne rysunki).

**Dodatek** (K44, K45) to dziewięć zadań z polem `dodatek: true`, zawsze za zadaniami kampanii: trzy podręczniki, trzy rzeczy i trzy sesje. Nie
liczą się do „x z 13”, nie zatrzymują Złotej k20 ani zakończenia i można je robić przed zakończeniem albo po nim. Za komplet dodatku jest
Kapeć Kapciulhu, nowe miejsce Sówki w Dziupli.

| Przygoda (`przygoda`)             | Podręcznik                                           | Rzecz                                                | Sesja                     |
| --------------------------------- | ---------------------------------------------------- | ---------------------------------------------------- | ------------------------- |
| Lochy i Smoczki `lochy`           | `ksiega-lochy`, `sowa3`: bieg od 1500 m, co 250      | `kostki-smoczki`, `pupil`: 3 czynności opieki        | Smok bez smoczka          |
| Zew Kapciulhu `kapciulhu`         | `ksiega-kapciulhu`, `runner`: bieg od 1200 m, co 300 | `kapec`, `farma`: 2 noce, kapeć na ulicy Sowiogrodu  | Drugi kapeć               |
| Sowampir: Przebieranki `sowampir` | `ksiega-sowampir`, `jumper`: bieg od 300 m, co 60    | `barszcz`, `fiolki`: eliksir, dopiero po podręczniku | Bal Wielkich Przebieranek |

Światy nawiązują do znanych gier fabularnych, ale nazwy, teksty i rysunki są nasze. Test pilnuje listy cudzych nazw, których nie
ma w żadnym pliku folderu, oraz tego, że Niekciej mówi tylko „Nie kce mi się.”.

### `mistrz/zasady.js` — kostki siedmiu gier

Czyste funkcje. `CECHY` — litery S.O.W.A.: Siła, Odwaga, Wdzięk, Apetyt (postać ma w każdej 1–5). `NAJWYZSZA` = 6: cecha 5 i +1 z rozmowy.
`LIZNIECIA` = 3 na przygodę. `kostka(scianki, los)`, `setka(dziesiatki, jednosci)` (00 to 100), `ZASADY[gra]` i `createRzut({ gra, cecha, los, czerwone })`.

| Gra         | Rzut                                                                                           | Udany                           | Co jeszcze (raz na rzut)                                                      |
| ----------- | ---------------------------------------------------------------------------------------------- | ------------------------------- | ----------------------------------------------------------------------------- |
| `neurosowa` | 3 × k20, próg `4 + 2 × cecha`                                                                  | dwie kostki nie wyższe niż próg | `wprawa` = cecha: punkt obniża złą kostkę o 1 (`obniz`)                       |
| `wypad`     | liczba 1–100 na ekranie Sów-Boya, próg `min(95, 14 + 15 × cecha)`                              | liczba nie wyższa niż próg      | dwa punkty akcji na scenę: po pudle można wybrać inny pomysł                  |
| `mlotek`    | k100 z dwóch k10 (cyfry 0–9), próg `3 + 14 × cecha`                                            | liczba nie wyższa niż próg      | zamiana cyfr (`zamien`); udany dublet to Furia Miednicy                       |
| `mlotek40`  | `min(16, max(4, 3 × cecha))` kostek k6 w dwóch rzutach: zostają 4–6 (czerwone od 3)            | co najmniej dwie dobre po obu   | `maDrugiRzut()`, `dalej()` odkłada odpadłe i zaczyna drugi rzut               |
| `lochy`     | 2 × k20, liczy się lepsza; premia `3 × cecha`                                                  | razem co najmniej 24            | `bard()` dorzuca k6 (kostka leży obok tacy jako `odlozona`), gdy brakuje do 6 |
| `kapciulhu` | k100 z dwiema kostkami dziesiątek i jedną jedności, liczy się mniejszy wynik; próg `9 × cecha` | liczba nie wyższa niż próg      | `naSile()` — wszystkie kostki jeszcze raz                                     |
| `sowampir`  | `3 + cecha` kostek k10 (1–10), dwie pierwsze czerwone, „głodne”                                | cztery kostki od szóstki w górę | `silaWoli()` — do trzech najsłabszych kostek jeszcze raz                      |

- `stan`: `{ gra, cecha, czerwone, prog, kostki: [{ rodzaj, kolor, wartosc, dobra, polizana, odlozona? }], faza: "przed" | "po", udany,
krytyk, ile }` oraz pola gry: `wprawa` i `starczy` (punktów wprawy wystarczy), `zamiana` i `warto` (ratunek pomoże), `liczba`, `etap`,
  `premia`, `trudnosc`, `bard`, `suma`, `brakuje`, `sila`, `wola`, `glod` (nieudany rzut z jedynką na głodnej kostce — tylko żart).
- `krytyk` tylko przy udanym rzucie: jedynka w Neurosowej, 1–5 w Wypadzie i Kapciulhu, dublet w Młotku, pięć dobrych kostek w drugim rzucie
  Młotka 40 000, dwudziestka w Lochach, dwie dziesiątki w Sowampirze.
- **Liźnięcie** (`moznaPolizac()`, `poliz()`) — po nieudanym rzucie Koza Kamerdyner liże złe kostki i te turlają się jeszcze raz:
  w Neurosowej najgorsza, w Wypadzie ekran, w Młotku dziesiątki, w Młotku 40 000 i Sowampirze wszystkie, które odpadły, w Lochach gorsza
  k20, w Kapciulhu gorsza kostka dziesiątek.
- `szansa(cecha)` liczy prawdziwą szansę razem z ratunkiem z zasad gry, bez liźnięć i drugiego punktu akcji. `opisSzansy(szansa)` →
  `{ procent: "66%", slowo, stopien }` to napis na przycisku: „pewniak” od 0,85 (3), „duża szansa” od 0,62 (2), „pół na pół” od 0,44 (1), niżej
  „szaleństwo” (0). `szansaRozmowy(cecha)` = `min(95, 15 + 15 × cecha)`%: 30, 45, 60, 75, 90 i 95%.

Szanse są wyraźnie różne (K46): cecha 1 to około 30%, 3 — około 65%, 5 — około 90%. Silna postać łatwo radzi sobie siłą, a trudno jej coś
wyprosić, i odwrotnie.

| Cecha       | 1    | 2    | 3    | 4    | 5    | 6    |
| ----------- | ---- | ---- | ---- | ---- | ---- | ---- |
| `neurosowa` | 0,28 | 0,49 | 0,70 | 0,88 | 0,98 | 1,00 |
| `wypad`     | 0,29 | 0,44 | 0,59 | 0,74 | 0,89 | 0,95 |
| `mlotek`    | 0,31 | 0,50 | 0,66 | 0,83 | 0,90 | 0,95 |
| `mlotek40`  | 0,26 | 0,47 | 0,70 | 0,84 | 0,92 | 0,94 |
| `lochy`     | 0,31 | 0,54 | 0,72 | 0,85 | 0,94 | 0,99 |
| `kapciulhu` | 0,31 | 0,55 | 0,71 | 0,83 | 0,91 | 0,95 |
| `sowampir`  | 0,31 | 0,60 | 0,75 | 0,83 | 0,89 | 0,93 |

### `mistrz/przygody.js`, `przygody/*.js` i `kwestie/*.js`

`PRZYGODY[gra]` — `{ gosc, zasada, wstep, powitanie: { kto, tekst, odpowiedzi (3) }, krytyk, bohaterowie (6), sceny (6), konce (4), pudlo?, losowani? }`.

- **Bohater:** `{ id, imie, opis, cechy: { s, o, w, a }, talent: { nazwa, tekst }, czerwone? }`. W jednej przygodzie każdy ma inne cechy, a różnica
  między najmocniejszą i najsłabszą to co najmniej 2. `talent` działa raz w przygodzie: udana scena bez rzutu, `tekst` to jej skutek.
- **Scena:** `{ id, tytul, zajawka (na rozdrożu, tylko sceny 2–5), tekst, pomysly (4), rozmowa: { kto, tekst, odpowiedzi (3) }, glos: { kto, tekst, dopisek? } }`.
  Pomysł: `{ cecha, tekst, udany, nieudany }`, po jednym na każdą cechę w kolejności S, O, W, A. Odpowiedź: `{ cecha, tekst, reakcja }`. Odpowiedzi
  z `powitanie` to żarty bez skutku: `{ tekst, reakcja }`. Nieudany rzut też prowadzi dalej, tylko śmieszniej.
- **`KWESTIE[gra][scena][bohater]`** — `{ pomysl: { cecha, tekst, udany, nieudany }, odpowiedz: { cecha, tekst, reakcja } }`: to, co w tej scenie wymyśli
  i powie tylko ta postać. Własny pomysł jest zawsze na cechę 3–5. `KWESTIE[gra][scena].gafa` — skutek nieudanej odpowiedzi w tej scenie.
- `pomyslyBohatera(gra, scena, id)` — cztery pomysły; wspólny na cechę postaci zastępuje jej własny (`wlasny: true`).
  `odpowiedziBohatera(gra, scena, id)` — własna odpowiedź (zawsze udana) i trzy wspólne.
- `SCEN_W_SESJI` = 4: pierwsza scena, dwie z czterech środkowych i ostatnia. `drogi(przygoda, byly, poznane, los)` — dwie karty na rozdrożu, najpierw
  sceny, których gracz nie zna. Cała przygoda ma więc sześć miejsc na dwa albo trzy razy.
- `gwiazdki(udane)`: 0 → 0, 1 → 1, 2 i 3 → 2, 4 → 3. `konce[n]` — zakończenie na `n` gwiazdek. `punkty(udane, krytyki)` = 100 + 100 za scenę + 50 za
  krytyk, tylko na karcie postaci.
- `wczytajGre(przygoda, gra)` — zapis przerwanej przygody `{ bohater, sceny, wyniki, krytyki, liz, talent, teraz, rozmowa }` sprawdzony pole po polu;
  popsuty albo niemożliwy (np. scena nie na swoim miejscu) daje `null`. `scenySprzedRozbudowy(przygoda)` — trzy sceny, które były w przygodzie przed
  dodaniem następnych: rozegrana wtedy sesja nie ma zapisu `poznane`, więc liczy się jako „3 z 6”.
- `losowani: true` ma Młotek Fantasy: profesję losuje rzut k10.
- `przygody/budowa.js` — cegiełki tekstów: `przygoda`, `pomysl`, `bohater` (cechy razem 12), `rozmowa`, `odpowiedz`, `zart`, `glos`, `niekciej(dopisek)`,
  `kwestie` i `wlasne`. Wszystko opowiada Koza Kamerdyner na „Ty”, więc teksty pasują do każdego gracza.

| Gra         | Gość                 | Postacie (S, O, W, A)                                                                                                                                                                                                 | Sceny po kolei (pierwsza, cztery z rozdroży, ostatnia)                  |
| ----------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `neurosowa` | Sowa Cyberpunk       | Kurierka Turbina 2, 5, 3, 2; Monter Śrubka 4, 2, 2, 4; Treserka Karaluchów 1, 3, 5, 3; Łowczyni Śrubek 3, 4, 2, 3; Kucharz Polowy 3, 2, 2, 5; Wróżbita Pogodowy 1, 3, 4, 4                                            | `opony`, `robot`, `zlomowisko`, `tunel`, `radio`, `molokawa`            |
| `wypad`     | Sowa Postapo         | Mieszkaniec Schronu 3, 4, 3, 2; Handlarka Kapslami 1, 2, 5, 4; Zielony Osiłek 5, 3, 2, 2; Grajek z Grzechotką 2, 3, 5, 2; Robot Blaszek 4, 1, 3, 4; Pilotka Balonu 2, 5, 2, 3                                         | `nadzorca`, `megatonka`, `supersam`, `kino`, `stacja`, `pazur`          |
| `mlotek`    | Sowa Czarodziej      | Szczurołap z pieskiem 2, 4, 3, 3; Pogromca Trolli na emeryturze 5, 4, 1, 2; Sprzedawczyni Rzepy 2, 1, 4, 5; Bosy Kucharz 2, 2, 3, 5; Uczennica Magii Ognia 1, 5, 4, 2; Rycerz na Koziołku 4, 4, 3, 1                  | `karczma`, `kanaly`, `most`, `targ`, `mlyn`, `prorok`                   |
| `mlotek40`  | Sowa Duszkołap       | Kosmiczny Sowiarz 5, 4, 1, 2; Kapłan Drukarki 1, 3, 5, 3; Zielony z bandy ŁAAAP! 3, 3, 1, 4 (czerwone kostki); Komisarz Kapelusz 2, 5, 4, 1; Kucharka Pułkowa 3, 2, 2, 5; Nawigatorka 1, 4, 4, 3                      | `duch`, `inkwizytor`, `okienko`, `rakieta`, `roj`, `fotel`              |
| `lochy`     | Sowa Alchemik        | Barbarzyńca w Szlafroku 5, 3, 1, 3; Druidka od Doniczek 2, 2, 4, 4; Łotrzyk w Miękkich Kapciach 2, 5, 3, 2; Paladynka w Garnku 4, 4, 2, 2; Czarodziej Pierwszego Poziomu 1, 4, 3, 4; Krasnolud z Warkoczem 4, 1, 3, 4 | `kolatka`, `sowomis`, `mimik`, `wielkooki`, `galareta`, `smoczek`       |
| `kapciulhu` | Babcia Uszatka       | Detektyw z Lupą 2, 4, 3, 3; Nocny Bibliotekarz 1, 3, 5, 3; Reporterka Kuriera Mglistego 2, 5, 3, 2; Marynarz Lądowy 5, 3, 2, 2; Profesor od Zawijasów 1, 4, 2, 5; Medium na Pół Etatu 3, 2, 4, 3                      | `ksiega`, `latarnia`, `orkiestra`, `kolko`, `spizarnia`, `przedwieczny` |
| `sowampir`  | dr Pawcio, Piórkolog | Hrabina Falbana 2, 2, 5, 3; Poeta z Poddasza 1, 4, 4, 3; Motocyklistka Mgła 4, 5, 2, 1; Opiekun Nietoperzy 3, 3, 2, 4; Bankier o Północy 2, 3, 5, 2; Nieśmiały spod Kaptura 4, 2, 2, 4                                | `bramka`, `lustra`, `lowca`, `dentysta`, `barszczbank`, `ksiaze`        |

### `mistrz/kostki.js` — taca

`createTaca(miejsce, { sound, stukniecie(index), rzut(impuls) })` → `{ ustaw(kostki, prog), wyloz(kostki), rzuc(ktore, kostki, impuls), odswiez(kostki),
poliz(ktore), destroy() }`; `rzuc` i `poliz` zwracają obietnicę końca ruchu. Wynik jest znany przed rzutem, a taca tylko pokazuje, jak
kostki do niego dochodzą. `wyloz` pokazuje kostkę, która dopiero wchodzi do gry (k6 barda).

- Kostki to przyciski `.se-kostka[data-kostka]` (`aria-label` „k20: 7, dobra”) z rysunkiem 64 × 64: `rysunekKostki(kostka, wartosc)`. Bok w px:
  k6 32–46 (szerokość tacy / 7,4, powyżej 10 kostek / 8,6), jedna k10 albo k20 do 104 (/ 3), dwie i trzy do 84 (/ 3,8), garść k10 do 60 (/ 5,6).
- Kolory k10 mówią, co kostka pokazuje: `roz`, `glebina` i `mul` — dziesiątki („70”), `noc` i `barszcz` — liczby 1–10 (`barszcz` to „głodna”),
  `blekit` — jedności 0–9.
- **Ruch:** prędkość 760–1500 px/s w kierunku pstryknięcia (bez niego w górę) ± 0,75 rad, tarcie `exp(−dt × (1,5 + 1,4 × czas))`, od
  brzegów odbicie × 0,82, kostki się nie nakładają (promienie razem × 0,96, oddają 0,9 prędkości) i trącają te, które już leżą.
  Ścianka zmienia się co 34 px drogi. Koniec, gdy wszystkie są wolniejsze niż 16 px/s, najdalej po 2,6 s; krok najwyżej 0,032 s.
  Dźwięki: `klik` 0,4 przy odbiciu (nie częściej niż co 0,09 s), `kamien` 0,35 na koniec.
- **Pstryknięcie:** ruch palca po tacy dłuższy niż 24 px woła `rzut({ x, y })` w px na ms. Taca ma `touch-action: none`.
- **Sów-Boy** (`rodzaj: "ekran"`): zamiast kostek liczba `[data-sowboy]`, pasek szansy i kreska wyniku; 13 kroków co 35–143 ms.
- **Liźnięcie:** `.se-lizawka` — głowa Kozy Kamerdyner (`glowaKozy`, `oczyLizace`, `JEZOR_LIZE` z `koza.js`) pochyla się nad kostką 1,1 s; przy kilku
  kostkach (`is-hurtem`) przejeżdża językiem przez całą tacę 1,3 s. Dźwięk `siorb`. Polizana kostka zostaje z błyskiem (`is-polizana`).
- `spokojnie()` — ograniczenie ruchu w systemie albo `sowie-reduced-effects`: kostki od razu leżą, język się nie pokazuje.

### `mistrz/stol.js` — `sesjaPrzyStole(body, dane, wskazowka, { sound, pokaz, koniec, wroc, poWidoku, rozegrana, stol, zapamietaj })`

Widoki o nazwie `sesja`, po kolei: wstęp (`grafiki.stolik(gra)`, opowiada Koza Kamerdyner), powitanie gościa z trzema żartobliwymi odpowiedziami
`[data-zart]`, wybór postaci, cztery sceny (między nimi dwa rozdroża) i zakończenie.

- **Postacie:** karta zaznaczonej postaci `[data-karta]` (imię, opis, cechy, talent), pod nią sześć przycisków `[data-bohater]` (`aria-pressed`) i „Gram!”
  (`gram`). Na początku zaznaczona jest losowa.
- **Młotek Fantasy** losuje postać rzutem k10 (`losuj`); ta sama nie wypada dwa razy z rzędu. Po `PROB_LOSU` = 3 losowaniach dochodzi przycisk „Wybierz
  postać” (`wybieram`, K48) i otwiera wybór z sześciu postaci jak w innych grach, z ostatnio wylosowaną na początku.
- **Scena:** rysunek, „Scena 1 z 4: …”, cztery pomysły `[data-pomysl]` z literą cechy i szansą `.se-szansa[data-stopien]` („66% duża szansa”); własny pomysł
  ma podpis „Tylko Ty:” (`.is-wlasny`). Pod nimi dwa mniejsze przyciski: „Zagadaj: …” (`zagadaj`) i „Talent: …” (`talent`).
- **Rozmowa** (raz na scenę): cztery odpowiedzi `[data-odpowiedz]` z szansą i cechą („60% Wdzięk +1”). Udana podnosi tę cechę o 1 do końca sceny
  (pomysł na nią ma `.is-lepszy`), nieudana pokazuje gafę i „Bez premii.”. Własna kwestia postaci udaje się zawsze.
- **Rzut:** zdanie z zasadą, taca, `[data-stan]` (próg, dobre kostki, punkty) i przyciski `[data-ruchy]`, które teraz mają sens: `rzuc`,
  `zamien`, `ratunek` (bard, rzut na siłę albo siła woli), `poliz` z liczbą liźnięć w nawiasie, `druga` (drugi punkt akcji w Wypadzie), `trudno`,
  a po udanym `wynik`. Stuknięcie złej kostki w Neurosowej wydaje punkt wprawy. Gdy wystarczy zamiana, punkty albo ratunek, liźnięcie nie jest
  złotym przyciskiem.
- **Wynik:** ten sam rysunek z inną miną, skutek pomysłu (albo talentu) i głos kogoś przy stole (`.se-glos`); przy Niekcieju dopisek Mistrza Gry.
- **Rozdroże:** dwie karty `[data-droga]` z rysunkiem, tytułem i zajawką; scena, której gracz nie zna, ma znaczek „nowe”.
- **Zakończenie:** `koniec(gwiazdki)` zapisuje sesję od razu, potem karta postaci `[data-sesja-wynik]`: gwiazdki, udane sceny, punkty i „Poznane miejsca: 4 z 6”,
  „Wróć do kampanii” i „Zagraj jeszcze raz”. Przegrać się nie da.
- **Zapis:** `zapamietaj({ gra, poznane })` po wyborze postaci, drogi i rozmowie oraz po każdej scenie i każdym liźnięciu. Przerwaną przygodę otwiera ekran
  „Gram dalej” (`gram-dalej`) i „Od początku” (`od-poczatku`). Scena przerwana w połowie rzutu zaczyna się od wyboru pomysłu, ale zużyte liźnięcia,
  rozmowa i talent zostają zużyte. Zapis `poznane` rośnie w tej edycji i nigdy się nie skraca.
- Dźwięki: `hu-hu`, `klik`, `fiu`, `tykanie`, `gwiazdka`, `powerup-start`, `babelki`, `fanfara` (dwie albo trzy gwiazdki), `nuta`.
- `pokazRuchy(miejsce, ruchy)` i `cechyHtml(cechy)` — wspólne kawałki; pierwszego używa też finał.

## `silnik/stan.js`

- `kluczEdycji(2)` → `"e2"`; `postepEdycji(profil, id, edycja)` → postęp z wartościami domyślnymi (zły zapis = pusty).
- `stanSprawy(event, profil, edycja)` → `{ start, final, znalezione, brakuje, dostepne, ile, wszystkie, komplet, dodatek }`; `dostepne` to
  brakujące zadania, które są już otwarte. `ile` i `wszystkie` liczą zadania z `liczone(wskazowki)`, czyli bez pól `krok` i `dodatek`;
  `komplet` wymaga wszystkich poza dodatkiem. `dodatek` → `{ ile, wszystkie, komplet }` (event bez dodatku: 0, 0, `false`).
- `czyOtwarte(zadanie, postep)` — czy zrobione są wszystkie zadania z pola `po` (bez pola: zawsze `true`).
- `ileRozwiazanych(profil, id)`, `czasNagrody(profil, nagroda)`.
- `postepZbioru(zadanie, postep)` → `{ zrobione, cel, gotowe }`; `zrobione` nie przekracza celu.
- `postepPrania(event, postep)` → `{ mydlo, uprane, cel, gotowe }` albo `null`, gdy event nie ma prania; `mydlo` = znalezione
  skrzynki + licznik `mydlo` od startu edycji − uprane ubrania (nigdy poniżej zera).
- Zmiany profilu (tylko wewnątrz `cloud.updateProfile`): `przyjmij`, `dopiszWskazowke`, `dopiszProbe`, `zapiszLicznik`, `dopiszWynik`
  (zadanie, które można powtarzać: zostaje najlepszy wynik), `zapiszStol` (przerwana przygoda i poznane sceny),
  `rozwiaz` (koniec edycji i wszystkie nagrody), `dopiszNagrode`, `dopiszDodatku`. Raz zapisany czas się nie zmienia.
- `stolSesji(postep, sesja)` → `{ poznane: [scena], gra }`; `gra` jest w bazie jednym tekstem JSON, żeby zapisy z dwóch telefonów nie zmieszały
  się w połowie. Popsuty tekst to pusty stół.
- `brakujaceNagrody(profil, event)` — nagrody, których gracz jeszcze nie ma, `brakujaceDodatku(profil, event)` — to samo dla `nagrodyDodatku`; `czyPowtorka(profil, event, final)` — `true`,
  gdy wszystkie nagrody są starsze niż koniec tej edycji.
- `progBiegu(wskazowka, proby)` = `max(min, od − o × proby)`.
- `przelicz(licznik, wartosc)` — licznik od startu edycji: pierwszy raz `baza = wartosc`, potem `zrobione = wartosc − baza`.
  Gdy gra się cofnęła („Zacznij od nowa” na Farmie), `baza = wartosc − zrobione`, więc `zrobione` nigdy nie maleje.
- `dzialajacyEvent(cloud)` → `{ event, edycja }` albo `null`; `moznaWlaczyc(event, cloud)`; `zastosujPodglad(cloud)` —
  podgląd z adresu (`&wskazowki=3`: sprawa przyjęta, 3 pierwsze liczone zadania zrobione razem z ich krokami z pola `po`; większa
  liczba robi po kampanii także zadania dodatku).

## `silnik/gra.js` — `createTropy({ gameId, cloud, toasts, play, now })`

Gdy event nie działa, sprawa nie jest przyjęta albo wskazówka tej gry jest znaleziona, metody zwracają `null` albo `false`. Po rozwiązaniu
sprawy zostają zadania z polem `dodatek`. Gra z dwoma zadaniami eventu pokazuje je po kolei: następne czeka, gdy pierwsze jest zrobione.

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
  zapis od razu, dźwięk i napis „`znajdzka.nazwa`” (albo `okrzyk` zadania) z treścią. Gdy po nocy spadła kolejna, `licznik()`
  pokazuje jeden napis `znajdzka.nowa` (4,2 s, priorytet 1), nawet gdy spadło kilka. Ślady (`typ: "slad"`) działają tak samo:
  w `skrzynki()` mają `slad: true`, a napis po nocy to `znajdzka.nowySlad`.
- Zadania po kolei (`po`): zamknięte zadanie nie leży w świecie gry, nie liczy nocy i nie da się go zapisać.
- `zadania(typ)` → wszystkie zadania rodzaju `typ` tej gry z polami `gotowe` i `otwarte` albo `null` (karta w Sowich Fiolkach);
  `zrobione(id, { pelny })` — zapis zadania `eliksir` albo `zasadzka`, jeśli jest otwarte. Wynik zapisu (`{ id, tytul, tresc, dalej,
tekst, komplet }`) ma w `dalej` zdanie, co dalej: koniec części (`etapy`) albo całego eventu. Tak samo zapisują się `badanie`
  i `warta` (zbiór `SAMODZIELNE`), a `warta` dopiero, gdy przyszła pora.
- `event()` → event, który ma teraz zadania w tej grze (po finale — tylko z dodatku), albo `null`; używa go karta w Sowich Fiolkach.
- Warty (`typ: "warta"`): `pora(id)` → czy zadanie jest otwarte i licznik nocy doszedł do celu (`cel: 0` — od razu). Gdy dojdzie,
  `licznik()` pokazuje napis `znajdzka.nowaWarta`.
- `portal()` → `{ event, edycja, sprawa }`, gdy event ma pole `portal` i nie jest rozwiązany — także przed przyjęciem zlecenia.
  `portal: true` to kręcący się portal Sowiedźmina, `portal: "namiot"` — namiot przychodni (Farma wybiera rysunek i okno
  w `SowiaFarma/ui/event-place.js`). `przyjmij()` — przyjęcie zlecenia w grze, zapis od razu.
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

- `pokazOkno(event, dane)` — własne okno eventu w grze bez listy zbiorów (portal): czeka na arkusze stylów i woła `okno` ze
  `sceny.js` z `dane`, fabułą i rysunkami. Bez pola `okno` → `null`.

## `silnik/rysunki.js` — `createRysunki({ gotowe })`

Rysunki wielu rzeczy naraz. Każdy tekst SVG jest raz zamieniany na płótno o dłuższym boku 256 px, a potem kopiowany;
`gotowe()` woła się po wczytaniu. `rysuj(context, svg, x, y, w, h, { obrot, krycie, poswiata, sciesnij })` rysuje ze środkiem
w (x, y); `poswiata` 0–1 to złoty blask o promieniu 0,95 większego boku, `sciesnij` — zwężenie w poziomie (kręcący się portal).
Zwraca `false`, dopóki obrazek się wczytuje. `ile()` — liczba rysunków, dla testów.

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
adres }`; `adres()` to nazwa arkusza działającego eventu (`sledztwo`, `receptury`, `poczta`, `neonowo`, `zapasy`, `potwor`, `duszki`, `zombie`, `przygody`) albo pusty
tekst.
Przy starcie dołącza `eventy.css`, stosuje podgląd z adresu i rysuje stan. Potem odświeża się przy zmianie sterowania
i przy ponownym wczytaniu profilu. Po dopisaniu nagród do profilu i po postawieniu nagrody w pokoju woła `onNagroda()` — Dziupla
odkrywa wtedy kartę gry, którą gracz właśnie wygrał, i rysuje pokój od nowa (`renderCards()` i `renderRoom()`
w `shared/dziupla/main.js`).

- **Okno** `.se-okno` — przycisk w `.dz-wall`, dokładnie na oknie Dziupli (`top: 18px`, `right: 12px`, szerokość
  `--dz-wall × 0,8`). Rysunek `oknoGoscia(sprawa)` zasłania widok z Dekoratora, ale wyboru gracza nie zmienia. Gdy gość
  zmienia się w trakcie eventu, `grafiki.stanOkna(sprawa)` daje tekst, po którego zmianie okno rysuje się od nowa. Przed przyjęciem
  sprawy ma złotą obwódkę (`is-nowa`), a Sówka mówi `fabula.dymek` (raz na edycję).
- **Karta** `.se-karta` pod zadaniami dnia: „Nowa sprawa!” → „Śledztwo: 3 z 7” → „Mamy wszystkie wskazówki!” → „Sprawa
  rozwiązana”. Napisy z `fabula.slowa`: `nowa`, `czeka`, `postepKarty`, `komplet` (dwie linijki), `rozwiazane`. Event z dodatkiem ma w drugiej
  linijce `slowa.nowosc`, dopóki gracz go nie zacznie, a po finale „`slowa.dodatek`: 3 z 9”.
- **Lupy** `.se-znaczek` (32 px, rysunek `znajdzka.svg`) w rogu kart gier, w których brakuje wskazówki; po finale tylko z dodatku.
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
`klasa:…`, `strach:…` albo `lokator:…`, widok rozwiązanej sprawy ma przycisk `[data-event-akcja="wyprawa"]` („Zobacz postać na Farmie”, „Odwiedź
Leszego na Farmie”, „Do domu na Farmie”), który otwiera Farmę.

**Event w częściach** (`fabula.rozdzialy: [{ tytul, zadania, czeka, opis? }]`; `opis` to zdanie pod nagłówkiem): lista zadań jest podzielona na sekcje `.se-rozdzial`
(`data-rozdzial` to pierwsze zadanie części). Część, w której nic nie jest jeszcze otwarte, pokazuje zamiast listy zdanie `czeka`.
Eliksir bez przepisu ma „?” i zdanie `najpierw`, z przepisem — swój rysunek i „Graj” (`a.se-graj`) do Sowich Fiolek. Ślad
i zasadzka do końca są niespodzianką (`fabula.slowa.slad`, `fabula.slowa.zasadzka`). Lupy na kartach gier i przycisk „Graj”
pod listą biorą tylko zadania otwarte.

**Zadanie do zrobienia w Dziupli** (`typ: "lowy"`, okno z pola `lowy` w `sceny.js`): dopóki nie ma zadania z `po`, wiersz jest zwykłym
wierszem gry („?”, podpowiedź, „Graj”). Potem ma rysunek i imię, zdanie `fabula.slowa.czekaNaLowy` i przycisk „Złap!”
(`[data-event-lowy]`). `lowy(id)` otwiera okno eventu z narzędziami `{ sound, pokaz, zlapane, wroc, poWidoku }`; `zlapane()` dopisuje
zadanie od razu (`delayMs: 0`). `grafiki.nadLista(dane)` to rysunek nad listą — u Duszkołapa półka z ośmioma słoikami.

**Przygoda przy stole** (`typ: "sesja"`, okno z pola `sesja` w `sceny.js`): zamknięta ma „?” i podpowiedź, czego brakuje na stole. Otwarta
(`is-otwarta`) ma obrazek, zdanie `fabula.slowa.czekaSesja` i przycisk `[data-event-sesja]` „Zagraj!” (`fabula.slowa.sesja`), a rozegrana — gwiazdki
`grafiki.wynikSesji(postep.wyniki[id], { wskazowka, poznane })`, `tresc` i „Jeszcze raz” (`sesjaJeszczeRaz`). Przygoda przerwana w połowie ma przycisk
„Gram dalej” (`sesjaDalej`). `sesja(id)` otwiera okno eventu z narzędziami `{ sound, pokaz, rozegrana, stol, zapamietaj, koniec, wroc, poWidoku }`: `stol` to
`stolSesji(…)`, `zapamietaj({ gra, poznane })` zapisuje przygodę w połowie (`zapiszStol`, `delayMs: 300`), `koniec(wynik)` od razu dopisuje zadanie i wynik
(`dopiszWynik`, `delayMs: 0`), także po powtórce, i czyści stół, a `wroc()` wraca do listy z fokusem na tym wierszu. Rozegrać można ją też po rozwiązaniu eventu. Gdy `fabula.listy` nie ma wpisu dla zadania, wiersz nie ma „Czytaj”
(strony mają tylko podręczniki).

**Dodatek** (zadania z `dodatek: true`, `event.nagrodyDodatku`): gdy są zrobione wszystkie, nagroda dopisuje się od razu, przed finałem albo po nim. Nad listą
jest wtedy sekcja `[data-event-dodatek]` z rysunkiem `grafiki.nagrodaDodatku()`, zdaniem `fabula.nagrodaDodatku` i przyciskiem `fabula.postawDodatek`
(`[data-event-akcja="postaw-dodatek"]`), który stawia ozdobę w pokoju i znika, gdy już tam stoi. Piórek za powtórkę dodatek nie zmienia.

**Ozdoba w nagrodę** (`ozdoba:<id ozdoby>`): widok rozwiązanej sprawy ma przycisk `[data-event-akcja="postaw"]` (`fabula.postaw`), który
stawia ją w pokoju (`placeDecor`) i znika, gdy ozdoba już stoi. Potem zmienia się ją w Dekoratorze.

**Warty i badania** (`typ: "warta"` i `"badanie"`): dzieją się w jednym miejscu gry, więc wiersz nie ma własnego „Graj” (jeden
przycisk jest pod listą). Zadanie otwarte ma rysunek i podpowiedź, późniejsze — „?” i zdanie `fabula.slowa.potem`.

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

### `sowiedzmin/final.js` — `WYROK`

- `wybor` — scena `przylapana`, kwestia Kozy Kamerdynera i trzy wyroki `[data-wyrok]` (`.se-podejrzany` z rysunkiem `WYROKI[id]`).
- `podlacz`: „Do wieży!” i „Zakaz sałaty!” kończą się jej odpowiedzią i przygaszonym przyciskiem (`is-niewinny`), „Własna grządka!”
  (`dobry: true`) woła `zakoncz()`. Potem siedem kwestii `fabula.final` i nagrody.

### `duszki/final.js` — `BUURMISTRZ`

Osiem słoików stoi, a na strychu dalej ktoś tupie. Po „Kto tam?” (`[data-event-akcja="strych"]`) wychodzi Buurmistrz strychu,
za duży na jedną rurę, więc trzeba złamać zasadę numer jeden: „Krzyżujemy rury!” (`krzyzuj`). Widok `buurmistrz` to
`pokazStrych` z `id: "burmistrz"`: światło Sowy Duszkołap (miętowe) lata samo, a gracz trzyma na nim swoje. `zdanieDla(zdania, postep)`
wybiera zdanie Buurmistrza według postępu (progi 0, 0,18, 0,4, 0,62 i 0,84). Po złapaniu cały strych robi się jasny (`is-jasno`)
i po 1,9 s (przy „Mniej ruchu” 0,6 s) `zakoncz()`. Przegranej nie ma, „Pomóż mi” działa jak przy duszkach. Finał się nie
zapisuje: kto wyjdzie w trakcie, zaczyna go od nowa, a złapane duszki zostają.

### `zombie/final.js` — `UMOWA`

Umowa o pracę z Kozą Kamerdyner (`.se-umowa-papier`): trzy punkty z `fabula.umowa.punkty` — `pokoj`, `wyplata`, `zakaz` — po dwie
odpowiedzi `[data-umowa-opcja]` (`aria-pressed`). Każda jest dobra i zmienia tylko to, co ona powie. „Podpisujemy!” (`podpisz`)
jest przygaszone, dopóki w którymś punkcie nic nie wybrano. Podpis to liźnięty znaczek (`siorb`), po 1,5 s `zakoncz()` i cztery
kwestie `fabula.final`: znaczek, medal dla Niekcieja, „Nie kce mi się.” i przeprowadzka.

### `mistrz/final.js` — `KALENDARZ`

Największy potwór gier fabularnych: Kalendarz. „Kto to?” (`[data-event-akcja="kalendarz"]`) otwiera rozmowę, a potem w widokach `kalendarz` gracz
namawia po kolei cztery osoby z `fabula.kalendarz.druzyna`: Sowiedźmina, Sowę Postapo, Sowę Duszkołap i Niekcieja. Każda ma wymówkę
i pięć argumentów z progiem 2–10 na złotej k20; za każdym razem trzy z nich wybiera `wylosujArgumenty(argumenty, los)` (`[data-argument]`).

- `ileTrzeba(prog, nieudane)` = `max(2, prog − 5 × nieudane)`: nieudany rzut daje „+5 do następnego”, więc nikt nie utknie.
- Z każdą osobą przy stole Kalendarz maleje i mówi co innego (`zdania[0–4]`, `grafiki.walka(krok, zebrani, teraz)`).
- Ostatni rzut na „Dziś!” to zawsze 1. Jedyny przycisk to „Poproszę o liźnięcie”: Koza Kamerdyner zlizuje okruszek, a pod nim jest 20.
- „Mamy termin!” woła `zakoncz()`. Finał się nie zapisuje w trakcie: kto wyjdzie, zaczyna go od nowa.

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

## `sowiedzmin/rzeczy.js`, `sowiedzmin/grafiki.js` i `sowiedzmin.css`

`rzeczy.js` (kontur `#3b2f4a`): `RZECZY` 64 × 64 — po rysunku na zadanie i `salata` (przynęta); `WIR_SVG` 128 × 128 — portal;
`leszy({ macha, … })` — Leszy jako chodzące drzewko z czaszką jelenia, porożem (na prawym gniazdko z ptaszkiem), uszami z liści
i rumieńcami; `LESZY_SVG`. Rysunki mają `xmlns` i rozmiar, bo Farma rysuje je na płótnie.

`grafiki.js`:

- `sowiedzmin(mina, gest, ekwipunek)` — biała kitka, plasterek, kubraczek z ćwiekami (`SOWIEDZMIN_BODY_SVG` ze skórki) i amulet; do
  tego garnek na głowie (dopóki gracz niczego nie znalazł) i oba miecze, gdy się znajdą. `portret(mina)`, `przyPortalu(sprawa)`
  (140 × 140), `oknoGoscia(sprawa)` 100 × 100 z `stanOkna(sprawa)`.
- `POTWORY` i `NOCNI` 128 × 128. Kikimora to pół krab, pół pająk w chustce. Koza Kamerdyner jest **jedyną czarno-białą** postacią
  eventu (paleta `S` jak w `noir/grafiki.js`); sałata, której się trzyma, zostaje zielona. Pliki `noir/*` bez zmian.
- `scena(nazwa)` 320 × 168: `portal`, `garnek`, `zguby`, `grzadki`, `amulet`, `przylapana`, `film`, `tort`, `leszy`, `telegram`, `grzadka`,
  `nagroda`; tło `farma(noc)`.
- `WYPADA` — garnek, but i Sowiedźmin wylatujący z portalu; `WYROKI`; `DOWODY`; `pieczatka(ile)` — lak z głową sowy i „HU. ROZWIĄZANE”,
  od 2 z „×N”.

`sowiedzmin.css`: karta eventu `#e4d6ff`, arkusz `.se-sowiedzmin` — gradient `#6b3fb8` → `#5f9a62`, kartki `#fff9ea` (nieznalezione
`#efe6d2`), główny przycisk `#ffd23f`. Portal `.se-wir` kręci się 5 s, pieczątka „skreślony” wpada w 0,35 s, protest trzęsie stroną
0,4 s; przy „Mniej ruchu” wszystko stoi. Strona Księgi ma co najmniej 84 px wysokości i rysunek 72 px.

## `duszki/grafiki.js` i `duszki.css`

Kolory: noc `#2d2a55`, `#373268`, `#453f78`, deski `#6b5590`, `#8068a6`, belki `#4b3d6e`, księżyc `#fff0b3`, światło `#ffe9a0`
i miętowe `#9ff0e2`, złoto `#ffc933`, szkło `#d9f2ff`, karton `#c99a68`. Tułów postaci to `DUSZKOLAP_BODY_SVG` ze skórki; skrzydła `dol`,
`gest` i `gora`.

- `oknoGoscia()` 100 × 100 — Sowa Duszkołap w nocnym oknie, za nią uciekający duszek; `portret(mina)` 128 × 128.
- `scena(nazwa)` 320 × 168: `drzwi`, `strych` (zgasła lampka i osiem par oczu), `ucieczka`, `sprzet` (odkurzacz babci), `cien`, `burmistrz`,
  `lampka` i `prezent`.
- `strych()` i `skrzynki()` 320 × 330 — tło łapania i trzy skrzynki z ziemią dla Buuraka.
- `nadLista({ sprawa })` — półka z ośmioma słoikami: pusty, pusty z duszkiem obok (wytropiony) albo ze śpiącym duszkiem.
  `sloik(id)` 100 × 124 — duży słoik po złapaniu, każdy z innym kolorem wieczka.
- `DOWODY` 64 × 64 — duszki (dla kroku i dla łowów ten sam rysunek); `pieczatka(ile)` — „STRYCH ŚWIECI”, od 2 z „×N”.

`duszki.css`: karta eventu jest liliowa (`#e4e0ff`), arkusz `.se-duszki` — gradient `#2d2a55` → `#57508c`, wytropiony duszek ma
żółty wiersz (`#fff3c4`). Strych to 320 : 330, szerokość najwyżej 52% wysokości ekranu (`52dvh`), `touch-action: none`. Łapany duszek
chichocze (`se-duch-chichot`), dzwoniący i kichający drży (`se-duch-dzwoni`), złapany maleje i znika w 0,5 s. Przy „Mniej ruchu”
animacje stoją, a duszki nie bujają się w górę i w dół.

W telefonie trzymanym poziomo (wysokość do 560 px) arkusz w widokach `lowy` i `buurmistrz` ma do 780 px i dwie kolumny: zdanie,
podpowiedź i przyciski po lewej (`.se-lowy` ma `display: contents`), strych albo słoik po prawej w czterech rzędach. Strych ma
wtedy szerokość `(100dvh − 84px) × 0,97`, najmniej 200 px, więc razem z przyciskiem mieści się na ekranie bez przewijania.

## `zombie/grafiki.js`, `zombie/lokator.js`, `zombie/warzywa.js` i `zombie.css`

Kontur `#3b2f4a`; płótno `#fff8ea` i `#ecdcc0`, mięta `#9fe0cc` i `#74c4ad`, noc `#2f3566` i `#454d8c`, nocna trawa `#4b7a68`, ziemia `#8a5f45`,
złoto `#ffd23f`, ślina `#c8f0ff`.

- **Sowa Zombie** — `zombieBody(kolory)` ze skórki (piżama w paski, opaska, kiełek, plaster). `ZDROWIE` ma cztery stopnie piór,
  od zielonego `#a3c48b` do zdrowego `#bd8a58`; zmienia się po 3 i 6 zadaniach i po komplecie (`stanOkna`). Skrzydła `przed` (lunatyczka),
  `dol`, `gora`. `oknoGoscia(sprawa)` 100 × 100, `przyNamiocie(sprawa)` i `portret(mina)` 128 × 128.
- **Koza Kamerdyner** (`lokator.js`, `kamerdyner(mina)` — samodzielny SVG 128 × 128): `stoi`, `winna`, `slini`, `radosna`, `znaczek`, `walizka`.
  Składa się z części z `silnik/kamerdyner.js` (paleta `S` — same szarości: `#2f2b38`, `#4a4554`, `#565161`, `#87828f`, `#b5b1bd`, `#dcd9e1`,
  `#f4f2f6`) i jest **jedyną czarno-białą** postacią. Kolorowa jest tylko ślinka i roślinka na znaczku. Osobny plik, bo używa go
  też dom na Farmie po evencie.
- **Warzywa** (`warzywa.js`, siatka 64 × 64): `marchewka`, `ziemniak`, `groszek`, `cebula`, `kalafior`, `dynia` w stanach `zombie` (przygaszone kolory,
  ciężkie powieki, wyciągnięte łapki, kapcie), `spi` (szlafmyca) i `zdrowe`. `warzywo(rodzaj, stan, warstwa)`; cebula ma 3–1 piżam.
- **Lekarze** (`lekarze.js`) — ścieżki zapisane z `drawDoctor` Farmy: `bulolog` dr Bulisław, `dzupolog` dr Stukpuk, `piorkolog` dr Pawcio,
  `szponobul` dr Klekot, `oczolog` dr Gałka i `niekciej` na pufie. Po zmianie lekarza na Farmie trzeba je zapisać od nowa.
- `scena(nazwa)` 320 × 168: `wizyta`, `dyzur`, `sledztwo`, `winna`, `lozka`, `noc`, `nosze`, `mikroskop`, `podobny`, `dzien`, `slina`, `sloik`, `recepta`,
  `proba`, `niekciej`, `dynia`, `odkrycie`, `lekgotowy`, `konewka`, `zdrowa`, `walizka`, `podpis`, `medal`, `dom`.
- `pole()` 320 × 380, `SADZONKA`, `spioch(rodzaj)`, `naPolu(rodzaj, stan, warstwa)`, `SOWKA_RZUCA`, `PODUSZKA_SVG`, `KROPLE_SVG`, `konewka()`,
  `niekciej(szeroko)` — dziób otwarty od 0 do 1; `ZARAZKI` (pięć miłych i `muszka`), `PROBY` (dziewięć rzeczy), `sloikSliny(0–3)`,
  `sloikZiewniec(0–3)`, `LEK_SVG`, `NAMIOT_SVG` 160 × 140, `DOWODY`, `przyUmowie(gotowe)`, `znaczekUmowy()`; `pieczatka(ile)` — od 2 z „×N”. Znak
  przychodni to serduszko z plastrem.

`zombie.css`: karta eventu miętowa (`#cdeee2`), arkusz `.se-zombie` — gradient `#2f3566` → `#4b7a68`, kartki `#fff9ea` (niezrobione `#e2efe6`),
główny przycisk `#ffd23f`. Pole ma proporcje 320 : 380 i szerokość do 48% wysokości ekranu (`min(100%, 48dvh, (100dvh - 304px) * 0.84)`, najmniej 200 px — na niskim ekranie całe pole i przycisk pomocy widać bez przewijania), okular — do 44% (`min(100%, 44vh, 100vh - 344px)`).
W telefonie trzymanym poziomo (wysokość do 560 px) rozmowy, pole i badania mają dwie kolumny: rozmowa rysunek po lewej, pole
i okular po prawej (`(88dvh − 78px) × 0,842`), więc wszystko mieści się bez przewijania. Tańcząca marchewka (`.se-tanczy`) kołysze
się co 0,42 s. Przy „Mniej ruchu” animacje stoją, a warzywa się nie kiwają.

## `mistrz/` — rysunki i `mistrz.css`

Kontur `#3b2f4a`; płaszcz Mistrza Gry `#8a2c46`, `#6f2038` i `#a43a56`, lamówka `#ffc933`, złota kostka `#f0b429` i `#ffe08a`, stół `#a9683f`. Rysunki są
w kilku plikach, bo rzeczy pokazują gry, a resztę wczytuje dopiero Dziupla.

- **`rzeczy.js`** (64 × 64): kostki `k20(x, y, r, kolor, jasny, liczba)`, `k10(…)` i `k6(x, y, r, kolor, oczka, kat)` oraz `RZECZY`: siedem podręczników
  (każdy z własnym znakiem na okładce), trzy k20, dwie k10, wiadro k6, cola, właz, złota k20 w gniazdku, dwie k20 ze smoczkiem, kapeć i barszcz.
  `obrazekRzeczy(id)` — pełny SVG z przestrzenią nazw (gra zamienia go na obrazek).
- **`koza.js`** — `MISTRZ_GRY`: `taca`, `pusta`, `parawan` (ekran Mistrza Gry), `opowiada`, `lize`, `radosna`; złożone z części `silnik/kamerdyner.js`. Jest jedyną
  czarno-białą postacią, kolorowe są tylko kostki, które trzyma.
- **`sowa.js`** (128 × 128) — `sowa(stroj, mina)`: jedna sowa w przebraniu (kolory, plecy, ubranie, głowa, przód), miny `zwykla`, `zdziwiona`, `zadowolona`,
  `spi`; `ubranie(kolor, dodatki)`, `linia(grubosc)` i kontur `K`.
- **`bohaterowie.js`** — `bohater(id, mina)`: 42 postacie; `BOHATEROWIE` — lista identyfikatorów; `karaluch(swieci)`, `piesek`, `rzepa`. Stroje dwunastu
  pierwszych są tutaj, trzydziestu następnych w `STROJE_DODATKU` (`bohaterowie-dodatku.js`).
- **`sceny-klocki.js`** — `wstaw`, `napis`, `oczka`, `gwiazdka`, `serce`, `dymek`, `iskry`, `kaluza`, tła `RDZA`, `PUSTYNIA`, `KATEDRA`, `KSIEZYC` z domkami,
  świece, para i promienie.
- **`sceny-przygod.js`** — `scenaPrzygody(id, udany, kto)` 320 × 168: 42 sceny w trzech wersjach (przed rzutem, udany, nieudany), postać gracza
  stoi po lewej; `koniecPrzygody(gra, kto)` — siedem zakończeń; `REKWIZYTY` — drobiazgi na stół. Dwanaście pierwszych scen jest tutaj, dwanaście
  w `SCENY_DODATKU` (`sceny-dodatku.js`), a osiemnaście w `SCENY_NOWYCH_GIER` (`sceny-nowych-gier.js`, razem z `KONCE_NOWYCH_GIER` i `REKWIZYTY_NOWYCH_GIER`):
  lochy z pochodniami, zamglony port i nocne miasto sowampirów. Pan Wielkooki to puchaty pompon z oczami zamiast kropek.
- **`grafiki.js`** — `oknoGoscia()` 100 × 100 (Koza Kamerdyner z tacą w nocnym oknie), `portret(mina)` (Sowa Mistrz Gry), `przyStole(kto)` (goście
  własnymi rysunkami z ich eventów, z Farmy i z Listów), `stolik(gra)` z własnym światłem i kostkami siedmiu gier, `kalendarz(mina, dzis)`, `walka(krok, zebrani,
teraz)`, `scena(nazwa)` 320 × 168: `drzwi`, `stol`, `okno`, `przeciag`, `cien`, `kalendarz`, `maly`, `wszyscy`, `prezent`; `postac`, `przygoda`, `zakonczenie`,
  `gwiazdki(0–3)`, `wynikSesji(ocena, { wskazowka, poznane })` (gwiazdki i „Miejsca: 4 z 6”), `nagrodaDodatku()` — kapeć ze śpiącą Sówką, `DOWODY`,
  `nadLista({ sprawa })` — dwie tace (kampania i dodatek) z tym, co już leży na stole, `pieczatka(ile)` — „MAMY TERMIN”, od 2 z „×N”.

`mistrz.css`: karta eventu różowa (`#f8dfe4`), arkusz `.se-mistrz` — gradient `#5b2236` → `#8d4a58`, otwarta sesja ma żółty wiersz (`#fff3c4`), kartki
`#fff8ea`. Taca jest srebrna (`#b9b7c4`, `#f4f3f7`), wysoka na `min(300px, 36dvh)`; dobra kostka świeci na zielono, zła ma krycie 0,72. Sów-Boy:
obudowa `#6f7a5a`, ekran w paski `#16341f` i `#1a3d25`, znaki `#7df58a`, pudło `#ffb35c`. Cechy to kropki S.O.W.A. (`--ile` 1–5). Szansa na przycisku
ma kolor według `data-stopien` (0 różowy, 1 pomarańczowy, 2 i 3 zielony), własny pomysł postaci — żółte tło (`.is-wlasny`), „Zagadaj” jest błękitne,
a talent złoty.

Każdy widok stołu mieści się bez przewijania od 320 × 568, sprawdzone dla wszystkich postaci, scen i odpowiedzi. Progi w pionie: do 760 px wysokości
rysunek sceny ma do 300 px szerokości, do 660 px — 210 px, taca 220 px (przy losowaniu postaci 150 px), do 600 px — 124 px, taca 164 px (122 px) i przyciski
od 42 px. W telefonie trzymanym poziomo (wysokość do 560 px) arkusz ma do 860 px i dwie kolumny: rysunek albo taca po lewej, słowa i przyciski po
prawej; w scenie i rozmowie pod rysunkiem (278 px) są słowa, a pomysły stoją po prawej. Karta rozdroża ma wtedy obrazek po lewej stronie napisów,
a argumenty Kalendarza stoją w trzech kolumnach. Przy „Mniej ruchu” język stoi.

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

`tests/unit/eventy-sowiedzmin.test.mjs`: 14 zadań po kolei (zamknięte nie leżą i nie liczą nocy, zdanie po każdej części), Księga
(każdy ślad skreśla innego potwora), zasadzka, kafelki portalu, tropu i rzeczy, dach Kuźni, pierwsza scena, amulet, oblizane
grządki bez zmian w zapisie, plansze eliksirów rozwiązywalne, przerwany i zepsuty zapis eliksiru, strach „Leszy” (nie do kupienia
ani wyrzucenia).

`tests/e2e/telefon/eventy-sowiedzmin.spec.js` (emulator): cały event od „Włącz” w panelu, przez portal na Farmie, ekwipunek na farmie,
w Sowiogrodzie, na dachu i w Lesie, trzy eliksiry, sześć śladów z pomyłką w Księdze, zasadzkę i wyrok, do stroju i listu
z Leszym, potem „Powtórz” i „Wyłącz”; pierwsza scena, amulet i postęp po powrocie; eliksir przerwany w połowie przy nietkniętej
zwykłej planszy; strach „Leszy” tylko raz i tylko z nagrodą.

`tests/unit/eventy-duszki.test.mjs`: osiem par krok–łowy, postęp liczony tylko ze złapanych, komplet z 16 wpisów, podgląd, rysunki bez
błędów i każdy inny, żadnych cudzych nazw i strasznych słów, kalosze i opieka nad Pupilem, strój i lampka po powtórce, lampka
ukryta w Dekoratorze do końca eventu, łapanie każdego duszka i Buurmistrza „ręką” z opóźnieniem (3–20 s), postęp, który nie
spada w ciemności, sztuczki duszków i skrzyżowane światła. Dźwięki strychu w `SHELL` sprawdza `tests/unit/pwa.test.mjs`.

`tests/e2e/telefon/eventy-duszki.spec.js` (emulator): cały event od „Włącz” w panelu, przez osiem gier uruchomionych pierwszy raz,
osiem łowów z pomocą i Buurmistrza, do stroju, lampki, „Powtórz” i „Wyłącz”; wyjście w trakcie łowów, łapanie prawdziwym
dotykiem i strzałkami, zapis zaraz po złapaniu, druga edycja z pieczątką „×2” i 15 piórkami.

`tests/unit/eventy-zombie.test.mjs`: osiem zadań po kolei (warta dopiero po nocy, lek dopiero po ślinie), nagrody po powtórce,
zdania panelu, scena do każdej rozmowy, Niekciej z jednym zdaniem, Koza Kamerdyner w samych szarościach, brak cudzych nazw
i strasznych słów, obrona pola botami (szybki, średni i wolny gracz wygrywają w niecałą minutę, bez rzucania chrapią
wszystkie grządki, z pomocą wygrywa się bez rzucania), Wielka Dynia, śpioch na grządce, krople, bank śliny, ziewnięcia,
plansza leku, wolne kafelki namiotu, dźwięki. Lokatora sprawdza `tests/unit/farma-lokator.test.mjs`.

`tests/e2e/telefon/eventy-zombie.spec.js` (emulator): cały event w dwóch częściach — od „Włącz” w panelu przez dwie noce
prawdziwymi stuknięciami, mikroskop i bank śliny do leku w Fiolkach, a potem Wielka Dynia, ziewnięcia, leczenie, umowa,
strój i Koza Kamerdyner w domu, „Powtórz” i „Wyłącz”; przegrana noc i lżejsza druga próba, pole i pomoc na ekranie bez
przewijania (pionowo i poziomo), Spacja; sam lokator: bez nagrody go nie ma, wybór pomocy zostaje w zapisie.

`tests/unit/eventy-mistrz.test.mjs`: 13 zadań kampanii i 9 z dodatku, plansze coli i barszczu (rozwiązywalne, 10–24 ruchy), brak cudzych nazw we
wszystkich plikach folderu, Niekciej z jednym zdaniem, budowa siedmiu przygód, zasady każdej gry na ustalonych rzutach, liźnięcia, szanse zgodne
z tysiącami rozegranych rzutów, najlepszy wynik sesji, dowolna kolejność przygód, podręcznik w biegu i właz na ulicy, rzeczy z dodatku w grach po zakończeniu, Kalendarz bez utknięcia i różne
argumenty, nagrody po powtórce, zdania panelu, Złota k20 w Dekoratorze i rzut dnia. Dźwięki stołu w `SHELL` sprawdza `tests/unit/pwa.test.mjs`.

`tests/unit/eventy-mistrz-postacie.test.mjs`: 42 różne postacie, 252 zestawy własnych pomysłów i kwestii bez powtórek, szansa rosnąca z cechą (silna
postać siłą, nie prośbą), rozdroża, gwiazdki, zapis w połowie przygody i popsute zapisy, dodatek obok kampanii (13 z 13, zakończenie i nagrody bez zmian), tace i gwiazdki na liście, Kapeć Kapciulhu w Dekoratorze i w pokoju.

`tests/e2e/telefon/eventy-mistrz.spec.js` (emulator): cały event od „Włącz” w panelu, przez osiem gier i Farmę, cztery przygody
i Kalendarz, do płaszcza, Złotej k20, „Powtórz” i „Wyłącz”; stół na ustalonych rzutach (punkty wprawy, liźnięcie, druga próba, zamiana
kostek, dwa rzuty garścią), rozmowa udana i nieudana, talent, przygoda przerwana i dokończona po ponownym otwarciu strony, „Wybierz postać” dopiero po
trzech losowaniach, lepszy wynik zostaje, druga edycja z „×2” i 15 piórkami; dodatek po zakończeniu (bard, rzut na siłę, siła woli, barszcz w Sowich
Fiolkach, kapeć w pokoju, kampania bez zmian); małe telefony (320 × 568 i 360 × 640) i telefon poziomo (750 × 342) bez przewijania, turlanie i język
Kozy Kamerdyner.

Przejście ośmiu gier w testach Listów i Pogotowia jest wspólne: `tests/e2e/gry-eventu.js` — `krokiGier({ runner, sowa3, … })`
przyjmuje dla każdej gry `id` zadania i napisy, a zwraca kroki `{ id, gra, adres, linijka, dorecz(page) }`.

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
   Zadanie robione w samej Dziupli to `typ: "lowy"` albo `typ: "sesja"` (można ją powtarzać dla lepszego wyniku).
2. Skórka-nagroda w `CATALOG` (`shared/meta/wypluffki.js`, `cena: 0`, `event: "<id>"`) i jej wygląd
   w `shared/world/species.js` i `shared/ui/swatch.js`. Klasa-nagroda na wyprawy: wpis w `CLASSES` z `nagroda: true`
   (`SowiaFarma/data/mine.js`) i `"klasa:<id>"` w `nagrody`. Strach-nagroda: wpis w `SCARECROWS` z `price: null` i `nagroda: "strach:<id>"`
   oraz list w `REWARD_LETTERS` (`SowiaFarma/data/items.js`). Lokator-nagroda (`"lokator:<id>"`): `SowiaFarma/data/lodger.js`,
   `sim/lodger.js` i obiekt z `reward` w `houseScene` (`SowiaFarma/data/scenes.js`). Ozdoba-nagroda do Dziupli: wpis `nagroda(…)`
   w `shared/dziupla/items.js`, rysunek w `shared/dziupla/art.js` i `"ozdoba:<id>"` w `nagrody`.
3. Dokumentacja, testy, atlas grafik.
