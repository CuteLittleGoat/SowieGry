# Analiza 17 — nowa gra „Sowi Pupil” (opieka nad zwierzątkiem)

Data: 2026-12-29. Prośba właściciela: gra w stylu tamagotchi, zwierzątko do wyboru (**koza, sowa, humbak**), cozy i cute,
**72 godziny bez logowania bez przegranej**, głaskanie, kilka rodzajów karmy i różne zabawy dla każdego gatunku, dbanie
o zdrowie, a zwierzątko **dorasta z czasem** — z osobnymi rysunkami i animacjami na każdym etapie.

**To jest tylko plan. Żaden plik gier nie został zmieniony.** Nazwy plików i funkcji sprawdzone w kodzie (gałąź robocza,
commit `fa528c5`, czyli razem z Sowimi Fiolkami).

## 1. W skrócie

- **Gra:** „Sowi Pupil”. Przed drzwiami stoją trzy koszyki. Gracz wybiera jeden: **Kózkę**, **Sówkę-pisklę** albo
  **Humbaczka**. Nadaje mu imię i opiekuje się nim od maluszka do dorosłego.
- **Opieka:** głaskanie palcem, 18 rodzajów karmy (po 6 na gatunek), 9 zabaw (po 3 na gatunek), mycie, sprzątanie, sen,
  apteczka, sztuczki, urządzanie pokoiku.
- **Dorastanie:** 4 etapy — Maluszek, Brzdąc, Podlotek, Dorosły. Każdy gatunek na każdym etapie ma **własne rysunki,
  własny sposób poruszania się i własną popisową animację** (rozdz. 5). Rysunki rosną razem z pokoikiem: Humbaczek
  zaczyna w miednicy, a kończy w basenie.
- **72 godziny:** przez trzy doby bez logowania nic złego się nie dzieje. Po trzech dobach też nie ma przegranej:
  zwierzątko pakuje walizeczkę i jedzie **do Babci Uszatki**. Wraca najedzone, z pocztówką (rozdz. 4).
- **Rules:** potrzebne jest jedno słowo więcej na liście gier. Pełna treść do wklejenia: rozdz. 11.1 i plik
  `FIRESTORE_RULES_DO_WKLEJENIA.txt`.

Trzy najważniejsze wnioski ze sprawdzania:

1. **Zwykły, równy spadek potrzeb tu nie pasuje.** Jeśli głód ma być widoczny po kilku godzinach, to po trzech dobach
   byłby zerem. Dlatego potrzeby spadają **najpierw szybciej, potem coraz wolniej, i zatrzymują się na bezpiecznym
   dnie**. Gracz zaglądający trzy razy dziennie ma co robić, a po 72 godzinach nic nie spada poniżej 30 na 100.
2. **Dorastanie musi liczyć czas, a nie liczbę wizyt.** Dzięki temu gracz zaglądający co trzy dni dochodzi do dorosłego
   zwierzątka w 18 dni, a codzienny — w 13. Nikt nie jest karany za życie poza grą.
3. **Obecnych rysunków kózki i humbaka nie da się użyć.** Są jednoczęściowe i pokazane z boku, więc nie zamrugają ani nie
   przytulą się do palca. Potrzebne są nowe, złożone z części, ale w tym samym stylu (ten sam kontur i kolory).

## 2. Co zobaczy gracz

1. **Pierwsze wejście.** Noc, deszczyk, ktoś puka. Na progu trzy koszyki z karteczkami. Jeden pobekuje, z drugiego
   wystaje dziób, z trzeciego chlapie. Stuknięcie pokazuje, kto jest w środku i co lubi. Przycisk: „Przygarniam!”.
2. **Imię.** Pole i trzy propozycje do stuknięcia (np. Beza, Puszek, Pluskacz). Imię można potem zmienić.
3. **Pokoik.** Zwierzątko siedzi na środku i patrzy za palcem. Można je głaskać od razu, bez żadnego przycisku.
4. **Pięć przycisków na dole:** Nakarm, Umyj, Pobaw się, Apteczka, Zgaś lampkę.
5. **Potrzeby widać po zwierzątku**, a nie po tabelkach. Głodne patrzy na miseczkę, zakurzone ma smugi na nosku, senne
   ziewa. U góry są cztery małe obrazki, które napełniają się jak kubeczek: brzuszek, humor, bańka, księżyc. Bez liczb,
   bez czerwieni i bez wykrzykników.
6. **Wizyta trwa 2–5 minut.** Gdy wszystko jest zrobione, zwierzątko przeciąga się i gra mówi: „Wszystko zrobione.
   Możesz iść albo jeszcze posiedzieć.”
7. **Wielki dzień.** Co jakiś czas zwierzątko dorasta. Dzieje się to zawsze na oczach gracza (rozdz. 5.6).

### Przykładowe teksty

> „Kózka zjadła kolację. I serwetkę. I trochę stołu.”
>
> „Pisklę patrzy na Ciebie. Pisklę dalej patrzy. Pisklę chyba Cię lubi.”
>
> „Humbaczek kichnął. Trzeba wytrzeć sufit.”
>
> „O! Jesteś! Nie, nie, nikt nie czekał przy drzwiach. Dywan sam się tak wygniótł.”

Teksty nie zgadują, czy gracz jest „nią”, czy „nim”.

## 3. Codzienna opieka

### 3.1 Co z klasycznego tamagotchi zostaje, a co się zmienia

| W klasycznych grach                    | W „Sowim Pupilu”                                                                |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| Głód i szczęście                       | Brzuszek i Humor — spadają łagodnie, nigdy do zera                              |
| Sprzątanie kupek                       | Uroczy bałagan, inny dla każdego gatunku (3.5)                                  |
| Choroba, która bez leku kończy się źle | Drobne dolegliwości, które cierpliwie czekają na gracza (3.6)                   |
| Gaszenie światła                       | Lampka i kołysanka; zwierzątko śpi, kiedy jest zmęczone, a nie o stałej porze   |
| Dyscyplina i krzyczenie                | **Sztuczki** — nauka przez zabawę i smakołyki (3.7)                             |
| Waga                                   | Nie ma. Pełny brzuszek mówi tylko „mniam, na razie dość”                        |
| Dorastanie                             | 4 etapy z własnymi rysunkami i animacjami (rozdz. 5)                            |
| Złe opiekowanie się = gorsza postać    | 4 charaktery, wszystkie równie dobre; zależą od tego, co gracz robi najchętniej |
| Piszczenie i przywoływanie             | Nic nie piszczy i nie przypomina. Zwierzątko czeka, aż gracz przyjdzie          |
| Starość i śmierć                       | Nie ma. Dorosłe zwierzątko zostaje na zawsze                                    |

