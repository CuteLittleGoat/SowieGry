# Analiza 15 — Sowie Eventy i pierwszy event: „Kto liże cukierki?” (Sowa Noir)

Data: 2026-12-28. Prośba właściciela: `UWAGI_WLASCICIELA.md`, wiersze K10 i K11. **Plan z chwili przed
wdrożeniem**; wdrożony tego samego dnia (wiersz K12). Jak działa kod: `../SowieEventy/docs/Documentation.md`. Nazwy plików
i funkcji sprawdzone w kodzie na `main` (commit `ecf8cbd`).

## 1. W skrócie

- **Event:** w Sowiej Dziupli pojawia się Sowa Noir i zleca śledztwo. Gracz szuka **7 wskazówek, po jednej w każdej
  grze**, a potem wskazuje winnego: Kozę Kamerdynera. Nagrodą jest na stałe skórka **„Sowa Noir”**.
- **Folder:** nowy folder **`SowieEventy/`** ze wspólnym silnikiem i podfolderem na każdy event (`noir/`, później
  `postapo/`, `cyberpunk/`…). Gry podłączamy raz. Kolejne eventy to głównie nowe teksty, rysunki i progi.
- **Powtarzanie:** każde uruchomienie to osobna **edycja** (1, 2, 3…). „Powtórz” w panelu admina otwiera nową edycję,
  więc wskazówki liczą się od zera. Zdobyty strój jest zapisany osobno i nic go nie kasuje.
- **Rules:** **nie trzeba ich zmieniać.** Sprawdziłem to na emulatorze (rozdz. 7.4).
- **Bezpieczeństwo na produkcji:** event jest domyślnie wyłączony. Kod może trafiać na `main` etapami, a gracz nic nie
  zobaczy, dopóki właściciel nie włączy eventu w panelu.

Najważniejsza rzecz znaleziona przy czytaniu kodu: w Ogrodach, Łącz i Hoduj, Trójkach i na Farmie gracz jest już daleko.
Wskazówka „na 3. poziomie” albo „w 3. rozdziale” byłaby dla niego za darmo, a przy powtórce byłaby od razu znaleziona.
Dlatego w tych grach liczymy **to, co gracz zrobi od startu edycji** (np. 2 wygrane poziomy, dowolne), a nie jego
dotychczasowy postęp.

## 2. Co zobaczy gracz

1. **Dziupla.** Za oknem robi się szaro i pada deszcz, a na parapecie siedzi Sowa Noir (czarno-biała, w kapeluszu
   i prochowcu). Na tablicy korkowej wisi nowa karta „Sprawa: Kto liże cukierki?”. Nic nie wyskakuje samo. Dymek
   Sówki mówi tylko: „Psst… ktoś siedzi w oknie”.
2. **Zlecenie.** Stuknięcie Sowy Noir albo karty otwiera **Teczkę sprawy** — ekran w stylu starego kryminału: szarości,
   pasy światła z żaluzji, deszcz za oknem. Sowa Noir opowiada, co się stało, a gracz stuka **„Przyjmuję sprawę”**. Od
   tej chwili wskazówki są ukryte w grach.
3. **Szukanie.** W Teczce jest 7 pustych miejsc, przy każdym nazwa gry i podpowiedź, gdzie szukać. Karty gier na
   tablicy mają mały znaczek lupy, dopóki wskazówka w tej grze nie jest znaleziona.
4. **Wskazówka!** W grze pojawia się lupa w złotej obwódce. Po złapaniu: dźwięk i krótki napis **„Wskazówka!”**. Treść
   czeka na ekranie wyników i w Teczce, więc gra się nie zatrzymuje.
5. **Finał.** Przy 7 z 7 Sowa Noir woła gracza do Dziupli. Są trzy podejrzane postacie: **Dzik z blokowiska**, **Dymek
   Pracu Pracu** i **Koza Kamerdyner**. Zły wybór kończy się żartem i można wybrać jeszcze raz. Dobry — sceną
   przyznania się do winy.
6. **Nagroda.** Skórka „Sowa Noir” trafia do Szafy, a przycisk **„Załóż teraz”** ubiera Sówkę od razu.
7. **Po sprawie.** Karta na tablicy dostaje pieczątkę „Rozwiązane”. Sowa Noir siedzi w oknie, dopóki admin nie wyłączy
   eventu.

Czas dla gracza: razem ok. 30–50 minut gry, najlepiej w kilku podejściach (szacunek; policzone czasy są w rozdz. 4).

