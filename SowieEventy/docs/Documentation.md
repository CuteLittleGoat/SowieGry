# Sowie Eventy — dokumentacja techniczna

Eventy obejmujące wszystkie gry SowieGry. Plan i decyzje: `Analizy/ANALIZA_15_Sowie_Eventy_Sowa_Noir.md`. Instrukcja dla
gracza i admina: `README.md`.

## Pliki

```text
SowieEventy/
  package.json          {"type": "module"}
  rejestr.js            EVENTY — lista eventów, eventById(id)
  silnik/stan.js        czyste funkcje: postęp edycji, liczniki, ulga, nagroda, działający event
  silnik/gra.js         createTropy() — jedyne, co importują gry
  noir/event.js         event „Kto liże cukierki?”: wskazówki, progi, teksty, rysunek lupy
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
profil.eventy.nagrody = { "skorka:noir": czas }     na zawsze, poza edycjami
```

Nowa edycja zaczyna od pustego `e<N>`. Starych edycji i nagród nic nie kasuje. Zapis profilu wysyła tylko zmienione pola,
więc wskazówki z dwóch telefonów się sumują.

## `noir/event.js` — dane eventu

`NOIR = { id, nazwa, gosc, gotowy, nagroda, piorkaZaPowtorke, znajdzka: { nazwa, svg }, wskazowki }`. Wskazówka ma `id`,
`gra` (identyfikator gry w bazie), `typ`, `tytul`, `tresc`, `podpowiedz` i pola typu:

| `typ`     | Pola                                                      | Znaczenie                                                                                                                                |
| --------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `bieg`    | `od`, `co`, `ulga: { o, min, odWyniku }`, `przypomnienie` | znajdźka w jednym biegu od `od` metrów; przegapiona wraca co `co` metrów; po biegu ≥ `odWyniku` bez wskazówki próg spada o `o`, do `min` |
| `licznik` | `cel`                                                     | wskazówka czeka po `cel` powtórzeniach od startu edycji                                                                                  |

| Wskazówka    | Gra         | Próg                                                      |
| ------------ | ----------- | --------------------------------------------------------- |
| `papierek`   | `runner`    | bieg od 2100 m, co 300 m, ulga 250 m do 1100 m (≥ 500 m)  |
| `dziki`      | `sowa3`     | bieg od 2800 m, co 250 m, ulga 600 m do 1600 m (≥ 1200 m) |
| `rekawiczka` | `jumper`    | bieg od 450 m, co 60 m, ulga 75 m do 200 m (≥ 100 m)      |
| `siersc`     | `ogrody`    | 2 złapane złote kózki                                     |
| `mlask`      | `szklarnia` | 3 zamówienia                                              |
| `truskawka`  | `trojki`    | 2 wygrane plansze                                         |
| `paragon`    | `farma`     | 3 noce                                                    |

`gotowy: false` — na prawdziwej bazie panel admina eventu nie włączy, a strony go nie pokażą. Na emulatorze i w pamięci
(`?cloud=memory`) działa, żeby dało się go testować.

`LUPA_SVG` — znajdźka 40 × 40: szkło `#f1eff4` ze złotą obwódką `#ffc933`, ciemny kontur `#3b2f4a`, szara rączka
i wykrzyknik.

## `silnik/stan.js`

- `kluczEdycji(2)` → `"e2"`; `postepEdycji(profil, id, edycja)` → postęp z wartościami domyślnymi (zły zapis = pusty).
- `stanSprawy(event, profil, edycja)` → `{ start, final, znalezione, brakuje, ile, wszystkie, komplet }`.
- `ileRozwiazanych(profil, id)`, `czasNagrody(profil, nagroda)`.
- Zmiany profilu (tylko wewnątrz `cloud.updateProfile`): `przyjmij`, `dopiszWskazowke`, `dopiszProbe`, `zapiszLicznik`,
  `rozwiaz` (koniec edycji i nagroda), `dopiszNagrode`. Raz zapisany czas się nie zmienia.
- `progBiegu(wskazowka, proby)` = `max(min, od − o × proby)`.
- `przelicz(licznik, wartosc)` — licznik od startu edycji: pierwszy raz `baza = wartosc`, potem `zrobione = wartosc − baza`.
  Gdy gra się cofnęła („Zacznij od nowa” na Farmie), `baza = wartosc − zrobione`, więc `zrobione` nigdy nie maleje.
- `dzialajacyEvent(cloud)` → `{ event, edycja }` albo `null`; `moznaWlaczyc(event, cloud)`; `zastosujPodglad(cloud)` —
  podgląd z adresu (`&wskazowki=3`: sprawa przyjęta, 3 pierwsze wskazówki znalezione).

## `silnik/gra.js` — `createTropy({ gameId, cloud, toasts, play, now })`

Gdy event nie działa, sprawa nie jest przyjęta albo wskazówka tej gry jest znaleziona, metody zwracają `null` albo `false`.

- Biegi: `nowyBieg()` → `{ od, co }`; `zlapana()` — zapis od razu (`delayMs: 0`), dźwięk `rekord`, napis „Wskazówka!”;
  `koniecBiegu(wynik)` → tekst na ekran wyników albo `null` (i jedna próba więcej do ulgi). Bieg pamięta edycję,
  w której się zaczął.
- Liczniki: `licznik(wartosc)` — przy wejściu i po każdej zmianie; `czeka()`; `podnies()` — zapis i pełna treść w napisie.
- `rysunek()` — SVG znajdźki, `przypomnienie()` — linijka na ekran startowy, `onZmiana(fn)`.

Przy ostatniej wskazówce tekst kończy się „To już wszystkie! Sowa Noir czeka w Dziupli.”

## Testy

`tests/unit/eventy.test.mjs`: dane eventu (7 gier, progi, teksty nie zdradzają winnego), pusty i uszkodzony zapis,
powtórka od zera z zachowanym strojem, liczniki po cofnięciu, ulga, sterowanie z meta, przyciski admina i numer edycji po
przywróceniu starszej kopii, event niegotowy, gra bez eventu, bieg, bieg przerwany powtórką, dwa telefony i podgląd.

## Nowy event

1. Podfolder z `event.js` (dane jak wyżej), wpis w `rejestr.js`, na czas prac `gotowy: false`.
2. Skórka-nagroda w `CATALOG` (`shared/meta/wypluffki.js`, `cena: 0`, `event: "<id>"`) i jej wygląd
   w `shared/world/species.js` i `shared/ui/swatch.js`.
3. Dokumentacja, testy, atlas grafik.