### 3.2 Cztery potrzeby

Każda ma wartość 0–100, a w grze widać ją jako wypełniony obrazek.

| Potrzeba | Jak szybko spada od pełnej | Bezpieczne dno | Co ją poprawia                      |
| -------- | -------------------------- | -------------- | ----------------------------------- |
| Brzuszek | po 6 h: 78, po dobie: 46   | 30             | karma                               |
| Humor    | po 6 h: 82, po dobie: 51   | 30             | zabawy, głaskanie, sztuczki, zmiany |
| Czystość | po 6 h: 88, po dobie: 64   | 35             | mycie i sprzątanie                  |
| Energia  | maleje przy zabawie        | 20             | sen; pod nieobecność **rośnie**     |

Wzór: `wartość = dno + (wartość − dno) × e^(−godziny / tempo)`, tempo: 16 h, 20 h i 30 h. Taki wzór ma ważną zaletę:
wynik jest **zawsze ten sam**, bez względu na to, czy gracz zajrzał raz, czy sto razy (sprawdzone: 720 kawałków po 6 minut
daje to samo co jedna przerwa 72 h). Nie trzeba niczego liczyć w tle ani „nadrabiać” po powrocie.

Zdrowie nie jest paskiem. Zwierzątko jest zdrowe albo ma jedną drobną dolegliwość.

### 3.3 Karmienie

Po 6 rodzajów karmy na gatunek. Trzy są **zawsze za darmo**, więc zwierzątko nigdy nie zostanie głodne z braku pieniędzy.
Trzy smakołyki kosztują 3–5 Guzików (rozdz. 7).

| Gatunek | Zawsze za darmo                                          | Smakołyki                                                |
| ------- | -------------------------------------------------------- | -------------------------------------------------------- |
| Kózka   | sianko, marchewka, listek monstery                       | ciasteczko owsiane, bukiet mleczy, **karton po mleku**   |
| Sówka   | kasza z jagodami, żelkowa myszka, zupka żołędziowa       | naleśnik z borówką, ciasteczko-świerszcz, kakao z pianką |
| Humbak  | zupka planktonowa, chrupki krewetkowe, wodorostowe nitki | piernikowa rybka, kryl w kubeczku, plaster arbuza        |

- **Ulubiony smak.** Każde zwierzątko ma jeden losowy ulubiony smak i jeden, przy którym robi zabawną minę. Gracz odkrywa
  je sam, a Album je zapamiętuje. Nielubiany też karmi — to żart, nie kara.
- **Każda karma ma własną reakcję.** Kózka zjada karton razem z miską, Sówka wciąga żelkową myszkę jak makaron, Humbaczek
  wypluwa pestki arbuza fontanną.
- Gdy brzuszek jest pełny, zwierzątko odsuwa miseczkę łapką, płetwą albo raciczką. Trzy smakołyki z rzędu kończą się
  czkawką — tylko śmieszną.

### 3.4 Głaskanie

Najważniejsza część gry, dlatego działa **zawsze, bez limitu i bez przycisku**.

- Palec przesuwany po zwierzątku głaszcze. Zwierzątko mruży oczy, przechyla się w stronę palca i mruczy po swojemu.
- Miejsca reagują inaczej: Kózka (między rogami, bródka, grzbiet), Sówka (czubek głowy, pod dziobem, brzuszek), Humbaczek
  (nosek, grzbiet, brzuszek). Brzuszek wszędzie łaskocze.
- Każde zwierzątko ma jedno **ulubione miejsce** do odkrycia. Tam lecą serduszka.
- Delikatna wibracja na Androidzie, przez istniejące `audio.vibrate` (iPhone jej nie obsługuje).
- Głaskanie dodaje Humor do 85. Reszta wymaga zabawy, ale zwierzątko cieszy się z głaskania zawsze.

### 3.5 Mycie i sprzątanie

| Gatunek | Mycie                                             | Bałagan do sprzątnięcia (najwyżej 3 sztuki) |
| ------- | ------------------------------------------------- | ------------------------------------------- |
| Kózka   | szczotka; wyczesane kłaczki lecą jak dmuchawce    | bobki — zamiata się je miotełką             |
| Sówka   | kąpiel w miseczce i suszarka; robi się kula puchu | piórka i okruszki                           |
| Humbak  | gąbka i pianka, potem świeża woda                 | kałuże i mokre odciski płetw                |

Bałaganu jest zawsze najwyżej trzy sztuki, także po miesiącu. U Sówki celowo nie ma wypluwek, żeby nie myliły się
z Wypluffkami.

### 3.6 Zdrowie: Apteczka

- **Nigdy z powodu nieobecności.** Dolegliwość może się trafić najwyżej raz na 5 dni, w których gracz był w grze, nie
  wcześniej niż trzeciego dnia i nigdy zaraz po powrocie od Babci.
- **Nigdy się nie pogarsza.** Czeka, aż gracz się nią zajmie. Zwierzątko ma wtedy szalik i termometr i jest trochę
  bardziej przytulaśne.
- Leczenie to 2–3 proste kroki palcem, ok. 20 sekund. Na koniec naklejka „Dzielny pacjent” do Albumu.

| Gatunek   | Dolegliwość            | Leczenie                                 |
| --------- | ---------------------- | ---------------------------------------- |
| wszystkie | przeziębienie          | termometr, kocyk, herbatka z miodem      |
| Kózka     | zadarta raciczka       | umyć, przykleić plasterek, pocałować     |
| Kózka     | brzuszek pełen kartonu | rumianek i masowanie brzuszka kółeczkami |
| Sówka     | poplątane piórka       | rozplątać trzy piórka palcem             |
| Sówka     | czkawka „hu-hup!”      | łyk wody i zatkanie dzioba na 3 sekundy  |
| Humbak    | zatkany nosek          | inhalacja, a potem wielkie A-PSIK        |
| Humbak    | piasek w oczku         | przemyć kropelkami                       |