## 3. Fabuła

### 3.1 Zlecenie (propozycja tekstu)

> „Padał deszcz. W tym mieście zawsze pada, gdy ktoś liże cukierki.”
>
> „Cukiernica w Dziupli była pełna. Rano też była pełna. Ale wszystkie cukierki… były mokre.”
>
> „Ktoś je liże i odkłada z powrotem. Potrzebuję kogoś, kto zna te okolice. Kogoś takiego jak Ty.”
>
> [ Przyjmuję sprawę ] [ Może później ]

Przy powtórce (edycja 2 i dalsze) pierwsze zdanie jest inne: „Myślałam, że to koniec. A jednak. Cukierki znowu są mokre.”

### 3.2 Siedem wskazówek

Każda jest zrozumiała osobno, bo gracz może grać w dowolnej kolejności. Razem wykluczają Dzika i Dymek.

| Gra             | Identyfikator | Wskazówka                                                                                 | Co mówi          |
| --------------- | ------------- | ----------------------------------------------------------------------------------------- | ---------------- |
| Sowia Ucieczka  | `papierek`    | Papierek po krówce. Ktoś go zdjął, polizał krówkę i zawinął z powrotem. Odcisk: raciczka. | to nie Dymek     |
| Sowie Tory      | `dziki`       | Zeznanie dzików z blokowiska: „Chrum. My cukierki chrupiemy. Kto by je lizał?”            | to nie Dzik      |
| Sowa w Chmurach | `rekawiczka`  | Biała rękawiczka zaczepiona o chmurę. Elegancka. Klei się od lukru.                       | ktoś elegancki   |
| Sowie Ogrody    | `siersc`      | Złota kózka oddaje kłębek białej sierści: „To nie moja. Moja jest złota.”                 | biała kózka      |
| Łącz i Hoduj    | `mlask`       | Zeznanie sowiej sąsiadki: „O północy słyszałam: mlask, mlask… meee.”                      | robi „meee”      |
| Sowie Trójki    | `truskawka`   | Polizana truskawka. Ślad języka: długi i szorstki jak tarka.                              | kozi język       |
| Sowia Farma     | `paragon`     | Paragon z Koziego Sklepiku: 40 lizaków. Podpis: „K.K.”                                    | inicjały winnego |

### 3.3 Finał (propozycja tekstu)

- Zły wybór, Dzik: „Chrum! Ja bym je zjadł w całości. Z papierkami.”
- Zły wybór, Dymek: „Pracu pracu! Nie mam nawet języka!”
- Koza Kamerdyner: „Meee… Były takie słodkie. Lizałam tylko po jednym razie. Każdy. Codziennie.”
- Sowa Noir: „Zawsze winny jest kamerdyner. Nawet gdy ma rogi. Sprawa zamknięta.”
- Zakończenie w stylu „cute”: Koza Kamerdyner przeprasza i dostaje własny słoik lizaków z podpisem „K.K.”.

Koza Kamerdyner ma rogi, muszkę, białe rękawiczki (jednej brakuje — to ta z Chmur) i tacę z cukiernicą.

## 4. Gdzie są wskazówki

Założenie: gracz przechodzi **około 2 plansz, a wskazówka jest na trzeciej**. Wszystkie progi są w jednym pliku eventu,
więc łatwo je zmienić po uwagach gracza.

| Gra             | Co jest „planszą”        | Kiedy pojawia się wskazówka                                                  | Ile to trwa                                     |
| --------------- | ------------------------ | ---------------------------------------------------------------------------- | ----------------------------------------------- |
| Sowia Ucieczka  | kraina co 1000 m         | w jednym biegu od **2100 m** — 3. kraina, Osiedle PRL                        | Chill ok. 5 min, Arcade ok. 4 min (policzone)   |
| Sowie Tory      | plansza 1200 m           | w jednym biegu na **3. planszy** (Blokowisko PRL), od 400 m planszy          | Chill ok. 3,5 min, Arcade ok. 3 min (policzone) |
| Sowa w Chmurach | strefa wysokości         | w jednym locie od **450 m** — 3. strefa, Chmury                              | ok. 3–5 min (szacunek)                          |
| Sowie Trójki    | poziom albo etap ∞       | po **2 wygranych** od startu edycji (dowolne poziomy) — na następnej planszy | ok. 5–8 min (szacunek)                          |
| Łącz i Hoduj    | zamówienie sąsiadki      | po **3 zamówieniach** od startu edycji — razem z czwartym                    | ok. 5–10 min (szacunek)                         |
| Sowie Ogrody    | złota kózka (co 1–2 min) | po **2 złapanych kózkach** od startu edycji — niesie ją trzecia              | ok. 4–6 min przy otwartej grze (szacunek)       |
| Sowia Farma     | dzień                    | po **3 nocach** od startu edycji — leży na ulicy w Sowiogrodzie              | zależy, ile gracz robi w ciągu dnia             |

