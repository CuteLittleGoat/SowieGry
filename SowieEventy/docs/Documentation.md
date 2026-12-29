# Sowie Eventy — dokumentacja techniczna

Eventy obejmujące wszystkie gry SowieGry. Plan i decyzje: `Analizy/ANALIZA_15_Sowie_Eventy_Sowa_Noir.md`. Instrukcja dla
gracza i admina: `README.md`.

## Pliki

```text
SowieEventy/
  package.json          {"type": "module"}
  rejestr.js            EVENTY — lista eventów, eventById(id)
  silnik/stan.js        czyste funkcje: postęp edycji, liczniki, ulga, nagrody, działający event
  sceny.js              scenyEventu(id) → { fabula, grafiki, final, style? } — tylko dla Dziupli
  silnik/gra.js         createTropy() — jedyne, co importują gry
  silnik/znajdzka.js    createZnajdzka() — rysunek wskazówki na płótnie gry zręcznościowej
  silnik/dziupla.js     createGosc() — okno, karta sprawy, lupy i Teczka w Dziupli
  silnik/podejrzani.js  PODEJRZANI — finał „kto jest winny”
  silnik/eventy.css     style Dziupli (dołącza je dziupla.js)
  silnik/panel.js       karta „Sowie Eventy” w panelu admina
  noir/event.js         event „Kto liże cukierki?”: wskazówki, progi, teksty, rysunek lupy
  noir/fabula.js        zlecenie, podejrzani, finał, napisy
  noir/grafiki.js       rysunki SVG do Dziupli
```

Gry i Dziupla nie znają szczegółów eventu: pytają silnik, a silnik czyta dane z `rejestr.js`.

## Edycje i zapis

Jeden event działa naraz. Każde „Powtórz od nowa” to nowa **edycja** z numerem 1, 2, 3… Sterowanie jest w `sowiegry/meta`
(`shared/sowie-cloud.js`, `SowieCloud.eventy` — opis w `docs/Documentation.md`), a postęp w profilu:

```text
profil.eventy.postep.<event>.e<edycja> = {
  start,                                   czas przyjęcia sprawy (ms)
  wskazowki: { <wskazówka>: czas },
  liczniki: { <wskazówka>: { baza, zrobione } },
  proby: { <wskazówka>: liczba },          biegi bez wskazówki (ulga)
  final                                    czas rozwiązania sprawy
}
profil.eventy.nagrody = { "skorka:noir": czas, … }  na zawsze, poza edycjami
```

Nowa edycja zaczyna od pustego `e<N>`. Starych edycji i nagród nic nie kasuje. Zapis profilu wysyła tylko zmienione pola,
więc wskazówki z dwóch telefonów się sumują.

## `noir/event.js` — dane eventu

`NOIR = { id, nazwa, gosc, gotowy, nagrody, piorkaZaPowtorke, znajdzka: { nazwa, svg }, panel, wskazowki }`:

- `nagrody` — lista nagród na zawsze: `"skorka:<id>"` (strój) i `"gra:<id>"` (gra do zdobycia);
- `panel` — zdania panelu admina: `rozwiazal`, `czego` („wskazówek”), `nieprzyjal`, `zdobyte`, `wylaczenie`, `powtorka`;
- `wskazowki` — zadania eventu. Zadanie ma `id`, `gra` (identyfikator gry w bazie), `typ`, `tytul`, `tresc`, `podpowiedz`
  i pola typu:

| `typ`     | Pola                                                      | Znaczenie                                                                                                                                                  |
| --------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bieg`    | `od`, `co`, `ulga: { o, min, odWyniku }`, `przypomnienie` | znajdźka w jednym biegu od `od` metrów; przegapiona wraca co `co` metrów; po biegu ≥ `odWyniku` bez wskazówki próg spada o `o`, do `min`                   |
| `licznik` | `cel`                                                     | wskazówka czeka po `cel` powtórzeniach od startu edycji                                                                                                    |
| `zbior`   | `cel`, `licznik`                                          | zapisuje się samo po `cel` sztukach od startu edycji (np. 12 warzyw); w połowie i na końcu gra pokazuje napis; do napisu w połowie służy `znajdzka.polowa` |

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

## `silnik/stan.js`

- `kluczEdycji(2)` → `"e2"`; `postepEdycji(profil, id, edycja)` → postęp z wartościami domyślnymi (zły zapis = pusty).
- `stanSprawy(event, profil, edycja)` → `{ start, final, znalezione, brakuje, ile, wszystkie, komplet }`.
- `ileRozwiazanych(profil, id)`, `czasNagrody(profil, nagroda)`.
- `postepZbioru(zadanie, postep)` → `{ zrobione, cel, gotowe }`; `zrobione` nie przekracza celu.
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
- `rysunek()` — SVG znajdźki, `przypomnienie()` — linijka na ekran startowy, `onZmiana(fn)`.

Przy ostatniej wskazówce tekst kończy się „To już wszystkie! Sowa Noir czeka w Dziupli.”

## `silnik/znajdzka.js` — `createZnajdzka({ rysunek })`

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

Wczytuje ją `shared/dziupla/main.js` przez `import()`, dopiero gdy event działa. Zwraca `{ odswiez, otworz(trigger), stan }`.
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

Deszcz (`.se-deszcz`) spada animacją CSS 1,1 s. Przy `sowie-reduced-effects` i ograniczeniu ruchu w systemie stoi.

### Finał eventu (`final` w `sceny.js`)

- `wybor(dane)` → HTML nad listą zadań, gdy gracz ma komplet; `dane` to `{ event, edycja, sprawa, postep, fabula, grafiki }`.
- `podlacz(body, dane, narzedzia)` — klikanie. Narzędzia: `sound(nazwa)`, `rozmowa(kwestie, przyciski)`,
  `pokaz(nazwaWidoku, { html, przyciski })`, `zakoncz()` (zapis rozwiązania z nagrodami i ostatnia rozmowa) oraz
  `poWidoku(akcja)` — sprzątanie, gdy arkusz pokaże coś innego albo się zamknie.

`silnik/podejrzani.js` — `PODEJRZANI`: pytanie, podejrzani z `fabula.podejrzani` i rysunki `grafiki.PODEJRZANI`.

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

## `silnik/panel.js`

- `eventyHtml(cloud)` — wiersz `[data-event-wiersz]` na event: nazwa, plakietka „włączony”, „wyłączony” albo „w
  przygotowaniu”, edycja, postęp gracza (profil z chwili otwarcia panelu), przyciski.
- `akcjeEventow({ cloud, askConfirm })` — `event-wlacz`, `event-wylacz`, `event-powtorz`; każda pyta o potwierdzenie i woła
  `cloud.eventy`. Zdania o wskazówkach i nagrodzie pochodzą z `event.panel`; „Powtórz od nowa” w Noir: „Gracz zacznie
  zbierać wskazówki od zera. Zdobyty strój zostaje. Na pewno?”

## Testy

`tests/unit/eventy.test.mjs`: dane eventu (7 gier, progi, teksty nie zdradzają winnego), pusty i uszkodzony zapis, kilka
nagród (brakująca się dopisuje, powtórka dopiero przy komplecie), postęp zbioru,
powtórka od zera z zachowanym strojem, liczniki po cofnięciu, ulga, sterowanie z meta, przyciski admina i numer edycji po
przywróceniu starszej kopii, sceny (rysunek do każdej wskazówki i podejrzanego, jeden winny), karta panelu, event niegotowy, gra bez eventu, bieg, bieg przerwany powtórką, dwa telefony i podgląd.

`tests/e2e/telefon/eventy.spec.js` (emulator, 5 profili telefonów): bez eventu żadnych plików z `SowieEventy/`; panel włącza
sprawę, a otwarta Dziupla pokazuje gościa bez odświeżania; zlecenie, 7 lup na kartach gier, `#sledztwo`, zły i właściwy
podejrzany, finał, „Załóż teraz”; „Powtórz od nowa” (edycja 2 pusta, strój i edycja 1 bez zmian); „Wyłącz”; wskazówka
w każdej z siedmiu gier (zapis od razu, treść, druga się nie pojawia); całe śledztwo od „Włącz” przez siedem gier
uruchomionych pierwszy raz, bez skracania liczników, do finału i drugiej edycji (pieczątka „×2”, 15 piórek, tylko raz).
Test wychodzi z każdej gry od razu po „Wskazówka!”, zanim strona zdąży cokolwiek zapisać — zmianę dosyła następna strona
(`docs/Documentation.md`, „Poczekalnia zapisów”), a na końcu w bazie jest komplet siedmiu wskazówek. Zanim stuknie „Włącz”,
czeka na kartę portfela, która spycha przyciski niżej.

## Nowy event

1. Podfolder z `event.js`, `fabula.js` i `grafiki.js` (te same nazwy eksportów), wpisy w `rejestr.js` i `sceny.js` (tam też
   finał), na czas prac `gotowy: false`. Nowe pliki także w `SHELL` w `sw.js`.
2. Skórka-nagroda w `CATALOG` (`shared/meta/wypluffki.js`, `cena: 0`, `event: "<id>"`) i jej wygląd
   w `shared/world/species.js` i `shared/ui/swatch.js`.
3. Dokumentacja, testy, atlas grafik.