Receptę podpisuje lekarz z Przychodni „Anty-Bul” z Sowiej Farmy.

### 3.7 Sen i sztuczki

- **Sen.** Zmęczone zwierzątko ziewa. Gracz gasi lampkę i może przeciągać palcem po gwiazdkach, żeby zagrać kołysankę. Po
  15 minutach energia jest pełna. Zamknięcie gry też działa jak sen, więc po powrocie zwierzątko jest wyspane.
- **Bez blokad.** Zmęczone zwierzątko dalej można głaskać, karmić i myć. Zabawy też działają, tylko dają połowę Guzików.
- **Kolor nieba za oknem** zależy od zegara w telefonie, ale pora dnia niczego nie zabrania. Kto gra tylko w nocy, nie
  traci niczego.
- **Sztuczki.** Po jednej na etap od Brzdąca, razem 3 na gatunek. Nauka to trzy krótkie próby w różne dni. Kózka: daj
  raciczkę, piruet, taniec na dwóch nogach. Sówka: ukłon, obrót głową, salto. Humbak: machnij płetwą, bańka-serce, skok
  przez obręcz.

## 4. Zasada 72 godzin

### 4.1 Co się dzieje, gdy gracza nie ma

| Przerwa        | Brzuszek | Humor  | Czystość | Energia | Co widzi gracz po powrocie                                     |
| -------------- | -------- | ------ | -------- | ------- | -------------------------------------------------------------- |
| 6 godzin       | 78       | 82     | 88       | 100     | „O! Jesteś!” — wesoły podskok                                  |
| 24 godziny     | 46       | 51     | 64       | 100     | Patrzy na miseczkę, trochę zakurzony nosek                     |
| 48 godzin      | 33       | 36     | 48       | 100     | Czeka na dywaniku, wielkie przytulanie na powitanie            |
| **72 godziny** | **31**   | **32** | **41**   | **100** | Głodny, stęskniony i zdrowy. **Nic nie przepadło**             |
| tydzień        | —        | —      | —        | —       | Jest u Babci Uszatki. Wraca najedzony i wyczesany, z pocztówką |
| miesiąc        | —        | —      | —        | —       | Tak samo jak po tygodniu                                       |

Liczby dotyczą najgorszego sensownego przypadku: gracz wychodzi, gdy wszystko jest pełne, i niczego nie zostawia na zapas.

### 4.2 Babcia Uszatka

Po 72 godzinach zwierzątko pakuje małą walizeczkę i jedzie do Babci. W pokoiku zostaje karteczka i pocztówka:

> „Jestem u Babci. Jem naleśniki. Babcia mówi, że jestem za chudy. Wróć, kiedy chcesz!”

Gracz stuka „Wracamy do domu!” i zwierzątko wbiega z walizeczką: brzuszek, humor i czystość na 80. Pocztówka trafia do
Albumu (8 różnych, nowa najwyżej raz na tydzień).

**Co się traci: nic.** Zostają etap, dni dorastania, więź, charakter, sztuczki, Guziki, meble i Album. Na czas pobytu
u Babci dorastanie się zatrzymuje, żeby nic ważnego nie ominęło gracza.

### 4.3 Czego gra nigdy nie robi

- Nie wysyła powiadomień i nie pokazuje czerwonych kropek ani liczników „zostało Ci 5 godzin”.
- Nie daje nagród za kolejne dni z rzędu, których przerwanie coś kasuje.
- Nie mówi, że zwierzątko było smutne **przez gracza**. Mówi tylko, że się cieszy.

## 5. Dorastanie

### 5.1 Cztery etapy

| Etap     | Od dnia dorastania | Gra codziennie | Gra co 3 dni | Raz w tygodniu | Co nowego                                       |
| -------- | ------------------ | -------------- | ------------ | -------------- | ----------------------------------------------- |
| Maluszek | 0                  | dzień 0        | dzień 0      | dzień 0        | głaskanie, karmienie, mycie, sen, 1 zabawa      |
| Brzdąc   | 1                  | dzień 1        | dzień 3      | dzień 7        | 2. zabawa, 1. sztuczka, apteczka, meble         |
| Podlotek | 6                  | dzień 4        | dzień 6      | dzień 14       | 3. zabawa, 2. sztuczka, ubranka                 |
| Dorosły  | 20                 | dzień 13       | dzień 18     | dzień 42       | charakter, 3. sztuczka, nowy koszyk przed domem |

- **Jeden dzień prawdziwy = jeden dzień dorastania**, także bez logowania (najwyżej 72 godziny jednej przerwy).
- **Zadbany dzień** (gracz zajrzał i zajął się zwierzątkiem) dodaje pół dnia. Dlatego częste granie trochę przyspiesza,
  ale rzadkie nie blokuje.
- Pierwsza zmiana jest już **następnego dnia**, żeby gracz od razu zobaczył, że zwierzątko rośnie.
- Najwyżej jedna zmiana na wizytę, więc żadnego etapu nie da się przegapić.
- Zwierzątko **nigdy się nie cofa** i nie starzeje. Nie ma etapu „senior”.

### 5.2 Jak wyglądają — 12 postaci

Im młodsze, tym większa głowa i oczy względem ciała. Na każdym etapie zmienia się sylwetka, a nie tylko wielkość.