W Ogrodach „planszą” nie może być rozdział, bo gracz mógł skończyć już wszystkie 32. Złota kózka działa na każdym etapie
gry.

### 4.1 Jak wygląda wskazówka w każdej grze

- **Ucieczka, Tory, Chmury:** lupa unosi się na drodze w bezpiecznym miejscu (w środku przerwy między przeszkodami,
  w Chmurach nad pewną gałązką). Łapie się ją jak liść.
- **Trójki:** lupa wystaje spod jednego kafelka. Wystarczy zbić ten kafelek trójką albo mocą.
- **Łącz i Hoduj:** karty zamówień dostają małą lupę. Pierwsze oddane zamówienie daje zeznanie sąsiadki.
- **Ogrody:** trzecia kózka biegnie z lupą w pyszczku. Gdy ucieknie, lupę niesie następna.
- **Farma:** na bruku przy Kozim Sklepiku leży świecący paragon. Czeka tam, aż gracz go podniesie.

### 4.2 Zasady, żeby event nie frustrował

1. **Złapana znaczy zapisana.** Wskazówka zapisuje się w chwili złapania. Przegrana sekundę później jej nie zabiera.
2. **Przegapiona wraca.** W biegach pojawia się znowu co kawałek (Ucieczka co 300 m, Tory co 250 m, Chmury co 60 m).
3. **Ulga po nieudanych próbach.** Po każdym biegu bez wskazówki próg się obniża, ale nigdy poniżej 2. planszy:
   - Ucieczka: −250 m za próbę, najmniej 1100 m (liczą się biegi od 500 m),
   - Chmury: −75 m za próbę, najmniej 200 m (liczą się loty od 100 m),
   - Tory: po 2 próbach zakończonych na 2. planszy albo dalej wskazówka jest już na 2. planszy.
4. **Każdy poziom trudności się liczy**, także Chill i Tryb Przytulny.
5. **Trasa się nie zmienia.** Wskazówka nie używa losowania gry, więc układ przeszkód zostaje taki sam jak bez eventu.
6. **W samouczku** wskazówek nie ma.
7. **Dopiero po przyjęciu sprawy.** Przed rozmową z Sową Noir gry wyglądają jak zwykle.
8. Na ekranie tytułowym Ucieczki, Torów i Chmur jest jedna linijka przypomnienia, np. „Śledztwo: coś leży na Osiedlu
   PRL”.

## 5. Nagroda — skórka „Sowa Noir”

- **Wygląd:** Sówka w szarościach, w kapeluszu detektywa i z postawionym kołnierzem prochowca.
- **Jak zrobić:** tak samo jak „Duszek”. Dziś `ghostTransform()` w `shared/world/species.js` podmienia tułów Sówki
  (`sowa/cialo.svg`) na prześcieradło. Dla Sowy Noir robimy `noirTransform()`: szara paleta plus kapelusz i kołnierz
  dorysowane do tułowia. Skórka działa wtedy we wszystkich miejscach, które wołają `linkSpecies`: Dziupla, menu,
  Ucieczka, Tory, Chmury, Ogrody, Trójki i Farma. W Łącz i Hoduj nie ma Sówki na ekranie.
- **Kolory:** `dark #2b2833`, `body #6f6b78`, `face #d9d6de`, `belly #f1eff4`, `beak #a9a5b2`. Rysunek jest w kodzie JS,
  a nie w `assets/svg/`, bo test pilnuje, żeby pliki w `assets/svg/` używały tylko kolorów z palety Sowiego Świata.
- **Katalog:** nowa pozycja na końcu skórek w `CATALOG` (`shared/meta/wypluffki.js`): `skorka:noir`, „Sowa Noir”, cena 0,
  „legendarny”, wzór `noir`, pole `event: "noir"`. Cena 0 oznacza, że nigdy nie jest w sprzedaży. W Szafie widać ją
  dopiero po zdobyciu.
- **Dodatki z Garderoby** (np. korona) rysują się na wierzchu, więc zakryją kapelusz. Tak samo jest dziś z „Duszkiem”.

**Uwaga — miejsce, w którym łatwo zepsuć.** `reconcileLooks()` w `shared/meta/shop.js` zdejmuje Sówce każdą skórkę, której
nie ma w portfelu Wypluffków. Bez poprawki zdjęłaby też Sowę Noir przy następnym wejściu do Dziupli. Dlatego „posiadane”
musi znaczyć: kupione w portfelu **albo** zdobyte w evencie. Do zmiany: `reconcileLooks` (`shop.js`), `shopTiles`
(`butik.js`) i `unlockContext` (`state.js`, na przyszłe ozdoby z eventów). Ta zmiana i nowa pozycja w katalogu muszą
trafić na `main` w jednym commicie.

Skórka jest w `shared/`, a nie w `SowieEventy/`, bo zostaje z graczem na zawsze, także gdy event jest wyłączony.

## 6. Panel admina

Nowa karta **„Sowie Eventy”** w `Admin/index.html`, widoczna także bez założonego portfela (jak „Kopia zapasowa”).
Każdy event ma swój wiersz:

```text
Kto liże cukierki? (Sowa Noir)
Stan: WŁĄCZONY · edycja 2 · od 3 stycznia
Gracz: 4 z 7 wskazówek — brakuje: Chmury, Trójki, Farma
Strój Sowy Noir: zdobyty 29 grudnia · sprawa rozwiązana 1 raz
[ Wyłącz ]   [ Powtórz od nowa ]
```

| Przycisk            | Co robi                                                                                   | Pytanie „na pewno?” |
| ------------------- | ----------------------------------------------------------------------------------------- | ------------------- |
| **Włącz**           | pokazuje event graczowi; pierwszy raz zaczyna edycję 1, później wraca do tej samej edycji | nie                 |
| **Wyłącz**          | chowa event; zebrane wskazówki czekają na ponowne włączenie                               | nie                 |
| **Powtórz od nowa** | zaczyna nową edycję: wskazówki od zera, strój zostaje                                     | tak                 |

Tekst potwierdzenia: „Gracz zacznie zbierać wskazówki od zera. Zdobyty strój zostaje. Na pewno?”

Naraz działa **jeden event**. Od 2026-12-29 (uwaga K23) drugiego nie da się włączyć, dopóki pierwszy trwa — najpierw
trzeba go wyłączyć (w pierwszej wersji włączenie drugiego wyłączało pierwszy). Dzięki temu w oknie Dziupli jest
jeden gość, a w grze jeden rodzaj znajdźki. Zapis pozwala na więcej, więc można to kiedyś zmienić.

Event, który nie jest jeszcze skończony, ma w rejestrze `gotowy: false`. Panel pokazuje wtedy „W przygotowaniu” i nie
pozwala go włączyć. To chroni gracza w czasie prac.

## 7. Technika

### 7.1 Folder

```text
SowieEventy/
  package.json          {"type": "module"}
  rejestr.js            lista eventów: id, nazwa, gotowy, wskazówki, nagroda
  silnik/
    stan.js             czyste funkcje: edycja, wskazówki, liczniki od startu edycji, ulga, nagroda
    gra.js              createTropy() — jedyne, co importują gry
    znajdzka.js         rysunek lupy na płótnie i jej animacja
    teczka.js           ekran Teczki sprawy: miejsca na wskazówki, dialogi, wybór podejrzanego
    dziupla.js          gość w oknie, karta na tablicy, znaczki na kartach gier
    panel.js            dane i przyciski karty w panelu admina
    eventy.css
  noir/
    event.js            wskazówki, progi, podejrzani, teksty
    grafiki.js          Sowa Noir, Koza Kamerdyner, okno, dowody
  docs/
    Documentation.md, README.md
```

Nazwa „events” jest już zajęta w kodzie (`shared/meta/progress-events.js`, `SowieOgrody/ogrod/events.js`), dlatego
wszędzie używamy polskiego „eventy”.

Gry importują tylko `silnik/gra.js` (mały). Dziupla wczytuje gościa w oknie i kartę sprawy przez `import()` tylko przy
włączonym evencie, a Teczkę ze sceną dopiero po stuknięciu Sowy Noir. Wyłączony event prawie nic nie kosztuje. Gdy brakuje sieci i plików nie ma w pamięci telefonu, event po
prostu się nie pokazuje, a gra działa normalnie.