| Etap     | Kózka                                                                    | Sówka                                                                     | Humbaczek                                                                     |
| -------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Maluszek | Leży na kocyku. Wielka głowa, oklapnięte uszy, krótkie nóżki, bez rogów  | Okrągła kula szarego puchu. Widać tylko oczy, dziób i czubki stóp         | Okrągły jak piłeczka, malutkie płetwy, buzia na pół ciała. **Miednica**       |
| Brzdąc   | Stoi na chwiejnych nogach. Dwa guziczki zamiast rogów, kępka na czubku   | Puch z pierwszymi brązowymi piórkami. Małe skrzydła, dwie sterczące kępki | Widać już ogon i jasny brzuszek w prążki. **Wanna** z nóżkami                 |
| Podlotek | Długie nogi, krótkie rogi, rozczochrana grzywka, jedno ucho zawsze w bok | Pół puchu, pół piór — jakby ubierał się w pośpiechu. Długie skrzydła      | Wydłużony, zgrabny, z pierwszymi pąklami na nosku. **Drewniana balia**        |
| Dorosły  | Duże zakręcone rogi, bródka, dzwoneczek, puszysty kołnierz               | Gładkie pióra, pełne uszka, wzorek na brzuszku, dostojna mina             | Duży, granatowy grzbiet, szerokie płetwy, wyraźne pręgi. **Basen w ogrodzie** |

Razem ze zwierzątkiem rośnie jego miejsce do spania: Kózka — koszyk, siano, legowisko, drewniany domek; Sówka — koszyk
z włóczką, gniazdko, gałąź, budka. Humbaczek zmienia naczynia z tabeli.

### 5.3 Animacje na każdym etapie

Każdy z 12 rysunków ma **pełny zestaw 16 animacji** (Maluszek 15, bo sztuczek jeszcze nie zna). Tempo i sposób ruchu są inne na każdym etapie, więc Maluszek nie wygląda
jak zmniejszony Dorosły.

| Animacja                | Maluszek                          | Brzdąc                         | Podlotek                       | Dorosły                          |
| ----------------------- | --------------------------------- | ------------------------------ | ------------------------------ | -------------------------------- |
| Oddech i mruganie       | szybki, całe ciało się unosi      | spokojniejszy                  | przestępuje z nogi na nogę     | powolny, pewny                   |
| Patrzenie za palcem     | tylko oczy, z opóźnieniem         | oczy i głowa, aż się przechyli | cała głowa                     | oczy i lekki obrót               |
| Chodzenie               | turla się albo pełznie            | chwieje się, czasem siada      | hopsa                          | kroczy                           |
| Jedzenie                | karmienie łyżeczką, buzia w papce | wkłada głowę do miski          | je w biegu, gubi okruszki      | je elegancko, potem się oblizuje |
| Głaskanie               | wtula się całym ciałem            | kładzie się na plecach         | udaje, że nie lubi, i wraca    | zamyka oczy i mruczy             |
| Radość                  | macha wszystkim naraz             | podskok i lądowanie na pupie   | kręci się w kółko              | dumny podskok                    |
| Ziewanie i zasypianie   | zasypia w pół ziewnięcia          | walczy ze snem                 | teatralne ziewnięcie           | sam poprawia poduszkę            |
| Sen                     | mały zwinięty kłębek              | zrzuca kocyk                   | nogi w górę                    | spokojny, cicho chrapie          |
| Mycie                   | dziwi się pianie                  | łapie bańki                    | chlapie na wszystkie strony    | sam nadstawia bok                |
| Bawienie się            | trąca noskiem                     | goni i nie trafia              | popisuje się                   | robi to idealnie                 |
| Kichanie i dolegliwości | małe „psik” i zdziwienie          | „a-psik!” i siada              | dramatyzuje                    | dyskretnie, w chusteczkę         |
| „Nie smakuje mi”        | wypycha językiem                  | zamyka buzię i kręci głową     | wielki teatr                   | uprzejmie odsuwa miskę           |
| Tęsknota i powitanie    | wyciąga łapki                     | biegnie i się przewraca        | udaje obojętność przez sekundę | podchodzi i opiera głowę         |
| Prośba (dymek)          | popiskuje                         | ciągnie za rękaw               | wzdycha                        | patrzy wymownie na miskę         |
| Sztuczki                | —                                 | robi prawie dobrze             | robi dobrze z zapasem          | robi z ukłonem                   |
| **Popisowa animacja**   | patrz 5.4                         | patrz 5.4                      | patrz 5.4                      | patrz 5.4                        |

### 5.4 Popisowe animacje (12 różnych)

Zwierzątko robi je samo co jakiś czas albo po stuknięciu dwa razy.

| Etap     | Kózka                                           | Sówka                                            | Humbaczek                                 |
| -------- | ----------------------------------------------- | ------------------------------------------------ | ----------------------------------------- |
| Maluszek | próbuje wstać, siada na pupie i jest zdziwiona  | chowa się w puchu, zostaje sam dziób             | puszcza nosem jedną bańkę i zezuje na nią |
| Brzdąc   | podskakuje z czterech raciczek naraz            | obraca głowę za daleko i traci równowagę         | chlapie ogonem i sam się tego boi         |
| Podlotek | bodzie poduszkę, z której lecą pióra            | macha skrzydłami i unosi się na pięć centymetrów | staje na ogonie i macha                   |
| Dorosły  | wskakuje na szafę i patrzy na wszystkich z góry | przelatuje przez pokój i siada na ramie okna     | robi fontannę z małą tęczą                |

### 5.5 Charaktery

Dorosłe zwierzątko dostaje jeden z czterech charakterów, zależnie od tego, co gracz robił najczęściej. **Żaden nie jest
gorszy** i gra mówi o nim dopiero w Wielki dzień.

| Charakter | Gdy gracz najchętniej… | Znak rozpoznawczy          | Zachowanie                                        |
| --------- | ---------------------- | -------------------------- | ------------------------------------------------- |
| Przytulak | głaskał                | łatka w kształcie serca    | podchodzi sam po głaskanie                        |
| Łobuziak  | bawił się              | bandanka                   | chowa skarpetkę i udaje, że to nie on             |
| Smakosz   | karmił różnymi smakami | śliniaczek w kratkę        | wącha każdą miskę i ocenia skrzydłem lub raciczką |
| Elegancik | mył i urządzał pokoik  | muszka i zaczesana grzywka | przegląda się w kałuży                            |

Razem daje to 3 gatunki × 4 charaktery = **12 dorosłych wersji** do Albumu.

### 5.6 Wielki dzień

1. Po wejściu lampka przygasa, a zwierzątko zaczyna się świecić i kręcić.
2. Gracz głaszcze je trzy razy. Za każdym razem rośnie o kawałek.
3. Błysk, konfetti z piórek, krótka fanfara i nowa postać robi swoją popisową animację.
4. Zdjęcie „przed i po” trafia do Albumu. Przycisk: „Ale zmiana!”.