### 7.2 Zapis: osobno sterowanie, osobno postęp

**Sterowanie — pisze tylko admin**, w dokumencie `sowiegry/meta`:

```js
eventy: {
  aktywny: "noir",          // albo null
  edycje: { noir: 2 },      // bieżąca edycja każdego eventu
  od: { noir: 1798970400000 }
}
```

**Postęp — pisze tylko gracz**, w dokumencie `sowiegry/profil`, jedno nowe pole:

```js
eventy: {
  postep: {
    noir: {
      e1: { start: 1798…, wskazowki: { papierek: 1798…, dziki: 1798… /* … */ }, final: 1798… },
      e2: { start: 1799…, wskazowki: { papierek: 1799… },
            liczniki: { trojki: { baza: 41, zrobione: 1 } }, proby: { runner: 2 } }
    }
  },
  nagrody: { "skorka:noir": 1798… }     // na zawsze, poza edycjami
}
```

Dlaczego tak:

- **Admin i gracz nie piszą w to samo miejsce**, więc nie mogą sobie nic nadpisać.
- **`sowiegry/meta` jest już czytane na każdej stronie**, a Firestore już je obserwuje (`watchRestore`). Włączenie eventu
  nie dodaje odczytów, a otwarta Dziupla zobaczy zmianę po chwili bez odświeżania.
- **„Powtórz” niczego nie kasuje.** Zmienia tylko numer edycji. Stara edycja zostaje jako pamiątka.
- **Dwa telefony:** zapis wysyła tylko zmienione pola, więc wskazówki z obu telefonów się sumują.
- **Telefon bez sieci w czasie powtórki** dopisze wskazówkę do starej edycji. Nowej to nie zepsuje.
- Klucze edycji to `e1`, `e2` (nie same cyfry), żeby nikt nie pomylił ich z tablicą.

Nowe funkcje w `shared/sowie-cloud.js`:

- `cloud.eventy.aktywny()` → `{ id, edycja }` albo `null`; `cloud.eventy.onZmiana(fn)`;
- `cloud.eventy.wlacz(id)`, `.wylacz()`, `.powtorz(id)` — tylko dla zalogowanego admina i tylko z internetem, przez
  istniejące `adminTransaction`. Nowy numer edycji to **największy numer z `meta` i z profilu + 1**, więc numer nigdy się
  nie powtórzy, nawet po przywróceniu starej kopii.
- W wersji demo `aktywny()` zwraca zawsze `null`. Tak samo z `?cloud=memory`, chyba że w adresie jest podgląd `?event=`
  (rozdz. 12).

### 7.3 Licznik „od startu edycji”

Ten sam pomysł działa już w kontraktach dnia w Ogrodach (`SowieOgrody/ogrod/daily.js`): zapamiętujemy stan licznika na
początku i liczymy różnicę.

1. Przy pierwszym wejściu do gry w tej edycji: `baza` = obecna wartość (np. 41 wygranych).
2. Potem `zrobione` = większa z liczb: dotychczasowe `zrobione` i wartość − `baza`.
3. Gdy wartość się cofnie (np. „Zacznij od nowa” na Farmie), `baza` = nowa wartość − `zrobione`. Postęp eventu nie ginie.

Liczniki, których potrzebujemy, już są w zapisach gier: Trójki `stats.wins` i `endless.stages`, Łącz i Hoduj
`stats.orders`, Ogrody `stats.goats`, Farma `stats.sleeps`. Zapisy gier się nie zmieniają.

### 7.4 Rules (reguły Firestore)

**Zmiana nie jest potrzebna.** Sprawdziłem to 2026-12-28 na emulatorze z obecnym `firestore.rules`. Przeszło: włączenie
eventu, trzy wskazówki zapisane naraz, nagroda, „Powtórz” (nowa edycja od zera, stara i nagroda zostały), spóźniony
zapis do starej edycji i wyłączenie. Osobno sprawdziłem w `shared/sowie-cloud.js`, że profil zachowuje nowe pole
i wysyła tylko zmienione wartości. Testy były robocze, poza repozytorium. Trafią do niego w etapie 1.

Osobna kolekcja na eventy (np. `sowiegry_eventy`) wymagałaby nowych reguł i nic by tu nie poprawiła, więc jej nie planuję.

Gdyby w czasie prac albo przy kolejnym evencie okazało się inaczej (K11), kolejność będzie taka:

1. Właściciel dostaje plik `Analizy/FIRESTORE_RULES_DO_WKLEJENIA.txt` z **całą** treścią reguł do skopiowania i wklejenia,
   a nie z fragmentem.
2. Właściciel publikuje reguły w konsoli Firebase i daje znać.
3. Dopiero wtedy na `main` trafia kod, który z nich korzysta, razem z nowym `firestore.rules` i odciskiem w teście
   `tests/unit/firestore-rules.test.mjs`.

### 7.5 Jak gra podłącza się do eventu

Każda gra dostaje kilka linijek. Reszta jest w silniku:

```js
import { createTropy } from "../SowieEventy/silnik/gra.js";
const tropy = createTropy({ gameId: GAME_ID, cloud, toasts, play });

// Ucieczka, Tory, Chmury
createRun({ /* … */ trop: tropy.wBiegu() }); // próg i odstęp albo null
tropy.znaleziona(); // po złapaniu: zapis, dźwięk, „Wskazówka!”
tropy.koniecBiegu({ dystans }); // ulga po nieudanej próbie

// Trójki, Łącz i Hoduj, Ogrody, Farma
tropy.licznik({ wygrane }); // po wygranej, zamówieniu, kózce albo nocy
if (tropy.gotowa()) {
  /* pokaż lupę w grze */
}
```

| Gra      | Pliki i miejsca do zmiany                                                                                                                                                     |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ucieczka | `game.js`: `spawn()` (obok kózek i bąbli), `updateObjects()`; `render.js`; `main.js`: `createRun`, `handleEvents`, wyniki (`messages`)                                        |
| Tory     | `game.js`: `placeExtras()`, `checkExtras()`; `render.js`; `main.js`: `createRun`, zdarzenia, wyniki. Tryb nieskończony: 3. plansza każdej pętli                               |
| Chmury   | `extras.js`: `createExtrasPlanner()`; `game.js`: `updateExtras()`; `render.js`; `main.js`: `createRun`, zdarzenia, wyniki                                                     |
| Trójki   | `main.js`: `finishRecord()`, `advanceStage()` (licznik), `handleResult()` (krok `clear` na polu z lupą). Lupa nad płótnem jak ręka samouczka. `board.js` bez zmian            |
| Łącz     | `main.js`: zdarzenie `order` (licznik i wskazówka), `updateOrders()` (lupa na kartach). `game.js` bez zmian                                                                   |
| Ogrody   | `main.js`: zdarzenie `goatCaught`; `render.js`: lupa przy kózce. `events.js` bez zmian                                                                                        |
| Farma    | `data/town.js`: nowy obiekt na bruku; `world/tilemap.js` i `render/town.js`: widoczny tylko z aktywną wskazówką (wzór: wóz gościa); `main.js`: `useObject()`, licznik po śnie |

Miejsce na paragon na Farmie: kolumna 5, rząd 7 — wolny kafelek w dolnym rzędzie bruku, zaraz obok Koziego Sklepiku
(sprawdzony w kodzie). Kózki stoją w kolumnach 9, 22 i 28, a mieszkańcy nie schodzą ze swoich kafelków.

### 7.6 Dziupla

- **Okno** (`[data-dz-window]`) ma od 67 do 99 px, więc nadaje się na przycisk. Sowa Noir siada na parapecie **na
  wierzchu** widoku wybranego w Dekoratorze. Wybór gracza się nie zmienia i wraca po evencie.
- **Karta sprawy** na tablicy: nowy element pod zadaniami dnia (`[data-dz-tasks]`), np. „Sprawa: 3 z 7”.
- **Teczka** to zwykły arkusz (`openSheet`) pod adresem `index.html#sledztwo`, obok obecnych `#butik` i `#szafa`.
- **Szarości** są narysowane szarymi kolorami. Nie używamy filtra CSS na ruchomym obrazie, bo obciąża telefon.
- Przy wyłączonych efektach (`sowie-reduced-effects`) deszcz i światło stoją w miejscu.
- Dawne menu (`menu.html`) i wersja demo: bez eventu.

### 7.7 Inne pliki repozytorium

Nowy folder trzeba dopisać w: `eslint.config.js`, `package.json` (`format`, `format:check`), `sw.js` (`SHELL` i wyższy
`VERSION`), `tests/unit/architecture.test.mjs` (`projectScripts`), `tests/unit/pwa.test.mjs` i w spisie folderów
w `docs/Documentation.md`. Pliki zaczynają się komentarzem po polsku (pilnuje tego `komentarze.test.mjs`).