Przy włączonym „Mniej ruchu” zamiast błysku i kręcenia jest spokojne przenikanie.

### 5.7 Technika rysunków i animacji

- **Części, nie klatki.** Każda postać to kilka plików SVG (tułów, głowa, ucho, noga…), które kod składa i porusza. Tak
  działa już Sówka (`shared/world/owl.js`: pozy, oczy, mruganie). Klatkowa animacja 12 postaci × 16 ruchów wymagałaby
  około tysiąca obrazków, a części — niecałej setki.
- **Każdy etap ma własny plik z ustawieniami** ruchu: szybkość, zasięg, sprężystość, punkty zaczepienia głowy i ubranek.
  Wspólny jest tylko mechanizm.
- **Ten sam styl:** kontur `#3b2f4a` grubości 4 na 128, rumieniec `#ff9fb2`, bez emoji.
- **Umaszczenia** (po 3 na gatunek, do wyboru przy koszyku) robi zmiana kolorów, tak jak dziś gatunki Sówki
  (`paletteTransform`). Nie wymagają nowych rysunków.
- **Głos rośnie razem ze zwierzątkiem.** Jedno nagranie, coraz niższy ton (`play(…, { pitch })` już to potrafi).

## 6. Zabawy

Po trzy na gatunek, odblokowywane razem z etapami. Każda trwa 30–60 sekund. **Nie da się przegrać**: najgorszy wynik też
kończy się śmiechem i Guzikami. Najlepszy wynik jest zapamiętany, ale gra o nim tylko wspomina.

| Gatunek   | Od Maluszka                                                     | Od Brzdąca                                                           | Od Podlotka                                                            |
| --------- | --------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Kózka     | **Skarby w sianie** — rozgarniaj palcem siano i znajdź 5 rzeczy | **Hop po skałkach** — stukaj lewą lub prawą skałkę, coraz wyżej      | **Przeciąganie szalika** — ciągnij w rytmie, a kózka i tak wygra       |
| Sówka     | **A kuku!** — zgadnij, za którym listkiem mrugają oczy          | **Hu-hu echo** — powtórz melodię, z każdą rundą o nutkę dłuższą      | **Pierwszy lot** — przytrzymuj palec i przelatuj przez kółka z chmurek |
| Humbaczek | **Bańki** — przebijaj bańki; w niektórych są prezenty           | **Piłka na fontannie** — przesuwaj palcem i utrzymaj piłkę na wodzie | **Pieśń humbaka** — prowadź palec po fali, a Humbaczek śpiewa          |

- Zwierzątko gra **na swoim etapie**: Brzdąc trafia w co drugą skałkę, Dorosły skacze z obrotem.
- Każda zabawa ma inny gest (rozgarnianie, stukanie, rytm, przytrzymanie, przesuwanie, rysowanie), żeby się nie zlewały.
- „Hu-hu echo” pokazuje też kolor i kształt, więc działa bez dźwięku. „Przeciąganie szalika” ma widoczny rytm.

## 7. Guziki, Kramik i pokoik

- **Guziki** to pieniądze tylko tej gry. Zbiera się je za zabawy (ok. 10 za jedną) i za zadbany dzień (10).
- **Kramik** sprzedaje smakołyki (3–5), meble i ozdoby (30–120, średnio 60) oraz ubranka (20–80, średnio 40).
- **24 rzeczy do pokoiku**: 8 wspólnych (dywanik, lampka, obrazek, roślinka z Sowich Ogrodów…) i po 5–6 dla każdego gatunku
  (drapak do rogów, budka z kukułką, gumowa kaczka). Zwierzątko używa mebli: wskakuje, śpi, ogląda się.
- **20 ubranek**: 14 obecnych dodatków z Garderoby (kokardka, szalik, okulary…) i 6 nowych. To osobne rzeczy, nie
  odbierają niczego Sówce gracza.
- **Tempo z symulacji:** gracz codzienny zbiera ok. 150 Guzików na tydzień, a zaglądający trzy razy dziennie — ok. 290.
  Przy tych średnich wszystkie meble i ubranka kosztują ok. 2250, czyli wystarczą na 2–3,5 miesiąca.
- **Bez Wypluffków.** Opieka nad zwierzątkiem nie powinna nic kosztować. Ewentualne ozdoby za Wypluffki to osobna decyzja.

## 8. Więcej niż jedno zwierzątko

- Na początku gracz przygarnia **jedno**. Wybór nie jest na zawsze: kolejny koszyk pojawia się, gdy pierwsze zwierzątko
  zostanie Podlotkiem, a trzeci — gdy dorośnie.
- W pokoiku mieszka **jedno naraz**. Pozostałe są na wakacjach u Babci Uszatki i **czas dla nich stoi**. Zamiana to jedno
  stuknięcie i jest darmowa.
- Dzięki temu trzy zwierzątka to trzy razy więcej radości, ale nie trzy razy więcej obowiązków.
- Gdy wszystkie trzy dorosną, przed domem znów staje koszyk: ten sam gatunek z innym umaszczeniem i może innym
  charakterem. Dorosłe zostają w Albumie i zawsze można je odwiedzić.

## 9. Album

Pamiątki, których nie da się stracić: pierwsze zdjęcie, zdjęcie każdego etapu, odkryte smaki i ulubione miejsce, sztuczki,
naklejki „Dzielny pacjent”, pocztówki od Babci, 12 dorosłych wersji. Zdjęcia rysuje kod na nowo z zapisanych danych (gatunek,
etap, umaszczenie, ubranko), więc nie zajmują miejsca w bazie.

## 10. Ekran

- **Pion (główny, 393 × 873):** u góry Menu, imię z etapem i Guziki; pod nimi cztery obrazki potrzeb; pokoik na ok. 60%
  wysokości; na dole pięć dużych przycisków (co najmniej 56 px). Kramik, Album i sztuczki są pod małymi ikonami na ścianie
  pokoiku.