## 8. Przypadki szczególne

| Sytuacja                                     | Co się stanie                                                                                         |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Admin wyłącza event w środku śledztwa        | Sowa Noir znika, wskazówki czekają. „Włącz” wraca do tego samego miejsca.                             |
| Admin powtarza event, gdy gracz jest w biegu | Bieg kończy się w starej edycji. Następny jest już w nowej.                                           |
| Gracz ma strój i rozwiązuje sprawę drugi raz | Finał jest taki sam, zamiast stroju: „Ten kapelusz już masz. Pasuje Ci.” i pieczątka „Rozwiązane ×2”. |
| Zamknięcie aplikacji w trakcie finału        | Teczka znowu pokaże wybór podejrzanego. Gdy finał był zapisany, a nagroda nie — silnik ją dopisze.    |
| Bez internetu                                | Wskazówki zapisują się w telefonie i wyślą później. Włączanie i powtarzanie wymaga sieci.             |
| Przywrócenie kopii zapasowej                 | Kopia zawiera `meta` i profil, więc stan eventu i postęp cofają się razem, zgodnie ze sobą.           |
| Stara wersja strony w pamięci telefonu       | Nie zna eventu i go nie pokazuje. Nieznanych pól w profilu nie kasuje.                                |
| „Zacznij od nowa” na Farmie                  | Policzone noce zostają (rozdz. 7.3).                                                                  |
| Trójki: wszystkie 90 poziomów ukończone      | Liczą się powtórki poziomów i etapy trybu bez końca.                                                  |

## 9. Następne eventy

Po tym wdrożeniu gry mają gotowe miejsca na znajdźki i liczniki. Nowy event to:

1. podfolder w `SowieEventy/` (teksty, progi, rysunki),
2. wpis w `rejestr.js`,
3. nowa skórka w `CATALOG` i jej wygląd w `species.js`,
4. dokumentacja, testy i atlas.

Panel admina sam pokaże nowy wiersz z przyciskami.

Typy zadań w silniku od początku:

| Typ       | Znaczenie                                   | Przykład w Noir      | Przykład na przyszłość                  |
| --------- | ------------------------------------------- | -------------------- | --------------------------------------- |
| `bieg`    | znajdźka od podanego miejsca w jednym biegu | Ucieczka od 2100 m   | Postapo: kanister czystej wody na Plaży |
| `licznik` | tyle razy coś zrobić od startu edycji       | 2 wygrane w Trójkach | Cyberpunk: 5 połączeń w Łącz i Hoduj    |

Event może mieć kilka zadań w jednej grze albo pominąć którąś grę. Znajdźka może się inaczej nazywać i wyglądać.

| Pomysł         | Historia                                              | Znajdźki         |
| -------------- | ----------------------------------------------------- | ---------------- |
| Sowa Postapo   | Amic wypił całe paliwo świata, trzeba zbudować pojazd | „Część!”         |
| Sowa Cyberpunk | Pracu Pracu zhakowało neony nad Sowiogrodem           | „Fragment kodu!” |

Zadanie zupełnie nowego typu (np. nowa minigra) nadal będzie wymagało zmiany w danej grze.

## 10. Grafiki do narysowania

Sowa Noir (gość, 2–3 miny) · okno z deszczem i żaluzjami · karta sprawy · Teczka sprawy · lupa (znajdźka i mały znaczek)
· 7 dowodów · Koza Kamerdyner (stoi, przyłapana, ze słoikiem) · Dzik i Dymek na ławie podejrzanych · pieczątka
„Rozwiązane” · skórka Sowa Noir i jej kafelek w Szafie.

Styl: czarno-biały, ale „cute” (okrągłe kształty, kontur `#3b2f4a`), bez emoji. Złota obwódka lupy to jedyny kolor. Dzięki
niej lupę widać na każdym tle. Numery ID w atlasie — w ostatnim etapie, osobnym commitem.

Dźwięki: na start wystarczą istniejące (`rekord`, `hu-hu`, `koza-meee`). Krótki motyw jazzowy do Teczki to możliwy dodatek.

## 11. Etapy wdrożenia

Każdy etap trafia na `main` osobno, po pełnym `npm test`. Do etapu 7 event ma `gotowy: false`, więc gracz nic nie widzi.