- **Mały ekran (320 × 568):** podpisy przycisków zostają, pokoik jest niższy.
- **Poziom:** pokoik po lewej, przyciski w kolumnie po prawej.
- **Dźwięki:** spokojna pozytywka i szum deszczu; dźwięki zwierzątek są ciche. Wszystko wyłącza się w pauzie jak w innych
  grach.
- **Pierwsze minuty:** samouczek ma tylko 4 kroki: pogłaszcz, nakarm, pobaw się, zgaś lampkę. Resztę gra podpowiada, gdy
  pierwszy raz jest potrzebna.
- **Dostępność:** potrzeby pokazuje kształt i poziom, nie sam kolor; każdy przycisk ma nazwę dla czytnika; głaskanie da się
  zastąpić stuknięciem; działa „Mniej ruchu”.

## 11. Technika

### 11.1 Rules — pełna treść do wklejenia

Zmienia się **jedna linijka**: na listę gier dochodzi `"pupil"`. Najwygodniej skopiować całość z pliku
`Analizy/FIRESTORE_RULES_DO_WKLEJENIA.txt`. To ta sama treść co tutaj:

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // SowieGry (projekt sowiegry-1e1f9). Wszystko poza ścieżkami niżej jest zamknięte.
    match /sowiegry/meta {
      allow read: if true;
      allow create, update: if request.resource.data.schemaVersion is int;
      allow delete: if false;
    }

    match /sowiegry/profil {
      allow read: if true;
      allow create, update: if request.resource.data.schemaVersion is int
                            && request.resource.data.size() <= 30;
      allow delete: if false;

      match /sowiegry_gry/{gra} {
        allow read: if true;
        allow create, update, delete: if gra in ["runner", "jumper", "sowa3", "ogrody", "szklarnia", "trojki", "farma", "fiolki", "pupil"];

        match /sowiegry_historia/{wpis} {
          allow read: if true;
          allow create: if request.resource.data.score is number;
          allow delete: if true;          // przycinanie historii do 50 wpisów
          allow update: if false;
        }
      }
    }

    // --- Wypluffki (Analiza 7b) -------------------------------------------------------------
    // Jeden gracz i jeden admin (hasło panelu w kodzie) — bez zaawansowanych zabezpieczeń.
    // Reguły sprawdzają tylko poprawność danych. Kasowanie wpisów pozwala przywrócić kopię zapasową.
    match /sowiegry_wypluffki/portfel {
      allow read: if true;
      allow create, update: if request.resource.data.schemaVersion is int
                            && request.resource.data.saldo is int
                            && request.resource.data.saldo >= 0;
      allow delete: if false;

      // „Hu-hu w kolejce”: prośby o doładowanie.
      match /wypluffki_prosby/{kod} {
        allow read, delete: if true;
        allow create, update: if request.resource.data.kwota is int;
      }

      // Wyciąg z konta: zakupy, doładowania, korekty, zwroty.
      match /wypluffki_historia/{wpis} {
        allow read, delete: if true;
        allow create, update: if request.resource.data.zmiana is int;
      }
    }
  }
}
```

Stare i nowe reguły sprawdzone na emulatorze Firestore (nie na produkcji):

| Próba                                | Obecne reguły                  | Nowe reguły |
| ------------------------------------ | ------------------------------ | ----------- |
| Zapis gry `pupil`                    | odrzucony                      | działa      |
| Profil i gra `pupil` w jednej paczce | **odrzucona cała, z profilem** | działa      |
| Zapis gry `fiolki`                   | działa                         | działa      |
| Nieznana gra (`tetris`)              | odrzucona                      | odrzucona   |
| Wszystkie obecne testy reguł         | przechodzą                     | przechodzą  |

Reguły można opublikować **w dowolnej chwili**, także teraz: niczego nie zmieniają w działających grach. Muszą być gotowe,
**zanim** gra trafi na produkcję. Inaczej (drugi wiersz tabeli) przestałby się zapisywać cały profil gracza.

Plik `firestore.rules` w repozytorium zostaje na razie bez zmian, bo jest kopią tego, co jest opublikowane. Zmienię go
razem z testem, gdy właściciel potwierdzi publikację.

### 11.2 Pliki gry

```text
SowiPupil/
  index.html, style.css, package.json
  config.js        potrzeby, etapy, tempo, ceny, karma, dolegliwości, sztuczki, charaktery
  potrzeby.js      spadek i uzupełnianie, 72 godziny, Babcia (czyste funkcje)
  dorastanie.js    dni, etapy, Wielki dzień, charakter (czyste funkcje)
  state.js         zapis: domyślny, wczytanie, łączenie dwóch zapisów
  main.js          strona: wejście, przyciski, pętla, zapis
  pokoik.js        pokoik, meble, bałagan, pora dnia
  zwierzak/        kozka.js, sowka.js, humbak.js (części i punkty zaczepienia na etap), ruch.js (animacje), dotyk.js
  zabawy/          9 modułów po jednym na zabawę i wspólna oprawa
  ui/              karmienie, apteczka, kramik, album, imię, koszyki
  docs/            Documentation.md, README.md
assets/svg/pupil/  rysunki
```

Wspólne części, które już są: pętla i dopasowanie jakości (`shared/engine/loop.js`, `quality.js`), rysunki z części
(`sprites.js`), gesty (`input.js`), dźwięk (`audio.js`), okna, pauza i napisy (`shared/ui/`), zapis (`SowieCloud.saveGameState`).

### 11.3 Zapis

Dokument `sowiegry/profil/sowiegry_gry/pupil`, stan jako tekst JSON w polu `state` (jak w Sowich Ogrodach i Fiolkach). Zapis
co 30 s, a po ważnych chwilach (imię, etap, zakup) po 2 s. Samo głaskanie nie wysyła zapisu za każdym ruchem.

```js
{
  version: 1,
  savedAt,                         // ostatnia wizyta (ms)
  aktywny: "z1",
  zwierzaki: {
    z1: { gatunek, umaszczenie, imie, od, dni, etap, charakter,
          potrzeby: { brzuszek, humor, czystosc, energia, at },
          wiez, zadbany: "2026-12-29", ulubione: { smak, nielubiany, miejsce },
          odkryte: [], sztuczki: {}, ubranko, dolegliwosc, dniOdDolegliwosci,
          liczniki: { glaskanie, zabawa, smaki, mycie } }
  },
  guziki, kupione: [], pokoik: {},
  album: { zdjecia: [], pocztowki: [], naklejki: [], dorosle: [] },
  rekordy: {}, tutorial: {}
}
```

Dwa urządzenia: potrzeby i Guziki biorą się z nowszego zapisu, a dni, etap, więź, zakupy i Album — z tego, w którym jest
więcej. **Zwierzątko nigdy nie młodnieje** i nic nie znika z Albumu.

### 11.4 Miejsca do dopisania gry

Lista ze sprawdzonego dodania Sowich Fiolek: `GAME_IDS` (`shared/sowie-cloud.js`, dopiero po publikacji reguł),
`GAME_REGISTRY` (`shared/sowie-platform.js`), karta z obrazkiem i rekordem (`shared/menu/games.js`), „Jak grać?”
(`shared/meta/guides-data.js`), zadania dnia i osiągnięcia (`shared/meta/academy.js`, `achievement-icons.js`), Rekordy
(`shared/menu/owl-tab.js`), testy, dokumentacja obu poziomów i Atlas (nowy dział, numery od 18500).

- **Zadania dnia** z Pupilem pojawiają się dopiero po przygarnięciu zwierzątka. Inaczej publikacja w środku dnia
  podmieniłaby graczowi dzisiejsze zadania.
- **Osiągnięcia (6):** Nowy domownik, Ale zmiana! (pierwszy etap), Duma opiekuna (dorosłe zwierzątko), Smakowanie świata
  (wszystkie smaki gatunku), Cała gromadka (trzy gatunki), Dzielny pacjent. Żadne nie wymaga grania dzień po dniu.
- **Rekordy:** liczba zwierzątek, najstarszy etap, sztuczki, naklejki.

### 11.5 Wydajność

Najtrudniejszy moment to pokoik ze śpiącym zwierzątkiem, meblami i deszczem za oknem. Tło i meble rysujemy raz do
osobnego obrazka, a w każdej klatce tylko zwierzątko (8–12 części). Sen i oddech: 30 klatek na sekundę, w tle strony zero.
Pomiar na profilu telefonu gracza (Redmi Note 10 Pro) przed publikacją, tak jak przy tłach Sowich Ogrodów.

## 12. Przypadki szczególne

| Sytuacja                                     | Zachowanie                                                                |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| Zegar telefonu cofnięty                      | Przerwa liczy się jako 0. Nic nie spada i nic się nie blokuje             |
| Zegar przestawiony do przodu                 | Najwyżej wyjazd do Babci. Bez strat                                       |
| Gra otwarta całą noc                         | Potrzeby spadają tak samo jak przy zamkniętej; zwierzątko zasypia         |
| Zamknięcie gry w trakcie Wielkiego dnia      | Etap zapisuje się na końcu. Następnym razem scena zaczyna się od nowa     |
| Zamknięcie gry w trakcie leczenia lub zabawy | Leczenie zaczyna się od nowa, zabawa się nie liczy; niczego się nie traci |
| Dwa telefony naraz                           | Łączenie zapisów z 11.3                                                   |
| Brak internetu                               | Gra działa, zapis czeka w telefonie (jak w innych grach)                  |
| Przywrócenie starej kopii zapasowej          | Wraca stan z kopii, a długa przerwa kończy się u Babci — bez strat        |
| Puste albo bardzo długie imię                | Puste — propozycja gatunku; najwyżej 12 znaków                            |
| Gracz przygarnia i nie wraca                 | Zwierzątko mieszka u Babci. Po roku też                                   |

## 13. Co trzeba narysować

| Grupa                                                                   | Rysunków |
| ----------------------------------------------------------------------- | -------- |
| Kózka: 6 części × 4 etapy, 3 pary rogów, bródka                         | 28       |
| Sówka: 3 części × 4 etapy, 3 pary uszek                                 | 15       |
| Humbaczek: 3 części × 4 etapy, 4 naczynia z wodą                        | 16       |
| Oczy i miny: 8 wspólnych oczu, po 5 pyszczków, dziobów i buź na gatunek | 23       |
| Znaki charakterów                                                       | 4        |
| Karma                                                                   | 18       |
| Zabawy (po ok. 3 na zabawę)                                             | 27       |
| Mycie, bałagan, Apteczka                                                | 12       |
| Pokoiki                                                                 | 3        |
| Meble i ozdoby                                                          | 24       |
| Nowe ubranka (14 bierzemy z Garderoby)                                  | 6        |
| Koszyki, pocztówki, ikony przycisków                                    | 19       |
| **Razem**                                                               | **195**  |

Prawie połowa (86) to same zwierzątka, bo każdy etap ma własne rysunki. Do tego ok. 14 nowych dźwięków
(`scripts/make-audio.mjs`): głosy trzech gatunków, chrupanie, siorbanie, szczotka, piana, kichnięcie, chrapanie, kołysanka,
fanfara. Dźwięk głaskania już jest.

## 14. Etapy pracy

| Etap | Co                                                                     | Efekt                                                            |
| ---- | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 0    | Analiza                                                                | ten plik                                                         |
| 1    | Reguły z `pupil`                                                       | publikuje właściciel                                             |
| 2    | Zasady bez grafiki: potrzeby, 72 godziny, dorastanie, zapis, symulator | testy                                                            |
| 3    | **12 postaci i ich animacje**                                          | arkusz ze wszystkimi etapami **do obejrzenia przez właściciela** |
| 4    | Koszyki, pokoik, głaskanie, karmienie, mycie, sen                      | podgląd tylko z `?cloud=memory`                                  |
| 5    | 9 zabaw                                                                | podgląd                                                          |
| 6    | Wielki dzień, charaktery, sztuczki, Apteczka, Babcia                   | podgląd                                                          |
| 7    | Kramik, meble, ubranka, Album, więcej zwierzątek                       | podgląd                                                          |
| 8    | Karta gry, zadania, osiągnięcia, „Jak grać?”, Rekordy, dokumentacja    | gałąź robocza                                                    |
| 9    | Pełne testy, pomiar płynności, publikacja                              | gra na stronie                                                   |
| 10   | Atlas grafik (osobny commit)                                           | Atlas                                                            |

Etap 3 jest celowo przed resztą. Jeśli któraś postać się nie spodoba, poprawki są wtedy najtańsze.

## 15. Testy

- **Zasada 72 godzin:** dla każdego gatunku, etapu i stanu wyjściowego żadna przerwa (od minuty do roku) nie zabiera etapu,
  dni, więzi, Guzików, zakupów ani wpisów w Albumie; po 72 godzinach żadna potrzeba nie jest poniżej dna.
- **Ta sama przerwa w jednym i w wielu kawałkach** daje ten sam wynik.
- **Dorastanie:** pięciu graczy z symulatora (3 razy dziennie, codziennie, co 2 i 3 dni, raz w tygodniu) dochodzi do
  dorosłego zwierzątka; etapy po kolei, najwyżej jeden na wizytę, nigdy wstecz.
- **Rysunki:** każda z 12 postaci ma wszystkie swoje animacje z 5.3 i 5.4, żadna część nie znika i nie wychodzi poza ekran, a dwa etapy nie
  mają tego samego obrazka.
- **Karma, dolegliwości, zabawy:** każda ma rysunek, reakcję i zakończenie; żadnej zabawy nie da się przegrać.
- **Zapis:** uszkodzony, pusty, z nieznanymi polami, z dwóch telefonów, zegar cofnięty i przestawiony do przodu.
- **W przeglądarce na 5 profilach telefonów:** od koszyka do pierwszej zmiany etapu, powrót po 71 i 73 godzinach
  (przestawiony zegar), zamknięcie w trakcie każdej sceny, 320 px, „Mniej ruchu”.

## 16. Ryzyka

| Ryzyko                                             | Co z nim robimy                                                                    |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Dużo rysowania: 12 postaci z animacjami            | Części zamiast klatek; etap 3 osobno, z podglądem                                  |
| Po kilku tygodniach zrobi się nudno                | Trzy etapy odkrywania: sztuczki, charaktery i Album; potem kolejne zwierzątka      |
| Zadbane zwierzątko stanie się kolejnym obowiązkiem | Bez powiadomień, serii i kar; jedno w pokoiku naraz                                |
| Podobieństwo do Zagrody na Farmie                  | Tam są roślinki-zwierzątka dające składniki. Tu jedna postać, relacja i dorastanie |
| Nazwa „Tamagotchi” to cudzy znak towarowy          | Nie używamy jej w grze ani w opisach dla graczy                                    |
| Gra trafi na stronę przed regułami                 | `pupil` na liście `GAME_IDS` dopiero po publikacji; pilnuje tego test              |

## 17. Decyzje dla właściciela

| Nr  | Pytanie                                      | Moja propozycja                                                                   |
| --- | -------------------------------------------- | --------------------------------------------------------------------------------- |
| D1  | Nazwa gry                                    | **„Sowi Pupil”**. Inne: „Puchate Sprawy”, „Mój Pupil”. W regułach zostaje `pupil` |
| D2  | Co po 72 godzinach?                          | **Wyjazd do Babci, bez żadnych strat**                                            |
| D3  | Ile zwierzątek naraz?                        | **Jedno w pokoiku**, reszta na wakacjach; kolejne koszyki przychodzą z czasem     |
| D4  | Ile etapów i jak długo?                      | **4 etapy**, dorosłe po 13 dniach (codziennie) albo 18 (co 3 dni)                 |
| D5  | Etap starości?                               | **Nie.** Dorosłe zostaje na zawsze                                                |
| D6  | Bałagan (bobki, piórka, kałuże)?             | **Tak**, najwyżej 3 sztuki                                                        |
| D7  | Własne pieniądze gry?                        | **Tak, Guziki.** Bez Wypluffków                                                   |
| D8  | Dla wszystkich od razu czy nagroda za event? | **Od razu dla wszystkich**, jako następna karta w Dziupli                         |
| D9  | Czy gra jest w wersji demo?                  | **Nie** — zabawa polega na wracaniu przez wiele dni                               |
| D10 | Czy obejrzeć 12 postaci przed dalszą pracą?  | **Tak**, po etapie 3                                                              |

Reguły można opublikować już teraz, przed pozostałymi decyzjami. Identyfikator `pupil` zostaje taki sam, nawet jeśli gra
dostanie inną nazwę.

## 18. Pomysły na później

- Zwierzątko śpi w kąciku Sowiej Dziupli i wita gracza na ekranie startowym.
- Karma z plonów Sowiej Farmy: marchewka z grządki smakuje bardziej.
- Zdjęcie z ramką do zapisania w telefonie.
- Nowe gatunki, na przykład dzik z raciczkami.
- Świąteczne pocztówki i ubranka; strój z przyszłego eventu także dla Pupila.

## 19. Jak powstały liczby

- **Potrzeby i dorastanie:** symulacja pięciu graczy według wzoru z 3.2. Najniższa wartość, jaką gracz zastaje: 61 przy
  trzech wizytach dziennie, 45 przy jednej, 31 co trzy dni. Średnio 2,7 czynności na wizytę przy trzech wizytach dziennie
  i 5–6 przy rzadszych.
- **Reguły:** 15 testów na lokalnym emulatorze, stare i nowe reguły obok siebie.
- **Miejsca do dopisania gry:** z prawdziwego commita, który dodał Sowie Fiolki (`f17c899`).
- **Klasyczne zasady** (głód, szczęście, sprzątanie, leki, światło, dyscyplina, błędy w opiece):
  [Tamagotchi Wiki](https://tamagotchi.fandom.com/wiki/Care), [Wikiwand](https://www.wikiwand.com/en/Tamagotchi).
- **Co czyni grę „cozy”** (bezpieczeństwo, dostatek, łagodność):
  [UX Collective](https://uxdesign.cc/the-calm-and-charm-of-cosy-games-in-a-chaotic-world-7f29dbd8f4d9). Gra, która nie karze
  za nieobecność: [Neko Atsume](https://ludusnovus.net/2015/07/30/the-feline-grace-of-neko-atsume).