| Etap | Co                                                                           | Wielkość |
| ---- | ---------------------------------------------------------------------------- | -------- |
| 1    | Folder, rejestr, `stan.js`, `cloud.eventy`, testy jednostkowe i test reguł   | średni   |
| 2    | Skórka Sowa Noir i „posiadane = portfel + eventy” (jeden commit)             | mały     |
| 3    | Dziupla: Sowa Noir w oknie, karta sprawy, Teczka, finał                      | duży     |
| 4    | Panel admina: karta „Sowie Eventy”                                           | mały     |
| 5    | Wskazówki w Ucieczce, Torach i Chmurach                                      | średni   |
| 6    | Wskazówki w Trójkach, Łącz i Hoduj, Ogrodach i na Farmie                     | średni   |
| 7    | Przejście całego śledztwa od początku do końca, dokumentacja, `gotowy: true` | mały     |
| 8    | Atlas grafik (osobny commit)                                                 | mały     |

Po etapie 7 właściciel sam wybiera chwilę i stuka **Włącz** w panelu.

Dokumentacja w każdym etapie: `SowieEventy/docs/`, a przy zmianie gry także jej `docs/Documentation.md` i `docs/README.md`
(zasada z `AGENTS.md`). W README nie zdradzamy winnego ani dokładnych miejsc wskazówek.

## 12. Testy

- **Jednostkowe:** edycje; powtórka zaczyna od zera i zostawia strój; licznik po cofnięciu wartości; ulga; łączenie dwóch
  telefonów; `reconcileLooks` nie zdejmuje stroju z eventu; próg wskazówki w każdej grze; układ trasy z eventem i bez
  jest identyczny.
- **Reguły na emulatorze:** scenariusz z rozdz. 7.4.
- **W przeglądarce:** przyjęcie sprawy, wskazówka w każdej grze, finał, „Załóż teraz”, panel (włącz, wyłącz, powtórz),
  event wyłączony = gry bez zmian.
- **Podgląd bez bazy:** `?event=noir` i `&wskazowki=6` działają tylko z `?cloud=memory` albo na emulatorze, nigdy
  na prawdziwej bazie.
- **Czas:** każdy test z `tests/e2e/telefon/` biegnie na 5 profilach telefonów, a całość na GitHubie zbliża się do limitu.
  Planuję ok. 12 takich testów (60 przebiegów). Jeśli całość przekroczy 60 minut, dzielimy ją przez `--shard`.

## 13. Ryzyka

| Ryzyko                                                  | Zabezpieczenie                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------- |
| Wskazówka w Ucieczce okaże się za daleko                | Ulga po próbach. Próg to jedna liczba w `noir/event.js`.                  |
| Szafa zdejmie strój z eventu                            | Etap 2 w jednym commicie i osobny test.                                   |
| Gracz zobaczy niedokończony event                       | `gotowy: false` i event domyślnie wyłączony.                              |
| Dziupla na najmniejszym telefonie (320×568) jest ciasna | Sowa Noir siedzi w oknie, a nie na zastawionej podłodze. Test na 320×568. |
| Kolejne eventy będą powiększać gry                      | Gry importują tylko mały `gra.js`. Reszta wczytuje się na żądanie.        |

## 14. Decyzje dla właściciela

Przy każdej jest moja propozycja. Brak odpowiedzi oznacza, że robię według propozycji.

| #   | Pytanie                                         | Propozycja                                                                                           |
| --- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| D1  | Ile wskazówek?                                  | **7, po jednej w każdej grze.** Więcej wydłuży event, a silnik na to pozwala.                        |
| D2  | Czy progi z rozdz. 4 są dobre?                  | **Tak, na start.** Najdłuższa jest Ucieczka (4–5 min w jednym biegu), stąd ulga.                     |
| D3  | Czy gracz sam wskazuje winnego?                 | **Tak, z trzech podejrzanych.** Zły wybór to tylko żart, bez kary.                                   |
| D4  | Co za rozwiązanie sprawy drugi raz?             | **Pieczątka „Rozwiązane ×2” i 15 piórek** za każdą kolejną edycję (nagroda Akademii, raz na edycję). |
| D5  | Czy event ma sam się wyłączać po jakimś czasie? | **Nie.** Włącza i wyłącza go tylko admin.                                                            |
| D6  | Czy mogą działać dwa eventy naraz?              | **Nie, jeden.**                                                                                      |
